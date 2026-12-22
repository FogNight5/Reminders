# Reminders architecture (as of stage 1)

## The big picture

```
 Phone / browser  ────────────────────────────────────────────────────────────
 │                                                                           │
 │  index.html  ──loads──►  src/main.ts  (wires everything)                  │
 │                            │                                              │
 │        ┌───────────────────┼────────────────────┬──────────────────┐      │
 │        ▼                   ▼                    ▼                  ▼      │
 │  src/game/            src/data/            src/storage/        src/ui/    │
 │  game rules           Starcatchers         who holds what      map, panel │
 │  (pure logic)         (list)               (localStorage)      (MapLibre) │
 │                                                                   │       │
 │  src/location/ (GPS) ──► main.ts                                  │       │
 ────────────────────────────────────────────────────────────────────┼────────
                                                                     ▼
                                                         Internet: OpenFreeMap servers
                                                         (map tiles, fonts, icons)
```

There is **no server of our own yet**. Everything runs in the browser. The only
outside connection is loading the map from OpenFreeMap.

## Building blocks

| Building block | What it does | Replaceable with |
|---|---|---|
| **Vite** (tool) | Runs the dev server and builds the finished app into `dist/` | – (standard) |
| **TypeScript** (language) | JavaScript with types. Catches errors before the app runs | – |
| **MapLibre GL JS** (library) | Draws the map and the game objects that sit *on* it: Starcatcher dots, their 40 m range circles and your position dot. These must move and zoom with the map, so the map library draws them. Buttons and the panel are normal HTML (`src/ui/panel.ts`, `index.html`) | Leaflet, OpenLayers |
| **OpenFreeMap** (service) | Serves OpenStreetMap data as "tiles" | own tile server, MapTiler, Stadia |
| **localStorage** (browser) | Stores who holds which Starcatcher on the device | later Supabase/own server |
| **Geolocation API** (browser) | Provides the GPS position, only with permission | – |

## Layers in the code

1. **`src/game/`: rules.** Pure functions. They know nothing about the map or
   storage. These files are meant to run on the server later, so nobody can
   bypass the rules in their own browser.
2. **`src/storage/`: storage.** One interface (`GameStore`) with one
   implementation today (device). A server would be a second implementation of
   the same interface.
3. **`src/location/`: GPS.** Reports the device's position or a problem.
4. **`src/ui/`: presentation.** Map and panel. Only draws, decides nothing.
5. **`src/main.ts`: wiring.** Starts the app and connects the parts. New features
   get their own file; `main.ts` only gains the lines that connect them.

## What is stored

For each captured Starcatcher, one small entry:

```
"bt-roehrensee-signal": { ownerId, previousOwnerId }
```

- **Capture** changes only this entry: you become the owner, the old owner
  moves to `previousOwnerId`.
- **Undo** gives the place back to the previous owner. It is possible as long as
  you still hold the place, i.e. nobody else has captured it since.
- A new GPS position changes only the distance, never the ownership.

### Later, on the server: an action log against cheating

The server will additionally write down every action (who, what, when). It is
only for finding and reverting cheating, e.g. captures in Bayreuth and Berlin
within ten minutes. The app never receives this log, because it would reveal who
was where and when. The current state is stored directly, not computed from the
log. Both are written in one database transaction so they cannot disagree.

## Deliberate decisions and their limits

| Decision | Reason | Limit |
|---|---|---|
| Web app instead of app-store app | One codebase for all devices, no store needed | Location only while the app is open |
| No framework (React etc.) | Less to learn; the UI is still small | Worth adding once there are many screens |
| Third-party map tiles | Free, usable right away | The provider sees IP and map area |
| State only on the device | No server, no privacy risk | No multiplayer, data gone when browser data is cleared |
