// Grundlagen: Hilfen, Zustand, Bausteine. Fünf Szenen teilen sich eine Bühne:
// globe (1 Einheit = 1000 km, Achsen wie in polar-grid/), air (1 = 1 km, Blockbild), hall (ICAO), annex (1 = 1 m, Flugplatz), coin (Münzen).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = RAD, TAU = Math.PI * 2, RE = 6.371;
const clamp = cl, smooth = sm, lerp = (a, b, u) => a + (b - a) * u, V = (x, y, z) => new T.Vector3(x, y, z);
const fmt = n => Math.round(n).toLocaleString('en-US');
let seed = 23; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const phone = () => matchMedia('(max-width:820px)').matches, COARSE = matchMedia('(pointer: coarse)').matches;

/* ---------- Zustand ---------- */
const S = {
  mode: 'globe', view: 'world', play: true, t: 0, labels: true, quiz: null,
  map: 'icao', sel: '', route: '', wall: false, offices: false, look: [38, 12, 24], trip: '', sarp: false, calc: false,
  sc: 'own', perm: false,
  annex: 0,
  kind: 'injury', claim: 200000, defence: false, wilful: false, from: 'CH', to: 'US', ret: false, kg: 100,
};
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Bausteine ---------- */
const mats = {};
const mat = (c, o) => { const k = c + JSON.stringify(o || {}); return mats[k] || (mats[k] = new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.8, metalness: 0.02 }, o))); };
const group = (p, x, y, z) => { const g = new T.Group(); if (x !== undefined) g.position.set(x, y, z); if (p) p.add(g); return g; };
function mesh(g, m, p, x, y, z, sh) { const o = new T.Mesh(g, typeof m === 'string' ? mat(m) : m); if (x !== undefined) o.position.set(x, y, z); o.castShadow = o.receiveShadow = sh !== false; if (p) p.add(o); return o; }
const box = (p, w, h, d, c, x, y, z, sh) => mesh(new T.BoxGeometry(w, h, d), c, p, x, y, z, sh);
const cyl = (p, r0, r1, h, c, x, y, z, n) => mesh(new T.CylinderGeometry(r1, r0, h, n || 20), c, p, x, y, z);
function canvasTex(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); f(g, w, h); const t = new T.CanvasTexture(c); t.anisotropy = 4; return t; }
function inst(geo, m, L, p) { const o = new T.InstancedMesh(geo, typeof m === 'string' ? mat(m) : m, L.length), d = new T.Object3D(); L.forEach((q, i) => { d.position.set(q[0], q[1], q[2]); d.rotation.set(0, q[3] || 0, 0); const s = q[4] || 1; Array.isArray(s) ? d.scale.set(s[0], s[1], s[2]) : d.scale.setScalar(s); d.updateMatrix(); o.setMatrixAt(i, d.matrix); }); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; if (p) p.add(o); return o; }
const near = (u, to, dt, s) => { const d = to - u; return Math.abs(d) < 1e-3 ? to : u + Math.sign(d) * Math.min(Math.abs(d), dt * s); };
