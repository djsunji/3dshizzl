// Lektionen: Watch · Try it · Exam tip · Question. «set» stellt Reiter, Lage und Ansicht ein (alles andere fällt auf DEF und LE.E0 zurück).
// Zahlen nach National Weather Service, Penn State METEO 3, University at Albany und CIRA (siehe README).
const LESSONS = [
  { g: 'What it is' },
  { t: 'Snow made by a lake', s: 'No front, no low needed', labels: ['Lake Erie', 'Lake Ontario', 'Snow band'],
    set: { mode: 'lake', view: 'sat' },
    b: `<p>Very cold air flows across a lake that is still warm from summer. The water heats the lowest air and gives it moisture. Clouds grow, and it snows on the <b>lee side</b>, downwind of the lake.</p>
<p>This is <b>lake-effect snow</b>. Here the wind blows along Lake Erie, and all the snow falls from one long band.</p>
<ul><li>Dark water: Lake Erie below, Lake Ontario above.</li><li>Blue lines: the wind near the surface.</li></ul>`,
    acts: [['view:sat', 'From above'], ['view:lake', 'Over the lake'], ['view:shore', 'At Buffalo']],
    x: 'Lake-effect snow is convective snow in a cold air mass. It needs no front.',
    q: { q: 'What causes lake-effect snow?', a: ['Cold air is heated and moistened by warmer water', 'Warm air glides over a frozen lake', 'A warm front stops above a lake', 'Fog freezes over the shore'], c: 0, why: 'The lake supplies the heat and the water vapour.' } },
  { t: 'Where it happens', s: 'Great Lakes, Japan and more', labels: ['Buffalo', 'Lake Erie', 'Lake Ontario', 'Tug Hill'],
    set: { mode: 'lake', view: 'lake' },
    b: `<p>The classic area is the lee side of the <b>Great Lakes</b> in North America: Buffalo, Erie and the Tug Hill Plateau.</p>
<p>The <b>same process</b> works over the sea. Siberian air crosses the Sea of Japan and brings deep snow to the west coast of Japan. The Great Salt Lake does it too.</p>
<ul><li>Most of the snow falls within about 25 miles of the shore.</li><li>Some snow belts get over four times as much snow as places a few tens of miles away.</li></ul>`,
    acts: [['view:lake', 'Over the lake'], ['view:sat', 'From above'], ['tot:1', 'Snow after 12 hours'], ['tot:0', 'Hide the snow map']],
    x: 'Look for the lee shore: the snow belt lies downwind of the water.',
    q: { q: 'Where does most lake-effect snow fall?', a: ['On the lee shore and a short way inland', 'On the windward shore', 'Evenly around the lake', 'Only in the middle of the lake'], c: 0, why: 'The air must cross the water first. Then it rises over the shore.' } },
  { t: 'November 2022', s: 'More than two metres of snow', labels: ['Airport KBUF', 'Hamburg', 'Snow band'],
    set: { mode: 'lake', view: 'shore', dir: 252, tot: true },
    b: `<p>From 17 to 20 November 2022 a band stood over the south of Buffalo. <b>Hamburg measured 81.2 inches (206 cm)</b>. The airport, 25 km further north, got 36.9 inches (94 cm).</p>
<p>The recipe was perfect: Lake Erie at about 11 °C, air at 850 hPa near <b>−10 °C</b>, wind along the lake.</p>
<ul><li>The colours show new snow after 12 hours in this model.</li><li>Thundersnow was reported, and many flights were cancelled.</li></ul>`,
    acts: [['dir:245', 'Wind 245°'], ['dir:252', 'Wind 252°'], ['tot:1', 'Snow colours'], ['tot:0', 'Without colours']],
    x: 'A forecast for a whole county says little. Ask where the band lies.',
    q: { q: 'The airport got less than half the snow of Hamburg, 25 km away. Why?', a: ['The band is narrow and stayed longer over Hamburg', 'The airport was heated', 'It rained at the airport', 'Hamburg lies on the windward shore'], c: 0, why: 'A few miles decide between heavy snow and almost none.' } },

  { g: 'How it forms' },
  { t: 'Heat and moisture from below', s: 'Cut open along the wind', labels: ['Cold air arrives', 'Heat and moisture', 'Snow on the lee shore'],
    set: { mode: 'lake', view: 'cut' },
    b: `<p>This is a section <b>along the wind</b>, from left to right. Cold, dry air arrives from the land. Over the lake it turns warm and moist from below.</p>
<p>Warm air under cold air is <b>unstable</b>. It rises, cools, and cloud forms.</p>
<ul><li>Orange arrows: heat and moisture leave the water.</li><li>Orange area: air that the lake has already changed.</li><li>Heights are stretched 27 times.</li></ul>`,
    acts: [['flow:1', 'Show the flow'], ['flow:0', 'Hide the flow'], ['view:cut', 'Section'], ['view:lake', 'Over the lake']],
    x: 'Cold air mass, warmed from below: unstable, cumulus and cumulonimbus, showers, good visibility between them.',
    q: { q: 'What happens to cold air that crosses a warm lake?', a: ['It becomes unstable from below', 'It becomes more stable', 'It sinks and dries out', 'Nothing, the air is too fast'], c: 0, why: 'Heating at the bottom makes the lapse rate steeper.' } },
  { t: 'The 13 °C rule', s: 'Water minus air at 850 hPa', labels: ['Heat and moisture'],
    set: { mode: 'lake', view: 'cut' },
    b: `<p>Compare the <b>water</b> with the air at <b>850 hPa</b>, about 5,000 ft. The water must be at least <b>13 °C warmer</b>.</p>
<p>Why 13? Dry rising air cools by about 1 °C per 100 m. Over 1,300 m that makes 13 °C. With a bigger difference the air rises by itself.</p>
<ul><li>In the small diagram, orange is the rising air, blue the air around it.</li><li>The bigger the difference, the taller the cloud. Close to 13 °C the air near the ground is often too warm for snow.</li></ul>`,
    acts: [['t8:-1', '11 °C: nothing'], ['t8:-5', '15 °C: rain showers'], ['t8:-11', '21 °C: a lot'], ['t8:-16', '26 °C: extreme']],
    x: 'Lake minus 850 hPa: 13 °C or more. This is the number to remember.',
    q: { q: 'Water +6 °C, air at 850 hPa −9 °C. Is that enough?', a: ['Yes, the difference is 15 °C', 'No, it must be 25 °C', 'No, the air is too cold', 'Only at night'], c: 0, why: '6 − (−9) = 15 °C, more than 13 °C.' } },
  { t: 'Fetch: the way over water', s: 'Longer way, more snow', labels: ['Lake Erie', 'Snow band'],
    set: { mode: 'lake', view: 'sat' },
    b: `<p>The <b>fetch</b> is the distance the wind travels over open water. The longer it is, the more heat and moisture the air collects.</p>
<p>Lake Erie is 388 km long but on average less than 100 km wide. So the <b>wind direction</b> decides.</p>
<ul><li>Heavy snow needs a fetch of about 100 km (60 miles) or more.</li><li>Watch the value Fetch while you change the wind.</li></ul>`,
    acts: [['dir:250', 'Along the lake: 250°'], ['dir:285', 'At an angle: 285°'], ['dir:330', 'Across: 330°']],
    x: 'Fetch = way over open water. Ice does not count.',
    q: { q: 'What is fetch?', a: ['The distance the wind blows over open water', 'The width of a snow band', 'The height of the cloud base', 'The time a band stays over one place'], c: 0, why: 'The air collects heat and moisture all along the fetch.' } },
  { t: 'Clouds grow downwind', s: 'Clear at one shore, snow at the other', labels: ['Cold air arrives', 'Snow on the lee shore'],
    set: { mode: 'lake', view: 'cut' },
    b: `<p>At the <b>windward shore</b> the sky is clear. The air has just reached the water. After some tens of kilometres the first small cumulus appears.</p>
<p>Along the lake the clouds grow taller. The <b>deepest cloud</b> and the heaviest snow are at the <b>lee shore</b>.</p>
<ul><li>Follow the orange area from left to right.</li><li>Inland the supply ends, and the band slowly dies.</li></ul>`,
    acts: [['view:cut', 'Section'], ['view:lake', 'Over the lake'], ['view:sat', 'From above']],
    x: 'On a satellite picture, a clear strip along the windward shore is typical.',
    q: { q: 'Where is the sky usually clear?', a: ['At the windward shore', 'At the lee shore', 'Over the hills behind the lee shore', 'Under the band'], c: 0, why: 'There the air has not collected heat and moisture yet.' } },
  { t: 'The inversion is a lid', s: 'How high can the cloud grow?', labels: ['Inversion'],
    set: { mode: 'lake', view: 'cut', inv: 7000 },
    b: `<p>Above the cold air there is often an <b>inversion</b>. Rising air stops there. The clouds spread out below it.</p>
<p>The inversion often lies between 2,000 and 10,000 ft. <b>Low lid: little snow.</b> High lid, or none at all: deep convection and heavy snow.</p>
<ul><li>The red line in the section is the inversion.</li><li>Compare the tops in the values card.</li></ul>`,
    acts: [['inv:4000', 'Lid at 4,000 ft'], ['inv:7000', 'Lid at 7,000 ft'], ['inv:17000', 'Almost no lid']],
    x: 'A big temperature difference alone is not enough. Check the inversion as well.',
    q: { q: 'Water and air differ by 20 °C, but an inversion lies at 3,000 ft. What do you expect?', a: ['Shallow cloud and light snow at most', 'Record snowfall', 'Thundersnow', 'Freezing rain'], c: 0, why: 'Convection cannot grow through the inversion.' } },
  { t: 'Wind shear tears it apart', s: 'The same direction at all heights', labels: ['Wind at 700 hPa', 'Snow band'],
    set: { mode: 'lake', view: 'sat', shear: 10 },
    b: `<p>A band needs wind from <b>nearly the same direction</b> at all heights. Then all the clouds stay in one line.</p>
<p>If the wind turns with height, the clouds drift apart. Compare the surface wind with the wind at 700 hPa (red).</p>
<ul><li>Turn below 30°: strong, well-organised bands.</li><li>30° to 60°: weak bands.</li><li>Above 60°: flurries only.</li></ul>`,
    acts: [['shear:10', 'Turns by 10°'], ['shear:45', 'Turns by 45°'], ['shear:70', 'Turns by 70°']],
    x: 'Directional shear up to 700 hPa: below 30° strong, above 60° only flurries.',
    q: { q: 'Which wind is best for a strong band?', a: ['The same direction from the surface to 700 hPa', 'A turn of 90° with height', 'Calm at all heights', 'East wind below, west wind above'], c: 0, why: 'Little directional shear keeps the band together.' } },
  { t: 'Hills add more snow', s: 'Forced to rise behind the shore', labels: ['Tug Hill', 'Lake Ontario'],
    set: { mode: 'lake', view: 'tug', dir: 265, tot: true },
    b: `<p>Behind Lake Ontario the land rises to the <b>Tug Hill Plateau</b>, about 600 m high. The moist air must climb.</p>
<p>This <b>orographic lifting</b> adds to the snowfall. The hills are among the snowiest places in the eastern United States.</p>
<ul><li>The colours show new snow after 12 hours.</li><li>South of Lake Erie, the hills behind Hamburg do the same.</li></ul>`,
    acts: [['view:tug', 'Tug Hill'], ['view:sat', 'From above'], ['tot:1', 'Snow colours'], ['tot:0', 'Without colours']],
    x: 'Lake effect plus orographic lifting: the maximum is often on the first hills, not at the shore.',
    q: { q: 'Why does more snow fall on hills behind the lee shore?', a: ['The air is lifted once more', 'Hills are warmer than the lake', 'The hills stop the wind completely', 'The snow melts more slowly there'], c: 0, why: 'Lifting cools the air and more water condenses.' } },
  { t: 'Ice switches it off', s: 'From November to February', labels: ['Lake Erie', 'Lake Ontario'],
    set: { mode: 'lake', view: 'lake', tw: 1, t8: -18, ice: 0.98 },
    b: `<p>Ice closes the lake like a cover. Heat and moisture stay below. <b>A frozen lake makes almost no lake-effect snow.</b></p>
<p>Lake Erie is shallow and often freezes. Lake Ontario is deep and stays mostly open, so its snow season lasts longer.</p>
<ul><li>Water cannot be warmer than 0 °C under ice.</li><li>Partial ice shortens the fetch.</li></ul>`,
    acts: [['ice:0', 'Open water'], ['ice:50', 'Half covered'], ['ice:98', 'Frozen']],
    x: 'The main season is late autumn and early winter: water still warm, air already cold.',
    q: { q: 'Why is lake-effect snow strongest in early winter?', a: ['The lake is still warm and free of ice', 'The days are longest', 'The inversion is always lowest', 'The lake is frozen'], c: 0, why: 'Later the water cools and freezes.' } },

  { g: 'The shape of the snow' },
  { t: 'One single band', s: 'Wind along the lake', labels: ['Snow band', 'Lake Erie', 'Buffalo'],
    set: { mode: 'lake', view: 'lake' },
    b: `<p>The wind lies <b>within 30° of the long axis</b> of the lake. Both shores are colder than the water, so air flows in from both sides and meets in the middle.</p>
<p>The result is <b>one intense band</b>, only some 10 to 20 miles wide, but more than 100 miles long.</p>
<ul><li>The snowfall can reach several inches per hour.</li><li>Outside the band the sun may shine.</li></ul>`,
    acts: [['view:lake', 'Over the lake'], ['view:shore', 'At Buffalo'], ['view:sat', 'From above']],
    x: 'Single band: narrow, long, very intense. It is the most dangerous form for an airport.',
    q: { q: 'When does a single intense band form?', a: ['When the wind blows along the long axis of the lake', 'When the wind blows across the lake', 'When the lake is frozen', 'When the wind turns by 90° with height'], c: 0, why: 'Then the fetch is long and the air converges over the middle.' } },
  { t: 'Many parallel bands', s: 'Wind across the lake', labels: ['Cloud streets', 'Lake Erie'],
    set: { mode: 'lake', view: 'sat', cse: 'rolls' },
    b: `<p>Now a north-westerly wind crosses the lake on the <b>short side</b>. The clouds line up in <b>streets</b>, parallel to the wind.</p>
<p>Each street is weak. Together they bring <b>light to moderate snow over a wide area</b>.</p>
<ul><li>Visibility changes every few minutes as the streets pass.</li><li>The totals are much smaller than under a single band.</li></ul>`,
    acts: [['case:rolls', 'Many bands'], ['case:band', 'Single band'], ['view:sat', 'From above'], ['view:lake', 'Over the lake']],
    x: 'Wind across the lake: many bands, light snow. Wind along the lake: one band, heavy snow.',
    q: { q: 'Cold wind blows across the short side of the lake. What do you see from above?', a: ['Many cloud streets in line with the wind', 'One band along the lake', 'A closed fog layer on the water only', 'A round cloud with an eye'], c: 0, why: 'The convection lines up with the wind.' } },
  { t: 'A few degrees decide', s: 'Which town gets the snow?', labels: ['Airport KBUF', 'Niagara Falls', 'Hamburg', 'Snow band'],
    set: { mode: 'lake', view: 'shore', dir: 245 },
    b: `<p>The band points where the wind points. Turn the wind by <b>5 to 10°</b> and the band moves by tens of kilometres.</p>
<p>A <b>backing</b> wind (more southerly) moves it north. A <b>veering</b> wind (more westerly) moves it south.</p>
<ul><li>Try three directions and watch the airport.</li></ul>`,
    acts: [['dir:236', '236°: Niagara Falls'], ['dir:245', '245°: the airport'], ['dir:254', '254°: Hamburg']],
    x: 'Look at the wind forecast at 850 hPa: when does it turn, and to which side?',
    q: { q: 'The band lies on the airport. The wind veers. Where does the band go?', a: ['South', 'North', 'It stays', 'Back over the lake to the west'], c: 0, why: 'Veering wind blows more from the west or north-west and pushes the band south.' } },
  { t: 'Sharp edges', s: 'Sun here, two feet of snow there', labels: ['Airport KBUF', 'Hamburg', 'Snow band'],
    set: { mode: 'lake', view: 'shore', dir: 250, tot: true },
    b: `<p>In November 2014, <b>65 inches</b> fell in south Cheektowaga, close to the airport. About <b>seven miles north</b> there were only <b>2 inches</b>.</p>
<p>So a report from one airport is not valid for the next one. And a single report does not tell you where the edge is.</p>
<ul><li>Use satellite and radar together with the METAR.</li></ul>`,
    acts: [['tot:1', 'Snow colours'], ['tot:0', 'Clouds and snow'], ['dir:250', 'Wind 250°'], ['dir:245', 'Wind 245°']],
    x: 'Extreme differences over a few miles are normal.',
    q: { q: 'The METAR 10 miles north of the band says 10 SM and few clouds. What does it tell you about the airport under the band?', a: ['Very little, the edge of the band is sharp', 'The airport is clear too', 'The band has gone', 'The visibility there is about 5 SM'], c: 0, why: 'A few miles separate sunshine and near-zero visibility.' } },

  { g: 'At the airport' },
  { t: 'The white wall', s: 'The band moves in', labels: ['Snow band'],
    set: { mode: 'field', view: 'ground', t: 1.9 },
    b: `<p>You stand at Buffalo airport and look <b>north-west</b>. The sun shines, but a white wall is coming closer.</p>
<p>Within minutes the visibility drops from more than 10 miles to a <b>quarter of a mile</b>. The wind becomes gusty.</p>
<ul><li>Press play or drag the slider.</li></ul>`,
    acts: [['h:1.9', 'Before the band'], ['h:2.6', 'At the edge'], ['h:4', 'Inside'], ['view:field', 'Over the airport'], ['view:map', 'Map']],
    x: 'Conditions can change within minutes. Fuel for one approach is not enough planning.',
    q: { q: 'How fast can the visibility drop when a band arrives?', a: ['Within minutes', 'Only over half a day', 'It never drops below 5 km', 'Only at night'], c: 0, why: 'The edge is sharp and it moves with the wind.' } },
  { t: 'Inside the band', s: 'Whiteout, gusts, new snow', labels: [],
    set: { mode: 'field', view: 'field', t: 5 },
    b: `<p>Snow falls at about 10 cm per hour. Everything beyond a few hundred metres disappears. Wind also lifts fresh snow: <b>blowing snow</b>.</p>
<p>Snowfall of 4 inches per hour covers the runway faster than the ploughs can clear it.</p>
<ul><li>Follow the violet curve: new snow at the airport.</li></ul>`,
    acts: [['h:3', '3 hours'], ['h:5', '5 hours'], ['h:8', '8 hours'], ['view:ground', 'From the ground']],
    x: 'The visibility in snow tells you its intensity: light, moderate and heavy depend on it.',
    q: { q: 'Snow falls at 8 cm per hour. How much lies on the runway after 45 minutes without clearing?', a: ['6 cm', '8 cm', '1 cm', '12 cm'], c: 0, why: '8 × 0.75 = 6 cm.' } },
  { t: 'Read the METAR', s: 'Before, in and after the band', labels: ['Snow band', 'Airport KBUF'],
    set: { mode: 'field', view: 'map', t: 4 },
    b: `<p>Before the band: <code>10SM FEW035</code>. In the band: <code>M1/4SM +TSSN BLSN VV002</code>.</p>
<ul><li><b>M1/4SM</b>: less than a quarter of a statute mile.</li><li><b>+TSSN</b>: thunderstorm with heavy snow. <b>SHSN</b>: snow showers.</li><li><b>BLSN</b>: blowing snow. <b>VV002</b>: sky hidden, vertical visibility 200 ft.</li></ul>
<ul><li>All reports are in the Airport tab.</li></ul>`,
    acts: [['h:1', '1 hour'], ['h:4', '4 hours'], ['h:9', '9 hours'], ['h:12', '12 hours'], ['tab:field', 'All reports']],
    x: 'SHSN = snow showers, SG = snow grains, PL = ice pellets, BLSN = blowing snow, DRSN = low drifting snow.',
    q: { q: 'What does VV002 mean?', a: ['Vertical visibility 200 ft, sky obscured', 'Variable wind of 2 kt', 'Visibility 2 km', 'Cloud tops at 200 ft'], c: 0, why: 'The sky cannot be seen, so the vertical visibility is reported.' } },
  { t: 'Thundersnow', s: 'Lightning in a snow cloud', labels: [],
    set: { mode: 'field', view: 'field', t: 6 },
    b: `<p>With a very large temperature difference the updraughts become strong enough for <b>lightning</b>. Snow and thunder come together.</p>
<p>It is most likely early in the season, over warm water. For you it is a <b>thunderstorm</b> like any other.</p>
<ul><li>Turbulence, icing and lightning strikes are possible.</li><li>Refuelling and ramp work may stop.</li></ul>`,
    acts: [['h:6', 'Thundersnow'], ['view:field', 'Over the airport'], ['view:ground', 'From the ground'], ['view:map', 'Map']],
    x: 'TSSN in a METAR = thunderstorm with snow. The clouds are cumulonimbus, even if the tops are low.',
    q: { q: 'What does +TSSN tell you?', a: ['There is a cumulonimbus with heavy snow and lightning', 'It is snow grains without wind', 'The snow has stopped', 'It is only drifting snow'], c: 0, why: 'Thunder needs a cumulonimbus.' } },
  { t: 'The band leaves', s: 'Sun, but a white runway', labels: ['Snow band'],
    set: { mode: 'field', view: 'field', t: 9 },
    b: `<p>The wind veers, and the band moves south. Within an hour the sky is clear. <b>The runway is not.</b></p>
<p>More than half a metre of snow must go first. The ploughs drive side by side.</p>
<ul><li>Ask for the runway condition, not only for the weather.</li><li>Snow banks beside the runway and hidden signs remain a risk.</li></ul>`,
    acts: [['h:8.6', 'Last snow'], ['h:9', 'Clear sky'], ['h:9.4', 'Ploughs'], ['h:10.5', 'Cleared'], ['view:ground', 'From the ground']],
    x: 'Good weather in the METAR does not mean a usable runway. Check SNOWTAM and runway condition codes.',
    q: { q: 'The METAR shows 10 SM and few clouds, one hour after a strong band. What do you still check?', a: ['The runway condition', 'Only the QNH', 'The water temperature', 'Nothing'], c: 0, why: 'Clearing takes time, and patches of snow and ice remain.' } },

  { g: 'Your flight' },
  { t: 'Find the band first', s: 'Before you leave cruise', labels: ['Snow band', 'Airport KBUF', 'Rochester KROC', 'Toronto CYYZ'],
    set: { mode: 'flight', view: 'map', rt: 'hold', p: 4, pause: true },
    b: `<p>You come from the north-west in an A321neo. Three questions before the approach:</p>
<ul><li><b>Where</b> is the band now? Satellite, radar, METAR.</li><li><b>Which way</b> will it move? Wind forecast at 850 hPa.</li><li><b>Which airport</b> lies beside it, not under it?</li></ul>
<ul><li>Tops are often low. The aircraft radar shows dry snow only weakly.</li></ul>`,
    acts: [['view:map', 'Map'], ['view:cockpit', 'Pilot’s view'], ['view:chase', 'Behind the aircraft']],
    x: 'Dry snow reflects radar waves poorly. A weak echo can still mean near-zero visibility.',
    q: { q: 'Why can a snow band look harmless on the aircraft radar?', a: ['Dry snow reflects only weakly', 'Radar does not work in cold air', 'Snow falls too slowly', 'The band is below the runway'], c: 0, why: 'Ice reflects much less than liquid water of the same amount.' } },
  { t: 'Land now?', s: 'Into the white wall on final', labels: ['Snow band', 'A321neo'],
    set: { mode: 'flight', view: 'cockpit', rt: 'go', p: 48 },
    b: `<p>The approach begins in sunshine. At about 13 km the aircraft enters the band. Lights and runway disappear, ice forms, gusts shake the aircraft.</p>
<p>At minimums you see nothing: <b>go-around</b>.</p>
<ul><li>Watch the visibility and the icing in the values card.</li></ul>`,
    acts: [['p:48', 'Before the band'], ['p:58', 'On final'], ['p:70', 'Go-around'], ['view:cockpit', 'Pilot’s view'], ['view:chase', 'Behind the aircraft']],
    x: 'Severe icing, low visibility and a contaminated runway come together below a band.',
    q: { q: 'Runway 23 lies under the band, visibility less than 1/4 SM. You are in sunshine on final. What is the best decision?', a: ['Do not start the approach, hold or divert', 'Continue, the sun is shining', 'Fly lower to stay below the snow', 'Land on a taxiway'], c: 0, why: 'The weather at the runway counts, not the weather at your aircraft.' } },
  { t: 'Wait in the clear', s: 'The band moves on', labels: ['Snow band', 'A321neo', 'Airport KBUF'],
    set: { mode: 'flight', view: 'map', rt: 'hold', p: 26 },
    b: `<p>The forecast says the wind will veer. The band will move south soon. You <b>hold north of it</b>, in clear air.</p>
<p>That works only with <b>enough fuel</b> and a forecast you trust. Set a time or fuel limit at which you leave.</p>
<ul><li>Follow the band on the map while you wait.</li><li>Then ask: is the runway cleared?</li></ul>`,
    acts: [['p:26', 'Holding'], ['p:72', 'Approach'], ['p:92', 'Short final'], ['view:map', 'Map'], ['view:cockpit', 'Pilot’s view']],
    x: 'Never hold inside the band: icing and turbulence for a long time.',
    q: { q: 'Where do you hold when a band covers the airport?', a: ['Beside the band in clear air', 'In the band, above the airport', 'Below the band at 1,000 ft', 'Over the lake inside the cloud'], c: 0, why: 'Clear air means no icing, and you can see the band move.' } },
  { t: 'The downwind trap', s: 'Choose the right alternate', labels: ['Rochester KROC', 'Toronto CYYZ', 'Snow band'],
    set: { mode: 'flight', view: 'map', rt: 'roc', p: 40 },
    b: `<p><b>Rochester</b> is the nearest big airport. But it lies <b>downwind</b>: when the wind veers, the end of the band reaches it.</p>
<p><b>Toronto</b> lies beside the band. There the air comes over land, and the sky stays clear.</p>
<ul><li>Compare the two diversions.</li></ul>`,
    acts: [['rt:roc', 'To Rochester'], ['rt:yyz', 'To Toronto'], ['view:map', 'Map'], ['view:chase', 'Behind the aircraft']],
    x: 'A good alternate lies beside the band and not in its extension.',
    q: { q: 'Which alternate is safest when a single band covers your destination?', a: ['One beside the band, where the air comes over land', 'The nearest one, always', 'One exactly downwind', 'One on the same lee shore under the band'], c: 0, why: 'The wind carries the snow downwind, not sideways.' } },
  { t: 'Your turn', s: 'Mix, look, decide', labels: [],
    set: { mode: 'lake', view: 'lake' },
    b: `<p>Five questions for every cold wind across a lake:</p>
<ul><li>Is the water 13 °C warmer than the air at 850 hPa?</li><li>How long is the fetch? Is there ice?</li><li>How high is the inversion?</li><li>Does the wind keep its direction with height?</li><li>Where does the band point, and which way will it move?</li></ul>
<ul><li>The Practice tab always finds a new question for you.</li></ul>`,
    acts: [['tab:lake', 'Mix the weather'], ['tab:practice', 'Start practising'], ['view:sat', 'From above']],
    x: 'Temperature difference, fetch, inversion, shear, ice. These five answer most questions.',
    q: { q: 'Which combination gives the most snow?', a: ['Open warm lake, very cold air, wind along the lake, no inversion', 'Frozen lake, very cold air, wind along the lake', 'Warm lake, warm air, strong shear', 'Open lake, cold air, inversion at 2,000 ft'], c: 0, why: 'All five ingredients fit.' } },
];
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'lake-effect-snow', open: openLesson, act, isActive }); }
const EK = ['tw', 't8', 'dir', 'shear', 'inv', 'ice'], ein = (k, v) => k === 'inv' ? v * LE.FT : k === 'ice' ? v / 100 : +v;
function openLesson(k) {
  const s = LESSONS.filter(l => l.t)[k].set; Object.assign(S, DEF); for (const n in DEF) if (s[n] !== undefined) S[n] = s[n]; S.e = Object.assign({}, LE.CASES[S.cse].e); let frei = false; for (const n of EK) if (s[n] !== undefined) { S.e[n] = n === 'inv' ? s[n] * LE.FT : s[n]; frei = true; } if (frei) S.cse = '';
  if (s.t !== undefined) S.t = s.t; S.p = s.p || 0; S.play = s.mode !== 'lake' && !s.pause; setMode(s.mode, s.view);
}
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { if (!viewsOf().some(x => x[0] === v)) return; go(v); }
  else if (EK.includes(k)) { S.e = Object.assign({}, S.e, { [k]: ein(k, v) }); if (k === 'ice' && +v >= 90) S.e.tw = Math.min(S.e.tw, 1); if (k === 'ice' && +v < 40 && S.e.tw < 5) S.e.tw = 5; S.cse = ''; }
  else if (k === 'case') { S.cse = v; S.e = Object.assign({}, LE.CASES[v].e); } else if (k === 'h') { S.t = +v; S.play = true; go(S.view, true); }
  else if (k === 'p') { S.p = +v; S.play = true; go(S.view, true); } else if (k === 'rt') { S.rt = v; S.p = v === 'go' ? 30 : 20; S.play = true; if (S.mode !== 'flight') setMode('flight', 'map'); else go(S.view, true); }
  else if (k === 'tot' || k === 'flow') { S[k] = v === '1'; if (k === 'tot' && S.tot && isCut()) go('sat'); if (k === 'flow' && S.view === 'shore') go('sat'); } syncUi();
}
function isActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'view') return S.view === v; if (EK.includes(k)) return S.mode === 'lake' && Math.abs(S.e[k] - ein(k, v)) < (k === 'inv' ? 20 : k === 'ice' ? 0.02 : 0.5); if (k === 'case') return S.cse === v;
  if (k === 'h') return S.mode === 'field' && Math.abs(S.t - v) < 0.12; if (k === 'p') return S.mode === 'flight' && Math.abs(S.p - v) < 2; if (k === 'rt') return S.mode === 'flight' && S.rt === v; if (k === 'tot' || k === 'flow') return S[k] === (v === '1'); return false;
}
