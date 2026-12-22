// ─────────────────────────────────────────────────────────────
// Developer controls: a "Dev" button and a hint banner.
//
// This module is only loaded with `npm run dev` (see main.ts).
// In the built app for players it does not exist at all – not even
// as dead code – because the import sits behind `import.meta.env.DEV`.
// ─────────────────────────────────────────────────────────────
import './devControls.css';

export interface DevControls {
  /** Updates the button and hint to match the current dev mode. */
  setActive(on: boolean): void;
}

export function mountDevControls(onToggle: () => void): DevControls {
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
