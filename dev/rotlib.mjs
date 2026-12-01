import { BASIC, Cube, moveName } from './cube.mjs';

export const RX = {
  cp: [4, 5, 1, 0, 7, 6, 2, 3], co: [2, 1, 2, 1, 1, 2, 1, 2],
  ep: [8, 5, 9, 1, 11, 7, 10, 3, 4, 6, 2, 0], eo: [0, 1, 0, 1, 0, 1, 0, 1, 0, 0, 0, 0],
};
export const RY = {
  cp: [3, 0, 1, 2, 7, 4, 5, 6], co: [0, 0, 0, 0, 0, 0, 0, 0],
  ep: [3, 0, 1, 2, 7, 4, 5, 6, 11, 8, 9, 10], eo: [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1],
};
export const RZ = {
  cp: [1, 5, 6, 2, 0, 4, 7, 3], co: [1, 2, 1, 2, 2, 1, 2, 1],
  ep: [2, 9, 6, 10, 0, 8, 4, 11, 1, 5, 7, 3], eo: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
};

export function mul(a, b) {
  return new Cube(a).cornerMultiply(b).edgeMultiply(b);
}
export function inv(a) {
  let r = new Cube();
  for (let i = 0; i < 6; i++) {
    const next = mul(r, a);
    if (next.isSolved()) return r;
    r = next;
  }
  throw new Error('not a finite order rotation');
}
const key = (c) => c.cp.join(',') + '|' + c.co.join(',') + '|' + c.ep.join(',') + '|' + c.eo.join(',');

function forwardFaceMap(r) {
  const ri = inv(r);
  const debugKey = key(r);
  const map = [];
  for (let f = 0; f < 6; f++) {
    let found = false;
    for (let p = 0; p < 3; p++) {
      let t = mul(r, BASIC[f]);
      for (let k = 0; k < p; k++) t = mul(t, BASIC[f]);
      t = mul(t, ri);
      for (let g = 0; g < 6; g++) {
        let expect = new Cube();
        for (let k = 0; k < 3; k++) expect = mul(expect, BASIC[g]);
        if (key(t) === key(expect)) {
          map[f] = g;
          found = true;
          break;
        }
      }
      if (found) break;
    }
    if (!found) throw new Error('no face map for ' + debugKey + ' face ' + f + ' p 0..2');
  }
  return map;
}

function buildViews() {
  const seen = new Set();
  const views = [];
  const queue = [new Cube()];
  seen.add(key(queue[0]));
  while (queue.length) {
    const r = queue.shift();
    const face = forwardFaceMap(r);
    const inverse = [];
    for (let i = 0; i < 6; i++) inverse[face[i]] = i;
    views.push({ rot: r, face, inverse });
    for (const base of [RX, RY, RZ]) {
      const s = mul(r, base);
      const k = key(s);
      if (!seen.has(k)) { seen.add(k); queue.push(s); }
    }
  }
  return views;
}

export const VIEWS = buildViews();

/** T(S) = r S r^-1, the state in the rotated frame. */
export function rotate(cube, r) {
  return mul(mul(r, cube), inv(r));
}

/** A move number in the rotated frame back to the original frame. */
export function mapBack(m, view) {
  return view.inverse[(m / 3) | 0] * 3 + (m % 3);
}

export function mapMoves(moves, view) {
  return moves.map((m) => mapBack(m, view));
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split(/[\\/]/).pop())) {
  console.log('views', VIEWS.length);
  for (let i = 0; i < VIEWS.length; i++) console.log(i, VIEWS[i].face.join(''));
  const u = new Cube(); u.turn(0);
  for (let i = 0; i < 3; i++) {
    const r = rotate(u, VIEWS[i].rot);
    console.log('U rotated view', i, moveName(mapBack(0, VIEWS[i])), r.cp.join(','));
  }
}
