// Turboprop mit freier Turbine (Bauart PT6A, Umkehrstrom): Triebwerksgondel am Flügel, aufgeschnitten. Luft tritt hinten ein,
// strömt nach vorn durch Verdichter, Brennkammer (umgekehrte Strömung), Verdichterturbine und Nutzturbine und verlässt das Triebwerk
// vorn durch die Auspuffstutzen. Die Nutzturbine treibt über das Untersetzungsgetriebe den Vierblattpropeller. Masse in Metern.
const GT = group(scene);
const TPR = { R: 1.2 };
const TPB = {
  B: 4, R: TPR.R, rs: [0.12, 0.2, 0.32, 0.46, 0.62, 0.78, 0.92, 1.06, 1.15, 1.19, 1.2],
  chord: (r, i) => i >= 9 ? [0.12, 0.06][i - 9] : 0.13 + 0.09 * Math.sin(clamp((r - 0.12) / 0.6, 0, 1) * Math.PI / 2) - 0.08 * Math.pow(clamp((r - 0.7) / 0.5, 0, 1), 1.5),
  th: r => lerp(0.26, 0.06, Math.pow(clamp((r - 0.12) / 1.08, 0, 1), 0.6)),
  beta: r => (Math.atan(2.6 / (TAU * r)) - Math.atan(2.6 / (TAU * 0.75 * 1.2))) / DEG, m: 0.03,
  tip: M.tipY, tipFrom: 8, mat: M.paint,
};
const PROPT = makeProp(TPB); GT.add(PROPT.spin);
PROPT.spin.add(spinner(0.5, 0.19, M.chrome));
// Blattfüsse (Schaft mit Gegengewicht) im aufgeschnittenen Spinner sichtbar
PROPT.pitch.forEach(p => { p.add(new T.Mesh(new T.CylinderGeometry(0.045, 0.05, 0.14, 24), M.steel)).position.y = 0.1; const cw = new T.Mesh(new T.BoxGeometry(0.04, 0.035, 0.09), M.dark); cw.position.set(-0.06, 0.13, 0); p.add(cw); });

/* ---------- Gondel und Flügel ---------- */
const NAC = group(GT);
const nacM = cutM(mStd('#eef1f5', { roughness: 0.35, metalness: 0.15 }), '#9aa3ad');
const nprof = [[0.0, 0.02], [0.2, 0.0], [0.27, -0.12], [0.31, -0.35], [0.34, -0.8], [0.35, -1.4], [0.33, -1.9], [0.27, -2.4], [0.16, -2.85], [0.05, -3.1], [0.0, -3.12]];
NAC.add(new T.Mesh(C1.revolve(nprof.concat(nprof.slice().reverse().map(([r, x]) => [Math.max(0, r - 0.012), x])), { axis: 'x', seg: 64, crease: 40 }), nacM));
// Lufteinlass unter dem Spinner
const scoop = new T.Mesh(C1.revolve([[0.0, -0.3], [0.1, -0.3], [0.12, -0.6], [0.12, -1.4], [0.0, -1.45]], { axis: 'x', seg: 32 }), nacM); scoop.position.set(0, -0.31, 0); scoop.scale.set(1, 0.6, 1.4); NAC.add(scoop);
// Flügel (Profil NACA 23018), Vorderkante hinter dem Triebwerk
const WING = group(GT, [-1.75, 0.1, 0]);
{
  const f = { m: 0.02, p: 0.3, t: 0.17 }, ring = z => { const c = 2.1 - Math.abs(z) * 0.08, out = []; for (let k = 0; k <= 16; k++) { const x = (1 + Math.cos(k / 16 * Math.PI)) / 2; out.push(V(-x * c, C1.foilY(f, x, true) * c, z)); } for (let k = 1; k < 16; k++) { const x = (1 - Math.cos(k / 16 * Math.PI)) / 2; out.push(V(-x * c, C1.foilY(f, x, false) * c, z)); } return out; };
  WING.add(new T.Mesh(C1.loft([-1.2, -0.2, 0.2, 1.6, 3.4].map(ring), { capA: true, capB: true, solid: true }), cutM(mStd('#e9edf2', { roughness: 0.4, metalness: 0.2 }), '#9aa3ad')));
}

