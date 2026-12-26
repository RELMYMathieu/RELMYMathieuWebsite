import { onPageReady } from '../../animations';

export function mountFigure(selector: string, mount: (root: HTMLElement) => void): void {
  onPageReady(() => {
    for (const root of document.querySelectorAll<HTMLElement>(selector)) {
      if (root.dataset.mounted === '1') continue;
      root.dataset.mounted = '1';
      mount(root);
    }
  });
}
