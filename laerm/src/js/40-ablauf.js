// Abläufe: Flüge rechnen (mit Zwischenspeicher), Lärmteppich in die Textur legen, Zeichen bauen, Flugzeuge an die Stelle zur Zeit S.t.
const RUNS = { a: null, b: null, T: 1 };
const JOB = new Map();   // gerechnete Flüge und Netze
const REG = { dep: { x0: -3000, z0: -4500, dx: 120, dz: 120, nx: 248, nz: 100 }, arr: { x0: -49500, z0: -3600, dx: 160, dz: 120, nx: 325, nz: 60 } };
function job(mode, p) {
  const key = mode + JSON.stringify(p); let j = JOB.get(key);
  if (!j) { const R = mode === 'dep' ? NA.departure(p) : NA.approach(p); j = { R, mode, G: null, peak: {}, sel: {} };
    for (const k of VK(mode)) { const v = NA.VIL[k]; j.peak[k] = NA.peakAt(R.tr, v.x, v.z).L; j.sel[k] = NA.selAt(R.tr, v.x, v.z); }
    j.under = []; const [x0, x1, n] = mode === 'dep' ? [0, 26000, 130] : [-26 * NM, 0, 130]; for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n); j.under.push([x, NA.peakAt(R.tr, x, 0).L]); }
    if (JOB.size > 14) JOB.delete(JOB.keys().next().value); JOB.set(key, j); }
  return j;
}
const gridOf = j => j.G || (j.G = NA.grid(j.R, REG[j.mode]));
const depP = kind => { const p = { kind, thr: S.thr, route: S.route, m: S.m }; if (kind === 'own') { p.cut = S.cut; p.acc = S.acc; } return p; };
const arrP = prof => ({ prof, cfg: S.cfg });
const isB = () => S.mode === 'dep' ? S.proc === '2' : S.prof === 'step';
const isBoth = () => (S.mode === 'dep' ? S.proc : S.prof) === 'both';
const nameOf = k => S.mode === 'dep' ? (k === 'b' ? 'NADP 2' : S.proc === 'own' ? 'Your own' : 'NADP 1') : (k === 'b' ? 'Stepped' : 'CDO');
// main: das Flugzeug, dem die Kameras folgen
const mainK = () => RUNS.a ? 'a' : 'b';
function recompute() {
  const m = S.mode, bo = isBoth();
  if (m === 'dep') { RUNS.a = isB() ? null : job(m, depP(S.proc === 'own' ? 'own' : '1')); RUNS.b = isB() || bo ? job(m, depP('2')) : null; }
  else { RUNS.a = isB() ? null : job(m, arrP('cdo')); RUNS.b = isB() || bo ? job(m, arrP('step')) : null; }
  if (!bo) S.map = isB() ? 'b' : 'a';
  RUNS.T = Math.max(RUNS.a ? RUNS.a.R.T : 0, RUNS.b ? RUNS.b.R.T : 0); S.t = clamp(S.t, 0, RUNS.T);
  setNoise(); LAY.forEach(L => buildPath(L, RUNS[L.k] && RUNS[L.k].R)); buildMarks(); changed();
}
let noiseTex = null, noiseKey = '';
function setNoise() {
  const r = REG[S.mode], a = RUNS.a || RUNS.b, b = RUNS.b || RUNS.a, key = [...JOB.entries()].filter(e => e[1] === a || e[1] === b).map(e => e[0]).join('|') + (RUNS.a ? 1 : 0) + (RUNS.b ? 1 : 0);
  if (key === noiseKey) return; noiseKey = key;
  const A = gridOf(a), B = gridOf(b), n = r.nx * r.nz, D = new Uint16Array(n * 4), h = T.DataUtils.toHalfFloat;
  for (let i = 0; i < n; i++) { D[i * 4] = h(Math.max(20, A.L[i])); D[i * 4 + 1] = h(A.T[i]); D[i * 4 + 2] = h(Math.max(20, B.L[i])); D[i * 4 + 3] = h(B.T[i]); }
  if (noiseTex) noiseTex.dispose();
  noiseTex = new T.DataTexture(D, r.nx, r.nz, T.RGBAFormat, T.HalfFloatType); noiseTex.magFilter = noiseTex.minFilter = T.LinearFilter; noiseTex.needsUpdate = true;
  terrU.tNoise.value = noiseTex; terrU.uNR.value.set(r.x0, r.z0, 1 / (r.nx * r.dx), 1 / (r.nz * r.dz));
}
function buildMarks() {
  for (const m of MARKS) m.on = false;
  const L = []; let i = 0; const bo = isBoth(), want = S.mode === 'dep' ? (bo ? ['cut', 'clean'] : ['cut', 'acc', 'clean', 'end']) : (bo ? ['level', 'tod'] : ['tod', 'level', 'gs', 'gear', 'full']);
  for (const k of ['a', 'b']) { const j = RUNS[k]; if (!j) continue; for (const e of j.R.E) { if (!want.includes(e.k) || i >= MARKS.length) continue; const m = MARKS[i++];
    // NADP 1: Beschleunigen und Ende fallen in 3,000 ft zusammen
    if (e.k === 'end' && j.R.E.some(q => q.k === 'acc' && Math.abs(q.t - e.t) < 2)) continue;
    m.on = true; m.t = e.t; m.p.set(e.x, e.h + 60, e.z);
    setLabel(m.o, `${bo ? nameOf(k) + ': ' : ''}${e.b}${S.mode === 'dep' || e.k === 'gear' ? `<br><small>${ft(e.h)}</small>` : ''}`, undefined, 'lbl v ' + (k === 'a' ? 'pk' : ''));
    L.push({ p: [V(e.x, 0, e.z), V(e.x, e.h + 60, e.z)], c: C[k], a: 0.9 }); } }
  tubeGeo(L, markL.geometry); markL.visible = L.length > 0;
}

