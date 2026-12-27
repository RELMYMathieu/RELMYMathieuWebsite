import { getBlogSlugs, getWorkIds } from './dom';
import { pagePath, rawPath } from './paths';

export type Place =
  | { kind: 'home' | 'blog' | 'works' }
  | { kind: 'post'; slug: string }
  | { kind: 'section'; slug: string; id: string }
  | { kind: 'work'; id: string };

const BLOCK_TAGS = new Set(['H1', 'H2', 'H3', 'H4', 'P', 'LI', 'BLOCKQUOTE', 'PRE']);

function blockText(el: Element): string {
  const copy = el.cloneNode(true) as Element;
  for (const sup of copy.querySelectorAll('sup')) sup.textContent = `^${sup.textContent ?? ''}`;
  return copy.textContent?.replace(/\s+/g, ' ').trim() ?? '';
}

function extractText(roots: Iterable<Element>): string {
  const lines: string[] = [];

  function walk(node: Element): void {
    if (node.tagName === 'SCRIPT' || node.tagName === 'STYLE') return;
    if (node.classList.contains('post-fig')) return;
    if (BLOCK_TAGS.has(node.tagName)) {
      const text = blockText(node);
      if (text) lines.push(text);
      return;
    }
    for (const child of node.children) walk(child);
  }

  for (const root of roots) walk(root);
  return lines.join('\n\n');
}

function isCurrentPage(raw: string): boolean {
  return (rawPath().replace(/\/+$/, '') || '/') === raw;
}

async function loadPage(raw: string): Promise<Document | null> {
  if (isCurrentPage(raw)) return document;
  try {
    const res = await fetch(pagePath(raw));
    if (!res.ok) return null;
    return new DOMParser().parseFromString(await res.text(), 'text/html');
  } catch {
    return null;
  }
}

function sectionHeadings(doc: Document): HTMLElement[] {
  return Array.from(doc.querySelectorAll<HTMLElement>('.prose-post > h2[id]'));
}

export function locate(parts: string[]): Place | null {
  const [root, name, section, ...rest] = parts;
  if (root === undefined) return { kind: 'home' };
  if (rest.length > 0) return null;

  if (root === 'works') {
    if (name === undefined) return { kind: 'works' };
    return section === undefined && getWorkIds().includes(name) ? { kind: 'work', id: name } : null;
  }

  if (root !== 'blog') return null;
  if (name === undefined) return { kind: 'blog' };
  if (!getBlogSlugs().includes(name)) return null;
  return section === undefined ? { kind: 'post', slug: name } : { kind: 'section', slug: name, id: section };
}

export function knownEntries(place: Place | null): string[] {
  switch (place?.kind) {
    case 'home':
      return ['blog/', 'works/'];
    case 'blog':
      return getBlogSlugs().map((slug) => `${slug}/`);
    case 'works':
      return getWorkIds();
    case 'post':
      return isCurrentPage(`/blog/${place.slug}`) ? sectionHeadings(document).map((h) => h.id) : [];
    default:
      return [];
  }
}

export async function listEntries(place: Place): Promise<string[] | null> {
  if (place.kind === 'work') return [place.id];
  if (place.kind !== 'post' && place.kind !== 'section') return knownEntries(place);

  const doc = await loadPage(`/blog/${place.slug}`);
  if (!doc) return null;
  const ids = sectionHeadings(doc).map((h) => h.id);
  if (place.kind === 'post') return ids;
  return ids.includes(place.id) ? [place.id] : null;
}

export async function readFile(place: Place): Promise<string | null> {
  if (place.kind === 'work') {
    const doc = await loadPage('/');
    const body = doc?.getElementById(`ww-${place.id}`)?.querySelector('.prose-mdx');
    return body ? extractText([body]) : null;
  }

  if (place.kind !== 'post' && place.kind !== 'section') return null;
  const doc = await loadPage(`/blog/${place.slug}`);
  if (!doc) return null;

  if (place.kind === 'post') {
    const article = doc.querySelector('.prose-post');
    return article ? extractText([article]) : null;
  }

  const heading = sectionHeadings(doc).find((h) => h.id === place.id);
  if (!heading) return null;
  const blocks: Element[] = [heading];
  for (let el = heading.nextElementSibling; el && el.tagName !== 'H2'; el = el.nextElementSibling) blocks.push(el);
  return extractText(blocks);
}
