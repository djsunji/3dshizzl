// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Bild, Phase und Ansicht ein (Rest = DEF).
// 050 Meteorology: Klimatologie, tropischer Pazifik und Nordatlantik. Die Zahlen prüft pruefen.js gegen die Daten.
const LESSONS = [
  { g: 'The Pacific in a normal year' },
  { t: 'Warm in the west, cool in the east', s: 'The trade winds move the sea',
    set: { mode: 'pac', walk: false, view: 'all' }, labels: ['Warm pool', 'Cold tongue', 'Trade wind'],
    b: `<p>You look north into the Pacific, cut open along the <b>equator</b>. Indonesia is on the left, Ecuador on the right.</p>
<ul><li>The <b>trade winds</b> blow from east to west and push the warm surface water along. It piles up in the west as the <b>warm pool</b>, at about 29 °C.</li><li>In the east, colder water rises from below to replace it. This is <b>upwelling</b>. The sea there is only 22 to 25 °C, although the Sun is just as strong.</li></ul>
<p>Look at both ends of the ocean.</p>`,
    acts: [['view:all', 'Overview'], ['view:west', 'Warm pool'], ['view:east', 'Off Ecuador'], ['view:top', 'Surface']],
    x: 'Normal state: trade winds from the east, warm water and heavy rain in the west, cool water and little rain off South America.',
    q: { q: 'Why is the sea off Ecuador normally much cooler than off Indonesia?', a: ['The trade winds move warm water west and cold water wells up in the east', 'The Sun is weaker in the eastern Pacific', 'Melting ice from the Andes cools it', 'The water in the east is shallower'], c: 0, why: 'The wind pushes the warm layer away from South America. Cold water from below takes its place.' } },
  { t: 'The Walker circulation', s: 'A loop along the equator',
    set: { mode: 'pac', view: 'sec' }, labels: ['Walker circulation', 'Trade wind'],
    b: `<p>The warm pool heats the air above it. The loop you see is calculated from measured winds:</p>
<ul><li>Over the <b>warm west</b> moist air rises. Cb tops reach 15 km and more.</li><li>Near the tropopause the air flows <b>east</b>.</li><li>Over the <b>cool east</b> it sinks. The sky is dry, with only low cloud.</li><li>At the surface it returns west as the <b>trade wind</b>.</li></ul>
<p>The <b>Walker circulation</b> runs from west to east. The Hadley cell runs from the equator towards the poles. The clouds further back on the right belong to the ITCZ, north of the equator.</p>`,
    acts: [['walk:0', 'Loop off'], ['walk:1', 'Loop on'], ['clouds:0', 'Clouds off'], ['clouds:1', 'Clouds on'], ['view:all', 'Overview']],
    x: 'Walker circulation: rising air over Indonesia, sinking air over the eastern Pacific, easterly wind at the surface and westerly wind aloft.',
    q: { q: 'Where does the air of the Walker circulation normally rise?', a: ['Over the western Pacific near Indonesia', 'Over the eastern Pacific off Peru', 'Over the subtropical highs', 'Over the North Atlantic'], c: 0, why: 'It rises over the warmest water, and that is in the west in a normal year.' } },
  { t: 'The thermocline', s: 'The border between warm and cold water',
    set: { mode: 'pac', walk: false, clouds: false, view: 'sec' }, labels: ['Thermocline', 'Upwelling'],
    b: `<p>Below the warm layer the temperature drops quickly with depth. This boundary is the <b>thermocline</b>. The white line marks 20 °C.</p>
<ul><li>In the <b>west</b> it lies about <b>160 m</b> deep. The warm layer is thick.</li><li>In the <b>east</b> it lies only about <b>35 m</b> deep, so upwelling easily brings cold water to the surface.</li><li>Warm water takes up more space. The sea therefore stands about <b>50 cm higher</b> in the west.</li></ul>
<p>The trade winds hold this slope in place. When they weaken, it cannot last.</p>`,
    acts: [['view:sec', 'Section'], ['view:west', 'Deep in the west'], ['view:east', 'Shallow in the east']],
    x: 'Normal state: the thermocline is deep in the western Pacific and shallow in the eastern Pacific, the opposite of the slope of the sea surface.',
    q: { q: 'How does the thermocline lie along the equatorial Pacific in a normal year?', a: ['Deep in the west, shallow in the east', 'Shallow in the west, deep in the east', 'At the same depth everywhere', 'Only in the west, there is none in the east'], c: 0, why: 'The trade winds pile up warm water in the west and press the thermocline down there.' } },

  { g: 'El Niño and La Niña' },
  { t: 'El Niño', s: 'The trade winds weaken',
    set: { mode: 'pac', p: 1, view: 'all' }, labels: ['Walker circulation', 'Trade wind', 'Thermocline'],
    b: `<p>During El Niño the pieces change together:</p>
<ul><li>The trade winds <b>weaken</b>, and in the west the wind can even turn westerly.</li><li>The warm water spreads to the <b>east</b>. The thermocline there sinks from about 35 m to 75 m.</li><li>Rain and rising air <b>follow the warm water</b> to the central Pacific.</li></ul>
<p>Less temperature contrast means weaker trade winds, and weaker trade winds mean even less contrast. This feedback lets El Niño grow over months.</p>`,
    acts: [['p:0', 'Normal'], ['p:1', 'El Niño'], ['sec:anom', 'Show the difference'], ['sec:temp', 'Show temperature']],
    x: 'El Niño: unusually warm water in the central and eastern equatorial Pacific, weak trade winds, weaker Walker circulation shifted east.',
    q: { q: 'What happens to the trade winds over the Pacific during El Niño?', a: ['They weaken', 'They become stronger', 'They stay the same', 'They move to 40°N'], c: 0, why: 'The temperature difference between west and east shrinks, so the pressure difference that drives them shrinks too.' } },
  { t: 'La Niña', s: 'The normal state, only stronger',
    set: { mode: 'pac', p: -1, view: 'all' }, labels: ['Warm pool', 'Cold tongue', 'Trade wind'],
    b: `<p>La Niña is the opposite phase. It looks like the normal state, only stronger:</p>
<ul><li>The trade winds blow <b>harder</b>.</li><li>More cold water wells up. The cold tongue reaches far to the west.</li><li>Warm water and heavy rain are pushed back to <b>Indonesia and Australia</b>.</li></ul>
<p>Drag the slider from La Niña to El Niño and watch the whole ocean tilt.</p>`,
    acts: [['p:-1', 'La Niña'], ['p:0', 'Normal'], ['p:1', 'El Niño'], ['view:sec', 'Section'], ['view:all', 'Overview']],
    x: 'La Niña: unusually cold water in the central and eastern equatorial Pacific, strong trade winds, a strong Walker circulation and more rain over Indonesia and Australia.',
    q: { q: 'Which statement describes La Niña?', a: ['Strong trade winds and cold water in the eastern Pacific', 'Weak trade winds and warm water in the eastern Pacific', 'No trade winds and warm water everywhere', 'Strong westerlies along the equator'], c: 0, why: 'Strong trade winds increase the upwelling and spread the cold tongue westwards.' } },
  { t: 'The Southern Oscillation', s: 'A seesaw of pressure',
    set: { mode: 'wor', p: 1, col: 'slpA', at: [-149.6, -17.6], clouds: false, view: 'pac' }, labels: ['Tahiti', 'Darwin'],
    b: `<p>The air pressure swings together with the sea. During El Niño the pressure <b>rises around Darwin</b> in Australia and <b>falls around Tahiti</b>. During La Niña it is the other way round.</p>
<p>The <b>Southern Oscillation Index</b> (SOI) compares Tahiti with Darwin:</p>
<ul><li>SOI <b>negative</b>: El Niño, weak trade winds.</li><li>SOI <b>positive</b>: La Niña, strong trade winds.</li></ul>
<p>Sea and air belong to one system. It is called <b>ENSO</b>: El Niño–Southern Oscillation.</p>`,
    acts: [['p:1', 'El Niño'], ['p:0', 'Normal'], ['p:-1', 'La Niña']],
    x: 'A strongly negative SOI means El Niño: pressure is lower than normal at Tahiti and higher than normal at Darwin.',
    q: { q: 'What does a strongly negative Southern Oscillation Index point to?', a: ['El Niño', 'La Niña', 'A strong Azores high', 'A strong Indian monsoon'], c: 0, why: 'The pressure at Tahiti falls and at Darwin rises. The pressure difference that drives the trade winds is small.' } },
  { t: 'One number: Niño 3.4', s: 'How El Niño is declared',
    set: { mode: 'pac', p: 1, box: true, walk: false, wind: false, clouds: false, sec: 'anom', view: 'top' }, labels: ['Niño 3.4'],
    b: `<p>The white box is the region <b>Niño 3.4</b>: 5°N to 5°S, 170°W to 120°W. Its sea temperature, compared with normal and averaged over three months, is the main measure. The cut runs along the equator, so you see the northern half of the box.</p>
<ul><li><b>+0.5 °C</b> or more: El Niño.</li><li><b>−0.5 °C</b> or less: La Niña.</li><li>The limit must be met in at least five overlapping three-month periods in a row.</li></ul>
<p>The bars show every winter since 1980. NOAA now subtracts the warming of the whole tropics first. That index is called <b>RONI</b>.</p>`,
    acts: [['p:1', 'El Niño'], ['p:0', 'Normal'], ['p:-1', 'La Niña']],
    x: 'El Niño and La Niña return irregularly every 2 to 7 years. They usually develop in spring or summer and peak between November and January.',
    q: { q: 'How often does El Niño return?', a: ['Irregularly, every 2 to 7 years', 'Every year in December', 'Every 11 years with the sunspots', 'About every 30 days'], c: 0, why: 'It is no regular cycle. Its peak is usually in the northern winter.' } },

  { g: 'The event of 1997–98' },
  { t: 'A push from the west', s: 'March 1997',
    set: { mode: 'ev', m: 2, sec: 'anom', walk: false, clouds: false, view: 'all' }, labels: ['Warm water', 'Westerly wind'],
    b: `<p>Now you see real months. Colours show the difference from normal.</p>
<p>In early 1997 a lot of warm water was stored in the west, hidden below the surface. In March the wind over the western Pacific turned to the <b>west</b> for days at a time. Such <b>westerly wind bursts</b> push warm water to the east.</p>
<p>At the surface there was still little to see. Below it the event had already begun.</p>`,
    acts: [['m:0', 'January 1997'], ['m:2', 'March 1997'], ['view:west', 'Western Pacific'], ['view:all', 'Overview']],
    x: 'An El Niño announces itself below the surface: warm water deeper than normal in the west, and westerly wind bursts there.',
    q: { q: 'What can start an El Niño event?', a: ['Bursts of westerly wind over the western Pacific', 'A strong Icelandic low', 'Stronger trade winds', 'A volcanic eruption in Ecuador'], c: 0, why: 'They push warm water to the east and press the thermocline down.' } },
  { t: 'The Kelvin wave', s: 'Warm water crosses the ocean',
    set: { mode: 'ev', m: 2, sec: 'anom', walk: false, clouds: false, view: 'sec', play: true }, labels: ['Warm water'],
    b: `<p>The warm water travels along the thermocline as a <b>Kelvin wave</b>. It crosses the Pacific in about <b>two months</b>.</p>
<ul><li>Where it passes, the thermocline is pressed down.</li><li>Off South America the 20 °C line sinks from about 20 m to more than <b>80 m</b>.</li><li>The upwelling goes on, but now it brings up <b>warm</b> water. The surface heats up.</li></ul>
<p>Play the months and follow the red area to the right.</p>`,
    acts: [['play:1', 'Play'], ['m:2', 'March'], ['m:4', 'May'], ['m:6', 'July']],
    x: 'The rise of the sea surface travels with the wave. Satellites with radar altimeters and moored buoys see it weeks before the surface off South America warms.',
    q: { q: 'What does the Kelvin wave do to the thermocline in the eastern Pacific?', a: ['It presses it down', 'It lifts it to the surface', 'It dissolves it', 'It has no effect on it'], c: 0, why: 'More warm water lies on top. The cold water is then too deep for the upwelling to reach.' } },
  { t: 'The peak', s: 'December 1997',
    set: { mode: 'ev', m: 11, sec: 'temp', view: 'all' }, labels: ['Warm pool', 'Thermocline'],
    b: `<p>In December 1997 Niño 3.4 was almost <b>3 °C</b> warmer than normal. The surface of the whole equatorial Pacific was between about 27 and 30 °C.</p>
<ul><li>The thermocline was almost <b>flat</b>: about 130 m deep in the east as well as in the west.</li><li>The trade winds had almost vanished over the western and central Pacific.</li><li>Heavy showers formed in the central and eastern Pacific, where it is normally dry.</li></ul>`,
    acts: [['m:0', 'January 1997'], ['m:11', 'December 1997'], ['sec:anom', 'Difference'], ['sec:temp', 'Temperature']],
    x: 'El Niño got its name from fishermen in Peru: the warm water comes around Christmas, and «El Niño» means the Christ Child.',
    q: { q: 'In which season does El Niño usually peak?', a: ['Northern winter, around December', 'Northern summer, around July', 'At the equinoxes', 'It has no preferred season'], c: 0, why: 'Most events grow through the northern summer and autumn and are strongest from November to January.' } },
  { t: 'The sudden end', s: 'May and June 1998',
    set: { mode: 'ev', m: 15, sec: 'anom', walk: false, clouds: false, view: 'sec', play: true }, labels: ['Thermocline', 'Trade wind'],
    b: `<p>El Niño carries its own end. The warm water leaves the equator, and the blue area below grows from west to east. The thermocline rises again.</p>
<p>When the trade winds returned in May 1998, they only had to bring this cold water up. At 125°W the sea cooled by about <b>5 °C</b> within two months in the monthly mean, and by up to 8 °C in 30 days in buoy data.</p>
<p>By the end of 1998 the Pacific was in <b>La Niña</b>.</p>`,
    acts: [['m:14', 'March 1998'], ['m:15', 'April 1998'], ['m:17', 'June 1998'], ['m:22', 'November 1998'], ['play:1', 'Play']],
    x: 'A strong El Niño is often followed by La Niña. El Niño usually lasts 9 to 12 months, La Niña can last one to three years.',
    q: { q: 'What often follows a strong El Niño?', a: ['La Niña', 'A second El Niño at once', 'A year without trade winds', 'A stronger Icelandic low'], c: 0, why: 'The warm water has been drained from the equator, and cold water lies close below the surface.' } },

  { g: 'Weather around the world' },
  { t: 'The rain moves', s: 'Floods here, drought there',
    set: { mode: 'wor', p: 1, col: 'rainA', places: true, clouds: false, wind: false, at: [-173, -2], view: 'pac' }, labels: ['Kiribati', 'Coast of Ecuador', 'Philippines', 'Northern Australia'],
    b: `<p>The map shows the mean of seven strong El Niño winters. Green is wetter, brown is drier. A place gets a colour only if at least 70 % of the winters agree.</p>
<ul><li><b>Wetter:</b> the central Pacific gets about three times its normal rain. Ecuador, northern Peru and the southern USA are wetter too.</li><li><b>Drier:</b> the Philippines, northern Brazil and southern Africa. Indonesia dries out earlier, from June to November.</li></ul>
<p>La Niña turns most of these signs round. Tap the globe to read any place.</p>`,
    acts: [['p:1', 'El Niño'], ['p:-1', 'La Niña'], ['view:pac', 'Pacific'], ['view:amer', 'Americas'], ['view:asia', 'Asia'], ['view:eu', 'Africa']],
    x: 'El Niño: heavy rain and floods in Ecuador and Peru, drought in Indonesia and Australia. Smoke from forest fires can then bring visibility in South-East Asia down for weeks.',
    q: { q: 'Which weather does El Niño typically bring?', a: ['Heavy rain in Ecuador and Peru, drought in Indonesia', 'Drought in Ecuador and Peru, heavy rain in Indonesia', 'More rain everywhere in the tropics', 'Snow in the Sahara'], c: 0, why: 'The rising branch of the Walker circulation moves east with the warm water and takes the showers with it.' } },
  { t: 'Warmer and colder regions', s: 'Winters in North America',
    set: { mode: 'wor', p: 1, col: 'tA', places: true, clouds: false, wind: false, at: [-112, 53], view: 'amer' }, labels: ['Western Canada'],
    b: `<p>The heat released in the showers over the Pacific changes the waves in the westerlies. This carries the signal far beyond the tropics.</p>
<ul><li><b>El Niño:</b> mild winters in western and central Canada, about 3 °C warmer near Winnipeg. All seven winters agree.</li><li><b>La Niña:</b> western Canada is about 1 °C colder on average, but only six of nine winters agree.</li><li>Most of the <b>tropics</b> are warmer in El Niño years, and the global mean rises by about 0.1 to 0.2 °C.</li></ul>
<p>Such links between distant regions are called <b>teleconnections</b>.</p>`,
    acts: [['p:1', 'El Niño'], ['p:-1', 'La Niña'], ['view:amer', 'Americas'], ['view:asia', 'Asia'], ['view:eu', 'Africa']],
    x: 'A teleconnection is a link between weather anomalies in regions that are thousands of kilometres apart.',
    q: { q: 'What is a teleconnection in climatology?', a: ['A link between weather in distant regions', 'The data link of weather buoys', 'A cold front over two oceans', 'The boundary between two climate zones'], c: 0, why: 'A change in the tropical Pacific can shift jet streams and storm tracks on the other side of the globe.' } },
  { t: 'The jet stream over the Pacific', s: 'Storms take a southern route',
    set: { mode: 'wor', p: 1, col: 'none', jets: true, clouds: false, wind: false, at: [-125, 30], view: 'amer' }, labels: ['Jet stream'],
    b: `<p>With El Niño the upper troposphere over the tropical Pacific is warmer. The temperature contrast to the subtropics grows, and so does the wind aloft.</p>
<ul><li>The <b>subtropical jet</b> becomes stronger and reaches further <b>east</b>, to Mexico, Texas and Florida.</li><li>Off California at about 30°N, the mean wind on 200 hPa rises from about 50 to <b>67 kt</b>.</li><li>The depressions follow it. California and the Gulf Coast get more fronts, low cloud and turbulence.</li></ul>
<p>Compare it with La Niña.</p>`,
    acts: [['p:1', 'El Niño'], ['p:0', 'Normal'], ['p:-1', 'La Niña'], ['view:pac', 'Pacific'], ['view:amer', 'Americas']],
    x: 'El Niño strengthens the subtropical jet over the eastern Pacific and the southern USA. Eastbound flights gain time, westbound flights lose it.',
    q: { q: 'How does the winter jet stream over the southern USA change during El Niño?', a: ['It becomes stronger', 'It disappears', 'It turns to easterly', 'It moves to Greenland'], c: 0, why: 'The warm tropical air increases the temperature contrast, and the contrast sets the wind aloft.' } },
  { t: 'Monsoon and tropical storms', s: 'June to September',
    set: { mode: 'wor', p: 1, s: 'jjas', col: 'rainA', places: true, clouds: false, wind: false, at: [107, -6], view: 'asia' }, labels: ['Mumbai', 'Jakarta'],
    b: `<p>El Niño often starts to show during the northern summer:</p>
<ul><li>The <b>Indian monsoon</b> tends to be weaker, by about 10 % at Mumbai.</li><li><b>Indonesia</b> gets about half its normal rain. That is the season of fires and haze.</li><li>Over the <b>Caribbean</b> the wind shear between low and high levels rises. Shear tears young storms apart, so there are <b>fewer Atlantic hurricanes</b>.</li><li>Over the <b>eastern Pacific</b> the shear falls and the sea is warm. There are <b>more</b> hurricanes.</li></ul>`,
    acts: [['set:view=asia,p=1', 'Asia, El Niño'], ['set:view=asia,p=-1', 'Asia, La Niña'], ['set:view=amer,p=1', 'Americas, El Niño'], ['set:view=amer,p=-1', 'Americas, La Niña']],
    x: 'El Niño: fewer hurricanes in the Atlantic, more in the eastern and central Pacific. La Niña: more Atlantic hurricanes.',
    q: { q: 'Why are there fewer Atlantic hurricanes in El Niño years?', a: ['More vertical wind shear over the Caribbean', 'The Atlantic freezes further south', 'The Coriolis force is weaker', 'The trade winds stop everywhere'], c: 0, why: 'Strong shear tilts the storm and carries its warm core away.' } },
  { t: 'And Europe?', s: 'A weak signal',
    set: { mode: 'wor', p: 1, col: 'tA', places: true, clouds: false, wind: false, at: [8.5, 47.4], view: 'eu' }, labels: ['Zürich'],
    b: `<p>Look at Zürich. In four of the seven El Niño winters it was warmer than normal, in three colder. That is no signal, only chance.</p>
<p>Europe lies far from the Pacific, and the Atlantic westerlies change from week to week. For a winter in Europe another pattern matters far more: the <b>North Atlantic Oscillation</b>.</p>`,
    acts: [['col:tA', 'Temperature'], ['col:rainA', 'Rain'], ['p:1', 'El Niño'], ['p:-1', 'La Niña'], ['view:near', 'Zürich']],
    x: 'El Niño has a strong effect in the tropics and around the Pacific. In Europe its effect is weak and uncertain.',
    q: { q: 'How strongly does El Niño affect winters in Central Europe?', a: ['Weakly, without a reliable signal', 'It always brings very cold winters', 'It always brings very mild winters', 'As strongly as in Ecuador'], c: 0, why: 'The winters of the past El Niño events were partly mild and partly cold.' } },

  { g: 'North Atlantic Oscillation' },
  { t: 'Two pressure centres', s: 'Azores high and Icelandic low',
    set: { mode: 'nao', p: 0, clouds: false, col: 'slp', iso: true, view: 'all' }, labels: ['Azores high', 'Icelandic low'],
    b: `<p>Two centres steer the winter weather of Europe: the <b>Azores high</b> and the <b>Icelandic low</b>. Between them blow the <b>westerlies</b>.</p>
<p>The <b>North Atlantic Oscillation</b> (NAO) describes how large the pressure difference between them is:</p>
<ul><li><b>Large</b> difference: positive NAO.</li><li><b>Small</b> difference: negative NAO.</li></ul>
<p>In the mean winter, Lisbon lies about <b>22 hPa</b> above Reykjavik. Move the slider and watch the isobars.</p>`,
    acts: [['p:-1', 'Negative'], ['p:0', 'Mean winter'], ['p:1', 'Positive']],
    x: 'NAO index: the pressure difference between the Azores high and the Icelandic low, compared with normal. It matters most from November to April.',
    q: { q: 'Which pressure centres define the North Atlantic Oscillation?', a: ['Azores high and Icelandic low', 'Siberian high and Aleutian low', 'Azores high and Siberian high', 'Icelandic low and Aleutian low'], c: 0, why: 'The index measures the pressure difference between the two.' } },
  { t: 'Positive NAO', s: 'Strong westerlies, mild north',
    set: { mode: 'nao', p: 1, clouds: false, col: 'slp', iso: true, track: true, view: 'all' }, labels: ['Azores high', 'Icelandic low', 'Track of the lows'],
    b: `<p>Both centres are strong. Lisbon lies about <b>38 hPa</b> above Reykjavik.</p>
<ul><li>The isobars lie close together, and the westerlies are strong.</li><li>The lows travel to <b>Scandinavia</b>, with gales, rain and mild air from the ocean.</li><li>The <b>Mediterranean</b> lies under high pressure and stays dry.</li><li>Western Greenland gets cold air from the north.</li></ul>
<p>Expect strong crosswinds, fronts and turbulence in north-west Europe.</p>`,
    acts: [['p:1', 'Positive'], ['p:0', 'Mean winter'], ['jets:1', 'Jet stream on'], ['jets:0', 'Jet stream off']],
    x: 'Positive NAO in winter: strong westerlies, mild and wet in northern Europe, dry in the Mediterranean.',
    q: { q: 'Which winter does a strongly positive NAO bring to northern Europe?', a: ['Mild, wet and windy', 'Cold and dry', 'Cold with easterly wind', 'Hot and dry'], c: 0, why: 'Strong westerlies carry mild ocean air and many depressions to the north of Europe.' } },
  { t: 'Negative NAO', s: 'Cold air from the east',
    set: { mode: 'nao', p: -1, clouds: false, col: 'slp', iso: true, track: true, view: 'all' }, labels: ['Azores high', 'Icelandic low', 'Track of the lows'],
    b: `<p>Both centres are weak. The difference between Lisbon and Reykjavik shrinks to a few hectopascals.</p>
<ul><li>The westerlies slacken. Cold air can flow in from the <b>north and east</b>.</li><li>The lows take a southern track to Portugal and the <b>Mediterranean</b>.</li><li>Northern Europe is cold and rather dry, with snow, frost and deicing.</li></ul>
<p>In the winter of <b>2009–10</b> the index was lower than in any other winter since 1980. Great Britain had its coldest winter for about 30 years.</p>`,
    acts: [['p:-1', 'Negative'], ['p:0', 'Mean winter'], ['p:1', 'Positive'], ['base:1', 'Winters since 1980'], ['base:0', 'Back to the values']],
    x: 'Negative NAO in winter: weak westerlies, cold and dry in northern Europe, wet in the Mediterranean.',
    q: { q: 'Where do the Atlantic depressions travel when the NAO is strongly negative?', a: ['Further south, to the Mediterranean', 'Further north, to Svalbard', 'To the Sahara', 'They no longer form'], c: 0, why: 'The westerlies and the jet stream lie further south, and the lows follow them.' } },
  { t: 'What Europe feels', s: 'Temperature and rain',
    set: { mode: 'nao', p: 1, clouds: false, iso: false, wind: false, col: 'tA', places: true, at: [8.5, 47.4], view: 'eu' }, labels: ['Zürich', 'Oslo', 'Lisbon'],
    b: `<p>The labels show the difference from the mean winter month:</p>
<ul><li><b>Temperature:</b> with a positive NAO, Oslo is about 3 °C milder and Zürich about 2 °C. With a negative NAO both are colder.</li><li><b>Rain:</b> Lisbon and Madrid get about half their normal rain with a positive NAO, and well over the normal amount with a negative one. Bergen shows the opposite.</li></ul>
<p>The signal at Zürich is clear: 22 of 23 months with a positive NAO were too mild.</p>`,
    acts: [['set:p=1,col=tA', 'Positive, temp.'], ['set:p=-1,col=tA', 'Negative, temp.'], ['set:p=1,col=rainA', 'Positive, rain'], ['set:p=-1,col=rainA', 'Negative, rain']],
    x: 'The NAO works like a seesaw between north and south: when northern Europe is wet, the Mediterranean is dry, and the other way round.',
    q: { q: 'What happens to winter rain in Portugal and Spain when the NAO is strongly positive?', a: ['It is well below normal', 'It is well above normal', 'It does not change', 'It always falls as snow'], c: 0, why: 'The strong Azores high steers the depressions far to the north.' } },
  { t: 'Flight times over the Atlantic', s: 'Zürich and New York',
    set: { mode: 'fly', p: 1, col: 'none', jets: true, view: 'all' }, labels: ['Eastbound', 'Westbound'],
    b: `<p>Two A350-900 cruise at FL390, each on its fastest track through the mean wind:</p>
<ul><li><b>Positive NAO:</b> <span data-v="pe"></span> to Zürich, <span data-v="pw"></span> to New York.</li><li><b>Negative NAO:</b> <span data-v="ne"></span> to Zürich, <span data-v="nw"></span> to New York.</li></ul>
<p>A strong jet helps the eastbound flight, but it costs the westbound flight even more. The return trip therefore takes longer with a positive NAO.</p>
<p>On a single day the difference can be much larger.</p>`,
    acts: [['p:1', 'Positive'], ['p:-1', 'Negative'], ['view:all', 'Whole route'], ['view:east', 'Follow eastbound'], ['view:west', 'Follow westbound']],
    x: 'A positive NAO shortens eastbound flights over the North Atlantic and lengthens westbound flights.',
    q: { q: 'What does a strongly positive NAO mean for a flight from Zürich to New York in winter?', a: ['More headwind and a longer flight', 'More tailwind and a shorter flight', 'No wind on the whole route', 'Headwind only below FL100'], c: 0, why: 'The westerlies and the jet stream over the North Atlantic are stronger than normal.' } },

  { g: 'Using it' },
  { t: 'A year or a few weeks', s: 'Two different time scales',
    set: { mode: 'nao', p: 1, clouds: false, col: 'slp', iso: true, base: true, view: 'all' }, labels: ['Azores high', 'Icelandic low'],
    b: `<ul><li><b>ENSO</b> comes from the ocean. Water stores heat for months, so it lasts about a year and can be forecast several months ahead.</li><li>The <b>NAO</b> comes from the atmosphere. It can change its sign within one or two weeks and is hard to forecast beyond that.</li></ul>
<p>A winter with a positive mean can still contain cold weeks. The bars show the mean of each winter since 1980: there is no regular cycle.</p>
<p>The two are nearly independent. El Niño does not tell you the NAO.</p>`,
    acts: [['p:1', 'Positive'], ['p:-1', 'Negative'], ['base:0', 'Current values'], ['base:1', 'Winters since 1980']],
    x: 'ENSO: driven by the ocean, lasts 9 to 12 months and more. NAO: driven by the atmosphere, changes within days to weeks.',
    q: { q: 'Why can El Niño be forecast months ahead, but the NAO cannot?', a: ['The ocean stores heat and changes slowly', 'The Pacific has more weather stations', 'The NAO only exists in summer', 'El Niño follows the calendar exactly'], c: 0, why: 'The warm water below the surface is there months in advance. The Atlantic westerlies change with the daily weather.' } },
  { t: 'What a pilot does with it', s: 'Climate is not a forecast',
    set: { mode: 'wor', p: 1, col: 'rainA', places: true, clouds: false, wind: false, at: [-80.5, -2], view: 'amer' }, labels: ['Coast of Ecuador', 'Gulf Coast'],
    b: `<p>ENSO and NAO shift the <b>odds</b> for a season. They help to plan a schedule, fuel statistics or deicing stocks. For your flight only the current <b>TAF, SIGWX and wind charts</b> count.</p>
<ul><li>El Niño, Ecuador and Peru: more Cb, heavy showers, wet runways.</li><li>El Niño, South-East Asia: smoke and haze.</li><li>Positive NAO, North Atlantic: stronger jet, more CAT and crosswind.</li><li>Negative NAO, northern Europe: snow, freezing fog, deicing.</li></ul>
<p>At the end of 2026 a very strong El Niño is under way.</p>`,
    acts: [['p:1', 'El Niño'], ['p:-1', 'La Niña'], ['view:amer', 'Americas'], ['view:asia', 'Asia'], ['tab:practice', 'To the quiz']],
    x: 'Climatology describes the average and the typical range. It never replaces the current weather briefing.',
    q: { q: 'What may a crew use the ENSO state for?', a: ['For a first idea of the season, never instead of the briefing', 'As a replacement for the TAF', 'To calculate the QNH', 'To set the cruise level for today'], c: 0, why: 'It shifts probabilities over months. The weather of the day comes from observations and forecasts.' } },
];

