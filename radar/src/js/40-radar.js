// Radarrechnung: Funkschatten und Bodenechos des Bodenradars, Erfassung der Flugzeuge, Bild des Bodenradars (PPI),
// Wetterradar (Strahl mit Tilt, Gain, Dämpfung, Bodenechos) mit Navigationsdisplay und Seitenansicht.

/* ---------- Bodenradar: Strahlen rundum ---------- */
const RA = 720, RDR = 0.25, RK = 480; // alle 0.5°, Schritte von 0.25 km bis 120 km
const rayMin = new Float32Array(RA * RK), rayClut = new Float32Array(RA * RK), rayWx = new Float32Array(RA * RK);
function buildRays() {
  for (let a = 0; a < RA; a++) {
    const az = a * 0.5 * DEG, sx = Math.sin(az), sn = Math.cos(az);
    let maxS = -1, tPrev = RAD.g;
    for (let k = 0; k < RK; k++) {
      const d = (k + 1) * RDR, x = RAD.x + sx * d, n = RAD.n + sn * d, t = terrKm(x, n), i = a * RK + k;
      const s = (t - curv(d) - RAD.h) / d;
      rayMin[i] = Math.max(t, RAD.h + maxS * d + curv(d));
      // Bodenecho: der Boden ist zu sehen, wenn er nicht hinter näherem Gelände liegt; Hänge zum Radar hin und die Nähe geben starke Echos
      rayClut[i] = s >= maxS ? clamp(0.18 + 3 * (t - tPrev) / RDR + 0.75 * Math.exp(-d / 7), 0, 1) * (1 - smooth(d, 50, 80)) : 0;
      if (s > maxS) maxS = s;
      tPrev = t;
      // Regen im Fächerstrahl (S-Band, kaum gedämpft): stärkster Wert zwischen der tiefsten sichtbaren Höhe und 6 km darüber
      let z = -99; for (let q = 0; q < 6; q++) z = Math.max(z, dbz(x, n, rayMin[i] + q * 1.1));
      rayWx[i] = z;
    }
  }
}
const rayAt = (x, n) => { const dx = x - RAD.x, dn = n - RAD.n, d = Math.hypot(dx, dn); if (d < RDR) return -1; const a = Math.round(azOf(dx, dn) / 0.5) % RA, k = Math.round(d / RDR) - 1; return k >= RK ? -1 : a * RK + k; };
// Funkschatten-Raster für das Gelände: nötige Höhe über Grund in 100 ft
function buildShadowTex() {
  for (let j = 0; j < SHH; j++) for (let i = 0; i < SHW; i++) {
    const x = X0 + i * (X1 - X0) / (SHW - 1), n = N1 - j * (N1 - N0) / (SHH - 1), r = rayAt(x, n);
    shadData[(j * SHW + i) * 4] = r < 0 ? 0 : clamp(Math.round((rayMin[r] - terrKm(x, n)) / FT / 100), 0, 255); shadData[(j * SHW + i) * 4 + 3] = 255;
  }
  shadTex.needsUpdate = true;
}

