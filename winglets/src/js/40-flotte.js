// Echte Flugzeuge aus dem Repo (je beim ersten Gebrauch gebaut), jedes mit eigener Wirbelschicht. Bezugspunkt nahe der Flügelmitte, Nase nach +x.
const calm = (r, k) => r.traverse(c => { for (const m of c.material ? [].concat(c.material) : []) if (m.envMapIntensity !== undefined && !m._e) { m._e = 1; m.envMapIntensity *= k || 0.85; } });
const jetOf = (fn, ref) => () => { const A = window[fn](T, renderer, {}); A.ROOT.traverse(o => { if (o.isSprite) o.visible = false; }); for (const c of A.comps) if (c.vis === false) c.g.visible = false; A.ROOT.traverse(o => { if (/fahrwerk$/.test(o.name)) o.visible = false; });   // im Flug ohne Räder (beim A380 schauen sie eingefahren heraus)
  A.ROOT.position.set(ref, 0, 0); const g = group(null); g.add(A.ROOT); return { g, spin: a => A.spin(a) }; };
const MAKE = {
  a321() { const A = window.makeA321(T, renderer, {}); A.ROOT.traverse(c => { if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false; }); A.ROOT.position.set(R.AC.a321.ref[0] - A.OX, -A.CY, 0); A.pose({ gear: 0, conf: 0 }); const g = group(null); g.add(A.ROOT); let k = ''; return { g, floor: -A.CY, spin: a => { if (A.fans) for (const f of A.fans) f.set(a * 0.8); }, conf: (u, c, sp) => { const n = [u.toFixed(2), c.toFixed(2)].join(); if (n !== k) { k = n; A.pose({ gear: u, conf: c }); shadows(); } } }; },
  c172() { const C1 = makeC172(T), r = C1.root; r.rotation.z = 0; const le = C1.wingPt(0.8, 0, true), g = group(null); r.position.set(-le.x, -le.y + 0.04, 0); g.add(r); return { g, floor: C1.WHEEL.my - C1.WHEEL.mr - le.y + 0.04, spin: a => { C1.propSpin.rotation.x = a * 3; } }; },
  ask21() { return { g: makeASK21().root }; },
  fa18() { const H = window.makeFA18C(T, { low: LOW }), g = group(null); H.ROOT.position.set(0.8, -2.0, 0); H.gear(0); H.surfaces({ lef: 2, tef: 2 }); g.add(H.ROOT); return { g }; },
  b732: jetOf('makeB732', R.AC.b732.ref[0]), crj9: jetOf('makeCRJ9', R.AC.crj9.ref[0]), a388: jetOf('makeA380', R.AC.a388.ref[0]), b789: jetOf('makeB789', R.AC.b789.ref[0]),
};
const FLEET = {}, SOL = {}, solA = id => SOL[id] || (SOL[id] = (() => { const a = R.AC[id], w = R.wingOf(a), sol = R.solve(w), r1 = sol.at(1); a.ei = 1 / (Math.PI * a.b * a.b / a.S * r1.cdi); return { w, sol, r1 }; })());
Object.keys(R.AC).forEach(solA);
// k: Platz ('sky', 'cmp', 'gnd'), damit dasselbe Muster an zwei Orten stehen kann
function craft(id) {
  if (FLEET[id]) return FLEET[id]; let M; try { M = MAKE[id](); } catch (e) { console.error(id, e); fail('The aircraft could not be built.'); throw e; }
  const g = group(scene), body = group(g), a = R.AC[id]; body.add(M.g); calm(M.g); M.g.traverse(o => { if (o.isMesh && !(o.material && o.material.transparent)) o.castShadow = true; }); g.rotation.order = 'YZX';
  const f = { id, a, g, body, M, sh: makeSheet(g), st: makeStrands(g, a.b * 0.0013), dn: makeDown(g, 60, a.b * 0.0028), key: '' }; return FLEET[id] = f;
}
// Strömung eines Flugzeugs neu rechnen. o: { CL, hg (Flügel über Boden) oder null, X in Spannweiten, k, up, tip }
function flowCraft(f, o) {
  const key = [o.CL.toFixed(3), o.hg == null ? '-' : o.hg.toFixed(3), o.X, o.up, o.tip, o.pitch.toFixed(1)].join('|'); if (f.key === key) return; f.key = key; const q = solA(f.id), sol = o.hg == null ? q.sol : R.solve(q.w, o.hg), r = sol.at(o.CL); f.sol = sol; f.r = r;
  const w = q.w, fl = flowOf(sol, r, { X: w.b * o.X, n: LOW ? 60 : 84, k: o.k || 1.5, up: o.up, tip: o.tip, th: 0.11, lead: w.b * 0.3, gap: 0.05, rt: 0.02, pitch: o.pitch }); f.core = coreOf(sol, r, fl.k, Math.round((LOW ? 60 : 84) * 0.55)); f.sh.set(fl.k, fl.zoff, fl.gm, w.b); f.st.set(fl.L, w.b * 0.34, 0.85);
  const M = w.chains[0], ch = s => { let i = 1; while (i < M.length - 1 && M[i].s < s) i++; const a = M[i - 1], b = M[i], u = clamp((s - a.s) / (b.s - a.s), 0, 1); return [lerp(a.le + a.c, b.le + b.c, u), lerp(a.z, b.z, u)]; }; f.te = ch;
  f.dn.set(downSpan(sol, r, w.h * 1.2, 33).map(([s, v]) => { const c = ch(Math.min(Math.abs(s), w.h)); return [-(c[0] + w.b * 0.05), c[1] - fl.sa * c[0], s, v * w.b * 2.6]; }));
}
const flowShow = f => { f.sh.visible = S.sheet; f.st.visible = S.strands; f.dn.visible = S.down; };
const hideAll = keep => { for (const k in FLEET) FLEET[k].g.visible = keep.includes(k); };

