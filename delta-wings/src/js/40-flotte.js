// Echte Flugzeuge des Repos mit Wirbeln: Concorde (Grundriss, Langsamflug, über der Piste), F/A-18C (Wirbel der Strakes), A321neo (Wirbel vom Blech an der Gondel, Vergleich im Anflug).
// Körper-Koordinaten: x zur Nase, Bezugspunkt nahe der Flügelmitte. d = Abstand ab Bugspitze.
const calm = (r, k) => r.traverse(c => { for (const m of c.material ? [].concat(c.material) : []) if (m.envMapIntensity !== undefined && !m._e) { m._e = 1; m.envMapIntensity *= k || 0.85; } });
const keyed = f => { let k = ''; return o => { const n = JSON.stringify(o); if (n !== k) { k = n; f(o); shadows(); } }; }, r10 = v => Math.round(v * 10) / 10;
const LENG = { conc: 61.7, fa18: 17, a321: 44.5 }, SPAN = { conc: 25.6, fa18: 11.4, a321: 35.8 }, OXD = { conc: 33, fa18: 10.4, a321: 20.5 }, SIZE = id => LENG[id];
const MAKE = {
  conc() { const A = window.makeConcorde(T, renderer, { low: LOW }), g = group(null); A.ROOT.position.set(0, -5, 0); A.poseGear(0); A.ROOT.traverse(o => { if (o.isMesh && o.material.color && ['ff1a11', 'ffa431'].includes(o.material.color.getHexString())) o.visible = false; }); g.add(A.ROOT); return { g, pose: keyed(o => { A.poseGear(o.gear); A.nose(o.nose, o.nose > 0 ? 1 : 0); A.surf({ elv: Array(6).fill(o.elv || 0), rud: 0 }); }) }; },
  fa18() { const H = window.makeFA18C(T, { low: LOW }), g = group(null); H.ROOT.position.set(0.8, -2.0, 0); H.gear(0); g.add(H.ROOT); return { g, pose: keyed(o => H.surfaces({ lef: o.lef, tef: 0, stab: [o.stab, o.stab] })) }; },
  a321() { const A = window.makeA321(T, renderer, {}); A.ROOT.traverse(c => { if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false; }); A.ROOT.position.set(OXD.a321 - A.OX, -A.CY, 0); const g = group(null); g.add(A.ROOT); return { g, cy: A.CY, spin: a => { if (A.fans) for (const f of A.fans) f.set(a * 0.8); }, pose: keyed(o => A.pose({ gear: o.gear, conf: o.conf })) }; },
};
const FLEET = {};
function craft(id) { if (FLEET[id]) return FLEET[id]; let M1; try { M1 = MAKE[id](); } catch (e) { console.error(id, e); fail('The aircraft could not be built.'); throw e; } const g = group(scene), body = group(g); body.add(M1.g); calm(M1.g); M1.g.traverse(o => { if (o.isMesh && !(o.material && o.material.transparent)) o.castShadow = true; }); return FLEET[id] = { id, g, body, M: M1 }; }
const hideAll = keep => { for (const k in FLEET) FLEET[k].g.visible = keep.includes(k); };
const bp = (id, d, y, z) => V(OXD[id] - d, y, z), wp = (id, d, y, z) => FLEET[id].body.localToWorld(bp(id, d, y, z));

