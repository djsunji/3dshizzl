// Ladeeinheiten: Container AKE (LD3) und ALF (LD6), Paletten PAG und PMC mit Ladung und Netz, loses Gepäck. Dazu die Reihe auf dem Vorfeld.
const PM = {
  alu: mStd('#c3cad2', { roughness: 0.42, metalness: 0.6 }), rim: mStd('#8b95a1', { roughness: 0.4, metalness: 0.8 }), sheet: mStd('#a9b2bc', { roughness: 0.35, metalness: 0.85 }),
  box: ['#c59a63', '#b5874f', '#d2ad7b', '#8f9fb3', '#e4e0d6'].map(c => mStd(c, { roughness: 0.85 })), wood: mStd('#b98a52', { roughness: 0.85 }), dark: mStd('#2b323b', { roughness: 0.7 }), orange: mStd('#f2701c', { roughness: 0.45 }), steel: mStd('#aeb8c4', { roughness: 0.3, metalness: 0.9 }),
};
const ser = { ake: 'AKE 40217 AR', alf: 'ALF 61835 AR', pag: 'PAG 20946 AR', pmc: 'PMC 73108 AR' };
// Blech mit Nieten, Kennung und Balken
function plate(id, w, h, door) {
  return canvasTex(Math.round(w * 340), Math.round(h * 340), (g, W, H) => {
    g.fillStyle = '#ccd3da'; g.fillRect(0, 0, W, H); const e = g.createLinearGradient(0, 0, W, H); e.addColorStop(0, 'rgba(255,255,255,.25)'); e.addColorStop(1, 'rgba(60,75,95,.18)'); g.fillStyle = e; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(70,82,98,.55)'; for (let x = 10; x < W; x += 24) for (const y of [9, H - 9]) { g.beginPath(); g.arc(x, y, 2.6, 0, TAU); g.fill(); } for (let y = 10; y < H; y += 24) for (const x of [9, W - 9]) { g.beginPath(); g.arc(x, y, 2.6, 0, TAU); g.fill(); }
    if (door) { g.fillStyle = '#1b4fa3'; g.fillRect(W * 0.07, H * 0.07, W * 0.86, H * 0.86); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 9; for (const k of [0.3, 0.7]) { g.beginPath(); g.moveTo(W * k, H * 0.07); g.lineTo(W * k, H * 0.93); g.stroke(); } for (const k of [0.35, 0.65]) { g.beginPath(); g.moveTo(W * 0.07, H * k); g.lineTo(W * 0.93, H * k); g.stroke(); } }
    else { g.fillStyle = '#0b1a47'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 ' + Math.round(Math.min(H * 0.24, W * 0.115)) + 'px ' + FONT; g.fillText(id, W / 2, H * 0.36); g.fillStyle = '#0868e2'; g.fillRect(W * 0.1, H * 0.62, W * 0.8, H * 0.07); }
  }).t;
}
const texM = t => new T.MeshStandardMaterial({ map: t, roughness: 0.5, metalness: 0.25 });
const beam = (a, b, r) => { const d = b.clone().sub(a), g = new T.BoxGeometry(r, r, d.length() + r * 0.8); g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 0, 1), d.clone().normalize()))); const m = a.clone().add(b).multiplyScalar(0.5); g.translate(m.x, m.y, m.z); return g; };
// Umriss quer (z, y) für Container; sd +1 rechts, −1 links
const profile = (k, sd) => k === 'ake' ? [[-0.781, 0], [0.781, 0], [1.226, 0.47], [1.226, 1.626], [-0.781, 1.626]].map(p => [p[0] * sd, p[1]]) : [[-1.5875, 0], [1.5875, 0], [2.032, 0.47], [2.032, 1.626], [-2.032, 1.626], [-2.032, 0.47]];
const CACHE = {};
function contGeo(k, sd) {
  const id = k + sd; if (CACHE[id]) return CACHE[id]; const u = CL.ULD[k], P = profile(k, sd), sh = new T.Shape(); P.forEach((p, i) => i ? sh.lineTo(-p[0], p[1]) : sh.moveTo(-p[0], p[1]));
  const g = new T.ExtrudeGeometry(sh, { depth: u.l - 0.03, bevelEnabled: false }); g.translate(0, 0, -(u.l - 0.03) / 2); g.rotateY(Math.PI / 2);
  const E2 = [], X = u.l / 2 - 0.025; for (const x of [-X, X]) P.forEach((p, i) => { const q = P[(i + 1) % P.length]; E2.push(beam(V(x, p[1], p[0]), V(x, q[1], q[0]), 0.05)); }); P.forEach(p => E2.push(beam(V(-X, p[1], p[0]), V(X, p[1], p[0]), 0.05)));
  return CACHE[id] = { shell: g, rim: merge(E2), P, sd };
}
const DT = {}; const dtex = (k, door) => DT[k + !!door] || (DT[k + !!door] = texM(plate(ser[k], door ? 1.35 : CL.ULD[k].l - 0.1, door ? 1.35 : 1.05, door)));
function makeCont(k, sd, open) {
  const g = new T.Group(), q = contGeo(k, sd), u = CL.ULD[k], glass = open && new T.MeshStandardMaterial({ color: lin('#bcd0e6'), transparent: true, opacity: 0.2, depthWrite: false, roughness: 0.1, side: T.DoubleSide });
  const s = mesh(q.shell, open ? glass : PM.alu, g); s.castShadow = !open; if (open) s.renderOrder = 4; mesh(q.rim, PM.rim, g).castShadow = true; mesh(new T.BoxGeometry(u.l, 0.05, u.w), PM.sheet, g, [0, 0.025, k === 'ake' ? 0 : 0]);
  const sides = k === 'ake' ? [sd] : [1, -1], zo = k === 'ake' ? 1.226 : 2.032;
  if (!open) { for (const a of sides) mesh(new T.PlaneGeometry(u.l - 0.1, 1.05), dtex(k), g, [0, 1.06, a * (zo + 0.006)], [0, a > 0 ? 0 : Math.PI, 0]);
    const zs = k === 'ake' ? [sd * 0.12] : [-0.75, 0.75]; for (const a of [1, -1]) for (const z of zs) mesh(new T.PlaneGeometry(1.35, 1.35), dtex(k, 1), g, [a * (u.l / 2 - 0.008), 0.83, z], [0, a * Math.PI / 2, 0]); }
  else mesh(new T.PlaneGeometry(0.9, 0.3), texM(plate(ser[k], 0.9, 0.3)), g, [0, 1.38, -(k === 'ake' ? sd < 0 ? 1.226 : 0.781 : 2.032) - 0.012], [0, Math.PI, 0]);
  return g;
}
// Netz: Rauten mit durchsichtigem Grund
const netT = canvasTex(128, 128, g => { g.clearRect(0, 0, 128, 128); g.strokeStyle = '#f4efe2'; g.lineWidth = 9; g.beginPath(); g.moveTo(-8, -8); g.lineTo(136, 136); g.moveTo(136, -8); g.lineTo(-8, 136); g.stroke(); g.fillStyle = '#e8b04a'; for (const [x, y] of [[64, 64], [0, 0], [128, 0], [0, 128], [128, 128]]) { g.beginPath(); g.arc(x, y, 9, 0, TAU); g.fill(); } }).t; netT.wrapS = netT.wrapT = T.RepeatWrapping;
const netM = new T.MeshStandardMaterial({ map: netT, alphaTest: 0.5, side: T.DoubleSide, roughness: 0.9 });
function netGeo(l, w, h, tp) {                                                // Haube mit Höhe 1 (skaliert), oben schmaler; Maschen 0,33 m
  const P = [], N = [], U = [], q = (a, b, c, d, u, v) => { const n = b.clone().sub(a).cross(d.clone().sub(a)).normalize(); for (const [p, s, t] of [[a, 0, 0], [b, u, 0], [c, u, v], [a, 0, 0], [c, u, v], [d, 0, v]]) { P.push(p.x, p.y, p.z); N.push(n.x, n.y, n.z); U.push(s / 0.33, t / 0.33); } };
  const x = l / 2, z = w / 2, X = x - tp, Z = z - tp, b = [V(-x, 0, -z), V(x, 0, -z), V(x, 0, z), V(-x, 0, z)], t = [V(-X, 1, -Z), V(X, 1, -Z), V(X, 1, Z), V(-X, 1, Z)];
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; q(b[i], b[j], t[j], t[i], i % 2 ? w : l, h); } q(t[0], t[1], t[2], t[3], l, w);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); return g;
}
// Kartons als Stapel: Instanzen in Lagen von unten nach oben, count bestimmt die Füllung
const unitBox = new T.BoxGeometry(1, 1, 1), boxTex = canvasTex(128, 128, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128); g.fillStyle = 'rgba(90,60,20,.22)'; g.fillRect(56, 0, 16, 128); g.strokeStyle = 'rgba(60,40,15,.5)'; g.lineWidth = 3; g.strokeRect(1, 1, 126, 126); g.fillStyle = 'rgba(255,255,255,.95)'; g.fillRect(14, 78, 34, 26); g.fillStyle = 'rgba(40,40,40,.7)'; for (let i = 0; i < 3; i++) g.fillRect(18, 83 + i * 6, 24, 2); }).t, boxM = new T.MeshStandardMaterial({ map: boxTex, roughness: 0.85 });
function stack(l, h, nx, nz, ny, wAt, z0) {
  const im = new T.InstancedMesh(unitBox, boxM, nx * nz * ny), m4 = new T.Matrix4(), c = new T.Color(), PAL = ['#c59a63', '#b5874f', '#d2ad7b', '#c08f55', '#9fb0c4', '#dcd6c8']; let i = 0;
  for (let y = 0; y < ny; y++) { const H = h / ny, [a, b] = wAt((y + 0.0) * H); for (let x = 0; x < nx; x++) for (let z = 0; z < nz; z++) { const dx = l / nx, dz = (b - a) / nz; m4.makeScale(dx - 0.02 - rnd() * 0.03, H - 0.012, dz - 0.02 - rnd() * 0.03); m4.setPosition(-l / 2 + (x + 0.5) * dx, z0 + (y + 0.5) * H, a + (z + 0.5) * dz); im.setMatrixAt(i, m4); im.setColorAt(i++, c.set(PAL[Math.floor(rnd() * PAL.length)]).convertSRGBToLinear()); } }
  im.castShadow = true; im.receiveShadow = true; im.userData.full = i; return im;
}
function makePal(k) {
  const g = new T.Group(), u = CL.ULD[k]; mesh(new T.BoxGeometry(u.l - 0.03, 0.03, u.w), PM.sheet, g, [0, 0.015, 0]).castShadow = true; mesh(merge([[-1, 0], [1, 0], [0, -1], [0, 1]].map(([a, b]) => { const q = new T.BoxGeometry(a ? 0.06 : u.l - 0.03, 0.045, b ? 0.06 : u.w); q.translate(a * (u.l / 2 - 0.045), 0.022, b * (u.w / 2 - 0.03)); return q; })), PM.rim, g);
  const s = stack(u.l - 0.3, 1.45, 3, 4, 4, () => [-u.w / 2 + 0.16, u.w / 2 - 0.16], 0.04), net = mesh(netGeo(u.l - 0.08, u.w - 0.06, 1.5, 0.1), netM, g, [0, 0.03, 0]); net.scale.y = 1.49; g.add(s); g.userData = { s, net }; return g;
}
const makeUld = (k, sd, open) => k === 'ake' || k === 'alf' ? makeCont(k, sd || 1, open) : makePal(k);

