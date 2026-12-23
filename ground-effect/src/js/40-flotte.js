// Die drei Flugzeuge aus dem Repo mit Rädern unten, jedes mit Wirbelschicht und Rauchfäden aus der Rechnung. Bezugspunkt nahe der Flügelmitte, Nase nach +x.
// Dazu: Vergleichsflugzeug ohne Bodeneffekt, Spiegelflugzeug unter der Piste, Querströmung hinter dem Flügel, Kräfte und Höhenmarken.
const calm = (r, k) => r.traverse(c => { for (const m of c.material ? [].concat(c.material) : []) if (m.envMapIntensity !== undefined && !m._e) { m._e = 1; m.envMapIntensity *= k || 0.85; } });
const keyed = f => { let k = ''; return o => { const n = JSON.stringify(o); if (n !== k) { k = n; f(o); shadows(); } }; }, r20 = v => Math.round(v * 20) / 20;
const PLX = { c172: -0.35, da42: -0.4, a321: -3 };
const MAKE = {
  c172() { const C1 = makeC172(T), r = C1.root; r.rotation.z = 0; const le = C1.wingPt(0.8, 0, true), g = group(null); r.position.set(-le.x, -le.y + 0.04, 0); g.add(r);
    return { g, geo: { fl: le.y - 0.04 - (C1.WHEEL.my - C1.WHEEL.mr), xw: C1.WHEEL.mx - le.x }, spin: a => { C1.propSpin.rotation.x = a * 3; }, pose: keyed(o => C1.setSurfaces({ flap: o.land ? 30 : 10, roll: 0, pitch: o.el, yaw: 0, doors: 0, trim: 0 })) }; },
  da42() { const D = window.makeDA42(T), g = group(null); D.ROOT.position.set(0, -1, 0); g.add(D.ROOT); D.setGear(1, 0, 0); return { g, geo: { fl: 1, xw: -0.28 }, spin: a => D.spin(a * 3), pose: keyed(o => D.setSurfaces({ flap: o.land ? 42 : 20, ail: 0, elev: o.el * 14, rud: 0, canopy: 0, door: 0, lev: [0.4, 0.4], sel: ['ON', 'ON'], gearTo: 1, green: true })) }; },
  a321() { const A = window.makeA321(T, renderer, {}); A.ROOT.traverse(c => { if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false; }); A.ROOT.position.set(20.5 - A.OX, -A.CY, 0); const g = group(null); g.add(A.ROOT);
    return { g, geo: { fl: A.CY, xw: 20.5 - 21.97 }, spin: a => { if (A.fans) for (const f of A.fans) f.set(a * 0.8); }, pose: keyed(o => A.pose({ gear: 1, conf: o.land ? 5 : 3, pitch: o.el })) }; },
};
const FLEET = {}, IDS = ['c172', 'da42', 'a321'];
const GHM = { g: new T.MeshStandardMaterial({ color: lin('#ffb13d'), roughness: 0.5, transparent: true, opacity: 0.46, emissive: lin('#c96f00'), emissiveIntensity: 0.35 }), m: new T.MeshStandardMaterial({ color: lin('#7fc4ff'), roughness: 0.6, transparent: true, opacity: 0.42, emissive: lin('#2f7de0'), emissiveIntensity: 0.4, side: T.DoubleSide }) };
// userData der Modelle zeigt teils im Kreis: vor dem Kopieren beiseite legen
function cloneOf(src) { const k = []; src.traverse(o => { k.push([o, o.userData]); o.userData = {}; }); const c = src.clone(true); k.forEach(([o, u]) => { o.userData = u; }); return c; }
function ghostOf(src, mat) { const c = cloneOf(src); const rm = []; c.traverse(o => { if (o.isSprite || o.isLine || o.isLight) { rm.push(o); return; } if (o.isMesh) { const m = [].concat(o.material)[0]; if (m && m.transparent && m.opacity < 0.6) rm.push(o); o.material = mat; o.castShadow = o.receiveShadow = false; o.renderOrder = 3; o.onBeforeRender = () => {}; } }); rm.forEach(o => { if (o.parent) o.parent.remove(o); }); return c; }
function craft(id) {
  if (FLEET[id]) return FLEET[id]; let M; try { M = MAKE[id](); } catch (e) { console.error(id, e); fail('The aircraft could not be built.'); throw e; }
  const a = R.AC[id]; GE.setGeo(id, Object.assign({ zw: a.chains[0][12].z }, M.geo)); const g = group(scene), body = group(g); body.add(M.g); calm(M.g); M.pose({ land: true, el: 0 }); M.g.traverse(o => { if (o.isMesh && !(o.material && o.material.transparent)) o.castShadow = true; });
  const f = { id, a, g, body, M, sh: makeSheet(g), st: makeStrands(g, a.b * 0.0013), key: '', gh: null, mi: null }; return FLEET[id] = f;
}
const geoOf = id => GE.SET[id];
// Räder stehen auf h: Bezugspunkt über der Piste bei Nicklage th (Grad)
const refY = (id, h, th) => { const q = geoOf(id); return h - q.xw * Math.sin(th * DEG) + q.fl * Math.cos(th * DEG); };
function flowCraft(f, o) {                                             // o: { CL, hg, pitch }
  const key = [o.CL.toFixed(2), o.hg.toFixed(2), o.pitch.toFixed(1)].join('|'); if (f.key === key) return; f.key = key; const w = GE.table(f.id).w, free = o.hg > w.b * 1.6, sol = R.solve(w, free ? null : o.hg), r = sol.at(o.CL); f.sol = sol; f.r = r; f.hgF = o.hg;
  const N = LOW ? 46 : 64, fl = flowOf(sol, r, { X: w.b * 2.2, n: N, k: 1.6, up: LOW ? 4 : 6, tip: LOW ? 6 : 9, th: 0.11, lead: w.b * 0.3, gap: 0.05, rt: 0.02, pitch: o.pitch }); f.sh.set(fl.k, fl.zoff, fl.gm, w.b); f.st.set(fl.L, w.b * 0.34, 0.85); f.core = coreOf(sol, r, fl.k, Math.round(N * 0.55)); f.fk = '';
}
const coreOf = (sol, r, k, t) => { let a = 0, b = 0, g = 0; k.node.forEach((n, i) => { if (n.g > 0 && n.s > sol.w.h * 0.6) { a += k.S[t][i] * n.g; b += k.Z[t][i] * n.g; g += n.g; } }); return [a / g, b / g]; };
const hideAll = keep => { for (const k in FLEET) { const on = keep === k, f = FLEET[k]; f.g.visible = on; if (f.gh) f.gh.visible = false; } if (MIR.cur && MIR.cur !== keep) { MIR.g.visible = false; } };

