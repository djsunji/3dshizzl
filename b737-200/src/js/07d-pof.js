/* ====================== FLUGPHYSIK (ATPL 081): MODELL UND LEKTIONEN ======================
   Vereinfachtes, in sich stimmiges Lehrmodell der Boeing 737-200: ISA-Atmosphäre, Auftriebskurven je Konfiguration mit Machzahleinfluss,
   Widerstandspolare mit Wellenwiderstand, Druckpunkt, Neutralpunkt und Leitwerkslast aus dem Momentengleichgewicht um den Schwerpunkt.
   Alle Zahlen sind gerundete Lehrwerte, keine Herstellerdaten. Winkel in Grad, Anstellwinkel bezogen auf die Rumpflängsachse. */
const KT = 0.514444, G0 = 9.80665, P0 = 101325, A0S = 340.294;
function isa(hft) {
  const h = hft * 0.3048; let Tk, p;
  if (h <= 11000) { Tk = 288.15 - 0.0065 * h; p = P0 * Math.pow(Tk / 288.15, 5.25588); }
  else { Tk = 216.65; p = 22632.1 * Math.exp(-(h - 11000) / 6341.62); }
  return { T: Tk, p, rho: p / (287.053 * Tk), a: Math.sqrt(1.4 * 287.053 * Tk) };
}
const casToM = (v, p) => Math.sqrt(5 * (Math.pow(P0 * (Math.pow(1 + 0.2 * Math.pow(v / A0S, 2), 3.5) - 1) / p + 1, 2 / 7) - 1));
const mToCas = (M, p) => A0S * Math.sqrt(5 * (Math.pow(p * (Math.pow(1 + 0.2 * M * M, 3.5) - 1) / P0 + 1, 2 / 7) - 1));

/* Je Konfiguration: CL bei α = 0, kritischer Anstellwinkel bei kleiner Machzahl, CLmax, CD0-Zuschlag, Cm am aerodynamischen Zentrum */
const AERO = {
  S: 91.04, b: 28.35, k: 0.046, cd0: 0.0205, gear: 0.020, np: 0.48, ys: 1.15,
  /* 737-200: Vorderkante ab Klappen 1 ganz aus, dreifach spaltige Klappen bis 40° */
  conf: [[0.18, 14.0, 1.40, 0, -0.08], [0.36, 20.0, 2.05, 0.010, -0.14], [0.52, 19.5, 2.25, 0.018, -0.18], [0.78, 18.5, 2.55, 0.034, -0.26], [1.08, 17.5, 2.85, 0.062, -0.34], [1.22, 17.0, 2.98, 0.090, -0.38]],
  name: ['UP', '1', '5', '15', '30', '40'],
  /* Faktor auf CLmax mit der Machzahl: Buffet-Grenze sinkt im Transschall */
  mk: pchip([[0, 1], [0.25, 1], [0.45, 0.9], [0.6, 0.74], [0.7, 0.61], [0.76, 0.53], [0.8, 0.46], [0.84, 0.37], [0.86, 0.28], [0.88, 0.2], [0.9, 0.14], [1, 0.1]])
};
/* Mittlere aerodynamische Flügeltiefe aus der Flügelgeometrie des Modells; aerodynamisches Zentrum des Höhenleitwerks */
const MACG = (function () {
  let a = 0, c2 = 0, xl = 0, ys = 0; const n = 600, ds = TIP / n;
  for (let i = 0; i < n; i++) { const s = (i + 0.5) * ds, c = W.ch(s); a += c * ds; c2 += c * c * ds; xl += c * W.le(s) * ds; ys += c * s * ds; }
  let ah = 0, xh = 0; const nh = 200, dh = 5.49 / nh;
  for (let i = 0; i < nh; i++) { const s = (i + 0.5) * dh, c = HT.ch(s); ah += c * dh; xh += c * (HT.le(s) + 0.25 * c) * dh; }
  const mac = c2 / a, xle = xl / a, ym = ys / a;
  return { mac, xle, ym, xht: xh / ah, yR: W.yr(ym) + 0.5, xRef: xle + 0.25 * mac, yRef: -0.55 };
})();

