// Die Mindesthöhen als durchscheinende Flächen: Korridor-Streifen (MOCA, MEA 5 NM, Route MORA 10 NM), Felder (Grid MORA), Sektoren (MSA).
// Jede Fläche hat eine helle Kante und eine Schürze nach unten; auf den Feldern steht die Zahl wie auf der Karte.
const SURF = {};
const surfM = () => new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide });
function slab(list, G) {   // list: [{ ring: [{x,z}], alt, c, a, skirt }]
  const pos = [], col = [], lines = [], c = new T.Color();
  const v = (x, y, z, a) => { pos.push(x, y, z); col.push(c.r, c.g, c.b, a); };
  for (const o of list) {
    c.set(o.c); const y = Y(o.alt) + (o.dy || 0), R = o.ring, n = R.length, a = o.a || 0.3, sk = o.skirt === undefined ? 1.6 : o.skirt;
    for (const f of T.ShapeUtils.triangulateShape(R.map(p => new T.Vector2(p.x, p.z)), [])) for (const i of f) v(R[i].x, y, R[i].z, a);
    if (sk) for (let i = 0; i < n; i++) { const p = R[i], q = R[(i + 1) % n], e = a * 1.5; v(p.x, y, p.z, e); v(q.x, y, q.z, e); v(p.x, y - sk, p.z, 0); v(q.x, y, q.z, e); v(q.x, y - sk, q.z, 0); v(p.x, y - sk, p.z, 0); }
    lines.push({ p: R.map(p => V(p.x, y, p.z)), c: o.c, a: 0.95, closed: true });
  }
  const g = G.userData.m.geometry; g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 4)); tubeGeo(lines, G.userData.l.geometry);
}
function layer(k, ord) { const G = group(scene), m = mesh(new T.BufferGeometry(), surfM(), G), l = tubes(2); m.frustumCulled = false; m.renderOrder = ord; l.renderOrder = ord + 0.5; G.add(l); G.userData = { m, l }; SURF[k] = G; return G; }
const strip = (a, b, w) => { const L = Math.hypot(b.x - a.x, b.z - a.z), nx = -(b.z - a.z) / L * w, nz = (b.x - a.x) / L * w; return [{ x: a.x + nx, z: a.z + nz }, { x: b.x + nx, z: b.z + nz }, { x: b.x - nx, z: b.z - nz }, { x: a.x - nx, z: a.z - nz }]; };
const capsule = (a, b, w) => { const h = Math.atan2(b.z - a.z, b.x - a.x), R = []; for (let i = 0; i <= 14; i++) { const t = h - Math.PI / 2 + i / 14 * Math.PI; R.push({ x: b.x + Math.cos(t) * w, z: b.z + Math.sin(t) * w }); } for (let i = 0; i <= 14; i++) { const t = h + Math.PI / 2 + i / 14 * Math.PI; R.push({ x: a.x + Math.cos(t) * w, z: a.z + Math.sin(t) * w }); } return R; };
layer('moca', 4); layer('mea', 5); layer('mora', 6); layer('grid', 7); layer('msa', 6);
// Welche Luftstrasse gerade gezeigt wird: die des Flugs oder der Auswahl
const actR = () => S.sel && S.sel[0] === 's' ? S.sel.split(':')[1] : S.mode === 'w47' ? 'W47' : 'W12';
let surfK = '';
function drawSurf() {
  const r = actR(), k = r + S.sel; if (k !== surfK) {
    surfK = k; const i = selInfo(S.sel), one = i && i.k === 's' ? i.s : null, a = s => one ? (s === one ? 0.42 : 0.12) : 0.3, seg0 = RT[r].seg;
    slab(seg0.map(s => ({ ring: strip(s.a, s.b, 5 * NMK), alt: s.moca, c: COL.moca, a: a(s) })), SURF.moca);
    slab(seg0.map(s => ({ ring: strip(s.a, s.b, 5 * NMK), alt: s.mea, dy: 0.12, c: COL.mea, a: a(s) })), SURF.mea);
    slab(seg0.filter(s => !one || !i.wide || s === one).map(s => ({ ring: one === s && i.wide ? capsule(s.a, s.b, 10 * NMK) : strip(s.a, s.b, 10 * NMK), alt: s.mora, c: COL.mora, a: a(s) * 0.8 })), SURF.mora);
    slab(CELLS.map(c => ({ ring: [{ x: c.x0 + 0.5, z: c.z0 + 0.5 }, { x: c.x1 - 0.5, z: c.z0 + 0.5 }, { x: c.x1 - 0.5, z: c.z1 - 0.5 }, { x: c.x0 + 0.5, z: c.z1 - 0.5 }], alt: c.alt, c: COL.grid, a: i && i.k === 'c' && i.c !== c ? 0.07 : 0.2 })), SURF.grid);
    slab(Object.values(MSA).flat().map(m => { const R = [{ x: P[m.v].x, z: P[m.v].z }], t = m.t < m.f ? m.t + 360 : m.t; for (let q = 0; q <= 30; q++) { const b = (m.f + (t - m.f) * q / 30 + VAR) * DEG; R.push({ x: P[m.v].x + Math.sin(b) * 25 * NMK, z: P[m.v].z - Math.cos(b) * 25 * NMK }); } return { ring: R, alt: m.alt, c: COL.msa, a: i && i.k === 'm' && i.m !== m ? 0.1 : 0.3 }; }), SURF.msa);
  }
  for (const q in SURF) SURF[q].visible = has(q); NUM.visible = has('grid'); terrU.uGrid.value = has('grid') ? 0.75 : 0.18; AWY.W12.visible = r === 'W12' && !has('msa') && S.mode !== 'direct'; AWY.W47.visible = r === 'W47'; for (const q in P) if (P[q].mesh) P[q].mesh.visible = S.mode === 'direct' ? q === 'LOM' || q === 'RHO' : RT[r].fx.includes(q) || S.tune === q;
}
/* ---------- Zahlen auf den Feldern, wie auf der Karte: Tausender gross, Hunderter klein ---------- */
const NUM = group(scene);
for (const c of CELLS) {
  const K = canvasTex(256, 160), g = K.g, a = String(Math.floor(c.alt / 1000)), b = String(c.alt / 100 % 10); g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.strokeStyle = 'rgba(4,30,20,.75)'; g.fillStyle = '#d9ffec';
  g.font = '800 128px Inter, system-ui, sans-serif'; const w = g.measureText(a).width; g.lineWidth = 10; const x = 118 - w / 2; g.strokeText(a, x, 132); g.fillText(a, x, 132); g.font = '800 66px Inter, system-ui, sans-serif'; g.strokeText(b, x + w + 4, 84); g.fillText(b, x + w + 4, 84); K.t.needsUpdate = true;
  const m = mesh(new T.PlaneGeometry(30, 18.75), new T.MeshBasicMaterial({ map: K.t, transparent: true, depthWrite: false, side: T.DoubleSide }), NUM, [(c.x0 + c.x1) / 2, Y(c.alt) + 0.15, (c.z0 + c.z1) / 2 + (c.la === 46 ? 24 : 0)], [-Math.PI / 2, 0, 0]); m.renderOrder = 8; c.num = m;
}
/* ---------- Funkempfang als Vorhang über der Strecke: grün = Sichtlinie zum Funkfeuer, rot = im Schatten der Berge ---------- */
const REC = group(scene), recM = mesh(new T.BufferGeometry(), surfM(), REC), recL = tubes(2.4); recM.frustumCulled = false; recM.renderOrder = 3; recL.renderOrder = 9; REC.add(recL); let recK = '';
function drawRec() {
  REC.visible = !!S.tune && S.mode !== 'direct'; if (!REC.visible) return; const R = RT[S.mode === 'w47' ? 'W47' : 'W12'], k = R.id + S.tune; if (k === recK) return; recK = k;
  const pos = [], col = [], top = 24000, C0 = []; for (let d = 0; d <= R.L + 0.01; d += R.L / 140) { const p = R.at(Math.min(d, R.L)), v = S.tune === 'auto' ? R.vorAt(d) : S.tune; C0.push({ x: p.x, z: p.z, g: gFt(p.x, p.z), l: Math.min(top, losFt(P[v], p.x, p.z)), v }); }
  const quad = (a, b, y0, y1, y2, y3, c, o) => { for (const [p, y] of [[a, y0], [b, y1], [a, y2], [b, y1], [b, y3], [a, y2]]) { pos.push(p.x, Y(y), p.z); col.push(...c, o); } };
  for (let i = 0; i < C0.length - 1; i++) { const a = C0[i], b = C0[i + 1]; quad(a, b, a.g, b.g, a.l, b.l, [0.95, 0.2, 0.25], 0.42); quad(a, b, a.l, b.l, top, top, [0.2, 0.85, 0.5], 0.2); }
  recM.geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); recM.geometry.setAttribute('color', new T.Float32BufferAttribute(col, 4)); tubeGeo([{ p: C0.map(q => V(q.x, Y(q.l), q.z)), c: '#ffffff', a: 0.95 }], recL.geometry);
}
/* ---------- Wind über dem Alpenkamm: Stromlinien von Süden nach Norden, über den Gipfeln schneller ---------- */
const AIR = flowTubes(3, 0.8); AIR.renderOrder = 12; AIR.material.uniforms.uB.value = 0.35; scene.add(AIR);
(function luft() {
  const L = [], g = P.GOTAR, hm = (x, z) => { let m = 0; for (let a = -4; a <= 4; a += 2) for (let b = -4; b <= 4; b += 2) m = Math.max(m, hM(x + a, z + b)); return m; };
  for (let q = -18; q <= 18; q += 6) for (const u of [900, 1900]) { const h = [], p = []; for (let z = g.z + 46; z >= g.z - 46; z -= 2) h.push(hm(g.x + q, z)); for (let i = 0; i < h.length; i++) { let s = 0, n = 0; for (let w = -4; w <= 4; w++) if (h[i + w] !== undefined) { s += h[i + w]; n++; } const y = lerp(2600, s / n, u < 1000 ? 0.85 : 0.55) + u; p.push(V(g.x + q, y / 1000 * EX, g.z + 46 - i * 2)); } L.push({ p, c: '#bfe3ff', a: 0.9, dash: 9 }); }
  tubeGeo(L, AIR.geometry);
})();
