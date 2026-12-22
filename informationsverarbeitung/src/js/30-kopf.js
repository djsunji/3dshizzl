// Der gläserne Kopf: Auge, Ohr und Körper schicken Reize; Sinnesspeicher, Aufmerksamkeit, Wahrnehmung, Arbeitsgedächtnis,
// Langzeitgedächtnis, Entscheidung und Antwort sind Stationen im Kopf. Er schaut nach −x. Einheiten frei (Kopf rund 4 hoch).
const MIND = group(scene);
const MCOL = { v: '#2f8cff', a: '#ffab1a', t: '#26c281', att: '#ffd84a', per: '#7c5cff', wm: '#ff5a8a', ltm: '#19b3c4', dec: '#ff7a3c', out: '#f1f3f5' };
const P3 = {                                      // Stationen
  eye: V(-1.5, 0.2, 0.5), ear: V(0.35, -0.2, 1.28), neck: V(0.35, -2.2, 0.2),
  sv: V(-0.98, 0.42, 0.42), sa: V(-0.62, -0.34, 0.62), st: V(-0.22, -0.92, 0.42),
  att: V(-0.3, 0.42, 0.3), per: V(0.22, 0.5, 0.25), dec: V(0.42, -0.28, 0.3), mot: V(0.62, -0.98, 0.25), out: V(1.05, -3.25, 0.5),
  ltm: V(1.34, 0.42, 0.1),
};
const headF = (x, y, z) => {
  const q = Math.abs(z);
  let d = sEll(x, y, z, [0.3, 0.72, 0], [1.86, 1.62, 1.42]);
  d = smin(d, sEll(x, y, z, [-0.72, -0.35, 0], [1.02, 1.3, 1.02]), 0.55);
  d = smin(d, sEll(x, y, z, [-0.86, -1.22, 0], [0.74, 0.46, 0.66]), 0.4);           // Kinn
  d = smin(d, sCap(x, y, z, [-1.6, 0.18, 0], [-2.0, -0.36, 0], 0.1, 0.2), 0.22);    // Nase
  d = smin(d, sEll(x, y, z, [-1.52, 0.62, 0], [0.34, 0.16, 0.72]), 0.25);           // Brauen
  d = smax(d, -sEll(x, y, q, [-1.78, 0.2, 0.52], [0.26, 0.2, 0.3]), 0.2);           // Augenhöhle
  d = smin(d, sEll(x, y, z, [-1.62, -0.72, 0], [0.18, 0.09, 0.36]), 0.1);           // Lippen
  d = smin(d, sEll(x, y, z, [-1.58, -0.88, 0], [0.18, 0.09, 0.3]), 0.1);
  d = smin(d, sCap(x, y, z, [0.55, -0.9, 0], [0.85, -2.7, 0], 0.86, 0.92), 0.45);   // Hals
  d = smin(d, sEll(x, y, z, [0.95, -3.25, 0], [1.5, 0.62, 2.7]), 0.7);              // Schultern
  return smax(d, -(y + 3.05), 0.1);
};
const HEADM = glassMat('#8fb4e6', 0.62, 0.05);
const HEAD = mesh(netz(headF, [-2.5, -3.3, -3.4], [2.7, 2.6, 3.4], 0.105), HEADM, MIND); HEAD.renderOrder = 30;
// Ohr für sich, feiner gerechnet: Muschel mit Rand und Gehörgang
const earF = (x, y, z) => { let d = sEll(x, y, z, [0.35, -0.1, 1.36], [0.27, 0.42, 0.09]); d = smax(d, -sEll(x, y, z, [0.31, -0.06, 1.46], [0.18, 0.31, 0.09]), 0.05); d = smin(d, sPath(x, y, z, [[0.42, 0.14, 1.38], [0.46, -0.08, 1.4], [0.36, -0.28, 1.38]], 0.028), 0.06); return smax(d, -sCap(x, y, z, [0.24, -0.16, 1.2], [0.24, -0.16, 1.6], 0.06), 0.03); };
const EARM = mesh(netz(earF, [0.0, -0.62, 1.2], [0.72, 0.4, 1.5], 0.024), HEADM, MIND); EARM.renderOrder = 31;
themeHooks.push(d => { HEADM.uniforms.uC.value.set(d ? '#9cc4ff' : '#5d86bf'); HEADM.uniforms.uA.value = d ? 0.05 : 0.07; HEADM.uniforms.uK.value = d ? 0.62 : 0.75; });

