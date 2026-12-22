/* ====================== FLUGPHYSIK (ATPL 081): MODELL UND LEKTIONEN ======================
   Vereinfachtes, in sich stimmiges Lehrmodell des PC-24: ISA-Atmosphäre, Auftriebskurven je Konfiguration mit Machzahleinfluss,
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
  S: 30.91, b: 17.0, k: 0.0426, cd0: 0.0240, gear: 0.020, np: 0.47, ys: -0.87,      // ys < 0: Triebwerke über dem Schwerpunkt
  /* PC-24: keine Vorflügel, doppelt geschlitzte Fowlerklappen 8, 15 und 33 Grad. CLmax mit 33 Grad passt zu 83 kt Überziehfahrt */
  conf: [[0.22, 14.5, 1.50, 0, -0.08], [0.45, 14.2, 1.80, 0.010, -0.14], [0.66, 13.8, 2.00, 0.020, -0.19], [1.05, 13.0, 2.32, 0.060, -0.30]],
  name: ['0', '8', '15', '33'],
  /* Faktor auf CLmax mit der Machzahl: Buffet-Grenze sinkt im Transschall */
  mk: pchip([[0, 1], [0.22, 1], [0.39, 0.9], [0.52, 0.78], [0.61, 0.68], [0.66, 0.61], [0.70, 0.54], [0.74, 0.45], [0.77, 0.36], [0.80, 0.24], [0.84, 0.15], [1, 0.1]])
};
/* Mittlere aerodynamische Flügeltiefe: Länge und Lage nach EASA-Datenblatt; aerodynamisches Zentrum des Höhenleitwerks aus der Geometrie */
const MACG = (function () {
  let ah = 0, xh = 0; const nh = 200, dh = HTIP / nh;
  for (let i = 0; i < nh; i++) { const s = (i + 0.5) * dh, c = HT.ch(s); ah += c * dh; xh += c * (HT.le(s) + 0.25 * c) * dh; }
  const mac = 1.997, xle = 7.815, ym = 3.48;
  return { mac, xle, ym, xht: xh / ah, yR: W.yr(ym) + 0.30, xRef: xle + 0.25 * mac, yRef: -0.40 };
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
const pfMcrit = cl => clamp(0.700 - 0.10 * (cl - 0.4), 0.56, 0.72);   // wenig gepfeilter Flügel, Profil für 440 kt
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
  const pushAt = MM => pfAlpha(0.97 * pfCL(0, k, MM).cmax, k, MM);                 // Stick Pusher kurz vor dem kritischen Anstellwinkel
  const alLim = MM => st.law ? pushAt(MM) : pfCL(0, k, MM).ac;
  if (st.prim === 'alpha') {
    al = st.alpha;
    M = pfMachFor(al, k, Lreq, at.p, 0.4);
    if (st.law && al > pushAt(M)) { lim = 'push'; for (let i = 0; i < 6; i++) { al = pushAt(M); M = pfMachFor(al, k, Lreq, at.p, M); } }
    if (M > 0.82 || mToCas(M, at.p) / KT > 340) { st = Object.assign({}, st, { prim: 'ias', ias: Math.min(340, mToCas(Math.min(M, 0.82), at.p) / KT) }); M = null; }
  }
  if (st.prim === 'ias') {
    M = casToM(clamp(st.ias, 50, 340) * KT, at.p);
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
  const Tmax = 30400 * (at.rho / 1.225) * (1 - 0.25 * M);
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
    mmo: M > 0.7405, vmo: mToCas(M, at.p) / KT > 290.5, radius: tp > 1e-4 ? tas * tas / (G0 * tp) : Infinity, rate: tp > 1e-4 ? G0 * tp / tas / D2R : 0,
    prot: { prot: pfAlpha(0.80 * r.cmax, k, M), floor: pfAlpha(0.88 * r.cmax, k, M), max: pushAt(M) },   // Annäherung, Stick Shaker, Stick Pusher
    wake: sstep(25, 31, aI) * (1 - sstep(44, 50, aI))                                         // Höhenleitwerk im Nachlauf des Flügels (Lehrwert aus der Geometrie)
  };
}
/* Buffet-Grenzen über der Höhe für Masse m (t) und Lastvielfaches n, glatte Konfiguration */
function pfEnvelope(m, n) {
  const out = [], Wn = m * 1000 * G0 * n;
  for (let h = 10000; h <= 51000; h += 500) {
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
    set: { prim: 'ias', ias: 180, alt: 41000, mass: 7.5, cg: 25, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 1, angles: 0, ruler: 0, flow: 1 },
    html: '<p>In unaccelerated straight flight the four forces cancel out: lift L carries the weight W, and thrust T balances drag D. Lift acts perpendicular to the oncoming flow, drag parallel to it.</p><p>Thrust, drag and tail force are drawn five times larger: in cruise the PC-24 carries 7.5 t with only about half a tonne of thrust; the L/D ratio is about 14.</p>' +
      '<div class="fx">L = ½ ρ v² S C<sub>L</sub> · D = ½ ρ v² S C<sub>D</sub></div><h3>Remember</h3><ul>' +
      '<li>Climb: L = W · cos γ and T = D + W · sin γ. In the climb lift is smaller than weight, thrust takes the rest.</li>' +
      '<li>The climb angle depends on excess thrust (sin γ = (T − D) / W), the rate of climb on excess power.</li>' +
      '<li>Glide without thrust: glide ratio = L/D. With L/D = 15 you get about 150 km from 33,000 ft (10 km).</li>' +
      '<li>The engines sit above the centre of gravity: more thrust lowers the nose. Pilatus lets the exhaust point about 3° away with a specially shaped nozzle, which makes this pitch change smaller.</li></ul>' +
      '<p class="try">Try it: set flight path angle γ to +3° and watch the thrust arrow.</p>' },
  { id: 'winkel', name: 'Angle of attack, attitude, flight path', sub: 'α, θ and γ', view: 'pnose', chart: 'cl',
    set: { prim: 'ias', ias: 100, alt: 2000, mass: 7.5, cg: 25, conf: 3, gear: true, gam: -3, phi: 0 }, show: { forces: 0, angles: 1, ruler: 0, flow: 1 },
    html: '<p>Three angles are often confused. The pitch attitude θ measures the longitudinal axis against the horizon, the flight path angle γ the flight path against the horizon, and the angle of attack α the longitudinal axis against the oncoming flow. Without bank, θ = α + γ.</p><p>On the 3° glide path with flaps 33 the nose is almost level although the aircraft descends: γ is negative, α positive.</p><p class="key">In the picture: <span style="--c:#f2f6fa">horizon</span> white dashed, <span style="--c:#ffe066">flight path</span> yellow, <span style="--c:#9fe8ff">longitudinal axis</span> light blue. The arcs show <span style="--c:#ff8ad1">α</span>, <span style="--c:#9fe8ff">θ</span> and <span style="--c:#ffe066">γ</span>.</p>' +
      '<div class="fx">θ = α + γ</div><h3>Remember</h3><ul>' +
      '<li>Angle of attack always refers to the airflow, not to the horizon.</li>' +
      '<li>Less speed at the same mass needs more angle of attack, because C<sub>L</sub> = 2W / (ρ v² S) must rise.</li>' +
      '<li>The angle of incidence between wing chord and longitudinal axis is built in; here it is included in the fuselage angle of attack.</li>' +
      '<li>In the flare before touchdown α increases and the path becomes flatter.</li></ul>' +
      '<p class="try">Try it: change the flight path angle between −3° and +8°. The angle of attack stays almost the same, the pitch attitude follows the path.</p>' },
  { id: 'stall', name: 'Lift and stall', sub: 'CL-α curve, critical angle of attack', view: 'pwing', chart: 'cl',
    set: { prim: 'alpha', alpha: 8, alt: 5000, mass: 7.5, cg: 25, conf: 0, gear: false, gam: 0, phi: 0, law: false }, show: { forces: 0, angles: 0, ruler: 0, flow: 1 },
    html: '<p>Lift grows almost linearly with angle of attack until the flow on the upper surface starts to separate from the trailing edge. At the critical angle of attack C<sub>L,max</sub> is reached; beyond it lift collapses: the stall.</p><p>The wool tufts on the left wing show it: they lie flat while the flow is attached and flutter or point forwards where it has separated. The stick pusher is switched off here, so that you can see the full stall.</p>' +
      '<div class="fx">V<sub>S</sub> = √( 2 W / (ρ S C<sub>L,max</sub>) )</div><h3>Remember</h3><ul>' +
      '<li>In the same configuration an aircraft stalls at the same critical angle of attack, whatever the mass, bank or attitude.</li>' +
      '<li>V<sub>S</sub> grows with √mass and with √n: by 41 % in a 60° bank (n = 2).</li>' +
      '<li>An almost unswept wing like this one stalls at the root first if it is designed well: the ailerons keep working and the wing does not drop suddenly. Strongly swept wings tend to stall at the tips and pitch up.</li>' +
      '<li>Ice or frost on the leading edge lowers both C<sub>L,max</sub> and the critical angle of attack: the wing can stall before the warning comes.</li>' +
      '<li>Recovery: first reduce angle of attack (nose down), then thrust, then wings level.</li></ul>' +
      '<p class="try">Try it: pull the angle of attack beyond the critical value and watch the tufts, first near the fuselage.</p>' },
  { id: 'cp', name: 'Centre of pressure and neutral point', sub: 'CP, AC, NP in % MAC', view: 'pmid', chart: 'profil',
    set: { prim: 'ias', ias: 200, alt: 10000, mass: 7.5, cg: 25, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 1, angles: 0, ruler: 1, flow: 1 },
    html: '<p>The centre of pressure (CP) is the point where the resultant aerodynamic force acts. On a cambered aerofoil it moves forwards as the angle of attack increases and aft as it decreases, because the pressure distribution shifts.</p><p>For stability it is easier to work with the aerodynamic centre (AC): there the pitching moment does not change with angle of attack. In subsonic flow it lies at about 25 % of the mean aerodynamic chord (MAC), which is 2.00 m long on the PC-24.</p>' +
      '<div class="fx">x<sub>CP</sub> = x<sub>AC</sub> − C<sub>m,AC</sub> / C<sub>L</sub> · MAC</div><h3>Remember</h3><ul>' +
      '<li>Besides lift, a fixed nose-down moment from the camber acts at the AC (C<sub>m,AC</sub> &lt; 0).</li>' +
      '<li>The neutral point (NP) is the AC of the whole aircraft including the tail; it lies behind the AC of the wing.</li>' +
      '<li>Flaps move the centre of pressure aft and create a nose-down moment.</li>' +
      '<li>In transonic flow AC and CP move aft (see Mach tuck).</li>' +
      '<li>Positions are given in % MAC: 0 % is the leading edge, 100 % the trailing edge of the MAC.</li></ul>' +
      '<p class="try">Try it: reduce speed slowly. The MAC ruler on the left wing and the «Aerofoil» diagram show how the centre of pressure moves forwards.</p>' },
  { id: 'stab', name: 'Centre of gravity and stability', sub: 'Static margin, gust, tail load', view: 'pmid', chart: 'stab',
    set: { prim: 'ias', ias: 200, alt: 10000, mass: 7.5, cg: 25, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 1, angles: 0, ruler: 1, flow: 1 },
    html: '<p>An aircraft is longitudinally statically stable if the centre of gravity (CG) lies ahead of the neutral point (NP). If a gust raises the angle of attack, the extra lift acts at the neutral point behind the CG and pushes the nose back.</p><p>The distance between CG and NP in % MAC is called the static margin. Trigger a gust with different CG positions.</p>' +
      '<div class="fx">Static margin = x<sub>NP</sub> − x<sub>CG</sub> (in % MAC)</div><h3>Remember</h3><ul>' +
      '<li>CG forward: very stable, hard to rotate, higher stall speed (more downforce on the tail), more trim drag.</li>' +
      '<li>CG aft: less stable, small control forces, lower fuel burn; unstable behind the NP.</li>' +
      '<li>With engines and baggage at the tail, loading changes the CG a lot. A heavy pallet in front of the cargo door moves it aft, passengers in the front seats move it forward.</li>' +
      '<li>Statically stable means the aircraft wants to return; dynamically stable means the oscillation dies out.</li>' +
      '<li>The CG limits are in the flight manual and must hold for the whole flight, also with the fuel burnt.</li></ul>' +
      '<p class="try">Try it: set the CG to 15 %, 45 % and 52 % MAC and press «Gust» each time.</p>' },
  { id: 'drag', name: 'Drag and performance', sub: 'VMD, L/D, back side of the curve', view: 'p34', chart: 'drag',
    set: { prim: 'ias', ias: 200, alt: 10000, mass: 7.5, cg: 25, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 1, angles: 0, ruler: 0, flow: 1 },
    html: '<p>Total drag consists of parasite drag (form, friction, interference), which grows with v², and induced drag as a result of lift, which falls with 1/v². Where both are equal, drag is smallest: at V<sub>MD</sub>. L/D is greatest there as well.</p>' +
      '<div class="fx">C<sub>D</sub> = C<sub>D0</sub> + k · C<sub>L</sub>² · k = 1 / (π · e · Λ)</div><h3>Remember</h3><ul>' +
      '<li>Below V<sub>MD</sub> (back side of the drag curve) flying slower needs more thrust: the speed is unstable.</li>' +
      '<li>More mass moves V<sub>MD</sub> to a higher speed (V<sub>MD</sub> ~ √W); the best L/D stays the same.</li>' +
      '<li>Jet aircraft: longest endurance at V<sub>MD</sub>, longest range at about 1.32 V<sub>MD</sub>.</li>' +
      '<li>Flaps and gear raise C<sub>D0</sub> strongly and lower V<sub>MD</sub>.</li>' +
      '<li>Ground effect within one wingspan of the ground reduces induced drag: the aircraft floats in the flare. A low wing feels it more.</li></ul>' +
      '<p class="try">Try it: change mass and altitude and follow in the diagram how V<sub>MD</sub> moves.</p>' },
  { id: 'turn', name: 'Turning flight', sub: 'Load factor, radius, rate of turn', view: 'pfront', chart: 'turn',
    set: { prim: 'ias', ias: 200, alt: 10000, mass: 7.5, cg: 25, conf: 0, gear: false, gam: 0, phi: 30 }, show: { forces: 1, angles: 0, ruler: 0, flow: 1 },
    html: '<p>In a turn, lift tilts with the aircraft. Only its vertical part carries the weight, the horizontal part pulls the aircraft into the turn as centripetal force. To hold altitude, lift must grow: load factor n = 1 / cos φ. In a 60° bank the wing carries twice the weight.</p>' +
      '<div class="fx">n = 1 / cos φ · V<sub>S,turn</sub> = V<sub>S</sub> · √n<br>r = v² / (g · tan φ) · ω = g · tan φ / v</div><h3>Remember</h3><ul>' +
      '<li>Standard rate turn (rate one): 3°/s, 360° in 2 min; bank needed ≈ TAS/10 + 7 (degrees, TAS in kt).</li>' +
      '<li>More speed at the same bank: larger radius, lower rate of turn.</li>' +
      '<li>The autopilot of the PC-24 banks up to about 27° at low altitude and only about 17° above FL 250, to keep the margin to buffet.</li>' +
      '<li>Certified load factors: +3.0 g to −1.2 g clean, only +2.0 g to 0 g with flaps out.</li></ul>' +
      '<p class="try">Try it: set bank to 60°. The load factor doubles.</p>' },
  { id: 'hl', name: 'High lift without slats', sub: 'Camber, area, slots', view: 'pflap', chart: 'cl',
    set: { prim: 'ias', ias: 125, alt: 2000, mass: 7.5, cg: 25, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 0, angles: 0, ruler: 0, flow: 1 },
    html: '<p>The PC-24 lands slowly, but its leading edge is fixed: there are no slats. All the extra lift comes from large double-slotted Fowler flaps. They first run aft, which increases the wing area, then turn down, which increases camber. Air streaming through the two slots gives the boundary layer on the flap new energy and keeps it attached.</p><p>The whole C<sub>L</sub> curve moves up. The critical angle of attack gets a little smaller, because without slats nothing protects the leading edge.</p><h3>Remember</h3><ul>' +
      '<li>Positions 0, 8, 15 and 33. Take-off with 8 or 15, landing normally with 33. An electric motor drives them.</li>' +
      '<li>Flaps move the C<sub>L</sub> curve up, slats extend it to higher angles of attack. Know both effects for the exam.</li>' +
      '<li>With flaps the same speed is flown at a lower angle of attack: the nose is lower and the view on the approach is better.</li>' +
      '<li>Flaps create a nose-down moment; the centre of pressure moves aft.</li>' +
      '<li>Maximum speeds (V<sub>FE</sub>): 200 kt with flaps 8 and 15, 175 kt with 33.</li>' +
      '<li>A fixed leading edge is lighter and easy to heat with bleed air, but very sensitive to ice.</li></ul>' +
      '<p class="try">Try it: at the same speed, step the flaps from 0 to 33.</p>' },
  { id: 'kurz', name: 'Short and unpaved runways', sub: 'Approach speed and stopping distance', view: 'p34', chart: 'cl',
    set: { prim: 'ias', ias: 98, alt: 1000, mass: 7.0, cg: 25, conf: 3, gear: true, gam: -3, phi: 0 }, show: { forces: 1, angles: 0, ruler: 0, flow: 1 },
    html: '<p>The energy that the brakes must take away grows with the square of the touchdown speed. A slow approach is therefore the best way to a short landing. The PC-24 has a large, only slightly swept wing and big flaps: it stalls at about 83 kt and approaches at around 95 to 100 kt. It has no thrust reversers.</p>' +
      '<div class="fx">V<sub>REF</sub> ≥ 1.23 V<sub>SR</sub> or 1.3 V<sub>S</sub> · braking distance ≈ v² / (2 a)</div><h3>Remember</h3><ul>' +
      '<li>10 % more speed at touchdown means about 21 % more braking distance.</li>' +
      '<li>Lift dumping: after touchdown ground spoilers rise and destroy the lift. The weight comes onto the wheels, and only then can the brakes work well.</li>' +
      '<li>Twin wheels with low tyre pressure sink in less on grass and gravel. The nose tyre has a chine that throws spray and stones sideways, away from the engines.</li>' +
      '<li>Engines above and behind the wing are shielded from stones by the wing and the flaps.</li>' +
      '<li>Grass and gravel have more rolling drag at take-off and less braking friction on landing: add the factors from the flight manual.</li></ul>' +
      '<p class="try">Try it: change the mass from 5.5 to 7.8 t and read off V<sub>S</sub>. The approach speed changes with √mass.</p>' },
  { id: 'mach', name: 'Mach tuck and shock wave', sub: 'Mcrit, shock, MMO', view: 'pmach', chart: 'profil',
    set: { prim: 'ias', ias: 235, alt: 38000, mass: 7.5, cg: 25, conf: 0, gear: false, gam: 0, phi: 0, mtrim: false }, show: { forces: 0, angles: 0, ruler: 1, flow: 1 },
    html: '<p>Above the critical Mach number M<sub>crit</sub> the flow over the wing locally reaches the speed of sound although the aircraft flies slower. A shock wave forms. As the Mach number rises it moves aft, and the centre of pressure with it: the aircraft becomes nose-heavy and wants to lower the nose. This is Mach tuck.</p><p>Behind the shock the flow can separate: shaking (high-speed buffet) and a steep rise in wave drag.</p><h3>Remember</h3><ul>' +
      '<li>PC-24: M<sub>MO</sub> = 0.74 and V<sub>MO</sub> = 290 kt. If the speed still rises above M 0.751, the speed brakes extend on their own.</li>' +
      '<li>Little sweep means a lower M<sub>crit</sub>. That is the price for the slow landing: fast airliners sweep their wings by 25 to 35° and fly at M 0.78 to 0.85.</li>' +
      '<li>With sweep only the Mach number perpendicular to the leading edge counts (M · cos sweep angle).</li>' +
      '<li>Against Mach tuck many jets have a Mach trim, which moves the stabiliser as the Mach number rises. The button here switches such a trim on and off to show the effect.</li>' +
      '<li>Climbing at constant IAS makes the Mach number rise steadily; that is why you fly by Mach number up high.</li></ul>' +
      '<p class="try">Try it: Mach trim is off. Increase speed above M 0.74, then switch on the trim.</p>' },
  { id: 'coffin', name: 'High altitude and coffin corner', sub: 'Buffet limits, 1.3 g margin', view: 'pside', chart: 'mach',
    set: { prim: 'ias', ias: 185, alt: 43000, mass: 8.0, cg: 25, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 1, angles: 0, ruler: 0, flow: 1 },
    html: '<p>At high altitude the air is thin. The required lift needs a high true airspeed or a large angle of attack. The stall speed rises as a Mach number, while the Mach number at which high-speed buffet starts goes down. Where both limits meet is the aerodynamic ceiling: the coffin corner.</p><p>With 275 kg per square metre the PC-24 has a low wing loading. The coffin corner lies above its certified ceiling of FL 450: thrust and cabin pressure set the limit first.</p><h3>Remember</h3><ul>' +
      '<li>In jet operation a 0.3 g margin to buffet is kept (1.3 g limit) to leave room for gusts and turns.</li>' +
      '<li>Heavier means lower: optimum and maximum cruise altitude go down with mass.</li>' +
      '<li>Turns at high altitude need more lift (n), and the margin to buffet shrinks: small bank angles.</li>' +
      '<li>If the crew climbs too high for the mass or the temperature, the speed bleeds off slowly behind the drag curve, and thrust is no longer enough to recover it without descending.</li></ul>' +
      '<p class="try">Try it: set mass to 8.5 t and altitude to FL 450. The status line shows that thrust runs out before buffet.</p>' },
  { id: 'wirbel', name: 'Wing tip vortices and wake turbulence', sub: 'Induced drag, separation', view: 'prear', chart: 'drag',
    set: { prim: 'ias', ias: 140, alt: 3000, mass: 8.0, cg: 25, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 0, angles: 0, ruler: 0, flow: 1, vortex: 1 },
    html: '<p>The pressure under the wing is higher than above it. At the wingtips the air therefore flows around the edge from below to above: tip vortices form, which sink behind the aircraft as wake turbulence. They deflect the air at the wing downwards (downwash), tilt the lift backwards and so create induced drag.</p><p>The PC-24 has no winglets. Its wing is slender instead: the aspect ratio of 9.3 keeps the induced drag low.</p><h3>Remember</h3><ul>' +
      '<li>Aspect ratio = span² / area. More span weakens the vortices for the same lift.</li>' +
      '<li>Vortices are strongest behind a heavy, slow aircraft with the flaps retracted (heavy, slow, clean).</li>' +
      '<li>Vortices sink at about 300 to 500 ft/min to roughly 900 ft below the flight path and drift with the wind; on the ground they move apart sideways.</li>' +
      '<li>A light crosswind of about 3 kt is dangerous: it can hold a vortex right over the runway.</li>' +
      '<li>With 8.5 t the PC-24 is just above 7 t and so in the ICAO category MEDIUM, at the very bottom of it. Behind a HEAVY it is in danger itself: at least 5 NM on approach.</li></ul>' +
      '<p class="try">Try it: reduce speed or extend the flaps and watch the vortex strength.</p>' },
  { id: 'law', name: 'Stick shaker and stick pusher', sub: 'Warning, push, critical α', view: 'pnose', chart: 'cl',
    set: { prim: 'alpha', alpha: 9, alt: 5000, mass: 7.5, cg: 25, conf: 0, gear: false, gam: 0, phi: 0, law: true }, show: { forces: 0, angles: 1, ruler: 0, flow: 1 },
    html: '<p>Two vanes on the nose measure the angle of attack. Stall protection computers act in steps: near the limit the stick shaker shakes the control columns, and the autopilot disconnects. If the angle still grows, the stick pusher moves the column forward just before the critical angle of attack.</p><h3>Remember</h3><ul>' +
      '<li>Shaker = warning, pusher = the aircraft pushes the nose down itself. The pusher acts for the pilot only for a moment: then the pilot has to recover.</li>' +
      '<li>The trigger angles depend on flap setting and Mach number, and with ice protection on they are lower, because an iced wing stalls earlier.</li>' +
      '<li>The pilot can overpower the pusher or interrupt it with the disconnect button on the control wheel.</li>' +
      '<li>Recovery: reduce angle of attack, wings level, thrust as needed. Do not hold altitude by pulling.</li>' +
      '<li>With engines above the CG, full thrust does not help to raise the nose but pushes it slightly down.</li></ul>' +
      '<p class="try">Try it: slowly increase the angle of attack. First the shaker warns, then the pusher stops the angle. Switch «Stick pusher» off to go beyond it.</p>' },
  { id: 'tstall', name: 'Deep stall of the T-tail', sub: 'Tail in the wake of the wing', view: 'pdeep', chart: 'cl',
    set: { prim: 'alpha', alpha: 10, alt: 15000, mass: 7.5, cg: 35, conf: 0, gear: false, gam: -4, phi: 0, law: false }, show: { forces: 0, angles: 1, ruler: 0, flow: 1, wake: 1 },
    html: '<p>In normal flight the T-tail works in clean air, high above the wake of the wing. That is its advantage. But if the angle of attack grows far beyond the stall, the broad, slow wake of the separated wing flow rises and reaches the tail. The elevators then lose most of their effect, exactly when the pilots need them to lower the nose. The aircraft can stay locked in this attitude and sink steeply: a deep stall (super stall).</p>' +
      '<div class="fx">wake reaches the tail at about α ≈ 28° (from the model geometry)</div><h3>Remember</h3><ul>' +
      '<li>At risk: a T-tail together with a swept wing whose tips stall first (pitch-up), and engines at the tail whose nacelles add their own wake.</li>' +
      '<li>The pitching moment becomes nose-up or zero at a high angle: a second, stable trim point where nothing brings the nose down.</li>' +
      '<li>The engines can surge or flame out because their inlets lie in the wake as well.</li>' +
      '<li>That is why such aircraft have a stick pusher: it keeps the angle of attack below the critical value, so the deep stall is never reached.</li>' +
      '<li>An aft centre of gravity makes the deep stall more likely.</li></ul>' +
      '<p class="try">Try it: increase the angle of attack slowly to 35° and watch the wake climb to the tail. Then switch the stick pusher on.</p>' }
];
