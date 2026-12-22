// ─────────────────────────────────────────────────────────────
// Entry point: starts the app and connects storage, location,
// map and panel. The actual work happens in those files.
// ─────────────────────────────────────────────────────────────
import './style.css';
import { PORTALS } from './data/portals';
import { mountDevControls, type DevControls } from './dev/devControls';
import { distanceMeters } from './game/geo';
import { ACTION_RADIUS_M, canCapture, canUndo, ownerFor, portalState } from './game/rules';
import type { LatLng } from './game/types';
import { watchLocation } from './location/gps';
import { LocalGameStore, localPlayerId } from './storage/store';
import { createMap, type GameMap } from './ui/map';
import { renderPanel } from './ui/panel';
import { askForPin } from './ui/pin';

const $ = (sel: string) => document.querySelector(sel) as HTMLElement;

// Nothing below runs (no map, no location) until the PIN has been entered.
await askForPin();

// ── What the app currently knows ─────────────────────────────
const store = new LocalGameStore();
const playerId = localPlayerId();
let world = await store.load();
let playerPos: LatLng | null = null;
let status = 'Locating …';
let selectedId = PORTALS[0].id;
let followPlayer = true; // center the map on the next GPS position
let map: GameMap | null = null; // null until the map has loaded

// Developer mode (set location by clicking the map) exists in `npm run dev` and in
// builds made with VITE_DEV_TOOLS=true (the private test site), there only with
// `?dev` in the address. In every other build Vite removes all code behind it.
const DEV_REQUESTED = new URLSearchParams(location.search).has('dev');
const DEV_TOOLS = import.meta.env.DEV || (import.meta.env.VITE_DEV_TOOLS === 'true' && DEV_REQUESTED);
let devMode = DEV_TOOLS && DEV_REQUESTED;
let devControls: DevControls | null = null;

if (DEV_TOOLS) {
  devControls = mountDevControls(() => {
    devMode = !devMode;
    render();
  });
}

// ── Connect the parts ────────────────────────────────────────
createMap($('#map'), PORTALS[0].position).then((m) => {
  map = m;
  m.onPortalClick((id) => {
    selectedId = id;
    render();
  });
  if (DEV_TOOLS) {
    m.onMapClick((pos) => {
      if (!devMode) return;
      playerPos = pos;
      status = 'Location set by click (developer mode)';
      render();
    });
  }
  if (playerPos) m.flyTo(playerPos);
  render();
});

watchLocation(
  (pos, accuracyM) => {
    if (devMode) return; // in developer mode the clicked location wins
    playerPos = pos;
    status = `GPS ±${Math.round(accuracyM)} m`;
    if (followPlayer && map) {
      map.flyTo(pos);
      followPlayer = false;
    }
    render();
  },
  (problem) => {
    status = problem;
    render();
  },
);

$('#center').addEventListener('click', () => {
  followPlayer = true;
  if (playerPos) map?.flyTo(playerPos);
});

render();

// ── Show the current state on the screen ─────────────────────
function render() {
  $('#status').textContent = status;
  devControls?.setActive(devMode);

  map?.setPlayer(playerPos);
  map?.setPortals(
    PORTALS.map((portal) => ({
      portal,
      owner: ownerFor(portalState(world, portal.id), playerId),
      inRange: !!playerPos && distanceMeters(playerPos, portal.position) <= ACTION_RADIUS_M,
      selected: portal.id === selectedId,
    })),
  );

  const portal = PORTALS.find((p) => p.id === selectedId)!;
  const state = portalState(world, portal.id);
  const owner = ownerFor(state, playerId);
  renderPanel(
    $('#panel'),
    {
      portal,
      owner,
      distanceM: playerPos && distanceMeters(playerPos, portal.position),
      capture: canCapture(portal, state, playerId, playerPos),
      canUndo: canUndo(state, playerId),
      showStory: owner === 'me',
    },
    {
      onCapture: async () => {
        world = await store.capture(portal.id, playerId);
        render();
      },
      onUndo: async () => {
        world = await store.undo(portal.id, playerId);
        render();
      },
    },
  );
}
