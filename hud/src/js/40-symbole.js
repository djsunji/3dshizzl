// Die Symbole des HUD: gezeichnet auf eine Leinwand über dem Bild, Winkel für Winkel über der Aussenwelt (conformal).
// Bild «gebündelt» (collimated): Richtung im Raum, unabhängig vom Kopf. «Gemalt»: fester Ort auf dem Glas, wandert mit dem Kopf.
const symC = $('#sym'), sg = symC.getContext('2d');
const SYM = {
  hor: ['Horizon line', 'A full-width line that lies exactly on the real horizon. The ticks show the heading every 5°.'],
  pit: ['Pitch scale', 'Lines every 5° above (solid) and below (dashed) the horizon.'],
  bore: ['Aircraft reference (boresight)', 'Fixed on the glass. It shows where the nose points: read the pitch angle against the pitch scale.'],
  fpv: ['Flight path vector', 'Circle with wings and a fin. It shows where the aircraft is really going, with wind and angle of attack included.'],
  cue: ['Guidance cue', 'The small filled circle from the flight director. Put the flight path vector around it.'],
  acc: ['Acceleration caret', 'Arrow left of the flight path vector. Above the wing: accelerating. Below: slowing down. Level with it: speed constant.'],
  spd: ['Speed error tape', 'Bar on the left wing of the flight path vector. Up: faster than the selected speed. Down: slower.'],
  gsl: ['Glide path reference line', 'Dashed line 3° below the horizon. Where it crosses the ground, a 3° path from your eyes would end.'],
  edge: ['Runway edge lines', 'Outline computed from the ILS, shown from 300 to 60 ft radio height. It should lie on the real runway.'],
  dev: ['ILS deviation', 'Localizer below, glide path on the right: the same raw data as on the primary flight display.'],
  num: ['Speed and altitude', 'Tapes in the full display, only digits in the approach display to keep the view clear.'],
  ra: ['Radio height', 'Height of the wheels above the ground, shown below 2,500 ft.'],
  roll: ['Roll scale', 'Marks at 10°, 20° and 30° bank with a pointer.'],
  wind: ['Wind', 'Direction and speed from the inertial and air data.'],
  flare: ['Flare cue', 'The + appears in the last 50 ft and moves up: follow it with the flight path vector.'],
  warn: ['Approach warning', 'APCH WARN: a tolerance is exceeded or the guidance has failed. Without visual contact: go around.'],
  gnd: ['Ground roll guidance', 'On the runway the cue steers left and right only: put it in the centre to stay on the centreline.'],
};
const SPOS = {};                                         // Ort jedes Symbols auf dem Bild, für Beschriftung und Antippen
let PPD = 20, symDpr = 1;
const _iq = new T.Quaternion(), _v = V(0, 0, 0);
// Richtung in Flugzeugachsen → Bildpunkt
function projA(dir) {
  if (S.optic === 'paint') _v.copy(onComb(EYE, dir)); else _v.copy(cabCam.position).addScaledVector(dir, 40);
  _v.project(cabCam); if (_v.z > 1) return null;
  return [(_v.x + 1) / 2 * symC.width, (1 - _v.y) / 2 * symC.height];
}
const Bd = (az, el) => projA(DIR(az, el));               // fest am Flugzeug: Grad rechts und über der Längsachse
const Wd = (trk, el) => { const h = (R14.qfu + trk) * DEG, c = Math.cos(el * DEG); return projA(V(Math.sin(h) * c, Math.sin(el * DEG), -Math.cos(h) * c).applyQuaternion(_iq)); };   // fest in der Welt: Kurs ab Pistenrichtung, Höhenwinkel
const Pw = p => projA(p.clone().sub(camera.position).normalize().applyQuaternion(_iq));
function drawSym(st, now) {
  const W = symC.width, H = symC.height; sg.setTransform(1, 0, 0, 1, 0, 0); sg.clearRect(0, 0, W, H); for (const k in SPOS) delete SPOS[k];
  if (!inCab() || !S.hud || S.look > 0.55 || !st) return;
  own.getWorldQuaternion(_iq); _iq.invert();
  const win = HZ.window(S.ex, S.ey); if (!win) return;
  /* Ausschnitt: Glasrand und Bildfeld */
  const corner = (a, b) => { _v.copy(COMB.c).addScaledVector(COMB.r, a * COMB.w / 2).addScaledVector(COMB.u, b * COMB.h / 2).project(cabCam); return [(_v.x + 1) / 2 * W, (1 - _v.y) / 2 * H]; };
  sg.save(); sg.beginPath(); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b], i) => { const p = corner(a, b); if (i) sg.lineTo(p[0], p[1]); else sg.moveTo(p[0], p[1]); }); sg.closePath(); sg.clip();
  if (S.optic === 'coll') { sg.beginPath(); [[win.l, win.b], [win.r, win.b], [win.r, win.t], [win.l, win.t]].forEach(([a, b], i) => { const p = Bd(a, b); if (!p) return; if (i) sg.lineTo(p[0], p[1]); else sg.moveTo(p[0], p[1]); }); sg.closePath(); sg.clip(); }
  const c0 = Bd(0, -7), c1 = Bd(1, -7); if (!c0 || !c1) { sg.restore(); return; }
  PPD = Math.hypot(c1[0] - c0[0], c1[1] - c0[1]); const ang = Math.atan2(c1[1] - c0[1], c1[0] - c0[0]), px = PPD;
  const lw = Math.max(1.6 * symDpr, px * 0.092), F = HZ.symbols(st, { mode: S.sym, noils: noIls() }), day = VIS.night < 0.5;
  const col = (a, hl) => hl ? `rgba(255,214,64,${a})` : day ? `rgba(38,255,116,${a})` : `rgba(64,255,128,${a})`;
  let A = 1, HL = false;
  const grp = (id, fn) => { HL = S.hl === id; A = (S.hl && !HL ? 0.28 : 1) * S.bright; fn(); };
  const at = (id, p) => { if (p && !SPOS[id]) SPOS[id] = p; };
  const pen = (path, w, dash) => {
    sg.lineCap = 'round'; sg.lineJoin = 'round'; if (dash) sg.setLineDash(dash.map(x => x * px)); path();
    sg.strokeStyle = day ? `rgba(0,32,16,${0.5 * A})` : col(0.16 * A, HL); sg.lineWidth = lw * (w || 1) * 2.6; sg.stroke(); sg.strokeStyle = col(A, HL); sg.lineWidth = lw * (w || 1); sg.stroke(); if (dash) sg.setLineDash([]);
  };
  const line = (pts, w, dash) => { if (pts.some(p => !p)) return; pen(() => { sg.beginPath(); pts.forEach((p, i) => i ? sg.lineTo(p[0], p[1]) : sg.moveTo(p[0], p[1])); }, w, dash); };
  const circ = (p, r, w, fill) => { if (!p) return; if (fill) { sg.beginPath(); sg.arc(p[0], p[1], r * px, 0, TAU); sg.fillStyle = col(A, HL); sg.fill(); } else pen(() => { sg.beginPath(); sg.arc(p[0], p[1], r * px, 0, TAU); }, w); };
  const text = (s, p, size, al) => { if (!p) return; sg.save(); sg.translate(p[0], p[1]); sg.rotate(ang); sg.font = `600 ${(size * px).toFixed(1)}px "Barlow Condensed","Arial Narrow",Arial,sans-serif`; sg.textAlign = al || 'center'; sg.textBaseline = 'middle'; sg.lineWidth = lw * 1.6; sg.lineJoin = 'round'; sg.strokeStyle = day ? `rgba(0,32,16,${0.55 * A})` : col(0.14 * A, HL); sg.strokeText(s, 0, 0); sg.fillStyle = col(A, HL); sg.fillText(s, 0, 0); sg.restore(); };
  const off = (p, x, y) => p && [p[0] + (x * Math.cos(ang) + y * Math.sin(ang)) * px, p[1] + (x * Math.sin(ang) - y * Math.cos(ang)) * px];   // Grad rechts und oben im Bild
  const noFp = S.fail === 'irs', kn = HZ.KT, ft = st.ra / HZ.FT, rh = R14.qfu;
  /* Horizont, Kursmarken, Nicklagenskala */
  if (F.ua) {
    // Ungewöhnliche Fluglage: grosses Lagekugel-Bild, nicht winkeltreu
    const c = Bd(0, -7), R = 7.2, sc = 0.16, ph = -st.phi * DEG, th = st.th;
    grp('hor', () => {
      circ(c, R, 1.2); at('hor', off(c, 5, 0));
      sg.save(); sg.beginPath(); sg.arc(c[0], c[1], R * px, 0, TAU); sg.clip();
      const pt = (x, e) => { const y = (e - th) * sc; return off(c, x * Math.cos(ph) - y * Math.sin(ph), x * Math.sin(ph) + y * Math.cos(ph)); };
      line([pt(-9, 0), pt(9, 0)], 1.6); for (let k = 1; k < 12; k++) line([pt(-9 + k * 1.6 - 0.5, -2), pt(-9 + k * 1.6 + 0.3, -9)], 0.7);
      for (const e of [-30, -20, -10, 10, 20, 30]) { line([pt(-1.6, e), pt(1.6, e)], 1, e < 0 ? [0.4, 0.3] : null); text(String(Math.abs(e)), pt(2.5, e), 0.95); }
      sg.restore();
    });
    grp('bore', () => { line([off(c, -3, 0), off(c, -1, 0), off(c, -0.5, -0.8), c, off(c, 0.5, -0.8), off(c, 1, 0), off(c, 3, 0)], 1.8); at('bore', off(c, -2, 0)); });
    grp('roll', () => { for (const a of [-60, -30, -20, -10, 0, 10, 20, 30, 60]) { const r = a * DEG, k = a % 30 ? 0.6 : 1; line([off(c, R * Math.sin(r), R * Math.cos(r)), off(c, (R + k) * Math.sin(r), (R + k) * Math.cos(r))], 1); } const r = ph; line([off(c, (R - 1) * Math.sin(r) - 0.4, (R - 1) * Math.cos(r)), off(c, R * Math.sin(r), R * Math.cos(r)), off(c, (R - 1) * Math.sin(r) + 0.4, (R - 1) * Math.cos(r))], 1); at('roll', off(c, 0, R)); });
    grp('num', () => { text(String(Math.round(st.v)), Bd(-11.5, -7), 1.6); text('KT', Bd(-11.5, -8.6), 0.8); text(fmt((st.h + 6) / HZ.FT + R14.e / FT), Bd(11.8, -7), 1.6); text('FT', Bd(11.8, -8.6), 0.8); at('num', Bd(-11.5, -7)); });
    sg.restore(); return;
  }
  grp('hor', () => {
    const p = []; for (let a = -24; a <= 24; a += 4) p.push(Wd(st.psi + a, 0)); const fp = Wd(st.trk, st.fpa);
    line(p, 1); at('hor', Wd(st.psi - 11, 0));
    for (let k = Math.ceil((rh + st.psi - 18) / 5) * 5; k <= rh + st.psi + 18; k += 5) { const q = Wd(k - rh, 0); if (!q) continue; line([q, Wd(k - rh, k % 10 ? 0.35 : 0.6)], 0.9); if (k % 10 === 0 && S.sym !== 'vmc') text(String(((k / 10) % 36 + 36) % 36 || 36), Wd(k - rh, 1.25), 0.95); }
    if (S.sym !== 'vmc') { const q = Bd(0, st.th > 5 ? -20 : 0); }
  });
  grp('pit', () => { for (const e of [-20, -15, -10, -5, 5, 10, 15, 20]) { if (Math.abs(e - st.th + 7) > 13 || F.dev && Math.abs(e - st.th + 18) < 2 || (F.ra || st.onG) && Math.abs(e - st.th + 14.6) < 1.4) continue; const w = 3.6, a = Wd(st.psi - w, e), b = Wd(st.psi - 1.6, e), c = Wd(st.psi + 1.6, e), d = Wd(st.psi + w, e), D = e < 0 ? [0.35, 0.28] : null; line([a, b], 0.9, D); line([c, d], 0.9, D); text(String(Math.abs(e)), Wd(st.psi - w - 0.9, e), 0.9); at('pit', a); } });
  /* Längsachse */
  grp('bore', () => { line([Bd(-2.1, 0), Bd(-0.9, 0), Bd(-0.45, -0.75), Bd(0, 0), Bd(0.45, -0.75), Bd(0.9, 0), Bd(2.1, 0)], 1.5); at('bore', Bd(1.6, 0)); });
  /* Querlage */
  if (S.sym !== 'vmc') grp('roll', () => {
    const cx = 0, cy = -9.5, R = 14.2, q = (a, r) => Bd(cx + r * Math.sin(a * DEG), cy + r * Math.cos(a * DEG));
    for (const a of [-30, -20, -10, 0, 10, 20, 30]) line([q(a, R), q(a, R + (a % 30 ? 0.5 : 0.9))], 0.9);
    line([q(-st.phi - 1.6, R - 0.9), q(-st.phi, R - 0.1), q(-st.phi + 1.6, R - 0.9), q(-st.phi - 1.6, R - 0.9)], 0.9); at('roll', q(20, R + 0.3));
  });
  /* Glide path −3° */
  if (F.gsLine) grp('gsl', () => { line([Wd(st.trk - 9, -3), Wd(st.trk - 2.2, -3)], 1, [0.7, 0.55]); line([Wd(st.trk + 2.2, -3), Wd(st.trk + 9, -3)], 1, [0.7, 0.55]); text('−3', Wd(st.trk - 10.1, -3), 0.95); at('gsl', Wd(st.trk + 6, -3)); });
  /* Pistenrand aus dem ILS */
  if (F.edges && S.fail !== 'ils') grp('edge', () => { const e = [-0.0305, 0.0305].map(s => { const f = []; for (let d = 0; d <= 2.4; d += 0.2) { const [x, n] = on14(-d, s); f.push(Pw(V(x, terrKm(x, n) + 0.0002, -n))); } return f; }); line(e[0], 1.1); line(e[1], 1.1); line([e[0][0], e[1][0]], 1.1); [-0.0305, 0.0305].forEach(s => { const [x, n] = on14(-0.32, s), [x2, n2] = on14(-0.32, s * 1.35); line([Pw(V(x, terrKm(x, n), -n)), Pw(V(x2, terrKm(x2, n2), -n2))], 1.1); }); at('edge', e[1][1]); });
  /* Flugweg-Symbol mit Schub- und Fahrtanzeige */
  const fp = Wd(st.trk, Math.max(st.fpa, -40)), fpOk = F.fpv && !noFp && fp;
  if (fpOk) {
    grp('fpv', () => { circ(fp, 0.62, 1.35); line([off(fp, -0.62, 0), off(fp, -2.2, 0)], 1.35); line([off(fp, 0.62, 0), off(fp, 2.2, 0)], 1.35); line([off(fp, 0, 0.62), off(fp, 0, 1.35)], 1.35); at('fpv', off(fp, 1.6, 0)); });
    if (F.caret) grp('acc', () => { const y = clamp(st.pfa - st.fpa, -6, 6); line([off(fp, -3.35, y + 0.42), off(fp, -2.6, y), off(fp, -3.35, y - 0.42)], 1.35); at('acc', off(fp, -3.2, y)); });
    if (st.ph === 'app') grp('spd', () => { const e = clamp((st.v - HZ.VREF) * 0.12, -4, 4); if (Math.abs(e) > 0.08) { const a = off(fp, -1.75, 0), b = off(fp, -1.75, e); line([a, b], 2.6); at('spd', off(fp, -1.75, e * 0.7)); } else at('spd', off(fp, -1.75, 0)); });
  }
  /* Führungssymbol */
  if (F.cue && S.fail !== 'fd' && !noFp) {
    const g = st.g;
    if (F.roll) grp('gnd', () => { const p = Bd(clamp((g.trk - st.trk) * 1.4, -8, 8), -5.5), q = Bd(0, -5.5); line([off(q, 0, 0.9), off(q, 0, -0.9)], 1); circ(p, 0.4, 1.4); at('gnd', p); });
    else { const p = Wd(st.trk + clamp(g.trk - st.trk, -6, 6), st.fpa + clamp(g.fpa - st.fpa, -5, 5)); grp('cue', () => { circ(p, 0.27, 1, true); at('cue', p); }); }
  }
  if (F.flare) grp('flare', () => { const p = Wd(st.trk, st.g.fpa); line([off(p, -0.95, 0), off(p, 0.95, 0)], 1.5); line([off(p, 0, -0.95), off(p, 0, 0.95)], 1.5); if (Math.floor(now / 250) % 2) text('FLARE', Bd(0, -16.8), 1.15); at('flare', off(p, 0.8, 0)); });
  if (F.idle) grp('flare', () => text('IDLE', Bd(0, -12.7), 1.1));
  /* ILS-Ablage */
  if (F.dev) grp('dev', () => {
    if (S.fail === 'ils') { text('LOC', Bd(0, -18), 1); text('G/S', Bd(12.6, -8), 1); line([Bd(-1.2, -18.7), Bd(1.2, -17.3)], 1); line([Bd(11.6, -8.7), Bd(13.6, -7.3)], 1); at('dev', Bd(2, -18)); return; }
    for (const k of [-2, -1, 1, 2]) { circ(Bd(k * 2, -18), 0.17, 0.8); circ(Bd(12.6, -8 + k * 1.7), 0.17, 0.8); }
    line([Bd(0, -18.6), Bd(0, -17.4)], 0.9); line([Bd(12, -8), Bd(13.2, -8)], 0.9);
    const dia = p => line([off(p, 0, 0.55), off(p, 0.42, 0), off(p, 0, -0.55), off(p, -0.42, 0), off(p, 0, 0.55)], 1.1);
    dia(Bd(clamp(-st.locDev / 0.6, -2.4, 2.4) * 2, -18)); dia(Bd(12.6, -8 + clamp(-st.gsDev / 0.35, -2.4, 2.4) * 1.7)); at('dev', Bd(4, -18));
  });
  /* Fahrt, Höhe, Funkhöhe */
  const alt = (st.h + HZ.EYE_UP) / HZ.FT + R14.e / FT;
  if (F.tapes) grp('num', () => {
    const tape = (x, v, st1, lab, per, sgn) => { const top = -1.6, bot = -13.4, mid = -7.5; line([Bd(x, top), Bd(x, bot)], 0.9); for (let k = Math.ceil((v - (mid - bot) * per) / st1) * st1; k <= v + (top - mid) * per; k += st1) { const y = mid + (k - v) / per; if (y > top || y < bot) continue; line([Bd(x, y), Bd(x + sgn * (k % lab ? 0.4 : 0.8), y)], 0.8); if (k % lab === 0 && Math.abs(y - mid) > 0.9) text(String(k), Bd(x + sgn * 1.8, y), 0.85); }
      const a = Bd(x + sgn * 0.2, mid); text(String(per > 20 ? Math.round(v / 10) * 10 : Math.round(v)), Bd(x + sgn * 1.9, mid), 1.25); line([Bd(x + sgn * 0.7, mid + 0.75), Bd(x + sgn * 3.2, mid + 0.75), Bd(x + sgn * 3.2, mid - 0.75), Bd(x + sgn * 0.7, mid - 0.75), a, Bd(x + sgn * 0.7, mid + 0.75)], 0.9); };
    tape(-11.6, st.v, 5, 10, 5, -1); tape(10.6, alt, 50, 100, 55, 1); at('num', Bd(-13.4, -7.5));
  });
  else grp('num', () => { text(String(Math.round(st.v)), Bd(-9.6, -9.6), 1.35); text(fmt(Math.round(alt / 10) * 10), Bd(8.6, -9.6), 1.35); at('num', Bd(-9.6, -9.6)); if (S.sym === 'app' && st.gs > 5) { text('GS ' + Math.round(st.gs / kn), Bd(-9.6, -11.2), 0.95); if (!st.onG) text((st.vz > 0 ? '+' : '−') + Math.abs(Math.round(st.vz / HZ.FT * 6) * 10), Bd(8.6, -11.2), 0.95); } });
  if (F.ra) grp('ra', () => { const v = ft > 100 ? Math.round(ft / 10) * 10 : ft > 20 ? Math.round(ft / 5) * 5 : Math.round(ft); text(v + ' RA', Bd(0, -14.6), 1.3); at('ra', Bd(1.4, -14.6)); });
  if (S.sym !== 'vmc') grp('wind', () => { const c = COND(), wd = Math.atan2(c.wy, -c.wh) / DEG, sp = Math.hypot(c.wy, c.wh); if (sp < 3) return; const p = Bd(-12.6, 2.6), a = (wd - st.psi) * DEG, r = 1; const e = off(p, r * Math.sin(a), r * Math.cos(a)), b = off(p, -r * Math.sin(a), -r * Math.cos(a)); line([b, e], 1); line([off(e, -0.55 * Math.sin(a + 0.6), -0.55 * Math.cos(a + 0.6)), e, off(e, -0.55 * Math.sin(a - 0.6), -0.55 * Math.cos(a - 0.6))], 1); text(String(Math.round(sp)), Bd(-10.4, 2.6), 0.95); at('wind', p); });
  /* Zustand und Warnung */
  const mode = st.ph === 'to' ? 'TO' : st.ph === 'roll' ? 'ROLLOUT' : st.ph === 'ga' ? 'GA' : S.sym === 'app' && st.ph === 'app' && !noIls() ? 'APCH' : '';
  if (mode) grp('num', () => text(mode, Bd(-12.6, 4.4), 0.95));
  if (F.warn) grp('warn', () => { if (Math.floor(now / 350) % 3) text('APCH WARN', Bd(0, 2.1), 1.6); at('warn', Bd(3, 2.1)); });
  if (noFp) grp('warn', () => { text('FPV', Bd(0, -10.5), 1.3); line([Bd(-1.5, -9.7), Bd(1.5, -11.3)], 1); at('warn', Bd(1.4, -10.5)); });
  if (S.fail === 'fd') grp('warn', () => { text('FD', Bd(12.6, 4.4), 1.1); line([Bd(11.6, 3.7), Bd(13.6, 5.1)], 1); at('warn', Bd(12.6, 4.4)); });
  if (st.ph === 'roll' || st.ph === 'to') grp('gnd', () => { text((st.acc < 0 ? 'DECEL ' : 'ACCEL ') + Math.abs(st.acc / HZ.KT).toFixed(1) + ' KT/S', Bd(0, -14.6), 1.05); });
  sg.restore();
}
/* ---------- Head-down: PFD, ND, Triebwerke ---------- */
function drawPFD(st) {
  const g = PFDC.getContext('2d'), W = 740, H = 540, cx = 370, cy = 270, k = 11, svs = S.pfdSvs; g.clearRect(0, 0, W, H);
  const F = '"Barlow Condensed","Arial Narrow",Arial,sans-serif', tx = (s, x, y, z, c, al) => { g.font = `600 ${z}px ${F}`; g.textAlign = al || 'center'; g.textBaseline = 'middle'; g.fillStyle = c || '#fff'; g.fillText(s, x, y); };
  if (!svs) { g.fillStyle = '#05070a'; g.fillRect(0, 0, W, H); }
  g.save(); g.beginPath(); if (svs) g.rect(0, 0, W, H); else g.rect(cx - 170, cy - 180, 340, 360); g.clip(); g.translate(cx, cy); g.rotate(-st.phi * DEG); g.translate(0, st.th * k);
  if (!svs) { g.fillStyle = '#2b6fd6'; g.fillRect(-600, -1200, 1200, 1200); g.fillStyle = '#7d5426'; g.fillRect(-600, 0, 1200, 1200); }
  g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(-600, 0); g.lineTo(600, 0); g.stroke(); g.lineWidth = 2;
  for (let e = -30; e <= 30; e += 2.5) { if (!e || svs && Math.abs(e - st.th) > 13) continue; const w = e % 10 === 0 ? 60 : e % 5 === 0 ? 34 : 16; g.beginPath(); g.moveTo(-w, -e * k); g.lineTo(w, -e * k); g.stroke(); if (e % 10 === 0) { tx(String(Math.abs(e)), -w - 18, -e * k, 20); tx(String(Math.abs(e)), w + 18, -e * k, 20); } }
  g.restore();
  // Flugwegsymbol auf dem PFD (787: grün)
  if (st.gs > 30) { const x = cx + clamp(st.trk - st.psi, -14, 14) * k, y = cy + (st.th - st.fpa) * k; g.strokeStyle = '#2bff7c'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 9, 0, TAU); g.moveTo(x - 9, y); g.lineTo(x - 30, y); g.moveTo(x + 9, y); g.lineTo(x + 30, y); g.moveTo(x, y - 9); g.lineTo(x, y - 22); g.stroke(); }
  g.fillStyle = '#0a0a0a'; g.strokeStyle = '#fff'; g.lineWidth = 2; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 50, cy - 5); g.lineTo(cx + s * 120, cy - 5); g.lineTo(cx + s * 120, cy + 5); g.lineTo(cx + s * 60, cy + 5); g.lineTo(cx + s * 60, cy + 18); g.lineTo(cx + s * 50, cy + 18); g.closePath(); g.fill(); g.stroke(); } g.fillRect(cx - 5, cy - 5, 10, 10); g.strokeRect(cx - 5, cy - 5, 10, 10);
  const tape = (x, w, v, s1, lab, per, al) => { g.fillStyle = svs ? 'rgba(20,26,34,.55)' : '#333a43'; g.fillRect(x, 70, w, 384); g.save(); g.beginPath(); g.rect(x, 70, w, 384); g.clip(); for (let q = Math.ceil((v - 190 / per) / s1) * s1; q < v + 190 / per; q += s1) { const y = cy - (q - v) * per; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); if (al) { g.moveTo(x, y); g.lineTo(x + 12, y); } else { g.moveTo(x + w, y); g.lineTo(x + w - 12, y); } g.stroke(); if (q % lab === 0) tx(String(q), al ? x + 20 : x + w - 20, y, 22, '#fff', al ? 'left' : 'right'); } g.restore(); g.fillStyle = '#05070a'; g.strokeStyle = '#fff'; g.fillRect(x - 2, cy - 21, w + 4, 42); g.strokeRect(x - 2, cy - 21, w + 4, 42); };
  tape(60, 90, st.v, 10, 20, 3.4, false); tx(String(Math.round(st.v)), 105, cy + 1, 32);
  const alt = (st.h + 6) / HZ.FT + R14.e / FT; tape(588, 100, alt, 100, 200, 0.42, true); tx(fmt(Math.round(alt / 20) * 20), 638, cy + 1, 28);
  tx(S.sc === 'ua' ? '250' : String(S.sc === 'terr' ? 200 : HZ.VREF), 105, 52, 24, '#ff6bff'); if (st.ph === 'app' && !noIls()) { g.fillStyle = '#ff6bff'; const y = cy - clamp(st.gsDev / 0.35, -2.4, 2.4) * 60, x = cx - clamp(st.locDev / 0.6, -2.4, 2.4) * 60; g.fillRect(555, y - 8, 14, 16); g.fillRect(x - 8, 456, 16, 14); g.strokeStyle = '#fff'; for (const q of [-2, -1, 1, 2]) { g.beginPath(); g.arc(562, cy + q * 60, 4, 0, TAU); g.stroke(); g.beginPath(); g.arc(cx + q * 60, 463, 4, 0, TAU); g.stroke(); } tx('LOC', cx, 34, 26, '#2bff7c'); tx('G/S', cx + 130, 34, 26, '#2bff7c'); tx('SPD', cx - 130, 34, 26, '#2bff7c'); }
  if (st.ra / HZ.FT < 2500 && !st.onG) tx(String(Math.round(st.ra / HZ.FT / (st.ra > 30 ? 10 : 1)) * (st.ra > 30 ? 10 : 1)), cx, 430, 34);
  const hd = ((Math.round(R14.qfu + st.psi) % 360) + 360) % 360; tx('HDG ' + pad(hd, 3), cx, 506, 24); pfdT.needsUpdate = true;
}
function drawND(st) {
  const g = NDC.getContext('2d'), W = 740, H = 540, cx = 370, cy = 470; g.fillStyle = '#05070a'; g.fillRect(0, 0, W, H);
  const F = '"Barlow Condensed","Arial Narrow",Arial,sans-serif', hd = R14.qfu + st.psi, R = 340, per = R / 6000;
  g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, R, Math.PI * 1.17, Math.PI * 1.83); g.stroke(); g.setLineDash([6, 10]); g.beginPath(); g.arc(cx, cy, R / 2, Math.PI * 1.17, Math.PI * 1.83); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#fff'; g.font = '600 22px ' + F; g.textAlign = 'center';
  for (let a = Math.ceil((hd - 58) / 10) * 10; a < hd + 58; a += 10) { const q = (a - hd) * DEG, l = a % 30 ? 10 : 18; g.beginPath(); g.moveTo(cx + R * Math.sin(q), cy - R * Math.cos(q)); g.lineTo(cx + (R - l) * Math.sin(q), cy - (R - l) * Math.cos(q)); g.stroke(); if (a % 30 === 0) g.fillText(String(((a / 10) % 36 + 36) % 36 || 36), cx + (R + 16) * Math.sin(q), cy - (R + 16) * Math.cos(q)); }
  const pt = (d, y) => { const dx = st.d - d, dy = y - st.y, q = -st.psi * DEG; return [cx + (dy * Math.cos(q) + dx * Math.sin(q)) * per, cy - (dx * Math.cos(q) - dy * Math.sin(q)) * per]; };
  g.save(); g.beginPath(); g.rect(20, 70, W - 40, 420); g.clip(); g.strokeStyle = '#ff6bff'; g.lineWidth = 3; g.beginPath(); g.moveTo(...pt(st.d, 0)); g.lineTo(...pt(0, 0)); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 2; for (const s of [-55, 55]) { g.beginPath(); g.moveTo(...pt(0, s)); g.lineTo(...pt(-HZ.RWY_L, s)); g.stroke(); } g.restore();
  g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, cy - 18); g.lineTo(cx - 13, cy + 16); g.lineTo(cx + 13, cy + 16); g.closePath(); g.stroke();
  g.fillStyle = '#2bff7c'; g.textAlign = 'left'; g.fillText('GS ' + Math.round(st.gs / HZ.KT) + '  TAS ' + Math.round(st.v), 24, 34); g.textAlign = 'right'; g.fillStyle = '#fff'; g.fillText('ILS 14', W - 24, 34); ndT.needsUpdate = true;
}
function drawEng(st) {
  const g = ENGC.getContext('2d'); g.fillStyle = '#05070a'; g.fillRect(0, 0, 512, 374); const F = '"Barlow Condensed","Arial Narrow",Arial,sans-serif', n = clamp(48 + (st.tr + 0.05) * 230, 24, 98);
  g.font = '600 26px ' + F; g.textAlign = 'center';
  [150, 330].forEach(x => { g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.arc(x, 100, 58, Math.PI * 0.9, Math.PI * 2.1); g.stroke(); const a = Math.PI * (0.9 + 1.2 * n / 105); g.strokeStyle = '#2bff7c'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, 100); g.lineTo(x + 52 * Math.cos(a), 100 + 52 * Math.sin(a)); g.stroke(); g.fillStyle = '#fff'; g.fillText(n.toFixed(1), x, 150); });
  g.fillStyle = '#5bd2ff'; g.fillText('N1', 240, 105); g.fillStyle = '#2bff7c'; g.fillText(st.gear > 0.98 ? 'GEAR DOWN' : st.gear < 0.02 ? 'GEAR UP' : 'GEAR IN TRANSIT', 160, 250); g.fillText('FLAPS 30', 380, 250); engT.needsUpdate = true;
}

labels2d = ([x, y, x2, y2]) => { const k = symDpr; sg.setTransform(k, 0, 0, k, 0, 0); sg.lineCap = 'round'; sg.beginPath(); sg.moveTo(x, y); sg.lineTo(x2, y2); sg.strokeStyle = 'rgba(0,20,10,.45)'; sg.lineWidth = 3.4; sg.stroke(); sg.strokeStyle = '#ffd640'; sg.lineWidth = 1.6; sg.stroke(); };
