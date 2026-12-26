/* ====================== LEKTIONEN UND DIE REISE EINES LUFTTEILCHENS ====================== */
/* Richtwerte für Startschub (JT8D-9), Standardtag auf Meereshöhe, am Boden: [Lage s in m, Druck in bar, Temperatur in °C, Geschwindigkeit in m/s].
   Lehrwerte, gerundet und plausibel aus den Druckverhältnissen gerechnet; keine Herstellerdaten. Kern- und Nebenstrom mischen sich im Schubrohr. */
const PG = { s0: -1.6, f0: 0.0, ex: S_NOZ, r0b: 0.42, r0c: 0.12, cam: [2.3, 2.9], ball: 0.03, spd: 0.0026, smin: 0.07 };
const JOURNEY = {
  core: {
    name: 'Core flow', sc: { p: 18, T: 1100, v: 450, V: 3 },
    K: [[-1.6, 1.01, 15, 10], [-1.02, 0.97, 12, 120], [0.0, 0.93, 10, 160], [0.135, 0.92, 9, 170], [0.459, 1.95, 80, 180], [0.783, 3.4, 155, 165], [0.867, 3.35, 155, 150],
      [1.325, 16, 420, 130], [1.578, 15.8, 425, 50], [2.196, 15, 1050, 140], [2.305, 7.5, 860, 220], [2.548, 2.1, 600, 250], [2.822, 2.0, 590, 220],
      [4.45, 1.95, 340, 200], [5.0, 1.01, 300, 430], [5.8, 1.01, 290, 410]],
    zones: [[-1.02, 0.135, 'Intake'], [0.135, 0.459, 'Fan'], [0.459, 0.867, 'LPC'], [0.867, 1.325, 'HPC'], [1.325, 2.196, 'CC'], [2.196, 2.822, 'Turb.'], [2.822, 5.0, 'Tailpipe']],
    st: [
      [-1.6, -1.02, '0', 'In front of the engine', 'The parcel starts as still air in front of the engine. At take-off thrust the JT8D draws in about 145 kg of air every second. As the air is sucked towards the intake it speeds up, and its pressure and temperature fall a little (Bernoulli).'],
      [-1.02, 0.135, '2', 'Intake and inlet guide vanes', 'The intake leads the air to the engine. Before it reaches the fan it passes 19 fixed inlet guide vanes, typical of this engine generation. Here, at station 2, the probe in the nose dome measures the total pressure Pt2: the denominator of the EPR thrust indication.'],
      [0.135, 0.459, '2–2.4', 'Fan (stages 1 and 2)', 'Two fan stages roughly double the pressure of all the air. Behind them the flow splits: about half goes outside into the bypass duct, the other half into the core (bypass ratio about 1 : 1). Our parcel takes the inner path.'],
      [0.459, 0.867, '2.4–3', 'Low-pressure compressor', 'Four more stages on the N1 shaft compress the core air to about 3.4 times ambient. Then the parcel passes the struts of the intermediate case, the backbone of the front engine.'],
      [0.867, 1.325, '3–4', 'High-pressure compressor', 'Seven stages on the N2 shaft squeeze the air to about 16 bar at take-off, roughly 16 times the pressure in front of the engine. Compression heats it to about 420 °C. The JT8D has no variable stator vanes; bleed valves protect this compressor at low speed instead.'],
      [1.325, 1.578, '4', 'Diffuser', 'The duct widens: the air slows down, its pressure rises a little more, and it spreads to the nine combustion chambers. Bleed air for the aircraft is also taken here, from the 13th stage.'],
      [1.578, 2.196, '4–5', 'Combustion chambers', 'Nine can-type chambers stand in a ring. Fuel burns continuously at almost constant pressure. Only part of the air takes part in the combustion; the rest cools the liners and is mixed in at the end. The temperature jumps to about 1,050 °C and the gas speeds up.'],
      [2.196, 2.305, '5–6', 'High-pressure turbine', 'The turbine nozzle accelerates the gas onto the single high-pressure stage, which drives the rear compressor through the N2 shaft. Pressure and temperature fall steeply.'],
      [2.305, 2.548, '6–7', 'Low-pressure turbine', 'Three stages drive the fan and the low-pressure compressor through the N1 shaft. The gas leaves the turbine at about 590 °C at take-off.'],
      [2.548, 2.822, '7', 'Turbine exhaust case', 'Here the crew\'s thrust values are measured: probes pick up the total pressure Pt7 for the EPR indication (Pt7 / Pt2, about 2.0 at take-off), and thermocouples the exhaust gas temperature (EGT).'],
      [2.822, 5.0, '', 'Tailpipe and nozzle', 'Behind the turbine the hot core gas meets the cold bypass air. Both mix in the tailpipe and leave through one common nozzle. The mixed jet is cooler than the core gas but still fast: about 400 m/s.'],
      [5.0, 5.8, '', 'Jet', 'The parcel leaves the engine much faster than it came in. This change of momentum is the thrust. Because a low-bypass engine accelerates a smaller mass of air to a high speed, it is loud and uses more fuel than a modern high-bypass fan.']
    ]
  },
  byp: {
    name: 'Bypass flow', sc: { p: 2.2, T: 400, v: 450, V: 1.5 },
    K: [[-1.6, 1.01, 15, 10], [-1.02, 0.97, 12, 120], [0.0, 0.93, 10, 160], [0.135, 0.92, 9, 170], [0.459, 1.9, 75, 190], [0.867, 1.88, 75, 170], [2.822, 1.85, 74, 160], [4.45, 1.95, 340, 200], [5.0, 1.01, 300, 430], [5.8, 1.01, 290, 410]],
    zones: [[-1.02, 0.135, 'Intake'], [0.135, 0.459, 'Fan'], [0.459, 2.822, 'Duct'], [2.822, 5.0, 'Tailpipe']],
    st: [
      [-1.6, 0.135, '0–2', 'Intake', 'Like every parcel, this one is drawn through the intake and the inlet guide vanes towards the fan. It speeds up on the way, and its pressure and temperature fall a little.'],
      [0.135, 0.459, '2–2.4', 'Fan', 'The two fan stages raise the pressure of this parcel to almost twice ambient, and its temperature by about 60 °C. It passes outside the flow splitter into the bypass duct, together with about half of the air.'],
      [0.459, 2.822, '2.4', 'Bypass duct', 'The cold air flows in an annular duct around the whole core engine. On the JT8D this duct belongs to the engine itself: its outer wall is the visible outer skin. Pressure and temperature hardly change.'],
      [2.822, 5.0, '', 'Mixing in the tailpipe', 'Behind the turbine the bypass air meets the hot core gas. The two flows mix in the tailpipe: the bypass air is heated, the core gas is cooled. The mixed flow leaves through one common nozzle.'],
      [5.0, 5.8, '', 'Mixed jet', 'Bypass and core air now leave together as one jet. Mixing the flows before the nozzle gives a little more thrust and less noise than two separate jets. On landing the target reverser turns this whole mixed jet forwards.']
    ]
  }
};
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
  E.revCmd = 0; E.rev = 0; $('revBtn').setAttribute('aria-pressed', 'false'); $('ticks').style.visibility = 'visible';
  if (m === 'off') { E.master = false; E.lit = E.fuel = E.ign = E.sav = E.starting = false; E.tFuel = 0; E.n1 = E.n2 = 0; E.egt = 15; E.ff = 0; E.epr = 1; E.heat = 0; E.lever = 0; }
  else {
    if (!E.lit || E.starting) { E.master = true; E.lit = true; E.fuel = true; E.starting = false; E.sav = E.ign = false; E.n2 = IDLE2; E.n1 = IDLE1; E.egt = 370; E.ff = 480; E.epr = 1.04; E.heat = 0.3; }
    E.master = true; E.lever = m === 'toga' ? 1 : 0;
    for (let i = 0; i < 300; i++) stepEngine(0.05);
  }
  $('lever').value = Math.round(E.lever * 100); syncEngineUI(); dirty = true;
}
function startEngine() { engineTo('off'); stepEngine(0.05); E.master = true; dirty = true; }
let liveT = 0;
function liveTick(now) {
  const el = document.getElementById('live'); if (!el || now - liveT < 150) return; liveT = now;
  const on = [E.sav && 'starter valve open', E.ign && 'ignition', E.fuel && 'fuel'].filter(Boolean);
  el.innerHTML = '<b>' + esc($('phase').textContent) + '</b> · EPR ' + fmt(E.epr, 2) + ' · N2 ' + fmt(E.n2 * 100, 1) + ' % · N1 ' + fmt(E.n1 * 100, 1) + ' % · EGT ' + fmt(E.egt, 0) + ' °C · FF ' + fmt(Math.round(E.ff / 10) * 10, 0) + ' kg/h' + (on.length ? '<br>' + on.join(', ') : '');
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
  { t: 'How a low-bypass turbofan works', sub: 'The engine of the first 737s', preset: 'cut', dir: 'home', eng: 'idle',
    body: '<p>The Pratt &amp; Whitney JT8D powered the Boeing 737-100 and -200, the 727 and the DC-9. It works like every jet engine in four steps that happen at the same time in different places (Brayton cycle):</p><ul>' +
      '<li><b>Intake</b> (suck): air flows in through the intake and the fixed inlet guide vanes.</li><li><b>Compression</b> (squeeze): two fan stages, four low-pressure and seven high-pressure stages raise the pressure about 16 times.</li>' +
      '<li><b>Combustion</b> (bang): fuel burns continuously in nine can-type chambers.</li><li><b>Expansion and exhaust</b> (blow): one high-pressure and three low-pressure turbine stages drive the compressors; the rest leaves as a fast jet.</li></ul>' +
      '<p>The JT8D is a <b>two-spool, low-bypass turbofan</b>: only about one part of air goes around the core for every part that goes through it (bypass ratio about 1 : 1). The bypass duct runs around the whole engine, and both flows mix in the tailpipe before they leave through one nozzle.</p>' +
      TIP('Low bypass ratio means a small mass flow at a high jet speed: lower propulsive efficiency, higher fuel burn and much more noise than a high-bypass engine. Its advantages were a small diameter and low weight.') },
  { t: 'Journey of an air parcel: core', sub: 'Pressure, temperature, speed and volume step by step', parcel: 'core', preset: 'cut', wedge: 180, eng: 'toga', lbl: 'aus', body: JOURNEY_BODY('core') },
  { t: 'Journey of an air parcel: bypass', sub: 'Cold air that meets the hot gas in the tailpipe', parcel: 'byp', preset: 'cut', wedge: 180, eng: 'toga', lbl: 'aus', body: JOURNEY_BODY('byp') },
  { t: 'Fan and front compressor (N1)', sub: 'Six stages on the low-pressure spool', preset: 'n1', eng: 'idle', sel: 'fan',
    body: '<p>The first two compressor stages are larger than the rest and form the fan. Behind them the flow splits; four more stages on the same shaft, the low-pressure compressor, pre-compress the core air. Fan and low-pressure compressor together are the six-stage <b>front compressor</b>, driven by the three-stage low-pressure turbine. Together they form the <b>N1 spool</b>, shown here on its own.</p><ul>' +
      '<li>In front of the fan stand 19 fixed inlet guide vanes, heated against ice with 8th-stage air.</li>' +
      '<li>The fan is only 1.03 m across, so it can turn fast: 100 % N1 is about 8,590 rpm.</li></ul>' +
      TIP('On the JT8D thrust is set with EPR, not with N1. Fan and low-pressure compressor are driven by the low-pressure turbine through the inner shaft.'),
    acts: [['Whole engine', preset('cut')], ['N1 spool only', preset('n1')]] },
  { t: 'High-pressure compressor and bleed valves', sub: 'Seven stages, no variable vanes', preset: 'core', eng: 'idle', sel: 'hpc',
    body: '<p>Seven stages on the N2 shaft, the <b>rear compressor</b>, raise the pressure to about 16 times ambient at take-off. Each stage has a row of rotating blades that adds energy and a row of fixed vanes that turns the gained speed into pressure.</p>' +
      '<p>At low speed the front stages deliver more air than the rear stages can swallow, and the compressor could stall or surge. The JT8D has no variable stator vanes. Instead <b>bleed valves</b> on the high-pressure compressor let air escape into the bypass duct. A pressure ratio bleed control compares the compressor pressure Ps3 with the inlet pressure Pt2 and opens them at low power. Press «Idle» and «Take-off» and watch the chip «Bleed valves open» in the Run tab.</p>' +
      TIP('Two ways to keep an axial compressor out of surge at low speed: variable stator vanes (modern engines) or bleed valves (JT8D). Splitting the compressor onto two spools helps as well.'),
    acts: [['Idle', () => engineTo('idle')], ['Take-off', () => { E.lever = 1; $('lever').value = 100; }]] },
  { t: 'Can-annular combustor', sub: 'Nine chambers in a ring', preset: 'core', eng: 'toga', sel: 'comb', focus: 'comb',
    body: '<p>Instead of one annular chamber the JT8D has <b>nine separate cans</b> in a ring around the shaft. This design is called can-annular; today the annular combustor has replaced it.</p><ul>' +
      '<li>Each can has a dome with swirl vanes and a duplex fuel nozzle in the middle. Cooling air flows along the liner walls as a film.</li>' +
      '<li>Only cans 4 and 7 have igniter plugs. Short <b>crossover tubes</b> carry the flame to all the other cans.</li>' +
      '<li>Transition ducts lead the gas from the round cans into the annular turbine inlet.</li></ul>' +
      TIP('Can-annular combustors are easy to inspect and replace, but heavier and longer than annular ones, with a less even temperature at the turbine inlet. Crossover tubes are needed because only two cans have igniters.') },
  { t: 'Turbines and EGT', sub: 'One HP stage, three LP stages', preset: 'cut', wedge: 90, dir: 'side', eng: 'toga', lbl: 'stationen',
    body: '<p>A turbine is a compressor in reverse. Nozzle guide vanes accelerate the gas and turn it onto the blades, which take energy out of it. The labels show typical values at the stations.</p><ul>' +
      '<li><b>High-pressure turbine</b>: 1 stage, drives the rear compressor and the accessory gearbox through the N2 shaft.</li>' +
      '<li><b>Low-pressure turbine</b>: 3 stages, drives the front compressor through the N1 shaft. A small, fast fan needs only three stages.</li>' +
      '<li><b>EGT</b> is measured by thermocouples in the turbine exhaust case, behind the turbine, where the probes last longer. Limit at take-off for the JT8D-9A: 590 °C.</li></ul>' +
      TIP('Across the nozzle guide vanes the gas speeds up; across the turbine, pressure and temperature drop. EGT rises with thrust, with outside air temperature and as the engine wears.') },
  { t: 'EPR: setting thrust', sub: 'Engine pressure ratio Pt7 / Pt2', preset: 'cut', wedge: 90, dir: 'side', eng: 'idle', sel: 'sens',
    body: '<p>On the JT8D the crew sets thrust with the <b>engine pressure ratio (EPR)</b>: the total pressure behind the turbine (Pt7) divided by the total pressure at the inlet (Pt2). EPR is a direct measure of thrust. At take-off it is about 2.0 at sea level.</p><ul>' +
      '<li>Pt2 is measured by the probe in the tip of the nose dome, Pt7 by probes in the turbine exhaust case.</li>' +
      '<li>There is no engine computer: a hydromechanical fuel control meters the fuel, and the pilots set the thrust lever until the EPR gauge shows the target.</li>' +
      '<li>If the Pt2 probe ices up, Pt2 reads too low and EPR too high. The crew then sets too little thrust. This contributed to the Air Florida flight 90 accident in 1982.</li></ul>' +
      TIP('EPR = Pt7 / Pt2. A blocked or iced Pt2 probe gives a false high EPR, so the real thrust is lower than indicated. Cross-check EPR with N1, EGT and fuel flow.'),
    acts: [['Idle', () => engineTo('idle')], ['Take-off', () => { E.lever = 1; $('lever').value = 100; }]] },
  { t: 'Two spools: N1 and N2', sub: 'Shafts and bearings', preset: 'n2', eng: 'idle', sel: 'n2',
    body: '<p>The engine has two independent spools on concentric shafts. They turn at different speeds and are linked only by the air that flows through them.</p><ul>' +
      '<li><b>N1, low-pressure spool</b>: fan, low-pressure compressor and low-pressure turbine. 100 % ≈ 8,590 rpm.</li>' +
      '<li><b>N2, high-pressure spool</b>: high-pressure compressor and turbine. 100 % = 12,250 rpm. The starter turns N2, and N2 drives the accessory gearbox through the tower shaft.</li>' +
      '<li>Seven bearings carry the spools, numbered 1 to 6 plus No. 4½. Bearing No. 4½ sits between the two shafts, so both its rings turn.</li></ul>' +
      TIP('Two spools let each compressor turn at its best speed. This allows a high pressure ratio without surge and makes starting easier, because the starter only has to turn the N2 spool.'),
    acts: [['N1 spool', preset('n1')], ['N2 spool', preset('n2')], ['Whole engine', preset('cut')]] },
  { t: 'Engine start', sub: 'A manual start sequence', preset: 'cut', dir: 'home', eng: 'off',
    w: '<p>The JT8D has no FADEC; the crew runs the start by hand. The thresholds in the model are approximate:</p><ul>' +
      '<li>The <b>starter valve</b> opens. Air from the APU, the other engine or a ground cart drives the air starter, which turns the N2 spool through the accessory gearbox.</li>' +
      '<li>At about 20 % N2 the pilot moves the <b>start lever to idle</b>: fuel and ignition come on together.</li>' +
      '<li><b>Light-up</b>: EGT and fuel flow rise. The crew watches for a hot start, a hung start or no light-up.</li>' +
      '<li>Once the engine sustains itself, the starter is switched off (in the model at 38 % N2) and the engine settles at idle.</li></ul>',
    body: '<p>Press «Start the engine» and watch the values.</p><p class="ar-exam" id="live" style="font-variant-numeric:tabular-nums">–</p>' +
      TIP('On engines without FADEC the crew must abort the start themselves: for a hot start (EGT rising too fast), a hung start (N2 stops rising) or no light-up (no EGT rise after fuel on).'),
    acts: [['Start the engine', startEngine], ['Shut down', () => { E.master = false; E.lever = 0; $('lever').value = 0; }]] },
  { t: 'Target thrust reverser', sub: 'Two doors behind the nozzle', preset: 'full', dir: 'home', eng: 'idle', sel: 'reverser',
    body: '<p>On the 737-200 two doors form the tail of the nacelle. After touchdown they swing aft, meet behind the nozzle and throw the <b>whole exhaust jet</b> forwards at an angle, the hot core gas as well as the bypass air.</p><ul>' +
      '<li>This target type replaced the original internal reversers in 1969; the tailpipe was lengthened by 1.22 m for it.</li>' +
      '<li>The doors are turned 35° from the vertical, so the jet is deflected away from the fuselage and the wing.</li>' +
      '<li>Reverse is selected at idle on the ground; then reverse thrust is increased and reduced to idle again at low speed.</li></ul>' +
      TIP('A target (bucket) reverser deflects the complete jet behind the nozzle. A cascade reverser on a high-bypass engine reverses only the cold fan stream.'),
    acts: [['Deploy reverser', () => { if (!E.revCmd) $('revBtn').click(); }], ['Maximum reverse', () => { if (!E.revCmd) $('revBtn').click(); E.lever = 1; $('lever').value = 100; }], ['Stow', () => { if (E.revCmd) $('revBtn').click(); }]] },
  { t: 'Stations and exam summary', sub: 'Where pressure, temperature and speed are highest', preset: 'cut', wedge: 90, dir: 'side', eng: 'toga', lbl: 'stationen',
    body: '<p>Pratt &amp; Whitney numbered the stations of the JT8D from 2 at the engine inlet to 7 behind the turbine. The labels in the model show typical pressure and temperature at each station while the engine runs.</p><ul>' +
      '<li>Highest pressure: high-pressure compressor exit (station 4).</li><li>Highest temperature: combustor exit and turbine inlet (station 5).</li>' +
      '<li>EPR = Pt7 / Pt2: pressure behind the turbine over pressure at the inlet.</li><li>EGT is measured at station 7, behind the turbine.</li>' +
      '<li>Core and bypass flow mix in the tailpipe and leave through one nozzle.</li></ul>' +
      TIP('Station numbers differ between manufacturers. Learn the principle: highest pressure at the compressor exit, highest temperature at the turbine inlet, highest speed in the exhaust jet.') }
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
    el: '#lessons', items: LES_ITEMS, key: 'jt8d', open: lesson,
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
