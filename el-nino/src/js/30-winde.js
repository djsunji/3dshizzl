// Wind und Druck auf dem Globus: Stromlinien am Boden, Isobaren, H und L, Strahlstrom, Zugbahn der Tiefs. Linien aus zirkulation/src/js/30-winde.js.
// Startpunkte gleichmässig über die Kugel
const SEEDS = (() => { const n = COARSE ? 620 : 1050, L = []; for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + 0.5) / n, a = i * 2.399963; L.push([((a / DEG) % 360) - 180, Math.asin(y) / DEG]); } return L; })();
const WIND = flowTubes(2.6, 0.55), ISO = tubes(1.6), TRK = flowTubes(9, 0.5); [WIND, ISO, TRK].forEach((m, i) => { m.renderOrder = [8, 6, 15][i]; GLOBE.add(m); }); WIND.material.uniforms.uB.value = 0.4; TRK.material.uniforms.uB.value = 0.5;
function trace(lon, lat, f, n, dt, km) {
  const P = [P3(lon, lat, km)]; let sp = 0; for (let i = 0; i < n; i++) { const w = f(lon, lat), s = Math.hypot(w.u, w.v); sp += s; if (s < 0.25) break; const c = Math.max(0.12, Math.cos(lat * DEG)); lon += w.u * dt / c; lat += w.v * dt; if (Math.abs(lat) > 86) break; P.push(P3(lon, lat, km)); } return { P, sp: sp / n };
}
const pk = () => [now().src, S.p.toFixed(2), S.s].join();
let wKey = '', iKey = '', jKey = '', hKey = '', tKey = '';
function updWind() {
  WIND.visible = S.wind && !inBox() && !isF(); if (WIND.visible && pk() !== wKey) { wKey = pk(); const o = now(), U = NK.map('u', o), W = NK.map('v', o), f = (lo, la) => ({ u: NK.bil(U, lo, la), v: NK.bil(W, lo, la) }), L = [];
    for (const [lo, la] of SEEDS) { if (Math.abs(la) > 80) continue; const w = f(lo, la), s = Math.hypot(w.u, w.v); if (s < 0.9) continue; const t = trace(lo, la, f, 9, 0.2, 0.9); if (t.P.length < 4) continue; L.push({ p: t.P, c: w.u > 0 ? '#c9f7d6' : '#fff0c9', a: 0.04, a1: clamp(0.3 + s / 10, 0.4, 0.95), al: t.P.map((_, i) => i / t.P.length * 0.9 + (lo * 0.7 + 200) % 1) }); }
    WIND.geometry = tubeGeo(L, WIND.geometry); }
  updIso(); updJets(); updHL(); updTrack();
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
  ISO.visible = S.iso && !inBox() && !isF(); if (!ISO.visible || pk() === iKey) return; iKey = pk(); const F = fine(NK.map('slp', now())), L = [], g = Object.assign((x, y) => P3(-180 + x, -72 + y, 0.5), { wrap: true });
  for (let p = 972; p <= 1044; p += 4) for (const l of contours(F, p, 360, 163, g)) { let r = [], cut = false; const add = (q, c) => { if (q.length > 20) L.push({ p: q.map(o => g(o[0], o[1])), c: '#ffffff', a: p % 20 === 0 ? 1 : 0.62, closed: c }); };
    for (const q of l) { if (q[1] - 72 < -58) { cut = true; add(r, false); r = []; } else r.push(q); } add(r, l.closed && !cut); }
  ISO.geometry = tubeGeo(L, ISO.geometry);
}

