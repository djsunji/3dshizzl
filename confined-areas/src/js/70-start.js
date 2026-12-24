// Start: Flug abspielen, Ansagen, Kameras, Werte oben rechts, Menü «Fly», von Hand fliegen, hell/dunkel, Grösse, Bildschleife.
/* ---------- Ablauf und Ansagen ---------- */
let EV = [], evI = 0, callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 4200); }
const REACT = {
  recce: { forest: ['Forest clearing', '500 ft orbit'], summit: ['Mountain top', '500 ft orbit'] },
  land: { single: ['Single angle', 'One steady line'], double: ['Double angle', 'Shallow, then steep'], vert: ['Vertical', 'Hover, then down'], dummy: ['Dummy approach', 'Go around on purpose'], flat: ['Too shallow', 'Tail into the trees'], sink: ['Too fast down', 'Vortex ring'] },
  turn: { tail: ['About the tail', 'Tail stays in place'], mast: ['About the mast', 'Tail swings out'], box: ['Sideways box', 'Slide, then turn'] },
  dep: { tower: ['Towering', 'Straight up first'], early: ['Forward too early', 'Below the tree tops'], run: ['With a run', 'Low power reserve'] },
  pin: { steep: ['Steep, into wind', 'Above the line'], offset: ['45° offset', 'Escape is open'], low: ['Too low, turn away', 'Escape in time'], press: ['Too low, press on', 'No escape'] },
  pdep: { level: ['Speed first', 'Level over the edge'], climb: ['Vertical climb', 'Uses much power'], dive: ['Down the hill', 'Loses the height'] },
  ridge: { along: ['Along the ridge', '45° to the wind'], lee: ['From the lee', 'Through sinking air'] },
};
const seesT = () => { const R = FL; for (let i = 0; i < R.n; i++) if (R.s[i] < CLR.a - 2 && seesSpot(R.H, S.H, R.s[i], R.h[i])) return R.T[i]; };
// Ansagen aus dem Ablauf des Flugs: [Zeit, Farbe, Satz, Zusatz]
function mkEvents() {
  const R = FL, k = S.kind, r = S.react, E = R.ev, L = [], add = (t, ...m) => { if (t !== undefined && t !== null) L.push([t, ...m]); }, crash = { tree: ['Contact with the trees', R.hit === 'tail' ? 'The tail hangs lowest' : 'The rotor touches the crowns'], tail: ['Tail rotor strike', 'The pilot cannot see it'], hard: ['Hard landing', 'Vortex ring: more power does not help'], slope: ['Touched the slope', 'Short of the summit'] }[R.end];
  if (k === 'recce') { add(0.5, 'blue', 'High recce', 'About 500 ft above the ground, 60 kt'); add(22, 'blue', 'Look at the whole area', 'Wind, wires, way out'); }
  if (k === 'land') {
    if (r === 'flat') add(0.5, 'amber', 'Only 11°', 'The spot stays hidden'); else if (r === 'sink') { add(1, 'amber', 'Hover high above the clearing', ''); add(E.drop, 'red', 'Straight down, too fast', 'No airspeed, power on'); } else if (r === 'vert') { add(1, 'blue', 'Level over the trees', ''); add(E.hogh, 'amber', 'Hover out of ground effect', 'Highest power of the approach'); add(E.down, 'blue', 'Down slowly', 'Below 300 ft/min'); }
    else { add(seesT(), 'green', 'Spot in sight', r === 'double' ? 'Then steepen at the tree tops' : 'Start down on one line'); add(E.around, R.weak ? 'red' : 'blue', R.weak ? 'Not enough power' : 'Go around', R.weak ? 'Climb out while the speed is there' : 'Planned: wind, power and exit are known now'); }
    add(E.hov, 'blue', 'Low hover', 'Check the ground'); add(E.ground, 'green', 'On the ground', 'Keep the rotor light until the skids sit firmly');
  }
  if (k === 'turn') { add(E.swing, r === 'mast' ? 'amber' : 'blue', { mast: 'Turn about the mast', tail: 'Turn about the tail', box: 'Slide to the pilot’s side' }[r], { mast: 'The tail swings out ' + Math.abs(R.H.tr[0]).toFixed(1) + ' m', tail: 'The nose moves, the tail stays', box: 'Into the area the pilot can see' }[r]); if (r === 'box') add(E.swing + 15, 'blue', 'Now turn', 'The tail comes into the checked area'); if (r !== 'mast') add(R.tEnd - 2.5, 'green', 'Tail clear all the way', ''); }
  if (k === 'dep') { add(0.4, 'blue', 'Hover, check the power', ''); add(E.up, 'blue', 'Straight up', 'Full available power'); add(E.back, 'red', 'The climb stops', 'Below the tree tops: go back down'); add(E.trans, 'green', 'Clear of the trees', 'Now forward, still climbing'); if (r === 'early') add(E.dash, 'amber', 'Nose down below the tree tops', 'Lift tilts forward, the climb is lost'); if (r === 'run') { add(E.dash, 'blue', 'Accelerate in ground effect', 'From the downwind end'); add(E.etl, 'green', 'Translational lift', 'More lift for the same power'); } if (R.weak) add(E.ground, 'amber', 'Back on the ground', 'Less fuel, less load or another way out'); }
  if (k === 'pin' || k === 'ridge') { add(1, r === 'low' || r === 'press' || r === 'lee' ? 'amber' : 'blue', r === 'low' || r === 'press' || r === 'lee' ? 'Shallow, below the line' : r === 'steep' ? 'Steep, into the wind' : '45° to the wind', r === 'low' || r === 'press' || r === 'lee' ? 'The path leads through sinking air' : r === 'steep' ? 'Above the demarcation line' : 'One side stays open'); let i = 0; while (i < R.n && !(R.wa[i] < -1.2 && (R.P[i] > 0.97 * R.pa))) i++; if (i < R.n && r !== 'steep') add(R.T[i], 'red', 'Full power, still sinking', 'Downdraught'); add(E.escape, 'blue', 'Turn away, downhill', 'Speed first, climb later'); add(E.hov, 'blue', 'Hover at the summit', ''); add(E.ground, 'green', 'On the ground', 'Stay light on the skids, check the footing'); }
  if (k === 'pdep') { add(0.4, 'blue', 'Hover, check the power', ''); add(E.edge, r === 'dive' ? 'amber' : 'blue', r === 'dive' ? 'Nose down the hill' : 'Level over the edge', r === 'dive' ? 'Height is gone' : 'Speed over height'); add(E.vup, 'amber', 'Vertical climb', 'Long time without speed'); add(E.trans, 'blue', 'Forward', ''); let i = 0; while (i < R.n && R.as[i] < 55 * KTM) i++; if (i < R.n) add(R.T[i], 'green', '55 kt', r === 'dive' ? 'But ' + z10(-R.h[i] / FTM) + ' ft below the summit' : 'Now climb'); }
  if (crash) add(R.tEnd, 'red', ...crash); return L;
}
flHooks.push(() => { EV = mkEvents().filter(e => isFinite(e[0])).sort((a, b) => a[0] - b[0]); setEv(); });
const setEv = () => { evI = EV.findIndex(e => e[0] >= S.t - 0.01); if (evI < 0) evI = EV.length; };
function heliUpdate() { if (S.hand) return; curFlight(); S.t = clamp(S.t, 0, flEnd()); S.h = stateAt(FL, S.t); }
function startAt(t) { curFlight(); S.t = clamp(t, 0, flEnd()); S.hold = 0; callT = 0; setEv(); heliUpdate(); }
// Zeitpunkt: Zahl, ['@hov', −3] (Beginn eines Abschnitts), ['s', −120] (Ort auf der Bahn) oder ['End', −8]
function tOf(f) { if (typeof f === 'number') return f; if (f[0] === 's') { let i = 0; while (i < FL.n - 1 && FL.s[i] < f[1]) i++; return FL.T[i]; } const p = f[0][0] === '@' ? FL.ev[f[0].slice(1)] : FL['t' + f[0]]; return Math.max(0, (p === null || p === undefined ? 0 : p) + f[1]); }
const t0Of = () => { curFlight(); return tOf(S.from); };
function advance(dt) {
  if (S.hand) { handStep(dt); return; } if (S.kind === 'park') { S.t = (S.t + dt) % flEnd(); heliUpdate(); return; }
  if (S.t >= flEnd() - 0.01) { S.hold = (S.hold || 0) + dt; if (S.hold > 3 && !S.ask) startAt(t0Of()); return; }
  S.hold = 0; S.t = Math.min(flEnd(), S.t + dt * S.rate); heliUpdate(); while (evI < EV.length && EV[evI][0] <= S.t) { const e = EV[evI++]; if (!(S.ask && e[1] !== 'red' && e[1] !== 'amber')) say(e[1], e[2], e[3]); }
  if (S.ask && S.t >= S.ask.t) askNow();
}

