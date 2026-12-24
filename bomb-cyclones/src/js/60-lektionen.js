// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Sturm, Zeit, Ort und Ansicht ein (Rest = DEF).
// Stoff nach EASA 050 03 (Fronten und Luftmassen), 050 02 (Wind, Jetstream, CAT), 050 07 (Druckgebilde), 050 09 (Gefahren). Zahlen mit data-v kommen aus den ERA5-Feldern (lesNums).
const LESSONS = [
  { g: 'What it is' },
  { t: 'A low explodes', s: 'Bomb cyclone', set: { cas: 'gra', t: 21, view: 'sky', play: true, at: 'New York', mk: true },
    b: `<p>3 January 2018: a low forms off Florida. One day later it is a hurricane-force storm with a snowstorm over New York and Boston.</p>
<p>A low that deepens this fast is called a <b>bomb cyclone</b>. The process is called <b>explosive cyclogenesis</b>.</p>
<ul><li>Press play and watch the pressure of the low.</li><li>At 21 UTC on the 3rd it is <b><span data-v="g21"></span> hPa</b>, 24 hours later <b><span data-v="g45"></span> hPa</b>.</li><li>It is not a tropical storm. It is a <b>frontal low</b> of the middle latitudes.</li></ul>`,
    acts: [['h:21|view:sky|play:1', 'Play'], ['h:21|view:sky', '3 Jan, 21 UTC'], ['h:45|view:sky', '4 Jan, 21 UTC'], ['h:45|view:eye', 'At the storm']],
    x: '<b>Cyclogenesis</b>: a low forms or deepens. <b>Cyclolysis</b>: a low fills. “Bomb” only describes how fast the pressure falls.',
    q: { q: 'What does the word “bomb cyclone” describe?', a: ['A frontal low that deepens very fast', 'A tropical storm with an eye', 'A tornado over the sea', 'Any low with thunderstorms'], c: 0, why: 'The name is about the speed of deepening, not about the kind of cloud or the damage.' } },
  { t: '24 hPa in 24 hours', s: 'One bergeron', set: { mode: 'deep', g: 3, lat: 60, p0: 1005, p1: 981, wcb: false, ccb: false, dry: false, stj: false, jet: false },
    b: `<p>At <b>60° latitude</b> a low is a bomb if its central pressure falls by at least <b>24 hPa in 24 hours</b>. That is on average <b>1 hPa every hour, for a whole day</b>.</p>
<p>This rate is called <b>1 bergeron</b>, after the Swedish meteorologist Tor Bergeron. The definition comes from Sanders and Gyakum (1980).</p><canvas class="scr chart" id="lesCv" data-f="thr" width="720" height="440" aria-label="Fall of pressure in 24 hours that makes a bomb, against latitude"></canvas>
<ul><li>1 hPa less means about 10 kg less air above each square metre.</li><li>Try a fall of 20 hPa at 60°. Is it a bomb?</li></ul>`,
    acts: [['lat:60|p0:1005|p1:981', '24 hPa at 60°'], ['lat:60|p0:1005|p1:985', '20 hPa at 60°'], ['lat:45|p0:1005|p1:985', '20 hPa at 45°']],
    x: 'Rapid deepening shows in the <b>pressure tendency</b> of station reports: a fall of several hPa in 3 hours is a warning sign.',
    q: { q: 'At 60° N the pressure in a low falls from 1002 to 978 hPa in 24 hours. What is that?', a: ['Exactly 1 bergeron, a bomb', 'Half a bergeron, no bomb', '2 bergerons, a bomb', 'A normal daily pressure wave'], c: 0, why: '1002 − 978 = 24 hPa in 24 hours. At 60° that is exactly the threshold.' } },
  { t: 'Why the latitude counts', s: 'Less is needed in the south', set: { mode: 'deep', g: 4, view: 'map', lat: 31, p0: 1011, p1: 962, wcb: false, ccb: false, dry: false, stj: false, jet: false },
    b: `<p>The same difference of pressure makes a <b>stronger wind</b> near the equator than near the pole, because the Coriolis force is weaker there. So the threshold is smaller in the south:</p>
<p><b>24 hPa × sin(latitude) ÷ sin(60°)</b></p><canvas class="scr chart" id="lesCv" data-f="thr" width="720" height="440" aria-label="Fall of pressure in 24 hours that makes a bomb, against latitude"></canvas>
<ul><li>30°: about 14 hPa.</li><li>45°: about 20 hPa.</li><li>60°: 24 hPa.</li></ul>
<p>The black dots are the four storms of this model in their fastest 24 hours. All four are bombs. New York 2018 and Braer reached more than <b>3 bergerons</b>.</p>`,
    acts: [['lat:30|p0:1005|p1:991', '30°, 14 hPa'], ['lat:45|p0:1005|p1:985', '45°, 20 hPa'], ['lat:31|p0:1011|p1:962', 'January 2018']],
    x: 'Geostrophic wind: for the <b>same spacing of isobars</b> the wind is stronger at low latitude. The formula has sin(latitude) in the denominator.',
    q: { q: 'A low at 35° N falls by 18 hPa in 24 hours. Is it a bomb? The threshold there is about 16 hPa.', a: ['Yes, 18 hPa is more than needed at 35°', 'No, 24 hPa are always needed', 'No, bombs exist only north of 60°', 'Only if it snows'], c: 0, why: '24 × sin 35° ÷ sin 60° is about 16 hPa. A smaller fall is enough in the south.' } },
  { t: 'Where and when', s: 'The warm currents', set: { cas: 'gra', t: 45, view: 'map', flow: 'off' },
    b: `<p>About <b>45 bombs a year</b> form in the northern hemisphere. Most of them appear:</p>
<ul><li>in the <b>cold season</b>, mainly from October to March,</li><li>over the <b>sea</b>, not over land,</li><li>near warm ocean currents: the <b>Gulf Stream</b> off North America and the <b>Kuroshio</b> off Japan.</li></ul>
<p>Compare the tracks. <b style="color:#d3263f">Red</b> means: falls as fast as a bomb. The dots mark midnight UTC. Only Lothar deepened again over land.</p>`,
    acts: [['cas:gra|h:45|view:map', 'January 2018'], ['cas:lot|h:33|view:map', 'Lothar 1999'], ['cas:bra|h:54|view:map', 'Braer 1993'], ['cas:eun|h:36|view:map', 'Eunice 2022']],
    x: 'Winter lows of the North Atlantic form on the <b>polar front</b>, often off the east coast of North America, and move east to north-east.',
    q: { q: 'Where do most bomb cyclones form?', a: ['Over the western oceans near warm currents in winter', 'Over the tropical oceans in summer', 'Over the deserts at noon', 'Over the poles in spring'], c: 0, why: 'There cold continental air and warm sea lie side by side, with a strong jet stream above.' } },

  { g: 'How it forms' },
  { t: 'Cold beside warm', s: 'The fuel', set: { cas: 'gra', t: 24, view: 'map', lay: 't8', flow: 'off', at: 'New York', mk: true },
    b: `<p>The colour is the temperature at 850 hPa, about 5,000 ft. Over the cold continent it is <b><span data-v="tc"></span> °C</b> near the Great Lakes. Over the Gulf Stream, off Carolina, it is <b><span data-v="tw"></span> °C</b>.</p>
<ul><li>Such a zone of sharp contrast is called <b>baroclinic</b>.</li><li>Cold, heavy air sinks and spreads below. Warm, light air rises. This turns <b>potential energy into wind</b>.</li><li>Press play: the low wraps cold and warm air around itself.</li></ul>`,
    acts: [['h:24|view:map|lay:t8', '4 Jan, 00 UTC'], ['h:36|view:map|lay:t8', '4 Jan, 12 UTC'], ['h:48|view:map|lay:t8', '5 Jan, 00 UTC'], ['h:21|view:map|lay:t8|play:1', 'Play']],
    x: 'A <b>frontal low</b> lives from the temperature contrast of two air masses. A <b>tropical storm</b> lives from the heat of a warm sea. Do not mix them up.',
    q: { q: 'What is the main energy source of a frontal low?', a: ['The temperature contrast between two air masses', 'A sea warmer than 26 °C alone', 'The rotation of the earth', 'Solar heating of the cloud tops'], c: 0, why: 'When warm air rises and cold air sinks, potential energy becomes wind energy.' } },
  { t: 'The jet pulls from above', s: 'Divergence aloft', set: { cas: 'lot', t: 21, view: 'aloft', flow: 'jet', at: '' },
    b: `<p>The landscape is the <b>500 hPa surface</b>, coloured by the wind at 250 hPa. Violet and red mark the <b>jet stream</b>. In the night before Lothar it blew with up to <b><span data-v="jl"></span> kt</b>. The pink ring marks the low at the surface.</p>
<p>Two regions of a jet streak suck air up from below: the <b>right entrance</b> and the <b>left exit</b>. There, more air flows out aloft than flows in: <b>divergence</b>.</p>
<ul><li>If aloft more air leaves than arrives below, the surface pressure <b>falls</b>.</li><li>The low races along under the jet. It covers up to <b><span data-v="vl"></span> NM in an hour</b>.</li></ul>`,
    acts: [['cas:lot|h:21|view:aloft', 'Lothar, 25 Dec 21 UTC'], ['cas:lot|h:30|view:aloft', '26 Dec, 06 UTC'], ['cas:eun|h:24|view:aloft', 'Eunice'], ['cas:lot|h:9|view:aloft|play:1', 'Play Lothar']],
    x: '<b>Divergence aloft</b> and convergence at the surface: air rises, surface pressure falls, the low deepens. <b>Convergence aloft</b>: air sinks, a high builds.',
    q: { q: 'What happens at the surface below strong divergence in the upper troposphere?', a: ['The pressure falls', 'The pressure rises', 'The air sinks and clouds vanish', 'The wind always becomes calm'], c: 0, why: 'Aloft more air leaves the column than flows in below. The weight of the column gets smaller.' } },
  { t: 'Stratosphere at 13,000 ft', s: 'The tropopause fold', set: { cas: 'eun', t: 24, view: 'cut', at: '', cloud: true },
    b: `<p>A wall stands through the centre of Eunice, from west to east. The <b>orange line</b> is the <b>tropopause</b>, the yellow area above it is stratospheric air. The colours show the wind, the thin lines are surfaces of equal potential temperature.</p>
<ul><li>East of the low the tropopause lies at about <b><span data-v="tf"></span> ft</b>.</li><li>Near the centre it reaches down to about <b><span data-v="tm"></span> ft</b>.</li><li>This air brings strong rotation (<b>vorticity</b>) with it. That speeds up the low below.</li><li>It is also very <b>dry</b>. On the satellite image it is a dark, cloud-free slot.</li></ul>`,
    acts: [['cas:eun|h:12|view:cut', '17 Feb, 12 UTC'], ['cas:eun|h:24|view:cut', '18 Feb, 00 UTC'], ['cas:eun|h:24|view:map|lay:rh', 'Dry air from above'], ['cas:gra|h:42|view:cut', 'January 2018']],
    x: 'The tropopause is not a flat lid. It is <b>low over cold air</b>, high over warm air, and it breaks at the jet stream.',
    q: { q: 'What brings very dry air down into a bomb cyclone?', a: ['A fold of the tropopause', 'The warm sector', 'The sea breeze', 'Evaporation of the snow'], c: 0, why: 'Air from the stratosphere sinks behind the cold front. It is dry and brings much vorticity.' } },
  { t: 'Condensation adds power', s: 'Latent heat', set: { cas: 'bra', t: 36, view: 'eye', at: '' },
    b: `<p>The warm and humid air rises along the front. Its vapour <b>condenses</b> into the thick clouds that you see, and the <b>latent heat</b> warms the column:</p>
<ul><li>Warm air is lighter: the pressure at the surface falls even more.</li><li>The more humid the air, the stronger the effect. This is why bombs like the <b>warm ocean</b>.</li><li>In only 24 hours the Braer storm fell by <b><span data-v="db"></span> hPa</b>, from <b><span data-v="b24"></span></b> to <b><span data-v="b48"></span> hPa</b>.</li></ul><canvas class="scr chart" id="lesCv" data-f="lif" width="720" height="380" aria-label="Pressure in the centre of the Braer storm"></canvas>
<p>All parts must meet at the same time: contrast, jet, stratospheric air and moisture. Then the low explodes.</p>`,
    acts: [['h:27|view:eye', '9 Jan, 15 UTC'], ['h:36|view:eye', '10 Jan, 00 UTC'], ['h:48|view:eye', '10 Jan, 12 UTC'], ['h:24|view:eye|play:1', 'Play']],
    x: 'Condensation <b>releases</b> latent heat, evaporation <b>uses</b> it. Rising saturated air therefore cools more slowly (SALR) than dry air (DALR).',
    q: { q: 'How does condensation help the low to deepen?', a: ['Latent heat warms the column and it gets lighter', 'It cools the air and makes it heavier', 'It stops the jet stream', 'It dries the sea'], c: 0, why: 'A warmer column of air weighs less. The pressure below it falls.' } },
  { t: 'Five steps to a storm', s: 'Life of a bomb', set: { mode: 'deep', g: 0, play: true, wcb: false, ccb: false, stj: false, dry: false },
    b: `<p>A teaching picture of many real storms, after Shapiro and Keyser (1990):</p>
<ol><li>A <b>small wave</b> on the front, below the jet.</li><li>The jet takes over. The pressure starts to fall.</li><li>The cold front <b>breaks off</b> near the low.</li><li>The fronts stand like a <b>T</b>. The warm front bends back around the low.</li><li>The bent-back front has rolled up and traps <b>warm air</b> in the centre.</li></ol>
<p>The classic Norwegian picture is different: there the cold front catches the warm front and an <b>occlusion</b> forms.</p>`,
    acts: [['g:0|view:storm', 'Step 1'], ['g:1|view:storm', 'Step 2'], ['g:2|view:storm', 'Step 3'], ['g:3|view:storm', 'Step 4'], ['g:4|view:storm', 'Step 5'], ['g:0|view:storm|play:1', 'Play']],
    x: 'The exam asks for the <b>Norwegian model</b>: wave, warm sector, occlusion. Know it well. The T-bone form explains fast storms over the sea.',
    q: { q: 'What is special in the T-bone storm compared with the classic low?', a: ['The cold front breaks off and the warm front bends back around the low', 'It has no fronts at all', 'It turns clockwise in the northern hemisphere', 'It forms only over land'], c: 0, why: 'The cold front no longer reaches the centre. The two fronts stand at right angles.' } },

  { g: 'Inside the storm' },
  { t: 'Three streams of air', s: 'Conveyor belts', set: { mode: 'deep', g: 3, stj: false, jet: false },
    b: `<ul><li><b style="color:#d8371f">Warm conveyor belt</b>: warm, humid air rises ahead of the cold front, over the warm front, up to the level of the jet. It makes most of the cloud, rain and <b>icing</b>.</li><li><b style="color:#2368d0">Cold conveyor belt</b>: cold air runs low along the warm front, around the low, and comes out on the south side. It brings <b>strong wind for many hours</b>.</li><li><b style="color:#b27a07">Dry air</b>: sinks from the stratosphere behind the cold front. It cuts the dark slot into the cloud.</li></ul>
<p>Switch the streams on one by one. In the tab Deepening you can choose them freely.</p>`,
    acts: [['wcb:1|ccb:0|dry:0', 'Warm belt'], ['wcb:0|ccb:1|dry:0', 'Cold belt'], ['wcb:0|ccb:0|dry:1', 'Dry air'], ['wcb:1|ccb:1|dry:1', 'All three']],
    x: 'Freezing rain falls <b>ahead of a warm front</b>: rain from the warm belt above falls through cold air below.',
    q: { q: 'Which stream makes most of the cloud and rain?', a: ['The warm conveyor belt', 'The cold conveyor belt', 'The dry air from the stratosphere', 'The jet streak alone'], c: 0, why: 'It carries humid air from the surface up to the level of the jet. On the way the vapour condenses.' } },
  { t: 'The sting jet', s: 'The tail of the cloud head', set: { mode: 'deep', view: 'sting', g: 3, wcb: false, dry: false, jet: false },
    b: `<p>Some bombs have a sting. From the tip of the cloud head, at about <b>10,000 to 15,000 ft</b>, a narrow stream of air dives to the ground: the <b>sting jet</b>.</p>
<ul><li>Snow and drops evaporate in it. That <b>cools</b> the air, it becomes heavy and falls faster.</li><li>It is less than <b>100 km</b> wide and lasts only about <b>3 to 4 hours</b>.</li><li>Gusts can exceed <b>100 kt</b>.</li><li>It strikes south of the centre, just ahead of the cold conveyor belt.</li></ul>
<p>It is too narrow for coarse forecast models. The satellite image shows it as a hook with fine cloud bands.</p>`,
    acts: [['g:2|view:sting|play:0', 'Before'], ['g:3|view:sting|play:0', 'Sting jet'], ['g:4|view:sting|play:0', 'After'], ['g:1.8|view:sting|play:1', 'Play']],
    x: 'Not every storm has a sting jet. The name is not in the syllabus, but the effect is: sudden extreme gusts and <b>wind shear</b> close to the ground.',
    q: { q: 'What accelerates the sting jet downwards?', a: ['Evaporation cools the air and makes it heavy', 'Condensation warms the air', 'The friction of the sea', 'The high pressure in the centre'], c: 0, why: 'Snow and drops evaporate in the dry air. The heat for this comes from the air itself.' } },
  { t: 'Where the pressure falls', s: 'Isobars and tendency', set: { cas: 'eun', t: 24, view: 'map', lay: 'fa', flow: 'sfc' },
    b: `<p>The colours show the <b>change of pressure in 3 hours</b>. Red: it falls. Blue: it rises.</p>
<ul><li>The low moves towards the <b>strongest fall</b>.</li><li>Red ahead and blue behind lie close together: the wind there is far from geostrophic, gusty and quickly changing.</li><li>The closer the isobars, the stronger the wind. The strongest gusts blow on the <b>south side</b>, where the speed of the storm adds to its wind.</li></ul>
<p>Step through the hours. Does the low follow the red area?</p>`,
    acts: [['h:18|view:map|lay:fa', '17 Feb, 18 UTC'], ['h:24|view:map|lay:fa', '18 Feb, 00 UTC'], ['h:33|view:map|lay:fa', '09 UTC'], ['h:33|view:map|lay:gu', 'Gusts, 09 UTC']],
    x: 'A line of equal pressure change is an <b>isallobar</b>. A low moves from rising to falling pressure, and roughly parallel to the isobars of its warm sector.',
    q: { q: 'Ahead of a low the pressure falls by 8 hPa in 3 hours, behind it rises by 8 hPa. Where does the low go?', a: ['Towards the falling pressure', 'Towards the rising pressure', 'It stays where it is', 'Straight to the south'], c: 0, why: 'Where the pressure falls most, the lowest pressure will be next.' } },

  { g: 'Four real storms' },
  { t: 'New York, January 2018', s: 'The snow bomb', set: { cas: 'gra', t: 39, view: 'eye', at: 'New York', mk: true },
    b: `<p>The National Weather Service analysed <b>1004 hPa</b> and, 24 hours later, <b>950 hPa</b>. That is more than twice the threshold.</p><canvas class="scr chart" id="lesCv" data-f="lif" width="720" height="380" aria-label="Pressure in the centre, January 2018"></canvas>
<ul><li>JFK had <b>blizzard</b> conditions for more than five hours, with gusts of 45 kt.</li><li>About <b>4,400 flights</b> were cancelled on 4 January.</li><li>The centre passed far out at sea. The snow fell in the cold air on its <b>west side</b>.</li></ul>`,
    acts: [['h:30|view:eye', '4 Jan, 06 UTC'], ['h:39|view:eye', '4 Jan, 15 UTC'], ['h:48|view:eye', '5 Jan, 00 UTC'], ['h:21|view:sky|play:1', 'Play']],
    x: 'Heavy snow: visibility can fall below <b>400 m</b>, braking action gets poor, and de-icing holdover times run out quickly.',
    q: { q: 'New York lay west of the centre. Why did it get snow and not rain?', a: ['North-westerly to northerly wind brought cold continental air', 'The centre itself is always below 0 °C', 'Rain never falls in a bomb', 'The sea was frozen'], c: 0, why: 'On the west side of a low in the northern hemisphere the wind comes from the north.' } },
  { t: 'Lothar, December 1999', s: 'Small, fast, over land', set: { cas: 'lot', t: 30, view: 'eye', at: 'Paris', mk: true },
    b: `<p>Lothar crossed the Atlantic as an inconspicuous low. On the morning of <b>26 December</b> it deepened over France to about <b>961 hPa</b>.</p><canvas class="scr chart" id="lesCv" data-f="dia" width="720" height="360" aria-label="Pressure, gusts and rain in Paris"></canvas>
<ul><li>In Paris the pressure fell by <b><span data-v="pp"></span> hPa in 3 hours</b> and rose again just as fast.</li><li>Gusts: Paris Orly 93 kt, Zurich airport <b>85 kt</b>, La Dôle 109 kt.</li><li>The storm moved with about 55 kt over the continent. Many people were surprised by it.</li></ul>`,
    acts: [['h:24|view:eye', '26 Dec, 00 UTC'], ['h:30|view:eye', '06 UTC'], ['h:36|view:eye|at:Zurich', '12 UTC, Zurich'], ['h:15|view:sky|play:1', 'Play']],
    x: 'A small wave on the polar front below a strong jet can become dangerous within <b>6 to 12 hours</b>. Always take the latest forecast, not the one from yesterday.',
    q: { q: 'Why did Lothar surprise so many people?', a: ['It was small, moved very fast and deepened only shortly before', 'It came from the east', 'It stood still for three days', 'It had no wind at the surface'], c: 0, why: 'At about 55 kt a storm covers France in half a day. It deepened just before it arrived.' } },
  { t: 'Braer, January 1993', s: 'The deepest one', set: { cas: 'bra', t: 54, view: 'sky', at: 'Lerwick', mk: true },
    b: `<p>On 10 January 1993 this low between Iceland and Scotland reached about <b>914 hPa</b>. No deeper low is known over the North Atlantic outside the tropics.</p>
<ul><li>The data show <b><span data-v="bm"></span> hPa</b>. The standard pressure is 1013 hPa, so about <b>10 % of the air</b> is missing.</li><li>The storm broke up the stranded tanker <b>Braer</b> on the coast of Shetland. It had run aground five days earlier.</li><li>The wind field is huge. Compare it with small Lothar.</li></ul>
<p>With QNH 914 hPa many altimeters are at the end of their setting range.</p>`,
    acts: [['cas:bra|h:54|view:sky|at:Lerwick', 'Braer'], ['cas:lot|h:33|view:sky|at:Paris', 'Lothar, same scale'], ['cas:bra|h:54|view:map|lay:gu|at:Lerwick', 'Gusts'], ['cas:bra|h:24|view:sky|at:Lerwick|play:1', 'Play']],
    x: 'With very low QNH the <b>transition level</b> rises. FL100 lies about 2,700 ft lower at 914 hPa than at 1013 hPa.',
    q: { q: 'QNH is 914 hPa. How high above mean sea level is an aircraft at FL100, using 27 ft per hPa?', a: ['About 7,300 ft', 'Exactly 10,000 ft', 'About 12,700 ft', 'About 9,100 ft'], c: 0, why: '1013 − 914 = 99 hPa. 99 × 27 ft is about 2,700 ft. The aircraft is that much lower.' } },
  { t: 'Eunice, February 2022', s: 'Landing at Heathrow', set: { cas: 'eun', t: 33, view: 'eye', at: 'London', mk: true },
    b: `<p>Eunice deepened far out over the Atlantic and fell by <b><span data-v="de"></span> hPa in 24 hours</b>. When it reached Britain on 18 February the pressure hardly changed any more, but the wind was at its strongest.</p>
<ul><li>The Needles, Isle of Wight: gust of <b>106 kt</b>, a record for England.</li><li>Heathrow: gusts of <b>60 kt</b>. Millions of people watched the landings live on the internet.</li><li>More than 400 flights in the UK were cancelled.</li><li>The satellite image showed signs of a <b>sting jet</b>.</li></ul>`,
    acts: [['h:18|view:eye', '17 Feb, 18 UTC'], ['h:30|view:eye', '18 Feb, 06 UTC'], ['h:36|view:eye', '12 UTC'], ['h:9|view:sky|play:1', 'Play']],
    x: 'The greatest danger does not come at the same time as the fastest fall. The <b>wind</b> often peaks hours later, with rising pressure on the back side.',
    q: { q: 'When is the wind at an airport often strongest during such a storm?', a: ['Around and after the passage of the lowest pressure', 'A day before, under the cirrus', 'Only while the pressure is steady', 'When the pressure is above 1030 hPa'], c: 0, why: 'South of the centre and behind the cold front the isobars are closest together.' } },
  { t: 'What the data do not show', s: 'Model against measurement', set: { cas: 'lot', t: 30, view: 'eye', at: 'Paris', mk: true },
    b: `<p>The black dot is the best value for the real storm, about 961 hPa near Paris. The line is the pressure in the weather data.</p><canvas class="scr chart" id="lesCv" data-f="lif" width="720" height="380" aria-label="Pressure in the centre of Lothar with the measured value"></canvas>
<ul><li>For Lothar the data are about <b><span data-v="dl"></span> hPa too high</b>. The storm was so small that the grid smooths it.</li><li>For the huge Braer storm the difference is only about <b><span data-v="dbr"></span> hPa</b>.</li><li>Zurich measured a gust of 85 kt. The data give about <b><span data-v="gz"></span> kt</b>.</li></ul>
<p>Forecast models had the same problem in 1999. Today their grids are much finer.</p>`,
    acts: [['cas:lot|h:30|view:eye|at:Paris', 'Lothar'], ['cas:lot|h:36|view:eye|at:Zurich', 'Zurich, 12 UTC'], ['cas:bra|h:54|view:eye|at:', 'Braer']],
    x: 'Treat gusts in a forecast as an <b>average picture</b>. Local gusts in showers and near mountains can be much stronger.',
    q: { q: 'Why do coarse models show a small storm too weak?', a: ['The storm covers only a few grid cells and is smoothed', 'Models do not know the wind', 'Small storms have no pressure', 'Models only work in summer'], c: 0, why: 'A sharp minimum between grid points is averaged away.' } },

  { g: 'At the airport' },
  { t: 'Yesterday’s QNH is too high', s: 'From high to low', set: { mode: 'port', apt: 'Paris', t: 30, age: 3 },
    b: `<p>Paris, 26 December 1999, 06 UTC. In 3 hours the pressure has fallen from <b><span data-v="q0"></span></b> to <b><span data-v="q1"></span> hPa</b>. You still have the old QNH set.</p><canvas class="scr chart" id="lesCv" data-f="alt" width="720" height="400" aria-label="Indicated altitude and true altitude"></canvas>
<ul><li>The altimeter shows 2,000 ft, but you are almost <b><span data-v="qe"></span> ft lower</b>.</li><li>About <b>27 ft per hPa</b> near sea level.</li><li>In such weather even a QNH that is one hour old can be wrong by 100 ft and more.</li></ul>`,
    acts: [['apt:Paris|h:30|age:0', 'QNH just set'], ['apt:Paris|h:30|age:3', '3 hours old'], ['apt:Halifax|h:45|age:6', 'Halifax, 6 hours old'], ['apt:Paris|h:33|age:3', '3 h later: rising']],
    x: '<b>From high to low, look out below.</b> If the real pressure is lower than the one you set, you are lower than the altimeter shows.',
    q: { q: 'You keep QNH 990 hPa. The real QNH is now 975 hPa. What is your true altitude, using 27 ft per hPa?', a: ['About 400 ft lower than indicated', 'About 400 ft higher than indicated', 'The same as indicated', 'About 1,500 ft lower than indicated'], c: 0, why: '15 hPa × 27 ft = 405 ft. The real pressure is lower, so the aircraft is lower.' } },
  { t: 'The wind turns and jumps', s: 'Passage of the front', set: { mode: 'port', apt: 'Zurich', t: 33 },
    b: `<p>Zurich on 26 December 1999. At 09 UTC the wind is southerly and gusty. Three hours later it comes from the west with gusts of <b><span data-v="gz"></span> kt</b> in the data and 85 kt in reality.</p><canvas class="scr chart" id="lesCv" data-f="tml" width="720" height="420" aria-label="Pressure and gusts in Zurich"></canvas>
<ul><li>First the pressure falls faster and faster.</li><li>Then it <b>jumps up</b>. That is the moment of the strongest gusts.</li><li>The wind <b>veers</b>: another runway comes into use, in the worst weather.</li></ul>`,
    acts: [['h:30', '06 UTC'], ['h:33', '09 UTC'], ['h:36', '12 UTC'], ['h:39', '15 UTC'], ['h:24|play:1', 'Play']],
    x: 'Cold front passage in the northern hemisphere: the wind <b>veers</b>, the pressure falls before and <b>rises</b> behind, the temperature drops, visibility gets better outside showers.',
    q: { q: 'How does the wind usually change when a cold front passes in the northern hemisphere?', a: ['It veers and becomes gusty', 'It backs and becomes calm', 'It does not change', 'It turns by 360°'], c: 0, why: 'From south-west to west or north-west: clockwise, so it veers.' } },
  { t: 'Crosswind and go-around', s: 'London, 18 February 2022', set: { mode: 'port', apt: 'London', t: 36 },
    b: `<p>At noon the wind in the data is <b>220° with 33 kt, gusts <span data-v="gl"></span> kt</b>. Heathrow has only runways 09 and 27.</p>
<ul><li>Angle to runway 27: about 50°. Crosswind with gusts: about <b><span data-v="xl"></span> kt</b>.</li><li>Three hours later the wind is from the west. It is still very gusty, but nearly <b>along the runway</b>.</li><li>Shannon has another problem in the morning: 310° across runway 06/24.</li></ul>
<p>Before the approach: check the limits <b>with gusts</b>, take fuel for several attempts, and decide in advance where you go afterwards.</p>`,
    acts: [['apt:London|h:33', '09 UTC'], ['apt:London|h:36', '12 UTC'], ['apt:London|h:39', '15 UTC'], ['apt:Shannon|h:33', 'Shannon, 09 UTC']],
    x: 'Crosswind = wind speed × <b>sin(angle)</b>. 30° gives half, 60° gives nearly 90 %.',
    q: { q: 'Runway 27, wind 220° with gusts of 60 kt. How strong is the crosswind with gusts?', a: ['About 46 kt', 'About 30 kt', 'About 60 kt', 'About 15 kt'], c: 0, why: 'Angle 50°. 60 × sin 50° = 60 × 0.77 = 46 kt.' } },
  { t: 'Blizzard at JFK', s: 'Snow, wind and no view', set: { mode: 'port', apt: 'New York', t: 39 },
    b: `<p>4 January 2018. Fresh, dry snow and a northerly wind with gusts above 40 kt: the wind lifts the snow again. In the METAR this is <b>BLSN</b>, blowing snow.</p>
<ul><li><b>Blizzard</b> in the USA: visibility below ¼ mile and 35 mph (30 kt) of wind or gusts, for at least 3 hours.</li><li>The runway is white again as soon as the plough has passed.</li><li>De-icing fluid does not last long in heavy snow.</li><li>After the storm: stands full of snow, crews and aircraft in the wrong place. The trouble lasts for <b>days</b>.</li></ul>`,
    acts: [['apt:New York|h:36', '12 UTC'], ['apt:New York|h:39', '15 UTC'], ['apt:New York|h:48', '5 Jan, 00 UTC'], ['apt:Boston|h:42', 'Boston, 18 UTC']],
    x: 'METAR: <b>SN</b> snow, <b>+SN</b> heavy snow, <b>BLSN</b> blowing snow (2 m high or more), <b>DRSN</b> low drifting snow (below 2 m).',
    q: { q: 'What does BLSN mean in a METAR?', a: ['Snow raised by the wind to 2 m or more', 'Black ice and snow', 'Light snow showers', 'Snow on the runway below 3 mm'], c: 0, why: 'BL stands for blowing. If the snow stays below 2 m, DR (drifting) is used.' } },

  { g: 'In flight' },
  { t: 'Riding the jet', s: 'Eastbound', set: { mode: 'fly', cas: 'bra', route: 'jfk-lhr', dep: 48, u: 0.5 },
    b: `<p>New York to London in the days of the Braer storm, FL340. South of such a low the jet blows <b>towards Europe</b>.</p>
<ul><li>Average tailwind on the shortest line: <b><span data-v="wb"></span> kt</b>. Flight time in this model: <b><span data-v="hb"></span> h</b> at cruise speed.</li><li>300 NM further south you save <b><span data-v="sb"></span> minutes</b>, although the way is longer.</li><li>In February 2020, during storm Ciara, a Boeing 747 flew from New York to London in <b>4 h 56 min</b>.</li></ul>
<p>Mach number and TAS stay normal. Only the <b>ground speed</b> is high.</p>`,
    acts: [['dev:0|view:route', 'Shortest line'], ['dev:300|view:route', '300 NM right'], ['dev:0|view:air', 'At the aircraft']],
    x: 'Ground speed = TAS plus tailwind component. The shortest <b>time</b> is seldom on the great circle: a <b>pressure pattern</b> or minimum-time track uses the wind.',
    q: { q: 'TAS is 450 kt, the tailwind component 150 kt. What is true?', a: ['Ground speed 600 kt, Mach number unchanged', 'Ground speed 450 kt, Mach number higher', 'The aircraft flies supersonic', 'Ground speed 300 kt'], c: 0, why: 'The air carries the aircraft along. Relative to the air nothing changes.' } },
  { t: 'Against the jet', s: 'Westbound', set: { mode: 'fly', cas: 'lot', route: 'lhr-jfk', dep: 24, u: 0.3 },
    b: `<p>The same night as Lothar, but from London to New York. On the shortest line the headwind averages <b><span data-v="wl"></span> kt</b>.</p>
<p>The bars in the tab Flight show the flight time for each deviation. Try both sides:</p>
<ul><li>300 NM left leads into the core of the jet: <b><span data-v="ll"></span> h</b>.</li><li>Direct: <b><span data-v="l0"></span> h</b>.</li><li>300 NM right, further <b>north</b>: <b><span data-v="lr"></span> h</b>, although the way is longer.</li></ul><canvas class="scr chart" id="lesCv" data-f="dev" width="720" height="400" aria-label="Flight time for each deviation"></canvas>`,
    acts: [['dev:0|view:route', 'Direct'], ['dev:-300|view:route', '300 NM left'], ['dev:300|view:route', '300 NM right'], ['dev:300|view:air', 'At the aircraft']],
    x: 'Westbound over the North Atlantic: stay <b>north</b> of the low if possible, there the headwind is weak or you even have a tailwind.',
    q: { q: 'You fly from London to New York and a deep low lies in the middle of the Atlantic. Which side gives less headwind?', a: ['The north side', 'The south side', 'Both sides are equal', 'Straight through the jet core'], c: 0, why: 'Around a low the wind blows anticlockwise: westerly in the south, easterly or weak in the north.' } },
  { t: 'Clear-air turbulence', s: 'Next to the jet', set: { mode: 'fly', cas: 'lot', route: 'jfk-lhr', dep: 24, dev: 300, u: 0.5 },
    b: `<p>Back to London in the Lothar night. This track is <b>300 NM right</b> of the shortest line and is the faster one. But the orange parts have a risk of <b>clear-air turbulence</b> (CAT): <b><span data-v="ct3"></span> NM</b> of them, compared with <b><span data-v="ct0"></span> NM</b> on the direct track.</p>
<ul><li>CAT sits where the wind changes strongly with height or sideways, mostly on the <b>cold side</b> of the jet, near and below the core.</li><li>Curved jets around deep troughs are especially rough.</li><li>There is often no cloud, and the weather radar shows nothing.</li></ul>`,
    acts: [['dev:300|view:route', '300 NM right'], ['dev:0|view:route', 'Direct'], ['dev:300|view:map', 'From above']],
    x: 'In CAT: fly at <b>turbulence speed</b>, seat belts on, report it (<b>PIREP / AIREP</b>). To leave it, change the level or turn away from the jet axis.',
    q: { q: 'Where is clear-air turbulence most likely?', a: ['On the cold side of the jet, near a sharp trough', 'In the middle of a large high', 'In the core of the jet, where the wind is constant', 'Below stratus at 500 ft'], c: 0, why: 'There the wind shear is greatest. In the core itself the wind is strong but changes little.' } },
  { t: 'Plan for the storm', s: 'Before departure', set: { mode: 'fly', cas: 'eun', route: 'lhr-jfk', dep: 24, u: 0.1 },
    b: `<p>17 February 2022, midnight. Eunice will reach London in the morning. This belongs in the briefing:</p>
<ul><li><b>SIGMET</b>: severe turbulence and icing along the way. <b>SIGWX chart</b>: jet, CAT areas, tropopause.</li><li><b>Aerodrome warnings</b>: strong wind, gusts, snow. Aircraft must be parked into the wind and secured.</li><li><b>Alternates</b>: a bomb is 1,000 km wide and more. Shannon, London and Amsterdam had gales on the same day. Look outside the storm.</li><li><b>Fuel</b>: headwind, holding, more than one approach.</li><li><b>Time</b>: a few hours earlier or later is often the best answer.</li></ul>`,
    acts: [['dep:24|view:route', 'Leave at 00 UTC'], ['dep:36|view:route', 'Leave at 12 UTC'], ['tab:port', 'To the airports']],
    x: '<b>TAF</b> for the time of arrival, not for now: in a bomb the weather three hours later is another one. Look for <b>FM</b>, <b>TEMPO</b> and <b>BECMG</b>.',
    q: { q: 'Your destination lies in the wind field of a bomb cyclone. Which alternate is best?', a: ['One well outside the wind field of the storm', 'The nearest airport 30 NM away', 'One right on the track of the centre', 'One with a single runway across the wind'], c: 0, why: 'The wind field is more than 1,000 km wide. The nearest airport has the same weather.' } },
  { t: 'All in one picture', s: 'Repeat before the quiz', set: { mode: 'deep', view: 'storm', g: 0, play: true },
    b: `<table class="tri"><tr><th></th><th>Bomb cyclone</th><th>Hurricane</th></tr><tr><td>Energy</td><td>contrast of air masses, jet</td><td>warm sea</td></tr><tr><td>Fronts</td><td>yes</td><td>no</td></tr><tr><td>Season</td><td>winter half-year</td><td>summer and autumn</td></tr><tr><td>Where</td><td>middle latitudes</td><td>tropics</td></tr><tr><td>Strongest wind</td><td>south side, and at jet level</td><td>eyewall, near the surface</td></tr><tr><td>Size</td><td>1,000 to 3,000 km</td><td>several 100 km</td></tr></table>
<ul><li><b>24 hPa in 24 hours</b> at 60°, less further south.</li><li>Contrast + jet + dry air from above + moisture.</li><li>Old QNH: you are too low.</li><li>The wind often peaks when the pressure rises again.</li></ul>`,
    acts: [['g:0|view:storm|play:1', 'Play once more'], ['tab:wx', 'Storms'], ['tab:port', 'Airport'], ['tab:fly', 'Flight'], ['tab:practice', 'To the quiz']],
    x: 'Fast fall of pressure, wind backing to south ahead of the low, high cloud that thickens quickly: a storm is coming.',
    q: { q: 'Which list belongs to explosive cyclogenesis?', a: ['Temperature contrast, strong jet, dry air from above, moisture', 'Warm sea only, no jet, no fronts', 'High pressure, inversion, light wind', 'Desert heat, dust, sea breeze'], c: 0, why: 'All four must work together at the right time and place.' } },
];
let LES = null, curL = -1;
const freshS = s => { Object.assign(S, DEF, { mode: 'wx' }, s); if (s.at && s.mk === undefined) S.mk = true; if (S.mode === 'port') S.cas = BC.PORTS[S.apt].cas; if (s.view === undefined) S.view = TAB0[S.mode]; };
function openLesson(k) { curL = k; quizOff(); freshS(LESSONS.filter(x => !x.g)[k].set); if (real()) loadWx(S.cas); placeMark(); buildViews(); go(S.view); syncUi(); lesAfter(); }
let NV = {};                                                                // Zahlen im Text aus den Feldern; je Sturm, sobald er geladen ist
function lesNums() {
  const has = k => !!BC.WX[k], set = (k, f) => { if (NV[k] === undefined) NV[k] = f(); }, P = (k, t) => Math.round(BC.storm(k, t).p), hm = h => { const m = Math.round(h * 60); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; }, gm = (k, f, t) => { const u = BC.field(BC.WX[k], 'u2', t), v = BC.field(BC.WX[k], 'v2', t); let m = 0; for (let i = 0; i < u.length; i++) m = Math.max(m, Math.hypot(u[i], v[i])); return m * BC.KTS; };
  if (has('gra')) { set('g21', () => P('gra', 21)); set('g45', () => P('gra', 45)); const T8 = (lo, la) => mi(BC.val('gra', 't8', 24, ...BC.proj(lo, la))); set('tc', () => T8(-85, 42)); set('tw', () => T8(-74, 33)); }
  if (has('lot')) { set('jl', () => Math.round(gm('lot', 'u2', 21) / 10) * 10); set('vl', () => Math.round(Math.max(...BC.WX.lot.T.map(q => BC.storm('lot', q.t).spd)) / 5) * 5); set('pp', () => Math.round(-BC.port('Paris', 30).fa)); set('dl', () => Math.round(BC.deepest('lot').p - 961)); set('gz', () => Math.round(BC.port('Zurich', 36).g)); const e = BC.altErr('Paris', 30, 3); set('q0', () => Math.floor(e.old)); set('q1', () => Math.floor(e.now)); set('qe', () => Math.round(e.ft / 50) * 50); const F = o => BC.flight('lot', 'lhr-jfk', 24, o), G = o => BC.flight('lot', 'jfk-lhr', 24, o); set('wl', () => Math.round(-F(0).wc)); set('ll', () => hm(F(-300).h)); set('l0', () => hm(F(0).h)); set('lr', () => hm(F(300).h)); set('ct3', () => Math.round(G(300).md / 10) * 10); set('ct0', () => Math.round(G(0).md / 10) * 10); }
  if (has('bra')) { set('db', () => Math.round(BC.best('bra').dp)); set('b24', () => P('bra', 24)); set('b48', () => P('bra', 48)); set('bm', () => Math.round(BC.deepest('bra').p)); set('dbr', () => Math.round(BC.deepest('bra').p - 914)); const F = o => BC.flight('bra', 'jfk-lhr', 48, o); set('wb', () => Math.round(F(0).wc)); set('hb', () => hm(F(0).h)); set('sb', () => Math.round((F(0).h - F(300).h) * 60)); }
  if (has('eun')) { set('de', () => Math.round(BC.best('eun').dp)); set('gl', () => Math.round(BC.port('London', 36).g)); set('xl', () => Math.round(BC.port('London', 36).best.x)); if (typeof tropo === 'function') { const c = S.cas; S.cas = 'eun'; const f = z => fmt(Math.round(z * 3.28084) * 1000); set('tm', () => f(tropMin(24)[0])); set('tf', () => f(tropo(24, 1000))); S.cas = c; } }
  return NV;
}
function drawLes() { const c = $('#lesCv'); if (c && FIG[c.dataset.f]) FIG[c.dataset.f](c); }
let lesK = '';
function lesAfter() { const e = $$('#lessons [data-v]'); if (e.length) { if (e.some(x => x.dataset.v === 'dbr')) loadWx('bra'); const o = lesNums(); e.forEach(x => { const v = o[x.dataset.v] === undefined ? '…' : String(o[x.dataset.v]); if (x.textContent !== v) x.textContent = v; }); } const c = $('#lesCv'); if (!c) { lesK = ''; return; } const k = [curL, c.dataset.f, S.cas, Object.keys(BC.WX).length, S.t.toFixed(1), S.px, S.pn, S.mk, S.lat, S.p0, S.p1, S.apt, S.age, S.route, S.dep, S.dev, S.u.toFixed(2), S.mode, isDark()].join(); if (k === lesK && c._d) return; lesK = k; c._d = 1; drawLes(); }
const NUMK = ['t', 'g', 'lat', 'p0', 'p1', 'age', 'dep', 'dev', 'u'], BOOLK = ['cloud', 'iso', 'trk', 'mk', 'wcb', 'ccb', 'dry', 'stj', 'jet'];
function act(code) {
  let view = '', play = false; for (const c of code.split('|')) {
    const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'tab') { Rahmen.show(v); return; }
    if (k === 'view') view = v; else if (k === 'play') play = v === '1'; else if (k === 'at') { S.at = v; S.mk = !!v; } else if (k === 'cas') { S.cas = v; loadWx(v); } else if (k === 'apt') { S.apt = v; S.cas = BC.PORTS[v].cas; loadWx(S.cas); } else if (k === 'h') S.t = +v; else S[k] = NUMK.includes(k) ? +v : BOOLK.includes(k) ? v === '1' : v;
  }
  placeMark(); if (/view:/.test(code) && !/(^|\|)lay:/.test(code) && S.mode === 'wx') S.lay = ''; S.play = play; if (view || /cas:|route:|apt:/.test(code)) go(view || S.view); else { refresh(); follow(); } syncUi();
}
const isActive = code => code.split('|').every(c => { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), pl = /play:1/.test(code); if (k === 'tab') return false; if (k === 'h' || k === 'u' || k === 'g') { if (S.play) return pl; if (pl) return false; return Math.abs((k === 'h' ? S.t : S[k]) - v) < 0.01; } if (k === 'play') return S.play === (v === '1'); return BOOLK.includes(k) ? S[k] === (v === '1') : String(S[k]) === v; });
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'bomb-cyclones', open: openLesson, act, isActive, after: () => { lesK = ''; lesAfter(); } }); }
if (typeof module !== 'undefined') module.exports = LESSONS;
