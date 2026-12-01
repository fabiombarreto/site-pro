import { projectSlugFromPath } from './project-path';

interface PageSwapEvent extends Event {
  viewTransition?: { finished: Promise<unknown> } | null;
  activation?: { entry?: { url?: string } | null } | null;
}

const NAME_COVER = 'project-cover';
const NAME_TITLE = 'project-title';

function clearNames(): void {
  document
    .querySelectorAll<HTMLElement>('.sp-card-cover, .sp-card-title')
    .forEach((el) => el.style.removeProperty('view-transition-name'));
}

window.addEventListener('pageswap', (raw) => {
  const event = raw as PageSwapEvent;
  const transition = event.viewTransition;
  if (!transition) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const url = event.activation?.entry?.url;
  if (!url) return;
  const slug = projectSlugFromPath(new URL(url).pathname);
  if (!slug) return;
  const link = document.querySelector<HTMLElement>(
    `a.sp-card-link[href="/projects/${slug}"]`,
  );
  const card = link?.closest<HTMLElement>('.sp-card');
  if (!card) return;
  clearNames();
  card
    .querySelector<HTMLElement>('.sp-card-cover')
    ?.style.setProperty('view-transition-name', NAME_COVER);
  card
    .querySelector<HTMLElement>('.sp-card-title')
    ?.style.setProperty('view-transition-name', NAME_TITLE);
  void transition.finished.finally(clearNames);
});

window.addEventListener('pageshow', clearNames);
