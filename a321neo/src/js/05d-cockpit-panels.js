/* ====================== COCKPIT: FLÄCHEN UND IHRE BELEGUNG ======================
   Masse nach A320-Vorbild. Instrumentenbrett und Blendschutz folgen einem Streckenzug im Grundriss:
   Mittelteil quer, Pilotenteile leicht zu den Sitzen gedreht, Seitenteile bis zur Wand. */
const CFL = FLOOR;
const MIP_A = 6 * D2R, MIP_CA = Math.cos(MIP_A), MIP_SA = Math.sin(MIP_A), MIP_YT = 0.475, MIP_YB = -0.07, MIP_H = (MIP_YT - MIP_YB) / MIP_CA;
/* Die Aussenstücke laufen gerade weiter bis über die Wand hinaus; die Fläche wird an der Verkleidung beschnitten (clipPlate) */
const MIP_T = [[2.8736, 1.25], [2.830, 1.0], [2.700, 0.255], [2.700, -0.255], [2.830, -1.0], [2.8736, -1.25]];
/* Streckenzug im Grundriss (x, z) auf Höhe y versetzen; d > 0 nach hinten zu den Piloten (Gehrung an den Ecken) */
function offPoly(pts, d, y) {
  const n = pts.length, H = [];
  for (let i = 0; i < n - 1; i++) { const dx = pts[i + 1][0] - pts[i][0], dz = pts[i + 1][1] - pts[i][1], l = Math.hypot(dx, dz); H.push([-dz / l, dx / l]); }
  return pts.map((p, i) => { let h; if (!i) h = H[0]; else if (i === n - 1) h = H[n - 2]; else { const a = H[i - 1], b = H[i], q = 1 + a[0] * b[0] + a[1] * b[1]; h = [(a[0] + b[0]) / q, (a[1] + b[1]) / q]; } return V(p[0] + h[0] * d, y, p[1] + h[1] * d); });
}
const polyLen = (b, t) => { let s = 0; for (let i = 1; i < b.length; i++) s += (b[i].distanceTo(b[i - 1]) + t[i].distanceTo(t[i - 1])) / 2; return s; };

/* ---------- Flächen anlegen ---------- */
const MIPB = offPoly(MIP_T, MIP_H * MIP_SA, MIP_YB), MIPT = offPoly(MIP_T, 0, MIP_YT);
const MIP = Panel(polyLen(MIPB, MIPT), MIP_H, 1.3, PANC); stripOf(MIP, MIPB, MIPT); MIP.plateG = () => clipPlate(MIP, 8);
const mx = (i, f) => (MIP.s[i] + f * (MIP.s[i + 1] - MIP.s[i])) * 1000;
const myW = y => (MIP_H - (y - MIP_YB) / MIP_CA) * 1000;
const XP1 = mx(1, 0.386 / 0.7563), XN1 = mx(1, 0.609 / 0.7563), XC = mx(2, 0.5), XN2 = mx(3, 0.147 / 0.7563), XP2 = mx(3, 0.370 / 0.7563);
const XI = mx(2, 0.082 / 0.51), XG = mx(2, 0.428 / 0.51), YDU = myW(0.374), YSD = myW(0.152);

/* Der Blendschutz endet vor den Fensterpfosten (dort ist die Nase auf seiner Höhe nur noch gut 1,6 m breit) */
const GS_Z = 0.815, GS_E = [2.700 + 0.130 * (GS_Z - 0.255) / 0.745, GS_Z];
const GSP = [GS_E, MIP_T[2], MIP_T[3], [GS_E[0], -GS_E[1]]];
const GSB = offPoly(GSP, 0.035, 0.485), GST = offPoly(GSP, -0.045, 0.605);
const GSF = Panel(polyLen(GSB, GST), Math.hypot(0.08, 0.12), 1.7, GLC); stripOf(GSF, GSB, GST);
const XF = (GSF.s[1] + GSF.s[2]) / 2 * 1000;

const PED_Y = -0.06, PED_Z = 0.25, PED_X0 = 2.700 + (MIP_YT - 0.05) * Math.tan(MIP_A), PED_Y0 = 0.05, PED_X2 = 3.86;
const PED_X1 = PED_X0 + (PED_Y0 - PED_Y) / Math.tan(28 * D2R);
const MCF = Panel(0.50, Math.hypot(PED_X1 - PED_X0, PED_Y0 - PED_Y), 1.0, PANC); MCF.plane(V(PED_X1, PED_Y, PED_Z), V(0, 0, -1), V(PED_X0 - PED_X1, PED_Y0 - PED_Y, 0).normalize());
const PED = Panel(0.50, PED_X2 - PED_X1, 1.6, PANC); PED.plane(V(PED_X2, PED_Y, PED_Z), V(0, 0, -1), V(-1, 0, 0));
const MCD = Panel(0.146, 0.228, 3.4, '#2a2f35');
/* Überkopfpaneel: beginnt hinter dem oberen Scheibenrahmen und steigt mit dem Dach nach hinten an */
const OVH_O = V(2.32 + RW, 1.06, 0.40), OVH_V = V(Math.cos(24 * D2R), Math.sin(24 * D2R), 0);
const OVH = Panel(0.80, Math.hypot(0.95, 0.245), 1.5, PANC); OVH.plane(OVH_O, V(0, 0, -1), OVH_V); OVH.pbS = 1.3;     // Überkopftasten in Originalgrösse (ca. 2 cm)
const CON_Z = 0.93, CON_W = 0.60;
const CON = SIDES.map(s => { const P = Panel(CON_W, 1.12, 0.9, PAND); P.plane(V(3.95, 0.18, s > 0 ? CON_Z + CON_W : -CON_Z), V(0, 0, -1), V(-1, 0, 0)); P.side = s; return P; });
const CBP = Panel(0.80, 1.05, 1.0, '#39434d'); CBP.plane(V(3.944 + RW, 0.25, -1.30), V(0, 0, 1), V(0, 1, 0));
/* Schrägbild-Hilfen: Stellung der Hebel auf dem Sockel (Drehachse unter der Oberfläche) */
const TL_PX = 3.20, TL_D = 0.16, SB_PX = 3.19, SB_D = 0.14;
const TIL_X = 3.07, TIL_Z = 1.06, OXB_Z = 1.25;                  // Handrad der Bugradlenkung und Maskenkasten auf der Seitenkonsole
const pedY = x => (x - PED_X1) * 1000;                     // mm von der Vorderkante des Sockeldeckels
const tlY = th => pedY(TL_PX - TL_D * Math.tan(th)), lvY = th => pedY(SB_PX - SB_D * Math.tan(th));

