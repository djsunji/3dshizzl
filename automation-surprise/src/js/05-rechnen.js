// Rechnungen (auch mit node prüfbar: node automation-surprise/src/pruefen.js): A321neo als Massenpunkt mit Autopilot, Flight director und
// Autothrust nach Airbus-Logik (vereinfacht). Jede Situation rechnet zwei Flugzeuge zugleich: r = was wirklich geschieht,
// g = was die Crew erwartet (Geist). Beide unterscheiden sich nur in Betriebsart oder Eingabe, nie in der Physik.
const G0 = 9.80665, KT = 0.514444, FT = 0.3048, NM = 1852, RD = Math.PI / 180, RHO0 = 1.225;
const lim_ = (v, a, b) => v < a ? a : v > b ? b : v;
const wrap = a => ((a % 360) + 360) % 360, dAng = (a, b) => { const d = wrap(b - a); return d > 180 ? d - 360 : d; };   // b − a in −180 … 180
const rhoAt = hft => RHO0 * Math.pow(Math.max(0.2, 1 - 2.25577e-5 * Math.max(0, hft * FT)), 4.2559);

/* ---------- Flugzeug (Lehrwerte, wie in warnsysteme/) ---------- */
const AF = { m: 64000, S: 122.6, CLa: 5.7, k: 1 / (Math.PI * 10.45 * 0.8), T0: 285000 };
const CF = [
  { n: '0', CL0: 0.17, CD0: 0.020, st: 13, sw: 9.9, vfe: 350 }, { n: '1', CL0: 0.30, CD0: 0.026, st: 15, sw: 11.4, vfe: 235 },
  { n: '1+F', CL0: 0.55, CD0: 0.036, st: 15, sw: 11.1, vfe: 225 }, { n: '2', CL0: 0.72, CD0: 0.045, st: 15.5, sw: 11.3, vfe: 215 },
  { n: '3', CL0: 0.90, CD0: 0.062, st: 15.7, sw: 11.2, vfe: 195 }, { n: 'FULL', CL0: 1.10, CD0: 0.085, st: 16, sw: 11.1, vfe: 190 },
];
const vAt = (cf, aDeg) => Math.sqrt(2 * AF.m * G0 / (RHO0 * AF.S * (cf.CL0 + AF.CLa * aDeg * RD))) / KT;
const speeds = conf => { const cf = CF[conf]; return { vs: vAt(cf, cf.st), vsw: vAt(cf, cf.sw), vls: vAt(cf, cf.st) * 1.23 }; };
const tMax = h => AF.T0 * Math.pow(rhoAt(h) / RHO0, 0.8);
const thrustOf = (n, h) => tMax(h) * (0.035 + 0.965 * Math.pow(lim_((n - 0.2) / 0.8, 0, 1), 1.7));
const n1For = (T, h) => 0.2 + 0.8 * Math.pow(lim_((T / tMax(h) - 0.035) / 0.965, 0, 1), 1 / 1.7);
const THR = { idle: 0.2, clb: 0.88, mct: 0.84, toga: 0.97 };

/* ---------- Zustand ---------- */
// x entlang des Bezugskurses hdg0, z nach rechts (m); h ft über Meer, v kt CAS, gam/pitch/bank Grad, psi Kurs in Grad.
// a, l, vm = aktive Betriebsarten (Schub, seitlich, vertikal), aL/aV = vorgewählt; sel = Werte am FCU; ch = wann sich was geändert hat
function newState(o) {
  const s = Object.assign({ t: 0, x: 0, z: 0, h: 5000, v: 250, gam: 0, psi: 270, bank: 0, thr: 0.5, conf: 0, gear: 0, gp: null, sb: 0,
    a: 'SPEED', vm: 'ALT', l: 'HDG', aV: '', aL: '', ap: 1, at: 1, fd: 1, law: 'normal', hp: 0, hg: 0, hv: 0, altH: null, rte: null, leg: 0, ra1: null, vFalse: null, lvr: 'CL' }, o || {});
  s.sel = Object.assign({ spd: s.v, hdg: s.psi, alt: s.h, vs: 0, fpa: 0 }, (o || {}).sel); s.ch = { a: -99, vm: -99, l: -99, e: -99 };
  if (s.gp === null) s.gp = s.gear; if (s.altH === null) s.altH = s.h;
  derive(s, 0); if (!o || o.thr === undefined) s.thr = n1For(s.D + AF.m * G0 * Math.sin(s.gam * RD), s.h);
  return s;
}
const clone = s => Object.assign({}, s, { sel: Object.assign({}, s.sel), ch: Object.assign({}, s.ch) });
function derive(s, gdot) {
  const cf = CF[s.conf], rho = rhoAt(s.h); s.V = Math.max(30, s.v * KT / Math.sqrt(rho / RHO0)); s.q = 0.5 * rho * s.V * s.V;
  s.n = (Math.cos(s.gam * RD) + s.V * gdot / G0) / Math.max(0.5, Math.cos(s.bank * RD)); s.CL = AF.m * G0 * s.n / (s.q * AF.S);
  s.al = (s.CL - cf.CL0) / AF.CLa / RD; s.D = s.q * AF.S * (cf.CD0 + s.CL * s.CL * AF.k + s.gp * 0.018 + s.sb * 0.035 + Math.max(0, s.al - cf.st + 1.5) * 0.02);
  s.pitch = s.al + s.gam; s.vs = s.V * Math.sin(s.gam * RD) / FT * 60; s.warn = s.al > cf.sw ? 1 : 0;
}
// Betriebsart setzen: key 'a' | 'vm' | 'l'; der Rahmen auf der FMA leuchtet danach 10 s
function mode(s, key, v) { if (s[key] !== v) { s[key] = v; s.ch[key] = s.t; } }
function eng(s, k, v) { if (s[k] !== v) { s[k] = v; s.ch.e = s.t; } }

