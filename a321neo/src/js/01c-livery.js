/* ====================== LACKIERUNGEN ====================== */
/* Marke ATPLReady: Wortmarke „ATPL“ (dunkelblau, fett) + „Ready“ (hellblau), dazu der Ring mit dem AR-Monogramm.
   LIVS[0] ist die bisherige Lackierung nach der A350 des Nutzers, 1 bis 3 sind Vorschläge. setLivery(i) malt Rumpfhaut, Schriftzug,
   Leitwerk und Gondellogo neu und färbt Radom, Verkleidung, Gondeln und Sharklets um. Alle Formen sind in der Seitenansicht (x, y) angegeben. */
const LIV = { navy: '#081446', sky: '#0868e2', tail: '#0b1424', white: '#f6f7f8' }, NAVYH = 0x34508f, TAILH = 0x0b1424;
const FONT_LIV = '"Montserrat", "Helvetica Neue", Helvetica, Arial, sans-serif';
const LIVM = { nac: [] };      // umfärbbare Werkstoffe, von den Bauteilen eingetragen
const LIVP = {};               // Malfunktionen der Bauteile: skin, title, fin, logo

/* Ring mit AR-Monogramm um (cx, cy), Ringradius R in Pixeln: A mit steilem rechten Schenkel dicht am R */
function livMono(q, cx, cy, R, col) {
  q.save(); q.strokeStyle = col; q.lineWidth = R * 0.06; q.beginPath(); q.arc(cx, cy, R, 0, TAU); q.stroke();
  const h = R * 0.98, ox = cx + 0.02 * h, oy = cy + 0.5 * h, P = (x, y) => [ox + x * h, oy - y * h];
  q.lineWidth = 0.118 * h; q.lineJoin = 'miter'; q.miterLimit = 6; q.lineCap = 'butt';
  const line = pts => { q.beginPath(); pts.forEach((p, i) => { const r = P(p[0], p[1]); if (i) q.lineTo(r[0], r[1]); else q.moveTo(r[0], r[1]); }); q.stroke(); };
  line([[-0.60, 0], [-0.24, 1.0], [-0.11, 0]]);                    // A
  line([[-0.47, 0.34], [-0.15, 0.34]]);                              // Querstrich
  q.beginPath(); { const a = P(0.05, -0.0), b = P(0.05, 1.0), c1 = P(0.30, 1.0), r = 0.255 * h, m = P(0.30, 0.49);
    q.moveTo(a[0], a[1]); q.lineTo(b[0], b[1]); q.lineTo(c1[0], c1[1]); q.arc(m[0], m[1] - r, r, -PI / 2, PI / 2); const d = P(0.05, 0.49); q.lineTo(d[0], d[1]); } q.stroke();
  line([[0.25, 0.49], [0.55, 0]]);                                   // Bein des R
  q.restore();
}

/* Vorschlag 1 „Horizont“: Oberkante des dunklen Rumpfbodens; hinter dem Flügel steigt sie an und läuft mit der Pfeilung der Seitenflosse über den Rumpfrücken */
const LV1 = pchip([[2.0, -1.95], [4.0, -1.62], [7.0, -1.36], [11, -1.22], [17, -1.16], [24, -1.12], [28.5, -0.95], [31.5, -0.45], [33.6, 0.25], [35.0, 1.05], [36.2, 2.15], [37.0, 3.1], [45, 3.2]]);
const LV1W = x => 0.09 + 0.46 * sstep(19, 35.5, x);                 // Breite des hellblauen Bands darüber
/* Vorschlag 3 „Vier Streifen“: vier schräge Ringe um den Heckrumpf, parallel zur Vorderkante der Seitenflosse (x = c + k y) */
const LV3 = { k: 0.822, c1: 33.9, w: 0.62, g: 0.36, col: ['#5aa9ff', '#0868e2', '#0a3f9f', '#081446'] };

