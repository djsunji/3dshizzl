// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Flug, Flächen, Auswahl und Ansicht ein. Begriffe nach ICAO Annex 4
// und Doc 8168, SERA.5015, GM1 CAT.OP.MPA.145(a). Zahlen der Flächen kommen aus dem Rechenkern, laufende Werte über <span data-v="…">.
const A = (i, r) => RT[r || 'W12'].seg[i], ft = n => f10(n) + ' ft', al = n => fmt(n) + ' ft', cl = (la, lo) => CELLS.find(c => c.la === la && c.lo === lo);
const sw = (k, t) => `<b style="color:${{ moca: '#c96f00', mea: '#1f6fe0', mora: '#9340d6', grid: '#0f8f56', msa: '#d63a6e' }[k]}">${t}</b>`;
const MRA = up100(losFt(P.RHO, P.GOTAR.x, P.GOTAR.z));
const LESSONS = [
  { g: 'Why a lowest altitude' },
  { t: 'Clouds hide the peaks', s: 'The 8 km rule',
    set: { mode: 'cruise', alt: 13000, view: 'over', cloud: true, from: 8 }, labels: ['ALB', 'LOM'],
    b: `<p>An A321neo flies from ${'Zurich'} towards Milan in cloud. The pilots cannot see one summit. Only a number tells them that they are high enough.</p>
<ul><li>No altitude published by the State? Then IFR needs <b>1,000 ft</b> above the highest obstacle within <b>8 km</b> of the estimated position.</li><li>Over high terrain or in mountainous areas: <b>2,000 ft</b>.</li><li>Take the clouds away and look at what was below.</li></ul>`,
    acts: [['cloud:1', 'In cloud'], ['cloud:0', 'Clouds away'], ['alt:11000', '11,000 ft'], ['alt:13000', '13,000 ft'], ['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: 'SERA.5015: 600 m (2,000 ft) over high terrain or in mountainous areas, elsewhere 300 m (1,000 ft), above the highest obstacle within 8 km. Not required for take-off and landing.',
    q: { q: 'IFR in the mountains, no published minimum. What do you need?', a: ['2,000 ft above the highest obstacle within 8 km', '1,000 ft above the highest obstacle within 8 km', '2,000 ft above the ground below', '1,000 ft above the ground below'], c: 0, why: 'In mountainous areas 2,000 ft, and the highest obstacle within 8 km counts, not the ground directly below.' } },
  { t: '1,000 or 2,000 feet', s: 'The margin grows with the terrain',
    set: { mode: 'cruise', alt: 13000, view: 'seg', L: 'moca', sel: 's:W12:0', from: 2 }, labels: ['Highest point', 'MOCA'],
    b: `<p>Every minimum altitude is made in the same way: find the <b>highest point</b> in the area, add a <b>margin</b>, round <b>up</b> to 100 ft. In the lowland: ${ft(A(0).hi.ft)} + 1,000 ft, so <b>${al(A(0).moca)}</b>.</p>
<ul><li>This model uses the Jeppesen rule: up to <b>5,000 ft</b> terrain add 1,000 ft, higher terrain add 2,000 ft.</li><li>Rolling hills: ${ft(A(1).hi.ft)} + 2,000 ft = <b>${al(A(1).moca)}</b>.</li><li>Alps: ${ft(A(2).hi.ft)} + 2,000 ft = <b>${al(A(2).moca)}</b>.</li></ul>`,
    acts: [['sel:s:W12:0', 'Lowland'], ['sel:s:W12:1', 'Hills'], ['sel:s:W12:2', 'Alps'], ['view:side', 'Side']],
    x: 'Other publishers use other limits, for example 6,000 ft. The chart legend tells you which rule was used. The exam question normally gives it.',
    q: { q: 'Highest obstacle 5,620 ft. Margin 1,000 ft up to 5,000 ft, above that 2,000 ft. Which altitude is printed?', a: ['7,700 ft', '6,700 ft', '7,600 ft', '6,620 ft'], c: 0, why: '5,620 + 2,000 = 7,620 ft, always rounded up: 7,700 ft.' } },
  { g: 'On the airway' },
  { t: 'MOCA', s: 'Clear of the rocks',
    set: { mode: 'cruise', alt: 13000, view: 'seg', L: 'moca', sel: 's:W12:2', from: 20 }, labels: ['Highest point', 'MOCA'],
    b: `<p>${sw('moca', 'MOCA')} is the <b>minimum obstacle clearance altitude</b> of one segment. Between ENGLO and GOTAR the highest point in the strip reaches <b>${ft(A(2).hi.ft)}</b>: MOCA <b>${al(A(2).moca)}</b>.</p>
<ul><li>In this model the strip is <b>5 NM</b> wide on either side. What lies outside does not count.</li><li>MOCA promises obstacle clearance on this segment, and nothing else.</li><li>Look for higher peaks just outside the strip.</li></ul>`,
    acts: [['sel:s:W12:2', 'ENGLO – GOTAR'], ['sel:s:W12:3', 'GOTAR – VERZA'], ['sel:s:W12:4', 'VERZA – LUVIO'], ['view:seg', 'Close-up'], ['view:side', 'Side'], ['view:top', 'From above']],
    x: 'MOCA: the minimum altitude for a defined segment of flight that provides the required obstacle clearance. No word about radio reception.',
    q: { q: 'What does the MOCA guarantee?', a: ['Obstacle clearance on the segment', 'Obstacle clearance and VOR reception', 'Radio contact with ATC', 'Separation from VFR traffic'], c: 0, why: 'Only obstacle clearance. Reception belongs to the MEA.' } },
  { t: 'MEA', s: 'Clear of the rocks and in contact',
    set: { mode: 'w47', alt: 17000, view: 'seg', L: 'moca mea', sel: 's:W47:2', tune: 'RAE', from: 53 }, labels: ['MEA', 'MOCA', 'RAE', 'GOTAR', 'SURSE'],
    b: `<p>Airway W47 between GOTAR and SURSE. ${sw('moca', 'MOCA')} is <b>${al(A(2, 'W47').moca)}</b>, but the ${sw('mea', 'MEA')} is <b>${al(A(2, 'W47').mea)}</b>. The VOR RAE stands low in the Rhine valley, and the mountains cut off its signal.</p>
<ul><li>Red curtain: no line of sight to RAE. Green: signal received.</li><li>The MEA also covers <b>ATS communication</b> and the <b>airspace structure</b>.</li><li>So the MEA is equal to the MOCA or higher, never lower.</li></ul>`,
    acts: [['alt:13000', 'Fly 13,000 ft'], ['alt:17000', 'Fly 17,000 ft'], ['view:seg', 'Close-up'], ['view:side', 'Side'], ['view:chase', 'Behind']],
    x: 'MEA = adequate reception of navigation facilities and ATS communications + airspace structure + obstacle clearance.',
    q: { q: 'A segment shows MEA 15,200 ft and MOCA 12,700 ft. You fly 13,000 ft. What is true?', a: ['Obstacles are cleared, reception is not assured', 'Reception is assured, obstacles are not cleared', 'Both are assured', 'Neither is assured'], c: 0, why: 'You are above the MOCA but below the MEA.' } },
  { t: 'In the shadow of the mountains', s: 'VOR needs a line of sight',
    set: { mode: 'cruise', alt: 13000, view: 'side', tune: 'LOM', from: 22 }, labels: ['ALB', 'LOM'],
    b: `<p>VHF travels nearly in a straight line. Tuned: <b><span data-v="tune"></span></b>. To receive it here you need at least <b><span data-v="rneed"></span></b>. Now: <b><span data-v="rok"></span></b>.</p>
<ul><li>Over flat land the range in NM is about <b>1.23 × (√h₁ + √h₂)</b>, heights in ft.</li><li>In the Alps a ridge ends it much earlier. The red ring shows where the beam is cut.</li><li>Switch between the two beacons: each one covers its own side.</li></ul>`,
    acts: [['tune:ALB', 'Tune ALB'], ['tune:LOM', 'Tune LOM'], ['from:22', 'From ENGLO'], ['from:60', 'From VERZA'], ['view:side', 'Side'], ['view:over', 'Overview']],
    x: 'Range question: aircraft at 10,000 ft, station at sea level: 1.23 × 100 = 123 NM. The formula knows no mountains.',
    q: { q: 'Aircraft at 14,400 ft, VOR at 100 ft. Theoretical range over flat land?', a: ['About 160 NM', 'About 120 NM', 'About 148 NM', 'About 200 NM'], c: 0, why: '1.23 × (120 + 10) = 160 NM.' } },
  { t: 'Change-over point', s: 'From one VOR to the next',
    set: { mode: 'cruise', alt: 13000, view: 'side', tune: 'auto', L: 'mea', from: 40 }, labels: ['ALB', 'LOM', 'Change over'],
    b: `<p>W12 is flown on two beacons. At the <b>change-over point</b> (COP) you leave ALB behind and tune LOM: here <b>${RT.W12.cop} NM</b> from ALB and <b>${Math.round(RT.W12.L - RT.W12.cop)} NM</b> from LOM.</p>
<ul><li>The MEA assures reception of ALB before the COP and of LOM after it.</li><li>Stay on ALB too long and the red area rises above you.</li><li>No symbol on the chart? Then change at the <b>midpoint</b>, or where the route turns.</li></ul>`,
    acts: [['tune:auto', 'Change at the COP'], ['tune:ALB', 'Stay on ALB'], ['tune:LOM', 'LOM too early'], ['from:40', 'Again before the COP'], ['view:chase', 'Behind'], ['view:side', 'Side']],
    x: 'A COP is only drawn if it is not at the midpoint and not at a turn. The numbers give the distance to each navigation aid.',
    q: { q: 'Two VORs are 90 NM apart on a straight airway. The chart shows no COP. Where do you change?', a: ['45 NM from each', '10 NM before the second', 'Over the second', 'When the flag appears'], c: 0, why: 'Without a symbol the change-over is at the midpoint.' } },
  { t: 'Steps along the route', s: 'Each segment has its own MEA',
    set: { mode: 'cruise', alt: 13000, view: 'side', L: 'mea', from: 0, rate: 20 }, labels: ['ENGLO', 'GOTAR', 'VERZA'],
    b: `<p>From north to south the ${sw('mea', 'MEA')} of W12 goes <b>${RT.W12.seg.map(s => fmt(s.mea)).join(' · ')} ft</b>. The aircraft now needs <b><span data-v="mea"></span></b>.</p>
<ul><li>If you want <b>one</b> altitude for the whole route, the highest segment decides: <b>${al(Math.max(...RT.W12.seg.map(s => s.mea)))}</b>.</li><li>Try 11,000 ft. Where does the path turn red?</li><li>The profile at the edge of the picture shows the same steps.</li></ul>`,
    acts: [['alt:9000', '9,000 ft'], ['alt:11000', '11,000 ft'], ['alt:13000', '13,000 ft'], ['view:side', 'Side'], ['view:over', 'Overview'], ['view:chase', 'Behind']],
    x: 'You may descend to the lower MEA only after passing the fix. For a climb it is the other way round: see the MCA.',
    q: { q: 'MEAs along your route: 5,000 / 8,200 / 12,500 / 9,500 ft. Lowest single altitude for all segments?', a: ['12,500 ft', '9,500 ft', '8,800 ft (average)', '14,500 ft'], c: 0, why: 'The highest MEA on the route decides.' } },
  { t: 'Minimum crossing altitude', s: 'High enough at the fix',
    set: { mode: 'climb', alt: 13000, grad: 250, view: 'side', L: 'mea', from: 4, rate: 10 }, labels: ['ROTSE', 'ENGLO', 'MCA'],
    b: `<p>Climbing southbound from ALB with <b><span data-v="grad"></span> ft per NM</b>. Behind ENGLO the MEA jumps to 12,500 ft. So the fix has an <b>MCA of 12,500 ft</b>, southbound. Your altitude at ENGLO: <b><span data-v="engl"></span></b>.</p>
<ul><li>The climb has to be finished <b>before</b> the fix.</li><li>Too weak? Climb in a <b>holding</b> over the lower segment, or ask for a longer way.</li><li>Northbound there is no MCA here: the MEA gets lower.</li></ul>`,
    acts: [['grad:250', '250 ft/NM'], ['grad:350', '350 ft/NM'], ['hold:1', 'With holding'], ['hold:0', 'Straight on'], ['view:side', 'Side'], ['view:over', 'Overview']],
    x: 'Needed gradient = height to climb ÷ distance. From 5,000 to 12,500 ft in 24 NM: about 313 ft/NM.',
    q: { q: 'You pass a VOR at 6,000 ft. A fix 20 NM ahead has an MCA of 11,000 ft. Which gradient do you need?', a: ['250 ft/NM', '200 ft/NM', '300 ft/NM', '550 ft/NM'], c: 0, why: '5,000 ft in 20 NM = 250 ft/NM.' } },
  { t: 'MRA and MAA', s: 'Can you identify the fix?',
    set: { mode: 'cruise', alt: 11000, view: 'seg', sel: 's:W12:2', tune: 'RHO', from: 26 }, labels: ['GOTAR', 'RHO'],
    b: `<p>GOTAR is an intersection: W12 crossed by a radial of RHO. Behind the Bernese Alps you receive RHO at GOTAR only from about <b>${al(MRA)}</b>. That is its <b>MRA</b>, the minimum reception altitude. Now at <b><span data-v="ft"></span></b>: <b><span data-v="rok"></span></b>.</p>
<ul><li>Below the MRA you can still fly W12, but you cannot find this fix with VOR bearings. DME can help.</li><li><b>MAA</b>, maximum authorised altitude: the top of the segment, from the airspace or because two stations on one frequency would disturb each other.</li></ul>`,
    acts: [['alt:11000', '11,000 ft'], ['alt:13000', '13,000 ft'], ['tune:RHO', 'Tune RHO'], ['tune:ALB', 'Tune ALB'], ['view:over', 'Overview'], ['view:seg', 'Close-up']],
    x: 'Sort the letters: MEA, MOCA, MCA and MRA are lower limits. MAA is the only upper limit.',
    q: { q: 'Which of these is an upper limit?', a: ['MAA', 'MRA', 'MCA', 'MEA'], c: 0, why: 'Maximum authorised altitude.' } },
  { g: 'Off the airway' },
  { t: 'Route MORA', s: 'Twice as wide',
    set: { mode: 'cruise', alt: 13000, view: 'seg', L: 'mora moca', sel: 's:W12:2:10', from: 20 }, labels: ['Highest point', 'Route MORA'],
    b: `<p>${sw('mora', 'Route MORA')}, the minimum off-route altitude, looks <b>10 NM</b> to each side and 10 NM beyond the ends. In this wider area the ${peakName(A(2).lo) || 'highest peak'} counts too: <b>${ft(A(2).lo.ft)}</b>. So <b>${al(A(2).mora)}</b> instead of ${al(A(2).moca)}.</p>
<ul><li>Useful if you have to leave the centreline: weather, traffic, an emergency.</li><li>It says nothing about reception.</li><li>Compare the two strips.</li></ul>`,
    acts: [['sel:s:W12:2:10', 'Route MORA, 10 NM'], ['sel:s:W12:2', 'MOCA, 5 NM'], ['sel:s:W12:5:10', 'Last segment'], ['view:seg', 'Close-up'], ['view:top', 'From above'], ['view:side', 'Side']],
    x: 'Jeppesen: 10 NM either side, 1,000 ft above terrain up to 5,000 ft, 2,000 ft above higher terrain. On the chart it has a small «a», like 14000a.',
    q: { q: 'Which area does a Route MORA protect?', a: ['10 NM either side of the route', '5 NM either side of the route', '25 NM around the VOR', 'A field of 1° by 1°'], c: 0, why: '10 NM either side of the centreline and a 10 NM radius at the ends.' } },
  { t: 'Grid MORA', s: 'One number for a whole field',
    set: { mode: 'cruise', alt: 18000, view: 'over', L: 'grid', from: 8, rate: 20 }, labels: ['ALB', 'LOM'],
    b: `<p>Off every route the ${sw('grid', 'Grid MORA')} helps: one safe altitude for each field between the lines of latitude and longitude, here <b>1° by 1°</b>. About 60 NM from south to north, and only about 41 NM from west to east at this latitude.</p>
<ul><li>Lowest field here: <b>${al(Math.min(...CELLS.map(c => c.alt)))}</b> in the north-west. Highest: <b>${al(Math.max(...CELLS.map(c => c.alt)))}</b> over Monte Rosa.</li><li>One single summit lifts the whole field, also above its flat parts.</li><li>Look from the side: like stairs of glass over the Alps.</li></ul>`,
    acts: [['view:over', 'Overview'], ['view:side', 'Side'], ['view:top', 'From above'], ['view:chart', 'On the chart']],
    x: 'ICAO charts show the same idea as «area minimum altitude» (AMA): the minimum altitude for IMC within a field of the graticule.',
    q: { q: 'Why is a Grid MORA often much higher than the MEA of an airway in the same field?', a: ['It covers the highest point of the whole field', 'It includes VOR reception', 'It is given in metres', 'It is a flight level'], c: 0, why: 'The airway runs around the highest peaks. The grid value has to cover them.' } },
  { t: 'Reading the grid', s: 'Large and small digits',
    set: { mode: 'cruise', alt: 18000, view: 'seg', L: 'grid', sel: 'c:46:8', from: 8 }, labels: ['Highest point', 'Grid MORA'],
    b: `<p>The field N46 E008 shows <b style="font-size:1.25em">16</b><sup><b>1</b></sup>. Large digits: thousands. Small digit: hundreds. So <b>16,100 ft</b>. The ${peakName(cl(46, 8).hi)} with ${ft(cl(46, 8).hi.ft)} decides: + 2,000 ft, rounded up.</p>
<ul><li>Next field to the west: the Dom gives <b>${al(cl(46, 7).alt)}</b>.</li><li>South-west: the Dufourspitze gives <b>${al(cl(45, 7).alt)}</b>.</li><li>A <b>±</b> after the value means that its accuracy is doubtful.</li></ul>`,
    acts: [['sel:c:46:8', 'N46 E008'], ['sel:c:46:7', 'N46 E007'], ['sel:c:45:7', 'N45 E007'], ['sel:c:47:8', 'N47 E008'], ['view:seg', 'Field'], ['view:chart', 'On the chart']],
    x: 'It is an altitude (above mean sea level), not a height above ground and not a flight level.',
    q: { q: 'A field shows a large 9 and a small 4. What is the Grid MORA?', a: ['9,400 ft', '94,000 ft', '9,040 ft', 'FL94'], c: 0, why: 'Thousands large, hundreds small: 9,400 ft above mean sea level.' } },
  { t: 'Cleared direct', s: 'Now the airway no longer protects you',
    set: { mode: 'direct', alt: 12000, view: 'over', L: 'grid', from: 6, rate: 10 }, labels: ['LOM', 'RHO', 'Dufourspitze'],
    b: `<p>ATC says «direct RHO». On the airway from Milan 12,000 ft was enough for a long time. On this straight line you now fly at <b><span data-v="ft"></span></b>, the Grid MORA here is <b><span data-v="grid"></span></b>. Result: <b><span data-v="hit"></span></b>.</p>
<ul><li>Off the airway, MEA and MOCA are not valid.</li><li>The step comes at the 8° meridian: from ${al(cl(45, 8).alt)} to ${al(cl(45, 7).alt)}.</li><li>Under radar the controller uses a <b>minimum vectoring altitude</b>. You still check the terrain yourself.</li></ul>`,
    acts: [['alt:12000', '12,000 ft'], ['alt:18000', '18,000 ft'], ['taws:1', 'Higher terrain red'], ['taws:0', 'Normal colours'], ['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: 'Before you accept a direct in the mountains: read the Grid MORA of every field on the way, not only of the one below you.',
    q: { q: 'Your direct track crosses fields with Grid MORA 11,200, 17,300 and 17,000 ft. Minimum for the whole track?', a: ['17,300 ft', '11,200 ft', '17,000 ft', '15,200 ft'], c: 0, why: 'The highest field on the track decides.' } },
  { t: 'Minimum sector altitude', s: '25 NM around the beacon',
    set: { mode: 'cruise', fly: false, alt: 13000, view: 'seg', L: 'msa', sel: 'm:ALB:1', from: 0 }, labels: ['Highest point', 'MSA'],
    b: `<p>Near an aerodrome the approach chart shows the ${sw('msa', 'MSA')}: a circle of <b>25 NM</b>, often cut into sectors. Around ALB the south has <b>${al(MSA.ALB[1].alt)}</b>, the north <b>${al(MSA.ALB[0].alt)}</b>.</p>
<ul><li>Clearance: at least <b>1,000 ft</b> above everything in the sector. Mountain States may add more.</li><li>Sectors are written as bearings <b>to</b> the facility. The southern sector is 270° to 090° inbound.</li><li>Around LOM: ${al(MSA.LOM[0].alt)} towards the Alps, ${al(MSA.LOM[1].alt)} over the plain.</li></ul>`,
    acts: [['sel:m:ALB:1', 'ALB south'], ['sel:m:ALB:0', 'ALB north'], ['sel:m:LOM:0', 'LOM north'], ['sel:m:LOM:1', 'LOM south'], ['view:seg', 'Sector'], ['view:over', 'Overview']],
    x: 'You arrive from the south: your bearing to the station is about 360°. So look for the sector that contains 360°, not 180°.',
    q: { q: 'MSA sectors: 090°–270° 4,700 ft and 270°–090° 7,900 ft (bearings to the VOR). You are south of the VOR. Which is valid?', a: ['7,900 ft', '4,700 ft', '6,300 ft', 'None'], c: 0, why: 'South of the VOR the bearing to it is 360°. This lies in the sector 270°–090°.' } },
  { g: 'What the altimeter hides' },
  { t: 'Low pressure', s: 'FL130 is not 13,000 ft',
    set: { mode: 'cruise', alt: 13000, fl: true, qnh: 980, view: 'seg', L: 'moca', from: 16 }, labels: ['Altimeter', 'A321neo'],
    b: `<p>Minimum altitudes are true heights above the sea. A <b>flight level</b> is measured from 1013 hPa. QNH today: <b><span data-v="qnh"></span></b>. At FL130 you are really at <b><span data-v="ft"></span></b>. White dashes: what the altimeter says.</p>
<ul><li>Each hPa below 1013 costs about <b>30 ft</b>. (Exam questions often use 27 ft.)</li><li>Red path: below the MOCA, although FL130 looks fine.</li><li>With the QNH set, this error is gone.</li></ul>`,
    acts: [['qnh:1013', 'QNH 1013'], ['qnh:995', 'QNH 995'], ['qnh:980', 'QNH 980'], ['fl:0', 'Fly 13,000 ft on QNH'], ['fl:1', 'Fly FL130'], ['view:seg', 'Close-up'], ['view:side', 'Side']],
    x: '«High to low, look out below.» For a minimum altitude convert it into a flight level: add 30 ft for each hPa that the QNH is below 1013.',
    q: { q: 'MEA 12,000 ft, QNH 993 hPa. Pressure altitude at the MEA (30 ft/hPa)?', a: ['12,600 ft', '11,400 ft', '12,000 ft', '13,200 ft'], c: 0, why: '20 hPa × 30 ft = 600 ft more: 12,600 ft. The next usable level must be above it.' } },
  { t: 'Cold air', s: 'The column of air shrinks',
    set: { mode: 'cruise', alt: 13000, dT: -30, view: 'seg', L: 'moca', from: 16 }, labels: ['Altimeter', 'A321neo'],
    b: `<p>Winter day, <b><span data-v="dt"></span></b>. Cold air is denser, so the pressure levels lie closer to the ground. The altimeter shows 13,000 ft with the correct QNH. True: <b><span data-v="ft"></span></b>.</p>
<ul><li>Rule: <b>4 %</b> of the height above the QNH station for each <b>10 °C</b> below ISA.</li><li>Here 11,600 ft above the station: 12 %, about 1,400 ft.</li><li>Setting the QNH does <b>not</b> remove this error.</li></ul>`,
    acts: [['dT:0', 'ISA'], ['dT:-15', 'ISA −15'], ['dT:-30', 'ISA −30'], ['view:seg', 'Close-up'], ['view:side', 'Side'], ['view:chase', 'Behind']],
    x: 'The pilot in command corrects for low temperature. Exception: under radar vectors the controller’s vectoring altitude already includes it.',
    q: { q: 'ISA −20 °C, minimum altitude 8,000 ft above the station. How much do you add?', a: ['640 ft', '320 ft', '160 ft', '1,600 ft'], c: 0, why: '4 % × 2 = 8 % of 8,000 ft = 640 ft.' } },
  { t: 'Strong wind over the crest', s: 'Bernoulli and the altimeter',
    set: { mode: 'cruise', alt: 13000, ws: 60, view: 'seg', sel: 's:W12:2', L: 'moca', from: 26, rate: 5 }, labels: ['A321neo', 'Highest point'],
    b: `<p>Wind of <b><span data-v="ws"></span></b> across the main ridge. Over the crest the air flows faster and its pressure falls. The altimeter reads too high: about <b><span data-v="we"></span></b> here.</p>
<ul><li>Example values from ICAO: 20 kt <b>53 ft</b>, 40 kt <b>201 ft</b>, 60 kt <b>455 ft</b>, 80 kt <b>812 ft</b>.</li><li>Twice the wind, four times the error.</li><li>Waves and downdraughts come on top. Many operators add up to 2,000 ft.</li></ul>`,
    acts: [['ws:0', 'Calm'], ['ws:40', '40 kt'], ['ws:60', '60 kt'], ['ws:80', '80 kt'], ['view:seg', 'Close-up'], ['view:chase', 'Behind']],
    x: 'The three corrections add up: pressure (only on a flight level), temperature, wind over mountains.',
    q: { q: 'Strong wind across a mountain ridge. The altimeter above the crest shows…', a: ['too much, you are lower', 'too little, you are higher', 'the correct value', 'zero'], c: 0, why: 'Lower local pressure looks like more height.' } },
  { t: 'Lowest usable flight level', s: 'All corrections together',
    set: { mode: 'cruise', alt: 13000, fl: true, qnh: 990, dT: -20, view: 'seg', L: 'mea', from: 16 }, labels: ['Altimeter', 'A321neo'],
    b: `<p>W12 needs <b>12,500 ft</b> true. Today QNH 990 and ISA −20. The altimeter must show at least <b><span data-v="need"></span></b>. Track 169° magnetic: <b>odd</b> levels. Lowest usable: <b><span data-v="fluse"></span></b>.</p>
<ul><li>In ISA with 1013 hPa, FL130 would do.</li><li>Now FL130 is really <b><span data-v="ft"></span></b>.</li><li>Try the levels. In the tab <b>Check</b> you can plan any day.</li></ul>`,
    acts: [['alt:13000', 'FL130'], ['alt:15000', 'FL150'], ['day:1013,0', 'Standard day'], ['day:990,-20', 'Low and cold'], ['view:seg', 'Close-up'], ['view:side', 'Side']],
    x: 'Semicircular rule: magnetic track 000°–179° odd levels, 180°–359° even levels. Some States turn it north–south.',
    q: { q: 'Corrected minimum: 14,200 ft pressure altitude, magnetic track 169°, IFR. Lowest level?', a: ['FL150', 'FL140', 'FL145', 'FL160'], c: 0, why: 'Track 000°–179° needs odd levels. FL130 is too low, FL150 is the next one.' } },
  { g: 'The route chart' },
  { t: 'An airway on the chart', s: 'Name, track, distance, altitudes',
    set: { mode: 'cruise', alt: 13000, view: 'chart', chart: { x: 14, z: -20, k: 5.2, k0: 'seg', id: 's:W12:2' }, sel: 's:W12:2', from: 20 },
    b: `<p>The same airway as a line on paper. Beside W12, between ENGLO and GOTAR: <b>${A(2).mea}</b> is the MEA, <b>${A(2).moca}T</b> the MOCA, <b>${A(2).mora}a</b> the Route MORA, <b>20</b> the distance in NM. Tap anything on the chart to have it explained.</p>
<ul><li>Next to the VOR stands the <b>magnetic track</b>.</li><li>The box on the line names the airway.</li><li>Drag to move, scroll or pinch to zoom.</li></ul>`,
    acts: [['pick:s:W12:2', 'W12 segment'], ['pick:s:W47:2', 'W47 segment'], ['pick:trk', 'Track'], ['pick:mca', 'MCA'], ['view:chart', 'Chart'], ['view:seg', 'Same in 3D']],
    x: 'Symbols differ between publishers: here «T» marks a MOCA and «a» a Route MORA, as in the Jeppesen style. Always open the legend first.',
    q: { q: 'Along an airway you read 9500, 9500T and 12000a. Which is the Route MORA?', a: ['12000a', '9500', '9500T', 'None of them'], c: 0, why: 'The letter «a» marks the Route MORA, «T» the MOCA. The plain number is the MEA.' } },
  { t: 'Points and lines', s: 'Triangles, hexagons, borders',
    set: { mode: 'cruise', alt: 13000, view: 'chart', chart: { x: 14, z: -14, k: 5, k0: 'fix', id: 'GOTAR' }, from: 20 },
    b: `<p><b>GOTAR</b> is a filled triangle: a <b>compulsory</b> reporting point. ROTSE is open: report only on request.</p>
<ul><li><b>Hexagon</b>: VOR. The box beside it gives identifier and frequency.</li><li>The small step across W12 is the <b>change-over point</b>, with the distance to both beacons.</li><li>The dashed line is an <b>FIR boundary</b>: new centre, new frequency.</li></ul>`,
    acts: [['pick:fix:GOTAR', 'Filled triangle'], ['pick:fix:ROTSE', 'Open triangle'], ['pick:vor:ALB', 'VOR'], ['pick:cop', 'Change-over point'], ['pick:fir', 'FIR boundary'], ['view:over', 'Same in 3D']],
    x: 'Compulsory reports are left out when you are identified on radar and ATC tells you so.',
    q: { q: 'What does an open triangle on an airway mean?', a: ['Reporting point on request', 'Compulsory reporting point', 'VOR out of service', 'Change-over point'], c: 0, why: 'Open: on request. Filled: compulsory.' } },
  { t: 'Which number is yours?', s: 'Four values for one place',
    set: { mode: 'cruise', alt: 13000, view: 'chart', chart: { x: 6, z: 22, k: 3.7, k0: 'cell', id: 'c:46:8' }, sel: 'c:46:8', from: 20 },
    b: `<p>Around GOTAR the chart offers ${sw('mea', 'MEA ' + fmt(A(2).mea))}, ${sw('moca', 'MOCA ' + fmt(A(2).moca))}, ${sw('mora', 'Route MORA ' + fmt(A(2).mora))} and ${sw('grid', 'Grid MORA ' + fmt(cl(46, 8).alt))}. All are correct. Your position decides.</p>
<ul><li>On the airway, normal flight: <b>MEA</b>.</li><li>On the airway, reception not needed, obstacles only: <b>MOCA</b>.</li><li>Up to 10 NM beside it: <b>Route MORA</b>.</li><li>Anywhere in the field: <b>Grid MORA</b>.</li></ul>`,
    acts: [['pick:c:46:8', 'Grid MORA'], ['pick:s:W12:2', 'Airway values'], ['all3d:1', 'All four in 3D'], ['view:chart', 'Chart']],
    x: 'If you are not sure where you are: use the Grid MORA, and near a border the higher of the neighbouring fields.',
    q: { q: 'Thunderstorm on the centreline: you fly 8 NM beside the airway. Which value covers you?', a: ['Route MORA', 'MOCA', 'MEA', 'MSA of the nearest airport'], c: 0, why: 'The Route MORA covers 10 NM either side.' } },
  { g: 'When it counts' },
  { t: 'Pressure loss over the Alps', s: '10,000 ft is not possible yet',
    set: { mode: 'dep', at: 30, use: 'route', view: 'side', L: 'mora', from: 22, rate: 10 }, labels: ['A321neo', 'Pressure loss'],
    b: `<p>Cabin pressure lost at FL350, shortly before GOTAR. You want 10,000 ft because of the oxygen. The terrain allows only <b><span data-v="tgt"></span></b> here. Now: <b><span data-v="ind"></span></b>.</p>
<ul><li>Descend to <b>10,000 ft or the minimum altitude, whichever is higher</b>.</li><li>On the airway the Route MORA is enough. Off it, use the Grid MORA: 16,100 ft.</li><li>Go lower in steps as soon as the terrain gets lower.</li></ul>`,
    acts: [['use:route', 'Route MORA'], ['use:grid', 'Grid MORA'], ['at:14', 'At ROTSE'], ['at:30', 'Before GOTAR'], ['view:side', 'Side'], ['view:chase', 'Behind']],
    x: 'The passenger oxygen has to last until you are at 10,000 ft. Over wide mountains this needs planned escape routes.',
    q: { q: 'Emergency descent over a field with Grid MORA 15,300 ft, away from airways. First level-off?', a: ['About 15,300 ft', '10,000 ft', '14,000 ft', 'FL100'], c: 0, why: 'The higher of 10,000 ft and the minimum altitude.' } },
  { t: 'Check the whole flight', s: 'Your list before the Alps',
    set: { mode: 'cruise', alt: 15000, fl: true, qnh: 990, dT: -20, view: 'over', L: 'mea grid', from: 0, rate: 20 }, labels: ['ALB', 'LOM', 'GOTAR'],
    b: `<p>Zurich to Milan on W12 at FL150, QNH 990, ISA −20. True altitude now <b><span data-v="ft"></span></b>, MEA here <b><span data-v="mea"></span></b>.</p>
<ul><li><b>Before</b>: highest MEA, corrections for the day, lowest usable level, MCA, change-over point.</li><li><b>On the way</b>: which number protects me here if I must leave the airway now?</li><li><b>Direct</b> offered? Read all grid fields first.</li></ul>`,
    acts: [['alt:13000', 'FL130'], ['alt:15000', 'FL150'], ['view:over', 'Overview'], ['view:side', 'Side'], ['view:chase', 'Behind'], ['view:chart', 'Chart']],
    x: 'Order for the exam: which area, which number, which corrections, which level.',
    q: { q: 'Which statement is correct?', a: ['The Grid MORA is valid also away from airways', 'The MEA is valid 10 NM beside the airway', 'The MOCA assures VOR reception everywhere', 'The MAA is the lowest usable altitude'], c: 0, why: 'The Grid MORA covers the whole field. MEA and MOCA belong to the airway segment, MAA is an upper limit.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'mindesthoehen', open: setupLesson, act, isActive: lesActive, after: lesAfter }); }
function needNow() { return plan({ route: S.mode === 'direct' ? 'direct' : S.mode === 'w47' ? 'W47' : 'W12', by: 'mea', qnh: S.qnh, dT: S.dT, ws: S.ws, fl: S.fl }); }
function lesVal(k) {
  const a = S.ac, m = minsAt(FL.r, a.seg, a.x, a.z);
  switch (k) {
    case 'ft': return ft(a.ft); case 'ind': return ft(a.ind); case 'mea': return m.mea ? al(m.mea) : '–'; case 'grid': return m.grid ? al(m.grid) : '–';
    case 'tune': return RX.v || '–'; case 'rneed': return RX.need > 30000 ? 'more than 30,000 ft' : f100(RX.need) + ' ft'; case 'rok': return RX.ok ? 'signal received' : 'no signal';
    case 'grad': return S.grad; case 'engl': { let i = 0; while (i < FL.n - 1 && FL.SEG[i] < 2) i++; return ft(FL.IND[i]) + (FL.IND[i] >= 12500 ? ', enough' : ', too low'); }
    case 'hit': return FL.hit >= 0 ? 'into the Monte Rosa massif' : a.ft >= m.grid ? 'clear of all terrain' : 'below the Grid MORA';
    case 'qnh': return S.qnh + ' hPa'; case 'dt': return S.dT ? 'ISA ' + (S.dT < 0 ? '−' : '+') + Math.abs(S.dT) + ' °C' : 'exactly ISA'; case 'ws': return S.ws ? S.ws + ' kt' : '0 kt'; case 'we': return ft(windErr(S.ws));
    case 'need': return ft(needNow().need); case 'fluse': return 'FL' + needNow().fl; case 'tgt': return al(depTarget({ d: Math.max(a.d, S.at) }, S.use));
  }
  return '';
}
function lesAfter() { $$('#lessons [data-v]').forEach(e => { const v = String(lesVal(e.dataset.v)); if (e.textContent !== v) e.textContent = v; }); }
const DEF = { mode: 'cruise', alt: 13000, fl: false, qnh: 1013, dT: 0, ws: 0, grad: 250, hold: false, at: 30, use: 'route', L: '', sel: '', tune: '', taws: false, cloud: false, fly: true, rate: 10, play: true };
let chartAt = null;
function setupLesson(k) {
  if (k < 0) return; const s = lessonItems[k].set || {}; quizOff(); Object.assign(S, DEF); for (const n of Object.keys(DEF)) if (s[n] !== undefined) S[n] = s[n];
  chartAt = s.chart || null; startAt(s.from || 0); changedSel(); go(s.view || 'over'); syncUi(); if (chartAt) chartPick(chartAt.k0, chartAt.id);
}
function chartPick(k, id) { const o = k === 'seg' || k === 'cell' ? null : k === 'fix' || k === 'vor' ? P[id] : undefined; if (o === null) { const i = selInfo(id); KARTE.pick(k, i.k === 's' ? i.s : i.c); } else KARTE.pick(k, o); }
function startAt(d) { flight(); S.from = d; S.t = clamp(tAt(d), 0, Math.max(0, flEnd() - 1)); S.wait = 0; S.said = {}; callT = 0; acUpdate(); }
// Ein Wert geändert: Flug neu rechnen, an derselben Stelle weiter
function re(k, v) { S[k] = v; const d = S.ac.d; flight(); if (FL.hit >= 0 || k === 'grad' || k === 'hold' || k === 'at' || k === 'use' || S.t >= flEnd() - 2) startAt(S.from); else { S.t = tAt(Math.min(d, FL.D[FL.n - 1])); S.said = {}; callT = 0; acUpdate(); } S.play = true; }
// Knöpfe: «view:…», «sel:…», «tune:…», «alt:ft», «qnh:…», «dT:…», «ws:…», «day:qnh,dT», «grad:…», «hold:0|1», «at:NM», «use:route|grid», «from:NM», «cloud|taws|fl:0|1», «pick:…»
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v;
  if (k === 'view') { if (v === 'chart' && !chartAt) KARTE.open(); go(v); syncUi(); return; }
  if (k === 'sel') { S.sel = v; if (v[0] === 'm') S.L = 'msa'; else if (v[0] === 'c') S.L = 'grid'; changedSel(); if (S.view === 'seg' || S.view === 'over' && v[0] === 'm') go('seg'); }
  else if (k === 'pick') { if (S.view !== 'chart') go('chart'); const p = v.split(':'); if (p[0] === 's') chartPick('seg', v); else if (p[0] === 'c') chartPick('cell', v); else chartPick(p[0], p[1]); }
  else if (k === 'all3d') { S.L = 'moca mea mora grid'; S.sel = 's:W12:2'; changedSel(); go('seg'); }
  else if (k === 'from') { startAt(n); S.play = true; go(S.view); }
  else if (k === 'day') { const [q, d] = v.split(',').map(Number); S.qnh = q; re('dT', d); }
  else if (k === 'cloud' || k === 'taws') S[k] = n === 1; else if (k === 'fl' || k === 'hold') re(k, n === 1); else if (k === 'tune') S.tune = v; else re(k, k === 'use' ? v : n);
  syncUi();
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v; if (k === 'pick') return KARTE.picked === v; if (k === 'all3d') return S.view === 'seg' && S.L.split(' ').length === 4;
  if (k === 'day') { const [q, d] = v.split(',').map(Number); return S.qnh === q && S.dT === d; } if (['view', 'sel', 'tune', 'use'].includes(k)) return S[k] === v; if (['cloud', 'taws', 'fl', 'hold'].includes(k)) return S[k] === (n === 1); return S[k] === n;
}
