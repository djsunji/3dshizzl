/* ====================== LEKTIONEN ====================== */
/* Der Turboprop hat keine Reise des Luftteilchens: Der Gasweg kehrt in der Brennkammer um. PARCEL bleibt für den gemeinsamen Ablauf da, wird aber nicht gestartet */
const PG = { s0: -0.7, f0: 0, ex: 2.6, r0b: 0.3, r0c: 0.1, cam: [2.2, 2.8], ball: 0.03, spd: 0.0024, smin: 0.07 };
const JOURNEY = {};
const PCOL = { p: '#4f8dff', T: '#ff7a2a', v: '#22b573', V: '#a46be8' };
const relVol = (p, T) => ((T + 273.15) / p) / (288.15 / 1.01);
function jAt(K, s) {
  if (s <= K[0][0]) return K[0].slice(1);
  for (let i = 1; i < K.length; i++) if (s <= K[i][0]) { const a = K[i - 1], b = K[i], t = (s - a[0]) / (b[0] - a[0]); return [lerp(a[1], b[1], t), lerp(a[2], b[2], t), lerp(a[3], b[3], t)]; }
  return K[K.length - 1].slice(1);
}

const PARCEL = (function () {
  const grp = new T.Group(); grp.visible = false; scene.add(grp);
  const mBall = new T.MeshBasicMaterial({ color: 0xffffff, depthTest: false, depthWrite: false, transparent: true, toneMapped: false });
  const ball = new T.Mesh(new T.SphereGeometry(1, 24, 16), mBall); ball.renderOrder = 12;
  const rim = new T.Mesh(new T.SphereGeometry(1.18, 24, 16), new T.MeshBasicMaterial({ color: 0xffffff, side: T.BackSide, depthTest: false, depthWrite: false, transparent: true, opacity: 0.9, toneMapped: false })); rim.renderOrder = 11;
  const cvs = document.createElement('canvas'); cvs.width = cvs.height = 64;
  const x = cvs.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(0.35, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  const mHalo = new T.SpriteMaterial({ map: new T.CanvasTexture(cvs), depthTest: false, depthWrite: false, transparent: true, blending: T.AdditiveBlending, toneMapped: false });
  const halo = new T.Sprite(mHalo); halo.renderOrder = 10;
  const NT = 120, tp = new Float32Array(NT * 3), tc = new Float32Array(NT * 4), gT = new T.BufferGeometry();
  gT.setAttribute('position', new T.BufferAttribute(tp, 3)); gT.setAttribute('color', new T.BufferAttribute(tc, 4));
  const trail = new T.Line(gT, new T.LineBasicMaterial({ vertexColors: true, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
  trail.frustumCulled = false; trail.renderOrder = 9;
  grp.add(trail, halo, rim, ball);
  const TSTOPS = [[15, 0x4fb0f0], [90, 0x5fd9c4], [300, 0xf2d060], [700, 0xffa030], [1100, 0xff6a20], [1550, 0xff3d1f]].map(q => [q[0], new T.Color(q[1])]);
  const tcol = (Tc, out) => { let k = 0; while (k < TSTOPS.length - 2 && Tc > TSTOPS[k + 1][0]) k++; const a = TSTOPS[k], b = TSTOPS[k + 1]; return out.copy(a[1]).lerp(b[1], clamp((Tc - a[0]) / (b[0] - a[0]), 0, 1)); };
  const col = new T.Color(), hist = [];
  let J = null, mode = null, s = 0, playing = false, stopAt = null, follow = true, stIdx = -1, hudTxt = '', moved = false, histT = 0;
  const hud = $('phud');
  function radius(s) {
    if (mode === 'core') { const ri = FLOW.cIn(s), ro = FLOW.cOut(s); return s > PG.ex ? ro * 0.55 : (ri + ro) / 2; }
    const ri = FLOW.bIn(s), ro = FLOW.bOut(s); return s < PG.s0 + 1 ? PG.r0b : (ri + ro) / 2;
  }
  /* Lage im Bild: auf der Schnittfläche oben (z = 0), die bei einem Längsschnitt von 180° zur Kamera zeigt */
  function pos(s, out) { let r = radius(s); if (mode === 'byp' && s < PG.f0) r = lerp(PG.r0b, (FLOW.bIn(PG.f0) + FLOW.bOut(PG.f0)) / 2, sstep(PG.s0, PG.f0, s)); if (mode === 'core' && s < PG.f0) r = lerp(PG.r0c, (FLOW.cIn(PG.f0) + FLOW.cOut(PG.f0)) / 2, sstep(PG.s0, PG.f0, s)); return out.set(s, r, 0.01); }
  const P = new T.Vector3(), Q = new T.Vector3();
  function stageOf(s) { const st = J.st; for (let i = 0; i < st.length; i++) if (s < st[i][1] - 1e-6) return i; return st.length - 1; }
  function vals() { const v = jAt(J.K, s); return { p: v[0], T: v[1], v: v[2], V: relVol(v[0], v[1]) }; }
  function bar(lbl, txt, frac, c) { return '<div class="pv"><span>' + lbl + '</span><i><u style="width:' + Math.round(clamp(frac, 0, 1) * 100) + '%;--c:' + c + '"></u></i><b>' + txt + '</b></div>'; }
  function syncHud() {
    if (!J) return; const v = vals(), st = J.st[stIdx];
    const t = '<h4>' + esc(st[3]) + '<small>' + J.name + (st[2] ? ' · station ' + st[2] : '') + '</small></h4>' +
      bar('Pressure', fmt(v.p, v.p < 9.95 ? 2 : 1) + ' bar', v.p / J.sc.p, PCOL.p) + bar('Temperature', fmt(Math.round(v.T / 5) * 5, 0) + ' °C', v.T / J.sc.T, PCOL.T) +
      bar('Speed', fmt(Math.round(v.v / 5) * 5, 0) + ' m/s', v.v / J.sc.v, PCOL.v) + bar('Volume', '× ' + fmt(v.V, v.V < 1 ? 2 : 1), v.V / J.sc.V, PCOL.V);
    if (t !== hudTxt) { hudTxt = t; hud.innerHTML = t; }
  }
  function markStage() {
    const i = stageOf(s); if (i === stIdx) return; stIdx = i;
    document.querySelectorAll('#pStages .stg').forEach((el, k) => { el.classList.toggle('on', k === i); });
  }
  function syncCtl() { const b = $('pPlay'); if (b) { b.textContent = playing ? 'Pause' : (s >= J.K[J.K.length - 1][0] - 1e-3 ? 'Play again' : 'Play'); b.classList.toggle('prim', !playing); } }
  /* Kamera: seitlich auf die Schnittfläche, etwas von oben; folgt dem Teilchen, ohne das Drehen zu verhindern */
  const FDIR = new T.Vector3(0.05, 0.32, 1).normalize();
  function camGoal(out) { pos(s, Q); return out.set(Q.x + 0.18, Q.y * 0.55, 0); }
  function aim(dur) {
    if (follow) { const g = camGoal(new T.Vector3()); flyTo(g.clone().addScaledVector(FDIR, PHONE.matches ? PG.cam[1] : PG.cam[0]), g, dur); }
    else { const f = fitPose([FDIR.x, FDIR.y, FDIR.z]); if (f) flyTo(f.pos, f.tgt, dur); }
  }
  function start(m) {
    mode = m; J = JOURNEY[m]; s = J.K[0][0]; playing = !REDUCED; stopAt = null; stIdx = -1; hist.length = 0; hudTxt = '';
    grp.visible = true; hud.hidden = false; resize(); markStage(); syncHud(); syncCtl(); drawChart(); aim();
  }
  function stop() { mode = null; J = null; playing = false; grp.visible = false; hud.hidden = true; hud.innerHTML = ''; resize(); }
  function jump(i, go) {
    if (!J) return; i = clamp(i, 0, J.st.length - 1); s = J.st[i][0] + 1e-4; hist.length = 0; stopAt = go ? J.st[i][1] : null; playing = !!go && !REDUCED;
    if (REDUCED && go) s = J.st[i][1] - 1e-3;
    markStage(); syncHud(); syncCtl(); if (follow) aim(0.7); dirty = true;
  }
  function toggle() {
    if (!J) return;
    if (playing) playing = false;
    else { if (s >= J.K[J.K.length - 1][0] - 1e-3) { s = J.K[0][0]; hist.length = 0; if (follow) aim(0.7); } stopAt = null; playing = true; if (REDUCED) { s = J.K[J.K.length - 1][0]; playing = false; } }
    syncCtl(); dirty = true;
  }
  function setFollow(on) { follow = on; aim(0.8); }
  /* je Bild: weiterschieben und die Kamera mitnehmen. Gibt true zurück, solange sich etwas bewegt */
  function step(dt) {
    if (!J) return false;
    moved = false;
    if (playing) {
      const v = jAt(J.K, s)[2];
      s += dt * Math.max(PG.smin, v * PG.spd);
      const end = stopAt != null ? stopAt : J.K[J.K.length - 1][0];
      if (s >= end) { s = end - (stopAt != null ? 1e-3 : 0); playing = false; stopAt = null; syncCtl(); }
      moved = true; markStage(); syncHud(); drawMark();
    }
    if (follow && !camAnim) {
      const g = camGoal(Q), d = P.copy(g).sub(controls.target), k = 1 - Math.exp(-dt * 2.2);
      if (d.lengthSq() > 1e-7) { d.multiplyScalar(k); controls.target.add(d); camera.position.add(d); moved = true; }
    }
    return moved || playing;
  }
  /* Kugel, Lichthof und Schweif setzen (vor dem Zeichnen) */
  function place() {
    if (!J) return;
    const v = vals(); pos(s, P);
    const r = PG.ball * Math.cbrt(v.V);
    ball.position.copy(P); ball.scale.setScalar(r); rim.position.copy(P); rim.scale.setScalar(r);
    tcol(v.T, col); mBall.color.copy(col); rim.material.color.copy(col).lerp(new T.Color(0xffffff), 0.6);
    halo.position.copy(P); halo.scale.setScalar(Math.max(r * 6.5, PG.ball * 3.8)); mHalo.color.copy(col);
    const now = performance.now();
    if (moved && now - histT > 30) { histT = now; hist.push(P.x, P.y, P.z, v.T); if (hist.length > NT * 4) hist.splice(0, 4); }
    const n = hist.length / 4;
    for (let i = 0; i < NT; i++) {
      const j = Math.min(i, n - 1) * 4, a = n ? i / Math.max(1, n - 1) : 0;
      if (n) { tp[i * 3] = hist[j]; tp[i * 3 + 1] = hist[j + 1]; tp[i * 3 + 2] = hist[j + 2]; tcol(hist[j + 3], col); } else { tp[i * 3] = P.x; tp[i * 3 + 1] = P.y; tp[i * 3 + 2] = P.z; }
      tc[i * 4] = col.r; tc[i * 4 + 1] = col.g; tc[i * 4 + 2] = col.b; tc[i * 4 + 3] = i < n ? 0.85 * a : 0;
    }
    gT.setDrawRange(0, Math.max(0, Math.min(n, NT)));
    gT.attributes.position.needsUpdate = gT.attributes.color.needsUpdate = true;
  }
  /* Verlauf von Druck, Temperatur, Geschwindigkeit und Volumen über die Länge des Triebwerks */
  const CW = 340, CH = 176, X0 = 10, X1 = 330, Y0 = 30, Y1 = 150;
  const xs = s => X0 + (X1 - X0) * (s - J.K[0][0]) / (J.K[J.K.length - 1][0] - J.K[0][0]);
  function drawChart() {
    const el = $('pChart'); if (!el || !J) return;
    const K = J.K, s0 = K[0][0], s1 = K[K.length - 1][0], N = 120;
    const line = (f, c, dash) => { let d = ''; for (let i = 0; i <= N; i++) { const q = s0 + (s1 - s0) * i / N, v = jAt(K, q); d += (i ? 'L' : 'M') + xs(q).toFixed(1) + ' ' + (Y1 - (Y1 - Y0) * clamp(f(v), 0, 1)).toFixed(1); } return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="2.2" stroke-linejoin="round"' + (dash ? ' stroke-dasharray="5 4"' : '') + '/>'; };
    let z = '';
    J.zones.forEach((q, i) => { const a = xs(q[0]), b = xs(q[1]); z += '<rect x="' + a.toFixed(1) + '" y="' + (Y0 - 4) + '" width="' + (b - a).toFixed(1) + '" height="' + (Y1 - Y0 + 8) + '" fill="currentColor" opacity="' + (i % 2 ? 0.05 : 0.1) + '"/>' +
      '<text x="' + ((a + b) / 2).toFixed(1) + '" y="' + (Y0 - 10 - ((b - a) < 34 && i % 2 ? 9 : 0)) + '" text-anchor="middle" font-size="' + ((b - a) < 34 ? 8.5 : 10) + '" font-weight="600" fill="currentColor" opacity=".75">' + q[2] + '</text>'; });
    el.innerHTML = '<svg viewBox="0 0 ' + CW + ' ' + CH + '" role="img" aria-label="Pressure, temperature, speed and volume along the engine">' + z +
      line(v => v[0] / J.sc.p, PCOL.p) + line(v => v[1] / J.sc.T, PCOL.T) + line(v => v[2] / J.sc.v, PCOL.v) + line(v => relVol(v[0], v[1]) / J.sc.V, PCOL.V, true) +
      '<line id="pMark" x1="0" x2="0" y1="' + (Y0 - 4) + '" y2="' + (Y1 + 4) + '" stroke="currentColor" stroke-width="1.5"/>' +
      '<text x="' + X0 + '" y="' + (CH - 8) + '" font-size="10" fill="currentColor" opacity=".7">front</text><text x="' + X1 + '" y="' + (CH - 8) + '" font-size="10" text-anchor="end" fill="currentColor" opacity=".7">rear →</text></svg>';
    drawMark();
  }
  function drawMark() { const m = document.getElementById('pMark'); if (m && J) { const xx = xs(clamp(s, J.K[0][0], J.K[J.K.length - 1][0])).toFixed(1); m.setAttribute('x1', xx); m.setAttribute('x2', xx); } }
  /* nach dem Neuzeichnen eines Lektionsschritts: Diagramm, Stufen und Knöpfe wieder füllen */
  function sync() { if (!J) return; stIdx = -1; markStage(); syncCtl(); drawChart(); const f = $('pFollow'); if (f) f.checked = follow; }
  return { start, stop, jump, toggle, setFollow, step, place, drawChart, sync, prev: () => jump(stIdx - 1, true), next: () => jump(stIdx + 1, true), get on() { return !!J; }, get follow() { return follow; } };
})();

/* ---------- Triebwerkszustand für die Lektionen sofort setzen ---------- */
function engineTo(m) {
  E.feather = false;
  if (m === 'off') {
    E.master = false; E.lit = E.fuel = E.ign = E.st = E.starting = false; E.tFuel = 0; E.nh = E.nl = E.np = E.pf = E.trq = E.ff = E.heat = 0; E.itt = 15; E.beta = B_FTH; setPla(35);
  } else {
    if (!E.lit || E.starting) { E.master = true; E.lit = true; E.fuel = true; E.starting = false; E.st = E.ign = false; E.pf = PF_FI; E.nh = nhOf(PF_FI); E.nl = nlOf(E.nh); E.beta = B_FI; E.np = NP100 * Math.cbrt(PF_FI / kOf(B_FI)); E.itt = ittOf(PF_FI); E.ff = ffOf(PF_FI); E.heat = 0.3; }
    E.master = true; E.npSel = 1020; setPla(m === 'toga' ? 80 : 35);
    for (let i = 0; i < 300; i++) stepEngine(0.05);
  }
  setPitch(E.beta); syncEngineUI(); dirty = true;
}
function startEngine() { engineTo('off'); stepEngine(0.05); E.master = true; dirty = true; }
const pla = v => () => { E.feather = false; setPla(v); dirty = true; };
let liveT = 0;
function liveTick(now) {
  const el = document.getElementById('live'); if (!el || now - liveT < 150) return; liveT = now;
  const on = [E.st && 'starter', E.ign && 'ignition', E.fuel && 'fuel'].filter(Boolean);
  el.innerHTML = '<b>' + esc($('phase').textContent) + '</b> · NH ' + fmt(E.nh * 100, 1) + ' % · NL ' + fmt(E.nl * 100, 1) + ' % · NP ' + fmt(Math.round(E.np), 0) + ' rpm · TRQ ' + fmt(Math.round(E.trq), 0) + ' % · ITT ' + fmt(E.itt, 0) + ' °C · blade angle ' + fmt(E.beta, 1) + '°' + (on.length ? '<br>' + on.join(', ') : '');
}
const TIP = t => '<div class="ar-exam"><b>Exam tip:</b> ' + t + '</div>';
const JOURNEY_BODY = m => '<p>' + (m === 'core'
  ? 'Follow one parcel of air through the core at take-off thrust. Its <b>colour</b> shows the temperature, its <b>size</b> the volume: it shrinks while it is compressed and swells when it is heated and expands.'
  : 'Now follow a parcel that takes the outer path, through the fan and the bypass duct. It never meets the fuel, but it produces most of the thrust.') + '</p>' +
  '<div class="pctl"><button type="button" class="btn" data-a="pPrev" aria-label="Previous stage">◀ Stage</button><button type="button" class="btn prim" id="pPlay" data-a="pPlay">Pause</button><button type="button" class="btn" data-a="pNext" aria-label="Next stage">Stage ▶</button></div>' +
  '<label class="opt"><span><b>Follow the parcel</b><small>The camera moves along; switch off to see the whole engine</small></span><input type="checkbox" class="ar-sw" id="pFollow" checked></label>' +
  '<div class="chart" id="pChart"></div><div class="legend"><span><i style="--c:' + PCOL.p + '"></i>Pressure</span><span><i style="--c:' + PCOL.T + '"></i>Temperature</span><span><i style="--c:' + PCOL.v + '"></i>Speed</span><span><i style="--c:' + PCOL.V + '"></i>Volume (dashed)</span></div>' +
  '<div class="stages" id="pStages">' + JOURNEY[m].st.map((q, i) => {
    const K = JOURNEY[m].K, a = jAt(K, q[1]);
    return '<div class="stg" data-st="' + i + '"><h5><em>' + (q[2] || '–') + '</em>' + esc(q[3]) + '</h5><div>' + esc(q[4]) +
      '<div class="vals"><span><b>' + fmt(a[0], a[0] < 9.95 ? 2 : 1) + '</b>bar</span><span><b>' + fmt(Math.round(a[1] / 5) * 5, 0) + '</b>°C</span><span><b>' + fmt(Math.round(a[2] / 5) * 5, 0) + '</b>m/s</span><span><b>× ' + fmt(relVol(a[0], a[1]), relVol(a[0], a[1]) < 1 ? 2 : 1) + '</b>volume</span></div></div></div>';
  }).join('') + '</div>' +
  '<p class="ar-intro" style="margin-top:12px">Values at the end of each stage. Typical teaching values for take-off thrust on a standard day at sea level; real values depend on the engine, its rating and the conditions.</p>' +
  (m === 'core' ? TIP('Highest pressure: compressor exit (combustor inlet). Highest temperature: combustor and turbine inlet. Highest speed: exhaust nozzle. In the combustor the pressure drops slightly while temperature and volume rise.')
                : TIP('Thrust = mass flow × change of speed. A high bypass ratio moves a large mass of air at a moderate jet speed: better propulsive efficiency, lower fuel burn and less noise.'));

const preset = id => () => { runPreset(PRESETS.filter(p => p.id === id)[0]); };
const LESSONS = [
  { t: 'How a turboprop works', sub: 'A gas turbine that drives a propeller', preset: 'cut', dir: 'home', eng: 'idle',
    body: '<p>A turboprop is a gas turbine whose power goes almost entirely into a shaft. The core works like every jet engine: compressors, combustor and turbines (Brayton cycle). But instead of a fast jet, a <b>power turbine</b> takes nearly all the remaining energy out of the gas and drives the propeller through a reduction gearbox.</p><ul>' +
      '<li>The PW150A of the Dash 8-400 gives 3,781 kW (5,071 shp) at take-off.</li>' +
      '<li>The six-blade propeller, 4.115 m across, turns at 1,020 rpm and makes the thrust. The exhaust adds only about 3,750 N.</li>' +
      '<li>Three independent shafts: low-pressure (NL), high-pressure (NH) and the free power turbine with the propeller.</li></ul>' +
      TIP('A propeller accelerates a very large mass of air a little: the highest propulsive efficiency of all gas turbine engines at low and medium speeds. Above about Mach 0.6 to 0.7 the propeller tips get too close to the speed of sound.') },
  { t: 'Propeller and blade angle', sub: 'Feather, flight range, ground range, reverse', preset: 'full', dir: 'front', eng: 'idle', sel: 'blades',
    body: '<p>The blades turn about their long axis. The blade angle decides how big a bite of air each blade takes.</p><ul>' +
      '<li><b>Feather</b> (84.45°): blades edge-on to the airflow. A stopped propeller then has the least drag. Without oil pressure the counterweights drive the blades towards coarse pitch.</li>' +
      '<li><b>Flight range</b> (from the flight idle stop at 16° upwards): the propeller control varies the angle to hold the selected speed.</li>' +
      '<li><b>Ground range</b> (below flight idle, only on the ground): the power lever sets the blade angle directly, down to <b>disc</b>, where the blades are flat and give almost no thrust.</li>' +
      '<li><b>Reverse</b> (down to −19.3°): the blades push the air forwards and brake the aircraft.</li></ul>' +
      TIP('Constant-speed propeller: in flight, more power with the same rpm means a larger blade angle, not a faster propeller. Beta range means the pilot controls the blade angle directly; it must never be selected in flight.'),
    acts: [['Feather', () => { if (!E.feather) $('fthBtn').click(); }], ['Flight idle', pla(35)], ['Disc', pla(20)], ['Maximum reverse', pla(0)]] },
  { t: 'Reduction gearbox and torque', sub: 'From 17,500 to 1,020 rpm', preset: 'drive', eng: 'idle', sel: 'gears',
    body: '<p>The power turbine turns at about 17,500 rpm, far too fast for a propeller. The two-stage <b>reduction gearbox</b> (17.16 : 1) slows it down to 1,020 rpm and multiplies the torque. Two layshafts share the load between the small input pinion and the large output gear. The propeller shaft sits above the engine axis, so the air intake fits underneath.</p>' +
      '<p>The drive shaft into the gearbox carries the full shaft power. Its <b>torque (TRQ)</b> is the main power indication of a turboprop. Power = torque × speed: at the same TRQ a faster propeller absorbs more power.</p>' +
      TIP('Turboprops set power with torque (TRQ), not with N1 or EPR. Shaft power = torque × rotational speed, so TRQ and NP together give the power.'),
    acts: [['Drive train', preset('drive')], ['Whole engine', preset('cut')]] },
  { t: 'Gas generator: two compressors', sub: 'Three axial stages and one impeller', preset: 'core', eng: 'idle', sel: 'hpc',
    body: '<p>The gas generator makes the hot gas for the power turbine. Its compression is split between two spools:</p><ul>' +
      '<li><b>Low-pressure compressor</b>: three axial stages (blisks) on the NL shaft, driven by the single low-pressure turbine stage.</li>' +
      '<li><b>High-pressure compressor</b>: one centrifugal impeller on the NH shaft, driven by the single high-pressure turbine stage. The air enters near the axis and is flung outwards; the diffuser turns speed into pressure.</li>' +
      '<li>Overall pressure ratio about 18 : 1.</li>' +
      '<li>Bleed-off valves on the low-pressure compressor open at low power and during fast power changes so that the compressor stays away from the surge line.</li></ul>' +
      TIP('A centrifugal compressor stage gives a high pressure ratio in a short length and tolerates dirt and damage well. It is typical of small turboprops and helicopter engines.'),
    acts: [['Gas generator spools', preset('gg')], ['Gas generator', preset('core')]] },
  { t: 'Reverse-flow combustor', sub: 'Turbines inside the combustor', preset: 'core', eng: 'toga', sel: 'comb', focus: 'comb',
    body: '<p>The annular combustor works with <b>reverse flow</b>. The compressed air flows aft along the outside of the liner, enters at the rear and burns while flowing forwards. In front of the impeller the gas turns 180° inwards and flows aft again through the turbines.</p><ul>' +
      '<li>The turbines sit inside the combustor, so the engine stays short.</li>' +
      '<li>Twelve fuel nozzles reach into the dome from the rear; two igniter plugs light the mixture during the start.</li>' +
      '<li>The liner walls are cooled through many fine holes (effusion cooling).</li></ul>' +
      TIP('Reverse-flow combustors are typical of small gas turbines such as the PW100 and PT6 families. They shorten the engine at the cost of a longer gas path.') },
  { t: 'Turbines and ITT', sub: 'HP, LP and the free power turbine', preset: 'cut', wedge: 180, dir: 'side', eng: 'toga', lbl: 'stationen',
    body: '<p>Four turbine stages take energy out of the gas, one after the other:</p><ul>' +
      '<li><b>High-pressure turbine</b>, 1 stage: drives the impeller and the accessory gearbox (NH). Single-crystal blades, cooled from inside.</li>' +
      '<li><b>Low-pressure turbine</b>, 1 stage: drives the three-stage low-pressure compressor (NL).</li>' +
      '<li><b>Power turbine</b>, 2 stages: a free turbine, linked to the gas generator only by the gas. It drives the propeller.</li></ul>' +
      '<p>The crew watches the <b>inter-turbine temperature (ITT)</b>, measured between gas generator and power turbine. Limit: 880 °C, for a short time 920 °C.</p>' +
      TIP('ITT is measured between the turbines because the gas in front of the high-pressure turbine is too hot for reliable probes. ITT rises with power and outside air temperature.') },
  { t: 'Free turbine and three shafts', sub: 'NL, NH and NP', preset: 'drive', eng: 'idle', sel: 'npt',
    body: '<p>Three shafts turn inside each other without touching:</p><ul>' +
      '<li><b>NL</b>: low-pressure compressor and turbine, 100 % = 27,000 rpm.</li>' +
      '<li><b>NH</b>: impeller and high-pressure turbine, 100 % = 31,150 rpm. The starter turns NH, and NH drives the accessory gearbox.</li>' +
      '<li><b>Power turbine shaft</b>: the innermost and longest, about 17,500 rpm at 100 % propeller speed (1,020 rpm).</li></ul>' +
      '<p>Because the power turbine turns freely, the propeller speed can be chosen independently of the gas generator: 1,020 rpm for take-off and landing, 850 rpm in cruise.</p>' +
      TIP('Free turbine engines are easy to start: the starter only turns the gas generator, not the propeller. The propeller starts to turn once hot gas flows through the power turbine.'),
    acts: [['Drive train', preset('drive')], ['Gas generator spools', preset('gg')], ['Whole engine', preset('cut')]] },
  { t: 'Power lever and propeller speed', sub: 'Lever ranges and rating detents', preset: 'full', dir: 'home', eng: 'idle',
    body: '<p>The power lever runs from maximum reverse through disc and flight idle to the rating detent. Open the Run tab to watch the gauges.</p><ul>' +
      '<li><b>Below flight idle</b> (ground range): the lever sets the blade angle directly, down to disc and reverse.</li>' +
      '<li><b>Above flight idle</b>: the lever demands power; the engine computer meters the fuel and the propeller control holds the selected speed.</li>' +
      '<li>At the <b>detent</b> the engine gives the rating that belongs to the selected propeller speed: 1,020 rpm for take-off power (NTOP), 900 rpm for climb (MCL), 850 rpm for cruise (MCR).</li></ul>' +
      TIP('On a constant-speed turboprop, the power lever controls power (torque) and the condition or speed selector controls propeller rpm. In flight the blade angle follows automatically.'),
    acts: [['Flight idle', pla(35)], ['Half power', pla(58)], ['Take-off detent', () => { E.npSel = 1020; setPla(80); dirty = true; }], ['Cruise detent', () => { E.npSel = 850; setPla(80); dirty = true; }]] },
  { t: 'Engine start', sub: 'Electric start with the starter-generator', preset: 'cut', dir: 'home', eng: 'off',
    w: '<p>The PW150A starts electrically; it does not need bleed air from an APU. The engine computer runs the start. The thresholds in the model are approximate:</p><ul>' +
      '<li>The DC <b>starter-generator</b> on the accessory gearbox turns the NH spool through the tower shaft.</li>' +
      '<li>At about 8 % NH ignition and fuel come on. If there is no light-up within 16 seconds, the computer aborts the start.</li>' +
      '<li><b>Light-up</b>: ITT rises quickly. Hot gas reaches the power turbine and the propeller begins to turn.</li>' +
      '<li>At 50 % NH starter and ignition switch off; the engine accelerates to idle on its own. The starter then works as a generator.</li></ul>',
    body: '<p>Press «Start the engine» and watch the values. The propeller stays in feather until the engine runs.</p><p class="ar-exam" id="live" style="font-variant-numeric:tabular-nums">–</p>' +
      TIP('During a turboprop start the crew watches ITT for a hot start and NH for a hung start. With a free turbine the propeller only turns once gas flows through the power turbine.'),
    acts: [['Start the engine', startEngine], ['Shut down', () => { E.master = false; setPla(35); dirty = true; }]] },
  { t: 'Air intake and inertial separator', sub: 'Keeping ice and debris out', preset: 'glass', dir: 'side', eng: 'idle', sel: 'intake',
    body: '<p>The intake lies directly behind the propeller, below the spinner. The duct leads the air under the gearbox and then turns it upwards into the engine.</p><ul>' +
      '<li>Heavy particles such as water, ice or small stones cannot follow this bend. They fly straight on into the <b>bypass duct</b> and leave the nacelle at the underside.</li>' +
      '<li><b>Bypass doors</b> at the end of the duct open this path, for example in icing conditions.</li>' +
      '<li>The air enters the engine from below into an annular plenum, because the drive shaft to the gearbox runs right through the inlet.</li></ul>' +
      TIP('An inertial separator uses the inertia of heavy particles: the air can follow a sharp bend, ice and debris cannot. It protects the compressor against foreign object damage and ice.') },
  { t: 'Feathering', sub: 'When an engine fails', preset: 'full', dir: 'front', eng: 'idle', sel: 'propctl',
    body: '<p>If an engine fails, its windmilling propeller causes a lot of drag. Turning the blades to <b>feather</b> stops the propeller and reduces the drag to a minimum.</p><ul>' +
      '<li>The propeller electronic control (PEC) commands the propeller control unit, which meters the oil pressure to the hub.</li>' +
      '<li>If an engine fails during take-off, the automatic system feathers its propeller. An electric auxiliary pump can feather the propeller without engine oil pressure.</li>' +
      '<li>An independent overspeed governor steps in if the propeller turns too fast.</li></ul>' +
      TIP('A windmilling propeller in fine pitch gives very high drag and makes the aircraft hard to control with one engine out. Feathering is one of the first actions after an engine failure.'),
    acts: [['Feather', () => { if (!E.feather) $('fthBtn').click(); }], ['Unfeather', () => { if (E.feather) $('fthBtn').click(); }]] },
  { t: 'Exam summary', sub: 'What to remember about turboprops', preset: 'cut', wedge: 180, dir: 'side', eng: 'idle', lbl: 'stationen',
    body: '<ul><li>Power goes into the shaft: the propeller makes the thrust, the exhaust only a little.</li>' +
      '<li>A free power turbine drives the propeller through a reduction gearbox; the gas generator turns independently.</li>' +
      '<li>Power is set and read with torque (TRQ); propeller speed (NP) is selected separately.</li>' +
      '<li>Main temperature limit: ITT, measured between the turbines.</li>' +
      '<li>Blade angle ranges: feather, flight range above the flight idle stop, ground (beta) range, disc and reverse.</li>' +
      '<li>Centrifugal compressor and reverse-flow combustor keep the engine short and robust.</li></ul>' +
      TIP('Typical exam questions: why a reduction gearbox is needed, what a free turbine is, why ITT and not TIT is measured, what beta range means and why the propeller is feathered after an engine failure.') }
];
let curL = -1;
/* Lektionen «Schritt für Schritt» aus dem gemeinsamen Rahmen: Watch · Try it · Exam tip */
const LES_ITEMS = LESSONS.map(l => {
  const m = l.body.match(/<div class="ar-exam"><b>Exam tip:<\/b> ([\s\S]*)<\/div>$/);
  return { t: l.t, s: l.sub, w: l.w, b: m ? l.body.slice(0, m.index) : l.body, x: m ? m[1] : '', acts: (l.acts || []).map((a, k) => ['fn:' + k, a[0]]) };
});
let LES = null;
function buildLessons() {
  LES = Rahmen.lessons({
    el: '#lessons', items: LES_ITEMS, key: 'pw150a', open: lesson,
    act: c => { const k = +c.slice(3); if (curL >= 0 && LESSONS[curL].acts && LESSONS[curL].acts[k]) { LESSONS[curL].acts[k][1](); syncUI(); dirty = true; } },
    after: () => PARCEL.sync()
  });
}
function lesson(i) {
  const l = LESSONS[i]; curL = i;
  PARCEL.stop(); select(null);
  runPreset(PRESETS.filter(p => p.id === l.preset)[0], l.parcel ? 0 : undefined);
  if (l.wedge != null) setWedge(l.wedge);
  S.lbl = l.lbl || 'teile'; S.flow = !REDUCED; engineTo(l.eng || 'idle');
  if (l.sel) select(byId[l.sel], true, true);
  if (l.parcel) PARCEL.start(l.parcel);
  else if (l.focus) focusComp(byId[l.focus]);
  else if (l.dir) goView(l.dir);
  syncUI(); dirty = true;
}
$('lessons').addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (b) { const k = b.dataset.a; if (k === 'pPlay') PARCEL.toggle(); else if (k === 'pPrev') PARCEL.prev(); else if (k === 'pNext') PARCEL.next(); return; }
  const st = e.target.closest('.stg'); if (st) PARCEL.jump(+st.dataset.st, true);
});
$('lessons').addEventListener('change', e => { if (e.target.id === 'pFollow') PARCEL.setFollow(e.target.checked); });