/* ====================== INSTRUMENTENBRETT ====================== */
(function () {
  const P = MIP, c2 = P.x, H = P.HM, s1 = P.s[1] * 1000, s4 = P.s[4] * 1000;
  /* Seitenteile dunkler, Kniezone unter den Bildschirmen abgesetzt */
  c2.fillStyle = PAND; c2.fillRect(0, 0, s1, H); c2.fillRect(s4, 0, P.WM - s4, H);
  [[s1, P.s[2] * 1000], [P.s[3] * 1000, s4]].forEach(r => { c2.fillStyle = '#56636f'; c2.fillRect(r[0], 300, r[1] - r[0], H - 300); c2.fillStyle = 'rgba(0,0,0,0.25)'; c2.fillRect(r[0], 299, r[1] - r[0], 1.2); });
  noise(P, 0, 0, P.WM, H, 26000, 0.035);
  P.s.slice(1, -1).forEach(s => { c2.fillStyle = 'rgba(0,0,0,0.3)'; c2.fillRect(s * 1000 - 0.8, 0, 1.6, H); });
  /* Bildschirme (Rahmen, Anzeige, Glas) */
  const scrM = d => new T.MeshBasicMaterial({ map: d.t, toneMapped: false });
  const bezelGeo = (W, S) => { const sh = new T.Shape(); const r = 0.008, a = W / 2; sh.moveTo(-a + r, -a); sh.lineTo(a - r, -a); sh.quadraticCurveTo(a, -a, a, -a + r); sh.lineTo(a, a - r); sh.quadraticCurveTo(a, a, a - r, a); sh.lineTo(-a + r, a); sh.quadraticCurveTo(-a, a, -a, a - r); sh.lineTo(-a, -a + r); sh.quadraticCurveTo(-a, -a, -a + r, -a);
    const h = new T.Path(), b = S / 2; h.moveTo(-b, -b); h.lineTo(-b, b); h.lineTo(b, b); h.lineTo(b, -b); h.lineTo(-b, -b); sh.holes.push(h);
    return new T.ExtrudeGeometry(sh, { depth: 0.006, bevelEnabled: true, bevelThickness: 0.0015, bevelSize: 0.0015, bevelSegments: 2, curveSegments: 3 }); };
  const du = (x, y, d, W, S) => {
    W = W || 0.192; S = S || 0.164; const X = x / 1000, Y = H / 1000 - y / 1000;
    shade(P, q => { q.fillStyle = '#121518'; q.fillRect(x - W * 500 - 1, y - W * 500 - 1, W * 1000 + 2, W * 1000 + 2); }, 3, 0.7);
    pItem(P, bezelGeo(W, S).translate(X, Y, 0), X, Y, 'bz');
    pItem(P, new T.PlaneGeometry(S, S).translate(X, Y, 0.0025), X, Y, 'dyn', { type: 'tex', m: scrM(d) });
    pItem(P, new T.PlaneGeometry(S + 0.002, S + 0.002).translate(X, Y, 0.0055), X, Y, 'dyn', { type: 'tex', m: CKM.GLASS });
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(q => pItem(P, cyl(0.0022, 0.0022, 0.002, 'z', X + q[0] * (W / 2 - 0.007), Y + q[1] * (W / 2 - 0.007), 0.0085, 8), X, Y, 'met'));
  };
  du(XP1, YDU, DU.pfd[0]); du(XN1, YDU, DU.nd[0]); du(XC, YDU, DU.ewd); du(XC, YSD, DU.sd); du(XN2, YDU, DU.nd[1]); du(XP2, YDU, DU.pfd[1]);
  /* Bereitschaftsinstrument mit Knopf und Tasten */
  du(XI, YDU - 8, DU.isis, 0.092, 0.066); knob(P, XI + 34, YDU + 30, 5.2, { h: 5 }); ['BUGS', 'LS', 'RST', '+', '-'].forEach((t, i) => key(P, XI - 36 + i * 13.5, YDU + 46, 10, 6, t, { fs: 2.4 }));
  /* Uhr und Bremsdruckanzeige */
  gaugeFace(P, XI, 228, 31, { n: 60, hands: [[318, 0.55, LGD, 1.4], [252, 0.78, LGD, 1.0]] }); lcd(P, XI, 240, 30, 9, '10:42', LG, { fs: 6.4 }); ptx(P, 'CLOCK', XI, 192, 3.0, LGD, 'center', 700);
  key(P, XI - 24, 266, 11, 7, 'CHR', { fs: 2.6 }); key(P, XI + 24, 266, 11, 7, 'RST', { fs: 2.6 });
  shade(P, q => { q.fillStyle = '#050505'; prr(q, XI - 36, 290, 72, 60, 4); q.fill(); }); ptx(P, 'ACCU PRESS', XI, 297, 2.8, LGD, 'center', 600); ptx(P, 'BRAKES', XI, 343, 2.8, LGD, 'center', 600);
  [[XI, 316, 200], [XI - 18, 336, 120], [XI + 18, 336, 240]].forEach(g => { P.x.strokeStyle = LGD; P.x.lineWidth = 0.6; P.x.beginPath(); P.x.arc(g[0], g[1], 9, PI * 0.9, PI * 2.1); P.x.stroke(); const a = (g[2] - 90) * D2R; pln(P, [[g[0], g[1]], [g[0] + Math.cos(a) * 8, g[1] + Math.sin(a) * 8]], LG, 1.1); });
  /* rechte Spalte: Bremsautomatik, Fahrwerksanzeige, Fahrwerkshebel */
  tog(P, XG, 34, { lab: 'A/SKID & N/W STRG', up: 'ON', dn: 'OFF', pos: 1, fs: 2.5 });
  mod(P, XG - 72, 58, 144, 62, 'AUTO/BRK', { ts: 3.2, ns: true, col: '#617180' });
  ['LO', 'MED', 'MAX'].forEach((t, i) => pb(P, XG - 46 + i * 46, 92, { w: 15, h: 14, t: 'DECEL', tc: LG, b: 'ON', bc: LB, bk: 'ab' + t, lab: t }));
  ptx(P, 'LDG GEAR', XG, 136, 3.0, LGD, 'center', 700);
  [-34, 0, 34].forEach(dx => { lcd(P, XG + dx, 150, 24, 11, 'UNLK', LR, { key: 'gearUnlk', fs: 6 }); lcd(P, XG + dx, 162, 24, 11, '', LG, { key: 'gearDown' }); const c3 = P.x; c3.fillStyle = LG; c3.beginPath(); c3.moveTo(XG + dx - 6, 158.5); c3.lineTo(XG + dx + 6, 158.5); c3.lineTo(XG + dx, 165.5); c3.closePath(); c3.fill(); });
  slot(P, XG + 22, 208, 330, 12); ptx(P, 'UP', XG + 44, 214, 3.4, LGD, 'center', 700); ptx(P, 'DOWN', XG + 46, 326, 3.4, LGD, 'center', 700);
  c2.strokeStyle = LR; c2.lineWidth = 0.8; c2.strokeRect(XG + 12, 196, 20, 146);
  pb(P, XG - 34, 232, { w: 14, h: 14, t: 'HOT', b: 'ON', bc: LB, lab: 'BRK FAN' }); pb(P, XG - 34, 292, { w: 14, h: 14, t: 'FAULT', b: 'ON', bc: LB, lab: 'TERR ON ND' });
  { const X = (XG + 22) / 1000, Y = H / 1000 - 270 / 1000;
    pItem(P, null, X, Y, 'dyn', { type: 'mov', key: 'gearLever', px: X, py: Y, pz: 0, parts: [[merge([box(0.010, 0.010, 0.05, 0, 0, 0.025)]), 'met'], [merge([cyl(0.020, 0.020, 0.024, 'z', 0, 0, 0.058, 22), cyl(0.012, 0.016, 0.006, 'z', 0, 0, 0.043, 16)]), 'wh']], init: g => { g.position.y = 0.045; } }); }
  /* Pilotenteile: Knöpfe unter den Bildschirmen, Lautsprecher, Kniezone */
  [[XP1, XN1, 1], [XP2, XN2, -1]].forEach(q => {
    const [xp, xn, sd] = q, out = xp - sd * 96;
    knob(P, xp - sd * 80, 214, 6, { lab: 'PFD', ls: 2.8 }); knob(P, xn + sd * 80, 214, 6, { lab: 'ND', ls: 2.8, inner: true });
    pb(P, (xp + xn) / 2, 216, { w: 12, h: 11, b: '|', bc: LW, lab: 'PFD/ND XFR', ls: 2.6 });
    pb(P, xn + sd * 28, 216, { w: 13, h: 11, t: 'GPWS', tc: LR, b: 'G/S', bc: LA, fs: 2.6 });
    knob(P, out - sd * 40, 216, 7.5, { lab: 'LOUD SPEAKER', ls: 2.7, marks: [[-120, ''], [120, 'MAX']], ms: 2.4 });
    tog(P, out - sd * 40, 270, { lab: 'CONSOLE/FLOOR', up: 'BRT', mid: 'DIM', dn: 'OFF', pos: -1, fs: 2.4 });
    const a0 = Math.min(xp, xn) - 90, a1 = Math.max(xp, xn) + 90;
    shade(P, q2 => { q2.fillStyle = '#3f4a54'; prr(q2, a0, 470, a1 - a0, 28, 3); q2.fill(); }, 2, 0.5); c2.fillStyle = '#1a1e22'; prr(c2, (a0 + a1) / 2 - 40, 480, 80, 8, 3); c2.fill();
    ptx(P, 'PULL', (a0 + a1) / 2, 506, 2.8, LGD, 'center', 700);
  });
  /* Seitenteile: Lautsprechergitter */
  [s1 + 110, s4 - 110].forEach(xc => { for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) { if (i * i + j * j > 26) continue; c2.fillStyle = '#20262c'; c2.beginPath(); c2.arc(xc + i * 6, 250 + j * 6, 1.7, 0, TAU); c2.fill(); } });
})();