const glow = (c, o) => new T.MeshBasicMaterial(Object.assign({ color: lin(c), toneMapped: false }, o));
const frost = c => new T.MeshPhysicalMaterial({ color: lin(c), roughness: 0.12, transparent: true, opacity: 0.26, depthWrite: false, side: T.DoubleSide, clearcoat: 1, envMapIntensity: 1.6 });
// Auge
(function () {
  const g = group(MIND, P3.eye.toArray());
  mesh(new T.SphereGeometry(0.27, 40, 28), new T.MeshPhysicalMaterial({ color: lin('#f6f7f8'), roughness: 0.15, clearcoat: 1 }), g);
  const ir = mesh(new T.SphereGeometry(0.275, 40, 20, 0, TAU, 0, 0.42), mStd('#2f7fd6', { roughness: 0.25 }), g, null, [0, 0, Math.PI / 2]);
  mesh(new T.SphereGeometry(0.281, 32, 14, 0, TAU, 0, 0.19), M.black, g, null, [0, 0, Math.PI / 2]);
  mesh(new T.SphereGeometry(0.29, 40, 20, 0, TAU, 0, 0.6), new T.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.16, roughness: 0, clearcoat: 1, depthWrite: false }), g, null, [0, 0, Math.PI / 2]);
})();
/* ---------- Leitungen ---------- */
const PATHS = {};
function way(k, pts) { PATHS[k] = new T.CatmullRomCurve3(pts, false, 'catmullrom', 0.5); return PATHS[k]; }
way('v_in', [V(-5.4, 0.9, 1.1), V(-3.4, 0.5, 0.8), P3.eye.clone().add(V(-0.3, 0, 0)), P3.sv]);
way('a_in', [V(-2.6, -1.3, 4.2), V(-0.6, -0.6, 2.6), P3.ear.clone().add(V(0, 0, 0.25)), P3.ear, V(-0.1, -0.3, 0.9), P3.sa]);
way('t_in', [V(-0.9, -4.0, 1.4), V(0.0, -3.2, 0.7), P3.neck, P3.st]);
for (const k of ['v', 'a', 't']) way(k + '_att', [P3['s' + k], P3['s' + k].clone().lerp(P3.att, 0.5).add(V(0, k === 't' ? 0.1 : 0, 0.05)), P3.att, P3.per]);
way('per_dec', [P3.per, V(0.46, 0.12, 0.42), P3.dec]); way('dec_mot', [P3.dec, V(0.5, -0.6, 0.3), P3.mot]); way('out', [P3.dec, P3.mot, V(0.7, -1.9, 0.3), V(0.92, -2.7, 0.4), P3.out]);
way('per_ltm', [P3.per, V(0.75, 0.62, 0.35), P3.ltm]); way('ltm_dec', [P3.ltm, V(0.95, -0.02, 0.35), P3.dec]); way('per_mot', [P3.per, V(-0.02, -0.1, 0.55), V(0.12, -0.7, 0.5), P3.mot]);
way('ltm_per', [P3.ltm, V(0.8, 0.9, 0.35), P3.per]);
const PIPEM = {};
function pipeOn(k, c, r) { const m = new T.MeshStandardMaterial({ color: lin(c), emissive: lin(c), emissiveIntensity: 0.22, roughness: 0.4, transparent: true, opacity: 0.38, depthWrite: false }); PIPEM[k] = m; const o = mesh(new T.TubeGeometry(PATHS[k], 60, r || 0.022, 8, false), m, MIND); o.userData.k = k; return o; }
for (const [k, c] of [['v_in', MCOL.v], ['a_in', MCOL.a], ['t_in', MCOL.t], ['v_att', MCOL.v], ['a_att', MCOL.a], ['t_att', MCOL.t], ['per_dec', MCOL.per], ['out', MCOL.dec], ['per_ltm', MCOL.ltm], ['ltm_dec', MCOL.ltm], ['per_mot', MCOL.t]]) pipeOn(k, c);

