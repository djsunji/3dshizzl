// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Globus, Monat und Ansicht ein (Rest = DEF).
// Inhalt nach EASA-Lernzielen 050 08 (Klimatologie: allgemeine Zirkulation, Klimazonen, Übergangsklimate, Passate, Doldrums,
// Rossbreiten, Lage der ITCZ) und 050 02 03 (allgemeine Zirkulation). Zahlen aus dem Modell: <span data-v="…">, gefüllt in lesAfter.
const LESSONS = [
  { g: 'Why the air moves' },
  { t: 'The tropics get more sun', s: 'The engine of the weather',
    set: { mode: 'cells', sun: true, cells: false, wind: false, clouds: false, col: 'sun', m: 2.65, view: 'all' }, labels: ['Sun overhead'],
    b: `<p>Parallel sunlight falls <b>steeply</b> on the tropics and <b>at a shallow angle</b> on the poles. The same beam spreads over a much larger area there.</p>
<p>Over the year the tropics take in more energy than they radiate to space, the polar regions less. The air and the sea carry the surplus <b>poleward</b>. That transport is the general circulation. The Sun sets its rhythm:</p>
<ul><li>In March and September the Sun is overhead at the equator.</li><li>In June it is overhead at 23.4°N, in December at 23.4°S.</li></ul>
<p>Step through the year and watch the red area follow the Sun.</p>`,
    acts: [['m:2.65', '20 March'], ['m:5.68', '21 June'], ['m:8.72', '22 September'], ['m:11.68', '21 December']],
    x: 'The cause of the general circulation is the unequal heating of the Earth between the equator and the poles. The Coriolis force then shapes it, but it is not the cause.',
    q: { q: 'What drives the general circulation of the atmosphere?', a: ['The unequal heating of low and high latitudes', 'The rotation of the Earth', 'The friction between air and ground', 'The attraction of the Moon'], c: 0, why: 'The temperature difference between the tropics and the poles sets the air in motion. The rotation only deflects it.' } },
  { t: 'An Earth that does not rotate', s: 'One cell per hemisphere',
    set: { mode: 'cells', spin: false, m: 2.8, view: 'all' }, labels: ['One big cell'],
    b: `<p>Imagine the Earth stood still but was warmed the same way. Warm air would rise at the equator, flow to the pole aloft, sink there and return along the ground.</p>
<p>Each hemisphere would have <b>one single cell</b>, with low pressure at the equator and high pressure at the pole. The surface wind would blow <b>straight</b> from the pole to the equator.</p>
<div><p>Now switch the rotation on and watch the one loop break into three.</p></div>`,
    acts: [['spin:0', 'No rotation'], ['spin:1', 'With rotation'], ['view:cut', 'Cross-section'], ['view:all', 'Globe']],
    x: 'Without rotation there would be no Coriolis force and only one thermal cell between equator and pole in each hemisphere.',
    q: { q: 'How many circulation cells would each hemisphere have if the Earth did not rotate?', a: ['One', 'Two', 'Three', 'None'], c: 0, why: 'Air would rise at the warm equator and sink at the cold pole in one large loop.' } },
  { t: 'Rotation makes three cells', s: 'Hadley, Ferrel and polar cell',
    set: { mode: 'cells', m: 3.5, view: 'cut' }, labels: ['Hadley', 'Ferrel', 'Polar cell'],
    b: `<p>On the rotating Earth, air flowing poleward aloft is turned more and more to the east. It cannot reach the pole. At about <b>30°</b> it sinks, and three cells form:</p>
<ul><li><b>Hadley cell</b>, 0 to 30°: warm air rises near the equator and sinks in the subtropics.</li><li><b>Ferrel cell</b>, 30 to 60°: turns the other way, driven by its two neighbours and by the depressions of the westerlies.</li><li><b>Polar cell</b>, 60 to 90°: cold air sinks at the pole and rises again at the polar front.</li></ul>
<p>Look at the cells from the side, then find them on the globe.</p>`,
    acts: [['view:cut', 'Cross-section'], ['view:all', 'Globe'], ['view:trop', 'Tropics'], ['view:pole', 'Pole']],
    x: 'Three cells per hemisphere: Hadley (0–30°), Ferrel (30–60°), polar (60–90°). Hadley and polar cell are thermally direct: warm air rises, cold air sinks. The Ferrel cell is indirect.',
    q: { q: 'Between which latitudes does the Hadley cell lie on average?', a: ['Between the equator and about 30°', 'Between about 30° and 60°', 'Between about 60° and the pole', 'Between the equator and about 60°'], c: 0, why: 'The air rises near the equator and sinks in the subtropical highs at about 30°.' } },
  { t: 'What 30 years of data show', s: 'The textbook against the measurement',
    set: { mode: 'cells', src: 'real', m: 0.5, view: 'cut', sec: 'wind' }, labels: ['Hadley', 'Ferrel'],
    b: `<p>These loops are calculated from the <b>measured winds</b> of 1990 to 2019. The three cells exist, but they are far from equal:</p>
<ul><li>In January the northern Hadley cell moves <b><span data-v="hn"></span></b>, the southern one <span data-v="hs"></span>.</li><li>In July it is the other way round. The <b>winter cell</b> is always the strong one, and it reaches across the equator into the summer hemisphere.</li><li>Ferrel and polar cell are weak. In middle latitudes, travelling highs and lows carry most of the heat.</li></ul>
<p>Change the month and watch the strong cell switch sides.</p>`,
    acts: [['m:0.5', 'January'], ['m:3.5', 'April'], ['m:6.5', 'July'], ['src:text', 'Textbook'], ['src:real', 'Measured']],
    x: 'The Hadley cell is the most regular part of the circulation. In middle latitudes the mean picture hides the daily weather: moving depressions and highs in the westerlies.',
    q: { q: 'Which Hadley cell is the stronger one in January?', a: ['The northern one, on the winter side', 'The southern one, on the summer side', 'Both are equal', 'There is no Hadley cell in January'], c: 0, why: 'The temperature contrast is largest in the winter hemisphere. The rising branch lies south of the equator in January, the strong cell stretches from there into the north.' } },

  { g: 'Belts of pressure and wind' },
  { t: 'Where air rises and where it sinks', s: 'Four pressure belts',
    set: { mode: 'cells', m: 3.5, cells: false, wind: false, view: 'all' }, labels: ['ITCZ', 'Subtropical high', 'Polar front', 'Polar high'],
    b: `<p>The cells sort the pressure at sea level into belts. Blue is low, orange is high:</p>
<ul><li><b>Equatorial low</b> with the ITCZ: rising air, thick cloud, showers and thunderstorms.</li><li><b>Subtropical highs</b> near 30°: sinking air warms and dries, so the sky clears.</li><li><b>Subpolar lows</b> near 60° along the polar front: rising air, fronts, cloud and rain.</li><li><b>Polar highs</b>: cold, heavy, sinking air.</li></ul>
<p>Show the cells and compare: where does the air rise?</p>`,
    acts: [['cells:1', 'Show cells'], ['cells:0', 'Hide cells'], ['clouds:0', 'No clouds'], ['clouds:1', 'Clouds']],
    x: 'From the equator to the pole: low, high (30°), low (60°), high. Rising air means low pressure and cloud, sinking air high pressure and fair weather.',
    q: { q: 'What is the sequence of the mean pressure belts from the equator to the north pole?', a: ['Low, high, low, high', 'High, low, high, low', 'Low, high, high, low', 'High, high, low, low'], c: 0, why: 'Equatorial low, subtropical high, subpolar low, polar high.' } },
  { t: 'Trade winds, westerlies, polar easterlies', s: 'The three wind belts at the surface',
    set: { mode: 'cells', m: 3.5, cells: false, view: 'all' }, labels: ['NE trade', 'SE trade', 'Westerlies', 'Polar easterlies'],
    b: `<p>At the surface the air flows from the highs to the lows, and the Coriolis force turns it: to the <b>right</b> in the northern, to the <b>left</b> in the southern hemisphere:</p>
<ul><li>Subtropical high to equator: <b>north-east trade wind</b> in the north, <b>south-east trade wind</b> in the south.</li><li>Subtropical high to 60°: <b>westerlies</b>, south-westerly in the north, north-westerly in the south.</li><li>Polar high to 60°: <b>polar easterlies</b>.</li></ul>
<p>Follow the moving lines from a high to a low.</p>`,
    acts: [['view:all', 'Both belts'], ['view:trop', 'Tropics'], ['view:pole', 'Pole'], ['col:none', 'Wind only'], ['col:slp', 'With pressure']],
    x: 'Winds are named after the direction they come from. North-east trades in the northern, south-east trades in the southern hemisphere, westerlies in the middle latitudes of both.',
    q: { q: 'Which surface wind prevails between the subtropical high and the ITCZ in the southern hemisphere?', a: ['South-east trade wind', 'North-east trade wind', 'South-west trade wind', 'North-west wind'], c: 0, why: 'The air flows north towards the equator and is deflected to the left, so it comes from the south-east.' } },
  { t: 'Doldrums and horse latitudes', s: 'Two belts with little wind',
    set: { mode: 'winds', src: 'real', col: 'rain', wind: true, clouds: true, iso: false, itcz: true, cells: false, m: 6.5, view: 'all', at: [-28, 7] }, labels: ['ITCZ', 'Azores high'],
    b: `<p>Sailors feared two calm belts, for opposite reasons:</p>
<ul><li><b>Doldrums</b>: where the trade winds meet at the ITCZ. Light, variable winds, humid air, heavy showers and Cb.</li><li><b>Horse latitudes</b>: in the centre of the subtropical highs near 30°. Light winds, dry sinking air, few clouds.</li><li>Between them the trade winds blow steadily.</li></ul>
<p>Move the marker and compare rain and wind.</p>`,
    acts: [['at:-28,7', 'Doldrums'], ['at:-33,35', 'Horse latitudes'], ['at:-40,17', 'Trade wind'], ['clouds:0', 'Rain only']],
    x: 'Doldrums: ITCZ, light winds, convective cloud. Horse latitudes: subtropical highs, light winds, clear skies and often a subsidence inversion.',
    q: { q: 'What weather is typical of the horse latitudes?', a: ['Light winds and mostly clear skies in sinking air', 'Strong westerly winds and frontal rain', 'Light winds with cumulonimbus clusters', 'Steady easterly winds with showers'], c: 0, why: 'The horse latitudes lie under the subtropical highs. The sinking air is dry and stable.' } },
  { t: 'Jet streams at the edges of the cells', s: 'Subtropical and polar front jet',
    set: { mode: 'cells', m: 0.5, jets: true, trop: false, clouds: false, col: 'none', wind: false, view: 'all' }, labels: ['Subtropical jet', 'Polar front jet', 'Jet stream'],
    b: `<p>Aloft the wind is westerly almost everywhere outside the tropics. It is fastest above the edges of the cells:</p>
<ul><li><b>Subtropical jet</b> on the poleward edge of the Hadley cell, near 200 hPa. Steady, almost a full ring in winter.</li><li><b>Polar front jet</b> above the polar front, near 300 hPa. It meanders and moves with the fronts.</li><li>Both are stronger in <b>winter</b>, when the temperature contrast is large.</li></ul>
<p>In the measured mean the polar front jet looks blurred, because it changes its place every day.</p>`,
    acts: [['src:text', 'Textbook'], ['src:real', 'Measured'], ['m:0.5', 'January'], ['m:6.5', 'July'], ['view:pole', 'From the pole']],
    x: 'Subtropical jet: between Hadley and Ferrel cell, about 200 hPa. Polar front jet: between Ferrel and polar cell, about 300 hPa. Both blow from the west.',
    q: { q: 'Where is the subtropical jet stream found?', a: ['On the poleward edge of the Hadley cell, near 200 hPa', 'Above the polar front, near 300 hPa', 'Above the ITCZ, near 100 hPa', 'Near the surface at 30°'], c: 0, why: 'It lies at the tropopause break between the tropical and the middle latitude air, at about 25 to 40° and 200 hPa.' } },
  { t: 'The tropopause slopes down to the poles', s: 'High and cold in the tropics',
    set: { mode: 'cells', src: 'text', m: 3.5, trop: true, cells: false, wind: false, view: 'cut', sec: 'temp' }, labels: ['Tropopause', 'Low tropopause'],
    b: `<p>Warm air columns are tall. So the tropopause lies at about <b>16 to 17 km</b> over the tropics and at only <b>8 to 9 km</b> over the poles:</p>
<ul><li>Between them it drops in steps. The jet streams blow at these breaks.</li><li>The tropical tropopause is the <b>coldest</b>: about −80 °C, against about −50 °C at the poles.</li></ul>
<p>Look at the measured temperature: at 16 km it is colder over the equator than over the pole.</p>`,
    acts: [['src:text', 'Textbook'], ['set:src=real,sec=temp', 'Temperature'], ['set:src=real,sec=wind', 'West wind'], ['m:0.5', 'January'], ['m:6.5', 'July']],
    x: 'Tropopause: high and cold over the equator (16 km, −75 to −80 °C), low and warmer over the poles (8 km, −45 to −55 °C). In middle latitudes about 11 km and −56 °C.',
    q: { q: 'Compared with the poles, the tropopause over the equator is', a: ['higher and colder', 'higher and warmer', 'lower and colder', 'lower and warmer'], c: 0, why: 'The temperature keeps falling up to about 16 km in the tropics, but only up to about 8 km over the poles.' } },

  { g: 'The year and the continents' },
  { t: 'The belts follow the Sun', s: 'The ITCZ through the year',
    set: { mode: 'winds', src: 'real', m: 0.5, jj: true, itcz: true, iso: false, col: 'rain', wind: false, clouds: false, cells: false, view: 'all' }, labels: ['ITCZ'],
    b: `<p>The Sun moves between the tropics, and all belts follow it with a delay of one to two months:</p>
<ul><li>Over the <b>oceans</b> the ITCZ moves little. It stays at about 5 to 10°N most of the year.</li><li>Over the <b>continents</b> it moves far: to 20°N in West Africa and almost 30°N in India in July, to 15°S in southern Africa and Australia in January.</li><li>Subtropical highs and polar front shift the same way, by 5 to 10°.</li></ul>
<p>Play the year and watch the rain. The dashed lines mark January (blue) and July (yellow).</p>`,
    acts: [['play:1', 'Play the year'], ['m:0.5', 'January'], ['m:6.5', 'July'], ['view:asia', 'Asia'], ['view:all', 'Atlantic']],
    x: 'Know the ITCZ on a map in January and July. On average it lies north of the equator. Over land it is displaced much further than over the sea, most of all over southern Asia in July.',
    q: { q: 'Where does the ITCZ lie in July over West Africa?', a: ['At about 15 to 20°N', 'At the equator', 'At about 10°S', 'At about 35°N'], c: 0, why: 'The hot land draws it far north. In January it lies near 5°N on the coast of West Africa.' } },
  { t: 'January: cold land, cold highs', s: 'Siberian high, Icelandic and Aleutian low',
    set: { mode: 'winds', src: 'real', m: 0.5, view: 'asia', cells: false, iso: true, clouds: false, at: [100, 48] }, labels: ['Siberian high', 'Aleutian low', 'Icelandic low'],
    b: `<p>Land and sea break the belts into single centres. In January the northern continents are very cold, and the cold air is heavy:</p>
<ul><li><b>Siberian high</b>: <b><span data-v="siber"></span></b> in the mean. It drives the dry north-east monsoon.</li><li><b>Icelandic low</b> (<span data-v="icel"></span>) and <b>Aleutian low</b> (<span data-v="aleu"></span>): the stormy ends of the polar front over the warm oceans.</li><li>The Azores high is weaker and lies further south than in summer.</li></ul>
<p>Jump from centre to centre and read the values.</p>`,
    acts: [['set:view=asia,at=100/48', 'Siberia'], ['set:view=all,at=-34/62', 'Iceland'], ['set:view=pac,at=178/50', 'Aleutians'], ['col:temp', 'Temperature'], ['col:slp', 'Pressure']],
    x: 'January: cold thermal high over Siberia (and a weaker one over North America), deep lows near Iceland and the Aleutians, heat lows over the southern continents.',
    q: { q: 'Which pressure system dominates Asia in January?', a: ['The cold Siberian high', 'A heat low', 'The Aleutian low', 'The subtropical high'], c: 0, why: 'Strong cooling over the snow-covered land makes the air dense. The high is shallow and thermal in origin.' } },
  { t: 'July: hot land, heat lows', s: 'Azores high and Asian monsoon',
    set: { mode: 'winds', src: 'real', m: 6.5, view: 'asia', cells: false, iso: true, itcz: true, clouds: false, at: [66, 12] }, labels: ['Asian heat low', 'SW monsoon', 'ITCZ', 'Azores high'],
    b: `<p>In July the pattern reverses. The heated continent has a <b>heat low</b> of about <span data-v="heat"></span> from Arabia to north-west India:</p>
<ul><li>It pulls the ITCZ north. The south-east trade wind crosses the equator, turns right and becomes the <b>south-west monsoon</b>.</li><li>The <b>Azores high</b> and the North Pacific high grow and move north. They bring the dry Mediterranean and Californian summer.</li><li>The Icelandic low is weak: <span data-v="icel"></span>.</li></ul>
<p>Switch between January and July and watch the wind over the Arabian Sea turn round.</p>`,
    acts: [['set:view=asia,at=66/12', 'Monsoon'], ['set:view=all,at=-33/36', 'Azores high'], ['set:view=pac,at=-146/39', 'Pacific high'], ['m:0.5', 'January'], ['m:6.5', 'July']],
    x: 'July: heat low over south-west Asia, strong subtropical highs over the oceans at 35 to 40°N. The Azores high extends towards Europe.',
    q: { q: 'Why is the wind over the Arabian Sea south-westerly in July?', a: ['The south-east trade wind crosses the equator and is deflected to the right', 'The Siberian high pushes air south', 'The subtropical jet reaches the surface', 'The north-east trade wind is deflected to the left'], c: 0, why: 'The heat low over Asia draws the air across the equator. North of it the Coriolis force turns it to the right.' } },
  { t: 'The roaring forties', s: 'Westerlies without mountains',
    set: { mode: 'winds', src: 'real', m: 6.5, view: 'south', cells: false, iso: true, clouds: false, itcz: false, at: [70, -48] }, labels: ['Roaring forties', 'Circumpolar trough'],
    b: `<p>South of 40°S there is almost no land. The westerlies blow around the whole globe with little friction, strong in every month:</p>
<ul><li>The subtropical highs lie side by side near 30°S and move little.</li><li>The <b>circumpolar trough</b> around Antarctica is deeper than the northern lows: <span data-v="sout"></span> in the mean.</li><li>The isobars are packed tightly between them: <b>roaring forties</b>, then the furious fifties.</li></ul>
<p>Compare January and July. The pattern hardly changes.</p>`,
    acts: [['m:0.5', 'January'], ['m:6.5', 'July'], ['at:70,-48', 'Marker at 48°S'], ['at:10,-65', 'Trough'], ['clouds:1', 'Clouds']],
    x: 'The westerlies of the southern hemisphere are stronger and steadier than those of the north, because there are no large land masses in their way.',
    q: { q: 'Why are the westerlies stronger and steadier in the southern hemisphere?', a: ['There is hardly any land between 40 and 60°S', 'The Coriolis force is larger there', 'The Sun is closer in July', 'The Siberian high drives them'], c: 0, why: 'Little friction, no mountains and a strong temperature contrast around Antarctica keep the zonal wind strong all year.' } },

  { g: 'Climate zones' },
  { t: 'Five zones from the equator to the pole', s: 'The climate map',
    set: { mode: 'clim', cells: false, wind: false, clouds: false, m: 6.5, view: 'all', city: 'zrh' }, labels: ['Zürich', 'Singapore', 'Phoenix', 'Yakutsk', 'South Pole'],
    b: `<p>Climate is the average weather over many years, usually 30. The belts of the circulation draw the map:</p>
<ul><li><b>Tropical rain climate</b> under the ITCZ</li><li><b>Dry climate</b> under the subtropical highs</li><li><b>Mid-latitude climate</b> in the westerlies</li><li><b>Subarctic climate</b>, the cold snow-forest zone of the northern continents</li><li><b>Snow climate</b> of the polar regions</li></ul>
<p>Between them lie two transitional climates: savannah and Mediterranean. Show the zones one by one.</p>`,
    acts: [['set:zone=1,view=all', 'Tropical rain'], ['set:zone=3,view=all', 'Desert'], ['set:zone=6,view=eur', 'Mid-latitude'], ['set:zone=7,view=north', 'Subarctic'], ['set:zone=9,view=ice', 'Ice cap'], ['set:zone=0,view=all', 'All zones']],
    x: 'EASA uses five main climates: tropical rain, dry, mid-latitude, subarctic and snow climate. There is no subarctic snow-forest belt in the southern hemisphere, because there is no land at that latitude.',
    q: { q: 'Which climate zone is almost missing in the southern hemisphere?', a: ['The subarctic snow-forest climate', 'The dry climate', 'The tropical rain climate', 'The snow climate'], c: 0, why: 'Between 50 and 65°S there is almost only ocean. The zone needs large continents with very cold winters.' } },
  { t: 'Tropical rain climate', s: 'Under the ITCZ all year',
    set: { mode: 'clim', cells: false, wind: false, clouds: false, m: 11.5, view: 'near', city: 'sin', zone: 1 }, labels: ['Singapore'],
    b: `<p><b>Singapore</b>, 1°N: 27 to 29 °C in every month, and more than 100 mm of rain in every month:</p>
<ul><li>The difference between day and night is larger than between the months.</li><li>Moist, unstable air: towering clouds after midday, short heavy showers, thunderstorms.</li><li>The freezing level lies near FL160 and the tropopause near FL550. Cb tops are far above cruising levels.</li></ul>
<p>See where else this climate exists, always close to the equator.</p>`,
    acts: [['view:near', 'Singapore'], ['view:all', 'Africa'], ['view:amer', 'Amazon'], ['col:rain', 'Rain'], ['col:slp', 'Zone']],
    x: 'Tropical rain climate: every month above 18 °C, rain in every month, mostly convective. Typical freezing level: about 16,000 ft.',
    q: { q: 'What is typical of the tropical rain climate?', a: ['High temperature with little annual change and rain in all months', 'Hot summers and cold, dry winters', 'One dry and one wet season', 'Rain mainly in winter'], c: 0, why: 'The Sun is always high and the ITCZ is never far away.' } },
  { t: 'Savannah: one wet, one dry season', s: 'A transitional climate',
    set: { mode: 'clim', cells: false, wind: false, clouds: false, m: 0.5, view: 'near', city: 'drw', zone: 2 }, labels: ['Darwin'],
    b: `<p><b>Darwin</b>, 12°S, lies between two belts. The Sun moves them, and the city changes sides:</p>
<ul><li><b>January</b>: the ITCZ is overhead. More than 400 mm of rain, Cb and squalls.</li><li><b>July</b>: the subtropical high is in charge. Dry south-east trade wind and hardly a cloud, but smoke haze from bush fires.</li><li>The Sahel has the same rhythm with the months reversed: rain from June to September.</li></ul>
<p>Move the slider through the year and watch the bar.</p>`,
    acts: [['m:0.5', 'January'], ['m:6.5', 'July'], ['col:rain', 'Rain on the map'], ['col:slp', 'Zone'], ['view:all', 'Africa']],
    x: 'Savannah climate: wet summer under the ITCZ, dry winter under the subtropical high. It exists because the belts move with the Sun.',
    q: { q: 'Why does the savannah have a dry winter?', a: ['The subtropical high moves over it when the ITCZ is in the other hemisphere', 'The polar front reaches it in winter', 'The trade winds stop in winter', 'It lies too high for rain'], c: 0, why: 'With the Sun the ITCZ leaves for the summer hemisphere, and the sinking air of the Hadley cell follows.' } },
  { t: 'Dry climate', s: 'Under the subtropical highs',
    set: { mode: 'clim', cells: false, wind: false, clouds: false, m: 6.5, view: 'near', city: 'phx', zone: 3 }, labels: ['Phoenix'],
    b: `<p><b>Phoenix</b>, 33°N: 35 °C as the mean of July, with day maxima above 40 °C, and only about 185 mm of rain in a year:</p>
<ul><li>Sinking air of the Hadley cell warms, dries and suppresses cloud. The great deserts lie near <b>20 to 30°</b> on both hemispheres.</li><li>Cold ocean currents make the west coasts even drier: Atacama and Namib, often with coastal fog.</li><li>For you: <b>density altitude</b>, dust storms, dry thermals and strong inversions at night.</li></ul>
<p>Compare the deserts north and south of the equator.</p>`,
    acts: [['view:near', 'Phoenix'], ['view:all', 'Sahara'], ['view:amer', 'Americas'], ['zone:4', 'Steppe'], ['zone:3', 'Desert']],
    x: 'The hot deserts are found around 20 to 30° latitude in the zone of the subtropical highs. Clear skies give a large daily temperature range.',
    q: { q: 'Why do most hot deserts lie at about 20 to 30° latitude?', a: ['The air sinks there in the subtropical highs', 'The trade winds rise there', 'The Sun is overhead there all year', 'The polar front lies there'], c: 0, why: 'Sinking air is warmed by compression. Its relative humidity falls and clouds dissolve.' } },
  { t: 'Mediterranean: dry summer, wet winter', s: 'The second transitional climate',
    set: { mode: 'clim', cells: false, wind: false, clouds: false, m: 6.5, view: 'near', city: 'rom', zone: 5 }, labels: ['Rome'],
    b: `<p><b>Rome</b>, 42°N, also changes sides during the year:</p>
<ul><li><b>Summer</b>: the subtropical high moves over it. Hot, dry and sunny, 22 mm of rain in July.</li><li><b>Winter</b>: the westerlies and the polar front move south. Fronts bring rain, 116 mm in November.</li><li>The same climate exists in California, central Chile, at the Cape and in south-west Australia: always on <b>west coasts</b> at 30 to 45°.</li></ul>
<p>Change the month and find the other four regions.</p>`,
    acts: [['m:6.5', 'July'], ['m:10.5', 'November'], ['view:near', 'Rome'], ['view:amer', 'California, Chile'], ['view:all', 'Cape']],
    x: 'Mediterranean climate: summer under the subtropical high, winter in the westerlies. It is the opposite of the savannah, where the rain falls in summer.',
    q: { q: 'What is typical of the Mediterranean climate?', a: ['Dry, hot summers and rain in winter', 'Rain in summer and dry winters', 'Rain in every month', 'Dry all year'], c: 0, why: 'In summer the subtropical high covers the region. In winter the belts shift towards the equator and depressions pass.' } },
  { t: 'Mid-latitude climate', s: 'In the westerlies',
    set: { mode: 'clim', cells: false, wind: false, clouds: false, m: 0.5, view: 'near', city: 'zrh', zone: 6 }, labels: ['Zürich'],
    b: `<p><b>Zürich</b>, 47°N: rain in every month, a mild summer (19 °C) and a cool winter (1 °C). The polar front is never far away:</p>
<ul><li>Travelling depressions change the weather every few days.</li><li>The west side of the continents is mild and wet. Inland the winters get colder and most rain falls in summer.</li><li>For you: fronts and icing, low stratus and fog in autumn and winter, thunderstorms in summer.</li></ul>
<p>Look for the same zone in Asia and America.</p>`,
    acts: [['m:0.5', 'January'], ['m:6.5', 'July'], ['view:near', 'Zürich'], ['view:asia', 'East Asia'], ['view:amer', 'America']],
    x: 'Mid-latitude (warm temperate rain) climate: about 40 to 60°, prevailing westerly winds, travelling polar front depressions, rain in all seasons.',
    q: { q: 'Which systems shape the weather of the mid-latitude climate?', a: ['Travelling depressions of the polar front', 'Easterly waves', 'The ITCZ', 'Permanent heat lows'], c: 0, why: 'The zone lies in the westerlies, where cold and warm air meet along the polar front.' } },
  { t: 'Subarctic and snow climate', s: 'From Yakutsk to the South Pole',
    set: { mode: 'clim', cells: false, wind: false, clouds: false, m: 0.5, view: 'near', city: 'yks', zone: 7 }, labels: ['Yakutsk', 'Utqiagvik', 'South Pole', 'Moscow'],
    b: `<p><b>Yakutsk</b>, 62°N: −37 °C in January and +20 °C in July. The range of almost 60 °C is typical deep inside a cold continent. Three cold climates follow each other towards the pole:</p>
<ul><li><b>Subarctic</b> (snow forest): long, very cold winters, short warm summers, most rain in summer.</li><li><b>Tundra</b>, such as Utqiagvik in Alaska: no month reaches 10 °C, no trees.</li><li><b>Ice cap</b>, such as the South Pole: every month below 0 °C and very little snowfall.</li><li>For you: true altitude well below indicated, ice fog, long contaminated runways.</li></ul>
<p>Travel from Moscow to the pole and compare the diagrams.</p>`,
    acts: [['city:yks', 'Yakutsk'], ['city:mow', 'Moscow'], ['city:brw', 'Utqiagvik'], ['city:pol', 'South Pole']],
    x: 'Subarctic: coldest month below freezing, warmest above 10 °C. Snow climate: warmest month below 10 °C. Cold air holds little water, so the polar regions get little precipitation.',
    q: { q: 'Where is the difference between summer and winter temperatures largest?', a: ['Inside the northern continents, such as Siberia', 'At the equator', 'On west coasts in the westerlies', 'On tropical islands'], c: 0, why: 'Land heats and cools much faster than the sea, and at high latitudes the length of the day changes most.' } },

  { g: 'In the cockpit' },
  { t: 'Zürich to Johannesburg', s: 'One flight through all the belts',
    set: { mode: 'fly', src: 'real', route: 'jnb', m: 0.5, cells: false, wind: false, up: true, col: 'none', itcz: true, view: 'follow' }, labels: ['A350', 'ITCZ'],
    b: `<p>The A350-900 cruises at FL390 from winter into summer. The line has the colour of the belt below it:</p>
<ul><li><b>Westerlies</b> over the Alps, then the <b>subtropical jet</b> over North Africa: strong crosswind, CAT at its edges.</li><li><b>Subtropical high</b> over the Sahara: smooth and clear.</li><li><b>ITCZ</b>: Cb clusters with tops above your level. In January you meet it south of the equator, in July north of it.</li><li>South of it the trade wind belt and the next high.</li></ul>
<p>Change the month and watch the ITCZ move.</p>`,
    acts: [['m:0.5', 'January'], ['m:6.5', 'July'], ['view:follow', 'Follow'], ['view:all', 'Whole route']],
    x: 'On a Europe to southern Africa route you cross the ITCZ in January at about 5 to 15°S over Africa, in July at about 15 to 20°N. Off the west coast it stays north of the equator.',
    q: { q: 'You fly from Zürich to Johannesburg in July. Where do you expect the ITCZ?', a: ['Over the Sahel, at about 15 to 20°N', 'At about 10 to 15°S', 'Over the Mediterranean', 'Over South Africa'], c: 0, why: 'In July the ITCZ follows the Sun far into the northern hemisphere over the African continent.' } },
  { t: 'Tokyo to Los Angeles and back', s: 'The westerlies in your flight time',
    set: { mode: 'fly', src: 'real', route: 'hnl', m: 0.5, cells: false, wind: false, up: true, jets: true, col: 'none', itcz: false, view: 'follow' }, labels: ['A350', 'Jet stream'],
    b: `<p>East of Asia blows the strongest mean jet of the planet. In January the A350 rides it across the Pacific:</p>
<ul><li>Tokyo to Los Angeles in January: <b><span data-v="e1"></span></b> at cruise level, with <span data-v="w1"></span> in the mean.</li><li>The way back on the same track: <span data-v="e2"></span>.</li><li>In July the jet is weaker: <span data-v="e3"></span> eastbound and <span data-v="e4"></span> westbound.</li></ul>
<p>Real westbound flights avoid the jet with a different track.</p>`,
    acts: [['set:route=hnl,m=0.5', 'East, January'], ['set:route=nrt,m=0.5', 'West, January'], ['set:route=hnl,m=6.5', 'East, July'], ['set:route=nrt,m=6.5', 'West, July'], ['view:all', 'Whole route'], ['view:follow', 'Follow']],
    x: 'In middle latitudes the upper wind is westerly in both hemispheres. Eastbound flights are shorter, and the difference is largest in winter.',
    q: { q: 'When is the flight time difference between eastbound and westbound flights over the North Pacific largest?', a: ['In winter', 'In summer', 'It is the same all year', 'At the equinoxes'], c: 0, why: 'The temperature contrast between low and high latitudes peaks in winter, so the jet stream is strongest.' } },
];

