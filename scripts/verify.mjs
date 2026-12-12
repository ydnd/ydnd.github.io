import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

const root = path.resolve('dist');
const files = fs.readdirSync(root, { recursive: true }).filter(f => f.endsWith('.html'));
const errors = [];
let images = 0;
let links = 0;
for (const file of files) {
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  assert.match(html, /lang="zh-CN"/, `Chinese document language: ${file}`);
  assert.match(html, /<title>[^<]+<\/title>/, `Page title: ${file}`);
  for (const match of html.matchAll(/(?:src|href)="(\/[^"#?]*)(?:[?#][^"]*)?"/g)) {
    const url = decodeURIComponent(match[1]);
    if (url.startsWith('//')) continue;
    const local = path.join(root, url);
    const exists = fs.existsSync(local) && (fs.statSync(local).isFile() || fs.existsSync(path.join(local, 'index.html')));
    if (!exists) errors.push(`${file}: ${url}`);
    links++;
  }
  images += [...html.matchAll(/<img\b/g)].length;
}
const manifest = JSON.parse(fs.readFileSync('migration/manifest.json', 'utf8'));
const redirects = JSON.parse(fs.readFileSync('migration/legacy-routes.json', 'utf8'));
for (const { slug } of redirects) {
  assert.ok(fs.existsSync(path.join(root, slug, 'index.html')), `Preserved legacy navigation: ${slug}`);
}
for (const { url } of manifest) {
  assert.ok(fs.existsSync(path.join(root, url, 'index.html')), `Preserved article route: ${url}`);
}
const rss = fs.readFileSync(path.join(root, 'rss.xml'), 'utf8');
const postCount = fs.readdirSync('src/content/posts').filter(f => f.endsWith('.md')).length;
assert.equal([...rss.matchAll(/<item>/g)].length, postCount, 'RSS contains all published articles');
const aboutPath = '/2025/06/01/About-me/';
const profile = fs.readFileSync(path.join(root, 'about/index.html'), 'utf8');
assert.ok(profile.includes(`href="${aboutPath}"`), 'Profile links to the original personal article');
assert.doesNotMatch(profile, /http-equiv="refresh"/i);
const research = fs.readFileSync(path.join(root, 'research/index.html'), 'utf8');
assert.ok(research.includes('href="/topics/"'), 'Research page links to topics');
for (const file of ['index.html', 'articles/index.html']) {
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  const rows = [...html.matchAll(/<article class="post-row"[\s\S]*?<\/article>/g)];
  if (file === 'index.html') {
    const pinned = html.match(/<article class="pinned-article"[\s\S]*?<\/article>/);
    const homePosts = pinned ? [pinned, ...rows] : rows;
    const urls = homePosts.map(row => row[0].match(/<h2><a href="([^"]+)"/)[1]);
    assert.equal(new Set(urls).size, urls.length, 'No repeated home articles');
    assert.equal(rows.length, Math.min(6, postCount - Number(!!pinned)), 'Recent articles on homepage');
  } else {
    assert.equal(rows.length, postCount, 'Archive includes all posts');
    assert.ok(rows.some(row => row[0].includes(aboutPath)), 'Personal article stays in the archive');
  }
  const data = html.match(/<script id="search-data"[^>]*>([\s\S]*?)<\/script>/);
  assert.ok(JSON.parse(data[1]).some(post => post.url === aboutPath), `About Me is searchable: ${file}`);
}
const splitBody = text => text.match(/^---\s*\r?\n[\s\S]*?\r?\n---\s*\r?\n?([\s\S]*)$/)[1].trim().replaceAll('\r\n', '\n');
for (const { file, bodySha256 } of manifest) {
  const migrated = fs.readFileSync(path.join('src/content/posts', file), 'utf8');
  const body = splitBody(migrated);
  assert.equal(createHash('sha256').update(body).digest('hex'), bodySha256, `Original article body is preserved: ${file}`);
  const originalPath = path.join('../ydnd/source/_posts', file);
  if (fs.existsSync(originalPath)) {
    assert.equal(body, splitBody(fs.readFileSync(originalPath, 'utf8')), `Legacy source matches: ${file}`);
  }
}
assert.equal(errors.length, 0, `Missing local references:\n${[...new Set(errors)].join('\n')}`);
console.log(`Verified ${files.length} pages, ${links} local references, ${images} image references, ${manifest.length} preserved article routes, and RSS.`);
