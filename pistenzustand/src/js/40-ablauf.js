// Abläufe: Wetterfolge (ein Wintertag an der Piste), Landung und Start aus den Rechnungen als Spur für die Zeitleiste,
// Marken und Zeichen im Bild, und das Flugzeug an die Stelle zur Zeit S.t setzen.
let RUN = null;   // { kind: 'wx' | 'ldg' | 'to', tr, T, E, … }
let LO = null;    // Schichten der Wetterfolge (überblendet), sonst null

/* ---------- Wetterfolge ---------- */
function buildWx() {
  const tr = [{ t: 0, x: 150, h: 0, z: RW.twZ, gs: 0, yaw: 0 }, { t: STAGES.length * STAGE_T, x: 150, h: 0, z: RW.twZ, gs: 0, yaw: 0 }];
  const E = STAGES.map((s, i) => ({ k: 'stage', i, t: i * STAGE_T, b: s.n, s: s.s }));
  RUN = { kind: 'wx', tr, T: STAGES.length * STAGE_T - 0.01, E };
}
function wxAt(t) {
  const f = clamp(t / STAGE_T, 0, STAGES.length - 1e-6), i = Math.floor(f), u = smooth(f - i, 0.55, 1), a = STAGES[i], b = STAGES[Math.min(STAGES.length - 1, i + 1)];
  if (S.stage !== i) { S.stage = i; uiDirty = true; }
  S.th = (u > 0.5 ? b : a).th.map(o => Object.assign({}, o));
  for (const n of ['oat', 'sky', 'g', 'pi', 'bank', 'wetG']) S[n] = lerp(a[n], b[n], u);
  S.oat = Math.round(S.oat); S.pr = (u > 0.5 ? b : a).pr || (u > 0.2 && u < 0.8 ? (a.pr || b.pr) : '');
  if (!a.pr && b.pr) S.pi = b.pi * u; else if (a.pr && !b.pr) S.pi = a.pi * (1 - u);
  const la = a.th.map(layers), lb = b.th.map(layers);
  LO = la.map((L, j) => ({ A: L.A.map((v, k) => lerp(v, lb[j].A[k], u)), B: L.B.map((v, k) => lerp(v, lb[j].B[k], u)) }));
}

/* ---------- Landung ---------- */
function condL() { return { m: S.m, wind: S.wind, xw: S.xw, th: S.th, oat: S.oat, ab: S.ab, rev: S.rev, psi: S.psi, fix: S.fix }; }
function buildLanding() {
  const L = P.landing(condL()), sq = Math.sqrt(P.atm(R0.elev, S.oat).sigma), hw = S.wind * KT;
  // Endanflug davor: 3°, ab 160 ft über der Piste
  const tr = [], h0 = 160 * FT, xs = -(h0 - 50 * FT) / Math.tan(3 * DEG), gsA = L.vref * KT / sq - hw, Ta = -xs / gsA;
  for (let i = 0; i < 20; i++) { const u = i / 20, x = xs * (1 - u); tr.push({ t: Ta * u, x, h: 50 * FT - x * Math.tan(3 * DEG), gs: gsA, v: L.vref, z: 0, yaw: 0, rev: 0, spd: 0, aq: 0, ab: 0, ar: 0, ad: 0, adp: 0, mu: 0, code: L.rw.th[0].c }); }
  for (const s of L.tr) tr.push(Object.assign({}, s, { t: s.t + Ta }));
  const E = [], add = (k, b, s, c) => { const e = P.evOf(L, k); if (e) E.push({ k, t: e.t + Ta, x: e.x, b, s, c: c || '' }); return e; };
  add('thr', 'Threshold, 50 ft', `V<sub>REF</sub> ${kt(L.vref)}`);
  add('td', 'Touch-down', `${kt(L.gsTd)} ground speed`);
  add('aq', 'Aquaplaning', `above ${kt(L.vNon)}: wheels do not spin up`, 'red');
  const sp = add('spin', 'Wheels spin up', '');
  add('aqEnd', 'Tyres grip again', `below ${kt(P.evOf(L, 'aq') && !P.evOf(L, 'spin').late ? L.vRot : L.vNon)}`, 'grn');
  add('rev70', '70 kt', 'reverse to idle');
  add('drift', 'Sliding sideways', 'tyres cannot hold the crosswind', 'red');
  add('fix', 'Idle reverse, brakes off', 'grip comes back', 'grn');
  const st = P.evOf(L, 'stopped'), over = st.x > DL.lda;
  E.push({ k: 'stopped', t: st.t + Ta, x: st.x, b: over ? 'Overrun' : L.exc ? 'Off the side' : 'Stopped', s: `${fm(st.x)} from the threshold`, c: over || L.exc ? 'red' : 'grn' });
  // Räder drehen nicht hoch: nur Ereignis «spin», wenn spät; sonst weglassen
  const ix = E.findIndex(e => e.k === 'spin'); if (ix >= 0 && !(sp && sp.late)) E.splice(ix, 1);
  E.sort((a, b) => a.t - b.t);
  RUN = { kind: 'ldg', L, tr, T: tr[tr.length - 1].t + 1.5, E, Ta, rules: P.rules(condL()) };
}