/* ---------- Erfassung: wenn die Antenne über ein Flugzeug streicht ---------- */
const cur = {}, paints = {};
TRAFFIC.forEach(a => { paints[a.id] = []; });
let antAz = 0, antPrev = 0;
const rMax = () => C_KM / (2 * S.prf); // grösste eindeutige Entfernung km
const hasXpdr = a => !!a.code;
const sqOf = a => a.id === 'c172' ? S.sq : a.code;
function updTraffic() {
  for (const a of TRAFFIC) {
    const s = stateOf(a, tSim), l = los(RAD.x, RAD.n, RAD.h, s.x, s.n, s.h);
    s.vis = l.ok; s.blk = l.ok ? null : l; s.d = Math.hypot(s.x - RAD.x, s.n - RAD.n); s.az = azOf(s.x - RAD.x, s.n - RAD.n);
    cur[a.id] = s;
  }
}
function passed(p, q, az) { return q >= p ? az > p && az <= q : az > p || az <= q; }
function paint(a, s) {
  const rm = rMax(), psr = S.psr && s.vis, ssr = S.ssr && s.vis && hasXpdr(a);
  const p = { t: tSim, x: s.x, n: s.n, h: s.h, d: s.d, az: s.az, psr, ssr, ghost: psr && s.d > rm, ra: s.d > rm ? s.d % rm : s.d };
  const L = paints[a.id]; L.push(p); if (L.length > 7) L.shift();
  if (S.pulse === a.id && s.vis) radarPulse(a, s, 'psr');
  else if (ssr && S.beams) radarPulse(a, s, 'ssr');
}
function updAntenna() {
  antPrev = antAz; antAz = wrap(tSim / ROT * 360);
  if (antAz === antPrev) return;
  for (const a of TRAFFIC) { const s = cur[a.id]; if (passed(antPrev, antAz, s.az)) paint(a, s); }
}
// Pulse im Bild (stark verlangsamt): Primärradar grün hin, gelb zurück; Sekundärradar blau (1030 MHz) hin, orange (1090 MHz) zurück
const antTop = new T.Vector3();
function radarPulse(a, s, kind) {
  const tp = P3(s.x, s.n, s.h), dur = kind === 'psr' ? 1.3 : 0.7;
  flights.push({ a: antTop.clone(), b: tp, t0: tSim, dur, c: kind === 'psr' ? '#3cff7a' : '#4aa8ff' });
  flights.push({ a: tp, b: antTop.clone(), t0: tSim + dur, dur, c: kind === 'psr' ? '#ffd23c' : '#ff9a2e', small: kind === 'psr' });
  if (kind === 'psr') S.echo = { id: a.id, t: tSim, us: 2 * s.d / C_KM * 1e6, d: s.d };
}

