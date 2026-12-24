// Der Rechner als Körper: Grundplatte mit fester Skala, drehbare Scheibe mit echten Fenstern, Windseite mit Ring und Schieber.
// Teil-Koordinaten: x rechts, y oben auf dem Rechner, z aus der Rechenseite heraus. Die Windseite schaut nach −z.
const RB = 6.2, RR = 5.75, RC = 4.95, HW = 8.5, PXC = SMALL ? 120 : 236;        // Skalenkreis, Ring, freie Sicht im Ring, halbe Breite, Pixel je cm
const INK = COL.ink, RED = COL.red, FNT = '"Inter",system-ui,sans-serif';
// Zeichenfläche mit Mitte in der Mitte, Einheit cm, y nach oben
function face(size, px) { const n = Math.round(size * px), t = canvasTex(n, n); t.px = px; t.g.setTransform(px, 0, 0, px, n / 2, n / 2); t.size = size; return t; }
const pol = (r, a) => [r * sind(a), -r * cosd(a)];
function tick(g, a, r0, r1, w, c) { g.strokeStyle = c || INK; g.lineWidth = w; const [x0, y0] = pol(r0, a), [x1, y1] = pol(r1, a); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
function txt(g, s, a, r, h, w, c, o) { g.save(); g.rotate(a * D2R); g.translate(0, -r); if (o) g.rotate(o * D2R); g.font = `${w || 600} ${h * 100}px ${FNT}`; g.scale(0.01, 0.01); g.fillStyle = c || INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 0, h * 5); g.restore(); }
function arcTxt(g, s, a, r, h, w, c) { g.font = `${w || 700} ${h * 100}px ${FNT}`; const W = [...s].map(q => g.measureText(q).width / 100 + h * 0.06), L = W.reduce((x, y) => x + y, 0); let x = -L / 2; [...s].forEach((q, i) => { txt(g, q, a + (x + W[i] / 2) / r / D2R, r, h, w, c); x += W[i]; }); }
// Skala 10 … 100: fn(Winkel, Rang, Text)
function scale10(fn) {
  const st = (a, b, s, mid, big) => { for (let i = 0; i < Math.round((b - a) / s); i++) { const v = +(a + i * s).toFixed(3), is = (q) => Math.abs(v / q - Math.round(v / q)) < 1e-6; fn(360 * (L10(v) - 1), is(big) ? 2 : is(mid) ? 1 : 0, v); } };
  st(10, 15, 0.1, 0.5, 1); st(15, 30, 0.2, 1, 1); st(30, 60, 0.5, 1, 5); st(60, 100, 1, 5, 10);
}
const numAt = v => Number.isInteger(v) && (v <= 25 || v % 5 === 0);

/* ---------- Werkstoffe ---------- */
const PL = { roughness: 0.42, envMapIntensity: 0.55 }, plastM = mStd('#dbe3ea', PL), sideM = mStd('#b4bec8', PL), hubM = mStd('#b9bec4', { metalness: 1, roughness: 0.28 }), printed = t => new T.MeshStandardMaterial({ map: t, ...PL });
const rrect = (w, h, r) => { const s = new T.Shape(); s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.absarc(w - r, -h + r, r, -Math.PI / 2, 0); s.lineTo(w, h - r); s.absarc(w - r, h - r, r, 0, Math.PI / 2); s.lineTo(-w + r, h); s.absarc(-w + r, h - r, r, Math.PI / 2, Math.PI); s.lineTo(-w, -h + r); s.absarc(-w + r, -h + r, r, Math.PI, Math.PI * 1.5); return s; };
const hole = (s, r) => { const p = new T.Path(); p.absarc(0, 0, r, 0, TAU, true); s.holes.push(p); return s; };
// Kreisringstück als Fenster; Winkel im Uhrzeigersinn ab oben
const winPath = w => { const p = new T.Path(), a0 = Math.PI / 2 - w.a0 * D2R, a1 = Math.PI / 2 - w.a1 * D2R; p.absarc(0, 0, w.r1, a0, a1, true); p.absarc(0, 0, w.r0, a1, a0, false); p.closePath(); return p; };
// Platte mit bedruckter Oberseite: Kappe bekommt die Zeichnung (UV aus x, y), Rand die Kunststofffarbe
function slab(shape, size, d, tex, back) { const g = new T.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false, curveSegments: 72 }), uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (back ? -1 : 1) * p.getX(i) / size + 0.5, p.getY(i) / size + 0.5); const m = new T.Mesh(g, [tex ? printed(tex) : plastM, sideM]); m.castShadow = m.receiveShadow = true; return m; }

