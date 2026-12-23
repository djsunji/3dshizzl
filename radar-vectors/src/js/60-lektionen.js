// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Flug, Startpunkt (Phase + Sekunden) und Ansicht ein. Inhalt nach
// EASA-Lernzielen 062 (Radar, PAR), VO (EU) 2017/373 ATS.TR.155 mit AMC/GM, ICAO Doc 4444 und Annex 10, Minima nach CAT.OP.MPA.110.
// Zahlen aus dem Modell stehen als <span data-v="…"> im Text und werden in lesAfter gefüllt.
const PV = [['view:over', 'Overview'], ['view:chase', 'Behind'], ['view:pilot', 'Pilot'], ['view:scr', 'Radar screen']];
const LESSONS = [
  { g: 'Vectors: the controller steers' },
  { t: 'A heading, not a track', s: 'What a vector is',
    set: { scn: 'drift', wk: 35, wd: 180, corr: false, arrows: true, path: false, plan: false, beam: 'asr', view: 'over', rate: 6 }, labels: ['Heading', 'Track'],
    b: `<p>The controller says “fly heading 090”. The A321neo does exactly that. But a <b><span data-v="wind"></span></b> pushes it, so its path over the ground is <b><span data-v="trk"></span></b>. White is the heading, pink the track.</p>
<ul><li>A radar vector is always a <b>heading</b>.</li><li>You do not correct for drift. The controller sees the track on the screen and corrects it with a new heading.</li><li>Now the drift is <b><span data-v="drift"></span></b>.</li></ul>`,
    acts: [['wk:35|corr:0', 'Wind, no correction'], ['wk:35|corr:1', 'Controller corrects'], ['wk:0|corr:0', 'No wind'], ['view:top', 'Map'], ['view:scr', 'Radar screen']],
    x: 'Vector = heading. If your compass or directional gyro is unreliable, say so. The controller then calls “turn left now” and “stop turn now”.',
    q: { q: 'You fly heading 090 on radar vectors and notice 10° of drift. What do you do?', a: ['Hold heading 090', 'Turn 10° into the wind', 'Turn 10° downwind', 'Leave the frequency'], c: 0, why: 'The controller corrects for the wind. Two people correcting makes the track wrong.' } },
  { t: 'Who watches the mountains?', s: 'Minimum vectoring altitude',
    set: { scn: 'desc', mva: true, path: false, plan: true, beam: 'none', view: 'over', rate: 8 }, labels: ['3,500 ft', '7,500 ft', '12,000 ft', '13,000 ft'],
    b: `<p>Off the published routes the altitudes on your chart no longer help you. The controller has a map with a <b>minimum altitude for each sector</b>, drawn here as coloured ceilings over the terrain. The A321neo is in the sector with <b><span data-v="mva"></span></b> and flies at <b><span data-v="alt"></span></b>.</p>
<ul><li>The controller only clears it down once it has crossed into the next sector.</li><li>Each minimum leaves at least 1,000 ft above the highest obstacle, here 2,000 ft in the mountains.</li><li>Height above the ground now: <b><span data-v="agl"></span></b>.</li></ul>`,
    acts: [['from:go,0', 'From the west'], ['from:d1,-4', 'First step down'], ['from:d2,-4', 'Second step down'], ['view:over', 'Overview'], ['view:side', 'Side'], ['view:chase', 'Behind'], ['view:scr', 'Radar screen']],
    x: 'When an IFR flight is vectored off its route, the controller must give levels with the prescribed obstacle clearance until the pilot resumes own navigation. Monitor it anyway and ask when in doubt.',
    q: { q: 'An IFR flight is vectored off the airway. Who has to provide levels with obstacle clearance?', a: ['The controller', 'Only the pilot', 'The aeronautical information service', 'Nobody until final approach'], c: 0, why: 'The pilot cannot know the minimum altitudes of each radar sector. The controller can.' } },
  { t: 'A very cold day', s: 'The altimeter shows too much',
    set: { scn: 'desc', cold: true, corr: false, mva: true, path: false, beam: 'none', from: ['d2', 170], view: 'over', rate: 6 }, labels: ['3,500 ft', '7,500 ft', '12,000 ft'],
    b: `<p>At −25 °C the air is dense and the pressure levels lie closer together. The altimeter shows <b><span data-v="ind"></span></b>, but the aircraft is really at <b><span data-v="true"></span></b>. The minimum here is <b><span data-v="mva"></span></b>.</p>
<ul><li>Rule of thumb: <b>4 % lower for each 10 °C below standard</b>, counted from the airfield.</li><li>The altitudes a controller assigns must already include this. So you do <b>not</b> correct an assigned altitude yourself.</li><li>On procedures you fly on your own you correct the published minimum altitudes.</li></ul>`,
    acts: [['corr:0|from:d2,170', 'Not corrected'], ['corr:1|from:d2,170', 'Controller corrects'], ['corr:0|from:d1,-20', 'High up'], ['view:over', 'Overview'], ['view:side', 'Side']],
    x: '“From high to low or hot to cold, look out below.” The error grows with the height above the airfield whose QNH you use.',
    q: { q: 'You are being vectored at −25 °C and are cleared to 4,000 ft. What do you set?', a: ['4,000 ft', '4,000 ft plus your own cold correction', '3,500 ft', 'Flight level 40'], c: 0, why: 'Fly the assigned altitude. The minimum behind it already includes the cold.' } },
  { t: 'Where am I now?', s: 'Position, purpose and own navigation',
    set: { scn: 'vec', D: 12, ang: 30, beam: 'asr', view: 'scr', rate: 6 }, labels: ['A321neo'],
    b: `<p>This is the controller's screen. The echo jumps once per antenna turn. On vectors you lose the overview quickly, so the controller owes you some words.</p>
<ul><li>With the first vector: <b>what it is for</b>, here “vectors ILS runway 27”.</li><li>At least once before final approach: <b>your position</b>, for example “12 miles east of the airfield”.</li><li>If you go back to your route: your position and “<b>resume own navigation</b>”.</li><li>Follow it on your own map all the time.</li></ul>`,
    acts: [['view:scr', 'Radar screen'], ['view:over', 'Overview'], ['view:top', 'Map'], ['view:asr', 'Radar antenna'], ['from:go,0', 'Restart']],
    x: 'Controllers keep vectored aircraft at least 2.5 NM inside their own airspace, or half the separation minimum if that is more than 5 NM.',
    q: { q: 'Which words tell you that vectoring is over?', a: ['Resume own navigation', 'Report heading', 'Squawk ident', 'Expect vectors'], c: 0, why: 'With it you also get your position.' } },
  { g: 'Vectors to final approach' },
  { t: 'Downwind, base, closing heading', s: 'The pattern',
    set: { scn: 'vec', D: 12, ang: 30, beam: 'none', angle: true, view: 'over', rate: 8 }, labels: ['A321neo', 'Localizer intercept'],
    b: `<p>Three headings bring the aircraft to the ILS: <b>090</b> against the landing direction, <b>180</b> across, then <b><span data-v="close"></span></b> as the closing heading. The dashed line shows the whole way.</p>
<ul><li>The last heading meets the centre line at an angle of only <b><span data-v="ang"></span></b>.</li><li>“Cleared ILS” comes with the closing heading. The vector ends when you leave it to follow the localizer.</li><li>Until the glide path you keep the last assigned altitude.</li></ul>`,
    acts: [['from:go,0', 'Downwind'], ['from:base,-5', 'Base'], ['from:close,-5', 'Closing heading'], ['from:join,-5', 'Localizer'], ['from:gp,-8', 'Glide path'], ['view:top', 'Map'], ['view:chase', 'Behind']],
    x: 'Initial and intermediate approach under radar run from the first vector until you are established, on a visual approach, or ready for a surveillance radar approach.',
    q: { q: 'After “cleared ILS” on your closing heading, when may you leave the assigned altitude?', a: ['When you follow the glide path', 'At once', 'When you see the runway', 'At the outer marker only'], c: 0, why: 'Keep the last assigned level until you intercept the glide path.' } },
  { t: 'The angle decides', s: 'At most 45°',
    set: { scn: 'vec', D: 12, ang: 30, angle: true, from: ['join', -22], view: 'top', rate: 4 }, labels: ['Localizer intercept'],
    b: `<p>Try different closing angles. Now it is <b><span data-v="ang"></span></b>, and the aircraft flies up to <b><span data-v="over"></span></b> beyond the centre line.</p>
<ul><li>An A321neo at 180 kt and 25° of bank needs a turn radius of about 1.9 km.</li><li>The localizer beam is narrow. At a large angle it comes alive too late to turn in time.</li><li>So the rule: <b>45° or less</b>. In practice 30° is common.</li></ul>`,
    acts: [['ang:20|from:join,-22', '20°'], ['ang:30|from:join,-22', '30°'], ['ang:45|from:join,-22', '45°'], ['ang:60|from:join,-22', '60°'], ['ang:90|from:join,-22', '90°'], ['view:top', 'Map'], ['view:over', 'Overview'], ['view:chase', 'Behind']],
    x: 'Final vector: intercept angle 45° or less, established on the final track before the glide path, glide path from below.',
    q: { q: 'What is the largest intercept angle for the final approach track with radar vectors?', a: ['45°', '20°', '60°', '90°'], c: 0, why: 'A larger angle leads to an overshoot.' } },
  { t: 'Always from below', s: 'Level before the glide path',
    set: { scn: 'vec', D: 12, alt: 4000, from: ['join', -10], view: 'side', rate: 6 }, labels: ['A321neo', 'Glide path 3°'],
    b: `<p>The vector should give you time: first the centre line, then a short level part, then the glide path from below. Here the level part is <b><span data-v="lvl"></span></b> long.</p>
<ul><li>At <b>4,000 ft</b> the 3° path arrives at 8 NM. All good.</li><li>At <b>6,000 ft</b> you are above it. You must dive after it, get fast and may even catch a false glide path.</li><li>Turned on at <b>5 NM</b> there is no room left at all.</li><li>Result of this flight: <b><span data-v="res"></span></b>.</li></ul>`,
    acts: [['alt:4000|D:12|from:join,-10', '4,000 ft at 12 NM'], ['alt:6000|D:10|from:join,-10', '6,000 ft at 10 NM'], ['alt:4000|D:5|from:join,-10', '4,000 ft at 5 NM'], ['view:side', 'Side'], ['view:chase', 'Behind'], ['view:pilot', 'Pilot']],
    x: 'Quick check: 3 × distance in NM = height in hundreds of feet. 10 NM means about 3,000 ft above the runway. Higher than that? Say “unable” early.',
    q: { q: 'You are vectored to the localizer at 6 NM and are 3,500 ft above the runway. What is your situation?', a: ['Far above the glide path', 'Exactly on the glide path', 'Below the glide path', 'Outside radar coverage'], c: 0, why: '6 NM × 320 ft ≈ 1,900 ft. You are 1,600 ft too high.' } },
  { t: 'Straight through', s: 'A vector across final',
    set: { scn: 'thru', D: 14, say: true, angle: true, from: ['warn', -8], view: 'over', rate: 6 }, labels: ['A321neo'],
    b: `<p>Sometimes the gap to the aircraft ahead is too small. Then the controller leads you <b>through the centre line</b> and back from the other side. That is fine if you know about it.</p>
<ul><li>The controller must tell you <b>and give the reason</b>: “through the final approach track, for spacing”.</li><li>If nobody told you and the localizer is moving, <b>ask at once</b>. It could be a forgotten turn.</li><li>Beyond the centre line there may be terrain or another runway with its own traffic.</li></ul>`,
    acts: [['say:1|from:warn,-8', 'Controller tells you'], ['say:0|from:warn,-8', 'Nobody tells you'], ['from:close,-4', 'Turn back'], ['view:over', 'Overview'], ['view:top', 'Map'], ['view:scr', 'Radar screen'], ['view:chase', 'Behind']],
    x: 'If a vector will cross the final approach track, the pilot is told beforehand and gets the reason.',
    q: { q: 'Heading 180 on base, the localizer needle runs through the middle, no word from the controller. Best action?', a: ['Ask whether to continue through or to intercept', 'Turn away from the localizer and climb without a word', 'Keep silent and wait', 'Switch off the transponder'], c: 0, why: 'A short question solves it. Forgotten turns happen on busy frequencies.' } },
  { g: 'Surveillance radar approach (SRA)' },
  { t: 'Only distance and direction', s: 'SRA',
    set: { scn: 'sra', y0: 0.25, wk: 12, wd: 180, end: 2, beam: 'asr', scope: 'ppi', from: ['talk', 0], view: 'over', rate: 4 }, labels: ['A321neo', 'Surveillance radar'],
    b: `<p>No ILS on board, or none at the airfield: the normal round-looking radar can still help. The controller sees <b>where</b> you are, but does not measure your height against a path. You get headings, distances and the altitude you <b>should</b> have.</p>
<ul><li>Every mile: “5 miles from touchdown, altitude should be 2,990 feet”.</li><li>3° means about <b>320 ft per NM</b>. You choose the rate of descent yourself.</li><li>Now: <b><span data-v="dist"></span></b>, on the 3° path that is <b><span data-v="should"></span></b>. You have <b><span data-v="alt"></span></b>.</li></ul>`,
    acts: [['from:talk,0', 'Restart'], ['from:gp,-6', 'Start of descent'], ['from:nm4,0', 'Last 4 miles'], ...PV],
    x: 'The pilot does not correct azimuth deviations alone, only when told to. Before final you hear the runway, the minimum, the glide path angle and the radio failure procedure.',
    q: { q: 'What does the controller on an SRA not measure?', a: ['Your deviation from a glide path', 'Your distance from touchdown', 'Your position beside the centre line', 'Your track'], c: 0, why: 'The altitudes are calculated in advance. Comparing them with the altimeter is your job.' } },
  { t: 'Where the help ends', s: '2 miles or closer',
    set: { scn: 'sra', end: 2, scope: 'ppi', beam: 'asr', from: ['nm4', 0], view: 'side', rate: 2 }, labels: ['Radar approach ends'],
    b: `<p>An SRA normally ends <b>2 NM</b> from touchdown. From there you must see something. This one ends at <b><span data-v="end"></span></b>, the lowest minimum is <b><span data-v="mdh"></span></b>.</p>
<ul><li>If the radar is accurate enough and approved, it may go on to 1 or ½ NM. Then distance and altitude come <b>every half mile</b>.</li><li>Within <b>4 NM</b> there may be no pause of more than <b>5 seconds</b>.</li><li>The controller does nothing else during that time.</li></ul>`,
    acts: [['end:2|from:nm4,0', 'Ends at 2 NM'], ['end:1|from:nm4,0', 'Ends at 1 NM'], ['end:0.5|from:nm4,0', 'Ends at ½ NM'], ['view:side', 'Side'], ['view:pilot', 'Pilot'], ['view:over', 'Overview']],
    x: 'Lowest MDH: SRA ending at 2 NM 350 ft, at 1 NM 300 ft, at ½ NM 250 ft. PAR 200 ft.',
    q: { q: 'An SRA ends 1 NM from touchdown. What is the lowest MDH?', a: ['300 ft', '200 ft', '250 ft', '350 ft'], c: 0, why: '2 NM: 350 ft, 1 NM: 300 ft, ½ NM: 250 ft.' } },
  { t: 'One picture every four seconds', s: 'Why the round radar is coarse',
    set: { scn: 'sra', pics: 'asr', beam: 'none', scope: 'ppi', from: ['gp', 25], view: 'chase', rate: 1 }, labels: [],
    b: `<p>The rings stand where the radar saw the aircraft. With the surveillance radar there is a new one only once per antenna turn, here every <b>4 seconds</b>. In that time the A321neo flies <b><span data-v="d4"></span></b>.</p>
<ul><li>Its beam is more than a degree wide. Far out this is several hundred metres.</li><li>The precision radar renews its picture about <b>every second</b>: <b><span data-v="d1"></span></b>.</li><li>Switch between both and count the rings.</li></ul>`,
    acts: [['pics:asr', 'Surveillance radar'], ['pics:par', 'Precision radar'], ['view:chase', 'Behind'], ['view:side', 'Side'], ['view:asr', 'Radar antenna']],
    x: 'Terminal surveillance radar: about 10 cm wavelength (S band), 12 to 15 turns per minute. PAR: about 3 cm (X band, 9 to 10 GHz).',
    q: { q: 'Which radar renews its picture faster?', a: ['The precision approach radar', 'The surveillance radar', 'Both every 12 seconds', 'Neither, both show one still picture'], c: 0, why: 'It only sweeps a small sector, not the full circle.' } },
  { g: 'Precision approach radar (PAR)' },
  { t: 'Two antennas, two beams', s: 'How a PAR sees',
    set: { scn: 'par', beam: 'both', scope: 'par', from: ['gp', 0], view: 'over', rate: 1 }, labels: ['Precision radar', 'A321neo'],
    b: `<p>A PAR stands beside the runway and looks only at the final approach. One antenna swings a tall narrow beam <b>left and right</b> (violet). The other nods a flat narrow beam <b>up and down</b> (pink). When a beam touches the aircraft, an echo comes back.</p>
<ul><li>Azimuth beam: how far beside the centre line?</li><li>Elevation beam: how far above or below the glide path?</li><li>The time of the echo gives the distance.</li><li>The aircraft carries <b>nothing but a radio</b>.</li></ul>`,
    acts: [['beam:both', 'Both beams'], ['beam:az', 'Azimuth'], ['beam:el', 'Elevation'], ['view:over', 'Overview'], ['view:side', 'Side'], ['view:par', 'Antennas'], ['view:scr', 'Radar screen']],
    x: 'PAR is a primary radar in the SHF band. It needs no transponder. The beams here swing more slowly than in reality.',
    q: { q: 'What does the elevation antenna of a PAR deliver?', a: ['The position above or below the glide path', 'The position beside the centre line', 'The ground speed only', 'The identity of the aircraft'], c: 0, why: 'It nods up and down with a beam that is narrow in height.' } },
  { t: 'Reading the screen', s: 'Height above, azimuth below',
    set: { scn: 'par', beam: 'both', scope: 'par', y0: 0.35, wk: 15, wd: 190, from: ['talk', 12], view: 'scr', rate: 3 }, labels: [],
    b: `<p>The controller has <b>two pictures on top of each other</b>. Both show the distance from left (touchdown, TD) to right. Upper picture: height with the glide path. Lower picture: azimuth with the centre line.</p>
<ul><li>The aircraft must sit on <b>both</b> bright lines.</li><li>Now it is <b><span data-v="side"></span></b> and <b><span data-v="vert"></span></b>.</li><li>Near distances are drawn wider, because that is where precision counts.</li><li>DH marks the decision height of 200 ft.</li></ul>`,
    acts: [['view:scr', 'Radar screen'], ['view:over', 'Overview'], ['view:side', 'Side'], ['view:top', 'Map'], ['from:talk,12', 'Restart']],
    x: 'Elevation above, azimuth below, common range scale. If the aircraft is missing in only one picture, it may be outside that beam.',
    q: { q: 'What are the two pictures on a PAR screen?', a: ['Elevation and azimuth, both against distance', 'Primary and secondary radar', 'Weather and traffic', 'Speed and heading'], c: 0, why: 'Upper picture elevation, lower picture azimuth.' } },
  { t: 'A small window in the sky', s: 'Coverage',
    set: { scn: 'par', beam: 'none', cov: true, scope: 'par', from: ['go', 0], view: 'over', rate: 4 }, labels: ['20° wide', '7° high', '9 NM'],
    b: `<p>The violet body is the smallest coverage a PAR must have: <b>20° wide, 7° high, 9 NM</b> long. The A321neo is <b><span data-v="incov"></span></b>.</p>
<ul><li>A PAR cannot search for you. <b>Surveillance radar vectors</b> must first bring you into the window.</li><li>It needs an echo from an aircraft with a radar area of 15 m² or more.</li><li>One unit can serve both directions if it can be turned round.</li></ul>`,
    acts: [['cov:1', 'Show coverage'], ['cov:0', 'Hide it'], ['from:go,0', 'Outside'], ['from:gp,20', 'Inside'], ['view:over', 'Overview'], ['view:side', 'Side'], ['view:top', 'Map'], ['view:par', 'Antennas']],
    x: 'PAR coverage: 20° azimuth sector, 7° elevation sector, at least 9 NM (16.7 km).',
    q: { q: 'What is the minimum range of a PAR?', a: ['9 NM', '25 NM', '3 NM', '60 NM'], c: 0, why: 'Azimuth 20°, elevation 7°, distance at least 9 NM.' } },
  { t: 'The closer, the finer', s: 'Accuracy',
    set: { scn: 'par', beam: 'none', acc: true, scope: 'par', from: ['gp', 5], view: 'chase', rate: 2 }, labels: ['Allowed error'],
    b: `<p>The violet frame is the largest error the PAR may have on the correct path. At this distance: <b><span data-v="eaz"></span></b> to the side and <b><span data-v="eel"></span></b> in height.</p>
<ul><li>Azimuth: <b>0.6 %</b> of the distance from the antenna, but at least 9 m allowed.</li><li>Elevation: <b>0.4 %</b>, at least 6 m allowed.</li><li>Like a beam of light, the uncertainty shrinks as you come closer.</li><li>That is why it goes down to 200 ft and an SRA does not.</li></ul>`,
    acts: [['from:gp,5', '8 NM'], ['from:nm4,0', '4 NM'], ['from:dh,-22', '1½ NM'], ['view:chase', 'Behind'], ['view:side', 'Side']],
    x: 'Lowest decision height for PAR: 200 ft, the same as CAT I. Its accuracy does not depend on equipment in the aircraft.',
    q: { q: 'Why is a PAR approach a precision approach and an SRA is not?', a: ['PAR also measures the height against a glide path', 'PAR uses more words', 'SRA has no radio contact', 'SRA is flown faster'], c: 0, why: 'Guidance in azimuth and in elevation makes it a precision approach.' } },
  { g: 'The talkdown' },
  { t: 'Before the descent', s: 'What you hear first',
    set: { scn: 'par', scope: 'par', beam: 'both', y0: 0.25, wk: 10, wd: 200, from: ['go', 0], view: 'chase', rate: 2 }, labels: [],
    b: `<p>Listen to the start. The precision controller takes over from the approach controller before the glide path. A few things are settled now, because later there is no time.</p>
<ul><li>Runway, minimum, glide path angle, and what to do <b>if the radio fails</b>.</li><li>“Check wheels”: gear down and locked.</li><li>“<b>Do not acknowledge further transmissions</b>”: from here only the controller speaks.</li><li>“Approaching glide path” gives you some seconds to get ready, then “<b>commence descent now</b>”.</li></ul>`,
    acts: [['from:go,0', 'From the start'], ['from:near,-3', 'Approaching glide path'], ['from:gp,-3', 'Commence descent'], ['voice:1', 'Voice on'], ['voice:0', 'Voice off'], ...PV],
    x: 'You stop answering so that nothing covers the guidance. In an emergency you speak anyway.',
    q: { q: 'Why does the pilot stop answering on a PAR final?', a: ['The controller must be able to speak without gaps', 'The transmitter would disturb the radar', 'The crew is not allowed to use the radio below 3,000 ft', 'Answers are sent by transponder'], c: 0, why: 'You receive a message about every 5 seconds.' } },
  { t: 'Rate of descent', s: 'Ground speed × 5',
    set: { scn: 'par', scope: 'par', beam: 'el', app: 140, from: ['gp', 12], view: 'side', rate: 2 }, labels: ['A321neo', 'Glide path 3°'],
    b: `<p>The controller tells you when to descend, but not with which rate. For a 3° path take <b>ground speed × 5</b>. Now: <b><span data-v="gs"></span></b> × 5 = <b><span data-v="gs5"></span></b>. The aircraft descends with <b><span data-v="vs"></span></b>.</p>
<ul><li>“40 feet too high”: increase the rate a little. “Too low”: reduce it.</li><li>Change by about 100 to 200 ft/min and wait. The next message tells you if it was enough.</li><li>With a headwind the ground speed is lower, so you need <b>less</b>.</li></ul>`,
    acts: [['app:120|wk:0|from:gp,12', '120 kt'], ['app:140|wk:0|from:gp,12', '140 kt'], ['app:160|wk:0|from:gp,12', '160 kt'], ['app:140|wk:30|wd:270|from:gp,12', '140 kt, 30 kt headwind'], ['view:side', 'Side'], ['view:chase', 'Behind'], ['view:scr', 'Radar screen']],
    x: 'Rate of descent on 3° ≈ ground speed × 5. 140 kt gives 700 ft/min. More exact: × 5.3.',
    q: { q: 'Ground speed 120 kt, glide path 3°. Which rate of descent is about right?', a: ['600 ft/min', '300 ft/min', '900 ft/min', '1,200 ft/min'], c: 0, why: '120 × 5 = 600 ft/min.' } },
  { t: 'Wind and small turns', s: 'Two degrees are enough',
    set: { scn: 'par', scope: 'par', beam: 'az', y0: 0.3, wk: 20, wd: 180, arrows: true, from: ['talk', 0], view: 'top', rate: 4 }, labels: ['Heading', 'Track'],
    b: `<p>The wind comes from <b><span data-v="wind"></span></b>. The controller first brings the aircraft to the centre line and then looks for the heading that keeps it there: now you fly <b><span data-v="hdg"></span></b>. The runway points to 270°.</p>
<ul><li>Fly the given heading <b>exactly</b>. One degree wrong for one mile is already 30 m.</li><li>Close in the corrections are only 1° to 5°.</li><li>Use little bank. Before the turn is finished the next message comes.</li></ul>`,
    acts: [['wk:20|wd:180|from:talk,0', 'Wind from the left'], ['wk:20|wd:0|from:talk,0', 'Wind from the right'], ['wk:0|from:talk,0', 'No wind'], ['view:top', 'Map'], ['view:pilot', 'Pilot'], ['view:chase', 'Behind'], ['view:scr', 'Radar screen']],
    x: 'Wind correction angle ≈ crosswind ÷ airspeed × 60. 20 kt at 140 kt gives about 8°.',
    q: { q: 'Runway 27, strong wind from the south. Which heading will the controller finally give you?', a: ['Less than 270°, for example 262°', 'More than 270°, for example 278°', 'Exactly 270°', '180°'], c: 0, why: 'South is on your left. The nose points into the wind, so to the left.' } },
  { t: 'At decision height', s: 'Who decides?',
    set: { scn: 'par', scope: 'par', beam: 'none', low: true, ceil: 420, vis: true, from: ['nm4', 40], view: 'pilot', rate: 1 }, labels: [],
    b: `<p>Down here it is grey. At <b>200 ft</b> above the runway you look up: <b><span data-v="see"></span></b>.</p>
<ul><li><b>You</b> decide, not the controller. If you see the runway or its lights, you land by eye.</li><li>If not, you go around at once.</li><li>The controller may keep talking below the decision height, but this is only advice.</li><li>The <b>landing clearance</b> must come before 2 NM. Without it the controller sends you around.</li></ul>`,
    acts: [['vis:1|clr:1|ceil:420|from:nm4,40', 'Cloud base 420 ft'], ['vis:0|clr:1|ceil:90|from:nm4,40', 'Cloud base 90 ft'], ['vis:1|clr:0|ceil:420|from:nm4,10', 'No landing clearance'], ['view:pilot', 'Pilot'], ['view:side', 'Side'], ['view:chase', 'Behind']],
    x: 'Missed approach on the order of the controller: no landing clearance by 2 NM, dangerous position, traffic conflict, or by order of the tower.',
    q: { q: 'At decision height on a PAR the controller says “on track, on glide path”, but you see nothing. What do you do?', a: ['Go around', 'Continue, the radar is precise', 'Hold your height until you see something', 'Ask for another decision height'], c: 0, why: 'Without visual reference there is no landing from this height.' } },
  { t: 'Silence', s: 'When the voice stops',
    set: { scn: 'par', scope: 'par', beam: 'both', fail: 'radio', from: ['fail', -12], view: 'chase', rate: 1 }, labels: [],
    b: `<p>Count along. On final there should be a message about every 5 seconds. Last message: <b><span data-v="sil"></span></b> ago.</p>
<ul><li>Longer than <b>5 seconds</b> without a word on a PAR final: assume that the radio has failed.</li><li>Then: continue <b>visually</b> if you can, otherwise go around and follow the procedure you were given at the start.</li><li>Do not keep following the last heading. It was only good for a few seconds.</li></ul>`,
    acts: [['fail:radio|from:fail,-12', 'Radio fails'], ['fail:none|from:nm4,-20', 'Radio works'], ['view:chase', 'Behind'], ['view:side', 'Side'], ['view:pilot', 'Pilot']],
    x: 'Radar approach transmissions: no interruption of more than 5 seconds. On an SRA this applies within 4 NM.',
    q: { q: 'PAR final in cloud. You have heard nothing for 10 seconds. What is right?', a: ['Go around as briefed', 'Continue to 200 ft on the last heading', 'Descend faster', 'Wait one more minute'], c: 0, why: 'No voice means no guidance.' } },
  { t: 'Half a radar', s: 'Elevation fails',
    set: { scn: 'par', scope: 'par', beam: 'az', fail: 'el', from: ['fail', -12], view: 'scr', rate: 2 }, labels: [],
    b: `<p>The upper picture goes dark: the elevation part has failed. Azimuth still works. The approach can go on, but it is <b>no longer a precision approach</b>.</p>
<ul><li>You hear distances and the altitudes you should have, just as on an SRA.</li><li>The <b>minimum rises</b>, here to 250 ft. Set it at once.</li><li>If the complete radar fails, you go around or continue visually.</li></ul>`,
    acts: [['fail:el|from:fail,-12', 'Elevation fails'], ['fail:none|from:nm4,-30', 'All good'], ['view:scr', 'Radar screen'], ['view:over', 'Overview'], ['view:side', 'Side'], ['view:chase', 'Behind']],
    x: 'PAR without elevation = azimuth only. Use the published minima of the surveillance radar approach.',
    q: { q: 'The elevation element fails on a PAR approach. Which minima apply if it is continued?', a: ['Those of the surveillance radar approach', 'Still 200 ft', 'CAT III minima', 'None'], c: 0, why: 'Without a measured glide path it is a non-precision approach.' } },
  { t: 'Why it still exists', s: 'PAR, SRA and ILS side by side',
    set: { scn: 'par', scope: 'par', beam: 'both', from: ['gp', 10], view: 'over', rate: 3 }, labels: ['Precision radar', 'A321neo'],
    b: `<p>Most airliners never fly a PAR approach. Air forces still use it, because it works for <b>every aircraft with a radio</b>, even with failed navigation equipment, and the unit can be moved on a truck.</p>
<ul><li><b>ILS</b>: the aircraft measures. Any number of aircraft one after another, down to CAT III.</li><li><b>PAR</b>: the controller measures. One trained controller per aircraft, DH 200 ft.</li><li><b>SRA</b>: the controller measures position only. MDH 250 to 350 ft.</li></ul>`,
    acts: [['scn:par|scope:par|beam:both|from:gp,10', 'PAR'], ['scn:sra|scope:ppi|beam:asr|from:gp,10', 'SRA'], ['scn:vec|scope:ppi|beam:none|from:gp,5', 'ILS'], ...PV],
    x: 'Ground-interpreted aids: SRA, PAR, VDF. Pilot-interpreted aids: ILS, VOR, NDB, GNSS.',
    q: { q: 'What is the main drawback of PAR at a busy airport?', a: ['A controller can talk down only one aircraft at a time', 'It needs a special receiver in the aircraft', 'It works only by day', 'It cannot measure distance'], c: 0, why: 'The controller speaks almost without a break on one frequency.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'radar-vectors', open: setupLesson, act, isActive: lesActive, after: lesAfter }); }
const mTx = m => (Math.abs(m) < 1000 ? fmt(Math.round(Math.abs(m) / 5) * 5) + ' m' : (Math.abs(m) / 1000).toFixed(1) + ' km'), sideT = a => (Math.abs(a.r) < 25 ? 'on the centre line' : mTx(a.r) + (a.r > 0 ? ' right' : ' left') + ' of it');
const ftR = v => fmt(Math.round(v / 10) * 10) + ' ft', ftH = v => fmt(Math.round(v / 50) * 50) + ' ft';
const vertT = a => { const d = a.ft - pathFt(a.nm); return a.nm < 0.3 ? 'over the runway' : FL.P.gp === undefined || S.t < FL.P.gp ? 'still below the glide path' : Math.abs(d) < 20 ? 'on the glide path' : ftR(Math.abs(d)) + (d > 0 ? ' too high' : ' too low'); };
const lastSay = () => { let t = null; for (const e of FL.EV) if (e.s === 'Controller' && e.t <= S.t) t = e.t; return t; };
function lesVal(k) {
  const a = S.ac, I = FL.s.int, P = FL.P;
  switch (k) {
    case 'wind': return S.wk ? (S.scn === 'drift' ? `${S.wk} kt wind from the south` : `${p3(S.wd)}° with ${S.wk} kt`) : S.scn === 'drift' ? 'calm air mass' : 'nowhere, it is calm';
    case 'trk': return p3(a.trk) + '°'; case 'hdg': return p3(a.hdg) + '°'; case 'drift': { const d = Math.round(w180(a.trk - a.hdg)); return d ? Math.abs(d) + '° to the ' + (d > 0 ? 'right' : 'left') : 'zero'; }
    case 'mva': return fmt(mvaAt(a.x, a.z).ft) + ' ft'; case 'alt': return ftR(S.cold ? a.ind : a.ft); case 'agl': return ftH(a.ft - hAt(a.x, a.z) / FTK);
    case 'ind': return ftR(a.ind); case 'true': return ftR(a.ft); case 'close': return p3(270 - S.ang); case 'ang': return S.ang + '°'; case 'over': return FL.s.over < 60 ? 'only ' + mTx(FL.s.over) : mTx(FL.s.over);
    case 'lvl': return FL.s.lvl.toFixed(1) + ' NM'; case 'res': return FL.s.P.high === undefined ? 'glide path from below, as it should be' : FL.s.P.ga !== undefined ? 'go-around' : `it catches the path only at ${FL.s.capNm.toFixed(1)} NM`;
    case 'dist': return Math.max(0, a.nm).toFixed(1) + ' NM'; case 'should': return ftR(Math.min(pathFt(Math.max(0, a.nm)), S.alt)); case 'end': return S.end === 0.5 ? '½ NM' : S.end + ' NM'; case 'mdh': return { 2: '350 ft', 1: '300 ft', 0.5: '250 ft' }[S.end];
    case 'd4': return mTx(a.gs * KT * 4); case 'd1': return mTx(a.gs * KT); case 'side': return sideT(a); case 'vert': return vertT(a); case 'incov': return inPar(a) ? 'inside' : 'outside';
    case 'eaz': return '±' + Math.round(errAz(parD(a))) + ' m'; case 'eel': return '±' + Math.round(errEl(parD(a))) + ' m'; case 'gs': return Math.round(a.gs) + ' kt'; case 'gs5': return fmt(Math.round(a.gs) * 5) + ' ft/min'; case 'vs': return fmt(Math.abs(Math.round(a.vs / 10) * 10)) + ' ft/min';
    case 'see': return P.dh === undefined || S.t < P.dh ? (a.ft - THR_FT > 200 ? 'not there yet' : 'nothing') : S.vis ? 'the runway is there' : 'nothing but cloud'; case 'sil': { const t = lastSay(); return t === null ? 'none yet' : Math.floor(S.t - t) + ' s'; }
  }
  return '';
}
function lesAfter() { if (!S.ac || !FL) return; $$('#lessons [data-v]').forEach(e => { const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
function setupLesson(k) {
  if (k < 0) return; const s = lessonItems[k].set || {}; quizOff(); const vo = S.voice; Object.assign(S, DEF); S.voice = vo; for (const n of Object.keys(DEF)) if (s[n] !== undefined) S[n] = s[n];
  S.clk = 0; startAt(...(s.from || ['go', 0])); go(s.view || 'over'); syncUi();
}
// Startpunkt: Phase plus Sekunden
function startAt(ph, dt) { S.from = [ph, dt || 0]; callT = 0; S.hold = 0; flight(); const p = FL.P[ph] === undefined ? 0 : FL.P[ph]; S.t = clamp(p + (dt || 0), 0, flEnd() - 1); S.evT = S.t - 0.01; acUpdate(); placeAc(-1); }
// Knöpfe: «Schlüssel:Wert», mehrere mit | getrennt. view und from haben eigene Regeln, alle anderen setzen einen Wert in S.
const NUM = { ang: 1, D: 1, alt: 1, wk: 1, wd: 1, y0: 1, end: 1, app: 1, ceil: 1 }, BOOL = { corr: 1, cold: 1, say: 1, vis: 1, clr: 1, cov: 1, voice: 1, low: 1, mva: 1, acc: 1 };
function act(code) {
  let re = false, vw = null, fr = null; const v0 = S.view;
  for (const c of code.split('|')) { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'view') vw = v; else if (k === 'from') { const [p, d] = v.split(','); fr = [p, +d]; } else { const n = NUM[k] ? +v : BOOL[k] ? v === '1' : v; if ((k in FLY || k === 'scn') && S[k] !== n) re = true; S[k] = n; } }
  if (code === 'voice:1') speak('Voice on'); if (code === 'voice:0') hush();
  if (vw && code.startsWith('view') && !code.includes('|')) { go(vw); return; }
  if (fr) startAt(...fr); else if (re) startAt(...S.from); acUpdate(); if (vw || fr || re || /cov:/.test(code)) go(vw || v0); S.play = true; syncUi();
}
function lesActive(code) { const m = code.includes('|'); return code.split('|').every(c => { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'view') return m || S.view === v; if (k === 'from') return S.from[0] === v.split(',')[0] && S.from[1] === +v.split(',')[1]; return NUM[k] ? Math.abs(S[k] - +v) < 1e-6 : BOOL[k] ? S[k] === (v === '1') : S[k] === v; }); }