/* ---------- Sinnesspeicher: drei Glasschalen ---------- */
for (const [k, c] of [['sv', MCOL.v], ['sa', MCOL.a], ['st', MCOL.t]]) {
  const g = group(MIND, P3[k].toArray());
  mesh(new T.CylinderGeometry(0.19, 0.19, 0.3, 40, 1, true), frost(c), g); for (const y of [-0.15, 0.15]) mesh(new T.TorusGeometry(0.19, 0.014, 10, 48), mStd(c, { emissive: c, emissiveIntensity: 0.3 }), g, [0, y, 0], [Math.PI / 2, 0, 0]);
  mesh(new T.CylinderGeometry(0.19, 0.19, 0.015, 40), mStd(c, { transparent: true, opacity: 0.6 }), g, [0, -0.15, 0]);
}
/* ---------- Aufmerksamkeit: Scheinwerfer, der auf einen Sinnesspeicher zeigt ---------- */
const BEAM = (function () {
  const g = group(MIND, P3.att.toArray());
  mesh(new T.TorusGeometry(0.2, 0.03, 14, 56), mStd('#e0b53a', { metalness: 0.9, roughness: 0.25 }), g, null, [0, Math.PI / 2, 0]);
  const lens = mesh(new T.SphereGeometry(0.17, 32, 20), new T.MeshPhysicalMaterial({ color: lin('#ffe9a0'), roughness: 0.05, transparent: true, opacity: 0.45, clearcoat: 1, depthWrite: false }), g); lens.scale.set(0.3, 1, 1);
  const cone = new T.CylinderGeometry(0.2, 0.05, 1, 40, 1, true); cone.translate(0, 0.5, 0);
  const cm = glow(MCOL.att, { transparent: true, opacity: 0.3, depthWrite: false, side: T.DoubleSide, blending: T.NormalBlending });
  const c = mesh(cone, cm, MIND); c.position.copy(P3.att); const q = new T.Quaternion(), to = P3.sv.clone();
  function aim(p, dt, wide) { to.lerp(p, 1 - Math.exp(-dt * 9)); const d = to.clone().sub(P3.att), L = d.length(); q.setFromUnitVectors(V(0, 1, 0), d.normalize()); c.quaternion.copy(q); c.scale.set(wide, L, wide); }
  return { g, c, cm, lens, aim };
})();
/* ---------- Wahrnehmung: Prisma ---------- */
const PER = (function () { const g = group(MIND, P3.per.toArray()); const m = mesh(new T.OctahedronGeometry(0.2, 0), new T.MeshPhysicalMaterial({ color: lin(MCOL.per), roughness: 0.05, transparent: true, opacity: 0.55, clearcoat: 1, flatShading: true, emissive: lin(MCOL.per), emissiveIntensity: 0.25 }), g); return { g, m }; })();
/* ---------- Arbeitsgedächtnis: sieben Plätze unter der Schädeldecke ---------- */
const SLOT = [...Array(R.WMN)].map((_, i) => { const a = (i - 3) * 13.5 * DEG; return V(0.3 + Math.sin(a) * 1.5, -0.12 + Math.cos(a) * 1.5, 0.3); });
const SLOTM = SLOT.map(p => { const g = group(MIND, p.toArray()); const m = frost(MCOL.wm); mesh(new T.CylinderGeometry(0.135, 0.105, 0.2, 32, 1, true), m, g); const rm = mStd(MCOL.wm, { emissive: MCOL.wm, emissiveIntensity: 0.25 }); mesh(new T.TorusGeometry(0.135, 0.012, 10, 40), rm, g, [0, 0.1, 0], [Math.PI / 2, 0, 0]); mesh(new T.CylinderGeometry(0.105, 0.105, 0.014, 32), rm, g, [0, -0.1, 0]); return { g, rm }; });
(function () { const p = SLOT.map(s => s.clone().add(V(0, -0.14, 0))); mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p), 60, 0.02, 8, false), mStd(MCOL.wm, { roughness: 0.4 }), MIND); })();
/* ---------- Langzeitgedächtnis: drei Regale mit leuchtenden Zellen (Wissen, Erlebnisse, Fertigkeiten) ---------- */
const LTM = (function () {
  const g = group(MIND, P3.ltm.toArray()), sh = [], K = ['#19b3c4', '#a05cff', '#26c281'], dm = new T.Object3D(), r = R.rng(5);
  for (let s = 0; s < 3; s++) {
    const y = 0.34 - s * 0.34, sg = group(g, [0, y, 0]); mesh(new T.BoxGeometry(0.62, 0.022, 0.86), mStd('#c4cfdd', { roughness: 0.3, metalness: 0.3 }), sg, [0, -0.14, 0]);
    const n = 9 * 12, im = new T.InstancedMesh(new T.BoxGeometry(0.046, 1, 0.05), new T.MeshStandardMaterial({ roughness: 0.35, emissive: 0xffffff, emissiveIntensity: 0.0 }), n), base = lin(K[s]), hs = [];
    for (let i = 0; i < n; i++) { const h = 0.12 + r() * 0.13; hs.push(r()); dm.position.set((i % 9 - 4) * 0.066, -0.13 + h / 2, (Math.floor(i / 9) - 5.5) * 0.07); dm.scale.set(1, h, 1); dm.updateMatrix(); im.setMatrixAt(i, dm.matrix); im.setColorAt(i, base); }
    sg.add(im); sh.push({ g: sg, im, base, hs, n });
  }
  const c = new T.Color();
  // hot: Regal, das gerade gelesen wird; amn: Erlebnisse fehlen; fill: wie viele neue Einträge leuchten
  function light(time, hot, amn) { sh.forEach((s, k) => { for (let i = 0; i < s.n; i++) { const tw = 0.55 + 0.25 * Math.sin(time * 1.6 + s.hs[i] * 40); let v = tw + (hot === k || hot === 'all' ? 0.9 * Math.max(0, Math.sin(time * 5 - s.hs[i] * 9)) : 0); if (amn && k === 1 && s.hs[i] < 0.72) v = 0.06; c.copy(s.base).multiplyScalar(v); s.im.setColorAt(i, c); } s.im.instanceColor.needsUpdate = true; }); }
  light(0); return { g, sh, light };
})();
/* ---------- Entscheidung: ein Tor, durch das immer nur eins passt ---------- */
const GATE = (function () { const g = group(MIND, P3.dec.toArray()), m = mStd(MCOL.dec, { emissive: MCOL.dec, emissiveIntensity: 0.25, metalness: 0.4, roughness: 0.3 }); mesh(new T.TorusGeometry(0.15, 0.035, 14, 48), m, g, null, [Math.PI / 2, 0, 0]); const bl = []; for (let i = 0; i < 6; i++) { const b = group(g, null); b.rotation.y = i * TAU / 6; bl.push(mesh(new T.BoxGeometry(0.12, 0.012, 0.09), M.alu, b, [0.09, 0, 0])); } return { g, bl, m }; })();
const MOT = mesh(new T.CylinderGeometry(0.13, 0.13, 0.12, 6), mStd('#b9c2cf', { metalness: 0.9, roughness: 0.3 }), MIND, P3.mot.toArray(), [Math.PI / 2, 0, 0]);
/* ---------- Vorrat an Aufmerksamkeit: Behälter über dem Kopf ---------- */
const TANK = (function () {
  const g = group(MIND, [0.3, 2.95, 0.3]); mesh(new T.CylinderGeometry(0.42, 0.42, 0.5, 48, 1, true), M.glass, g); for (const y of [-0.25, 0.25]) mesh(new T.TorusGeometry(0.42, 0.018, 10, 56), M.steel, g, [0, y, 0], [Math.PI / 2, 0, 0]);
  const f = mesh(new T.CylinderGeometry(0.4, 0.4, 1, 48), new T.MeshPhysicalMaterial({ color: lin(MCOL.att), roughness: 0.15, transparent: true, opacity: 0.85, clearcoat: 1, emissive: lin(MCOL.att), emissiveIntensity: 0.25 }), g);
  const p = mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V(0.3, 2.7, 0.3), V(0.25, 1.9, 0.62), V(-0.15, 1.0, 0.62), P3.att.clone().add(V(0, 0.2, 0))]), 50, 0.026, 8, false), mStd(MCOL.att, { emissive: MCOL.att, emissiveIntensity: 0.3 }), MIND);
  let v = 1; return { g, p, set(x, dt) { v += (x - v) * (1 - Math.exp(-dt * 3)); const h = Math.max(0.01, 0.47 * v); f.scale.y = h; f.position.y = -0.235 + h / 2; return v; } };
})();

