// build-state-trends.mjs
// Assembles state-level library usage trends from:
//   1. ALIA national report (hardcoded from 2022-23 PDF — only publicly available machine-readable source)
//   2. QLD annual CSVs from data.qld.gov.au (2010-11 to 2021-22)
//   3. NSW annual XLSX from pls.sl.nsw.gov.au (2024-25)
//
// Run: node scripts/build-state-trends.mjs
import { writeFileSync, mkdirSync, readFileSync } from 'fs';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const XLSX = require('xlsx');

const OUT = new URL('../public/data/', import.meta.url);
mkdirSync(OUT, { recursive: true });

// ── 1. ALIA National data (hand-transcribed from PDF reports) ────────────────
// Source: Australian Public Library Statistics, ALIA/NSLA annual reports
// National totals — physical visits, members, circulation, website visits
// 5-year series from 2022-23 report; national only (state breakdown only for 2022-23)
const ALIA_NATIONAL = [
  { year: '2018-19', visits: 110612784, members: 9051026, webVisits: 51901444 },
  { year: '2019-20', visits: 84229103,  members: 9320784, webVisits: 63627539 },
  { year: '2020-21', visits: 57747548,  members: 9048570, webVisits: 55077627 },
  { year: '2021-22', visits: 56329191,  members: 8407465, webVisits: 55607292 },
  { year: '2022-23', visits: 78878875,  members: 8260566, webVisits: 70615778 },
];

// State breakdown for 2022-23 (physical visits — from section 2.2 of ALIA 2022-23 report)
// Values in millions as published; converted to integers
const ALIA_STATE_2022_23 = {
  ACT: { visits: 1340000,  members: null },
  NSW: { visits: 22850000, members: null },
  NT:  { visits: 800000,   members: null },
  QLD: { visits: 15810000, members: null },
  SA:  { visits: 7570000,  members: null },
  TAS: { visits: 2300000,  members: null },
  VIC: { visits: 20210000, members: null },
  WA:  { visits: 7980000,  members: null },
};

// ── 2. QLD time series (aggregated from data.qld.gov.au CSVs) ───────────────
const QLD_YEARS = {
  '2010-11': '8e754884-1546-4cfb-b9d5-74c59f78ee8b',
  '2011-12': 'b0f4b4eb-6615-4ea6-8aaf-b25d34965063',
  '2012-13': '36205294-7934-4eac-9f42-e9b7ec3cb857',
  '2013-14': 'a816de2d-9a4f-48ff-8605-6a3c3c28d37d',
  '2014-15': 'fb114a5b-0803-4a33-9292-0ec0ace6e6cf',
  '2015-16': 'acf5fe9e-1744-439a-881e-b0b76477e8dc',
  '2016-17': '70fa159d-06f5-4dc2-bc0f-a19f557e8cf9',
  '2017-18': '3111aeb3-8d1c-4575-aa87-4fe7675a94fb',
  '2018-19': 'f10df735-4a8a-45d6-8db9-b2a1a4a4289d',
  '2019-20': '0064493c-aa85-49ea-8e49-758cc9f46282',
  '2020-21': '7228e2ba-6761-49f5-952d-5b6d71224f7c',
  '2021-22': '838d8cac-5d00-49b7-9e55-7393f9d64b2a',
};

const VISITS_COLS  = ['USAGE PHYSICAL VISITS', 'Physical visits'];
const MEMBERS_COLS = ['MEMBERS TOTAL', 'Members total'];
const CIRC_COLS    = ['USAGE TOTAL CIRCULATION', 'Total circulation'];
const POP_COLS     = ['POPULATION', 'Population'];

function findIdx(header, aliases) {
  for (const a of aliases) {
    const i = header.findIndex(h => h.trim().toLowerCase() === a.toLowerCase());
    if (i !== -1) return i;
  }
  return -1;
}

