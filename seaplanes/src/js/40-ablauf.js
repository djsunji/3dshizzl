// Was gerade geschieht: schwimmen, rollen, gleiche Fahrt, Startlauf, Landung, Flug, selbst starten. SIM ist der Zustand aus der Rechnung (R.step).
let SIM = R.fresh(), RST = R.rest(1157), endT = 0, msg = '', trail = [], acc = 0, psi = 0, slipA = 0, slipT = 0, trN = 0;
const opt = () => ({ m: S.m, sg: R.sigma(S.da), wind: S.wind, glassy: S.glassy, step: !S.noStep, n: S.one && SIM.V / R.KT > 0.76 * R.vlo(S.m, R.sigma(S.da)) - S.wind ? 1 : 2, hold: S.mode === 'hold' ? S.kt : S.mode === 'taxi' ? TAXI[S.taxi][0] : null, hand: S.mode === 'fly' });
const TAXI = { idle: [5, 0.1, -0.2], plow: [13, 0.6, 1], step: [27, 0.75, R.E0] };                                       // Fahrt (kt), Schub, Höhenruder
const runKey = () => [S.m, S.wind, S.da, S.glassy, S.noStep, S.one].join(); const RUNS = {};
function runOf(x) { const q = Object.assign({ m: S.m, wind: S.wind, da: S.da, glassy: S.glassy, noStep: S.noStep, one: S.one }, x), k = JSON.stringify(q); if (!RUNS[k]) { const sg = R.sigma(q.da), o = { m: q.m, sg, wind: q.wind, glassy: q.glassy, step: !q.noStep, n: 2 }; if (q.one) { const v = 0.76 * R.vlo(q.m, sg) - q.wind, s = R.fresh(); while (s.t < 90 && !s.air) { o.n = s.V / R.KT > v ? 1 : 2; R.step(s, R.pilot(s, o), o, 0.05); } RUNS[k] = { ok: s.air, x: s.xl, t: s.tl, v: s.vlo }; } else { const r = R.run(o); RUNS[k] = { ok: r.ok, x: r.x, t: r.t, v: r.s.vlo }; } } return RUNS[k]; }
function restart(keep) {
  SIM = R.fresh(); endT = 0; msg = ''; acc = 0; if (!keep) trail = []; psi = 0; Object.assign(POS, START); slipA = 7 * DEG; slipT = 0;
  if (S.mode === 'hold' || S.mode === 'taxi') { const k = S.mode === 'hold' ? S.kt : TAXI[S.taxi][0], e = S.mode === 'hold' ? S.e : TAXI[S.taxi][2]; SIM.V = k * R.KT; SIM.e = S.mode === 'hold' && S.osc ? R.E0 : e; SIM.tm = SIM.tr = R.trimEq(k, SIM.e); SIM.thr = 0.8; R.step(SIM, { thr: 0.8, e: SIM.e }, opt(), 0.01); }
  if (S.mode === 'land') { SIM.V = 60 * R.KT; SIM.air = true; SIM.z = S.lk === 'glassy' ? 7 : 12; SIM.tr = SIM.tm = S.lk === 'low' ? 1.5 : S.lk === 'glassy' ? 6.5 : 3; SIM.thr = S.lk === 'glassy' ? 0.35 : 0.12; SIM.A = R.aero(SIM.V, 5); SIM.H = R.water(0, 4, 0); SIM.vz = S.lk === 'glassy' ? -0.762 : -2.4; SIM.H.w = 1; SIM.T = 600; }
  if (S.mode === 'air') { SIM.V = 85 * R.KT; SIM.air = true; SIM.z = 70; SIM.tr = 1.5; SIM.thr = 0.65; SIM.A = R.aero(SIM.V, -4); SIM.H = R.water(0, 4, 0); SIM.H.w = 1; SIM.T = 1500; }
  if (S.mode === 'rest' || S.mode === 'taxi') RST = R.rest(S.m, { flood: S.flood }); if (!SIM.H) SIM.H = R.water(0, 3.8, S.m * R.G); if (!SIM.A) SIM.A = R.aero(0, 4); SIM.T = SIM.T || 0; camY(true); shadows();
}
// Landung: Sinkflug und Abfangen vorgegeben, ab dem Aufsetzen rechnet R.step
function landStep(h) {
  const s = SIM, L = S.lk; s.t += h; if (!s.air) { const kt = s.V / R.KT, u = { thr: 0, e: L === 'low' ? -1 : kt > 30 ? R.E0 + 0.15 : 0.8 }; s.thr = Math.min(s.thr, 0.05); R.step(s, u, opt(), h); s.td = (s.td || 0) + h; return; }
  const near = L === 'glassy' ? 1 : sstep(6, 1.2, s.z), vz = L === 'glassy' ? -0.762 : L === 'low' ? -1.5 : lerp(-2.4, -0.45, near), tr = L === 'glassy' ? 6.5 : L === 'low' ? 1.0 : lerp(3, 6.2, near), V = (L === 'glassy' ? 55 : lerp(60, 51, near)) - S.wind;
  s.vz += (vz - s.vz) * Math.min(1, h * 2.2); s.tr += (tr - s.tr) * Math.min(1, h * 1.8); s.tm = s.tr; s.V += (V * R.KT - s.V) * Math.min(1, h * 0.7); s.z += s.vz * h; s.x += s.V * h; s.A = R.aero(s.V, s.tr); s.H = R.water(s.V, 5, 0);
  if (s.z <= 0) { s.air = false; s.z = 0; s.x = 0; s.te = s.tr; s.e = L === 'low' ? -0.8 : 0.3; s.u = L === 'low' ? -1.2 : 0; }
}
// Begegnung mit einem Boot (SERA.3230): t in Sekunden, Boot vor und rechts vom Startpunkt (m), Kurs gegen den eigenen, eigener Kurs
const RULE = {
  cross: { T: 26, boat: t => [44, 44 - 3 * t, -90], psi: t => t > 3 && t < 13 ? 45 : 0 },
  head: { T: 32, boat: t => [112 - 3.5 * t, -9 * sstep(6, 16, t), 180 + 14 * sstep(5, 8, t) * (1 - sstep(13, 17, t))], psi: t => t > 5 && t < 12 ? 28 : 0 },
  over: { T: 34, boat: t => [20 + 1.1 * t, 0, 0], psi: t => t > 2 && t < 9 ? 34 : 0 },
};
function ruleStep(h) { const q = RULE[S.rule], d = q.psi(SIM.t) * DEG - psi, r = clamp(d * 1.2, -0.26, 0.26); psi += r * h; S.ped += (-r * 3 - S.ped) * Math.min(1, h * 3); POS.h = START.h + psi; if (SIM.t > q.T && !endT) endT = 0.2; }
function placeBoat() { MB.visible = S.mode === 'taxi' && !!S.rule; if (!MB.visible) return; const [a, b, c] = RULE[S.rule].boat(SIM.t), x = Math.cos(START.h), z = Math.sin(START.h); MB.position.x = START.x + x * a - z * b; MB.position.z = START.z + z * a + x * b; MB.rotation.y = -(START.h + c * DEG); }
function yawStep(h) {                                                   // Wetterfahne: der Wind dreht die Nase zu sich, Wasserruder halten dagegen
  if (S.rule) { ruleStep(h); return; } if (!S.side) return; const wn = 90 * DEG - psi, turn = 0.16 * Math.pow(S.side / 12, 2) * Math.sin(wn), auth = S.wr ? 0.30 : 0.035, want = S.wr ? clamp((psi * 2.4 + turn) / auth, -1, 1) : 1; S.ped += (want - S.ped) * Math.min(1, h * 3); psi += (turn - S.ped * auth) * h; POS.h = START.h + psi;
}
function simulate(dt) {
  acc += Math.min(dt, 0.1) * (S.slow ? 0.35 : 1); const h = 0.02; let n = 0;
  while (acc >= h && n++ < 14) {
    acc -= h; const s = SIM; if (endT > 0) { endT -= h; if (endT <= 0) { if (S.mode === 'fly') { endT = 1e9; } else { const v = msg; void v; restart(); } } if (s.done || msg === 'stop') { s.V *= 1 - 0.5 * h; s.thr *= 1 - h; s.u *= 1 - 3 * h; s.q *= 1 - 3 * h; s.tm += ((s.done === 'dig' ? -3 : 3) - s.tm) * h; s.tr = s.tm + s.u; s.H = R.water(s.V, cl2(s.tr), S.m * R.G * 0.96); s.x += s.V * h; continue; } }
    if (S.mode === 'rest') { s.t += h; yawStep(h); continue; }
    if (S.mode === 'air') { s.t += h; s.x += s.V * h; slipT += h; slipA = 9 * DEG * (S.noFin ? Math.exp(-slipT * 0.10) * Math.cos(slipT * 1.05) : Math.exp(-slipT * 0.42) * Math.cos(slipT * 1.75)); if (slipT > (S.noFin ? 16 : 8)) slipT = 0; continue; }
    if (S.mode === 'land') { landStep(h); if (!s.air && s.done && !endT) endT = 3; if (!s.air && !s.done && s.V < 2.2 && !endT) endT = 2.5; }
    else {
      const o = opt(), tx = TAXI[S.taxi], u = S.mode === 'run' ? R.pilot(s, o) : S.mode === 'fly' ? { thr: FLY.thr, e: FLY.e } : S.mode === 'taxi' ? { thr: tx[1], e: tx[2] } : { thr: 0.8, e: S.e };
      if (S.mode === 'run' && s.t < 0.6) u.thr = 0; if (S.mode === 'fly') flyStep(h); R.step(s, u, o, h); if (S.mode === 'taxi') { yawStep(h); if (s.x > 900) s.x = 0; }
      if (s.done && !endT) { endT = 3.2; if (S.mode === 'fly') flyEnd(); }
      if (S.mode === 'run' && s.air && s.z > 22 && !endT) { endT = 0.8; msg = 'up'; } if (S.mode === 'run' && !s.air && s.t > 48 && s.V < 13 && !endT) { endT = 5; msg = 'stuck'; } if (S.mode === 'run' && s.x > 1500 && !endT) endT = 1;
      if (S.mode === 'fly' && s.air && s.z > 15 && !FLY.done) flyEnd(); if (S.mode === 'fly' && FLY.done && s.z > 40) { s.vz = 0; s.z = 40; }
    }
    if (++trN % 6 === 0 && !s.air) { trail.push([s.V / R.KT, s.tr]); if (trail.length > 400) trail.shift(); }
    if (S.mode === 'hold' && s.x > 1300) s.x = 0;
  }
  if (acc > 0.3) acc = 0;
}
const cl2 = v => clamp(v, 0.6, 14);
// Vorderster Punkt, an dem der Kiel eintaucht
function front(d, t) { const k = Math.tan(t * DEG); for (let x = R.F.fore; x > 0.1; x -= 0.05) if (d - R.keel(x) - x * k > 0) return x; return 0.1; }
const NOW = { d: 0.34, t: 3.8, r: 0, z: 0, w: 0, V: 0, xw: 3.2, on: 1 };
let bank = 0;
function placeAll(dt) {
  simulate(dt); const s = SIM, N = NOW; WU.uA.value += ((S.wave || (S.glassy ? 0.004 : 0.028)) * (S.wave ? 0.42 : 1) - WU.uA.value) * Math.min(1, dt * 3 + 0.02); const rp = S.glassy ? 0.05 : S.wave ? 1.25 : 0.55 + 0.03 * Math.min(18, Math.abs(S.wind) + S.side); WU.uRip.value += (rp - WU.uRip.value) * Math.min(1, dt * 3 + 0.02);
  let e = s.e, thr = s.thr, flap = 20, wr = 0; const g = [Math.cos(POS.h), Math.sin(POS.h)], wy = l => waveY(POS.x + g[0] * l, POS.z + g[1] * l, WT);
  if (S.mode === 'rest') { const k = Math.min(1, dt * 1.6 + 0.0); N.d += (RST.d - N.d) * k; N.t += (RST.t - N.t) * k; N.r += (RST.p + (S.heel || 0) - N.r) * k; N.z = 0; N.V = 0; N.w = 0; N.on = 1; e = 0; thr = 0; flap = 0; wr = S.wr ? 1 : 0; }
  else { N.d = s.air ? 0 : s.H.d; N.t = s.tr; N.z = s.air ? s.z : s.hv || 0; N.V = s.V; N.w = s.air ? 1 : s.H.w; N.on = s.air ? Math.max(0, 1 - s.z / 0.4) : 1; const one = S.one && !s.air && s.H && opt().n === 1 && S.mode !== 'rest'; bank += ((one ? -5 : S.mode === 'taxi' && S.side ? 0 : 0) - bank) * Math.min(1, dt * 1.6); N.r = bank; if (!s.air) N.z += R.F.zc * Math.tan(Math.abs(bank) * DEG); else if (S.one) N.z += R.F.zc * Math.tan(Math.abs(bank) * DEG); N.rr = one || bank < -1 ? 0 : 1; if (S.mode === 'taxi') { wr = S.wr && S.taxi === 'idle' ? 1 : 0; flap = 0; } if (S.mode === 'air') { flap = 0; e = 0.1; } }
  if (S.mode === 'rest' || !S.one) N.rr = 1;
  const k = s.air ? 0 : 1, a = wy(2.4), b = wy(-2.4), sw = S.wave ? 0.75 : 1; N.xw = front(N.d, N.t);
  const free = S.side || S.rule, run = S.mode === 'rest' ? 0 : s.x; POS.x = START.x + (S.mode === 'taxi' && free ? 0 : Math.cos(START.h) * run); POS.z = START.z + (S.mode === 'taxi' && free ? 0 : Math.sin(START.h) * run); if (S.mode === 'taxi' && free) { placeAll.p = placeAll.p || { x: 0, z: 0 }; if (s.t < 0.1) placeAll.p = { x: 0, z: 0 }; placeAll.p.x += g[0] * s.V * dt; placeAll.p.z += g[1] * s.V * dt; POS.x += placeAll.p.x; POS.z += placeAll.p.z; }
  if (S.mode === 'air') POS.h = START.h + slipA;
  const spr = s.air || S.mode === 'rest' ? 0 : clamp((s.V - 2.8) / 5, 0, 1) * lerp(0.75, 1, N.w) * (0.35 + 0.65 * clamp((s.load || 0) / 6000, 0, 1)) * (S.view === 'cut' || S.view === 'step' ? 0.35 : 1);
  placeWorld({ V: N.V, w: N.w, d: N.d, xw: N.xw, on: N.on, spray: spr, dig: s.done === 'dig' ? 1.2 : clamp((s.amp || 0) - 2, 0, 5) * 0.2, l: 1, rr: N.rr }, dt);
  placePlane({ t: N.t + k * sw * Math.atan2(a - b, 4.8) / DEG, r: N.r, d: N.d, z: N.z + k * sw * (a + b) / 2, e, thr, wr, yaw: free ? -S.ped : S.mode === 'air' ? 0 : 0, roll: S.one && bank < -0.5 ? -0.6 : 0, flap }, dt); setStep(S.noStep); VFIN.visible = !S.noFin; placeBoat(); camY();
}
// Kamera steigt mit dem Flugzeug
let cy0 = 0; function camY(reset) { const y = SIM.air ? SIM.z : 0; if (reset) { const d = y - cy0; if (Math.abs(d) > 1e-6 && camY.on) { camera.position.y += d; controls.target.y += d; if (tw) for (const q of [tw.p0, tw.p1, tw.t0, tw.t1]) q.y += d; } cy0 = y; return; } const d = y - cy0; cy0 = y; if (!d) return; camera.position.y += d; controls.target.y += d; if (tw) for (const q of [tw.p0, tw.p1, tw.t0, tw.t1]) q.y += d; }

/* ---------- Selbst starten ---------- */
const FLY = { thr: 0, e: 0, done: false, res: '', max: 0, best: null, help: true, out: 0 };
function flyStart() { S.man = true; Object.assign(FLY, { thr: 0, e: 0, done: false, res: '', max: 0, out: 0 }); S.mode = 'fly'; $('#pad').hidden = false; restart(); }
function flyOff() { if (!S.man) return; S.man = false; $('#pad').hidden = true; if (S.mode === 'fly') S.mode = 'run'; }
function flyStep(h) { if (SIM.air) return; FLY.max = Math.max(FLY.max, SIM.amp || 0); if (SIM.out > 0.1) FLY.out += h; }
function flyEnd() { if (FLY.done) return; FLY.done = true; const s = SIM; FLY.res = s.done || 'up'; if (!s.done) { const best = runOf({}).x; FLY.x = s.xl; FLY.g = s.xl / best; if (!FLY.best || s.xl < FLY.best) FLY.best = s.xl; } }
