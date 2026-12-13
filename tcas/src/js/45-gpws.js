// Bodenannäherungswarnung. EGPWS (TAWS Klasse A) schaut mit Geländedatenbank und GPS-Position voraus: «CAUTION TERRAIN»
// etwa 60 s, «TERRAIN, TERRAIN, PULL UP» etwa 30 s vor dem Gelände. Das alte GPWS kennt nur den Radiohöhenmesser (Mode 1 bis 5).
// Die Grenzen hier sind vereinfacht und nur zum Zeigen; die Lektionen nennen nur Werte aus dem Pilotenhandbuch (Honeywell).
const LA_MARGIN = ft(300); // so weit unter dem vorausgesagten Weg muss das Gelände bleiben (vereinfacht)
// Vorausschau: gerader Weg mit der jetzigen Steig- oder Sinkrate, seitlich etwas breiter werdend
function lookAhead(x, n, h, v, hd, V) {
  const vv = v, sx = Math.sin(hd), sn = Math.cos(hd), px = Math.cos(hd), pn = -Math.sin(hd);
  for (let tau = 1; tau <= 60; tau++) {
    const d = V * tau, w = 0.12 + d * 0.05, hp = h + vv * tau - LA_MARGIN;
    for (const o of [0, -w, w]) if (terrKm(x + sx * d + px * o, n + sn * d + pn * o) > hp) return tau;
  }
  return Infinity;
}
// Grund-GPWS Mode 2: Gelände kommt schnell näher (Radiohöhe nimmt schnell ab), vereinfachte Grenze
const mode2 = (raFt, closFpm) => raFt < 2450 && raFt > 30 && closFpm > 2000 + Math.max(0, raFt - 1650) * 6;

/* ---------- Berg voraus: Säntis ---------- */
let MTN_REF = null; // derselbe Flug ohne Reaktion, zum Vergleich
function mtnRun(resp) {
  const N = Math.round(MTN.T / DT), hd = MTN.hd * DEG, sx = Math.sin(hd), sn = Math.cos(hd), V = MTN.kt * KT;
  const R = { sc: 'mtn', T: MTN.T, own: [], st: [], ev: [], resp };
  const ev = (t, k, txt, c, o) => R.ev.push(Object.assign({ t, k, txt, c }, o));
  const delay = resp === 'now' ? 1.5 : resp === 'late' ? 12 : Infinity;
  let x = MTN.x, n = MTN.n, h = MTN.h0, v = 0, alert = 0, lastCall = -99, warnT = -1, escT = -1, level = false, imp = null, m2 = -1;
  const raHist = [];
  for (let k = 0; k <= N; k++) {
    const t = k * DT;
    const tau = imp ? Infinity : lookAhead(x, n, h, v, hd, V), a = tau <= 30 ? 2 : tau <= 60 ? 1 : 0;
    // Ansagen: Vorsicht alle 7 s wiederholt, Warnung wiederholt, solange sie gilt
    if (!imp) {
      if (a === 2 && (alert < 2 || t - lastCall >= 4)) { ev(t, 'war', 'TERRAIN, TERRAIN, PULL UP', 'red'); lastCall = t; if (warnT < 0) warnT = t; }
      else if (a === 1 && (alert < 1 || t - lastCall >= 7)) { ev(t, 'cau', 'CAUTION TERRAIN', 'amber'); lastCall = t; }
      alert = a;
    }
    const g = terrKm(x, n), raFt = ftOf(h - g);
    raHist.push(raFt);
    const clos = raHist.length > 20 ? (raHist[raHist.length - 21] - raFt) * 30 : 0; // ft/min über 2 s
    if (m2 < 0 && !imp && mode2(raFt, clos)) m2 = t;
    R.own.push({ x, n, h, v, hd, gs: MTN.kt, g: 0, f: 0 });
    R.st.push({ tau, a: imp ? 0 : a, ra: raFt, imp: !!imp });
    if (imp) continue;
    // Besatzung: Sinkflug auf 6000 ft, bei der Warnung Vollgas und hochziehen (vereinfacht 3500 ft/min), dann wieder geradeaus
    let vt, ac = 0.12 * G0;
    if (warnT >= 0 && t >= warnT + delay) {
      if (escT < 0) { escT = t; ev(t, 'esc', 'Pull up: full thrust, nose up', 'esc'); }
      // weiter mit voller Leistung steigen bis auf die sichere Höhe (10 000 ft), dann waagrecht
      vt = h < ft(9600) ? 3500 * FPM : capture(h, ft(10000)); ac = 0.3 * G0;
      if (!level && a === 0 && t - lastCall > 4 && t - escT > 6) { level = true; ev(t, 'clr', 'Warning stops: keep climbing to 10,000 ft', 'green'); }
    }
    else vt = h > MTN.hL ? Math.max(MTN.vs * FPM, capture(h, MTN.hL)) : capture(h, MTN.hL);
    v = toward(v, vt, ac); h += v * DT; x += sx * V * DT; n += sn * V * DT;
    if (h <= terrKm(x, n)) { imp = { t: t + DT, x, n, h: terrKm(x, n) }; ev(imp.t, 'imp', 'Collision with the terrain', 'imp'); }
  }
  R.warnT = warnT; R.escT = escT; R.imp = imp; R.m2 = m2;
  R.cauT = (R.ev.find(e => e.k === 'cau') || {}).t;
  R.ev.sort((p, q) => p.t - q.t);
  return R;
}

