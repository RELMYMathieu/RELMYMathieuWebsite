import { morph } from '../../animations';
import { mountFigure } from './shared';

mountFigure('[data-fig-tree]', (root) => {
  const trees = Array.from(root.querySelectorAll<HTMLElement>('[data-tree]'));
  const buttons = Array.from(root.querySelectorAll<HTMLElement>('[data-state]'));
  const results = Array.from(root.querySelectorAll<HTMLElement>('[data-measured]'));

  const visibleQuad = () =>
    trees.find((tree) => !tree.hidden)?.querySelector<HTMLElement>('[data-quad]') ?? null;

  const show = (state: string) => {
    const from = visibleQuad()?.getBoundingClientRect();
    for (const tree of trees) tree.hidden = tree.dataset.tree !== state;
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.state === state));
    for (const result of results) result.hidden = result.dataset.measured !== state;

    const quad = visibleQuad();
    if (quad && from) morph(quad, from, quad.getBoundingClientRect());
  };

  for (const button of buttons) {
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-pressed') === 'true') return;
      show(button.dataset.state ?? 'before');
    });
  }
});