/* ---------- Aufbau ---------- */
const DEV = group(scene, [0, 0.38, 0]), LAY = group(DEV); LAY.rotation.x = -Math.PI / 2; const HAND = group(LAY), FLIP = group(HAND);
const ZA = 0.34, ZD = 0.13;                                                      // Oberseite Grundplatte, Dicke Scheibe
/* Grundplatte Rechenseite */
const TA = face(17, PXC); (() => {
  const g = TA.g; g.fillStyle = '#dbe3ea'; g.fillRect(-9, -9, 18, 18); g.fillStyle = '#cfd6dc'; g.beginPath(); g.arc(0, 0, RB, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(20,30,44,.35)'; g.lineWidth = 0.02; g.beginPath(); g.arc(0, 0, 7.12, 0, TAU); g.stroke();
  scale10((a, k, v) => { tick(g, a, RB, RB + [0.2, 0.3, 0.38][k], k === 2 ? 0.026 : 0.016); if (numAt(v)) txt(g, String(v), a, RB + 0.62, v === 10 || v % 10 === 0 ? 0.36 : 0.3, v % 10 === 0 ? 800 : 600); });
  g.fillStyle = INK; for (const v of [60, 10]) { const a = A(v); g.save(); g.rotate(a * D2R); g.translate(0, -7.12); g.beginPath(); g.moveTo(0, 0); g.lineTo(-0.12, -0.2); g.lineTo(0.12, -0.2); g.fill(); g.restore(); }
  for (const k in MK) { const m = MK[k], a = A(m.v); tick(g, a, 7.12, 7.42, 0.03, RED); g.save(); g.rotate(a * D2R); g.translate(0, -7.12); g.fillStyle = RED; g.beginPath(); g.moveTo(0, 0); g.lineTo(-0.09, -0.2); g.lineTo(0.09, -0.2); g.fill(); g.restore(); txt(g, m.n, a, 7.6, 0.25, 800, RED); }
  const sg = (fn, nm) => { const a0 = A(fn(0.65)), a1 = A(fn(0.85)); g.strokeStyle = '#1b5fb8'; g.lineWidth = 0.02; g.beginPath(); g.arc(0, 0, 7.8, (a0 - 90) * D2R, (a1 - 90) * D2R); g.stroke(); for (let i = 65; i <= 85; i++) { const a = A(fn(i / 100)); tick(g, a, 7.8, 7.8 + (i % 5 ? 0.1 : 0.2), 0.016, '#1b5fb8'); if (i % 5 === 0) txt(g, '.' + i, a, 8.12, 0.17, 700, '#1b5fb8'); } arcTxt(g, 'SP. GR. ' + nm, a0 - 6.5, 7.88, 0.17, 700, '#1b5fb8'); }; sg(SGk, 'KG'); sg(SGl, 'LB');
  // feste Skalen unter den Fenstern
  const band = (w, c) => { g.fillStyle = c; g.beginPath(); g.arc(0, 0, w.r1 + 0.08, 0, TAU); g.arc(0, 0, w.r0 - 0.08, 0, TAU, true); g.fill(); }; band(WIN.as, '#fdfdf8'); band(WIN.alt, '#f3f8ff'); band(WIN.da, '#fff9ea'); band(WIN.comp, '#fdf1ee');
  for (let h = -2; h <= 50; h++) { const a = WIN.as.fix(h * 1000), b = h % 5 === 0; tick(g, a, WIN.as.r1, WIN.as.r1 - (b ? 0.17 : 0.11), b ? 0.022 : 0.014); if (b || h < 25 && h > 0 && h % 5 === 0) txt(g, String(h), a, WIN.as.r1 - 0.31, 0.2, 700); }
  for (let h = 0; h <= 36; h++) { const a = WIN.alt.fix(h * 1000), b = h % 5 === 0; tick(g, a, WIN.alt.r1, WIN.alt.r1 - (b ? 0.16 : 0.1), b ? 0.02 : 0.013); if (b) txt(g, String(h), a, WIN.alt.r1 - 0.29, 0.18, 700); }
  for (let h = -8; h <= 44; h++) { const a = WIN.da.fix(h * 1000), b = h % 5 === 0; tick(g, a, WIN.da.r1, WIN.da.r1 - (b ? 0.15 : 0.09), b ? 0.02 : 0.012); if (b) txt(g, String(h), a, WIN.da.r1 - 0.27, 0.165, 700); }
  for (let c = -70; c <= 40; c += 5) { const a = WIN.mach.fix(c), b = c % 10 === 0; tick(g, a, WIN.mach.r1, WIN.mach.r1 - (b ? 0.16 : 0.1), b ? 0.02 : 0.013, RED); if (c % 20 === 0) txt(g, c < 0 ? '−' + -c : String(c), a, WIN.mach.r1 - 0.29, 0.16, 700, RED); }
  for (let i = 0; i < 360 / COMP - 1; i++) tick(g, i * COMP, WIN.comp.r1, WIN.comp.r0 + 0.1, 0.02, RED);
  txt(g, 'CIRCULAR SLIDE RULE', 0, 8.15, 0.2, 800, '#5b6673');
})();
{ const c = mesh(new T.CircleGeometry(RR + 0.2, 64), plastM, FLIP, [0, 0, ZA - 0.185]); c.rotation.y = Math.PI; }
const PA = slab(rrect(HW, HW, 1.6), 17, 0.18, TA.t); PA.position.z = ZA - 0.18; FLIP.add(PA);
/* Scheibe */
const TD = face(2 * RB, PXC); (() => {
  const g = TD.g; g.fillStyle = '#fbfbf6'; g.fillRect(-7, -7, 14, 14); g.fillStyle = '#fbeec2'; g.beginPath(); g.arc(0, 0, 5.42, 0, TAU); g.arc(0, 0, 5.02, 0, TAU, true); g.fill();
  scale10((a, k, v) => { tick(g, a, RB, RB - [0.2, 0.3, 0.38][k], k === 2 ? 0.026 : 0.016); if (numAt(v) && v !== 60) txt(g, String(v), a, RB - 0.6, v % 10 === 0 ? 0.34 : 0.29, v % 10 === 0 ? 800 : 600); });
  { const a = A(60); g.save(); g.rotate(a * D2R); g.translate(0, -RB); g.fillStyle = INK; g.beginPath(); g.moveTo(0, 0); g.lineTo(-0.3, 0.44); g.lineTo(-0.3, 0.86); g.lineTo(0.3, 0.86); g.lineTo(0.3, 0.44); g.fill(); g.restore(); txt(g, '60', a, RB - 0.6, 0.32, 800, '#fff'); }
  for (let m = 60; m < 600; m += m < 120 ? 5 : m < 300 ? 10 : 30) { const a = A(m), hr = m % 60 === 0, half = m % 30 === 0; tick(g, a, 5.42, 5.42 - (hr ? 0.13 : 0.08), 0.014, '#7a5a00'); if (hr && m > 60 || half && m < 420 && m > 60 || m < 120 && m > 60 && m % 10 === 0) txt(g, Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'), a, 5.16, 0.17, 700, '#7a5a00'); }
  // Temperaturen am Fensterrand und Namen
  const deg = (w, c) => { const r = w.r1; for (let t = -70; t <= 50; t += 5) { const a = w.disc(t), b = t % 10 === 0; if (a < w.a0 + 1 || a > w.a1 - 1) continue; tick(g, a, r, r + (b ? 0.13 : 0.08), b ? 0.02 : 0.013, c); if (b && t % 20 === 0) txt(g, t < 0 ? '−' + -t : t ? '+' + t : '0', a, r + 0.24, w === WIN.as ? 0.15 : 0.16, 700, c); } };
  deg(WIN.as, RED); deg(WIN.alt, RED); const name = (s, a, r, h) => arcTxt(g, s, a, r, h || 0.17, 800, '#2b3a4d');
  name('AIRSPEED · COAT °C', 9, 3.93, 0.15); name('ALTITUDE · COAT °C', 150, 3.13, 0.14); name('MACH', 290, 4.4, 0.17); name('COAT °C', 290, 3.13, 0.13); name('DENSITY ALT.', 75, 3.42, 0.15); name('COMP. CORR.', 250, 2.62, 0.15);
  const ptr = (a, r, c) => { g.save(); g.rotate(a * D2R); g.translate(0, -r); g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.lineTo(-0.1, -0.24); g.lineTo(0.1, -0.24); g.fill(); g.restore(); }; ptr(290, WIN.mach.r1, RED); ptr(75, WIN.da.r1, INK); ptr(250, WIN.comp.r1, RED);
  g.strokeStyle = 'rgba(20,30,44,.55)'; g.lineWidth = 0.02; for (const k in WIN) { const w = WIN[k], a0 = (w.a0 - 90) * D2R, a1 = (w.a1 - 90) * D2R; g.beginPath(); g.arc(0, 0, w.r1, a0, a1); g.arc(0, 0, w.r0, a1, a0, true); g.closePath(); g.stroke(); }
  txt(g, 'FLIGHT COMPUTER', 0, 1.2, 0.2, 800, '#2b3a4d'); 
})();
const DISC = (() => { const s = new T.Shape(); s.absarc(0, 0, RB, 0, TAU, false); for (const k in WIN) s.holes.push(winPath(WIN[k])); return slab(s, 2 * RB, ZD, TD.t); })(); DISC.position.z = ZA + 0.01; FLIP.add(DISC);
const hub = mesh(new T.CylinderGeometry(0.42, 0.46, 0.12, 40), hubM, FLIP, [0, 0, ZA + ZD + 0.05]); hub.rotation.x = Math.PI / 2; hub.castShadow = true;
/* Seitenleisten: dazwischen läuft der Schieber */
for (const s of [-1, 1]) { const r = mesh(new T.BoxGeometry(HW - 6.12, 15, 0.34), sideM, FLIP, [s * (HW + 6.12) / 2, 0, 0]); r.castShadow = true; }
/* Windseite: Deckplatte mit rundem Ausschnitt, Index und Abtriftskala */
const TB = face(17, PXC * 0.8); (() => {
  const g = TB.g; g.fillStyle = '#dbe3ea'; g.fillRect(-9, -9, 18, 18); for (let a = -40; a <= 40; a++) { const b = a % 10 === 0, m = a % 5 === 0; tick(g, a, RR + 0.02, RR + (b ? 0.42 : m ? 0.3 : 0.2), b ? 0.03 : 0.018); if (b && a) txt(g, String(Math.abs(a)), a, RR + 0.68, 0.32, 700); }
  g.fillStyle = RED; g.beginPath(); g.moveTo(0, -RR); g.lineTo(-0.26, -RR - 0.55); g.lineTo(0.26, -RR - 0.55); g.fill(); txt(g, 'TRUE INDEX', 0, RR + 0.82, 0.27, 800, RED); arcTxt(g, 'DRIFT LEFT', -22, RR + 1.12, 0.24, 700, '#46535f'); arcTxt(g, 'DRIFT RIGHT', 22, RR + 1.12, 0.24, 700, '#46535f');
  txt(g, 'WIND SIDE', 180, 7.6, 0.24, 800, '#5b6673', 180);
})();
const BACK = group(FLIP); FLIP.userData.nm = 'flip'; BACK.userData.nm = 'back'; BACK.rotation.y = Math.PI; const PB = slab(hole(rrect(HW, HW, 1.6), RR), 17, 0.18, TB.t); PB.position.z = ZA - 0.18; BACK.add(PB);
/* Ring mit Gradrose und klarer Scheibe */
const TRg = face(2 * RR, PXC * 0.8); (() => { const g = TRg.g; g.fillStyle = '#fbfbf6'; g.fillRect(-6, -6, 12, 12); for (let a = 0; a < 360; a++) { const b = a % 10 === 0, m = a % 5 === 0; tick(g, a, RR, RR - (b ? 0.27 : m ? 0.21 : 0.13), b ? 0.026 : 0.014); if (b) txt(g, String(a || 360).padStart(3, '0'), a, RR - 0.5, a % 30 ? 0.23 : 0.29, a % 30 ? 600 : 800, a % 90 ? INK : RED); } })();
const ROSE = group(BACK); { const s = new T.Shape(); s.absarc(0, 0, RR - 0.01, 0, TAU, false); const m = slab(hole(s, RC), 2 * RR, 0.16, TRg.t); m.position.z = ZA - 0.14; ROSE.add(m); const gl = mesh(new T.CircleGeometry(RC, 72), new T.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.07, roughness: 0.06, envMapIntensity: 1.1, depthWrite: false }), ROSE, [0, 0, ZA - 0.03]); gl.renderOrder = 4; }
const dotM = (r, c) => new T.Mesh(new T.CircleGeometry(r, 28), new T.MeshBasicMaterial({ color: lin(c) })), grom = group(BACK, [0, 0, ZA - 0.02]); { const a = dotM(0.075, INK); const r = new T.Mesh(new T.RingGeometry(0.13, 0.17, 32), new T.MeshBasicMaterial({ color: lin(INK) })); a.renderOrder = r.renderOrder = 5; grom.add(a, r); }
/* Schieber: L unten mit Quadratgitter, H für schnelle Flugzeuge. Ursprung der Bögen bei y = 0 */
const SLY = [-3, 31]; function slideTex(sd) {
  const px = SMALL ? 60 : 118, W = 12, H = SLY[1] - SLY[0], t = canvasTex(W * px, H * px), g = t.g, q = SL[sd]; g.setTransform(px, 0, 0, px, W / 2 * px, SLY[1] * px); g.fillStyle = '#fafbf7'; g.fillRect(-W / 2, -SLY[1], W, H);
  const c1 = '#24406e', c2 = 'rgba(36,64,110,.62)', c3 = 'rgba(36,64,110,.34)', ya = q.a * q.k; g.save(); g.beginPath(); g.rect(-5.7, -SLY[1], 11.4, SLY[1] - (sd === 'L' ? 3.75 : 3.9)); g.clip(); const sp = sd === 'L' ? [2, 10] : [5, 50];
  for (let v = q.a; v <= q.b + 0.1; v += sp[0]) { const b = v % sp[1] === 0, m = v % (sp[1] / 2) === 0; g.strokeStyle = b ? c1 : m ? c2 : c3; g.lineWidth = b ? 0.026 : 0.013; const w = Math.min(44, Math.asin(Math.min(1, 5.7 / (v * q.k))) / D2R); g.beginPath(); g.arc(0, 0, v * q.k, (-90 - w) * D2R, (-90 + w) * D2R); g.stroke(); }
  for (let a = -44; a <= 44; a++) { const b = a % 10 === 0, m = a % 5 === 0, r0 = ya, k = a ? 1 : 1; if (!m && a % 2) { if (Math.abs(a) > 20) continue; } g.strokeStyle = !a ? RED : b ? c1 : m ? c2 : c3; g.lineWidth = !a ? 0.03 : b ? 0.024 : 0.012; const f = !m ? Math.max(r0, 9) : r0; if (f > 31) continue; const [x0, y0] = pol(f, a), [x1, y1] = pol(31.5 * k, a); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
  for (let v = q.a; v < q.b; v += sp[1]) { g.fillStyle = '#fafbf7'; const s = String(v); g.fillRect(-0.04 - s.length * 0.11, -v * q.k - 0.15, s.length * 0.22 + 0.08, 0.3); txt(g, s, 0, v * q.k, 0.31, 800, c1); }
  for (let r = ya + 2.1; r < 30.5; r += 3.6) for (const a of [-30, -20, -10, 10, 20, 30]) { if (Math.abs(r * sind(a)) > 5.4) continue; g.fillStyle = '#fafbf7'; const [x, y] = pol(r, a); g.fillRect(x - 0.2, y - 0.13, 0.4, 0.26); txt(g, Math.abs(a) + '°', a, r, 0.21, 700, '#8a4b12'); } g.restore();
  if (sd === 'L') { const y0 = -GRID0; for (let i = 0; i <= 50; i += 2) { const b = i % 10 === 0; g.strokeStyle = b ? c1 : c3; g.lineWidth = b ? 0.026 : 0.013; g.beginPath(); g.moveTo(-5, y0 + i / 10); g.lineTo(5, y0 + i / 10); g.stroke(); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * i / 10, y0); g.lineTo(s * i / 10, y0 + 5); g.stroke(); } if (b) txt(g, String(i), 0, GRID0 - i / 10, 0.24, 800, i ? c1 : RED); if (b && i) for (const s of [-1, 1]) { g.save(); g.translate(s * i / 10, 0); txt(g, String(i), 0, GRID0 + 0.2, 0.2, 700, c1); g.restore(); } } }
  g.save(); g.translate(-5.45, 0); txt(g, sd, 0, 30.4, 0.6, 800, RED); g.restore(); g.save(); g.translate(4.6, 0); txt(g, sd === 'L' ? '40–300 kt' : '100–750 kt', 0, 30.5, 0.26, 700, RED); g.restore();
  return t.t;
}
const slT = { L: slideTex('L'), H: slideTex('H') }, slM = printed(slT.L), SLIDE = group(BACK); { const b = mesh(new T.BoxGeometry(12, 34, 0.1), [sideM, sideM, sideM, sideM, slM, slM], SLIDE, [0, 14, 0]); b.castShadow = b.receiveShadow = true; }
let slSide = 'L'; function setSlide(sd) { const k = sd === 'H' ? 'H' : 'L'; if (k !== slSide) { slSide = k; slM.map = slT[k]; } }
const cmKt = () => SL[slSide].k;

