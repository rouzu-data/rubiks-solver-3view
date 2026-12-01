import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const m = require('./node_modules/min2phase.js/min2phase.js');
const kit = '../../rubiks-cube-solver-01-run-20261129-kit';
const ids = readdirSync(join(kit, 'practice/input')).sort();
const P = Number(process.argv[2] ?? 20000);
const maxDepth = Number(process.argv[3] ?? 21);
const only = process.argv[4];
m.initFull();
console.log('init done');
let total = 0, maxms = 0, summs = 0;
for (const id of ids) {
  if (only && id !== only) continue;
  const face = readFileSync(join(kit, 'practice/input', id, 'cube.txt'), 'utf8').trim();
  const s = new m.Search();
  const t = Date.now();
  const sol = s.solution(face, maxDepth, P, P);
  const ms = Date.now() - t;
  const n = sol.startsWith('Error') ? -1 : sol.trim().split(/\s+/).length;
  total += n > 0 ? n : 0;
  maxms = Math.max(maxms, ms); summs += ms;
  console.log(id, 'len', n, 'probe', s.probe, 'ms', ms, sol);
}
console.log('P', P, 'maxDepth', maxDepth, 'totalLen', total, 'summs', summs, 'maxms', maxms);
