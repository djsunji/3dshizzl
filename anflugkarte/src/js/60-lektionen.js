// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» wählt das Kartenzeichen (item), den Flug, die Stelle (at) und die Ansicht.
// Inhalt nach den EASA-Lernzielen 033 (Anflugkarten lesen), dazu 062 und 010. Zahlen aus dem Flug: <span data-v="…">, siehe lesVal.
const LESSONS = [
  { g: 'Heading and briefing strip' },
  { t: 'One sheet, five parts', s: 'Where to look for what',
    set: { item: '', view: 'over', show: ['path', 'fix'], at: 'sorux', rate: 10 }, labels: ['SORUX', 'NEBAR', 'Bern-Belp'],
    b: `<p>An approach chart describes one flight: from the first fix to the runway, or away from it again. On the left is the chart, on the right the same thing in the real landscape around Bern. The E195-E2 flies it, and you see it on the chart as well.</p>
<ul><li><b>Briefing strip</b>: what you set and say before the approach.</li><li><b>Plan view</b>: from above.</li><li><b>Profile view</b>: from the side.</li><li><b>Minima</b>: how low you may go.</li><li><b>Missed approach</b>: what you do if you see nothing.</li></ul>`,
    acts: [['item:freq', 'Briefing strip'], ['item:arc', 'Plan view'], ['item:gp', 'Profile view'], ['item:da', 'Minima'], ['item:matext', 'Missed approach'], ['view:over', 'Whole flight']],
    x: 'Every publisher draws a little differently, but the parts and their order are nearly the same. This chart is invented: it is for learning, never for flying.',
    q: { q: 'Where on the chart do you find the altitude for crossing the final approach fix?', a: ['In the profile view', 'In the minima table', 'In the MSA circle', 'In the communication row'], c: 0, why: 'The profile shows altitudes and distances from the side. The briefing strip repeats the most important one.' } },
  { t: 'The right chart?', s: 'Title, category, date', set: { item: 'title' }, labels: ['Localizer', 'Glide path'],
    b: `<p><b>ILS or LOC RWY 14</b>: two approaches on one sheet. Blue is the localizer (left and right), green the glide path (up and down). If the glide path fails, you go on with the LOC and its own minima.</p>
<ul><li>Check aerodrome, runway, category and date before anything else.</li><li>A letter such as <b>ILS Z</b> and <b>ILS Y</b> means there are several approaches of the same kind to one runway.</li></ul>`,
    acts: [['item:title', 'Title'], ['show:loc', 'Localizer only'], ['show:loc,gp', 'Localizer and glide path'], ['item:comm', 'Frequencies']],
    x: 'The title names the guidance for the final approach. Extra equipment (here DME) stands in the notes.',
    q: { q: 'During the briefing, NOTAM says «GP RWY 14 U/S». Can you use this chart?', a: ['Yes, as LOC approach with LOC minima', 'No, it is an ILS chart', 'Yes, with ILS minima', 'Only for circling'], c: 0, why: 'That is why the chart is called «ILS or LOC». The higher LOC minima apply.' } },
  { t: 'Frequency and course', s: 'What you set', set: { item: 'freq', at: 11, play: true, rate: 4 }, labels: ['Localizer', 'Glide path'],
    b: `<p>The localizer of runway 14 sends on <b>${PR.freq}</b> with the identifier <b>${PR.id}</b>. It marks a plane that stands upright on the centre line. The course to set is <b>${CRS}°</b>.</p>
<ul><li>Tune, <b>identify</b>, set the course, check.</li><li>The glide path and the DME come with the localizer frequency. You do not tune them separately.</li><li>The DME here reads zero at the threshold.</li></ul>`,
    acts: [['item:freq', 'Frequency'], ['item:course', 'Course'], ['item:locsym', 'In the plan view'], ['view:pilot', 'From the cockpit']],
    x: 'An ILS paired with a DME often reads zero at the threshold, not at the antenna. The chart says so.',
    q: { q: 'Which value do you set on the course selector?', a: ['The magnetic final approach course, 137°', 'The true track, 140°', 'The wind-corrected heading', 'The runway number, 140'], c: 0, why: 'Courses on the chart are magnetic. The localizer shows your deviation from it.' } },
  { t: 'Altitude and (height)', s: 'Why two numbers', set: { item: 'elev' }, labels: ['Aerodrome elevation', 'Threshold elevation'],
    b: `<p>The chart shows two elevations: the <b>aerodrome elevation</b> of ${fmt(PR.adElev)} ft (highest point of the landing area) and the <b>threshold elevation</b> of ${fmt(PR.thr)} ft. From them come the numbers in brackets.</p>
<ul><li><b>4500'</b> is an <b>altitude</b>: above mean sea level, altimeter on QNH.</li><li><b>(2840')</b> is a <b>height</b>: above the threshold. 4,500 − 1,660 = 2,840 ft.</li><li>The radio altimeter shows neither: it measures the ground directly below you.</li></ul>`,
    acts: [['item:elev', 'Elevations'], ['item:gpint', "4500' (2840')"], ['item:dah', "1950' (290')"]],
    x: 'With QNH set you fly the numbers outside the brackets. Letters: DA and MDA are altitudes, DH and MDH are heights.',
    q: { q: 'MDA is 2,250 ft, threshold elevation 1,660 ft. What is the MDH?', a: ['590 ft', '576 ft', '3,910 ft', '2,250 ft'], c: 0, why: '2,250 − 1,660 = 590 ft.' } },
  { t: 'Minimum sector altitude', s: 'Three slices, three heights', set: { item: 'msa', msa: -1 }, labels: ['14,300 ft', '6,400 ft', '9,900 ft'],
    b: `<p>The circle has a radius of <b>25 NM</b>. In the south-east stand the Bernese Alps, so that slice is at <b>14,300 ft</b>. In the north the Jura is lower: <b>6,400 ft</b>.</p>
<ul><li>Each slice lies at least <b>984 ft</b> above the highest ground in it, and also covers a border of 5 NM around it.</li><li>The bearings are magnetic and point <b>to</b> the station. From the south you fly «north»: bearing about 360°.</li></ul>`,
    acts: [['msa:0', 'North'], ['msa:1', 'South-east'], ['msa:2', 'South-west'], ['msa:-1', 'All three'], ['view:over', 'From further away'], ['item:msa', 'Whole circle']],
    x: 'Typical trap: you are on radial 150 (south-east). The bearing TO the station is 330°. Read the circle with 330, not with 150.',
    q: { q: 'You are on radial 120 of the station. Which bearing do you use to read the MSA?', a: ['300°', '120°', '030°', '210°'], c: 0, why: '120 + 180 = 300°. On this chart: the 14,300 ft sector.' } },
  { g: 'Plan view' },
  { t: 'North up, courses magnetic', s: 'Two norths on one sheet', set: { item: 'north' }, labels: ['True north', 'Magnetic north', 'Runway'],
    b: `<p>The top of the plan view is <b>true</b> north. But 137° is a <b>magnetic</b> course. Variation here is ${VAR}° east, so magnetic north lies 3° to the right of true north.</p>
<ul><li>True track = 137 + 3 = <b>140°</b>.</li><li>«Variation east, magnetic least»: the magnetic value is the smaller one.</li><li>The scale bar tells you the distances. Not every chart is drawn to scale everywhere: look for «not to scale».</li></ul>`,
    acts: [['item:north', 'North arrows'], ['item:course', 'Final course'], ['view:plan', 'Whole plan view']],
    x: 'Only in polar regions may charts use true or grid courses, and then they say so.',
    q: { q: 'A chart shows a course of 268°, variation 4° W. What is the true track?', a: ['264°', '272°', '268°', '260°'], c: 0, why: 'Variation west, magnetic best: true = 268 − 4 = 264°.' } },
  { t: 'Where the approach begins', s: 'Initial approach fixes', set: { item: 'sorux', at: 'start', play: true, rate: 4 }, labels: ['SORUX', 'NEBAR', 'E195-E2'],
    b: `<p>(IAF) marks an <b>initial approach fix</b>. This chart has two: <b>SORUX</b> at the end of the arrival from the north-east, and <b>NEBAR</b> with the holding pattern.</p>
<ul><li>SORUX is fixed by two values: radial 047 and 12 DME.</li><li>From an IAF you may descend to the altitudes of the approach, once cleared for it.</li></ul>`,
    acts: [['item:sorux', 'SORUX'], ['item:hold', 'Hold at NEBAR'], ['route:arc', 'Fly from SORUX'], ['route:hold', 'Fly from the hold']],
    x: 'Order of the segments: arrival, initial (from IAF), intermediate (from IF), final (from FAF or FAP), missed approach (from MAPt).',
    q: { q: 'Which segment begins at the IAF?', a: ['The initial segment', 'The intermediate segment', 'The final segment', 'The missed approach'], c: 0, why: 'IAF = initial approach fix.' } },
  { t: 'The DME arc', s: 'A circle around the station', set: { item: 'arc', at: 'sorux', play: true, rate: 8 }, labels: ['12 DME', 'SORUX', 'NEBAR'],
    b: `<p>From SORUX the aircraft follows a circle with <b>12 NM</b> around the DME at <b>5,000 ft</b> or above. The station stays at the left wing tip. Distance now: <b><span data-v="dme"></span></b>.</p>
<ul><li>DME reads more than 12: turn a little towards the station. Less than 12: a little away.</li><li>Wind: the station moves ahead of or behind the wing tip.</li><li>The arc saves a procedure turn: you arrive on the final course already lined up.</li></ul>`,
    acts: [['item:arc', 'Arc'], ['view:plan', 'From above'], ['view:chase', 'Behind the aircraft'], ['view:pilot', 'Cockpit']],
    x: 'The altitude on the arc protects a strip on both sides, not the whole circle. Inside the arc other minimum altitudes apply.',
    q: { q: 'You fly the arc anticlockwise in still air. The station is …', a: ['at your left wing tip', 'at your right wing tip', 'straight ahead', 'behind you'], c: 0, why: 'Anticlockwise means turning left, so the centre lies to the left.' } },
  { t: 'Lead radial', s: 'Turn before you are there', set: { item: 'lead', at: 'lead-20', play: true, rate: 4 }, labels: ['Lead radial', 'NEBAR'],
    b: `<p>From the arc to the final course the aircraft needs a turn of about 90°. If it waits for the localizer, it flies through it. That is why the chart prints <b>LR-${PR.lead}</b>, 7° before the final course.</p>
<ul><li>At 12 NM, one radial is 12 ÷ 60 = <b>0.2 NM</b> wide.</li><li>7 radials × 0.2 = <b>1.4 NM</b>: about the turn radius of an airliner at 210 kt.</li></ul>`,
    acts: [['at:lead-20', 'Before the lead radial'], ['item:lead', 'Lead radial'], ['view:plan', 'From above'], ['view:chase', 'Behind the aircraft']],
    x: '1 in 60 rule: 1° = 1 NM at 60 NM. Width of a radial = distance ÷ 60.',
    q: { q: 'Arc at 15 DME, you need 1.5 NM of lead. How many radials is that?', a: ['6', '1.5', '15', '4'], c: 0, why: '15 ÷ 60 = 0.25 NM per radial. 1.5 ÷ 0.25 = 6 radials.' } },
  { t: 'Holding on the chart', s: 'Direction, time, altitude', set: { item: 'hold', route: 'hold', at: 'hold', play: true, rate: 8 }, labels: ['Holding pattern', 'NEBAR'],
    b: `<p>The racetrack at NEBAR: inbound <b>137°</b>, outbound <b>317°</b>, right turns, one minute, not below <b>6,000 ft</b> (MHA). It lies exactly on the final course, so you leave it straight into the approach.</p>
<ul><li>You descend in the hold to 4,500 ft only when cleared for the approach.</li><li>The missed approach leads back here.</li></ul>`,
    acts: [['item:hold', 'Pattern'], ['view:plan', 'From above'], ['view:chase', 'Behind the aircraft'], ['item:nebar', 'NEBAR']],
    x: 'How to enter a hold is shown in the model «Instrument Procedures». On the chart you read: fix, inbound course, turn direction, time or distance, altitude, speed.',
    q: { q: 'No turn direction or time is mentioned. What is standard up to 14,000 ft?', a: ['Right turns, 1 minute', 'Left turns, 1 minute', 'Right turns, 1.5 minutes', 'Left turns, 2 minutes'], c: 0, why: 'Right turns; 1 minute outbound up to 14,000 ft, 1.5 minutes above.' } },
  { t: 'Terrain on the chart', s: 'What the brown means', set: { item: 'spot' }, labels: ['Highest spot'],
    b: `<p>The plan view shows ground in brown steps and single <b>spot heights</b>. The big arrow marks the highest one: <b>${fmt(SPOTS[0].ft)} ft</b>. Now compare with the landscape.</p>
<ul><li>The arrow counts only for the area <b>on the plan view</b>.</li><li>The Alps, 13,000 ft high, begin just south of the lower edge. On this view you do not see them, in the MSA circle you do.</li><li>No spot height does not mean flat ground.</li></ul>`,
    acts: [['item:spot', 'Spot heights'], ['item:msa', 'Compare: MSA'], ['view:over', 'Whole flight'], ['high:4500', 'What is above 4,500 ft?'], ['high:3000', 'What is above 3,000 ft?']],
    x: 'You cannot work out your own minimum altitude from spot heights. Use the published altitudes, the MSA or a radar vector.',
    q: { q: 'What does the highest spot height of the plan view tell you?', a: ['The highest point shown within the plan view', 'The highest obstacle within 25 NM', 'The minimum altitude for the approach', 'The aerodrome elevation'], c: 0, why: 'Only within the frame of the drawing. For 25 NM there is the MSA.' } },
  { g: 'Profile view' },
  { t: 'FAF or FAP', s: 'Where the final descent begins', set: { item: 'faf', at: 10.2, play: true, rate: 2 }, labels: ['FAF D8.8', 'NEBAR', 'Glide path'],
    b: `<p>After NEBAR the aircraft levels off at <b>4,500 ft</b> and meets the glide path from <b>below</b>, at D8.8. Distance: <b><span data-v="dme"></span></b>, altitude <b><span data-v="alt"></span></b>.</p>
<ul><li><b>ILS</b>: this point is the <b>FAP</b>. Fly down when the glide path is alive, not at the DME.</li><li><b>LOC</b>: this point is the <b>FAF</b>. Begin the descent at D8.8.</li><li>Check: glide path crossed at 4,500 ft and D8.8? Then altimeter setting and glide path are plausible.</li></ul>`,
    acts: [['at:10.2', 'Before D8.8'], ['item:faf', 'FAF'], ['view:side', 'Side'], ['view:chase', 'Behind the aircraft']],
    x: 'Always capture the glide path from below. False glide paths lie above the real one, at about 9° for a 3° ILS.',
    q: { q: 'You cross D8.8 on the glide path, but your altimeter shows 4,000 ft. What do you suspect first?', a: ['A wrong altimeter setting', 'A strong tailwind', 'A wrong course', 'Too much speed'], c: 0, why: '500 ft too low on the right glide path: most likely QNH is not set correctly. Stop the descent and check.' } },
  { t: 'Altitude against DME', s: 'Your ladder to the runway', set: { item: 'dmetab', app: 'loc', at: 8.5, play: true, rate: 3 }, labels: ['6 DME', '4 DME', '2 DME'],
    b: `<p>The table gives one altitude for each mile. Now: <b><span data-v="dme"></span></b>. The table says <b><span data-v="tab"></span></b>, you have <b><span data-v="alt"></span></b>.</p>
<ul><li>From one mile to the next: <b>about 320 ft</b>.</li><li>In your head: distance × 300 plus the threshold elevation is a little low, but close.</li><li>Too high? Increase the rate a little. Never dive.</li></ul>`,
    acts: [['at:8.5', 'From D8.5'], ['at:4.4', 'From D4.4'], ['item:gstab', 'Rate of descent'], ['view:side', 'Side'], ['view:chase', 'Behind the aircraft']],
    x: 'On an ILS the same numbers serve as a cross-check. A deviation at every mile by the same amount points to the altimeter setting.',
    q: { q: '3° glide path, threshold elevation 1,660 ft, RDH 50 ft. Altitude at 5 NM, about?', a: ['3,300 ft', '1,590 ft', '4,250 ft', '2,500 ft'], c: 0, why: '5 × 318 = 1,590 ft, plus 50 and 1,660 = 3,300 ft.' } },
  { t: 'The step-down fix', s: 'A hill decides', set: { item: 'sdf', app: 'loc' }, labels: ['Step-down fix', 'Hill before D5', 'FAF D8.8'],
    b: `<p>On the LOC nobody shows you the vertical path. The chart gives limits: not below <b>3,000 ft</b> until <b>D5.0</b>, then down to the MDA of 2,250 ft. The reason is the hill of <b>${f10(OB.step.ft)} ft</b> before the fix.</p>
<ul><li>${f10(OB.step.ft)} + 246 ft clearance, rounded up = <b>3,000 ft</b>.</li><li>Without this fix the MDA for the whole final would be 3,000 ft: 1,340 ft above the runway.</li></ul>`,
    acts: [['item:sdf', 'Step-down fix'], ['item:mda', 'After D5'], ['high:2750', 'Ground above 2,750 ft'], ['view:chase', 'Behind the aircraft']],
    x: 'If you cannot identify the step-down fix (for example DME out), you must not go below the altitude before it. Here the chart says «DME required» anyway.',
    q: { q: 'LOC approach, DME 6.0. What is your lowest permitted altitude?', a: ['3,000 ft', '2,250 ft', '4,500 ft', '1,950 ft'], c: 0, why: 'Until D5.0 the limit is 3,000 ft.' } },
  { t: 'Steps or one smooth line', s: 'Dive and drive against CDFA', set: { item: 'gp', app: 'loc', tech: 'step', end: 'ga', at: 9.4, play: true, rate: 4, show: ['steps', 'path', 'fix'] }, labels: ['3,000 ft', '2,250 ft', 'E195-E2'],
    b: `<p>Both ways respect the limits. In <b>steps</b> the aircraft drops to each minimum and levels off: engines up and down, low for a long time. The <b>CDFA</b> (continuous descent final approach) is one line from D8.8 to the runway, like an ILS.</p>
<ul><li>CDFA: same rate, same pitch, stable early.</li><li>No level flight at the MDA: at the MDA you see the runway or you go around.</li><li>Commercial operators in Europe fly CDFA as standard.</li></ul>`,
    acts: [['tech:step', 'Steps'], ['tech:cdfa', 'CDFA'], ['view:side', 'Side'], ['view:chase', 'Behind the aircraft']],
    x: 'If you fly CDFA with an MDA, start the go-around so early that you do not sink below the MDA. Many operators add a margin for that.',
    q: { q: 'What is the main safety advantage of a CDFA?', a: ['A stable approach without low level flight', 'Lower minima in every case', 'No need for a missed approach', 'A shorter landing distance'], c: 0, why: 'Many accidents happened in the level parts of non-precision approaches.' } },
  { t: 'Missed approach point', s: 'Line or altitude', set: { item: 'mapt', app: 'loc', end: 'ga', at: 2.8, play: true, rate: 2 }, labels: ['MAPt D1.0', 'MDA'],
    b: `<p><b>LOC</b>: the MAPt is a place, <b>D1.0</b>. There you must go around at the latest. <b>ILS</b>: the point is where the glide path meets your <b>DA</b>, here ${sDA.toFixed(1)} NM before the threshold.</p>
<ul><li>At D1.0 at the MDA you are ${f10(MIN.C.mda - gpAlt(1))} ft above the 3° path: too high for a normal landing.</li><li>So the sensible place to decide is earlier: on the 3° path you reach 2,250 ft at <b>D${gpDist(MIN.C.mda).toFixed(1)}</b>.</li></ul>`,
    acts: [['end:ga', 'LOC, go-around at D1.0'], ['app:ils', 'ILS, go-around at the DA'], ['view:side', 'Side'], ['item:mapt', 'MAPt'], ['view:chase', 'Behind the aircraft']],
    x: 'If you go around before the MAPt: climb at once, but fly on to the MAPt before you turn.',
    q: { q: 'You reach the MDA at D1.7 and see nothing. You are allowed to …', a: ['stay at the MDA until D1.0, then go around', 'descend to 1,950 ft', 'turn left at once', 'descend until D1.0'], c: 0, why: 'By rule you may stay level until the MAPt. With CDFA you go around right away, but still turn only after the MAPt.' } },
  { t: 'Over the threshold', s: 'RDH and lights', set: { item: 'rdh', at: 0.55, play: true, rate: 1 }, labels: ['50 ft'],
    b: `<p><b>RDH 50'</b>: the glide path crosses the threshold at 50 ft. This height keeps the main wheels clear of the ground before the runway and defines where you touch down.</p>
<ul><li>50 ft ÷ tan 3° = about <b>950 ft (290 m)</b>: there the glide path meets the runway.</li><li>The glide path antenna sits higher in the aircraft than the wheels. The wheels cross lower than 50 ft.</li><li>The box beside it shows what you will see: 720 m of approach lights and a PAPI at 3.0°.</li></ul>`,
    acts: [['item:rdh', 'Threshold'], ['item:lights', 'Lights'], ['at:0.9', 'Again'], ['view:pilot', 'Cockpit']],
    x: 'PAPI: two white, two red = on the path. Check on the chart whether PAPI and glide path have the same angle.',
    q: { q: 'What is the RDH?', a: ['Height of the glide path over the threshold', 'Radio height at the FAF', 'Height of the approach lights', 'Lowest height for a go-around'], c: 0, why: 'Reference datum height, normally 50 ft.' } },
  { t: 'Rate and time', s: 'Ground speed is the key', set: { item: 'gstab', gs: 140, app: 'loc', at: 8.8, play: true, rate: 4 }, labels: ['FAF D8.8', 'MAPt D1.0'],
    b: `<p>With <b><span data-v="gs"></span></b> ground speed you need <b><span data-v="rod"></span></b> to stay on 3°, and <b><span data-v="tm"></span></b> from D8.8 to D1.0.</p>
<ul><li>Rate of descent = ground speed × 5, plus a little.</li><li>Tailwind: more ground speed, higher rate, less time.</li><li>The time is a back-up only if the chart gives it. Start the stopwatch at the FAF.</li></ul>`,
    acts: [['gs:110', '110 kt'], ['gs:130', '130 kt'], ['gs:140', '140 kt'], ['gs:170', '170 kt']],
    x: 'IAS is not ground speed. Example: VAT 131 kt, tailwind 10 kt, TAS about 134 kt: use 144 kt.',
    q: { q: 'TAS 135 kt, headwind 15 kt, 3° glide path. Rate of descent?', a: ['About 640 ft/min', 'About 800 ft/min', 'About 720 ft/min', 'About 450 ft/min'], c: 0, why: 'Ground speed 120 kt × 5.3 = 637 ft/min.' } },
  { g: 'Minima' },
  { t: 'Which line is mine?', s: 'Approach category', set: { item: 'cat' }, labels: ['DA'],
    b: `<p>The category comes from <b>VAT</b>, the speed over the threshold at maximum landing mass: 1.3 × VS0 or 1.23 × VS1g. The model uses 131 kt for the E195-E2: <b>category C</b>.</p>
<table class="res"><tr><td>A</td><td>below 91 kt</td></tr><tr><td>B</td><td>91 to 120 kt</td></tr><tr><td>C</td><td>121 to 140 kt</td></tr><tr><td>D</td><td>141 to 165 kt</td></tr></table>
<ul><li>Look how the DA rises from A to D: a faster aircraft loses more height until it climbs again.</li></ul>`,
    acts: [['cat:A', 'A: 1,930 ft'], ['cat:B', 'B: 1,950 ft'], ['cat:C', 'C: 1,950 ft'], ['cat:D', 'D: 1,970 ft']],
    x: 'The category does not change when you are light on the day. But if you fly the approach faster than the range of your category, use the minima of the next one.',
    q: { q: 'VAT at maximum landing mass is 121 kt. Today you are light and fly 115 kt. Which category?', a: ['C', 'B', 'A', 'D'], c: 0, why: 'The certified value at maximum landing mass counts: 121 kt is C.' } },
  { t: 'DA against MDA', s: 'Decide or do not go below', set: { item: 'da', at: 1.7, end: 'ga', play: true, rate: 1, show: ['da', 'gp', 'mda', 'path'] }, labels: ['DA', 'MDA'],
    b: `<p>Red plate: ILS <b>DA ${fmt(MIN.C.da)} ft</b>. Amber plate: LOC <b>MDA ${fmt(MIN.C.mda)} ft</b>. At the DA you decide while descending. The go-around may dip below it: the ${HL.C} ft for this are already in the number.</p>
<ul><li>DA here: obstacle ${fmt(PR.obs)} ft + height loss ${HL.C} ft (C) = <b>${fmt(MIN.C.da)} ft</b>.</li><li>MDA: highest obstacle ${f10(OB.fin.ft)} ft + 246 ft, rounded up = <b>${fmt(MIN.C.mda)} ft</b>. Nothing is included for dipping below.</li></ul>`,
    acts: [['at:1.7', 'Go-around at the DA'], ['item:da', 'DA'], ['item:mda', 'MDA'], ['view:side', 'Side'], ['view:pilot', 'Cockpit']],
    x: 'The OCA(H) is the pure obstacle value of the procedure. The operator may only go up from it: the DH is never lower than the OCH, and never lower than 200 ft for CAT I.',
    q: { q: 'OCH for your category is 290 ft, the system minimum of the ILS CAT I is 200 ft. Your DH is at least …', a: ['290 ft', '200 ft', '490 ft', '245 ft'], c: 0, why: 'The higher of the two counts.' } },
  { t: 'RVR and approach lights', s: 'How far you must see', set: { item: 'rvr', cat: 'C' }, labels: ['Line of sight', 'DA'],
    b: `<p>At ${fmt(MIN.C.da)} ft you are still <b>${f10(sDA * 1852)} m</b> before the threshold. The green line is <b>${MIN.C.r.full} m</b> long: far enough to see part of the approach lights. That is why ${MIN.C.r.full} m RVR is enough.</p>
<ul><li>Lights out: nothing to see before the threshold. You need <b>${fmt(MIN.C.r.out)} m</b>.</li><li>LOC: higher minimum, further away, so <b>${fmt(MIN.C.m.full)} m</b>.</li><li>FALS = full system, 720 m or more.</li></ul>`,
    acts: [['item:rvr', 'Line of sight'], ['item:lights', 'Lights'], ['wx:above', 'Cockpit in low cloud'], ['item:mda', 'LOC minima']],
    x: 'Reported RVR below the minimum: you may fly to 1,000 ft above the aerodrome, but not begin the last part. If RVR drops after that, you may continue to the DA.',
    q: { q: 'NOTAM: approach lights RWY 14 out of service. ILS category C. Which RVR do you need?', a: ['1,400 m', '650 m', '2,000 m', '2,400 m'], c: 0, why: 'Column «ALS out» for the ILS, line C: 1,400 m.' } },
  { t: 'Circle to land', s: 'Another runway, higher minima', set: { item: 'circ', cat: 'C' }, labels: ['Circling area', 'Not allowed'],
    b: `<p>With circling minima you come in on runway 14 and land on 32. The <b>circling area</b> grows with the category: here <b><span data-v="cr"></span></b> around each threshold, MDA <b><span data-v="cm"></span></b>.</p>
<ul><li>Red strip: <b>not allowed</b> southwest of the runway. There the hills rise close to the aerodrome.</li><li>The height in brackets now counts from the aerodrome elevation.</li><li>You must keep the runway in sight all the time.</li></ul>`,
    acts: [['cat:A', 'Category A'], ['cat:B', 'Category B'], ['cat:C', 'Category C'], ['cat:D', 'Category D'], ['high:3000', 'Ground above 3,000 ft']],
    x: 'Clearance over obstacles in the area: 295 ft for A and B, 394 ft for C and D. Lose sight of the runway: climb, turn towards the runway, then follow the missed approach.',
    q: { q: 'Why may the area southwest of the runway not be used here?', a: ['High ground close to the runway', 'Noise abatement', 'Lack of radio contact', 'The sun'], c: 0, why: 'If one side is excluded, its obstacles do not count for the MDA. In return you must not fly there.' } },
  { g: 'Missed approach and flying it' },
  { t: 'Missed approach', s: 'Text, line and pictures', set: { item: 'matext', end: 'ga', at: 'ga-15', play: true, rate: 5 }, labels: ['Turn at 2,300 ft', 'NEBAR', 'E195-E2'],
    b: `<p>The same instruction stands on the chart three times: as <b>text</b>, as a <b>dashed line</b> and as <b>pictures</b>. Straight ahead to 2,300 ft, left turn to NEBAR, 6,000 ft, hold.</p>
<ul><li>At 2,300 ft you are turning, not at a place: with a good climb you turn earlier.</li><li>South and southwest the ground rises. The left turn leads you over the Aare valley to the north.</li><li>«MAX 185 KIAS» keeps the turn small.</li></ul>`,
    acts: [['at:ga-15', 'From the go-around'], ['item:malt', 'Dashed line'], ['item:maicon', 'Pictures'], ['view:chase', 'Behind the aircraft'], ['view:plan', 'From above']],
    x: 'Brief it before the approach, first the first three things: pitch and power, altitude, turn.',
    q: { q: 'Your aircraft climbs very well. When do you begin the left turn?', a: ['On reaching 2,300 ft, not before the MAPt', 'Only at the end of the runway', 'At 6,000 ft', 'Immediately at the DA'], c: 0, why: 'It is a turn at an altitude. But never before the missed approach point.' } },
  { t: 'Climb gradient 4 %', s: 'When 2.5 % is not enough', set: { item: 'notes', show: ['ma', 'ma25', 'fix'], foc: 'grad' }, labels: ['4.0 %', '2.5 %', 'Too close to the ground'],
    b: `<p>Normally a missed approach is protected with <b>2.5 %</b>. Here that line (amber) runs into the hills, red where the clearance is gone. With <b>4.0 %</b> (green) it stays free. So the chart demands 4.0 %.</p>
<ul><li>4.0 % = <b>243 ft per NM</b>.</li><li>At 160 kt ground speed: 243 × 160 ÷ 60 = <b>650 ft/min</b>.</li><li>Can you do that with one engine? Check it <b>before</b> the approach. If not: higher minima, less mass or another runway.</li></ul>`,
    acts: [['show:ma,ma25,fix', 'Both'], ['show:ma25', '2.5 % only'], ['show:ma', '4.0 % only'], ['view:foc', 'Back to the view']],
    x: 'ft/min = gradient in % × ground speed in kt (nearly exactly). 4 × 160 = 640 ft/min.',
    q: { q: 'Missed approach gradient 5 %, ground speed 150 kt. Rate of climb?', a: ['About 750 ft/min', 'About 500 ft/min', 'About 1,500 ft/min', 'About 300 ft/min'], c: 0, why: '5 × 150 = 750 ft/min.' } },
  { t: 'A very cold day', s: 'The altimeter lies', set: { item: 'dmetab', app: 'loc', oat: COLD, at: 8.6, play: true, rate: 3, show: ['cold', 'steps', 'obst'], foc: 'cold' }, labels: ['Indicated', 'True', 'Hill before D5'],
    b: `<p>It is <b>−25 °C</b> on the ground. Your altimeter shows the green line, but you really fly the <b>red</b> one. At D5.0 with 3,000 ft indicated you are only at <b>${f10(trueFt(3000, COLD))} ft</b>.</p>
<ul><li>Rule: <b>4 %</b> of the height above the aerodrome per 10 °C below ISA.</li><li>1,326 ft × 4 % × ${((isaT(PR.adElev) - COLD) / 10).toFixed(1)} = about <b>${f10(coldErr(3000, COLD))} ft</b> too low.</li><li>So add this correction to the published minimum altitudes, and also to the MDA and DA.</li></ul>`,
    acts: [['oat:-25', '−25 °C'], ['oat:15', '+15 °C'], ['item:sdf', 'Step-down fix'], ['view:chase', 'Behind the aircraft']],
    x: '«From high to low, look out below»: true for pressure and for temperature. The glide path of the ILS does not depend on temperature, but the altitude check at the FAP and the DA do.',
    q: { q: 'Height above the aerodrome 2,000 ft, temperature 30 °C below ISA. Correction, about?', a: ['240 ft', '60 ft', '600 ft', '24 ft'], c: 0, why: '4 % × 3 = 12 %. 12 % of 2,000 ft = 240 ft.' } },
  { t: 'Brief it, fly it', s: 'The whole chart in one flight', set: { item: '', view: 'chase', wx: 'above', end: 'land', at: 11.5, play: true, rate: 3, show: ['path'] }, labels: ['E195-E2'],
    b: `<p>Read the chart aloud like a crew: «<b>ILS 14</b>, chart 11-1. <b>110.10</b> identified, course <b>137</b>. Glide path at D8.8, <b>4,500</b>. Minimum <b>1,950</b>. MSA south-east <b>14,300</b>. Missed approach: straight ahead to <b>2,300</b>, left turn NEBAR, <b>6,000</b>, 4 %.» Cloud base today: 2,300 ft.</p>
<ul><li>Now: <b><span data-v="dme"></span></b> · <b><span data-v="alt"></span></b> · <b><span data-v="vs"></span></b></li><li>Compare with cloud below the minimum.</li></ul>`,
    acts: [['wx:above', 'Base above DA'], ['wx:below', 'Base below DA'], ['view:chase', 'Behind the aircraft'], ['view:pilot', 'Cockpit'], ['view:side', 'Side'], ['at:11.5', 'From NEBAR']],
    x: 'A good order for the briefing: chart and runway, navaids and course, FAF altitude, minima, missed approach, terrain. That is just the way the briefing strip is laid out.',
    q: { q: 'At 1,950 ft you see only cloud. What do you do?', a: ['Go around at once', 'Continue to 1,750 ft', 'Level off at 1,950 ft', 'Turn left immediately'], c: 0, why: 'DA = decision altitude. No visual reference: go around.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'anflugkarte', open: setupLesson, act, isActive: lesActive, after: lesAfter }); }
function lesVal(k) {
  const a = S.ac, d = dme(a.x, a.z), q = MIN[S.cat];
  switch (k) {
    case 'dme': return d.toFixed(1) + ' NM'; case 'alt': return f10(a.ind) + ' ft'; case 'vs': return Math.abs(a.vs) < 60 ? 'level' : f10(Math.abs(a.vs)) + ' ft/min ' + (a.vs > 0 ? 'up' : 'down');
    case 'tab': return a.ph !== 'nebar' && a.ph !== 'ga' ? '–' : d > PR.fap ? '4,500 ft' : f10(Math.max(PR.thr, gpAlt(d))) + ' ft';
    case 'gs': return S.gs + ' kt'; case 'rod': return f10(rod(S.gs)) + ' ft/min'; case 'tm': return mmss(tMapt(S.gs)) + ' min';
    case 'cr': return { A: '1.7', B: '2.7', C: '4.2', D: '5.3' }[S.cat] + ' NM'; case 'cm': return fmt(q.cda) + ' ft';
  }
  return '';
}
function lesAfter() { $$('#lessons [data-v]').forEach(e => { const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
const DEF = { app: 'ils', route: 'arc', end: 'land', tech: 'cdfa', grad: 10, wd: 140, ws: 0, oat: 15, base: 0, vis: 9, cat: 'C', item: '', show: [], gs: 140, msa: -1, high: 0, rate: 4, play: true, foc: '', wx: 'clear', capOn: false };
function setWx(w) { S.wx = w; if (w === 'clear') { S.base = 0; S.vis = 9; } else if (w === 'above') { S.base = 2300; S.vis = 4; S.end = 'land'; } else { S.base = 1850; S.vis = 1.2; S.end = 'ga'; } }
function startAt(m) { flight(); S.from = m; const q = typeof m === 'string' ? m.match(/^([a-z]+)([+-]\d+)?$/) : null; S.t = clamp((q ? timeAt(q[1]) : timeAt(+m)) + (q && q[2] ? +q[2] : 0), 0, flEnd() - 1); S.hold = 0; S.said = {}; callT = 0; acUpdate(); }
function pickItem(k, keep) { S.item = k; const it = ITEM[k]; if (!it) return; S.show = it.show.slice(); S.foc = k; S.high = 0; S.msa = -1; S.capOn = true; KARTE.aim(); KARTE.caption(); go('foc'); syncUi(); }
function setupLesson(k) {
  if (k < 0) return; const s = lessonItems[k].set || {}; quizOff(); Object.assign(S, DEF, { show: [] }); for (const n of Object.keys(DEF)) if (s[n] !== undefined && n !== 'wx') S[n] = s[n]; if (s.wx) setWx(s.wx);
  const it = ITEM[S.item]; if (it && !s.show) S.show = it.show.slice(); else S.show = (s.show || []).slice(); S.foc = s.foc || S.item; S.play = s.play !== undefined ? s.play : true; if (S.chart !== 'card') KARTE.mode('card');
  startAt(s.at !== undefined ? s.at : 'sorux'); KARTE.aim(); KARTE.caption(); go(s.view || (S.foc ? 'foc' : 'over')); syncUi();
}
// Ein Wert geändert: Flug neu rechnen und an derselben Stelle beginnen wie zuletzt
function re(k, v) { S[k] = v; startAt(S.from === undefined ? 'sorux' : S.from); S.play = true; go(S.view); }
// Knöpfe: view:…, item:Zeichen, show:Gruppe,…, at:NM vor der Schwelle oder Marke, app, route, end, tech, cat, gs, msa, high:ft (Gelände darüber rot), oat, wx
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v;
  if (k === 'view') go(v); else if (k === 'item') { pickItem(v); S.capOn = LES.current < 0; KARTE.caption(); }
  else if (k === 'show') { S.show = v.split(','); if (S.view !== 'foc') go('foc'); } else if (k === 'at') { startAt(isNaN(n) ? v : n); S.play = true; go(S.view === 'foc' || S.view === 'over' ? S.view : S.view); }
  else if (k === 'cat') S.cat = v; else if (k === 'gs') S.gs = n; else if (k === 'msa') { S.msa = n; if (S.view !== 'foc') { S.foc = 'msa'; go('foc'); } } else if (k === 'high') { S.high = S.high === n ? 0 : n; if (S.show.includes('msa')) S.show = ['spot', 'path']; }
  else if (k === 'wx') { setWx(v); S.show = ['path']; startAt(v === 'clear' ? 2.6 : 2.2); S.rate = 1; S.play = true; if (S.view !== 'pilot') go('pilot'); }
  else if (k === 'route') { S.route = v; startAt(v === 'hold' ? 'hold' : 'start'); S.show = v === 'hold' ? ['hold', 'fix', 'path'] : ['arc', 'fix', 'path']; S.play = true; go('over'); }
  else if (k === 'app') { S.app = v; S.end = 'ga'; re('app', v); } else if (k === 'end') { S.app = 'loc'; re('end', v); } else if (k === 'oat') { S.item = 'dmetab'; S.foc = 'cold'; S.show = n < 0 ? ['cold', 'steps', 'obst'] : ['gp', 'steps', 'obst']; S.view = 'foc'; KARTE.aim(); re('oat', n); } else re(k, isNaN(n) ? v : n);
  if (k === 'show' || k === 'msa') changed(); syncUi();
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v;
  if (k === 'item') return S.item === v && S.view === 'foc'; if (k === 'show') return S.show.join() === v; if (k === 'at') return String(S.from) === v; if (k === 'end') return S.app === 'loc' && S.end === v; if (k === 'app') return S.app === v;
  return isNaN(n) ? S[k] === v : S[k] === n;
}
