/* ====================== RUMPF-GEOMETRIE ======================
   Achsen: x nach hinten (0 = Radomspitze), y nach oben (0 = Mitte des oberen Rumpfkreises), z nach links (Backbord).
   Alle Masse stammen aus eingemessenen Fotos der echten Q400 (Seitenansicht, Frontansicht, Draufsicht von unten):
   Rumpf 2,69 m breit, oben Halbkreis, unten abgeflacht (Kiel 1,20 m unter der Mitte, Rumpfhöhe 2,55 m);
   Radomspitze 0,73 m unter der Mitte, gerade Linie von der Spitze zur Unterkante der Frontscheibe, Frontscheibe 43° geneigt;
   Heck: der Rücken bleibt bis zur Seitenflosse gerade und fällt dann um 0,3 m, der Kiel steigt ab x 22 mit 14° an,
   stumpfes Heckkonus-Ende bei 31,4 m. Waagrechte Bezugslinie aller Höhen ist die Fensterreihe (gleich dem Rumpfrücken).
   Gesamtlänge 32,83 m bis zur Spitze der Leitwerksverkleidung. */
const LEN = 32.83, FLEN = 31.28;
const NTIP = -0.73;                        // Höhe der Radomspitze
const noseFn = (f, y1) => x => x < 0.12 ? NTIP + (y1 - NTIP) * Math.sqrt(Math.max(0, x) / 0.12) : f(x);
const FT = noseFn(pchip([[0.12, -0.632], [0.40, -0.445], [0.95, -0.10], [1.79, 0.426], [1.865, 0.475], [1.946, 0.546], [2.087, 0.673], [2.30, 0.866], [2.57, 0.993], [2.92, 1.119], [3.39, 1.255], [3.665, 1.31], [4.0, 1.337], [4.4, 1.345], [27.0, 1.345], [28.5, 1.29], [29.5, 1.20], [30.3, 1.10], [30.9, 1.05], [FLEN, 1.02]]), -0.632);
const FB = noseFn(pchip([[0.12, -0.827], [0.30, -0.899], [0.67, -0.987], [1.0, -1.056], [1.48, -1.125], [2.0, -1.145], [3.0, -1.18], [4.2, -1.204], [21.3, -1.204], [22.07, -1.165], [22.97, -1.088], [23.97, -0.919], [25.16, -0.671], [27.135, -0.192], [29.12, 0.286], [31.02, 0.626], [FLEN, 0.70]]), -0.827);
const FWp = pchip([[0.12, 0.17], [0.3, 0.31], [0.6, 0.48], [1.0, 0.65], [1.5, 0.84], [2.0, 0.99], [2.6, 1.14], [3.3, 1.26], [4.0, 1.32], [4.8, 1.345], [21.5, 1.345], [23.5, 1.28], [25.5, 1.10], [27.5, 0.82], [29.4, 0.50], [30.6, 0.30], [31.07, 0.21], [FLEN, 0.15]]);
const FW = x => x < 0.12 ? 0.17 * Math.sqrt(Math.max(0, x) / 0.12) : FWp(x);
/* Exponent der oberen Hälfte: am Cockpit unter 2, weil die ebenen Scheiben dachförmig nach innen fallen; sonst Kreis.
   Untere Hälfte etwas voller als eine Ellipse (abgeflachter Bauch mit runden Ecken). */
