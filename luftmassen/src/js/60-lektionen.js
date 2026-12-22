// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Karte oder Sicht ein (Rest = DEF).
// Zahlen aus dem Modell stehen als <span data-v="…"> im Text und werden in lesAfter gefüllt.
const LESSONS = [
  { g: 'Where the air comes from' },
  { t: 'A body of air with one character', s: 'Air mass and source region', labels: ['Arctic', 'Polar', 'Tropical'],
    set: { mode: 'map', view: 'regions' },
    b: `<p>An <b>air mass</b> is a large body of air, often more than 1,000 km across. At any one level its <b>temperature</b> and <b>humidity</b> hardly change from place to place.</p>
<p>It gets this character where it lies still for days over an even surface. That place is the <b>source region</b>, here the coloured areas.</p>
<ul><li>Large, slow <b>anticyclones</b> are the best source regions. The air sinks, spreads out and stays for a long time.</li><li>The belt of lows over Europe is no source region. The air there never rests.</li></ul>`,
    acts: [['view:regions', 'Source regions'], ['view:all', 'Their tracks']],
    x: 'Air mass: horizontally nearly uniform temperature and humidity. It forms over a uniform surface with light winds, typically under a stationary anticyclone.',
    q: { q: 'Where do air masses form best?', a: ['In stationary anticyclones over uniform surfaces', 'In fast moving depressions', 'Along fronts', 'Over high mountain ranges'], c: 0, why: 'The air needs time over an even surface. Slow highs with light winds give it that time.' } },
  { t: 'Two letters say it all', s: 'Classification', labels: ['Arctic', 'Polar', 'Tropical', 'Returning'],
    set: { mode: 'map', view: 'all', regions: true },
    b: `<p>The name gives the source. The small letter stands for the <b>humidity</b>, the capital for the <b>temperature</b>.</p>
<ul><li><b>m</b> maritime: from the sea, moist. <b>c</b> continental: from land, dry.</li><li><b>A</b> arctic, <b>P</b> polar, <b>T</b> tropical, <b>E</b> equatorial.</li></ul>
<p>Six tracks lead to central Europe. Tap a letter to follow one.</p>
<ul><li>Some books add <b>k</b> or <b>w</b>: the air is colder (k) or warmer (w) than the surface below. mPk is polar maritime air over warmer water.</li></ul>`,
    acts: [['mass:mA', 'mA'], ['mass:mP', 'mP'], ['mass:cP', 'cP'], ['mass:mT', 'mT'], ['mass:cT', 'cT'], ['view:all', 'All six']],
    x: 'mP = maritime polar, cT = continental tropical. British books write Pm and Tc. k = colder than the surface, unstable. w = warmer than the surface, stable.',
    q: { q: 'What does the code cT stand for?', a: ['Dry, warm air from a subtropical land area', 'Moist, warm air from a subtropical ocean', 'Dry, cold air from Siberia', 'Cold air crossing the tropics'], c: 0, why: 'c = continental, so dry. T = tropical, so warm. For Europe the source is the Sahara.' } },

  { g: 'On the way' },
  { t: 'Cold air over warm water', s: 'Heated from below', labels: ['Air column', 'Zürich'],
    set: { mode: 'map', view: 'follow', mass: 'mP', mon: 'jan', u: 0.3 },
    b: `<p>The box is a column of air from Baffin Island on its way across the Atlantic in January. Its colours show the temperature.</p>
<p>The sea is <b><span data-v="ts"></span></b>, the air just above it <b><span data-v="t0"></span></b>. The red arrows show heat going up. Warmed from below, the air becomes <b>unstable</b>.</p>
<ul><li>Move the time bar. The cumulus grow from <b><span data-v="top25"></span></b> to <b><span data-v="top90"></span></b>.</li><li>Cold air aloft with warm air below: showers and gusts, and good visibility between them.</li></ul>`,
    acts: [['u:0.15', 'Labrador Sea'], ['u:0.45', 'Mid-Atlantic'], ['u:0.8', 'English Channel'], ['view:cut', 'Section']],
    x: 'Air colder than the surface: heating from below, steep lapse rate, unstable. Cumulus, Cb, showers, gusty wind, good visibility outside showers.',
    q: { q: 'Polar air moves over a warmer sea. What happens to its stability?', a: ['It becomes unstable from below', 'It becomes stable from below', 'It does not change', 'It becomes stable aloft and an inversion forms'], c: 0, why: 'The lowest layers warm up first. The lapse rate gets steeper and the air can rise.' } },
  { t: 'Warm air over cold water', s: 'Cooled from below', labels: ['Air column', 'Zürich'],
    set: { mode: 'map', view: 'follow', mass: 'mT', mon: 'jan', u: 0.5 },
    b: `<p>The same month, the other way round. Air from the Azores flows north over ever colder water. The sea is now <b><span data-v="ts"></span></b>, the air <b><span data-v="t0"></span></b>.</p>
<p>The blue arrows show heat going down. Only a <b>shallow layer</b> cools, because cold air stays at the bottom. The air becomes <b>stable</b>.</p>
<ul><li>The relative humidity reaches <b><span data-v="rh"></span></b>: stratus, drizzle and coastal fog.</li><li>Little mixing also means that haze stays near the ground.</li></ul>`,
    acts: [['u:0.05', 'Azores'], ['u:0.5', 'Bay of Biscay'], ['u:0.9', 'France'], ['view:cut', 'Section']],
    x: 'Air warmer than the surface: cooling from below, small lapse rate or inversion, stable. Stratus, drizzle, advection fog, poor visibility, steady wind.',
    q: { q: 'Which weather is typical of tropical maritime air moving north over a cold sea?', a: ['Stratus, drizzle and poor visibility', 'Cumulonimbus and hail', 'Clear sky and excellent visibility', 'Sandstorms'], c: 0, why: 'Cooling from below makes the air stable and saturates the lowest layer.' } },
  { t: 'The profile tells the story', s: 'Now against the source', labels: ['Air column'],
    set: { mode: 'map', view: 'follow', mass: 'mP', mon: 'jan', u: 0.75, hc: 'sound' },
    b: `<p>Red is the temperature in the column now, green the dew point. The dashed line is the temperature at the <b>source</b>.</p><canvas class="scr chart" id="lesCv" width="640" height="440" aria-label="Temperature and dew point against height, now and in the source region"></canvas>
<ul><li>Polar air: the change is large and reaches far up. The curve leans over: steep lapse rate, <b><span data-v="lapse"></span> per 1,000 ft</b> in the lowest 5,000 ft.</li><li>Tropical air: only the bottom has changed. The curve stands upright, down to <b><span data-v="lapseT"></span> per 1,000 ft</b>.</li><li>The gap between red and green shows how far the air is from saturation.</li></ul>`,
    acts: [['mass:mP', 'Polar maritime'], ['mass:mT', 'Tropical maritime'], ['u:0', 'At the source'], ['u:0.75', 'On the way']],
    x: 'Heating from below spreads through a deep layer, cooling from below stays shallow. That is why polar air changes faster and more deeply than tropical air.',
    q: { q: 'Why does cooling from below affect only a shallow layer?', a: ['The air becomes stable and mixes little', 'Cold air rises quickly', 'The sea gives off latent heat', 'The tropopause sinks'], c: 0, why: 'Cooled air is dense and stays at the bottom. Without convection only the wind mixes it.' } },
  { t: 'Drinking from the sea', s: 'Moisture on the way', labels: ['Air column'],
    set: { mode: 'map', view: 'cut', mass: 'mP', mon: 'jan', u: 0.6, hc: 'track' },
    b: `<p>The curtain is cut along the whole track. On the left is the source, on the right Zürich.</p><canvas class="scr chart" id="lesCv" width="720" height="380" aria-label="Section along the track with temperature and clouds"></canvas>
<p>Cold air can hold very little water. As it warms up, water evaporates from the sea into it. Here it goes from <b><span data-v="q0"></span></b> to <b><span data-v="q1"></span></b> of water vapour per kg of air.</p>
<ul><li>A long track over the sea gives deep, moist air with showers.</li><li>A track over land adds little. Compare the air from Russia.</li></ul>`,
    acts: [['mass:mP', 'Sea track'], ['mass:cP', 'Land track'], ['mass:mA', 'Short sea track'], ['view:follow', 'Column']],
    x: 'What changes an air mass: the surface temperature, land or sea below, the length of the track and the speed. Lifting at mountains and subsidence in highs add to it.',
    q: { q: 'Which factor does NOT modify an air mass on its way?', a: ['The magnetic variation', 'The temperature of the surface', 'The length of the sea track', 'Lifting over mountains'], c: 0, why: 'Heat, moisture and vertical motion change the air. Magnetism does not.' } },

  { g: 'The six guests of Europe' },
  { t: 'Arctic maritime', s: 'mA, from the north', labels: ['Air column', 'Zürich', 'Spitsbergen'],
    set: { mode: 'map', view: 'track', mass: 'mA', mon: 'jan', u: 0.6 },
    b: `<p>The air comes from the Arctic Ocean straight down the Norwegian Sea in about three days. It is cold through its whole depth.</p>
<p>The sea warms it by <b><span data-v="warm"></span></b> from below. Showers of <b>snow and hail</b> are typical in winter and spring.</p>
<ul><li>Very good visibility, very poor in the snow showers.</li><li>Expect a low freezing level and moderate to severe icing in the tops.</li><li>In spring it brings the late frosts.</li></ul>`,
    acts: [['view:track', 'Track'], ['view:follow', 'Column'], ['view:cut', 'Section'], ['mon:jul', 'July'], ['mon:jan', 'January']],
    x: 'mA: very cold, unstable, snow and hail showers, very good visibility outside them. Comes with a northerly flow behind a low.',
    q: { q: 'Which air mass brings snow showers from the north and very good visibility between them?', a: ['Arctic maritime', 'Tropical maritime', 'Tropical continental', 'Returning polar maritime'], c: 0, why: 'It comes directly from the Arctic Ocean and is heated by the open sea.' } },
  { t: 'Polar maritime', s: 'mP, from the north-west', labels: ['Air column', 'Zürich', 'Baffin'],
    set: { mode: 'map', view: 'track', mass: 'mP', mon: 'jan', u: 0.72 },
    b: `<p>This is the most frequent air mass of western Europe. It arrives <b>behind the cold front</b>.</p>
<p>From Canada and Greenland it crosses the Atlantic, <b><span data-v="len"></span></b> long. By the end it is moist and unstable up to <b><span data-v="top"></span></b>.</p>
<ul><li>Over the sea showers fall day and night, because the water stays warm.</li><li>Over land they start in the late morning and die in the evening, when the ground cools.</li><li>At the Alps the same air is lifted and it rains for hours.</li></ul>`,
    acts: [['view:track', 'Track'], ['view:follow', 'Column'], ['mon:jan', 'January'], ['mon:jul', 'July']],
    x: 'mP: cool, moist, unstable. Cu and Cb with showers, gusty wind, good visibility. Over land the showers follow the daily heating.',
    q: { q: 'When are showers in polar maritime air most frequent over land in summer?', a: ['In the afternoon', 'Just before sunrise', 'At midnight', 'There is no daily change'], c: 0, why: 'The sun heats the ground and adds to the instability. At night the ground cools and the showers die out.' } },
  { t: 'Returning polar maritime', s: 'The long way round', labels: ['Air column', 'Zürich'],
    set: { mode: 'map', view: 'track', mass: 'rP', mon: 'jan', u: 0.5 },
    b: `<p>Same source, but this air first flows far <b>south</b> around a low over the Atlantic. Then it turns back north-east.</p>
<p>First it is heated like all polar air. On the way back it crosses <b>cooler</b> water, and the lowest layer turns stable. Aloft it is still unstable.</p>
<ul><li>First half: cumulonimbus. On the last leg: stratus and stratocumulus.</li><li>If it is lifted by hills or heated over land in summer, thunderstorms break out.</li></ul>`,
    acts: [['u:0.35', 'Heated'], ['u:0.6', 'Turning point'], ['u:0.95', 'Cooled again'], ['view:cut', 'Section']],
    x: 'Returning mP: stable near the surface, conditionally unstable above. Lifting or heating releases thunderstorms.',
    q: { q: 'What is special about returning polar maritime air?', a: ['Stable in the lowest layers, unstable above', 'Unstable at the surface, stable above', 'Dry at all levels', 'Always foggy'], c: 0, why: 'The last leg over cooler water cools only the bottom. The deep unstable layer above remains.' } },
  { t: 'Polar continental in winter', s: 'cP, from the east', labels: ['Air column', 'Zürich', 'Russia'],
    set: { mode: 'map', view: 'track', mass: 'cP', mon: 'jan', u: 0.7 },
    b: `<p>A high over Russia sends cold, <b>dry</b> air west. In Switzerland it arrives as the <b>Bise</b>.</p>
<p>The snow has cooled the bottom so much that the profile is almost upright. The air is <b>stable</b>. Clouds stay thin and low.</p>
<ul><li>Clear, hard frost where the air is dry enough.</li><li>Under the inversion: stratus over the Swiss Plateau for days, and haze from towns.</li><li>If it crosses the North Sea or the Baltic, it picks up heat and water: snow showers on the far coast.</li></ul>`,
    acts: [['view:track', 'Track'], ['view:cut', 'Section'], ['view:follow', 'Column'], ['mon:jul', 'Same track in July']],
    x: 'cP in winter: very cold, dry, stable. Little or no cloud, haze under the inversion. After a sea track: snow showers.',
    q: { q: 'Polar continental air reaches the English east coast after a long track over the North Sea in winter. What do you expect?', a: ['Snow showers', 'Clear skies', 'Dust haze', 'Warm drizzle'], c: 0, why: 'The relatively warm sea heats the air from below and moistens it. It becomes unstable.' } },
  { t: 'Tropical maritime', s: 'mT, from the south-west', labels: ['Air column', 'Zürich', 'Azores'],
    set: { mode: 'map', view: 'track', mass: 'mT', mon: 'jan', u: 0.7 },
    b: `<p>This is the air of the <b>warm sector</b>, between the warm front and the cold front. The source is the Azores high.</p>
<p>In winter it is mild and grey here: <b><span data-v="tz"></span></b> at Zürich, with low stratus, drizzle and hill fog.</p>
<ul><li>In summer the warm land dissolves the stratus. Hazy sunshine and cumulus remain.</li><li>Dew points are high. When this air is lifted, it feeds heavy rain.</li></ul>`,
    acts: [['mon:jan', 'January'], ['mon:jul', 'July'], ['view:follow', 'Column'], ['view:cut', 'Section']],
    x: 'mT: warm, moist, stable. St, Sc, drizzle, advection fog at coasts, moderate to poor visibility. It fills the warm sector of a polar front depression.',
    q: { q: 'Which air mass lies in the warm sector of a typical Atlantic depression?', a: ['Tropical maritime', 'Polar maritime', 'Arctic maritime', 'Polar continental'], c: 0, why: 'The polar front separates tropical maritime air from polar maritime air.' } },
  { t: 'Tropical continental', s: 'cT, from the Sahara', labels: ['Air column', 'Zürich', 'Sahara'],
    set: { mode: 'map', view: 'track', mass: 'cT', mon: 'jul', u: 0.45 },
    b: `<p>Air from the Sahara: very hot, very dry, full of <b>dust</b>. Over the desert the sun mixes the dust far up, often to 15,000 ft.</p>
<p>Over the Mediterranean the lowest layer cools and gets moist. The hot, dusty air above slides on over it.</p>
<ul><li>In summer it brings heat waves, here <b><span data-v="tz"></span></b> at Zürich.</li><li>The sky looks milky or yellow. Visibility is moderate, and from above the ground is hard to see.</li><li>Rain washes the dust out and leaves it on wings and windscreens.</li></ul>`,
    acts: [['view:track', 'Track'], ['view:cut', 'Section'], ['view:follow', 'Column'], ['tab:sight', 'Open the Visibility tab']],
    x: 'cT: hot, dry, dust haze. Unstable over the hot desert, but too dry for much cloud. Mostly in summer, with a southerly flow.',
    q: { q: 'What reduces visibility in tropical continental air over Europe?', a: ['Dust', 'Drizzle', 'Snow showers', 'Ice fog'], c: 0, why: 'The air is dry. Fine desert dust stays in it for days.' } },
  { t: 'The same place, two seasons', s: 'Winter and summer', labels: ['Air column', 'Russia', 'Zürich'],
    set: { mode: 'map', view: 'cut', mass: 'cP', mon: 'jan', u: 0.1, hc: 'track' },
    b: `<p>Russia in January: snow, <b><span data-v="ts1"></span></b>. In July: sun and <b><span data-v="ts7"></span></b>. The air from the same place is a different air mass.</p><canvas class="scr chart" id="lesCv" width="720" height="380" aria-label="Section along the track with temperature and clouds"></canvas>
<ul><li>In summer the air from the east is warm and dry. Books often list it as <b>tropical continental</b>.</li><li>Rule of thumb for continents: cold and stable in winter, warm and unstable in summer.</li><li>The sea changes little, so maritime air differs much less between the seasons.</li></ul>`,
    acts: [['mon:jan', 'January'], ['mon:jul', 'July'], ['mass:mP', 'Maritime for comparison'], ['mass:cP', 'Continental']],
    x: 'Polar continental air exists in Europe only in winter. In summer eastern Europe and the Balkans become a source of warm continental air.',
    q: { q: 'Why is there no true polar continental air over Europe in summer?', a: ['The land in the east is snow-free and warm', 'The sea is too warm', 'The jet stream stops', 'The Arctic Ocean is frozen'], c: 0, why: 'Without snow the strong sun heats the continent. The source of cold dry air is gone.' } },

  { g: 'How far can you see?' },
  { t: 'Black boards against the sky', s: 'What visibility means', labels: ['1 km', '5 km', '20 km'],
    set: { mode: 'vis', view: 'boards', cause: 'haze' },
    b: `<p>Six black boards float to the south of the airfield, 1 to 40 km away. All look equally large. With distance they fade into the grey.</p>
<p>The air between you and the board scatters light into your eye. When only <b>5 %</b> of the contrast is left, you can no longer make the board out. That distance is the <b>visibility</b>: now <b><span data-v="vis"></span></b>.</p>
<ul><li>By day: a <b>black object</b> of suitable size near the ground, seen against a bright sky.</li><li>At night: lights of about <b>1,000 candela</b> against an unlit background.</li><li>Aviation uses the <b>greater</b> of the two distances.</li></ul>`,
    acts: [['cause:polar', 'Polar air'], ['cause:tropical', 'Tropical air'], ['cause:haze', 'Haze'], ['cause:mist', 'Mist']],
    x: 'Visibility for aeronautical purposes: the greater of (a) the greatest distance at which a black object can be seen and recognised against a bright background and (b) the greatest distance at which lights of about 1,000 cd can be seen against an unlit background.',
    q: { q: 'Which lights are used in the definition of visibility at night?', a: ['Lights of about 1,000 candela', 'Runway edge lights at full power', 'Any light of a town', 'The rotating aerodrome beacon only'], c: 0, why: 'The ICAO definition names lights in the vicinity of 1,000 cd against an unlit background.' } },
  { t: 'Clear polar, hazy tropical', s: 'Why the air mass decides', labels: ['1 km', '5 km', '20 km', 'Alps'],
    set: { mode: 'vis', view: 'side', cause: 'polar', cmp: 'tropical', split: 0.5 },
    b: `<p>Left of the line is polar air after a cold front, right of it tropical air in a warm sector. Drag the line.</p>
<ul><li><b>Polar air</b> comes from clean regions. Showers wash it, and convection spreads the rest through a deep layer.</li><li><b>Tropical air</b> is stable. Particles stay in the lowest layer and swell in the moist air.</li></ul>
<p>In the model it is <b><span data-v="visA"></span></b> on the left and <b><span data-v="visB"></span></b> on the right.</p>
<ul><li>The first look out of the window after a front tells you which air you are in.</li></ul>`,
    acts: [['split:0.2', 'More tropical'], ['split:0.5', 'Half and half'], ['split:0.8', 'More polar'], ['cmp:', 'One picture']],
    x: 'After the cold front the visibility improves, except in showers. In the warm sector it is moderate to poor.',
    q: { q: 'How does visibility change when a cold front has passed?', a: ['It improves, except in showers', 'It gets worse for the whole day', 'It stays the same', 'It improves only in rain'], c: 0, why: 'Clean, well mixed polar air replaces the stable, moist warm sector.' } },
  { t: 'Particles that drink', s: 'Haze, mist and fog', labels: ['1 km', '2 km', '5 km'],
    set: { mode: 'vis', view: 'boards', cause: 'mist', rh: 85, hc: 'rh' },
    b: `<p>Salt, soot and sulphate attract water. The more humid the air, the larger the particles, and the more light they scatter.</p><canvas class="scr chart" id="lesCv" width="640" height="400" aria-label="Visibility against relative humidity with the limits 5 km and 1 km"></canvas>
<p>Raise the humidity: <b><span data-v="rhs"></span></b> gives <b><span data-v="vis"></span></b>.</p>
<ul><li><b>HZ</b> haze: dry particles, 5,000 m or less.</li><li><b>BR</b> mist: water, humidity about 95 % or more, 1,000 to 5,000 m.</li><li><b>FG</b> fog: water, less than 1,000 m.</li></ul>`,
    acts: [['rh:60', '60 %'], ['rh:85', '85 %'], ['rh:95', '95 %'], ['rh:99', '99 %']],
    x: 'Mist and haze are reported at 5,000 m or less. Mist: droplets, high humidity, at least 1,000 m. Below 1,000 m it is fog. A small spread between temperature and dew point is the warning.',
    q: { q: 'Visibility is 3,000 m, temperature 6 °C, dew point 6 °C. What does the METAR report?', a: ['BR', 'HZ', 'FG', 'FU'], c: 0, why: 'The air is saturated, so the obscuration is water. At 3,000 m it is mist, not fog.' } },
  { t: 'A lid on the dirt', s: 'Inversion and smoke', labels: ['Alps', 'Lake'],
    set: { mode: 'vis', view: 'side', cause: 'smoke' },
    b: `<p>Under an <b>inversion</b> nothing rises. Smoke and exhaust collect in the lowest <b><span data-v="top"></span></b>, and above the lid the view is clear.</p>
<p>Lift the lid with the buttons. The same particles spread through more air. Visibility below the lid improves from <b><span data-v="v1"></span></b> to <b><span data-v="v2"></span></b> when the layer is four times as deep.</p>
<ul><li>Worst: early on a calm winter morning, near towns.</li><li>Better: in the afternoon, when the sun mixes the layer.</li></ul>`,
    acts: [['lid:450', '1,500 ft'], ['lid:900', '3,000 ft'], ['lid:1800', '6,000 ft']],
    x: 'High pressure with an inversion: poor visibility in smoke and haze below, excellent above. Smoke (FU) is reported at 5,000 m or less.',
    q: { q: 'Why is visibility near a city often poorest on a calm winter morning?', a: ['A low inversion traps the particles', 'Convection carries dust upwards', 'The air is unstable', 'Strong wind raises dust'], c: 0, why: 'The surface inversion is strongest then. The particles stay in a thin layer.' } },
  { t: 'Dust from the desert', s: 'Dust, sand and smoke', labels: ['5 km', '10 km', 'Alps'],
    set: { mode: 'vis', view: 'boards', cause: 'dust' },
    b: `<p>Dust makes the view brown and flat. It hardly takes up water, so humidity changes little.</p>
<ul><li><b>DU</b> dust: very fine, rises to 15,000 ft and more and travels thousands of kilometres.</li><li><b>SA</b> sand: heavier grains, mostly below a few metres, only near the source and in strong wind.</li><li><b>DS, SS</b>: dust storm and sandstorm, close to the source.</li></ul>
<p>Over Switzerland Saharan dust arrives several times a year. Mostly it is a high veil, and the visibility at the ground stays good.</p>
<ul><li>Dust high up is not in the METAR visibility, but you fly in it.</li></ul>`,
    acts: [['cause:dust', 'Dust'], ['cause:haze', 'Haze'], ['cause:polar', 'Clear air'], ['view:side', 'From the air']],
    x: 'Blowing sand and dust need strong, turbulent wind and dry, unstable air. Dust goes much higher and lasts much longer than sand.',
    q: { q: 'What is the difference between dust and sand in the air?', a: ['Dust rises higher and stays longer', 'Sand rises higher and stays longer', 'Both stay below 10 m', 'Dust falls out within minutes'], c: 0, why: 'Dust grains are far smaller and fall very slowly.' } },
  { t: 'Rain, drizzle, snow', s: 'Precipitation and visibility', labels: ['1 km', '2 km', '5 km'],
    set: { mode: 'vis', view: 'boards', cause: 'snow' },
    b: `<p>Many small drops block more light than a few large ones with the same amount of water. Flakes are large and fall slowly, so the air is full of them.</p>
<ul><li><b>Rain</b>, moderate: several kilometres.</li><li><b>Drizzle</b>: often below 3 km, together with low cloud.</li><li><b>Snow</b>: the worst. Even moderate snow brings it near <b>1 km</b>, heavy snow to a few hundred metres.</li></ul>
<p>Now: <b><span data-v="rate"></span></b> gives <b><span data-v="vis"></span></b>. Change the rate in the <b>Visibility</b> tab.</p>
<ul><li>Rain on the windscreen makes it worse still, and the runway looks further away.</li></ul>`,
    acts: [['cause:rain', 'Rain'], ['cause:drizzle', 'Drizzle'], ['cause:snow', 'Snow'], ['cause:polar', 'Dry again']],
    x: 'Order for the same water amount: snow reduces visibility most, then drizzle, then rain. Heavy snow can bring it down to 50 to 200 m.',
    q: { q: 'Which precipitation usually reduces visibility the most?', a: ['Heavy snow', 'Light rain', 'Moderate rain', 'Virga'], c: 0, why: 'Flakes have a large surface and fall slowly. They fill the air much more densely than raindrops.' } },

  { g: 'In the cockpit and on the tower' },
  { t: 'You see the field, then you do not', s: 'Slant visibility', labels: ['Runway', 'Lake'],
    set: { mode: 'vis', view: 'over', cause: 'haze', alt: 5000 },
    b: `<p>You are at 5,000 ft above the airfield. The haze layer is only <b>3,500 ft</b> deep. Looking straight down, you see the runway well.</p>
<p>Now go to the 5 NM final. The runway is gone. The line of sight runs <b>slantwise</b> through the haze and is much longer.</p>
<ul><li>Overhead: <b><span data-v="so"></span></b> of the contrast is left. On 5 NM final: <b><span data-v="sf"></span></b>. Below 5 % you see nothing.</li><li>The same happens in shallow fog. You see the lights from above and lose them in the flare.</li></ul>`,
    acts: [['view:over', 'Overhead'], ['view:final', '5 NM final'], ['view:short', '1.6 NM final']],
    x: 'Slant visibility (oblique visibility) differs from ground visibility. From above a shallow layer you can see the runway, on the approach you may lose it.',
    q: { q: 'You see the runway clearly from overhead a shallow fog layer. What can happen on the approach?', a: ['You lose sight of it, because you look slantwise through the fog', 'The view gets better all the time', 'Nothing changes', 'Only the approach lights disappear'], c: 0, why: 'The path of the light through the layer is many times longer at a flat angle.' } },
  { t: 'Into the sun', s: 'Glare in haze', labels: ['Alps'],
    set: { mode: 'vis', view: 'sun', cause: 'haze', alt: 2500, sun: 'up' },
    b: `<p>Same haze, same height, same distance. Turn around and compare.</p>
<p>Haze particles throw most of the light <b>forward</b>. Towards a low sun the haze shines and hides everything. With the sun behind you, you see further.</p>
<ul><li>Plan a landing into the low sun with care. The runway may appear very late.</li><li>Traffic coming out of the sun is almost invisible.</li><li>With the moon it is the other way round: you see more when you look <b>towards</b> it.</li></ul>`,
    acts: [['sun:up', 'Into the sun'], ['sun:down', 'Sun behind'], ['cause:polar', 'Clear air'], ['cause:haze', 'Haze']],
    x: 'In haze visibility is better down-sun than up-sun. By night it is better up-moon.',
    q: { q: 'You fly in haze with a low sun. In which direction is the visibility best?', a: ['With the sun behind you', 'Towards the sun', 'It is the same all round', 'At right angles, always'], c: 0, why: 'Haze scatters mainly forward. Looking towards the sun you look into bright glare.' } },
  { t: 'Ground, flight and prevailing', s: 'One word, several values', labels: ['Observer', '5 km', '10 km'],
    set: { mode: 'vis', view: 'sector', cause: 'mist', sec: 'lake' },
    b: `<p>The observer looks all round. The colours show how far they can see in each direction.</p><canvas class="scr chart sq" id="lesCv" width="420" height="420" aria-label="Visibility in eight directions"></canvas>
<ul><li><b>Prevailing visibility</b>: the greatest value reached within at least <b>half</b> of the horizon circle, or half of the aerodrome surface. The sectors need not touch.</li><li>The lowest value is added with its direction if it is below 1,500 m, or below half of the prevailing value and below 5,000 m.</li></ul>
<p>Here the METAR reads <b><span data-v="metar"></span></b>.</p>
<ul><li><b>Flight visibility</b>: forward from the cockpit in flight. <b>RVR</b>: along the runway, measured by instruments.</li></ul>`,
    acts: [['sec:lake', 'Mist north'], ['sec:half', 'Fog west'], ['sec:low', 'Shower south'], ['sec:even', 'Same all round'], ['view:tower', 'From the tower']],
    x: 'METAR visibility = prevailing visibility, rounded down: steps of 50 m below 800 m, 100 m below 5 km, 1 km below 10 km, then 9999.',
    q: { q: 'What does prevailing visibility mean?', a: ['The greatest value reached in at least half of the horizon circle', 'The lowest value in any direction', 'The average of all directions', 'The value along the runway'], c: 0, why: 'It must be reached or exceeded within at least half the horizon circle or half the aerodrome surface.' } },
  { t: 'What 8, 5 and 1.5 km look like', s: 'VMC minima', labels: ['Alps', 'Lake', 'Runway'],
    set: { mode: 'vis', view: 'cruise', cause: 'haze', alt: 2500, visSet: 8 },
    b: `<p>You cross the lake towards the airfield, 2,500 ft up. The runway is <b>5 km</b> ahead. Set the flight visibility and look for it.</p>
<ul><li><b>8 km</b>: minimum at and above 10,000 ft AMSL (FL 100).</li><li><b>5 km</b>: minimum below that, in all classes.</li><li><b>1,500 m</b>: only in class F and G, by day, at 140 kt or less, at or below 3,000 ft AMSL or 1,000 ft above terrain, whichever is higher, and only where the authority allows it.</li></ul>
<ul><li>At 100 kt you cover 1,500 m in <b>29 seconds</b>. That is all the time you have for an obstacle or for traffic.</li></ul>`,
    acts: [['kmv:30', '30 km'], ['kmv:8', '8 km'], ['kmv:5', '5 km'], ['kmv:1.5', '1.5 km']],
    x: 'SERA.5001: 8 km at and above 10,000 ft, 5 km below. In F and G near the ground down to 1,500 m under conditions (140 kt or less).',
    q: { q: 'What is the minimum flight visibility for VFR in class E at 6,000 ft AMSL, well above the terrain?', a: ['5 km', '8 km', '1,500 m', '10 km'], c: 0, why: 'Below 10,000 ft AMSL the VMC minimum is 5 km. From 10,000 ft upwards it is 8 km.' } },
  { t: 'From the chart to the window', s: 'Putting it together', labels: ['Air column', 'Zürich'],
    set: { mode: 'map', view: 'arrive', mass: 'mP', mon: 'jan', u: 1 },
    b: `<p>Before the flight, ask four questions:</p>
<ul><li><b>Where from?</b> The isobars show the track of the air over the last days.</li><li><b>Warmer or colder than the ground?</b> Colder air: cumulus, showers, good visibility. Warmer air: stratus, haze, poor visibility.</li><li><b>Over sea or land?</b> That gives the moisture.</li><li><b>What does the day do?</b> Sun mixes the lowest layer, a clear night cools it.</li></ul>
<p>Choose an air mass and read what arrives at Zürich: <b><span data-v="sum"></span></b>.</p>`,
    acts: [['mass:mP', 'mP'], ['mass:mT', 'mT'], ['mass:cP', 'cP'], ['mass:cT', 'cT'], ['mon:jan', 'January'], ['mon:jul', 'July']],
    x: 'Cold air mass (k): unstable, Cu and Cb, showers, gusts, good visibility. Warm air mass (w): stable, St and Sc, drizzle, steady wind, poor visibility.',
    q: { q: 'Which combination belongs to a warm air mass over a colder surface?', a: ['Stable, stratus, poor visibility', 'Unstable, cumulus, good visibility', 'Unstable, stratus, good visibility', 'Stable, cumulonimbus, poor visibility'], c: 0, why: 'Cooling from below makes it stable. Moisture and particles stay in the lowest layer.' } },
];

