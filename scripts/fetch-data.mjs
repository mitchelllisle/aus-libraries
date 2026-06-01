// fetch-data.mjs — query Wikidata SPARQL at build time, write static JSON to public/data/
// Run: node scripts/fetch-data.mjs
import { writeFileSync, mkdirSync } from 'fs';

const ENDPOINT = 'https://query.wikidata.org/sparql';
const OUT = new URL('../public/data/', import.meta.url);

mkdirSync(OUT, { recursive: true });

// Query state via property path (P131+) and filter to state/territory instances
// This is more reliable than nested OPTIONAL since the admin hierarchy depth varies.
const QUERY = `
SELECT ?library ?libraryLabel ?coords ?locLabel ?inception ?website WHERE {
  ?library (wdt:P31/wdt:P279*) wd:Q7075.
  ?library wdt:P17 wd:Q408.
  ?library wdt:P625 ?coords.
  OPTIONAL {
    ?library wdt:P131 ?loc.
  }
  OPTIONAL { ?library wdt:P571 ?inception. }
  OPTIONAL { ?library wdt:P856 ?website. }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en,mul". }
}
`;

async function sparql(query) {
  const url = `${ENDPOINT}?query=${encodeURIComponent(query)}&format=json`;
  const res = await fetch(url, {
    headers: { 'User-Agent': 'aus-libraries-article/1.0 (https://github.com/mitchelllisle/aus-libraries)' }
  });
  if (!res.ok) throw new Error(`SPARQL error: ${res.status} ${res.statusText}`);
  const text = (await res.text()).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '');
  return JSON.parse(text).results.bindings;
}

function parseCoords(point) {
  const m = point?.match(/Point\(([+-]?\d+\.?\d*)\s+([+-]?\d+\.?\d*)\)/i);
  if (!m) return null;
  return { lng: parseFloat(m[1]), lat: parseFloat(m[2]) };
}

function parseYear(isoDate) {
  if (!isoDate) return null;
  const m = isoDate.match(/^(\d{4})/);
  return m ? Number(m[1]) : null;
}

function decadeOf(year) {
  return Math.floor(year / 10) * 10;
}

// Map any location label that might be a city/suburb/region → Australian state code
// Includes the state names themselves so P131=state works directly.
const STATE_PATTERNS = [
  [/\bnew south wales\b/i, 'NSW'], [/\bnsw\b/i, 'NSW'],
  [/\bvictoria\b/i, 'VIC'], [/\bvic\b/i, 'VIC'],
  [/\bqueensland\b/i, 'QLD'], [/\bqld\b/i, 'QLD'],
  [/\bsouth australia\b/i, 'SA'],
  [/\bwestern australia\b/i, 'WA'],
  [/\btasmania\b/i, 'TAS'],
  [/\baustralian capital territory\b/i, 'ACT'], [/\bact\b/i, 'ACT'],
  [/\bnorthern territory\b/i, 'NT'],
  // Major cities → state
  [/\bsydney\b|\bnewcastle\b|\bwollongong\b|\bparramatta\b/i, 'NSW'],
  [/\bmelbourne\b|\bgeelong\b|\bballarat\b/i, 'VIC'],
  [/\bbrisbane\b|\bgold coast\b|\bsunshine coast\b|\bcairns\b|\btownsville\b/i, 'QLD'],
  [/\badelaide\b/i, 'SA'],
  [/\bperth\b|\bfremantle\b|\bmandurah\b/i, 'WA'],
  [/\bhobart\b|\blaunceston\b/i, 'TAS'],
  [/\bcanberra\b/i, 'ACT'],
  [/\bdarwin\b/i, 'NT'],
];

function inferState(locLabel) {
  if (!locLabel) return null;
  for (const [pattern, code] of STATE_PATTERNS) {
    if (pattern.test(locLabel)) return code;
  }
  return null;
}

console.log('Fetching Australian libraries from Wikidata…');
const rows = await sparql(QUERY);
console.log(`  ${rows.length} rows returned`);

// Dedupe by Wikidata ID, taking first valid coords and best state guess
const byId = new Map();
for (const r of rows) {
  const id = r.library.value.split('/').pop();
  const coords = parseCoords(r.coords?.value);
  if (!coords) continue;

  const locLabel = r.locLabel?.value ?? null;
  const state = inferState(locLabel);

  if (!byId.has(id)) {
    byId.set(id, {
      id,
      name: r.libraryLabel?.value ?? id,
      lat: coords.lat,
      lng: coords.lng,
      city: locLabel,
      state,
      inception: parseYear(r.inception?.value),
      website: r.website?.value ?? null,
    });
  } else if (!byId.get(id).state && state) {
    // Upgrade with a better state guess from a later row
    byId.get(id).state = state;
    byId.get(id).city = locLabel;
  }
}

const libraries = [...byId.values()];
console.log(`  ${libraries.length} libraries with coordinates`);

writeFileSync(new URL('libraries.json', OUT), JSON.stringify(libraries));

// ── Precompute summary ────────────────────────────────────────────────────────

const byState = {};
for (const l of libraries) {
  const s = l.state ?? 'Unknown';
  byState[s] = (byState[s] ?? 0) + 1;
}

const byDecade = {};
for (const l of libraries) {
  if (!l.inception || l.inception < 1800 || l.inception > 2030) continue;
  const d = decadeOf(l.inception);
  byDecade[d] = (byDecade[d] ?? 0) + 1;
}

// 2021 census populations for per-capita display
const STATE_POP = { NSW: 8166369, VIC: 6503491, QLD: 5156138, SA: 1802444, WA: 2660088, TAS: 571508, ACT: 454499, NT: 250151 };
const byStatePer100k = Object.fromEntries(
  Object.entries(byState)
    .filter(([s]) => STATE_POP[s])
    .map(([s, count]) => [s, +((count / STATE_POP[s]) * 100000).toFixed(2)])
);

const summary = { total: libraries.length, byState, byStatePer100k, byDecade };
writeFileSync(new URL('summary.json', OUT), JSON.stringify(summary));

console.log(`Done. ${libraries.length} libraries across Australia.`);
console.log('By state:', byState);