/* ---------- Werte in den Texten ---------- */
let lv = null;
function lesVals() { if (!lv) { const f = (w, p) => hm(NK.flight(w, { src: 'nao', p, s: 'djf' }).h); lv = { pe: f(false, 1), pw: f(true, 1), ne: f(false, -1), nw: f(true, -1) }; } return lv; }
function lesAfter() { const e = $$('#lessons [data-v]'); if (!e.length) return; const v = lesVals(); e.forEach(x => { const t = v[x.dataset.v]; if (t !== undefined && x.textContent !== t) x.textContent = t; }); }

/* ---------- Knöpfe ---------- */
let LES = null;
const FLAG = ['wind', 'walk', 'clouds', 'iso', 'jets', 'track', 'places', 'box', 'base', 'play'];
function openLesson(k) {
  const l = LESSONS.filter(x => !x.g)[k], o = Object.assign({}, DEF, l.set); quizOff(); for (const m in DEF) S[m] = o[m]; S.pT = S.p; setProbe(...(o.at || (isN() ? [8.5, 47.4] : [-173, -2]))); S.t = 0; S.play = !!l.set.play || isF(); acc = 0;
  refresh(); buildViews(); go(o.view); syncUi(); setTimeout(lesAfter, 0);
}
function put(k, v) { if (k === 'at') setProbe(...v.split(/[,/]/).map(Number)); else if (k === 'p') { S.pT = +v; S.play = isF(); if (isF()) S.t = 0; } else if (k === 'm') { S.m = +v; S.play = false; } else S[k] = FLAG.includes(k) ? v === '1' : v; }
const pairs = (k, v) => k === 'set' ? v.split(',').map(p => p.split('=')) : [[k, v]];
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'view') { go(v); refresh(); syncUi(); return; }
  let vw = null; for (const [a, b] of pairs(k, v)) { if (a === 'view') vw = b; else put(a, b); } if (k === 'play' && S.mode === 'ev' && S.m >= 22.9) S.m = 2;
  refresh(); if (vw && vw !== S.view) go(vw); syncUi(); lesAfter();
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'tab') return false;
  return pairs(k, v).every(([a, b]) => a === 'p' ? S.pT === +b && (isF() || !S.play) : a === 'm' ? !S.play && Math.abs(S.m - b) < 0.05 : String(FLAG.includes(a) ? +S[a] : S[a]) === b);
}
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'el-nino', open: openLesson, act, isActive: lesActive, after: lesAfter }); }
