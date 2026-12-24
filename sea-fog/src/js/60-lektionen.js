// Lektionen: Watch · Try it · Exam tip · Question. «set» stellt Reiter, Lage und Ansicht ein (alles andere fällt auf DEF und SF.E0 zurück).
// Zahlen nach Met Office, Bureau of Meteorology, SKYbrary und National Weather Service (siehe README).
const LESSONS = [
  { g: 'What it is' },
  { t: 'Sun inland, fog on the coast', s: 'A June day in Scotland', labels: ['Fog bank', 'Aberdeen', 'North Sea'],
    set: { mode: 'coast', view: 'sat' },
    b: `<p>It is June. Inland the sun shines. But the North Sea and the whole coast lie under <b>sea fog</b>. In eastern Scotland people call it <b>haar</b>.</p>
<p>Fog means a visibility <b>below 1,000 m</b>. The fog layer here is only about 600 ft thick, so the hills stand in the sun.</p>
<ul><li>White: the fog bank over the cold sea.</li><li>Coloured lines: the air on its way. Orange is warm, blue is cold.</li></ul>`,
    acts: [['view:sat', 'From above'], ['view:coast', 'Along the coast'], ['view:city', 'Above Aberdeen'], ['view:beach', 'At the lighthouse']],
    x: 'Fog: visibility below 1,000 m. Mist: 1,000 m to 5,000 m.',
    q: { q: 'What is the visibility limit for fog?', a: ['Below 1,000 m', 'Below 5,000 m', 'Below 550 m', 'Below 1,500 m'], c: 0, why: 'From 1,000 m to 5,000 m it is reported as mist, if water droplets cause it.' } },
  { t: 'Advection fog', s: 'Warm air moves over cold water', labels: ['Warm, moist air', 'Cooled from below', 'Fog bank'],
    set: { mode: 'coast', view: 'cut' },
    b: `<p>This is a section <b>along the wind</b>. The sea is on the left, Scotland on the right.</p>
<p>Warm, moist air moves over cold water. The water <b>cools it from below</b>. When the air reaches its <b>dew point</b>, droplets form.</p>
<ul><li>Follow the line near the surface. It changes from orange to blue.</li><li>Heights are stretched 60 times.</li></ul>`,
    acts: [['flow:1', 'Show the air flow'], ['flow:0', 'Hide the air flow'], ['view:cut', 'Section'], ['view:sat', 'From above']],
    x: 'Advection means horizontal transport. Sea fog is advection fog.',
    q: { q: 'How does advection fog form?', a: ['Warm, moist air moves over a colder surface', 'Cold air moves over a warmer surface', 'The ground cools at night in calm air', 'Air is lifted along a mountain'], c: 0, why: 'The surface cools the moving air down to its dew point.' } },
  { t: 'Season of the haar', s: 'The sea is slow', labels: ['North Sea', 'Fog bank'],
    set: { mode: 'coast', view: 'coast' },
    b: `<p>In spring and early summer the <b>air is already warm</b>, but the <b>sea is still cold</b>. Off Aberdeen the water has about 7 °C in April and 11 °C in June.</p>
<p>So the haar comes most often from <b>April to September</b>.</p>
<ul><li>In April even a dew point of 9 °C is enough.</li><li>By September the sea has about 13 °C. The air must be much moister.</li></ul>`,
    acts: [['ts:7', 'April: sea 7 °C'], ['ts:11', 'June: sea 11 °C'], ['ts:13', 'September: sea 13 °C'], ['view:coast', 'Along the coast']],
    x: 'Sea fog: spring and early summer. Radiation fog over land: autumn and winter.',
    q: { q: 'When is sea fog most common on North Sea coasts?', a: ['In spring and summer', 'In November', 'Only in January', 'It has no season'], c: 0, why: 'The sea warms up more slowly than the land and the air.' } },

  { g: 'The recipe' },
  { t: 'Dew point against sea', s: 'The one number to check', labels: ['Fog bank', 'Cooled from below'],
    set: { mode: 'coast', view: 'cut' },
    b: `<p>The sea can cool the air down to the <b>water temperature</b>, but no further. So compare:</p>
<p><b>Dew point above the sea temperature: fog is possible. Dew point below it: no sea fog.</b></p>
<ul><li>In the small diagram, orange is the air, green the dew point, blue dots the sea.</li><li>Fog begins where orange meets green.</li></ul>`,
    acts: [['td:9', 'Dew point 9 °C'], ['td:12', 'Dew point 12 °C'], ['td:14', 'Dew point 14 °C'], ['td:17', 'Dew point 17 °C']],
    x: 'Do not compare the air temperature with the sea. The dew point decides.',
    q: { q: 'Sea 11 °C, air 19 °C, dew point 9 °C, onshore wind. Will sea fog form?', a: ['No, the dew point is below the sea temperature', 'Yes, the air is warmer than the sea', 'Yes, any onshore wind is enough', 'Yes, but only at noon'], c: 0, why: 'The air can only cool to 11 °C. It does not reach 9 °C.' } },
  { t: 'Coldest near the coast', s: 'Where the fog is born', labels: ['Coldest water', 'Warmer water'],
    set: { mode: 'coast', view: 'sat', sst: true },
    b: `<p>The colours show the <b>sea temperature</b>. In early summer tides often mix cold deep water up to the surface <b>near the coast</b>. Further out the surface is warmer.</p>
<p>Air that was just moist far out becomes fog over the coldest strip.</p>
<ul><li>Blue is cold, yellow is warmer.</li><li>In this model the difference is 3 °C.</li></ul>`,
    acts: [['sst:1', 'Sea temperature'], ['sst:0', 'Without colours'], ['view:sat', 'From above'], ['view:coast', 'Along the coast']],
    x: 'Cold currents and upwelling water are typical places for sea fog, for example off California and Newfoundland.',
    q: { q: 'Over which part of the sea does fog form first?', a: ['Over the coldest water', 'Over the warmest water', 'Over the deepest water', 'Always in the middle of the sea'], c: 0, why: 'There the air cools most, so it reaches its dew point first.' } },
  { t: 'How much wind?', s: 'Not calm, not a gale', labels: ['Fog bank', 'Low stratus'],
    set: { mode: 'coast', view: 'cut' },
    b: `<p><b>Radiation fog</b> needs almost no wind. <b>Sea fog needs wind</b>: it brings new moist air and mixes the cooling upwards.</p>
<p>Sources give different limits, from about 3 to 18 kt. Stronger wind usually <b>lifts the fog to stratus</b>.</p>
<ul><li>Over very cold water sea fog can survive even in a strong wind.</li></ul>`,
    acts: [['v:0', 'Calm'], ['v:8', '8 kt'], ['v:14', '14 kt'], ['v:30', '30 kt']],
    x: 'A typical exam answer: advection fog forms with up to about 15 kt, stronger wind gives low stratus.',
    q: { q: 'An onshore wind of 30 kt blows moist air over cold water. What is most likely?', a: ['Low stratus', 'Radiation fog', 'Dense fog with calm air', 'A clear sky'], c: 0, why: 'Strong turbulence mixes a deep layer. The cloud base rises above the surface.' } },
  { t: 'Wind direction decides', s: 'From the sea or from the land', labels: ['Fog bank', 'Aberdeen'],
    set: { mode: 'coast', view: 'coast' },
    b: `<p>The same moist air, the same cold sea. With wind <b>from the sea</b> the coast disappears. With wind <b>from the land</b> it stays clear.</p>
<p>At the east coast of Scotland that means: <b>easterly wind, haar</b>.</p>
<ul><li>Change the wind and look at the coast.</li></ul>`,
    acts: [['dir:115', 'From the sea: 115°'], ['dir:200', 'Along the coast: 200°'], ['dir:270', 'From the land: 270°'], ['view:sat', 'From above']],
    x: 'Onshore wind plus a fog bank offshore: expect fog at a coastal airport.',
    q: { q: 'A fog bank lies off an east coast. Which wind brings it to the airport?', a: ['An easterly wind', 'A westerly wind', 'No wind at all', 'Only a wind above 40 kt'], c: 0, why: 'On an east coast the easterly wind blows from the sea.' } },

  { g: 'Fog meets land' },
  { t: 'The sun works from below', s: 'Why the fog ends at the coast', labels: ['Heated from below', 'Airport EGPD'],
    set: { mode: 'coast', view: 'cut', heat: 100 },
    b: `<p>The sun hardly warms the sea. But it <b>heats the land</b>, and the land heats the fog <b>from below</b>.</p>
<p>First the fog <b>lifts to low stratus</b>. Then the stratus breaks up. A few kilometres inland the sky is blue.</p>
<ul><li>Red lines: warm air rises from the ground.</li></ul>`,
    acts: [['heat:0', 'No sun'], ['heat:40', 'Weak sun'], ['heat:70', 'Sun'], ['heat:100', 'Strong sun']],
    x: 'Order over land: fog, low stratus, broken cloud, clear.',
    q: { q: 'How does sea fog usually dissolve over warm land?', a: ['It is heated from below, lifts to stratus and breaks up', 'It freezes and falls as snow', 'It sinks into the ground', 'It is cooled from above'], c: 0, why: 'Warm ground raises the temperature above the dew point, starting at the surface.' } },
  { t: 'At night it goes inland', s: 'No sun, no limit', labels: ['Fog bank', 'Airport EGPD'],
    set: { mode: 'coast', view: 'coast', cse: 'night' },
    b: `<p>When the sun sets, the heating stops. The same wind now carries the fog <b>far inland</b>.</p>
<p>It flows through the valleys. Higher ground stays above it.</p>
<ul><li>Compare night and day.</li></ul>`,
    acts: [['case:night', 'Night'], ['case:haar', 'Day'], ['view:coast', 'Along the coast'], ['view:city', 'Above Aberdeen']],
    x: 'An airport that was clear all day can close at sunset if the wind stays onshore.',
    q: { q: 'Sea fog lies on the coast in the evening. The onshore wind goes on. What happens during the night?', a: ['It spreads inland', 'It dissolves at once', 'It moves back out to sea', 'It turns into a thunderstorm'], c: 0, why: 'Without heating nothing dissolves the fog on its way inland.' } },
  { t: 'Over the sea it stays', s: 'Not like radiation fog', labels: ['Fog bank', 'North Sea'],
    set: { mode: 'coast', view: 'sat', heat: 100 },
    b: `<p><b>Radiation fog</b> usually clears a few hours after sunrise, because the ground warms. <b>The sea hardly warms</b> during the day.</p>
<p>So sea fog can last for <b>days</b>. It ends when the wind turns, or when drier air arrives.</p>
<ul><li>Strong sun changes the land. The bank over the sea stays.</li></ul>`,
    acts: [['heat:100', 'Strong sun'], ['td:9', 'Drier air'], ['dir:270', 'Wind from the land'], ['case:haar', 'Back to the start']],
    x: 'Sea fog can come at any time of day and last for days.',
    q: { q: 'What usually ends sea fog over the sea?', a: ['Another wind direction or drier air', 'Sunrise', 'The end of the night', 'A rise in pressure'], c: 0, why: 'The water temperature does not change much within a day.' } },
  { t: 'From the shore', s: 'The lighthouse disappears', labels: ['Lighthouse', 'Ship'],
    set: { mode: 'day', view: 'beach', t: 12.9 },
    b: `<p>You stand at <b>Girdle Ness lighthouse</b> in Aberdeen. The sun shines. Out at sea waits a white wall.</p>
<p>Then the sea breeze starts. First the ship goes, then the lighthouse. Visibility can fall from many kilometres to a few hundred metres <b>within minutes</b>.</p>
<ul><li>Use known distances: if you cannot see an object at 1,000 m, it is fog.</li></ul>`,
    acts: [['h:12.9', '12:54 UTC'], ['h:13.4', '13:24 UTC'], ['h:14', '14:00 UTC'], ['view:map', 'Map']],
    x: 'Visibility in sea fog can change from very good to almost zero within minutes.',
    q: { q: 'What is typical of sea fog that arrives at a coast?', a: ['The visibility drops very quickly', 'The visibility drops slowly over a day', 'Heavy rain comes first', 'The temperature rises'], c: 0, why: 'The edge of the bank is sharp and moves with the wind.' } },

  { g: 'One day at the airport' },
  { t: 'Before sunrise', s: 'Fog from the night', labels: [],
    set: { mode: 'day', view: 'ground', t: 5, pause: true },
    b: `<p>Aberdeen Airport lies <b>about 8 km from the sea</b>, 215 ft high. It is early, and the fog has come far inland during the night.</p>
<p>Visibility 400 m. The lights help, but you see only a short part of the runway.</p>
<ul><li>Temperature and dew point are equal: 12/12.</li></ul>`,
    acts: [['h:5', '05:00 UTC'], ['view:ground', 'At the airport'], ['view:field', 'Over the airport'], ['view:map', 'Map']],
    x: 'FG in a METAR: visibility below 1,000 m.',
    q: { q: 'What do you read in a METAR in fog?', a: ['Temperature and dew point close together', 'A dew point far below the temperature', 'CAVOK', 'Wind above 40 kt'], c: 0, why: 'In fog the air is saturated.' } },
  { t: 'Morning: it lifts', s: 'Fog becomes stratus', labels: [],
    set: { mode: 'day', view: 'ground', t: 7.2 },
    b: `<p>The sun climbs, and the ground warms the fog. At the surface it <b>clears first</b>. The visibility improves, but above you hangs <b>very low stratus</b>.</p>
<p>A little later the stratus breaks, and the sun comes out.</p>
<ul><li>Look at visibility and cloud base in the values card.</li></ul>`,
    acts: [['h:7.2', '07:12 UTC'], ['h:8', '08:00 UTC'], ['h:9.2', '09:12 UTC']],
    x: 'Good visibility is not enough. A cloud base of 200 ft can still stop you.',
    q: { q: 'The visibility rises from 400 m to 6 km after sunrise. What can still stop your approach?', a: ['Very low stratus', 'Clear air turbulence', 'Too much sunshine', 'The higher dew point'], c: 0, why: 'Fog that lifts becomes stratus with a very low base.' } },
  { t: 'Noon: a trap', s: 'CAVOK, but look at the sea', labels: ['Fog bank', 'Airport EGPD'],
    set: { mode: 'day', view: 'map', t: 12, pause: true },
    b: `<p>The METAR says <b>CAVOK</b>, 19 °C. But the fog has not gone. It waits <b>just off the coast</b>.</p>
<p>A METAR describes the airport and its surroundings, not what lies 10 km away at sea.</p>
<ul><li>Check the satellite picture and the reports of coastal stations.</li></ul>`,
    acts: [['h:12', '12:00 UTC'], ['view:map', 'Map'], ['view:beach', 'At the lighthouse'], ['view:ground', 'At the airport']],
    x: 'Clear at the airport does not mean clear on the coast.',
    q: { q: 'A coastal airport reports CAVOK. A fog bank lies 10 km offshore. What matters most now?', a: ['The wind for the next hours', 'The QNH', 'The height of the tropopause', 'The length of the runway'], c: 0, why: 'If the wind turns onshore, the fog can arrive in less than an hour.' } },
  { t: 'The sea breeze brings it in', s: 'Heat pulls the fog ashore', labels: ['Fog bank', 'Airport EGPD'],
    set: { mode: 'day', view: 'map', t: 13 },
    b: `<p>The land is hot, the sea is cold. In the early afternoon the <b>sea breeze</b> starts. It carries the fog bank inland.</p>
<p>So the <b>warmest time of the day</b> can bring the fog.</p>
<ul><li>The front reaches the airport at about 13:45 UTC.</li></ul>`,
    acts: [['h:13', '13:00 UTC'], ['h:13.6', '13:36 UTC'], ['h:14.2', '14:12 UTC'], ['view:ground', 'At the airport']],
    x: 'Sea breeze plus fog offshore: a classic daytime danger for coastal airports.',
    q: { q: 'Why can sea fog arrive on a sunny afternoon?', a: ['The sea breeze carries it inland', 'The sun cools the air', 'The land becomes colder than the sea', 'The dew point falls'], c: 0, why: 'The hot land starts a wind from the sea.' } },
  { t: 'It arrives', s: 'From CAVOK to 300 m', labels: [],
    set: { mode: 'day', view: 'ground', t: 13.35 },
    b: `<p>Look across the runway to the sea. A white wall grows on the horizon, and then it is here.</p>
<p>Three things change together: the <b>wind</b> turns and freshens, the <b>temperature drops</b> by some 6 °C, and the <b>visibility collapses</b>.</p>
<ul><li>Compare 13:24 and 14:00 in the diagram.</li></ul>`,
    acts: [['h:13.35', '13:21 UTC'], ['h:13.7', '13:42 UTC'], ['h:14', '14:00 UTC'], ['view:field', 'Over the airport']],
    x: 'A sudden drop in temperature and a new onshore wind are the last warning.',
    q: { q: 'Which signs announce sea fog at a coastal airport?', a: ['Onshore wind, falling temperature, small spread', 'Offshore wind and rising temperature', 'Falling dew point', 'A growing spread'], c: 0, why: 'The air from the sea is cool and saturated.' } },

  { g: 'Your flight' },
  { t: 'The plan', s: 'Destination Aberdeen, 14:36 UTC', labels: ['A321neo', 'Fog bank'],
    set: { mode: 'flight', view: 'map', rt: 'go', p: 6, pause: true },
    b: `<p>You come from the south. At departure Aberdeen had CAVOK. Now it reports <b>300 to 500 m in fog</b>.</p>
<p>Before you start the approach, answer three questions: What is the <b>RVR</b>? How long will the fog <b>stay</b>? Which <b>alternate</b> is clear?</p>
<ul><li>The red line is one of four decisions. You will compare them all.</li></ul>`,
    acts: [['view:map', 'Map'], ['view:chase', 'Behind the aircraft'], ['view:cockpit', 'Pilot’s view']],
    x: 'Decide early. Each minute of holding costs fuel that you need for the alternate.',
    q: { q: 'What do you need before you wait for better weather?', a: ['A reason why it will improve, and enough fuel', 'Only the permission to hold', 'A higher cruising level', 'A lower QNH'], c: 0, why: 'Holding without a forecast improvement only burns fuel.' } },
  { t: 'Clear above, blind below', s: 'Approach with RVR below minimum', labels: ['A321neo'],
    set: { mode: 'flight', view: 'cockpit', rt: 'go', p: 63 },
    b: `<p>You fly in bright sunshine. Below you lies a flat white sea, and the runway is under it.</p>
<p>The CAT I approach needs an <b>RVR of 550 m</b>. It is lower. So you may <b>not descend below 1,000 ft</b> above the airport. This is the approach ban.</p>
<ul><li>The approach ends in a go-around.</li></ul>`,
    acts: [['p:63', 'Final approach'], ['p:68', 'At 1,000 ft'], ['view:chase', 'Behind the aircraft'], ['view:cockpit', 'Pilot’s view']],
    x: 'RVR below minimum before 1,000 ft above the aerodrome: do not continue.',
    q: { q: 'At 2,000 ft on a CAT I approach the RVR falls to 400 m. What do you do?', a: ['Do not continue below 1,000 ft above the airport', 'Continue to the decision height', 'Descend faster', 'Land, because you can see the sky'], c: 0, why: 'The reported RVR is below the minimum of 550 m.' } },
  { t: 'Hold and hope?', s: 'One hour later', labels: ['A321neo', 'Fog bank'],
    set: { mode: 'flight', view: 'map', rt: 'hold', p: 30 },
    b: `<p>Radiation fog in the morning: waiting can work. The sun gets stronger.</p>
<p><b>Sea fog in the afternoon</b>: the sun gets weaker, and the sea breeze goes on. After one hour the airport is still closed.</p>
<ul><li>Follow the hold over the clear inland.</li></ul>`,
    acts: [['p:30', 'Holding'], ['p:78', 'Second approach'], ['view:map', 'Map'], ['view:chase', 'Behind the aircraft']],
    x: 'Ask what will end the fog. In the evening there is no answer.',
    q: { q: 'It is 15:00. Sea fog has just reached your destination with the sea breeze. What is a good plan?', a: ['Divert, it will probably stay', 'Hold for four hours', 'Descend and look for the coast', 'Wait for sunset'], c: 0, why: 'After sunset the fog usually spreads even further inland.' } },
  { t: 'Choose the alternate', s: 'Same coast or lee side?', labels: ['Edinburgh', 'Inverness', 'Highlands'],
    set: { mode: 'flight', view: 'map', rt: 'edi', p: 50 },
    b: `<p><b>Edinburgh</b> is a big airport. But it lies near the <b>same cold sea</b> with the same east wind.</p>
<p><b>Inverness</b> lies behind the Highlands. With this wind the air comes over land and <b>sinks</b>. It becomes warmer and drier.</p>
<ul><li>Compare the two diversions.</li></ul>`,
    acts: [['rt:edi', 'To Edinburgh'], ['rt:inv', 'To Inverness'], ['view:map', 'Map'], ['view:cockpit', 'Pilot’s view']],
    x: 'A good alternate has different air: inland or on the lee side.',
    q: { q: 'Your destination on an east coast is closed by sea fog. Which alternate is the safest?', a: ['An airport in the lee of the mountains', 'The next airport on the same coast', 'An island in the same sea', 'The one with the longest runway'], c: 0, why: 'Air that comes over land and sinks is dry.' } },

  { g: 'Do not mix them up' },
  { t: 'Sea smoke', s: 'The opposite: cold air, warm water', labels: ['Sea smoke', 'Lighthouse'],
    set: { mode: 'coast', view: 'beach', cse: 'smoke' },
    b: `<p>Winter. Air of <b>−10 °C</b> flows over water of 6 °C. The water evaporates into the cold air and <b>condenses at once</b>. The sea seems to smoke.</p>
<p>This is <b>steam fog</b>, also called arctic sea smoke. It is usually shallow and streams with the wind.</p>
<ul><li>Here the air is <b>heated</b> from below, so it is unstable.</li></ul>`,
    acts: [['case:smoke', 'Sea smoke'], ['case:haar', 'Sea fog'], ['view:beach', 'At the lighthouse'], ['view:cut', 'Section']],
    x: 'Steam fog: cold air over warm water. Advection fog: warm air over cold water.',
    q: { q: 'Very cold air flows over much warmer water. Which fog forms?', a: ['Steam fog', 'Advection fog', 'Radiation fog', 'Upslope fog'], c: 0, why: 'Evaporation from the warm water saturates the cold air.' } },
  { t: 'Sea fog or radiation fog?', s: 'Four quick checks', labels: ['Fog bank'],
    set: { mode: 'coast', view: 'coast' },
    b: `<p>Both are fog, but they behave differently.</p>
<p><b>Radiation fog:</b> over land, clear night, wind up to about 5 kt, gone some hours after sunrise.</p>
<p><b>Sea fog:</b> over water and coast, any time of day, needs wind, can stay for days.</p>
<ul><li>Take away the wind. The sea fog no longer reaches the coast.</li></ul>`,
    acts: [['v:0', 'No wind'], ['v:8', '8 kt'], ['case:night', 'Night'], ['case:haar', 'Day']],
    x: 'Clouds at night prevent radiation fog, but not advection fog.',
    q: { q: 'Which statement is true for sea fog, but not for radiation fog?', a: ['It can form by day and with a moderate wind', 'It needs a clear, calm night', 'It forms only over land', 'It always clears after sunrise'], c: 0, why: 'It needs only cooling by the water and wind that brings moist air.' } },
  { t: 'Your turn', s: 'Mix, look, decide', labels: [],
    set: { mode: 'coast', view: 'coast' },
    b: `<p>Five questions for every coast:</p>
<ul><li>Is the dew point above the sea temperature?</li><li>Does the wind blow from the sea? How strong?</li><li>How strong is the sun on the land?</li><li>When does the sea breeze start, when does the sun set?</li><li>Which alternate has different air?</li></ul>
<ul><li>The Practice tab always finds a new question for you.</li></ul>`,
    acts: [['tab:coast', 'Mix the weather'], ['tab:practice', 'Start practising'], ['view:sat', 'From above']],
    x: 'Dew point, sea temperature, wind, sun. These four answer most questions.',
    q: { q: 'Which combination brings fog to a coastal airport?', a: ['Dew point above the sea temperature, onshore wind of 10 kt, evening', 'Dew point below the sea temperature, onshore wind, noon', 'Dew point above the sea temperature, offshore wind', 'Dry air, calm, strong sun'], c: 0, why: 'All ingredients fit, and no sun dissolves the fog.' } },
];
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'sea-fog', open: openLesson, act, isActive }); }
const EK = ['ts', 'ta', 'td', 'dir', 'v', 'heat'], ein = (k, v) => k === 'heat' ? v / 100 : +v;
function openLesson(k) {
  const s = LESSONS.filter(l => l.t)[k].set; Object.assign(S, DEF); for (const n in DEF) if (s[n] !== undefined) S[n] = s[n]; S.e = Object.assign({}, SF.CASES[S.cse].e); let frei = false; for (const n of EK) if (s[n] !== undefined) { S.e[n] = ein(n, s[n]); frei = true; } if (frei) S.cse = '';
  if (s.t !== undefined) S.t = s.t; S.p = s.p || 0; S.play = s.mode !== 'coast' && !s.pause; setMode(s.mode, s.view);
}
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { if (!viewsOf().some(x => x[0] === v)) return; go(v); }
  else if (EK.includes(k)) { setz(k, ein(k, v)); if (isCut()) { setLage(); go('cut'); } }
  else if (k === 'case') { S.cse = v; S.e = Object.assign({}, SF.CASES[v].e); if (isCut()) { setLage(); go('cut'); } } else if (k === 'h') { S.t = +v; S.play = true; go(S.view, true); }
  else if (k === 'p') { S.p = +v; S.play = true; go(S.view, true); } else if (k === 'rt') { S.rt = v; S.p = v === 'go' ? 30 : 15; S.play = true; if (S.mode !== 'flight') setMode('flight', 'map'); else go(S.view, true); }
  else if (k === 'sst' || k === 'flow') { S[k] = v === '1'; if (S[k] && (k === 'sst' && isCut() || nahV())) go(k === 'sst' ? 'sat' : 'coast'); } syncUi();
}
function isActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'view') return S.view === v; if (EK.includes(k)) return S.mode === 'coast' && Math.abs(S.e[k] - ein(k, v)) < (k === 'heat' ? 0.02 : 0.5); if (k === 'case') return S.cse === v;
  if (k === 'h') return S.mode === 'day' && Math.abs(S.t - v) < 0.12; if (k === 'p') return S.mode === 'flight' && Math.abs(S.p - v) < 2; if (k === 'rt') return S.mode === 'flight' && S.rt === v; if (k === 'sst' || k === 'flow') return S[k] === (v === '1'); return false;
}
