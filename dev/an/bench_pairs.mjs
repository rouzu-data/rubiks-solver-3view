import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { Cube, parseMoves } from '../../solver/cube.mjs';
const require = createRequire(import.meta.url);
const m = require('./node_modules/min2phase.js/min2phase.js');
const kit = '../../rubiks-cube-solver-01-run-20261129-kit';
const ids = readdirSync(join(kit, 'practice/input')).sort();
const manifest = JSON.parse(readFileSync(join(kit, 'practice/reference/manifest.json'), 'utf8'));
const PAR = Object.fromEntries(manifest.instances.map((x) => [x.id, x.key.par]));

const pairs = JSON.parse(process.argv[2]); // [[D,cap],...]
m.initFull();
let summs = 0; const lens = {}; const per = {};
for (const id of ids) {
  const face = readFileSync(join(kit, 'practice/input', id, 'cube.txt'), 'utf8').trim();
  const t = Date.now();
  let best = null, chosenD = -1;
  const att = [];
  for (const [D, cap] of pairs) {
    if (cap <= 0) continue;
    const ta = Date.now();
    const s = new m.Search();
    const sol = s.solution(face, D, cap, 0);
    const ok = !sol.startsWith('Error');
    att.push(`${D}:${ok ? 'ok' : 'F'}@${Date.now() - ta}`);
    if (ok) { best = sol; chosenD = D; break; }
  }
  const ms = Date.now() - t; summs += ms; per[id] = ms;
  if (best) { const mv = parseMoves(best); lens[id] = Cube.fromFacelets(face).apply(mv).isSolved() ? mv.length : -1; if (mv.length === -1) console.log('INVALID', id); }
  else lens[id] = -1;
  console.log(id, 'len', lens[id], 'D', chosenD, 'ms', ms, att.join(' '));
}
let ssum = 0;
for (const id of ids) { const d = lens[id]; ssum += d > 0 ? 200 + 800 * Math.min(1, PAR[id] / d) ** 2 : 0; }
console.log('pairs', JSON.stringify(pairs));
console.log('lens', ids.map((i) => lens[i]).join(','), 'summs', summs, 'SCORE', Math.round(100 * ssum));
