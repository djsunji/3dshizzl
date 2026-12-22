// Abläufe: aus den Rechnungen die Spur für die Zeitleiste (Start oder Landung), Balken, Marken und Tor, und das Flugzeug an die Stelle
// zur Zeit S.t setzen. GH = Vergleichsflugzeug: dieselbe Bahn mit den Bedingungen aus S.ghost.
let RUN = null, GH = null, cur = null, doneT = -1;
function compute(c) { return S.mode === 'ld' ? P.runLd(c) : P.runTo(c, { mode: S.go, climb: S.climb }); }
function recompute(keep) {
  buildStrip(); RUN = compute(S.c); GH = S.ghost ? (S.mode === 'ld' ? P.runLd({ ...S.c, ...S.ghost.c }) : P.runTo({ ...S.c, ...S.ghost.c }, { mode: S.ghost.go || 'go', climb: S.ghost.climb || S.climb })) : null;
  if (!keep) S.t = 0; S.t = clamp(S.t, 0, RUN.T); buildSigns(); changed();
}
const trPath = (tr, a, up) => { const L = []; let c0 = null; const col = s => s.brk > 0.3 ? C.stop : s.on ? C.roll : C.air; let n = 0; for (const s of tr) { if (up !== undefined && s.t > up) break; const c = col(s); if (c === c0 && n++ % 3) continue; const p = V(s.x, s.y + 0.35, 0); if (c !== c0) { if (L.length) L[L.length - 1].p.push(p); L.push({ p: [p], c, a }); c0 = c; } else L[L.length - 1].p.push(p); } if (up !== undefined && L.length) { const s = P.at1(tr, 't', up); L[L.length - 1].p.push(V(s.x, s.y + 0.35, 0)); } return L.filter(l => l.p.length > 1); };
const across = (x, z0, z1, c, h) => [{ p: [V(x, el(x) + 0.4, z0), V(x, el(x) + 0.4, z1)], c }, { p: [V(x, el(x), z1), V(x, el(x) + h, z1)], c }];
const evTxt = {
  go: () => null, half: e => ({ b: 'Half the runway', s: `${kt(e.v)}, 70 % is ${kt(RUN.need)}`, c: e.v + 0.4 >= RUN.need ? 'grn' : 'red' }), lof: e => ({ b: 'Lift-off', s: `${kt(e.v)}, ${fm(e.x)}`, c: e.x > S.c.len ? 'red' : '' }), screen: e => ({ b: '50 ft', s: fm(e.x), c: 'grn' }),
  tree: e => ({ b: e.h < S.c.tree + 1.5 ? 'Too low for the trees' : `${Math.round((e.h - S.c.tree) / FT)} ft above the trees`, s: '', c: e.h < S.c.tree + 1.5 ? 'red' : 'grn' }),
  app: () => null, thr: e => ({ b: `Threshold at ${Math.round(50 + S.c.high)} ft`, s: kt(e.v), c: S.c.high || S.c.fast ? 'amb' : '' }), td: e => ({ b: 'Touch-down', s: fm(e.x), c: '' }), stopped: e => ({ b: e.x > S.c.len ? 'Stopped beyond the end' : 'Stopped', s: fm(e.x), c: e.x > S.c.len ? 'red' : 'grn' }),
};
function buildSigns() {
  const R = RUN.R, c = S.c, z = BZ(), L = c.len; buildBar(); buildWedge(); doneT = -1;
  tubeGeo(trPath(RUN.tr, 0.3), pathAll.geometry);
  const col = R.ok ? C.ok : C.bad; tubeGeo(across(R.need, -HW(), z + 7, col, 7), reqL.geometry); reqLab.p.set(R.need, el(R.need) + 7.6, z + 7); setLabel(reqLab, `Required ${fm(R.need)}<br><small>${R.ok ? 'fits' : fm(R.need - R.have) + ' too long'}</small>`, undefined, 'lbl v ' + (R.ok ? 'grn' : 'red'));
  const have = R.have, hn = RUN.kind === 'ld' ? 'LDA' : R.worst.n; tubeGeo(across(have, -HW() - 6, z + 11, '#ffffff', 11), endL.geometry); endLab.p.set(have, el(have) + 11.8, z + 11); setLabel(endLab, `${hn} ${fm(have)}`);
  MARKS.forEach(m => { m.on = false; }); const ML = []; let i = 0; const zz = -HW() - 8;
  for (const e of RUN.ev) { const q = evTxt[e.k] && evTxt[e.k](e); if (!q || i >= MARKS.length) continue; const m = MARKS[i++], s = P.at1(RUN.tr, 't', e.t), y0 = el(e.x), top = Math.max(y0 + 7, s.y + 6); m.on = true; m.t = e.t; m.p.set(e.x, top + 0.8, zz); setLabel(m.o, q.b + (q.s ? `<br><small>${q.s}</small>` : ''), undefined, 'lbl v ' + q.c); ML.push({ p: [V(e.x, y0, zz), V(e.x, top, zz)], c: q.c === 'red' ? C.bad : q.c === 'grn' ? C.ok : q.c === 'amb' ? C.slope : '#0b2350' }); }
  tubeGeo(ML, markL.geometry);
  gate.visible = false; if (RUN.kind === 'ld') setGate(0, '#7c3aed', '50 ft <small>the landing distance starts here</small>'); else if (RUN.x50) setGate(RUN.x50, C.ok, `50 ft <small>end of the take-off distance</small>`);
  setLabel(treeLab, 'Trees <small>15 m</small>', '#2f6b1f'); setLabel(slopeLab, `Slope ${Math.abs(c.slope)} % <small>${c.slope > 0 ? 'uphill' : 'downhill'}</small>`, C.slope); setLabel(windLab, c.wind ? `Wind <small>${Math.abs(c.wind)} kt ${c.wind > 0 ? 'headwind' : 'tailwind'}</small>` : 'Windsock <small>calm</small>', C.wind); setLabel(clearLab, `Clearway <small>${fm(c.clear)}</small>`); setLabel(stopLab, `Stopway <small>${fm(c.stop)}</small>`);
  GHOST.visible = !!GH; if (GH) setLabel(ghostLab, S.ghost.n);
}
/* ---------- Flugzeug an die Stelle ---------- */
function pose(o, s, z) { o.position.set(s.x, s.y, z); o.rotation.set(0, 0, s.th * DEG); }
function placeCraft() {
  if (!RUN) return; const s = cur = P.at1(RUN.tr, 't', S.t), i = Math.max(1, Math.min(RUN.tr.length - 1, Math.round(S.t / 0.1))), q = P.at1(RUN.tr, 't', Math.max(0, S.t - 0.4)); s.on = s.h < 0.02;
  pose(craft, s, 0); if (GH) pose(GHOST, P.at1(GH.tr, 't', Math.min(S.t, GH.T)), -13);
  ACS.ias = s.v; ACS.ft = S.c.pa + s.y / FT; ACS.vs = S.t > 0.4 ? (s.y - q.y) / FT / (S.t - Math.max(0, S.t - 0.4)) * 60 : 0; ACS.pitch = s.th;
  sunL.target.position.set(s.x, s.y, 0); sunL.position.copy(SUN).multiplyScalar(300).add(sunL.target.position); const sx = s.x - SUN.x / SUN.y * s.h, sz = -SUN.z / SUN.y * s.h; shCatch.position.set(sx, el(sx) + 0.02, sz); shCatch.rotation.z = Math.atan(S.c.slope / 100); shCatch.visible = s.h < 60;
  if (Math.abs(doneT - S.t) > 0.08) { doneT = S.t; tubeGeo(trPath(RUN.tr, 0.95, S.t), pathDone.geometry); }
}
