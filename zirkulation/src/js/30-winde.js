// Wind und Druck: Stromlinien am Boden und auf 200 hPa, Isobaren, H und L, ITCZ, Strahlströme.
const WCOL = { trade: '#ffb347', mons: '#ff5fa2', west: '#5fe08a', pole: '#7cc4ff', one: '#ffb347', up: '#e9f0ff' };
const ideal = () => S.src === 'text' && (S.mode === 'cells' || S.mode === 'winds');
const windAt = (lon, lat) => {
  if (ideal()) return GC.idealWind(lat, S.m, S.spin); const u = GC.bil(WF.u, lon, lat), v = GC.bil(WF.v, lon, lat), a = Math.abs(lat), z = GC.itcz(lon, S.m);
  const cross = (lat > 1 && lat < z + 2 && v > 0) || (lat < -1 && lat > z - 2 && v < 0); return { u, v, kind: cross && u > 0.5 ? 'mons' : a > 58 && u < 0.5 ? 'pole' : u > 0.3 && a > 24 ? 'west' : 'trade' };
};
const WF = { u: null, v: null };
// Startpunkte gleichmässig über die Kugel
const SEEDS = (() => { const n = COARSE ? 620 : 1050, L = []; for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + 0.5) / n, a = i * 2.399963; L.push([((a / DEG) % 360) - 180, Math.asin(y) / DEG]); } return L; })();
const WIND = flowTubes(2.6, 0.55), WUP = flowTubes(2.8, 0.8), ISO = tubes(1.5), ITZ = tubes(5), JJ = tubes(3); [WIND, WUP, ISO, ITZ, JJ].forEach((m, i) => { m.renderOrder = [8, 14, 6, 9, 9][i]; scene.add(m); });
WIND.material.uniforms.uB.value = 0.4; WUP.material.uniforms.uB.value = 0.35;
function trace(lon, lat, f, n, dt, km) {
  const P = [P3(lon, lat, km)]; let sp = 0; for (let i = 0; i < n; i++) { const w = f(lon, lat), s = Math.hypot(w.u, w.v); sp += s; if (s < 0.25) break; const c = Math.max(0.12, Math.cos(lat * DEG)); lon += w.u * dt / c; lat += w.v * dt; if (Math.abs(lat) > 86) break; P.push(P3(lon, lat, km)); } return { P, sp: sp / n };
}
let wKey = '', uKey = '', iKey = '', zKey = '';
function updWind() {
  const on = S.wind && S.mode !== 'clim' && !(S.mode === 'fly'); WIND.visible = on;
  if (on) { const key = [ideal(), S.spin, S.m.toFixed(2)].join(); if (key !== wKey) { wKey = key; WF.u = GC.field('u', S.m); WF.v = GC.field('v', S.m); const L = [], z = ideal() ? 0.17 : 0.2;
    for (const [lo, la] of SEEDS) { if (Math.abs(la) > 84) continue; const w = windAt(lo, la), s = Math.hypot(w.u, w.v); if (s < 0.9) continue; const t = trace(lo, la, windAt, 9, z, 0.9); if (t.P.length < 4) continue; L.push({ p: t.P, c: WCOL[w.kind], a: 0.05, a1: clamp(0.35 + s / 9, 0.45, 1), al: t.P.map((_, i) => i / t.P.length * 0.9 + (lo * 0.7 + 200) % 1) }); }
    WIND.geometry = tubeGeo(L, WIND.geometry); } }
  // oben: ERA5 200 hPa
  const up = S.up && S.mode !== 'clim'; WUP.visible = up; if (up) { const key = S.m.toFixed(2); if (key !== uKey) { uKey = key; const U = GC.field('u2', S.m), Q = GC.field('v2', S.m), f = (lo, la) => ({ u: GC.bil(U, lo, la), v: GC.bil(Q, lo, la) }), L = [];
    SEEDS.forEach(([lo, la], i) => { if (i % 2) return; const w = f(lo, la), s = Math.hypot(w.u, w.v); if (s < 4) return; const t = trace(lo, la, f, 9, 0.075, 12.4); if (t.P.length < 4) return; L.push({ p: t.P, c: s > 31 ? '#ff6b5e' : s > 20 ? '#ffd166' : w.u < 0 ? '#8fd3ff' : '#f1f6ff', a: 0.03, a1: clamp(0.25 + s / 36, 0.3, 1), al: t.P.map((_, k) => k / t.P.length * 0.9 + (lo * 0.7 + 200) % 1) }); });
    WUP.geometry = tubeGeo(L, WUP.geometry); } }
  updIso(); updItcz(); updJets(); updHL();
}