/* ---------- Bild des Bodenradars ---------- */
const PPI_C = { bg: '#04131b', disc: '#071d28', ring: 'rgba(120,200,170,.22)', ringT: 'rgba(150,215,190,.75)', lake: '#0b2f4a', map: 'rgba(170,190,210,.55)', sweep: '120,255,170' };
const cache = {};
function offCanvas(key, W, H, draw) {
  let c = cache[key.split('|')[0]];
  if (c && c.key === key) return c.cv;
  if (!c) c = cache[key.split('|')[0]] = { cv: document.createElement('canvas') };
  c.cv.width = W; c.cv.height = H; c.key = key; draw(c.cv.getContext('2d'), W, H); return c.cv;
}
let landVer = 0;
onLand.push(() => { landVer++; dirty = true; });
function ppiGeom(W) { const R0 = W / 2 - Math.max(6, W * 0.03), k = R0 / (S.ppiR * NM); return { cx: W / 2, cy: W / 2, R0, k, X: x => W / 2 + (x - RAD.x) * k, N: n => W / 2 - (n - RAD.n) * k }; }
// Karte: Seen, Pisten in Zürich, Flugplätze
function ppiMap(W) {
  return offCanvas('map' + W + '|' + S.ppiR + '|' + landVer, W, W, (g) => {
    const G = ppiGeom(W), cs = Math.max(1, ST * G.k + 0.4);
    g.fillStyle = PPI_C.lake;
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) if (LAND[j * NX + i] === 1) g.fillRect(G.X(X0 + i * ST) - cs / 2, G.N(N1 - j * ST) - cs / 2, cs, cs);
    g.strokeStyle = PPI_C.map; g.lineWidth = Math.max(1, W / 320); g.fillStyle = PPI_C.map;
    for (const r of RWY) { g.beginPath(); g.moveTo(G.X(r[0]), G.N(r[1])); g.lineTo(G.X(r[2]), G.N(r[3])); g.stroke(); }
    for (const a of Z.apt) if (a.icao !== 'LSZH') { g.beginPath(); g.arc(G.X(a.x), G.N(a.n), Math.max(1.5, W / 260), 0, 6.283); g.stroke(); }
  });
}
// Rohbild des Primärradars: Bodenechos (Clutter) und Regen; der MTI-Filter nimmt alles weg, was sich nicht bewegt
function ppiRaw(W) {
  return offCanvas('raw' + W + '|' + S.ppiR + '|' + S.mti + '|' + S.prf, W, W, (g) => {
    const G = ppiGeom(W), img = g.createImageData(W, W), D = img.data, rm = rMax();
    for (let py = 0; py < W; py++) for (let px = 0; px < W; px++) {
      const dx = (px - G.cx) / G.k, dn = (G.cy - py) / G.k, d = Math.hypot(dx, dn);
      if (d > S.ppiR * NM || d < RDR) continue;
      const a = Math.round(azOf(dx, dn) / 0.5) % RA, k = Math.min(RK - 1, Math.round(d / RDR) - 1), i = a * RK + k, o = (py * W + px) * 4;
      let cl = S.mti ? 0 : rayClut[i], w = rayWx[i];
      // Echos jenseits der grössten eindeutigen Entfernung erscheinen zu nah (zweite Spur)
      if (d + rm < RK * RDR) { const k2 = Math.min(RK - 1, Math.round((d + rm) / RDR) - 1), i2 = a * RK + k2; if (!S.mti) cl = Math.max(cl, rayClut[i2] * 0.7); w = Math.max(w, rayWx[i2]); }
      const wv = w > 18 ? (w > 40 ? 1 : w > 30 ? 0.7 : 0.42) * (S.mti ? 0.22 : 1) : 0;
      if (cl > 0.05) { D[o] = 150; D[o + 1] = 160; D[o + 2] = 120; D[o + 3] = Math.round(220 * cl); }
      if (wv > 0) { const k2 = wv; D[o] = Math.round(D[o] * (1 - k2) + 70 * k2); D[o + 1] = Math.round(D[o + 1] * (1 - k2) + 140 * k2); D[o + 2] = Math.round(D[o + 2] * (1 - k2) + 235 * k2); D[o + 3] = Math.max(D[o + 3], Math.round(200 * wv)); }
    }
    g.putImageData(img, 0, 0);
  });
}
const SQ_TXT = { 7700: 'EMERGENCY', 7600: 'RADIO FAILURE', 7500: 'HIJACK' };
function drawPPI(c, small) {
  const g = c.getContext('2d'), W = c.width, G = ppiGeom(W), fs = Math.max(9, Math.round(W / 34));
  g.clearRect(0, 0, W, W);
  g.save(); g.beginPath(); g.arc(G.cx, G.cy, G.R0, 0, 6.283); g.fillStyle = PPI_C.disc; g.fill(); g.clip();
  g.drawImage(ppiMap(W), 0, 0);
  if (S.psr) { g.globalAlpha = 0.9; g.drawImage(ppiRaw(W), 0, 0); g.globalAlpha = 1; }
  // Entfernungsringe alle 10 NM
  g.strokeStyle = PPI_C.ring; g.lineWidth = 1;
  for (let r = 10; r <= S.ppiR; r += 10) { g.beginPath(); g.arc(G.cx, G.cy, r * NM * G.k, 0, 6.283); g.stroke(); }
  // grösste eindeutige Entfernung
  const rm = rMax();
  if (rm < S.ppiR * NM) { g.setLineDash([6, 5]); g.strokeStyle = 'rgba(255,170,60,.85)'; g.lineWidth = 1.5; g.beginPath(); g.arc(G.cx, G.cy, rm * G.k, 0, 6.283); g.stroke(); g.setLineDash([]); }
  // Nachleuchten hinter dem Strahl
  const a0 = (antAz - 90) * DEG;
  for (let q = 0; q < 24; q++) { const a1 = a0 - q * 2.2 * DEG; g.beginPath(); g.moveTo(G.cx, G.cy); g.arc(G.cx, G.cy, G.R0, a1 - 2.3 * DEG, a1); g.closePath(); g.fillStyle = `rgba(${PPI_C.sweep},${0.13 * (1 - q / 24)})`; g.fill(); }
  g.strokeStyle = `rgba(${PPI_C.sweep},.95)`; g.lineWidth = small ? 1.2 : 2; g.beginPath(); g.moveTo(G.cx, G.cy); g.lineTo(G.cx + Math.cos(a0) * G.R0, G.cy + Math.sin(a0) * G.R0); g.stroke();
  // Flugzeuge
  const ident = tSim - S.identT < 18;
  for (const a of TRAFFIC) {
    const L = paints[a.id]; if (!L.length) continue;
    const p = L[L.length - 1], age = tSim - p.t; if (age > ROT * 1.6) continue;
    // das Primärecho erscheint jenseits der grössten eindeutigen Entfernung zu nah, die Antwort des Transponders am richtigen Ort
    const ang = p.az * DEG, pr = (p.ghost ? p.ra : p.d) * G.k, qr = p.d * G.k, sx = Math.sin(ang), sy = -Math.cos(ang);
    const px = G.cx + sx * (p.ssr ? qr : pr), py = G.cy + sy * (p.ssr ? qr : pr), gx = G.cx + sx * pr, gy = G.cy + sy * pr;
    // Spur: frühere Positionen
    g.fillStyle = 'rgba(200,235,220,.55)';
    for (let i = 0; i < L.length - 1; i++) { const q = L[i]; if (!(q.psr || q.ssr)) continue; const qr = (q.ghost ? q.ra : q.d) * G.k; g.globalAlpha = 0.25 + 0.5 * i / L.length; g.fillRect(G.cx + Math.sin(q.az * DEG) * qr - 1, G.cy - Math.cos(q.az * DEG) * qr - 1, 2, 2); }
    g.globalAlpha = 1;
    if (p.psr) { // Rohecho: kleiner Bogen, verblasst bis zum nächsten Durchgang
      const f = clamp(1 - age / (ROT * 1.1), 0, 1); g.strokeStyle = `rgba(150,255,190,${0.25 + 0.75 * f})`; g.lineWidth = small ? 2.2 : 3.5;
      g.beginPath(); g.arc(G.cx, G.cy, Math.max(2, pr), ang - Math.PI / 2 - 1.2 * DEG, ang - Math.PI / 2 + 1.2 * DEG); g.stroke();
    }
    const sq = sqOf(a), emg = p.ssr && SQ_TXT[sq], hot = (emg && Math.floor(tSim * 2) % 2 === 0);
    const sz = small ? 3 : 5;
    if (p.ssr) {
      g.strokeStyle = g.fillStyle = emg ? '#ff4d5e' : a.own ? '#ff6fb0' : '#ffffff'; g.lineWidth = small ? 1.2 : 1.6;
      if (p.psr) g.fillRect(px - sz, py - sz, 2 * sz, 2 * sz); else g.strokeRect(px - sz, py - sz, 2 * sz, 2 * sz);
      if (a.id === 'c172' && ident && Math.floor(tSim * 3) % 2 === 0) { g.beginPath(); g.arc(px, py, sz * 2.4, 0, 6.283); g.stroke(); }
      if (!small || emg || a.own) { // Schild mit Rufzeichen oder Code und Flughöhe
        const lv = String(Math.round(ftOf(p.h) / 100)).padStart(3, '0'), l1 = a.ms ? a.cs : sq, l2 = lv + (a.id === 'c172' && ident ? ' ID' : '');
        const lx = px + sz * 2.6, ly = py - sz * 2.2;
        g.beginPath(); g.moveTo(px + sz, py - sz); g.lineTo(lx - 2, ly + fs * 0.2); g.stroke();
        g.font = `700 ${fs}px Inter, Arial, sans-serif`; g.textBaseline = 'alphabetic';
        if (emg) { g.fillStyle = hot ? '#ff4d5e' : '#ffd0d5'; g.fillText(emg, lx, ly - fs * 1.1); }
        g.fillStyle = emg ? '#ff9aa5' : a.own ? '#ffb3d4' : '#e9f2ff'; g.fillText(l1, lx, ly); g.font = `600 ${fs}px Inter, Arial, sans-serif`; g.fillText(l2, lx, ly + fs * 1.1);
      }
    }
    if (p.psr && (!p.ssr || p.ghost)) { // nur Primärradar: Kreuz, keine Höhe, keine Kennung
      g.strokeStyle = p.ghost ? '#ffc266' : '#9dffbf'; g.lineWidth = small ? 1.4 : 2; g.beginPath(); g.moveTo(gx - sz, gy); g.lineTo(gx + sz, gy); g.moveTo(gx, gy - sz); g.lineTo(gx, gy + sz); g.stroke();
      if (p.ghost && !small) { g.fillStyle = '#ffc266'; g.font = `600 ${fs}px Inter, Arial, sans-serif`; g.fillText('second-trace echo', gx + sz * 2, gy + fs * 0.35); }
    }
  }
  g.restore();
  // Rand mit Gradzahlen
  g.strokeStyle = PPI_C.ringT; g.lineWidth = small ? 1 : 1.5; g.beginPath(); g.arc(G.cx, G.cy, G.R0, 0, 6.283); g.stroke();
  g.fillStyle = PPI_C.ringT; g.font = `600 ${fs}px Inter, Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (!small) {
    for (let b = 0; b < 360; b += 10) { const q = (b - 90) * DEG, r1 = G.R0, r2 = G.R0 - (b % 30 ? 5 : 10); g.beginPath(); g.moveTo(G.cx + Math.cos(q) * r1, G.cy + Math.sin(q) * r1); g.lineTo(G.cx + Math.cos(q) * r2, G.cy + Math.sin(q) * r2); g.stroke(); }
    for (let r = 10; r <= S.ppiR; r += 10) g.fillText(r + ' NM', G.cx + r * NM * G.k * 0.707 + 4, G.cy - r * NM * G.k * 0.707 - 6);
  }
  g.fillText('N', G.cx, G.cy - G.R0 + (small ? 9 : 22));
  g.textAlign = 'left'; g.textBaseline = 'alphabetic';
}

/* ---------- Wetterradar ---------- */
const BW = 3.5; // Strahlbreite in Grad (Antenne von rund 60 cm im X-Band)
const wxVal = new Float32Array(NAZ * NB), wxW = new Float32Array(NAZ * NB); // alles / nur Wetter (für den Strahl im Bild)
let wxKey = '', wxVer = 0;
function landSigma(x, n, face) {
  const t = landAt(x, n);
  return (t === 1 ? 2 : t === 2 ? 41 : 31) + clamp(face * 40, -8, 8);
}
function wxScan() {
  const key = [S.tilt, S.gain, S.wxR, S.alt, S.pos, S.trk, S.mode, landVer].join();
  if (key === wxKey) return false; wxKey = key; wxVer++;
  const a = ownState(), R = S.wxR * NM, dr = R / NB, tilt = S.tilt * DEG, bw = BW * DEG, map = S.mode === 'map';
  const EL = [-1, -2 / 3, -1 / 3, 0, 1 / 3, 2 / 3, 1].map(f => f * bw * 0.9), WT = EL.map(e => Math.exp(-2.77 * (e / bw) ** 2)), WS = WT.reduce((s, v) => s + v, 0);
  for (let i = 0; i < NAZ; i++) {
    const az = a.hd + (i - 60) * DEG, sx = Math.sin(az), sn = Math.cos(az);
    let att = 0, maxT = -9, blocked = false, tPrev = terrKm(a.x, a.n);
    for (let b = 0; b < NB; b++) {
      const r = (b + 0.5) * dr, x = a.x + sx * r, n = a.n + sn * r, cr = curv(r);
      let zl = 0, zc = -99;
      if (!blocked) for (let k = 0; k < 7; k++) { const z = dbz(x, n, a.h + r * Math.tan(tilt + EL[k]) + cr); if (z > -40) zl += WT[k] * Math.pow(10, z / 10); if (k === 3) zc = z; }
      const zw = zl > 0 ? 10 * Math.log10(zl / WS) : -99;
      const t = terrKm(x, n), te = Math.atan((t - a.h - cr) / r);
      let zg = -99;
      if (te >= maxT) {
        const off = te - tilt, w = map ? (off <= bw / 2 ? 1 : Math.exp(-2.77 * ((off - bw / 2) / bw) ** 2)) : Math.abs(off) < 1.25 * bw ? Math.exp(-2.77 * (off / bw) ** 2) : 0;
        if (w > 1e-4) zg = landSigma(x, n, (t - tPrev) / dr) + 10 * Math.log10(w);
        maxT = te;
      }
      tPrev = t;
      if (te > tilt + (map ? bw / 2 : bw * 0.25)) blocked = true; // dahinter ist der Strahl vom Gelände abgedeckt
      wxVal[b * NAZ + i] = blocked && zg < -50 ? -99 : Math.max(zw, zg) - att + S.gain;
      wxW[b * NAZ + i] = blocked ? -99 : zw - att + S.gain;
      if (zc > 10) att += 2 * attX(zc) * dr; // Dämpfung hin und zurück
    }
  }
  return true;
}
const WXP = { wx: [[50, [214, 30, 200]], [40, [227, 38, 43]], [30, [242, 210, 27]], [20, [38, 177, 74]]], map: [[46, [214, 30, 200]], [36, [242, 210, 27]], [20, [46, 196, 214]]] };
function wxColor(v) { for (const [L, c] of WXP[S.mode]) if (v >= L) return c; return null; }
function wxTexture() {
  const src = S.mode === 'map' ? wxVal : wxW;
  for (let k = 0; k < NAZ * NB; k++) { const v = src[k], o = k * 4; wxData[o] = v < -50 ? 0 : clamp(Math.round((v + 10) * 3), 0, 255); wxData[o + 3] = 255; }
  wxTex.needsUpdate = true;
  const P = WXP[S.mode], L = P.map(e => e[0]).reverse(), C = P.map(e => e[1]).reverse();
  while (L.length < 4) { L.push(999); C.push(C[C.length - 1]); }
  beamU.uL.value.set(L[0], L[1], L[2], L[3]);
  [beamU.uP0, beamU.uP1, beamU.uP2, beamU.uP3].forEach((u, i) => u.value.setRGB(C[i][0] / 255, C[i][1] / 255, C[i][2] / 255));
}
function ndGeom(W, H) { const R0 = Math.min(H - Math.max(12, H * 0.07), W / 2 / Math.sin(62 * DEG)); return { cx: W / 2, cy: H - Math.max(8, H * 0.045), R0 }; }
function ndImage(W, H) {
  return offCanvas('nd' + W + 'x' + H + '|' + wxVer, W, H, (g) => {
    const G = ndGeom(W, H), img = g.createImageData(W, H), D = img.data;
    for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
      const dx = px - G.cx, dy = G.cy - py, r = Math.hypot(dx, dy) / G.R0; if (r > 1 || r < 0.004) continue;
      const az = Math.atan2(dx, dy) / DEG; if (Math.abs(az) > 60) continue;
      const fi = az + 60, i0 = Math.min(NAZ - 2, Math.floor(fi)), u = fi - i0, b = Math.min(NB - 1, Math.floor(r * NB));
      const v0 = wxVal[b * NAZ + i0], v1 = wxVal[b * NAZ + i0 + 1], c = wxColor(v0 < -50 || v1 < -50 ? (u < 0.5 ? v0 : v1) : v0 * (1 - u) + v1 * u);
      if (!c) continue; const o = (py * W + px) * 4; D[o] = c[0]; D[o + 1] = c[1]; D[o + 2] = c[2]; D[o + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  });
}
let wxSweep = 0;
function drawND(c, small) {
  const g = c.getContext('2d'), W = c.width, H = c.height, G = ndGeom(W, H), fs = Math.max(9, Math.round(W / 38)), a = ownState();
  g.fillStyle = '#05080f'; g.fillRect(0, 0, W, H);
  g.drawImage(ndImage(W, H), 0, 0);
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1; g.fillStyle = 'rgba(255,255,255,.8)'; g.font = `600 ${fs}px Inter, Arial, sans-serif`;
  for (let q = 1; q <= 4; q++) { const r = G.R0 * q / 4; g.setLineDash(q < 4 ? [4, 5] : []); g.beginPath(); g.arc(G.cx, G.cy, r, -Math.PI / 2 - 60 * DEG, -Math.PI / 2 + 60 * DEG); g.stroke(); if (!small || q === 4) g.fillText(String(S.wxR * q / 4), G.cx + Math.sin(-58 * DEG) * r - fs * 0.6, G.cy - Math.cos(58 * DEG) * r - 4); }
  g.setLineDash([]);
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(G.cx, G.cy); g.lineTo(G.cx + Math.sin(s * 60 * DEG) * G.R0, G.cy - Math.cos(60 * DEG) * G.R0); g.stroke(); }
  // Abtastung: der Strahl schwenkt hin und her
  const sw = wxSweep * DEG; g.strokeStyle = 'rgba(120,255,170,.6)'; g.lineWidth = small ? 1 : 1.5; g.beginPath(); g.moveTo(G.cx, G.cy); g.lineTo(G.cx + Math.sin(sw) * G.R0, G.cy - Math.cos(sw) * G.R0); g.stroke();
  // Zellen beschriften (nur im Lernmodell)
  if (!small) for (const cl of CELLS) {
    const dx = cl.x - a.x, dn = cl.n - a.n, d = Math.hypot(dx, dn) / (S.wxR * NM), az = Math.atan2(dx, dn) - a.hd;
    if (d > 0.98 || Math.abs(az) > 58 * DEG) continue;
    const px = G.cx + Math.sin(az) * d * G.R0, py = G.cy - Math.cos(az) * d * G.R0;
    g.fillStyle = 'rgba(255,255,255,.85)'; g.font = `800 ${fs}px Inter, Arial, sans-serif`; g.fillText(cl.id, px + G.R0 * 0.06, py - G.R0 * 0.05);
  }
  // Flugzeug-Symbol
  g.strokeStyle = '#ffd23c'; g.lineWidth = small ? 1.5 : 2.2; const s = small ? 5 : 9;
  g.beginPath(); g.moveTo(G.cx, G.cy - s * 1.6); g.lineTo(G.cx, G.cy + s * 0.6); g.moveTo(G.cx - s, G.cy - s * 0.4); g.lineTo(G.cx + s, G.cy - s * 0.4); g.moveTo(G.cx - s * 0.45, G.cy + s * 0.5); g.lineTo(G.cx + s * 0.45, G.cy + s * 0.5); g.stroke();
  // Einstellungen
  g.font = `700 ${fs}px Inter, Arial, sans-serif`; g.fillStyle = '#5be0ff'; g.textBaseline = 'top';
  const tl = (S.tilt > 0 ? '+' : S.tilt < 0 ? '−' : '') + f1(Math.abs(S.tilt)).replace('.0', '') + '°';
  g.fillText(S.mode === 'map' ? 'MAP' : 'WX', 8, 6); g.fillStyle = '#e9f2ff';
  g.fillText('TILT ' + tl, 8, 6 + fs * 1.25);
  if (!small) g.fillText('GAIN ' + (S.gain === 0 ? 'CAL' : (S.gain > 0 ? '+' : '−') + Math.abs(S.gain) + ' dB'), 8, 6 + fs * 2.5);
  g.textAlign = 'right'; g.fillText(S.wxR + ' NM', W - 8, 6); g.textAlign = 'left'; g.textBaseline = 'alphabetic';
}
// Seitenansicht: der Schnitt durch die Gewitter entlang der Flugrichtung (so wie sie wirklich sind) und der Strahl
const SV_TOP = 14;
function sideImage(W, H) {
  return offCanvas('side' + W + 'x' + H + '|' + [S.wxR, S.alt, S.pos, S.trk].join(), W, H, (g) => {
    const a = ownState(), R = S.wxR * NM, img = g.createImageData(W, H), D = img.data, ml = 34, mb = 18, w = W - ml - 6, h = H - mb - 6;
    for (let px = 0; px < w; px++) {
      const r = (px + 0.5) / w * R, x = a.x + Math.sin(a.hd) * r, n = a.n + Math.cos(a.hd) * r, t = terrKm(x, n);
      for (let py = 0; py < h; py++) {
        const hh = (1 - (py + 0.5) / h) * SV_TOP, o = ((py + 6) * W + px + ml) * 4;
        if (hh < t) { D[o] = 92; D[o + 1] = 74; D[o + 2] = 52; D[o + 3] = 255; continue; }
        const c = WXP.wx.find(([L]) => dbz(x, n, hh) >= L); if (!c) continue;
        D[o] = c[1][0]; D[o + 1] = c[1][1]; D[o + 2] = c[1][2]; D[o + 3] = 190;
      }
    }
    g.putImageData(img, 0, 0);
  });
}
function drawSide(c) {
  const g = c.getContext('2d'), W = c.width, H = c.height, a = ownState(), R = S.wxR * NM, ml = 34, mb = 18, w = W - ml - 6, h = H - mb - 6, fs = Math.max(9, Math.round(W / 46));
  const X = r => ml + r / R * w, Yh = hh => 6 + (1 - hh / SV_TOP) * h;
  g.fillStyle = '#05080f'; g.fillRect(0, 0, W, H);
  g.drawImage(sideImage(W, H), 0, 0);
  g.font = `600 ${fs}px Inter, Arial, sans-serif`; g.fillStyle = 'rgba(255,255,255,.7)'; g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 1;
  for (let fl = 100; fl <= 400; fl += 100) { const y = Yh(fl * 100 * FT); g.beginPath(); g.moveTo(ml, y); g.lineTo(W - 6, y); g.stroke(); g.fillText('FL' + fl, 2, y + 4); }
  for (let q = 1; q <= 4; q++) { const x = X(R * q / 4); g.beginPath(); g.moveTo(x, 6); g.lineTo(x, H - mb); g.stroke(); g.textAlign = 'center'; g.fillText(S.wxR * q / 4 + ' NM', Math.min(x, W - 24), H - 4); g.textAlign = 'left'; }
  // Nullgradgrenze
  g.strokeStyle = 'rgba(110,180,255,.9)'; g.setLineDash([6, 4]); g.beginPath(); g.moveTo(ml, Yh(FRZ)); g.lineTo(W - 6, Yh(FRZ)); g.stroke(); g.setLineDash([]);
  g.fillStyle = 'rgba(140,195,255,.95)'; g.fillText('0 °C', W - 40, Yh(FRZ) - 4);
  // Strahl: Mitte und Ränder (halbe Strahlbreite), mit der Erdkrümmung
  const tilt = S.tilt * DEG, bw = BW * DEG, ln = e => { const P = []; for (let k = 0; k <= 40; k++) { const r = R * k / 40; P.push([X(r), Yh(a.h + r * Math.tan(e) + curv(r))]); } return P; };
  const up = ln(tilt + bw / 2), lo = ln(tilt - bw / 2), mid = ln(tilt);
  g.fillStyle = 'rgba(255,255,255,.13)'; g.beginPath(); up.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); lo.reverse().forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.5; g.beginPath(); mid.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 1; for (const L of [up, lo.reverse()]) { g.beginPath(); L.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }
  // Flugzeug
  const y0 = Yh(a.h); g.fillStyle = '#ffd23c'; g.beginPath(); g.moveTo(ml + 10, y0); g.lineTo(ml - 2, y0 - 5); g.lineTo(ml - 2, y0 + 5); g.closePath(); g.fill();
}
