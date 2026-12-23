// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Wetterlage, Zeit, Ort und Ansicht ein (Rest = DEF).
// Inhalt nach EASA 050 07 02 (blockierendes Hoch) und 050 08 03 (Kaltlufttropfen). Zahlen mit data-v kommen aus den ERA5-Feldern (lesNums).
const LESSONS = [
  { g: 'The train and the block' },
  { t: 'A normal week: westerly train', s: 'One low after the other', set: { cas: 'west', t: 96, view: 'sky', trk: 'pm', at: 'London', play: true },
    b: `<p>This is real weather from <b>February 2020</b>. A strong jet stream blows from west to east. Lows form on it and run along it like trains on a track: storm Ciara on the 9th, storm Dennis on the 15th and 16th.</p>
<ul><li>Open the surface chart, press play and follow the pink tracks of the lows.</li><li>Look at London in the diary. The pressure goes up and down every day or two.</li></ul><canvas class="scr chart" id="lesCv" data-f="dia" width="720" height="380" aria-label="Pressure, temperature, rain and weather in London during the ten days"></canvas>`,
    acts: [['view:sky', '3D sky'], ['view:chart|lay:sfc', 'Surface chart'], ['view:relief', '500 hPa surface'], ['play:1', 'Play']],
    x: 'Westerly situation: a fast change of warm sector, cold front and showers. A frontal low crosses the Atlantic in a few days.',
    q: { q: 'What steers the lows in a westerly situation?', a: ['The strong westerly wind aloft', 'The temperature of the sea', 'The rotation of the high near the Azores', 'The surface wind'], c: 0, why: 'Lows move with the upper flow, roughly parallel to the jet stream.' } },
  { t: 'Then the track is closed', s: 'A blocking high', set: { cas: 'omega', t: 228, view: 'relief' },
    b: `<p>August 2010. The landscape is the <b>500 hPa surface</b>, about 18,000 ft above the ground. Orange means high, blue means low.</p>
<p>Over Russia stands a wide <b>hill</b>. The westerly wind cannot cross it. It has to go around. This is a <b>blocking anticyclone</b>: a warm high that hardly moves and stops the normal westerly flow.</p>
<ul><li>Follow the moving air. Where does it split or turn?</li><li>Compare with February 2020: there the lines run straight from west to east.</li></ul>`,
    acts: [['cas:omega|h:228|view:relief', 'August 2010'], ['cas:west|h:96|view:relief', 'February 2020'], ['cas:omega|h:228|view:chart', 'As a chart']],
    x: 'Blocking anticyclone: a warm, high-reaching anticyclone, quasi-stationary, mostly at 50° to 70° N. It diverts the lows to the north and south.',
    q: { q: 'What is a blocking anticyclone?', a: ['A high that hardly moves and interrupts the westerly flow', 'A small, fast high between two lows', 'A cold high over winter snow, only near the ground', 'The permanent high near the Azores'], c: 0, why: 'It reaches through the whole troposphere and turns the lows away from their normal track.' } },
  { t: 'Same weather tomorrow', s: 'What blocking means on the ground', set: { cas: 'omega', t: 228, view: 'sky', at: 'London', mk: true },
    b: `<p>Both lines show the pressure in <b>London</b> over ten days.</p><p><canvas class="scr chart" id="lesCv" data-f="cmp" width="720" height="380" aria-label="Pressure in London over ten days: large swings in February 2020, small ones in August 2010"></canvas></p>
<p>In the westerly train the pressure changed by <b><span data-v="dpW"></span> hPa</b> from one day to the next, on average. In the block it was only <b><span data-v="dpO"></span> hPa</b>.</p>
<ul><li>In a block, “tomorrow like today” is a good first guess.</li><li>That is good news only if today is good. Zurich had rain on <span data-v="wetZ"></span> of 15 days, Moscow on <span data-v="wetM"></span>.</li></ul>`,
    acts: [['at:London', 'London'], ['at:Zurich', 'Zurich'], ['at:Moscow', 'Moscow'], ['tab:wx', 'Open the diary']],
    x: 'Persistence: under a block the same weather repeats for days or weeks. Under the high it is mostly dry. On the edges the rain repeats.',
    q: { q: 'Your aerodrome lies at the edge of a blocking high, below the trough next to it. What do you expect for the coming days?', a: ['Unsettled weather again and again', 'Fast improvement tomorrow', 'Dry and sunny weather in every case', 'A new airmass every six hours'], c: 0, why: 'The trough is as stationary as the high. Its showers and rain return every day.' } },
  { t: 'Is it really a block?', s: 'Measure it', set: { cas: 'omega', t: 180, view: 'chart', idx: true, flow: 'off' },
    b: `<p>Normally the 500 hPa surface slopes down towards the pole. In a block the slope is <b>reversed</b>: the surface at 60° N is higher than at 40° N. The wind south of the high then blows from the <b>east</b>.</p>
<p>The bar along 60° N turns <b>red</b> where that is true.</p><canvas class="scr chart" id="lesCv" data-f="hov" width="720" height="460" aria-label="Diagram of longitude against date. Red cells are blocked."></canvas>
<ul><li>The diagram collects all days, one line for each.</li><li>One red day is not enough. Forecasters ask for about <b>five days</b> in the same region.</li><li>Compare the three cases.</li></ul>`,
    acts: [['cas:omega|h:180', 'August 2010'], ['cas:dipole|h:156', 'February 2018'], ['cas:west|h:180', 'February 2020']],
    x: 'You do not need the index in the exam. Remember its two parts: the westerlies are reversed or interrupted, and it lasts for days.',
    q: { q: 'Which wind do you find aloft on the southern side of a blocking high in the northern hemisphere?', a: ['Easterly', 'Westerly', 'No wind up to the tropopause', 'Always the subtropical jet'], c: 0, why: 'The air flows clockwise around a high. On its southern side that means from east to west.' } },

  { g: 'Why it stops' },
  { t: 'Waves around the pole', s: 'Seen from above', set: { mode: 'wave', n: 5, U: 15, A: 90, play: true },
    b: `<p>Look down at the North Pole. The 500 hPa surface is a <b>bowl</b>: low over the cold pole, high over the warm south. The westerly wind circles in it.</p>
<p>The rim is never round. It has <b>long waves</b>, also called <b>Rossby waves</b>: ridges reach north, troughs reach south. Usually there are three to seven around the hemisphere.</p>
<ul><li>Watch a single dot of air. It moves much faster than the wave.</li><li>Count the ridges, then change their number.</li></ul>`,
    acts: [['n:3', '3 waves'], ['n:5', '5 waves'], ['n:7', '7 waves']],
    x: 'Ridge: warm air reaching north, anticyclonic curve. Trough: cold air reaching south, cyclonic curve.',
    q: { q: 'What is a trough on a 500 hPa chart?', a: ['Cold air reaching towards the equator, low contour values', 'Warm air reaching towards the pole, high contour values', 'The core of the jet stream', 'A line of equal temperature'], c: 0, why: 'Cold air columns are thinner, so the 500 hPa surface lies lower there.' } },
  { t: 'Long waves swim upstream', s: 'When does a wave stand still?', set: { mode: 'wave', n: 5, U: 15, A: 90, play: true },
    b: `<p>Every Rossby wave tries to move <b>west</b>, against the wind. The longer the wave, the faster it swims. The westerly wind carries it back <b>east</b>. What you see is the difference.</p><canvas class="scr chart" id="lesCv" data-f="spd" width="720" height="400" aria-label="Speed of the waves over the ground against the number of waves"></canvas>
<ul><li>Many short waves: they run east with the wind.</li><li>Three or four long waves: they <b>stand still</b>. The weather under them stays, too.</li><li>Find the number that hardly moves for a weak and for a strong wind.</li></ul>`,
    acts: [['n:7|U:15', '7 waves'], ['n:4|U:11', '4 waves, 21 kt'], ['n:3|U:20', '3 waves, 39 kt'], ['n:2|U:15', '2 waves']],
    x: 'Short waves move east quickly, long waves slowly. Very long ones are stationary or even move west (retrograde).',
    q: { q: 'Which Rossby waves are most likely to be stationary?', a: ['Long waves in a moderate westerly wind', 'Short waves in a strong westerly wind', 'All waves, whatever their length', 'Only waves near the equator'], c: 0, why: 'Long waves move west through the air fast enough to cancel the westerly wind.' } },
  { t: 'From wave to closed circle', s: 'High in the north, low in the south', set: { mode: 'wave', n: 4, U: 11, A: 60, play: true },
    b: `<p>The wave stands almost still. Now make it <b>higher</b>.</p>
<ul><li>Small wave: the wind meanders, but it still goes around the pole.</li><li>Large wave: the wind on the ridge and in the trough <b>turns back</b>. Closed circles appear.</li></ul>
<p>Look where they are: the closed <b>high</b> sits on the <b>northern</b> side of the jet, the closed <b>low</b> on the <b>southern</b> side. Warm air is trapped in the north, cold air in the south. This is a block with its cut-off lows.</p>`,
    acts: [['A:60', 'Small wave'], ['A:140', 'Larger'], ['A:220', 'Closed circles']],
    x: 'Block: warm air cut off on the poleward side of the jet. Cut-off low: cold air cut off on the equatorward side.',
    q: { q: 'On which side of the jet stream do you find a cut-off low?', a: ['On the equatorward side', 'On the poleward side', 'In the core of the jet', 'Always above a surface low near Iceland'], c: 0, why: 'It is a piece of polar air that was left behind in the south after the trough was pinched off.' } },

  { g: 'Types of blocks' },
  { t: 'Omega block', s: 'Low, high, low', set: { cas: 'omega', t: 216, view: 'chart' },
    b: `<p>9 August 2010. Follow the contour 576 with your finger: around the low near Iceland, far north over the high, down into the next trough at the right edge. It draws the Greek letter <b>Ω</b>.</p>
<ul><li>The <b>high</b> stands in the middle.</li><li>One <b>low</b> sits on each side, usually a little further south. Here the eastern one lies over Siberia, just off the map.</li><li>In the west, moist air streams north again and again. Behind the lows, cool air streams south.</li></ul>`,
    acts: [['view:chart', '500 hPa chart'], ['view:relief', 'As a landscape'], ['view:sky', '3D sky'], ['view:relief|col:t', 'Colour = temperature']],
    x: 'Omega block: a high between two lows, contours like the letter Ω. Very stable, often a week or longer.',
    q: { q: 'Which pressure systems form an omega block?', a: ['A high between two lows', 'A low between two highs', 'Two highs, one north of the other', 'A single low over the ocean'], c: 0, why: 'The jet runs around the low, over the high and around the second low. The contours look like Ω.' } },
  { t: 'High over low', s: 'Dipole or Rex block', set: { cas: 'dipole', t: 156, view: 'relief' },
    b: `<p>End of February 2018. The <b>high</b> lies far in the north, near Iceland and Greenland. The <b>lows</b> lie south of it, over western Europe. The jet stream <b>splits</b>: one branch passes north of the high, one south of the lows.</p><p><canvas class="scr chart" id="lesCv" data-f="typ" width="720" height="330" aria-label="Two small 500 hPa charts: omega block and high over low"></canvas></p>
<ul><li>Between high and low the wind blows from the <b>east</b>, the wrong way round.</li><li>Atlantic lows cannot use their normal track. They run far to the south.</li></ul>`,
    acts: [['view:relief|h:156|trk:', 'As a landscape'], ['view:chart|h:156|lay:500|idx:1|trk:', 'Where is it blocked?'], ['view:chart|h:294|lay:sfc|idx:0|trk:pm', 'Tracks of the lows']],
    x: 'High over low (dipole, Rex block): the high lies on the poleward side, the low on the equatorward side, the jet splits.',
    q: { q: 'What happens to the jet stream at a high-over-low block?', a: ['It splits into a northern and a southern branch', 'It gets stronger and runs straight through', 'It sinks to the surface', 'It changes to an easterly jet around the whole earth'], c: 0, why: 'The flow divides west of the block and joins again east of it (diffluent and confluent flow).' } },
  { t: 'Inside the high', s: 'Warm all the way up', set: { cas: 'omega', t: 228, view: 'trop', at: 'Moscow', mk: true },
    b: `<p>The violet surface is the <b>tropopause</b>, at its true height on this scale. White lines are 1 km apart. Over the block it bulges up. Over the lows it sinks deep down.</p>
<p>Why? Warm air columns are <b>thick</b>. A blocking high is <b>warm</b> from the ground to the tropopause, so its pressure stays high at every level.</p>
<ul><li>Over Moscow the tropopause is at <span data-v="ztM"></span> km. In the low near Iceland on this day it is at <span data-v="ztL"></span> km.</li><li>Look at the section through the high: red means warmer than the average of this latitude.</li></ul>`,
    acts: [['view:trop', 'Tropopause'], ['view:cut|at:Moscow', 'Section'], ['view:relief', '500 hPa surface']],
    x: 'Warm anticyclone: high tropopause that is cold at the top, high pressure at all levels. A cold anticyclone is shallow and disappears on the 500 hPa chart.',
    q: { q: 'Why does a blocking high stay strong up to the tropopause?', a: ['Its air column is warm, so pressure falls slowly with height', 'Its air column is cold, so pressure falls quickly with height', 'Because the ground below it is flat', 'Because the wind at its centre is strong'], c: 0, why: 'In warm air the pressure surfaces are further apart. The high even gets stronger with height.' } },

  { g: 'Weather in a block' },
  { t: 'Summer: heat and haze', s: 'Under the high', set: { cas: 'omega', t: 204, view: 'sky', at: 'Moscow', mk: true },
    b: `<p>Moscow on 8 August 2010, noon UTC: <b><span data-v="tM"></span> °C</b> and hardly a cloud, day after day.</p>
<p>Air sinks in the high, warms up and dries. The ground dries out, so the sun heats the air even more. In 2010 forests and peat burned, and <b>smoke</b> under the inversion brought the visibility at Moscow’s airports down.</p>
<ul><li>See how the cloud bands bend around the high.</li><li>For pilots: high <b>density altitude</b>, haze, and visibility that gets worse each day.</li></ul><canvas class="scr chart" id="lesCv" data-f="dia" width="720" height="380" aria-label="Diary of the marked place"></canvas>`,
    acts: [['at:Moscow', 'Moscow'], ['at:Zurich', 'Zurich'], ['at:London', 'London']],
    x: 'Summer block: heat, dry ground, haze below the inversion, thunderstorms on the edges. Heat and low performance on the same day.',
    q: { q: 'A blocking high stays over your aerodrome for ten summer days. How does the visibility develop?', a: ['It gets worse, haze collects below the inversion', 'It gets better every day', 'It stays above 50 km', 'It changes with each cold front'], c: 0, why: 'No front cleans the air. Dust, smoke and moisture stay trapped below the subsidence inversion.' } },
  { t: 'Winter: grey below, sun above', s: 'Fog and stratus for days', set: { cas: 'fog', t: 264, view: 'sky', at: 'Cologne', mk: true, foc: '8,48.5,0.45' },
    b: `<p>Christmas night 2016. High pressure covers western and central Europe, for days already. The same sinking air now does something else. The nights are long, the ground is cold, and moisture collects under the <b>inversion</b>.</p>
<ul><li>The flat grey layer reaches from France to Germany. The Alps stand out of it. The weather data show them as low cloud. In valleys and near rivers it was <b>fog</b>.</li><li>Mountain tops are in the sun and <b>warmer</b> than the valley.</li></ul><canvas class="scr chart" id="lesCv" data-f="dia" width="720" height="380" aria-label="Diary of the marked place"></canvas>
<p>Hardly any wind and a low sun: often nothing breaks it up. You can plan for the <b>same fog tomorrow</b>.</p>`,
    acts: [['at:Cologne', 'Cologne'], ['at:Paris', 'Paris'], ['at:Vienna', 'Vienna'], ['view:cut|at:Cologne', 'Section']],
    x: 'Winter high over land: subsidence inversion, radiation fog, low stratus, poor visibility, frost. Choose alternates above the inversion or outside the high.',
    q: { q: 'Winter, a blocking high over central Europe. What is the typical problem for a flight to a lowland aerodrome?', a: ['Fog and low stratus that last for days', 'Embedded thunderstorms', 'Strong gusty crosswind', 'Continuous freezing rain'], c: 0, why: 'Under the inversion the cold, moist air stays trapped, and there is no wind to mix it.' } },
  { t: 'Winter: the wrong wind', s: 'Siberian air for Britain', set: { cas: 'dipole', t: 156, view: 'sky', flow: 'sfc', cloud: false, at: 'London', mk: true },
    b: `<p>The high in the north turns clockwise. On its southern side the wind comes from the <b>east</b>. In February 2018 it brought Siberian air all the way to Britain.</p>
<ul><li>Follow the surface wind across the North Sea.</li><li>London, 28 February, noon UTC: <b><span data-v="tL"></span> °C</b> and wind from the east.</li><li>Over the “warm” sea the air became unstable: <b>snow showers</b> on the east coasts.</li><li>At the same time it was <span data-v="tR"></span> °C in Reykjavik, on the warm side of the block.</li></ul>`,
    acts: [['view:sky|flow:sfc|cloud:0', 'Surface wind'], ['view:sky|flow:sfc|cloud:1', 'With clouds'], ['view:relief|col:t', 'Cold air at 500 hPa'], ['at:Reykjavik', 'Reykjavik'], ['at:London', 'London']],
    x: 'A high over Scandinavia or Iceland in winter: easterly flow, very cold continental air over central and western Europe.',
    q: { q: 'A blocking high lies over Scandinavia in January. Which airmass reaches Germany?', a: ['Cold continental air from the east', 'Mild maritime air from the west', 'Hot Saharan air', 'Tropical maritime air'], c: 0, why: 'Germany lies south of the high. There the clockwise flow comes from the east, from the cold continent.' } },
  { t: 'Where do the storms go?', s: 'North and south of the block', set: { cas: 'dipole', t: 294, view: 'chart', lay: 'sfc', trk: 'pm', flow: 'off' },
    b: `<p>The lows do not disappear. They take another way.</p>
<ul><li>Pink lines are the tracks of all deeper surface lows in these two weeks.</li><li><b>2018, high in the north:</b> the lows run far south, past the Azores to Portugal and the Bay of Biscay.</li><li><b>2020, no block:</b> they run past Iceland and Scotland to northern Norway.</li></ul>
<p>So a block brings <b>drought</b> to one region and <b>rain</b> to another, for as long as it stands.</p>`,
    acts: [['cas:dipole|h:294', 'February 2018'], ['cas:west|h:240', 'February 2020'], ['view:sky', '3D sky'], ['view:chart', 'Chart']],
    x: 'A blocking high diverts travelling lows. Regions on their usual track stay dry, the Mediterranean or the far north gets the rain.',
    q: { q: 'What happens to frontal lows that approach a blocking high?', a: ['They slow down and are steered around it', 'They cross it and get stronger', 'They turn into tropical storms', 'They always fill at once'], c: 0, why: 'Lows follow the upper flow, and the flow goes around the block.' } },

  { g: 'The cut-off low' },
  { t: 'Birth of a cut-off low', s: 'Four days in September 2019', set: { cas: 'cut', t: 24, view: 'relief', trk: 'cut', col: 't' },
    b: `<p>Colour now shows the temperature at 500 hPa. Blue is cold air. Press play.</p><p><canvas class="scr chart" id="lesCv" data-f="evo" width="720" height="540" aria-label="Four 500 hPa charts from 9 to 13 September 2019"></canvas></p>
<ul><li><b>Trough:</b> a tongue of cold air reaches from the North Sea to the Alps.</li><li><b>Neck:</b> the tongue gets long and narrow.</li><li><b>Cut off:</b> warm air closes behind it. A round pool of cold air stays in the south.</li><li><b>Alone:</b> the jet runs straight again, far in the north.</li></ul>`,
    acts: [['h:24|play:0', '9 Sep'], ['h:54|play:0', '10 Sep'], ['h:84|play:0', '11 Sep'], ['h:126|play:0', '13 Sep'], ['h:12|play:1', 'Play']],
    x: 'Cut-off low (cold-air pool, cold-air drop): formed when an upper trough is cut off from the polar air. Closed contours and a cold core on the 500 hPa chart.',
    q: { q: 'How does a cut-off low form?', a: ['An upper trough stretches south and loses its link to the cold air', 'A warm front catches up with a cold front', 'Air sinks and warms in a ridge', 'Warm sea water heats the air from below'], c: 0, why: 'The southern end of the trough is pinched off and turns on its own, south of the jet.' } },
  { t: 'Invisible on the surface chart', s: 'Look at 500 hPa', set: { cas: 'cut', t: 96, view: 'chart', lay: 'sfc', foc: '0,41,0.62', flow: 'off' },
    b: `<p>This is the <b>surface</b> chart of 12 September 2019. Where is the low? You see high pressure over most of the region.</p>
<p>Now switch to <b>500 hPa</b>. A deep, round low sits over the coast of Algeria, with <b><span data-v="t5C"></span> °C</b> in its centre. The surface pressure below it is <b><span data-v="pC"></span> hPa</b>.</p>
<ul><li>Cold air is heavy and its column is short. So the low is strong aloft and weak or missing at the ground.</li><li>There are <b>no fronts</b>. The coldest air is in the middle.</li></ul>`,
    acts: [['lay:sfc', 'Surface'], ['lay:500', '500 hPa'], ['lay:both', 'Both']],
    x: 'Identify a cold-air pool on the 500 hPa chart: closed isohypses and closed isotherms with the cold in the centre. The surface chart often shows little or nothing.',
    q: { q: 'On which chart do you recognise a cold-air pool best?', a: ['500 hPa chart', 'Surface chart', 'Chart of the sea temperature', 'Low-level significant weather chart, by its fronts'], c: 0, why: 'It is a feature of the middle and upper troposphere. At the surface the pressure can even be high.' } },
  { t: 'A hole in the tropopause', s: 'Stratosphere at FL250', set: { cas: 'cut', t: 90, view: 'trop', foc: '-2,38,0.7' },
    b: `<p>Look into the funnel. The <b>tropopause</b> sinks from about 12 km around the low to about <b><span data-v="ztC"></span> km</b> in its centre. That is near FL<span data-v="flC"></span>.</p>
<ul><li>Below the tropopause the pool is <b>cold</b>.</li><li>Above it you are in the stratosphere. There the air of a low is relatively <b>warm</b>. In this low that is not yet visible at FL300. The deeper low west of Ireland in August 2010 shows it: blue below, red above.</li></ul><canvas class="scr chart" id="lesCv" data-f="cut" width="720" height="360" aria-label="Section from west to east through the low: temperature against the average, tropopause lowered"></canvas>
<p>Around the funnel blows a ring of strong wind. Near its edge the shear can cause <b>clear-air turbulence</b>.</p>`,
    acts: [['cas:cut|h:90|view:trop|foc:-2,38,0.7', 'Funnel'], ['cas:cut|h:90|view:cut|foc:-2,38,0.7', 'Section'], ['cas:omega|h:228|view:cut|foc:-12,57,0.7', 'Section, August 2010']],
    x: 'Upper low: low tropopause, cold below, relatively warm above it. Over a warm high it is the other way round.',
    q: { q: 'You cruise at FL340 from warm surroundings into an upper cold low. How can the outside air temperature change?', a: ['It rises, because you enter the stratosphere', 'It falls to −80 °C', 'It never changes at a constant flight level', 'It rises, because the low has a warm front'], c: 0, why: 'In the low the tropopause lies below you. The stratosphere there is warmer than the air at this level outside.' } },
  { t: 'Cold on top of warm', s: 'Showers, thunderstorms, flooding', set: { cas: 'cut', t: 132, view: 'sky', foc: '-1,39.5,0.52', at: 'Valencia', mk: true },
    b: `<p>Aloft <b>−10 °C to −15 °C</b>, below a warm September sea. The air column is <b>unstable</b>. In addition the air rises on the <b>eastern side</b> of the low, where moist sea wind reaches the coast.</p>
<ul><li>Find the towers over the east of Spain.</li><li>Look at Valencia. It had rain on <span data-v="wetV"></span> of 8 days, although the surface pressure rose to 1025 hPa.</li></ul><canvas class="scr chart" id="lesCv" data-f="dia" width="720" height="380" aria-label="Diary of the marked place"></canvas>
<p>The low hardly moves, so the storms form over the <b>same place</b> again and again. In September 2019 this caused severe floods in south-east Spain.</p>`,
    acts: [['h:102', '12 Sep'], ['h:126', '13 Sep'], ['h:138', '13 Sep, evening'], ['view:relief|foc:', '500 hPa surface']],
    x: 'Dangers of a cold-air pool: CB and thunderstorms, hail, icing, turbulence, heavy showers. In winter snow showers. Over land strongest in the afternoon.',
    q: { q: 'Why do thunderstorms form in a cut-off low?', a: ['Cold air aloft over warmer air below makes the air unstable', 'The surface pressure is very low', 'A warm front lifts the air slowly', 'The air sinks in its centre'], c: 0, why: 'The large temperature drop with height lets warm, moist air from below rise up to the tropopause.' } },
  { t: 'Parked for days', s: 'July 2021', set: { cas: 'flood', t: 96, view: 'relief', trk: 'cut', play: true, foc: '12,49,0.85' },
    b: `<p>A cut-off low has lost the jet that would push it on. It drifts <b>slowly and without a clear direction</b>. It can stop, turn a loop or even go back west.</p>
<ul><li>This one came from the Atlantic and then stayed near the Alps and southern Germany from the 13th to the 16th.</li><li>On its northern side it wrapped very moist air around western Germany and Belgium. Rain fell on the same hills for hours. Rivers like the <b>Ahr</b> rose to catastrophic floods.</li></ul>
<p>Forecasters fear these lows. A shift of 200 km decides who gets the rain.</p>`,
    acts: [['play:1|h:48', 'Play'], ['view:sky|foc:8,50,0.52|h:96|play:0', '15 July, sky'], ['view:chart|foc:|play:0', 'Track on the chart']],
    x: 'A cold-air pool moves irregularly, often with the low-level wind. It lasts from a few days to more than a week and dies when the air warms up or a new trough picks it up.',
    q: { q: 'How does a cut-off low typically move?', a: ['Slowly and irregularly', 'Eastwards at 50 kt', 'Always towards the north pole', 'Exactly along the jet stream'], c: 0, why: 'It is no longer in the strong westerly flow. The weak wind at low levels pushes it around.' } },
  { t: 'How it ends', s: 'Warmed up or picked up', set: { cas: 'flood', t: 150, view: 'relief', col: 't', trk: 'cut', foc: '14,46,0.9' },
    b: `<p>Two things end a cut-off low.</p>
<ul><li><b>It fills:</b> showers release heat, the cold core warms, the closed contours disappear.</li><li><b>It is picked up:</b> a new trough comes close, takes it along, and it joins the westerly flow again.</li></ul>
<p>Watch the core of July 2021: its centre was at <b><span data-v="z72"></span> m</b> on the 14th and at <b><span data-v="z174"></span> m</b> on the 18th. The pool gets shallower while it drifts towards the Balkans.</p>
<p>A block ends in a similar way: new waves from the west wear the ridge down. The change is hard to forecast, often only a few days ahead.</p>`,
    acts: [['h:72', '14 July'], ['h:120', '16 July'], ['h:174', '18 July'], ['h:48|play:1', 'Play']],
    x: 'Lifetime of a cold-air pool: several days. The heat of condensation in its own showers helps to destroy it.',
    q: { q: 'What weakens a cold-air pool?', a: ['Heat from condensation in its showers', 'Radiation cooling at night', 'Cold air sinking to the ground', 'A stronger temperature difference to its surroundings'], c: 0, why: 'The low lives from its cold core. When the core warms up, the 500 hPa surface rises again.' } },

  { g: 'Flying with it' },
  { t: 'Through the cold pool', s: 'Lisbon to Rome at FL300', set: { mode: 'fly', cas: 'cut', t: 84, route: 'lis-rom', fl: 300, u: 0.42, view: 'air' },
    b: `<p>An A321neo flies through the low of 11 September 2019. The altimeter shows FL300 all the way.</p><canvas class="scr chart" id="lesCv" data-f="pro" width="720" height="360" aria-label="Height profile along the route with tropopause, cloud and thunderstorms"></canvas>
<ul><li><b>True altitude:</b> from high to low, look out below. It drops from <span data-v="ftA"></span> ft to <span data-v="ftB"></span> ft without any change on the altimeter.</li><li><b>Wind:</b> the crosswind changes sides at the centre.</li><li><b>Towers:</b> red columns are areas where thunderstorms are likely. Because the tropopause is low, their tops are lower than in the warm air.</li></ul>`,
    acts: [['u:0.05|play:0', 'Before'], ['u:0.42|play:0', 'In the low'], ['u:0.85|play:0', 'Behind'], ['u:0|play:1', 'Fly the leg'], ['view:route', 'Whole route']],
    x: 'Northern hemisphere, flight through the centre of a low from west to east: wind first from the north (left), then from the south (right). True altitude lowest in the centre.',
    q: { q: 'You fly at a constant flight level from a warm high into a cold low. What happens to your true altitude?', a: ['It decreases', 'It increases', 'It stays the same', 'It only changes with the QNH setting'], c: 0, why: 'The pressure surface that you follow slopes down towards the cold low.' } },
  { t: 'Planning a week in a block', s: 'The same headwind every day', set: { mode: 'fly', cas: 'omega', t: 204, route: 'gan-snn', fl: 300, view: 'route' },
    b: `<p>The flight Gander–Shannon in both directions, once a day at FL300, for ten days.</p><canvas class="scr chart" id="lesCv" data-f="two" width="720" height="420" aria-label="Flight times on ten days in February 2020 and August 2010"></canvas>
<ul><li><b>Westerly jet 2020:</b> up to <b><span data-v="wbW"></span></b> westbound, only <b><span data-v="ebW"></span></b> eastbound.</li><li><b>Block 2010:</b> the jet over the Atlantic is weak and bent. The times hardly change: <b><span data-v="ebO"></span></b> to the east and <b><span data-v="wbO"></span></b> to the west, day after day.</li></ul>
<p>In a block, plan like this:</p><ul><li>Fuel and times from yesterday are a good first estimate. Still use today’s forecast.</li><li>Under a winter high: alternates outside the fog area.</li><li>Close to a cut-off low: thunderstorms, extra fuel, and a second look at the newest forecast.</li></ul>`,
    acts: [['cas:omega|h:204|route:gan-snn', 'August 2010, east'], ['cas:west|h:108|route:gan-snn', 'February 2020, east'], ['cas:west|h:12|route:snn-gan', 'February 2020, west']],
    x: 'Blocking splits or weakens the jet over the region. Strong winds then lie unusually far north or south.',
    q: { q: 'A blocking high lies on your usual route. Where do you look for the strongest upper winds?', a: ['On its northern side and south of the neighbouring lows', 'In the centre of the high', 'At the surface below the high', 'Nowhere, a block stops all wind'], c: 0, why: 'The jet is diverted or split around the block. In its centre the wind is light.' } },
  { t: 'Read it yourself', s: 'Five questions for each chart', set: { cas: 'fog', t: 120, view: 'chart', lay: '500' },
    b: `<p>20 December 2016. Look at the 500 hPa chart and answer:</p>
<ul><li><b>Flow:</b> straight from the west, or large waves and closed circles?</li><li><b>High:</b> does a warm high stand in the north?</li><li><b>Lows:</b> is a cold low cut off in the south?</li><li><b>Time:</b> step back and forward. Do the centres stay?</li><li><b>My place:</b> below the high, at its edge or under the cold pool?</li></ul>
<p>Here a closed high lies over the southern Baltic Sea and a cut-off low over northern France, with ${'<span data-v="pF"></span>'} hPa at the ground below it.</p>`,
    acts: [['view:chart|lay:500', '500 hPa'], ['view:chart|lay:both', 'With the surface'], ['view:relief', 'As a landscape'], ['view:sky', '3D sky'], ['tab:practice', 'To the quiz']],
    x: 'Always use both: the 500 hPa chart shows the steering flow, blocks and cold pools. The surface chart shows fronts, wind and pressure at the ground.',
    q: { q: 'A closed high at 500 hPa lies over Scandinavia, a closed low over the Alps, and both have hardly moved for a week. What is it?', a: ['A high-over-low block', 'A westerly situation', 'A tropical cyclone', 'A sea breeze'], c: 0, why: 'High in the north, low in the south, stationary for days: the typical dipole or Rex block.' } },
];
let LES = null, curL = -1;
const freshS = s => { Object.assign(S, DEF, { mode: 'wx', wt: S.wt }, s); if (s.at && s.mk === undefined) S.mk = true; };
function openLesson(k) { curL = k; quizOff(); const s = LESSONS.filter(x => !x.g)[k].set; freshS(s); loadWx(S.cas); placeMark(); S.cn = cutN(); buildViews(); go(s.view || MV[S.mode][0][0]); syncUi(); lesAfter(); }
let NV = {};                                                               // Zahlen im Text aus den Feldern; je Wetterlage, sobald sie geladen ist
function lesNums() {
  const has = k => !!BK.WX[k], C = (n, c, t) => { const q = BK.city(n); return BK.at(c, t, q.x, q.y); }, dia = (n, c) => { const q = BK.city(n); return BK.diary(c, q.x, q.y); }, low = (c, t, x, n) => BK.centres(c, 'z5', t, 'L', 25).slice().sort((a, b) => Math.hypot(a.x - x, a.n - n) - Math.hypot(b.x - x, b.n - n))[0], set = (k, f) => { if (NV[k] === undefined) NV[k] = f(); };
  if (has('west')) { set('dpW', () => dia('London', 'west').dp.toFixed(0)); set('wbW', () => hmin(Math.max(...BK.week('west', 'snn-gan', 300).map(w => w.min)))); set('ebW', () => hmin(Math.min(...BK.week('west', 'gan-snn', 300).map(w => w.min)))); }
  if (has('omega')) { for (const [k, r] of [['ebO', 'gan-snn'], ['wbO', 'snn-gan']]) set(k, () => { const w = BK.week('omega', r, 300).slice(0, 10).map(a => a.min); return hmin(Math.min(...w)) + ' to ' + hmin(Math.max(...w)); }); set('dpO', () => dia('London', 'omega').dp.toFixed(0)); set('wetZ', () => dia('Zurich', 'omega').wet); set('wetM', () => dia('Moscow', 'omega').wet); set('ztM', () => C('Moscow', 'omega', 228).zt.toFixed(1)); set('ztL', () => { const p = BK.proj(-15, 60), l = low('omega', 228, ...p); return BK.val('omega', 'zt', 228, l.x, l.n).toFixed(1); }); set('tM', () => mi(C('Moscow', 'omega', 204).T)); }
  if (has('dipole')) { set('tL', () => mi(C('London', 'dipole', 156).T)); set('tR', () => mi(C('Reykjavik', 'dipole', 156).T)); }
  if (has('cut')) { const p = BK.proj(-1, 36); set('t5C', () => { const l = low('cut', 96, ...p); return mi(BK.val('cut', 't5', 96, l.x, l.n) - 273.15); }); set('pC', () => { const l = low('cut', 96, ...p); return Math.round(BK.val('cut', 'pm', 96, l.x, l.n)); }); set('ztC', () => { const l = low('cut', 90, ...p); return BK.val('cut', 'zt', 90, l.x, l.n).toFixed(1); }); set('flC', () => String(Math.round(+NV.ztC * 1000 * BK.FTM / 1000) * 10)); set('wetV', () => dia('Valencia', 'cut').wet); const F = () => BK.flight('cut', 'lis-rom', 84, 300).P; set('ftA', () => fmt(Math.round(F()[4].ft / 50) * 50)); set('ftB', () => fmt(Math.round(Math.min(...F().map(q => q.ft)) / 50) * 50)); }
  if (has('flood')) for (const t of [72, 174]) set('z' + t, () => { const T0 = BK.tracks('flood', 'z5', 'L', 25)[0], c = T0.find(q => q.t === t); return fmt(c.v); });
  if (has('fog')) set('pF', () => { const l = low('fog', 120, ...BK.proj(1, 48)); return Math.round(BK.val('fog', 'pm', 120, l.x, l.n)); }); return NV;
}
function drawLes() { const c = $('#lesCv'); if (c && FIG[c.dataset.f]) FIG[c.dataset.f](c); }
let lesK = '';
function lesAfter() { const e = $$('#lessons [data-v]'); if (e.length) { const o = lesNums(); e.forEach(x => { const v = o[x.dataset.v] === undefined ? '…' : String(o[x.dataset.v]); if (x.textContent !== v) x.textContent = v; }); } const c = $('#lesCv'); if (!c) { lesK = ''; return; } for (const k of { cmp: ['west', 'omega'], typ: ['omega', 'dipole'], two: ['west', 'omega'], evo: ['cut'] }[c.dataset.f] || []) loadWx(k); const k = [curL, c.dataset.f, S.cas, Object.keys(BK.WX).length, c.dataset.f === 'evo' || c.dataset.f === 'typ' ? 0 : [tq(), S.px, S.pn, S.cn, S.mk, S.n, S.U, S.route, S.fl, S.u.toFixed(2), S.mode].join(), COAST.length, isDark()].join(); if (k === lesK && c._d) return; lesK = k; c._d = 1; drawLes(); }
const NUMK = ['t', 'cn', 'n', 'U', 'A', 'fl', 'u'], BOOLK = ['idx', 'ctr', 'cloud', 'jet', 'mk'];
function act(code) {
  let view = '', play = null; const L = code.split('|'); if (/(^|\|)(h|u):/.test(code)) play = false; for (const c of L) {
    const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'tab') { Rahmen.show(v); return; }
    if (k === 'view') view = v; else if (k === 'play') play = v === '1'; else if (k === 'at') { S.at = v; S.mk = !!v; } else if (k === 'cas') { S.cas = v; loadWx(v); if (S.t > 1e4) S.t = 0; } else if (k === 'h') S.t = +v; else S[k] = NUMK.includes(k) ? +v : BOOLK.includes(k) ? v === '1' : v;
  }
  if (S.mode === 'wx' && /at:/.test(code) && S.foc) S.foc = ''; placeMark(); if (/view:cut/.test(code) || (S.view === 'cut' && /at:|foc:|cas:/.test(code))) S.cn = cutN(); if (view) go(view); else if (/foc:|cas:|route:/.test(code) || (S.view === 'cut' && /at:/.test(code))) go(S.view); if (play !== null) S.play = play; refresh(); syncUi();
}
const isActive = code => code.split('|').every(c => { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'tab') return false; if (k === 'h') return S.play ? /play:1/.test(code) : Math.abs(S.t - v) < 0.05; if (k === 'u') return S.play ? /play:1/.test(code) : Math.abs(S.u - v) < 0.005; if (k === 'play') return S.play === (v === '1'); return BOOLK.includes(k) ? S[k] === (v === '1') : String(S[k]) === v; });
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'blocking', open: openLesson, act, isActive, after: () => { lesK = ''; lesAfter(); } }); }
if (typeof module !== 'undefined') module.exports = LESSONS;
