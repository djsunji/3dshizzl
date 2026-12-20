// Start: Teil wählen, Kameras, Schilder, Werte oben rechts, Menü (Vergleich, Regler, Grafik, Tabelle), Bedienung,
// hell/dunkel, Grösse, Bildschleife.

/* ---------- Schilder an festen Orten ---------- */
const lbRidge = label('Ridge', '', '#8a6d3b', () => ridgeTop(), () => SC && SC.kind === 'climb', 4);
const lbGlAp = label('Airport', GLX + ' NM from the engine failure', '#16a34a', () => V(GLX + 1.1, 0.4, 0), () => SC && SC.kind === 'glide', 4);
const lbRwy = label('Parallel runways', '', '#5a6b80', () => V(AIRP.position.x + RL * KM * 0.3, AIRP.position.y + 0.02, 0), () => SC && SC.kind === 'climb' && camera.position.distanceTo(controls.target) > 1.5, 7);
const lbFin = label('Destination', '', '#ffffff', () => V(SC.dist, 0.3, -laneSpan() - 4), () => SC && S.mode === 'ci', 6);

/* ---------- Teil wählen ---------- */
const MODE_VIEWS = {
  line: [['follow', 'Follow', 'Follow'], ['all', 'Overview', 'All'], ['side', 'From the side', 'Side'], ['top', 'From above', 'Top']],
  hold: [['all', 'Overview', 'All'], ['close', 'Close to one aircraft', 'Close'], ['top', 'From above', 'Top']],
  climb: [['auto', 'Auto camera', 'Auto'], ['follow', 'Follow', 'Follow'], ['side', 'From the side', 'Side'], ['all', 'Overview', 'All']],
  glide: [['side', 'From the side', 'Side'], ['all', 'Overview', 'All'], ['follow', 'Follow', 'Follow']],
};
const TAB_OF = { range: 'range', hold: 'hold', climb: 'cg', glide: 'cg', ci: 'ci' };
const CHARTS_OF = { range: ['drag', 'ff', 'sr', 'alt'], hold: ['ff', 'alt'], climb: ['xs', 'env'], glide: ['polar'], ci: ['cost'] };
const lastChart = { range: 'ff', hold: 'ff', climb: 'xs', glide: 'polar', ci: 'cost' };
let uiDirty = true, lastPanel = 0;
function setMode(m, view) {
  const prev = S.mode; S.mode = m || S.mode;
  if (prev !== S.mode) { S.t = 0; S.play = true; }
  if (!CHARTS_OF[S.mode].includes(S.chart)) S.chart = lastChart[S.mode];
  recompute();
  const L = MODE_VIEWS[SC.kind], v = view && L.some(x => x[0] === view) ? view : L[0][0];
  buildViews(); go(v); changed();
}
function refresh() { recompute(); changed(); }
function setTime(t) { S.t = clamp(t, 0, SC ? SC.T : 0); changed(); }
function changed() { uiDirty = true; dirty = true; lastPanel = 0; trailT = -1; }