/* ---------- Start (beide Triebwerke) oder Abbruch bei V1 ---------- */
function buildTakeoff() {
  const c = { m: S.tom, th: S.th, oat: S.oat, wind: S.wind, psi: S.psi }, TO = P.takeoff(c);
  let tr, E = [];
  if (S.toc === 'go') {
    tr = TO.go.tr.map(s => Object.assign({}, s, { h: 0, z: 0, yaw: 0, rev: 0, spd: 0, ab: 0 }));
    const last = tr[tr.length - 1], gs = last.gs; let t = last.t, x = last.x, h = 0;
    for (let i = 1; i <= 50; i++) { t += 0.1; x += gs * 0.1; h += gs * 0.1 * 0.07 * smooth(i, 0, 15); tr.push(Object.assign({}, last, { t, x, h })); }
    const vr = tr.find(s => s.v >= TO.vr);
    if (vr) E.push({ k: 'vr', t: vr.t, x: vr.x, b: 'Rotate', s: `V<sub>R</sub> ${kt(TO.vr)}`, c: '' });
    E.push({ k: 'lof', t: last.t, x: last.x, b: 'Lift-off', s: fm(last.x), c: '' });
  } else {
    tr = TO.ab.tr.map(s => Object.assign({ ab: 0, ar: 0, ad: 0, adp: 0, rev: 0 }, s, { h: 0, z: 0, yaw: 0, spd: s.brk ? 1 : 0 }));
    const v1 = TO.ab.E[0], st = TO.ab.E[1];
    E.push({ k: 'v1', t: v1.t, x: v1.x, b: 'Stop at V1', s: kt(TO.v1), c: 'red' });
    const ok = TO.ab.asd <= DL.asda;
    E.push({ k: 'stopped', t: st.t, x: st.x, b: ok ? 'Stopped' : 'Overrun', s: `ASD ${fm(TO.ab.asd)} with 2 s at V1`, c: ok ? 'grn' : 'red' });
  }
  const aq = tr.find(s => s.aq > 0.5); if (aq) E.push({ k: 'aq', t: aq.t, x: aq.x, b: 'Aquaplaning', s: `above ${kt(TO.vRotKt)}`, c: 'red' });
  E.sort((a, b) => a.t - b.t);
  RUN = { kind: 'to', TO, tr, T: tr[tr.length - 1].t + 1, E };
}

function buildStill() { RUN = { kind: 'still', tr: [{ t: 0, x: 150, h: 0, z: RW.twZ, gs: 0, yaw: 0 }], T: 0.01, E: [] }; }
const parked = () => !RUN || RUN.kind === 'wx' || RUN.kind === 'still';
function recompute() {
  if (S.mode === 'wx') buildWx(); else if (S.mode === 'still') buildStill(); else if (S.mode === 'ldg') buildLanding(); else buildTakeoff();
  if (S.mode !== 'wx') LO = null;
  S.t = clamp(S.t, 0, RUN.T);
  buildOverlays(); changed();
}

