// Bauteile: gerundete Kästen, Tafeln, Leitungen mit laufendem Signal, Kipphebel, Lampen, Bits, Rechnergehäuse, bewegte Kurven.
const LG = {}; for (const k of ['adc', 'num', 'gate', 'spoil', 'mem', 'cpu', 'dal', 'wire', 'bay', 'net', 'vote']) { LG[k] = new T.Group(); LG[k].visible = false; scene.add(LG[k]); }
const K = { on: '#12c26c', off: '#5d6b7e', blue: '#1d6fe0', amber: '#f08c1a', red: '#e0364b', violet: '#7c3aed', teal: '#0f9fb0', body: '#1c2634', panel: '#0d1626' };
const PICK = [];                                                             // anklickbar: { o, act }
const pick = (o, act) => { PICK.push({ o, act }); return o; };
function rgeo(w, h, d, r) {
  r = Math.min(r === undefined ? 0.08 : r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001); const b = r * 0.5, x = w / 2 - b, y = h / 2 - b, q = r - b, s = new T.Shape();
  s.moveTo(-x + q, -y); s.lineTo(x - q, -y); s.quadraticCurveTo(x, -y, x, -y + q); s.lineTo(x, y - q); s.quadraticCurveTo(x, y, x - q, y); s.lineTo(-x + q, y); s.quadraticCurveTo(-x, y, -x, y - q); s.lineTo(-x, -y + q); s.quadraticCurveTo(-x, -y, -x + q, -y);
  const g = new T.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 5 }); g.translate(0, 0, -d / 2 + b); return g;
}
const shadowy = m => { m.castShadow = m.receiveShadow = true; return m; };
const rbox = (g, w, h, d, mat, pos, r) => shadowy(mesh(rgeo(w, h, d, r), mat, g, pos));
const rodX = (g, r, l, mat, pos, axis) => shadowy(mesh(new T.CylinderGeometry(r, r, l, 20), mat, g, pos, axis === 'x' ? [0, 0, Math.PI / 2] : axis === 'z' ? [Math.PI / 2, 0, 0] : [0, 0, 0]));
const MATK = {}; function matC(c, o) { const k = c + JSON.stringify(o || 0); return MATK[k] || (MATK[k] = mStd(c, o)); }
const BODY = matC(K.body, { roughness: 0.38, metalness: 0.35 }), CASE = matC('#39465a', { roughness: 0.42, metalness: 0.6 }), PANEL = matC('#e9eef5', { roughness: 0.45, metalness: 0.05 }), GOLD = matC('#d9b25a', { roughness: 0.28, metalness: 1 });