/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'All'], ['side', 'Side', 'Side'], ['back', 'Behind', 'Behind'], ['top', 'Top', 'Top'], ['ground', 'Ground', 'Ground'], ['pilot', 'Pilot', 'Pilot']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
const phone = () => matchMedia('(max-width:820px)').matches, inCab = v => v === 'pilot' || v === 'ground', FOV = 38, tanF = Math.tan(FOV * DEG / 2);
function frame(c, z) {
  const hud = $('#hud'), hw = hud && !S.hand && getComputedStyle(hud).display !== 'none' ? hud.offsetWidth * (phone() ? 0.5 : z || 0.45) : 0; if (!hw) return c;
  const D = c.p.distanceTo(c.t), k = D * PX.k, rt = c.t.clone().sub(c.p).normalize().cross(V(0, 1, 0)); if (rt.lengthSq() < 0.001) return c; rt.normalize().multiplyScalar(hw / 2 * k); return { t: c.t.clone().add(rt), p: c.p.clone().add(rt) };
}
// Richtung im Bild: Winkel von vorn nach rechts, Höhenwinkel; hd = Richtung vorn
function richt(az, el, hd) { const a = ((hd === undefined ? SITE[siteOf()].hdg : hd) + az) * DEG, c = Math.cos(el * DEG); return V(Math.sin(a) * c, Math.sin(el * DEG), -Math.cos(a) * c); }
// Ausschnitt in der Seitenansicht: von s0 bis s1, von h0 bis h1
function feld() {
  const h = S.h, k = S.hand ? 'land' : S.kind, z = S.h.h, berg = !inClr(), top = berg ? 9 : Math.max(z + 7, S.H + 3); if (S.view === 'side' && S.zoom < 1) return [h.s - 15, h.s + 15, Math.max(z - 4, -1), z + 8];
  if (k === 'park') return [-22, 24, -1, S.H + 2]; if (k === 'turn') return [2, 38, -1, 13]; if (k === 'recce') return [h.s - 40, h.s + 40, z - 20, z + 20];
  if (k === 'dep') { const f = sstep(30, 80, h.s); return [lerp(-42, h.s - 45, f), lerp(S.react === 'early' ? 92 : S.react === 'run' ? 44 : 22, h.s + 32, f), lerp(-1, Math.max(-1, z - 34), f), Math.max(top, z + 8)]; }
  if (k === 'pdep') { const f = sstep(5, 60, h.s); return [lerp(-22, h.s - 60, f), lerp(34, h.s + 26, f), lerp(-10, Math.min(z - 12, -6), f), Math.max(z + 9, 9)]; }
  if (berg && h.ph === 'escape') return [h.s - 40, 14, Math.min(z, 0) - 14, Math.max(z + 12, 10)];
  if (berg) return [Math.min(h.s - 15, -30), Math.max(h.s + 14, S.wind ? 34 : 18), Math.min(-9, z - 14), Math.max(z + 9, 9)]; return [Math.min(h.s - 14, phone() && !S.wind ? -44 : -62), Math.max(h.s + 14, phone() ? Math.min(24, h.s + Math.max(60, z * 2.4)) : S.wind ? 92 : 24), -1, top];
}
function camPose(id) {
  const h = S.h, as = Math.max(0.5, camera.aspect), H = HE(), [a, b, u, o] = feld(), W2 = (b - a) / 2, H2 = (o - u) / 2, hud = $('#hud'), brei = as > 1.2 && !S.hand && !phone() && getComputedStyle(hud).display !== 'none' ? 0.68 : 0.92, zo = Math.max(1, S.zoom), D = Math.max(W2 / (tanF * as * brei), H2 / tanF / 0.86) * zo, site = siteOf(), mid = toW((a + b) / 2, S.kind === 'turn' && !S.hand ? 4 : inClr() ? 0 : h.l * 0.6, (u + o) / 2), c = HP0.clone().add(V(0, 1.7, 0)); if (id === 'side' && inClr() && S.kind !== 'recce') { const e = toW(0, 0, u + D * tanF * (phone() ? 0.7 : 0.62)).y; if (e > mid.y) mid.y = e; }
  if (S.five && (id === 'over' || id === 'top')) { const m = toW(22, 0, 0), k = 84 / tanF / Math.min(1, as * 0.92); return frame({ t: m, p: m.clone().addScaledVector(id === 'top' ? richt(180, 86) : richt(-152, 40), id === 'top' ? k : k * 0.86) }); }
  if (S.cam === 'wires' && id === 'over') { const m = toW(LEIT, -14, 5); return frame({ t: m, p: m.clone().addScaledVector(richt(-97, 24), 120 / Math.min(1.1, as)) }); }
  if (S.kind === 'recce') {
    const m = toW(inClr() ? 20 : 0, 0, 0), aus = c.clone().sub(m).setY(0).normalize(), fl = vorn();
    if (id === 'pilot') return { p: bodyPt(H.eye), t: m, q: true }; if (id === 'top') return frame({ t: m, p: m.clone().add(V(0, 330 / tanF / Math.min(1, as) * zo, 8)) }); if (id === 'side') return frame({ t: c, p: c.clone().addScaledVector(aus, 34).addScaledVector(fl, 6).add(V(0, 9, 0)) });
    if (id === 'back') return frame({ t: c.clone().addScaledVector(fl, 40).addScaledVector(aus, -22).add(V(0, -16, 0)), p: c.clone().addScaledVector(fl, -34).addScaledVector(aus, 8).add(V(0, 11, 0)) }); if (id === 'ground') { const p = toW(inClr() ? 6 : 2, inClr() ? 4 : 3, 0); p.y = hAt(p.x, p.z) + 1.7; return { p, t: c }; }
    if (phone()) return { t: c.clone().lerp(m, 0.24).add(V(0, 10, 0)), p: c.clone().addScaledVector(aus, 62 * zo).addScaledVector(fl, -27 * zo).add(V(0, 38 * zo, 0)) };
    return frame({ t: c.clone().lerp(m, 0.42), p: c.clone().addScaledVector(aus, 78 * zo).addScaledVector(fl, -34 * zo).add(V(0, 46 * zo, 0)) });
  }
  if (id === 'pilot') { const e = H.eye, sp = toW(0, 0, 0.5), p = bodyPt(e), f = vorn(), v = sp.clone().sub(p), weit = v.dot(f), hin = ['land', 'pin', 'ridge'].includes(S.kind) || S.hand, dn = clamp(Math.atan2(-v.y, Math.max(1, weit)) / DEG, 0, 60), tief = hin && weit > 1 ? clamp(dn * 0.75 + 4, 9, 27) : S.kind === 'turn' ? 14 : 11; return { p, t: bodyPt([e[0] + 20, e[1] - 20 * Math.tan(tief * DEG), e[2] + (hin ? -1 : -0.6)]), q: true }; }
  if (id === 'ground') { const g = inClr() ? S.kind === 'dep' ? [-6, 20] : S.kind === 'turn' ? [36, 17] : [14, 17] : [7, -5], q = toW(g[0], g[1], 0); q.y = hAt(q.x, q.z) + 1.75; const w = S.kind === 'pdep' && h.s > 6; if (w) { const p = toW(-6, 3, 0); p.y = hAt(p.x, p.z) + 1.75; const t = c.clone(); t.y = Math.max(t.y, p.y - 0.2 * Math.hypot(c.x - p.x, c.z - p.z)); return { p, t }; } return { p: q, t: c }; }
  if (id === 'back' && S.hand) { const f = vorn(), k = 36 * zo, p = c.clone().addScaledVector(f, -k).add(V(0, k * 0.3, 0)), z = toW(0, 0, 0), w = Math.atan2(p.y - z.y, Math.max(12, Math.hypot(z.x - p.x, z.z - p.z))), e = Math.atan(0.3), n = clamp((w + e) / 2, e - 0.05, e + 0.24); return frame({ t: p.clone().addScaledVector(f, 50 * Math.cos(n)).add(V(0, -50 * Math.sin(n), 0)), p }); }
  if (id === 'back') { const f = vorn(), k = S.kind === 'pdep' ? 30 : 34; return frame({ t: c.clone().addScaledVector(f, 14).add(V(0, -4, 0)), p: c.clone().addScaledVector(f, -k * zo).add(V(0, k * 0.42 * zo, 0)) }); }
  if (id === 'top') { const f = richt(0, 0), t = S.kind === 'turn' ? toW(lerp(21, h.s, 0.65), lerp(5, h.l, 0.65), 0) : S.kind === 'land' || S.hand && inClr() ? toW(clamp(h.s, -60, 4), 0, 0) : HP0.clone().setY(Math.max(Y0[site], HP0.y - 12)), z = (S.kind === 'turn' ? 18 : S.kind === 'park' ? 34 : 38 + Math.max(0, h.h - 12) * 0.3) / tanF * zo / clamp(as, 0.62, 1.1); return frame({ t, p: t.clone().addScaledVector(f, -z * 0.04).add(V(0, z, 0)) }); }
  if (id === 'over') { const berg = !inClr(), A = { park: [-140, 30], turn: [-150, 42], dep: [-52, 24], land: [-138, 30], pdep: [-48, 16], pin: [-128, 14], ridge: [S.react === 'lee' ? 128 : -128, 14] }[S.hand ? berg ? 'pin' : 'land' : S.kind]; if (S.kind === 'ridge' && S.react === 'lee') mid.lerp(c, phone() ? 0.55 : 0.25); return frame({ t: mid, p: mid.clone().addScaledVector(richt(A[0], A[1]), Math.max(46, D * (S.kind === 'ridge' ? S.react === 'lee' ? 1.35 : 1.08 : berg ? 0.92 : 0.86))) }, 0.8); }
  /* Handy: näher heran; der Helikopter bleibt unter der Wertetafel, die rechts oben liegt */
  let Ds = D; if (phone() && S.zoom >= 1 && ['land', 'dep', 'pin', 'pdep', 'ridge'].includes(S.kind)) {
    const weit = inClr() ? 24 : 18, rd = S.kind === 'ridge', s0 = h.s - (rd ? 32 : 20), s1 = rd ? h.s + 32 : Math.max(h.s + 36, Math.min(weit, h.s + (inClr() ? 46 : 62))), tafel = !S.hand && getComputedStyle(hud).display !== 'none', oben = tafel ? 0.06 : 0.3;
    Ds = (s1 - s0) / 2 / (tanF * as * 0.94) * zo; const m = toW((s0 + s1) / 2, h.l * (rd ? 1 : 0.6), inClr() ? -1 : 0), halb = Ds * tanF; mid.x = m.x; mid.z = m.z; mid.y = Math.max(inClr() ? m.y + halb * 0.7 : -1e9, c.y - halb * oben);
  }
  return frame({ t: mid, p: mid.clone().addScaledVector(richt(site === 'ridL' ? 90 : -90, inClr() ? 1.5 : 2), Ds) }, 0.95);
}
let tw = null, lastC = null;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
function go(id, instant) {
  const cab0 = inCab(S.view), siteAlt = go.site; S.view = id; S.frei = false; const cab = inCab(id); controls.enabled = !cab; heliUpdate(); placeHeli(0); worldStep(); go.site = siteOf(); const f = id === 'pilot' ? 66 : id === 'ground' ? 58 : FOV; if (camera.fov !== f) { camera.fov = f; camera.updateProjectionMatrix(); } resizePx(); const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); showBtn(id);
  if (instant || cab || cab0 || siteAlt !== go.site || camera.position.distanceTo(c.p) > 700 || matchMedia('(prefers-reduced-motion: reduce)').matches) { setCam(c); lastC = c; tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone().sub(c.t), t0: controls.target.clone().sub(c.t), s: performance.now(), d: 1000 }; dirty = true;
}
const _up = V(0, 1, 0);
function setCam(c) { camera.position.copy(c.p); controls.target.copy(c.t); if (c.q) camera.up.copy(_up.set(0, 1, 0).applyQuaternion(HELIS[S.heli].kipp.quaternion)); camera.lookAt(c.t); camera.up.set(0, 1, 0); }
// Solange niemand dreht, rahmt die Kamera das Bild selbst ein; danach folgt sie nur noch der Mitte
function followCam() { const c = camPose(S.view); if (!S.frei || inCab(S.view) || !lastC) setCam(c); else { const d = c.t.clone().sub(lastC.t); camera.position.add(d); controls.target.add(d); } lastC = c; }

