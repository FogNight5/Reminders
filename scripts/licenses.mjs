// ─────────────────────────────────────────────────────────────
// Collects the license texts of all third-party code that ships to
// players with the app and writes them to public/third-party-licenses.txt.
// Vite copies the file to dist/ when building.
//
// Three kinds of third-party code end up in the app:
//  1. npm packages we depend on (from package-lock.json, non-dev).
//  2. Code that MapLibre copied into its own source files ("vendored"),
//     which does not exist as a separate package (see VENDORED below).
//  3. Small runtime helpers the bundler (Rolldown, used by Vite)
//     writes into the output (see BUILD_TOOLS below).
//
// After collecting, the script CHECKS MapLibre's source maps: every
// package bundled inside MapLibre must be listed, and every file in
// MapLibre that carries a foreign copyright must be known. If not,
// the build fails, so a library update can never sneak in unlicensed code.
//
// Runs automatically on `npm run build`, or via `node scripts/licenses.mjs`.
// ─────────────────────────────────────────────────────────────
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const lock = JSON.parse(readFileSync(join(root, 'package-lock.json'), 'utf8'));

const ISC_BODY = `Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.`;

/**
 * Code that MapLibre copied into its own files. `file` is the MapLibre source
 * file that contains it; the check below uses it to recognize known cases.
 */
const VENDORED = [
  {
    name: '@mapbox/grid-index (copied into maplibre-gl)',
    file: 'src/util/transferable_grid_index.ts',
    license: 'ISC',
    text: `Copyright (c) 2016, Mapbox\n\n${ISC_BODY}`,
  },
  {
    name: '@mapbox/whoots-js (formula inlined into maplibre-gl)',
    file: 'src/tile/tile_id.ts',
    license: 'ISC',
    text: `Copyright (c) 2017, Mapbox\n\n${ISC_BODY}`,
  },
];

/** Build tools that write some of their own code (runtime helpers) into the output. */
const BUILD_TOOLS = ['rolldown'];

const parts = [];
const names = new Set();
const missing = [];

