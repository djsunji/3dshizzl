// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Flug, Menschen, Startpunkt (Marke + Sekunden) und Ansicht ein.
// Inhalt nach EASA-Lernzielen 040 Human Performance und 070 Operational Procedures, Quellen im README.
// Zahlen aus dem Modell stehen als <span data-v="…"> im Text und werden in lesAfter gefüllt.
const VW = (...k) => k.map(v => ['view:' + v, VIEWS.find(q => q[0] === v)[1]]);
const VIEWS = [['crew', 'Crew', 'Crew'], ['behind', 'Jump seat', 'Jump'], ['pilot', 'Other pilot', 'Pilot'], ['door', 'Door', 'Door'], ['chase', 'Behind', 'Behind'], ['side', 'Side', 'Side'], ['cube', 'Risk cube', 'Cube']];
const LESSONS = [
  { g: 'What it looks like' },
  { t: 'Obvious incapacitation', s: 'Nobody can miss it',
    set: { ph: 'app', kind: 'collapse', at: 1150, from: ['evt', -4], view: 'crew' }, labels: ['Pilot flying', 'Pilot monitoring'],
    b: `<p>The captain flies the approach by hand and collapses. <b>Incapacitation</b> means that a crew member can no longer do the job, for whatever reason. This form is <b>obvious</b>: collapse, seizure, severe pain, loss of consciousness.</p>
<ul><li>It comes suddenly, and everybody sees it.</li><li>The danger is the body on the controls. Sink rate a moment after the collapse: up to <b><span data-v="sink"></span></b>.</li><li>Here the co-pilot has control after <b><span data-v="det"></span></b>.</li></ul>`,
    acts: [['kind:collapse|from:evt,-4', 'Collapse'], ['kind:seizure|from:evt,-4', 'Seizure'], ...VW('crew', 'behind', 'side')],
    x: 'Obvious incapacitation: loss of consciousness, seizure, severe pain or paralysis, usually with a sudden onset. It is easy to recognise, but may block the controls.',
    q: { q: 'Which is an example of obvious incapacitation?', a: ['A seizure', 'Slow decisions after a short night', 'Mild hypoxia', 'A low blood sugar'], c: 0, why: 'The other three develop quietly and count as subtle.' } },
  { t: 'Subtle incapacitation', s: 'Eyes open, nobody at home',
    set: { ph: 'app', kind: 'freeze', at: 1150, react: 'late', delay: 45, from: ['evt', -4], view: 'crew' }, labels: ['Pilot flying'],
    b: `<p>Look at the captain on the left of the aircraft. Can you see when it happens? The eyes stay open, the body stays upright, but skill and judgement are gone. This is <b>subtle</b> incapacitation, and it is the more dangerous form.</p>
<ul><li>It happened <b><span data-v="since"></span></b>.</li><li>Possible reasons: a small stroke, low blood sugar, hypoxia, extreme fatigue, medicines, alcohol, a mental block.</li><li>The person affected usually does not notice, or denies it.</li></ul>`,
    acts: [['kind:freeze|from:evt,-4', 'Subtle'], ['kind:collapse|from:evt,-4', 'Compare: obvious'], ...VW('crew', 'behind', 'pilot')],
    x: 'Subtle incapacitation: skills or judgement are lost with little or no outward sign. It can be partial and last from seconds to minutes.',
    q: { q: 'Why is subtle incapacitation more dangerous than obvious incapacitation?', a: ['It is discovered late', 'It always ends in death', 'It affects both pilots', 'It blocks the controls'], c: 0, why: 'Nobody takes over as long as nobody notices.' } },
  { t: 'The aircraft hides it', s: 'A released sidestick keeps the path',
    set: { ph: 'app', kind: 'freeze', at: 1300, react: 'late', delay: 60, from: ['evt', -3], view: 'side', rate: 2 }, labels: ['A321neo'],
    b: `<p>The captain has let go of the sidestick. Still, the A321neo does not dive: the flight control computers hold the last flight path. Since the event it has drifted only <b><span data-v="drift"></span></b>.</p>
<ul><li>With the autopilot on, there is no drift at all.</li><li>The red line shows where nobody is in control. The light blue line is the normal approach.</li><li>The first real sign comes when something has to be <b>done</b>: a call answered, a turn, flaps, the flare.</li></ul>`,
    acts: [['ph:app|kind:freeze|at:1300|react:late|delay:60|from:evt,-3', 'Hand-flown'], ['ph:crz|at:20|react:dev|from:evt,-3', 'Autopilot, cruise'], ...VW('side', 'chase', 'crew')],
    x: 'Good automation masks incapacitation. The path stays correct until an action is due.',
    q: { q: 'Cruise with autopilot, the pilot flying becomes unconscious without moving. What do the instruments show?', a: ['Nothing unusual', 'A slow descent', 'A speed drop', 'A master warning at once'], c: 0, why: 'The autopilot flies on. Only a missing answer reveals it.' } },
  { t: 'How often it happens', s: 'Rare, and mostly the stomach',
    set: { ph: 'crz', kind: 'freeze', at: 40, react: 'sop', from: ['go', 0], view: 'behind' }, labels: [],
    b: `<p>Australian figures: about <b>23 cases a year</b>, three out of four on large airliners. That is about <b>one in 34,000 flights</b>. The most frequent reason in airline operations is <b>gastrointestinal illness</b>, followed by laser strikes.</p>
<ul><li>In most of these cases the pilot could not return to duty on that flight. The second pilot landed the aircraft.</li><li>Heart disease is far rarer, but it is the main cause of <b>death</b> in the cockpit.</li><li>Surveys also show how often plain <b>fatigue</b> takes a pilot out of the loop.</li></ul>`,
    acts: VW('behind', 'crew', 'chase'),
    x: 'Most frequent cause: acute gastrointestinal illness. Most frequent cause of death: cardiovascular disease.',
    q: { q: 'What is the most frequent cause of pilot incapacitation in airline operations?', a: ['Gastrointestinal illness', 'Heart attack', 'Hypoxia', 'Epilepsy'], c: 0, why: 'It is so frequent because spoiled food and infections are frequent.' } },

  { g: 'Noticing it' },
  { t: 'Two calls, no answer', s: 'The two-communication rule',
    set: { ph: 'app', kind: 'freeze', at: 1150, react: 'sop', from: ['call1', -3], view: 'behind' }, labels: ['Pilot flying', 'Pilot monitoring'],
    b: `<p>Listen to the calls. "One thousand": no answer. "One thousand!": again nothing. Then the co-pilot takes control. That is the <b>two-communication rule</b>.</p>
<ul><li>No proper response to <b>two calls</b>: assume incapacitation.</li><li>It needs no diagnosis and no visible symptom.</li><li>From the first call to "I have control": <b><span data-v="c2t"></span></b>.</li></ul>`,
    acts: [['from:call1,-3', 'Again'], ['kind:none|from:h1000,-3', 'A healthy pilot answers'], ['kind:freeze|from:call1,-3', 'No answer'], ...VW('behind', 'crew', 'pilot')],
    x: 'Two-communication rule: suspect incapacitation when a crew member does not respond appropriately to two verbal communications.',
    q: { q: 'You call "One thousand" twice and get no response. The approach is stable. What now?', a: ['Take control', 'Wait for 500 ft', 'Call a third time', 'Call the cabin crew first'], c: 0, why: 'Two calls without an answer are enough, even when the aircraft is on the path.' } },
  { t: 'One call can be enough', s: 'When the flight path is already wrong',
    set: { ph: 'app', kind: 'collapse', at: 700, react: 'sop', from: ['evt', -4], view: 'side' }, labels: ['A321neo'],
    b: `<p>At 700 ft there is no time for two calls. The aircraft dives, the co-pilot calls "Sink rate" once and takes control after <b><span data-v="det"></span></b>. Lowest height: <b><span data-v="min"></span></b>.</p>
<ul><li><b>Significant deviation plus one call</b> without a response: act.</li><li>If the pilot flying answers and corrects, everything is fine.</li><li>If the answer makes no sense, it counts as no answer.</li></ul>`,
    acts: [['at:700|from:evt,-4', 'At 700 ft'], ['at:300|from:evt,-4', 'At 300 ft'], ['at:150|from:evt,-4', 'At 150 ft'], ...VW('side', 'crew', 'behind')],
    x: 'Failure to respond to one call together with a significant deviation from the flight profile is sufficient to assume incapacitation.',
    q: { q: 'Which situation calls for taking control after a single call?', a: ['Large deviation and no response', 'A late reply to a frequency change', 'A small speed deviation with "Correcting"', 'A question about the weather'], c: 0, why: 'The deviation removes the time for a second call.' } },
  { t: 'Standard calls are health checks', s: 'Why somebody says "Checked"',
    set: { ph: 'to', kind: 'freeze', at: 70, react: 'sop', from: ['evt', -4], view: 'behind' }, labels: ['Pilot flying'],
    b: `<p>"One hundred knots." The answer "Checked" compares both speed indications. It also proves that the pilot flying is still there. Here the answer does not come, and the co-pilot stops the take-off at <b><span data-v="tkt"></span></b>, well below V1.</p>
<ul><li>Calls with a fixed answer exist in every phase: 100 kt, 1,000 ft to go, 1,000 ft, minimum.</li><li>A crew that skips them loses its alarm system.</li></ul>`,
    acts: [['kind:none|from:c100,-5', 'Healthy: "Checked"'], ['kind:freeze|at:70|from:evt,-4', 'No answer'], ['kind:freeze|at:70|react:dev|from:evt,-4', 'Without this call'], ...VW('behind', 'crew', 'chase')],
    x: 'Standard calls and their answers, for example at 100 kt, also detect incapacitation. Strict adherence to SOPs is the best protection.',
    q: { q: 'What does a missing answer to "One hundred knots" suggest?', a: ['Possible incapacitation of the pilot flying', 'A tailwind', 'A tyre failure', 'An engine failure'], c: 0, why: 'The call has two purposes: airspeed cross-check and crew check.' } },
  { t: 'When nobody speaks', s: 'Seconds become minutes',
    set: { ph: 'app', kind: 'freeze', at: 1150, react: 'late', delay: 90, from: ['evt', -4], view: 'side', rate: 3 }, labels: ['A321neo'],
    b: `<p>In a simulator study from 1971, pilots needed <b>30 seconds to 4 minutes</b> to notice a subtle incapacitation, on average <b>1.5 minutes</b>. On an approach at 1,150 ft that is too long. Outcome here: <b><span data-v="out"></span></b>.</p>
<ul><li>Try the same event with standard calls.</li><li>Silence in the cockpit feels normal. That is the trap.</li></ul>`,
    acts: [['react:late|delay:90|from:evt,-4', 'Notices after 90 s'], ['react:late|delay:30|from:evt,-4', 'After 30 s'], ['react:dev|from:evt,-4', 'Calls only deviations'], ['react:sop|from:evt,-4', 'Standard calls'], ...VW('side', 'crew')],
    x: 'Without active communication, subtle incapacitation remains undetected for a long time, in simulator tests 1.5 minutes on average.',
    q: { q: 'What shortens the time to detect a subtle incapacitation the most?', a: ['Standard calls that require an answer', 'A brighter cockpit', 'More automation', 'A longer briefing before take-off'], c: 0, why: 'Only communication tests the other pilot again and again.' } },

  { g: 'Taking control' },
  { t: 'I have control', s: 'One stick must win',
    set: { ph: 'app', kind: 'collapse', at: 1150, react: 'sop', from: ['take', -3], view: 'pilot' }, labels: ['Priority light'],
    b: `<p>The captain lies on the sidestick. On an Airbus the inputs of both sticks are <b>added</b>. The co-pilot therefore says "I have control" and holds the <b>sidestick pushbutton</b>.</p>
<ul><li>Now only this stick counts. A green light burns in front of the co-pilot, a red arrow in front of the captain.</li><li>Held for about <b>40 seconds</b>, the priority stays latched.</li><li>On aircraft with coupled control columns you have to overcome the body with force, or pull it back.</li></ul>`,
    acts: [['kind:collapse|from:take,-3', 'Again'], ['kind:seizure|from:take,-3', 'Seizure'], ...VW('pilot', 'behind', 'crew', 'side')],
    x: 'First action: take over control and keep the flight path safe. Airbus sidestick: press and hold the takeover pushbutton, about 40 s to latch it.',
    q: { q: 'Both pilots of an Airbus deflect their sidesticks and nobody presses the pushbutton. What happens?', a: ['The inputs are added', 'The captain always wins', 'The stronger input is ignored', 'The autopilot engages'], c: 0, why: 'The sum is limited to the deflection of one stick. "DUAL INPUT" sounds.' } },
  { t: 'Low on the approach', s: 'Go around and gain time',
    set: { ph: 'app', kind: 'collapse', at: 600, react: 'sop', from: ['evt', -4], view: 'side' }, labels: ['A321neo'],
    b: `<p>Taken over at <b><span data-v="tagl"></span></b> with an unstable aircraft: the co-pilot goes around. It costs a few minutes, but gives height, time and hands for everything that follows.</p>
<ul><li>Climb to a safe altitude, autopilot on, then help the captain.</li><li>From a stable approach shortly before landing, landing may be the better choice.</li><li>In both cases: one pilot now does two jobs, so no hurry.</li></ul>`,
    acts: [['kind:collapse|at:600|actn:auto|from:evt,-4', 'Go around'], ['kind:freeze|at:1150|actn:land|from:take,-4', 'Stable: land'], ['kind:freeze|at:1150|actn:ga|from:take,-4', 'Stable: go around'], ...VW('side', 'chase', 'pilot')],
    x: 'If the approach has become unstable after an incapacitation, go around and reorganise at a safe altitude.',
    q: { q: 'What is the main benefit of a go-around after an incapacitation at 600 ft?', a: ['Time to reorganise the cockpit', 'Less fuel consumption', 'A shorter flight', 'The approach counts as completed'], c: 0, why: 'Height and time are what the remaining pilot lacks most.' } },
  { t: 'During take-off', s: 'V1 decides, also here',
    set: { ph: 'to', kind: 'freeze', at: 141, react: 'sop', from: ['evt', -5], view: 'chase' }, labels: [],
    b: `<p>"Rotate." Nothing happens. The speed is already above V1, 138 kt here. The co-pilot calls again, takes control and <b>flies</b>. Lift-off after <b><span data-v="rwy"></span></b> of the 2,600 m runway.</p>
<ul><li>Below V1 and no answer: stop.</li><li>Above V1: continue, climb, engage the autopilot, come back.</li><li>If nobody reacts for 10 seconds, the runway gets short.</li></ul>`,
    acts: [['kind:freeze|at:70|react:sop|from:evt,-4', 'Fails at 70 kt'], ['kind:freeze|at:141|react:sop|from:evt,-5', 'Fails after V1'], ['kind:freeze|at:141|react:late|delay:14|from:evt,-5', 'Reaction after 14 s'], ...VW('chase', 'behind', 'side')],
    x: 'Incapacitation of the pilot flying during take-off: reject below V1, continue above V1.',
    q: { q: 'The pilot flying becomes incapacitated 5 kt above V1. What does the other pilot do?', a: ['Take control and continue the take-off', 'Reject the take-off with full braking', 'Reduce thrust and wait', 'Move the pilot off the controls first'], c: 0, why: 'V1 applies for every reason to stop. Above it the runway may be too short.' } },
  { t: 'Through the altitude', s: 'A climb that does not end',
    set: { ph: 'clb', kind: 'freeze', at: 2700, react: 'dev', from: ['evt', -4], view: 'side', rate: 2 }, labels: ['4,000 ft', '5,000 ft'],
    b: `<p>Cleared to 4,000 ft, hand-flown. The captain stops functioning at 2,700 ft. Nobody makes the call "One thousand to go", so the A321neo climbs through. Highest altitude: <b><span data-v="max"></span></b>.</p>
<ul><li>Other traffic may be 1,000 ft higher.</li><li>With the standard call the co-pilot takes over before 4,000 ft.</li></ul>`,
    acts: [['react:dev|from:evt,-4', 'Without the call'], ['react:sop|from:evt,-4', 'With "One thousand to go"'], ['react:late|delay:60|from:evt,-4', 'Notices after 60 s'], ...VW('side', 'chase', 'crew')],
    x: 'Altitude calls ("one thousand to go") must be acknowledged. A missing answer is a warning sign.',
    q: { q: 'What does the call "one thousand to go" achieve besides preventing an altitude bust?', a: ['It checks that the pilot flying responds', 'It sets the altimeter', 'It informs ATC', 'It starts the landing checklist'], c: 0, why: 'Every call with a required answer is also a crew check.' } },
  { t: 'Staines, 1972', s: 'Three pilots, and nobody took over',
    set: { ph: 'to', kind: 'freeze', at: 141, react: 'late', delay: 14, from: ['evt', -4], view: 'crew' }, labels: [],
    b: `<p>18 June 1972, a Trident climbs out of London Heathrow. Speed is too low, and the leading-edge droops are retracted <b>63 kt too early</b>. The aircraft stalls and hits the ground at Staines, 150 seconds after the start of the take-off roll. All 118 people die.</p>
<ul><li>The autopsy showed a heart event of the captain. How much it impaired the captain remained disputed among doctors.</li><li>The inquiry named the missing training for pilot incapacitation as one of the underlying causes.</li><li>Afterwards the UK required cockpit voice recorders, and crew training changed. The picture shows our invented A321neo crew.</li></ul>`,
    acts: VW('crew', 'behind', 'pilot'),
    x: 'Staines 1972 stands for subtle incapacitation, a steep authority gradient and missing monitoring calls.',
    q: { q: 'Which lesson about incapacitation came out of the Staines accident?', a: ['Crews must be trained to recognise it and to take over', 'Captains must fly every take-off', 'Autopilots must be switched off in climb', 'Three pilots are always enough'], c: 0, why: 'Nobody was trained for it, and nobody stepped in.' } },

  { g: 'And then?' },
  { t: 'Autopilot, then help', s: 'Free your hands and your head',
    set: { mode: 'handle', auto: true, from: ['go', 0], view: 'crew', rate: 1 }, labels: ['Co-pilot', 'Captain', 'Cabin crew'],
    b: `<p>Cruise at 35,000 ft. The captain collapses. Watch the order: <b>control</b>, <b>autopilot</b>, <b>cabin crew</b>, <b>MAYDAY</b>.</p>
<ul><li>The autopilot takes over the flying, the co-pilot keeps the overview.</li><li>The purser is called over the interphone or the public address.</li><li>You find the same steps as a task in the tab Handle.</li></ul>`,
    acts: [['from:go,0', 'From the start'], ['from:go,12', 'Cabin crew'], ['from:go,18', 'MAYDAY'], ...VW('crew', 'behind', 'door')],
    x: 'Order: take control, autopilot on, call for help (cabin crew, ATC), secure the pilot, then plan the landing.',
    q: { q: 'You have taken control in cruise. What comes next?', a: ['Engage the autopilot', 'Give first aid', 'Move the seat', 'Fetch a doctor'], c: 0, why: 'It gives you the capacity for all other steps.' } },
  { t: 'Clear the controls', s: 'Harness locked, seat back',
    set: { mode: 'handle', auto: true, from: ['go', 24], view: 'crew', rate: 0.5 }, labels: ['Captain', 'Cabin crew'],
    b: `<p>The cabin crew member pulls the captain upright, tightens and <b>locks the shoulder harness</b>, then moves the <b>seat fully back</b>. Feet and arms are now away from pedals, stick and levers.</p>
<ul><li>The remaining pilot does not do this. It takes both hands and full strength.</li><li>Only then follow oxygen and first aid.</li><li>If moving the pilot out of the seat is safe and possible, the crew may do that too.</li></ul>`,
    acts: [['from:go,24', 'Again'], ['from:go,34', 'Oxygen'], ...VW('crew', 'behind', 'door')],
    x: 'The incapacitated pilot is restrained away from the controls: shoulder harness locked, seat aft, backrest reclined. Cabin crew are trained for this.',
    q: { q: 'Why does the seat go fully back before first aid?', a: ['So that the body cannot block the controls again', 'So that the pilot can sleep', 'Because the oxygen hose is too short', 'To see the instruments on that side'], c: 0, why: 'Another cramp must not reach stick, pedals or levers.' } },
  { t: 'Landing alone', s: 'Two jobs, one pilot',
    set: { mode: 'handle', auto: true, from: ['go', 40], view: 'pilot', rate: 1 }, labels: [],
    b: `<p>The co-pilot stays in the own seat and flies from there. The airport is chosen by the whole picture: distance, long runway, good weather, medical help. Everything happens <b>early</b>.</p>
<ul><li>Read the checklists aloud, even alone. Prepare flaps, speeds and radio early.</li><li>Use the autopilot as long as possible, also for an automatic landing if available.</li><li>A pilot travelling as a passenger may help. Ask the cabin crew.</li><li>Stop on the runway or on the first taxiway and let the ambulance come. Tell ATC before.</li></ul>`,
    acts: [['from:go,40', 'Plan'], ['from:go,48', 'Start the approach'], ...VW('pilot', 'behind', 'crew')],
    x: 'Land as soon as possible at a suitable aerodrome. Stay in your own seat, use automation, start early and request medical assistance.',
    q: { q: 'Captain incapacitated, you are the co-pilot. Where do you sit for the landing?', a: ['In the right-hand seat as usual', 'In the captain seat', 'On the observer seat', 'It does not matter'], c: 0, why: 'You are trained for this seat. The captain seat is occupied or not familiar.' } },

  { g: 'Alone behind the door' },
  { t: 'Ten minutes without a pilot', s: '17 February 2024',
    set: { mode: 'solo', occ: 'alone', from: ['go', 0], view: 'door', rate: 20 }, labels: ['Co-pilot', 'Captain', 'Cabin crew'],
    b: `<p>An A321 from Frankfurt to Seville, FL350, 199 passengers. The captain goes to the lavatory. <b>36 seconds later</b> the co-pilot has a seizure. Time runs 20 times faster. The clock shows <b><span data-v="solo"></span></b>.</p>
<ul><li>The co-pilot hits a flight control switch and the rudder pedal. The autopilot stays on and holds the path.</li><li>ATC calls three times and gets no answer.</li><li>The captain cannot open the door the normal way and uses the emergency access. Before it opens, the co-pilot gets to the door.</li><li>About <b>10 minutes</b> without a pilot fit to fly. The crew diverted to Madrid.</li></ul>`,
    acts: [['from:go,0', 'From the start'], ['from:go,34|view:crew', 'Seizure'], ['from:go,470|view:door', 'At the door'], ['from:go,628|view:door', 'Door opens'], ...VW('door', 'crew', 'chase')],
    x: 'If the only pilot in the cockpit becomes incapacitated, nobody notices at once. The locked door costs valuable time.',
    q: { q: 'Why did the A321 stay on its route during these ten minutes?', a: ['Autopilot and autothrust remained engaged', 'ATC steered it by data link', 'The co-pilot kept flying by hand', 'The cabin crew flew it'], c: 0, why: 'The autopilot compensated the rudder input of the co-pilot.' } },
  { t: 'Two people in the cockpit', s: 'What EASA recommends since May 2026',
    set: { mode: 'solo', occ: 'two', from: ['go', 0], view: 'door', rate: 5 }, labels: ['Co-pilot', 'Captain', 'Cabin crew'],
    b: `<p>Same event, but a cabin crew member comes in before the captain leaves. The second person sees the seizure, opens the door and calls the captain. Time without a pilot in our example: <b><span data-v="un2"></span></b> instead of <b><span data-v="un1"></span></b>.</p>
<ul><li>EASA recommends <b>at least two authorised persons</b> in the flight deck at all times, and at least one pilot at the controls (SIB 2016-09R1).</li><li>The second person operates the door, watches and calls for help, but does not sit in a pilot seat.</li><li>It is a recommendation. An operator may use another solution if it can show the same level of safety.</li></ul>`,
    acts: [['occ:two|from:go,0', 'Second person'], ['occ:alone|from:go,0|rate:20', 'Alone'], ...VW('door', 'crew', 'behind')],
    x: 'EASA SIB 2016-09R1 (18 May 2026): two authorised persons in the flight crew compartment, one of them a pilot at the controls.',
    q: { q: 'What is a task of the second authorised person in the flight deck?', a: ['Open the door and raise the alarm when something is wrong', 'Fly the aircraft', 'Sit in the empty pilot seat', 'Answer the radio'], c: 0, why: 'This person needs a briefing on the door, the oxygen and the signs of incapacitation.' } },

  { g: 'Risk and prevention' },
  { t: 'The 1 % rule', s: 'How healthy must a pilot be?',
    set: { mode: 'cube', rp: 1, rl: 60, rf: 1, crew: 2, from: ['go', 0], view: 'cube' }, labels: [],
    b: `<p>Each cube is one pilot who fails in flight, 1,000 in total. Yellow: it happens in the <b>6 critical minutes</b> of a one-hour flight. Red: the second pilot does not save it, one case in 100. Of 1,000 failures <b><span data-v="acc"></span></b> ends in an accident.</p>
<ul><li>Target: at most one such accident in <b>1,000 million hours</b> (10⁻⁹ per hour).</li><li>So one pilot may fail once in a <b>million hours</b> (10⁻⁶ per hour).</li><li>One year has 8,760 hours. That gives about <b>1 % risk per year</b>.</li></ul>`,
    acts: [['crew:2|rp:1', 'Two pilots, 1 %'], ['crew:2|rp:4', 'Two pilots, 4 %'], ['crew:1|rp:1', 'Single pilot'], ['crew:2|rl:180', 'Flight of 3 hours'], ['crew:2|rl:60', 'Flight of 1 hour']],
    x: '1 % rule: a pilot in a multi-pilot crew is acceptable up to a medical incapacitation risk of about 1 % per year. It does not apply to single-pilot operations.',
    q: { q: 'Why does the 1 % rule not apply to single-pilot flights?', a: ['There is no second pilot to take over', 'They fly lower', 'They are shorter', 'They have no autopilot'], c: 0, why: 'The factor 1/1,000 comes from the critical phase and the second pilot. Alone, every failure counts.' } },
  { t: 'Age and medical', s: '60, 65 and the medical certificate',
    set: { mode: 'cube', rp: 2, rl: 60, rf: 1, crew: 2, from: ['go', 0], view: 'cube' }, labels: [],
    b: `<p>The risk of a sudden failure rises with age, by a factor of roughly 100 between 30 and 70. That is why EASA limits commercial air transport:</p>
<ul><li><b>From 60</b>: only as a member of a multi-pilot crew.</li><li><b>From 65</b>: no longer as a pilot in commercial air transport (FCL.065).</li><li>The Class 1 medical certificate limits the risk. A pilot who feels unfit must not fly, whatever the certificate says.</li><li>With <b><span data-v="rp"></span></b> per year this pilot fails on average once in <b><span data-v="every"></span></b>.</li></ul>`,
    acts: [['rp:1', '1 % per year'], ['rp:2', '2 % per year'], ['rp:8', '8 % per year']],
    x: 'FCL.065: ages 60 to 64 only in multi-pilot operations, from 65 no commercial air transport.',
    q: { q: 'A pilot is 62. Which commercial air transport flight is allowed?', a: ['As a member of a multi-pilot crew', 'Alone with passengers', 'None at all', 'Only cargo, alone'], c: 0, why: 'Between 60 and 64 a second pilot is required.' } },
  { t: 'Prevention', s: 'It starts on the ground',
    set: { ph: 'crz', kind: 'none', from: ['go', 0], view: 'behind' }, labels: [],
    b: `<p>Both pilots healthy, a normal cruise. Much of the risk can be avoided before the flight.</p>
<ul><li>The two pilots eat <b>different meals</b>, preferably at different times.</li><li>Sleep, drinking enough, no alcohol, no medicine without asking an aeromedical doctor.</li><li><b>IMSAFE</b> before every flight: illness, medication, stress, alcohol, fatigue, eating.</li><li>In the briefing: who does what if one of us fails?</li><li>Feeling unwell in flight? Say it early and hand over control.</li></ul>`,
    acts: VW('behind', 'crew', 'chase'),
    x: 'Different meals for the two pilots, fitness check before the flight, incapacitation in the briefing, regular training.',
    q: { q: 'You feel sudden stomach cramps as pilot flying at 5,000 ft. What is right?', a: ['Say it and hand over control at once', 'Wait until after landing', 'Say nothing, so that nobody worries', 'Fly faster to land earlier'], c: 0, why: 'A planned handover is always better than an unexpected failure.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'incapacitation', open: setupLesson, act, isActive: lesActive, after: () => lesAfter() }); }
const secs = v => (v < 90 ? Math.round(v) + ' s' : (v / 60).toFixed(1) + ' min');
const clock = t => { const s = 10 * 3600 + 31 * 60 + 30 + Math.round(t); return [s / 3600, s / 60 % 60, s % 60].map(v => String(Math.floor(v)).padStart(2, '0')).join(':'); };
const altTxt = v => fmt(Math.round(v / 10) * 10) + ' ft';
function lesVal(k) {
  const a = S.ac, P = FL.P, r = result(FL);
  switch (k) {
    case 'sink': return altTxt(Math.max(...FL.S.filter(q => P.evt !== undefined && q.t > P.evt && q.t < P.evt + 9).map(q => -q.vs), 0)) + '/min'; case 'det': return r.det === null ? 'never' : r.det.toFixed(1) + ' s';
    case 'since': return P.evt === undefined || S.t < P.evt ? 'not yet' : Math.round(S.t - P.evt) + ' s ago'; case 'drift': return P.evt === undefined || S.t < P.evt || FL.o.ph !== 'app' ? '0 ft' : fmt(Math.abs(pathFt(a.x) - a.ft)) + ' ft'; case 'c2t': return P.take === undefined || P.call1 === undefined ? 'not needed, the pilot answers' : ((c => (c ? P.take - c.t : 0))(FL.C.filter(c => c.t <= P.take).pop())).toFixed(1) + ' s';
    case 'min': return r.k === 'crash' ? '0 ft, too late' : r.min === null ? '' : fmt(Math.round(r.min / 10) * 10) + ' ft'; case 'max': return altTxt(r.max || 4000); case 'out': return r.tx; case 'tagl': return P.agl === undefined ? 'no height' : fmt(Math.round(P.agl / 10) * 10) + ' ft'; case 'tkt': return P.take === undefined ? 'no speed, nobody takes over' : Math.round(at(FL, P.take).kt) + ' kt';
    case 'rwy': return P.lift === undefined ? 'no lift-off' : fmt(Math.round((THR27.x - at(FL, P.lift).x) * 100) * 10) + ' m'; case 'solo': return S.mode === 'solo' ? (S.occ === 'alone' ? clock(S.t) : Math.round(S.t) + ' s') : ''; case 'un1': return secs(unatt('alone')); case 'un2': return secs(unatt('two'));
    case 'acc': { const q = risk(S.rp, S.rl, 6, S.rf, S.crew).acc; return S.crew === 1 ? 'every single one' : q < 1 ? 'fewer than one' : Math.round(q) + ''; } case 'rp': return S.rp + ' %'; case 'every': return fmt(Math.round(risk(S.rp, S.rl, 6, S.rf, S.crew).every / 1000) * 1000) + ' hours';
  }
  return '';
}
function lesAfter() { if (!FL || !S.ac) return; $$('#lessons [data-v]').forEach(e => { const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
function setNight(n) { if (S.night === n) return; S.night = n; applyTheme(); }
function setupLesson(k) { if (k < 0) return; const s = lessonItems[k].set || {}; quizOff(); catchOff(); Object.assign(S, DEF); for (const n of Object.keys(DEF)) if (s[n] !== undefined) S[n] = s[n]; H.start = {}; H.order = []; startAt(...(s.from || ['go', 0])); go(s.view || 'crew'); syncUi(); }
// Startpunkt: Marke plus Sekunden (Marken in FL.P; c100 = 100 kt)
function startAt(ph, dt) {
  S.from = [ph, dt || 0]; callT = 0; S.hold = 0; let p = 0; if (S.mode === 'flight') { flight(); p = ph === 'c100' ? (FL.S.find(r => r.kt >= 100) || FL.S[0]).t : FL.P[ph] === undefined ? (FL.P.evt || FL.P.h1000 || 0) : FL.P[ph]; if (ph === 'go') p = 0; }
  S.t = clamp(p + (dt || 0), 0, flEnd() - 1); S.evT = S.t; acUpdate(); placeAc(-1);
}
// Knöpfe: «Schlüssel:Wert», mehrere mit | getrennt
const NUM = { at: 1, delay: 1, rate: 1, rp: 1, rl: 1, rf: 1, crew: 1 };
const valOf = (k, v) => (NUM[k] ? +v : v);
function act(code) {
  let vw = null, fr = null, ch = false; for (const c of code.split('|')) { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'view') vw = v; else if (k === 'from') { const [p, d] = v.split(','); fr = [p, +d]; } else { S[k] = valOf(k, v); ch = true; } }
  if (fr) startAt(...fr); else if (ch && S.mode !== 'cube') startAt(...S.from); if (vw || fr) go(vw || S.view); S.play = true; syncUi();
}
function lesActive(code) { const L = code.split('|'), P = L.filter(c => !c.startsWith('from:')); if (!P.length) return S.mode !== 'cube' && code === 'from:' + S.from.join(','); return P.every(c => { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); return k === 'view' ? S.view === v : S[k] === valOf(k, v); }) && (!L.some(c => c.startsWith('from:go')) || S.mode === 'flight' || L.includes('from:' + S.from.join(','))); }
