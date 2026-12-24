// Studien als Menschen: jede Gruppe sitzt in Reihen, Scheibe und Tüte zeigen, wer krank wurde. Dazu Umschalten der Szenen und Licht.
const CRG = group(scene), CSET = {
  ear: { t: 'Twenty-eight hours in a storm', g: [['No balance organ', '10 people, 0 sick', 10, 0, 0], ['Healthy', '20 people, 20 sick, 15 vomited', 20, 15, 5]], w: 5 },
  hab: { t: 'Two hours of motion a day', g: [['Day 1', '11 of 14 vomited', 14, 11, 0], ['Day 5', '1 of 9', 9, 1, 0], ['One week later', '4 of 9', 9, 4, 0]], w: 3 },
  sim: { t: 'Symptoms after the simulator', g: [['Instructors', '60 %', 25, 0, 15], ['Students', '12 %', 25, 0, 3]], w: 5 },
};
const FLOORC = mesh(new T.CircleGeometry(14, 96), mStd('#1b2838', { roughness: 0.42, metalness: 0.2 }), CRG, [0, -0.13, 0], [-Math.PI / 2, 0, 0]); FLOORC.receiveShadow = true;
for (const k in CSET) { const s = CSET[k], g = s.grp = group(CRG), GAP = 1.25, DX = 1.15, DZ = 0.74; let z = 0; s.lab = []; const L = [], st = []; const tot = s.g.length * (s.w * DZ) + (s.g.length - 1) * GAP; z = -tot / 2 + DZ / 2;
  for (const [n, sm, N, vom, ill] of s.g) { const rows = Math.ceil(N / s.w), r = rng(N + vom), idx = Array.from({ length: N }, (_, i) => i).sort((a, b) => ((a * 7 + 3) % N) - ((b * 7 + 3) % N)); const S0 = Array(N).fill(0); idx.slice(0, vom).forEach(i => { S0[i] = 4; }); idx.slice(vom, vom + ill).forEach(i => { S0[i] = 3; });
    for (let i = 0; i < N; i++) { const c = i % s.w, q = Math.floor(i / s.w); L.push({ x: 1.6 - q * DX, y: 0.5, z: -z - c * DZ }); st.push(S0[i]); } { const w = s.w * DZ + 0.5, d = rows * DX + 0.55, m = V(1.6 - (rows - 1) * DX / 2 + 0.12, -0.06, -z - (s.w - 1) * DZ / 2), c = STC[vom / N > 0.5 || ill / N > 0.5 ? 4 : vom + ill ? 2 : 0]; const p = mesh(roundBox(d, 0.12, w, 0.05), mStd('#33475f', { roughness: 0.6 }), g, m.toArray()); p.receiveShadow = p.castShadow = true; const e = mStd('#ffffff', { roughness: 0.5 }); e.color.copy(c); e.emissive.copy(c); e.emissiveIntensity = 1.1; mesh(roundBox(0.02, 0.03, w - 0.16, 0.008), e, g, [m.x + d / 2 + 0.006, 0.0, m.z]); }
    s.lab.push([n, sm, V(1.6 - (Math.ceil(N / s.w) - 1) * DX, 1.72, -z - (s.w - 1) * DZ / 2)]); z += s.w * DZ + GAP; }
  const seat = new T.InstancedMesh(roundBox(0.46, 0.1, 0.5, 0.04), mStd('#35506f', { roughness: 0.85 }), L.length), leg = new T.InstancedMesh(new T.CylinderGeometry(0.04, 0.05, 0.4, 14), mStd('#2b323b', { metalness: 0.4 }), L.length), o = new T.Object3D(); L.forEach((q, i) => { o.position.set(q.x + 0.03, 0.43, q.z); o.updateMatrix(); seat.setMatrixAt(i, o.matrix); o.position.y = 0.2; o.updateMatrix(); leg.setMatrixAt(i, o.matrix); }); for (const m of [seat, leg]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m); }
  const c = crowd(L, g, 0.95, 0.5); c.show(st); s.c = c; }

/* ---------- Szene wählen ---------- */
let NOWH = null, NOWF = null; const inH = () => S.mode === 'head', inCb = () => S.mode === 'cab', inS = () => S.mode === 'sim', inF = () => S.mode === 'fly', inG = () => S.mode === 'crowd';
function runAll(dt) {
  U.uT.value = S.wall % 4000; HEADG.visible = inH(); ACF.visible = inCb() || inS(); FLYG.visible = inF(); CRG.visible = inG(); REST.visible = false; TAPE.visible = inH() && !S.quiz; U.uStu.value = inH() || inG() || inS() ? 1 : 0; VU.uCl.value.w = U.uStu.value ? 0 : 1;
  if (inH()) NOWH = runHead(dt); if (inCb() || inS()) { runCab(); VU.uClO.value.set(S.wall * 60, 0); } if (inF()) NOWF = runFly(dt); if (inG()) for (const k in CSET) CSET[k].grp.visible = k === S.set;
  const c = inH() ? V(0, 1.2, 0) : inG() ? V(0, 0.5, 0) : inF() ? V(0, 0, 0) : inS() ? P(2.6, 4.3, 0) : farView(S.view) ? P(20, 3, 0) : P(({ rear: 32, wing: 20, front: 8 })[S.view] || 30, 4.2, 0.5), w = inH() ? 1.6 : inG() ? 9 : inF() ? 7 : inCb() && farView(S.view) ? 24 : 5, sc = keyL.shadow.camera; if (sc.right !== w) { sc.left = sc.bottom = -w; sc.right = sc.top = w; sc.updateProjectionMatrix(); } keyL.position.copy(c).add(V(-6, 14, -16)); keyL.target.position.copy(c);
}
function lightMode() { const n = S.night ? 1 : 0; U.uNight.value = n; const stu = inH() || inG() || inS(); hemiL.intensity = n ? (stu ? 0.55 : 0.3) : 0.62; keyL.intensity = n ? (stu ? 0.75 : 0.35) : 1.05; keyL.color.set(n && !stu ? 0xaac2ff : 0xfff1dc); if (PIPE) PIPE.CU.uExp.value = n ? 1.05 : 0.95; if (inF()) VU.uCl.value.set(350, 1500, 0.42, 1); else VU.uCl.value.set(-2600, -1300, 0.6, 1); makeEnv(); }
