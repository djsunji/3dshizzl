// Die Lage aus dem Nebelmodell in die Szene: Sonne nach der Uhrzeit, Nebel als Band mit Auslöschung (Koschmieder), Oberseite
// des Nebels und Unterseite des Hochnebels als weiche Schicht, Farben. Dazu der Anflug des A321neo auf Piste 14 mit Entscheidung.

/* ---------- Sonne über Zürich (47.46° N, 8.55° O), 15./16. Dezember ---------- */
function sunAt(h) {
  const loc = 16 + h, utc = loc - 1, d = 15 + Math.floor(utc / 24), hr = ((utc % 24) + 24) % 24;
  const N = 334 + d;                                   // Tag im Jahr
  const decl = -23.44 * Math.cos(TAU / 365 * (N + 10)) * DEG, lat = 47.46 * DEG;
  const eot = 9.87 * Math.sin(2 * TAU * (N - 81) / 364) - 7.53 * Math.cos(TAU * (N - 81) / 364) - 1.5 * Math.sin(TAU * (N - 81) / 364);
  const H = ((hr + 8.55 / 15 + eot / 60) - 12) * 15 * DEG;
  const el = Math.asin(Math.sin(lat) * Math.sin(decl) + Math.cos(lat) * Math.cos(decl) * Math.cos(H));
  const az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(lat) - Math.tan(decl) * Math.cos(lat)) + Math.PI; // von Nord über Ost
  return { el, az };
}
const sunVec = (el, az) => V(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));

