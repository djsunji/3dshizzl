// Rechenkern ohne Bild: Joukowski-Profil mit exakter Potentialströmung, Tropfenbahnen mit Stokes-Widerstand,
// Eisart und Ansatz, Auftriebskurven mit und ohne Eis, Höhenleitwerk, Holdover-Zeiten.
// Auch mit node prüfbar: node -e "const R=require('./vereisung/src/js/05-rechnen.js'); …" (module.exports am Ende).

/* ---------- komplexe Zahlen ---------- */
const cx = (re, im) => ({ re, im });
const cadd = (a, b) => cx(a.re + b.re, a.im + b.im), csub = (a, b) => cx(a.re - b.re, a.im - b.im);
const cmul = (a, b) => cx(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
const cdiv = (a, b) => { const d = b.re * b.re + b.im * b.im; return cx((a.re * b.re + a.im * b.im) / d, (a.im * b.re - a.re * b.im) / d); };
const cabs = a => Math.hypot(a.re, a.im);
const csqrt = a => { const r = cabs(a), re = Math.sqrt((r + a.re) / 2), im = Math.sign(a.im || 1) * Math.sqrt(Math.max(0, (r - a.re) / 2)); return cx(re, im); };

/* ---------- Joukowski-Profil ---------- */
// Kreis um mu durch zeta = 1 (Hinterkante); z = zeta + 1/zeta. Dicke etwa 12 %, Wölbung etwa 2 %.
const JK = (() => {
  const mu = cx(-0.095, 0.045), R = cabs(csub(cx(1, 0), mu)), beta = Math.asin(mu.im / R);
  const N = 240, pts = [];
  for (let i = 0; i <= N; i++) { const th = i / N * 2 * Math.PI, z0 = cadd(mu, cx(R * Math.cos(th), R * Math.sin(th))); pts.push(cadd(z0, cdiv(cx(1, 0), z0))); }
  let xmin = 1e9, xmax = -1e9, iLE = 0; pts.forEach((p, i) => { if (p.re < xmin) { xmin = p.re; iLE = i; } if (p.re > xmax) xmax = p.re; });
  return { mu, R, beta, pts, xmin, xmax, c: xmax - xmin, iLE };
})();
// Umriss in Profilkoordinaten: x 0 (Nase) … 1 (Hinterkante), y oben positiv; Reihenfolge Hinterkante – Oberseite – Nase – Unterseite – Hinterkante
const FOIL = (() => {
  const P = JK.pts.map(p => [(p.re - JK.xmin) / JK.c, p.im / JK.c]);
  // Bogenlänge ab der Nase: oben positiv, unten negativ
  const n = P.length, iL = JK.iLE, s = new Array(n).fill(0);
  for (let i = iL - 1; i >= 0; i--) s[i] = s[i + 1] + Math.hypot(P[i][0] - P[i + 1][0], P[i][1] - P[i + 1][1]);
  for (let i = iL + 1; i < n; i++) s[i] = s[i - 1] - Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
  // Oberseite liegt bei kleinen Winkeln: prüfen und sonst Vorzeichen tauschen
  if (P[Math.floor(iL / 2)][1] < 0) for (let i = 0; i < n; i++) s[i] = -s[i];
  return { P, s, iL, n };
})();
// Punkt und äussere Normale bei Bogenlänge s (Profilkoordinaten)
function foilAt(s) {
  const { P, s: S, n } = FOIL;
  let i = 0; // S fällt von oben nach unten oder steigt: lineare Suche genügt (240 Punkte)
  const up = S[0] > S[n - 1];
  for (i = 0; i < n - 2; i++) { const a = S[i], b = S[i + 1]; if ((a - s) * (b - s) <= 0) break; }
  const a = S[i], b = S[i + 1], u = b === a ? 0 : (s - a) / (b - a);
  const x = P[i][0] + (P[i + 1][0] - P[i][0]) * u, y = P[i][1] + (P[i + 1][1] - P[i][1]) * u;
  let tx = P[i + 1][0] - P[i][0], ty = P[i + 1][1] - P[i][1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
  // Umlauf im Gegenuhrzeigersinn (Oberseite zuerst rückwärts): äussere Normale = (ty, -tx) bzw. umgekehrt
  let nx = ty, ny = -tx; if (!up) { nx = -nx; ny = -ny; }
  // Normale muss vom Profil weg zeigen: an der Nase nach vorn
  return { x, y, nx, ny };
}
const sTop = () => FOIL.s.reduce((m, v) => Math.max(m, v), -1e9), sBot = () => FOIL.s.reduce((m, v) => Math.min(m, v), 1e9);

// Geschwindigkeit der Luft am Punkt z (Joukowski-Einheiten), Anströmung U = 1 unter dem Winkel alpha (rad)
function airVel(z, alpha) {
  const d = csqrt(csub(cmul(z, z), cx(4, 0)));
  let zt = cmul(cadd(z, d), cx(0.5, 0)); const z2 = cmul(csub(z, d), cx(0.5, 0));
  if (cabs(csub(z2, JK.mu)) > cabs(csub(zt, JK.mu))) zt = z2;
  const w = csub(zt, JK.mu), R = JK.R, ea = cx(Math.cos(alpha), -Math.sin(alpha)), eb = cx(Math.cos(alpha), Math.sin(alpha));
  const G = 4 * Math.PI * R * Math.sin(alpha + JK.beta);
  let W = csub(ea, cdiv(cmul(cx(R * R, 0), eb), cmul(w, w)));
  W = cadd(W, cdiv(cx(0, G / (2 * Math.PI)), w));
  const dz = csub(cx(1, 0), cdiv(cx(1, 0), cmul(zt, zt)));
  const q = cdiv(W, dz); return [q.re, -q.im];
}
// Punkt im Profil? (Strahlverfahren, Joukowski-Einheiten)
function inFoil(x, y) {
  const P = JK.pts; let c = false;
  if (x < JK.xmin - 0.02 || x > JK.xmax + 0.02 || Math.abs(y) > 0.4) return false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a.im > y) !== (b.im > y) && x < (b.re - a.re) * (y - a.im) / (b.im - a.im) + a.re) c = !c; }
  return c;
}
// Bogenlänge (Profilkoordinaten) des nächsten Umrisspunkts
function sNear(xn, yn) {
  const { P, s: S } = FOIL; let best = 1e9, bs = 0;
  for (let i = 0; i < P.length - 1; i++) {
    const ax = P[i][0], ay = P[i][1], bx = P[i + 1][0], by = P[i + 1][1], dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1e-12;
    const u = Math.max(0, Math.min(1, ((xn - ax) * dx + (yn - ay) * dy) / l2)), d = (ax + dx * u - xn) ** 2 + (ay + dy * u - yn) ** 2;
    if (d < best) { best = d; bs = S[i] + (S[i + 1] - S[i]) * u; }
  }
  return bs;
}

