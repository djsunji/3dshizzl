// Lektionen: Watch · Try it · Exam tip · Question. «set» überschreibt BASE und stellt Ort, Tag, Zeit, Karte und Ansicht ein.
// Zahlen aus 05-rechnen.js (geprüft in pruefen.js). utc: Uhr in UTC; ev: Ereignis am Ort (rise, civ, nau, ast · up oder dn · Minuten dazu).
const BASE = { mode: 'time', view: 'pole', place: 'ZRH', day: 79, utc: 12, play: false, map: 'day', ring: true, circ: false, idl: false, az: 'set' };
const D = (d, m) => dayNo(d, m);
const LESSONS = [
  { g: 'The Earth and the Sun' },
  { t: 'One turn is one day', s: '15° in every hour', labels: ['Zürich', 'New York', 'Tokyo'],
    set: { view: 'pole', utc: 8, play: true },
    b: `<p>We look down on the North Pole. The Sun shines from the left. The Earth turns <b>anticlockwise</b>, from west to east, once in 24 hours.</p>
<p>That is 360° in 24 hours, so <b>15° in one hour</b>. The green hand marks the meridian of Zürich. The ring shows the local time by the Sun: noon on the left, midnight on the right.</p>
<ul><li>Follow Zürich from morning into the evening.</li><li>Places further <b>east</b> meet the Sun first. When it is noon in Zürich, Tokyo is already in the dark.</li></ul>`,
    acts: [['utc:5', '05:00 UTC'], ['utc:11.55', 'Noon in Zürich'], ['utc:17.55', 'Evening'], ['run:0', 'Let it turn']],
    x: 'The Earth turns from west to east through 360° in 24 h: 15° per hour, 1° in 4 minutes, 15′ in 1 minute.',
    q: { q: 'Through what angle does the Earth turn in 2 hours and 20 minutes?', a: ['35°', '30°', '32°', '140°'], c: 0, why: '2 h × 15° = 30°. 20 min × 15′ = 300′ = 5°. Together 35°.' } },
  { t: 'Why there are seasons', s: 'The axis is tilted by 23.4°', labels: ['Earth'],
    set: { mode: 'year', view: 'orbit', day: D(1, 2), play: true },
    b: `<p>The Earth goes around the Sun in one year. Its axis is <b>tilted by about 23.4°</b> and always points in the same direction in space.</p>
<p>So in June the North Pole leans towards the Sun: summer in the north. In December it leans away. The distance to the Sun is <b>not</b> the reason.</p>
<ul><li>Look at the white axis at the four positions. It never changes its direction.</li><li>At the equinoxes neither pole leans towards the Sun.</li></ul>`,
    acts: [['day:172', '21 June'], ['day:266', '23 September'], ['day:356', '22 December'], ['view:near', 'Close to the Earth']],
    x: 'The plane of the equator is inclined at about 23.5° to the plane of the orbit (the ecliptic). This angle, not the distance, gives the seasons.',
    q: { q: 'What is the reason for the seasons?', a: ['The tilt of the Earth’s axis', 'The changing distance to the Sun', 'The changing speed on the orbit', 'The rotation of the Earth'], c: 0, why: 'The Earth is closest to the Sun in early January, in the middle of the northern winter. The tilt decides which hemisphere gets more sunlight.' } },
  { t: 'The path of the Sun over the globe', s: 'Between 23.4° N and 23.4° S', labels: ['Sunlight'],
    set: { mode: 'year', view: 'near', day: D(21, 6) },
    b: `<p>The light comes from the left. On <b>21 June</b> the Sun stands straight above 23.4° N, the <b>Tropic of Cancer</b>. On 22 December it stands above 23.4° S, the <b>Tropic of Capricorn</b>.</p>
<p>This latitude is the <b>declination</b> of the Sun. The coloured circle is the path of Zürich in one day: yellow is daylight, blue is night.</p>
<ul><li>Step through the year and compare the yellow part with the blue part.</li><li>The declination changes fastest around the equinoxes, by about 0.4° per day, and slowest around the solstices.</li></ul>`,
    acts: [['day:172', '21 June'], ['day:266', '23 September'], ['day:356', '22 December'], ['day:79', '20 March']],
    x: 'Declination of the Sun: 0° at the equinoxes (about 21 March and 23 September), 23.5° N on about 21 June, 23.5° S on about 22 December.',
    q: { q: 'When does the declination of the Sun change most rapidly?', a: ['At the equinoxes', 'At the solstices', 'At perihelion', 'It changes at a constant rate'], c: 0, why: 'Near the equinoxes the Sun crosses the equator at the steepest angle, about 0.4° per day. At the solstices it stands still in latitude.' } },
  { t: 'Closer and faster in January', s: 'Perihelion and aphelion', labels: ['Earth', 'Closest', 'Farthest'],
    set: { mode: 'year', view: 'orbit', day: D(4, 1) },
    b: `<p>The orbit is an <b>ellipse</b>, almost a circle, with the Sun in one focus. In early January the Earth is <b>closest</b> to the Sun, 147 million km. This is the <b>perihelion</b>. In early July it is <b>farthest</b> away, 152 million km, the <b>aphelion</b>.</p>
<p>Kepler’s second law says: the closer, the faster. The Earth moves at 30.3 km/s in January and 29.3 km/s in July.</p>
<ul><li>The northern summer half from March to September is about 7 days longer than the winter half, because the Earth is slower then.</li></ul>`,
    acts: [['day:4', 'Early January'], ['day:185', 'Early July'], ['run:0', 'Through the year'], ['tab:year', 'Open the Year tab']],
    x: 'Perihelion about 4 January, aphelion about 4 July. Kepler’s second law: the line from Sun to planet sweeps equal areas in equal times.',
    q: { q: 'In which period of the year is the speed of the Earth on its orbit greatest?', a: ['Early January', 'Early July', 'At the equinoxes', 'It is constant'], c: 0, why: 'At perihelion, in early January, the Earth is closest to the Sun and moves fastest (Kepler’s second law).' } },
  { t: 'Sidereal day and solar day', s: '23 h 56 min and 24 h', labels: ['Noon'],
    set: { mode: 'year', view: 'sid', day: D(20, 3), sid: 0, play: true },
    b: `<p>The red pointer starts at noon and points to the Sun. After <b>23 h 56 min</b> the Earth has turned through exactly 360°. The pointer shows the same <b>far star</b> again: one <b>sidereal day</b>.</p>
<p>But the Earth has moved on along its orbit. It must turn about 1° more until the pointer meets the Sun again. That takes 4 more minutes: one <b>solar day</b> of 24 hours.</p>
<ul><li>The step on the orbit is drawn as 24° here. In reality it is about 1° per day.</li></ul>`,
    acts: [['sid:0', 'Start at noon'], ['sid:0.9375', '23 h 56 min'], ['sid:1', '24 h'], ['run:0', 'Play']],
    x: 'A sidereal day is about 4 minutes shorter than a mean solar day. The solar day is longer because the Earth also travels along its orbit.',
    q: { q: 'Why is a solar day longer than a sidereal day?', a: ['The Earth moves along its orbit while it turns', 'The Earth turns more slowly by day', 'The axis is tilted', 'The stars move'], c: 0, why: 'During one turn the Earth moves about 1° around the Sun. It must turn 1° further, 4 minutes, to face the Sun again.' } },
  { t: 'The true Sun is not punctual', s: 'Equation of time', labels: ['Zürich'],
    set: { mode: 'sun', view: 'dome', place: 'LON', day: D(3, 11), utc: 11.75 },
    b: `<p>The real Sun, the <b>apparent Sun</b>, does not keep exact time. The Earth’s speed changes and its axis is tilted. So clocks follow a <b>mean Sun</b> that moves evenly all year.</p>
<p>The difference is the <b>equation of time</b>. In early November the Sun is highest at Greenwich at about <b>11:44</b>, 16 minutes early. In mid-February it is 14 minutes late.</p>
<ul><li>Compare the position of the Sun at 12:00 UTC with the dashed line, the meridian.</li><li>The curve for the whole year is in the Year tab.</li></ul>`,
    acts: [['day:307', '3 November'], ['day:42', '11 February'], ['utc:12', '12:00 UTC'], ['tab:year', 'Curve']],
    x: 'Equation of time = apparent time − mean time. Largest values about +16 min in early November and −14 min in mid-February. It is zero four times a year.',
    q: { q: 'What is the maximum difference between mean noon and real transit of the Sun?', a: ['About 16 minutes', 'About 4 minutes', 'About 30 minutes', 'About 1 hour'], c: 0, why: 'In early November the real Sun crosses the meridian about 16 minutes before mean noon.' } },

  { g: 'Time around the globe' },
  { t: 'Longitude is time', s: 'Local mean time, LMT', labels: ['Zürich', 'London'],
    set: { view: 'pole', utc: 12 },
    b: `<p>The mean Sun defines <b>local mean time</b> (LMT). At 12:00 LMT it stands over your meridian. LMT at Greenwich equals <b>UTC</b> for our purposes.</p>
<p>Zürich airport lies at 8.55° E. 8.55 ÷ 15 = 0.57 h, that is <b>34 minutes</b>. So at 12:00 UTC the green hand already shows <b>12:34</b> LMT.</p>
<ul><li><b>East</b>: LMT is later than UTC, add. <b>West</b>: earlier, subtract.</li><li>Every place on the same meridian has the same LMT, whatever its latitude.</li></ul>`,
    acts: [['place:NYC', 'New York'], ['place:NRT', 'Tokyo'], ['place:ZRH', 'Zürich'], ['tab:time', 'Open the Time tab']],
    x: 'LMT = UTC + longitude east ÷ 15, or UTC − longitude west ÷ 15. Memory aid: longitude east, UTC least; longitude west, UTC best.',
    q: { q: 'It is 15:00 UTC. What is the LMT at 075°W?', a: ['10:00', '20:00', '05:00', '09:00'], c: 0, why: '75 ÷ 15 = 5 h. West is behind: 15:00 − 5:00 = 10:00.' } },
  { t: 'UTC, the time of aviation', s: 'One clock for everybody', labels: ['Zürich', 'New York', 'Delhi', 'Tokyo'],
    set: { view: 'globe', place: 'LON', utc: 14, play: true },
    b: `<p>Flight plans, METARs, NOTAMs and ATC all use <b>UTC</b>, coordinated universal time. It comes from atomic clocks and is the same everywhere.</p>
<p>The Earth does not turn quite evenly. Until now single <b>leap seconds</b> have kept UTC within 0.9 seconds of the Earth’s rotation. In the exam you can treat UTC and GMT as the same.</p>
<ul><li>The labels show local clocks. UTC is in the time bar.</li><li>UTC has no summer time.</li></ul>`,
    acts: [['utc:0', '00:00 UTC'], ['utc:12', '12:00 UTC'], ['place:DEL', 'Go to Delhi'], ['place:LON', 'Go to London']],
    x: 'UTC is based on atomic time (TAI) and corrected with leap seconds. It is the reference for all times in aviation.',
    q: { q: 'A METAR carries the time group 220850Z. What does it mean?', a: ['Day 22, 08:50 UTC', 'Day 22, 08:50 local time', '22:08 UTC, 50 minutes old', 'Day 8, 22:50 UTC'], c: 0, why: 'The first two figures are the day of the month, then follow hours and minutes in UTC. Z stands for UTC.' } },
  { t: 'Zones of 15°', s: 'Zone time at sea', labels: ['Reykjavik', 'Honolulu', 'London'],
    set: { view: 'globe', place: 'REK', map: 'zones', utc: 12 },
    b: `<p>If everybody used LMT, clocks would differ from town to town. So the Earth is divided into <b>24 zones</b>, each <b>15° wide</b>. Every zone uses the LMT of its middle meridian.</p>
<p>The middle meridians are 0°, 15°, 30° and so on. The first zone reaches from <b>7.5° W to 7.5° E</b>. You see the straight zones on the oceans.</p>
<ul><li>Zone number: longitude ÷ 15, to the nearest whole number. East plus, west minus.</li><li>On land the borders follow countries.</li></ul>`,
    acts: [['place:HNL', 'Pacific'], ['place:REK', 'Atlantic'], ['view:pole', 'Above the pole'], ['map:day', 'Without zones']],
    x: 'Each zone is 15° wide and centred on a meridian that can be divided by 15. The zone of the 180° meridian is split in two: UTC+12 and UTC−12.',
    q: { q: 'Which zone time applies on the open sea at 052°30′W?', a: ['UTC−4 or UTC−3, it is the border', 'UTC−5', 'UTC+3', 'UTC+4'], c: 0, why: '52.5 ÷ 15 = 3.5. The borders lie at 7.5° from the middle meridians 45° W (UTC−3) and 60° W (UTC−4), so 52°30′ is exactly the border.' } },
  { t: 'Standard time follows countries', s: 'China one zone, India +5:30', labels: ['Beijing', 'Delhi', 'Kathmandu'],
    set: { view: 'globe', place: 'DEL', map: 'zones', utc: 6 },
    b: `<p>Each country sets its own <b>standard time</b> (ST) by law. China spans 60° of longitude but uses one time, <b>UTC+8</b>. India uses <b>UTC+5:30</b>, Nepal <b>UTC+5:45</b>.</p>
<p>In Kashgar in the west of China, the Sun is highest at about 3 p.m. on the official clock.</p>
<ul><li>Striped areas are zones with half or quarter hours.</li><li>Standard times are listed in the AIP of each state and in the Air Almanac.</li></ul>`,
    acts: [['place:KTM', 'Nepal'], ['place:KHG', 'Kashgar'], ['place:DEL', 'India'], ['place:SYD', 'Australia']],
    x: 'ST is fixed by law and usually differs from UTC by whole or half hours. To convert between two countries always go through UTC.',
    q: { q: 'Standard time in Delhi is UTC+5:30, in Tokyo UTC+9. It is 09:00 ST in Tokyo. What is the time in Delhi?', a: ['05:30', '12:30', '04:30', '06:30'], c: 0, why: '09:00 − 9:00 = 00:00 UTC. 00:00 + 5:30 = 05:30 in Delhi.' } },
  { t: 'Summer time', s: 'Not everywhere, not on the same day', labels: ['Zürich', 'London', 'New York'],
    set: { view: 'globe', place: 'ZRH', map: 'zones', day: D(27, 3), utc: 12 },
    b: `<p>Many countries put the clock <b>one hour forward</b> in summer. Zürich changes from UTC+1 to <b>UTC+2</b> on the last Sunday in March, and back on the last Sunday in October.</p>
<p>The USA changes on other dates: the second Sunday in March and the first Sunday in November. For two weeks in March the time difference to New York is 5 hours, not 6.</p>
<ul><li>In the southern hemisphere summer time runs from about October to April.</li><li>Scheduled times in UTC jump by one hour when the local clock changes.</li></ul>`,
    acts: [['day:79', '20 March'], ['day:88', '29 March'], ['place:NYC', 'New York'], ['place:ZRH', 'Zürich']],
    x: 'Summer time is ST + 1 h. If a question gives ST, do not add summer time unless it is stated.',
    q: { q: 'Swiss summer time is UTC+2. A take-off is planned for 07:30 local time in July. What do you put in the flight plan?', a: ['0530', '0630', '0730', '0930'], c: 0, why: 'Flight plans are in UTC: 07:30 − 2:00 = 05:30.' } },
  { t: 'The date line', s: 'Where the new day begins', labels: ['Honolulu', 'Auckland', 'Apia'],
    set: { view: 'date', place: 'HNL', map: 'dates', idl: true, utc: 9, ring: false },
    b: `<p>Go east and you add hours, go west and you lose them. Where the two meet, near <b>180°</b>, the date must change. This is the <b>date line</b>.</p>
<p>Blue still has <b>Friday</b>, green already has <b>Saturday</b>. The line has corners, so that island states keep one date. Samoa moved to the western side at the end of 2011.</p>
<ul><li>Crossing from <b>west to east</b> (Auckland to Honolulu): <b>one day back</b>.</li><li>Crossing from <b>east to west</b>: <b>one day forward</b>.</li></ul>`,
    acts: [['utc:9', '09:00 UTC'], ['utc:12.1', '12:06 UTC'], ['utc:20', '20:00 UTC'], ['place:APW', 'Samoa']],
    x: 'The date line runs mainly along the 180° meridian. Eastbound: subtract one day. Westbound: add one day.',
    q: { q: 'An aircraft crosses the date line from 179°E to 179°W. What happens to the date?', a: ['One day back', 'One day forward', 'It stays the same', 'It changes only at midnight'], c: 0, why: 'From 179° E to 179° W the flight goes east. Local time jumps from UTC+12 to UTC−12, one day back.' } },
  { t: 'Two dates at once', s: 'How the day spreads around the world', labels: ['Tokyo', 'London', 'New York', 'Honolulu'],
    set: { view: 'pole', map: 'dates', idl: true, utc: 13, play: true },
    b: `<p>A date begins on the date line and spreads to the west with the <b>midnight line</b>. Between the pink line and the midnight line the new date already applies.</p>
<p>So there are nearly always <b>two dates</b> on the Earth. Every date is in use somewhere for about 50 hours, from UTC+14 to UTC−12.</p>
<ul><li>Watch how orange grows from the pink line.</li><li>Between 10:00 and 12:00 UTC there are even three dates, because Kiritimati uses UTC+14.</li></ul>`,
    acts: [['utc:12.1', 'Just after 12:00'], ['utc:18', '18:00 UTC'], ['utc:23.5', '23:30 UTC'], ['view:date', 'At the date line']],
    x: 'Local date changes at two places: at local midnight and at the date line.',
    q: { q: 'It is 21:00 UTC on Friday. What is the date and time in Tokyo (UTC+9)?', a: ['06:00 on Saturday', '06:00 on Friday', '12:00 on Friday', '12:00 on Saturday'], c: 0, why: '21:00 + 9:00 = 30:00, which is 06:00 on the next day, Saturday.' } },

  { g: 'Sunrise and sunset' },
  { t: 'When is sunset?', s: 'The upper edge, not the centre', labels: [],
    set: { mode: 'sun', view: 'horizon', place: 'ZRH', day: D(20, 3), ev: 'rise.dn.-9', play: true, span: 0.25 },
    b: `<p>Sunset is the moment when the <b>upper edge</b> of the Sun disappears below the horizon. The centre of the Sun is then already <b>50′</b> below the true horizon.</p>
<p>16′ of this are the radius of the Sun. The other 34′ are <b>refraction</b>: the air bends the light, so we still see the Sun when it has already gone.</p>
<ul><li>That is why day and night are not equal at the equinox. Zürich has 12 h 08 min of daylight on 20 March.</li><li>Drag to look around the Cessna 172.</li></ul>`,
    acts: [['ev:rise.dn.-9', '9 min before'], ['ev:rise.dn.-1.5', 'Touching the horizon'], ['ev:rise.dn.1', 'Sunset'], ['view:dome', 'From outside']],
    x: 'Sunrise and sunset: upper limb on the horizon, observer at sea level. Refraction makes the day longer.',
    q: { q: 'What effect does refraction in the atmosphere have on the observed times?', a: ['Sunrise is earlier and sunset is later', 'Sunrise and sunset are both later', 'Sunrise is later and sunset is earlier', 'None'], c: 0, why: 'The light is bent around the Earth. The Sun is seen although it is still, or already, below the horizon.' } },
  { t: 'Long days, short days', s: 'Latitude and season', labels: ['Zürich'],
    set: { mode: 'sun', view: 'dome', place: 'ZRH', day: D(21, 6), utc: 11.5, play: true },
    b: `<p>The glass dome is the sky above Zürich. The thick yellow line is the path of the Sun today. In <b>June</b> it rises in the <b>north-east</b> and stays up for almost <b>16 hours</b>. In <b>December</b> the path is short: <b>8½ hours</b>.</p>
<p>At the equator all paths stand upright. Day and night are about equal all year.</p>
<ul><li>Only at the equinoxes does the Sun rise exactly in the east, everywhere on Earth.</li></ul>`,
    acts: [['day:172', '21 June'], ['day:356', '22 December'], ['place:UIO', 'Quito, on the equator'], ['place:ZRH', 'Zürich']],
    x: 'At the equinoxes sunrise and sunset are at about 06:00 and 18:00 LMT everywhere. At the equator this holds all year, within about 20 minutes.',
    q: { q: 'At which latitude does the length of daylight stay almost the same all year?', a: ['0°', '23.5°', '45°', '66.5°'], c: 0, why: 'At the equator the Sun’s path is always cut in half by the horizon, so each day has about 12 hours of light.' } },
  { t: 'Midnight sun and polar night', s: 'Beyond the polar circle', labels: ['Tromsø', 'Sunlight'],
    set: { mode: 'sun', view: 'dome', place: 'TOS', day: D(21, 6), utc: 20, play: true },
    b: `<p>Tromsø lies at 69.7° N, inside the <b>Arctic Circle</b>. In June the path of the Sun does not touch the horizon. The Sun stays up all night: <b>midnight sun</b>.</p>
<p>In December the path stays below the horizon: <b>polar night</b>. But around noon there are still more than 4 hours of civil twilight.</p>
<ul><li>Condition for midnight sun: latitude greater than 90° minus declination, in the same hemisphere.</li><li>In the tables of the almanac such days have a symbol instead of a time.</li></ul>`,
    acts: [['day:172', '21 June'], ['day:355', '21 December'], ['day:79', '20 March'], ['view:horizon', 'Stand there']],
    x: 'The Sun does not set if latitude > 90° − declination (same sign). On 21 June this is everywhere north of 66.5° N, a little further south with refraction.',
    q: { q: 'What is the lowest latitude, without refraction, at which the Sun can be above the horizon for 24 hours?', a: ['66.5°', '23.5°', '62.0°', '72.0°'], c: 0, why: '90° − 23.5° = 66.5°, the polar circle.' } },
  { t: 'Sunset from the almanac', s: 'LMT to UTC to local time', labels: ['Zürich'],
    set: { mode: 'sun', view: 'edge', place: 'ZRH', day: D(20, 3), ev: 'rise.dn.0', map: 'day' },
    b: `<p>The tables give sunrise and sunset by <b>latitude</b> and date, in <b>LMT</b>. The time is good for every longitude, because each place on the same latitude meets the edge of the night at the same LMT.</p>
<p>Zürich on 20 March: the table says <b>18:12</b> LMT. Minus 34 minutes for 8.55° E gives <b>17:38 UTC</b>. Plus one hour gives <b>18:38</b> on the clock.</p>
<ul><li>Take the LMT from the table, between two latitudes if needed.</li><li>Change it to UTC with the longitude.</li><li>Change UTC to the local clock.</li></ul>`,
    acts: [['place:NYC', 'New York'], ['place:SYD', 'Sydney'], ['place:ZRH', 'Zürich'], ['tab:sun', 'Open the Sun tab']],
    x: 'Order of work: table (LMT) → arc to time → UTC → standard time. Tables are for sea level and a clear horizon.',
    q: { q: 'Sunset at 45°N is 18:12 LMT in the table. What is the time of sunset in UTC at 45°N 030°W?', a: ['20:12', '16:12', '18:12', '14:12'], c: 0, why: '30 ÷ 15 = 2 h. West: UTC = LMT + 2 h = 20:12.' } },
  { t: 'Higher up, the day is longer', s: 'Sunset at FL 390', labels: [],
    set: { mode: 'sun', view: 'edge', place: 'ZRH', day: D(20, 3), ev: 'rise.dn.8', map: 'high' },
    b: `<p>In the <b>pink band</b> the Sun has set on the ground. But an aircraft at <b>FL 390</b> above it still sees the Sun, because from there the horizon lies about <b>3.5° lower</b>.</p>
<p>At the equator this makes sunset 14 minutes later and sunrise 14 minutes earlier. In Zürich it is about 21 minutes.</p>
<ul><li>The closer to the poles, the wider the band is in time.</li><li>From below you see the aircraft and its contrail shine when it is already dark on the ground.</li></ul>`,
    acts: [['ev:rise.dn.0', 'Sunset on the ground'], ['ev:rise.dn.21', 'Sunset at FL 390'], ['place:HEL', 'Helsinki'], ['place:ZRH', 'Zürich']],
    x: 'With increasing altitude sunrise is earlier and sunset is later than in the tables, so the daylight period is longer.',
    q: { q: 'How do sunrise and sunset at FL 390 compare with the times on the ground below?', a: ['Sunrise earlier, sunset later', 'Sunrise later, sunset earlier', 'Both earlier', 'Both later'], c: 0, why: 'From high up you see further around the Earth. The Sun appears earlier and disappears later.' } },

  { g: 'Twilight and night' },
  { t: 'Three kinds of twilight', s: '6°, 12° and 18°', labels: ['Civil twilight', 'Nautical twilight', 'Astronomical twilight'],
    set: { mode: 'sun', view: 'edge', place: 'ZRH', day: D(20, 3), utc: 17.9, map: 'twi', play: true },
    b: `<p>After sunset the air above us is still lit. The light fades in steps, measured by the depth of the <b>centre of the Sun</b> below the horizon.</p>
<p><b>Civil twilight</b> ends at <b>6°</b>, <b>nautical twilight</b> at <b>12°</b>, <b>astronomical twilight</b> at <b>18°</b>. Then it is completely dark.</p>
<ul><li>Zürich turns through the three bands in about 1 h 45 min in March.</li><li>In the morning the same bands follow in reverse order.</li></ul>`,
    acts: [['ev:civ.dn.0', 'Civil ends'], ['ev:nau.dn.0', 'Nautical ends'], ['ev:ast.dn.0', 'Astronomical ends'], ['view:dome', 'As a dome']],
    x: 'Civil 6°, nautical 12°, astronomical 18° below the horizon, always the centre of the Sun. The Air Almanac tables give civil twilight.',
    q: { q: 'Evening civil twilight is the period between sunset and the time when', a: ['the centre of the Sun is 6° below the horizon', 'the upper edge of the Sun is 6° below the horizon', 'the centre of the Sun is 12° below the horizon', 'the first stars are visible'], c: 0, why: 'Civil twilight ends in the evening when the centre of the Sun is 6° below the horizon.' } },
  { t: 'See it get dark', s: 'From sunset to night at the airfield', labels: [],
    set: { mode: 'sun', view: 'horizon', place: 'ZRH', day: D(20, 3), ev: 'rise.dn.-5', play: true, span: 1.9 },
    b: `<p>Stand beside the Cessna 172 and watch the west. During <b>civil twilight</b> you still see the ground and the horizon clearly. The runway lights begin to stand out.</p>
<p>During <b>nautical twilight</b> only outlines are left, and the bright stars appear. After that the sky is black.</p>
<ul><li>Jump from step to step and compare the ground.</li><li>In winter with cloud it gets dark much earlier than the definition says.</li></ul>`,
    acts: [['ev:rise.dn.3', 'After sunset'], ['ev:civ.dn.0', 'End of civil twilight'], ['ev:nau.dn.0', 'End of nautical twilight'], ['ev:ast.dn.0', 'Dark']],
    x: 'Twilight exists because the upper atmosphere scatters sunlight down to places that are already in the shadow.',
    q: { q: 'Which twilight ends when the centre of the Sun is 12° below the horizon?', a: ['Nautical', 'Civil', 'Astronomical', 'Polar'], c: 0, why: 'Civil 6°, nautical 12°, astronomical 18°.' } },
  { t: 'When does night begin?', s: 'The definition for pilots', labels: ['End of civil twilight', 'Sunset'],
    set: { mode: 'sun', view: 'dome', place: 'ZRH', day: D(15, 1), ev: 'civ.dn.0' },
    b: `<p>In the European rules of the air (SERA) <b>night</b> is the time between the <b>end of evening civil twilight</b> and the <b>beginning of morning civil twilight</b>. So night begins <b>after</b> sunset, not at sunset.</p>
<p>Zürich on 15 January: sunset 17:02, night from <b>17:36</b>. Your VFR flight needs a night rating from then on.</p>
<ul><li>National rules can be stricter. Many airfields close at a fixed time or at sunset plus some minutes. Check the AIP.</li><li>Plan to land well before the end of twilight.</li></ul>`,
    acts: [['ev:rise.dn.0', 'Sunset'], ['ev:civ.dn.0', 'Night begins'], ['ev:civ.up.0', 'Night ends'], ['view:horizon', 'At the airfield']],
    x: 'Night (SERA, Part-FCL): the hours between the end of evening civil twilight and the beginning of morning civil twilight, 6° below the horizon.',
    q: { q: 'Sunset is at 17:02 and evening civil twilight ends at 17:36. When does night begin under SERA?', a: ['17:36', '17:02', '17:32', '18:02'], c: 0, why: 'Night is the period between the end of evening civil twilight and the beginning of morning civil twilight.' } },
  { t: 'Short twilight in the tropics', s: '21 minutes or 2 hours', labels: ['End of civil twilight', 'Sunset'],
    set: { mode: 'sun', view: 'dome', place: 'SIN', day: D(20, 3), ev: 'civ.dn.0' },
    b: `<p>In Singapore the Sun falls <b>straight down</b>. It needs only <b>21 minutes</b> to sink 6° below the horizon. In Reykjavik it slides down at a flat angle and needs <b>48 minutes</b> on the same day.</p>
<p>In Helsinki on 21 June civil twilight lasts almost <b>2 hours</b>.</p>
<ul><li>Look at the orange part of the path: always 6° deep, but not always equally long.</li><li>In the tropics a delay after sunset quickly becomes a night landing.</li></ul>`,
    acts: [['place:SIN', 'Singapore'], ['place:REK', 'Reykjavik'], ['place:ZRH', 'Zürich'], ['day:172', '21 June']],
    x: 'Civil twilight is shortest at the equator, about 21 to 23 minutes, and gets longer with latitude. At a given latitude it is shortest near the equinoxes.',
    q: { q: 'How does the duration of civil twilight change from the equator towards the poles?', a: ['It increases', 'It decreases', 'It stays the same', 'It is longest at 45°'], c: 0, why: 'The higher the latitude, the flatter the Sun’s path meets the horizon, and the longer it takes to sink 6°.' } },
  { t: 'Nights that never get dark', s: 'Twilight until sunrise', labels: ['Sunset', 'Sunrise', 'End of civil twilight'],
    set: { mode: 'sun', view: 'dome', place: 'REK', day: D(21, 6), utc: 23, play: true },
    b: `<p>In Reykjavik the Sun sets shortly after midnight in June, but it only sinks <b>about 3°</b> below the horizon. Civil twilight goes on until sunrise. Under SERA there is <b>no night</b> at all.</p>
<p>In Zürich there is always a night, but in late June astronomical twilight ends only at <b>half past midnight</b>.</p>
<ul><li>The Sun’s depth at midnight is 90° − latitude − declination, both in the same hemisphere.</li></ul>`,
    acts: [['place:REK', 'Reykjavik'], ['place:HEL', 'Helsinki'], ['place:ZRH', 'Zürich'], ['view:horizon', 'Look north']],
    x: 'Civil twilight lasts all night if latitude + declination is greater than 84° (90° − 6°). In June this is north of about 60.5° N.',
    q: { q: 'The declination of the Sun is 23° N. From which northern latitude does civil twilight last all night?', a: ['61° N', '67° N', '55° N', '72° N'], c: 0, why: '90° − 6° − 23° = 61°. There the Sun is exactly 6° below the horizon at midnight.' } },

  { g: 'Flying with the Sun' },
  { t: 'Sunrise in the west', s: 'Concorde to New York', labels: ['Concorde'],
    set: { mode: 'flight', route: 'CON', view: 'chase', fh: 0.2, play: true },
    b: `<p>20 October, Concorde leaves London at <b>18:30</b>, after sunset. It flies west <b>faster than the Earth turns</b> below it. After half an hour the Sun comes up again, <b>in the west</b>.</p>
<p>At 51° N the ground moves at about 570 kt, Concorde at more than 1,100 kt. It lands in New York at <b>16:55</b> local time, before it took off by the clock.</p>
<ul><li>An airliner at 480 kt can keep up with the Sun only north of about 58°.</li></ul>`,
    acts: [['fh:0.2', 'Climbing'], ['run:0.4', 'Sunrise in the west'], ['view:pole', 'Above the pole'], ['tab:flight', 'Sun and horizon']],
    x: 'Speed of the Earth’s surface: 900 kt × cos(latitude). Flying west lengthens the day, flying east shortens it.',
    q: { q: 'At which latitude does an aircraft with a ground speed of 450 kt due west keep the Sun at a constant bearing?', a: ['60°', '30°', '45°', '0°'], c: 0, why: 'The Earth turns 900 NM per hour at the equator (15° × 60 NM). 900 × cos 60° = 450 kt.' } },
  { t: 'A short night', s: 'Boston to Zürich with an A350-900', labels: ['A350-900'],
    set: { mode: 'flight', route: 'EAST', view: 'pole', fh: 0.5, play: true },
    b: `<p>Eastbound the aircraft flies <b>towards the Sun</b>. The A350-900 leaves Boston at 21:40, long after sunset. Only <b>5 hours</b> later the Sun rises over the Atlantic.</p>
<p>The night in Boston lasts more than 12 hours, on board it is about half of that. The clock in Zürich is 6 hours ahead: arrival at <b>10:55</b>.</p>
<ul><li>Watch the aircraft run into the edge of the day.</li><li>The model Fatigue & Jet Lag shows what this does to the body clock.</li></ul>`,
    acts: [['fh:0.5', 'After departure'], ['fh:3', 'Middle of the night'], ['fh:5.1', 'Sunrise'], ['view:chase', 'Behind the aircraft']],
    x: 'Arrival in local time = departure UTC + flight time + time difference of the destination. Always calculate in UTC.',
    q: { q: 'Departure from Boston (UTC−4) at 21:40, flight time 7 h 15 min. What is the arrival time in Zürich (UTC+2)?', a: ['10:55', '04:55', '08:55', '12:55'], c: 0, why: '21:40 + 4:00 = 01:40 UTC. + 7:15 = 08:55 UTC. + 2:00 = 10:55 local time.' } },
  { t: 'Arrive before you left', s: 'Auckland to Honolulu and back', labels: ['787-9', 'Date line'],
    set: { mode: 'flight', route: 'NZ', view: 'route', fh: 1, play: true },
    b: `<p>A 787-9 leaves Auckland on <b>22 January at 22:00</b>. It crosses the date line eastbound and lands in Honolulu on <b>22 January at 07:30</b>, 14½ hours earlier on the calendar.</p>
<p>On the way back a day is lost: departure on 23 January at 10:00, arrival on <b>24 January</b> at 18:00 after only 9 hours.</p>
<ul><li>Auckland in January is UTC+13, Honolulu UTC−10. The difference is 23 hours.</li></ul>`,
    acts: [['route:NZ', 'To Honolulu'], ['route:BACK', 'Back to Auckland'], ['fh:5', 'After 5 hours'], ['view:chase', 'Behind the aircraft']],
    x: 'Work in UTC and add the date line by itself at the end: UTC + standard time difference gives the right date without any extra rule.',
    q: { q: 'Departure from Auckland (UTC+13) on 22 January at 22:00, flight time 8 h 30 min. When does the flight arrive in Honolulu (UTC−10)?', a: ['22 January, 07:30', '23 January, 07:30', '22 January, 17:30', '23 January, 06:30'], c: 0, why: '22:00 − 13:00 = 09:00 UTC on 22 January. + 8:30 = 17:30 UTC. − 10:00 = 07:30 on 22 January.' } },
];
let LES = null;
const evT = v => { const [k, w, ...m] = v.split('.'), td = today(undefined, S.dayL || day()), x = td[k][w]; return x === null ? null : (td.d - 1) * 24 + x - S.lon / 15 + (+m.join('.') || 0) / 60; };
function setPlace(k) { S.place = k; [S.lat, S.lon] = CITY[k].ll; }
function openLesson(k) {
  const l = LESSONS.filter(x => !x.g)[k], s = Object.assign({}, BASE, l.set); S.quiz = null; S.until = null; for (const n of ['mode', 'map', 'ring', 'circ', 'idl', 'az', 'play']) S[n] = s[n]; setPlace(s.place); S.t = (s.day - 1) * 24 + (s.utc || 0); S.dayL = s.day; if (s.route) S.route = s.route; if (s.fh !== undefined) S.fh = s.fh; S.sid = s.sid || 0;
  if (s.ev) { S.ev = s.ev; S.t = evT(s.ev); if (s.ev.includes('.up')) S.az = 'rise'; } else S.ev = ''; if (s.span) S.until = S.t + s.span; updCur(); go(s.view, true); syncUi();
}
// Knöpfe der Lektionen
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'view') { go(v); syncUi(); return; }
  if (k === 'place') { const h = S.ev; setPlace(v); if (h) S.t = evT(h) || S.t; go2(); }
  else if (k === 'day') { S.dayL = +v; S.play = S.mode === 'year' ? false : S.play; const u = utcH(); S.t = (+v - 1) * 24 + u; if (S.ev) S.t = evT(S.ev) || S.t; }
  else if (k === 'utc') { S.ev = ''; setUtc(+v); S.play = false; }
  else if (k === 'ev') { S.ev = v; S.az = v.includes('.up') ? 'rise' : 'set'; const t = evT(v); if (t !== null) S.t = t; S.play = false; S.until = null; if (S.view === 'horizon' || S.view === 'edge') cut(); }
  else if (k === 'run') { S.play = true; S.ev = ''; if (S.mode === 'flight') { S.fh = +v; cut(); } if (S.view === 'sid' && S.sid >= 1) S.sid = 0; }
  else if (k === 'fh') { S.fh = +v; S.play = false; cut(); }
  else if (k === 'sid') { S.sid = +v; S.play = false; }
  else if (k === 'route') { S.mode = 'flight'; S.route = v; S.fh = 0; S.play = true; updCur(); go(VIEWS.flight.some(x => x[0] === S.view) ? S.view : 'route', true); }
  else S[k] = v;
  syncUi();
}
function isActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'day') return day() === +v || (S.dayL === +v && Math.abs(day() - v) <= 1); if (k === 'utc') return !S.play && Math.abs(utcH() - v) < 0.02; if (k === 'ev') return !S.play && S.ev === v; if (k === 'fh') return !S.play && Math.abs(S.fh - v) < 0.01; if (k === 'sid') return !S.play && Math.abs(S.sid - v) < 0.005; if (k === 'run') return S.play; return String(S[k]) === v;
}
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'zeit', open: openLesson, act, isActive }); }
