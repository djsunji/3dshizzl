// Lektionen: Watch · Try it · Exam tip · Question. «set» stellt Reiter, Wolke, Licht und Ansicht ein (alles andere fällt auf DEF zurück).
// Inhalt nach den EASA-Lernzielen 050 (Wolken und Nebel, Vereisung, Turbulenz) und dem Wolkenatlas der WMO.
const LESSONS = [
  { g: 'Finding your way in the sky' },
  { t: 'Ten genera', s: 'Every cloud belongs to one of them', labels: ['Cumulonimbus', 'Cirrus', 'Stratus'],
    set: { mode: 'levels', view: 'front' },
    b: `<p>The World Meteorological Organization sorts all clouds into <b>ten genera</b>. Here they stand side by side at their real heights.</p>
<p>The names are built from a few Latin words: <b>cirrus</b> = lock of hair, <b>cumulus</b> = heap, <b>stratus</b> = layer, <b>nimbus</b> = rain, <b>alto</b> = middle level.</p>
<ul><li>Tap a cloud or its name to visit it.</li><li>Below the genus there are species, for example <b>castellanus</b> or <b>congestus</b>.</li></ul>`,
    acts: [['view:front', 'All ten'], ['view:lowv', 'Low and middle'], ['view:highv', 'High clouds'], ['tab:atlas', 'Open the Atlas']],
    x: 'Nimbo- or -nimbus means precipitation: nimbostratus and cumulonimbus. Alto- means middle level, not high.',
    q: { q: 'What does «alto» in altostratus tell you?', a: ['The cloud belongs to the middle level', 'It is the highest cloud', 'It brings showers', 'It consists of ice only'], c: 0, why: 'High clouds start with cirr-. Alto- stands for the middle level.' } },
  { t: 'Three levels', s: 'Low, middle, high', labels: ['Low', 'Middle', 'High'],
    set: { mode: 'levels', view: 'front' },
    b: `<p>In <b>temperate regions</b> the levels are: <b>low</b> from the surface to 6,500 ft (2 km), <b>middle</b> from 6,500 to 23,000 ft (7 km), <b>high</b> from 16,500 to 45,000 ft (5 to 13 km).</p>
<p>The level is that of the usual cloud height. <b>Cumulus</b> and <b>cumulonimbus</b> have their base in the low level, but their tops can reach all the way up.</p>
<ul><li>High: Ci, Cc, Cs. Middle: Ac, As, Ns. Low: St, Sc, Cu, Cb.</li><li>Nimbostratus usually extends down into the low and up into the high level.</li></ul>`,
    acts: [['view:front', 'All ten'], ['view:lowv', 'Low and middle'], ['view:highv', 'High clouds']],
    x: 'The middle and high level overlap between 16,500 and 23,000 ft. Learn the limits for temperate regions.',
    q: { q: 'Which clouds belong to the middle level?', a: ['Altocumulus, altostratus, nimbostratus', 'Stratus, stratocumulus, cumulus', 'Cirrus, cirrocumulus, cirrostratus', 'Cumulonimbus, cirrus, stratus'], c: 0, why: 'WMO places Ac, As and Ns in the middle level. Ns usually extends into the other two.' } },
  { t: 'Pole and equator', s: 'The levels move with the tropopause', labels: ['High', 'Tropopause', 'Cumulonimbus'],
    set: { mode: 'levels', view: 'front', lat: 'temp' },
    b: `<p>Clouds need water vapour, so they stay below the <b>tropopause</b>. In warm tropical air it is much higher than near the poles.</p>
<p>So the high level lies at <b>3 to 8 km</b> in polar regions, <b>5 to 13 km</b> in temperate regions and <b>6 to 18 km</b> in the tropics. A tropical <b>cumulonimbus</b> can top 50,000 ft.</p>
<ul><li>The low level stays the same everywhere: surface to 6,500 ft.</li></ul>`,
    acts: [['lat:polar', 'Polar'], ['lat:temp', 'Temperate'], ['lat:trop', 'Tropical']],
    x: 'High clouds and Cb tops are highest in the tropics, lowest in polar regions. The low level does not change.',
    q: { q: 'Where do you find cirrus at 10,000 to 25,000 ft?', a: ['In polar regions', 'In temperate regions', 'In the tropics', 'Nowhere, it is always above 30,000 ft'], c: 0, why: 'In polar regions the high level starts at about 3 km (10,000 ft).' } },
  { t: 'Measure with your hand', s: 'Cc, Ac or Sc?', labels: ['Altocumulus'],
    set: { mode: 'atlas', view: 'ground', g: 'ac', sp: 'str', ring: true },
    b: `<p>Three genera look like flocks of small clouds. The <b>width</b> of one element tells them apart. Stretch out your arm and look at least 30° above the horizon.</p>
<p>Smaller than <b>1°</b>, your little finger: <b>cirrocumulus</b>. Between <b>1° and 5°</b>, up to three fingers: <b>altocumulus</b>. Wider than <b>5°</b>: <b>stratocumulus</b>.</p>
<ul><li>The circles in the picture are 1° and 5° wide.</li><li>Cirrocumulus has no shading, the other two do.</li></ul>`,
    acts: [['go:cc.str', 'Cirrocumulus'], ['go:ac.str', 'Altocumulus'], ['go:sc.str', 'Stratocumulus'], ['ring:0', 'Hide the circles'], ['ring:1', 'Show the circles']],
    x: 'Cc: under 1°, no shadow. Ac: 1° to 5°. Sc: over 5°. Measured more than 30° above the horizon.',
    q: { q: 'High in the sky you see white flakes with grey shading, each about two fingers wide at arm’s length. Which cloud is it?', a: ['Altocumulus', 'Cirrocumulus', 'Stratocumulus', 'Cirrostratus'], c: 0, why: 'Two fingers are roughly 3°, between 1° and 5°. Shading also rules out cirrocumulus.' } },

  { g: 'High clouds: ice' },
  { t: 'Cirrus', s: 'Threads of falling ice', labels: ['Fall streak'],
    set: { mode: 'atlas', view: 'ground', g: 'ci', sp: 'unc' },
    b: `<p><b>Cirrus (Ci)</b> consists of ice crystals. They fall from a small head, and the wind changes with height, so each streak is pulled into a <b>thread or hook</b>.</p>
<p>The <b>fall streaks</b> evaporate long before the ground.</p>
<ul><li>Uncinus: hooks. Fibratus: straight threads. Spissatus: dense patches, often the rest of a cumulonimbus anvil.</li><li>For flying: little icing, good visibility.</li></ul>`,
    acts: [['sp:fib', 'fibratus'], ['sp:unc', 'uncinus'], ['sp:spi', 'spissatus'], ['view:side', 'From the side'], ['view:inside', 'Inside']],
    x: 'Cirrus: detached white filaments, ice crystals, no precipitation at the ground. Thickening cirrus from the west often announces a warm front.',
    q: { q: 'What does cirrus consist of?', a: ['Ice crystals', 'Supercooled droplets only', 'Raindrops', 'Dust'], c: 0, why: 'At these heights it is colder than −40 °C in most cases, so everything is ice.' } },
  { t: 'Cirrocumulus', s: 'Tiny grains, a mackerel sky', labels: ['Cirrocumulus'],
    set: { mode: 'atlas', view: 'ground', g: 'cc', sp: 'str', ring: true },
    b: `<p><b>Cirrocumulus (Cc)</b> is a thin white sheet of <b>very small grains or ripples</b>. Each is less than 1° wide and has no shadow.</p>
<p>It is the rarest of the ten. It shows shallow overturning at high level.</p>
<ul><li>Undulatus: regular ripples across the wind.</li><li>For flying: light turbulence is possible.</li></ul>`,
    acts: [['sp:str', 'stratiformis'], ['sp:und', 'undulatus'], ['view:side', 'From the side'], ['view:above', 'From above']],
    x: 'Cirrocumulus: high, thin, small grains without shading. Do not confuse it with altocumulus, which has shading.',
    q: { q: 'Which feature separates cirrocumulus from altocumulus?', a: ['Its elements are smaller than 1° and have no shading', 'It has a halo', 'It gives continuous rain', 'Its base is below 6,500 ft'], c: 0, why: 'Cc is higher and thinner, so its grains look tiny and evenly white.' } },
  { t: 'Cirrostratus and the halo', s: 'A ring around the sun', labels: ['22° halo', 'Sun'],
    set: { mode: 'atlas', view: 'ground', g: 'cs', sp: 'neb' },
    b: `<p><b>Cirrostratus (Cs)</b> is a thin whitish veil. It can cover the whole sky, and objects on the ground still cast shadows.</p>
<p>Its hexagonal ice crystals bend the light by about <b>22°</b>. This makes a bright ring around the sun, the <b>halo</b>, with a red inner edge.</p>
<ul><li>22° is about one hand span at arm’s length.</li><li>No halo in altostratus: this is the best way to tell them apart.</li></ul>`,
    acts: [['sp:neb', 'nebulosus'], ['sp:fib', 'fibratus'], ['go:as.tra', 'Compare: altostratus'], ['go:cs.neb', 'Back to the halo'], ['view:side', 'From the side']],
    x: 'Halo = ice crystals = cirrostratus. Often it means a warm front is approaching.',
    q: { q: 'You see a halo around the sun. Which cloud is it?', a: ['Cirrostratus', 'Altostratus', 'Stratus', 'Altocumulus'], c: 0, why: 'The 22° halo needs a thin veil of ice crystals.' } },

  { g: 'Middle clouds' },
  { t: 'Altocumulus', s: 'Rolls and flakes with shading', labels: ['Altocumulus'],
    set: { mode: 'atlas', view: 'ground', g: 'ac', sp: 'str' },
    b: `<p><b>Altocumulus (Ac)</b> is a sheet of white and grey <b>flakes or rolls</b> with shaded parts. It consists mostly of water droplets, and these are often <b>supercooled</b>.</p>
<p>Near the sun a thin part can show a small coloured <b>corona</b>. Streaks of rain that evaporate below it are called <b>virga</b>.</p>
<ul><li>Light to moderate icing and turbulence.</li></ul>`,
    acts: [['sp:str', 'stratiformis'], ['view:side', 'From the side'], ['view:above', 'From above'], ['low:1', 'Evening light'], ['low:0', 'Daylight']],
    x: 'Altocumulus usually contains supercooled droplets, so expect light to moderate icing.',
    q: { q: 'What are the particles in a typical altocumulus?', a: ['Water droplets, often supercooled', 'Hailstones', 'Ice crystals only', 'Large raindrops'], c: 0, why: 'Ac is almost always made of droplets, although its temperature is often below 0 °C.' } },
  { t: 'Castellanus', s: 'Little towers in the morning', labels: ['Turrets'],
    set: { mode: 'atlas', view: 'side', g: 'ac', sp: 'cas' },
    b: `<p><b>Altocumulus castellanus</b> grows <b>turrets</b> from a common flat base, like the battlements of a castle.</p>
<p>They show that the air in the middle level is <b>unstable</b>. When the ground heats up in the afternoon, <b>thunderstorms</b> can follow.</p>
<ul><li>Castellanus in the morning: check the forecast for CB again.</li></ul>`,
    acts: [['sp:cas', 'castellanus'], ['sp:str', 'Compare: stratiformis'], ['view:ground', 'From the ground'], ['view:side', 'From the side']],
    x: 'Ac castellanus = instability at medium level = possible thunderstorms later in the day.',
    q: { q: 'What does altocumulus castellanus in the morning point to?', a: ['Instability aloft and possible thunderstorms', 'Stable high pressure', 'Fog at noon', 'A mountain wave'], c: 0, why: 'The turrets are small convection at medium level.' } },
  { t: 'Lenticularis', s: 'Mountain waves made visible', labels: ['Lens', 'Wind'],
    set: { mode: 'atlas', view: 'side', g: 'ac', sp: 'len' },
    b: `<p>Strong wind across a mountain range makes <b>standing waves</b> behind it. Air rises into each crest, a cloud forms, and in the descent it evaporates again.</p>
<p>So the smooth <b>lens</b> stays in place while the <b>wind</b> blows through it.</p>
<ul><li>Inside the wave the air can be smooth, with strong up and down draughts.</li><li>Below it, in the <b>rotor</b>, turbulence can be severe.</li></ul>`,
    acts: [['view:side', 'From the side'], ['view:ground', 'From the ground'], ['low:1', 'Evening light'], ['low:0', 'Daylight']],
    x: 'Lenticular clouds indicate mountain waves. Expect severe turbulence in the rotor zone below the wave crests.',
    q: { q: 'What do altocumulus lenticularis clouds tell the pilot?', a: ['Mountain waves are present', 'The air is calm at all levels', 'A cold front has passed', 'The icing level is at the ground'], c: 0, why: 'The lenses mark the crests of standing lee waves.' } },
  { t: 'Altostratus', s: 'Sun behind ground glass', labels: ['Sun'],
    set: { mode: 'atlas', view: 'ground', g: 'as', sp: 'tra' },
    b: `<p><b>Altostratus (As)</b> is a grey or bluish sheet without shape. Where it is thin, the <b>sun</b> shines through <b>as through ground glass</b>. There is no halo, and objects cast no shadow.</p>
<p>It is thousands of feet thick and covers large areas, typically ahead of a <b>warm front</b>. Light continuous rain or snow can fall from it.</p>
<ul><li>Translucidus: the sun is visible. Opacus: it is hidden.</li><li>Icing generally light, turbulence weak.</li></ul>`,
    acts: [['sp:tra', 'translucidus'], ['sp:opa', 'opacus'], ['go:cs.neb', 'Compare: cirrostratus'], ['go:as.tra', 'Back'], ['view:side', 'From the side']],
    x: 'Altostratus: grey sheet, sun as through ground glass, no halo, light continuous precipitation.',
    q: { q: 'Through a grey uniform sheet the sun looks as if seen through ground glass, without a halo. Which cloud is it?', a: ['Altostratus', 'Cirrostratus', 'Nimbostratus', 'Cirrocumulus'], c: 0, why: 'Cs shows a halo, Ns hides the sun completely.' } },
  { t: 'Nimbostratus', s: 'The rain cloud', labels: ['Rain', 'Pannus'],
    set: { mode: 'atlas', view: 'ground', g: 'ns', sp: 'pra' },
    b: `<p><b>Nimbostratus (Ns)</b> is a thick, dark grey layer that hides the sun. <b>Rain</b> or snow falls continuously for hours and blurs the base.</p>
<p>Ragged shreds called <b>pannus</b> often drift below it. They can merge and lower the cloud base quickly.</p>
<ul><li>Moderate icing over a deep layer, severe with supercooled rain.</li><li>Visibility inside is often less than 50 m.</li></ul>`,
    acts: [['sp:pra', 'Steady rain'], ['sp:pan', 'With pannus'], ['view:side', 'Edge from the side'], ['view:above', 'From above']],
    x: 'Continuous moderate rain comes from nimbostratus. Showers come from cumulus congestus and cumulonimbus.',
    q: { q: 'Which cloud gives continuous rain over a large area?', a: ['Nimbostratus', 'Cumulus mediocris', 'Cirrostratus', 'Altocumulus'], c: 0, why: 'Ns is thick and forms by slow lifting, for example at a warm front.' } },

  { g: 'Low clouds' },
  { t: 'Stratocumulus', s: 'The most common cloud', labels: ['Stratocumulus'],
    set: { mode: 'atlas', view: 'ground', g: 'sc', sp: 'str' },
    b: `<p><b>Stratocumulus (Sc)</b> is a low layer of <b>lumps or rolls</b>, grey below and white on top. The elements look wider than 5°.</p>
<p>It often forms under an <b>inversion</b>: turbulence mixes the air below, and the inversion stops the clouds from growing.</p>
<ul><li>Typical thickness: 500 to 1,000 m.</li><li>In winter expect icing. Above the layer it is smooth and sunny.</li></ul>`,
    acts: [['sp:str', 'With gaps'], ['sp:und', 'Rolls'], ['sp:opa', 'Closed'], ['view:above', 'From above'], ['view:ground', 'From the ground']],
    x: 'Stratocumulus: low, lumpy layer. Light to moderate turbulence and rime icing, little or no precipitation.',
    q: { q: 'What usually limits the top of a stratocumulus layer?', a: ['An inversion', 'The tropopause', 'The ground', 'The jet stream'], c: 0, why: 'Below an inversion the air is mixed, above it the air is warmer and stable.' } },
  { t: 'Stratus', s: 'Low, grey and dangerous for VFR', labels: ['Hills in cloud'],
    set: { mode: 'atlas', view: 'ground', g: 'st', sp: 'neb' },
    b: `<p><b>Stratus (St)</b> is a grey, uniform layer with a very <b>low base</b>, here about 600 ft above the ground. <b>Hills disappear in cloud.</b></p>
<p>It is thin, often only 1,000 ft. It forms by cooling of moist air or when <b>fog lifts</b>. At most <b>drizzle</b> or snow grains fall from it.</p>
<ul><li>Fractus: ragged shreds under rain clouds or when stratus breaks up.</li></ul>`,
    acts: [['sp:neb', 'nebulosus'], ['sp:fra', 'fractus'], ['view:above', 'From above'], ['view:side', 'From the side'], ['view:ground', 'From the ground']],
    x: 'Drizzle comes from stratus. Low ceiling and hidden hills make it a main hazard for VFR flights.',
    q: { q: 'Which precipitation is typical of stratus?', a: ['Drizzle', 'Hail', 'Heavy showers', 'Continuous heavy rain'], c: 0, why: 'The layer is thin and has weak vertical motion, so drops stay small.' } },
  { t: 'Cumulus', s: 'From fair weather to TCU', labels: ['Cumulus', 'Flat base', 'Towering cumulus'],
    set: { mode: 'atlas', view: 'ground', g: 'cu', sp: 'med' },
    b: `<p><b>Cumulus (Cu)</b> grows from rising warm air. The <b>flat base</b> marks the condensation level, the top is like a cauliflower with <b>sharp edges</b>.</p>
<p><b>Humilis</b> is wider than tall, <b>mediocris</b> about as tall as wide, <b>congestus</b> is a tower. A METAR calls it <b>TCU</b>, towering cumulus.</p>
<ul><li>Turbulence below and inside grows with the height of the cloud.</li><li>Congestus brings showers and severe icing above the freezing level.</li></ul>`,
    acts: [['sp:hum', 'humilis'], ['sp:med', 'mediocris'], ['sp:con', 'congestus (TCU)'], ['view:side', 'From the side'], ['view:ground', 'From the ground']],
    x: 'Fly above fair-weather cumulus for a smooth ride. Cumulus congestus is reported as TCU.',
    q: { q: 'What does TCU in a METAR mean?', a: ['Cumulus congestus of great vertical extent', 'Thin cirrus', 'Turbulence in clear air', 'Thunderstorm with hail'], c: 0, why: 'TCU stands for towering cumulus.' } },

  { g: 'The most dangerous one' },
  { t: 'Cumulonimbus', s: 'When the top turns to ice', labels: ['Anvil', 'Heavy rain'],
    set: { mode: 'atlas', view: 'side', g: 'cb', sp: 'cap' },
    b: `<p><b>Cumulonimbus (Cb)</b> reaches from the low level to the tropopause. Congestus becomes Cb when the top <b>freezes</b> and loses its sharp edge.</p>
<p><b>Calvus</b> has a smooth, rounded top. <b>Capillatus</b> has a fibrous top, often the <b>anvil</b>, spread by the wind under the tropopause.</p>
<ul><li>The anvil points downwind and shows where the storm moves.</li><li>Only Cb brings thunder and hail.</li></ul>`,
    acts: [['go:cu.con', 'Before: congestus'], ['go:cb.cal', 'calvus'], ['go:cb.cap', 'capillatus'], ['view:ground', 'From the ground'], ['view:side', 'From the side']],
    x: 'Severe turbulence, severe icing, hail, lightning and windshear: never fly into or below a Cb.',
    q: { q: 'Congestus turns into cumulonimbus. What changes first?', a: ['The top freezes and becomes smooth or fibrous', 'The base rises above 6,500 ft', 'The cloud stops growing', 'A halo appears'], c: 0, why: 'Ice formation at the top is the mark of cumulonimbus calvus and capillatus.' } },
  { t: 'Mamma', s: 'Pouches under the anvil', labels: ['Mamma', 'Anvil'],
    set: { mode: 'atlas', view: 'under', g: 'cb', sp: 'mam', low: 1 },
    b: `<p><b>Mamma</b> are pouches that hang from the underside of the <b>anvil</b>. Cold air with ice crystals sinks out of it.</p>
<p>They show a strong thunderstorm nearby. The air around and below an anvil can be severely turbulent.</p>
<ul><li>Avoid severe storms by at least 20 NM.</li><li>Do not fly below the anvil: hail can fall from it.</li></ul>`,
    acts: [['view:under', 'Below the anvil'], ['view:side', 'From the side'], ['low:0', 'Daylight'], ['low:1', 'Evening light']],
    x: 'Mamma indicate a mature, strong Cb. Severe turbulence is possible even outside the cloud.',
    q: { q: 'On which cloud are mamma a warning of severe weather?', a: ['Cumulonimbus', 'Cirrocumulus', 'Stratus', 'Cirrostratus'], c: 0, why: 'They hang from the anvil of a strong thunderstorm.' } },

  { g: 'Flying through' },
  { t: 'Three layers in one climb', s: 'From 2,300 ft to FL 350', labels: ['A321neo'],
    set: { mode: 'fly', view: 'chase', tour: true, t: 0 },
    b: `<p>An <b>A321neo</b> climbs through <b>stratocumulus</b>, <b>altocumulus</b> and <b>cirrostratus</b>. Compare how each one looks from below, inside and above.</p>
<p>Water clouds have sharp edges and take all visibility. In the ice veil you still see far.</p>
<ul><li>Watch height, temperature, visibility and icing in the values.</li></ul>`,
    acts: [['t:0', 'Start'], ['t:13', 'Stratocumulus'], ['t:37', 'Altocumulus'], ['t:76', 'Cirrostratus'], ['view:cockpit', 'Pilot’s view'], ['view:chase', 'Behind the aircraft']],
    x: 'Water droplets: sharp outline, poor visibility. Ice crystals: soft, fibrous outline, better visibility.',
    q: { q: 'How do ice clouds differ from water clouds in flight?', a: ['Soft outline and better visibility inside', 'Sharper outline and no visibility', 'They always bring hail', 'They are always turbulent'], c: 0, why: 'Ice crystals are fewer and larger than droplets, so light passes more easily.' } },
  { t: 'Icing', s: 'Supercooled water needed', labels: ['A321neo'],
    set: { mode: 'fly', view: 'chase', g: 'sc', sp: 'str', cold: true, t: 0 },
    b: `<p>Ice builds up only when the cloud is <b>below 0 °C</b> and still holds <b>liquid droplets</b>. On this winter day the stratocumulus is at about −10 °C.</p>
<p>In summer the same cloud is above freezing and harmless. In cirrus there is no liquid water left, so there is little icing.</p>
<ul><li>Layer clouds: small droplets, <b>rime ice</b>, light to moderate.</li><li>Cu congestus and Cb: large drops, <b>clear ice</b>, severe between 0 and −20 °C.</li></ul>`,
    acts: [['cold:1', 'Winter'], ['cold:0', 'Summer'], ['fly:ns.pra', 'Nimbostratus'], ['fly:ci.fib', 'Cirrus'], ['fly:sc.str', 'Stratocumulus']],
    x: 'Most severe icing: Cu congestus and Cb, 0 to −20 °C. Leave a stratiform cloud by changing level.',
    q: { q: 'In which cloud is severe clear icing most likely?', a: ['Cumulus congestus just above the freezing level', 'Cirrus', 'Cirrostratus', 'Stratus at +5 °C'], c: 0, why: 'Strong updraughts carry many large supercooled drops.' } },
  { t: 'Turbulence', s: 'Heaps shake, layers do not', labels: ['A321neo'],
    set: { mode: 'fly', view: 'chase', g: 'cu', sp: 'med', t: 0 },
    b: `<p>Turbulence comes from vertical motion. In <b>heap clouds</b> strong up and down draughts lie side by side. In <b>layer clouds</b> the air rises slowly over a large area.</p>
<p>Here the aircraft flies through a row of <b>cumulus mediocris</b>. Every cloud gives a bump.</p>
<ul><li>Humilis: light. Mediocris: moderate. Congestus and Cb: severe.</li><li>Smooth air: above the tops of cumulus and in cirrostratus.</li></ul>`,
    acts: [['fly:cu.med', 'Cumulus'], ['fly:as.opa', 'Altostratus'], ['view:cockpit', 'Pilot’s view'], ['view:chase', 'Behind the aircraft'], ['view:wide', 'From the side']],
    x: 'Unstable air: Cu, Cb, turbulence, showers, good visibility outside. Stable air: St, As, Ns, smooth, continuous precipitation, poor visibility.',
    q: { q: 'Which pair of clouds is typical of stable air?', a: ['Stratus and altostratus', 'Cumulus congestus and cumulonimbus', 'Cumulus and altocumulus castellanus', 'Cumulonimbus and cumulus'], c: 0, why: 'Layer clouds form when stable air is lifted slowly or cooled.' } },
  { t: 'Why nobody flies through a Cb', s: 'Only in this model', labels: ['A321neo'],
    set: { mode: 'fly', view: 'wide', g: 'cb', sp: 'cap', t: 0 },
    b: `<p>This flight is <b>forbidden in real life</b>. At 17,000 ft the tower holds updraughts of more than 3,000 ft/min, supercooled water, hail and lightning.</p>
<p>The values show what to expect: <b>severe turbulence</b>, <b>severe icing</b> and almost no visibility.</p>
<ul><li>Go around by at least 20 NM when the storm is severe, best on the upwind side.</li><li>Your weather radar shows the rain, not the turbulence around it.</li></ul>`,
    acts: [['t:0', 'Start'], ['t:50', 'Inside the tower'], ['view:wide', 'From the side'], ['view:cockpit', 'Pilot’s view'], ['view:chase', 'Behind the aircraft']],
    x: 'Avoid Cb laterally, preferably upwind. Do not fly under the anvil or between two close cells.',
    q: { q: 'How do you avoid a severe thunderstorm en route?', a: ['Pass at least 20 NM away, preferably on the upwind side', 'Fly through quickly at high speed', 'Pass closely below the base', 'Fly under the anvil'], c: 0, why: 'Hail and turbulence reach far downwind and below the anvil.' } },

  { g: 'Clouds in practice' },
  { t: 'A warm front arrives', s: 'Ci, Cs, As, Ns in this order', labels: ['Fall streak', '22° halo', 'Sun', 'Rain'],
    set: { mode: 'atlas', view: 'ground', g: 'ci', sp: 'fib' },
    b: `<p>Ahead of a <b>warm front</b> the clouds come lower and thicker in a fixed order: <b>cirrus</b>, <b>cirrostratus</b> with a halo, <b>altostratus</b>, then <b>nimbostratus</b> with rain.</p>
<p>From the first cirrus to the rain it often takes <b>12 to 24 hours</b>. Use the buttons as a clock.</p>
<ul><li>A cold front brings cumulus and cumulonimbus instead.</li></ul>`,
    acts: [['go:ci.fib', '1 · Cirrus'], ['go:cs.neb', '2 · Cirrostratus'], ['go:as.tra', '3 · Altostratus'], ['go:ns.pan', '4 · Nimbostratus']],
    x: 'Warm front sequence: Ci, Cs, As, Ns, with stratus in the rain.',
    q: { q: 'What is the usual cloud sequence ahead of a warm front?', a: ['Ci, Cs, As, Ns', 'Cu, Cb, Ci, St', 'Ns, As, Cs, Ci', 'Sc, Ac, Cc, Cb'], c: 0, why: 'The frontal surface slopes, so the high clouds arrive first.' } },
  { t: 'Clouds in the METAR', s: 'Only two types are named', labels: ['Cumulonimbus', 'Cumulus'],
    set: { mode: 'levels', view: 'lowv' },
    b: `<p>A METAR gives <b>amount and height of the base</b>, for example <b>SCT030</b>: 3 to 4 eighths at 3,000 ft above the aerodrome.</p>
<p>The cloud type is added only for <b>CB</b> and <b>TCU</b>: <b>FEW025CB</b>. For all other clouds you must infer the type from the weather.</p>
<ul><li>FEW 1–2, SCT 3–4, BKN 5–7, OVC 8 oktas.</li><li>Rain without showers and OVC: think of nimbostratus. Drizzle and OVC005: stratus.</li></ul>`,
    acts: [['go:cb.cap', 'CB'], ['go:cu.con', 'TCU'], ['go:st.neb', 'DZ OVC006'], ['go:ns.pra', 'RA OVC015']],
    x: 'CB and TCU are the only cloud types in a METAR. Heights are above aerodrome level.',
    q: { q: 'Which cloud types does a METAR name?', a: ['CB and TCU', 'All ten genera', 'CB and NS', 'Only CI'], c: 0, why: 'These two matter most for safety, so they are added to the cloud group.' } },
  { t: 'Name that cloud', s: 'Your turn', labels: [],
    set: { mode: 'identify', view: 'ground' },
    b: `<p>Look around, measure and decide. Ask yourself:</p>
<ul><li><b>Shape</b>: threads, veil, grains, layer or heap?</li><li><b>Sun</b>: halo, ground glass or hidden?</li><li><b>Size</b>: under 1°, up to 5° or wider?</li><li><b>Rain</b>: none, drizzle, steady or shower?</li></ul>
<ul><li>Drag the picture to look around.</li><li>The Identify tab counts your score.</li></ul>`,
    acts: [['tab:identify', 'Start the test'], ['ring:1', 'Show the circles'], ['ring:0', 'Hide the circles']],
    x: 'First the level, then the shape, then sun and precipitation. This order works for every exam picture.',
    q: { q: 'A grey layer hides the sun, and it has rained steadily for hours. Which cloud is it?', a: ['Nimbostratus', 'Altocumulus', 'Cumulonimbus', 'Cirrostratus'], c: 0, why: 'Steady rain and no sun: nimbostratus. A Cb gives showers.' } },
];
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'wolkenatlas', open: openLesson, act, isActive }); }
function openLesson(k) { const s = LESSONS.filter(l => l.t)[k].set; Object.assign(S, DEF); for (const n in DEF) if (s[n] !== undefined) S[n] = s[n]; if (s.g && !s.sp) S.sp = firstSp(s.g); S.t = s.t || 0; S.play = true; setMode(s.mode, s.view); }
// Knöpfe: «go:Gattung.Art» zeigt eine Wolke im Atlas, «fly:Gattung.Art» den Flug hindurch
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), [a, b] = v.split('.');
  if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'view') { go(v); syncUi(); return; }
  if (k === 'go') { S.g = a; S.sp = b || firstSp(a); S.tour = false; if (S.mode !== 'atlas') setMode('atlas', a === 'cb' ? 'side' : 'ground'); else go(S.view === 'under' ? 'side' : S.view, true); }
  else if (k === 'fly') { S.g = a; S.sp = b || firstSp(a); S.tour = false; S.t = 0; S.play = true; if (S.mode !== 'fly') setMode('fly'); else go(S.view, true); }
  else if (k === 'tour') { S.tour = true; S.t = 0; S.play = true; if (S.mode !== 'fly') setMode('fly'); else go(S.view, true); }
  else if (k === 'sp') { S.sp = v; if (S.view === 'under') S.view = 'side'; go(S.view); } else if (k === 't') { S.t = +v; S.play = true; } else if (k === 'lat') { S.lat = v; if (S.mode !== 'levels') setMode('levels'); else go(S.view); }
  else if (k === 'ring' || k === 'cold') S[k] = v === '1'; else if (k === 'low') S.low = +v; syncUi();
}
function isActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'view') return S.view === v; if (k === 'go') return S.mode === 'atlas' && v === S.g + '.' + S.sp; if (k === 'fly') return S.mode === 'fly' && !S.tour && v === S.g + '.' + S.sp; if (k === 'tour') return S.tour;
  if (k === 'sp') return S.sp === v; if (k === 'lat') return S.lat === v; if (k === 'ring' || k === 'cold') return S[k] === (v === '1'); if (k === 'low') return S.low === +v; return false;
}
