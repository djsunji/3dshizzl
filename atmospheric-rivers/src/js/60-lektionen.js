// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Fall, Zeit, Ort und Ansicht ein (Rest = DEF).
// Stoff nach EASA 050 (Feuchte 050 03, Wolken und Niederschlag 050 04/05, Fronten 050 06, Wind 050 02, Gefahren 050 09). Zahlen mit data-v kommen aus dem Modell (lesNums).
const LESSONS = [
  { g: 'A river in the sky' },
  { t: 'A river that nobody sees', s: 'What an atmospheric river is', set: { cas: 'cal', t: 36, view: 'sky' },
    b: `<p>This is the Pacific on 7 February 2017. A long band of moist air reaches from <b>Hawaii to California</b>. It carries more water than any river on the ground, but as invisible <b>water vapour</b>. The model paints it in colour.</p>
<p>Such a band is called an <b>atmospheric river</b>. The kind that comes from near Hawaii has its own nickname: <b>Pineapple Express</b>.</p>
<ul><li>Turn the view and follow the river to its start.</li><li>Press play. Where does it touch the coast from day to day?</li></ul>`,
    acts: [['h:36|view:sky', 'The river'], ['h:36|view:map|lay:iv', 'On the chart'], ['h:0|view:sky|play:1', 'Play all days']],
    x: 'Atmospheric river: a <b>long, narrow, short-lived</b> band of strong horizontal transport of water vapour, typically ahead of the cold front of an extratropical low.',
    q: { q: 'What flows in an atmospheric river?', a: ['Water vapour, carried by the wind', 'Liquid water in a closed cloud tube', 'Ice crystals along the tropopause', 'Cold, dry air from the pole'], c: 0, why: 'The water is a gas on most of the way. Only where the air rises does it become cloud and rain.' } },
  { t: 'Long, narrow and shallow', s: 'The size', set: { cas: 'des', t: 36, view: 'sky', axis: true, at: 'Carlisle' },
    b: `<p>December 2015: the river that fed storm <b>Desmond</b> starts near the Caribbean and ends in northern England. The white line follows its middle. Along it the river is <b><span data-v="lenD"></span> km</b> long.</p>
<table class="tri"><tr><th></th><th>Typical</th><th>This one</th></tr><tr><td>Length</td><td>2000 km and more</td><td><span data-v="lenD"></span> km</td></tr><tr><td>Strong core, width</td><td>400 to 600 km</td><td><span data-v="corD"></span> km</td></tr><tr><td>Main flow, height</td><td>lowest 3 km</td><td><span data-v="belD"></span> % of the vapour below 10,000 ft</td></tr></table>
<p>The core is where the flow has at least half of its peak. The pink bar shows the full width at the place of the section. Move it along the river in the tab Rivers.</p>`,
    acts: [['cu:0.3|view:sky', 'The river'], ['cu:0.3|view:map|lay:iv', 'From above'], ['cu:0.3|view:cut', 'Cut across']],
    x: 'Remember the shape: <b>thousands</b> of kilometres long, only <b>hundreds</b> wide, and the main flow in the lowest <b>3 km</b>.',
    q: { q: 'Which size fits an atmospheric river?', a: ['Several 1000 km long, a few 100 km wide', '100 km long and 100 km wide', '500 km long and 5 km wide', 'Once around the whole Earth and 3000 km wide'], c: 0, why: 'Long and narrow, like a river. The strong core is typically 400 to 600 km wide.' } },
  { t: 'The river is not the cloud', s: 'Vapour and cloud', set: { cas: 'cal', t: 36, view: 'coast', cloud: true },
    b: `<p>Switch between river and clouds. They do not have the same shape. A satellite picture in infrared shows the <b>cloud tops</b>. It does not show how much vapour flows below them.</p>
<ul><li>Out at sea the river can flow under quite thin cloud.</li><li>Where the air is lifted, at the front and at the mountains, the cloud gets thick and it rains.</li></ul>
<p>Forecasters therefore look at the <b>water vapour in the whole column</b>. Satellites measure it over the sea with microwaves.</p>`,
    acts: [['haze:1|cloud:0|view:coast', 'Only the river'], ['haze:0|cloud:1|view:coast', 'Only the clouds'], ['haze:1|cloud:1|view:coast', 'Both'], ['haze:0|cloud:0|lay:wv|view:map', 'Vapour in the column']],
    x: '<b>Integrated water vapour</b> (precipitable water): the depth of water if all vapour of the column fell as rain. In atmospheric rivers it is usually above <b>20 mm</b> (2 cm).',
    q: { q: 'Why is an infrared satellite image not enough to find an atmospheric river?', a: ['It shows cloud tops, not the vapour below them', 'Infrared does not work over the sea', 'Rivers of vapour exist only at night', 'It shows only the wind'], c: 0, why: 'Most of the vapour flows in the lowest 3 km, often under other clouds.' } },
  { t: 'More water than the Amazon', s: 'How much flows', set: { cas: 'des', t: 24, view: 'cut' },
    b: `<p>The wall stands across the river. The colour shows how much vapour flows through each square metre. Add up the whole wall and you get the <b>flow of the river</b>.</p>
<canvas class="scr chart" id="lesCv" data-f="flo" width="720" height="360" aria-label="Flow of the Rhine, the Mississippi, the Amazon and this river of vapour"></canvas>
<p>At this moment it is about <b><span data-v="amD"></span> times the Amazon</b>, the largest river on Earth.</p>`,
    acts: [['cas:des|h:24|cu:0.3|view:cut', 'Desmond 2015'], ['cas:cal|h:48|cu:0.3|view:cut', 'California 2017'], ['cas:vaia|h:66|cu:0.15|view:cut', 'Vaia 2018']],
    x: 'The amount depends on <b>two</b> things: how moist the air is and how fast it moves. Strong wind with dry air or moist air without wind makes no river.',
    q: { q: 'Two bands of air have the same humidity. In band B the wind is twice as strong. How much vapour does it carry?', a: ['Twice as much', 'The same amount', 'Half as much', 'Four times as much'], c: 0, why: 'Transport = humidity × wind speed. It grows in step with the wind.' } },
  { t: 'One number for the river', s: 'IVT', set: { cas: 'cal', t: 36, view: 'map', lay: 'iv', at: 'San Francisco' },
    b: `<p>Take a line one metre wide, straight across the flow. How many kilograms of vapour cross it each second, from the ground up to the top of the weather? This number is the <b>integrated vapour transport</b>, short <b>IVT</b>. The unit is kg per metre and second.</p>
<ul><li>Above <b>250</b> forecasters speak of an atmospheric river, if the shape is long and narrow.</li><li>The colours change every 250.</li><li>Tap other places and read the value.</li></ul>
<p>In San Francisco it reached <b><span data-v="mxS"></span></b> during these days.</p>`,
    acts: [['at:San Francisco|lay:iv|view:map', 'San Francisco'], ['at:Honolulu|lay:iv|view:map', 'Honolulu'], ['at:Las Vegas|lay:iv|view:map', 'Las Vegas']],
    x: 'IVT is not in the exam syllabus by name. The idea is: moisture <b>advection</b>, the horizontal transport of moisture by the wind.',
    q: { q: 'From which IVT is a long, narrow band usually called an atmospheric river?', a: ['250 kg per metre and second', '10 kg per metre and second', '2500 kg per metre and second', '25 kg per metre and second'], c: 0, why: '250 is the usual threshold. Strong rivers exceed 1000.' } },

  { g: 'How it forms' },
  { t: 'On the warm side of the cold front', s: 'The low and its front', set: { cas: 'des', t: 36, view: 'cut', cu: 0.2 },
    b: `<p>You look along the flow, towards England. On the <b>left</b> is the cold side with the low, on the <b>right</b> the warm side.</p>
<ul><li>Follow the blue <b>0 °C line</b>. From left to right it climbs by about <b><span data-v="dfz"></span> ft</b>. That slope is the <b>cold front</b>.</li><li>Directly on its warm side blows a narrow band of strong wind close to the ground, the <b>low-level jet</b>.</li><li>There the air is moist <b>and</b> fast. That is the core of the river.</li></ul>`,
    acts: [['cas:des|h:36|cu:0.2|view:cut', 'Section'], ['cas:des|h:36|cu:0.2|view:map|lay:iv', 'Isobars and river'], ['cas:des|h:36|cu:0.2|view:map|lay:fz', 'Height of 0 °C']],
    x: 'Warm sector of a frontal low: the river lies <b>ahead of the cold front</b>. It is part of the <b>warm conveyor belt</b>, the moist airstream that later rises over the warm front.',
    q: { q: 'Where in a frontal low do you find the atmospheric river?', a: ['In the warm sector, just ahead of the cold front', 'In the cold air behind the cold front', 'In the centre of a high', 'North of the warm front in the cold air only'], c: 0, why: 'There the low-level jet and the most humid air come together.' } },
  { t: 'Where does the water come from?', s: 'Collected on the way', set: { cas: 'cal', t: 0, view: 'sky', flow: 'vap', play: true },
    b: `<p>It looks as if the river brings water straight from the tropics. That is only part of the truth.</p>
<ol><li>Over the <b>warm sea</b> water evaporates into the air.</li><li>The low pulls moist air from both sides into the band ahead of the front. The streams <b>converge</b>.</li><li>Rain takes water out on the way, and new moist air is swept in.</li></ol>
<p>So a drop of rain in California did not have to start in Hawaii. Many joined the river on the last day or two.</p>`,
    acts: [['cas:cal|h:0|view:sky|play:1', 'Play'], ['cas:cal|h:48|view:map|lay:wv', 'Vapour in the column'], ['cas:cal|h:48|flow:sfc|view:map', 'Wind at the surface']],
    x: 'Warm air can hold more vapour: about <b>7 % more for each degree</b>. This is why the strongest rivers start over warm seas.',
    q: { q: 'Which statement about the water in an atmospheric river is right?', a: ['Much of it is collected on the way ahead of the front', 'All of it comes from one place in the tropics', 'It is lifted from the ground by the jet stream', 'It comes from melting ice in the clouds'], c: 0, why: 'The river is a moving band. Air flows in, rains out and is replaced.' } },
  { t: 'Low down, not at your cruising level', s: 'Height of the flow', set: { cas: 'cal', t: 36, view: 'cut', cu: 0.3 },
    b: `<canvas class="scr chart" id="lesCv" data-f="pro" width="720" height="420" aria-label="Vapour transport against height in the core of the river, with the wind"></canvas>
<p>Coloured bars: vapour transport. Orange line: wind. In this place <b><span data-v="belC"></span> %</b> of the vapour flows below 10,000 ft. The wind is much stronger high up, but the air there is far too cold to hold much vapour.</p>
<ul><li>At FL350 you see nothing of the river except its upper cloud.</li><li>On <b>approach and departure</b> you fly right through it.</li></ul>`,
    acts: [['cas:cal|h:36|cu:0.3|view:cut', 'California'], ['cas:des|h:36|cu:0.3|view:cut', 'Desmond'], ['cas:bc|h:36|cu:0.3|view:cut', 'British Columbia']],
    x: 'Half of all water vapour lies below about <b>1.5 to 2 km</b>. At −40 °C air holds less than 1 % of the vapour that it holds at +20 °C.',
    q: { q: 'Why is so little vapour transported at FL350, although the wind is strongest there?', a: ['The air is so cold that it holds hardly any vapour', 'The wind turns by 180° there', 'All the vapour is above FL450', 'The pressure is too high'], c: 0, why: 'Saturation vapour pressure falls quickly with temperature.' } },
  { t: 'Always a few of them on Earth', s: 'Why they matter for the climate', set: { cas: 'bc', t: 18, view: 'map', lay: 'iv', iso: true },
    b: `<p>At any moment there are typically <b>three to five</b> atmospheric rivers in each hemisphere. Together they cover less than <b>10 %</b> of a circle of latitude, but they carry more than <b>90 %</b> of the vapour that moves from the tropics towards the poles.</p>
<ul><li>They belong to the lows of the middle latitudes, so they come mainly in <b>autumn and winter</b>.</li><li>Typical targets: the west coast of North America, western Europe, Chile and New Zealand. These coasts face the westerlies.</li></ul>`,
    acts: [['cas:bc|h:18|view:map|lay:iv', 'Pacific'], ['cas:des|h:24|view:map|lay:iv', 'Atlantic'], ['cas:vaia|h:66|view:map|lay:iv', 'Mediterranean']],
    x: 'Heat and moisture go from the tropics to the poles. In the middle latitudes the <b>travelling lows</b> do this work.',
    q: { q: 'Which coasts are hit most often?', a: ['West coasts in the belt of westerlies', 'East coasts at the equator', 'Coasts under the subtropical highs', 'Only islands in the tropics'], c: 0, why: 'The lows and their rivers travel with the westerlies and meet these coasts first.' } },

  { g: 'At the mountains' },
  { t: 'Why it rains so much', s: 'Forced to climb', set: { mode: 'hill', cas: 'cal', view: 'side', pt: 'Upper Feather River' },
    b: `<p>Over the sea a river may give only light rain. Then it meets a mountain. The block shows the real terrain from San Francisco to Reno, seen across the wind.</p>
<ol><li>The wind presses the moist air <b>up the slope</b>.</li><li>Rising air expands and cools.</li><li>At the dew point it condenses: cloud, then rain.</li><li>The river pushes new moist air from behind, <b>hour after hour</b>.</li></ol><canvas class="scr chart" id="lesCv" data-f="hil" width="720" height="380" aria-label="Terrain and rain along the wind"></canvas>
<p>The rain (blue) is heaviest on the slope, not in the valley and not behind the crest.</p>`,
    acts: [['view:side|hc:1', 'With clouds'], ['view:side|hc:0', 'Only rain on the ground'], ['view:map', 'From above']],
    x: 'This is <b>orographic</b> rain. The river brings the water, the mountain takes it out. Neutral, saturated air makes it easy: it does not resist the lifting.',
    q: { q: 'What turns the vapour of the river into heavy rain at a mountain range?', a: ['Forced lifting and cooling on the windward side', 'Sinking and warming on the windward side', 'Friction that heats the air', 'Evaporation from the forest'], c: 0, why: 'Lifted air cools, reaches saturation and gives off its water.' } },
  { t: 'Head-on or at an angle', s: 'Direction decides', set: { mode: 'hill', cas: 'bc', view: 'map', iv: 600, ang: 0, hr: 48, pt: 'Hope' },
    b: `<p>The same river gives very different rain when the wind turns. Only the part of the wind that blows <b>against the slope</b> lifts the air. Valleys matter as well: the town of Hope lies at the end of a funnel.</p>
<table class="tri"><tr><th>Wind compared with the axis</th><th>Hope, 48 h</th></tr><tr><td>straight up the valley</td><td><span data-v="h0"></span> mm</td></tr><tr><td>30° from the right</td><td><span data-v="hr30"></span> mm</td></tr><tr><td>30° from the left</td><td><span data-v="hl30"></span> mm</td></tr></table>
<p>In November 2021 the station measured <b>277 mm</b> in these two days.</p>`,
    acts: [['ang:0|view:map', 'Straight'], ['ang:30|view:map', 'From the right'], ['ang:-30|view:map', 'From the left']],
    x: 'Heaviest orographic rain: strong, moist wind <b>at right angles</b> to a long mountain range, with little change of direction in time.',
    q: { q: 'When does a mountain range get the most orographic rain?', a: ['When strong moist wind blows at right angles to it', 'When the wind blows parallel to it', 'When the air sinks over it', 'When the wind is calm'], c: 0, why: 'Then all of the wind is used for lifting.' } },
  { t: 'Hours make the flood', s: 'Duration', set: { mode: 'hill', cas: 'des', view: 'map', hr: 6, iv: 1000, fz: 2.2, pt: 'Honister Pass', play: true },
    b: `<p>December 2015, Lake District. Press play and watch the total grow. The rate is not extreme. It rains about <b><span data-v="hoR"></span> mm in an hour</b>, as in many showers. But it does not stop.</p>
<ul><li>Model after 24 hours: <b><span data-v="ho24"></span> mm</b> at Honister Pass.</li><li>Measured: <b>341.4 mm</b> in 24 hours, a British record.</li></ul>
<p>Showers move on. A river that stays in place is far more dangerous than a stronger one that passes quickly.</p>`,
    acts: [['hr:6|play:0', '6 hours'], ['hr:24|play:0', '24 hours'], ['hr:0|play:1', 'Play']],
    x: 'Total rain = <b>rate × time</b>. A thunderstorm gives a high rate for a short time, a stationary river a moderate rate for a day or more.',
    q: { q: 'It rains 12 mm per hour for 24 hours. How much is that?', a: ['288 mm', '36 mm', '144 mm', '2 mm'], c: 0, why: '12 × 24 = 288. That is about a quarter of the rain that Zurich gets in a whole year.' } },
  { t: 'Rain or snow?', s: 'The freezing level', set: { mode: 'hill', cas: 'cal', view: 'side', fz: 2.7, hl: 'none', pt: 'Upper Feather River' },
    b: `<p>The river is <b>warm</b>. In February 2017 the 0 °C level over the Sierra Nevada was at about 2,500 to 3,000 m. So it rained up to high altitudes, onto old snow. A large part of the water ran off at once.</p>
<p>The dashed frame is the freezing level. Snow melts within about 300 m below it.</p>
<ul><li>Lower the freezing level. The same water now stays on the mountain as snow.</li></ul>`,
    acts: [['fz:2.7|view:side', 'Warm river'], ['fz:1.2|view:side', 'Cold river'], ['fz:3.5|view:side', 'Very warm']],
    x: 'Freezing level high, rain below: <b>icing begins above it</b>, in the thick frontal cloud. Snow usually changes to rain a few hundred metres below the 0 °C level.',
    q: { q: 'Why is a warm atmospheric river more dangerous for a dam than a cold one?', a: ['It rains even at high altitude, so the water runs off at once', 'Warm rain is heavier than cold rain', 'Snow evaporates into the lake', 'Warm air carries less vapour'], c: 0, why: 'With a low freezing level much of the water is stored as snow for weeks.' } },
  { t: 'Dry and warm behind the crest', s: 'Rain shadow and foehn', set: { mode: 'hill', cas: 'vaia', view: 'lee', iv: 800, fz: 2.7, hr: 48, pt: 'Salzburg' },
    b: `<p>October 2018, storm <b>Vaia</b>. The south side of the Alps drowns. On the north side, near Salzburg, only a fraction of that rain falls. The air has lost water on the way up and now sinks.</p>
<table class="tri"><tr><th>Model, 48 hours</th><th></th></tr><tr><td>Dolomites</td><td><span data-v="dol"></span> mm</td></tr><tr><td>Salzburg</td><td><span data-v="sal"></span> mm</td></tr></table>
<ul><li>Blue air ribbons are moist, orange ones dry.</li><li>Up, in cloud: cooling at about 6 °C per km at these temperatures. Down, without cloud: warming at <b>10 °C per km</b>.</li><li>From a crest at 3 km down to 0.5 km this makes the air about <b><span data-v="foe"></span> °C</b> warmer than at the same height on the other side.</li></ul>`,
    acts: [['cas:vaia|iv:800|ang:0|fz:2.7|hr:48|pt:Salzburg|view:lee', 'Alps'], ['cas:cal|iv:450|ang:0|fz:2.7|hr:72|pt:Reno|view:lee', 'Sierra Nevada'], ['view:side', 'From the side']],
    x: '<b>Foehn</b>: warm, dry and gusty wind on the lee side. Dry adiabatic lapse rate 1 °C per 100 m, saturated about 0.6 °C per 100 m. Expect turbulence and mountain waves.',
    q: { q: 'Which weather is typical behind the mountains while the river rains on the other side?', a: ['Dry, warm and gusty foehn', 'The heaviest rain of all', 'Dense radiation fog', 'Snow down to the valley'], c: 0, why: 'The air has rained out and warms at the dry adiabatic rate while it sinks.' } },

  { g: 'How strong is it?' },
  { t: 'The scale from 1 to 5', s: 'Strength and hours', set: { cas: 'des', t: 36, view: 'map', lay: 'iv', at: 'Dublin' },
    b: `<p>Since 2019 there is a scale from <b>AR 1</b> to <b>AR 5</b>. It is valid for <b>one place</b>. You need two numbers: the highest IVT and how many hours it stays above 250.</p>
<canvas class="scr chart" id="lesCv" data-f="sca" width="720" height="460" aria-label="Scale: maximum transport against duration"></canvas>
<p>Dublin during Desmond: highest IVT <b><span data-v="mxB"></span></b>, <b><span data-v="hB"></span> hours</b> above 250. That makes <b>AR <span data-v="cB"></span></b>.</p>`,
    acts: [['at:Dublin', 'Dublin'], ['at:London', 'London'], ['at:Glasgow', 'Glasgow'], ['at:Lisbon', 'Lisbon']],
    x: 'Steps of 250, then a correction: <b>less than 24 hours</b> one step down, <b>48 hours or more</b> one step up.',
    q: { q: 'The highest IVT is 800 and it lasts 50 hours. Which category?', a: ['AR 4', 'AR 3', 'AR 2', 'AR 1'], c: 0, why: '750 to 1000 is AR 3. More than 48 hours lifts it by one step.' } },
  { t: 'Weak but long, strong but short', s: 'Compare three places', set: { cas: 'cal', t: 36, view: 'map', lay: 'iv', at: 'Los Angeles' },
    b: `<canvas class="scr chart" id="lesCv" data-f="two" width="720" height="460" aria-label="Three places on the scale"></canvas>
<ul><li><b>Los Angeles</b>, February 2017: at most <span data-v="mxL"></span>, but <span data-v="hL"></span> hours. AR <span data-v="cL"></span>.</li><li><b>San Francisco</b>, same river: <span data-v="mxS"></span> and <span data-v="hS"></span> hours. AR <span data-v="cS"></span>.</li></ul>
<p>In the second picture you see the days as a diary. The dashed line is the threshold of 250.</p>`,
    acts: [['at:Los Angeles', 'Los Angeles'], ['at:San Francisco', 'San Francisco'], ['tab:wx', 'Diary in the tab Rivers']],
    x: 'Compare with tropical storms: their scale uses only the <b>wind</b>. The river scale uses <b>transport and duration</b>, because rain does the damage.',
    q: { q: 'River A: maximum 600, 60 hours. River B: maximum 800, 12 hours. Which is higher on the scale?', a: ['A, because of its long duration', 'B, because of its higher maximum', 'Both are the same', 'Neither reaches the scale'], c: 0, why: 'A: step 2, plus one = AR 3. B: step 3, minus one = AR 2.' } },
  { t: 'Good or bad?', s: 'Drought and flood', set: { cas: 'cal', t: 48, view: 'coast', lay: 'rt', haze: false, flow: 'off' },
    b: `<p>Most rivers are <b>useful</b>. On the west coast of the USA a few of them bring <b>30 to 50 %</b> of the rain and snow of a whole year. Without them there is drought.</p>
<table class="tri"><tr><td><b>AR 1</b></td><td>mostly useful</td></tr><tr><td><b>AR 2</b></td><td>mostly useful, sometimes dangerous</td></tr><tr><td><b>AR 3</b></td><td>both in equal parts</td></tr><tr><td><b>AR 4</b></td><td>mostly dangerous</td></tr><tr><td><b>AR 5</b></td><td>dangerous</td></tr></table>
<p>It also depends on the ground. After weeks of rain even a moderate river brings floods and landslides.</p>`,
    acts: [['cas:cal|h:48|lay:rt|view:coast', 'California, total rain'], ['cas:bc|h:48|lay:rt|view:coast', 'British Columbia'], ['cas:des|h:48|lay:rt|view:coast', 'England']],
    x: 'Warm-sector rain is long and steady. Expect <b>low cloud, poor visibility and wet runways for many hours</b>, not just a passing shower.',
    q: { q: 'What do atmospheric rivers mean for California?', a: ['An important source of water and a flood danger', 'Only drought', 'Only fog without rain', 'Nothing, they all pass far to the north'], c: 0, why: 'A few events a year bring a large part of the water. The strongest ones cause floods.' } },

  { g: 'Four real rivers' },
  { t: 'Desmond, England 2015', s: 'Rain for more than a day', set: { cas: 'des', t: 0, view: 'coast', at: 'Carlisle', play: true },
    b: `<p>From 4 to 6 December 2015 a river from the Caribbean region pointed at Cumbria and hardly moved.</p>
<ul><li>Carlisle was inside it for <b><span data-v="hCa"></span> hours</b>.</li><li>Honister Pass: 341.4 mm in 24 hours. Thirlmere: 405 mm in 48 hours. Both were British records.</li><li>About 5,200 homes were flooded. Lancaster lost its power, 61,000 homes were dark.</li><li>Dublin Airport cancelled dozens of flights because of the wind.</li></ul>`,
    acts: [['h:0|lay:|haze:1|flow:vap|view:coast|play:1', 'Play'], ['h:36|haze:1|flow:vap|view:map|lay:iv|play:0', 'At its peak'], ['h:72|haze:0|flow:off|view:coast|lay:rt|play:0', 'Total rain']],
    x: 'A front that lies <b>parallel to the upper wind</b> hardly moves. It is called quasi-stationary, and the rain falls on the same places.',
    q: { q: 'What made Desmond a record event?', a: ['The river stayed over the same hills for more than a day', 'A single very strong thunderstorm', 'Extreme cold and snow', 'A tropical cyclone hit England'], c: 0, why: 'Strong transport, a long duration and hills across the wind.' } },
  { t: 'Oroville, California 2017', s: 'A dam in danger', set: { cas: 'cal', t: 36, view: 'coast', at: 'Oroville' },
    b: `<p>The winter had already been very wet. Then this Pineapple Express reached the Sierra Nevada.</p>
<ul><li>6 to 10 February: about <b>330 mm</b> of rain in the Feather River basin above the lake.</li><li>7 February: the concrete of the main spillway broke open.</li><li>11 February: water ran over the emergency spillway for the first time. The slope below washed away.</li><li>12 February: about <b>188,000 people</b> had to leave their homes.</li></ul>
<p>The freezing level was high, so a large area of the mountains got rain instead of snow.</p>`,
    acts: [['h:36|view:coast', '7 Feb, 12 UTC'], ['h:72|view:coast', '9 Feb, 00 UTC'], ['tab:hill', 'Look at the mountains']],
    x: 'High freezing level + long rain + full reservoirs: weather on the ground decides about roads, power and staff at your destination.',
    q: { q: 'Why did so much water reach the reservoir at once?', a: ['The freezing level was high, so it rained even in the mountains', 'The lake was frozen', 'It only snowed', 'The wind blew the lake over the dam'], c: 0, why: 'Rain runs off at once. Snow would have stayed on the mountain.' } },
  { t: 'Cut off, British Columbia 2021', s: 'All roads closed', set: { cas: 'bc', t: 36, view: 'coast', at: 'Hope' },
    b: `<p>14 and 15 November 2021. The river brought 277 mm of rain to the small town of <b>Hope</b>.</p>
<ul><li>Landslides and floods cut <b>every highway</b> and <b>every railway</b> between Vancouver and the interior of Canada.</li><li>At least five people died.</li><li>Vancouver Airport itself had only minor delays. But freight, crews and passengers could not get there by land.</li></ul>
<p>In the model Hope is inside the river for about <b><span data-v="hHo"></span> hours</b>.</p>`,
    acts: [['h:0|view:coast|play:1', 'Play'], ['h:36|view:map|lay:iv|play:0', 'On the chart'], ['tab:hill', 'Look at the mountains']],
    x: 'An open runway is not enough. <b>Access roads, fuel supply, handling and hotels</b> belong to the plan for a destination or an alternate.',
    q: { q: 'What was the main problem for aviation in Vancouver?', a: ['The city was cut off by land while the airport stayed open', 'The runways were under water for weeks', 'Volcanic ash', 'The airport was closed because of snow'], c: 0, why: 'The airport kept working. The roads and railways did not.' } },
  { t: 'Vaia, Alps 2018', s: 'A river across the Mediterranean', set: { cas: 'vaia', t: 66, view: 'coast', at: 'Belluno' },
    b: `<p>28 and 29 October 2018. A river from North Africa crossed the Mediterranean and hit the southern Alps at a right angle.</p>
<ul><li>Up to <b>850 mm</b> of rain fell in three days in the eastern Alps.</li><li>At the end came a cold front with gusts that flattened whole forests.</li><li>In Venice the wind blew along the Adriatic and pushed the sea into the city.</li></ul>
<p>So Europe has atmospheric rivers too, not only on the Atlantic coast.</p>`,
    acts: [['h:24|view:coast|play:1', 'Play'], ['h:66|view:map|lay:iv|play:0', '29 Oct, 18 UTC'], ['h:66|view:cut|cu:0.15|play:0', 'Cut across']],
    x: 'South foehn situation: low over the western Mediterranean, moist southerly flow. <b>Heavy rain in the south</b> of the Alps, foehn in the north.',
    q: { q: 'Which flow brings the heaviest rain to the southern Alps?', a: ['Moist air from the south, from the Mediterranean', 'Dry air from the northeast', 'Cold air from the Baltic', 'Calm air in a high'], c: 0, why: 'It rises on the southern slopes and rains out there.' } },

  { g: 'For pilots' },
  { t: 'Shear close to the ground', s: 'The low-level jet', set: { mode: 'port', cas: 'des', apt: 'Newcastle', t: 42, view: 'field' },
    b: `<p>Newcastle on the evening of 5 December 2015. The arrows show the wind at different heights above the airport.</p>
<ul><li>Newcastle at the surface: about <b><span data-v="nSf"></span> kt</b>.</li><li>At 1,600 ft: <b><span data-v="nUp"></span> kt</b>.</li><li>So the wind changes by <b><span data-v="nSh"></span> kt</b> within the last minute or two of the approach.</li></ul>
<p>Coming down with a headwind you <b>lose</b> headwind. The indicated speed drops and you sink below the glide path. The low-level jet of the river is the reason.</p>`,
    acts: [['apt:Newcastle|h:42|view:field', 'Newcastle'], ['apt:Isle of Man|h:42|view:field', 'Isle of Man'], ['apt:Sacramento|h:36|view:field', 'Sacramento']],
    x: 'Headwind decreases on the approach: airspeed falls, <b>undershoot</b>. Add thrust early. Expect it ahead of a cold front with a strong low-level jet.',
    q: { q: 'On final the headwind drops quickly from 45 to 15 kt. What happens first?', a: ['Airspeed drops and the aircraft sinks below the glide path', 'Airspeed rises and the aircraft climbs', 'Nothing, the ground speed stays the same', 'The aircraft turns by itself'], c: 0, why: 'The mass keeps its ground speed for a moment, so airspeed and lift fall.' } },
  { t: 'Crosswind and wet runway', s: 'Would you land in Venice?', set: { mode: 'port', cas: 'vaia', apt: 'Venice', t: 66, view: 'field' },
    b: `<p>29 October 2018, 18 UTC. The wind blows from the southeast, nearly at a right angle to runways 04 and 22.</p>
<ul><li>Crosswind with gusts at 18 UTC: <b><span data-v="vX"></span> kt</b>.</li><li>Rain for days: the runway is wet, perhaps with standing water. Then the limit is lower and the landing distance longer.</li><li>Look at the band below the diagram in the tab. When does it get better?</li></ul>`,
    acts: [['apt:Venice|h:48|view:field', '29 Oct, 00 UTC'], ['apt:Venice|h:66|view:field', '29 Oct, 18 UTC'], ['apt:Venice|h:78|view:field', '30 Oct, 06 UTC']],
    x: 'Crosswind = wind speed × sine of the angle. Standing water of more than <b>3 mm</b> means danger of aquaplaning. Dynamic aquaplaning speed in kt: about 9 × √(tyre pressure in psi).',
    q: { q: 'Runway 22, wind 140° with 40 kt. How large is the crosswind?', a: ['About 39 kt from the left', 'About 20 kt from the left', 'About 39 kt from the right', 'About 7 kt from the right'], c: 0, why: 'The angle is 80°. 40 × sin 80° = 39 kt. 140° lies to the left of 220°.' } },
  { t: 'Which level?', s: 'Ice in the thick cloud', set: { mode: 'fly', cas: 'cal', route: 'sfo-yvr', fl: 180, u: 0.5, view: 'route' },
    b: `<p>San Francisco to Vancouver along the coast. Violet means <b>cloud between 0 and −20 °C</b>: there you must expect icing.</p>
<canvas class="scr chart" id="lesCv" data-f="fli" width="720" height="360" aria-label="Section along the route with cloud, icing and freezing level"></canvas>
<table class="tri"><tr><th>Level</th><th>Distance with icing</th></tr><tr><td>FL100</td><td><span data-v="i100"></span> NM</td></tr><tr><td>FL180</td><td><span data-v="i180"></span> NM</td></tr><tr><td>FL350</td><td><span data-v="i350"></span> NM</td></tr></table>
<p>A jet climbs through this layer in minutes. A turboprop stays in it for the whole flight.</p>`,
    acts: [['fl:100|view:route', 'FL100'], ['fl:180|view:route', 'FL180'], ['fl:350|view:route', 'FL350']],
    x: 'Warm river air holds a lot of liquid water: <b>moderate to severe icing</b> is possible above the freezing level, mostly from 0 to −15 °C. Below −40 °C there is only ice, and no airframe icing from droplets.',
    q: { q: 'Where is airframe icing most likely in this frontal cloud?', a: ['Just above the freezing level', 'Well below the freezing level', 'At FL350 at −50 °C', 'In clear air above the cloud'], c: 0, why: 'There the cloud contains many supercooled droplets.' } },
  { t: 'The jet above the river', s: 'Tailwind and headwind', set: { mode: 'fly', cas: 'cal', route: 'hnl-sfo', fl: 350, u: 0.6, view: 'route' },
    b: `<p>The temperature contrast at the front does not only drive the low-level jet. High above it blows the <b>jet stream</b>. Honolulu to San Francisco lies exactly along it.</p>
<table class="tri"><tr><th>FL350, 7 Feb 2017</th><th>Time</th></tr><tr><td>to San Francisco</td><td><span data-v="hE"></span> h</td></tr><tr><td>back to Honolulu</td><td><span data-v="hW"></span> h</td></tr></table>
<p>Same distance, same airspeed: <b><span data-v="hD"></span> more</b> on the way back. This decides about fuel and payload.</p>`,
    acts: [['back:0|view:route', 'To San Francisco'], ['back:1|view:route', 'Back to Honolulu'], ['back:0|view:air', 'At the aircraft']],
    x: '<b>Thermal wind</b>: with cold air on the left (northern hemisphere) the westerly wind grows with height. The jet core lies in the warm air, just below the tropopause.',
    q: { q: 'Why is the wind over the front so strong at FL350?', a: ['The horizontal temperature contrast makes the wind grow with height', 'The vapour pushes the air', 'The Coriolis force disappears there', 'The mountains reflect the wind'], c: 0, why: 'Cold air on one side, warm air on the other: the pressure surfaces get steeper with height.' } },
  { t: 'Planning around a river', s: 'Checklist', set: { cas: 'bc', t: 18, view: 'sky', cloud: true, at: 'Vancouver', play: true },
    b: `<p>Rivers of this size are often forecast <b>several days</b> ahead. The exact place where they hit the coast is less certain.</p>
<ul><li><b>Destination</b>: rain for 12 to 48 hours. Waiting an hour does not help.</li><li><b>Alternate</b>: choose one outside the river or on the <b>dry side</b> of the mountains. There, check for foehn and turbulence.</li><li><b>Runway</b>: wet or standing water, crosswind, longer landing distance.</li><li><b>Approach</b>: low cloud, low-level jet with shear.</li><li><b>Climb and descent</b>: icing above the freezing level. High ground nearby is hidden in cloud.</li><li><b>Ground</b>: are roads, fuel and hotels available?</li></ul>`,
    acts: [['h:18|view:sky|play:1', 'Play'], ['tab:port', 'Airport'], ['tab:fly', 'Flight']],
    x: 'Where to look: significant weather chart (fronts, icing, turbulence, jets), <b>TAF</b>, <b>SIGMET</b>, aerodrome and wind shear warnings, runway condition report.',
    q: { q: 'Your destination lies in a slow atmospheric river. Which alternate is best?', a: ['One outside the river or on the lee side of the mountains', 'The next one along the same coast in the same rain', 'The one with the highest rainfall', 'None is needed because showers pass quickly'], c: 0, why: 'The band is only a few hundred kilometres wide, but it can stay for a day or more.' } },
  { t: 'All in one picture', s: 'Repeat before the quiz', set: { cas: 'des', t: 6, view: 'sky', cloud: true, play: true },
    b: `<table class="tri"><tr><td><b>What</b></td><td>long, narrow band of water vapour in strong wind</td></tr><tr><td><b>Where</b></td><td>warm sector, ahead of the cold front</td></tr><tr><td><b>Height</b></td><td>mainly below 10,000 ft</td></tr><tr><td><b>Rain</b></td><td>where the air is lifted: front and mountains</td></tr><tr><td><b>Lee side</b></td><td>dry, warm, gusty: foehn</td></tr><tr><td><b>Scale</b></td><td>AR 1 to 5 from maximum IVT and hours</td></tr><tr><td><b>Pilot</b></td><td>shear, crosswind, wet runway, icing, long duration</td></tr></table>`,
    acts: [['h:6|view:sky|play:1', 'Play once more'], ['tab:hill', 'Mountains'], ['tab:port', 'Airport'], ['tab:practice', 'To the quiz']],
    x: 'Three ingredients for a flood: <b>much vapour, strong wind against a mountain, many hours</b>.',
    q: { q: 'Which three things together make a river most dangerous?', a: ['Strong transport, wind straight at the mountains, long duration', 'Weak wind, cold air, short duration', 'High pressure, dry air, clear sky', 'Strong jet at FL350, dry ground, no mountains'], c: 0, why: 'Much water, strong lifting, many hours.' } },
];
let LES = null, curL = -1;
const freshS = s => { Object.assign(S, DEF, { mode: 'wx' }, s); if (s.at && s.mk === undefined) S.mk = true; if (s.view === undefined) S.view = TAB0[S.mode]; if (S.mode === 'hill') hillSet(s); };
// Vorgaben des Gebirges, soweit die Lektion nichts anderes sagt
const hillSet = s => { const b = AR.BLK[S.cas]; for (const [k, v] of [['iv', b.ivt], ['fz', b.fz], ['hr', b.hr], ['ang', 0]]) S[k] = s && s[k] !== undefined ? s[k] : v; };
function openLesson(k) { curL = k; quizOff(); freshS(LESSONS.filter(x => !x.g)[k].set); loadWx(S.cas); placeMark(); buildViews(); go(S.view); syncUi(); lesAfter(); }
let NV = {};                                                                // Zahlen im Text aus dem Modell; je Fall, sobald er geladen ist
const hmS = h => `${Math.floor(h + 1e-6)}:${String(Math.round(h * 60) % 60).padStart(2, '0')}`;
function lesNums() {
  const HB = BLOCK.H, set = (k, f) => { if (NV[k] === undefined) NV[k] = f(); }, dia = (k, n) => { const q = AR.city(n); return AR.diary(k, q.x, q.y); }, r10 = v => Math.round(v / 10) * 10, col = (k, t, u) => { const q = AR.riverAt(AR.river(k, t), u); return AR.column(k, t, q.x, q.n); };
  const rate = (k, n, o) => { const b = AR.BLK[k], p = b.pts.find(q => q[0] === n), [s, t] = AR.toBlk(k, p[1], p[2]); return AR.blkAt(AR.slope(HB[k], Object.assign({ ivt: b.ivt, ang: 0, fz: b.fz }, o)).P, s, t); };
  if (AR.WX.des) { set('lenD', () => fmt(Math.round(AR.river('des', 36).len / 100) * 100)); set('corD', () => r10(AR.across(AR.river('des', 36), 0.3).core)); set('belD', () => Math.round(AR.below(col('des', 36, 0.3), 3) * 100)); set('amD', () => Math.round(AR.across(AR.river('des', 24), 0.3).flow / AR.AMAZON)); const d = dia('des', 'Dublin').best, c = dia('des', 'Carlisle').best; set('mxB', () => fmt(r10(d.mx))); set('hB', () => Math.round(d.h)); set('cB', () => d.cat); set('hCa', () => Math.round(c.h));
    set('dfz', () => { const q = AR.riverAt(AR.river('des', 36), 0.2), f = o => AR.val('des', 'fz', 36, q.x + q.tn * o, q.n - q.tx * o); return fmt(Math.round((f(500) - f(-500)) * AR.FTM / 500) * 500); }); const p = AR.port('Newcastle', 42); set('nSf', () => Math.round(p.ff)); set('nUp', () => Math.round(p.up[1].kt)); set('nSh', () => Math.round(p.sh)); }
  if (AR.WX.cal) { const s = dia('cal', 'San Francisco').best, l = dia('cal', 'Los Angeles').best; set('mxS', () => r10(s.mx)); set('hS', () => Math.round(s.h)); set('cS', () => s.cat); set('mxL', () => r10(l.mx)); set('hL', () => Math.round(l.h)); set('cL', () => l.cat); set('belC', () => Math.round(AR.below(col('cal', 36, 0.3), 3) * 100)); for (const f of [100, 180, 350]) set('i' + f, () => r10(AR.flight('cal', 'sfo-yvr', 36, f).ice)); const e = AR.flight('cal', 'hnl-sfo', 36, 350), w = AR.flight('cal', 'hnl-sfo', 36, 350, true); set('hE', () => hmS(e.h)); set('hW', () => hmS(w.h)); set('hD', () => { const m = Math.round((w.h - e.h) * 60); return `${Math.floor(m / 60)} hours ${m % 60} minutes`; }); }
  if (AR.WX.bc) set('hHo', () => Math.round(dia('bc', 'Hope').best.h)); if (AR.WX.vaia) set('vX', () => Math.round(AR.port('Venice', 66).best.x));
  if (HB.bc) { set('h0', () => r10(rate('bc', 'Hope') * 48)); set('hr30', () => r10(rate('bc', 'Hope', { ang: 30 }) * 48)); set('hl30', () => r10(rate('bc', 'Hope', { ang: -30 }) * 48)); } if (HB.des) { set('hoR', () => Math.round(rate('des', 'Honister Pass'))); set('ho24', () => r10(rate('des', 'Honister Pass') * 24)); } if (HB.vaia) { set('dol', () => r10(rate('vaia', 'Dolomites') * 48)); set('sal', () => r10(rate('vaia', 'Salzburg') * 48)); } set('foe', () => Math.round(AR.foehn(3, 0.5)));
  return NV;
}
function drawLes() { const c = $('#lesCv'); if (c && FIG[c.dataset.f]) FIG[c.dataset.f](c); }
let lesK = '';
const LNEED = { h0: 'bc', ho24: 'des', dol: 'vaia' };
function lesAfter() {
  const e = $$('#lessons [data-v]'); if (e.length) { for (const x of e) if (LNEED[x.dataset.v]) loadBlk(LNEED[x.dataset.v]); const o = lesNums(); e.forEach(x => { const v = o[x.dataset.v] === undefined ? '…' : String(o[x.dataset.v]); if (x.textContent !== v) x.textContent = v; }); }
  const c = $('#lesCv'); if (!c) { lesK = ''; return; } if (c.dataset.f === 'two') loadWx('bc'); const k = [curL, c.dataset.f, S.cas, Object.keys(AR.WX).length, S.t.toFixed(1), S.px, S.pn, S.mk, S.cu.toFixed(3), S.iv, S.ang, S.fz, Math.round(S.hr), S.pt, S.apt, S.route, S.fl, S.back, S.u.toFixed(2), S.mode, BLOCK.key, !!HGN(), isDark()].join(); if (k === lesK && c._d) return; lesK = k; c._d = 1; drawLes();
}
const NUMK = ['cu', 'iv', 'ang', 'fz', 'hr', 'fl', 'u'], BOOLK = ['cloud', 'haze', 'iso', 'axis', 'mk', 'hc', 'back'];
function act(code) {
  let view = '', play = false; const cas0 = S.cas; for (const c of code.split('|')) {
    const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'tab') { if (S.mode !== v && MV[v]) { S.play = false; } Rahmen.show(v); return; }
    if (k === 'view') view = v; else if (k === 'play') play = v === '1'; else if (k === 'at') { S.at = v; S.mk = !!v; } else if (k === 'cas') { S.cas = v; loadWx(v); if (v !== cas0 && !/(^|\|)at:/.test(code)) { S.mk = false; S.at = ''; } } else if (k === 'apt') { S.apt = v; S.cas = AR.PORTS[v].c; loadWx(S.cas); } else if (k === 'h') S.t = +v; else S[k] = NUMK.includes(k) ? +v : BOOLK.includes(k) ? v === '1' : v;
  }
  placeMark(); S.play = play; if (view || /cas:|route:|apt:/.test(code)) go(view || S.view); else { refresh(); follow(); } syncUi();
}
const isActive = code => code.split('|').every(c => { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), pl = /play:1/.test(code); if (k === 'tab') return false; if (k === 'h' || k === 'hr' || k === 'u') { if (S.play) return pl; if (pl) return false; return Math.abs((k === 'h' ? S.t : S[k]) - v) < 0.01; } if (k === 'play') return S.play === (v === '1'); return BOOLK.includes(k) ? S[k] === (v === '1') : String(S[k]) === v; });
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'atmospheric-rivers', open: openLesson, act, isActive, after: () => { lesK = ''; lesAfter(); } }); }
if (typeof module !== 'undefined') module.exports = LESSONS;
