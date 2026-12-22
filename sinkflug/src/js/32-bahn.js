// Piste 34, Gleitweg, Höhenfenster an Punkten, Mindesthöhen als Stufen und der Wind längs der Strecke.
/* ---------- Piste ---------- */
const RWY = group(scene);
(function piste() {
  const K = canvasTex(64, 1024), g = K.g; g.fillStyle = '#3b414b'; g.fillRect(0, 0, 64, 1024); g.fillStyle = '#f4f6fa'; g.fillRect(3, 0, 2, 1024); g.fillRect(59, 0, 2, 1024); for (let y = 90; y < 940; y += 44) g.fillRect(31, y, 3, 24); for (let i = 0; i < 6; i++) { g.fillRect(8 + i * 4 + (i > 2 ? 0 : 0), 984, 2.4, 34); g.fillRect(36 + i * 4, 984, 2.4, 34); g.fillRect(8 + i * 4, 6, 2.4, 34); g.fillRect(36 + i * 4, 6, 2.4, 34); } K.t.needsUpdate = true;
  const m = mesh(new T.PlaneGeometry(0.16, 3.3), new T.MeshBasicMaterial({ map: K.t, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), RWY); const c = ahead(THR, RWH, 1.65 / NMK); let y = 0; for (let d = -0.2; d < 2; d += 0.1) { const p = ahead(THR, RWH, d); y = Math.max(y, hY(p.x, p.z)); }
  m.rotation.set(-Math.PI / 2, 0, 0); RWY.rotation.y = -RWH * DEG; RWY.position.set(c.x, y + 0.03, c.z); m.renderOrder = 2;
})();
/* ---------- Gleitweg: Band von 2.3° bis 3.7° auf den letzten 14 NM, in der Mitte die 3°, darüber der falsche bei 9° ---------- */
const GPG = group(scene), GPM = mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: COL.gp, transparent: true, opacity: 0.32, depthWrite: false, side: T.DoubleSide }), GPG), GPL = tubes(2.6), GPF = tubes(2.6); GPM.renderOrder = 6; GPL.renderOrder = 9; GPF.renderOrder = 9; GPG.add(GPL, GPF);
(function gleitweg() {
  const h = (d, a) => ELEV + d * ftNm(a), P0 = d => ahead(THR, RWH + 180, d), pos = [], n = 28, q = (d, a) => { const p = P0(d); return [p.x, Y(h(d, a)), p.z]; };
  for (let i = 0; i < n; i++) { const a = 14 * i / n, b = 14 * (i + 1) / n; pos.push(...q(a, 2.3), ...q(b, 2.3), ...q(a, 3.7), ...q(b, 2.3), ...q(b, 3.7), ...q(a, 3.7)); } GPM.geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  tubeGeo([{ p: [V(...q(0, 3)), V(...q(14, 3))], c: COL.gp }], GPL.geometry); tubeGeo([{ p: [...Array(21)].map((_, i) => V(...q(8 * i / 20, 9))), c: COL.red, dash: 14 }], GPF.geometry);
})();
/* ---------- Höhenfenster: rote Wand auf der verbotenen Seite, Rahmen quer zur Strecke ---------- */
const WANDM = CURT.material.clone(), WING = group(scene); let winK = '', WINS = [];
// wins: 'KEMBO<150,MURTA>90' (Punkte aus WPT, < höchstens, > mindestens, Flugfläche)
const WPT = { KEMBO: 45, LUMIS: 28 };                                          // NM vor der Schwelle
function drawWins() {
  const k = S.wins + '|' + FL.o.rt; if (k !== winK) {
    winK = k; while (WING.children.length) { const c = WING.children[0]; WING.remove(c); c.geometry.dispose(); } WINS = [];
    for (const s of S.wins.split(',').filter(Boolean)) {
      const [, id, op, v] = s.match(/^(\w+)([<>])(\d+)$/), d = WPT[id], h = +v * 100, r = rtNow(), p = r.at(r.L - d), n = (p.hdg + 90) * DEG, w = 5, a = V(p.x - Math.sin(n) * w, 0, p.z + Math.cos(n) * w), b = V(p.x + Math.sin(n) * w, 0, p.z - Math.cos(n) * w), y0 = Y(h), y1 = Y(op === '<' ? h + 6500 : Math.max(p2g(p) + 300, h - 6500));
      const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute([a.x, y0, a.z, b.x, y0, b.z, a.x, y1, a.z, b.x, y0, b.z, b.x, y1, b.z, a.x, y1, a.z], 3)); G.setAttribute('color', new T.Float32BufferAttribute([1, 0.23, 0.29, 0.62, 1, 0.23, 0.29, 0.62, 1, 0.23, 0.29, 0.06, 1, 0.23, 0.29, 0.62, 1, 0.23, 0.29, 0.06, 1, 0.23, 0.29, 0.06], 4));
      const m = mesh(G, WANDM, WING); m.renderOrder = 8; const l = tubes(3); l.renderOrder = 9; tubeGeo([{ p: [V(a.x, y0, a.z), V(b.x, y0, b.z)], c: '#ffffff' }, { p: [V(p.x, y0, p.z), V(p.x, Y(p2g(p)), p.z)], c: '#ffffff', a: 0.5 }], l.geometry); WING.add(l); WINS.push({ id, op, h, d, p: V(p.x, y0, p.z) });
    }
  }
  WING.visible = !!S.wins;
}
const p2g = p => gFt(p.x, p.z), hAtD = d => FL.A.h[tAt(d)], winOk = w => w.op === '<' ? hAtD(w.d) <= w.h + 50 : hAtD(w.d) >= w.h - 50;
/* ---------- Mindesthöhen je 10 NM als Stufen ---------- */
const MING = {};
for (const id in RT) {
  const G = MING[id] = group(scene), R = RT[id], pos = [], col = [], L = [], c = rgb(COL.min), w = 5 * NMK, side = (s, q) => { const p = R.at(s), n = (p.hdg + 90) * DEG; return [p.x + Math.sin(n) * q * w, p.z - Math.cos(n) * q * w]; };
  R.min.forEach((m, i) => { if (m.a > R.L - 17) return; const b = Math.min(m.b, R.L - 16), y = Y(m.alt), P1 = [], P2 = []; for (let s = m.a; s <= b + 0.01; s += (b - m.a) / 8) { P1.push(side(s, -1)); P2.push(side(s, 1)); } const v = (p, yy, a) => { pos.push(p[0], yy, p[1]); col.push(...c, a); };
    for (let k = 0; k < P1.length - 1; k++) { v(P1[k], y, 0.3); v(P1[k + 1], y, 0.3); v(P2[k], y, 0.3); v(P2[k], y, 0.3); v(P1[k + 1], y, 0.3); v(P2[k + 1], y, 0.3); } const nx = R.min[i + 1], a0 = P1[P1.length - 1], b0 = P2[P2.length - 1]; if (nx && nx.a <= R.L - 17) { const y2 = Y(nx.alt); v(a0, y, 0.22); v(b0, y, 0.22); v(a0, y2, 0.22); v(b0, y, 0.22); v(b0, y2, 0.22); v(a0, y2, 0.22); }
    L.push({ p: [...P1, ...P2.slice().reverse()].map(p => V(p[0], y, p[1])), c: COL.min, closed: true }); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 4)); const m = mesh(g, WANDM, G); m.renderOrder = 4; m.frustumCulled = false; const l = tubes(1.8); l.renderOrder = 4.5; tubeGeo(L, l.geometry); G.add(l); G.visible = false;
}
/* ---------- Wind längs der Strecke: Stromlinien neben dem Sollprofil, oben stärker als unten ---------- */
const AIR = flowTubes(3, 0.8); AIR.renderOrder = 7; AIR.material.uniforms.uB.value = 0.18; scene.add(AIR); let airK = '';
function drawAir() {
  const w = S.mode === 'game' ? GAME.o.tw : S.mode === 'idle' ? S.tw : 0; AIR.visible = !!w; if (!w) return; const k = [w > 0, FL.o.rt, Math.round(FL.d0)].join(); AIR.material.uniforms.uSp.value = 0.25 + Math.abs(w) / 60; if (k === airK) return; airK = k;
  const r = rtNow(), L = []; for (const q of [-1, 1]) for (const e of [0, 1]) { const p = []; for (let d = FL.d0; d > 14; d -= 2) { const c = r.at(r.L - d), n = (c.hdg + 90) * DEG, o = (5 + e * 5) * q; p.push(V(c.x + Math.sin(n) * o, Y(planH(d) + 1500 - e * 2500), c.z - Math.cos(n) * o)); } if (w < 0) p.reverse(); L.push({ p, c: COL.wind, a: 0.95, dash: 16 }); }
  tubeGeo(L, AIR.geometry);
}