const NU = pchip([[0, 2.0], [1.6, 2.0], [1.8, 1.75], [1.93, 1.34], [2.1, 1.34], [2.4, 1.5], [2.8, 1.8], [3.4, 2.0], [40, 2.0]]);
const NL = pchip([[0, 2.2], [2.0, 2.35], [22, 2.35], [27, 2.1], [40, 2.0]]);
/* Höhe der grössten Breite: im Kabinenbereich die Kreismitte (y = 0), an Nase und Heck die Mitte zwischen Rücken und Kiel */
const YCK = x => 0.0705 * sstep(2.6, 4.5, x) * (1 - sstep(20.0, 23.5, x));
function sec(x) { const t = FT(x), b = FB(x), yc = (t + b) / 2 - YCK(x); return { w: FW(x), yc, hu: t - yc, hd: yc - b, hh: (t - b) / 2, nu: NU(x), nl: NL(x) }; }
function fpt(x, t, off) {
  const s = sec(x), st = Math.sin(t), ct = Math.cos(t), up = st >= 0, n = up ? s.nu : s.nl, h = up ? s.hu : s.hd, e = 2 / n, a = spow(ct, e), b = spow(st, e);
  let y = s.yc + h * b, z = s.w * a;
  if (off) { const nz = spow(a, n - 1) / s.w, ny = spow(b, n - 1) / h, l = Math.hypot(nz, ny) || 1; y += off * ny / l; z += off * nz / l; }
  return [x, y, z];
}
const fv3 = (x, t, off) => { const p = fpt(x, t, off); return V(p[0], p[1], p[2]); };
function halfW(x, y, inset) { const s = sec(x), up = y >= s.yc, q = (y - s.yc) / (up ? s.hu : s.hd), n = up ? s.nu : s.nl, aq = Math.abs(q); return aq >= 1 ? 0 : Math.max(0, s.w * Math.pow(1 - Math.pow(aq, n), 1 / n) - (inset || 0)); }
function yOfZ(x, z, up) { const s = sec(x), n = up ? s.nu : s.nl, q = Math.min(1, Math.abs(z) / s.w), h = (up ? s.hu : s.hd) * Math.pow(1 - Math.pow(q, n), 1 / n); return up ? s.yc + h : s.yc - h; }
function tOf(x, y, side) { const s = sec(x), up = y >= s.yc, q = clamp((y - s.yc) / (up ? s.hu : s.hd), -1, 1), n = up ? s.nu : s.nl, a = Math.asin(spow(q, n / 2)); return side > 0 ? a : PI - a; }
function tOfZ(x, z, up) { const s = sec(x), n = up ? s.nu : s.nl, a = Math.acos(spow(clamp(z / s.w, -1, 1), n / 2)); return up ? a : (-a < -PI / 2 ? TAU - a : -a); }
/* Wie loft(), aber nur der Teil ausserhalb des Rumpfs: Punkte, die im Rumpf lägen, werden knapp unter die Haut gehoben und
   Felder ganz im Rumpf weggelassen. Sonst hingen Rückenverkleidung und Rückengrat von innen gesehen in der Kabine. */
function loftOut(secs, n, seg, uvFn) {
  const as = range(0, TAU, seg || 20), e = 2 / (n || 2.6);
  const raw = (i, a) => { const s = secs[i]; return [s.x, (s.y0 + s.y1) / 2 + (s.y1 - s.y0) / 2 * spow(Math.sin(a), e), (s.z || 0) + s.w * spow(Math.cos(a), e)]; };
  const inside = p => Math.abs(p[2]) < halfW(p[0], p[1], 0.006);
  return gridGeo(secs.map((_, i) => i), as, (i, a) => { const p = raw(i, a); if (inside(p)) p[1] = yOfZ(p[0], p[2], true) - 0.006; return p; },
    { seam: true, uv: uvFn ? (i, a) => uvFn(raw(i, a)) : null, skip: (i0, i1, a0, a1) => inside(raw(i0, a0)) && inside(raw(i0, a1)) && inside(raw(i1, a0)) && inside(raw(i1, a1)) });
}
const NT = LOW ? 96 : 144;
const TS = range(-PI / 2, 3 * PI / 2, NT);
const FLOOR = -0.78;                      // Oberkante Kabinenboden = Türschwelle (rund 1,2 m über dem Vorfeld)
const skinUV = (xx, t) => [xx / LEN, (t + PI / 2) / TAU];

/* ====================== LACKIERUNG UND AUSSCHNITTE ====================== */
const ANIM = { flaps: [], ail: [], spoil: [], elev: [], rud: [], gearM: [], gearN: null, mDoors: [], nDoors: [], links: [], doors: [], props: [], blades: [], boots: [], steer: null };
/* Lackierung ATPLReady «Horizont» (vom Nutzer am A321neo gewählt, gilt für alle Flugzeuge): weisser Rumpf über nachtblauem Bauch,
   dazwischen ein signalblaues Band (der Horizont des Fluglageanzeigers), das nach hinten breiter wird und mit der Pfeilung der
   Seitenflosse über den Rücken ins Leitwerk steigt. Gondeln, Heck und Leitwerk nachtblau, weisser Ring mit AR-Monogramm. */
