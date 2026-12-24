// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Sturm, Zeit, Ort und Ansicht ein (Rest = DEF).
// Stoff nach EASA 050 07 03 (Tiefs ohne Fronten), 050 07 04 (tropische Wirbelstürme) und 050 09 (Gefahren). Zahlen mit data-v kommen aus den ERA5-Feldern (lesNums).
const LESSONS = [
  { g: 'What it is' },
  { t: 'A hurricane in the Mediterranean?', s: 'Medicane', set: { cas: 'ian', t: 72, view: 'eye' },
    b: `<p>This is storm <b>Ianos</b> off the west coast of Greece, during the night of 18 September 2020. It has a small calm <b>eye</b>, a ring of cumulonimbus around it and spiral rainbands. It looks like a hurricane, but it is over the <b>Mediterranean</b>.</p>
<p>Such a storm is called a <b>medicane</b>, from <i>Mediterranean</i> and <i>hurricane</i>.</p>
<ul><li>Turn the view and look into the eye.</li><li>Press play. How far does it travel in six days?</li></ul>`,
    acts: [['h:72|view:eye', 'At the storm'], ['h:72|view:sky', 'Whole region'], ['h:72|view:map', 'Chart'], ['h:0|view:sky|play:1', 'Play all days']],
    x: 'A medicane is a small low with a <b>warm core</b> over the Mediterranean. In the northern hemisphere the surface wind blows anticlockwise around it and slightly inwards.',
    q: { q: 'What is a medicane?', a: ['A small warm-core low over the Mediterranean, similar to a tropical storm', 'A hurricane that has crossed the Atlantic into the Mediterranean', 'A cold front with an embedded line of thunderstorms', 'A large blocking high over southern Europe'], c: 0, why: 'It forms over the Mediterranean itself. Eye, warm core and rainbands resemble a tropical storm.' } },
  { t: 'Small, but complete', s: 'Beside a hurricane', set: { mode: 'engine', g: 3, big: true },
    b: `<p>Both storms are drawn to the same scale. The hurricane fills half the Mediterranean. The medicane would fit between Sicily and Greece.</p><canvas class="scr chart" id="lesCv" data-f="siz" width="720" height="360" aria-label="Medicane of about 300 km beside a hurricane of about 900 km"></canvas>
<ul><li>Radius: about <b>70 to 200 km</b>.</li><li>Cloud tops: about 8 to 12 km. A hurricane reaches 15 km and more.</li><li>The strongest wind blows within a few tens of kilometres of the centre.</li></ul>
<p>So the weather at an airport can turn from windy to violent within <b>an hour or two</b>.</p>`,
    acts: [['big:1|view:storm', 'Both storms'], ['big:0|view:storm', 'Medicane only'], ['big:0|view:cut', 'Cut open']],
    x: 'Hurricane: diameter of several hundred kilometres, and the name needs a mean wind of <b>64 kt or more</b>. A medicane seldom gets that far and is much smaller.',
    q: { q: 'Which statement about the size of a medicane is right?', a: ['Its radius is about 70 to 200 km', 'It is usually as large as a hurricane', 'It covers the whole Mediterranean', 'It is as small as a single thunderstorm cell'], c: 0, why: 'It is a mesoscale storm: bigger than a thunderstorm, much smaller than a hurricane.' } },
  { t: 'Where and when', s: 'One or two each year', set: { cas: 'qen', t: 40, view: 'map', flow: 'off', iso: false },
    b: `<p>On average there are only <b>one to two</b> medicanes a year. Two regions see most of them: the <b>western</b> Mediterranean and the waters from the Gulf of Sidra to the <b>Ionian Sea</b>.</p>
<ul><li>Season: mainly <b>September to January</b>.</li><li>June and July: almost none.</li><li>Compare the four tracks. The dots mark midnight UTC.</li></ul>
<p>Autumn is the best time because the sea is still warm while the first cold air already arrives aloft.</p>`,
    acts: [['cas:ian|h:72|view:map', 'September 2020'], ['cas:qen|h:40|view:map', 'November 2014'], ['cas:jan|h:51|view:map', 'January 1995'], ['cas:dan|h:135|view:map', 'September 2023']],
    x: 'Rare, but real. Think of it on autumn and winter flights to Malta, Sicily, Greece, Tunisia and Libya.',
    q: { q: 'When are medicanes most likely?', a: ['September to January', 'June and July', 'March to May', 'Equally in every month'], c: 0, why: 'The sea still holds the heat of summer, and cold air aloft reaches the Mediterranean more often.' } },
  { t: 'Is every low a medicane?', s: 'Cold core or warm core', set: { cas: 'ian', t: 72, view: 'cut' },
    b: `<p>No. Most Mediterranean lows are ordinary: cold air in the middle, often with fronts. The test is the <b>temperature in the core</b>.</p>
<p>The wall stands in the centre of the storm. <b>Red</b> is warmer than the surroundings at the same height, <b>blue</b> is colder. Ianos is up to <b><span data-v="iw"></span> °C</b> warmer in the middle, the storm of January 1995 up to <b><span data-v="jw"></span> °C</b>. The real cores are smaller and warmer than this 30 km data grid can show.</p><canvas class="scr chart" id="lesCv" data-f="pha" width="720" height="420" aria-label="Phase diagram: the path of the storm between cold core and deep warm core"></canvas>
<p>The diagram sorts lows by their core. Lower left: ordinary cold low. Upper right: <b>deep warm core</b>, the sign of a medicane.</p>`,
    acts: [['cas:ian|h:72|view:cut', 'Ianos'], ['cas:jan|h:48|view:cut', 'January 1995'], ['cas:dan|h:138|view:cut', 'Daniel']],
    x: '<b>Frontal low</b>: lives from the contrast between warm and cold air. <b>Tropical storm</b> and medicane: warm core, no fronts, living from the heat of the sea.',
    q: { q: 'What separates a medicane from an ordinary low?', a: ['A warm core that reaches high up', 'A cold front through the centre', 'A lower humidity in the centre', 'Clockwise wind at the surface'], c: 0, why: 'The core is warmer than the surroundings, up into the upper troposphere.' } },

  { g: 'How it forms' },
  { t: 'It starts with cold air', s: 'The low aloft', set: { cas: 'qen', t: 18, view: 'aloft', flow: 'off' },
    b: `<p>The landscape is the <b>500 hPa surface</b>, about 18,000 ft high. The colour is its temperature. Cold air from the north has moved over the Mediterranean and forms a <b>hollow</b>: a trough, or a cut-off low.</p>
<p>On 6 November 2014 the air in the hollow was as cold as <b><span data-v="t5q"></span> °C</b>. The pink ring marks where the later storm Qendresa lies at the surface.</p>
<ul><li>This pool of cold air is the <b>trigger</b>.</li><li>Without it the warm sea alone does nothing.</li><li>Step through the hours. The hollow comes to lie over the storm.</li></ul>`,
    acts: [['h:0|view:aloft', '6 Nov, 00 UTC'], ['h:18|view:aloft', '6 Nov, 18 UTC'], ['h:36|view:aloft', '7 Nov, 12 UTC']],
    x: 'Cut-off low: closed low aloft with a cold core. On the 500 hPa chart it shows best. At the surface there may be hardly any low at first.',
    q: { q: 'What usually triggers a medicane?', a: ['A pool of cold air aloft over the warm sea', 'A sandstorm from the Sahara', 'A stable high with subsidence', 'A sea breeze front'], c: 0, why: 'Cold air above warm water makes the air very unstable. Thunderstorms can then grow and gather.' } },
  { t: 'The sea gives the energy', s: 'Heat from below', set: { cas: 'qen', t: 36, view: 'eye', lay: 'hf' },
    b: `<p>The colour of the sea shows how much <b>heat and moisture</b> the water gives to the air. Near the centre of Qendresa it was up to <b><span data-v="hq"></span> W/m²</b>. That is close to the full power of the midday sun.</p>
<ul><li>Strong wind raises evaporation.</li><li>More vapour feeds the thunderstorms.</li><li>The thunderstorms lower the pressure and the wind gets even stronger.</li></ul>
<p>This loop is the <b>engine</b>. It also runs a hurricane.</p>`,
    acts: [['lay:hf|h:12|view:eye', '6 Nov, 12 UTC'], ['lay:hf|h:36|view:eye', '7 Nov, 12 UTC'], ['lay:st|h:36|view:eye', 'Sea temperature']],
    x: 'The energy of a tropical storm is <b>latent heat</b>: water evaporates from the sea and releases the heat when it condenses in the cloud.',
    q: { q: 'Where does a mature medicane get most of its energy?', a: ['From heat and water vapour of the sea', 'From the jet stream alone', 'From the contrast along a warm front', 'From the sunshine on the cloud tops'], c: 0, why: 'Evaporation loads the air with latent heat. Condensation in the eyewall releases it.' } },
  { t: 'From cold to warm', s: 'Condensation heats the core', set: { mode: 'engine', view: 'cut', g: 0, play: true },
    b: `<p>Watch the wall in the section while the storm grows:</p>
<ol><li><b>Cold low aloft</b>: a blue pool in the middle of the troposphere.</li><li><b>Thunderstorms</b> grow in the unstable air.</li><li>Condensation <b>heats</b> the core. Blue turns to red.</li><li>Warm air is light, so the surface pressure <b>falls</b>. An eye forms.</li><li><b>Landfall</b>: the supply is cut.</li></ol>
<p>In the real storms, step 2 to step 4 took about a day.</p>`,
    acts: [['g:0|play:0', 'Step 1'], ['g:1|play:0', 'Step 2'], ['g:2|play:0', 'Step 3'], ['g:3|play:0', 'Step 4'], ['g:4|play:0', 'Step 5']],
    x: 'Warm column, low pressure below: in a warm-core low the strongest wind is <b>near the surface</b> and gets weaker with height.',
    q: { q: 'Why does the core of the growing storm become warm?', a: ['Condensation in the thunderstorms releases latent heat', 'The sea heats the air at 30,000 ft directly', 'Warm air flows in behind a warm front', 'The sun heats the cloud from above'], c: 0, why: 'Each gram of vapour that condenses heats the air. In the calm eye, slowly sinking air adds to it.' } },
  { t: 'Inside the machine', s: 'Eye, eyewall, outflow', set: { mode: 'engine', view: 'cut', g: 3 },
    b: `<p>The storm is cut open. Follow the moving air:</p>
<ul><li><b style="color:#1f7be0">Blue</b>: humid air spirals in near the sea. Friction turns it towards the centre.</li><li><b style="color:#d9700f">Orange</b>: it rises in the <b>eyewall</b>. Here are the strongest wind, the heaviest rain and the worst turbulence.</li><li><b style="color:#8b4fd9">Violet</b>: it flows out at the top.</li><li><b style="color:#e0305c">Pink</b>: in the <b>eye</b> air sinks slowly. Clouds break up, wind is light.</li></ul>
<p>The heights are drawn six times too large. The real storm is a flat disc.</p>`,
    acts: [['view:cut|g:3', 'Section'], ['view:storm|g:3', 'Whole storm']],
    x: 'Eye: lowest pressure, light wind, warm sinking air. Eyewall: <b>maximum wind</b> and cumulonimbus right beside it.',
    q: { q: 'Where do you find the strongest surface wind?', a: ['Under the eyewall around the eye', 'In the middle of the eye', 'At the outer edge of the cloud shield', 'Equally strong everywhere in the storm'], c: 0, why: 'The wind rises towards the centre, peaks under the eyewall and falls to nearly calm in the eye.' } },
  { t: 'Below 26.5 °C?', s: 'The rule that does not hold', set: { mode: 'engine', view: 'storm', g: 3, sst: 16, t5: -28 },
    b: `<p>A tropical storm needs a sea of about <b>26.5 °C</b> or more. The medicane of January 1995 formed over a sea of only <b>16 °C</b>. How?</p>
<p>What counts is the <b>difference</b> between the sea and the air aloft. Over the tropics the air at 500 hPa is about −5 °C. In January 1995 it was <b>−27 °C</b>.</p><canvas class="scr chart" id="lesCv" data-f="vmx" width="720" height="420" aria-label="Wind limit against sea temperature for three temperatures aloft"></canvas>
<ul><li>Each line stands for one temperature aloft. Read the limit for 16 °C.</li><li>Now warm the air aloft to −18 °C. The storm loses its power.</li></ul><p>The limit is a theoretical maximum. Real storms usually stay well below it.</p>`,
    acts: [['sst:16|t5:-28', 'January 1995'], ['sst:16|t5:-18', 'Normal winter day'], ['sst:26|t5:-8', 'September 2020'], ['sst:29|t5:-5', 'Tropics']],
    x: 'For the exam: <b>tropical revolving storms</b> need about 26 to 27 °C sea temperature and at least about 5° latitude. Medicanes are the exception, thanks to very cold air aloft.',
    q: { q: 'How can a medicane form over a sea of only 16 °C?', a: ['Very cold air aloft makes the column unstable', 'The Coriolis force is zero there', 'The low humidity helps', 'A high above it presses the air together'], c: 0, why: 'The temperature difference between sea and upper air drives the thunderstorms, not the sea temperature alone.' } },
  { t: 'Over land it starves', s: 'Landfall', set: { cas: 'ian', t: 78, view: 'eye', lay: 'hf', at: 'Kefalonia', mk: true },
    b: `<p>18 September 2020, morning: Ianos lies over the Ionian islands and nearly stands still. Around it the colour of the sea still shows the heat, but over land there is none.</p><canvas class="scr chart" id="lesCv" data-f="lif" width="720" height="360" aria-label="Central pressure of Ianos against time"></canvas>
<ul><li>At 00 UTC the data show <b><span data-v="p72"></span> hPa</b> in the centre, one day later <b><span data-v="p96"></span> hPa</b>.</li><li>Friction and mountains slow the wind.</li><li>But the moisture is still there. The <b>rain goes on</b>, and mountains make it heavier.</li></ul>`,
    acts: [['h:72|view:eye', '18 Sep, 00 UTC'], ['h:84|view:eye', '18 Sep, 12 UTC'], ['h:96|view:eye', '19 Sep, 00 UTC']],
    x: 'After landfall a tropical storm weakens quickly because its <b>moisture supply</b> is cut and friction grows. Heavy rain and flooding can last longer than the wind.',
    q: { q: 'Why does the storm weaken over land?', a: ['The supply of heat and moisture from the sea is cut', 'The Coriolis force disappears over land', 'The air pressure is always higher over land', 'Land is colder than −20 °C'], c: 0, why: 'Without evaporation from the sea the engine runs out of fuel. Friction does the rest.' } },

  { g: 'Four real storms' },
  { t: 'Ianos, September 2020', s: 'The long-lived one', set: { cas: 'ian', t: 48, view: 'sky', at: 'Kefalonia', mk: true, play: true },
    b: `<p>Ianos formed over the Gulf of Sidra, above water of <b>27 °C</b>. It drifted north, became a medicane over the Ionian Sea and hit Kefalonia, Zakynthos and Ithaca on <b>18 September</b>.</p><canvas class="scr chart" id="lesCv" data-f="dia" width="720" height="360" aria-label="Pressure, gusts and rain on Kefalonia"></canvas>
<ul><li>Deep warm core in the data: <b><span data-v="dhI"></span> hours</b>. That is unusually long.</li><li>Rain on Kefalonia: locally more than <b>600 mm</b> measured.</li><li>Four people died, many roads and buildings were damaged.</li></ul>`,
    acts: [['h:48|view:sky|play:1', 'Play'], ['h:72|view:eye', 'At landfall'], ['lay:rt|view:map|h:72', 'Total rain']],
    x: 'Most medicanes keep their tropical character for less than a day, some for up to about three days.',
    q: { q: 'What caused much of the damage of Ianos besides wind?', a: ['Extreme rain with floods', 'Volcanic ash', 'Freezing rain', 'Dense fog'], c: 0, why: 'A slow storm drops its rain on the same place for hours. Mountains lift the humid air and add more.' } },
  { t: 'Qendresa, November 2014', s: 'The eye over Malta', set: { cas: 'qen', t: 39, view: 'eye', at: 'Malta', mk: true },
    b: `<p>On the morning of <b>7 November 2014</b> an ordinary low south of Sicily deepened within hours. In the afternoon its eye reached <b>Malta</b>.</p><canvas class="scr chart" id="lesCv" data-f="dia" width="720" height="360" aria-label="Pressure, gusts and rain in Malta"></canvas>
<ul><li>Gust measured shortly before 16 UTC: <b>83 kt</b>.</li><li>About 15 minutes later, in the calm eye: <b>978.6 hPa</b>.</li><li>Malta airport stopped operations.</li></ul>`,
    acts: [['h:30|view:eye', '06 UTC'], ['h:36|view:eye', '12 UTC'], ['h:39|view:eye', '15 UTC'], ['h:42|view:eye', '18 UTC']],
    x: 'Rapid fall of pressure, rising wind, then calm: the eyewall has passed and you are in the eye. The second half is still to come.',
    q: { q: 'Malta measured 978.6 hPa about 15 minutes after an 83 kt gust, and the wind was light. Where was the station?', a: ['In the eye', 'In the warm sector', 'Behind the storm', 'In the outflow at the top'], c: 0, why: 'Lowest pressure and light wind right after the strongest gusts: that is the eye.' } },
  { t: 'January 1995', s: 'A medicane in winter', set: { cas: 'jan', t: 45, view: 'eye' },
    b: `<p>This storm formed over a sea of only <b>16 °C</b>, below very cold air. The German research ship <b>Meteor</b> met it on 14 January and measured <b>990.6 hPa</b> and, an hour later, a wind of <b>73 kt</b>.</p>
<ul><li>In the data the pressure near the centre drops to <b><span data-v="pJ"></span> hPa</b>.</li><li>Its clouds are lower: the troposphere is thinner in cold air. Tops here are drawn at about 28,000 ft.</li><li>It turned south, crossed the Ionian Sea and died near the coast of Libya on the 17th.</li></ul>`,
    acts: [['h:24|view:sky', '14 Jan, 00 UTC'], ['h:45|view:eye', '14 Jan, 21 UTC'], ['h:72|view:sky', '16 Jan, 00 UTC'], ['h:0|view:map|play:1', 'Play the track']],
    x: 'Lower tropopause, lower tops: in cold winter air a cumulonimbus may end at FL250 to FL300 and still be dangerous.',
    q: { q: 'Why are the cloud tops of a winter medicane lower than those of a hurricane?', a: ['The tropopause lies lower in cold air', 'There is no condensation in winter', 'The sea is saltier', 'The eye is larger'], c: 0, why: 'Clouds stop at the tropopause. In cold air it lies much lower than in the tropics.' } },
  { t: 'Daniel, September 2023', s: 'The rain storm', set: { cas: 'dan', t: 138, view: 'sky', at: 'Derna', mk: true },
    b: `<p>Daniel first flooded central <b>Greece</b>: Portaria near Volos measured more than <b>700 mm</b> in one day. Then it moved over a sea of 27 °C, reached <b>Libya</b> on 10 September and brought more than <b>400 mm</b> in a day.</p>
<ul><li>At Derna two dams broke. Thousands of people died.</li><li>The wind was not extreme. The <b>water</b> was.</li><li>Look at the total rain. It fell in two places, a week apart.</li></ul>`,
    acts: [['h:12|view:sky|at:Volos', '5 Sep, Greece'], ['h:138|view:sky|at:Derna', '10 Sep, Libya'], ['lay:rt|view:map|flow:off', 'Total rain'], ['h:12|view:map|play:1', 'Play the track']],
    x: 'Do not judge a storm by its wind alone. A slow, warm and humid low can flood an aerodrome, its access roads and its electricity.',
    q: { q: 'What made Daniel so deadly?', a: ['Extreme rain and flooding', 'A record wind speed of 160 kt', 'Its huge eye', 'Snowfall'], c: 0, why: 'A desert coast and old dams could not hold so much water.' } },
  { t: 'What the data do not show', s: 'Model against measurement', set: { cas: 'qen', t: 40, view: 'eye', at: 'Malta', mk: true },
    b: `<p>The black dot is the pressure <b>measured on Malta</b>. The line is the pressure in the weather data (ERA5, a 30 km grid).</p><p><canvas class="scr chart" id="lesCv" data-f="lif" width="720" height="360" aria-label="Central pressure in the data with the measured value"></canvas></p>
<p>The data are <b><span data-v="dQ"></span> hPa</b> too high. The core is so small that a coarse grid <b>smooths it away</b>, together with the strongest wind.</p>
<ul><li>The place is not exact either: in the data the centre passes about <b><span data-v="dm"></span> km</b> from Malta.</li><li>In this model the eye and the bands are drawn from the position and strength in the data.</li><li>Global forecast models have the same problem.</li></ul>`,
    acts: [['cas:qen|h:40|view:eye', 'Qendresa'], ['cas:ian|h:78|view:eye', 'Ianos']],
    x: 'A forecast for a small storm can have the right <b>region</b> and still the wrong strength, place and hour. Take gust forecasts near the centre as a lower limit.',
    q: { q: 'Why do coarse weather models underestimate a medicane?', a: ['Its core is only a few grid cells wide', 'Models do not contain the Mediterranean', 'Medicanes do not obey the gas laws', 'Models ignore pressure'], c: 0, why: 'A grid of tens of kilometres cannot resolve an eye and an eyewall. Pressure and wind are smoothed.' } },

  { g: 'At the airport' },
  { t: 'It comes towards you', s: 'Before the centre', set: { mode: 'port', apt: 'Malta', off: 0, tt: -9, play: true },
    b: `<p>An ideal medicane passes straight over <b>Malta</b>. Its centre is about 110 NM away and it moves with 12 kt.</p><canvas class="scr chart" id="lesCv" data-f="tml" width="720" height="420" aria-label="Wind, gusts and pressure during the passage"></canvas>
<ul><li>First bands: showers, gusts, then a break. It looks harmless.</li><li>The pressure falls slowly at first and then <b>faster and faster</b>.</li><li>The wind keeps its direction and only gets stronger: the centre comes <b>straight at you</b>.</li></ul>`,
    acts: [['tt:-9|play:0', '9 h before'], ['tt:-6|play:0', '6 h before'], ['tt:-2|play:0', '2 h before'], ['tt:-12|play:1', 'Play']],
    x: 'Steady wind direction, rising speed and falling pressure: you are on the track of the centre.',
    q: { q: 'The wind keeps its direction, gets stronger, and the pressure falls faster and faster. What does that mean?', a: ['The centre is coming straight towards you', 'The storm moves away', 'You are already in the eye', 'A high is building'], c: 0, why: 'If the centre passed on one side, the wind would turn. A constant direction means a direct hit.' } },
  { t: 'The trap: calm', s: 'In the eye', set: { mode: 'port', apt: 'Malta', off: 0, tt: 0 },
    b: `<p>Suddenly the wind drops, the rain stops and the sky opens. The METAR looks fine. <b>Do not start.</b></p>
<ul><li>This is the <b>eye</b>. The pressure is at its lowest.</li><li>The other side of the eyewall is only about 15 to 20 NM away. At 12 kt it arrives in <b>less than two hours</b>.</li><li>Then the gusts come from the <b>opposite direction</b>, all at once. Aircraft parked nose to wind now stand tail to wind.</li></ul>`,
    acts: [['tt:-1.5', '1½ h before'], ['tt:0', 'In the eye'], ['tt:1.5', '1½ h after']],
    x: 'After the eye the wind blows from <b>roughly the opposite direction</b>. The pressure rises as fast as it fell.',
    q: { q: 'The wind falls from 60 kt to calm and the pressure is very low. What do you do?', a: ['Stay on the ground: the eyewall returns from the other side', 'Take off at once, the storm is over', 'Ask for the longest taxi route', 'Remove the tie-downs'], c: 0, why: 'Very low pressure with calm wind is the eye. The storm is over only when the pressure has risen again.' } },
  { t: 'Which side will it pass?', s: 'Read the wind', set: { mode: 'port', apt: 'Malta', off: 60, tt: -3, view: 'map' },
    b: `<p>If the centre passes beside you, the wind <b>turns</b>. Use it.</p>
<ul><li>Centre passes to the <b>south</b> of Malta: the wind turns from south-east over north-east to north. It <b>backs</b> (anticlockwise).</li><li>Centre passes to the <b>north</b>: from south over west to north-west. It <b>veers</b> (clockwise).</li></ul>
<p>On the right side of the track, seen along its direction, the wind is stronger. There the storm’s own movement adds to the wind.</p><p>Buys Ballot helps: back to the wind, the centre is on your <b>left</b>.</p>`,
    acts: [['off:60|tt:-12|play:1', 'Passes south'], ['off:-60|tt:-12|play:1', 'Passes north'], ['off:0|tt:-12|play:1', 'Direct hit']],
    x: 'Northern hemisphere: wind <b>veers</b> on the right-hand side of the track and <b>backs</b> on the left-hand side.',
    q: { q: 'A storm moves east. At your aerodrome the wind turns from south-east over north-east to north. Where does the centre pass?', a: ['South of you', 'North of you', 'Exactly over you', 'It moves away to the west'], c: 0, why: 'The wind backs, so you are on the left side of the track. For a storm moving east that is the northern side: the centre is south of you.' } },
  { t: 'Runway and crosswind', s: 'When does it stop?', set: { mode: 'port', apt: 'Kefalonia', off: -40, tt: -2 },
    b: `<p>Kefalonia has <b>one</b> runway, 14/32. In a storm that turns the wind by 180°, one direction is not enough.</p><canvas class="scr chart" id="lesCv" data-f="tml" width="720" height="420" aria-label="Wind, gusts and pressure with coloured bar for the state of the airport"></canvas>
<ul><li>Read the coloured bar: green is usable, orange is too much crosswind, red is closed, violet is a CB overhead.</li><li>Move the time and compare the crosswind with the wind.</li><li>Malta has two runways in different directions. Does it help?</li></ul><p>Limits here are teaching values: 35 kt crosswind with gusts, closed above 60 kt.</p>`,
    acts: [['apt:Kefalonia|off:-40|tt:-2|play:0', 'Kefalonia'], ['apt:Malta|off:-40|tt:-2|play:0', 'Malta'], ['tt:-15|play:1', 'Play']],
    x: 'Crosswind = wind speed × sine of the angle to the runway. Use the <b>gust</b> when your operator demands it, and the lower limits for a <b>wet or contaminated</b> runway.',
    q: { q: 'Runway 14, wind 200° 40 kt. How large is the crosswind?', a: ['About 35 kt', 'About 20 kt', 'About 10 kt', '40 kt'], c: 0, why: 'The angle is 60°. 40 kt × sin 60° = about 35 kt.' } },
  { t: 'Water on the aerodrome', s: 'Rain total', set: { cas: 'ian', t: 72, view: 'map', lay: 'rt', at: 'Kefalonia', mk: true, flow: 'off' },
    b: `<p>The colour is the <b>total rain</b> of the whole storm. The data give <b><span data-v="rK"></span> mm</b> for Kefalonia. Gauges in the mountains measured up to <b>645 mm</b>: the grid smooths the rain, too.</p>
<ul><li>Standing water: aquaplaning, longer landing distance.</li><li>Flooded roads: no crew, no fuel, no fire service.</li><li>The heaviest rain falls near the track and on the windward side of mountains.</li></ul>`,
    acts: [['cas:ian|h:72|lay:rt|view:map|at:Kefalonia', 'Ianos'], ['cas:dan|h:135|lay:rt|view:map|at:Volos', 'Daniel'], ['cas:qen|h:40|lay:rt|view:map|at:Lampedusa', 'Qendresa']],
    x: 'Heavy rain: check the <b>runway condition report</b>, the landing distance and the drainage. Tailwind on a wet runway is a bad pair.',
    q: { q: 'Which hazard often lasts longest after the storm has weakened?', a: ['Flooding and wet runways', 'The calm eye', 'Hurricane-force wind', 'Clear air turbulence at FL600'], c: 0, why: 'The wind drops soon after landfall. The water stays.' } },

  { g: 'In flight' },
  { t: 'Go around it', s: 'Malta to Athens', set: { mode: 'fly', cas: 'ian', t: 66, route: 'mla-ath', dev: 0, u: 0.42 },
    b: `<p>17 September 2020, 18 UTC, FL350. The direct track leads through the cumulonimbus of Ianos. Red means: cloud at your level.</p><canvas class="scr chart" id="lesCv" data-f="pro" width="720" height="360" aria-label="Cloud tops along the route"></canvas>
<ul><li>Direct: about <b><span data-v="cb0"></span> NM</b> inside CB.</li><li>60 NM to the right: clear of CB at FL350, only <b><span data-v="nm60"></span> NM</b> longer.</li><li>To the left you need about 100 NM, because the storm lies north of the direct track.</li></ul><p>The storm is small. A small detour, planned <b>early</b>, solves the problem.</p>`,
    acts: [['dev:0|view:route', 'Direct'], ['dev:60|view:route', '60 NM right'], ['dev:-100|view:route', '100 NM left'], ['dev:0|u:0.5|view:air', 'At the aircraft']],
    x: 'Do not fly over or under a cumulonimbus of a tropical storm. Go <b>around</b>, by a wide margin, and use the weather radar early.',
    q: { q: 'The direct route crosses a medicane. What is the best plan?', a: ['Fly around it with a wide margin, decided early', 'Fly through the eye, it is calm there', 'Fly below it at 2,000 ft', 'Fly through the eyewall quickly'], c: 0, why: 'To reach the eye you must cross the eyewall. The storm is small, so the detour costs little.' } },
  { t: 'Over the top?', s: 'The winter storm', set: { mode: 'fly', cas: 'jan', t: 36, route: 'rom-cai', dev: 40, u: 0.5 },
    b: `<p>14 January 1995, noon, Rome to Cairo. The cold troposphere is low. The tops of this storm are drawn at about <b>FL280</b>. At FL350 you are above it.</p>
<ul><li>That is no invitation. Air above and beside a growing cumulonimbus is <b>turbulent</b>.</li><li>Tops can shoot up within minutes.</li><li>And you still have to come down: descent, holding and approach lead through the weather.</li></ul>`,
    acts: [['dev:40|view:route', 'Over the storm'], ['dev:40|u:0.45|view:air', 'At the aircraft'], ['dev:-120|view:route', 'Around it']],
    x: 'Clear a cumulonimbus top by a <b>large vertical margin</b>, commonly taught as at least 5,000 ft, or better go around it.',
    q: { q: 'You are at FL350, the tops of the storm at FL280. Which statement is right?', a: ['Turbulence is possible above the tops too, so avoid the area if you can', 'Above the tops the air is always smooth', 'Icing is worst at FL350 in clear air', 'You must descend into the cloud'], c: 0, why: 'Strong updraughts push up the air above the cloud. New tops can also grow quickly.' } },
  { t: 'When the destination is inside', s: 'Athens to Benghazi', set: { mode: 'fly', cas: 'dan', t: 126, route: 'ath-ben', dev: 0, u: 0.7 },
    b: `<p>10 September 2023, 06 UTC. Daniel lies over <b>Benghazi</b>. Can a detour help? Try both sides in the next step.</p>
<ul><li>However you fly, the last part stays in the storm.</li><li>Here only one decision helps: <b>do not go</b>, wait, or choose another destination.</li><li>The alternate must lie well <b>outside</b> the storm. The next airport on the coast has the same weather.</li><li>Take fuel for a long diversion and for holding.</li></ul>`,
    acts: [['dev:0|view:route', 'Direct'], ['dev:200|view:route', '200 NM right'], ['dev:-200|view:route', '200 NM left']],
    x: 'Destination alternate: check that the <b>same storm</b> cannot close both aerodromes at the same time.',
    q: { q: 'Your destination lies in a slow medicane. Which alternate is best?', a: ['One well outside the storm, in different weather', 'The closest one on the same coast', 'The one under the eye', 'None, the storm passes in 10 minutes'], c: 0, why: 'A medicane can stay near one place for a day. An alternate in the same weather is worthless.' } },
  { t: 'Who warns you?', s: 'Forecasts and warnings', set: { cas: 'ian', t: 24, view: 'sky', play: true },
    b: `<p>The <b>region</b> is often known days ahead, because models see the cold low aloft early. <b>Strength and track</b> stay uncertain until shortly before.</p>
<ul><li>Tropical cyclone advisory centres watch the tropical oceans. Do <b>not</b> wait for a tropical cyclone advisory here.</li><li>Look at ordinary <b>SIGMETs</b> (thunderstorms, severe turbulence), <b>TAF</b>, <b>aerodrome warnings</b> and the warnings of the national weather services.</li><li>In flight: satellite image, weather radar, and a call to ATC in good time.</li></ul>`,
    acts: [['h:24|view:sky|play:1', 'Play'], ['h:24|view:aloft|play:0', 'Cold low aloft'], ['h:72|view:eye|play:0', 'Two days later']],
    x: 'SIGMET: en-route weather that may affect safety, such as severe turbulence, severe icing and thunderstorms. Aerodrome warning: wind, rain and other dangers for parked aircraft and installations.',
    q: { q: 'What is usually least certain two days before a medicane?', a: ['Its exact track and strength', 'That the sea is salty', 'The season', 'The position of the airports'], c: 0, why: 'The trigger aloft is forecast well. The small core is not.' } },
  { t: 'All in one picture', s: 'Repeat before the quiz', set: { mode: 'engine', view: 'storm', g: 0, play: true },
    b: `<table class="tri"><tr><th></th><th>Frontal low</th><th>Medicane</th><th>Hurricane</th></tr><tr><td>Core</td><td>cold</td><td>warm</td><td>warm</td></tr><tr><td>Fronts</td><td>yes</td><td>no</td><td>no</td></tr><tr><td>Energy</td><td>airmass contrast</td><td>sea and cold air aloft</td><td>warm sea</td></tr><tr><td>Sea</td><td>any</td><td>15 to 28 °C</td><td>from 26.5 °C</td></tr><tr><td>Diameter</td><td>1000 km and more</td><td>up to about 300 km</td><td>several 100 km</td></tr><tr><td>Life</td><td>several days</td><td>½ to 5 days</td><td>a week or more</td></tr></table>
<ul><li>Cold low aloft + warm sea = trigger.</li><li>Eyewall = strongest wind. Eye = trap.</li><li>Small storm: go around early.</li></ul>`,
    acts: [['g:0|play:1', 'Play once more'], ['tab:port', 'Airport'], ['tab:fly', 'Flight'], ['tab:practice', 'To the quiz']],
    x: 'Warm core, no fronts, energy from the sea: the same three words describe a hurricane and a medicane. Trigger, size and sea temperature are different.',
    q: { q: 'Which pair belongs to a medicane?', a: ['Warm core and no fronts', 'Cold core and two fronts', 'Warm core and clockwise surface wind', 'Cold core and a diameter of 2000 km'], c: 0, why: 'Its structure resembles a small tropical storm. The wind blows anticlockwise in the northern hemisphere.' } },
];
let LES = null, curL = -1;
const freshS = s => { Object.assign(S, DEF, { mode: 'wx' }, s); if (s.at && s.mk === undefined) S.mk = true; if (s.view === undefined) S.view = TAB0[S.mode]; };
function openLesson(k) { curL = k; quizOff(); freshS(LESSONS.filter(x => !x.g)[k].set); loadWx(S.cas); placeMark(); buildViews(); go(S.view); syncUi(); lesAfter(); }
let NV = {};                                                                // Zahlen im Text aus den Feldern; je Sturm, sobald er geladen ist
function lesNums() {
  const has = k => !!MC.WX[k], set = (k, f) => { if (NV[k] === undefined) NV[k] = f(); }, P = (k, t) => Math.round(MC.storm(k, t).p), rn = n => { const c = MC.city(n); return Math.round(MC.diary('ian', c.x, c.y).rain); };
  if (has('jan')) { set('jw', () => Math.round(MC.coreA('jan', 48))); set('pJ', () => Math.round(Math.min(...MC.WX.jan.T.map(q => q.p)))); }
  if (has('qen')) { set('t5q', () => { const q = MC.storm('qen', 18); let m = 99; for (let x = -800; x <= 0; x += 40) for (let y = -400; y <= 400; y += 40) m = Math.min(m, MC.val('qen', 't5', 18, q.x + x, q.n + y)); return mi(m); }); set('dm', () => { const q = MC.storm('qen', 40), c = MC.city('Malta'); return Math.round(MC.kmTrue([q.x, q.n], [c.x, c.y]) / 10) * 10; }); set('hq', () => Math.round(MC.storm('qen', 36).hf / 50) * 50); set('dQ', () => Math.round(MC.storm('qen', 40).p - 978.6)); }
  if (has('ian')) { set('iw', () => Math.round(MC.coreA('ian', 72))); set('p72', () => P('ian', 72)); set('p96', () => P('ian', 96)); set('dhI', () => MC.deepH('ian')); set('rK', () => rn('Kefalonia')); const f = d => MC.flight('ian', 'mla-ath', 66, d); set('cb0', () => Math.round(f(0).cb / 10) * 10); set('nm60', () => Math.round(f(60).nm - f(0).nm)); }
  return NV;
}
function drawLes() { const c = $('#lesCv'); if (c && FIG[c.dataset.f]) FIG[c.dataset.f](c); }
let lesK = '';
function lesAfter() { const e = $$('#lessons [data-v]'); if (e.length) { if (e.some(x => x.dataset.v === 'jw')) loadWx('jan'); const o = lesNums(); e.forEach(x => { const v = o[x.dataset.v] === undefined ? '…' : String(o[x.dataset.v]); if (x.textContent !== v) x.textContent = v; }); } const c = $('#lesCv'); if (!c) { lesK = ''; return; } const k = [curL, c.dataset.f, S.cas, Object.keys(MC.WX).length, S.t.toFixed(1), S.px, S.pn, S.mk, S.sst, S.t5, S.apt, S.off, S.force, S.spd, S.tt, S.route, S.dev, S.u.toFixed(2), S.mode, isDark()].join(); if (k === lesK && c._d) return; lesK = k; c._d = 1; drawLes(); }
const NUMK = ['t', 'g', 'sst', 't5', 'off', 'spd', 'tt', 'dev', 'u'], BOOLK = ['cloud', 'iso', 'trk', 'mk', 'big'];
function act(code) {
  let view = '', play = false; for (const c of code.split('|')) {
    const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'tab') { Rahmen.show(v); return; }
    if (k === 'view') view = v; else if (k === 'play') play = v === '1'; else if (k === 'at') { S.at = v; S.mk = !!v; } else if (k === 'cas') { S.cas = v; loadWx(v); } else if (k === 'h') S.t = +v; else S[k] = NUMK.includes(k) ? +v : BOOLK.includes(k) ? v === '1' : v;
  }
  placeMark(); if (/(^|\|)g:/.test(code)) S.big = false; S.play = play; if (view || /cas:|route:|big:|apt:/.test(code)) go(view || S.view); else { refresh(); follow(); } syncUi();
}
const isActive = code => code.split('|').every(c => { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), pl = /play:1/.test(code); if (k === 'tab') return false; if (k === 'h' || k === 'tt' || k === 'u' || k === 'g') { if (S.play) return pl; if (pl) return false; return Math.abs((k === 'h' ? S.t : S[k]) - v) < 0.01; } if (k === 'play') return S.play === (v === '1'); return BOOLK.includes(k) ? S[k] === (v === '1') : String(S[k]) === v; });
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'medicanes', open: openLesson, act, isActive, after: () => { lesK = ''; lesAfter(); } }); }
if (typeof module !== 'undefined') module.exports = LESSONS;
