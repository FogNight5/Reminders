// ─────────────────────────────────────────────────────────────
// Geometry helpers: distances and circles on the globe.
// ─────────────────────────────────────────────────────────────
import type { LatLng } from './types';

const EARTH_RADIUS_M = 6_371_000;
const toRad = (deg: number) => (deg * Math.PI) / 180;
const toDeg = (rad: number) => (rad * 180) / Math.PI;

/** Distance between two points in meters (haversine formula). */
export function distanceMeters(a: LatLng, b: LatLng): number {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(h));
}

/**
 * A circle as a polygon (for the map), e.g. the range of a Starcatcher.
 * Returns a list of [lng, lat] pairs – the format map libraries expect.
 */
export function circlePolygon(center: LatLng, radiusM: number, steps = 64): [number, number][] {
  const coords: [number, number][] = [];
  const lat1 = toRad(center.lat);
  const lng1 = toRad(center.lng);
  const d = radiusM / EARTH_RADIUS_M;
  for (let i = 0; i <= steps; i++) {
    const bearing = (2 * Math.PI * i) / steps;
    const lat2 = Math.asin(
      Math.sin(lat1) * Math.cos(d) + Math.cos(lat1) * Math.sin(d) * Math.cos(bearing),
    );
    const lng2 =
      lng1 +
      Math.atan2(
        Math.sin(bearing) * Math.sin(d) * Math.cos(lat1),
        Math.cos(d) - Math.sin(lat1) * Math.sin(lat2),
      );
    coords.push([toDeg(lng2), toDeg(lat2)]);
  }
  return coords;
}
