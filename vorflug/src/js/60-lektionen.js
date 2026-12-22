// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Begegnung, Licht oder Signal und die Ansicht ein.
// Inhalt nach SERA.3201 bis 3215 und SERA.11015 (EU 923/2012), ICAO Annex 2 und den Lernzielen 010 Air Law.
const LESSONS = [
  { g: 'See and avoid' },
  { t: 'Constant bearing means collision', s: 'What a collision course looks like',
    set: { mode: 'enc', own: 'c172', oth: 'c172', chi: 270, act: 'none', view: 'pilot' }, labels: ['Traffic'],
    b: `<p>You sit in a Cessna 172. Another Cessna comes from the right at the same level. It <b>stays at the same place in your windscreen</b> and only gets bigger: that is a collision course.</p>
<ul><li>If its bearing changes, it passes ahead or behind.</li><li>A target without movement is hard to see. Scan in small steps and move your head to look behind the window posts.</li><li>From the outside, the red line between the aircraft keeps its direction.</li></ul>`,
    acts: [['view:pilot', 'Pilot'], ['view:top', 'From above'], ['act:rule', 'You give way'], ['act:none', 'Nobody turns']],
    x: 'Constant relative bearing with decreasing range means a risk of collision.',
    q: { q: 'Traffic at your level stays at the same spot in the windscreen and grows. What does it mean?', a: ['You are on a collision course', 'It flies away from you', 'It passes behind you', 'It is much higher'], c: 0, why: 'The bearing is constant and the distance falls: without action you meet.' } },
  { t: 'What right of way means', s: 'Hold heading and speed, but stay alert',
    set: { mode: 'enc', own: 'c172', oth: 'c172', chi: 90, act: 'rule', view: 'over' }, labels: ['You', 'Traffic'],
    b: `<p>The other Cessna comes from your left. You have the <b>right of way</b>: you <b>maintain heading and speed</b>, so that the other pilot can plan. The other aircraft turns and passes <b>behind</b> you.</p>
<ul><li>The one that gives way does not pass <b>over, under or in front</b>, unless well clear, and thinks of wake turbulence.</li><li>Right of way never frees you from avoiding a collision. If the other one does nothing, you act.</li><li>If you know that the other aircraft can hardly manoeuvre, you give way.</li></ul>`,
    acts: [['act:rule', 'It gives way'], ['act:late', 'It fails, you act'], ['view:over', 'Overview'], ['view:pilot', 'Pilot']],
    x: 'SERA.3201: nothing relieves the pilot-in-command of the responsibility to take the action, including ACAS resolution advisories, that will best avert a collision.',
    q: { q: 'You have the right of way, but the other aircraft does not react. What do you do?', a: ['Take action to avert the collision', 'Hold heading and speed in any case', 'Flash the landing lights and continue', 'Wait for ATC'], c: 0, why: 'The duty to avoid a collision always stays with the pilot-in-command.' } },
  { g: 'Right of way in flight' },
  { t: 'Head-on', s: 'Both turn right',
    set: { mode: 'enc', own: 'c172', oth: 'dash8', chi: 180, act: 'rule', view: 'over' }, labels: ['You', 'Traffic'],
    b: `<p>A Cessna 172 and a Dash 8-400 meet head-on. When there is a danger of collision, <b>each aircraft alters its heading to the right</b>. They pass left side to left side.</p>
<ul><li>Together they close at about <b>310 kt</b>, that is 160 m every second.</li><li>See what happens if one pilot turns left.</li></ul>`,
    acts: [['act:rule', 'Both right'], ['act:left', 'You turn left'], ['view:pilot', 'Pilot'], ['view:over', 'Overview']],
    x: 'The rule applies head-on “or approximately so”. SERA gives no angle for it. Both alter heading to the right.',
    q: { q: 'Two aeroplanes approach head-on. Who gives way?', a: ['Both, by turning right', 'The slower one', 'The one with the other on its right', 'The lighter one'], c: 0, why: 'Head-on, both alter heading to the right.' } },
  { t: 'Traffic from the right', s: 'You give way',
    set: { mode: 'enc', own: 'c172', oth: 'c172', chi: 270, act: 'rule', view: 'over' }, labels: ['You', 'Traffic'],
    b: `<p>Two aeroplanes converge at about the same level. The one that has the <b>other on its right gives way</b>. Here that is you: turn right, pass behind, then go back to your heading.</p>
<ul><li>The other Cessna holds heading and speed.</li><li>Change the crossing angle and watch the manoeuvre.</li></ul>`,
    acts: [['chi:270', '90° crossing'], ['chi:235', 'Nearly opposite'], ['chi:310', 'Nearly parallel'], ['view:pilot', 'Pilot'], ['view:top', 'From above'], ['view:over', 'Overview']],
    x: 'Converging at approximately the same level: the aircraft that has the other on its right gives way. The exceptions are the classes in the next lessons.',
    q: { q: 'Two aeroplanes converge at the same level. Yours sees the other on its right. Who gives way?', a: ['You', 'The other one', 'Both turn right', 'The faster one'], c: 0, why: 'The one that has the other on its right gives way.' } },
  { t: 'Overtaking', s: 'Less than 70° off the tail',
    set: { mode: 'enc', own: 'c172', oth: 'zep', chi: 25, act: 'rule', view: 'over', rate: 4 }, labels: ['You', 'Traffic'],
    b: `<p>You catch up with a Zeppelin NT. You are <b>overtaking</b> because you come from behind, inside the amber sector: <b>less than 70°</b> from its plane of symmetry.</p>
<ul><li>The <b>overtaken</b> aircraft has the right of way.</li><li>You alter heading to the <b>right</b>, whether climbing, descending or level, and keep clear until you are <b>entirely past</b>.</li><li>No later change of position relieves you of this duty.</li></ul>`,
    acts: [['view:over', 'Overview'], ['view:top', 'From above'], ['view:pilot', 'Pilot'], ['act:none', 'Nobody turns'], ['act:rule', 'Overtake right']],
    x: 'Overtaking: from the rear on a line less than 70° from the plane of symmetry. At night this is the area where you see neither the red nor the green light.',
    q: { q: 'You approach another aeroplane from 60° off its tail, faster than it. Which rule applies?', a: ['Overtaking: it has the right of way, you pass to the right', 'Converging: the one on the right has priority', 'Head-on: both turn right', 'The faster one has priority'], c: 0, why: '60° is less than 70°: you are overtaking.' } },
  { g: 'Order of aircraft' },
  { t: 'The balloon always first', s: 'It cannot steer',
    set: { mode: 'enc', own: 'c172', oth: 'bal', chi: 90, act: 'rule', view: 'over' }, labels: ['You', 'Traffic'],
    b: `<p>A hot-air balloon, a Cameron Z-105, drifts with the wind. It comes from the left, but it is <b>not</b> you who has priority: <b>everybody gives way to balloons</b>.</p>
<p>When aircraft of different classes converge, this order counts before “right before left”:</p>
<ul><li>Aeroplane → <b>airship</b> → <b>sailplane</b> → <b>balloon</b>.</li><li>Each one gives way to those further along the line.</li></ul>`,
    acts: [['view:close', 'Balloon'], ['view:pilot', 'Pilot'], ['view:over', 'Overview'], ['oth:bal', 'Balloon ahead'], ['oth:zep', 'Airship ahead']],
    x: 'Power-driven heavier-than-air aircraft give way to airships, sailplanes and balloons. The less an aircraft can manoeuvre, the more priority it has.',
    q: { q: 'A sailplane and a balloon converge. Who gives way?', a: ['The sailplane', 'The balloon', 'The one with the other on its right', 'Both turn right'], c: 0, why: 'Sailplanes give way to balloons.' } },
  { t: 'Sailplanes', s: 'Before airships and aeroplanes',
    set: { mode: 'enc', own: 'c172', oth: 'ask21', chi: 70, act: 'rule', view: 'over' }, labels: ['You', 'Traffic'],
    b: `<p>An ASK 21 sailplane comes from the left. Both powered aeroplanes and airships <b>give way to sailplanes</b>, so you turn and pass behind it.</p>
<ul><li>Two sailplanes among themselves use the normal rules: head-on both turn right, converging the one on the right has priority.</li><li>Only when <b>overtaking another sailplane</b> may a sailplane turn right <b>or left</b>.</li></ul>`,
    acts: [['own:c172', 'You: Cessna 172'], ['own:zep', 'You: Zeppelin NT'], ['view:close', 'Sailplane'], ['view:over', 'Overview']],
    x: 'Airships give way to sailplanes and balloons, sailplanes give way to balloons.',
    q: { q: 'An airship and a sailplane converge. The sailplane is on the left of the airship. Who gives way?', a: ['The airship', 'The sailplane', 'Both', 'The higher one'], c: 0, why: 'The classes come first: airships give way to sailplanes.' } },
  { t: 'Airships', s: 'Zeppelin against Cessna',
    set: { mode: 'enc', own: 'c172', oth: 'zep', chi: 90, act: 'rule', view: 'over' }, labels: ['You', 'Traffic'],
    b: `<p>The Zeppelin NT is 75 m long and turns slowly. It is power-driven, but <b>aeroplanes give way to airships</b>, from the left as well.</p>
<ul><li>The airship itself gives way to sailplanes and balloons.</li><li>Two airships among themselves: the one with the other on its right gives way.</li></ul>`,
    acts: [['view:close', 'Zeppelin'], ['view:over', 'Overview'], ['chi:90', 'From the left'], ['chi:270', 'From the right']],
    x: 'An airship is power-driven, but not heavier than air. That is why the rule speaks of “power-driven heavier-than-air aircraft”.',
    q: { q: 'Your aeroplane converges with an airship that is on your left. Who gives way?', a: ['You', 'The airship', 'Both turn right', 'Nobody'], c: 0, why: 'Aeroplanes give way to airships, whatever the side.' } },
  { t: 'Aircraft that tow', s: 'Power-driven aircraft give way',
    set: { mode: 'enc', own: 'c172', oth: 'tow', chi: 90, act: 'rule', view: 'over' }, labels: ['You', 'Traffic'],
    b: `<p>A Cessna 172 tows an ASK 21 on a long rope. Power-driven aircraft <b>give way to aircraft that are seen to be towing</b> other aircraft or objects, for example a sailplane or a banner.</p>
<ul><li>Pass behind the whole train, not between tug and glider.</li><li>The tug is still a power-driven aeroplane: it gives way to balloons, sailplanes and airships.</li></ul>`,
    acts: [['view:close', 'Tug and glider'], ['view:top', 'From above'], ['view:over', 'Overview'], ['act:none', 'Nobody turns'], ['act:rule', 'You give way']],
    x: 'The wording is “seen to be towing”: you must be able to recognise it.',
    q: { q: 'You fly an A321 and converge with a tug that tows a sailplane from your left. Who gives way?', a: ['You', 'The tug', 'The one with the other on its right', 'The faster one'], c: 0, why: 'Power-driven aircraft give way to aircraft seen to be towing.' } },
  { g: 'Landing' },
  { t: 'The lower one lands first', s: 'But it may not cut in',
    set: { mode: 'land', land: 'lower', act: 'rule', view: 'over', rate: 4 }, labels: ['You', 'Traffic', 'RWY 27'],
    b: `<p>Your A321neo and a Cessna 172 approach the same runway. An aircraft in flight gives way to aircraft <b>landing or on final</b>. If two approach to land, the <b>higher gives way to the lower</b>.</p>
<ul><li>You are higher, so you break off and fly another circuit.</li><li>The lower one may <b>not</b> use this rule to <b>cut in front</b> of an aircraft on final, or to overtake it. In the second scene the Cessna is lower on base, but you are on final: the Cessna goes behind.</li></ul>`,
    acts: [['land:lower', 'Higher and lower'], ['land:cutin', 'No cutting in'], ['act:none', 'Rule broken'], ['act:rule', 'By the rule'], ['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: 'Two parts belong together: lower before higher, and no cutting in or overtaking on final.',
    q: { q: 'You are on short final. A lower aircraft on base wants to turn in ahead of you. May it?', a: ['No, it may not cut in front of an aircraft on final', 'Yes, the lower one always goes first', 'Yes, if it is slower', 'Yes, if it calls on the radio'], c: 0, why: 'The lower aircraft may not take advantage of the rule to cut in front of another on final.' } },
  { t: 'Sailplane and emergency', s: 'Who else lands before you',
    set: { mode: 'land', land: 'glider', act: 'rule', view: 'over', rate: 4 }, labels: ['You', 'Traffic', 'RWY 27'],
    b: `<p>On approach, power-driven aeroplanes give way to <b>sailplanes</b>. A sailplane cannot go around. You make a turn on final and let it land.</p>
<ul><li>If you know that another aircraft is <b>compelled to land</b>, you give way to it. In the second scene a Cessna has lost its engine and the A321neo goes around.</li></ul>`,
    acts: [['land:glider', 'Sailplane'], ['land:emerg', 'Engine failure'], ['view:close', 'Traffic'], ['view:over', 'Overview']],
    x: 'An aircraft compelled to land has priority over everybody, even over an aircraft on short final.',
    q: { q: 'You are number one on final. ATC reports a Cessna with an engine failure that must land now. What is right?', a: ['Give way and go around', 'Land, you are number one', 'Land if you are lower', 'Ask it to extend'], c: 0, why: 'Give way to an aircraft that is compelled to land.' } },
  { g: 'Lights' },
  { t: 'Red, green, white', s: '110° · 110° · 140°',
    set: { mode: 'light', lt: 'c172', asp: -60, night: true, view: 'arcs' }, labels: ['Red', 'Green', 'White'],
    b: `<p>At night the <b>navigation lights</b> show where an aircraft is going:</p>
<ul><li><b>Red</b> on the left wing, from straight ahead to 110° left.</li><li><b>Green</b> on the right wing, from straight ahead to 110° right.</li><li><b>White</b> at the tail, over the remaining 140°.</li></ul>
<ul><li>Move the viewer around the aircraft and see which light is visible.</li></ul>`,
    acts: [['asp:-60', 'See its left'], ['asp:60', 'See its right'], ['asp:0', 'From ahead'], ['asp:180', 'From behind'], ['view:eye', 'Your eye'], ['view:arcs', 'Light arcs']],
    x: 'The white arc is 140°, that is 70° to each side of the tail. This is the same 70° as in the overtaking rule.',
    q: { q: 'Over which arc is the white tail light visible?', a: ['140°', '110°', '180°', '70°'], c: 0, why: '360° − 2 × 110° = 140°.' } },
  { t: 'Red light on the right: you give way', s: 'Reading lights in the dark',
    set: { mode: 'enc', own: 'c172', oth: 'c172', chi: 270, act: 'rule', night: true, view: 'pilot' }, labels: ['Traffic'],
    b: `<p>Night. Ahead on the right you see a <b>red</b> light with a steady bearing. You look at the <b>left side</b> of an aircraft, and it crosses from right to left. It is on your right, so <b>you give way</b>.</p>
<ul><li><b>Green</b> on your left: you see its right side, it crosses from left to right and gives way to you.</li></ul>`,
    acts: [['chi:270', 'Red on the right'], ['chi:90', 'Green on the left'], ['view:pilot', 'Pilot'], ['view:over', 'Overview']],
    x: 'Memory aid for crossing aeroplanes: red means stop, you give way. Green means go, but keep watching.',
    q: { q: 'At night you see only a green light to your left, bearing constant. Which statement is right?', a: ['It gives way to you', 'You give way to it', 'It flies away from you', 'It is overtaking you'], c: 0, why: 'You see its right side: you are on its right, so it gives way.' } },
  { t: 'Red and green, or only white', s: 'Head-on and overtaking at night',
    set: { mode: 'enc', own: 'c172', oth: 'dash8', chi: 180, act: 'rule', night: true, view: 'pilot' }, labels: ['Traffic'],
    b: `<p><b>Red and green</b> together: the aircraft comes straight at you. It is head-on, and both turn right. Afterwards you see only red: you pass left to left.</p>
<ul><li><b>Only white</b>, and you get closer: you are <b>overtaking</b>. It has the right of way, you pass on its right.</li></ul>`,
    acts: [['night:headon', 'Head-on'], ['night:overtake', 'Overtaking'], ['view:pilot', 'Pilot'], ['view:over', 'Overview']],
    x: 'Head-on, the green light of the other aircraft appears on your left and the red on your right.',
    q: { q: 'You see a red and a green light at the same height, green left and red right. What is it?', a: ['An aircraft coming head-on', 'An aircraft flying away', 'An aircraft crossing to the left', 'Two aircraft'], c: 0, why: 'Its right wing (green) is on your left: it flies towards you.' } },
  { t: 'Anti-collision lights', s: 'By day as well',
    set: { mode: 'light', lt: 'a321', asp: 40, night: true, view: 'eye' }, labels: ['Traffic'],
    b: `<p><b>Anti-collision lights</b> attract attention: the red <b>beacon</b> and the white <b>strobes</b>. In flight at night an aircraft shows anti-collision lights <b>and</b> navigation lights. Balloons need no navigation lights.</p>
<ul><li><b>By day</b>, an aircraft that is fitted with anti-collision lights shows them too, in flight and when it taxies or is towed.</li><li>The pilot may switch off or dim flashing lights if they disturb the work or dazzle an observer.</li><li>No other lights if they could be mistaken for these.</li></ul>`,
    acts: [['strobe:1', 'Lights on'], ['strobe:0', 'Lights off'], ['night:0', 'Day'], ['night:1', 'Night'], ['lt:a321', 'A321neo'], ['lt:zep', 'Zeppelin NT']],
    x: 'SERA.3215 speaks of “night”. For a night flight the lights are on in the air and on the movement area; a taxiing aircraft shows its navigation lights as well.',
    q: { q: 'When does an aircraft fitted with anti-collision lights show them in flight?', a: ['By day and by night', 'Only by night', 'Only in cloud', 'Only below 10,000 ft'], c: 0, why: 'If fitted, they are displayed by day as well.' } },
  { g: 'Interception' },
  { t: 'How an interceptor approaches', s: 'Three phases',
    set: { mode: 'int', int: 'ident', view: 'over' }, labels: ['Interceptor', 'You', 'Wingman'],
    b: `<p>Two F/A-18C identify your A321neo. The interception of civil aircraft is a last resort and follows a fixed pattern:</p>
<ul><li><b>Phase I</b>: from astern. The leader comes to your left, slightly above and ahead, at first not closer than <b>300 m</b>. The wingman stays behind and above.</li><li><b>Phase II</b>: the leader closes in gently, no closer than necessary to identify you.</li><li><b>Phase III</b>: it breaks away gently in a shallow dive.</li></ul>`,
    acts: [['t:0', 'Phase I'], ['t:28', 'Phase II'], ['t:50', 'Phase III'], ['view:pilot', 'Your window'], ['view:close', 'Interceptor'], ['view:over', 'Formation']],
    x: 'Leader: normally on the left, because the pilot-in-command sits there. If you fly a helicopter, it takes the right side.',
    q: { q: 'Where does the leader of the interceptors normally position itself?', a: ['Left, slightly above and ahead of you', 'Right, slightly below', 'Directly ahead', 'Directly above'], c: 0, why: 'From there the pilot-in-command can see the signals.' } },
  { t: 'What you do at once', s: '121.5 · 7700 · follow',
    set: { mode: 'int', int: 's1', view: 'pilot' }, labels: ['Interceptor'],
    b: `<p>If you are intercepted, you <b>immediately</b>:</p>
<ul><li><b>follow</b> the instructions of the interceptor and answer its visual signals,</li><li><b>notify ATS</b> if possible,</li><li>call on <b>121.5 MHz</b> with your identity and the nature of the flight, and on 243 MHz if practicable,</li><li>squawk <b>7700</b>, unless ATS says otherwise, and select the emergency function of ADS-B or ADS-C.</li></ul>
<p>If instructions from <b>any other source conflict</b> with those of the interceptor, ask for clarification at once and <b>continue to comply with the interceptor</b>.</p>`,
    acts: [['view:pilot', 'Your window'], ['view:over', 'Formation'], ['tab:int', 'Radio phrases']],
    x: 'Without a common language: CALL SIGN, WILCO, CAN NOT, REPEAT, AM LOST, MAYDAY, HIJACK, LAND, DESCEND. Each phrase is sent twice.',
    q: { q: 'Radar tells you to turn right while the interceptor signals to follow it left. You …', a: ['follow the interceptor and ask for clarification', 'follow radar', 'hold present heading', 'choose the safer one yourself'], c: 0, why: 'The interceptor comes first, while you request immediate clarification.' } },
  { t: 'Series 1: follow me', s: 'Rocking wings',
    set: { mode: 'int', int: 's1', view: 'over' }, labels: ['Interceptor', 'You'],
    b: `<p>The interceptor <b>rocks its wings</b> and flashes its navigation lights at irregular intervals. It means: <b>you have been intercepted, follow me</b>.</p>
<ul><li>You answer in the same way: <b>rock the wings</b>, flash the navigation lights, and follow.</li><li>Then it makes a <b>slow level turn</b>, normally to the <b>left</b>, onto the desired heading.</li><li>The signal is the same by day and by night.</li></ul>`,
    acts: [['t:0', 'Its signal'], ['t:13', 'Your answer'], ['t:22', 'The turn'], ['view:pilot', 'Your window'], ['night:1', 'Night'], ['night:0', 'Day']],
    x: 'Weather or terrain may force the interceptor to take the right side and turn right. For an intercepted helicopter the right side is normal.',
    q: { q: 'How do you acknowledge “follow me”?', a: ['Rock the wings, flash the navigation lights irregularly, and follow', 'Lower the landing gear', 'Climbing turn to the left', 'Switch all lights off'], c: 0, why: 'You repeat the signal and follow.' } },
  { t: 'Series 2: you may proceed', s: 'Abrupt breakaway',
    set: { mode: 'int', int: 's2', view: 'over' }, labels: ['Interceptor', 'You'],
    b: `<p>The interceptor breaks away <b>abruptly</b> in a <b>climbing turn of 90° or more</b>, without crossing your line of flight. It means: <b>you may proceed</b>.</p>
<ul><li>You acknowledge by <b>rocking the wings</b>.</li><li>Do not mix this up with phase III of the identification: that is a gentle, shallow dive.</li></ul>`,
    acts: [['t:7', 'Breakaway'], ['t:16', 'Your answer'], ['view:pilot', 'Your window'], ['view:over', 'Formation']],
    x: 'Climbing turn, 90° or more, not across your path: released.',
    q: { q: 'The interceptor makes an abrupt climbing turn of more than 90° away from you. What does it say?', a: ['You may proceed', 'Follow me', 'Land at this aerodrome', 'You are in a prohibited area'], c: 0, why: 'This is the signal of series 2. Answer by rocking your wings.' } },
  { t: 'Series 3: land here', s: 'Gear down, landing lights on',
    set: { mode: 'int', int: 's3', view: 'over', rate: 4 }, labels: ['Interceptor', 'You', 'RWY 27'],
    b: `<p>The interceptor <b>lowers its landing gear</b>, shows <b>steady landing lights</b> and <b>overflies the runway in use</b>. It means: <b>land at this aerodrome</b>.</p>
<ul><li>You lower your gear, show steady landing lights and follow.</li><li>After you have overflown the runway, you land <b>if you consider it safe</b>.</li></ul>`,
    acts: [['t:0', 'Its signal'], ['t:52', 'Over the runway'], ['t:285', 'Landing'], ['view:pilot', 'Your window'], ['view:field', 'Aerodrome'], ['view:over', 'Formation']],
    x: 'Steady landing lights belong to “land here”. Flashing landing lights belong to “aerodrome inadequate”.',
    q: { q: 'Which signal means “land at this aerodrome”?', a: ['Gear down, steady landing lights, overflying the runway', 'Rocking the wings', 'All lights on and off at regular intervals', 'Climbing turn of 90°'], c: 0, why: 'Series 3. You answer in the same way.' } },
  { t: 'Series 4: aerodrome inadequate', s: 'Gear up, 1,000 to 2,000 ft',
    set: { mode: 'int', int: 's4', view: 'over', rate: 2 }, labels: ['Interceptor', 'You', 'RWY 27'],
    b: `<p>Suppose this runway is too short for your landing mass. You <b>raise the landing gear</b> and <b>flash the landing lights</b> while you pass over the runway between <b>1,000 and 2,000 ft</b> above the aerodrome, and you keep circling.</p>
<ul><li>If the interceptor wants to lead you to another aerodrome, it raises its gear and repeats <b>series 1</b>.</li><li>If it releases you, it gives <b>series 2</b>.</li></ul>`,
    acts: [['t:12', 'Your signal'], ['t:74', 'Its answer'], ['view:chase', 'Behind'], ['view:field', 'Aerodrome'], ['view:over', 'Formation']],
    x: 'Height above the aerodrome: 300 m (1,000 ft) to 600 m (2,000 ft). If you cannot flash the landing lights, flash any other lights.',
    q: { q: 'How do you show that the designated aerodrome is inadequate?', a: ['Gear up, flash landing lights over the runway at 1,000 to 2,000 ft, keep circling', 'Rock the wings and climb', 'Gear down and go around', 'Switch all lights off'], c: 0, why: 'Series 4 of the signals by the intercepted aircraft.' } },
  { t: 'Cannot comply, or in distress', s: 'Regular or irregular lights',
    set: { mode: 'int', int: 's5', view: 'over', night: true }, labels: ['Interceptor', 'You'],
    b: `<p>Two signals use <b>all available lights</b>, and only the rhythm is different:</p>
<ul><li><b>Regular</b> on and off, clearly different from flashing lights: <b>I cannot comply</b>.</li><li><b>Irregular</b> flashing: <b>I am in distress</b>.</li></ul>
<ul><li>In both cases the interceptor answers with series 2.</li></ul>`,
    acts: [['int:s5', 'Cannot comply'], ['int:s6', 'In distress'], ['view:chase', 'Behind'], ['view:over', 'Formation']],
    x: 'Regular = cannot. Irregular = distress.',
    q: { q: 'An intercepted aircraft flashes all its lights at irregular intervals. It says:', a: ['I am in distress', 'I cannot comply', 'Aerodrome inadequate', 'I will follow'], c: 0, why: 'Irregular flashing of all lights means distress. Regular switching means cannot comply.' } },
  { t: 'When you are too slow', s: 'Race-track and rocking wings',
    set: { mode: 'int', int: 'slow', view: 'over', rate: 4 }, labels: ['Interceptor', 'You'],
    b: `<p>An F/A-18C cannot fly as slowly as your Cessna 172 at 105 kt. So it flies <b>race-track patterns</b> and <b>rocks its wings each time it passes</b> you.</p>
<ul><li>The meaning is the same as in series 1: follow me.</li><li>Expect wake turbulence behind it.</li></ul>`,
    acts: [['t:8', 'First pass'], ['view:pilot', 'Your window'], ['view:top', 'From above'], ['view:over', 'Overview']],
    x: 'Carry the interception procedures and signals on board. Checking that they are readily available is part of the flight preparation for international flights.',
    q: { q: 'Why does the interceptor fly race-tracks beside a slow aircraft?', a: ['It cannot fly as slowly, and rocks its wings at each pass', 'To warn of a restricted area', 'To show that it is in distress', 'To mark a holding pattern'], c: 0, why: 'The signal is series 1, repeated at each pass.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
const VIEW0 = { enc: 'over', land: 'over', light: 'arcs', int: 'over' };
let LES = null;
function setRun(o, view, tt) { Object.assign(S, o); S.from = tt || 0; S.t = S.from; S.hold = 0; S.said = ''; callT = 0; run(); night(); choose(); place(0); go(view || S.view, true); }
function setupLesson(k) { quizOff(); const o = Object.assign({}, DEF, lessonItems[k].set), v = o.view; delete o.view; S.play = true; setRun(o, v); syncUi(); }
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'vorflug', open: setupLesson, act, isActive: lesActive }); }
// Knöpfe: «view:…», «act:rule|none|left|late», «chi:Grad», «oth:…», «own:…», «land:…», «int:…», «asp:Grad», «lt:…», «night:0|1|headon|overtake», «strobe:0|1», «t:Sekunden», «tab:…»
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v; S.play = true;
  if (k === 'view') go(v); else if (k === 'tab') Rahmen.show(v, true);
  else if (k === 't') { S.t = S.from = n; S.hold = 0; S.said = ''; choose(); place(0); if (S.view !== 'pilot' || S.mode === 'int') go(S.view, true); }
  else if (k === 'asp') { S.asp = n; go(S.view); } else if (k === 'strobe') S.strobe = n === 1;
  else if (k === 'night') { if (v === 'headon') setRun({ night: true, oth: 'dash8', chi: 180, act: 'rule' }); else if (v === 'overtake') setRun({ night: true, oth: 'tow', chi: 8, act: 'rule' }, S.view); else { S.night = n === 1; night(); } }
  else if (k === 'lt') { setRun({ lt: v }); }
  else if (['act', 'chi', 'oth', 'own', 'land', 'int'].includes(k)) { const o = { [k]: k === 'chi' ? n : v }; if (['oth', 'own', 'chi', 'land'].includes(k)) o.act = 'rule'; if (k === 'land') o.mode = 'land'; if (k === 'int') o.mode = 'int'; setRun(o, k === 'land' && S.view === 'close' ? 'over' : S.view); }
  syncUi();
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v;
  if (k === 'view') return S.view === v; if (k === 'chi' || k === 'asp') return S[k] === n; if (k === 'strobe') return S.strobe === (n === 1);
  if (k === 'night') return v === 'headon' ? S.chi === 180 : v === 'overtake' ? S.oth === 'tow' : S.night === (n === 1); if (k === 'tab' || k === 't') return false; return S[k] === v;
}
