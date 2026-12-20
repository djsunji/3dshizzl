// Start: Teil wählen, rechnen, Kameras, Anzeigen (oben rechts, Ansage, Diagramme und Tabellen im Menü), Bedienung, Grösse, Bildschleife.

/* ---------- Teile und Zeitleisten ---------- */
const MODE_VIEWS = {
  jet: [['all', 'Whole flight', 'All'], ['dep', 'Departure', 'Dep'], ['chase', 'Behind the aircraft', 'Plane'], ['arr', 'Arrival', 'Arr']],
  sleep: [['dial', 'Body clock', 'Clock'], ['top', 'From above', 'Above'], ['low', 'Close to the night', 'Night']],
  duty: [['dial', 'Body clock', 'Clock'], ['top', 'From above', 'Above'], ['low', 'Close to the duty', 'Duty']],
  fit: [['dial', 'Body clock', 'Clock'], ['top', 'From above', 'Above'], ['low', 'Close to the night', 'Night']],
};
const SPD = 1.2;   // Bildsekunden pro Stunde auf dem Zifferblatt
// Dienst-Vorlagen: Aufstehen nach dem Hauptschlaf, Schlafdauer, Dienstbeginn, Dauer, Nickerchen
const DUTIES = {
  day: { n: 'Day duty', s: 'Report 08:00, 10 h', wake: 6.5, dSleep: 8, rep: 8, dur: 10, dNap: 0 },
  early: { n: 'Early start', s: 'Up 04:00, report 05:00', wake: 4, dSleep: 5.5, rep: 5, dur: 10, dNap: 0 },
  night: { n: 'Night flight', s: 'Report 21:00, 11 h', wake: 7, dSleep: 8, rep: 21, dur: 11, dNap: 0 },
  nightnap: { n: 'Night flight + nap', s: '2 h nap before', wake: 7, dSleep: 8, rep: 21, dur: 11, dNap: 2 },
};
// Abende vor einem Frühdienst: Getränke (Zeit in h ab Mitternacht des Vortags, also 19 = 19:00)
const EVES = {
  none: { n: 'No alcohol', s: 'Water with dinner', d: [] },
  dinner: { n: 'Two beers', s: 'With dinner 19:00–20:30', d: [{ t: 19, k: 'beer' }, { t: 20, k: 'beer' }] },
  party: { n: 'Evening out', s: '3 beers, 2 wines until 22:30', d: [{ t: 19, k: 'beer' }, { t: 20, k: 'beer' }, { t: 20.75, k: 'wine' }, { t: 21.5, k: 'wine' }, { t: 22.25, k: 'beer' }] },
  late: { n: 'Late night', s: 'Wine and spirits until 01:00', d: [{ t: 21, k: 'wine' }, { t: 22, k: 'wine' }, { t: 23, k: 'spirit' }, { t: 23.75, k: 'spirit' }, { t: 24.5, k: 'spirit' }] },
};
let uiDirty = true, lastPanel = 0;
const isDial = () => S.mode !== 'jet';
function setMode(m, view, keepT) {
  const prev = S.mode; S.mode = m || S.mode;
  if (prev !== S.mode && !keepT) S.t = 0;
  const L = MODE_VIEWS[S.mode], v = view || (L.some(x => x[0] === S.view) ? S.view : L[0][0]);
  S.view = L.some(x => x[0] === v) ? v : L[0][0];
  refresh(); buildViews(); go(S.view);
}
// Zeitleiste je Teil: Stunde auf dem Zifferblatt (Uhr) zu Zeitpunkt t (s)
const clockAt = t => C.h0 + t / SPD;
function refresh() {
  C.fx = flightFacts(S.flight);
  // Schlaf: Nacht ab «Lights out», Zeitleiste 18:00 bis 14:00
  C.hyp = hypnogram(S.sleepH, { alcohol: S.alc });
  // Dienst
  const D = { wake: S.wake, dSleep: S.dSleep, rep: S.rep, dur: S.dur, dNap: S.dNap };
  D.s0 = D.wake - D.dSleep; let rep = D.rep; while (rep < D.wake + 0.5) rep += 24; D.repA = rep; D.end = rep + D.dur;
  D.nap = D.dNap > 0 ? { a: rep - 1 - D.dNap, b: rep - 1 } : null;
  if (D.nap && D.nap.a < D.wake + 0.5) D.nap = null;
  const blocks = [{ a: 0, b: D.dSleep }].concat(D.nap ? [{ a: D.nap.a - D.s0, b: D.nap.b - D.s0 }] : []);
  D.curve = creditCurve(blocks, 0, D.end - D.s0);
  D.hyp = hypnogram(D.dSleep); D.napHyp = D.nap ? hypnogram(D.dNap) : null;
  D.al = []; for (let h = D.repA; h <= D.end + 1e-9; h += 0.25) D.al.push([h, alertness(h, creditAt(D.curve, h - D.s0))]);
  D.min = D.al.reduce((a, b) => b[1] < a[1] ? b : a, D.al[0]);
  D.wocl = 0; for (let h = D.repA; h < D.end; h += 0.25) if (inWocl(h)) D.wocl += 0.25;
  D.credRep = creditAt(D.curve, D.repA - D.s0); D.credEnd = creditAt(D.curve, D.end - D.s0);
  D.awake = D.end - (D.nap ? D.nap.b : D.wake);
  C.duty = D;
  // Alkohol
  C.bac = bacFacts(EVES[S.eve].d, S.frep);
  buildRoute(); buildDial();
  // Zeitleiste
  if (S.mode === 'jet') { C.h0 = 0; TL = { T: C.fx.F.block * SPH }; }
  else if (S.mode === 'sleep') { C.h0 = 18; TL = { T: 20 * SPD }; }
  else if (S.mode === 'duty') { C.h0 = D.s0 - 0.5; TL = { T: (D.end + 0.75 - C.h0) * SPD }; }
  else { C.h0 = 18; TL = { T: (S.frep + 3 - 18) * SPD }; }
  S.t = clamp(S.t, 0, TL.T); requestAnimationFrame(evMarks);
  changed();
}
function setTime(t) { S.t = clamp(t, 0, TL.T); changed(); }

