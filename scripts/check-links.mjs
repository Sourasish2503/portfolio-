// Checks every internal link and image in the built site (out/) points at a file that exists.
import { existsSync, readdirSync, readFileSync } from "node:fs";

const pages = readdirSync("out", { recursive: true }).map(String).filter((f) => f.endsWith(".html"));
const bad = [];
let checked = 0;
for (const page of pages) {
  const html = readFileSync(`out/${page}`, "utf8");
  for (const [, href] of html.matchAll(/<(?:a [^>]*href|img [^>]*src)="([^"]+)"/g)) {
    if (/^(https?|mailto):/.test(href)) continue;
    checked++;
    const [path, hash] = href.split("#");
    const file = path === "" ? `out/${page}` : path === "/" ? "out/index.html" : /\.\w+$/.test(path) ? `out${path}` : `out${path}.html`;
    if (!existsSync(file)) bad.push(`${page}: ${href}`);
    else if (hash && !readFileSync(file, "utf8").includes(`id="${hash}"`)) bad.push(`${page}: ${href} (no such section)`);
  }
}
if (bad.length) {
  console.error("Broken links:\n" + bad.join("\n"));
  process.exit(1);
}
console.log(`${checked} internal links on ${pages.length} pages are fine`);