/* ---------- Concorde: Vorderkante [x ab Flügelspitze, halbe Spannweite], Höhe der Flügelebene ---------- */
const CD0 = 11.6, CLEN = 36.1, CLE = [[0, 0.02], [3.35, 0.8], [5.75, 1.37], [6.4, 1.51], [8.4, 2.02], [10.4, 2.54], [12.4, 3.06], [14.4, 3.65], [16.4, 4.26], [18.4, 4.99], [20.4, 5.79], [22.4, 6.76], [24.4, 7.98], [26.4, 9.35], [28.4, 10.67], [30.4, 11.84], [32.4, 12.57], [33.2, 12.72], [34.4, 12.8], [60, 12.8]];
const sC = x => DL.tab(CLE, x), hC1 = y => DL.tab([[0, -0.4], [4.3, -0.7], [12.8, -1.65], [30, -1.65]], Math.abs(y)), hCx = (x, y) => lerp(hC1(y), -0.9, smooth(x, CLEN, CLEN + 14));
const mapC = (x, y, z) => [OXD.conc - CD0 - x, hCx(x, y) + z, y];
/* ---------- F/A-18C: Strakes, danach zieht der Wirbel über den Flügel zu den Seitenflossen ---------- */
const FX = DL.FX, sF = x => DL.tab(FX.s, x + FX.x0), hF = 0.3, coreF = (x, sd) => { const f = clamp((x + FX.x0 - 3.9) / 11.6, 0, 1); return [sd * (0.80 + 0.42 * f), 0.16 + 0.75 * Math.pow(f, 1.25)]; }, mapF = (x, y, z) => [OXD.fa18 - FX.x0 - x, hF - 0.05 + z, y];
const VX = {};
function vx(id) { if (VX[id]) return VX[id]; const f = craft(id), g = group(f.body), c = id === 'conc'; const L = makeLines(g, LOW ? 30 : 46, LOW ? 170 : 240, c ? 0.055 : 0.0125), h = group(g); h.position.x = c ? OXD.conc - CD0 : OXD.fa18 - FX.x0; if (!c) h.position.y = hF - 0.05; return VX[id] = { g, L, vap: makeVapour(h), key: '' }; }
function flowCraft(id, al, o) {
  const v = vx(id), key = [al.toFixed(1), o.vap || 0, o.gf || 1].join(); v.g.visible = true; v.L.visible = S.smoke; if (v.key === key) return v; v.key = key;
  if (id === 'conc') {
    const xb = DL.burstOgee(al), F = v.F = DL.field({ s: sC, len: CLEN, al: Math.max(0.3, al), beta: 0, xb: [xb, xb], tail: 34, rc: 0.17 }), n = Math.floor((v.L.N - 2) / 2), k = DL.sm(al, 3, 8), S1 = seedsOf(F, sC, { n, u0: 0.17, u1: 0.93, mid: 0 }); for (const q of S1) q[4] = 0.25 + 0.7 * k;
    drawLines(v.L, F, S1, { lead: 15, z1: 0.45, K: 2, map: mapC, puls: 14, v: 1.25, amp: 0.9 }); v.vap.set(F, o.vap || 0, { x0: 3.5, x1: CLEN + 26, gk: 0.55 * k, size: 22, zLo: -1.7, yIn: 1.5, hy: hC1, rk: 0.8 });
  } else {
    const db = DL.fxBurst(al), xb = (db - FX.x0) / FX.len, F = v.F = DL.field({ s: sF, len: FX.len, al: Math.max(0.3, al), beta: 0, xb: [xb, xb], tail: 8, rc: 0.17, core: coreF, xk: FX.xk - FX.x0 }), S1 = [], n = Math.floor(v.L.N / 2); for (const sd of [1, -1]) { for (let i = 0; i < n; i++) { const x = lerp(0.25, FX.xk - FX.x0 - 0.35, (i + 0.5) / n), s = sF(x); S1.push([x, sd * s * 1.015, (i % 4 === 2 ? -0.05 : 0) * s, i % 4 === 2 ? LINE.low : LINE.edge, 0.2 + 0.75 * DL.sm(al, 4, 11)]); } }
    drawLines(v.L, F, S1, { lead: 4, z1: 0.07, K: 2, map: mapF, puls: 3.6, v: 1.3, amp: 0.26 }); v.vap.set(F, o.vap || 0, { x0: 0.6, x1: FX.len + 5, gk: 0.6, size: 5, zLo: -0.1, yIn: 0.35, rk: 0.62 });
  } return v;
}
/* ---------- A321neo: Blech an der Gondel ---------- */
const STR = {};
function strakeParts() {
  if (STR.g) return; const f = craft('a321'), g = STR.g = group(f.body), sm1 = mStd('#d6246e', { roughness: 0.4, side: T.DoubleSide, emissive: '#d6246e', emissiveIntensity: 0.25 });
  STR.pl = [1, -1].map(s => { const sh = new T.Shape(); sh.moveTo(0, 0); sh.lineTo(-1.15, 0.05); sh.lineTo(-1.15, 0.36); sh.lineTo(-0.75, 0.38); sh.closePath(); const m = mesh(new T.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: false }), sm1, g); m.position.set(OXD.a321 - 15.1, -1.13, s * 4.86); m.rotation.x = -s * 0.72; return m; });
  STR.L = makeLines(g, 20, LOW ? 170 : 240, 0.05); STR.W = makeWake(g, LOW ? 70 : 150, 0.02); STR.W.U.uDir.value = V(-1, 0.14, 0).normalize(); STR.W.U.uAmp.value = 0.42; STR.W.U.uL.value = 15; STR.W.U.uC.value.set('#ff6a55');
  const path = new T.CatmullRomCurve3([[15.3, -1.06, 4.80], [16.4, -0.72, 4.72], [18.0, -0.30, 4.62], [19.6, 0.02, 4.55], [21.4, 0.05, 4.5], [24, 0.15, 4.45], [28, 0.75, 4.4], [35, 1.9, 4.35]].map(q => V(OXD.a321 - q[0], q[1], q[2]))), M = STR.L.M, Q = new Float32Array(M * 4); STR.path = path;
  for (let i = 0; i < 20; i++) { const s = i % 2 ? -1 : 1, k = i >> 1, a0 = k / 10 * TAU, rr = 0.30 + 0.70 * ((k * 0.618) % 1); for (let j = 0; j < M; j++) { const u = j / (M - 1), p = path.getPointAt(u), r = rr * (0.10 + 0.42 * smooth(u, 0, 0.4) + 0.35 * u), a = a0 - s * u * 46 / (1 + 0.5 * u); Q[j * 4] = p.x; Q[j * 4 + 1] = p.y + r * Math.sin(a); Q[j * 4 + 2] = s * p.z + r * Math.cos(a); Q[j * 4 + 3] = smooth(u, 0.75, 1) * 0.5; } STR.L.put(i, Q, 0, M, k % 3 ? LINE.edge : '#ffffff', 0.9, (x, y, z) => [x, y, z], 0.25); } STR.L.done(6, 1.4, 0.3);
}
function strakeSet(on) { strakeParts(); STR.g.visible = true; if (STR.on === on) return; STR.on = on; STR.pl.forEach(m => { m.visible = on; }); STR.L.visible = on; const L = [], n = LOW ? 70 : 150; for (let i = 0; i < n; i++) { const u = (i * 0.618034) % 1, s = i % 2 ? 1 : -1, z = lerp(3.4, 6.8, u), c = (i * 0.381) % 1, k = on ? 0.0 : 0.85; if (k) L.push([OXD.a321 - lerp(19.0 + (z - 3.4) * 0.4, 23.0, c), lerp(-0.45, -0.62, c), s * z, k]); } STR.W.set(L); STR.W.visible = !on; }

