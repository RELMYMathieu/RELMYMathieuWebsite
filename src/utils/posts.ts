import { getCollection, type CollectionEntry } from 'astro:content';
import { LOCALES, getLocale, type Lang } from '../i18n/config';

export type Post = CollectionEntry<'blog'>;

const WORDS_PER_MINUTE = 220;

export function postSlug(id: string): string {
  return id.replace(/\/[^/]+$/, '');
}

export async function getPosts(lang: Lang): Promise<Post[]> {
  const posts = await getCollection('blog', (e) => e.id.endsWith(`/${lang}`));
  return posts.sort((a, b) => (b.data.published?.getTime() ?? 0) - (a.data.published?.getTime() ?? 0));
}

export async function getPostPaths(lang: Lang) {
  const posts = await getPosts(lang);
  return posts.map((post) => ({ params: { slug: postSlug(post.id) }, props: { post } }));
}

export async function getPostLangPaths(slug: string): Promise<Partial<Record<Lang, string>>> {
  const ids = new Set((await getCollection('blog')).map((p) => p.id));
  return Object.fromEntries(
    LOCALES.map((l) => [l.code, ids.has(`${slug}/${l.code}`) ? `/blog/${slug}` : '/blog']),
  );
}

export function readingMinutes(body = ''): number {
  const words = body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/^import .*$/gm, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\]\([^)]*\)/g, ' ')
    .split(/\s+/)
    .filter((w) => /[\p{L}\p{N}]/u.test(w));
  return Math.max(1, Math.round(words.length / WORDS_PER_MINUTE));
}

export function formatPostDate(date: Date, lang: Lang): string {
  return new Intl.DateTimeFormat(getLocale(lang).htmlLang, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}
