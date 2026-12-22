// ─────────────────────────────────────────────────────────────
// The Starcatchers. Maintained by hand for now; later they will
// come from OpenStreetMap and a database.
//
// Rules for new entries:
// - Coordinates only from OpenStreetMap or measured on site yourself.
// - Story in your own words; take over facts only, never someone else's wording.
// - Name every source a fact comes from.
// ─────────────────────────────────────────────────────────────
import type { Portal } from '../game/types';

export const PORTALS: Portal[] = [
  {
    id: 'bt-roehrensee-signal',
    name: 'Röhrensee Halt – The Old Signal',
    // OpenStreetMap, node 6049482236 (information board "Haltepunkt Röhrensee"), ODbL 1.0
    // https://www.openstreetmap.org/node/6049482236
    position: { lat: 49.9306624, lng: 11.5736286 },
    // Own text. All facts checked against the German Wikipedia article on 2026-12-22:
    // https://de.wikipedia.org/wiki/Bahnstrecke_Bayreuth–Hollfeld
    story:
      'The railway from Bayreuth to Hollfeld opened on 12 March 1904. Twenty years later, on ' +
      '7 July 1924, an accident at the Röhrensee level crossing cost four lives. On 4 June 1995, ' +
      'a railcar shuttled between Weidenberg and the Röhrensee halt every two hours. It was the ' +
      'last official passenger train here. Parts of the old line have since become a foot and cycle path.',
    source:
      'Own text. Facts: Wikipedia (German), "Bahnstrecke Bayreuth–Hollfeld". ' +
      'Location: © OpenStreetMap contributors',
  },
];
