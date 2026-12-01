import { createHash } from 'node:crypto';
import { Rng } from '../rubiks-cube-solver-01-run-20261129-kit/program/generator/rng.ts';
import { Cube, moveName } from './cube.mjs';

const domain = 'agent-fun/instance/practice/v1';
const sig = '8639880670c1d9add06ba4af62a1eb2a9b4754523e259957698e65b209c911d7511269057a8936eb955feef89370eec3';
const kbe = Buffer.alloc(4); kbe.writeUInt32BE(0);
const seed = createHash('sha256').update(Buffer.concat([Buffer.from(domain), kbe, Buffer.from(sig, 'hex')])).digest('hex');
console.log('seed', seed);

const rngDomain = 'makefun/solver-home/rng/v1';
for (let k = 0; k < 10; k++) {
  const s = createHash('sha256').update(rngDomain + '\n' + seed + '\ninstance\n' + k).digest();
  const rng = new Rng(s);
  const L = rng.int(16, 18);
  const moves = [];
  let last = -1;
  while (moves.length < L) {
    const m = rng.int(0, 17);
    const face = (m / 3) | 0;
    if (last !== -1 && (face === last || face === last - 3)) continue;
    moves.push(m);
    last = face;
  }
  const cube = new Cube().apply(moves);
  console.log('i' + String(k + 1).padStart(3, '0'), L, moves.map(moveName).join(' '), '|', cube.toFacelets());
}
