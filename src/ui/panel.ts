// ─────────────────────────────────────────────────────────────
// The panel at the bottom: name, distance, buttons and story of
// the selected Starcatcher. This file only draws, it decides nothing.
// ─────────────────────────────────────────────────────────────
import type { CheckResult } from '../game/rules';
import type { Owner, Portal } from '../game/types';

export interface PanelView {
  portal: Portal;
  owner: Owner;
  /** null = your location is unknown */
  distanceM: number | null;
  capture: CheckResult;
  canUndo: boolean;
  showStory: boolean;
}

export interface PanelHandlers {
  onCapture(): void;
  onUndo(): void;
}

const OWNER_TEXT: Record<Owner, string> = {
  none: 'Unclaimed',
  me: 'Yours',
  other: 'Held by another player',
};

export function renderPanel(panel: HTMLElement, view: PanelView, handlers: PanelHandlers) {
  const { portal, owner, distanceM, capture } = view;

  panel.innerHTML = `
    <div class="kicker">Starcatcher</div>
    <h1>${escapeHtml(portal.name)}</h1>
    <div class="meta">
      <span class="owner owner-${owner}">${OWNER_TEXT[owner]}</span>
      <span>${distanceM === null ? 'Distance unknown' : `${Math.round(distanceM)} m away`}</span>
    </div>
    <div class="actions">
      <button id="capture" class="primary" ${capture.ok ? '' : 'disabled'}>Capture</button>
      ${view.canUndo ? '<button id="undo" class="ghost">Undo</button>' : ''}
    </div>
    ${capture.ok ? '' : `<p class="hint">${escapeHtml(capture.reason)}</p>`}
    ${
      view.showStory
        ? `<section class="story">
             <div class="kicker">Memory</div>
             <p>${escapeHtml(portal.story)}</p>
             ${portal.source ? `<small>Source: ${escapeHtml(portal.source)}</small>` : ''}
           </section>`
        : '<p class="hint locked">Capture this place to learn its memory.</p>'
    }
  `;

  panel.querySelector('#capture')?.addEventListener('click', handlers.onCapture);
  panel.querySelector('#undo')?.addEventListener('click', handlers.onUndo);
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}
