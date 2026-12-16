// One-off rebrand of the imported Probo docs (kept for re-imports).
// Rewrites prose "Probo" -> "Azeonics Comply" and Probo Cloud / placeholder
// instance URLs -> this deployment. Leaves code blocks, inline code,
// identifiers, package names and the n8n reference (the n8n node itself is
// still named "Probo") untouched.
import fs from "node:fs";
import path from "node:path";

const ROOT = new URL("../src/content/docs/", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const INSTANCE = "https://compliance.azeonics.com";
const SKIP_DIRS = [path.join("developers", "api", "n8n")];

const URL_RULES = [
  // Pages that only exist on the probo.com marketing site.
  [/\]\(\/contact\)/g, "](https://www.azeonics.com/contact)"],
  [/\]\(\/download\)/g, "](https://github.com/getprobo/probo/releases)"],
  [/\[([^\]]+)\]\(\/blog\/[^)]+\)/g, "$1"],
  // Probo Inc legal and Cloud-only resources have no Azeonics equivalent yet.
  [/\[([^\]]+)\]\(https:\/\/www\.probo\.com\/privacy\)/g, "$1"],
  [
    /\[https:\/\/www\.probo\.com\/ip-ranges\.json\]\(https:\/\/www\.probo\.com\/ip-ranges\.json\)/g,
    "These ranges describe Probo Cloud. For compliance.azeonics.com, ask your Azeonics Comply administrator for the server's outbound IP address.",
  ],
  // Heading IDs change when "Probo" is rebranded in the heading text.
  [/#what-probo-collects/g, "#what-azeonics-comply-collects"],
  [/#where-to-manage-probo-roles/g, "#where-to-manage-azeonics-comply-roles"],
  [/https:\/\/(us|eu)\.probo\.com/g, INSTANCE],
  [/https:\/\/your-probo-(instance|domain)\.com/g, INSTANCE],
  [/https:\/\/probo\.(example|company)\.com/g, INSTANCE],
  [/https:\/\/compliance\.probo\.com/g, INSTANCE],
];

function rebrandProse(text) {
  const keep = [];
  const stash = (m) => `\u0000${keep.push(m) - 1}\u0000`;
  let t = text
    .replace(/`[^`\n]+`/g, stash) // inline code
    .replace(/\]\([^)\u0000]*\)/g, stash) // markdown link targets
    .replace(/https?:\/\/[^\s\u0000]+/g, stash) // bare urls
    .replace(/^(import|export) .*$/gm, stash); // mdx imports
  t = t.replace(/(?<![@/.\-\w])Probo(?![\w\-/@])(?!\.\w)/g, "Azeonics Comply");
  return t.replace(/\u0000(\d+)\u0000/g, (_, i) => keep[+i]);
}

function processFile(file, skipProse) {
  const src = fs.readFileSync(file, "utf8");
  // Split on fenced code blocks; odd indexes are code.
  const parts = src.split(/(^[ \t]*(?:```|~~~)[\s\S]*?^[ \t]*(?:```|~~~)[^\n]*$)/m);
  const out = parts
    .map((part, i) => {
      let p = part;
      for (const [re, to] of URL_RULES) p = p.replace(re, to);
      if (i % 2 === 1 || skipProse) return p;
      return rebrandProse(p);
    })
    .join("");
  if (out !== src) fs.writeFileSync(file, out);
  return out !== src;
}

let changed = 0;
const walk = (dir) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.mdx?$/.test(e.name)) {
      const rel = path.relative(ROOT, p);
      const skip = SKIP_DIRS.some((d) => rel.startsWith(d));
      if (processFile(p, skip)) changed++;
    }
  }
};
walk(ROOT);
console.log(`rebranded ${changed} files`);
