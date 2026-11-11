/**
 * Normalizes segment prefetch files in ./out after a static export on Windows.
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
