import { BASIC, Cube, moveName } from './cube.mjs';
import { RX, RY, RZ } from './rotdefs.mjs';

const mul = (a, b) => new Cube(a).cornerMultiply(b).edgeMultiply(b);
const inv = (a) => { let r = new Cube(); for (let i = 0; i < 3; i++) r = mul(r, a); return r; };
const key = (c) => c.cp.join(',') + '|' + c.co.join(',') + '|' + c.ep.join(',') + '|' + c.eo.join(',');
const r = mul(RZ, RZ);
const ri = inv(r);
console.log('r', key(r));
console.log('ri', key(ri));
for (let p = 1; p <= 3; p++) {
  let t = new Cube();
  for (let k = 0; k < p; k++) t = mul(t, BASIC[0]);
  t = mul(r, t);
  t = mul(t, ri);
  console.log('p', p, 't', key(t));
  for (let g = 0; g < 6; g++) for (let q = 1; q <= 3; q++) {
    let e = new Cube();
    for (let k = 0; k < q; k++) e = mul(e, BASIC[g]);
    if (key(t) === key(e)) console.log('  match', moveName(g * 3 + q - 1));
  }
}
