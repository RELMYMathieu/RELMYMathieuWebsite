import { navigate } from 'astro:transitions/client';
import type { Lang } from '../../i18n/config';

export function currentLang(): Lang {
  return location.pathname.startsWith('/fr-fr') ? 'fr-fr' : 'en';
}

export function rawPath(): string {
  const p = location.pathname;
  if (p === '/fr-fr' || p === '/fr-fr/') return '/';
  if (p.startsWith('/fr-fr/')) return p.slice('/fr-fr'.length) || '/';
  return p || '/';
}

export function langPath(target: Lang, raw = rawPath()): string {
  if (target === 'en') return raw;
  return raw === '/' ? '/fr-fr' : `/fr-fr${raw}`;
}

export function pagePath(raw: string): string {
  return langPath(currentLang(), raw);
}

export function cwd(): string[] {
  const parts = rawPath().split('/').filter(Boolean);
  if (parts.length === 0) return location.hash === '#works' ? ['works'] : [];
  return parts[0] === 'blog' ? parts.slice(0, 2) : [];
}

export function cwdText(): string {
  return ['~', ...cwd()].join('/');
}

export function promptText(): string {
  return `relmymathieu@web:${cwdText()}$`;
}

export function resolvePath(arg: string): string[] {
  const trimmed = arg.trim();
  const parts = /^[~/]/.test(trimmed) ? [] : cwd();
  for (const part of trimmed.replace(/^~/, '').split('/')) {
    if (!part || part === '.') continue;
    if (part === '..') parts.pop();
    else parts.push(part);
  }
  return parts;
}

export async function goTo(parts: string[]): Promise<void> {
  if (parts.join('/') === cwd().join('/')) return;
  await navigate(parts[0] === 'works' ? `${pagePath('/')}#works` : pagePath(`/${parts.join('/')}`));
}

export function goLang(target: Lang): void {
  const link = document.querySelector<HTMLAnchorElement>(`#lang-menu [data-lang='${target}']`);
  navigate(link?.getAttribute('href') ?? langPath(target));
}