/* ---------- Pfeile und Linien ---------- */
const mkA = c => { const a = arrow(c, 1); a.traverse(o => { if (o.isMesh) o.castShadow = false; }); scene.add(a); a.put = (p, d, L, w) => { const u = a.userData, hl = Math.min(w * 6, L * 0.55); a.position.copy(p); a.quaternion.setFromUnitVectors(V(0, 1, 0), d); u.sh.scale.set(w, Math.max(0.001, L - hl), w); u.sh.position.y = (L - hl) / 2; u.hd.position.y = L - hl / 2; u.hd.scale.set(w, hl / 6, w); a.visible = L > w * 0.5; a.end = p.clone().addScaledVector(d, L); }; a.visible = false; return a; };
const AR = { L: mkA(CC.lift), W: mkA('#dfe6ee'), D: mkA(CC.drag), F: mkA('#f2a516'), e: mkA('#f2a516') }, UP = V(0, 1, 0), DN = V(0, -1, 0), FWD = V(1, 0, 0), AFT = V(-1, 0, 0);
const lineM = {}, lm = c => lineM[c] || (lineM[c] = new T.MeshBasicMaterial({ color: lin(c), depthTest: false, depthWrite: false, transparent: true, toneMapped: false }));
const rod = (par, a, b, r, c) => { const l = a.distanceTo(b), m = mesh(new T.CylinderGeometry(r, r, Math.max(l, 1e-4), 8), lm(c), par); m.position.copy(a).lerp(b, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); m.renderOrder = 9; m.castShadow = false; return m; }, dash = (par, a, b, r, c, n) => { for (let i = 0; i < n; i++) rod(par, a.clone().lerp(b, i / n), a.clone().lerp(b, (i + 0.6) / n), r, c); };
const OC = { dim: '#ffd21f', edge: '#ff3d8b', path: '#25d0ff' }, PLAN = group(null), CMPG = {};
function planParts() { if (PLAN.parent) return; craft('conc').body.add(PLAN); const y = 0.55, P = CLE.slice(0, -1); for (const s of [1, -1]) { for (let i = 1; i < P.length; i++) rod(PLAN, V(21.4 - P[i - 1][0], y, s * P[i - 1][1]), V(21.4 - P[i][0], y, s * P[i][1]), 0.11, OC.edge); dash(PLAN, V(21.4, y, 0), V(21.4 - CLEN, y, s * CLEN * Math.tan(20 * DEG)), 0.06, OC.dim, 26); } }
function cmpParts() { if (CMPG.on) return; CMPG.on = 1; for (const [id, z, y] of [['conc', 24, 0], ['a321', -24, 17]]) { const g = CMPG[id] = group(scene, [0, y, z]), t = Math.tan(3 * DEG); dash(g, V(40, -40 * t, 0), V(-40, 40 * t, 0), 0.13, OC.path, 26); } }