/* ---------- Strahlstrom: Hülle auf 12 km, gefärbt nach dem mittleren Wind auf 200 hPa ---------- */
const jetC = canvasTex(480, 240), jetI = jetC.g.createImageData(480, 240); jetC.t.wrapS = T.RepeatWrapping; jetC.t.generateMipmaps = false; jetC.t.minFilter = T.LinearFilter;
const JET = new T.Mesh(new T.SphereGeometry(RE + 12, 128, 64), new T.MeshBasicMaterial({ map: jetC.t, transparent: true, depthWrite: false })); JET.renderOrder = 13; GLOBE.add(JET);
function updJets() {
  JET.visible = S.jets && !inBox() && !(isF() && S.view !== 'all'); if (!JET.visible) return; JET.material.opacity = isF() ? 0.6 : 0.78; if (pk() === jKey) return; jKey = pk(); const U = NK.map('u2', now()), W = NK.map('v2', now()), D = jetI.data;
  for (let y = 0; y < 240; y++) for (let x = 0; x < 480; x++) { const lo = -180 + (x + 0.5) * 0.75, la = 90 - (y + 0.5) * 0.75, k = Math.hypot(NK.bil(U, lo, la), NK.bil(W, lo, la)) * NK.KTS, o = (y * 480 + x) * 4, a = smooth(k, 44, 62), h = smooth(k, 60, 90), q = smooth(k, 100, 140); D[o] = 255; D[o + 1] = 226 - 130 * h - 60 * q; D[o + 2] = 110 - 60 * h + 60 * q; D[o + 3] = 200 * a; }
  jetC.g.putImageData(jetI, 0, 0); jetC.t.needsUpdate = true;
}

/* ---------- H und L auf dem Nordatlantik ---------- */
const HL = [1, 0].map(hi => { const t = canvasTex(96, 96), g = t.g; g.beginPath(); g.arc(48, 48, 44, 0, TAU); g.fillStyle = hi ? '#e8590c' : '#1d56d6'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = '#fff'; g.font = '800 60px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(hi ? 'H' : 'L', 48, 52);
  const s = new T.Sprite(new T.SpriteMaterial({ map: t.t, transparent: true, depthTest: false, sizeAttenuation: false })); s.renderOrder = 16; s.visible = false; GLOBE.add(s); return { s, hi, v: 0 }; });
function updHL() { const on = S.mode === 'nao' && S.iso; HL.forEach(h => { h.on = on; }); if (!on || pk() === hKey) return; hKey = pk(); const c = NK.centres(now()); HL.forEach(h => { const q = h.hi ? c.az : c.ic; h.v = q.v; h.s.position.copy(P3(q.lon, q.lat, 2)); }); }
function placeHL() { const k = (phone() ? 21 : 28) * 2 * Math.tan(camera.fov * DEG / 2) / Math.max(1, stage.clientHeight); for (const h of HL) { h.s.visible = !!h.on && front(h.s.position); h.s.scale.set(k, k, 1); } }

/* ---------- Zugbahn der Tiefs (schematisch) ---------- */
const trackAt = (u, p) => { const e = lerp(47, 66, (p + 1) / 2) - (p < 0 ? 5 * -p : 0), lo = lerp(-66, p >= 0 ? 18 : 12, u); return [lo, lerp(40, e, smooth(u, 0, 1)) + 2.4 * Math.sin(u * TAU * 1.2)]; };
const TRH = new T.Mesh(new T.ConeGeometry(2.6, 6.5, 20), new T.MeshBasicMaterial({ color: '#7fd4ff', depthWrite: false, transparent: true })); TRH.renderOrder = 15; GLOBE.add(TRH);
function updTrack() {
  TRK.visible = TRH.visible = S.track && S.mode === 'nao'; if (!TRK.visible || pk() === tKey) return; tKey = pk(); const P = [...Array(41)].map((_, i) => P3(...trackAt(i / 40, S.p), 3));
  TRK.geometry = tubeGeo([{ p: P, c: '#7fd4ff', a: 0.35, a1: 1, al: P.map((_, i) => i / 40 * 4) }], TRK.geometry); TRH.position.copy(P[40]); TRH.quaternion.setFromUnitVectors(V(0, 1, 0), P[40].clone().sub(P[39]).normalize());
}