/* ---------- Isobaren: Linien gleichen Drucks alle 4 hPa ---------- */
function contours(F, lv, W, H, f) {   // Linienzüge einer Höhe aus einem Gitter W × H; f(x, y) → Punkt im Bild; x läuft rund, wenn f es zulässt
  const segs = new Map(), key = (a, b) => a * 4 + b, out = [], ptOf = {}; const add = (a, b) => { (segs.get(a) || segs.set(a, []).get(a)).push(b); (segs.get(b) || segs.set(b, []).get(b)).push(a); };
  const pt = (id, x, y) => { if (!ptOf[id]) ptOf[id] = [x, y]; return id; }, val = (i, j) => F[j * W + i % W];
  for (let j = 0; j < H - 1; j++) for (let i = 0; i < W - (f.wrap ? 0 : 1); i++) {
    const a = val(i, j) - lv, b = val(i + 1, j) - lv, c = val(i + 1, j + 1) - lv, d = val(i, j + 1) - lv, e = [], w = f.wrap ? i % W : i, n = f.wrap ? (i + 1) % W : i + 1;
    if (a > 0 !== b > 0) e.push(pt(key(j * W + w, 0), i + a / (a - b), j)); if (b > 0 !== c > 0) e.push(pt(key(j * W + n, 1), i + 1, j + b / (b - c))); if (d > 0 !== c > 0) e.push(pt(key((j + 1) * W + w, 0), i + d / (d - c), j + 1)); if (a > 0 !== d > 0) e.push(pt(key(j * W + w, 1), i, j + a / (a - d)));
    if (e.length === 2) add(e[0], e[1]); else if (e.length === 4) { add(e[0], e[1]); add(e[2], e[3]); }
  }
  const seen = new Set(), walk = s => { const L = [s]; seen.add(s); let c = s; for (;;) { const n = segs.get(c).find(q => !seen.has(q)); if (n === undefined) { if (L.length > 2 && segs.get(c).includes(s)) L.closed = true; return L; } seen.add(n); L.push(n); c = n; } };
  for (const [k, v] of segs) if (v.length === 1 && !seen.has(k)) out.push(walk(k)); for (const k of segs.keys()) if (!seen.has(k)) out.push(walk(k));
  return out.filter(l => l.length > 3).map(l => { const r = l.map(k => ptOf[k]); r.closed = l.closed; return r; });
}
// Gitter 1°, mit kubischen B-Splines geglättet; südlich von 72°S keine Isobaren (auf dem Eisschild ist der Druck auf Meereshöhe nur gerechnet)
const bsp = u => [(1 - u) ** 3 / 6, (3 * u ** 3 - 6 * u * u + 4) / 6, (-3 * u ** 3 + 3 * u * u + 3 * u + 1) / 6, u ** 3 / 6];
function fine(F) { const W = 360, H = 163, o = new Float32Array(W * H); for (let j = 0; j < H; j++) { const y = (j + 18) / 3, y0 = Math.floor(y), b = bsp(y - y0); for (let i = 0; i < W; i++) { const x0 = Math.floor(i / 3), a = bsp(i / 3 - x0); let s = 0; for (let n = 0; n < 4; n++) { const r = clamp(y0 + n - 1, 0, 60) * 120; for (let m = 0; m < 4; m++) s += b[n] * a[m] * F[r + (x0 + m + 119) % 120]; } o[j * W + i] = s; } } return o; }
function updIso() {
  const on = S.iso && !ideal() && S.mode === 'winds'; ISO.visible = on; if (!on) return; const key = S.m.toFixed(2) + !!zoneD; if (key === iKey) return; iKey = key;
  const F = fine(GC.field('slp', S.m)), L = [], g = Object.assign((x, y) => P3(-180 + x, -72 + y, 0.5), { wrap: true });
  for (let p = 972; p <= 1044; p += 4) for (const l of contours(F, p, 360, 163, g)) { // über der Antarktis und an ihrem Rand unterbrechen: dort ist der reduzierte Druck kein Wetter
    let r = [], cut = false; const add = (q, c) => { if (q.length > 24) L.push({ p: q.map(o => g(o[0], o[1])), c: '#ffffff', a: p % 20 === 0 ? 0.95 : 0.55, closed: c }); };
    for (const q of l) { const la = q[1] - 72, lo = q[0] - 180; if (la < -58 && [-3, 0, 3].some(d => zoneAt(lo + d * 2, la) || zoneAt(lo, la + d))) { cut = true; add(r, false); r = []; } else r.push(q); } add(r, l.closed && !cut); }
  ISO.geometry = tubeGeo(L, ISO.geometry);
}