/* ---------- Flug am Himmel ---------- */
const SK = { al: 14, kt: 165, t: 0, aoa: 25, h: 40 }, AK = { a321: { kt: 140, pitch: 3, al: 6 }, conc: { kt: 165, pitch: 10.5, al: 13.5 } };
const slowNow = () => DL.slow(SK.kt, S.mass, S.gear);
const noseOf = al => al > 11.5 && S.mass < 150 ? 12.5 : al > 7 ? 5 : 0;
const allOff = () => { for (const k in AR) AR[k].visible = false; for (const k in VX) VX[k].g.visible = false; if (STR.g) STR.g.visible = false; PLAN.visible = false; for (const k of ['conc', 'a321']) if (CMPG[k]) CMPG[k].visible = false; };
function put(f, x, y, z, th) { f.g.position.set(x, y, z); f.body.rotation.set(0, 0, th * DEG); f.g.updateMatrixWorld(true); }
function forcesC(f, r, y0, gl) { const w = 0.36, K = 15 / r.W, c = wp('conc', 35.5, 1.0, 0), W1 = 15; AR.L.put(c, UP, W1 * (gl || 1), w); AR.W.put(wp('conc', 35.5, -1.6, 0), DN, W1, w); AR.D.put(wp('conc', 50, 1.6, 0), AFT, Math.max(2.2, r.Dn * K * 2.4), w); AR.F.put(wp('conc', 6, 1.4, 0), FWD, Math.max(2.2, r.Dn * K * 2.4), w); }
function placeSky(dt) {
  const m = S.mode, q = dt ? 1 - Math.exp(-dt * 3) : 1; SK.t += dt; allOff();
  if (m === 'cmp') {
    hideAll(['conc', 'a321']); const c = craft('conc'), a = craft('a321'); cmpParts(); c.M.pose({ gear: 1, nose: 12.5, elv: -2 }); a.M.pose({ gear: 1, conf: 5 }); put(c, 0, 0, 24, AK.conc.pitch); put(a, -3, 17, -24, AK.a321.pitch); a.M.spin(SK.t * 9); CMPG.conc.visible = CMPG.a321.visible = true; if (S.smoke || S.vap > 0.01) flowCraft('conc', AK.conc.al, { vap: S.vap }); return;
  }
  const id = m === 'lex' ? 'fa18' : m === 'strake' ? 'a321' : 'conc', f = craft(id); S.ac = id; hideAll([id]);
  if (m === 'plan') { planParts(); PLAN.visible = !S.vap; put(f, 0, 0, 0, 0); f.M.pose({ gear: 0, nose: 0, elv: 0 }); return; }
  if (m === 'strake') { put(f, 0, 0, 0, 10); f.M.pose({ gear: 0, conf: 5 }); f.M.spin(SK.t * 9); strakeSet(!!S.strk); return; }
  if (m === 'lex') { SK.aoa += (S.aoa - SK.aoa) * q; if (Math.abs(S.aoa - SK.aoa) < 0.06) SK.aoa = S.aoa; const al = SK.aoa; put(f, 0, 0, 0, al); f.M.pose({ lef: Math.round(clamp(al, 0, 25)), stab: -Math.round(al * 0.2) }); const b = buffetNow(); f.g.position.y = 0.012 * b * Math.sin(SK.t * 61); if (S.smoke || S.vap > 0.01) flowCraft('fa18', al, { vap: S.vap }); return; }
  SK.kt += (S.kt - SK.kt) * q; if (Math.abs(S.kt - SK.kt) < 0.3) SK.kt = S.kt; const r = SK.r = slowNow(), al = SK.al = r.al; put(f, 0, 0, 0, al); f.M.pose({ gear: S.gear ? 1 : 0, nose: noseOf(al), elv: -Math.round(clamp((al - 6) * 0.35, 0, 5)) }); if (S.smoke || S.vap > 0.01) flowCraft('conc', al, { vap: S.vap }); if (S.forces) forcesC(f, r);
}
const buffetNow = () => DL.buffet(SK.aoa);