/* ---------- Flug: ein Flugzeug, Widerstandspfeile am Heck ---------- */
const SKYP = { hd: 0, ph: 0, th: 0, t: 0, CL: 0, d: null }, FD = { di: arrow(CC.drag, 1), dp: arrow('#5d6c80', 1) }; scene.add(FD.di, FD.dp);
const skyN = () => 1 / Math.cos(S.bank * DEG), skyMin = () => { const a = R.AC[S.ac], L = a.m * S.mk * 9.81 * skyN(); return Math.ceil(Math.sqrt(L / (0.5 * 1.225 * a.S * 1.42)) / R.KT / (a.kt[1] > 150 ? 5 : 1)) * (a.kt[1] > 150 ? 5 : 1); };
const skyDrag = () => { const a = R.AC[S.ac]; return R.drag(a, S.kt, a.m * S.mk, skyN(), a.ei); };
const TAILX = { a321: 25, c172: 6.6, ask21: 5.2, fa18: 6.5, b732: 17, crj9: 18, a388: 42, b789: 37 };
function placeSky(dt) {
  const mn = Math.max(R.AC[S.ac].kt[0], skyMin()); if (S.kt < mn) S.kt = mn; const f = craft(S.ac), a = f.a, d = skyDrag(); SKYP.d = d; const cl = Math.round(d.CL * 100) / 100;
  const thW = clamp(solA(a.id).sol.at(Math.min(1.45, cl)).al - (a.id === 'fa18' ? 3 : 6), -1, 11);
  flowCraft(f, { CL: Math.min(1.45, cl), hg: null, pitch: thW, X: 2.6, k: 1.6, up: LOW ? 4 : 6, tip: LOW ? 7 : 9 }); flowShow(f); hideAll([S.ac]);
  if (!dt) { SKYP.ph = S.bank; SKYP.th = thW; } SKYP.ph += (S.bank - SKYP.ph) * Math.min(1, dt * 2.4); SKYP.th += (thW - SKYP.th) * Math.min(1, dt * 2.4); SKYP.hd += Math.tan(SKYP.ph * DEG) * 9.81 / Math.max(20, S.kt * R.KT) / DEG * dt; SKYP.t += dt;
  f.g.position.set(0, 0, 0); f.g.scale.setScalar(1); f.g.rotation.set(SKYP.ph * DEG, 0, 0); f.body.rotation.z = SKYP.th * DEG; if (f.M.spin) f.M.spin(SKYP.t * 9);
  // Widerstand als Pfeile hinter dem Heck: rot induziert, grau der Rest. Massstab: Gesamtwiderstand bei VMD = 0.45 Spannweiten
  const d0 = R.drag(a, R.vmd(a, a.m, 1, a.ei), a.m, 1, a.ei).d, sc = a.b * 0.5 / d0, w = a.b * 0.011, x = -TAILX[a.id] - a.b * 0.02; for (const [k, v, y] of [['di', d.di, 1], ['dp', d.dp, -1]]) { const A = FD[k], u = A.userData; u.sh.scale.x = u.sh.scale.z = w; const L = clamp(v * sc, w * 3, a.b * 0.95), hl = Math.min(w * 6, L * 0.5); A.position.set(x, a.b * 0.05 + y * w * 3.4, 0); A.quaternion.setFromUnitVectors(V(0, 1, 0), V(-1, 0, 0)); u.sh.scale.set(w, Math.max(0.01, L - hl), w); u.sh.position.y = (L - hl) / 2; u.hd.position.y = L - hl / 2; u.hd.scale.set(w, hl / 6, w); A.visible = S.force; A.userData.L = L; }
}

