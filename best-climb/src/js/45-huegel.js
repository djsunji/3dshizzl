// Der «Steigberg»: Steigrate über Fahrt und Höhe als Fläche. Der Grat ist VY, die Berührlinie vom Ursprung ist VX, beide laufen an der
// absoluten Gipfelhöhe zusammen. Der Schnitt bei der eingestellten Höhe ist die bekannte Kurve mit Tangente.
const HILL = group(scene, [300, 420, 60]); HILL.visible = false;
const HX = v => v / 112 * 190, HZ = h => -h / 17000 * 150, HY = r => r / 730 * 62;
const hillS = new T.Mesh(new T.BufferGeometry(), new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.7, envMapIntensity: 0.5, transparent: true, opacity: 0.93 })), hillL = tubes(3.4), hillG = tubes(1.2), hillC = tubes(4.6); hillL.renderOrder = 23; hillG.renderOrder = 21; hillC.renderOrder = 24;
const plate = new T.Mesh(new T.BoxGeometry(206, 1.6, 166), new T.MeshBasicMaterial({ color: new T.Color(0x1a2c4c).convertSRGBToLinear(), toneMapped: false })); plate.position.set(97, -1, -75); HILL.add(plate, hillS, hillL, hillG, hillC);
const dotV = [C.vx, C.vy].map(c => { const m = new T.Mesh(new T.OctahedronGeometry(2.4, 0), new T.MeshStandardMaterial({ color: new T.Color(c).convertSRGBToLinear(), emissive: new T.Color(c).convertSRGBToLinear(), emissiveIntensity: 0.5 })); HILL.add(m); return m; });
const HL = {}, hl = (k, cls, pr) => { const o = HL[k] = { p: V(0, 0, 0) }; o.l = label(cls, () => o.p.clone().add(HILL.position), () => S.view === 'hill', pr); return o; };
hl('vx', 'v', 1); hl('vy', 'v', 1); hl('abs', 'dim', 2); for (const k of ['ax', 'ay', 'az']) { hl(k, 'sc', 5); HL[k].l.d.setAttribute('data-ar-keep', ''); } for (const k of ['s0', 's1', 's2', 'h0', 'h1', 'h2']) { hl(k, 'sc', 6); HL[k].l.d.setAttribute('data-ar-keep', ''); }
const wallS = new T.Mesh(new T.BufferGeometry(), new T.MeshStandardMaterial({ color: new T.Color('#2f6f8f').convertSRGBToLinear(), side: T.DoubleSide, roughness: 0.8, envMapIntensity: 0.4, transparent: true, opacity: 0.9 })); HILL.add(wallS);
let hillK = '', cutK = '', hTop = 17000;
const hc = h => ({ ...S.c, ac: 'c172', pa: h, oat: P.isaT(h), wind: 0 });
// Eine Reihe des Bergs in der Höhe h: Steigrate von der kleinsten bis zur grössten Fahrt, bei der noch gestiegen wird
function hillRow(h, NV) { const c = hc(h), e = P.env(c), s = P.speeds(c), f = v => P.perf(c, v, e).roc, root = (u, w) => { for (let n = 0; n < 40; n++) { const m = (u + w) / 2; if (f(m) > 0) u = m; else w = m; } return u; }, lo = f(e.vs) > 0 ? e.vs : root(s.vy, e.vs), hi = f(112) > 0 ? 112 : root(s.vy, 130), r = []; for (let j = 0; j <= NV; j++) { const v = lerp(lo, hi, j / NV); r.push([HX(v), Math.max(0, f(v))]); } return { r, s }; }
const cutH = () => clamp(S.c.pa, 0, hTop - 100);
function buildHill() {
  const NV = 40, k = [S.c.m, S.c.flap].join(), put = (n, x, y, z, t, c) => { HL[n].p.set(x, y, z); setLabel(HL[n].l, t, c); };
  if (k !== hillK) {                                                     // Gitter, Linien und Beschriftung für den ganzen Berg
    hillK = k; hTop = Math.min(17600, P.ceiling(hc(0), 0)); const G = [], VXl = [], VYl = []; for (let i = 0; i <= 45; i++) { const h = hTop * i / 45, { r, s } = hillRow(h, NV); if (i % 5 === 0) G.push({ p: r.map(q => V(q[0], HY(q[1]) + 0.25, HZ(h))), c: '#ffffff', a: 0.4 }); VXl.push(V(HX(s.vx), HY(s.px.roc) + 0.5, HZ(h))); VYl.push(V(HX(s.vy), HY(s.py.roc) + 0.5, HZ(h))); }
    tubeGeo([{ p: VXl, c: C.vx }, { p: VYl, c: C.vy }], hillL.geometry); const end = VYl[45].x;
    for (let v = 0; v <= 100; v += 20) G.push({ p: seg(V(HX(v), 0.1, 0), V(HX(v), 0.1, -150), 8), c: '#9fb4d6', a: 0.45 }); for (let h = 0; h <= 16000; h += 4000) G.push({ p: seg(V(0, 0.1, HZ(h)), V(190, 0.1, HZ(h)), 8), c: '#9fb4d6', a: 0.45 }); G.push({ p: seg(V(0, 0, 0), V(0, HY(900), 0), 8), c: '#ffffff', a: 0.9 }); tubeGeo(G, hillG.geometry);
    put('abs', end, 5, HZ(hTop) - 1, `Absolute ceiling <small>${fmt(Math.round(hTop / 100) * 100)} ft</small>`, '#0b2350'); put('ax', HX(80), -3, 11, 'Speed (IAS)'); put('az', -26, 0, HZ(8000), 'Altitude'); put('ay', 0, HY(900) + 4, 0, 'Rate of climb'); [20, 60, 100].forEach((v, i) => put('s' + i, HX(v), -1, 4, v + ' kt')); [4000, 12000, 16000].forEach((h, i) => put('h' + i, -14, 0, HZ(h), fmt(h) + ' ft'));
  }
  const h0 = cutH(), q = [h0, k].join(); if (q === cutK) return; cutK = q;   // der Berg ist bei der eingestellten Höhe aufgeschnitten
  const NA = 40, p = [], col = [], I = [], w = [], J = [], a = new T.Color(); let first = null, last = null;
  for (let i = 0; i <= NA; i++) { const h = lerp(h0, hTop, i / NA), { r } = hillRow(h, NV), z = HZ(h); r.forEach(([x, y], j) => { p.push(x, HY(y), z); const g = clamp(y / 900, 0, 1); a.setHSL(lerp(0.62, 0.1, Math.pow(g, 0.8)), 0.62, lerp(0.3, 0.52, g)).convertSRGBToLinear(); col.push(a.r, a.g, a.b); if (i && j) { const b = i * (NV + 1) + j; I.push(b, b - 1, b - NV - 1, b - 1, b - NV - 2, b - NV - 1); } }); if (!i) first = r; const n = w.length / 3; w.push(r[0][0], 0, z, r[0][0], HY(r[0][1]), z); if (last !== null) J.push(last, last + 1, n, n, last + 1, n + 1); last = n; }
  const n0 = w.length / 3; first.forEach(([x, y], j) => { w.push(x, 0, HZ(h0), x, HY(y), HZ(h0)); if (j) { const b = n0 + 2 * j; J.push(b - 2, b - 1, b, b, b - 1, b + 1); } });
  const set = (m, pos, idx, c) => { m.geometry.dispose(); const g = m.geometry = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); if (c) g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(idx); g.computeVertexNormals(); }; set(hillS, p, I, col); set(wallS, w, J);
  const s = P.speeds(hc(h0)), z = HZ(h0) + 0.5, g = s.px.roc / s.vx, u = Math.min(112, s.vx + 16);
  tubeGeo([{ p: first.map(([x, y]) => V(x, HY(y) + 0.6, z)), c: '#ffffff' }, { p: seg(V(0, 0.6, z), V(HX(u), HY(g * u) + 0.6, z), 40), c: C.vx, dash: 16 }, { p: seg(V(HX(s.vx), 0, z), V(HX(s.vx), HY(s.px.roc), z), 8), c: C.vx, a: 0.9 }, { p: seg(V(HX(s.vy), 0, z), V(HX(s.vy), HY(s.py.roc), z), 8), c: C.vy, a: 0.9 }], hillC.geometry);
  dotV[0].position.set(HX(s.vx), HY(s.px.roc) + 0.6, z); dotV[1].position.set(HX(s.vy), HY(s.py.roc) + 0.6, z); HL.vx.p.set(HX(s.vx) - 22, HY(s.px.roc) + 3, z); HL.vy.p.set(HX(s.vy) + 26, HY(s.py.roc) + 12, z); setLabel(HL.vx.l, `Vx ${kt(s.vx)} <small>${fmt(s.px.roc)} ft/min</small>`); setLabel(HL.vy.l, `Vy ${kt(s.vy)} <small>${fmt(s.py.roc)} ft/min</small>`); HL.vx.l.d.style.background = C.vx; HL.vy.l.d.style.background = C.vy;
}