/* ---------- Leuchtende Marken: Strich über die Ringe, orange = eingestellt, grün = abgelesen ---------- */
const markM = c => new T.MeshBasicMaterial({ color: lin(c), transparent: true, opacity: 0.92, depthWrite: false });
const MARKS = [0, 1].map(i => { const g = group(FLIP); g.position.z = ZA + ZD + 0.05; const m = markM(i ? COL.read : COL.set), bar = mesh(new T.PlaneGeometry(1, 1), m, g), t1 = mesh(new T.CircleGeometry(0.17, 3), m, g), t2 = mesh(new T.CircleGeometry(0.17, 3), m, g); bar.renderOrder = t1.renderOrder = t2.renderOrder = 6; t1.rotation.z = -Math.PI / 2; t2.rotation.z = Math.PI / 2; return { g, bar, t1, t2, m, a: 0, r0: 5.3, r1: 7, on: false }; });
function placeMark(k) { k.g.visible = k.on; if (!k.on) return; k.g.rotation.z = -k.a * D2R; k.bar.scale.set(0.032, k.r1 - k.r0, 1); k.bar.position.y = (k.r0 + k.r1) / 2; k.t1.position.y = k.r1 + 0.1; k.t2.position.y = k.r0 - 0.1; }
const markPt = (k, r) => { const a = k.a * D2R; return FLIP.localToWorld(V(r * Math.sin(a), r * Math.cos(a), ZA + ZD + 0.05)); };

