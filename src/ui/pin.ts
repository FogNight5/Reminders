// ─────────────────────────────────────────────────────────────
// PIN screen: shown every time the app is opened.
//
// This is a "private test" sign, NOT real protection: the check runs in the
// browser, and four digits are quickly guessed. Never hide secrets behind it.
//
// To change the PIN, replace PIN_HASH with the output of (here for 1234):
// node -e "console.log(require('crypto').createHash('sha256').update('reminders:1234').digest('hex'))"
// ─────────────────────────────────────────────────────────────
import './pin.css';

const PIN_HASH = 'ce402bb78e080b93d37bf68d3c5b47548dc87be8c41971db36f0dfa6514d7e16';

async function isCorrect(pin: string): Promise<boolean> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`reminders:${pin}`));
  const hex = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
  return hex === PIN_HASH;
}

/** Shows the PIN screen and waits until the correct PIN has been entered. */
export function askForPin(): Promise<void> {
  // Browsers offer `crypto.subtle` only over HTTPS and on localhost. Skip the PIN
  // when testing the dev server from a phone via http://192.168.…
  if (import.meta.env.DEV && !isSecureContext) return Promise.resolve();

  const screen = document.createElement('div');
  screen.id = 'pin-screen';
  screen.innerHTML = `
    <h1>Reminders</h1>
    <label for="pin">Private test. Please enter the PIN.</label>
    <input id="pin" type="password" inputmode="numeric" maxlength="4" autocomplete="off" />
    <p role="alert"></p>
  `;
  document.body.append(screen);

  const input = screen.querySelector('input')!;
  const message = screen.querySelector('p')!;
  input.focus();

  return new Promise((resolve) => {
    input.addEventListener('input', async () => {
      input.value = input.value.replace(/\D/g, '');
      if (input.value.length === 0) return;
      message.textContent = '';
      if (input.value.length < 4) return;

      if (await isCorrect(input.value)) {
        screen.remove();
        resolve();
      } else {
        input.value = '';
        message.textContent = 'Wrong PIN';
      }
    });
  });
}
