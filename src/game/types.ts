// ─────────────────────────────────────────────────────────────
// Core data types of the game.
// This file knows nothing about the map or storage – only concepts.
// ─────────────────────────────────────────────────────────────

/** A position on Earth (latitude and longitude). */
export interface LatLng {
  lat: number;
  lng: number;
}

/** A Starcatcher: a real place that is played for. */
export interface Portal {
  id: string;
  name: string;
  position: LatLng;
  /** The real history of the place – the "memory" you learn when capturing it. */
  story: string;
  /** Where the story comes from (attribution). */
  source?: string;
}

/** Who holds a Starcatcher right now, and who held it before (for undo). */
export interface PortalState {
  ownerId: string | null;
  previousOwnerId: string | null;
}

/** The current state of the world, by portal ID. */
export type WorldState = Record<string, PortalState>;

/** Ownership as seen by the player looking at the screen. */
export type Owner = 'me' | 'other' | 'none';