/* ---------- Vergleich ohne Bodeneffekt ---------- */
function ghost(f) { if (!f.gh) { f.gh = group(scene); f.gh.b = group(f.gh); f.gh.b.add(ghostOf(f.M.g, GHM.g)); f.gh.visible = false; } return f.gh; }

/* ---------- Spiegelflugzeug: gleiches Flugzeug mit umgekehrten Wirbeln unter der Piste ---------- */
const MIR = { g: group(scene), cur: '', set: {} }; MIR.g.scale.y = -1; MIR.g.visible = false; const groundMesh = LAND.children[0];
function mirror(f, on) {
  groundMesh.material.depthWrite = !on; groundMesh.renderOrder = on ? -4 : 0; MIR.g.visible = on; if (!on) return;
  if (!MIR.set[f.id]) { const g = group(MIR.g), b = group(g), sh = cloneOf(f.sh); b.add(ghostOf(f.M.g, GHM.m)); g.add(sh); MIR.set[f.id] = { g, b, sh }; }
  for (const k in MIR.set) MIR.set[k].g.visible = k === f.id; MIR.cur = f.id; const m = MIR.set[f.id]; m.sh.geometry = f.sh.geometry; m.g.position.copy(f.g.position); m.b.rotation.copy(f.body.rotation);
}

/* ---------- Querströmung: Stromlinien in einer senkrechten Ebene hinter dem Flügel ---------- */
const FLO = { g: group(scene), st: null, key: '' }; FLO.st = makeStrands(FLO.g, 0.02); FLO.pl = new T.Mesh(new T.PlaneGeometry(1, 1).rotateY(Math.PI / 2), new T.MeshBasicMaterial({ color: 0x0b2350, transparent: true, opacity: 0.30, depthWrite: false, side: T.DoubleSide, toneMapped: false })); FLO.pl.renderOrder = 4; FLO.g.add(FLO.pl); FLO.g.visible = false;
function crossV(f, s, z, hg) {                                         // Geschwindigkeit [seitwärts, hoch], z ab Bezugspunkt; Zirkulation geteilt durch die Fahrt
  let u = 0, w = 0; const P = f.sol.P, G = f.r.G, c2 = (0.045 * f.a.b) ** 2, one = (a, b, g) => { const ds = s - a, dz = z - b, k = g / (TAU * (ds * ds + dz * dz + c2)); u -= k * dz; w += k * ds; };
  for (let i = 0; i < P.length; i++) for (const [q, g] of [[P[i].B, G[i]], [P[i].A, -G[i]]]) { one(q[1], q[2], g); one(-q[1], q[2], -g); if (hg !== null) { one(q[1], -2 * hg - q[2], -g); one(-q[1], -2 * hg - q[2], g); } } return [u, w];
}
function flowPlane(f, on, y) {
  FLO.g.visible = on; if (!on) return; const b = f.a.b, hg = f.hgF, key = f.id + f.key; FLO.g.position.set(-b * 0.32, y, 0); FLO.st.material.uniforms.uW.value = b * 0.0024; if (FLO.key === key) return; FLO.key = key;
  const L = [], zt = f.a.chains[0][24].z, sc = f.a.b * 0.45, lim = b * 1.25, n = LOW ? 7 : 9;
  for (let i = 0; i < n; i++) { const s0 = b / 2 * lerp(0.06, 0.74, i / (n - 1)), pts = [V(0, zt, s0)]; let s = s0, z = zt, ang = 0, a0 = null; const st = b * 0.012;
    for (let k = 0; k < 420; k++) { let v = crossV(f, s, z, hg), m = Math.hypot(v[0], v[1]) || 1e-9; const sm = s + v[0] / m * st / 2, zm = z + v[1] / m * st / 2; v = crossV(f, sm, zm, hg); m = Math.hypot(v[0], v[1]) || 1e-9; s += v[0] / m * st; z += v[1] / m * st; const h = Math.atan2(v[1], v[0]); if (a0 !== null) { let d = h - a0; d -= TAU * Math.round(d / TAU); ang += d; } a0 = h; z = Math.max(z, -hg + b * 0.004); pts.push(V(0, z, s)); if (Math.abs(ang) > TAU * 0.98 || Math.abs(s) > lim || z > sc * 1.6) break; }
    const c = i < n * 0.45 ? CC.lo : CC.up; L.push({ p: pts, c, a: 1 }, { p: pts.map(p => V(p.x, p.y, -p.z)), c, a: 1 }); }
  FLO.st.set(L, b * 0.3, 0.55); const top = zt + b * 0.42, bot = Math.max(-hg + 0.02, zt - b * 0.62); FLO.pl.scale.set(1, top - bot, b * 2.15); FLO.pl.position.set(0, (top + bot) / 2, 0);
}

