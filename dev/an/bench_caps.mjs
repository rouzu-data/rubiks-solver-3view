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

const caps = JSON.parse(process.argv[2]); // e.g. [70000,70000,...] for D=16..21
const depths = caps.map((_, i) => 16 + i);
m.initFull();

let summs = 0;
const lens = {};
for (const id of ids) {
  const face = readFileSync(join(kit, 'practice/input', id, 'cube.txt'), 'utf8').trim();
  const t = Date.now();
  let best = null;
  let chosenD = -1;
  for (let i = 0; i < depths.length; i++) {
    const D = depths[i];
    const s = new m.Search();
    const sol = s.solution(face, D, caps[i], 0);
    if (!sol.startsWith('Error')) { best = sol; chosenD = D; break; }
  }
  const ms = Date.now() - t;
  summs += ms;
  if (best) {
    const moves = parseMoves(best);
    const ok = Cube.fromFacelets(face).apply(moves).isSolved();
    lens[id] = moves.length;
    if (!ok) console.log('INVALID', id);
  } else lens[id] = -1;
  console.log(id, 'len', lens[id], 'D', chosenD, 'ms', ms);
}
let ssum = 0;
for (const id of ids) { const d = lens[id]; ssum += d > 0 ? 200 + 800 * Math.min(1, PAR[id] / d) ** 2 : 0; }
console.log('caps', JSON.stringify(caps));
console.log('lens', ids.map((i) => lens[i]).join(','));
console.log('summs', summs, 'SCORE', Math.round(100 * ssum));