const LIV = { navy: '#081446', sky: '#0868e2', tail: '#0b1a47', night: '#0b1a47', white: '#f4f5f6' }, NIGHT = 0x0b1a47;
/* LVH(x): Oberkante des dunklen Bauchs in der Seitenansicht; ab x 24,8 läuft sie parallel zur Flossenvorderkante (x = 24,50 + 0,567 y) */
const LVH = pchip([[1.4, -1.06], [2.5, -0.93], [4.0, -0.80], [7.0, -0.66], [11, -0.58], [17, -0.54], [20.5, -0.48], [22.0, -0.36], [23.2, -0.12], [24.0, 0.12], [24.55, 0.42], [24.95, 0.80], [25.26, 1.345], [25.80, 2.3], [26.31, 3.2], [33, 3.3]]);
/* Oberkante des Bands: LVH um die Bandbreite senkrecht nach oben-vorn versetzt (0,05 m am Bug, 0,36 m am Heck) */
function livUp(x) { const s = (LVH(x + 0.01) - LVH(x - 0.01)) / 0.02, d = 0.05 + 0.31 * sstep(11, 24, x), l = Math.hypot(1, s); return [x - d * s / l, LVH(x) + d / l]; }
const LIVX = []; for (let x = 1.4; x <= 30.0001; x += 0.05) LIVX.push(x);
/* Ring mit AR-Monogramm um (cx, cy), Ringradius R in Pixeln */
function livMono(q, cx, cy, R, col) {
  q.save(); q.strokeStyle = col; q.lineWidth = R * 0.06; q.beginPath(); q.arc(cx, cy, R, 0, TAU); q.stroke();
  const h = R * 0.98, ox = cx + 0.02 * h, oy = cy + 0.5 * h, P = (x, y) => [ox + x * h, oy - y * h];
  q.lineWidth = 0.118 * h; q.lineJoin = 'miter'; q.miterLimit = 6; q.lineCap = 'butt';
  const line = pts => { q.beginPath(); pts.forEach((p, i) => { const r = P(p[0], p[1]); if (i) q.lineTo(r[0], r[1]); else q.moveTo(r[0], r[1]); }); q.stroke(); };
  line([[-0.60, 0], [-0.24, 1.0], [-0.11, 0]]); line([[-0.47, 0.34], [-0.15, 0.34]]);
  q.beginPath(); { const a = P(0.05, -0.0), b = P(0.05, 1.0), c1 = P(0.30, 1.0), r = 0.255 * h, m = P(0.30, 0.49);
    q.moveTo(a[0], a[1]); q.lineTo(b[0], b[1]); q.lineTo(c1[0], c1[1]); q.arc(m[0], m[1] - r, r, -PI / 2, PI / 2); const d = P(0.05, 0.49); q.lineTo(d[0], d[1]); } q.stroke();
  line([[0.25, 0.49], [0.55, 0]]);
  q.restore();
}
const FONT_LIV = '"Montserrat", "Helvetica Neue", Helvetica, Arial, sans-serif';
/* Türen: Mitte x, Breite, Unter- und Oberkante, Seite (+1 links, -1 rechts). Lage aus der Seitenansicht zurückgerechnet.
   Rechts vorn liegen zwei Türen: die glatte Gepäcktür gleich hinter dem Cockpit und dahinter der Notausstieg mit Fenster. */
const DOORS = [
  { id: 'L1', nm: 'Forward passenger door with stairs', x: 5.01, w: 0.84, y0: FLOOR, y1: 0.98, side: 1, stair: true },
  { id: 'R1', nm: 'Forward baggage door', x: 5.01, w: 0.76, y0: -0.665, y1: 0.745, side: -1 },
  { id: 'R1N', nm: 'Forward emergency exit', x: 6.615, w: 0.63, y0: FLOOR, y1: 0.68, side: -1, win: true, exit: true },
  { id: 'L2', nm: 'Aft passenger door', x: 21.77, w: 0.72, y0: FLOOR, y1: FLOOR + 1.60, side: 1, win: true },
  { id: 'R2', nm: 'Aft service door', x: 21.77, w: 0.74, y0: FLOOR, y1: FLOOR + 1.51, side: -1, win: true },
  { id: 'L3', nm: 'Aft baggage door', x: 23.65, w: 1.37, y0: -0.50, y1: 0.80, side: 1 }
];
/* Kabinenfenster: klein und hochkant (0,22 x 0,32 m), Mitte 1,07 m über dem Kabinenboden, Teilung 0,508 m (20 Zoll).
   Am Seitenfoto ausgezählt: vordere Gruppe ab x 7,70 und hintere Gruppe bis x 21,07; zwischen beiden (unter dem Flügel) ist
   eine Lücke um 0,16 m breiter. Links 30 Fenster (drei mehr vorn), rechts 27 und das Fenster im Notausstieg. */
