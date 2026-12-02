// Builds src/content/glyphs.json: the hero wordmark's letters as SVG outlines.
// Each letter gets one base outline plus one alternate per extra typeface.
// Run with `pnpm glyphs` after changing the wordmark text in src/content/site.ts.
// Written by Chrollo.
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import opentype from "opentype.js";

const require = createRequire(import.meta.url);
const root = new URL("..", import.meta.url);

// The base face sets each letter's width. Alternates are fitted inside that slot.
const BASE = "@fontsource/bricolage-grotesque/files/bricolage-grotesque-latin-800-normal.woff";
const ALTERNATES = [
  "@fontsource/bagel-fat-one/files/bagel-fat-one-latin-400-normal.woff",
  "@fontsource/fraunces/files/fraunces-latin-900-italic.woff",
  "@fontsource/rubik-mono-one/files/rubik-mono-one-latin-400-normal.woff",
  "@fontsource/abril-fatface/files/abril-fatface-latin-400-normal.woff",
  "@fontsource/shrikhand/files/shrikhand-latin-400-normal.woff",
  "@fontsource/pacifico/files/pacifico-latin-400-normal.woff",
  "@fontsource/major-mono-display/files/major-mono-display-latin-400-normal.woff",
  "@fontsource/climate-crisis/files/climate-crisis-latin-400-normal.woff",
];

// Outlines use a 1000-unit em, baseline at y = 0, y pointing down.
const EM = 1000;
const TOP = -810; // highest point an outline may reach
const FIT = 0.94; // share of the slot width an alternate may fill

const site = readFileSync(new URL("src/content/site.ts", root), "utf8");
const match = /wordmark:\s*\{[^}]*?text:\s*"([^"]+)"/s.exec(site);
if (!match) throw new Error("Could not find wordmark.text in src/content/site.ts");
const word = match[1].toLowerCase();

function load(spec) {
  const buf = readFileSync(require.resolve(spec));
  return opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
}

const r = (n) => Math.round(n * 10) / 10;

function toD(commands, fx) {
  let d = "";
  for (const c of commands) {
    if (c.type === "M" || c.type === "L") d += `${c.type}${fx(c.x, c.y)}`;
    else if (c.type === "Q") d += `Q${fx(c.x1, c.y1)} ${fx(c.x, c.y)}`;
    else if (c.type === "C") d += `C${fx(c.x1, c.y1)} ${fx(c.x2, c.y2)} ${fx(c.x, c.y)}`;
    else if (c.type === "Z") d += "Z";
  }
  return d;
}

const base = load(BASE);
const alts = ALTERNATES.map(load);
const letters = {};

for (const ch of new Set(word)) {
  const bg = base.charToGlyph(ch);
  const bScale = EM / base.unitsPerEm;
  const width = Math.round(bg.advanceWidth * bScale);
  const glyphs = [toD(bg.getPath(0, 0, EM).commands, (x, y) => `${r(x)} ${r(y)}`)];

  for (const font of alts) {
    const g = font.charToGlyph(ch);
    const path = g.getPath(0, 0, EM);
    const bb = path.getBoundingBox();
    const w = bb.x2 - bb.x1;
    if (!path.commands.length || w <= 0) continue;
    // Uniform scale so the outline fits the slot width and stays under TOP.
    const s = Math.min(1, (width * FIT) / w, bb.y1 < TOP ? TOP / bb.y1 : 1);
    const ox = (width - w * s) / 2 - bb.x1 * s;
    // Sit the outline on the baseline when it floats above or sinks well below it.
    const oy = bb.y2 * s > 40 || bb.y2 * s < -10 ? -bb.y2 * s : 0;
    glyphs.push(toD(path.commands, (x, y) => `${r(x * s + ox)} ${r(y * s + oy)}`));
  }
  letters[ch] = { width, glyphs };
}

const out = { word, top: TOP, height: 820, letters };
writeFileSync(new URL("src/content/glyphs.json", root), JSON.stringify(out));
console.log(
  `glyphs.json: "${word}",`,
  Object.entries(letters)
    .map(([k, v]) => `${k}×${v.glyphs.length}`)
    .join(" "),
);
