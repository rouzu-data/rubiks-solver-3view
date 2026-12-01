// A deterministic two-phase Rubik's Cube solver for rubiks-cube-solver-01-run-20261129.
//
// The search is min2phase.js (Chen Shuang's min2phase ported to JavaScript, GPL-3.0; see LICENSE and NOTICE),
// vendored in min2phase.mjs. For every cube it first takes a cheap guaranteed answer, then tries to shorten it by
// solving under an increasing move ceiling (17, 18, ... 21) until one succeeds. Every bound is a fixed move count
// and a fixed probe count, never the wall clock, so two runs produce byte-identical output.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import min2phase from './min2phase.mjs';
import { Cube, moveName, parseMoves } from './cube.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The try sequence: (move ceiling, probe ceiling). min2phase keeps the shortest solution it finds within both.
const ESCALATE = [
  [17, 250_000],
  [18, 150_000],
  [19, 150_000],
  [20, 100_000],
  [21, 100_000],
  [22, 100_000],
];
// Total probes the shortening passes may spend over the whole set. This caps the work (and so the wall time) on a
// set that is harder than practice: once spent, later cubes keep their cheap answer instead of searching further.
const SHORTEN_BUDGET = 5_000_000;
// A cheap answer for every cube before any shortening: prefer <=20, then <=21, then a full search.
const QUICK = [
  [20, 10_000],
  [21, 10_000],
  [21, 2_000_000],
];

function quickSolve(face) {
  for (const [depth, probes] of QUICK) {
    const sol = new min2phase.Search().solution(face, depth, probes, 0);
    if (!sol.startsWith('Error')) return sol;
  }
  throw new Error('no solution within 21 moves');
}

min2phase.initFull();
let spent = 0;
for (const id of readdirSync(I).sort()) {
  const face = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
  if (Cube.fromFacelets(face) === null) throw new Error(`${id}/cube.txt names no cube`);

  let best = quickSolve(face);

  for (const [depth, probes] of ESCALATE) {
    const room = SHORTEN_BUDGET - spent;
    if (room <= 0) break;
    const cap = Math.min(probes, room);
    const search = new min2phase.Search();
    const sol = search.solution(face, depth, cap, 0);
    spent += search.probe ?? cap;
    if (!sol.startsWith('Error')) {
      best = sol;
      break;
    }
  }

  const moves = parseMoves(best);
  if (moves === null || !Cube.fromFacelets(face).apply(moves).isSolved()) {
    throw new Error(`${id}: search returned a move string that does not solve the cube`);
  }
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), moves.map(moveName).join(' ') + '\n');
}
