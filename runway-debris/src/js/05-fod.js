// Rechnungen zu Runway Debris, auch mit node prüfbar: der Start der Concorde am 25.7.2000 nach den Angaben der BEA, der Reifen über einem
// Gegenstand, die Suche auf der Piste (Auto, Radar, Kameras), das Wegräumen und die Übungsfälle.
const FOD = (function () {
  const KT = 0.514444, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, sm = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const tab = (P, t) => { if (t <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (t <= P[i][0]) return lerp(P[i - 1][1], P[i][1], (t - P[i - 1][0]) / (P[i][0] - P[i - 1][0])); return P[P.length - 1][1]; };
  const LEN = 4200;
  /* ---------- Der Start: Zeit 0 = Bremsen los (14:42:31 UTC). Orte in m ab der Schwelle, Fahrt in kt nach dem Bericht ---------- */
  const HIT = 39.2, CAS = [[0, 0], [24, 100], [32.7, 150], [HIT, 175], [40, 178], [40.9, 182], [43.1, 188], [51, 205], [60, 205]];
  const gs0 = t => t < 24 ? 54 * Math.pow(t / 24, 1.25) : tab([[24, 54], [32.7, 80.5], [HIT, 94], [51, 106], [70, 106]], t);
  const TR = [0]; for (let i = 1; i <= 6200; i++) TR.push(TR[i - 1] + (gs0((i - 1) / 100) + gs0(i / 100)) / 200);
  const kk = 1722 / TR[3920], pos = t => { const f = clamp(t, 0, 61.99) * 100, i = f | 0, s = lerp(TR[i], TR[i + 1], f - i); return t < HIT ? s * kk : 1722 + s - TR[3920]; };
  const LOF = 51, T_END = 60;
  // Lage des Flugzeugs: x = Drehpunkt am Hauptfahrwerk, z links negativ
  const run = t => ({ t, x: pos(t), v: tab(CAS, t), gs: gs0(t), z: -19 * sm(t, 42.5, 49), h: t < LOF ? 0 : 0.35 * (t - LOF) ** 2 + 0.4 * (t - LOF), th: 10 * sm(t, 42.6, 51) + 2 * sm(t, 51, 56), leak: sm(t, HIT + 0.05, HIT + 0.6), fire: sm(t, 40.75, 41.7) });
  const EV = [[0, 'roll', 'Brakes released'], [24, 'k100', '100 kt'], [32.7, 'v1', 'V1, 150 kt'], [HIT, 'hit', 'Wheel 2 hits the strip'], [HIT + 0.05, 'tank', 'Rubber hits the wing'], [40.9, 'fire', 'Fuel burns'], [43.1, 'rot', 'Nose wheels lift'], [LOF, 'lof', 'Lift-off, 205 kt']];
  const xOf = k => pos(EV.find(e => e[1] === k)[0]);
  // Fundorte auf der Piste (Text im Bericht)
  const MAP = [[1722, -3.5, 'Titanium strip', 'and tyre pieces, 1,722 m'], [1800, -5.5, 'Piece of tank 5', '1,800 m'], [1885, -9, 'First soot', '1,885 m'], [2900, -16, 'Lift-off', '2,900 m']];

  /* ---------- Reifen und Bruchstück. Radmitte = Ursprung, +x vorn. Das Stück geht unten mit, löst sich hinten oben und fliegt zum Ziel ---------- */
  const RR = 0.6, PHI = 147 * Math.PI / 180;
  function frag(v, u, tg) {   // v: Fahrt m/s, u: s seit dem Treffer, tg: [x, y, z] Ziel ab Radmitte. ph: Drehwinkel, on: noch am Rad
    const w = v / RR, tr = (Math.PI * 1.5 - PHI) / w, vf = v * 1.49, p0 = [0.5 * Math.cos(PHI), 0.5 * Math.sin(PHI), 0], D = Math.hypot(tg[0] - p0[0], tg[1] - p0[1], tg[2]), ti = tr + D / vf;
    if (u < tr) return { on: true, a: -Math.PI / 2 - w * u, tr, ti, vf };
    if (u < ti) { const q = (u - tr) / (ti - tr); return { on: false, p: p0.map((a, i) => lerp(a, tg[i], q)), spin: (u - tr) * 40, tr, ti, vf }; }
    const s = u - ti, y = Math.max(-0.55, tg[1] - 9 * s - 4.9 * s * s); return { on: false, p: [tg[0] - Math.min(v, 6 + 60 * s) * s, y, tg[2] - 2.2 * s], spin: (ti - tr) * 40 + Math.min(s, 1) * 9, tr, ti, vf, done: true };
  }
  // Gegenstände: cut = wie leicht sie einen Reifen aufschneiden (0 … 1), see = wie gut man sie sieht, Gewicht in kg
  const OBJ = {
    strip: { n: 'Titanium strip', mat: 'titanium', kg: 0.09, cut: 1, see: 0.42, mag: 0, swp: 1, mt: 0, rad: 1, d: '43 cm long, 1.4 mm thick' },
    bolt: { n: 'Steel bolt', mat: 'steel', kg: 0.12, cut: 0.52, see: 0.45, mag: 1, swp: 1, mt: 1, rad: 1, d: '8 cm long' },
    wrench: { n: 'Spanner', mat: 'steel', kg: 0.35, cut: 0.42, see: 0.7, mag: 1, swp: 1, mt: 0, rad: 1, d: 'forgotten tool, 20 cm' },
    stone: { n: 'Piece of asphalt', mat: 'asphalt', kg: 0.2, cut: 0.36, see: 0.4, mag: 0, swp: 1, mt: 1, rad: 1, d: 'from a pavement crack' },
    cap: { n: 'Fuel cap', mat: 'aluminium', kg: 0.3, cut: 0.32, see: 0.75, mag: 0, swp: 1, mt: 0, rad: 1, d: '10 cm wide' },
    wire: { n: 'Stainless wire', mat: 'stainless steel', kg: 0.02, cut: 0.38, see: 0.3, mag: 0, swp: 1, mt: 1, rad: 1, d: 'safety wire' },
    rubber: { n: 'Tyre piece', mat: 'rubber', kg: 1.2, cut: 0.05, see: 0.55, mag: 0, swp: 0, mt: 0, rad: 1, d: '40 cm, black' },
    plastic: { n: 'Plastic sheet', mat: 'plastic', kg: 0.02, cut: 0, see: 0.85, mag: 0, swp: 1, mt: 0, rad: 0, d: 'light, blows about' },
  };
  const KINDS = Object.keys(OBJ);
  // Reifen über Gegenstand. ty: old (wie im Jahr 2000), new (ab 2001). Lehrwerte
  function strike(o, kt, ty) {
    const q = OBJ[o].cut * (0.55 + 0.45 * kt / 175), sev = q > 0.85 ? 'burst' : q > 0.3 ? 'cut' : q > 0.12 ? 'mark' : 'none', kg = sev !== 'burst' ? 0 : ty === 'new' ? 0.8 : 4.5, v = kt * KT * 1.05, vf = v * 1.49;
    return { q, sev, kg, v, vf, E: kg * vf * vf / 2000, car: Math.sqrt(2 * kg * vf * vf / 2 / 1500) * 3.6 };   // car: ein Auto von 1500 kg mit gleicher Energie, km/h
  }

  /* ---------- Triebwerk: Reichweite des Sogs am Boden (Lehrwerte) ---------- */
  const PWR = { idle: { n: 'Idle', r: 1.6, w: 0.3 }, taxi: { n: 'Breakaway', r: 3.6, w: 0.6 }, toga: { n: 'Take-off', r: 6.5, w: 1 } };
  const lift = { bolt: 0.75, stone: 0.7, wire: 1, plastic: 1.5, wrench: 0.45, rubber: 0.4, strip: 0.9, cap: 0.6 };
  const EDM = { bolt: ['bad', 'Nicked fan blades and compressor', 'The bolt hits blade after blade. The engine may keep running, but the nicks can grow into cracks.'], stone: ['bad', 'Dents in fan and compressor', 'The stone breaks up and hits several stages.'], wire: ['warn', 'Small nicks', 'Hard to see afterwards. Only a borescope shows them.'], plastic: ['warn', 'Blocked airflow, the engine may surge', 'A light sheet covers part of the fan. It can also melt inside.'], wrench: ['bad', 'Broken blades', 'A heavy steel tool can break blades off.'], rubber: ['bad', 'Bent blades', 'A heavy piece bends the blades.'], strip: ['bad', 'Cut blades', 'Thin and hard, it cuts the leading edges.'], cap: ['bad', 'Dents and tears', 'The cap tears into pieces and goes on through the engine.'] };
  const suck = (o, p, d) => d <= PWR[p].r * lift[o];

  /* ---------- Suche: 12 Gegenstände, dazu einer, der erst während der Suche herunterfällt ---------- */
  const lcg = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  function field(seed) { const r = lcg(1000 + seed * 7919); for (let i = 0; i < 5; i++) r(); const L = []; for (let i = 0; i < 12; i++) L.push({ k: KINDS[i % 8], x: 180 + (i + 0.15 + 0.7 * r()) * (LEN - 360) / 12, z: (r() * 2 - 1) * 19, a: r() * 6.28, luck: 0.06 + 0.88 * r(), t0: 0 }); L.push({ k: 'strip', x: 520, z: 5, a: 0.4, luck: 0.3, t0: 75, late: true }); return L; }
  const METH = { car: 'Inspection car', mob: 'Car with radar', radar: 'Fixed radar', cam: 'Cameras' };
  const carV = (m, kmh) => (m === 'mob' ? Math.min(50, kmh) : kmh) / 3.6, lane = (p, i) => p === 2 ? (i ? 10 : -10) : 0;
  const pSee = (o, dz, kmh, dark) => clamp(Math.pow(OBJ[o].see, 0.15 + kmh / 110) * Math.exp(-((dz / 22) ** 2)) * (dark ? 0.72 : 1) * 1.1, 0, 0.98);
  const RAD = [700, 2100, 3500], CAM = [300, 900, 1500, 2100, 2700, 3300, 3900], SCAN = 60;
  // f: { m, kmh, pass, dark, seed }. Ergebnis: je Gegenstand die Zeit, zu der er gefunden wird (oder null), Dauer, Zeit mit gesperrter Piste
  function find(f) {
    const L = field(f.seed || 1), fix = f.m === 'radar' || f.m === 'cam', v = carV(f.m, f.kmh), pass = f.m === 'mob' ? 1 : f.pass, one = LEN / v, T = fix ? 240 : pass * one + (pass - 1) * 12;
    for (const o of L) { o.at = null;
      if (fix) { const S = f.m === 'radar' ? RAD : CAM, R = f.m === 'radar' ? 1000 : 300, s = S.find(x => Math.abs(x - o.x) <= R + 1); if (s !== undefined && !(f.m === 'radar' ? !OBJ[o.k].rad && o.luck > 0.35 : f.dark ? o.luck > 0.8 : o.luck > 0.93)) { const ph = f.m === 'radar' ? (Math.atan2(o.z + 60, o.x - s) / Math.PI) : (o.x - s + 300) / 600; let t = clamp(ph, 0, 1) * SCAN; while (t < o.t0) t += SCAN; o.at = t; } }
      else for (let i = 0; i < pass && o.at === null; i++) { const t = i * (one + 12) + (i ? LEN - o.x : o.x) / v; if (t < o.t0) continue; o.miss = (o.miss === undefined ? 1 : o.miss) * (1 - pSee(o.k, Math.abs(o.z - lane(pass, i)), f.kmh, f.dark)); const hit = f.m === 'mob' ? OBJ[o.k].rad || o.luck < 0.35 : o.luck < 1 - o.miss;   /* zweite Fahrt: neue Gelegenheit */ if (hit) o.at = t; } }
    const n = L.filter(o => o.at !== null).length; return { L, T, n, N: L.length, closed: fix ? 0 : T, late: L[12].at, v, pass, one };
  }
  function carAt(R, t) { const i = R.pass === 2 && t > R.one + 12 ? 1 : 0, u = t - i * (R.one + 12), x = clamp(u * R.v, 0, LEN); if (R.pass === 2 && !i && u > R.one) { const q = clamp((u - R.one) / 12, 0, 1); return { x: LEN + Math.sin(q * Math.PI) * 10 - 0, z: lerp(-10, 10, sm(q, 0, 1)), a: q * Math.PI }; } return { x: i ? LEN - x : x, z: lane(R.pass, i), a: i ? Math.PI : 0 }; }

  /* ---------- Wegräumen ---------- */
  const TOOL = { mag: { n: 'Magnetic bar', k: 'mag' }, swp: { n: 'Vacuum sweeper', k: 'swp' }, mt: { n: 'Friction mat', k: 'mt' }, hand: { n: 'By hand', k: null } };
  const takes = (tool, o) => tool === 'hand' ? true : !!OBJ[o][TOOL[tool].k];
  const clean = tool => { const L = KINDS.map(k => [k, takes(tool, k)]); return { L, n: L.filter(q => q[1]).length }; };

  /* ---------- Übung ---------- */
  const CASE = [
    { id: 'roll', who: 'You are the pilot', t: 'Metal ahead at 60 kt', s: 'You roll for take-off. At 60 kt you see a strip of metal on the centre line, 400 m ahead.', a: ['Stop and tell the tower', 'Steer around it and go on', 'Go on, it is small'], c: 0, w: 'At low speed a rejected take-off costs little. Tell the tower where the piece lies, so nobody else rolls over it.', no: ['', 'You cannot see how much more is lying there, and the next aircraft does not know about it.', 'A strip of 43 cm was enough to cut a tyre at 175 kt.'], scene: 'pilot', o: 'strip' },
    { id: 'final', who: 'You are the pilot', t: 'Debris reported on final', s: 'You are at 800 ft. The crew ahead reports that they ran over something on the runway.', a: ['Land, but brake gently', 'Go around', 'Land beyond the touchdown zone'], c: 1, w: 'Nobody knows yet what is lying there or where. The runway needs an inspection first.', no: ['Your tyres touch down at the highest speed of all. That is the worst moment for debris.', '', 'The piece may lie anywhere, and a long landing brings a new risk.'], scene: 'final', o: 'rubber' },
    { id: 'bang', who: 'You are the pilot', t: 'A bang after V1', s: 'You are above V1. There is a bang and the aircraft shakes. Both engines run normally.', a: ['Stop at once', 'Continue the take-off', 'Pull up now, below VR'], c: 1, w: 'After V1 the runway left may be too short to stop, even more so with a damaged tyre. Fly, then sort it out, and tell the tower that debris may lie on the runway.', no: ['With a burst tyre the brakes hold less. The aircraft may leave the runway at high speed.', '', 'Below VR the aircraft may not fly or climb safely.'], scene: 'pilot', o: 'rubber' },
    { id: 'tower', who: 'You are the controller', t: 'A crew felt a bump', s: 'A departing crew reports a bump during the roll. The next aircraft is lined up.', a: ['Clear it and ask it to look out', 'Wait for the next planned inspection', 'Hold it and have the runway inspected'], c: 2, w: 'A report like this calls for an inspection right away, before the next aircraft uses the runway.', no: ['At 150 kt nobody sees a dark piece in time.', 'That may be hours away. The next aircraft rolls in one minute.', ''], scene: 'tower', o: 'rubber' },
    { id: 'part', who: 'You inspect the runway', t: 'You find a metal strip', s: 'You pick up a strip with rivet holes. It looks like an aircraft part.', a: ['Put it into the bin on the apron', 'Report time and place, keep it, find the owner', 'Drive on, it is off the runway now'], c: 1, w: 'An aircraft is flying without this part, and it may lose more. Aircraft operators have to be told about parts that are found.', no: ['Then nobody learns which aircraft lost it, or why.', '', 'The runway is safe again, but the aircraft that lost it is not.'], scene: 'found', o: 'strip' },
    { id: 'drill', who: 'You plan the inspections', t: 'A fire drill blocks the runway', s: 'The afternoon inspection is due, but a drill of the fire service gets in the way.', a: ['Skip it, the morning one was clean', 'Put it off with no new time', 'Do it right after the drill, before other work'], c: 2, w: 'A planned inspection that slips needs a new time and a name. Otherwise it is forgotten.', no: ['The morning says nothing about the hours of traffic since then.', 'In Paris in 2000 the afternoon inspection was put off and had not been done when the Concorde took off.', ''], scene: 'car', o: 'bolt' },
    { id: 'walk', who: 'You are the pilot', t: 'A fuel cap is missing', s: 'On the walk-around you see that a fuel cap is missing. The aircraft landed 40 minutes ago.', a: ['Tell maintenance and the airport at once', 'Write it into the technical log only', 'Tape the hole and go'], c: 0, w: 'The cap may lie on this runway, or on the one you came from. Both airports have to know.', no: ['', 'The log helps the aircraft. It does not help the next one on the runway.', 'The aircraft is not airworthy like this, and the cap is still lying somewhere.'], scene: 'apron', o: 'cap' },
    { id: 'works', who: 'You run the airfield', t: 'Gravel from a works lorry', s: 'A lorry from the building site has crossed the taxiway with gravel in its tyres.', a: ['Close the crossing, sweep it, clean the wheels', 'Ask the drivers to be careful', 'Wait until a pilot complains'], c: 0, w: 'Clean up first, then remove the source: wheel cleaning before the taxiway and a check after each crossing.', no: ['', 'Good will does not clean a tyre. The next lorry brings the next stones.', 'The engine that draws in the stones cannot complain in time.'], scene: 'apron', o: 'stone' },
  ];
  function pick(rnd, last) { let k; do { k = CASE[Math.floor(rnd() * CASE.length)].id; } while (k === last); return k; }
  return { KT, LEN, HIT, LOF, T_END, run, pos, EV, xOf, MAP, RR, frag, OBJ, KINDS, strike, PWR, EDM, suck, lift, field, find, carAt, METH, RAD, CAM, SCAN, pSee, TOOL, takes, clean, CASE, pick };
})();
// Was Landschaft und Flughafen aus startschub/ von der Startrechnung brauchen: die Piste
const RT = { RWY: { len: FOD.LEN, w: 45, clear: 60, elev: 400, B: 700, C: 1150 }, OBX: 7600 };
if (typeof module !== 'undefined') module.exports = FOD;
