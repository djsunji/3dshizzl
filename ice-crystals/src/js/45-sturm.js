// Das Gewittersystem an seinem Ort: Volumen, Schnitt, Blitze, Karten von oben (Eis, Echo), Flugwege, Flugzeugsymbol und die Anzeigen auf Leinwand.
const STM = volume({ kind: 'ice', y: IC.BASE, h: 15000, ext: 0.022, p1: [0, 0, 560, 110], ls: 160, map: { t: MAPT }, box: [30, 16400], halfX: 178000, halfZ: 92000 });
STM.m.visible = true; shC.set(40000, 0); bakeShadow(); terrU.uSh.value.set(-shC.x, -shC.y, 1 / SHW, 1);
const isCut = () => S.mode === 'storm' && S.view === 'section', STR = 5;                                  // im Schnitt sind die Höhen fünfmal gestreckt
const radarOn = () => !!S.map && (S.mode === 'storm' && S.view === 'above' || S.mode === 'avoid' && S.view === 'map');
const VOL_ON = () => S.mode === 'storm' || S.mode === 'avoid';
function setStorm() { STM.U.uSec.value.set(isCut() ? 1 : 0, 0, S.sec, 0); STM.m.visible = VOL_ON() && !radarOn(); terrU.uCut.value = isCut() ? 0 : 1e7; CUTP.constant = isCut() ? 0 : 1e7; TIEF.visible = isCut(); }

overScene.add(...crySz);

/* ---------- Blitze: ein Turm leuchtet von innen ---------- */
const GL = { n: 1, k: 0 };
function blitz(dt) { GL.n -= dt; if (GL.n < 0) { GL.n = 0.8 + 3.2 * Math.random(); GL.k = 0.42; const c = IC.CELLS[Math.floor(Math.random() * 6)]; STM.U.uGp.value.set(c[0], 5000 + 5500 * Math.random(), isCut() ? -2500 : c[1]); } GL.k -= dt; VC.uGl.value = GL.k > 0 ? GL.k > 0.3 ? 1 : GL.k > 0.2 ? 0.12 : 0.75 : 0; }

/* ---------- Karte von oben: Eisgehalt auf Flugfläche, Radarecho auf Flugfläche, Radarecho unter der Nullgradgrenze ---------- */
const KX0 = -90000, KXW = 280000, KZW = 220000, RK = canvasTex(420, 330), RPL = mesh(new T.PlaneGeometry(KXW, KZW), new T.MeshBasicMaterial({ map: RK.t, transparent: true, opacity: 0.9, depthTest: false, depthWrite: false }), overScene, [KX0 + KXW / 2, 700, 0], [-Math.PI / 2, 0, 0]); RPL.renderOrder = -3; let rkK = '';
const unruh = (x, z) => 2.4 * Math.sin(x / 5100 + 1.3 * Math.sin(z / 7300)) + 2.2 * Math.sin(z / 4300 + 1.1 * Math.sin(x / 6100 + 1)) + 1.3 * Math.sin((x + z) / 2300);
const ICOL = [[0.05, 205, 228, 246], [0.5, 110, 190, 250], [1.2, 40, 105, 235], [2.0, 84, 52, 214], [3.4, 122, 24, 176]];
function iceCol(w) { if (w < 0.05) return null; let i = 1; while (i < ICOL.length - 1 && w > ICOL[i][0]) i++; const a = ICOL[i - 1], b = ICOL[i], u = clamp((w - a[0]) / (b[0] - a[0]), 0, 1); return `rgb(${[1, 2, 3].map(k => Math.round(lerp(a[k], b[k], u))).join()})`; }
const echoFl = (x, y, z) => { const d = IC.dbz(x, y, z); return d > 8 ? d + unruh(x, z) : d; };
function karteOben() {
  RPL.visible = radarOn(); if (!RPL.visible) return; const k = S.map + (S.map === 'low' ? '' : S.fl); if (k === rkK) return; rkK = k; const { c, g } = RK, y = ALT(); g.clearRect(0, 0, c.width, c.height);
  for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) { const x = KX0 + (i + 0.5) / c.width * KXW, z = (j + 0.5) / c.height * KZW - KZW / 2, q = S.map === 'ice' ? iceCol(IC.iwc(x, y, z) * (1 + unruh(x, z) * 0.035)) : IC.COL(echoFl(x, S.map === 'low' ? 3000 : y, z)); if (q) { g.fillStyle = q; g.fillRect(i, j, 1, 1); } } RK.t.needsUpdate = true;
}