/* ---------- Tafel: Leinwand auf einer Fläche. draw(key, fn) zeichnet nur bei neuem Schlüssel ---------- */
function plate(g, w, h, pos, px, rot) {
  const k = px || 110, c = canvasTex(Math.round(w * k), Math.round(h * k)), m = mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: c.t, transparent: true, toneMapped: false }), g, pos, rot);
  m.renderOrder = 2; const o = { m, g: c.g, W: c.c.width, H: c.c.height, key: null, draw(key, fn) { if (o.key === key) return; o.key = key; c.g.clearRect(0, 0, o.W, o.H); fn(c.g, o.W, o.H); c.t.needsUpdate = true; } }; return o;
}
function textOn(p, txt, o) {
  o = o || {}; p.draw(txt + (o.c || '') + (o.bg || ''), (g, W, H) => {
    if (o.bg) { g.fillStyle = o.bg; g.beginPath(); rr(g, 0, 0, W, H, o.r === undefined ? H * 0.16 : o.r); g.fill(); }
    const L = String(txt).split('\n'); let s = (o.s || 0.6) * H / L.length; g.font = `${o.w || 700} ${s}px ${FONT}`; const mw = Math.max(...L.map(l => g.measureText(l).width)), lim = W * 0.94; if (mw > lim) { s *= lim / mw; g.font = `${o.w || 700} ${s}px ${FONT}`; }
    g.fillStyle = o.c || '#fff'; g.textAlign = o.a || 'center'; g.textBaseline = 'middle'; const lh = Math.min(H / L.length, s * 1.3), y0 = H / 2 - lh * (L.length - 1) / 2; L.forEach((l, i) => g.fillText(l, o.a === 'left' ? W * 0.04 : W / 2, y0 + i * lh + s * 0.04));
  });
}
function rr(g, x, y, w, h, r) { g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
const text = (g, txt, w, h, pos, o) => { const p = plate(g, w, h, pos, o && o.px, o && o.rot); textOn(p, txt, o); return p; };

/* ---------- Weg mit runden Ecken ---------- */
class Way extends T.Curve {
  constructor(pts, rad) {
    super(); const P = pts.map(p => p.isVector3 ? p : V(...p)).filter((p, i, L) => !i || p.distanceTo(L[i - 1]) > 1e-4), D = [P[0].clone()]; rad = rad || 0.3;
    for (let i = 1; i < P.length - 1; i++) { const a = P[i - 1], b = P[i], c = P[i + 1], r = Math.min(rad, a.distanceTo(b) / 2, b.distanceTo(c) / 2), p = b.clone().lerp(a, r / a.distanceTo(b)), q = b.clone().lerp(c, r / b.distanceTo(c)); for (let k = 0; k <= 8; k++) { const u = k / 8; D.push(p.clone().multiplyScalar((1 - u) * (1 - u)).addScaledVector(b, 2 * u * (1 - u)).addScaledVector(q, u * u)); } }
    D.push(P[P.length - 1].clone()); this.D = D; this.L = [0]; for (let i = 1; i < D.length; i++) this.L.push(this.L[i - 1] + D[i].distanceTo(D[i - 1])); this.len = this.L[D.length - 1];
  }
  getPoint(t, out) { const o = out || V(0, 0, 0), s = clamp(t, 0, 1) * this.len, L = this.L; let i = 1; while (i < L.length - 1 && L[i] < s) i++; return o.copy(this.D[i - 1]).lerp(this.D[i], (s - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1])); }
  getPointAt(t, out) { return this.getPoint(t, out); }
}
/* ---------- Leitung: grau = 0, leuchtet mit laufenden Strichen = 1 ---------- */
const dashC = canvasTex(64, 4); { const g = dashC.g, l = g.createLinearGradient(0, 0, 64, 0); l.addColorStop(0, '#555'); l.addColorStop(0.55, '#777'); l.addColorStop(0.85, '#fff'); l.addColorStop(1, '#555'); g.fillStyle = l; g.fillRect(0, 0, 64, 4); }
const WIRES = [];
function wire(g, pts, r, o) {
  o = o || {}; const w = new Way(pts, o.rad), t = dashC.t.clone(); t.wrapS = T.RepeatWrapping; t.repeat.set(Math.max(1, Math.round(w.len / (o.dash || 0.9))), 1); t.needsUpdate = true;
  const mat = new T.MeshStandardMaterial({ color: lin(K.off), roughness: 0.4, metalness: 0.3, emissive: 0x000000, emissiveMap: t }), m = shadowy(mesh(new T.TubeGeometry(w, Math.max(12, Math.ceil(w.len * (o.seg || 7))), r || 0.055, 8, false), mat, g)); m.receiveShadow = false;
  const c = { m, way: w, t, mat, on: null, v: o.v || 1.6, dash: o.dash || 0.9, set(on, col) { const k = on ? col || K.on : ''; if (c.on === k) return; c.on = k; mat.color.copy(lin(k || (o.off || K.off))); mat.emissive.copy(k ? lin(k) : lin('#000')); mat.emissiveIntensity = 1.1; } }; c.set(false); WIRES.push(c); return c;
}
const seen = o => { while (o) { if (!o.visible) return false; o = o.parent; } return true; };
function stepWires(dt) { for (const w of WIRES) if (w.on && seen(w.m)) w.t.offset.x = (w.t.offset.x - dt * w.v / w.dash) % 1; }

