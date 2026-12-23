// Lektionen: Watch · Try it · Exam tip · Question. «set» stellt Reiter, Zeit und Ansicht ein (alles andere fällt auf DEF zurück).
// Inhalt nach den EASA-Lernzielen 050 (Gewitter, Böenlinien, Windscherung) und 070 (Gewitter meiden), FAA-H-8083-28, NWS und WMO.
const LESSONS = [
  { g: 'Meet the line' },
  { t: 'What is a squall line?', s: 'Thunderstorms shoulder to shoulder', labels: ['Convective line', 'Stratiform region', 'Shelf cloud'],
    set: { mode: 'line', view: 'front', h: 3 },
    b: `<p>A <b>squall line</b> is a narrow band of active thunderstorms with little or no space between them. It can be hundreds of miles long and live for many hours.</p>
<p>The cells feed on each other's cold air and move together as <b>one system</b>. This one is 200 km long and moves east at 40 kt.</p>
<ul><li>Front: the towers. Behind them: a wide area of rain.</li><li>You cannot see round it from the cockpit, and you cannot climb over it.</li></ul>`,
    acts: [['view:front', 'From ahead'], ['view:rear', 'From behind'], ['view:above', 'From above'], ['view:low', 'At the leading edge']],
    x: 'A squall line is a line of thunderstorms, not a line of strong wind. The squall is what you feel when it passes.',
    q: { q: 'What is a squall line?', a: ['A band of active thunderstorms with little or no space between them', 'A line on the chart that joins equal wind speeds', 'The border between two air masses at rest', 'A row of lenticular clouds'], c: 0, why: 'The storms are organised in a line and move as one system.' } },
  { t: 'Where it forms', s: 'Often ahead of the cold front', labels: ['Convective line'],
    set: { mode: 'line', view: 'front', h: 3, syn: true },
    b: `<p>Look at the small chart. A squall line needs <b>warm, moist, unstable air</b>, a <b>lifting</b> mechanism and <b>wind shear</b>. The <b>warm sector</b> of a low offers all three.</p>
<p>So it often forms on or <b>ahead of a cold front</b>, roughly parallel to it. In the mid-latitudes it is most common in summer, in the afternoon and evening.</p>
<ul><li>A cold front is not required: a trough, a dry line or the outflow of older storms can start one too.</li><li>Lines also occur in the tropics, without any front.</li></ul>`,
    acts: [['syn:1', 'Show the chart'], ['syn:0', 'Hide the chart'], ['view:above', 'From above'], ['view:front', 'From ahead']],
    x: 'Pre-frontal squall line: in the warm sector, ahead of a fast cold front. The weather there can be worse than at the front itself.',
    q: { q: 'Where do mid-latitude squall lines most often form?', a: ['On or ahead of a cold front, in the warm sector', 'Behind a warm front, in stable air', 'In the centre of a high', 'Behind the occlusion, over cold sea'], c: 0, why: 'Warm, moist and unstable air is lifted there.' } },
  { t: 'From cells to a line', s: 'Eight hours of life', labels: ['Convective line', 'Gust front', 'Stratiform region'],
    set: { mode: 'line', view: 'front', h: 0.4 },
    b: `<p>It starts with <b>separate cells</b>. Each one drops cold air. The cold air spreads, the <b>outflows merge</b> and lift warm air along their whole edge.</p>
<p>New cells now grow between the old ones, and the line closes. The rain of old cells drifts backwards and builds the wide rain area.</p>
<ul><li>Press play or drag the slider: the scale shows hours since the first cells.</li><li>A single cell lives about an hour. The line renews itself for many hours.</li></ul>`,
    acts: [['h:0.4', 'Separate cells'], ['h:3', 'Mature line'], ['h:5', 'Bow echo'], ['h:7.8', 'Decaying line']],
    x: 'Single cells die when their own cold outflow cuts off the inflow. In a line the outflow triggers new cells, so the system lives on.',
    q: { q: 'What joins separate cells into one line?', a: ['Their merged cold outflow lifts new air along its edge', 'Their anvils freeze together', 'The jet stream pushes them side by side', 'The warm front overtakes them'], c: 0, why: 'The common cold pool triggers new cells between the old ones.' } },

  { g: 'Cut it open' },
  { t: 'Three zones', s: 'Line, transition, stratiform rain', labels: ['Convective line', 'Transition zone', 'Stratiform region', 'Melting layer'],
    set: { mode: 'line', view: 'wide', h: 3, sec: 2 },
    b: `<p>The cut runs across the line, and the colours show the <b>radar echo</b>. East, the direction of travel, is on the right.</p>
<p>First comes the <b>convective line</b> with intense echo. Then a <b>transition zone</b> with weak echo. Then the <b>stratiform region</b>: steady rain, often 100 km wide.</p>
<ul><li>The strong band at about 11,000 ft is the melting layer, called bright band.</li><li>Heights are stretched in this view. In reality the system is about ten times as wide as it is high.</li></ul>`,
    acts: [['sec:2', 'Radar echo'], ['sec:1', 'Air masses'], ['sec:0', 'Cloud only'], ['view:side', 'Closer to the line'], ['view:wide', 'Whole system']],
    x: 'Order at a fixed point: gust front, convective line, transition zone, stratiform rain. Weak echo behind the line is not the end.',
    q: { q: 'Which zone follows directly behind the convective line?', a: ['The transition zone with weak echo', 'The warm sector', 'The shelf cloud', 'The anvil without rain'], c: 0, why: 'Only then comes the wide stratiform rain.' } },
  { t: 'Warm air goes up and back', s: 'The front-to-rear flow', labels: ['Warm inflow', 'Updraught', 'Anvil'],
    set: { mode: 'line', view: 'side', h: 3, sec: 1, flow: 'in' },
    b: `<p><b>Warm, moist air</b> flows into the line from ahead, at low level. At the <b>gust front</b> it is lifted steeply, condenses and feeds the towers.</p>
<p>Most of it then streams <b>backwards</b> and slowly rises further. It carries the ice crystals that later fall as stratiform rain. A smaller part spreads forward as the <b>anvil</b>.</p>
<ul><li>Orange: warm air. Blue: cold air.</li><li>Under the anvil ahead of the line, the inflow can feel smooth. Turbulence and hail are close.</li></ul>`,
    acts: [['flow:in', 'Warm inflow'], ['flow:all', 'All currents'], ['flow:none', 'No arrows'], ['view:wide', 'Whole system'], ['view:side', 'Closer']],
    x: 'The updraught is at the leading edge, not in the middle of the rain. New cells form ahead, old ones decay behind.',
    q: { q: 'From where does the updraught of a squall line get its air?', a: ['From the warm, moist air ahead of the line', 'From the rain area behind the line', 'From the stratosphere', 'From the cold pool'], c: 0, why: 'The line runs into the warm air and lifts it.' } },
  { t: 'Cold pool and gust front', s: 'A wedge of heavy air', labels: ['Cold pool', 'Gust front', 'Shelf cloud'],
    set: { mode: 'line', view: 'side', h: 3, sec: 1, flow: 'cold' },
    b: `<p>Rain drags air down, and <b>evaporation</b> cools it. This cold, heavy air spreads on the ground as the <b>cold pool</b>, here about 5,000 ft deep at its head.</p>
<p>Its leading edge is the <b>gust front</b>. It runs a few miles <b>ahead of the rain</b> and works like a small cold front.</p>
<ul><li>At the gust front: wind shift, gusts, wind shear and severe turbulence, often in dry air.</li><li>It can run 15 miles or more ahead of the storm.</li></ul>`,
    acts: [['flow:cold', 'Downdraught'], ['flow:all', 'All currents'], ['view:low', 'Look at the edge'], ['view:side', 'Back to the section']],
    x: 'The gust front arrives before the rain. Dry air and a runway in sight do not mean that you are safe from wind shear.',
    q: { q: 'What cools the air of the downdraught?', a: ['Evaporating and melting precipitation', 'Radiation at night', 'Contact with the tropopause', 'The warm inflow'], c: 0, why: 'Evaporation takes heat from the air. It becomes heavier and sinks faster.' } },
  { t: 'Rear inflow jet', s: 'Dry air from behind', labels: ['Rear inflow jet', 'Cold pool'],
    set: { mode: 'line', view: 'wide', h: 5, sec: 1, flow: 'rij' },
    b: `<p>Behind the line, dry air from the middle levels streams <b>into the system from the rear</b>. Rain evaporates into it, so it cools and sinks.</p>
<p>This <b>rear inflow jet</b> slides down under the stratiform cloud and reaches the ground just behind the towers. There it adds its speed to the outflow.</p>
<ul><li>It strengthens the gusts and pushes the line forward.</li><li>Between the jet and the rising warm air above it there is strong shear.</li></ul>`,
    acts: [['flow:rij', 'Rear inflow'], ['flow:all', 'All currents'], ['view:side', 'Closer'], ['view:wide', 'Whole system']],
    x: 'Rear inflow jet: descends from the mid-levels behind the line to the surface at its leading edge. It causes the strongest straight-line winds.',
    q: { q: 'What does the rear inflow jet do?', a: ['It brings dry mid-level air down to the front edge and strengthens the gusts', 'It feeds the updraught with warm air', 'It carries hail into the stratosphere', 'It stops the line from moving'], c: 0, why: 'Evaporation cools the dry air. It sinks and reaches the ground at high speed.' } },
  { t: 'Why it lives so long', s: 'Cold pool against wind shear', labels: ['Updraught', 'Cold pool', 'Warm inflow'],
    set: { mode: 'line', view: 'side', h: 3, sec: 1, flow: 'in' },
    b: `<p>The cold pool tries to tip the updraught <b>backwards</b>. Wind shear in the lowest levels tips it <b>forwards</b>. When both are <b>in balance</b>, the updraught stands upright and is strongest.</p>
<p>Too little shear: the cold air runs away under the storm. Too much shear: the updraught leans forward and rain falls into the inflow.</p>
<ul><li>Switch between the three cases and compare the towers.</li></ul>`,
    acts: [['shear:weak', 'Weak shear'], ['shear:bal', 'In balance'], ['shear:strong', 'Very strong shear']],
    x: 'Moderate to strong low-level shear plus instability plus moisture makes long-lived lines. Without shear, storms are short-lived.',
    q: { q: 'When is the updraught of a squall line strongest?', a: ['When cold pool and low-level shear balance each other', 'When there is no wind shear', 'When the cold pool runs far ahead', 'When the air is stable'], c: 0, why: 'Then the air is lifted straight up at the leading edge.' } },
  { t: 'Flying in the rain behind', s: 'Quiet, but not harmless', labels: ['Stratiform region', 'Melting layer'],
    set: { mode: 'line', view: 'rear', h: 3 },
    b: `<p>From behind you see the <b>stratiform region</b>: a deep layer cloud with steady rain. It looks like nimbostratus and lasts for an hour or more at one place.</p>
<p>Turbulence is weaker here, but there is <b>icing</b> near the freezing level, <b>lightning</b>, and old cells can be <b>embedded</b>.</p>
<ul><li>Aircraft are often struck by lightning close to 0 °C, also in weak echo.</li><li>From this side the cloud hides the towers in front.</li></ul>`,
    acts: [['view:rear', 'From behind'], ['echo:1', 'Radar picture'], ['echo:0', 'Clouds'], ['view:wide', 'In the section']],
    x: 'In the stratiform region expect continuous rain, icing near and above the 0 °C level, lightning and embedded CB.',
    q: { q: 'What do you expect in the stratiform region?', a: ['Steady rain, icing, lightning and possibly embedded cells', 'Clear air and no hazards', 'Only fog', 'The strongest updraughts of the system'], c: 0, why: 'It is calmer than the convective line, but still part of a thunderstorm system.' } },

  { g: 'It passes over you' },
  { t: 'The shelf cloud arrives', s: 'A dark wedge in the west', labels: ['Shelf cloud', 'Gust front'],
    set: { mode: 'passage', view: 'ground', t: -9 },
    b: `<p>You stand at an airfield and look west. The low, layered wedge is the <b>shelf cloud</b>. Warm air is lifted over the gust front and condenses.</p>
<p>It is attached to the storm. A <b>roll cloud</b> is a tube that has <b>separated</b> from it. Both mark the gust front.</p>
<ul><li>Drag to look around: the sky in the east is still blue.</li><li>Below the wedge the air is turbulent, and the wind changes within seconds.</li></ul>`,
    acts: [['min:-14', '14 minutes before'], ['min:-6', '6 minutes before'], ['min:-1', '1 minute before'], ['min:2', 'It is here']],
    x: 'Shelf cloud: wedge, attached to the storm base. Roll cloud: detached tube. Neither is a tornado, both mean gusts and shear.',
    q: { q: 'A low, wedge-shaped cloud on the front side of a storm is attached to its base. What is it?', a: ['A shelf cloud above the gust front', 'A lenticular cloud', 'A funnel cloud', 'Mamma'], c: 0, why: 'A detached tube would be a roll cloud.' } },
  { t: 'The squall', s: 'Wind shift and gusts in one minute', labels: ['Wind'],
    set: { mode: 'passage', view: 'field', t: -1.5 },
    b: `<p>Watch the <b>windsock</b>. The light wind from the south turns to the west and jumps to <b>42 kt, gusting 60</b>.</p>
<p>A METAR reports a <b>squall (SQ)</b> when the wind suddenly rises by at least <b>16 kt</b> to <b>22 kt or more</b> and this lasts at least <b>one minute</b>. A gust lasts only seconds.</p>
<ul><li>The rain is still minutes away.</li><li>Light aircraft must be tied down or in the hangar long before this.</li></ul>`,
    acts: [['min:-1.5', 'Just before'], ['min:0', 'Gust front'], ['min:3', 'Three minutes later'], ['view:ground', 'Look west'], ['view:field', 'Windsock']],
    x: 'SQ: increase of at least 16 kt, to 22 kt or more, for at least 1 minute.',
    q: { q: 'The wind rises from 9 kt to 30 kt and stays there for three minutes. How is it reported?', a: ['As a squall, SQ', 'As a gust only, G30', 'As wind shear, WS', 'Not at all'], c: 0, why: '+21 kt, more than 22 kt and longer than one minute: all three conditions are met.' } },
  { t: 'Pressure up, temperature down', s: 'Read the traces', labels: ['Gust front', 'You are here'],
    set: { mode: 'passage', view: 'side', t: 4 },
    b: `<p>Cold air is heavy. When it arrives, the <b>QNH jumps</b> by about 5 hPa. This small high is the <b>mesohigh</b>. The <b>temperature drops</b> by about 11 °C.</p>
<p>All three traces change at the same time: <b>pressure</b>, <b>wind</b> and <b>temperature</b>. The vertical line shows the present.</p>
<ul><li>An altimeter set to the old QNH now reads about 150 ft too low.</li><li>So ask for the new QNH.</li></ul>`,
    acts: [['min:-10', 'Before'], ['min:4', 'Gust front'], ['min:14', 'Highest QNH'], ['view:side', 'From the side'], ['view:ground', 'From the ground']],
    x: 'Passage of the gust front: pressure rises, temperature falls, wind shifts and increases. All within minutes.',
    q: { q: 'What happens at a station when the gust front passes?', a: ['Pressure rises, temperature falls, the wind shifts and increases', 'Pressure falls, temperature rises, the wind dies', 'Only the visibility changes', 'Pressure and temperature both rise'], c: 0, why: 'Dense cold air replaces the warm air.' } },
  { t: 'Rain, hail and then more rain', s: 'Inside the line', labels: [],
    set: { mode: 'passage', view: 'ground', t: 5 },
    b: `<p>A few minutes after the gusts comes the core: <b>heavy rain, hail and lightning</b>. Visibility falls to about 1,000 m, and the runway is flooded.</p>
<p>After ten minutes it eases. This is only the <b>transition zone</b>. The stratiform rain then goes on for almost an hour.</p>
<ul><li>Contaminated runway, crosswind and shear come together.</li><li>Lightning can still strike in the lighter rain.</li></ul>`,
    acts: [['min:5', 'Heavy rain'], ['min:18', 'Transition zone'], ['min:45', 'Stratiform rain'], ['view:map', 'Radar picture']],
    x: 'The first pause in the rain is the transition zone, not the end of the system.',
    q: { q: 'Ten minutes after the heavy rain it almost stops. What do you expect in a line with trailing rain?', a: ['More steady rain for some time', 'Clear sky at once', 'A second gust front with 60 kt', 'Warm air from the south'], c: 0, why: 'The weak zone lies between the convective line and the stratiform region.' } },
  { t: 'Wake low', s: 'The last surprise', labels: ['You are here'],
    set: { mode: 'passage', view: 'side', t: 82 },
    b: `<p>At the rear edge of the rain, sinking air warms up. The pressure drops to its <b>lowest value</b>: the <b>wake low</b>. Here the QNH falls to 1006 hPa.</p>
<p>The wind can <b>turn round completely</b> and become gusty again, although the radar shows almost nothing.</p>
<ul><li>Expect tailwind and low-level wind shear on the approach.</li></ul>`,
    acts: [['min:60', 'Still in the rain'], ['min:82', 'Wake low'], ['min:105', 'After the system'], ['view:field', 'Windsock']],
    x: 'Mesohigh under the heavy rain, wake low at the rear edge of the stratiform rain. Both mean a rapid change of QNH and wind.',
    q: { q: 'Where is the wake low?', a: ['At the rear edge of the stratiform rain', 'Ahead of the gust front', 'In the core of the convective line', 'Above the anvil'], c: 0, why: 'Sinking, warming air makes the pressure fall there.' } },
  { t: 'The METAR story', s: 'Eleven reports, one line', labels: [],
    set: { mode: 'passage', view: 'ground', t: -23 },
    b: `<p>The airfield reports the whole passage. Look for four signs: <b>VCTS</b> or <b>TS</b>, then the <b>wind shift</b>, then <b>SQ</b> and <b>+TSRAGR</b>, then the QNH.</p>
<p>Between the routine reports a <b>SPECI</b> is issued when the weather changes quickly.</p>
<ul><li>Open the Passage tab: tap a report and the sky jumps to that moment.</li></ul>`,
    acts: [['min:-23', 'VCTS'], ['min:1', 'TS SQ'], ['min:5', '+TSRAGR SQ'], ['min:67', 'RA'], ['tab:passage', 'Open all reports']],
    x: 'VCTS = thunderstorm in the vicinity. GR = hail. SQ = squall. CB is always added to the cloud group.',
    q: { q: 'What does «28042G60KT TS SQ» tell you?', a: ['A squall from the west at 42 kt with gusts to 60 kt, and a thunderstorm', 'Snow showers with 28 kt', 'Wind from 042° with 28 kt', 'Sand and 60 % humidity'], c: 0, why: 'Direction 280°, mean 42 kt, gusts 60 kt. SQ is a squall.' } },

  { g: 'Dangerous shapes' },
  { t: 'Bow echo', s: 'The line bends forward', labels: ['Bow apex'],
    set: { mode: 'line', view: 'above', h: 5, echo: true },
    b: `<p>Where the rear inflow jet is strongest, it pushes a part of the line forward. On radar it looks like an archer's bow: a <b>bow echo</b>.</p>
<p>The <b>strongest straight-line winds</b> blow at the <b>apex</b>. Short-lived tornadoes can form there and just north of it.</p>
<ul><li>A long-lived system with widespread wind damage is called a <b>derecho</b>.</li></ul>`,
    acts: [['h:3', 'Straight line'], ['h:5', 'Bow echo'], ['echo:0', 'Clouds'], ['echo:1', 'Radar picture'], ['view:front', 'From ahead']],
    x: 'Bow echo on radar = damaging straight-line winds, most severe at the apex.',
    q: { q: 'Where are the strongest surface winds of a bow echo?', a: ['At the apex of the bow', 'At the far ends of the line', 'In the anvil', 'Ahead of the warm front'], c: 0, why: 'There the rear inflow jet reaches the ground.' } },
  { t: 'The line dies', s: 'When the cold air runs away', labels: ['Gust front', 'Roll cloud'],
    set: { mode: 'line', view: 'side', h: 7.8, sec: 1, flow: 'cold' },
    b: `<p>In the end the cold pool wins. The <b>gust front runs far ahead</b> of the towers, so the warm air rises too early. The towers sink and lose their fuel.</p>
<p>The shelf cloud can now separate and become a <b>roll cloud</b>. The stratiform rain goes on for hours.</p>
<ul><li>Still dangerous: the gust front can trigger <b>new cells</b> far away from the old line.</li></ul>`,
    acts: [['h:5', 'Two hours earlier'], ['h:7.8', 'Decaying line'], ['view:low', 'Look at the roll cloud'], ['view:side', 'Section'], ['view:front', 'From ahead']],
    x: 'Gust front far ahead of the rain = weakening line. But new storms can form along it.',
    q: { q: 'On radar a thin line, the gust front, moves away from the storms. What does it mean for the line?', a: ['It is weakening', 'It becomes stronger', 'It stands still', 'It turns into a warm front'], c: 0, why: 'The cold air cuts the storms off from their warm inflow.' } },

  { g: 'Get past it' },
  { t: 'What your radar hides', s: 'Attenuation', labels: [],
    set: { mode: 'avoid', view: 'chase', rt: 'direct', p: 18, att: true, pause: true },
    b: `<p>Weather radar sees <b>rain drops</b>. Heavy rain in front absorbs the beam, so less energy reaches what is <b>behind</b> it. This is <b>attenuation</b>.</p>
<p>Look at the radar picture: the line seems <b>thin</b>, with nothing behind it. Switch the attenuation off and the wide rain area appears.</p>
<ul><li>A black area behind strong echo is not clear sky.</li><li>Dry hail and ice crystals also give weak echo.</li></ul>`,
    acts: [['att:1', 'As the radar shows it'], ['att:0', 'Without attenuation'], ['view:map', 'From above'], ['view:chase', 'Behind the aircraft']],
    x: 'Never fly into a radar shadow. Behind heavy rain the radar may show nothing although a storm is there.',
    q: { q: 'Behind a red and magenta echo your radar shows black. What does it mean?', a: ['The signal may be absorbed, something can be hidden there', 'The sky behind it is clear', 'The radar is switched off', 'There is only light rain'], c: 0, why: 'Attenuation hides cells behind heavy rain.' } },
  { t: 'Is the gap wide enough?', s: '20 miles from each side', labels: ['Gap', 'A321neo'],
    set: { mode: 'avoid', view: 'map', rt: 'gap', p: 12 },
    b: `<p>There is a hole in the line, about 10 NM wide. It looks inviting. Crews call it a <b>sucker gap</b>.</p>
<p>Stay at least <b>20 NM</b> away from every severe storm. So between two of them you need at least <b>40 NM</b>.</p>
<ul><li>Gaps close when a new cell grows.</li><li>Turbulence and hail can fill the clear air between the towers.</li></ul>`,
    acts: [['rt:gap', 'Through the gap'], ['rt:end', 'Round the end'], ['view:map', 'Radar map'], ['view:cockpit', 'Pilot’s view'], ['view:chase', 'Behind the aircraft']],
    x: '20 NM from a severe thunderstorm, 40 NM between two of them.',
    q: { q: 'What is the least distance between two severe storms if you want to pass between them?', a: ['40 NM', '10 NM', '20 NM', '5 NM'], c: 0, why: '20 NM to each side.' } },
  { t: 'Over the top?', s: 'It grows faster than you climb', labels: ['A321neo'],
    set: { mode: 'avoid', view: 'chase', rt: 'over', p: 36 },
    b: `<p>The tops are near FL 390, the ceiling of this A321neo. An <b>overshooting top</b> can rise at several thousand feet per minute, much faster than an airliner climbs.</p>
<p>The air above a storm is not calm either. A common rule: clear the top by at least <b>1,000 ft for each 10 kt</b> of wind at cloud top.</p>
<ul><li>With 60 kt at the top you need 6,000 ft.</li><li>High up, the margin between low-speed and high-speed buffet is small.</li></ul>`,
    acts: [['rt:over', 'Climb to FL 390'], ['view:cockpit', 'Pilot’s view'], ['view:wide', 'From the side'], ['view:chase', 'Behind the aircraft']],
    x: '1,000 ft for each 10 kt of wind at cloud top. Tops of 35,000 ft or more mean an extremely hazardous storm.',
    q: { q: 'Tops at FL 340, wind there 50 kt. Which level clears them by this rule?', a: ['FL 390 or higher', 'FL 350', 'FL 360', 'FL 345'], c: 0, why: '50 kt ÷ 10 × 1,000 ft = 5,000 ft above FL 340.' } },
  { t: 'Below the cloud?', s: 'The worst place', labels: ['A321neo'],
    set: { mode: 'avoid', view: 'chase', rt: 'under', p: 40 },
    b: `<p>Below the base you see the ground, at first. Then you meet everything at once: the <b>gust front</b>, <b>downbursts</b>, <b>hail</b> and rain that takes away the view.</p>
<p>You are close to the ground, so there is <b>no height to recover</b>. Never fly under a thunderstorm, even if you can see the other side.</p>
<ul><li>The same applies to an approach or take-off when a line is close.</li></ul>`,
    acts: [['rt:under', 'Descend'], ['view:cockpit', 'Pilot’s view'], ['view:chase', 'Behind the aircraft'], ['rt:wait', 'Better: wait']],
    x: 'Do not fly under a thunderstorm, even if you can see through to the other side. Turbulence and shear can be disastrous.',
    q: { q: 'You can see the far side under the base of a squall line. What do you do?', a: ['Stay out and go round or wait', 'Fly through quickly', 'Fly through close to the ground', 'Fly through at Vne'], c: 0, why: 'Downdraughts and shear below the base can exceed the climb performance of any aircraft.' } },
  { t: 'Round the end', s: 'Decide early', labels: ['A321neo'],
    set: { mode: 'avoid', view: 'map', rt: 'end', p: 10 },
    b: `<p>The safe way is <b>round the end</b>, more than 20 NM from the last strong echo. Here it costs about 55 NM.</p>
<p>Turn <b>early</b>: a small change of heading 100 NM before the line is enough. Close to the line you need a large turn, and new cells can grow at the end.</p>
<ul><li>Compare it with cutting the corner.</li><li>No fuel for this? Hold well ahead of the line, or divert.</li></ul>`,
    acts: [['rt:end', 'Round the end'], ['rt:corner', 'Cut the corner'], ['rt:wait', 'Hold and divert'], ['view:map', 'Radar map'], ['view:chase', 'Behind the aircraft']],
    x: 'Plan the deviation early, coordinate it with ATC and stay at least 20 NM away. If more than half of an area is covered, avoid the whole area.',
    q: { q: 'Which is the best way past a squall line?', a: ['Round the end with at least 20 NM distance, decided early', 'Through the lightest-looking part', 'Close behind the anvil', 'Below the base'], c: 0, why: 'Distance and an early decision keep you out of hail, turbulence and shear.' } },
  { t: 'On the ground: wait', s: 'The line passes, you do not', labels: ['Gust front', 'You are here'],
    set: { mode: 'passage', view: 'map', t: -14 },
    b: `<p>The rain is still several miles west. Can you take off quickly? <b>No.</b> The gust front arrives first, and the climb would lead you into the line.</p>
<p>The convective part passes in about 20 minutes. <b>Waiting</b> costs little.</p>
<ul><li>Do not land or take off when a thunderstorm approaches the airfield.</li><li>Refuelling stops when lightning is close.</li></ul>`,
    acts: [['min:-14', '14 minutes before'], ['min:0', 'Gust front'], ['min:20', '20 minutes after'], ['view:map', 'Radar picture'], ['view:ground', 'From the ground']],
    x: 'A sudden gust front can cause loss of control at low level. Do not take off or land in the face of an approaching thunderstorm.',
    q: { q: 'A squall line is 8 NM west of the field and moves towards you. You are ready for departure. What do you do?', a: ['Wait until the line has passed', 'Take off at once and turn east', 'Take off and climb through it', 'Take off with full flaps'], c: 0, why: 'At 40 kt it arrives in 12 minutes, the gust front even earlier.' } },
  { t: 'SIGMET: SQL TS', s: 'The warning word by word', labels: ['Convective line'],
    set: { mode: 'line', view: 'above', h: 3 },
    b: `<p>A squall line is always worth a <b>SIGMET</b>. The code is <b>SQL TS</b>, with hail <b>SQL TSGR</b>.</p>
<p><code>LSAS SWITZERLAND FIR SQL TSGR OBS AT 1025Z WI 20KM OF LINE … TOP FL420 MOV E 40KT INTSF</code></p>
<ul><li>MOV and speed: where will the line be when you arrive?</li><li>INTSF: it becomes stronger.</li><li>The Avoid tab explains each group.</li></ul>`,
    acts: [['view:above', 'From above'], ['echo:1', 'Radar picture'], ['echo:0', 'Clouds'], ['tab:avoid', 'Open the SIGMET']],
    x: 'SQL = squall line, EMBD = embedded, OBSC = obscured, FRQ = frequent. A SIGMET for thunderstorms is valid for up to 4 hours.',
    q: { q: 'Which SIGMET code stands for a squall line with hail?', a: ['SQL TSGR', 'FRQ TS', 'EMBD TS', 'SEV ICE'], c: 0, why: 'SQL is the line, GR is hail.' } },
  { t: 'Your turn', s: 'Read, look, decide', labels: [],
    set: { mode: 'line', view: 'low', h: 3 },
    b: `<p>You know the line from ahead, inside, from below and on radar. Remember three questions:</p>
<ul><li><b>Where</b> is the gust front? It is ahead of the rain.</li><li><b>Where will it be</b> when you arrive?</li><li><b>Which way</b> keeps 20 NM distance?</li></ul>
<ul><li>The Practice tab always finds a new question for you.</li></ul>`,
    acts: [['tab:practice', 'Start practising'], ['view:front', 'From ahead'], ['view:low', 'At the leading edge'], ['view:rear', 'From behind']],
    x: 'Gust front first, then heavy rain, then the pause, then steady rain, then the wake low. This order answers most questions.',
    q: { q: 'In which order does a squall line with trailing rain pass over you?', a: ['Gust front, heavy rain, transition zone, stratiform rain', 'Stratiform rain, heavy rain, gust front', 'Heavy rain, wake low, gust front', 'Wake low, gust front, clear sky, heavy rain'], c: 0, why: 'The line moves with its towers in front.' } },
];
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'squall-line', open: openLesson, act, isActive }); }
const START = { t: -14, p: 0 };
function openLesson(k) { const s = LESSONS.filter(l => l.t)[k].set; Object.assign(S, DEF); for (const n in DEF) if (s[n] !== undefined) S[n] = s[n]; if (s.t !== undefined) S.t = s.t; S.p = s.p || 0; S.play = s.mode !== 'line' && !s.pause; setMode(s.mode, s.view); }
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { if (!viewsOf().some(x => x[0] === v)) return; if (S.mode === 'line' && v !== 'above') S.echo = false; go(v); }
  else if (k === 'h') { S.h = +v; S.play = false; go(S.view); } else if (k === 'min') { S.t = +v; S.play = true; go(S.view); }
  else if (k === 'rt') { S.rt = v; S.p = 14; S.play = true; if (S.mode !== 'avoid') setMode('avoid', 'map'); else go(S.view); }
  else if (k === 'sec') { S.sec = +v; if (!isCut()) go('side'); } else if (k === 'flow') { S.flow = v === 'none' ? '' : v; if (S.flow && !isCut()) go('side'); } else if (k === 'shear') { S.shear = v; if (!isCut()) go('side'); }
  else if (k === 'echo') { S.echo = v === '1'; if (S.echo) go('above'); } else if (k === 'att' || k === 'syn') S[k] = v === '1'; syncUi();
}
function isActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'view') return S.view === v; if (k === 'h') return S.mode === 'line' && Math.abs(S.h - v) < 0.06; if (k === 'min') return S.mode === 'passage' && Math.abs(S.t - v) < 0.6; if (k === 'rt') return S.mode === 'avoid' && S.rt === v;
  if (k === 'sec') return S.sec === +v; if (k === 'flow') return S.flow === (v === 'none' ? '' : v); if (k === 'shear') return S.shear === v; if (k === 'echo' || k === 'att' || k === 'syn') return S[k] === (v === '1'); return false;
}
