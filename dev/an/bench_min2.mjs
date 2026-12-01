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
const LL = Object.fromEntries(manifest.instances.map((x) => [x.id, x.key.L]));

// schedule: list of [maxDepth, probeMax]; first success wins.
function schedule(attempts) {
  return (face, id) => {
    const s = new m.Search();
    for (const [D, P] of attempts) {
      const t = Date.now();
      const sol = s.solution(face, D, P, 0);
      const ms = Date.now() - t;
      if (!sol.startsWith('Error')) {
        return { sol, ms, D, P, probe: s.probe };
      }
    }
    return { sol: null, ms: 0 };
  };
}

const SCHEDULES = {
  A: [[16, 20000], [17, 50000], [18, 100000], [19, 200000], [20, 400000], [21, 800000]],
  B: [[16, 30000], [17, 80000], [18, 150000], [19, 300000], [20, 600000], [21, 1200000]],
  C: [[15, 10000], [16, 40000], [17, 100000], [18, 200000], [19, 400000], [20, 800000]],
};

const which = process.argv[2] ?? 'A';
const attempts = SCHEDULES[which];
console.log('init...');
const t0 = Date.now();
m.initFull();
console.log('init ms', Date.now() - t0, 'schedule', which, JSON.stringify(attempts));

const run = schedule(attempts);
let total = 0, summs = 0, maxms = 0;
const lens = {}, pars = [];
for (const id of ids) {
  const face = readFileSync(join(kit, 'practice/input', id, 'cube.txt'), 'utf8').trim();
  const t = Date.now();
  const r = run(face, id);
  const ms = Date.now() - t;
  let len = -1;
  if (r.sol) {
    const moves = parseMoves(r.sol);
    const c = Cube.fromFacelets(face);
    const ok = c.apply(moves).isSolved();
    len = moves.length;
    if (!ok) console.log('  !!! INVALID', id, r.sol);
  }
  lens[id] = len;
  total += len; summs += ms; maxms = Math.max(maxms, ms);
  const par = PAR[id];
  console.log(id, 'len', len, 'par', par, 'ms', ms, 'D', r.D, 'P', r.P, 'probe', r.probe, r.sol?.slice(0, 60));
}
// score
let s = 0;
for (const id of ids) {
  const par = PAR[id];
  const d = lens[id];
  s += d > 0 ? 200 + 800 * Math.min(1, par / d) ** 2 : 0;
}
console.log('lens', ids.map((i) => lens[i]).join(','));
console.log('totalLen', total, 'summs', summs, 'maxms', maxms, 'SCORE', Math.round(100 * s));
