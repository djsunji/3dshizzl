// Was man sonst nicht sieht: Drehmoment mit Radlasten, Propellerstrahl als Rauchfäden, Schubkarte der Propellerscheibe, Kreiselkräfte, Gieren. Alles hängt am Flugzeug (FXG).
const FXG = group(scene), HI = 0.32;
// Gebogener Pfeil in der xy-Ebene seiner Gruppe; set(a0, da): Anfang und Bogen in rad
function curved(c, R, r) {
  const g = group(null), m = mStd(c, { roughness: 0.4, emissive: c, emissiveIntensity: HI }), t = new T.Mesh(new T.BufferGeometry(), m), h = new T.Mesh(new T.ConeGeometry(r * 2.9, r * 7, 18), m); g.add(t, h); g.mat = m; let key = '';
  g.set = (a0, da) => { g.visible = Math.abs(da) > 0.04; if (!g.visible) return; const k = a0.toFixed(2) + da.toFixed(2); if (k === key) return; key = k; const s = Math.sign(da), hl = r * 5 / R, P = []; for (let i = 0; i <= 40; i++) { const a = a0 + (da - s * hl * 0.6) * i / 40; P.push(V(Math.cos(a) * R, Math.sin(a) * R, 0)); } t.geometry.dispose(); t.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(P), 48, r, 10); const e = a0 + da; h.position.set(Math.cos(e) * R, Math.sin(e) * R, 0); h.rotation.z = e + (s > 0 ? 0 : Math.PI); };
  g.pt = a => V(Math.cos(a) * R, Math.sin(a) * R, 0); return g;
}
const inRoll = (c, R, r) => { const p = group(FXG), g = curved(c, R, r); p.rotation.y = Math.PI / 2; p.add(g); g.p = p; return g; };          // Ebene quer zur Propellerachse: Winkel a zeigt auf y = sin a, z = −cos a
const arr = (c, r) => { const a = arrow(c, r); a.visible = false; FXG.add(a); return a; };
const hue = (a, c) => { a.userData.mat.color.copy(lin(c)); a.userData.mat.emissive.copy(lin(c)); };
const E = {
  rot: inRoll('#33475f', 0.78, 0.028), rea: inRoll(FXC.t, 1.35, 0.05), wl: arr(FXC.t, 0.035), wr: arr(FXC.t, 0.035), al: arr(FXC.t, 0.035), ar: arr(FXC.t, 0.035),
  fw: arr('#0b57d0', 0.045), ff: arr(FXC.s, 0.045), pr: arr(FXC.p, 0.035), pl: arr('#3f8fe8', 0.035), th: arr('#33475f', 0.045), g1: arr('#f2a516', 0.04), g2: arr(FXC.g, 0.05), ru: arr(FXC.r, 0.045),
};
const YAWP = group(FXG), YAW = curved(FXC.y, 3.1, 0.07); YAWP.rotation.x = Math.PI / 2; YAWP.add(YAW);                                 // Winkel a zeigt auf x = cos a, z = sin a: positiv nach rechts
const YRU = curved(FXC.r, 3.1, 0.055); YAWP.add(YRU); YRU.position.z = -0.28;
// Schiefe Flosse: Rumpfachse hell, Flosse grau, Winkel stark vergrössert
const FINL = group(FXG); { const bar = (c, a) => { const m = new T.Mesh(new T.BoxGeometry(2.6, 0.03, 0.07), new T.MeshBasicMaterial({ color: lin(c), toneMapped: false })); m.rotation.y = a; m.position.y = a ? 0.04 : 0; FINL.add(m); }; bar('#ffffff', 0); bar('#d6246e', 7 * DEG); FINL.visible = false; }
const GARC = inRoll('#f2c21a', 1.0, 0.024), WINDS = [0, 1, 2].map(() => arr('#9fd0ff', 0.022));
const STR = makeStrands(FXG, 0.03); let strK = ''; const SWV = 4;                            // Drall im Bild vierfach
// Drall: Fäden starten an der Scheibe und drehen sich mit dem gerechneten Winkel; Rumpf und Flügel nehmen nach hinten Drall weg
function strands(f, c) {
  const on = c.sw > 0.05 || f.A.contra, key = f.id + [Math.round(c.sw * 4), Math.round(c.us), Math.round(c.w || 0)].join(); STR.visible = true; if (key === strK) return; strK = key; const A = f.A, R0 = A.D / 2, px = f.geo.px, xf = f.geo.fin[0], L = [], n = LOW ? 12 : 18;
  for (let i = 0; i < n; i++) { const r0 = R0 * [0.92, 0.80][i % 2], p = []; let a = i / n * TAU; for (let k = 0; k <= 90; k++) { const x = px + 1.3 - (px + 1.3 - xf + 2.6) * k / 90, d = px - x, u = clamp(d / (px - xf), 0, 1.3), dx = (px + 1.3 - xf + 2.6) / 90; if (d > 0) a += A.dir * SWV * Math.tan(c.sw * DEG) / Math.max(0.55, r0) * dx * lerp(1, A.ks, Math.min(1, u)) * 1.0; const r = Math.max(r0 * (d < 0 ? lerp(1, 1.16, Math.min(1, -d / 1.3)) : lerp(1, 0.86, Math.min(1, d / 1.6))), f.geo.rf * lerp(1.1, 0.75, clamp(u, 0, 1))); p.push(V(x, Math.cos(a) * r + (d > 0 ? 0.10 * u : 0), Math.sin(a) * r)); } L.push({ p, c: i % 3 ? '#1f7ae0' : '#8fc8ff', a: 0.95 }); }
  STR.set(L, 1.5, on ? clamp(c.us / 26, 0.5, 2.2) : 1);
}
// Schubkarte: jedes Feld der Scheibe gegen den Mittelwert seines Radius, orange mehr, blau weniger
const DISC = (() => {
  const na = 48, nr = 8, P = [], I = [], col = new Float32Array((nr + 1) * (na + 1) * 3); for (let i = 0; i <= nr; i++) for (let j = 0; j <= na; j++) { const r = 0.22 + 0.76 * i / nr, a = j / na * TAU; P.push(0, Math.cos(a) * r, Math.sin(a) * r); } for (let i = 0; i < nr; i++) for (let j = 0; j < na; j++) { const q = i * (na + 1) + j; I.push(q, q + 1, q + na + 1, q + 1, q + na + 2, q + na + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setIndex(I); const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.62, side: T.DoubleSide, depthWrite: false, toneMapped: false })); m.renderOrder = 5; FXG.add(m); m.visible = false; let key = '';
  const A0 = lin('#eef3f9'), A1 = lin('#ff7a1a'), A2 = lin('#2f8bff'), q = new T.Color();
  m.set = (d, kt, k) => { if (k === key) return; key = k; const M = Array.from({ length: d.nr }, (_, i) => { let s = 0; for (let j = 0; j < d.na; j++) s += d.f[i * d.na + j][2]; return s / d.na; }); for (let i = 0; i <= nr; i++) for (let j = 0; j <= na; j++) { const a = clamp(Math.round(i / nr * d.nr - 0.5), 0, d.nr - 1), b0 = j / na * d.na - 0.5, b = Math.floor(b0), u = b0 - b, G = b => d.f[a * d.na + ((b % d.na) + d.na) % d.na][2], v = Math.abs(M[a]) < 1e-3 ? 0 : clamp((lerp(G(b), G(b + 1), u) / M[a] - 1) / 0.55 * Math.sign(M[a]), -1, 1) * kt; q.copy(A0).lerp(v > 0 ? A1 : A2, Math.pow(Math.abs(v), 0.8)); const o = (i * (na + 1) + j) * 3; col[o] = q.r; col[o + 1] = q.g; col[o + 2] = q.b; } g.attributes.color.needsUpdate = true; }; return m;
})();
const showOf = () => S.place === 'four' ? '' : S.show;
// c: Zustand aus cNow(); alles in Flugzeugachsen
function effects(f, c) {
  const k = showOf(), A = f.A, G = f.geo, R0 = A.D / 2, dir = A.dir, on = {}; FXG.position.copy(f.g.position); FXG.quaternion.copy(f.body.quaternion); FXG.visible = !!k && f.g.visible; for (const n in E) E[n].visible = false; GARC.visible = false; WINDS.forEach(w => { w.visible = false; }); DISC.visible = false; STR.visible = false; if (!FXG.visible) return;
  const u = S.view === 'prop' ? 0.8 : 1, mx = c.kr * A.dm || 1, hub = V(G.px + 0.12, 0, 0);
  // Gieren als Bogen vor dem Flugzeug: Summe oder nur die gezeigte Wirkung; Seitenruder dagegen
  const N = k === 'y' ? c.sum : k === 't' ? c.nt : k === 's' ? c.ns : k === 'p' ? c.np : c.ng, col = FXC[k], sz = v => Math.sign(v) * clamp(Math.abs(v) / mx * 1.5, 0.14, 1.0), far = !['prop', 'fin', 'gear', 'side'].includes(S.view); YAW.mat.color.copy(lin(col)); YAW.mat.emissive.copy(lin(col)); YAWP.position.set(0.4, G.rf + (f.id === 'c172' ? 0.75 : 0.35), 0);
  const yaw = far && Math.abs(N) / mx > 0.012 && !(k === 'g' && S.place === 'air') && !(k === 't' && c.air); YAW.set(Math.sign(N) * 0.04, yaw ? sz(N) : 0); const Nr = c.ru * mx; YRU.set(Math.sign(Nr) * 0.04, far && k === 'y' && Math.abs(c.ru) > 0.02 ? sz(Nr) : 0); on.yaw = YAW.visible;
  const spin = () => { E.rot.p.position.set(G.px + 0.35, 0, 0); E.rot.set(Math.PI / 2 - 0.9 * dir, 1.8 * dir); };
  if (k === 't') { if (!A.contra) { spin(); E.rea.p.position.set(-0.6, 0, 0); const q = clamp(c.Q / (A.P / (A.rpm1 / 60 * TAU)), 0, 1); E.rea.set(Math.PI / 2 + dir * 0.6, -dir * (0.5 + 1.2 * q)); }
    if (!c.air) { const s = 0.55 / (A.m * PE.G / 2) * 1.5, y = G.wy + 0.35; E.wl.set(V(G.xm, y + c.wl * s, -G.zm), V(0, -1, 0), c.wl * s); E.wr.set(V(G.xm, y + c.wr * s, G.zm), V(0, -1, 0), c.wr * s); }
    else if (S.hands && Math.abs(c.ail || 0) > 0.02) { const L = clamp(Math.abs(c.ail) * 0.22 + 0.45, 0.5, 1.6), [x, y, z] = G.tip, s = Math.sign(c.ail); E.al.set(V(x, y + (s > 0 ? 0.12 : -0.1), -z), V(0, s, 0), L); E.ar.set(V(x, y - (s > 0 ? 0.1 : -0.12), z), V(0, -s, 0), L); } }
  if (k === 's') { strands(f, c); const a = -dir * clamp(c.sw * A.ks * SWV, -35, 35) * DEG, [x, y] = G.fin; if (!A.contra && c.sw > 0.1) { const d = V(-Math.cos(a), 0, -Math.sin(a)); E.fw.set(V(x + 0.75, y, 0).addScaledVector(d, -1.7), d, 1.55); const Lf = clamp(Math.abs(c.ns) / mx * 2.6, 0.35, 1.9); E.ff.set(V(x - 0.1, y + 0.15, -dir * (Lf + 0.1)), V(0, 0, dir), Lf); } }
  if (k === 'p') { const d = PE.disc(A, c.V, { Om: c.Om, w: c.w, T: c.T }, c.al, 8, 24), q = PE.sides(d), P = dir > 0 ? [q.r, q.l] : [q.l, q.r], m = (Math.abs(P[0][2]) + Math.abs(P[1][2])) / 2 || 1; f.disc = { down: P[0], up: P[1], arm: d.arm }; DISC.visible = true; DISC.position.set(G.px + 0.02, 0, 0); DISC.scale.setScalar(R0); DISC.set(d, clamp(c.T / 500, 0, 1), [f.id, c.al.toFixed(1), c.V.toFixed(0), c.T.toFixed(0)].join()); spin(); const z = dir * 0.7 * R0, Ln = v => clamp(v / m, 0, 2.4) * 0.75 * u * Math.min(1, c.T / 400); if (c.T > 30) { E.pr.set(V(G.px + 0.06, 0, z), V(1, 0, 0), Ln(P[0][2])); E.pl.set(V(G.px + 0.06, 0, -z), V(1, 0, 0), Ln(P[1][2])); E.th.set(V(G.px + 0.4, 0, clamp(d.arm * 5, -0.62 * R0, 0.62 * R0)), V(1, 0, 0), 1.9 * u); }
    if (S.view !== 'fin') WINDS.forEach((w, i) => { const a = c.al * DEG, L = 1.3, v = V(-Math.cos(a), Math.sin(a), 0); w.set(V(G.px + 1.0, (i - 1) * 0.62 * R0, -dir * 0.98 * R0).addScaledVector(v, -L), v, L); }); }
  if (k === 'g' && !A.contra) { spin(); const m = gyroNow(c); if (m) { const a = m.psi, b = m.psi + dir * Math.PI / 2, L = 0.4 + 0.9 * m.k, sh = S.view === 'rear' || S.view === 'top' ? 1 : 0, pt = a => V(G.px + 0.08 - sh * (L + 0.1), Math.cos(a) * R0 * 0.88, Math.sin(a) * R0 * 0.88); E.g1.set(pt(a), V(1, 0, 0), L); E.g2.set(pt(b), V(1, 0, 0), L * 1.1); GARC.p.position.set(G.px + 0.08, 0, 0); GARC.scale.setScalar(R0 * 0.88); GARC.set(Math.PI / 2 + a, dir * (Math.PI / 2 - 0.12)); GARC.visible = true; f.gy = m; } else f.gy = null; }
  const cf = k === 'y' && S.fin && S.place === 'air' && S.view !== 'prop'; FINL.visible = cf; if (cf) FINL.position.set(G.fin[0], G.fin[1] + 1.05, 0);
  if (k === 'y' && Math.abs(c.ru) > 0.03) { const [x, y] = G.fin, s = -Math.sign(c.ru); E.ru.set(V(x - 0.5, y, s * 0.12), V(0, 0, s), clamp(Math.abs(c.ru) * 2.4, 0.4, 2)); }
}
// Kreisel: Lage der Kraft an der Scheibe (psi ab oben, im Uhrzeigersinn vom Cockpit aus). Druck nach vorn oben heisst Nase nach unten.
const MV = { down: [0, 'Nose goes down'], left: [Math.PI / 2, 'Nose goes left'], up: [Math.PI, 'Nose goes up'], right: [-Math.PI / 2, 'Nose goes right'] };
const gyRes = (m, dir) => { const L = ['down', 'left', 'up', 'right']; return L[(L.indexOf(m) + (dir > 0 ? 1 : 3)) % 4]; };       // eine Vierteldrehung weiter im Drehsinn
function gyroNow(c) { if (S.place === 'air') { const h = MOV; return h.m && h.k > 0.05 ? { m: h.m, psi: MV[h.m][0], k: h.k } : null; } const q = c.q || 0; if (Math.abs(q) < 0.7) return null; const m = q > 0 ? 'up' : 'down'; return { m, psi: MV[m][0], k: clamp(Math.abs(q) / 6, 0.1, 1) }; }
// Spur auf der Piste
function ribbon(par, c, w) { const m = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: lin(c), transparent: true, opacity: 0.85, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -10, toneMapped: false })); m.frustumCulled = false; m.renderOrder = 1; par.add(m); m.set = pts => { const P = [], I = []; pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1; for (const s of [1, -1]) P.push(p[0] - dz / l * w * s, p[1], p[2] + dx / l * w * s); if (i) { const o = i * 2; I.push(o - 2, o - 1, o, o - 1, o + 1, o); } }); m.geometry.dispose(); m.geometry = new T.BufferGeometry(); m.geometry.setAttribute('position', new T.Float32BufferAttribute(P, 3)); m.geometry.setIndex(I); }; return m; }