/* ====================== BLENDSCHUTZ: FCU, EFIS, WARNLEUCHTEN ====================== */
const MFCU = new T.MeshBasicMaterial({ map: DU.fcu.t, toneMapped: false });
(function () {
  const P = GSF, c2 = P.x, H = P.HM;
  noise(P, 0, 0, P.WM, H, 30000, 0.04);
  const fw = (x, y, w, h, wi) => { const X = x / 1000, Y = P.H - y / 1000, g = new T.PlaneGeometry(w / 1000, h / 1000); g.translate(X, Y, 0.0005); const u = g.attributes.uv, a = FCU_W[wi][0] / 1024, b = FCU_W[wi][1] / 1024; for (let i = 0; i < u.count; i++) u.setX(i, a + u.getX(i) * (b - a)); shade(P, q => { q.fillStyle = '#0d0f10'; q.fillRect(x - w / 2 - 1.5, y - h / 2 - 1.5, w + 3, h + 3); }); pItem(P, g, X, Y, 'dyn', { type: 'tex', m: MFCU }); };
  /* FCU */
  shade(P, q => { q.fillStyle = PANC; prr(q, XF - 288, 3, 576, 138, 4); q.fill(); }, 3, 0.7);
  c2.fillStyle = 'rgba(255,255,255,0.10)'; c2.fillRect(XF - 284, 3.5, 568, 0.8);
  fw(XF - 205, 36, 42, 27, 0); fw(XF - 100, 36, 42, 27, 1); fw(XF + 92, 36, 66, 27, 2); fw(XF + 215, 36, 56, 27, 3);
  knob(P, XF - 205, 96, 12.5, { h: 14 }); knob(P, XF - 100, 96, 12.5, { h: 14 }); knob(P, XF + 92, 96, 13.5, { h: 14 }); knob(P, XF + 215, 96, 12.5, { h: 14 });
  knob(P, XF + 140, 116, 5.5, { h: 5, marks: [[-45, '100'], [45, '1000']], ms: 2.4, mo: 2.2 });
  ptx(P, 'PUSH TO LEVEL OFF', XF + 215, 125, 2.6, LGD, 'center', 600); ptx(P, 'SPD', XF - 205, 120, 3, LGD, 'center', 700); ptx(P, 'HDG', XF - 100, 120, 3, LGD, 'center', 700); ptx(P, 'ALT', XF + 92, 120, 3, LGD, 'center', 700); ptx(P, 'V/S', XF + 215, 120, 3, LGD, 'center', 700);
  pb(P, XF - 255, 92, { w: 13, h: 10, b: '|', bc: LG, lab: 'SPD MACH', ls: 2.6 });
  pb(P, XF - 152, 104, { w: 15, h: 11, b: '|', bc: LG, bk: 'fcuLoc', lab: 'LOC', ls: 2.9 });
  pb(P, XF - 52, 92, { w: 13, h: 10, lab: 'HDG V/S', ls: 2.5 }); ptx(P, 'TRK FPA', XF - 52, 105, 2.5, LGD, 'center', 700);
  pb(P, XF - 24, 60, { w: 20, h: 13, b: '|', bc: LG, bk: 'ap1', lab: 'AP1', ls: 3 }); pb(P, XF + 24, 60, { w: 20, h: 13, b: '|', bc: LG, bk: 'ap2', lab: 'AP2', ls: 3 });
  pb(P, XF, 104, { w: 22, h: 13, b: '|', bc: LG, bk: 'athr', lab: 'A/THR', ls: 3 });
  pb(P, XF + 152, 104, { w: 15, h: 11, b: '|', bc: LG, lab: 'EXPED', ls: 2.9 }); pb(P, XF + 150, 66, { w: 12, h: 9, b: '|', bc: LG, lab: 'METRIC ALT', ls: 2.3 });
  pb(P, XF + 258, 104, { w: 15, h: 11, b: '|', bc: LG, bk: 'appr', lab: 'APPR', ls: 2.9 });
  /* EFIS-Bedienfelder beider Piloten */
  [XF - 455, XF + 455].forEach((xe, k) => {
    shade(P, q => { q.fillStyle = PANC; prr(q, xe - 96, 3, 192, 138, 4); q.fill(); }, 3, 0.7);
    shade(P, q => { q.fillStyle = '#0d0f10'; q.fillRect(xe - 77, 26, 44, 20); }); lcd(P, xe - 55, 36, 40, 16, 'Std', '#ffab2e', { fs: 11 });
    knob(P, xe - 55, 96, 13, { h: 12, marks: [[-40, 'inHg'], [40, 'hPa']], ms: 2.5, mo: 3.2 });
    pb(P, xe + 6, 34, { w: 14, h: 11, b: '|', bc: LG, bk: 'fd', lab: 'FD', ls: 3 }); pb(P, xe + 34, 34, { w: 14, h: 11, b: '|', bc: LG, lab: 'LS', ls: 3 });
    ['CSTR', 'WPT', 'VOR.D', 'NDB', 'ARPT'].forEach((t, i) => pb(P, xe - 14 + i * 22, 64, { w: 12, h: 9, b: '|', bc: LG, bl: t === 'ARPT', lab: t, ls: 2.4, ld: 2.4 }));
    knob(P, xe + 16, 106, 10, { h: 11, a: 30, marks: [[-60, 'LS'], [-30, 'VOR'], [0, 'NAV'], [30, 'ARC'], [60, 'PLAN']], ms: 2.3, mo: 2.6 });
    knob(P, xe + 70, 106, 10, { h: 11, a: -15, marks: [[-75, '10'], [-45, '20'], [-15, '40'], [15, '80'], [45, '160'], [75, '320']], ms: 2.3, mo: 2.6 });
    /* Hauptwarnleuchten, Autoland, Sidestick-Vorrang, Stoppuhr */
    const xm = k ? XF + 640 : XF - 640, sd = k ? 1 : -1;
    pb(P, xm, 42, { w: 30, h: 24, lens: '#2a0807', t: 'MASTER', b: 'WARN', ink: '#6a1a16', fs: 4.2 }); pb(P, xm, 84, { w: 30, h: 24, lens: '#2a1a05', t: 'MASTER', b: 'CAUT', ink: '#6c4810', fs: 4.2 });
    pb(P, xm + sd * 62, 46, { w: 22, h: 16, lens: '#2a0807', t: 'AUTO', b: 'LAND', ink: '#6a1a16', fs: 3.2 });
    const ar = (x0, y0, col, dir) => { const c3 = P.x; c3.fillStyle = col; c3.beginPath(); c3.moveTo(x0 + dir * 9, y0); c3.lineTo(x0 - dir * 5, y0 - 7); c3.lineTo(x0 - dir * 5, y0 + 7); c3.closePath(); c3.fill(); };
    shade(P, q => { q.fillStyle = '#0b0c0d'; q.fillRect(xm + sd * 62 - 16, 76, 32, 20); }); ar(xm + sd * 62 - 6, 86, '#1b4a22', 1); ar(xm + sd * 62 + 7, 86, '#4a1210', -1);
    ptx(P, 'CAPT', xm + sd * 62, 102, 2.6, LGD, 'center', 700);
    knob(P, xm + sd * 122, 70, 8, { h: 6, ptr: false, col: ['#4a4f55', '#202326'] }); ptx(P, 'CHRONO', xm + sd * 122, 88, 2.6, LGD, 'center', 700);
  });
})();

