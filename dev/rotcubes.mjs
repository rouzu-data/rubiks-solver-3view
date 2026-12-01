import { Cube } from './cube.mjs';

export const RX = {
  cp: [4, 5, 1, 0, 7, 6, 2, 3], co: [2, 1, 2, 1, 1, 2, 1, 2],
  ep: [8, 5, 9, 1, 11, 7, 10, 3, 4, 6, 2, 0], eo: [0, 1, 0, 1, 0, 1, 0, 1, 0, 0, 0, 0],
};
export const RZ = {
  cp: [1, 5, 6, 2, 0, 4, 7, 3], co: [1, 2, 1, 2, 2, 1, 2, 1],
  ep: [2, 9, 6, 10, 0, 8, 4, 11, 1, 5, 7, 3], eo: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
};
export const VIEWS = [
  { rot: null, face: [0, 1, 2, 3, 4, 5] },
  { rot: RX, face: [2, 1, 3, 5, 4, 0] }, // x: U->F, R->R, F->D, D->B, L->L, B->U
  { rot: RZ, face: [4, 0, 2, 1, 3, 5] }, // z: U->L, R->U, F->F, D->R, L->D, B->B
];
export function rotate(cube, r) {
  if (r === null) return cube.clone();
  return new Cube(cube).cornerMultiply(r).edgeMultiply(r);
}
export function mapMoves(moves, face) {
  return moves.map((m) => face[(m / 3) | 0] * 3 + (m % 3));
}