/* ---------- Seitliche Bahn: Punkte {n, x, z}; Ablage vom aktuellen Bein (m, rechts +) ---------- */
function legGeo(s, W) {
  const L = s.rte; if (!L || L.length < 2) return null; const i = Math.min(s.leg, L.length - 2), a = L[i], b = L[i + 1], dx = b.x - a.x, dz = b.z - a.z, D = Math.hypot(dx, dz) || 1, ux = dx / D, uz = dz / D;
  const al = (s.x - a.x) * ux + (s.z - a.z) * uz, xt = (s.z - a.z) * ux - (s.x - a.x) * uz;
  return { xt, to: D - al, crs: wrap(Math.atan2(dz, dx) / RD + W.hdg0) };
}
// «DIR TO»: gerades Bein vom Ort des Flugzeugs zum Punkt
function dirTo(s, p) { s.rte = [{ n: 'T-P', x: s.x, z: s.z }, p]; s.leg = 0; mode(s, 'l', 'NAV'); s.aL = ''; }

/* ---------- Ein Schritt: Führung, Schub, Bewegung ---------- */
// W: { hdg0, elev (ft Platzhöhe), rwx (Schwelle x), gs (Gleitwinkel), hts(x, z) → Geländehöhe in ft über Meer }
const gsAlt = (W, x) => W.elev + 50 + Math.max(0, W.rwx - x) * Math.tan((W.gs || 3) * RD) / FT;
function step(s, W, dt) {
  s.t += dt; const V = s.V, dh = s.sel.alt - s.h;
  /* seitlich */
  let bk = 0; const mB = 25;
  if (s.l === 'HDG' || s.l === 'TRK') bk = lim_(1.5 * dAng(s.psi, s.sel.hdg), -mB, mB);
  else if (s.l === 'NAV') { const g = legGeo(s, W); if (g) { if (s.rte.length - 2 > s.leg) { const nx = s.rte[s.leg + 2], b = s.rte[s.leg + 1], c2 = wrap(Math.atan2(nx.z - b.z, nx.x - b.x) / RD + W.hdg0), R = V * V / (G0 * Math.tan(mB * RD)); if (g.to < R * Math.tan(Math.min(60, Math.abs(dAng(g.crs, c2)) / 2) * RD) + V * 2) s.leg++; } const q = legGeo(s, W); bk = lim_(1.5 * dAng(s.psi, wrap(q.crs - lim_(q.xt / (V * 14) / RD, -40, 40))), -mB, mB); } }
  else if (s.l === 'LOC') bk = lim_(1.5 * dAng(s.psi, wrap(W.hdg0 - lim_(s.z / (V * 12) / RD, -30, 30))), -mB, mB);
  if (s.aL === 'NAV') { const g = legGeo(s, W), d = g ? dAng(s.psi, g.crs) : 0, R = V * V / (G0 * Math.tan(mB * RD)); if (g && Math.abs(g.xt) < Math.max(200, R * (1 - Math.cos(d * RD)) * 1.1) && (Math.abs(g.xt) < 200 || g.xt * d > 0)) { mode(s, 'l', 'NAV'); s.aL = ''; } }
  s.bank += lim_(bk - s.bank, -5 * dt, 5 * dt); s.psi = wrap(s.psi + G0 * Math.tan(s.bank * RD) / V / RD * dt);
  /* vertikal */
  const W_ = AF.m * G0, T = thrustOf(s.thr, s.h), exc = (T - s.D) / W_, onP = () => (exc - lim_((s.sel.spd - s.v) * KT * 0.09, -1.1, 1.1) / G0) / RD;
  // Höhe einfangen (ALT*): je schneller das Steigen, desto früher
  if (/^(V\/S|FPA|OP CLB|OP DES|SRS)$/.test(s.vm) && s.ap && Math.sign(dh) === Math.sign(s.vs) && Math.abs(dh) < Math.max(80, Math.abs(s.vs) * 0.19) && Math.abs(s.vs) > 200) { s.capV = Math.abs(s.vs); s.capH = Math.abs(dh); mode(s, 'vm', 'ALT*'); s.aV = ''; if (/THR|TOGA/.test(s.a) && s.at) mode(s, 'a', 'SPEED'); }
  let gc = s.gam; const vsg = f => Math.asin(lim_(f * FT / 60 / V, -0.3, 0.3)) / RD;
  if (s.hp) gc = s.hp === 'gs' ? vsg(-V * Math.tan((W.gs || 3) * RD) / FT * 60 + lim_((gsAlt(W, s.x) - s.h) * 5, -500, 500)) : s.hg;       // Pilot fliegt von Hand: Gleitweg oder Bahnwinkel
  else if (s.vm === 'ALT') gc = vsg(lim_((s.altH - s.h) * 6, -900, 900));
  else if (s.vm === 'ALT*') { gc = vsg(Math.sign(dh) * s.capV * Math.min(1, Math.abs(dh) / Math.max(60, s.capH))); if (Math.abs(dh) < 25) { mode(s, 'vm', 'ALT'); s.altH = s.sel.alt; } }
  else if (s.vm === 'V/S') gc = vsg(s.sel.vs);
  else if (s.vm === 'FPA') gc = s.sel.fpa;
  else if (s.vm === 'G/S') gc = vsg(-V * Math.tan((W.gs || 3) * RD) / FT * 60 + lim_((gsAlt(W, s.x) - s.h) * 5, -400, 400));
  else if (s.vm === 'FLARE') gc = -1.4;                                     // zu frühes Abfangen: Bahn wird flacher (Lehrwert)
  else if (s.vm === 'OP CLB' || s.vm === 'SRS') gc = lim_(onP(), 0, 15);
  else if (s.vm === 'OP DES') gc = lim_(onP(), -7, 0);
  /* Schub */
  let tc = s.thr; const Tn = s.D + W_ * Math.sin(gc * RD) + AF.m * lim_((s.sel.spd - s.v) * KT * 0.3, -1.6, 1.6);
  if (s.a === 'SPEED' || s.a === 'MAN THR') tc = lim_(n1For(Tn, s.h), THR.idle, THR.clb);
  else if (s.a === 'THR CLB') tc = THR.clb; else if (s.a === 'THR IDLE') tc = THR.idle; else if (s.a === 'MAN MCT') tc = THR.mct; else if (s.a === 'MAN TOGA') tc = THR.toga;
  s.thr += lim_(tc - s.thr, -0.14 * dt, 0.16 * dt);
  /* Bewegung */
  const gm = (s.hv || (s.hp ? 0.12 : 0.14)) * G0 / V / RD, g0 = s.gam; s.gam += lim_((gc - s.gam) / 1.2, -gm, gm) * dt; s.gp += lim_(s.gear - s.gp, -dt / 9, dt / 9);
  derive(s, dt ? (s.gam - g0) * RD / dt : 0); if (s.al > CF[s.conf].st - 1) s.gam -= 1.5 * dt;
  const acc = (thrustOf(s.thr, s.h) - s.D) / AF.m - G0 * Math.sin(s.gam * RD); s.v = Math.max(60, s.v + acc * dt / KT * Math.sqrt(rhoAt(s.h) / RHO0) - s.vs / 60 * dt * s.v * 1.45e-5);
  const c = Math.cos(s.gam * RD) * s.V * dt, r = (s.psi - W.hdg0) * RD; s.x += c * Math.cos(r); s.z += c * Math.sin(r); s.h += s.vs / 60 * dt;
  s.ra = s.h - W.hts(s.x, s.z);
  return s;
}

