import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { Cube, parseMoves } from '../../solver/cube.mjs';
const require = createRequire(import.meta.url);
const m = require('./node_modules/min2phase.js/min2phase.js');
const kit = '../../rubiks-cube-solver-01-run-20261129-kit';

const scr = {
  i008: `F B' L' F' B U2 B' L2 U D2 B D B U D R F2`,
  i009: `U B R L' D2 R' F B L2 D B R' F L D R2 F2 B2`,
};
function inv(seq) {
  return seq.split(/\s+/).filter(Boolean).reverse().map((t) => {
    if (t.endsWith('2')) return t;
    if (t.endsWith("'")) return t[0];
    return t + "'";
  }).join(' ');
}
const id = process.argv[2] ?? 'i008';
const depth = Number(process.argv[3] ?? 17);
const P = Number(process.argv[4] ?? 20000);
const face = readFileSync(join(kit, 'practice/input', id, 'cube.txt'), 'utf8').trim();
const invSeq = inv(scr[id]);
const invCube = new Cube().apply(parseMoves(invSeq));
const invFace = invCube.toFacelets();
console.log('orig face', face);
console.log('inv seq', invSeq);
console.log('inv face', invFace);
m.initFull();
for (const [label, f] of [['orig', face], ['inverse', invFace]]) {
  const s = new m.Search();
  const t = Date.now();
  const sol = s.solution(f, depth, P, 0);
  const n = sol.startsWith('Error') ? -1 : sol.trim().split(/\s+/).length;
  console.log(label, 'depth', depth, 'P', P, 'len', n, 'probe', s.probe, 'ms', Date.now() - t, sol);
  if (n > 0) break;
}
