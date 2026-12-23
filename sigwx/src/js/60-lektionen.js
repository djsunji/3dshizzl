// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Karte, Wetterlage, Zeit und Ansicht ein (Rest = DEF).
// Inhalt nach EASA 050 10 (Wetterinformation): SIGWX-Karten, SIGMET, AIRMET, GAMET. pruefen.js vergleicht die Zahlen im Text mit dem Modell.
const LESSONS = [
  { g: 'The chart' },
  { t: 'A chart of dangers', s: 'What SIGWX shows', set: { view: 'chart' },
    b: `<p>A <b>significant weather chart</b> (SIGWX) does not show all the weather. It shows only what can hurt an aircraft on its way: jet streams, turbulence, icing, cumulonimbus, volcanoes and cyclones.</p>
<p>Behind every symbol stands a piece of the sky. Press <b>3D sky</b> and watch the flat chart rise.</p>
<ul><li>Turn the sky and find the jet stream, the red walls around the CB and the turbulence.</li><li>Go back to the chart and find the same things as symbols.</li></ul>`,
    acts: [['view:sky', '3D sky'], ['view:chart', 'Flat chart']],
    x: 'SIGWX = significant en-route weather: jet streams, CAT, icing, CB, tropical cyclones, volcanic eruptions, tropopause. Surface wind, QNH or the weather at the aerodrome are not on it.',
    q: { q: 'What does a significant weather chart show?', a: ['Weather that is dangerous for flights en route', 'The surface wind at all aerodromes', 'The temperature at the cruising level', 'All clouds in the area'], c: 0, why: 'SIGWX charts are limited to hazards on the route. Wind and temperature come from separate upper wind and temperature charts.' } },
  { t: 'One sky, three charts', s: 'High, medium and low level', set: { view: 'sky', chart: 'swh' },
    b: `<p>Each chart covers one <b>layer</b>. The blue frame shows it.</p>
<p><b>High level (SWH)</b>: FL250 to FL630. <b>Medium level (SWM)</b>: FL100 to FL450, for some regions only. <b>Low level</b>: surface to FL100, made by the national weather services.</p>
<ul><li>Switch the chart. The sky stays the same, but other parts of it are shown.</li><li>Icing appears only on the medium and low charts. Above FL250 the air is too cold for much of it.</li></ul>`,
    acts: [['chart:swh', 'High level'], ['chart:swm', 'Medium level'], ['chart:low', 'Low level'], ['view:chart', 'Flat chart']],
    x: 'Exam values: SWH FL250–FL630, SWM FL100–FL450, low level SFC–FL100. Choose the chart that contains your cruising level.',
    q: { q: 'You plan to cruise at FL180. Which significant weather chart covers your level?', a: ['Medium level, FL100 to FL450', 'High level, FL250 to FL630', 'Low level, surface to FL100', 'None of them'], c: 0, why: 'FL180 lies between FL100 and FL450.' } },
  { t: 'Valid at one moment', s: 'Fixed time charts', set: { view: 'spot', chart: 'swh', t: 12, sel: 'c1' },
    b: `<p>The chart is a forecast for <b>one fixed time</b>: here 12 UTC. It is made from data 24 hours older. There are four a day, for 00, 06, 12 and 18 UTC.</p>
<p>The weather does not wait. Move the time: the sky drifts away from the lines printed on the ground.</p>
<ul><li>At 15 UTC the CB of the cold front are about <span data-v="drift"></span> NM east of the printed area.</li><li>You may use the chart from <b>3 hours before to 3 hours after</b> its time.</li></ul>`,
    acts: [['hour:9', '09 UTC'], ['hour:12', '12 UTC'], ['hour:15', '15 UTC'], ['t:9', 'Play from 09']],
    x: 'A fixed time chart is a snapshot, not a period. Take the chart whose validity is closest to the middle of your flight, and move the systems on with their arrows.',
    q: { q: 'A significant weather chart is marked VALID 12 UTC. For which time does it show the forecast?', a: ['For 12 UTC exactly', 'From 12 UTC to 18 UTC', 'From 00 UTC to 12 UTC', 'For the time when it was printed'], c: 0, why: 'It shows the forecast situation at one fixed time. As a rule it is used up to 3 hours either side.' } },

  { g: 'Cumulonimbus' },
  { t: 'The scalloped line', s: 'CB area with top and base', set: { view: 'chart', scn: 'sep', chart: 'swh', sel: 'd1' },
    b: `<p>A line of small arcs surrounds an area with <b>cumulonimbus</b>. The box next to it gives coverage, top and base in flight levels.</p>
<p>Here it says FRQ CB, 430 over XXX. The tops reach <b>FL430</b>. <b>XXX</b> means: the base lies outside this chart, below FL250.</p>
<ul><li>Fly into the 3D view: the real base is close to the ground.</li><li>Switch to the medium chart. The cyclone in the south-west now has XXX at the top as well, because it reaches above FL450.</li></ul>`,
    acts: [['view:spot', 'Look at the CB'], ['view:chart', 'Chart'], ['chart:swm', 'Medium level'], ['chart:swh', 'High level']],
    x: 'XXX = limit outside the layer of the chart. XXX below the line: base lower than the chart. XXX above: top higher than the chart. It never means “unknown”.',
    q: { q: 'On a chart FL250 to FL630 a CB area is marked 380 over XXX. What does XXX mean?', a: ['The base is below FL250', 'The base is unknown', 'The base is at the surface', 'The CB has no base'], c: 0, why: 'XXX is used when a limit lies outside the vertical range of the chart.' } },
  { t: 'ISOL, OCNL, FRQ', s: 'How much of the area is covered?', set: { view: 'sky', scn: 'sep', chart: 'swh', hc: 'cov', sel: 'd2' },
    b: `<p><b>ISOL</b>, <b>OCNL</b> and <b>FRQ</b> tell you how close together the CB stand. The whole area inside the scalloped line counts as 100 %.</p><canvas class="scr chart" id="lesCv" width="720" height="300" aria-label="Three squares with isolated, occasional and frequent cumulonimbus"></canvas>
<ul><li><b>ISOL</b>: single CB. You can fly around them.</li><li><b>OCNL</b>: well separated. A way through may exist, use the weather radar.</li><li><b>FRQ</b>: little or no space between them. Avoid the whole area.</li></ul>`,
    acts: [['sel:d3', 'ISOL'], ['sel:d2', 'OCNL'], ['sel:d1', 'FRQ']],
    x: 'ISOL: less than 50 %. OCNL: 50 to 75 %. FRQ: more than 75 %. These are the areas affected at the fixed time, not a probability.',
    q: { q: 'What does OCNL CB mean on a significant weather chart?', a: ['CB cover 50 to 75 % of the area', 'CB occur with a probability of 30 %', 'CB cover less than 50 % of the area', 'CB cover more than 75 % of the area'], c: 0, why: 'OCNL stands for well separated CB with a spatial coverage of 50 to 75 %.' } },
  { t: 'Embedded: you cannot see them', s: 'EMBD CB', set: { view: 'spot', chart: 'swh', sel: 'c1' },
    b: `<p><b>EMBD</b> means embedded: the CB stand inside other cloud layers. Along this cold front they hide in thick nimbostratus.</p>
<p>From the cockpit you see only grey. The weather radar is the only way to find them.</p>
<ul><li>Turn the view and look for the towers in the band of cloud.</li><li>Compare with the open CB over Italy in September.</li></ul>`,
    acts: [['sel:c1', 'OCNL EMBD CB'], ['sel:c3', 'ISOL EMBD CB'], ['view:chart', 'On the chart']],
    x: 'In the exam a chart shows ISOL CB only when they are embedded. Reason: a single CB you can see, you can avoid.',
    q: { q: 'Why are embedded cumulonimbus clouds especially dangerous?', a: ['They are hidden in other cloud and hard to see', 'They are always higher than others', 'They move faster than others', 'They contain no rain'], c: 0, why: 'They are concealed by layers of cloud, so the crew cannot see them. Weather radar is needed.' } },
  { t: 'What CB includes, and what is missing', s: 'Implied hazards', set: { view: 'sky', chart: 'swh', sel: 'c2' },
    b: `<p>The word <b>CB</b> alone is enough. It always implies <b>thunderstorm, hail, moderate or severe turbulence and moderate or severe icing</b>. No extra symbols are drawn.</p>
<p>And the chart is not complete. In the cold air behind the front stand isolated CB in open air. They are <b>not on the chart</b>.</p>
<ul><li>Look at the towers west of Ireland. No red line surrounds them.</li><li>Go to the flat chart: nothing there.</li></ul>`,
    acts: [['sel:c2', 'CB not on the chart'], ['view:chart', 'Chart']],
    x: 'No scalloped line does not mean no CB. If turbulence and icing are not printed inside a CB area, they are still to be expected.',
    q: { q: 'A chart shows only the letters CB in an area. Which hazards must you expect there?', a: ['Thunderstorm, hail, turbulence and icing', 'Thunderstorm only', 'Hail and rain, but no turbulence', 'Icing only'], c: 0, why: 'CB implies thunderstorm, hail, moderate or severe turbulence and moderate or severe icing.' } },

  { g: 'Jet stream, turbulence, tropopause' },
  { t: 'Read a jet stream', s: 'Arrow, feathers, flight level', set: { view: 'chart', chart: 'swh', sel: 'jp', hc: 'barbs' },
    b: `<p>The thick line is the <b>core</b> of the jet stream. The arrow shows where it blows to, and FL gives the height of the core. A jet is drawn when the core has at least <b>80 kt</b>.</p>
<p>The feathers give the speed: triangle <b>50 kt</b>, long line <b>10 kt</b>, short line <b>5 kt</b>.</p><canvas class="scr chart" id="lesCv" width="720" height="290" aria-label="Three jet stream symbols with 90, 125 and 170 knots"></canvas>
<ul><li>Find the strongest point on the chart: 170 kt at FL300.</li><li>The feathers stand on the side of the low pressure. In the northern hemisphere that is the left side, seen along the wind.</li></ul>`,
    acts: [['view:chart', 'Chart'], ['view:jet', 'Fly to the core'], ['view:sky', '3D sky']],
    x: '3 triangles + 2 long lines = 170 kt. Wind direction: from the tail to the arrowhead. A line from west to east is a west wind, about 270°.',
    q: { q: 'A jet stream symbol has 2 triangles, 3 long feathers and FL340. What is the core speed?', a: ['130 kt', '115 kt', '65 kt', '230 kt'], c: 0, why: '2 × 50 + 3 × 10 = 130 kt.' } },
  { t: 'From 120 kt: the depth', s: 'Two levels under the FL', set: { view: 'jet', chart: 'swh', sel: 'jp' },
    b: `<p>When the core has <b>120 kt or more</b>, the chart adds the layer in which the wind is at least <b>80 kt</b>. Two levels are printed under the FL.</p>
<p>In 3D the coloured shell is exactly this limit: inside it blow 80 kt and more.</p>
<ul><li>At the strongest point the core is at FL300. The layer reaches from <b><span data-v="lb"></span></b> to <b><span data-v="lt"></span></b>.</li><li>The jet of September reaches only 110 kt. No depth is given.</li></ul>`,
    acts: [['view:jet', 'Jet core'], ['view:chart', 'Chart'], ['sel:js', 'Subtropical jet']],
    x: 'FL300 with 210/370 below it means: core at FL300, wind of 80 kt or more between FL210 and FL370. Only for cores of 120 kt or more.',
    q: { q: 'A jet stream is marked FL330 and below it 230/400. What do the last two numbers mean?', a: ['Lowest and highest level with 80 kt or more', 'Base and top of the CAT', 'Height of the tropopause on both sides', 'Lowest and highest usable cruising level'], c: 0, why: 'The vertical depth of the wind of 80 kt or more is given when the core reaches 120 kt.' } },
  { t: 'Double bars', s: 'The core changes', set: { view: 'chart', chart: 'swh', sel: 'jp' },
    b: `<p>Speed and height of the core change along the way. Two short bars across the line mark the change.</p>
<p>They stand between two values when the speed changes by <b>20 kt</b> or the core by <b>3,000 ft</b>.</p>
<ul><li>Follow the jet from the Azores to Scotland: 110, 140, 170 kt.</li><li>Then down to the Black Sea: the wind drops and the core climbs from FL300 to FL360.</li></ul>`,
    acts: [['view:chart', 'Chart'], ['view:sky', '3D sky']],
    x: 'Double bars across a jet stream: change of 20 kt or 3,000 ft (or both). They do not mark turbulence and not a break in the jet.',
    q: { q: 'What do two short bars across a jet stream line mean?', a: ['The speed changes by 20 kt or the height by 3,000 ft', 'Severe turbulence begins', 'The jet stream ends there', 'The wind changes direction by 180°'], c: 0, why: 'The double bar marks a change of core speed of 20 kt and/or of core height of 3,000 ft.' } },
  { t: 'Clear air turbulence', s: 'Dashed areas with numbers', set: { view: 'chart', chart: 'swh', sel: 't2' },
    b: `<p>A thick <b>dashed line</b> surrounds turbulence outside CB. The number leads to the table in the corner: symbol, top and base.</p>
<p>One peak means <b>moderate</b>, two peaks mean <b>severe</b>. Light turbulence is not shown.</p>
<ul><li>Area 2 is severe between FL270 and FL370. Moderate area 1 surrounds it.</li><li>In 3D you see why it is there: next to the core, on the <b>cold side</b>, where the wind changes fastest.</li></ul>`,
    acts: [['view:spot', 'Look at it'], ['sel:t1', 'Area 1'], ['sel:t2', 'Area 2'], ['view:chart', 'Chart']],
    x: 'Dashed line = CAT. The levels come from the table with the same number. CAT is most likely on the cold side of the jet, near the tropopause and in sharp curves.',
    q: { q: 'An area in the legend says: moderate turbulence, 390 over 290. Your cruising level is FL410. What do you expect?', a: ['You fly above the area', 'Moderate turbulence all the way', 'Severe turbulence', 'Icing'], c: 0, why: 'The turbulence lies between FL290 and FL390. FL410 is above it, with only 2,000 ft of margin.' } },
  { t: 'Icing and mountain waves', s: 'Medium level chart', set: { view: 'chart', chart: 'swm', sel: 'i1' },
    b: `<p>On the medium chart you find <b>icing</b>. The symbol is a cup with lines: two lines <b>moderate</b>, three lines <b>severe</b>.</p>
<p>Over the Alps, area 5 marks severe <b>mountain waves</b> from FL100 to FL280. The south-west wind ahead of the front blows across the ridge.</p>
<ul><li>The icing area lies along the warm front. It is marked 180 over XXX: from below FL100 up to FL180.</li><li>Look at the waves over the Alps in 3D.</li></ul>`,
    acts: [['sel:i1', 'Icing'], ['sel:m1', 'Mountain waves'], ['view:spot', 'Look at it'], ['view:chart', 'Chart']],
    x: 'Cup with 2 lines: moderate icing. 3 lines: severe. Peak symbols: turbulence. Mixing up icing and turbulence symbols is the most common mistake.',
    q: { q: 'An area on the medium level chart shows a cup with three vertical lines and 180 over XXX. What is it?', a: ['Severe icing from below FL100 to FL180', 'Severe turbulence up to FL180', 'Moderate icing at FL180 only', 'Mountain waves above FL180'], c: 0, why: 'Three lines in the cup stand for severe icing. XXX: the base is below the chart, which starts at FL100.' } },
  { t: 'The tropopause', s: 'Boxes with three figures', set: { view: 'chart', chart: 'swh', trop: true },
    b: `<p>Small boxes give the height of the <b>tropopause</b>. 380 means FL380. A box with a point down and an L marks the lowest place, a point up and an H the highest.</p>
<p>In 3D the tropopause is a surface. It is not smooth: at each jet stream it <b>drops towards the cold side</b>.</p>
<ul><li>Compare the boxes on both sides of the polar jet.</li><li>High CB tops usually stop near this surface.</li></ul>`,
    acts: [['view:sky', '3D sky'], ['view:side', 'From the side'], ['view:chart', 'Chart']],
    x: 'Box 340 = tropopause at FL340. Do not confuse it with the level of a jet stream (FL…) or a CB top. Tropopause: low over cold air, high over warm air.',
    q: { q: 'What does a small rectangle with 390 mean on a high level SIGWX chart?', a: ['The tropopause is at FL390', 'The CB tops are at FL390', 'The jet core is at FL390', 'The recommended cruising level is FL390'], c: 0, why: 'Tropopause heights are given in boxes in hundreds of feet.' } },

  { g: 'More symbols, new charts' },
  { t: 'Cyclone, volcano, sand', s: 'Point symbols', set: { view: 'chart', scn: 'sep', chart: 'swm', sel: 'tc' },
    b: `<p>Some dangers have their own symbol: a circle with two arms for a <b>tropical cyclone</b>, an erupting cone for a <b>volcano</b>, an S with an arrow for a <b>sandstorm</b>. A three-bladed sign means a <b>radioactive release</b>.</p>
<p>The symbol shows only the place. The chart does <b>not</b> show where the ash is. You need the SIGMET and the ash advisory for that.</p>
<ul><li>Go to Etna in 3D: the ash cloud drifts to the south-east.</li><li>Read the box: name and position.</li></ul>`,
    acts: [['sel:tc', 'Cyclone'], ['sel:vo', 'Volcano'], ['sel:ss', 'Sandstorm'], ['view:spot', 'Look at it']],
    x: 'Volcano symbol: check SIGMET, volcanic ash advisory (VAA) and ASHTAM/NOTAM. The chart itself gives no limits of the ash.',
    q: { q: 'A volcano symbol is printed near your route. Where do you find the area and level of the ash?', a: ['In the SIGMET and the volcanic ash advisory', 'In the box beside the symbol', 'In the TAF of the destination', 'In the wind and temperature chart'], c: 0, why: 'The SIGWX chart shows only the position of the volcano. SIGMET and advisory describe the cloud.' } },
  { t: 'Fronts and the low level chart', s: 'Surface to FL100', set: { view: 'chart', chart: 'low', sel: 's1' },
    b: `<p>The low level chart is made for flights below <b>FL100</b>. It adds what matters down there: visibility, low cloud, surface wind, the 0 °C level and mountains in cloud.</p>
<p>Fronts carry an arrow with their speed in knots. Triangles: cold front. Half circles: warm front. Both: occlusion.</p>
<ul><li>Mist with 3,000 m over France, fog in the Po valley.</li><li>The box 0°C 080 means: freezing level at FL080.</li><li>Freezing rain over Poland, with the 0 °C level at the surface.</li></ul>`,
    acts: [['sel:s1', 'Mist'], ['sel:s2', 'Fog'], ['sel:i2', 'Freezing rain'], ['sel:mt1', 'Alps in cloud']],
    x: 'Symbols side by side: = mist, ≡ fog, a comma-shaped drop drizzle. The symbols on the front show the side it moves to.',
    q: { q: 'What does the number at the arrow of a front mean?', a: ['Its speed in knots', 'Its slope in degrees', 'The cloud top in hundreds of feet', 'The wind at FL100'], c: 0, why: 'The arrow gives the direction of movement, the number the speed in knots.' } },
  { t: 'New charts since January 2025', s: 'What has changed', set: { view: 'chart', chart: 'swh', style: 'new' },
    b: `<p>On <b>23 January 2025</b> the two world centres, London and Washington, changed their charts. Exam questions still use the older style, so you need both.</p>
<p>New: <b>colour</b>, tropopause as <b>dotted lines</b> instead of boxes, turbulence areas shaded grey, top of the high chart now FL600.</p>
<ul><li><b>ISOL and EMBD are gone.</b> Only CB areas with more than 50 % coverage are drawn, as OCNL or FRQ.</li><li>Turbulence areas now also include cloud and mountains.</li><li>Switch the style and look at Italy: the ISOL EMBD CB has disappeared, but not from the sky.</li></ul>`,
    acts: [['style:exam', 'Exam style'], ['style:new', 'Since 2025'], ['chart:swm', 'Medium level'], ['chart:swh', 'High level']],
    x: 'Exam: ISOL EMBD CB, tropopause boxes, FL250–FL630. Practice today: OCNL and FRQ only, contour lines, FL250–FL600. Ready-made chart pictures are planned to end in November 2028.',
    q: { q: 'On a chart of 2026 no CB area is printed over your route. What can you conclude?', a: ['CB with less than 50 % coverage are still possible', 'There are no CB', 'There are only embedded CB with FRQ coverage', 'All CB are below FL100'], c: 0, why: 'Since January 2025 only areas with more than 50 % coverage are shown. Isolated CB are left out.' } },

  { g: 'SIGMET' },
  { t: 'What is a SIGMET?', s: 'A warning for one region', set: { mode: 'sigmet', sig: 'S1', view: 'sky' },
    b: `<p>A <b>SIGMET</b> warns of dangerous weather en route that is <b>observed or expected</b>. A meteorological watch office writes it for one <b>flight information region</b> (FIR), here Scottish.</p>
<p>It concerns <b>all aircraft</b>. SIGWX is planned a day ahead, SIGMET is current. If they differ, the SIGMET is newer.</p>
<ul><li>The blue area is the FIR, the pink body the danger.</li><li>Tap the words of the message in the <b>SIGMET</b> tab.</li></ul>`,
    acts: [['tab:sigmet', 'Open the message'], ['view:sky', 'In the sky'], ['view:chart', 'On the map']],
    x: 'SIGMET: thunderstorms (OBSC, EMBD, FRQ, SQL), tropical cyclone, SEV TURB, SEV ICE, SEV MTW, heavy dust- or sandstorm, volcanic ash, radioactive cloud. Always severe or heavy, never moderate.',
    q: { q: 'For which aircraft is a SIGMET important?', a: ['For all aircraft', 'Only for flights below FL100', 'Only for supersonic aircraft', 'Only for aircraft without weather radar'], c: 0, why: 'A SIGMET describes phenomena that affect the safety of all aircraft operations.' } },
  { t: 'Read it word by word', s: 'The fixed order', set: { mode: 'sigmet', sig: 'S5', scn: 'sep', view: 'sky', t: 11 },
    b: `<p>Every SIGMET has the same order: <b>who, when, what, where, how high, where to, how strong</b>.</p>
<p>This one is for Marseille. A squall line with hail, observed at 1040 UTC, tops at FL430. It moves east-north-east at 25 kt and is getting stronger.</p>
<ul><li>VALID 161100/161500: on the 16th from 1100 to 1500 UTC.</li><li>WI means within the polygon. The last corner repeats the first.</li><li>TOP FL430 gives the top. FL100/280 would be a layer, SFC/FL060 from the ground up.</li></ul>`,
    acts: [['tab:sigmet', 'Tap the words'], ['view:spot', 'Look at the area'], ['t:11', 'Play from 11 UTC']],
    x: 'NC no change, INTSF intensifying, WKN weakening, STNR stationary, OBS observed, FCST forecast. The sequence number starts again each day at 0001 UTC.',
    q: { q: 'A SIGMET ends with “TOP FL390 MOV E 20KT WKN”. What does it say?', a: ['Tops at FL390, moving east at 20 kt, weakening', 'Tops above FL390, moving from the east, unchanged', 'Layer from FL200 to FL390, stationary', 'Tops at FL390, moving east, intensifying'], c: 0, why: 'MOV E means towards the east. WKN is weakening, INTSF would be intensifying.' } },
  { t: 'OBSC, EMBD, FRQ, SQL', s: 'Which thunderstorms count?', set: { mode: 'sigmet', sig: 'S4', view: 'spot', t: 11 },
    b: `<p>Not every thunderstorm gets a SIGMET. It must be hard to see or hard to avoid:</p>
<p><b>OBSC</b>: hidden in haze or smoke or by darkness. <b>EMBD</b>: hidden in cloud layers. <b>FRQ</b>: more than 75 % of the area. <b>SQL</b>: along a line with little or no space. <b>GR</b> after TS means with hail.</p>
<ul><li>Shannon warns of embedded thunderstorms on the cold front.</li><li>Marseille warns of a squall line.</li><li>Single thunderstorms in clear air get no SIGMET.</li></ul>`,
    acts: [['sig:S4', 'EMBD TS'], ['sig:S5', 'SQL TSGR'], ['sig:A3', 'OCNL: only an AIRMET']],
    x: 'ISOL and OCNL thunderstorms belong in the AIRMET. OBSC, EMBD, FRQ and SQL belong in the SIGMET. Turbulence and icing are implied and not added.',
    q: { q: 'Which thunderstorms are reason for a SIGMET?', a: ['Frequent thunderstorms', 'Isolated thunderstorms', 'Occasional thunderstorms', 'Any thunderstorm in the CTR'], c: 0, why: 'SIGMET: OBSC, EMBD, FRQ and SQL. ISOL and OCNL thunderstorms are given in an AIRMET.' } },
  { t: 'Turbulence, icing, waves', s: 'Only when severe', set: { mode: 'sigmet', sig: 'S2', view: 'spot', t: 12 },
    b: `<p>For turbulence, icing and mountain waves there is one rule: a SIGMET is written when they are <b>severe</b>. Moderate is for the AIRMET.</p>
<p>In this winter storm three of them are valid at the same time.</p>
<ul><li>Zürich: SEV MTW from FL100 to FL280. Severe mountain waves mean downdraughts of 600 ft/min or more, or severe turbulence.</li><li>Scotland: SEV TURB, FL270 to FL370.</li><li>Warsaw: SEV ICE (FZRA), from the surface to FL060. Cause: freezing rain.</li></ul>`,
    acts: [['sig:S2', 'SEV MTW'], ['sig:S1', 'SEV TURB'], ['sig:S3', 'SEV ICE (FZRA)']],
    x: 'SEV TURB in a SIGMET is turbulence outside convective cloud: near the jet stream or at low level in strong wind. In CB it is already implied.',
    q: { q: 'Moderate icing is expected in an FIR below FL100. Which message is issued?', a: ['An AIRMET', 'A SIGMET', 'Both', 'An ASHTAM'], c: 0, why: 'A SIGMET needs severe icing. Moderate icing at low level goes into the AIRMET.' } },
  { t: 'Four hours or six', s: 'Validity', set: { mode: 'sigmet', sig: 'S6', scn: 'sep', view: 'sky', t: 10 },
    b: `<p>A normal SIGMET is valid for up to <b>4 hours</b>. For <b>volcanic ash</b> and <b>tropical cyclones</b> it is up to <b>6 hours</b>.</p>
<p>These two develop slowly and matter over long distances. So they also tell you <b>where they will be at the end</b> of the period: FCST AT.</p>
<ul><li>Play the time and follow the ash from Etna. The word EXER marks an exercise.</li><li>Then follow the cyclone MARLA. The CB lie within 150 NM of its centre.</li><li>After the end of validity the area turns pale: the message has expired.</li></ul>`,
    acts: [['sig:S6', 'Ash'], ['sig:S7', 'Cyclone'], ['t:9', 'Play from 09 UTC']],
    x: 'Validity: 4 h, but 6 h for VA and TC. Issued at most 4 h before it begins, for VA and TC at most 12 h. Movement (MOV) and forecast position (FCST AT) are never used together.',
    q: { q: 'What is the longest validity of a SIGMET for volcanic ash?', a: ['6 hours', '4 hours', '12 hours', '24 hours'], c: 0, why: 'SIGMET for volcanic ash and tropical cyclones: up to 6 hours. All others: up to 4 hours.' } },

  { g: 'Low level messages' },
  { t: 'AIRMET: moderate and low', s: 'For flights below FL100', set: { mode: 'sigmet', sig: 'A1', view: 'sky', t: 12 },
    b: `<p>An <b>AIRMET</b> warns low-level flights of weather that was not in their area forecast. It covers the layer up to <b>FL100</b>, in mountains up to <b>FL150</b> or higher.</p>
<p>Typical contents: moderate turbulence, icing and mountain waves, surface wind above <b>30 kt</b>, visibility below <b>5,000 m</b>, cloud below <b>1,000 ft</b>, mountains obscured, ISOL and OCNL thunderstorms.</p>
<ul><li>Paris: visibility 3,000 m in mist.</li><li>Switzerland: mountains obscured.</li><li>Munich in September: occasional thunderstorms with hail.</li></ul>`,
    acts: [['sig:A1', 'Visibility'], ['sig:A2', 'Mountains'], ['sig:A3', 'Thunderstorms']],
    x: 'AIRMET: validity up to 4 hours, format like a SIGMET. Rule of thumb: MOD → AIRMET, SEV → SIGMET. ISOL/OCNL TS → AIRMET, OBSC/EMBD/FRQ/SQL TS → SIGMET.',
    q: { q: 'Which phenomenon is a reason for an AIRMET?', a: ['Widespread surface visibility below 5,000 m', 'Severe turbulence', 'Volcanic ash', 'A squall line'], c: 0, why: 'The other three are SIGMET phenomena.' } },
  { t: 'GAMET: the low-level forecast', s: 'Two sections', set: { mode: 'sigmet', sig: 'G1', view: 'chart', t: 12 },
    b: `<p>A <b>GAMET</b> is an area forecast for low-level flights, written in abbreviated plain language. It comes before the AIRMET: what is already in the GAMET needs no AIRMET.</p>
<p><b>Section I</b> lists the hazards. <b>Section II</b> gives the wider picture: pressure systems, wind and temperature, cloud, freezing level, lowest QNH.</p>
<ul><li>Open the message and tap the lines.</li><li>If nothing dangerous is expected, section I says HAZARDOUS WX NIL.</li><li>SIGMET APPLICABLE tells you which SIGMET to read as well.</li></ul>`,
    acts: [['tab:sigmet', 'Open the GAMET'], ['sig:A2', 'Compare: AIRMET'], ['sig:G1', 'GAMET']],
    x: 'GAMET = forecast for an area (SECN I hazards, SECN II other). AIRMET = warning when something develops that the GAMET did not contain. TAF = forecast for one aerodrome.',
    q: { q: 'What is a GAMET?', a: ['An area forecast for low-level flights', 'A report from an aircraft', 'A warning of volcanic ash', 'A forecast for one aerodrome'], c: 0, why: 'GAMET: area forecast in abbreviated plain language for low-level flights in an FIR or part of it.' } },
  { t: 'Which message says what?', s: 'Compare', set: { mode: 'sigmet', sig: 'S3', view: 'sky', t: 12 },
    b: `<p><b>SIGWX</b> is for the plan the day before. <b>SIGMET</b> and <b>AIRMET</b> are warnings for the next hours. <b>GAMET</b> is the forecast for low-level flights. The next step compares them.</p>
<table class="tri"><tr><th></th><th>For</th><th>Time</th></tr><tr><td><b>SIGWX</b></td><td>hazards en route, by layer</td><td>one fixed time, 24 h ahead</td></tr><tr><td><b>SIGMET</b></td><td>severe weather in an FIR, all levels</td><td>up to 4 h, VA and TC 6 h</td></tr><tr><td><b>AIRMET</b></td><td>moderate weather, low level</td><td>up to 4 h</td></tr><tr><td><b>GAMET</b></td><td>low-level area forecast</td><td>usually 6 h</td></tr></table>
<ul><li>Jump through three messages and say before you read: SIGMET or AIRMET?</li></ul>`,
    acts: [['sig:S3', 'Freezing rain'], ['sig:A2', 'Mountains in cloud'], ['sig:S8', 'Sandstorm'], ['sig:S7', 'Cyclone']],
    x: 'In flight you get new SIGMETs by radio (FIS, ATC, VOLMET) or by data link. If you meet severe weather yourself, send a special air-report: it can lead to a new SIGMET.',
    q: { q: 'You read SEV ICE FCST SFC/FL060. In which message can this stand?', a: ['SIGMET', 'AIRMET', 'METAR', 'TAF'], c: 0, why: 'Severe icing in an FIR is a SIGMET phenomenon, also at low level.' } },

  { g: 'Plan with it' },
  { t: 'Find a clear flight level', s: 'Zürich to Keflavík', set: { mode: 'route', rt: 'r1', fl: 350, dep: 11, t: 12.4, view: 'sky', hc: 'sect' },
    b: `<p>Now you plan. The route to Iceland crosses the warm front and the jet stream. At FL350 it runs through the turbulence.</p>
<p>The section shows the flight from the side: red is where your line meets a hazard.</p><canvas class="scr chart" id="lesCv" width="720" height="430" aria-label="Vertical section along the route"></canvas>
<ul><li>FL400 passes above the areas, FL230 below them. But below, fuel burn is higher.</li><li>The tropopause drops from about FL400 to FL260 on the way. You will end up in the stratosphere.</li></ul>`,
    acts: [['fl:350', 'FL350'], ['fl:400', 'FL400'], ['fl:310', 'FL310'], ['fl:230', 'FL230']],
    x: 'Typical question: at which level do you avoid the turbulence? Read top and base of every area your route crosses, then choose a level outside all of them.',
    q: { q: 'Your route crosses one CAT area marked 390 over 290 and no other. Which level keeps you clear of it?', a: ['FL410', 'FL390', 'FL330', 'FL310'], c: 0, why: 'The area includes FL290 to FL390. Only FL410 lies outside.' } },
  { t: 'Over, under or around?', s: 'Three routes in September', set: { mode: 'route', scn: 'sep', rt: 'r4', fl: 350, dep: 11, t: 12.4, view: 'sky', hc: 'sect' },
    b: `<p>The same tool, other dangers. For CB, being just above the top is not enough: keep a wide distance, or fly around.</p>
<p>And some weather has no clear level at all.</p><canvas class="scr chart" id="lesCv" width="720" height="430" aria-label="Vertical section along the route"></canvas>
<ul><li><b>Madrid to Berlin</b>: OCNL CB with tops at FL390. Look for gaps with the radar or go round.</li><li><b>Malta to Athens</b>: ash from FL100 to FL240. Your climb and cruise must stay out of it.</li><li><b>Ponta Delgada to Tenerife</b>: the cyclone reaches FL480. The only solution is another route.</li></ul>`,
    acts: [['rt:r4', 'Madrid–Berlin'], ['rt:r5', 'Malta–Athens'], ['rt:r6', 'Azores–Tenerife'], ['view:air', 'Behind the aircraft']],
    x: 'Volcanic ash: avoid completely, no matter how thin. CB: around, not under. SIGWX for the plan, SIGMET for the decision on the day.',
    q: { q: 'Your route leads through an area FRQ CB, tops FL480. What is the best plan?', a: ['Plan a route around the area', 'Climb to FL410 and cross it', 'Fly below the cloud base', 'Cross it at night, when lightning is easier to see'], c: 0, why: 'FRQ means more than 75 % coverage, and the tops are above your ceiling. There is no safe way through, over or under.' } },
];
let LES = null, curL = -1;
function openLesson(k) {
  curL = k; quizOff(); const l = LESSONS.filter(x => !x.g)[k], s = l.set; Object.assign(S, DEF, { scn: 'jan' }, s); if (S.mode === 'sigmet') S.scn = sigOf().scn; flyKey = ''; refresh(); buildViews(); go(s.view || 'chart'); syncUi(); lesAfter();
}
function lesAfter() {
  const f = SW.SCN.jan.by.c1, lay = SW.layer(170, 300), o = { drift: String(Math.round(Math.hypot(f.mv[1] * 3) / 5) * 5), lb: 'FL' + lay[0], lt: 'FL' + lay[1] };
  $$('#lessons [data-v]').forEach(e => { const v = o[e.dataset.v]; if (v !== undefined && e.textContent !== v) e.textContent = v; });
  const c = $('#lesCv'); if (c && LCV[S.hc]) { const k = [S.hc, isDark(), flyKey, S.hc === 'sect' ? S.t.toFixed(1) : '', !!HG].join(); if (c._k !== k) { c._k = k; LCV[S.hc](c); } }
}
const NUM = ['t', 'fl', 'dep', 'lift'], BOOL = ['cloud', 'jet', 'turb', 'ice', 'trop', 'slab', 'fir'];
function act(code) {
  const i = code.indexOf(':'), k0 = code.slice(0, i), v = code.slice(i + 1), k = k0 === 'hour' ? 't' : k0;
  if (k === 'view') { go(v); syncUi(); return; } if (k === 'tab') { Rahmen.show(v); return; }
  if (k === 't') { S.t = Math.max(+v, S.mode === 'sigmet' && sigOf() ? sigOf().a - 0.5 : span()[0]); S.play = k0 !== 'hour'; if (S.view === 'chart' && S.play) go('sky'); refresh(); syncUi(); return; }
  if (k === 'sel') { select(v); return; } if (k === 'sig') { pickSig(v); return; }
  S[k] = NUM.includes(k) ? +v : BOOL.includes(k) ? v === '1' : v; if (k === 'rt') { S.scn = SW.RT[v].scn; S.fl = { r5: 230 }[v] || 350; S.t = S.dep + 0.9; flyKey = ''; refresh(); go(S.view === 'air' ? 'air' : 'sky'); } if (k === 'scn') S.sel = ''; if ((k === 'chart' || k === 'style') && S.sel && !SW.onChart(SW.SCN[S.scn].by[S.sel], S.chart, S.style)) S.sel = '';
  refresh(); syncUi();
}
function isActive(code) { const i = code.indexOf(':'), k0 = code.slice(0, i), k = k0 === 'hour' ? 't' : k0, v = code.slice(i + 1); if (k0 === 't' || k === 'tab') return false; if (k === 't') return Math.abs(S.t - v) < 0.05; return BOOL.includes(k) ? S[k] === (v === '1') : String(S[k]) === v; }
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'sigwx', open: openLesson, act, isActive, after: () => lesAfter() }); }
if (typeof module !== 'undefined') module.exports = LESSONS;
