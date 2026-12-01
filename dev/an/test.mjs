import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let src = readFileSync('node_modules/cube-solver/dist/bundle.js', 'utf8');
src = src.replace('if(n[t])return n[t](e);', 'if(n[t])return n[t](e,arguments[2]);');
writeFileSync('./patched.cjs', src);
const { solve } = require('./patched.cjs');
const sc = [
"D2 F2 U2 D B2 R2 B' D2 F2 B2 L2 D' L' B2 U' B2",
"B2 U L U F D2 F2 D F2 L2 B' R D' B2 L2 F2 D",
"R F2 L F2 U R2 L' D R' D2 B' R' L D' L2 U'",
"L2 F' D' L B2 L' D L D2 B U D R2 D' L B",
"L F2 R2 L2 D' B' D' R' U2 D2 F2 U L2 U B2 L' B2 L",
"D' L2 B' U2 D2 B2 U L' U' B' U D' R' F2 D B2",
"R2 U2 B' U' F' R2 B2 U2 L' D2 R2 D F' D2 R D2",
"F B' L' F' B U2 B' L2 U D2 B D B U D R F2",
"U B R L' D2 R' F B L2 D B R' F L D R2 F2 B2",
"B L B' R2 F B2 R2 L2 U2 R U R2 B U2 F2 U2 D2",
];
const target = Number(process.argv[2] ?? 16);
for (let i=0;i<sc.length;i++) {
  const t0=Date.now();
  let r;
  try { r=solve(sc[i],'kociemba',target); } catch(e) { r='ERR '+e.message; }
  console.log('i'+String(i+1).padStart(3,'0'), 'target',target,'->', r, (Date.now()-t0)+'ms');
}