/* ---------- Lage anwenden ---------- */
let VIS = { km: 15, rvr: 3, top: 1, bot: -5, sigma: 0.2, kind: '', night: 0 };
let FS = null;               // Zustand aus FOG.at
let DECK = null;             // Oberseite des Nebels oder Unterseite des Hochnebels (Schicht aus Scheiben)
function setDeck(on, base, top, dark) {
  if (!on) { if (DECK) { for (const m of DECK.slices) m.visible = false; DECK.on = false; } return; }
  if (!DECK) { DECK = addLayer({ base, top, cov: 1, kind: 0, sc: 1 / 16, ox: 0.31, oz: 0.67, dark }); }
  DECK.on = true; DECK.base = base; DECK.top = top; DECK.dark = dark;
  for (const m of DECK.slices) { m.visible = true; m.position.y = base + (top - base) * m.userData.s; const u = m.material.uniforms; u.uLb.value.x = base; u.uLb.value.y = top; u.uLb2.value.w = dark; }
}
function applyFog() {
  const st = FS = FOG.at(S.sc, S.h, S.opt);
  S.W = { wind: st.wind };
  /* Licht */
  const sun = sunAt(S.h), dayK = smooth(sun.el / DEG, -6, 4), lowSun = 1 - smooth(sun.el / DEG, 3, 22);
  VIS.night = 1 - dayK; VIS.sunEl = sun.el;
  U.uSun.value.copy(sunVec(Math.max(sun.el, -0.3), sun.az)); U.uNight.value = VIS.night;
  /* Nebel als Band: Nebel am Boden, gehobener Nebel oder Hochnebel; darunter Dunst */
  const visKm = st.vis / 1000;
  let bot = -5, top, sig, low = 3 / Math.max(visKm, 0.2);
  if (st.kind === 'FG' || st.kind === 'MIFG') { top = ELEV + st.top / 1000; sig = st.sigma; }
  else if (st.kind === 'ST' || st.kind === 'HN') { bot = ELEV + st.bot / 1000; top = ELEV + st.top / 1000; sig = st.sigma; }
  else { top = ELEV + (st.kind === 'BR' ? 0.25 : 0.6); sig = 3 / visKm; }
  U.uObsBot.value = bot; U.uObsTop.value = top; U.uObsS.value = sig; U.uLowS.value = low; U.uClrS.value = 3 / 220;   // über der Inversion sehr klare Luft
  VIS.bot = bot; VIS.top = top; VIS.sigma = sig; VIS.low = low; VIS.kind = st.kind; VIS.km = visKm;
  // weiche Oberseite (von oben sichtbar) und Unterseite des Hochnebels
  const deep = st.kind === 'FG' && st.top > 25;
  if (deep) setDeck(true, top - Math.min(0.03, st.top / 1000 * 0.4), top + 0.004, -0.85);   // fast weiss: Nebelmeer
  else if (st.kind === 'ST' || st.kind === 'HN') setDeck(true, bot, top, st.kind === 'HN' ? -0.2 : -0.4);
  else setDeck(false);
  /* RVR für die Lichter: Lichter verschwinden bei der RVR der Aufsetzzone */
  const r = st.rvr ? st.rvr.tdz : null;
  VIS.rvr = r ? (r.pre === 'P' ? 2.2 : r.m / 1000) : Math.min(visKm * 1.5, 3);
  /* Farben */
  const C = h => new T.Color(h);
  const covered = st.kind === 'ST' || st.kind === 'HN' || deep;
  const clearTop = C('#2f6fc4').lerp(C('#6f8fb8'), lowSun * 0.5), clearHor = C('#c9ddf1').lerp(C('#f2c9a0'), lowSun * 0.75);
  const grey = C('#a9b0b8');
  const nightTop = C('#03060d'), nightHor = C('#0f1726').lerp(C('#2b2420'), covered ? 1 : 0.3);
  VIS.sky = { t0: nightTop.clone().lerp(clearTop, dayK), h0: nightHor.clone().lerp(clearHor, dayK), t1: nightTop.clone().lerp(grey, dayK * 0.85), h1: nightHor.clone().lerp(grey.clone().multiplyScalar(1.06), dayK * 0.85), covered };
  U.uSkyTop.value.copy(VIS.sky.t0); U.uSkyHor.value.copy(VIS.sky.h0);
  const fogDay = st.kind === 'HN' || st.kind === 'ST' ? C('#b9c0c8') : st.kind === 'FG' || st.kind === 'MIFG' ? C('#cfd3d8') : C('#c8d3df').lerp(clearHor, 0.4);
  if (lowSun > 0.3 && dayK > 0.3 && !covered) fogDay.lerp(C('#f0d0b0'), 0.25 * lowSun);
  const fogNight = C('#24272c').lerp(C('#3a3026'), st.kind === 'none' ? 0.15 : 0.55);
  U.uFogC.value.copy(fogNight.lerp(fogDay, dayK));
  const sunC = C('#fff4e2').lerp(C('#ffb56b'), lowSun * 0.8).multiplyScalar(dayK * 1.05);
  U.uSunC.value.copy(sunC);
  const amb = C('#8ea2bb').lerp(C('#a5abb2'), covered ? 1 : 0).multiplyScalar(lerp(0.55, 0.72, covered ? 1 : 0) * (0.15 + 0.85 * dayK));
  amb.add(C('#141820').multiplyScalar(1 - dayK));
  U.uAmb.value.copy(amb);
  hemiL.intensity = 0.35 + 0.75 * dayK; hemiL.color.copy(U.uSkyHor.value); sunL.intensity = dayK * 0.9; sunL.position.copy(U.uSun.value).multiplyScalar(100);
  /* Boden: Schnee beim Advektionsnebel, Reif bei Frost im Nebel */
  terrU.uSnow.value = st.snow ? 1 : (st.T < -0.5 && (st.kind === 'FG' || st.kind === 'MIFG') ? 0.18 : 0);
  terrU.uWet.value = st.kind === 'FG' && st.T >= 0 ? 0.5 : 0;
  cloudFx.style.background = '#' + U.uFogC.value.clone().lerp(new T.Color('#e3e7ec'), 0.5 * dayK).getHexString();
  DEC = decide();
  updSegment(); updAreas();
  dirty = true;
}
const cloudFx = $('#cloudFx');

/* ---------- Optische Dicke in JS (wie tauAB im Shader) ---------- */
function slabJs(a, d, L, lo, hi) {
  if (Math.abs(d.y) < 1e-5) return a.y >= lo && a.y <= hi ? L : 0;
  const t1 = (lo - a.y) / d.y, t2 = (hi - a.y) / d.y;
  return Math.max(0, clamp(Math.max(t1, t2), 0, L) - clamp(Math.min(t1, t2), 0, L));
}
const _dv = V(0, 0, 0);
function tauJs(a, b, sig) {
  if (sig === undefined) sig = U.uObsS.value;
  _dv.subVectors(b, a); const L = _dv.length(); if (L < 1e-9) return 0; _dv.divideScalar(L);
  const inB = slabJs(a, _dv, L, U.uObsBot.value, U.uObsTop.value), lowL = slabJs(a, _dv, L, -5, U.uObsBot.value);
  return inB * sig + lowL * U.uLowS.value + Math.max(0, L - inB - lowL) * U.uClrS.value;
}

