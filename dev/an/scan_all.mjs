import { spawn } from 'node:child_process';
const CAP = process.argv[2] ?? '200000';
const ids = ['i001','i002','i003','i004','i005','i006','i007','i008','i009','i010'];
const results = {};
await Promise.all(ids.map((id) => new Promise((resolve) => {
  const p = spawn(process.execPath, ['scan_one.mjs', id, CAP], { cwd: import.meta.dirname });
  let buf = '';
  p.stdout.on('data', (d) => (buf += d));
  p.stderr.on('data', (d) => process.stderr.write(`${id} ERR ${d}`));
  p.on('close', () => {
    try {
      const j = JSON.parse(buf.trim().split('\n').pop());
      results[id] = j.out;
    } catch (e) {
      results[id] = { parseError: buf.slice(0, 200) };
    }
    resolve();
  });
})));
for (const id of ids) {
  const o = results[id];
  const line = Object.entries(o).map(([D, v]) => v.fail ? `D${D}:F(${v.probe})` : `D${D}:${v.len}(${v.probe})`).join(' ');
  console.log(id, line);
}
