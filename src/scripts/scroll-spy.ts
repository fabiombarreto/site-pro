const links = Array.from(
  document.querySelectorAll<HTMLAnchorElement>(
    '.sp-nav-links a[href^="#"], #mobile-menu a[href^="#"]',
  ),
);

const idOf = (link: HTMLAnchorElement): string =>
  (link.getAttribute('href') ?? '').slice(1);

const order: string[] = [];
for (const link of links) {
  const id = idOf(link);
  if (id && !order.includes(id)) order.push(id);
}

const sections = new Map<string, Element>();
for (const id of order) {
  const el = document.getElementById(id);
  if (el) sections.set(id, el);
}

if (links.length > 0 && sections.size > 0) {
  const crossing = new Set<string>();

  const apply = (activeId: string | null): void => {
    for (const link of links) {
      const isActive = activeId !== null && idOf(link) === activeId;
      if (link.classList.contains('is-active') !== isActive) {
        link.classList.toggle('is-active', isActive);
      }
      if (isActive) {
        if (link.getAttribute('aria-current') !== 'true') {
          link.setAttribute('aria-current', 'true');
        }
      } else if (link.hasAttribute('aria-current')) {
        link.removeAttribute('aria-current');
      }
    }
  };

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const id = entry.target.id;
        if (entry.isIntersecting) crossing.add(id);
        else crossing.delete(id);
      }
      let activeId: string | null = null;
      for (const id of order) {
        if (crossing.has(id)) activeId = id;
      }
      apply(activeId);
    },
    { rootMargin: '-50% 0px -50% 0px', threshold: 0 },
  );

  const hero = document.getElementById('top');
  if (hero) observer.observe(hero);
  for (const el of sections.values()) observer.observe(el);
}