/* ---------- Lampe mit Schein ---------- */
const haloT = canvasTex(128, 128); { const g = haloT.g, l = g.createRadialGradient(64, 64, 2, 64, 64, 63); l.addColorStop(0, 'rgba(255,255,255,.9)'); l.addColorStop(0.3, 'rgba(255,255,255,.35)'); l.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = l; g.fillRect(0, 0, 128, 128); }
function lamp(g, pos, r, col) {
  const o = group(g, pos); shadowy(mesh(new T.CylinderGeometry(r * 1.25, r * 1.32, r * 0.7, 32), M.steel, o, [0, 0, -r * 0.2], [Math.PI / 2, 0, 0])); const mat = mStd('#5b6570', { roughness: 0.15, metalness: 0, emissive: '#000' }); mesh(new T.SphereGeometry(r, 28, 18, 0, TAU, 0, Math.PI / 2), mat, o, [0, 0, r * 0.1], [Math.PI / 2, 0, 0]);
  const h = new T.Sprite(new T.SpriteMaterial({ map: haloT.t, color: lin(col || K.on), transparent: true, depthWrite: false, opacity: 0.75 })); h.scale.setScalar(r * 6); h.position.z = r * 0.9; o.add(h);
  return { g: o, on: null, set(on, c) { const k = on ? c || col || K.on : ''; if (this.on === k) return; this.on = k; mat.color.copy(lin(k || '#5b6570')); mat.emissive.copy(lin(k || '#000')); mat.emissiveIntensity = k ? 1.2 : 0; h.visible = !!k; if (k) h.material.color.copy(lin(k)); } };
}
/* ---------- Kipphebel: oben = 1 ---------- */
const TOG = [];
function toggle(g, pos, name, get, act, o) {
  o = o || {}; const G0 = group(g, pos), w = o.w || 1.5; rbox(G0, w, 1.5, 0.3, PANEL, [0, 0, 0], 0.1); if (name) text(G0, name, w * 0.94, 0.34, [0, -0.54, 0.16], { c: '#1a2738', s: 0.82, px: 150 });
  rodX(G0, 0.24, 0.16, M.steel, [0, 0.12, 0.2], 'z'); rodX(G0, 0.17, 0.2, M.dark, [0, 0.12, 0.23], 'z'); const L = group(G0, [0, 0.12, 0.28]); const st = shadowy(mesh(new T.CylinderGeometry(0.1, 0.06, 0.72, 18), M.chrome, L, [0, 0, 0.36], [Math.PI / 2, 0, 0])); mesh(new T.SphereGeometry(0.1, 18, 12), M.chrome, L, [0, 0, 0.72]);
  const s1 = text(G0, '1', 0.24, 0.24, [w * 0.33, 0.42, 0.16], { c: '#0a8f4c', px: 160 }), s0 = text(G0, '0', 0.24, 0.24, [w * 0.33, -0.14, 0.16], { c: '#5a6b80', px: 160 });
  const t = { G: G0, L, get, x: get() ? 1 : 0 }; TOG.push(t); pick(G0, act); return t;
}
function stepToggles(dt) { for (const t of TOG) { const v = t.get() ? 1 : 0; t.x += (v - t.x) * (dt ? 1 - Math.exp(-dt / 0.06) : 1); t.L.rotation.x = lerp(0.5, -0.5, t.x); } }