/* ---------- Werte in den Texten ---------- */
const FT = {}; const ftM = (r, m) => FT[r + m] || (FT[r + m] = GC.flight(r, m));
function lesVals() {
  const o = {}, h = hadley(0.5); o.hn = Math.round(h[0] / 10) * 10 + ' million tonnes of air per second'; o.hs = 'about ' + Math.round(h[1] / 10) * 10; for (const c of GC.centres(S.m)) o[c.id] = Math.round(c.p) + ' hPa';
  o.e1 = hm(ftM('hnl', 0.5).h); o.w1 = Math.round(ftM('hnl', 0.5).mean / 5) * 5 + ' kt of tailwind'; o.e2 = hm(ftM('nrt', 0.5).h); o.e3 = hm(ftM('hnl', 6.5).h); o.e4 = hm(ftM('nrt', 6.5).h); return o;
}
let lvKey = '';
function lesAfter() { const e = $$('#lessons [data-v]'); if (!e.length) return; const v = lesVals(); e.forEach(x => { const t = v[x.dataset.v]; if (t !== undefined && x.textContent !== t) x.textContent = t; }); }

/* ---------- Knöpfe ---------- */
let LES = null;
const FLAG = ['spin', 'wind', 'up', 'cells', 'jets', 'trop', 'clouds', 'iso', 'itcz', 'jj', 'sun', 'pins', 'play'], NUM = ['m', 'zone', 'lon'];
function openLesson(k) {
  const l = LESSONS.filter(x => !x.g)[k], o = Object.assign({}, DEF, l.set); quizOff(); for (const m in DEF) S[m] = o[m]; setProbe(...(o.at || [-25, 36])); S.t = 0; S.play = S.mode === 'fly';
  updFlight(); placeOwn(0); refresh(); buildViews(); go(o.view); syncUi(); setTimeout(lesAfter, 0);
}
function put(k, v) { if (k === 'at') setProbe(...v.split(/[,/]/).map(Number)); else S[k] = FLAG.includes(k) ? v === '1' : NUM.includes(k) ? +v : v; }
// zur gewählten Zone die passende Station zeigen
function zoneCity() { const s = S.zone && stOf(S.city).z !== S.zone && GC.ST.slice().reverse().find(q => q.z === S.zone); if (s) S.city = s.id; }
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'view') { go(v); refresh(); syncUi(); return; }
  let vw = null; for (const [a, b] of k === 'set' ? v.split(',').map(p => p.split('=')) : [[k, v]]) { if (a === 'view') vw = b; else put(a, b); if (a === 'zone') zoneCity(); }
  if (k === 'm') S.play = isF(); if (k === 'src' && v === 'real') S.spin = true; if (k === 'zone') { S.col = 'slp'; vw = S.view === 'near' ? 'all' : null; } if (k === 'city') { S.zone = stOf(v).z; vw = 'near'; } if (S.mode === 'clim' && k === 'col' && S.view === 'near') vw = 'all';
  if (isF() && (k === 'route' || k === 'set' || k === 'm')) { S.t = 0; S.play = true; updFlight(); placeOwn(0); vw = vw || S.view; } refresh(); if (vw) go(vw); syncUi(); lesAfter();
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'tab') return false; if (k === 'play') return S.play;
  return (k === 'set' ? v.split(',').map(p => p.split('=')) : [[k, v]]).every(([a, b]) => { if (a === 'at') { const q = b.split(/[,/]/).map(Number); return Math.abs(q[0] - PB.lon) < 0.6 && Math.abs(q[1] - PB.lat) < 0.6; } if (a === 'm') return !S.play && Math.abs(S.m - b) < 0.03 || (isF() && Math.abs(S.m - b) < 0.03); return String(FLAG.includes(a) ? +S[a] : S[a]) === b; });
}
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'zirkulation', open: openLesson, act, isActive: lesActive, after: lesAfter }); }
