// Lektionen. set stellt Bühne und Zustand ein, acts sind die Knöpfe. Der Prüfungshinweis sagt immer, ob der Stoff heute noch geprüft wird.
const ADC = [24, -86];
const NO = '<span class="ex no">History, not in today’s exam</span>', YES = '<span class="ex yes">Still in the 061 exam</span>', JUL = 24 * 181;
const LESSONS = [
  { g: 'Before GPS' },
  { t: 'Alone over the ocean', s: 'Dead reckoning drifts away', labels: ['True position', 'Navigator', 'Honolulu'], set: { mode: 'flight', view: 'route', fixes: false, fh: 0, play: true },
    b: '<p>California to Honolulu, 2110 NM of water. No VOR reaches this far, and there is no GPS yet. The navigator only knows heading, airspeed, time and the wind forecast.</p><p>The forecast is wrong by 15 kt. The <b>orange</b> position on the chart slowly moves away from the <b>true position</b> of the C-130.</p><ul><li>Watch the orange circle: the longer without a fix, the larger the area where the aircraft could be.</li><li>Then fly the same night with the stars.</li></ul>',
    acts: [['fh:2', 'After 2 hours'], ['fh:5', 'After 5 hours'], ['fh:7.8', 'At the end'], ['fixes:true', 'With star fixes']],
    x: YES + 'Dead reckoning itself: heading, TAS, wind and time give the position. A wind error of 15 kt moves you 15 NM for every hour.',
    q: { q: 'The real wind differs from the forecast by 15 kt. How far off can a dead reckoning position be after 4 hours?', a: ['60 NM', '15 NM', '4 NM', '240 NM'], c: 0, why: '15 NM in every hour × 4 hours = 60 NM.' } },
  { t: 'The navigator and the hole in the roof', s: 'Flight deck of a C-130H', labels: ['Navigator', 'Periscopic', 'Hole'], set: { mode: 'sext', view: 'deck', sel: 'Capella' },
    b: '<p>On long ocean flights a <b>navigator</b> was part of the crew. Here the navigator stands under a small hole in the roof and looks at a star through a <b>periscopic sextant</b>.</p><p>Older aircraft had a glass dome for this. The periscope needs only a short tube through a valve: no drag, and no dome that can burst under cabin pressure.</p><ul><li>Look at the tube from close up and from outside.</li><li>The chart table, the radar and a very exact watch are on the right.</li></ul>',
    acts: [['view:deck', 'Flight deck'], ['view:sextant', 'Sextant'], ['view:roof', 'From outside']],
    x: NO + 'Nobody asks you to use a sextant. Airlines gave up the navigator when inertial navigation and other systems could hold the position alone.',
    q: { q: 'Why did the periscopic sextant replace the glass dome?', a: ['It needs only a small hole and causes no drag', 'It shows more of the sky', 'It works through clouds', 'It needs no watch'], c: 0, why: 'A dome sticks out into the airflow and can burst. The periscope is a thin tube through a valve, but it shows only a small piece of sky.' } },
  { t: 'What the exam still asks', s: 'Old skill, living ideas', labels: ['Declination', 'Capella', 'Greenwich', 'Ground position', 'You'], set: { mode: 'sky', view: 'globe', show: 'addr', sel: 'Capella', cam: ADC },
    b: '<p>Star navigation is <b>not a topic of 061 today</b>. The subject now covers basics of navigation, VFR navigation, great circles and rhumb lines, charts, and time.</p><p>Many ideas from the star days are still in there. This model marks them: look for the green note <b>Still in the 061 exam</b> on the page “Exam tip”. A grey note means history.</p><ul><li>Still there: celestial equator and declination, 15° per hour, great circles, position lines, dead reckoning.</li><li>Gone: sextant, star tables, plotting a star fix, sidereal hour angle.</li></ul>',
    acts: [['show:addr', 'Star address'], ['show:circ1', 'Position circle'], ['show:turn', 'Turning Earth']],
    x: YES + 'Celestial equator, declination, apparent and mean Sun belong to the topic “Time”. ' + NO + 'Sextants, star tables and star fixes.',
    q: { q: 'Which of these is still part of 061?', a: ['Declination of the Sun', 'Reading a bubble sextant', 'Star tables', 'Plotting a cocked hat from three stars'], c: 0, why: 'Declination is needed for sunrise, sunset and the seasons. The other three left with the navigator.' } },
  { g: 'The sky as a map' },
  { t: 'Every star stands above one place', s: 'The ground position', labels: ['Sirius', 'Ground position', 'Capella', 'Regulus'], set: { mode: 'sky', view: 'globe', show: 'gp', sel: 'Sirius' },
    b: '<p>At any moment each star stands exactly overhead at <b>one</b> place on the Earth. This place is the <b>ground position</b> of the star. Every yellow dot is the ground position of one of the 57 navigation stars.</p><p>Know the time, look into the almanac, and you know where every dot is. The stars become 57 lighthouses with known positions.</p><ul><li>Choose a star and see its ground position.</li><li>Then let the time run.</li></ul>',
    acts: [['sel:Sirius', 'Sirius'], ['sel:Capella', 'Capella'], ['sel:Regulus', 'Regulus'], ['run:3', 'Let 3 hours pass']],
    x: NO + 'But keep the picture: a point on the Earth plus a distance gives a position circle. DME and GPS work the same way.',
    q: { q: 'What is the ground position of a star?', a: ['The place where it stands overhead at this moment', 'The place where it rises', 'The place of the observer', 'The North Pole'], c: 0, why: 'From this place the star is in the zenith, 90° above the horizon.' } },
  { t: 'The address of a star', s: 'Declination, GHA and SHA', labels: ['GHA', 'SHA', 'Declination', 'Capella', 'Sirius', 'Greenwich'], set: { mode: 'sky', view: 'globe', show: 'addr', sel: 'Capella', cam: ADC },
    b: '<p><b>Declination</b> is the latitude of the ground position. It counts from the celestial equator to north or south.</p><p><b>GHA</b>, the Greenwich hour angle, is the longitude: counted from Greenwich to the west, 0° to 360°. It has two parts. <b>GHA Aries</b> says how far the whole sky has turned. <b>SHA</b> is the fixed place of the star behind Aries.</p><ul><li>GHA star = GHA Aries + SHA. Over 360°? Take away 360°.</li><li>Let time run: only GHA Aries changes. SHA and declination stay.</li></ul>',
    acts: [['sel:Capella', 'Capella'], ['sel:Sirius', 'Sirius'], ['run:1', 'Let 1 hour pass']],
    x: YES + 'Declination and the celestial equator, for the Sun. ' + NO + 'GHA, SHA and the point of Aries as a calculation.',
    q: { q: 'GHA Aries is 200°, the SHA of a star is 281°. What is its GHA?', a: ['121°', '481°', '81°', '239°'], c: 0, why: '200° + 281° = 481°. Minus 360° leaves 121°, which is longitude 121° W.' } },
  { t: 'The sky turns 15° every hour', s: 'Time and longitude are one', labels: ['Sirius', 'Ground position'], set: { mode: 'sky', view: 'globe', show: 'turn', sel: 'Sirius', play: true, trail: 1, run: 6 },
    b: '<p>The Earth turns to the east, so every ground position runs to the <b>west</b>: 15° of longitude per hour, 1° in 4 minutes.</p><p>Near the equator this is <b>900 kt</b>. Four seconds move the point by 1 minute of longitude. That is why the navigator needed a watch that was right to the second.</p><ul><li>A star turns a little faster than the Sun: 15.04° per hour. After one day it is 4 minutes early.</li><li>Look at the same turning from the ground.</li></ul>',
    acts: [['run:6', 'Run 6 hours'], ['view:globe', 'From space'], ['trails:N', 'From the ground, north'], ['trails:S', 'From the ground, south']],
    x: YES + '360° in 24 hours, 15° per hour, 1° in 4 minutes, 15′ in 1 minute. You need it for LMT, UTC and sunrise questions.',
    q: { q: 'How far does the ground position of the Sun move in 20 minutes?', a: ['5° of longitude', '15° of longitude', '20° of longitude', '1° of longitude'], c: 0, why: '1° in 4 minutes, so 20 ÷ 4 = 5°.' } },
  { t: 'Polaris gives your latitude', s: 'The simplest star of all', labels: ['Latitude', 'Altitude', 'Towards Polaris', 'Polaris', 'Horizon'], set: { mode: 'sky', view: 'globe', show: 'pole', sel: 'Polaris', cam: 'side', pole: true },
    b: '<p>Polaris stands almost exactly above the North Pole. So far away, its light arrives parallel to the axis of the Earth.</p><p>The two green angles are equal: the <b>altitude of the pole is your latitude</b>. At the pole it is overhead, at the equator it lies on the horizon.</p><ul><li>Change your place and compare the two angles.</li><li>Polaris itself is a little less than 1° away from the pole. A small table corrects this.</li></ul>',
    acts: [['place:pole', 'North Pole'], ['place:zrh', 'Zürich'], ['place:sea', 'Pacific 31° N'], ['place:eq', 'Equator']],
    x: NO + 'A nice check of the definition of latitude, which is still examined: the angle between the vertical and the plane of the equator.',
    q: { q: 'Polaris stands 47° above the horizon. Where are you?', a: ['Near 47° N', 'Near 43° N', 'Near 47° S', 'On longitude 47°'], c: 0, why: 'Altitude of the pole = latitude. From the southern hemisphere Polaris is not visible.' } },
  { t: 'Find the stars', s: 'Patterns lead the way', labels: ['Merak', 'Dubhe', 'Polaris', 'Alkaid', 'Betelgeuse', 'Rigel', 'Arcturus', 'Spica', 'Sirius', 'Aldebaran', 'Procyon', 'Vega', 'Deneb', 'Altair', 'Acrux'], set: { mode: 'sky', view: 'look', guide: 'dipper', t: 13.2 },
    b: '<p>The navigator must be sure to have the right star. Patterns help.</p><p><b>Big Dipper:</b> the two stars at the end point to Polaris. Follow the curve of the handle: arc to Arcturus, then on to Spica.</p><p><b>Orion:</b> the three stars of the belt point down to Sirius and up to Aldebaran.</p><ul><li>Drag the sky to look around. These are the real positions of 1198 stars.</li><li>The Summer Triangle is drawn for a night in July, the Southern Cross for Cape Town.</li></ul>',
    acts: [['guide:dipper', 'Big Dipper'], ['guide:orion', 'Orion'], ['guide:triangle', 'Summer Triangle'], ['guide:cross', 'Southern Cross']],
    x: NO + 'Useful on a dark night flight anyway: bright stars low above the horizon are often mistaken for traffic.',
    q: { q: 'Which stars point to Polaris?', a: ['The two end stars of the Big Dipper', 'The belt of Orion', 'The Summer Triangle', 'The Southern Cross'], c: 0, why: 'Go from Merak to Dubhe and on, about five times the same distance.' } },
  { g: 'Measuring a star' },
  { t: 'Altitude is distance', s: '1 minute of arc = 1 NM', labels: ['Sirius', 'Altitude', 'Zenith distance', 'You', 'Ground position'], set: { mode: 'sky', view: 'dome', sel: 'Sirius' },
    b: '<p>The <b>altitude</b> is the angle of the star above the horizon. The rest up to the zenith is the <b>zenith distance</b>. Together they make 90°.</p><p>The zenith distance is also the way over the ground to the ground position of the star. One minute of arc is <b>1 NM</b>.</p><ul><li>Example: altitude 40°, zenith distance 50°, 50 × 60 = 3000 NM.</li><li>Show the same angle on the Earth.</li></ul>',
    acts: [['view:dome', 'In the sky'], ['zdg:1', 'On the Earth'], ['sel:Sirius', 'Sirius'], ['sel:Regulus', 'Regulus']],
    x: YES + '1 minute of arc on a great circle is 1 NM, 1° is 60 NM. You need it for every great circle distance along a meridian or the equator.',
    q: { q: 'A star has an altitude of 60°. How far away is its ground position?', a: ['1800 NM', '3600 NM', '60 NM', '900 NM'], c: 0, why: 'Zenith distance 30°, and 30 × 60 = 1800 NM.' } },
  { t: 'Inside the sextant', s: 'From the star to the eye', labels: ['Prism', 'Bubble', 'Eyepiece', 'Altitude knob', 'Hole'], set: { mode: 'sext', view: 'sextant', sel: 'Capella' },
    b: '<p>The light of the star hits a <b>prism</b> just above the roof. The knob tilts the prism until the star comes down the tube. The angle of the prism is the altitude.</p><p>In front of the eye lies a <b>bubble</b> in liquid, as in a spirit level. It shows the true vertical. When the star sits in the middle of the bubble, the counter shows the altitude.</p><ul><li>Choose stars at different altitudes and watch the prism turn.</li><li>Then look through the eyepiece.</li></ul>',
    acts: [['sel:Capella', 'Capella, high'], ['sel:Rigel', 'Rigel'], ['sel:Regulus', 'Regulus, lower'], ['view:eye', 'Through the eyepiece']],
    x: NO + 'The parts are a simplified drawing. The idea of a bubble that is fooled by acceleration comes back with every gyro that levels itself by gravity.',
    q: { q: 'What does the bubble show?', a: ['The vertical', 'North', 'The speed', 'The time'], c: 0, why: 'The sea horizon is not visible at night or above cloud. The bubble replaces it.' } },
  { t: 'Two minutes of patience', s: 'Averaging the swing away', set: { mode: 'sext', view: 'eye', sel: 'Capella', sh: 'auto' },
    b: '<p>An aircraft is never quite steady. It swings slowly, and the bubble swings with it. A single reading can be wrong by <b>30′</b>, and that is 30 NM.</p><p>So the navigator kept the star in the bubble for <b>two minutes</b>. The sextant built the average, and most of the swinging cancelled out.</p><ul><li>White line: the reading now. Green line: the average. Yellow: the truth.</li><li>Do it yourself: drag up and down to hold the star inside the green ring. Time runs five times faster.</li></ul>',
    acts: [['shot:auto', 'Navigator measures'], ['shot:man', 'Measure yourself']],
    x: NO + 'The swinging shown here is a teaching example, not a recording of a real flight.',
    q: { q: 'Why is a two-minute average better than one quick reading?', a: ['The slow swinging of the aircraft cancels out', 'The star stands still longer', 'The watch becomes more exact', 'The refraction disappears'], c: 0, why: 'Errors up and down follow each other. Over two minutes most of them add up to zero.' } },
  { t: 'When the bubble lies', s: 'Turns and speed changes', set: { mode: 'sext', view: 'eye', sel: 'Capella', sh: 'auto', att: 'turn' },
    b: '<p>The bubble shows the direction of the <b>apparent</b> gravity. In a turn with 20° of bank it is wrong by the whole 20°. Even a speed change of only 0.05 g tilts it by almost 3°.</p><p>That is why the navigator asked the pilots for two minutes of <b>steady flight</b>: autopilot on, no turns, no change of power.</p><ul><li>0.01 g sideways already means 34′, so 34 NM.</li><li>Averaging does not help here: the error always points to the same side.</li></ul>',
    acts: [['att:level', 'Steady flight'], ['att:speed', 'Speed change, 0.05 g'], ['att:turn', 'Turn, 20° bank']],
    x: NO + 'The same effect is still examined in instruments: the errors of the artificial horizon and of the compass in turns and acceleration.',
    q: { q: 'What must the pilots do during a star measurement?', a: ['Fly steadily, without turns or speed changes', 'Climb slowly', 'Turn towards the star', 'Switch off all lights outside'], c: 0, why: 'Every acceleration moves the bubble away from the true vertical.' } },
  { t: 'Small corrections', s: 'Refraction and Coriolis', labels: ['Assumed', 'Fix', 'True position'], set: { mode: 'fix', view: 'sheet', cor: false, truth: true },
    b: '<p><b>Refraction:</b> the air bends the light, stars look a little too high. At sea level 2′ at 25° altitude, at 20 000 ft only 1′.</p><p><b>Coriolis:</b> the aircraft flies straight over a turning Earth. The bubble is pushed aside all the time. At 290 kt and 31° N the position comes out <b>4 NM</b> too far left of track.</p><ul><li>Correct it: move the fix 4 NM to the right. In the southern hemisphere to the left.</li><li>The faster and the closer to a pole, the larger the correction.</li></ul>',
    acts: [['cor:false', 'Coriolis ignored'], ['cor:true', 'Coriolis corrected']],
    x: NO + 'The Coriolis force is still examined, but in meteorology: it turns the wind to the right in the northern hemisphere.',
    q: { q: 'To which side was the fix moved for Coriolis in the northern hemisphere?', a: ['To the right of track', 'To the left of track', 'Forward', 'Backward'], c: 0, why: 'The bubble makes the fix fall to the left, so the correction goes to the right.' } },
  { g: 'From an angle to a position' },
  { t: 'One star, one circle', s: 'Circle of equal altitude', labels: ['Capella', 'You', 'Ground position', 'Zenith distance'], set: { mode: 'sky', view: 'globe', show: 'circ1', sel: 'Capella' },
    b: '<p>You measured the altitude. Now you know how far away the ground position is, but not in which direction. You are somewhere on a <b>circle</b> around it.</p><p>Everybody on this circle sees the star at the same altitude. The lower the star, the larger the circle.</p><ul><li>Compare Capella, almost overhead, with Regulus, much lower.</li><li>With a second star there are two circles and only two crossings. One of them is usually in an impossible place.</li></ul>',
    acts: [['sel:Capella', 'Capella'], ['sel:Regulus', 'Regulus'], ['show:circ2', 'Two stars'], ['show:circ3', 'Three stars']],
    x: YES + 'The idea of a position line. A DME distance gives a circle too, a VOR radial gives a straight line, two of them give a fix.',
    q: { q: 'What do you know after measuring one star?', a: ['A circle on which you are', 'Your exact position', 'Only your latitude', 'Your track'], c: 0, why: 'One measurement gives one line. You need at least two for a position.' } },
  { t: 'From the circle to a line', s: 'The intercept method', labels: ['Assumed', 'Position line', 'Capella', 'Regulus', 'Rigel'], set: { mode: 'fix', view: 'sheet', n: 1, step: 2 },
    b: '<p>A circle of 1500 NM does not fit on a chart. The trick: <b>assume</b> a position near your dead reckoning. The tables tell you which altitude the star must have there, and its azimuth.</p><p>Compare with your measurement. 5′ more means you are 5 NM <b>closer</b> to the star. Go 5 NM along the azimuth and draw a line at right angles: a small piece of the big circle.</p><ul><li>Measured higher: towards the star. Measured lower: away.</li><li>From the side you see where the star stands.</li></ul>',
    acts: [['step:1', '1 Azimuth'], ['step:2', '2 Position line'], ['view:tilt', 'See the star'], ['view:sheet', 'Chart']],
    x: NO + 'The word position line lives on: your DME arc or VOR radial is one.',
    q: { q: 'Calculated 42°10′, measured 42°25′. Where is the line?', a: ['15 NM towards the star', '15 NM away from the star', '25 NM towards the star', '1.5 NM away from the star'], c: 0, why: 'The star is 15′ higher than expected, so you are 15 NM closer to its ground position.' } },
  { t: 'Three stars and a cocked hat', s: 'The fix', labels: ['Fix', 'Position line', 'Assumed'], set: { mode: 'fix', view: 'sheet', n: 3, truth: true },
    b: '<p>Two lines cross in one point, but nobody can see whether it is wrong. So the navigator took a <b>third star</b>.</p><p>Three lines almost never meet in one point. They form a small triangle, the <b>cocked hat</b>. The fix is taken in its middle. A large hat is a warning: something is wrong.</p><ul><li>With an average the hat is small. With single quick readings it grows.</li><li>A good fix in the air was within about 10 NM.</li></ul>',
    acts: [['n:2', 'Two stars'], ['n:3', 'Three stars'], ['avg:false', 'Quick readings'], ['avg:true', '2-minute averages']],
    x: YES + 'Fix from two or three position lines, and why a third line helps: with VOR, DME or landmarks. ' + NO + 'Doing it with stars.',
    q: { q: 'What does a large cocked hat tell the navigator?', a: ['At least one measurement has a large error', 'The aircraft flies too fast', 'The stars are too bright', 'The fix is very good'], c: 0, why: 'With perfect measurements all three lines would meet in one point.' } },
  { t: 'Choose stars all around you', s: 'Why 120° apart', labels: ['Fix', 'True position'], set: { mode: 'fix', view: 'sheet', n: 3, bias: 12, truth: true },
    b: '<p>Suppose the sextant always reads <b>12′</b> too much. With three stars about 120° apart every line moves towards its star by the same 12 NM. The hat grows, but its <b>middle stays right</b>.</p><p>Take three stars on the same side of the sky and all lines move the same way. The hat stays small and looks good, but the fix is far off.</p><ul><li>Best altitude: 25° to 75°. Low stars suffer from refraction, high ones are hard to aim at.</li></ul>',
    acts: [['st:set', 'All around'], ['st:near', 'All in the south'], ['bias:0', 'Sextant exact'], ['bias:12', 'Reads 12′ too much']],
    x: YES + 'The angle of cut of position lines: 90° is best for two lines, 60° or 120° for three.',
    q: { q: 'Why three stars about 120° apart?', a: ['An error that is the same for all three cancels out', 'They rise at the same time', 'They are the brightest', 'The tables contain no others'], c: 0, why: 'Each line moves towards its own star, so the middle of the triangle stays.' } },
  { t: 'The aircraft does not wait', s: 'Moving the lines forward', labels: ['Fix', 'Position line', 'True position'], set: { mode: 'fix', view: 'sheet', move: true, rev: true, truth: true },
    b: '<p>Three stars take time: one every <b>4 minutes</b>. In 8 minutes a C-130 at 290 kt flies 39 NM. The first line belongs to a place far behind.</p><p>So the older lines are moved <b>along the track</b> to the time of the last star: 8 minutes for the first, 4 minutes for the second. The dashed lines show where they came from.</p><ul><li>Switch the correction off and see how the fix goes wrong.</li><li>Dashed grey: the track.</li></ul>',
    acts: [['move:true', 'Lines moved'], ['move:false', 'Not moved']],
    x: YES + 'A running fix: a position line can be moved along the track by the distance flown. Works with any line, also with one landmark twice.',
    q: { q: 'A line was measured 6 minutes ago, ground speed 300 kt. How far must it move?', a: ['30 NM along the track', '50 NM along the track', '6 NM towards the star', '30 NM across the track'], c: 0, why: '300 kt is 5 NM per minute, times 6 = 30 NM, in the direction of flight.' } },
  { t: 'Four seconds, one mile', s: 'The watch gives the longitude', labels: ['Fix', 'True position'], set: { mode: 'fix', view: 'sheet', watch: 60, truth: true },
    b: '<p>The three stars fit together perfectly, the hat is tiny. But the watch is <b>60 seconds fast</b>. The almanac shows the sky one minute too late, and the whole sky has moved 15′ to the west.</p><p>The fix moves west with it, 15′ of longitude. And nothing on the chart warns you.</p><ul><li>4 seconds are 1′ of longitude: 1 NM at the equator, less towards the poles.</li><li>Navigators checked the watch with a radio time signal.</li></ul>',
    acts: [['watch:0', 'Watch exact'], ['watch:20', '20 s fast'], ['watch:60', '60 s fast'], ['watch:-60', '60 s slow']],
    x: YES + '4 seconds of time = 1′ of longitude, 1 minute = 15′. And 1′ of longitude is cos(latitude) NM, the departure formula.',
    q: { q: 'The watch is 20 seconds slow. The fix is', a: ['5′ of longitude too far east', '5′ of longitude too far west', '20′ of longitude too far east', '5′ of latitude too far north'], c: 0, why: '20 ÷ 4 = 5′. A slow watch puts the sky too far east, and the fix with it.' } },
  { t: 'By day only the Sun', s: 'One line is better than none', labels: ['Sun', 'You', 'Point under'], set: { mode: 'sky', view: 'globe', show: 'sun', t: 21, sel: 'Capella' },
    b: '<p>By day the stars are invisible to the eye. The Sun is one body, so it gives only <b>one position line</b>.</p><p>One line is still useful. With the Sun abeam the line runs along the track: am I left or right of it? With the Sun ahead or behind, the line cuts the track: am I early or late?</p><ul><li>Hours later the Sun has moved. The old line, moved forward, gives a rough fix.</li><li>Yellow dot: the place where the Sun stands overhead right now.</li></ul>',
    acts: [['utc:17.5', 'Morning'], ['utc:21.7', 'Noon'], ['utc:25', 'Afternoon']],
    x: YES + 'Declination of the Sun and the ground position of the Sun: they explain noon, sunrise and the seasons. ' + NO + 'The Sun line.',
    q: { q: 'What does one measurement of the Sun give?', a: ['One position line', 'A complete fix', 'Only the time', 'The magnetic variation'], c: 0, why: 'One body, one circle, one line on the chart.' } },
  { g: 'What became of it' },
  { t: 'Fly the night with the stars', s: 'A fix every hour', labels: ['True position', 'Navigator', 'Honolulu'], set: { mode: 'flight', view: 'route', fixes: true, fh: 0, play: true },
    b: '<p>The same flight with the same wrong wind. Now the navigator takes <b>three stars every hour</b>. Each fix puts the orange position back near the truth and shows the real wind.</p><p>At the end the C-130 is close enough to pick up the radio beacons of Hawaii.</p><ul><li>Open the tab Flight for the error against time.</li><li>US rules let aircraft fly over areas without radio navigation for more than an hour only with a navigator or special equipment.</li></ul>',
    acts: [['fixes:true', 'With stars'], ['fixes:false', 'Without'], ['fh:3', 'Hour 3'], ['fh:7', 'Hour 7']],
    x: YES + 'Finding the wind from the difference between the dead reckoning position and the fix. ' + NO + 'The star fix itself.',
    q: { q: 'What else did a fix give besides the position?', a: ['The real wind', 'The fuel on board', 'The air temperature', 'The variation'], c: 0, why: 'The vector from the dead reckoning position to the fix, divided by the time, is the error of the wind.' } },
  { t: 'The SR-71 does it alone', s: 'A robot reads the stars', labels: ['Regulus', 'Rigel', 'Capella', 'Star tracker', 'Telescope', 'Inertial platform', 'Round window'], set: { mode: 'sr', view: 'sr' },
    b: '<p>At Mach 3 nobody can hold a star in a bubble. The SR-71 carried a <b>star tracker</b> behind the cockpit. Its telescope found stars by itself, even by day, because the sky at 80 000 ft is almost black.</p><p>Each star corrected the drift of the <b>inertial platform</b> below it. The Smithsonian museum gives an error of only 300 ft. The crews called it R2-D2.</p><ul><li>Look into the back of the aircraft: the telescope turns from star to star.</li></ul>',
    acts: [['view:sr', 'Aircraft'], ['view:tracker', 'Star tracker']],
    x: YES + 'Inertial systems drift with time and need updates from outside (062 and 022). ' + NO + 'The star tracker.',
    q: { q: 'What did the stars correct in the SR-71?', a: ['The drift of the inertial system', 'The airspeed', 'The altimeter', 'The fuel flow'], c: 0, why: 'An inertial system is very smooth but drifts slowly. The stars do not drift.' } },
  { t: 'Same idea, new stars', s: 'From sextant to satellites', labels: ['Regulus', 'Rigel', 'Capella', 'You', 'Sirius'], set: { mode: 'sky', view: 'globe', show: 'circ3' },
    b: '<p>Inertial navigation, long-range radio and at last <b>GPS</b> replaced the navigator. But look at the picture: three known points in the sky, three circles, one crossing.</p><p>GPS does the same with satellites. It measures distance with radio time instead of an angle, and a wrong clock is again the great enemy: here light needs only 3 millionths of a second for 1 km.</p><ul><li>Star trackers still guide spacecraft today, and some air forces teach the sextant again as a backup against jamming.</li></ul>',
    acts: [['show:circ1', 'One circle'], ['show:circ2', 'Two circles'], ['show:circ3', 'Three circles'], ['tab:practice', 'Practice']],
    x: YES + 'Position lines, geometry and clock error, now with satellites (062). ' + NO + 'Everything that needs a sextant. Take the ideas with you and leave the star tables in the museum.',
    q: { q: 'What do a star fix and GPS have in common?', a: ['Position lines from known points, and an exact clock', 'Both need a dark sky', 'Both measure the magnetic field', 'Both need a navigator'], c: 0, why: 'Known points, measured lines, a good angle of cut and exact time: the idea has stayed the same.' } },
];
/* ---------- Lektion öffnen, Knöpfe ---------- */
let LES = null;
const NUM = { n: 1, step: 1, watch: 1, bias: 1, fh: 1 }, BOOL = { truth: 1, move: 1, cor: 1, avg: 1, fixes: 1, lines: 1, band: 1, tri: 1 };
const GT = { dipper: ['sea', 13.2], orion: ['sea', TREF], triangle: ['zrh', JUL + 22.5], cross: ['cape', 1.5] };
function setPlace(k) { S.place = k; S.ll = PLACES[k][1].slice(); }
function openLesson(k) {
  const l = LESSONS.filter(x => !x.g)[k], s = Object.assign({}, BASE, l.set); S.quiz = null; S.cam = null; S.until = null; S.az = null; S.trailDir = null; for (const n in s) S[n] = s[n]; setPlace(s.place); S.st0 = S.t; S.until = s.run ? S.t + s.run : null; if (s.guide) doGuide(s.guide); if (s.sh === 'auto') { EY.man = false; eyeStart(); } updCur(); go(s.view, true); syncUi();
}
function doGuide(v) { S.guide = v; S.trail = 0; S.play = false; setPlace(GT[v][0]); S.t = GT[v][1]; S.az = null; }
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { if (S.trailDir) { S.trailDir = null; S.trail = 0; S.play = false; } if (v === 'eye') { EY.man = false; eyeStart(); } go(v); }
  else if (k === 'sel') { S.sel = v; if (S.view === 'look' && !S.guide) S.az = null; if (S.view === 'eye') eyeStart(); updCur(); go(S.view, S.view !== 'globe'); }
  else if (k === 'place') { setPlace(v); S.guide = ''; updCur(); go(S.view, S.view !== 'globe'); }
  else if (k === 'guide') { if (S.guide === v && S.mode === 'sky' && !LES0()) { S.guide = ''; } else doGuide(v); updCur(); go('look', true); }
  else if (k === 'run') { S.st0 = S.t; S.until = S.t + +v; S.play = true; if (S.trailDir) { S.trailDir = null; go('globe', true); } }
  else if (k === 'trails') { S.trailDir = v; S.trail = 1; S.guide = ''; S.st0 = S.t; S.until = S.t + 6; S.play = true; S.az = null; updCur(); go('look', true); }
  else if (k === 'zdg') { S.show = 'zd'; go('globe', true); }
  else if (k === 'show') { S.show = v; S.guide = ''; S.trailDir = null; S.cam = v === 'addr' ? ADC : null; S.play = v === 'turn'; if (v === 'turn') { S.st0 = S.t; S.until = S.t + 6; } updCur(); go('globe', sceneOf(S.view) !== 'globe'); }
  else if (k === 'utc') { S.t = +v; S.play = false; updCur(); }
  else if (k === 'fh') { S.fh = Math.min(+v, run().T); S.play = false; }
  else if (k === 'fixes') { S.fixes = v === 'true'; S.fh = 0; S.play = true; go('route'); }
  else if (k === 'shot') { EY.man = v === 'man'; eyeStart(); go('eye'); }
  else if (k === 'att') { S.att = v; EY.man = false; eyeStart(); if (S.view !== 'eye') go('eye'); }
  else { S[k] = BOOL[k] ? v === 'true' : NUM[k] ? +v : v; if (k === 'n') S.step = 9; if (k === 'st') updCur(); }
  syncUi();
}
const LES0 = () => LES && LES.current >= 0 && document.body.classList.contains('rl-tab');
function isActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'run') return S.play && S.view === 'globe'; if (k === 'trails') return S.trailDir === v; if (k === 'zdg') return S.view === 'globe'; if (k === 'utc') return Math.abs(S.t - v) < 0.02; if (k === 'fh') return !S.play && Math.abs(S.fh - Math.min(+v, run().T)) < 0.01; if (k === 'shot') return EY.man === (v === 'man'); if (k === 'show') return S.view === 'globe' && S.show === v; if (k === 'view') return S.view === v; return String(S[k]) === v;
}
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'star-navigation', open: openLesson, act, isActive }); }
