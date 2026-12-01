import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const m = require('./node_modules/min2phase.js/min2phase.js');
const kit = '../../rubiks-cube-solver-01-run-20261129-kit';
const id = process.argv[2] ?? 'i008';
const depth = Number(process.argv[3] ?? 17);
const P = Number(process.argv[4] ?? 20000);
const face = readFileSync(join(kit, 'practice/input', id, 'cube.txt'), 'utf8').trim();
m.initFull();
const t0 = Date.now();
for (let f = 0; f <= 5; f++) {
  const s = new m.Search();
  const t = Date.now();
  const sol = s.solution(face, depth, P, 0, 0, f, undefined);
  const n = sol.startsWith('Error') ? -1 : sol.trim().split(/\s+/).length;
  console.log('first', f, 'len', n, 'probe', s.probe, 'ms', Date.now() - t, sol);
  if (n > 0 && n <= depth) { console.log('DONE via first', f, 'wall', Date.now() - t0); process.exit(0); }
}
for (let l = 0; l <= 5; l++) {
  const s = new m.Search();
  const t = Date.now();
  const sol = s.solution(face, depth, P, 0, 0, undefined, l);
  const n = sol.startsWith('Error') ? -1 : sol.trim().split(/\s+/).length;
  console.log('last', l, 'len', n, 'probe', s.probe, 'ms', Date.now() - t);
  if (n > 0 && n <= depth) { console.log('DONE via last', l, 'wall', Date.now() - t0); process.exit(0); }
}
console.log('none, wall', Date.now() - t0);
