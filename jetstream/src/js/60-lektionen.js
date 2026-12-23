// Lektionen: Watch · Try it · Exam tip · Question. «set» stellt Reiter, Luft, Flug und Ansicht ein (alles andere fällt auf DEF zurück).
// Inhalt nach den EASA-Lernzielen 050 (Strahlströme, CAT) mit 070 (Verhalten in Turbulenz). Faustregeln nach FAA AC 00-30C, Stärke nach ICAO Annex 3.
const LESSONS = [
  { g: 'The river of air' },
  { t: 'A river in the sky', s: 'What a jet stream is', labels: ['Jet core', 'Cold air', 'Warm air'],
    set: { mode: 'jet', view: 'all' },
    b: `<p>A <b>jet stream</b> is a narrow band of very strong wind just below the tropopause. By definition it blows at <b>60 kt or more</b>. This one reaches 130 kt in the <b>core</b>.</p>
<p>It is thousands of miles long, a few hundred miles wide, but only a few thousand feet to a few miles deep. The heights here are stretched 24 times, otherwise you would see a flat ribbon.</p>
<ul><li>The colours show the speed: blue-green from 60 kt, yellow near 90 kt, red above 120 kt.</li><li>The wall is a cut through the jet. The lines join points of equal wind speed: <b>isotachs</b>.</li></ul>`,
    acts: [['view:all', 'Overview'], ['view:sect', 'Cross-section'], ['view:along', 'With the wind'], ['view:top', 'From above']],
    x: 'Jet stream: wind of 60 kt or more in a narrow tube near the tropopause. Significant weather charts show jets from 80 kt.',
    q: { q: 'From which wind speed do we speak of a jet stream?', a: ['60 kt', '30 kt', '100 kt', '120 kt'], c: 0, why: 'The WMO definition uses 60 kt (about 30 m/s). SIGWX charts draw jets from 80 kt.' } },
  { t: 'Warm meets cold', s: 'Why the wind is there', labels: ['Cold air', 'Warm air', 'Jet core'],
    set: { mode: 'jet', view: 'sect', sec: 'T', river: false },
    b: `<p>The wall now shows <b>temperature</b>. Below the core the left side is cold and the right side is warm. The bigger this contrast, the faster the wind grows with height.</p>
<p>Above the core it is the other way round: the low tropopause makes the cold side the <b>warmer</b> one up there. So the wind gets weaker again. That is why the core sits just below the tropopause.</p>
<ul><li>Switch between temperature and wind and compare the levels.</li><li>In winter the contrast is larger and the polar front jet is stronger.</li></ul>`,
    acts: [['sec:T', 'Temperature'], ['sec:kt', 'Wind'], ['core:90', 'Weak jet, 90 kt'], ['core:180', 'Strong jet, 180 kt']],
    x: 'The jet exists because of the horizontal temperature gradient (thermal wind). At the core level that gradient is zero, above it is reversed.',
    q: { q: 'Why does the wind decrease again above the jet core?', a: ['The horizontal temperature gradient is reversed above the core', 'The Coriolis force ends at the tropopause', 'Friction is strongest in the stratosphere', 'The air is too thin to move'], c: 0, why: 'In the lower stratosphere the air is warmer on the poleward side. The thermal wind is then opposite and the westerly wind weakens.' } },
  { t: 'Not the same on both sides', s: 'Tight on the cold side', labels: ['Cold air', 'Warm air', 'Jet core'],
    set: { mode: 'jet', view: 'sect', probe: [150, 9.7] },
    b: `<p>Look at the isotachs. On the <b>cold side</b> on the left they are packed close together, on the warm side they are far apart.</p>
<p>So on the cold side the wind drops from 130 kt to calm within a short distance. This change of wind from place to place is <b>wind shear</b>.</p>
<ul><li>Tap anywhere on the wall. The card shows wind, temperature and shear there.</li><li>Compare the same distance left and right of the core.</li></ul>`,
    acts: [['probe:150,9.7', '150 km to the cold side'], ['probe:-150,9.7', '150 km to the warm side'], ['probe:0,9.7', 'In the core']],
    x: 'Horizontal shear is largest on the cold (poleward, low pressure) side of the jet. In the core the wind is strongest and the shear is smallest.',
    q: { q: 'Where is the horizontal wind shear greatest?', a: ['On the cold side of the jet', 'On the warm side of the jet', 'In the core', 'At the ground below the core'], c: 0, why: 'The isotachs are closest together on the cold side. Equal steps of speed over less distance mean more shear.' } },
  { t: 'The tropopause breaks', s: 'A step and a fold', labels: ['Tropopause', 'Fold', 'Jet core'],
    set: { mode: 'jet', view: 'all', trop: true, river: true },
    b: `<p>The violet surface is the <b>tropopause</b>. Over warm air it is high, over cold air it is low. The jet blows right at the <b>step</b> between them.</p>
<p>At strong jets the surface does not just step down. A tongue of dry stratospheric air slides <b>below the core</b>, along the front. This is a <b>tropopause fold</b>, and its edges are full of shear.</p>
<ul><li>In the cross-section the fold is the violet line that bends back below the core.</li><li>Dry air in the fold shows as a dark band on water vapour images.</li></ul>`,
    acts: [['view:all', 'Overview'], ['view:sect', 'Cross-section'], ['river:0', 'Hide the wind'], ['river:1', 'Show the wind']],
    x: 'The tropopause is broken at the jet: high on the warm side, low on the cold side. The core lies in the warm air, just below the tropopause.',
    q: { q: 'What does the tropopause look like at a polar front jet?', a: ['It steps down from the warm to the cold side', 'It is flat across the jet', 'It is highest over the cold air', 'It touches the ground'], c: 0, why: 'Cold air columns are shorter, so the tropopause is lower there. The step lies at the jet.' } },
  { t: 'Four jets', s: 'Level, latitude, season', labels: ['Jet core', 'Cold air', 'Warm air'],
    set: { mode: 'jet', view: 'sect', type: 'polar' },
    b: `<p>Not every jet is a polar front jet. Choose a type. The map moves to a typical place and the cross-section changes.</p>
<p>The warmer the air mass, the higher the tropopause, and with it the jet. The <b>easterly jet</b> is the odd one: in the Indian summer the air is warmer in the north, so the wind blows from the east.</p>
<ul><li><b>Arctic:</b> about FL 240, winter.</li><li><b>Polar front:</b> about FL 300, all year.</li><li><b>Subtropical:</b> about FL 390, near 30°.</li><li><b>Tropical easterly:</b> about FL 450, summer.</li></ul>`,
    acts: [['type:arctic', 'Arctic'], ['type:polar', 'Polar front'], ['type:sub', 'Subtropical'], ['type:east', 'Easterly'], ['view:sect', 'Cross-section'], ['view:all', 'With the map']],
    x: 'Polar front jet: about 300 hPa, moves a lot. Subtropical jet: about 200 hPa, near 30°, no surface front. Tropical easterly jet: 10° to 15° N, northern summer.',
    q: { q: 'Which jet stream is not linked to a front at the ground?', a: ['The subtropical jet', 'The polar front jet', 'The arctic jet', 'All jets are linked to a surface front'], c: 0, why: 'The subtropical jet lies at the edge of the tropical air at height. There is no front at the ground below it.' } },
  { t: 'Clouds that give it away', s: 'Cirrus on the warm side', labels: ['Jet cirrus', 'Jet core'],
    set: { mode: 'jet', view: 'top', cir: true },
    b: `<p>The jet is only air, so you cannot see it. But humid air rises on the <b>warm side</b> and forms long bands of <b>cirrus</b>, just below the tropopause.</p>
<p>The band ends in a <b>sharp edge</b> near the core. On the cold side the air sinks and the sky is clear.</p>
<ul><li>Fine ribs across the band are <b>transverse bands</b>. They are a warning sign for turbulence.</li><li>Hide the wind: this is what a satellite sees.</li></ul>`,
    acts: [['river:1', 'With the wind'], ['river:0', 'Clouds only'], ['view:top', 'From above'], ['view:all', 'Overview']],
    x: 'Jet stream cirrus lies on the warm side of the core, below the tropopause. Its sharp poleward edge marks the jet.',
    q: { q: 'Where do you find the cirrus of a jet stream?', a: ['On the warm side, below the tropopause', 'On the cold side, above the tropopause', 'Exactly in the core', 'Only below FL 100'], c: 0, why: 'The air rises on the warm side of the jet and its moisture freezes to cirrus.' } },

  { g: 'Why clear air breaks' },
  { t: 'Two layers, two speeds', s: 'Shear in a thin sheet', labels: ['Faster air', 'Slower air', '1,000 ft'],
    set: { mode: 'billow', view: 'side', prof: true, play: false, t: 4, shear: 24 },
    b: `<p>We now zoom in from the size of a country to <b>4 miles</b> of air at FL 350. Everything is true to scale, also the A321neo.</p>
<p>The air below is marked with orange smoke, the air above with blue. The upper air moves faster. Between them lies a sheet only <b>1,000 ft</b> thick in which the wind changes.</p>
<ul><li>The arrows show the wind compared with the middle of the sheet.</li><li>The wind changes by 24 kt inside this sheet: a shear of 24 kt per 1,000 ft.</li></ul>`,
    acts: [['shear:10', '10 kt per 1,000 ft'], ['shear:24', '24 kt per 1,000 ft'], ['shear:36', '36 kt per 1,000 ft'], ['prof:1', 'Show the arrows'], ['prof:0', 'Hide the arrows']],
    x: 'Vertical wind shear = change of wind speed or direction with height, given in kt per 1,000 ft.',
    q: { q: 'The wind is 80 kt at FL 340 and 104 kt at FL 350, same direction. What is the vertical shear?', a: ['24 kt per 1,000 ft', '12 kt per 1,000 ft', '104 kt per 1,000 ft', '2.4 kt per 1,000 ft'], c: 0, why: '104 − 80 = 24 kt over 1,000 ft.' } },
  { t: 'The birth of a billow', s: 'From a ripple to a breaking wave', labels: ['Billow'],
    set: { mode: 'billow', view: 'front', shear: 24, t: 0 },
    b: `<p>Press play and watch. A small ripple grows. The faster air pushes the crests forward, the slower air holds the troughs back, and the sheet <b>rolls up</b> into billows.</p>
<p>These are <b>Kelvin-Helmholtz waves</b>. They look like surf on a beach, only here each wave is about <b>1 NM long</b>. Then they collapse into small eddies: that is <b>clear air turbulence</b>.</p>
<ul><li>The whole story takes less than an hour. The clock runs about 70 times faster.</li><li>In the end the two layers are mixed and the shear is weaker.</li></ul>`,
    acts: [['t:0', 'The ripple'], ['t:28', 'Rolling up'], ['t:45', 'Full billow'], ['t:85', 'Decay']],
    x: 'CAT comes from Kelvin-Helmholtz waves in a layer with strong shear. They grow, break and decay into turbulence.',
    q: { q: 'What is the source of most clear air turbulence near a jet stream?', a: ['Waves that break in a layer with strong wind shear', 'Rising bubbles of warm air from the ground', 'Hidden thunderstorms', 'The wake of other aircraft'], c: 0, why: 'Shear layers become unstable and roll up into Kelvin-Helmholtz billows, which break into turbulence.' } },
  { t: 'Stability holds it down', s: 'A tug-of-war', labels: ['Billow'],
    set: { mode: 'billow', view: 'side', shear: 24, lapse: 0.5, t: 0 },
    b: `<p>Same shear, but now the temperature <b>rises</b> a little with height. Light warm air lies on heavy cold air. The ripple is pulled back and dies.</p>
<p>So two things fight each other: <b>shear</b> wants to roll the layer up, <b>stability</b> wants to keep it flat.</p>
<ul><li>Let the temperature fall by 2 °C per 1,000 ft, as in the troposphere, and the same shear wins.</li><li>With more stability the layer can store more shear before it breaks. When it does, it breaks harder.</li></ul>`,
    acts: [['lapse:0.5', 'Inversion: +0.5 °C'], ['lapse:0', 'No change'], ['lapse:-1', '−1 °C per 1,000 ft'], ['lapse:-2', '−2 °C per 1,000 ft'], ['t:0', 'From the start']],
    x: 'A stable layer (inversion, tropopause) damps vertical motion. It also lets strong shear build up, so CAT is often found at its edges.',
    q: { q: 'What does a stable temperature layering do to waves in a shear layer?', a: ['It damps them', 'It makes them grow', 'It has no influence', 'It turns them into cumulus clouds'], c: 0, why: 'In stable air a lifted parcel is colder and heavier than its surroundings and is pulled back.' } },
  { t: 'One number decides', s: 'The Richardson number', labels: ['Billow'],
    set: { mode: 'billow', view: 'side', shear: 12, lapse: -2, t: 0 },
    b: `<p>The <b>Richardson number (Ri)</b> compares the two sides: stability divided by shear squared. Large Ri means smooth air.</p>
<p>Below <b>0.25</b> the waves can grow. Open the <b>Billows</b> tab to see the chart: your dot crosses the red line and the layer breaks.</p>
<ul><li>12 kt per 1,000 ft: Ri is above 0.25, nothing happens.</li><li>16 kt: just past the limit, slow and flat waves.</li><li>Twice the shear means a quarter of Ri.</li></ul>`,
    acts: [['shear:12', '12 kt per 1,000 ft'], ['shear:16', '16 kt per 1,000 ft'], ['shear:24', '24 kt per 1,000 ft'], ['shear:36', '36 kt per 1,000 ft'], ['tab:billow', 'Open the chart']],
    x: 'Ri = stability / (wind shear)². Turbulence is possible below about 0.25. Low stability and strong shear give a low Ri.',
    q: { q: 'The wind shear doubles and the stability stays the same. What happens to the Richardson number?', a: ['It falls to a quarter', 'It falls to a half', 'It doubles', 'It does not change'], c: 0, why: 'The shear is squared in the denominator: 2² = 4.' } },
  { t: 'Now without the smoke', s: 'What the crew sees', labels: ['Billow'],
    set: { mode: 'billow', view: 'side', shear: 28, t: 48, play: false, see: 'eyes' },
    b: `<p>This is the real view. The billows are still there, more than <b>2,000 ft</b> high, but the air is clear. Nothing warns you.</p>
<p>The <b>weather radar</b> cannot help. It sees water drops and ice, and here there are none.</p>
<ul><li>Bring the smoke back and see what you would fly into.</li><li>If the lower air is humid, clouds form in the crests for a few minutes. These <b>fluctus</b> clouds are the only time you can see the waves.</li></ul>`,
    acts: [['see:eyes', 'Your eyes'], ['see:smoke', 'With smoke'], ['see:cloud', 'Humid air: fluctus'], ['view:plane', 'At the aircraft']],
    x: 'CAT is not visible and does not show on airborne weather radar. Wave-shaped clouds (fluctus) and transverse cirrus bands are visual clues.',
    q: { q: 'Why does the weather radar not show clear air turbulence?', a: ['There are no water drops or ice particles to reflect the beam', 'The turbulence is too far away', 'The antenna looks at the ground', 'The air moves too fast'], c: 0, why: 'Airborne weather radar needs precipitation particles as reflectors. Clear air returns almost nothing.' } },
  { t: 'Up, down, up, down', s: 'What the aircraft meets', labels: ['A321neo', 'Billow'],
    set: { mode: 'billow', view: 'side', shear: 30, t: 40, play: true, see: 'wind' },
    b: `<p>Red air goes up, blue air goes down. The A321neo needs only about <b>9 seconds</b> from one billow to the next. That gives slow heaves.</p>
<p>The hard knocks come from the small eddies inside, a few hundred feet across and smaller. Eddies much larger than the aircraft just carry it along, very tiny ones cancel out over the wing.</p>
<ul><li>Fly 4,000 ft higher or lower: the sheet is thin, and there the air is smooth.</li></ul>`,
    acts: [['lvl:in', 'In the layer'], ['lvl:above', '4,000 ft higher'], ['lvl:below', '4,000 ft lower'], ['view:plane', 'At the aircraft']],
    x: 'CAT areas are shallow, often only a few thousand feet deep, but long and wide. A change of level is usually the fastest way out.',
    q: { q: 'What shape does a typical area of CAT have?', a: ['Long and wide, but shallow', 'Narrow and very tall', 'Round like a ball', 'A ring around the core'], c: 0, why: 'The FAA gives typical values of 100 to 300 miles long, 50 to 100 miles wide and about 5,000 ft deep.' } },

  { g: 'Where to expect it' },
  { t: 'The red zones', s: 'Below and above the core', labels: ['CAT', 'Front', 'Jet core'],
    set: { mode: 'jet', view: 'sect', cat: true },
    b: `<p>The hatched areas have enough shear for <b>moderate CAT</b> in this model. They are not in the core.</p>
<p>The main zone follows the <b>front below the core</b>, on the cold side. A second one lies <b>above the core</b>, along the sloping tropopause.</p>
<ul><li>Rule of thumb: <b>5 kt per 1,000 ft</b> vertically or <b>40 kt per 150 miles</b> horizontally.</li><li>Tap a red zone and read the shear. Then tap the core.</li><li>Below about 90 kt in the core little is left.</li></ul>`,
    acts: [['probe:100,8.6', 'In the front'], ['probe:0,9.7', 'In the core'], ['probe:60,12.4', 'Above the core'], ['core:90', '90 kt'], ['core:130', '130 kt'], ['core:180', '180 kt']],
    x: 'Most CAT: cold side of the jet, in the front below the core and near the tropopause above it. FAA: jets with a core above 110 kt can produce significant CAT.',
    q: { q: 'Where around a jet stream is CAT most likely?', a: ['On the cold side, near the front below the core', 'In the centre of the core', 'On the warm side at the ground', 'Equally everywhere'], c: 0, why: 'There the isotachs are packed together, both sideways and in height.' } },
  { t: 'The chart smooths it out', s: 'Thin sheets between the levels', labels: ['CAT', 'Front'],
    set: { mode: 'jet', view: 'sect', cat: true, probe: [100, 8.6], sec: 'cat' },
    b: `<p>You may have noticed something odd. The waves needed about <b>14 kt per 1,000 ft</b> to break. But the rule of thumb already warns at <b>5 kt per 1,000 ft</b>.</p>
<p>The reason: forecasts and charts show an <b>average over thousands of feet</b>. Real air is stacked in thin sheets. If the average is 5 kt, a few sheets have much more, and those break.</p>
<ul><li>Tap the front: the average Ri there is near 1, not below 0.25.</li><li>That is why CAT is patchy. Two aircraft on the same route can have very different rides.</li></ul>`,
    acts: [['probe:100,8.6', 'Read the front'], ['sec:cat', 'Turbulence strength'], ['sec:kt', 'Wind']],
    x: 'CAT forecasts give areas where it is likely, not exact places. Moderate CAT is likely from a shear of 5 kt per 1,000 ft.',
    q: { q: 'Two aircraft fly the same route ten minutes apart. One reports severe CAT, the other nothing. Why is that possible?', a: ['CAT comes in patches and thin, short-lived layers', 'One of the reports must be wrong', 'The jet stream reverses every few minutes', 'CAT only affects small aircraft'], c: 0, why: 'Single shear sheets break and decay within minutes to an hour.' } },
  { t: 'Curves are worse', s: 'The sharp trough', labels: ['Trough', 'CAT'],
    set: { mode: 'jet', view: 'top', bend: 1, cat: true, cut: -90 },
    b: `<p>Here the jet bends around a <b>trough</b>. In the curve the front is squeezed and the air speeds up and slows down. The red zone grows.</p>
<p>The FAA places CAT most often <b>at and just upwind of the base of the trough</b>. Sharp ridges are bad as well.</p>
<ul><li>Compare with the straight jet.</li><li>Also watch out where two jets come close together, and where a strong jet crosses <b>mountains</b>. Mountain waves break the same way.</li></ul>`,
    acts: [['bend:1', 'Sharp trough'], ['bend:0', 'Straight jet'], ['view:top', 'From above'], ['view:all', 'Overview']],
    x: 'More CAT: sharp troughs and ridges, jets that meet or split, strong jets over mountains.',
    q: { q: 'Which upper-air pattern is a warning sign for CAT?', a: ['A sharp trough with a strong jet', 'A broad high without a jet', 'A straight jet of 60 kt', 'Evenly spaced contours far apart'], c: 0, why: 'Curvature adds shear and deforms the front, so more layers reach the breaking point.' } },

  { g: 'In the aircraft' },
  { t: 'Light, moderate, severe', s: 'How strong is it?', labels: ['A321neo'],
    set: { mode: 'ride', view: 'chase', rc: 'fall', way: 'hold', t: 40, seeR: 'smoke' },
    b: `<p>Follow the A321neo into the front below a 130 kt jet. The value that matters is the load at the centre of gravity. Smooth flight is 1 g.</p>
<p><b>Light:</b> up to 0.5 g more or less. <b>Moderate:</b> 0.5 to 1 g. Unsecured things move and walking is hard. <b>Severe:</b> more than 1 g. People and objects without belts hit the ceiling and the aircraft may be out of control for a moment.</p>
<ul><li>The lines show how the air moves: red up, blue down. In smooth air they are straight. Switch them off to see the real sky.</li><li>Open the <b>Ride</b> tab to see the load as a curve.</li></ul>`,
    acts: [['t:30', 'Before the front'], ['t:47', 'Moderate'], ['t:55', 'Worst part'], ['seeR:eyes', 'Clear sky'], ['seeR:smoke', 'Air made visible'], ['tab:ride', 'Open the load curve']],
    x: 'Change of load at the centre of gravity: light below 0.5 g, moderate 0.5 to 1.0 g, severe above 1.0 g. Severe turbulence must be reported.',
    q: { q: 'The load factor swings between 0.4 g and 1.6 g. Which intensity is this?', a: ['Moderate', 'Light', 'Severe', 'Extreme'], c: 0, why: 'The change is 0.6 g, between 0.5 and 1.0 g.' } },
  { t: 'EDR: the air, not the aircraft', s: 'A common scale', labels: ['A321neo'],
    set: { mode: 'ride', view: 'chase', rc: 'fall', way: 'hold', t: 46 },
    b: `<p>A light aircraft shakes more than a heavy one in the same air. So a report of «moderate» from a Dash 8 does not mean the same as one from a 777.</p>
<p>Therefore modern aircraft calculate the <b>eddy dissipation rate (EDR)</b>. It describes the <b>air itself</b> and is sent down automatically.</p>
<ul><li><b>Light:</b> above 0.10</li><li><b>Moderate:</b> from 0.20</li><li><b>Severe:</b> from 0.45</li></ul>`,
    acts: [['t:36', 'Smooth'], ['t:48', 'Moderate'], ['t:55', 'Worst part'], ['view:sect', 'In the cross-section']],
    x: 'ICAO Annex 3, peak EDR: light above 0.10, moderate 0.20 and more, severe 0.45 and more. EDR does not depend on the aircraft type.',
    q: { q: 'What is the advantage of EDR over a pilot report?', a: ['It describes the turbulence of the air, independent of the aircraft', 'It shows the turbulence one hour ahead', 'It measures the g-load of the crew', 'It works only for heavy aircraft'], c: 0, why: 'The same EDR means the same turbulence in the air. How much an aircraft shakes depends on its size, weight and speed.' } },
  { t: 'Temperature falls: descend', s: 'Crossing from warm to cold', labels: ['A321neo', 'CAT'],
    set: { mode: 'ride', view: 'sect', rc: 'fall', way: 'ask', t: 28 },
    b: `<p>You cross the jet from the warm to the cold side at FL 270. When the shaking starts, the flight stops and you decide. Look at the <b>temperature curve</b> in the card first.</p>
<p>The shear layer slopes <b>up</b> towards the cold air. If you climb or hold, you stay in it. If you <b>descend</b>, you cut through it.</p>
<ul><li>Try all three and compare the minutes in turbulence in the Ride tab.</li></ul>`,
    acts: [['way:down', 'Descend 4,000 ft'], ['way:hold', 'Hold the level'], ['way:up', 'Climb 4,000 ft'], ['way:ask', 'Decide again'], ['view:chase', 'At the aircraft']],
    x: 'Crossing a jet, CAT starts and the temperature falls: descend.',
    q: { q: 'Why is descending right when the temperature falls?', a: ['The shear layer slopes upwards ahead of you', 'Warm air is always smooth', 'The jet core is always below you', 'The aircraft is lighter at low level'], c: 0, why: 'You fly into the cold wedge. Its upper boundary, the front, climbs ahead of you, so going down leaves it quickly.' } },
  { t: 'Temperature rises: climb', s: 'Crossing from cold to warm', labels: ['A321neo', 'CAT'],
    set: { mode: 'ride', view: 'sect', rc: 'rise', way: 'ask', t: 14 },
    b: `<p>Now the other way, from the cold to the warm side at FL 290. The front slopes <b>down</b> ahead of you and the temperature <b>rises</b>.</p>
<p>So the way out is <b>up</b>. In this case climbing cuts the time in turbulence from about 12 minutes to about 3.</p>
<ul><li>Can you climb? Check your maximum altitude and the <b>margin to buffet</b> first. In turbulence near the ceiling, going down is safer.</li></ul>`,
    acts: [['way:up', 'Climb 4,000 ft'], ['way:hold', 'Hold the level'], ['way:down', 'Descend 4,000 ft'], ['way:ask', 'Decide again']],
    x: 'Crossing a jet, CAT starts and the temperature rises: climb, if the performance allows it. It is a rule of thumb, not a guarantee.',
    q: { q: 'CAT starts while you cross a jet and the outside temperature rises. What do you do?', a: ['Climb, if the buffet margin allows it', 'Descend at once', 'Turn along the jet', 'Accelerate to leave the area'], c: 0, why: 'Rising temperature: climb. But never give up the margin to the high altitude buffet.' } },
  { t: 'Along the jet', s: 'When you do not cross it', labels: ['A321neo', 'CAT'],
    set: { mode: 'ride', view: 'sect', rc: 'along', way: 'ask', t: 2 },
    b: `<p>You ride the jet with a <b>tailwind</b> and run into the red zone lengthwise. The temperature does not change, so the rule for crossing does not help.</p>
<p>The zone is hundreds of miles long. If you do nothing, you stay in it for almost half an hour.</p>
<ul><li>Change the level or turn away from the jet.</li><li>Here the core is above you, so climbing gets you out fastest.</li></ul>`,
    acts: [['way:hold', 'Do nothing'], ['way:up', 'Climb 4,000 ft'], ['way:turn', 'Turn to the warm side'], ['way:down', 'Descend 4,000 ft'], ['way:ask', 'Decide again']],
    x: 'CAT with a direct head- or tailwind: change flight level or course, because the area is long and narrow along the jet.',
    q: { q: 'You have a direct tailwind in a jet stream and enter CAT. What is the best action?', a: ['Change the flight level or the course', 'Hold on, you will be out in a minute', 'Reverse course', 'Wait for the temperature to change'], c: 0, why: 'Along the jet the zone can be hundreds of miles long, but it is shallow and narrow.' } },
  { t: 'Belts, speed, report', s: 'What the crew does', labels: ['A321neo'],
    set: { mode: 'ride', view: 'side', rc: 'fall', way: 'hold', t: 42, seeR: 'eyes' },
    b: `<p>On 28 December 1997 a Boeing 747 cruised at FL 310 over the Pacific. In clear air the load went to <b>1.8 g</b> and within seconds to <b>−0.8 g</b>. One passenger without a belt died, about 100 people were injured.</p>
<p>So the first step is always the same: <b>belts on</b>, for passengers and cabin crew.</p>
<ul><li>Severe turbulence: fly the <b>turbulence penetration speed</b> from the QRH. It keeps margin to the stall and to the load limits.</li><li>Leave the autopilot on as long as it does its job. Do not chase the altitude and do not use the rudder.</li><li><b>Report</b> it: position, level, time, intensity, aircraft type. The next crew needs it.</li></ul>`,
    acts: [['seeR:eyes', 'Clear sky'], ['seeR:smoke', 'Air made visible'], ['t:42', 'Before the front'], ['t:55', 'Worst part']],
    x: 'Severe turbulence: belts, penetration speed, avoid large control inputs, report as a special air-report. A SIGMET warns others.',
    q: { q: 'What is the turbulence penetration speed for?', a: ['Margin to the stall in gusts and to the structural limits', 'Leaving the area as fast as possible', 'Saving fuel in bumpy air', 'Keeping the cabin quiet'], c: 0, why: 'Too slow, a gust can stall the wing. Too fast, a gust can overload the structure.' } },
  { t: 'More of it than before', s: 'Climate and CAT', labels: ['CAT', 'Jet core'],
    set: { mode: 'jet', view: 'all', cat: true, core: 130 },
    b: `<p>Over a typical point of the North Atlantic, <b>severe CAT</b> lasted 17.7 hours a year in 1979 and <b>27.4 hours</b> in 2020: 55 % more. Moderate CAT grew by 37 %.</p>
<p>The air at the ground warms, but at cruise level it is the <b>temperature contrast</b> across the jet that grows. More contrast means more shear.</p>
<ul><li>Raise the core speed step by step and watch the red zone.</li><li>Severe CAT is still rare. But a loose belt is a bad idea at any time.</li></ul>`,
    acts: [['core:110', '110 kt'], ['core:130', '130 kt'], ['core:150', '150 kt'], ['core:180', '180 kt']],
    x: 'Not an exam topic yet, but good to know: study by the University of Reading, 2023, based on weather data from 1979 to 2020.',
    q: { q: 'Why does a warmer climate lead to more CAT at cruise level?', a: ['The temperature contrast across the jet grows there, and with it the shear', 'Warm air is always turbulent', 'There are more aircraft', 'The tropopause disappears'], c: 0, why: 'The wind shear follows from the horizontal temperature contrast at cruise level.' } },
];
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'jetstream', open: openLesson, act, isActive }); }
function openLesson(k) {
  const s = LESSONS.filter(l => l.t)[k].set; S.quiz = null; Object.assign(S, JSON.parse(JSON.stringify(DEF))); for (const n in DEF) if (s[n] !== undefined) S[n] = JSON.parse(JSON.stringify(s[n]));
  S.play = s.play !== false; calc(); if (s.mode !== 'jet') S.tt[s.mode] = s.t || 0; setMode(s.mode, s.view); syncUi();
}
const TAB1 = { type: 'jet', core: 'jet', bend: 'jet', sec: 'jet', cat: 'jet', trop: 'jet', cir: 'jet', river: 'jet', probe: 'jet', cut: 'jet', shear: 'billow', lapse: 'billow', see: 'billow', lvl: 'billow', prof: 'billow', rc: 'ride', way: 'ride', seeR: 'ride' };
const BOOL = ['cat', 'trop', 'cir', 'river', 'prof'], NUMK = ['core', 'bend', 'shear', 'lapse', 'cut'];
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); syncUi(); return; }
  if (k === 't') { if (S.mode === 'jet') return; S.tt[S.mode] = +v; S.play = S.mode === 'ride' || +v === 0; if (S.mode === 'ride' && S.way === 'ask' && +v / 100 >= RD.dec.u) S.way = 'hold'; syncUi(); return; }
  if (TAB1[k] && S.mode !== TAB1[k]) setMode(TAB1[k]);
  if (k === 'probe') { S.probe = v.split(',').map(Number); if (cutNow() < -80) S.cut = -45; } else if (BOOL.includes(k)) S[k] = v === '1'; else S[k] = NUMK.includes(k) ? +v : v;
  if (k === 'type') { S.core = JS.TYPES[v].core; S.probe = null; if (v === 'east') S.bend = 0; go(S.view); }
  if (k === 'bend') { if (S.bend && S.type === 'east') { S.type = 'polar'; S.core = JS.TYPES.polar.core; } go(S.view); }
  if (k === 'shear' || k === 'lapse') { S.tt.billow = 0; S.play = true; if (S.see === 'eyes') S.see = 'smoke'; }
  if (k === 'rc') { S.way = 'ask'; calc(); S.tt.ride = Math.max(0, RD.dec.u * 100 - 14); S.play = true; go(S.view); }
  if (k === 'way') { calc(); S.tt.ride = v === 'ask' ? Math.max(0, RD.dec.u * 100 - 14) : RD.dec.u * 100 + (asked() ? 0.6 : -1); S.play = true; }
  syncUi();
}
const asked = () => Math.abs(S.tt.ride - RD.dec.u * 100) < 2;
function isActive(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1); if (k === 'tab' || k === 't') return false; if (k === 'view') return S.view === v;
  if (k === 'probe') return !!S.probe && S.probe.join() === v; if (BOOL.includes(k)) return S[k] === (v === '1'); return String(S[k]) === v;
}
