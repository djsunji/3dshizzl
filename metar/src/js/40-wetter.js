// Das Wetter aus dem Bericht in die Szene: Sonne nach der Beobachtungszeit, Sicht als Auslöschung in einer Dunst-, Nebel- oder
// Niederschlagsschicht, Wolkenschichten, Türme, Niederschlag, Farben. Dazu der Anflug des A321neo auf Piste 14 mit Entscheidung.

/* ---------- Sonne über Zürich (47.46° N, 8.55° O) zur Zeit des Berichts ---------- */
function sunAt(time) {
  const now = new Date(), y = now.getUTCFullYear(), mo = now.getUTCMonth();
  const d = time ? time.d : now.getUTCDate(), hr = time ? time.h + time.mi / 60 : 12;
  const N = Math.floor((Date.UTC(y, mo, d) - Date.UTC(y, 0, 0)) / 864e5);
  const decl = -23.44 * Math.cos(TAU / 365 * (N + 10)) * DEG, lat = 47.46 * DEG;
  const eot = 9.87 * Math.sin(2 * TAU * (N - 81) / 364) - 7.53 * Math.cos(TAU * (N - 81) / 364) - 1.5 * Math.sin(TAU * (N - 81) / 364);
  const H = ((hr + 8.55 / 15 + eot / 60) - 12) * 15 * DEG;
  const el = Math.asin(Math.sin(lat) * Math.sin(decl) + Math.cos(lat) * Math.cos(decl) * Math.cos(H));
  const az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(lat) - Math.tan(decl) * Math.cos(lat)) + Math.PI; // von Nord über Ost
  return { el, az };
}
const sunVec = (el, az) => V(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));

