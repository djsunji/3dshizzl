// Rechenkern des Modells «Radar Vectors & PAR» (auch mit node prüfbar, siehe ../pruefen.js): Flugzeug, das Steuerkursen folgt, mit
// Wind, Lotse für Vektoren, Rundsicht- und Präzisionsradar, Sektoren mit Mindesthöhen, Radargenauigkeit, Bewertung der eigenen
// Führung, Übungsfragen.
// Bild und Rechnung: 1 Einheit = 1 km, x nach Osten, z nach Süden (Nord = −z), Höhen in ft über Meer, Kurse rechtweisend = missweisend.
const NMK = 1.852, FTK = 0.0003048, G0 = 9.80665, KT = 0.514444, D2R = Math.PI / 180;
const w360 = a => ((a % 360) + 360) % 360;
const w180 = a => { const b = w360(a); return b > 180 ? b - 360 : b; };
function dirT(t) { const r = t * D2R; return { x: Math.sin(r), z: -Math.cos(r) }; }
const clampN = (v, a, b) => Math.max(a, Math.min(b, v));
const rng = s => { let a = s >>> 0 || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const fm = n => Math.round(n).toLocaleString('en-US'), p3 = h => String(Math.round(w360(h)) || 360).padStart(3, '0');

/* ---------- Flugplatz und Anlagen ---------- */
// Waldau (erfunden, wie in ils/ und gbas-mls/): Piste 09/27, 2,600 m, 1,400 ft. Anflug auf 27 von Osten.
const THR_FT = 1400, GPA = 3, RWY_LEN = 2.6, TCH = 50;
const THR27 = { x: RWY_LEN / 2, z: 0 }, THR09 = { x: -RWY_LEN / 2, z: 0 }, THR = THR27, RWY_TRK = 270;
function rwyDist(x, z) { const u = clampN(x, THR09.x, THR27.x); return Math.hypot(x - u, z); }
const TG = Math.tan(GPA * D2R), GPI = TCH * FTK / TG, TDZ = THR27.x - GPI;       // Aufsetzpunkt: dort trifft der Gleitweg die Piste
const FTNM = NMK * TG / FTK;                                                       // Höhe je NM auf 3°: 318 ft
const pathFt = nm => THR_FT + nm * FTNM, nmOf = x => (x - TDZ) / NMK, xOf = nm => TDZ + nm * NMK;
// PAR 940 m hinter dem Aufsetzpunkt (vom Anflug aus) und 150 m neben der Achse; Rundsichtradar südlich der Piste
const PAR = { x: TDZ - 0.94, z: 0.15 }, ASR = { x: -0.75, z: 0.5 };
// Abdeckung des PAR nach Annex 10: 20° seitlich, 7° in der Höhe, mindestens 9 NM
const PARC = { az: 10, e0: -1, e1: 6, nm: 9 };
const parAz = p => Math.atan2(-(p.z - PAR.z), p.x - PAR.x) / D2R;                 // + = rechts der Achse für den anfliegenden Piloten (Norden)
const parD = p => Math.hypot(p.x - PAR.x, p.z - PAR.z), parEl = p => Math.atan2((p.ft - THR_FT) * FTK, parD(p)) / D2R;
const inPar = p => p.x > PAR.x && Math.abs(parAz(p)) <= PARC.az && parEl(p) >= PARC.e0 && parEl(p) <= PARC.e1 && parD(p) <= PARC.nm * NMK;
// Grösster zulässiger Fehler auf der Achse (m): seitlich 0.6 % der Entfernung, mindestens 9 m; Höhe 0.4 %, mindestens 6 m
const errAz = km => Math.max(9, 6 * km), errEl = km => Math.max(6, 4 * km);
const SCAN = { asr: 4, par: 1 };                                                   // Sekunden bis zum nächsten Bild

/* ---------- Mindesthöhen für Radarvektoren ---------- */
// Sektoren aus Rechtecken [x0, x1, z0, z1]; ft: Mindesthöhe (Gelände + 1,000 ft, in den Bergen + 2,000 ft; die Seite prüft das am Gelände)
const SECT = [
  { n: 'Plain', ft: 3500, r: [[3, 38, -34, 4], [-5, 3, -34, 2]] }, { n: 'Hills', ft: 7500, r: [[-14, -5, -34, -5]] },
  { n: 'West', ft: 12000, r: [[-36, -14, -34, 34]] }, { n: 'South', ft: 13000, r: [[3, 38, 4, 34], [-14, 3, 2, 34], [-14, -5, -5, 2]] },
];
const mvaAt = (x, z) => { for (const s of SECT) for (const r of s.r) if (x >= r[0] && x < r[1] && z >= r[2] && z < r[3]) return s; return SECT[3]; };
// Kälte: ein Höhenmesser zeigt bei kalter Luft zu viel an, rund 4 % der Höhe über dem Platz je 10 °C unter ISA
const isaT = ft => 15 - 1.98 * ft / 1000, coldK = oat => Math.max(0, (isaT(THR_FT) - oat) * 0.004), trueFt = (ind, oat) => THR_FT + (ind - THR_FT) * (1 - coldK(oat));
const coldAdd = (mva, oat) => { const k = coldK(oat); return Math.ceil((THR_FT + (mva - THR_FT) / (1 - k)) / 100) * 100; };

/* ---------- Flugzeug mit Autopilot: folgt Kurs, Höhe, Fahrt ---------- */
const DT = 0.25;
class Sim {
  constructor(o) {
    this.o = o = Object.assign({ mode: 'vec', ang: 30, D: 12, alt: 4000, kt: 180, wd: 180, wk: 0, y0: 0, vis: true, clr: true, fail: 'none', end: 2, say: true, cold: false, corr: true, app: 140, bias: 60 }, o);
    this.t = 0; this.P = {}; this.EV = []; this.TALK = []; this.q = []; this.over = 0; this.minClr = 1e9; this.lvl = 0; this.lastTalk = 0; this.next = 0; this.adj = 0; this.done = null; this.miles = 99; this.talks = 0;
    this.c = { h: 90, ft: o.alt, kt: o.kt, nav: false, app: false, vs: null }; this.a = { x: 0, z: 0, ft: 6000, h: 90, kt: 200, vs: 0, bank: 0, ph: 'vec', trk: 90, gs: 200 };
    SCRIPT[o.mode](this, o); this.mark('go'); this.a.kt = this.a.kt0 || this.c.kt; this.track();
  }
  mark(n) { if (this.P[n] === undefined) this.P[n] = this.t; }
  ev(c, s, b, v) { this.EV.push({ t: this.t, c, s, b, v: v || '' }); }
  atc(b, v) { this.ev('blue', 'Controller', b, v || b); this.lastTalk = this.t; this.talks++; }
  track() { const a = this.a, o = this.o, d = dirT(a.h), w = dirT(o.wd), v = a.kt, X = d.x * v - w.x * o.wk, Z = d.z * v - w.z * o.wk; a.gs = Math.hypot(X, Z); a.trk = w360(Math.atan2(X, -Z) / D2R); a.vx = X * KT / 1000; a.vz = Z * KT / 1000; a.nm = nmOf(a.x); a.r = -a.z * 1000; }
  hdgFor(trk) { const o = this.o; return trk + Math.asin(clampN(o.wk * Math.sin((o.wd - trk) * D2R) / this.a.kt, -0.6, 0.6)) / D2R; }
  step() {
    const a = this.a, c = this.c, o = this.o, dt = DT, v = a.kt * KT;
    this.logic();
    // Kurs: befohlen oder dem Leitstrahl nach
    let hc = c.h; if (c.nav) { const near = a.nm < 1.5 ? 0.09 : 0.05; hc = this.hdgFor(270 - clampN(a.r * near, -30, 30)); }
    if (a.ph === 'roll') { a.bank = 0; a.h += w180(270 - a.h) * 0.3 * dt; a.r = -a.z * 1000; a.z += clampN(-a.z, -0.002, 0.002) * dt; }
    else { const dh = w180(hc - a.h), bm = c.app || a.ph === 'final' ? 25 : Math.min(25, Math.atan(v * 3 * D2R / G0) / D2R), bt = clampN(dh * (c.nav ? 2.2 : 1.6), -bm, bm); a.bank += clampN(bt - a.bank, -6 * dt, 6 * dt); a.h = w360(a.h + G0 * Math.tan(a.bank * D2R) / v / D2R * dt); }
    // Fahrt
    a.kt += a.ph === 'roll' ? -(a.kt > 60 ? 3.6 : 1.8) * dt : clampN(c.kt - a.kt, -0.9 * dt, 1.3 * dt); if (a.ph === 'roll') a.kt = Math.max(28, a.kt);
    // Höhe
    let vc; const agl = a.ft - THR_FT, gpv = -a.gs * KT * TG * 196.85;
    if (a.ph === 'roll') vc = 0; else if (a.ph === 'flare') vc = -(110 + agl * 11); else if (c.vs !== null) vc = c.vs; else if (c.gp) vc = gpv + clampN((pathFt(a.nm) - a.ft) * 12, -700, 700); else { const m = c.fast ? 1900 : 1400; vc = clampN((c.ft - a.ft) * 5, -m, a.ph === 'ga' ? 2200 : 1400); }
    const m = (a.ph === 'ga' ? 0.16 : 0.08) * G0 * 196.85 * dt; a.vs += clampN(vc - a.vs, -m, m); if (a.ph === 'roll') a.vs = 0;
    a.ft = Math.max(THR_FT, a.ft + a.vs / 60 * dt); if (a.ph === 'flare' && a.ft <= THR_FT + 0.5) { a.ph = 'roll'; this.mark('td'); }
    this.track(); a.x += a.vx * dt; a.z += a.vz * dt; a.nm = nmOf(a.x); a.r = -a.z * 1000; this.t += dt;
    if (a.ph === 'vec') this.minClr = Math.min(this.minClr, (o.cold ? trueFt(a.ft, -25) : a.ft) - mvaAt(a.x, a.z).ft);
    return this;
  }
  logic() {
    const a = this.a, c = this.c, o = this.o;
    while (this.q.length && this.q[0].w(this)) { const s = this.q.shift(); s.d(this); }
    if (o.mode === 'sra' || o.mode === 'par' || o.mode === 'gt') RADAR(this); else if (c.app) this.ils();
    if (a.ph === 'final' && a.ft - THR_FT < 50) { a.ph = 'flare'; this.mark('flare'); }
    if (a.ph === 'roll' && a.kt <= 45 && !this.done) { this.done = 'landed'; this.mark('end'); }
  }
  goAround(who, why, col) { const a = this.a, c = this.c; a.ph = 'ga'; this.mark('ga'); Object.assign(c, { nav: false, app: false, gp: false, vs: null, ft: 5000, kt: 165, h: 270 }); this.ev(col || 'red', who, why); }
  // Autopilot auf dem ILS: Achse einfangen, Gleitweg von unten
  ils() {
    const a = this.a, c = this.c, R = Math.pow(a.gs * KT, 2) / (G0 * Math.tan(25 * D2R)), dA = Math.abs(w180(a.trk - 270)), lim = (a.x + 1.6) * 1000 * Math.tan(1.6 * D2R), lead = Math.min(lim, R * (1 - Math.cos(dA * D2R)) + a.gs * KT * 1.8 * Math.sin(dA * D2R) + 15);
    if (a.ph === 'vec' && Math.abs(a.r) < lead && dA < 100 && a.nm > 1 && (a.r * a.vz > 0 || Math.abs(a.r) < 60 && dA < 20)) { a.ph = 'loc'; c.nav = true; this.side = Math.sign(a.r) || 1; this.int = { ang: dA, nm: a.nm, ft: a.ft }; this.mark('join'); this.ev('green', 'Crew', 'Localizer captured'); }
    if (a.ph === 'loc') {
      this.over = Math.max(this.over, -this.side * a.r); const dev = Math.abs(Math.atan2(a.r, (a.x + 1.6) * 1000) / D2R);
      if (this.P.est === undefined && dev < 0.5 && Math.abs(w180(a.trk - 270)) < 4) { this.mark('est'); this.estNm = a.nm; }
      const pf = pathFt(a.nm); if (this.P.est !== undefined && this.P.gp === undefined && a.ft < pf - 20) this.lvl += DT * a.gs * KT / 1000 / NMK;
      const above = a.ft > pf + 60; if (above && !this.P.high) { this.mark('high'); this.ev('amber', 'Crew', 'We are above the glide path'); }
      if (above) { c.ft = Math.max(2400, THR_FT + 1000); c.kt = Math.min(c.kt, 160); c.fast = true; }
      if (this.P.est !== undefined && Math.abs(a.ft - pf) < 45) { a.ph = 'gp'; c.gp = true; c.fast = false; this.capNm = a.nm; this.mark('gp'); this.ev(this.P.high ? 'amber' : 'green', 'Crew', this.P.high ? 'Glide path captured late, from above' : 'Glide path captured from below'); }
      if (a.nm < 3.15 && a.ph !== 'gp') this.goAround('Crew', this.P.est === undefined ? 'Not established: go around' : 'Not stable at 1,000 ft: go around');
    }
    if (a.ph === 'gp') { if (a.nm < 7) c.kt = this.o.app; if (a.nm < 4) this.mark('nm4'); if (a.ft - THR_FT < 200) { a.ph = 'final'; this.mark('dh'); } }
  }
}
/* ---------- Drehbücher ---------- */
const turnR = kt => Math.pow(kt * KT, 2) / (G0 * Math.tan(Math.min(25, Math.atan(kt * KT * 3 * D2R / G0) / D2R) * D2R)) / 1000;
const SCRIPT = {
  // Vektoren zum ILS: Gegenanflug im Norden, Queranflug, letzter Kurs
  vec(s, o) {
    const a = s.a, c = s.c, xi = xOf(o.D), zc = -3.4, sharp = o.ang >= 85, xb = sharp ? xi : xi + 3.4 / Math.tan(o.ang * D2R), R1 = turnR(o.kt + 20) + 0.2, R2 = turnR(o.kt), lead = R2 * Math.tan((90 - o.ang) / 2 * D2R) + 0.2, h = Math.round(270 - o.ang);
    a.x = xb - 11; a.z = -9.5; a.ft = o.alt + 1800; a.h = 90; c.kt = o.kt + 20; c.h = 90; c.ft = o.alt + 1800;
    s.q.push({ w: () => s.t >= 1, d: () => s.atc('Heading 090, vectors ILS runway 27') }, { w: () => s.t >= 14, d: () => { c.ft = o.alt; s.atc(`Descend to ${fm(o.alt)} feet`); } },
      { w: () => a.x > xb - R1, d: () => { c.h = 180; c.kt = o.kt; s.mark('base'); s.atc(`Turn right heading 180, ${o.kt} knots`); } });
    if (sharp) s.q.push({ w: () => a.z > -6, d: () => { c.app = true; s.mark('close'); s.atc('Cleared ILS runway 27, report established'); } });
    else s.q.push({ w: () => a.z > zc - lead, d: () => { c.h = h; c.app = true; s.mark('close'); s.atc(`Turn right heading ${p3(h)}, cleared ILS runway 27`); } });
  },
  // Durch die Achse hindurch, weil der Abstand zum Vorausfliegenden nicht reicht
  thru(s, o) {
    const a = s.a, c = s.c, xb = xOf(o.D); a.x = xb - 5; a.z = -9.5; a.ft = o.alt; c.h = 90; c.kt = 180; const R1 = turnR(180) + 0.2;
    s.q.push({ w: () => a.x > xb - R1, d: () => { c.h = 180; s.mark('base'); s.atc('Turn right heading 180'); } });
    if (o.say) s.q.push({ w: () => a.z > -4.2, d: () => { s.mark('warn'); s.atc('Vector through the final approach track, for spacing'); } });
    else s.q.push({ w: () => a.z > -1.1, d: () => { s.mark('warn'); s.ev('amber', 'Crew', 'Passing the final approach track. Is that intended?'); } }, { w: () => a.z > -0.35, d: () => s.atc('Yes, continue heading, vectors for spacing') });
    s.q.push({ w: () => a.z > -0.02, d: () => { s.mark('cross'); } }, { w: () => a.z > 0.35, d: () => { c.h = 305; c.app = true; s.mark('close'); s.atc('Turn right heading 305, cleared ILS runway 27'); } });
  },
  // Kurs ist nicht Kurs über Grund: Wind von Süden
  drift(s, o) {
    const a = s.a, c = s.c; a.x = -4; a.z = -8; a.ft = 6000; c.ft = 6000; c.h = 90; c.kt = 200;
    s.q.push({ w: () => s.t >= 2, d: () => s.atc('Fly heading 090') });
    if (o.corr && o.wk) s.q.push({ w: () => a.x > 6, d: () => { c.h = 110; s.mark('fix'); s.atc('Turn right heading 110'); } }, { w: () => a.z > -8.35, d: () => { c.h = 90 + Math.round(Math.asin(o.wk / 200) / D2R / 5) * 5; s.atc(`Turn left heading ${p3(c.h)}`); } });
    s.q.push({ w: () => a.x > 25, d: () => { s.done = 'end'; s.mark('end'); } });
  },
  // Sinken von Sektor zu Sektor
  desc(s, o) {
    const a = s.a, c = s.c, M = f => (o.cold && o.corr ? coldAdd(f, -25) : f); a.x = -25; a.z = -13; a.ft = M(12000); c.ft = a.ft; c.h = 90; c.kt = 220;
    s.q.push({ w: () => s.t >= 2, d: () => s.atc(`Maintain ${fm(M(12000))} feet, terrain`) }, { w: () => a.x > -13.8, d: () => { c.ft = M(7500); s.mark('d1'); s.atc(`Descend to ${fm(M(7500))} feet`); } }, { w: () => a.x > -4.8 && a.ft < c.ft + 600, d: () => { c.ft = M(3500); s.mark('d2'); s.atc(`Descend to ${fm(M(3500))} feet`); } }, { w: () => a.x > 24, d: () => { s.done = 'end'; s.mark('end'); } });
  },
  sra(s, o) { final0(s, o); }, par(s, o) { final0(s, o); },
  // Spiel: Vektoren von Hand
  gv(s, o) { const a = s.a, c = s.c; Object.assign(a, { x: o.x0, z: o.z0, h: o.h0, ft: o.f0, kt0: 210 }); c.h = o.h0; c.ft = o.f0; c.kt = 210; },
  gt(s, o) { final0(s, o); },
};
function final0(s, o) {
  const a = s.a, c = s.c; a.x = xOf(o.nm0 || 11); a.z = -o.y0; a.ft = o.alt; c.ft = o.alt; c.kt = o.app; a.kt0 = o.app; c.h = Math.round(270 + (o.h1 || 0)); a.h = c.h; a.ph = 'final0'; s.wc = 0; s.lastH = 270; s.sil = 0;
  if (o.mode === 'gt') { s.mark('talk'); return; }
  const sra = o.mode === 'sra', mda = sra ? { 2: 350, 1: 300, 0.5: 250 }[o.end] : 200; s.min = mda;
  s.q.push({ w: () => s.t >= 1, d: () => s.atc(sra ? `Surveillance radar approach runway 27, ends ${o.end === 0.5 ? 'half a mile' : o.end + (o.end === 1 ? ' mile' : ' miles')} from touchdown` : 'Precision radar approach runway 27') },
    { w: () => s.t >= 11, d: () => s.atc('Check wheels, check your minima') }, { w: () => s.t >= 20, d: () => { s.mark('talk'); s.atc('Do not acknowledge further transmissions'); s.next = s.t + 5; } });
}
/* ---------- Radaranflug: der Lotse misst, spricht alle 5 Sekunden, der Pilot folgt ---------- */
const ftTxt = d => Math.max(10, Math.round(Math.abs(d) / 10) * 10);
function sayTurn(d, h) { return `Turn ${d > 0 ? 'right' : 'left'} ${Math.abs(d)} degree${Math.abs(d) === 1 ? '' : 's'}, heading ${p3(h)}`; }
function corrFor(s, r) { const a = s.a, k = a.nm < 3 ? 0.05 : 0.035, want = 270 - clampN(r * k, -20, 20), d = w180(want - a.trk) - w180(s.c.h - a.h); return clampN(Math.round(d), a.nm < 3 ? -5 : -15, a.nm < 3 ? 5 : 15); }
function pilotV(s) { const gp = -s.a.gs * KT * TG * 196.85; return gp + s.o.bias + s.adj; }
function RADAR(s) {
  const a = s.a, c = s.c, o = s.o, live = o.mode === 'gt', sra = o.mode === 'sra', agl = a.ft - THR_FT, pf = pathFt(a.nm), dev = a.ft - pf;
  if (a.ph === 'ga' || a.ph === 'roll' || a.ph === 'flare' || a.ph === 'final') return;
  const lead = a.gs / 3600 * 14; if (P0(s, 'near') && a.nm < (o.alt - THR_FT) / FTNM + lead) { s.mark('near'); if (!live) { s.atc('Approaching glide path'); s.next = s.t + 5; } }
  if (P0(s, 'gp') && a.ft >= pf - 25 && a.ph === 'final0' && a.nm < 12) { s.mark('gp'); a.ph = 'par'; if (!live) { s.atc(sra ? 'Commence descent now, 3 degree glide path' : 'Commence descent now'); s.next = s.t + 5; s.miles = Math.floor(a.nm); } else s.ev('green', 'Crew', 'Descending on the 3° path'); }
  if (a.ph === 'par') c.vs = pilotV(s);
  if (!live && o.fail === 'radio' && P0(s, 'fail') && a.nm < 4.6) { s.mark('fail'); s.ev('amber', 'Radio', 'Silence. Nobody speaks any more'); }
  if (s.P.fail !== undefined && o.fail === 'radio') { if (s.t > s.P.fail + 6) s.goAround('Crew', 'More than 5 seconds of silence: go around'); return; }
  if (!live && o.fail === 'el' && P0(s, 'fail') && a.nm < 5.3) { s.mark('fail'); s.min = 250; s.atc('Elevation element failed. Continue as surveillance approach, check minima 250 feet'); s.next = s.t + 5; s.miles = Math.floor(a.nm); s.adj = 0; }
  if (a.nm < 3.9 && P0(s, 'nm4')) s.mark('nm4');
  if (!live && o.clr && P0(s, 'clr') && a.nm < 3.6) { s.mark('clr'); s.atc('Cleared to land runway 27'); s.next = s.t + 5; }
  if (!live && !o.clr && a.nm < 2.05) { s.atc('Go around, runway occupied'); s.goAround('Crew', 'No landing clearance at 2 miles: go around', 'red'); return; }
  if (live) { s.sil = s.t - s.lastTalk; if (s.sil > 5) s.gap = (s.gap || 0) + DT; }
  const azOnly = sra || s.P.fail !== undefined, end = sra ? o.end : azOnly ? 0.5 : 0;
  // Ende: beim SRA eine Entfernung, beim PAR die Entscheidungshöhe
  if (agl <= (live ? 200 : s.min) || (end && a.nm <= end)) {
    s.mark('dh'); s.dhDev = { r: a.r, v: dev, nm: a.nm, agl };
    if (!live) { if (end && a.nm <= end + 0.02) s.atc(`Radar approach ends, ${end === 0.5 ? 'half a mile' : end + (end === 1 ? ' mile' : ' miles')} from touchdown`); }
    const ok = o.vis && Math.abs(a.r) < 90 && Math.abs(dev) < 130; if (ok) { a.ph = 'final'; c.nav = true; c.gp = true; c.vs = null; s.ev('green', 'Crew', 'Runway in sight, landing'); } else s.goAround('Crew', o.vis ? 'Too far off to land: go around' : agl <= 210 ? 'Nothing in sight at decision height: go around' : 'Nothing in sight: go around'); return;
  }
  if (live || s.t < s.next || s.P.talk === undefined) return;
  /* Azimut */
  const half = azOnly && end < 2 && a.nm <= 4.05, noise = azOnly ? a.nm * 4 * Math.sin(s.t * 0.12) : 0, r = a.r + noise, d = corrFor(s, r); s.next = s.t + 5; let L = [];
  if (azOnly && a.ph === 'par' && a.nm <= s.miles + 0.1) {
    const n = s.miles, alt = pathFt(n); s.miles = half ? n - 0.5 : n - (n > 4 || end >= 2 ? 1 : 0.5); const tl = Math.max(12, (n - Math.max(s.miles, end)) / a.gs * 3600); s.adj = clampN(-(a.ft - alt) / tl * 60, -500, 500) - (s.know || 0); s.know = clampN((s.know || 0) + (a.ft - alt) * 0.35, -150, 150);
    L.push(`${mile(n)} from touchdown, altitude should be ${fm(Math.round(alt / 10) * 10)} feet`);
  }
  if (Math.abs(d) >= (azOnly && a.nm > 4 ? 3 : 2) || (a.nm < 3 && !azOnly && Math.abs(d) >= 1)) { c.h = w360(c.h + d); L.push(sayTurn(d, c.h)); } else if (!L.length || !azOnly) L.push(Math.abs(r) < Math.max(20, a.nm * 9) ? 'On track' : `Slightly ${r > 0 ? 'right' : 'left'} of track, closing`);
  if (!azOnly && a.ph === 'par') { const tol = Math.max(15, a.nm * 6); s.adj = Math.abs(dev) > tol ? clampN(-dev * 5, -350, 350) : s.adj * 0.4 - dev * 1.2; L.push(Math.abs(dev) > tol ? `${ftTxt(dev)} feet too ${dev > 0 ? 'high' : 'low'}` : 'on glide path'); const n = s.miles; if (n >= 1 && a.nm <= n + 0.1) { s.miles = n - 1; L.unshift(`${mile(n)} from touchdown`); } }
  s.TALK.push({ t: s.t, nm: a.nm }); s.atc(L.map((x, i) => (i ? x[0].toLowerCase() + x.slice(1) : x)).join(', '), L.join('. '));
}
const mile = n => (n === 0.5 ? 'Half a mile' : n === 1 ? '1 mile' : (Number.isInteger(n) ? n : Math.floor(n) ? Math.floor(n) + '½' : '½') + ' miles');
const P0 = (s, n) => s.P[n] === undefined;

/* ---------- Zeitreihe eines Fluges ---------- */
const rowOf = (s) => { const a = s.a; return [a.x, a.z, s.o.cold ? trueFt(a.ft, -25) : a.ft, a.h, a.bank, pitchOf(a), a.kt, a.vs, a.ph, a.trk, a.gs, a.ft, s.c.h]; };
const pitchOf = a => (a.ph === 'roll' ? Math.max(0, 5 - Math.max(0, 134 - a.kt) * 0.4) : a.ph === 'flare' ? 5.2 : Math.atan2(a.vs / 196.85, a.kt * KT) / D2R + clampN(5.5 + (138 - a.kt) * 0.06, 2, 7));
function fly(o) {
  const s = new Sim(o), S = [rowOf(s)]; let tEnd = 1500; while (s.t < tEnd) { s.step(); S.push(rowOf(s)); if (s.done) tEnd = Math.min(tEnd, s.t + 3); if (s.P.ga !== undefined) tEnd = Math.min(tEnd, s.P.ga + 45); }
  return { s, S, P: s.P, EV: s.EV, TALK: s.TALK, o: s.o, end: (S.length - 1) * DT };
}
const OB = r => ({ x: r[0], z: r[1], ft: r[2], hdg: w360(r[3]), bank: r[4], pitch: r[5], kt: r[6], vs: r[7], ph: r[8], trk: r[9], gs: r[10], ind: r[11], ch: r[12], nm: nmOf(r[0]), r: -r[1] * 1000 });
function at(F, t) { const k = clampN(t / DT, 0, F.S.length - 1), i = Math.min(F.S.length - 2, Math.floor(k)), u = k - i, a = F.S[i], b = F.S[i + 1], q = a.map((v, j) => (j === 8 ? (u < 0.5 ? a : b)[8] : j === 3 || j === 9 || j === 12 ? v + w180(b[j] - v) * u : v + (b[j] - v) * u)); return OB(q); }

/* ---------- Spiele ---------- */
const STARTS = [{ n: 'north-west', x0: -3, z0: -13, h0: 90 }, { n: 'north', x0: 9, z0: -20, h0: 150 }, { n: 'north-east', x0: 30, z0: -17, h0: 200 }];
const newVec = (k, wk) => new Sim(Object.assign({ mode: 'gv', wd: 300, wk: wk || 0, f0: 7000 }, STARTS[k % STARTS.length]));
// Bewertung eigener Vektoren: [Titel, Wert, gut?]
function scoreVec(s) {
  const I = s.int, L = []; L.push(['Terrain', s.minClr >= -20 ? 'above the minimum' : `${fm(-s.minClr)} ft below the minimum`, s.minClr >= -20]);
  L.push(['Intercept angle', I ? Math.round(I.ang) + '°' : 'no intercept', !!I && I.ang <= 45.5]); L.push(['Overshoot', I ? fm(Math.max(0, s.over)) + ' m' : 'no intercept', !!I && s.over < 200]);
  L.push(['Level before the glide path', I ? s.lvl.toFixed(1) + ' NM' : 'none', !!I && s.P.gp !== undefined && s.P.high === undefined && s.lvl >= 1]); return { L, ok: L.every(q => q[2]), n: L.filter(q => q[2]).length };
}
const newTalk = (R, lvl) => { const w = lvl === 'hard' ? 25 : 14, north = R() < 0.5; return new Sim({ mode: 'gt', wd: north ? 330 + R() * 40 : 170 + R() * 40, wk: w * (0.7 + 0.3 * R()), y0: (R() < 0.5 ? -1 : 1) * (0.12 + R() * 0.2), nm0: 9.6, bias: (R() < 0.5 ? -1 : 1) * (60 + R() * 60) }); };
// Anweisungen des Spielers: h (Grad, + rechts), v: 'high' | 'low' | 'on', ok (nur sprechen)
function talk(s, k, v) {
  const a = s.a, c = s.c; if (a.ph === 'ga' || a.ph === 'final' || a.ph === 'flare' || a.ph === 'roll') return; let t;
  if (k === 'h') { c.h = w360(Math.round(c.h) + v); t = sayTurn(v, c.h); } else if (k === 'v') { if (v === 'on') { s.adj *= 0.2; t = 'On glide path'; } else { const g = v === 'high' ? -1 : 1; s.o.bias += g * 25; s.adj = g * 220; t = `Too ${v}, adjust rate of descent`; } } else t = 'On track';
  s.atc(t);
}
function scoreTalk(s) { const d = s.dhDev || { r: 999, v: 999 }, L = [['Beside the centre line at 200 ft', fm(Math.abs(d.r)) + ' m', Math.abs(d.r) <= 40], ['Off the glide path at 200 ft', fm(Math.abs(d.v)) + ' ft', Math.abs(d.v) <= 50], ['Silence longer than 5 s', fm(s.gap || 0) + ' s', (s.gap || 0) < 6]]; return { L, ok: L.every(q => q[2]), n: L.filter(q => q[2]).length }; }

/* ---------- Übungsfragen: [Thema, Frage, richtige und falsche Antworten, Begründung] ---------- */
const QBANK = [
  ['vec', 'What does a radar vector tell you?', ['The heading to fly', 'The track over the ground', 'The bearing to the radar', 'The course of the airway'], 'A vector is a heading. The controller watches the track and corrects for wind.'],
  ['vec', 'You are given heading 090 and see that a strong wind makes you drift. What do you do?', ['Hold heading 090', 'Correct the drift yourself', 'Return to the last airway', 'Slow down'], 'The controller sees the drift on the screen and gives a new heading if needed.'],
  ['vec', 'Who is responsible for terrain clearance while an IFR flight is being vectored?', ['The controller must give levels that provide it', 'Nobody', 'Only the airport operator', 'The meteorological office'], 'The controller uses minimum vectoring altitudes. The crew still monitors and speaks up when in doubt.'],
  ['vec', 'What ends radar vectoring en route?', ['Resume own navigation, with your position', 'Your next altimeter setting', 'A squawk change', 'Reaching cruise level'], 'When vectoring took you off your route, you are told your position and to resume own navigation.'],
  ['vec', 'Why must the reason for a vector be given?', ['So the crew knows what to expect and what to do if the radio fails', 'For the noise report', 'To save fuel', 'To calibrate the radar'], 'The first vector off the route comes with its purpose, and a limit where a radio failure would matter.'],
  ['vec', 'On a very cold day the vectoring minimum is raised. Why?', ['The true altitude is lower than indicated', 'The radar range is shorter', 'The runway is shorter', 'Engines produce less thrust'], 'Cold air is denser. The altimeter shows too much, about 4 % for each 10 °C below ISA.'],
  ['fin', 'What is the largest intercept angle a controller should use for the final approach track?', ['45°', '10°', '60°', '90°'], 'The final vector should meet the final approach track at 45° or less.'],
  ['fin', 'How should you meet the ILS glide path after vectors?', ['From below, in level flight', 'From above, at high speed', 'In a climb', 'It does not matter'], 'First established on the track, then the glide path from below.'],
  ['fin', 'Vectors bring you onto the localizer 5 NM from touchdown at 4,000 ft above the runway. What is wrong?', ['You are far above the glide path', 'You are below the glide path', 'Nothing', 'You are outside localizer coverage'], '5 NM × 320 ft is about 1,600 ft. You would have to dive.'],
  ['fin', 'Your vector will cross the final approach track. What should the controller do?', ['Tell you, with the reason', 'Say nothing', 'Give a new squawk', 'Send you into a holding'], 'If nobody told you and you are about to pass the track, ask.'],
  ['fin', 'What is the usual effect of a 90° intercept at 180 kt?', ['An overshoot of the centre line', 'A shorter landing distance', 'A steeper glide path', 'A better ident'], 'A 90° turn at 25° bank needs about 1.9 km sideways. The localizer comes alive too late for that.'],
  ['fin', 'How often must a crew on vectors for approach be told its position before final?', ['At least once', 'Never', 'Every 5 seconds', 'Every minute'], 'At least once before the aircraft starts its final approach.'],
  ['sra', 'What does a surveillance radar approach (SRA) give you?', ['Headings, distances and the altitudes you should have', 'A measured glide path', 'A flight director signal', 'Automatic landing'], 'The controller sees position only. The altitudes are calculated, not measured against your height.'],
  ['sra', 'Where does a normal SRA end?', ['2 NM from touchdown', '10 NM from touchdown', 'At the threshold', 'At 4 NM'], 'It may go on to 1 or 0.5 NM or the threshold if the radar is accurate enough and approved for it.'],
  ['sra', 'How often are distance and altitude normally passed on an SRA?', ['Every 1 NM', 'Every 5 NM', 'Only at the start', 'Every 1,000 ft'], 'Every 2 km (1 NM). If the approach goes closer than 2 NM, every half mile.'],
  ['sra', 'Lowest MDH for an SRA that ends 2 NM from touchdown (EASA)?', ['350 ft', '200 ft', '250 ft', '500 ft'], '2 NM: 350 ft, 1 NM: 300 ft, 0.5 NM: 250 ft.'],
  ['sra', 'Lowest MDH for an SRA that ends 0.5 NM from touchdown (EASA)?', ['250 ft', '200 ft', '350 ft', '100 ft'], 'The closer the guidance goes, the lower the minimum.'],
  ['sra', 'From which distance must the transmissions of an SRA to less than 2 NM not pause for more than 5 seconds?', ['4 NM', '10 NM', '1 NM', '8 NM'], 'Within 8 km (4 NM) of touchdown.'],
  ['par', 'What does a precision approach radar measure?', ['Azimuth, elevation and distance', 'Only azimuth', 'Only height', 'Ground speed only'], 'Two antennas: one sweeps sideways, one up and down.'],
  ['par', 'What equipment does the aircraft need for a PAR approach?', ['A radio', 'An ILS receiver', 'A transponder with Mode S', 'A weather radar'], 'The radar uses the plain echo of the aircraft. The guidance comes by voice.'],
  ['par', 'What is the minimum PAR coverage?', ['20° in azimuth, 7° in elevation, 9 NM', '70° in azimuth, 20° in elevation, 25 NM', '360°, 60 NM', '3° in azimuth, 1° in elevation, 5 NM'], 'A narrow sector around the final approach.'],
  ['par', 'Lowest decision height for a PAR approach (EASA)?', ['200 ft', '350 ft', '50 ft', '500 ft'], 'As for a CAT I ILS.'],
  ['par', 'In which band does a PAR work?', ['SHF, about 9 to 10 GHz', 'VHF, 118 to 137 MHz', 'LF, 200 to 400 kHz', 'UHF, 329 to 335 MHz'], 'Short waves (about 3 cm) allow a narrow beam from a small antenna.'],
  ['par', 'Why is a PAR more precise than a surveillance radar?', ['Narrow beams, short distance, a new picture about every second', 'It uses the transponder', 'It has a longer range', 'It uses satellites'], 'A surveillance radar needs one full turn, about 4 seconds, for a new picture.'],
  ['par', 'The elevation element of the PAR fails. What happens?', ['It goes on as an azimuth-only approach with higher minima', 'Nothing changes', 'The aircraft lands automatically', 'The controller guesses the height'], 'Without elevation there is no glide path information. The minima of the surveillance approach apply.'],
  ['talk', 'On final you are told not to acknowledge further transmissions. Why?', ['So the controller can speak without interruption', 'To save battery power', 'Because the pilot is not allowed to speak in cloud', 'Because the radio is one way'], 'The guidance may not pause for more than about 5 seconds.'],
  ['talk', 'On a PAR final you have heard nothing for clearly more than 5 seconds. What do you assume?', ['Radio failure: go around or continue visually', 'That everything is perfect', 'That you are cleared to land', 'That the wind has changed'], 'Silence means no guidance.'],
  ['talk', 'You hear "40 feet too high". Who corrects?', ['The pilot, by adjusting the rate of descent', 'The controller moves the glide path', 'Nobody, it is only information', 'The autothrottle'], 'The controller reports the deviation, the pilot changes the rate of descent.'],
  ['talk', 'You see on your own needles that you are slightly left of track. On an SRA, what do you do?', ['Keep the heading until the controller changes it', 'Turn right 10°', 'Go around at once', 'Climb'], 'Do not correct azimuth yourself unless told to. Two people steering makes it unstable.'],
  ['talk', 'No landing clearance has arrived 2 NM from touchdown. What does the controller do?', ['Instructs a missed approach', 'Lets the aircraft land', 'Asks for the fuel state', 'Slows the radar'], 'The clearance should be passed before 2 NM.'],
  ['talk', 'Who decides at decision height whether to land?', ['The pilot, by looking for the runway', 'The radar controller', 'The airport manager', 'The radar computer'], 'Radar guidance below the decision height is only advice.'],
];
const QTYPES = ['vec', 'fin', 'sra', 'par', 'talk', 'num'];
function shuffleQ(R, type, q, a, why) { const o = a.map((x, i) => [x, i]); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return { type, q, a: o.map(x => x[0]), c: o.findIndex(x => x[1] === 0), why }; }
function numQ(R) {
  const k = Math.floor(R() * 5), r10 = v => Math.round(v / 10) * 10;
  if (k === 0) { const g = 90 + Math.floor(R() * 8) * 10, v = r10(g * 5.3), w = f => `about ${fm(r10(v * f))} ft/min`; return ['num', `Radar approach on a 3° glide path, ground speed ${g} kt. Which rate of descent do you need?`, [w(1), w(0.6), w(1.5), w(2)], `Ground speed × 5 is close: ${g} × 5 = ${g * 5}. Exact: ${v} ft/min.`]; }
  if (k === 1) { const n = 3 + Math.floor(R() * 6), e = Math.floor(R() * 5) * 200, h = r10(e + n * FTNM), w = d => `${fm(h + d)} ft`; return ['num', `SRA on a 3° path to a runway at ${fm(e)} ft elevation. Which altitude should you have ${n} NM from touchdown?`, [w(0), w(n * 100), w(-n * 90), w(n * 210)], `${n} NM × 318 ft + ${fm(e)} ft = ${fm(h)} ft.`]; }
  if (k === 2) { const h = 1500 + Math.floor(R() * 6) * 500, n = h / FTNM; return ['num', `You are level ${fm(h)} ft above the runway. How far from touchdown do you meet a 3° glide path?`, [`${n.toFixed(1)} NM`, `${(n * 1.6).toFixed(1)} NM`, `${(n * 0.6).toFixed(1)} NM`, `${(n * 2.2).toFixed(1)} NM`], `${fm(h)} / 318 = ${n.toFixed(1)} NM.`]; }
  if (k === 3) { const c = 10 + Math.floor(R() * 4) * 5, g = 120 + Math.floor(R() * 4) * 20, d = Math.round(Math.asin(c / g) / D2R); return ['num', `Final track 270°, airspeed ${g} kt, crosswind ${c} kt from the left. Which heading keeps you on the centre line?`, [`about ${p3(270 - d)}°`, `about ${p3(270 + d)}°`, `about ${p3(270 - 3 * d)}°`, '270°'], `${c} / ${g} × 60 ≈ ${d}° into the wind, so to the left.`]; }
  const v = 120 + Math.floor(R() * 5) * 20, m = Math.round(v * KT * 4 / 10) * 10; return ['num', `A surveillance radar shows a new position every 4 seconds. How far does an aircraft at ${v} kt fly in this time?`, [`about ${m} m`, `about ${m * 4} m`, `about ${Math.round(m / 5)} m`, `about ${m * 9} m`], `${v} kt = ${Math.round(v * KT)} m/s, × 4 s ≈ ${m} m.`];
}
function makeQuestion(R, type, last) { for (let i = 0; i < 40; i++) { const ty = type || QTYPES[Math.floor(R() * QTYPES.length)], L = QBANK.filter(q => q[0] === ty), q = ty === 'num' ? numQ(R) : L[Math.floor(R() * L.length)]; if (q[1] !== last || i > 30) return shuffleQ(R, ...q); } }
if (typeof module !== 'undefined' && module.exports) module.exports = { NMK, FTK, D2R, THR_FT, FTNM, GPI, PAR, ASR, PARC, SECT, mvaAt, coldK, trueFt, coldAdd, isaT, pathFt, nmOf, xOf, parAz, parEl, parD, inPar, errAz, errEl, Sim, fly, at, DT, corrFor, STARTS, newVec, scoreVec, newTalk, talk, scoreTalk, QBANK, QTYPES, makeQuestion, rng, w180, w360, clampN };
