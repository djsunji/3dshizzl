// Lektionen: Watch · Try it · Exam tip · Question. «set» stellt Reiter, Lage und Ansicht ein (alles andere fällt auf DEF und FW.E0 zurück).
// Zahlen nach Bureau of Meteorology, WMO Cloud Atlas, NOAA, Flight Safety Australia und Royal Meteorological Society (siehe README).
const LESSONS = [
  { g: 'What it is' },
  { t: 'A fire builds its own storm', s: 'Smoke below, thunderstorm above', labels: ['Smoke column', 'Fire thunderstorm', 'Anvil'],
    set: { mode: 'day', view: 'wide', t: 17 },
    b: `<p>A large wildfire heats the air like a giant stove. The hot air rises and takes smoke, ash and water vapour with it. High up, the vapour condenses, and a <b>cloud</b> forms on top of the smoke.</p>
<p>If the air is right, this cloud becomes a complete <b>thunderstorm</b> with lightning, an anvil and violent winds.</p>
<ul><li>Brown: smoke. White: water droplets and ice.</li><li>The land is real: the Sierra Nevada in California.</li></ul>`,
    acts: [['view:wide', 'The whole storm'], ['view:near', 'Closer'], ['view:fire', 'At the fire'], ['view:sat', 'From above']],
    x: 'A fire supplies only the lifting and extra heat. Without a suitable atmosphere, even a huge fire makes only smoke.',
    q: { q: 'What starts a fire thunderstorm?', a: ['Strong heating of the air by a large fire', 'A cold front that puts out the fire', 'Rain that evaporates over a forest', 'Fog that is lifted by the wind'], c: 0, why: 'The heat makes the air rise until its vapour condenses.' } },
  { t: 'Smoke is not cloud', s: 'Look for the white top', labels: ['Smoke column', 'Condensation level'],
    set: { mode: 'day', view: 'near', t: 13.8, pause: true },
    b: `<p>Smoke consists of tiny solid and tarry particles. Cloud consists of <b>water droplets or ice</b>. Both can stand in the same column.</p>
<p>The change is easy to see. Brown, streaky smoke turns into a <b>white, bubbling cauliflower</b> with sharp edges. There the vapour condenses and releases heat, so the air rises faster.</p>
<ul><li>At 13:00 there is only smoke.</li><li>At about 13:45 the first white cap appears.</li></ul>`,
    acts: [['h:13', '13:00'], ['h:13.8', '13:48'], ['h:15.5', '15:30'], ['view:cut', 'Cut it open']],
    x: 'A white, growing top over a fire means condensation. Treat it like any other growing cumulus.',
    q: { q: 'How do you recognise that a smoke column has produced cloud?', a: ['Its top turns white and bubbly with sharp edges', 'It turns black near the ground', 'It leans with the wind', 'It smells stronger'], c: 0, why: 'Droplets reflect sunlight well and form at a clear level.' } },
  { t: 'The official names', s: 'Flammagenitus', labels: ['Fire thunderstorm'],
    set: { mode: 'day', view: 'near', t: 16.5 },
    b: `<p>The WMO Cloud Atlas calls clouds made by the heat of a fire <b>flammagenitus</b>. The word follows the normal cloud name:</p>
<ul><li><b>Cumulus flammagenitus</b>: a small fire cumulus.</li><li><b>Cumulus congestus flammagenitus</b>: a tall one.</li><li><b>Cumulonimbus flammagenitus</b>: the fire thunderstorm.</li></ul>
<p>Pilots and forecasters often say <b>pyrocumulus</b> (pyroCu) and <b>pyrocumulonimbus</b> (pyroCb). These are common names, not official ones. Volcanoes can make flammagenitus too.</p>`,
    acts: [['h:13.8', 'Cumulus'], ['h:16.5', 'Cumulonimbus'], ['view:near', 'Closer'], ['view:wide', 'The whole storm']],
    x: 'Flammagenitus: a cloud that forms from a localised natural heat source such as a wildfire or a volcano.',
    q: { q: 'What does flammagenitus tell you about a cloud?', a: ['Heat from a fire or volcano made it', 'It contains no water', 'It was made by aircraft engines', 'It is a high ice cloud'], c: 0, why: 'Clouds from engines are homogenitus.' } },
  { t: 'The Creek Fire, 2020', s: 'The day behind this model', labels: ['Burned area', 'Mammoth Pool', 'Shaver Lake', 'Fresno'],
    set: { mode: 'day', view: 'sat', t: 15 },
    b: `<p>The Creek Fire began on the evening of 4 September 2020. On the next day it grew from about 5,000 to about <b>36,000 acres</b>, and a fire thunderstorm rose over it.</p>
<p>The fire closed the only road from <b>Mammoth Pool</b>. Army helicopters, CH-47 and UH-60, flew more than 200 people out through the smoke.</p>
<ul><li>Dark: burned forest. Orange: the active front.</li><li>The storm even made two tornadoes.</li></ul>`,
    acts: [['h:10', '10:00'], ['h:14', '14:00'], ['h:18', '18:00'], ['view:near', 'Closer']],
    x: 'Fire behaviour can change within one hour. Old information about a fire is dangerous.',
    q: { q: 'Why did the people at Mammoth Pool need helicopters?', a: ['The fire had closed the only road', 'The lake was frozen', 'Snow blocked the runway', 'There was no fire near them'], c: 0, why: 'The fire ran up the valley faster than they could leave.' } },

  { g: 'How it forms' },
  { t: 'Six steps in one picture', s: 'The storm cut open', labels: ['Updraught', 'Condensation level', '0 °C', '−20 °C'],
    set: { mode: 'day', view: 'cut', t: 17 },
    b: `<p>This is a section <b>along the wind</b>, from south-west on the left to north-east on the right. Follow the six steps:</p>
<ul><li>1. The fire heats the air. It rises quickly.</li><li>2. Cooler air flows in at the ground (blue lines).</li><li>3. The column mixes with air around it and cools.</li><li>4. At the green line, the vapour condenses. This releases more heat.</li><li>5. Above −20 °C, ice forms. Ice and droplets collide and separate charge.</li><li>6. The top spreads out as an anvil.</li></ul>`,
    acts: [['flow:1', 'Show the flow'], ['flow:0', 'Hide the flow'], ['view:cut', 'Section'], ['view:wide', 'From outside']],
    x: 'Three things make a thunderstorm: instability, moisture and lifting. Here the fire does the lifting.',
    q: { q: 'Which part of a thunderstorm’s recipe does the fire supply?', a: ['The lifting', 'The tropopause', 'The wind shear', 'The freezing level'], c: 0, why: 'Instability and moisture aloft must already be there.' } },
  { t: 'Where the cloud begins', s: '400 ft for each degree', labels: ['Condensation level', 'Dry mixed layer'],
    set: { mode: 'day', view: 'cut', t: 14.6, pause: true },
    b: `<p>Rising dry air cools by about 3 °C per 1,000 ft. Its dew point falls much more slowly. Both meet at the <b>condensation level</b>.</p>
<p>Rule of thumb: <b>temperature minus dew point, times 400 ft</b> (125 m per °C). Hot, dry summer air at 36/4 °C gives 32 × 400 = 12,800 ft.</p>
<p>A fire adds much heat and only a little moisture. So its cloud base is usually <b>higher</b> than that of a normal cumulus. Here it lies above 17,000 ft.</p>`,
    acts: [['view:cut', 'Section'], ['view:near', 'From outside'], ['h:13', '13:00'], ['h:16', '16:00']],
    x: 'Height of cumulus base = spread × 400 ft. Learn this for the 050 exam.',
    q: { q: 'Temperature 30 °C, dew point 10 °C. Where do you expect the base of cumulus?', a: ['About 8,000 ft', 'About 2,000 ft', 'About 4,000 ft', 'About 20,000 ft'], c: 0, why: '30 − 10 = 20, and 20 × 400 ft = 8,000 ft.' } },
  { t: 'How much heat?', s: 'Small fire, big fire', labels: ['Smoke column'],
    set: { mode: 'mix', view: 'wide', cse: 'mid' },
    b: `<p>The power of a fire is measured in <b>gigawatts</b>. One large power station gives about 1 GW. A big forest fire can release some hundreds.</p>
<p>Rising smoke mixes with cooler air. A thin column loses its heat quickly. A <b>wide</b> column protects its core and rises higher.</p>
<ul><li>Compare the three fires in the same air.</li><li>The small one never reaches its condensation level.</li></ul>`,
    acts: [['P:10', '10 GW'], ['P:70', '70 GW'], ['P:300', '300 GW'], ['view:cut', 'Section'], ['view:wide', 'From outside']],
    x: 'Mixing with dry surrounding air is called entrainment. It weakens every convective cloud.',
    q: { q: 'Why does the smoke of a small fire stop low down?', a: ['It mixes with cooler air and loses its buoyancy', 'Its smoke is heavier', 'It has no wind', 'It burns only grass'], c: 0, why: 'A thin column is diluted quickly.' } },
  { t: 'Dry below, moist above', s: 'The inverted V', labels: ['Dry mixed layer', 'Moist air aloft'],
    set: { mode: 'mix', view: 'cut', cse: 'creek' },
    b: `<p>Look at the small diagram in the card <b>Values</b>. Near the ground, temperature (blue) and dew point (green) are far apart. Higher up they come together. The curves look like a <b>V standing on its head</b>.</p>
<p>The dry layer below lets the fire burn hard. The <b>moist air above</b> gives the cloud its water.</p>
<ul><li>With only 15 % humidity aloft, the same fire makes no cloud at all.</li></ul>`,
    acts: [['rh:15', 'Humidity 15 %'], ['rh:50', 'Humidity 50 %'], ['rh:70', 'Humidity 70 %'], ['view:cut', 'Section'], ['view:wide', 'From outside']],
    x: 'An inverted-V sounding also warns of dry microbursts: rain evaporates in the deep dry layer and cools the air.',
    q: { q: 'Which air is best for a fire thunderstorm?', a: ['Hot and dry near the ground, moister above', 'Moist and cold near the ground, dry above', 'Dry at all heights', 'Fog below a low inversion'], c: 0, why: 'Dry fuel below, water for the cloud above.' } },
  { t: 'The lid must open', s: 'Depth of the mixed layer', labels: ['Dry mixed layer', 'Smoke column'],
    set: { mode: 'mix', view: 'cut', hm: 8000 },
    b: `<p>On a hot day the sun mixes the lowest air. This <b>mixed layer</b> grows until afternoon. Above it the air is more stable and works like a lid.</p>
<p>Under a low lid the smoke spreads out flat. When the mixed layer grows to about <b>15,000 ft</b>, the smoke rises almost without resistance.</p>
<ul><li>Sand colour in the section: the mixed layer.</li></ul>`,
    acts: [['hm:8000', 'Top at 8,000 ft'], ['hm:13000', '13,000 ft'], ['hm:15000', '15,000 ft'], ['view:wide', 'From outside'], ['view:cut', 'Section']],
    x: 'In dry air that is well mixed, the temperature falls by 3 °C per 1,000 ft (DALR). This is neutral for dry air.',
    q: { q: 'Why do fires often explode in the afternoon?', a: ['The mixed layer is deepest and the smoke can rise freely', 'The air is most humid then', 'The wind always stops then', 'The inversion is strongest then'], c: 0, why: 'Heating removes the stable lid. Fuel is also driest then.' } },
  { t: 'Wind bends the column', s: 'Good for the fire, bad for the cloud', labels: ['Smoke column'],
    set: { mode: 'mix', view: 'wide', cse: 'windy' },
    b: `<p>Strong wind feeds the flames, but it also <b>tilts</b> the column. More cool air mixes in, and the top stays lower.</p>
<p>In light wind the column stands upright. Then the fire draws air in from all sides and makes its <b>own wind</b>.</p>
<ul><li>Compare the lean and the cloud tops.</li></ul>`,
    acts: [['u:5', 'Wind 5 kt'], ['u:25', 'Wind 25 kt'], ['u:60', 'Wind 60 kt'], ['view:cut', 'Section'], ['view:wide', 'From outside']],
    x: 'The lean of a smoke column shows you wind direction and wind strength. Use it as a wind indicator.',
    q: { q: 'A smoke column stands almost upright. What does this tell you?', a: ['The wind aloft is light compared with the updraught', 'The wind is very strong', 'The fire is nearly out', 'There is no updraught'], c: 0, why: 'Strong wind would carry the smoke sideways.' } },

  { g: 'A day with the fire' },
  { t: 'Morning: smoke in the valleys', s: 'Calm, but no visibility', labels: ['Valley smoke', 'Smoke column'],
    set: { mode: 'day', view: 'near', t: 8.6 },
    b: `<p>At night the ground cools and an <b>inversion</b> forms. Smoke cannot rise through it. It collects in the valleys.</p>
<p>The smoke makes this worse. It keeps the sun away from the ground, so the inversion lasts longer. The fire looks quiet, but the <b>visibility is worst</b> now.</p>
<ul><li>Watch how the valleys clear during the morning.</li></ul>`,
    acts: [['h:8.6', '08:36'], ['h:10', '10:00'], ['h:12', '12:00'], ['view:sat', 'From above']],
    x: 'Inversion: stable air, poor visibility below. This is true for fog, haze and smoke.',
    q: { q: 'Why is smoke often thickest in the early morning?', a: ['An inversion traps it near the ground', 'Fires burn hottest at sunrise', 'The mixed layer is deepest then', 'Morning rain makes smoke'], c: 0, why: 'Cool, stable air cannot rise and mix.' } },
  { t: 'Afternoon: within one hour', s: 'From smoke to thunderstorm', labels: ['Smoke column', 'Condensation level'],
    set: { mode: 'day', view: 'near', t: 12.8 },
    b: `<p>The lid breaks at about midday. The fire gets more wind and drier fuel and grows quickly. The column rises to its condensation level, and then things go <b>very fast</b>:</p>
<ul><li>13:30: tall smoke column.</li><li>13:45: first white cap.</li><li>14:15: the top passes 35,000 ft.</li></ul>
<p>In this model the step from cumulus to cumulonimbus takes about half an hour.</p>`,
    acts: [['h:12.8', 'From 12:48'], ['h:13.4', '13:24'], ['h:13.8', '13:48'], ['h:14.3', '14:18'], ['view:wide', 'The whole storm']],
    x: 'A pilot report from one hour ago may describe a completely different cloud.',
    q: { q: 'You planned your route past a smoke column at noon and take off at 14:30. What do you do?', a: ['Get new information, a storm may have formed', 'Nothing, smoke columns do not change', 'Fly closer to check it', 'Plan to climb above it'], c: 0, why: 'Such columns can become a cumulonimbus within half an hour.' } },
  { t: 'Lightning, but little rain', s: 'It can light new fires', labels: ['Fire thunderstorm', 'Rain that evaporates'],
    set: { mode: 'day', view: 'near', t: 18.6 },
    b: `<p>Smoke gives the cloud a huge number of <b>condensation nuclei</b>. The water is shared between very many tiny droplets. They collide less often, so rain forms late.</p>
<p>The little rain that falls evaporates in the dry air below. This is <b>virga</b>. But there is plenty of lightning.</p>
<ul><li>In Australia in 2009, lightning from such a storm started a fire 100 km ahead of the front.</li><li>In western Canada in 2021, over 700,000 strikes were counted in 15 hours.</li></ul>`,
    acts: [['h:17', '17:00'], ['h:18.6', '18:36'], ['view:cut', 'Section'], ['view:near', 'Closer']],
    x: 'Virga: precipitation that evaporates before it reaches the ground. Expect strong downdraughts below it.',
    q: { q: 'Why do fire thunderstorms often bring little rain?', a: ['The droplets are very small and the air below is dry', 'They contain no water', 'They are always too warm', 'They exist only at night'], c: 0, why: 'Many nuclei make many tiny droplets. What falls evaporates.' } },
  { t: 'The collapse', s: 'Cold air hits the ground', labels: ['Cold outflow', 'Rain that evaporates'],
    set: { mode: 'day', view: 'near', t: 18.95 },
    b: `<p>When the fire weakens, the column loses its support. Rain and ice fall, melt and evaporate. The air cools, becomes heavy and <b>rushes down</b>.</p>
<p>At the ground this <b>downburst</b> spreads in all directions. In the model the wind jumps from 20 to about 60 kt. It pushes the fire to <b>all sides</b> at once.</p>
<ul><li>Violet lines in the section: the sinking air.</li><li>The gusts can last 20 minutes and more.</li></ul>`,
    acts: [['h:18.95', 'Start again'], ['h:19.2', '19:12'], ['view:cut', 'Section'], ['view:near', 'From outside']],
    x: 'Downburst: first headwind, then downdraught and tailwind. Never take off or land when one is near.',
    q: { q: 'What is the greatest danger when a fire thunderstorm collapses?', a: ['Sudden strong wind from changing directions', 'Freezing fog', 'A slow rise in pressure', 'A long, steady headwind'], c: 0, why: 'The outflow hits crews and aircraft without much warning.' } },
  { t: 'Embers jump ahead', s: 'New fires downwind', labels: ['Spot fires', 'Fire front'],
    set: { mode: 'day', view: 'fire', t: 16, emb: true },
    b: `<p>The updraught lifts burning bark and twigs. The wind carries them forward, and they start <b>spot fires</b> ahead of the front.</p>
<p>In the Black Saturday fires in Australia, embers travelled more than <b>30 km</b>. A river or a road does not stop them.</p>
<ul><li>Yellow lines: the way of the embers.</li></ul>`,
    acts: [['emb:1', 'Show the embers'], ['emb:0', 'Hide the embers'], ['view:fire', 'At the fire'], ['view:near', 'Further away']],
    x: 'Embers and ash rise with the smoke. Outside the visible column you can still meet both.',
    q: { q: 'What are spot fires?', a: ['New fires lit by embers ahead of the front', 'Small camp fires', 'Fires burning under snow', 'Lights that mark a runway'], c: 0, why: 'Embers fly with the wind and land far ahead.' } },
  { t: 'The anvil travels far', s: 'Smoke at airliner heights', labels: ['Anvil', 'Fresno', 'Mammoth Lakes KMMH'],
    set: { mode: 'day', view: 'sat', t: 17.5 },
    b: `<p>Near the tropopause the cloud cannot rise further. It spreads out, and the upper wind carries it away as a <b>smoky anvil</b>.</p>
<p>Here the wind blows from the south-west (blue lines). The anvil moves to the north-east. Below it you find smoke, falling ice and turbulence.</p>
<ul><li>Very strong storms bring smoke into the <b>stratosphere</b>, where it can stay for months.</li></ul>`,
    acts: [['h:15.5', '15:30'], ['h:17', '17:00'], ['h:18.6', '18:36'], ['view:wide', 'From the side']],
    x: 'The anvil points downwind. Wind from 225° carries it towards 045°.',
    q: { q: 'The wind aloft is 270° at 40 kt. Where does the anvil drift?', a: ['To the east', 'To the west', 'To the north', 'It stays in place'], c: 0, why: 'Wind direction tells where the wind comes from.' } },
  { t: 'Night: the smoke sinks', s: 'The storm is gone, the smoke is not', labels: ['Valley smoke', 'Fire front'],
    set: { mode: 'day', view: 'near', t: 20.6 },
    b: `<p>After sunset the fire gets weaker. The cloud dissolves, the air becomes stable, and cold air flows <b>down the slopes</b>.</p>
<p>It takes the smoke along into the valleys and out to the plain. The next morning it lies over the airports there.</p>
<ul><li>From far away the front now glows orange.</li></ul>`,
    acts: [['h:19.6', '19:36'], ['h:20.6', '20:36'], ['h:21.5', '21:30'], ['view:fire', 'At the fire'], ['view:sat', 'From above']],
    x: 'Katabatic wind: cold air flows down slopes at night. It carries smoke and mist into the valleys.',
    q: { q: 'What moves smoke into the valleys at night?', a: ['Cold air that flows down the slopes', 'The heat of the fire', 'The sea breeze', 'The jet stream'], c: 0, why: 'Cooled air is heavier and sinks.' } },

  { g: 'Flying near a fire' },
  { t: 'The radar shows almost nothing', s: 'Weak green, strong storm', labels: ['Fire thunderstorm'],
    set: { mode: 'flight', view: 'cockpit', rt: 'thr', p: 22, pause: true },
    b: `<p>Look out of the window, then at the radar in the card <b>Values</b>. Outside stands a cloud up to 40,000 ft. The radar shows only a small <b>green</b> spot.</p>
<p>Weather radar sees large drops and wet hail. Here the drops are <b>tiny</b>, and ash reflects badly.</p>
<p>At the Pioneer Fire in 2016, researchers measured updraughts of almost <b>60 m/s</b>. That is about 11,000 ft/min, in a part that hardly showed on radar.</p>`,
    acts: [['p:10', 'Further away'], ['p:22', 'Closer'], ['view:cockpit', 'Pilot’s view'], ['view:map', 'Map']],
    x: 'Radar shows water, not turbulence. No echo does not mean no danger.',
    q: { q: 'Why is the radar echo of a fire thunderstorm often weak?', a: ['Its droplets are very small', 'Radar cannot work above 20,000 ft', 'Smoke absorbs all radar waves', 'It contains only dry hail'], c: 0, why: 'The echo depends very strongly on the size of the drops.' } },
  { t: 'Straight through', s: 'Why nobody should try', labels: ['Fire thunderstorm', 'A321neo'],
    set: { mode: 'flight', view: 'chase', rt: 'thr', p: 24 },
    b: `<p>In January 2020 a Boeing 737 flew into such a cloud between Melbourne and Canberra. The cabin turned <b>orange, then black</b>. There was strong turbulence, but nobody was hurt. Expect this inside:</p>
<ul><li>Extreme updraughts and downdraughts.</li><li>Smoke in the cabin air.</li><li>Ash on windscreens and in engines.</li><li>Lightning, hail and ice.</li></ul>`,
    acts: [['p:24', 'Start again'], ['p:42', 'Just before'], ['view:cockpit', 'Pilot’s view'], ['view:chase', 'Behind the aircraft']],
    x: 'If you have entered one by mistake: keep the attitude, turbulence penetration speed, continuous ignition, and get out the shortest way.',
    q: { q: 'What do you expect inside a fire thunderstorm?', a: ['Extreme turbulence, smoke, lightning and ice', 'Smooth air with light rain', 'Only a smell of smoke', 'Clear air above the base'], c: 0, why: 'It is a cumulonimbus with smoke added.' } },
  { t: 'Not over it, not behind it', s: 'Two more bad ideas', labels: ['Anvil', 'A321neo'],
    set: { mode: 'flight', view: 'map', rt: 'over', p: 15 },
    b: `<p><b>Over it:</b> the tops can grow by thousands of feet in a few minutes. There is turbulence above the top as well, and at high altitude you have little speed margin.</p>
<p><b>Behind it:</b> on the downwind side, smoke, ice and turbulence come towards you below the anvil.</p>
<ul><li>Try both ways and look at the values.</li></ul>`,
    acts: [['rt:over', 'Climb over it'], ['rt:lee', 'Pass downwind'], ['view:map', 'Map'], ['view:cockpit', 'Pilot’s view']],
    x: 'Never fly below the anvil of a cumulonimbus. Hail can fall out of it into clear air.',
    q: { q: 'Why should you not pass just above the top of a growing storm?', a: ['The top can rise faster than you can climb', 'The air there is too warm', 'Radar does not work above clouds', 'The air there is always calm'], c: 0, why: 'Updraughts are many times stronger than your climb rate.' } },
  { t: 'Pass on the upwind side', s: 'At least 20 NM away', labels: ['Anvil', 'A321neo'],
    set: { mode: 'flight', view: 'map', rt: 'up', p: 10 },
    b: `<p>This is the good solution. The wind carries smoke and anvil <b>away</b> from you. Decide early, then the detour is short.</p>
<p>Keep at least <b>20 NM</b> from the tower. Tell ATC the reason, and report what you see. The next crew will be glad.</p>
<ul><li>Compare all four ways in the tab Flight.</li></ul>`,
    acts: [['rt:up', 'Upwind'], ['rt:lee', 'Downwind'], ['view:chase', 'Behind the aircraft'], ['view:cockpit', 'Pilot’s view'], ['view:map', 'Map']],
    x: 'Avoid a severe thunderstorm by at least 20 NM, on the upwind side.',
    q: { q: 'The wind aloft blows from the south-west. On which side do you pass the storm?', a: ['On the south-west side', 'On the north-east side', 'Directly above', 'Directly below'], c: 0, why: 'South-west is upwind. The anvil lies to the north-east.' } },
  { t: 'In a light aircraft', s: '5 NM and 3,000 ft', labels: ['5 NM and 3,000 ft', 'Fire front'],
    set: { mode: 'day', view: 'wide', t: 13, ring: true, pause: true },
    b: `<p>Flight Safety Australia recommends at least <b>5 NM and 3,000 ft</b> from the edge of a fire. The pink wall shows this distance. There are good reasons:</p>
<ul><li><b>Firefighting aircraft</b> fly low, turn suddenly and come out of the smoke.</li><li><b>Birds of prey</b> hunt along the fire front.</li><li>Smoke hides hills, masts and other traffic.</li><li>Often there is a restricted area. Check the <b>NOTAMs</b>.</li></ul>`,
    acts: [['ring:1', 'Show the distance'], ['ring:0', 'Hide it'], ['view:sat', 'From above'], ['view:wide', 'From the side']],
    x: 'Never fly near a fire to take photos. Your aircraft can stop the whole firefighting operation.',
    q: { q: 'Which traffic do you expect close to a wildfire?', a: ['Low-flying water bombers and helicopters', 'Only airliners', 'Only gliders', 'None, all flights are stopped'], c: 0, why: 'They work low, often inside or beside the smoke.' } },

  { g: 'Smoke at the airport' },
  { t: 'FU in the METAR', s: 'Fresno, one day later', labels: ['A321neo'],
    set: { mode: 'field', view: 'ground', f: 8.5, pause: true },
    b: `<p><b>FU</b> comes from the French word fumée and means <b>smoke</b>. You find it where rain or fog would stand.</p>
<p>Smoke can also stand in the cloud group. In a US report, <b>FU OVC010</b> in the remarks means that a layer of smoke covers the sky at 1,000 ft. If the sky cannot be seen, <b>VV</b> gives the vertical visibility.</p>
<ul><li>Automatic stations often cannot tell smoke from mist.</li></ul>`,
    acts: [['f:8.5', '08:30'], ['f:12', '12:00'], ['f:16.5', '16:30'], ['tab:field', 'Read all reports']],
    x: 'FU smoke, HZ haze, BR mist, FG fog, DU dust, VA volcanic ash.',
    q: { q: 'What does FU mean in a METAR?', a: ['Smoke', 'Funnel cloud', 'Freezing drizzle', 'Fuel vapour'], c: 0, why: 'A funnel cloud is FC.' } },
  { t: 'You see the runway, then you don’t', s: 'Straight down and along the path', labels: ['Runway 29R'],
    set: { mode: 'field', view: 'above', f: 8.5, pause: true },
    b: `<p>From above the airport you look <b>straight down</b> through a thin layer. You can see the runway.</p>
<p>On final you look <b>along the glide path</b>. Now the way through the same smoke is many times longer, and the runway is gone.</p>
<ul><li>Change between the two views.</li><li>Compare the two contrast values. Below about 5 % you see nothing.</li></ul>`,
    acts: [['view:above', 'Above the airport'], ['view:final', 'On final, 2 NM'], ['f:8.5', '08:30'], ['f:16.5', '16:30']],
    x: 'Slant visibility on final is often much worse than the view from overhead. This is true for fog, too.',
    q: { q: 'You saw the runway from overhead. Why can it disappear on final?', a: ['The line of sight through the smoke is much longer', 'The smoke moves with the aircraft', 'The runway lights switch off', 'The altimeter shows a wrong height'], c: 0, why: 'At 3° the way through a layer is about 19 times its thickness.' } },
  { t: 'Wait until noon', s: 'The sun lifts the smoke', labels: ['Runway 29R'],
    set: { mode: 'field', view: 'final', f: 8.5 },
    b: `<p>In the morning the smoke lies in a shallow layer below the inversion. The sun warms the ground, the layer becomes <b>deeper</b>, and the same smoke gets <b>thinner</b>.</p>
<ul><li>08:30: visibility 3/4 mile.</li><li>12:00: about 2 miles.</li><li>17:00: about 5 miles.</li></ul>
<p>Thick smoke slows this down, because it dims the sun. Plan more fuel and an alternate <b>outside the smoke</b>.</p>`,
    acts: [['f:8.5', '08:30'], ['f:12', '12:00'], ['f:16.5', '16:30'], ['f:20', '20:00'], ['view:final', 'On final, 2 NM']],
    x: 'Poor visibility below an inversion usually improves around midday and gets worse again after sunset.',
    q: { q: 'When is the visibility in smoke usually best?', a: ['In the afternoon', 'At sunrise', 'At midnight', 'One hour after sunset'], c: 0, why: 'The mixed layer is deepest then and dilutes the smoke.' } },

  { g: 'Your turn' },
  { t: 'Mix your own fire', s: 'Heat, lid, moisture and wind', labels: ['Smoke column'],
    set: { mode: 'mix', view: 'wide', cse: 'small' },
    b: `<p>Now you decide. Open the tab <b>Fire</b> and change the four sliders. Try these tasks:</p>
<ul><li>Make a cumulus that does not become a thunderstorm.</li><li>Make a huge fire without any cloud.</li><li>Find the lowest cloud base.</li></ul>
<p>Then answer new questions in the tab <b>Practice</b>.</p>`,
    acts: [['tab:fire', 'To the sliders'], ['case:creek', 'Creek Fire'], ['case:dry', 'Dry aloft'], ['tab:practice', 'To the practice']],
    x: 'Big fire, deep dry mixed layer, moist air above: together they make a fire thunderstorm.',
    q: { q: 'A huge fire makes only smoke. What is most likely missing?', a: ['Moisture in the air above', 'Heat', 'Smoke particles', 'Oxygen'], c: 0, why: 'Without enough vapour aloft, the column finds no condensation level in reach.' } },
];

