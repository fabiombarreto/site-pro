import {
  THEME_STORAGE_KEY,
  type Theme,
  colorSchemeFor,
  otherTheme,
  parseTheme,
  themeToggleLabel,
} from './theme';

const root = document.documentElement;
const toggles = document.querySelectorAll<HTMLElement>('[data-theme-toggle]');

function syncLabels(): void {
  const label = themeToggleLabel(parseTheme(root.dataset.theme));
  toggles.forEach((toggle) => {
    toggle.setAttribute('aria-label', label);
    toggle.setAttribute('title', label);
  });
}

export function setTheme(next: Theme): void {
  root.dataset.theme = next;
  root.style.colorScheme = colorSchemeFor(next);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch {
    // Storage may be blocked; the in-page theme still changes.
  }
  syncLabels();
}

toggles.forEach((toggle) => {
  toggle.addEventListener('click', () => {
    setTheme(otherTheme(parseTheme(root.dataset.theme)));
  });
});

syncLabels();
root.setAttribute('data-js', '');
