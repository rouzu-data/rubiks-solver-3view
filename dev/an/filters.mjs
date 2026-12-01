import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const m = require('./node_modules/min2phase.js/min2phase.js');
const kit = '../../rubiks-cube-solver-01-run-20261129-kit';
const id = process.argv[2] ?? 'i008';
const depth = Number(process.argv[3] ?? 17);
const pmax = Number(process.argv[4] ?? 200000);
const face = readFileSync(join(kit, 'practice/input', id, 'cube.txt'), 'utf8').trim();
m.initFull?.();
const s = new m.Search();
for (let f = 0; f < 6; f++) {
  const t = Date.now();
  const sol = s.solution(face, depth, pmax, 0, 0, f, undefined);
  const n = sol.startsWith('Error') ? 0 : sol.trim().split(/\s+/).length;
  console.log('first', f, 'len', n, 'ms', Date.now() - t, sol);
}
for (let l = 0; l < 6; l++) {
  const t = Date.now();
  const sol = s.solution(face, depth, pmax, 0, 0, undefined, l);
  const n = sol.startsWith('Error') ? 0 : sol.trim().split(/\s+/).length;
  console.log('last', l, 'len', n, 'ms', Date.now() - t, sol);
}
