import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from '../solver/cube.mjs';
import { initTables, solve } from '../solver/twophase.mjs';
import { VIEWS, rotate, mapMoves } from './rotlib.mjs';
const kit = '../rubiks-cube-solver-01-run-20261129-kit';
const id = process.argv[2] ?? 'i008';
const maxLength = Number(process.argv[3] ?? 17);
const budget = Number(process.argv[4] ?? 30000000);
const cube = Cube.fromFacelets(readFileSync(join(kit, 'practice/input', id, 'cube.txt'), 'utf8').trim());
initTables();
const t0 = Date.now();
let found = null;
for (let i = 0; i < VIEWS.length; i++) {
  const v = VIEWS[i];
  const rotated = rotate(cube, v.rot);
  const t = Date.now();
  const r = solve(rotated, { maxLength, nodes: budget, first: true });
  if (r.moves) {
    const mapped = mapMoves(r.moves, v);
    const ok = cube.clone().apply(mapped).isSolved();
    console.log('view', i, 'face', v.face.join(''), 'len', mapped.length, 'ms', Date.now() - t, 'ok', ok, mapped.map(moveName).join(' '));
    if (ok && (!found || mapped.length < found.length)) { found = mapped; if (mapped.length <= maxLength) break; }
  } else {
    console.log('view', i, 'face', v.face.join(''), 'none', 'ms', Date.now() - t);
  }
}
console.log('result', found ? found.length : -1, 'wall', Date.now() - t0);