const WIN = { y0: 0.125, y1: 0.445, w: 0.22, r: 0.10, p: 0.508 }, WINL = [], WINR = [];
for (let i = -3; i <= 15; i++) { WINL.push(7.70 + i * WIN.p); if (i >= 0) WINR.push(7.70 + i * WIN.p); }
for (let k = 10; k >= 0; k--) { WINL.push(21.07 - k * WIN.p); WINR.push(21.07 - k * WIN.p); }
const WINX = WINL, winOf = side => side > 0 ? WINL : WINR;
/* Cockpitscheiben der linken Seite: {x, z} auf dem Rücken, {x, y} auf der Seite. Je Seite eine ebene Frontscheibe und
   EIN langes Seitenfenster; der Pfosten dazwischen läuft parallel zur Frontscheibe. Brüstung 0,475 m, Oberkante 0,865 m. */
const CWIN = [
  [{ x: 1.885, z: 0.045 }, { x: 2.37, y: 0.475 }, { x: 2.785, y: 0.865 }, { x: 2.315, z: 0.045 }],
  [{ x: 2.51, y: 0.475 }, { x: 3.46, y: 0.47 }, { x: 3.447, y: 0.74 }, { x: 3.403, y: 0.82 }, { x: 3.313, y: 0.855 }, { x: 2.905, y: 0.865 }]
];
const RADX = 1.30;                         // Radom-Fuge
/* Bugfahrwerksschacht im Bauch: Länge, halber Umfangswinkel, Klappenteilung (vorn schliessend, hinten offen bleibend) */
const NGBAY = { x0: 1.00, x1: 2.20, a: 0.27, segs: [[1.00, 1.74, true], [1.74, 2.20, false]] };
const cwT = (p, side) => p.z != null ? (side > 0 ? tOfZ(p.x, p.z, true) : PI - tOfZ(p.x, p.z, true)) : tOf(p.x, p.y, side);
/* Kanten einer Cockpitscheibe: gerade im Raum, also (x, z) oder (x, y) linear teilen und erst dann auf den Umfang abbilden */
function cwEdge(w, side, n) { const o = []; n = n || 12; for (let i = 0; i < w.length; i++) { const a = w[i], b = w[(i + 1) % w.length];
  for (let k = 0; k < n; k++) { const f = k / n, x = lerp(a.x, b.x, f);
    if (a.z != null && b.z != null) o.push([x, cwT({ x, z: lerp(a.z, b.z, f) }, side)]);
    else { const ya = a.z != null ? yOfZ(a.x, a.z, true) : a.y, yb = b.z != null ? yOfZ(b.x, b.z, true) : b.y; o.push([x, tOf(x, Math.min(lerp(ya, yb, f), FT(x) - 0.002), side)]); } } }
  return o; }