/* ====================== MITTELSOCKEL ====================== */
(function () {
  const P = PED, c2 = P.x;
  noise(P, 0, 0, P.WM, P.HM, 22000, 0.035);
  /* ECAM-Bedienfeld */
  mod(P, 66, 4, 368, 114, '', { ns: false });
  [['T.O CONFIG', 'ENG', 'BLEED', 'PRESS', 'ELEC', 'HYD', 'FUEL', 'EMER CANC'], ['CLR', 'APU', 'COND', 'DOOR', 'WHEEL', 'F/CTL', 'ALL', 'CLR'], ['', 'STS', '', '', '', '', '', 'RCL']].forEach((row, r) => row.forEach((t, i) => {
    if (!t) return; const x = i === 0 ? 104 : i === 7 ? 398 : 146 + (i - 1) * 36, y = 28 + r * 31;
    pb(P, x, y, { w: i === 0 || i === 7 ? 30 : 28, h: 17, t, ink: true, fs: t.length > 6 ? 3 : 3.6, b: '|', bc: t === 'CLR' ? LW : LW, bk: t === 'HYD' ? 'ecpHyd' : t === 'DOOR' ? 'ecpDoor' : null });
  }));
  knob(P, 254, 94, 6, { lab: 'UPPER DISPLAY', ls: 2.4 }); knob(P, 322, 94, 6, { lab: 'LOWER DISPLAY', ls: 2.4 });
  mod(P, 6, 4, 56, 114, 'SWITCHING', { ts: 2.6, ns: true }); ['ATT HDG', 'AIR DATA', 'EIS DMC'].forEach((t, i) => knob(P, 34, 34 + i * 32, 5.5, { lab: t, ls: 2.3, a: 0, marks: [[-50, ''], [50, '']] }));
  mod(P, 438, 4, 56, 114, '', { ns: true }); knob(P, 466, 34, 5.5, { lab: 'ECAM/ND XFR', ls: 2.2 }); pb(P, 466, 74, { w: 12, h: 10, b: '|', lab: 'DFDR EVENT', ls: 2.2 }); pb(P, 466, 102, { w: 12, h: 10, b: '|', lab: 'PRINT', ls: 2.2 });
  /* Schubhebel-Quadrant */
  shade(P, q => { q.fillStyle = '#2b3138'; prr(q, 166, 128, 168, 288, 6); q.fill(); }, 3, 0.6);
  slot(P, 214, tlY(0.40), tlY(-0.56), 10); slot(P, 286, tlY(0.40), tlY(-0.56), 10);
  [['TOGA', 0.35], ['FLX MCT', 0.272], ['CL', 0.1875], ['0', -0.30], ['REV', -0.36], ['FULL', -0.52]].forEach(d => { const y = tlY(d[1]); pln(P, [[196, y], [232, y]], LGD, 0.8); pln(P, [[268, y], [304, y]], LGD, 0.8); ptx(P, d[0], 192, y, 3.2, LGD, 'right', 700); ptx(P, d[0], 308, y, 3.2, LGD, 'left', 700); });
  c2.fillStyle = 'rgba(56,224,112,0.85)'; c2.fillRect(248, tlY(0.1875), 4, tlY(-0.30) - tlY(0.1875)); ptx(P, 'A/THR', 250, tlY(0.1875) - 6, 2.8, LG, 'center', 700);
  ptx(P, '1', 214, 400, 5, LGD, 'center', 700); ptx(P, '2', 286, 400, 5, LGD, 'center', 700); ptx(P, 'THR LVR', 250, 140, 3, LGD, 'center', 700);
  /* Störklappen- und Klappenhebel */
  slot(P, 116, lvY(0.36), lvY(-0.31), 9); ptx(P, 'SPEED BRAKE', 116, 160, 3.2, LGD, 'center', 700);
  [['RET', 0.30], ['1/2', 0.02], ['FULL', -0.25]].forEach(d => { const y = lvY(d[1]); pln(P, [[124, y], [134, y]], LGD, 0.7); ptx(P, d[0], 137, y, 3, LGD, 'left', 700); });
  slot(P, 384, lvY(0.36), lvY(-0.34), 9); ptx(P, 'FLAPS', 384, 160, 3.2, LGD, 'center', 700);
  [['0', 0.28], ['1', 0.14], ['2', 0], ['3', -0.14], ['FULL', -0.28]].forEach(d => { const y = lvY(d[1]); pln(P, [[366, y], [376, y]], LGD, 0.7); ptx(P, d[0], 362, y, 3.2, LGD, 'right', 700); });
  /* Trimmrad-Schlitze und Trimmskala */
  [[16, 40], [484, 460]].forEach(q => { slot(P, q[0], 158, 362, 20); ptx(P, 'UP', q[1], 176, 2.8, LGD, 'center', 700); ptx(P, 'DN', q[1], 344, 2.8, LGD, 'center', 700); c2.fillStyle = 'rgba(56,224,112,0.8)'; c2.fillRect(q[1] - 1.5, 226, 3, 62); for (let i = 0; i <= 8; i++) pln(P, [[q[1] - 4, 188 + i * 18], [q[1] + 4, 188 + i * 18]], LGD, 0.5); ptx(P, 'PITCH TRIM', q[1], 382, 2.4, LGD, 'center', 700); });
  /* Triebwerks-Hauptschalter und Startwahlschalter */
  mod(P, 118, 420, 264, 100, 'ENG', { ts: 3.2 });
  [[205, 'MASTER 1', 160], [295, 'MASTER 2', 340]].forEach((q, k) => {
    ptx(P, q[1], q[0], 433, 3, LGD, 'center', 700); ptx(P, 'ON', q[0] + 15, 449, 2.6, LGD, 'left', 700); ptx(P, 'OFF', q[0] + 15, 482, 2.6, LGD, 'left', 700);
    shade(P, x3 => { x3.fillStyle = '#101214'; x3.fillRect(q[0] - 9, 444, 18, 42); }); pb(P, q[2], 465, { w: 18, h: 20, t: 'FIRE', tc: LR, b: 'FAULT', bc: LA, fs: 3.2 });
    const X = q[0] / 1000, Y = P.H - 465 / 1000;
    pItem(P, merge([box(0.003, 0.038, 0.020, X - 0.011, Y, 0.010), box(0.003, 0.038, 0.020, X + 0.011, Y, 0.010)]), X, Y, 'blk');
    pItem(P, null, X, Y, 'dyn', { type: 'mov', key: 'eng' + (k + 1), px: X, py: Y, pz: 0.004, parts: [[cyl(0.0035, 0.0035, 0.03, 'z', 0, 0, 0.015, 10), 'met'], [merge([cyl(0.0105, 0.0105, 0.020, 'z', 0, 0, 0.038, 18)]), 'blk'], [box(0.0216, 0.003, 0.0202, 0, 0, 0.038), 'wh']], init: g => { g.rotation.x = 0.45; } });
  });
  knob(P, 250, 497, 11, { lab: '', a: 0, marks: [[-55, 'CRANK'], [0, 'NORM'], [55, 'IGN START']], ms: 2.6, mo: 4 }); ptx(P, 'MODE', 250, 515, 2.8, LGD, 'center', 700);
  [[60, 'PED FLOOD'], [440, 'CONSOLE FLOOR']].forEach(q => { mod(P, q[0] - 54, 420, 108, 100, '', { ns: true }); knob(P, q[0], 468, 7, { lab: q[1], ls: 2.6, marks: [[-120, 'OFF'], [120, 'BRT']], ms: 2.4 }); });
  /* Funkbedienteile (RMP), Wetterradar, Audiobedienteile (ACP), Transponder */
  const rmp = (x0, y0, n) => {
    mod(P, x0, y0, 170, 134, 'RMP ' + n, { ts: 2.8, ty: 128 });
    lcd(P, x0 + 44, y0 + 24, 60, 16, '122.800', LG, { fs: 9 }); lcd(P, x0 + 126, y0 + 24, 60, 16, '121.500', LG, { fs: 9 });
    pb(P, x0 + 85, y0 + 24, { w: 14, h: 11, ink: true, t: '↔', fs: 5 }); ptx(P, 'ACTIVE', x0 + 44, y0 + 10, 2.4, LGD, 'center', 700); ptx(P, 'STBY/CRS', x0 + 126, y0 + 10, 2.4, LGD, 'center', 700);
    ['VHF1', 'VHF2', 'VHF3', 'HF1', 'SEL', 'HF2', 'AM'].forEach((t, i) => pb(P, x0 + 19 + i * 22, y0 + 56, { w: 14, h: 10, b: '|', bc: t === 'SEL' ? LA : LG, bl: t === 'VHF1', lab: t, ls: 2.3, ld: 2.2 }));
    ['NAV', 'VOR', 'ILS', 'MLS', 'ADF', 'BFO'].forEach((t, i) => pb(P, x0 + 22 + i * 25, y0 + 86, { w: 14, h: 10, b: '|', bc: LG, lab: t, ls: 2.3, ld: 2.2, guard: t === 'NAV' }));
    tog(P, x0 + 22, y0 + 112, { up: 'ON', dn: '', pos: 1, fs: 2.3 }); knob(P, x0 + 140, y0 + 110, 11, { h: 9, inner: true, ptr: false });
  };
  rmp(8, 526, 1); rmp(322, 526, 2);
  mod(P, 184, 526, 132, 134, 'WXR', { ts: 2.8, ty: 128 });
  tog(P, 214, 568, { lab: 'SYS', up: '1', mid: 'OFF', dn: '2', pos: 1, fs: 2.4 }); tog(P, 262, 568, { lab: 'PWS', up: 'AUTO', dn: 'OFF', pos: 1, fs: 2.4 });
  knob(P, 214, 616, 9, { lab: 'GAIN', ls: 2.5, marks: [[-60, ''], [0, 'CAL'], [60, 'MAX']], ms: 2.2 }); knob(P, 286, 616, 9, { lab: 'MODE', ls: 2.5, a: -40, marks: [[-40, 'WX'], [0, 'WX+T'], [40, 'TURB'], [80, 'MAP']], ms: 2.1, mo: 3.8 });
  knob(P, 250, 645, 6, { h: 5, lab: '', a: 10 }); ptx(P, 'TILT', 268, 652, 2.5, LGD, 'left', 700);
  const acp = (x0, y0) => {
    mod(P, x0, y0, 170, 126, '', { ns: true });
    ['VHF1', 'VHF2', 'VHF3', 'HF1', 'HF2', 'INT', 'CAB'].forEach((t, i) => pb(P, x0 + 16 + i * 23, y0 + 20, { w: 18, h: 13, t: 'CALL', tc: LA, b: '|', bc: LG, bl: t === 'VHF1', lab: t, ls: 2.3, ld: 2.2, fs: 2.4 }));
    ['VHF1', 'VHF2', 'VHF3', 'HF1', 'HF2', 'INT', 'CAB', 'PA'].forEach((t, i) => { knob(P, x0 + 15 + i * 20.5, y0 + 62, 5.6, { h: 5, ptr: false, col: ['#5f666e', '#2a2e33'] }); ptx(P, t, x0 + 15 + i * 20.5, y0 + 74, 2.2, LGD, 'center', 700); });
    ['VOR1', 'VOR2', 'MKR', 'ILS', 'ADF1', 'ADF2'].forEach((t, i) => { knob(P, x0 + 18 + i * 27, y0 + 95, 4.5, { h: 4, ptr: false, col: ['#5f666e', '#2a2e33'] }); ptx(P, t, x0 + 18 + i * 27, y0 + 106, 2.2, LGD, 'center', 700); });
    tog(P, x0 + 150, y0 + 113, { up: 'INT', dn: 'RAD', pos: 0, fs: 2.2 });
  };
  acp(8, 666); acp(322, 666);
  mod(P, 184, 666, 132, 126, 'ATC / TCAS', { ts: 2.8, ty: 120 }); lcd(P, 250, 690, 74, 16, '2000', LG, { fs: 10 });
  pb(P, 210, 722, { w: 16, h: 11, t: 'FAIL', tc: LA, lab: 'ATC', ls: 2.3, fs: 2.6 }); pb(P, 290, 722, { w: 16, h: 11, ink: true, t: 'IDENT', fs: 2.6 });
  knob(P, 214, 760, 8.5, { lab: '', a: 0, marks: [[-50, 'STBY'], [0, 'AUTO'], [50, 'ON']], ms: 2.2, mo: 3.4 }); knob(P, 286, 760, 8.5, { lab: '', a: 50, marks: [[-50, 'STBY'], [0, 'TA'], [50, 'TA/RA']], ms: 2.2, mo: 3.4 });
  /* Parkbremse, Seitenrudertrimmung, Cockpittür */
  mod(P, 8, 798, 170, 106, 'PARK BRK', { ts: 3.2 }); ptx(P, 'ON', 140, 832, 3, LGD, 'center', 700); ptx(P, 'OFF', 44, 832, 3, LGD, 'center', 700);
  shade(P, q => { q.fillStyle = '#121416'; q.beginPath(); q.arc(93, 856, 18, 0, TAU); q.fill(); });
  { const X = 0.093, Y = P.H - 0.856; pItem(P, null, X, Y, 'dyn', { type: 'mov', key: 'pbrk', px: X, py: Y, pz: 0, parts: [[cyl(0.007, 0.008, 0.022, 'z', 0, 0, 0.011, 12), 'met'], [rbox(0.062, 0.016, 0.022, 0.006, 0, 0, 0.030), 'grip']], init: g => { g.rotation.z = 0; } }); }
  mod(P, 184, 798, 132, 106, 'RUD TRIM', { ts: 3.2 }); knob(P, 222, 856, 11, { h: 10, marks: [[-60, 'NOSE L'], [60, 'NOSE R']], ms: 2.4, mo: 4.6 }); lcd(P, 284, 840, 46, 14, 'L 0.0', LG, { fs: 8 }); pb(P, 284, 872, { w: 16, h: 11, ink: true, t: 'RESET', fs: 2.6 });
  mod(P, 322, 798, 170, 106, 'COCKPIT DOOR', { ts: 3.2 }); tog(P, 360, 858, { up: 'UNLOCK', mid: 'NORM', dn: 'LOCK', pos: 0, fs: 2.5 }); pb(P, 430, 846, { w: 22, h: 16, t: 'OPEN', tc: LA, b: 'FAULT', bc: LA, fs: 2.8 }); pb(P, 470, 870, { w: 14, h: 10, b: '|', bc: LB, lab: 'VIDEO', ls: 2.4 });
})();