/* ---------- Handgriffe der Crew ---------- */
const DO = {
  vs(s, v) { s.sel.vs = v; mode(s, 'vm', 'V/S'); s.aV = 'ALT'; if (s.at) mode(s, 'a', 'SPEED'); s.hp = 0; },
  fpa(s, v) { s.sel.fpa = v; mode(s, 'vm', 'FPA'); s.aV = 'ALT'; if (s.at) mode(s, 'a', 'SPEED'); s.hp = 0; },
  open(s, alt) { if (alt !== undefined) s.sel.alt = alt; const up = s.sel.alt > s.h; mode(s, 'vm', up ? 'OP CLB' : 'OP DES'); s.aV = 'ALT'; mode(s, 'a', up ? 'THR CLB' : 'THR IDLE'); eng(s, 'at', 1); s.lvr = 'CL'; s.hp = 0; },
  level(s) { mode(s, 'vm', 'ALT'); s.altH = s.h + s.vs / 60 * 4; s.sel.vs = 0; s.aV = ''; if (s.at) mode(s, 'a', 'SPEED'); s.hp = 0; },
  toga(s, spd) { mode(s, 'a', 'MAN TOGA'); mode(s, 'vm', 'SRS'); s.sel.hdg = s.psi; mode(s, 'l', 'GA TRK'); s.aV = 'ALT'; s.aL = ''; s.lvr = 'TOGA'; s.hp = 0; s.sel.spd = spd || s.sel.spd; s.ra1 = null; },
  hdg(s, h) { s.sel.hdg = wrap(h); mode(s, 'l', 'HDG'); },
};

