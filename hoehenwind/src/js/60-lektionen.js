// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Bild, Wetterlage, Ort und Ansicht ein (Rest = DEF).
// Inhalt nach EASA-Lernzielen 050 (02 Wind: geostrophischer Wind, Gradientwind, thermischer Wind, Strahlströme, CAT;
// 10 Höhenkarten). Zahlen aus dem Modell stehen als <span data-v="…"> im Text und werden in lesAfter gefüllt.
const LESSONS = [
  { g: 'Pressure surfaces' },
  { t: 'A pressure surface is a landscape', s: 'What a contour chart shows',
    set: { mode: 'surf', lv: 500, wind: 'off', view: 'all', at: [-14, 40] }, labels: ['Ridge', 'Trough', '500'],
    b: `<p>Every point of the coloured sheet has a pressure of <b>500 hPa</b>. The sheet is not flat: over warm air it is high, over cold air it is low.</p>
<p>The lines on it join points of equal height. They are called <b>contours</b> or <b>isohypses</b>. The same lines are drawn flat on the map below: that is a <b>contour chart</b>.</p>
<ul><li>Heights are given in decametres: 552 means 5,520 m.</li><li>A <b>trough</b> is a valley of low heights, a <b>ridge</b> a crest of high heights.</li><li>Tap anywhere on the sheet to read the height there.</li></ul>`,
    acts: [['view:all', 'Relief'], ['view:side', 'From the side'], ['view:top', 'Chart'], ['scn:cut', 'Cut-off low'], ['scn:wave', 'Trough and ridge']],
    x: 'An upper-air chart is a constant pressure chart. It shows the height of a pressure surface with contours (isohypses). High contour heights on a pressure surface mean high pressure at that height, low heights mean low pressure.',
    q: { q: 'What do the lines on a 500 hPa contour chart join?', a: ['Points where the 500 hPa surface has the same height', 'Points of equal pressure at 18,000 ft', 'Points of equal temperature at 500 hPa', 'Points of equal wind speed'], c: 0, why: 'On a constant pressure chart the pressure is the same everywhere. What varies is its height, shown by contours or isohypses.' } },
  { t: 'Six levels to know', s: 'hPa and flight levels',
    set: { mode: 'surf', lv: 500, stack: true, wind: 'off', view: 'side' }, labels: ['850', '700', '500', '300', '200'],
    b: `<p>Upper-air charts are drawn for fixed pressure levels. Each one belongs to a flight level of the standard atmosphere:</p>
<ul><li><b>850 hPa</b> · FL050 and <b>700 hPa</b> · FL100</li><li><b>500 hPa</b> · FL180, the middle of the atmosphere by mass</li><li><b>300 hPa</b> · FL300, <b>250 hPa</b> · FL340, <b>200 hPa</b> · FL390: cruise levels and jet streams</li></ul>
<p>Pick a level and see how the relief gets steeper higher up.</p>`,
    acts: [['lv:850', '850 hPa'], ['lv:700', '700 hPa'], ['lv:500', '500 hPa'], ['lv:300', '300 hPa'], ['lv:250', '250 hPa'], ['lv:200', '200 hPa']],
    x: 'Learn the pairs: 850 hPa FL050, 700 hPa FL100, 500 hPa FL180, 300 hPa FL300, 250 hPa FL340, 200 hPa FL390.',
    q: { q: 'Which chart do you use for a cruise at FL340?', a: ['250 hPa', '300 hPa', '200 hPa', '500 hPa'], c: 0, why: '250 hPa lies at about 34,000 ft in the standard atmosphere. 300 hPa is FL300 and 200 hPa is FL390.' } },
  { t: 'Warm columns are tall', s: 'Thickness of a layer',
    set: { mode: 'therm', cols: true, mast: false, view: 'cols' }, labels: ['Warm', 'Cold'],
    b: `<p>Both columns reach from 1000 to 500 hPa, so they hold the <b>same mass of air</b>. The warm column has expanded and is taller.</p>
<p>The height difference between two pressure surfaces is the <b>thickness</b>. It depends only on the mean temperature of the layer.</p>
<ul><li>Warm column: <b><span data-v="thW"></span></b> thick, mean temperature <span data-v="tW"></span>.</li><li>Cold column: <b><span data-v="thC"></span></b> thick, mean temperature <span data-v="tC"></span>.</li><li>So the 500 hPa surface slopes down from the warm to the cold air, even if the pressure at the ground is the same.</li></ul>`,
    acts: [['view:cols', 'Both columns'], ['view:side', 'From the side']],
    x: 'Pressure falls faster with height in cold air than in warm air. Thickness 1000–500 hPa grows by about 20 m for each °C of mean temperature. High thickness: warm air. Low thickness: cold air.',
    q: { q: 'Two places have the same surface pressure. Over which one is the 500 hPa surface higher?', a: ['Over the place with the warmer air column', 'Over the place with the colder air column', 'The same over both', 'Over the place with the stronger wind'], c: 0, why: 'Warm air is less dense, so more height is needed for the same pressure drop.' } },
  { t: 'High to low, look out below', s: 'True altitude at a flight level',
    set: { mode: 'fly', lv: 300, route: 'low', scn: 'zonal', view: 'side', t: 0, play: true }, labels: ['True altitude', 'Start height'],
    b: `<p>The A321neo flies from <b>Algiers to Oslo</b> at FL300. The altimeter stays on 30,000 ft the whole way, because the aircraft follows the <b>300 hPa surface</b>.</p>
<p>The surface slopes down towards the cold air. The dashed line keeps the true altitude of the start. Watch the gap open:</p>
<ul><li>True altitude at the start: <b><span data-v="ft0"></span></b>.</li><li>True altitude at the end: <b><span data-v="ft1"></span></b>.</li><li>The aircraft has come down by <span data-v="dft"></span> and the altimeter has not moved.</li></ul>`,
    acts: [['route:low', 'Algiers → Oslo'], ['route:high', 'Oslo → Algiers'], ['view:side', 'From the side'], ['view:follow', 'Follow']],
    x: 'Flying at a constant flight level from warm to cold or from high to low: true altitude decreases. «From high to low, look out below.»',
    q: { q: 'You fly at FL300 towards colder air with the same surface pressure. What happens to your true altitude?', a: ['It decreases', 'It increases', 'It stays at 30,000 ft', 'It oscillates around 30,000 ft'], c: 0, why: 'In cold air the 300 hPa surface is lower. The aircraft follows it down while the altimeter shows a constant FL300.' } },

  { g: 'Wind aloft' },
  { t: 'Wind follows the contours', s: 'Geostrophic wind',
    set: { mode: 'surf', lv: 300, forces: true, view: 'probe', scn: 'zonal', at: [-14, 50] }, labels: ['Pressure gradient', 'Coriolis', 'Wind'],
    b: `<p>Two forces act on the air at the marker. The <b>pressure gradient force</b> pulls it down the slope of the sheet, towards low heights. The <b>Coriolis force</b> acts at right angles to the motion, to the right in the northern hemisphere.</p>
<p>When both are equal and opposite, the wind blows <b>along the contours</b>, with low heights on its left. This is the <b>geostrophic wind</b>.</p>
<ul><li>Close contours mean a steep sheet and a strong wind. Here it blows <b><span data-v="pw"></span></b>.</li><li>Tap other places: where the contours are far apart, the arrows shrink.</li></ul>`,
    acts: [['at:-14,50', 'Close contours'], ['at:-14,40', 'Wide contours'], ['view:probe', 'Close up'], ['view:top', 'Chart']],
    x: 'Buys Ballot: with your back to the wind in the northern hemisphere, the low is on your left. In the southern hemisphere it is on your right. Geostrophic wind needs straight parallel contours and no friction (above about 2,000 to 3,000 ft).',
    q: { q: 'Which two forces balance in the geostrophic wind?', a: ['Pressure gradient force and Coriolis force', 'Pressure gradient force and friction', 'Coriolis force and centrifugal force', 'Friction and gravity'], c: 0, why: 'Geostrophic wind is the balance of pressure gradient force and Coriolis force, without friction and without curvature.' } },
  { t: 'Same spacing, other latitude', s: 'Why sin φ matters',
    set: { mode: 'surf', lv: 300, forces: true, view: 'top', wind: 'barbs', at: [-14, 50], tab: 'levels' }, labels: ['Pressure gradient', 'Coriolis'],
    b: `<p>The Coriolis force grows with latitude. Near the equator it is weak, so the air must move faster to balance the same slope.</p>
<p>Take contours of 120 m spaced 300 km apart:</p>
<ul><li>At 30°N the geostrophic wind is <b><span data-v="g30"></span></b>.</li><li>At 45°N it is <b><span data-v="g45"></span></b>.</li><li>At 60°N it is <b><span data-v="g60"></span></b>.</li><li>Try it with the two sliders in the <b>Levels</b> tab.</li></ul>`,
    acts: [['tab:levels', 'Open the wind calculator']],
    x: 'Vg = g / (2Ω sin φ) × slope. For the same contour spacing the wind is stronger at low latitudes. Close to the equator (below about 15°) the geostrophic rule no longer works.',
    q: { q: 'The contour spacing is the same at 30°N and at 60°N. Compare the geostrophic winds.', a: ['Stronger at 30°N', 'Stronger at 60°N', 'Equal', 'Zero at 30°N'], c: 0, why: 'Vg is proportional to 1 / sin φ: sin 30° = 0.5, sin 60° = 0.87. The wind at 30°N is about 1.7 times as strong.' } },
  { t: 'Curves: the gradient wind', s: 'Slow in the trough, fast in the ridge',
    set: { mode: 'surf', lv: 300, forces: true, view: 'probe', at: [8, 40] }, labels: ['Pressure gradient', 'Coriolis', 'Centrifugal'],
    b: `<p>In a curve the air also feels the <b>centrifugal force</b>, outwards. The balance of all three gives the <b>gradient wind</b>.</p>
<p>In the <b>trough</b> it helps the Coriolis force, so less speed is enough: the wind is <b>weaker</b> than geostrophic. In the <b>ridge</b> it helps the pressure gradient force, so the wind must be <b>stronger</b>.</p>
<ul><li>Here the contours alone would give <b><span data-v="pg"></span></b>. The real wind is <b><span data-v="pk"></span></b>.</li><li>Compare trough and ridge with the buttons.</li></ul>`,
    acts: [['at:8,40', 'In the trough'], ['at:-22,54', 'In the ridge'], ['view:top', 'Chart']],
    x: 'For the same contour spacing: around a low (trough) the gradient wind is less than geostrophic, around a high (ridge) it is greater.',
    q: { q: 'With equal contour spacing, how does the wind around a low compare with the geostrophic wind?', a: ['It is weaker', 'It is stronger', 'It is equal', 'It blows across the contours'], c: 0, why: 'Around a low the centrifugal force acts against the pressure gradient force, so a smaller Coriolis force and a lower speed are enough.' } },
  { t: 'What the drift tells you', s: 'Right drift, falling altitude',
    set: { mode: 'fly', lv: 300, route: 'low', scn: 'zonal', view: 'follow', t: 13, play: true }, labels: ['True altitude'],
    b: `<p>The aircraft flies north at FL300 and the wind comes from the left. The crew holds the nose into the wind, and the drift is to the <b>right</b>: now <b><span data-v="dr"></span></b>.</p>
<p>With the wind on your left, the low is <b>ahead</b>. So right drift in the northern hemisphere means that the true altitude is falling.</p>
<ul><li>Fly the other way: the drift is to the left and the true altitude rises.</li></ul>`,
    acts: [['route:low', 'Towards the low'], ['route:high', 'Towards the high'], ['view:follow', 'Follow'], ['view:side', 'From the side']],
    x: 'Northern hemisphere: drift to the right (starboard) = flying towards low pressure = true altitude decreasing. Drift to the left (port) = towards high pressure = true altitude increasing. Southern hemisphere: the other way round.',
    q: { q: 'At a constant flight level in the northern hemisphere you have constant drift to the left. What happens to the true altitude?', a: ['It increases', 'It decreases', 'It does not change', 'It cannot be told'], c: 0, why: 'Left drift means wind from the right. The low is behind you, the high ahead, so the pressure surface climbs.' } },

  { g: 'Thermal wind' },
  { t: 'Why the wind grows with height', s: 'Steeper sheets above',
    set: { mode: 'therm', l0: 850, l1: 300, at: [-12, 49], view: 'mast', scn: 'zonal' }, labels: ['850', '500', '300', '200'],
    b: `<p>South of the polar front the air is warm, north of it cold. Every layer is thicker in the warm air. So each pressure surface is <b>steeper</b> than the one below, and the wind gets stronger with height.</p>
<ul><li>At 850 hPa it blows <b><span data-v="lo"></span></b>.</li><li>At 300 hPa it blows <b><span data-v="up"></span></b>.</li><li>Tap the map far from the front and see how little the wind changes there.</li></ul>`,
    acts: [['at:-12,49', 'At the front'], ['at:-10,60', 'In the cold air'], ['at:-10,38', 'In the warm air'], ['view:mast', 'Close up']],
    x: 'Where there is a horizontal temperature gradient, the wind changes with height. In middle latitudes cold air lies poleward, so the westerlies increase up to the tropopause in both hemispheres.',
    q: { q: 'Why do the mid-latitude westerlies increase with height in the troposphere?', a: ['The air is colder towards the pole, so pressure surfaces slope more steeply with height', 'The Coriolis force increases with height', 'Friction increases with height', 'The air gets denser with height'], c: 0, why: 'The thickness difference between warm and cold air adds up with height and steepens the pressure surfaces.' } },
  { t: 'The thermal wind is a difference', s: 'Upper wind minus lower wind',
    set: { mode: 'therm', l0: 850, l1: 500, at: [-18, 57], view: 'hodo' }, labels: ['Thermal wind', 'Lower', 'Upper'],
    b: `<p>Look at the arrows on the ground. The first is the wind at 850 hPa, the second the wind at 500 hPa. The magenta arrow leads from the tip of the lower wind to the tip of the upper wind: this is the <b>thermal wind</b>.</p>
<ul><li>Lower wind <b><span data-v="lo"></span></b>, upper wind <b><span data-v="up"></span></b>.</li><li>Thermal wind <b><span data-v="th"></span></b>.</li><li>No air moves with the thermal wind. It is the vector you add to the lower wind to get the upper wind.</li><li>It blows parallel to the isotherms, with the <b>cold air on its left</b>.</li></ul>`,
    acts: [['l1:500', '850 to 500 hPa'], ['l1:300', '850 to 300 hPa'], ['view:hodo', 'Arrows'], ['tab:therm', 'Open Thermal']],
    x: 'Thermal wind = upper wind − lower wind (vector). It is parallel to the isotherms (or thickness lines) with cold air on the left in the northern hemisphere. Example: 850 hPa 090°/20 kt, 300 hPa 270°/60 kt gives a thermal wind of 270°/80 kt.',
    q: { q: 'Lower wind 270°/20 kt, upper wind 270°/80 kt. What is the thermal wind?', a: ['270° / 60 kt', '270° / 100 kt', '090° / 60 kt', '270° / 50 kt'], c: 0, why: 'Upper minus lower: 80 − 20 = 60 kt from 270°. The cold air is to the north.' } },
  { t: 'Veering and backing with height', s: 'Warm or cold advection',
    set: { mode: 'therm', l0: 850, l1: 500, at: [-18, 57], view: 'hodo' }, labels: ['Thermal wind', 'Lower', 'Upper'],
    b: `<p>If the wind turns with height, it blows across the isotherms and brings another air mass:</p>
<ul><li><b>Veering</b> with height (clockwise): the wind comes from the warm side. <b>Warm advection</b>, typical ahead of a warm front.</li><li><b>Backing</b> with height (anticlockwise): the wind comes from the cold side. <b>Cold advection</b>, typical behind a cold front.</li></ul>
<p>At this place the wind <b><span data-v="tn"></span></b> between the two levels.</p>`,
    acts: [['at:-18,57', 'South of Iceland'], ['at:-9,37', 'Off Portugal'], ['view:hodo', 'Arrows'], ['view:mast', 'Mast']],
    x: 'Northern hemisphere, above the friction layer: veering with height = warm advection, backing with height = cold advection. In the lowest 2,000 to 3,000 ft the wind veers with height anyway, because friction decreases.',
    q: { q: 'Wind at FL050 180°/20 kt, at FL180 240°/40 kt, northern hemisphere. What is happening?', a: ['Warm advection: the wind veers with height', 'Cold advection: the wind veers with height', 'Cold advection: the wind backs with height', 'No advection: only the speed changes'], c: 0, why: 'From 180° to 240° is clockwise, so the wind veers with height. That means warm air is arriving.' } },
  { t: 'Above the tropopause', s: 'The contrast turns round',
    set: { mode: 'jet', view: 'sect', sect: true, tube: false, iso: 'temp' }, labels: ['Tropopause', 'Cold air', 'Warm air'],
    b: `<p>This section cuts through the atmosphere from north (left) to south (right). Dashed lines are <b>isotherms</b>, the violet line is the <b>tropopause</b>.</p>
<p>In the troposphere the isotherms slope: cold in the north. Above the low polar tropopause the temperature stops falling. At FL390 the north is <b>warmer</b> than the south.</p>
<ul><li>So the thermal wind reverses and the westerlies get weaker above the tropopause.</li><li>The strongest wind sits where the contrast is zero: at the level of the tropopause.</li><li>Switch the isotachs on and compare.</li></ul>`,
    acts: [['iso:temp', 'Isotherms'], ['iso:tach', 'Isotachs'], ['iso:both', 'Both']],
    x: 'The tropopause is low and relatively warm over the poles, high and very cold over the equator. In the lower stratosphere the temperature gradient is reversed, so the westerlies decrease with height.',
    q: { q: 'Why does the westerly wind weaken above the tropopause in middle latitudes?', a: ['The horizontal temperature gradient reverses', 'The Coriolis force disappears', 'There is more friction in the stratosphere', 'The pressure increases again'], c: 0, why: 'In the lower stratosphere it is warmer towards the pole. The thermal wind is then easterly and reduces the westerlies.' } },

  { g: 'Jet streams and CAT' },
  { t: 'The polar front jet', s: 'A tube of fast air',
    set: { mode: 'jet', view: 'all', sect: true, tube: true }, labels: ['Polar front jet', 'Core'],
    b: `<p>Where the sheets are steepest, a narrow band of very fast wind forms: a <b>jet stream</b>. The orange tube holds all air faster than <b>80 kt</b>, the red one inside it more than <b>120 kt</b>.</p>
<ul><li>The jet follows the polar front in big waves, over ridges and troughs.</li><li>Its core lies in the <b>warm air just below the tropopause</b>, here near <b><span data-v="cf"></span></b> with up to <b><span data-v="ck"></span></b>.</li><li>Long and flat: thousands of kilometres long, hundreds wide, only a few kilometres deep.</li></ul>`,
    acts: [['view:all', 'Overview'], ['view:sect', 'Cross-section'], ['view:along', 'Along the jet'], ['scn:zonal', 'Zonal flow'], ['scn:wave', 'Trough and ridge']],
    x: 'WMO: a jet stream is a strong narrow current with a core speed of at least 60 kt. Typical size: 1,000s of km long, 100s of km wide, a few km deep. The polar front jet is near 300 hPa (FL300), stronger and further south in winter.',
    q: { q: 'Where is the core of the polar front jet?', a: ['In the warm air just below the tropopause', 'In the cold air just above the tropopause', 'In the frontal zone at 700 hPa', 'Directly above the surface front in the cold air'], c: 0, why: 'In the warm air the whole depth of the troposphere has a temperature contrast below it, and the wind reaches its maximum at the tropopause.' } },
  { t: 'Reading the cross-section', s: 'Isotachs, isotherms, tropopause',
    set: { mode: 'jet', view: 'sect', sect: true, tube: false }, labels: ['Core', 'Tropopause', 'Cold air', 'Warm air'],
    b: `<p>You look downstream with the wind at your back. The <b>cold air is on the left</b>. Full lines are <b>isotachs</b> in knots, dashed lines isotherms.</p>
<p>The tropopause is broken: low on the cold side, high on the warm side. The <b>core</b> sits in this gap.</p>
<ul><li>Isotachs are packed more tightly on the cold side: the shear is stronger there.</li><li>At the core the isotherms are almost level.</li><li>Move the section along the jet with the buttons.</li></ul>`,
    acts: [['lon:-40', '40°W'], ['lon:-22', '22°W, ridge'], ['lon:-8', '8°W'], ['lon:20', '20°E']],
    x: 'In the section the isotachs are closer together on the poleward (cold) side and the tropopause has a break or fold at the jet. Looking downstream in the northern hemisphere, cold air and the low are on the left.',
    q: { q: 'In a cross-section of the polar front jet, on which side are the isotachs closer together?', a: ['On the cold, poleward side', 'On the warm, equatorward side', 'Equal on both sides', 'Only below 500 hPa'], c: 0, why: 'The wind drops off faster towards the cold side. The strong shear there is also why CAT is most frequent on that side.' } },
  { t: 'The subtropical jet and its family', s: 'Four jets to know',
    set: { mode: 'jet', view: 'all', sect: false, tube: true, strat: true }, labels: ['Polar front jet', 'Subtropical jet'],
    b: `<p>The blue tube over North Africa is the <b>subtropical jet</b>. It lies near <b>30° latitude</b> and higher than the polar front jet, near <b>200 hPa (FL390)</b>. There is no front at the ground below it.</p>
<ul><li><b>Polar front jet:</b> 40° to 60°, about FL300, moves with the front.</li><li><b>Subtropical jet:</b> 25° to 40°, about FL390, steady, strongest in winter.</li><li><b>Arctic jet:</b> near 70°, about FL200 to FL250, in winter.</li><li><b>Tropical easterly jet:</b> 10° to 15°N in summer, about FL450, from the east. Not in this model.</li></ul>`,
    acts: [['view:all', 'Overview'], ['view:top', 'Map'], ['set:sect=1,view=sect', 'Cross-section']],
    x: 'Subtropical jet: near 30°, about 200 hPa, at the poleward edge of the Hadley cell, no surface front. The equatorial (tropical) easterly jet blows from the east over South Asia and Africa in the northern summer.',
    q: { q: 'Which jet stream blows from the east?', a: ['The tropical easterly jet in the northern summer', 'The subtropical jet in winter', 'The polar front jet over the Atlantic', 'The arctic jet'], c: 0, why: 'In summer the Asian land mass is hotter than the ocean to the south. The temperature gradient is reversed there, so the thermal wind is easterly.' } },
  { t: 'Where the CAT is', s: 'Shear around the jet',
    set: { mode: 'jet', view: 'sect', sect: true, tube: false, cat: true, iso: 'tach' }, labels: ['CAT', 'Core'],
    b: `<p><b>Clear air turbulence</b> comes from wind shear, not from cloud. The red hatching shows where the shear in this model passes the rule of thumb for moderate CAT.</p>
<p>It lies mostly on the <b>cold side</b> of the core, level with it and just below, and in the sloping frontal zone. The core itself is often smooth.</p>
<ul><li>Vertical shear of <b>5 kt per 1,000 ft</b> or more.</li><li>Horizontal shear of <b>40 kt per 150 miles</b> or more.</li><li>Worst with strong curves, in sharp troughs, near a second jet and over mountains.</li></ul>`,
    acts: [['view:sect', 'Cross-section'], ['set:tube=1,view=all', 'In space'], ['lon:-22', '22°W, ridge'], ['lon:-8', '8°W']],
    x: 'CAT is most likely on the cold (poleward) side of the jet near the tropopause, above and below the core, and in sharp troughs. It is invisible and does not show on weather radar.',
    q: { q: 'Northern hemisphere, westerly jet. On which side of the core is CAT most likely?', a: ['On the northern, cold side', 'On the southern, warm side', 'In the centre of the core', 'Only below the warm front'], c: 0, why: 'The shear is greatest on the cold side, where the isotachs are close together.' } },
  { t: 'Getting out of CAT', s: 'Climb, descend or turn?',
    set: { mode: 'jet', view: 'sect', sect: true, tube: false, cat: true, iso: 'both' }, labels: ['CAT', 'Tropopause'],
    b: `<p>First set turbulence speed, switch the seat belt signs on and tell ATC. Then leave the layer. CAT areas are <b>thin and wide</b>, and long in the direction of the wind.</p>
<ul><li><b>Flying along the jet</b> (head- or tailwind): change level or turn off, because the area is long.</li><li><b>Crossing the jet:</b> watch the temperature. <b>Rising: climb. Falling: descend.</b> The shear layer slopes along the front and the tropopause, and this takes you out of it.</li><li>Keep a margin to the buffet limits when you climb.</li></ul>`,
    acts: [['iso:temp', 'Isotherms'], ['iso:tach', 'Isotachs'], ['set:tube=1,view=all', 'In space']],
    x: 'CAT with a crosswind at the jet: temperature rising, climb; temperature falling, descend. With a direct head- or tailwind: change flight level or course. A change of a few thousand feet is often enough.',
    q: { q: 'You cross a jet stream, CAT starts and the outside air temperature rises. What is the rule of thumb?', a: ['Climb', 'Descend', 'Hold level and accelerate', 'Turn downwind along the jet'], c: 0, why: 'Rising temperature: climb. Falling temperature: descend. Otherwise you would follow the sloping shear layer.' } },
  { t: 'What you can see', s: 'Jet stream cirrus',
    set: { mode: 'jet', view: 'cirrus', sect: false, tube: true, cirrus: true }, labels: ['Cirrus', 'Polar front jet'],
    b: `<p>The jet itself is invisible. Sometimes long bands of <b>cirrus</b> give it away. They form on the <b>warm side</b>, where air rises, just below the tropopause.</p>
<ul><li>The bands run along the wind and often end in a sharp edge towards the cold side.</li><li>Ripples across the bands (billows) point to strong shear and CAT.</li><li>On the cold side the air sinks and the sky is mostly clear.</li></ul>`,
    acts: [['tube:1', 'With the jet'], ['tube:0', 'Cirrus only'], ['view:cirrus', 'Close up'], ['view:all', 'Overview']],
    x: 'Jet stream cirrus lies on the equatorward (warm) side of the core, just below the warm-air tropopause, with a sharp poleward edge.',
    q: { q: 'Where do you find jet stream cirrus relative to the core?', a: ['On the warm side, below the tropopause', 'On the cold side, in the stratosphere', 'In the frontal zone below FL100', 'Directly above the core in the stratosphere'], c: 0, why: 'Rising moist air on the warm side forms the cirrus. On the cold side the air sinks.' } },

  { g: 'Charts in practice' },
  { t: 'Wind and temperature charts', s: 'Barbs and numbers',
    set: { mode: 'surf', lv: 250, wind: 'barbs', view: 'top', at: [-8, 47], tabHint: 1 }, labels: ['250'],
    b: `<p>For planning you get wind and temperature charts for fixed flight levels. At each grid point there is a <b>wind symbol</b> and a number.</p>
<ul><li>The staff points to <b>where the wind comes from</b>.</li><li>Pennant <b>50 kt</b>, full feather <b>10 kt</b>, half feather <b>5 kt</b>. The feathers point to the low-pressure side.</li><li>The number is the temperature: <b>negative unless marked PS</b>. «52» means −52 °C, «PS5» means +5 °C.</li><li>At the marker: <b><span data-v="pw"></span></b>, <span data-v="pt"></span>.</li></ul>`,
    acts: [['lv:850', 'FL050'], ['lv:500', 'FL180'], ['lv:250', 'FL340'], ['lv:200', 'FL390'], ['col:speed', 'With isotachs'], ['col:height', 'Without']],
    x: 'Pennant 50 kt, feather 10 kt, half feather 5 kt. Wind directions on the chart are true. Temperatures are negative unless prefixed PS or +.',
    q: { q: 'A wind symbol shows two pennants, one full feather and one half feather. What is the speed?', a: ['115 kt', '65 kt', '215 kt', '125 kt'], c: 0, why: '2 × 50 + 10 + 5 = 115 kt.' } },
  { t: 'Between two charts', s: 'Interpolating wind and temperature',
    set: { mode: 'therm', l0: 300, l1: 250, at: [-20, 53], view: 'mast' }, labels: ['300', '250', '200'],
    b: `<p>You plan FL320, but there are charts for FL300 and FL340. Interpolate between them.</p>
<ul><li>FL300: <b><span data-v="lo"></span></b>, <span data-v="t0"></span>.</li><li>FL340: <b><span data-v="up"></span></b>, <span data-v="t1"></span>.</li><li>FL320 is halfway: <b><span data-v="mid"></span></b>, <span data-v="tm"></span>.</li><li>Near the tropopause be careful: the temperature stops falling and the wind has its maximum there.</li></ul>`,
    acts: [['at:-20,53', 'In the ridge'], ['at:-8,48', 'In the jet'], ['at:12,55', 'In the cold air']],
    x: 'Interpolate speed, direction and temperature linearly between levels and grid points. Check the ISA deviation: ISA is −45 °C at FL300, −52 °C at FL340 and −56.5 °C from FL360 up.',
    q: { q: 'FL300: 250°/80 kt, −44 °C. FL340: 270°/100 kt, −52 °C. What do you expect at FL320?', a: ['260° / 90 kt, −48 °C', '260° / 180 kt, −48 °C', '270° / 90 kt, −44 °C', '250° / 80 kt, −52 °C'], c: 0, why: 'Halfway between the levels: mean direction 260°, mean speed 90 kt, mean temperature −48 °C.' } },
  { t: 'The jet on the SIGWX chart', s: 'Arrow, barbs, flight levels',
    set: { mode: 'jet', view: 'top', sect: false, tube: true, tabHint: 1 }, labels: [],
    b: `<p>This is how the same jet looks on a <b>significant weather chart</b>: a thick line along the core with an arrowhead downstream.</p>
<ul><li>Jets are drawn when the core has <b>80 kt or more</b>.</li><li>Pennants and feathers give the speed, a label such as <b><span data-v="sf"></span></b> the height of the core.</li><li>From <b>120 kt</b>, two levels, here <b><span data-v="sl"></span></b>, give the layer with 80 kt or more.</li><li>Two thin bars across the line mark a change of <b>20 kt</b> or <b>3,000 ft</b>.</li><li>CAT areas are outlined with thick dashes and numbered. The key gives severity, base and top.</li></ul>`,
    acts: [['view:top', 'SIGWX chart'], ['view:all', 'In space'], ['cat:1', 'CAT on'], ['cat:0', 'CAT off']],
    x: 'WAFS SIGWX: jets from 80 kt, depth of the 80 kt layer from 120 kt core speed, double bars for a change of 20 kt or 3,000 ft. High-level chart FL250 to FL600, medium-level FL100 to FL450 for some regions.',
    q: { q: 'On a SIGWX chart a jet arrow carries «FL340» and below it «260/390». What does 260/390 mean?', a: ['The layer in which the wind is 80 kt or more', 'The layer with severe CAT', 'The tropopause on both sides of the jet', 'The wind direction 260° and FL390'], c: 0, why: 'For cores of 120 kt or more the chart gives the lower and upper level of the 80 kt layer.' } },
  { t: 'Riding the jet', s: 'Eastbound and westbound',
    set: { mode: 'fly', lv: 250, route: 'east', view: 'all', t: 0, play: true, col: 'speed' }, labels: ['Newfoundland', 'Zürich'],
    b: `<p>From <b>Newfoundland to Zürich</b> at FL340 and 450 kt true airspeed. The sheet is coloured by wind speed.</p>
<ul><li>Eastbound the mean wind component is <b><span data-v="wcE"></span></b> and the flight takes <b><span data-v="hE"></span></b>.</li><li>Westbound on the same track it is <b><span data-v="wcW"></span></b> and it takes <b><span data-v="hW"></span></b>.</li><li>That is why airlines plan eastbound flights in the jet and westbound flights around it.</li></ul>`,
    acts: [['route:east', 'Eastbound'], ['route:west', 'Westbound'], ['view:all', 'Overview'], ['view:follow', 'Follow']],
    x: 'Wind component = ground speed − TAS along the track. Ground speed = TAS + tailwind or − headwind. The North Atlantic tracks are set up each day so that eastbound flights use the jet and westbound flights avoid it.',
    q: { q: 'TAS 450 kt, mean tailwind 90 kt, distance 1,620 NM. How long does the flight take?', a: ['3 h 00 min', '3 h 36 min', '4 h 30 min', '2 h 30 min'], c: 0, why: 'Ground speed 450 + 90 = 540 kt. 1,620 ÷ 540 = 3.0 h.' } },
];