/* ====================== MCDU-Vorderseite (für beide Geräte) ====================== */
(function () {
  const P = MCD, c2 = P.x;
  c2.fillStyle = '#23272c'; prr(c2, 2, 2, 142, 224, 6); c2.fill();
  shade(P, q => { q.fillStyle = '#000'; q.fillRect(17, 9, 112, 90); }, 2, 0.8);
  pItem(P, new T.PlaneGeometry(0.110, 0.088).translate(0.073, P.H - 0.054, 0.0006), 0.073, P.H - 0.054, 'dyn', { type: 'tex', m: new T.MeshBasicMaterial({ map: DU.mcdu.t, toneMapped: false }) });
  for (let i = 0; i < 6; i++) { key(P, 8.5, 22 + i * 13.4, 9, 7, '—', { fs: 3 }); key(P, 137.5, 22 + i * 13.4, 9, 7, '—', { fs: 3 }); }
  [['DIR', 'PROG', 'PERF', 'INIT', 'DATA', ''], ['F-PLN', 'RAD NAV', 'FUEL PRED', 'SEC F-PLN', 'ATC COMM', 'MCDU MENU'], ['AIRPORT', '', '', '', '', '']].forEach((row, r) => row.forEach((t, i) => { if (t || r < 2) key(P, 14 + i * 23.4, 111 + r * 13, 19, 10, t); }));
  [[37.4, 137, '←'], [60.8, 137, '↑'], [14, 150, ''], [37.4, 150, '→'], [60.8, 150, '↓']].forEach(q => key(P, q[0], q[1], 19, 10, q[2], { fs: 5 }));
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '+/-'].forEach((t, i) => key(P, 16 + (i % 3) * 17, 170 + Math.floor(i / 3) * 13.5, 13, 10, t, { fs: 4.6 }));
  'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').concat(['/', 'SP', 'OVFY', 'CLR']).forEach((t, i) => key(P, 79 + (i % 5) * 14.6, 141 + Math.floor(i / 5) * 13.2, 12, 10, t, { fs: t.length > 2 ? 2.6 : 4.4, col: '#2f343a' }));
  ['FAIL', 'FM1', 'IND', 'RDY', 'FM2'].forEach((t, i) => ptx(P, t, 14 + i * 13, 223, 2.4, DIM, 'center', 700)); ptx(P, 'BRT', 130, 223, 2.4, LGD, 'center', 700);
})();

