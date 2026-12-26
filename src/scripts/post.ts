import { onPageReady } from '../animations';

const READING_LINE = 0.3;
const TIP_WIDTH = 256;
const EDGE = 16;
const COPIED_MS = 1600;

let tracking: AbortController | null = null;

function initContents(): void {
  tracking?.abort();
  tracking = null;

  const links = Array.from(document.querySelectorAll<HTMLElement>('[data-toc-link]'));
  if (links.length === 0) return;

  const headings = Array.from(document.querySelectorAll<HTMLElement>('.prose-post > h2[id]'));
  if (headings.length === 0) return;

  tracking = new AbortController();
  const { signal } = tracking;
  let queued = false;

  const update = () => {
    queued = false;
    if (signal.aborted) return;
    const line = window.innerHeight * READING_LINE;
    const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    const current = atEnd ? headings.at(-1) : headings.findLast((h) => h.getBoundingClientRect().top <= line);
    for (const link of links) {
      if (link.dataset.tocLink === current?.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  };

  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  };

  window.addEventListener('scroll', queue, { passive: true, signal });
  window.addEventListener('resize', queue, { passive: true, signal });
  update();
}

function initFold(): void {
  const fold = document.querySelector<HTMLDetailsElement>('.post-toc-fold');
  if (!fold || fold.dataset.bound === '1') return;
  fold.dataset.bound = '1';

  fold.addEventListener('click', (e) => {
    if ((e.target as Element).closest('a')) fold.open = false;
  });
  fold.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !fold.open) return;
    fold.open = false;
    fold.querySelector('summary')?.focus();
  });
  fold.addEventListener('toggle', () => {
    if (!fold.open) return;
    const outside = new AbortController();
    fold.addEventListener('toggle', () => outside.abort(), { once: true });
    document.addEventListener(
      'pointerdown',
      (e) => {
        if (!fold.contains(e.target as Node)) fold.open = false;
      },
      { signal: outside.signal },
    );
  });
}

async function copyCode(button: HTMLElement): Promise<void> {
  const label = button.querySelector('span');
  const code = button.closest('.post-code')?.querySelector('pre')?.textContent;
  if (!label || !code || button.dataset.busy === '1') return;

  const initial = label.textContent;
  button.dataset.busy = '1';
  try {
    await navigator.clipboard.writeText(code);
    label.textContent = button.dataset.copied ?? initial;
  } catch {
    label.textContent = button.dataset.failed ?? initial;
  }
  window.setTimeout(() => {
    label.textContent = initial;
    delete button.dataset.busy;
  }, COPIED_MS);
}

function initCopy(): void {
  for (const button of document.querySelectorAll<HTMLElement>('[data-code-copy]')) {
    if (button.dataset.bound === '1') continue;
    button.dataset.bound = '1';
    button.addEventListener('click', () => void copyCode(button));
  }
}

function keepTipOnScreen(hint: HTMLElement): void {
  const room = document.documentElement.clientWidth - EDGE - hint.getBoundingClientRect().left;
  hint.style.setProperty('--tip-shift', `${Math.min(0, room - TIP_WIDTH)}px`);
}

function initHints(): void {
  for (const hint of document.querySelectorAll<HTMLElement>('.post-hint')) {
    if (hint.dataset.bound === '1') continue;
    hint.dataset.bound = '1';
    hint.addEventListener('pointerenter', () => keepTipOnScreen(hint));
    hint.addEventListener('focus', () => keepTipOnScreen(hint));
  }
}

onPageReady(() => {
  initContents();
  initFold();
  initCopy();
  initHints();
});
