import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const kit = 'rubiks-cube-solver-01-run-20261129-kit';
const ids = readdirSync(join(kit, 'practice/input')).sort();
const manifest = JSON.parse(readFileSync(join(kit, 'practice/reference/manifest.json'), 'utf8'));

const t0 = process.hrtime.bigint();
initTables();
const t1 = process.hrtime.bigint();
console.log('initMs', Number(t1 - t0) / 1e6);

const nodes = Number(process.env.NODES ?? 0);
const first = process.env.FIRST === '1';
const maxLength = Number(process.env.MAXLEN ?? 22);
let total = 0;
for (const id of ids) {
  const cube = Cube.fromFacelets(readFileSync(join(kit, 'practice/input', id, 'cube.txt'), 'utf8').trim());
  const t2 = process.hrtime.bigint();
  const r = solve(cube, nodes ? { maxLength, nodes, first } : { maxLength, first: true });
  const t3 = process.hrtime.bigint();
  const n = r.moves?.length ?? 0;
  const par = manifest.instances.find((x) => x.id === id).key.par;
  const pts = r.moves && cube.clone().apply(r.moves).isSolved() ? 200 + 800 * Math.min(1, par / n) ** 2 : 0;
  total += pts;
  console.log(id, 'len', n, 'par', par, 'nodes', r.nodes, 'ms', (Number(t3 - t2) / 1e6).toFixed(1), 'pts', pts.toFixed(0), (r.moves ?? []).map(moveName).join(' '));
}
console.log('score', (total * 100).toFixed(0));
