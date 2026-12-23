// Reiter Flight: der Schnitt durch die Luft entlang der Strecke. Dieselbe Zeichnung steht als Wand auf dem Globus, klein in der Bildecke und gross im Menü.
const KTOP = 17.5, OZR = [[1.45, 246, 247, 240], [1.8, 206, 232, 214], [2.1, 120, 200, 196], [2.45, 44, 140, 190], [2.8, 36, 74, 160], [3.3, 40, 26, 104]], RHR = [[0, 172, 116, 62], [0.12, 214, 170, 112], [0.35, 238, 230, 208], [0.7, 150, 206, 220], [1, 48, 128, 200], [1.2, 30, 88, 170]];
const FLD = { T: ['Temperature', (r, u, p) => rampC(RAMPA, TP.cell('T', r, u, p) - 273.15)], w: ['Wind', (r, u, p) => rampC(RAMPU, Math.hypot(TP.cell('ul', r, u, p), TP.cell('uq', r, u, p)) * TP.KTS)], o3: ['Ozone', (r, u, p) => rampC(OZR, TP.cell('o3', r, u, p))], rh: ['Humidity', (r, u, p) => rampC(RHR, TP.cell('rh', r, u, p))] };
// Farbfeld und Linien eines Schnitts, einmal je Strecke und Feld gerechnet: Bild 240 × 105, Höhen 0 … 17.5 km
const CUTC = {};
function cutBase(k, f) {
  const key = k + f; if (CUTC[key]) return CUTC[key]; const r = TP.rIdx(k), nx = 240, ny = 105, c = document.createElement('canvas'); c.width = nx; c.height = ny; const g = c.getContext('2d'), im = g.createImageData(nx, ny), L = TP.WX.strecken.lv, nl = L.length;
  for (let i = 0; i < nx; i++) { const u = (i + 0.5) / nx, H = L.map(p => TP.cell('H', r, u, p)); let a = 0; for (let j = 0; j < ny; j++) { const h = (1 - (j + 0.5) / ny) * KTOP; while (a < nl - 2 && H[a + 1] > h) a++; const v = clamp((h - H[a]) / (H[a + 1] - H[a]), 0, 1), p = L[a] * Math.pow(L[a + 1] / L[a], v), col = FLD[f][1](r, u, p), o = (j * nx + i) * 4; im.data[o] = col[0]; im.data[o + 1] = col[1]; im.data[o + 2] = col[2]; im.data[o + 3] = 255; } }
  g.putImageData(im, 0, 0); return CUTC[key] = { c, r };
}
// Linien v = konstant auf dem Gitter der Daten (Säulen × Flächen) mit wahrer Höhe
const ISOC = {};
function isoCut(k, f, lv) { const key = k + f + lv; if (ISOC[key]) return ISOC[key]; const r = TP.rIdx(k), W = TP.WX.strecken, nl = W.lv.length, NR = TP.NR, o = r * nl * NR, A = W.F[f] && W.F[f].a, H = W.F.H.a, val = (a, i) => (f === 'w' ? Math.hypot(W.F.ul.a[o + a * NR + i], W.F.uq.a[o + a * NR + i]) * TP.KTS : f === 'T' ? A[o + a * NR + i] - 273.15 : A[o + a * NR + i]) - lv, L = [];
  for (let a = 0; a < nl - 1; a++) for (let i = 0; i < NR - 1; i++) { const q = [val(a, i), val(a, i + 1), val(a + 1, i + 1), val(a + 1, i)], P = [], pt = [[a, i], [a, i + 1], [a + 1, i + 1], [a + 1, i]]; for (let e = 0; e < 4; e++) { const b = (e + 1) % 4; if (q[e] > 0 !== q[b] > 0) { const u = q[e] / (q[e] - q[b]), h = ([x, y]) => H[o + x * NR + y]; P.push([(lerp(pt[e][1], pt[b][1], u)) / (NR - 1), lerp(h(pt[e]), h(pt[b]), u)]); } } for (let e = 0; e + 1 < P.length; e += 2) L.push([P[e], P[e + 1]]); } return ISOC[key] = L; }
