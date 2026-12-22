/* Schweizer 300C, Teil 10: Kabine mit Plexiglashaube und Türen, Sitze, Rohrrahmen, Heckausleger, Leitwerk, Kufen.
   Umrisse nach Fotos (N6144Q, OK-PIN, D-Hxxx) und den Hauptmassen des Flughandbuchs: Kabinenbreite 1,295 m, Spur 1,993 m, Kufenspitze bis Hecksporn 6,763 m. */
Object.assign(MAT, {
  frame: M(0xeef1f4, { roughness: 0.35, metalness: 0.15 }), skid: M(0x1b1e22, { roughness: 0.5, metalness: 0.35 }), boot: M(0x141517, { roughness: 0.95 }),
  muff: M(0xb4aca3, { roughness: 0.42, metalness: 0.85 }), blade: M(0x2c3036, { roughness: 0.55, metalness: 0.25, side: T.DoubleSide }), tip: M(0xe9c83a, { roughness: 0.5, side: T.DoubleSide }),
  hub: M(0xd8dde2, { roughness: 0.35, metalness: 0.75 }), shell: M(0xf4f5f4, { roughness: 0.4, metalness: 0.03, side: T.DoubleSide }), hose: M(0xd4572b, { roughness: 0.75 }), batt: M(0xc0283a, { roughness: 0.5 }),
  leather: M(0x9a8a72, { roughness: 0.8 }), belt: M(0x17181a, { roughness: 0.9, side: T.DoubleSide }), lens: M(0xffffff, { roughness: 0.1, transparent: true, opacity: 0.85 })
});
/* ---------- Form der Kabine: Schnitte entlang x, oben yt, unten yb, halbe Breite hw ---------- */
const CAB = { x0: 0.04, x1: 1.58, split: 0.90, e: 2.35 };
function smoothTab(t, x) {                        // monotone kubische Kurve durch Stützpunkte
  const n = t.length; if (x <= t[0][0]) return t[0][1]; if (x >= t[n - 1][0]) return t[n - 1][1];
  let i = 0; while (x > t[i + 1][0]) i++;
  const s = k => (t[k + 1][1] - t[k][1]) / (t[k + 1][0] - t[k][0]), m = k => { if (k === 0) return s(0); if (k === n - 1) return s(n - 2); const a = s(k - 1), b = s(k); return a * b <= 0 ? 0 : 2 * a * b / (a + b); };
  const h = t[i + 1][0] - t[i][0], u = (x - t[i][0]) / h, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * t[i][1] + (u3 - 2 * u2 + u) * h * m(i) + (3 * u2 - 2 * u3) * t[i + 1][1] + (u3 - u2) * h * m(i + 1);
}
const cabT = x => x > 1.27 ? 1.07 + (1.83 - 1.07) * Math.pow(Math.max(0, 1 - Math.pow((x - 1.27) / 0.31, 2.1)), 0.62) : smoothTab([[0.04, 2.13], [0.24, 2.21], [0.46, 2.235], [0.7, 2.2], [0.98, 2.08], [1.27, 1.83]], x);
const cabB = x => x > 1.38 ? 1.07 - (1.07 - 0.70) * Math.pow(Math.max(0, 1 - Math.pow((x - 1.38) / 0.2, 2)), 0.6) : smoothTab([[0.04, 1.2], [0.18, 1.0], [0.38, 0.95], [0.52, 0.87], [0.60, 0.74], [0.68, 0.49], [0.78, 0.44], [0.95, 0.455], [1.14, 0.54], [1.38, 0.70]], x);
const cabW = x => x > 1.1 ? 0.575 * Math.pow(Math.max(0, 1 - Math.pow((x - 1.1) / 0.48, 2.3)), 0.52) : smoothTab([[0.04, 0.60], [0.25, 0.638], [0.5, 0.6475], [0.8, 0.633], [1.1, 0.575]], x);
const cabC = x => { const t = cabT(x), b = cabB(x); return clamp(smoothTab([[0.04, 1.5], [0.6, 1.33], [1.2, 1.2], [1.58, 1.07]], x), b, t); };
const cabE = (x, low) => low ? lerp(5, CAB.e, sstep(0.35, 0.95, x)) : CAB.e;            // Querschnitt: unten hinten kantiger, neben der Sitzbank
/* Punkt der Hülle: x und Winkel ph (0 rechts aussen, PI/2 oben, PI links, 3PI/2 unten) */
function cabP(x, ph, off) {
  const c = Math.cos(ph), s = Math.sin(ph), cy = cabC(x), k = 2 / cabE(x, s < 0), w = Math.max(cabW(x) + (off || 0), 0.0005), h = (s > 0 ? cabT(x) - cy : cy - cabB(x)) + (off || 0);
  return V(x, cy + Math.sign(s) * Math.pow(Math.abs(s), k) * Math.max(h, 0), Math.sign(c) * Math.pow(Math.abs(c), k) * w);
}
/* halbe Breite der Hülle auf der Höhe y */
function cabZ(x, y) { const cy = cabC(x), h = y > cy ? cabT(x) - cy : cy - cabB(x), u = Math.min(1, Math.abs(y - cy) / Math.max(h, 1e-4)); const e = cabE(x, y < cy); return cabW(x) * Math.pow(1 - Math.pow(u, e), 1 / e); }

