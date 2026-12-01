import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { Cube, parseMoves } from '../../solver/cube.mjs';
const require = createRequire(import.meta.url);
const m = require('./node_modules/min2phase.js/min2phase.js');
const kit = '../../rubiks-cube-solver-01-run-20261129-kit';
const ids = readdirSync(join(kit, 'practice/input')).sort();
const manifest = JSON.parse(readFileSync(join(kit, 'practice/reference/manifest.json'), 'utf8'));
const PAR = Object.fromEntries(manifest.instances.map((x) => [x.id, x.key.par]));

const G = Number(process.argv[2] ?? 200000);
const caps = JSON.parse(process.argv[3] ?? '[65000,10000,10000,10000,10000]'); // D17..21
m.initFull();

function quickSolve(face) {
  // cheap guaranteed answer: prefer a <=20 solution, else <=21, else a full solve
  let sol = new m.Search().solution(face, 20, 3000, 0);
  if (!sol.startsWith('Error')) return sol;
  sol = new m.Search().solution(face, 21, 3000, 0);
  if (!sol.startsWith('Error')) return sol;
  return new m.Search().solution(face, 21, 200000, 0);
}

let spent = 0;
let summs = 0;
const lens = {};
for (const id of ids) {
  const face = readFileSync(join(kit, 'practice/input', id, 'cube.txt'), 'utf8').trim();
  const t = Date.now();
  let best = quickSolve(face);
  let chosenD = best.startsWith('Error') ? -1 : 20;
  const att = [];
  for (let i = 0; i < caps.length; i++) {
    const D = 17 + i;
    const room = G - spent;
    if (room <= 0) { att.push(`${D}:skip`); break; }
    const cap = Math.min(caps[i], room);
    const ta = Date.now();
    const s = new m.Search();
    const sol = s.solution(face, D, cap, 0);
    const used = s.probe ?? cap;
    spent += used;
    const ok = !sol.startsWith('Error');
    att.push(`${D}:${ok ? 'ok' : 'F'}@${used}/${cap} ${Date.now() - ta}ms`);
    if (ok) { best = sol; chosenD = D; break; }
  }
  const ms = Date.now() - t; summs += ms;
  if (best && !best.startsWith('Error')) { const mv = parseMoves(best); lens[id] = Cube.fromFacelets(face).apply(mv).isSolved() ? mv.length : -1; }
  else lens[id] = -1;
  console.log(id, 'len', lens[id], 'D', chosenD, 'ms', ms, '|', att.join(' '));
}
let ssum = 0;
for (const id of ids) { const d = lens[id]; ssum += d > 0 ? 200 + 800 * Math.min(1, PAR[id] / d) ** 2 : 0; }
console.log('G', G, 'caps', JSON.stringify(caps), 'spent', spent);
console.log('lens', ids.map((i) => lens[i]).join(','), 'summs', summs, 'SCORE', Math.round(100 * ssum));