const SKIN = (function () {
  const NX = LOW ? 2048 : 4096, NY = LOW ? 512 : 1024, K = NX / 4096;
  const mk = bg => { const cv = document.createElement('canvas'); cv.width = NX; cv.height = NY; const q = cv.getContext('2d'); q.fillStyle = bg; q.fillRect(0, 0, NX, NY); return q; };
  const C = mk(LIV.white), A = mk('#fff'), G = mk('#000');
  const P = (x, t) => [x / LEN * NX, (1 - (t + PI / 2) / TAU) * NY];
  const poly = pts => { const o = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; for (let k = 0; k < 10; k++) { const f = k / 10; o.push(P(lerp(a[0], b[0], f), lerp(a[1], b[1], f))); } } return o; };
  const path = (q, pp, open) => { q.beginPath(); pp.forEach((p, i) => i ? q.lineTo(p[0], p[1]) : q.moveTo(p[0], p[1])); if (!open) q.closePath(); };
  const fill = (q, pp, col) => { path(q, pp); q.fillStyle = col; q.fill(); };
  const stroke = (q, pp, col, lw, open) => { path(q, pp, open); q.strokeStyle = col; q.lineWidth = lw * K; q.lineJoin = 'round'; q.stroke(); };
  /* abgerundetes Rechteck auf der Seite in (x, y) */
  const rr = (x0, x1, y0, y1, r, side) => { const o = [], n = 6;
    const corner = (cx, cy, a0) => { for (let k = 0; k <= n; k++) { const a = a0 + k / n * PI / 2; o.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } };
    corner(x1 - r, y0 + r, -PI / 2); corner(x1 - r, y1 - r, 0); corner(x0 + r, y1 - r, PI / 2); corner(x0 + r, y0 + r, PI);
    return o.map(p => P(p[0], tOf(p[0], p[1], side))); };
  /* Längslinie auf Höhe y von xa bis xb */
  const lng = (xa, xb, y, side) => { const o = []; for (let x = xa; x <= xb + 1e-6; x += 0.25) o.push(P(x, tOf(x, y, side))); return o; };
  /* Bauch leicht abgedunkelt, damit der Rumpf Tiefe bekommt */
  { const g = C.createLinearGradient(0, NY * 0.80, 0, NY); g.addColorStop(0, 'rgba(120,128,136,0)'); g.addColorStop(1, 'rgba(120,128,136,.20)'); C.fillStyle = g; C.fillRect(0, NY * 0.80, NX, NY * 0.2);
    const h = C.createLinearGradient(0, 0, 0, NY * 0.2); h.addColorStop(0, 'rgba(120,128,136,.20)'); h.addColorStop(1, 'rgba(120,128,136,0)'); C.fillStyle = h; C.fillRect(0, 0, NX, NY * 0.2); }
  /* Lackierung Horizont: erst das Band, dann der nachtblaue Bauch darüber (beide Seiten, in der Seitenansicht gezeichnet) */
  SIDES.forEach(side => {
    const keel = side > 0 ? -PI / 2 : 3 * PI / 2, T2 = p => P(p[0], tOf(clamp(p[0], 0.05, FLEN), p[1], side));
    fill(C, LIVX.map(x => T2(livUp(x))).concat(LIVX.slice().reverse().map(x => T2([x, LVH(x) - 0.04]))), LIV.sky);
    fill(C, LIVX.map(x => T2([x, LVH(x)])).concat([P(LEN, tOf(FLEN, 3.3, side)), P(LEN, keel), P(1.4, keel)]), LIV.night);
  });
  /* Spantfugen (Blechstösse) sehr dezent */
  C.fillStyle = 'rgba(110,120,130,.13)'; for (let x = 4.152; x < 24.5; x += 1.024) { const a = P(x, -PI / 2); C.fillRect(a[0], 0, Math.max(1, K * 1.2), NY); }
  SIDES.forEach(side => {
    /* Längsstösse */
    [[4.2, 24.5, -0.80], [3.6, 26.5, 0.95], [3.0, 24.0, -0.22]].forEach(l => stroke(C, lng(l[0], l[1], l[2], side), 'rgba(110,120,130,.16)', 1.3, true));
    /* Eisschutzplatte in der Propellerebene: verstärkte Haut, wo Eis von den Blättern gegen den Rumpf fliegt (etwas grauer, mit Fuge) */
    { const p = rr(11.145 - 0.80, 11.145 + 0.80, -0.44, 1.00, 0.06, side); fill(C, p, 'rgba(126,134,142,.11)'); stroke(C, p, 'rgba(110,120,130,.38)', 1.6); }
    /* Kabinenfenster mit hellgrauem Rahmen */
    winOf(side).forEach(x => { const p = rr(x - WIN.w / 2, x + WIN.w / 2, WIN.y0, WIN.y1, WIN.r, side); fill(A, p, '#000'); fill(G, p, '#fff');
      stroke(C, rr(x - WIN.w / 2 - 0.025, x + WIN.w / 2 + 0.025, WIN.y0 - 0.025, WIN.y1 + 0.025, WIN.r + 0.02, side), 'rgba(150,158,166,.55)', 1.6); stroke(C, p, '#59626b', 2.6); });
    /* Cockpitscheiben: dunkle Dichtung, dahinter schmaler grauer Rahmen */
    CWIN.forEach(w => { const pts = cwEdge(w, side).map(q => P(q[0], q[1])); stroke(C, pts, '#8d959d', 11); fill(A, pts, '#000'); fill(G, pts, '#fff'); stroke(C, pts, '#22272d', 5); });
    /* Türen */
    DOORS.filter(d => d.side === side).forEach(d => {
      const p = rr(d.x - d.w / 2, d.x + d.w / 2, d.y0, d.y1, 0.11, side); stroke(C, p, '#5d6670', 3.4);
      /* Türausschnitt in der Haut; das Türblatt selbst (eigenes Bauteil) trägt dieselbe Textur ohne Ausschnitt */
      fill(A, rr(d.x - d.w / 2 + 0.012, d.x + d.w / 2 - 0.012, d.y0 + 0.012, d.y1 - 0.012, 0.10, side), '#000');
      if (d.win) { const w = rr(d.x - 0.095, d.x + 0.095, WIN.y0 + 0.01, WIN.y1 - 0.03, 0.08, side); fill(C, w, '#141c26'); stroke(C, w, '#59626b', 2.4); }
      /* Griffmulde */
      stroke(C, rr(d.x - 0.09, d.x + 0.09, d.y0 + (d.y1 - d.y0) * 0.36, d.y0 + (d.y1 - d.y0) * 0.36 + 0.07, 0.03, side), '#7b848d', 2);
    });
    /* Servicedeckel und Sondenflächen */
    [[1.55, 1.85, -0.58, -0.36], [7.6, 8.1, -0.98, -0.80], [18.6, 19.1, -0.98, -0.78], [26.0, 26.6, 0.45, 0.85]].forEach(r => stroke(C, rr(r[0], r[1], r[2], r[3], 0.04, side), 'rgba(120,130,140,.6)', 2));
    /* Radom-Fuge */
    const rad = []; for (let t = -PI / 2; t <= PI / 2 + 1e-6; t += PI / 30) rad.push(P(RADX + 0.07 * Math.sin(t), side > 0 ? t : PI - t));
    stroke(C, rad, '#98a1aa', 3, true);
  });
  /* Ausschnitt für den Bugfahrwerksschacht (liegt auf der Texturnaht am Bauch) */
  { const a = P(NGBAY.x0, -PI / 2), b = P(NGBAY.x1, -PI / 2), h = NGBAY.a / TAU * NY; A.fillStyle = '#000'; A.fillRect(a[0], 0, b[0] - a[0], h); A.fillRect(a[0], NY - h, b[0] - a[0], h); }
  /* Radom eine Spur grauer als der Lack */
  { const b = P(RADX - 0.06, 3 * PI / 2); C.fillStyle = 'rgba(150,158,166,.22)'; C.fillRect(0, 0, b[0], NY); }
  const tex = new T.CanvasTexture(C.canvas); tex.encoding = T.sRGBEncoding; tex.anisotropy = MAXANI;
  const aTex = new T.CanvasTexture(A.canvas), gTex = new T.CanvasTexture(G.canvas); aTex.anisotropy = gTex.anisotropy = 4;
  return { tex, aTex, gTex };
})();

