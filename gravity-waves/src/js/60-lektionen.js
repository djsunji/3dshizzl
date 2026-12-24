// Lektionen (Englisch, EASA-Begriffe): Watch · Try it · Exam tip · Question. set stellt Lage, Zeit und Ansicht ein.
const LESSONS = [
  { g: 'The spring in the air' },
  { t: 'Push the air upwards', s: 'Stable air swings back', labels: ['Air parcel', 'Level of rest'],
    set: { mode: 'os', lap: 'iso', w0: 0, t: 0, play: true },
    b: `<p>Something pushes a parcel of air 2,600 ft up, for example a hill. Watch the glass ball after the push.</p>
<ul><li>On the way up it cools by <b>3 °C per 1,000 ft</b>. The air around it does not cool that fast.</li><li>So the parcel is colder and heavier than the air next to it. <b>Gravity</b> pulls it back.</li><li>It shoots past its level of rest, becomes too warm and rises again.</li></ul>
<p>Stable air behaves like a <b>spring</b>. This is why the result is called a gravity wave.</p>`,
    acts: [['t:0', 'Watch from the start'], ['lap:inv', 'Inversion'], ['lap:iso', 'Isothermal'], ['lap:isa', 'ISA']],
    x: 'In <b>stable</b> air a displaced parcel returns to its level and <b>oscillates</b> around it. The force is gravity.',
    q: { q: 'A parcel is lifted in stable, dry air. What happens after the push ends?', a: ['It sinks back and swings around its original level', 'It stays at the new level', 'It keeps rising faster and faster', 'It mixes at once with the air around it'], c: 0, why: 'It is colder than its surroundings, so gravity pulls it back.' } },
  { t: 'No spring, no wave', s: 'Neutral and unstable air', labels: ['Air parcel', 'Level of rest'],
    set: { mode: 'os', lap: 'dry', w0: 0, t: 0, play: true },
    b: `<p>Now the air around the parcel cools with height just as fast as the parcel does.</p>
<ul><li><b>Dry adiabatic</b> layer: the parcel always has the temperature of its surroundings. No force brings it back.</li><li><b>Superadiabatic</b> layer: the lifted parcel is even warmer than the air. It accelerates away.</li></ul>
<p>In both cases there is <b>no swing</b>, and so no gravity wave.</p>`,
    acts: [['lap:dry', 'Dry adiabatic'], ['lap:sup', 'Superadiabatic'], ['lap:iso', 'Stable again']],
    x: 'Gravity waves need <b>stable air</b>. In neutral or unstable air a push gives no oscillation.',
    q: { q: 'In which layer can a gravity wave exist?', a: ['In a stable layer or inversion', 'In a superadiabatic layer', 'In a layer with a dry adiabatic lapse rate', 'Only inside a cumulonimbus'], c: 0, why: 'Only stable air pulls the parcel back to its level.' } },
  { t: 'The swing becomes a wave', s: 'Wavelength = wind × period', labels: ['Air parcel', 'One wavelength'],
    set: { mode: 'os', lap: 'iso', w0: 40, t: 0, play: true },
    b: `<p>The parcel still swings up and down. But now a wind of 40 kt carries it along. Its path draws a <b>wave</b> into the sky.</p>
<ul><li>In this layer one swing takes about 5.7 minutes.</li><li>In that time 40 kt carry the parcel <b>7 km</b>. That is the wavelength.</li><li>Half the wind gives half the wavelength. A softer spring gives a longer one.</li></ul>`,
    acts: [['w0:20', '20 kt'], ['w0:40', '40 kt'], ['lap:inv', 'Inversion'], ['lap:iso', 'Isothermal'], ['lap:isa', 'ISA']],
    x: 'Wavelength = <b>wind speed × period of the swing</b>. More wind or less stability makes the waves <b>longer</b>.',
    q: { q: 'The wind doubles and the stability stays the same. What happens to the wavelength?', a: ['It doubles', 'It halves', 'It stays the same', 'The wave disappears'], c: 0, why: 'The period is the same, but the wind carries the parcel twice as far.' } },
  { g: 'Waves behind the mountains' },
  { t: 'The cloud that stands still', s: 'Wind blows through a lenticular', labels: ['Lenticular cloud'],
    set: { mode: 'mw', view: 'gnd', kt: 40, wet: 'wet', show: 'none', play: true },
    b: `<p>You stand in the Owens Valley in California, behind the Sierra Nevada. A smooth, lens-shaped cloud hangs in the sky and does not move, although a gale blows up there.</p>
<ul><li>The wave stands still behind the ridge. The <b>air flows through it</b>.</li><li>On the way up to the wave crest, the vapour condenses: the front edge of the cloud.</li><li>Behind the crest the air sinks and warms: the cloud evaporates.</li></ul>
<p>In the section you see the airflow through the cloud.</p>`,
    acts: [['view:gnd', 'From the valley'], ['view:sky', 'From the air'], ['flow:side', 'Section with airflow']],
    x: 'Altocumulus <b>lenticularis</b> marks the crest of a mountain wave. It is <b>stationary</b>, and it says nothing about a calm wind.',
    q: { q: 'A lenticular cloud does not move for an hour. What does this tell you?', a: ['It marks the crest of a standing wave in a strong wind', 'The wind at its height is calm', 'The air there is unstable', 'It is a thin cirrus in front of a warm front'], c: 0, why: 'It forms at its upwind edge and evaporates at its downwind edge all the time.' } },
  { t: 'Three ingredients', s: 'What a mountain wave needs', labels: ['Wind', 'Sierra Nevada'],
    set: { mode: 'mw', view: 'side', kt: 20, wet: 'some', show: 'flow', play: true },
    b: `<p>The ridge gives the push. Whether a wave follows depends on the air. Raise the wind step by step.</p>
<ul><li><b>Wind across the ridge</b>: at least about 15 to 20 kt at the crest, and it should increase with height.</li><li>Direction <b>within about 30°</b> of the perpendicular.</li><li>A <b>stable layer</b> at and above the crest.</li></ul>`,
    acts: [['kt:10', '10 kt'], ['kt:20', '20 kt'], ['kt:40', '40 kt'], ['kt:60', '60 kt'], ['air:none', 'Unstable air'], ['air:trap', 'Stable layer']],
    x: 'Mountain waves: wind of <b>20 kt or more</b> nearly <b>perpendicular</b> to the ridge, increasing with height, and a <b>stable layer</b> above the crest.',
    q: { q: 'Which conditions favour strong mountain waves?', a: ['30 kt across the ridge, stable layer at crest height', '30 kt along the ridge, stable air', 'Calm wind and an inversion in the valley', '30 kt across the ridge, unstable air up to 30,000 ft'], c: 0, why: 'Push, direction and spring must all fit.' } },
  { t: 'Waves in a cage', s: 'Trapped lee waves', labels: ['Lenticular cloud', 'Rotor cloud', 'Wind'],
    set: { mode: 'mw', view: 'side', kt: 40, wet: 'some', show: 'flow', play: true },
    b: `<p>Above the stable layer the wind becomes much stronger. The upper air cannot swing along and throws the wave back down.</p>
<ul><li>The energy stays in the lower layer. The wave repeats <b>many times</b> downwind.</li><li>The crests stand above each other, the wave does not lean.</li><li>More wind makes the waves longer <b>and</b> higher.</li></ul>`,
    acts: [['kt:30', '30 kt'], ['kt:40', '40 kt'], ['kt:50', '50 kt'], ['view:sky', 'From the air'], ['view:side', 'Section']],
    x: '<b>Trapped</b> lee waves: stable layer near the crest and a <b>strong increase of wind</b> above it. They can reach far downwind of the ridge.',
    q: { q: 'What traps lee waves in the lower layers?', a: ['Much stronger wind and less stability above', 'A cumulonimbus above the ridge', 'A calm layer at the tropopause', 'Heavy snow on the ridge'], c: 0, why: 'The air above cannot swing at the period of the wave, so the energy stays below.' } },
  { t: 'Waves that go up', s: 'Vertical propagation and breaking', labels: ['Wave breaks', 'Wind'],
    set: { mode: 'mw', view: 'side', kt: 50, air: 'vert', wet: 'some', show: 'flow', play: true },
    b: `<p>Here the wind hardly increases with height and the air is stable everywhere. Nothing stops the wave.</p>
<ul><li>Its energy travels <b>upwards</b>, right over the mountain. The wave <b>leans into the wind</b>.</li><li>The thin air up there lets it grow. At last the layers topple over: the wave <b>breaks</b>.</li><li>The result is severe turbulence, usually between <b>20,000 and 39,000 ft</b>, often without any cloud.</li></ul>`,
    acts: [['kt:30', '30 kt'], ['kt:50', '50 kt'], ['kt:60', '60 kt'], ['air:trap', 'Compare: trapped'], ['air:vert', 'Going up']],
    x: '<b>Vertically propagating</b> waves tilt upwind with height and can <b>break</b> below the tropopause. That is clear air turbulence for jets.',
    q: { q: 'Where is severe turbulence from breaking mountain waves most likely?', a: ['Between about 20,000 and 39,000 ft', 'Only below the ridge', 'Only inside lenticular clouds', 'Above 60,000 ft only'], c: 0, why: 'The wave grows on its way up and usually breaks in the upper troposphere.' } },
  { t: 'The rotor', s: 'The dangerous part near the ground', labels: ['Rotor', 'Rotor cloud'],
    set: { mode: 'mw', view: 'side', kt: 50, wet: 'some', show: 'flow', play: true },
    b: `<p>Look below the first wave crests. There the air tumbles in a horizontal roll, marked in orange.</p>
<ul><li>The rotor lies at about ridge height and below. At the ground the wind can blow <b>towards the mountain</b>.</li><li>Expect it within <b>20 NM</b> on the lee side.</li><li>Turbulence can be severe to extreme. No aircraft type is safe there.</li></ul>
<p>With less wind the rotor fades.</p>`,
    acts: [['kt:30', '30 kt'], ['kt:50', '50 kt'], ['show:lift', 'Up and down'], ['show:flow', 'Airflow'], ['view:gnd', 'From the valley']],
    x: 'The <b>rotor</b> sits below the crest of the lee wave, near ridge height, and brings the <b>most dangerous turbulence</b> of the whole system.',
    q: { q: 'Where do you expect the rotor?', a: ['On the lee side, below the wave crest, about ridge height or lower', 'On the windward side at valley level', 'Inside the lenticular cloud', 'Directly at the tropopause'], c: 0, why: 'The air tumbles below the first wave crests behind the ridge.' } },
  { t: 'Reading the clouds', s: 'Cap, lens and rotor cloud', labels: ['Cap cloud', 'Lenticular cloud', 'Rotor cloud'],
    set: { mode: 'mw', view: 'sky', kt: 50, wet: 'wet', show: 'none', play: true },
    b: `<p>Three clouds draw the invisible wave for you.</p>
<ul><li><b>Cap cloud</b>: lies on the crest and flows down the lee side like a waterfall. Strong downdraughts there.</li><li><b>Lenticular</b>: smooth edges mean smooth flow. <b>Ragged</b> edges mean turbulence.</li><li><b>Rotor cloud</b>: looks like a harmless cumulus in a line along the ridge. Stay away from it and from the air below.</li></ul>`,
    acts: [['view:sky', 'From the air'], ['view:gnd', 'From the valley'], ['view:side', 'Section'], ['wet:some', 'Drier'], ['wet:wet', 'Moist']],
    x: 'Order from the ridge downwind: <b>cap cloud, rotor cloud below, lenticular above</b>. The harmless-looking rotor cloud is the worst of them.',
    q: { q: 'A line of ragged cumulus stands below a lenticular, parallel to the ridge. What is it?', a: ['A rotor cloud with severe turbulence', 'Fair-weather cumulus, good for a flight below', 'A squall line', 'Fog rising from the valley'], c: 0, why: 'It turns in the rotor under the wave crest.' } },
  { t: 'When the sky stays empty', s: 'Dry air hides the wave', labels: ['Rising air', 'Sinking air'],
    set: { mode: 'mw', view: 'side', kt: 50, wet: 'dry', show: 'lift', play: true },
    b: `<p>The same wind and the same wave as before, but the air is dry. Not one cloud warns you.</p>
<ul><li>Green air rises, red air sinks, orange is turbulent.</li><li>In this example more than <b>1,500 ft/min</b> downwards are waiting behind the ridge.</li><li>Clues without clouds: ridge wind in the forecast, stable layer in the sounding, big QNH difference across the mountains. Over the Alps <b>more than 5 to 8 hPa</b> mean clear wave activity.</li></ul>`,
    acts: [['wet:dry', 'Dry'], ['wet:some', 'Moist layers'], ['show:lift', 'Up and down'], ['show:none', 'As the eye sees it']],
    x: '<b>No cloud does not mean no wave.</b> Without enough moisture, waves, rotor and severe turbulence are invisible.',
    q: { q: 'No lenticular clouds are visible, 45 kt blow across the ridge, the air is stable. What do you conclude?', a: ['A strong wave is possible, the air is only too dry for clouds', 'There is no wave', 'The wave exists only above the tropopause', 'The rotor is harmless without clouds'], c: 0, why: 'The clouds only make the wave visible. They do not cause it.' } },
  { t: 'The angle of the wind', s: 'Only the part across the ridge counts', labels: ['Wind', 'Sinking air'],
    set: { mode: 'mw', view: 'side', kt: 40, ang: 0, wet: 'some', show: 'lift', play: true },
    b: `<p>The wind stays at 40 kt, only its direction changes. Watch the wave become weaker.</p>
<ul><li>At 30° off, 35 kt still blow across the ridge.</li><li>At 60° off, only <b>20 kt</b> are left. The wave becomes short and weak.</li></ul>`,
    acts: [['ang:0', 'Perpendicular'], ['ang:30', '30° off'], ['ang:60', '60° off']],
    x: 'Component across the ridge = <b>wind × cos of the angle</b> from the perpendicular. Within 30° it is still at least 87 %.',
    q: { q: '40 kt blow at 60° to the perpendicular of the ridge. How much blows across it?', a: ['20 kt', '35 kt', '40 kt', '10 kt'], c: 0, why: '40 kt × cos 60° = 20 kt.' } },
  { g: 'Crossing the ridge' },
  { t: 'The descent you did not order', s: 'From the lee side into the wind', labels: ['Rotor below'],
    set: { mode: 'xr', view: 'chase', kt: 50, ft: 15000, cut: 90, t: 215, play: true },
    b: `<p>A Diamond DA42 flies towards the Sierra Nevada, against 50 kt of wind. It plans to cross at 15,000 ft.</p>
<ul><li>First the wave lifts it. That feels like an advantage.</li><li>Just before the ridge comes the <b>sinking side</b>. Both engines give full power, and still it loses about 1,000 ft.</li><li>Because of the headwind it stays in the sinking air for a <b>long time</b>.</li></ul>`,
    acts: [['t:0', 'Watch from the start'], ['view:side', 'Section'], ['kt:20', '20 kt'], ['kt:50', '50 kt']],
    x: 'Approaching from the <b>lee side</b> is the critical direction: the strongest downdraught lies <b>directly before the ridge</b>, and the headwind keeps you in it.',
    q: { q: 'Which way over a ridge is the most critical in wave conditions?', a: ['Against the wind, coming from the lee side', 'With the wind, coming from the windward side', 'Along the windward side', 'All are equal'], c: 0, why: 'You meet the downdraught before the ridge, low, slow over the ground and with rising terrain ahead.' } },
  { t: 'How much height is enough?', s: 'Margin above the highest terrain', labels: ['Rotor', 'Sinking air'],
    set: { mode: 'xr', view: 'side', kt: 50, ft: 14000, cut: 90, t: 215, play: true },
    b: `<p>The same flight at different altitudes. Compare the lowest height above the ground in the tab Fly.</p>
<ul><li>At 14,000 ft you fly close to the rotor and pass the ridge with little left.</li><li>At 18,000 ft the climb reserve is smaller, but there is far more air below you.</li><li>Recommended in waves: <b>5,000 to 8,000 ft</b> above the highest terrain.</li></ul>
<p>Over the 14,000 ft peaks here a DA42 cannot do that. The right answer is then: another route or another day.</p>`,
    acts: [['ft:14000', '14,000 ft'], ['ft:16000', '16,000 ft'], ['ft:18000', '18,000 ft'], ['tab:fl', 'All settings']],
    x: 'In expected mountain waves cross <b>at least 5,000 ft above</b> the highest terrain. If the aircraft cannot do that, <b>do not cross</b>.',
    q: { q: 'Strong waves are forecast, your aircraft can only reach 2,000 ft above the ridge. What do you do?', a: ['Choose another route or wait', 'Cross with full power as quickly as possible', 'Fly just below the ridge to avoid the wave', 'Cross right under the rotor cloud'], c: 0, why: 'A downdraught can exceed the climb performance of the aircraft.' } },
  { t: 'Keep a way out', s: 'Approach at 45° and turn early', labels: ['Rotor below'],
    set: { mode: 'xr', view: 'air', kt: 50, ft: 15000, cut: 45, t: 380, play: true },
    b: `<p>This time the DA42 meets the ridge at an angle. If the air sinks, a short turn is enough to reach lower ground.</p>
<ul><li>Straight on you would need a turn of about 180° in front of the slope.</li><li>At <b>45°</b> about 90° bring you away from the ridge.</li><li>The price: you stay in the wave for longer.</li></ul>
<p>Press Turn back before the crest and watch.</p>`,
    acts: [['turn:1', 'Turn back now'], ['turn:0', 'Continue'], ['cut:90', 'Straight on'], ['cut:45', 'At 45°']],
    x: 'Approach a ridge from the lee at <b>30° to 45°</b>. Then a small turn takes you to lower ground.',
    q: { q: 'Why do you approach a ridge at an angle of 45°?', a: ['Because a smaller turn is enough to escape', 'Because it is the shortest way across', 'Because the downdraught is weaker at 45°', 'Because the QNH is then correct'], c: 0, why: 'From a slanting path you are clear of the slope after roughly a quarter turn.' } },
  { t: 'What the report says', s: 'SEV MTW and MOD MTW', labels: ['Sinking air'],
    set: { mode: 'mw', view: 'side', kt: 20, wet: 'some', show: 'lift', play: true },
    b: `<p>Meteorological offices judge a mountain wave by its <b>downdraught</b>. Watch the line Report while the wind increases.</p>
<ul><li><b>MOD MTW</b>: 350 to 600 ft/min downwards, or moderate turbulence. It goes into an AIRMET.</li><li><b>SEV MTW</b>: <b>600 ft/min</b> (3 m/s) or more downwards, or severe turbulence. It is a reason for a <b>SIGMET</b>.</li></ul>
<div class="met">LECM SIGMET 2 VALID 101100/101500 LECM- LECM MADRID FIR SEV MTW FCST N OF N40 FL080/250 STNR NC=</div>
<p>The message above is an invented example.</p>`,
    acts: [['kt:20', '20 kt'], ['kt:30', '30 kt'], ['kt:50', '50 kt']],
    x: '<b>SEV MTW</b> in a SIGMET: downdraught of <b>3 m/s (600 ft/min) or more</b> and/or severe turbulence. STNR = stationary.',
    q: { q: 'What does SEV MTW in a SIGMET mean?', a: ['Severe mountain wave, 600 ft/min or more downwards', 'Severe thunderstorm over mountains', 'Several mountain towers without lights', 'Severe icing in mountain waves'], c: 0, why: 'MTW stands for mountain wave, SEV for severe.' } },
  { t: 'Aircraft that came too close', s: 'Fuji 1966, Anchorage 1993', labels: ['Rotor', 'Rotor cloud'],
    set: { mode: 'mw', view: 'side', kt: 60, wet: 'dry', show: 'flow', play: true },
    b: `<p>Waves and rotors have broken large jets.</p>
<ul><li><b>5 March 1966, BOAC 911</b>: a Boeing 707 broke up at about 16,000 ft near Mount Fuji on a clear day with strong wind. All 124 people on board died.</li><li><b>31 March 1993, Anchorage</b>: a Boeing 747 lost its number 2 engine at about 2,000 ft in severe turbulence on the lee side of mountains. The crew landed safely.</li></ul>
<p>The section shows such a day: strong wind, rotor and no clouds.</p>
<ul><li>In an encounter: <b>turbulence penetration speed</b>, wings level, accept altitude changes, tell ATC.</li></ul>`,
    acts: [['show:flow', 'Airflow'], ['show:lift', 'Up and down'], ['wet:wet', 'With moisture']],
    x: 'In severe turbulence: <b>turbulence penetration speed</b>, hold the attitude, <b>do not chase the altitude</b>, report to ATC.',
    q: { q: 'You suddenly meet severe wave turbulence. What comes first?', a: ['Set turbulence penetration speed and hold the attitude', 'Hold the altitude exactly with large elevator inputs', 'Accelerate to VMO to leave quickly', 'Descend below the ridge'], c: 0, why: 'The right speed protects the structure, and large inputs would add more load.' } },
  { g: 'The Morning Glory' },
  { t: 'A cloud without an end', s: 'What the Morning Glory is', labels: ['First roll', 'Travels this way'],
    set: { mode: 'mg', view: 'air', t: 500, play: true },
    b: `<p>Sunrise in the north of Australia. A cloud like a giant tube rolls over the savanna, from one horizon to the other.</p>
<ul><li>Up to <b>1,000 km</b> long, 1 to 2 km high, its base often only a few hundred feet above the ground.</li><li>It travels at <b>20 to 40 kt</b>, mostly towards the southwest.</li><li>Often several rolls follow each other, here every <b>10 km</b>.</li></ul>
<p>It is the same spring as behind the mountains. But this wave <b>travels</b>.</p>`,
    acts: [['view:air', 'From the air'], ['view:high', 'All rolls'], ['view:cut', 'Section']],
    x: 'The <b>Morning Glory</b> is a <b>roll cloud</b> on a travelling gravity wave (an undular bore), typical in the Gulf of Carpentaria from September to November.',
    q: { q: 'What is the Morning Glory?', a: ['A roll cloud on a gravity wave that travels along an inversion', 'The shelf cloud of a thunderstorm', 'A contrail that spreads out', 'A stationary lenticular cloud'], c: 0, why: 'It moves, it has no thunderstorm, and it lives on the inversion.' } },
  { t: 'Born over Cape York', s: 'Two sea breezes meet', labels: ['East coast sea breeze', 'West coast sea breeze', 'Morning Glory', 'Burketown'],
    set: { mode: 'or', view: 'map', t: 15, play: true },
    b: `<p>Follow one night on the map, from the afternoon to the next morning.</p>
<ul><li>By day a <b>sea breeze</b> blows inland from both coasts of the peninsula.</li><li>In the evening they meet near the west coast. The stronger one from the east runs into the other.</li><li>The shock starts a <b>wave</b> on the cool, stable layer that has formed near the surface.</li><li>It crosses the Gulf during the night and reaches Burketown around sunrise.</li></ul>`,
    acts: [['t:15', 'Afternoon'], ['t:20.8', 'They meet'], ['t:30.2', 'Morning']],
    x: 'Origin: the <b>sea breezes</b> of both coasts of the Cape York Peninsula <b>collide</b> in the evening. The wave arrives in the early morning.',
    q: { q: 'What starts most Morning Glories?', a: ['Two sea breeze fronts that meet over Cape York', 'A volcanic eruption', 'A tropical cyclone', 'A cold front from Antarctica'], c: 0, why: 'The collision in the evening pushes the stable layer up.' } },
  { t: 'The inversion carries it', s: 'A wave guide close to the ground', labels: ['Top of the inversion', 'First roll'],
    set: { mode: 'mg', view: 'cut', t: 600, play: true },
    b: `<p>The orange line is the top of the cool night air. The wave runs along it like a swell on the sea.</p>
<ul><li>On 4 October 1979 the stable layer was about <b>2,100 ft</b> deep.</li><li>Take it away and the wave has nothing to run on.</li><li>When the sun heats the ground, the inversion disappears. Over land the Morning Glory rarely survives the <b>late morning</b>.</li></ul>`,
    acts: [['inv:630', '2,100 ft deep'], ['inv:270', '900 ft deep'], ['inv:0', 'No inversion']],
    x: 'The low <b>inversion</b> is the wave guide. <b>Heating after sunrise</b> destroys it, and the roll cloud dissolves.',
    q: { q: 'Why does the Morning Glory usually disappear during the morning?', a: ['Heating removes the surface inversion', 'The jet stream blows it away', 'It rains out', 'The Coriolis force stops it'], c: 0, why: 'Without the stable layer there is nothing the wave can travel on.' } },
  { t: 'New in front, gone at the back', s: 'How the roll travels', labels: ['Air rises', 'Air sinks'],
    set: { mode: 'mg', view: 'cut', t: 300, play: true },
    b: `<p>Follow one single dot of air. The cloud moves on, but the air stays almost where it was.</p>
<ul><li>In front, air <b>rises</b>, cools and condenses. The front is smooth.</li><li>At the back the air <b>sinks</b> and warms. The cloud frays and evaporates.</li><li>So the cloud is built anew all the time. It looks as if it were rolling backwards.</li></ul>`,
    acts: [['t:300', 'Again'], ['mwet:0', 'Without cloud'], ['mwet:1', 'With cloud'], ['view:air', 'From the air']],
    x: 'The wave travels, <b>the air does not travel with it</b>. Updraught at the <b>leading</b> edge, downdraught at the <b>trailing</b> edge.',
    q: { q: 'Where does the air rise in a Morning Glory?', a: ['Ahead of the leading edge', 'Behind the trailing edge', 'Along the whole cloud base', 'Only at its two ends'], c: 0, why: 'The wave lifts the air in front of its crest, and there the cloud forms.' } },
  { t: 'Ten minutes at Burketown', s: 'Wind, pressure, then calm again', labels: ['Windsock', 'Gust front', 'First roll'],
    set: { mode: 'mg', view: 'gnd', t: 960, play: true },
    b: `<p>You stand next to a Cessna 172 at Burketown. It is ten past six in the morning, no wind. Watch the windsock and the pressure curve.</p>
<ul><li>The pressure jumps up by about <b>1 hPa</b> within minutes.</li><li>The wind comes suddenly from the <b>northeast</b>, with gusts above 20 kt.</li><li>The roll passes low overhead. After <b>5 to 10 minutes</b> it is over, until the next one.</li><li>The temperature hardly changes, and it does not rain.</li></ul>`,
    acts: [['t:960', 'Before the front'], ['t:1165', 'Roll overhead'], ['t:2060', 'Second roll'], ['view:air', 'From the air']],
    x: 'Passage: <b>sudden pressure rise, short squall with wind shear</b>, low cloud. Little change in temperature, unlike a cold front.',
    q: { q: 'What do you notice at the ground when a Morning Glory passes?', a: ['Sudden wind and a pressure jump for a few minutes', 'A steady fall in pressure for hours', 'Heavy hail', 'A drop in temperature of 15 °C'], c: 0, why: 'The wave lifts the cool layer. Its weight raises the pressure, and the air under the crest moves with the wave.' } },
  { t: 'Which runway now?', s: 'Landing while the front arrives', labels: ['Runway', 'Cessna 172'],
    set: { mode: 'ld', view: 'chase', rwy: '03', when: 'final', t: 6, play: true },
    b: `<p>At the runway it is still calm. You are on final in a Cessna 172, and the wave arrives now. Both directions cross its front close to the ground.</p>
<ul><li><b>Runway 03</b>: you fly into the squall. Within seconds you have <b>20 kt of headwind</b>. The airspeed jumps up and the aircraft climbs above the glide path. Then the gusts pull at it.</li><li><b>Runway 21</b>: you come from behind the front, with 20 kt of <b>tailwind</b> and a steep approach. Near the runway the tailwind stops suddenly, and you float.</li><li>Both are <b>wind shear</b>. It is best to land well before the wave, or to wait until it has passed.</li></ul>`,
    acts: [['rwy:03', 'Runway 03'], ['rwy:21', 'Runway 21'], ['dec:ga', 'Go around now'], ['when:before', 'Front far away'], ['when:after', 'After it has passed'], ['when:final', 'On final']],
    x: 'A wave front near the aerodrome means <b>low-level wind shear</b>. More headwind or less tailwind: airspeed <b>rises</b>. Less headwind or more tailwind: airspeed <b>falls</b>. Go around early or wait.',
    q: { q: 'On final you fly from calm air into a sudden 20 kt headwind. What happens first?', a: ['The airspeed rises and the aircraft goes above the glide path', 'The airspeed falls and the aircraft sinks below the glide path', 'The ground speed rises at once', 'Nothing, if the power stays the same'], c: 0, why: 'The aircraft keeps its speed over the ground for a moment, so the air meets it faster.' } },
  { t: 'Surfing the front', s: 'A glider on the Morning Glory', labels: ['Rising side', 'ASK 21'],
    set: { mode: 'gl', view: 'chase', pos: 'front', t: 10, play: true },
    b: `<p>Every October glider pilots come to Burketown for this. An ASK 21 flies along the front of the cloud.</p>
<ul><li>Close <b>in front</b> of the roll the air rises smoothly, here faster than the glider sinks. The lift goes on for hundreds of kilometres.</li><li><b>Above the crest</b> there is no lift.</li><li><b>Behind</b> the cloud the air sinks. There the flight ends in the savanna.</li></ul>`,
    acts: [['pos:front', 'In front'], ['pos:top', 'Above the crest'], ['pos:back', 'Behind'], ['view:air', 'From the front']],
    x: 'Smooth lift lies on the <b>side towards which the wave travels</b>. In a mountain wave it is the <b>upwind side of the lenticular</b>.',
    q: { q: 'Where does a glider find lift at a Morning Glory?', a: ['Just ahead of the leading edge', 'Behind the trailing edge', 'Inside the cloud base', 'Midway between two rolls'], c: 0, why: 'Ahead of the crest the air is still being lifted.' } },
  { t: 'The wave you cannot see', s: 'Dry bores around the world', labels: ['Windsock', 'Gust front'],
    set: { mode: 'mg', view: 'gnd', t: 960, mwet: false, play: true },
    b: `<p>The same morning, but the air is too dry for a cloud. Watch the windsock.</p>
<ul><li>The squall and the pressure jump arrive <b>out of a clear sky</b>.</li><li>Such waves also occur elsewhere, for example over the United States, Germany and the English Channel. Cool outflow from <b>thunderstorms</b> running into a night inversion can start them.</li><li>Clues: calm night with a strong inversion, sudden pressure jump in the METARs of neighbouring aerodromes, thin parallel lines on the satellite image.</li></ul>`,
    acts: [['t:960', 'Watch again'], ['mwet:1', 'With cloud'], ['mwet:0', 'Dry'], ['view:cut', 'Section']],
    x: 'Gravity waves on a low inversion can bring <b>wind shear and turbulence without any cloud</b>, most likely at night and in the early morning.',
    q: { q: 'Clear, calm morning with a strong inversion. The wind suddenly gusts to 22 kt, the pressure jumps by 1 hPa, no cloud is visible. What fits?', a: ['A gravity wave on the inversion, too dry for a cloud', 'A warm front', 'A faulty barometer', 'A mature thunderstorm overhead'], c: 0, why: 'The wave needs the inversion. The cloud is only there if the air is moist enough.' } },
];
const lessonItems = LESSONS.filter(l => l.t);
let LES = null, curLes = -1;
const DEF = { lap: 'iso', w0: 0, kt: 40, ang: 0, air: 'trap', wet: 'some', show: 'flow', ft: 15000, cut: 90, inv: 630, mwet: true, rwy: '03', when: 'final', pos: 'front' };
// Knöpfe in den Lektionen ändern eine Grösse und lassen den Rest im günstigen Fall, sonst sieht man den Unterschied nicht
function lesAct(g) { const [k, v] = g.split(':'); if (S.mode === 'mw' && k === 'air' && S.kt < 30) S.kt = 40; if (g === 'flow:side') { S.show = 'flow'; go('side'); syncUi(); return; } if (k === 'view' && S.mode === 'mw' && v !== 'side') S.show = curLes >= 0 && lessonItems[curLes].set.show === 'none' ? 'none' : S.show; act(g); }
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'gravity-waves', open: setupLesson, act: lesAct, isActive }); }
function setupLesson(k) { curLes = k; if (k < 0) return; const s = lessonItems[k].set; for (const n in DEF) S[n] = s[n] !== undefined ? s[n] : DEF[n]; TURN = null; GAT = null; S.turn = false; S.dec = 'none'; setMode(s.mode, s.t || 0, s.view, s.mode === 'mw' ? true : !!s.play); }
function openLesson(k) { if (k < 0) LES.list(); else LES.open(k, 0); }
const valOf = (k, v) => typeof DEF[k] === 'number' ? +v : typeof DEF[k] === 'boolean' ? v === '1' : v;
function isActive(c) { const [k, v] = c.split(':'); return k === 'view' ? S.view === v : k === 'turn' ? S.turn === (v === '1') && v === '1' : k === 'dec' ? S.dec === v : k in DEF ? S[k] === valOf(k, v) : false; }
// Knöpfe in den Lektionen und im Menü
function act(g) {
  const [k, v] = g.split(':'); if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'view') { go(v); if (LES) LES.refresh(); return; }
  // «Watch from the start» heisst: an den Anfang dieser Lektion, nicht an den Anfang der Lage
  if (k === 't') { const s = curLes >= 0 ? lessonItems[curLes].set : null; TURN = null; GAT = null; S.turn = false; S.dec = 'none'; S.t = v === '0' && s && s.mode === S.mode ? s.t || 0 : +v; S.play = true; restart(); return; }
  if (k === 'turn') { if (S.mode !== 'xr') return; if (v === '1') { TURN = null; const Q = cr(), lim = (Q.over || Q.T) - 60; if (S.t > lim) S.t = Math.max(0, lim - 60); TURN = S.t; } else TURN = null; S.turn = v === '1'; S.play = true; restart(); return; }
  if (k === 'dec') { if (S.mode !== 'ld') return; GAT = null; const p = ld().at(S.t); if (v === 'ga') { if (p.gr || p.y < 6) S.t = 12; GAT = S.t; } else S.t = 0; S.dec = v; S.play = true; restart(); return; }
  if (!(k in DEF)) return; S[k] = valOf(k, v);
  if (S.mode === 'os') { S.t = 0; S.play = true; } if (S.mode === 'xr') { TURN = null; S.turn = false; S.t = k === 'cut' && S.cut === 45 && S.kt >= 50 ? 380 : S.kt >= 50 ? 215 : 60; S.play = true; } if (S.mode === 'ld') { GAT = null; S.dec = 'none'; S.t = 4; S.play = true; } if (S.mode === 'gl') { S.t = 5; S.play = true; } if (S.mode === 'mg' && k === 'mwet' && S.view === 'gnd') { S.t = 960; S.play = true; }
  if (S.mode === 'os' || isFly() || S.mode === 'mg') restart(); else { if (S.mode === 'mw') go(S.view); changed(); syncUi(); if (LES) LES.refresh(); }
}