/* ---------- Reize als leuchtende Kugeln, wichtige mit Ring ---------- */
const BALL = (function () {
  const N = 150, g = group(MIND), geo = new T.SphereGeometry(0.052, 18, 12), rg = new T.TorusGeometry(0.092, 0.012, 8, 28), L = [];
  for (let i = 0; i < N; i++) { const m = mesh(geo, glow('#ffffff', { transparent: true }), g), r = mesh(rg, glow('#e11d48', { transparent: true }), g); r.renderOrder = m.renderOrder = 6; L.push({ m, r }); }
  const col = { v: lin(MCOL.v), a: lin(MCOL.a), t: lin(MCOL.t) }; let n = 0;
  return { begin() { n = 0; }, put(p, k, a, s, imp) { if (n >= N) return; const o = L[n++]; o.m.visible = true; o.m.position.copy(p); o.m.material.color.copy(k.isColor ? k : col[k]); o.m.material.opacity = a; o.m.scale.setScalar(s || 1); o.r.visible = !!imp; if (imp) { o.r.position.copy(p); o.r.quaternion.copy(camera.quaternion); o.r.material.opacity = a; o.r.scale.setScalar(s || 1); } }, end() { for (let i = n; i < N; i++) L[i].m.visible = L[i].r.visible = false; } };
})();
let mindC = null, mindK = '';
function mindRun() { const k = [S.rate, S.focus, S.rehearse].join('|'); if (k !== mindK) { mindK = k; mindC = R.mind({ rate: S.rate, focus: S.focus, rehearse: S.rehearse }); } return mindC; }
const stp = V();
function placeMind(dt, time) {
  const st = R.mindAt(mindRun(), S.t), ease = u => u * u * (3 - 2 * u); BALL.begin(); let look = null, busy = 0, dec = false;
  for (const o of st.L) {
    const x = o.x, k = x.k;
    if (o.st === 'in') stp.copy(PATHS[k + '_in'].getPoint(o.u));
    else if (o.st === 'store') stp.copy(P3['s' + k]).add(V(x.off[0] * 0.22, x.off[1] * 0.2, x.off[2] * 0.22));
    else if (o.st === 'att') { stp.copy(P3['s' + k]).add(V(x.off[0] * 0.22, x.off[1] * 0.2, x.off[2] * 0.22)).lerp(PATHS[k + '_att'].getPoint(ease(o.u) * 0.72), clamp(o.u * 3, 0, 1)); look = P3['s' + k]; busy = 1; }
    else if (o.st === 'per') { if (o.u < 0.35) stp.copy(PATHS[k + '_att'].getPoint(0.72 + 0.28 * o.u / 0.35)); else stp.copy(P3.per).lerp(SLOT[x.slot], ease((o.u - 0.35) / 0.65)); busy = 1; }
    else if (o.st === 'wm') { stp.copy(SLOT[x.slot]); if (x.reh) stp.y += 0.05 * Math.sin(time * 5 + x.slot); }
    else if (o.st === 'lost') stp.copy(SLOT[x.slot]).add(V(0, 0.16 + o.u * 0.7, 0));
    else if (o.st === 'dec') { stp.copy(SLOT[x.slot]).lerp(P3.dec, ease(clamp(o.u * 1.6, 0, 1))); dec = true; }
    else if (o.st === 'out') stp.copy(PATHS.out.getPoint(ease(o.u)));
    else if (o.st === 'ltm') stp.copy(SLOT[x.slot]).lerp(P3.ltm, ease(o.u));
    BALL.put(stp, k, o.a, o.st === 'wm' ? 1.25 : 1, x.imp);
  }
  BALL.end();
  const want = look || (S.focus === 'v' ? P3.sv : S.focus === 'a' ? P3.sa : null);
  BEAM.aim(want || P3.sv.clone().lerp(P3.sa, 0.5 + 0.5 * Math.sin(time * 1.3)), dt, want ? 1 : 1.25); BEAM.cm.opacity = look ? 0.42 : 0.2;
  GATE.bl.forEach(b => { b.rotation.z = lerp(b.rotation.z, dec ? 1.3 : 0, 1 - Math.exp(-dt * 10)); });
  LTM.light(time, st.L.some(o => o.st === 'per') ? 0 : st.L.some(o => o.st === 'ltm') ? 1 : -1, S.amn);
  SLOTM.forEach((s, i) => { const on = st.L.find(o => o.st === 'wm' && o.x.slot === i); s.rm.emissiveIntensity = on ? 0.2 + 0.6 * on.a : 0.08; });
  st.tank = TANK.set(clamp(1 - st.wm * 0.05 - (S.rehearse ? 0.3 : 0) - busy * 0.3 - (dec ? 0.12 : 0), 0.05, 1), dt);
  for (const k in PIPEM) PIPEM[k].opacity = 0.38;
  PIPEM.per_mot.opacity = 0.0;
  return st;
}