/* ---------- Anflug: Bahn, Konfiguration, Entscheidung ---------- */
const ALS_PTS = LIGHTS.filter(l => l[7] === 0).map(l => V(l[0], l[1], l[2]));
// Lichter, die der Pilot im Punkt e (Auge) vor sich sieht: im Sichtfeld über der Nase (cut-off), nicht weiter als die RVR
function lightsSeen(e, fwd, pitch) {
  if ((VIS.kind === 'ST' || VIS.kind === 'HN') && cloudDensity(e) > 0.45) return 0;   // in der Wolke; die Oberseite des Bodennebels zählt nicht
  const lim = VIS.sigma * VIS.rvr, cut = Math.sin((20 * DEG) - pitch); let n = 0;
  for (const p of ALS_PTS) {
    const d = p.clone().sub(e), L = d.length(); if (L > 4) continue; d.divideScalar(L);
    if (d.dot(fwd) < Math.cos(25 * DEG)) continue;
    if (-d.y > cut) continue;                                  // unter der Nase: nicht zu sehen
    if (tauJs(e, p, VIS.sigma) > lim) continue;
    if (++n >= 8) break;
  }
  return n;
}
let DEC = null;
function pathPoint(d, h) { const [x, n] = on14(d, 0); return P3(x, n, h); }
// Entscheidung für die Lage und die gewählte Kategorie
function decide() {
  const st = FS, M = FOG.CATS[S.cat], b = FOG.ban(S.cat, st);
  if (M.dh === 0) return { ban: b.ban, why: b.why, land: !b.ban, ga: b.ban, gaFt: 1000, seen: 0, M };
  const tD = tAtAal(M.dh), dD = D0 - VAPP * SPEEDUP * tD, e = pathPoint(dD - 0.019, R14.e + TCH + dD * Math.tan(GP) + 0.005);
  const fwd = pathPoint(dD - 0.6, R14.e).sub(e).normalize();   // Blick geradeaus die Anflugachse entlang
  const seen = b.ban ? 0 : lightsSeen(e, fwd, 2.5 * DEG);
  const land = !b.ban && seen >= M.see;
  return { ban: b.ban, why: b.why, land, ga: !land, gaFt: b.ban ? 1000 : M.dh, seen, M };
}
// Lage des Flugzeugs zur Zeit t (Ablauf, Sekunden)
function flightAt(t, pure) {
  const D = pure ? { ga: false } : DEC || { ga: false }, gaT = D.ga ? tAtAal(D.gaFt) : Infinity, v = VAPP * SPEEDUP;
  if (t <= Math.min(gaT, T_THR)) { const d = D0 - v * t; return { d, h: R14.e + TCH + d * Math.tan(GP), pitch: 2.5 * DEG, gear: 1, flap: 4, ph: 'app', aal: (TCH + d * Math.tan(GP)) / FT }; }
  if (t > gaT) {
    const s = t - gaT, d0 = D0 - v * gaT, h0 = R14.e + TCH + d0 * Math.tan(GP), d = d0 - v * s;
    const climb = 0.0105 * SPEEDUP, ramp = s < 1 ? 0 : s < 3 ? (s - 1) * (s - 1) / 4 : s - 2;
    const h = h0 - 0.008 * smooth(s, 0, 1.2) * (1 - smooth(s, 1.2, 3)) * (D.gaFt < 80 ? 0.3 : 1) + climb * ramp;
    return { d, h, pitch: lerp(2.5, 15, smooth(s, 0, 2.5)) * DEG, gear: 1 - smooth(s, 2, 5), flap: s > 2 ? 3 : 4, ph: 'ga', aal: (h - R14.e) / FT };
  }
  // Schwelle überflogen: Ausschweben, Aufsetzen 300 m hinter der Schwelle, Ausrollen
  const s = t - T_THR, tTD = 0.3 / v;
  if (s <= tTD) { const u = s / tTD, d = -0.3 * u, hA = TCH * (1 - u) * (1 - 0.35 * u); return { d, h: R14.e + hA, pitch: lerp(2.5, 5, u) * DEG, gear: 1, flap: 4, ph: 'flare', aal: hA / FT }; }
  const r = s - tTD, dec = 0.0015 * SPEEDUP * SPEEDUP, vv = Math.max(0.006 * SPEEDUP, v - dec * r), dist = (v * v - vv * vv) / (2 * dec) + vv * Math.max(0, r - (v - vv) / dec);
  return { d: -0.3 - dist, h: R14.e, pitch: lerp(5, 0, smooth(r, 0, 2)) * DEG, gear: 1, flap: 4, ph: 'roll', aal: 0 };
}
function placeAircraft(t, pure) {
  const f = flightAt(t, pure), [x, n] = on14(f.d, 0), g = terrKm(x, n);
  ownM.position.set(x, Math.max(f.h, f.ph === 'roll' || f.ph === 'flare' ? g : f.h) + GEAR_Y, -n);
  ownM.rotation.y = Math.PI / 2 - R14.qfu * DEG; ownM.rotation.z = f.pitch; ownM.rotation.x = 0;
  setCfg(f.gear, f.flap);
  return f;
}