/* ---------- Werte oben rechts ---------- */
const row = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
const bar = (n, u, cls, txt) => `<div class="tq ${cls || ''}"><span>${n}</span><i><u style="width:${(clamp(u, 0, 1) * 100).toFixed(1)}%"></u></i><b>${txt}</b></div>`;
const ftR = m => (x => (x < 0 ? '\u2212' : '') + fmt(Math.abs(x)))(Math.round(m / FTM / 5) * 5) + ' ft', fpmR = w => Math.round(Math.abs(w) * FPM / 10) * 10;
const hogNow = () => pReq(HE(), FL.at, S.m * G, 0, 0, 0) / FL.pa;
function hudHtml() {
  const h = S.h, k = S.hand ? 'hand' : S.kind, clr = inClr(), p = clamp((h.P || 0) / FL.pa, 0, 1.2); let t = '';
  if (k === 'park') { t = row('Trees', S.H + ' m') + row('Mass', fmt(S.m) + ' kg') + row('Pressure altitude', fmt(S.pa) + ' ft') + row('Temperature', S.oat + ' °C'); return '<table>' + t + '</table><div class="tqs">' + bar('HOGE', hogNow(), hogNow() > 1 ? 'off' : hogNow() > 0.9 ? 'hi' : '', Math.round(hogNow() * 100) + '%') + '</div>'; }
  const agl = h.h - FL.gr(h.s, h.l), v = h.as / KTM, sinkt = h.w < -0.25, wk = h.wa * FPM; t += row(clr || k === 'pdep' ? 'Above the ground' : 'Above the summit', ftR(clr ? agl : k === 'pdep' ? agl : h.h)); if (k !== 'turn') t += row('Airspeed', Math.round(v) + ' kt'); t += row(sinkt ? 'Descent' : 'Climb', Math.abs(h.w) < 0.25 ? 'level' : fmt(fpmR(h.w)) + ' ft/min', sinkt && v < 30 && h.w < -2.6 ? 'bad' : 'ok');
  if (clr && k !== 'recce') { const g = Math.min(h.ga, h.gt); t += row(h.ga <= h.gt ? 'Rotor clear by' : 'Tail clear by', g > 40 ? '&gt; 40 m' : mR(Math.max(0, g)), g < 3 ? 'bad' : 'ok'); } if (k === 'land' && ['single', 'double', 'dummy', 'flat'].includes(S.react) && h.s < -4) t += row('Touchdown point', sichtOk() ? 'in sight' : 'hidden', sichtOk() ? 'ok' : 'bad');
  if (!clr || S.wind) t += row('Air', Math.abs(wk) < 40 ? 'level' : (wk > 0 ? '+' : '\u2212') + fmt(fpmR(h.wa)) + ' ft/min', wk < -150 ? 'bad' : 'ok'); if (k === 'hand') t += row('To the point', Math.hypot(h.s, h.l).toFixed(0) + ' m');
  return '<table>' + t + '</table><div class="tqs">' + bar('Power', p, p > 0.985 ? 'off' : p > 0.9 ? 'hi' : '', Math.round(Math.min(1, p) * 100) + '%') + (k === 'recce' ? bar('HOGE', hogNow(), hogNow() > 1 ? 'off' : hogNow() > 0.9 ? 'hi' : '', Math.round(hogNow() * 100) + '%') : '') + '</div>';
}
const hudB = $('#hudB'), callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; if (k) $('#hint').classList.add('gone'); callEl.innerHTML = k ? `<b>${k.s}</b>${k.b ? `<small>${k.b}</small>` : ''}` : ''; }
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }

/* ---------- Menü «Fly» ---------- */
const KN = { recce: ['Reconnaissance', 'Orbit and look'], land: ['Into the clearing', 'Approach'], turn: ['Turn in the clearing', 'Tail rotor'], dep: ['Out of the clearing', 'Take-off'], pin: ['To the summit', 'Approach'], pdep: ['Off the summit', 'Take-off'], ridge: ['To the ridge', 'Approach'] };
const FROM0 = () => S.kind === 'land' ? S.react === 'sink' ? ['@drop', -5] : ['s', -190] : S.kind === 'pin' || S.kind === 'ridge' ? ['s', -240] : 0;
$('#kindPick').innerHTML = Object.entries(KN).map(([k, [a, b]]) => `<button type="button" data-k="${k}">${a}<small>${b}</small></button>`).join('');
$('#heliPick').innerHTML = Object.entries(HD).map(([k, D]) => `<button type="button" data-l="${k}">${D.n}<small>${k === 'r44' ? 'Piston, 1,134 kg' : 'Turbine, 2,370 kg'}</small></button>`).join('');
const re = v => { handOff(); FL_KEY = ''; curFlight(); startAt(t0Of()); S.play = true; go(v || S.view); syncUi(); };
function setKind(k, o) { handOff(); const r = (o && o.react) || KIND[k].react[0] || 'norm'; Object.assign(S, { heli: 'r44', H: 16, wind: false, path: false, sight: false, five: false, wires: false, zoom: 1, from: 0, rate: 1, cam: null }, amBerg(k, r) ? BERG : WALD, { kind: k, react: r }, KDEF[k], o || {}); if (o && o.heli === 'h125' && !o.m) S.m = HD.h125.m; callT = 0; }
$$('#kindPick [data-k]').forEach(b => b.addEventListener('click', () => { const he = S.heli, w = S.wind; setKind(b.dataset.k, { path: true, wind: w, heli: he }); S.from = FROM0(); re(S.view); }));
$$('#heliPick [data-l]').forEach(b => b.addEventListener('click', () => { S.heli = b.dataset.l; S.m = HE().m; if (S.hand) { handOn(S.hand); return; } S.from = FROM0(); re(); }));
$('#reactPick').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const alt = amBerg(S.kind, S.react); S.react = b.dataset.r; if (amBerg(S.kind, S.react) !== alt) { const m = S.heli === 'h125' ? { m: S.m } : {}; Object.assign(S, alt ? WALD : BERG, m); } S.from = FROM0(); re(); });
const sl = (id, f) => { $(id).addEventListener('input', e => { f(+e.target.value); if (S.hand) { syncUi(); return; } curFlight(); S.t = Math.min(S.t, flEnd()); setEv(); heliUpdate(); syncUi(); }); $(id).addEventListener('change', () => { if (S.hand) handOn(S.hand); }); };
sl('#hSl', v => { S.H = v; }); sl('#mSl', v => { S.m = v; }); sl('#paSl', v => { S.pa = v; }); sl('#oatSl', v => { S.oat = v; }); sl('#wsSl', v => { S.ws = v; });
for (const [id, k] of [['#wBtn', 'wind'], ['#pBtn', 'path'], ['#sBtn', 'sight']]) $(id).addEventListener('change', e => { S[k] = e.target.checked; syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (S.ask && S.ask.on) return; S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
const RATES = [0.25, 0.5, 1, 2, 4]; $('#rateBtn').addEventListener('click', () => { S.rate = RATES[(RATES.indexOf(S.rate) + 1) % RATES.length]; syncUi(); });
$('#tSl').addEventListener('input', e => { S.play = false; S.t = +e.target.value; S.hold = 0; callT = 0; heliUpdate(); setEv(); syncUi(); });
document.addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return;
  if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } const k = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (S.hand && k) { HIN.k[k] = 1; e.preventDefault(); e.stopPropagation(); }
}, true);
document.addEventListener('keyup', e => { const k = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (k) HIN.k[k] = 0; }, true); window.addEventListener('blur', () => { HIN.k = {}; HIN.c = 0; });