/* ---------- Zahlen im Text ---------- */
function lesVals() {
  const o = {}, w = a => WX.windS(a.dir, a.kt);
  if (PR) { o.pw = w(PR); o.pg = Math.round(PR.gkt) + ' kt'; o.pk = Math.round(PR.kt) + ' kt'; o.pt = degC(PR.T); }
  if (TW) { o.lo = w(TW.a); o.up = w(TW.b); o.th = w(TW); o.t0 = degC(TW.a.T); o.t1 = degC(TW.b.T); o.mid = WX.windS(TW.a.dir + WX.turn(TW.a.dir, TW.b.dir) / 2, (TW.a.kt + TW.b.kt) / 2); o.tm = degC((TW.a.T + TW.b.T) / 2); o.tn = Math.abs(TW.turn) < 8 ? 'hardly turns' : (TW.turn > 0 ? 'veers by ' : 'backs by ') + Math.round(Math.abs(TW.turn) / 5) * 5 + '°'; }
  if (colD.warm) { o.thW = fmt(colD.warm.th) + ' m'; o.thC = fmt(colD.cold.th) + ' m'; o.tW = degC(colD.warm.T); o.tC = degC(colD.cold.T); }
  for (const la of [30, 45, 60]) o['g' + la] = Math.round(WX.geo(0.4, la)) + ' kt';
  if (S.mode === 'fly' && FL) { const P = FL.pts, e = P[P.length - 1]; o.ft0 = ftS(P[0].ft); o.ft1 = ftS(e.ft); o.dft = ftS(Math.abs(e.ft - P[0].ft)); if (FN) o.dr = Math.round(Math.abs(FN.drift)) + '° ' + (FN.drift >= 0 ? 'right' : 'left'); const a = WX.flight(F, 'east', S.lv, TAS), b = WX.flight(F, 'west', S.lv, TAS), c = f => (f.wc >= 0 ? '+' : '−') + Math.abs(Math.round(f.wc)) + ' kt'; o.wcE = c(a); o.wcW = c(b); o.hE = FRAGEN.hm(a.h); o.hW = FRAGEN.hm(b.h); }
  if (S.mode === 'jet') { const c = axis('pf').filter(a => inside(a.x, a.n, 150)).reduce((a, b) => b.kt > a.kt ? b : a); o.ck = Math.round(c.kt / 5) * 5 + ' kt'; o.cf = flS(Math.round(plv(c.p) / 10) * 10); const q = sigStations('pf').flatMap(a => a.out).filter(a => a.lay).sort((a, b) => b.kt - a.kt)[0]; if (q) { o.sf = flS(q.fl); o.sl = q.lay.join('/'); } }
  return o;
}
const plv = p => { let lo = 0, hi = 600; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (WX.isaP(m * 100) > p) lo = m; else hi = m; } return lo; };   // hPa → FL
function lesAfter() { const e = $$('#lessons [data-v]'); if (!e.length) return; const v = lesVals(); e.forEach(x => { const t = v[x.dataset.v]; if (t !== undefined && x.textContent !== t) x.textContent = t; }); }