/* ---------- Anflug auf Piste 14 und Start auf Piste 28 in Zürich: Mode 1, 3, 4, 5 ---------- */
const GS_DEG = 3, DOT = 0.35; // Gleitweg 3°, ein Punkt der Anzeige etwa 0.35°
function rwyOf(id) {
  const r = RWY[id], dx = r[2] - r[0], dn = r[3] - r[1], L = Math.hypot(dx, dn);
  return { x: r[0], n: r[1], ux: dx / L, un: dn / L, hd: Math.atan2(dx, dn), e: terrKm(r[0], r[1]), L };
}
const GPV = {
  sink: { kt: 180, s0: -8.6, T: 42, rw: 'r14' }, // Mode 1: viel zu steil
  dontsink: { kt: 160, s0: 2.3, T: 42, rw: 'r28' }, // Mode 3: nach dem Start Höhe verloren
  gear: { kt: 150, s0: -4.2, T: 40, rw: 'r14' }, // Mode 4: Fahrwerk nicht ausgefahren
  gs: { kt: 150, s0: -6.4, T: 55, rw: 'r14' }, // Mode 5: unter den Gleitweg geraten
};
function gpwsRun(gv) {
  const P = GPV[gv], W = rwyOf(P.rw), V = P.kt * KT, N = Math.round(P.T / DT);
  const R = { sc: 'gpws', gv, T: P.T, own: [], st: [], ev: [], rw: W };
  const ev = (t, k, txt, c, o) => R.ev.push(Object.assign({ t, k, txt, c }, o));
  const gsH = q => W.e + ft(50) + Math.max(0, -q) * Math.tan(GS_DEG * DEG);
  const at = q => [W.x + W.ux * q, W.n + W.un * q];
  let s = P.s0, h, v, gear = 1, flp = 5;
  if (gv === 'sink') { h = terrKm(...at(s)) + ft(3400); v = -4200 * FPM; }
  else if (gv === 'dontsink') { h = terrKm(...at(s)) + ft(300); v = 1800 * FPM; flp = 2; }
  else { h = gsH(s); v = -Math.tan(GS_DEG * DEG) * V; if (gv === 'gear') gear = 0; }
  let hMax = h, react = -1, done = -1, last = {};
  const say = (t, key, txt, c, rep) => { if (last[key] === undefined || t - last[key] >= rep) { ev(t, key, txt, c); last[key] = t; } };
  for (let k = 0; k <= N; k++) {
    const t = k * DT, [x, n] = at(s), g = terrKm(x, n), raFt = ftOf(h - g), sinkFpm = -fpmOf(v);
    const dots = s < 0.3 ? (GS_DEG - Math.atan2(h - W.e, 0.3 - s) / DEG) / DOT : 0;
    let a = '';
    if (gv === 'sink' && raFt < 2450 && raFt > 50) {
      const b = 1000 + 1.6 * raFt; // vereinfachte Grenze, nur zum Zeigen
      if (sinkFpm > b * 1.12) { a = 'PULL UP'; say(t, 'pu', 'PULL UP', 'red', 2.5); }
      else if (sinkFpm > b) { a = 'SINK RATE'; say(t, 'sr', 'SINK RATE, SINK RATE', 'amber', 3); }
    } else if (gv === 'dontsink') {
      hMax = Math.max(hMax, h);
      if (raFt < 1500 && v < 0 && ftOf(hMax - h) > Math.max(30, raFt * 0.1)) { a = "DON'T SINK"; say(t, 'ds', "DON'T SINK, DON'T SINK", 'amber', 4); }
    } else if (gv === 'gear') {
      if (!gear && raFt < 500 && raFt > 30 && V < 190 * KT) { a = 'TOO LOW, GEAR'; say(t, 'tg', 'TOO LOW, GEAR', 'red', 4); }
    } else if (gv === 'gs') {
      if (raFt < 1000 && raFt > 150 && dots >= 1.3 && v < 0) { a = 'GLIDESLOPE'; say(t, 'gs', 'GLIDESLOPE', 'amber', 3); }
    }
    // Mode 1 erst nach «PULL UP» korrigiert (die Besatzung zögert), sonst 2.5 bis 3 s nach der ersten Ansage
    if (a && react < 0 && (gv !== 'sink' || a === 'PULL UP')) react = t + (gv === 'sink' ? 1.5 : gv === 'gs' ? 3 : 2.5);
    R.own.push({ x, n, h, v, hd: W.hd, gs: P.kt, g: gear, f: flp, s });
    R.st.push({ a, ra: raFt, dots, sink: sinkFpm });
    let vt, ac = 0.1 * G0;
    const reacting = react >= 0 && t >= react;
    if (reacting && done < 0) { done = t; ev(t, 'cor', { sink: 'Crew: less steep, back to a normal descent', dontsink: 'Crew: thrust up, climb again', gear: 'Crew: go-around', gs: 'Crew: back up to the glide path' }[gv], 'esc'); }
    if (gv === 'sink') {
      if (!reacting) vt = -(4200 + 45 * t) * FPM;
      else { vt = -1000 * FPM; ac = 0.3 * G0; }
    } else if (gv === 'dontsink') {
      gear = Math.max(0, gear - (t > 1 ? DT / 8 : 0));
      if (reacting) { vt = 2200 * FPM; ac = 0.2 * G0; }
      else vt = t < 6 ? 1800 * FPM : -900 * FPM; // Schub zu früh zurückgenommen: das Flugzeug sinkt
    } else if (gv === 'gear') {
      if (reacting) { vt = 2200 * FPM; ac = 0.2 * G0; flp = 3; }
      else vt = -Math.tan(GS_DEG * DEG) * V + (gsH(s) - h) / 6;
    } else {
      const want = t < 6 ? 0 : !reacting ? Math.min(1.9, (t - 6) * 0.11) : Math.max(0, Math.min(1.9, (react - 6) * 0.11) - (t - react) * 0.16);
      const hw = W.e + ft(50) + Math.tan((GS_DEG - want * DOT) * DEG) * Math.max(0, -s);
      vt = -Math.tan(GS_DEG * DEG) * V + (hw - h) / 3; ac = 0.15 * G0;
    }
    v = toward(v, vt, ac); h += v * DT; s += V * DT;
  }
  R.ev.sort((p, q) => p.t - q.t);
  return R;
}