/* ---------- Zahlen im Text ---------- */
let LES = null;
const lessonItems = LESSONS.filter(l => !l.g);
function openLesson(k) {
  const s = lessonItems[k].set; if (S.quiz) quizOff(); Object.assign(S, DEF); if (s.cause) setCause(s.cause); for (const q of Object.keys(s)) if (q in DEF) S[q] = s[q];
  refresh(); buildViews(); go(s.view); syncUi(); lesAfter();
}
const lapseS = v => (v / 3.28084).toFixed(1).replace('-', '−') + ' °C';
const summary = s => `${degC(s.T[0])}, ${AM.KIND[s.kind].toLowerCase()}, visibility ${kmS(s.vis)}`;
function lesAfter() {
  const o = {}, s = AM.col(S.mass, S.mon, S.u), R = AM.run(S.mass, S.mon), e = R.steps[R.n], at = u => AM.col('mP', 'jan', u);
  o.ts = degC(s.Ts); o.t0 = degC(s.T[0]); o.rh = Math.min(100, Math.round(s.rh[0] * 100)) + ' %'; o.top25 = ftK(at(0.25).top); o.top90 = ftK(at(0.9).top); o.lapse = lapseS(AM.col('mP', 'jan', S.u).lapse); o.lapseT = lapseS(AM.col('mT', 'jan', 0.85).lapse);
  const ml = r => { let q = 0; for (let i = 0; i < 10; i++) q += r.q[i] / 10; return q.toFixed(1) + ' g'; }; o.q0 = ml(R.steps[0]); o.q1 = ml(R.steps[Math.round(R.n * 0.8)]); o.warm = Math.round(Math.max(...R.steps.map(x => x.T[0])) - R.T0[0]) + ' °C'; o.len = fmt(Math.round(AM.MASS[S.mass].len / 100) * 100) + ' km'; o.top = S.mode === 'vis' ? ftK(S.zi / 1000) : ftK(Math.max(...R.steps.map(x => x.top))); o.tz = degC(e.T[0]);
  o.ts1 = degC(AM.ground('cP', 'jan', 0).T); o.ts7 = degC(AM.ground('cP', 'jul', 0).T); o.sum = summary(e);
  const b = extOf(S.cause, true); o.vis = kmS(3 / b); o.visA = kmS(3 / extOf('polar')); o.visB = kmS(3 / extOf('tropical')); o.rhs = S.rh + ' % humidity'; o.v1 = kmS(3 / extOf('smoke')); o.v2 = kmS(3 / (AM.B0 + (extOf('smoke') - AM.B0) / 4)); o.rate = S.cause === 'rain' || S.cause === 'snow' || S.cause === 'drizzle' ? `${CAUSE[S.cause].n.toLowerCase()} at ${S.rate} mm/h` : CAUSE[S.cause].n.toLowerCase();
  { const c = CAUSE.haze, bb = extOf('haze'), f = (y, d, L) => Math.exp(-AM.tau(y, 0, L, c.zi, bb, AM.B0 * 1.15)); const p = v => v < 0.01 ? 'under 1 %' : Math.round(v * 100) + ' %'; const y = 5000 * FT; o.so = p(f(y, 0, Math.hypot(y, 1218))); const yf = 9260 * Math.tan(3 * DEG); o.sf = p(f(yf, 0, 9260)); }
  if (S.sec) o.metar = AM.prevailing(SECT[S.sec].v).txt;
  const c = $('#lesCv'); if (c && S.hc !== undefined) { const k = [S.mode, S.mass, S.mon, S.u.toFixed(2), S.rh, S.cause, S.sec, isDark()].join(); if (c._k !== k) { c._k = k; if (S.mode === 'map') S.hc === 'sound' ? drawSound(c, 1) : drawTrack(c); else if (S.sec) drawRose(c); else drawRh(c); } }
  $$('#lessons [data-v]').forEach(q => { const v = o[q.dataset.v]; if (v !== undefined && q.textContent !== v) q.textContent = v; });
}
const NUM = ['u', 'split', 'rh', 'zi', 'rate', 'alt'];
function act(code) {
  const i = code.indexOf(':'), k = code.slice(0, i), v = code.slice(i + 1);
  if (k === 'view') { go(v); syncUi(); return; } if (k === 'tab') { if (v === 'sight' && S.mass === 'cT') { setMode('vis'); act('cause:dust'); } Rahmen.show(v); return; }
  if (k === 'mass') { S.mass = v; if (S.view === 'all' || S.view === 'regions') { S.u = 0.6; go('track'); } else go(S.view, false); }
  else if (k === 'cause') { setCause(v); S.cmp = ''; } else if (k === 'lid') S.zi = +v; else if (k === 'kmv') S.visSet = +v; else if (k === 'sun') { S.sun = v; go('sun'); }
  else if (k === 'sec') { S.sec = v; if (S.view !== 'sector' && S.view !== 'tower') go('sector'); } else { S[k] = NUM.includes(k) ? +v : v; if (k === 'u') { S.play = false; if (S.view === 'follow') go('follow'); } }
  refresh(); syncUi(); lesAfter();
}
function isActive(code) {
  const i = code.indexOf(':'), k = code.slice(0, i), v = code.slice(i + 1); if (k === 'mass' && (S.view === 'all' || S.view === 'regions')) return false; if (k === 'u' || k === 'split') return Math.abs(S[k] - v) < 0.005; if (k === 'lid') return S.zi === +v; if (k === 'kmv') return S.visSet === +v; if (k === 'tab') return false; return String(S[k]) === v;
}
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'luftmassen', open: openLesson, act, isActive, after: () => lesAfter() }); }
