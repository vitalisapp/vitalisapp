import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { collectIconNames } from '../../scripts/icon-names.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const listFile = path.resolve(here, '../../src/assets/fonts/material-symbols-subset.txt');

test('every Material Symbols icon name used in the app is in the subset font', async () => {
  const inFont = new Set(fs.readFileSync(listFile, 'utf8').split('\n').filter(Boolean));
  const missing = (await collectIconNames()).filter((n) => !inFont.has(n));
  assert.deepEqual(missing, [], `Missing from the icon font — run "npm run icons:subset": ${missing.join(', ')}`);
});
