// Abläufe: aus den Rechnungen die Spur für die Zeitleiste (Start, Steigflug, Landung), Marken und Zeichen im Bild,
// und das Flugzeug an die Stelle zur Zeit S.t setzen.
let TO = null;   // Startberechnung für die eingestellten Bedingungen (VR, V2, V1-Bereich, Kurven)
let RUN = null;  // { kind, tr, ev, T, d (Strecken), ... }
let toKey = '';
function condKey() { const c = S.c; return [c.m, c.oat, c.elev, c.wind, c.slope, c.wet, c.flap].join('/'); }
function ensureTO() { const k = condKey(); if (k !== toKey) { toKey = k; TO = P.takeoff(S.c); } return TO; }
function v1Now() {
  const t = ensureTO();
  if (!t.range) return clamp(t.balV1, t.loV1, t.hiV1);
  if (S.v1 === 'lo') return t.range[0]; if (S.v1 === 'hi') return t.range[1];
  return clamp(Math.round(t.balV1), t.range[0], t.range[1]);
}
const SC_T = { aeo: 'All engines', go: 'Engine fails at V1, continue', stop: 'Engine fails before V1, stop', late: 'Engine fails after V1, crew stops', vmcg: 'Engine fails below VMCG' };

/* ---------- Start ---------- */
function buildTakeoff() {
  const t = ensureTO(), c = S.c, v1 = v1Now(), vr = Math.max(t.vr, v1), scr = c.wet ? 15 : 35;
  const d = P.distances(c, v1, vr, t.B), vef = d.vef, hEnd = 420 * FT;
  let R, lat = null;
  if (S.sc === 'aeo') R = P.run(c, { go: true, vr, v1, screen: 35, hEnd, tMin: 0 });
  else if (S.sc === 'go') R = P.run(c, { vef, go: true, vr, screen: scr, hEnd });
  else if (S.sc === 'stop') R = P.run(c, { vef: vef - 4, go: false, vr });
  else if (S.sc === 'late') R = P.run(c, { vef: v1 + 5, go: false, vr });
  else { R = P.run(c, { vef: P.AC.vmcg - 14, go: false, vr, react: 3.2 }); lat = true; }
  const tr = R.tr;
  // seitliche Abweichung unter VMCG: das Seitenruder reicht nicht, das Flugzeug dreht zum ausgefallenen Triebwerk (links)
  const fe = P.evOf(R, 'fail');
  for (const s of tr) { s.z = 0; s.yaw = 0; }
  if (lat && fe) { let vz = 0, z = 0; for (let i = 0; i < tr.length; i++) { const s = tr[i], u = s.t - fe.t, dt = i ? s.t - tr[i - 1].t : 0; if (u > 0) { const a = u < 3.2 ? -1.45 : 0; vz = u < 3.2 ? vz + a * dt : vz * Math.max(0, 1 - dt / 1.6); z += vz * dt; } s.z = z; s.yaw = Math.atan2(-vz, Math.max(3, s.gs)); s.rud = u > 0.4 ? 1 : 0; } }
  for (const s of tr) if (s.rud === undefined) s.rud = fe && s.t > fe.t + 0.5 && s.thr[0] < 0.5 && S.sc !== 'stop' && S.sc !== 'late' ? clamp((s.thr[1] - s.thr[0]) * 0.55, 0, 0.6) * smooth(s.t - fe.t, 0.5, 2) : fe && s.t > fe.t + 0.5 && s.thr[1] > 0.2 ? 0.4 * s.thr[1] : 0;
  // Ereignisse für Marken und Liste
  const E = [], ev = k => P.evOf(R, k);
  const sp = t.sp;
  if (fe) E.push({ k: 'fail', t: fe.t, x: fe.x, c: 'red', b: 'Engine failure', s: `V<sub>EF</sub> ${kt(fe.v)}` });
  const e1 = ev('v1'); if (e1) E.push({ k: 'v1', t: e1.t, x: e1.x, c: S.sc === 'late' ? 'red' : '', b: S.sc === 'stop' || S.sc === 'late' || S.sc === 'vmcg' ? (S.sc === 'vmcg' ? 'Stop: aircraft leaves the centreline' : S.sc === 'late' ? 'Crew stops, after V1' : 'Stop: first action at V1') : 'V1', s: kt(e1.v) });
  const er = ev('vr'); if (er) E.push({ k: 'vr', t: er.t, x: er.x, c: '', b: 'Rotate', s: `V<sub>R</sub> ${kt(er.v)}` });
  const el = ev('lof'); if (el) E.push({ k: 'lof', t: el.t, x: el.x, c: '', b: 'Lift-off', s: `V<sub>LOF</sub> ${kt(el.v)}` });
  const es = ev('screen'); if (es) E.push({ k: 'screen', t: es.t, x: es.x, c: 'grn', b: (S.sc === 'go' ? scr : 35) + ' ft', s: `${kt(es.v)} · ${fm(es.x)}` });
  const eg = ev('gear'); if (eg && eg.x > 0) E.push({ k: 'gear', t: eg.t, x: eg.x, c: '', b: 'Positive climb, gear up', s: '' });
  const est = ev('stopped'); if (est) E.push({ k: 'stopped', t: est.t, x: est.x, c: est.x > DL.asda ? 'red' : 'grn', b: est.x > DL.asda ? 'Stopped beyond the ASDA' : 'Stopped', s: fm(est.x) });
  E.sort((a, b) => a.t - b.t);
  RUN = { kind: 'to', R, tr, T: R.T, E, d, v1, vr, v2: t.v2, sp, scr, fe };
}