/* ---------- Von Hand fliegen: in der Lichtung oder auf dem Gipfel landen, mit demselben Rechenkern ---------- */
const KEYS = { w: 'u', s: 'd', ArrowUp: 'f', ArrowDown: 'b', ArrowLeft: 'l', ArrowRight: 'r' }, HIN = { k: {}, c: 0, sx: 0, sy: 0 }; let handQ = null, handEnd = null;
function handOn(w) {
  const gleich = S.hand === w, keep = { heli: S.heli, view: S.hand ? S.view : 'back' }; if (gleich) for (const k of ['m', 'pa', 'oat', 'ws', 'H', 'wind']) keep[k] = S[k]; if (S.hand) handOff(); quizOff(); setKind(w === 'peak' ? 'pin' : 'land', Object.assign({ sight: true }, keep)); S.hand = null; curFlight(); handQ = mkSim(flOpt({ hand: w })); const R = handQ.R; handQ.rec(); R.n = 1; R.last = 1e9; FL = R; FL_KEY = ''; EV = []; handEnd = null; Object.assign(HIN, { k: {}, c: 0, sx: 0, sy: 0, w: 0 });
  S.hand = w; S.play = true; S.rate = 1; S.acc = 0; S.t = 0; document.body.classList.add('hand-on'); handStep(0.06); go(S.view, true); syncUi(); say('blue', w === 'clr' ? 'Land in the clearing' : 'Land on the summit', w === 'clr' ? 'Clear the trees, then down to the pink point' : 'Stay high, keep some speed until late', 7000);
}
function handOff() { if (!S.hand) return; S.hand = null; handQ = null; handEnd = null; FL_KEY = ''; document.body.classList.remove('hand-on'); controls.enabled = true; }
function handStep(dt) {
  const Q = handQ, KK = HIN.k, D = dt * S.rate; if (handEnd && handEnd.stop) return; const tx = clamp((KK.r ? 1 : 0) - (KK.l ? 1 : 0) + HIN.sx, -1, 1), ty = clamp((KK.f ? 1 : 0) - (KK.b ? 1 : 0) + HIN.sy, -1, 1), q = Math.min(1, D * 5); Q.cmd.x += (tx - Q.cmd.x) * q; Q.cmd.y += (ty - Q.cmd.y) * q; Q.cmd.z = clamp((KK.u ? 1 : 0) - (KK.d ? 1 : 0) + HIN.c, -1, 1);
  S.acc += D; const R = FL; while (S.acc >= R.dt) { S.acc -= R.dt; Q.step(); Q.rec(); if (R.T.length > 6000) for (const a of [R.T, R.PH, ...CHAN.map(c => R[c])]) a.splice(0, 3000); R.n = R.T.length; const s = Q.s;
    if (R.end && ['tree', 'tail', 'hard', 'slope'].includes(R.end)) { const M = { tree: ['Contact with the trees', R.hit === 'tail' ? 'The tail hangs lowest: come in steeper' : 'Keep the rotor clear of the crowns'], hard: ['Hard landing', R.ring > 0.3 ? 'Vortex ring: too fast down without airspeed' : fmt(R.vT * FPM) + ' ft/min at touchdown'], slope: ['Not on level ground', 'Land in the middle of the ring'] }[R.end] || ['Contact', '']; handEnd = { bad: true, stop: true }; say('red', M[0], M[1], 12000); syncUi(); break; }
    if (s.ph === 'ground') { const good = R.off < 5 && R.vT < 1.5; handEnd = { stop: true, bad: !good }; say(good ? 'green' : 'amber', good ? 'Well landed' : R.vT >= 1.5 ? 'Firm touchdown' : 'Beside the point', `${R.off.toFixed(1)} m off, ${z10(R.vT * FPM)} ft/min`, 12000); syncUi(); break; }
    if ((s.s > 40 || Math.abs(s.l) > 60 || s.s < -330 || s.h > 160) && !HIN.w) { HIN.w = 1; say('amber', 'Come back to the point', ''); } else if (s.s < 25 && Math.abs(s.l) < 40 && s.s > -300 && s.h < 140) HIN.w = 0; }
  const i = R.n - 1, h = { t: R.T[i], ph: R.PH[i] }; for (const c of CHAN) h[c] = R[c][i]; S.h = h; S.t = R.T[i];
}
const handAus = () => { const w = S.hand; handOff(); setKind(w === 'peak' ? 'pin' : 'land', { path: true }); S.from = FROM0(); re('side'); };
$$('[data-h]').forEach(b => b.addEventListener('click', () => { if (S.hand === b.dataset.h && !handEnd) handAus(); else handOn(b.dataset.h); })); $('#handX').addEventListener('click', () => { if (handEnd) handOn(S.hand); else handAus(); });
{ const e = $('#stR'), k = e.querySelector('i'); let pid = null; const mv = ev => { const r = e.getBoundingClientRect(), q = r.width / 2; let x = (ev.clientX - r.left - q) / (q * 0.75), y = -(ev.clientY - r.top - q) / (q * 0.75); const l = Math.max(1, Math.hypot(x, y)); x /= l; y /= l; HIN.sx = x; HIN.sy = y; k.style.transform = `translate(${x * q * 0.6}px,${-y * q * 0.6}px)`; }; e.addEventListener('pointerdown', ev => { pid = ev.pointerId; e.setPointerCapture(pid); mv(ev); ev.preventDefault(); }); e.addEventListener('pointermove', ev => { if (ev.pointerId === pid) mv(ev); }); const up = ev => { if (ev.pointerId !== pid) return; pid = null; HIN.sx = HIN.sy = 0; k.style.transform = ''; }; e.addEventListener('pointerup', up); e.addEventListener('pointercancel', up); }
for (const [id, v] of [['#cabU', 1], ['#cabD', -1]]) { const e = $(id), on = ev => { HIN.c = v; ev.preventDefault(); }, off = () => { HIN.c = 0; }; e.addEventListener('pointerdown', on); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) e.addEventListener(n, off); }