/* ---------- Wetter anwenden ---------- */
// Lage des Rauschens so wählen, dass der Anflug bei BKN/OVC in der Wolke liegt und bei FEW/SCT eher in einer Lücke
// (so zeigt der Ablauf, was die Meldung für den Anflug bedeutet; die Wolken liegen ja irgendwo)
function pathSeed(R, base, th, cov, kind) {
  let best = null;
  const thr = thrFor(cov, kind), sc = kind === 2 ? 1 / 30 : kind === 1 ? (base - ELEV > 2 ? 1 / 7 : 1 / 11) : 1 / 22;
  for (let k = 0; k < 40; k++) {
    const L = { sc, ox: R(), oz: R(), kind }; let sum = 0;
    for (let i = 0; i < 14; i++) { const h = base + th * (i + 0.5) / 14, d = (h - R14.e - TCH) / Math.tan(GP) + 0.019, [x, n] = on14(d, 0); sum += cloudNJs(x, -n, L) > thr + 0.04 ? 1 : 0; }
    const want = cov >= 0.6 ? sum : -sum; if (!best || want > best.w) best = { w: want, ox: L.ox, oz: L.oz };
  }
  return { ox: best.ox, oz: best.oz };
}
let VIS = { km: 30, rvr: 9, top: 2, kind: '', pr: null, ceil: null, cover: 0, night: 0 };
function layerKind(l, W, pr) {
  const aal = l.ft === null ? 2000 : l.ft;
  if (aal >= 20000) return 2;
  if (aal >= 6500) return l.cov === 'BKN' || l.cov === 'OVC' ? 0 : 1;
  if (l.type) return 1;
  if (l.cov === 'FEW' || l.cov === 'SCT') return 1;
  return 0;
}
function applyWeather(W) {
  S.W = W; const pr = MET.precip(W), obs = MET.obscKind(W), ts = MET.hasTS(W);
  VIS.conv = !!(ts || (pr && pr.sh)) && !obs;   // Sicht nur im Schauer vermindert: von weitem weniger Dunst
  /* Licht */
  let sun = sunAt(W.time); if (S.light === 'day') sun = { el: 32 * DEG, az: 200 * DEG }; else if (S.light === 'night') sun = { el: -25 * DEG, az: 20 * DEG };
  const dayK = smooth(sun.el / DEG, -6, 4), lowSun = 1 - smooth(sun.el / DEG, 3, 22);
  VIS.night = 1 - dayK; VIS.sunEl = sun.el;
  U.uSun.value.copy(sunVec(Math.max(sun.el, -0.3), sun.az)); U.uNight.value = VIS.night;
  /* Wolken */
  clearLayers(); clearTowers();
  const layers = [...W.clouds].filter(l => l.ft !== null || l.cov).sort((a, b) => (a.ft || 0) - (b.ft || 0));
  const R = rngJ(7 + layers.length * 13 + (W.time ? W.time.d * 31 + W.time.h : 0));
  let lowBase = null, cover = 0;
  layers.forEach((l, i) => {
    const base = ELEV + (l.ft === null ? 1500 : l.ft) * FT, kind = layerKind(l, W, pr), cov = MET.COV[l.cov] / 8;
    const nxt = layers[i + 1] ? ELEV + (layers[i + 1].ft || 0) * FT : 99;
    let th = kind === 2 ? 0.45 : kind === 1 ? (base - ELEV < 2 ? 0.7 + cov * 0.6 : 0.35) : (pr && !pr.sh && l.cov === 'OVC' && i === 0 ? 1.6 : base - ELEV < 1 ? 0.32 : 0.6);
    th = Math.min(th, Math.max(0.12, nxt - base - 0.05));
    const towerOnly = l.type && (l.cov === 'FEW' || l.cov === 'SCT');
    if (!towerOnly) addLayer({ base, top: base + th, cov, kind, sc: kind === 2 ? 1 / 30 : kind === 1 ? (base - ELEV > 2 ? 1 / 7 : 1 / 11) : 1 / 22, ...pathSeed(R, base, th, cov, kind), dark: clamp((l.cov === 'OVC' ? 0.45 : l.cov === 'BKN' ? 0.25 : 0) + (pr ? 0.25 * pr.int : 0) + (ts ? 0.3 : 0), 0, 1), cov0: l.cov });
    if (l.type) {
      const n = l.cov === 'FEW' ? 1 : l.cov === 'SCT' ? 2 : 3;
      for (let k = 0; k < n; k++) { const big = l.type === 'CB', brg = (k === 0 ? (big ? 32 + R() * 12 : 28 + R() * 18) : k === 1 ? 305 + R() * 25 : 120 + R() * 120) * DEG, dist = k === 0 ? (big ? 30 + R() * 3 : 12 + R() * 4) : 7 + R() * 6; addTower(Math.sin(brg) * dist, -Math.cos(brg) * dist, base, l.type === 'CB', 11 + k * 7 + i, pr && (pr.sh || ts) ? pr : null, W.wind && W.wind.dir); }
    }
    if ((l.cov === 'BKN' || l.cov === 'OVC') && lowBase === null) lowBase = base;
    cover = 1 - (1 - cover) * (1 - cov * (kind === 2 ? 0.3 : 0.92));
  });
  // Gewitter oder Schauer in der Nähe ohne passende Wolke im Bericht: einen Turm dazustellen
  const vc = W.wx.find(w => w.vc && (w.desc === 'TS' || w.desc === 'SH'));
  if ((ts && !TOWERS.some(c => c.cb)) || (vc && !TOWERS.length)) { const cb = ts || vc.desc === 'TS', brg = (cb ? 38 : 290) * DEG, b = ELEV + (layers[0] && layers[0].ft ? layers[0].ft : 3500) * FT; addTower(Math.sin(brg) * (cb ? 31 : 11), -Math.cos(brg) * (cb ? 31 : 11), b, cb, 5, { k: 'rain', int: 1 }, W.wind && W.wind.dir); }
  /* Sicht und Schicht der Trübung */
  const vis = W.cavok ? 10000 : W.vis === null ? 10000 : W.vis;
  const vkm = vis >= 10000 ? (W.cavok || (!obs && !pr) ? 70 : 30) : vis / 1000;
  const firstBase = layers.length && layers[0].ft !== null ? ELEV + layers[0].ft * FT : null;
  let top;
  const fgw = W.wx.find(w => w.ph.includes('FG') && !w.vc);
  if (W.vv !== undefined) top = ELEV + Math.max((W.vv || 100) * 2.2, 250) * FT;
  else if (fgw && fgw.desc === 'MI') top = ELEV + 0.004;
  else if (obs === 'FG') top = firstBase !== null && firstBase - ELEV < 0.25 ? firstBase + 0.03 : ELEV + 500 * FT;
  else if (pr) top = firstBase !== null ? firstBase + 0.05 : ELEV + 3000 * FT;
  else if (obs === 'BR') top = Math.min(firstBase !== null ? firstBase : 99, ELEV + 2500 * FT);
  else if (obs) top = ELEV + 5000 * FT;
  else top = Math.min(firstBase !== null ? firstBase : 99, ELEV + 3500 * FT);
  U.uObsTop.value = top; U.uObsS.value = 3 / vkm; VIS.sigma = 3 / vkm; U.uClrS.value = 3 / Math.max(vkm, 120);
  VIS.km = vkm; VIS.top = top; VIS.kind = obs; VIS.pr = pr; VIS.ceil = MET.ceiling(W); VIS.cover = cover; VIS.lowBase = lowBase;
  // Nebel oben als weisse Decke (von oben sichtbar)
  if (W.vv !== undefined || (obs === 'FG' && !(fgw && fgw.desc === 'MI'))) addLayer({ base: top - 0.04, top, cov: 1, kind: 0, sc: 1 / 18, ox: 0.3, oz: 0.7, dark: 0.1 });
  /* RVR für die Lichter: gemeldet auf Piste 14, sonst aus der Sicht (Lichter sieht man weiter als Gegenstände) */
  const r14 = MET.rvrFor(W, '14') || W.rvr[0];
  const rvrKm = r14 ? (r14.pre === 'P' ? Math.max(2.2, r14.m / 1000) : r14.m / 1000) : vis < 10000 ? Math.min(vkm * (VIS.night > 0.5 ? 2 : 1.5), 3) : 15;
  VIS.rvr = rvrKm; lightU.uLtTau.value = U.uObsS.value * rvrKm;
  /* Farben */
  const C = (h) => new T.Color(h);
  const clearTop = C('#2f6fc4').lerp(C('#6f8fb8'), lowSun * 0.5), clearHor = C('#c9ddf1').lerp(C('#f0c9a0'), lowSun * 0.7);
  const grey = C('#a7afb8').lerp(ts ? C('#4c5560') : C('#6b737d'), clamp((pr ? pr.int * 0.35 : 0) + (ts ? 0.5 : 0), 0, 0.85));
  const ovc = clamp(cover, 0, 1), dayL = dayK * (1 - 0.35 * ovc);
  const top3 = clearTop.clone().lerp(grey, ovc * 0.85), hor3 = clearHor.clone().lerp(grey.clone().multiplyScalar(1.08), ovc * 0.8);
  const nightTop = C('#03060d'), nightHor = C('#0f1726').lerp(C('#2b2420'), ovc);
  U.uSkyTop.value.copy(nightTop.clone().lerp(top3, dayK)); U.uSkyHor.value.copy(nightHor.clone().lerp(hor3, dayK));
  VIS.sky = { t0: C('#03060d').lerp(clearTop, dayK), h0: C('#0f1726').lerp(clearHor, dayK), t1: U.uSkyTop.value.clone(), h1: U.uSkyHor.value.clone(), ovc };
  const fogBase = { FG: '#c6cacf', BR: '#b8c1ca', HZ: '#c8bb9f', FU: '#a39a8c', DU: '#c4ab84' }[obs] || (pr ? (pr.k === 'snow' ? '#d0d5db' : ts ? '#717b86' : '#8f98a2') : null);
  const fogDay = fogBase ? C(fogBase).lerp(hor3, 0.25) : hor3.clone();
  if (fogBase) fogDay.multiplyScalar(lerp(1, 0.78, ovc * (obs === 'FG' ? 0.3 : 1)));
  const fogNight = C(obs || pr ? '#232528' : '#0d1422').lerp(C('#3a2e26'), (obs || pr ? 0.5 : 0.2) * (ovc * 0.6 + 0.4));
  U.uFogC.value.copy(fogNight.lerp(fogDay, dayK));
  const sunC = C('#fff4e2').lerp(C('#ffb56b'), lowSun * 0.8).multiplyScalar(dayK * 1.05);
  U.uSunC.value.copy(sunC);
  const amb = C('#8ea2bb').lerp(C('#a5abb2'), ovc).multiplyScalar(lerp(0.55, 0.72, ovc) * (0.15 + 0.85 * dayK) * (ts ? 0.62 : 1));
  amb.add(C('#141820').multiplyScalar(1 - dayK));
  U.uAmb.value.copy(amb);
  hemiL.intensity = 0.35 + 0.75 * dayL; hemiL.color.copy(U.uSkyHor.value); sunL.intensity = dayK * (1 - 0.8 * ovc) * 0.9; sunL.position.copy(U.uSun.value).multiplyScalar(100);
  /* Boden */
  terrU.uSnow.value = pr && pr.k === 'snow' ? 1 : W.recent.some(r => /SN/.test(r)) ? 0.7 : 0;
  terrU.uWet.value = pr && pr.k !== 'snow' ? 1 : 0;
  /* Niederschlag um die Kamera */
  if (pr) {
    const wd = W.wind && W.wind.dir !== null ? (W.wind.dir + 180) * DEG : 0, ws = W.wind ? W.wind.spd * KT : 0;
    const k = pr.k, fall = k === 'snow' ? 0.0011 : k === 'drizzle' ? 0.003 : k === 'hail' ? 0.012 : 0.0068;
    precU.uVel.value.set(Math.sin(wd) * ws, -fall, -Math.cos(wd) * ws);
    precU.uLen.value = k === 'snow' ? 0.045 : k === 'drizzle' ? 0.12 : 0.11;
    precU.uPA.value = (k === 'snow' ? 0.85 : k === 'drizzle' ? 0.25 : 0.42) * (0.55 + 0.3 * pr.int);
    precU.uPC.value.set(k === 'snow' ? '#ffffff' : '#c9d2dc');
    precU.uNum.value = clamp(0.25 + 0.4 * pr.int, 0.15, 1.37) * (pr.sh ? 0.8 : 1);
    precU.uTop.value = firstBase !== null ? firstBase : ELEV + 3000 * FT;
    precip.material.linewidth = 1; precip.visible = true;
  } else precip.visible = false;
  VIS.ts = ts;
  cloudFx.style.background = '#' + U.uFogC.value.clone().lerp(new T.Color('#e3e7ec'), 0.5 * dayK).getHexString();
  DEC = decide();
  dirty = true;
}
const cloudFx = $('#cloudFx');