/* ---------- Tropfenbahnen ---------- */
// d Tropfendurchmesser in µm, V Fahrt in m/s, chord Profiltiefe in m, alpha in Grad. Ergebnis: Bahnen in Profilkoordinaten
// mit Zeit (s), Aufschlag (Bogenlänge) und örtlicher Sammelwirkung beta(s).
function droplets(d, V, chord, alphaDeg, n) {
  n = n || 41; const al = alphaDeg * Math.PI / 180, L = chord / JK.c; // Meter je Joukowski-Einheit
  const mu = 1.75e-5, rhoA = 1.0, dm = d * 1e-6, tau = 1000 * dm * dm / (18 * mu);
  // Mitte: die Staustromlinie, rückwärts von knapp vor der Nase bis zur Startlinie verfolgt
  const xs = -5.5; let yc = 0;
  { let x = JK.xmin - 0.04, y = FOIL.P[FOIL.iL][1] * JK.c; for (let i = 0; i < 20000 && x > xs; i++) { const [u, v] = airVel(cx(x, y), al), l = Math.hypot(u, v) || 1; x -= u / l * 0.004; y -= v / l * 0.004; } yc = y; }
  const yb = -(JK.xmin - xs) * Math.tan(al);   // gerade Linie (ballistisch) zur Nase
  const one = yr => {
    let x = xs, y = yr, vx = V * Math.cos(al), vy = V * Math.sin(al), t = 0;
    const pts = [[x, y, 0]]; let hit = null;
    const dtB = Math.min(0.02 * L / V, 0.4 * Math.max(tau, 1e-6));
    for (let it = 0; it < 40000 && x < JK.xmax + 2.5; it++) {
      const [ux, uy] = airVel(cx(x, y), al), ax = ux * V, ay = uy * V;
      const rel = Math.hypot(ax - vx, ay - vy), Re = rhoA * rel * dm / mu, f = 1 + 0.15 * Math.pow(Re, 0.687);
      const near = x > JK.xmin - 0.6 && x < JK.xmax + 0.1 && Math.abs(y) < 0.7;
      const dt = near ? dtB : dtB * 6;
      const k = Math.min(1, dt * f / tau);
      vx += (ax - vx) * k; vy += (ay - vy) * k;
      x += vx * dt / L; y += vy * dt / L; t += dt;
      if (it % (near ? 6 : 12) === 0) pts.push([x, y, t]);
      if (near && inFoil(x, y)) { hit = sNear((x - JK.xmin) / JK.c, y / JK.c); pts.push([x, y, t]); break; }
    }
    return { y0: yr, pts: pts.map(p => [(p[0] - JK.xmin) / JK.c, p[1] / JK.c, p[2]]), hit };
  };
  // grob: wo treffen Tropfen überhaupt?
  const lo = Math.min(yc, yb) - 0.6, hi = Math.max(yc, yb) + 0.6; let h0 = null, h1 = null;
  for (let k = 0; k <= 48; k++) { const y = lo + (hi - lo) * k / 48, o = one(y); if (o.hit !== null) { if (h0 === null) h0 = y; h1 = y; } }
  if (h0 === null) { h0 = yc - 0.004; h1 = yc + 0.004; }
  const g = (hi - lo) / 48; h0 -= g; h1 += g;
  // fein: die Treffer verfeinern (Grenzen suchen), dazu Fehlschüsse darüber und darunter
  const edge = (a, b) => { for (let k = 0; k < 14; k++) { const m = (a + b) / 2; if (one(m).hit !== null) b = m; else a = m; } return b; };
  const e0 = edge(h0, h0 + g), e1 = (() => { let a = h1, b = h1 - g; for (let k = 0; k < 14; k++) { const m = (a + b) / 2; if (one(m).hit !== null) b = m; else a = m; } return b; })();
  const w = Math.max(e1 - e0, 0.002), out = [], nh = Math.round(n * 0.62), nm = n - nh;
  for (let k = 0; k < nh; k++) out.push(one(e0 + w * (k + 0.5) / nh));
  for (let k = 0; k < nm; k++) { const side = k % 2 ? 1 : -1, j = Math.floor(k / 2) + 1, y = side > 0 ? e1 + w * 0.12 + j * Math.max(w, 0.06) * 0.25 : e0 - w * 0.12 - j * Math.max(w, 0.06) * 0.25; out.push(one(y)); }
  // örtliche Sammelwirkung beta = dy0/ds (beide in Profiltiefen, senkrecht zur Anströmung)
  const H = out.filter(o => o.hit !== null).sort((a, b) => a.hit - b.hit), dy = w / nh / JK.c * Math.cos(al), beta = [];
  for (let i = 1; i < H.length; i++) { const ds = Math.abs(H[i].hit - H[i - 1].hit); beta.push({ s: (H[i].hit + H[i - 1].hit) / 2, b: Math.min(1, dy / Math.max(ds, 1e-4)) }); }
  for (let r = 0; r < 2; r++) for (let i = 1; i < beta.length - 1; i++) beta[i].b = (beta[i - 1].b + 2 * beta[i].b + beta[i + 1].b) / 4;
  const lim = H.length ? [H[0].hit, H[H.length - 1].hit] : [0, 0];
  // Gesamtsammelwirkung: getroffene Breite der Startlinie ÷ Höhe des Profils quer zur Anströmung
  const proj = (Math.max(...FOIL.P.map(p => p[1] * Math.cos(al) - p[0] * Math.sin(al))) - Math.min(...FOIL.P.map(p => p[1] * Math.cos(al) - p[0] * Math.sin(al))));
  const E = Math.min(1, (e1 - e0) / JK.c * Math.cos(al) / proj);
  return { tau, L, out, beta, lim: [Math.min(...lim), Math.max(...lim)], E, st: tau * V / chord };
}

