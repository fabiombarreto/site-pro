import { createLogLine } from './LogLine';
import type { LogLevel } from './LogLine';
import { h } from './dom';

export interface Toast {
  el: HTMLDivElement;
  setOpacity(value: number): void;
}

export function createToast(level: LogLevel, text: string): Toast {
  const el = h('div', 'sp-toast', { 'aria-hidden': 'true' });
  el.append(createLogLine(level, text).el);
  let last = -1;
  return {
    el,
    setOpacity(value) {
      if (value === last) return;
      last = value;
      el.style.opacity = String(value);
      el.style.transform = `translateY(${(1 - value) * 8}px)`;
    },
  };
}
