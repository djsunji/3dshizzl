// Löschfahrzeug nach dem Vorbild des Rosenbauer Panther 6x6: 11,9 × 3,0 × 3,65 m, Nase nach +x.
const TM = {
  red: mStd('#c00d16', { roughness: 0.24, metalness: 0.1, envMapIntensity: 1.25 }), dk: mStd('#16191d', { roughness: 0.72 }), rub: mStd('#1b1c1e', { roughness: 0.92 }), lime: mStd('#d3ea25', { roughness: 0.4, emissive: '#5c6800', emissiveIntensity: 0.3 }), gl: mStd('#0b1218', { roughness: 0.04, metalness: 0.6, envMapIntensity: 1.5 }),
  al: mStd('#aab2ba', { roughness: 0.36, metalness: 0.75 }), wh: mStd('#eef1f4', { roughness: 0.5 }), hub: mStd('#c3c8cd', { roughness: 0.3, metalness: 0.8 }), gap: mStd('#3a0307', { roughness: 0.9 }), tread: mStd('#6d747b', { roughness: 0.6, metalness: 0.6 }),
  lamp: mStd('#ffffff', { roughness: 0.1, emissive: '#fff4d8', emissiveIntensity: 1.3 }), beac: mStd('#2a5cff', { roughness: 0.12, emissive: '#2a5cff', emissiveIntensity: 0.6 }), tail: mStd('#d01018', { roughness: 0.2, emissive: '#c00810', emissiveIntensity: 0.6 }), amb: mStd('#ff9d1c', { roughness: 0.2, emissive: '#ff8a00', emissiveIntensity: 0.5 }), yel: mStd('#e8c51a', { roughness: 0.45 }),
};
const TEX = {
  // Rollläden aus Aluminium mit Griffstange
  shut: new T.MeshStandardMaterial({ roughness: 0.38, metalness: 0.7, map: canvasTex(256, 256, (g, w, h) => { for (let i = 0; i < 16; i++) { const y = i * 16, q = g.createLinearGradient(0, y, 0, y + 16); q.addColorStop(0, '#e3e7ea'); q.addColorStop(0.55, '#b9c0c6'); q.addColorStop(0.86, '#868e96'); q.addColorStop(1, '#4a5158'); g.fillStyle = q; g.fillRect(0, y, w, 16); } g.fillStyle = '#2a2f35'; g.fillRect(28, h - 26, w - 56, 9); g.fillStyle = '#dfe4e8'; g.fillRect(28, h - 26, w - 56, 3); }).t }),
  // Heck: Warnstreifen im Winkel
  chev: new T.MeshStandardMaterial({ roughness: 0.42, map: canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#c00d16'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d3ea25'; g.lineWidth = 38; for (let k = -2; k < 9; k++) { g.beginPath(); g.moveTo(-20, k * 84 + 200); g.lineTo(w / 2, k * 84 - 60); g.lineTo(w + 20, k * 84 + 200); g.stroke(); } }).t }),
  // Warnkaro am Band der Seite
  band: new T.MeshStandardMaterial({ roughness: 0.4, map: canvasTex(1024, 48, (g, w, h) => { g.fillStyle = '#d3ea25'; g.fillRect(0, 0, w, h); g.fillStyle = '#f4f7f8'; g.fillRect(0, 0, w, 6); g.fillRect(0, h - 6, w, 6); }).t }),
};
const txtM = (s, w, h, px, c) => { const t = canvasTex(w, h, g => { g.fillStyle = c || '#fff'; g.font = '800 ' + px + 'px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, w / 2, h / 2 + px * 0.05); }).t; return new T.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); };
const WORDM = txtM('AIRPORT FIRE', 768, 128, 98), ROOFM = [1, 2, 3].map(n => txtM(String(n), 128, 128, 116));
// Fläche aus einem Gitter: f(u, v) gibt den Punkt, mit glatten Normalen
function sheet(nu, nv, f, m, parent) {
  const P = [], I = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(...f(i / nu, j / nv)); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return mesh(g, m, parent);
}
// Rad: runder Reifen mit Stollen, Felge mit Bolzen
const WHEEL = (() => {
  const R0 = 0.72, w = 0.25, tire = [new T.LatheGeometry([[0.40, -w * 0.9], [0.50, -w], [0.62, -w * 1.02], [0.69, -w * 0.86], [0.70, 0], [0.69, w * 0.86], [0.62, w * 1.02], [0.50, w], [0.40, w * 0.9]].map(p => new T.Vector2(p[0], p[1])), 40).rotateX(Math.PI / 2)];
  for (let k = 0; k < 30; k++) for (const s of [-1, 1]) tire.push(new T.BoxGeometry(0.045, 0.10, w * 0.92).rotateY(s * 0.35).translate(0, R0 - 0.045, s * w * 0.5).rotateZ((k + (s > 0 ? 0.5 : 0)) / 30 * TAU));
  const rim = [new T.LatheGeometry([[0.41, -0.24], [0.42, 0.24], [0.385, 0.25], [0.35, 0.16], [0.22, 0.10], [0.20, 0.20], [0.13, 0.24], [0, 0.25]].map(p => new T.Vector2(p[0], p[1])), 32).rotateX(Math.PI / 2)]; const bolt = []; for (let k = 0; k < 10; k++) bolt.push(new T.CylinderGeometry(0.02, 0.02, 0.05, 6).rotateX(Math.PI / 2).translate(Math.cos(k * TAU / 10) * 0.275, Math.sin(k * TAU / 10) * 0.275, 0.135)); const red = [new T.TorusGeometry(0.385, 0.012, 6, 32).translate(0, 0, 0.255)];
  return { tire: merge(tire), rim: merge(rim), bolt: merge(bolt), red: merge(red) };
})();
const RIMM = mStd('#c3c8cd', { roughness: 0.3, metalness: 0.8, side: T.DoubleSide }), REDD = mStd('#c00d16', { roughness: 0.24, metalness: 0.1, envMapIntensity: 1.25, side: T.DoubleSide }), GLD = mStd('#0b1218', { roughness: 0.04, metalness: 0.6, envMapIntensity: 1.5, side: T.DoubleSide }), DKD = mStd('#16191d', { roughness: 0.7, side: T.DoubleSide });
const softT = canvasTex(128, 64, (g, w, h) => { const d = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = Math.min(1, Math.min(x, w - 1 - x) / 14) * Math.min(1, Math.min(y, h - 1 - y) / 14), i = 4 * (y * w + x); d.data[i + 3] = 255 * a * a * (3 - 2 * a); } g.putImageData(d, 0, 0); }).t;
function mkTruck(no) {
  const g = group(LAND), wheels = [], bx = (l, h, w, m, x, y, z) => mesh(new T.BoxGeometry(l, h, w), m, g, [x, y, z || 0]), cy = (r1, r2, h, m, x, y, z, rot, n) => mesh(new T.CylinderGeometry(r1, r2, h, n || 14), m, g, [x, y, z], rot);
  const plane = (w, h, m, x, y, z, ry) => { const p = mesh(new T.PlaneGeometry(w, h), m, g, [x, y, z], [0, ry, 0]); return p; };
  /* Aufbau: Querschnitt mit runden Dachkanten, längs gezogen */
  { const s = new T.Shape(), W = 1.4, r = 0.26; s.moveTo(-W, 1.2); s.lineTo(W, 1.2); s.lineTo(W, 3.3 - r); s.quadraticCurveTo(W, 3.3, W - r, 3.3); s.lineTo(-W + r, 3.3); s.quadraticCurveTo(-W, 3.3, -W, 3.3 - r); s.closePath(); const q = new T.ExtrudeGeometry(s, { depth: 7.95, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 3, curveSegments: 8 }); q.rotateY(Math.PI / 2); q.translate(-5.6, 0, 0); mesh(q, TM.red, g); }
  /* Kabine: Bug aus einem gebogenen Profil, grosse Scheibe, leicht eingezogene Seiten */
  const PR = [[5.62, 0.74], [5.84, 0.92], [5.90, 1.2], [5.90, 1.5], [5.87, 1.8], [5.80, 2.1], [5.68, 2.45], [5.52, 2.82], [5.34, 3.14], [5.20, 3.30], [4.95, 3.41], [4.55, 3.47]], RO = 9;
  const at = v => { const q = v * (PR.length - 1), i = Math.min(PR.length - 2, Math.floor(q)), k = q - i; return [lerp(PR[i][0], PR[i + 1][0], k), lerp(PR[i][1], PR[i + 1][1], k)]; }, zs = y => 1.47 - 0.11 * smooth(y, 1.8, 3.5) - 0.05 * smooth(y, 1.1, 0.7), fx = (x, u) => x - 0.40 * Math.pow(Math.abs(u), 4.5), xAt = y => { for (let i = 0; i < PR.length - 1; i++) if (y <= PR[i + 1][1]) return lerp(PR[i][0], PR[i + 1][0], (y - PR[i][1]) / (PR[i + 1][1] - PR[i][1])); return 4.55; };
  const front = (y0, y1, m, off, u0, u1) => sheet(28, 8, (a, b) => { const y = lerp(y0, y1, b), u = lerp(u0 === undefined ? -1 : u0, u1 === undefined ? 1 : u1, a); return [fx(xAt(y), u) + off, y, -u * (zs(y) + off * 0.6)]; }, m, g);
  front(0.74, 1.12, DKD, 0.05); front(1.12, 1.80, REDD, 0); front(1.80, 3.22, GLD, 0.0); front(3.22, 3.47, REDD, 0.0);
  front(1.785, 1.845, DKD, 0.02); front(3.15, 3.22, DKD, 0.03); front(3.22, 3.27, REDD, 0.09); front(1.86, 3.14, DKD, 0.018, -0.015, 0.015);                     // Dichtung, Sonnenblende, Mittelsteg
  sheet(28, 3, (a, b) => { const u = lerp(-1, 1, a), z = -u * zs(3.47); return [lerp(2.55, fx(4.55, u), b), 3.47, z]; }, REDD, g).geometry.index.array.reverse();
  const side = (sd, y0, y1, xa, xb, m, off, nv) => { const f = (a, b) => { const y = lerp(y0, y1, b), x0 = typeof xa === 'function' ? xa(y) : xa, x1 = typeof xb === 'function' ? xb(y) : xb; return [lerp(x0, x1, sd > 0 ? a : 1 - a), y, sd * (zs(y) + off)]; }; return sheet(6, nv || 12, f, m, g); }, fr = d => y => fx(xAt(y), 1) - d;
  for (const sd of [-1, 1]) {
    side(sd, 0.78, 3.47, 2.55, fr(0), REDD, 0, 40); side(sd, 1.92, 3.12, 2.82, 3.78, GLD, 0.012); side(sd, 1.92, 3.12, 3.92, fr(0.22), GLD, 0.012); side(sd, 1.80, 3.22, fr(0.10), fr(0), GLD, 0.004);
    for (const [xa, xb, ya, yb] of [[2.74, 2.76, 1.0, 3.2], [3.84, 3.86, 1.7, 3.2], [4.72, 4.74, 1.0, 1.9], [2.74, 4.95, 3.19, 3.21]]) side(sd, ya, yb, xa, xb, DKD, 0.006, 2);                                       // Türfugen
    for (const x of [3.05, 4.05]) { bx(0.24, 0.05, 0.05, TM.al, x, 1.80, sd * 1.50); } side(sd, 1.60, 1.74, 2.56, fr(0.02), TM.lime, 0.009, 2);
    // Spiegel am Ausleger, Kotflügel, Tritte, Leuchten
    cy(0.022, 0.022, 0.62, TM.dk, 5.42, 3.05, sd * 1.58, [Math.PI / 2, 0, 0], 8); bx(0.12, 0.62, 0.34, TM.dk, 5.44, 2.72, sd * 1.84); bx(0.02, 0.36, 0.26, TM.gl, 5.375, 2.82, sd * 1.84); bx(0.02, 0.16, 0.26, TM.gl, 5.375, 2.53, sd * 1.84);
    for (const [x, y] of [[4.75, 0.55], [4.75, 0.85]]) bx(0.5, 0.05, 0.3, TM.tread, x, y, sd * 1.3);
    bx(0.10, 0.17, 0.60, TM.dk, 5.62, 1.42, sd * 1.02).rotation.y = -sd * 0.22; for (const k of [-0.18, 0.04, 0.22]) { const l = cy(k > 0.2 ? 0.05 : 0.072, k > 0.2 ? 0.05 : 0.072, 0.05, k > 0.2 ? TM.amb : TM.lamp, 5.69 - (k + 0.18) * 0.22, 1.42, sd * (1.02 + k), [0, 0, Math.PI / 2], 18); } cy(0.07, 0.07, 0.06, TM.lamp, 5.80, 0.93, sd * 0.86, [0, 0, Math.PI / 2], 16);
    // Rollläden mit Rahmen, Fächer darunter, Band, Schrift
    for (const x of [-4.62, -2.80, -0.98]) { bx(1.72, 1.24, 0.03, TM.al, x, 2.43, sd * 1.484); plane(1.62, 1.14, TEX.shut, x, 2.43, sd * 1.503, sd > 0 ? 0 : Math.PI); }
    bx(7.98, 0.17, 0.014, TM.lime, -1.62, 1.68, sd * 1.484); bx(7.98, 0.025, 0.016, TM.wh, -1.62, 1.78, sd * 1.484); bx(7.98, 0.025, 0.016, TM.wh, -1.62, 1.58, sd * 1.484);
    plane(2.1, 0.36, WORDM, 1.16, 2.72, sd * 1.488, sd > 0 ? 0 : Math.PI); plane(0.62, 0.62, ROOFM[no], 1.16, 2.18, sd * 1.488, sd > 0 ? 0 : Math.PI);
    for (const x of [-0.45, 0.75, 1.85]) { bx(1.02, 0.44, 0.02, TM.al, x, 1.33, sd * 1.485); bx(0.3, 0.04, 0.05, TM.dk, x, 1.44, sd * 1.50); } for (const x of [-5.4, -1.0, 2.3]) bx(0.12, 0.05, 0.03, TM.amb, x, 1.88, sd * 1.49);
    bx(3.2, 0.42, 0.5, TM.dk, 0.75, 0.86, sd * 1.15); bx(3.1, 0.04, 0.3, TM.tread, 0.75, 1.09, sd * 1.36); bx(0.9, 0.4, 0.5, TM.dk, -5.05, 0.95, sd * 1.15);
    // Radhäuser: dunkle Öffnung und breite Kante
    for (const x of [-3.75, -2.1, 3.55]) { mesh(new T.CircleGeometry(0.90, 28), DKD, g, [x, 0.74, sd * (x > 0 ? 1.478 : 1.487)], [0, sd > 0 ? 0 : Math.PI, 0]); const s = new T.Shape(); s.absarc(0, 0, 0.98, -0.12, Math.PI + 0.12, false); s.absarc(0, 0, 0.87, Math.PI + 0.12, -0.12, true); const f = new T.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 1, curveSegments: 20 }); mesh(f, TM.dk, g, [x, 0.74, sd > 0 ? 1.42 : -1.54]); }
    // Reling, Dachkanten, Heckleuchten, Blaulicht hinten
    cy(0.028, 0.028, 7.2, TM.al, -1.7, 3.80, sd * 1.22, [0, 0, Math.PI / 2], 8); for (let k = 0; k < 6; k++) cy(0.02, 0.02, 0.42, TM.al, -5.2 + k * 1.4, 3.59, sd * 1.22, null, 6);
    bx(0.05, 0.42, 0.20, TM.dk, -5.70, 1.62, sd * 1.24); bx(0.05, 0.17, 0.16, TM.tail, -5.72, 1.72, sd * 1.24); bx(0.05, 0.09, 0.16, TM.amb, -5.72, 1.57, sd * 1.24); bx(0.05, 0.07, 0.16, TM.wh, -5.72, 1.47, sd * 1.24); cy(0.10, 0.12, 0.17, TM.beac, -5.2, 3.48, sd * 1.15); cy(0.13, 0.13, 0.05, TM.dk, -5.2, 3.39, sd * 1.15);
    // Wischer
    const w = bx(0.02, 0.78, 0.03, TM.dk, 5.83, 2.2, sd * 0.42); w.rotation.set(sd * 0.75, 0, 0.27);
  }
  /* Rahmen, Stossfänger mit Seilwinde und Frontwerfer */
  bx(10.6, 0.42, 1.7, TM.dk, -0.1, 0.98); bx(0.3, 2.1, 2.5, TM.dk, 2.55, 2.1); for (const z of [-0.5, 0.5]) bx(0.1, 0.12, 0.1, TM.tail, 5.98, 0.86, z); bx(0.10, 0.20, 1.05, TM.dk, 5.93, 1.28); for (let k = 0; k < 4; k++) bx(0.03, 0.015, 1.0, TM.al, 5.985, 1.21 + k * 0.047);
  cy(0.10, 0.13, 0.22, TM.dk, 6.0, 1.05, 0, [0, 0, Math.PI / 2]); cy(0.065, 0.085, 0.55, TM.al, 6.3, 1.09, 0, [0, 0, -Math.PI / 2 + 0.1]); cy(0.10, 0.075, 0.2, TM.red, 6.62, 1.12, 0, [0, 0, -Math.PI / 2 + 0.1]);
  /* Dach: Riffelblech, Luken, Leiter, Schlauchkasten, Lichtbalken */
  bx(7.4, 0.04, 2.1, TM.tread, -1.6, 3.40); for (const x of [-4.2, -2.4, 0.9]) { cy(0.34, 0.34, 0.10, TM.al, x, 3.46, -0.35, null, 24); cy(0.05, 0.05, 0.12, TM.dk, x, 3.52, -0.35, null, 8); } bx(2.6, 0.24, 0.55, TM.al, -1.3, 3.53, 0.72); for (const z of [-0.98, -0.70]) cy(0.022, 0.022, 4.6, TM.al, -1.8, 3.60, z, [0, 0, Math.PI / 2], 8); for (let k = 0; k < 15; k++) cy(0.014, 0.014, 0.28, TM.al, -4.0 + k * 0.31, 3.60, -0.84, [Math.PI / 2, 0, 0], 6);
  bx(0.34, 0.06, 2.3, TM.dk, 4.55, 3.52); for (const z of [-0.78, 0.78]) { const b = mesh(new T.CapsuleGeometry(0.095, 0.55, 5, 14), TM.beac, g, [4.55, 3.62, z], [Math.PI / 2, 0, 0]); b.scale.x = 1.3; } bx(0.28, 0.13, 0.7, TM.wh, 4.55, 3.60);
  /* Heck: Warnstreifen, Tür, Leiter, Fahrgestell */
  mesh(new T.PlaneGeometry(2.7, 1.25), TEX.chev, g, [-5.692, 2.42, 0], [0, -Math.PI / 2, 0]); bx(0.04, 1.02, 1.0, TM.al, -5.70, 2.42); mesh(new T.PlaneGeometry(0.92, 0.94), TEX.shut, g, [-5.725, 2.42, 0], [0, -Math.PI / 2, 0]); bx(0.35, 0.14, 2.7, TM.dk, -5.72, 1.12); for (const z of [0.82, 1.14]) cy(0.022, 0.022, 2.0, TM.al, -5.80, 2.35, z, null, 8); for (let k = 0; k < 7; k++) cy(0.016, 0.016, 0.32, TM.al, -5.80, 1.5 + k * 0.29, 0.98, [Math.PI / 2, 0, 0], 6);
  /* Räder */
  for (const x of [-3.75, -2.1, 3.55]) for (const z of [-1.29, 1.29]) { const w = group(g, [x, 0.72, z]), h = group(w); if (z < 0) h.rotation.y = Math.PI; mesh(WHEEL.tire, TM.rub, h); mesh(WHEEL.rim, RIMM, h); mesh(WHEEL.bolt, TM.dk, h); mesh(WHEEL.red, TM.red, h); wheels.push(w); }
  /* Dachwerfer */
  const tur = group(g, [3.6, 3.5, 0]); mesh(new T.CylinderGeometry(0.30, 0.36, 0.14, 24), TM.dk, tur, [0, 0.03, 0]); mesh(new T.CylinderGeometry(0.20, 0.24, 0.22, 20), TM.al, tur, [0, 0.18, 0]); for (const z of [-0.2, 0.2]) mesh(new T.BoxGeometry(0.22, 0.34, 0.05), TM.red, tur, [0, 0.38, z]);
  const pit = group(tur, [0, 0.4, 0]); mesh(new T.CylinderGeometry(0.12, 0.12, 0.44, 18), TM.dk, pit, null, [Math.PI / 2, 0, 0]); const rod = (r1, r2, l, m, x, y) => mesh(new T.CylinderGeometry(r1, r2, l, 18), m, pit, [x, y || 0, 0], [0, 0, -Math.PI / 2]); rod(0.10, 0.13, 0.7, TM.al, 0.35); rod(0.085, 0.085, 0.95, TM.red, 1.1); for (const x of [0.68, 0.98, 1.5]) rod(0.105, 0.105, 0.05, TM.al, x); rod(0.15, 0.10, 0.34, TM.dk, 1.76); rod(0.155, 0.155, 0.04, TM.al, 1.94); mesh(new T.BoxGeometry(0.34, 0.2, 0.2), TM.dk, pit, [0.15, 0.2, 0]); mesh(new T.CylinderGeometry(0.06, 0.06, 0.03, 14), TM.lamp, pit, [0.335, 0.2, 0], [0, 0, Math.PI / 2]);
  bake(tur, [pit]); bake(pit); bake(g, [tur, ...wheels]); const glow = (x, y, z, c, s) => { const p = new T.Sprite(new T.SpriteMaterial({ map: glowT, color: new T.Color(...c), transparent: true, depthWrite: false, blending: T.AdditiveBlending })); p.position.set(x, y, z); p.scale.setScalar(s); g.add(p); return p; };
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  const gs = mesh(new T.PlaneGeometry(13.2, 4.3), new T.MeshBasicMaterial({ map: softT, transparent: true, opacity: 0.62, depthWrite: false, color: 0x000000, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -12 }), g, [0.1, 0.03, 0], [-Math.PI / 2, 0, 0]); gs.renderOrder = 1;
  const bl = [[4.55, 3.64, -0.78], [4.55, 3.64, 0.78], [-5.2, 3.52, -1.15], [-5.2, 3.52, 1.15]].map(p => glow(...p, [0.25, 0.6, 4.5], 1.15)), hl = [-1, 1].map(z => glow(5.95, 1.42, z * 0.95, [0.9, 0.82, 0.62], 0.42));
  const tip = V(0, 0, 0); return { g, bl, hl, wheels, tur, pit, noz() { g.updateMatrixWorld(true); return tip.set(1.95, 0, 0).applyMatrix4(pit.matrixWorld); }, aim(yaw, el) { tur.rotation.y = yaw - g.rotation.y; pit.rotation.z = el; } };
}
const TRUCKS = [0, 1, 2].map(mkTruck);
function blink(k, t, i, on) { k.bl.forEach((b, j) => { b.visible = on && Math.sin(t * 11 + j * Math.PI + i * 1.3) > 0; }); k.hl.forEach(b => { b.visible = on; }); }