const tr = (a, b, c) => `<tr><td>${a}</td><td${c ? ` class="${c}"` : ''}>${b}</td></tr>`, ENDE = { ok: ['as planned', 'good'], weak: ['not enough power, turned back', 'bad'], escape: ['turned away in time', ''], tree: ['contact with the trees', 'bad'], tail: ['tail rotor strike', 'bad'], hard: ['hard landing', 'bad'], slope: ['touched the slope', 'bad'], time: ['not finished', ''] };
function flyTable() {
  const R = FL, H = HE(), k = S.kind, hg = hogeM(H, FL.at); let h = tr('Can hover out of ground effect', z10(hg) + ' kg', hg < S.m ? 'bad' : 'good') + tr('Can hover in ground effect', z10(higeM(H, FL.at)) + ' kg', higeM(H, FL.at) < S.m ? 'bad' : 'good'); if (S.hand) return h; if (k !== 'recce') h += tr('Highest power', Math.round(R.pMax * 100) + '%', R.pMax > 0.985 ? 'bad' : 'good'); if (R.ang && R.ang > 0 && k !== 'recce') h += tr('Approach angle', Math.round(R.ang) + '°'); if (inClr() && k !== 'recce') h += tr('Closest to the trees', mR(Math.max(0, Math.min(R.gapMin, R.heckMin))), Math.min(R.gapMin, R.heckMin) < 3 ? 'bad' : 'good'); if (!inClr() && k !== 'recce') h += tr('Demarcation line', 'about ' + Math.round(R.dem) + '°'); const e = ENDE[R.end]; return h + tr('Result', e[0], e[1]);
}
function syncUi() {
  curFlight(); const press = (sel, at, v) => $$(sel).forEach(b => b.setAttribute('aria-pressed', b.dataset[at] === String(v))), Z = S.hand ? 'hand' : S.kind, H = HE();
  press('#kindPick [data-k]', 'k', Z); press('#camSeg [data-v]', 'v', S.view); press('[data-h]', 'h', S.hand); press('#heliPick [data-l]', 'l', S.heli); const rp = $('#reactPick'); $('#reactBox').hidden = !REACT[Z]; if (REACT[Z] && rp._k !== Z) { rp._k = Z; rp.innerHTML = Object.entries(REACT[Z]).map(([r, [a, b]]) => `<button type="button" data-r="${r}">${a}<small>${b}</small></button>`).join(''); } press('#reactPick [data-r]', 'r', S.react);
  const mS = $('#mSl'); mS.min = H.m0; mS.max = H.m1; mS.step = S.heli === 'r44' ? 2 : 10; mS.value = S.m; setOut('#mOut', fmt(S.m) + ' kg'); $('#hSl').value = S.H; setOut('#hOut', S.H + ' m'); $('#hBox').hidden = !inClr(); $('#paSl').value = S.pa; setOut('#paOut', fmt(S.pa) + ' ft'); $('#oatSl').value = S.oat; setOut('#oatOut', String(S.oat).replace('-', '\u2212') + ' °C'); $('#wsSl').value = S.ws; setOut('#wsOut', S.ws + ' kt'); $('#sRow').hidden = !inClr();
  $('#wBtn').checked = S.wind; $('#pBtn').checked = S.path; $('#sBtn').checked = S.sight; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + S.rate); if (!S.hand) $('#tSl').max = flEnd().toFixed(2); $('#timebar').style.display = S.kind === 'park' ? 'none' : '';
  setOut('#handBtn', S.hand === 'clr' ? (handEnd ? 'Try again' : 'Stop') + '<small>Clearing</small>' : 'Land in the clearing<small>Over the trees and down</small>'); setOut('#handBtn2', S.hand === 'peak' ? (handEnd ? 'Try again' : 'Stop') + '<small>Summit</small>' : 'Land on the summit<small>20 kt of wind</small>'); $('#handX').textContent = handEnd ? 'Try again' : 'Stop'; setOut('#hudT', H.n + ' · ' + (S.hand ? 'you fly' : S.kind === 'park' ? 'forest clearing' : KN[S.kind][0].toLowerCase())); setOut('#flyTbl', flyTable());
  const ch = { recce: 'hoge', land: 'prof', turn: 'plan', dep: 'prof', pin: 'prof', pdep: 'prof', ridge: 'hoge', park: 'hoge', hand: 'prof' }[Z]; $('#flyCh').dataset.ch = ch; const lg = $('#legend'), an = S.wind && S.ws > 0; lg.hidden = !an; if (an && !lg._f) { lg._f = 1; lg.innerHTML = `<span style="--c:${K.auf}"><i></i>Rising air</span><span style="--c:${K.ab}"><i></i>Sinking air</span>`; }
  if (LES) LES.refresh(); drawCharts(true); dirty = true; lastUi = 0;
}
function buildInfo() { $('#specs').innerHTML = [['High recce', '≥ 500 ft AGL'], ['Speed on the recce', '≥ 40 kt'], ['Clear a ridge by', '≥ 500 ft'], ['Vortex ring', '< 30 kt, > 300 ft/min'], ['R44 II, HOGE at maximum mass', '4,500 ft'], ['R44 II, HIGE at maximum mass', '8,950 ft'], ['R44 II, maximum mass', '1,134 kg'], ['H125, maximum mass', '2,370 kg']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Welt je Bild ---------- */
function worldStep() {
  ortSync(); schildStep(); const v = S.view, cp = camera.position; GRASG.forEach(m => { m.visible = inClr() && cp.y < 90 && Math.hypot(cp.x, cp.z + 20) < 260; }); BODU.uZeit.value = (performance.now() / 1000) % 3600; const cut = inClr() && v === 'side' && S.kind !== 'recce'; BAU.uCut.value = BODU.uCut.value = cut ? 1 : 0; ERDE.visible = cut; KLEIN.visible = !cut; BAU.uKeg.value = inClr() && ['over', 'back'].includes(v) && S.kind !== 'recce' ? 10 : 0; BAU.uZiel.value.copy(HP0).add(V(0, 1.5, 0));
}
/* ---------- Grösse und Schleife ---------- */
function resizePx() { PX.k = 2 * Math.tan(camera.fov * DEG / 2) / Math.max(1, stage.clientHeight); BODU.uPx.value = PX.k; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); }
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); resizePx(); dirty = true; drawCharts(true); }
window.addEventListener('resize', resize);
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());
let last = performance.now(), lastUi = 0;
function render(now, dt) {
  placeHeli((dt || 0) * S.rate);
  if (tw) { const c = camPose(S.view), u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0.clone().add(c.t), c.p, e); controls.target.lerpVectors(tw.t0.clone().add(c.t), c.t, e); camera.lookAt(controls.target); lastC = c; if (u >= 1) tw = null; } else { followCam(); if (S.frei && !inCab(S.view)) controls.update(); }
  const cp = camera.position; if (!inCab(S.view)) { const g = hAt(cp.x, cp.z) + 1.6; if (cp.y < g) { cp.y = g; camera.lookAt(controls.target); } }
  const nr = S.view === 'pilot' ? 0.08 : S.view === 'ground' ? 0.3 : clamp(cp.distanceTo(controls.target) * 0.03, 0.15, 12); if (Math.abs(nr - camera.near) > camera.near * 0.15) { camera.near = nr; camera.updateProjectionMatrix(); }
  camera.updateMatrixWorld(); zeichenStep(now / 1000); worldStep(); const mid = HP0.clone(), r = S.kind === 'recce' ? 60 : S.view === 'pilot' ? 70 : clamp(cp.distanceTo(controls.target) * 0.55, 42, 130); mid.y = Math.max(hAt(mid.x, mid.z), mid.y - 20); if (inClr() && S.kind !== 'recce') { mid.lerp(V(0, 0, -15), 0.4); } sunAt(mid, r); sky.position.copy(cp); CU.step();
  renderer.render(scene, camera); updLabels(); updCall(now);
}
function tick(now) { if (!window.CONF_STOP) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (S.play) advance(dt); else heliUpdate(); render(now, S.play ? dt : 0); ui(now); }
function ui(now) { if (now - lastUi < 110) return; lastUi = now; const hh = hudHtml(); if (hudB._h !== hh) { hudB._h = hh; hudB.innerHTML = hh; } const ts = $('#tSl'); if (document.activeElement !== ts || S.play) ts.value = S.t; if (LES && LES.current >= 0) lesAfter(); drawCharts(); }

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; S.frei = true; }); controls.maxDistance = 2500; camera.far = 60000;
camera.up.set(0, 1, 0); setKind('land', { view: 'over', path: true, from: ['s', -150] }); curFlight(); startAt(t0Of()); buildLessons(); buildInfo(); buildPractice(); applyTheme();
Rahmen.init({ onTab: n => { if (n === 'practice') { if (!S.quiz) newQuestion(); } else if (S.quiz) { quizOff(); re(); } else if (n === 'lessons' && S.hand) handAus(); dirty = true; }, onLayout: resize });
if (LES.current < 0) { startAt(t0Of()); go('over', true); }
syncUi(); resize(); go(S.view, true); setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