/* ---------- Steigflug nach dem Start ---------- */
function buildClimb() {
  const t = ensureTO(), c = Object.assign({}, S.c), v1 = v1Now(), vr = Math.max(t.vr, v1), oei = S.cl === 'oei';
  const d = P.distances(c, v1, vr, t.B);
  const R = oei ? P.run(c, { vef: d.vef, go: true, vr, screen: 35 }) : P.run(c, { go: true, vr, screen: 35, hEnd: 35 * FT });
  const tr = R.tr.map(s => Object.assign({}, s, { z: 0, yaw: 0, rud: oei && s.thr[0] < 0.5 ? 0.35 : 0, fl: P.FLAP[c.flap].idx }));
  const last = tr[tr.length - 1], x0 = last.x;
  const cl = P.climb(c, x0, oei ? 1 : 2);
  // Zeit entlang der Segmente aus der Grundgeschwindigkeit; Fahrwerk im 1. Segment, Klappen im 3.
  const sq = Math.sqrt(P.atm(c.elev, c.oat).sigma), wind = c.wind * KT;
  let tt = last.t; const fl0 = P.FLAP[c.flap].idx;
  const EV = [];
  for (const s of cl.seg) {
    const v0 = s.k === 4 ? cl.vfto : s.k === 3 ? cl.v2 + (oei ? 0 : 10) : cl.v2 + (oei ? 0 : 10), v1k = s.k === 3 ? cl.vfto : v0;
    const vm = (v0 + v1k) / 2 * KT / sq - wind, dur = (s.x1 - s.x0) / Math.max(20, vm), n = Math.max(2, Math.ceil(dur));
    EV.push({ seg: s.k, t: tt, x: s.x0, h: s.h0 });
    for (let i = 1; i <= n; i++) {
      const u = i / n, x = s.x0 + (s.x1 - s.x0) * u, h = s.h0 + (s.h1 - s.h0) * u, v = v0 + (v1k - v0) * u, g = Math.atan(s.g) / DEG;
      tr.push({ t: tt + dur * u, x, h, v, gs: v * KT / sq - wind, th: s.k === 3 ? 4.5 - u * 2 : g + (s.k === 4 ? 4 : 7), gam: s.k === 3 ? 0 : g, thr: oei ? [0, s.k === 4 ? 0.9 : 1] : [s.k === 4 ? 0.9 : 1, s.k === 4 ? 0.9 : 1], brk: 0, spd: 0,
        gear: s.k === 1 ? Math.max(0, last.gear - u) : 0, z: 0, yaw: 0, rud: oei ? 0.3 : 0, fl: s.k === 3 ? fl0 * (1 - u) : s.k === 4 ? 0 : fl0 });
    }
    tt += dur;
  }
  for (let i = 0; i < R.tr.length; i++) tr[i].fl = fl0;
  RUN = { kind: 'climb', R, tr, T: tt, cl, d, oei, x0, segEv: EV, v1, vr, v2: t.v2 };
}

