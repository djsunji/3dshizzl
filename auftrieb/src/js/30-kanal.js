// Windkanal (aus grenzschicht/): Düse mit Gleichrichter, offene Messstrecke mit dunkler Rückwand (Rauch und Farben heben sich ab), Diffusor mit Gebläse, Halle.
// Wände der Messstrecke zeigen nach innen und verschwinden von aussen gesehen, so sieht jede Kamera hinein.
const YB = -5.2, YT = 5.2, XA = -13, XE = 17;
const TM = {
  back: new T.MeshStandardMaterial({ color: new T.Color('#14233c'), roughness: 0.75, metalness: 0.15 }),
  floor: new T.MeshStandardMaterial({ color: new T.Color('#24344f'), roughness: 0.55, metalness: 0.3 }),
  shell: new T.MeshStandardMaterial({ color: new T.Color('#e3e9f0'), roughness: 0.42, metalness: 0.25 }),
  navy: new T.MeshStandardMaterial({ color: new T.Color('#0b2350'), roughness: 0.4, metalness: 0.35 }),
  steel: new T.MeshStandardMaterial({ color: new T.Color('#97a4b5'), roughness: 0.35, metalness: 0.75 }),
  led: new T.MeshBasicMaterial({ color: new T.Color('#eef6ff') }),
  inside: new T.MeshStandardMaterial({ color: new T.Color('#1b2b46'), roughness: 0.7, metalness: 0.2, side: T.BackSide }),
};
// Rückwand mit feinem Raster (Teilstriche alle halbe Einheit)
const wallTex = canvasTex(1024, 512);
{ const g = wallTex.g; g.fillStyle = '#ffffff'; g.fillRect(0, 0, 1024, 512); const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,10,0.28)'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i <= 30; i++) { g.fillStyle = i % 5 ? 'rgba(120,160,220,0.20)' : 'rgba(140,185,245,0.42)'; g.fillRect(i * 1024 / 30 - 0.5, 0, i % 5 ? 1 : 2, 512); } for (let j = 0; j <= 10; j++) { g.fillStyle = 'rgba(120,160,220,0.20)'; g.fillRect(0, j * 51.2 - 0.5, 1024, 1); } }
TM.back.map = wallTex.t;
function plane(w, h, mat, parent, pos, rot) { return mesh(new T.PlaneGeometry(w, h), mat, parent, pos, rot); }
// Mantel aus Rechtecken bei x, halbe Höhe hy, halbe Tiefe hz um die Mitte zc
function loft(secs, zc, mat, parent) {
  const pos = [], idx = [], R = 6;
  // Ring im Umlauf: y = cos, z = sin
  const rr = (hy, hz) => { const p = [], r = Math.min(hy, hz) * 0.12, cs = [[1, 1], [-1, 1], [-1, -1], [1, -1]]; cs.forEach(([sy, sz], q) => { for (let k = 0; k <= R; k++) { const a = (q * 90 + k * 90 / R) * DEG; const cy = sy * (hy - r), cz = sz * (hz - r), c = Math.cos(a + 0), s = Math.sin(a + 0); p.push([cy + r * c, cz + r * s]); } }); return p; };
  const n = rr(1, 1).length; secs.forEach(([x, hy, hz]) => rr(hy, hz).forEach(([y, z]) => pos.push(x, y, zc + z)));
  for (let i = 0; i < secs.length - 1; i++) for (let k = 0; k < n; k++) { const a = i * n + k, b = i * n + (k + 1) % n; idx.push(a, b, a + n, b, b + n, a + n); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return mesh(g, mat, parent);
}
const FANS = [];
function makeTunnel(zb, zf) {
  const g = group(scene), zc = (zb + zf) / 2, D = zf - zb, L = XE - XA, xc = (XA + XE) / 2, H = YT - YB, top = group(g);
  plane(L, H, TM.back, g, [xc, 0, zb]);
  plane(L, D, TM.floor, g, [xc, YB, zc], [-Math.PI / 2, 0, 0]);
  plane(L, D, TM.floor, top, [xc, YT, zc], [Math.PI / 2, 0, 0]);
  for (let k = 0; k < 2; k++) { mesh(new T.BoxGeometry(L - 2, 0.06, 0.32), TM.led, top, [xc, YT - 0.05, zb + D * (k ? 0.72 : 0.3)]); }
  // Rahmen und Träger aussen, Fensterkante vorne
  for (const x of [XA, XE]) { for (const y of [YB - 0.2, YT + 0.2]) mesh(new T.BoxGeometry(0.5, 0.4, D + 0.6), TM.navy, y > 0 ? top : g, [x, y, zc]); mesh(new T.BoxGeometry(0.5, H + 0.8, 0.4), TM.navy, g, [x, 0, zb - 0.2]); mesh(new T.BoxGeometry(0.5, H + 0.8, 0.4), TM.navy, g, [x, 0, zf + 0.1]); }
  mesh(new T.BoxGeometry(L, 0.4, 0.4), TM.navy, g, [xc, YB - 0.2, zf + 0.1]); mesh(new T.BoxGeometry(L, 0.4, 0.4), TM.navy, top, [xc, YT + 0.2, zf + 0.1]);
  mesh(new T.BoxGeometry(L, 0.4, D), TM.shell, g, [xc, YB - 0.42, zc]);
  // Düse: aussen hell, innen dunkel
  const noz = [], NZ = 18; for (let i = 0; i <= NZ; i++) { const u = i / NZ, k = 1 + 0.62 * (1 - smooth(u, 0, 1)); noz.push([XA - 11 + 11 * u, H / 2 * k + 0.02, D / 2 * k + 0.02]); }
  loft([[XA - 15, H / 2 * 1.62, D / 2 * 1.62], ...noz], zc, TM.shell, g); loft([[XA - 15, H / 2 * 1.6, D / 2 * 1.6], ...noz.map(q => [q[0], q[1] - 0.04, q[2] - 0.04])], zc, TM.inside, g);
  mesh(new T.BoxGeometry(0.4, H * 1.66, D * 1.66), new T.MeshStandardMaterial({ map: honey(), color: 0x8fa2bb, roughness: 0.6, metalness: 0.4 }), g, [XA - 14.6, 0, zc]);
  for (const x of [XA - 15, XA - 11, XA]) loft([[x - 0.2, H / 2 * (x < XA ? 1.62 : 1) + 0.28, D / 2 * (x < XA ? 1.62 : 1) + 0.28], [x + 0.2, H / 2 * (x < XA ? 1.62 : 1) + 0.28, D / 2 * (x < XA ? 1.62 : 1) + 0.28]], zc, TM.navy, g);
  // Diffusor und Gebläse
  const R = Math.max(H, D) * 0.5 * 1.18, dif = [[XE, H / 2, D / 2], [XE + 13, H / 2 * 1.3, D / 2 * 1.22]];
  loft(dif, zc, TM.shell, g); loft(dif.map(q => [q[0], q[1] - 0.05, q[2] - 0.05]), zc, TM.inside, g);
  const cy = mesh(new T.CylinderGeometry(R, R, 6, 56, 1, true), TM.shell, g, [XE + 16, 0, zc], [0, 0, Math.PI / 2]); cy.material = TM.shell.clone(); cy.material.side = T.DoubleSide;
  for (const x of [XE + 13, XE + 19]) mesh(new T.TorusGeometry(R, 0.22, 10, 56), TM.navy, g, [x, 0, zc], [0, Math.PI / 2, 0]);
  const fan = group(g, [XE + 17.6, 0, zc]); mesh(new T.SphereGeometry(R * 0.26, 28, 18), TM.navy, fan).scale.x = 1.3;
  const bl = new T.BoxGeometry(0.12, R * 0.72, R * 0.2); for (let k = 0; k < 9; k++) { const p = group(fan); p.rotation.x = k / 9 * TAU; mesh(bl, TM.steel, p, [0, R * 0.6, 0], [0, 0.75, 0]); }
  FANS.push(fan);
  // Stützen
  for (const x of [XA - 13, XA - 2, xc, XE - 1, XE + 16]) for (const z of [zc - D * 0.38, zc + D * 0.38]) mesh(new T.BoxGeometry(0.5, 12, 0.5), TM.steel, g, [x, YB - 6.2, z]);
  g.userData.top = top; return g;
}
let _honey = null;
function honey() { if (_honey) return _honey; const c = canvasTex(256, 256), g = c.g; g.fillStyle = '#5b6b82'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#121c2e'; for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) { g.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + Math.PI / 6; g.lineTo(i * 28.4 + (j % 2 ? 14.2 : 0) + 14 * Math.cos(a), j * 28.4 + 14 * Math.sin(a)); } g.fill(); } c.t.wrapS = c.t.wrapT = T.RepeatWrapping; c.t.repeat.set(4, 4); return _honey = c.t; }
const ZB = -4.6, ZF = 2.4;                        // Profil: Rückwand und Schnittebene
const TUN1 = makeTunnel(ZB, 4.4);
// Hallenboden
const HALL = group(scene);
const hall = plane(400, 400, new T.MeshStandardMaterial({ color: new T.Color('#b9c5d3'), roughness: 0.95, metalness: 0, envMapIntensity: 0.25 }), HALL, [0, -17, 0], [-Math.PI / 2, 0, 0]);
{ const t = canvasTex(512, 512), g = t.g; g.fillStyle = '#ffffff'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(20,35,60,${0.03 * hash(i)})`; g.fillRect(hash(i + 1) * 512, hash(i + 2) * 512, 4 + 40 * hash(i + 3), 2 + 20 * hash(i + 4)); } g.strokeStyle = 'rgba(20,40,80,.22)'; g.lineWidth = 3; g.strokeRect(0, 0, 512, 512); t.t.wrapS = t.t.wrapT = T.RepeatWrapping; t.t.repeat.set(40, 40); hall.material.map = t.t;
  for (const z of [22, -24]) plane(120, 0.6, new T.MeshBasicMaterial({ color: 0xe0a32c }), HALL, [0, -16.95, z], [-Math.PI / 2, 0, 0]); }
themeHooks.push(d => { hall.material.color.set(TH.floor); TM.shell.color.set(d ? '#8793a5' : '#b4bfcc'); });