/* ====================== ÜBERKOPFPANEEL ====================== */
(function () {
  const P = OVH, c2 = P.x, L = (pts, w) => pln(P, pts, LGD, w || 0.75);
  noise(P, 0, 0, P.WM, P.HM, 30000, 0.035);
  /* vorderste Reihe: Aussenlicht, APU, Zeichen, Innenlicht */
  mod(P, 6, 884, 328, 92, 'EXT LT');
  [['STROBE', 'ON', 'AUTO', 'OFF', 'tStrobe'], ['BEACON', 'ON', '', 'OFF', 'tBeacon'], ['WING', 'ON', '', 'OFF', ''], ['NAV & LOGO', '1', 'OFF', '2', 'tNav'], ['RWY TURN OFF', 'ON', '', 'OFF', 'tRwy'], ['LAND L', 'ON', 'OFF', 'RETRACT', 'tLand'], ['LAND R', 'ON', 'OFF', 'RETRACT', 'tLand'], ['NOSE', 'T.O', 'TAXI', 'OFF', 'tNose']].forEach((q, i) => tog(P, 30 + i * 40, 938, { lab: q[0], up: q[1], mid: q[2], dn: q[3], key: q[4] || null, pos: q[4] ? -1 : -1, fs: 2.4, ls: 2.5 }));
  mod(P, 338, 884, 110, 92, 'APU');
  pb(P, 365, 936, { w: 17, h: 17, t: 'FAULT', b: 'ON', bc: LB, bk: 'apuOn', lab: 'MASTER SW', ls: 2.6 }); pb(P, 420, 936, { w: 17, h: 17, t: 'ON', tc: LB, tk: 'apuStart', b: 'AVAIL', bc: LG, bk: 'apuAvail', lab: 'START', ls: 2.6 });
  mod(P, 452, 884, 122, 92, 'SIGNS');
  [['SEAT BELTS', 'ON', '', 'OFF', 'tSeat'], ['NO SMOKING', 'ON', 'AUTO', 'OFF', 'tSmoke'], ['EMER EXIT LT', 'ON', 'ARM', 'OFF', 'tExit']].forEach((q, i) => tog(P, 476 + i * 38, 938, { lab: q[0], up: q[1], mid: q[2], dn: q[3], key: q[4], fs: 2.4, ls: 2.4 }));
  mod(P, 578, 884, 216, 92, 'INT LT');
  knob(P, 606, 940, 7, { lab: 'OVHD INTEG LT', ls: 2.4, marks: [[-120, 'OFF'], [120, 'BRT']], ms: 2.2 });
  [['ICE IND & STBY COMPASS', 'ON', '', 'OFF'], ['DOME', 'BRT', 'DIM', 'OFF'], ['ANN LT', 'TEST', 'BRT', 'DIM']].forEach((q, i) => tog(P, 660 + i * 46, 938, { lab: q[0], up: q[1], mid: q[2], dn: q[3], pos: i === 2 ? 0 : -1, fs: 2.4, ls: i ? 2.5 : 2.0 }));
  /* Scheibenwischer, Enteisung, Kabinendruck */
  mod(P, 6, 790, 146, 90, 'WIPER'); knob(P, 42, 842, 8, { marks: [[-60, 'OFF'], [0, 'SLOW'], [60, 'FAST']], ms: 2.4 }); pb(P, 112, 842, { w: 15, h: 15, b: 'ON', bc: LB, lab: 'RAIN RPLNT', ls: 2.5 });
  mod(P, 156, 790, 244, 90, 'ANTI ICE');
  [['WING', 192], ['ENG 1', 246], ['ENG 2', 300]].forEach(q => pb(P, q[1], 842, { w: 15, h: 15, t: 'FAULT', b: 'ON', bc: LB, lab: q[0], ls: 2.6 })); pb(P, 362, 842, { w: 15, h: 15, t: 'FAULT', b: 'ON', bc: LB, lab: 'PROBE/WINDOW HEAT', ls: 2.3 });
  mod(P, 404, 790, 238, 90, 'CABIN PRESS');
  tog(P, 440, 844, { lab: 'MAN V/S CTL', up: 'UP', dn: 'DN', pos: 0, fs: 2.4, ls: 2.4 }); pb(P, 495, 842, { w: 15, h: 15, t: 'FAULT', b: 'MAN', lab: 'MODE SEL', ls: 2.5 });
  knob(P, 560, 846, 9, { lab: 'LDG ELEV', ls: 2.5, marks: [[-120, 'AUTO'], [-60, '0'], [0, '4'], [60, '8'], [120, '14']], ms: 2.2 }); pb(P, 618, 842, { w: 15, h: 15, b: 'ON', bc: LB, lab: 'DITCHING', ls: 2.5, guard: true });
  mod(P, 646, 790, 148, 90, 'WIPER'); pb(P, 682, 842, { w: 15, h: 15, b: 'ON', bc: LB, lab: 'RAIN RPLNT', ls: 2.5 }); knob(P, 754, 842, 8, { marks: [[-60, 'OFF'], [0, 'SLOW'], [60, 'FAST']], ms: 2.4 });
  /* Klimaanlage mit Leitungsschema */
  mod(P, 6, 600, 146, 62, 'CALLS'); ['MECH', 'FWD', 'AFT', 'ALL'].forEach((t, i) => pb(P, 26 + i * 33, 640, { w: 15, h: 12, ink: true, t, fs: 2.6, b: '|', bc: LB }));
  mod(P, 6, 666, 146, 120, 'OXYGEN'); pb(P, 40, 716, { w: 15, h: 15, b: 'OFF', lab: 'CREW SUPPLY', ls: 2.4 }); pb(P, 112, 716, { w: 15, h: 15, t: 'SYS ON', tc: LW, lab: 'MASK MAN ON', ls: 2.4, guard: true }); pb(P, 76, 762, { w: 15, h: 13, t: 'SYS ON', tc: LW, lab: 'PASSENGER', ls: 2.4 });
  mod(P, 156, 600, 486, 186, 'AIR COND');
  L([[196, 748], [196, 696], [604, 696], [604, 748]]); L([[250, 696], [250, 712]]); L([[550, 696], [550, 712]]); L([[330, 696], [330, 748]]); L([[470, 680], [470, 696]]);
  knob(P, 202, 640, 9, { lab: 'PACK FLOW', ls: 2.5, marks: [[-60, 'LO'], [0, 'NORM'], [60, 'HI']], ms: 2.3 });
  [['COCKPIT', 300], ['FWD CABIN', 380], ['AFT CABIN', 460]].forEach(q => knob(P, q[1], 642, 10, { lab: q[0], ls: 2.6, marks: [[-120, 'COLD'], [0, ''], [120, 'HOT']], ms: 2.3 }));
  pb(P, 568, 642, { w: 15, h: 15, t: 'FAULT', b: 'OFF', lab: 'HOT AIR', ls: 2.5 });
  pb(P, 196, 752, { w: 15, h: 15, t: 'FAULT', b: 'OFF', lab: 'ENG 1 BLEED', ls: 2.4, ld: -21 }); pb(P, 250, 718, { w: 15, h: 15, t: 'FAULT', b: 'OFF', lab: 'PACK 1', ls: 2.5 });
  pb(P, 330, 752, { w: 15, h: 15, t: 'FAULT', b: 'ON', bc: LB, bk: 'apuBleed', lab: 'APU BLEED', ls: 2.4, ld: -21 }); knob(P, 400, 722, 8.5, { lab: 'X BLEED', ls: 2.5, marks: [[-60, 'SHUT'], [0, 'AUTO'], [60, 'OPEN']], ms: 2.2 });
  pb(P, 470, 666, { w: 15, h: 15, b: 'ON', bc: LB, lab: 'RAM AIR', ls: 2.5, guard: true }); pb(P, 550, 718, { w: 15, h: 15, t: 'FAULT', b: 'OFF', lab: 'PACK 2', ls: 2.5 }); pb(P, 604, 752, { w: 15, h: 15, t: 'FAULT', b: 'OFF', lab: 'ENG 2 BLEED', ls: 2.4, ld: -21 });
  mod(P, 646, 600, 148, 62, 'ENG'); ptx(P, 'MAN START', 720, 614, 2.5, LGD, 'center', 700); [['1', 690], ['2', 750]].forEach(q => pb(P, q[1], 640, { w: 15, h: 13, b: 'ON', bc: LB, lab: q[0], ls: 2.5 }));
  mod(P, 646, 666, 148, 120, 'VENTILATION'); [['BLOWER', 682, 712], ['EXTRACT', 756, 712], ['CAB FANS', 719, 760]].forEach(q => pb(P, q[1], q[2], { w: 15, h: 15, t: q[0] === 'CAB FANS' ? '' : 'FAULT', b: q[0] === 'CAB FANS' ? 'OFF' : 'OVRD', lab: q[0], ls: 2.5 }));
  /* Stromversorgung */
  mod(P, 6, 440, 146, 62, 'RCDR'); [['GND CTL', 'ON'], ['CVR ERASE', ''], ['CVR TEST', '']].forEach((q, i) => pb(P, 30 + i * 46, 478, { w: 14, h: 13, b: q[1], bc: LB, ink: !q[1], t: q[1] ? '' : q[0].split(' ')[1], fs: 2.4, lab: q[0], ls: 2.3 }));
  mod(P, 6, 506, 146, 90, 'GPWS'); [['SYS', 'FAULT', 'OFF'], ['G/S MODE', '', 'OFF'], ['FLAP MODE', '', 'OFF']].forEach((q, i) => pb(P, 30 + i * 46, 540, { w: 14, h: 13, t: q[1], b: q[2], lab: q[0], ls: 2.3 })); pb(P, 52, 580, { w: 14, h: 13, b: 'ON', bc: LB, lab: 'LDG FLAP 3', ls: 2.3 }); pb(P, 104, 580, { w: 14, h: 13, t: 'FAULT', b: 'OFF', lab: 'TERR', ls: 2.3 });
  mod(P, 156, 440, 486, 156, 'ELEC');
  L([[230, 548], [560, 548]]); L([[230, 548], [230, 556]]); L([[330, 548], [330, 556]]); L([[470, 548], [470, 556]]); L([[560, 548], [560, 556]]); L([[400, 538], [400, 548]]); L([[260, 494], [260, 548]], 0.5); L([[330, 494], [330, 548]], 0.5);
  [['BAT 1', 262], ['BAT 2', 330]].forEach(q => { lcd(P, q[1], 460, 28, 11, '28.1', LG, { fs: 7.5 }); pb(P, q[1], 486, { w: 15, h: 15, t: 'FAULT', b: 'OFF', lab: q[0], ls: 2.5, ld: 2.5 }); });
  pb(P, 470, 486, { w: 15, h: 15, t: 'FAULT', b: 'ALTN', lab: 'AC ESS FEED', ls: 2.4 }); pb(P, 560, 486, { w: 15, h: 15, t: 'FAULT', b: 'OFF', lab: 'GALY & CAB', ls: 2.4 });
  pb(P, 194, 526, { w: 14, h: 13, t: 'FAULT', lab: 'IDG 1', ls: 2.4, guard: true }); pb(P, 604, 526, { w: 14, h: 13, t: 'FAULT', lab: 'IDG 2', ls: 2.4, guard: true });
  pb(P, 230, 570, { w: 15, h: 15, t: 'FAULT', tk: 'genF1', b: 'OFF', lab: '', ls: 2.5 }); ptx(P, 'GEN 1', 230, 588, 2.5, LGD, 'center', 700);
  pb(P, 330, 570, { w: 15, h: 15, t: 'FAULT', b: 'OFF' }); ptx(P, 'APU GEN', 330, 588, 2.5, LGD, 'center', 700);
  pb(P, 400, 526, { w: 15, h: 15, b: 'OFF', lab: 'BUS TIE', ls: 2.5 });
  pb(P, 470, 570, { w: 15, h: 15, t: 'AVAIL', tc: LG, tk: 'extAvail', b: 'ON', bc: LB, bk: 'extOn' }); ptx(P, 'EXT PWR', 470, 588, 2.5, LGD, 'center', 700);
  pb(P, 560, 570, { w: 15, h: 15, t: 'FAULT', tk: 'genF2', b: 'OFF' }); ptx(P, 'GEN 2', 560, 588, 2.5, LGD, 'center', 700);
  mod(P, 646, 440, 148, 80, 'CARGO SMOKE'); [['DISCH FWD', 682], ['DISCH AFT', 756]].forEach(q => pb(P, q[1], 482, { w: 15, h: 13, t: 'SMOKE', tc: LR, b: 'DISCH', bc: LW, lab: q[0], ls: 2.3, guard: true })); pb(P, 719, 508, { w: 12, h: 9, ink: true, t: 'TEST', fs: 2.4 });
  mod(P, 646, 524, 148, 72, 'CARGO HEAT'); knob(P, 690, 562, 8, { marks: [[-90, 'COLD'], [90, 'HOT']], ms: 2.2 }); pb(P, 752, 562, { w: 14, h: 13, t: 'FAULT', b: 'OFF', lab: 'HOT AIR', ls: 2.3 });
  /* Kraftstoff mit Tankschema */
  mod(P, 6, 300, 146, 136, 'EMER ELEC PWR'); pb(P, 80, 332, { w: 22, h: 12, t: 'RAT & EMER GEN', tc: LR, fs: 2.2 }); pb(P, 42, 384, { w: 15, h: 15, t: 'FAULT', b: 'ON', bc: LB, lab: 'MAN ON', ls: 2.4, guard: true }); pb(P, 114, 384, { w: 15, h: 15, b: 'OFF', lab: 'GEN 1 LINE', ls: 2.4 }); pb(P, 80, 420, { w: 12, h: 9, ink: true, t: 'TEST', fs: 2.4 });
  mod(P, 156, 300, 486, 136, 'FUEL');
  [[172, 316], [326, 476], [484, 626]].forEach((q, i) => { c2.strokeStyle = LGD; c2.lineWidth = 0.75; c2.strokeRect(q[0], 352, q[1] - q[0], 72); ptx(P, ['L TK PUMPS', 'CTR TK PUMPS', 'R TK PUMPS'][i], (q[0] + q[1]) / 2, 364, 2.6, LGD, 'center', 700); });
  [[210, '1'], [266, '2'], [366, '1'], [440, '2'], [530, '1'], [588, '2']].forEach(q => pb(P, q[0], 398, { w: 15, h: 15, t: 'FAULT', b: 'OFF', lab: q[1], ls: 2.4, ld: 2.3 }));
  pb(P, 403, 398, { w: 15, h: 15, t: 'FAULT', b: 'MAN', lab: 'MODE SEL', ls: 2.2 });
  L([[238, 352], [238, 330], [562, 330], [562, 352]]); pb(P, 400, 330, { w: 15, h: 15, t: 'OPEN', tc: LG, b: 'ON', bc: LB, lab: 'X FEED', ls: 2.5, ld: 2.5 });
  mod(P, 646, 300, 148, 136, 'ENG'); ptx(P, 'FADEC GND PWR', 720, 322, 2.5, LGD, 'center', 700); [['1', 690], ['2', 750]].forEach(q => pb(P, q[1], 348, { w: 14, h: 13, b: 'ON', bc: LB, lab: q[0], ls: 2.4 }));
  ptx(P, 'N1 MODE', 720, 384, 2.5, LGD, 'center', 700); [['1', 690], ['2', 750]].forEach(q => pb(P, q[1], 410, { w: 14, h: 13, t: 'FAULT', b: 'ON', bc: LB, lab: q[0], ls: 2.4 }));
  /* Hydraulik */
  mod(P, 6, 170, 146, 62, 'EVAC'); pb(P, 34, 206, { w: 15, h: 13, t: 'EVAC', tc: LR, b: 'ON', bc: LW, lab: 'COMMAND', ls: 2.4, guard: true }); pb(P, 80, 206, { w: 12, h: 9, ink: true, t: 'HORN', fs: 2.2 }); tog(P, 124, 208, { up: 'CAPT', dn: 'CAPT&PURS', pos: 1, fs: 2.0 });
  mod(P, 6, 236, 146, 60, 'FLT CTL'); ['ELAC 1', 'SEC 1', 'FAC 1'].forEach((t, i) => pb(P, 32 + i * 44, 270, { w: 15, h: 14, t: 'FAULT', b: 'OFF', lab: t, ls: 2.4 }));
  mod(P, 156, 170, 486, 126, 'HYD');
  L([[206, 196], [206, 238]]); L([[380, 196], [380, 238]]); L([[560, 196], [560, 238]]); L([[206, 228], [470, 228]], 0.5); L([[470, 228], [560, 228]], 0.5);
  ptx(P, 'GREEN', 206, 190, 2.8, LGD, 'center', 700); ptx(P, 'BLUE', 380, 190, 2.8, LGD, 'center', 700); ptx(P, 'YELLOW', 560, 190, 2.8, LGD, 'center', 700);
  pb(P, 206, 256, { w: 16, h: 16, t: 'FAULT', tk: 'hydF1', b: 'OFF' }); ptx(P, 'ENG 1 PUMP', 206, 276, 2.4, LGD, 'center', 700);
  pb(P, 296, 214, { w: 15, h: 15, lab: 'RAT MAN ON', ls: 2.4, guard: true });
  pb(P, 380, 256, { w: 16, h: 16, t: 'FAULT', b: 'OFF' }); ptx(P, 'ELEC PUMP', 380, 276, 2.4, LGD, 'center', 700);
  pb(P, 470, 210, { w: 15, h: 15, t: 'FAULT', b: 'OFF', lab: 'PTU', ls: 2.5 });
  pb(P, 560, 256, { w: 16, h: 16, t: 'FAULT', tk: 'hydF2', b: 'OFF' }); ptx(P, 'ENG 2 PUMP', 560, 276, 2.4, LGD, 'center', 700);
  pb(P, 614, 214, { w: 15, h: 15, t: 'FAULT', b: 'ON', bc: LB, bk: 'yElec', lab: 'ELEC PUMP', ls: 2.3 });
  mod(P, 646, 170, 148, 126, 'FLT CTL'); ['ELAC 2', 'SEC 2', 'SEC 3'].forEach((t, i) => pb(P, 676 + i * 44, 210, { w: 15, h: 14, t: 'FAULT', b: 'OFF', lab: t, ls: 2.4 })); pb(P, 720, 264, { w: 15, h: 14, t: 'FAULT', b: 'OFF', lab: 'FAC 2', ls: 2.4 });
  /* Brandschutz, Trägheitsnavigation, Wartung */
  mod(P, 156, 8, 486, 158, 'FIRE');
  [[214, 'ENG 1'], [400, 'APU'], [586, 'ENG 2']].forEach(q => { pb(P, q[0], 62, { w: 40, h: 28, lens: '#3a0b09', t: q[1], b: 'FIRE', ink: '#8a2a24', fs: 4.6, guard: '#d43a30', lab: 'PUSH', ls: 2.6, ld: -36 }); });
  [[186, 'AGENT 1'], [242, 'AGENT 2'], [372, 'AGENT'], [558, 'AGENT 1'], [614, 'AGENT 2']].forEach(q => pb(P, q[0], 132, { w: 15, h: 14, t: 'SQUIB', tc: LW, b: 'DISCH', bc: LA, lab: q[1], ls: 2.3, fs: 2.5 }));
  [[290, 132], [428, 132], [510, 132]].forEach(q => pb(P, q[0], q[1], { w: 13, h: 10, ink: true, t: 'TEST', fs: 2.4 }));
  mod(P, 6, 8, 146, 158, 'ADIRS'); lcd(P, 79, 34, 118, 13, 'TK/GS 266  0', LG, { fs: 7 }); knob(P, 30, 60, 6.5, { lab: 'DATA', ls: 2.2 }); knob(P, 128, 60, 6.5, { lab: 'SYS', ls: 2.2 });
  [['IR 1', 30], ['IR 3', 79], ['IR 2', 128]].forEach(q => { pb(P, q[1], 94, { w: 14, h: 13, t: 'FAULT', b: 'OFF', lab: q[0], ls: 2.3, ld: 2.4 }); knob(P, q[1], 140, 7.5, { a: 0, marks: [[-50, 'OFF'], [0, 'NAV'], [50, 'ATT']], ms: 2.1, mo: 2.4 }); });
  mod(P, 646, 8, 148, 158, 'MAINT'); pb(P, 680, 50, { w: 14, h: 13, b: 'ON', bc: LB, lab: 'BLUE PUMP OVRD', ls: 2.0, guard: true }); pb(P, 756, 50, { w: 14, h: 13, ink: true, t: 'TEST', lab: 'APU AUTO EXTG', ls: 2.0, fs: 2.4 });
  pb(P, 680, 110, { w: 14, h: 13, b: 'ON', bc: LB, lab: 'HIGH ALT LDG', ls: 2.0 }); pb(P, 756, 110, { w: 14, h: 13, b: 'ON', bc: LB, lab: 'CVR MIC', ls: 2.0 });
})();

