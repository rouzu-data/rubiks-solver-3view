import { Cube, BASIC, moveName } from './cube.mjs';

const FACES = 'URFDLB';
const normal = { U: [0, 1, 0], D: [0, -1, 0], F: [0, 0, 1], B: [0, 0, -1], R: [1, 0, 0], L: [-1, 0, 0] };
const f = (face, n) => 9 * FACES.indexOf(face) + n - 1;
const CORNER_FACELET = [
  [f('U', 9), f('R', 1), f('F', 3)], [f('U', 7), f('F', 1), f('L', 3)],
  [f('U', 1), f('L', 1), f('B', 3)], [f('U', 3), f('B', 1), f('R', 3)],
  [f('D', 3), f('F', 9), f('R', 7)], [f('D', 1), f('L', 9), f('F', 7)],
  [f('D', 7), f('B', 9), f('L', 7)], [f('D', 9), f('R', 9), f('B', 7)],
];
const EDGE_FACELET = [
  [f('U', 6), f('R', 2)], [f('U', 8), f('F', 2)], [f('U', 4), f('L', 2)], [f('U', 2), f('B', 2)],
  [f('D', 6), f('R', 8)], [f('D', 2), f('F', 8)], [f('D', 4), f('L', 8)], [f('D', 8), f('B', 8)],
  [f('F', 6), f('R', 4)], [f('F', 4), f('L', 6)], [f('B', 6), f('L', 4)], [f('B', 4), f('R', 6)],
];
const CORNER_COLOR = ['URF', 'UFL', 'ULB', 'UBR', 'DFR', 'DLF', 'DBL', 'DRB'];
const EDGE_COLOR = ['UR', 'UF', 'UL', 'UB', 'DR', 'DF', 'DL', 'DB', 'FR', 'FL', 'BL', 'BR'];
function parseRotation(s) {
  const c = new Cube();
  for (let i = 0; i < 8; i++) {
    let ori = 0;
    while (ori < 3 && s[CORNER_FACELET[i][ori]] !== 'U' && s[CORNER_FACELET[i][ori]] !== 'D') ori++;
    if (ori === 3) throw new Error('corner orientation');
    const a = s[CORNER_FACELET[i][(ori + 1) % 3]], b = s[CORNER_FACELET[i][(ori + 2) % 3]];
    const j = CORNER_COLOR.findIndex((cc) => cc[0] === s[CORNER_FACELET[i][ori]] && cc[1] === a && cc[2] === b);
    if (j < 0) throw new Error('corner cubie');
    c.cp[i] = j; c.co[i] = ori;
  }
  for (let i = 0; i < 12; i++) {
    const a = s[EDGE_FACELET[i][0]], b = s[EDGE_FACELET[i][1]];
    let j = EDGE_COLOR.findIndex((ec) => ec[0] === a && ec[1] === b), o = 0;
    if (j < 0) { j = EDGE_COLOR.findIndex((ec) => ec[0] === b && ec[1] === a); o = 1; }
    if (j < 0) throw new Error('edge cubie');
    c.ep[i] = j; c.eo[i] = o;
  }
  return c;
}
function faceletGeom(face, n) {
  const r = Math.floor(n / 3), c = n % 3;
  switch (face) {
    case 'U': return { pos: [c - 1, 1, r - 1], nrm: normal.U };
    case 'D': return { pos: [c - 1, -1, 1 - r], nrm: normal.D };
    case 'F': return { pos: [c - 1, 1 - r, 1], nrm: normal.F };
    case 'B': return { pos: [1 - c, 1 - r, -1], nrm: normal.B };
    case 'R': return { pos: [1, 1 - r, 1 - c], nrm: normal.R };
    case 'L': return { pos: [-1, 1 - r, c - 1], nrm: normal.L };
  }
}
function faceOfNormal(n) { for (const face of FACES) if (n.every((v, i) => v === normal[face][i])) return face; return null; }
function faceletAt(face, r, c) { return 9 * FACES.indexOf(face) + 3 * r + c; }
function inverseGeom(face, pos) {
  switch (face) {
    case 'U': return { r: pos[2] + 1, c: pos[0] + 1 };
    case 'D': return { r: 1 - pos[2], c: pos[0] + 1 };
    case 'F': return { r: 1 - pos[1], c: pos[0] + 1 };
    case 'B': return { r: 1 - pos[1], c: 1 - pos[0] };
    case 'R': return { r: 1 - pos[1], c: 1 - pos[2] };
    case 'L': return { r: 1 - pos[1], c: pos[2] + 1 };
  }
}
const rot = {
  x: ([x, y, z]) => [x, z, -y],
  y: ([x, y, z]) => [-z, y, x],
  z: ([x, y, z]) => [y, -x, z],
};
function rotationCube(axis) {
  const out = new Array(54).fill('?');
  for (const face of FACES) for (let n = 0; n < 9; n++) {
    const g = faceletGeom(face, n);
    const p = rot[axis](g.pos), nn = rot[axis](g.nrm);
    const tf = faceOfNormal(nn), rc = inverseGeom(tf, p);
    out[faceletAt(tf, rc.r, rc.c)] = face;
  }
  return parseRotation(out.join(''));
}
const RX = rotationCube('x'), RY = rotationCube('y'), RZ = rotationCube('z');
for (const [name, c] of [['x', RX], ['y', RY], ['z', RZ]]) {
  console.log(name, 'cp', c.cp.join(','), 'co', c.co.join(','), 'ep', c.ep.join(','), 'eo', c.eo.join(','));
  const faceMap = {};
  for (const face of FACES) faceMap[face] = faceOfNormal(rot[name](normal[face]));
  console.log('faceMap', JSON.stringify(faceMap));
  const rinv = new Cube();
  for (let k = 0; k < 3; k++) rinv.cornerMultiply(c).edgeMultiply(c);
  for (const face of FACES) {
    const fi = FACES.indexOf(face);
    for (let p = 0; p < 3; p++) {
      const test = new Cube().cornerMultiply(c).edgeMultiply(c);
      for (let k = 0; k <= p; k++) test.cornerMultiply(BASIC[fi]).edgeMultiply(BASIC[fi]);
      test.cornerMultiply(rinv).edgeMultiply(rinv);
      for (let ti = 0; ti < 6; ti++) for (let q = 0; q < 3; q++) {
        const expect = new Cube();
        for (let k = 0; k <= q; k++) expect.cornerMultiply(BASIC[ti]).edgeMultiply(BASIC[ti]);
        if (test.cp.every((v, i) => v === expect.cp[i]) && test.co.every((v, i) => v === expect.co[i]) && test.ep.every((v, i) => v === expect.ep[i]) && test.eo.every((v, i) => v === expect.eo[i])) {
          console.log(' ', moveName(fi * 3 + p), '->', moveName(ti * 3 + q));
        }
      }
    }
  }
}
