import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { solve, init } from 'kociemba-wasm';
const kit = '../../rubiks-cube-solver-01-run-20261129-kit';
const ids = readdirSync(join(kit, 'practice/input')).sort();
await init();
let total = 0, sum = 0;
for (const id of ids) {
  const face = readFileSync(join(kit, 'practice/input', id, 'cube.txt'), 'utf8').trim();
  const t = Date.now();
  const sol = await solve(face);
  const ms = Date.now() - t; sum += ms;
  const n = sol ? sol.trim().split(/\s+/).filter(Boolean).length : -1;
  total += n;
  console.log(id, 'len', n, 'ms', ms, sol);
}
console.log('total', total, 'summs', sum);
