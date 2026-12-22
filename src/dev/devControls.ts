// ─────────────────────────────────────────────────────────────
// Developer controls: a "Dev" button and a hint banner.
//
// Only used in `npm run dev` and on the private test site (see DEV_TOOLS in
// main.ts). Vite leaves this file out of any other build, because nothing uses it.
// ─────────────────────────────────────────────────────────────
// As text (`?inline`), so the styles are left out together with this file.
import css from './devControls.css?inline';

export interface DevControls {
  /** Updates the button and hint to match the current dev mode. */
  setActive(on: boolean): void;
}

export function mountDevControls(onToggle: () => void): DevControls {
  const style = document.createElement('style');
  style.textContent = css;
  document.head.append(style);

  const button = document.createElement('button');
  button.id = 'dev-toggle';
  button.title = 'Developer mode: set your location by clicking the map';
  button.addEventListener('click', onToggle);
  document.querySelector('#topbar .buttons')!.append(button);

  const hint = document.createElement('div');
  hint.id = 'dev-hint';
  hint.textContent = 'Click the map to set your location.';
  document.body.append(hint);

  return {
    setActive(on) {
      button.classList.toggle('active', on);
      button.textContent = on ? 'Dev: on' : 'Dev';
      document.body.classList.toggle('dev', on);
    },
  };
}
