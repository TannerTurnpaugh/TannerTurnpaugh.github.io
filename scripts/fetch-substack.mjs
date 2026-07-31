// Fetches the latest Substack posts and writes them to substack.json.
// Runs in GitHub Actions (Node 20+, global fetch). No dependencies.
import { writeFile } from 'node:fs/promises';

const FEED = 'https://tannerturnpaugh.substack.com/feed';
const COUNT = 3;

const clean = (s) => (s || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').trim();
const pick = (block, tag) => {
  const m = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, 'i'));
  return m ? clean(m[1]) : '';
};
const fmt = (s) => {
  const d = new Date(s);
  return isNaN(d) ? '' : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

async function fetchWithRetry(url, options = {}, retries = 2, delayMs = 1000) {
  for (let i = 0; i <= retries; i++) {
    try {
      const res = await fetch(url, options);
      if (res.ok) return res;
      // If final attempt, return the response for diagnostic handling
      if (i === retries) return res;
    } catch (err) {
      if (i === retries) throw err;
    }
    await new Promise((r) => setTimeout(r, delayMs * (i + 1)));
  }
}

const cookie = process.env.SUBSTACK_COOKIE;
const headers = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36 (GitHub Actions Substack sync)',
  'Accept': 'application/rss+xml, application/xml, text/xml, */*;q=0.1',
  'Referer': 'https://tannerturnpaugh.substack.com/',
  ...(cookie ? { 'Cookie': cookie } : {}),
};

const res = await fetchWithRetry(FEED, { headers, redirect: 'follow' }, 2, 1000);
if (!res.ok) {
  const body = await res.text().catch(() => '<unable to read body>');
  console.error('Feed fetch failed:', res.status, res.statusText);
  try {
    console.error('Response headers:', Object.fromEntries(res.headers.entries()));
  } catch (e) {
    console.error('Unable to read response headers');
  }
  console.error('Response body snippet:', body.slice(0, 2000));
  throw new Error(`Feed fetch failed: ${res.status}`);
}
const xml = await res.text();

const posts = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)]
  .slice(0, COUNT)
  .map(([, block]) => ({
    title: pick(block, 'title') || 'Untitled',
    url: pick(block, 'link') || 'https://tannerturnpaugh.substack.com',
    date: fmt(pick(block, 'pubDate')),
  }));

await writeFile('substack.json', JSON.stringify(posts, null, 2) + '\n');
console.log(`Wrote ${posts.length} post(s) to substack.json`);