let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'wildfire-smoke', open: openLesson, act, isActive }); }
const EK = ['P', 'hm', 'rh', 'u'], ein = (k, v) => k === 'hm' ? v * FW.FT : +v;
function openLesson(k) {
  const s = LESSONS.filter(l => l.t)[k].set; Object.assign(S, DEF); for (const n in DEF) if (s[n] !== undefined) S[n] = s[n]; S.e = Object.assign({}, FW.CASES[S.cse].e); let frei = false; for (const n of EK) if (s[n] !== undefined) { S.e[n] = ein(n, s[n]); frei = true; } if (frei) S.cse = '';
  if (s.t !== undefined) S.t = s.t; if (s.f !== undefined) S.f = s.f; S.p = s.p || 0; S.play = s.mode !== 'mix' && !s.pause; setMode(s.mode, s.view);
}
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { if (!viewsOf().some(x => x[0] === v)) return; go(v); }
  else if (k === 'mode') { if (S.mode !== v) { S.play = v === 'day'; if (v === 'mix' && !S.cse) S.cse = ''; setMode(v, VIEWS[v].some(x => x[0] === S.view) ? S.view : 'wide'); } }
  else if (EK.includes(k)) { S.e = Object.assign({}, S.e, { [k]: ein(k, v) }); S.cse = ''; const f = Object.entries(FW.CASES).find(q => EK.every(n => Math.abs(q[1].e[n] - S.e[n]) < 1)); if (f) S.cse = f[0]; if (S.mode !== 'mix') setMode('mix', S.view); else go(S.view); }
  else if (k === 'case') { S.cse = v; S.e = Object.assign({}, FW.CASES[v].e); if (S.mode !== 'mix') setMode('mix', S.view); else go(S.view); } else if (k === 'h') { S.t = +v; if (S.mode !== 'day') setMode('day', S.view); go(S.view); }
  else if (k === 'f') { S.f = +v; if (S.mode !== 'field') setMode('field'); } else if (k === 'p') { S.p = +v; go(S.view, true); } else if (k === 'rt') { S.rt = v; S.p = v === 'thr' ? 18 : 12; S.play = true; if (S.mode !== 'flight') setMode('flight', 'map'); else go(S.view, true); }
  else if (/^(flow|emb|ring)$/.test(k)) { S[k] = v === '1'; if (k === 'flow' && S.flow && S.view !== 'sat') go('cut'); if (k === 'emb' && (S.emb && isCut() || V_('fire'))) go('fire'); if (k === 'ring' && S.ring && !/sat|wide/.test(S.view)) go('wide'); } syncUi();
}
function isActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'view') return S.view === v; if (k === 'mode') return S.mode === v; if (EK.includes(k)) return S.mode === 'mix' && Math.abs(S.e[k] - ein(k, v)) < (k === 'hm' ? 40 : 0.6); if (k === 'case') return S.mode === 'mix' && S.cse === v;
  if (k === 'h') return S.mode === 'day' && Math.abs(S.t - v) < 0.12; if (k === 'f') return S.mode === 'field' && Math.abs(S.f - v) < 0.12; if (k === 'p') return S.mode === 'flight' && Math.abs(S.p - v) < 2; if (k === 'rt') return S.mode === 'flight' && S.rt === v; if (/^(flow|emb|ring)$/.test(k)) return S[k] === (v === '1'); return false;
}
