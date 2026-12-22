// Lektionen: Watch · Try it · Exam tip · Question. «set» überschreibt BASE und stellt Flug, Ort, Karte, Linien und Ansicht ein.
// Zahlen des Modells aus 05-rechnen.js (geprüft in pruefen.js). Kurse: TT rechtweisend, GT Gitter, MT missweisend.
const BASE = { mode: 'flight', route: 'AY73', view: 'pole', at: 0, play: false, chart: 0, lon0: 0, grid: false, map: 'none', season: 'summer', norths: 'tgm', ring: 'g', vec: false, ref: 'grid', nut: 66, nutOn: true, real: 0, fix: 0, line: '' };
const LESSONS = [
  { g: 'Why the compass gives up' },
  { t: 'The force that turns the compass', s: 'Strong at home, almost gone at the pole', labels: ['A350-900'],
    set: { view: 'chase', at: 0.4, norths: 't', ring: 't', vec: true, map: 'zones' },
    b: `<p>The Earth's magnetic field points <b>into the ground</b> in the north. Only its <b>horizontal part</b> (H) turns a compass. The rest pulls the needle down.</p>
<p>Over Helsinki the field dips 74° and H is about <b>14.7 µT</b>. At the North Pole it dips 88° and only <b>1.8 µT</b> are left.</p>
<ul><li>Jump along the flight and watch the orange arrow for the horizontal part shrink.</li><li>Where the field points straight down (dip 90°) lies the <b>magnetic pole</b>.</li></ul>`,
    acts: [['at:0.4', 'Near Helsinki'], ['at:2.3', 'Svalbard'], ['at:3.6', 'Near the North Pole'], ['at:7', 'Bering Sea']],
    x: 'Horizontal component H = total field × cos(dip). Near the magnetic poles H goes to zero and the direct reading compass has no directive force.',
    q: { q: 'Why is a magnetic compass unreliable near the magnetic poles?', a: ['The horizontal component of the Earth’s field becomes too weak', 'The total field becomes too weak', 'The Earth turns too fast there', 'The needle freezes in the cold'], c: 0, why: 'The total field is even stronger near the poles, but it points almost straight down. The horizontal part, which turns the needle, nearly vanishes.' } },
  { t: 'The red and the amber zone', s: 'Where the compass is unusable', labels: ['Magnetic pole', 'North Pole'],
    set: { view: 'pole', at: 2.3, map: 'zones', norths: 'tm', ring: 't', play: true },
    b: `<p>Map makers use two limits. <b>Red</b>: H below <b>2,000 nT</b> (2 µT), the compass is unusable. <b>Amber</b>: H from 2,000 to <b>6,000 nT</b>, use it with caution.</p>
<p>The red zone surrounds the <b>magnetic</b> pole, and in 2027 it just reaches the geographic pole. The amber zone covers a large part of the Canadian Arctic.</p>
<ul><li>Follow the orange needle (MN) on the way over the pole: it gets lazy, then it wanders.</li><li>The magnetic pole moves by some 35 km each year, at present towards Siberia.</li></ul>`,
    acts: [['at:1.5', 'North of Norway'], ['at:3.8', 'In the red zone'], ['route:QF28', 'The south'], ['route:AY73', 'The north']],
    x: 'Compasses are considered unreliable when H is below about 6 µT. This area lies around the magnetic pole, not the geographic pole.',
    q: { q: 'What is the centre of the area in which a magnetic compass is unreliable?', a: ['The magnetic pole', 'The geographic pole', 'The point 0°N 0°E', 'The Arctic Circle'], c: 0, why: 'At the magnetic pole the field is vertical and H is zero. This place is several hundred kilometres away from the geographic pole.' } },
  { t: 'Variation runs wild', s: 'From 10° to 180° within a few hours', labels: ['Magnetic pole', 'North Pole'],
    set: { view: 'pole', at: 3, map: 'var', norths: 'tm', ring: 't' },
    b: `<p>The orange lines join places of equal <b>variation</b> (isogonals). In Europe they lie far apart. In the far north they crowd together and run into <b>two</b> points: the magnetic pole and the geographic pole.</p>
<p>Between these two points variation is near <b>180°</b>: a compass would point south.</p>
<ul><li>Near Svalbard variation is 13°E. Just past the pole it is about 140°W.</li><li>So even a working compass would be of little use: the correction changes faster than you can apply it.</li></ul>`,
    acts: [['at:2.3', 'Svalbard'], ['at:3.8', 'Past the pole'], ['at:5.5', 'North of Alaska'], ['view:chase', 'Behind the aircraft']],
    x: 'Isogonals meet at the geographic pole and at the magnetic pole. Variation can be anything from 0° to 180°.',
    q: { q: 'Where do the isogonals converge in the northern hemisphere?', a: ['At the geographic pole and at the magnetic pole', 'Only at the magnetic pole', 'Only at the geographic pole', 'At the magnetic equator'], c: 0, why: 'Variation is the angle between true and magnetic north. Each of the two directions has its own pole, so the lines run together at both.' } },
  { t: 'True north fails too', s: 'From 000° to 180° in a moment', labels: ['North Pole', 'A350-900'],
    set: { view: 'chase', at: 3.35, norths: 'tg', ring: 't', play: true },
    b: `<p>The A350-900 flies straight on over the North Pole. Its <b>true track</b> is 000° on the way in and <b>180°</b> on the way out. The aircraft has not turned.</p>
<p>It is the reference that turned: at the pole every direction is south, and the green arrow (TN) flips over.</p>
<ul><li>Close to the pole a small change of position gives a large change of true track.</li><li>The magenta arrow (GN) stays where it is. This is the idea of the grid.</li></ul>`,
    acts: [['run:3.35', 'Fly over the pole'], ['at:3.6', 'Before the pole'], ['at:3.75', 'After the pole'], ['view:pole', 'From above']],
    x: 'Near the pole the meridians converge so strongly that the true track of a straight flight changes rapidly.',
    q: { q: 'An aircraft flies along the 015°E meridian over the North Pole and straight on. What are its true tracks before and after the pole?', a: ['000° before, 180° after', '000° before and after', '015° before, 195° after', '180° before, 000° after'], c: 0, why: 'Towards the pole every meridian leads north, away from it every meridian leads south. The aircraft continues along 165°W.' } },

  { g: 'The grid' },
  { t: 'Lay a grid over the pole', s: 'All lines parallel to one meridian', labels: ['North Pole'],
    set: { mode: 'probe', lat: 75, lon: -60, tt: 40, view: 'pole', chart: 1, grid: true, norths: 'tg' },
    b: `<p>Watch the polar cap become flat: this is the <b>polar stereographic chart</b>. On it we draw parallel lines, all in the direction of the <b>Greenwich meridian</b>. Their direction is <b>grid north</b> (GN).</p>
<p>True north changes its direction from place to place. Grid north is the same everywhere on the chart.</p>
<ul><li>Seen from above the North Pole with Greenwich at the bottom, grid north is always up.</li><li>The magenta lines are the grid, the green lines are the meridians.</li></ul>`,
    acts: [['chart:0', 'Globe'], ['chart:1', 'Chart'], ['view:tilt', 'From the side'], ['view:pole', 'From above']],
    x: 'Grid north is parallel to the datum meridian, usually Greenwich. At the datum meridian grid north and true north are the same.',
    q: { q: 'On a polar stereographic chart of the north with a Greenwich grid, where are grid north and true north the same?', a: ['Along the Greenwich meridian', 'Along the 180° meridian', 'Along the 90°W meridian', 'Everywhere on the chart'], c: 0, why: 'The grid is parallel to the Greenwich meridian. On the 180° meridian true north and grid north point in opposite directions.' } },
  { t: 'Convergence: from true to grid', s: 'The longitude is the correction', labels: ['A350-900'],
    set: { mode: 'probe', lat: 75, lon: -60, tt: 40, view: 'pole', chart: 1, grid: true, norths: 'tg' },
    b: `<p>The angle between grid north and true north is the <b>convergence</b>, the blue arc. On a polar stereographic chart it equals the <b>longitude</b> from the datum meridian.</p>
<p>In the north, at 60°W: <b>grid track = true track + 60°</b>. Here TT 040° gives GT <b>100°</b>.</p>
<ul><li>North: <b>add west, subtract east</b> longitude.</li><li>At 60°W true north lies east of grid north: convergence 60°E. At 60°E it is 60°W.</li><li>Open the Grid tab and set your own position.</li></ul>`,
    acts: [['pos:75,-60', '60°W'], ['pos:75,60', '60°E'], ['pos:80,150', '150°E'], ['tab:grid', 'Open the Grid tab']],
    x: 'Northern hemisphere, Greenwich grid: GT = TT + longitude west, GT = TT − longitude east. Memory aid: convergence east, true least; convergence west, true best.',
    q: { q: 'Position 80°N 100°W, true track 130°, Greenwich grid. What is the grid track?', a: ['230°', '030°', '130°', '260°'], c: 0, why: 'North and west longitude: add. 130° + 100° = 230°.' } },
  { t: 'One grid track over the pole', s: '345° from Svalbard to Alaska', labels: ['North Pole', 'A350-900'],
    set: { view: 'pole', at: 2.35, grid: true, norths: 'tg', play: true },
    b: `<p>Finnair has flown from Helsinki to Tokyo over the North Pole since March 2022, because Russian airspace is closed. The model follows such a flight with an A350-900.</p>
<p>From Svalbard along 15°E: TT 000° − 15° = <b>GT 345°</b>. Beyond the pole along 165°W: TT 180° + 165° = <b>GT 345°</b>.</p>
<ul><li>True track jumps by 180°, grid track does not move at all.</li><li>The three dials show it side by side.</li></ul>`,
    acts: [['at:2.4', 'Svalbard'], ['at:3.5', 'Just before the pole'], ['at:3.8', 'Just after'], ['tab:compass', 'See the curves']],
    x: 'A straight track over the pole has one constant grid track.',
    q: { q: 'An aircraft approaches the North Pole along 030°E and leaves it along 150°W. What is its grid track (Greenwich grid)?', a: ['330° all the way', '330° before, 150° after', '000° before, 180° after', '030° all the way'], c: 0, why: 'Before the pole: 000° − 30° = 330°. After it: 180° + 150° = 330°. The track is one straight line.' } },
  { t: 'Straight lines on the chart', s: 'Nearly a great circle, and a good exam question', labels: ['A350-900'],
    set: { mode: 'probe', lat: 75, lon: -60, tt: 30, view: 'pole', chart: 1, grid: true, norths: 'tg', line: '75,-60;75,60' },
    b: `<p>Close to the pole a <b>great circle is almost a straight line</b> on the polar stereographic chart. A straight line has the same grid track from start to end.</p>
<p>Example: from A (75°N 60°W) to B (75°N 60°E). Pole, A and B form a triangle with two equal sides. The angle at the pole is 120°, so 30° remain at A and at B.</p>
<ul><li>White: the straight line. Blue dashes: the great circle.</li><li>At A: TT <b>030°</b>, GT 030° + 60° = 090°.</li><li>In the middle, at 0° longitude: TT 090°, the highest latitude of the line.</li><li>At B: TT <b>150°</b>, GT 150° − 60° = 090°.</li></ul>`,
    acts: [['pos:75,-60,30', 'At A'], ['pos:82.4,0,90', 'In the middle'], ['pos:75,60,150', 'At B'], ['view:tilt', 'From the side']],
    x: 'Same latitude at both ends: true track at the start = 90° − ½ Δlongitude (eastbound, north). The highest latitude is reached where the true track is 090° or 270°.',
    q: { q: 'A straight line on a polar stereographic chart joins 70°N 040°W and 70°N 060°E. What is the true track at the start?', a: ['040°', '050°', '090°', '140°'], c: 0, why: 'Δlongitude is 100°. 90° − 50° = 040°. At the other end it is 140°.' } },
  { t: 'The south: the other way round', s: 'Add east, subtract west', labels: ['787-9', 'South Pole'],
    set: { route: 'QF28', view: 'pole', at: 4.6, grid: true, norths: 'tg', play: true },
    b: `<p>We look at the South Pole from below. Now longitude west turns the other way, so the rule changes: <b>grid track = true track + longitude east</b>, or <b>− longitude west</b>.</p>
<p>A Boeing 787-9 flies from Santiago to Sydney past Antarctica, down to 74°S. Qantas flies this route, and one flight in search of better winds went as far as 74.17°S.</p>
<ul><li>True track turns from 215° through west to 334° between the two marks. Grid track stays between about 118° and 142°.</li></ul>`,
    acts: [['at:4.1', '95°W'], ['at:6.6', 'Farthest south'], ['at:9.1', '168°E'], ['tab:compass', 'See the curves']],
    x: 'Southern hemisphere, Greenwich grid: GT = TT + longitude east, GT = TT − longitude west.',
    q: { q: 'Position 80°S 070°W, true track 200°, Greenwich grid. What is the grid track?', a: ['130°', '270°', '200°', '020°'], c: 0, why: 'South: subtract west longitude. 200° − 70° = 130°.' } },
  { t: 'Another datum meridian', s: 'A grid need not start at Greenwich', labels: ['A350-900'],
    set: { mode: 'probe', lat: 78, lon: -100, tt: 20, view: 'pole', chart: 1, grid: true, norths: 'tg', lon0: -60 },
    b: `<p>A chart of northern Canada may use the <b>60°W</b> meridian for its grid. The magenta lines turn with it.</p>
<p>Now count the longitude <b>from the datum meridian</b>. At 100°W we are 40° west of 60°W: GT = 020° + 40° = <b>060°</b>.</p>
<ul><li>With the Greenwich grid the same track would be 120°.</li><li>On a Lambert chart the convergence is smaller: difference of longitude × constant of the cone. On a polar stereographic chart this constant is 1.</li></ul>`,
    acts: [['lon0:0', 'Greenwich grid'], ['lon0:-60', '60°W grid'], ['lon0:90', '90°E grid'], ['tab:grid', 'Open the Grid tab']],
    x: 'Convergence = (longitude − datum longitude) × constant of the cone. Polar stereographic: constant 1.',
    q: { q: 'A north polar grid is based on 90°W. Position 75°N 120°W, true track 050°. What is the grid track?', a: ['080°', '170°', '020°', '350°'], c: 0, why: '120°W lies 30° west of the datum. North, west: add. 050° + 30° = 080°.' } },

  { g: 'Grid and compass' },
  { t: 'Grivation', s: 'From grid to magnetic in one step', labels: ['A350-900'],
    set: { mode: 'probe', lat: 70, lon: -45, tt: 45, view: 'chase', norths: 'tgm' },
    b: `<p><b>Grivation</b> is the angle between <b>grid north and magnetic north</b>. It is convergence (blue arc) and variation (yellow arc) added together.</p>
<p>Over Greenland at 45°W: convergence 45°E, variation about 25°W. Grivation = 45°E − 25° = about <b>20°E</b>.</p>
<ul><li><b>Magnetic heading = grid heading − grivation east</b> (or + grivation west).</li><li>Here: 090° − 20° = 070°.</li><li>In the south the same rule applies, only the sign of the convergence differs.</li></ul>`,
    acts: [['pos:70,-45', 'Greenland'], ['pos:62.5,-114.4', 'Yellowknife'], ['pos:78,15', 'Svalbard'], ['view:pole', 'From above']],
    x: 'Grivation = convergence + variation (east plus, west minus). Grivation east, magnetic least; grivation west, magnetic best.',
    q: { q: 'Convergence is 60°E and variation 35°W. Grid heading is 200°. What is the magnetic heading?', a: ['175°', '225°', '105°', '295°'], c: 0, why: 'Grivation = 60°E − 35° = 25°E. East: magnetic least. 200° − 25° = 175°.' } },
  { t: 'Isogrivs', s: 'Lines of equal grivation', labels: ['Magnetic pole', 'North Pole'],
    set: { mode: 'probe', lat: 75, lon: -60, tt: 40, view: 'pole', chart: 1, map: 'griv', norths: 'gm' },
    b: `<p>Lines of equal grivation are called <b>isogrivs</b>. Compare them with the isogonals (variation).</p>
<p>Isogonals run into two poles. Isogrivs meet only at the <b>magnetic pole</b>. The geographic pole is a place like any other, because grid north has no jump there.</p>
<ul><li>Switch between both patterns and look at the North Pole.</li><li>This is why grid charts print isogrivs.</li></ul>`,
    acts: [['map:griv', 'Isogrivs'], ['map:var', 'Isogonals'], ['chart:0', 'Globe'], ['chart:1', 'Chart']],
    x: 'Isogriv: line joining points of equal grivation. Isogonal: equal variation. Agonic line: zero variation.',
    q: { q: 'What does an isogriv join?', a: ['Places with the same angle between grid north and magnetic north', 'Places with the same variation', 'Places with the same dip', 'Places with the same grid track'], c: 0, why: 'Isogriv stands for equal grivation. Grivation is the angle between grid north and magnetic north.' } },

  { g: 'Gyro and Sun' },
  { t: 'A gyro instead of a compass', s: 'The Earth turns below it', labels: ['737-200', 'Resolute Bay'],
    set: { mode: 'gyro', view: 'map', at: 0, play: true, nutOn: false, map: 'zones', norths: 'tg' },
    b: `<p>Without a compass a <b>directional gyro</b> can hold the heading. A Boeing 737-200 flies from Yellowknife to Resolute Bay, into the amber zone, where compasses are unreliable. Green is the plan, red the flown track.</p>
<p>The gyro keeps its direction in space, but the Earth turns. At latitude φ it drifts <b>15° × sin φ per hour</b>: 13° to 14.5° per hour on this route.</p>
<ul><li>In the north the gyro reads less and less. The crew holds the same reading, so the aircraft turns to the <b>right</b>.</li><li>Without any correction it ends up about <b>190 NM</b> off track after two hours.</li></ul>`,
    acts: [['nut:off', 'No correction'], ['nut:47', 'Set for 47°N'], ['nut:66', 'Set for 66°N'], ['tab:gyro', 'Open the Gyro tab']],
    x: 'Apparent wander due to Earth rotation = 15° × sin(latitude) per hour. In the northern hemisphere the reading decreases.',
    q: { q: 'What is the apparent drift of an uncorrected gyro at the North Pole?', a: ['15° per hour', '0° per hour', '7.5° per hour', '13° per hour'], c: 0, why: '15° × sin 90° = 15° per hour. The Earth turns once in 24 hours right under the gyro.' } },
  { t: 'Why pilots set the gyro to grid', s: 'Transport wander almost disappears', labels: ['737-200', 'Resolute Bay'],
    set: { mode: 'gyro', view: 'map', at: 0, play: true, ref: 'true', nutOn: true, nut: 66, norths: 'tg' },
    b: `<p>The latitude correction is set for 66°N, so Earth rate is gone. But the gyro is set to <b>true</b> north, and the aircraft crosses 19° of longitude. True north turns away: <b>transport wander</b> of about 9° per hour.</p>
<p>Set the same gyro to <b>grid</b> north. Grid north does not turn from place to place, and less than 1° per hour is left.</p>
<ul><li>True: about 130 NM off track at the end. Grid: less than 10 NM.</li><li>The nearer the pole, the better the grid works: the rest is Δlongitude × (1 − sin φ).</li></ul>`,
    acts: [['ref:true', 'Gyro set to true'], ['ref:grid', 'Gyro set to grid'], ['view:pole', 'From above'], ['tab:gyro', 'Open the Gyro tab']],
    x: 'Transport wander against true north = change of longitude × sin(mean latitude). A gyro aligned with grid north needs hardly any correction for it at high latitudes.',
    q: { q: 'What is the main advantage of steering by a gyro aligned with grid north in polar regions?', a: ['The correction for transport wander almost disappears', 'The gyro no longer has mechanical errors', 'Earth rotation no longer matters', 'The magnetic compass becomes accurate'], c: 0, why: 'Grid north has the same direction all over the chart. Earth rate and mechanical drift still have to be corrected or checked.' } },
  { t: 'Small drift, large error', s: 'Resolute Bay, 20 August 2011', labels: ['737-200', 'Resolute Bay'],
    set: { mode: 'gyro', view: 'map', at: 0, play: true, ref: 'grid', real: 3, norths: 'tg' },
    b: `<p>Bearings wear, so every gyro also has its own <b>real drift</b>. Only 3° per hour puts this flight about 35 NM off track. A crew must <b>check the heading</b> again and again with another source.</p>
<p>In 2011 a Boeing 737-200 on this route struck a hill 1 NM east of the runway at Resolute Bay. Twelve people lost their lives. The gyro compasses ran in directional gyro mode, and the investigators found the heading was up to <b>17°</b> wrong during the approach.</p>
<ul><li>The investigators could not explain the drift. The accident had several causes, not only this one.</li><li>Try a check every 30 minutes and compare the red line.</li></ul>`,
    acts: [['fix:0', 'No check'], ['fix:60', 'Every 60 min'], ['fix:30', 'Every 30 min'], ['real:0', 'No real drift']],
    x: 'Total wander = Earth rate + latitude correction + transport wander + real wander. Real wander can only be found by comparing with another heading source.',
    q: { q: 'A gyro has a real drift of 2° per hour. What helps?', a: ['Regular checks against another heading source', 'A higher latitude setting', 'Flying a great circle', 'Changing to magnetic mode near the magnetic pole'], c: 0, why: 'Real drift is random and cannot be calculated. Compare with the Sun, a star, GNSS track or a known runway direction.' } },
  { t: 'The Sun as a clock and compass', s: 'Grid bearing = 15° × UTC', labels: ['A350-900', 'Sun'],
    set: { mode: 'sun', view: 'chase', at: 0, play: true, norths: 'g' },
    b: `<p>In June the Sun does not set at the North Pole. It circles the horizon once in 24 hours, always 23° high. That makes a simple compass.</p>
<p>At 1200 UTC the Sun stands over Greenwich: from the pole this is <b>grid south, 180°</b>. At 1800 UTC it is at 270°. So its <b>grid bearing is 15° × UTC</b>.</p>
<ul><li>With this the navigators of early polar flights checked their gyros, using an astrocompass or sextant.</li><li>The rule is exact only at the pole. The equation of time adds up to 4°.</li></ul>`,
    acts: [['at:0', '0000 UTC'], ['at:6', '0600 UTC'], ['at:12', '1200 UTC'], ['season:winter', 'And in winter?']],
    x: 'The Earth turns 15° per hour. The Sun crosses the Greenwich meridian at about 1200 UTC.',
    q: { q: 'In summer you stand at the North Pole at 1500 UTC. In which grid direction (Greenwich grid) is the Sun?', a: ['225°', '180°', '045°', '270°'], c: 0, why: '15° × 15 h = 225°. At 1200 UTC it was at 180°, three hours later it is 45° further to the right.' } },

  { g: 'In the airliner today' },
  { t: 'MAG, TRUE, GRID on the display', s: 'What the crew sees near the pole', labels: ['A350-900', 'North Pole'],
    set: { view: 'chase', at: 3.0, play: true, norths: 'tgm', ring: 't' },
    b: `<p>Modern airliners find true north with their <b>inertial reference systems</b>. The magnetic heading is calculated: true heading minus variation from a table. The tables end in the far north, there the crew uses <b>TRUE</b>.</p>
<p>On a polar flight with an Airbus A340-500, TRUE was required beyond 82°N, or 73°N at some longitudes. The display showed the <b>grid track</b> north of 65°N.</p>
<ul><li>The systems still work over the pole, but headings of the three inertial units differ for a moment, because each has a slightly different position.</li><li>Other types have other limits. The flight manual counts.</li></ul>`,
    acts: [['at:1.5', 'Passing 72°N'], ['at:2.75', 'Passing 82°N'], ['at:3.6', 'Over the pole'], ['at:5.8', 'Back to 73°N']],
    x: 'In polar regions the heading reference is switched from MAG to TRUE. IRS and GNSS do not need the magnetic field.',
    q: { q: 'How does a modern airliner get its magnetic heading?', a: ['From the inertial true heading and stored variation', 'From a flux valve in the wing tip only', 'From the standby compass', 'From the weather radar'], c: 0, why: 'The inertial system finds true north by itself. The computer applies the variation stored for the present position.' } },
  { t: 'Rules for the polar areas', s: '78°N, 60°S and 1,000 NM', labels: ['North Pole', 'Magnetic pole'],
    set: { view: 'pole', at: 0.9, map: 'rules', norths: 'tg', ring: 't' },
    b: `<p><b>Blue</b>: the FAA counts the area north of <b>78°N</b> and south of <b>60°S</b> as polar area. <b>Orange</b>: the <b>area of magnetic unreliability</b> reaches about 1,000 NM around each magnetic pole.</p>
<p>In the north it also includes Canada's <b>Northern Domestic Airspace</b>. There, tracks, headings and runway directions are given in <b>degrees true</b>. Runways then carry a T, such as 35T.</p>
<ul><li>US operators need two long range navigation systems there, and a heading source that is not magnetic.</li><li>The real AMU leaves out Alaska.</li></ul>`,
    acts: [['route:AY73', 'North'], ['route:QF28', 'South'], ['map:zones', 'Compare with H'], ['map:rules', 'Show the rules']],
    x: 'Area of magnetic unreliability (AMU): directions are given relative to true or grid north, not magnetic.',
    q: { q: 'Runway 35T at a Canadian Arctic airport means:', a: ['The runway direction is about 350° true', 'The runway is 3,500 ft long', 'The runway is for training only', 'The third of five runways'], c: 0, why: 'In the Northern Domestic Airspace the compass is unreliable, so runway directions refer to true north.' } },
];
let LES = null;
function openLesson(k) { const l = LESSONS.filter(x => x.t)[k]; applySet(l.set); }
function applySet(s) {
  const o = Object.assign({}, BASE, s), at = o.at, view = o.view; S.quiz = null; delete o.at; delete o.view; Object.assign(S, o); S.t = at * KT(); go2(view);
}
const TABMODE = { compass: 'flight', grid: 'probe', gyro: 'gyro', practice: 'probe' };
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), keep = S.view;
  if (k === 'tab') { S.keepMode = 1; Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); return; }
  if (k === 'at' || k === 'run') { S.t = +v * KT(); S.play = k === 'run'; cut(); }
  else if (k === 'pos') { const p = v.split(',').map(Number); S.mode = 'probe'; S.lat = p[0]; S.lon = p[1]; if (p.length > 2) S.tt = p[2]; }
  else if (k === 'chart') { S.chart = +v; if (S.view === 'chase') go('pole'); }
  else if (k === 'route') { const ch = S.route !== v || S.mode !== 'flight'; S.mode = 'flight'; S.route = v; if (ch) { S.t = (v === 'QF28' ? 6 : 3) * 4; go2(S.view); } S.play = true; }
  else if (k === 'mode') { S.mode = v; S.t = 0; S.play = true; go2(v === 'gyro' ? 'map' : v === 'sun' ? 'chase' : 'pole'); }
  else if (k === 'nut') { S.nutOn = v !== 'off'; if (S.nutOn) S.nut = +v; again(); }
  else if (k === 'ref' || k === 'fix' || k === 'real') { S[k] = k === 'ref' ? v : +v; again(); }
  else if (k === 'lon0') S.lon0 = +v; else if (k === 'grid') S.grid = v === '1'; else S[k] = v;
  void keep; syncUi();
}
// Kreiselflug nach einer Änderung neu abspielen, damit die Wirkung zu sehen ist
function again() { if (S.mode === 'gyro') { S.t = 0; S.play = true; } }
function isActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'at') return runT() > 0 && !S.play && Math.abs(nowH() - v) < 0.03;
  if (k === 'pos') { const p = v.split(',').map(Number); return S.mode === 'probe' && Math.abs(S.lat - p[0]) < 0.05 && Math.abs(S.lon - p[1]) < 0.05; }
  if (k === 'nut') return v === 'off' ? !S.nutOn : S.nutOn && S.nut === +v; if (k === 'route') return S.mode === 'flight' && S.route === v; if (k === 'grid') return S.grid === (v === '1'); return String(S[k]) === v;
}
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'polar-grid', open: openLesson, act, isActive }); }
