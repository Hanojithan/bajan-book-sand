// Builds the website into _site/ for GitHub Pages.
//  - Reads every songs/<category>/<song>.txt file
//  - Merges them into one songs.json (the app downloads just this one file)
//  - Copies the app files and stamps sw.js with a version so phones get updates
// Run locally with:  node scripts/build-site.mjs
import { readdir, readFile, writeFile, mkdir, cp, rm } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";

const ROOT = process.cwd();
const SONGS_DIR = path.join(ROOT, "songs");
const OUT = path.join(ROOT, "_site");
const STATIC_FILES = ["index.html", "manifest.webmanifest"];

const cleanName = file =>
  file.replace(/\.txt$/i, "").replace(/[_-]+/g, " ").trim() || "Untitled song";

async function readSongs() {
  const songs = [];
  const categories = await readdir(SONGS_DIR, { withFileTypes: true });
  for (const dir of categories) {
    if (!dir.isDirectory()) continue;
    const category = dir.name.normalize("NFC").trim();
    const files = await readdir(path.join(SONGS_DIR, dir.name), { withFileTypes: true });
    for (const file of files) {
      if (!file.isFile() || !/\.txt$/i.test(file.name)) continue;
      const raw = await readFile(path.join(SONGS_DIR, dir.name, file.name), "utf8");
      const content = raw.replace(/^﻿/, "").replace(/\r\n?/g, "\n").trimEnd();
      if (!content) { console.warn(`Skipping empty file: ${dir.name}/${file.name}`); continue; }
      const fileName = file.name.normalize("NFC");
      songs.push({ id: `songs/${category}/${fileName}`, category, name: cleanName(fileName), content });
    }
  }
  songs.sort((a, b) => a.category.localeCompare(b.category, "ta") || a.name.localeCompare(b.name, "ta"));
  return songs;
}

const songs = await readSongs();
if (!songs.length) throw new Error("No songs found in songs/<category>/*.txt");

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });

const songsJson = JSON.stringify({ generatedAt: new Date().toISOString(), count: songs.length, songs });
await writeFile(path.join(OUT, "songs.json"), songsJson);

for (const f of STATIC_FILES) await cp(path.join(ROOT, f), path.join(OUT, f));
await cp(path.join(ROOT, "icons"), path.join(OUT, "icons"), { recursive: true });

// Version = fingerprint of songs + app code. Changes whenever anything changes.
const hash = createHash("sha256");
hash.update(songsJson.replace(/"generatedAt":"[^"]*",/, ""));
for (const f of [...STATIC_FILES, "sw.js"]) hash.update(await readFile(path.join(ROOT, f)));
const version = hash.digest("hex").slice(0, 12);
const sw = (await readFile(path.join(ROOT, "sw.js"), "utf8")).replace(/const VERSION = "__BUILD_VERSION__";/, `const VERSION = "${version}";`);
if (!sw.includes(`const VERSION = "${version}"`)) throw new Error("Could not stamp version into sw.js");
await writeFile(path.join(OUT, "sw.js"), sw);

const perCategory = songs.reduce((m, s) => (m[s.category] = (m[s.category] || 0) + 1, m), {});
console.log(`Built ${songs.length} songs (version ${version})`);
for (const [c, n] of Object.entries(perCategory)) console.log(`  ${c}: ${n}`);