/* ---------- Windseite: Bleistiftkreuz, Linien, Pfeile ---------- */
const pencil = c => new T.MeshBasicMaterial({ color: lin(c) }), DOT = group(ROSE); { const m = pencil(COL.wind); for (const a of [45, -45]) { const b = mesh(new T.PlaneGeometry(0.06, 0.5), m, DOT); b.rotation.z = a * D2R; b.renderOrder = 6; } const c = mesh(new T.RingGeometry(0.2, 0.245, 32), m, DOT); c.renderOrder = 6; }
const LINES = [0, 1].map(() => { const m = mesh(new T.PlaneGeometry(0.05, 1), pencil('#6b3fb5'), ROSE); m.renderOrder = 5; m.visible = false; return m; });
// flacher Pfeil auf dem Rechner, von a nach b (BACK-Koordinaten in cm)
function flat(c, w) { const g = group(BACK), m = new T.MeshStandardMaterial({ color: lin(c), roughness: 0.4, emissive: lin(c), emissiveIntensity: 0.25 }), s = mesh(new T.BoxGeometry(1, 1, 0.07), m, g), h = mesh(new T.CylinderGeometry(0, 1, 1, 3), m, g); h.scale.z = 0.12; g.renderOrder = 7; s.renderOrder = h.renderOrder = 7; g.set = (a, b, z) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), q = Math.min(0.7, L * 0.4); g.position.set(a[0], a[1], z); g.rotation.z = -Math.atan2(dx, dy); s.scale.set(w, Math.max(0.01, L - q), 1); s.position.y = (L - q) / 2; h.scale.set(w * 2, q, 0.05); h.position.y = L - q / 2; g.visible = L > 0.08; }; return g; }
const ARW = { tas: flat(COL.tas, 0.13), wind: flat(COL.wind, 0.13), gs: flat(COL.gs, 0.13), x: flat('#d6246e', 0.13), h: flat(COL.tas, 0.13) };
/* Abgelegter Schieber neben dem Rechner (solange die Rechenseite oben ist) */
const PARK = group(scene, [18.5, 0.06, -14]); { const b = mesh(new T.BoxGeometry(12, 34, 0.1), [sideM, sideM, sideM, sideM, printed(slT.L), sideM], PARK, [0, -14, 0]); PARK.rotation.x = -Math.PI / 2; b.castShadow = b.receiveShadow = true; }
