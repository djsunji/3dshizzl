// Zeichen im Bild: Flugweg, Luftströmung, Trennlinie hinter dem Gipfel, Sichtlinie zum Aufsetzpunkt, Weg des Heckrotors, Umriss und Masse der Lichtung, Beschriftungen.
const K = { blau: '#1d6fe0', ok: '#17a35a', red: '#d3214a', amb: '#ee7d11', auf: '#1f9bff', ab: '#ff4a2e', neu: '#ffffff' };
const aussen = () => S.view !== 'pilot';
/* Flugweg: der ganze Flug vom Startpunkt an, dahinter der geflogene Teil kräftig */
const WEG = tubes(2.6), HSPUR = tubes(3.4), MITTE = tubes(3); for (const m of [WEG, HSPUR, MITTE]) { m.renderOrder = 4; scene.add(m); } let wegKey = '';
const heckP = (R, i) => { const H = R.H, c = Math.cos(R.psi[i]), q = Math.sin(R.psi[i]); return [R.s[i] + H.tr[0] * c, R.l[i] + H.tr[0] * q, R.h[i] + H.tr[1]]; };
function wegSync() {
  const an = !S.hand && S.kind !== 'park' && aussen(), tu = S.kind === 'turn'; WEG.visible = an && S.path && !S.ask && !tu; HSPUR.visible = MITTE.visible = an && tu && !S.ask; const k = S.hand ? 'hand' : FL_KEY + JSON.stringify(S.from); if (!an || k === wegKey) return; wegKey = k; const R = FL, i0 = Math.round(t0Of() / R.dt), P = []; let v = null; for (let i = i0; i < R.n; i += 4) { const p = toW(R.s[i], R.l[i], R.h[i] + 1.2); if (!v || p.distanceTo(v) > (['fin', 'orbit', 'trans', 'edge'].includes(R.PH[i]) ? 0.7 : 2.4)) { P.push(p); v = p; } } tubeGeo(P.length > 1 ? [{ p: P, c: K.blau, a: 0.85 }] : [], WEG.geometry);
  if (tu) { const A = [], M = []; for (let i = i0; i < R.n; i += 5) { const q = heckP(R, i); A.push(toW(q[0], q[1], q[2])); M.push(toW(R.s[i], R.l[i], R.h[i] + 0.4)); } tubeGeo([{ p: A, c: R.end === 'tail' ? K.red : K.ok, a: 0.95 }], HSPUR.geometry); tubeGeo(M.length > 1 && M[0].distanceTo(M[M.length - 1]) + M[0].distanceTo(M[M.length >> 1]) > 1 ? [{ p: M, c: K.blau, a: 0.9 }] : [], MITTE.geometry); }
}
/* Luftströmung: Linien im Windfeld, Farbe nach dem Auf- und Abwind */
const FLOW = flowTubes(3.4, 1), FLOWB = { key: '' }; FLOW.renderOrder = 5; FLOW.material.uniforms.uB.value = 0.4; scene.add(FLOW);
const windC = w => { const c = new T.Color(K.neu); return w > 0 ? c.lerp(new T.Color(K.auf), clamp(w / 1.4, 0, 1)) : c.lerp(new T.Color(K.ab), clamp(-w / 1.6, 0, 1)); };
function flowStep() {
  FLOW.visible = S.wind && S.ws > 0; const o = FL.o, site = siteOf(), k = [site, o.ws, o.H, o.wd].join(); if (!FLOW.visible || k === FLOWB.key) return; FLOWB.key = k; const L = [], a = (o.wd || 0) * D2, clr = site === 'clr', ws = o.ws * KTM, dx = clr ? 3 : 5, U = clr ? 175 : 210, N = Math.round((clr ? 270 : 420) / dx);
  const O = clr ? [-12, 0, 12] : [-26, 0, 26], HH = clr ? [1.03, 1.15, 1.35, 1.65, 2, 2.4].map(x => x * o.H) : [-70, -45, -22, -5, 8, 22, 40];
  for (const q of O) for (const h0 of HH) {
    // Start auf der Windseite; x = Weg gegen den Wind, q = quer
    let x = U, h = h0, seg = [], c0 = null; const P = [], pt = () => [x * Math.cos(a) - q * Math.sin(a), x * Math.sin(a) + q * Math.cos(a)]; { const [s, l] = pt(); if (!clr) h = Math.max(h, FL.gr(s, l) + 2.5); }
    for (let i = 0; i <= N; i++) { const [s, l] = pt(), g = FL.gr(s, l), W = windAt(site, s, l, h, o); if (h < g + 1.4) h = g + 1.4; P.push({ p: toW(s, l, h), w: W.w }); const k1 = Math.max(0.16, W.k); h += clamp(W.w / (ws * k1), -0.8, 0.95) * dx; if (!clr && x > 10) { const g2 = FL.gr(...((x) => [x * Math.cos(a) - q * Math.sin(a), x * Math.sin(a) + q * Math.cos(a)])(x - dx)); if (h < g2 + 2.5) h = g2 + 2.5; } x -= dx; }
    // Teilstücke gleicher Farbe
    const step = 6; for (let i = 0; i + 1 < P.length; i += step) { const z = P.slice(i, i + step + 1); if (z.length < 2) break; let w = 0; for (const e of z) w += e.w / z.length; L.push({ p: z.map(e => e.p), c: windC(w), a: 0.95, dash: z.length * dx / 22 }); }
  }
  // Lichtpunkte laufen über die Teilstücke hinweg weiter: Phase als Weg
  tubeGeo(L, FLOW.geometry); FLOW.material.uniforms.uSp.value = 0.18 * o.ws * KTM / 2;
}
/* Trennlinie zwischen Auf- und Abwind */
const DEMA = tubes(3.2); DEMA.renderOrder = 6; scene.add(DEMA); const DEMP = V(0, 0, 0); let demKey = '';
function demStep() { DEMA.visible = S.wind && !inClr() && S.ws > 0 && aussen(); if (!DEMA.visible) return; const o = FL.o, k = siteOf() + o.ws + '/' + o.wd; if (k === demKey) return; demKey = k; const a = (o.wd || 0) * D2, t = Math.tan(FL.dem * D2), P = []; for (let i = 0; i <= 20; i++) { const x = 6 + i * 9; P.push(toW(-x * Math.cos(a), -x * Math.sin(a), 1 - x * t)); } DEMP.copy(P[6]); tubeGeo([{ p: P, c: '#ffd21f', dash: 16 }], DEMA.geometry); }
/* Sichtlinie vom Auge zum Aufsetzpunkt, Rotorkreis über den Bäumen */
const SICHT = tubes(2.2); SICHT.renderOrder = 6; scene.add(SICHT); const sichtOk = () => seesSpot(HE(), S.H, S.h.s, S.h.h);
function sichtStep() { SICHT.visible = S.sight && inClr() && aussen() && S.h.s < -4 && S.kind !== 'recce'; if (!SICHT.visible) return; const e = bodyPt(HE().eye), ok = sichtOk(), z = toW(0, 0, 0.2); tubeGeo([{ p: [e, z], c: ok ? K.ok : K.red, dash: Math.max(4, e.distanceTo(z) / 4) }], SICHT.geometry); }
/* Abstand Rotor – Bäume: Kreis der Blattspitzen */
const KREIS = tubes(2.4); KREIS.renderOrder = 5; scene.add(KREIS); let kreisC = '';
function kreisStep() {
  KREIS.visible = inClr() && aussen() && !S.ask && (S.hand || ['turn'].includes(S.kind) || ['land', 'dep'].includes(S.kind) && Math.min(S.h.ga, S.h.gt) < 8 && S.h.ph !== 'ground'); if (!KREIS.visible) return; const g = Math.min(S.h.ga, S.h.gt), c = g < 1.5 ? K.red : g < 3 ? K.amb : K.ok, k = S.heli + c; if (k !== kreisC) { kreisC = k; const P = [], r = HE().R; for (let i = 0; i < 72; i++) P.push(V(Math.cos(i / 72 * TAU) * r, 0, Math.sin(i / 72 * TAU) * r)); tubeGeo([{ p: P, c, closed: true }], KREIS.geometry); } bodyPt([0, HE().hub, 0], KREIS.position); KREIS.quaternion.copy(HELIS[S.heli].kipp.quaternion);
}
/* Die fünf S: Umriss, Länge und Breite der Lichtung */
const FUENF = tubes(3); FUENF.renderOrder = 5; ORT.clr.add(FUENF); { const P = [], at = (s, l, h) => V(l, hAt(l, -s) + (h || 0.6), -s); for (let i = 0; i < 120; i++) { const w = i / 120 * TAU, c = 20; let r = 0; while (clrD(c + Math.cos(w) * r, Math.sin(w) * r) < 0 && r < 140) r += 0.5; P.push(at(c + Math.cos(w) * r, Math.sin(w) * r, 0.9)); } tubeGeo([{ p: P, c: '#ffffff', closed: true }, { p: seg(at(-43, 0), at(83, 0), 20), c: '#ffd21f', dash: 40 }, { p: seg(at(44, -26), at(44, 26), 10), c: '#ffd21f', dash: 18 }], FUENF.geometry); }
function zeichenStep(t) { wegSync(); flowStep(); demStep(); sichtStep(); kreisStep(); FLOW.material.uniforms.uT.value = t; FUENF.visible = S.five && aussen(); }
/* ---------- Beschriftungen ---------- */
const nah = (p, d) => camera.position.distanceTo(p) < d, wo = (s, l, h) => () => toW(s, l, h + FL.gr(s, l));
label('Touchdown point', '', '#d6246e', () => ZIEL.position.clone(), () => ZIEL.visible && !S.five && !['recce'].includes(S.kind) && !['hov', 'touch', 'ground', 'down'].includes(S.h.ph) && S.kind !== 'park', 2);
label('Size', '130 m long, 56 m wide', '#ffd21f', wo(60, 0, 0.6), () => FUENF.visible, 1); label('Shape', 'long side into the wind', '#8796ab', wo(-14, 24, 1), () => FUENF.visible, 2); const SUR = label('Surrounds', '', '#17a35a', () => toW(-52, 6, S.H), () => FUENF.visible, 1); label('Slope', 'level in the middle', '#8796ab', wo(4, -3, 0.6), () => FUENF.visible, 2); label('Surface', 'long grass, a dead trunk', '#c08a4a', () => toW(DEAD.s, DEAD.l, DEAD.h), () => FUENF.visible, 1);
label('Dead tree', '4.6 m high', '#c08a4a', () => toW(DEAD.s, DEAD.l, DEAD.h), () => inClr() && aussen() && S.kind === 'turn', 3); const mast = i => () => V(MAST[i][0], MAST[i][1] + 11.8, MAST[i][2]); label('Pole', '', '#7a5535', mast(8), () => S.wires || S.cam === 'wires', 1); label('Pole', '', '#7a5535', mast(7), () => S.wires || S.cam === 'wires', 1); label('Power line', '', K.red, () => { const a = MAST[7], b = MAST[8]; return V((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 9.6, a[2]); }, () => S.wires || S.kind === 'recce' && S.cam !== 'wires' && inClr() && aussen(), 1);
const HL_ = label('R44', '', K.blau, () => HP0.clone().add(V(0, 5, 0)), () => S.kind === 'recce' && aussen(), 2), SL = label('Line of sight', '', K.ok, () => bodyPt(HE().eye).lerp(toW(0, 0, 0), 0.4), () => SICHT.visible, 1), GP = label('Rotor', '', K.ok, () => bodyPt([HE().R * 0.7, HE().hub, HE().R * 0.7]), () => KREIS.visible && S.kind !== 'turn', 1), GT = label('Tail rotor', '', K.ok, () => bodyPt([HE().tr[0], HE().tr[1] + 0.8, 0]), () => KREIS.visible && S.kind === 'turn', 1);
label('Demarcation line', 'above: updraught, below: downdraught', '#ffd21f', () => DEMP.clone(), () => DEMA.visible, 1); label('Updraught', '', K.auf, () => toW(...(a => [Math.cos(a) * 27, Math.sin(a) * 27])((FL.o.wd || 0) * D2), -6), () => S.wind && !inClr() && aussen(), 2); label('Downdraught', '', K.ab, () => inClr() ? toW(CLR.b - 1.4 * S.H, 10, 0.9 * S.H) : toW(...(a => [-Math.cos(a) * 58, -Math.sin(a) * 58])((FL.o.wd || 0) * D2), -44), () => S.wind && S.ws > 4 && aussen(), 2);
label('Obstacle', '', '#17a35a', () => toW(CLR.a - 5, 4, S.H), () => inClr() && S.kind === 'land' && S.view === 'side' && S.h.s < -20, 4);
const mR = x => x < 0.1 ? 'contact' : (x > 9.9 ? Math.round(x) : x.toFixed(1)) + ' m';
function schildStep() { setLabel(HL_, HE().n, ''); if (FUENF.visible) setLabel(SUR, 'Surrounds', `trees ${S.H} m, power line`); if (SICHT.visible) { const ok = sichtOk(); setLabel(SL, ok ? 'Spot in sight' : 'Spot hidden', ''); SL.d.style.setProperty('--c', ok ? K.ok : K.red); } if (KREIS.visible) { const c = kreisC.slice(S.heli.length); setLabel(GP, 'Rotor', S.h.ga > 30 ? '' : mR(S.h.ga) + ' to the trees'); setLabel(GT, 'Tail', mR(Math.max(0, S.h.gt)) + ' free'); GP.d.style.setProperty('--c', c); GT.d.style.setProperty('--c', c); } }