/* ---------- Kameras ---------- */
function buildViews() {
  const L = MODE_VIEWS[SC.kind], seg = $('#camSeg'); if (seg._k === SC.kind) return; seg._k = SC.kind;
  seg.innerHTML = L.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
}
const phone = () => matchMedia('(max-width:820px)').matches;
const lead = () => SC.lanes.reduce((a, l) => (l.now && l.now.p.x > a ? l.now.p.x : a), 0);
// Mitte der Gruppe und ihre Ausdehnung (für «Follow»: alle Flugzeuge im Bild)
function pack() { const xs = SC.lanes.map(l => (l.now ? l.now.p.x : 0)), a = Math.min(...xs), b = Math.max(...xs); return { c: (a + b) / 2, w: b - a }; }
const camF = () => Math.max(phone() ? 1.25 : 1, 1.25 / Math.max(0.55, camera.aspect));
function camPose(id) {
  const f = camF(), far = (t, p) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(f)) });
  const k = SC.kind, span = laneSpan();
  if (k === 'climb') {
    const H = Yc(P().ob), b = RIDGE.position.y;
    if (id === 'auto') return filmPose();
    if (id === 'follow') { const t = followTarget() || V(-1, b, 0); return { t, p: t.clone().add(V(-1.0, 0.45, 2.6).multiplyScalar(f)) }; }
    if (id === 'side') { const t = V(OBX + 1, b + H * 0.7, 0); return { t, p: t.clone().add(V(0, 1.1, 15.5).multiplyScalar(f)) }; }
    const t = V(OBX * 0.6, b + H * 0.5, 0); return { t, p: t.clone().add(V(-8, 4.5, 10).multiplyScalar(f)) };
  }
  if (k === 'line') {
    const maxD = Math.max(...SC.lanes.map(l => l.run.D)), y = Math.max(...SC.lanes.map(l => l.y)), x = Math.max(lead(), 0);
    if (id === 'follow') { const k = pack(), d = Math.max(60, k.w * 0.9); return far(V(k.c + 6, y * 0.85, 0), V(k.c - d * 0.9, y + d * 0.42, span + d * 1.05)); }
    if (id === 'side') return far(V(maxD / 2, y * 0.6, 0), V(maxD / 2, y + maxD * 0.1, maxD * 0.95 + 60));
    if (id === 'top') return far(V(maxD / 2, 0, 0), V(maxD / 2 - 1, maxD * 0.95 + 40, 6));
    return far(V(maxD * 0.42, y * 0.6, 0), V(-maxD * 0.16, y + maxD * 0.16, maxD * 0.34 + 60));
  }
  if (k === 'hold') {
    const y = Math.max(...SC.lanes.map(l => l.y)), r = Math.max(...SC.lanes.map(l => l.leg + 2 * l.r));
    if (id === 'close') { const l = SC.lanes[S.sel] || SC.lanes[0]; return far(V(-l.leg / 2, l.y, l.z + l.r), V(-l.leg / 2 - 14, l.y + 8, l.z + l.r + 18)); }
    if (id === 'top') return far(V(-r / 2, 0, 0), V(-r / 2, 95 + span * 2.4, 2));
    return far(V(-r / 2, y * 0.45, span * 0.2), V(-r * 2.2 - 40, y + 26, span + 70));
  }
  // Gleitflug
  const maxX = Math.max(...SC.lanes.map(l => l.run.X)), base = 0, top = Y(P().fl);
  if (id === 'follow') { const l = SC.lanes[S.sel] || SC.lanes[0], p = l.now ? l.now.p : V(0, base, 0); return { t: p.clone(), p: p.clone().add(V(-10, 3, 16)) }; }
  if (id === 'side') { const cx = maxX / 2, cy = (base + top) / 2; return far(V(cx, cy, 0), V(cx, cy + maxX * 0.08, maxX * 1.15 + 6)); }
  return far(V(maxX * 0.5, (base + top) * 0.45, 0), V(-maxX * 0.35, top + maxX * 0.28, maxX * 0.85 + 5));
}
let tw = null;
function go(id, instant) {
  S.view = id; S.fOff = null;
  const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; dirty = true; return; }
  tw = { id, p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
  changed();
}
const autoCam = () => S.view === 'auto' && SC && SC.kind === 'climb';
const following = () => !tw && SC && (S.view === 'follow' || (S.view === 'close' && SC.kind === 'hold'));
// Wer die Kamera selbst dreht, übernimmt: aus «Auto» wird «Follow» mit dem gleichen Blick
controls.addEventListener('start', () => {
  if (!autoCam()) return;
  const ft = followTarget(true); S.view = 'follow'; S.fOff = ft ? controls.target.clone().sub(ft) : null; tw = null;
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === 'follow'));
});
function followTarget(raw) {
  if (SC.kind === 'line') { const y = Math.max(...SC.lanes.map(l => l.y)); return V(pack().c + 6, y * 0.85, 0); }
  if (SC.kind === 'climb') { const ps = SC.lanes.filter(l => l.now).map(l => l.now.p); if (!ps.length) return null; const c = V(0, 0, 0); ps.forEach(p => c.add(p)); c.multiplyScalar(1 / ps.length); c.z = 0; c.x += 0.3; if (!raw && S.fOff) c.add(S.fOff); return c; }
  const l = SC.lanes[S.sel] || SC.lanes[0]; return l.now ? (SC.kind === 'hold' ? V(-l.leg / 2, l.y, l.z + l.r) : l.now.p.clone()) : null;
}

