import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const m = require('./node_modules/min2phase.js/min2phase.js');
const kit = '../../rubiks-cube-solver-01-run-20261129-kit';
const id = process.argv[2];
const CAP = Number(process.argv[3] ?? 200000);
const face = readFileSync(join(kit, 'practice/input', id, 'cube.txt'), 'utf8').trim();
m.initFull();
const out = {};
for (let D = 15; D <= 21; D++) {
  const s = new m.Search();
  const t = Date.now();
  const sol = s.solution(face, D, CAP, 0);
  const ms = Date.now() - t;
  if (sol.startsWith('Error')) out[D] = { fail: true, probe: s.probe, ms };
  else out[D] = { len: sol.trim().split(/\s+/).length, probe: s.probe, ms, sol };
}
console.log(JSON.stringify({ id, out }));
