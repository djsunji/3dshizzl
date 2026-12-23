// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Lage, Flugweg, Radar und Ansicht ein (Schlüssel wie DEF in 10-basis.js).
// Inhalt nach EASA-Lernzielen 062 03 (Airborne Weather Radar) und 050 (Gewitter umfliegen), Quellen im README.
// Zahlen aus dem Modell stehen als <span data-v="…"> im Text und werden in lesAfter gefüllt.
const LESSONS = [
  { g: 'The radar in the nose' },
  { t: 'One antenna, two jobs', s: 'Weather and ground, 3 cm waves', set: { scn: 'one', s: 62, tilt: -2, view: 'nose' }, labels: ['Antenna', 'Radome'],
    b: `<p>Behind the radome of the A321neo sits a flat antenna. It swings from side to side and sends short pulses on about <b>9.3 GHz</b> (X band, wavelength about <b>3 cm</b>). Rain and wet hail send part of them back.</p>
<ul><li>First job: find <b>precipitation</b>. It does not see cloud droplets, fog or clear air turbulence.</li><li>Second job: <b>map the ground</b> with lakes, towns and coasts.</li><li>The radome must let the waves through. Dents, water or ice on it weaken the picture.</li></ul>`,
    acts: [['view:nose', 'Look inside the nose'], ['view:chase', 'Behind the A321'], ['view:over', 'The whole sweep'], ['view:nd', 'Navigation display']],
    x: 'Airborne weather radar: primary radar, X band, about 9 GHz and 3 cm. Tasks: detect weather (precipitation) and map the ground.',
    q: { q: 'What does the airborne weather radar really detect?', a: ['Precipitation such as rain and wet hail', 'Every kind of cloud', 'Clear air turbulence', 'Lightning'], c: 0, why: 'Only drops and hail are large enough for a strong echo at 3 cm wavelength.' } },
  { t: 'A beam like a torch', s: 'Wider with every mile', set: { scn: 'one', s: 0, tilt: -1, view: 'over' }, labels: ['Storm A', 'Beam'],
    b: `<p>For weather the antenna forms a narrow cone, the <b>pencil beam</b>. It is 3 to 5° wide, here <b>3.5°</b>. Like the light of a torch it gets wider with distance.</p>
<ul><li>Width ≈ range × beam width × 100 ft. At <b><span data-v="nm"></span></b> it is already <b><span data-v="width"></span></b> wide and high.</li><li>A bigger antenna makes a narrower beam and a sharper picture.</li><li>Far away the radar shows the average of everything inside the cone.</li></ul>`,
    acts: [['s:0|view:over', 'Far away'], ['s:80|view:over', 'Closer'], ['view:side', 'From the side'], ['view:chase', 'Behind the A321']],
    x: '1° is about 100 ft per NM. A 4° beam is 80 × 4 × 100 = 32,000 ft wide at 80 NM.',
    q: { q: 'A 3.5° beam at 40 NM is about how wide?', a: ['14,000 ft', '1,400 ft', '3,500 ft', '40,000 ft'], c: 0, why: '40 × 3.5 × 100 = 14,000 ft.' } },
  { t: 'What the colours mean', s: 'From green to magenta', set: { scn: 'one', s: 45, tilt: -2.5, view: 'nd' }, labels: [],
    b: `<p>The display does not show the cloud. It shows how strong the echo is, and this depends on the amount and size of the drops.</p>
<ul><li><b style="color:#16a34a">Green</b>: light, 0.7 to 4 mm/h (20 to 30 dBZ).</li><li><b style="color:#c79a00">Yellow</b>: moderate, 4 to 12 mm/h (30 to 40 dBZ).</li><li><b style="color:#e0263c">Red</b>: strong, above 12 mm/h (from 40 dBZ).</li><li><b style="color:#d42fc4">Magenta</b>: the strongest echoes, here from 50 dBZ. Many airline radars use magenta only for turbulence.</li><li>Black: no echo. That is not the same as no danger.</li></ul>`,
    acts: [['view:nd', 'The display'], ['view:pilot', 'Out of the window'], ['view:storm|xray:1', 'Echo inside the storm'], ['view:storm|xray:0', 'The cloud itself']],
    x: 'Order of intensity: green, yellow, red, magenta. A steep change of colour over a short distance means strong turbulence.',
    q: { q: 'Which order shows rising intensity?', a: ['Green, yellow, red, magenta', 'Yellow, green, magenta, red', 'Magenta, red, yellow, green', 'Green, red, yellow, magenta'], c: 0, why: 'Magenta stands for the strongest precipitation in the exam.' } },
  { t: 'What reflects well', s: 'Wet below, ice above', set: { scn: 'one', s: 62, tilt: -2.5, view: 'storm', xray: true, frz: true }, labels: ['Freezing level', 'Storm A'],
    b: `<p>Look into the storm. Water reflects about <b>five times</b> better than an ice particle of the same size. So the strong colours sit in the lower part, around and below the <b>freezing level</b>.</p>
<ul><li>From strong to weak: wet hail, rain, wet snow, dry hail, dry snow, ice crystals.</li><li>The anvil and the top are ice. The radar hardly sees them, but the danger is still there.</li><li>Storm A carries hail, so its red core reaches higher than in the storm without hail.</li></ul>`,
    acts: [['scn:one|s:62|tilt:-2.5', 'Storm with hail'], ['scn:soft|s:62|tilt:-5', 'Without hail'], ['scn:ice|s:30|tilt:-4', 'Old storm, mostly ice'], ['xray:0', 'Show the cloud'], ['xray:1', 'Show the echo']],
    x: 'Best reflector: wet hail. Worst: dry snow and ice crystals. Therefore point the beam at the part near and below the freezing level.',
    q: { q: 'Which part of a thunderstorm gives the strongest echo?', a: ['The lower part with rain and wet hail', 'The anvil', 'The overshooting top', 'The clear air beside it'], c: 0, why: 'Liquid water and wet hail reflect best. The upper part is ice.' } },
  { t: 'Level in every turn', s: 'The stabilised antenna', set: { scn: 'one', s: 30, fl: 250, tilt: -1, bank: 25, stab: true, view: 'nd' }, labels: [],
    b: `<p>The A321neo banks 25° to the right, but the beam stays level. The antenna gets <b>pitch and roll</b> from the attitude reference and moves against them.</p>
<ul><li>Switch the stabilisation off: the right side looks into the ground, the left side into the sky. The display now shows <b><span data-v="gside"></span></b>.</li><li>Straight ahead little changes. The further to the side, the bigger the error: up to 22° at the edge of the display.</li><li>Ground on one side only, in a turn: suspect the stabilisation.</li></ul>`,
    acts: [['stab:1', 'Stabilised'], ['stab:0', 'Not stabilised'], ['view:nd', 'Display'], ['view:chase', 'Behind'], ['bank:0', 'Wings level'], ['bank:25', 'Bank 25°']],
    x: 'The antenna is stabilised in pitch and roll by the attitude reference. The tilt angle counts from the horizontal, not from the nose.',
    q: { q: 'The tilt is −1°, the pitch attitude +5°. Where does the stabilised beam point?', a: ['1° below the horizontal', '4° above the horizontal', '6° above the horizontal', '6° below the horizontal'], c: 0, why: 'With a stabilised antenna the tilt counts from the horizontal.' } },
  { g: 'Tilt' },
  { t: 'Where does the beam point?', s: '100 ft per mile and degree', set: { scn: 'one', s: 0, tilt: -2, view: 'side' }, labels: ['Storm A', 'Beam centre'],
    b: `<p>Tilt moves the beam up or down. A simple rule tells you the height: <b>1° moves it 100 ft for every NM</b>.</p>
<ul><li>Storm A is <b><span data-v="nm"></span></b> away, tilt <b><span data-v="tilt"></span></b>. Rule: <b><span data-v="rule"></span></b> from your level.</li><li>So the middle of the beam passes the storm near <b><span data-v="mid"></span></b>. It covers <b><span data-v="span"></span></b>.</li><li>The curve of the earth lifts the real beam a little above this rule at long range.</li></ul>`,
    acts: [['tilt:1', '1° up'], ['tilt:0', '0°'], ['tilt:-2', '2° down'], ['tilt:-4', '4° down'], ['s:60|view:side', 'Closer'], ['s:0|view:side', 'Far']],
    x: 'Height change (ft) = range (NM) × tilt (°) × 100. For the lower edge of the beam subtract half the beam width from the tilt.',
    q: { q: 'FL350, tilt 2° down. How high is the middle of the beam at 50 NM?', a: ['FL250', 'FL300', 'FL340', 'FL150'], c: 0, why: '50 × 2 × 100 = 10,000 ft below FL350.' } },
  { t: 'Too high: the harmless storm', s: 'Green can be a lie', set: { scn: 'soft', s: 0, tilt: -0.5, view: 'side', xray: true }, labels: ['Storm A', 'Beam centre'],
    b: `<p>FL350, tilt ½° down. The beam cuts through the icy top. The display shows storm A only in <b><span data-v="seen"></span></b>. This is called <b>overscanning</b>.</p>
<ul><li>Tilt down step by step and watch the colour grow.</li><li>At 2° down the beam reaches the rain, and the true strength appears.</li><li>Raise the tilt to 0° and the storm is gone from the screen, but not from your route.</li></ul>`,
    acts: [['tilt:0', '0°'], ['tilt:-0.5', '½° down'], ['tilt:-1', '1° down'], ['tilt:-2', '2° down'], ['view:side', 'Side'], ['view:nd', 'Display']],
    x: 'With the tilt set too high, a thunderstorm may be shown too weak or not at all, because only its frozen upper part is scanned.',
    q: { q: 'Why may a thunderstorm stay invisible with too much up tilt?', a: ['The beam passes over the wet part', 'The pulses are too long', 'The storm absorbs all energy', 'The gain changes with tilt'], c: 0, why: 'The wet core lies below the beam. Ice crystals in the top give almost no echo.' } },
  { t: 'Too low: ground everywhere', s: 'Echoes that are not weather', set: { scn: 'one', s: 0, tilt: -6, view: 'over', lit: true }, labels: ['Storm A'],
    b: `<p>With 6° down the beam hits the plain of the river Po about <b><span data-v="gnm"></span></b> ahead. Fields, towns and mountains fill the display, and the storm drowns in them.</p>
<ul><li>The bright patches on the terrain are the places that send an echo back.</li><li>Mountains and towns reflect strongly, lakes hardly at all.</li><li>Raise the tilt until only the outer edge shows some ground.</li></ul>`,
    acts: [['tilt:-6', '6° down'], ['tilt:-3.5', '3.5° down'], ['tilt:-1.5', '1.5° down'], ['view:over', 'Overview'], ['view:nd', 'Display'], ['view:side', 'Side']],
    x: 'Ground returns appear where the beam meets the surface. The lower the tilt, the closer they come.',
    q: { q: 'You tilt further down. What happens to the ground returns?', a: ['They move closer to the aircraft', 'They move away', 'They disappear', 'They turn black'], c: 0, why: 'A steeper beam meets the ground at a shorter distance.' } },
  { t: 'Ground or storm?', s: 'The tilt test', set: { scn: 'one', s: 0, tilt: -3.5, view: 'nd' }, labels: [],
    b: `<p>Many echoes on the display. Which one is weather? Raise the tilt a little and watch: <b>ground fades first</b>, tall storms stay.</p>
<ul><li>At 3.5° down there is a lot of ground and one storm.</li><li>Raise to 1.5° down. The storm is still <b><span data-v="seen"></span></b>, most of the ground has gone.</li><li>Mountains fade later than the plain, because they reach up into the beam.</li></ul>`,
    acts: [['tilt:-3.5', '3.5° down'], ['tilt:-2.5', '2.5° down'], ['tilt:-1.5', '1.5° down'], ['tilt:-0.5', '0.5° down'], ['view:side', 'Side'], ['view:nd', 'Display']],
    x: 'To tell ground from weather, change the tilt. Returns that vanish quickly with a small increase are usually ground.',
    q: { q: 'An echo at 70 NM disappears when you raise the tilt by 1.5°. Another one at the same range stays. What is likely?', a: ['The first is ground, the second a tall storm', 'Both are ground', 'The first is hail, the second rain', 'The radar has failed'], c: 0, why: 'A tall storm still reaches into the raised beam.' } },
  { t: 'Tilt and range belong together', s: 'Four numbers for cruise', set: { scn: 'one', s: 0, rng: 160, tilt: -1.5, view: 'nd' }, labels: [],
    b: `<p>In cruise a good manual tilt shows some <b>ground returns at the outer edge</b> of the display. Then you know that the beam covers the space below you. Now: <b><span data-v="rng"></span></b>, tilt <b><span data-v="tilt"></span></b>.</p>
<ul><li>Rule of thumb (Airbus): 320 NM 1° down, 160 NM 1.5° down, 80 NM 3.5° down, 40 NM 6° down.</li><li>Every new range needs a new tilt.</li><li>Use long ranges to plan and short ranges to look closely. The two pilots set different ranges.</li></ul>`,
    acts: [['rng:160|tilt:-1.5', '160 NM, 1.5° down'], ['rng:80|tilt:-3.5', '80 NM, 3.5° down'], ['rng:40|tilt:-6', '40 NM, 6° down'], ['rng:40|tilt:-1.5', '40 NM, wrong tilt'], ['view:side', 'Side'], ['view:nd', 'Display']],
    x: 'High cruise, manual tilt: keep ground returns at the top of the display. Change the tilt whenever range or altitude changes.',
    q: { q: 'You change from 160 NM to 40 NM range at FL350. What do you do with the tilt?', a: ['Lower it to about 6° down', 'Raise it to 4° up', 'Leave it', 'Set 0°'], c: 0, why: 'At short range the beam must look down more steeply to cover the storms ahead.' } },
  { t: 'A storm below you', s: 'It fades, but it is still there', set: { scn: 'low', s: 30, rng: 80, tilt: -2, view: 'side', play: true }, labels: ['Storm A', 'Beam centre'],
    b: `<p>This storm tops at FL250 and still grows. You fly towards it with a fixed tilt of 2° down. Distance <b><span data-v="nm"></span></b>, colour on the display: <b><span data-v="seen"></span></b>.</p>
<ul><li>As you come closer, the beam slides over the top. The echo weakens and disappears.</li><li>Nothing has improved. Tilt down and it returns.</li><li>Growing storms can rise faster than you climb. Leave at least 5,000 ft above the top.</li></ul>`,
    acts: [['s:30|tilt:-2|play:1', 'Fly again, tilt fixed'], ['s:85|tilt:-2|play:0', '20 NM, 2° down'], ['s:85|tilt:-6|play:0', '20 NM, 6° down'], ['view:side', 'Side'], ['view:chase', 'Behind']],
    x: 'When you approach a storm, the tilt must go down with the range. An echo that disappears can still be on your track.',
    q: { q: 'An echo ahead gets weaker while you approach at constant tilt. What do you do first?', a: ['Tilt down and look again', 'Continue, the storm dies', 'Increase the range', 'Switch to MAP'], c: 0, why: 'Probably the beam now passes over the top of the storm.' } },
  { t: 'How high is the top?', s: 'Measure with the tilt', set: { scn: 'one', s: 0, tilt: 1, view: 'side' }, labels: ['Storm A', 'Beam centre'],
    b: `<p>Raise the tilt until the echo just disappears. Then the <b>lower edge</b> of the beam touches the top of the echo.</p>
<ul><li>Top = your level + range × (tilt − ½ beam width) × 100 ft.</li><li>Now: tilt <b><span data-v="tilt"></span></b>, echo <b><span data-v="seen"></span></b>, lower edge at <b><span data-v="lo"></span></b>.</li><li>The cloud of storm A really tops at <b><span data-v="real"></span></b>. The radar top is lower because the highest part is dry ice.</li></ul>`,
    acts: [['tilt:0', '0°'], ['tilt:1', '1° up'], ['tilt:1.5', '1.5° up'], ['tilt:2', '2° up, echo gone'], ['view:side', 'Side'], ['view:nd', 'Display']],
    x: 'Height of the echo top above or below you (ft) = range (NM) × (tilt − half the beam width) × 100.',
    q: { q: 'FL330, beam width 4°. The echo at 60 NM disappears at tilt +1°. How high is its top?', a: ['27,000 ft', '33,000 ft', '39,000 ft', '51,000 ft'], c: 0, why: 'Tilt minus half the beam width is −1°. 60 × −1 × 100 = −6,000 ft: 33,000 − 6,000 = 27,000 ft.' } },
  { t: 'Take-off and climb', s: 'Four degrees up', set: { scn: 'climb', rt: 'dep', s: 6, rng: 80, tilt: 4, view: 'side', play: true, rate: 5 }, labels: ['Storm A', 'Beam centre'],
    b: `<p>After take-off from Malpensa the aircraft climbs towards storm A. A tilt of <b>4° up</b> keeps the ground out and looks along the climb path. Now you pass <b><span data-v="alt"></span></b>, the storm is <b><span data-v="nm"></span></b> away and shows <b><span data-v="seen"></span></b>.</p>
<ul><li>Before take-off, scan up to 15° up along the departure if you expect storms.</li><li>In the climb, lower the tilt step by step until the ground returns sit at the top edge again.</li><li>In the descent do the opposite. For the approach use about 4° up.</li></ul>`,
    acts: [['s:6|tilt:4|play:1', 'Climb, 4° up'], ['s:6|tilt:-2|play:1', 'Climb, 2° down'], ['s:85|tilt:4|play:0', 'Later, still 4° up'], ['s:85|tilt:-1|play:0', 'Later, lowered'], ['view:side', 'Side'], ['view:nd', 'Display']],
    x: 'Take-off and approach: about 4° up. Climb: lower the tilt with altitude. Descent: raise it again.',
    q: { q: 'Why does the tilt go down during the climb?', a: ['The wet part of the storms drops below your level', 'The antenna gets colder', 'The ground returns get stronger', 'The beam gets narrower'], c: 0, why: 'The higher you are, the more you must look down to reach the rain near the freezing level.' } },
  { t: 'Automatic tilt', s: 'Several looks, one picture', set: { scn: 'low', s: 82, rng: 40, auto: true, view: 'side' }, labels: ['Storm A'],
    b: `<p>Modern radars scan at several tilt angles, keep the result in memory and remove the ground with a terrain database. For each distance they show the useful layer, so the beam seems to bend towards the wet part.</p>
<ul><li>Storm A below you: automatic <b><span data-v="seen"></span></b>. Now compare with a fixed 1° down.</li><li>Use AUTO as the normal setting. Go to manual for a moment to study a storm, then back to AUTO.</li><li>AUTO does not know your plan. You still choose the range and judge the picture.</li></ul>`,
    acts: [['auto:1', 'AUTO'], ['auto:0|tilt:-1', 'Manual, 1° down'], ['auto:0|tilt:-6', 'Manual, 6° down'], ['view:side', 'Side'], ['view:nd', 'Display']],
    x: 'Multi-scan radars combine low and high beams and suppress ground clutter. Autotilt follows altitude, range and terrain.',
    q: { q: 'What is the main gain of a multi-scan radar?', a: ['One picture from several tilt angles without ground returns', 'It sees clear air turbulence', 'It needs no antenna', 'It sees through heavy rain'], c: 0, why: 'It scans several layers and joins them. Attenuation remains a problem.' } },
  { g: 'Gain and radar shadow' },
  { t: 'Gain: find the worst one', s: 'Turn it down for a moment', set: { scn: 'field', s: 25, tilt: -2.5, view: 'nd' }, labels: [],
    b: `<p>In <b>CAL</b> (or AUTO) the colours match the rain. Four storms look bad. Which one is the worst? <b>Reduce the gain</b>: weak echoes disappear first.</p>
<ul><li>Now B is <b><span data-v="cB"></span></b>, C is <b><span data-v="cC"></span></b>, A is <b><span data-v="cA"></span></b>.</li><li>The echo that stays longest is the strongest storm.</li><li>High up you may raise the gain to see ice better. Then the colours are too strong.</li><li>Always go back to CAL afterwards.</li></ul>`,
    acts: [['gain:0', 'CAL'], ['gain:-8', '−8 dB'], ['gain:-14', '−14 dB'], ['gain:8', '+8 dB'], ['view:over', 'Overview'], ['view:nd', 'Display']],
    x: 'Manual gain is for analysis only. Reduced gain shows the strongest cells. Return to CAL or AUTO, else storms look too weak.',
    q: { q: 'You forgot the gain at −10 dB. What is the danger?', a: ['Dangerous storms look harmless', 'Harmless rain looks dangerous', 'The range gets shorter', 'The tilt becomes wrong'], c: 0, why: 'Red becomes yellow or green, green disappears.' } },
  { t: 'The radar shadow', s: 'Black does not mean clear', set: { scn: 'hide', s: 20, tilt: -3, view: 'over', shad: true, xray: true }, labels: ['Storm A', 'Storm B', 'Radar shadow'],
    b: `<p>Heavy rain takes the energy out of the beam (<b>attenuation</b>). Behind storm A nothing comes back. In the violet zone hides storm B, but the display shows B as: <b><span data-v="cB"></span></b>.</p>
<ul><li>Fly 35 km further east and further ahead: now B is <b><span data-v="cB2"></span></b> on the display.</li><li>Black behind red or magenta is the most dangerous black on the screen.</li><li>A sharp edge on the far side of an echo, or a notch in it, points to a shadow.</li></ul>`,
    acts: [['x0:0|s:20|view:over', 'Straight behind A'], ['x0:35|s:62|view:over', 'From the east'], ['view:nd', 'Display'], ['view:over', 'Overview'], ['xray:0', 'Show the clouds'], ['xray:1', 'Show the echoes']],
    x: 'X band suffers strongly from attenuation in heavy rain. The area behind strong precipitation (shadow area) is not scanned.',
    q: { q: 'Behind a red echo the display is black. What do you conclude?', a: ['The area is unknown and may hide storms', 'The area is free of weather', 'There is a lake', 'The range is set too long'], c: 0, why: 'The beam does not get through. Never plan a route through a shadow.' } },
  { t: 'Let the ground tell you', s: 'The shadow test', set: { scn: 'hide', s: 20, tilt: -3.5, view: 'over', lit: true }, labels: ['Storm A'],
    b: `<p>A trick shows the shadow: tilt down until ground returns appear all around. <b>Where the ground is missing behind a storm, the beam did not get through.</b></p>
<ul><li>Left and right of storm A the Alps light up. Behind it they stay dark.</li><li>Raise the tilt again: the ground goes, and nothing shows the shadow any more.</li><li>Mountains can cast shadows too. Check with the map.</li></ul>`,
    acts: [['tilt:-3.5', 'Ground visible'], ['tilt:-1', 'Ground gone'], ['view:over', 'Overview'], ['view:top', 'Map'], ['view:nd', 'Display']],
    x: 'Use ground returns to check attenuation: missing ground behind a strong echo means a radar shadow.',
    q: { q: 'Ground returns are visible everywhere except behind one storm. What does it mean?', a: ['The storm blocks the beam', 'There is a flat lake', 'The storm has no rain', 'The antenna is not stabilised'], c: 0, why: 'All energy is lost in the storm. Do not trust the black area.' } },
  { t: 'Two storms or one?', s: 'The gap that opens late', set: { scn: 'pair', s: 0, tilt: -1.5, view: 'top' }, labels: ['Storm A', 'Storm B'],
    b: `<p>From <b><span data-v="nm"></span></b> away the two storms are <b><span data-v="gap"></span></b> on the display. The beam is <b><span data-v="width"></span></b> wide here and touches both at once.</p>
<ul><li>Come closer and lower the tilt: the picture sharpens and the gap appears.</li><li>The gap is real but only a few miles wide. You need <b>40 NM</b> between storms to keep 20 NM from each.</li></ul>`,
    acts: [['s:0|tilt:-1.5|view:top', 'Far away'], ['s:85|tilt:-3.5|view:top', 'Closer, tilt lowered'], ['view:nd', 'Display'], ['view:top', 'Map'], ['view:over', 'Overview']],
    x: 'Azimuth resolution depends on beam width and range. Distant echoes look wider than they are, and gaps are hidden.',
    q: { q: 'Why does an echo look wider at long range?', a: ['The beam is wider there', 'The storm spreads out', 'The pulse gets longer', 'The gain rises'], c: 0, why: 'The radar paints an echo as long as any part of the beam touches the storm.' } },
  { g: 'Turbulence, windshear and ice' },
  { t: 'Turbulence mode', s: 'Drops that move', set: { scn: 'one', s: 72, rng: 40, tilt: -4, mode: 'wxt', view: 'nd' }, labels: [],
    b: `<p>In <b>WX+T</b> the radar also measures how much the speed of the drops varies (Doppler effect). Where it varies strongly, the display shows <b>magenta</b>.</p>
<ul><li>It works only up to about <b>40 NM</b> (60 NM on some radars) and only with precipitation: <b>wet turbulence</b>.</li><li>Clear air turbulence and the gusts beside the storm stay invisible.</li><li>Fly back to 60 NM: no magenta, although the storm is the same.</li></ul>`,
    acts: [['mode:wxt', 'WX+T'], ['mode:wx', 'WX only'], ['s:12|rng:80|tilt:-2.5|mode:wxt', 'At 60 NM'], ['s:72|rng:40|tilt:-4|mode:wxt', 'At 28 NM'], ['view:nd', 'Display'], ['view:pilot', 'Out of the window']],
    x: 'Turbulence detection uses the Doppler principle, needs precipitation and is limited to about 40 NM. It cannot detect CAT.',
    q: { q: 'The display shows no magenta in WX+T, storm at 70 NM. What does this mean?', a: ['Nothing, the storm is out of range for turbulence', 'The storm has no turbulence', 'The air is dry', 'The gain is too high'], c: 0, why: 'Turbulence is measured only up to about 40 NM.' } },
  { t: 'Windshear ahead', s: 'The radar on approach', set: { scn: 'burst', rt: 'app', ph: 'app', s: 4, rng: 10, tilt: 4, view: 'storm', play: true, rate: 1 }, labels: ['Microburst', 'Runway 35R'],
    b: `<p>Below 2,300 ft the radar looks for windshear by itself. In a <b>microburst</b> the air falls and spreads out: first headwind (green), then tailwind (red). The Doppler shift of the rain shows it. Alert now: <b><span data-v="ws"></span></b>.</p>
<ul><li><b>Advisory</b>: only the red and black symbol, up to 5 NM.</li><li><b>Caution</b>: amber W/S AHEAD, within 3 NM.</li><li><b>Warning</b>: red W/S AHEAD, on the approach within 1.5 NM. Go around.</li><li>On the take-off run the warning already comes at 3 NM.</li></ul>`,
    acts: [['scn:burst|rt:app|ph:app|s:4|play:1', 'Approach from 5 NM'], ['scn:burst|rt:app|ph:app|s:9|play:0', 'At 1.5 NM'], ['scn:burst2|rt:to|ph:dep|s:0|play:0', 'Lined up for take-off'], ['view:storm', 'Microburst'], ['view:nd', 'Display'], ['view:chase', 'Behind']],
    x: 'Predictive windshear uses the Doppler shift of rain ahead of the aircraft. It needs moisture and works near the ground, up to about 5 NM.',
    q: { q: 'What does predictive windshear measure?', a: ['Different speeds of rain drops towards and away from the aircraft', 'The airspeed of the aircraft', 'The temperature of the air', 'The height of the cloud base'], c: 0, why: 'Reactive windshear uses the motion of the aircraft. Predictive looks ahead with Doppler radar.' } },
  { t: 'Ice crystals', s: 'Little echo, real danger', set: { scn: 'ice', s: 20, tilt: 0, view: 'over' }, labels: ['Storm A'],
    b: `<p>Old storm systems leave huge areas of tiny <b>ice crystals</b>. At FL350 with tilt 0° the display shows <b><span data-v="seen"></span></b>. Yet these crystals can block pitot probes and disturb the engines.</p>
<ul><li>Tilt down: rain below shows that you are above an active system.</li><li>More gain makes ice a little more visible.</li><li>Warning signs in the cloud: light rain on the windshield at very low temperature, a wrong TAT reading near 0 °C, light turbulence.</li></ul>`,
    acts: [['tilt:0|gain:0', 'Tilt 0°, CAL'], ['tilt:-3.5|gain:0', '3.5° down'], ['tilt:0|gain:8', '+8 dB gain'], ['view:nd', 'Display'], ['view:over', 'Overview'], ['xray:1', 'Show the echo']],
    x: 'High altitude ice crystals are poor reflectors and stay mostly invisible. Look below you with down tilt and avoid the area above heavy rain.',
    q: { q: 'You fly at FL370 in cloud, the radar shows nothing at tilt 0°. What is a good check?', a: ['Tilt down and look for rain below', 'Switch the radar off', 'Reduce the gain', 'Select MAP and tilt up'], c: 0, why: 'Strong rain below you is a sign of an active storm with ice crystals above.' } },
  { g: 'Use it in flight' },
  { t: 'Ground mapping', s: 'Lakes are black', set: { scn: 'clear', s: 70, fl: 250, rng: 80, tilt: -5, mode: 'map', view: 'top', lit: true }, labels: ['Lago Maggiore', 'Lago di Como', 'Milano'],
    b: `<p>In <b>MAP</b> the radar lights the ground. Calm water works like a mirror and sends the energy away: <b>black</b>. Land is green, towns and steep slopes are amber.</p>
<ul><li>Find Lago Maggiore and Lago di Como on the display.</li><li>Older antennas use a second beam for this, the <b>cosecant-squared</b> beam. It lights near and far ground evenly. Modern radars use the pencil beam and change the tilt.</li><li>A mountain hides what lies behind it. This shadow can look like water.</li></ul>`,
    acts: [['mode:map', 'MAP'], ['mode:wx', 'WX'], ['tilt:-3', '3° down'], ['tilt:-5', '5° down'], ['view:top', 'Map'], ['view:nd', 'Display']],
    x: 'MAP mode: water black, land and towns bright. Use it to confirm the position from coast lines and lakes with range and bearing.',
    q: { q: 'Which beam shape did older radars use for mapping?', a: ['Cosecant-squared', 'Pencil', 'Omnidirectional', 'Cardioid'], c: 0, why: 'It spreads the energy so that the echo from the ground is even over the whole range.' } },
  { t: 'Shapes that warn you', s: 'Hook, finger, scallops', set: { scn: 'shape', s: 52, tilt: -2.5, rng: 80, view: 'nd' }, labels: [],
    b: `<p>Colour is not everything. The <b>shape</b> of an echo tells how violent the storm is.</p>
<ul><li>Left, a <b>hook</b>: rain wrapped around a rotating updraught. Tornadoes and large hail are possible.</li><li>Middle, a <b>finger</b>: often hail.</li><li>Right, <b>scalloped edges</b>: strong turbulence.</li><li>Also: a <b>U shape</b>, colours that lie very close together, and shapes that change fast.</li></ul>`,
    acts: [['view:nd', 'Display'], ['view:top|xray:1', 'Map with echoes'], ['view:over|xray:1', 'Overview'], ['view:over|xray:0', 'As clouds'], ['s:20|view:nd', 'From further away']],
    x: 'Fingers, hooks, scalloped and U-shaped echoes mean hail and severe turbulence, whatever the colour.',
    q: { q: 'Which feature points to the strongest turbulence?', a: ['Green to red over a very short distance', 'A large even green area', 'A yellow spot far from the core', 'Black in front of the storm'], c: 0, why: 'A steep change in rain rate comes with strong up and down currents side by side.' } },
  { t: 'The blind alley', s: 'Look far before you turn', set: { scn: 'alley', s: 40, rng: 40, tilt: -5, view: 'nd' }, labels: [],
    b: `<p>On the 40 NM range the way between the two storms looks open. Switch to a longer range. Behind the gap stands storm C: <b><span data-v="cC"></span></b>.</p>
<ul><li>A <b>blind alley</b> costs time, and turning around between storms is dangerous.</li><li>One pilot keeps a long range to plan, the other a short range to look closely.</li><li>Decide at least <b>40 NM</b> before the storm.</li></ul>`,
    acts: [['rng:40|tilt:-5', '40 NM'], ['rng:80|tilt:-3', '80 NM'], ['view:nd', 'Display'], ['view:top', 'Map'], ['view:over', 'Overview']],
    x: 'Never plan with the short range only. Check the longer range for weather behind the gap.',
    q: { q: 'Which range setting is right for finding a way through?', a: ['A long range first, then a shorter one for details', 'Only 20 NM', 'Only the shortest range without ground', 'The range does not matter'], c: 0, why: 'The long range shows whether the gap leads anywhere.' } },
  { t: 'The way around', s: '20 NM, on the windward side', set: { scn: 'wall', rt: 'west', path: true, s: 24, rng: 80, tilt: -2, ring: true, view: 'top' }, labels: ['Storm A', 'Storm B', '20 NM'],
    b: `<p>Storm A stands on the track. The wind at height blows from the west and carries the anvil to the east. Pass on the <b>upwind side</b> with at least <b>20 NM</b>.</p>
<ul><li>This route: closest <b><span data-v="close"></span></b>, <b><span data-v="anv"></span></b>, <b><span data-v="extra"></span></b> longer.</li><li>Under the anvil you may meet hail and turbulence without any echo.</li><li>Above a storm keep 5,000 ft, below it never fly.</li><li>Ask ATC early and turn once, not in small steps.</li></ul>`,
    acts: [['rt:west', 'Upwind, west'], ['rt:east', 'Downwind, east'], ['view:top', 'Map'], ['view:over', 'Overview'], ['s:24|play:1', 'Fly it'], ['view:pilot', 'Out of the window']],
    x: 'Avoid thunderstorms by 20 NM laterally or 5,000 ft vertically. Prefer the upwind side. Start the deviation 40 NM before.',
    q: { q: 'The wind at your level is 270/60. A storm is straight ahead, your track is north. Where do you pass?', a: ['West of it', 'East of it', 'Below it', 'Directly above it'], c: 0, why: 'West is upwind. The anvil and the hail drift to the east.' } },
  { t: 'On the ground', s: 'Radar can hurt people', set: { scn: 'clear', rt: 'to', gnd: true, s: 0, tilt: 0, fan: false, view: 'nose' }, labels: ['Danger zone'],
    b: `<p>On stand the radar stays <b>off</b>. The beam carries enough energy to harm people close to the nose and to ignite fuel vapour. The red area reaches about <b>5 m</b> from the antenna.</p>
<ul><li>No radar with people or vehicles in front of the nose, during refuelling, or towards a hangar.</li><li>Test it when the way ahead is free: short range, tilt up.</li><li>The distance depends on the radar. The manual of the aircraft has the exact figure.</li></ul>`,
    acts: [['fan:0', 'Radar off'], ['fan:1|tilt:4', 'Transmitting'], ['view:nose', 'Nose'], ['view:chase', 'Behind']],
    x: 'Use the weather radar on the ground with extreme caution: danger for people, fuel and equipment.',
    q: { q: 'When must you not transmit with the weather radar?', a: ['During refuelling', 'On the runway before take-off', 'In rain', 'At night'], c: 0, why: 'The energy can ignite fuel vapour. People in front of the nose are at risk too.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
const cname = c => { if (!c || !RAD.img.length) return 'nothing'; return RNAME[seen(RAD.img, radar(), c)]; }, byId = id => CELLS.find(c => c.id === id);
let JD = {}; const judged = () => { const k = S.scn + S.rt; return JD[k] || (JD[k] = judge(SCN[S.scn].cells, route())); };
function gapSeen() { const a = byId('A'), b = byId('B'); if (!a || !b || !RAD.img.length) return 'one echo'; const r = radar(), zz = (a.z + b.z) / 2, dr = r.rng * NMK / NB; let open = 0; for (let i = 0; i < NA; i++) { const an = (r.hdg + i - AZ) * DEG; if (Math.abs(i - AZ) > 14) continue; let q = 0; for (let k = 0; k < NB; k++) { const d = (k + 0.5) * dr, x = r.x + Math.sin(an) * d, z = r.z - Math.cos(an) * d; if (Math.abs(z - zz) < 9 && x > a.x + 1 && x < b.x - 1) { q = Math.max(q, RAD.img[i].B[k] ? 0 : RAD.img[i].C[k]); } } const xm = r.x + Math.tan(an) * (r.z - zz); if (xm > a.x + 2 && xm < b.x - 2 && !q) open = 1; } return open ? 'two echoes with a gap' : 'one single echo'; }
function groundNm() { if (!RAD.img.length) return ''; let b = 1e9; for (let i = 20; i < NA - 20; i++) for (let k = 0; k < NB; k++) if (RAD.img[i].B[k]) { b = Math.min(b, k); break; } return b > 999 ? 'nowhere' : Math.round(b / NB * S.rng) + ' NM'; }
function gSide() { let l = 0, r = 0; if (!RAD.img.length) return ''; for (let i = 0; i < NA; i++) for (let k = 0; k < NB; k++) if (RAD.img[i].B[k]) { if (i < 45) l++; else if (i > 75) r++; } return r > 60 && l * 4 < r ? 'ground returns only on the right' : l + r > 60 ? 'ground returns on both sides' : 'almost no ground returns'; }
function lesVal(k) {
  const a = S.ac, c = focCell(), nm = c ? nmTo(c) : S.rng, el = S.auto ? autoTilt(a.ft, nm) : S.tilt, h = o => Math.max(0, beamFt(a.ft, nm, el + o));
  switch (k) {
    case 'nm': return Math.round(nm) + ' NM'; case 'width': return fmt(Math.round(widthFt(nm) / 500) * 500) + ' ft'; case 'tilt': return S.tilt === 0 ? '0°' : Math.abs(S.tilt) + '° ' + (S.tilt < 0 ? 'down' : 'up'); case 'rng': return S.rng + ' NM';
    case 'rule': return S.tilt === 0 ? '0 ft' : `${Math.round(nm)} × ${Math.abs(S.tilt)} × 100 = ${fmt(Math.round(nm) * Math.abs(S.tilt) * 100)} ft ${S.tilt < 0 ? 'down' : 'up'}`; case 'mid': return FLT(h(0)); case 'span': return FLT(h(-BW / 2)) + ' to ' + FLT(h(BW / 2)); case 'lo': return FLT(h(-BW / 2));
    case 'seen': { const n = cname(c); return n === 'nothing' ? 'nothing at all' : n; } case 'cA': return cname(byId('A')); case 'cB': case 'cB2': return S.x0 === 0 && k === 'cB2' ? 'visible' : cname(byId('B')); case 'cC': return c && byId('C') && nmTo(byId('C')) > S.rng ? 'outside the range' : cname(byId('C'));
    case 'real': return c ? FLT(c.top / FTK) : ''; case 'alt': return fmt(Math.round(a.ft / 100) * 100) + ' ft'; case 'gnm': return groundNm(); case 'gside': return gSide(); case 'gap': return gapSeen();
    case 'ws': return { advisory: 'advisory', caution: 'caution', warning: 'warning' }[wsAlert()] || 'none'; case 'close': return judged().d.toFixed(0) + ' NM from the echo'; case 'anv': return judged().anv ? 'under the anvil' : 'clear of the anvil'; case 'extra': return Math.round(judged().extra) + ' NM';
  }
  return '';
}
function lesAfter() { if (!S.ac) return; $$('#lessons [data-v]').forEach(e => { const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
function setNight(n) { if (S.night === n) return; S.night = n; applyTheme(); }
function setupLesson(k) {
  if (k < 0) return; const s = lessonItems[k].set || {}; quizOff(); avoidOff(); setNight(false); Object.assign(S, DEF); for (const n of Object.keys(DEF)) if (s[n] !== undefined) S[n] = s[n];
  fresh(); go(s.view || 'over'); syncUi();
}
// neuer Zustand: Lage, Wolken und ein volles Radarbild
function fresh() { route(); acUpdate(); CLD.set(CELLS); CORE.set(CELLS); RAD.key = ''; sweepAll(); placeAc(); pathK = ''; }
const NUM = { s: 1, tilt: 1, gain: 1, rng: 1, fl: 1, bank: 1, x0: 1, rate: 1 }, BOOL = { auto: 1, stab: 1, xray: 1, fan: 1, shad: 1, frz: 1, ring: 1, lit: 1, path: 1, play: 1, gnd: 1 }, valOf = (k, v) => (NUM[k] ? +v : BOOL[k] ? v === '1' : v);
function act(code) {
  let vw = null, jump = false; for (const c of code.split('|')) { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'view') vw = v; else { S[k] = valOf(k, v); if (['s', 'x0', 'scn', 'rt'].includes(k)) jump = true; if (k === 'tilt' && !code.includes('auto')) S.auto = false; } }
  fresh(); if (vw || jump) go(vw || S.view); syncUi();
}
function lesActive(code) { return code.split('|').every(c => { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'view') return S.view === v; if (k === 'play') return true; if (k === 's') return Math.abs(S.s - +v) < (S.play ? 400 : 0.6); return S[k] === valOf(k, v); }); }
