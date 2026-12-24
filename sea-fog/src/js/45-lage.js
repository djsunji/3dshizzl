// Die Lage im Bild: Zustand → Feld für Nebel und Boden, Schnitt entlang des Windes, Luftbahnen mit Temperatur, Flugweg, Anzeigen auf Leinwand.
const VOL = volume({ kind: 'sf', y: 0, h: 300, ext: 0.014, ls: 40, box: [-4, 420], c: [-10000, 40000], halfX: 119500, halfZ: 109500 });
VOL.m.visible = true;
const LG = { e: null, J: null, u: [1, 0], key: '', fk: '' }, isCut = () => S.mode === 'coast' && S.view === 'cut', nahV = () => /^(city|beach|ground|field|chase|cockpit)$/.test(S.view);
const HR = () => S.mode === 'day' ? S.t : SF.fly(S.rt, S.p / 100).t, ENV = () => S.mode === 'coast' ? S.e : SF.day(HR());
const FD = new Float32Array(SF.NX * SF.NZ * 4), FH = new Uint16Array(FD.length); TV.tF.value = new T.DataTexture(FH, SF.NX, SF.NZ, T.RGBAFormat, T.HalfFloatType); TV.tF.value.minFilter = TV.tF.value.magFilter = T.LinearFilter;
// Am Junitag alle 6 Minuten ein Feld, dazwischen gemischt: so wandert die Front weich
const TAG = {}, tagFeld = i => TAG[i] || (TAG[i] = SF.field(SF.day(i / 10), SF.front(i / 10)));
function setLage() {
  const e = LG.e = ENV(), key = S.mode === 'coast' ? ['c', e.ts, e.ta, e.td, e.dir, e.v, e.heat].join() : 't' + HR().toFixed(3), ve = isCut() ? 60 : nahV() ? 1 : 1.8, U = VOL.U;
  TV.uVE.value = ve; for (const m of NETZ) { m.scale.y = ve; m.visible = !isCut(); } U.uVn.value = isCut() ? 34 : ve > 1 ? 2.6 : 1; terrU.uSst.value = S.sst && !nahV() ? 1 : 0; terrU.uTs.value = e.ts; terrU.uWel.value = clamp(e.v / 14, 0.25, 1.15);
  if (key !== LG.key) {
    LG.key = key; LG.u = SF.dirV(e.dir); LG.J = S.mode === 'coast' ? SF.judge(e) : null; U.uU.value.set(...LG.u); terrU.uU.value.copy(U.uU.value); U.uTa.value = e.ta; U.uTr.value.set(e.ts - 2, Math.max(e.ta, e.ts) + 3); if (LG.J && LG.J.k === 'smoke') U.uTr.value.set(e.ta - 2, e.ts + 2); U.uSm.value = LG.J && LG.J.k === 'smoke' ? 1 : 0; U.uRag.value = LG.J && LG.J.k === 'calm' ? 0.7 : 0;
    if (S.mode === 'coast') SF.field(e, undefined, FD); else { const q = clamp(HR(), SF.T0, SF.T1) * 10, i = Math.min(SF.T1 * 10 - 1, Math.floor(q + 1e-6)), a = tagFeld(i), b = tagFeld(i + 1), k = q - i; for (let n = 0; n < FD.length; n++) FD[n] = lerp(a[n], b[n], k); }
    const hf = T.DataUtils.toHalfFloat; let top = 0; for (let k = 0; k < FD.length; k++) FH[k] = hf(FD[k]); for (let k = 0; k < FD.length; k += 4) if (FD[k + 2] > 0.02) top = Math.max(top, FD[k]); LG.top = top; TV.tF.value.needsUpdate = true;
  }
  U.uY.value = 0; U.uH.value = 300; U.uExt.value = isCut() ? 0.00055 : nahV() ? 3.9 / nahSicht() : 0.012; U.uB.value.x = -4 * ve; U.uB.value.y = (isCut() ? 800 : Math.max(60, LG.top * (U.uSm.value ? 2.6 : 1) + 80)) * ve; U.uSec.value.set(isCut() ? 1 : 0, 0, 1, 0); terrU.uCut.value = isCut() ? 0 : 1e9; const u = LG.u;
  if (isCut()) { CUTP.normal.set(u[1], 0, -u[0]); CUTP.constant = 600; } else CUTP.constant = 1e9; erde();
}
// Sicht im Nebel an der Kamera: am Meer dichter als am Flughafen, wie im Rechenkern
function nahSicht() { if (S.mode === 'coast') return LG.J.k === 'smoke' ? 260 : clamp(Math.min(LG.J.b.vis, LG.J.f.vis), 180, 420); return S.view === 'beach' ? 240 : clamp(SF.wx(HR()).vis, 220, 420); }
/* ---------- Schnitt durch Meer und Boden ---------- */
// Im Schnitt über 6 km gemittelte Höhe, sonst werden aus kleinen Hügeln Nadeln
const mittelH = (x, z, u) => { let s = 0; for (let k = -4; k <= 4; k++) { const a = clamp(x + u[0] * k * 0.75, X0, X0 + TW), b = clamp(z + u[1] * k * 0.75, Z0, Z0 + TH); s += SF.coast(a, b) < 0 ? 0 : Math.max(0, wahr(a, b)); } return s / 9; };
const ERDE = mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }), scene); ERDE.visible = false; ERDE.frustumCulled = false; let erK = '';
function erde() {
  ERDE.visible = isCut(); if (!isCut()) return; const k = LG.u.join() + LG.e.ts; if (k === erK) return; erK = k; const n = 900, P = [], C = [], I = [], u = LG.u, ve = TV.uVE.value; for (let i = 0; i <= n; i++) { const a = -150 + 300 * i / n, x = a * u[0], z = a * u[1], see = SF.coast(x, z) < 0, y = see ? 0 : mittelH(x, z, u) * ve; [[y + 5, ...(see ? [0.10, 0.36, 0.62] : [0.36, 0.50, 0.22])], [y - (see ? 60 : 22) * ve, ...(see ? [0.07, 0.25, 0.48] : [0.42, 0.33, 0.24])], [y - (see ? 61 : 23) * ve, 0.44, 0.38, 0.31], [Math.min(y - (see ? 62 : 24) * ve, y * 0.35 - 95 * ve), 0.36, 0.31, 0.27], [Math.min(y - (see ? 63 : 25) * ve, y * 0.35 - 96 * ve), 0.29, 0.27, 0.27], [-40000, 0.21, 0.20, 0.21]].forEach(([h, r, g, c]) => { P.push(x * 1000 - u[1] * 500, h, z * 1000 + u[0] * 500); C.push(r, g, c); }); if (i < n) for (const q of [0, 1, 2, 3, 4]) { const o = i * 6 + q; I.push(o, o + 1, o + 6, o + 1, o + 7, o + 6); } }
  const g = ERDE.geometry; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I);
}
/* ---------- Luftbahnen: Farbe = Temperatur der Luft am Boden (warm orange, kalt blau) ---------- */
const WIND = flowTubes(3.6, 0.6), HEIZ = flowTubes(4, 1.1); for (const m of [WIND, HEIZ]) { m.material.depthTest = false; m.material.uniforms.uB.value = 0.45; overScene.add(m); } let stK = '';
const RAMPE = [[0, '#2766d8'], [0.33, '#57b2f0'], [0.62, '#ffd76a'], [1, '#f0641e']].map(([k, c]) => [k, new T.Color(c)]), rampe = T_ => { const e = LG.e, lo = e.ts > e.ta ? e.ta - 2 : e.ts - 2, hi = Math.max(e.ta, e.ts) + 3, x = clamp((T_ - lo) / (hi - lo), 0, 1); let i = 0; while (i < 2 && x > RAMPE[i + 1][0]) i++; return RAMPE[i][1].clone().lerp(RAMPE[i + 1][1], clamp((x - RAMPE[i][0]) / (RAMPE[i + 1][0] - RAMPE[i][0]), 0, 1)).toArray(); };
function strom() {
  const on = S.mode === 'coast' && S.flow && !nahV() && S.e.v > 0.8, cut = isCut(); WIND.visible = on; HEIZ.visible = on && cut && S.e.heat > 0.25 && LG.J.k !== 'smoke'; if (!on) return; const k = LG.key + S.view; if (k === stK) return; stK = k; const u = LG.u, ve = TV.uVE.value, L = [], W = [], zieh = (P, cs, d) => ({ p: P, cs, a: 0.95, dash: Math.max(2, Math.round(P.reduce((s, p, i) => i ? s + p.distanceTo(P[i - 1]) : 0, 0) / d)) });
  if (cut) { const P = [], C = []; for (let a = -92; a <= 46; a += 1.5) { const x = a * u[0], z = a * u[1], h = SF.coast(x, z) < 0 ? 0 : mittelH(x, z, u); P.push(V(x * 1000 + u[1] * 300, (h + 42) * ve, z * 1000 - u[0] * 300)); C.push(rampe(SF.trace(LG.e, x, z).T)); } L.push(zieh(P, C, 26000));
    if (HEIZ.visible) for (let a = 0; a < 46; a += 7) { const x = a * u[0], z = a * u[1]; if (SF.coast(x, z) < 0.5) continue; const h = mittelH(x, z, u); W.push(zieh([...Array(16)].map((_, i) => V((x + u[0] * Math.sin(i / 2.4) * 0.6) * 1000 + u[1] * 300, (h + 10 + 210 * S.e.heat * i / 15) * ve, (z + u[1] * Math.sin(i / 2.4) * 0.6) * 1000 - u[0] * 300)), [...Array(16)].map(() => [0.95, 0.35, 0.10]), 5200)); } }
  else for (const o of [-75, -50, -25, 0, 25, 50, 75, 100]) { let P = [], C = []; for (let a = -190; a <= 190; a += 4) { const [x, z] = SF.xz(u, a, o); if (x < X0 + 8 || x > X0 + TW - 8 || z < Z0 + 8 || z > Z0 + TH - 8) continue; const c = SF.coast(x, z); if (c > 24 && SF.onshore(LG.e.dir)) break; P.push(V(x * 1000, (LG.top * 1.1 + 260 + (c > 0 ? wahr(x, z) : 0)) * ve, z * 1000)); C.push(rampe(SF.trace(LG.e, x, z).T)); } if (P.length > 4) L.push(zieh(P, C, 38000)); }
  WIND.geometry = tubeGeo(L, WIND.geometry); if (W.length) HEIZ.geometry = tubeGeo(W, HEIZ.geometry);
}
/* ---------- Flugweg ---------- */
const RWEG = tubes(4); RWEG.material.depthTest = false; overScene.add(RWEG); let rwK = '';
function weg() { RWEG.visible = S.mode === 'flight' && S.view === 'map'; const k = S.rt + TV.uVE.value; if (!RWEG.visible || rwK === k) return; rwK = k; tubeGeo([{ p: [...Array(221)].map((_, i) => { const q = SF.fly(S.rt, i / 220); return V(q.x * 1000, q.y * TV.uVE.value, q.z * 1000); }), c: SF.WAYS[S.rt].ok ? '#0c9a4a' : '#e0364b' }], RWEG.geometry); }
/* ---------- Anzeigen auf Leinwand ---------- */
const hudC = $('#hudC'), hg = hudC.getContext('2d'), CSSV = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || '#667'; let hudK = '';
function hudCanvas() {
  const art = S.mode === 'coast' ? 'weg' : S.mode === 'day' ? 'spur' : ''; hudC.hidden = !art; if (!art) { hudK = ''; return; } const k = art + (art === 'weg' ? LG.key : Math.round(S.t * 20)) + matchMedia('(prefers-color-scheme:dark)').matches + document.documentElement.dataset.theme; if (k === hudK) return; hudK = k; const W = 480, H = 300; if (hudC.width !== W || hudC.height !== H) { hudC.width = W; hudC.height = H; } hg.clearRect(0, 0, W, H); ({ weg: wegBild, spur })[art](hg, W, H);
}
// Weg der Luft bis zum Strand: Lufttemperatur, Taupunkt, Wassertemperatur; wo sich die Kurven treffen, entsteht Nebel
function wegBild(g, W, H) {
  const e = LG.e, mu = CSSV('--ar-muted'), bo = CSSV('--ar-border'), Q = [], ab_ = !SF.onshore(e.dir), us = SF.dirV(e.dir), M_ = ab_ ? 90 : 0; SF.trace(e, SF.PL.bea[1] + us[0] * M_, SF.PL.bea[2] + us[1] * M_, (s, q) => Q.push([s, q.T, q.Td, q.w, q.a, q.c])); const A = Q.filter(q => q[0] <= 140), all = A.flatMap(q => [q[1], q[2]]).concat(e.ts), lo = Math.floor(Math.min(...all)) - 1, hi = Math.ceil(Math.max(...all)) + 1, X = s => 44 + (140 - s) / 140 * (W - 58), Y = t => H - 40 - (t - lo) / (hi - lo) * (H - 62);
  g.lineJoin = 'round'; g.lineCap = 'round'; for (const q of A) if (q[4] > 0.12 && q[3] !== null) { g.fillStyle = `rgba(140,158,182,${0.34 * Math.min(1, q[4])})`; g.fillRect(X(q[0]) - 7, 14, 15, H - 54); }
  g.font = '500 16px Inter,sans-serif'; g.textAlign = 'right'; g.lineWidth = 1.5; const st = hi - lo > 14 ? 5 : hi - lo > 7 ? 3 : 2; for (let t = Math.ceil(lo / st) * st; t <= hi; t += st) { g.strokeStyle = bo; g.beginPath(); g.moveTo(44, Y(t)); g.lineTo(W - 14, Y(t)); g.stroke(); g.fillStyle = mu; g.fillText((t < 0 ? '−' : '') + Math.abs(t) + '°', 38, Y(t) + 5); }
  const zug = (i, c, d) => { g.strokeStyle = c; g.lineWidth = 4.5; g.setLineDash(d || []); g.beginPath(); let on = false; for (const q of A) { if (q[i] === null) { on = false; continue; } g[on ? 'lineTo' : 'moveTo'](X(q[0]), Y(q[i])); on = true; } g.stroke(); g.setLineDash([]); }; zug(3, '#1d6fe0', [3, 9]); zug(2, '#16a085', [13, 9]); zug(1, '#e8590c');
  g.fillStyle = mu; g.font = '500 15px Inter,sans-serif'; g.textAlign = 'left'; g.fillText(ab_ ? 'over land' : '140 km upwind', 44, H - 12); g.textAlign = 'right'; g.fillText(ab_ ? 'out at sea' : 'beach', W - 14, H - 12); g.font = '700 16px Inter,sans-serif'; const F = A.filter(q => q[4] > 0.12); if (F.length > 6) { g.textAlign = 'center'; g.fillStyle = mu; g.fillText(LG.J.k === 'stratus' ? 'cloud' : 'fog', X((F[0][0] + F[F.length - 1][0]) / 2), 32); }
}
// Sicht und Temperatur am Flughafen über den Tag
function spur(g, W, H) {
  const tx = CSSV('--ar-text'), mu = CSSV('--ar-muted'), bo = CSSV('--ar-border'), X = t => 46 + (t - SF.T0) / (SF.T1 - SF.T0) * (W - 60), hh = (H - 30) / 2; g.lineJoin = 'round';
  [['Visibility', 0, 10, '#1f6fe0', t => Math.min(10, SF.wx(t).vis / 1000), '10 km', '0'], ['Temperature', 8, 22, '#e8590c', t => SF.wx(t).T, '22°', '8°']].forEach((r, i) => { const y0 = 6 + i * hh, Y = v => y0 + hh - 12 - (v - r[1]) / (r[2] - r[1]) * (hh - 22); g.strokeStyle = bo; g.lineWidth = 1.5; g.strokeRect(46, y0, W - 60, hh - 10); g.beginPath(); for (let t = SF.T0; t <= SF.T1 + 0.01; t += 0.1) g[t > SF.T0 ? 'lineTo' : 'moveTo'](X(t), Y(r[4](t))); g.strokeStyle = r[3]; g.lineWidth = 4; g.stroke(); g.lineTo(X(SF.T1), y0 + hh - 10); g.lineTo(X(SF.T0), y0 + hh - 10); g.globalAlpha = 0.15; g.fillStyle = r[3]; g.fill(); g.globalAlpha = 1; g.fillStyle = mu; g.font = '500 13px Inter,sans-serif'; g.textAlign = 'right'; g.fillText(r[5], 42, y0 + 14); g.fillText(r[6], 42, y0 + hh - 12); g.fillStyle = tx; g.font = '700 17px Inter,sans-serif'; g.textAlign = 'left'; g.fillText(r[0], 54, y0 + 22); });
  g.strokeStyle = tx; g.lineWidth = 2.5; g.beginPath(); g.moveTo(X(S.t), 6); g.lineTo(X(S.t), H - 32); g.stroke(); g.fillStyle = mu; g.textAlign = 'center'; g.font = '500 15px Inter,sans-serif'; for (const t of [6, 9, 12, 15, 18]) g.fillText(String(t).padStart(2, '0') + 'Z', X(t), H - 8);
}
