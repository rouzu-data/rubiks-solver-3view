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

// args: Dmain Pmain Dfall Pfall
const [Dm, Pm, Df, Pf] = process.argv.slice(2).map(Number);
m.initFull();
let summs = 0; const lens = {};
for (const id of ids) {
  const face = readFileSync(join(kit, 'practice/input', id, 'cube.txt'), 'utf8').trim();
  const t = Date.now();
  let sol = new m.Search().solution(face, Dm, Pm, Pm);
  let used = `main(${Dm},${Pm})`;
  if (sol.startsWith('Error')) { sol = new m.Search().solution(face, Df, Pf, 0); used = `fall(${Df},${Pf})`; }
  const ms = Date.now() - t; summs += ms;
  const moves = parseMoves(sol);
  const ok = !sol.startsWith('Error') && Cube.fromFacelets(face).apply(moves).isSolved();
  lens[id] = ok ? moves.length : -1;
  console.log(id, 'len', lens[id], 'ms', ms, used, sol.slice(0, 40));
}
let ssum = 0;
for (const id of ids) { const d = lens[id]; ssum += d > 0 ? 200 + 800 * Math.min(1, PAR[id] / d) ** 2 : 0; }
console.log('lens', ids.map((i) => lens[i]).join(','), 'summs', summs, 'SCORE', Math.round(100 * ssum));