/* ---------- Zifferblatt bauen ---------- */
const dlbl = {};
function buildDial() {
  const m = S.mode, D = C.duty;
  // Schlaf
  let sl = [];
  if (m === 'sleep') sl = sleepSectors(S.bed, C.hyp, SLEEP_R);
  if (m === 'duty') { sl = sleepSectors(D.s0, D.hyp, SLEEP_R); if (D.nap) sl = sl.concat(sleepSectors(D.nap.a, D.napHyp, SLEEP_R)); }
  setSectors(sleepM, sl);
  // Dienst: grün, Teil in der WOCL rot
  const du = [];
  if (m === 'duty') { for (let h = D.repA; h < D.end - 1e-6; h += 0.25) du.push({ h0: h, h1: Math.min(D.end, h + 0.25) + 0.01, r0: DUTY_R[0], r1: DUTY_R[1], y0: 0.006, y1: 0.07, c: inWocl(h) ? '#a8182c' : '#13784f', top: inWocl(h) ? '#ff5a6a' : '#3ddc97' }); }
  if (m === 'fit') du.push({ h0: S.frep, h1: S.frep + 3, r0: DUTY_R[0], r1: DUTY_R[1], y0: 0.006, y1: 0.07, c: '#13784f', top: '#3ddc97' });
  setSectors(dutyM, du);
  // Wachheit im Dienst als Wand innen an der Temperatur
  const al = [];
  if (m === 'duty') D.al.forEach(([h, a], i) => { if (i === D.al.length - 1) return; const c = a >= 60 ? '#3ddc97' : a >= 35 ? '#ffc233' : '#ff5a6a'; al.push({ h0: h, h1: h + 0.26, r0: 0.86, r1: 0.9, y0: 0.01, y1: 0.02 + a / 100 * 0.45, c: shade(c, 0.5), top: c }); });
  setSectors(alertM, al);
  // Alkohol: Wand mit dem Blutalkohol, 8 Stunden vor Dienstbeginn
  const ba = [];
  if (m === 'fit') C.bac.curve.forEach(([t, b], i) => { if (i % 3 || b < 0.004) return; ba.push({ h0: t, h1: t + 0.16, r0: ALC_R[0], r1: ALC_R[1], y0: 0.01, y1: 0.01 + b * 0.26, c: shade(b > BAC_LIMIT ? '#ff8a2b' : '#ffc233', 0.5), top: b > BAC_LIMIT ? '#ff8a2b' : '#ffd27a' }); });
  setSectors(bacM, ba);
  setSectors(bottleM, m === 'fit' ? [{ h0: S.frep - BOTTLE_H, h1: S.frep, r0: 0.2, r1: 0.5, y0: 0.006, y1: 0.018, c: '#f2a516' }] : []);
  // Linien: Grenze 0,2 ‰ als Kreis über dem Alkohol, Grenzen von Schlaf und Dienst
  const L = [];
  if (m === 'fit') { const p = []; for (let i = 0; i <= 96; i++) p.push(dP(i / 4, ALC_R[1] + 0.005, 0.01 + BAC_LIMIT * 0.26)); L.push({ p, c: '#ff5a6a', a: 0.9, dash: 0.05 }); }
  setTubes(dialLines, L);
  buildGlasses();
  placeDialLabels();
}
// Gläser am Rand: je Getränk eines
const glassG = new T.Group(); DIAL.add(glassG);
function buildGlasses() {
  glassG.clear();
  if (S.mode !== 'fit') return;
  const gm = new T.MeshStandardMaterial({ color: '#cfe3ff', transparent: true, opacity: 0.35, roughness: 0.05, metalness: 0.1, side: T.DoubleSide, depthWrite: false });
  EVES[S.eve].d.forEach((d, i) => {
    const g = new T.Group(), k = d.k, H = k === 'beer' ? 0.16 : k === 'wine' ? 0.11 : 0.06, Rr = k === 'spirit' ? 0.032 : 0.04;
    const glass = new T.Mesh(new T.CylinderGeometry(Rr, Rr * 0.85, H, 24, 1, true), gm); glass.position.y = H / 2 + (k === 'wine' ? 0.07 : 0); g.add(glass);
    const liq = new T.Mesh(new T.CylinderGeometry(Rr * 0.93, Rr * 0.8, H * 0.75, 24), new T.MeshStandardMaterial({ color: k === 'beer' ? '#f2b232' : k === 'wine' ? '#8c1c3a' : '#e8d9b0', roughness: 0.3, emissive: k === 'beer' ? '#3a2400' : '#200008' }));
    liq.position.y = H * 0.375 + 0.004 + (k === 'wine' ? 0.07 : 0); g.add(liq);
    if (k === 'wine') { const st = new T.Mesh(new T.CylinderGeometry(0.006, 0.006, 0.07, 8), gm); st.position.y = 0.035; g.add(st); const ft = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 0.006, 20), gm); g.add(ft); }
    if (k === 'beer') { const foam = new T.Mesh(new T.CylinderGeometry(Rr * 0.95, Rr * 0.93, H * 0.12, 24), new T.MeshStandardMaterial({ color: '#fff8e6', roughness: 0.8 })); foam.position.y = H * 0.81; g.add(foam); }
    g.position.copy(dP(d.t + 0.2, 1.17, 0.005)); glassG.add(g);
  });
  dirty = true;
}
// Schilder auf dem Zifferblatt
const DL = (id, get, show, c) => { dlbl[id] = mkLabel('', 'dl', get, { pr: 2, c: c || '#ffffff', show: () => isDial() && show() }); };
DL('wocl', () => dP(4, 1.05, 0.05), () => true, COL.wocl);
DL('tmax', () => dP(18.85, DR, tempY(TEMP_MAX) + 0.03), () => S.mode === 'sleep' || S.mode === 'duty', '#ff8a2b');
DL('tmin', () => dP(4.85, DR, tempY(TEMP_MIN) + 0.03), () => S.mode === 'sleep', '#4a8cff');
DL('sleep', () => { const D = C.duty, mid = S.mode === 'duty' ? D.s0 + D.dSleep / 2 : S.bed + S.sleepH / 2; return dP(mid, (SLEEP_R[0] + SLEEP_R[1]) / 2, 0.18); }, () => S.mode === 'sleep' || S.mode === 'duty', COL.sleep);
DL('nap', () => { const n = C.duty.nap; return n ? dP((n.a + n.b) / 2, (SLEEP_R[0] + SLEEP_R[1]) / 2, 0.18) : null; }, () => S.mode === 'duty' && !!C.duty.nap, COL.sleep);
DL('duty', () => { const D = C.duty; return dP(S.mode === 'fit' ? S.frep + 1.5 : D.repA + D.dur * 0.5, DUTY_R[1], 0.09); }, () => S.mode === 'duty' || S.mode === 'fit', COL.duty);
DL('bank', () => BANK.position.clone().add(V(0, 0.78, 0)), () => S.mode === 'sleep' || S.mode === 'duty', '#3ddc97');
DL('bottle', () => dP(S.frep - BOTTLE_H / 2, 0.35, 0.03), () => S.mode === 'fit' && EVES[S.eve].d.length > 0, COL.alc);
DL('bac', () => { const b = C.bac; return b.peak[1] > 0.01 ? dP(b.peak[0], (ALC_R[0] + ALC_R[1]) / 2, 0.02 + b.peak[1] * 0.26) : null; }, () => S.mode === 'fit', COL.alc);
DL('hand', () => { const h = clockAt(S.t); return dP(h, FACE_R + 0.08, 0.05); }, () => true, '#ffffff');
function placeDialLabels() {
  const D = C.duty;
  setLabel(dlbl.wocl, 'WOCL<small>02:00–05:59 · window of circadian low</small>');
  setLabel(dlbl.tmax, `${TEMP_MAX.toFixed(1)} °C<small>temperature highest ~19:00</small>`);
  setLabel(dlbl.tmin, `${TEMP_MIN.toFixed(1)} °C<small>lowest ~05:00</small>`);
  setLabel(dlbl.sleep, S.mode === 'duty' ? `Sleep ${hhmm(D.s0)}–${hhmm(D.wake)}<small>${f1(D.dSleep)} h · ${fmt(D.dSleep * 2 > 16 ? 16 : D.dSleep * 2)} credits</small>` : `Sleep ${hhmm(S.bed)}–${hhmm(S.bed + S.sleepH)}<small>${f1(S.sleepH)} h · ${C.hyp.filter((s, i, a) => s.st === 1 && (!a[i + 1] || a[i + 1].st !== 1)).length} cycles</small>`);
  if (D.nap) setLabel(dlbl.nap, `Nap ${hhmm(D.nap.a)}–${hhmm(D.nap.b)}<small>+${fmt(D.dNap * 2)} credits</small>`);
  setLabel(dlbl.duty, S.mode === 'fit' ? `Report ${hhmm(S.frep)}<small>duty starts</small>` : `Duty ${hhmm(D.repA)}–${hhmm(D.end)}<small>${f1(D.dur)} h${D.wocl ? ' · ' + f1(D.wocl) + ' h in the WOCL' : ''}</small>`);
  setLabel(dlbl.bottle, `8 hours<small>no alcohol before report</small>`);
  const b = C.bac; setLabel(dlbl.bac, `Peak ${b.peak[1].toFixed(2)} ‰<small>${hhmm(b.peak[0])} · ${f1(b.units)} units</small>`);
}
function updDialLabels() {
  const h = clockAt(S.t), D = C.duty;
  let sub = '';
  if (S.mode === 'sleep') { const st = stageAt(C.hyp, h - S.bed); sub = h >= S.bed && h < S.bed + S.sleepH ? STAGES[st].n : 'Awake'; }
  if (S.mode === 'duty') { const c = creditAt(D.curve, h - D.s0); sub = h >= D.repA && h <= D.end ? 'Alertness ' + alertness(h, c) + ' %' : 'Credit ' + f1(c); setLabel(dlbl.bank, `Sleep credit ${f1(Math.max(0, c))} / 16<small>${c < 0 ? f1(-c) + ' h sleep debt' : f1(c) + ' h awake left'}</small>`, c < 0 ? '#ff5a6a' : c < 4 ? '#ffc233' : '#3ddc97'); }
  if (S.mode === 'sleep') { const c = sleepBank(h); setLabel(dlbl.bank, `Sleep credit ${f1(Math.max(0, c))} / 16<small>${c < 0 ? f1(-c) + ' h sleep debt' : f1(c) + ' h awake left'}</small>`, c < 0 ? '#ff5a6a' : c < 4 ? '#ffc233' : '#3ddc97'); }
  if (S.mode === 'fit') { const v = bacAt(h); sub = v > 0.005 ? v.toFixed(2) + ' ‰' : 'No alcohol'; }
  setLabel(dlbl.hand, `${hhmm(h)}<small>${sub || 'Temp. ' + tempAt(h).toFixed(1) + ' °C'}</small>`);
}
const bacAt = h => { let v = 0; for (const [x, y] of C.bac.curve) { if (x > h + 1e-9) break; v = y; } return v; };

