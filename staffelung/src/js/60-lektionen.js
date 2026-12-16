// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Teil, Fall, Werte, Zeit und Ansicht ein.
// Inhalt nach den EASA-Lernzielen 010 Air Law (ICAO Doc 4444 PANS-ATM: Kapitel 5 Staffelung ohne Radar, Kapitel 8 Radar,
// Kapitel 15 Ausweichen vor Wetter im Ozean) und 070 Operational Procedures (Nordatlantik, NAT Doc 007).
const LESSONS = [
  { g: 'The idea' },
  { t: 'Three ways to keep apart', s: 'Vertical, lateral, longitudinal',
    set: { mode: 'long', lc: 'time', gap: 10, dv: 0, fix: true, t: 120, view: 'side' },
    b: `<p>ATC separates IFR flights in one of three ways. <b>One</b> is enough at any moment:</p>
<ul><li><b>Vertical</b>: different levels, 1000 ft (2000 ft above FL410 or for non-RVSM aircraft). See the RVSM model.</li><li><b>Lateral</b>: different tracks, or different areas, far enough apart sideways.</li><li><b>Longitudinal</b>: on the same track one behind the other, a set time or distance apart.</li></ul><p>Here your A321neo follows a Boeing 777-9 on the same airway at FL350. The green band is the gap, the gate is the minimum ATC needs. Without radar (procedural control) the gap is huge: <b>10 minutes is about 78 NM</b>.</p>`,
    acts: [['view:side', 'From the side'], ['view:behind', 'Behind you'], ['view:top', 'From above']],
    x: 'Separation: vertical, lateral or longitudinal (time or distance). One form is enough. Procedural minima are far bigger than radar minima.',
    q: { q: 'Two IFR flights are on the same track and level, 10 minutes apart. Which kind of separation is provided?', a: ['Longitudinal', 'Lateral', 'Vertical', 'Composite'], c: 0, why: 'Same track, same level: only the distance along the track (time or NM) keeps them apart.' } },

  { g: 'Longitudinal, without radar' },
  { t: '15 minutes, or 10', s: 'Time on the same track',
    set: { mode: 'long', lc: 'time', gap: 15, dv: 0, fix: false, t: 60, view: 'side', tab: 'long' },
    b: `<p>Same level, same track, time-based (Doc 4444, 5.4.2.2):</p>
<ul><li><b>15 minutes</b> is the basic minimum.</li><li><b>10 minutes</b> when navigation aids allow frequent determination of position and speed.</li></ul><p>ATC compares the times at which the two aircraft report over the same point. The leader passes the reporting point at 0:00, you pass it 15 minutes later. With equal speed the gap stays the same.</p>`,
    acts: [['fix:0', '15 min: few fixes'], ['fix:1', '10 min: nav aids'], ['gap:10', 'Gap 10 min'], ['gap:8', 'Gap 8 min']],
    x: 'Time-based longitudinal, same track and level: 15 min; 10 min if navigation aids permit frequent determination of position and speed.',
    q: { q: 'Navigation aids permit frequent determination of position and speed. What is the time-based longitudinal minimum for aircraft at the same level on the same track?', a: ['10 minutes', '15 minutes', '5 minutes', '20 minutes'], c: 0, why: '15 min is the basic value; with frequent fixes from navigation aids it is 10 min.' } },
  { t: 'Faster in front: 5 or 3 minutes', s: 'Speed difference',
    set: { mode: 'long', lc: 'time', gap: 5, dv: 20, fix: true, t: 300, view: 'side', tab: 'long' },
    b: `<p>If the <b>preceding</b> aircraft is faster, the gap can only grow. Then less is needed, provided both have departed from the same aerodrome or passed the same reporting point:</p>
<ul><li><b>5 minutes</b> when the preceding aircraft is <b>20 kt or more faster</b> (true airspeed).</li><li><b>3 minutes</b> when it is <b>40 kt or more faster</b>.</li></ul><p>The 777 in front flies 20 kt faster than you. Watch the band grow.</p>`,
    acts: [['dv:20', '+20 kt: 5 min'], ['dv:40', '+40 kt: 3 min'], ['dv:-20', 'You are faster'], ['view:top', 'From above']],
    x: 'Time, same track: 5 min if the preceding aircraft is 20 kt or more faster; 3 min if 40 kt or more faster (after the same departure aerodrome or reporting point).',
    q: { q: 'The preceding aircraft maintains a true airspeed 40 kt faster than the succeeding one. Both passed the same reporting point. Minimum time-based separation?', a: ['3 minutes', '5 minutes', '10 minutes', '2 minutes'], c: 0, why: '20 kt faster: 5 min, 40 kt faster: 3 min.' } },
  { t: 'Faster behind', s: 'Separation erodes',
    set: { mode: 'long', lc: 'time', gap: 10, dv: -20, fix: true, t: 0, view: 'side', tab: 'long' },
    b: `<p>Now you are 20 kt faster than the 777. A time minimum alone is no longer enough: the gap shrinks every minute.</p>
<ul><li>Play to the end: after a few minutes the band turns red, separation is lost.</li><li>ATC must plan ahead: reduce your speed, give you another level, or stop you from catching up.</li><li>In the exam: the reduced minima (5 and 3 min) always need the <b>leader</b> to be faster, never the follower.</li></ul>`,
    acts: [['t:0', 'From the start'], ['dv:0', 'Same speed'], ['dv:-20', '20 kt faster behind']],
    x: 'If the following aircraft is faster, the gap closes: ATC must act before it falls below the minimum. Reduced minima need the preceding aircraft to be faster.',
    q: { q: 'Which statement about time-based longitudinal separation is correct?', a: ['The 5 min minimum needs the preceding aircraft to be at least 20 kt faster', 'The 5 min minimum needs the following aircraft to be at least 20 kt faster', 'Speed differences do not matter for time-based separation', 'A faster following aircraft allows 3 minutes'], c: 0, why: 'Only a faster leader guarantees a growing gap.' } },
  { t: 'Distance with DME', s: '20 NM, or 10',
    set: { mode: 'long', lc: 'dme', gap: 20, dv: 0, t: 120, view: 'side', tab: 'long' },
    b: `<p>Instead of time, ATC can use the distance both aircraft read from the <b>same on-track DME</b> (or GNSS), reported at the same time:</p>
<ul><li><b>20 NM</b> at the same level on the same track.</li><li><b>10 NM</b> when the preceding aircraft is <b>20 kt or more faster</b>.</li><li>Climbing or descending through each other's level on the same track: 10 NM.</li></ul><p>You are 10 NM from the DME, the 777 is 20 NM further out.</p>`,
    acts: [['dv:0', 'Same speed: 20 NM'], ['dv:20', '+20 kt: 10 NM'], ['gap:10', 'Gap 10 NM'], ['view:behind', 'Behind you']],
    x: 'DME (or GNSS) longitudinal, same level and track: 20 NM; 10 NM if the preceding aircraft is 20 kt or more faster. Both must use on-track DME stations.',
    q: { q: 'Two aircraft at the same level on the same track use the same on-track DME. The preceding one is 25 kt faster. Minimum?', a: ['10 NM', '20 NM', '5 NM', '15 NM'], c: 0, why: '20 NM, reduced to 10 NM when the leader is at least 20 kt faster.' } },
  { t: 'Mach number technique', s: '10 minutes down to 5',
    set: { mode: 'long', lc: 'mnt', gap: 10, dm: 0, t: 120, view: 'side', tab: 'long' },
    b: `<p>Turbojets on long routes are given a <b>Mach number</b> to fly, and must keep it. With equal Mach numbers the gap stays the same, so:</p>
<ul><li><b>10 minutes</b> with the same Mach number.</li><li>Less when the preceding aircraft is faster: 9 min for Mach 0.02, 8 min for 0.03, 7 min for 0.04, 6 min for 0.05, <b>5 min for 0.06</b> or more.</li><li>Changes of Mach number need ATC approval. Tell ATC at once if you must change by Mach 0.02 or more (for example turbulence).</li></ul>`,
    acts: [['dm:0', 'Same Mach: 10 min'], ['dm:3', 'Leader +.03: 8 min'], ['dm:6', 'Leader +.06: 5 min'], ['view:top', 'From above']],
    x: 'Mach number technique: 10 min; 9/8/7/6/5 min when the preceding aircraft is faster by Mach 0.02/0.03/0.04/0.05/0.06.',
    q: { q: 'Mach number technique: the preceding aircraft flies Mach 0.84, the following Mach 0.80. Minimum longitudinal separation?', a: ['7 minutes', '10 minutes', '5 minutes', '8 minutes'], c: 0, why: 'A difference of 0.04 reduces the 10 min to 7 min.' } },
  { t: 'Opposite direction', s: '10 minutes before and after',
    set: { mode: 'long', lc: 'opp', pass: false, t: 0, view: 'side', tab: 'long' },
    b: `<p>You are westbound on FL360 and want FL340. A 777 comes the other way on FL350. On reciprocal tracks without lateral separation, <b>vertical separation must exist from 10 minutes before until 10 minutes after</b> the estimated passing.</p>
<ul><li>The red band shows where you are during those 20 minutes: no descent through FL350 there.</li><li>Earlier is possible when it is <b>certain</b> that they have passed: both report passing the same fix, or they have seen each other, or the DME shows they have passed and are <b>10 NM apart</b>.</li></ul>`,
    acts: [['pass:0', 'Estimate only'], ['pass:1', 'Passed, DME'], ['t:600', 'Passing'], ['view:top', 'From above']],
    x: 'Reciprocal tracks: vertical separation from 10 min before to 10 min after the estimated passing, unless it is established that the aircraft have passed (reports, visual, or DME passed and 10 NM apart).',
    q: { q: 'Two aircraft on reciprocal tracks are vertically separated. When may one of them, without radar, climb or descend through the level of the other at the earliest?', a: ['10 minutes after the estimated time of passing, unless passing is confirmed', 'Immediately after the estimated time of passing', '5 minutes after the estimated time of passing', '15 minutes after the estimated time of passing'], c: 0, why: 'Vertical separation is kept 10 min before and after the estimated passing time. With DME: once passed and 10 NM apart.' } },

  { g: 'Lateral' },
  { t: 'Diverging from a VOR', s: '15° and 15 NM',
    set: { mode: 'lat', la: 'vor', ang: 15, t: 0, view: 'top', tab: 'lat' },
    b: `<p>Two aircraft leave a VOR on radials that <b>diverge by at least 15°</b>. Lateral separation exists once <b>at least one</b> of them is <b>15 NM or more</b> from the VOR (Doc 4444 5.4.1.2.1). Here both fly at the same speed, so they are 15 NM out together.</p>
<ul><li>Until then the 777 stays 1000 ft above you on FL360.</li><li>When the ring turns green, ATC can clear the 777 down to your level.</li><li>Look at the real distance: at 15 NM they are only about 4 NM apart. The protection comes from the accuracy of the radials.</li></ul>`,
    acts: [['ang:15', '15°'], ['ang:10', '10°: too small'], ['ang:30', '30°'], ['view:behind', 'Behind you']],
    x: 'VOR: tracks diverging by at least 15°, and at least one aircraft 15 NM or more from the facility.',
    q: { q: 'Lateral separation using a VOR: what is required?', a: ['Radials diverging by at least 15° and at least one aircraft 15 NM or more from the VOR', 'Radials diverging by at least 30° and both aircraft 15 NM from the VOR', 'Radials diverging by at least 45° and at least one aircraft 15 NM from the VOR', 'Radials diverging by at least 15° and both aircraft 30 NM from the VOR'], c: 0, why: 'VOR 15°/15 NM, NDB 30°/15 NM, dead reckoning 45°/15 NM.' } },
  { t: 'NDB and dead reckoning', s: '30° and 45°',
    set: { mode: 'lat', la: 'ndb', ang: 30, t: 0, view: 'top', tab: 'lat' },
    b: `<p>The less accurate the means of navigation, the wider the angle:</p>
<ul><li><b>NDB</b>: tracks diverging by at least <b>30°</b>, and at least one aircraft 15 NM or more from the NDB.</li><li><b>Dead reckoning</b>: tracks diverging by at least <b>45°</b>, and at least one aircraft 15 NM or more from the point where the tracks cross (a fix known visually or from a nav aid).</li><li>Lateral separation also exists when aircraft report over <b>different geographic places</b> determined visually or by navigation aids.</li></ul>`,
    acts: [['la:ndb', 'NDB 30°'], ['la:dr', 'Dead reckoning 45°'], ['ang:25', '25° from an NDB'], ['la:vor', 'VOR 15°']],
    x: 'Lateral: VOR 15° / NDB 30° / dead reckoning 45°, each with at least one aircraft 15 NM or more from the facility or intersection.',
    q: { q: 'Using an NDB, by how many degrees must the tracks diverge for lateral separation?', a: ['30°', '15°', '45°', '20°'], c: 0, why: 'NDB: 30°, VOR: 15°, dead reckoning: 45°.' } },

  { g: 'With radar' },
  { t: 'Radar: 5 NM', s: 'The puck',
    set: { mode: 'radar', rc: 'cross', rmin: 5, vec: false, t: 300, view: 'oblique', tab: 'radar' },
    b: `<p>With an ATS surveillance system (radar, ADS-B, multilateration) the controller sees where everyone is. The minimum drops dramatically:</p>
<ul><li><b>5 NM</b> horizontally, or 1000 ft vertically. Think of a puck around your aircraft: 5 NM radius, 1000 ft above and below.</li><li>Here you and the 777 cross at FL350. Nobody acts: the 777 enters the puck, separation is lost.</li></ul>`,
    acts: [['t:300', 'Before'], ['t:470', 'Crossing'], ['view:top', 'From above'], ['view:behind', 'Behind you']],
    x: 'ATS surveillance (radar) separation: 5 NM horizontally. Compare: 10 min procedural ≈ 80 NM.',
    q: { q: 'What is the basic horizontal separation minimum based on ATS surveillance systems?', a: ['5 NM', '3 NM', '10 NM', '2.5 NM'], c: 0, why: '5 NM; it can be reduced to 3 NM where the radar allows, and to 2.5 NM on final approach.' } },
  { t: 'Vectoring', s: 'Turn early, pass behind',
    set: { mode: 'radar', rc: 'cross', rmin: 5, vec: true, t: 200, view: 'top', tab: 'radar' },
    b: `<p>The controller sees the conflict coming and gives you a <b>heading</b>: «turn right heading 120». You pass behind the 777 and stay outside 5 NM.</p>
<ul><li>A radar vector takes you off your own navigation. When clear, ATC says «resume own navigation».</li><li>The later the turn, the bigger it must be. The model turns you at the last moment that still keeps 5.5 NM.</li></ul>`,
    acts: [['vec:1', 'With vector'], ['vec:0', 'No vector'], ['view:oblique', 'Oblique'], ['t:200', 'Replay']],
    x: 'Radar vectors keep the 5 NM. After the vector: «resume own navigation» with position information.',
    q: { q: 'After a radar vector ends, what does ATC instruct?', a: ['Resume own navigation', 'Radar service terminated', 'Proceed direct', 'Report established'], c: 0, why: '«Resume own navigation», usually with your position and a direct-to or the route to rejoin.' } },
  { t: 'Reduced to 3 NM', s: 'Where radar allows',
    set: { mode: 'radar', rc: 'cross', rmin: 3, vec: true, t: 200, view: 'top', tab: 'radar' },
    b: `<p>Where the radar performance permits (update rate, accuracy) and the authority approves, the minimum can be <b>reduced to 3 NM</b>. On final approach, within 10 NM of the threshold, even <b>2.5 NM</b> may be used.</p>
<ul><li>A smaller puck: the controller can turn you later, or not at all.</li><li>Wake turbulence distances (4 to 8 NM behind heavier aircraft) apply in the approach and departure phases.</li></ul>`,
    acts: [['rmin:5', '5 NM'], ['rmin:3', '3 NM'], ['vec:0', 'No vector'], ['view:oblique', 'Oblique']],
    x: 'Radar minimum 5 NM, reducible to 3 NM (2.5 NM on final within 10 NM of the threshold).',
    q: { q: 'To what value may the 5 NM radar separation minimum be reduced, if the system capabilities permit?', a: ['3 NM', '2 NM', '4 NM', '1 NM'], c: 0, why: '3 NM where approved; 2.5 NM only on the final approach track within 10 NM of the threshold.' } },
  { t: 'Catching up', s: 'Speed control',
    set: { mode: 'radar', rc: 'trail', rmin: 5, vec: true, lost: false, t: 0, view: 'oblique', tab: 'radar' },
    b: `<p>You are 40 kt faster than the 777 ahead on the same track and level. Instead of turning you, the controller adjusts your <b>speed</b>: «reduce Mach .78». The gap stays above 5 NM.</p>
<ul><li>Switch off the controller's action: the gap closes and the puck turns red after about 13 minutes.</li><li>Speed control is the cheapest way to keep a stream in order: no extra miles flown.</li></ul>`,
    acts: [['vec:1', 'Speed control'], ['vec:0', 'Nobody acts'], ['view:top', 'From above'], ['t:0', 'Replay']],
    x: 'Radar separation can be kept by vectors, speed control or level changes.',
    q: { q: 'An aircraft catches up with another on the same track and level under radar control. Which action keeps separation without leaving the route?', a: ['Speed control', 'A radar vector', 'Holding', 'A lateral offset'], c: 0, why: 'Reducing the speed of the following aircraft keeps both on the route.' } },
  { t: 'Radar lost', s: 'Back to procedural',
    set: { mode: 'radar', rc: 'trail', rmin: 5, vec: true, lost: true, t: 200, view: 'side', tab: 'radar' },
    b: `<p>At 4 minutes the radar fails. Your 9 NM gap was fine for radar, but procedurally ATC now needs <b>10 minutes</b>: almost 80 NM. The gate jumps far ahead of you.</p>
<ul><li>ATC immediately establishes another form of separation: here a descent to FL330, 1000 ft below the 777 (green as soon as you pass FL340).</li><li>Exam idea: radar minima only apply while the aircraft are identified and displayed. Loss of surveillance means procedural minima.</li></ul>`,
    acts: [['lost:1', 'Radar fails'], ['lost:0', 'Radar keeps working'], ['view:side', 'From the side'], ['view:top', 'From above']],
    x: 'When surveillance is lost, non-surveillance (procedural) separation applies: vertical, or e.g. 10 min (Mach number technique).',
    q: { q: 'Two aircraft are 9 NM apart on the same track and level when radar coverage is lost. What should ATC do?', a: ['Establish vertical separation (or another procedural minimum) at once', 'Nothing, 9 NM is more than 5 NM', 'Increase the gap to 10 NM', 'Ask the pilots to keep a visual lookout'], c: 0, why: 'Without surveillance the procedural minima apply (e.g. 10 min). 9 NM is far too small: ATC uses vertical separation.' } },

  { g: 'North Atlantic' },
  { t: 'Organised track system', s: 'NAT HLA, tracks A, B, C',
    set: { mode: 'nat', nc: 'ots', pbcs: false, t: 0, view: 'wide', tab: 'nat' },
    b: `<p>No radar over most of the North Atlantic. To fit the daily wave of flights, Shanwick and Gander publish the <b>organised track system (OTS)</b> each day, placed around the jet stream:</p>
<ul><li><b>Westbound</b> (day) tracks are valid 1130–1900 UTC at 30°W and lettered from <b>A</b> in the north. <b>Eastbound</b> (night) tracks 0100–0800 UTC, lettered from <b>Z</b> in the south.</li><li>The track message has a <b>TMI</b> (track message identification): the day of the year.</li><li><b>NAT HLA</b>: FL285 to FL420. Aircraft and operators need approval (navigation, RVSM, communication).</li><li>Tracks are about <b>1° of latitude (60 NM)</b> apart; in trail <b>10 min</b> with the Mach number technique.</li></ul>`,
    acts: [['view:wide', 'All tracks'], ['view:behind', 'Behind you'], ['view:top', 'Your track']],
    x: 'NAT OTS: westbound 1130–1900 UTC (A from the north), eastbound 0100–0800 UTC (Z from the south), at 30°W. TMI = Julian date. NAT HLA FL285–FL420.',
    q: { q: 'How are eastbound tracks of the NAT organised track system lettered?', a: ['From Z, starting with the most southerly track', 'From A, starting with the most northerly track', 'From A, starting with the most southerly track', 'From Z, starting with the most northerly track'], c: 0, why: 'Westbound: A, B, C … from the north. Eastbound: Z, Y, X … from the south.' } },
  { t: 'PBCS: half a degree', s: '23 NM and 5 minutes',
    set: { mode: 'nat', nc: 'ots', pbcs: true, t: 0, view: 'wide', tab: 'nat' },
    b: `<p>With <b>performance-based communication and surveillance</b> (PBCS: CPDLC and ADS-C meeting RCP 240 and RSP 180, plus RNP 4), the minima shrink:</p>
<ul><li>Tracks only <b>½° of latitude</b> apart, using a <b>23 NM</b> lateral minimum, on FL350–FL390.</li><li>In trail <b>5 minutes</b> instead of 10.</li><li>With space-based ADS-B (ASEPS) the minima go down to 19 NM lateral and 14 NM longitudinal.</li></ul><p>Blue tracks are PBCS tracks. Aircraft without PBCS approval must stay off them on FL350–390.</p>`,
    acts: [['pbcs:0', 'Without PBCS'], ['pbcs:1', 'With PBCS'], ['view:top', 'Your track']],
    x: 'PBCS tracks: ½° spacing, 23 NM lateral, 5 min longitudinal, FL350–390. ADS-B (ASEPS): down to 19 NM lateral, 14 NM longitudinal.',
    q: { q: 'Which lateral separation is applied between PBCS tracks spaced half a degree apart in the NAT?', a: ['23 NM', '50 NM', '60 NM', '30 NM'], c: 0, why: 'Half-degree PBCS tracks use 23 NM lateral separation between FL350 and FL390.' } },
  { t: 'Strategic lateral offset', s: 'SLOP, right only',
    set: { mode: 'nat', nc: 'slop', off: 0, slop2: false, t: 40, view: 'ahead', tab: 'nat' },
    b: `<p>GNSS is so accurate that everybody flies exactly on the centre line. If someone has a level bust, the error is not spread out any more: a collision becomes likely. So in oceanic airspace pilots fly a <b>strategic lateral offset</b>:</p>
<ul><li><b>Right</b> of the centre line only, in tenths of a NM, <b>up to 2 NM</b>. Left offsets are not allowed.</li><li>Choose randomly or to avoid wake turbulence. No ATC clearance needed, no report.</li><li>Here a 777 comes towards you on your level by mistake. Both on the line: they meet. With offsets to the right they pass at the sum of both.</li></ul>`,
    acts: [['off:0', 'No offset'], ['off:1', '1 NM right'], ['off:2', '2 NM right'], ['slop2:1', '777 also 1.5 NM']],
    x: 'SLOP: offsets right of track only, up to 2 NM in 0.1 NM steps, no clearance needed. Reduces collision risk from vertical errors and avoids wake turbulence.',
    q: { q: 'Strategic lateral offset procedure (SLOP) in oceanic airspace: which offset is allowed?', a: ['Up to 2 NM right of the centre line', 'Up to 2 NM left or right', 'Exactly 1 NM right', 'Up to 5 NM right'], c: 0, why: 'SLOP: up to 2 NM, to the right only, in 0.1 NM steps.' } },
  { t: 'Weather deviation', s: 'No clearance: 300 ft',
    set: { mode: 'nat', nc: 'wx', dev: 'right', dir: 'W', t: 0, view: 'top', tab: 'nat' },
    b: `<p>A thunderstorm sits on your track and ATC does not answer. You turn right, around the cell. Doc 4444 (15.2.4): once you are more than <b>5 NM</b> off the track, change level by <b>300 ft</b>. Westbound and right of track means <b>descend</b> to FL347. Before you come back within 5 NM of the track, return to your cleared level.</p>
<ul><li><b>Eastbound</b>: left down, right up. <b>Westbound</b>: left up, right down. Less than 5 NM off track: stay on your level.</li><li>Turn away from other tracks if you can. Lights on, watch TCAS, broadcast on 121.5 MHz (and 123.45 MHz).</li><li>A related rule, the contingency procedure when you must leave the track without clearance, uses a 30° turn, <b>5 NM</b> offset and <b>500 ft</b>.</li></ul><p>Switch side and direction and watch which way the level changes.</p>`,
    acts: [['dev:right', 'Right of track'], ['dev:left', 'Left of track'], ['dir:E', 'Eastbound'], ['dir:W', 'Westbound'], ['t:0', 'Replay'], ['view:behind', 'Behind you']],
    x: 'Weather deviation without clearance: at 5 NM off track change level by 300 ft. East: left descend, right climb. West: left climb, right descend. Contingency (leaving track): 30° turn, 5 NM offset, 500 ft.',
    q: { q: 'Oceanic weather deviation without clearance, westbound, deviating to the right (north). What level change is made at 5 NM from the track?', a: ['Descend 300 ft', 'Climb 300 ft', 'Descend 500 ft', 'Climb 500 ft'], c: 0, why: 'Westbound: left climb, right descend, 300 ft. Eastbound the other way round.' } },
];