/* ---------- Situationen ---------- */
// init: gemeinsame Ausgangslage. tc: Zeit der Eingabe (s). trap(s): Eingabe im wirklichen Flug, plan(s): was die Crew meint.
// auto(s, who, C): läuft bei jedem Schritt. bad(s, C) / good(s, C): Ende. fix: Auswege {id: [Text, Funktion]}. tf: Zeitraffer.
const APP = { conf: 5, gear: 1, v: 140 }, zero = () => 0;
const ROUTE_H = [{ n: 'ALPHA', x: -60000, z: 0 }, { n: 'BRAVO', x: 90000, z: 0 }, { n: 'CHARLIE', x: 400000, z: 0 }];
const ROZO = { n: 'ROZO', x: 57000, z: -500 }, ROMEO = { n: 'R', x: 150 * NM * Math.cos(-122.5 * RD), z: 150 * NM * Math.sin(-122.5 * RD) };
const SC = {
  fpa: { n: 'The number 33', s: 'Descent rate instead of descent angle', W: { hdg0: 52.5, elev: 492, rwx: 0, gs: 3.3, gel: 'vosges' }, tc: 10, view: 'side',
    plan_: 'Descend from 5,000 ft on a path of 3.3 degrees.',
    init: o => ({ x: -23900 - 700, h: 5000, v: 155, psi: 52.5, conf: 3, gear: 1, sel: { alt: 1500, spd: 150 } }),
    trap: s => DO.vs(s, -3300), plan: s => { DO.fpa(s, -3.3); mode(s, 'l', 'TRK'); },
    bad: s => s.ra < 330 ? 'Terrain. The ridge is ' + (Math.round((s.h - s.ra) / 100) * 100).toLocaleString('en-US') + ' ft high here.' : '', good: (s, C) => C.fixed && s.t - C.tf > 14 && s.ra > 900 ? 'Back on a safe path.' : '',
    fix: { fpa: ['Change to FPA −3.3°', s => { mode(s, 'l', 'TRK'); DO.fpa(s, -3.3); }], level: ['Level off', s => DO.level(s)], toga: ['Take-off thrust, climb', s => { s.sel.alt = 5000; DO.toga(s, 160); }] } },
  ga: { n: 'Not quite TOGA', s: 'Go-around in fog, levers one notch short', W: { hdg0: 270, elev: 0, rwx: 0, vis: 1100 }, tc: 8, view: 'both',
    plan_: 'No runway in sight at minimum. Go around with TOGA thrust.',
    init: () => Object.assign({ x: -(255 / Math.tan(3 * RD) * FT), h: 305, psi: 270, gam: -3, vm: 'G/S', l: 'LOC', sel: { alt: 3000, spd: 140 } }, APP),
    trap: s => { mode(s, 'a', 'MAN MCT'); s.lvr = 'MCT'; eng(s, 'at', 0.5); }, plan: s => DO.toga(s, 145),
    auto(s, who) { if (who === 'r' && s.vm === 'G/S' && s.h < 62 && !s.hp) { eng(s, 'ap', 0); s.hp = 'gam'; s.hg = 5; s.hv = 0.34; } if (s.vm === 'SRS' && s.h > 400) s.gear = 0; s.hmin = Math.min(s.hmin === undefined ? 9e9 : s.hmin, s.h); },
    bad: (s, C) => !C.fixed && s.hp && s.h > 260 ? 'Lowest height: ' + Math.round(s.hmin) + ' ft. Only then did a hand on the stick stop it.' : '', good: (s, C) => C.fixed && s.h > 420 ? 'Go-around flown. Lowest height: ' + Math.round(s.hmin) + ' ft.' : '',
    fix: { toga: ['Levers fully to TOGA', s => { eng(s, 'at', 1); s.hv = 0; DO.toga(s, 145); }] } },
  mem: { n: 'An old number comes back', s: 'Altitude changed during ALT*', W: { hdg0: 270, elev: 0, rwx: 11500 }, tc: null, view: 'side',
    plan_: 'Go-around. Cleared to climb to 5,000 ft.',
    init: o => ({ x: 0, h: 2050, v: 150, gam: 4.5, psi: 270, conf: 3, gear: 0, gp: 0.6, vm: 'SRS', a: 'MAN TOGA', l: 'NAV', rte: [{ n: 'A', x: -9000, z: 0 }, { n: 'B', x: 90000, z: 0 }], aV: 'ALT', thr: 0.75, sel: { alt: 3000, spd: 160, vs: o.plain ? 0 : -2600 } }),
    when: s => s.vm === 'ALT*' && s.h > 2600, 
    trap: (s, o) => { s.sel.alt = 5000; s.sel.vs = o.plain ? Math.round(s.vs / 100) * 100 : -2600; mode(s, 'vm', 'V/S'); s.sel.hdg = Math.round(s.psi); mode(s, 'l', 'HDG'); s.aV = 'ALT'; mode(s, 'a', 'SPEED'); s.lvr = 'CL'; },
    plan: s => { DO.open(s, 5000); }, bad: (s, C) => s.h < 1300 ? 'Diving through 1,300 ft on autopilot.' : '', good: (s, C) => C.fixed && s.t - C.tf > 16 && s.vs > 500 || C.o.plain && s.h > 4900 ? 'Climbing to 5,000 ft.' : '',
    fix: { open: ['Pull ALT: open climb', s => DO.open(s, 5000)], hand: ['Autopilot off, pitch up', s => { eng(s, 'ap', 0); s.hp = 'gam'; s.hg = 6; s.hv = 0.3; }] } },
  hdg: { n: 'Armed is not active', s: 'NAV waits, the aircraft flies a heading', W: { hdg0: 245, elev: 0, rwx: 9e6 }, tc: 15, view: 'top', tf: 10, high: 1,
    plan_: 'Cleared direct on course. Follow the route with NAV.',
    init: () => ({ x: 0, z: 1600, h: 33000, v: 268, psi: 257, rte: ROUTE_H, leg: 0, sel: { alt: 33000, spd: 268, hdg: 257 } }),
    trap: s => { s.aL = 'NAV'; s.ch.l = s.t; }, plan: s => mode(s, 'l', 'NAV'),
    bad: s => s.z > 20 * NM ? '20 NM off the route. NAV was never active.' : '', good: (s, C) => C.fixed && s.l === 'NAV' && Math.abs(s.z) < 700 ? 'NAV is active. Back on the route.' : '',
    fix: { cross: ['Heading 215 to cross the route', s => { DO.hdg(s, 215); s.aL = 'NAV'; }] } },
  idle: { n: 'Thrust asleep', s: 'Flying by hand, thrust stays at idle', W: { hdg0: 270, elev: 0, rwx: 0 }, tc: 12, view: 'side', off: 1,
    plan_: 'Visual approach by hand. Autothrust holds 140 kt.',
    init: () => Object.assign({}, APP, { x: -8600, h: 2050, v: 147, psi: 270, gam: -5, vm: 'OP DES', a: 'THR IDLE', ap: 0, hp: 'gam', hg: -5, thr: 0.2, lvr: 'CL', sel: { alt: 300, spd: 140 } }),
    trap: s => { s.hp = 'gs'; }, plan: s => { s.hp = 'gs'; mode(s, 'a', 'SPEED'); mode(s, 'vm', ''); mode(s, 'l', ''); eng(s, 'fd', 0); },
    bad: s => s.v < speeds(s.conf).vls - 13 ? 'Far below the lowest safe speed, thrust still idle.' : '', good: (s, C) => C.fixed && s.t - C.tf > 12 && s.v > 134 ? 'Speed is under control again.' : '',
    fix: { fd: ['Both flight directors off', s => { eng(s, 'fd', 0); mode(s, 'vm', ''); mode(s, 'l', ''); mode(s, 'a', 'SPEED'); }], toga: ['Go around: TOGA', s => { s.sel.alt = 4000; s.v0 = s.v; DO.toga(s, 145); }] } },
  ra: { n: 'One sensor lies', s: 'Radio altimeter shows −6 ft in the air', W: { hdg0: 270, elev: 0, rwx: 0 }, tc: 10, view: 'side', off: 1, tf: 0.6,
    plan_: 'Automatic approach. The autopilot follows the glide path, autothrust holds 140 kt.',
    init: () => Object.assign({ x: -(1950 / Math.tan(3 * RD) * FT), h: 2000, psi: 270, gam: -3, vm: 'G/S', l: 'LOC', sel: { alt: 4000, spd: 140 } }, APP),
    trap: s => { s.ra1 = -6; mode(s, 'vm', 'FLARE'); mode(s, 'a', 'THR IDLE'); }, plan: () => {},
    bad: s => s.v < speeds(s.conf).vls - 13 ? 'Far below the lowest safe speed, nobody pushed the levers.' : '', good: (s, C) => C.fixed && s.t - C.tf > 12 && s.v > 134 ? 'Speed is under control again.' : '',
    fix: { toga: ['Go around: TOGA', s => DO.toga(s, 145)], raw: ['Autopilot and autothrust off', s => { eng(s, 'ap', 0); eng(s, 'at', 0); eng(s, 'fd', 0); mode(s, 'vm', ''); mode(s, 'l', ''); mode(s, 'a', 'MAN THR'); s.hp = 'gs'; }] } },
  wpt: { n: 'The wrong R', s: 'A waypoint 150 NM away', W: { hdg0: 197, elev: 3162, rwx: 9e6, gel: 'cali' }, tc: 10, view: 'top', tf: 4,
    plan_: 'Direct to ROZO, straight down the valley, descending.',
    init: () => ({ x: 1500, h: 12600, v: 240, psi: 197, vm: 'OP DES', a: 'THR IDLE', l: 'HDG', aV: 'ALT', gam: -3.4, thr: 0.2, sel: { alt: 5000, spd: 240 } }),
    trap: s => dirTo(s, ROMEO), plan: s => dirTo(s, ROZO),
    bad: s => s.ra < 700 ? 'Terrain. The aircraft has left the valley.' : '', good: (s, C) => C.fixed && s.t - C.tf > 40 && s.ra > 3000 && Math.abs(s.bank) < 3 ? 'Climbing, on the way back to the valley.' : '',
    fix: { back: ['Climb and turn back', s => { DO.open(s, 16000); DO.hdg(s, 280); s.v = s.v; }], rozo: ['Direct ROZO and climb', s => { DO.open(s, 16000); dirTo(s, ROZO); }] } },
  drop: { n: 'The autopilot gives up', s: 'False speed at 35,000 ft', W: { hdg0: 270, elev: 0, rwx: 9e6 }, tc: 10, view: 'both', high: 1,
    plan_: 'Level cruise at FL350, 255 kt.',
    init: () => ({ x: 0, h: 35000, v: 255, psi: 270, vm: 'ALT', l: 'NAV', rte: [{ n: 'A', x: -90000, z: 0 }, { n: 'B', x: 900000, z: 0 }], sel: { alt: 35000, spd: 255 } }),
    trap: s => { eng(s, 'ap', 0); eng(s, 'at', 0); eng(s, 'fd', 0); s.law = 'alt'; s.vFalse = 1; mode(s, 'a', 'THR LK'); mode(s, 'vm', ''); mode(s, 'l', ''); s.hp = 'gam'; s.hg = 0; }, plan: () => {},
    auto(s, who, C) { if (who === 'r' && C.on && !C.fixed && s.t > C.ton + 4) { s.hg = 6.5; s.hv = 0.3; } if (who === 'r' && C.fixed) s.hg = s.v < 246 && s.h > 35100 ? -1.6 : 0; if (s.vFalse && s.t > C.ton + 32) s.vFalse = null; },
    bad: s => s.warn && s.v < speeds(0).vsw + 4 ? 'Stall warning. The speed was never the problem, the pull was.' : '', good: (s, C) => C.fixed && s.t > C.ton + 36 && Math.abs(s.gam) < 0.6 ? 'The speed indication is back. Nothing was lost.' : '',
    fix: { hold: ['Hold pitch and thrust', s => { s.hp = 'gam'; s.hv = 0.12; }] } },
  scan: { n: 'Keep looking', s: 'How old is your picture?', W: { hdg0: 270, elev: 0, rwx: 9e6 }, tc: 1e9, view: 'both', plan_: '',
    init: () => ({ x: 0, h: 9000, v: 250, psi: 270, sel: { alt: 9000, spd: 250, hdg: 270 } }), trap: zero, plan: zero, bad: zero, good: zero, fix: {},
    auto(s) { const k = Math.floor((s.t + 10) / 14); if (k === s.sk) return; s.sk = k; const q = k % 6; if (q === 1) DO.open(s, 6000); else if (q === 2) DO.hdg(s, s.psi + 35); else if (q === 3) s.sel.spd = 215; else if (q === 4) { DO.open(s, 9000); } else if (q === 5) DO.hdg(s, s.psi - 50); else if (k) s.sel.spd = 250; } },
  rwy: { n: 'Runway change', s: 'Head down or head up', W: { hdg0: 270, elev: 0, rwx: 9e6 }, tc: 6, view: 'top', tf: 2, plan_: 'Turn right 60 degrees for the other runway.',
    init: () => ({ x: 0, h: 4000, v: 200, psi: 270, conf: 1, sel: { alt: 4000, spd: 200, hdg: 270 } }), trap: (s, o) => { s.hd = o.fms ? 45 : 5; }, plan: s => DO.hdg(s, 330),
    auto(s, who, C) { if (who === 'r' && s.hd !== undefined) { if (s.t > C.ton + s.hd && s.l === 'HDG' && s.sel.hdg !== 330) { DO.hdg(s, 330); C.dist = Math.hypot(s.x - C.x0, s.z - C.z0); } } },
    bad: zero, good: (s, C) => C.dist && dAng(s.psi, 330) < 2 && s.t > C.ton + s.hd + 24 ? 'Head down for ' + s.hd + ' s, ' + (C.dist / NM).toFixed(1) + ' NM flown on the old heading.' : '', fix: {} },
  // Stufen der Automatik: gleicher Flug, einmal von Hand, dann mit Flight director, gewählt und gemanagt (setLevel in 50-ablauf.js)
  lvl: { n: 'Levels of automation', s: 'Who flies, who decides', W: { hdg0: 270, elev: 0, rwx: 9e6 }, tc: 1e9, view: 'both', plan_: '',
    init: () => ({ x: 0, h: 6000, v: 220, psi: 270, l: 'NAV', rte: [{ n: 'A', x: -4000, z: 0 }, { n: 'KOVAR', x: 1900, z: 0 }, { n: 'RIBSU', x: 6100, z: 3400 }, { n: 'ODLIM', x: 13000, z: 3400 }, { n: 'ABTOL', x: 90000, z: -20000 }], sel: { alt: 6000, spd: 220, hdg: 270 } }), trap: zero, plan: zero, bad: zero, good: zero, fix: {},
    auto(s) { if (s.hp === 'gam') { s.hg = 0.55 * Math.sin(s.t * 0.42) + 0.3 * Math.sin(s.t * 1.1); s.bank += 0.16 * Math.sin(s.t * 0.7); }
      // ohne NAV dreht die Crew den Kurs selbst, ein paar Sekunden zu spät
      if (s.l === 'HDG') { const L = s.rte; let i = 0; while (i < L.length - 2 && s.x > L[i + 1].x + 350) i++; s.leg = i; s.sel.hdg = Math.round(wrap(Math.atan2(L[i + 1].z - L[i].z, L[i + 1].x - L[i].x) / RD + 270)); } } },
};
const TRAPS = ['fpa', 'ga', 'mem', 'hdg', 'idle', 'ra', 'wpt', 'drop'];
// Flug anlegen und weiterrechnen. o: { plain, fms, delay (s), clean (keine Falle: r fliegt wie g) }
function newFlight(id, o, hts) {
  const D = SC[id], W = Object.assign({ gs: 3 }, D.W, { hts: hts || (() => D.W.elev) }), C = { id, o: o || {}, W, on: 0, ton: 0, fixed: '', tf: 0, end: '', ok: 0 };
  C.r = newState(D.init(C.o)); C.g = newState(D.init(C.o)); C.tc = D.tc === null ? null : D.tc + (C.o.delay || 0);
  if (C.o.delay && id !== 'mem') { const dx = C.r.V * C.o.delay; for (const s of [C.r, C.g]) { if (id === 'ga' || id === 'ra' || id === 'idle') { s.h += -s.vs / 60 * C.o.delay; } s.x -= dx * Math.cos(s.gam * RD); derive(s, 0); } }
  return C;
}
function stepFlight(C, dt) {
  const D = SC[C.id]; if (C.end) return; const s = C.r;
  if (!C.on && (C.tc === null ? D.when(s) : s.t >= C.tc)) { C.on = 1; C.ton = s.t; C.x0 = s.x; C.z0 = s.z; D.plan(C.g, C.o); (C.o.clean ? D.plan : D.trap)(s, C.o); }
  for (const [q, who] of [[s, 'r'], [C.g, 'g']]) { step(q, C.W, dt); if (D.auto) D.auto(q, C.o.clean ? 'g' : who, C); }
  if (C.on && !C.o.clean) { const b = !C.fixed || s.t - C.tf > 25 ? D.bad(s, C) : ''; if (b) { C.end = b; C.ok = 0; } else { const g = D.good(s, C); if (g) { C.end = g; C.ok = 1; } } }
}
function applyFix(C, k) { const f = SC[C.id].fix[k]; if (!f || C.end || !C.on) return false; f[1](C.r); C.fixed = k; C.tf = C.r.t; return true; }
const gapOf = C => { const a = C.r, b = C.g; return { d: Math.hypot(a.x - b.x, a.z - b.z, (a.h - b.h) * FT), h: a.h - b.h, v: a.v - b.v, side: Math.hypot(a.x - b.x, a.z - b.z) }; };
// Blick voraus: Kopie der Lage T Sekunden weiterrechnen, liefert Punkte und die Zeit bis zum Gelände
function ahead(s, W, T, st) { const q = clone(s), P = [[q.x, q.h, q.z, 0]]; let hit = null; for (let t = 0; t < T; t += 0.25) { step(q, W, 0.25); if (Math.abs((t + 0.25) % (st || 2)) < 0.01) P.push([q.x, q.h, q.z, t + 0.25]); if (q.ra < 0) { hit = t + 0.25; P.push([q.x, q.h, q.z, hit]); break; } } return { P, hit, q }; }