/* ---------- Marken auf der Zeitleiste ---------- */
let evEls = [];
function evMarks() {
  evEls.forEach(e => e.remove()); evEls = [];
  const tb = $('#timebar'); if (!tb || tb.hidden || !TL.T || !tb.offsetWidth) return;
  const E = [], tOf = h => (h - C.h0) * SPD;
  if (S.mode === 'sleep') E.push([tOf(S.bed), 'Lights out', COL.sleep], [tOf(S.bed + S.sleepH), 'Wake up', COL.sleep]);
  if (S.mode === 'duty') { const D = C.duty; E.push([tOf(D.repA), 'Report', COL.duty], [tOf(D.end), 'End of duty', COL.duty]); for (let d = 0; d < 2; d++) { const w = Math.ceil((C.h0 - 2) / 24) * 24 + 2 + d * 24; if (w > C.h0 && w < D.end) E.push([tOf(w), 'WOCL', COL.wocl]); } }
  if (S.mode === 'fit') { E.push([tOf(S.frep), 'Report', COL.duty]); if (C.bac.tLegal) E.push([tOf(C.bac.tLegal), '0.2 ‰', COL.legal]); }
  const rs = tSl.getBoundingClientRect(), rb = tb.getBoundingClientRect(), th = 8;
  for (const [t, n, c] of E) {
    if (t < 0 || t > TL.T) continue;
    const e = document.createElement('i'); e.className = 'evmk'; e.title = n;
    e.style.left = (rs.left - rb.left + th + (rs.width - 2 * th) * t / TL.T).toFixed(1) + 'px'; e.style.setProperty('--c', c);
    tb.appendChild(e); evEls.push(e);
  }
}
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }

/* ---------- Kameras ---------- */
function buildViews() {
  const L = MODE_VIEWS[S.mode], seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode;
  seg.innerHTML = L.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
}
const phone = () => matchMedia('(max-width:820px)').matches;
function look(ll, from, h, lift) { const t = posOf(ll, lift || 0), dir = posOf(from, 0).normalize(); const p = dir.multiplyScalar(RE + h); return { t, p }; }
function camPose(id) {
  const f = Math.max(phone() ? (isDial() ? 1.05 : 1.25) : 1, 1.3 / Math.max(0.5, camera.aspect));
  const far = (c, k) => ({ t: c.t, p: c.t.clone().add(c.p.clone().sub(c.t).multiplyScalar(k || f)) });
  if (isDial()) {
    if (id === 'top') return far({ t: V(0.3, 0, 0), p: V(0.3, 4.6, 0.25) });
    if (id === 'low') {
      // dicht an der Nacht bzw. am Dienst: Blick von aussen auf die Mitte des Abschnitts
      const D = C.duty, mid = S.mode === 'duty' ? D.repA + D.dur * 0.6 : S.mode === 'fit' ? 1.5 : S.bed + S.sleepH / 2;
      const t = dP(mid, 0.55, 0.1), p = dP(mid, 3.0, 1.0); return far({ t, p }, phone() ? 1.15 : 1);
    }
    return far({ t: V(0.28, 0.02, -0.05), p: V(0.28, 3.15, 4.15) });
  }
  const fx = C.fx, A = fx.A.ll, B = fx.B.ll;
  if (id === 'chase' && curSt) {
    const p = plane.position.clone(), up = p.clone().normalize(), fw = dirOf(curSt.ll, curSt.tr), rt = V(0, 0, 0).crossVectors(fw, up);
    return { t: p.clone(), p: p.clone().addScaledVector(fw, -0.42).addScaledVector(up, 0.17).addScaledVector(rt, 0.2) };
  }
  if (id === 'dep') return far(look(A, [A[0] - 14, A[1] + 3], 2.4));
  if (id === 'arr') return far(look(B, [B[0] - 14 * Math.sign(B[0] || 1), B[1] - 3], 2.4));
  const mid = slerpLL(A, B, 0.5), D = distNM(A, B);
  return far(look(mid, [mid[0] - 16, mid[1]], 5 + D / 1000));
}
let tw = null;
function go(id, instant) {
  S.view = id;
  const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  const up = isDial() ? V(0, 1, 0) : c.t.clone().normalize();
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.up.copy(up); controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100, up };
  changed();
}

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab');
function row(n, a, cls, mi) { return `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`; }
function hudHtml() {
  if (S.mode === 'jet') {
    const fx = C.fx, utc = fx.depUTC + S.t / SPH, z = Math.round(curSt.ll[1] / 15), land = S.t >= TL.T - 1e-6;
    const sunUp = posOf(curSt.ll, 0).normalize().dot(sunDir) > -0.05;
    return row('Flight time', hmS(S.t / SPH)) + row('Local time below', hhmm(utc + (land ? fx.B.utc : z)) + ` <small>UTC${z >= 0 ? '+' : '−'}${Math.abs(land ? fx.B.utc : z)}</small>`) +
      row('Body clock (' + fx.A.n + ')', hhmm(utc + fx.A.utc), inWocl(utc + fx.A.utc) ? 'bad' : 'ok') + row('Below the aircraft', sunUp ? 'Day' : 'Night', 'ok', true) + row('UTC', hhmm(utc), 'ok', true);
  }
  const h = clockAt(S.t);
  if (S.mode === 'sleep') {
    const inS = h >= S.bed && h < S.bed + S.sleepH, st = inS ? stageAt(C.hyp, h - S.bed) : 0;
    const cyc = inS ? Math.min(Math.ceil((h - S.bed) / 1.5 + 1e-6), Math.ceil(S.sleepH / 1.5)) : 0;
    return row('Clock', hhmm(h)) + row('State', inS ? STAGES[st].n : 'Awake') + row('Sleep cycle', inS ? cyc + ' of ' + Math.ceil(S.sleepH / 1.5 - 0.01) : '—', 'ok', true) + row('Body temperature', tempAt(h).toFixed(2) + ' °C', inWocl(h) ? 'bad' : 'ok');
  }
  if (S.mode === 'duty') {
    const D = C.duty, c = creditAt(D.curve, h - D.s0), on = h >= D.repA && h <= D.end, al = alertness(h, c);
    return row('Clock (home time)', hhmm(h)) + row('Sleep credit', c >= 0 ? f1(c) : 'Debt ' + f1(-c) + ' h', c < 0 ? 'bad' : c < 4 ? 'ok' : 'good') +
      row('On duty', on ? hm(h - D.repA) : h < D.repA ? 'in ' + hm(D.repA - h) : 'Off') + row('Alertness', al + ' %', al < 35 ? 'bad' : al < 60 ? 'ok' : 'good') + row('WOCL', inWocl(h) ? 'Yes' : 'No', inWocl(h) ? 'bad' : 'ok', true);
  }
  const v = bacAt(h), drunk = EVES[S.eve].d.filter(d => d.t <= h).reduce((s, d) => s + DRINKS[d.k].u, 0);
  return row('Clock', hhmm(h)) + row('Blood alcohol', v.toFixed(2) + ' ‰', v > BAC_LIMIT ? 'bad' : v > 0.005 ? 'ok' : 'good') + row('Units so far', f1(drunk), 'ok', true) + row('Report in', h < S.frep ? hm(S.frep - h) : 'On duty');
}
function hudTitle() { return S.mode === 'jet' ? C.fx.F.n : S.mode === 'sleep' ? 'One night' : S.mode === 'duty' ? DUTIES[S.dutyK] ? DUTIES[S.dutyK].n : 'Duty day' : EVES[S.eve].n; }

