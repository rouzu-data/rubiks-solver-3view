import { init } from 'kociemba-wasm';
const mod = await init();
console.log('keys', Object.keys(mod).filter((k) => /solve|opt|init|ccall|cwrap|asm|_/.test(k)).slice(0, 120));
console.log('asm keys', mod.asm ? Object.keys(mod.asm).filter((k) => /solve|opt|init/.test(k)) : 'none');
// try cwrap on likely names
for (const name of ['solve', 'optimal', 'solve_optimal', 'solve2', 'init', 'two_phase', 'solution']) {
  try {
    const fn = mod.cwrap(name, 'string', ['string']);
    console.log('cwrap ok', name, typeof fn);
  } catch (e) {
    console.log('cwrap fail', name, e.message);
  }
}