/* ---------- Bemalung und Scheiben: von der Seite aufgelegte Bilder; die Maske entscheidet, was Blech und was Scheibe ist ---------- */
const PJ = { x0: -0.02, x1: 1.62, y0: 0.40, y1: 2.28, W: 1536, H: 1760 };
const pjUV = p => [(p.x - PJ.x0) / (PJ.x1 - PJ.x0), (p.y - PJ.y0) / (PJ.y1 - PJ.y0)];
const DOOR = [[1.13, 0.93], [1.25, 1.24], [1.17, 1.66], [0.93, 1.97], [0.62, 2.10], [0.33, 2.10], [0.2, 1.92], [0.17, 1.12], [0.28, 0.93], [0.44, 0.87], [0.95, 0.85]];
const WIN = { x: 0.65, y: 1.52, a: 0.505, b: 0.375, r: 0.40 };          // Türfenster: Ellipse, oben nach hinten geneigt
function pjCanvas(draw) {
  const c = document.createElement('canvas'); c.width = PJ.W; c.height = PJ.H; const g = c.getContext('2d');
  g.setTransform(PJ.W / (PJ.x1 - PJ.x0), 0, 0, -PJ.H / (PJ.y1 - PJ.y0), -PJ.x0 * PJ.W / (PJ.x1 - PJ.x0), PJ.H + PJ.y0 * PJ.H / (PJ.y1 - PJ.y0)); draw(g); return c;
}
function doorPath(g, k) {                         // geschlossene, runde Kurve durch die Eckpunkte; k verschiebt nach innen
  const cx = 0.68, cy = 1.48, P = DOOR.map(p => [p[0] + (cx - p[0]) * k, p[1] + (cy - p[1]) * k]), n = P.length;
  g.beginPath(); for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (i === 0) { const z = P[n - 1]; g.moveTo((z[0] + a[0]) / 2, (z[1] + a[1]) / 2); } g.quadraticCurveTo(a[0], a[1], m[0], m[1]); } g.closePath();
}
function winPath(g, d) { g.beginPath(); g.ellipse(WIN.x, WIN.y, WIN.b + (d || 0), WIN.a + (d || 0), WIN.r, 0, TAU); }
const COL = { white: '#f2f4f6', blue: '#1d5fd1', sky: '#3ea2ff', line: '#9aa5b1', seal: '#23272c' };
/* Farbflächen für Rumpf und Tür: weiss, unten blau mit hellem Band, das nach hinten ansteigt */
function livery(g) {
  g.fillStyle = COL.white; g.fillRect(-1, 0, 4, 3);
  const band = (dy, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(1.7, 0.80 + dy); g.bezierCurveTo(1.25, 0.72 + dy, 0.95, 0.74 + dy, 0.62, 0.98 + dy); g.bezierCurveTo(0.4, 1.14 + dy, 0.2, 1.22 + dy, -0.1, 1.26 + dy); g.lineTo(-0.1, 0); g.lineTo(1.7, 0); g.closePath(); g.fill(); };
  band(0.05, COL.sky); band(0, COL.blue);
}
const solidBody = g => {                          // alles, was am Rumpf Blech ist
  g.beginPath(); g.rect(-1, 0, 4, CAB.split); g.fill();                                    // Unterschale
  g.beginPath(); g.moveTo(-1, 0); g.lineTo(0.34, 0.85); g.lineTo(0.24, 1.9); g.quadraticCurveTo(0.27, 2.02, 0.36, 2.3); g.lineTo(-1, 2.3); g.closePath(); g.fill();          // hinterer Spant mit Dachbügel
  doorPath(g, -0.05); g.lineWidth = 0.045; g.strokeStyle = '#fff'; g.stroke();             // Türrahmen am Rumpf
};
const bodyMask = pjCanvas(g => { g.fillStyle = '#fff'; solidBody(g); g.globalCompositeOperation = 'destination-out'; doorPath(g, 0.02); g.fill(); });
const doorMask = pjCanvas(g => { g.fillStyle = '#fff'; doorPath(g, 0.004); g.fill(); g.globalCompositeOperation = 'destination-out'; winPath(g); g.fill(); });
const invert = (mask, fn) => { const c = document.createElement('canvas'); c.width = PJ.W >> 1; c.height = PJ.H >> 1; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'destination-out'; g.drawImage(mask, 0, 0, c.width, c.height); if (fn) { g.setTransform(c.width / (PJ.x1 - PJ.x0), 0, 0, -c.height / (PJ.y1 - PJ.y0), -PJ.x0 * c.width / (PJ.x1 - PJ.x0), c.height + PJ.y0 * c.height / (PJ.y1 - PJ.y0)); fn(g); } const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; const q = o.getContext('2d'); q.fillStyle = '#000'; q.fillRect(0, 0, o.width, o.height); q.drawImage(c, 0, 0); return o; };
const bodyGlassA = invert(bodyMask, g => { doorPath(g, 0); g.fill(); });
const doorGlassA = (() => { const c = document.createElement('canvas'); c.width = PJ.W >> 1; c.height = PJ.H >> 1; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.setTransform(c.width / (PJ.x1 - PJ.x0), 0, 0, -c.height / (PJ.y1 - PJ.y0), -PJ.x0 * c.width / (PJ.x1 - PJ.x0), c.height + PJ.y0 * c.height / (PJ.y1 - PJ.y0)); g.fillStyle = '#fff'; winPath(g, 0.004); g.fill(); return c; })();
function skinTex(mask, extra) {
  const c = pjCanvas(g => { livery(g); extra(g); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-in'; g.drawImage(mask, 0, 0); });
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8;
  const small = document.createElement('canvas'); small.width = 256; small.height = 294; const sg = small.getContext('2d'); sg.drawImage(mask, 0, 0, 256, 294); const d = sg.getImageData(0, 0, 256, 294).data;
  t.hole = uv => d[((clamp((1 - uv.y) * 294 | 0, 0, 293)) * 256 + clamp(uv.x * 256 | 0, 0, 255)) * 4 + 3] < 128;      // für das Antippen: hier ist kein Blech
  return t;
}
const rivets = (g, pts) => { g.fillStyle = 'rgba(90,100,112,.55)'; pts.forEach(p => { g.beginPath(); g.arc(p[0], p[1], 0.0035, 0, TAU); g.fill(); }); };
MAT.skinBody = new T.MeshStandardMaterial({ map: skinTex(bodyMask, g => {
  g.lineWidth = 0.004; g.strokeStyle = COL.line; g.beginPath(); g.moveTo(1.62, CAB.split - 0.012); g.lineTo(1.1, CAB.split - 0.012); g.stroke();
  g.lineWidth = 0.012; g.strokeStyle = COL.seal; g.beginPath(); g.moveTo(1.7, CAB.split); g.lineTo(1.0, CAB.split); g.stroke(); doorPath(g, -0.004); g.lineWidth = 0.007; g.stroke();
  const r = []; for (let x = 1.12; x < 1.55; x += 0.04) r.push([x, CAB.split - 0.028]); for (let y = 1.0; y < 2.0; y += 0.045) r.push([0.1, y]); rivets(g, r);
  g.fillStyle = 'rgba(40,46,54,.8)'; g.fillRect(1.0, 0.60, 0.1, 0.012);                                                      // Lufteinlass unten
}), roughness: 0.32, metalness: 0.05, side: T.DoubleSide, alphaTest: 0.5 });
MAT.skinDoor = new T.MeshStandardMaterial({ map: skinTex(doorMask, g => {
  g.lineWidth = 0.02; g.strokeStyle = COL.seal; winPath(g, 0.004); g.stroke();
  g.lineWidth = 0.005; g.strokeStyle = COL.line; doorPath(g, 0.05); g.stroke();
  g.fillStyle = 'rgba(80,90,102,.35)'; [[0.24, 1.17], [0.27, 1.06], [0.33, 0.96]].forEach(p => { g.beginPath(); g.ellipse(p[0], p[1], 0.035, 0.012, 0.1, 0, TAU); g.fill(); });      // Sicken hinten unten
  g.fillStyle = '#59626d'; g.fillRect(0.235, 1.30, 0.07, 0.018); g.fillStyle = '#c4ccd4'; g.fillRect(0.24, 1.304, 0.055, 0.01);           // Griff
}), roughness: 0.32, metalness: 0.05, side: T.DoubleSide, alphaTest: 0.5 });
const glassMat = a => new T.MeshStandardMaterial({ color: lin(0x4b5f70), roughness: 0.05, metalness: 0.25, transparent: true, opacity: 0.3, alphaMap: new T.CanvasTexture(a), alphaTest: 0.14, side: T.DoubleSide, depthWrite: false, envMapIntensity: 1.7 });
MAT.canopy = glassMat(bodyGlassA); MAT.doorGlass = glassMat(doorGlassA);
MAT.bulk = MAT.baffle.clone(); const HULLSKINS = [MAT.skinBody, MAT.skinDoor, MAT.bulk], PANES = [MAT.canopy, MAT.doorGlass];
const cabX = []; for (let i = 0; i <= 64; i++) { const u = i / 64; cabX.push(CAB.x0 + (CAB.x1 - CAB.x0) * Math.sin(u * PI / 2 * 0.999)); }
const P_FUS = part('fuselage', 'airframe'), P_CANOPY = part('canopy', 'cabin'), P_DOORS = part('doors', 'cabin');
const doorHinge = {};
(function () {
  const ring = (x, a0, a1, n) => { const r = []; for (let j = 0; j < n; j++) r.push(cabP(x, a0 + (a1 - a0) * j / n)); return r; };
  const hull = loft(cabX.map(x => ring(x, 0, TAU, 72)), { uvf: pjUV });
  P_FUS.g.add(mesh(hull, MAT.skinBody)); const gl = mesh(hull, MAT.canopy); gl.renderOrder = 6; P_CANOPY.g.add(gl);
  /* Türen: derselbe Hüllenteil, 3 mm weiter aussen, vorn angeschlagen */
  [1, -1].forEach(s => {
    const xs = []; for (let i = 0; i <= 30; i++) xs.push(0.14 + i / 30 * 1.14);
    const geo = loft(xs.map(x => { const r = []; for (let j = 0; j <= 30; j++) r.push(cabP(x, s > 0 ? -1.35 + 2.75 * j / 30 : PI - 1.4 + 2.75 * j / 30, 0.006)); return r; }), { open: true, uvf: pjUV });
    const h = hinge(V(1.13, 0.96, s * (cabZ(1.13, 0.96) + 0.004)), V(1.17, 1.62, s * (cabZ(1.17, 1.62) + 0.004)), V(-1, 0, 0));
    h.add(geo); const m = mesh(geo, MAT.skinDoor), w = mesh(geo, MAT.doorGlass); m.userData.keep = w.userData.keep = true; w.renderOrder = 7; h.pivot.add(m, w);
    P_DOORS.g.add(h.g); doorHinge[s] = h.pivot;
  });
  /* Rückwand und Sitzschale: schliesst die Kabine gegen den Motorraum ab */
  const back = ring(0.075, 0, TAU, 48); const sh = loft([back.map(p => V(p.x, 1.5 + (p.y - 1.5) * 0.02, p.z * 0.02)), back.map(p => V(p.x, p.y, p.z * 0.985))], {});
  P_FUS.g.add(mesh(sh, MAT.bulk));
  /* Streben der Haube: Mittelstrebe, Querbogen und Rand unten */
  const bow = []; for (let i = 0; i <= 28; i++) { const x = lerp(0.3, 1.578, Math.sin(i / 28 * PI / 2)); bow.push(V(x, cabT(x) - 0.004, 0)); }
  for (let y = 1.05; y > CAB.split; y -= 0.03) { let x = 1.58; while (cabB(x) > y && x > 1.2) x -= 0.004; bow.push(V(x, y, 0)); }
  P_CANOPY.g.add(mesh(sweep(bow, 0.0085, 6), MAT.black));
  const cross = []; for (let i = -20; i <= 20; i++) { const f = i / 20, a = f * PI / 2, z = Math.sin(a) * 0.535; let x = 1.57; while (cabZ(x, 1.40) < Math.abs(z) || cabT(x) < 1.405) { x -= 0.004; if (x < 0.8) break; } cross.push(V(x - 0.004, 1.40, z)); }
  P_CANOPY.g.add(mesh(sweep(cross, 0.0085, 6), MAT.black));
  /* Staurohr und Nase unten */
  P_FUS.g.add(rod(V(1.32, 0.665, 0.1), V(1.42, 0.60, 0.1), 0.006, MAT.steel, 8), rod(V(1.42, 0.60, 0.1), V(1.56, 0.60, 0.1), 0.006, MAT.steel, 8));
  /* Libellenfaden (Wollfaden) vor der Haube */
  P_CANOPY.g.add(rod(V(1.4, 1.72, 0), V(1.33, 1.83, 0), 0.0025, MAT.red, 5));
  /* Temperaturfühler im Dach */
  P_CANOPY.g.add(rod(V(0.62, 2.21, 0.12), V(0.62, 2.29, 0.12), 0.004, MAT.steel, 6));
})();

/* ---------- Kabine innen: Boden, Sitzbank, Gurte ---------- */
const P_FLOOR = part('floor', 'cabin'), P_SEATS = part('seats', 'cabin');
const FLOORY = 0.735;
(function () {
  const pts = []; for (let i = 0; i <= 22; i++) { const x = lerp(0.63, 1.36, i / 22); pts.push([x, cabZ(x, FLOORY) - 0.012]); }
  const s = new T.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); pts.slice().reverse().forEach(p => s.lineTo(p[0], -p[1])); s.closePath();
  const g = new T.ExtrudeGeometry(s, { depth: 0.014, bevelEnabled: false }); g.rotateX(PI / 2); P_FLOOR.g.add(mesh(g, MAT.floor, 0, FLOORY, 0));
  for (let i = -5; i <= 5; i++) P_FLOOR.g.add(box(0.46, 0.003, 0.008, MAT.dark, 0.95, FLOORY + 0.0015, i * 0.085));
  /* Sitzbank: drei Plätze, Kasten aus Blech, Polster */
  const low = (x, z) => { let y = cabB(x) + 0.012; while (cabZ(x, y) - 0.014 < Math.abs(z) && y < 1.3) y += 0.004; return y; };              // tiefster Punkt in der Hülle an der Stelle x, z
  const pan = []; for (let i = 0; i <= 20; i++) { const z = lerp(-0.535, 0.535, i / 20), r = []; [0.18, 0.3, 0.42, 0.54, 0.6].forEach(x => r.push(V(x, Math.min(1.05, low(x, z)), z))); r.push(V(0.64, Math.max(FLOORY, Math.min(1.05, low(0.64, z))), z), V(0.665, 1.06, z), V(0.18, 1.06, z)); pan.push(r); }
  P_SEATS.g.add(mesh(loft(pan, { capA: true, capB: true, solid: true }), MAT.baffle));
  const cush = (z, w) => {
    const seat = []; for (let i = 0; i <= 8; i++) { const t = i / 8, zz = z - w / 2 + w * t, b = 0.02 * Math.pow(Math.abs(2 * t - 1), 4), r = []; [[0.18, 1.045], [0.18, 1.115], [0.3, 1.128], [0.5, 1.142], [0.66, 1.15], [0.7, 1.12], [0.69, 1.07]].forEach(p => r.push(V(p[0], p[1] - (p[1] > 1.1 ? b : 0), zz))); seat.push(r); }
    P_SEATS.g.add(mesh(loft(seat, { capA: true, capB: true, solid: true }), MAT.leather));
    const bk = []; for (let i = 0; i <= 8; i++) { const t = i / 8, zz = z - w / 2 + w * t, b = 0.022 * Math.pow(Math.abs(2 * t - 1), 4), r = []; [[0.12, 1.1], [0.27, 1.12], [0.275, 1.25], [0.25, 1.45], [0.225, 1.66], [0.19, 1.72], [0.12, 1.72]].forEach(p => r.push(V(p[0] - (p[0] > 0.15 ? b : 0), p[1], zz))); bk.push(r); }
    P_SEATS.g.add(mesh(loft(bk, { capA: true, capB: true, solid: true }), MAT.leather));
    [0.22, 0.42, 0.62].forEach(k => P_SEATS.g.add(rod(V(0.277 - k * 0.07, 1.12 + k * 0.85, z - w * 0.42), V(0.277 - k * 0.07, 1.12 + k * 0.85, z + w * 0.42), 0.0022, MAT.seat, 5)));
    [-1, 1].forEach(d => P_SEATS.g.add(mesh(sweep(rline([V(0.13, 1.86, z + d * 0.07), V(0.19, 1.735, z + d * 0.085), V(0.262, 1.62, z + d * 0.09), V(0.296, 1.2, z + d * 0.12), V(0.33, 1.155, z + d * 0.04)], 0.03), 0.0075, 5), MAT.black)));      // Schultergurte
    P_SEATS.g.add(mesh(sweep(rline([V(0.24, 1.12, z - w * 0.45), V(0.36, 1.15, z - 0.05), V(0.36, 1.15, z + 0.05), V(0.24, 1.12, z + w * 0.45)], 0.05), 0.0085, 5), MAT.black), box(0.045, 0.014, 0.05, MAT.steel, 0.36, 1.156, z));
  };
  cush(-0.355, 0.335); cush(0, 0.35); cush(0.355, 0.335);
})();

/* ---------- Rohrrahmen (Fachwerk) ---------- */
const FR = { FL: [0.68, 0.43, 0.44], AL: [-0.49, 0.43, 0.44], U: [0.09, 1.04, 0.42], B: [-0.92, LINE.at(-0.92), 0.105], MT: [0, 1.97, 0.055] };
const P_FRAME = part('frame', 'airframe'), P_BOOM = part('tailboom', 'airframe'), P_BSTRUT = part('boom-struts', 'airframe');
const boomY = x => LINE.at(x), boomR = x => lerp(0.088, 0.066, clamp((-0.86 - x) / 3.7, 0, 1));
(function () {
  const q = (k, s) => V(FR[k][0], FR[k][1], FR[k][2] * s), T2 = (a, b, r) => P_FRAME.g.add(rod(a, b, r || 0.0165, MAT.frame, 12)), ends = [];
  [1, -1].forEach(s => {
    T2(q('FL', s), q('U', s), 0.019); T2(q('U', s), q('AL', s), 0.019); T2(q('AL', s), q('B', s), 0.017); T2(q('U', s), q('B', s), 0.015); T2(q('B', s), q('MT', s), 0.014);
    T2(q('U', s), V(0.02, 1.42, s * 0.05), 0.014); T2(q('FL', s), V(1.12, 0.62, s * 0.36), 0.012); T2(q('FL', s), V(0.52, 0.90, s * 0.42), 0.011);
    P_FRAME.g.add(box(1.2, 0.036, 0.036, MAT.skid, 0.095, 0.425, s * 0.44));                                   // unterer Längsträger, schwarz
    ends.push(q('FL', s), q('AL', s), q('U', s), q('B', s));
  });
  T2(q('U', 1), q('U', -1), 0.015); T2(q('FL', 1), q('FL', -1), 0.015); T2(q('AL', 1), q('AL', -1), 0.015); T2(q('FL', 1), q('AL', -1), 0.011); T2(q('FL', -1), q('AL', 1), 0.011);
  ends.forEach(p => P_FRAME.g.add(ball(0.028, MAT.frame, p.x, p.y, p.z, 10)));
  [-0.9, -1.02].forEach(x => P_FRAME.g.add(mesh(revolve([[0.086, x - 0.012], [0.104, x - 0.012], [0.104, x + 0.012], [0.086, x + 0.012]], { axis: 'x', seg: 26 }), MAT.frame, 0, 0, 0).translateY(LINE.at(x))));
  /* Heckausleger: Schalenbauweise aus Aluminium */
  const xs = [-0.86, -1.6, -2.3, -3.0, -3.7, -4.3, -4.5], texB = side => canvasTex(2048, 128, (g, W, H) => {
    g.fillStyle = COL.white; g.fillRect(0, 0, W, H);
    [0, 0.2, 0.395, 0.59, 0.78, 0.945].forEach(u => { g.fillStyle = 'rgba(110,120,132,.55)'; g.fillRect(u * W, 0, 2, H); });
    for (let x = 0; x < W; x += 13) { g.fillStyle = 'rgba(95,105,117,.35)'; g.fillRect(x, H * 0.02, 3, 3); g.fillRect(x, H * 0.5, 3, 3); }
    g.fillStyle = COL.blue; g.fillRect(0.945 * W, 0, 0.055 * W, H); g.fillStyle = COL.sky; g.fillRect(0.93 * W, 0, 0.015 * W, H);
  });
  const rings = xs.map(x => { const r = []; for (let j = 0; j < 32; j++) { const a = j / 32 * TAU; r.push(V(x, boomY(x) + boomR(x) * Math.sin(a), boomR(x) * Math.cos(a))); } return r; });
  MAT.boom = new T.MeshStandardMaterial({ map: texB(), roughness: 0.33, metalness: 0.08, side: T.DoubleSide });
  const gb = loft(rings, { capB: true }); P_BOOM.g.add(mesh(gb, MAT.boom));
  /* Schriftzug auf beiden Seiten: eigene, knapp aufliegende Fläche */
  const lt = canvasTex(1024, 128, (g, W, H) => { g.clearRect(0, 0, W, H); g.fillStyle = COL.blue; g.font = '800 104px Inter, Arial, Helvetica, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ATPLReady', W / 2, H / 2 + 6); });
  MAT.decal = new T.MeshStandardMaterial({ map: lt, transparent: true, roughness: 0.35, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  [1, -1].forEach(s => {
    const R = []; for (let i = 0; i <= 8; i++) { const u = i / 8, x = s > 0 ? lerp(-3.42, -2.42, u) : lerp(-2.42, -3.42, u), r = []; for (let j = 0; j <= 8; j++) { const a = lerp(-0.85, 0.85, j / 8); r.push(V(x, boomY(x) + (boomR(x) + 0.0015) * Math.sin(a), s * (boomR(x) + 0.0015) * Math.cos(a))); } R.push(r); }
    const g = loft(R, { open: true }), uv = g.attributes.uv; for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) uv.setXY(i * 9 + j, i / 8, j / 8);
    const m = mesh(g, MAT.decal); m.renderOrder = 2; P_BOOM.g.add(m);
  });
  MAT.decal.side = T.DoubleSide;
  /* Streben vom Rahmen zum Heckausleger */
  [1, -1].forEach(s => P_BSTRUT.g.add(rod(q('AL', s), V(-2.12, boomY(-2.12) - 0.07, s * 0.045), 0.0225, MAT.frame, 14)));
  P_BSTRUT.g.add(mesh(revolve([[0.082, -2.17], [0.088, -2.17], [0.088, -2.07], [0.082, -2.07]], { axis: 'x', seg: 26 }), MAT.frame, 0, boomY(-2.12), 0));
})();

/* ---------- Leitwerk: Höhenflosse rechts mit 35° V-Stellung, Seitenflosse unten, Hecksporn ---------- */
const P_HSTAB = part('stabilizer', 'airframe'), P_FIN = part('fin', 'airframe'), P_TSKID = part('tail-skid', 'airframe');
/* Profil NACA 0015: halbe Dicke an der Stelle u (0 vorn, 1 hinten), Anteil der Tiefe */
const naca = u => 0.75 * (0.2969 * Math.sqrt(u) - 0.126 * u - 0.3516 * u * u + 0.2843 * u * u * u - 0.1036 * u * u * u * u);
function foil(n) { const r = []; for (let i = 0; i <= n; i++) { const u = (1 - Math.cos(i / n * PI)) / 2; r.push([1 - u, naca(1 - u)]); } for (let i = 1; i < n; i++) { const u = (1 - Math.cos(i / n * PI)) / 2; r.push([u, -naca(u)]); } return r; }
/* Flosse: secs = [Fusspunkt der Nase, Tiefe], up = Richtung der Dicke, back = Richtung der Tiefe */
function surface(secs, back, up, n) { const F = foil(n || 10); return loft(secs.map(s => F.map(f => s[0].clone().addScaledVector(back, f[0] * s[1]).addScaledVector(up, f[1] * s[1] * (s[2] || 1)))), { capA: true, capB: true, solid: true }); }
(function () {
  const d = 35 * D2R, inc = -9.8 * D2R, out = V(0, Math.sin(d), Math.cos(d)), n0 = V(0, Math.cos(d), -Math.sin(d));
  const back = V(-Math.cos(inc), 0, 0).addScaledVector(n0, -Math.sin(inc)).normalize(), up = n0.clone().multiplyScalar(Math.cos(inc)).add(V(Math.sin(inc), 0, 0).multiplyScalar(-1)).normalize();
  const root0 = V(-4.13, boomY(-4.3) + 0.01, 0.04), secs = [0, 0.04, 0.762].map(t => [root0.clone().addScaledVector(out, t), 0.322]);
  P_HSTAB.g.add(mesh(surface(secs.slice(1), back, up), MAT.shell), rod(root0.clone().addScaledVector(back, 0.1), root0.clone().addScaledVector(back, 0.1).addScaledVector(out, 0.2), 0.018, MAT.steel, 10));
  const tipP = secs[2][0]; P_HSTAB.g.add(mesh(surface([[tipP.clone().addScaledVector(out, -0.07), 0.3245], [tipP.clone().addScaledVector(out, 0.002), 0.3245]], back, up).translate(0, 0, 0), MAT.surfBlue));
  for (let i = 1; i < 9; i++) { const c = root0.clone().addScaledVector(out, 0.04 + i * 0.076); [1, -1].forEach(k => P_HSTAB.g.add(rod(c.clone().addScaledVector(back, 0.05).addScaledVector(up, k * naca(0.155) * 0.322 * 1.02), c.clone().addScaledVector(back, 0.26).addScaledVector(up, k * naca(0.8) * 0.322 * 1.1), 0.0025, MAT.shell, 5))); }      // Sicken
  /* Seitenflosse: Wurzel 447 mm, Spitze 216 mm, Höhe 661 mm, nach hinten gepfeilt */
  const y0 = x => boomY(x) - boomR(x) * 0.7, a = V(-3.36, y0(-3.4), 0), b = V(-3.74, y0(-3.4) - 0.655, 0), bk = V(-1, 0.04, 0).normalize(), side = V(0, 0, 1);
  P_FIN.g.add(mesh(surface([[a, 0.447, 0.8], [b, 0.216, 0.8]], bk, side), MAT.shell));
  const mid = a.clone().lerp(b, 0.9); P_FIN.g.add(mesh(surface([[mid, 0.241, 0.85], [b.clone().add(V(-0.001, -0.002, 0)), 0.219, 0.85]], bk, side), MAT.surfBlue));
  for (let i = 1; i < 8; i++) { const p = a.clone().lerp(b, i / 9), c = lerp(0.447, 0.216, i / 9); [1, -1].forEach(k => P_FIN.g.add(rod(p.clone().addScaledVector(bk, c * 0.12).add(V(0, 0, k * naca(0.12) * c * 0.8)), p.clone().addScaledVector(bk, c * 0.86).add(V(0, 0, k * naca(0.86) * c * 0.9)), 0.0025, MAT.shell, 5))); }
  /* Hecksporn: gebogenes Rohr unter dem Heckrotor */
  P_TSKID.g.add(mesh(sweep(rline([V(-4.42, boomY(-4.42) - 0.05, 0), V(-4.46, 1.42, 0), V(-4.55, 1.2, 0), V(-4.7, 1.06, 0), V(-4.86, 1.03, 0)], 0.12, 7), 0.0125, 10), MAT.frame), ball(0.018, MAT.red, -4.86, 1.03, 0, 10));
})();

/* ---------- Kufenlandegestell mit vier hydraulischen Dämpfern ---------- */
const P_SKIDS = part('skids', 'gear'), P_XBEAM = part('cross-beams', 'gear'), P_DAMP = part('dampers', 'gear');
const SK = { z: 0.9965, xf: 0.62, xa: -0.47, front: 1.90, aft: -0.86 };
(function () {
  [1, -1].forEach(s => {
    const z = s * SK.z;
    P_SKIDS.g.add(mesh(sweep(rline([V(SK.aft, 0.03, z), V(1.45, 0.03, z), V(1.70, 0.06, z), V(SK.front, 0.175, z)], 0.25, 8), 0.0275, 14), MAT.skid));
    P_SKIDS.g.add(ball(0.0275, MAT.skid, SK.aft, 0.03, z, 12), ball(0.0275, MAT.skid, SK.front, 0.175, z, 12));
    [1.15, 0.5, -0.6].forEach(x => P_SKIDS.g.add(box(0.28, 0.008, 0.045, MAT.steel, x, 0.006, z)));             // Verschleissplatten
    [-0.2, -0.05].forEach(x => P_SKIDS.g.add(rod(V(x, 0.03, z), V(x, 0.075, z), 0.008, MAT.steel, 8)));         // Bolzen für die Transporträder
    [SK.xf, SK.xa].forEach(x => {
      const foot = V(x, 0.055, z), knee = V(x, 0.15, s * 0.905), top = V(x + 0.02, 0.405, s * 0.70);
      P_XBEAM.g.add(rod(V(x, 0.36, s * 0.16), knee, 0.0215, MAT.skid, 12), rod(knee, foot, 0.024, MAT.skid, 12), box(0.09, 0.03, 0.07, MAT.skid, x, 0.062, z));           // Fussrohr zur Kufe
      P_XBEAM.g.add(rod(V(x, 0.36, s * 0.16), V(x > 0 ? x - 0.55 : x + 0.55, 0.10, z), 0.014, MAT.skid, 10));   // Schrägstrebe nach vorn oder hinten
      const d = top.clone().sub(knee); P_DAMP.g.add(rod(knee, knee.clone().addScaledVector(d, 0.45), 0.016, MAT.chrome, 12), rod(knee.clone().addScaledVector(d, 0.42), top, 0.027, MAT.boot, 14));
      for (let i = 0; i < 6; i++) { const c = knee.clone().addScaledVector(d, 0.47 + i * 0.075), e = c.clone().addScaledVector(d, 0.03); P_DAMP.g.add(rod(c, e, 0.036, MAT.boot, 14)); }          // Faltenbalg
      P_DAMP.g.add(ball(0.022, MAT.steel, top.x, top.y, top.z, 10), ball(0.02, MAT.steel, knee.x, knee.y, knee.z, 10));
    });
  });
  [SK.xf + 0.02, SK.xa + 0.02].forEach(x => P_XBEAM.g.add(rod(V(x, 0.405, -0.71), V(x, 0.405, 0.71), 0.0255, MAT.skid, 14)));
  [SK.xf, SK.xa].forEach(x => P_XBEAM.g.add(rod(V(x, 0.36, -0.17), V(x, 0.36, 0.17), 0.02, MAT.skid, 10)));
})();
function setDoors(k) { doorHinge[1].rotation.z = -1.25 * k; doorHinge[-1].rotation.z = 1.25 * k; }
