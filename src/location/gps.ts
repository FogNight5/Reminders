// ─────────────────────────────────────────────────────────────
// The device's location. Reports new positions and problems,
// and knows nothing about the game or the map.
// ─────────────────────────────────────────────────────────────
import type { LatLng } from '../game/types';

export function watchLocation(
  onPosition: (pos: LatLng, accuracyM: number) => void,
  onProblem: (message: string) => void,
) {
  if (!('geolocation' in navigator)) {
    onProblem('This device does not provide a location');
    return;
  }
  navigator.geolocation.watchPosition(
    (p) => onPosition({ lat: p.coords.latitude, lng: p.coords.longitude }, p.coords.accuracy),
    (err) =>
      onProblem(
        err.code === err.PERMISSION_DENIED
          ? 'Location not allowed – please allow it in your browser settings'
          : 'No GPS signal',
      ),
    { enableHighAccuracy: true, maximumAge: 5_000, timeout: 20_000 },
  );
}