/* ---------- FMA: fünf Spalten, je bis zu drei Zeilen [Text, Farbe, Rahmen]; g aktiv, c vorgewählt, w weiss, a gelb, r rot ---------- */
function fma(s) {
  const bx = k => s.t - s.ch[k] < 10 && s.ch[k] >= 0 ? 1 : 0, mi = n => (n < 0 ? '−' : '+') + Math.abs(n), a = s.a;
  const c0 = !a ? [] : /^MAN (TOGA|MCT)$/.test(a) ? [['MAN', 'w', bx('a')], [a.slice(4), 'w', 0]] : a === 'MAN THR' ? [] : a === 'THR LK' ? [['THR LK', 'a', bx('a')]] : [[a, 'g', bx('a')]];
  const v = s.vm, c1 = v ? [[v === 'V/S' ? 'V/S ' + mi(Math.round(s.sel.vs / 100) * 100) : v === 'FPA' ? 'FPA ' + mi(s.sel.fpa) + '°' : v, 'g', bx('vm')]] : [];
  if (s.aV && v) c1.push([s.aV, 'c', 0]);
  const c2 = s.l && !s.byHand ? [[s.l, 'g', bx('l')]] : []; if (s.aL) c2.push([s.aL, 'c', 0]);
  const ap = /^(G\/S|FLARE)$/.test(v) ? [['CAT 3', 'w', 0], ['SINGLE', 'w', 0]] : [];
  return [c0, c1, c2, ap, [[s.ap ? 'AP1' : '', 'w', s.ap ? bx('e') : 0], [s.fd ? '1FD2' : '', 'w', 0], [s.at ? 'A/THR' : '', s.at === 1 ? 'w' : 'c', 0]]];
}
const fmaKey = s => [s.a, s.vm + (s.vm === 'V/S' ? s.sel.vs : ''), s.l, s.aL, s.ap].join('|');

