# Reminders

**A location-based game where you walk to real places, capture them, and learn
their history.**

Real places around you, called Starcatchers, hold memories: true stories of
what once happened there. Walk up to one, capture it, and discover its story.

![The map with a captured Starcatcher and its memory](docs/screenshot.jpg)

## Status: stage 1

- Map (MapLibre GL + OpenStreetMap via OpenFreeMap)
- your own location from the device's GPS
- one Starcatcher; "Capture" only works within 40 m
- your own capture can be undone
- everything is stored locally on the device, no server yet

## Getting started

Requirement: [Node.js](https://nodejs.org) (LTS).

```powershell
npm install
npm run dev
```

Then open <http://localhost:5173/?dev>. With `?dev` (or the **Dev** button), a
click on the map sets your location, so you can test everything at your desk.

Developer mode exists in `npm run dev` and on the private test site, there only
with `?dev` in the address. The switch for the test site is
`VITE_DEV_TOOLS: 'true'` in `.github/workflows/pages.yml`. A build without it
contains no trace of developer mode (code in `src/dev/`).
Remember: everything shipped to the browser is readable by anyone, so never put
secrets (keys, passwords, internal URLs) into frontend code.

More commands:

| Command | Purpose |
|---|---|
| `npm run build` | Collect licenses, check types and build the finished app into `dist/` |
| `npm run preview` | View the built app locally |
| `npm run typecheck` | TypeScript check only |
| `npm run licenses` | Regenerate `public/third-party-licenses.txt` only |

On a phone, location only works over **HTTPS**, i.e. once the app is online
(e.g. GitHub Pages).

## Structure

```
src/
  game/        game rules – pure functions, know nothing about map or storage
    types.ts     concepts: portal, state of the world
    geo.ts       distances and circles
    rules.ts     range, capture, undo
  data/
    portals.ts   the Starcatchers (hand-maintained for now)
  storage/
    store.ts     save who holds what (today: device, later: server)
  location/
    gps.ts       the device's location
  ui/
    map.ts       draw the map
    panel.ts     draw the panel at the bottom
    pin.ts       PIN screen for the private test (a sign, not real protection)
  dev/           developer mode, only in `npm run dev`
  main.ts      starts the app and connects the parts
  style.css
scripts/
  licenses.mjs collects the license texts of all bundled packages
docs/
  ARCHITECTURE.md  how the app is built
```

**What is stored:** for each Starcatcher, who holds it now and who held it
before. Undo gives it back to the previous owner.

## Sources

Map data © OpenStreetMap contributors, tiles by OpenFreeMap / OpenMapTiles.
Licenses of the bundled software: `third-party-licenses.txt` (linked in the app).

## License

Copyright (c) 2026 FogNight5. All rights reserved.

The code is public to read, but there is no open-source license: please do not
copy, modify or redistribute it without permission. Third-party components and
the map data keep their own licenses.
