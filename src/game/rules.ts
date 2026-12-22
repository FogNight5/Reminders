// ─────────────────────────────────────────────────────────────
// The game rules. Only "pure" functions: they take data and return
// results without knowing about the map, storage or screen.
// The server will later run the same rules.
// ─────────────────────────────────────────────────────────────
import { distanceMeters } from './geo';
import type { LatLng, Owner, Portal, PortalState, WorldState } from './types';

/** How close you must be to a Starcatcher to act on it (meters). */
export const ACTION_RADIUS_M = 40;

/** The state of one Starcatcher. Without an entry, it is unclaimed. */
export function portalState(world: WorldState, portalId: string): PortalState {
  return world[portalId] ?? { ownerId: null, previousOwnerId: null };
}

/** Who holds this Starcatcher, from this player's point of view? */
export function ownerFor(state: PortalState, playerId: string): Owner {
  if (state.ownerId === null) return 'none';
  return state.ownerId === playerId ? 'me' : 'other';
}

export type CheckResult = { ok: true } | { ok: false; reason: string };

/** May this player capture this Starcatcher from their position? */
export function canCapture(
  portal: Portal,
  portalState: PortalState,
  playerId: string,
  playerPos: LatLng | null,
): CheckResult {
  if (!playerPos) return { ok: false, reason: 'Location unknown' };
  const d = distanceMeters(playerPos, portal.position);
  if (d > ACTION_RADIUS_M) {
    return { ok: false, reason: `Move ${Math.round(d - ACTION_RADIUS_M)} m closer` };
  }
  if (portalState.ownerId === playerId) return { ok: false, reason: 'Already yours' };
  return { ok: true };
}

/** The state after this player captures the Starcatcher. */
export function afterCapture(state: PortalState, playerId: string): PortalState {
  return { ownerId: playerId, previousOwnerId: state.ownerId };
}

/** You may undo your capture as long as nobody else has captured the place since. */
export function canUndo(state: PortalState, playerId: string): boolean {
  return state.ownerId === playerId;
}

/** The state after an undo: the previous owner gets the place back. */
export function afterUndo(state: PortalState): PortalState {
  return { ownerId: state.previousOwnerId, previousOwnerId: null };
}