/* ---------- Diagramme ---------- */
function chartBase(cvs) { const g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height); const cs = getComputedStyle(document.documentElement); return { g, ink: cs.getPropertyValue('--ar-text').trim() || TH.ink, muted: cs.getPropertyValue('--ar-muted').trim() || TH.muted, grid: cs.getPropertyValue('--ar-border').trim() || TH.grid }; }
function axes(cvs, o) {
  const { g, ink, muted, grid } = chartBase(cvs), W = cvs.width, H = cvs.height, L = o.L || 62, R = o.R || 16, Tp = o.Tp || 16, B = 40;
  const X = v => L + (v - o.x0) / (o.x1 - o.x0) * (W - L - R), Y = v => H - B - (v - o.y0) / (o.y1 - o.y0) * (H - B - Tp);
  g.font = `500 12px ${FONT}`; g.lineWidth = 1;
  for (const v of o.yt) { g.strokeStyle = grid; g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - R, Y(v)); g.stroke(); g.fillStyle = muted; g.textAlign = 'right'; g.fillText(o.yf ? o.yf(v) : v, L - 6, Y(v) + 4); }
  for (const v of o.xt) { g.fillStyle = muted; g.textAlign = 'center'; g.fillText(o.xf ? o.xf(v) : v, X(v), H - B + 18); }
  if (o.xl) { g.textAlign = 'right'; g.fillStyle = muted; g.fillText(o.xl, W - R, H - 5); }
  return { g, ink, muted, grid, X, Y, W, H, L, R, Tp, B };
}
const poly = (A, pts, c, w, dash) => { const g = A.g; g.strokeStyle = c; g.lineWidth = w || 2.6; g.setLineDash(dash || []); g.beginPath(); pts.forEach(([x, y], i) => { const px = A.X(x), py = A.Y(y); i ? g.lineTo(px, py) : g.moveTo(px, py); }); g.stroke(); g.setLineDash([]); };
const vline = (A, x, c, t, dash, top) => { const g = A.g; g.strokeStyle = c; g.lineWidth = 1.6; g.setLineDash(dash || [5, 4]); g.beginPath(); g.moveTo(A.X(x), A.Tp); g.lineTo(A.X(x), A.H - A.B); g.stroke(); g.setLineDash([]); if (t) { g.fillStyle = c; g.font = `700 12px ${FONT}`; const r = A.X(x) > A.W - 110; g.textAlign = r ? 'right' : 'left'; g.fillText(t, A.X(x) + (r ? -5 : 5), (top || A.Tp) + 12); } };
const hline = (A, y, c, t, dash) => { const g = A.g; g.strokeStyle = c; g.lineWidth = 1.6; g.setLineDash(dash || [5, 4]); g.beginPath(); g.moveTo(A.L, A.Y(y)); g.lineTo(A.W - A.R, A.Y(y)); g.stroke(); g.setLineDash([]); if (t) { g.fillStyle = c; g.font = `700 12px ${FONT}`; g.textAlign = 'left'; g.fillText(t, A.L + 6, A.Y(y) - 6); } };
const dot = (A, x, y, c) => { const g = A.g; g.fillStyle = c; g.strokeStyle = isDark() ? '#091327' : '#fff'; g.lineWidth = 2.5; g.beginPath(); g.arc(A.X(x), A.Y(y), 7, 0, TAU); g.fill(); g.stroke(); };
const band = (A, x0, x1, col) => { A.g.fillStyle = col; A.g.fillRect(A.X(x0), A.Tp, A.X(x1) - A.X(x0), A.H - A.B - A.Tp); };
const hTick = v => hhmm(v).slice(0, 2);
function drawJet() {
  const fx = C.fx, S0 = Math.abs(fx.shift), top = Math.max(2, S0 + 1), dmax = 8;
  const A = axes($('#jetCv'), { x0: 0, x1: dmax, y0: 0, y1: top, yt: [...Array(top + 1).keys()].filter(v => v % (top > 6 ? 2 : 1) === 0), yf: v => v + ' h', xt: [0, 1, 2, 3, 4, 5, 6, 7, 8], xf: v => v ? 'day ' + v : 'arrival', xl: '' });
  if (S0 > 1) {
    const pts = []; for (let d = 0; d <= dmax + 1e-9; d += 0.1) pts.push([d, Math.abs(lagAfter(fx, d))]);
    poly(A, pts, fx.dir === 'west' ? '#1d6fe0' : '#d9480f', 3);
    // Vergleich: die andere Richtung gestrichelt
    const other = fx.dir === 'west' ? ADAPT.east : ADAPT.west, p2 = []; for (let d = 0; d <= dmax + 1e-9; d += 0.1) p2.push([d, Math.max(0, S0 - other * d)]);
    poly(A, p2, A.muted, 1.6, [5, 4]);
    vline(A, fx.days, '#1d9e6a', 'Adapted ≈ ' + f1(fx.days) + ' d', [3, 3], 24);
  }
  dot(A, S.day, Math.abs(lagAfter(fx, S.day)), '#ffa62b');
  setOut('#jetCap', S0 > 1 ? `Solid: ${fx.dir === 'west' ? 'westbound, about 1.5 h per day' : 'eastbound, about 1 h per day'}. Dashed: the same ${S0} hours ${fx.dir === 'west' ? 'eastbound' : 'westbound'}, for comparison.` : 'Only one time zone: no real jet lag. The problem is the night without sleep.');
}
function drawHyp() {
  const segs = C.hyp, D = S.sleepH, A = axes($('#hypCv'), { x0: 0, x1: Math.max(8, Math.ceil(D)), y0: -0.4, y1: 4.4, yt: [0, 1, 2, 3, 4], yf: v => ['Awake', 'REM', 'Stage 1', 'Stage 2', 'Deep'][v], L: 70, xt: [...Array(Math.max(8, Math.ceil(D)) + 1).keys()], xf: v => hhmm(S.bed + v), xl: '' });
  // REM oben (wie im Lehrbuch: tiefer Schlaf unten)
  const yOf = st => [0, 1, 2, 3, 4][st];
  const g = A.g;
  // Zyklen als Bänder
  for (let c = 0; c * 1.5 < D; c++) if (c % 2) band(A, c * 1.5, Math.min(D, c * 1.5 + 1.5), isDark() ? 'rgba(255,255,255,0.04)' : 'rgba(14,27,44,0.04)');
  g.lineWidth = 3; g.lineJoin = 'round';
  segs.forEach((s, i) => {
    g.strokeStyle = STAGES[s.st].c; g.beginPath(); g.moveTo(A.X(s.a), A.Y(yOf(s.st))); g.lineTo(A.X(s.b), A.Y(yOf(s.st))); g.stroke();
    const n = segs[i + 1]; if (n) { g.strokeStyle = A.muted; g.lineWidth = 1.2; g.beginPath(); g.moveTo(A.X(s.b), A.Y(yOf(s.st))); g.lineTo(A.X(s.b), A.Y(yOf(n.st))); g.stroke(); g.lineWidth = 3; }
  });
  const h = clockAt(S.t); if (h >= S.bed && h <= S.bed + D) dot(A, h - S.bed, yOf(stageAt(segs, h - S.bed)), '#ffffff');
}
function drawDuty() {
  const D = C.duty, x0 = D.repA - 1, x1 = D.end + 0.5;
  const A = axes($('#dutyCv'), { x0, x1, y0: 0, y1: 100, yt: [0, 25, 50, 75, 100], yf: v => v + ' %', xt: (() => { const t = []; for (let h = Math.ceil(x0); h <= x1; h++) if (h % 2 === 0) t.push(h); return t; })(), xf: hTick, xl: '' });
  for (let h = Math.floor(x0); h < x1; h += 0.25) if (inWocl(h)) band(A, Math.max(x0, h), Math.min(x1, h + 0.25), 'rgba(224,54,75,0.14)');
  vline(A, D.repA, '#1d9e6a', 'Report', [3, 3]); vline(A, D.end, '#1d9e6a', 'End', [3, 3]);
  const cr = D.curve.filter(([t]) => t + D.s0 >= x0 && t + D.s0 <= x1).map(([t, c]) => [t + D.s0, clamp(c / 16 * 100, 0, 100)]);
  poly(A, cr, A.muted, 1.8, [5, 4]);
  poly(A, D.al, '#1d9e6a', 3);
  dot(A, D.min[0], D.min[1], D.min[1] < 35 ? '#e0364b' : '#d39b00');
  const h = clockAt(S.t); if (h >= D.repA && h <= D.end) dot(A, h, alertness(h, creditAt(D.curve, h - D.s0)), '#ffffff');
}
function drawBac() {
  const b = C.bac, x0 = 18, x1 = S.frep + 3, top = Math.max(0.6, Math.ceil((b.peak[1] + 0.15) * 5) / 5);
  const A = axes($('#bacCv'), { x0, x1, y0: 0, y1: top, yt: [0, 0.2, 0.4, 0.6, 0.8, 1, 1.2, 1.4, 1.6, 1.8, 2].filter(v => v <= top + 1e-9), yf: v => v.toFixed(1) + ' ‰', xt: (() => { const t = []; for (let h = 18; h <= x1; h += 2) t.push(h); return t; })(), xf: hTick, xl: '' });
  if (EVES[S.eve].d.length) band(A, S.frep - BOTTLE_H, S.frep, 'rgba(242,165,22,0.16)');
  hline(A, BAC_LIMIT, '#e0364b', '0.2 ‰');
  vline(A, S.frep, '#1d9e6a', 'Report', [3, 3]);
  poly(A, b.curve.filter(([t]) => t >= x0 && t <= x1), '#d98a00', 3);
  if (b.tLegal) dot(A, b.tLegal, BAC_LIMIT, '#1d9e6a');
  const h = clockAt(S.t); dot(A, clamp(h, x0, x1), bacAt(h), '#ffffff');
}