/* ---------- Sichtsegment an der Entscheidungshöhe (Seitenansicht) ---------- */
const SEG = tubes(3, 0.2); SEG.renderOrder = 13; scene.add(SEG);
let SEGV = null;
function updSegment() {
  const M = FOG.CATS[S.cat], dh = M.dh || M.ah, r = FS && FS.rvr ? FS.rvr.tdz.m : Math.min(FS ? FS.vis * 1.5 : 2000, 2000);
  const g = FOG.segment(dh, r), dE = (dh * FT - TCH) / Math.tan(GP), eye = pathPoint(dE, R14.e + g.h / 1000);
  const near = pathPoint(dE - g.near / 1000, R14.e + 0.0003), far = pathPoint(dE - Math.max(g.near, g.far) / 1000, R14.e + 0.0003);
  SEGV = { g, eye, near, far, dh, r };
  SEG.geometry = tubeGeo([{ p: [eye, near], c: '#ffb020', a: 0.95 }, { p: [eye, far], c: '#ffb020', a: 0.6, dash: 12 }, { p: [near, far], c: '#42e283', a: 1 }], SEG.geometry);
  SEG.material.uniforms.uW.value = 3;
}

/* ---------- ILS: Antennen, kritische und empfindliche Bereiche (geschützt unter LVP) ---------- */
const AREAS = tubes(2.6, 0.25); AREAS.renderOrder = 12; scene.add(AREAS);
const ANT = new T.Group(); scene.add(ANT);
const LOC_D = -(R14.L + 0.3), GP_D = -0.3, GP_S = 0.12;   // Landekurssender 300 m hinter dem Pistenende, Gleitwegsender neben der Aufsetzzone
{
  const mt = new T.MeshStandardMaterial({ color: '#d7dde4', roughness: 0.6, metalness: 0.3 }), rd = new T.MeshStandardMaterial({ color: '#d6362c', roughness: 0.6 });
  for (let k = -6; k <= 6; k++) { const [x, n] = on14(LOC_D, k * 0.004), m = new T.Mesh(new T.BoxGeometry(0.0004, 0.003, 0.0004), mt); m.position.set(x, terrKm(x, n) + 0.0015, -n); ANT.add(m); }
  { const [x, n] = on14(GP_D, GP_S), m = new T.Mesh(new T.CylinderGeometry(0.0002, 0.0003, 0.014, 6), rd); m.position.set(x, terrKm(x, n) + 0.007, -n); ANT.add(m); }
}
function rectOn(d0, d1, s0, s1, h) {
  const pts = [[d0, s0], [d1, s0], [d1, s1], [d0, s1], [d0, s0]], p = [];
  for (let i = 0; i < 4; i++) for (let k = 0; k <= 10; k++) { const a = pts[i], b = pts[i + 1], dd = lerp(a[0], b[0], k / 10), ss = lerp(a[1], b[1], k / 10), [x, n] = on14(dd, ss); p.push(V(x, terrKm(x, n) + (h || 0.0008), -n)); }
  return p;
}
{
  // Schema nach ICAO Annex 10 / EUR Doc 015 (vereinfacht): Landekurssender kritisch 300 m × 120 m, empfindlich bis zur Piste;
  // Gleitwegsender kritisch 250 m nach vorn, 30 m breit
  const W2 = R14.w / 2, Le = R14.L;
  AREAS.geometry = tubeGeo([
    { p: rectOn(LOC_D - 0.0, LOC_D + 0.3, -0.06, 0.06), c: '#e0364b', a: 0.95 },
    { p: rectOn(LOC_D, -Le + 0.6, -0.1, 0.1), c: '#ffb020', a: 0.9, dash: 30 },
    { p: rectOn(GP_D + 0.25, GP_D - 0.05, GP_S - 0.015, GP_S + 0.03), c: '#e0364b', a: 0.95 },
    { p: rectOn(GP_D + 0.6, GP_D - 0.1, W2 + 0.015, GP_S + 0.06), c: '#ffb020', a: 0.9, dash: 30 },
  ]);
}
function updAreas() { AREAS.visible = ANT.visible = S.areas; }
