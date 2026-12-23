// Anflug abspielen (SA.fly), selber landen (SA.step mit Stick und Hebel) und alles an seinen Platz im Bild stellen.
let RUN = null, cur = null; const JOBS = {};
function recompute() { const c = flyCfg0(), k = JSON.stringify(c); RUN = JOBS[k] || (JOBS[k] = SA.fly(c)); S.t = clamp(S.t, 0, RUN.T); buildPath(RUN); }
const EV = k => RUN ? k === 'td' ? RUN.td[0] : RUN.e(k) : null;
// Ab wo läuft die Lektion? start: Anfang, sonst kurz vor dem Ereignis
const FROM = { start: ['', 0], gs: ['gs', 3], low: ['dh', 1], thr: ['thr', 6], flare: ['flare', 5], td: ['td', 3], roll: ['ndn', 1.5], ga: ['ga', 2] };
const startT = () => { const [k, d] = FROM[S.from] || FROM.start, e = k && (EV(k) || EV('td')); return e ? Math.max(0, e.t - (S.flare === 'early' && k === 'flare' ? 0.5 : d)) : 0; };

/* ---------- Selber landen ---------- */
// Stufe 1 ab 300 ft, 2 ab 1000 ft, 3 ab 1000 ft mit Turbulenz und Rückenwind. Seitlich hält die Automatik die Mitte.
const FLY = { s: null, tr: [], res: null, idle: false, toga: false, acc: 0, n: 0 };
const flyC = () => ({ g: S.g, steep: 1, head: S.lvl === 3 ? -4 : 5, turb: S.lvl === 3 ? 7 : 0, h: (S.lvl === 1 ? 300 : 1000) * FT, surf: S.surf });
function flyReset() { FLY.s = SA.newPlane(flyC()); FLY.tr = [SA.snap(FLY.s, {})]; FLY.res = null; FLY.idle = FLY.toga = false; FLY.acc = 0; FLY.n = 0; cur = FLY.tr[0]; S.play = true; }
const flyRun = () => ({ tr: FLY.tr, td: FLY.s.td, ev: FLY.s.ev });
function flyStep(dt) {
  const s = FLY.s; if (!s || FLY.res) return; FLY.acc += Math.min(dt, 0.1); let n = 0;
  while (FLY.acc >= 0.01 && n++ < 12) { FLY.acc -= 0.01; const on = s.td.length > 0, u = { y: ST.y, lev: FLY.toga ? 'toga' : FLY.idle ? 'idle' : 'app' };
    // Im Steep-Modus fährt Ziehen die Spoiler ein; unter 60 ft bleiben sie drin
    if (s.h < 60 * FT && ST.y > 0.15) FLY.fl = true; if (n === 1 && s.h > 80 * FT) FLY.fl = false; u.sp = FLY.toga || FLY.fl || on ? 0 : clamp(1 - Math.max(0, ST.y - 0.1) * 1.4, 0, 1);
    if (on && FLY.idle && !s.air) { u.brk = smooth(s.gT, 0.9, 2); u.rev = s.gs > 60; } if (FLY.toga && s.vy > 1 && s.h > 20) { s.gear = Math.max(0, s.gear - 0.0018); s.flap = Math.max(0.35, s.flap - 0.0012); }
    SA.step(s, u, 0.01); FLY.n++; if (FLY.n % 5 === 0) FLY.tr.push(SA.snap(s, u));
    if (!isFinite(s.h + s.th)) { flyReset(); return; }
    const still = !s.air && s.vx < 1, up = FLY.toga && s.h > 1000 * FT, bad = s.t > 240 || s.th > 0.5 || (s.air && s.h < 500 && s.h > 0 && s.h - SA.pathH(s.x, s.o.g) > 150 && !FLY.toga), end = s.x > RWY.x1 + 40 && !s.air, short = s.td.length && s.td[0].x < RWY.x0;
    if (still || up || bad || end || short) { FLY.res = SA.finish(s, FLY.tr, flyC()); FLY.res.how = short ? 'short' : up ? 'ga' : bad ? 'lost' : end ? 'end' : 'stop'; S.play = false; uiDirty = true; lastPanel = 0; syncUi(); break; } }
  cur = SA.snap(s, {}); cur.el = ST.y;
}

/* ---------- Alles hinstellen ---------- */
// Rechner und Ort: das Flugzeug hängt auf dem gewählten Gleitweg in 1000 ft oder über den Hochhäusern
const HANG = { city: -3568, map: -3568, tdz: -60, calc: -1380, end: -3568, field: -500, apron: 600, eye: -1100 };
const still = () => { const g = S.cg, st = g >= 4.5 ? 1 : 0, x = HANG[S.view] === undefined ? -1100 : HANG[S.view], tr = SA.trim(SA.AC.vref + 5, g, st); return { x, h: Math.max(0, SA.pathH(x, g)), th: tr.pitch * DEG, kt: S.cgs, gs: S.cgs, vs: -SA.sink(S.cgs, g), n1: tr.n1, sp: st, gsp: 0, gear: 1, flap: 1, el: 0, air: 1, T: tr.T, D: tr.D }; };
function placeAll() {
  const sc = S.scene; let R = null, t = 0; if (sc === 'app') { cur = SA.at(RUN.tr, S.t); R = RUN; t = S.t; } else if (sc === 'fly') { R = FLY.s ? flyRun() : null; t = FLY.s ? FLY.s.t : 0; } else cur = still();
  craft.position.set(wX(cur.x), cur.h, 0); craft.rotation.set(0, yaw0(), cur.th); const k = /^(over|city|calc|end)$/.test(S.view) ? clamp(26 * PX.k * camera.position.distanceTo(craft.position) / 10, 1, S.scene === 'calc' ? 7 : 5) : S.view === 'map' ? 14 : S.view === 'field' ? 2 : 1; craft.scale.setScalar(k); craft.updateMatrixWorld(true); setAc(cur); body.visible = !CUSTOM(S.view) && S.view !== 'apron';
  effects(S.view === 'over' ? null : R, t); buildGuides(); const own = sc === 'app' && /^(over|side)$/.test(S.view); ownRest.visible = ownDone.visible = own; if (own) drawDone(RUN, S.t);
  PATHS.visible = !CUSTOM(S.view) && !/^(tail|wing|gear|tdz|papi|apron)$/.test(S.view) || S.view === 'tdz' && sc === 'calc'; tailGap(S.view === 'tail' && cur.h < 3 && !!R);
  const f = sunL.target.position; f.copy(craft.position); sunL.position.copy(SUN).multiplyScalar(400).add(f); blob.visible = cur.h < 120 && body.visible; blob.position.set(craft.position.x, 0.12, 0); blob.scale.setScalar(k * (1 + cur.h / 90)); blob.material.opacity = 0.85 * (1 - cur.h / 120); catcher.visible = cur.h < 60; catcher.position.set(craft.position.x + cur.h * 0.8, 0.02, -cur.h);
}