/* ---------- Triebwerk innen (nur die Hälfte z < 0, Schnitt bei z = 0) ---------- */
const ENGT = group(GT);
const xr = (prof, mat, seg) => new T.Mesh(C1.revolve(prof, { axis: 'x', seg: seg || 48, crease: 45 }), mat);
const em = { case: cutM(mStd('#8e98a4', { metalness: 0.85, roughness: 0.35 })), hot: cutM(mStd('#b8673a', { metalness: 0.8, roughness: 0.4 }), '#8a3b22'), gear: cutM(M.brass), comb: cutM(mStd('#c9b7a0', { metalness: 0.6, roughness: 0.5 })), screen: cutM(mStd('#5d6772', { metalness: 0.7, roughness: 0.5, wireframe: false })), shaft: cutM(M.steel), blue: cutM(mStd('#7aa6d6', { metalness: 0.8, roughness: 0.3 })) };
// Untersetzungsgetriebe (zweistufiges Planetengetriebe)
ENGT.add(xr(shell([[0.06, -0.05], [0.16, -0.08], [0.2, -0.2], [0.2, -0.4], [0.13, -0.45]], 0.012), em.case));
const RGB = group(ENGT, [-0.25, 0, 0]);
[[0.13, 0.06, 0.05], [0.13, 0.06, -0.08]].forEach(([R, r, x]) => { for (let k = 0; k < 3; k++) { const a = k / 3 * TAU, g = new T.Mesh(new T.CylinderGeometry(r * 0.8, r * 0.8, 0.04, 20), em.gear); g.rotation.z = Math.PI / 2; g.position.set(x, Math.cos(a) * R * 0.6, Math.sin(a) * R * 0.6); RGB.add(g); } });
// Propellerwelle
ENGT.add(xr([[0.0, 0.1], [0.045, 0.1], [0.045, -0.45], [0.0, -0.45]], em.shaft));
// Auspuffgehäuse mit Stutzen links und rechts
ENGT.add(xr(shell([[0.13, -0.45], [0.26, -0.5], [0.27, -0.7], [0.2, -0.75]], 0.01), em.hot));
[1, -1].forEach(s => { const st = new T.Mesh(new T.CylinderGeometry(0.09, 0.11, 0.28, 24, 1, true), cutM(mStd('#6e4b33', { metalness: 0.8, roughness: 0.45 }))); st.position.set(-0.6, 0.02, s * 0.33); st.rotation.x = s * Math.PI / 2 - s * 0.35; st.rotation.z = -0.35; ENGT.add(st); });
// Nutzturbine und Verdichterturbine (Scheiben mit Schaufeln)
function bladedDisc(x, r0, r1, n, mat, tw) { const g = group(ENGT, [x, 0, 0]); g.add(xr([[0, -0.015], [r0, -0.015], [r0, 0.015], [0, 0.015]], mat, 40)); for (let k = 0; k < n; k++) { const a = (k + 0.5) / n * TAU; if (Math.sin(a) > 0.05) continue; const b = new T.Mesh(new T.BoxGeometry(0.03, r1 - r0, 0.008), mat); b.position.set(0, Math.cos(a) * (r0 + r1) / 2, Math.sin(a) * (r0 + r1) / 2); b.rotation.x = -a; b.rotation.y = tw || 0.5; g.add(b); } return g; }
const PT = bladedDisc(-0.82, 0.08, 0.16, 36, em.hot, 0.6), CT = bladedDisc(-0.92, 0.07, 0.14, 36, em.hot, -0.6);
// Brennkammer (ringförmig, umgekehrte Strömung) um die Turbinen
ENGT.add(xr(shell([[0.18, -0.85], [0.235, -0.85], [0.245, -1.15], [0.2, -1.2], [0.17, -1.15]], 0.008), em.comb));
ENGT.add(xr(shell([[0.25, -0.78], [0.29, -0.8], [0.29, -1.25], [0.25, -1.28]], 0.01), em.case));
// Verdichter: drei Axialstufen und ein Radialverdichter
const COMP = group(ENGT);
const IMP = xr([[0.03, -1.22], [0.06, -1.22], [0.19, -1.27], [0.19, -1.3], [0.08, -1.42], [0.03, -1.42]], em.blue); COMP.add(IMP);
const AX = [-1.48, -1.56, -1.64].map(x => { const d = bladedDisc(x, 0.06, 0.15, 24, em.blue, 0.7); COMP.add(d); return d; });
ENGT.add(xr(shell([[0.2, -1.42], [0.2, -1.7]], 0.01), em.case));
// Gaserzeugerwelle
ENGT.add(xr([[0.0, -0.9], [0.025, -0.9], [0.025, -1.75], [0.0, -1.75]], em.shaft));
// Lufteinlass mit Sieb hinten, Hilfsgerätegetriebe
ENGT.add(xr(shell([[0.28, -1.74], [0.28, -1.98]], 0.01), em.screen));
ENGT.add(xr([[0.0, -2.0], [0.2, -2.0], [0.22, -2.15], [0.16, -2.35], [0.0, -2.35]], em.case));
// Propellerregler oben auf dem Getriebe
const TGOV = new T.Mesh(new T.CylinderGeometry(0.05, 0.06, 0.12, 24), cutM(M.alu)); TGOV.position.set(-0.22, 0.24, 0.04); ENGT.add(TGOV);

