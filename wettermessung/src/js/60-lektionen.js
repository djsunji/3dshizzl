// Lektionen (Englisch, EASA-Begriffe): Watch · Try it · Exam tip · Question. set stellt Lage, Zeit und Ansicht ein.
const LESSONS = [
  { g: 'At the aerodrome' },
  { t: 'The weather garden', s: 'One instrument for each part of the METAR', labels: ['Wind mast', 'Ceilometer', 'Screen', 'Barometer', 'Rain gauge'],
    set: { mode: 'st', wx: 'fair', view: 'all', t: 0, play: true },
    b: `<p>Every number in a METAR comes from an instrument. This is the weather garden beside the touchdown zone, where most of them stand.</p>
<ul><li><b>Wind mast</b>: direction and speed, 10 m above the ground.</li><li><b>Screen</b>: temperature and dew point.</li><li><b>Barometer</b>: pressure, for QNH and QFE.</li><li><b>Ceilometer</b>: height of the cloud base.</li><li><b>Rain gauge</b> and <b>forward scatter sensor</b>: precipitation and visibility.</li></ul>`,
    acts: [['view:mast', 'Wind mast'], ['view:hut', 'Screen'], ['view:baro', 'Barometer'], ['view:rain', 'Rain gauge']],
    x: 'Surface observations are made <b>at the aerodrome</b> and describe the weather there: wind, visibility, RVR, present weather, cloud, temperature, dew point and pressure.',
    q: { q: 'Which instrument measures the height of the cloud base at an aerodrome?', a: ['Ceilometer', 'Transmissometer', 'Anemometer', 'Psychrometer'], c: 0, why: 'The ceilometer sends light pulses upwards and times their echo. The transmissometer measures visibility.' } },
  { t: 'Wind at 10 metres', s: 'Cups, vane and ultrasound', labels: ['Cup anemometer', 'Wind vane', 'Ultrasonic sensor'],
    set: { mode: 'st', wx: 'fair', view: 'mast', t: 0, play: true },
    b: `<p>Friction slows the wind near the ground. So everybody measures at the same height: <b>10 m (30 ft)</b>, away from buildings and trees.</p>
<ul><li><b>Cup anemometer</b>: the wind turns the cups, the rate of rotation gives the speed.</li><li><b>Wind vane</b>: its tip points to where the wind comes <b>from</b>.</li><li><b>Ultrasonic sensor</b>: sound travels faster with the wind than against it. It gives speed and direction and has no moving parts.</li></ul>`,
    acts: [['wx:light', 'Light wind'], ['wx:fair', 'Steady, 9 kt'], ['wx:gusty', 'Gusty, 15 kt']],
    x: 'Surface wind is observed at <b>10 ± 1 m</b> above the ground. In the METAR the direction is <b>true</b>, from the tower and in the ATIS it is <b>magnetic</b>.',
    q: { q: 'At which height is the surface wind measured?', a: ['10 m', '2 m', '2.5 m', '50 m'], c: 0, why: 'The standard height is 10 m, about 30 ft. Temperature is measured at about 2 m and RVR at about 2.5 m.' } },
  { t: 'Two minutes or ten?', s: 'Averages and gusts',
    set: { mode: 'st', wx: 'gusty', view: 'mast', t: 330, play: true },
    b: `<p>The wind never stands still, so the report gives an average. The length of the average depends on who needs it.</p>
<ul><li><b>METAR and SPECI: 10 minutes.</b></li><li><b>Tower display and local reports: 2 minutes.</b> For take-off and landing the newest wind counts.</li><li>A <b>gust</b> is the highest 3-second average of the last 10 minutes. The METAR gives it if it is <b>10 kt or more</b> above the mean.</li></ul>
<p>Open <b>Values</b> and compare both averages with the trace.</p>`,
    acts: [['wx:gusty', 'Gusty wind'], ['wx:fair', 'Steady wind'], ['tab:st', 'See the wind trace']],
    x: 'METAR wind: mean of <b>10 min</b>. Wind from the tower: mean of <b>2 min</b>. Gust: at least <b>10 kt</b> above the mean speed.',
    q: { q: 'The mean wind is 14 kt and the highest gust in the last ten minutes was 22 kt. What does the METAR say about gusts?', a: ['Nothing, the difference is below 10 kt', 'G22', 'G08', 'VRB'], c: 0, why: 'Gusts go into the METAR only if they exceed the mean speed by 10 kt or more. Here the difference is 8 kt.' } },
  { t: 'A front changes the wind', s: 'When ten minutes are too long',
    set: { mode: 'st', wx: 'front', view: 'mast', t: 840, play: true },
    b: `<p>At 15 minutes a cold front passes. The wind veers from 200° to 290° and doubles. Watch how the 2-minute mean follows quickly and the 10-minute mean lags behind.</p>
<ul><li>An abrupt and lasting change of <b>30° or more</b> with 10 kt or more is a <b>marked discontinuity</b>.</li><li>After it the METAR uses only the data <b>since the change</b>, so the averaging time gets shorter.</li><li>A strong change between two METARs is a reason for a <b>SPECI</b>.</li></ul>`,
    acts: [['t:840', 'Just before the front'], ['t:960', 'One minute after'], ['t:1200', 'Five minutes after'], ['view:all', 'Garden in the rain']],
    x: 'The METAR mean covers 10 minutes, <b>except after a marked discontinuity</b>: then only the time after the change.',
    q: { q: 'A front has just passed and the wind has changed abruptly. Which wind tells the pilot on final most?', a: ['The 2-minute mean from the tower', 'The 10-minute mean in the last METAR', 'The forecast wind in the TAF', 'The wind at FL050'], c: 0, why: 'The 2-minute mean reacts fastest. The last METAR can still contain the wind from before the front.' } },
  { t: 'Temperature in the shade', s: 'The screen keeps the sun out', labels: ['Screen', 'Dry bulb', 'Wet bulb'],
    set: { mode: 'st', wx: 'fair', view: 'hut', t: 0, temp: 18, rh: 55 },
    b: `<p>A thermometer in the sun measures its own heating, not the air. So it stands in a white screen with slats: air gets in, sunlight does not.</p>
<ul><li>Height: <b>1.25 to 2 m</b> above short grass.</li><li>The door opens away from the sun.</li><li>Automatic stations use a small stack of white plates with an electric sensor and a <b>fan</b>.</li><li>Over a hot runway the air can be warmer than in the screen.</li></ul>`,
    acts: [['view:hut', 'Screen'], ['view:vent', 'Automatic sensor'], ['temp:30', 'Hot day, 30 °C'], ['temp:-5', 'Cold day, −5 °C']],
    x: 'Surface temperature: measured in a <b>ventilated screen</b>, 1.25 to 2 m above the ground. The METAR rounds it to whole degrees, minus is written <b>M</b>.',
    q: { q: 'Why does the thermometer stand in a white screen with slats?', a: ['It must measure the air without heating by the sun', 'It must be protected from hail', 'It must stay at a constant temperature', 'It must not be seen from the air'], c: 0, why: 'The screen blocks radiation from sun and ground, while the slats let the air pass freely.' } },
  { t: 'Humidity: two thermometers', s: 'Dry bulb, wet bulb and dew point', labels: ['Dry bulb', 'Wet bulb'],
    set: { mode: 'st', wx: 'fair', view: 'hut', t: 0, temp: 18, rh: 55 },
    b: `<p>The bulb of the second thermometer sits in a wet cloth. Water evaporates and cools it. The drier the air, the bigger the difference. Both together are a <b>psychrometer</b>.</p>
<ul><li>Dry air: the wet bulb is far below the dry bulb.</li><li>Air at 100 %: nothing evaporates, <b>both show the same</b>, and so does the dew point.</li><li>In all other cases: dew point below wet bulb below dry bulb.</li><li>Automatic stations measure humidity with a <b>thin film</b> whose electric capacity changes with moisture.</li></ul>`,
    acts: [['rh:25', 'Dry, 25 %'], ['rh:55', 'Medium, 55 %'], ['rh:85', 'Moist, 85 %'], ['rh:100', 'Saturated, 100 %']],
    x: 'Order: <b>temperature ≥ wet-bulb temperature ≥ dew point</b>. All three are equal at 100 % relative humidity.',
    q: { q: 'Dry-bulb and wet-bulb thermometer show the same value. What does that mean?', a: ['The relative humidity is 100 %', 'The air is completely dry', 'The dew point is 0 °C', 'The wet cloth has dried out in dry air'], c: 0, why: 'In saturated air no water evaporates from the cloth, so there is no cooling.' } },
  { t: 'Pressure: from QFE to QNH', s: 'Measured once, reported twice', labels: ['Barometer', 'Static head'],
    set: { mode: 'st', wx: 'fair', view: 'baro', t: 0, qfe: 960 },
    b: `<p>The barometer measures the pressure at the station. A tube leads to a static head outside, so that wind on the cabinet does not disturb the reading.</p>
<ul><li>Related to the aerodrome elevation this is <b>QFE</b>.</li><li>Reduced to mean sea level with the <b>standard atmosphere</b> it becomes <b>QNH</b>. Here the elevation is 490 m (1,608 ft).</li><li>QNH is worked out in tenths and then <b>rounded down</b> to whole hectopascals. 1012.9 becomes Q1012.</li></ul>`,
    acts: [['qfe:960', 'QFE 960 hPa'], ['qfe:955', 'QFE 955 hPa'], ['qfe:940', 'Deep low, 940 hPa'], ['qfe:975', 'High, 975 hPa']],
    x: 'QNH is <b>rounded down</b>. Then the altimeter shows a little too low, never too high, and you are on the safe side.',
    q: { q: 'The calculated QNH is 1015.8 hPa. What does the METAR show?', a: ['Q1015', 'Q1016', 'Q1015.8', 'Q1010'], c: 0, why: 'QNH and QFE are always rounded down to the next lower whole hectopascal.' } },
  { g: 'Cloud base' },
  { t: 'A pulse of light', s: 'How a ceilometer measures height', labels: ['Laser pulse', 'Cloud base', 'Ceilometer'],
    set: { mode: 'cl', base: 2500, ok: 7, view: 'side', t: 0, play: true },
    b: `<p>The ceilometer sends short pulses of infrared laser light straight up. The droplets of the cloud base scatter a little of it back. The time there and back gives the height.</p>
<ul><li>Height = speed of light × time ÷ 2.</li><li>From 2,500 ft the echo comes back after only <b>5 microseconds</b>. The pulse here is slowed down very much.</li><li>The real light is invisible. It is drawn red here.</li><li>Typical range: 25,000 ft.</li></ul>`,
    acts: [['base:800', 'Base 800 ft'], ['base:2500', 'Base 2,500 ft'], ['base:5000', 'Base 5,000 ft'], ['view:inst', 'At the instrument']],
    x: 'Ceilometer: <b>time of flight</b> of a vertical laser pulse. In the METAR the cloud base is a height <b>above the aerodrome</b>, not above sea level.',
    q: { q: 'What does a ceilometer measure directly?', a: ['The time a light pulse needs to the cloud and back', 'The temperature of the cloud base', 'The brightness of the sky', 'The electric charge of the cloud'], c: 0, why: 'The height follows from the travel time and the speed of light.' } },
  { t: 'One point, thirty minutes', s: 'How cloud amount is found', labels: ['Laser pulse', 'Ceilometer'],
    set: { mode: 'cl', base: 2500, ok: 4, view: 'side', t: 0, play: true },
    b: `<p>The laser sees only one point of the sky. The amount comes from waiting: the clouds drift across the beam.</p>
<ul><li>The computer collects the hits of the last <b>30 minutes</b>. The last 10 minutes count double.</li><li>Cloud above the instrument for half of the time gives about 4 oktas, <b>SCT</b>.</li><li>Clouds that never cross the beam are <b>not counted</b>.</li><li>If the sky changes quickly, the report comes late.</li></ul>`,
    acts: [['ok:2', 'Few clouds'], ['ok:4', 'Scattered'], ['ok:6', 'Broken'], ['view:up', 'Look up along the beam'], ['tab:cl', 'See the 30-minute record']],
    x: 'FEW 1–2, SCT 3–4, BKN 5–7, OVC 8 oktas. An automatic station works out the amount from <b>time</b>, a human observer sees the whole sky.',
    q: { q: 'A single large cloud stands beside the aerodrome and does not drift over the ceilometer. What happens in an automatic report?', a: ['The cloud is missing in the report', 'It is reported as FEW', 'It is reported as OVC', 'The report gives its top'], c: 0, why: 'The instrument measures only vertically above itself. What does not cross the beam is not seen.' } },
  { t: 'Layers and ceiling', s: 'Which base is the ceiling?', labels: ['Cloud base', 'Second layer'],
    set: { mode: 'cl', base: 2000, ok: 3, two: true, view: 'side', t: 0, play: true },
    b: `<p>Two layers: scattered cumulus below, altocumulus at 9,000 ft above. The laser reaches the upper layer only through the gaps.</p>
<ul><li>Amounts are reported from the <b>lowest layer upwards</b>.</li><li><b>Ceiling</b>: the base of the lowest layer that covers <b>more than half</b> of the sky (BKN or OVC), below 20,000 ft.</li><li>FEW and SCT are never a ceiling.</li><li>A solid lower layer hides everything above it.</li></ul>`,
    acts: [['ok:3', 'Lower layer scattered'], ['ok:7', 'Lower layer broken'], ['ok:8', 'Lower layer overcast'], ['view:over', 'From above']],
    x: 'Ceiling = lowest layer with <b>more than 4 oktas</b> below 20,000 ft. SCT020 BKN090: the ceiling is <b>9,000 ft</b>.',
    q: { q: 'METAR extract: FEW008 SCT015 BKN040 OVC090. What is the ceiling?', a: ['4,000 ft', '800 ft', '1,500 ft', '9,000 ft'], c: 0, why: 'The lowest layer that covers more than half of the sky is BKN at 4,000 ft.' } },
  { t: 'When there is no base', s: 'Fog and vertical visibility', labels: ['Laser pulse', 'Ceilometer'],
    set: { mode: 'cl', ob: 'fog', view: 'inst', t: 0, play: true },
    b: `<p>In fog the light comes back from everywhere, starting at the ground. There is no cloud base to find.</p>
<ul><li>The instrument then gives the <b>vertical visibility</b>: how far one can see straight up.</li><li>METAR: <b>VV</b> and hundreds of feet. VV003 means 300 ft.</li><li><b>VV///</b>: sky obscured, vertical visibility not known.</li><li>In rain the drops also send an echo, but the cloud base gives a stronger one.</li></ul>`,
    acts: [['ob:fog', 'Fog'], ['ob:rain', 'Rain'], ['ob:none', 'No obstruction'], ['view:side', 'Side view']],
    x: '<b>VV</b> stands in the place of the cloud group when the sky is obscured. It is a vertical <b>visibility</b>, not a cloud base.',
    q: { q: 'What does VV002 in a METAR mean?', a: ['Sky obscured, vertical visibility 200 ft', 'Cloud base 2,000 ft', 'Visibility 200 m', 'Variable wind, 2 kt'], c: 0, why: 'The figures are hundreds of feet. VV replaces the cloud group when no base can be seen.' } },
  { g: 'Visibility and RVR' },
  { t: 'The transmissometer', s: 'How much light arrives?', labels: ['Transmitter', 'Receiver'],
    set: { mode: 'vs', mor: 300, pat: 'even', lum: 'day', view: 'trans', t: 0, play: true },
    b: `<p>A transmitter shines at a receiver across a known distance, here 50 m. Fog scatters and absorbs part of the light. The rest tells how thick the fog is.</p>
<ul><li>From the loss follows the <b>meteorological optical range (MOR)</b>: the distance after which only <b>5 %</b> of the light is left.</li><li>MOR 300 m: about 60 % arrives. MOR 100 m: only 22 %.</li><li>Very exact in thick fog. In good visibility almost nothing is lost, so the measurement becomes less exact.</li><li>Dirt on the windows looks like fog, so they must stay clean.</li></ul>`,
    acts: [['mor:100', 'MOR 100 m'], ['mor:300', 'MOR 300 m'], ['mor:800', 'MOR 800 m'], ['mor:3000', 'MOR 3,000 m']],
    x: 'Transmissometer: measures the <b>transmission</b> of light along a fixed baseline beside the runway, about 2.5 m above it.',
    q: { q: 'What does a transmissometer measure?', a: ['The loss of light between a transmitter and a receiver', 'The light scattered to the side by one small volume', 'The travel time of a light pulse', 'The brightness of the runway lights'], c: 0, why: 'The light that arrives across a known baseline gives the transmission and from it the visibility.' } },
  { t: 'The forward scatter sensor', s: 'Fog in a small volume', labels: ['Sampling volume', 'Forward scatter sensor'],
    set: { mode: 'vs', mor: 300, pat: 'even', lum: 'day', view: 'scat', t: 0, play: true },
    b: `<p>This sensor works the other way round. The receiver does not look at the transmitter. It sees only the light that droplets in the small volume between them scatter forward.</p>
<ul><li>Clear air: <b>almost no signal</b>. Thick fog: strong signal.</li><li>One mast is enough, it is cheaper and works over a wide range of visibility.</li><li>Many also recognise <b>present weather</b>: rain, snow or drizzle.</li><li>The volume is tiny. Fog 100 m away is not noticed.</li></ul>`,
    acts: [['mor:100', 'MOR 100 m'], ['mor:300', 'MOR 300 m'], ['mor:3000', 'MOR 3,000 m'], ['view:trans', 'Compare the transmissometer']],
    x: 'RVR may be measured with <b>transmissometers or forward scatter meters</b>. More fog: the transmissometer gets less light, the scatter sensor more.',
    q: { q: 'The fog gets thicker. What happens to the signal of a forward scatter meter?', a: ['It gets stronger', 'It gets weaker', 'It stays the same', 'It arrives later'], c: 0, why: 'More droplets scatter more light into the receiver. With a transmissometer less light arrives.' } },
  { t: 'RVR is calculated', s: 'What the pilot can see', labels: ['RVR'],
    set: { mode: 'vs', mor: 300, pat: 'even', lum: 'day', li: 100, view: 'eye', t: 0 },
    b: `<p>You stand on the centre line in the touchdown zone. The pink line is the <b>runway visual range</b>: how far a pilot sees the markings or the lights.</p>
<ul><li>Three things go in: the <b>transmission</b> of the air, the <b>intensity of the runway lights</b> and the <b>brightness of the background</b>.</li><li>Brighter lights: more RVR. The air is the same.</li><li>By night the eye is more sensitive. The same fog gives a much greater RVR than by day.</li></ul>`,
    acts: [['li:100', 'Lights 100 %'], ['li:10', 'Lights 10 %'], ['lum:day', 'Day'], ['lum:night', 'Night'], ['mor:150', 'Thicker fog']],
    x: 'RVR is <b>not measured directly</b>. It is worked out from transmission, light intensity and background luminance, for the pilot on the <b>centre line</b>.',
    q: { q: 'Fog and light setting stay the same. When is the RVR greatest?', a: ['At night', 'In sunlit fog', 'On a normal day', 'It is always the same'], c: 0, why: 'Against a dark background the eye detects much weaker lights, so they are visible from farther away.' } },
  { t: 'Three places on the runway', s: 'Touchdown, midpoint, stop end', labels: ['Touchdown', 'Midpoint', 'Stop end'],
    set: { mode: 'vs', mor: 350, pat: 'patch', lum: 'day', view: 'over', t: 0, play: true },
    b: `<p>Fog is often patchy. So RVR is measured at up to three places, not more than <b>120 m</b> from the centre line.</p>
<ul><li><b>Touchdown zone</b>: about 300 m behind the threshold.</li><li><b>Midpoint</b> and <b>stop end</b>: 1,000 to 1,500 m and about 300 m before the other end, depending on the runway length.</li><li>The tower reads them in this order: “RVR 600, 350, 450.”</li></ul>
<p>In this overview the fog is drawn thinner than it is.</p>`,
    acts: [['pat:patch', 'Fog patches'], ['pat:even', 'Even fog'], ['view:eye', 'Pilot in the touchdown zone'], ['view:over', 'Overview']],
    x: 'The order is always <b>touchdown zone, midpoint, stop end</b>. For RVR the measurements stand within 120 m of the centre line, about 2.5 m above the runway.',
    q: { q: 'ATC says: “RVR runway 05, 550, 400, 300.” What is the RVR at the stop end?', a: ['300 m', '550 m', '400 m', '417 m, the mean'], c: 0, why: 'The values follow the landing: touchdown zone, midpoint, stop end.' } },
  { t: 'Reading the RVR group', s: 'Averages, steps and tendency', labels: ['Touchdown'],
    set: { mode: 'vs', mor: 300, pat: 'thick', lum: 'day', view: 'trans', t: 300, play: true },
    b: `<p>The fog gets thicker. Compare in <b>Values</b> the 1-minute mean, which the tower sees, with the 10-minute mean for the METAR.</p>
<ul><li>Steps: <b>25 m</b> below 400 m, <b>50 m</b> from 400 to 800 m, <b>100 m</b> above.</li><li>Limits: <b>M0050</b> is less than 50 m, <b>P2000</b> more than 2,000 m.</li><li>Tendency: <b>U</b> up, <b>D</b> down, <b>N</b> no change. It compares the two halves of the 10 minutes and needs a difference of 100 m.</li></ul>`,
    acts: [['pat:thick', 'Fog thickens'], ['pat:lift', 'Fog thins'], ['t:300', 'Before the change'], ['t:700', 'During the change'], ['tab:vs', 'See the curves']],
    x: 'R05/0450D: RVR runway 05 touchdown zone 450 m, going <b>down</b>. Tower and local reports: <b>1-minute</b> mean, METAR: <b>10-minute</b> mean.',
    q: { q: 'What does R16/P2000 in a METAR mean?', a: ['RVR runway 16 is more than 2,000 m', 'RVR runway 16 is exactly 2,000 m', 'Visibility 2,000 m, probable', 'The runway is 2,000 m long'], c: 0, why: 'P stands for more than the highest value that is reported, M for less than the lowest.' } },
  { g: 'Up into the atmosphere' },
  { t: 'Balloon launch at Payerne', s: 'Twice a day, all over the world', labels: ['Balloon', 'Radiosonde', 'Parachute'],
    set: { mode: 'up', sea: 'sum', jet: 'jet', gas: 'norm', view: 'wide', t: 0, play: true },
    b: `<p>Payerne is the Swiss station for weather balloons. The balloon lifts a small box, the <b>radiosonde</b>, which sends its measurements by radio.</p>
<ul><li>Launch: about one hour before <b>00 and 12 UTC</b>, at more than 800 stations worldwide at the same time.</li><li>The sonde hangs about 30 m below the balloon, so that the balloon does not disturb the measurement.</li><li>It climbs about 1,000 ft per minute and reaches 35 km in under two hours.</li></ul>`,
    acts: [['t:16', 'Launch'], ['view:wide', 'Balloon'], ['view:sonde', 'Radiosonde'], ['t:1500', 'After 25 minutes']],
    x: 'Radiosonde ascents take place for <b>00 and 12 UTC</b>. They give the <b>vertical profile</b> of the atmosphere, which ground stations cannot.',
    q: { q: 'What is the main purpose of a radiosonde?', a: ['A vertical profile of temperature, humidity, pressure and wind', 'Pictures of the clouds from above', 'Measurement of the cloud amount', 'Relay of radio messages to aircraft'], c: 0, why: 'The sonde measures on its way from the ground to the stratosphere.' } },
  { t: 'What the sonde measures', s: 'Temperature, humidity, pressure', labels: ['Temperature sensor', 'Humidity sensor'],
    set: { mode: 'up', sea: 'win', jet: 'weak', gas: 'norm', view: 'sonde', t: 40, play: true },
    b: `<p>A winter morning with low stratus. The sonde climbs through the cloud. Watch the profile in <b>Values</b>.</p>
<ul><li>Temperature and dew point <b>close together</b>: cloud.</li><li>Above the cloud it suddenly gets <b>warmer</b>: the <b>inversion</b>.</li><li>Higher up the temperature falls again until the <b>tropopause</b>, then it stays about constant.</li><li>Pressure is measured or worked out from the GPS height.</li></ul>`,
    acts: [['t:80', 'In the stratus'], ['t:170', 'At the inversion'], ['t:1900', 'At the tropopause'], ['sea:sum', 'Summer day'], ['sea:win', 'Winter inversion']],
    x: 'From the profile the forecaster reads <b>stability, inversions, freezing level, cloud layers and tropopause</b>.',
    q: { q: 'In a sounding, temperature and dew point run close together between 2,000 and 4,000 ft. What is there most likely?', a: ['A cloud layer', 'A very dry layer', 'The tropopause', 'A jet stream'], c: 0, why: 'A small spread means air close to saturation, so cloud is likely.' } },
  { t: 'Wind from drifting', s: 'The balloon goes where the air goes', labels: ['Radiosonde', 'Track on the ground'],
    set: { mode: 'up', sea: 'sum', jet: 'jet', gas: 'norm', view: 'path', t: 5000, play: true },
    b: `<p>The sonde carries no wind sensor. The balloon drifts with the air, and <b>GPS</b> follows it. The movement over the ground is the wind.</p>
<ul><li>Blue arrows: the wind at each height. The longest one is the <b>jet stream</b> near the tropopause.</li><li>In a jet stream a balloon can travel over 200 km. This one lands beyond the Alps' northern valleys.</li><li>The profile is therefore not exactly vertical above the station.</li></ul>`,
    acts: [['jet:jet', 'Jet stream'], ['jet:weak', 'Weak wind'], ['view:down', 'Look down'], ['view:path', 'Whole flight']],
    x: 'Upper winds from a sounding: found by <b>tracking the balloon</b> (GPS, earlier radar), not with an anemometer.',
    q: { q: 'How does a modern radiosonde determine the wind?', a: ['From its GPS track', 'With a small cup anemometer', 'From the pressure change', 'From its rate of climb'], c: 0, why: 'The balloon moves with the air. Its horizontal movement is the wind.' } },
  { t: 'Bigger and bigger', s: 'Until it bursts', labels: ['Balloon', 'Parachute', 'Radiosonde'],
    set: { mode: 'up', sea: 'sum', jet: 'jet', gas: 'norm', view: 'wide', t: 6570, play: true },
    b: `<p>The pressure outside falls, so the gas expands. From 1.6 m at launch the balloon grows to about 8 m. Then the rubber tears.</p>
<ul><li>At 35 km the pressure is only about <b>6 hPa</b>. More than 99 % of the air is below.</li><li>After the burst a <b>parachute</b> slows the fall.</li><li>In the thin air it first drops fast, further down slower and slower.</li><li>More gas: faster climb, but the balloon bursts <b>lower</b>.</li></ul>`,
    acts: [['burst:1', 'Just before the burst'], ['gas:less', 'Less gas'], ['gas:norm', 'Normal'], ['gas:more', 'More gas'], ['view:path', 'Whole flight']],
    x: 'A balloon expands because the <b>static pressure falls</b> with height. It reaches about 30 to 35 km, well into the <b>stratosphere</b>.',
    q: { q: 'Why does a weather balloon burst?', a: ['The gas expands in the falling pressure until the skin tears', 'It freezes in the tropopause', 'The gas gets hot in the sun and catches fire', 'The jet stream tears it apart'], c: 0, why: 'By 35 km the pressure has dropped to well below one hundredth of the ground value and the diameter has grown about five times.' } },
  { t: 'Your aircraft measures too', s: 'AMDAR and air reports', labels: ['TAS', 'Wind', 'Ground speed'],
    set: { mode: 'ac', sea: 'sum', jet: 'jet', view: 'vec', t: 620, play: true },
    b: `<p>Airliners send weather data automatically. This is called <b>AMDAR</b>. This A321neo climbs out over the Alps and reports on the way.</p>
<ul><li>Temperature: the probe measures the <b>total</b> air temperature. The computer takes away the heating by speed and gets the <b>static</b> temperature.</li><li>Wind: the difference between <b>ground speed</b> (GPS and inertial) and <b>true airspeed</b>.</li><li>Every climb and descent gives a profile, much more often than twice a day.</li></ul>`,
    acts: [['view:vec', 'How wind is found'], ['view:path', 'All reports'], ['view:chase', 'Behind the aircraft'], ['t:60', 'Take-off'], ['t:1200', 'Cruise']],
    x: 'Pilots report too: <b>special air-reports</b> (AIREP SPECIAL) for severe turbulence, severe icing, thunderstorms with hail, volcanic ash and similar hazards.',
    q: { q: 'How does an airliner find the wind it reports?', a: ['From ground speed and track compared with true airspeed and heading', 'With a wind vane on the tail', 'From the weather radar', 'From the outside temperature'], c: 0, why: 'The wind is the vector difference between the movement over the ground and the movement through the air.' } },
  { g: 'From sensor to report' },
  { t: 'The METAR writes itself', s: 'AUTO and its limits',
    set: { mode: 'st', wx: 'front', view: 'all', t: 600, play: true },
    b: `<p>Open the <b>Station</b> tab: the METAR changes with the instruments. A cold front arrives at 15 minutes.</p>
<ul><li>Routine METARs come every hour or <b>half-hour</b>, a <b>SPECI</b> when something important changes in between.</li><li><b>AUTO</b>: made without a human observer.</li><li><b>//</b> or <b>///</b>: the system cannot observe this element.</li><li><b>NCD</b>: the automatic system detected no cloud.</li></ul>`,
    acts: [['tab:st', 'See the METAR'], ['t:600', 'Before the front'], ['t:1300', 'After the front'], ['view:rain', 'Rain gauge']],
    x: 'An automatic station sees only what is <b>at its sensors</b>. A shower or fog bank beside the aerodrome can be missing in an AUTO report.',
    q: { q: 'What does NCD in an automatic METAR mean?', a: ['The system detected no cloud', 'No cloud of operational significance', 'The ceilometer is out of service', 'No change is expected'], c: 0, why: 'NCD stands for no cloud detected and appears only in AUTO reports. Missing cloud data are shown with slashes.' } },
  { t: 'Which instrument for what?', s: 'The whole picture',
    set: { mode: 'st', wx: 'fair', view: 'all', t: 0, play: true },
    b: `<p>No single instrument sees everything. Together they fill the gaps:</p>
<ul><li><b>Ground station</b>: exact, all the time, at one point.</li><li><b>Radiosonde</b>: full profile up to 35 km, usually twice a day.</li><li><b>Aircraft</b>: many profiles near big airports, only where aircraft fly.</li><li><b>Weather radar</b>: precipitation over a wide area.</li><li><b>Satellite</b>: clouds everywhere, also over the oceans, seen from above.</li></ul>`,
    acts: [['tab:cl', 'Cloud base'], ['tab:vs', 'Visibility'], ['tab:up', 'Balloon']],
    x: 'Radar shows <b>precipitation</b>, not cloud. Satellites show <b>cloud tops</b>, not the base. The base comes from the <b>ceilometer</b>.',
    q: { q: 'You need the temperature profile up to 30 km. Which source gives it?', a: ['Radiosonde', 'Ceilometer', 'Transmissometer', 'Weather radar'], c: 0, why: 'Only the radiosonde measures directly from the ground into the stratosphere.' } },
];
const lessonItems = LESSONS.filter(l => l.t);
let LES = null, curLes = -1;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'wettermessung', open: setupLesson, act, isActive }); }
const DEF = { wx: 'fair', temp: 18, rh: 55, qfe: 960, base: 2500, ok: 5, two: false, ob: 'none', mor: 300, pat: 'even', lum: 'day', li: 100, pos: -1050, sea: 'sum', jet: 'jet', gas: 'norm' };
function setupLesson(k) { curLes = k; if (k < 0) return; const s = lessonItems[k].set; for (const n in DEF) S[n] = s[n] !== undefined ? s[n] : DEF[n]; setMode(s.mode, s.t || 0, s.view, !!s.play); }
function openLesson(k) { if (k < 0) LES.list(); else LES.open(k, 0); }
const valOf = (k, v) => typeof DEF[k] === 'number' ? +v : typeof DEF[k] === 'boolean' ? v === '1' : v;
function isActive(c) { const [k, v] = c.split(':'); return k === 'view' ? S.view === v : k in DEF ? S[k] === valOf(k, v) : false; }
// Knöpfe in den Lektionen und im Menü
function act(g) {
  const [k, v] = g.split(':'); if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'view') { go(v); return; }
  // «Watch from the start» heisst: an den Anfang dieser Lektion, nicht an den Anfang der Lage
  if (k === 't' || k === 'burst') { const t0 = v === '0' && curLes >= 0 ? lessonItems[curLes].set.t || 0 : +v; S.t = clamp(k === 'burst' ? RS.tb - 12 : t0, 0, endT()); S.play = true; shadowT = 0; if (S.mode === 'up' || S.mode === 'ac') go(S.view, true); changed(); syncUi(); return; }
  if (!(k in DEF)) return; S[k] = valOf(k, v);
  if (k === 'gas') { recompute(); S.t = RS.tb - 60; S.play = true; } if (k === 'wx' && S.wx === 'front') { S.t = 840; S.play = true; } if (k === 'pat' && v !== 'even') { S.t = 200; S.play = true; } if (k === 'sea' && S.mode === 'up') { S.t = 40; S.play = true; }
  restart();
}