function pfCL(al, k, M) {
  const C = AERO.conf[k], pg = 1 / Math.sqrt(1 - Math.pow(Math.min(M, 0.9) * 0.9063, 2));
  const a = (C[2] - C[0]) / (C[1] - 1.5) * pg, cmax = C[2] * AERO.mk(M), ac = 1.5 + (cmax - C[0]) / a;
  let cl;
  if (al <= ac - 3) cl = C[0] + a * al;
  else if (al <= ac) cl = cmax - 1.5 * a * Math.pow((ac - al) / 3, 2);
  else cl = cmax * (1 - 0.3 * (1 - Math.exp(-(al - ac) / 2.2)));
  return { cl, a, cmax, ac };
}
function pfAlpha(cl, k, M) {
  const r = pfCL(0, k, M), C = AERO.conf[k];
  if (cl >= r.cmax) return r.ac;
  if (cl <= C[0] + r.a * (r.ac - 3)) return (cl - C[0]) / r.a;
  return r.ac - 3 * Math.sqrt((r.cmax - cl) / (1.5 * r.a));
}
const pfMcrit = cl => clamp(0.69 - 0.10 * (cl - 0.5), 0.6, 0.77);   // konventionelles Profil der 1960er, kein superkritisches
/* Machzahl, bei der das Flugzeug mit Anstellwinkel al das geforderte Lastvielfache trägt (jenseits des Abrisses: Abrissgrenze) */
function pfMachFor(al, k, Lr, p, M0) {
  let M = M0 || 0.3;
  for (let i = 0; i < 40; i++) { const r = pfCL(al, k, M), cle = al <= r.ac ? Math.max(0.04, r.cl) : r.cmax; M = lerp(M, Math.min(0.95, Math.sqrt(Lr / (0.7 * p * AERO.S * cle))), 0.55); }
  return M;
}
function pfStallM(k, Lr, p) { let M = 0.3; for (let i = 0; i < 40; i++) M = lerp(M, Math.min(0.95, Math.sqrt(Lr / (0.7 * p * AERO.S * pfCL(0, k, M).cmax))), 0.55); return M; }

/* Gleichgewicht für den eingestellten Zustand st; dAl = Störung des Anstellwinkels (Böe) bei gleicher Fahrt */
function pfSolve(st) {
  const at = isa(st.alt), Wn = st.mass * 1000 * G0, k = st.conf, C = AERO.conf[k], S = AERO.S;
  const cg = Math.cos(st.gam * D2R), nz = cg / Math.cos(st.phi * D2R), Lreq = Wn * nz;
  let M, al, lim = '';
  const alLim = MM => pfCL(0, k, MM).ac;   // 737: keine Anstellwinkel-Begrenzung, nur Warnung (Stick Shaker)
  if (st.prim === 'alpha') {
    al = st.alpha;
    M = pfMachFor(al, k, Lreq, at.p, 0.4);
    
    if (M > 0.92 || mToCas(M, at.p) / KT > 400) { st = Object.assign({}, st, { prim: 'ias', ias: Math.min(400, mToCas(Math.min(M, 0.92), at.p) / KT) }); M = null; }
  }
  if (st.prim === 'ias') {
    M = casToM(clamp(st.ias, 60, 420) * KT, at.p);
    const clr = Lreq / (0.7 * at.p * M * M * S), r = pfCL(0, k, M), lm = alLim(M);
    if (clr >= r.cmax || pfAlpha(clr, k, M) > lm) {
      al = lm; lim = 'vs';
      for (let i = 0; i < 6; i++) { M = pfMachFor(al, k, Lreq, at.p, M); al = alLim(M); }
    } else al = pfAlpha(clr, k, M);
  }
  const aI = al + (st.dAl || 0), r = pfCL(aI, k, M), cl = r.cl, q = 0.7 * at.p * M * M;
  const mc = pfMcrit(cl), sh = sstep(mc, mc + 0.15, M);
  const cd0 = AERO.cd0 + C[3] + (st.gear ? AERO.gear : 0), cdi = AERO.k * cl * cl * (k ? 1.08 : 1), cdw = M > mc ? 20 * Math.pow(M - mc, 4) : 0;
  const cds = Math.min(0.25, aI > r.ac - 2 ? 0.004 * Math.pow(aI - (r.ac - 2), 2) : 0), cd = cd0 + cdi + cdw + cds;
  const L = q * S * cl, D = q * S * cd, Treq = Math.max(0, D + Wn * Math.sin(st.gam * D2R));
  const Tmax = 142000 * (at.rho / 1.225) * (1 - 0.25 * M);
  /* Druckpunkt, Schwerpunkt, Neutralpunkt (x in m ab Radomspitze) und Leitwerkslast aus dem Momentengleichgewicht */
  const xac = MACG.xle + (0.25 + 0.10 * sh) * MACG.mac, cmac = C[4] - 0.06 * sstep(mc, mc + 0.12, M);
  const xcp = Math.min(MACG.xle + MACG.mac, xac - cmac / Math.max(0.12, cl) * MACG.mac + 0.10 * sstep(0, 4, aI - r.ac) * MACG.mac);
  const xcg = MACG.xle + st.cg / 100 * MACG.mac, xnp = MACG.xle + (AERO.np + 0.06 * sh) * MACG.mac;
  const Lt = -(L * (xcp - xcg) - Treq * AERO.ys) / (MACG.xht - xcp);
  const tas = M * at.a, tp = Math.tan(st.phi * D2R);
  const pct = x => (x - MACG.xle) / MACG.mac * 100;
  return {
    at, M, tas, ias: mToCas(M, at.p) / KT, q, nz, Wn, Lreq, L, D, Treq, Tmax, thr: clamp(Treq / Tmax, 0, 1), cl, cd, cd0, cdi, cdw, cds, ld: cl / cd,
    al, aI, ac: r.ac, cmax: r.cmax, a: r.a, stall: aI > r.ac + 0.05, lim, gam: st.gam, phi: st.phi, conf: k,
    vs1: mToCas(pfStallM(k, Wn * cg, at.p), at.p) / KT, vsn: mToCas(pfStallM(k, Lreq, at.p), at.p) / KT,
    mc, shock: sstep(mc, mc + 0.05, M), xs: 0.38 + 0.35 * sstep(mc, mc + 0.18, M), sh,
    xac, xcp, xcg, xnp, acP: pct(xac), cpP: pct(xcp), cgP: st.cg, npP: pct(xnp), sm: (xnp - xcg) / MACG.mac, Lt, Lw: L - Lt,
    buf: cl > r.cmax * 0.985 ? (M > mc + 0.04 ? 'high' : 'low') : null, nBuf: r.cmax * q * S / Wn,
    mmo: M > 0.84, vmo: mToCas(M, at.p) / KT > 350, radius: tp > 1e-4 ? tas * tas / (G0 * tp) : Infinity, rate: tp > 1e-4 ? G0 * tp / tas / D2R : 0,
    prot: { prot: pfAlpha(0.80 * r.cmax, k, M), floor: pfAlpha(0.88 * r.cmax, k, M), max: r.ac }   // 737: Annäherung, Stick Shaker (≈ 1,07 V_S), kritischer Anstellwinkel
  };
}
/* Buffet-Grenzen über der Höhe für Masse m (t) und Lastvielfaches n, glatte Konfiguration */
function pfEnvelope(m, n) {
  const out = [], Wn = m * 1000 * G0 * n;
  for (let h = 10000; h <= 45000; h += 500) {
    const p = isa(h).p, ok = M => 0.7 * p * M * M * AERO.S * AERO.conf[0][2] * AERO.mk(M) >= Wn;
    let lo = null, hi = null;
    for (let M = 0.2; M <= 0.95; M += 0.002) if (ok(M)) { if (lo === null) lo = M; hi = M; }
    out.push({ h, lo, hi });
  }
  return out;
}

