// Abläufe: der Flug mit Ausfall (FL aus 05-rechnen.js), die Handlungen danach (H), der Pilot allein (SOLO). Aus der Zeit folgt der Zustand
// der Menschen im Cockpit und die Lage des Flugzeugs. Dazu die Bahnen draussen.
let FL = null, FR = null, FL_KEY = '', FL_N = 0;
const CRZ = fly({ ph: 'crz', kind: 'none' }), IDX = () => (S.sick === 'cap' ? 0 : 1);
const oOf = () => ({ ph: S.ph, kind: S.kind, at: S.at, react: S.react, delay: S.delay, act: S.actn });
function setFlight(f, key) { FL = f; FL_KEY = key; FL_N++; FR = fly({ ph: f.o.ph, kind: 'none' }); buildPaths(); }
function flight() { if (S.mode === 'catch') return FL; const k = JSON.stringify(oOf()); if (k !== FL_KEY) setFlight(fly(oOf()), k); return FL; }

/* ---------- Handlungen ---------- */
const AUTO = { ctl: 4, ap: 9, cab: 13, may: 19, sec: 26, aid: 35, plan: 42, land: 49 };
const H = { start: {}, order: [] };
const hSt = k => (S.auto ? AUTO[k] : H.start[k]), pr_ = (k, t) => { const s = hSt(k); return s === undefined ? 0 : clamp((t - s) / TK[k].d, 0, 1); };
const hDone = t => TASKS.filter(q => { const s = hSt(q.k); return s !== undefined && t >= s + (q.k === 'cab' || q.k === 'sec' ? q.d * 0.85 : 0.4); }).map(q => q.k);
function handleAc(t) {
  const c = hSt('ctl'), dv = u => clamp((u - 1) / 16, 0, 1), d = c === undefined || t < c ? dv(t) : dv(c) * Math.exp(-(t - c) / 2.2); let loss = 0; for (let u = 0; u < Math.min(t, 90); u += 0.5) loss += (c === undefined || u < c ? dv(u) : dv(c) * Math.exp(-(u - c) / 3)) * 32 * 0.5;
  const r = at(CRZ, 2); r.x = 20 - (t % 200) * 0.1; r.bank = 16 * d; r.gam = -4 * d; r.pitch = 2.6 - 5 * d; r.vs = -3800 * d; r.ft = 35000 - loss; r.ap = hSt('ap') !== undefined && t > hSt('ap') + 1; r.stk = r.ap ? [0, 0] : [0.3 * d, 0.5 * d]; r.kt = 459 + 12 * d; return r;
}
const TSAY = { ctl: ['Pilot monitoring', 'I have control', 'green'], ap: ['Co-pilot', 'Autopilot on', 'green'], cab: ['Cabin call', 'Purser to the flight deck, please', 'blue'], may: ['Radio', 'MAYDAY, pilot incapacitation', 'red'], sec: ['Cabin crew', 'Harness locked, seat back', 'blue'], aid: ['Cabin crew', 'Oxygen on, breathing', 'blue'], plan: ['Co-pilot', 'Long runway, good weather, ambulance', 'blue'], land: ['Co-pilot', 'Early approach, checklists aloud', 'green'] };

