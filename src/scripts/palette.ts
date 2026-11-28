import { getControls } from '../runtime/api';
import { strings } from '../strings';
import { parseSpeed } from './build-mode';
import { OPEN_PALETTE_EVENT } from './palette-events';
import { rankCommands } from './palette-match';
import { parseTheme } from './theme';
import { setTheme } from './theme-toggle';

const COUNT_DEBOUNCE_MS = 400;

const dialog = document.querySelector<HTMLDialogElement>('#command-palette');
const input = document.querySelector<HTMLInputElement>('#palette-input');
const listbox = document.querySelector<HTMLElement>('#palette-listbox');
const empty = document.querySelector<HTMLElement>(
  '#command-palette .sp-palette-empty',
);
const status = document.querySelector<HTMLElement>(
  '#command-palette .sp-palette-status',
);

const options = listbox
  ? Array.from(listbox.querySelectorAll<HTMLElement>('[role="option"]'))
  : [];
const labels = options.map(
  (option) => option.querySelector('.sp-palette-label')?.textContent ?? '',
);

let visible: HTMLElement[] = [];
let activeIndex = -1;
let countTimer: ReturnType<typeof setTimeout> | null = null;

export function isPaletteOpen(): boolean {
  return dialog?.open === true;
}

function setActive(index: number): void {
  activeIndex = index;
  options.forEach((option) => option.setAttribute('aria-selected', 'false'));
  const active = visible[index];
  if (!active || !input) {
    input?.removeAttribute('aria-activedescendant');
    return;
  }
  active.setAttribute('aria-selected', 'true');
  input.setAttribute('aria-activedescendant', active.id);
  active.scrollIntoView({ block: 'nearest' });
}

function render(query: string): void {
  if (!listbox || !input || !empty) return;
  const ranked = rankCommands(query, labels);
  const keep = new Set(ranked);
  options.forEach((option, index) => {
    option.hidden = !keep.has(index);
  });
  visible = ranked.map((index) => options[index]);
  visible.forEach((option) => listbox.append(option));
  if (visible.length === 0) {
    listbox.hidden = true;
    empty.textContent = strings.palette.noResults(query.trim());
    empty.hidden = false;
    input.setAttribute('aria-expanded', 'false');
    setActive(-1);
  } else {
    listbox.hidden = false;
    empty.hidden = true;
    input.setAttribute('aria-expanded', 'true');
    setActive(0);
  }
}

function scheduleCount(): void {
  if (countTimer !== null) clearTimeout(countTimer);
  countTimer = setTimeout(() => {
    countTimer = null;
    if (status) status.textContent = strings.palette.count(visible.length);
  }, COUNT_DEBOUNCE_MS);
}

export function openPalette(): void {
  if (!dialog || !input || dialog.open) return;
  input.value = '';
  if (status) status.textContent = '';
  render('');
  dialog.showModal();
  input.setAttribute('aria-expanded', 'true');
  input.focus();
}

export function togglePalette(): void {
  if (!dialog) return;
  if (dialog.open) dialog.close();
  else openPalette();
}

function run(option: HTMLElement): void {
  const action = option.dataset.action;
  const value = option.dataset.value ?? '';
  const href = option.dataset.href;
  dialog?.close();
  if (action === 'goto') {
    if (document.activeElement instanceof HTMLElement)
      document.activeElement.blur();
    const link = document.querySelector<HTMLElement>(
      '.sp-nav-links a[href$="#' + value + '"]',
    );
    if (link) link.click();
    else location.assign('/#' + value);
  } else if (action === 'project') {
    const card = document.querySelector<HTMLElement>(
      'a.sp-card-link[href="/projects/' + value + '"]',
    );
    if (card) card.click();
    else if (href) location.assign(href);
  } else if (action === 'link') {
    if (href) location.assign(href);
  } else if (action === 'run-all') {
    getControls()?.runAll();
  } else if (action === 'replay') {
    getControls()?.replay();
  } else if (action === 'speed') {
    getControls()?.setSpeed(parseSpeed(value));
  } else if (action === 'theme') {
    setTheme(parseTheme(value));
  }
}

if (dialog && input && listbox) {
  if (document.documentElement.dataset.platform === 'apple') {
    document
      .querySelectorAll<HTMLElement>('[data-palette-open]')
      .forEach((button) => {
        button.setAttribute(
          'aria-label',
          strings.palette.navButtonLabel(strings.palette.appleKeyLabel),
        );
        button.setAttribute('aria-keyshortcuts', 'Meta+K');
      });
  }

  input.addEventListener('input', () => {
    render(input.value);
    scheduleCount();
  });

  input.addEventListener('keydown', (event) => {
    if (event.isComposing) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const count = visible.length;
      if (count === 0) return;
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setActive((activeIndex + step + count) % count);
    } else if (event.key === 'Enter') {
      const active = visible[activeIndex];
      if (active) {
        event.preventDefault();
        run(active);
      }
    }
  });

  listbox.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const option = target.closest<HTMLElement>('[role="option"]');
    if (option) run(option);
  });

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener('close', () => {
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
    if (countTimer !== null) {
      clearTimeout(countTimer);
      countTimer = null;
    }
  });

  document.addEventListener(OPEN_PALETTE_EVENT, openPalette);
  document.addEventListener('click', (event) => {
    const target = event.target;
    if (target instanceof Element && target.closest('[data-palette-open]'))
      openPalette();
  });
}
