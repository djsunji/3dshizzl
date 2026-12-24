// Rechnet die Widerstandstafeln für die Diagramme (dauert etwa eine Minute) und schreibt src/tafel.json. Nur nötig, wenn sich 05-rechnen.js ändert.
// Aufruf: node supercritical/src/tafel.js
const fs = require('fs'), path = require('path'), { Worker, isMainThread, workerData, parentPort } = require('worker_threads');
const MS = [0.60, 0.64, 0.66, 0.68, 0.69, 0.70, 0.71, 0.72, 0.73, 0.74, 0.75, 0.76, 0.77, 0.78, 0.79], CL = [0.4, 0.5, 0.6, 0.7, 0.8], T = [0.09, 0.105, 0.135, 0.15];
if (!isMainThread) {
  const SW = require('./js/05-rechnen.js'), out = []; for (const [k, a, b, t, cl] of workerData) { const f = SW.foil({ t, a, b }); let S = null; out.push([k, MS.map(M => { S = SW.solve(f, M, cl, { S, n: 6000, eps: 2e-6 }); const r = SW.look(S, f); return [Math.round(r.cdw * 1e5) / 10, Math.round(Math.max(r.U.m1, r.L.m1) * 1000) / 1000, r.U.xs === null ? 0 : Math.round(r.U.xs * 1000) / 1000]; })]); } parentPort.postMessage(out);
} else {
  const J = []; for (const [n, a, b] of [['n', 0, 0], ['s', 1, 1]]) { for (const c of CL) J.push([n + '12_' + c, a, b, 0.12, c]); for (const t of T) J.push([n + t * 100 + '_0.6', a, b, t, 0.6]); }
  const W = 4, R = {}; let left = W; for (let i = 0; i < W; i++) new Worker(__filename, { workerData: J.filter((_, k) => k % W === i) }).on('message', o => { for (const [k, v] of o) R[k] = v; if (!--left) { const Q = { M: MS, CL, r: {} }; for (const j of J) Q.r[j[0]] = R[j[0]]; fs.writeFileSync(path.join(__dirname, 'tafel.json'), JSON.stringify(Q) + '\n'); console.log(Object.keys(Q.r).length, 'Reihen'); } });
}
