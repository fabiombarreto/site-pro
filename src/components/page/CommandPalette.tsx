import './CommandPalette.css';
import type { PaletteCommand } from '../../sections/palette-commands';
import { strings } from '../../strings';

interface CommandPaletteProps {
  commands: readonly PaletteCommand[];
}

export function CommandPalette({
  commands,
}: CommandPaletteProps): React.JSX.Element {
  return (
    <dialog
      id="command-palette"
      className="sp-palette"
      aria-label={strings.palette.title}
    >
      <input
        id="palette-input"
        className="sp-palette-input text-md"
        type="text"
        role="combobox"
        aria-expanded="false"
        aria-controls="palette-listbox"
        aria-autocomplete="list"
        aria-label={strings.palette.inputLabel}
        placeholder={strings.palette.placeholder}
        autoComplete="off"
        spellCheck={false}
      />
      <ul
        id="palette-listbox"
        className="sp-palette-list"
        role="listbox"
        aria-label={strings.palette.listLabel}
      >
        {commands.map((command, index) => (
          <li
            key={command.id}
            role="option"
            id={`palette-option-${index}`}
            aria-selected="false"
            className="sp-palette-option text-sm"
            data-action={command.action}
            data-value={command.value}
            data-href={command.href}
          >
            <span className="sp-palette-label">{command.label}</span>
          </li>
        ))}
      </ul>
      <p className="sp-palette-empty text-sm" hidden />
      <div className="sp-palette-status" role="status" aria-live="polite" />
    </dialog>
  );
}