/* ---------- Landung ---------- */
function buildLanding() {
  const c = Object.assign({}, S.c, { m: S.lm, wind: S.lwind, wet: S.lwet, slope: S.c.slope });
  const L = P.landing(c, S.ld), sq = Math.sqrt(P.atm(c.elev, c.oat).sigma), wind = c.wind * KT;
  // Endanflug davor: 3°, ab 420 ft über der Piste, VREF + 5 kt bis 50 ft
  const tr = [], h0 = 420 * FT, xs = -(h0 - 50 * FT) / Math.tan(3 * DEG), va = L.vref + 5, gsA = va * KT / sq - wind, Ta = -xs / gsA;
  for (let i = 0; i <= 40; i++) { const u = i / 40, x = xs * (1 - u); tr.push({ t: Ta * u, x: RW.thr + x, h: 50 * FT - x * Math.tan(3 * DEG), v: va - 5 * u, gs: gsA, th: 2.5, gam: -3, thr: [0.35, 0.35], brk: 0, spd: 0, rev: 0, gear: 1, z: 0, yaw: 0, rud: 0, fl: 6 }); }
  for (const s of L.tr) tr.push(Object.assign({}, s, { t: s.t + Ta, x: s.x + RW.thr, z: 0, yaw: 0, rud: 0, fl: 6, thr: [s.rev ? 0.6 : 0.05, s.rev ? 0.6 : 0.05] }));
  const E = [{ k: 'thr', t: Ta, x: RW.thr, c: '', b: 'Threshold at 50 ft', s: `V<sub>REF</sub> ${kt(L.vref)}` }];
  const td = P.evOf(L, 'td'), st = P.evOf(L, 'stopped');
  if (td) E.push({ k: 'td', t: td.t + Ta, x: td.x + RW.thr, c: '', b: 'Touch-down', s: `${fm(td.x)} after the threshold` });
  if (st) E.push({ k: 'stopped', t: st.t + Ta, x: st.x + RW.thr, c: st.x <= DL.lda ? 'grn' : 'red', b: 'Stopped', s: `${fm(st.x)} from 50 ft` });
  RUN = { kind: 'ldg', L, tr, T: tr[tr.length - 1].t, E, Ta, c };
}

function recompute() {
  if (S.mode === 'to') buildTakeoff(); else if (S.mode === 'climb') buildClimb(); else if (S.mode === 'ldg') buildLanding();
  S.t = clamp(S.t, 0, RUN ? RUN.T : 0);
  buildOverlays(); changed();
}