/* Schriftzug „ATPLReady“ als eigene Folie über den vorderen Fenstern */
const TITLE = (function () {
  const capH = 0.40, yB = 0.60, x0 = 5.78, k = LOW ? 170 : 320, fs = capH / 0.70 * k;
  const q0 = document.createElement('canvas').getContext('2d');
  q0.font = '700 ' + fs + 'px ' + FONT_LIV; const w1 = q0.measureText('ATPL').width;
  q0.font = '600 ' + fs + 'px ' + FONT_LIV; const w2 = q0.measureText('Ready').width;
  const pad = 0.05 * k, gap = 0.03 * fs, yT = yB + capH * 1.12, yL = yB - capH * 0.40;
  const cvs = document.createElement('canvas'); cvs.width = Math.ceil(w1 + gap + w2 + 2 * pad); cvs.height = Math.ceil((yT - yL) * k);
  const q = cvs.getContext('2d'), by = (yT - yB) * k; q.textBaseline = 'alphabetic';
  q.font = '700 ' + fs + 'px ' + FONT_LIV; q.fillStyle = LIV.navy; q.fillText('ATPL', pad, by);
  q.font = '600 ' + fs + 'px ' + FONT_LIV; q.fillStyle = LIV.sky; q.fillText('Ready', pad + w1 + gap, by);
  const tex = new T.CanvasTexture(cvs); tex.encoding = T.sRGBEncoding; tex.anisotropy = MAXANI;
  return { tex, x0, x1: x0 + cvs.width / k, yT, yL };
})();

