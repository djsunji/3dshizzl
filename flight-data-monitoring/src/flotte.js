// Rechnet alle Flüge des Jahres und packt sie: je Flug 8 Spitzenwerte und an 24 Orten Höhe und Ablage vom Sollweg, Fahrt und Sinkrate.
const { kern } = require('./kern.js');
module.exports = function () {
  const K = kern(), N = K.NFL, P = K.FNM.length + 1, h = new Int16Array(N * P), z = new Int16Array(N * P), kt = new Uint8Array(N * P), vs = new Uint8Array(N * P), pk = [], kinds = [];
  for (let i = 0; i < N; i++) {
    const o = K.flightOpt(i), F = K.fly(o, null), L = K.landing(F); if (!L) throw new Error('Flug ohne Landung ' + i); let j = 0;
    const put = (n, r) => { const q = i * P + n; h[q] = Math.round((r.ft - Math.max(K.THR_FT, K.pathFt(r.x))) * 4); z[q] = Math.round(r.z * 1e4); kt[q] = K.clampN(Math.round(r.kt), 0, 255); vs[q] = K.clampN(Math.round(-r.vs / 10), 0, 255); };
    K.FNM.forEach((n, a) => { while (j < F.S.length - 1 && F.S[j].nm > n) j++; put(a, F.S[j]); }); put(P - 1, K.at(F, F.P.td)); h[i * P + P - 1] = 0;
    pk.push(K.peaks(F).map((v, k) => +v.toFixed([1, 0, 2, 2, 0, 1, 0, 2][k]))); kinds.push(o.kind);
  }
  const b = a => Buffer.from(a.buffer).toString('base64'); return { h: b(h), z: b(z), kt: b(kt), vs: b(vs), pk, kinds };
};
if (require.main === module) {
  const K = kern(), t = Date.now(), D = module.exports(); console.log(K.NFL, 'Flüge', Date.now() - t, 'ms', JSON.stringify(D).length, 'Bytes');
  const row = (n, I) => { const c = K.EVT.map((e, k) => [1, 2, 3].map(l => I.filter(i => K.lvl(e, D.pk[i][k]) >= l).length).join('/')), any = I.filter(i => K.EVT.some((e, k) => K.lvl(e, D.pk[i][k]) >= 2)).length; const q = (k, p) => K.pctl(I.map(i => D.pk[i][k]), p); console.log(n.padEnd(5), String(I.length).padEnd(5), c.map(x => x.padEnd(9)).join(''), 'L2+', any, 'td', q(6, .05) | 0, q(6, .5) | 0, q(6, .95) | 0, 'spd', q(0, .5).toFixed(1), q(0, .95).toFixed(1), 'vs', q(1, .5) | 0, q(1, .95) | 0, 'fl', q(4, .05) | 0, q(4, .5) | 0, 'g', q(7, .5).toFixed(2), q(7, .95).toFixed(2), 'thr', q(5,.05), 'p', q(2,.95), q(3,.95)); };
  console.log('            ' + K.EVT.map(e => e.k.padEnd(9)).join('')); const A = [...Array(K.NFL).keys()]; K.MON.forEach((m, k) => row(m, A.filter(i => K.monOf(i) === k))); row('Year', A); const c = {}; D.kinds.forEach(k => { c[k] = (c[k] || 0) + 1; }); console.log(c);
  for (const kd of ['rush', 'sink', 'slow', 'offs', 'late', 'firm']) console.log(kd, D.kinds.map((k, i) => k === kd ? i + ':' + D.pk[i].join(',') : 0).filter(Boolean).slice(0, 5).join(' | '));
}
