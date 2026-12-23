// Lektionen (Englisch, EASA-Begriffe): Watch · Try it · Exam tip · Question. set stellt Lage, Zeit und Ansicht ein.
const LESSONS = [
  { g: 'The wall' },
  { t: 'A wall of dust', s: 'What a haboob is', labels: ['Gust front', 'Dust wall', 'Thunderstorm'],
    set: { mode: 'st', view: 'ahead', t: 1700, play: true },
    b: `<p>You stand in front of a <b>haboob</b>: a wall of dust that a thunderstorm pushes ahead of itself. The storm itself is still far behind it.</p>
<ul><li>Typical height: about <b>5,000 ft</b>, up to about 8,000 ft.</li><li>Width: up to 60 NM.</li><li>It moves with 20 to 40 kt, with gusts up to 60 kt.</li><li>The visibility can drop from 10 km to below <b>200 m</b> within a minute or two.</li></ul>`,
    acts: [['view:ahead', 'In front of the wall'], ['view:side', 'Wall and storm'], ['view:over', 'From above'], ['sev:big', 'Extreme haboob']],
    x: 'A haboob is a dust storm caused by the <b>cold outflow of a thunderstorm</b>. The word comes from Sudan.',
    q: { q: 'What drives a haboob?', a: ['The cold outflow of a thunderstorm', 'A sea breeze', 'A steep pressure gradient around a high', 'Radiation cooling at night'], c: 0, why: 'The downdraught of a thunderstorm spreads out over the ground and lifts the dust.' } },
  { t: 'How the storm makes it', s: 'Rain that never reaches the ground', labels: ['Downdraught', 'Outflow', 'Rain shaft'],
    set: { mode: 'st', view: 'side', t: 300, play: true },
    b: `<p>The air below the cloud is hot and very dry. Watch what the rain does to it.</p>
<ul><li>Rain falls out of the cloud and largely <b>evaporates</b>. Rain that does not reach the ground is called <b>virga</b>.</li><li>Evaporation takes heat from the air. The air becomes cold and heavy and falls: the <b>downdraught</b>.</li><li>At the ground it spreads out in all directions as a <b>cold pool</b>.</li><li>Its front edge is the <b>gust front</b>. Over loose, dry soil it lifts the dust.</li></ul>`,
    acts: [['t:300', 'Downdraught starts'], ['t:1500', '20 minutes later'], ['t:2700', '40 minutes later'], ['view:over', 'Spreading from above']],
    x: 'High cloud base and dry air below mean strong evaporation, and so <b>strong downdraughts</b>. Virga is a warning sign.',
    q: { q: 'Why does the air under the thunderstorm sink so fast?', a: ['Evaporating rain cools it and makes it heavier', 'The sun heats it from above', 'The tropopause pushes it down', 'The dust makes it lighter'], c: 0, why: 'Evaporation takes heat from the air. Cold air is denser and falls.' } },
  { t: 'Inside the wall', s: 'Nose, head and cold air', labels: ['Nose', 'Head', 'Cold air', 'Warm air is lifted'],
    set: { mode: 'st', view: 'cut', t: 2500, play: true },
    b: `<p>Here the wall is cut open. Cold air behaves like water that flows under oil.</p>
<ul><li><b>Cold air</b> pushes along the ground from behind (blue).</li><li>The <b>nose</b> is the front edge. Friction holds back the lowest layer, so the nose hangs slightly over the ground.</li><li>The <b>head</b> behind it is the highest part. The air rolls back over it, which makes the bulges.</li><li><b>Warm air is lifted</b> over the head (red). New thunderstorms can form there.</li></ul>`,
    acts: [['sev:weak', 'Weak outflow'], ['sev:typ', 'Typical'], ['sev:big', 'Extreme'], ['view:ahead', 'From the front']],
    x: 'The most dangerous <b>wind shear and turbulence</b> are at the gust front and in the head, not deep inside the cold air.',
    q: { q: 'Where do you expect the strongest wind shear?', a: ['At the gust front and in the head', 'In the middle of the cold air', 'Above 20,000 ft', 'In the clear air 50 NM ahead'], c: 0, why: 'At the front edge warm, calm air meets the fast cold air. Wind direction and speed change within seconds.' } },
  { t: 'Faster than you think', s: 'Speed and warning time', labels: ['Gust front', 'Airfield'],
    set: { mode: 'st', view: 'over', t: 1200, play: true },
    b: `<p>The front spreads around the storm like a ring on water. The airfield lies 19 NM away from the storm.</p>
<ul><li>With 28 kt the wall covers <b>7 NM in 15 minutes</b>.</li><li>It can run <b>far ahead</b> of the storm and go on after the storm has died.</li><li>At the airfield the sky above may still be blue when the wall arrives.</li></ul>
<p>Compare how long the wall takes for the same distance.</p>`,
    acts: [['sev:weak', 'Weak, 18 kt'], ['sev:typ', 'Typical, 28 kt'], ['sev:big', 'Extreme, 40 kt'], ['t:4500', 'The storm is dying']],
    x: 'Distance in NM divided by speed in knots gives the time in hours. 14 NM at 28 kt is <b>30 minutes</b>.',
    q: { q: 'A dust wall is 10 NM from the aerodrome and moves towards it with 30 kt. When does it arrive?', a: ['In about 20 minutes', 'In about 5 minutes', 'In about 45 minutes', 'In about 2 hours'], c: 0, why: '10 NM divided by 30 kt is one third of an hour, so 20 minutes.' } },
  { t: 'Where and when', s: 'The dust regions of the world', labels: ['Sudan and Sahel', 'Arizona', 'Iraq and the Gulf', 'North-west India', 'West Africa', 'Gobi'],
    set: { mode: 'wo', view: 'globe', reg: 'sudan' },
    b: `<p>You need two things: dry, loose ground and strong wind. A haboob also needs thunderstorms, so it comes in the season of the first storms.</p>
<ul><li><b>Sudan and Sahel</b>: May to October, along the ITCZ.</li><li><b>Arizona</b>: June to September.</li><li><b>North-west India</b>: April to June, called Andhi.</li><li><b>Iraq and the Gulf</b>: the Shamal in summer, a wide dust storm without a wall.</li></ul>
<p>Time of day for haboobs: <b>late afternoon and evening</b>, when thunderstorms are strongest.</p>`,
    acts: [['reg:sudan', 'Sudan'], ['reg:arizona', 'Arizona'], ['reg:gulf', 'Gulf'], ['reg:india', 'India'], ['reg:harm', 'West Africa'], ['reg:gobi', 'Gobi']],
    x: 'Haboob: <b>Sudan</b>, summer, afternoon and evening. Shamal: Gulf, summer. Harmattan: West Africa, winter.',
    q: { q: 'When are haboobs most likely in Sudan?', a: ['In the rainy season, in the afternoon and evening', 'In winter, in the early morning', 'In winter, around noon', 'All year, at night'], c: 0, why: 'They need thunderstorms. These form when the ITCZ lies to the north, mostly late in the day.' } },
  { g: 'Dust and sand' },
  { t: 'When does sand move?', s: 'Wind, grain size and soil', labels: ['Wind', 'Saltation'],
    set: { mode: 'gr', view: 'wide', wind: 10, soil: 'dry', play: true },
    b: `<p>This is the ground from very close, the grains are drawn much too large. Raise the wind step by step.</p>
<ul><li>Below about <b>12 kt</b> nothing moves.</li><li>Grains of about 0.1 mm move first. Larger ones are heavier, smaller ones stick together.</li><li>Over loose, dry sand 12 to 15 kt are enough. In many deserts it takes 20 kt.</li><li>A crust or moisture holds the soil. After <b>rain</b> there is little dust.</li></ul>`,
    acts: [['wind:10', 'Wind 10 kt'], ['wind:14', 'Wind 14 kt'], ['wind:28', 'Wind 28 kt'], ['soil:crust', 'Crusted soil'], ['soil:wet', 'Wet soil'], ['soil:dry', 'Dry soil']],
    x: 'Dust storms need <b>strong wind, dry loose soil and unstable air</b>. Unstable air carries the dust up.',
    q: { q: 'Which conditions favour a dust storm?', a: ['Strong wind, dry soil and unstable air', 'Light wind and a strong inversion', 'Strong wind over wet ground', 'High humidity and stable air'], c: 0, why: 'Wind lifts the dust, dry soil releases it and unstable air mixes it upwards.' } },
  { t: 'Rolling, hopping, floating', s: 'Creep, saltation, suspension', labels: ['Creep', 'Saltation', 'Suspension'],
    set: { mode: 'gr', view: 'near', wind: 30, soil: 'dry', play: true },
    b: `<p>Grains move in three ways, depending on their size.</p>
<ul><li><b>Creep</b>: grains above 0.5 mm roll along the ground.</li><li><b>Saltation</b>: sand from 0.07 to 0.5 mm hops, mostly below 1 m.</li><li><b>Suspension</b>: dust below 0.07 mm floats in the air.</li></ul>
<p>The wind hardly lifts dust directly. The <b>hopping sand</b> knocks it out of the soil when it lands.</p>`,
    acts: [['wind:14', 'Wind 14 kt'], ['wind:22', 'Wind 22 kt'], ['wind:40', 'Wind 40 kt'], ['view:wide', 'Overview']],
    x: 'Sand stays <b>near the ground</b>. Dust can reach <b>10,000 ft and more</b>.',
    q: { q: 'How does most sand travel?', a: ['In short hops close to the ground', 'Floating at 10,000 ft', 'Inside rain drops', 'Only rolling along the ground'], c: 0, why: 'Sand grains are too heavy to float. They hop along, which is called saltation.' } },
  { t: 'Why dust stays so long', s: 'How fast grains fall', labels: ['Suspension', 'Saltation'],
    set: { mode: 'gr', view: 'wide', wind: 30, um: 10, soil: 'dry', play: true },
    b: `<p>After the storm the sand is back on the ground at once. The dust is not.</p>
<ul><li>Sand of 0.25 mm falls 5,000 ft in about <b>15 minutes</b>.</li><li>Dust of 20 µm needs about <b>14 hours</b>.</li><li>Dust of 10 µm needs more than <b>2 days</b>.</li></ul>
<p>So haze can stay for days after a dust storm and drift over thousands of kilometres. Open the tab <b>Dust</b> to compare the sizes.</p>`,
    acts: [['um:10', 'Dust, 10 µm'], ['um:20', 'Dust, 20 µm'], ['um:100', 'Sand, 0.1 mm'], ['um:250', 'Sand, 0.25 mm'], ['tab:du', 'See the numbers']],
    x: 'Behind a dust storm the visibility often stays reduced by <b>haze</b> for a long time.',
    q: { q: 'Why does the visibility often stay poor for days after a dust storm?', a: ['Fine dust falls very slowly', 'Sand keeps hopping without wind', 'The dust turns into cloud', 'The dust reflects the radar'], c: 0, why: 'Particles of a few micrometres sink only a few millimetres to centimetres per second.' } },
  { t: 'Drifting or blowing', s: 'DR below 2 m, BL above', labels: ['Windsock', 'Far end of the runway'],
    set: { mode: 'ty', ty: 'drift', view: 'eye', play: true },
    b: `<p>The METAR separates two cases. The limit is <b>2 m</b>, about eye level.</p>
<ul><li><b>DRDU, DRSA</b>: low drifting dust or sand, below 2 m. You can still see far.</li><li><b>BLDU, BLSA</b>: blowing dust or sand, 2 m or higher. The visibility at eye level drops.</li><li>DU is dust, SA is sand.</li></ul>`,
    acts: [['ty:drift', 'Drifting, DRDU'], ['ty:blow', 'Blowing, BLDU'], ['view:far', 'From further away'], ['view:eye', 'Eye level']],
    x: '<b>DR</b>: below 2 m. <b>BL</b>: 2 m or more above the ground. The same codes are used for snow.',
    q: { q: 'What does DRSA in a METAR mean?', a: ['Sand that the wind moves below 2 m', 'Sand blown higher than 2 m', 'A severe sandstorm', 'Drizzle with sand'], c: 0, why: 'DR means low drifting, so below 2 m. BLSA would be blowing sand.' } },
  { t: 'Dust devils', s: 'PO: small and local', labels: ['Dust devil'],
    set: { mode: 'ty', ty: 'devil', view: 'far', play: true },
    b: `<p>A dust devil is no small haboob. It comes from the <b>ground</b>, not from a cloud.</p>
<ul><li>Strong sun heats the ground. Hot air rises and starts to spin.</li><li>Typical: clear sky, light wind, around the hottest time of the day.</li><li>A few metres wide, up to some hundred feet high, gone after a few minutes.</li><li>For a light aircraft on approach it is still dangerous.</li></ul>`,
    acts: [['ty:devil', 'Dust devil'], ['view:eye', 'Eye level'], ['view:far', 'From further away'], ['ty:syn', 'Compare: wide dust storm']],
    x: '<b>PO</b> in the METAR: dust or sand whirls, well developed. They need <b>strong heating and light wind</b>.',
    q: { q: 'What does PO in a METAR stand for?', a: ['Dust or sand whirls', 'Poor visibility', 'Precipitation over the aerodrome', 'Heavy duststorm'], c: 0, why: 'PO stands for well-developed dust or sand whirls, so dust devils.' } },
  { t: 'Dust storms without a wall', s: 'Shamal, Harmattan and cold fronts', labels: ['Top of the dust', 'Far end of the runway'],
    set: { mode: 'ty', ty: 'syn', day: 'day', view: 'eye', play: true },
    b: `<p>Most dust storms have nothing to do with a thunderstorm. A strong wind blows over a whole region.</p>
<ul><li>Cause: a <b>steep pressure gradient</b> (Shamal, Harmattan) or a <b>cold front</b>.</li><li>No wall, the visibility gets worse slowly.</li><li>It lasts for <b>days</b>. A haboob lasts for hours.</li><li>By day the hot ground mixes the dust up to 10,000 ft. At night the air near the ground calms down and it gets better.</li></ul>`,
    acts: [['day:day', 'Afternoon'], ['view:far', 'Top of the dust layer'], ['view:eye', 'Eye level'], ['day:night', 'Night'], ['ty:devil', 'Compare: dust devil']],
    x: 'Wide dust storms are strongest <b>in the afternoon</b> and weaker <b>at night</b>, when the surface wind drops.',
    q: { q: 'At what time is a dust storm of the Shamal usually strongest?', a: ['In the afternoon', 'Shortly before sunrise', 'Around midnight', 'Always the same'], c: 0, why: 'Heating mixes the strong wind down to the ground and carries the dust up.' } },
  { g: 'At the airfield' },
  { t: 'The wall arrives', s: 'What the instruments show', labels: ['Dust wall', 'Windsock'],
    set: { mode: 'ae', view: 'gnd', t: 2300, play: true },
    b: `<p>You stand beside runway 09. Watch the windsock and the values while the wall comes closer.</p>
<ul><li><b>Wind</b>: turns from 250° to 080° and rises from 8 to 32 kt, with gusts of 47 kt.</li><li><b>Visibility</b>: from 10 km to 100 m.</li><li><b>Temperature</b>: drops by about 12 °C, from 41 to 29 °C.</li><li><b>Pressure</b>: rises by 3 to 4 hPa, because cold air is heavier.</li></ul>`,
    acts: [['t:2300', '7 minutes before'], ['t:2700', 'The last minute'], ['t:3000', 'In the dust'], ['view:tower', 'From the tower']],
    x: 'Passage of a gust front: <b>wind shift, gusts, temperature down, pressure up</b>. Like a small cold front.',
    q: { q: 'What happens to temperature and pressure when a gust front passes?', a: ['Temperature falls, pressure rises', 'Both fall', 'Temperature rises, pressure falls', 'Both stay the same'], c: 0, why: 'The outflow is cold air from the storm. It is denser, so the pressure at the ground rises.' } },
  { t: 'How long it lasts', s: 'Fast in, slow out', labels: ['Dust wall', 'Far end of the runway'],
    set: { mode: 'ae', view: 'air', t: 2500, play: true },
    b: `<p>The front edge is sharp, the back edge is not. The visibility falls within a minute or two and returns slowly.</p>
<ul><li>Worst part: about 10 to 20 minutes.</li><li>Here it takes about <b>one hour</b> until the visibility is above 5 km again.</li><li>Other cases last <b>up to 3 hours</b>, sometimes longer.</li><li>Rain from the storm behind can clean the air quickly.</li></ul>
<p>Plan holding fuel with this in mind, or divert at once.</p>`,
    acts: [['t:2700', 'Just before'], ['t:3300', '10 minutes after'], ['t:4900', '35 minutes after'], ['t:6900', 'More than an hour after'], ['tab:ae', 'See the curves']],
    x: 'A haboob makes an aerodrome unusable for <b>an hour or more</b>. A wide dust storm can do so for a day.',
    q: { q: 'How does the visibility change in a typical haboob?', a: ['It falls very fast and improves slowly', 'It falls slowly and improves very fast', 'It stays above 5 km', 'It changes only above 2,000 ft'], c: 0, why: 'The dust begins with the gust front like a wall. Behind it the density decreases gradually.' } },
  { t: 'DS and SS in the METAR', s: 'Codes for dust and sand', labels: ['Far end of the runway'],
    set: { mode: 'ae', view: 'tower', t: 2880, play: false },
    b: `<p>From the tower the runway has disappeared. How does the METAR say that?</p>
<ul><li><b>DS</b>: duststorm. <b>SS</b>: sandstorm.</li><li><b>+DS</b>: heavy, visibility below 200 m and sky obscured.</li><li><b>VCDS</b>: duststorm in the vicinity, 8 to 16 km from the aerodrome.</li><li><b>VV///</b>: sky obscured, vertical visibility not known. It replaces the cloud group.</li></ul>
<p>Move the time and read how the METAR changes in the tab <b>Airfield</b>.</p>`,
    acts: [['t:2700', 'Before the wall'], ['t:2880', 'Two minutes in'], ['t:4800', 'After half an hour'], ['tab:ae', 'Read the METAR']],
    x: '<b>DS</b> duststorm, <b>SS</b> sandstorm, <b>DU</b> dust, <b>SA</b> sand, <b>HZ</b> haze, <b>FU</b> smoke, <b>VA</b> volcanic ash, <b>PO</b> whirls.',
    q: { q: 'What does +SS mean in a METAR?', a: ['Heavy sandstorm', 'Snow showers', 'Heavy snow', 'Sandstorm in the vicinity'], c: 0, why: 'SS is sandstorm, + means heavy. Snow is SN, in the vicinity is VC.' } },
  { t: 'METAR, SPECI, METAR', s: 'One afternoon in six reports', labels: ['Dust wall', 'Far end of the runway'],
    set: { mode: 'ae', view: 'gnd', t: 2820, play: false },
    b: `<p>A METAR comes every half hour. The wall does not wait for it, so the station sends a <b>SPECI</b> as soon as conditions change enough.</p>
<ul><li>1530: 25008KT 9999, a normal hot day.</li><li>1556: <b>SPECI</b>, the wind has changed to 080° with gusts of 47 kt.</li><li>1600: 0100 +DS VV///.</li><li>Later a SPECI reports the improvement, but only after it has lasted <b>10 minutes</b>.</li></ul>
<p>Read all reports in the tab <b>Airfield</b>. A tap on a report jumps to its time.</p>`,
    acts: [['t:1200', '1530, METAR'], ['t:2800', '1556, SPECI'], ['t:3000', '1600, METAR'], ['tab:ae', 'All reports']],
    x: 'SPECI for a <b>deterioration</b>: at once. SPECI for an <b>improvement</b>: after it has lasted 10 minutes.',
    q: { q: 'The visibility improves from 700 m to 2,000 m. When is a SPECI issued?', a: ['When the improvement has lasted 10 minutes', 'At once', 'After one hour', 'Never, only with the next METAR'], c: 0, why: 'A deterioration is reported at once, an improvement only when it has lasted for 10 minutes.' } },
  { t: 'SIGMET and warnings', s: 'HVY DS and aerodrome warning', labels: ['Dust wall', 'Parked A321neo'],
    set: { mode: 'ae', view: 'air', t: 1500, play: false },
    b: `<p>Before the wall arrives, two warnings reach the crew.</p>
<ul><li><b>SIGMET</b> for the flight information region: <b>HVY DS</b> or <b>HVY SS</b>. It is issued when the visibility is below 200 m and the sky is obscured.</li><li><b>Aerodrome warning</b>: for one aerodrome, for example for parked aircraft and ground staff.</li><li>A SIGMET for thunderstorms (TS) or a strong Cb in the TAF is a warning too, even without a word about dust.</li></ul>
<p>The tab <b>Airfield</b> explains the SIGMET word by word.</p>`,
    acts: [['sev:typ', 'Heavy: SIGMET'], ['sev:weak', 'Weak: no SIGMET'], ['sev:big', 'Extreme'], ['tab:ae', 'Read the SIGMET']],
    x: 'SIGMET for dust and sand: only <b>HVY DS</b> and <b>HVY SS</b>. Validity: up to 4 hours.',
    q: { q: 'Which phenomenon leads to a SIGMET?', a: ['Heavy sandstorm', 'Low drifting dust', 'A dust devil', 'Haze with 4,000 m visibility'], c: 0, why: 'HVY SS and HVY DS are on the list of SIGMET phenomena. The others are not.' } },
  { g: 'Flying' },
  { t: 'Around it, not over it', s: 'Avoid the storm and its wall', labels: ['Direct route', 'Detour', '20 NM', 'Dust wall', 'Thunderstorm'],
    set: { mode: 'st', view: 'over', t: 2400, route: true },
    b: `<p>The dust wall is only 5,000 ft high, so it is easy to fly over it. But then you reach the thunderstorm behind it.</p>
<ul><li>Stay at least <b>20 NM</b> away from a severe thunderstorm.</li><li>Do not fly under the anvil: hail and turbulence.</li><li>The weather radar shows <b>rain, hardly any dust</b>. A clear radar picture does not mean clear air.</li><li>At night you see the wall only when lightning lights it up.</li></ul>`,
    acts: [['view:over', 'Both routes'], ['view:side', 'Wall and storm'], ['view:ahead', 'In front of the wall']],
    x: 'Airborne weather radar detects <b>precipitation</b>. Dry dust gives almost no echo.',
    q: { q: 'What does the airborne weather radar show of a dry dust wall?', a: ['Almost nothing', 'A red area', 'Its exact height', 'The visibility in the dust'], c: 0, why: 'The radar needs large drops. Dust particles are far too small for a clear echo.' } },
  { t: 'Racing the wall', s: 'Approach to runway 09', labels: ['Dust wall', 'Runway 09', 'A321neo'],
    set: { mode: 'fl', view: 'chase', gap: 1000, t: 90, play: true },
    b: `<p>The A321neo is on final for runway 09. The wall comes from the other side and is 1 km from the threshold at the start.</p>
<ul><li>The crew still sees the runway and <b>wants to make it</b>.</li><li>The gust front changes a light tailwind into 35 kt headwind. The airspeed <b>jumps up</b> by about 30 kt.</li><li>Seconds later the runway is gone.</li></ul>
<p>Watch what happens, then try the other distances.</p>`,
    acts: [['gap:12000', 'Wall 12 km away'], ['gap:4000', 'Wall 4 km away'], ['gap:1000', 'Wall 1 km away'], ['view:pilot', 'From the cockpit'], ['view:side', 'From the side']],
    x: 'Flying into a gust front: <b>headwind and airspeed rise</b>, the aircraft goes above the glide path. Do not reduce thrust too much, the wind can change again.',
    q: { q: 'An aircraft on approach flies into the outflow of a storm ahead. What happens first?', a: ['Airspeed increases, the aircraft rises above the glide path', 'Airspeed decreases, the aircraft sinks', 'Nothing until touchdown', 'Only the heading changes'], c: 0, why: 'The outflow blows towards the aircraft. More headwind means more airspeed and lift at first.' } },
  { t: 'Turn away early', s: 'The decision that works', labels: ['Dust wall', 'Runway 09', 'A321neo'],
    set: { mode: 'fl', view: 'side', gap: 1000, t: 30, play: true },
    b: `<p>Same situation. This time you decide. The buttons work while the aircraft is on approach.</p>
<ul><li><b>Go-around straight ahead</b> leads into the wall and towards the thunderstorm.</li><li><b>Turn away</b> while the air is still clear, then hold or divert.</li><li>Plan the turn with ATC <b>before</b> you reach the wall.</li></ul>`,
    acts: [['dec:div', 'Turn away now'], ['dec:ga', 'Go around straight ahead'], ['t:30', 'Again from the start'], ['view:chase', 'Behind the aircraft']],
    x: 'Do not take off or land with a thunderstorm or dust wall <b>close to the aerodrome</b>. Delay, hold or divert.',
    q: { q: 'A dust wall approaches the far end of the runway while you are at 1,500 ft on final. What is the safest action?', a: ['Break off early and turn away from it', 'Continue and land faster', 'Go around straight ahead through it', 'Descend below the glide path to see the runway'], c: 0, why: 'In clear air you still have every option. Behind the front there is wind shear and no visibility.' } },
  { t: 'Khartoum 2005', s: 'Blowing sand that was a dust storm', labels: ['Runway 09', 'A321neo'],
    set: { mode: 'fl', view: 'pilot', gap: -2000, t: 110, play: true },
    b: `<p>On 11 March 2005 an A321 approached Khartoum. The visibility was first reported as blowing sand, but it fitted a forecast dust storm. The 3D view shows a similar situation, not the real flight.</p>
<ul><li>The approach was not stable. The chart and the database had different descent points.</li><li>The crew went below the minimum <b>without seeing the runway</b> and began the go-around at about 180 ft above the ground.</li><li>The lowest point was only <b>121 ft</b> above the ground.</li><li>During a third approach the visibility was reported below the minimum. They diverted to Port Sudan.</li></ul>`,
    acts: [['t:110', 'Into the dust again'], ['view:chase', 'Behind the aircraft'], ['view:side', 'From the side']],
    x: 'At the minimum without the required <b>visual reference</b>: go around. The reported visibility can be wrong or too old in a dust storm.',
    q: { q: 'You reach the minimum in blowing dust and see nothing. What do you do?', a: ['Go around at once', 'Descend another 100 ft', 'Level off and wait', 'Switch on the landing lights and continue'], c: 0, why: 'Without visual reference the approach must not continue below the minimum.' } },
  { t: 'Aircraft on the ground', s: 'Nose into the wind, covers on', labels: ['Nose', 'Fin', 'Engine cover', 'Wheel chocks', 'Open intake', 'Pitot tube, open', 'Pitot cover'],
    set: { mode: 'pk', view: 'all', nose: 'wind', cov: true, t: 'park', play: true },
    b: `<p>The wall is one minute away. The parked A321neo is ready for it.</p>
<ul><li><b>Nose into the wind</b> if possible. The fin then keeps it there. With the tail to the wind, the gusts push against the rudder and elevator.</li><li><b>Covers</b> on engines, pitot tubes and static ports.</li><li>Wheel chocks on, doors and windows closed.</li><li>Tie down light aircraft. Remove loose equipment from the apron.</li></ul>`,
    acts: [['nose:wind', 'Nose into the wind'], ['nose:tail', 'Tail to the wind'], ['cov:1', 'Covers on'], ['cov:0', 'Covers off'], ['view:eng', 'Engine'], ['view:probe', 'Pitot tubes']],
    x: 'A sandstorm is coming: <b>into the wind, tie down, fit the covers</b>.',
    q: { q: 'How do you prepare a parked aircraft for a sandstorm?', a: ['Nose into the wind, secured, covers fitted', 'Tail into the wind, doors open', 'Engines running at idle', 'Covers removed so that sand can blow through'], c: 0, why: 'This way the aircraft is stable in the wind and the openings stay clean.' } },
  { t: 'What the dust does', s: 'Engines, probes and air conditioning', labels: ['Open intake', 'Pitot tube, open', 'Engine cover', 'Pitot cover'],
    set: { mode: 'pk', view: 'eng', nose: 'wind', cov: false, t: 'park', play: true },
    b: `<p>Without covers the dust gets in everywhere. In flight it gets in too.</p>
<ul><li><b>Engines</b>: sand grinds the compressor blades. In the hot section dust can melt and stick. Thrust is lost, in the worst case the engine fails.</li><li><b>Pitot and static system</b>: blocked holes give wrong airspeed and altitude.</li><li><b>Air conditioning</b>: filters and heat exchangers clog.</li><li><b>Windshield</b>: becomes matt and scratched.</li></ul>
<p>Before the next flight: inspect and clean everything, and check the runway for sand.</p>`,
    acts: [['view:eng', 'Engine'], ['view:probe', 'Pitot tubes'], ['cov:1', 'Covers on'], ['cov:0', 'Covers off']],
    x: 'Sand and dust cause <b>erosion</b> and <b>blocked</b> pitot-static systems. Sand on the runway also reduces braking.',
    q: { q: 'Which effect of flying through dust shows up on the airspeed indicator?', a: ['A blocked pitot tube gives a wrong airspeed', 'The indicator turns red', 'The airspeed is always correct', 'Only the Mach number changes'], c: 0, why: 'The indicator needs clean pitot and static pressure. Dust can block the openings.' } },
];
const lessonItems = LESSONS.filter(l => l.t);
let LES = null, curLes = -1;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'haboob', open: setupLesson, act, isActive }); }
const DEF = { sev: 'typ', wind: 20, soil: 'dry', um: 100, ty: 'syn', day: 'day', reg: 'sudan', gap: 1000, dec: 'none', nose: 'wind', cov: true, route: false };
const lesT = s => s.t === 'park' ? pkT0() : s.t || 0;
function setupLesson(k) { curLes = k; if (k < 0) return; const s = lessonItems[k].set; for (const n in DEF) S[n] = s[n] !== undefined ? s[n] : DEF[n]; FDEC = null; if (s.mode === 'fl') newFlight(); setMode(s.mode, lesT(s), s.view, !!s.play || s.mode === 'wo'); }
function openLesson(k) { if (k < 0) LES.list(); else LES.open(k, 0); }
const valOf = (k, v) => typeof DEF[k] === 'number' ? +v : typeof DEF[k] === 'boolean' ? v === '1' : v;
function isActive(c) { const [k, v] = c.split(':'); return k === 'view' ? S.view === v : k in DEF ? S[k] === valOf(k, v) : false; }
// Knöpfe in den Lektionen und im Menü
function act(g) {
  const [k, v] = g.split(':'); if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'view') { go(v); if (LES) LES.refresh(); return; }
  // «Watch from the start» heisst: an den Anfang dieser Lektion, nicht an den Anfang der Lage
  if (k === 't') { const s = curLes >= 0 ? lessonItems[curLes].set : null; if (S.mode === 'fl') { FDEC = null; S.dec = 'none'; newFlight(); } S.t = clamp(v === '0' && s && s.mode === S.mode ? lesT(s) : +v, 0, endT()); S.play = S.mode === 'fl' || !(s && s.play === false); shadowT = 0; if (anchor()) go(S.view, true); changed(); syncUi(); if (LES) LES.refresh(); return; }
  if (!(k in DEF)) return;
  if (k === 'dec') { if (S.mode !== 'fl') return; const p = FLT.at(S.t); if (v === 'none') FDEC = null; else { if (p.mode !== 'app' || p.y < 5) S.t = 60; FDEC = { t: S.t, k: v }; } S.dec = v; newFlight(); S.play = true; changed(); syncUi(); if (LES) LES.refresh(); return; }
  const was = S.sev; S[k] = valOf(k, v);
  if (k === 'gap') { FDEC = null; S.dec = 'none'; newFlight(); S.t = S.gap === 1000 ? 90 : 60; S.play = true; }
  if (k === 'sev') { const a = HB.tPass(was), b = HB.tPass(S.sev); if (S.mode === 'fl') { FDEC = null; S.dec = 'none'; newFlight(); S.t = 0; S.play = true; } else if (S.mode === 'st' && (S.view === 'over')) { S.t = 300; S.play = true; } else S.t = S.t <= a ? HB.T0 + (S.t - HB.T0) * (b - HB.T0) / (a - HB.T0) : b + S.t - a; }
  if (k === 'ty' && S.mode === 'ty' && !VIEWS.ty.some(x => x[0] === S.view)) S.view = 'eye'; if (k === 'nose') shadowT = 0;
  restart();
}