/* ---------- Kräfte: Auftrieb gekippt, induzierter Widerstand; Leitwerk und Nase ---------- */
const FA = { lift: arrow(CC.lift, 1), drag: arrow(CC.drag, 1), ref: arrow('#dfe7f1', 1), tail: arrow('#7c3aed', 1), nose: arrow('#e09a1c', 1) }; for (const k in FA) { FA[k].visible = false; scene.add(FA[k]); }
const setA = (A, p, d, L, w) => { const u = A.userData, hl = Math.min(w * 7, L * 0.55); A.visible = L > w * 1.5; A.position.copy(p); A.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); u.sh.scale.set(w, Math.max(0.001, L - hl), w); u.sh.position.y = (L - hl) / 2; u.hd.scale.set(w, hl / 6, w); u.hd.position.y = L - hl / 2; A.userData.L = L; }, TILT = 6;
const FP = { o: V(0, 0, 0), l: V(0, 0, 0), d: V(0, 0, 0) };
function forces(f, th, q) {                                            // q: Zustand { CL, kd, td, td0 }
  const b = f.a.b, w = b * 0.0065; for (const k in FA) FA[k].visible = false; const loc = (x, y, z) => f.body.localToWorld(V(x, y, z));
  if (S.force) { const t = GE.table(f.id), e = t.cdi1 * q.CL * q.kd * TILT, L = b * 0.36, o = loc(0, 0, 0); o.y += b * 0.06; const dir = V(-Math.sin(e), Math.cos(e), 0), tip = o.clone().addScaledVector(dir, L), top = V(o.x, tip.y, 0); setA(FA.ref, o, V(0, 1, 0), tip.y - o.y, w * 0.55); setA(FA.lift, o, dir, L, w); setA(FA.drag, top, V(-1, 0, 0), top.x - tip.x, w); FP.o.copy(o); FP.l.copy(tip); FP.d.copy(top).lerp(tip, 0.5); }
  if (S.tail) { const p = GE.AC[f.id].tail, k = q.td0 ? q.td / q.td0 : 1, o = loc(-p[0], p[1], 0); setA(FA.tail, o.add(V(0, b * 0.0, 0)), V(0, -1, 0), b * 0.13 * lerp(0.28, 1, k), w); const n = loc(f.id === 'a321' ? 18.5 : f.id === 'da42' ? 2.2 : 1.7, 0, 0); n.y += b * 0.13; setA(FA.nose, n, V(0, -1, 0), b * 0.13 * (1 - k), w); }
}

/* ---------- Höhenmarken: ganze, halbe und viertel Spannweite über der Piste ---------- */
const ZON = group(scene); ZON.visible = false; const ZL = [[1, '#5aa9ff'], [0.5, '#f2c21a'], [0.25, '#ff7a45'], [0.1, '#e0364b']].map(([q, c]) => { const g = group(ZON), pl = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: lin(c), transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide, toneMapped: false })), m = mStd(c, { emissive: c, emissiveIntensity: 0.7 }); pl.renderOrder = 8; g.add(pl); const E = [0, 1, 2, 3].map(() => mesh(new T.CylinderGeometry(1, 1, 1, 8), m, g)); return { q, g, pl, E, c }; });
function zones(id, on) { ZON.visible = on; if (!on) return; const b = R.AC[id].b, W = b * 1.3, L = b * 0.75, r = b * 0.0022; for (const z of ZL) { z.g.position.y = z.q * b; z.pl.scale.set(L, 1, W); z.E.forEach((e, i) => { const x = i < 2; e.rotation.set(x ? Math.PI / 2 : 0, 0, x ? 0 : Math.PI / 2); e.scale.set(r, x ? W : L, r); e.position.set(x ? (i ? L / 2 : -L / 2) : 0, 0, x ? 0 : (i === 3 ? W / 2 : -W / 2)); }); } }