// Kamerafahrt im Steigflug («Auto»): nah am Vy-Flugzeug beim Startlauf, darunter beim Abheben (das Fahrwerk fährt ein),
// dann zurück zu beiden Flugzeugen, zum Sattel, wenn sie ihn erreichen, und zuletzt von Süden über die ganze Bergkette.
// Schlüsselbilder nach der Zeit im Ablauf, dazwischen weich überblendet; nahe Bilder in Metern relativ zum Flugzeug.
const keyT = (l, x, fb) => { const a = l.run.at('x', x); return a ? l.tr + a.t + l.dl : fb; };
function filmPose() {
  const L = SC.lanes, lv = L[1] || L[0], lx = L[0], tr = lv.tr, t = S.t, f = camF(), m = KM;
  const pv = PLANES[1] && PLANES[1].out.visible ? PLANES[1].out.position.clone() : (lv.now ? lv.now.p.clone() : V(0, 0, 0));
  const px = PLANES[0] && PLANES[0].out.visible ? PLANES[0].out.position.clone() : pv.clone();
  const b = RIDGE.position.y, H = Yc(P().ob);
  const rel = (dx, dy, dz) => pv.clone().add(V(dx * m * f, dy * m, dz * m * f));
  const mid = pv.clone().lerp(px, 0.5);
  const s = sec => tr + sec / 3600;
  // Schlüsselbilder [Zeit, Kamera, Ziel]: Startlauf nah von Süden (Berge im Hintergrund), Abheben von hinten seitlich,
  // Fahrwerk fährt ein, dann hinter und über den Flugzeugen mit dem Grat voraus, am Grat auf Kammhöhe, zuletzt weit
  const K = [
    [0, rel(48, 3.2, 30), rel(-6, 4, -4)],
    [tr * 0.42, rel(-2, 3.5, 58), rel(4, 4.5, 0)],
    [tr * 0.9, rel(-40, 4, 70), rel(4, 5, 0)],
    [tr, rel(-55, 6, 74), rel(4, 6, 0)],
    [s(9), rel(-95, 14, 62), rel(6, 0, 0)],
    [s(22), rel(-210, 45, 95), rel(15, -10, -5)],
    [s(40), pv.clone().add(V(-0.55 * f, 0.10, 0.65 * f)), pv.clone().lerp(px, 0.35).add(V(0.35, -0.03, 0))],
    // Vy zum Grat: von hinten mitfliegen, Kamera knapp über Kammhöhe: der Kamm ist eine Linie, Vy bleibt darunter (rot)
    [SC.tV - 16 / 3600, V(pv.x - 1.25 * f, b + H * 1.07, pv.z + 0.45 * f), V(pv.x + 0.6, b + H * 0.97, pv.z - 0.1)],
    [SC.tV + 4 / 3600, V(pv.x - 1.0 * f, b + H * 1.05, pv.z + 0.45 * f), V(pv.x + 0.6, b + H * 0.98, pv.z - 0.1)],
    // dann zu Vx: es kommt knapp über den Kamm
    [SC.tX - 12 / 3600, V(px.x - 1.1 * f, b + H * 1.1, px.z + 0.5 * f), V(px.x + 0.6, b + H * 1.0, px.z - 0.05)],
    [SC.tX + 5 / 3600, V(px.x - 0.9 * f, b + H * 1.12, px.z + 0.55 * f), V(px.x + 0.7, b + H * 1.03, px.z)],
    [SC.T, mid.clone().add(V(-3.2 * f, 0.5, 2.6 * f)), mid.clone().add(V(0.3, -0.4, 0))],
  ];
  for (let k = 1; k < K.length; k++) K[k][0] = Math.max(K[k][0], K[k - 1][0] + 3 / 3600);
  let k = 0; while (k < K.length - 2 && t > K[k + 1][0]) k++;
  const u = clamp((t - K[k][0]) / (K[k + 1][0] - K[k][0]), 0, 1);
  // Catmull-Rom durch die Schlüsselbilder: fliessend, ohne Halt an jedem Bild
  const cr = (j) => { const A = K[Math.max(0, k - 1)][j], B = K[k][j], C2 = K[k + 1][j], D = K[Math.min(K.length - 1, k + 2)][j], u2 = u * u, u3 = u2 * u;
    return B.clone().multiplyScalar(2).add(C2.clone().sub(A).multiplyScalar(u)).add(A.clone().multiplyScalar(2).sub(B.clone().multiplyScalar(5)).add(C2.clone().multiplyScalar(4)).sub(D).multiplyScalar(u2))
      .add(A.clone().negate().add(B.clone().multiplyScalar(3)).sub(C2.clone().multiplyScalar(3)).add(D).multiplyScalar(u3)).multiplyScalar(0.5); };
  return { p: cr(1), t: cr(2) };
}
// Kamera im Steigflug nie unter das Gelände
function clampCam() {
  if (!SC || SC.kind !== 'climb') return;
  const g = terrainY(camera.position.x, camera.position.z) + (ridgeH && ridgeH(camera.position.x, camera.position.z) > 0 ? 0.012 : 0.0025);
  if (camera.position.y < g) camera.position.y = g;
}