/* ---------- Vergleich: vier Flugzeuge, auf gleiche Flügelfläche gebracht, gleicher Auftriebsbeiwert ---------- */
const CMP = ['ask21', 'a321', 'c172', 'fa18'], CMPO = {}; const cmpA = {}; { let z = -62; for (const id of CMP) { const a = R.AC[id], k = Math.sqrt(122.4 / a.S), h = a.b * k / 2; z += h; CMPO[id] = { k, z }; z += h + 5; cmpA[id] = arrow(CC.drag, 0.5); scene.add(cmpA[id]); } }
const cmpCD = id => solA(id).r1.cdi, cmpRel = id => cmpCD(id) / cmpCD('ask21');
function placeCmp(dt) {
  SKYP.t += dt; hideAll(CMP); for (const id of CMP) { const f = craft(id), o = CMPO[id], a = f.a, th = clamp(solA(id).sol.at(0.8).al - 6, 0, 9); flowCraft(f, { CL: 0.8, pitch: th, hg: null, X: 65 / (a.b * o.k), k: 1.6, up: 3, tip: LOW ? 6 : 8 }); flowShow(f); f.g.position.set(0, 0, o.z); f.g.scale.setScalar(o.k); f.g.rotation.set(0, 0, 0); f.body.rotation.z = th * DEG; if (f.M.spin) f.M.spin(SKYP.t * 9);
    cmpA[id].set(V(-TAILX[id] * o.k - 1.5, 1.5, o.z), V(-1, 0, 0), 4.2 * cmpRel(id)); cmpA[id].visible = S.force; }
}
const placeOff = () => { FD.di.visible = FD.dp.visible = false; for (const id of CMP) cmpA[id].visible = false; };

/* ---------- Boden: Anflug, Schweben, Abheben ---------- */
const GND = { h: 4, t: 0, th: 0, v: 70, tl: 0 }, GC = { a321: { CL: 1.35, v: 70, th0: 3.5, k: 1 }, c172: { CL: 1.1, v: 31, th0: 2.5, k: 0.3 } };
// Vorführung: Höhe der Räder über der Zeit
const GD = { land: t => { const k = t % 15; return k < 7 ? lerp(38, 1.4, 1 - Math.pow(1 - k / 7, 1.7)) : k < 11 ? 1.4 - 0.9 * smooth(k, 7, 11) : k < 12 ? 0.5 : lerp(0.5, 38, smooth(k, 12, 15)); }, to: t => { const k = t % 13; return k < 2 ? 0.05 : k < 11 ? 42 * Math.pow((k - 2) / 9, 1.7) : 42; } };
const gFloor = id => { const f = craft(id); return -f.M.floor; }, gZ = id => R.AC[id].chains[0][20].z;            // mittlere Flügelhöhe
const gH = (id, hw) => hw + gFloor(id) + gZ(id), gHb = (id, hw) => gH(id, hw) / R.AC[id].b;
const kC = {}; const gK = (id, hw) => { const q = Math.max(0.02, Math.round(gH(id, hw) / R.AC[id].b * 200) / 200), k = id + q; if (kC[k] === undefined) { const s = solA(id), w = s.w, sol = R.solve(w, Math.max(0.6, q * R.AC[id].b - gZ(id))); kC[k] = sol.at(1).cdi / s.r1.cdi; } return kC[k]; };
function placeGnd(dt) {
  const id = S.gac, f = craft(id), c = GC[id]; hideAll([id]); GND.t += dt; GND.tl += dt; let hw = S.gdemo ? GD[S.gdemo](GND.tl) * (id === 'c172' ? 0.35 : 1) : S.hw; if (!dt || S.gdemo) GND.h = hw; else GND.h += (hw - GND.h) * Math.min(1, dt * 3.5); hw = GND.h;
  const fl = gFloor(id), hg = Math.max(0.5, hw + fl); flowCraft(f, { CL: c.CL, hg: Math.round(hg * 5) / 5, pitch: Math.round(GND.th * 2) / 2, X: 2.2, k: 1.6, up: LOW ? 4 : 6, tip: LOW ? 7 : 10 }); flowShow(f);
  const th = c.th0 + clamp(solA(id).sol.at(c.CL).al * 0 + (f.r.al - R_AL(id)), -5, 0) + (S.gdemo === 'to' ? 5 : 0) * smooth(hw, 0.02, 3); GND.th += (th - GND.th) * (dt ? Math.min(1, dt * 2) : 1); const drop = (id === 'a321' ? 16 : 1.6) * 0.06 * Math.sin(Math.max(0, GND.th) * DEG); f.g.position.set(0, hw + fl + drop, 0); f.g.scale.setScalar(1); f.g.rotation.set(0, 0, 0); f.body.rotation.z = GND.th * DEG; if (f.M.spin) f.M.spin(GND.t * 9); if (f.M.conf) f.M.conf(S.gdemo === 'to' ? 1 - smooth(hw, 14, 34) : 1, S.gdemo === 'to' ? 2 : 5);
  landStep(c.v * dt); if (Math.abs(hw - (GND.sh || 0)) > 0.03) { GND.sh = hw; shadows(); }
}
const R_AL = id => solA(id).sol.at(GC[id].CL).al;
// Abwindwinkel am Höhenleitwerk in Grad
const TAILP = { a321: [20.5, 3], c172: [5.6, -0.7] }, tdC = {}; const tailDown = (id, hw) => { const h = Math.round(Math.max(0.5, hw + gFloor(id)) * 4) / 4, k = id + h; if (tdC[k] === undefined) { const sol = R.solve(solA(id).w, h), r = sol.at(GC[id].CL); tdC[k] = [0.12, 0.2, 0.3].reduce((a, s) => a + R.downAt(sol, r, [TAILP[id][0], s * solA(id).w.h * 0.7 + 0.013, TAILP[id][1]]), 0) / 3 / DEG; } return tdC[k]; };