// Endet der erste Absatz mit einem Doppelpunkt, gehört die Liste danach noch zu «Watch» (sonst bricht der Text dort ab)
for (const l of LESSONS) {
  const m = l.b && /^\s*(<p>(?:(?!<\/p>)[\s\S])*:<\/p>\s*<ul>[\s\S]*?<\/ul>)([\s\S]*)$/.exec(l.b);
  if (m && !l.w) { l.w = m[1]; l.b = m[2].trim(); }
}
const lessonItems = LESSONS.filter(l => !l.g);
let curLes = -1, LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'staffelung', open: setupLesson, act, isActive }); }
// stellt das Modell für Lektion k ein (die Anzeige macht Rahmen.lessons)
const KEYS = ['lc', 'gap', 'dv', 'dm', 'fix', 'pass', 'la', 'ang', 'rc', 'rmin', 'vec', 'lost', 'nc', 'pbcs', 'off', 'slop2', 'dev', 'dir'];
const BOOL = { fix: 1, pass: 1, vec: 1, lost: 1, pbcs: 1, slop2: 1 };
function setupLesson(k) {
  curLes = k; if (k < 0) return;
  const s = lessonItems[k].set || {};
  for (const n of KEYS) if (s[n] !== undefined) S[n] = BOOL[n] ? !!s[n] : s[n];
  setMode(s.mode, s.t || 0, s.view);
  S.play = true; syncUi();
}
function openLesson(k) { if (k < 0) LES.list(); else LES.open(k, 0); }
const MODE_OF = { lc: 'long', gap: 'long', dv: 'long', dm: 'long', fix: 'long', pass: 'long', la: 'lat', ang: 'lat', rc: 'radar', rmin: 'radar', vec: 'radar', lost: 'radar', nc: 'nat', pbcs: 'nat', off: 'nat', slop2: 'nat', dev: 'nat', dir: 'nat' };
// welche Knöpfe der Lektion gerade gelten
function isActive(code) {
  const i = code.indexOf(':'), k = code.slice(0, i), v = code.slice(i + 1);
  if (k === 'view') return S.view === v;
  if (!MODE_OF[k] || S.mode !== MODE_OF[k]) return false;
  if (BOOL[k]) return S[k] === (v === '1');
  return String(S[k]) === v;
}
// Knöpfe in den Lektionen und im Menü
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); syncUi(); return; }
  if (k === 't') { setTime(+v); S.play = true; syncUi(); return; }
  if (!MODE_OF[k]) return;
  S[k] = BOOL[k] ? v === '1' : /^-?[\d.]+$/.test(v) ? +v : v;
  // Fall gewechselt: passende Werte
  if (k === 'lc') { if (v === 'dme') { S.gap = 20; S.dv = 0; } else if (v === 'mnt') { S.gap = 10; S.dm = 0; } else if (v === 'time') { S.gap = 10; S.dv = 0; S.fix = true; } }
  if (k === 'la') S.ang = R.LAT[v].ang;
  if (k === 'dv' && S.lc === 'time') S.gap = Math.max(R.reqLong('time', { dv: S.dv, fix: S.fix }).v, S.gap > 10 ? S.gap : 0) || S.gap;
  if (k === 'dv' && S.lc === 'dme') S.gap = R.reqLong('dme', { dv: S.dv }).v;
  if (k === 'dm') S.gap = R.reqLong('mnt', { dm: S.dm }).v;
  if (k === 'fix' && S.lc === 'time') S.gap = R.reqLong('time', { dv: S.dv, fix: S.fix }).v;
  const m = MODE_OF[k], same = S.mode === m;
  setMode(m, 0, same ? S.view : defView(m));
  S.play = true; syncUi();
}