/* ---------- Knöpfe ---------- */
let LES = null;
const FLAG = ['stack', 'isot', 'forces', 'cols', 'mast', 'tube', 'cat', 'cirrus', 'sect', 'strat'], NUM = ['lv', 'l0', 'l1', 'lon'];
const setAt = (lon, lat) => { const q = ll(lon, lat); S.px = clamp(q[0], WX.X0 + 60, WX.X1 - 60); S.pn = clamp(q[1], WX.N0 + 60, WX.N1 - 60); };
function openLesson(k) {
  const l = LESSONS.filter(x => !x.g)[k], o = Object.assign({}, DEF, l.set); quizOff();
  for (const m in DEF) S[m] = o[m]; if (o.at) setAt(...o.at); else setAt(-14, 47); S.t = o.t || 0; S.play = o.play !== undefined ? o.play : true;
  refresh(); buildViews(); go(o.view); syncUi(); setTimeout(lesAfter, 0);
}
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); return; }
  if (k === 'at') setAt(...v.split(',').map(Number));
  else if (k === 'route') { S.route = v; S.t = 0; S.play = true; }
  else { let vw = null; for (const [a, b] of k === 'set' ? v.split(',').map(p => p.split('=')) : [[k, v]]) { if (a === 'view') vw = b; else S[a] = FLAG.includes(a) ? b === '1' : NUM.includes(a) ? +b : b; } if (k === 'l1' && S.l0 >= 0 && S.l1 >= S.l0) S.l0 = 850; if (vw) { refresh(); go(vw); syncUi(); lesAfter(); return; } }
  refresh(); if (['at', 'lon', 'lv', 'route', 'scn', 'l1'].includes(k)) go(S.view); syncUi(); lesAfter();
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'tab') return false; if (k === 'view') return S.view === v;
  if (k === 'at') { const q = ll(...v.split(',').map(Number)); return Math.hypot(q[0] - S.px, q[1] - S.pn) < 5; }
  return (k === 'set' ? v.split(',').map(p => p.split('=')) : [[k, v]]).every(([a, b]) => a === 'view' ? S.view === b : String(FLAG.includes(a) ? +S[a] : S[a]) === b);
}
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'hoehenwind', open: openLesson, act, isActive: lesActive, after: lesAfter }); }