/* ---------- Gasweg mit Punkten ---------- */
const GASPATH = new T.CatmullRomCurve3([V(-0.25, -0.38, 0.1), V(-0.8, -0.36, 0.1), V(-1.5, -0.3, 0.1), V(-1.85, -0.25, 0.12), V(-1.9, -0.12, 0.17), V(-1.66, -0.1, 0.1), V(-1.4, -0.12, 0.1), V(-1.28, -0.18, 0.08), V(-1.22, -0.22, 0.08), V(-0.86, -0.26, 0.08), V(-0.83, -0.2, 0.08), V(-1.1, -0.19, 0.07), V(-1.17, -0.15, 0.06), V(-1.0, -0.12, 0.06), V(-0.85, -0.12, 0.06), V(-0.7, -0.16, 0.06), V(-0.62, -0.24, 0.16), V(-0.62, -0.1, 0.42)], false, 'catmullrom', 0.3);
const GASD = []; const gasM = [0, 1, 2, 3].map(i => new T.MeshBasicMaterial({ color: lin(['#7fc4ff', '#ffd166', '#ff5a3c', '#a7a9ad'][i]) }));
for (let i = 0; i < 90; i++) { const d = new T.Mesh(new T.SphereGeometry(0.014, 8, 6), gasM[0]); d.userData.u = i / 90; GT.add(d); GASD.push(d); }
// Luft durch die Propellerscheibe: Punkte auf Stromlinien (8 Richtungen, 3 Radien)
const DISC_D = []; const airM = new T.MeshBasicMaterial({ color: lin('#8cc4ff'), transparent: true, opacity: 0.8 });
for (let a = 0; a < 8; a++) for (const r of [0.45, 0.8, 1.1]) for (let k = 0; k < 7; k++) { const d = new T.Mesh(new T.SphereGeometry(0.013, 8, 6), airM); d.userData = { a: a / 8 * TAU + r, r, u: k / 7 }; GT.add(d); DISC_D.push(d); }
const THR_A = arrow(C.thrust, 0.03); GT.add(THR_A);