/* ---------- Werte je Bahn ---------- */
function nowText(l) {
  const a = l.now ? l.now.a : null; if (!a) return ['', ''];
  if (S.mode === 'ci') return [nmS(a.d), tS(a.t) + ' · ' + tonS(l.o.fuel - a.fuel)];
  if (SC.kind === 'line') return [nmS(a.d), a.done ? 'fuel gone' : tonS(a.fuel) + ' left'];
  if (SC.kind === 'hold') return [tS(a.t), a.done ? 'fuel gone' : tonS(a.fuel) + ' left'];
  if (SC.kind === 'climb') return a.gnd ? ['Take-off roll', Math.round(a.v) + ' kt'] : [ftS(a.h), nmS(a.x)];
  return [ftS(a.h), a.x.toFixed(0) + ' NM'];
}
const HEAD = { line: ['Flown', 'Fuel'], ci: ['Flown', 'Time · fuel used'], hold: ['Time', 'Fuel'], climb: ['Altitude', 'Distance'], glide: ['Altitude', 'Distance'] };
const hudTab = $('#hudTab');
function hudHtml() {
  if (!SC) return '';
  const h = HEAD[S.mode === 'ci' ? 'ci' : SC.kind];
  return `<tr><th></th><th>${h[0]}</th><th>${h[1]}</th></tr>` + SC.lanes.map((l, i) => { const v = nowText(l); return `<tr><td><span class="lane" style="--c:${LANE_C[i]}"></span>${l.n}</td><td class="big">${v[0]}</td><td>${v[1]}</td></tr>`; }).join('');
}
const HUD_T = { range: 'Same fuel: how far?', hold: 'Same fuel: how long?', climb: 'Vx or Vy?', glide: 'Gliding without engines', ci: 'Same leg: time or fuel?' };
const callEl = $('#call');
function verdict() {
  // Steigflug: am Grat kurz melden, wer drüber kommt und wer darunter bleibt
  if (SC && S.mode === 'climb' && S.t < SC.T - 1e-6) {
    for (let i = 0; i < SC.lanes.length; i++) {
      const l = SC.lanes[i], tl = i ? SC.tV : SC.tX, a = l.run.at('x', OBX);
      if (!a || Math.abs(S.t - tl) * 3600 > 7) continue;
      return a.h - P().h0 >= P().ob ? { k: 'green', s: 'At the ridge', b: l.n + ' clears the ridge' } : { k: 'red', s: 'At the ridge', b: l.n + ' is below the ridge' };
    }
  }
  if (!SC || S.t < SC.T - 1e-6) return null;
  const L = SC.lanes, by = f => L.reduce((a, l) => (f(l) > f(a) ? l : a), L[0]);
  if (S.mode === 'range') { const w = by(l => l.run.D); return { k: 'green', s: 'Farthest', b: w.n + (L.filter(l => l.n === w.n).length > 1 ? ' · ' + w.s : '') + ': ' + nmS(w.run.D) }; }
  if (S.mode === 'hold') { const w = by(l => l.run.T); return { k: 'green', s: 'Longest in the hold', b: w.n + ': ' + tS(w.run.T) }; }
  if (S.mode === 'glide') { const w = by(l => l.run.X), t = by(l => l.run.T); return { k: 'green', s: 'Farthest · longest', b: w.n + ' ' + nmS(w.run.X) + ' · ' + t.n + ' ' + tS(t.run.T) }; }
  if (S.mode === 'climb') { const a = L[0].run.at('x', OBX), b = L[1].run.at('x', OBX); return { k: 'blue', s: 'At the ridge', b: 'Vx ' + (a ? ftS(a.h - P().h0) : '—') + ' · Vy ' + (b ? ftS(b.h - P().h0) : '—') + ' above the aerodrome' }; }
  if (S.mode === 'ci') { const f = L.reduce((a, l) => (l.run.T < a.run.T ? l : a)), s = L.reduce((a, l) => (l.run.used < a.run.used ? l : a)); return { k: 'blue', s: 'Same ' + nmS(P().dist), b: 'Fastest ' + f.n + ' ' + tS(f.run.T) + ' · least fuel ' + s.n }; }
  return null;
}
function updCall() {
  const k = verdict(), key = k ? k.k + k.s + k.b : '';
  if (callEl._k === key) return; callEl._k = key;
  callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : '';
}

