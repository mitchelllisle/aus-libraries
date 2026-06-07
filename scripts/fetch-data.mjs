// fetch-data.mjs — query Wikidata SPARQL at build time, write static JSON to public/data/
// Run: node scripts/fetch-data.mjs
// Set SKIP_GEOCODE=1 to skip the slow Nominatim reverse-geocoding step (uses cached results only).
import { writeFileSync, mkdirSync, readFileSync, existsSync } from 'fs';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const XLSX = require('xlsx');

const SKIP_GEOCODE = process.env.SKIP_GEOCODE === '1';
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

// Normalise a council/location name for fuzzy joining:
// lower-case, strip common suffixes, collapse whitespace.
function normaliseCouncil(name) {
  return name
    .toLowerCase()
    .replace(/\b(shire|city|regional|council|library service|libraries|the\b)/g, '')
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// ── NSW stats (XLSX from pls.sl.nsw.gov.au) ─────────────────────────────────

async function fetchNswStats() {
  const url = 'https://pls.sl.nsw.gov.au/sites/default/files/2026-03/public_library_statistics_2024-25_v3.xlsx';
  console.log('Fetching NSW public library statistics…');
  const res = await fetch(url, { headers: { 'User-Agent': 'aus-libraries-article/1.0' } });
  if (!res.ok) throw new Error(`NSW stats fetch error: ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  const wb = XLSX.read(buf, { type: 'buffer' });

  // Helper: parse a sheet where row 4+ has [council, ...values]
  function parseSheet(sheetName, valueCol) {
    const ws = wb.Sheets[sheetName];
    if (!ws || !ws['!ref']) return {};
    const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });
    const out = {};
    for (const row of rows.slice(4)) {
      const name = String(row[0] ?? '').trim();
      const val = row[valueCol];
      if (name && typeof val === 'number') out[normaliseCouncil(name)] = val;
    }
    return out;
  }

  const visits = parseSheet('Library Visits', 3);       // col 3 = Total visits
  const members = parseSheet('Registered Members ', 7); // col 7 = Total Registered Members
  const circulation = parseSheet('Circulation', 1);     // col 1 = Total circulation
  const webVisits = parseSheet('Website Visits', 1);    // col 1 = Website visits

  // Merge into a single lookup keyed by normalised council name
  const stats = {};
  const allKeys = new Set([...Object.keys(visits), ...Object.keys(members)]);
  for (const key of allKeys) {
    stats[key] = {
      visits: visits[key] ?? null,
      members: members[key] ?? null,
      circulation: circulation[key] ?? null,
      webVisits: webVisits[key] ?? null,
      year: '2024-25',
      source: 'NSW Public Library Statistics',
    };
  }
  console.log(`  NSW stats: ${Object.keys(stats).length} councils`);
  return stats;
}

// ── QLD stats (CSV from data.qld.gov.au) ────────────────────────────────────

async function fetchQldStats() {
  // Council data 2021/2022 — most recent available
  const url = 'https://www.data.qld.gov.au/datastore/dump/838d8cac-5d00-49b7-9e55-7393f9d64b2a?bom=true';
  console.log('Fetching QLD public library statistics…');
  const res = await fetch(url, { headers: { 'User-Agent': 'aus-libraries-article/1.0' } });
  if (!res.ok) throw new Error(`QLD stats fetch error: ${res.status}`);
  const text = await res.text();

  // Parse CSV manually (header row, then data)
  const lines = text.split('\n').filter(l => l.trim());
  const header = lines[0].split(',').map(h => h.replace(/^"|"$/g, '').trim());
  const idxCouncil = header.indexOf('COUNCIL');
  const idxVisits = header.indexOf('USAGE PHYSICAL VISITS');
  const idxMembers = header.indexOf('MEMBERS TOTAL');
  const idxCirc = header.indexOf('USAGE TOTAL CIRCULATION');

  const stats = {};
  for (const line of lines.slice(1)) {
    // Simple CSV split — fields don't contain commas in this dataset
    const cols = line.split(',');
    const council = cols[idxCouncil]?.replace(/^"|"$/g, '').trim();
    if (!council) continue;
    const key = normaliseCouncil(council);
    stats[key] = {
      visits: Number(cols[idxVisits]) || null,
      members: Number(cols[idxMembers]) || null,
      circulation: Number(cols[idxCirc]) || null,
      webVisits: null,
      year: '2021-22',
      source: 'Queensland Public Library Statistics',
    };
  }
  console.log(`  QLD stats: ${Object.keys(stats).length} councils`);
  return stats;
}

console.log('Fetching Australian libraries from Wikidata…');
const [rows, nswStats, qldStats] = await Promise.all([
  sparql(QUERY),
  fetchNswStats(),
  fetchQldStats(),
]);
console.log(`  ${rows.length} rows returned`);

// ── Reverse-geocode LGA for NSW/QLD libraries ─────────────────────────────
// Uses Nominatim (1 req/sec, cached to avoid re-fetching on every build).
// borough → direct LGA; city → often the LGA for regional areas.

const LGA_CACHE_FILE = new URL('lga-cache.json', OUT);
const lgaCache = existsSync(LGA_CACHE_FILE)
  ? JSON.parse(readFileSync(LGA_CACHE_FILE, 'utf8'))
  : {};

async function nominatimLga(id, lat, lng) {
  if (lgaCache[id] !== undefined) return lgaCache[id];
  const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`;
  const res = await fetch(url, { headers: { 'User-Agent': 'aus-libraries-article/1.0 (https://github.com/mitchelllisle/aus-libraries)' } });
  if (!res.ok) { lgaCache[id] = null; return null; }
  const data = await res.json();
  const addr = data.address ?? {};
  // Prefer borough (inner-metro LGAs), then city (regional), then county
  const lga = addr.borough ?? addr.city ?? addr.county ?? null;
  lgaCache[id] = lga;
  return lga;
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

// Dedupe by Wikidata ID, taking first valid coords and best state guess
const byId = new Map();
for (const r of rows) {
  const id = r.library.value.split('/').pop();
  const coords = parseCoords(r.coords?.value);
  if (!coords) continue;

  const locLabel = r.locLabel?.value ?? null;
  const state = inferState(locLabel);

  // Look up council-level stats by normalising the location label
  const councilKey = locLabel ? normaliseCouncil(locLabel) : null;
  const statsLookup = state === 'NSW' ? nswStats : state === 'QLD' ? qldStats : {};
  const councilStats = (councilKey && statsLookup[councilKey]) ?? null;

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
      councilStats,
    });
  } else {
    const existing = byId.get(id);
    if (!existing.state && state) {
      // Upgrade with a better state guess from a later row
      existing.state = state;
      existing.city = locLabel;
    }
    if (!existing.councilStats && councilStats) {
      existing.councilStats = councilStats;
    }
  }
}