/* ---------- Lauf ---------- */
let TR = null, tpLast = null, tpAng = 0, ngAng = 0;
function tpRecompute() { TR = tpRun(S.tp); }
function tpAt(t) { const R = TR.R, k = clamp(t / 0.05, 0, R.length - 1), i = Math.floor(k), u = k - i, a = R[i], b = R[Math.min(i + 1, R.length - 1)]; const o = {}; for (const n in a) o[n] = typeof a[n] === 'number' ? lerp(a[n], b[n], u) : a[n]; return o; }
function tpPlace(dt) {
  if (!TR) tpRecompute();
  const r = tpAt(S.t); tpLast = r;
  PROPT.setPitch(r.b);
  if (S.play) { tpAng += dt * TAU * 0.5 * r.np; ngAng += dt * TAU * 1.2 * r.ng; }
  PROPT.spin.rotation.x = tpAng; RGB.rotation.x = tpAng * 3; PT.rotation.x = tpAng * 6; CT.rotation.x = ngAng; COMP.rotation.x = ngAng;
  // Gasweg: Farbe nach Abschnitt; Geschwindigkeit mit der Gaserzeuger-Drehzahl
  const run = r.ng > 0.3;
  for (const d of GASD) {
    if (S.play && run) d.userData.u = (d.userData.u + dt * 0.12 * r.ng) % 1;
    const u = d.userData.u; d.position.copy(GASPATH.getPointAt(u)); d.visible = S.flow && run && S.mode === 'tp';
    d.material = gasM[u < 0.34 ? 0 : u < 0.47 ? 1 : u < 0.8 ? 2 : 3];
  }
  // Luft durch die Propellerscheibe: nach hinten bei Schub, nach vorn in der Umkehr, keine in Segelstellung
  const th = r.thrust, sp = Math.abs(th) > 0.03 ? th : 0;
  for (const d of DISC_D) {
    if (S.play) d.userData.u = (d.userData.u + dt * 0.45 * Math.abs(sp)) % 1;
    // Stromlinie von 1,8 m vor bis 2,6 m hinter der Scheibe (bei Umkehr umgekehrt); hinter der Scheibe zieht sie sich zusammen
    const u = d.userData.u, x = sp >= 0 ? 1.3 - u * 3.9 : -2.6 + u * 3.9, behind = sp >= 0 ? x < 0 : x > 0.3, k = behind ? 0.82 + 0.18 * Math.exp(-Math.abs(x) * 1.5) : 1, sw = (sp >= 0 ? -x : x) * 0.25 * (sp >= 0 ? 1 : -1);
    const a = d.userData.a + (behind ? sw : 0);
    d.position.set(x, Math.cos(a) * d.userData.r * k, Math.sin(a) * d.userData.r * k);
    d.visible = S.flow && sp !== 0 && S.mode === 'tp';
  }
  airM.opacity = 0.35 + 0.5 * Math.min(1, Math.abs(sp));
  THR_A.visible = Math.abs(th) > 0.03 && S.mode === 'tp';
  if (THR_A.visible) { THR_A.set(V(th > 0 ? 0.55 : 0.0, 0, 0), V(th > 0 ? 1 : -1, 0, 0), 0.22 + Math.abs(th) * 0.75); THR_A.userData.mat.color.copy(lin(th > 0 ? C.thrust : '#e0364b')); THR_A.userData.mat.emissive.copy(THR_A.userData.mat.color); }
  dirty = true;
}
/* ---------- Beschriftungen ---------- */
const isT = () => S.mode === 'tp';
const gtW = v => () => GT.localToWorld(v.clone());
label('Reduction gearbox', '', '#c99a3c', gtW(V(-0.3, 0.2, 0.01)), isT, 4);
label('Power turbine', 'drives the propeller', '#b8673a', gtW(V(-0.82, 0.16, 0.01)), isT, 2);
label('Compressor turbine', 'drives the compressor', '#b8673a', gtW(V(-0.95, -0.02, 0.01)), () => isT() && S.view !== 'all', 4);
label('Combustion chamber', '', '#ff5a3c', gtW(V(-1.0, 0.25, 0.01)), isT, 5);
label('Compressor', '', '#7aa6d6', gtW(V(-1.55, 0.16, 0.01)), isT, 3);
label('Air inlet', '', '#7fc4ff', gtW(V(-1.86, -0.27, 0.06)), isT, 6);
label('Exhaust', '', '#a7a9ad', gtW(V(-0.6, 0.02, 0.42)), () => isT() && S.view !== 'prop', 6);
label('Propeller governor', '', '#9da6b0', gtW(V(-0.22, 0.31, 0.04)), () => isT() && S.view !== 'all', 6);
addCaps(GT);