/* ---------- Zustand der Menschen ---------- */
const CS = { sick: null, kind: 'freeze', on: 0, stiff: 0, sec: 0, o2: 0, ctl: 0, prio: null, ap: false, tap: null, look: 0, cap: null, cc: null, door: 0, stk: [0, 0], ped: 0 };
const mv = (t, a, b, x0, x1) => lerp(x0, x1, smooth(t, a, b)), walking = (t, a, b) => t > a && t < b;
function crewState() {
  const c = Object.assign(CS, { sick: null, on: 0, stiff: 0, sec: 0, o2: 0, prio: null, tap: null, look: 0, cap: null, cc: null, door: 0, ped: 0 }), a = S.ac, t = S.t, me = IDX(), ot = 1 - me;
  c.ap = !!a.ap; c.stk = a.stk || [0, 0]; c.kind = S.kind;
  if (S.mode === 'flight' || S.mode === 'catch' || S.mode === 'cube') {
    const e = FL.P.evt; c.kind = FL.o.kind; c.ctl = a.ctl === 'pm' ? ot : me; if (e !== undefined && t >= e) { c.sick = me; c.on = smooth(t - e, 0, c.kind === 'freeze' ? 3 : 1.5); c.stiff = c.kind === 'seizure' ? 1 - smooth(t - e, 35, 55) : 0; c.ped = a.ped || 0; } else c.ped = 0;
    if (c.sick !== null && FL.P.call1 !== undefined) { const k = FL.C.find(q => q.t >= e - 1) || null; if (k && t > k.t + 1.4) c.look = clamp(t - k.t - 1.4, 0, 1) * (FL.P.take !== undefined && t > FL.P.take ? 1 - smooth(t - FL.P.take, 0, 1) : 1); }
    if (FL.P.take !== undefined && t >= FL.P.take && !a.ap) c.prio = ot;
  } else if (S.mode === 'handle') {
    c.kind = 'collapse'; c.sick = 0; c.on = smooth(t, 1, 2.4); const s = hSt('ctl'); c.ctl = s !== undefined && t >= s ? 1 : 0; c.look = smooth(t, 1.6, 2.4) * (c.ctl === 1 ? 0 : 1); if (c.ctl === 1 && !(pr_('sec', t) > 0.6)) c.prio = 1; c.sec = pr_('sec', t); c.o2 = pr_('aid', t); c.tap = pr_('ap', t) > 0 && pr_('ap', t) < 1 ? 'fcu' : null;
    const k = hSt('cab'); if (k !== undefined && t > k + 1) { const u = t - k; c.door = smooth(u, 1.2, 2.4) * (1 - smooth(u, 6, 7.5)); c.cc = { X: mv(u, 2, 5.6, 6.2, 3.62), z: mv(u, 4, 6, 0, -0.3), face: 0, walk: walking(u, 2, 5.6), hold: c.sec > 0.02 && c.sec < 0.98 ? -1 : 0, lean: c.sec > 0 ? 0.3 : 0.05 }; }
  } else {
    c.kind = 'seizure'; const al = S.occ === 'alone', ev = SOLO_EV, back = SOLO_BACK[S.occ]; c.ctl = 1; c.ap = true; if (t >= ev) { c.sick = 1; c.on = smooth(t, ev, ev + 1.6) * (al ? 1 - 0.55 * smooth(t, 560, 625) : 1); c.stiff = 1 - smooth(t, ev + 40, ev + 60); c.ped = t > 49 && t < 75 ? 1 : 0; }
    if (al) { if (t < 12) c.cap = { X: mv(t, 0, 10, 3.6, 6.4), z: 0, face: Math.PI, walk: true }; else if (t < 470) c.cap = { X: 9, z: 0, face: 0 }; else if (t < back) c.cap = { X: 5.12, z: -0.05, face: 0, knock: (t > 476 && t < 550) || (t > 618 && t < 630) }; else if (t < back + 30) c.cap = { X: mv(t, back, back + 14, 5.12, 3.5), z: 0, face: 0, walk: t < back + 14 }; else c.cap = null; c.door = t < 12 ? smooth(t, 1, 3) * (1 - smooth(t, 8, 11)) : smooth(t, 628, back) * (1 - smooth(t, back + 18, back + 26)); if (t > 552 && t < 700) c.cc = { X: 5.35, z: 0.45, face: 0, phone: t < 618 }; if (t > back + 30) { c.ctl = 0; c.sick = 1; } }
    else { c.door = Math.max(smooth(t, 0, 2) * (1 - smooth(t, 10, 13)), smooth(t, 50, 53) * (1 - smooth(t, 78, 84))); c.cc = { X: t < 50 ? mv(t, 3, 11, 5.8, 3.72) : mv(t, 78, 86, 3.72, 3.62), z: t < 50 ? mv(t, 6, 12, 0.32, 0.34) : 0.34, face: t > 50 && t < 60 ? Math.PI * 0.8 : 0, walk: walking(t, 3, 11), hold: t > 86 && t < 100 ? 1 : 0, lean: t > 41 ? 0.12 : 0 };
      if (t < 12) c.cap = { X: mv(t, 0, 9, 3.6, 6.4), z: -0.2, face: Math.PI, walk: true }; else if (t < 58) c.cap = { X: 9, z: 0, face: 0 }; else if (t < back + 9) c.cap = { X: mv(t, 58, back, 6.2, 3.55), z: -0.15, face: 0, walk: t < back }; else c.cap = null; c.sec = smooth(t, 88, 100); c.o2 = smooth(t, 106, 108); if (c.cap === null) c.ctl = 0; }
  }
  return c;
}
function soloAc(t) { const r = at(CRZ, 2), al = S.occ === 'alone', e = SOLO_EV; r.x = 24 - t * (al ? 0.05 : 0.1); r.ap = true; r.bank = t > e + 13 && t < e + 45 ? 5 * Math.exp(-Math.pow((t - e - 18) / 7, 2)) : 0; r.trk = 270 + 2 * smooth(t, e + 13, e + 20) * (1 - smooth(t, e + 40, e + 60)); return r; }

/* ---------- Dauer, Lage ---------- */
const flEnd = () => (S.mode === 'handle' ? (S.auto ? 60 : 1e6) : S.mode === 'solo' ? SOLO_END[S.occ] : S.mode === 'cube' ? 30 : flight().end);
function acUpdate() { flight(); S.t = clamp(S.t, 0, flEnd()); S.ac = S.mode === 'handle' ? handleAc(S.t) : S.mode === 'solo' ? soloAc(S.t) : at(FL, S.t); }