/* ---------- ITCZ ---------- */
const ring = (f, km, n) => [...Array(n || 180)].map((_, i) => { const lo = -180 + i * 360 / (n || 180); return P3(lo, f(lo), km); });
function updItcz() {
  ITZ.visible = S.itcz && S.mode !== 'clim'; JJ.visible = S.jj && S.mode !== 'clim'; const b = GC.belts(S.m), f = ideal() ? () => b.itcz : lo => GC.itcz(lo, S.m), key = [ideal(), S.m.toFixed(2)].join(); if (key === zKey) return; zKey = key;
  ITZ.geometry = tubeGeo([{ p: ring(f, 1.3), c: '#ff4d3d', a: 0.95, closed: true }], ITZ.geometry);
  if (!JJ.userData.ok) { JJ.userData.ok = true; JJ.geometry = tubeGeo([{ p: ring(lo => GC.itcz(lo, 0.5), 1), c: '#58b4ff', closed: true, dash: 120 }, { p: ring(lo => GC.itcz(lo, 6.5), 1), c: '#ffc94d', closed: true, dash: 120 }], JJ.geometry); }
}

/* ---------- Strahlströme: Hülle auf 12 km, gefärbt nach der Geschwindigkeit auf 200 hPa ---------- */
const jetC = canvasTex(480, 240), jetI = jetC.g.createImageData(480, 240); jetC.t.wrapS = T.RepeatWrapping; jetC.t.generateMipmaps = false; jetC.t.minFilter = T.LinearFilter;
const JET = new T.Mesh(new T.SphereGeometry(RE + 12, 128, 64), new T.MeshBasicMaterial({ map: jetC.t, transparent: true, depthWrite: false })); JET.renderOrder = 13; scene.add(JET);
let jKey = '';
const wav = lo => 3.2 * Math.sin(lo * DEG * 5) + 1.8 * Math.sin(lo * DEG * 3 + 1);
const jetK = (lon, lat, U, W) => { if (U) return Math.hypot(GC.bil(U, lon, lat), GC.bil(W, lon, lat)) * GC.KTS; const b = GC.belts(S.m), g = (c, w, k) => k * Math.exp(-Math.pow((lat - c) / w, 2)), w = wav(lon); return Math.max(g(b.hiN, 4.2, 100 - 28 * b.s), g(b.hiS, 4.2, 100 + 28 * b.s), g(b.pfN - 2 + w, 3.6, 95 - 22 * b.s), g(b.pfS + 2 - w * 0.7, 3.8, 100)); };
function updJets() {
  JET.visible = S.jets && S.mode !== 'clim' && (S.spin || !ideal()); if (!JET.visible) return; JET.material.opacity = S.mode === 'fly' && S.view !== 'all' ? 0.38 : 1; const id = ideal(), key = [id, S.m.toFixed(2)].join(); if (key === jKey) return; jKey = key; const U = id ? null : GC.field('u2', S.m), W = id ? null : GC.field('v2', S.m), D = jetI.data;
  for (let y = 0; y < 240; y++) for (let x = 0; x < 480; x++) { const k = jetK(-180 + (x + 0.5) * 0.75, 90 - (y + 0.5) * 0.75, U, W), o = (y * 480 + x) * 4, a = smooth(k, 42, 62), h = smooth(k, 62, 96), q = smooth(k, 100, 135); D[o] = 255; D[o + 1] = 226 - 130 * h - 60 * q; D[o + 2] = 110 - 60 * h + 60 * q; D[o + 3] = 215 * a; }
  jetC.g.putImageData(jetI, 0, 0); jetC.t.needsUpdate = true;
}

/* ---------- H und L ---------- */
const HL = GC.centres(0.5).map(c => { const t = canvasTex(96, 96), g = t.g; g.beginPath(); g.arc(48, 48, 44, 0, TAU); g.fillStyle = c.hi ? '#e8590c' : '#1d56d6'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = '#fff'; g.font = '800 60px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(c.hi ? 'H' : 'L', 48, 52);
  const s = new T.Sprite(new T.SpriteMaterial({ map: t.t, transparent: true, depthTest: false, sizeAttenuation: false })); s.renderOrder = 16; s.visible = false; scene.add(s); return { s, c }; });
let hKey = '';
function updHL() { const on = S.mode === 'winds' && !ideal() && (S.iso || S.col === 'slp'); const key = on + S.m.toFixed(2); if (key === hKey) return; hKey = key; GC.centres(S.m).forEach((c, i) => { HL[i].c = c; HL[i].on = on && c.on; HL[i].s.position.copy(P3(c.lon, c.lat, 2)); }); }
function placeHL() { const k = (phone() ? 21 : 27) * 2 * Math.tan(camera.fov * DEG / 2) / Math.max(1, stage.clientHeight); for (const h of HL) { h.s.visible = !!h.on && front(h.s.position); h.s.scale.set(k, k, 1); } }
