// Lektionen «Schritt für Schritt» (gemeinsamer Rahmen): Watch · Try it · Exam tip · Question.
const LESSONS = [
  { g: 'What a heat island is' },
  { t: 'Warm city, cool country', s: 'London on a clear July night', set: { scene: 'city', view: 'over', h: 27, heat: 1 },
    b: `<p>03:00 on a clear, almost calm July night. The colours show how much warmer the air is than in the open country. Over central London it is about <b>8 °C</b> warmer. This warm patch is the <b>urban heat island</b>.</p>
<ul><li>The red area follows the dense buildings. It is not a circle.</li><li>The white lines join places with the same difference, one line per degree.</li><li>Parks, fields and suburbs are cooler. Small towns make small islands of their own.</li></ul>`,
    acts: [['heat:0', 'As you see it'], ['heat:1', 'Heat map'], ['view:over', 'Overview'], ['view:map', 'Map']],
    x: 'An urban heat island is a built-up area that is warmer than the surrounding countryside.',
    q: { q: 'What does «urban heat island» describe?', a: ['A city that is warmer than the country around it', 'A city on an island with a warm sea', 'The hottest hour of a summer day', 'Hot air from an airport apron'], c: 0, why: 'It is a difference in temperature between a built-up area and its surroundings.' } },
  { t: 'Cliff, plateau, peak', s: 'A line across the city', set: { scene: 'city', view: 'sect', h: 27, heat: 1, line: 1 },
    b: `<p>Drive from west to east through the city with a thermometer. The orange curve is what you would read.</p>
<ul><li><b>Cliff</b>: at the edge of the city the temperature climbs quickly.</li><li><b>Plateau</b>: over the suburbs it stays high, with dips over parks.</li><li><b>Peak</b>: highest where the buildings are tallest and closest.</li></ul>`,
    acts: [['h:15', '15:00'], ['h:21', '21:00'], ['h:27', '03:00'], ['view:sect', 'Section'], ['view:map', 'Map']],
    x: 'Typical profile: a steep rise at the city edge, a plateau over the suburbs and a peak in the centre.',
    q: { q: 'Where is the heat island of a large city usually strongest?', a: ['Over the dense centre', 'Over the large parks', 'At the edge of the city', 'Over the river'], c: 0, why: 'Tall buildings close together store the most heat and see the least sky.' } },
  { t: 'Strongest at night', s: 'One day, hour by hour', set: { scene: 'city', view: 'over', h: 14, heat: 1, play: 1 },
    b: `<p>Watch a whole day pass. In the afternoon city and country are almost equal. After sunset the country cools fast and the city does not. The gap opens in the evening and stays until sunrise.</p>
<ul><li>In the graph, green is the country and orange the city.</li><li>The heat island grows because the <b>country cools</b>, not because the city heats up at night.</li></ul>`,
    acts: [['play:14', 'Play the day'], ['h:15', '15:00'], ['h:20.5', '20:30'], ['h:24', '00:00'], ['h:27', '03:00'], ['h:33', '09:00']],
    x: 'The heat island is a night-time effect. It is strongest some hours after sunset, on clear and calm nights.',
    q: { q: 'When is the temperature difference between city and country normally greatest?', a: ['At night, some hours after sunset', 'At noon', 'In the early afternoon', 'At sunset'], c: 0, why: 'The country loses its heat quickly to a clear sky. The city gives back stored heat for hours.' } },
  { t: 'Wind blows it away', s: 'From calm to 25 kt', set: { scene: 'city', view: 'over', h: 27, heat: 1, kt: 12 },
    b: `<p>Same night, but 12 kt of wind above the city. Country air moves in from the west before it can warm up. The heat island gets weaker and drifts to the east.</p>
<ul><li>Oke’s rule: the difference falls with the <b>square root of the wind speed</b>.</li><li>In New York at midnight the average was 4.8 °C with less than 5 kt of wind and about 2 °C with more than 15 kt.</li></ul>`,
    acts: [['kt:3', '3 kt'], ['kt:8', '8 kt'], ['kt:12', '12 kt'], ['kt:18', '18 kt'], ['kt:25', '25 kt']],
    x: 'Strong wind mixes the air and prevents a strong heat island. Calm air favours it.',
    q: { q: 'Which weather gives the strongest heat island?', a: ['Clear sky and light wind', 'Overcast and light wind', 'Clear sky and strong wind', 'Rain and strong wind'], c: 0, why: 'A clear sky lets the country cool, and light wind leaves the warm air over the city.' } },
  { t: 'Clouds weaken it', s: 'A blanket for the country too', set: { scene: 'city', view: 'over', h: 27, heat: 1, cl: 1 },
    b: `<p>Now the sky is overcast. Clouds send heat back to the ground, so the country hardly cools. City and country stay close together.</p>
<ul><li>Look at the graph: the green curve no longer drops.</li><li>In New York the average fell from 4.5 °C under a clear sky to 2.3 °C under overcast.</li></ul>`,
    acts: [['cl:0', 'Clear'], ['cl:0.5', '4/8'], ['cl:1', '8/8']],
    x: 'Overcast sky reduces radiation cooling, so the difference between city and country is small.',
    q: { q: 'Why is the heat island weak on an overcast night?', a: ['The countryside cools much less', 'The city cools much more', 'Clouds shade the city from the moon', 'Cloud always brings strong wind'], c: 0, why: 'The low cloud radiates heat down. The country stays mild, so little difference remains.' } },
  { t: 'Bigger city, bigger island', s: 'London and its small neighbours', set: { scene: 'city', view: 'over', h: 27, heat: 0, towns: 1 },
    b: `<p>Four real places on the same calm night. Each column shows the largest difference to the open country.</p>
<ul><li>Even a town of 10,000 people is measurably warmer.</li><li>The difference grows slowly: ten times more people add about <b>2 °C</b> in Europe.</li><li>What counts is how densely it is built, not only the number of people.</li></ul>`,
    acts: [['kt:3', '3 kt'], ['kt:5', '5 kt'], ['kt:12', '12 kt'], ['kt:25', '25 kt'], ['heat:1', 'Heat map']],
    x: 'The heat island grows with the size and the building density of a city.',
    q: { q: 'Which statement about city size is correct?', a: ['Small towns have a heat island too, but a weaker one', 'Only cities above one million have one', 'The effect does not depend on size', 'Small towns have the strongest one'], c: 0, why: 'The effect starts with small settlements and grows roughly with the logarithm of the population.' } },
  { g: 'Why cities stay warm' },
  { t: 'Stored heat', s: 'A battery of brick and asphalt', set: { scene: 'dio', view: 'both', h: 15, arr: 1 },
    b: `<p>Meadow on the left, street on the right, under the same sun at 15:00. The red arrow into the ground is heat that gets <b>stored</b>. The street stores far more than the meadow.</p>
<ul><li>The cut at the front shows how warm soil and walls are inside.</li><li>At night the red arrow turns round: walls and road give the heat back.</li></ul>`,
    acts: [['h:15', '15:00'], ['h:20.5', '20:30'], ['h:24', '00:00'], ['h:28', '04:00'], ['view:street', 'Street'], ['view:land', 'Meadow']],
    x: 'Concrete, brick and asphalt store heat by day and release it slowly at night.',
    q: { q: 'What do walls and roads do at night?', a: ['They release heat stored during the day', 'They stop radiating', 'They reflect moonlight as heat', 'They take heat from the air'], c: 0, why: 'Heavy building materials hold a lot of heat and give it back for hours after sunset.' } },
  { t: 'Through a thermal camera', s: 'What is hot, what is cold', set: { scene: 'dio', view: 'both', h: 15, arr: 0, ir: 1 },
    b: `<p>A thermal camera shows the temperature of <b>surfaces</b>, not of the air. At 15:00 the dark roof is the hottest place, the grass and the trees are the coolest.</p>
<ul><li>Before sunrise the picture is different: road and walls glow, roofs and grass are cold.</li><li>A roof sees the whole sky and is thin, so it cools quickly.</li></ul>`,
    acts: [['h:15', '15:00'], ['h:20.5', '20:30'], ['h:28', '04:00'], ['ir:1', 'Thermal'], ['ir:0', 'Normal']],
    x: 'Surface temperature and air temperature differ. A METAR gives the air temperature, not that of the ground or runway.',
    q: { q: 'Clear night, 04:00. Which surface is warmest?', a: ['The asphalt in the street', 'The grass in the meadow', 'The roof', 'All are equal'], c: 0, why: 'The road has stored heat all day and is shielded from the cold sky by the houses.' } },
  { t: 'The street canyon', s: 'How much sky can the street see?', set: { scene: 'dio', view: 'street', h: 24, arr: 0, rays: 1 },
    b: `<p>At night the ground loses heat by radiation to the sky. In a narrow street most of these rays hit a wall (orange). Only a few reach the sky (blue). The heat stays between the houses.</p>
<ul><li>A meadow sees 100 % of the sky. This street sees about 45 %.</li><li>Make the houses higher and the number drops.</li></ul>`,
    acts: [['hw:0.5', 'Low houses'], ['hw:1', 'As high as wide'], ['hw:2', 'Twice as high'], ['hw:3', 'Three times']],
    x: 'A small sky view factor means less long-wave cooling at night and a stronger heat island.',
    q: { q: 'Why does a narrow street between high houses cool slowly?', a: ['It sees only a small part of the sky', 'It gets more sun in winter', 'The wind is stronger there', 'High houses reflect sunlight upwards'], c: 0, why: 'Radiation from the ground is caught by the walls and sent back.' } },
  { t: 'Dry surfaces', s: 'Less water, more heat', set: { scene: 'dio', view: 'both', h: 14, arr: 1 },
    b: `<p>Compare the blue arrows. Grass and soil use much of the sun’s energy to <b>evaporate water</b>. That does not warm the air. The street is dry: rain runs into the drain, and the energy heats the air and the walls.</p>
<ul><li>In London the evaporation on summer days was about a quarter of that in the country.</li><li>Trees bring part of the evaporation back.</li></ul>`,
    acts: [['look:std', 'As it is'], ['look:green', 'With trees'], ['view:both', 'Compare'], ['view:street', 'Street']],
    x: 'Evaporation uses latent heat. Dry city surfaces turn more energy into sensible heat.',
    q: { q: 'Why does a meadow warm the air less than a street in the same sunshine?', a: ['Much of the energy evaporates water', 'Grass reflects nearly all sunlight', 'The meadow stores all the heat', 'The meadow gets less sunshine'], c: 0, why: 'Latent heat goes into the water vapour. It does not raise the air temperature there.' } },
  { t: 'Waste heat', s: 'Heating, traffic, air conditioning', set: { scene: 'dio', view: 'both', h: 24, arr: 1, se: 'win', kt: 5 },
    b: `<p>Midnight in January. The pink arrow is heat that people make: heating, traffic, machines. In summer it is small next to the sun. On a winter night it is one of the largest arrows over the street.</p>
<ul><li>An air conditioner cools the room but heats the street.</li><li>The model uses 30 W/m² in winter and 16 W/m² in summer. In the centre of a real city it can be much more.</li></ul>`,
    acts: [['se:win', 'January'], ['se:sum', 'July'], ['h:15', '15:00'], ['h:24', '00:00']],
    x: 'Heat from buildings and traffic adds to the heat island. It matters most in winter.',
    q: { q: 'When does waste heat count most, compared with the sun?', a: ['On winter nights', 'On summer afternoons', 'At noon in spring', 'It never matters'], c: 0, why: 'In winter the sun gives little energy and buildings are heated.' } },
  { t: 'Cooling a city', s: 'White roofs and trees', set: { scene: 'dio', view: 'both', h: 15, arr: 0, ir: 1, look: 'white' },
    b: `<p>The roofs are now white. They reflect most of the sunlight and stay more than 20 °C cooler than dark roofs.</p>
<ul><li>White roofs help mainly <b>by day</b>.</li><li>Trees give shade and evaporate water.</li><li>In this model neither changes the night much: the stored heat and the narrow streets remain.</li></ul>`,
    acts: [['look:std', 'Dark roofs'], ['look:white', 'White roofs'], ['look:green', 'Trees'], ['look:both', 'Both'], ['ir:0', 'Normal view'], ['ir:1', 'Thermal']],
    x: 'Albedo is the share of sunlight that a surface reflects. Bright surface: high albedo, less heating.',
    q: { q: 'What does a high albedo mean?', a: ['Much sunlight is reflected', 'Much sunlight is absorbed', 'The surface is hot', 'The surface is wet'], c: 0, why: 'Fresh snow has a high albedo, asphalt a low one.' } },
  { t: 'Canary Wharf in infrared', s: 'Real towers, docks and the Thames', set: { scene: 'wharf', view: 'sky', h: 15, ir: 1 },
    b: `<p>16,585 real buildings through a thermal camera on a July afternoon. Water is the coolest surface by day, because it takes much more energy to warm up.</p>
<ul><li>Go to 04:00: now the water is among the <b>warmest</b> surfaces.</li><li>So a river or dock cools the city by day and warms its banks at night.</li></ul>`,
    acts: [['h:15', '15:00'], ['h:28', '04:00'], ['view:sky', 'Skyline'], ['view:top', 'From above'], ['ir:0', 'Normal'], ['ir:1', 'Thermal']],
    x: 'Water has a large heat capacity: cooler than land by day, warmer than land at night.',
    q: { q: 'How does the water compare with a dark roof at 04:00 after a clear night?', a: ['The water is warmer', 'The water is colder', 'Both are equal', 'The water is frozen'], c: 0, why: 'The roof has radiated its heat away. The water has hardly changed.' } },
  { g: 'The air above the city' },
  { t: 'The warm dome', s: 'A lid at a few hundred feet', set: { scene: 'city', view: 'sect', h: 27, heat: 1, wall: 1 },
    b: `<p>A cut through the air at 03:00. Over the country cold air lies on the ground: a <b>surface inversion</b>. Over the city the lowest air is warm and mixed.</p>
<ul><li>The heat island is shallow at night, here about 400 ft.</li><li>Higher up the difference is gone.</li><li>The heights are stretched 22 times.</li></ul>`,
    acts: [['wall:1', 'Temperature'], ['dome:1', 'Warm dome'], ['h:24', '00:00'], ['h:27', '03:00'], ['h:15', '15:00']],
    x: 'On clear nights the country has a surface inversion. Over the city the inversion is weaker, or lifted off the ground.',
    q: { q: 'What is the air like over a large city on a clear night?', a: ['Mixed near the ground, with the inversion above it', 'Coldest at the ground', 'As stable as over the country', 'Warmer the higher you go, from the ground on'], c: 0, why: 'Heat from streets and houses keeps the lowest layer mixed. The stable layer starts above.' } },
  { t: 'The city breeze', s: 'Country air flows in', set: { scene: 'city', view: 'sect', h: 15, flow: 1, kt: 2, heat: 1 },
    b: `<p>Warm air rises over the centre. Near the ground, cooler air flows in from all sides. Higher up it flows back out. It works like a <b>sea breeze</b>, with the city as the warm land.</p>
<ul><li>Orange trails rise, blue trails sink.</li><li>The inflow is weak: measured values are 1 to 2 m/s, or 2 to 4 kt.</li><li>Any real wind hides it.</li></ul>`,
    acts: [['kt:2', '2 kt'], ['kt:8', '8 kt'], ['kt:15', '15 kt'], ['view:sect', 'Section'], ['view:over', 'Overview']],
    x: 'Heat island circulation: air converges and rises over the city, and sinks over the surroundings.',
    q: { q: 'Calm day, strong sun. Which way does the surface wind blow at the edge of a big city?', a: ['Towards the city', 'Away from the city', 'Around the city clockwise', 'Straight down'], c: 0, why: 'Air rises over the warm centre and is replaced by air from outside.' } },
  { t: 'The plume downwind', s: 'Warm air drifts away', set: { scene: 'city', view: 'over', h: 26, heat: 1, dome: 1, kt: 10 },
    b: `<p>With a steady west wind the dome turns into a <b>plume</b>. The warm air drifts over the eastern suburbs and beyond.</p>
<ul><li>An aerodrome downwind is warmer than one upwind, at the same distance from the centre.</li><li>Haze and exhaust gases drift the same way.</li></ul>`,
    acts: [['kt:3', '3 kt'], ['kt:10', '10 kt'], ['kt:18', '18 kt'], ['view:over', 'Overview'], ['view:sect', 'Section'], ['view:map', 'Map']],
    x: 'Light wind: a dome over the city. More wind: a plume on the downwind side.',
    q: { q: 'Wind from the west. Which side of the city gets the warm urban air?', a: ['The east side', 'The west side', 'Both the same', 'The north side'], c: 0, why: 'The wind carries the warm air away from the centre to the downwind side.' } },
  { t: 'Haze over the city', s: 'Dust, exhaust and a lid', set: { scene: 'city', view: 'sect', h: 33, haze: 1, heat: 0, se: 'win', kt: 3 },
    b: `<p>09:00 on a calm January morning. Exhaust and smoke collect under the inversion. From the air you see a brown layer over the city, with clear air above it.</p>
<ul><li>Looking straight down, the ground may look clear. On the approach you look <b>along</b> the layer and see much less.</li><li>Tiny particles are also condensation nuclei: they help droplets to form.</li></ul>`,
    acts: [['h:33', '09:00'], ['h:36', '12:00'], ['kt:3', '3 kt'], ['kt:18', '18 kt'], ['view:over', 'Overview'], ['view:sect', 'Section']],
    x: 'Slant visibility can be much worse than vertical visibility when haze lies under an inversion.',
    q: { q: 'You see the runway well from overhead, but not on final approach. Why?', a: ['On final you look through much more of the haze layer', 'The haze is thicker at the runway end', 'The sun has set', 'The windscreen is icing'], c: 0, why: 'The slanted line of sight passes through a longer part of the shallow layer.' } },
  { t: 'Rough roofs', s: 'Slower wind, more gusts', set: { scene: 'wharf', view: 'river', h: 15, gust: 1, kt: 15 },
    b: `<p>Buildings brake the wind near the ground. The average wind in a city is <b>weaker</b> than over fields, but it is more <b>gusty</b>, because every block makes eddies.</p>
<ul><li>Orange trails are gusts, blue trails are lulls. Higher up the flow is steady.</li><li>In the graph, green is the country and orange the city. The city slows the wind up to a greater height.</li><li>Between tall towers the wind can still be strong: it is squeezed through the gaps.</li></ul>`,
    acts: [['kt:8', '8 kt'], ['kt:15', '15 kt'], ['kt:25', '25 kt'], ['view:river', 'From the river'], ['view:sky', 'Skyline']],
    x: 'Greater roughness means a lower mean wind and more mechanical turbulence.',
    q: { q: 'What do buildings do to the wind near the ground?', a: ['Lower average speed, more gusts', 'Higher average speed, fewer gusts', 'No effect', 'They turn it by 180°'], c: 0, why: 'Friction slows the mean wind, and the obstacles create turbulence.' } },
  { g: 'Clouds, showers and fog' },
  { t: 'More cumulus over town', s: 'Higher base, longer into the evening', set: { scene: 'city', view: 'cloud', h: 16, cu: 1, kt: 6, dt: 4, heat: 0 },
    b: `<p>16:00 in July. The city air is warmer and rises more strongly, so more cumulus forms above it. The air is also <b>drier</b>, so the cloud base is higher.</p>
<ul><li>Satellites saw about 5 % more cloud over London than around it on spring and summer afternoons.</li><li>The base was about 200 m higher than in the country.</li><li>Heat from the streets keeps the clouds alive after they fade elsewhere.</li></ul>`,
    acts: [['h:12', '12:00'], ['h:14', '14:00'], ['h:16', '16:00'], ['h:19', '19:00'], ['view:cloud', 'Clouds'], ['view:over', 'Overview']],
    x: 'Cloud base of cumulus in feet ≈ (temperature − dew point) × 400. Warmer and drier means higher.',
    q: { q: 'City: 28 °C, dew point 14 °C. Country: 26 °C, dew point 15 °C. Where is the cumulus base higher?', a: ['Over the city, by about 1,200 ft', 'Over the country, by about 1,200 ft', 'Both the same', 'Over the city, by about 4,000 ft'], c: 0, why: 'City: 14 × 400 = 5,600 ft. Country: 11 × 400 = 4,400 ft.' } },
  { t: 'Showers downwind', s: 'Rain behind the city', set: { scene: 'city', view: 'rain', h: 17, cu: 1, cb: 1, kt: 10, dt: 5, heat: 0, ring: 1 },
    b: `<p>Rising air over the city can start a shower. It grows while the wind carries it away, so it often rains <b>behind</b> the city.</p>
<ul><li>85 studies together: 18 % more rain downwind and 16 % more over the city itself. Upwind there was no clear change.</li><li>The effect is largest some 20 to 50 km from the centre.</li><li>The white arcs mark 20, 30 and 40 km.</li></ul>`,
    acts: [['play:14', 'Watch it grow'], ['h:15', '15:00'], ['h:16', '16:00'], ['h:18', '18:00'], ['view:rain', 'Shower'], ['view:over', 'Overview']],
    x: 'Convection triggered by a city gives more showers over it and on its downwind side.',
    q: { q: 'Wind from the west, unstable summer afternoon. Where does a big city add the most showers?', a: ['Over the city and to its east', 'To its west', 'Only over parks', 'Nowhere'], c: 0, why: 'The air rises over the city, and the growing cells drift downwind.' } },
  { t: 'A hole in the fog', s: 'Clear city, blind country', set: { scene: 'city', view: 'over', h: 30, fog: 1, heat: 0, se: 'win', kt: 4, dt: -1.8 },
    b: `<p>06:00 in January. The country has cooled below its dew point and is covered in fog. The city is a few degrees warmer, stays above the dew point and has a <b>hole in the fog</b>.</p>
<ul><li>Over Delhi, satellites counted half as many foggy days as in the fields around it.</li><li>Do not rely on it: moist air or drifting fog can fill the hole.</li></ul>`,
    acts: [['h:22', '22:00'], ['h:26', '02:00'], ['h:30', '06:00'], ['h:35', '11:00'], ['heat:1', 'Heat map'], ['heat:0', 'Normal']],
    x: 'Radiation fog needs cooling to the dew point. City warmth delays or prevents it.',
    q: { q: 'Clear winter night with light wind. Where does radiation fog form first?', a: ['Over open country and low ground', 'Over the city centre', 'Over the warm river bank in town', 'Everywhere at the same time'], c: 0, why: 'The open country cools fastest and reaches the dew point first.' } },
  { t: 'Frost outside, mild in town', s: 'Read the right METAR', set: { scene: 'city', view: 'over', h: 30, se: 'win', heat: 1, places: 'air' },
    b: `<p>06:00 in January. The labels show the air temperature at four aerodromes. At London City it is around 0 °C, in the centre a little above. A few miles outside it is −3 °C.</p>
<ul><li>In the country expect frost on the wings, ice on taxiways and time for de-icing.</li><li>A METAR counts for the place where it is measured, not for the whole region.</li><li>The model leaves out height: Biggin Hill lies on a hill and has its own weather.</li></ul>`,
    acts: [['h:20', '20:00'], ['h:30', '06:00'], ['h:36', '12:00'], ['kt:5', '5 kt'], ['kt:18', '18 kt']],
    x: 'Frost can form in the country while a nearby city stays above 0 °C.',
    q: { q: 'London City reports +2 °C on a clear, calm winter night. What do you expect at a grass aerodrome 25 km outside?', a: ['Frost is likely', 'The same temperature', 'About 6 °C', 'No frost, because the city is close'], c: 0, why: 'On such nights the country is often 3 to 5 °C colder.' } },
  { g: 'What it means for the flight' },
  { t: 'Climbing out of the warm air', s: 'Outside air temperature after take-off', set: { scene: 'fly', view: 'side', fl: 'dep', h: 31, se: 'win', kt: 4 },
    b: `<p>07:00 in January, before sunrise. The E195-E2 leaves London City. It climbs out of the shallow layer of warm city air within seconds.</p>
<ul><li>The card shows the air temperature with height: orange over the city, green over the country.</li><li>In the city it gets colder as you climb, as usual.</li><li>Over the country you would first climb into <b>warmer</b> air: a surface inversion.</li><li>Above the shallow heat island both curves meet.</li></ul>`,
    acts: [['again:1', 'Take off again'], ['view:side', 'From the side'], ['view:chase', 'Behind']],
    x: 'In a surface inversion the temperature rises with height. Thrust and climb performance get worse as you climb into it.',
    q: { q: 'Clear, calm winter morning at a country aerodrome. What happens to the OAT just after take-off?', a: ['It rises', 'It falls by 2 °C per 1,000 ft', 'It stays at the ground value up to 5,000 ft', 'It drops suddenly'], c: 0, why: 'The coldest air lies on the ground. Above it is warmer until the top of the inversion.' } },
  { t: 'Use the right temperature', s: 'Density altitude at a city airport', set: { scene: 'fly', view: 'perf', fl: 'perf', h: 30.5, kt: 4 },
    b: `<p>06:30 after a clear July night. In the country it is 12 °C, at the edge of the centre 19 °C. The two bars show the take-off distance with each temperature.</p>
<ul><li>1 °C more adds about <b>120 ft</b> of density altitude.</li><li>For light aircraft, 10 °C more adds about 10 % to the take-off distance.</li><li>Take the temperature of your runway, not that of a station outside.</li></ul>`,
    acts: [['h:20.5', '20:30'], ['h:30.5', '06:30'], ['h:33', '09:00'], ['tab:fly', 'All the numbers']],
    x: 'Density altitude = pressure altitude + 120 ft for each °C above ISA.',
    q: { q: 'Sea level, 1013 hPa. The country has 20 °C, the city airport 25 °C. How much higher is the density altitude in the city?', a: ['About 600 ft', 'About 60 ft', 'About 1,500 ft', 'It is lower'], c: 0, why: '5 °C × 120 ft = 600 ft.' } },
  { t: 'Thermals on final', s: 'Bumps over warm roofs', set: { scene: 'fly', view: 'side', fl: 'arr', h: 15.5, th: 1, kt: 5 },
    b: `<p>15:30 in July, approach to runway 09 over the city. Air rises over warm roofs and roads and sinks over docks and parks. The aircraft is lifted and dropped.</p>
<ul><li>Expect to balloon over dark, dry surfaces and to sink over water.</li><li>Make small corrections and accept short changes in speed.</li><li>In the evening it gets smooth, but later than in the country.</li></ul>`,
    acts: [['th:1', 'Afternoon'], ['th:0', 'Smooth air'], ['again:1', 'Once more'], ['view:side', 'From the side'], ['view:chase', 'Behind']],
    x: 'Convective turbulence is strongest in the afternoon over dry, dark ground.',
    q: { q: 'On a sunny afternoon you cross from a built-up area to a wide dock on short final. What do you expect?', a: ['The aircraft tends to sink', 'The aircraft tends to rise', 'No change', 'A strong tailwind'], c: 0, why: 'Over the cooler water the rising air stops or reverses.' } },
];
let LES = null, curLes = -1;
const lessonItems = LESSONS.filter(l => !l.g);
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'urban-heat-islands', open: setupLesson, act, isActive }); }
function loadSet(s) { Object.assign(S, STD); for (const n in STD) if (s[n] !== undefined) S[n] = s[n]; S.rate = 1; }
function setupLesson(k) { curLes = k; if (k < 0) return; quizOff(); const s = lessonItems[k].set; loadSet(s); setScene(s.scene, s.view); S.play = !!s.play || s.scene === 'fly' && s.fl !== 'perf'; syncUi(); }
function openLesson(k) { if (k < 0) LES.list(); else LES.open(k, 0); }
const SCV = { city: ['over', 'map', 'sect', 'cloud', 'rain'], wharf: ['sky', 'top', 'river'], dio: ['both', 'street', 'land'], fly: ['side', 'chase', 'run', 'perf'] };
const CITYK = /^(heat|wall|line|dome|flow|cu|cb|fog|haze|towns)$/, DIOK = /^(hw|look|arr|rays)$/;
// Knöpfe in den Lektionen und im Menü. T: schaltet um, sonst setzt «schlüssel:wert»
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1), n = +v;
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'T') { act(v + ':' + (S[v] ? 0 : 1)); return; }
  if (k === 'view') { if (!SCV[S.scene].includes(v)) { const sc = Object.keys(SCV).find(q => SCV[q].includes(v)); setScene(sc, v); } else go(v); syncUi(); return; }
  if (k === 'play') { S.h = n; S.play = true; weather(); syncUi(); return; }
  if (k === 'again') { S.t = 0; S.play = true; syncUi(); return; }
  if (k === 'fl') { const o = { dep: { se: 'win', h: 31, kt: 4 }, arr: { h: 15.5, th: 1 }, perf: { h: 30.5, kt: 4 } }[v]; loadSet({ ...o, fl: v }); setScene('fly', v === 'perf' ? 'perf' : 'side'); S.play = v !== 'perf'; syncUi(); return; }
  if (CITYK.test(k) && S.scene !== 'city') setScene('city', 'over'); if (DIOK.test(k) && S.scene !== 'dio') setScene('dio', 'both');
  if (k === 'gust' && n) { if (S.scene !== 'wharf') setScene('wharf', 'river'); S.ir = 0; }
  if (k === 'th') { S.th = n; S.t = 0; S.play = true; weather(); syncUi(); return; }
  if (k === 'look' || k === 'se') S[k] = v; else S[k] = n;
  if (k === 'h' && S.scene !== 'fly') S.play = false;
  if (k === 'arr' && n) S.ir = S.rays = 0; if (k === 'ir' && n) S.gust = 0; if (k === 'ir' && n && S.scene === 'dio') S.arr = S.rays = 0; if (k === 'rays' && n) { S.arr = 0; S.ir = 0; if (S.view !== 'street') go('street'); }
  // Schnitt und Glocke zeigen dasselbe: nur eines auf einmal. Nebel: die Feuchte so, dass das Land in der Nacht den Taupunkt erreicht
  if (n) { if (k === 'wall') { S.dome = S.line = 0; if (S.view !== 'sect') go('sect'); } if (k === 'dome') S.wall = 0; if (k === 'line') { S.wall = 0; if (S.view !== 'sect') go('sect'); } if (k === 'fog') { S.heat = 0; S.dt = S.se === 'win' ? -1.8 : 3; if (S.view === 'cloud' || S.view === 'rain') go('over'); } if (k === 'cu') { S.heat = 0; S.dt = 4; S.wall = S.dome = S.fog = 0; if (S.h > 20) S.h = 16; } if (k === 'haze' || k === 'towns') S.heat = 0; if (k === 'heat' && S.towns) S.towns = 0; }
  if (k === 'cu' && !n) S.dt = S.cb = 0; if (k === 'se' && S.fog) S.dt = v === 'win' ? -1.8 : 3;
  weather(); if (S.scene === 'dio' && k === 'hw') { rayK = ''; go(S.view); } syncUi();
}
function isActive(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1); if (k === 'T') return CITYK.test(v) ? S.scene === 'city' && !!S[v] : (S.scene === 'dio' || S.scene === 'wharf') && !!S[v]; if (k === 'play' || k === 'again' || k === 'tab') return false;
  if (k === 'view') return S.view === v; if (k === 'fl') return S.scene === 'fly' && S.fl === v; if (k === 'look' || k === 'se') return S[k] === v; if (k === 'h') return !S.play && Math.abs(S.h - +v) < 0.02; return S[k] === +v;
}
