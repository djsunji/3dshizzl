// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Start oder Landung, Bedingungen, Vergleichsflugzeug, Zeit und
// Ansicht ein. Alle Zahlen im Text kommen aus der Rechnung (05-rechnen.js), damit Text und Bild gleich sind.
const Lc = o => ({ ...P.defaults(), ...o }), Lt = o => P.takeoff(Lc(o)), Ll = o => P.landing(Lc(o)), SL = { pa: 0, oat: 15 }, HOT = { pa: 4000, oat: 30, len: 1000 }, ALL = { pa: 3000, oat: 30, surf: 'grasswet', slope: 2, len: 700 };
const WU = { surf: 'grass', slope: 2, wind: 6, len: 1000 }, WD = { surf: 'grass', slope: -2, wind: -6, len: 1000 };
const LESSONS = [
  { g: 'The basics' },
  { t: 'What performance class B means', s: 'Small propeller aeroplanes',
    set: { mode: 'to', view: 'near', t: 0, play: 0 },
    b: `<p>This Cessna 172S belongs to <b>performance class B</b>: propeller-driven, at most <b>9 passenger seats</b> and at most <b>5,700 kg</b>. Both limits must be met.</p>
<ul><li>Class A: jets of any size and larger turboprops. Class C: larger piston aeroplanes.</li><li>There is no V1 and no accelerate-stop distance from the manufacturer. Instead, <b>safety factors</b> are added to the handbook distance.</li><li>The factors are binding for commercial flights. For private flights they are strongly recommended.</li></ul>`,
    acts: [['view:near', 'The aircraft'], ['view:over', 'The runway'], ['tab:info', 'All rules']],
    x: 'Class B: propeller, 9 passenger seats or fewer and 5,700 kg or less. In commercial operation a single-engine class B aeroplane needs a special approval to fly at night or in cloud.',
    q: { q: 'A twin turboprop has 9 passenger seats and a maximum take-off mass of 6,200 kg. Which class is it?', a: ['Class A', 'Class B', 'Class C', 'No class'], c: 0, why: 'It is heavier than 5,700 kg, so it cannot be class B. Class C is for piston aeroplanes, so the turboprop falls into class A.' } },
  { t: 'Take-off distance to 50 ft', s: 'Ground roll and climb together',
    set: { mode: 'to', view: 'side', t: 0, play: 1 }, labels: ['Lift-off', '50 ft'],
    b: `<p>The take-off distance starts at brake release and ends <b>50 ft above the runway</b>. The ground roll is only part of it: here ${fm(Lt({}).rollReal)} of ${fm(Lt({}).real)}.</p>
<ul><li>Blue is the ground roll, green the path in the air.</li><li>The aircraft lifts off at 51 kt and passes 50 ft at 56 kt.</li><li>The green frame stands where the wheels are 50 ft high.</li></ul>`,
    acts: [['t:0', 'Take off again'], ['view:side', 'From the side'], ['view:cockpit', 'From the cockpit']],
    x: 'Class B: screen height 50 ft for take-off and for landing. Class A: 35 ft for take-off (15 ft on a wet runway), 50 ft for landing.',
    q: { q: 'Where does the take-off distance of a class B aeroplane end?', a: ['50 ft above the take-off surface', '35 ft above the take-off surface', 'At lift-off', '15 ft above the take-off surface'], c: 0, why: 'The screen height in class B is 50 ft.' } },
  { t: 'From the handbook to the runway', s: 'Mass, altitude, temperature, then the corrections',
    set: { mode: 'to', view: 'bars', t: 0, play: 0, c: { surf: 'grass', slope: 1, len: 1000 } }, labels: ['Handbook', 'Dry grass', 'Uphill', 'Safety'],
    b: `<p>The handbook distance is measured on a <b>paved, level, dry</b> runway without wind, by a test pilot in a new aircraft. The coloured bar beside the runway adds everything that is different today.</p>
<ul><li>Read the table with pressure altitude and temperature, and interpolate.</li><li>Then multiply: wind, surface, slope.</li><li>The safety factor comes last, on top of all the others.</li></ul>`,
    acts: [['tab:to', 'See the calculation'], ['c:surf=paved,slope=0', 'Paved and level'], ['c:surf=grass,slope=1', 'Grass, 1 % uphill']],
    x: 'If the flight manual has its own factor for grass or slope, use it. Otherwise use the standard factors. Factors are multiplied, not added.',
    q: { q: 'A distance must be corrected by a factor of 1.2 and a factor of 1.1. What is the total factor?', a: ['1.32', '1.30', '1.21', '1.15'], c: 0, why: 'Factors are multiplied: 1.2 × 1.1 = 1.32.' } },
  { g: 'What makes the take-off longer' },
  { t: 'Hot and high', s: 'Thin air costs runway twice',
    set: { mode: 'to', view: 'chase', t: 0, play: 1, c: HOT, ghost: { n: 'Sea level, 15 °C', c: SL } }, labels: ['Sea level'],
    b: `<p>The pale Cessna takes off at sea level and 15 °C. Yours is at <b>4,000 ft and 30 °C</b>. It needs ${fm(Lt(HOT).real)} instead of ${fm(Lt({ ...HOT, ...SL }).real)}.</p>
<ul><li>The airspeed indicator shows the same lift-off speed, but in thin air the true airspeed and the ground speed are higher.</li><li>Engine and propeller give less thrust, so the aircraft also accelerates more slowly.</li><li>The climb after take-off is weaker too.</li></ul>`,
    acts: [['c:pa=4000,oat=30', '4,000 ft, 30 °C'], ['c:pa=4000,oat=0', '4,000 ft, 0 °C'], ['c:pa=0,oat=30', 'Sea level, 30 °C']],
    x: 'High density altitude: higher true airspeed at the same indicated airspeed, less thrust, longer take-off, weaker climb. A rule of thumb is 10 % per 1,000 ft or per 10 °C.',
    q: { q: 'Temperature rises, everything else stays the same. What happens to the lift-off speed?', a: ['IAS unchanged, true airspeed higher', 'IAS higher, true airspeed unchanged', 'Both unchanged', 'Both higher'], c: 0, why: 'The wing needs the same dynamic pressure, so the same IAS. In thinner air that is a higher true airspeed.' } },
  { t: 'Mass', s: '10 % heavier, more than 20 % longer',
    set: { mode: 'to', view: 'chase', t: 0, play: 1, ghost: { n: 'Two on board, 998 kg', c: { m: 998 } } }, labels: ['Two on board'],
    b: `<p>Your Cessna is at its maximum mass of 1,157 kg. The pale one weighs <b>998 kg</b>, and it is in the air after ${fm(Lt({ m: 998 }).rollReal)} instead of ${fm(Lt({}).rollReal)}.</p>
<ul><li>A heavy aircraft needs a higher lift-off speed and accelerates more slowly.</li><li>Mass is the one thing you can change on the day: leave fuel, luggage or a passenger behind.</li></ul>`,
    acts: [['c:m=1157', '1,157 kg'], ['c:m=1080', '1,080 kg'], ['c:m=998', '998 kg']],
    x: 'More mass: higher lift-off speed, less acceleration, weaker climb. As a rule of thumb, 10 % more mass gives about 20 % more take-off distance.',
    q: { q: 'By about how much does the take-off distance grow with 10 % more mass?', a: ['20 %', '10 %', '5 %', '50 %'], c: 0, why: 'Both the speed to reach and the acceleration get worse, so the distance grows about twice as fast as the mass.' } },
  { t: 'Grass', s: 'Dry × 1.2, wet × 1.3',
    set: { mode: 'to', view: 'chase', t: 0, play: 1, c: { surf: 'grass', len: 900 }, ghost: { n: 'On a paved runway', c: { surf: 'paved' } } }, labels: ['On a paved'],
    b: `<p>Grass brakes the wheels. The aircraft accelerates more slowly than the pale one, which rolls as if on a paved runway. Multiply the distance by <b>1.2 on dry</b> and <b>1.3 on wet grass</b>.</p>
<ul><li>The factors hold for firm soil and grass up to 20 cm long. Soil is firm if the wheels leave an impression but no ruts.</li><li>Soft ground or long grass can cost much more. Then the calculation is no longer valid.</li><li>A wet paved runway has the factor 1.0 for take-off.</li></ul>`,
    acts: [['c:surf=grass', 'Dry grass'], ['c:surf=grasswet', 'Wet grass'], ['view:low', 'Close to the wheels'], ['view:bars', 'The distance bar']],
    x: 'Take-off, class B: dry grass × 1.2, wet grass × 1.3, wet paved × 1.0. Valid for firm soil and grass up to 20 cm.',
    q: { q: 'Take-off distance on a paved runway 450 m. What is it on wet grass, before the safety factor?', a: ['585 m', '540 m', '518 m', '563 m'], c: 0, why: 'Wet grass × 1.3: 450 × 1.3 = 585 m.' } },
  { t: 'Slope', s: '5 % for each 1 % uphill',
    set: { mode: 'to', view: 'slope', t: 0, play: 1, c: { slope: 2, len: 900 }, ghost: { n: 'As on a level runway', c: { slope: 0 }, flat: 1 } }, labels: ['Height', 'As on a level'],
    b: `<p>Uphill, part of the thrust has to lift the aircraft. Add <b>5 % for each 1 %</b> of upslope: here 2 %, so × 1.1.</p>
<ul><li>Downhill really does shorten the take-off, but you may <b>not count it</b>.</li><li>More than 2 % needs special procedures and training in commercial operation.</li><li>Slope = height difference ÷ length. 2 % of 900 m is 18 m.</li></ul>`,
    acts: [['c:slope=2', '2 % uphill'], ['c:slope=0', 'Level'], ['c:slope=-2', '2 % downhill'], ['tab:to', 'See the calculation']],
    x: 'Take-off: + 5 % per 1 % upslope, no credit for downslope. Landing: + 5 % per 1 % downslope, no credit for upslope.',
    q: { q: 'Take-off downhill on a runway with 2 % slope. By how much may you shorten the distance?', a: ['Not at all', '10 %', '5 %', '20 %'], c: 0, why: 'The help of a downslope stays as a hidden reserve. Only the upslope is counted.' } },
  { t: 'Wind', s: 'Half the headwind, one and a half times the tailwind',
    set: { mode: 'to', view: 'chase', t: 0, play: 1, c: { wind: -5, len: 1000 }, ghost: { n: 'No wind', c: { wind: 0 } } }, labels: ['Wind', 'No wind'],
    b: `<p>With <b>5 kt of tailwind</b> the wheels must turn 5 kt faster before the wing has its lift-off speed. The take-off gets ${Math.round((Lt({ wind: -5 }).real / Lt({}).real - 1) * 100)} % longer.</p>
<ul><li>In the calculation, count at most <b>50 % of the headwind</b> and at least <b>150 % of the tailwind</b>.</li><li>The wind changes from minute to minute. The rule keeps you safe when it does.</li><li>This handbook: 9 kt headwind gives −10 %, but only 2 kt tailwind already gives +10 %.</li></ul>`,
    acts: [['c:wind=-5', '5 kt tailwind'], ['c:wind=0', 'Calm'], ['c:wind=12', '12 kt headwind'], ['tab:to', 'See the calculation']],
    x: 'Not more than 50 % of the reported headwind component, not less than 150 % of the reported tailwind component. Some handbooks already include this: read the notes.',
    q: { q: 'The wind gives 4 kt of tailwind. Which value do you use in the calculation?', a: ['6 kt', '4 kt', '2 kt', '8 kt'], c: 0, why: 'At least 150 % of the tailwind: 4 × 1.5 = 6 kt.' } },
  { g: 'Is the runway long enough?' },
  { t: 'The factor 1.25', s: 'One runway, no stopway or clearway',
    set: { mode: 'to', view: 'bars', t: 0, play: 0 }, labels: ['Required', 'TORA', 'Safety'],
    b: `<p>Without a stopway or clearway, the corrected distance × <b>1.25</b> must fit into the <b>TORA</b>, the take-off run available. Here: ${fm(Lt({}).cor)} × 1.25 = ${fm(Lt({}).need)} of 800 m.</p>
<ul><li>The green line is the distance you need by the rules, the white one the end of the runway.</li><li>The aircraft itself is at 50 ft long before. The rest is your reserve for a tired engine, a late rotation or a gust.</li></ul>`,
    acts: [['c:len=800', 'TORA 800 m'], ['c:len=650', 'TORA 650 m'], ['c:len=800,surf=grass', '800 m of dry grass'], ['tab:to', 'See the calculation']],
    x: 'Class B without stopway and clearway: take-off distance × 1.25 ≤ TORA.',
    q: { q: 'The TORA is 750 m, with no stopway or clearway. What is the longest corrected take-off distance allowed?', a: ['600 m', '652 m', '577 m', '750 m'], c: 0, why: '750 ÷ 1.25 = 600 m.' } },
  { t: 'Stopway and clearway', s: 'Three checks: 1.0, 1.15 and 1.3',
    set: { mode: 'to', view: 'end', t: 0, play: 0, c: { len: 760, stop: 60, clear: 120 } }, labels: ['Stopway', 'Clearway'],
    b: `<p>With a stopway or clearway there are <b>three checks</b>, and all must be met. The yellow chevrons mark the stopway, the green area is the clearway.</p>
<ul><li>Distance × 1.0 ≤ <b>TORA</b>.</li><li>Distance × <b>1.15</b> ≤ <b>TODA</b> (runway and clearway).</li><li>Distance × <b>1.3</b> ≤ <b>ASDA</b> (runway and stopway).</li></ul>`,
    acts: [['c:len=760,stop=60,clear=120', 'With both'], ['c:len=700,stop=0,clear=120', '700 m, clearway only'], ['c:len=760,stop=0,clear=0', 'With neither'], ['tab:to', 'See the three checks']],
    x: 'With stopway and/or clearway: TOD ≤ TORA, 1.15 × TOD ≤ TODA, 1.3 × TOD ≤ ASDA.',
    q: { q: 'Corrected distance 500 m. TORA 620 m, TODA 700 m, ASDA 620 m. Is the take-off allowed?', a: ['No, the ASDA is too short', 'Yes', 'No, the TODA is too short', 'No, the TORA is too short'], c: 0, why: '1.3 × 500 = 650 m, but the ASDA is only 620 m. The other two checks are met (500 ≤ 620 and 575 ≤ 700).' } },
  { t: 'When everything comes together', s: 'Wet grass, uphill, hot and high',
    set: { mode: 'to', view: 'tail', t: 0, play: 1, c: ALL }, labels: ['Required', 'Too low'],
    b: `<p>3,000 ft, 30 °C, wet grass, 2 % uphill, full load. Each point alone looks harmless. Together the aircraft needs <b>${fm(Lt(ALL).real)}</b> to 50 ft, and the rules ask for ${fm(Lt(ALL).need)}. The strip has 700 m.</p>
<ul><li>It lifts off only after the end of the strip and does not get over the trees.</li><li>Way out: fewer people and less fuel, wait for the cool morning, or use another runway.</li></ul>`,
    acts: [['c:pa=3000,oat=30,surf=grasswet,slope=2,m=1157', 'All together'], ['c:pa=3000,oat=30,surf=grass,slope=2,m=907', 'Dry grass, 907 kg'], ['c:pa=3000,oat=5,surf=paved,slope=0,m=998', 'Paved, 5 °C, 998 kg'], ['view:bars', 'The distance bar']],
    x: 'The factors multiply. 1.3 (wet grass) × 1.1 (2 % uphill) × 1.25 (safety) = 1.79: almost double the handbook distance.',
    q: { q: 'Handbook distance 400 m, dry grass, 2 % uphill, no stopway or clearway. What TORA is required?', a: ['660 m', '528 m', '600 m', '715 m'], c: 0, why: '400 × 1.2 × 1.1 × 1.25 = 660 m.' } },
  { t: 'The check at half the runway', s: '70 % of the lift-off speed, or stop',
    set: { mode: 'to', view: 'half', go: 'stop', t: 0, play: 1, c: { ...ALL, len: 600 } }, labels: ['Half', 'Stopped'],
    b: `<p>You cannot see from the cockpit whether the calculation was right. A simple check helps: at <b>half the runway</b> the airspeed must show at least <b>70 % of the lift-off speed</b>, here 36 kt. If not, stop.</p>
<ul><li>At constant acceleration, 70 % of the speed is reached at half the ground roll (0.7² ≈ 0.5).</li><li>Choose the half-way point before you start: here the yellow HALF sign.</li><li>On wet grass the brakes hold badly. Decide without hesitation.</li></ul>`,
    acts: [['go:stop', 'Check and stop'], ['go:go', 'Continue anyway'], ['view:cockpit', 'From the cockpit'], ['view:half', 'At the sign']],
    x: 'This is airmanship, not a rule of the regulation. It also uncovers a tired engine, a dragging brake or soft ground.',
    q: { q: 'Your lift-off speed is 50 kt. You pass the half-way point with 30 kt. What do you do?', a: ['Stop at once', 'Continue, there is half the runway left', 'Lower the flaps further', 'Pull the nose up early'], c: 0, why: '70 % of 50 kt is 35 kt. With 30 kt the acceleration is too weak, so stop while there is room.' } },
  { t: 'Over the trees', s: 'Vx for the angle, Vy for the rate',
    set: { mode: 'to', view: 'tail', t: 0, play: 1, climb: 'vx', c: { pa: 3000, oat: 25, surf: 'grass', len: 800 }, ghost: { n: 'Climb with Vy', climb: 'vy', c: {} } }, labels: ['Climb with'],
    b: `<p>15 m high trees stand 120 m after the end. With <b>V<sub>X</sub></b> (62 kt) you gain the most height <b>per distance</b>. The pale Cessna goes for <b>V<sub>Y</sub></b> (74 kt): it puts its power into speed first, and its path stays flatter.</p>
<ul><li>Yours just clears the tops, the pale one does not. By the rules this strip is too short anyway: ${fm(Lt({ pa: 3000, oat: 25, surf: 'grass' }).need)} are required.</li><li>Clear the obstacle with V<sub>X</sub>, then lower the nose and go on with V<sub>Y</sub>.</li><li>Headwind makes the path over the ground steeper, tailwind flatter.</li><li>For class B aeroplanes with two or more engines, the rules demand 50 ft clearance over obstacles.</li></ul>`,
    acts: [['climb:vx', 'Climb with Vx'], ['c:wind=10', '10 kt headwind'], ['c:wind=-6', '6 kt tailwind'], ['c:wind=0', 'Calm']],
    x: 'VX: best angle, for obstacles. VY: best rate. Wind changes the climb angle over the ground, but not the rate of climb.',
    q: { q: 'What does a headwind do to the climb?', a: ['Steeper path over the ground, same rate of climb', 'Steeper path and higher rate of climb', 'Same path, higher rate of climb', 'Flatter path, same rate of climb'], c: 0, why: 'The aircraft climbs the same number of feet per minute, but covers less ground in that minute.' } },
  { g: 'Landing' },
  { t: 'Landing in 70 % of the runway', s: 'From 50 ft to a full stop',
    set: { mode: 'ld', view: 'side', t: 0, play: 1, c: { len: 700 } }, labels: ['Threshold', 'Stopped', 'Required'],
    b: `<p>The landing distance starts <b>50 ft above the threshold</b> and ends at a full stop. It must fit into <b>70 % of the landing distance available</b> (LDA).</p>
<ul><li>Here the handbook gives ${fm(Ll({}).tab)}. Divided by 0.7, the rules ask for ${fm(Ll({}).need)}.</li><li>More than half of the distance is flown, not rolled.</li><li>The speed at 50 ft is 61 kt, with full flap.</li></ul>`,
    acts: [['t:0', 'Land again'], ['c:len=700', 'LDA 700 m'], ['c:len=550', 'LDA 550 m'], ['view:bars', 'The distance bar']],
    x: 'Class B, dry: landing distance ≤ 70 % of the LDA. Required LDA = distance ÷ 0.7, the same as × 1.43. Jets of class A: ÷ 0.6.',
    q: { q: 'Landing distance from 50 ft: 420 m. What LDA does class B require on a dry runway?', a: ['600 m', '700 m', '525 m', '483 m'], c: 0, why: '420 ÷ 0.7 = 600 m.' } },
  { t: 'Too fast, too high', s: 'What eats up the margin',
    set: { mode: 'ld', view: 'chase', t: 0, play: 1, c: { fast: 10, len: 620 }, ghost: { n: '61 kt at 50 ft', c: { fast: 0, high: 0 } } }, labels: ['61 kt'],
    b: `<p>Your Cessna crosses the threshold <b>10 kt too fast</b>. It floats along the runway until the speed is gone, then rolls further than the pale one: ${fm(Ll({ fast: 10 }).real)} instead of ${fm(Ll({}).real)}.</p>
<ul><li>The energy grows with the square of the speed: 10 % faster is about 20 % more energy for the brakes.</li><li>50 ft too high shifts the touch-down by about ${fm(Ll({ high: 50 }).extraH)}.</li><li>Speed or height not right at the threshold? Go around.</li></ul>`,
    acts: [['c:fast=10,high=0', '10 kt too fast'], ['c:fast=0,high=50', '50 ft too high'], ['c:fast=10,high=50', 'Both'], ['c:fast=0,high=0', 'As it should be']],
    x: 'The handbook distance holds only for the handbook technique: right speed, 50 ft at the threshold, full flap, firm braking.',
    q: { q: 'You touch down with 20 % more ground speed. How much more energy must the brakes absorb?', a: ['44 %', '20 %', '10 %', '69 %'], c: 0, why: 'Energy ∝ v²: 1.2² = 1.44.' } },
  { t: 'Landing on grass and in the wet', s: 'Grass × 1.15, wet × 1.15',
    set: { mode: 'ld', view: 'chase', t: 14, play: 1, c: { surf: 'grasswet', len: 850 }, ghost: { n: 'Paved and dry', c: { surf: 'paved' } } }, labels: ['Paved and dry'],
    b: `<p>On landing the wheels must <b>brake</b>, and tyres grip less on grass. Grass counts × <b>1.15</b>, a wet runway another × <b>1.15</b>.</p>
<ul><li>Dry grass: ${fm(Ll({}).tab)} × 1.15 ÷ 0.7 = ${fm(Ll({ surf: 'grass' }).need)}.</li><li>Wet grass: × 1.15 again = ${fm(Ll({ surf: 'grasswet' }).need)}.</li><li><b>Very short, wet grass on firm soil</b> can be as slippery as ice: up to 60 % more distance.</li></ul>`,
    acts: [['c:surf=grass,short=0', 'Dry grass'], ['c:surf=grasswet,short=0', 'Wet grass'], ['c:surf=grasswet,short=1', 'Very short, wet grass'], ['tab:ld', 'See the calculation']],
    x: 'Landing, class B: grass × 1.15, wet runway × 1.15, both together × 1.32. Very short wet grass: up to × 1.6.',
    q: { q: 'Paved, wet runway. Landing distance from the handbook 420 m. What LDA is required?', a: ['690 m', '600 m', '483 m', '780 m'], c: 0, why: '420 ÷ 0.7 = 600 m, × 1.15 for wet = 690 m.' } },
  { t: 'Landing downhill, tailwind', s: 'The slope works against the brakes',
    set: { mode: 'ld', view: 'slope', t: 0, play: 1, c: { slope: -2, wind: -4, len: 900 }, ghost: { n: 'Level, no wind', c: { slope: 0, wind: 0 }, flat: 1 } }, labels: ['Height', 'Wind', 'Level'],
    b: `<p>Downhill, gravity pulls the aircraft forward and the runway falls away in the flare. Add <b>5 % for each 1 %</b> of downslope. The tailwind counts one and a half times.</p>
<ul><li>2 % downhill with 4 kt tailwind: ${fm(Ll({ slope: -2, wind: -4 }).need)} required, against ${fm(Ll({}).need)} on a level runway in calm air.</li><li>Landing uphill is shorter, but it does not count in the calculation.</li></ul>`,
    acts: [['c:slope=-2,wind=-4', 'Downhill, tailwind'], ['c:slope=-2,wind=0', 'Downhill only'], ['c:slope=2,wind=0', 'Uphill'], ['tab:ld', 'See the calculation']],
    x: 'Landing: + 5 % per 1 % downslope, no credit for upslope. Tailwind × 1.5, headwind × 0.5, the same as for take-off.',
    q: { q: 'The landing distance is 400 m, the runway falls by 1 %. What is the corrected distance before the 70 % rule?', a: ['420 m', '440 m', '400 m', '380 m'], c: 0, why: '5 % for 1 % of downslope: 400 × 1.05 = 420 m.' } },
  { g: 'Decide' },
  { t: 'Uphill or tailwind?', s: 'Grass strip with 2 % slope and 6 kt of wind',
    set: { mode: 'to', view: 'slope', t: 0, play: 1, c: WU, ghost: null }, labels: ['Height', 'Wind', 'Required'],
    b: `<p>The strip rises by 2 %, and 6 kt of wind blow down the slope. Take off <b>uphill into the wind</b>, or <b>downhill with the wind</b>? Do both calculations.</p>
<ul><li>Uphill, headwind: <b>${fm(Lt(WU).need)}</b> required.</li><li>Downhill, tailwind: <b>${fm(Lt(WD).need)}</b> required.</li><li>The tailwind costs far more than the slope. This changes only with a steep slope and light wind.</li></ul>`,
    acts: [['c:slope=2,wind=6', 'Uphill, headwind'], ['c:slope=-2,wind=-6', 'Downhill, tailwind'], ['c:slope=2,wind=0', 'Uphill, calm'], ['c:slope=-2,wind=0', 'Downhill, calm']],
    x: 'Compare by numbers, not by feel. And look at what stands at the end: rising ground or trees can decide against the uphill direction.',
    q: { q: 'Take-off uphill at 2 % into 6 kt of wind: which corrections do you apply?', a: ['+10 % for the slope, 3 kt of headwind', '+10 % for the slope, 6 kt of headwind', '+5 % for the slope, 3 kt of headwind', 'None, they cancel out'], c: 0, why: '5 % per 1 % gives +10 %, and only half of the headwind counts.' } },
  { t: 'How heavy may I be?', s: 'Turn the calculation around',
    set: { mode: 'to', view: 'bars', t: 0, play: 0, c: { surf: 'grass', oat: 25 } }, labels: ['Required', 'TORA'],
    b: `<p>800 m of dry grass at 25 °C. At the maximum mass, ${fm(Lt({ surf: 'grass', oat: 25 }).need)} are required: too long. So ask the other way round: <b>at which mass does it fit?</b></p>
<ul><li>Answer: up to <b>${fmt(Math.floor(P.maxMass(Lc({ surf: 'grass', oat: 25 }))))} kg</b>. This is the field-length limited mass.</li><li>The lowest of all limits counts: structure, runway, climb, and the landing at the destination.</li><li>In the evening at 10 °C, ${fmt(Math.floor(P.maxMass(Lc({ surf: 'grass', oat: 10 }))))} kg are allowed.</li></ul>`,
    acts: [['c:m=1157,oat=25', '1,157 kg'], [`c:m=${Math.floor(P.maxMass(Lc({ surf: 'grass', oat: 25 })))},oat=25`, 'The allowed mass'], ['c:m=1157,oat=10', '1,157 kg at 10 °C'], ['tab:to', 'Try your own mass']],
    x: 'The allowed take-off mass is the lowest of the structural, field-length, climb and landing limits.',
    q: { q: 'Structural limit 1,157 kg, runway limit 1,090 kg, limit from the landing at the destination 1,120 kg. What is the highest take-off mass?', a: ['1,090 kg', '1,157 kg', '1,120 kg', '1,122 kg'], c: 0, why: 'The lowest limit always decides.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let curLes = -1, LES = null;
function setupLesson(k) {
  curLes = k; if (k < 0) return; const s = lessonItems[k].set || {}; if (S.quiz) quizOff();
  S.c = P.defaults(); Object.assign(S.c, s.c || {}); S.mode = s.mode; S.go = s.go || 'go'; S.climb = s.climb || 'vx'; S.ghost = s.ghost || null; S.bar = true; recompute(); setTime(s.t || 0); buildViews(); placeCraft(); go(s.view || 'over', haveView ? 0 : 1); S.play = s.play !== 0; syncUi();
}
// Knöpfe in den Lektionen: c:schlüssel=wert,… | go: | climb: | view: | tab: | t:
const parseC = v => v.split(',').map(p => { const [k, x] = p.split('='); return [k, k === 'surf' ? x : k === 'short' ? x === '1' : +x]; });
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'view') { go(v); return; } if (k === 't') { setTime(+v); S.play = true; syncUi(); return; }
  if (k === 'c') for (const [a, b] of parseC(v)) S.c[a] = b; else if (k === 'go') S.go = v; else if (k === 'climb') S.climb = v;
  const st = S.view === 'bars' || S.view === 'end'; recompute(); if (curLes >= 0 && lessonItems[curLes].set.t && S.mode === 'ld') setTime(lessonItems[curLes].set.t); placeCraft(); go(S.view); S.play = !st; syncUi();
}
function isActive(g) { const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1); return k === 'view' ? S.view === v : k === 'go' ? S.go === v : k === 'climb' ? S.climb === v : k === 'c' ? parseC(v).every(([a, b]) => S.c[a] === b) : false; }
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'klasse-b', open: setupLesson, act, isActive }); }
