// Fetches the latest Substack posts and writes them to substack.json.
// Runs in GitHub Actions (Node 20+, global fetch). No dependencies.
//
// WHY THIS IS MORE THAN ONE FETCH:
// Substack sits behind Cloudflare, which serves an interactive bot challenge
// (HTTP 403, "Just a moment...", cf-mitigated: challenge) to datacenter IPs -
// which is exactly what GitHub Actions runners are. No combination of headers,
// cookies, or retries defeats a JS challenge, so instead we try several
// independent routes and keep the first one that yields posts.
//
// If every route fails we leave substack.json untouched and exit 0. The site
// then keeps showing the last known-good posts rather than going blank, and the
// workflow stays green. Set EXIT_CODE_ON_TOTAL_FAILURE to 1 if you would rather
// be emailed the moment it breaks.

import { readFile, writeFile } from 'node:fs/promises';

const SUBDOMAIN = 'tannerturnpaugh';
const BASE      = `https://${SUBDOMAIN}.substack.com`;
const OUT       = 'substack.json';
const COUNT     = 3;
const TIMEOUT   = 15000;
const EXIT_CODE_ON_TOTAL_FAILURE = 0;

// Browser-ish headers. Not enough on their own against a real challenge, but
// they cost nothing and do help on routes doing crude User-Agent filtering.
const HEADERS = {
  'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ' +
                '(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  'accept': 'application/json, text/xml;q=0.9, */*;q=0.8',
  'accept-language': 'en-US,en;q=0.9',
};

const proxy = (u) => `https://api.allorigins.win/raw?url=${encodeURIComponent(u)}`;

// ── formatting ───────────────────────────────────────────────────────────────
// Pinned to UTC so output is identical wherever this runs. Without it, a post
// published late at night flips to the previous day depending on the runner.
const fmtDate = (s) => {
  const d = new Date(s);
  return isNaN(d) ? '' : d.toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC',
  });
};

// ── parsers ──────────────────────────────────────────────────────────────────
function parseApi(text) {
  const rows = JSON.parse(text);
  if (!Array.isArray(rows)) throw new Error('API did not return an array');
  return rows.slice(0, COUNT).map((p) => ({
    title: (p.title || 'Untitled').trim(),
    url:   p.canonical_url || `${BASE}/p/${p.slug}`,
    date:  fmtDate(p.post_date),
  }));
}

function parseRss(xml) {
  const strip = (s) => (s || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').trim();
  const pick  = (block, tag) => {
    const m = block.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, 'i'));
    return m ? strip(m[1]) : '';
  };
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)]
    .slice(0, COUNT)
    .map(([, block]) => ({
      title: pick(block, 'title') || 'Untitled',
      url:   pick(block, 'link')  || BASE,
      date:  fmtDate(pick(block, 'pubDate')),
    }));
}

// ── routes, tried in order ───────────────────────────────────────────────────
// The JSON API goes first: cleanest data, and unlike /feed it is not currently
// behind the Cloudflare challenge.
const API_URL = `${BASE}/api/v1/archive?sort=new&limit=${COUNT}`;
const RSS_URL = `${BASE}/feed`;

const ROUTES = [
  { label: 'archive API (direct)', url: API_URL,        parse: parseApi },
  { label: 'RSS feed (direct)',    url: RSS_URL,        parse: parseRss },
  { label: 'archive API (proxy)',  url: proxy(API_URL), parse: parseApi },
  { label: 'RSS feed (proxy)',     url: proxy(RSS_URL), parse: parseRss },
];

async function attempt({ label, url, parse }) {
  const ctrl  = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT);
  try {
    const res = await fetch(url, { headers: HEADERS, signal: ctrl.signal, redirect: 'follow' });
    if (!res.ok) {
      const mitigated = res.headers.get('cf-mitigated');
      throw new Error(`HTTP ${res.status}` + (mitigated ? ` (Cloudflare ${mitigated})` : ''));
    }
    const posts = parse(await res.text()).filter((p) => p.title && p.url);
    if (!posts.length) throw new Error('parsed 0 posts');
    return posts;
  } finally {
    clearTimeout(timer);
  }
}

// ── run ──────────────────────────────────────────────────────────────────────
let posts = null;
const failures = [];

for (const route of ROUTES) {
  try {
    posts = await attempt(route);
    console.log(`OK   ${route.label} -> ${posts.length} post(s)`);
    break;
  } catch (err) {
    const msg = err.name === 'AbortError' ? `timed out after ${TIMEOUT}ms` : err.message;
    console.log(`FAIL ${route.label}: ${msg}`);
    failures.push(`${route.label}: ${msg}`);
  }
}

if (!posts) {
  console.error('\nEvery route failed:');
  for (const f of failures) console.error(`  - ${f}`);
  let kept = 0;
  try { kept = JSON.parse(await readFile(OUT, 'utf8')).length; } catch { /* no file yet */ }
  console.error(
    `\nLeaving ${OUT} untouched (${kept} post(s) retained). ` +
    `The site keeps showing the last known-good posts.`
  );
  process.exit(EXIT_CODE_ON_TOTAL_FAILURE);
}

await writeFile(OUT, JSON.stringify(posts, null, 2) + '\n');
console.log(`\nWrote ${posts.length} post(s) to ${OUT}:`);
for (const p of posts) console.log(`  - ${p.date}  ${p.title}`);