/* ---------- Reihe auf dem Vorfeld ---------- */
const UG = group(scene, [12, 0, -14]), UI = {}, UORD = ['bulk', 'ake', 'alf', 'pag', 'pmc'];
{
  const xs = [8.2, 4.4, 1.0, -3.0, -6.9];                                     // Nase (+x) zuerst: lose Fracht, dann Container, dann Paletten
  UORD.forEach((k, i) => { const g = group(UG, [xs[i], 0, 0]); UI[k] = { g, x: xs[i] };
    if (k === 'bulk') { // Gepäckwagen mit losen Koffern
      bx(2.7, 0.12, 1.6, GM.grey, 0, 0.5, 0, g); wheels(g, [-0.95, 0.95], [-0.72, 0.72], 0.2); bx(0.06, 1.35, 1.6, GM.blue, -1.33, 1.2, 0, g); bx(0.06, 1.35, 1.6, GM.blue, 1.33, 1.2, 0, g); bx(2.7, 0.06, 1.7, GM.blue, 0, 1.9, 0, g); bx(1.2, 0.07, 0.07, GM.grey, 1.95, 0.42, 0, g);
      for (let n = 0; n < 24; n++) { const m = mesh(rbG(0.56, 0.36, 0.26), GM.bag[Math.floor(rnd() * GM.bag.length)], g, [-0.98 + (n % 4) * 0.65, 0.75 + Math.floor(n / 12) * 0.38, -0.5 + Math.floor(n / 4) % 3 * 0.48], [0, (rnd() - 0.5) * 0.3, 0]); m.castShadow = true; }
      return; }
    const u = CL.ULD[k], y = 0.42; // Ständer mit Rollen
    bx(u.l + 0.1, 0.1, u.w + 0.1, GM.dark, 0, 0.3, 0, g); for (const a of [-1, 1]) for (const b of [-1, 1]) bx(0.12, 0.26, 0.12, GM.dark, a * (u.l / 2 - 0.1), 0.13, b * (u.w / 2 - 0.12), g); for (const a of [-0.6, 0, 0.6]) cy(0.045, u.w, PM.steel, a * u.l * 0.62, 0.37, 0, g, 'z');
    if (k === 'ake' || k === 'alf') { const q = makeCont(k, -1, true); q.position.y = y; g.add(q); const wa = h => k === 'ake' ? [-(0.72 + Math.min(0.4, h * 0.85)), 0.72] : [-(1.52 + Math.min(0.4, h * 0.85)), 1.52 + Math.min(0.4, h * 0.85)]; const s = stack(u.l - 0.18, 1.5, 3, k === 'ake' ? 4 : 8, 5, wa, y + 0.06); g.add(s); UI[k].s = s; }
    else { const q = makePal(k); q.position.y = y; g.add(q); UI[k].s = q.userData.s; UI[k].net = q.userData.net; }
  });
}
function rbG(l, h, b) { const id = 'rb' + l + h + b; if (CACHE[id]) return CACHE[id]; const s = new T.Shape(), r = 0.05, x = l / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); const g = new T.ExtrudeGeometry(s, { depth: b, bevelEnabled: false, curveSegments: 3 }); g.translate(0, 0, -b / 2); return CACHE[id] = g; }
const SELR = mesh(new T.RingGeometry(0.94, 1, 4, 1, Math.PI / 4), new T.MeshBasicMaterial({ color: lin(C.blue), side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -8 }), UG, [0, 0.03, 0], [-Math.PI / 2, 0, 0]);
function setUlds() {
  for (const k of UORD) if (UI[k].s) { const f = CL.fill(k, S.rho).f, s = UI[k].s, ny = k === 'ake' || k === 'alf' ? 5 : 4; s.count = Math.max(1, Math.round(s.userData.full * f)); if (UI[k].net) UI[k].net.scale.y = 1.49 * Math.max(0.22, Math.ceil(ny * f - 0.02) / ny); }
  const u = CL.ULD[S.uld]; SELR.position.x = UI[S.uld].x; SELR.scale.set(((u ? u.l : 3.4) / 2 + 0.35) * Math.SQRT2, ((u ? Math.min(u.wo, 3.4) : 1.8) / 2 + 0.45) * Math.SQRT2, 1);
}