/* ---------- Zeichen zum Ablauf ---------- */
function buildOverlays() {
  const R = RUN, ML = [], RL = [];
  for (const m of MARKS) m.on = false; REQ.forEach(r => { r.on = false; });
  if (R && !parked()) R.E.forEach((e, i) => { if (i >= MARKS.length) return; const m = MARKS[i], z = -RW.H - 8, top = 14 + (i % 2) * 7;
    m.on = true; m.t = e.t; m.p.set(e.x, top + 2, z); setLabel(m.o, `${e.b}${e.s ? `<br><small>${e.s}</small>` : ''}`, undefined, 'lbl v ' + (e.c || '').trim());
    ML.push({ p: [V(e.x, 0.2, z), V(e.x, top, z)], c: e.c === 'red' ? C.bad : e.c === 'grn' ? C.ok : '#0b2350', a: 0.9 }); });
  tubeGeo(ML, markL.geometry);
  const z0 = -RW.H - 34;
  if (R && R.kind === 'ldg') {
    const st = R.E.find(e => e.k === 'stopped'), d = st.x, ok = d <= DL.lda;
    RL.push({ p: seg(V(0, 1, z0), V(d, 1, z0), 40), c: ok ? C.ok : C.bad, a: 0.95 }, { p: [V(0, 0.1, z0), V(0, 4, z0)], c: ok ? C.ok : C.bad }, { p: [V(d, 0.1, z0), V(d, 4, z0)], c: ok ? C.ok : C.bad });
    REQ[0].on = true; REQ[0].t = st.t; REQ[0].p.set(Math.min(d, RW.L) / 2, 2, z0); setLabel(REQ[0].o, `This landing: ${fm(d)} <small>${ok ? '≤' : '>'} LDA ${fmt(DL.lda)} m</small>`, ok ? C.ok : C.bad);
  }
  if (R && R.kind === 'to') {
    const TO = R.TO, go = S.toc === 'go', v = go ? TO.tod : TO.ab.asd, av = go ? DL.toda : DL.asda, ok = v <= av, c = ok ? C.ok : C.bad, last = R.E[R.E.length - 1];
    RL.push({ p: seg(V(0, 1, z0), V(v, 1, z0), 40), c, a: 0.95 }, { p: [V(0, 0.1, z0), V(0, 4, z0)], c }, { p: [V(v, 0.1, z0), V(v, 4, z0)], c });
    REQ[0].on = true; REQ[0].t = last.t; REQ[0].p.set(Math.min(v, RW.L) / 2, 2, z0);
    setLabel(REQ[0].o, `${go ? 'Take-off distance' : 'Accelerate-stop distance'}: ${fm(v)} <small>${ok ? '≤' : '>'} ${go ? 'TODA' : 'ASDA'} ${fmt(av)} m</small>`, c);
  }
  // LDA (oder TORA): violett, immer daneben
  if (R && !parked()) { const z1 = z0 - 14; RL.push({ p: seg(V(0, 1, z1), V(RW.L, 1, z1), 40), c: C.lda, a: 0.8 }, { p: [V(0, 0.1, z1), V(0, 4, z1)], c: C.lda }, { p: [V(RW.L, 0.1, z1), V(RW.L, 4, z1)], c: C.lda });
    REQ[1].on = true; REQ[1].t = 0; REQ[1].p.set(RW.L * 0.72, 2, z1); setLabel(REQ[1].o, `${R.kind === 'ldg' ? 'LDA' : 'TORA = ASDA'} <small>${fmt(DL.lda)} m</small>`, C.lda); }
  tubeGeo(RL, reqL.geometry); reqL.visible = RL.length > 0;
  // Aquaplaning-Strecke auf der Piste
  const aqs = R && R.kind === 'ldg' && R.L.AQ.length ? R.L.AQ[0] : R && R.kind === 'to' ? (() => { const a = R.tr.filter(s => s.aq > 0.5); return a.length ? [a[0].x, a[a.length - 1].x] : null; })() : null;
  CU.uAq.value.set(aqs ? aqs[0] : -1, aqs ? aqs[1] : -1);
  buildWind(); thirdLabels();
  dirty = true;
}
function thirdLabels() {
  const rw = P.runway(S.th, S.oat);
  rw.th.forEach((t, i) => setLabel(TLAB[i], `RWYCC ${t.c} <small>${t.k === 'dry' ? 'DRY' : t.r.replace(' ON TOP OF ', ' on ').toLowerCase().replace(/^./, c => c.toUpperCase())}${t.k !== 'dry' && t.cov < 100 ? ' · ' + t.cov + ' %' : ''}${t.d ? ' · ' + t.d + ' mm' : ''}</small>`, codeC(t.c), 'lbl code c' + t.c));
}

