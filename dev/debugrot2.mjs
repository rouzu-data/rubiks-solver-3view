import { BASIC, Cube, moveName } from './cube.mjs';

const r = {
  cp: [0,4,5,1,3,7,6,2], co: [1,2,1,2,2,1,2,1],
  ep: [1,8,5,9,3,11,7,10,0,4,6,2], eo: [1,0,1,0,1,0,1,0,1,1,1,1],
};
const mul = (a, b) => new Cube(a).cornerMultiply(b).edgeMultiply(b);
const inv = (a) => { let x = new Cube(); for (let i = 0; i < 3; i++) x = mul(x, a); return x; };
const key = (c) => c.cp.join(',') + '|' + c.co.join(',') + '|' + c.ep.join(',') + '|' + c.eo.join(',');
const ri = inv(r);
console.log('rinv solved?', key(mul(r, ri)) === key(new Cube()));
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