/* ---------- Wolken und Eis ---------- */
const CLOUDS = {
  st: { n: 'Layer cloud', d: 20, lwc: 0.35, oat: -14, s: 'Stratus and stratocumulus: small droplets, little water' },
  cu: { n: 'Cumulus', d: 35, lwc: 1.0, oat: -6, s: 'Cumulus and towering cumulus: larger droplets, much water' },
  fzdz: { n: 'Freezing drizzle', d: 300, lwc: 0.25, oat: -4, s: 'Supercooled large drops (SLD) in or below stratus' },
  fzra: { n: 'Freezing rain', d: 1200, lwc: 0.2, oat: -4, s: 'Rain from a warm layer above falls into sub-zero air' },
  frost: { n: 'Clear night on the ground', d: 0, lwc: 0, oat: -2, s: 'No cloud: water vapour turns directly into ice on a cold skin' },
};
// Hauttemperatur: Erwärmung durch Staudruck (TAS/100)² °C, TAS in Knoten (Faustregel aus 050)
const skinT = (oat, kt) => oat + Math.pow(kt / 100, 2);
function iceType(cloud, oat, kt) {
  const c = CLOUDS[cloud];
  if (cloud === 'frost') { const ts = oat - 3; return ts > 0 ? { k: 'none', n: 'Dew, no frost', ts } : { k: 'frost', n: 'Hoar frost', ts }; }
  const ts = skinT(oat, kt);
  if (oat < -40) return { k: 'none', n: 'No ice: only ice crystals', ts, why: 'Below about −40 °C all water is frozen. Dry ice crystals bounce off.' };
  if (ts > 0) return { k: 'none', n: oat > 0 ? 'No ice: drops not supercooled' : 'No ice: the skin is above 0 °C', ts, why: oat > 0 ? 'Above 0 °C the drops are liquid and stay liquid on the wing.' : 'Kinetic heating warms the skin above 0 °C: the water runs off.' };
  let k;
  if (cloud === 'fzra' || cloud === 'fzdz') k = ts > -12 ? 'clear' : 'mixed';
  else if (cloud === 'cu') k = ts > -10 ? 'clear' : ts > -20 ? 'mixed' : 'rime';
  else k = ts > -4 ? 'clear' : ts > -8 ? 'mixed' : 'rime';
  return { k, n: { clear: 'Clear ice', mixed: 'Mixed ice', rime: 'Rime ice' }[k], ts, sld: cloud === 'fzra' || cloud === 'fzdz' };
}
// Wassergehalt: je kälter, desto weniger flüssiges Wasser (unter −40 °C keines mehr)
const lwcAt = (cloud, oat) => cloud === 'frost' ? 0 : CLOUDS[cloud].lwc * Math.max(0, Math.min(1, (oat + 40) / 28));
const RHO_ICE = { rime: 550, mixed: 760, clear: 900, frost: 250 };
// Ansatz an der Nase in mm je Minute: Masse = E · LWC · V, Dicke = Masse / Dichte
function iceRate(cloud, oat, kt, E) { // E: Sammelwirkung an der Nase (beta max)
  const t = iceType(cloud, oat, kt); if (t.k === 'none') return 0;
  if (t.k === 'frost') return 0.08;
  const V = kt * 0.5144, m = E * lwcAt(cloud, oat) / 1000 * V; return m / RHO_ICE[t.k] * 1000 * 60;
}
const intensity = r => r <= 0 ? '—' : r < 1 ? 'light' : r < 3 ? 'moderate' : 'severe';
// Anteil, der beim Aufprall sofort gefriert: 1/80 je Grad Unterkühlung (latente Wärme)
const freezeNow = ts => Math.max(0, Math.min(1, -ts / 80));