/* ---------- Fertigkeit, Regel, Wissen: ein Reiz auf seinem Weg ---------- */
const HOP = {     // [Leitung oder [von, nach]] zwischen zwei Stationen
  'in-store': 'v_in', 'store-per': 'v_att', 'store-att': 'v_att', 'att-per': 'v_att', 'per-mot': 'per_mot', 'per-ltm': 'per_ltm', 'ltm-dec': 'ltm_dec', 'dec-mot': 'dec_mot', 'mot-out': 'out',
};
const nodeAt = k => ({ in: V(-5.4, 0.9, 1.1), store: P3.sv, att: P3.att, per: P3.per, wm: SLOT[3], ltm: P3.ltm, dec: P3.dec, mot: P3.mot, out: P3.out })[k];
const srkT = () => R.SRK[S.srk].T + 1.6;
function srkState(t) {     // t in s seit Beginn dieses Durchgangs
  const d = R.SRK[S.srk], n = d.path.length - 1, u = clamp(t / d.T, 0, 1) * n, i = Math.min(n - 1, Math.floor(u)); return { d, i, u: u - i, a: d.path[i], b: d.path[i + 1], done: t >= d.T, t: Math.min(t, d.T) };
}
function placeSrk(dt, time) {
  const s = srkState(S.t), W = lin('#ffffff'); BALL.begin();
  const at = (i, u) => { const a = s.d.path[i], b = s.d.path[i + 1], h = HOP[a + '-' + b], e = u * u * (3 - 2 * u); if (h === 'v_att') return PATHS.v_att.getPoint(a === 'store' && b === 'per' ? e : a === 'store' ? e * 0.7 : 0.7 + 0.3 * e); if (h === 'out') return PATHS.out.getPoint(0.3 + 0.7 * e); if (h) return PATHS[h].getPoint(e); return nodeAt(a).clone().lerp(nodeAt(b), e).add(V(0, 0, 0.25 * Math.sin(Math.PI * e))); };
  if (!s.done) for (let k = 0; k < 9; k++) { let u = s.i + s.u - k * 0.045; if (u < 0) break; const i = Math.min(s.d.path.length - 2, Math.floor(u)); BALL.put(at(i, u - i), k ? lin(MCOL.att) : W, 1 - k * 0.11, k ? 1.4 - k * 0.12 : 1.9, false); }
  if (S.srk === 'know') for (let i = 0; i < 6; i++) if (S.t > 3 + i * 0.9 && !s.done) BALL.put(SLOT[i], ['v', 'a', 't'][i % 3], 0.9, 1.25, false);
  BALL.end();
  const near = (...k) => !s.done && (k.includes(s.a) || k.includes(s.b));
  BEAM.aim(P3.sv, dt, 1); BEAM.cm.opacity = S.srk === 'skill' ? 0.05 : near('att', 'store') ? 0.45 : 0.18;
  GATE.bl.forEach(b => { b.rotation.z = lerp(b.rotation.z, near('dec') ? 1.3 : 0, 1 - Math.exp(-dt * 10)); });
  LTM.light(time, near('ltm') ? (S.srk === 'rule' ? 0 : 'all') : S.srk === 'skill' && near('mot') ? 2 : -1, false);
  SLOTM.forEach((o, i) => { o.rm.emissiveIntensity = S.srk === 'know' && S.t > 3 + i * 0.9 && !s.done ? 0.7 : 0.08; });
  TANK.set(1 - 0.92 * (s.done ? 0 : s.d.att), dt);
  const used = { skill: ['v_in', 'v_att', 'per_mot', 'out'], rule: ['v_in', 'v_att', 'per_ltm', 'ltm_dec', 'out'], know: ['v_in', 'v_att', 'per_ltm', 'ltm_dec', 'per_dec', 'out'] }[S.srk];
  for (const k in PIPEM) PIPEM[k].opacity = used.includes(k) ? 0.75 : 0.07;
  return s;
}