/* ---------- Zeichen zum Ablauf ---------- */
const PH_C = s => s.brk > 0.05 ? C.stop : s.h > 0.2 ? C.air : s.thr[0] < 0.5 ? C.oei : C.aeo;
function trPath(tr, upTo, yOff) {
  const L = []; let cur = null;
  for (const s of tr) { if (upTo !== undefined && s.t > upTo) break; const c = PH_C(s), p = V(s.x, Math.max(0.35, s.h + (yOff || 0)), s.z || 0);
    if (!cur || cur.c !== c) { if (cur) cur.p.push(p); cur = { p: [p], c, a: 0.95 }; L.push(cur); } else cur.p.push(p); }
  if (upTo !== undefined) { const s = P.at(tr, upTo); if (s && cur) cur.p.push(V(s.x, Math.max(0.35, s.h + (yOff || 0)), s.z || 0)); }
  return L;
}
let doneT = -1;
function buildOverlays() {
  buildDecl();
  const R = RUN, toM = S.mode === 'to', clM = S.mode === 'climb', ldM = S.mode === 'ldg';
  clearM.visible = clearL.visible = toM && S.decl;
  // ganzer Weg schwach
  tubeGeo(R ? trPath(R.tr).map(l => Object.assign(l, { a: 0.28 })) : [], pathAll.geometry);
  doneT = -1;
  // Marken
  for (const m of MARKS) m.on = false;
  const ML = [];
  if (R && (toM || ldM)) R.E.forEach((e, i) => { if (i >= MARKS.length) return; const m = MARKS[i], s = P.at(R.tr, e.t), z = -RW.H - 8, top = Math.max(14, s.h + 10);
    m.on = true; m.t = e.t; m.p.set(e.x, top + 2, z); setLabel(m.o, `${e.b}${e.s ? `<br><small>${e.s}</small>` : ''}`, undefined, 'lbl v ' + (e.c || '').trim());
    ML.push({ p: [V(e.x, 0.2, z), V(e.x, top, z)], c: e.c === 'red' ? C.bad : e.c === 'grn' ? C.ok : '#0b2350', a: 0.9 }); ML.push({ p: [V(e.x, 0.3, z), V(e.x, 0.3, RW.H)], c: '#ffffff', a: 0.5, dash: 8 }); });
  tubeGeo(ML, markL.geometry);
  // gebrauchte Strecke links (gestrichelt bis zum Stand, dann voll)
  const RL = []; REQ.forEach(r => { r.on = false; });
  if (R && toM) {
    const d = R.d, z0 = -RW.H - 30;
    let req = null;
    if (S.sc === 'aeo') { const scr = R.E.find(e => e.k === 'screen'); if (scr) req = { n: '115 % of the all-engines distance', v: 1.15 * scr.x, avail: DL.toda, t: scr.t }; }
    else if (S.sc === 'go') { const scr = R.E.find(e => e.k === 'screen'); if (scr) req = { n: `Take-off distance, one engine, to ${R.scr} ft`, v: scr.x, avail: DL.toda, t: scr.t }; }
    else { const st = R.E.find(e => e.k === 'stopped'), v1ms = (R.E.find(e => e.k === 'v1') || { s: '' }); if (st) req = { n: S.sc === 'stop' ? 'Accelerate-stop distance + 2 s at V1' : 'Distance used to stop', v: st.x + (S.sc === 'stop' ? 2 * R.v1 * KT : 0), avail: DL.asda, t: st.t }; }
    if (req) { const ok = req.v <= req.avail + 0.5, c = ok ? C.ok : C.bad;
      RL.push({ p: seg(V(0, 1, z0), V(req.v, 1, z0), 40), c, a: 0.95 }, { p: [V(0, 0.1, z0), V(0, 4, z0)], c }, { p: [V(req.v, 0.1, z0), V(req.v, 4, z0)], c });
      REQ[0].on = true; REQ[0].t = req.t; REQ[0].p.set(req.v / 2, 2, z0); setLabel(REQ[0].o, `${req.n} <small>${fm(req.v)} ${ok ? '≤' : '>'} ${req.avail === DL.toda ? 'TODA' : 'ASDA'} ${fmt(req.avail)} m</small>`, c); }
  }
  if (R && ldM) {
    const z0 = -RW.H - 30, L = R.L, dem = L.dist, need = R.c.wet ? L.reqWet : L.req, ok = need <= DL.lda;
    RL.push({ p: seg(V(RW.thr, 1, z0), V(RW.thr + dem, 1, z0), 30), c: C.own, a: 0.95 }, { p: seg(V(RW.thr, 1, z0 - 14), V(RW.thr + need, 1, z0 - 14), 30), c: ok ? C.ok : C.bad, a: 0.95 });
    for (const [x, z, c] of [[RW.thr, z0, C.own], [RW.thr + dem, z0, C.own], [RW.thr, z0 - 14, ok ? C.ok : C.bad], [RW.thr + need, z0 - 14, ok ? C.ok : C.bad]]) RL.push({ p: [V(x, 0.1, z), V(x, 4, z)], c });
    REQ[0].on = true; REQ[0].t = R.E[R.E.length - 1].t; REQ[0].p.set(RW.thr + dem / 2, 2, z0); setLabel(REQ[0].o, `${S.ld === 'demo' ? 'Demonstrated' : 'This landing'}: ${fm(dem)} <small>from 50 ft to a stop</small>`, C.own);
    REQ[1].on = true; REQ[1].t = REQ[0].t; REQ[1].p.set(RW.thr + need / 2, 2, z0 - 14); const dm = S.ld === 'demo' ? dem : P.landing(Object.assign({}, R.c), 'demo').dist;
    setLabel(REQ[1].o, `Required ${R.c.wet ? 'wet' : 'dry'}: ${fm(need)} <small>${fmt(dm)} m ÷ 0.6${R.c.wet ? ' × 1.15' : ''} ${ok ? '≤' : '>'} LDA ${fmt(DL.lda)} m</small>`, ok ? C.ok : C.bad);
  }
  tubeGeo(RL, reqL.geometry);
  // 35-ft-Schranke
  gate.visible = false;
  if (R && toM) { const scr = R.E.find(e => e.k === 'screen'); if (scr) { const hft = S.sc === 'go' ? R.scr : 35, x = S.sc === 'aeo' ? scr.x : scr.x, ok = (S.sc === 'aeo' ? 1.15 * x : x) <= DL.toda;
    setGate(x, hft, ok ? C.ok : C.bad); setLabel(gateLab, `${hft} ft <small>end of the take-off distance</small>`, ok ? C.ok : C.bad); } }
  if (R && ldM) { setGate(RW.thr, 50, C.lda, 90); setLabel(gateLab, '50 ft <small>over the threshold: the landing distance starts</small>', C.lda); }
  // Steigflug
  segL.visible = netL.visible = domM.visible = domL.visible = clrL.visible = false; SEGLAB.forEach(s => { s.on = false; });
  if (R && clM) {
    const cl = R.cl, SC = [C.s1, C.s2, C.s3, C.s4], names = ['1st segment', '2nd segment', '3rd segment', 'Final segment'], mins = R.oei ? ['> 0 %', '≥ 2.4 %', 'level', '≥ 1.2 %'] : null;
    tubeGeo(cl.seg.map((s, i) => ({ p: seg(V(s.x0, s.h0, 0), V(s.x1, s.h1, 0), 24), c: SC[i], a: 0.95 })), segL.geometry); segL.visible = true;
    cl.seg.forEach((s, i) => { const L = SEGLAB[i]; L.on = true; L.p.set((s.x0 + s.x1) / 2, (s.h0 + s.h1) / 2 + 14, 0); setLabel(L.o, `${names[i]} <small>${s.k === 3 ? 'level, accelerating, flaps up' : pct(s.g)}${mins ? ' · min ' + mins[i] : ''}</small>`, SC[i]); });
    if (S.net && R.oei) { tubeGeo([{ p: cl.net.flatMap(s => seg(V(s.x0, s.h0, 0), V(s.x1, s.h1, 0), 16)), c: C.net, a: 0.9, dash: 70 }], netL.geometry); netL.visible = true; }
    // Hindernisraum ab dem Ende der TODA: halbe Breite 60 m + Spannweite/2, wächst um 12,5 %, höchstens 300 m
    if (S.dom) { const x0 = Math.min(DL.toda, R.d.tod), x1 = 20000, hw = x => Math.min(300, 60 + P.AC.b / 2 + 0.125 * (x - x0)), Pp = [], I = [], OL = [], OR = [];
      for (let i = 0; i <= 60; i++) { const x = x0 + (x1 - x0) * Math.pow(i / 60, 1.6), w = hw(x), yl = hAtGround(x, -w) + 1.5, yr = hAtGround(x, w) + 1.5; Pp.push(x, yl, -w, x, yr, w); OL.push(V(x, yl, -w)); OR.push(V(x, yr, w)); if (i) { const k = i * 2; I.push(k - 2, k, k - 1, k - 1, k, k + 1); } }
      domM.geometry.dispose(); domM.geometry = new T.BufferGeometry(); domM.geometry.setAttribute('position', new T.Float32BufferAttribute(Pp, 3)); domM.geometry.setIndex(I); domM.visible = true;
      tubeGeo([{ p: OL, c: '#f2a516', a: 0.8 }, { p: OR, c: '#f2a516', a: 0.8 }], domL.geometry); domL.visible = true; }
    // Abstand der Nettobahn über dem Mast
    if (R.oei) { const hn = P.hAt(S.net ? cl.net : cl.seg, RW.obs.x), clr = hn - OBS_TOP, ok = clr >= 35 * FT;
      tubeGeo([{ p: [V(RW.obs.x, OBS_TOP, RW.obs.z), V(RW.obs.x, Math.max(OBS_TOP + 0.5, hn), RW.obs.z)], c: ok ? C.ok : C.bad, a: 1 }, { p: [V(RW.obs.x, OBS_TOP + 35 * FT, RW.obs.z - 40), V(RW.obs.x, OBS_TOP + 35 * FT, RW.obs.z + 40)], c: ok ? C.ok : C.bad, a: 0.8, dash: 6 }], clrL.geometry); clrL.visible = true;
      setLabel(clrLab, `${S.net ? 'Net' : 'Gross'} path ${clr >= 0 ? Math.round(clr / FT) + ' ft above' : Math.round(-clr / FT) + ' ft below'} the mast <small>${ok ? 'at least 35 ft: cleared' : 'needs 35 ft: not cleared'}</small>`, undefined, 'lbl v ' + (ok ? 'grn' : 'red')); }
  }
  dirty = true;
}