const LIVS = [
  { id: 'std', name: 'So far', base: LIV.white, ring: '#aeb6be', plate: '#e9ecef', plateL: '#7b8591',
    title: { x: 6.10, yB: 1.01, capH: 0.62, c1: LIV.navy, c2: LIV.sky },
    fin: { base: LIV.tail, mono: '#ffffff' },
    mats: { radom: 0xeff0f1, fairing: 0xe3e6e9, mlg: 0xe3e6e9, shark: 0xf4f5f6, apu: 0xe6e8ea, nac: null }, logo: null },
  { id: 'horizont', name: 'Horizon', base: LIV.white, ring: '#aeb6be', plate: '#16224a', plateL: '#3a4873',
    skin: h => { h.band(x => LV1(x) - 0.06, x => LV1(x) + LV1W(x), LIV.sky, 2, LEN); h.below(LV1, '#0b1a47', 2, LEN); },
    title: { x: 6.10, yB: 1.01, capH: 0.62, c1: LIV.navy, c2: LIV.sky },
    fin: { base: '#0b1a47', mono: '#ffffff' },
    mats: { radom: 0xeff0f1, fairing: 0x0b1a47, mlg: 0x0b1a47, shark: 0x0b1a47, apu: 0x0b1a47, nac: 0x0b1a47 }, logo: '#ffffff' },
  { id: 'nachtflug', name: 'Night flight', base: '#0c1c50', ring: '#2b3b68', plate: '#14214b', plateL: '#3a4873',
    title: { x: 6.40, yB: -0.42, capH: 0.78, c1: '#ffffff', c2: '#4d9dff' },
    fin: { base: '#0c1c50', mono: '#ffffff', paint: f => { const g = f.q.createLinearGradient(0, f.Y(2.2), 0, f.Y(8.0)); g.addColorStop(0, '#0c1c50'); g.addColorStop(0.5, '#0a4fc0'); g.addColorStop(1, '#2f8cff'); f.q.fillStyle = g; f.q.fillRect(0, 0, f.N, f.N); } },
    mats: { radom: 0x0c1c50, fairing: 0x0c1c50, mlg: 0x0c1c50, shark: 0x0868e2, apu: 0x0c1c50, nac: 0x0868e2 }, logo: '#ffffff' },
  { id: 'streifen', name: 'Four stripes', base: LIV.white, ring: '#aeb6be', plate: '#e9ecef', plateL: '#7b8591',
    skin: h => { LV3.col.forEach((c, i) => { const b = LV3.c1 - (3 - i) * (LV3.w + LV3.g); h.slant(b - LV3.w, b, LV3.k, c); }); },
    title: { x: 6.10, yB: 1.01, capH: 0.62, c1: LIV.navy, c2: LIV.sky },
    fin: { base: '#081446', mono: '#ffffff' },
    mats: { radom: 0xeff0f1, fairing: 0xe3e6e9, mlg: 0xe3e6e9, shark: 0x081446, apu: 0xe6e8ea, nac: null }, logo: '#081446' }
];
let LIVI = 1;       // gewählte Lackierung: Horizont (Entscheid des Nutzers vom 2026-12-14)
/* Werkstoffe (Radom, Verkleidung, Fahrwerksklappen, Sharklets, APU-Klappe, Gondeln) in die Farben der Lackierung bringen */
function livMats(L) {
  const M = L.mats, set = (m, hex) => { if (m) m.color.copy(lin(hex)); };
  set(LIVM.radom, M.radom); set(LIVM.fairing, M.fairing); set(LIVM.mlg, M.mlg); set(LIVM.shark, M.shark); set(LIVM.apu, M.apu);
  /* Gondeln: auch die Schnittfarben der Rückseiten mitfärben, sonst blitzen sie aus der Ferne hell durch die dünne Haut */
  LIVM.nac.forEach(n => {
    const u = n.m.userData.u;
    if (M.nac == null) { n.m.color.copy(n.c0); u.uCutA.value.copy(n.a0); u.uCutB.value.copy(n.b0); }
    else { const cc = new T.Color(M.nac); n.m.color.copy(lin(M.nac)); u.uCutA.value.copy(cc).lerp(new T.Color(0x0b1118), 0.3); u.uCutB.value.copy(cc).lerp(new T.Color(0xffffff), 0.1); }
  });
}
function setLivery(i) {
  const L = LIVS[i]; if (!L) return;
  LIVI = i; LIVP.skin(L); LIVP.title(L); LIVP.fin(L); LIVP.logo(L); livMats(L);
  document.querySelectorAll('#livSeg button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.l === i)));
  shadowDirty = true; dirty = true;
}
