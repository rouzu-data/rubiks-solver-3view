import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const m = require('./node_modules/min2phase.js/min2phase.js');
const kit = '../../rubiks-cube-solver-01-run-20261129-kit';
const ids = readdirSync(join(kit, 'practice/input')).sort();
const maxDepth = Number(process.argv[2] ?? 16);
const probeMax = Number(process.argv[3] ?? 1e9);
const probeMin = Number(process.argv[4] ?? 0);
const s = new m.Search();
const t0 = Date.now();
let total = 0;
for (const id of ids) {
  const face = readFileSync(join(kit, 'practice/input', id, 'cube.txt'), 'utf8').trim();
  const t = Date.now();
  let sol;
  try { sol = s.solution(face, maxDepth, probeMax, probeMin); } catch (e) { sol = 'ERR ' + e.message; }
  const n = sol && !sol.startsWith('ERR') ? sol.trim().split(/\s+/).length : 0;
  total += n;
  console.log(id, 'len', n, 'ms', Date.now() - t, sol);
}
console.log('total', total, 'wall', Date.now() - t0);