/* ---------- Flugzeug an die Stelle ---------- */
let cur = null; const _fp = new T.Vector3();
function placeCraft() {
  if (!RUN) return;
  const s = cur = P.at(RUN.tr, S.t); if (!s) return;
  const y = s.h * EXH.v, onGnd = s.h < 0.05;
  craft.position.set(s.x, y, s.z || 0);
  craft.rotation.set(0, -(s.yaw || 0), (onGnd && s.th < 0.05 ? PITCH0 : 0) + s.th * DEG);
  const fl = s.fl !== undefined ? s.fl : RUN.kind === 'ldg' ? 6 : P.FLAP[S.c.flap].idx;
  setCfg(s.gear === undefined ? 1 : s.gear, fl, s.spd || 0, -(s.rud || 0));
  // Schatten am Boden: kleiner und blasser mit der Höhe
  const hg = Math.max(0, s.h); blob.position.set(s.x + 8, 0.25, (s.z || 0)); const k = clamp(1 - hg / 120, 0, 1); blob.material.opacity = 0.85 * k; blob.visible = k > 0.02 && EXH.v < 1.5;
  sunL.target.position.set(s.x, y, s.z || 0); sunL.position.copy(SUN).multiplyScalar(400).add(sunL.target.position);
  // Fans: laufend schnell, ausgefallen auslaufend
  for (const f of FANS) { const th = s.thr ? (f.left ? s.thr[0] : s.thr[1]) : 1; f.target = 0.25 + 1.6 * th; }
  // Reifenrauch
  const td = RUN.kind === 'ldg' ? RUN.E.find(e => e.k === 'td') : null;
  for (const m of SMOKE) { if (!td) { m.s.visible = false; continue; } const u = S.t - td.t - m.k * 0.05; if (u < 0 || u > 2.2) { m.s.visible = false; continue; }
    m.s.visible = true; const sx = td.x + 0.4 - u * 6 - m.k * 1.5; m.s.position.set(sx + 0, 0.6 + u * 1.2, m.sd * (3.37 + u * 0.8)); m.s.scale.setScalar(1.2 + u * 3.2); m.s.material.opacity = 0.75 * (1 - u / 2.2); }
  setWet(RUN.kind === 'ldg' ? S.lwet : S.c.wet); placeSpray(s);
  // geflogener Weg
  if (Math.abs(doneT - S.t) > 0.04) { doneT = S.t; tubeGeo(trPath(RUN.tr, S.t), pathDone.geometry); }
}
function spinFans(dt) { for (const f of FANS) { f.w = lerp(f.w || f.target || 1, f.target || 1, clamp(dt * (f.target < (f.w || 0) ? 0.7 : 2), 0, 1)); f.a += f.w * TAU * dt; f.piv.rotation.x = f.a; } }