/** Looks for a "License" section in the README and returns it (or undefined). */
function licenseFromReadme(dir) {
  const readme = existsSync(dir) ? readdirSync(dir).find((f) => /^readme(\.|$)/i.test(f)) : undefined;
  if (!readme) return undefined;
  const lines = readFileSync(join(dir, readme), 'utf8').split(/\r?\n/);
  const start = lines.findIndex((l) => /^#+\s*licen[cs]e/i.test(l));
  if (start < 0) return undefined;
  const level = lines[start].match(/^#+/)[0].length;
  let end = lines.findIndex((l, i) => i > start && /^#+\s/.test(l) && l.match(/^#+/)[0].length <= level);
  if (end < 0) end = lines.length;
  const section = lines.slice(start + 1, end).join('\n').trim();
  // Only use it if it really contains a license text and not just a link.
  return /copyright/i.test(section) && section.length > 200 ? section : undefined;
}

/** Reads all license texts of a package (LICENSE, plus e.g. THIRD-PARTY-LICENSE). */
function licenseTexts(dir) {
  if (!existsSync(dir)) return undefined;
  const files = readdirSync(dir)
    .filter((f) => /^((third[-_]party[-_])?licen[cs]es?|copying|notice)(\.|$)/i.test(f))
    .sort((a, b) => a.length - b.length); // main LICENSE first
  if (!files.length) return undefined;
  return files.map((f) => readFileSync(join(dir, f), 'utf8').trim()).join('\n\n---\n\n');
}

function addPackage(path, info, note = '') {
  const dir = join(root, path);
  const name = path.replace(/^.*node_modules\//, '');
  let text = licenseTexts(dir) ?? licenseFromReadme(dir);
  if (!text) {
    // Fallback: only a declaration in package.json. That is NOT enough. The build
    // fails so the full text gets added by hand.
    const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
    const author = typeof pkg.author === 'string' ? pkg.author : pkg.author?.name;
    text = `License per package.json: ${pkg.license ?? 'unknown'}` +
      (author ? `\nAuthor: ${author}` : '') +
      (pkg.repository ? `\nSource: ${pkg.repository.url ?? pkg.repository}` : '');
    missing.push(name);
  }
  names.add(name);
  parts.push(`${name} ${info.version} (${info.license ?? 'unknown'})${note}\n${'-'.repeat(60)}\n${text}`);
}

// 1. npm packages that ship with the app
for (const [path, info] of Object.entries(lock.packages)) {
  if (!path || info.dev) continue; // skip the project itself and dev tools
  if (path.replace(/^.*node_modules\//, '').startsWith('@types/')) continue; // types only
  addPackage(path, info);
}

// 2. Code copied into MapLibre
for (const v of VENDORED) {
  parts.push(`${v.name} (${v.license})\n${'-'.repeat(60)}\n${v.text}`);
}

// 3. Runtime helpers from the bundler
for (const tool of BUILD_TOOLS) {
  const path = `node_modules/${tool}`;
  addPackage(path, lock.packages[path], ' – runtime helpers written into the build output');
}

// ── Check against MapLibre's source maps ─────────────────────
const mlDist = join(root, 'node_modules', 'maplibre-gl', 'dist');
for (const mapFile of ['maplibre-gl.mjs.map', 'maplibre-gl-worker.mjs.map']) {
  const map = JSON.parse(readFileSync(join(mlDist, mapFile), 'utf8'));
  map.sources.forEach((src, i) => {
    const nm = src.lastIndexOf('node_modules/');
    if (nm >= 0) {
      // A package bundled inside MapLibre: must be in our list.
      const rest = src.slice(nm + 'node_modules/'.length).split('/');
      const pkg = rest[0].startsWith('@') ? `${rest[0]}/${rest[1]}` : rest[0];
      if (!names.has(pkg)) missing.push(`${pkg} (bundled inside maplibre-gl)`);
      return;
    }
    // MapLibre's own file: a foreign copyright means copied code.
    const file = src.replace(/^(\.\.\/)+/, '');
    const content = map.sourcesContent?.[i] ?? '';
    const foreign = (content.match(/copyright[^\n]*/gi) ?? []).filter(
      (l) => !/maplibre/i.test(l) && !/copyright notice/i.test(l),
    );
    if (foreign.length && !VENDORED.some((v) => v.file === file)) {
      missing.push(`${file} in maplibre-gl ("${foreign[0].trim()}")`);
    }
  });
}

// Who owns Reminders itself. Shown at the top of the license file.
const COPYRIGHT_HOLDER = 'FogNight5';
const FIRST_YEAR = 2026;
const year = new Date().getFullYear();
const years = year > FIRST_YEAR ? `${FIRST_YEAR}–${year}` : `${FIRST_YEAR}`;

// The header makes clear that the licenses below apply ONLY to the listed
// third-party components – not to Reminders itself.
const header = `Reminders – third-party licenses
${'='.repeat(60)}

Reminders itself
----------------
Copyright (c) ${years} ${COPYRIGHT_HOLDER}. All rights reserved.
Reminders is proprietary software. Its own code, texts, design and game
content are NOT licensed under any of the licenses in this file.

Third-party components
----------------------
Reminders includes the open-source components listed below. Each is
distributed under its own license, reproduced in full as that license
requires. Each license applies only to the component it is listed with.

Data and services used at runtime (not included in the app):
- Map data © OpenStreetMap contributors (ODbL 1.0), https://www.openstreetmap.org/copyright
- Map tiles: OpenFreeMap, © OpenMapTiles

${'='.repeat(60)}

`;

const OUT_FILE = 'third-party-licenses.txt';
mkdirSync(join(root, 'public'), { recursive: true });
writeFileSync(join(root, 'public', OUT_FILE), header + parts.join('\n\n\n') + '\n');
console.log(`${OUT_FILE}: ${parts.length} entries`);
if (missing.length) {
  console.error(`ERROR: No full license text for:\n  - ${[...new Set(missing)].join('\n  - ')}`);
  process.exit(1);
}