let c;
c = comp({
  id: 'rumpf', name: 'Fuselage skin', short: 'Fuselage', cat: 'Structure', ata: '53', color: 0xf0f2f4, clip: true, cast: true, recv: true, anchor: [8.2, 1.5, 0.6],
  text: 'The fuselage of the Dash 8-400 is an aluminium semi-monocoque. The cross-section is a semicircle at the top, and the belly is flattened. At the front sits the low, drawn-down radome with the weather radar, behind it the two-crew cockpit, then the pressure cabin with four seats per row (2 + 2). Behind the cabin lies the aft baggage compartment, and the tail rises in a long sweep to the empennage. The wing sits on top of the fuselage (high wing), so the fuselage sits low over the apron and the stairs in the forward door are enough for boarding.',
  facts: [['Length', '32.83 m'], ['Fuselage width', '2.69 m'], ['Fuselage height', '2.53 m (flattened belly)'], ['Cabin width', '2.51 m'], ['Cabin altitude', '1.95 m'], ['Differential pressure', 'at most approx. 5.5 psi (0.38 bar)'], ['Material', 'Aluminium alloys, composite fairings']],
  parts: ['Outer skin', 'Radome', 'Cabin windows', 'Cockpit windows', 'Ice shield panels', 'Tail cone', 'Tail bumper', 'Wing-to-body fairing', 'Side belly fairing']
});
(function () {
  const xs = uniq([].concat(stepsBy(0, 0.12, 0.02), stepsBy(0.12, 1.2, 0.05), stepsBy(1.2, 1.7, 0.07), stepsBy(1.7, 2.9, 0.04), stepsBy(2.9, 4.8, 0.07), stepsBy(4.8, 20.0, 0.45), stepsBy(20.0, FLEN, 0.20)));
  const g = gridGeo(xs, TS, (xx, t) => fpt(xx, t), { uv: skinUV, seam: true });
  const mO = c.m(0xffffff, paint({ map: SKIN.tex })), mI = c.m(0xb9bfc4, { metal: 0.1, rough: 0.8, side: T.BackSide });
  [mO, mI].forEach(m => { m.alphaMap = SKIN.aTex; m.alphaTest = 0.5; });
  const skin = c.add(g, mO, null, 'Outer skin'); c.add(g, mI, null, 'Outer skin, inside', { cast: false, recv: false });
  skin.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, alphaMap: SKIN.aTex, alphaTest: 0.5 });
  /* Schriftzug: links von vorn nach hinten lesbar, rechts ebenso von aussen */
  const xsT = stepsBy(TITLE.x0, TITLE.x1, 0.08), xm = (TITLE.x0 + TITLE.x1) / 2, mT = c.m(0xffffff, { map: TITLE.tex, metal: 0, rough: 0.8, side: T.FrontSide, env: 0.3 });
  mT.transparent = true; mT.depthWrite = false; mT.polygonOffset = true; mT.polygonOffsetFactor = -2; mT.polygonOffsetUnits = -2;
  SIDES.forEach(side => {
    const ts = range(tOf(xm, TITLE.yL, side), tOf(xm, TITLE.yT, side), 24);
    const gT = gridGeo(xsT, ts, (xx, t) => fpt(xx, t, 0.002), { flip: side < 0, uv: (xx, t) => { const u = (xx - TITLE.x0) / (TITLE.x1 - TITLE.x0); return [side > 0 ? u : 1 - u, (fpt(xx, t)[1] - TITLE.yL) / (TITLE.yT - TITLE.yL)]; } });
    c.add(gT, mT, null, 'ATPLReady lettering', { cast: false });
  });
  /* Scheiben: von aussen dunkel spiegelnd, von innen fast klar */
  const gg = gridGeo(uniq(stepsBy(1.8, 3.56, 0.04).concat(stepsBy(5.9, 22.4, 0.25))), TS, (xx, t) => fpt(xx, t, -0.012), { uv: skinUV, skip: (x0, x1) => x0 >= 3.56 - 1e-6 && x1 <= 5.9 + 1e-6 });
  const mG1 = c.m(0x0b1620, { metal: 0.9, rough: 0.06, op: 0.88, side: T.FrontSide }), mG2 = c.m(0xa9c6da, { metal: 0, rough: 0.1, op: 0.12, side: T.BackSide });
  [mG1, mG2].forEach(m => { m.alphaMap = SKIN.gTex; m.alphaTest = 0.5; m.envMapIntensity = 1.1; });
  c.add(gg, mG1, null, 'Window pane', { cast: false }); c.add(gg, mG2, null, 'Window pane', { cast: false });
  /* Flügel-Rumpf-Verkleidung auf dem Rücken (der Flügel liegt oben auf): vorn steil, höchster Punkt 0,47 m über dem Rumpfrücken,
     hinter dem Flügel läuft sie bis x 19 in den Rücken aus; dahinter sitzt nur noch der schmale Rückengrat. */
  const secs = []; range(12.20, 19.0, 40).forEach(x => {
    const u = clamp((x - 12.20) / 6.6, 0, 1), sh = Math.pow(Math.sin(PI * Math.pow(u, 0.55)), 0.6), e = sstep(17.4, 19.0, x);
    secs.push({ x, y0: 0.70, y1: 1.345 + 0.47 * sh, w: (0.62 + 0.52 * sh) * lerp(1, 0.72, e) });
  });
  c.add(loftOut(secs, 2.7, 44), c.m(0xf4f5f6, paint()), null, 'Wing-to-body fairing');
  /* Seitliche Bauchverkleidungen hinter dem Flügel: flache Kästen an der unteren Rumpfseite, vorn spitz, hinten stumpf */
  SIDES.forEach(side => {
    const vs = [[16.20, 0.02], [16.50, 0.08], [16.85, 0.14], [17.2, 0.145], [20.2, 0.145], [20.50, 0.13], [20.62, 0.04]].map(q => { const zi = 0.96; return { x: q[0], y0: -1.09, y1: -0.80, w: q[1], z: side * (zi + q[1]) }; });
    c.add(loft(vs, 4.5, 20), c.m(NIGHT, paint()), null, 'Side belly fairing');
  });
  /* Heckkonus: stumpfes, rundes Ende mit APU-Auslass */
  { const e = sec(FLEN); c.add(sph(1, FLEN - 0.005, e.yc, 0, 0.115, e.hu, e.w, 18, 14), c.m(NIGHT, paint()), null, 'Tail cone');
    c.add(cyl(0.05, 0.05, 0.05, 'x', FLEN + 0.105, e.yc, 0, 16), c.m(0x33383e, { metal: 0.6, rough: 0.5 }), null, 'APU exhaust'); }
  /* Hecksporn unter dem ansteigenden Heck: kleine Kufe mit dem Fühler der Warnung «Touched Runway» (Lage angenähert) */
  { const xs = range(24.25, 24.95, 8), sk = xs.map(x => { const u = (x - 24.25) / 0.70, sh = Math.sin(PI * Math.pow(u, 0.8)); return { x, y0: FB(x) - 0.012 - 0.055 * sh, y1: FB(x) + 0.03, w: 0.02 + 0.045 * sh }; });
    c.add(loft(sk, 2.2, 12), c.m(NIGHT, paint({ side: T.DoubleSide })), null, 'Tail bumper'); c.add(box(0.16, 0.012, 0.05, 24.60, FB(24.60) - 0.07, 0, { rz: 0.24 }), c.m(0x9aa2aa, { metal: 0.8, rough: 0.35 }), null, 'Tail bumper'); }
  /* Scheibenwischer: in Parkstellung waagrecht unter der Frontscheibe, Arm zur Mitte zeigend */
  const mw = c.m(0x1b1f24, { metal: 0.4, rough: 0.5 });
  SIDES.forEach(side => { const tz = (x, z) => side > 0 ? tOfZ(x, z, true) : PI - tOfZ(x, z, true), a = fv3(2.31, tOf(2.31, 0.43, side), 0.014), b = fv3(1.89, tz(1.89, 0.13), 0.014);
    c.add(rod(a, b, 0.007, 6), mw, null, 'Windshield wipers'); c.add(sph(0.022, a.x, a.y, a.z, 1, 1, 1, 8, 6), mw, null, 'Windshield wipers'); });
})();