/* ---------- Lektionen ---------- */
const LESSONS = [
  { id: 'kraefte', name: 'Kräfte im Flug', sub: 'Auftrieb, Gewicht, Schub, Widerstand', view: 'pside', chart: 'drag',
    set: { prim: 'ias', ias: 270, alt: 35000, mass: 48, cg: 30, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 1, angles: 0, ruler: 0, flow: 1 },
    html: '<p>Im unbeschleunigten Geradeausflug heben sich die vier Kräfte auf: Der Auftrieb L trägt das Gewicht W, der Schub T gleicht den Widerstand D aus. Auftrieb wirkt senkrecht zur Anströmung, Widerstand parallel dazu.</p><p>Schub, Widerstand und Leitwerkskraft sind fünffach vergrössert gezeichnet: Die 737-200 trägt im Reiseflug rund 48 t mit nur etwa 3 t Schub, das Verhältnis L/D liegt bei etwa 15.</p>' +
      '<div class="fx">L = ½ ρ v² S C<sub>L</sub> · D = ½ ρ v² S C<sub>D</sub></div><h3>Merke</h3><ul>' +
      '<li>Steigflug: L = W · cos γ und T = D + W · sin γ. Im Steigflug ist der Auftrieb kleiner als das Gewicht, den Rest übernimmt der Schub.</li>' +
      '<li>Der Steigwinkel hängt vom Schubüberschuss ab (sin γ = (T − D) / W), die Steigrate vom Leistungsüberschuss.</li>' +
      '<li>Gleitflug ohne Schub: Gleitzahl = L/D. Mit L/D = 15 kommt man aus 33 000 ft (10 km) rund 150 km weit.</li>' +
      '<li>Die Triebwerke hängen unter dem Schwerpunkt: Mehr Schub hebt die Nase, weniger Schub senkt sie.</li></ul>' +
      '<p class="try">Ausprobieren: Bahnwinkel γ auf +3° stellen und auf den Schubpfeil achten.</p>' },
  { id: 'winkel', name: 'Anstellwinkel, Lage, Bahn', sub: 'α, θ und γ', view: 'pnose', chart: 'cl',
    set: { prim: 'ias', ias: 140, alt: 2000, mass: 48, cg: 30, conf: 5, gear: true, gam: -3, phi: 0 }, show: { forces: 0, angles: 1, ruler: 0, flow: 1 },
    html: '<p>Drei Winkel werden gern verwechselt. Die Längslage θ (Pitch) misst die Längsachse gegen den Horizont, der Bahnwinkel γ die Flugbahn gegen den Horizont und der Anstellwinkel α die Längsachse gegen die Anströmung. Ohne Querlage gilt θ = α + γ.</p><p>Im Anflug auf dem 3°-Gleitweg sinkt die 737, obwohl ihre Nase leicht nach oben zeigt: γ ist negativ, α deutlich positiv.</p><p class="key">Im Bild: <span style="--c:#f2f6fa">Horizont</span> weiss gestrichelt, <span style="--c:#ffe066">Flugbahn</span> gelb, <span style="--c:#9fe8ff">Längsachse</span> hellblau. Die Bögen zeigen <span style="--c:#ff8ad1">α</span>, <span style="--c:#9fe8ff">θ</span> und <span style="--c:#ffe066">γ</span>.</p>' +
      '<div class="fx">θ = α + γ</div><h3>Merke</h3><ul>' +
      '<li>Der Anstellwinkel bezieht sich immer auf die Anströmung, nicht auf den Horizont.</li>' +
      '<li>Weniger Fahrt bei gleicher Masse braucht mehr Anstellwinkel, weil C<sub>L</sub> = 2W / (ρ v² S) steigen muss.</li>' +
      '<li>Der Einstellwinkel (Incidence) zwischen Flügelsehne und Längsachse ist fest eingebaut; hier steckt er im Rumpf-Anstellwinkel.</li>' +
      '<li>Beim Abfangen vor dem Aufsetzen (Flare) steigt α, die Bahn wird flacher.</li></ul>' +
      '<p class="try">Ausprobieren: Bahnwinkel zwischen −3° und +8° ändern. Der Anstellwinkel bleibt fast gleich, die Längslage folgt der Bahn.</p>' },
  { id: 'stall', name: 'Auftrieb und Strömungsabriss', sub: 'CL-α-Kurve, kritischer Anstellwinkel', view: 'pwing', chart: 'cl',
    set: { prim: 'alpha', alpha: 8, alt: 5000, mass: 48, cg: 30, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 0, angles: 0, ruler: 0, flow: 1 },
    html: '<p>Der Auftrieb wächst fast linear mit dem Anstellwinkel, bis die Strömung auf der Oberseite von hinten her abzulösen beginnt. Beim kritischen Anstellwinkel ist C<sub>L,max</sub> erreicht, darüber bricht der Auftrieb ein: Strömungsabriss (Stall).</p><p>Die Wollfäden auf dem linken Flügel zeigen es: Sie liegen glatt an, solange die Strömung anliegt, und flattern oder zeigen nach vorn, wo sie abgelöst ist.</p>' +
      '<div class="fx">V<sub>S</sub> = √( 2 W / (ρ S C<sub>L,max</sub>) )</div><h3>Merke</h3><ul>' +
      '<li>Ein Flugzeug überzieht immer beim gleichen kritischen Anstellwinkel, unabhängig von Fahrt, Masse, Querlage und Lage.</li>' +
      '<li>V<sub>S</sub> wächst mit √Masse und mit √n: In 60° Querlage (n = 2) um 41 %.</li>' +
      '<li>Pfeilflügel neigen zum Abriss an den Spitzen. Diese liegen hinter dem Schwerpunkt, also wandert der Druckpunkt nach vorn und die Nase steigt (Pitch-up). Abhilfe: Schränkung, Vorflügel, Grenzschichtzäune, Wirbelerzeuger.</li>' +
      '<li>Anzeichen: Schütteln (Buffet), Überziehwarnung, weiche Ruder, Sinken trotz gezogenem Höhenruder.</li>' +
      '<li>Ausleiten: zuerst den Anstellwinkel verringern (Nase runter), dann Schub, dann Flügel gerade.</li></ul>' +
      '<p class="try">Ausprobieren: Anstellwinkel über den kritischen Wert ziehen und die Fäden beobachten.</p>' },
  { id: 'cp', name: 'Druckpunkt und Neutralpunkt', sub: 'CP, AC, NP in % MAC', view: 'pmid', chart: 'profil',
    set: { prim: 'ias', ias: 250, alt: 10000, mass: 48, cg: 30, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 1, angles: 0, ruler: 1, flow: 1 },
    html: '<p>Der Druckpunkt (CP) ist der Punkt, an dem die resultierende Luftkraft angreift. Bei einem gewölbten Profil wandert er mit steigendem Anstellwinkel nach vorn und mit sinkendem nach hinten, weil sich die Druckverteilung verschiebt.</p><p>Für die Stabilität rechnet man lieber mit dem aerodynamischen Zentrum (AC): Dort ändert sich das Nickmoment nicht mit dem Anstellwinkel. Im Unterschall liegt es bei etwa 25 % der mittleren aerodynamischen Flügeltiefe (MAC).</p>' +
      '<div class="fx">x<sub>CP</sub> = x<sub>AC</sub> − C<sub>m,AC</sub> / C<sub>L</sub> · MAC</div><h3>Merke</h3><ul>' +
      '<li>Am AC wirkt neben dem Auftrieb ein festes, kopflastiges Moment aus der Wölbung (C<sub>m,AC</sub> &lt; 0).</li>' +
      '<li>Der Neutralpunkt (NP) ist das AC des ganzen Flugzeugs mit Leitwerk; er liegt hinter dem AC des Flügels.</li>' +
      '<li>Klappen verschieben den Druckpunkt nach hinten und erzeugen ein kopflastiges Moment.</li>' +
      '<li>Im Transschall wandern AC und CP nach hinten (siehe Mach Tuck).</li>' +
      '<li>Lagen werden in % MAC angegeben: 0 % ist die Vorderkante, 100 % die Hinterkante der MAC.</li></ul>' +
      '<p class="try">Ausprobieren: Fahrt langsam verringern. Das MAC-Lineal am linken Flügel und das Diagramm „Profil“ zeigen, wie der Druckpunkt nach vorn wandert.</p>' },
  { id: 'stab', name: 'Schwerpunkt und Stabilität', sub: 'Stabilitätsmass, Böe, Leitwerkslast', view: 'pmid', chart: 'stab',
    set: { prim: 'ias', ias: 250, alt: 10000, mass: 48, cg: 30, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 1, angles: 0, ruler: 1, flow: 1 },
    html: '<p>Ein Flugzeug ist längsstatisch stabil, wenn der Schwerpunkt (CG) vor dem Neutralpunkt (NP) liegt. Erhöht eine Böe den Anstellwinkel, greift der zusätzliche Auftrieb im Neutralpunkt hinter dem Schwerpunkt an und drückt die Nase zurück.</p><p>Der Abstand zwischen CG und NP in % MAC heisst Stabilitätsmass. Lösen Sie mit verschiedenen Schwerpunkten eine Böe aus.</p>' +
      '<div class="fx">Stabilitätsmass = x<sub>NP</sub> − x<sub>CG</sub> (in % MAC)</div><h3>Merke</h3><ul>' +
      '<li>Schwerpunkt vorn: sehr stabil, schwer zu rotieren, höhere Überziehgeschwindigkeit (mehr Abtrieb am Leitwerk), mehr Trimmwiderstand.</li>' +
      '<li>Schwerpunkt hinten: weniger stabil, kleine Steuerkräfte, weniger Verbrauch; hinter dem NP instabil.</li>' +
      '<li>Das Höhenleitwerk erzeugt meist Abtrieb, den der Flügel zusätzlich zum Gewicht tragen muss.</li>' +
      '<li>Statisch stabil heisst, das Flugzeug will zurück; dynamisch stabil heisst, die Schwingung klingt ab.</li>' +
      '<li>Die Schwerpunktgrenzen stehen im Beladeplan (Load & Trim Sheet); die Starttrimmung wird daraus eingestellt.</li></ul>' +
      '<p class="try">Ausprobieren: Schwerpunkt auf 20 %, 50 % und 56 % MAC stellen und jedes Mal „Böe“ drücken.</p>' },
  { id: 'drag', name: 'Widerstand und Leistung', sub: 'VMD, L/D, Rückseite der Kurve', view: 'p34', chart: 'drag',
    set: { prim: 'ias', ias: 250, alt: 10000, mass: 48, cg: 30, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 1, angles: 0, ruler: 0, flow: 1 },
    html: '<p>Der Gesamtwiderstand besteht aus dem parasitären Widerstand (Form, Reibung, Interferenz), der mit v² wächst, und dem induzierten Widerstand als Folge des Auftriebs, der mit 1/v² fällt. Wo beide gleich gross sind, ist der Widerstand am kleinsten: bei V<sub>MD</sub>. Dort ist auch L/D am grössten.</p>' +
      '<div class="fx">C<sub>D</sub> = C<sub>D0</sub> + k · C<sub>L</sub>² · k = 1 / (π · e · Λ)</div><h3>Merke</h3><ul>' +
      '<li>Unter V<sub>MD</sub> (Rückseite der Widerstandskurve) braucht langsameres Fliegen mehr Schub: Die Fahrt ist instabil.</li>' +
      '<li>Mehr Masse verschiebt V<sub>MD</sub> zu höherer Fahrt (V<sub>MD</sub> ~ √W); das beste L/D bleibt gleich.</li>' +
      '<li>Strahlflugzeug: längste Flugzeit bei V<sub>MD</sub>, grösste Reichweite bei etwa 1,32 V<sub>MD</sub>.</li>' +
      '<li>Klappen und Fahrwerk erhöhen C<sub>D0</sub> stark und senken V<sub>MD</sub>.</li>' +
      '<li>Bodeneffekt in weniger als einer Spannweite Höhe senkt den induzierten Widerstand: Das Flugzeug schwebt beim Abfangen.</li></ul>' +
      '<p class="try">Ausprobieren: Masse und Höhe ändern und im Diagramm verfolgen, wie sich V<sub>MD</sub> verschiebt.</p>' },
  { id: 'turn', name: 'Kurvenflug', sub: 'Lastvielfaches, Radius, Drehrate', view: 'pfront', chart: 'turn',
    set: { prim: 'ias', ias: 250, alt: 10000, mass: 48, cg: 30, conf: 0, gear: false, gam: 0, phi: 30 }, show: { forces: 1, angles: 0, ruler: 0, flow: 1 },
    html: '<p>In der Kurve neigt sich der Auftrieb mit dem Flugzeug. Nur sein senkrechter Anteil trägt das Gewicht, der waagrechte zieht das Flugzeug als Zentripetalkraft in die Kurve. Damit die Höhe bleibt, muss der Auftrieb wachsen: Lastvielfaches n = 1 / cos φ. In 60° Querlage trägt der Flügel das Doppelte des Gewichts.</p>' +
      '<div class="fx">n = 1 / cos φ · V<sub>S,Kurve</sub> = V<sub>S</sub> · √n<br>r = v² / (g · tan φ) · ω = g · tan φ / v</div><h3>Merke</h3><ul>' +
      '<li>Standardkurve (Rate One): 3°/s, 360° in 2 min; nötige Querlage ≈ TAS/10 + 7 (Grad, TAS in kt).</li>' +
      '<li>Mehr Fahrt bei gleicher Querlage: grösserer Radius, kleinere Drehrate.</li>' +
      '<li>Die 737-200 hat keinen Querlagenschutz: Der Pilot hält die Grenzen selbst ein. Zulässig sind +2,5 g, mit Klappen +2,0 g.</li>' +
      '<li>In der Kurve steigt der Anstellwinkel; die Überziehgeschwindigkeit wächst mit √n.</li></ul>' +
      '<p class="try">Ausprobieren: Querneigung auf 60° stellen. Das Lastvielfache verdoppelt sich.</p>' },
  { id: 'hl', name: 'Vorderkante und Klappen', sub: 'Krüger, Vorflügel, dreifach spaltige Klappen', view: 'pflap', chart: 'cl',
    set: { prim: 'ias', ias: 160, alt: 2000, mass: 48, cg: 30, conf: 3, gear: false, gam: 0, phi: 0 }, show: { forces: 0, angles: 0, ruler: 0, flow: 1 },
    html: '<p>Die 737 wurde für kurze Pisten gebaut. Ihr Hochauftrieb ist darum besonders kräftig: Innen klappen Krügerklappen unter der Nase nach vorn, aussen fahren Vorflügel (Slats) aus, und hinten laufen dreifach spaltige Fowler-Klappen weit nach hinten und unten. So landet die 737-200 mit rund 130 kt.</p><p>Die Vorderkante schiebt vor allem den kritischen Anstellwinkel hinaus: Durch den Spalt strömt energiereiche Luft auf die Oberseite und hält die Grenzschicht länger anliegend. Die Klappen vergrössern Wölbung und Fläche: Die ganze C<sub>L</sub>-Kurve rückt nach oben, der kritische Anstellwinkel wird etwas kleiner.</p><h3>Merke</h3><ul>' +
      '<li>737-200: Klappenrasten 1, 2, 5, 10, 15, 25, 30, 40. Ab Klappen 1 fahren Krüger und Vorflügel ganz aus; Start meist mit 5 bis 15, Landung mit 30 oder 40.</li>' +
      '<li>Mit Klappen fliegt man die gleiche Fahrt mit kleinerem Anstellwinkel: Die Nase liegt tiefer, die Sicht im Anflug ist besser.</li>' +
      '<li>Klappen 40 bringt viel Widerstand: steiler Anflug und kurze Landung, aber mehr Schub und mehr Lärm.</li>' +
      '<li>Klappen erzeugen ein kopflastiges Moment, der Druckpunkt wandert nach hinten.</li>' +
      '<li>Für jede Raste gilt eine Höchstfahrt (V<sub>FE</sub>), bei der 737-200 etwa 230 kt mit Klappen 1 bis 162 kt mit Klappen 40.</li></ul>' +
      '<p class="try">Ausprobieren: Bei gleicher Fahrt die Klappen von UP bis 40 durchschalten.</p>' },
  { id: 'mach', name: 'Mach Tuck und Verdichtungsstoss', sub: 'Mcrit, Stoss, MMO', view: 'pmach', chart: 'profil',
    set: { prim: 'ias', ias: 270, alt: 35000, mass: 48, cg: 30, conf: 0, gear: false, gam: 0, phi: 0, mtrim: false }, show: { forces: 0, angles: 0, ruler: 1, flow: 1 },
    html: '<p>Ab der kritischen Machzahl M<sub>crit</sub> erreicht die Strömung über dem Flügel örtlich Schallgeschwindigkeit, obwohl das Flugzeug langsamer fliegt. Es bildet sich ein Verdichtungsstoss. Mit steigender Machzahl wandert er nach hinten und mit ihm der Druckpunkt: Das Flugzeug wird kopflastig und will die Nase senken. Das ist der Mach Tuck.</p><p>Hinter dem Stoss kann die Strömung ablösen: Schütteln (High-Speed-Buffet) und stark steigender Wellenwiderstand.</p><h3>Merke</h3><ul>' +
      '<li>737-200: M<sub>MO</sub> = 0,84 und V<sub>MO</sub> = 350 kt; darüber klappert die Overspeed-Warnung. Ein Schutz, der die Nase hebt, fehlt.</li>' +
      '<li>Gegen den Mach Tuck verstellt der Mach-Trim-Compensator der 737 die Höhenruder-Neutrallage mit steigender Machzahl. Ist er ausgefallen, gilt eine tiefere Höchst-Machzahl.</li>' +
      '<li>Pfeilung erhöht M<sub>crit</sub>: Massgebend ist nur die Machzahl senkrecht zur Vorderkante (M · cos Pfeilwinkel).</li>' +
      '<li>Die 737-200 hat noch klassische Profile; superkritische Profile mit flacher Oberseite (wie bei moderneren Jets) schwächen den Stoss und schieben den Widerstandsanstieg (M<sub>DD</sub>) hinaus.</li>' +
      '<li>Wer mit gleicher IAS steigt, wird in Mach immer schneller; darum fliegt man oben nach Machzahl.</li></ul>' +
      '<p class="try">Ausprobieren: Die Mach-Trimmung ist aus. Fahrt über M 0,84 erhöhen, dann die Trimmung einschalten.</p>' },
  { id: 'coffin', name: 'Grosse Höhe und Coffin Corner', sub: 'Buffet-Grenzen, 1,3-g-Reserve', view: 'pside', chart: 'mach',
    set: { prim: 'ias', ias: 240, alt: 35000, mass: 52, cg: 30, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 1, angles: 0, ruler: 0, flow: 1 },
    html: '<p>In grosser Höhe ist die Luft dünn. Für den nötigen Auftrieb braucht es eine hohe wahre Geschwindigkeit oder einen grossen Anstellwinkel. Die Überziehgeschwindigkeit steigt als Machzahl an, gleichzeitig sinkt die Machzahl, bei der das High-Speed-Buffet beginnt. Wo sich beide Grenzen treffen, liegt die aerodynamische Gipfelhöhe: die Coffin Corner.</p><h3>Merke</h3><ul>' +
      '<li>Im Linienbetrieb hält man 0,3 g Abstand zum Buffet (1,3-g-Grenze), damit Böen und Kurven Platz haben.</li>' +
      '<li>Schwerer heisst tiefer: Optimale und höchste Reiseflughöhe sinken mit der Masse.</li>' +
      '<li>Kurven in grosser Höhe brauchen mehr Auftrieb (n), der Abstand zum Buffet schrumpft: kleine Querlagen.</li>' +
      '<li>Die Machzahl der Überziehgeschwindigkeit steigt mit der Höhe, weil bei gleicher IAS die Machzahl zunimmt.</li></ul>' +
      '<p class="try">Ausprobieren: Masse auf 56 t erhöhen und die Höhe Richtung FL 370 schieben (Dienstgipfelhöhe der 737-200).</p>' },
  { id: 'wirbel', name: 'Randwirbel und Wirbelschleppe', sub: 'Induzierter Widerstand, Wirbelschleppe', view: 'prear', chart: 'drag',
    set: { prim: 'ias', ias: 185, alt: 3000, mass: 52, cg: 30, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 0, angles: 0, ruler: 0, flow: 1, vortex: 1 },
    html: '<p>Unter dem Flügel ist der Druck höher als darüber. An den Flügelspitzen strömt die Luft deshalb von unten nach oben um die Kante: Es entstehen Randwirbel, die als Wirbelschleppe hinter dem Flugzeug absinken. Sie lenken die Luft am Flügel nach unten (Abwind), kippen den Auftrieb nach hinten und erzeugen so den induzierten Widerstand.</p><p>Die 737-200 hat noch runde Flügelspitzen ohne Winglets. Spätere 737 erhielten Winglets, die die Wirbel schwächen und einige Prozent Kraftstoff sparen.</p><h3>Merke</h3><ul>' +
      '<li>Am stärksten sind Wirbel bei schwerem, langsamem Flugzeug mit eingefahrenen Klappen (heavy, slow, clean).</li>' +
      '<li>Wirbel sinken mit etwa 300 bis 500 ft/min bis rund 900 ft unter die Flugbahn und treiben mit dem Wind; am Boden laufen sie seitlich auseinander.</li>' +
      '<li>Gefährlich ist leichter Seitenwind von etwa 3 kt: Er kann einen Wirbel genau über der Piste halten.</li>' +
      '<li>Staffelung nach Kategorien: 737-200 = MEDIUM (ICAO), Lower Medium (RECAT-EU).</li>' +
      '<li>Grosse Streckung (Spannweite² / Fläche) senkt den induzierten Widerstand.</li></ul>' +
      '<p class="try">Ausprobieren: Fahrt verringern oder Klappen ausfahren und die Wirbelstärke beobachten.</p>' },
  { id: 'law', name: 'Überziehwarnung ohne Schutz', sub: 'Stick Shaker, Buffet, kritischer α', view: 'pnose', chart: 'cl',
    set: { prim: 'alpha', alpha: 9, alt: 5000, mass: 48, cg: 30, conf: 0, gear: false, gam: 0, phi: 0, law: true }, show: { forces: 0, angles: 1, ruler: 0, flow: 1 },
    html: '<p>Die 737-200 fliegt mit Seilzügen und hydraulischen Ruderverstärkern, ohne Flugsteuerrechner. Nichts hindert den Piloten daran, das Flugzeug zu überziehen. Er wird nur gewarnt: Kurz vor dem kritischen Anstellwinkel rüttelt der Stick Shaker am Steuerhorn, danach folgt das aerodynamische Schütteln (Buffet).</p><h3>Merke</h3><ul>' +
      '<li>Der Stick Shaker spricht nach dem Anstellwinkel an, mit Zuschlägen für Klappen und Machzahl; er setzt deutlich vor C<sub>L,max</sub> ein.</li>' +
      '<li>Die Referenzgeschwindigkeit im Anflug ist V<sub>REF</sub> = 1,3 V<sub>S</sub> der Landekonfiguration.</li>' +
      '<li>Ohne Schutz gilt: zuerst Anstellwinkel verringern (Steuerhorn nach vorn), dann Schub, dann Flügel gerade. Bei tief hängenden Triebwerken hebt Vollgas die Nase, also mit Gefühl.</li>' +
      '<li>Mit Höhenrudertrimmung allein lässt sich die Nase nicht immer drücken: Eine stark kopflastig getrimmte Flosse braucht Gegenmassnahmen (Trimm zurück, Schub reduzieren).</li>' +
      '<li>Zum Vergleich: Fly-by-wire-Muster wie die A320 begrenzen den Anstellwinkel im Normal Law auf α<sub>max</sub>.</li></ul>' +
      '<p class="try">Ausprobieren: Den Anstellwinkel langsam erhöhen. Ab dem Stick Shaker warnt die Statuszeile, darüber reisst die Strömung ab.</p>' }
];
