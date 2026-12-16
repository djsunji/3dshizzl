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
  { id: 'kraefte', name: 'Forces in flight', sub: 'Lift, weight, thrust, drag', view: 'pside', chart: 'drag',
    set: { prim: 'ias', ias: 270, alt: 35000, mass: 48, cg: 30, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 1, angles: 0, ruler: 0, flow: 1 },
    html: '<p>In unaccelerated straight flight the four forces cancel out: lift L carries the weight W, and thrust T balances drag D. Lift acts perpendicular to the oncoming flow, drag parallel to it.</p><p>Thrust, drag and tail force are drawn five times larger: in cruise the 737-200 carries about 48 t with only about 3 t of thrust; the L/D ratio is about 15.</p>' +
      '<div class="fx">L = ½ ρ v² S C<sub>L</sub> · D = ½ ρ v² S C<sub>D</sub></div><h3>Remember</h3><ul>' +
      '<li>Climb: L = W · cos γ and T = D + W · sin γ. In the climb lift is smaller than weight, thrust takes the rest.</li>' +
      '<li>The climb angle depends on excess thrust (sin γ = (T − D) / W), the rate of climb on excess power.</li>' +
      '<li>Glide without thrust: glide ratio = L/D. With L/D = 15 you get about 150 km from 33,000 ft (10 km).</li>' +
      '<li>The engines hang below the centre of gravity: more thrust raises the nose, less thrust lowers it.</li></ul>' +
      '<p class="try">Try it: set flight path angle γ to +3° and watch the thrust arrow.</p>' },
  { id: 'winkel', name: 'Angle of attack, attitude, flight path', sub: 'α, θ and γ', view: 'pnose', chart: 'cl',
    set: { prim: 'ias', ias: 140, alt: 2000, mass: 48, cg: 30, conf: 5, gear: true, gam: -3, phi: 0 }, show: { forces: 0, angles: 1, ruler: 0, flow: 1 },
    html: '<p>Three angles are often confused. The pitch attitude θ measures the longitudinal axis against the horizon, the flight path angle γ the flight path against the horizon, and the angle of attack α the longitudinal axis against the oncoming flow. Without bank, θ = α + γ.</p><p>On the 3° glide path the 737 descends even though its nose points slightly up: γ is negative, α clearly positive.</p><p class="key">In the picture: <span style="--c:#f2f6fa">horizon</span> white dashed, <span style="--c:#ffe066">flight path</span> yellow, <span style="--c:#9fe8ff">longitudinal axis</span> light blue. The arcs show <span style="--c:#ff8ad1">α</span>, <span style="--c:#9fe8ff">θ</span> and <span style="--c:#ffe066">γ</span>.</p>' +
      '<div class="fx">θ = α + γ</div><h3>Remember</h3><ul>' +
      '<li>Angle of attack always refers to the airflow, not to the horizon.</li>' +
      '<li>Less speed at the same mass needs more angle of attack, because C<sub>L</sub> = 2W / (ρ v² S) must rise.</li>' +
      '<li>The angle of incidence between wing chord and longitudinal axis is built in; here it is included in the fuselage angle of attack.</li>' +
      '<li>In the flare before touchdown α increases and the path becomes flatter.</li></ul>' +
      '<p class="try">Try it: change the flight path angle between −3° and +8°. The angle of attack stays almost the same, the pitch attitude follows the path.</p>' },
  { id: 'stall', name: 'Lift and stall', sub: 'CL-α curve, critical angle of attack', view: 'pwing', chart: 'cl',
    set: { prim: 'alpha', alpha: 8, alt: 5000, mass: 48, cg: 30, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 0, angles: 0, ruler: 0, flow: 1 },
    html: '<p>Lift grows almost linearly with angle of attack until the flow on the upper surface starts to separate from the trailing edge. At the critical angle of attack C<sub>L,max</sub> is reached; beyond it lift collapses: the stall.</p><p>The wool tufts on the left wing show it: they lie flat while the flow is attached and flutter or point forwards where it has separated.</p>' +
      '<div class="fx">V<sub>S</sub> = √( 2 W / (ρ S C<sub>L,max</sub>) )</div><h3>Remember</h3><ul>' +
      '<li>An aircraft always stalls at the same critical angle of attack, whatever the speed, mass, bank or attitude.</li>' +
      '<li>V<sub>S</sub> grows with √mass and with √n: by 41 % in a 60° bank (n = 2).</li>' +
      '<li>Swept wings tend to stall at the tips. These lie behind the centre of gravity, so the centre of pressure moves forwards and the nose rises (pitch-up). Remedies: washout, slats, wing fences, vortex generators.</li>' +
      '<li>Signs: buffet, stall warning, soft controls, sinking despite the elevator pulled back.</li>' +
      '<li>Recovery: first reduce angle of attack (nose down), then thrust, then wings level.</li></ul>' +
      '<p class="try">Try it: pull the angle of attack beyond the critical value and watch the tufts.</p>' },
  { id: 'cp', name: 'Centre of pressure and neutral point', sub: 'CP, AC, NP in % MAC', view: 'pmid', chart: 'profil',
    set: { prim: 'ias', ias: 250, alt: 10000, mass: 48, cg: 30, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 1, angles: 0, ruler: 1, flow: 1 },
    html: '<p>The centre of pressure (CP) is the point where the resultant aerodynamic force acts. On a cambered aerofoil it moves forwards as the angle of attack increases and aft as it decreases, because the pressure distribution shifts.</p><p>For stability it is easier to work with the aerodynamic centre (AC): there the pitching moment does not change with angle of attack. In subsonic flow it lies at about 25 % of the mean aerodynamic chord (MAC).</p>' +
      '<div class="fx">x<sub>CP</sub> = x<sub>AC</sub> − C<sub>m,AC</sub> / C<sub>L</sub> · MAC</div><h3>Remember</h3><ul>' +
      '<li>Besides lift, a fixed nose-down moment from the camber acts at the AC (C<sub>m,AC</sub> &lt; 0).</li>' +
      '<li>The neutral point (NP) is the AC of the whole aircraft including the tail; it lies behind the AC of the wing.</li>' +
      '<li>Flaps move the centre of pressure aft and create a nose-down moment.</li>' +
      '<li>In transonic flow AC and CP move aft (see Mach tuck).</li>' +
      '<li>Positions are given in % MAC: 0 % is the leading edge, 100 % the trailing edge of the MAC.</li></ul>' +
      '<p class="try">Try it: reduce speed slowly. The MAC ruler on the left wing and the «Aerofoil» diagram show how the centre of pressure moves forwards.</p>' },
  { id: 'stab', name: 'Centre of gravity and stability', sub: 'Static margin, gust, tail load', view: 'pmid', chart: 'stab',
    set: { prim: 'ias', ias: 250, alt: 10000, mass: 48, cg: 30, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 1, angles: 0, ruler: 1, flow: 1 },
    html: '<p>An aircraft is longitudinally statically stable if the centre of gravity (CG) lies ahead of the neutral point (NP). If a gust raises the angle of attack, the extra lift acts at the neutral point behind the CG and pushes the nose back.</p><p>The distance between CG and NP in % MAC is called the static margin. Trigger a gust with different CG positions.</p>' +
      '<div class="fx">Static margin = x<sub>NP</sub> − x<sub>CG</sub> (in % MAC)</div><h3>Remember</h3><ul>' +
      '<li>CG forward: very stable, hard to rotate, higher stall speed (more downforce on the tail), more trim drag.</li>' +
      '<li>CG aft: less stable, small control forces, lower fuel burn; unstable behind the NP.</li>' +
      '<li>The horizontal tail usually produces downforce, which the wing has to carry in addition to the weight.</li>' +
      '<li>Statically stable means the aircraft wants to return; dynamically stable means the oscillation dies out.</li>' +
      '<li>The CG limits are in the load and trim sheet; the take-off trim is set from it.</li></ul>' +
      '<p class="try">Try it: set the CG to 20 %, 50 % and 56 % MAC and press «Gust» each time.</p>' },
  { id: 'drag', name: 'Drag and performance', sub: 'VMD, L/D, back side of the curve', view: 'p34', chart: 'drag',
    set: { prim: 'ias', ias: 250, alt: 10000, mass: 48, cg: 30, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 1, angles: 0, ruler: 0, flow: 1 },
    html: '<p>Total drag consists of parasite drag (form, friction, interference), which grows with v², and induced drag as a result of lift, which falls with 1/v². Where both are equal, drag is smallest: at V<sub>MD</sub>. L/D is greatest there as well.</p>' +
      '<div class="fx">C<sub>D</sub> = C<sub>D0</sub> + k · C<sub>L</sub>² · k = 1 / (π · e · Λ)</div><h3>Remember</h3><ul>' +
      '<li>Below V<sub>MD</sub> (back side of the drag curve) flying slower needs more thrust: the speed is unstable.</li>' +
      '<li>More mass moves V<sub>MD</sub> to a higher speed (V<sub>MD</sub> ~ √W); the best L/D stays the same.</li>' +
      '<li>Jet aircraft: longest endurance at V<sub>MD</sub>, longest range at about 1.32 V<sub>MD</sub>.</li>' +
      '<li>Flaps and gear raise C<sub>D0</sub> strongly and lower V<sub>MD</sub>.</li>' +
      '<li>Ground effect within one wingspan of the ground reduces induced drag: the aircraft floats in the flare.</li></ul>' +
      '<p class="try">Try it: change mass and altitude and follow in the diagram how V<sub>MD</sub> moves.</p>' },
  { id: 'turn', name: 'Turning flight', sub: 'Load factor, radius, rate of turn', view: 'pfront', chart: 'turn',
    set: { prim: 'ias', ias: 250, alt: 10000, mass: 48, cg: 30, conf: 0, gear: false, gam: 0, phi: 30 }, show: { forces: 1, angles: 0, ruler: 0, flow: 1 },
    html: '<p>In a turn, lift tilts with the aircraft. Only its vertical part carries the weight, the horizontal part pulls the aircraft into the turn as centripetal force. To hold altitude, lift must grow: load factor n = 1 / cos φ. In a 60° bank the wing carries twice the weight.</p>' +
      '<div class="fx">n = 1 / cos φ · V<sub>S,turn</sub> = V<sub>S</sub> · √n<br>r = v² / (g · tan φ) · ω = g · tan φ / v</div><h3>Remember</h3><ul>' +
      '<li>Standard rate turn (rate one): 3°/s, 360° in 2 min; bank needed ≈ TAS/10 + 7 (degrees, TAS in kt).</li>' +
      '<li>More speed at the same bank: larger radius, lower rate of turn.</li>' +
      '<li>The 737-200 has no bank angle protection: the pilot respects the limits himself. Permitted are +2.5 g, with flaps +2.0 g.</li>' +
      '<li>In a turn the angle of attack increases; the stall speed grows with √n.</li></ul>' +
      '<p class="try">Try it: set bank to 60°. The load factor doubles.</p>' },
  { id: 'hl', name: 'Leading edge and flaps', sub: 'Krueger, slats, triple-slotted flaps', view: 'pflap', chart: 'cl',
    set: { prim: 'ias', ias: 160, alt: 2000, mass: 48, cg: 30, conf: 3, gear: false, gam: 0, phi: 0 }, show: { forces: 0, angles: 0, ruler: 0, flow: 1 },
    html: '<p>The 737 was built for short runways. Its high-lift system is therefore particularly powerful: inboard, Krueger flaps swing forward under the nose, outboard, slats extend, and at the rear, triple-slotted Fowler flaps run far aft and down. This lets the 737-200 land at about 130 kt.</p><p>The leading edge devices mainly push out the critical angle of attack: high-energy air flows through the slot onto the upper surface and keeps the boundary layer attached longer. The flaps increase camber and area: the whole C<sub>L</sub> curve moves up, and the critical angle of attack becomes slightly smaller.</p><h3>Remember</h3><ul>' +
      '<li>737-200: flap detents 1, 2, 5, 10, 15, 25, 30, 40. From flaps 1 the Krueger flaps and slats extend fully; take-off usually with 5 to 15, landing with 30 or 40.</li>' +
      '<li>With flaps the same speed is flown at a lower angle of attack: the nose is lower and the view on the approach is better.</li>' +
      '<li>Flaps 40 brings a lot of drag: steep approach and short landing, but more thrust and more noise.</li>' +
      '<li>Flaps create a nose-down moment; the centre of pressure moves aft.</li>' +
      '<li>Each detent has a maximum speed (V<sub>FE</sub>), on the 737-200 about 230 kt with flaps 1 down to 162 kt with flaps 40.</li></ul>' +
      '<p class="try">Try it: at the same speed, step the flaps from UP to 40.</p>' },
  { id: 'mach', name: 'Mach tuck and shock wave', sub: 'Mcrit, shock, MMO', view: 'pmach', chart: 'profil',
    set: { prim: 'ias', ias: 270, alt: 35000, mass: 48, cg: 30, conf: 0, gear: false, gam: 0, phi: 0, mtrim: false }, show: { forces: 0, angles: 0, ruler: 1, flow: 1 },
    html: '<p>Above the critical Mach number M<sub>crit</sub> the flow over the wing locally reaches the speed of sound although the aircraft flies slower. A shock wave forms. As the Mach number rises it moves aft, and the centre of pressure with it: the aircraft becomes nose-heavy and wants to lower the nose. This is Mach tuck.</p><p>Behind the shock the flow can separate: shaking (high-speed buffet) and a steep rise in wave drag.</p><h3>Remember</h3><ul>' +
      '<li>737-200: M<sub>MO</sub> = 0.84 and V<sub>MO</sub> = 350 kt; above that the overspeed warning clacks. There is no protection that raises the nose.</li>' +
      '<li>Against Mach tuck, the 737\'s Mach trim compensator shifts the elevator neutral position as the Mach number rises. If it has failed, a lower maximum Mach number applies.</li>' +
      '<li>Sweep raises M<sub>crit</sub>: only the Mach number perpendicular to the leading edge counts (M · cos sweep angle).</li>' +
      '<li>The 737-200 still has classic aerofoils; supercritical aerofoils with a flat upper surface (as on more modern jets) weaken the shock and delay the drag rise (M<sub>DD</sub>).</li>' +
      '<li>Climbing at constant IAS makes the Mach number rise steadily; that is why you fly by Mach number up high.</li></ul>' +
      '<p class="try">Try it: Mach trim is off. Increase speed above M 0.84, then switch on the trim.</p>' },
  { id: 'coffin', name: 'High altitude and coffin corner', sub: 'Buffet limits, 1.3 g margin', view: 'pside', chart: 'mach',
    set: { prim: 'ias', ias: 240, alt: 35000, mass: 52, cg: 30, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 1, angles: 0, ruler: 0, flow: 1 },
    html: '<p>At high altitude the air is thin. The required lift needs a high true airspeed or a large angle of attack. The stall speed rises as a Mach number, while the Mach number at which high-speed buffet starts goes down. Where both limits meet is the aerodynamic ceiling: the coffin corner.</p><h3>Remember</h3><ul>' +
      '<li>In airline operation a 0.3 g margin to buffet is kept (1.3 g limit) to leave room for gusts and turns.</li>' +
      '<li>Heavier means lower: optimum and maximum cruise altitude go down with mass.</li>' +
      '<li>Turns at high altitude need more lift (n), and the margin to buffet shrinks: small bank angles.</li>' +
      '<li>The Mach number of the stall speed rises with altitude, because at the same IAS the Mach number increases.</li></ul>' +
      '<p class="try">Try it: increase the mass to 56 t and move the altitude towards FL 370 (service ceiling of the 737-200).</p>' },
  { id: 'wirbel', name: 'Wing tip vortices and wake turbulence', sub: 'Induced drag, wake turbulence', view: 'prear', chart: 'drag',
    set: { prim: 'ias', ias: 185, alt: 3000, mass: 52, cg: 30, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 0, angles: 0, ruler: 0, flow: 1, vortex: 1 },
    html: '<p>The pressure under the wing is higher than above it. At the wingtips the air therefore flows around the edge from below to above: tip vortices form, which sink behind the aircraft as wake turbulence. They deflect the air at the wing downwards (downwash), tilt the lift backwards and so create induced drag.</p><p>The 737-200 still has round wingtips without winglets. Later 737s received winglets, which weaken the vortices and save a few per cent of fuel.</p><h3>Remember</h3><ul>' +
      '<li>Vortices are strongest behind a heavy, slow aircraft with the flaps retracted (heavy, slow, clean).</li>' +
      '<li>Vortices sink at about 300 to 500 ft/min to roughly 900 ft below the flight path and drift with the wind; on the ground they move apart sideways.</li>' +
      '<li>A light crosswind of about 3 kt is dangerous: it can hold a vortex right over the runway.</li>' +
      '<li>Separation by category: 737-200 = MEDIUM (ICAO), Lower Medium (RECAT-EU).</li>' +
      '<li>A high aspect ratio (span² / area) reduces induced drag.</li></ul>' +
      '<p class="try">Try it: reduce speed or extend the flaps and watch the vortex strength.</p>' },
  { id: 'law', name: 'Stall warning without protection', sub: 'Stick shaker, buffet, critical α', view: 'pnose', chart: 'cl',
    set: { prim: 'alpha', alpha: 9, alt: 5000, mass: 48, cg: 30, conf: 0, gear: false, gam: 0, phi: 0, law: true }, show: { forces: 0, angles: 1, ruler: 0, flow: 1 },
    html: '<p>The 737-200 flies with cables and hydraulic power controls, without flight control computers. Nothing prevents the pilot from stalling the aircraft. He is only warned: shortly before the critical angle of attack the stick shaker shakes the control column, followed by aerodynamic buffet.</p><h3>Remember</h3><ul>' +
      '<li>The stick shaker responds to angle of attack, with corrections for flaps and Mach number; it activates well before C<sub>L,max</sub>.</li>' +
      '<li>The reference speed on approach is V<sub>REF</sub> = 1.3 V<sub>S</sub> in the landing configuration.</li>' +
      '<li>Without protection: first reduce angle of attack (control column forward), then thrust, then wings level. With low-slung engines full thrust raises the nose, so apply it with feel.</li>' +
      '<li>Elevator alone cannot always push the nose down: a stabiliser trimmed strongly nose-up needs countermeasures (trim back, reduce thrust).</li>' +
      '<li>For comparison: fly-by-wire types such as the A320 limit the angle of attack to α<sub>max</sub> in normal law.</li></ul>' +
      '<p class="try">Try it: slowly increase the angle of attack. From the stick shaker onwards the status line warns; beyond it the flow separates.</p>' }
];
