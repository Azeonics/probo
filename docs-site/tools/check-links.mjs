// Checks the built site (dist/) for broken internal links, missing assets,
// broken #anchors, and links that still point at probo.com.
// Usage: node tools/check-links.mjs   (exit 1 when anything is broken)
import fs from "node:fs";
import path from "node:path";

const DIST = path.resolve(new URL("../dist", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1"));
const BASE = "/docs";
const files = [];
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => {
  const p = path.join(d, e.name);
  e.isDirectory() ? walk(p) : e.name.endsWith(".html") && files.push(p);
});
walk(DIST);

const idsCache = new Map();
const idsOf = (file) => {
  if (!idsCache.has(file)) {
    const html = fs.readFileSync(file, "utf8");
    idsCache.set(file, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  }
  return idsCache.get(file);
};

const resolve = (urlPath) => {
  if (!urlPath.startsWith(BASE)) return null;
  const rel = decodeURIComponent(urlPath.slice(BASE.length)).replace(/^\//, "");
  for (const c of [rel, path.join(rel, "index.html"), rel + ".html"]) {
    const p = path.join(DIST, c);
    if (fs.existsSync(p) && fs.statSync(p).isFile()) return p;
  }
  return null;
};

const broken = [], external = new Map(), anchors = [];
for (const file of files) {
  const page = "/" + path.relative(DIST, file).replace(/\\/g, "/").replace(/index\.html$/, "");
  const html = fs.readFileSync(file, "utf8");
  for (const [, attr, raw] of html.matchAll(/\s(href|src)="([^"]+)"/g)) {
    const url = raw.replace(/&amp;/g, "&");
    if (/^(mailto:|tel:|data:|javascript:)/.test(url)) continue;
    if (/^https?:\/\//.test(url)) {
      if (/(^|\.)probo\.(com|inc)\b|getprobo/.test(new URL(url).host + new URL(url).pathname.slice(0, 0)) || /\/\/(www\.)?probo\.com/.test(url))
        external.set(url, [...(external.get(url) ?? []), page]);
      continue;
    }
    const abs = new URL(url, "https://x" + BASE + page);
    const target = abs.pathname === BASE + page || abs.pathname + "/" === BASE + page ? file : resolve(abs.pathname);
    if (!target) { broken.push({ page, url }); continue; }
    if (abs.hash && attr === "href" && target.endsWith(".html")) {
      const id = decodeURIComponent(abs.hash.slice(1));
      if (id && !idsOf(target).has(id)) anchors.push({ page, url });
    }
  }
}

const group = (list) => Object.entries(list.reduce((a, { page, url }) => ((a[url] ??= []).push(page), a), {}));
console.log(`pages scanned: ${files.length}`);
console.log(`\nBROKEN internal links/assets: ${broken.length}`);
for (const [url, pages] of group(broken)) console.log(`  ${url}  <- ${pages.length} page(s), e.g. ${pages[0]}`);
console.log(`\nBROKEN #anchors: ${anchors.length}`);
for (const [url, pages] of group(anchors)) console.log(`  ${url}  <- ${pages.length} page(s), e.g. ${pages[0]}`);
console.log(`\nLinks still pointing at probo.com: ${external.size}`);
for (const [url, pages] of external) console.log(`  ${url}  <- ${pages.length} page(s), e.g. ${pages[0]}`);
process.exit(broken.length || anchors.length || external.size ? 1 : 0);