/* ---------- Auftrieb mit Eis ---------- */
// Teach values: a je Grad, alpha0, Abreisswinkel; CLmax = a·(as − a0) − a. Eis: 0 sauber, 1 leicht, 2 schwer.
const WINGS = [{ a: 0.1, a0: -1.5, as: 15 }, { a: 0.099, a0: -1.5, as: 13 }, { a: 0.098, a0: -1.5, as: 10.5 }];
const SHAKER = 12.5; // Überziehwarnung, für den sauberen Flügel eingestellt
const clMax = i => { const w = WINGS[i]; return w.a * (w.as - w.a0) - w.a; };
function clOf(i, al) {
  const w = WINGS[i], lin = w.a * (al - w.a0), m = clMax(i);
  if (al <= w.as - 2) return lin;
  if (al <= w.as) { const u = (al - (w.as - 2)) / 2; return w.a * (w.as - 2 - w.a0) + (m - w.a * (w.as - 2 - w.a0)) * (1 - (1 - u) * (1 - u)); }
  const u = al - w.as; return m - 0.06 * u * u - 0.02 * u;
}
function alphaFor(i, cl) { const w = WINGS[i]; if (cl > clMax(i)) return null; let lo = w.a0, hi = w.as; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (clOf(i, m) < cl) lo = m; else hi = m; } return (lo + hi) / 2; }
const cdOf = (i, cl) => [0.024, 0.032, 0.048][i] + cl * cl * [0.045, 0.05, 0.058][i];
// A321neo: Masse 62 t, Flügel 122,6 m² (gleiche Flächenbelastung wie vorher die E195-E2), Luftdichte in 6000 ft
const AC = { m: 62000, S: 122.6, rho: 1.02, g: 9.81 };
const clReq = kt => 2 * AC.m * AC.g / (AC.rho * Math.pow(kt * 0.5144, 2) * AC.S);
const vStall = i => Math.sqrt(2 * AC.m * AC.g / (AC.rho * AC.S * clMax(i))) / 0.5144;

