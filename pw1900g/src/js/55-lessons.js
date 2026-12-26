/* ====================== LEKTIONEN UND DIE REISE EINES LUFTTEILCHENS ====================== */
/* Richtwerte für Startschub, Standardtag auf Meereshöhe, am Boden: [Lage s in m, Druck in bar, Temperatur in °C, Geschwindigkeit in m/s].
   Lehrwerte, gerundet und plausibel aus Druckverhältnissen gerechnet; keine Herstellerdaten (das Gesamtdruckverhältnis des PW1900G ist nicht veröffentlicht). */
const PG = { s0: -1.4, f0: -0.05, ex: 3.12, r0b: 0.70 };   // Start der Reise, Fan-Eintritt, Austritt Kerndüse, Radius der Nebenstrom-Reise vor dem Einlauf
const JOURNEY = {
  core: {
    name: 'Core flow', sc: { p: 34, T: 1600, v: 450, V: 3 },
    K: [[-1.4, 1.01, 15, 10], [-0.90, 0.96, 12, 140], [-0.05, 0.92, 10, 170], [0.33, 1.35, 42, 160], [0.515, 1.33, 42, 150], [0.745, 3.4, 150, 150], [1.085, 3.35, 150, 135],
      [1.588, 32, 600, 120], [1.64, 31.5, 605, 45], [1.875, 30.5, 1550, 150], [2.03, 9.5, 1010, 210], [2.25, 8.8, 965, 200], [2.53, 1.5, 545, 250],
      [2.765, 1.45, 540, 240], [3.12, 1.01, 485, 400], [3.8, 1.01, 475, 380]],
    zones: [[-0.90, -0.05, 'Intake'], [-0.05, 0.33, 'Fan'], [0.33, 0.745, 'LPC'], [0.745, 1.085, 'CIC'], [1.085, 1.588, 'HPC'], [1.588, 1.875, 'CC'], [1.875, 2.03, 'HPT'], [2.03, 2.53, 'LPT'], [2.53, 3.12, 'Noz.']],
    st: [
      [-1.4, -0.90, '0', 'In front of the engine', 'The parcel starts as still air in front of the engine. At take-off thrust the fan draws in a few hundred kilograms of air every second. As the air is sucked towards the intake it speeds up, and its pressure and temperature fall a little: what the air gains in speed, it loses in pressure (Bernoulli).'],
      [-0.90, -0.05, '1–2', 'Intake', 'The intake guides the air evenly and without swirl to the fan. In flight it works as a diffuser: the duct widens, the air slows down and its pressure rises before the fan (ram rise). On the ground at take-off it is the other way round: the fan sucks the air in, so at the fan face the pressure is slightly below ambient.'],
      [-0.05, 0.33, '2', 'Fan', 'The fan blades do work on the air: pressure and temperature rise. Near the hub, where the parcel flows, the blades move slowly and add less pressure than at the tip. Behind the fan the flow splits at the flow splitter: about 12 parts go outside into the bypass duct, 1 part goes inside into the core (bypass ratio 12 : 1). Our parcel takes the inner path.'],
      [0.33, 0.745, '2–2.5', 'Gearbox housing and low-pressure compressor', 'The parcel passes the struts of the fan intermediate case, which hold the gearbox in the middle, and enters the three-stage low-pressure compressor. It turns with the fast low-pressure shaft, not with the slow fan, so three stages are enough to raise the pressure more than two and a half times.'],
      [0.745, 1.085, '2.5', 'Intermediate case and 2.5 bleed', 'The gooseneck duct of the compressor intermediate case leads the air inwards to the smaller high-pressure compressor. At low power the annular 2.5 bleed valve opens here and lets part of the air escape into the bypass duct, so that the low-pressure compressor does not surge. At take-off it is closed.'],
      [1.085, 1.588, '2.5–3', 'High-pressure compressor', 'Eight stages on the N2 shaft squeeze the air about ten times more. Compression alone heats it to about 600 °C. The blades get shorter from stage to stage because the denser air needs less flow area. The parcel now has the highest pressure in the engine, and the same mass of air takes up only about a tenth of its original volume.'],
      [1.588, 1.875, '3–4', 'Diffuser and combustor', 'A diffuser first widens the duct: the air slows down so that the flame is not blown out. In the TALON X combustor the fuel burns rich at the front, is quickly mixed with air and burns out lean, which keeps nitrogen oxides low. The pressure drops only a few per cent, but the temperature jumps to about 1,550 °C and the volume more than doubles.'],
      [1.875, 2.03, '4–4.5', 'High-pressure turbine', 'Nozzle guide vanes accelerate the hot gas and turn it onto the turbine blades. Two stages take energy out of the gas to drive the high-pressure compressor through the N2 shaft, so pressure and temperature fall steeply. This is the hottest place where metal parts turn; vanes and blades are cooled from the inside with compressor air.'],
      [2.03, 2.53, '4.5–5', 'Intermediate case and low-pressure turbine', 'The turbine intermediate case leads the gas outwards; temperature probes behind the high-pressure turbine measure the ITT that the crew sees. Then three fast stages take most of the remaining energy out of the gas to drive the low-pressure compressor and, through the gearbox, the fan.'],
      [2.53, 3.12, '5', 'Exhaust case and nozzle', 'The struts of the turbine exhaust case straighten the flow. The core nozzle turns the remaining pressure into speed: the gas leaves at roughly 400 m/s and ambient pressure, still hot at about 480 °C.'],
      [3.12, 3.8, '', 'Core jet', 'The parcel leaves the engine much faster than it came in. This change of momentum is thrust: mass flow × (jet speed − intake speed). On a geared turbofan the core jet gives only a small part of the thrust; most of it comes from the bypass.']
    ]
  },
  byp: {
    name: 'Bypass flow', sc: { p: 1.6, T: 60, v: 350, V: 1.5 },
    K: [[-1.4, 1.01, 15, 10], [-0.90, 0.96, 12, 140], [-0.05, 0.92, 10, 170], [0.33, 1.4, 45, 175], [0.75, 1.39, 45, 150], [1.9, 1.37, 44, 150], [2.08, 1.01, 15, 270], [2.9, 1.01, 15, 260]],
    zones: [[-0.90, -0.05, 'Intake'], [-0.05, 0.33, 'Fan'], [0.33, 0.75, 'FEGV'], [0.75, 1.9, 'Duct'], [1.9, 2.08, 'Nozzle']],
    st: [
      [-1.4, -0.05, '0–2', 'Intake', 'Like every parcel, this one is drawn through the intake towards the fan. It speeds up on the way, and its pressure and temperature fall a little.'],
      [-0.05, 0.33, '2–14', 'Fan', 'The fan blades raise the pressure of the outer air to about 1.4 times ambient, and the temperature rises by about 30 °C. Because the gearbox lets the fan turn slowly, its pressure ratio is low and its blade tips are quiet. This parcel passes outside the flow splitter into the bypass duct.'],
      [0.33, 0.75, '14', 'Fan exit guide vanes', 'The fan leaves the air spinning. The fan exit guide vanes remove this swirl and turn the flow straight back, so that its energy goes into thrust. At the same time they carry the fan case.'],
      [0.75, 1.9, '14–18', 'Bypass duct', 'The cold air flows between the core cowl and the translating sleeves of the reverser. Pressure and temperature hardly change. For landing, blocker doors close this duct and the cascades send the air forwards.'],
      [1.9, 2.08, '18', 'Fan nozzle', 'The duct narrows to the fan nozzle. The pressure falls to ambient and the air accelerates to about 270 m/s. Because it expands, it also cools down again, almost to the outside temperature.'],
      [2.08, 2.9, '', 'Cold jet', 'The bypass jet is slower than the core jet, but it carries about 12 times more air. Accelerating a large mass a little is more efficient than accelerating a small mass a lot: this is why the bypass flow gives most of the thrust and why a large, slow fan saves fuel and noise.']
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
    const ri = FLOW.bIn(s), ro = FLOW.bOut(s); return s < -0.6 ? PG.r0b : (ri + ro) / 2;
  }
  /* Lage im Bild: auf der Schnittfläche oben (z = 0), die bei einem Längsschnitt von 180° zur Kamera zeigt */
  function pos(s, out) { let r = radius(s); if (mode === 'byp' && s < PG.f0) r = lerp(PG.r0b, (FLOW.bIn(PG.f0) + FLOW.bOut(PG.f0)) / 2, sstep(PG.s0, PG.f0, s)); if (mode === 'core' && s < PG.f0) r = lerp(0.2, (FLOW.cIn(PG.f0) + FLOW.cOut(PG.f0)) / 2, sstep(PG.s0, PG.f0, s)); return out.set(s, r, 0.01); }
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
    if (follow) { const g = camGoal(new T.Vector3()); flyTo(g.clone().addScaledVector(FDIR, PHONE.matches ? 3.6 : 2.9), g, dur); }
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
      s += dt * Math.max(0.07, v * 0.0024);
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
    const r = 0.042 * Math.cbrt(v.V);
    ball.position.copy(P); ball.scale.setScalar(r); rim.position.copy(P); rim.scale.setScalar(r);
    tcol(v.T, col); mBall.color.copy(col); rim.material.color.copy(col).lerp(new T.Color(0xffffff), 0.6);
    halo.position.copy(P); halo.scale.setScalar(Math.max(r * 6.5, 0.16)); mHalo.color.copy(col);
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
  if (m === 'off') { E.master = false; E.lit = E.fuel = E.ign = E.sav = E.starting = false; E.tFuel = 0; E.n1 = E.n2 = 0; E.itt = 15; E.ff = 0; E.heat = 0; E.lever = 0; }
  else {
    if (!E.lit || E.starting) { E.master = true; E.lit = true; E.fuel = true; E.starting = false; E.sav = E.ign = false; E.n2 = IDLE2; E.n1 = IDLE1; E.itt = 470; E.ff = 180; E.heat = 0.3; }
    E.master = true; E.lever = m === 'toga' ? TOGA : 0;
    for (let i = 0; i < 300; i++) stepEngine(0.05);
  }
  $('lever').value = Math.round(E.lever * 100); syncEngineUI(); dirty = true;
}
function startEngine() { engineTo('off'); stepEngine(0.05); E.master = true; dirty = true; }
let liveT = 0;
function liveTick(now) {
  const el = document.getElementById('live'); if (!el || now - liveT < 150) return; liveT = now;
  const on = [E.sav && 'starter valve open', E.ign && 'ignition', E.fuel && 'fuel'].filter(Boolean);
  el.innerHTML = '<b>' + esc($('phase').textContent) + '</b> · N2 ' + fmt(E.n2 * 100, 1) + ' % · N1 ' + fmt(E.n1 * 100, 1) + ' % · ITT ' + fmt(E.itt, 0) + ' °C · FF ' + fmt(Math.round(E.ff / 10) * 10, 0) + ' kg/h' + (on.length ? '<br>' + on.join(', ') : '');
}

/* ---------- Lektionen ---------- */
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
  { t: 'How a geared turbofan works', sub: 'Suck, squeeze, bang, blow, with a gearbox', preset: 'cut', dir: 'home', eng: 'idle',
    body: '<p>A jet engine is a gas turbine. It works in four steps like a piston engine, but all of them happen at the same time in different places along the engine (Brayton cycle):</p><ul>' +
      '<li><b>Intake</b> (suck): air flows in through the intake.</li><li><b>Compression</b> (squeeze): fan, low-pressure and high-pressure compressor raise the pressure.</li>' +
      '<li><b>Combustion</b> (bang): fuel burns continuously at almost constant pressure.</li><li><b>Expansion and exhaust</b> (blow): the turbines take energy out of the gas to drive the compressors and the fan; the nozzles turn the rest into speed.</li></ul>' +
      '<p>The PW1900G of the Embraer E190-E2 and E195-E2 is a <b>geared turbofan</b>: a two-spool, high-bypass engine with a <b>reduction gearbox</b> between the low-pressure shaft and the fan. The fan turns about three times slower than the shaft that drives it. That allows a large, slow, quiet fan and a fast, compact low-pressure turbine. About 12 kg of air pass the core for every kilogram that goes through it (bypass ratio 12 : 1).</p>' +
      TIP('Thrust = mass flow × change of velocity. A high bypass ratio gives a large mass flow with a moderate jet speed: better propulsive efficiency, lower fuel burn and less noise. The gearbox lets the fan and the low-pressure turbine each turn at their best speed.') },
  { t: 'Journey of an air parcel: core', sub: 'Pressure, temperature, speed and volume step by step', parcel: 'core', preset: 'cut', wedge: 180, eng: 'toga', lbl: 'aus', body: JOURNEY_BODY('core') },
  { t: 'Journey of an air parcel: bypass', sub: 'The cold stream that makes most of the thrust', parcel: 'byp', preset: 'cut', wedge: 180, eng: 'toga', lbl: 'aus', body: JOURNEY_BODY('byp') },
  { t: 'Fan and gearbox', sub: 'Why the fan turns slowly', preset: 'gear', eng: 'idle', sel: 'fdgs',
    body: '<p>A large fan must turn slowly, otherwise its blade tips go far beyond the speed of sound, which costs efficiency and makes noise. A low-pressure turbine, on the other hand, works best when it turns fast. On a conventional turbofan both sit on the same shaft and the speed is a compromise. The geared turbofan separates them with a gearbox.</p><ul>' +
      '<li><b>Star gearbox</b>: the sun gear sits on the low-pressure shaft, five star gears turn on journal bearings in a fixed carrier, and the ring gear drives the fan shaft.</li>' +
      '<li><b>Ratio 3.0625 : 1</b> (EASA type certificate): at the maximum N1 of 10,600 rpm the fan turns at 3,461 rpm.</li>' +
      '<li>Because the carrier stands still, the fan turns <b>opposite</b> to the low-pressure shaft. Watch it in the Run tab: the rpm row shows fan, N1 and N2.</li>' +
      '<li>The gearbox must be lubricated and cooled well; an auxiliary oil pump keeps the gears lubricated when the fan windmills in flight.</li></ul>' +
      TIP('In a geared turbofan the fan is driven by the low-pressure turbine through a reduction gearbox. The fan speed is lower than N1, while the low-pressure compressor still turns at N1.'),
    acts: [['Gearbox', preset('gear')], ['Whole engine', preset('cut')]] },
  { t: 'Low-pressure spool: fast and short', sub: 'Three compressor stages, three turbine stages', preset: 'n1', eng: 'idle', sel: 'lpt',
    body: '<p>The low-pressure spool consists of the low-pressure turbine, the long N1 shaft, the low-pressure compressor and the sun gear of the gearbox. Here it is shown with the fan, which it drives through the gearbox.</p><ul>' +
      '<li>The <b>low-pressure compressor</b> turns at N1, not at fan speed. With the higher blade speed three stages are enough.</li>' +
      '<li>The <b>low-pressure turbine</b> turns up to 10,600 rpm. A fast turbine extracts more work per stage, so three stages do the job of up to seven on an engine without a gearbox.</li>' +
      '<li>Fewer stages mean a shorter, lighter engine with fewer parts to maintain.</li></ul>' +
      TIP('N1 is the speed of the low-pressure spool. On a geared turbofan the fan speed is N1 divided by the gear ratio.'),
    acts: [['Low-pressure spool', preset('n1')], ['Whole engine', preset('cut')]] },
  { t: 'High-pressure compressor and bleed', sub: 'Variable vanes, 2.5 bleed and surge', preset: 'core', eng: 'idle', sel: 'hpc',
    body: '<p>An axial compressor works in stages. Each stage has a row of rotating blades (rotor) that adds energy and a row of fixed vanes (stator) that slows the air and turns the gained speed into pressure. The flow path narrows towards the rear because the air becomes denser.</p>' +
      '<p>The PW1900G has eight high-pressure stages on the N2 shaft. A compressor works well only close to its design speed. At low speed the front stages would stall: the flow breaks away from the blades, which can end in a <b>surge</b>, a flow reversal with bangs and flames. The engine prevents this with:</p><ul>' +
      '<li><b>Variable stator vanes</b>: the inlet guide vanes and the first three stator rows turn with speed. Press «Idle» and «Take-off» and watch them move.</li>' +
      '<li><b>2.5 bleed valve</b>: between the low- and high-pressure compressor an annular valve opens at low power and dumps air into the bypass duct.</li></ul>' +
      TIP('In an axial compressor the pressure rises in rotor and stator, while the axial speed stays roughly constant. Bleed valves and variable stator vanes protect the compressor against stall and surge at low speed and during acceleration.'),
    acts: [['Idle', () => engineTo('idle')], ['Take-off', () => { E.lever = TOGA; $('lever').value = Math.round(TOGA * 100); }]] },
  { t: 'Combustion chamber', sub: 'Rich burn, quick quench, lean burn', preset: 'core', eng: 'toga', sel: 'comb', focus: 'comb',
    body: '<p>The annular combustor sits between the high-pressure compressor and the high-pressure turbine. A diffuser first slows the air so that the flame stays stable. Fuel nozzles spray fuel into the swirlers of the dome; two igniter plugs light the mixture during start, after that the flame burns on its own.</p><ul>' +
      '<li>The TALON X combustor burns <b>rich</b> at the front, mixes in air very <b>quickly</b> through holes in the liner and burns out <b>lean</b>. The gas spends little time at the temperatures where nitrogen oxides form.</li>' +
      '<li>Air that does not take part in the combustion cools the liner walls and is mixed in downstream to bring the gas down to a temperature the turbine can stand.</li>' +
      '<li>The pressure falls only slightly, but temperature and volume rise strongly.</li></ul>' +
      TIP('The highest temperature is in the combustor and at the turbine inlet. Turbine inlet temperature limits the thrust; the temperature shown in the cockpit is measured further back because the gas at the turbine inlet is too hot to measure reliably.') },
  { t: 'Turbines and ITT', sub: 'HPT drives N2, LPT drives N1 and the fan', preset: 'cut', wedge: 90, dir: 'side', eng: 'toga', lbl: 'stationen',
    body: '<p>A turbine is a compressor in reverse. Nozzle guide vanes accelerate the gas and turn it onto the turbine blades, which take energy out of it. Pressure and temperature fall from stage to stage. The labels show typical values at the stations.</p><ul>' +
      '<li><b>High-pressure turbine</b>: 2 stages, drives the high-pressure compressor through the N2 shaft. Vanes and blades are cooled from inside with compressor air.</li>' +
      '<li><b>Low-pressure turbine</b>: 3 fast stages, drive the low-pressure compressor and, through the gearbox, the fan.</li>' +
      '<li><b>Active clearance control</b> blows bypass air onto the turbine cases so that the tip gaps stay small in cruise.</li>' +
      '<li><b>ITT</b> is the temperature limit the crew watches: at most 1,054 °C at take-off and 1,017 °C maximum continuous (EASA type certificate).</li></ul>' +
      TIP('Across the nozzle guide vanes the gas speeds up; across the turbine, pressure and temperature drop. ITT or EGT rises with thrust, with outside air temperature and as the engine wears.') },
  { t: 'Three speeds: fan, N1 and N2', sub: 'Shafts, bearings and directions of rotation', preset: 'n2', eng: 'idle', sel: 'n2',
    body: '<p>The engine has two spools on concentric shafts, and the gearbox adds a third speed for the fan.</p><ul>' +
      '<li><b>N2, high-pressure spool</b>: high-pressure compressor and turbine, up to 24,470 rpm. The starter turns N2, and N2 drives the accessory gearbox.</li>' +
      '<li><b>N1, low-pressure spool</b>: low-pressure compressor and turbine, up to 10,600 rpm. The long N1 shaft runs inside the hollow N2 shaft, in the opposite direction.</li>' +
      '<li><b>Fan</b>: N1 divided by 3.0625, up to 3,461 rpm, opposite to N1.</li>' +
      '<li>Seven bearings carry the three rotors. Ball and tapered roller bearings take the axial thrust, roller bearings allow for thermal growth.</li></ul>' +
      TIP('Several spools let each part turn at its best speed. Starting is easier because the starter only has to turn the N2 spool.'),
    acts: [['N1 spool', preset('n1')], ['N2 spool', preset('n2')], ['Whole engine', preset('cut')]] },
  { t: 'Engine start', sub: 'The automatic start sequence', preset: 'cut', dir: 'home', eng: 'off',
    w: '<p>The FADEC runs the start automatically. The thresholds in the model are approximated:</p><ul>' +
      '<li>The <b>starter air valve</b> opens. Air from the APU drives the air starter, which turns the N2 spool through the accessory gearbox and the tower shaft.</li>' +
      '<li>At about 13 % N2 the igniters switch on; at about 17 % N2 fuel is added.</li>' +
      '<li><b>Light-up</b>: the ITT rises quickly. An ITT that rises too high is a <i>hot start</i>; no rise is a <i>no light-up</i>. The start limit is 1,054 °C.</li>' +
      '<li>The engine accelerates with the help of the starter. At about 47 % N2 the igniters switch off, at about 50 % N2 the starter valve closes.</li>' +
      '<li>The engine settles at ground idle: N2 about 55 %, N1 about 15 %. The fan turns at about a third of N1.</li></ul>',
    body: '<p>Press «Start the engine» and watch the values.</p><p class="ar-exam" id="live" style="font-variant-numeric:tabular-nums">–</p>' +
      TIP('On the ground the FADEC watches the automatic start and aborts it for a hot start, a hung start or no light-up. The starter turns only N2; N1 and the fan start to turn once air flows through the engine.'),
    acts: [['Start the engine', startEngine], ['Shut down', () => { E.master = false; E.lever = 0; $('lever').value = 0; }]] },
  { t: 'Thrust reverser', sub: 'Cascade type, cold stream only', preset: 'full', dir: 'home', eng: 'idle',
    body: '<p>For landing the reverser turns the bypass air forwards. The translating sleeve moves aft and uncovers the cascades, while blocker doors close the bypass duct. The air leaves through the cascades, outwards and forwards.</p><ul>' +
      '<li>Only the cold bypass flow is reversed; the hot core jet still points aft.</li>' +
      '<li>Reverse is selected at idle on the ground; then reverse thrust is increased with the thrust lever.</li>' +
      '<li>Reverse thrust works best at high speed and is reduced to idle at low speed so that the engine does not ingest its own exhaust and debris.</li>' +
      '<li>On the PW1900G the reverser is part of the nacelle and is certified with the aircraft, not with the engine.</li></ul>' +
      TIP('The reverser is moved by actuators and held by several independent locks so that it cannot deploy in flight.'),
    acts: [['Deploy reverser', () => { if (!E.revCmd) $('revBtn').click(); }], ['Maximum reverse', () => { if (!E.revCmd) $('revBtn').click(); E.lever = 1; $('lever').value = 100; }], ['Stow', () => { if (E.revCmd) $('revBtn').click(); }]] },
  { t: 'Stations and exam summary', sub: 'Where pressure, temperature and speed are highest', preset: 'cut', wedge: 90, dir: 'side', eng: 'toga', lbl: 'stationen',
    body: '<p>Engineers number the positions along the engine: these are the <b>stations</b>. The labels in the model show typical pressure and temperature at each station while the engine runs.</p><ul>' +
      '<li>Highest pressure: high-pressure compressor exit, combustor inlet (station 3).</li><li>Highest temperature: combustor and high-pressure turbine inlet (station 4).</li>' +
      '<li>Highest speed: exhaust nozzle (core jet).</li><li>Pressure loss in the combustor: small, a few per cent.</li>' +
      '<li>ITT: main temperature limit in the cockpit.</li><li>Geared turbofan: the fan turns slower than N1, the low-pressure compressor at N1.</li></ul>' +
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
    el: '#lessons', items: LES_ITEMS, key: 'pw1900g', open: lesson,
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
