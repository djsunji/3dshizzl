// Ablauf: aus Lage und Zeit werden Landschaft, Licht, Wolken, Linien und Flugzeug gestellt.
let CR = null, crK = '', TURN = null, LDG = null, ldK = '', GAT = null, GLD = null, glK = '', vT = 0;
const timed = () => S.mode !== 'mw', endT = () => ({ os: GW.OST, xr: cr().T, or: GW.ORE, mg: GW.MGT, ld: ld().T, gl: GW.GLT })[S.mode] || 600, begT = () => S.mode === 'or' ? GW.ORA : 0;
const speed = () => ({ os: 24, xr: 12, or: 0.42, mg: 20, ld: 1, gl: 6 })[S.mode] || 1;
const sierra = () => S.mode === 'mw' || S.mode === 'xr';
function cr() { const k = [S.kt, S.ang, S.air, S.ft, S.cut, TURN].join(); if (k !== crK) { crK = k; CR = GW.crossing({ kt: S.kt, ang: S.ang, air: S.air, ft: S.ft, cut: S.cut, turn: TURN, ground: sierraH }); drawTrack(); } return CR; }
function ld() { const k = [S.rwy, S.when, GAT].join(); if (k !== ldK) { ldK = k; LDG = GW.landing({ rwy: S.rwy, when: S.when, ga: GAT }); if (S.mode === 'ld') drawTrack(); } return LDG; }
function gl() { if (glK !== S.pos) { glK = S.pos; GLD = GW.glide(S.pos); } return GLD; }
function drawTrack() { if (S.mode === 'xr' && CR) { const P = CR.P, st = Math.max(1, Math.ceil(P.length / 690)), L = [], K = []; for (let i = 0; i < P.length; i += st) { const p = P[i]; L.push([p.x, p.y, p.z]); K.push(p.tb > 0.35 ? rgb('#ffb020') : wCol(p.w, 6)); } TRK.set(L, K); TRK.userData = { n: L.length, st, dt: 0.5 }; } if (S.mode === 'ld' && LDG) { const P = LDG.P, st = Math.max(1, Math.ceil(P.length / 690)), L = [], K = []; for (let i = 0; i < P.length; i += st) { const p = P[i]; L.push([p.x, p.y + 1.2, 0]); K.push(rgb(!p.gr && Math.abs(p.ias - 65) > 4 && !p.ga ? C.red : p.ga ? '#42e283' : '#ffffff')); } TRK.set(L, K); TRK.userData = { n: L.length, st, dt: 0.1 }; GSL.set([[LDG.th + LDG.dir * 290, 1.2, 0], [LDG.th - LDG.dir * 1900, 2190 * Math.tan(3 * DEG), 0]]); } }
const GLX0 = -62000, GLZ0 = 16000, glCx = () => GLX0 + GW.MC * S.t;
const crestNow = () => S.mode === 'mg' ? GW.crestX(S.t) : S.mode === 'ld' ? ld().cx(S.t) : S.mode === 'gl' ? glCx() : -1e6;
let lightK = '', cutS = 0;
function weather() {
  const m = S.mode, s = sierra(), map = m === 'or', gulf = !s && !map; if (SIERRA.visible !== s) { SIERRA.visible = s; } GULF.visible = gulf; MAPG.visible = map; if (s) needLand(SIERRA); if (gulf) needLand(GULF); if (map) needLand(MAPG);
  let nt = 0, dawn = 0; if (s) SUN.set(-0.66, 0.50, 0.56).normalize(); else if (map) { const h = S.t; SUN.set(-0.3, 0.8, 0.4).normalize(); nt = smooth(h, 18, 19.4) * (1 - smooth(h, 29.6, 31)) * 0.86; } else if (m === 'os') SUN.set(-0.5, 0.62, 0.6).normalize(); else { const el = m === 'mg' ? lerp(9, 21, S.t / GW.MGT) : m === 'gl' ? 10 : 14; SUN.set(-0.60 * Math.cos(el * DEG), Math.sin(el * DEG), -0.80 * Math.cos(el * DEG)); dawn = clamp(1.15 - (el - 7) / 17, 0, 1); }
  U.uSun.value.copy(SUN); U.uNight.value = nt; U.uDawn.value = dawn; U.uSpace.value = map ? 1 : 0;
  const mg = m === 'mg' || m === 'ld' || m === 'gl', cx = crestNow(), str = mg && S.mwet ? smooth(m === 'mg' ? S.inv : 630, 120, 560) : 0; VU.uKind.value = s ? 1 : str > 0.03 ? 2 : 0; VU.uMg.value.set(cx, str, -(m === 'ld' ? 5 + S.t * 0.01 : S.t) * 0.0075, 0); MGU.value.copy(VU.uMg.value); VU.uFl.value = vT * 26; VU.uCut.value = m === 'mg' && S.view === 'cut' || s && S.view === 'side' ? 1 : 0; CUTL.value.x = s && S.view === 'side' ? 1 : 0; CURT.visible = CUTL.value.x > 0.5;
  keyL.color.setRGB(1, lerp(0.92, 0.62, dawn), lerp(0.80, 0.36, dawn)); keyL.intensity = 2.5 * (1 - 0.35 * dawn); hemiL.intensity = 0.62; shadeP.material.opacity = 0.42; if (PIPE) PIPE.CU.uExp.value = map ? lerp(1.25, 2.6, nt) : gulf && m !== 'os' ? 1.12 : 0.98;
  const k = [s, map, Math.round(dawn * 6), Math.round(SUN.y * 8), Math.round(SUN.z * 2)].join(); if (k !== lightK) { lightK = k; makeEnv(); }
}
function aircraft(dt) {
  const m = S.mode, k = { xr: 'da42', ld: 'c172', gl: 'ask', mg: 'c172' }[m]; ACG.visible = !!k && !(m === 'mg' && S.view !== 'gnd'); ACG.scale.setScalar(1); if (!k || !ACG.visible) return; needAC(k); if (S.play) spinA += dt * 26;
  if (m === 'mg') { ACG.position.set(-34, 0, 128); ACG.rotation.set(0, Math.PI * 0.80, 0); if (PROP) PROP.rotation.x = 0.6; }
  if (m === 'xr') { const p = cr().at(S.t), q = cr().at(Math.min(cr().T, S.t + 1)), tr = q.hd - p.hd, sh = S.play && p.tb > 0.2 ? p.tb * 0.05 : 0; ACG.position.set(p.x, p.y, p.z); ACG.rotation.set(clamp(tr * 9, -0.45, 0.45) + sh * Math.sin(vT * 7.1) * 2, -p.hd, clamp((p.vz - p.w) / 80 + 0.03, -0.12, 0.16) + sh * Math.sin(vT * 5.3), 'YZX'); if (DA) DA.spin(spinA); }
  if (m === 'ld') { const p = ld().at(S.t), d = LDG.dir, gu = GW.front(p.xi); ACG.position.set(p.x, p.y, 0); ACG.rotation.set(p.gr ? 0 : gu * 0.09 * Math.sin(S.t * 2.3) * Math.sin(S.t * 0.9), d > 0 ? 0 : Math.PI, p.gr ? 0 : clamp(p.vz / 33 + 0.05 + (65 - p.ias) * 0.004, -0.12, 0.2), 'YZX'); if (PROP) PROP.rotation.x = spinA * 0.8; }
  if (m === 'gl') { const g = gl(), p = g.at(S.t), z = GLZ0 - p.d; ACG.position.set(glCx() + g.xi + wigM(z), p.y, z); ACG.rotation.set(0.02 * Math.sin(S.t * 0.3), Math.PI / 2 - g.crab, clamp(p.vz / GW.GV, -0.15, 0.12), 'YZX'); }
}
function runAll(dt, now) {
  if (S.play || !timed()) vT += dt; const m = S.mode; U.uT.value = vT; weather(); if (sierra()) setWave(); aircraft(dt);
  const mw = m === 'mw', line = mw && S.view !== 'gnd' || m === 'xr' && S.view === 'side'; waveLines(mw && line, vT * 60); WALL.visible = line && (m === 'xr' || S.show !== 'none'); wallM.uniforms.uK.value = S.show === 'lift' || m === 'xr' ? 1 : 0; wallM.uniforms.uTb.value = 1; LAD.forEach(q => { q.l.visible = line && S.show !== 'none'; }); rotorDraw(line && (m === 'xr' || S.show !== 'none'), vT);
  showArr(WINDA, mw && line); if (mw && line) { const a = S.ang * DEG, L = 2500 + S.kt * 130; arrow(WINDA, [-5000, 12300, 0], [-5000 + L * Math.cos(a), 12300, -L * Math.sin(a)], 1300); }
  parcelDraw(m === 'os'); gloryLines(m === 'mg' && S.view === 'cut', crestNow()); mapDraw(m === 'or');
  const fl = m === 'xr' || m === 'ld'; TRK.visible = fl; GSL.visible = m === 'ld'; if (fl) { const D = TRK.userData; TRK.upto(Math.min(D.n - 1, S.t / D.dt / D.st)); } const far = m === 'xr' && S.view !== 'chase' || m === 'gl' && S.view === 'air'; ACD.visible = far; if (far) ACD.set([ACG.position.toArray()], [rgb('#d6246e')]);
  // Auf- oder Abwind am Flugzeug
  const ch = (m === 'xr' && S.view === 'chase') || m === 'gl' && S.view === 'chase', w = m === 'xr' ? cr().at(S.t).w : m === 'gl' ? gl().at(S.t).w : 0, on = ch && Math.abs(w) > 0.35; showArr(WA, on); if (on) { const c = w > 0 ? C.green : C.red, p = ACG.position, u = m === 'gl' ? 1.9 : 0.9, R = m === 'gl' ? V(3, 0, 7) : V(0, 0, 9), a = ACG.rotation.y, ox = R.x * Math.cos(a) + R.z * Math.sin(a), oz = -R.x * Math.sin(a) + R.z * Math.cos(a), s = w > 0 ? 1 : -1; WA.forEach(l => l.material.uniforms.uC.value.set(c)); arrow(WA, [p.x + ox, p.y - s * 2, p.z + oz], [p.x + ox, p.y - s * 2 + clamp(w * u, -9, 9) + s * 1.5, p.z + oz], 1.4); }
  // Böe am Platz
  const g = m === 'mg' && S.view === 'gnd', st = g ? GW.station(S.t) : null; showArr(GWND, !!g && st.kt > 7); if (g && st.kt > 7) arrow(GWND, [-70, 3.4, 78], [-70 + st.kt * 0.42, 3.4, 78], 2.2); showArr(GPS, false);
  if (GULF.visible) { const q = m === 'mg' ? (S.inv < 60 ? { dir: 160, kt: 2 } : GW.station(S.t)) : m === 'ld' ? (() => { const a = GW.glory(0 - crestNow(), 10); return { dir: a.u > 2 ? 42 : 160, kt: Math.max(1.5, a.u * KT) }; })() : { dir: 160, kt: 2 }; sockW(q.dir, q.kt, now / 1000); }
}
// Windsack in den Achsen des Platzes: +x zeigt nach 222°
const sockW = (dir, kt, t) => sock(dir - 222 + 90, kt, t);
