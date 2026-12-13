// Photo-to-Macro accuracy evaluation (Objective 2.2 evidence).
//
// Runs real meal photos through the SAME pipeline the app uses (compress →
// vision AI → validation → one correction retry → dish review) and compares
// every result with what was really on the plate: weighed on a kitchen scale,
// calories from a nutrition label or FNRI PhilFCT per-100 g × weight.
// Scoring lives in scripts/lib/scanAccuracy.js (pure, unit-tested).
//
// From backend/:
//   npm run eval:accuracy -- --init      list the photos in the folder into manifest.json
//                                        (then fill in the real values — see the README)
//   npm run eval:accuracy                evaluate every photo (live AI calls, uses quota)
//   npm run eval:accuracy -- --only adobo-1.jpg
//   npm run eval:accuracy -- --rescore ../testing-photo/filipino/report-<time>.json
//                                        re-score saved AI answers, NO new AI calls
//                                        (after fixing the manifest or the reference table)
//   --dir <folder>   photos + manifest (default ../testing-photo/filipino)
//   --delay <ms>     pause between photos to stay under provider rate limits (default 1500)
//
// Never touches the database. Writes report-<time>.json and report-<time>.csv
// next to the photos.
const fs = require('fs');
const path = require('path');
const {
  normalizeEntry, scoreEntry, summarize, toCsv,
} = require('./lib/scanAccuracy');

const IMAGE_EXT = /\.(jpe?g|jfif|png|webp|heic|heif|avif|tiff?)$/i;

function parseArgs(argv) {
  const args = { dir: path.join(__dirname, '..', '..', 'testing-photo', 'filipino'), delay: 1500 };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--init') args.init = true;
    else if (a === '--only') args.only = argv[++i];
    else if (a === '--rescore') args.rescore = argv[++i];
    else if (a === '--dir') args.dir = path.resolve(argv[++i]);
    else if (a === '--delay') args.delay = Math.max(0, Number(argv[++i]) || 0);
    else if (a === '--help' || a === '-h') args.help = true;
    else throw new Error(`Unknown option: ${a}`);
  }
  return args;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const signed = (v) => (v === null || v === undefined ? '—' : `${v > 0 ? '+' : ''}${v}%`);

// ── --init: a manifest skeleton for the photos already in the folder ───────
function init(dir) {
  const photos = fs.readdirSync(dir).filter((f) => IMAGE_EXT.test(f)).sort();
  if (photos.length === 0) {
    console.error(`No photos in ${dir}. Add your meal photos first.`);
    process.exit(1);
  }
  const skeleton = photos.map((file) => ({
    file,
    note: '',
    foods: [{ name: '', grams: null, pieces: null, kcal: null, source: '' }],
  }));
  const target = fs.existsSync(path.join(dir, 'manifest.json'))
    ? path.join(dir, 'manifest.template.json')
    : path.join(dir, 'manifest.json');
  fs.writeFileSync(target, `${JSON.stringify(skeleton, null, 2)}\n`);
  console.log(`Wrote ${target} with ${photos.length} photo(s). Fill in every food's real values (see README.md).`);
}

// ── Running the app's scan pipeline on one photo ───────────────────────────
let pipeline = null;
function loadPipeline() {
  if (pipeline) return pipeline;
  require('../src/config/env');
  const { aiConfigured } = require('../src/config/gemini');
  if (typeof aiConfigured === 'function' && !aiConfigured()) {
    throw new Error('No AI provider key configured in backend/.env (GEMINI / GROQ / OPENROUTER).');
  }
  const { analyzeAndClamp } = require('../src/services/foodLogs.service');
  const { compressImageBuffer } = require('../src/utils/upload');
  pipeline = { analyzeAndClamp, compressImageBuffer };
  return pipeline;
}

async function scanPhoto(file) {
  const { analyzeAndClamp, compressImageBuffer } = loadPipeline();
  const jpeg = await compressImageBuffer(fs.readFileSync(file)); // same as the upload path
  const t0 = Date.now();
  const result = await analyzeAndClamp(jpeg.toString('base64'));
  return { result, seconds: Math.round((Date.now() - t0) / 100) / 10 };
}

// ── Output ─────────────────────────────────────────────────────────────────
function photoLine(r) {
  if (r.error) return `ERROR: ${r.error}`;
  const found = r.foods.filter((f) => f.match === 'top-1').length;
  const parts = [`${found}/${r.foods.length} foods named`];
  if (r.meal.real_kcal !== null) parts.push(`meal ${r.meal.ai_kcal} vs ${r.meal.real_kcal} kcal (${signed(r.meal.kcal_pct)})`);
  else parts.push(`meal ${r.meal.ai_kcal} kcal (no complete real value)`);
  const missed = r.foods.filter((f) => f.match === 'missed').map((f) => f.name);
  if (missed.length) parts.push(`missed: ${missed.join(', ')}`);
  if (r.extra_items.length) parts.push(`extra: ${r.extra_items.map((x) => x.food_name).join(', ')}`);
  return parts.join(' | ');
}

const statLine = (label, s, extra = '') => (s && s.n
  ? `${label.padEnd(44)} ±${s.mape.toFixed(1).padStart(5)}%   median ±${s.median.toFixed(1)}%   bias ${signed(s.bias)}   within ±20%: ${s.within20}/${s.n}${extra}`
  : `${label.padEnd(44)} n/a`);

