// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Ort, Wetter, Kurven und Ansicht ein (Rest aus DEF).
// Inhalt nach den EASA-Lernzielen 050 (Normatmosphäre, Druck, Dichte) und 032 (Dichtehöhe, Start und Steigen einmotorig).
// Zahlen aus dem Modell: <span data-v="…">, gefüllt in lesAfter.
const LESSONS = [
  { g: 'The standard atmosphere' },
  { t: 'What ISA is for', s: 'One agreed atmosphere to compare with',
    set: { h: 0, cT: true, cP: true, cR: true, planes: true, probe: 'none', view: 'col' }, labels: ['Tropopause', 'Cessna', 'A321neo', 'Concorde', 'U-2'],
    b: `<p>A column of air stands over the Engadin, true to scale up to <b>82,000 ft</b>. The colour is the temperature, the dots are air. The aircraft are drawn larger, but fly at their real heights.</p>
<p>The <b>International Standard Atmosphere (ISA)</b> is an agreed average. Altimeters, handbooks and flight levels are based on it.</p>
<ul><li>Mean sea level: <b>15 °C, 1013.25 hPa, 1.225 kg/m³</b>.</li><li>Dry air, no wind, the same everywhere and every day.</li><li>The real air is almost never exactly ISA. We state how far it is away: ISA +10, ISA −5.</li></ul>`,
    acts: [['view:col', 'Whole column'], ['view:low', 'Lowest part']],
    x: 'Learn the three sea level values by heart. In ISA the air is dry: humidity plays no part.',
    q: { q: 'Which air density does ISA have at mean sea level?', a: ['1.225 kg/m³', '1.013 kg/m³', '1.525 kg/m³', '0.900 kg/m³'], c: 0, why: '1.225 kg/m³, with 15 °C and 1013.25 hPa.' } },
  { t: 'Temperature with height', s: '2 °C per 1,000 ft, then constant',
    set: { h: 10000, cT: true, view: 'col' }, labels: ['Temperature', 'Tropopause'],
    b: `<p>The red curve is the temperature. The balloon is at <b><span data-v="h"></span></b>: <b><span data-v="t"></span></b>.</p>
<ul><li>Up to 36,090 ft (11 km): <b>−1.98 °C per 1,000 ft</b> (−6.5 °C per km). For mental arithmetic: 2 °C.</li><li>From there to 65,617 ft (20 km): constant <b>−56.5 °C</b>.</li><li>Above that it gets slowly warmer again, 1 °C per km, because ozone absorbs ultraviolet light.</li></ul>`,
    acts: [['h:10000', '10,000 ft'], ['h:20000', '20,000 ft'], ['h:36000', '36,000 ft'], ['h:50000', '50,000 ft'], ['h:75000', '75,000 ft']],
    x: 'ISA temperature = 15 − 2 × altitude in thousands of feet. Stop at 36,000 ft: FL410 is −56.5 °C, not −67 °C.',
    q: { q: 'What is the ISA temperature at 20,000 ft, about?', a: ['−25 °C', '−40 °C', '−15 °C', '−56.5 °C'], c: 0, why: '15 − 2 × 20 = −25 °C.' } },
  { t: 'Pressure with height', s: 'Half of it is gone at 18,000 ft',
    set: { h: 18000, cT: false, cP: true, view: 'col' }, labels: ['Pressure'],
    b: `<p>Pressure is the weight of all the air above you. At <b><span data-v="h"></span></b> it is <b><span data-v="p"></span></b>, that is <b><span data-v="pp"></span></b> of the sea level value.</p>
<ul><li><b>18,000 ft</b>: about one half (500 hPa).</li><li><b>34,000 ft</b>: about one quarter (250 hPa).</li><li>The curve is steep at the bottom and flat at the top: most of the air lies low.</li></ul>`,
    acts: [['h:5000', '5,000 ft'], ['h:10000', '10,000 ft'], ['h:18000', '18,000 ft'], ['h:34000', '34,000 ft'], ['h:53000', '53,000 ft']],
    x: 'Pressure levels to know: 850 hPa = 5,000 ft, 700 = 10,000 ft, 500 = 18,000 ft, 300 = 30,000 ft, 200 = 39,000 ft.',
    q: { q: 'Which flight level corresponds to 500 hPa, about?', a: ['FL180', 'FL100', 'FL300', 'FL050'], c: 0, why: '500 hPa is at about 18,300 ft in ISA: FL180.' } },
  { t: 'How many feet is 1 hPa?', s: '27 ft below, 92 ft at the tropopause',
    set: { h: 0, cT: false, cP: true, lev: true, tro: false, view: 'col' }, labels: ['Pressure', '850 hPa', '700 hPa', '500 hPa', '300 hPa', '200 hPa', '100 hPa'],
    b: `<p>The blue frames are pressure levels. The higher you go, the further apart they are. At <b><span data-v="h"></span></b> you climb <b><span data-v="fph"></span></b> for 1 hPa.</p>
<ul><li>Thin air weighs less, so you need a taller piece of it for the same 1 hPa.</li><li>Near the ground: <b>27 ft per hPa</b>. Near 18,000 ft: almost 50 ft.</li><li>Formula: <b>96 × T ÷ p</b>, with T in kelvin and p in hPa.</li></ul>`,
    acts: [['h:0', 'Sea level'], ['h:10000', '10,000 ft'], ['h:18000', '18,000 ft'], ['h:36000', '36,000 ft']],
    x: 'For QNH corrections near the ground use 27 ft per hPa (some questions use 30). At altitude use 96 × T ÷ p.',
    q: { q: 'How high is 1 hPa near 18,000 ft, about?', a: ['50 ft', '27 ft', '100 ft', '15 ft'], c: 0, why: '96 × 252 K ÷ 506 hPa = 48 ft.' } },
  { t: 'Density with height', s: 'Half at 22,000 ft, not at 18,000 ft',
    set: { h: 22000, cT: false, cP: true, cR: true, view: 'col' }, labels: ['Density', 'Pressure'],
    b: `<p>The green curve is the density. At <b><span data-v="h"></span></b> there is <b><span data-v="r"></span></b>, <b><span data-v="rp"></span></b> of the sea level value. Pressure is already at <b><span data-v="pp"></span></b>.</p>
<ul><li>Density falls <b>more slowly</b> than pressure, because the air also gets colder, and cold air is denser.</li><li>One half at about <b>22,000 ft</b>, one quarter at about 40,000 ft.</li><li>Wing, propeller and engine feel the density, not the pressure.</li></ul>`,
    acts: [['h:8000', '8,000 ft'], ['h:18000', '18,000 ft'], ['h:22000', '22,000 ft'], ['h:40000', '40,000 ft'], ['h:60000', '60,000 ft']],
    x: 'Typical trap: pressure is halved at 18,000 ft, density at 22,000 ft.',
    q: { q: 'In the troposphere, density falls with height …', a: ['more slowly than pressure', 'faster than pressure', 'exactly like pressure', 'not at all'], c: 0, why: 'The falling temperature partly makes up for the falling pressure.' } },
  { t: 'The gas law in a box', s: 'p = ρ × R × T',
    set: { h: 0, cT: false, probe: 'box', view: 'box', dT: 0 }, labels: [],
    b: `<p>This box always has the same size. The balls are air particles: their <b>number</b> is the density, their <b>speed</b> is the temperature, and their knocks on the walls are the pressure. Now: <b><span data-v="n"></span></b> balls at <b><span data-v="t"></span></b>.</p>
<ul><li>Higher up there are fewer balls: thinner air.</li><li>Warmer, at the same pressure: each ball knocks harder, so <b>fewer</b> balls are enough. That is why hot air is thin.</li></ul>`,
    acts: [['h:0', 'Sea level'], ['h:18000', '18,000 ft'], ['h:36000', '36,000 ft'], ['dT:-20', 'ISA −20'], ['dT:0', 'ISA'], ['dT:30', 'ISA +30']],
    x: 'ρ = p ÷ (R × T). Density grows with pressure and falls with temperature. T is in kelvin: 0 °C = 273 K.',
    q: { q: 'The pressure stays constant and the temperature rises. The density …', a: ['falls', 'rises', 'stays the same', 'is zero'], c: 0, why: 'ρ = p ÷ (R × T). With T larger, ρ is smaller.' } },
  { t: 'The weather balloon', s: 'The same gas needs more and more room',
    set: { h: 0, asc: true, cT: false, cP: true, view: 'col', rate: 4 }, labels: ['Balloon', 'Pressure'],
    b: `<p>The balloon rises. No gas goes in or out, but the pressure outside falls, so it grows. At <b><span data-v="h"></span></b> its volume is <b><span data-v="vol"></span></b> as large as on the ground.</p>
<ul><li>Real balloons start about 2 m wide and burst at 30 to 35 km, 8 m wide.</li><li>They measure pressure, temperature and humidity: the source of the real curves that differ from ISA.</li><li>The same happens to the gas in your ears and stomach.</li></ul>`,
    acts: [['asc:1', 'Rise'], ['h:0', 'Ground'], ['h:18000', '18,000 ft'], ['h:36000', '36,000 ft'], ['h:80000', '80,000 ft']],
    x: 'Expanding air does work and cools. That is the reason for the adiabatic lapse rates, see the Stability model.',
    q: { q: 'A closed, soft balloon rises from sea level to 18,000 ft in ISA. Its volume …', a: ['almost doubles', 'halves', 'stays the same', 'becomes ten times larger'], c: 0, why: 'The pressure halves, which alone doubles the volume. The cooling takes back a little: about 1.75 times.' } },
  { t: 'The real tropopause', s: 'Low over the poles, high over the tropics',
    set: { h: 36000, lat: 'std', cT: true, view: 'col', probe: 'none' }, labels: ['Tropopause', 'Temperature'],
    b: `<p>ISA puts the tropopause at 36,090 ft. The real one now lies at <b><span data-v="trop"></span></b> with <b><span data-v="tt"></span></b>. White dashes: ISA.</p>
<ul><li><b>Poles</b>: about 8 km, and not so cold, about −50 °C.</li><li><b>Tropics</b>: 16 to 18 km and very cold, −75 to −80 °C.</li><li>Thunderstorms flatten into an anvil at the tropopause, like the one in the background. In the tropics they grow much higher.</li></ul>`,
    acts: [['lat:std', 'ISA'], ['lat:pole', 'Polar winter'], ['lat:tropics', 'Tropics']],
    x: 'Warm surface = high, cold tropopause. Cold surface = low, warmer tropopause. In summer it is higher than in winter.',
    q: { q: 'Where is the air at the tropopause coldest?', a: ['Over the equator', 'Over the poles', 'Over 45° north', 'Over the deserts only'], c: 0, why: 'There the troposphere is thickest, so the air cools over the longest climb.' } },
  { g: 'Real air' },
  { t: 'Deviation from ISA', s: 'How much warmer or colder than standard',
    set: { h: 10000, dT: 15, cT: true, view: 'low' }, labels: ['Temperature'],
    b: `<p>Red is today, the white dashes are ISA. At <b><span data-v="h"></span></b> ISA is <b><span data-v="ti"></span></b> and today <b><span data-v="t"></span></b>: that is <b><span data-v="dev"></span></b>.</p>
<ul><li>First the ISA temperature for the <b>pressure altitude</b>: 15 − 2 × thousands of feet.</li><li>Then: <b>deviation = OAT − ISA</b>. Mind the signs.</li><li>Example: FL100, OAT +5 °C. ISA is −5 °C, so ISA +10.</li></ul>`,
    acts: [['dT:-15', 'ISA −15'], ['dT:0', 'ISA'], ['dT:15', 'ISA +15'], ['dT:25', 'ISA +25'], ['h:5000', '5,000 ft'], ['h:10000', '10,000 ft']],
    x: 'Warmer than ISA is plus, colder is minus. At FL200 with −20 °C the air feels cold, but it is ISA +5.',
    q: { q: 'FL080, OAT −11 °C. What is the deviation?', a: ['ISA −10', 'ISA +10', 'ISA −12', 'ISA −26'], c: 0, why: 'ISA at FL080: 15 − 16 = −1 °C. −11 − (−1) = −10.' } },
  { t: 'Pressure altitude', s: 'What the altimeter shows with 1013',
    set: { cq: 983, pa: true, h: 5600, cT: false, cP: true, tro: false, view: 'low', probe: 'none' }, labels: ['Pressure altitude', 'Samedan'],
    b: `<p>Today QNH is <b><span data-v="cq"></span></b>. Samedan lies at 5,600 ft (pink), but the pressure there is the same as in ISA (white dashes) at <b><span data-v="pa"></span></b>. That is its <b>pressure altitude</b>.</p>
<ul><li>Pressure altitude = elevation + <b>27 ft × (1013 − QNH)</b>.</li><li>Low QNH: pressure altitude above the elevation. High QNH: below.</li><li>Performance tables always start with pressure altitude, not with elevation.</li></ul>`,
    acts: [['cq:983', 'QNH 983'], ['cq:993', 'QNH 993'], ['cq:1013', 'QNH 1013'], ['cq:1033', 'QNH 1033']],
    x: 'You can also read it: set 1013 on the altimeter, and it shows the pressure altitude. Set the QNH again afterwards.',
    q: { q: 'Elevation 2,000 ft, QNH 1003. What is the pressure altitude, about?', a: ['2,270 ft', '1,730 ft', '2,000 ft', '2,500 ft'], c: 0, why: '1013 − 1003 = 10 hPa × 27 ft = 270 ft. The pressure is low, so you add.' } },
  { t: 'Density altitude', s: 'The height at which ISA air is this thin',
    set: { dT: 20, h: 5600, cT: false, cR: true, da: true, tro: false, view: 'low', probe: 'none' }, labels: ['Density', 'Samedan', 'Density altitude'],
    b: `<p>Samedan at <b><span data-v="ts"></span></b>. Go from the pink line at the field straight up to the white dashes: in ISA the air is this thin only at <b><span data-v="da"></span></b>. That is the <b>density altitude</b>.</p>
<ul><li>Density altitude = pressure altitude + <b>120 ft × deviation from ISA</b>.</li><li>Here: 5,600 + 120 × <span data-v="dd"></span> = about <span data-v="dr"></span>. The rule gives a little too much, which is on the safe side.</li><li>The aircraft performs as if it were at that height.</li></ul>`,
    acts: [['dT:-10', 'ISA −10'], ['dT:0', 'ISA'], ['dT:10', 'ISA +10'], ['dT:20', 'ISA +20'], ['dT:28', 'ISA +28']],
    x: 'Two steps: QNH gives the pressure altitude, temperature gives the density altitude. At ISA temperature both are the same.',
    q: { q: 'Pressure altitude 5,000 ft, OAT 25 °C. What is the density altitude, about?', a: ['7,400 ft', '5,000 ft', '2,600 ft', '8,000 ft'], c: 0, why: 'ISA at 5,000 ft is 5 °C. 20 °C × 120 ft = 2,400 ft. Together 7,400 ft.' } },
  { t: 'Humid air is lighter', s: 'Water vapour pushes heavier air aside',
    set: { h: 0, dT: 15, crh: 100, cT: false, probe: 'box', view: 'box' }, labels: [],
    b: `<p>The same box at 30 °C. The <b style="color:#1a8fc4">blue</b> balls are water vapour: <b><span data-v="wat"></span></b> of all particles. Each of them has taken the place of a heavier one. Density altitude at sea level now: <b><span data-v="da"></span></b>.</p>
<ul><li>Water weighs 18 g/mol, dry air 29 g/mol: humid air is <b>lighter</b>.</li><li>Hot air can hold much more vapour. At 30 °C it costs a few hundred feet, at 0 °C almost nothing.</li><li>The engine loses more than that: vapour does not burn, and it takes the place of oxygen.</li></ul>`,
    acts: [['crh:0', 'Dry'], ['crh:50', '50 %'], ['crh:100', '100 %'], ['dT:-15', '0 °C'], ['dT:15', '30 °C']],
    x: 'Order of importance: pressure and temperature first, humidity last. «High, hot and humid» is the worst case.',
    q: { q: 'At the same pressure and temperature, humid air is …', a: ['less dense than dry air', 'denser than dry air', 'exactly as dense', 'denser only below 0 °C'], c: 0, why: 'Light water molecules replace heavier nitrogen and oxygen molecules.' } },
  { g: 'Hot and high: Samedan' },
  { t: 'Two boxes of air', s: 'Sea level against Samedan at 25 °C',
    set: { place: 'sam', view: 'boxes', oat: 25, boxes: true, play: false, marks: false }, labels: ['Sea level', 'Today'],
    b: `<p>Samedan, 5,600 ft, one of the highest airports in Europe. The blue box holds sea level air in ISA, the pink one the air of today. It has only <b><span data-v="sg"></span></b> of the density.</p>
<ul><li>Temperature <b><span data-v="oat"></span></b>, density altitude <b><span data-v="da0"></span></b>.</li><li>Every bite of the propeller, every intake stroke and every square metre of wing gets that much less air.</li><li>The blue Cessna shows the same aircraft at sea level in ISA. It is only there to compare.</li></ul>`,
    acts: [['oat:-10', '−10 °C'], ['oat:4', '4 °C'], ['oat:25', '25 °C'], ['oat:30', '30 °C']],
    x: 'ISA at 5,600 ft is 4 °C. A summer afternoon of 25 °C is ISA +21: about 2,400 to 2,500 ft more.',
    q: { q: 'Samedan (5,600 ft), QNH 1013, 14 °C. What is the density altitude, about?', a: ['6,800 ft', '5,600 ft', '4,400 ft', '7,900 ft'], c: 0, why: 'ISA is 4 °C, so ISA +10: 10 × 120 = 1,200 ft. Together 6,800 ft.' } },
  { t: 'The take-off run', s: 'Same aircraft, almost twice the runway',
    set: { place: 'sam', view: 'rwy', oat: 25, t0: 0, rate: 1 }, labels: ['Lift-off today', 'Lift-off sea level'],
    b: `<p>Both start together on runway 21. The blue one lifts off after <b><span data-v="rr"></span></b>, today it takes <b><span data-v="ro"></span></b>. To 50 ft (the gates): <b><span data-v="r5"></span></b> against <b><span data-v="o5"></span></b>.</p>
<ul><li>Two effects add up: <b>less thrust</b>, so slower acceleration, and a <b>higher true speed</b> to reach.</li><li>The figures are from the handbook: short field, 2,550 lb, dry asphalt, no wind, good pilot, new aircraft.</li><li>The airport's own briefing advises adding <b>30 to 50 %</b>.</li></ul>`,
    acts: [['again', 'Take off again'], ['oat:4', '4 °C'], ['oat:25', '25 °C'], ['oat:30', '30 °C'], ['view:rwy', 'Runway'], ['view:chase', 'Behind']],
    x: 'A rough rule for light aircraft: +10 % take-off distance for each 1,000 ft of density altitude, or for each 10 °C.',
    q: { q: 'Which change makes the take-off run shorter?', a: ['Lower temperature', 'Lower QNH', 'Higher elevation', 'Higher humidity'], c: 0, why: 'Cold air is denser. The other three make the air thinner.' } },
  { t: 'Same IAS, faster over the ground', s: 'Why it looks too fast',
    set: { place: 'sam', view: 'side', oat: 25, t0: 20, rate: 1 }, labels: ['Today', 'Sea level'],
    b: `<p>Look at the values: both lift off at <b>51 KIAS</b>, but today that is <b><span data-v="tl"></span></b> true airspeed, at sea level <b><span data-v="rl"></span></b>.</p>
<ul><li>The wing and the airspeed indicator both feel ½ ρ V². In thin air V must be larger for the same value.</li><li>TAS is about <b>2 %</b> above IAS for each 1,000 ft of density altitude.</li><li>Fly the <b>IAS from the handbook</b>. Whoever rotates early because the ground rushes by is too slow.</li></ul>`,
    acts: [['again', 'Take off again'], ['view:side', 'Side'], ['view:pilot', 'Pilot'], ['oat:4', '4 °C'], ['oat:25', '25 °C']],
    x: 'Stall speed in IAS does not change with altitude. In TAS it rises, and with it the take-off and landing distance.',
    q: { q: 'At a high aerodrome the approach speed in IAS is …', a: ['the same as at sea level', 'higher by 2 % per 1,000 ft', 'lower', 'equal to the TAS'], c: 0, why: 'IAS stays the same. TAS and ground speed are higher, so the landing roll is longer.' } },
  { t: 'Engine, propeller, wing', s: 'Three losses from one cause',
    set: { place: 'sam', view: 'nose', oat: 25, play: false, marks: false }, labels: [],
    b: `<p>The engine of the C172S gives 180 hp at sea level. In the air of today about <b><span data-v="hp"></span></b> are left.</p>
<ul><li><b>Engine</b>: the cylinders take in the same volume, but less mass of air. About 3 to 3.5 % less power for each 1,000 ft.</li><li><b>Propeller</b>: it pushes less air backwards.</li><li><b>Wing</b>: it needs a higher true speed for the same lift, and that costs power too.</li><li>Above 3,000 ft <b>lean the mixture</b> for maximum RPM at full throttle before take-off. Full rich is too much fuel for thin air.</li></ul>`,
    acts: [['oat:4', '4 °C'], ['oat:25', '25 °C'], ['view:nose', 'Propeller'], ['view:pilot', 'Cockpit view']],
    x: 'A turbocharged engine keeps its power up to the critical altitude. Propeller and wing still feel the thin air.',
    q: { q: 'Why do you lean the mixture for take-off at a high aerodrome?', a: ['Less air enters, so less fuel is needed', 'To cool the engine', 'To save fuel for the climb', 'Because the fuel is thinner'], c: 0, why: 'Full rich in thin air is over-rich and costs power.' } },
  { t: 'What is left to climb', s: 'The gap opens',
    set: { place: 'sam', view: 'over', oat: 25, t0: 60, rate: 4 }, labels: ['Today', 'Sea level'],
    b: `<p>Up the valley, both with full power and best climb speed. Today: <b><span data-v="vso"></span></b>. Blue, at sea level: <b><span data-v="vsr"></span></b>. The gap is now <b><span data-v="gap"></span></b>.</p>
<ul><li>Handbook at sea level: <b>730 ft/min</b>. At a density altitude of 8,000 ft about 410 ft/min.</li><li>Every step up makes the air thinner, so the climb gets weaker and weaker.</li><li>A downdraught of 400 ft/min is common in the mountains. It takes away everything you have left.</li></ul>`,
    acts: [['again', 'Again'], ['oat:4', '4 °C'], ['oat:25', '25 °C'], ['oat:30', '30 °C'], ['view:over', 'Overview'], ['view:chase', 'Behind']],
    x: 'Rate of climb = excess power ÷ weight. Climb angle = excess thrust ÷ weight. Both fall with density altitude.',
    q: { q: 'What decides the maximum rate of climb?', a: ['Excess power', 'Total power', 'Maximum lift', 'Wing loading only'], c: 0, why: 'Only the power that is not needed for level flight can lift the aircraft.' } },
  { t: 'The power curves', s: 'The needed goes up, the available goes down',
    set: { place: 'sam', view: 'chase', oat: 25, t0: 80, rate: 1, chart: 'pow' }, labels: [],
    b: `<p>The diagram shows the power <b>needed</b> (solid) and <b>available</b> (dashed). Blue is sea level, pink is today. The thick bar is the excess at best climb speed: <b><span data-v="exr"></span></b> has become <b><span data-v="exo"></span></b>.</p>
<ul><li>The needed curve moves <b>up and to the right</b>: higher TAS for the same IAS.</li><li>The available curve moves <b>down</b>: less engine.</li><li>That is why 20 % less density costs about <b>40 %</b> of the climb.</li></ul>`,
    acts: [['oat:4', '4 °C'], ['oat:25', '25 °C'], ['lb:2100', '2,100 lb'], ['lb:2550', '2,550 lb'], ['chart:pow', 'Power'], ['chart:roc', 'Climb by altitude']],
    x: 'As altitude rises, VY (IAS) falls and VX (IAS) rises a little. They meet at the absolute ceiling.',
    q: { q: 'What happens to the power required curve at a higher density altitude (over TAS)?', a: ['It moves up and to the right', 'It moves down and to the left', 'It does not change', 'It moves straight down'], c: 0, why: 'The same IAS and drag now mean a higher TAS, and power = drag × TAS.' } },
  { t: 'Over the step at St. Moritz', s: 'Feet per nautical mile count',
    set: { place: 'sam', view: 'back', oat: 30, t0: 75, rate: 2 }, labels: ['St. Moritz lake', 'Today'],
    b: `<p>From runway 21 the valley rises: the wooded step before St. Moritz is about 300 ft above the runway, 3 km behind its end. The Cessna gains <b><span data-v="gr"></span></b> and passes the lake with <b><span data-v="lk"></span></b> below it.</p>
<ul><li>Gradient = rate of climb ÷ ground speed × 60. Here <b><span data-v="gc"></span></b>.</li><li>Thin air hits twice: less climb <b>and</b> more ground speed.</li><li>Runway 03 leads down the valley: more room below with every minute.</li></ul>`,
    acts: [['dir:21', 'Runway 21, up'], ['dir:03', 'Runway 03, down'], ['oat:4', '4 °C'], ['oat:30', '30 °C'], ['view:back', 'Along the valley'], ['view:over', 'Overview']],
    x: 'A percentage is quick: gradient in % ≈ rate of climb ÷ ground speed. 400 ft/min at 80 kt is about 5 %.',
    q: { q: 'Rate of climb 300 ft/min, ground speed 90 kt. How much height do you gain per NM?', a: ['200 ft', '300 ft', '450 ft', '100 ft'], c: 0, why: '90 kt is 1.5 NM per minute. 300 ÷ 1.5 = 200 ft per NM.' } },
  { t: 'The ceiling comes down', s: 'Where 500, 300 and 100 ft/min remain',
    set: { place: 'col', view: 'low', dT: 0, ceil: true, cT: true, planes: false, probe: 'none', tro: false, h: 14000 }, labels: ['Service ceiling', '500 ft/min', '300 ft/min'],
    b: `<p>Back at the column. The frames show the heights where a C172S at full weight still climbs 500, 300 and 100 ft/min. The red one is the <b>service ceiling</b>: now <b><span data-v="c100"></span></b>.</p>
<ul><li>Service ceiling: 100 ft/min left. Absolute ceiling: nothing left.</li><li>On a hot day the ceilings sink by about <b>50 ft for each °C</b>, measured as pressure altitude.</li><li>Less mass lifts all three. A Cessna at full weight in the Alps on a hot day has little room between the passes and its ceiling.</li></ul>`,
    acts: [['dT:-15', 'ISA −15'], ['dT:0', 'ISA'], ['dT:15', 'ISA +15'], ['dT:30', 'ISA +30']],
    x: 'Handbook of the C172S: service ceiling 14,000 ft in ISA. Oxygen rules start to matter below that.',
    q: { q: 'At the service ceiling of a light aircraft the remaining rate of climb is …', a: ['100 ft/min', '0 ft/min', '300 ft/min', '500 ft/min'], c: 0, why: '100 ft/min. At the absolute ceiling it is zero.' } },
  { t: 'What helps', s: 'Early, light, into the wind, downhill',
    set: { place: 'sam', view: 'over', oat: 30, t0: 60, rate: 4 }, labels: ['Today', 'Sea level'],
    b: `<p>A hot afternoon, 30 °C, full weight. Change one thing at a time and watch the pink line. Run <b><span data-v="ro"></span></b>, climb <b><span data-v="vc"></span></b>.</p>
<ul><li><b>Early start</b>: 20 °C less brings back over 2,000 ft of density altitude.</li><li><b>Less mass</b>: 450 lb less (fuel, one passenger) helps run, rate and angle, more than anything else.</li><li><b>Headwind</b>: 10 % shorter run for each 9 kt. But the strong Maloja wind of the afternoon also brings downdraughts.</li></ul>`,
    acts: [['oat:30', 'Afternoon 30 °C'], ['oat:8', 'Morning 8 °C'], ['lb:2550', '2,550 lb'], ['lb:2100', '2,100 lb'], ['hw:0', 'No wind'], ['hw:15', 'Headwind 15 kt']],
    x: 'Tailwind is expensive: +10 % for every 2 kt, up to 10 kt. That is why a small tailwind matters more than a small headwind.',
    q: { q: 'Hot, high aerodrome. Which measure improves run, rate and angle of climb together?', a: ['Less mass', 'More flaps than the handbook says', 'A higher rotation speed', 'Full rich mixture'], c: 0, why: 'Lower mass means a lower lift-off speed, faster acceleration and more excess power per pound.' } },
  { t: 'Go or wait?', s: 'The whole calculation once',
    set: { place: 'sam', view: 'chase', oat: 27, qnh: 1003, rh: 40, t0: 0, rate: 2 }, labels: ['Today', 'Sea level'],
    b: `<p>14:00 in Samedan: <b>27 °C, QNH 1003</b>, full weight. The numbers now:</p>
<ul><li>Pressure altitude: 5,600 + 27 × 10 = <b>5,870 ft</b>.</li><li>ISA there: 15 − 2 × 5.9 = 3 °C. Deviation: <b>+24</b>.</li><li>Density altitude: 5,870 + 120 × 24 = about <b>8,750 ft</b>. Exact, with humidity: <span data-v="da0"></span>.</li><li>Run <span data-v="ro"></span>, to 50 ft <span data-v="o5"></span>, plus 50 % reserve: <b><span data-v="o5r"></span></b>. The runway has 5,905 ft.</li><li>Climb <span data-v="vc"></span>, <span data-v="gr"></span>.</li></ul>
<p>The runway is long enough. What decides is the climb over rising ground, with the afternoon wind. At 08:00 it is another aircraft.</p>`,
    acts: [['wx:14', '14:00, 27 °C'], ['wx:8', '08:00, 8 °C'], ['lb:2550', '2,550 lb'], ['lb:2100', '2,100 lb'], ['dir:21', 'Runway 21'], ['dir:03', 'Runway 03']],
    x: 'Fixed order: elevation → pressure altitude (QNH) → ISA deviation → density altitude → tables → reserve → decision.',
    q: { q: 'The tables give enough runway, but little climb. What is the right decision?', a: ['Wait for cooler air or take less load', 'Go, the runway is what counts', 'Go and climb below best climb speed', 'Go with full rich mixture'], c: 0, why: 'After lift-off only the climb counts. Cooler air and less mass both improve it.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
const NUMK = ['h', 'dT', 'cq', 'crh', 'oat', 'qnh', 'rh', 'lb', 'hw', 'rate'];
function isActive(c) {
  const [k, v] = [c.split(':')[0], c.slice(c.indexOf(':') + 1)];
  if (c === 'again') return false; if (k === 'asc') return S.asc; if (k === 'wx') return v === '14' ? S.oat === 27 : S.oat === 8;
  if (k === 'h') return !S.asc && S.h === +v; return NUMK.includes(k) ? S[k] === +v : String(S[k]) === v;
}
function act(c) {
  const k = c.split(':')[0], v = c.slice(c.indexOf(':') + 1);
  if (k === 'view') { go(v); return changed(); }
  if (c === 'again') { S.t = 0; S.play = true; if (S.view === 'over') { S.t = 30; } acUpdate(); go(S.view); }
  else if (k === 'asc') { if (S.h > 78000) S.h = 0; S.asc = true; S.play = true; }
  else if (k === 'wx') { Object.assign(S, v === '14' ? { oat: 27, qnh: 1003, rh: 40 } : { oat: 8, qnh: 1005, rh: 60 }); reFly(); }
  else if (k === 'h') { S.asc = false; S.h = +v; }
  else { S[k] = NUMK.includes(k) ? +v : v; if (k === 'dir') { S.t = Math.max(60, Math.min(S.t, 100)); reFly(); go(S.view); } else if (S.place === 'sam' && k !== 'chart' && k !== 'rate') reFly(); }
  syncUi();
}
// Nach einer Änderung läuft der Flug an derselben Stelle weiter; nach dem Ende beginnt er neu
function reFly() { flight(); if (S.t >= flEnd() - 1) S.t = S.from || 0; acUpdate(); changed(); }
function openLesson(k) {
  const l = lessonItems[k], s = l.set; quizOff(); Object.assign(S, DEF, s); delete S.t0; S.from = s.t0 || 0; S.t = S.from; S.hold = 0; flight(); acUpdate(); S.place === 'col' && drawColumn(); go(s.view || 'col'); syncUi();
}
const VALS = {
  h: () => fmt(S.h) + ' ft', t: () => deg1(air().at(S.h).t) + ' °C', ti: () => deg1(isaT(S.h)) + ' °C', p: () => Math.round(air().at(S.h).p) + ' hPa', pp: () => Math.round(air().at(S.h).p / P0 * 100) + ' %',
  r: () => air().at(S.h).r.toFixed(3) + ' kg/m³', rp: () => Math.round(air().at(S.h).r / R0 * 100) + ' %', fph: () => Math.round(ftPerHpa(S.h)) + ' ft', n: () => BOX1.n, vol: () => { const v = Math.pow(balK(S.h), 3); return v < 10 ? v.toFixed(1) + ' times' : Math.round(v) + ' times'; },
  trop: () => fmt(Math.round(air().trop / 10) * 10) + ' ft', tt: () => deg1(air().tT) + ' °C', dev: () => { const d = Math.round(air().at(S.h).t - isaT(S.h)); return isaTxt(d); },
  cq: () => S.cq + ' hPa', pa: () => f10(ISA.hOf(air().at(RW.ft).p)) + ' ft', ts: () => deg0(air().at(RW.ft).t) + ' °C', dd: () => deg0(S.dT), dr: () => f10(5600 + 120 * S.dT) + ' ft',
  da: () => { if (S.probe === 'box') { const a = air().at(S.h), pa = ISA.hOf(a.p); return f10(daOf(pa, a.t, S.crh)) + ' ft'; } return f10(daNow().da) + ' ft'; }, wat: () => { const a = air().at(S.h); return (waterOf(ISA.hOf(a.p), a.t, S.crh) * 100).toFixed(1) + ' %'; },
  c100: () => f10(ceilOf(100, S.dT)) + ' ft', oat: () => deg0(S.oat) + ' °C', sg: () => Math.round(sigma(today().pa0, S.oat, S.rh) * 100) + ' %', da0: () => f10(OW.da) + ' ft',
  ro: () => f10(OW.roll) + ' ft', rr: () => f10(RE.roll) + ' ft', o5: () => f10(OW.d50) + ' ft', r5: () => f10(RE.d50) + ' ft', o5r: () => f10(OW.d50 * 1.5) + ' ft',
  tl: () => kt(VR / Math.sqrt(sigma(today().pa0, S.oat, S.rh)) * Math.sqrt(S.lb / MTOM)), rl: () => kt(VR), hp: () => f10(180 * (1.132 * sigma(today().pa0, S.oat, S.rh) - 0.132)) + ' hp',
  vso: () => f10(AC.a.vs) + ' ft/min', vsr: () => f10(AC.r.vs) + ' ft/min', gap: () => f10(AC.r.ft - AC.a.ft) + ' ft', vc: () => f10(OW.vs0) + ' ft/min',
  exo: () => exKw(sigma(today().pa0, S.oat, S.rh), S.lb), exr: () => exKw(1, MTOM), gr: () => f10(OW.grad) + ' ft per NM', gc: () => `${f10(OW.vs0)} ÷ ${Math.round(OW.vs0 / OW.grad * 60)} × 60 = ${f10(OW.grad)} ft/NM`, lk: () => OW.lakeH === null ? 'no water (runway 03 leads the other way)' : f10(OW.lakeH) + ' ft',
};
const exKw = (sg, lb) => { const v = VY / Math.sqrt(sg); return Math.round(PWR.have(v, sg) - PWR.need(v, sg, lb)) + ' kW'; };
function lesAfter() { $$('#lessons [data-v]').forEach(e => { const f = VALS[e.dataset.v]; if (!f) return; const v = String(f()); if (e.textContent !== v) e.textContent = v; }); }
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'isa', open: openLesson, act, isActive, after: lesAfter }); }