/* ====================== SEITENKONSOLEN ====================== */
CON.forEach(P => {
  const c2 = P.x, s = P.side, zx = z => s > 0 ? (CON_Z + CON_W - z) * 1000 : (-CON_Z - z) * 1000, xy = x => (x - 2.83) * 1000;
  noise(P, 0, 0, P.WM, P.HM, 16000, 0.04);
  const xs = zx(s * 1.04), ys = xy(3.29);
  shade(P, q => { q.fillStyle = '#2a3036'; prr(q, xs - 52, ys - 58, 104, 116, 10); q.fill(); }, 4, 0.6);
  c2.fillStyle = '#16191c'; c2.beginPath(); c2.arc(xs, ys, 36, 0, TAU); c2.fill(); ptx(P, 'SIDE STICK', xs, ys + 50, 3.2, LGD, 'center', 700);
  const xt = zx(s * TIL_Z), yt = xy(TIL_X);
  mod(P, xt - 60, yt - 62, 120, 124, '', { col: '#53606b' }); c2.strokeStyle = LGD; c2.lineWidth = 0.7; c2.beginPath(); c2.arc(xt, yt, 48, PI * 1.15, PI * 1.85); c2.stroke();
  ptx(P, '75°', xt - 46, yt - 28, 3, LGD, 'center', 700); ptx(P, '75°', xt + 46, yt - 28, 3, LGD, 'center', 700); ptx(P, '0', xt, yt - 54, 3, LGD, 'center', 700); ptx(P, 'STEERING', xt, yt + 52, 3.2, LGD, 'center', 700);
  const xo = zx(s * OXB_Z), yo = xy(3.62);
  shade(P, q => { q.fillStyle = '#1c2024'; q.fillRect(xo - 78, yo - 60, 156, 120); }, 4, 0.6);
  ptx(P, 'OXY', xo, yo - 40, 6, LGD, 'center', 700); ptx(P, 'PRESS TO TEST AND RESET', xo, yo + 44, 3, LGD, 'center', 700);
  c2.fillStyle = '#1a1d20'; c2.beginPath(); c2.arc(zx(s * 1.20), xy(3.42), 34, 0, TAU); c2.fill(); c2.fillStyle = '#0b0c0d'; c2.beginPath(); c2.arc(zx(s * 1.20), xy(3.42), 28, 0, TAU); c2.fill();
  ptx(P, 'CHART', zx(s * 1.12), xy(3.78), 3, LGD, 'center', 700);
});

