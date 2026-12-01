// Three deterministic cube orientations for the two-phase search. The cubie states below are whole-cube rotations
// (RX = +90 degrees about R-L, RZ = +90 degrees about F-B) in this kit's cubie numbering. For a rotation r,
// rotating a state S into the new frame is r S r^-1; a solution in that frame maps back by inverting the face map.
import { Cube } from './cube.mjs';

const RX = {
  cp: [4, 5, 1, 0, 7, 6, 2, 3], co: [2, 1, 2, 1, 1, 2, 1, 2],
  ep: [8, 5, 9, 1, 11, 7, 10, 3, 4, 6, 2, 0], eo: [0, 1, 0, 1, 0, 1, 0, 1, 0, 0, 0, 0],
};
const RZ = {
  cp: [1, 5, 6, 2, 0, 4, 7, 3], co: [1, 2, 1, 2, 2, 1, 2, 1],
  ep: [2, 9, 6, 10, 0, 8, 4, 11, 1, 5, 7, 3], eo: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
};

const mul = (a, b) => new Cube(a).cornerMultiply(b).edgeMultiply(b);
function inverse(r) {
  let x = new Cube();
  for (let i = 0; i < 6; i++) {
    const next = mul(x, r);
    if (next.isSolved()) return x;
    x = next;
  }
  throw new Error('rotation has no inverse');
}

// inverse[target face] = original face; the power of a face turn is unchanged by a whole-cube rotation.
export const VIEWS = [
  { rot: null, inverse: [0, 1, 2, 3, 4, 5] },
  { rot: RX, inverse: [5, 1, 0, 2, 4, 3] },
  { rot: RZ, inverse: [1, 3, 2, 4, 0, 5] },
];
VIEWS[1].inv = inverse(RX);
VIEWS[2].inv = inverse(RZ);

export function rotate(cube, view) {
  if (view.rot === null) return cube.clone();
  return mul(mul(view.rot, cube), view.inv);
}

export function mapMoves(moves, view) {
  return moves.map((m) => view.inverse[(m / 3) | 0] * 3 + (m % 3));
}