/* ---------- Menü: Vergleich, Tabellen ---------- */
const CMP = {
  range: [['speed', 'Speeds', 'VMD, MRC, LRC, fast'], ['alt', 'Levels', 'low to high'], ['wind', 'Wind', 'speed for the wind'], ['mass', 'Mass', 'light to heavy']],
  hold: [['speed', 'Speeds', 'slow to fast'], ['alt', 'Levels', 'low to high'], ['mass', 'Mass', 'light to heavy']],
};
function cmpHtml(m) { return CMP[m].map(([k, n, s]) => `<button type="button" data-cmp="${k}">${n}<small>${s}</small></button>`).join(''); }
$('#cmpR').innerHTML = cmpHtml('range'); $('#cmpH').innerHTML = cmpHtml('hold');
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }
const dot = i => `<i style="--c:${LANE_C[i]}"></i>`;
function resTable() {
  if (!SC) return '';
  const L = SC.lanes, best = (f, s) => L.reduce((a, l) => (f(l) * s > f(a) * s ? l : a), L[0]);
  const spd = l => { const r = l.run.pts[0]; return ktS(r.ve) + (r.M > 0.5 ? '<small>' + mS(r.M) + '</small>' : ''); };
  if (S.mode === 'range') {
    const w = best(l => l.run.D, 1), q = best(l => l.run.T, 1);
    return '<tr><th>Lane</th><th>IAS</th><th>Fuel flow</th><th>Distance</th><th>Time</th></tr>' + L.map((l, i) => `<tr><td>${dot(i)}${l.n}<small>${l.s}</small></td><td>${spd(l)}</td><td>${fmt(l.run.ff0)} kg/h</td><td class="${l === w ? 'win' : ''}">${nmS(l.run.D)}</td><td class="${l === q ? 'win' : ''}">${tS(l.run.T)}</td></tr>`).join('');
  }
  if (S.mode === 'hold') {
    const w = best(l => l.run.T, 1);
    return '<tr><th>Lane</th><th>IAS</th><th>Fuel flow</th><th>Endurance</th></tr>' + L.map((l, i) => `<tr><td>${dot(i)}${l.n}<small>${l.s}</small></td><td>${spd(l)}</td><td>${fmt(l.run.ff0)} kg/h</td><td class="${l === w ? 'win' : ''}">${tS(l.run.T)}</td></tr>`).join('');
  }
  if (S.mode === 'climb') {
    const p = P(), at = l => l.run.at('x', OBX), t10 = l => l.run.top ? l.run.T : null;
    const hi = best(l => (at(l) ? at(l).h : 0), 1), fa = best(l => -(t10(l) || 99), 1);
    return '<tr><th>Lane</th><th>IAS</th><th>Gradient</th><th>Rate</th><th>At the ridge</th><th>To +10,000 ft</th></tr>' + L.map((l, i) => { const a = at(l), t = t10(l); return `<tr><td>${dot(i)}${l.n}</td><td>${ktS(l.run.ve0)}</td><td>${(l.run.gam0 * 100).toFixed(1)} %</td><td>${fmt(l.run.roc0 / FT * 60)} ft/min</td><td class="${l === hi ? 'win' : ''}${a && a.h - p.h0 < p.ob ? ' bad' : ''}">${a ? ftS(a.h - p.h0) : '—'}</td><td class="${l === fa && t ? 'win' : ''}">${t ? tS(t) : 'ceiling ' + ftS(l.run.H)}</td></tr>`; }).join('');
  }
  if (S.mode === 'glide') {
    const w = best(l => l.run.X, 1), q = best(l => l.run.T, 1);
    return '<tr><th>Lane</th><th>IAS</th><th>L/D</th><th>Sink</th><th>Distance</th><th>Time</th></tr>' + L.map((l, i) => `<tr><td>${dot(i)}${l.n}</td><td>${ktS(l.run.ve0)}</td><td>${l.run.ld0.toFixed(1)}</td><td>${fmt(l.run.sink0 / FT * 60)} ft/min</td><td class="${l === w ? 'win' : ''}">${nmS(l.run.X)}</td><td class="${l === q ? 'win' : ''}">${tS(l.run.T)}</td></tr>`).join('');
  }
  const f = best(l => -l.run.T, 1), s = best(l => -l.run.used, 1);
  return '<tr><th>Lane</th><th>Mach</th><th>Time</th><th>Fuel used</th></tr>' + L.map((l, i) => `<tr><td>${dot(i)}${l.n}<small>${l.s}</small></td><td>${mS(l.run.M0)}</td><td class="${l === f ? 'win' : ''}">${tS(l.run.T)}</td><td class="${l === s ? 'win' : ''}">${kgS(l.run.used * 1000)}</td></tr>`).join('');
}
function capText() {
  const p = P(), jet = isJet();
  if (S.mode === 'range') {
    if (S.chart === 'drag') return jet ? 'Total drag is least at VMD, where parasite and induced drag are equal. Below VMD the aircraft is speed unstable: slower means more drag. The jet flies for range faster than VMD (MRC), where wave drag starts to rise.' : 'For the propeller aircraft VMD gives maximum range, VMP (slower) maximum endurance. Below VMD the aircraft is speed unstable.';
    if (S.chart === 'ff') return p.wind || p.cmp === 'wind' ? 'Ground miles per kilogram are greatest where a line from the wind speed on the speed axis just touches the fuel-flow curve. A headwind moves the start to the right: fly faster. A tailwind moves it left: fly slower.' : 'The lowest point gives the longest time (endurance). The tangent from the origin touches the curve where speed ÷ fuel flow is greatest: maximum range.';
    if (S.chart === 'sr') return 'Specific range = true airspeed ÷ fuel flow (NM per tonne). Long-range cruise gives up 1 % of it for a few percent more speed.';
    return jet ? 'The jet gets more miles per tonne the higher it flies, up to its optimum level. A heavier aircraft has a lower optimum level; as fuel burns, it steps up.' : 'For the propeller aircraft the best range hardly changes with level; higher it flies faster at the same IAS.';
  }
  if (S.mode === 'hold') return S.chart === 'ff' ? (jet ? 'Endurance needs the least fuel per hour. For the jet that is the speed for minimum drag (VMD), because fuel flow follows thrust = drag.' : 'For the propeller aircraft fuel flow follows power, so the least fuel per hour is at the speed for minimum power (VMP), slower than VMD.') : 'With the same holding fuel, the jet stays up longer the higher it holds (colder air, better engine efficiency at higher thrust settings). The propeller aircraft stays up longest low down, where the power required is least.';
  if (S.mode === 'climb') return S.chart === 'xs' ? (jet ? 'Climb gradient follows excess thrust (thrust − drag) ÷ weight: best at Vx, which for a jet is about VMD. Rate of climb follows excess power: best at Vy, faster than Vx.' : 'For the propeller aircraft thrust falls with speed, so Vx is slower than VMD; Vy lies near VMD.') : 'With height, Vx (IAS) rises a little and Vy falls. At the absolute ceiling they meet: there is only one speed left, and the rate of climb is zero.';
  if (S.mode === 'glide') return 'Sink rate against true airspeed. The least sink (longest time) is at VMP. The flattest glide (farthest) is where the line from the origin just touches the polar: VMD. With wind, start the line at the wind speed: in a headwind fly faster.';
  return 'Fuel cost per NM is least at MRC (CI 0). Time cost per NM falls as speed rises. The total is least at the ECON speed: higher cost index, faster.';
}

