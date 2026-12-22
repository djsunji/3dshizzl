// Lektionen: Watch · Try it · Exam tip · Question. «set» stellt Reiter, Szene, Zeit und Ansicht ein.
// Inhalt nach den EASA-Lernzielen 050 (Meteorologie: Entstehung und Arten des Niederschlags); Definitionen nach dem WMO-Wolkenatlas.
const LESSONS = [
  { g: 'From vapour to droplet' },
  { t: 'Cloud droplets need a nucleus', s: 'Salt, dust and smoke', labels: ['Salt', 'Cloud droplet', 'Water vapour'], set: { mode: 'growth', ms: 'nuclei', view: 'all' },
    b: `<p>Air rises and cools until it is <b>saturated</b>. The vapour condenses on tiny particles: <b>condensation nuclei</b> such as sea salt, dust and smoke.</p><p>There are plenty of them near the ground, so a cloud forms almost exactly at 100 % relative humidity.</p>
<ul><li>Follow the salt crystal in front: first a grain, then a droplet.</li><li>Particles that attract no water stay small and form haze.</li></ul>`,
    acts: [['view:near', 'One nucleus'], ['view:all', 'Overview'], ['t:0', 'Dry air'], ['t:5', 'Saturation'], ['t:20', 'Cloud']],
    x: 'Condensation nuclei (salt, dust, smoke) let vapour condense at about 100 % relative humidity.',
    q: { q: 'What do water vapour molecules need to form cloud droplets at about 100 % relative humidity?', a: ['Condensation nuclei', 'Ice crystals', 'Strong wind', 'A temperature below 0 °C'], c: 0, why: 'Salt, dust and smoke particles give the vapour a surface to condense on. Without them the air would have to be far above 100 %.' } },
  { t: 'Why a cloud does not fall', s: 'Sizes and fall speeds', labels: ['Cloud droplet', 'Drizzle', 'Raindrop', 'Large'], set: { mode: 'growth', ms: 'size', view: 'all' },
    b: `<p>A typical cloud droplet measures <b>0.02 mm</b> and falls at about 1 cm/s. The weakest updraught holds it up.</p><p>A raindrop of 2 mm falls at <b>6.5 m/s</b>. It holds the water of about <b>one million</b> cloud droplets.</p>
<ul><li>Drizzle drops: below 0.5 mm.</li><li>Raindrops: 0.5 mm or more, up to about 6 mm.</li></ul>`,
    acts: [['view:all', 'All drops'], ['view:near', 'The smallest']],
    x: 'Cloud droplet about 0.02 mm, drizzle below 0.5 mm, rain above 0.5 mm. The larger the drop, the faster it falls.',
    q: { q: 'What is the approximate diameter of a typical cloud droplet?', a: ['0.02 mm', '0.5 mm', '2 mm', '5 mm'], c: 0, why: 'About 0.02 mm (20 µm). Drops of 0.2 to 0.5 mm are drizzle, larger ones are rain.' } },
  { t: 'Condensation alone is too slow', s: 'Fast at first, then it fades', labels: ['Cloud droplet'], set: { mode: 'growth', ms: 'nuclei', view: 'near', t: 7 },
    b: `<p>A droplet reaches 0.02 mm within minutes. But the bigger it is, the slower its radius grows.</p><p>To reach raindrop size by condensation alone it would need <b>weeks</b>. Real showers form in less than an hour, so another process must take over.</p>
<ul><li>Two processes do the job: <b>coalescence</b> and the <b>ice-crystal process</b>.</li><li>The chart in the Growth tab compares condensation with coalescence.</li></ul>`,
    acts: [['tab:growth', 'Open the chart'], ['t:7', '3 min'], ['t:14', '10 min'], ['t:24', '20 min']],
    x: 'Condensation produces cloud droplets, not raindrops. Precipitation needs coalescence or the ice-crystal process.',
    q: { q: 'Why does condensation alone not produce rain?', a: ['The growth of the droplets becomes too slow', 'The droplets always freeze first', 'There are too few condensation nuclei', 'The droplets evaporate at 100 % humidity'], c: 0, why: 'A droplet needs about 100 times the diameter to become a raindrop. By condensation that takes weeks.' } },

  { g: 'Rain without ice' },
  { t: 'Collision and coalescence', s: 'Large drops sweep up small ones', labels: ['Collector', 'Cloud droplets'], set: { mode: 'growth', ms: 'coal', coal: 'large', view: 'all' },
    b: `<p>Droplets of different size fall at different speeds. A large one catches up with small ones: they <b>collide</b> and merge. This is <b>coalescence</b>.</p><p>The larger the collector, the faster it falls and the more it hits. Growth speeds up like a chain reaction.</p>
<ul><li>The camera falls with the collector, and the view zooms out as it grows. The scale shows it.</li></ul>`,
    acts: [['t:0', 'Start'], ['t:20', 'Halfway'], ['t:38', 'Raindrop'], ['view:near', 'Impact']],
    x: 'Coalescence: droplets of different size collide and merge. It works best in deep clouds with high water content and strong updraughts.',
    q: { q: 'What is coalescence?', a: ['The merging of water droplets that collide', 'The freezing of supercooled droplets on ice', 'The growth of ice crystals from vapour', 'The evaporation of rain below the cloud'], c: 0, why: 'Droplets with different fall speeds collide and merge into larger ones.' } },
  { t: 'Too small to collide', s: 'Why some clouds never rain', labels: ['Collector', 'Air flows'], set: { mode: 'growth', ms: 'coal', coal: 'small', view: 'all' },
    b: `<p>Around a very small drop the tiny droplets follow the air and <b>slip past</b>. Only above a diameter of about <b>0.04 mm</b> does it hit often enough.</p><p>In a cloud with many equally small droplets nothing happens. A few larger ones have to start it.</p>
<ul><li>Air over the sea has few, large nuclei: larger droplets, rain comes easily.</li><li>Air over land has many small nuclei: small droplets, rain comes late.</li></ul>`,
    acts: [['coal:small', 'Small collector'], ['coal:large', 'Growing collector'], ['view:near', 'Close up']],
    x: 'Coalescence needs droplets of different size. A narrow range of small droplets hardly produces rain.',
    q: { q: 'Which condition favours coalescence?', a: ['Droplets of different size', 'Droplets of exactly the same size', 'A cloud only 500 ft thick', 'A temperature below −40 °C'], c: 0, why: 'Different sizes mean different fall speeds, and only then do droplets catch up with each other.' } },
  { t: 'Rain from a warm cloud', s: 'Typical of the tropics', labels: ['Updraught', 'Raindrop', 'Cloud'], set: { mode: 'cloud', cloud: 'warm', view: 'all' },
    b: `<p>In the tropics the 0 °C level is near <b>16,000 ft</b>. A whole cumulus can stay below it. It contains no ice, yet it rains: by coalescence alone.</p><p>The updraught carries the droplet up while it grows. When it falls faster than the air rises, it comes down and collects even more.</p>
<ul><li>In middle latitudes warm clouds are thin and give drizzle at most.</li></ul>`,
    acts: [['t:0', 'At the base'], ['t:18', 'Rising'], ['t:28', 'Falling'], ['view:near', 'Follow the drop']],
    x: 'Clouds that stay warmer than 0 °C can only give rain by coalescence. Important in the tropics.',
    q: { q: 'A tropical cumulus has its top below the 0 °C level and gives a shower. Which process made the rain?', a: ['Coalescence', 'The Bergeron-Findeisen process', 'Riming', 'Deposition on ice crystals'], c: 0, why: 'No part of the cloud is below 0 °C, so there is no ice.' } },
  { t: 'The shape of a raindrop', s: 'No teardrop, and never above 6 mm for long', labels: ['Flat', 'Bag', 'Many'], set: { mode: 'growth', ms: 'shape', view: 'all', dia: 0 },
    b: `<p>Small drops are <b>round</b>. From about 2 mm the air presses the underside flat, like a bun. A teardrop shape does not exist.</p><p>Above about <b>6 mm</b> the air blows the drop up like a bag and it bursts. That limits the size and the fall speed: about <b>9 m/s</b>.</p>`,
    acts: [['dia:1', '1 mm'], ['dia:3', '3 mm'], ['dia:5', '5 mm'], ['dia:0', 'Until it bursts']],
    x: 'Raindrops reach about 6 mm at most. Larger ones break up. Maximum fall speed about 9 m/s.',
    q: { q: 'Why are there no raindrops of 10 mm?', a: ['They break up while falling', 'They freeze at once', 'The cloud does not contain enough water', 'They fall too slowly to reach the ground'], c: 0, why: 'The air pressure on the underside overcomes the surface tension, and the drop bursts.' } },

  { g: 'The ice-crystal process' },
  { t: 'Ice and water side by side', s: 'Supercooled droplets, few crystals', labels: ['Ice crystal', 'Supercooled'], set: { mode: 'growth', ms: 'berg', bt: -15, view: 'all', t: 0 },
    b: `<p>Cloud droplets do not freeze at 0 °C. Freezing needs <b>ice nuclei</b>, and they are rare. So droplets stay liquid far below zero: <b>supercooled</b>.</p><p>From 0 to about −20 °C a cloud is a mixture of many supercooled droplets and a few ice crystals.</p>
<ul><li>Near −40 °C droplets freeze without a nucleus.</li><li>Ice nuclei are far rarer than condensation nuclei.</li></ul>`,
    acts: [['view:near', 'The crystal'], ['view:all', 'Overview']],
    x: 'Supercooled droplets exist between 0 °C and about −40 °C. Below that a cloud is all ice.',
    q: { q: 'Down to which temperature can cloud droplets stay liquid?', a: ['About −40 °C', '0 °C', '−4 °C', 'About −70 °C'], c: 0, why: 'Without an ice nucleus a droplet stays supercooled down to about −40 °C.' } },
  { t: 'The Bergeron-Findeisen process', s: 'The crystal grows, the droplets shrink', labels: ['Ice crystal', 'Water vapour', 'Supercooled'], set: { mode: 'growth', ms: 'berg', bt: -15, view: 'all', t: 0 },
    b: `<p>Below 0 °C the saturation vapour pressure over <b>ice</b> is <b>lower</b> than over <b>water</b>. Air that is just saturated over water is supersaturated over ice, at −15 °C by about <b>16 %</b>.</p><p>So vapour settles on the crystal. The air dries, the droplets <b>evaporate</b>, and the crystal keeps growing at their expense.</p>
<ul><li>The difference is largest near <b>−12 °C</b>.</li><li>At −2 °C hardly anything happens.</li></ul>`,
    acts: [['bt:-15', '−15 °C'], ['bt:-7', '−7 °C'], ['bt:-2', '−2 °C'], ['bt:-30', '−30 °C'], ['t:0', 'Start'], ['t:14', 'Halfway'], ['t:29', 'End']],
    x: 'Saturation vapour pressure over ice is lower than over water. Ice crystals grow, supercooled droplets evaporate. Most rain in middle latitudes starts this way.',
    q: { q: 'Why do ice crystals grow at the expense of supercooled droplets?', a: ['The saturation vapour pressure over ice is lower than over water', 'The saturation vapour pressure over ice is higher than over water', 'Ice crystals fall faster than droplets', 'Ice crystals are warmer than the droplets'], c: 0, why: 'Air saturated over water is supersaturated over ice. Vapour settles on the ice, and the droplets evaporate.' } },
  { t: 'Temperature shapes the crystal', s: 'Plates, needles, stars', labels: ['Thin', 'Needles', 'Plates', 'Dendrites', 'Columns'], set: { mode: 'growth', ms: 'habit', hab: 'dendrite', view: 'all' },
    b: `<p>Every snow crystal has <b>six-fold symmetry</b>. Its shape tells you the temperature where it grew.</p><p>The well-known stars, <b>dendrites</b>, grow between −12 and −18 °C, where the vapour surplus is large.</p>
<ul><li>Tap a crystal to look at it.</li></ul>`,
    acts: [['hab:plate', 'Plate'], ['hab:needle', 'Needle'], ['hab:dendrite', 'Dendrite'], ['hab:column', 'Column'], ['view:all', 'All shapes']],
    x: 'Dendrites (stars) form at around −15 °C, needles at around −5 °C.',
    q: { q: 'At which temperature do star-shaped crystals (dendrites) mainly form?', a: ['Around −15 °C', 'Around −1 °C', 'Around −5 °C', 'Around −40 °C'], c: 0, why: 'Between about −12 and −18 °C growth is fastest at the tips, and branches form.' } },
  { t: 'Crystals become snowflakes', s: 'Aggregation near 0 °C', labels: ['Dendrite', 'Snowflake'], set: { mode: 'growth', ms: 'aggr', view: 'all' },
    b: `<p>Falling crystals bump into each other. Dendrites <b>hook together</b>. Just below 0 °C a thin film of water also makes them sticky.</p><p>So large flakes fall at temperatures <b>near 0 °C</b>. In severe cold the snow is fine.</p>
<ul><li>Even large flakes fall at only about 1 m/s.</li></ul>`,
    acts: [['t:3', '2 crystals'], ['t:12', '5 crystals'], ['t:24', 'Snowflake'], ['view:near', 'Close']],
    x: 'Large snowflakes: temperature near 0 °C. Fine dry snow: well below 0 °C.',
    q: { q: 'When do the largest snowflakes fall?', a: ['At temperatures near 0 °C', 'At −30 °C', 'Only from cumulonimbus', 'Only at night'], c: 0, why: 'Near 0 °C the crystals are slightly wet and stick together.' } },
  { t: 'Riming makes graupel', s: 'Droplets freeze on the crystal', labels: ['Supercooled', 'Rime', 'Graupel', 'Ice crystal'], set: { mode: 'growth', ms: 'rime', view: 'all' },
    b: `<p>A crystal falling through many supercooled droplets catches them. They <b>freeze on contact</b>. Layer by layer the star disappears under white rime.</p><p>The result is <b>graupel</b>, also called snow pellets: white, soft, 2 to 5 mm.</p>
<ul><li>It needs a lot of supercooled water, so it is typical of <b>cumulus and cumulonimbus</b>.</li><li>METAR code: <b>GS</b>.</li></ul>`,
    acts: [['t:0', 'Crystal'], ['t:12', 'Rimed'], ['t:30', 'Graupel'], ['view:near', 'From below']],
    x: 'Graupel (snow pellets) forms by riming in convective clouds. It is the core of a hailstone.',
    q: { q: 'How does graupel form?', a: ['Supercooled droplets freeze on an ice crystal', 'Raindrops freeze near the ground', 'Snowflakes melt and freeze again', 'Vapour settles on a cold runway'], c: 0, why: 'The crystal collects supercooled droplets, which freeze at once and cover it with rime.' } },
  { t: 'Snow melts into rain', s: 'The bright band', labels: ['Snowflake', 'Wet snow', 'Raindrop'], set: { mode: 'growth', ms: 'melt', view: 'all' },
    b: `<p>Below the 0 °C level the flake melts within about <b>1,000 ft</b> and collapses into a drop. It then falls about seven times faster.</p><p>So most summer rain in middle latitudes started as <b>snow</b> high above.</p>
<ul><li>Large wet flakes give a very strong radar echo: the <b>bright band</b>.</li><li>Expect the heaviest wet snow and icing close to this level.</li></ul>`,
    acts: [['t:2', 'Dry snow'], ['t:10', 'Wet snow'], ['t:22', 'Raindrop'], ['view:near', 'Close']],
    x: 'Snow can reach the ground when the 0 °C level lies up to about 1,000 ft above it.',
    q: { q: 'What causes the bright band on a radar image?', a: ['Melting snowflakes just below the 0 °C level', 'Hail near the cloud top', 'Drizzle below stratus', 'Dry snow at −20 °C'], c: 0, why: 'Melting flakes are still large but covered with water, so they reflect strongly.' } },

  { g: 'In the cloud' },
  { t: 'Steady rain from nimbostratus', s: 'Wide, slow, for hours', labels: ['Ice crystal', 'Snowflake', '0 °C', 'Raindrop', 'Melting'], set: { mode: 'cloud', cloud: 'ns', view: 'all' },
    b: `<p>In nimbostratus the air rises only a few <b>cm/s</b>, but over a huge area. Crystals form near the top, grow on the way down and melt below the 0 °C level.</p><p>The way down takes about two hours. The rain is <b>steady</b> and lasts for hours.</p>
<ul><li>The line shows the whole way. White: ice, turquoise: melting, blue: rain.</li><li>In winter the 0 °C level is on the ground: it snows.</li></ul>`,
    acts: [['t:0', 'Near the top'], ['t:18', 'Snowflake'], ['t:33', 'Rain'], ['view:near', 'Follow it'], ['view:zero', 'Melting layer']],
    x: 'Stratiform cloud (Ns, As): widespread, continuous precipitation, light to moderate, drops of medium size.',
    q: { q: 'Which cloud typically gives continuous rain?', a: ['Nimbostratus', 'Cumulonimbus', 'Cirrus', 'Altocumulus'], c: 0, why: 'Nimbostratus is deep and wide with slow, steady lifting. Cumulonimbus gives showers.' } },
  { t: 'Showers from cumulonimbus', s: 'Strong updraught, short and heavy', labels: ['Updraught', 'Graupel', 'Raindrop', 'Anvil'], set: { mode: 'cloud', cloud: 'cb', w: 20, view: 'all' },
    b: `<p>In a cumulonimbus the air rises at 10 to 40 m/s, hundreds of times faster than in nimbostratus. There is much supercooled water, so particles grow within <b>minutes</b>.</p><p>With 20 m/s only graupel forms here. It melts and falls as large raindrops: a <b>shower</b>.</p>
<ul><li>Showers start and stop suddenly and are often heavy.</li><li>In TAF and METAR: <b>SHRA</b>, <b>SHSN</b>, <b>TSRA</b>.</li></ul>`,
    acts: [['w:20', '20 m/s'], ['w:30', '30 m/s'], ['w:40', '40 m/s'], ['view:near', 'Follow it']],
    x: 'Convective cloud (Cu, Cb): showers with large drops, sudden start and end.',
    q: { q: 'Which precipitation is typical of cumulonimbus?', a: ['Heavy showers with large drops', 'Continuous drizzle', 'Snow grains', 'Steady light rain for many hours'], c: 0, why: 'Strong updraughts carry large drops, and the cells are small and short-lived.' } },
  { t: 'How hail grows', s: 'A long stay in supercooled water', labels: ['Updraught', 'Hailstone', 'Graupel', '0 °C'], set: { mode: 'cloud', cloud: 'cb', w: 40, view: 'all' },
    b: `<p>Graupel gets into a <b>strong updraught</b>. The updraught carries it up and holds it in the zone with much supercooled water. It grows until it falls faster than the air rises.</p><p>With 40 m/s the stone in the model reaches about <b>3 cm</b> and lands at over 70 km/h.</p>
<ul><li>The stronger the updraught, the larger the hail.</li><li>Small stones melt on the way down, large ones do not.</li><li>Hail can also fall in clear air below the anvil.</li></ul>`,
    acts: [['w:25', '25 m/s'], ['w:35', '35 m/s'], ['w:45', '45 m/s'], ['t:12', 'Rising'], ['t:22', 'Near the top'], ['t:34', 'Falling'], ['view:near', 'Follow it']],
    x: 'Hail only comes from cumulonimbus. It needs strong updraughts and much supercooled water. It can damage the aircraft severely.',
    q: { q: 'What is needed for large hailstones?', a: ['Strong updraughts and much supercooled water', 'A strong inversion', 'Slow lifting in stratus', 'Dry air with little moisture'], c: 0, why: 'The updraught must hold the stone in supercooled water long enough. That only happens in cumulonimbus.' } },
  { t: 'A hailstone, cut open', s: 'Clear and opaque layers', labels: ['Opaque', 'Clear', 'Graupel core'], set: { mode: 'growth', ms: 'hail', w: 40, view: 'all' },
    b: `<p>A hailstone has layers like an onion. They tell its way through the cloud.</p><p><b>Opaque</b>: very cold or little water. Droplets freeze at once and trap air. <b>Clear</b>: much water. It spreads first, freezes slowly and the air escapes.</p>
<ul><li>In the middle sits the graupel.</li><li>It is the same difference as between rime ice and clear ice on a wing.</li></ul>`,
    acts: [['t:4', 'Graupel'], ['t:14', 'Growing'], ['t:29', 'Finished'], ['view:near', 'The layers'], ['w:30', '30 m/s'], ['w:45', '45 m/s']],
    x: 'Layers of clear and opaque ice show changing conditions in the cloud.',
    q: { q: 'How does a layer of clear ice form in a hailstone?', a: ['Water spreads over the surface and freezes slowly', 'Droplets freeze at once and trap air', 'Snow crystals stick to the stone', 'Vapour settles on the stone'], c: 0, why: 'With much supercooled water the surface stays wet. The water freezes slowly and without air bubbles.' } },
  { t: 'Drizzle from stratus', s: 'Thin cloud, small drops', labels: ['Drizzle', 'Cloud'], set: { mode: 'cloud', cloud: 'st', view: 'all' },
    b: `<p>Stratus is only some hundred metres thick, with hardly any updraught. Drops have little way to grow and fall out as <b>drizzle</b>: below 0.5 mm, close together.</p><p>Drizzle itself is light, but it comes with a <b>low cloud base</b> and <b>poor visibility</b>.</p>
<ul><li>If the stratus is colder than 0 °C: <b>snow grains</b> (SG) or <b>freezing drizzle</b> (FZDZ).</li></ul>`,
    acts: [['t:0', 'In the cloud'], ['t:18', 'Falling'], ['view:near', 'Follow it']],
    x: 'Drizzle comes from stratus. Drops below 0.5 mm, poor visibility, low ceiling.',
    q: { q: 'Which cloud is typical of drizzle?', a: ['Stratus', 'Cumulonimbus', 'Cirrostratus', 'Altocumulus castellanus'], c: 0, why: 'Thin stratus with weak lifting only produces small drops.' } },
  { t: 'Virga: rain that never lands', s: 'Dry air below the cloud', labels: ['Dry air', 'Snowflake', 'Raindrop'], set: { mode: 'cloud', cloud: 'virga', view: 'all' },
    b: `<p>If the air below the cloud is dry, snow and rain <b>evaporate</b> on the way down. Grey streaks hang below the cloud and end in mid-air: <b>virga</b>.</p><p>Evaporation <b>cools</b> the air. It gets heavy and sinks. Under convective cloud this can cause a <b>downburst</b>.</p>
<ul><li>Often seen below altocumulus, altostratus and high cumulonimbus.</li></ul>`,
    acts: [['t:0', 'In the cloud'], ['t:14', 'Melting'], ['t:27', 'Gone'], ['view:near', 'Follow it']],
    x: 'Virga is precipitation that evaporates before it reaches the ground. Below convective cloud: warning of downdraughts and windshear.',
    q: { q: 'What does virga below a high-based cumulonimbus warn of?', a: ['Strong downdraughts and windshear', 'Calm air', 'Freezing fog', 'A temperature inversion with haze'], c: 0, why: 'Evaporating rain cools the air, which then sinks fast and spreads out near the ground.' } },

  { g: 'What reaches the ground' },
  { t: 'One front, four kinds of precipitation', s: 'Warm front in winter', labels: ['SN', 'PL', 'FZRA', 'RA'], set: { mode: 'winter', warm: 10, cold: -6, dist: 170, view: 'all' },
    b: `<p>Warm air slides up over a wedge of cold air. It <b>snows</b> out of the cloud everywhere. What arrives depends on the layers below.</p><p>As the front approaches you get <b>snow, ice pellets, freezing rain</b>, and after the front <b>rain</b>.</p>
<ul><li>Red: above 0 °C. Blue: below 0 °C. White line: 0 °C.</li><li>Move the measuring post with the slider in the Winter tab.</li></ul>`,
    acts: [['dist:245', 'Snow'], ['dist:170', 'Ice pellets'], ['dist:75', 'Freezing rain'], ['dist:-25', 'Rain'], ['tab:winter', 'Open the Winter tab']],
    x: 'Order before a warm front in winter: snow, ice pellets, freezing rain, then rain after the front.',
    q: { q: 'In which order does precipitation arrive at a station when a warm front approaches in winter?', a: ['Snow, ice pellets, freezing rain, rain', 'Rain, freezing rain, ice pellets, snow', 'Hail, snow, drizzle, rain', 'Freezing rain, snow, rain, ice pellets'], c: 0, why: 'The layer of warm air aloft gets thicker, and the cold layer below gets thinner.' } },
  { t: 'Freezing rain', s: 'Rain through shallow cold air', labels: ['FZRA'], set: { mode: 'winter', warm: 10, cold: -6, dist: 75, view: 'post' },
    b: `<p>Snow melts completely in the warm air. Then the drop falls through a <b>shallow cold layer</b>. It gets colder than 0 °C but has no time to freeze: <b>supercooled rain</b>.</p><p>On contact with an aircraft, a runway or a wire it freezes to <b>clear ice</b>.</p>
<ul><li>Freezing rain means: there is <b>warm air above you</b>.</li><li>Compare the temperatures along the post.</li></ul>`,
    acts: [['dist:75', 'Freezing rain'], ['dist:30', 'Closer to the front'], ['cold:2', 'Ground at +2 °C'], ['cold:-6', 'Ground at −6 °C'], ['view:all', 'Whole front']],
    x: 'Freezing rain needs an inversion: air above 0 °C aloft, below 0 °C near the ground. Severe clear icing.',
    q: { q: 'You are flying in freezing rain ahead of a warm front. What do you know about the air above?', a: ['There is a layer warmer than 0 °C', 'It is colder than −20 °C everywhere', 'It is completely dry', 'It contains only hail'], c: 0, why: 'The rain must have melted in air above 0 °C before it fell into the cold layer.' } },
  { t: 'Ice pellets', s: 'Frozen again on the way down', labels: ['PL'], set: { mode: 'winter', warm: 10, cold: -6, dist: 170, view: 'post' },
    b: `<p>Further from the front the cold layer is <b>deep</b> and the warm layer thin. The flakes melt partly or fully and <b>freeze again</b> before they land: small, hard, clear grains.</p><p>Ice pellets bounce off the aircraft. But they are a warning: <b>higher up there is freezing rain</b>.</p>
<ul><li>METAR code <b>PL</b>.</li><li>Make the cold air colder and watch the zone grow.</li></ul>`,
    acts: [['cold:-10', 'Ground at −10 °C'], ['cold:-3', 'Ground at −3 °C'], ['cold:-6', 'Ground at −6 °C'], ['view:all', 'Whole front']],
    x: 'Ice pellets on the ground indicate freezing rain at a higher level.',
    q: { q: 'Ice pellets are falling at an aerodrome. What do they indicate?', a: ['Freezing rain at a higher level', 'A cumulonimbus overhead', 'Air above 0 °C at the surface', 'That there is no icing risk after take-off'], c: 0, why: 'The pellets were liquid drops higher up, in the lower part of the warm layer and just below it.' } },
  { t: 'The METAR codes', s: 'Seven types to scale', labels: ['DZ', 'RA', 'SN', 'SG', 'PL', 'GS', 'GR'], set: { mode: 'types', type: 'GR', view: 'all' },
    b: `<p>METAR and TAF use two letters for each type. Seven of them stand here at the same scale.</p><p>The border between small hail (<b>GS</b>) and hail (<b>GR</b>) is <b>5 mm</b>. Prefixes add how it falls: <b>SH</b> showers, <b>FZ</b> freezing, <b>TS</b> thunderstorm.</p>
<ul><li>Intensity: − light, no sign moderate, + heavy.</li><li><b>UP</b>: unknown precipitation, reported by automatic stations.</li><li>Tap a particle for its details.</li></ul>`,
    acts: [['type:DZ', 'DZ'], ['type:SG', 'SG'], ['type:PL', 'PL'], ['type:GS', 'GS'], ['type:GR', 'GR'], ['view:all', 'All to scale']],
    x: 'DZ drizzle, RA rain, SN snow, SG snow grains, PL ice pellets, GR hail (5 mm or more), GS small hail or snow pellets.',
    q: { q: 'What does +SHGS mean in a METAR?', a: ['Heavy showers of small hail or snow pellets', 'Heavy snow grains', 'Heavy hail with a thunderstorm', 'Recent showers of snow'], c: 0, why: '+ heavy, SH showers, GS small hail and/or snow pellets.' } },
  { t: 'Which cloud, which precipitation?', s: 'Put it together', labels: ['DZ', 'RA', 'SN', 'GR', 'GS', 'PL', 'SG'], set: { mode: 'types', type: 'RA', view: 'all' },
    b: `<p>The cloud tells you what to expect:</p>
<ul><li><b>Stratus</b>: drizzle, snow grains.</li><li><b>Nimbostratus, altostratus</b>: continuous rain or snow, ice pellets.</li><li><b>Cumulus</b>: showers of rain, snow or snow pellets.</li><li><b>Cumulonimbus</b>: heavy showers, hail.</li></ul><p>Cirrus gives no precipitation at the ground: the crystals evaporate on the way.</p>`,
    acts: [['type:SG', 'Snow grains'], ['type:RA', 'Rain'], ['type:SN', 'Snow'], ['type:GR', 'Hail']],
    x: 'St: drizzle. Ns: continuous rain or snow. Cu and Cb: showers. Hail only from Cb.',
    q: { q: 'Which pair is correct?', a: ['Stratus and drizzle', 'Stratus and hail', 'Cirrus and rain at the ground', 'Nimbostratus and hail'], c: 0, why: 'Drizzle belongs to stratus. Hail only comes from cumulonimbus.' } },
];