function printSummary(sum) {
  const id = sum.identification;
  const pct = (n) => (sum.foods ? `${Math.round((n / sum.foods) * 100)}%` : 'n/a');
  console.log('\n──────────────── Accuracy summary ────────────────');
  console.log(`Meals (photos): ${sum.meals}   Foods on the plates: ${sum.foods}`);
  console.log('\nIdentification');
  console.log(`  named correctly (top-1)        ${id.top1} (${pct(id.top1)})`);
  console.log(`  only in "Did you mean…"         ${id.alternative} (${pct(id.alternative)})`);
  console.log(`  missed                          ${id.missed} (${pct(id.missed)})`);
  console.log(`  wrong/missed and NOT flagged    ${id.wrong_not_flagged}   (should be 0 — misleads users)`);
  console.log(`  extra items not on the list     ${id.extra_items}   (garnish/sauce, or invented)`);
  console.log('\nAverage error (± = mean absolute %, bias + = over-estimates)');
  console.log(statLine('  Weight (AI grams vs kitchen scale)', sum.weight));
  console.log(statLine('  kcal per meal — AI only', sum.kcal_meal));
  console.log(statLine('  kcal per food — AI only', sum.kcal_food.ai));
  const k = sum.kcal_food;
  const vs = (s) => (s.ai_same_foods?.n ? `  (AI only on same foods: ±${s.ai_same_foods.mape}%)` : '');
  console.log('\nWhat-if (same foods, no extra AI calls)');
  console.log(statLine('  user fixes the piece count', k.pieces_fixed, vs(k.pieces_fixed)));
  console.log(statLine('  user enters the real weight', k.weight_fixed, vs(k.weight_fixed)));
  console.log(statLine('  reference per-100 g × AI weight', k.reference_ai_weight, vs(k.reference_ai_weight)));
  console.log(statLine('  reference per-100 g × real weight', k.reference_real_weight, '  (checks the reference table)'));
  if (sum.approximate_excluded) {
    console.log(`\n${sum.approximate_excluded} food(s) use the app's own reference table as the "real" value —`);
    console.log('left out of the accuracy numbers. Weigh them and use a label or FNRI value instead.');
  }
  if (sum.no_real_value) console.log(`${sum.no_real_value} food(s) have no real kcal value yet — left out of the kcal numbers.`);
  console.log('Real values come from your manifest: the numbers are only as good as the weighing and the source.');
}

function writeReport(dir, payload, scored) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const json = path.join(dir, `report-${stamp}.json`);
  const csv = path.join(dir, `report-${stamp}.csv`);
  fs.writeFileSync(json, `${JSON.stringify(payload, null, 2)}\n`);
  fs.writeFileSync(csv, toCsv(scored));
  console.log(`\nReport: ${json}\nTable:  ${csv}`);
}

// ── Main ───────────────────────────────────────────────────────────────────
async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(0, 22).join('\n'));
    return;
  }
  if (!fs.existsSync(args.dir)) throw new Error(`Folder not found: ${args.dir}`);
  if (args.init) return init(args.dir);

  const manifestPath = path.join(args.dir, 'manifest.json');
  if (!fs.existsSync(manifestPath)) {
    throw new Error(`No manifest at ${manifestPath}. Run with --init first (or copy manifest.example.json).`);
  }
  const raw = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  let entries = (Array.isArray(raw) ? raw : raw.meals || []).map(normalizeEntry);
  if (args.only) entries = entries.filter((e) => e.file === args.only);
  if (entries.length === 0) throw new Error('Nothing to evaluate (empty manifest or --only did not match).');

  for (const e of entries) {
    for (const w of e.warnings) console.warn(`  ! ${e.file || '(no file)'}: ${w}`);
  }

  // --rescore: the AI answers saved in an earlier report, keyed by photo.
  let saved = null;
  if (args.rescore) {
    const report = JSON.parse(fs.readFileSync(path.resolve(args.rescore), 'utf8'));
    saved = new Map((report.photos || []).filter((p) => p.ai).map((p) => [p.file, p.ai]));
    console.log(`Re-scoring ${saved.size} saved AI answer(s) — no AI calls.`);
  }

  const photos = [];
  const scored = [];
  for (const [i, entry] of entries.entries()) {
    process.stdout.write(`… ${entry.file} `);
    const photo = { file: entry.file, note: entry.note };
    try {
      if (entry.errors.length) throw new Error(entry.errors.join('; '));
      let ai;
      if (saved) {
        ai = saved.get(entry.file);
        if (!ai) throw new Error('not in the saved report');
      } else {
        const file = path.join(args.dir, entry.file);
        if (!fs.existsSync(file)) throw new Error('photo not found');
        if (i > 0 && args.delay) await sleep(args.delay);
        const { result, seconds } = await scanPhoto(file);
        photo.seconds = seconds;
        if (!result || result.success === false) {
          photo.ai_failure = result ? { code: result.code, suggestion: result.suggestion } : null;
          throw new Error(`scan failed: ${result?.code || 'no result'}${result?.suggestion ? ` — ${result.suggestion}` : ''}`);
        }
        ai = { items: result.items, totals: result.totals, notes: result.reliability?.notes || [], scene: result.scene };
      }
      photo.ai = ai;
      const score = scoreEntry(entry, ai);
      photo.score = score;
      scored.push(score);
      console.log(photoLine(score));
    } catch (err) {
      photo.error = err.message;
      console.log(`ERROR: ${err.message}`);
    }
    photos.push(photo);
  }

  const summary = summarize(scored);
  printSummary(summary);
  writeReport(args.dir, {
    when: new Date().toISOString(),
    mode: saved ? `rescore of ${path.basename(args.rescore)}` : 'live',
    summary,
    photos,
  }, scored);
}

main().catch((e) => {
  console.error(`[eval] ${e.message}`);
  process.exit(1);
});
