import { togglePalette } from './palette';
import { isPaletteShortcut, isShortcutsKey } from './shortcut-keys';

const palette = document.querySelector<HTMLDialogElement>('#command-palette');
const shortcuts =
  document.querySelector<HTMLDialogElement>('#shortcuts-dialog');

function inTextField(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  // A field inside a dialog that just closed keeps focus until the browser's next focus fixup.
  if (target.closest('dialog:not([open])')) return false;
  return target.matches('input, textarea, select') || target.isContentEditable;
}

function anyDialogOpen(): boolean {
  return palette?.open === true || shortcuts?.open === true;
}

// Bubble phase on purpose, and the native Esc is never prevented.
document.addEventListener('keydown', (event) => {
  if (event.isComposing) return;
  if (isPaletteShortcut(event)) {
    event.preventDefault();
    if (shortcuts?.open) return;
    togglePalette();
  } else if (isShortcutsKey(event, inTextField(event.target))) {
    if (anyDialogOpen()) return;
    event.preventDefault();
    shortcuts?.showModal();
  } else if (event.key === 'Escape' && event.shiftKey && anyDialogOpen()) {
    // The runtime's own capture-phase listener runs all.
    palette?.close();
    shortcuts?.close();
  }
});

shortcuts
  ?.querySelector('[data-shortcuts-close]')
  ?.addEventListener('click', () => shortcuts.close());

shortcuts?.addEventListener('click', (event) => {
  if (event.target === shortcuts) shortcuts.close();
});