let LES = null;
function isActive(c) { const [k, v] = c.split(':'); if (k === 'view') return S.view === v; if (k === 'scene') return S.ms === v; if (k in S && k !== 't') return String(S[k]) === v; return false; }
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 't') { S.t = +v; S.play = v === '0'; }
  else if (k === 'view') { go(v); }
  else if (k === 'scene') { S.ms = v; restart(); go('all', true); }
  else if (k === 'coal') { S.coal = v; if (v === 'large') restart(); }
  else if (k === 'bt') { S.bt = +v; restart(); }
  else if (k === 'dia') { S.dia = +v; if (!S.dia) restart(); }
  else if (k === 'hab') { S.hab = v; go('sel'); }
  else if (k === 'type') { S.type = v; go('sel'); }
  else if (k === 'cloud') { S.cloud = v; restart(); go('all', true); }
  else if (k === 'w') { S.w = +v; restart(); if (S.view === 'near') go('near', true); }
  else if (k === 'warm' || k === 'cold' || k === 'dist') { S[k] = +v; if (k === 'dist' && S.view === 'post') go('post'); }
  syncUi();
}
function restart() { S.t = 0; S.play = true; }
function openLesson(k) { const s = Object.assign({ t: 0 }, LESSONS.filter(l => l.t)[k].set); const v = s.view; delete s.view; Object.assign(S, s); S.play = true; setMode(S.mode, v, S.t); }
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'niederschlag', open: openLesson, act, isActive }); }