// o: axes, fs, dot (Bruchteil des Weges), glass
function drawCut(cvs, k, f, o) {
  const W = cvs.width, H = cvs.height, g = cvs.getContext('2d'), fs = o.fs || 20, L = o.axes ? fs * 2.7 : 0, B = o.axes ? fs * 1.8 : 0, hi = KTOP, X = u => L + u * (W - L), Y = h => (1 - h / hi) * (H - B), b = cutBase(k, f), r = b.r; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(b.c, L, 0, W - L, H - B);
  g.save(); g.beginPath(); g.rect(L, 0, W - L, H - B); g.clip(); const lw = Math.max(1.2, fs * 0.085), seg = (S2, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); for (const [p, q] of S2) { g.moveTo(X(p[0]), Y(p[1])); g.lineTo(X(q[0]), Y(q[1])); } g.stroke(); };
  if (f === 'T') for (const v of [-70, -60, -50, -40, -30, -20, -10, 0, 10, 20]) seg(isoCut(k, 'T', v), 'rgba(14,27,44,.42)', lw); else if (f === 'w') for (const v of [40, 60, 80, 100, 120, 140]) seg(isoCut(k, 'w', v), 'rgba(14,27,44,.45)', v === 60 ? lw * 1.8 : lw);
  const pv = isoCut(k, 'pv', 2).filter(s => s[0][1] > 3); seg(pv, 'rgba(255,255,255,.92)', lw * 5.4); seg(pv, '#7c3aed', lw * 3); if (k === 'add') { const z = TP.tropR(r).z, P = []; for (let i = 1; i < 60; i++) P.push([[(i - 1) / 160, z[i - 1]], [i / 160, z[i]]]); seg(P, 'rgba(255,255,255,.92)', lw * 5.4); seg(P, '#7c3aed', lw * 3); }
  const RP = RN.P.filter((a, i) => i % 2 === 0).map(a => [X(a.u), Y(a.h)]), way = (c, w, d) => { g.setLineDash(d || []); g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); RP.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); g.setLineDash([]); }; if (o.way !== false) { way('rgba(255,255,255,.95)', lw * 4.4); way('#0b2350', lw * 2); }
  if (o.nums) { const lab = (t, x, y) => { g.font = `700 ${fs}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = fs * 0.28; g.strokeStyle = 'rgba(255,255,255,.88)'; g.strokeText(t, x, y); g.fillStyle = '#0e1b2c'; g.fillText(t, x, y); }; const done = [];
    for (const v of f === 'T' ? [-60, -50, -40, -20, 0] : f === 'w' ? [60, 100, 140] : []) { const s = isoCut(k, f, v).filter(q => q[0][0] > 0.08 && q[0][0] < 0.95 && q[0][1] < KTOP - 0.8 && q[0][1] > 0.7).sort((a, b) => Math.abs(a[0][0] - 0.72) - Math.abs(b[0][0] - 0.72)).find(q => !done.some(d => Math.hypot(X(q[0][0]) - d[0], (Y(q[0][1]) - d[1]) * 1.6) < fs * 3)); if (s) { done.push([X(s[0][0]), Y(s[0][1])]); lab((v < 0 ? '−' : '') + Math.abs(v) + (f === 'T' ? '°' : ''), X(s[0][0]), Y(s[0][1])); } } }
  if (o.dot !== undefined) { const a = TP.flyAt(r, o.dot, S.fl), x = X(o.dot), y = Y(a.h); g.strokeStyle = 'rgba(14,27,44,.55)'; g.lineWidth = lw; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H - B); g.stroke(); g.fillStyle = '#ff2f86'; g.strokeStyle = '#fff'; g.lineWidth = lw * 2; g.beginPath(); g.arc(x, y, fs * 0.5, 0, TAU); g.fill(); g.stroke(); }
  g.restore(); if (o.axes) { const m = css('--ar-muted'); g.fillStyle = m; g.font = `600 ${fs * 0.86}px ${FONT}`; g.textBaseline = 'middle'; g.textAlign = 'right'; for (const v of [100, 200, 300, 400, 500]) g.fillText(v, L - fs * 0.35, Y(v / TP.FTM / 10)); g.textBaseline = 'alphabetic'; const R = TP.WX.strecken.r[r]; g.textAlign = 'left'; g.fillText(AIRP[R.a], L, H - B * 0.25); g.textAlign = 'right'; g.fillText(AIRP[R.b], W - 2, H - B * 0.25); }
}
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim(), AIRP = { FRA: 'Frankfurt', ADD: 'Addis Ababa', DUB: 'Dublin', WAW: 'Warsaw', ZRH: 'Zurich', KEF: 'Reykjavik' };

/* ---------- Die Wand auf dem Globus ---------- */
const WC = canvasTex(1536, 640), WAND = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ map: WC.t, side: T.DoubleSide })); WAND.frustumCulled = false; gG.add(WAND); let wandKey = '', wandR = '';
const gcP = (k, u, h) => { const r = TP.WX.strecken.r[TP.rIdx(k)]; return P3(...TP.gcAt(r.A, r.B, u), h); };
function drawWall() {
  if (wandR !== S.route) { wandR = S.route; const n = 120, P = [], U = [], I = []; for (let i = 0; i <= n; i++) { for (const [h, v] of [[0.05, 0], [KTOP, 1]]) { const p = gcP(S.route, i / n, h); P.push(p.x, p.y, p.z); U.push(i / n, v); } if (i < n) { const o = i * 2; I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } } WAND.geometry.dispose(); WAND.geometry = new T.BufferGeometry(); WAND.geometry.setAttribute('position', new T.Float32BufferAttribute(P, 3)); WAND.geometry.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); WAND.geometry.setIndex(I); }
  const k = [S.route, S.fld, S.fl].join(); if (k !== wandKey) { wandKey = k; drawCut(WC.c, S.route, S.fld, { fs: 26, nums: true }); WC.t.needsUpdate = true; }
}
const RAHM = tubes(2); gG.add(RAHM); RAHM.renderOrder = 7; let rahmK = '';
function frameWall() { if (rahmK === S.route) return; rahmK = S.route; const n = 60, top = [], bot = []; for (let i = 0; i <= n; i++) { top.push(gcP(S.route, i / n, KTOP)); bot.push(gcP(S.route, i / n, 0.1)); } tubeGeo([{ p: top, c: '#ffffff', a: 0.8 }, { p: bot, c: '#ffffff', a: 0.8 }, { p: [bot[0], top[0]], c: '#ffffff', a: 0.8 }, { p: [bot[n], top[n]], c: '#ffffff', a: 0.8 }], RAHM.geometry); }
// Das Flugzeug auf der Wand: der echte A321neo, stark vergrössert
const gPL = new T.Group(); gG.add(gPL); let gPlane = null;
function wallPlane() { const P = plane('a321'); if (P.g.parent !== gPL) gPL.add(P.g); P.g.visible = true; P.g.position.set(0, 0, 0); P.g.rotation.set(0, 0, 0); P.g.scale.setScalar(5.2 / P.len); return P; }
const _bx = new T.Matrix4();
function placeWall(dt, now) {
  drawWall(); frameWall(); const u = uF(), a = fNow(), p = gcP(S.route, u, a.h), q = gcP(S.route, Math.min(1, u + 0.004), TP.flyAt(RN.r, Math.min(1, u + 0.004), S.fl).h), r0 = gcP(S.route, Math.max(0, u - 0.004), a.h), up = p.clone().normalize(), x = (u > 0.99 ? p.clone().sub(r0) : q.sub(p)); { const v = x.dot(up), h = Math.sqrt(Math.max(1e-12, x.dot(x) - v * v)); x.addScaledVector(up, clamp(v, -0.3 * h, 0.3 * h) - v); } x.normalize(); const z = V(0, 0, 0).crossVectors(x, up).normalize(), y = V(0, 0, 0).crossVectors(z, x);
  const P = wallPlane(); gPL.position.copy(p).addScaledVector(z, side() * 1.6); gPL.quaternion.setFromRotationMatrix(_bx.makeBasis(x, y, z)); planeLife(P, S.play ? dt : 0, now);
}
const side = () => 1;                                                                                          // die Kamera steht auf der Seite +z der gedrehten Kugel