/* ---------- Flugzeuge an die Stelle ---------- */
const cur = { a: null, b: null }, twin = new T.Group(); twin.rotation.order = 'YZX'; scene.add(twin);
if (JET.down) twin.add(JET.down); if (JET.up) { JET.up.visible = false; twin.add(JET.up); }
function pose(g, s) {
  const y = s.h * HX.v; g.position.set(s.x, y, s.z);
  const d = camera.position.distanceTo(g.position), px = S.view === 'vill' ? 26 : phone() ? 40 : 54;
  const k = Math.max(1, px * PX.k * d / 44.5); g.scale.setScalar(k);
  g.rotation.set((s.bank || 0) * DEG, -s.yaw, s.th * DEG); return k;
}
function placeCraft() {
  const mk = mainK();
  for (const k of ['a', 'b']) cur[k] = RUNS[k] ? NA.at(RUNS[k].R.tr, S.t) : null;
  const s = cur[mk], o = isBoth() ? cur.b : null;
  pose(craft, s); setCfg(s.gear, s.conf, s.phase === 'gnd' && S.mode === 'arr' ? 1 : 0);
  twin.visible = !!o; if (o) { pose(twin, o); const dn = o.gear > 0.4; if (JET.up) { JET.up.visible = !dn; JET.down.visible = dn; } }
  [s, o].forEach((q, i) => { const b = blobs[i]; b.visible = !!q && q.h < 250; if (b.visible) { b.position.set(q.x + 5, 0.4, q.z); b.material.opacity = 0.85 * (1 - q.h / 250); } });
  // Schatten: beim Flugzeug, in der Dorfansicht über dem ganzen Dorf
  const vv = S.view === 'vill' ? MIC[S.mic] : null, sc = sunL.shadow.camera, sr = vv ? 330 : 40;
  if (sc.right !== sr) { sc.left = sc.bottom = -sr; sc.right = sc.top = sr; sc.updateProjectionMatrix(); sunL.shadow.normalBias = vv ? 0.3 : 0.04; }
  for (const k in VSH) VSH[k].visible = !!vv && S.mic === k;
  if (vv) sunL.target.position.set(vv.v.x, vv.y, vv.v.z + 90); else sunL.target.position.copy(craft.position);
  sunL.position.copy(SUN).multiplyScalar(400).add(sunL.target.position);
  // Schallwellen gehen vom Flugzeug aus, stärker mit mehr Lärm
  const wv = (u, q) => { if (q && S.t > 1 && !(S.mode === 'arr' && q.phase === 'gnd')) u.set(q.x, q.h, q.z, 0.42); else u.w = 0; };
  wv(terrU.uAC.value, s); wv(terrU.uAC2.value, o);
  OV.scale.y = HX.v; OV.visible = S.view !== 'vill';
  for (const L of LAY) { const r = RUNS[L.k]; L.cu.material.uniforms.uT.value = S.t; if (r) drawDone(L, r.R, S.t);
    const g = L.k === mk ? craft : twin; L.name.get = () => g.position.clone().add(V(0, 16 * g.scale.x, 0)); L.name.show = () => !!r && !(S.cert && S.view === 'cert');
    if (r) setLabel(L.name, `${nameOf(L.k)} <small>${ft(cur[L.k].h)} · ${Math.round(cur[L.k].v)} kt</small>`, undefined, 'lbl ac ' + (L.k === 'a' ? 'own' : 'two')); }
  for (const f of FANS) f.target = 0.4 + 1.4 * smooth(s.T, 15e3, 200e3);
  // Teppich, Säulen, Pegel an den Messstellen
  terrU.uNM.value = { off: 0, a: 1, b: 2, diff: 3 }[S.map]; terrU.uNT.value = S.t;
  terrU.uNA.value = S.view === 'vill' ? 0 : S.view === 'chase' ? 0.5 * smooth(s.h, 60, 900) : 0.8;   // nah am Boden aus, sonst wirkt der Teppich wie rote Erde
  for (const k in MIC) { const m = MIC[k], on = m.v.m === S.mode; m.ring.visible = on && S.view !== 'vill'; m.top = 0; const two = isBoth();
    ['a', 'b'].forEach((q, i) => { const r = RUNS[q], c = m.cols[i]; c.visible = on && !!r; if (!on || !r) return;
      const live = NA.levelAt(cur[q], m.v.x, m.v.z), pk = r.peak[k], pt = peakT(r, k), past = S.t >= pt, L = m.L[q] = { live, peak: past ? pk : live, done: past };
      const hh = colH(L.peak); c.scale.set(two ? 62 : 80, hh, two ? 62 : 80); c.position.x = m.v.x + (two ? (i ? 90 : -90) : 0); c.material.color.set(two ? C[q] : dbC(L.peak)); m.top = Math.max(m.top, hh); });
    if (on) { const f = q => { const L = m.L[q]; return L.peak < 40 ? '–' : `${Math.round(L.peak)}`; };
      setLabel(m.lab, two ? `${m.v.n}<br><small><b class="pa">${f('a')}</b> · <b class="pb">${f('b')}</b> dB(A)</small>` : `${m.v.n}<br><small>${f(mk)} dB(A)</small>`, S.mic === k ? '#0b2350' : '#8c9cab'); } }
  certL.visible = S.cert;
}
function peakT(r, k) { r.pt = r.pt || {}; if (r.pt[k] === undefined) r.pt[k] = NA.peakAt(r.R.tr, NA.VIL[k].x, NA.VIL[k].z).t; return r.pt[k]; }
function spinFans(dt) { for (const f of FANS) { f.w = lerp(f.w, f.target, clamp(dt * 1.5, 0, 1)); f.a += f.w * TAU * dt; f.set(f.a); } }

