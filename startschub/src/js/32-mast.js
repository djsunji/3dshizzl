// Das Hindernis: ein Gittermast auf dem bewaldeten Hügel, 6,5 km nach dem Anfang der Piste. Die Höhe der Spitze über dem Platz ist einstellbar.
// Darüber die Marke «Spitze + 35 ft» und die Netto- und Brutto-Bahn mit einem Triebwerk.
const MAST = { g: new T.Group(), seg: [], h: -1, base: 0 };
world.add(MAST.g); MAST.base = hAtGround(HILL.x, HILL.z); MAST.g.position.set(HILL.x, MAST.base, HILL.z);
{
  const red = mS(0xc8322b, { roughness: 0.55, metalness: 0.25 }), wh = mS(0xf1f1ee, { roughness: 0.55, metalness: 0.25 }), H = 6, W = 1.5;
  const bar = (a, b, r) => { const d = b.clone().sub(a), g = new T.CylinderGeometry(r, r, d.length(), 6); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize())); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); return g; };
  const join = L => { const o = new T.BufferGeometry(); for (const n of ['position', 'normal']) { const A = L.map(g => g.toNonIndexed().attributes[n].array), F = new Float32Array(A.reduce((s, a) => s + a.length, 0)); let k = 0; for (const a of A) { F.set(a, k); k += a.length; } o.setAttribute(n, new T.BufferAttribute(F, 3)); } return o; };
  const c = [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(p => [p[0] * W, p[1] * W]), L = [];
  for (let i = 0; i < 4; i++) { const a = c[i], b = c[(i + 1) % 4]; L.push(bar(V(a[0], 0, a[1]), V(a[0], H, a[1]), 0.13), bar(V(a[0], 0, a[1]), V(b[0], H, b[1]), 0.06), bar(V(b[0], 0, b[1]), V(a[0], H, a[1]), 0.06), bar(V(a[0], H, a[1]), V(b[0], H, b[1]), 0.07)); }
  const geo = join(L);
  for (let i = 0; i < 36; i++) { const m = new T.Mesh(geo, Math.floor(i / 2) % 2 ? wh : red); m.position.y = i * H; m.castShadow = true; MAST.g.add(m); MAST.seg.push(m); }
  MAST.top = new T.Group(); MAST.g.add(MAST.top); const an = new T.Mesh(new T.CylinderGeometry(0.12, 0.2, 7, 6), red); an.position.y = -3.5; MAST.top.add(an);
  for (const y of [-14, -22]) for (const a of [0, 2.1, 4.2]) { const d = new T.Mesh(new T.CylinderGeometry(1.1, 1.1, 0.7, 18), wh); d.rotation.set(Math.PI / 2, 0, a, 'YXZ'); d.rotation.y = a; d.position.set(Math.sin(a) * 2.2, y, Math.cos(a) * 2.2); MAST.top.add(d); MAST.dish = MAST.dish || []; MAST.dish.push(d); }
  MAST.lamp = pts([[0, 0, 0, 0xff2b18]], glowMat(9, 4, 26)); MAST.top.add(MAST.lamp);
  box(MAST.g, 7, 3.4, 5, mS(0xb9b2a4), 9, -0.4, 4); box(MAST.g, 7.6, 0.4, 5.6, mS(0x4a4038), 9, 3, 4);
}
function setMast() {
  const top = S.c.ob * FT - MAST.base; if (Math.abs(top - MAST.h) < 0.01) return; MAST.h = top; const n = Math.max(0, Math.floor((top - 5) / 6)); MAST.seg.forEach((m, i) => { m.visible = i < n; }); MAST.top.position.y = Math.max(top, 3); MAST.top.visible = top > 6; MAST.dish.forEach(d => { d.visible = top > 45; });
}
const obL = tubes(2.6); obL.renderOrder = 24; OV.add(obL);
label('tag', () => V(HILL.x, S.c.ob * FT + 14, HILL.z), () => /^(mast|over)$/.test(S.view), 1).name = 'mast';
const mastLb = LB[LB.length - 1];
const netLb = label('v', () => netLb.p || V(), () => S.view === 'mast' && !!netLb.p, 2), grossLb = label('v', () => grossLb.p || V(), () => S.view === 'mast' && !!grossLb.p, 4);
function setPaths() {
  const o = PL.ob, scr = RT.SFC[S.c.sfc].scr * FT, z = HILL.z, x1 = RT.OBX + 1500, L = [];
  const Pn = (x, d) => { const a = Math.min(x - o.x0, o.d1), b = Math.max(0, x - o.x0 - o.d1); return Math.max(0, scr + (o.g1 + d) * a + (o.g2 + d) * b); };
  const line = d => [...Array(41)].map((_, i) => { const x = lerp(o.x0, x1, i / 40); return V(x, Pn(x, d), lerp(0, z, smooth(x, o.x0, o.x0 + 1500))); });
  const ok = o.net >= o.need; L.push({ p: line(0.008), c: '#ffffff', dash: 60, a: 0.95 }, { p: line(0), c: ok ? '#17a267' : '#e0364b' });
  const top = S.c.ob * FT, r = []; for (let i = 0; i < 36; i++) r.push(V(HILL.x + Math.cos(i / 36 * TAU) * 60, top + 35 * FT, HILL.z + Math.sin(i / 36 * TAU) * 60));
  L.push({ p: r, c: '#e08a00', closed: true }, { p: [V(HILL.x, top, HILL.z), V(HILL.x, top + 35 * FT, HILL.z)], c: '#e08a00' });
  tubeGeo(L, obL.geometry); const xN = RT.OBX - 500; netLb.p = V(xN, Pn(xN, 0), z); grossLb.p = V(xN + 1100, Pn(xN + 1100, 0.008), z);
  setLabel(netLb, `Net path <small>${fmt(o.net)} ft at the mast</small>`, undefined, 'lbl v ' + (ok ? 'grn' : 'red')); setLabel(grossLb, 'Gross path <small>one engine</small>', undefined, 'lbl v');
  setLabel(mastLb, `Mast ${fmt(S.c.ob)} ft${S.view === 'mast' ? ` <small>+ 35 ft = ${fmt(S.c.ob + 35)} ft</small>` : ''}`, '#e08a00');
}