/* ====================== RÜCKWAND: SICHERUNGSFELD ====================== */
(function () {
  const P = CBP, c2 = P.x; let sd = 11; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  noise(P, 0, 0, P.WM, P.HM, 12000, 0.04);
  for (let gx = 0; gx < 4; gx++) for (let gy = 0; gy < 5; gy++) {
    const x0 = 14 + gx * 196, y0 = 30 + gy * 200; c2.strokeStyle = LGD; c2.lineWidth = 0.7; c2.strokeRect(x0, y0, 182, 180);
    ptx(P, ['AC ESS', 'DC BAT', 'AC 1', 'AC 2', 'DC 1'][gy] + ' ' + (gx + 1), x0 + 91, y0 - 8, 4, LGD, 'center', 700);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 7; j++) { if (r() < 0.12) continue; const cx = x0 + 14 + i * 22, cy = y0 + 18 + j * 24; c2.fillStyle = '#d9dde0'; c2.beginPath(); c2.arc(cx, cy, 5.2, 0, TAU); c2.fill(); c2.fillStyle = '#111'; c2.beginPath(); c2.arc(cx, cy, 3.8, 0, TAU); c2.fill(); ptx(P, String(1 + Math.floor(r() * 25)), cx, cy + 9.5, 2.8, LGD, 'center', 600); }
  }
})();
