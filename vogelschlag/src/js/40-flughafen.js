// Vögel am Flughafen: Möwen und Stare auf dem Gras, Gänse auf dem Teich, Mäusebussard, Möwen auf dem Weg zwischen Deponie und See.
// Gruppen reagieren auf die Mittel der Vogelabwehr (BS.scare): wegfliegen, kreisen und wieder landen oder sitzen bleiben.
const FLK = { gull: Flock('gull', 260), star: Flock('star', 320), buzz: Flock('buzz', 8), goose: Flock('goose', 60) };
const beginBirds = () => { for (const k in FLK) FLK[k].begin(); }, endBirds = () => { for (const k in FLK) FLK[k].end(); };
const gauss = r => (r() + r() + r() - 1.5) / 1.5;
let HAB = BS.habitat(S), SCARE = BS.scareStart(), LASTM = null;
const mkGroup = (k, n, x, z, rx, rz, gy) => { const r = mulberry(k.length * 77 + n), B = Array.from({ length: n }, () => ({ x: gauss(r) * rx, z: gauss(r) * rz, a: r() * TAU, d: r() * 1.3, r: 0.75 + r() * 0.5, h: r(), w: 0.4 + r() * 0.8, yaw: r() * TAU, p: V() })); return { k, n, cnt: n, home: V(x, gy || 0, z), h0: V(x, gy || 0, z), B, st: 'ground', tau: 0, dir: V(0, 0, 1) }; };
const GRP = { gull: mkGroup('gull', 40, 1350, 72, 50, 20), star: mkGroup('star', 60, 700, -78, 42, 17), goose: mkGroup('goose', 12, PLAN.POND.x, PLAN.POND.z, 24, 12, 0.02) };
const LINEB = (() => { const r = mulberry(41); return Array.from({ length: 88 }, (_, i) => ({ s0: (i % 11) * LINE.len / 11, sd: gauss(r) * 130, o: gauss(r) * 45, h: gauss(r) * 16, a: r() })); })();
const APT = { t: 0, pend: null, drive: null };
function resetApt() {
  HAB = BS.habitat(S); SCARE = BS.scareStart(); LASTM = null; APT.pend = null; FX.t = -1;
  for (const k in GRP) { const g = GRP[k]; g.st = 'ground'; g.tau = 0; g.home.copy(g.h0); } if (S.show === 'wait') GRP.gull.home.set(225, 0, 0);
  for (const k in GRP) setCount(k); TRUCK.p.set(S.show === 'wait' ? 125 : 1290, 0, S.show === 'wait' ? 46 : 46); TRUCK.to.copy(TRUCK.p); TRUCK.yaw = 0;
}
function setCount(k) { GRP[k].cnt = S.show === 'wait' && k === 'gull' ? 34 : Math.min(GRP[k].n, HAB[k]); }
function habChanged() { HAB = BS.habitat(S); for (const k in GRP) setCount(k); changed(); }
// Fahrzeug in die Nähe des neuen Ziels stellen
function aimAt(k) { const g = GRP[k]; S.target = k; g.st = 'ground'; g.tau = 0; TRUCK.p.set(g.home.x - 78, 0, g.home.z - (g.k === 'goose' ? 62 : 22) * Math.sign(g.home.z || 1)); TRUCK.to.copy(TRUCK.p); TRUCK.yaw = 0; APT.pend = null; FX.t = -1; }
const onField = () => Object.values(GRP).reduce((a, g) => a + (g.st === 'away' && g.tau > 8 ? 0 : g.cnt), 0);
// Mittel einsetzen: das Fahrzeug fährt zuerst hin, dann wirkt es
function useMean(m) { const g = GRP[S.target]; if (!g.cnt) return; if (g.st !== 'ground') { g.st = 'ground'; g.tau = 0; } FX.t = -1; const side = g.home.z > 0 ? -1 : 1, off = S.show === 'wait' && g.k === 'gull' ? V(-62, 0, 30) : V(-42, 0, side * (g.k === 'goose' ? 62 : 26)); APT.pend = m; TRUCK.to.copy(g.home).add(off); TRUCK.to.y = 0; S.play = true; changed(); }
function fire(m) { FX.t = 0; FX.mean = m; FX.k = S.target; FX.done = false; FX.at.copy(GRP[S.target].home); const r = BS.scare(SCARE, m, S.target, S.dusk || isDark()); FX.res = r; SCARE = r.hab; }
function react(g, res) { LASTM = { m: FX.mean, res, k: g.k }; if (res === 'stay') return; if (g.st === 'away') return; g.st = res; g.tau = 0; g.dir.copy(g.home).sub(TRUCK.p).setY(0).normalize(); if (g.dir.lengthSq() < 0.1) g.dir.set(0, 0, 1); g.dir.z += (g.home.z >= 0 ? 0.25 : -0.25); g.dir.normalize(); }
const _p = V(), _p2 = V(), _g = V();
const pxOf = () => ({ over: 6, circle: 8, tip: 15, truck: S.target === 'goose' ? 17 : 12, flock: 21, pond: 24, line: 7, ready: 11, pilot: 15, lineup: 0 }[S.view] || 0);
function placeGroup(g, dt) {
  const F = FLK[g.k], u0 = F.u, water = g.k === 'goose', px = pxOf(); if (S.view === 'circle' || S.view === 'lineup') return;
  if (g.st === 'circle' && g.tau > 17) { g.st = 'ground'; g.tau = 0; }
  if (g.st === 'away' && g.tau > 75) { g.st = 'back'; g.tau = 0; }
  if (g.st === 'back' && g.tau > 16) { g.st = 'ground'; g.tau = 0; }
  const tall = S.grass === 'long' && !water && S.show !== 'wait' ? 0.05 : 0;
  for (let i = 0; i < g.cnt; i++) { const b = g.B[i], gy = g.home.y, wx = Math.sin(APT.t * 0.12 * b.w + b.a) * 2.2, wz = Math.cos(APT.t * 0.1 * b.w + b.a * 2) * 1.6;
    const y0 = gy + (water ? u0.r * 0.35 : u0.stand) + tall; _p.set(g.home.x + b.x + wx, y0, g.home.z + b.z + wz); let fly = 0, q = g.tau - b.d * (g.st === 'back' ? 2 : 1);
    if (g.st === 'circle') { const u = smooth(q, 0, 3.2) * (1 - smooth(q, 11.5, 15)); const A = q * 0.42 * b.r + b.a * 0.35; _p2.set(g.home.x + Math.cos(A) * (34 + b.r * 26), 12 + b.h * 16, g.home.z + Math.sin(A) * (26 + b.r * 22)); _p.lerp(_p2, u); fly = smooth(u, 0.0, 0.06); }
    else if (g.st === 'away' || g.st === 'back') { const s = g.st === 'away' ? Math.max(0, q) : Math.max(0, 13 - q), d = s < 2 ? s * s * 3 : 12 + (s - 2) * 13; if (d > 1400) continue; _p.addScaledVector(g.dir, d * (0.9 + b.r * 0.15)); _p.x += Math.sin(b.a) * d * 0.16; _p.y = Math.max(y0, y0 + Math.min(40, d * 0.32) * (0.6 + b.h * 0.7)); fly = smooth(d, 0, 1); }
    const vx = _p.x - b.p.x, vz = _p.z - b.p.z, v2 = vx * vx + vz * vz; if (v2 > 1e-5 && v2 < 400 && dt > 0) { const w = Math.atan2(vz, vx), e = Math.atan2(Math.sin(w - b.yaw), Math.cos(w - b.yaw)); b.yaw += e * Math.min(1, dt * (fly > 0.5 ? 5 : 0.6)); } const vy = _p.y - b.p.y; b.p.copy(_p);
    const peck = !water && fly < 0.1 ? -0.55 * smooth(Math.sin(APT.t * 0.9 * b.w + b.a * 3), 0.55, 0.8) : 0, k = seeScale(_p, u0.len, px * (1 + 0.5 * fly));
    if (k > 1.02) _p.y += (k - 1) * u0.stand; F.put(_p, b.yaw, peck + fly * clamp(vy * 0.6, -0.3, 0.4), 0, 0.62 * fly + 0.02, 1 - fly, k, gy); }
}
const LINEUP = { p: V(1240, 26, 60), ks: ['star', 'gull', 'buzz', 'goose'], off: [-1.85, -0.95, 0.3, 1.75] };
// am Telefon zwei Reihen, sonst nebeneinander
const LUP2 = [[-0.95, 0.72], [0.70, 0.86], [-0.78, -0.66], [0.78, -0.62]], lineTall = () => stage.clientWidth < stage.clientHeight * 1.15;
const lineupP = i => V(LINEUP.p.x + (lineTall() ? LUP2[i][0] : LINEUP.off[i]), LINEUP.p.y + (lineTall() ? LUP2[i][1] : 0) + Math.sin(BIRDU.uT.value * 0.9 + i * 2) * 0.05, LINEUP.p.z);
function placeApt(dt) {
  const run = S.play ? dt : 0; APT.t += run; const night = isDark();
  tipMesh.material = tipMat[S.tip === 'open' ? 0 : 1]; TIPV.visible = S.tip === 'open'; POND.visible = S.pond; TUFT.material.uniforms.uPond.value = S.pond ? 1 : 0; terrU.uGrass.value += ((S.grass === 'long' ? 1 : 0) - terrU.uGrass.value) * Math.min(1, dt * 3 + 0.05); TALL.visible = S.grass === 'long' && camera.position.y < 400;
  RINGL.visible = S.view === 'circle'; LINEL.visible = S.tip === 'open' && (S.view === 'circle' || S.view === 'line' || S.view === 'over');
  // Fahrzeug
  { const d = _p.copy(TRUCK.to).sub(TRUCK.p); d.y = 0; const l = d.length(); if (l > 0.5) { const st = Math.min(l, run * 17 * clamp(l / 14, 0.25, 1)), w = Math.atan2(d.z, d.x); TRUCK.p.addScaledVector(d.normalize(), st); const e = Math.atan2(Math.sin(w - TRUCK.yaw), Math.cos(w - TRUCK.yaw)); TRUCK.yaw += e * Math.min(1, run * 3); } else if (APT.pend) { fire(APT.pend); APT.pend = null; } TRUCK.g.rotation.y = -TRUCK.yaw; const f = APT.t % 1.1; TRUCK.fl.visible = f < 0.18 || (f > 0.3 && f < 0.42); TRUCK.fl.scale.setScalar(night ? 3.4 : 1.7); const k = S.view === 'over' ? clamp(camera.position.distanceTo(TRUCK.p) / 420, 1, 6) : 1; TRUCK.g.scale.setScalar(k); }
  for (const k in GRP) { GRP[k].tau += run; placeGroup(GRP[k], run); }
  // Mäusebussard kreist im Aufwind, ohne Flügelschlag
  if (S.view !== 'circle' && S.view !== 'lineup') for (let i = 0; i < HAB.buzz; i++) { const a = APT.t * (0.27 + i * 0.03) + i * 2.4, R = 38 + i * 14; _p.set(1720 + i * 260 + Math.cos(a) * R, 42 + i * 15 + Math.sin(APT.t * 0.1) * 5, 130 + Math.sin(a) * R); FLK.buzz.put(_p, a + Math.PI / 2, 0.02, 0.42, 0.03, 0, seeScale(_p, FLK.buzz.u.len, pxOf()), 0); }
  if (S.tip === 'open' && S.view !== 'lineup') { const v = 13, kk = S.view === 'circle' ? 9 : pxOf(); LINEB.forEach((b, i) => { const sp = { over: 3, circle: 9 }[S.view] || 1, s = ((b.s0 + b.sd * sp + APT.t * v) % LINE.len + LINE.len) % LINE.len, q = lineAt(s, 0); q.x += b.o * sp * LINE.d.z; q.z -= b.o * sp * LINE.d.x; q.y = Math.max(58 + b.h * sp, hAtGround(q.x, q.z) + 45 + b.h * sp) * (1 - 0.75 * smooth(s, LINE.len - 420, LINE.len)); FLK.gull.put(q, Math.atan2(LINE.d.z, LINE.d.x), 0, 0, 0.5, 0, seeScale(q, FLK.gull.u.len, kk)); });
    if (S.view === 'tip') for (let i = 0; i < 130; i++) { const g = LINEB[i % 88], a = APT.t * 0.16 * (0.7 + g.a) + i * 1.7, air = i % 3 === 0, r1 = 18 + (i * 37 % 60); const x = 20 + Math.cos(air ? a : i * 2.4) * r1, z = Math.sin(air ? a : i * 2.4) * r1 * 0.75; _p.set(PLAN.TIP.x + x, TIPG.position.y + tipTop(x, z) + (air ? 7 + i % 13 : FLK.gull.u.stand + 0.4), PLAN.TIP.z + z); FLK.gull.put(_p, air ? a + Math.PI / 2 : i, 0, air ? 0.25 : 0, air ? 0.45 : 0, air ? 0 : 1, seeScale(_p, FLK.gull.u.len, 11)); } }
  if (S.view === 'lineup') LINEUP.ks.forEach((k, i) => FLK[k].put(lineupP(i), Math.PI / 2 + 0.75, 0.04, 0, k === 'buzz' ? 0.22 : 0.42, 0, 1, 0));
  // Flugzeug: wartet am Rollhalt oder steht auf der Schwelle
  if (S.show === 'wait') { craft.position.set(60, 0, 0); craft.rotation.set(0, 0, 0); } else { craft.position.set(-40, 0, -106); craft.rotation.set(0, -Math.PI / 2, 0); }
  craft.scale.setScalar(1); craft.visible = S.view !== 'lineup'; body.visible = true; setCfg(1, 3, 0); FANS.forEach(f => { f.target = 0.45; }); setFlame(0, -1, 0); setFlame(1, -1, 0);
  placeFx(run);
}
function placeFx(dt) {
  const t = FX.t; [FX.flash, ...FX.smoke, ...FX.rings, FX.beam, FX.spot].forEach(o => { o.visible = false; }); if (t < 0) return; FX.t += dt; const g = GRP[FX.k], m = FX.mean;
  const hit = m === 'pyro' ? 1.0 : 1.2; if (!FX.done && t > hit) { FX.done = true; react(g, FX.res.res); }
  const from = _p.copy(TRUCK.p).setY(2.2), end = _p2.copy(FX.at).lerp(from, 0.32).setY(34);
  if (m === 'pyro') { if (t < 1) { FX.flash.visible = true; FX.flash.position.copy(from).lerp(end, t); FX.flash.scale.setScalar(1.6); FX.flash.material.opacity = 1; } else { const q = t - 1; FX.flash.visible = q < 0.35; FX.flash.position.copy(end); FX.flash.scale.setScalar(16 * (1 - q * 2)); FX.flash.material.opacity = 1 - q * 2.6; const r = mulberry(5); FX.smoke.forEach(s => { s.visible = q < 6; s.position.set(end.x + (r() - 0.5) * 5 * (1 + q * 0.5), end.y + (r() - 0.5) * 4 + q * 0.3, end.z + (r() - 0.5) * 5 * (1 + q * 0.5)); s.scale.setScalar(4 + q * 1.4); s.material.opacity = 0.34 * (1 - q / 6); }); } if (t > 7) FX.t = -1; }
  else if (m === 'call') { FX.rings.forEach((r, i) => { const q = (t * 0.55 - i * 0.25); if (q < 0 || t > 6) return; const u = q % 1; r.visible = true; r.position.set(TRUCK.p.x, 0.5, TRUCK.p.z); r.scale.setScalar(4 + u * 86); r.material.opacity = 0.75 * (1 - u); }); if (t > 6.5) FX.t = -1; }
  else { const q = clamp(t / 1.4, 0, 1), e = V(FX.at.x - 40 * (1 - q) + Math.sin(t * 5) * 8, 0.4, FX.at.z + Math.cos(t * 3) * 6), a = from.clone(), l = a.distanceTo(e); FX.beam.visible = FX.spot.visible = t < 5; FX.beam.position.copy(a).add(e).multiplyScalar(0.5); FX.beam.scale.set(1, l, 1); FX.beam.quaternion.setFromUnitVectors(V(0, 1, 0), e.clone().sub(a).normalize()); FX.spot.position.copy(e); FX.spot.scale.setScalar(3); if (t > 5) FX.t = -1; }
}