/* ---------- Bild im Kopf (scan): jede Angabe bleibt so, wie sie beim letzten Hinsehen war ---------- */
const newPic = s => ({ alt: { t: s.t, h: s.h, vs: s.vs }, spd: { t: s.t, v: s.v, V: s.V }, hdg: { t: s.t, psi: s.psi, r: 0 }, x: s.x, z: s.z, t: s.t });
function look(p, s, k) { if (k === 'alt') p.alt = { t: s.t, h: s.h, vs: s.vs }; else if (k === 'spd') p.spd = { t: s.t, v: s.v, V: s.V }; else { p.hdg = { t: s.t, psi: s.psi }; p.x = s.x; p.z = s.z; } }
function stepPic(p, W, dt) { p.t += dt; const r = (p.hdg.psi - W.hdg0) * RD; p.x += p.spd.V * Math.cos(r) * dt; p.z += p.spd.V * Math.sin(r) * dt; }
const picState = p => ({ x: p.x, z: p.z, h: p.alt.h + p.alt.vs / 60 * (p.t - p.alt.t), v: p.spd.v, psi: p.hdg.psi });

if (typeof module !== 'undefined') module.exports = { SC, TRAPS, CF, speeds, newState, newFlight, stepFlight, applyFix, step, gapOf, ahead, fma, fmaKey, newPic, look, stepPic, picState, dAng, wrap, FT, NM, RD, ROZO, ROMEO, clone, legGeo };