// ── Enrich unmatched NSW/QLD libraries via Nominatim reverse-geocoding ──────
const toGeocode = [...byId.values()].filter(
  l => !l.councilStats && (l.state === 'NSW' || l.state === 'QLD')
);
if (toGeocode.length > 0 && !SKIP_GEOCODE) {
  console.log(`  Reverse-geocoding ${toGeocode.length} unmatched NSW/QLD libraries via Nominatim…`);
  let geocoded = 0;
  for (let i = 0; i < toGeocode.length; i++) {
    const lib = toGeocode[i];
    const lga = await nominatimLga(lib.id, lib.lat, lib.lng);
    if (lga) {
      const statsLookup = lib.state === 'NSW' ? nswStats : qldStats;
      const stats = statsLookup[normaliseCouncil(lga)] ?? null;
      if (stats) {
        lib.councilStats = stats;
        geocoded++;
      }
    }
    // Save cache incrementally every 10 calls so partial runs aren't wasted
    if ((i + 1) % 10 === 0) writeFileSync(LGA_CACHE_FILE, JSON.stringify(lgaCache));
    await sleep(1050); // Nominatim rate limit: 1 req/sec
  }
  // Save updated cache
  writeFileSync(LGA_CACHE_FILE, JSON.stringify(lgaCache));
  console.log(`  Geocoding done. ${geocoded} additional libraries matched.`);
} else if (SKIP_GEOCODE && toGeocode.length > 0) {
  console.log(`  Skipping geocoding (SKIP_GEOCODE=1). Using cached results only.`);
  writeFileSync(LGA_CACHE_FILE, JSON.stringify(lgaCache));
} else {
  console.log('  All NSW/QLD libraries matched from cache or locLabel.');
  writeFileSync(LGA_CACHE_FILE, JSON.stringify(lgaCache));
}

const libraries = [...byId.values()];
console.log(`  ${libraries.length} libraries with coordinates`);
const withStats = libraries.filter(l => l.councilStats).length;
console.log(`  ${withStats} libraries matched to council stats`);

writeFileSync(new URL('libraries.json', OUT), JSON.stringify(libraries));

// Save flat council stats for both states
const councilStats = {
  NSW: Object.fromEntries(
    Object.entries(nswStats).map(([k, v]) => [k, v])
  ),
  QLD: Object.fromEntries(
    Object.entries(qldStats).map(([k, v]) => [k, v])
  ),
};
writeFileSync(new URL('councils.json', OUT), JSON.stringify(councilStats));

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
