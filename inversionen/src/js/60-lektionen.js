// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Uhrzeit, Wind, Schichtung, Anzeigen, Flug und Ansicht ein.
// Inhalt nach den EASA-Lernzielen 050 (Inversionen, Low-Level-Jet, Windscherung). Zahlen aus dem Modell: <span data-v="…">.
const LESSONS = [
  { g: 'The night inversion' },
  { t: 'Warm air over cold air', s: 'What an inversion is',
    set: { h: 30, ws: 10, wall: 't', chart: 'prof', view: 'col', flow: false }, labels: ['Warm air', 'Cold air', 'Inversion top'],
    b: `<p>It is <b><span data-v="clock"></span></b> after a clear night. The section shows the air temperature: <b>blue is cold, orange is warm</b>. At 2 m it is <b><span data-v="t2"></span></b>, at the top of the inversion (dashed line, <b><span data-v="itop"></span></b>) it is <b><span data-v="tt"></span></b>.</p>
<ul><li><b>Inversion</b>: temperature <b>rises</b> with height. Normally it falls.</li><li><b>Isothermal layer</b>: temperature stays the same.</li><li>An inversion is always <b>absolutely stable</b>.</li></ul>`,
    acts: [['h:15', 'Afternoon'], ['h:30', 'End of the night']],
    x: 'Lapse rate is the fall of temperature with height. In an inversion the lapse rate is negative.',
    q: { q: 'At 500 ft it is 4 °C, at 1,500 ft it is 9 °C. What is this layer?', a: ['An inversion', 'An isothermal layer', 'A conditionally unstable layer', 'A dry adiabatic layer'], c: 0, why: 'The temperature rises with height.' } },
  { t: 'Built from the ground up', s: 'Radiation inversion',
    set: { h: 18, ws: 10, wall: 't', chart: 'prof', view: 'col', flow: false, run: true, rate: 0.7 }, labels: ['Inversion top', 'Cold air'],
    b: `<p>Now <b><span data-v="clock"></span></b>. The ground radiates heat to the clear sky and gets cold. It cools the air that touches it. The cold layer grows upwards through the night.</p>
<ul><li>Top of the inversion: <b><span data-v="itop"></span></b>, <b><span data-v="dT"></span></b> warmer than the air below.</li><li>It starts around <b>sunset</b> and is strongest about <b>sunrise</b>.</li><li>This is the <b>radiation</b> or <b>surface inversion</b>.</li></ul>`,
    acts: [['run', 'Run the night'], ['h:20', '20:00'], ['h:24', '00:00'], ['h:30.5', '06:30']],
    x: 'The air is cooled from below by contact with the cold ground. The ground loses the heat by radiation.',
    q: { q: 'Where does the radiation inversion begin to form?', a: ['At the ground', 'At 2,000 ft', 'At the cloud base', 'At the tropopause'], c: 0, why: 'The ground is the coldest surface, so the lowest air cools first.' } },
  { t: 'Clear sky, light wind, long night', s: 'What makes it strong',
    set: { h: 30, ws: 10, wall: 't', chart: 'prof', view: 'col', flow: false }, labels: ['Inversion top', 'Cold air', 'Warm air'],
    b: `<p>Same place, same time. Change one thing and compare the warming with height: now <b><span data-v="dT"></span></b>.</p>
<ul><li><b>Clear sky</b>: heat escapes. A cloud cover sends most of it back.</li><li><b>Light wind</b>: the cold air stays near the ground. Strong wind mixes it upwards.</li><li><b>Long night</b> and dry air: more heat is lost. Snow cover helps too.</li></ul>`,
    acts: [['sky:10,0', 'Clear, light wind'], ['sky:35,0', 'Clear, strong wind'], ['sky:10,1', 'Overcast']],
    x: 'The same three conditions favour radiation fog. If the air is dry, you get the inversion without the fog.',
    q: { q: 'Which night gives the weakest surface inversion?', a: ['Overcast with 20 kt of wind', 'Clear with 3 kt of wind', 'Clear with fresh snow on the ground', 'Clear, dry and calm in winter'], c: 0, why: 'The cloud sends heat back, and the wind mixes the rest.' } },
  { t: 'A lid on the air', s: 'Smoke shows the stability',
    set: { h: 29, ws: 10, wall: '', chart: 'prof', view: 'smoke', flow: false }, labels: ['Smoke'],
    b: `<p>Look at the smoke from the heating plant: <b><span data-v="plume"></span></b>. In the inversion it rises a little, stops, and drifts away as a thin flat ribbon.</p>
<ul><li>A lifted parcel cools by 3 °C per 1,000 ft. In the inversion it is at once <b>colder than the air around it</b> and sinks back.</li><li>Vertical motion stops: no thermals, no cumulus growth.</li><li>By day the air is unstable. The same smoke loops up and down.</li></ul>`,
    acts: [['h:29', 'Night: fanning'], ['h:15', 'Day: looping'], ['wall:t', 'Show temperature'], ['wall:0', 'Hide it']],
    x: 'Smoke that spreads flat, haze with a sharp top, or fog below clear sky: signs of an inversion.',
    q: { q: 'Why can a cumulus cloud not grow through a strong inversion?', a: ['Its air becomes colder than the surroundings', 'Its air becomes lighter than the surroundings', 'The pressure rises there', 'The wind is always calm there'], c: 0, why: 'The surroundings get warmer with height, the rising air gets colder. The buoyancy is gone.' } },
  { t: 'Morning: the lid breaks', s: 'Burned off from below',
    set: { h: 31, ws: 25, wall: 't', chart: 'prof', view: 'smoke', flow: false, run: true, rate: 0.22, stop: 37 }, labels: ['Smoke'],
    b: `<p><b><span data-v="clock"></span></b>, smoke: <b><span data-v="plume"></span></b>. The sun heats the ground. A mixed layer grows upwards and eats the inversion from below.</p>
<ul><li>When mixing reaches the smoke layer, smoke comes <b>down to the ground</b>: visibility can drop suddenly in the morning.</li><li>When mixing reaches the strong wind above, <b>gusts</b> reach the surface.</li><li>By about noon the inversion is gone.</li></ul>`,
    acts: [['run', 'Run the morning'], ['h:30', '06:00'], ['h:33', '09:00'], ['h:36', '12:00']],
    x: 'Surface wind normally picks up and becomes gusty in the morning, once the inversion breaks.',
    q: { q: 'Wind at 06:00 is 3 kt, at 11:00 it is 14 kt with gusts, with the same pressure pattern. Why?', a: ['The inversion has broken and stronger wind is mixed down', 'The Coriolis force is stronger by day', 'The pressure gradient has reversed', 'The ground is smoother by day'], c: 0, why: 'Mixing connects the surface with the faster air above.' } },

  { g: 'Other inversions' },
  { t: 'Cold air in the valley', s: 'Valley inversion',
    set: { kind: 'valley', wall: 't', view: 'valley', flow: false }, labels: ['Warm air', 'Cold air', 'Thermal belt'],
    b: `<p>Early morning in the valley. Cold, heavy air has flowed down the slopes and fills the valley floor like a lake. Here it is <b>−5 °C</b> on the floor and <b>+4 °C</b> on the slope about 1,500 ft higher.</p>
<ul><li>In winter the <b>cold pool</b> can last for days, because the low sun cannot remove it.</li><li><b>Fog or low stratus</b> fills it. The top of the fog is the inversion.</li><li>Above it: sunshine, warm air and very good visibility.</li></ul>`,
    acts: [['wall:t', 'Temperature'], ['wall:0', 'Only the fog'], ['flow:1', 'Wind on'], ['flow:0', 'Wind off']],
    x: 'The warmest place is part way up the slope: the thermal belt.',
    q: { q: 'Your mountain airfield lies on the valley floor. On a clear winter morning you expect …', a: ['temperatures lower than on the slopes above', 'temperatures higher than on the slopes above', 'strong upslope wind', 'thermals up to the ridges'], c: 0, why: 'Cold air drains to the lowest place and collects there.' } },
  { t: 'Sinking air in a high', s: 'Subsidence inversion',
    set: { kind: 'subs', wall: 't', view: 'over', flow: false }, labels: ['Warm air', 'Inversion top'],
    b: `<p>In a high the air sinks slowly and warms by <b>3 °C per 1,000 ft</b>. It does not reach the ground. Its lower edge forms an inversion, here between <b>2,600 and 3,300 ft</b>.</p>
<ul><li>In winter a sheet of <b>stratus or stratocumulus</b> often sits under it, for days.</li><li>Below: grey, hazy, sometimes drizzle. In cloud below 0 °C: <b>icing</b>.</li><li>Above: dry air, blue sky, excellent visibility.</li></ul>`,
    acts: [['wall:t', 'Temperature'], ['wall:w', 'Wind'], ['wall:0', 'Only the cloud'], ['view:over', 'Overview'], ['view:col', 'From the side']],
    x: 'Subsidence inversion = high pressure. It lies well above the ground, often at 2,000 to 6,000 ft, and lasts day and night.',
    q: { q: 'Why is the air above a subsidence inversion so dry?', a: ['It sank and warmed, so its relative humidity fell', 'It lost its water in the stratus below', 'It came from the desert', 'The sun burned the water away'], c: 0, why: 'Warming without added water lowers the relative humidity.' } },
  { t: 'Warm air over a front', s: 'Frontal inversion',
    set: { kind: 'front', wall: 't', view: 'col', flow: false }, labels: ['Warm air', 'Cold air', 'Freezing rain'],
    b: `<p>A warm front moves in from the west. Warm air slides up over a wedge of cold air. The white line is the <b>frontal surface</b>. Climb through it and the temperature jumps up.</p>
<ul><li>Rain falls from the warm air (blue) into the cold air, which is below 0 °C. It becomes supercooled: <b>freezing rain</b> (violet).</li><li>It freezes on the aircraft as <b>clear ice</b>, quickly and heavily.</li><li>The slope is drawn about 20 times too steep. In reality it is around 1:150.</li></ul>`,
    acts: [['wall:t', 'Temperature'], ['wall:w', 'Wind'], ['flow:1', 'Wind on'], ['flow:0', 'Wind off'], ['view:col', 'Side'], ['view:over', 'Overview']],
    x: 'Freezing rain means warmer air above. It occurs ahead of a warm front or in a warm occlusion, in the cold air near the surface.',
    q: { q: 'You enter freezing rain at 1,000 ft ahead of a warm front. What does it tell you about the air above?', a: ['There is a layer above 0 °C', 'It is colder at every level above', 'It is a cumulonimbus', 'It is completely dry'], c: 0, why: 'The drops were liquid before they fell into the cold air.' } },
  { t: 'Mixed by the wind', s: 'Turbulence inversion',
    set: { kind: 'turb', wall: 't', view: 'col', flow: true }, labels: ['Inversion top'],
    b: `<p>A windy day over rough ground. Turbulence mixes the friction layer. Rising air cools at the dry adiabatic rate, so the top of the mixed layer becomes <b>colder</b> and the bottom <b>warmer</b> than before.</p>
<ul><li>Above the mixed layer the air is unchanged. The step between the two is a <b>turbulence inversion</b>, here near <b>3,000 ft</b>.</li><li>Moist air condenses below it: <b>turbulence stratus or stratocumulus</b>.</li><li>Bumpy below, smooth above.</li></ul>`,
    acts: [['wall:t', 'Temperature'], ['wall:w', 'Wind'], ['view:col', 'Side'], ['view:over', 'Overview']],
    x: 'Wind, moist air and an even layer of low cloud with bumps below: think of a turbulence inversion at the top of the friction layer.',
    q: { q: 'Which inversion needs a fresh wind to form?', a: ['Turbulence inversion', 'Radiation inversion', 'Valley inversion', 'Subsidence inversion'], c: 0, why: 'It is made by mechanical mixing. The others form best with light wind.' } },
  { t: 'Compare all five', s: 'Height and cause',
    set: { kind: 'subs', wall: 't', view: 'col', flow: false }, labels: ['Warm air', 'Cold air', 'Inversion top'],
    b: `<p>Switch between the types and watch where the warm layer sits.</p>
<table class="res"><tr><td>Radiation</td><td>from the ground, at night</td></tr><tr><td>Valley</td><td>valley floor, clear nights</td></tr><tr><td>Turbulence</td><td>2,000–3,000 ft, windy</td></tr><tr><td>Subsidence</td><td>above the ground, high</td></tr><tr><td>Frontal</td><td>sloping, at a front</td></tr></table>`,
    acts: [['kind:night', 'Radiation'], ['kind:valley', 'Valley'], ['kind:turb', 'Turbulence'], ['kind:subs', 'Subsidence'], ['kind:front', 'Frontal']],
    x: 'The tropopause region is also an inversion or an isothermal layer: the stratosphere stops the growth of thunderstorms.',
    q: { q: 'An inversion lies between 4,000 and 5,000 ft in a strong winter high, day and night. Which type is it?', a: ['Subsidence inversion', 'Radiation inversion', 'Frontal inversion', 'Valley inversion'], c: 0, why: 'It is above the ground, belongs to a high and does not follow the time of day.' } },

  { g: 'The low-level jet' },
  { t: 'The air lets go of the ground', s: 'Decoupling after sunset',
    set: { h: 17, ws: 25, wall: 'w', chart: 'prof', view: 'col', arrows: true, run: true, rate: 0.45, stop: 24 }, labels: ['Surface', '3,000 ft'],
    b: `<p><b><span data-v="clock"></span></b>. The section now shows the <b>wind speed</b>. By day thermals mix the air, and the friction of the ground slows the lowest 2,000 to 3,000 ft. After sunset the inversion stops the mixing.</p>
<ul><li>Below: friction still brakes the thin cold layer. Surface wind now <b><span data-v="sfc"></span></b>.</li><li>Above: <b>no friction any more</b>. The wind speeds up. At 800 ft now <b><span data-v="w800"></span></b>.</li><li>The two layers are <b>decoupled</b>.</li></ul>`,
    acts: [['run', 'Run the evening'], ['h:16', '16:00'], ['h:21', '21:00'], ['h:24', '00:00']],
    x: 'At night, over land: surface wind weaker and backed, wind above the friction layer stronger (northern hemisphere).',
    q: { q: 'What happens to the surface wind over land after sunset on a clear evening?', a: ['It gets weaker and backs', 'It gets stronger and veers', 'It gets stronger and backs', 'It stays the same'], c: 0, why: 'No fast air is mixed down any more, friction wins. This is for the northern hemisphere.' } },
  { t: 'Why it beats the gradient wind', s: 'Inertial oscillation',
    set: { h: 25, ws: 25, wall: 'w', chart: 'hodo', view: 'col', arrows: true }, labels: ['Surface', 'Low-level jet'],
    b: `<p>By day friction kept the wind slower than geostrophic. When friction ends, the forces are out of balance. The wind vector turns <b>clockwise in a circle</b> around the geostrophic wind (yellow line on the chart).</p>
<ul><li>On the far side of the circle the wind is <b>faster than geostrophic</b>. At 1,000 ft now: <b><span data-v="w1k"></span></b>, geostrophic <b><span data-v="geo"></span></b>.</li><li>One full circle takes about <b>17 hours</b> at 45° latitude, 24 hours at 30°.</li><li>So the maximum comes <b>between midnight and sunrise</b>.</li></ul>`,
    acts: [['h:18', '18:00'], ['h:21', '21:00'], ['h:24', '00:00'], ['h:28', '04:00'], ['h:31', '07:00']],
    x: 'A nocturnal low-level jet can be stronger than the geostrophic wind, without any change in pressure.',
    q: { q: 'How does the wind just above the inversion turn during the night in the northern hemisphere?', a: ['It veers', 'It backs', 'It keeps its direction', 'It reverses at midnight'], c: 0, why: 'The Coriolis force turns the unbalanced part of the wind clockwise.' } },
  { t: 'The nose of the jet', s: 'Strongest wind near the ground',
    set: { h: 25, ws: 30, wall: 'w', chart: 'prof', view: 'col', arrows: true }, labels: ['Low-level jet', 'Surface', '3,000 ft'],
    b: `<p>The profile has a <b>nose</b>: <b><span data-v="jet"></span></b>. The surface has only <b><span data-v="sfc"></span></b>. Above the nose the wind gets weaker again.</p>
<ul><li>Typical core: <b>20 to 50 kt</b>, a few hundred to about 3,000 ft above the ground. Extremes pass 80 kt.</li><li>The nose lies near the <b>top of the strong inversion</b>.</li><li>The strongest shear is <b>below</b> the nose.</li></ul>`,
    acts: [['ws:15', 'Gradient 15 kt'], ['ws:30', '30 kt'], ['ws:40', '40 kt'], ['chart:prof', 'Profile'], ['chart:time', 'Whole night']],
    x: 'Low-level jet = wind maximum in the lowest few thousand feet. Do not mix it up with the jet streams near the tropopause.',
    q: { q: 'At 900 ft the wind is 40 kt, at 3,000 ft 26 kt, on the ground 6 kt, at 02:00. What is it?', a: ['A nocturnal low-level jet', 'A polar front jet stream', 'A gust front', 'A normal wind profile by day'], c: 0, why: 'There is a wind maximum near the ground at night, with weaker wind above and below.' } },
  { t: 'Calm on the ground', s: 'The windsock says nothing',
    set: { h: 28, ws: 25, wall: '', chart: 'prof', view: 'field', flow: true }, labels: ['Windsock'],
    b: `<p>You stand at the runway at <b><span data-v="clock"></span></b>. The windsock hangs, the wind is <b><span data-v="sfc"></span></b>. At <b><span data-v="jft"></span></b> it blows with <b><span data-v="jws"></span></b>.</p>
<ul><li>The METAR wind is measured at <b>10 m (33 ft)</b>. It cannot show the jet.</li><li>Real cases: 5 kt on the ground and over 40 kt at 1,600 ft.</li><li>Look at the <b>drift and ground speed</b>, the wind on the ND and reports of other crews.</li></ul>`,
    acts: [['view:field', 'At the runway'], ['view:col', 'From the side'], ['wall:w', 'Show the wind'], ['wall:0', 'Hide it']],
    x: 'Clear night, calm surface wind, strong gradient aloft: expect windshear in the first 2,000 ft.',
    q: { q: 'At which height is the surface wind in a METAR measured?', a: ['10 m (33 ft)', '2 m (6 ft)', '50 m (160 ft)', '300 m (1,000 ft)'], c: 0, why: 'The standard height of the anemometer is 10 m. Temperature is measured at 2 m.' } },
  { t: 'Where and when', s: 'More than one kind',
    set: { h: 28, ws: 30, wall: 'w', chart: 'time', view: 'over', arrows: true }, labels: ['Low-level jet'],
    b: `<p>The chart shows the wind over a whole night. The red spot is the jet. Tap the chart to set the time.</p>
<ul><li><b>Nocturnal jet</b>: over flat land, clear nights. Famous over the Great Plains of the USA.</li><li><b>Prefrontal jet</b>: ahead of a cold front, in the warm air. Can be strong by day too.</li><li><b>Coastal jet</b>: along cold coasts below the sea inversion. <b>Barrier jet</b>: stable air dammed up along mountains.</li></ul>`,
    acts: [['h:18', '18:00'], ['h:24', '00:00'], ['h:30', '06:00'], ['h:35', '11:00'], ['ws:15', 'Weak gradient'], ['ws:35', 'Strong gradient']],
    x: 'The nocturnal jet needs flat land, a clear night and some pressure gradient. It dies in the morning when mixing starts.',
    q: { q: 'Which situation favours a nocturnal low-level jet?', a: ['A clear night over flat land with a moderate pressure gradient', 'An overcast night with heavy rain', 'A hot afternoon with thermals', 'A calm night in the centre of a high'], c: 0, why: 'You need an inversion to cut off the friction, and a pressure gradient to drive the wind.' } },
  { t: 'How strong is the shear?', s: 'Knots per 100 ft',
    set: { h: 24, ws: 25, wall: 'w', chart: 'prof', view: 'col', arrows: true }, labels: ['Surface', 'Low-level jet'],
    b: `<p>Strongest shear now: <b><span data-v="shear"></span></b> near <b><span data-v="shft"></span></b>. That is <b><span data-v="shn"></span></b>.</p>
<table class="res"><tr><td>Light</td><td>0–4 kt per 100 ft</td></tr><tr><td>Moderate</td><td>5–8 kt</td></tr><tr><td>Strong</td><td>9–12 kt</td></tr><tr><td>Severe</td><td>above 12 kt</td></tr></table>
<p>Speed <b>and</b> direction count: the shear is the difference of the two wind vectors.</p>`,
    acts: [['ws:10', '10 kt gradient'], ['ws:25', '25 kt'], ['ws:35', '35 kt'], ['ws:40', '40 kt'], ['h:15', '15:00'], ['h:24', '00:00']],
    x: 'These interim limits of 1967 still appear in exams. What an aircraft feels also depends on its type and speed.',
    q: { q: 'Wind 240°/10 kt at 200 ft, 240°/28 kt at 400 ft. How strong is the shear?', a: ['9 kt per 100 ft, strong', '18 kt per 100 ft, severe', '4 kt per 100 ft, light', '6 kt per 100 ft, moderate'], c: 0, why: '18 kt over 200 ft gives 9 kt per 100 ft.' } },
  { t: 'When the shear rolls up', s: 'Turbulence at the inversion',
    set: { h: 26, ws: 35, wall: '', chart: 'prof', view: 'bill', bill: true, flow: false }, labels: ['Surface', 'Low-level jet'],
    b: `<p>Fast air slides over slow air. A thin layer of mist makes the border visible. If the shear is strong enough, waves grow and roll up: <b>Kelvin-Helmholtz waves</b>.</p>
<ul><li>Two forces compete: <b>stability</b> holds the layer flat, <b>shear</b> rolls it up.</li><li>The <b>Richardson number</b> is stability divided by shear squared. Below <b>0.25</b> turbulence can start. Here at 200 ft: <b><span data-v="ri"></span></b>.</li><li>So a jet above a smooth night layer can still give sudden bumps.</li></ul>`,
    acts: [['bill:1', 'Waves'], ['arrows:1', 'Wind arrows'], ['arrows:0', 'No arrows']],
    x: 'The same mechanism makes clear air turbulence near the jet stream.',
    q: { q: 'Which change favours turbulence in a stable layer?', a: ['More windshear', 'A stronger inversion', 'Less windshear', 'A weaker wind above and below'], c: 0, why: 'Shear lowers the Richardson number. Stability raises it.' } },

  { g: 'Flying through it' },
  { t: 'Take-off into the jet', s: 'Headwind grows, IAS rises',
    set: { h: 28, ws: 30, ride: 'dep', rwy: '27', wall: 'w', view: 'side', flow: true, at: 34 }, labels: ['A321neo'],
    b: `<p>An A321neo takes off on runway 27 at 04:00. The wind on the ground is <b><span data-v="sfc"></span></b>. Now at <b><span data-v="ft"></span></b>: headwind <b><span data-v="hw"></span></b>, IAS <b><span data-v="ias"></span></b> with a target of 155 kt.</p>
<ul><li>In the shear the headwind grows quickly. IAS <b>rises</b>, the aircraft climbs better.</li><li>Risk: flap speed limits. Pitch up smoothly or reduce thrust as the SOP says.</li><li>Above the nose the headwind drops again. IAS <b>falls</b>.</li></ul>`,
    acts: [['again', 'Fly again'], ['view:side', 'Side'], ['view:chase', 'Behind'], ['rwy:27', 'Runway 27'], ['rwy:09', 'Runway 09']],
    x: 'Growing headwind or shrinking tailwind = performance increasing. Watch for the decrease that follows.',
    q: { q: 'In the climb the headwind suddenly drops by 15 kt. IAS will at first …', a: ['drop by about 15 kt', 'rise by about 15 kt', 'stay the same', 'drop by about 30 kt'], c: 0, why: 'The aircraft keeps its speed over the ground for a moment.' } },
  { t: 'Take-off with the jet behind', s: 'The dangerous direction',
    set: { h: 28, ws: 35, ride: 'dep', rwy: '09', wall: 'w', view: 'side', flow: true, at: 34 }, labels: ['A321neo'],
    b: `<p>The surface wind is light, so runway 09 looks fine. But above, the jet blows <b>from behind</b>. At <b><span data-v="ft"></span></b>: tailwind <b><span data-v="tw"></span></b>, IAS <b><span data-v="ias"></span></b>, climb <b><span data-v="vs"></span></b>.</p>
<ul><li>The tailwind grows with height. The aircraft must speed up all the time just to keep its IAS.</li><li>The climb rate drops and the <b>climb gradient over the ground</b> gets much flatter.</li><li>With an engine out this can cost the obstacle clearance.</li></ul>`,
    acts: [['again', 'Fly again'], ['rwy:09', 'Runway 09'], ['rwy:27', 'Runway 27'], ['view:chase', 'Behind'], ['view:side', 'Side']],
    x: 'With a light surface wind and a jet above, choose the runway that gives a headwind in the climb.',
    q: { q: 'A growing tailwind during the climb means …', a: ['lower IAS and a flatter climb path', 'higher IAS and a steeper climb path', 'no change of IAS', 'a shorter take-off run'], c: 0, why: 'It is a performance-decreasing shear.' } },
  { t: 'Warm air costs thrust', s: 'Engine-out climb in an inversion',
    set: { ride: 'perf', dT: 10, wall: 't', view: 'side', flow: false, smoke: false, h: 32, at: 24 }, labels: ['A321neo', 'Without inversion'],
    b: `<p>Hot aerodrome, 30 °C on the ground, one engine out. Above the runway the air gets <b><span data-v="dTp"></span></b> warmer up to 800 ft. Climb gradient now <b><span data-v="grad"></span></b>; the limit for a twin is <b>2.4 %</b>.</p>
<ul><li>Above its flat-rated temperature an engine loses about <b>8 to 12 % thrust per 10 °C</b>.</li><li>Orange: with the inversion. Blue dashed: without. The difference here is <b><span data-v="gap"></span></b>.</li><li>Plan with the <b>highest temperature</b> of the inversion when it is strong and close to the ground.</li></ul>`,
    acts: [['dT:0', 'No inversion'], ['dT:5', '5 °C'], ['dT:10', '10 °C'], ['again', 'Fly again']],
    x: 'The normal safety margins cover a small inversion with all engines. The critical case is hot, heavy, one engine out.',
    q: { q: 'OAT on the runway is 28 °C, at 500 ft it is 35 °C. Which temperature is safe for the take-off calculation?', a: ['35 °C', '28 °C', '15 °C', '31.5 °C'], c: 0, why: 'The engine-out climb happens in the warm air, so use the higher value.' } },
  { t: 'Approach out of the jet', s: 'The headwind disappears',
    set: { h: 28, ws: 35, ride: 'app', rwy: '27', wall: 'w', view: 'side', flow: true, at: 95 }, labels: ['A321neo'],
    b: `<p>Descending on the 3° glide path to runway 27. At <b><span data-v="ft"></span></b> the headwind is <b><span data-v="hw"></span></b>, on the ground only <b><span data-v="sfc"></span></b>. IAS <b><span data-v="ias"></span></b>, target 142 kt.</p>
<ul><li>In the last 1,000 ft you lose most of the headwind: IAS drops, the aircraft sinks below the path, <b>more thrust</b> is needed.</li><li>The ground speed <b>rises</b> although IAS stays the same, so the sink rate must grow too.</li><li>From the other side the tailwind disappears: IAS rises, long landing.</li></ul>`,
    acts: [['again', 'Fly again'], ['rwy:27', 'Runway 27'], ['rwy:09', 'Runway 09'], ['view:chase', 'Behind'], ['view:side', 'Side']],
    x: 'Losing headwind on approach = performance decreasing. Go around if the approach is not stable.',
    q: { q: 'Tailwind 20 kt at 1,000 ft, calm on the runway. During the approach IAS tends to …', a: ['rise, and the aircraft floats above the path', 'fall, and the aircraft sinks below the path', 'stay exactly constant', 'fall, and the aircraft floats above the path'], c: 0, why: 'A shrinking tailwind acts like a growing headwind.' } },
  { t: 'Haze below the lid', s: 'Visibility and glare',
    set: { h: 32, ws: 10, wall: '', view: 'over', flow: false, vis: 6 }, labels: ['–'],
    b: `<p><b><span data-v="clock"></span></b>. Smoke, dust and moisture cannot rise through the inversion. Visibility near the ground is <b><span data-v="vis"></span></b>. Above the lid it is very good.</p>
<ul><li>From above you see the runway <b>straight down</b>. On the slanted path of the approach you look through much more haze.</li><li>With a low sun ahead the haze glares: visibility into the sun is far worse.</li><li>A clear sky says nothing about the slant visibility.</li></ul>`,
    acts: [['vis:40', 'Clean air'], ['vis:12', '12 km'], ['vis:6', '6 km'], ['vis:3', '3 km'], ['view:field', 'At the runway'], ['view:over', 'From above']],
    x: 'Inversion + light wind + smoke = haze or smog. It clears when the inversion breaks or the wind picks up.',
    q: { q: 'You see the aerodrome well when overhead at 4,000 ft, but lose it on final. Why?', a: ['The slant path through the haze layer is much longer', 'The haze only exists on final', 'The altimeter is wrong', 'The visibility is lower at 4,000 ft'], c: 0, why: 'On final you look through the thin haze layer lengthwise.' } },
  { t: 'Warnings and reports', s: 'What to listen for',
    set: { h: 29, ws: 30, wall: 't', chart: 'prof', view: 'col', arrows: true }, labels: ['Warm air', 'Cold air', 'Low-level jet'],
    b: `<p>Clues for this night, seen from the crew room:</p>
<ul><li><b>ATIS</b>: “INVERSION OF 14 DEG CELSIUS BTN 2000FT AND 3000FT QNH”. Some airports add such a line when an inversion is strong.</li><li><b>Upper wind chart and sounding</b>: strong wind at 2,000 ft with a light surface wind.</li><li><b>METAR</b> can carry windshear: <b>WS R27</b> or <b>WS ALL RWY</b>.</li><li><b>Your own report</b>: height, runway, gain or loss of airspeed, aircraft type.</li></ul>`,
    acts: [['wall:t', 'Temperature'], ['wall:w', 'Wind'], ['chart:prof', 'Profile'], ['chart:time', 'Whole night']],
    x: 'Report windshear in numbers: “Windshear at 400 ft, loss of 15 kt, runway 27.” The next crew can prepare.',
    q: { q: 'What does WS R27 in a METAR mean?', a: ['Windshear on runway 27', 'Wet snow on runway 27', 'Wind steady on runway 27', 'Windsock broken at runway 27'], c: 0, why: 'WS stands for windshear, R27 for the runway.' } },
  { t: 'The whole night', s: 'Put it together',
    set: { h: 12, ws: 30, wall: 'w', chart: 'time', view: 'col', arrows: true, run: true, rate: 0.6 }, labels: ['Surface', 'Low-level jet'],
    b: `<p><b><span data-v="clock"></span></b>. Surface <b><span data-v="sfc"></span></b>, inversion <b><span data-v="invs"></span></b>, jet <b><span data-v="jets"></span></b>.</p>
<ul><li><b>Afternoon</b>: mixed, gusty, no inversion.</li><li><b>Evening</b>: inversion grows, surface wind dies.</li><li><b>Night</b>: jet above, calm below, shear between.</li><li><b>Morning</b>: mixing breaks the lid, gusts return.</li></ul>`,
    acts: [['run', 'Run 24 hours'], ['h:15', '15:00'], ['h:20', '20:00'], ['h:26', '02:00'], ['h:34', '10:00'], ['wall:t', 'Temperature'], ['wall:w', 'Wind']],
    x: 'Low-level jet and surface inversion belong together: same clear night, same end in the morning.',
    q: { q: 'Which take-off time has the least windshear in the first 2,000 ft on a clear day with moderate wind?', a: ['15:00', '23:00', '03:00', '06:00'], c: 0, why: 'By day the air is well mixed and the wind changes little with height above the lowest layer.' } },
];
const lessonItems = LESSONS.filter(l => l.t);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'inversionen', open: setupLesson, act, isActive: lesActive, after: lesAfter }); }
/* ---------- Werte aus dem Modell im Text ---------- */
const windTxt = w => w.ws < 1.5 ? 'calm' : r3(w.wd) + '°/' + kt(w.ws), dg = t => (Math.round(t * 10) / 10).toFixed(0) + ' °C';
function lesVal(k) {
  const s = state(), i = s.inv, j = s.jet, a = S.ac;
  switch (k) {
    case 'clock': return clock(S.h);
    case 't2': return degC(air(6.6, 0.4).t);
    case 'tt': return i.on ? degC(i.t1) : 'no inversion';
    case 'itop': return i.on ? f50(i.top) + ' ft' : 'no inversion';
    case 'dT': return i.on ? dg(i.dT) : 'less than 1 °C';
    case 'invs': return i.on ? dg(i.dT) + ' up to ' + f50(i.top) + ' ft' : 'none';
    case 'plume': return s.pl.type.toLowerCase();
    case 'sfc': return windTxt(s.sfc);
    case 'w800': return windTxt(air(800));
    case 'w1k': return windTxt(air(1000));
    case 'geo': return r3(S.wd) + '°/' + kt(S.ws);
    case 'jet': return j.on ? kt(j.ws) + ' at ' + f50(j.ft) + ' ft' : 'no jet now';
    case 'jets': return j.on ? kt(j.ws) + ' at ' + f50(j.ft) + ' ft' : 'none';
    case 'jft': return f50(j.on ? j.ft : 1000) + ' ft';
    case 'jws': return kt(j.on ? j.ws : air(1000).ws);
    case 'shear': return s.sh.k.toFixed(0) + ' kt per 100 ft';
    case 'shft': return f50(s.sh.ft) + ' ft';
    case 'shn': return shearOf(s.sh.k)[1].toLowerCase();
    case 'ri': return Math.max(0, richAt(S, 200)).toFixed(2);
    case 'ft': return a.grd ? 'the runway' : f10(a.ft) + ' ft';
    case 'hw': return a.hw < -0.5 ? kt(-a.hw) + ' tailwind' : kt(a.hw);
    case 'tw': return a.hw > 0.5 ? kt(a.hw) + ' headwind' : kt(-a.hw);
    case 'ias': return kt(a.v);
    case 'vs': return a.grd ? '0 fpm' : f50(a.vs) + ' fpm';
    case 'dTp': return S.dT + ' °C';
    case 'grad': return perfGrad(perfT(S.dT, a.ft)).toFixed(1) + ' %';
    case 'gap': return f10(a.p0 - a.ft) + ' ft';
    case 'vis': return Math.round(visNow()) + ' km';
  }
  return '';
}
function lesAfter() { $$('#lessons [data-v]').forEach(e => { const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
/* ---------- Öffnen und Knöpfe ---------- */
function setupLesson(k) {
  if (k < 0 || !lessonItems[k]) return; const s = lessonItems[k].set || {}; quizOff(); Object.assign(S, DEF, { play: true });
  if (s.kind && s.kind !== 'night') S.h = KINDS[s.kind].h; for (const q in s) if (q in DEF) S[q] = s[q];
  S.stop = s.stop || 36; S.from = s.at || 0; hush(); startRide(S.from); FLOW.reset(); go(s.view || 'col'); syncUi(); showBtn(btnOf(S.view));
}
function startRide(t) { flight(); S.t = clamp(t || 0, 0, Math.max(0, rdEnd() - 1)); S.hold = 0; S.play = true; if (RD) { Object.assign(S.ac, acAt(S.t)); poseNow(); } }
// Startzeit der laufenden Uhr je Lektion, sonst ab 17:00
const RUN0 = { 'Morning: the lid breaks': 31, 'The whole night': 12, 'The air lets go of the ground': 16.5 };
// Knöpfe: «h:Stunde», «run», «sky:Wind,Wolken», «ws/dT/vis:Wert», «kind:…», «wall:t|w|0», «chart:…», «view:…», «rwy:…», «flow/bill/arrows:0|1», «again»
function act(c) {
  if (c === 'again') { startRide(S.ride === 'perf' || S.from < 20 ? 0 : Math.max(0, S.from - 14)); go(S.view, true); syncUi(); return; }
  if (c === 'run') { const l = LES && LES.current >= 0 ? lessonItems[LES.current] : null, q = l && l.set || {}; S.h = l && RUN0[l.t] || 17; S.rate = q.rate || 0.6; S.stop = q.stop || 36; S.run = S.play = true; syncUi(); return; }
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v;
  if (k === 'view') { go(v); syncUi(); return; }
  if (k === 'h') { S.h = n; S.run = false; hush(); } else if (k === 'sky') { [S.ws, S.cloud] = v.split(',').map(Number); FLOW.reset(); }
  else if (k === 'kind') setKind(v); else if (k === 'wall') S.wall = v === '0' ? '' : v; else if (k === 'chart') S.chart = v;
  else if (k === 'rwy') { S.rwy = v; startRide(S.from); go(S.view, true); } else if (k === 'dT') { S.dT = n; startRide(S.t); } else if (k === 'ws' || k === 'vis') S[k] = n; else S[k] = n === 1;
  syncUi();
}
function setKind(k) { S.kind = k; S.h = KINDS[k].h || 30; S.run = false; if (k === 'night') S.ws = 10; S.arrows = false; FLOW.reset(); hush(); go(k === 'valley' ? 'valley' : 'col'); }
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v;
  if (c === 'run') return S.run && !S.ride; if (k === 'h') return !S.run && Math.abs(S.h - n) < 0.02; if (k === 'sky') { const [w, d] = v.split(',').map(Number); return S.ws === w && S.cloud === d; }
  if (k === 'wall') return S.wall === (v === '0' ? '' : v); if (k === 'flow' || k === 'bill' || k === 'arrows') return S[k] === (n === 1); if (k === 'ws' || k === 'dT' || k === 'vis') return S[k] === n; return S[k] === v;
}