/* ---------- Concorde über der Piste: Bodeneffekt ---------- */
const RW = { h: 40, t: 0 }, WHEEL = [-4.13, -5];
function placeRwy(dt) {
  allOff(); hideAll(['conc']); const f = craft('conc'), pitch = RW.pitch = 10.8; if (S.land) { RW.t += dt; const g = DL.ground(S.h), vs = 4.4 / (1 + 3.2 * (g.L - 1) * 4); S.h = Math.max(0, S.h - vs * dt); if (S.h <= 0) { S.h = 0; if (RW.t0 === undefined) RW.t0 = RW.t; if (RW.t - RW.t0 > 1.6) { S.land = false; uiDirty = true; } } }
  const q = dt && !S.land ? 1 - Math.exp(-dt * 3) : 1; RW.h += (S.h - RW.h) * q; if (Math.abs(S.h - RW.h) < 0.02) RW.h = S.h; const g = RW.g = DL.ground(RW.h), c = Math.cos(pitch * DEG), s = Math.sin(pitch * DEG); put(f, 0, RW.h - (WHEEL[0] * s + WHEEL[1] * c), 0, pitch); f.M.pose({ gear: 1, nose: 12.5, elv: -Math.round(3 + 9 * g.m) }); if (S.smoke || S.vap > 0.01) flowCraft('conc', 13.5, { vap: S.vap });
  AR.L.put(wp('conc', 35.5, 1, 0), UP, 13 * g.L, 0.34); AR.W.put(wp('conc', 35.5, -1.4, 0), DN, Math.min(13, Math.max(1.2, wp('conc', 35.5, -1.4, 0).y - 0.4)), 0.34); AR.W.visible = AR.W.visible && RW.h > 12; if (g.m > 0.12) AR.e.put(wp('conc', 47.5, 1.0, 0), UP, 11 * g.m, 0.34); landStep(84 * dt);
}