/* ---------- Flugwege und Höhenlinien ---------- */
const RWEG = tubes(4.5), RALL = tubes(2), HOEH = tubes(0.8); for (const m of [RWEG, RALL, HOEH]) { m.material.depthTest = false; overScene.add(m); } let rwK = '', hK = '';
const VCOL = { good: '#12a150', warn: '#e8920c', bad: '#e0364b' };
const bahn = k => [...Array(181)].map((_, i) => { const q = IC.fly(k, i / 180); return V(q.x, q.y, q.z); });
tubeGeo(Object.keys(IC.ROUTES).map(k => ({ p: bahn(k), c: '#ffffff', a: 0.75, dash: 70 })), RALL.geometry);
function wege() {
  const m = S.mode === 'avoid' && S.view !== 'chase'; RWEG.visible = m; RALL.visible = m && S.view === 'map'; if (m && rwK !== S.rt) { rwK = S.rt; tubeGeo([{ p: bahn(S.rt), c: VCOL[IC.ROUTES[S.rt].v] }], RWEG.geometry); }
  HOEH.visible = isCut(); if (HOEH.visible && hK !== '' + S.fl) { hK = '' + S.fl; const h = (y, c, d) => ({ p: seg(V(-240000, y, 200), V(300000, y, 200), 60), c, a: 0.95, dash: d }); tubeGeo([h(IC.FZL, '#ff5a3c', 90), h(ALT(), '#d6246e', 0)], HOEH.geometry); }
}
/* ---------- Flugzeugsymbol: von oben als Umriss, von der Seite als Punkt ---------- */
const SYM = (() => { const K = canvasTex(128, 128), g = K.g; g.translate(64, 64); g.beginPath(); [[0, -52], [6, -40], [7, -14], [52, 14], [52, 24], [7, 10], [5, 38], [20, 48], [20, 55], [0, 50]].forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); [[-20, 55], [-20, 48], [-5, 38], [-7, 10], [-52, 24], [-52, 14], [-7, -14], [-6, -40]].forEach(p => g.lineTo(...p)); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 12; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = '#d6246e'; g.fill(); const s = new T.Sprite(new T.SpriteMaterial({ map: K.t, depthTest: false, depthWrite: false, sizeAttenuation: false })); s.renderOrder = 9; overScene.add(s); return s; })();
const PKT = (() => { const K = canvasTex(64, 64), g = K.g; g.beginPath(); g.arc(32, 32, 22, 0, TAU); g.fillStyle = '#d6246e'; g.fill(); g.lineWidth = 9; g.strokeStyle = '#fff'; g.stroke(); const s = new T.Sprite(new T.SpriteMaterial({ map: K.t, depthTest: false, depthWrite: false, sizeAttenuation: false })); s.renderOrder = 9; overScene.add(s); return s; })();
function symbol(pos, hd) {
  const oben = S.view === 'above' || S.view === 'map', seite = S.view === 'wide' || S.view === 'section', on = VOL_ON(), k = 2 * Math.tan(camera.fov * DEG / 2); SYM.visible = on && oben; PKT.visible = on && seite; SYM.position.copy(pos); PKT.position.copy(pos); SYM.scale.setScalar(0.062 * k); SYM.material.rotation = -hd - Math.PI / 2; PKT.scale.set(0.030 * k, 0.030 * k / (isCut() ? STR : 1), 1);
}

