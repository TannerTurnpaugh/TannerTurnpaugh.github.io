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

const res = await fetch(FEED, { headers: { 'User-Agent': 'Mozilla/5.0 (GitHub Actions substack sync)' } });
if (!res.ok) throw new Error(`Feed fetch failed: ${res.status}`);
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
