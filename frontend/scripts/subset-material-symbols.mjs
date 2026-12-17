// Rebuild src/assets/fonts/material-symbols-outlined-subset.woff2.
//
//   npm run icons:subset
//
// Run it after using a new Material Symbols icon name. It scans the app for
// every token that is a Material Symbols icon name (a deliberate superset:
// dynamic names come from string literals too), shapes each name to its
// ligature glyph, and subsets the full font to just those glyphs — without
// GSUB closure, which would otherwise pull every icon back in.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import wawoff2 from 'wawoff2';
import { collectIconGlyphs, loadFullFont } from './icon-names.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const frontend = path.resolve(here, '..');
const require = (p) => path.join(frontend, 'node_modules', p);
const OUT_DIR = path.join(frontend, 'src/assets/fonts');
const HB_NO_LAYOUT_CLOSURE = 0x200;

const ttf = await loadFullFont();
const glyphMap = await collectIconGlyphs(ttf);
const names = [...glyphMap.keys()];
const gids = new Set(glyphMap.values());

const wasm = fs.readFileSync(require('harfbuzzjs/dist/harfbuzz-subset.wasm'));
const { instance } = await WebAssembly.instantiate(wasm);
const hb = instance.exports;
const heap = () => new Uint8Array(hb.memory.buffer);
const ptr = hb.malloc(ttf.length);
heap().set(ttf, ptr);
const blob = hb.hb_blob_create(ptr, ttf.length, 2, 0, 0);
const face = hb.hb_face_create(blob, 0);
hb.hb_blob_destroy(blob);
const input = hb.hb_subset_input_create_or_fail();
const unicodes = hb.hb_subset_input_unicode_set(input);
for (const ch of 'abcdefghijklmnopqrstuvwxyz0123456789_ ') hb.hb_set_add(unicodes, ch.codePointAt(0));
const glyphs = hb.hb_subset_input_glyph_set(input);
for (const g of gids) hb.hb_set_add(glyphs, g);
hb.hb_subset_input_set_flags(input, hb.hb_subset_input_get_flags(input) | HB_NO_LAYOUT_CLOSURE);
const subset = hb.hb_subset_or_fail(face, input);
if (!subset) throw new Error('harfbuzz subset failed');
const outBlob = hb.hb_face_reference_blob(subset);
const start = hb.hb_blob_get_data(outBlob, 0);
const sfnt = heap().slice(start, start + hb.hb_blob_get_length(outBlob));
const woff2 = await wawoff2.compress(sfnt);

fs.writeFileSync(path.join(OUT_DIR, 'material-symbols-outlined-subset.woff2'), woff2);
fs.writeFileSync(path.join(OUT_DIR, 'material-symbols-subset.txt'), names.join('\n'));
console.log(`icons: ${names.length}  font: ${(woff2.length / 1024).toFixed(0)} KB`);