/* ---------- Tabellen und Urteile ---------- */
const setOut = (id, v) => { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; };
const setV = (id, cls, html) => { const e = $(id); e.className = 'verdict' + (cls ? ' ' + cls : ''); if (e.innerHTML !== html) e.innerHTML = html; };
function tbl(rows) { return rows.map(r => `<tr${r.cls ? ` class="${r.cls}"` : ''}><td>${r[0]}</td><td>${r[1]}</td></tr>`).join(''); }
function panelJet() {
  const fx = C.fx, z = Math.abs(fx.shift);
  setOut('#jetTbl', tbl([
    ['Time zones crossed', z + (fx.shift ? (fx.dir === 'west' ? ' · westbound' : ' · eastbound') : '')],
    ['Departure', `${hhmm(fx.F.dep)} ${fx.A.n} time`], ['Block time', hm(fx.F.block)],
    ['Arrival, local time', hhmm(fx.arrLocal)], ['Arrival, body clock', hhmm(fx.arrBody) + (inWocl(fx.arrBody) ? ' <small>in the WOCL</small>' : '')],
    ['Body clock must', fx.dir === 'west' ? `go ${z} h <b>later</b> (delay)` : z > 1 ? `go ${z} h <b>earlier</b> (advance)` : 'hardly move'],
    ['Adaptation', z > 1 ? `≈ ${fx.rate} h per day · ${f1(fx.days)} days` : '—', ],
  ]));
  setOut('#dayOut', S.day ? S.day + (S.day === 1 ? ' day' : ' days') : 'Arrival day');
  const lag = Math.abs(lagAfter(fx, S.day));
  if (z <= 1) setV('#jetV', 'warn', `<b>No jet lag</b>, but a night in the air: the crew arrives tired after flying through the WOCL. Sleep, not adaptation, is the problem.`);
  else if (lag < 0.25) setV('#jetV', '', `<b>Adapted.</b> After about ${f1(fx.days)} days the body clock runs on ${fx.B.n} time.`);
  else setV('#jetV', fx.dir === 'east' ? 'bad' : 'warn', `Body clock still <b>${f1(lag)} h ${fx.shift > 0 ? 'behind' : 'ahead of'}</b> local time. ${fx.dir === 'east' ? 'Eastbound: you must sleep when your body thinks it is afternoon.' : 'Westbound: you wake very early and are tired in the local evening.'}`);
  $('#daySl').value = S.day;
}
function panelSleep() {
  const m = stageMinutes(C.hyp), tot = S.sleepH * 60, pct = v => Math.round(v / tot * 100) + ' %';
  setOut('#sleepTbl', `<tr><th>Stage</th><th>Minutes</th></tr>` + [4, 3, 2, 1, 0].filter(k => m[k] > 0.5 || k > 0).map(k => `<tr><td><i class="st" style="--c:${STAGES[k].c}"></i>${STAGES[k].n}</td><td>${Math.round(m[k])} min · ${pct(m[k])}</td></tr>`).join('') + `<tr class="sum"><td>Credits earned</td><td>${fmt(Math.min(16, S.sleepH * 2))} of 16</td></tr>`);
  setOut('#bedOut', hhmm(S.bed)); setOut('#slpOut', hm(S.sleepH));
  $('#bedSl').value = S.bed; $('#slpSl').value = S.sleepH; $('#alcBtn').checked = S.alc;
  const cr = Math.min(16, S.sleepH * 2);
  if (S.alc) setV('#sleepV', 'bad', `<b>Alcohol:</b> fast asleep, but REM is suppressed in the first half and the sleep breaks up towards morning. The night is less refreshing than its ${f1(S.sleepH)} hours suggest.`);
  else if (cr < 16) setV('#sleepV', 'warn', `<b>${f1(cr)} credits:</b> enough for ${f1(cr)} hours awake. A 16-hour day ends ${f1(16 - cr)} hours in debt.`);
  else setV('#sleepV', '', `<b>16 credits:</b> the maximum. ${S.sleepH > 8 ? 'Sleeping longer than 8 hours does not add more.' : 'Enough for 16 hours awake.'}`);
}
function panelDuty() {
  const D = C.duty;
  setOut('#dsOut', hm(D.dSleep) + ` · up ${hhmm(D.wake)}`); setOut('#repOut', hhmm(D.rep)); setOut('#durOut', hm(D.dur)); setOut('#napOut', D.dNap ? hm(D.dNap) : 'None');
  $('#dsSl').value = D.dSleep; $('#repSl').value = D.rep; $('#durSl').value = D.dur; $('#napSl').value = D.dNap;
  $$('#dutySeg [data-d]').forEach(b => b.setAttribute('aria-pressed', b.dataset.d === S.dutyK));
  setOut('#dutyTbl', tbl([
    ['Sleep credit at report', D.credRep >= 0 ? f1(D.credRep) : 'debt ' + f1(-D.credRep) + ' h'],
    ['Awake at the end of duty', hm(D.awake)],
    ['Sleep credit at the end', D.credEnd >= 0 ? f1(D.credEnd) : '<span style="color:var(--ar-bad)">debt ' + f1(-D.credEnd) + ' h</span>'],
    ['Duty in the WOCL', D.wocl ? hm(D.wocl) : 'none'],
    ['Lowest alertness', `${D.min[1]} % at ${hhmm(D.min[0])}`],
  ]));
  if (D.credEnd < 0 && D.wocl) setV('#dutyV', 'bad', `<b>Worst case:</b> sleep debt and the WOCL together at ${hhmm(D.min[0])}. Brief the approach early, use controlled rest in the cruise if the operator allows it, cross-check closely.`);
  else if (D.credEnd < 0) setV('#dutyV', 'warn', `<b>Sleep debt</b> of ${f1(-D.credEnd)} h at the end of the duty. A nap before the duty would cover it.`);
  else if (D.wocl) setV('#dutyV', 'warn', `<b>${hm(D.wocl)} in the WOCL.</b> Enough credit, but the body clock is at its low point.`);
  else setV('#dutyV', '', `<b>In credit</b> to the end of the duty and outside the WOCL.`);
}
const MEDS = [
  ['Antihistamine', 'Hay fever, allergy, travel sickness: drowsiness and slow reactions, even «non-drowsy» types', 'Not fit', ''],
  ['Nasal decongestant', 'Fast heart rate, nervousness, poor sleep; may wear off in the descent', 'Not fit', ''],
  ['Cold and flu remedy', 'A painkiller, decongestant, antihistamine and caffeine in one; the cold itself is the problem', 'Not fit', ''],
  ['Codeine or sleeping tablet', 'Sedation, effects into the next day; with alcohol much stronger', 'Not fit', ''],
  ['Paracetamol, ibuprofen', 'Normal doses usually acceptable, but they hide fever and the illness behind it', 'Ask AME', 'warn'],
  ['Any medicine not used before', 'Aero-medical advice first and a ground trial of at least 24 hours', 'Ask AME', 'warn'],
];
function panelFit() {
  const b = C.bac, rep = S.frep;
  setOut('#frepOut', hhmm(rep));
  $('#frepSl').value = rep;
  $$('#eveSeg [data-e]').forEach(x => x.setAttribute('aria-pressed', x.dataset.e === S.eve));
  const none = !EVES[S.eve].d.length;
  setOut('#fitTbl', tbl(none ? [['Units', '0'], ['Blood alcohol at report', '0.00 ‰']] : [
    ['Units', f1(b.units) + ` <small>(${(b.units * 8).toFixed(0)} g alcohol)</small>`],
    ['Peak', `${b.peak[1].toFixed(2)} ‰ at ${hhmm(b.peak[0])}`],
    ['Last drink finished', hhmm(b.last)],
    ['8-hour rule', `${f1(b.gap)} h before report`],
    ['Down to 0.2 ‰', b.tLegal ? hhmm(b.tLegal) : 'never above'],
    ['All alcohol gone', b.tZero ? hhmm(b.tZero) : '—'],
    ['At report ' + hhmm(rep), b.bacRep.toFixed(2) + ' ‰'],
  ]));
  if (none) setV('#fitV', '', '<b>Fit:</b> no alcohol. Sleep, medicines and illness still count.');
  else if (b.okBac && b.okGap) setV('#fitV', 'warn', `<b>Legal</b>: ${b.bacRep.toFixed(2)} ‰ and ${f1(b.gap)} h since the last drink. Hangover, poor REM sleep and a disturbed balance organ can still impair you.`);
  else setV('#fitV', 'bad', `<b>Not fit to report at ${hhmm(rep)}</b>: ${[!b.okBac ? `${b.bacRep.toFixed(2)} ‰ is above 0.2 ‰ (legal at ${hhmm(b.tLegal)})` : '', !b.okGap ? `only ${f1(b.gap)} h since the last drink (8 h at ${hhmm(b.last + 8)})` : ''].filter(Boolean).join('; ')}. The later time decides.`);
}

