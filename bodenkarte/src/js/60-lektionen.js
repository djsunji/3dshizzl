// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Wetterlage, Zeit, Ort und Ansicht ein (Rest = DEF).
// Inhalt nach EASA 050 08 und 10 (Drucksysteme, Bodenkarten). pruefen.js vergleicht die Zahlen im Text mit dem Modell.
const LESSONS = [
  { g: 'Isobars and pressure systems' },
  { t: 'Contour lines of the air', s: 'What an isobar is', set: { view: 'chart', stn: false, fr: false },
    b: `<p>An <b>isobar</b> connects places with the same pressure. First the pressure of every station is reduced to <b>mean sea level</b>. Otherwise the chart would only show mountains.</p>
<p>Isobars work like contour lines on a map. Press <b>Relief</b>: the sheet rises where the pressure is high and sinks where it is low.</p>
<ul><li>Find the valley of the low in the north-west and the hill of the high in the east.</li><li>Look for steep slopes. There the lines are close together.</li></ul>`,
    acts: [['view:relief', 'Relief'], ['view:chart', 'Flat chart']],
    x: 'Surface charts normally use steps of 4 or 5 hPa. The 1000 hPa isobar is always part of the set. Isobars never cross.',
    q: { q: 'Why is the station pressure reduced to mean sea level before isobars are drawn?', a: ['Otherwise high stations would always show low pressure', 'Because pressure is only measured at sea', 'To remove the effect of the wind', 'To convert it to flight levels'], c: 0, why: 'Pressure falls with height. Only values for the same level can be compared.' } },
  { t: 'Low: air flows in and rises', s: 'Cyclone', set: { view: 'sky', scn: 'west', stn: false, at: 'Ship A', mk: true, arr: '', flow: 'sfc' },
    b: `<p>Around a <b>low</b> the wind blows <b>anticlockwise</b> in the northern hemisphere. Near the ground it also crosses the isobars inwards. The air has to go somewhere, so it <b>rises</b>, cools and forms cloud.</p>
<ul><li>Follow the moving lines. They turn into the low.</li><li>Look at the clouds: most of them lie around the low and along its fronts.</li><li>Put the marker on a station close to the centre and read its weather.</li></ul>`,
    acts: [['view:chart', 'Flat chart'], ['view:sky', '3D sky'], ['view:relief', 'Relief']],
    x: 'Low in the northern hemisphere: anticlockwise, converging at the surface, rising air. In the southern hemisphere lows turn clockwise.',
    q: { q: 'What does the air do in a low near the ground?', a: ['It converges and rises', 'It diverges and sinks', 'It converges and sinks', 'It stays where it is'], c: 0, why: 'Surface friction lets the air flow into the low. It can only escape upwards.' } },
  { t: 'High: air sinks and flows out', s: 'Anticyclone', set: { view: 'sky', scn: 'high', t: 13, stn: false, at: 'Vienna', mk: true, arr: '', flow: 'sfc' },
    b: `<p>Around a <b>high</b> the wind blows <b>clockwise</b> and slowly outwards. Air sinks from above to replace it. It warms up and gets dry, so clouds dissolve.</p>
<p>But a high does not always mean blue sky. The sinking air stops above the ground and forms an <b>inversion</b>. Under it, fog and stratus can stay for days.</p>
<ul><li>Follow the lines around the high.</li><li>Find the grey patches of fog in the basins.</li></ul>`,
    acts: [['view:chart', 'Flat chart'], ['view:sky', '3D sky'], ['at:Zurich|view:spot', 'Fog in Zurich']],
    x: 'High in the northern hemisphere: clockwise, diverging at the surface, sinking air (subsidence), subsidence inversion.',
    q: { q: 'Why is there often little cloud in a high?', a: ['The air sinks, warms and dries', 'The air rises and cools', 'There is no moisture near a high', 'The wind blows the clouds away'], c: 0, why: 'Sinking air is compressed and warms. Its relative humidity falls and the clouds dissolve.' } },
  { t: 'Trough, ridge and col', s: 'Shapes between the centres', set: { view: 'relief', stn: false, fr: false, mk: true, arr: '', pt: 'trough' },
    b: `<p>Between the centres you find more shapes.</p>
<p><b>Trough</b>: a valley reaching out from a low. Fronts lie in troughs. <b>Ridge</b>: a tongue reaching out from a high, with a short spell of better weather. <b>Col</b>: the pass between two highs and two lows, with light and changing winds.</p>
<ul><li>Visit all three in the relief. The ridge is on the March chart.</li><li>Then find them on the flat chart. The isobars bend there.</li></ul>`,
    acts: [['scn:west|pt:trough', 'Trough'], ['scn:lee|pt:ridge', 'Ridge'], ['scn:west|pt:col', 'Col'], ['view:relief', 'Relief'], ['view:chart', 'Flat chart']],
    x: 'Col: light, variable winds. Often fog in winter and thunderstorms in summer. It moves and disappears with the systems around it.',
    q: { q: 'What is a trough on a surface chart?', a: ['An area of low pressure reaching out from a low', 'An area of high pressure reaching out from a high', 'The centre of a high', 'The flat area between four systems'], c: 0, why: 'The isobars bend away from the low there, like contour lines in a valley.' } },

  { g: 'Wind from the isobars' },
  { t: 'Back to the wind', s: 'Buys Ballot and the forces', set: { view: 'chart', stn: false, fr: false, mk: true, pt: 'open', arr: 'force', flow: 'geo', zm: 0.5 },
    b: `<p>Air wants to flow straight from high to low pressure. As soon as it moves, the <b>Coriolis force</b> turns it to the right. When both forces are equal, the wind blows <b>along the isobars</b>. This is the <b>geostrophic wind</b>.</p>
<p>So: with your back to the wind, the <b>low is on your left</b> in the northern hemisphere.</p>
<ul><li>Red pulls towards the low, violet pushes to the right of the motion, blue is the wind.</li><li>Tap other places and check the rule.</li></ul>`,
    acts: [['pt:open', 'Atlantic'], ['at:Bergen', 'Bergen'], ['at:London', 'London']],
    x: 'Geostrophic wind: straight, parallel isobars, no friction, not close to the equator. Around a low the real wind is weaker than geostrophic, around a high stronger.',
    q: { q: 'Northern hemisphere, wind from the south. Where is the low?', a: ['In the west', 'In the east', 'In the south', 'In the north'], c: 0, why: 'Back to the wind means you look north. Left of you is west.' } },
  { t: 'Close lines, strong wind', s: 'Measure the spacing', set: { view: 'chart', stn: false, fr: false, mk: true, pt: 'open', arr: 'wind', rul: true, hc: 'scale', zm: 0.5 },
    b: `<p>The closer the isobars, the stronger the wind. Half the distance gives <b>twice the speed</b>.</p><canvas class="scr chart" id="lesCv" width="720" height="380" aria-label="Geostrophic wind scale: distance between isobars against wind speed for three latitudes"></canvas>
<p>Latitude counts too. Closer to the equator the Coriolis force is weaker, so the same spacing gives <b>more wind</b>. On charts this diagram is printed as the <b>geostrophic wind scale</b>.</p>
<ul><li>At 50° N, isobars <span data-v="sp50"></span> km apart mean 30 kt.</li><li>Tap places with narrow and wide spacing and watch the pink point.</li></ul>`,
    acts: [['pt:open', 'Close together'], ['pt:wide', 'Far apart'], ['pt:open|view:relief', 'As a slope'], ['view:chart', 'Flat chart']],
    x: 'V = Δp / (2 · ω · sin φ · ρ · Δn). Double the spacing: half the wind. Same spacing, lower latitude: more wind.',
    q: { q: 'The isobars at place A are twice as close as at place B, at the same latitude. What is true?', a: ['The wind at A is twice as strong', 'The wind at A is half as strong', 'The wind is equal', 'The wind at A is four times as strong'], c: 0, why: 'The geostrophic wind is inversely proportional to the distance between the isobars.' } },
  { t: 'Friction near the ground', s: 'From 2000 ft to the surface', set: { view: 'chart', stn: false, fr: false, mk: true, pt: 'land', arr: 'fric', zm: 0.34 },
    b: `<p>Below about 2000 to 3000 ft <b>friction</b> slows the wind. Less speed means less Coriolis force. The pressure force now wins a little and pulls the air across the isobars <b>towards the low</b>.</p>
<p>Rule of thumb over <b>land</b>: about <b>half</b> the speed, <b>backed by 30°</b>. Over the <b>sea</b>: about <b>70 %</b>, backed by <b>10°</b>.</p>
<ul><li>Compare the forces, then show both winds.</li><li>Move from land to sea.</li></ul>`,
    acts: [['pt:land|arr:fric', 'Land: forces'], ['pt:land|arr:wind', 'Land: both winds'], ['pt:sea|arr:wind', 'Sea: both winds']],
    x: 'From 2000 ft to the surface in the northern hemisphere the wind backs and gets weaker. In a climb it veers and gets stronger. South of the equator it is the other way round.',
    q: { q: 'Wind at 2000 ft over land: 270° / 40 kt. Which surface wind is likely?', a: ['240° / 20 kt', '300° / 20 kt', '270° / 40 kt', '260° / 55 kt'], c: 0, why: 'Over land it backs by about 30° and falls to about half: 240° / 20 kt.' } },

  { g: 'The station plot' },
  { t: 'One station, the whole weather', s: 'Every element has its place', set: { mode: 'plot', ex: 'front', view: 'scene' },
    b: `<p>Around a small circle each station writes down what it measures. The place of each figure is fixed all over the world. Here the plot lies on the ground, with the weather it describes above it.</p>
<p>Left: <b>temperature</b>, <b>weather</b>, <b>dew point</b>. Right: <b>pressure</b>, <b>tendency</b>, <b>past weather</b>. Below: <b>low cloud</b>. Above: <b>middle and high cloud</b>. The shaft is the <b>wind</b>.</p>
<ul><li>Tap the figures on the ground, or press the buttons.</li><li>Look at the same things in the sky above.</li></ul>`,
    acts: [['part:T', 'Temperature'], ['part:p', 'Pressure'], ['part:ww', 'Weather'], ['part:CL', 'Low cloud'], ['view:top', 'From above'], ['view:scene', 'The scene']],
    x: 'Upper left temperature, lower left dew point, upper right pressure. Exam charts often leave out some elements, but never move them.',
    q: { q: 'Where is the pressure written on a station plot?', a: ['At the upper right', 'At the upper left', 'At the lower left', 'Below the circle'], c: 0, why: 'Upper right, as three figures without the first digits.' } },
  { t: 'Wind feathers and cloud cover', s: 'Shaft and circle', set: { mode: 'plot', ex: 'gale', view: 'scene', part: 'wind', hc: 'barbs' },
    b: `<p>The shaft points to <b>where the wind comes from</b>. Short feather <b>5 kt</b>, long feather <b>10 kt</b>, triangle <b>50 kt</b>.</p><canvas class="scr chart" id="lesCv" width="720" height="220" aria-label="Wind symbols for 5, 15, 25, 50 and 65 knots"></canvas>
<p>The circle shows the cloud cover in <b>oktas</b>, eighths of the sky. A cross means that the sky is not visible.</p>
<ul><li>Compare the shaft with the windsock and the green arrow.</li><li>Switch the lesson picture to the cloud cover.</li></ul>`,
    acts: [['hc:barbs|part:wind', 'Wind symbols'], ['hc:okta|part:N', 'Cloud cover'], ['view:top', 'From above'], ['view:scene', 'The scene']],
    x: 'The wind direction on a chart is true, in knots. In the northern hemisphere the feathers point towards the low, in the southern hemisphere they are on the other side.',
    q: { q: 'A shaft points to the north-west and has one triangle, one long and one short feather. What is the wind?', a: ['315° / 65 kt', '135° / 65 kt', '315° / 25 kt', '135° / 70 kt'], c: 0, why: 'It points to where the wind comes from: 315°. 50 + 10 + 5 = 65 kt.' } },
  { t: 'Temperature and dew point', s: 'How moist is the air?', set: { mode: 'plot', ex: 'fog', view: 'scene', part: 'Td' },
    b: `<p>Upper left is the <b>temperature</b>, lower left the <b>dew point</b>, both in whole degrees Celsius. The difference is the <b>spread</b>.</p>
<p>Spread 0 or 1: the air is saturated. Fog, mist or rain. A large spread means dry air and a high cloud base.</p>
<ul><li>Here both figures are equal, and the station stands in fog.</li><li>Look at the dry station and compare.</li></ul>`,
    acts: [['ex:fog|part:Td', 'Fog'], ['ex:dry|part:Td', 'Dry air']],
    x: 'Rule of thumb for the base of cumulus: spread × 400 ft. The dew point also tells you the air mass: a jump in the dew point marks a front.',
    q: { q: 'A station in the evening reports 6 over 5, clear sky, calm. What do you expect in the night?', a: ['Fog', 'A thunderstorm', 'Strong wind', 'Good visibility'], c: 0, why: 'The spread is 1 °C. The ground cools under a clear sky, there is no wind: radiation fog.' } },
  { t: 'Three figures for the pressure', s: 'Pressure and tendency', set: { mode: 'plot', ex: 'front', view: 'top', part: 'p', hc: 'ppp' },
    b: `<p>Only <b>tens, units and tenths</b> of a hectopascal are written. You add the front part: <b>9</b> if the figure is 500 or more, <b>10</b> if it is below.</p><canvas class="scr chart" id="lesCv" width="720" height="210" aria-label="963 means 996.3, 105 means 1010.5, 284 means 1028.4 hectopascal"></canvas>
<p>Below stands the <b>tendency</b>: the change in the last 3 hours in tenths, and a line that shows how it went.</p>
<ul><li>Read the pressure on the ground, then check it in the box.</li><li>Falling: a low or a front comes closer. A kink from falling to rising: a front has just passed.</li></ul>`,
    acts: [['hc:ppp|part:p', 'Pressure'], ['hc:tend|part:a', 'Tendency'], ['ex:cold|part:a|hc:tend', 'Behind a cold front']],
    x: 'The pressure on the plot is reduced to mean sea level. If a value does not fit to the neighbouring isobars, you have added the wrong front part.',
    q: { q: 'What does 987 at the upper right of a station plot mean?', a: ['998.7 hPa', '987.0 hPa', '1098.7 hPa', '1009.87 hPa'], c: 0, why: 'The three figures are tens, units and tenths: 98.7. In front comes a 9, because 1098.7 hPa does not exist at sea level.' } },
  { t: 'Weather now and before', s: 'Dots, commas, stars, triangles', set: { mode: 'plot', ex: 'front', view: 'scene', part: 'ww', hc: 'wws' },
    b: `<p>Left of the circle stands the <b>present weather</b>. A few signs explain most of it: <b>dot</b> rain, <b>comma</b> drizzle, <b>star</b> snow, <b>triangle</b> shower, <b>three lines</b> fog. More signs mean more of it.</p><canvas class="scr chart" id="lesCv" width="720" height="225" aria-label="Ten present weather symbols"></canvas>
<p>At the lower right a small sign shows the main weather of the last hours.</p>
<ul><li>Step through the stations. Compare the sign with the sky.</li></ul>`,
    acts: [['ex:front', 'Rain'], ['ex:snow', 'Snow'], ['ex:shower', 'Showers'], ['ex:storm', 'Thunderstorm'], ['ex:fog', 'Fog']],
    x: 'Two dots side by side: light continuous rain. Two dots one above the other: slight at times or moderate with breaks. Three dots: moderate continuous rain. A bracket to the right: it was so in the last hour, but not any more.',
    q: { q: 'Which symbol stands for a rain shower?', a: ['A dot above a triangle', 'Two dots side by side', 'Three horizontal lines', 'A comma'], c: 0, why: 'The triangle means shower. The sign above tells what falls: a dot is rain, a star is snow.' } },
  { t: 'The clouds on the plot', s: 'Low below, high above', set: { mode: 'plot', ex: 'storm', view: 'scene', part: 'CL' },
    b: `<p>Low cloud stands <b>below</b> the circle, middle cloud <b>above</b> it, high cloud at the <b>very top</b>. The number under the low cloud gives the height of the base.</p>
<ul><li><b>Cumulonimbus</b>: a tower with a flat top, the anvil.</li><li><b>Stratus</b>: a straight line. It hides everything above.</li><li><b>Altostratus</b> and <b>cirrostratus</b>: a warm front is on its way.</li></ul>`,
    acts: [['ex:storm|part:CL', 'Cumulonimbus'], ['ex:shower|part:CL', 'Towering cumulus'], ['ex:sector|part:CL', 'Stratus'], ['ex:halo|part:CH', 'Cirrostratus'], ['ex:front|part:CM', 'Nimbostratus']],
    x: 'If low cloud covers the whole sky, the observer cannot see middle and high cloud. Then these symbols are missing. That does not mean the sky above is clear.',
    q: { q: 'A plot shows a thick double slanted line above the circle and no other cloud symbol. Which cloud is it?', a: ['Middle cloud: thick altostratus or nimbostratus', 'High cloud: cirrus', 'Low cloud: cumulonimbus', 'Fog'], c: 0, why: 'Its place just above the circle says middle cloud. The double line stands for thick altostratus or nimbostratus.' } },

  { g: 'Fronts on the chart' },
  { t: 'Colours and symbols', s: 'Cold, warm, occluded', set: { view: 'chart', hc: 'fronts', stn: false },
    b: `<p>The symbols stand on the side <b>to which the front moves</b>. Triangles for cold air, half circles for warm air. Without colours you need only the symbols.</p><canvas class="scr chart" id="lesCv" width="720" height="235" aria-label="Symbols of cold front, warm front, occlusion, trough and squall line"></canvas>
<ul><li>Find all of them on the chart. The squall line is in the summer chart.</li><li>Press <b>3D sky</b>. Each line stands for a band of cloud.</li></ul>`,
    acts: [['scn:west|hour:12|view:chart', 'Atlantic low'], ['scn:flat|hour:17|view:chart', 'Summer heat'], ['view:sky', '3D sky'], ['view:chart', 'Flat chart']],
    x: 'Stationary front: triangles on one side, half circles on the other. Occlusion: both on the same side.',
    q: { q: 'A front line has half circles and triangles on opposite sides. What is it?', a: ['A stationary front', 'An occlusion', 'A cold front', 'A squall line'], c: 0, why: 'Neither air mass wins, so the front hardly moves.' } },
  { t: 'The kink in the isobars', s: 'Wind veers at a front', set: { view: 'spot', mk: true, at: 'Shannon', arr: 'wind', stn: true },
    b: `<p>Every front lies in a <b>trough</b>. The isobars bend sharply there, and with them the wind. When the front passes, the wind <b>veers</b>: it turns clockwise.</p>
<p>Compare the stations around the cold front at 12 UTC:</p>
<ul><li>Brest, still ahead of it: <span data-v="wBrest"></span>, <span data-v="tBrest"></span> °C.</li><li>Ship B, behind it: <span data-v="wShipB"></span>, <span data-v="tShipB"></span> °C.</li></ul>`,
    acts: [['at:Brest', 'Brest, ahead'], ['at:Shannon', 'Shannon, at the front'], ['at:Ship B', 'Ship B, behind'], ['view:chart', 'Whole chart']],
    x: 'To find a front on a chart full of stations, look for: a jump in temperature and dew point, a veer of the wind, a kink in the pressure tendency, and a band of rain.',
    q: { q: 'What happens to the pressure when a cold front passes?', a: ['It falls before and rises after the front', 'It rises before and falls after the front', 'It stays constant', 'It falls faster after the front'], c: 0, why: 'The front lies in a trough. Before it the pressure falls, behind it heavier cold air makes it rise.' } },
  { t: 'Inside a warm front', s: 'A flat slope, a long warning', set: { view: 'cut', cn: 640, foc: 'w', sheet: true, stn: false },
    b: `<p>Warm air is lighter. It slides up over the cold air on a very flat slope, about <b>1 : 150</b>. On the chart you see one line. In the sky the front reaches <b>up to 600 NM</b> ahead of it.</p>
<p>The clouds announce it: <b>cirrus</b>, <b>cirrostratus</b>, <b>altostratus</b>, then <b>nimbostratus</b> with steady rain. The rain falls <b>ahead</b> of the line.</p>
<ul><li>Look at the red surface in the section and follow the clouds along it.</li><li>Go to London at 03, 09 and 15 UTC.</li></ul>`,
    acts: [['view:cut|hour:12', 'Section'], ['view:sky', '3D sky'], ['at:London|hour:3|view:spot', 'London 03'], ['at:London|hour:9|view:spot', 'London 09'], ['at:London|hour:15|view:spot', 'London 15']],
    x: 'Slopes for the exam: warm front about 1 : 100 to 1 : 200, cold front about 1 : 50 to 1 : 100. Freezing rain falls ahead of a warm front in winter.',
    q: { q: 'Where does the main rain of a warm front fall?', a: ['Ahead of the front line on the chart', 'Behind the front line', 'Exactly on the line only', 'Only in the warm sector'], c: 0, why: 'The front slopes forward over the cold air. The thick cloud lies above the cold air ahead of the line.' } },
  { t: 'Inside a cold front', s: 'A steep slope, a short fight', set: { view: 'cut', cn: 300, foc: 'c', sheet: true, stn: false },
    b: `<p>Cold air pushes under the warm air like a wedge. The slope is steeper, about <b>1 : 80</b>, and friction holds the lowest part back. The warm air is thrown up quickly.</p>
<p>On the chart: a narrow band with <b>cumulonimbus</b>, heavy rain and gusts. Behind it the air is clear, with single showers.</p>
<ul><li>Compare the blue surface with the red one in the section.</li><li>Look at the sky from Ship B, behind the front.</li></ul>`,
    acts: [['view:cut|cn:300', 'Section'], ['view:sky', '3D sky'], ['at:Shannon|view:spot', 'At the front'], ['at:Ship B|view:spot', 'Behind it']],
    x: 'Embedded cumulonimbus at a cold front are hidden in thick layers. Behind the front: good visibility, gusts, showers, rising pressure, lower dew point.',
    q: { q: 'Which weather is typical just after a cold front has passed?', a: ['Good visibility, gusty wind and showers', 'Steady rain and falling pressure', 'Fog and calm', 'Drizzle and mist'], c: 0, why: 'The cold air is unstable and clean: cumulus, showers, gusts, and good visibility between them.' } },
  { t: 'The warm sector', s: 'Between the two fronts', set: { view: 'chart', mk: true, at: 'Brest', arr: 'wind', zm: 0.5 },
    b: `<p>The wedge between warm front and cold front is the <b>warm sector</b>. The isobars run nearly straight and the wind is steady from the south-west.</p>
<p>In winter mild, moist air flows over cold ground and sea: <b>low stratus, drizzle, mist</b>. For VFR this is often worse than the fronts themselves.</p>
<ul><li>Look at the plot of Brest: temperature and dew point are almost equal.</li><li>Go into the scene. How high is the cloud?</li></ul>`,
    acts: [['at:Brest|view:chart', 'On the chart'], ['view:spot', 'Look at Brest'], ['view:sky', '3D sky']],
    x: 'Warm sector: steady pressure or a slow fall, wind veered against the warm front, highest temperature and dew point.',
    q: { q: 'Which weather do you expect in the warm sector over western Europe in winter?', a: ['Low cloud, drizzle and poor visibility', 'Towering cumulus with showers', 'Clear skies and good visibility', 'Snow showers and gusts'], c: 0, why: 'Warm, moist air is cooled from below. It becomes stable and saturated.' } },
  { t: 'Occlusion', s: 'The cold front catches up', set: { view: 'spot', sheet: true, stn: false, mk: true, pt: 'triple', arr: '' },
    b: `<p>The cold front is faster than the warm front. Near the low it catches up and <b>lifts the warm air off the ground</b>. On the chart the two lines become one, in violet.</p>
<p>The warm air is still there, only higher. So the rain goes on. The point where the three lines meet is the <b>triple point</b>. The weather there is often the worst.</p>
<ul><li>Follow the red and the blue surface towards the low. Their edge rises from the ground.</li></ul>`,
    acts: [['pt:triple|view:spot', 'Triple point'], ['view:chart', 'On the chart'], ['view:sky', '3D sky']],
    x: 'Occlusion means the low is mature and will soon fill. Cold occlusion: the air behind is colder than the air ahead. Warm occlusion: the air behind is less cold.',
    q: { q: 'What has happened to the warm air at an occlusion?', a: ['It has been lifted off the ground', 'It has cooled and disappeared', 'It has moved behind the cold front at the surface', 'It lies under the cold air'], c: 0, why: 'Cold air now covers the ground on both sides. The warm air sits above it.' } },
  { t: 'Lines without symbols', s: 'Trough and squall line', set: { view: 'spot', scn: 'flat', t: 17, stn: false, mk: true, pt: 'squall', arr: '' },
    b: `<p>Not every line is a front. A solid brown line is a <b>trough line</b>. It runs through the cold air behind a cold front and brings a band of heavier showers.</p>
<p>A line of dashes and dots is a <b>squall line</b>: thunderstorms side by side, often 100 to 200 NM ahead of a cold front. Here it moves at about <span data-v="sq"></span> kt.</p>
<ul><li>Look at the squall line over central Europe.</li><li>Then compare it with the trough over the Atlantic.</li></ul>`,
    acts: [['scn:flat|hour:17|pt:squall|view:spot', 'Squall line'], ['scn:west|hour:12|pt:trline|view:spot', 'Trough'], ['view:chart', 'On the chart']],
    x: 'Never cross a squall line at low level. The gust front can run 15 NM or more ahead of it. Go around, or wait until it has passed.',
    q: { q: 'What do you expect at a trough line behind a cold front?', a: ['A band of heavier showers', 'Fog', 'Steady drizzle', 'The end of all clouds'], c: 0, why: 'The air converges and rises along the line of lowest pressure. The cold air is unstable, so the showers become stronger.' } },

  { g: 'From the chart to the forecast' },
  { t: 'How fast is a front?', s: 'Count the isobars along it', set: { view: 'chart', stn: false, mk: true, pt: 'cfront', arr: '', play: false },
    b: `<p>The isobars that cross a front tell you its speed. Measure their distance <b>along the front</b> and read the geostrophic wind.</p>
<p><b>Cold front</b>: about the <b>full</b> value. <b>Warm front</b>: about <b>two thirds</b>.</p>
<ul><li>Cold front west of Brittany: geostrophic <span data-v="cg"></span> kt, it moves at <span data-v="cs"></span> kt.</li><li>Warm front over England: geostrophic <span data-v="wg"></span> kt, it moves at <span data-v="ws"></span> kt.</li><li>Start the time and watch both.</li></ul>`,
    acts: [['pt:cfront', 'Cold front'], ['pt:wfront', 'Warm front'], ['hour:0|view:chart|play:1', 'Play the day']],
    x: 'No isobars across the front: it hardly moves. Many isobars across it: it is fast. Because the cold front is faster, it catches up with the warm front.',
    q: { q: 'The geostrophic wind across a warm front is 30 kt. How fast does the front move?', a: ['About 20 kt', 'About 30 kt', 'About 45 kt', 'About 10 kt'], c: 0, why: 'A warm front moves at about two thirds of the geostrophic wind across it.' } },
  { t: 'Where does the low go?', s: 'Look into the warm sector', set: { view: 'chart', stn: false, trk: true, mk: true, at: 'Brest', arr: 'wind' },
    b: `<p>A young low with a warm sector moves <b>parallel to the isobars of the warm sector</b>. The blue arrow at Brest shows this direction. The pink line is the track of the low with its place every six hours.</p>
<ul><li>Compare the two directions.</li><li>The low moves at about <span data-v="lv"></span> kt and gets deeper: <span data-v="l0"></span> hPa at 00 UTC, <span data-v="l24"></span> hPa at 24 UTC.</li><li>Lows also move towards the place where the pressure falls most.</li></ul>`,
    acts: [['hour:0', '00 UTC'], ['hour:12', '12 UTC'], ['hour:24', '24 UTC'], ['hour:0|view:chart|play:1', 'Play the day']],
    x: 'Occluded lows slow down and often turn to the left. Small lows circle around a large one, anticlockwise in the northern hemisphere.',
    q: { q: 'A frontal low has a well developed warm sector. Where will it move?', a: ['Parallel to the isobars in the warm sector', 'At right angles to the warm front', 'Towards the centre of the high', 'Along the cold front'], c: 0, why: 'The warm sector shows the undisturbed flow that carries the low.' } },
  { t: 'Analysis or forecast?', s: 'Read the header first', set: { view: 'chart', trk: true, t: 12 },
    b: `<p>The box in the corner tells you what you are looking at. <b>Analysis</b>: what was observed at that time. <b>Forecast</b> or prognosis: what a computer and a forecaster expect.</p>
<p>An analysis is already old when you get it. At 25 kt a front moves <b>150 NM in six hours</b>.</p>
<ul><li>Move the time past 12 UTC. The header changes from analysis to forecast.</li><li>Where is the cold front at 18 UTC? Check it at Paris.</li></ul>`,
    acts: [['hour:12', '12 UTC'], ['hour:18', '18 UTC'], ['hour:24', '24 UTC'], ['mk:1|at:Paris|view:chart', 'Paris']],
    x: 'Note three things on every chart: valid time in UTC, analysis or prognosis, and the step between the isobars.',
    q: { q: 'At 14 UTC you get the surface analysis of 06 UTC. What do you have to do with it?', a: ['Move the systems on by eight hours in your mind', 'Use it as it is', 'Read it as a forecast for 22 UTC', 'Turn it by the magnetic variation'], c: 0, why: 'It shows the weather of 06 UTC. Compare it with new METARs and with the prognosis.' } },

  { g: 'Typical charts' },
  { t: 'One day in London', s: 'A low passes', set: { view: 'spot', mk: true, at: 'London', arr: '', t: 6, hc: 'met', stn: false },
    b: `<p>Everything together. This is one day at one place, taken from the moving chart.</p><canvas class="scr chart" id="lesCv" width="720" height="420" aria-label="Pressure, wind, weather and temperature at the marker during the day"></canvas>
<ul><li><b>Morning</b>: pressure falls, cloud thickens, steady rain.</li><li><b>Midday</b>: the warm front passes. The wind veers from 170° to 220°, it gets mild.</li><li><b>Evening</b>: the cold front. Heavy rain, then colder, and the pressure rises.</li></ul>`,
    acts: [['hour:3', '03 UTC'], ['hour:9', '09 UTC'], ['hour:15', '15 UTC'], ['hour:24', '24 UTC'], ['hour:0|play:1', 'Play the day']],
    x: 'Order at a passing low south of its centre: cirrus, altostratus, rain, warm front, stratus and drizzle, cold front, showers. The wind veers twice.',
    q: { q: 'A low passes north of you. How does the wind change during the day?', a: ['It veers, from south over west to north-west', 'It backs, from north over west to south', 'It stays the same', 'It turns through east'], c: 0, why: 'You are on the southern side: first southerly winds ahead of the fronts, then south-west, then north-west.' } },
  { t: 'Winter high', s: 'Fog under a strong high', set: { view: 'sky', scn: 'high', t: 7, stn: false },
    b: `<p>Winter, more than 1040 hPa, light winds. The chart looks harmless, but many airports are closed. In long, clear nights the ground cools. Cold, moist air collects in valleys and basins: <b>fog</b> and <b>low stratus</b>.</p>
<ul><li>Find the fog north of the Alps, in the Po valley, in Poland and in France.</li><li>Around midday it gets thinner, in the evening it comes back.</li><li>Above the fog the visibility is excellent.</li></ul>`,
    acts: [['hour:7|view:sky', '07 UTC'], ['hour:14|view:sky', '14 UTC'], ['at:Zurich|view:spot', 'Zurich'], ['view:chart', 'Flat chart']],
    x: 'Winter high: wide spacing, light winds, inversion. Expect radiation fog, stratus, frost, poor visibility. Always plan an alternate outside the fog area.',
    q: { q: 'A chart in December shows a high of 1040 hPa over central Europe. What is the main problem for flights?', a: ['Fog and low stratus in the lowlands', 'Thunderstorms in the afternoon', 'Strong surface winds', 'Icing at FL200'], c: 0, why: 'Under the inversion the cold, moist air cannot escape.' } },
  { t: 'Summer heat', s: 'Flat pressure, big storms', set: { view: 'sky', scn: 'flat', t: 12, stn: false },
    b: `<p>Summer, only a few isobars, almost no wind. Nothing on this chart seems to happen. But the heated ground lifts the moist air: <b>air mass thunderstorms</b> in the afternoon, first over the mountains.</p>
<ul><li>Start at 09 UTC and watch the towers grow.</li><li>In the west a squall line forms ahead of the weak cold front.</li><li>At night the storms over land die out.</li></ul>`,
    acts: [['hour:9|view:sky', '09 UTC'], ['hour:13|view:sky', '13 UTC'], ['hour:17|view:sky', '17 UTC'], ['hour:8|view:sky|play:1', 'Play the day'], ['view:chart', 'Flat chart']],
    x: 'Flat pressure distribution: isobars far apart, light and variable wind. In summer heat thunderstorms, in winter fog. The storms hardly move, so one place can get very much rain.',
    q: { q: 'In July the isobars over the continent are far apart. What do you expect in the late afternoon?', a: ['Isolated thunderstorms that move slowly', 'A gale', 'Widespread fog', 'Continuous rain all over the continent'], c: 0, why: 'No wind carries the heat away. Convection grows during the day and is strongest in the late afternoon.' } },
  { t: 'Cold outbreak and Genoa low', s: 'Northerly flow against the Alps', set: { view: 'sky', scn: 'lee', stn: false },
    b: `<p>A high over the Atlantic and a low over Finland: between them <b>arctic air</b> streams south. Over the warm North Sea it becomes unstable: <b>showers of rain and snow</b>, very good visibility between them.</p>
<p>North of the Alps the air is dammed up: snow and cloud on the mountains. South of the Alps a <b>lee low</b> forms, the Genoa low.</p>
<ul><li>Follow the wind. The isobars run almost north to south.</li><li>Compare Zurich, Milan and Ship G in the North Sea.</li></ul>`,
    acts: [['view:sky|flow:geo', 'Wind'], ['at:Ship G|view:spot', 'North Sea'], ['at:Zurich|hour:3|view:spot', 'Zurich'], ['view:chart', 'Flat chart']],
    x: 'Isobars pressed together across the Alps mean föhn, mistral or bora. The mistral blows on the west side of the Genoa low, the bora on the Adriatic.',
    q: { q: 'Where does the Genoa low form?', a: ['South of the Alps in northerly flow', 'North of the Alps in southerly flow', 'Over the North Sea', 'In the centre of a high'], c: 0, why: 'It is a lee depression: the pressure falls on the sheltered side of the mountains.' } },
  { t: 'Now you read it', s: 'From the line to the weather', set: { view: 'chart', mk: true, at: 'London', arr: '' },
    b: `<p>Read every chart in the same order:</p>
<ul><li><b>Header</b>: when, analysis or forecast?</li><li><b>Highs and lows</b>: where are they, where do they go?</li><li><b>Spacing</b>: where is the strong wind?</li><li><b>Fronts</b>: which side are you on, when do they arrive?</li><li><b>Stations</b>: do they fit your picture? Cloud, visibility, dew point.</li></ul>
<p>Tap any place on this chart. First say what the weather is, then look at it.</p>`,
    acts: [['view:spot', 'Look at the place'], ['view:chart', 'Flat chart'], ['tab:task', 'To the tasks'], ['tab:practice', 'To the quiz']],
    x: 'The surface chart shows the big picture. For your flight also use METAR, TAF, SIGMET, significant weather and upper wind charts.',
    q: { q: 'What do you read first on a surface chart?', a: ['The valid time and the type of chart', 'The dew points', 'The highest cloud', 'The number of stations'], c: 0, why: 'A chart for the wrong time is worse than no chart.' } },
];
let LES = null, curL = -1;
function openLesson(k) {
  curL = k; quizOff(); const s = LESSONS.filter(x => !x.g)[k].set; Object.assign(S, DEF, { lift: S.lift, rel: S.rel }, s); TK2.cur = null; if (S.mode === 'plot') S.o = exObs(S.ex); placeMark(); buildViews(); go(s.view || (S.mode === 'plot' ? 'scene' : 'chart')); syncUi(); lesAfter();
}
let NV = null;                                                             // Zahlen im Text aus dem Modell
function lesNums() {
  if (NV) return NV; const st = n => { const q = SY.STN.find(x => x.n === n); return SY.obs('west', 12, q.x, q.y, q.sea); }, w = n => { const o = st(n); return `${d3(o.dd)}° / ${o.ff} kt`; }, fs = id => { const f = SY.SCN.west.f[id], P = SY.line(f, 12), i = Math.round(0.35 * (P.length - 1)), a = P[i], b = P[i + 1]; return [Math.round(SY.geoKt(Math.abs(SY.pres('west', 12, ...b) - SY.pres('west', 12, ...a)) / SY.kmTrue(a, b), SY.unproj(...a)[1])), Math.round(SY.frontSpeed(f, 12, 0.35))]; }, L = SY.track('west', 'L'), c = fs('c'), m = fs('w'); let d = 0; for (let i = 0; i < 4; i++) d += SY.kmTrue(L[i].p, L[i + 1].p);
  return NV = { sp50: Math.round(SY.spacing(30, 50) / 5) * 5, wBrest: w('Brest'), tBrest: mi(st('Brest').T), wShipB: w('Ship B'), tShipB: mi(st('Ship B').T), sq: Math.round(SY.frontSpeed(SY.SCN.flat.f.sq, 17, 0.45)), cg: c[0], cs: c[1], wg: m[0], ws: m[1], lv: Math.round(d / 24 / SY.NM), l0: Math.round(L[0].hpa), l24: Math.round(L[4].hpa) };
}
function lesAfter() { const e = $$('#lessons [data-v]'); if (e.length) { const o = lesNums(); e.forEach(x => { const v = String(o[x.dataset.v]); if (x.textContent !== v) x.textContent = v; }); } drawLes(); }
const NUMK = ['step', 'cn', 'zm'], BOOLK = ['iso', 'fr', 'ctr', 'stn', 'cloud', 'sheet', 'trk', 'rul', 'mk'];
function act(code) {
  let view = '', play = false; for (const c of code.split('|')) {
    const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'tab') { Rahmen.show(v); return; }
    if (k === 'view') view = v; else if (k === 'play') play = v === '1'; else if (k === 'hour') { S.t = +v; S.play = false; } else if (k === 'at') { S.at = v; S.pt = ''; S.mk = true; } else if (k === 'pt') { S.pt = v; S.at = ''; S.mk = true; } else if (k === 'ex') { S.ex = v; S.o = exObs(v); }
    else S[k] = NUMK.includes(k) ? +v : BOOLK.includes(k) ? v === '1' : v;
  }
  placeMark(); if (view) go(view); else if (S.view === 'spot' || S.view === 'chart' && S.zm < 1) go(S.view); S.play = play; refresh(); syncUi();
}
const isActive = code => code.split('|').every(c => { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'tab') return false; if (k === 'hour') return S.play ? code.includes('play:1') : Math.abs(S.t - v) < 0.05; if (k === 'play') return S.play === (v === '1'); return BOOLK.includes(k) ? S[k] === (v === '1') : String(S[k]) === v; });
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'bodenkarte', open: openLesson, act, isActive, after: () => lesAfter() }); }
if (typeof module !== 'undefined') module.exports = LESSONS;
