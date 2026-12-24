// Lektionen: Watch · Try it · Exam tip · Question. «set» stellt Reiter, Zeit, Ort und Ansicht ein (alles andere fällt auf DEF zurück).
// Inhalt nach den EASA-Lernzielen 050 (Atmosphäre, Tropopause, Gewitter). Quellen stehen im README. Zahlen aus den Daten prüft pruefen.js.
const LESSONS = [
  { g: 'The lid on the weather' },
  { t: 'Where the weather ends', s: 'Two layers and a border', labels: ['Zurich', 'Here'],
    set: { mode: 'globe', view: 'all' },
    b: `<p>The air near the ground is the <b>troposphere</b>. It holds almost all the water vapour, and so almost all clouds and weather. Above it lies the <b>stratosphere</b>: dry, clear and calm in the vertical.</p>
<p>The border between them is the <b>tropopause</b>. The coloured surface shows how high it lies. Heights are stretched 64 times, or you would see no difference at all.</p>
<ul><li>Blue is low, red is high. Each white line is 1 km.</li><li>Tap the globe to read any place.</li></ul>`,
    acts: [['shell:0', 'Hide the tropopause'], ['shell:1', 'Show the tropopause'], ['view:all', 'Whole globe'], ['view:place', 'At the marker']],
    x: 'Troposphere: temperature falls with height, almost all weather. Tropopause: the border. Stratosphere: temperature steady or rising, stable and dry.',
    q: { q: 'Which layer holds almost all the water vapour and the weather?', a: ['The troposphere', 'The stratosphere', 'The tropopause itself', 'The mesosphere'], c: 0, why: 'Water vapour comes from the ground and rises only as far as the air can climb, which is up to the tropopause.' } },
  { t: 'Find it in the temperature', s: 'The WMO rule', labels: ['Zurich', 'Singapore', 'North Pole', 'New York', 'South Pole', 'Here'], vals: true,
    set: { mode: 'globe', view: 'place', card: 'prof' },
    b: `<p>You cannot see the tropopause, but a thermometer finds it. Climb and it gets colder, about <b>2 °C per 1,000 ft</b>. Then the cooling simply stops.</p>
<p>The rule of the WMO: the tropopause is the <b>lowest level</b> where the temperature falls by only <b>2 °C per km or less</b>, and stays like that on average for the next <b>2 km</b>.</p>
<ul><li>In the card the red line is the temperature here. The bend marks the tropopause.</li><li>Move the marker and watch the bend move.</li></ul>`,
    acts: [['pin:zrh', 'Zurich'], ['pin:sin', 'Singapore'], ['pin:pole', 'North Pole'], ['pin:jfk', 'New York']],
    x: 'WMO: lowest level where the lapse rate drops to 2 °C/km or less, and the average lapse rate to all levels within the next 2 km is not above 2 °C/km.',
    q: { q: 'A thin inversion at 3 km is only 500 m thick, above it cools normally again. Is this the tropopause?', a: ['No, the small lapse rate must last for 2 km', 'Yes, every inversion is a tropopause', 'Yes, if the air is dry', 'No, the tropopause always lies at 11 km'], c: 0, why: 'The rule needs an average lapse rate of 2 °C/km or less up to 2 km above the level. A thin inversion fails that test.' } },
  { t: 'Eleven kilometres is a model', s: 'ISA and the real air', labels: ['Zurich', 'Singapore', 'North Pole', 'New York', 'South Pole', 'Here'], vals: true,
    set: { mode: 'globe', view: 'place', pin: 'sin', card: 'prof' },
    b: `<p>The standard atmosphere has one fixed tropopause: <b>11 km</b> or <b>36,090 ft</b> at <b>−56.5 °C</b>. That is the dashed line in the card.</p>
<p>The real one almost never sits exactly there. In Singapore the air keeps cooling for another 5 to 6 km, so it ends far colder. Near the pole the cooling stops earlier.</p>
<ul><li>Compare the red line with the dashed one at each place.</li></ul>`,
    acts: [['pin:sin', 'Singapore'], ['pin:zrh', 'Zurich'], ['pin:pole', 'North Pole'], ['pin:sp', 'South Pole']],
    x: 'ISA tropopause: 11 km, 36,090 ft, −56.5 °C, 226 hPa. It is a fixed reference, not a forecast.',
    q: { q: 'What are height and temperature of the ISA tropopause?', a: ['36,090 ft and −56.5 °C', '36,090 ft and −80 °C', '26,000 ft and −56.5 °C', '52,000 ft and −50 °C'], c: 0, why: 'ISA cools by 1.98 °C per 1,000 ft from +15 °C to −56.5 °C, which is reached at 36,090 ft.' } },

  { g: 'High in the tropics, low at the poles' },
  { t: 'From the equator to the pole', s: 'Warm air is tall air', labels: ['Tropical tropopause', 'Polar tropopause', 'Troposphere'],
    set: { mode: 'globe', view: 'all', cut: true, wall: 'T', card: 'merid' },
    b: `<p>We cut the air open from pole to pole. The colours show temperature, the violet line is the tropopause.</p>
<p>Over the <b>equator</b> it lies at about <b>16 to 17 km</b>, near FL 550. Over the <b>poles</b> it lies at about <b>8 to 9 km</b>, below FL 300. The sun heats the tropics, warm air takes more room and strong convection pushes the border up.</p>
<ul><li>The card shows the same line, with FL 390 dashed: in the tropics an airliner always stays below, near the poles it flies above.</li></ul>`,
    acts: [['view:all', 'Whole globe'], ['view:place', 'Closer'], ['pin:zrh', 'Through Zurich'], ['pin:sin', 'Through Singapore']],
    x: 'Average height: about 8 to 9 km (26,000 to 30,000 ft) at the poles, 11 km at mid latitudes, 16 to 18 km (52,000 to 60,000 ft) at the equator.',
    q: { q: 'Where is the tropopause highest?', a: ['Over the equator', 'Over the poles', 'Over 45° latitude', 'It is the same everywhere'], c: 0, why: 'The warmest air column is the tallest. Heating and convection are strongest in the tropics.' } },
  { t: 'Coldest over the hottest place', s: 'The temperature at the border', labels: ['Singapore', 'North Pole', 'South Pole', 'Zurich', 'Here'],
    set: { mode: 'globe', view: 'all', pin: 'sin', col: 'T' },
    b: `<p>Now the colour shows the <b>temperature at the tropopause</b>. Violet is coldest. It is coldest over the <b>equator</b>, about <b>−80 °C</b>, and warmer towards the poles, about −45 to −60 °C.</p>
<p>That sounds wrong, but it follows from the height: in the tropics the air cools over 17 km, near the poles only over 8 or 9 km.</p>
<ul><li>In the winter dark the stratosphere cools too. Over the South Pole in July the tropopause is about as cold as in the subtropics.</li></ul>`,
    acts: [['pin:sin', 'Singapore'], ['pin:zrh', 'Zurich'], ['pin:pole', 'North Pole'], ['pin:sp', 'South Pole'], ['col:h', 'Colour: height'], ['col:T', 'Colour: temperature']],
    x: 'High tropopause = cold tropopause. Equator about −80 °C, poles about −50 °C. At the same level in the lower stratosphere it is warmer over the pole than over the equator.',
    q: { q: 'Where do you find the lowest temperature at the tropopause?', a: ['Over the equator', 'Over the North Pole', 'Over 50° latitude', 'It is −56.5 °C everywhere'], c: 0, why: 'The air cools with height all the way up to 16 or 17 km there. So the highest tropopause is the coldest.' } },
  { t: 'Summer lifts the lid', s: 'The year in one minute', labels: ['Yakutsk', 'Zurich', 'Singapore', 'Dubai', 'Here'],
    set: { mode: 'globe', view: 'all', pin: 'yak', card: 'season', play: true },
    b: `<p>The year runs. Watch the northern half: the tropopause <b>rises in summer</b> and <b>sinks in winter</b>, because the air below gets warmer and colder.</p>
<p>The change is largest over the <b>continents</b>, where summer and winter differ most. Over Singapore almost nothing happens. South of the equator it is the other way round.</p>
<ul><li>The curve in the card shows the height at the marker through the year.</li></ul>`,
    acts: [['pin:yak', 'Yakutsk, Siberia'], ['pin:zrh', 'Zurich'], ['pin:sin', 'Singapore'], ['pin:dub', 'Dubai'], ['m:0.5', 'January'], ['m:6.5', 'July']],
    x: 'The tropopause is higher in summer than in winter. The seasonal change is small near the equator and large at middle and high latitudes.',
    q: { q: 'When is the tropopause highest over Europe?', a: ['In summer', 'In winter', 'In spring', 'It does not change'], c: 0, why: 'Warm air takes more room, so the whole layer is taller in summer.' } },
  { t: 'It does not slope, it breaks', s: 'Jet streams at the steps', labels: ['Break', 'Troposphere', 'Stratosphere'],
    set: { mode: 'globe', view: 'place', cut: true, wall: 'U', lon: 140, lat: 38, card: 'merid' },
    b: `<p>This cut goes through <b>Japan in January</b>. The tropopause does not fall evenly from the equator to the pole. It drops by several kilometres within a few degrees: this is a <b>tropopause break</b>.</p>
<p>The colours now show the west wind. Right at the break blows the <b>jet stream</b>. Both have the same cause: warm tall air next to cold short air.</p>
<ul><li>On single days the breaks are even sharper, near 30° and near 50 to 60°. There you find the subtropical and the polar front jet.</li></ul>`,
    acts: [['open:U', 'Wind'], ['open:T', 'Temperature'], ['view:all', 'Whole globe'], ['view:place', 'Closer'], ['jet:1', 'Mark the jets on the surface']],
    x: 'The tropopause is broken near the jet streams. High on the warm side, low on the cold side. Breaks are typical places for clear air turbulence.',
    q: { q: 'What do you usually find where the tropopause breaks?', a: ['A jet stream', 'Calm air', 'The centre of a surface high', 'The equator'], c: 0, why: 'A sharp change between warm and cold air makes both the step in the tropopause and the strong wind.' } },

  { g: 'Up and down with the weather' },
  { t: 'Warm bumps and cold dents', s: 'Storm Eunice, 18 February 2022', labels: ['Low tropopause', 'High tropopause'],
    set: { mode: 'globe', view: 'place', src: 'days', t: 8, lon: -10, lat: 48, card: 'merid' },
    b: `<p>So far you saw averages. This is one real night, when storm <b>Eunice</b> raced towards Britain. The surface is a landscape with mountains and craters.</p>
<p>Over <b>warm air</b> it bulges up to more than 14 km. Over the <b>cold air</b> behind the storm it drops to about 5 km, below FL 180. Both lie only about 2,000 km apart.</p>
<ul><li>The clouds are real too. Almost all of them stay under the surface.</li></ul>`,
    acts: [['day:8', '18 Feb, 00 UTC'], ['day:14', '21 Feb, 00 UTC'], ['when:15', 'July heat wave'], ['shell:0', 'Clouds only'], ['shell:1', 'With the tropopause']],
    x: 'Warm high (high at altitude): high and cold tropopause. Cold low (low at altitude): low and relatively warm tropopause.',
    q: { q: 'What does the tropopause look like over a deep trough filled with cold air?', a: ['Low and relatively warm', 'High and very cold', 'High and warm', 'It vanishes'], c: 0, why: 'A cold column is short. The cooling stops early, so the tropopause is low and not very cold.' } },
  { t: 'Eight days over Zurich', s: 'It moves every day', labels: ['Zurich'],
    set: { mode: 'globe', view: 'place', src: 'days', t: 0, play: true, card: 'merid' },
    b: `<p>Keep your eyes on the marker over Zurich. Within one week the tropopause there moves between about <b>8 km</b> and <b>13 km</b>, or FL 270 and FL 430.</p>
<p>So on one day your FL 350 is well below the tropopause, and on the next day well above it. That is why every flight needs the forecast of the day.</p>
<ul><li>Stop at the two days and read the values.</li></ul>`,
    acts: [['day:3', '15 Feb: low'], ['day:14', '21 Feb: high'], ['run:1', 'Run the week'], ['view:all', 'Whole globe']],
    x: 'At middle latitudes the tropopause can change by several thousand feet from day to day. The average height is only a rough guide.',
    q: { q: 'Why does the tropopause over Europe change so much from day to day?', a: ['Warm and cold air masses take turns', 'The sun moves', 'The tides pull at the air', 'The standard atmosphere is updated'], c: 0, why: 'Each air mass brings its own tropopause: high with warm air, low with cold air.' } },
  { t: 'When the lid folds in', s: 'A tropopause fold', labels: ['Fold', 'Stratosphere', 'Troposphere'],
    set: { mode: 'flight', view: 'sect', route: 'dub', fld: 'rh', play: false, at: 30 },
    b: `<p>A cut from <b>Dublin to Warsaw</b> through storm Eunice. The violet line does not only drop. A tongue of <b>stratospheric air</b> reaches down to about <b>4 km</b>. This is a <b>tropopause fold</b>.</p>
<p>The colour shows humidity. Brown is dry. The dry air follows the fold far down. Ozone comes down with it.</p>
<ul><li>Switch to wind: the strongest wind sits right above the edge of the fold.</li></ul>`,
    acts: [['fld:rh', 'Humidity'], ['fld:o3', 'Ozone'], ['fld:w', 'Wind'], ['fld:T', 'Temperature']],
    x: 'Tropopause fold: a tongue of dry, ozone-rich stratospheric air under the jet. Typical with strong jets and fast deepening lows, and a place for clear air turbulence.',
    q: { q: 'What air do you find inside a tropopause fold?', a: ['Dry air with much ozone from the stratosphere', 'Humid air from the sea', 'Warm air from the tropics near the ground', 'Volcanic ash'], c: 0, why: 'The fold pulls air from the stratosphere down into the troposphere, and that air is dry and rich in ozone.' } },

  { g: 'Storms under the lid' },
  { t: 'Why the cloud must stop', s: 'Warmer air is a ceiling', labels: ['Rising air', 'Air around', 'Tropopause'],
    set: { mode: 'storm', view: 'side', place: 'luzern', board: true },
    b: `<p>28 June 2021 near <b>Lucerne</b>, a day with severe hail. The board shows the real temperature of that day, at the same heights as the cloud. White: air around. Orange: the rising air.</p>
<p>As long as orange lies <b>right</b> of white, the rising air is warmer and lighter and keeps climbing. At the tropopause the air around stops cooling, the rising air does not. The lines cross and the lift is gone.</p>
<ul><li>The orange area is the energy of the storm.</li><li>Heat the ground a little more: the cloud gets stronger, but hardly higher.</li></ul>`,
    acts: [['t:0', 'From the start'], ['t:45', 'It reaches the lid'], ['dT:0', 'No extra heating'], ['dT:4', '4 °C extra heating'], ['board:1', 'Show the board'], ['board:0', 'Hide the board']],
    x: 'The stratosphere is stable. Rising air soon becomes colder and heavier than its surroundings, so the tropopause acts as a lid for convection.',
    q: { q: 'Why does a thunderstorm normally stop growing near the tropopause?', a: ['Above it the air around no longer gets colder, so the rising air loses its lift', 'There is no oxygen above it', 'The wind always blows downwards there', 'The water runs out exactly there'], c: 0, why: 'Lift needs rising air that is warmer than its surroundings. In the stratosphere it quickly becomes the colder one.' } },
  { t: 'The anvil shows the lid', s: 'The cloud goes sideways', labels: ['Anvil', 'Tropopause'],
    set: { mode: 'storm', view: 'side', place: 'reno', at: 40 },
    b: `<p>The air can go no higher, but more air keeps coming from below. So it <b>spreads sideways</b> just under the tropopause. This flat ice cloud is the <b>anvil</b>.</p>
<p>The wind at height pulls it out <b>downwind</b>. In calm air it spreads almost evenly to all sides.</p>
<ul><li>Oklahoma has strong wind at height. Compare it with the islands near Australia.</li></ul>`,
    acts: [['place:reno', 'Oklahoma, windy'], ['place:hector', 'Tiwi Islands, light wind'], ['view:side', 'From the side'], ['view:top', 'From above'], ['t:100', 'After 60 minutes']],
    x: 'The top of the anvil marks the tropopause. The anvil points downwind. Avoid flying below it: hail can fall out of it.',
    q: { q: 'What does the flat top of an anvil tell you?', a: ['Roughly the height of the tropopause', 'The height of the freezing level', 'The base of the jet stream', 'That the storm has no updraught'], c: 0, why: 'The rising air spreads out where its lift ends, and that is near the tropopause.' } },
  { t: 'The dome on top', s: 'Overshooting tops', labels: ['Overshooting top', 'Anvil'],
    set: { mode: 'storm', view: 'top', place: 'hector', at: 62 },
    b: `<p>The updraught is fast. It cannot stop at once and shoots <b>through the tropopause</b>, like a cork that jumps out of the water. A dome rises above the anvil: the <b>overshooting top</b>.</p>
<p>Up there the cloud is colder and heavier than the air around, so it sinks back within minutes. If the dome <b>stays longer than about 10 minutes</b>, the updraught is very strong and the storm is likely severe.</p>
<ul><li>In this model the tops overshoot by about 4,000 to 6,000 ft.</li></ul>`,
    acts: [['view:top', 'From above'], ['view:side', 'From the side'], ['place:hector', 'Tiwi Islands'], ['place:luzern', 'Lucerne'], ['sheet:0', 'Without the tropopause'], ['sheet:1', 'With the tropopause']],
    x: 'An overshooting top marks the strongest updraught. It shows that a CB can reach into the stratosphere, well above the forecast tropopause.',
    q: { q: 'You see a dome above the anvil for more than 10 minutes. What does it mean?', a: ['A very strong updraught, probably a severe storm', 'The storm is dying', 'The air above is unstable', 'It is a mountain wave cloud'], c: 0, why: 'Only a strong and steady updraught can keep pushing cloud into the stable stratosphere.' } },
  { t: 'Four days, four ceilings', s: 'Tops from FL 200 to FL 600', labels: ['Tropopause', 'Overshooting top'],
    set: { mode: 'storm', view: 'side', place: 'hector', at: 85, play: false },
    b: `<p>How high a CB can grow depends on the <b>tropopause of the day</b>. Here are four real ones.</p>
<p>In the tropics the lid lies near 54,000 ft. In cold polar air over the Celtic Sea it lies below 20,000 ft. The small winter CB there is still a real CB, with ice, gusts and lightning.</p>
<ul><li><b>Tiwi Islands:</b> about 54,000 ft.</li><li><b>Oklahoma:</b> about 44,500 ft.</li><li><b>Lucerne:</b> about 40,000 ft.</li><li><b>Celtic Sea:</b> about 19,500 ft.</li></ul>`,
    acts: [['place:hector', 'Tiwi Islands'], ['place:reno', 'Oklahoma'], ['place:luzern', 'Lucerne'], ['place:celtic', 'Celtic Sea, winter']],
    x: 'CB tops: about 20,000 to 30,000 ft in winter polar air, 35,000 to 45,000 ft in mid-latitude summer, above 50,000 ft in the tropics.',
    q: { q: 'Where do you expect the highest CB tops?', a: ['In the tropics', 'Over the poles in summer', 'Over the North Atlantic in winter', 'Behind a cold front in Scotland'], c: 0, why: 'The tropopause is highest there, so the air can rise the longest way.' } },
  { t: 'You will not get over it', s: 'Your ceiling and the storm', labels: ['Overshooting top', 'Tropopause'],
    set: { mode: 'storm', view: 'crew', place: 'reno', at: 80 },
    b: `<p>You fly at <b>FL 390</b>, close to the limit of an A321neo. The anvil in front of you lies <b>higher</b>, and the dome reaches almost 50,000 ft.</p>
<p>The classic rule of thumb for flying over a severe storm: clear the top by <b>1,000 ft for each 10 kt</b> of wind at the cloud top. Hardly any airliner can do that. So go <b>around</b> it, at least <b>20 miles</b> away from severe storms, and rather upwind.</p>
<ul><li>In the clear air above and beside the top the turbulence can be severe.</li></ul>`,
    acts: [['view:crew', 'From the aircraft'], ['view:side', 'From the side'], ['place:reno', 'Oklahoma'], ['place:hector', 'Tiwi Islands'], ['place:celtic', 'Celtic Sea']],
    x: 'Do not try to overfly a developing CB: it can climb faster than you. Avoid severe storms by at least 20 miles.',
    q: { q: 'A CB has its top at FL 380. The wind there is 60 kt. How much should you clear the top by the rule of thumb?', a: ['6,000 ft', '1,000 ft', '3,000 ft', '600 ft'], c: 0, why: '1,000 ft for each 10 kt of wind: 60 kt gives 6,000 ft. That would be FL 440, too high for most airliners.' } },

  { g: 'Flying through it' },
  { t: 'Suddenly it gets warmer', s: 'Zurich to Reykjavik, FL 350', labels: ['A321neo', 'Stratosphere', 'Troposphere'], vals: true,
    set: { mode: 'flight', view: 'sect', route: 'kef', fl: 350, at: 14 },
    b: `<p>You do not climb and do not descend. But the tropopause sinks towards the cold north and you fly <b>straight through it</b>.</p>
<p>Watch the outside temperature in the card: it <b>rises by about 10 °C</b> within a few minutes. The warning is only on the thermometer, outside you see almost nothing.</p>
<ul><li>Later it falls again, as the tropopause climbs back towards you.</li></ul>`,
    acts: [['t:20', 'Before the crossing'], ['t:28', 'The crossing'], ['view:sect', 'Cross-section'], ['view:map', 'Over the route'], ['view:plane', 'At the aircraft']],
    x: 'Outside temperature rising at a constant level on the way to colder air: you probably entered the stratosphere. Warmer than ISA means less thrust and a lower maximum altitude.',
    q: { q: 'At FL 350 the outside temperature rises from −55 °C to −45 °C within minutes. What is the most likely reason?', a: ['You flew through the tropopause into the stratosphere', 'You flew into a thunderstorm', 'The engines heat the probe', 'You entered the tropics'], c: 0, why: 'Over cold air the tropopause is low. Above it the air stopped cooling earlier and is warmer than at the same level before.' } },
  { t: 'Dry, clear and smooth', s: 'The air above the lid', labels: ['Tropopause'],
    set: { mode: 'flight', view: 'plane', route: 'kef', fl: 350, at: 22 },
    b: `<p>Now from close by. Before the crossing the air is humid, about 50 % relative humidity. After it only about <b>3 %</b>.</p>
<p>So there are <b>no clouds</b> on your level, the sky is dark blue and contrails vanish quickly. All the weather lies below you. The air is stable, so it is mostly <b>smooth</b>, except near the tropopause itself.</p>
<ul><li>The violet sheet is the tropopause. It drops away below you.</li></ul>`,
    acts: [['t:20', 'Before the crossing'], ['t:28', 'The crossing'], ['view:plane', 'At the aircraft'], ['fld:rh', 'Humidity in the card'], ['fld:T', 'Temperature in the card']],
    x: 'Lower stratosphere: very dry, no weather clouds, good visibility, stable. Thin haze and cirrus often end just below the tropopause.',
    q: { q: 'Why are there almost no clouds in the stratosphere?', a: ['The air is far too dry', 'The air is too warm for ice', 'The wind blows them away', 'The pressure is too high'], c: 0, why: 'Water vapour hardly gets through the cold tropopause. The air above holds only a trace of it.' } },
  { t: 'Ozone in the cabin', s: 'What changes in your bleed air', labels: ['A321neo', 'Stratosphere'],
    set: { mode: 'flight', view: 'sect', route: 'kef', fl: 350, fld: 'o3', at: 14 },
    b: `<p>The stratosphere is full of <b>ozone</b>. Before the crossing the air holds about 0.05 ppm, after it up to <b>0.5 ppm</b>. Your engines breathe it in and bleed air carries it to the cabin.</p>
<p>Ozone irritates eyes, nose and lungs. The FAA limits for the cabin: never above <b>0.25 ppm</b> above FL 320, and on average not above <b>0.1 ppm</b> over 3 hours above FL 270.</p>
<ul><li>Two ways out: an <b>ozone converter</b> in the bleed air system, or a level below the tropopause.</li></ul>`,
    acts: [['fl:350', 'FL 350'], ['fl:290', 'FL 290'], ['fl:390', 'FL 390'], ['fld:o3', 'Ozone'], ['route:hot', 'Same route in July'], ['route:kef', 'Back to February']],
    x: 'Ozone is highest on polar routes in late winter and spring, when the tropopause is low. Signs: cough, dry throat, burning eyes, headache. Remedy: descend or use converters.',
    q: { q: 'On which flight do you expect most ozone at FL 390?', a: ['A polar route in late winter', 'A flight along the equator', 'A summer flight over the Sahara', 'It is the same on all flights'], c: 0, why: 'There the tropopause is low and the cruise is deep in the stratosphere. In the tropics FL 390 is far below it.' } },
  { t: 'The wind peaks at the lid', s: 'Dublin to Warsaw', labels: ['Fold', 'A321neo'],
    set: { mode: 'flight', view: 'sect', route: 'dub', fl: 350, fld: 'w', at: 20 },
    b: `<p>Look at the wind along the violet line. In the troposphere it gets stronger with height, in the stratosphere weaker again. The <b>maximum sits near the tropopause</b>.</p>
<p>Where the tropopause is steep, wind speed and temperature change quickly over a short distance. That is <b>wind shear</b>, and it means <b>clear air turbulence</b>.</p>
<ul><li>Flat tropopause: mostly smooth. Steep or broken tropopause: seat belts on.</li></ul>`,
    acts: [['fld:w', 'Wind'], ['fld:T', 'Temperature'], ['view:sect', 'Cross-section'], ['view:map', 'Over the route'], ['t:33', 'At the edge of the fold']],
    x: 'Maximum wind lies close to the tropopause. Expect turbulence where the tropopause slopes steeply or breaks. Choose a level well above or below it.',
    q: { q: 'Where is the wind usually strongest?', a: ['Just below the tropopause', 'In the middle of the stratosphere', 'At 5,000 ft', 'Exactly where the tropopause is flat and low'], c: 0, why: 'The temperature contrast makes the wind grow with height up to the tropopause. Above it the contrast reverses.' } },
  { t: 'Same route, five months later', s: 'Winter and summer', labels: ['A321neo', 'Stratosphere', 'Troposphere'],
    set: { mode: 'flight', view: 'sect', route: 'hot', fl: 350, at: 40, play: false },
    b: `<p>Zurich to Reykjavik again, now on <b>19 July 2022</b>, in the heat wave with 40 °C in England. The warm air lifts the tropopause above FL 360 for more than half of the way.</p>
<p>In February you spent <b>two thirds</b> of this flight in the stratosphere, now only <b>one third</b>. Same route, same level, different air.</p>
<ul><li>Change the level and watch the share in the Flight tab.</li></ul>`,
    acts: [['route:kef', '18 February'], ['route:hot', '19 July'], ['fl:290', 'FL 290'], ['fl:390', 'FL 390'], ['tab:flight', 'Open the Flight tab']],
    x: 'In summer the tropopause is higher, so airliners spend more time in the troposphere, with more cloud and convection on their level.',
    q: { q: 'When does an airliner at FL 370 over the North Atlantic spend most time in the stratosphere?', a: ['In winter', 'In summer', 'Only at noon', 'Never'], c: 0, why: 'In winter the tropopause over the north lies often below FL 300.' } },
  { t: 'Out of the tropics', s: 'Addis Ababa to Frankfurt', labels: ['A321neo', 'Troposphere', 'Stratosphere'],
    set: { mode: 'flight', view: 'sect', route: 'add', fl: 350, at: 12 },
    b: `<p>You start under a tropopause of <b>almost 17 km</b>, higher than any airliner flies. At FL 350 it is about −45 °C there, <b>10 °C warmer than ISA</b>. High up at FL 550 it is far colder than ISA.</p>
<p>On the way north the tropopause comes down. Near the Mediterranean you cross a deep dent of cold air, where it drops to about 6 km.</p>
<ul><li>Warm air at your level costs climb performance. That is why heavy aircraft often start lower in the tropics.</li></ul>`,
    acts: [['t:20', 'In the tropics'], ['t:48', 'In the dent'], ['t:80', 'Further north'], ['view:map', 'Over the route'], ['view:sect', 'Cross-section']],
    x: 'In the tropics it is warmer than ISA at cruise levels, but much colder than ISA above about 45,000 ft, because the tropopause lies so high.',
    q: { q: 'Compared with ISA, what is typical for the tropics?', a: ['Warmer at FL 350, much colder at FL 550', 'Colder at FL 350, warmer at FL 550', 'Warmer at all levels', 'Equal to ISA at all levels'], c: 0, why: 'The column starts warm and stays warm for long, but it keeps cooling up to 17 km while ISA stops at 11 km.' } },

  { g: 'Charts and change' },
  { t: 'Boxes on the chart', s: 'Tropopause on SIGWX charts', labels: ['Low tropopause', 'High tropopause'],
    set: { mode: 'globe', view: 'all', src: 'days', t: 9, lon: -10, lat: 48, card: 'merid' },
    b: `<p>On a high level significant weather chart (SIGWX) the tropopause stands in <b>small boxes</b>: a flight level such as <b>340</b>. A box with an <b>H</b> marks the highest point, a box with an <b>L</b> the lowest.</p>
<p>The globe shows what the boxes mean: a height at one point of a surface with hills and dents. Between two boxes you estimate.</p>
<ul><li>Two very different numbers close together mean a steep tropopause: look for the jet.</li></ul>`,
    acts: [['day:9', '18 Feb, 12 UTC'], ['day:0', '14 Feb, 00 UTC'], ['jet:1', 'Mark the jets'], ['jet:0', 'Hide the jets'], ['view:place', 'Closer']],
    x: 'SIGWX: tropopause heights in boxes as flight levels, H and L for the highest and lowest points. Wind and temperature charts tell you the rest.',
    q: { q: 'A box on the SIGWX chart shows 340. What does it mean?', a: ['The tropopause is at FL 340 there', 'The wind comes from 340°', 'CB tops reach FL 340', 'The temperature is −34 °C'], c: 0, why: 'Spot heights of the tropopause are given as flight levels in a small box.' } },
  { t: 'Sometimes there are two', s: 'A second tropopause', labels: ['Tropopause'], vals: true,
    set: { mode: 'storm', view: 'side', place: 'celtic', at: 80, play: false },
    b: `<p>Look at the red line in the card, Celtic Sea on 18 February 2022. The cooling stops at 19,500 ft. But higher up the air <b>starts to cool again</b> and stops a second time, near 35,000 ft (dashed line).</p>
<p>The WMO allows a <b>second tropopause</b> if the temperature above the first falls again by <b>more than 3 °C per km</b> over at least 1 km. You find this often near the breaks, where polar and tropical air lie on top of each other.</p>`,
    acts: [['place:celtic', 'Celtic Sea: two'], ['place:hector', 'Tiwi Islands: one'], ['board:1', 'Show the board'], ['board:0', 'Hide the board']],
    x: 'Second tropopause: above the first, the lapse rate must again exceed 3 °C/km over 1 km. Then the 2 °C/km rule is applied again.',
    q: { q: 'Where are two tropopauses above each other most likely?', a: ['Near the jet streams, where the tropopause breaks', 'At the equator', 'At the poles in summer', 'Only over mountains'], c: 0, why: 'At a break the high tropical tropopause reaches out over the low polar one.' } },
  { t: 'The lid is rising', s: 'About 50 m in ten years', labels: ['Zurich'],
    set: { mode: 'globe', view: 'all', play: true, card: 'season' },
    b: `<p>Weather balloons in the northern hemisphere show that the tropopause <b>rises by about 50 m every ten years</b>, since 1980 by around 200 m.</p>
<p>The main reason: the troposphere gets <b>warmer</b> and takes more room. Before 2000 the cooling stratosphere helped too. For one flight this is nothing. For climate research the tropopause is a very sensitive thermometer.</p>`,
    acts: [['m:0.5', 'January'], ['m:6.5', 'July'], ['run:1', 'Run the year'], ['open:T', 'Cut open'], ['open:0', 'Closed']],
    x: 'A warmer troposphere means a higher tropopause. The same rule works for latitude, season, weather and climate.',
    q: { q: 'Which rule explains the height of the tropopause in all lessons?', a: ['The warmer the troposphere, the higher the tropopause', 'The stronger the sun at noon, the lower the tropopause', 'The higher the surface pressure, the lower the tropopause', 'The tropopause follows the terrain'], c: 0, why: 'Tropics and poles, summer and winter, warm and cold air masses and climate change: warm air makes a taller layer.' } },
];
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'tropopause', open: openLesson, act, isActive, after: (k, n) => { const l = k >= 0 && LESSONS.filter(x => x.t)[k], b = $('[data-fk=vals]'); if (l && l.vals && n === 'Watch' && b && b.getAttribute('aria-pressed') !== 'true') b.click(); } }); }   // vals: Der Text in Watch spricht von der Wertekarte
// Reiter, Zeit und Ansicht nach einer Vorgabe einstellen; alles, was fehlt, fällt auf DEF zurück. pin setzt auch Länge und Breite
function useSet(s) {
  Object.assign(S, JSON.parse(JSON.stringify(DEF))); for (const n in DEF) if (s[n] !== undefined) S[n] = s[n]; if (s.pin) { S.lat = CITY[s.pin][1]; S.lon = CITY[s.pin][2]; } if (s.lon !== undefined) { S.lon = s.lon; S.lat = s.lat; S.pin = ''; }
  S.mode = s.mode; if (s.mode !== 'globe') S.tt[s.mode] = s.at || 0; S.play = s.play === undefined ? s.mode !== 'globe' : s.play; setMode(s.mode, s.view);
}
function openLesson(k) { S.quiz = null; useSet(LESSONS.filter(l => l.t)[k].set); }
const TAB1 = { when: 'globe', m: 'globe', day: 'globe', col: 'globe', open: 'globe', card: 'globe', shell: 'globe', jet: 'globe', pin: 'globe', place: 'storm', dT: 'storm', sheet: 'storm', board: 'storm', route: 'flight', fl: 'flight', fld: 'flight', lay: 'flight' }, BOOL = ['shell', 'jet', 'clouds', 'sheet', 'board', 'lay'];
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1); if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'view') { go(v); syncUi(); return; }
  if (k === 't') { if (S.mode === 'globe') return; S.tt[S.mode] = +v; S.play = true; syncUi(); return; }
  if (k === 'run') { if (S.mode === 'globe' && S.src === 'days' && S.t > 13.9) S.t = 0; S.play = v === '1'; syncUi(); return; }
  if (TAB1[k] && S.mode !== TAB1[k]) setMode(TAB1[k]); if (BOOL.includes(k)) { S[k] = v === '1'; if (k === 'jet' && S.jet && S.cut) { S.cut = false; go('all'); } if (k === 'board' && S.view === 'side') go('side'); syncUi(); return; }
  if (k === 'when') { S.play = false; if (v === 'year') S.src = 'year'; else { S.src = 'days'; S.t = +v; S.cut = false; if (v === '15') S.play = false; } go(S.view); }
  else if (k === 'm') { S.src = 'year'; S.m = +v; S.play = false; } else if (k === 'day') { S.src = 'days'; S.t = +v; S.cut = false; S.play = false; }
  else if (k === 'open') { S.cut = v !== '0'; if (S.cut) { S.src = 'year'; S.wall = v; } go('all'); }
  else if (k === 'pin') { S.pin = v; S.lat = CITY[v][1]; S.lon = CITY[v][2]; go(S.view); }
  else if (k === 'place') { S.place = v; S.dT = null; if (S.play || S.tt.storm < 40) { S.tt.storm = S.tt.storm < 40 ? 0 : 40; S.play = true; } go(S.view); } else if (k === 'dT') { S.dT = +v; if (S.tt.storm > 99) { S.tt.storm = 0; S.play = true; } }
  else if (k === 'route') { S.route = v; if (S.play || S.tt.flight > 99) { S.tt.flight = 10; S.play = true; } go(S.view); } else if (k === 'fl') S.fl = +v; else S[k] = v;
  syncUi();
}
function isActive(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1); if (k === 'tab' || k === 't') return false; if (k === 'view') return S.view === v; if (k === 'run') return S.play === (v === '1');
  if (k === 'when') return v === 'year' ? S.src === 'year' : S.src === 'days' && (v === '15') === (S.t > 14.5); if (k === 'm') return S.src === 'year' && !S.play && Math.abs(S.m - v) < 0.3; if (k === 'day') return S.src === 'days' && !S.play && Math.abs(S.t - v) < 0.3; if (k === 'open') return v === '0' ? !S.cut : S.cut && S.wall === v; if (k === 'dT') return !!ST && Math.abs(ST.dT - v) < 0.05;
  if (BOOL.includes(k)) return S[k] === (v === '1'); return String(S[k]) === v;
}