async function fetchText(url) {
  const res = await fetch(url, { headers: { 'User-Agent': 'aus-libraries/1.0 (https://github.com/mitchelllisle/aus-libraries)' } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

async function fetchQldTrends() {
  console.log('Fetching QLD annual statistics (12 years)…');
  const results = {};
  for (const [year, rid] of Object.entries(QLD_YEARS)) {
    const url = `https://www.data.qld.gov.au/datastore/dump/${rid}?bom=true`;
    try {
      const text = await fetchText(url);
      const lines = text.split('\n').filter(l => l.trim());
      const header = lines[0].split(',').map(h => h.replace(/^"|"$/g, '').trim());
      const iV = findIdx(header, VISITS_COLS);
      const iM = findIdx(header, MEMBERS_COLS);
      const iC = findIdx(header, CIRC_COLS);
      const iP = findIdx(header, POP_COLS);
      let visits = 0, members = 0, circulation = 0, population = 0;
      for (const line of lines.slice(1)) {
        const cols = line.split(',');
        if (iV >= 0) visits      += Number(cols[iV]) || 0;
        if (iM >= 0) members     += Number(cols[iM]) || 0;
        if (iC >= 0) circulation += Number(cols[iC]) || 0;
        if (iP >= 0) population  += Number(cols[iP]) || 0;
      }
      results[year] = { visits, members, circulation, population };
      console.log(`  QLD ${year}: visits=${visits.toLocaleString()} members=${members.toLocaleString()}`);
    } catch(e) {
      console.warn(`  QLD ${year}: ${e.message}`);
      results[year] = null;
    }
  }
  return results;
}

// ── 3. NSW current year from XLSX ───────────────────────────────────────────
async function fetchNswCurrentYear() {
  console.log('Fetching NSW 2024-25 statistics…');
  const url = 'https://pls.sl.nsw.gov.au/sites/default/files/2026-03/public_library_statistics_2024-25_v3.xlsx';
  const res = await fetch(url, { headers: { 'User-Agent': 'aus-libraries/1.0' } });
  if (!res.ok) throw new Error(`NSW fetch: ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  const wb = XLSX.read(buf, { type: 'buffer' });

  function sheetTotal(sheetName, col) {
    const ws = wb.Sheets[sheetName];
    if (!ws || !ws['!ref']) return null;
    const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });
    let total = 0;
    for (const row of rows.slice(4)) {
      const name = String(row[0] ?? '').trim();
      if (!name || /total|nsw/i.test(name)) continue;
      total += typeof row[col] === 'number' ? row[col] : 0;
    }
    return total;
  }

  return {
    '2024-25': {
      visits:      sheetTotal('Library Visits', 3),
      members:     sheetTotal('Registered Members ', 7),
      circulation: sheetTotal('Circulation', 1),
      webVisits:   sheetTotal('Website Visits', 1),
    }
  };
}

// ── Assemble output ──────────────────────────────────────────────────────────
const [qldTrends, nswCurrent] = await Promise.all([fetchQldTrends(), fetchNswCurrentYear()]);

const stateTrends = {
  _meta: {
    sources: [
      'ALIA/NSLA Australian Public Library Statistical Report 2022-23 (national + state snapshot)',
      'State Library of Queensland — Queensland Public Libraries Annual Statistics (data.qld.gov.au)',
      'State Library of NSW — Public Library Statistics 2024-25 (pls.sl.nsw.gov.au)',
    ],
    note: 'ALIA national figures are totals for all Australian states/territories. State-level time series is available for QLD only (2010-2022). NSW has a single current-year data point.',
  },
  national: ALIA_NATIONAL,
  stateSnapshot2022_23: ALIA_STATE_2022_23,
  QLD: qldTrends,
  NSW: nswCurrent,
};

writeFileSync(new URL('state-trends.json', OUT), JSON.stringify(stateTrends, null, 2));
console.log('Saved public/data/state-trends.json');
console.log(`  National: ${ALIA_NATIONAL.length} years`);
console.log(`  QLD time series: ${Object.keys(qldTrends).length} years`);
console.log(`  NSW current year: 2024-25`);
