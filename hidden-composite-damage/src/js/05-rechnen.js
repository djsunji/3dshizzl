// Rechenkern: Schlag auf eine Platte aus Carbon, Restfestigkeit, Zusammenstoss mit einem Bandlader, Ultraschall und Schäftung. Läuft auch mit node (pruefen.js).
const R = (function () {
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u, smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  /* Platte: 4 mm dick, 32 Lagen. Gezeichnet werden 16, jede steht für zwei gleiche. Winkel von oben nach unten, spiegelgleich zur Mitte */
  const TH = 4, NP = 16, HALF = [45, 0, -45, 90, 45, 0, -45, 90], ANG = HALF.concat(HALF.slice().reverse()), VSOUND = 3.0; // mm je Mikrosekunde, quer zu den Lagen
  // Schlagkörper: Delle und Fläche innen, bezogen auf die Stahlkugel von 16 mm
  const HITS = { tool: { dent: 1, in: 1, m: 2, n: 'Wrench' }, hail: { dent: 0.3, in: 0.8, m: 0.06, n: 'Hailstone' }, stone: { dent: 1.7, in: 0.75, m: 0.012, n: 'Stone' } };
  const speed = (k, J) => Math.sqrt(2 * J / HITS[k].m), height = (k, J) => J / HITS[k].m / 9.81;
  /* Carbon: Delle in mm, Fläche der Ablösung in mm² (alle Lagen übereinander gesehen). Gestützt auf Versuche: 35 J auf 4 mm geben 0.29 mm, 50 J mindestens 1400 mm² */
  const cfDent = (J, k) => J < 4 ? 0 : 0.29 * Math.pow((J - 4) / 31, 1.9) * HITS[k || 'tool'].dent, cfArea = (J, k) => J < 5 ? 0 : 1400 * (J - 5) / 45 * HITS[k || 'tool'].in;
  const dia = A => Math.sqrt(4 * A / Math.PI);
  // Delle geht in 24 Stunden um 17 % zurück
  const relax = h => 1 - 0.17 * (1 - Math.exp(-h / 7)) / (1 - Math.exp(-24 / 7));
  const BVID = 0.3;
  /* Ablösung an der Grenze unter der Lage i (0 … 14): Ellipse in der Richtung der unteren Lage, nach unten breiter (Kegel). Halbachsen in mm */
  function delam(i, J, k) {
    const D = dia(cfArea(J, k)); if (D <= 0 || ANG[i] === ANG[i + 1]) return { a: 0, b: 0, ang: 0 };
    const u = (i + 1) / (NP - 1), f = 0.32 + 0.68 * Math.pow(u, 0.75), last = i === NP - 2 ? 1.12 : 1; return { a: D / 2 * f * 1.18 * last, b: D / 2 * f * 0.72, ang: ANG[i + 1] };
  }
  const fibre = (J, k) => clamp((J - 32) / 28, 0, 1) * (k === 'hail' ? 0.4 : 1); // Faserbruch an der Rückseite
  /* Alu 2 mm… Delle bleibt und ist gut zu sehen */
  const alDent = (J, k) => 0.11 * J * (k === 'hail' ? 0.8 : k === 'stone' ? 1.1 : 1);
  /* Wabe: dünne Haut federt zurück, der Kern ist zerdrückt. mm */
  const swDent = (J, k) => J < 2 ? 0 : Math.min(1.6, 0.055 * (J - 2)) * HITS[k || 'tool'].dent, swCrush = (J, k) => Math.min(9, 0.42 * J) * (k === 'stone' ? 0.8 : 1), swR = (J, k) => J < 1 ? 0 : 9 + 2.3 * Math.sqrt(J) * (k === 'hail' ? 1.35 : k === 'stone' ? 0.8 : 1);

  /* ---------- Restfestigkeit im Druck, in Prozent der grössten Betriebslast (limit load) ---------- */
  const LL = 100, UL = 150, S0 = 265, res = A => S0 / (1 + 0.0218 * Math.sqrt(Math.max(0, A)));
  const DMG = { none: { A: 0, dent: 0 }, bvid: { A: cfArea(35), dent: cfDent(35), J: 35 }, vis: { A: 2600, dent: 1.6, J: 60 }, big: { A: 5400, dent: 4, J: 60 } };
  /* Beulen: beginnt bei 60 % der Bruchlast, wächst immer schneller. 0 … 1 */
  const buckle = (P, A) => { const f = P / res(A); return A <= 0 ? 0 : clamp(Math.pow(clamp((f - 0.45) / 0.55, 0, 1), 2.2), 0, 1); };
  /* Schaden über Flügen: Metall wächst langsam und stetig, Carbon steht still */
  const NF = 60000, metal = N => 1.3 * Math.exp(N / 13500), compG = () => dia(cfArea(35));

  /* ---------- Bandlader gegen den Rumpf ---------- */
  const ML = 3000, EL = v => 0.5 * ML * (v / 3.6) ** 2;                            // v in km/h
  /* Zustand der Bauteile. rub: Gummistossfänger. Lehrwerte, Reihenfolge nach den Versuchen der UC San Diego: Klammern, Spante, Stringer, zuletzt die Haut */
  function crash(v, rub) { const E = EL(v), k = rub ? 1 : 0.8, e = E / k; return { E, bend: Math.min(70, 1.5 * Math.sqrt(E)), F: Math.min(82, 2.35 * Math.sqrt(E)), tie: clamp((e - 230) / 500, 0, 1), frame: clamp((e - 640) / 700, 0, 1), str: clamp((e - 900) / 900, 0, 1), skin: rub ? clamp((e - 3200) / 1500, 0, 1) : clamp((e - 120) / 900, 0, 1) }; }
  const TCR = 6; // Sekunden des Films
  // Eindrückung über der Zeit 0 … 1: anfahren bis 1.5 s, drücken bis 2.6 s, zurück bis 3.4 s
  const push = t => t < 1.5 ? 0 : t < 2.6 ? Math.sin((t - 1.5) / 1.1 * Math.PI / 2) : t < 3.4 ? 0.5 + 0.5 * Math.cos((t - 2.6) / 0.8 * Math.PI) : 0;

  /* ---------- Prüfen: Platte 300 × 200 mm mit drei Schäden. Tiefe in mm, Radius in mm ---------- */
  const SP = [{ id: 'near', x: -88, y: 30, r: 17, d: 0.35, dent: 0.1, n: 'Just under the paint' }, { id: 'bvid', x: 8, y: -28, r: 17, d: 1.0, dent: 0.29, n: 'From a dropped tool' }, { id: 'deep', x: 98, y: 34, r: 12, d: 2.9, dent: 0.02, n: 'Deep and small' }];
  const inside = (s, x, y) => Math.hypot(x - s.x, y - s.y) < s.r;
  const hitAt = (x, y) => SP.find(s => inside(s, x, y)) || null;
  // Kegel: der obere Teil des Schadens liegt in der Mitte, aussen kommt das Echo tiefer
  const depthAt = (x, y) => { const s = hitAt(x, y); if (!s) return TH; if (s.id !== 'bvid') return s.d; const u = Math.hypot(x - s.x, y - s.y) / s.r; return lerp(0.6, 3.2, Math.pow(u, 0.9)); };
  const tof = d => 2 * d / VSOUND;                                                // Mikrosekunden hin und zurück
  /* Findet das Verfahren den Schaden? eye: Delle über 0.3 mm, tap: nur bis drei Lagen unter der Oberfläche, go: Ja/Nein-Gerät, us: Ultraschall, heat: Wärmebild */
  const FIND = { eye: { near: 0, bvid: 0, deep: 0 }, tap: { near: 1, bvid: 0, deep: 0 }, go: { near: 1, bvid: 1, deep: 1 }, us: { near: 1, bvid: 1, deep: 1 }, heat: { near: 1, bvid: 1, deep: 0 } };

  /* ---------- Reparatur ---------- */
  const STEP = [['Damage found', 'Ultrasound has drawn its border.'], ['Cut out', 'All broken layers are gone.'], ['Dried', 'Heat drives out the moisture.'], ['Scarfed', 'A flat cone is ground, 30 times wider than deep.'], ['New layers', 'Each with the same direction as the old one.'], ['Bag and heat', 'Vacuum presses, a heater mat cures the resin.'], ['Checked', 'Ultrasound again, then paint.']];
  const RIN = 25, SCARF = 30, RTOP = r => RIN + r * TH, NB = STEP.length;
  const ringR = (i, sc) => RIN + sc * TH * (NP - 1 - i) / (NP - 1);               // Radius des Lochs in der Lage i (0 oben), mm
  // Festigkeit nach der Schäftung: zu steil, und die Klebung wird am Rand abgeschält
  const bond = sc => 265 * clamp(0.36 + 0.5 * (1 - Math.exp(-sc / 11)), 0, 0.83);
  const CURE = [[0, 20], [45, 80], [80, 80], [130, 177], [250, 177], [330, 50]], cure = m => { for (let i = 1; i < CURE.length; i++) if (m <= CURE[i][0]) return lerp(CURE[i - 1][1], CURE[i][1], (m - CURE[i - 1][0]) / (CURE[i][0] - CURE[i - 1][0])); return 50; };

  /* ---------- Fünf Kategorien (AMC 20-29) ---------- */
  const CAT = { 1: { n: 'Hidden, allowed', load: 150, who: 'nobody, by design', when: 'may stay' }, 2: { n: 'Found at an inspection', load: 125, who: 'inspector', when: 'next check' }, 3: { n: 'Seen by anybody', load: 100, who: 'ramp staff', when: 'a few flights' }, 4: { n: 'Known event in flight', load: 70, who: 'the crew', when: 'this flight' }, 5: { n: 'Outside the design', load: 0, who: 'whoever saw it', when: 'report at once' } };
  return { clamp, lerp, smooth, TH, NP, ANG, VSOUND, HITS, speed, height, cfDent, cfArea, dia, relax, BVID, delam, fibre, alDent, swDent, swCrush, swR, LL, UL, S0, res, DMG, buckle, NF, metal, compG, ML, EL, crash, TCR, push, SP, hitAt, depthAt, tof, FIND, STEP, RIN, SCARF, RTOP, NB, ringR, bond, CURE, cure, CAT };
})();
if (typeof module !== 'undefined') module.exports = R;
