// Drei Auslegungen nebeneinander über Flugzyklen: Safe-Life (Fahrwerksbein), Fail-Safe (doppelter Beschlag), Damage Tolerance (Blech mit Riss).
const CON = group(scene);
const CX3 = { sl: -4, fs: 0, dt: 4 }, CB = {};
const cnU = { sl: { uL: { value: 0 } } };
{
  const steel = mStd('#39424d', { metalness: 0.7, roughness: 0.4 }), blue = mStd('#2f5fa8', { roughness: 0.45, metalness: 0.3 });
  const frame = x => { const g = group(CON, [x, 0, 0]); for (const sx of [-1.25, 1.25]) { mesh(new T.BoxGeometry(0.18, 3.7, 0.18), blue, g, [sx, 1.85, 0]).castShadow = true; mesh(new T.BoxGeometry(0.3, 0.1, 1.3), blue, g, [sx, 0.05, 0]).castShadow = true; } mesh(new T.BoxGeometry(2.7, 0.24, 0.24), blue, g, [0, 3.6, 0]).castShadow = true; return g; };
  // ---- Safe-Life: Fahrwerksbein (zwei Stück: das alte fährt hinaus, das neue hinein) ----
  const f1g = frame(CX3.sl), leg = () => {
    const g = new T.Group(), wh = mStd('#eef1f4', { roughness: 0.35, metalness: 0.2 });
    const put = (geo, mat, pos, rot) => { const m = mesh(geo, mat, g, pos, rot); m.castShadow = true; return m; };
    put(new T.CylinderGeometry(0.17, 0.15, 1.5, 32), wh, [0, 2.62, 0]); put(new T.CylinderGeometry(0.19, 0.19, 0.12, 32), wh, [0, 1.9, 0]); put(new T.CylinderGeometry(0.105, 0.105, 1.1, 32), M.chrome, [0, 1.35, 0]); put(new T.CylinderGeometry(0.15, 0.15, 0.3, 24), wh, [0, 0.72, 0]);
    put(new T.CylinderGeometry(0.075, 0.075, 1.0, 20), steel, [0, 0.62, 0], [Math.PI / 2, 0, 0]);
    for (const z of [-0.4, 0.4]) { const prof = [[0.3, -0.17], [0.42, -0.19], [0.54, -0.16], [0.58, -0.08], [0.58, 0.08], [0.54, 0.16], [0.42, 0.19], [0.3, 0.17]].map(p => new T.Vector2(p[0], p[1])); put(new T.LatheGeometry(prof, 48), M.black, [0, 0.62, z], [Math.PI / 2, 0, 0]); put(new T.CylinderGeometry(0.31, 0.31, 0.22, 32), M.alu, [0, 0.62, z], [Math.PI / 2, 0, 0]); }
    const rod = (a, b, r, mat) => { const d = b.clone().sub(a), m = put(new T.CylinderGeometry(r, r, d.length(), 16), mat); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m; };
    rod(V(0.12, 2.0, 0), V(0.95, 3.35, 0), 0.06, wh); rod(V(-0.17, 1.85, 0.09), V(-0.42, 1.3, 0.09), 0.03, wh); rod(V(-0.17, 1.85, -0.09), V(-0.42, 1.3, -0.09), 0.03, wh); rod(V(-0.42, 1.3, 0.09), V(-0.14, 0.75, 0.09), 0.03, wh); rod(V(-0.42, 1.3, -0.09), V(-0.14, 0.75, -0.09), 0.03, wh); rod(V(-0.42, 1.3, 0.13), V(-0.42, 1.3, -0.13), 0.035, steel);
    return g;
  };
  CB.legs = [leg(), leg()]; CB.legs.forEach(g => f1g.add(g)); CB.f1 = f1g;
  // ---- Fail-Safe: zwei Laschen Rücken an Rücken, Bolzen, Zugstange ----
  const f2g = frame(CX3.fs), sh = () => { const s = new T.Shape(); s.moveTo(-0.34, 0.75); s.lineTo(0.34, 0.75); s.lineTo(0.3, -0.2); s.absarc(0, -0.45, 0.32, 0.6, Math.PI - 0.6, true); s.lineTo(-0.34, 0.75); const h = new T.Path(); h.absarc(0, -0.45, 0.12, 0, TAU, true); s.holes.push(h); return s; };
  const lU = CB.lug = [0, 1].map(() => ({ uS: { value: 0 }, uK: { value: 0 }, uGap: { value: 0 } }));
  CB.lugs = lU.map((u, i) => {
    const g = new T.ExtrudeGeometry(sh(), { depth: 0.09, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2, curveSegments: 32 }); 
    const mat = patch(mStd('#c9ced4', { metalness: 0.8, roughness: 0.35 }), { key: 'lug', u, vdecl: 'uniform float uS, uK, uGap; varying vec3 vL;', fdecl: 'uniform float uS, uK, uGap; varying vec3 vL;',
      flex: 'vL = position; if (uGap > 0.0 && position.y < -0.02 + 0.03 * sin(position.x * 23.0)) p.y -= uGap * 0.035; h = vec3(uS, 0.0, 0.9);',
      frag: `float yc = -0.02 + 0.03 * sin(vL.x * 23.0) + 0.008 * sin(vL.x * 71.0); float dy = abs(vL.y - yc), reach = -0.36 + 0.72 * uK; float r = length(vL.xy - vec2(0.0, -0.45)); hh.x *= 0.75 + 1.1 * exp(-max(r - 0.12, 0.0) / 0.09);
        if (uK > 0.0) { if (vL.x < reach && dy < 0.004 + 0.005 * uK + 0.012 * uGap) { if (uGap > 0.5) discard; diffuseColor.rgb *= 0.04; hh.z = 0.0; } else hh.x += uK * (1.0 - uGap) * 0.6 * exp(-length(vec2(vL.x - reach, dy)) / 0.06); }` });
    const m = mesh(g, mat, f2g, [0, 2.7, i ? -0.105 : 0.005]); m.castShadow = true; m.frustumCulled = false; return m;
  });
  CB.pin = mesh(new T.CylinderGeometry(0.115, 0.115, 0.62, 28), M.steel, f2g, [0, 2.25, 0], [Math.PI / 2, 0, 0]);
  CB.rod = group(f2g); for (const z of [-0.24, 0.24]) mesh(new T.BoxGeometry(0.26, 0.9, 0.06), steel, CB.rod, [0, 1.93, z]).castShadow = true; mesh(new T.BoxGeometry(0.3, 0.12, 0.6), steel, CB.rod, [0, 1.46, 0]); mesh(new T.CylinderGeometry(0.08, 0.08, 0.8, 24), M.chrome, CB.rod, [0, 1.05, 0]); mesh(new T.CylinderGeometry(0.2, 0.2, 0.75, 32), blue, f2g, [0, 0.38, 0]).castShadow = true;
  for (const y of [2.98, 3.28]) for (const x of [-0.2, 0.2]) mesh(new T.CylinderGeometry(0.045, 0.045, 0.32, 6), M.steel, f2g, [x, y, 0], [Math.PI / 2, 0, 0]);
  // ---- Damage Tolerance: Blech mit Stringern, Riss und Reparaturflicken ----
  const f3g = frame(CX3.dt), pu = CB.pu = crackU(); pu.uOpen.value = 0.8;
  const pg = new T.PlaneGeometry(1.9, 1.7, 1, 1); { const u = pg.attributes.uv, p = pg.attributes.position; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i), p.getY(i)); }
  const pm = patch(new T.MeshStandardMaterial({ color: lin('#ccd2d8'), metalness: 0.7, roughness: 0.36, side: T.DoubleSide }), { key: 'panel', u: pu, uv: true, fdecl: CRACK_GLSL, flex: 'h = vec3(1.0, 0.0, 0.9);',
    frag: 'vec2 q = vS, ck = crack(q); if (ck.y < 0.0) discard; vec2 rv = max(rivet(vec2(q.x, q.y - 0.02), 0.05, 0.010), max(rivet(vec2(q.y, abs(abs(q.x) - 0.6)), 0.05, 0.009), rivet(vec2(q.y, q.x), 0.05, 0.009) * step(0.16, abs(q.y)))); diffuseColor.rgb *= 1.0 - 0.5 * rv.x; if (uA > 0.0) diffuseColor.rgb *= 1.0 - 0.8 * smoothstep(0.004, 0.0, abs(ck.y)); hh.x = uHoop * ck.x;' });
  pu.uCs.value = 0.02; pu.uCx.value = 0.025; CB.panel = mesh(pg, pm, f3g, [0, 1.95, 0]); CB.panel.castShadow = true;
  for (const x of [-0.6, 0.6]) mesh(mergeG([boxG(0.1, 1.7, 0.012, x, 1.95, -0.01), boxG(0.012, 1.7, 0.09, x, 1.95, -0.05)]), mStd('#9fa84e'), f3g).castShadow = true;
  for (const y of [3.0, 0.92]) { mesh(new T.BoxGeometry(2.0, 0.24, 0.12), steel, f3g, [0, y, 0]).castShadow = true; }
  mesh(new T.CylinderGeometry(0.12, 0.12, 0.8, 24), M.chrome, f3g, [0, 0.45, 0]); mesh(new T.BoxGeometry(0.2, 0.4, 0.2), steel, f3g, [0, 3.3, 0]);
  CB.patch = group(f3g, [0.02, 1.97, 0.012]); mesh(new T.BoxGeometry(0.62, 0.36, 0.014), mStd('#e3e7ea', { metalness: 0.6, roughness: 0.4 }), CB.patch).castShadow = true;
  const rh = new T.InstancedMesh(new T.SphereGeometry(0.011, 10, 6), M.steel, 40), m4 = new T.Matrix4(); let k = 0; for (let i = 0; i < 10; i++) for (const y of [-0.15, 0.15]) { m4.makeTranslation(-0.27 + i * 0.06, y, 0.009); rh.setMatrixAt(k++, m4); } for (let j = 0; j < 4; j++) for (const x of [-0.27, 0.27]) { m4.makeTranslation(x, -0.09 + j * 0.06, 0.009); rh.setMatrixAt(k++, m4); } rh.count = k; CB.patch.add(rh);
  // Prüfer: Lampe und Lupe
  CB.eye = group(f3g, [0, 1.97, 0.3]); mesh(new T.TorusGeometry(0.2, 0.018, 12, 48), M.black, CB.eye); mesh(new T.CircleGeometry(0.2, 40), new T.MeshPhysicalMaterial({ color: lin('#dff0ff'), transparent: true, opacity: 0.16, roughness: 0.02, depthWrite: false, clearcoat: 1 }), CB.eye); mesh(new T.CylinderGeometry(0.022, 0.028, 0.42, 14), M.black, CB.eye, [0.29, -0.29, 0], [0, 0, Math.PI / 4]);
  CB.b = {}; for (const k2 of ['sl', 'fs', 'dt']) CB.b[k2] = board(2.7, 0.95, 1024, CON, [CX3[k2], 4.35, 0]);
}
const CTXT = {
  sl: ['SAFE-LIFE', '#1d6fe0'], fs: ['FAIL-SAFE', '#16a34a'], dt: ['DAMAGE TOLERANCE', '#d6246e'],
};
function drawBoard(k, big, small, u, marks, tone) {
  CB.b[k].draw(big + small + Math.round(u * 200) + tone + isDark(), (g, W, H) => {
    g.fillStyle = '#0d1826'; g.fillRect(0, 0, W, H); g.fillStyle = CTXT[k][1]; g.fillRect(0, 0, W, 12);
    g.fillStyle = '#ffffff'; g.font = `800 74px ${FONT}`; g.textBaseline = 'alphabetic'; g.fillText(CTXT[k][0], 36, 98);
    g.fillStyle = { ok: '#42e283', warn: '#ffc233', bad: '#ff7a85' }[tone]; g.font = `700 56px ${FONT}`; g.fillText(big, 36, 178);
    g.fillStyle = '#b6c3d4'; g.font = `500 42px ${FONT}`; g.fillText(small, 36, 240);
    const x = 36, w = W - 72, y = 282, h = 34; g.fillStyle = '#26364a'; g.fillRect(x, y, w, h); g.fillStyle = { ok: '#16a34a', warn: '#f2a516', bad: '#e0364b' }[tone]; g.fillRect(x, y, w * clamp(u, 0, 1), h);
    g.fillStyle = '#ffffff'; for (const m of marks) g.fillRect(x + w * m - 3, y - 10, 6, h + 20);
  });
}
const CS = {};
function placeCon(dt) {
  const N = S.cN, c = R.concept(N), D = R.CON, cyc = S.play && N < D.T ? 0.7 + 0.3 * Math.sin(simT * 7) : 1; CS.c = c;
  // Safe-Life: kurz nach dem Wechsel fährt das alte Bein hinaus
  const q = c.sl.k > 0 ? smooth(c.sl.used, 0, 1400) : 1;
  CB.legs[0].position.set(0, 0, (1 - q) * -2.6); CB.legs[1].position.set(0, 0, q * 3.4); CB.legs[0].visible = c.sl.k === 0 || q > 0.02; CB.legs[1].visible = c.sl.k > 0 && q < 0.98;
  drawBoard('sl', c.sl.k > 0 && c.sl.used < 2500 ? `Replaced: leg no. ${c.sl.k + 1}` : `Leg no. ${c.sl.k + 1}: ${k100(c.sl.used)} cycles`, `Retire at ${fmt(D.life)}, cracked or not`, c.sl.u, [1], c.sl.u > 0.9 ? 'warn' : 'ok');
  // Fail-Safe
  const f = c.fs, k = f.broken ? 1 : f.crack; CB.lug[0].uK.value = f.fixed ? 0 : k; CB.lug[0].uGap.value = f.broken ? 1 : 0; CB.lug[0].uS.value = f.broken ? 0 : 0.42 * cyc * (1 - 0.35 * k); CB.lug[1].uS.value = (f.broken ? 0.86 : 0.42 * (1 + 0.35 * k)) * cyc; CB.rod.position.y = CB.pin.position.y - 2.25 - 0;
  drawBoard('fs', f.fixed ? 'Found and replaced' : f.broken ? 'One lug broken, load held' : k > 0 ? 'Front lug cracks' : 'Two lugs share the load', f.broken ? 'Second lug carries 100 %' : 'Each lug can carry it alone', f.broken ? 1 : 0.5 + 0.18 * k, [], f.broken ? 'bad' : k > 0 ? 'warn' : 'ok');
  // Damage Tolerance
  const d = c.dt; CB.pu.uA.value = d.fixed ? 0 : d.a; CB.pu.uHoop.value = 0.48 * cyc; CB.pu.uOpen.value = 0.35 + 0.65 * cyc; CB.patch.visible = d.fixed;
  const near = N >= D.dt0 && N <= D.dtFix ? 1 - Math.min(1, Math.abs(((N - D.dt0 + D.dtStep / 2) % D.dtStep) - D.dtStep / 2) / 1500) : 0; CB.eye.visible = near > 0; CB.eye.position.x = 0.95 * (1 - near); CB.eye.position.z = 0.3 + 0.25 * (1 - near);
  drawBoard('dt', d.fixed ? 'Found and repaired' : near > 0.4 ? `Inspection ${Math.round((N - D.dt0) / D.dtStep) + 1}: ${N >= D.dtFix - 1500 ? 'crack found' : 'nothing found'}` : `Hidden crack: ${Math.round(d.a * 2000)} mm`, `Inspect at ${fmt(D.dt0)}, then every ${fmt(D.dtStep)}`, N / D.T, [D.dt0 / D.T, (D.dt0 + D.dtStep) / D.T, D.dtFix / D.T], d.fixed ? 'ok' : d.a > 0.03 ? 'warn' : 'ok');
}