/* ---------- Flugzeug an die Stelle ---------- */
let cur = null, lastSmoke = -1;
function placeCraft(dtReal) {
  if (!RUN) return;
  if (RUN.kind === 'wx') { wxAt(S.t); }
  const s = cur = P.at(RUN.tr, S.t); if (!s) return;
  const onGnd = s.h < 0.05;
  craft.position.set(s.x, s.h, s.z || 0);
  // Lage: Anflug 2.5°, Abfangen bis 5°, nach dem Aufsetzen senkt sich die Nase; beim Start Rotation
  let th = 0;
  if (RUN.kind === 'ldg') { const td = RUN.E.find(e => e.k === 'td'); th = !td ? 0 : S.t < td.t ? 2.5 + 2.6 * smooth(S.t, td.t - 3.2, td.t) : 5.1 * (1 - smooth(S.t, td.t + 0.4, td.t + 3.5)); }
  if (RUN.kind === 'to' && S.toc === 'go') { const vr = RUN.E.find(e => e.k === 'vr'); th = vr ? 9 * smooth(S.t, vr.t, vr.t + 3) : 0; }
  craft.rotation.set(0, parked() ? 0 : -(s.yaw || 0), th * DEG);
  const fl = RUN.kind === 'ldg' ? (A321 ? A321.FLAPS.length - 1 : 6) : 2;
  const revD = parked() ? 0 : clamp((s.rev || 0) / 0.18, 0, 1);
  setCfg(1, fl, s.spd || 0, 0, revD);
  craft.visible = true;
  blob.position.set(s.x + 6, 0.3, (s.z || 0)); const k = clamp(1 - s.h / 120, 0, 1); blob.material.opacity = 0.85 * k; blob.visible = k > 0.02;
  sunL.target.position.set(s.x, s.h, s.z || 0); sunL.position.copy(SUN).multiplyScalar(400).add(sunL.target.position);
  for (const f of FANS) f.target = parked() ? 0.25 : 0.4 + 1.5 * Math.max(RUN.kind === 'to' && !s.brk ? 1 : 0.15, s.rev || 0);
  // Teilchen nur, wenn die Zeit vorwärts läuft
  if (dtReal > 0 && !parked()) {
    sprayFrom(s, dtReal);
    const td = RUN.E.find(e => e.k === 'td');
    if (td && S.t >= td.t && S.t - td.t < 0.4 && lastSmoke !== td.t && (S.th[0].k === 'dry' || S.th[0].k === 'wet')) { lastSmoke = td.t; smokeAt(td.x, s.z || 0); }
  }
  // gefahrener Weg (rot im Aquaplaning)
  if (!parked()) {
    const L = []; let c0 = null, cl = null;
    for (const p of RUN.tr) { if (p.t > S.t) break; if (p.h > 0.05) continue; const c = p.aq > 0.5 ? C.aq : p.brk ? C.brk : '#ffffff', q = V(p.x, 0.4, p.z || 0);
      if (!cl || c !== c0) { if (cl) cl.p.push(q); cl = { p: [q], c, a: 0.85 }; L.push(cl); c0 = c; } else if (q.distanceTo(cl.p[cl.p.length - 1]) > 4) cl.p.push(q); }
    if (cl && s.h < 0.05) cl.p.push(V(s.x, 0.4, s.z || 0));
    tubeGeo(L.filter(l => l.p.length > 1), pathDone.geometry); pathDone.visible = true;
  } else pathDone.visible = false;
  applyWeather();
}
function spinFans(dt) { for (const f of FANS) { f.w = lerp(f.w, f.target, clamp(dt * (f.target < f.w ? 0.7 : 2), 0, 1)); f.a += f.w * TAU * dt; f.set(f.a); } }
