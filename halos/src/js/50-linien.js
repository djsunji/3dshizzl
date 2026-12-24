// Ansicht «From outside»: der Weg des Lichts von der Sonne zu den Teilchen und von dort ins Auge, als Linien über dem Bild.
const GEO = tubes(2.2), GEOA = tubes(1.6); overScene.add(GEO, GEOA); GEO.material.depthTest = GEOA.material.depthTest = false;
const EYEM = new T.Sprite(new T.SpriteMaterial({ color: '#d6246e', depthTest: false, sizeAttenuation: false, map: (() => { const K = canvasTex(64, 64), g = K.g; g.fillStyle = '#fff'; g.beginPath(); g.arc(32, 32, 30, 0, TAU); g.fill(); return K.t; })() })); EYEM.scale.setScalar(0.018); overScene.add(EYEM);
const GX = { k: '', ring: V(0, 0, 0), arc: V(0, 0, 0), ax: V(0, 0, 0), a: 0, L: 0 };
const dirOf = (az, el) => { const s = Math.atan2(SUN.x, SUN.z) + az * DEG, e = el * DEG; return V(Math.sin(s) * Math.cos(e), Math.sin(e), Math.cos(s) * Math.cos(e)); };                     // az: Abstand vom Azimut der Sonne
const axis = p => HA.P[p].at === 'sun' ? SUN.clone() : HA.P[p].at === 'sub' ? V(SUN.x, -SUN.y, SUN.z) : SUN.clone().negate();
const ringA = p => ({ halo: 21.8, rainbow: 42, fogbow: 40 })[p] || (p === 'corona' ? HA.corona(S.r) * 1.2 : p === 'glory' ? HA.glory(S.r) : 0);
// Richtungen, aus denen das Auge das Licht bekommt
function rays(p) {
  if (p === 'dogs') return [-1, 1].map(s => dirOf(s * (HA.dog(S.el) || 40), S.el)); if (p === 'cza') return S.el < 32 ? [-28, -14, 0, 14, 28].map(a => dirOf(a, HA.cza(S.el) - Math.abs(a) * 0.03)) : []; if (p === 'pillar') return [2.5, 5, 8, 11].map(a => dirOf(0, S.el + a)); if (p === 'subsun') return [axis(p)];
  const A = axis(p), a = ringA(p) * DEG, u = V(0, 1, 0).cross(A).normalize(), w = A.clone().cross(u), n = 28; return [...Array(n)].map((_, k) => { const q = k / n * TAU + Math.PI / 2; return A.clone().multiplyScalar(Math.cos(a)).addScaledVector(u, Math.sin(a) * Math.cos(q)).addScaledVector(w, Math.sin(a) * Math.sin(q)); });
}
// Punkt in der Wolke, im Regen oder am Boden, den die Blickrichtung trifft
function hitP(o, d) {
  const k = skyKey(), top = { cs: 8300, ac: 4100, deck: TOP.deck, cold: TOP.cold, ice: TOP.ice, fog: 0, shower: 0 }[k]; let L = { cs: 24000, ac: 9000, shower: 3600, fog: 260, deck: 6000, cold: 6000, ice: 9000 }[k];
  if (top && (top - o.y) * d.y > 0) L = Math.min(L, (top - o.y) / d.y); if (!top && d.y < 0) L = Math.min(L, (HA.GND + 15 - o.y) / d.y); return o.clone().addScaledVector(d, Math.max(L, 1));
}
function placeGeo() {
  const on = S.mode === 'sky' && S.view === 'geo'; GEO.visible = GEOA.visible = on; EYEM.visible = on && !air(); EYEM.position.copy(eye); if (!on) return; const k = [S.p, S.el, S.r, S.h].join(); if (GX.k === k) return; GX.k = k;
  const p = S.p, A = axis(p), D = rays(p), P = D.map(d => hitP(eye, d)), far = Math.max(1, ...P.map(q => q.distanceTo(eye))), L1 = [], L2 = [], full = D.length > 8, col = HA.P[p].wat ? '#ff6a5a' : '#8fd0ff';
  P.forEach((q, i) => { const show = !full || i % 4 === 0; L2.push({ p: [q, eye.clone()], c: col, a: show ? 0.85 : 0.25 }); if (show) L2.push({ p: [q.clone().addScaledVector(SUN, far * 0.8), q], c: '#ffd23a', a: 0.05, a1: 0.9 }); });
  if (full) { const s = P.map((q, i) => [q, P[(i + 1) % P.length]]); for (const [a, b] of s) L1.push({ p: [a, b], c: '#ffffff', a: 0.95 }); } else P.forEach(q => { const r = far * 0.012; L1.push({ p: [...Array(20)].map((_, i) => q.clone().add(V(Math.cos(i / 20 * TAU) * r, 0, Math.sin(i / 20 * TAU) * r))), c: '#ffffff', closed: true }); });
  const e = hitP(eye, A), up = HA.P[p].at === 'anti' ? D[0] : D[Math.floor(D.length / 2)] || A; GX.L = far; GX.ax.copy(e); L2.push({ p: seg(eye, HA.P[p].at === 'sun' ? eye.clone().addScaledVector(A, far * 1.15) : e, 40), c: '#ffffff', a: 0.9, dash: 18 }); if (HA.P[p].at !== 'sun') L2.push({ p: [eye.clone().addScaledVector(SUN, far * 0.9), eye.clone()], c: '#ffd23a', a: 0.05, a1: 0.9 });
  const R = Math.min(far * 0.34, e.distanceTo(eye) * 0.6), top = full ? D.reduce((a, b) => a.y > b.y ? a : b) : up, B0 = p === 'subsun' ? SUN.clone() : A, n = 24, arc = [...Array(n + 1)].map((_, i) => { const v = B0.clone().lerp(top, i / n).normalize(); return eye.clone().addScaledVector(v, R); }); GX.a = B0.angleTo(top) / DEG; if (GX.a > 0.5) L1.push({ p: arc, c: '#ffffff', a: 1 }); GX.arc.copy(arc[n >> 1]); GX.ring.copy(full ? hitP(eye, top) : P[P.length >> 1] || e);
  if (p === 'subsun') { const h = V(SUN.x, 0, SUN.z).normalize(); L2.push({ p: seg(eye, eye.clone().addScaledVector(h, far), 40), c: '#ffffff', a: 0.6, dash: 24 }); }
  tubeGeo(L1, GEO.geometry); tubeGeo(L2, GEOA.geometry);
}
