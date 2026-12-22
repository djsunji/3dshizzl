// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Uhrzeit, Wind, Anzeigen, Flug und Ansicht ein.
// Inhalt nach den EASA-Lernzielen 050 (örtliche Winde, Reibungsschicht, Turbulenz). Zahlen aus dem Modell: <span data-v="…">.
const LESSONS = [
  { g: 'The coast' },
  { t: 'Land and sea', s: 'Why local winds exist',
    set: { h: 13, view: 'over', heat: true, cloud: true, flow: false }, labels: ['Land', 'Sea'],
    b: `<p>A clear summer day with little general wind. At <b><span data-v="clock"></span></b> the land has <b><span data-v="tl"></span></b>, the sea <b><span data-v="ts"></span></b>. Over 24 hours the land changes by 13 °C, the sea by less than 1 °C.</p>
<ul><li>Water needs about <b>four times</b> as much heat as dry ground for the same rise in temperature.</li><li>Sunlight reaches deep into the water, and waves mix it. On land only a thin layer is heated.</li><li>Unequal heating makes unequal pressure, and that makes <b>local winds</b>.</li></ul>`,
    acts: [['h:5.5', '05:30'], ['h:9', '09:00'], ['h:13', '13:00'], ['h:16', '16:00'], ['h:23', '23:00']],
    x: 'Local winds need clear skies and a weak general wind: typically a summer high. Cloud or a strong gradient wind hides them.',
    q: { q: 'Why does the sea keep nearly the same temperature by day and night?', a: ['High heat capacity, and mixing to a greater depth', 'It reflects all sunlight', 'Salt stops heating', 'The tide brings cold water'], c: 0, why: 'Water stores much heat per degree, and waves and light spread it over a deep layer.' } },
  { t: 'How the circulation starts', s: 'It begins aloft',
    set: { h: 12.5, view: 'coast', iso: true, wall: true, flow: false }, labels: ['High', 'Low'],
    b: `<p>A cut through the coast, sea on the left. The yellow lines are <b>pressure surfaces</b>. Warm air over land expands and pushes the upper surfaces up.</p>
<ul><li>Aloft, the pressure over land is now <b>higher</b> than over the sea at the same height: air flows <b>out to sea</b>.</li><li>There is less air above the land, so the pressure at the ground <b>falls</b>.</li><li>At the surface air flows from high (sea) to low (land): the <b>sea breeze</b>.</li></ul>`,
    acts: [['flow:0', 'Pressure only'], ['flow:1', 'Add the wind'], ['h:12.5', 'Day'], ['h:3', 'Night']],
    x: 'Surface low over the warm side, high aloft over the warm side. The upper flow goes the other way.',
    q: { q: 'During a sea breeze, where is the pressure higher at 3,000 ft?', a: ['Over the land', 'Over the sea', 'Equal', 'At the coastline only'], c: 0, why: 'The warm column over land is thicker, so pressure falls more slowly with height there.' } },
  { t: 'The sea breeze', s: 'Cool air moves inland',
    set: { h: 14.5, view: 'coast', wall: true }, labels: ['Sea breeze', 'Return'],
    b: `<p><b><span data-v="clock"></span></b>. The blue layer is cool sea air. It is about <b><span data-v="depth"></span></b> deep and has reached <b><span data-v="reach"></span></b> inland. Above it a weaker <b>return flow</b> goes back to sea.</p>
<ul><li>Typical speed: <b>10 to 15 kt</b>. It starts a few hours after sunrise and dies around sunset.</li><li>Typical depth: about <b>1,000 to 3,000 ft</b>.</li><li>Reach: often 10 to 20 NM, on good days 50 NM.</li></ul>`,
    acts: [['h:10.5', '10:30'], ['h:12.5', '12:30'], ['h:14.5', '14:30'], ['h:17', '17:00'], ['run', 'Run the day']],
    x: 'Sea breeze: by day, from sea to land, strongest in the afternoon. Many exam questions simply give 1,000 ft as the depth.',
    q: { q: 'Compared with the sea breeze itself, the return flow is …', a: ['weaker and deeper', 'stronger and thinner', 'equal in speed', 'missing at night and by day'], c: 0, why: 'The same amount of air goes back through a thicker layer, so it moves more slowly.' } },
  { t: 'The sea breeze front', s: 'A small cold front',
    set: { h: 13.5, view: 'front', wall: false }, labels: ['Sea breeze front'],
    b: `<p>The edge of the sea air is the <b>sea breeze front</b> (blue line). It is <b><span data-v="reach"></span></b> inland and lifts the warm air in front of it.</p>
<ul><li>A <b>line of cumulus</b> marks it. In moist, unstable air showers or thunderstorms can form here.</li><li>Behind the front: cooler, more humid, smoother, mostly no cumulus.</li><li>As it passes: <b>wind shift</b>, cooler, dew point up, sometimes haze or low cloud from the sea.</li></ul>`,
    acts: [['h:11.5', '11:30'], ['h:13.5', '13:30'], ['h:15.5', '15:30'], ['view:front', 'Along the front'], ['view:over', 'Overview']],
    x: 'A line of cumulus parallel to the coast, with clear sky on the sea side: the sea breeze front.',
    q: { q: 'Which side of the sea breeze front has the smoother air?', a: ['The sea side', 'The land side', 'Both the same', 'Only the air above the cumulus'], c: 0, why: 'Cool sea air near the ground is stable, so thermals are weak. On the land side they are strong.' } },
  { t: 'Flying through the front', s: 'Wind shift, lift and bumps',
    set: { h: 14, ride: 'front', alt: 1500, view: 'side', at: 26 }, labels: ['Cessna'],
    b: `<p>A Cessna 172 flies inland at 1,500 ft from the sea air through the front. Load factor now: <b><span data-v="n"></span></b>, turbulence: <b><span data-v="sev"></span></b>.</p>
<ul><li>In the sea air it is calm.</li><li>At the front: a short strong updraught and a sudden change of wind.</li><li>Beyond it: thermals over the warm land.</li></ul>`,
    acts: [['again', 'Fly again'], ['alt:1500', '1,500 ft'], ['alt:4000', '4,000 ft'], ['view:side', 'Side'], ['view:chase', 'Behind']],
    x: 'On approach near a coast, compare the wind at 1,000 ft with the surface wind. A sea breeze can give opposite directions: windshear.',
    q: { q: 'At 2,500 ft the wind is 270°, on the runway 100°/12 kt, 14:00 near an east coast. What explains it?', a: ['A shallow sea breeze below the general wind', 'A faulty wind sensor', 'A katabatic wind', 'The jet stream'], c: 0, why: 'The sea breeze is shallow. Above it the general wind or the return flow blows.' } },
  { t: 'The runway changes', s: 'Planning for the afternoon',
    set: { h: 12, view: 'field', run: true, rate: 0.25 }, labels: ['Windsock'],
    b: `<p>The airfield lies 5 NM inland, runway 09/27, sea to the east. Now <b><span data-v="clock"></span></b>, wind <b><span data-v="wind"></span></b>: runway <b><span data-v="rwy"></span></b>. Watch the windsock while the front arrives.</p>
<ul><li>In the morning a light westerly: <b>runway 27</b>.</li><li>After the front: easterly, <b>runway 09</b>. A tailwind for anyone still landing on 27.</li><li>The chart on the left shows the whole day. Tap it to set the time.</li></ul>`,
    acts: [['h:10', '10:00'], ['h:15', '15:00'], ['h:21', '21:00'], ['run', 'Run from 11:00']],
    x: 'Plan fuel and runway length for both directions: the change often comes within minutes.',
    q: { q: 'Sea to the south, runway 18/36. Which runway do you expect at 15:00 on a clear summer day?', a: ['Runway 18', 'Runway 36', 'Either, there is no wind', 'Runway 36 with a tailwind'], c: 0, why: 'The sea breeze comes from the south, so you land towards the south: runway 18.' } },
  { t: 'The breeze veers', s: 'Coriolis during the afternoon',
    set: { h: 17.5, view: 'over' }, labels: ['Sea breeze', 'Airfield'],
    b: `<p>When it arrives, soon after 13:00, the breeze blows almost straight in from the east. Now, at <b><span data-v="clock"></span></b>, the airfield reports <b><span data-v="wind"></span></b>.</p>
<ul><li>The longer the air moves, the more the <b>Coriolis force</b> turns it: to the <b>right</b> in the northern hemisphere.</li><li>The breeze <b>veers</b> until it blows partly <b>along</b> the coast, with the low pressure (warm land) on its left.</li><li>In the southern hemisphere it backs.</li></ul>`,
    acts: [['h:14', '14:00'], ['h:15.5', '15:30'], ['h:17.5', '17:30'], ['run', 'Run the day']],
    x: 'Buys Ballot also works here: back to the wind in the northern hemisphere, low pressure on the left.',
    q: { q: 'Northern hemisphere, sea to the west. The sea breeze starts from 270°. Late in the afternoon it is more likely …', a: ['310°', '230°', '090°', '180°'], c: 0, why: 'It veers: 270° turns clockwise towards 310°.' } },
  { t: 'The land breeze', s: 'The circulation reverses at night',
    set: { h: 3, view: 'coast', wall: true }, labels: ['Land breeze'],
    b: `<p><b><span data-v="clock"></span></b>. The land has cooled to <b><span data-v="tl"></span></b>, the sea still has <b><span data-v="ts"></span></b>. Now the air over the sea rises and cool land air flows out.</p>
<ul><li>About <b>5 kt</b>, and only some hundred feet deep: weaker and shallower than the sea breeze.</li><li>Why: a smaller temperature difference, and stable air over land.</li><li>Clouds and showers can form <b>offshore</b>, where the air rises.</li></ul>`,
    acts: [['h:3', 'Night'], ['h:14.5', 'Day'], ['iso:1', 'Pressure surfaces'], ['iso:0', 'Hide them']],
    x: 'Sea breeze by day, land breeze by night. Both are named after where they come from.',
    q: { q: 'When is the land breeze normally strongest?', a: ['In the second half of the night', 'At noon', 'At sunset', 'In the late afternoon'], c: 0, why: 'The land is coldest compared with the sea towards sunrise.' } },
  { t: 'When the breeze stays away', s: 'The general wind decides',
    set: { h: 15, view: 'over', ws: 18, wd: 270 }, labels: ['Airfield', 'Sea breeze front'],
    b: `<p>The same sunny afternoon, but with a general wind of <b><span data-v="gw"></span></b> from the land. The front is held <b><span data-v="reach2"></span></b>.</p>
<ul><li><b>Offshore</b> general wind: the breeze comes late, stays at the coast or fails. If it does come, the front is sharp.</li><li><b>Onshore</b> general wind: both add up, and there is no clear front.</li><li>Thick cloud: too little heating, no breeze.</li></ul>`,
    acts: [['wind:270,4', '270° / 4 kt'], ['wind:270,8', '270° / 8 kt'], ['wind:270,18', '270° / 18 kt'], ['wind:90,8', '090° / 8 kt']],
    x: 'Conditions for a strong sea breeze: clear sky, warm land, cold sea, weak pressure gradient.',
    q: { q: 'Which day gives the strongest sea breeze?', a: ['Clear early summer day, cold sea, weak gradient', 'Overcast summer day', 'Clear winter night', 'Clear day with a strong offshore wind'], c: 0, why: 'In early summer the sun is high and the sea is still cold: the largest difference.' } },
  { g: 'Slopes and valleys' },
  { t: 'Anabatic wind', s: 'Up the sunny slope',
    set: { h: 11, view: 'valley' }, labels: ['Anabatic'],
    b: `<p><b><span data-v="clock"></span></b>. The sun heats the slopes. The air touching them becomes warmer than the air at the same height over the valley, and rises <b>along the slope</b>: orange streaks.</p>
<ul><li>Starts soon after the sun reaches the slope, first on <b>east-facing</b> slopes.</li><li>Speed: a few knots, best on steep, dry, sunny slopes.</li><li>Over the ridges it feeds <b>cumulus</b>. In the middle of the valley the air sinks.</li></ul>`,
    acts: [['h:7', '07:00'], ['h:9.5', '09:30'], ['h:11', '11:00'], ['h:13', '13:00']],
    x: 'Anabatic = up, by heating, by day. Exam books usually give about 5 kt, weaker than the katabatic wind with about 10 kt: gravity works against it.',
    q: { q: 'Where do the first anabatic winds of the day start?', a: ['On slopes facing east', 'On slopes facing west', 'On the valley floor', 'On slopes facing north'], c: 0, why: 'The morning sun shines on the east-facing slopes first.' } },
  { t: 'Valley wind', s: 'The whole valley breathes in',
    set: { h: 15, view: 'valley' }, labels: ['Valley wind'],
    b: `<p>By <b><span data-v="clock"></span></b> the whole valley is warmer than the plain. Air flows <b>up the valley</b> with about <b><span data-v="val"></span></b>.</p>
<ul><li>It starts later than the slope wind and is strongest in the <b>afternoon</b>, then lasts into the evening.</li><li>Typical 10 to 15 kt, in some Alpine valleys above 25 kt.</li><li>Near the coast it joins the sea breeze.</li></ul>`,
    acts: [['h:10.5', '10:30'], ['h:13', '13:00'], ['h:15', '15:00'], ['h:19.5', '19:30'], ['view:valley', 'Valley']],
    x: 'The name says where the wind comes from: valley wind = from the valley, blowing up. More on flying in it: see the Mountain Flying model.',
    q: { q: 'You land at an airfield deep in a valley at 16:00 on a sunny day. The wind most likely blows …', a: ['up the valley', 'down the valley', 'across the valley', 'from the summits'], c: 0, why: 'In the afternoon the valley wind blows from the plain up into the mountains.' } },
  { t: 'Katabatic and mountain wind', s: 'Cold air drains at night',
    set: { h: 23.5, view: 'valley' }, labels: ['Mountain wind', 'Katabatic'],
    b: `<p><b><span data-v="clock"></span></b>. The slopes lose heat. The air on them cools, becomes denser and flows down: <b>katabatic wind</b>. Together the flows form the <b>mountain wind</b>, about <b><span data-v="val"></span></b> down the valley.</p>
<ul><li>Starts on the slopes at sunset, in the valley a few hours later.</li><li>Shallow and smooth. It lasts until after sunrise.</li><li>Over glaciers and ice sheets it blows even by day and can reach gale force.</li></ul>`,
    acts: [['h:18.5', '18:30'], ['h:20.5', '20:30'], ['h:23.5', '23:30'], ['h:15', 'Compare: day']],
    x: 'Mountain wind = from the mountains, down the valley, at night. Katabatic = down, by cooling.',
    q: { q: 'Katabatic flow is caused by …', a: ['the higher density of cooled air on a slope', 'low pressure in the valley by day', 'Coriolis force', 'warm air rising'], c: 0, why: 'Cooled air is denser than the air at the same height away from the slope, so it sinks along it.' } },
  { t: 'Cold pool and valley fog', s: 'The morning after',
    set: { h: 5.8, view: 'valley' }, labels: ['Cold pool'],
    b: `<p>Sunrise, <b><span data-v="clock"></span></b>. All night cold air has run into the valley. It lies there as a <b>cold pool</b> with an <b>inversion</b> on top. Where it cooled to its dew point, there is <b>fog</b>.</p>
<ul><li>The valley floor is colder than the slopes a few hundred feet higher.</li><li>The fog lifts when the sun breaks the inversion, here about 09:00.</li><li>A field on a slope can be clear while the valley is closed.</li></ul>`,
    acts: [['h:3', '03:00'], ['h:5.8', '05:50'], ['h:8.5', '08:30'], ['h:10', '10:00'], ['run', 'Run the morning']],
    x: 'Clear night + light wind + moist air + valley = radiation fog. Expect it first at the lowest places.',
    q: { q: 'Which airfield will most likely have fog at sunrise after a clear, calm night?', a: ['The one on the valley floor by a river', 'The one on a hilltop', 'The one on a slope', 'All the same'], c: 0, why: 'Cold air collects at the lowest point, and the river adds moisture.' } },
  { t: 'Venturi in the narrows', s: 'Same air, smaller gap',
    set: { h: 15, view: 'narrow' }, labels: ['The narrows'],
    b: `<p>Here the valley floor shrinks to a third of its width. The same amount of air has to pass, so it speeds up: from <b><span data-v="val"></span></b> to about <b><span data-v="nar"></span></b>.</p>
<ul><li><b>Speed up, static pressure down</b> (Bernoulli).</li><li>The lower pressure makes an altimeter <b>over-read</b>: you are lower than it shows.</li><li>Expect gusts and shear at the exit, where the jet spreads out.</li></ul>`,
    acts: [['h:12', '12:00'], ['h:15', '15:00'], ['h:2', '02:00'], ['view:narrow', 'Narrows'], ['view:valley', 'Whole valley']],
    x: 'Strong channelled winds on a larger scale: Mistral, Bora, Tramontana. See the models for each of them.',
    q: { q: 'Wind through a mountain gap. What changes in the gap?', a: ['Speed increases, static pressure decreases', 'Speed and static pressure increase', 'Speed decreases, static pressure increases', 'Only the temperature'], c: 0, why: 'Continuity gives the higher speed, Bernoulli the lower static pressure.' } },
  { g: 'Thermals' },
  { t: 'Where thermals are born', s: 'Dark, dry and warm ground',
    set: { h: 12, view: 'plain', ws: 11, wd: 270, therm: true }, labels: ['Town', 'Dry field', 'Lake'],
    b: `<p>Today an offshore wind keeps the sea air away. At <b><span data-v="clock"></span></b> warm air rises over the best <b>sources</b> (orange rings), at up to <b><span data-v="thw"></span></b>.</p>
<ul><li>Good: towns, ripe corn, dry ploughed fields, sunny slopes.</li><li>Poor: lakes, wet meadows, dense forest by day.</li><li>What goes up must come down: around each thermal the air <b>sinks</b>, more slowly but over a larger area.</li></ul>`,
    acts: [['h:9', '09:00'], ['h:12', '12:00'], ['h:15', '15:00'], ['h:19', '19:00']],
    x: 'Convection needs an unstable lower layer: a warm surface under cooler air. Cold air moving over warm ground does the same.',
    q: { q: 'Which surface gives the weakest thermals on a sunny day?', a: ['A lake', 'A town', 'A ploughed field', 'A sunny dry slope'], c: 0, why: 'Water heats up very slowly, so the air over it stays cool and sinks.' } },
  { t: 'Rough below, smooth above', s: 'Choose your altitude',
    set: { h: 14, ws: 18, wd: 270, ride: 'cross', alt: 2000, view: 'side', at: 20 }, labels: ['Cessna'],
    b: `<p>The Cessna crosses the plain at <b><span data-v="ft"></span></b>. Cumulus tops the thermals: base about <b><span data-v="base"></span></b>. Turbulence: <b><span data-v="sev"></span></b>, load factor <b><span data-v="n"></span></b>.</p>
<ul><li><b>Convective turbulence</b> reaches from the ground to the top of the cumulus.</li><li>Compare 2,000 ft with 6,500 ft: above the clouds it is smooth.</li><li>Or fly early: before about 10:00 there are no thermals.</li></ul>`,
    acts: [['alt:2000', '2,000 ft'], ['alt:6500', '6,500 ft'], ['hr:7.5', '2,000 ft at 07:30'], ['view:side', 'Side'], ['view:chase', 'Behind']],
    x: 'No cloud at all does not mean no thermals: in dry air they rise without cumulus (blue thermals).',
    q: { q: 'Bumpy flight at 2,500 ft under small cumulus, base 4,000 ft, tops 5,500 ft. Where do you find smooth air?', a: ['Above 5,500 ft', 'At 1,000 ft', 'Just below the base', 'Between the clouds at 4,500 ft'], c: 0, why: 'Convection ends at the cloud tops, usually at an inversion.' } },
  { t: 'Cloud base from the spread', s: 'Two numbers from the METAR',
    set: { h: 14, view: 'plain', ws: 11, wd: 270 }, labels: ['Cloud base'],
    b: `<p>Temperature <b><span data-v="tl"></span></b>, dew point <b>16 °C</b>. Rising air cools by 3 °C, its dew point by 0.5 °C per 1,000 ft. They meet after <b>400 ft for each °C</b> of spread: about <b><span data-v="base"></span></b>.</p>
<ul><li>During the day the spread grows, so the <b>base rises</b>.</li><li>In the evening the thermals stop and the cumulus dissolves.</li><li>If the air is unstable to great heights, cumulus grows into showers and thunderstorms.</li></ul>`,
    acts: [['h:11.5', '11:30'], ['h:14', '14:00'], ['h:16', '16:00'], ['h:19.5', '19:30']],
    x: 'Quick rule: spread × 400 ft (or 125 m). It only works for clouds formed by heating from below.',
    q: { q: 'METAR 24/14. Estimate the base of fair-weather cumulus.', a: ['4,000 ft', '1,000 ft', '2,400 ft', '10,000 ft'], c: 0, why: 'Spread 10 °C × 400 ft = 4,000 ft above the ground.' } },
  { g: 'The wind near the ground' },
  { t: 'Friction by day', s: 'Stronger and veered in the afternoon',
    set: { h: 14.5, view: 'prof', prof: true, ws: 20, wd: 270 }, labels: ['Surface', '2,000 ft'],
    b: `<p>General wind today: <b><span data-v="gw"></span></b> at 2,000 ft. Orange arrows show the wind now. At the ground it is <b><span data-v="sfc"></span></b>.</p>
<ul><li><b>Friction</b> slows the air. The Coriolis force gets smaller, and the wind turns towards <b>low pressure</b>: it backs near the ground (northern hemisphere).</li><li>By day thermals mix the layer, so the surface gets some of the strong wind from above.</li><li>Average over land: about 50 % of the speed and 30° backed. Over the sea: 70 % and 10°.</li></ul>`,
    acts: [['h:3', 'Night'], ['h:8.5', '08:30'], ['h:14.5', '14:30'], ['view:prof', 'Profile']],
    x: 'Going up through the friction layer (northern hemisphere) the wind veers and gets stronger. Going down it backs and gets weaker.',
    q: { q: 'Wind at 2,000 ft over flat land: 300°/30 kt, northern hemisphere. Best guess for the surface?', a: ['270° / 15 kt', '330° / 15 kt', '270° / 30 kt', '300° / 40 kt'], c: 0, why: 'About half the speed and 30° backed.' } },
  { t: 'The night-time jet', s: 'Light at the ground, strong above',
    set: { h: 3.5, view: 'prof', prof: true, ws: 20, wd: 270 }, labels: ['Low-level jet', 'Surface'],
    b: `<p><b><span data-v="clock"></span></b>. The ground has cooled and an <b>inversion</b> (dashed ring) lies over it. Below it the wind is only <b><span data-v="sfc"></span></b>. Just above it: <b><span data-v="llj"></span></b>, more than the general wind.</p>
<ul><li>The inversion cuts off the friction. The air above speeds up: the <b>nocturnal low-level jet</b>, often near 1,000 ft.</li><li>Usually 20 to 50 kt, strongest before sunrise.</li><li>In the morning, mixing brings it down: the surface wind suddenly freshens.</li></ul>`,
    acts: [['h:21.5', '21:30'], ['h:3.5', '03:30'], ['h:9', '09:00'], ['h:14.5', 'Day']],
    x: 'A calm windsock at dawn does not mean calm air at 1,000 ft. Look at the low-level wind forecast.',
    q: { q: 'After a clear night the surface wind is calm. At about 10:00 it suddenly becomes 15 kt. Why?', a: ['Mixing breaks the inversion and brings the wind down', 'A cold front has passed', 'The sea breeze has ended', 'The pressure has risen'], c: 0, why: 'When heating removes the inversion, the momentum from above reaches the ground.' } },
  { t: 'Take-off into the jet', s: 'Windshear at the inversion',
    set: { h: 5.3, ride: 'jet', wd: 270, ws: 28, view: 'side', at: 14 }, labels: ['Cessna'],
    b: `<p>Take-off on runway <b>09</b> at dawn, only a light wind at the ground. Above, the wind blows from behind. Airspeed now <b><span data-v="ias"></span></b>, wind along the track <b><span data-v="hw"></span></b>, height <b><span data-v="agl"></span></b>.</p>
<ul><li>As you climb the <b>tailwind grows quickly</b>. Airspeed drops, and with it the climb.</li><li>Runway 27 would turn the same shear into a gain.</li><li>Lower the nose, add power, and hold off the turn until the speed is back.</li></ul>`,
    acts: [['again', 'Take off again'], ['wind:270,28', 'Tailwind above'], ['wind:90,28', 'Headwind above'], ['view:side', 'Side'], ['view:chase', 'Behind']],
    x: 'Headwind decreasing or tailwind increasing: airspeed and lift fall, you go below the path. The opposite shear lifts you above it.',
    q: { q: 'You climb from a calm surface into a 25 kt headwind. The indicated airspeed at first …', a: ['increases', 'decreases', 'stays the same', 'drops to zero'], c: 0, why: 'The aircraft keeps its ground speed for a moment, so the airspeed rises.' } },
  { g: 'Turbulence' },
  { t: 'Behind the hangars', s: 'Mechanical turbulence',
    set: { h: 11.5, view: 'field', wd: 10, ws: 24, cloud: true }, labels: ['Hangars', 'Wake'],
    b: `<p>Wind from the north, <b><span data-v="wind"></span></b>. It hits a row of hangars, 60 ft high and 290 m from the runway. Behind them the flow breaks up into <b>eddies</b> (red).</p>
<ul><li><b>Mechanical turbulence</b> grows with wind speed, with the roughness of the ground and with unstable air.</li><li>A common planning rule: keep buildings at least <b>35 times their height</b> from the runway. Here that would be 650 m.</li><li>Trees, dunes and ridges do the same, only larger.</li></ul>`,
    acts: [['wind:10,8', '8 kt'], ['wind:10,24', '24 kt'], ['wind:180,24', 'From the south'], ['view:field', 'Airfield']],
    x: 'Small eddies near the ground: mechanical. Rising columns: convective. In the lee of mountains: waves and rotors, see the Foehn model.',
    q: { q: 'What increases mechanical turbulence?', a: ['Stronger wind and rougher ground', 'Weaker wind and smoother ground', 'Higher altitude', 'A calm, clear night'], c: 0, why: 'It comes from wind shear and obstacles at the surface.' } },
  { t: 'Approach through the wake', s: 'Where it hits you',
    set: { h: 15, ride: 'app', wd: 10, ws: 24, view: 'chase', at: 22 }, labels: ['Cessna'],
    b: `<p>Landing on runway 09 with a crosswind from the left. Just before touchdown you enter the wake of the hangars. Height <b><span data-v="agl"></span></b>, speed <b><span data-v="ias"></span></b>, turbulence <b><span data-v="sev"></span></b>.</p>
<ul><li>The crosswind drops, comes back and drops again: the aircraft yaws, rolls and floats or sinks.</li><li>Add <b>half the gust</b> to the approach speed, if the handbook does not say otherwise.</li><li>Not stable? <b>Go around</b> early.</li></ul>`,
    acts: [['again', 'Fly again'], ['wind:10,24', 'North wind'], ['wind:180,24', 'South wind'], ['view:chase', 'Behind'], ['view:side', 'Side']],
    x: 'Approach charts and the AIP often warn of building-induced turbulence with the wind directions concerned.',
    q: { q: 'METAR wind 18018G30KT, reference speed 65 kt. With «half the gust factor», what approach speed?', a: ['71 kt', '65 kt', '80 kt', '95 kt'], c: 0, why: 'Gust factor 30 − 18 = 12 kt. Half of it is 6 kt: 65 + 6 = 71 kt.' } },
  { t: 'Gust, squall, and the METAR', s: 'Three words, three meanings',
    set: { h: 14.5, view: 'field', wd: 250, ws: 26 }, labels: ['Windsock'],
    b: `<p>Wind at the field: <b><span data-v="metar"></span></b>. The windsock swings, because thermals bring fast air down in bursts.</p>
<ul><li><b>Gust</b>: a rise for a few seconds. In the METAR after <b>G</b>, when it exceeds the 10-minute mean by <b>10 kt</b> or more.</li><li><b>Squall</b>: a sudden rise that lasts <b>at least one minute</b>, usually from a thunderstorm. Code <b>SQ</b>.</li><li><b>Lull</b>: the drop between gusts. This is what makes you sink on short final.</li></ul>`,
    acts: [['h:4', '04:00'], ['h:10', '10:00'], ['h:14.5', '14:30'], ['wind:250,26', '26 kt'], ['wind:250,10', '10 kt']],
    x: 'WMO definition of a squall: at least 16 kt more than before, reaching 22 kt or more, for at least one minute.',
    q: { q: 'Mean wind 14 kt, maximum 21 kt. How is it given in a METAR?', a: ['14KT, without a gust group', '14G21KT', '21KT', 'SQ 21KT'], c: 0, why: 'The difference is 7 kt. The gust group needs 10 kt or more.' } },
  { t: 'Light, moderate, severe', s: 'How to report it',
    set: { h: 14, ride: 'demo', sev: 2, view: 'chase', at: 4, wd: 270, ws: 18 }, labels: ['Cessna'],
    b: `<p>Turbulence now: <b><span data-v="sev"></span></b>, load factor <b><span data-v="n"></span></b>. The levels follow the <b>change</b> of the load factor at the centre of gravity.</p>
<ul><li><b>Light</b>: less than 0.5 g. Slight changes of attitude or altitude.</li><li><b>Moderate</b>: 0.5 to 1.0 g. You stay in control, walking is difficult, loose objects move.</li><li><b>Severe</b>: more than 1.0 g. Large, abrupt changes, for short times <b>out of control</b>.</li></ul>`,
    acts: [['sev:1', 'Light'], ['sev:2', 'Moderate'], ['sev:3.5', 'Severe'], ['view:chase', 'Behind'], ['view:side', 'Side']],
    x: 'Moderate and severe turbulence call for a special air-report (AIREP SPECIAL). The same gust shakes a light aircraft more than a heavy one.',
    q: { q: 'The accelerometer varies between 0.3 g and 1.7 g. Which intensity?', a: ['Moderate', 'Light', 'Severe', 'Extreme'], c: 0, why: 'The change from 1 g is 0.7 g: between 0.5 and 1.0 g, so moderate.' } },
  { t: 'Flying in turbulence', s: 'Slow down, keep the attitude',
    set: { h: 14, ws: 18, wd: 270, ride: 'cross', alt: 2000, ias: 125, view: 'chase', at: 20 }, labels: ['Cessna'],
    b: `<p>The same air at two speeds. At <b><span data-v="ias"></span></b> the largest load change on this route is <b><span data-v="max"></span></b>.</p>
<ul><li>The load from a sharp gust grows <b>in proportion to the airspeed</b>.</li><li>At or below <b>V<sub>A</sub></b> (C172S: 105 kt at maximum mass, less when lighter) the wing stalls before the limit load is reached.</li><li>Hold the <b>attitude</b>, not the altitude. Trim, small inputs, belts tight, autopilot as the handbook says.</li></ul>`,
    acts: [['ias:125', '125 kt'], ['ias:105', '105 kt (VA)'], ['ias:85', '85 kt'], ['view:chase', 'Behind'], ['view:side', 'Side']],
    x: 'Too slow is dangerous as well: gusts can stall the aircraft. In airliners use the turbulence penetration speed.',
    q: { q: 'You enter severe turbulence in cruise. First action?', a: ['Reduce to the recommended turbulence speed and hold the attitude', 'Chase the altitude with elevator', 'Accelerate to get through faster', 'Extend the flaps'], c: 0, why: 'Less speed means less load. Chasing altitude adds manoeuvre loads. Flaps lower the limit load factor.' } },
  { t: 'The whole day', s: 'When would you fly?',
    set: { h: 5, view: 'over', run: true, rate: 0.7 }, labels: ['Airfield', 'Sea breeze front', 'Valley'],
    b: `<p>Now everything together: <b><span data-v="clock"></span></b>, runway <b><span data-v="rwy"></span></b>, wind <b><span data-v="wind"></span></b>.</p>
<ul><li><b>Early</b>: smooth, but fog in the valley and perhaps a low-level jet.</li><li><b>Late morning</b>: slope winds, first cumulus, bumps.</li><li><b>Afternoon</b>: sea breeze and valley wind at their peak, most turbulence.</li><li><b>Evening</b>: calms down quickly. Often the nicest time to fly.</li></ul>`,
    acts: [['run', 'Run the day'], ['h:7', '07:00'], ['h:11', '11:00'], ['h:15', '15:00'], ['h:20', '20:00'], ['h:1', '01:00']],
    x: 'Day: sea breeze, valley wind, anabatic, thermals. Night: land breeze, mountain wind, katabatic, inversion, low-level jet.',
    q: { q: 'Which set belongs to a clear summer night?', a: ['Land breeze, mountain wind, inversion', 'Sea breeze, valley wind, thermals', 'Sea breeze, mountain wind, cumulus', 'Land breeze, anabatic wind, thermals'], c: 0, why: 'All three come from cooling of the land.' } },
];
const lessonItems = LESSONS.filter(l => l.t);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'lokalwinde', open: setupLesson, act, isActive: lesActive, after: lesAfter }); }
const nmKm = km => Math.round(km / KMH) + ' NM';
const windTxt = (wd, ws) => ws < 1.5 ? 'nearly calm' : r3(wd) + '° / ' + kt(ws);
function lesVal(k) {
  const a = S.ac, C = cellNow(), f = () => fieldWind(S.h, S.wd, S.ws);
  switch (k) {
    case 'clock': return clock(S.h);
    case 'tl': return Math.round(tLand(S.h)) + ' °C';
    case 'ts': return Math.round(tSea(S.h)) + ' °C';
    case 'depth': return C.on === 'sea' ? f100(C.Z / 3) + ' ft' : '0 ft (no sea breeze now)';
    case 'reach': return C.on === 'sea' && C.D > 0 ? nmKm(C.D) : 'not yet';
    case 'reach2': return C.on !== 'sea' ? 'out at sea' : C.D > 0.8 ? nmKm(C.D) + ' inland' : 'at the coast or offshore';
    case 'wind': { const w = f(); return windTxt(w.wd, w.ws); }
    case 'metar': { const w = f(), m = Math.round(w.ws), g = w.gust; return r3(w.wd) + String(m).padStart(2, '0') + (g - m >= 10 ? 'G' + g : '') + 'KT'; }
    case 'rwy': return runwayFor(f());
    case 'gw': return r3(S.wd) + '° / ' + S.ws + ' kt';
    case 'sfc': { const w = genWind(33, S.h, S.wd, S.ws); return windTxt(w.wd, w.ws); }
    case 'llj': { const w = genWind(1100, S.h, S.wd, S.ws); return windTxt(w.wd, w.ws); }
    case 'val': return kt(Math.abs(valleyU(S.h)));
    case 'nar': return kt(Math.abs(valleyU(S.h)) * narrows(NARROW.w0 + 0.12, 1.05));
    case 'thw': return f10(thermW(S.h)) + ' ft/min';
    case 'base': return f100(cloudBase(S.h)) + ' ft';
    case 'n': return a.n.toFixed(1) + ' g';
    case 'sev': return RD ? (a.grd ? 'on the ground' : sevOf(sevAt(RD, a.i))[1].toLowerCase()) : '–';
    case 'ft': return f10(a.ft) + ' ft';
    case 'agl': return a.grd ? 'on the runway' : f10(Math.max(0, a.ft - FIELD_FT)) + ' ft';
    case 'ias': return kt(a.ias);
    case 'hw': return Math.abs(a.gu) < 1 ? 'nil' : kt(Math.abs(a.gu)) + (a.gu > 0 ? ' headwind' : ' tailwind');
    case 'max': return RD ? RD.max.toFixed(2) + ' g' : '–';
  }
  return '';
}
function lesAfter() { $$('#lessons [data-v]').forEach(e => { const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
const DEF = { h: 14, wd: 270, ws: 4, flow: true, wall: false, iso: false, heat: false, cloud: true, therm: false, prof: false, ride: '', alt: 2000, ias: 105, sev: 1, rate: 0.5, run: false };
function setupLesson(k) {
  if (k < 0) return;
  const s = lessonItems[k].set || {}; quizOff(); Object.assign(S, DEF);
  for (const n of Object.keys(DEF)) if (s[n] !== undefined) S[n] = s[n];
  S.from = s.at || 0; startRide(S.from); FLOW.reset(); go(s.view || 'over'); syncUi();
}
function startRide(t) { flight(); S.t = clamp(t || 0, 0, Math.max(0, rdEnd() - 1)); S.hold = 0; S.play = true; if (RD) Object.assign(S.ac, acAt(S.t)); }
// Knöpfe: «h:Stunde», «run» (Uhr läuft), «wind:d,s», «alt/ias/sev:Wert», «hr:Stunde» (Flug zu dieser Zeit), «flow/iso/wall:0|1», «view:…», «again»
function act(c) {
  if (c === 'again') { startRide(S.from || 0); go(S.view); syncUi(); return; }
  if (c === 'run') { const l = LES && LES.current >= 0 ? lessonItems[LES.current] : null; S.h = l && l.t === 'The runway changes' ? 11 : l && l.t === 'Cold pool and valley fog' ? 4.5 : l && l.t === 'The whole day' ? 5 : 8.5; S.rate = l && l.t === 'The runway changes' ? 0.25 : 0.6; S.run = true; S.play = true; syncUi(); return; }
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v;
  if (k === 'view') { go(v); syncUi(); return; }
  if (k === 'h') { S.h = n; S.run = false; FLOW.reset(); }
  else if (k === 'hr') { S.h = n; S.alt = 2000; startRide(S.from); go(S.view); }
  else if (k === 'wind') { [S.wd, S.ws] = v.split(',').map(Number); if (S.ride) startRide(S.from); FLOW.reset(); }
  else if (k === 'alt') { S.alt = n; if (S.ride === 'cross') S.h = 14; startRide(S.from); go(S.view); }
  else if (k === 'ias' || k === 'sev') { const u = S.t; S[k] = n; startRide(k === 'sev' ? u : S.from); go(S.view); }
  else S[k] = n === 1;
  syncUi();
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v;
  if (c === 'run') return S.run && !S.ride; if (k === 'h') return !S.run && Math.abs(S.h - n) < 0.02; if (k === 'hr') return S.h === n;
  if (k === 'alt') return S.alt === n && (S.ride !== 'cross' || S.h === 14); if (k === 'wind') { const [d, s] = v.split(',').map(Number); return S.ws === s && S.wd === d; }
  if (k === 'view') return S.view === v; if (k === 'flow' || k === 'iso' || k === 'wall') return S[k] === (n === 1); return S[k] === n;
}