/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function updCall() {
  let c = null; const h = clockAt(S.t);
  if (S.mode === 'jet') {
    const fx = C.fx, utc = fx.depUTC + S.t / SPH;
    if (S.t >= TL.T - 0.02) c = { k: fx.dir === 'east' && Math.abs(fx.shift) > 1 ? 'red' : 'blue', s: 'Arrived in ' + fx.B.n, b: `${hhmm(fx.arrLocal)} local · body clock ${hhmm(fx.arrBody)}` };
    else if (inWocl(utc + fx.A.utc) && S.t > 0.05) c = { k: 'red', s: 'Body clock', b: 'In the window of circadian low' };
  } else if (S.mode === 'sleep') {
    if (h >= S.bed && h < S.bed + S.sleepH) { const st = stageAt(C.hyp, h - S.bed), k = STAGES[st]; c = { k: st === 4 ? 'blue' : st === 1 ? 'pink' : st === 0 ? 'amber' : 'blue', s: 'Asleep', b: k.n + (st === 4 ? ': body recovers' : st === 1 ? ': brain sorts memories' : '') }; }
  } else if (S.mode === 'duty') {
    const D = C.duty, cr = creditAt(D.curve, h - D.s0);
    if (h >= D.repA && h <= D.end) {
      if (inWocl(h) && cr < 0) c = { k: 'red', s: 'Danger', b: 'WOCL and sleep debt together' };
      else if (inWocl(h)) c = { k: 'red', s: 'On duty', b: 'Window of circadian low' };
      else if (cr < 0) c = { k: 'amber', s: 'On duty', b: 'Sleep debt: ' + f1(-cr) + ' h' };
    } else if (D.nap && h >= D.nap.a && h < D.nap.b) c = { k: 'pink', s: 'Before the duty', b: 'Nap: +2 credits per hour' };
  } else {
    const v = bacAt(h), b = C.bac;
    if (EVES[S.eve].d.some(d => h >= d.t && h < d.t + 0.4)) c = { k: 'amber', s: 'Drink', b: f1(EVES[S.eve].d.filter(d => d.t <= h).reduce((s, d) => s + DRINKS[d.k].u, 0)) + ' units so far' };
    else if (Math.abs(h - S.frep) < 0.4) c = b.okBac && b.okGap ? { k: 'green', s: 'Report', b: 'Legal: ' + v.toFixed(2) + ' ‰' } : { k: 'red', s: 'Report', b: 'Not fit to fly' };
    else if (v > BAC_LIMIT) c = { k: 'amber', s: 'Blood alcohol', b: v.toFixed(2) + ' ‰, falling 0.15 ‰ per hour' };
  }
  const key = c ? c.k + c.b : '';
  if (callEl._k === key) return; callEl._k = key;
  callEl.className = c ? 'on ' + c.k : ''; callEl.innerHTML = c ? `<small>${c.s}</small><b>${c.b}</b>` : '';
}

/* ---------- Legende im Bild ---------- */
function legendHtml() {
  if (S.mode === 'sleep' || S.mode === 'duty') return [4, 3, 2, 1].map(k => `<span><i style="--c:${STAGES[k].c}"></i>${STAGES[k].n}</span>`).join('') + `<span><i style="--c:linear-gradient(90deg,#2f6bff,#ff8a2b)"></i>Body temperature</span><span><i style="--c:${COL.wocl}"></i>WOCL</span>` + (S.mode === 'duty' ? `<span><i style="--c:${COL.duty}"></i>Duty</span>` : '');
  if (S.mode === 'fit') return `<span><i style="--c:#ffc233"></i>Blood alcohol</span><span><i style="--c:#ff5a6a"></i>0.2 ‰ limit</span><span><i style="--c:${COL.alc}"></i>8 hours before report</span><span><i style="--c:${COL.duty}"></i>Duty</span>`;
  return '';
}

/* ---------- Bedienung ---------- */
$('#flightSeg').innerHTML = Object.entries(FLIGHTS).map(([k, f]) => `<button type="button" data-f="${k}">${f.n}<small>${f.s}</small></button>`).join('');
$$('#flightSeg [data-f]').forEach(b => b.addEventListener('click', () => act('flight:' + b.dataset.f)));
$('#daySl').addEventListener('input', e => { S.day = +e.target.value; if (S.mode !== 'jet') setMode('jet'); S.t = TL.T; S.play = false; changed(); syncUi(); });
$('#zoneBtn').addEventListener('change', e => { S.zones = e.target.checked; earthU.uZones.value = S.zones ? 1 : 0; changed(); });
$('#bedSl').addEventListener('input', e => { S.bed = +e.target.value; refresh(); syncUi(); });
$('#slpSl').addEventListener('input', e => { S.sleepH = +e.target.value; refresh(); syncUi(); });
$('#alcBtn').addEventListener('change', e => { S.alc = e.target.checked; refresh(); syncUi(); });
$('#dutySeg').innerHTML = Object.entries(DUTIES).map(([k, d]) => `<button type="button" data-d="${k}">${d.n}<small>${d.s}</small></button>`).join('');
$$('#dutySeg [data-d]').forEach(b => b.addEventListener('click', () => act('duty:' + b.dataset.d)));
const dutySl = (id, k) => $(id).addEventListener('input', e => { S[k] = +e.target.value; S.dutyK = ''; refresh(); syncUi(); });
dutySl('#dsSl', 'dSleep'); dutySl('#repSl', 'rep'); dutySl('#durSl', 'dur'); dutySl('#napSl', 'dNap');
$('#eveSeg').innerHTML = Object.entries(EVES).map(([k, e]) => `<button type="button" data-e="${k}">${e.n}<small>${e.s}</small></button>`).join('');
$$('#eveSeg [data-e]').forEach(b => b.addEventListener('click', () => act('eve:' + b.dataset.e)));
$('#frepSl').addEventListener('input', e => { S.frep = +e.target.value; refresh(); syncUi(); });
$('#medList').innerHTML = MEDS.map(([a, b, c, k]) => `<div class="med"><b>${a}</b><em class="${k}">${c}</em><small>${b}</small></div>`).join('');
$('#stLegend').innerHTML = [4, 3, 2, 1, 0].map(k => `<span><i class="bx" style="--c:${STAGES[k].c}"></i>${STAGES[k].n}</span>`).join('');
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && S.t >= TL.T - 0.05) setTime(0); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#restartBtn').addEventListener('click', () => { setTime(0); S.play = true; syncUi(); });
const tSl = $('#tSl');
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  $$('#flightSeg [data-f]').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === S.flight));
  $('#zoneBtn').checked = S.zones; earthU.uZones.value = S.zones ? 1 : 0;
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  tSl.max = TL.T || 1; tSl.value = S.t;
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  setOut('#hudT', hudTitle());
  const lg = $('#legend'), lh = legendHtml(); lg.hidden = !lh; if (lg._h !== lh) { lg._h = lh; lg.innerHTML = lh; }
  panelJet(); panelSleep(); panelDuty(); panelFit();
  uiDirty = true; lastPanel = 0;
}
function buildInfo() {
  const sp = [['Body temperature', '36.3 °C ~05:00 · 37.3 °C ~19:00'], ['WOCL (EASA)', '02:00–05:59'], ['Free-running rhythm', '≈ 25 hours'], ['Strongest zeitgeber', 'daylight'],
    ['Sleep cycle', '≈ 90 min · 4–6 a night'], ['REM sleep', '20–25 % · longer towards morning'], ['Sleep credit', '+2 per hour asleep · −1 awake · max 16'],
    ['Adaptation westbound', '≈ 1.5 h per day'], ['Adaptation eastbound', '≈ 1 h per day'], ['Rule of thumb', '1 day per time zone'],
    ['Alcohol limits (EU)', '0.2 ‰ · 8 h before report'], ['Alcohol elimination', '0.15 ‰ per hour'], ['One unit (UK)', '10 ml · 8 g alcohol'], ['New medicine', 'AME + 24 h ground trial']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; });
  dirty = true; uiDirty = true; requestAnimationFrame(evMarks);
}
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); changed(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });

/* ---------- Bildschleife ---------- */
const GLOBE = [earth, clouds, halo, routeT, routeDoneT, trailT];
const DIAL_LINES = [dialLines, handT];
let last = performance.now(), lastUi = 0, clT = 0, lastFollow = null;
function drawPanels(now) {
  if (now - lastPanel < (S.play ? 250 : 600)) return; lastPanel = now;
  const vis = n => !$(`[data-panel=${n}]`).hidden;
  if (vis('jet')) drawJet();
  if (vis('sleep')) drawHyp();
  if (vis('duty')) drawDuty();
  if (vis('fit')) drawBac();
}
function tick(now) {
  requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (S.play && TL.T > 0) { S.t = Math.min(TL.T, S.t + dt); if (S.t >= TL.T) { S.play = false; syncUi(); } uiDirty = true; }
  const dial = isDial();
  GLOBE.forEach(o => { o.visible = !dial; }); DIAL.visible = dial; DIAL_LINES.forEach(o => { o.visible = dial; });
  BANK.visible = S.mode === 'sleep' || S.mode === 'duty';
  tempWall.visible = S.mode !== 'fit'; tempTop.visible = dial && S.mode !== 'fit';
  if (dial) {
    sunL.position.set(2, 6, 4);
    const h = clockAt(S.t);
    setHand(h, S.mode === 'fit' ? 0.01 + bacAt(h) * 0.26 : undefined);
    if (S.mode === 'duty') setBank(creditAt(C.duty.curve, h - C.duty.s0));
    if (S.mode === 'sleep') setBank(sleepBank(h));
  } else {
    placeFlight(); plane.updateMatrixWorld(); updTrails(); JET.lights(now / 1000);
  }
  updHalo(now / 1000);
  clT += dt; cloudU.uT.value = clT * 0.002; cloudU.uWind.value.set(0.4, 0, 0.2);
  if (S.view === 'chase' && !dial && curSt) {
    const p = plane.position;
    if (tw) { const c = camPose('chase'); tw.p1 = c.p; tw.t1 = c.t; }
    else if (lastFollow) { const d = p.clone().sub(lastFollow); camera.position.add(d); controls.target.add(d); }
    lastFollow = p.clone();
  } else lastFollow = null;
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.up.copy(dial ? tw.up : controls.target.clone().normalize());
    if (u >= 1) { tw = null; if (S.view === 'chase') lastFollow = plane.position.clone(); } camera.lookAt(controls.target);
  } else controls.update();
  const cd = camera.position.distanceTo(controls.target); camera.near = clamp(cd * 0.02, 0.0005, 0.3); camera.far = 3000; camera.updateProjectionMatrix();
  cloudU.uA.value = lerp(0.5, 0.28, smooth(camera.position.length() - RE, 1, 8));
  if (now - lastUi > 200 || uiDirty) {
    lastUi = now; uiDirty = false;
    setOut('#hudT', hudTitle());
    const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; }
    const tt = dial ? hhmm(clockAt(S.t)) : hmS(S.t / SPH); setOut('#tOut', tt);
    if (document.activeElement !== tSl) tSl.value = S.t;
    if (dial) updDialLabels(); else updClockLabels();
  }
  drawPanels(now);
  renderer.render(scene, camera); updLabels();
  updCall();
  const hint = $('#hint'); if (callEl.classList.contains('on')) hint.classList.add('gone');
}
// Schlafguthaben im Teil «Sleep»: um 18:00 noch 5 Punkte (seit 07:00 wach), in der Nacht +2 pro Stunde, danach −1
function sleepBank(h) {
  let c = 5 - (Math.min(h, S.bed) - 18);
  if (h > S.bed) c = Math.min(16, c + 2 * (Math.min(h, S.bed + S.sleepH) - S.bed));
  if (h > S.bed + S.sleepH) c -= h - (S.bed + S.sleepH);
  return c;
}

/* ---------- Los ---------- */
const TAB_MODE = { jet: 'jet', sleep: 'sleep', duty: 'duty', fit: 'fit' };
S.dutyK = 'night'; Object.assign(S, (({ wake, dSleep, rep, dur, dNap }) => ({ wake, dSleep, rep, dur, dNap }))(DUTIES.night));
buildInfo(); applyTheme(); refresh(); buildLessons();
Rahmen.init({ onTab: n => { if (TAB_MODE[n] && S.mode !== TAB_MODE[n]) { setMode(TAB_MODE[n]); S.play = true; } syncUi(); changed(); }, onLayout: resize });
setMode('jet', 'all'); go('all', true); syncUi(); resize();
setTimeout(() => $('#hint').classList.add('gone'), 7000);
requestAnimationFrame(t => { last = t; tick(t); });
// Nur mit «?debug» in der Adresse: Zustand und Kamera für automatische Prüfungen
if (/[?&]debug\b/.test(location.search)) window.__dbg = { S, C, TL: () => TL, camera, controls, plane, go, setMode, refresh, act, syncUi, V, openLesson: k => openLesson(k) };
