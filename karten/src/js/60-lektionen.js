// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Projektion, Zeit, Strecke und Ansicht ein.
// Inhalt nach EASA-Lernzielen 061.01 (Grosskreis, Loxodrome, Konvergenz und Konversionswinkel) und 061.03 Charts
// (allgemeine Eigenschaften, direkte Mercatorkarte, Lambert konform konisch, polarstereografische Karte).
const LESSONS = [
  { g: 'From the globe to the chart' },
  { t: 'Why every chart distorts', s: 'Cylinder, cone and plane',
    set: { proj: 'merc', surf: true, t: 0, play: true, view: 'all', gc: false, rl: false, fly: 'off', mer: false, tissot: false, rays: true, probeOn: false },
    b: `<p>A sphere cannot be flattened without stretching or tearing, so every chart distorts something. A chart is made by projecting the graticule (meridians and parallels) onto a surface that <b>can</b> be flattened: a <b>cylinder</b>, a <b>cone</b> or a <b>plane</b>.</p>
<ul><li><b>Tangent</b>: the surface touches the globe along one line or at one point. <b>Secant</b>: it cuts the globe along two lines.</li><li>Where the surface touches or cuts the globe, the scale is correct.</li><li>The ideal chart would be conformal and equal area, with a constant scale, and would show great circles and rhumb lines as straight lines. No chart can have all of these.</li><li>Pilots need above all <b>conformality</b> (orthomorphism): angles and small shapes are correct, so tracks can be measured with a protractor.</li></ul>`,
    acts: [['proj:merc', 'Cylinder'], ['proj:lamb', 'Cone'], ['proj:polar', 'Plane'], ['t:5.5', 'Unroll']],
    x: 'Conformal (orthomorphic): the scale at any point is the same in all directions, and meridians and parallels cross at 90°. All three ATPL charts (Mercator, Lambert, polar stereographic) are conformal.',
    q: { q: 'Which two properties make a chart conformal (orthomorphic)?', a: ['The scale at a point is the same in all directions, and meridians and parallels cross at right angles', 'The scale is constant over the whole chart, and great circles are straight lines', 'Areas are correct, and rhumb lines are straight lines', 'Meridians are parallel, and parallels are equally spaced'], c: 0, why: 'Conformality is a local property: around each point the scale is equal in every direction, so the graticule crosses at right angles and small shapes keep their form.' } },
  { t: 'Great circle and rhumb line', s: 'Shortest way or constant track',
    set: { surf: false, route: 'jfk', gc: true, rl: true, fly: 'gc', mer: false, tissot: false, probeOn: false, view: 'globe' },
    b: `<p>A <b>great circle</b> is any circle on the Earth whose centre is the centre of the Earth: the equator, every meridian, and the route the A321neo is flying now. Its shorter arc is the <b>shortest way</b> between two points.</p>
<ul><li>A great circle crosses each meridian at a different angle: the true track changes all the way, Zürich–New York from about 296° to 233°.</li><li>A <b>rhumb line</b> (loxodrome) crosses all meridians at the same angle: one constant track, here 263°. It is longer and would spiral towards the pole.</li><li>On the northern hemisphere the great circle lies on the <b>pole side</b> of the rhumb line.</li><li>Along the equator and along a meridian, great circle and rhumb line are the same line.</li></ul>`,
    acts: [['fly:gc', 'Fly the great circle'], ['fly:rl', 'Fly the rhumb line'], ['route:jfk', 'New York'], ['route:nrt', 'Tokyo']],
    x: 'Great circle: shortest, track changes (except along the equator and the meridians). Rhumb line: constant track, longer, on the equator side of the great circle.',
    q: { q: 'An aircraft flies the great circle from Zürich to New York. What happens to its true track?', a: ['It decreases steadily, from about 296° to 233°', 'It stays at 263°', 'It increases steadily', 'It stays constant; only the magnetic track changes'], c: 0, why: 'A great circle crosses each meridian at a different angle. Flying west across the North Atlantic the track turns from northwest towards southwest.' } },
  { t: 'Convergency and conversion angle', s: 'Why the great circle track changes',
    set: { surf: false, route: 'jfk', gc: true, rl: true, fly: 'gc', mer: true, tissot: false, probeOn: false, view: 'pole' },
    b: `<p>Meridians are not parallel: they meet at the poles. The angle between two meridians is the <b>convergency</b>. Look at the two green meridians from above the pole.</p>
<ul><li><b>Earth convergency = Δλ × sin (mean latitude)</b>. Zero at the equator, equal to Δλ at the pole.</li><li>Zürich–New York: Δλ 82.3°, mean latitude 44.1°: convergency 57°. The great circle track changes by about this angle.</li><li>The <b>conversion angle</b> is half the convergency. It is the angle between the great circle and the rhumb line at each end: great circle track = rhumb line track ± conversion angle.</li><li>The rule is exact for short distances and an approximation on long routes.</li></ul>`,
    acts: [['mer:1', 'Show the meridians'], ['route:lis', 'Lisbon (short)'], ['route:anc', 'Anchorage (far north)'], ['tab:route', 'See the numbers']],
    x: 'Convergency = Δλ × sin φm. Conversion angle = ½ × convergency. Northern hemisphere: the great circle lies on the pole side of the rhumb line.',
    q: { q: 'Two positions are 40° of longitude apart, mean latitude 30°N. What is the conversion angle?', a: ['10°', '20°', '40°', '17.3°'], c: 0, why: 'Convergency = 40° × sin 30° = 20°. The conversion angle is half of that: 10°.' } },

  { g: 'Mercator' },
  { t: 'The Mercator cylinder', s: 'Wrapped round the equator, then unrolled',
    set: { proj: 'merc', surf: true, t: 0, play: true, view: 'all', gc: false, rl: false, fly: 'off', mer: false, tissot: false, rays: true, probeOn: false },
    b: `<p>A cylinder touches the globe along the <b>equator</b>. Watch the chart form on it, then the cylinder unrolls into the flat <b>Mercator chart</b>.</p>
<ul><li>Meridians: parallel straight lines, equally spaced.</li><li>Parallels: straight lines at right angles to the meridians. Their spacing grows towards the poles exactly as fast as the east–west stretch: that keeps the chart conformal.</li><li>Mercator is <b>not a perspective</b>: no single point of light gives this chart. The projection lines start at a different point of the axis for each latitude; the spacing is calculated.</li><li>The poles cannot be shown: they would lie infinitely far away.</li></ul>`,
    acts: [['t:0.5', 'Light on'], ['t:5.5', 'Unroll'], ['t:9.5', 'Onto the table'], ['view:chart', 'Look at the chart']],
    x: 'Direct Mercator: cylinder tangent at the equator; meridians parallel and equally spaced; parallel spacing grows with sec φ; conformal; calculated, not perspective; poles cannot be shown.',
    q: { q: 'How do the meridians appear on a direct Mercator chart?', a: ['As parallel straight lines, equally spaced', 'As straight lines meeting at the pole', 'As straight lines meeting beyond the pole', 'As curves concave to the central meridian'], c: 0, why: 'The cylinder is wrapped round the equator. Each meridian becomes a straight line along the cylinder, all equally spaced.' } },
  { t: 'Scale on the Mercator chart', s: 'Everything grows with sec latitude',
    set: { proj: 'merc', surf: true, t: 12, play: false, view: 'chart', gc: false, rl: false, fly: 'off', mer: false, tissot: true, probeOn: true, probe: 60 },
    b: `<p>The orange circles are all the same size on the globe. On the Mercator chart they grow towards the poles but stay circles: the chart is conformal.</p>
<ul><li>Scale factor = <b>sec latitude</b> (1 ÷ cos φ): × 1.15 at 30°, × 1.41 at 45°, <b>× 2 at 60°</b>, × 5.8 at 80°.</li><li>Areas grow with sec² φ: Greenland looks as large as Africa, which is about 14 times larger.</li><li>The scale is correct only at the equator (or at the latitude printed on the chart).</li><li>Measure distances on the latitude scale at the side of the chart, at the <b>mean latitude</b> of the leg: 1′ of latitude = 1 NM.</li></ul>`,
    acts: [['probe:0', 'Equator'], ['probe:30', '30°'], ['probe:60', '60°'], ['tab:scale', 'See the curve']],
    x: 'Mercator scale ∝ sec φ. Example: 1:1,000,000 at the equator → 1:500,000 at 60°N (drawn twice as large). Measure distance on the latitude scale at the mid-latitude of the leg.',
    q: { q: 'A Mercator chart has a scale of 1:1,000,000 at the equator. What is the scale at 60°N?', a: ['1:500,000', '1:2,000,000', '1:1,000,000', '1:866,000'], c: 0, why: 'The scale factor is sec 60° = 2: everything is drawn twice as large. 1:1,000,000 ÷ 2 = 1:500,000.' } },
  { t: 'Lines on the Mercator chart', s: 'Rhumb line straight, great circle curved',
    set: { proj: 'merc', surf: true, t: 12, play: false, view: 'chart', route: 'jfk', gc: true, rl: true, fly: 'gc', mer: true, tissot: false, probeOn: false },
    b: `<p>On the flat chart, compare the two routes from Zürich to New York.</p>
<ul><li>The <b>rhumb line is a straight line</b>: the meridians are parallel, so a straight line crosses them all at the same angle. That is why Mercator charts were made for sailors.</li><li>The <b>great circle is a curve convex to the nearer pole</b> (concave to the equator). Only the equator and the meridians are straight.</li><li>Chart convergence is 0°, earth convergency is not. A straight line on this chart is therefore not the shortest way, and the difference grows with latitude.</li></ul>`,
    acts: [['route:jfk', 'New York'], ['route:nrt', 'Tokyo'], ['route:anc', 'Anchorage'], ['fly:rl', 'Fly the rhumb line']],
    x: 'Mercator: rhumb line = straight line; great circle = curve convex to the nearer pole; chart convergence 0°.',
    q: { q: 'How does a great circle (other than the equator or a meridian) appear on a Mercator chart?', a: ['As a curve convex to the nearer pole', 'As a straight line', 'As a curve concave to the nearer pole', 'As a curve convex to the equator'], c: 0, why: 'The great circle runs on the pole side of the rhumb line. On the chart it bulges towards the nearer pole: convex to that pole.' } },

  { g: 'Lambert conformal conic' },
  { t: 'The Lambert cone', s: 'Two standard parallels',
    set: { proj: 'lamb', s1: 30, s2: 60, surf: true, t: 0, play: true, view: 'all', gc: false, rl: false, fly: 'off', mer: false, tissot: false, rays: true, probeOn: false },
    b: `<p>A cone is laid over the globe so that it <b>cuts</b> it along two parallels, the <b>standard parallels</b> (magenta). Watch the chart form, then the cone unrolls into a sector of a circle.</p>
<ul><li>Meridians: straight lines meeting at the <b>apex</b> of the cone, beyond the pole.</li><li>Parallels: arcs of concentric circles around the apex.</li><li><b>Constant of the cone n = sin φ<sub>0</sub></b>; φ<sub>0</sub> is the <b>parallel of origin</b>, roughly halfway between the standard parallels (with 30° and 60°: 45.7°N, n = 0.716). The unrolled cone fills n × 360° of a circle.</li><li>Conformal. Like Mercator it is calculated, not a perspective.</li></ul>`,
    acts: [['t:0.5', 'Light on'], ['t:5.5', 'Unroll'], ['std:30-60', '30° and 60°'], ['std:37-65', '37° and 65°']],
    x: 'Lambert conformal conic: secant cone, two standard parallels, n = sin (parallel of origin). Meridians straight lines converging at the apex; parallels concentric arcs.',
    q: { q: 'The constant of the cone of a Lambert chart is 0.766. What is the parallel of origin?', a: ['50°', '40°', '37°', '76.6°'], c: 0, why: 'n = sin φ0, so φ0 = arcsin 0.766 = 50°.' } },
  { t: 'Scale on the Lambert chart', s: 'Nearly constant between the standard parallels',
    set: { proj: 'lamb', s1: 30, s2: 60, surf: true, t: 12, play: false, view: 'chart', gc: false, rl: false, fly: 'off', mer: false, tissot: true, probeOn: true, probe: 45 },
    b: `<p>The violet circle shows the scale factor at its latitude; move it with the buttons or in the Scale tab.</p>
<ul><li>On the standard parallels the scale is correct.</li><li><b>Between</b> them the chart is slightly <b>too small</b> (contracted): here × 0.97 at the parallel of origin.</li><li><b>Outside</b> them it is <b>too large</b> (expanded), and grows quickly.</li><li><b>One-sixth rule</b>: for a chart from latitude A to B, put the standard parallels one sixth of the band inside each edge. For 40°–70°N that is 45° and 65°N; the scale then stays within about 2 % over the whole chart: practically a <b>constant scale</b>.</li></ul>`,
    acts: [['probe:45', 'Between: 45°'], ['probe:30', 'On: 30°'], ['probe:75', 'Outside: 75°'], ['std:45-65', 'Band 40–70°: 45° and 65°']],
    x: 'Lambert: scale correct on the standard parallels, contracted between, expanded outside. One-sixth rule: chart 40°N–70°N → standard parallels 45°N and 65°N.',
    q: { q: 'Where is the scale of a Lambert conformal conic chart smallest?', a: ['Between the standard parallels, near the parallel of origin', 'On the standard parallels', 'Outside the standard parallels', 'At the apex of the cone'], c: 0, why: 'Between the standard parallels the cone lies inside the globe, so the chart is slightly contracted. The minimum is near the parallel of origin.' } },
  { t: 'Lines on the Lambert chart', s: 'Great circle nearly straight',
    set: { proj: 'lamb', s1: 37, s2: 65, surf: true, t: 12, play: false, view: 'chart', route: 'jfk', gc: true, rl: true, fly: 'gc', mer: true, tissot: false, probeOn: false },
    b: `<p>Zürich–New York on a Lambert chart with standard parallels 37° and 65°N (n = 0.785).</p>
<ul><li>A <b>straight line is very nearly a great circle</b>. Strictly, the great circle is a curve slightly concave to the parallel of origin; for flight planning it is treated as straight.</li><li>The <b>rhumb line</b> is a curve <b>concave to the pole</b>.</li><li><b>Chart convergence = n × Δλ</b>, the same everywhere on the chart. It equals the earth convergency only at the parallel of origin.</li><li>A straight line crosses each meridian at a different angle, just like the great circle: measure its track at the meridian near mid-route.</li></ul>`,
    acts: [['route:jfk', 'New York'], ['route:nrt', 'Tokyo'], ['mer:1', 'Meridians at both ends'], ['tab:route', 'See the numbers']],
    x: 'Lambert: chart convergence = Δλ × sin φ0 (constant over the chart); great circle ≈ straight line (concave to the parallel of origin); rhumb line concave to the pole.',
    q: { q: 'On a Lambert chart n = 0.75. Two meridians are 20° apart. What is the chart convergence?', a: ['15°', '20°', '26.7°', '7.5°'], c: 0, why: 'Chart convergence = n × Δλ = 0.75 × 20° = 15°.' } },

  { g: 'Polar stereographic' },
  { t: 'Lit from the opposite pole', s: 'A true perspective',
    set: { proj: 'polar', surf: true, t: 0, play: true, view: 'side', gc: false, rl: false, fly: 'off', mer: false, tissot: false, rays: true, probeOn: false },
    b: `<p>A plane touches the globe at the <b>North Pole</b>. The light sits at the <b>South Pole</b>: every projection line starts there. This one is a true <b>perspective</b> projection.</p>
<ul><li>Meridians: straight lines radiating from the pole.</li><li>Parallels: concentric circles round the pole; their spacing grows away from the pole.</li><li>Conformal: the stereographic projection keeps angles.</li><li>Used in the polar regions, typically from about 70° to the pole.</li></ul>`,
    acts: [['t:0.5', 'Light on'], ['view:side', 'From the side'], ['view:pole', 'Over the pole'], ['t:11.5', 'The flat chart']],
    x: 'Polar stereographic: plane tangent at the pole, perspective from the opposite pole, meridians straight lines from the pole, parallels concentric circles, conformal.',
    q: { q: 'Where is the point of projection for a polar stereographic chart of the north polar region?', a: ['At the South Pole', 'At the centre of the Earth', 'At infinity', 'At the North Pole'], c: 0, why: 'Stereographic means projected from the point opposite the point of tangency. For a plane touching the North Pole that is the South Pole.' } },
  { t: 'Scale and lines on the polar chart', s: 'Correct at the pole',
    set: { proj: 'polar', surf: true, t: 12, play: false, view: 'chart', route: 'anc', gc: true, rl: true, fly: 'gc', mer: true, tissot: true, probeOn: false },
    b: `<p>Zürich–Anchorage across the Arctic.</p>
<ul><li>Scale: correct at the pole, then growing: <b>× 2 ÷ (1 + sin φ)</b>. × 1.008 at 80°, × 1.03 at 70°, <b>× 1.07 at 60°</b>, × 2 at the equator.</li><li>A <b>straight line is very nearly a great circle</b>, exactly if it passes through the pole.</li><li>The <b>rhumb line</b> is a curve <b>concave to the pole</b>, spiralling towards it.</li><li><b>Chart convergence = Δλ</b> (n = 1): the meridians meet at the pole at their full angle. It equals the earth convergency only at the pole.</li></ul>`,
    acts: [['route:anc', 'Anchorage'], ['route:nrt', 'Tokyo'], ['fly:rl', 'Fly the rhumb line'], ['tab:scale', 'Scale curve']],
    x: 'Polar stereographic: scale correct at the pole, × 1.07 at 60°N; chart convergence = Δλ; great circle ≈ straight line; rhumb line concave to the pole.',
    q: { q: 'On a polar stereographic chart two meridians are 30° apart. What is the chart convergence?', a: ['30°', '15°', '26°', '0°'], c: 0, why: 'On a polar stereographic chart n = 1. The meridians meet at the pole at their full difference of longitude: 30°.' } },

  { g: 'Choosing a chart' },
  { t: 'Which chart for which job', s: 'Mercator, Lambert or polar',
    set: { proj: 'lamb', s1: 37, s2: 65, surf: true, t: 12, play: false, view: 'all', route: 'nrt', gc: true, rl: true, fly: 'gc', mer: false, tissot: true, probeOn: false },
    b: `<p>Same route, same scale circles: switch between the three charts.</p>
<ul><li><b>Mercator</b>: near the equator and for plotting rhumb lines. Poor in high latitudes; no poles.</li><li><b>Lambert</b>: middle latitudes. Nearly constant scale and nearly straight great circles: most en-route and radio navigation charts, and the ICAO World Aeronautical Chart 1:1,000,000 up to 80°.</li><li><b>Polar stereographic</b>: polar regions, also beyond 80° on the World Aeronautical Chart.</li><li>All three are conformal. None of them is equal area.</li></ul>`,
    acts: [['proj:merc', 'Mercator'], ['proj:lamb', 'Lambert'], ['proj:polar', 'Polar'], ['tab:chart', 'Compare the properties']],
    x: 'Equatorial: Mercator. Middle latitudes: Lambert (ICAO 1:1,000,000 up to 80°). Polar: polar stereographic. All three conformal; none equal area.',
    q: { q: 'Which projection suits an en-route chart covering 40°N to 70°N best?', a: ['Lambert conformal conic with standard parallels 45°N and 65°N', 'Direct Mercator', 'Polar stereographic', 'Lambert conformal conic with standard parallels 40°N and 70°N'], c: 0, why: 'Middle latitudes: Lambert. The one-sixth rule puts the standard parallels 5° inside each edge of a 30° band: 45°N and 65°N.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let curLes = -1, LES = null;
function buildLessons() {
  LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'karten', open: setupLesson, act, isActive });
}
// stellt das Modell für Lektion k ein (die Anzeige macht Rahmen.lessons)
function setupLesson(k) {
  curLes = k; if (k < 0) return;
  const s = lessonItems[k].set || {};
  for (const key of ['surf', 'gc', 'rl', 'fly', 'mer', 'tissot', 'rays', 'probeOn', 'probe']) if (s[key] !== undefined) S[key] = s[key];
  if (s.s1 !== undefined) { S.s1 = s.s1; S.s2 = s.s2; }
  if (s.route && s.route !== S.route) setRoute(s.route);
  setProj(s.proj || S.proj);
  if (s.t !== undefined) setTime(s.t);
  if (s.play !== undefined) S.play = s.play;
  FLY.u = 0;
  syncUi();
  go(s.view === 'globe' ? 'globe' : (s.view || 'all'));
}
function isActive(c) {
  const [k, v] = c.split(':');
  if (k === 'proj') return S.proj === v;
  if (k === 'route') return S.route === v;
  if (k === 'fly') return S.fly === v;
  if (k === 'probe') return S.probeOn && S.probe === +v;
  if (k === 'std') { const [a, b] = v.split('-').map(Number); return S.proj === 'lamb' && S.s1 === a && S.s2 === b; }
  if (k === 'mer' || k === 'tissot') return S[k] === (v === '1');
  if (k === 'view') return S.view === v;
  return false;
}
// Knöpfe in den Lektionen: «proj:…», «route:…», «fly:…», «probe:Breite», «std:a-b», «mer:1», «tissot:1», «view:…», «tab:…», «t:Sekunden»
function act(c) {
  const [k, v] = c.split(':');
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); return; }
  if (k === 't') { S.surf = true; setTime(+v); S.play = +v < TL.end; syncUi(); if (+v >= TL.move) go(S.view === 'chart' ? 'chart' : S.view); return; }
  if (k === 'proj') { S.surf = true; setProj(v); if (S.t >= TL.end - 0.01 && S.view !== 'chart') { S.t = 0; S.play = true; } go(S.view === 'globe' ? 'all' : S.view); }
  else if (k === 'route') setRoute(v);
  else if (k === 'fly') { S.fly = v; FLY.u = 0; }
  else if (k === 'probe') { S.probe = +v; S.probeOn = true; }
  else if (k === 'std') { const [a, b] = v.split('-').map(Number); S.s1 = a; S.s2 = b; setProj('lamb'); }
  else if (k === 'mer' || k === 'tissot') S[k] = v === '1';
  syncUi(); changed();
  if (LES) LES.refresh();
}