/* ---------- Szenarien bei Wirkung ---------- */
// «stall»: Fahrt sinkt 2 kt/s ab 230 kt. Ergebnis je Zeit: Fahrt, Anstellwinkel, Auftrieb, Zustand.
function stallRun(i) {
  const T = 36, R = [], ev = []; let mode = 'fly', tEv = null, kt = 230, al = 0, pitch = 0;
  for (let t = 0; t <= T + 1e-9; t += 0.1) {
    if (mode === 'fly') {
      kt = 230 - 2 * t; const c = clReq(kt), a = alphaFor(i, c);
      if (a === null) { mode = 'stall'; tEv = t; ev.push([t, 'stall']); al = WINGS[i].as + 0.5; }
      else { al = a; if (al >= SHAKER && !ev.some(e => e[1] === 'shaker')) { ev.push([t, 'shaker']); if (!ev.some(e => e[1] === 'stall')) { mode = 'recover'; tEv = t; } } }
    } else if (mode === 'stall') {
      const u = t - tEv; al = WINGS[i].as + 0.5 + Math.min(5, u * 3); kt = Math.max(kt - 1.2 * 0.1, 100);
      if (u > 2.5) { mode = 'recover'; tEv = t; ev.push([t, 'push']); }
    } else {
      const u = t - tEv; al = Math.max(3, al - 0.1 * 4); kt = Math.min(kt + 0.1 * (u < 2 ? 0.5 : 3), 240);
      if (!ev.some(e => e[1] === 'recovered') && al <= 5) ev.push([t, 'recovered']);
    }
    const stalled = al > WINGS[i].as;
    R.push({ t, kt, al, cl: clOf(i, al), stalled, shaker: al >= SHAKER, sep: Math.max(0, Math.min(1, (al - (WINGS[i].as - 3)) / 5)) });
  }
  return { T, R, ev };
}
// «tail»: Anflug, Klappen in Stufen. Höhenleitwerk mit Abwind; Abreissen bei negativem Winkel je nach Eis.
const TAIL_LIM = [-16, -12, -9];
const FLAP_STEPS = [[0, 0, 190], [6, 1, 170], [14, 2, 155], [22, 3, 140]]; // Zeit, Stufe, Fahrt
const FLAP_N = ['0', '2', '4', 'Full'], FLAP_DCL = [0, 0.35, 0.6, 0.95], FLAP_EPS = [0, 3, 5.5, 9];
function tailRun(i) {
  const T = 40, R = [], ev = []; let stall = null, f = 0, kt = 190, pitch = 0;
  for (let t = 0; t <= T + 1e-9; t += 0.1) {
    let fs = 0, kts = 190; for (const [tt, ff, vv] of FLAP_STEPS) if (t >= tt) { fs = ff; kts = vv; }
    if (stall !== null && t > stall + 1.5) fs = Math.min(fs, 2); // Klappen zurück auf die vorherige Stufe
    f += (fs - f) * Math.min(1, 0.1 * 0.8); kt += (kts - kt) * 0.1 * 0.25;
    const fi = Math.round(f), dcl = FLAP_DCL[0] + (f - 0) * 0 + interp(FLAP_DCL, f), c = clReq(kt) - dcl;
    const al = (c / WINGS[0].a) + WINGS[0].a0 + i * 0.4;
    const eps = 2 + 0.38 * al + interp(FLAP_EPS, f), at = al - 4 - eps;
    if (stall === null && at < TAIL_LIM[i]) { stall = t; ev.push([t, 'tailstall']); }
    if (stall !== null) { const u = t - stall; pitch = u < 1.6 ? -7 * smoothU(u / 1.6) : -7 + 7 * smoothU((u - 1.6) / 4); if (u > 1.5 && !ev.some(e => e[1] === 'flapsup')) ev.push([t, 'flapsup']); }
    R.push({ t, kt, f, fi, al, at, eps, tstall: stall !== null && t - stall < 3, pitch, lim: TAIL_LIM[i] });
  }
  return { T, R, ev };
}
function interp(arr, f) { const i = Math.max(0, Math.min(arr.length - 2, Math.floor(f))), u = f - i; return arr[i] + (arr[i + 1] - arr[i]) * u; }
function smoothU(u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }
// «drag»: Warteschleife, Eis wächst bis zur gewählten Stufe; Schub fest wie ohne Eis
function dragRun(i) {
  const T = 30, R = [];
  for (let t = 0; t <= T + 1e-9; t += 0.1) {
    const k = i * smoothU(t / 24), kt = 210 - (i ? 18 * k / 2 * (i === 2 ? 1.6 : 1) : 0), j = k, cl = clReq(kt);
    const cd = cdOf(0, cl) + (cdOf(2, cl) - cdOf(0, cl)) * j / 2, cd0 = cdOf(0, clReq(210));
    R.push({ t, k: j, kt, al: (cl / (0.1 - 0.001 * j)) - 1.5, drag: (cd * Math.pow(kt / 210, 2) / cd0 - 1) * 100, mass: j / 2 * 700, need: (cd / cdOf(0, cl) - 1) * 100 });
  }
  return { T, R, ev: [] };
}

