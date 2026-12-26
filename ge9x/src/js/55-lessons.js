/* ====================== LEKTIONEN UND DIE REISE EINES LUFTTEILCHENS ====================== */
/* Richtwerte für Startschub, Standardtag auf Meereshöhe, am Boden: [Lage s in m, Druck in bar, Temperatur in °C, Geschwindigkeit in m/s].
   Lehrwerte, gerundet und plausibel aus dem Gesamtdruckverhältnis 60 : 1 und dem Verdichterdruckverhältnis 27 : 1 gerechnet; keine Herstellerdaten. */
const PG = { s0: -2.5, f0: 0.0, ex: 6.05, r0b: 1.35, r0c: 0.35, cam: [4.6, 5.8], ball: 0.066, spd: 0.0038, smin: 0.11 };
const JOURNEY = {
  core: {
    name: 'Core flow', sc: { p: 64, T: 1700, v: 450, V: 3 },
    K: [[-2.5, 1.01, 15, 10], [-1.42, 0.96, 12, 140], [0.0, 0.93, 10, 165], [0.60, 1.35, 42, 160], [1.10, 2.3, 100, 150], [1.72, 2.25, 100, 135],
      [2.90, 61, 735, 115], [3.0, 60, 740, 45], [3.38, 58, 1700, 150], [3.64, 13, 1160, 210], [4.02, 12, 1120, 195], [4.82, 1.5, 560, 250],
      [5.09, 1.45, 555, 240], [6.05, 1.01, 490, 410], [7.0, 1.01, 480, 390]],
    zones: [[-1.42, 0.0, 'Intake'], [0.0, 0.60, 'Fan'], [0.60, 1.10, 'LPC'], [1.10, 1.72, 'FHF'], [1.72, 2.90, 'HPC'], [2.90, 3.38, 'CC'], [3.38, 3.64, 'HPT'], [3.64, 4.02, 'TCF'], [4.02, 4.82, 'LPT'], [4.82, 6.05, 'Nozzle']],
    st: [
      [-2.5, -1.42, '0', 'In front of the engine', 'The parcel starts as still air in front of the engine. At take-off thrust the GE9X swallows about 1.7 tonnes of air every second, so much that a hazard area with a radius of 14.3 m applies in front of the intake. As the air is sucked towards the intake it speeds up, and its pressure and temperature fall a little: what the air gains in speed, it loses in pressure (Bernoulli).'],
      [-1.42, 0.0, '1–2', 'Intake', 'The intake guides the air evenly and without swirl to the fan. In flight it works as a diffuser: the duct widens, the air slows down and its pressure rises before the fan (ram rise). On the ground at take-off it is the other way round: the fan sucks the air in, so at the fan face the pressure is slightly below ambient.'],
      [0.0, 0.60, '2–21', 'Fan', 'The 16 composite fan blades do work on the air: pressure and temperature rise. Behind the fan the flow splits at the flow splitter. About 10 parts go outside into the bypass duct and 1 part goes inside into the core (bypass ratio about 10 : 1). Our parcel takes the inner path into the core.'],
      [0.60, 1.10, '21–24', 'Booster (low-pressure compressor)', 'Three titanium booster stages on the N1 shaft pre-compress the core air. In every stage a row of rotor blades adds energy (pressure, temperature and speed rise), then a row of stator vanes slows the air again and turns the extra speed into pressure.'],
      [1.10, 1.72, '24–25', 'Fan hub frame and bleed valves', 'The gooseneck duct in the fan hub frame leads the air steeply inwards to the much smaller high-pressure compressor. At low power the variable bleed valves (VBV) open and dump booster air into the bypass duct so that the booster does not stall. They also throw sand, hail and water out of the core.'],
      [1.72, 2.90, '25–3', 'High-pressure compressor', 'Eleven stages on the N2 shaft squeeze the air about 27 times more, to roughly 60 bar at take-off: 60 times the pressure in front of the engine. Compression alone heats it to about 730 °C. The blades get shorter from stage to stage, at the exit only about 25 mm. The parcel now has the highest pressure in the engine, and the same mass of air takes up about a sixteenth of its original volume.'],
      [2.90, 3.38, '3–4', 'Diffuser and combustor', 'A diffuser first widens the duct: the air slows down so that the flame is not blown out. In the TAPS III combustor fuel and air are premixed lean, then burn continuously at almost constant pressure. Only part of the air takes part in the combustion; the rest cools the CMC liners and is mixed in at the end. The temperature jumps to about 1,700 °C, the volume more than doubles and the gas speeds up.'],
      [3.38, 3.64, '4–45', 'High-pressure turbine', 'Nozzle guide vanes of ceramic matrix composite accelerate the hot gas and turn it onto the turbine blades. Two stages take energy out of the gas to drive the high-pressure compressor through the N2 shaft, so pressure and temperature fall steeply. The blades are cooled from the inside with compressor air.'],
      [3.64, 4.02, '45', 'Turbine center frame', 'The duct leads the gas steeply outwards to the larger low-pressure turbine. Faired struts carry the bearings and lead oil and air lines through the hot gas.'],
      [4.02, 4.82, '45–5', 'Low-pressure turbine', 'Six stages take most of the remaining energy out of the gas to drive the fan and booster through the N1 shaft. The huge fan needs a lot of power, so little energy is left in the core gas behind the turbine. The pressure falls to just above ambient and the gas expands to a large volume. The exhaust gas temperature (EGT) shown in the cockpit is measured in the turbine.'],
      [4.82, 6.05, '5–9', 'Exhaust nozzle', 'The turbine rear frame straightens the flow, then the convergent nozzle around the long centre body turns the remaining pressure into speed. The gas leaves at roughly 400 m/s and ambient pressure, still hot at about 500 °C. The core jet is the fastest flow of the engine.'],
      [6.05, 7.0, '9', 'Jet', 'The parcel leaves the engine much faster than it came in. This change of momentum is the thrust: mass flow × (jet speed − intake speed). Behind the engine the hot core jet mixes with the cold bypass jet and the surrounding air.']
    ]
  },
  byp: {
    name: 'Bypass flow', sc: { p: 1.6, T: 60, v: 350, V: 1.5 },
    K: [[-2.5, 1.01, 15, 10], [-1.42, 0.96, 12, 140], [0.0, 0.93, 10, 165], [0.60, 1.45, 48, 170], [1.75, 1.43, 48, 150], [3.6, 1.4, 47, 150], [4.10, 1.01, 13, 280], [5.6, 1.01, 14, 270]],
    zones: [[-1.42, 0.0, 'Intake'], [0.0, 0.60, 'Fan'], [0.60, 1.75, 'OGV'], [1.75, 3.6, 'Duct'], [3.6, 4.10, 'Nozzle']],
    st: [
      [-2.5, 0.0, '0–2', 'Intake', 'Like every parcel, this one is drawn through the intake towards the fan. It speeds up on the way, and its pressure and temperature fall a little.'],
      [0.0, 0.60, '2–13', 'Fan', 'The fan blades raise the pressure of the outer air to about 1.45 times ambient, and the temperature rises by about 35 °C. This parcel passes outside the flow splitter into the bypass duct, together with about 10 of every 11 parts of the air.'],
      [0.60, 1.75, '13', 'Outlet guide vanes', 'The fan leaves the air spinning. The composite outlet guide vanes remove this swirl and turn the flow straight back, so that its energy goes into thrust and not into rotation. On the GE9X they also carry the loads of the fan case.'],
      [1.75, 3.6, '13–19', 'Bypass duct', 'The cold air flows between the core cowl and the reverser sleeve. Pressure and temperature hardly change. For landing, blocker doors close this duct and the cascades turn exactly this air forwards (reverse thrust).'],
      [3.6, 4.10, '19', 'Bypass nozzle', 'The duct narrows to the bypass nozzle. The pressure falls to ambient and the air accelerates to about 280 m/s. Because it expands, it also cools down again, almost to the outside temperature.'],
      [4.10, 5.6, '', 'Cold jet', 'The bypass jet is slower than the core jet, but it carries about 10 times more air. Accelerating a large mass a little is more efficient than accelerating a small mass a lot. That is why the bypass flow produces the large majority of the thrust, quietly and with low fuel burn.']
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
  if (m === 'off') { E.master = false; E.lit = E.fuel = E.ign = E.sav = E.starting = false; E.tFuel = 0; E.n1 = E.n2 = 0; E.egt = 15; E.ff = 0; E.heat = 0; E.lever = 0; }
  else {
    if (!E.lit || E.starting) { E.master = true; E.lit = true; E.fuel = true; E.starting = false; E.sav = E.ign = false; E.n2 = IDLE2; E.n1 = IDLE1; E.egt = 430; E.ff = 1000; E.heat = 0.3; }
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
  el.innerHTML = '<b>' + esc($('phase').textContent) + '</b> · N2 ' + fmt(E.n2 * 100, 1) + ' % · N1 ' + fmt(E.n1 * 100, 1) + ' % · EGT ' + fmt(E.egt, 0) + ' °C · FF ' + fmt(Math.round(E.ff / 10) * 10, 0) + ' kg/h' + (on.length ? '<br>' + on.join(', ') : '');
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
  { t: 'How a turbofan works', sub: 'Suck, squeeze, bang, blow', preset: 'cut', dir: 'home', eng: 'idle',
    body: '<p>A jet engine is a gas turbine. It works in four steps like a piston engine, but all of them happen at the same time in different places along the engine (Brayton cycle):</p><ul>' +
      '<li><b>Intake</b> (suck): air flows in through the intake.</li><li><b>Compression</b> (squeeze): fan, booster and high-pressure compressor raise the pressure up to 60 times.</li>' +
      '<li><b>Combustion</b> (bang): fuel burns continuously at almost constant pressure.</li><li><b>Expansion and exhaust</b> (blow): the turbines take energy out of the gas to drive the compressors and the fan; the nozzles turn the rest into speed.</li></ul>' +
      '<p>The GE9X of the Boeing 777X is a <b>two-spool, high-bypass turbofan</b> with 110,000 lbf (489 kN) of take-off thrust. Its fan pushes about ten times more air around the core than through it. This cold bypass air produces most of the thrust. The blue dots show cold air, yellow to red the hot gas.</p>' +
      TIP('Thrust = mass flow × change of velocity. A high bypass ratio gives a large mass flow with a moderate jet speed: better propulsive efficiency, lower fuel burn and less noise. A high overall pressure ratio (60 : 1 on the GE9X) improves the thermal efficiency.') },
  { t: 'Journey of an air parcel: core', sub: 'Pressure, temperature, speed and volume step by step', parcel: 'core', preset: 'cut', wedge: 180, eng: 'toga', lbl: 'aus', body: JOURNEY_BODY('core') },
  { t: 'Journey of an air parcel: bypass', sub: 'The cold stream that makes most of the thrust', parcel: 'byp', preset: 'cut', wedge: 180, eng: 'toga', lbl: 'aus', body: JOURNEY_BODY('byp') },
  { t: 'Fan and booster (N1)', sub: 'The low-pressure spool', preset: 'n1', eng: 'idle', sel: 'fan',
    body: '<p>The fan is the largest and slowest part: 3.40 m across, the largest of any production engine. Only 16 wide, swept carbon-fibre blades with a steel leading edge accelerate a huge mass of air. At 100 % N1 the fan turns at 2,355 rpm and the blade tips move at about 420 m/s, faster than sound.</p>' +
      '<p>Behind the fan the flow splits. The flow splitter leads a small part into the core, where the three-stage booster (low-pressure compressor) pre-compresses it. Fan, booster, the low-pressure shaft and the six-stage low-pressure turbine together form the <b>N1 spool</b>, shown here on its own.</p><ul>' +
      '<li>The composite outlet guide vanes straighten the bypass flow and carry the fan case.</li><li>The variable bleed valves (VBV) open at low power and dump booster air into the bypass duct to prevent booster stall.</li></ul>' +
      TIP('N1 is the speed of the low-pressure spool and the thrust-setting parameter on the GE9X. The fan is driven by the low-pressure turbine, not by the high-pressure turbine.'),
    acts: [['Whole engine', preset('cut')], ['N1 spool only', preset('n1')]] },
  { t: 'High-pressure compressor', sub: 'Axial compressor, variable vanes and surge', preset: 'core', eng: 'idle', sel: 'hpc',
    body: '<p>An axial compressor works in stages. Each stage has a row of rotating blades (rotor) that adds energy and a row of fixed vanes (stator) that slows the air down and turns the gained speed into pressure. The flow path narrows towards the rear because the air becomes denser.</p>' +
      '<p>The GE9X has eleven stages with a pressure ratio of 27 : 1; the first five are blisks, disc and blades in one piece. A compressor only works well close to its design speed. At low speed the front stages would stall: the flow breaks away from the blades, which can end in a <b>surge</b>, a flow reversal with bangs and flames. The engine prevents this with:</p><ul>' +
      '<li><b>Variable stator vanes (VSV)</b>: the inlet guide vanes and the front stator rows turn with speed. Press «Idle» and «Take-off» and watch them move. How many rows are variable is assumed in the model.</li>' +
      '<li><b>Variable bleed valves (VBV)</b> between booster and compressor, open at low power.</li></ul>' +
      TIP('In an axial compressor the pressure rises in rotor and stator, while the axial speed stays roughly constant. The highest pressure in the engine is at the compressor exit (combustor inlet).'),
    acts: [['Idle', () => engineTo('idle')], ['Take-off', () => { E.lever = 1; $('lever').value = 100; }]] },
  { t: 'Combustion chamber', sub: 'Where the fuel burns', preset: 'core', eng: 'toga', sel: 'comb', focus: 'comb',
    body: '<p>The annular combustor sits between the high-pressure compressor and the high-pressure turbine. A diffuser first slows the air so that the flame stays stable. 28 fuel nozzles with additively manufactured tips spray fuel into the swirlers of the dome. Two igniter plugs light the mixture during start; after that the flame burns on its own.</p><ul>' +
      '<li>Only part of the air burns with the fuel. The rest flows around the liners, cools their walls and is mixed in downstream (dilution) to lower the temperature before the turbine.</li>' +
      '<li>The pressure falls only slightly (a few per cent), but temperature and volume rise strongly.</li>' +
      '<li>The TAPS III combustor premixes fuel and air lean, which lowers the NOx emissions. Its inner and outer liners are made of ceramic matrix composite (CMC), which needs less cooling air.</li></ul>' +
      TIP('The highest temperature is in the combustor and at the turbine inlet. Turbine inlet temperature limits the thrust; EGT is measured further back because the gas at the turbine inlet is too hot to measure reliably.') },
  { t: 'Turbines and EGT', sub: 'HPT drives N2, LPT drives N1', preset: 'cut', wedge: 90, dir: 'side', eng: 'toga', lbl: 'stationen',
    body: '<p>A turbine is a compressor in reverse. Nozzle guide vanes accelerate the gas and turn it onto the turbine blades, which take energy out of it. Pressure and temperature fall from stage to stage. The labels show typical values at the stations.</p><ul>' +
      '<li><b>High-pressure turbine</b>: 2 stages, drives the high-pressure compressor through the N2 shaft. Its nozzle guide vanes and first-stage shrouds are CMC; the blades are cooled from inside with compressor air.</li>' +
      '<li><b>Turbine center frame</b>: leads the gas outwards to the larger low-pressure turbine.</li>' +
      '<li><b>Low-pressure turbine</b>: 6 stages, drives fan and booster through the N1 shaft. The blades of stages 5 and 6 are additively manufactured from titanium aluminide.</li>' +
      '<li><b>EGT</b> is measured in the turbine, not at the combustor exit, where it would be too hot.</li></ul>' +
      TIP('Across the nozzle guide vanes the gas speeds up; across the turbine, pressure and temperature drop. EGT rises with thrust, with outside air temperature and as the engine wears.') },
  { t: 'Two spools: N1 and N2', sub: 'Shafts and bearings', preset: 'n2', eng: 'idle', sel: 'n2',
    body: '<p>The engine has two independent rotating assemblies (spools) on concentric shafts. They turn at different speeds and are linked only by the air that flows through them.</p><ul>' +
      '<li><b>N1, low-pressure spool</b>: fan, booster and low-pressure turbine. 100 % = 2,355 rpm.</li>' +
      '<li><b>N2, high-pressure spool</b>: high-pressure compressor and turbine. 100 % = 9,561 rpm, about four times as fast as the fan. The starter turns N2, and N2 drives the accessory gearbox.</li>' +
      '<li>The long N1 shaft runs inside the hollow N2 shaft. Ball bearings take the axial thrust, roller bearings allow for thermal growth.</li></ul>' +
      TIP('Two spools let each part turn at its best speed: the large fan slowly, the small high-pressure compressor fast. This allows a high pressure ratio without surge and makes starting easier, because the starter only has to turn the N2 spool.'),
    acts: [['N1 spool', preset('n1')], ['N2 spool', preset('n2')], ['Whole engine', preset('cut')]] },
  { t: 'Engine start', sub: 'The automatic start sequence', preset: 'cut', dir: 'home', eng: 'off',
    w: '<p>The FADEC runs the start automatically. The thresholds in the model are approximate:</p><ul>' +
      '<li>The <b>starter air valve</b> opens. Air from the APU drives the air turbine starter, which turns the N2 spool through the accessory gearbox and the radial shaft.</li>' +
      '<li>At about 15 % N2 the igniters switch on; at about 20 % N2 fuel is added.</li>' +
      '<li><b>Light-up</b>: the EGT rises quickly. An EGT that rises too high is a <i>hot start</i>; no EGT rise is a <i>no light-up</i>.</li>' +
      '<li>The engine accelerates with the help of the starter. At about 55 % N2 the igniters switch off, at about 60 % N2 the starter valve closes.</li>' +
      '<li>The engine settles at idle: N2 about 63 %, N1 about 20 %.</li></ul>',
    body: '<p>Press «Start the engine» and watch the values.</p><p class="ar-exam" id="live" style="font-variant-numeric:tabular-nums">–</p>' +
      TIP('On the ground the FADEC watches the automatic start and aborts it for a hot start, a hung start or no light-up. The starter turns only N2; N1 starts to turn once air flows through the engine.'),
    acts: [['Start the engine', startEngine], ['Shut down', () => { E.master = false; E.lever = 0; $('lever').value = 0; }]] },
  { t: 'Thrust reverser', sub: 'Cascade type, cold stream only', preset: 'full', dir: 'home', eng: 'idle',
    body: '<p>For landing the reverser turns the bypass air forwards. The translating sleeve moves aft and opens the cascades, while blocker doors close the bypass duct. The air leaves through the cascades, outwards and forwards.</p><ul>' +
      '<li>Only the cold bypass flow is reversed; the hot core jet still points aft.</li>' +
      '<li>Reverse is selected at idle on the ground; then reverse thrust is increased with the reverse thrust lever.</li>' +
      '<li>Reverse thrust works best at high speed and is reduced to idle at low speed so that the engine does not ingest its own exhaust and debris.</li></ul>' +
      TIP('The reverser is held by several independent locks so that it cannot deploy in flight. It works on the bypass flow only, which on a high-bypass engine carries most of the thrust.'),
    acts: [['Deploy reverser', () => { if (!E.revCmd) $('revBtn').click(); }], ['Maximum reverse', () => { if (!E.revCmd) $('revBtn').click(); E.lever = 1; $('lever').value = 100; }], ['Stow', () => { if (E.revCmd) $('revBtn').click(); }]] },
  { t: 'How big is it?', sub: 'The engine next to a person', preset: 'full', dir: 'home', eng: 'idle',
    body: '<p>The person in front of the intake is 1.80 m tall. Next to the GE9X the fan alone is almost twice as tall.</p><ul>' +
      '<li><b>Fan</b>: 3.40 m diameter.</li><li><b>Nacelle</b>: 4.67 m at its widest point, about 90 cm wider than the fuselage of a Boeing 737 (3.76 m).</li>' +
      '<li><b>Ground clearance</b>: on the Boeing 777-9 the nacelle hangs only about 85 cm above the ground.</li>' +
      '<li><b>Engine</b>: 5.69 m long and 9,630 kg without the nacelle.</li></ul>' +
      '<p>The switch «Scale figure» in the View tab (key G) shows or hides the person.</p>' +
      TIP('A larger fan moves more air at a lower jet speed: higher bypass ratio, better propulsive efficiency and less noise. The price is weight, drag of the larger nacelle and less ground clearance under the wing.') },
  { t: 'Stations and exam summary', sub: 'Where pressure, temperature and speed are highest', preset: 'cut', wedge: 90, dir: 'side', eng: 'toga', lbl: 'stationen',
    body: '<p>Engineers number the positions along the engine: these are the <b>stations</b>. The labels in the model show typical pressure and temperature at each station while the engine runs.</p><ul>' +
      '<li>Highest pressure: high-pressure compressor exit, combustor inlet (station 3).</li><li>Highest temperature: combustor and high-pressure turbine inlet (station 4).</li>' +
      '<li>Highest speed: exhaust nozzle (core jet).</li><li>Pressure loss in the combustor: small, a few per cent.</li>' +
      '<li>EGT, measured in the turbine: main temperature limit in the cockpit.</li><li>Thrust is set with N1; N2 is used for start and engine monitoring.</li></ul>' +
      TIP('Typical exam questions ask where pressure, temperature or velocity are highest, what drives the fan and why bypass engines are efficient. The two «Journey of an air parcel» lessons show all of this in motion.') }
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
    el: '#lessons', items: LES_ITEMS, key: 'ge9x', open: lesson,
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
