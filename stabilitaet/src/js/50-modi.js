// Eigenformen: die E195-E2 fliegt frei (Simulation aus 05-rechnen.js) mit Spur des Schwerpunkts, Spuren der Flügelspitzen,
// der Bahn des getrimmten Flugs als gestrichelter Linie und Zeitmarken auf der Spur.
// Die Spur ist ein Bild in einem Rahmen, der mit der getrimmten Geschwindigkeit mitfliegt: entlang der Bahn verkürzt (sV),
// Abweichungen nach vorn und zur Seite (sD) und in der Höhe (sH) im angegebenen Massstab. Das Flugzeug selbst ist 1 : 1.
const DISP = {
  phugoid: { sV: 0.0052, sD: 0.1, sH: 0.1, tick: 30, tips: false },
  short: { sV: 0.06, sD: 1, sH: 1, tick: 2, tips: false },
  roll: { sV: 0.05, sD: 0.05, sH: 0.05, tick: 2, tips: true },
  spiral: { sV: 0.02, sD: 0.02, sH: 0.1, tick: 20, tips: true },
  dutch: { sV: 0.03, sD: 1, sH: 1, tick: 5, tips: true },
};
let SIM = null, MD = null;
function modesRebuild() { const c = cfgNow(); SIM = simulate(c, S.run); MD = modes(c); }
const XS = new Float64Array(NX);
// Stelle der Spur für einen Zustand X zur Zeit te, gesehen zur Zeit t
function dispPos(X, te, t, out) {
  const d = DISP[S.run], Vt = SIM.D.V;
  return (out || V(0, 0, 0)).set(d.sD * X[IX.x] - d.sV * Vt * (t - te), d.sH * X[IX.h], d.sD * X[IX.y]);
}
const trail = tubes(4.5), tipR = tubes(3), tipL = tubes(3), refLine = tubes(2.2);
const MODEG = group(scene); MODEG.add(trail, tipR, tipL, refLine);
const tickDots = dots(40, 9); MODEG.add(tickDots);
const TICKLB = [...Array(4)].map(() => label('', '', C.grey, () => V(0, 0, 0), () => false, 6));
const lblRef = label('Trimmed flight path', 'no disturbance', C.grey, () => V(0, 0, 0), () => false, 7);
const trailCol = () => TH === THEME.dark ? '#b49cff' : C.violet, _tc = new T.Color();
const _p1 = V(0, 0, 0), _tip = V(0, 0, 0), _eul = new T.Euler(0, 0, 0, 'YZX');
const N_TR = 360;
function modesPlace() {
  if (!SIM) return;
  const tEnd = SIM.t[SIM.t.length - 1], t = Math.min(S.t, tEnd), d = DISP[S.run], R = RUNS[S.run];
  sample(SIM, t, XS);
  const p = dispPos(XS, t, t, _p1);
  AC_G.position.copy(p); setAttitude(AC_G, XS[IX.th], XS[IX.ph], XS[IX.ps]); AC_G.updateMatrixWorld(true);
  // Ruder sichtbar: Seitenruder des Yaw dampers bzw. der Vorführung, Querruder
  const k = R.ctl ? R.ctl(t) : {}, rhp = XS[IX.r] - XS[IX.wo];
  S.ail = (k.da || 0) / DEG * 4;
  setRudders(-(k.de || 0) / DEG, ((k.dr || 0) + (S.yd ? SIM.D.YD_K * rhp : 0)) / DEG * 3);
  // Spuren
  const t0 = Math.max(0, t - R.keep), n = Math.max(2, Math.round(N_TR * (t - t0) / R.keep) + 1);
  const P = [], TR = [], TL = [], X = new Float64Array(NX), tipLocR = tipPos(1, V(0, 0, 0)), tipLocL = tipPos(-1, V(0, 0, 0));
  for (let i = 0; i < n; i++) {
    const te = t0 + (t - t0) * i / (n - 1); sample(SIM, te, X);
    const q = dispPos(X, te, t); P.push(q);
    if (d.tips) {
      _eul.set(X[IX.ph], -X[IX.ps], X[IX.th], 'YZX');
      TR.push(_tip.copy(tipLocR).applyEuler(_eul).add(q).clone()); TL.push(_tip.copy(tipLocL).applyEuler(_eul).add(q).clone());
    }
  }
  const dark = TH === THEME.dark;
  tubeGeo([{ p: P, c: trailCol(), a: 0.15, a1: 0.95 }], trail.geometry);
  tubeGeo(d.tips ? [{ p: TR, c: '#16a34a', a: 0.08, a1: 0.85 }] : [], tipR.geometry);
  tubeGeo(d.tips ? [{ p: TL, c: '#e0364b', a: 0.08, a1: 0.85 }] : [], tipL.geometry);
  tipR.visible = tipL.visible = d.tips;
  // Bahn ohne Störung: gerade, waagrecht, in der Höhe null
  const back = d.sV * SIM.D.V * R.keep + 30;
  tubeGeo([{ p: seg(V(-back, 0, 0), V(80, 0, 0), 2), c: dark ? '#9fb3cf' : '#5a6b80', a: 0.7, dash: Math.round((back + 80) / 6) }], refLine.geometry);
  lblRef.get = () => V(Math.min(60, p.x + 55), 0, 0); lblRef.show = () => S.mode === 'modes';
  // Zeitmarken auf der Spur: alle d.tick Sekunden zurück
  _tc.set(trailCol());
  const tp = tickDots.geometry.attributes.position, tc = tickDots.geometry.attributes.color; let m = 0; const ticks = [];
  for (let s = d.tick; s <= t - t0 + 1e-6 && m < 40; s += d.tick, m++) { sample(SIM, t - s, X); const q = dispPos(X, t - s, t); tp.setXYZ(m, q.x, q.y, q.z); tc.setXYZ(m, _tc.r, _tc.g, _tc.b); ticks.push([s, q]); }
  for (; m < 40; m++) tp.setXYZ(m, 0, -1e5, 0);
  tp.needsUpdate = true; tc.needsUpdate = true;
  const every = Math.max(1, Math.ceil(ticks.length / 4));
  TICKLB.forEach((o, i) => { const tk = ticks[i * every]; if (tk) { const q = tk[1].clone(); setLabel(o, '−' + Math.round(tk[0]) + ' s', ''); o.get = () => q; o.show = () => S.mode === 'modes'; } else o.show = () => false; });
}
// Text der Legende unten links: Massstab der Spur
function trailLegend() {
  const d = DISP[S.run], R = RUNS[S.run], sh = Math.round(1 / d.sV), sd = Math.round(1 / d.sD), hh = Math.round(1 / d.sH);
  const same = d.sV === d.sD && d.sD === d.sH;
  return `<i style="--c:${trailCol()}"></i><b>Trail</b>, last ${R.keep} s` + (d.tips ? `<br><i style="--c:#16a34a"></i>Right wingtip <i style="--c:#e0364b"></i>Left wingtip` : '') +
    `<span>${same ? 'Path 1 : ' + sh : 'Along the path 1 : ' + sh + (sd === hh ? ', deviations 1 : ' + sd : ', sideways 1 : ' + sd + ', height 1 : ' + hh)}; aircraft full size</span>`;
}
