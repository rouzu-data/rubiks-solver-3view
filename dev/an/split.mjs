import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, parseMoves } from '../../solver/cube.mjs';
const kit = '../../rubiks-cube-solver-01-run-20261129-kit';
const sols = {
  i008: `F2 R' D' U' B' D' B' D2 U' L2 B U2 B' F L B F'`,
};
const slicePos = new Set([8, 9, 10, 11]);
function inG1(c) {
  if (c.co.some((x) => x !== 0)) return false;
  if (c.eo.some((x) => x !== 0)) return false;
  for (let i = 8; i < 12; i++) if (!slicePos.has(c.ep[i])) return false;
  return true;
}
const M2 = new Set([0,1,2,4,7,9,10,11,13,16]);
for (const [id, s] of Object.entries(sols)) {
  const ms = parseMoves(s);
  const c = Cube.fromFacelets(readFileSync(join(kit, 'practice/input', id, 'cube.txt'), 'utf8').trim());
  const g1 = [inG1(c)];
  for (const m of ms) { c.turn(m); g1.push(inG1(c)); }
  console.log(id, 'G1 at prefixes', g1.map((v, i) => v ? i : -1).filter((i) => i >= 0));
  // find minimal phase1 length: smallest d1 such that prefix d1 in G1 and every move after d1 is in M2
  let d1 = -1;
  for (let i = 0; i <= ms.length; i++) {
    if (!g1[i]) continue;
    let ok = true;
    for (let j = i; j < ms.length; j++) if (!M2.has(ms[j])) { ok = false; break; }
    if (ok) d1 = i;
  }
  console.log(id, 'minimal phase1 length', d1, 'phase2', ms.length - d1, 'moves', ms.map((m) => m));
}
