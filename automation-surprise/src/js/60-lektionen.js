// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Situation, Ansicht und Vorgaben ein.
// Inhalt nach EASA-Lernzielen 040 (Human performance, automation, situational awareness); Unfälle nach den Untersuchungsberichten.
const LESSONS = [
  { g: 'What a surprise is' },
  { t: 'Orange and blue', s: 'Two flights, one aircraft', set: { scn: 'mem', view: 'side' }, labels: [],
    b: `<p>The crew sets a new altitude and expects to climb. That is the <b>blue</b> aircraft. The real aircraft, <b>orange</b>, dives. The autopilot did what it was told, but the crew expected something else.</p>
<p>The gap between the two is an <b>automation surprise</b>.</p>
<ul><li>Watch the red band grow. The longer nobody notices, the bigger it gets.</li><li>Then use a way out and see both paths come together again.</li></ul>`,
    acts: [['do:again', 'Again'], ['fix:open', 'Pull ALT: climb'], ['bel:0', 'Hide blue'], ['bel:1', 'Show blue']],
    x: 'An automation surprise is a difference between what the automation does and what the crew expects it to do. Usually the system is not broken.',
    q: { q: 'What is an automation surprise?', a: ['A total failure of the autopilot', 'The automation does something the crew did not expect', 'A warning without a sound', 'A new software version'], c: 1, why: 'In most cases the system works as designed. The picture in the head of the crew is wrong.' } },
  { t: 'Three questions', s: 'What, why, what next', set: { scn: 'ra', view: 'seat' }, labels: ['PFD with FMA'],
    b: `<p>Surprised crews ask the same three questions:</p><ul><li><b>What</b> is it doing?</li><li><b>Why</b> is it doing that?</li><li><b>What next</b>?</li></ul>
<p>If you cannot answer the first one within seconds, do not search for the reason. Fly first.</p>
<ul><li>Here the thrust goes to idle on the approach. Look at the PFD: what does it say?</li><li>Go around. Look for the reason later.</li></ul>`,
    acts: [['view:pfd', 'What is it doing?'], ['fix:toga', 'Fly first: TOGA'], ['view:side', 'From the side'], ['do:again', 'Again']],
    x: 'The three typical questions are: what is it doing, why is it doing that, and what will it do next? The order of work stays: fly, navigate, communicate.',
    q: { q: 'The aircraft does something you do not understand. What comes first?', a: ['Find the reason in the manual', 'Reprogram the FMS', 'Control the flight path', 'Call the operator'], c: 2, why: 'Fly first. The reason can wait until the flight path is safe.' } },
  { t: 'Where to look: the FMA', s: 'Five columns tell the truth', set: { scn: 'hdg', view: 'pfd', bel: false }, labels: [],
    b: `<p>The knobs show what you <b>asked for</b>. Only the <b>flight mode annunciator</b> (FMA) at the top of the PFD shows what the system <b>does</b>.</p>
<ul><li>Green is active now. Blue is armed: it waits.</li><li>A white box marks a new mode for 10 seconds.</li><li>Tap the columns one by one.</li></ul>`,
    acts: [['col:0', '1 Thrust'], ['col:1', '2 Vertical'], ['col:2', '3 Lateral'], ['col:3', '4 Approach'], ['col:4', '5 Engaged'], ['view:seat', 'From the seat']],
    x: 'After every action on the FCU, read the FMA and say the new mode aloud. Colours here follow the A320 family. Other types use other colours.',
    q: { q: 'Which indication confirms the active autopilot modes?', a: ['The FMA', 'The position of the knobs', 'The flight plan page', 'The standby horizon'], c: 0, why: 'A knob shows the request. The FMA shows what the system accepted.' } },
  { g: 'Wrong mode, wrong number' },
  { t: 'Mode error', s: 'Strasbourg, 1992', set: { scn: 'fpa', view: 'side' }, labels: [],
    b: `<p>The plan is a path of <b>3.3 degrees</b>. But the autopilot is in <b>V/S</b>, not in <b>FPA</b>. The same number now means 3,300 feet per minute. The aircraft goes down more than three times too fast.</p>
<ul><li>In January 1992 an A320 hit a mountain near Strasbourg. 87 people died. The investigators saw this mode error as the most likely cause.</li><li>One knob with two meanings is a trap. This is a <b>mode error</b>: the right action in the wrong mode.</li><li>Change the mode before the ridge.</li></ul>`,
    acts: [['fix:fpa', 'Change to FPA'], ['fix:level', 'Level off'], ['view:fcu', 'Look at the FCU'], ['view:pfd', 'Look at the FMA'], ['do:again', 'Again']],
    x: 'A mode error is a correct action for the wrong mode. The cure is mode awareness: know the active and the armed modes at all times.',
    q: { q: 'A pilot dials 33 for a 3.3° path while V/S is active. What kind of error is this?', a: ['A slip of memory', 'A mode error', 'A calculation error', 'A communication error'], c: 1, why: 'The action fits FPA, but V/S is active. The same input has another meaning in another mode.' } },
  { t: 'Good design helps', s: '−33 or −3300', set: { scn: 'fpa', view: 'fcu', old: true }, labels: [],
    b: `<p>In 1992 the window showed <b>−33</b> in V/S and <b>−3.3</b> in FPA. Only a small dot was different. After the accident two digits were added: today V/S shows <b>−3300</b>.</p>
<ul><li>Switch between the two displays.</li><li>A good display makes different things look different.</li><li>It also gives feedback, so an error is found early.</li></ul>`,
    acts: [['old:1', '1992: −33'], ['old:0', 'Today: −3300'], ['view:side', 'What it means outside'], ['do:again', 'Again']],
    x: 'Error-tolerant design means: the error is hard to make, easy to notice and possible to correct.',
    q: { q: 'Why does the V/S window show −3300 instead of −33 today?', a: ['It saves space', 'It is needed for the autoland', 'It is easier to distinguish from a flight path angle', 'It shows metres per second'], c: 2, why: 'Two modes that looked almost the same were easy to confuse. More digits make the difference clear.' } },
  { t: 'Not quite TOGA', s: 'Melbourne, 2007', set: { scn: 'ga', view: 'both' }, labels: [],
    b: `<p>Fog, no runway in sight, go-around. But the levers stop <b>one notch short</b> of TOGA. Without TOGA the go-around modes do not start. The autopilot keeps following the glide path down.</p>
<ul><li>In 2007 an A320 at Melbourne sank to 38 ft that way. The crew needed 48 seconds to notice.</li><li>The FMA still said G/S and LOC. Nobody read it.</li><li>Push the levers fully forward.</li></ul>`,
    acts: [['fix:toga', 'Levers to TOGA'], ['view:lev', 'The levers'], ['view:pfd', 'The FMA'], ['view:both', 'Both flights'], ['do:again', 'Again']],
    x: 'On the A320 family, TOGA thrust starts the go-around modes. Read the FMA straight away: MAN TOGA, SRS, GA TRK (or NAV).',
    q: { q: 'What confirms that the go-around mode is active?', a: ['The sound of the engines', 'The position of the gear lever', 'The FMA', 'The clearance'], c: 2, why: 'High thrust alone proves nothing. The new modes must appear on the FMA.' } },
  { t: 'The system changes the mode', s: 'Mode reversion', set: { scn: 'mem', opt: { plain: 1 }, view: 'pfd' }, labels: [],
    b: `<p>ALT* catches the altitude. Now the crew turns the altitude knob, and the target is gone. The system cannot stay in ALT*. It <b>reverts</b> to V/S and HDG <b>by itself</b>.</p>
<ul><li>Normally it keeps the present vertical speed, so little changes outside.</li><li>Signs: a white box, a triple click and flashing flight director bars.</li><li>Such an automatic change is easy to miss, because nobody pressed that mode.</li></ul>`,
    acts: [['do:again', 'Again'], ['view:side', 'From the side'], ['col:1', 'Vertical column'], ['fix:open', 'Pull ALT: climb']],
    x: 'Indirect mode changes are a main cause of mode confusion. Examples: altitude capture, reversion after a new altitude, protection against overspeed.',
    q: { q: 'What is a mode reversion?', a: ['The crew switches the autopilot off', 'The system changes to another mode by itself', 'The FMS loads an old route', 'The PFD fails'], c: 1, why: 'The conditions for the active mode are gone, so the system selects a basic mode without a request.' } },
  { t: 'An old number comes back', s: 'Set earlier, used now', set: { scn: 'mem', view: 'side' }, labels: [],
    b: `<p>Same action as before, but a few moments earlier someone had set <b>−2,600</b> in the V/S window. The reversion uses this old number. During the go-around the autopilot starts to <b>dive</b>.</p>
<ul><li>This happened to an airline crew. They needed more than 30 seconds to recognise it.</li><li>The FMA showed it at once: V/S −2600.</li><li>Pull the altitude knob, or fly by hand.</li></ul>`,
    acts: [['fix:open', 'Pull ALT: climb'], ['fix:hand', 'AP off, pitch up'], ['scn:mem+plain', 'Without the old number'], ['view:pfd', 'The FMA'], ['do:again', 'Again']],
    x: 'Two harmless actions can combine into a surprise. If the flight path is not what you want, disconnect and fly by hand.',
    q: { q: 'The autopilot pitches down during a go-around. What is the best first reaction?', a: ['Wait for the next mode', 'Read the FMS pages', 'Set the flight path at once, by hand if needed', 'Ask for a new clearance'], c: 2, why: 'Close to the ground there is no time to find the reason. First stop the descent.' } },
  { g: 'What you do not see' },
  { t: 'Armed is not active', s: 'Blue waits, green flies', set: { scn: 'hdg', view: 'top' }, labels: [],
    b: `<p>The crew pressed NAV and saw the word <b>NAV</b>. But it was <b>blue</b>: armed. HDG is still green, so the aircraft keeps its heading and never meets the route.</p>
<ul><li>NAV can only capture the route if the heading leads to it.</li><li>In 1983 a Boeing 747 left its route in the same way for hours. It was shot down with 269 people on board.</li><li>Turn towards the route and watch blue become green.</li></ul>`,
    acts: [['fix:cross', 'Turn to the route'], ['view:nd', 'Navigation display'], ['view:pfd', 'The FMA'], ['do:again', 'Again']],
    x: 'Armed: the mode waits for its conditions. Active: it controls the aircraft. Always check that the armed mode really becomes active.',
    q: { q: 'NAV is blue and HDG is green on the FMA. What does the aircraft do?', a: ['It follows the FMS route', 'It holds the selected heading', 'It flies wings level without a target', 'It turns back'], c: 1, why: 'Green HDG is active. NAV waits until the aircraft reaches the route.' } },
  { t: 'Thrust asleep', s: 'San Francisco, 2013', set: { scn: 'idle', view: 'side' }, labels: [],
    b: `<p>The pilot flies by hand and believes that autothrust looks after the speed. But it is in <b>THR IDLE</b>. The aircraft gets slower and slower.</p>
<ul><li>In 2013 a Boeing 777 came in too slowly at San Francisco, because the autothrottle no longer controlled the speed. Three people died.</li><li>A pilot who trusts a system looks at it less.</li><li>Switch both flight directors off, and autothrust goes to SPEED.</li></ul>`,
    acts: [['fix:fd', 'Both FDs off'], ['fix:toga', 'Go around'], ['view:pfd', 'Speed and FMA'], ['view:lev', 'The levers'], ['do:again', 'Again']],
    x: 'Check column 1. «A/THR» only means that it is available. SPEED means that it controls the speed.',
    q: { q: 'Which FMA text tells you that autothrust controls the speed?', a: ['THR IDLE', 'THR CLB', 'MAN TOGA', 'SPEED'], c: 3, why: 'In THR IDLE and THR CLB the thrust is fixed. Then the pitch controls the speed.' } },
  { t: 'One sensor lies', s: 'Amsterdam, 2009', set: { scn: 'ra', view: 'side' }, labels: [],
    b: `<p>The left radio altimeter shows <b>−6 ft</b> at 1,900 ft. The system believes it, thinks the aircraft is landing and closes the thrust. The other instruments are right.</p>
<ul><li>In 2009 a Boeing 737 near Amsterdam lost its speed after such a fault. The thrust stayed at idle for about 100 seconds. Nine people died.</li><li>Automation cannot doubt. You can: <b>cross-check</b>.</li><li>Go around, or switch the automation off.</li></ul>`,
    acts: [['view:pfd', 'Find the wrong value'], ['fix:toga', 'Go around'], ['fix:raw', 'AP and A/THR off'], ['view:side', 'From the side'], ['do:again', 'Again']],
    x: 'Automation is only as good as its data. Compare independent sources, and compare attitude and thrust with the speed.',
    q: { q: 'Which phrase describes the weakness of automation best?', a: ['It is slower than a pilot', 'It cannot judge if its input makes sense', 'It gets tired', 'It only works in cruise'], c: 1, why: 'A computer follows its rules, even with a false input. Judging the situation remains the task of the crew.' } },
  { t: 'The wrong R', s: 'Cali, 1995', set: { scn: 'wpt', view: 'top' }, labels: [],
    b: `<p>The crew wants to fly to ROZO, straight ahead. They type <b>R</b> and take the first line of the list. That is another beacon, about <b>150 NM</b> away. The aircraft turns out of the valley.</p>
<ul><li>In 1995 a Boeing 757 hit a mountain near Cali. 159 people died.</li><li>Look at the FMA: it is perfect. The mode is right, the <b>point</b> is wrong.</li><li>Only the navigation display shows the turn.</li></ul>`,
    acts: [['view:nd', 'Navigation display'], ['fix:back', 'Climb and turn back'], ['view:side', 'From the side'], ['view:top', 'From above'], ['do:again', 'Again']],
    x: 'Before you confirm a new waypoint, check course and distance on the ND and let the other pilot confirm. This is a gross error check.',
    q: { q: 'What reveals a wrong waypoint before you confirm it?', a: ['A course or distance that makes no sense', 'A red FMA', 'A lower fuel flow', 'The autopilot disconnects'], c: 0, why: 'The system accepts any valid point. Only the crew knows that 150 NM to the side is nonsense.' } },
  { t: 'The autopilot gives up', s: 'Startle at FL350', set: { scn: 'drop', view: 'both' }, labels: [],
    b: `<p>The speed indication fails. The autopilot no longer trusts its data and hands over <b>in one second</b>. A startled pilot pulls hard. The aircraft climbs, loses speed and reaches the stall warning.</p>
<ul><li><b>Startle</b> is the short reflex. <b>Surprise</b> lasts longer: the picture in the head no longer fits.</li><li>Before the failure the aircraft flew well. The same pitch and thrust still work.</li><li>Do little: hold both.</li></ul>`,
    acts: [['fix:hold', 'Hold pitch and thrust'], ['view:pfd', 'The false speed'], ['view:side', 'From the side'], ['do:again', 'Again']],
    x: 'Out of the loop: a pilot who only watched needs time to build a new picture. Know the pitch and thrust for normal flight by heart.',
    q: { q: 'The autopilot disconnects in cruise with unreliable speed. What is a safe first step?', a: ['Pull up to be safe', 'Push the nose down hard', 'Set idle thrust', 'Hold normal pitch and thrust'], c: 3, why: 'The aircraft was stable. Known pitch and thrust values keep it stable while you analyse.' } },
  { g: 'Situational awareness' },
  { t: 'See, understand, project', s: 'Three levels', set: { aw: 'fpa', lv: 1, view: 'side' }, labels: [],
    b: `<p><b>Situational awareness</b> means: you know what is around you, what it means and what will happen next. It has three levels.</p>
<ul><li><b>1 See</b>: 3,300 ft/min. A number.</li><li><b>2 Understand</b>: we are far below the planned path.</li><li><b>3 Project</b>: in this direction there is a mountain, and we know when we would reach it.</li></ul>`,
    acts: [['lv:1', '1 See'], ['lv:2', '2 Understand'], ['lv:3', '3 Project'], ['do:again', 'Again']],
    x: 'Endsley: perception of the elements, comprehension of their meaning, projection of their status in the near future.',
    q: { q: 'What is the highest level of situational awareness?', a: ['Perception', 'Comprehension', 'Projection into the near future', 'Reaction'], c: 2, why: 'Level 1 is perception, level 2 comprehension, level 3 projection.' } },
  { t: 'Your picture gets old', s: 'Scan, scan, scan', set: { aw: 'scan', view: 'both' }, labels: [],
    b: `<p>Blue is the picture in your <b>head</b>. It keeps going as it was when you last looked. The real aircraft changes. Without a new look, picture and reality drift apart.</p>
<ul><li>Tap altitude, speed or heading to look again.</li><li>Look only at one value and the others still get old. That is <b>fixation</b>.</li></ul>`,
    acts: [['look:alt', 'Look: altitude'], ['look:spd', 'Look: speed'], ['look:hdg', 'Look: heading'], ['look:all', 'Look at all']],
    x: 'The mental model must be updated all the time. A regular scan prevents fixation on one instrument.',
    q: { q: 'What happens to a mental picture without new information?', a: ['It stays correct', 'It drifts away from reality', 'It becomes more precise', 'It disappears at once'], c: 1, why: 'The world keeps changing while the picture stays the same. The person often does not feel the difference.' } },
  { t: 'Signs that you are losing it', s: 'Confusion is a warning', set: { aw: 'wpt', lv: 2, view: 'top' }, labels: [],
    b: `<p>A lost picture does not hurt. But there are signs: two sources disagree, nobody looks outside, a target is missed, or somebody has a <b>bad feeling</b>.</p>
<ul><li>Here the ND shows a turn to the left, but the plan was straight ahead. That is a contradiction.</li><li>Say it aloud: «I don't understand this turn.»</li><li>Then go to a safe state first: climb, turn back, ask.</li></ul>`,
    acts: [['view:nd', 'The contradiction'], ['view:top', 'From above'], ['lv:3', 'What comes next?'], ['do:again', 'Again']],
    x: 'Typical signs: ambiguity, confusion, fixation, nobody flying or watching, no lookout, deviation from procedures, missed targets.',
    q: { q: 'Which is a typical sign of lost situational awareness?', a: ['Two sources disagree and nobody clears it up', 'The crew reads a checklist', 'The FMA is called out', 'The pilots divide their tasks'], c: 0, why: 'An open contradiction means that at least one part of the picture is wrong.' } },
  { t: 'Stay ahead of the aircraft', s: 'What comes in one minute?', set: { aw: 'fpa', lv: 3, view: 'side' }, labels: [],
    b: `<p>The yellow line shows where the aircraft will be if <b>nothing changes</b>. Each ring is 15 seconds. The red cross marks the ground.</p>
<ul><li>Ask yourself: where are we in one minute?</li><li>Prepare early. High workload later eats up the attention you need for looking ahead.</li></ul>`,
    acts: [['aw:fpa', 'Mountains ahead'], ['aw:mem', 'After a go-around'], ['aw:wpt', 'The wrong R'], ['lv:2', 'Without looking ahead']],
    x: 'Briefings, early preparation and «what if» questions train level 3. Low workload is the time to prepare for high workload.',
    q: { q: 'When is the best time to prepare the approach?', a: ['On final approach', 'After the first ATC call', 'During a quiet phase before the descent', 'After landing'], c: 2, why: 'Free capacity in cruise buys free capacity on the approach.' } },
  { g: 'Living with automation' },
  { t: 'Choose the right level', s: 'From hand to managed', set: { lvl: 4, view: 'top' }, labels: [],
    b: `<p>Automation is not only on or off. You can fly <b>by hand</b>, with the <b>flight director</b>, with the autopilot on <b>selected</b> targets, or fully <b>managed</b> by the FMS.</p>
<ul><li>Green is the planned route. Watch how exactly each level follows it.</li><li>Each step takes work from you, but also moves you further away from the controls.</li><li>Choose the level that fits the task and the workload.</li><li>More automation is not always better.</li></ul>`,
    acts: [['auto:1', 'By hand'], ['auto:2', 'Flight director'], ['auto:3', 'AP selected'], ['auto:4', 'AP managed'], ['tab:lvl', 'Who does what']],
    x: 'Use the most suitable level of automation for the situation, and be ready to change it up or down.',
    q: { q: 'Which level of automation is the right one?', a: ['Always the highest', 'Always manual flight', 'The one the captain likes', 'The one that fits the task and the workload'], c: 3, why: 'The level is a tool. In a sudden change, a lower level is often faster and clearer.' } },
  { t: 'Head down at the wrong time', s: 'Late change of runway', set: { scn: 'rwy', opt: { fms: 1 }, view: 'top' }, labels: [],
    b: `<p>Shortly before landing the tower changes the runway. The pilot starts to type into the FMS. For <b>45 seconds</b> nobody looks outside, and the aircraft flies on in the old direction.</p>
<ul><li>Compare with one turn of the heading knob: 5 seconds.</li><li>Automation lowers workload when it is low, and raises it when it is high.</li></ul>`,
    acts: [['scn:rwy+fms', 'Reprogram the FMS'], ['scn:rwy', 'Turn the heading knob'], ['view:seat', 'In the cockpit'], ['view:top', 'From above']],
    x: 'If there is no time to reprogram: use selected modes or fly by hand. One pilot always flies and watches, never two heads down.',
    q: { q: 'Close to the airport you get a new runway. What is the best first step?', a: ['Both pilots program the FMS', 'Use selected heading and altitude', 'Switch the radio off', 'Continue on the old plan'], c: 1, why: 'A lower level of automation gives an immediate result and keeps the eyes up.' } },
  { t: 'It always works. Until it does not', s: 'Complacency', set: { scn: 'idle', view: 'seat' }, labels: ['PFD with FMA'],
    b: `<p>A system that works a hundred times earns trust. Then people stop checking. This is <b>complacency</b>. Passive watching is one of the hardest jobs for humans.</p>
<ul><li>In experiments, people who watched a very reliable system soon missed most of its failures. With changing reliability they found far more.</li><li>Keep yourself busy: predict the next mode, then check it.</li></ul>`,
    acts: [['view:pfd', 'Check actively'], ['fix:toga', 'Go around'], ['tab:game', 'Test yourself'], ['do:again', 'Again']],
    x: 'Humans are poor passive monitors. Vigilance drops after about 20 to 30 minutes. Active monitoring means: expect, compare, speak.',
    q: { q: 'What makes complacency more likely?', a: ['A system that fails often', 'High reliability together with a purely watching role', 'Short flights', 'Manual flying'], c: 1, why: 'The better a system works, the less people check it.' } },
  { t: 'Help and price', s: 'Gains, losses, lost skills', set: { lvl: 1, view: 'seat' }, labels: [],
    b: `<p>Automation flies precisely, saves fuel and does not get tired. The price: less practice by hand, long phases of boredom, and one more system to watch.</p>
<ul><li><b>Blinkered concentration</b>: the crew solves a problem with the computer and forgets the flight.</li><li><b>Skill loss</b>: those who rarely fly by hand do it worse on the bad day.</li><li>Fly by hand here. The path is less exact, but you are in the loop.</li></ul>`,
    acts: [['auto:1', 'By hand'], ['auto:4', 'AP managed'], ['view:both', 'From outside'], ['view:pfd', 'PFD']],
    x: 'Advantages: precision, less routine work, capacity for decisions. Disadvantages: passive monitoring, mode confusion, complacency, loss of basic skills.',
    q: { q: 'Which is a disadvantage of high automation?', a: ['Less precise flying', 'Higher fuel use', 'Loss of manual flying skills', 'More routine work by hand'], c: 2, why: 'Without practice, manual skills fade, although they are needed exactly when automation fails.' } },
  { t: 'Take over', s: 'Down one level, or off', set: { scn: 'mem', view: 'both' }, labels: [],
    b: `<p>The rule for every surprise: <b>if the aircraft does not do what you want, change it now</b>. Go down one level, or switch the automation off and fly.</p>
<ul><li>First the path: pitch, thrust, bank.</li><li>Say what you see: «V/S minus 2,600. Autopilot off.»</li><li>Then rebuild step by step, and check the FMA after each step.</li></ul>`,
    acts: [['fix:hand', 'AP off, fly'], ['fix:open', 'One level down'], ['view:pfd', 'Check the FMA'], ['do:again', 'Again']],
    x: 'Do not try to outsmart the automation near the ground. Take over when things do not go as expected.',
    q: { q: 'When should a pilot take over from the automation?', a: ['Only after a red warning', 'Only below 1,000 ft', 'Never, the system is more precise', 'As soon as it does not do what is wanted'], c: 3, why: 'No warning tells you that the expectation was wrong. The crew must decide.' } },
  { t: 'Now you', s: 'Catch the surprise yourself', set: { game: 'fpa', view: 'pfd' }, labels: [],
    b: `<p>You know the plan. The blue aircraft is hidden, as in real life. Read the FMA and press the red button as soon as something is wrong.</p>
<ul><li>Sometimes everything is right. Then leave it alone.</li><li>Compare your time with a real crew: often more than 30 seconds.</li></ul>`,
    acts: [['game:hit', 'Something is wrong'], ['game:new', 'New round'], ['view:nd', 'ND'], ['view:both', 'Outside'], ['tab:game', 'Your results']],
    x: 'Plan, act, check, speak: say what you expect, do it, read the FMA, call it out.',
    q: { q: 'You pushed a button on the FCU. What completes the action?', a: ['Looking at the knob', 'Reading and calling the FMA', 'Waiting ten seconds', 'Pressing it a second time'], c: 1, why: 'Only the FMA confirms that the system does what you wanted.' } },
];
/* ENDE LEKTIONEN */
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'automation-surprise', open: setupLesson, act, isActive: isAct }); }
function setupLesson(k) {
  const s = lessonItems[k].set; S.slow = 1; S.bel = s.bel !== false; S.old = !!s.old; S.col = -1; S.proj = false; S.lv = s.lv || 3;
  if (s.game) { S.mode = 'game'; newRound(s.game, false); } else if (s.aw) { S.mode = 'aw'; start(s.aw, {}); } else if (s.lvl) { S.mode = 'lvl'; S.auto = s.lvl; start('lvl', {}); } else { S.mode = s.scn === 'rwy' ? 'lvl' : 'fly'; start(s.scn, s.opt); }
  go(s.view, true); syncUi();
}