/* ---------- Holdover-Zeiten (FAA, Winter 2025–2026, generisch, Aluminiumflügel) ---------- */
// Minuten [von, bis]; Frost als ein Wert. Typ I im Ein-Schritt-Verfahren, Typ IV unverdünnt (100/0) im Zwei-Schritt-Verfahren.
// Band a: −3 °C und wärmer; Band b: unter −3 bis −6 °C (Typ IV: Tabellenband −3 bis −8 °C).
const HOT = {
  one: { a: { frost: [45, 45], fzfg: [11, 17], lsn: [11, 18], msn: [6, 11], fzdz: [9, 13], fzra: [2, 5] }, b: { frost: [45, 45], fzfg: [8, 13], lsn: [8, 14], msn: [5, 8], fzdz: [5, 9], fzra: [2, 5] } },
  two: { a: { frost: [720, 720], fzfg: [75, 135], lsn: [55, 110], msn: [25, 55], fzdz: [35, 70], fzra: [15, 30] }, b: { frost: [600, 600], fzfg: [15, 35], lsn: [45, 95], msn: [25, 45], fzdz: [25, 60], fzra: [20, 25] } },
};
const WX = { frost: 'Active frost', fzfg: 'Freezing fog', lsn: 'Light snow', msn: 'Moderate snow', fzdz: 'Freezing drizzle', fzra: 'Light freezing rain' };
const hhmm = m => m >= 120 ? Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0') + ' h' : m + ' min';
// Ablauf am Boden: Minuten ab Beginn des Enteisens. HOT zählt ab Beginn des letzten Schritts.
function groundPlan(proc, band, wx, toMin) {
  const two = proc === 'two', step1 = [0, two ? 5 : 6], step2 = two ? [5, 8] : null, hot = HOT[proc][band][wx];
  const h0 = two ? step2[0] : step1[0], hotA = h0 + hot[0], hotB = h0 + hot[1];
  const st = toMin <= hotA ? 'ok' : toMin <= hotB ? 'check' : 'out';
  return { step1, step2, hot, h0, hotA, hotB, to: toMin, st, end: (two ? step2[1] : step1[1]) };
}

if (typeof module !== 'undefined') module.exports = { JK, FOIL, foilAt, airVel, droplets, iceType, iceRate, intensity, lwcAt, skinT, freezeNow, clOf, clMax, alphaFor, vStall, stallRun, tailRun, dragRun, HOT, groundPlan, WINGS, clReq };
