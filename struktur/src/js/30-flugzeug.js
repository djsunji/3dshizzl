// Das ganze Flugzeug: A321neo (a321neo/src/a321-auszug.js), Flügel biegen sich nach der Rechnung, Lastpfeile, Farben nach Spannung.
let A321;
try { A321 = window.makeA321(T, renderer); } catch (e) { console.error('A321', e); fail('The aircraft could not be built.'); throw e; }
const ACG = group(scene); ACG.add(A321.ROOT);
A321.ROOT.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; });
const NW = 24, acU = { uW: { value: new Float32Array(NW) }, uM: { value: new Float32Array(NW) }, uFb: { value: 0 }, uFm: { value: 0 } };
const XW = 0.9;                                                      // Flügelmitte im Bild (x)
{
  // Art je Bauteil: 1 Flügel (biegt und färbt), 2 hängt am Flügel (biegt mit), 3 Rumpf (färbt), 0 Rest
  const KIND = { fluegel: 1, sharklet: 2, vorfluegel: 1, klappen: 1, querruder: 1, spoiler: 1, gondel: 2, triebwerk: 2, anbau: 2, pylone: 2, hauptfahrwerk: 2, rumpf: 3, radom: 3, tueren: 3, verkleidung: 3 };
  const done = new Map();
  const flexOf = k => `${k === 1 || k === 2 ? `{ float s = abs(p.z), u = clamp(s / 17.9, 0.0, 1.0) * 23.0; int i = int(min(u, 22.0)); float f = u - float(i); p.y += mix(uW[i], uW[i + 1], f); ${k === 1 ? 'h.x = -mix(uM[i], uM[i + 1], f) * clamp(n.y * 2.2, -1.0, 1.0); h.z = smoothstep(1.9, 2.4, s);' : ''} }` : ''}
    { float d = clamp(abs(p.x - ${XW.toFixed(1)}) / 21.5, 0.0, 1.0); p.y -= uFb * d * d; ${k === 3 ? 'h.x = uFm * pow(1.0 - d, 1.6) * n.y; h.z = 0.92;' : ''} }`;
  for (const c of A321.comps) {
    const k = KIND[c.id] || 0;
    c.g.traverse(o => {
      if (!o.material || o.isSprite) return;
      const one = m => { const key = m.uuid + k; if (!done.has(key)) { const n = m.clone(); n.userData = m.userData; if (Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile')) n.onBeforeCompile = m.onBeforeCompile; done.set(key, patch(n, { key: 'ac' + k + (Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile') ? 'h' : ''), u: acU, vdecl: 'uniform float uW[24]; uniform float uM[24]; uniform float uFb, uFm;', flex: flexOf(k) })); } return done.get(key); };
      o.material = Array.isArray(o.material) ? o.material.map(one) : one(o.material); o.frustumCulled = false;
    });
  }
}
A321.pose({ gear: 0, conf: 0 });

/* ---------- Lastpfeile ---------- */
const LC = { lift: '#1d9bf0', wt: '#e8590c', fuel: '#f2a516', react: '#16a34a' };
const LOADS = { lift: [], fuel: [], eng: [], str: [], fus: [], gear: [] };
for (const sd of [1, -1]) {
  for (let i = 0; i < 9; i++) LOADS.lift.push({ sd, s: 2.9 + i * 1.72, a: arrow(LC.lift, 0.11) });
  for (const s of [3, 4.6, 7.6, 9.4, 11.4]) LOADS.fuel.push({ sd, s, a: arrow(LC.fuel, 0.11) });
  LOADS.eng.push({ sd, s: R.ENG_S, a: arrow(LC.wt, 0.16) });
  LOADS.gear.push({ sd, s: R.GEAR_S, a: arrow(LC.react, 0.2) });
}
for (const x of [-15.5, -10, -5, 5.5, 10.5, 15.5]) LOADS.fus.push({ x, a: arrow(LC.wt, 0.16) });
Object.values(LOADS).flat().forEach(o => ACG.add(o.a));
const AC = { w: [], M: [], n: 1, rootPct: 0, tip: 0 };
const wAt = s => R.at(AC.w, s);
const up = V(0, 1, 0), dn = V(0, -1, 0);
function placeAc(c) {                                                // c: { n, zfm, fuel, ground }
  const M = AC.M = R.bending(c); AC.w = R.deflect(M); AC.n = c.n; AC.c = c;
  AC.rootPct = R.root(M) / R.rootLimit * 100; AC.tip = AC.w[R.NS - 1];
  for (let i = 0; i < NW; i++) { const s = i / (NW - 1) * R.B2; acU.uW.value[i] = R.at(AC.w, s); acU.uM.value[i] = R.at(M, s) / R.at(R.LIMIT, s); }
  acU.uFb.value = c.ground ? 0 : 0.09 * c.n; acU.uFm.value = c.ground ? 0.12 : 0.34 * c.n;
  const on = S.arrows, m = c.zfm + c.fuel, k = 3.1;
  for (const o of LOADS.lift) { const p = A321.W[o.sd].pt(o.s, 0.36, true); p.y += wAt(o.s) + 0.08; const L = on && !c.ground ? k * c.n * m / 97 * R.dLift[Math.round(o.s / R.DS)] * 14 : 0; L >= 0 ? o.a.set(p, up, L) : o.a.set(p.add(V(0, -0.9, 0)), dn, -L); }
  for (const o of LOADS.fuel) { const p = A321.W[o.sd].pt(o.s, 0.45, false); p.y += wAt(o.s) - 0.05; const L = on ? 2.2 * R.wingFuel(c.fuel) / R.WTANK * Math.pow(R.chord(o.s) / 5, 1.2) * c.n : 0; o.a.set(p, L >= 0 ? dn : up, Math.abs(L)); }
  for (const o of LOADS.eng) { const e = A321.DIM.eng, p = V(A321.OX - e.x - 1.6, e.y - 1.35 + wAt(o.s), o.sd * e.z); const L = on ? 1.9 * c.n : 0; o.a.set(p, L >= 0 ? dn : up, Math.abs(L)); }
  for (const o of LOADS.fus) { const p = V(o.x, c.ground ? 9.6 : 1.7, 0), L = on ? 3.0 * c.n * c.zfm / 75.6 * (c.ground ? 0.6 : 1) : 0; o.a.set(p, L >= 0 ? dn : up, Math.abs(L)); }
  for (const o of LOADS.gear) { const g = A321.DIM.mlg; o.a.set(V(A321.OX - g.x + 2.2, 0.05, o.sd * g.z), up, on && c.ground ? 3.2 : 0); }
}
