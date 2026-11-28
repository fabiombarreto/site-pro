import './CommandPalette.css';
import { strings } from '../../strings';

export function ShortcutsDialog(): React.JSX.Element {
  const kbd = strings.shortcuts.kbd;
  const items = strings.shortcuts.items;
  return (
    <dialog
      id="shortcuts-dialog"
      className="sp-palette sp-shortcuts"
      aria-labelledby="shortcuts-title"
    >
      {/* A paragraph, not a heading: the page keeps exactly one h2 per section. */}
      <p id="shortcuts-title" className="sp-shortcuts-title text-xl">
        {strings.shortcuts.title}
      </p>
      <dl className="sp-shortcuts-list text-sm">
        <div className="sp-shortcuts-row">
          <dt>
            <kbd>{kbd.skip}</kbd>
          </dt>
          <dd>{items[0].label}</dd>
        </div>
        <div className="sp-shortcuts-row">
          <dt>
            <kbd>{kbd.runAll}</kbd>
          </dt>
          <dd>{items[1].label}</dd>
        </div>
        <div className="sp-shortcuts-row">
          <dt>
            <kbd className="sp-kbd-ctrl">{kbd.paletteCtrl}</kbd>
            <kbd className="sp-kbd-apple">{kbd.paletteApple}</kbd>
          </dt>
          <dd>{items[2].label}</dd>
        </div>
        <div className="sp-shortcuts-row">
          <dt>
            <kbd>{kbd.help}</kbd>
          </dt>
          <dd>{items[3].label}</dd>
        </div>
      </dl>
      <button
        type="button"
        className="sp-palette-close sp-btn sp-btn-secondary text-sm"
        data-shortcuts-close
      >
        {strings.shortcuts.close}
      </button>
    </dialog>
  );
}
