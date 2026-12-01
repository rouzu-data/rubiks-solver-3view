import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const m = require('./node_modules/min2phase.js/min2phase.js');
import { Cube, moveName } from '../../solver/cube.mjs';
import { VIEWS, rotate, mapMoves } from '../../solver/rot.mjs';
const kit = '../../rubiks-cube-solver-01-run-20261129-kit';
const id = process.argv[2];
const D = Number(process.argv[3]);
const caps = JSON.parse(process.argv[4] ?? '[20000]');
const face = readFileSync(join(kit, 'practice/input', id, 'cube.txt'), 'utf8').trim();
const orig = Cube.fromFacelets(face);
m.initFull();
for (let vi = 0; vi < VIEWS.length; vi++) {
  for (const cap of caps) {
    const view = VIEWS[vi];
    const rf = rotate(orig, view).toFacelets();
    const s = new m.Search();
    const t = Date.now();
    const sol = s.solution(rf, D, cap, 0);
    const ms = Date.now() - t;
    const ok = !sol.startsWith('Error');
    let info = 'FAIL';
    if (ok) {
      const mv = mapping(sol, view);
      const good = orig.clone().apply(mv).isSolved();
      info = `len ${mv.length} ok ${good} | ${mv.map(moveName).join(' ')}`;
    }
    console.log(id, 'view', vi, 'D', D, 'cap', cap, 'ms', ms, 'probe', s.probe, info);
    if (ok) break;
  }
}
function mapping(sol, view) {
  const nums = sol.trim().split(/\s+/).map((x) => {
    const f = 'URFDLB'.indexOf(x[0]);
    const p = x.length === 1 ? 0 : x[1] === '2' ? 1 : 2;
    return f * 3 + p;
  });
  return mapMoves(nums, view);
}