/* ---------- Ton an der Messstelle (nur wenn eingeschaltet) ---------- */
const SND = { c: null, g: null, f: null };
function soundOn(on) {
  S.sound = on;
  if (on && !SND.c) { try { const c = SND.c = new (window.AudioContext || window.webkitAudioContext)(), n = c.sampleRate * 3, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); let p = 0;
    for (let i = 0; i < n; i++) { p = 0.96 * p + 0.04 * (Math.random() * 2 - 1); d[i] = p * 3 + (Math.random() * 2 - 1) * 0.12; }
    const s = c.createBufferSource(); s.buffer = b; s.loop = true; SND.f = c.createBiquadFilter(); SND.f.type = 'lowpass'; SND.f.frequency.value = 900; SND.g = c.createGain(); SND.g.gain.value = 0; s.connect(SND.f); SND.f.connect(SND.g); SND.g.connect(c.destination); s.start(); } catch (e) { S.sound = false; } }
  if (SND.c) on ? SND.c.resume() : SND.c.suspend();
}
function stepSound() {
  if (!S.sound || !SND.g) return; const m = MIC[S.mic]; if (!m || m.v.m !== S.mode) return;
  const q = S.map === 'b' ? 'b' : mainK(), L = m.L[q] ? m.L[q].live : 0, t = SND.c.currentTime;
  SND.g.gain.setTargetAtTime(S.play ? clamp(Math.pow(10, (L - 78) / 20), 0, 1) * 0.6 : 0, t, 0.12); SND.f.frequency.setTargetAtTime(300 + 25 * Math.max(0, L - 40), t, 0.15);
}