/* ---------- Optische Dicke in JS (wie tauAB im Shader) ---------- */
function tauJs(a, b, sig) {
  if (sig === undefined) sig = U.uObsS.value;
  const L = a.distanceTo(b), lo = Math.min(a.y, b.y), hi = Math.max(a.y, b.y), top = U.uObsTop.value;
  const inL = hi - lo < 1e-4 ? (a.y < top ? L : 0) : L * clamp((Math.min(hi, top) - lo) / (hi - lo), 0, 1);
  return inL * sig + (L - inL) * U.uClrS.value;
}

/* ---------- Anflug: Bahn, Konfiguration, Entscheidung ---------- */
const ALS_PTS = LIGHTS.filter(l => l[7] === 0).map(l => V(l[0], l[1], l[2]));
// Sieht der Pilot im Punkt e (Auge) genug Lichter vor sich? (wie im Licht-Shader, dazu keine Wolke dazwischen)
function lightsSeen(e, fwd) {
  if (cloudDensity(e) > 0.45) return 0;
  const lim = VIS.sigma * VIS.rvr; let n = 0;
  for (const p of ALS_PTS) {
    const d = p.clone().sub(e), L = d.length(); if (L > 4) continue; d.divideScalar(L);
    if (d.dot(fwd) < Math.cos(22 * DEG)) continue;
    const tau = tauJs(e, p, VIS.sigma); if (tau > lim) continue;
    let blocked = false; for (let k = 1; k <= 4 && !blocked; k++) { const q = e.clone().lerp(p, k / 5); if (cloudDensity(q) > 0.6) blocked = true; }
    if (!blocked && ++n >= 6) break;
  }
  return n;
}
let DEC = null;
function pathPoint(d, h) { const [x, n] = on14(d, 0); return P3(x, n, h); }
// Entscheidung für das aktuelle Wetter und die gewählte Kategorie
function decide() {
  const W = S.W, M = CATS[S.cat], r = MET.rvrFor(W, '14'), night = VIS.night > 0.5, vis = W.cavok || W.vis === null ? 10000 : W.vis;
  let rvr = null, how = '';
  if (r) { rvr = r.pre === 'M' ? r.m - 1 : r.m; how = 'reported RVR'; }
  else if (vis < 10000 && S.cat === 1) { rvr = Math.min(vis * (night ? 2 : 1.5), 9999); how = 'CMV (visibility × ' + (night ? 2 : 1.5) + ')'; }
  const ban = rvr !== null ? rvr < M.rvr : S.cat !== 1 && vis < 1500;
  const dh = M.dh, tD = tAtAal(dh), dD = D0 - VAPP * SPEEDUP * tD, e = pathPoint(dD - 0.019, R14.e + TCH + dD * Math.tan(GP) + 0.002);
  const fwd = pathPoint(0.0, R14.e).sub(e).normalize();
  const seen = ban ? 0 : lightsSeen(e, fwd);
  const land = !ban && seen >= 3;
  return { ban, rvr, how, land, ga: !land, gaFt: ban ? 1000 : dh, seen, M };
}
// Lage des Flugzeugs zur Zeit t (Ablauf, Sekunden)
function flightAt(t) {
  const D = DEC || { ga: false }, gaT = D.ga ? tAtAal(D.gaFt) : Infinity, v = VAPP * SPEEDUP;
  if (t <= Math.min(gaT, T_THR)) { const d = D0 - v * t; return { d, h: R14.e + TCH + d * Math.tan(GP), pitch: 2.5 * DEG, gear: 1, flap: 4, ph: 'app', aal: (TCH + d * Math.tan(GP)) / FT }; }
  if (t > gaT) {
    const s = t - gaT, d0 = D0 - v * gaT, h0 = R14.e + TCH + d0 * Math.tan(GP), d = d0 - v * s;
    const climb = 0.0105 * SPEEDUP, ramp = s < 1 ? 0 : s < 3 ? (s - 1) * (s - 1) / 4 : s - 2;
    const h = h0 - 0.008 * smooth(s, 0, 1.2) * (1 - smooth(s, 1.2, 3)) + climb * ramp;
    return { d, h, pitch: lerp(2.5, 15, smooth(s, 0, 2.5)) * DEG, gear: 1 - smooth(s, 2, 5), flap: s > 2 ? 3 : 4, ph: 'ga', aal: (h - R14.e) / FT };
  }
  // Schwelle überflogen: Ausschweben, Aufsetzen 300 m hinter der Schwelle, Ausrollen
  const s = t - T_THR, tTD = 0.3 / v;
  if (s <= tTD) { const u = s / tTD, d = -0.3 * u, hA = TCH * (1 - u) * (1 - 0.35 * u); return { d, h: R14.e + hA, pitch: lerp(2.5, 5, u) * DEG, gear: 1, flap: 4, ph: 'flare', aal: hA / FT }; }
  const r = s - tTD, dec = 0.0015 * SPEEDUP * SPEEDUP, vv = Math.max(0.006 * SPEEDUP, v - dec * r), dist = (v * v - vv * vv) / (2 * dec) + vv * Math.max(0, r - (v - vv) / dec);
  return { d: -0.3 - dist, h: R14.e, pitch: lerp(5, 0, smooth(r, 0, 2)) * DEG, gear: 1, flap: 4, ph: 'roll', aal: 0 };
}
function placeAircraft(t) {
  const f = flightAt(t), [x, n] = on14(f.d, 0), g = terrKm(x, n);
  ownM.position.set(x, Math.max(f.h, f.ph === 'roll' || f.ph === 'flare' ? g : f.h) + GEAR_Y, -n);
  ownM.rotation.y = Math.PI / 2 - R14.qfu * DEG; ownM.rotation.z = f.pitch; ownM.rotation.x = 0;
  setCfg(f.gear, f.flap);
  return f;
}
