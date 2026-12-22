// ─────────────────────────────────────────────────────────────
// Storage for the state of the world: who holds which Starcatcher.
// The app only talks to the `GameStore` interface. Today the
// browser's storage is behind it, later a server.
// ─────────────────────────────────────────────────────────────
import { afterCapture, afterUndo, canUndo, portalState } from '../game/rules';
import type { PortalState, WorldState } from '../game/types';

export interface GameStore {
  load(): Promise<WorldState>;
  /** Both return the new state of the world. */
  capture(portalId: string, playerId: string): Promise<WorldState>;
  undo(portalId: string, playerId: string): Promise<WorldState>;
}

const WORLD_KEY = 'reminders.world.v1';
const PLAYER_ID_KEY = 'reminders.playerId';

/** Stores the state in this device's browser (localStorage). */
export class LocalGameStore implements GameStore {
  private world: WorldState = {};

  async load(): Promise<WorldState> {
    try {
      this.world = JSON.parse(localStorage.getItem(WORLD_KEY) ?? '{}') as WorldState;
    } catch {
      this.world = {}; // storage unavailable or unreadable
    }
    return this.world;
  }

  async capture(portalId: string, playerId: string): Promise<WorldState> {
    return this.save(portalId, afterCapture(portalState(this.world, portalId), playerId));
  }

  async undo(portalId: string, playerId: string): Promise<WorldState> {
    const state = portalState(this.world, portalId);
    if (!canUndo(state, playerId)) return this.world;
    return this.save(portalId, afterUndo(state));
  }

  private save(portalId: string, state: PortalState): WorldState {
    this.world = { ...this.world, [portalId]: state };
    try {
      localStorage.setItem(WORLD_KEY, JSON.stringify(this.world));
    } catch {
      /* storage unavailable – the change only lasts until reload */
    }
    return this.world;
  }
}

/** A persistent, random player ID for this device (until there are accounts). */
export function localPlayerId(): string {
  try {
    let id = localStorage.getItem(PLAYER_ID_KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(PLAYER_ID_KEY, id);
    }
    return id;
  } catch {
    return 'local-player';
  }
}