/* ---------- Bedienung ---------- */
function bindSlider(id, mode, key, after) {
  $(id).addEventListener('input', e => { S[mode][key] = +e.target.value; if (S.mode !== mode) setMode(mode); else refresh(); setTime(0); S.play = true; if (after) after(); syncUi(); });
}
bindSlider('#rFuel', 'range', 'fuel'); bindSlider('#rM', 'range', 'm'); bindSlider('#rFL', 'range', 'fl'); bindSlider('#rW', 'range', 'wind'); bindSlider('#rT', 'range', 'dT');
bindSlider('#hFuel', 'hold', 'fuel'); bindSlider('#hM', 'hold', 'm'); bindSlider('#hFL', 'hold', 'fl');
bindSlider('#cM', 'climb', 'm'); bindSlider('#cH', 'climb', 'h0'); bindSlider('#cT', 'climb', 'dT'); bindSlider('#cO', 'climb', 'ob');
bindSlider('#gM', 'glide', 'm'); bindSlider('#gFL', 'glide', 'fl'); bindSlider('#gW', 'glide', 'wind');
bindSlider('#iC', 'ci', 'ci'); bindSlider('#iD', 'ci', 'dist'); bindSlider('#iM', 'ci', 'm'); bindSlider('#iFL', 'ci', 'fl'); bindSlider('#iW', 'ci', 'wind');
$('#cOei').addEventListener('change', e => act('oei:' + (e.target.checked ? 1 : 0)));
$$('[data-ac]').forEach(b => b.addEventListener('click', () => act('ac:' + b.dataset.ac)));
$$('#cmpR [data-cmp]').forEach(b => b.addEventListener('click', () => act('range:' + b.dataset.cmp)));
$$('#cmpH [data-cmp]').forEach(b => b.addEventListener('click', () => act('hold:' + b.dataset.cmp)));
$$('#cgSeg [data-m]').forEach(b => b.addEventListener('click', () => act('mode:' + b.dataset.m)));
$$('[data-ch]').forEach(b => b.addEventListener('click', () => act('chart:' + b.dataset.ch)));
$$('#ciBtns [data-ci]').forEach(b => b.addEventListener('click', () => act('ci:' + b.dataset.ci)));
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && S.t >= SC.T - 1e-6) setTime(0); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#restartBtn').addEventListener('click', () => { setTime(0); S.play = true; syncUi(); });
const tSl = $('#tSl');
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value * SC.T); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
// Flugzeug wechseln: Werte des anderen Flugzeugs, Grenzen der Regler
function setAc(ac) {
  if (S.ac === ac) return; S.ac = ac;
  const d = AC_DEF[ac]; for (const m of Object.keys(d)) Object.assign(S[m], d[m]);
  if (ac === 'dash' && S.range.cmp === 'wind') S.range.wind = -40;
}
function wS(w) { return w === 0 ? 'calm' : w > 0 ? w + ' kt tailwind' : -w + ' kt headwind'; }
function dTS(d) { return 'ISA ' + (d < 0 ? '−' : '+') + Math.abs(d) + ' °C'; }
function setSl(id, v, min, max, step) { const e = $(id); if (min != null) { e.min = min; e.max = max; if (step) e.step = step; } e.value = v; }
function syncUi() {
  const jet = isJet(), A = ACS[S.ac], r = S.range, h = S.hold, c = S.climb, g = S.glide, i = S.ci;
  $$('[data-ac]').forEach(b => b.setAttribute('aria-pressed', b.dataset.ac === S.ac));
  $$('#cmpR [data-cmp]').forEach(b => b.setAttribute('aria-pressed', b.dataset.cmp === r.cmp));
  $$('#cmpH [data-cmp]').forEach(b => b.setAttribute('aria-pressed', b.dataset.cmp === h.cmp));
  $$('#cgSeg [data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === (S.mode === 'glide' ? 'glide' : 'climb')));
  $('#climbBox').hidden = S.mode === 'glide'; $('#glideBox').hidden = S.mode !== 'glide';
  $$('[data-ch]').forEach(b => b.setAttribute('aria-pressed', b.dataset.ch === S.chart));
  $$('#ciBtns [data-ci]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.ci === i.ci));
  const mm = [A.mMin, A.mMax], mStep = jet ? 1 : 0.5, flMax = jet ? 41000 : 25000, fMax = jet ? 20 : 4.5;
  setSl('#rFuel', r.fuel, jet ? 2 : 0.5, fMax, jet ? 0.5 : 0.1); setOut('#rFuelO', tonS(r.fuel));
  setSl('#rM', r.m, ...mm, mStep); setOut('#rMO', r.m + ' t'); $('#rM').disabled = r.cmp === 'mass';
  setSl('#rFL', r.fl, jet ? 10000 : 3000, flMax); setOut('#rFLO', flS(r.fl)); $('#rFL').disabled = r.cmp === 'alt';
  setSl('#rW', r.wind); setOut('#rWO', r.cmp === 'wind' && !r.wind ? 'set a wind' : wS(r.wind));
  setSl('#rT', r.dT); setOut('#rTO', dTS(r.dT));
  setSl('#hFuel', h.fuel, jet ? 1 : 0.3, jet ? 8 : 2.5, 0.1); setOut('#hFuelO', tonS(h.fuel));
  setSl('#hM', h.m, ...mm, mStep); setOut('#hMO', h.m + ' t'); $('#hM').disabled = h.cmp === 'mass';
  setSl('#hFL', h.fl, 3000, jet ? 39000 : 25000); setOut('#hFLO', flS(h.fl)); $('#hFL').disabled = h.cmp === 'alt';
  setSl('#cM', c.m, ...mm, mStep); setOut('#cMO', c.m + ' t'); setSl('#cH', c.h0); setOut('#cHO', c.h0 ? ftS(c.h0) : 'sea level');
  setSl('#cT', c.dT); setOut('#cTO', dTS(c.dT)); setSl('#cO', c.ob); setOut('#cOO', ftS(c.ob) + ' above the aerodrome'); $('#cOei').checked = c.n === 1;
  setSl('#gM', g.m, ...mm, mStep); setOut('#gMO', g.m + ' t'); setSl('#gFL', g.fl, 10000, jet ? 39000 : 25000); setOut('#gFLO', flS(g.fl)); setSl('#gW', g.wind); setOut('#gWO', wS(g.wind));
  setSl('#iC', i.ci); setOut('#iCO', i.ci + ' kg/min'); setSl('#iD', i.dist); setOut('#iDO', nmS(i.dist)); setSl('#iM', i.m); setOut('#iMO', i.m + ' t'); setSl('#iFL', i.fl); setOut('#iFLO', flS(i.fl)); setSl('#iW', i.wind); setOut('#iWO', wS(i.wind));
  $$('#chSegR [data-ch]').forEach(b => { if (b.dataset.ch === 'ff') b.textContent = jet ? 'Fuel flow' : 'Fuel flow'; });
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  tSl.value = SC ? S.t / (SC.T || 1) : 0;
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  setOut('#hudT', HUD_T[S.mode] + ' · ' + (S.mode === 'ci' ? 'A321neo' : ACN()));
  if (LES) LES.refresh();
  uiDirty = true; lastPanel = 0;
}
function buildInfo() {
  const sp = [['Jet: maximum endurance', 'VMD'], ['Jet: maximum range', 'MRC ≈ 1.32 VMD (TAS), Mach-limited'], ['Propeller: maximum endurance', 'VMP ≈ 0.76 VMD'], ['Propeller: maximum range', 'VMD'], ['Long-range cruise', '99 % of max range'],
    ['Jet: Vx · Vy', 'VMD · faster'], ['Glide: farthest · longest', 'VMD · VMP'], ['Headwind', 'fly faster for range'], ['Cost index', 'time cost ÷ fuel cost (kg/min)'], ['CI 0 · CI max', 'MRC · near VMO/MMO']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; });
  dirty = true; uiDirty = true;
}
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); changed(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0, sortN = 0;
const PANEL_CV = { range: '#cvR', hold: '#cvH', climb: '#cvC', glide: '#cvG', ci: '#cvI' }, PANEL_TB = { range: '#tblR', hold: '#tblH', climb: '#tblC', glide: '#tblG', ci: '#tblI' }, PANEL_CAP = { range: '#capR', hold: '#capH', climb: '#capC', glide: '#capG', ci: '#capI' };
function drawPanels(now) {
  if (now - lastPanel < 700) return; lastPanel = now;
  if ($(`[data-panel=${TAB_OF[S.mode]}]`).hidden || !SC) return;
  const key = S.mode + JSON.stringify(P()) + S.ac + S.chart + isDark() + (SC.lanes[0] && SC.lanes[0].run.T);
  if (drawPanels._k !== key) { drawPanels._k = key; try { CHARTS[S.mode]($(PANEL_CV[S.mode])); } catch (e) { console.error('chart', e); } setOut(PANEL_TB[S.mode], resTable()); setOut(PANEL_CAP[S.mode], capText()); }
}
function tick(now) {
  requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (S.play && SC) { S.t = Math.min(SC.T, S.t + dt * (SC.rate ? SC.rate(S.t) : SC.T / SC.play)); if (S.t >= SC.T) { S.play = false; syncUi(); } uiDirty = true; }
  placePlanes(); spinFans(dt); blink(now);
  if (tw) {
    if (tw.id === 'auto' && autoCam()) { const c = filmPose(); tw.p1 = c.p; tw.t1 = c.t; }
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e);
    if (u >= 1) tw = null; clampCam(); camera.lookAt(controls.target);
  } else if (autoCam()) {
    const c = filmPose(); camera.position.copy(c.p); controls.target.copy(c.t); clampCam(); camera.lookAt(c.t);
  } else {
    if (following()) { const t = followTarget(); if (t) { const d = t.sub(controls.target); controls.target.add(d); camera.position.add(d); } }
    clampCam();
    controls.update();
  }
  // Nah- und Fernebene nach Abstand (vom Flugplatz bis zum Horizont)
  const cd = camera.position.distanceTo(controls.target), nr = clamp(cd * 0.002, 0.0005, 2), fr = Math.max(3000, cd * 30);
  if (Math.abs(camera.near - nr) / nr > 0.2 || camera.far !== fr) { camera.near = nr; camera.far = fr; camera.updateProjectionMatrix(); }
  setFog(); scalePlanes(); scaleEnds(); buildTrails();
  // Linien (Spur, Plan) blenden aus, wenn die Kamera nah bei einem Flugzeug ist: Nahaufnahmen ohne Striche durchs Bild
  const lo = SC && SC.kind === 'climb' ? smooth(nearPlane(), 0.12, 0.5) : 1;
  trailMesh.material.uniforms.uO.value = lo; planMesh.material.uniforms.uO.value = lo; trailX.material.uniforms.uO.value = lo;
  if (++sortN % 6 === 0) CLOUD.sort(camera);
  dirty = true;
  if (now - lastUi > 200 || uiDirty) {
    lastUi = now; uiDirty = false;
    const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } hudTab.hidden = !hh;
    setOut('#hudCap', '');
    if (SC) {
      const a = SC.lanes[0] && SC.lanes[0].now; setOut('#tOut', tS(S.t));
      if (document.activeElement !== tSl) tSl.value = S.t / (SC.T || 1);
      SC.lanes.forEach((l, i) => {
        const v = nowText(l), ins = SC.kind === 'climb' && l.now && l.now.inside;
        setLabel(PLBL[i], l.n, ins ? 'below the ridge!' : v[0]); PLBL[i].d.style.setProperty('--c', ins ? '#e0364b' : LANE_C[i]);
        const R = l.run; setLabel(ELBL[i], l.n, SC.kind === 'glide' ? nmS(R.X) + ' · ' + tS(R.T) : S.mode === 'ci' ? tS(R.T) + ' · ' + tonS(R.used) : nmS(R.D) + ' · ' + tS(R.T));
      });
      setLabel(lbRidge, 'Ridge', ftS(P().ob || 0) + ' above the aerodrome');
      if (S.mode === 'ci') setLabel(lbFin, 'Destination', nmS(P().dist));
    }
    if (LES && LES.current >= 0) lesAfter();
  }
  drawPanels(now);
  if (dirty) { renderer.render(scene, camera); updLabels(); dirty = false; }
  updCall();
  const hint = $('#hint'); if (callEl.classList.contains('on')) hint.classList.add('gone');
}

/* ---------- Los ---------- */
const MODE_OF_TAB = { range: 'range', hold: 'hold', cg: null, ci: 'ci' };
buildLessons(); buildInfo(); applyTheme();
Rahmen.init({ onTab: n => { let m = MODE_OF_TAB[n]; if (n === 'cg') m = S.mode === 'glide' ? 'glide' : 'climb'; if (m && m !== S.mode) setMode(m); syncUi(); changed(); }, onLayout: resize });
setMode('range', 'follow'); resize(); go('follow', true); syncUi();
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; placePlanes(); go(S.view, true); $('#load').classList.add('done'); tick(t); });