/* ---------- Bit: Würfel mit 0 oder 1 ---------- */
const BITM = {};
function bitMat(v, col) {
  const k = v + col; if (BITM[k]) return BITM[k]; const c = canvasTex(128, 128), g = c.g; g.fillStyle = v ? col : '#2a3546'; g.fillRect(0, 0, 128, 128); g.fillStyle = v ? '#fff' : '#9fb0c6'; g.font = `800 92px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(v), 64, 70); c.t.needsUpdate = true;
  const side = mStd(v ? col : '#2a3546', { roughness: 0.4, emissive: v ? col : '#000', emissiveIntensity: v ? 0.35 : 0 }), face = new T.MeshStandardMaterial({ map: c.t, roughness: 0.35, emissive: 0xffffff, emissiveMap: c.t, emissiveIntensity: v ? 0.45 : 0.18 }); return (BITM[k] = [side, side, side, side, face, side]);
}
function bitCube(g, s, pos, col, act) { const m = shadowy(new T.Mesh(new T.BoxGeometry(s, s, s * 0.5), bitMat(0, col))); m.position.set(...pos); g.add(m); if (act) pick(m, act); return { m, v: -1, set(v, c) { const k = v + (c || col); if (this.v === k) return; this.v = k; m.material = bitMat(v, c || col); } }; }

/* ---------- Rechnergehäuse (LRU) mit Frontplatte, Griff und Schrauben; Front zeigt nach +z ---------- */
function lru(g, w, h, d, name, col, pos) {
  const o = group(g, pos); rbox(o, w, h, d, CASE, [0, 0, 0], 0.08); rbox(o, w * 0.985, h * 0.985, 0.12, matC('#aeb8c4', { roughness: 0.4, metalness: 0.7 }), [0, 0, d / 2 + 0.03], 0.05); const zf = d / 2 + 0.1;
  const band = mesh(rgeo(w * 0.86, 0.09, 0.03, 0.012), mStd(col, { roughness: 0.4 }), o, [0, h / 2 - 0.12, zf]); for (const x of [-1, 1]) for (const y of [-1, 1]) rodX(o, 0.045, 0.05, M.dark, [x * (w / 2 - 0.13), y * (h / 2 - 0.13), zf], 'z');
  const n = Math.max(3, Math.round(d / 0.16)); for (let i = 0; i < n; i++) mesh(new T.BoxGeometry(w * 0.7, 0.012, 0.05), M.black, o, [0, h / 2 + 0.002, -d / 2 + (i + 0.5) * d / n]);
  const led = lamp(o, [w / 2 - 0.3, h / 2 - 0.32, zf - 0.02], 0.055, K.on), tag = plate(o, w * 0.62, 0.36, [-w * 0.1, h / 2 - 0.36, zf + 0.01], 150); textOn(tag, name, { c: '#142033', a: 'left', s: 0.74 });
  return { g: o, led, tag, band, zf, name: (t, c) => { textOn(tag, t, { c: '#142033', a: 'left', s: 0.74 }); if (c) band.material.color.copy(lin(c)); } };
}
const handle = (o, w, y, z) => { rodX(o, 0.05, w, M.chrome, [0, y, z + 0.26], 'x'); for (const x of [-1, 1]) rodX(o, 0.05, 0.28, M.chrome, [x * w / 2, y, z + 0.13], 'z'); };

/* ---------- Kurve in einer Ebene, jedes Bild neu: line(n) mit pt(i) → [x, y] ---------- */
function curve(g, n, r, mat, z) {
  const A = 8, geo = new T.BufferGeometry(), p = new Float32Array(n * A * 3), q = new Float32Array(n * A * 3), ix = []; for (let i = 0; i < n - 1; i++) for (let k = 0; k < A; k++) { const a = i * A + k, b = i * A + (k + 1) % A; ix.push(a, b, a + A, b, b + A, a + A); }
  geo.setAttribute('position', new T.BufferAttribute(p, 3)); geo.setAttribute('normal', new T.BufferAttribute(q, 3)); geo.setIndex(ix); const m = new T.Mesh(geo, mat); m.frustumCulled = false; m.castShadow = true; g.add(m); const X = new Float32Array(n), Y = new Float32Array(n);
  return { m, set(f) { for (let i = 0; i < n; i++) { const a = f(i / (n - 1), i); X[i] = a[0]; Y[i] = a[1]; } for (let i = 0; i < n; i++) { const i0 = Math.max(0, i - 1), i1 = Math.min(n - 1, i + 1); let dx = X[i1] - X[i0], dy = Y[i1] - Y[i0]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; for (let k = 0; k < A; k++) { const t = k / A * TAU, c = Math.cos(t), s = Math.sin(t), j = (i * A + k) * 3; q[j] = -dy * c; q[j + 1] = dx * c; q[j + 2] = s; p[j] = X[i] - dy * c * r; p[j + 1] = Y[i] + dx * c * r; p[j + 2] = z + s * r; } } geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = true; } };
}
/* Boden: weicher Schatten */
const FLOOR = (function () {
  const c = canvasTex(256, 256), gr = c.g.createRadialGradient(128, 128, 10, 128, 128, 126); gr.addColorStop(0, 'rgba(12,20,34,.34)'); gr.addColorStop(0.55, 'rgba(12,20,34,.16)'); gr.addColorStop(1, 'rgba(12,20,34,0)'); c.g.fillStyle = gr; c.g.fillRect(0, 0, 256, 256);
  const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: c.t, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.renderOrder = -2; scene.add(m);
  const s = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ opacity: 0.16 })); s.rotation.x = -Math.PI / 2; s.receiveShadow = true; s.renderOrder = -1; scene.add(s); return { put(y, w, d, on) { m.visible = s.visible = on !== false; m.position.set(0, y, 0); m.scale.set(w, d, 1); s.position.set(0, y + 0.004, 0); }, m, s };
})();