/* ---------- Bahnen draussen ---------- */
const PATH = tubes(4.5), PREF = tubes(2.4), CURT = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.2, depthWrite: false, side: T.DoubleSide })); PATH.renderOrder = 8; PREF.renderOrder = 7; CURT.renderOrder = 3; CURT.frustumCulled = false; CURT.raycast = () => {}; scene.add(PATH, PREF, CURT);
const stOf = (F, r) => (r.sick && r.ctl === 'pf' ? CBAD : r.ctl === 'pm' ? COK : COWN), ptOf = r => V(r.x, Math.max(Y(r.ft), FLOOR) + GH, r.z);
function buildPaths() {
  const run = []; let cur = null; for (const r of FL.S.filter((_, i) => i % 3 === 0 || i === FL.S.length - 1)) { const c = stOf(FL, r); if (!cur || cur.c !== c) { const p = ptOf(r); if (cur) cur.p.push(p); cur = { c, p: [p] }; run.push(cur); } else cur.p.push(ptOf(r)); }
  PATH.userData.run = run; tubeGeo(run.filter(l => l.p.length > 1), PATH.geometry); const rp = FR.S.filter((_, i) => i % 4 === 0).map(ptOf); tubeGeo([{ p: rp, c: CREF, a: 0.9, dash: Math.round(FR.end / 1.6) }], PREF.geometry);
  const pos = [], col = [], c = new T.Color(); for (const l of run) { c.set(l.c); for (let i = 1; i < l.p.length; i++) { const a = l.p[i - 1], b = l.p[i], g = q => Math.max(hAt(q.x, q.z), 0), q = [[a.x, a.y, a.z], [b.x, b.y, b.z], [b.x, g(b), b.z], [a.x, a.y, a.z], [b.x, g(b), b.z], [a.x, g(a), a.z]]; for (const p of q) { pos.push(...p); col.push(c.r, c.g, c.b); } } }
  CURT.geometry.dispose(); CURT.geometry = new T.BufferGeometry(); CURT.geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); CURT.geometry.setAttribute('color', new T.Float32BufferAttribute(col, 3));
}
function showPaths() { const on = (S.mode === 'flight' || S.mode === 'catch') && !inCab(S.view) && FL.o.ph !== 'crz' && !(S.mode === 'catch' && !S.seen) && !S.quiz; PATH.visible = CURT.visible = on; PREF.visible = on && S.cmp && FL.o.kind !== 'none'; }

/* ---------- 1-%-Regel: 1,000 Würfel, jeder ein Ausfall im Flug ---------- */
const cubeScene = new T.Scene(), CUBE = (() => {
  const g = new T.BoxGeometry(0.8, 0.8, 0.8), m = new T.InstancedMesh(g, mStd('#ffffff', { roughness: 0.55, metalness: 0 }), 1000), m4 = new T.Matrix4(); m.frustumCulled = false;
  const h = new T.HemisphereLight(0xffffff, 0x9fb0c6, 0.8), k = new T.DirectionalLight(0xffffff, 0.7); k.position.set(6, 12, 9); cubeScene.add(m, h, k); let key = '', u = 0;
  // Reihenfolge: die kritischen zuoberst, Unfälle zuvorderst an der oberen Kante
  const slot = i => { const y = 9 - Math.floor(i / 100), r = i % 100, z = 9 - Math.floor(r / 10), x = r % 10; return [x, y, z]; };
  function step(dt) { const R_ = risk(S.rp, S.rl, 6, S.rf, S.crew), nc = S.crew === 1 ? 1000 : R_.crit, na = S.crew === 1 ? 1000 : Math.min(nc, Math.round(R_.acc)), k2 = nc + '|' + na + '|' + isDark(); u = Math.min(1, u + dt * 1.2); const c = new T.Color(); if (k2 !== key) { key = k2; u = 0; for (let i = 0; i < 1000; i++) { c.set(i < na ? '#ff2f4e' : i < nc ? '#ffb020' : isDark() ? '#3b5272' : '#b9c9de'); m.setColorAt(i, c); } m.instanceColor.needsUpdate = true; }
    const e = smooth(u, 0, 1); for (let i = 0; i < 1000; i++) { const [x, y, z] = slot(i), lift = S.crew === 1 ? 0 : (i < na ? 2.4 : i < nc ? 1.2 : 0) * e, s = i < na && S.crew !== 1 ? 1.25 : 1; m4.makeScale(s, s, s).setPosition(x - 4.5, y - 4.5 + lift, z - 4.5); m.setMatrixAt(i, m4); } m.instanceMatrix.needsUpdate = true; cubeScene.background = new T.Color(isDark() ? '#0b1426' : '#e3ebf5'); }
  return { step, m };
})();
