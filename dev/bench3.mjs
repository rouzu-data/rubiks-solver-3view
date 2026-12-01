import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';
import { VIEWS, rotate, mapMoves } from './rotlib.mjs';

const kit = 'rubiks-cube-solver-01-run-20261129-kit';
const ids = readdirSync(join(kit, 'practice/input')).sort();
const manifest = JSON.parse(readFileSync(join(kit, 'practice/reference/manifest.json'), 'utf8'));
const t0 = process.hrtime.bigint();
initTables();
console.log('initMs', (Number(process.hrtime.bigint() - t0) / 1e6).toFixed(1));

const budget = Number(process.env.NODES ?? 2000000);
const maxLength = Number(process.env.MAXLEN ?? 22);
const nViews = Number(process.env.VIEWS ?? 3);
const views = VIEWS.slice(0, nViews);
let total = 0, wall = 0;
for (const id of ids) {
  const cube = Cube.fromFacelets(readFileSync(join(kit, 'practice/input', id, 'cube.txt'), 'utf8').trim());
  const t2 = process.hrtime.bigint();
  let best = null, bestLen = 99, used = 0;
  for (const view of views) {
    const rotated = rotate(cube, view.rot);
    const r = solve(rotated, { maxLength: Math.min(maxLength, bestLen - 1), nodes: budget, first: false });
    used += r.nodes;
    const mapped = r.moves ? mapMoves(r.moves, view) : null;
    if (mapped && mapped.length < bestLen && cube.clone().apply(mapped).isSolved()) {
      best = mapped; bestLen = mapped.length;
    }
  }
  const t3 = process.hrtime.bigint();
  wall += Number(t3 - t2) / 1e6;
  const par = manifest.instances.find((x) => x.id === id).key.par;
  const pts = best ? 200 + 800 * Math.min(1, par / bestLen) ** 2 : 0;
  total += pts;
  console.log(id, 'len', bestLen, 'par', par, 'nodes', used, 'ms', (Number(t3 - t2) / 1e6).toFixed(1), 'pts', pts.toFixed(0), best ? best.map(moveName).join(' ') : 'NONE');
}
console.log('solveMs', wall.toFixed(0), 'score', (total * 100).toFixed(0));
