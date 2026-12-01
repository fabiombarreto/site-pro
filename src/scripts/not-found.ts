import { buildStrings, strings } from '../strings';
import { cutPath, decodePath, suggestFor } from './not-found-suggest';
import {
  TYPED_PATH_MAX,
  easeOut,
  openProgress,
  totalDuration,
  typedChars,
} from './not-found-timing';

const PATH_MAX = 80;

function startTyping(win: HTMLElement, path: string): void {
  const root = document.documentElement;
  const text = buildStrings.openCall(cutPath(path, TYPED_PATH_MAX));
  const length = text.length;
  const cmd = document.createElement('div');
  cmd.className = 'sp-enoent-cmd';
  cmd.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cmd);

  let start: number | null = null;
  let opening = false;
  const frame = (now: number) => {
    if (start === null) start = now;
    const elapsed = now - start;
    cmd.textContent = text.slice(0, typedChars(elapsed, length));
    const progress = openProgress(elapsed, length);
    if (progress > 0) {
      const eased = easeOut(progress);
      win.style.opacity = String(eased);
      win.style.transform = `scale(${0.96 + 0.04 * eased})`;
      if (!opening) {
        opening = true;
        root.removeAttribute('data-enoent-typing');
      }
    }
    if (elapsed >= totalDuration(length)) {
      cmd.remove();
      win.style.opacity = '';
      win.style.transform = '';
      return;
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

function init(): void {
  const root = document.documentElement;
  root.setAttribute('data-enoent-started', '');
  const win = document.querySelector<HTMLElement>('.sp-enoent-window');
  if (!win) return;
  const slugs = (win.dataset.enoentSlugs ?? '').split(' ').filter(Boolean);
  const path = decodePath(location.pathname);

  const pathEl = win.querySelector<HTMLElement>('.sp-enoent-path');
  if (pathEl) {
    pathEl.textContent = strings.enoent.openSuffix(cutPath(path, PATH_MAX));
  }
  const link = win.querySelector<HTMLAnchorElement>('.sp-enoent-suggest');
  if (link) {
    const destination = suggestFor(path, slugs);
    link.href = destination;
    link.textContent = destination;
  }

  if (root.hasAttribute('data-enoent-typing')) startTyping(win, path);
}

init();