/* ---------- Anzeigen auf Leinwand ---------- */
const hudC = $('#hudC'), hg = hudC.getContext('2d'), CSSV = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || '#667'; let hudK = '';
function hudCanvas() {
  const art = S.view === 'vane' ? '' : S.mode === 'storm' ? 'eis' : S.mode === 'engine' ? 'spur' : S.mode === 'signs' ? 'tat' : 'nd', k = [art, S.x.toFixed(0), S.fl, S.t.toFixed(1), S.p.toFixed(1), S.rt, S.tilt, S.gain, S.kind, S.lev, S.pwr, matchMedia('(prefers-color-scheme:dark)').matches, document.documentElement.dataset.theme].join(); if (k === hudK) return; hudK = k; if (!art) { hudC.hidden = true; return; }
  const W = 480, H = { eis: 290, spur: 320, tat: 250, nd: 400 }[art]; if (hudC.width !== W || hudC.height !== H) { hudC.width = W; hudC.height = H; } hudC.hidden = false; hg.setTransform(1, 0, 0, 1, 0, 0); hg.clearRect(0, 0, W, H);
  if (art === 'nd') navi(hg, W, H, IC.fly(S.rt, S.p / 100), S.gain, S.tilt, true); else ({ eis: streifen, spur, tat: tatSpur })[art](hg, W, H);
}
// Bordradar: Bogen bis 100 NM. Der Strahl ist 3° breit, je nach Neigung sieht er das Eis auf Flugfläche oder den Regen darunter
function navi(g, W, H, q, gain, tilt, weg) {
  g.fillStyle = '#05080f'; g.fillRect(0, 0, W, H); const R = 100 * IC.NM, cx = W / 2, cy = H - 34, px = (H - 74) / R, st = 3700, NB = 64, B = 1.5;
  for (let b = 0; b < NB; b++) { const a = (b / (NB - 1) - 0.5) * B, h = q.hd + a, cs = Math.cos(h), sn = Math.sin(h), da = B / NB; for (let r = st; r < R; r += st) { const d = IC.beam(q.x, q.y, q.z, h, r, tilt, gain), c = IC.COL(d > 8 ? d + unruh(q.x + cs * r, q.z + sn * r) * 0.8 : d); if (!c) continue; g.strokeStyle = c; g.lineWidth = st * px + 1; g.beginPath(); g.arc(cx, cy, r * px, -Math.PI / 2 + a - da * 0.55, -Math.PI / 2 + a + da * 0.55); g.stroke(); } }
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.5; g.fillStyle = '#dfe7f2'; g.font = '600 18px Inter,sans-serif'; g.textAlign = 'left'; for (const n of [20, 40, 60, 80]) { g.setLineDash(n === 20 ? [] : [5, 6]); g.beginPath(); g.arc(cx, cy, n * IC.NM * px, -Math.PI / 2 - 0.78, -Math.PI / 2 + 0.78); g.stroke(); g.fillText(n, cx + Math.sin(0.79) * n * IC.NM * px + 3, cy - Math.cos(0.79) * n * IC.NM * px + 6); } g.setLineDash([]);
  if (weg) { g.strokeStyle = '#ff63d8'; g.lineWidth = 3; g.beginPath(); let k = 0; for (let i = 0; i <= 90; i++) { const p = IC.fly(S.rt, S.p / 100 + i / 90 * (1 - S.p / 100)), dx = p.x - q.x, dz = p.z - q.z, f = dx * Math.cos(q.hd) + dz * Math.sin(q.hd), l = -dx * Math.sin(q.hd) + dz * Math.cos(q.hd); if (Math.hypot(f, l) > R * 0.98) break; g[k++ ? 'lineTo' : 'moveTo'](cx + l * px, cy - f * px); } g.setLineDash([9, 6]); g.stroke(); g.setLineDash([]); }
  g.strokeStyle = '#ffe14a'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx, cy - 16); g.lineTo(cx, cy + 16); g.moveTo(cx - 15, cy); g.lineTo(cx + 15, cy); g.moveTo(cx - 7, cy + 12); g.lineTo(cx + 7, cy + 12); g.stroke(); g.fillStyle = '#7fe3ff'; g.font = '700 18px Inter,sans-serif'; g.textAlign = 'left'; g.fillText('WX 100 NM', 12, 26); g.fillText('TILT ' + (tilt ? '−' + Math.abs(tilt).toFixed(0) + '°' : '0°'), 12, 49); g.fillStyle = gain ? '#ffc233' : '#7fe3ff'; g.textAlign = 'right'; g.fillText(gain ? 'GAIN MAX' : 'GAIN CAL', W - 12, 26);
}
// Längs des Schnitts: Eis und Echo auf Flugfläche, Echo darunter
function streifen(g, W, H) {
  const mu = CSSV('--ar-muted'), bo = CSSV('--ar-border'), tx = CSSV('--ar-text'), x0 = -140, x1 = 200, X = x => 8 + (x - x0) / (x1 - x0) * (W - 16), y = ALT(); g.textAlign = 'left';
  const kopf = (t, u, y0) => { g.fillStyle = tx; g.font = '700 18px Inter,sans-serif'; g.fillText(t, 8, y0); g.fillStyle = mu; g.font = '500 16px Inter,sans-serif'; g.textAlign = 'right'; g.fillText(u, W - 8, y0); g.textAlign = 'left'; };
  kopf('Ice at FL ' + S.fl, 'top of box 4 g/m³', 20); g.fillStyle = bo; g.fillRect(8, 28, W - 16, 84); for (let i = 0; i < W - 16; i += 2) { const x = x0 + i / (W - 16) * (x1 - x0), w = IC.iwc(x * 1000, y, 0); g.fillStyle = iceCol(w) || 'transparent'; const h = w / 4 * 84; g.fillRect(8 + i, 112 - h, 2, h); }
  [['Radar echo at FL ' + S.fl, y, 140], ['Radar echo below, FL 100', 3048, 212]].forEach(([t, h, y0]) => { kopf(t, '', y0); g.fillStyle = '#0a0f18'; g.fillRect(8, y0 + 8, W - 16, 34); for (let i = 0; i < W - 16; i += 2) { const c = IC.COL(IC.dbz((x0 + i / (W - 16) * (x1 - x0)) * 1000, h, 0)); if (c) { g.fillStyle = c; g.fillRect(8 + i, y0 + 8, 2, 34); } } });
  g.strokeStyle = '#d6246e'; g.lineWidth = 3; g.beginPath(); g.moveTo(X(S.x), 28); g.lineTo(X(S.x), 256); g.stroke(); g.fillStyle = mu; g.font = '500 15px Inter,sans-serif'; g.fillText('upwind', 8, H - 8); g.textAlign = 'right'; g.fillText('downwind', W - 8, H - 8);
}
const achse = (g, W, H, X) => { g.fillStyle = CSSV('--ar-muted'); g.font = '500 15px Inter,sans-serif'; g.textAlign = 'center'; for (const m of [0, 3, 6, 9, 12]) g.fillText(m + (m === 12 ? ' min' : ''), Math.min(X(m), W - 30), H - 6); };
// Triebwerk über die Zeit
function spur(g, W, H) {
  const bo = CSSV('--ar-border'), tx = CSSV('--ar-text'), mu = CSSV('--ar-muted'), X = t => 10 + t / IC.END * (W - 20), o = { kind: S.kind, lev: S.lev, pwr: S.pwr }, hh = (H - 26) / 3; g.lineJoin = 'round'; const h0 = IC.enc(0, o);
  [['N1', '%', 0, 125, '#1d6fe0', e => e.n1], ['EGT', '°C', 100, 1150, '#e8590c', e => e.egt], ['Vibration', '', 0, 6, '#7c3aed', e => e.vib]].forEach((r, i) => { const y0 = 6 + i * hh, Y = v => y0 + hh - 14 - clamp((v - r[2]) / (r[3] - r[2]), 0, 1) * (hh - 24); g.strokeStyle = bo; g.lineWidth = 1.5; g.strokeRect(10, y0, W - 20, hh - 8); g.setLineDash([4, 6]); g.strokeStyle = mu; g.globalAlpha = 0.5; g.beginPath(); g.moveTo(10, Y(r[5](h0))); g.lineTo(W - 10, Y(r[5](h0))); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; for (const [t1, a] of [[IC.END, 0.25], [S.t, 1]]) { g.globalAlpha = a; g.strokeStyle = r[4]; g.lineWidth = 4; g.beginPath(); for (let t = 0; t <= t1 + 0.001; t += 0.03) g[t ? 'lineTo' : 'moveTo'](X(t), Y(r[5](IC.enc(t, o)))); g.stroke(); } g.globalAlpha = 1; g.fillStyle = r[4]; g.font = '700 18px Inter,sans-serif'; g.textAlign = 'left'; g.fillText(r[0], 18, y0 + 21); });
  g.strokeStyle = tx; g.lineWidth = 2.5; g.beginPath(); g.moveTo(X(S.t), 4); g.lineTo(X(S.t), H - 28); g.stroke(); achse(g, W, H, X);
}
// Temperatur über die Zeit: angezeigt und wahr
function tatSpur(g, W, H) {
  const bo = CSSV('--ar-border'), tx = CSSV('--ar-text'), mu = CSSV('--ar-muted'), X = t => 48 + t / IC.END * (W - 58), Y = v => 14 + (6 - v) / 26 * (H - 48), P = t => IC.probe(t, SIGY, MACH, S.lev); g.textAlign = 'right'; g.font = '500 15px Inter,sans-serif'; for (const v of [0, -10, -20]) { g.strokeStyle = bo; g.lineWidth = v ? 1.5 : 2.5; g.beginPath(); g.moveTo(48, Y(v)); g.lineTo(W - 10, Y(v)); g.stroke(); g.fillStyle = mu; g.fillText((v ? '−' : '') + Math.abs(v) + '°', 42, Y(v) + 5); }
  g.fillStyle = 'rgba(70,150,240,.14)'; g.fillRect(X(1.2), 14, X(9) - X(1.2), H - 48); g.lineWidth = 3; g.setLineDash([8, 6]); g.strokeStyle = '#1d6fe0'; g.beginPath(); g.moveTo(X(0), Y(P(0).real)); g.lineTo(X(12), Y(P(0).real)); g.stroke(); g.setLineDash([]); for (const [e, a] of [[IC.END, 0.25], [S.t, 1]]) { g.globalAlpha = a; g.strokeStyle = '#d6246e'; g.lineWidth = 4.5; g.beginPath(); for (let t = 0; t <= e + 0.001; t += 0.04) g[t ? 'lineTo' : 'moveTo'](X(t), Y(P(t).show)); g.stroke(); } g.globalAlpha = 1;
  g.font = '700 17px Inter,sans-serif'; g.textAlign = 'left'; g.fillStyle = '#1d6fe0'; g.fillText('real TAT', X(4.2), Y(P(0).real) + 22); g.fillStyle = '#d6246e'; g.fillText('indicated TAT', X(4.2), Y(0) + 24); g.fillStyle = mu; g.font = '500 15px Inter,sans-serif'; g.fillText('in the ice cloud', X(1.35), H - 40); g.strokeStyle = tx; g.lineWidth = 2.5; g.beginPath(); g.moveTo(X(S.t), 10); g.lineTo(X(S.t), H - 30); g.stroke(); achse(g, W, H, X);
}
