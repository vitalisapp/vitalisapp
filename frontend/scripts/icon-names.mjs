// Every token in the app that the Material Symbols font turns into an icon.
// Shared by the subset script and the unit test that guards the subset.
//
// Names are found by shaping each token with the full font: a token that
// becomes one ligature glyph is an icon name. This also catches aliases
// (e.g. expand_more) that the package's index.d.ts does not list.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Blob, Face, Font, Buffer as HbBuffer, shape } from 'harfbuzzjs';
import wawoff2 from 'wawoff2';

const here = path.dirname(fileURLToPath(import.meta.url));
const frontend = path.resolve(here, '..');
const repo = path.resolve(frontend, '..');
const SKIP = new Set(['node_modules', 'dist', '.git', 'uploads', 'coverage']);
const SCAN = ['frontend/src', 'frontend/index.html', 'frontend/public', 'backend/src', 'backend/migrations', 'backend/scripts', 'database.sql'];
export const FULL_FONT = path.join(frontend, 'node_modules/material-symbols/material-symbols-outlined.woff2');

function collectTokens() {
  const tokens = new Set();
  const scanFile = (p) => {
    for (const t of fs.readFileSync(p, 'utf8').match(/[a-z0-9_]{2,}/g) || []) tokens.add(t);
  };
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) { if (!SKIP.has(e.name)) walk(p); }
      else if (/\.(jsx?|tsx?|mjs|cjs|json|html|css|sql)$/.test(e.name) && !e.name.startsWith('material-symbols-subset')) scanFile(p);
    }
  };
  for (const rel of SCAN) {
    const p = path.join(repo, rel);
    if (!fs.existsSync(p)) continue;
    if (fs.statSync(p).isDirectory()) walk(p); else scanFile(p);
  }
  return tokens;
}

/** Decompressed full font (TTF bytes). */
export async function loadFullFont() {
  return new Uint8Array(await wawoff2.decompress(fs.readFileSync(FULL_FONT)));
}

/** @returns {Promise<Map<string, number>>} icon name -> ligature glyph id */
export async function collectIconGlyphs(ttf) {
  const font = new Font(new Face(new Blob(ttf ?? (await loadFullFont())), 0));
  const found = new Map();
  for (const t of collectTokens()) {
    const buf = new HbBuffer();
    buf.addText(t);
    buf.guessSegmentProperties();
    shape(font, buf);
    const infos = buf.getGlyphInfos();
    if (infos.length === 1) found.set(t, infos[0].codepoint);
  }
  return new Map([...found].sort(([a], [b]) => (a < b ? -1 : 1)));
}

export async function collectIconNames() {
  return [...(await collectIconGlyphs()).keys()];
}
