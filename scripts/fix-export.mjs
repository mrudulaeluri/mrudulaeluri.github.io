/**
 * Post-export fixes to ./out. First, normalizes segment prefetch files after a static export on Windows.
 *
 * Next's exporter builds these filenames from a relative path. On Windows that
 * path uses backslashes, which survive the slash-to-dot conversion and end up
 * creating nested folders (out/projects/x/__next.projects/$d$slug/__PAGE__.txt)
 * instead of the flat name the client router requests
 * (out/projects/x/__next.projects.$d$slug.__PAGE__.txt). Linux builds are
 * already correct, so this is a no-op there.
 */
import { promises as fs } from "node:fs";
import path from "node:path";

const OUT = path.resolve("out");

async function walk(dir, visit) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name.startsWith("__next.")) await visit(full);
      else await walk(full, visit);
    }
  }
}

async function flatten(segmentDir) {
  const parent = path.dirname(segmentDir);
  const prefix = path.basename(segmentDir);
  const files = [];
  const collect = async (dir, rel) => {
    for (const e of await fs.readdir(dir, { withFileTypes: true })) {
      const next = rel ? `${rel}.${e.name}` : e.name;
      if (e.isDirectory()) await collect(path.join(dir, e.name), next);
      else files.push({ src: path.join(dir, e.name), name: `${prefix}.${next}` });
    }
  };
  await collect(segmentDir, "");
  for (const f of files) await fs.copyFile(f.src, path.join(parent, f.name));
  await fs.rm(segmentDir, { recursive: true, force: true });
  return files.length;
}

let moved = 0;
try {
  await fs.access(OUT);
} catch {
  process.exit(0);
}
await walk(OUT, async (dir) => {
  moved += await flatten(dir);
});
if (moved > 0) console.log(`fix-export: flattened ${moved} segment prefetch file${moved === 1 ? "" : "s"}`);

/**
 * Link-preview images. Next exports them as extensionless files named opengraph-image,
 * which GitHub Pages serves as application/octet-stream, so LinkedIn, Slack and others may
 * skip them. Each gets a .png copy, and every page's meta tags point at the copy instead.
 */
const images = [];
const pages = [];
async function collect(dir) {
  for (const e of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) await collect(full);
    else if (e.name === "opengraph-image") images.push(full);
    else if (e.name.endsWith(".html")) pages.push(full);
  }
}
await collect(OUT);
for (const img of images) await fs.copyFile(img, `${img}.png`);
let rewritten = 0;
for (const page of pages) {
  const html = await fs.readFile(page, "utf8");
  const next = html.replace(/\/opengraph-image\?[0-9a-z]+"/g, '/opengraph-image.png"');
  if (next !== html) {
    await fs.writeFile(page, next);
    rewritten++;
  }
}
if (images.length > 0) console.log(`fix-export: ${images.length} preview images as .png, ${rewritten} pages updated`);
