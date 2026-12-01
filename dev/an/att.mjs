import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const m = require('./node_modules/min2phase.js/min2phase.js');
const kit = '../../rubiks-cube-solver-01-run-20261129-kit';
const id = process.argv[2];
const caps = JSON.parse(process.argv[3]);
const face = readFileSync(join(kit, 'practice/input', id, 'cube.txt'), 'utf8').trim();
m.initFull();
for (let i = 0; i < caps.length; i++) {
  const D = 16 + i;
  const s = new m.Search();
  const t = Date.now();
  const sol = s.solution(face, D, caps[i], 0);
  const ms = Date.now() - t;
  const ok = !sol.startsWith('Error');
  console.log(id, 'D', D, 'cap', caps[i], 'ms', ms, ok ? `len ${sol.trim().split(/\s+/).length}` : 'FAIL', 'probe', s.probe);
  if (ok) break;
}
