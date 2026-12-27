import { onPageReady, prefersReducedMotion } from '../animations';

const SETTLE_MS = 250;

function bindSlides(dialog: HTMLDialogElement): () => void {
  const track = dialog.querySelector<HTMLElement>('[data-lightbox-track]');
  const slides = Array.from(dialog.querySelectorAll<HTMLElement>('[data-lightbox-slide]'));
  const captions = Array.from(dialog.querySelectorAll<HTMLElement>('[data-lightbox-caption]'));
  const files = Array.from(dialog.querySelectorAll<HTMLElement>('[data-lightbox-file]'));
  if (!track || slides.length === 0) return () => {};

  let index = 0;
  let settle = 0;

  const show = (next: number) => {
    index = next;
    slides.forEach((slide, i) => slide.toggleAttribute('inert', i !== index));
    captions.forEach((caption, i) => caption.classList.toggle('is-current', i === index));
    files.forEach((file, i) => {
      if (i === index) file.setAttribute('aria-current', 'true');
      else file.removeAttribute('aria-current');
    });
    if (files.some((file) => file === document.activeElement)) {
      files[index].focus({ preventScroll: true });
    }
  };

  const go = (next: number) => {
    show((next + slides.length) % slides.length);
    track.scrollTo({
      left: index * track.clientWidth,
      behavior: prefersReducedMotion() ? 'instant' : 'smooth',
    });
  };

  const sync = () => {
    if (!track.clientWidth) return;
    const landed = Math.round(track.scrollLeft / track.clientWidth);
    if (landed !== index && slides[landed]) show(landed);
  };

  if ('onscrollend' in window) {
    track.addEventListener('scrollend', sync);
  } else {
    track.addEventListener('scroll', () => {
      window.clearTimeout(settle);
      settle = window.setTimeout(sync, SETTLE_MS);
    });
  }

  dialog.querySelector('[data-lightbox-prev]')?.addEventListener('click', () => go(index - 1));
  dialog.querySelector('[data-lightbox-next]')?.addEventListener('click', () => go(index + 1));
  files.forEach((file, i) => file.addEventListener('click', () => go(i)));
  dialog.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (slides.length < 2 || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
    e.preventDefault();
    go(index + (e.key === 'ArrowLeft' ? -1 : 1));
  });

  return () => {
    for (const img of track.querySelectorAll('img')) img.loading = 'eager';
    show(0);
    track.scrollTo({ left: 0, behavior: 'instant' });
  };
}

function bindOne(trigger: HTMLElement, dialog: HTMLDialogElement) {
  const closeBtn = dialog.querySelector<HTMLElement>('[data-lightbox-close]');
  if (!closeBtn) return;

  const rewind = bindSlides(dialog);

  const open = () => {
    dialog.showModal();
    rewind();
    (dialog.querySelector<HTMLElement>('[data-lightbox-file]') ?? closeBtn).focus();
  };

  const close = () => {
    dialog.close();
    trigger.focus();
  };

  trigger.addEventListener('click', open);
  closeBtn.addEventListener('click', close);
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) close();
  });
  dialog.addEventListener('close', () => {
    if (document.activeElement !== trigger) trigger.focus();
  });
}

function initLightboxes(): void {
  const triggers = document.querySelectorAll<HTMLElement>('[aria-controls]');
  for (const trigger of triggers) {
    if (trigger.dataset.lightboxBound === '1') continue;
    const targetId = trigger.getAttribute('aria-controls');
    if (!targetId) continue;
    const dialog = document.getElementById(targetId) as HTMLDialogElement | null;
    if (!dialog || !dialog.classList.contains('lightbox')) continue;
    trigger.dataset.lightboxBound = '1';
    bindOne(trigger, dialog);
  }
}

onPageReady(initLightboxes);
