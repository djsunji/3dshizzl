// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Szenario, Ansicht und Vorgaben ein.
// Inhalt nach EASA-Lernzielen 022 (Alerting systems, FWS, stall warning, overspeed, altitude alert); Zahlen der A320-Familie, CS-25/FAR 25.
const LESSONS = [
  { g: 'What a warning does' },
  { t: 'Three levels of alert', s: 'Warning, caution, advisory', set: { one: 'fire', view: 'seat' }, labels: ['Master lights', 'E/WD'],
    b: `<p>An engine burns. The red <b>MASTER WARN</b> light flashes in front of both pilots, a chime repeats, and a red message appears. All three say: <b>act now</b>.</p>
<ul><li><b>Warning, red</b>: the crew must act immediately.</li><li><b>Caution, amber</b>: the crew must know now and act soon.</li><li><b>Advisory</b>: the crew should know. Action may follow later.</li></ul>`,
    acts: [['one:fire', 'Red: engine fire'], ['one:hyd', 'Amber: hydraulics'], ['one:dmc', 'Only a message'], ['view:lights', 'The lights'], ['view:ewd', 'The messages']],
    x: 'Warning = immediate awareness and immediate action, red. Caution = immediate awareness, later action, amber. Advisory = awareness, any colour except red and normally green.',
    q: { q: 'Which alert needs immediate awareness, but not immediate action?', a: ['Warning', 'Caution', 'Advisory', 'Memo'], c: 1, why: 'A caution must be noticed at once, the action can follow a little later. A warning needs both at once.' } },
  { t: 'Two senses at once', s: 'Light and sound', set: { one: 'hyd', view: 'lights' }, labels: ['MASTER WARN', 'MASTER CAUT'],
    b: `<p>A pilot who looks outside misses a light. A pilot who listens to the radio misses a sound. So warnings and cautions must reach <b>two senses</b>, here eye and ear.</p>
<ul><li>Red warning: flashing light and a <b>repeating</b> chime until someone reacts.</li><li>Amber caution: steady light and <b>one</b> chime.</li><li>The lights sit in the glareshield, close to the line of sight.</li></ul>`,
    acts: [['one:fire', 'Red warning'], ['one:hyd', 'Amber caution'], ['key:mw', 'Press MASTER WARN'], ['key:mc', 'Press MASTER CAUT'], ['sound:1', 'Sound on or off']],
    x: 'The attention getters are the master lights and the sound. They say how urgent it is. The display then says what it is.',
    q: { q: 'Which sound belongs to an amber caution on the A320 family?', a: ['A continuous repetitive chime', 'A cricket', 'A single chime', 'A cavalry charge'], c: 2, why: 'One single chime. The continuous repetitive chime goes with red warnings.' } },
  { t: 'From the sensor to the loudspeaker', s: 'FWC and SDAC', set: { one: 'fire', view: 'path' }, labels: ['FWC 1', 'SDAC 1', 'Loudspeaker', 'Master lights', 'E/WD'],
    b: `<p>Below the cockpit floor sit two <b>flight warning computers</b> (FWC). They watch the sensors and decide what the crew sees and hears.</p>
<ul><li>Data for <b>red</b> warnings go straight to the FWC.</li><li>Data for <b>amber</b> cautions pass through a data concentrator (SDAC) first.</li><li>Each FWC can do the whole job alone. If both fail, the crew must watch the systems on their own.</li></ul>`,
    acts: [['one:fire', 'A red warning'], ['one:hyd', 'An amber caution'], ['al:none', 'Nothing wrong'], ['view:seat', 'From the seat']],
    x: 'A flight warning system has inputs (sensors and system computers), a computer that sets priority, and outputs: lights, sounds, voice and messages.',
    q: { q: 'What does the flight warning computer produce?', a: ['Only the engine display', 'Messages, sounds, voice and the master lights', 'The control laws', 'The flight plan'], c: 1, why: 'The FWC generates alert messages, aural alerts, synthetic voice and the master light signals.' } },
  { t: 'Time-critical warnings', s: 'No time to read a list', set: { one: 'terr', view: 'pfd' }, labels: [],
    b: `<p>Some dangers leave only seconds. These warnings <b>speak the action</b> and put it on the PFD, where the pilot already looks.</p>
<ul><li>Stall, windshear, terrain and a TCAS resolution advisory each have their own voice or sound.</li><li>There is no checklist to read first. The memory action comes at once.</li><li>The words also show on the primary flight display.</li></ul>`,
    acts: [['one:terr', 'Terrain'], ['one:wind', 'Windshear'], ['one:tcas', 'TCAS'], ['one:stall', 'Stall'], ['sound:1', 'Sound on or off']],
    x: 'Time-critical warnings need a unique voice or tone and a visual indication in the primary field of view of each pilot.',
    q: { q: 'Where must the visual part of a time-critical warning appear?', a: ['In the primary field of view of each pilot', 'On the overhead panel', 'On the status page', 'In the cabin'], c: 0, why: 'The crew must act within seconds, so it appears where they already look.' } },
  { g: 'Before and during take-off' },
  { t: 'Take-off configuration warning', s: 'The aircraft is not ready', set: { to: 'conf=0', view: 'lev' }, labels: ['Flap lever', 'Speed brake lever', 'Trim wheel'],
    b: `<p>The flaps are still <b>up</b>. Nothing warns yet. The moment a pilot sets take-off thrust, the aircraft should shout.</p>
<ul><li>Set take-off thrust with the flaps up.</li><li>Then try a speed brake that is out, a wrong trim and a set parking brake.</li><li>The warning needs no action from the crew to be armed. Thrust alone triggers it.</li></ul>`,
    acts: [['do:toga', 'Take-off thrust'], ['to:conf=0', 'Flaps up'], ['to:sb=1', 'Speed brake out'], ['to:trim=5', 'Trim wrong'], ['to:park=1', 'Parking brake on'], ['view:seat', 'From the seat'], ['view:lev', 'The levers']],
    x: 'It checks flaps and slats, speed brakes or spoilers, pitch trim and parking brake. It sounds in the first part of the take-off roll, when thrust is set.',
    q: { q: 'Which item is NOT part of a take-off configuration warning?', a: ['Flap position', 'Cabin temperature', 'Speed brake position', 'Pitch trim position'], c: 1, why: 'Only items that make the take-off unsafe are checked: flaps and slats, spoilers, trim, parking brake.' } },
  { t: 'Testing with T.O CONFIG', s: 'Find it before the runway', set: { to: 'conf=0', view: 'ecp' }, labels: ['T.O CONFIG'],
    b: `<p>Waiting for thrust is late. The button <b>T.O CONFIG</b> on the ECAM panel tells the computer: act as if take-off thrust were set.</p>
<ul><li>Press it with the flaps up: the warning comes at the holding point, not at 60 knots.</li><li>Set the flaps and press again. The memo shows <b>T.O CONFIG NORMAL</b>.</li><li>A parking brake that is on is normal while you wait, so this test ignores it.</li></ul>`,
    acts: [['key:to', 'Press T.O CONFIG'], ['do:conf=0', 'Flaps up'], ['do:conf=2', 'Flaps 1+F'], ['view:ewd', 'Read the E/WD'], ['view:ecp', 'ECAM panel']],
    x: 'The test simulates take-off power. If you change the configuration afterwards, test again.',
    q: { q: 'What does pressing T.O CONFIG do?', a: ['It sets the flaps', 'It switches the warning off', 'It simulates take-off power and checks the configuration', 'It arms the autobrake'], c: 2, why: 'The computer behaves as if take-off power were applied and warns if something is not set.' } },
  { t: 'When the warning stops', s: 'Correct it or stop', set: { to: 'conf=0', view: 'lev', run: 'toga' }, labels: ['Flap lever'],
    b: `<p>The thrust is set and the warning sounds. It keeps sounding until the reason is gone.</p>
<ul><li>It ends when the configuration is right, or when the take-off is <b>rejected</b>.</li><li>It also ends at rotation, because then it no longer helps.</li><li>Do not repair and continue: with a configuration warning, stop.</li></ul>`,
    acts: [['do:idle', 'Thrust idle, stop'], ['do:conf=2', 'Set the flaps'], ['to:conf=0', 'Start again'], ['do:toga', 'Take-off thrust']],
    x: 'The warning continues until the configuration is changed, the roll is ended, or the aircraft rotates. Some designs also let the pilot silence it.',
    q: { q: 'You set take-off thrust and hear the configuration warning at 30 kt. What do you do?', a: ['Set the flaps and continue', 'Silence it and continue', 'Reduce thrust, stop and check', 'Rotate early'], c: 2, why: 'You do not know what else is wrong. At low speed, stopping is easy and safe.' } },
  { t: 'Madrid 2008: no warning', s: 'When the warning system is dead', set: { dead: 1, view: 'out' }, labels: [],
    b: `<p>This take-off has the flaps up and a <b>dead warning system</b>. Nothing sounds. The aircraft lifts off, stalls at once and drops a wing.</p>
<ul><li>Spanair 5022, an MD-82, crashed like this in Madrid. 154 people died.</li><li>Northwest 255 crashed in Detroit in 1987 for the same reason.</li><li>In both cases the crew missed the flaps in the checklist, and the warning did not sound.</li></ul>`,
    acts: [['dead:1', 'Again, warning dead'], ['to:conf=0', 'Same, warning works'], ['do:toga', 'Take-off thrust'], ['view:seat', 'From the seat']],
    x: 'The warning is the last barrier, not the first. The checklist sets the flaps. The warning only catches the slip.',
    q: { q: 'What do Madrid 2008 and Detroit 1987 have in common?', a: ['Fuel ran out', 'Take-off without flaps and slats, and no warning sounded', 'Bird strike', 'A runway incursion'], c: 1, why: 'Both MD-82 took off with flaps and slats retracted. The take-off warning did not sound in either case.' } },
  { g: 'Speed, stall, gear and altitude' },
  { t: 'Overspeed', s: 'Faster than the aircraft allows', set: { scn: 'over', view: 'pfd' }, labels: [],
    b: `<p>A steep descent with too much thrust. Watch the red and black band on the speed scale. A few knots <b>above VMO</b> the chime starts.</p>
<ul><li>Here VMO is 350 kt. The warning comes at VMO + 4 kt, or at MMO + 0.006.</li><li>It works for flaps and gear too: above VFE or VLE.</li><li>You cannot cancel it. Only a <b>lower speed</b> stops it.</li></ul>`,
    acts: [['key:mw', 'Try to cancel it'], ['do:slow', 'Idle, speed brakes'], ['scn:over', 'Again'], ['view:ewd', 'The message'], ['sound:1', 'Sound on or off']],
    x: 'A speed warning must sound before VMO + 6 kt or MMO + 0.01, with a sound that differs from all others. It stops only when you are below the limit.',
    q: { q: 'How does the crew stop an overspeed warning?', a: ['Press MASTER WARN', 'Press CLR', 'Slow down below the limit', 'Pull the circuit breaker'], c: 2, why: 'The warning stays as long as the danger stays. It ends only below VMO, MMO or VFE.' } },
  { t: 'VMO and MMO', s: 'Two limits, one warning', set: { scn: 'over', view: 'out', chart: 'lim', tab: 1 }, labels: [],
    b: `<p>Low down, the limit is an <b>airspeed</b> (VMO). High up, it is a <b>Mach number</b> (MMO). The computer always uses the lower one.</p>
<ul><li>Here 350 kt equals Mach 0.82 at about 25,000 ft, the crossover altitude.</li><li>In a climb at constant airspeed the Mach number rises. You meet MMO.</li><li>In a descent at constant Mach the airspeed rises. You meet VMO.</li></ul>`,
    acts: [['view:pfd', 'PFD'], ['view:out', 'Outside'], ['scn:over', 'Again'], ['tab:fly', 'Open the chart']],
    x: 'A mechanical system uses an airspeed capsule and an altitude capsule. The altitude capsule lowers the warning speed when MMO becomes the limit.',
    q: { q: 'You descend at constant Mach from FL370. Which limit do you meet first?', a: ['MMO', 'VMO', 'VFE', 'VLO'], c: 1, why: 'At constant Mach the indicated airspeed rises in a descent, so VMO becomes the limit.' } },
  { t: 'Stall warning', s: 'It listens to the angle of attack', set: { scn: 'stall', view: 'vane' }, labels: ['Airflow', 'Warning angle', 'Fuselage axis'],
    b: `<p>The thrust is idle and the pilot holds the height. The aircraft slows, the nose rises, and the small <b>vane</b> on the fuselage turns with the airflow. When it reaches the red line, the warning starts.</p>
<ul><li>The warning measures <b>angle of attack</b>, not airspeed.</li><li>It must come at least 5 kt or 5 % before the stall.</li><li>Lower the nose: the vane turns back and the warning stops.</li></ul>`,
    acts: [['do:nose', 'Nose down'], ['scn:stall', 'Again'], ['view:pfd', 'PFD'], ['view:out', 'Outside'], ['key:mw', 'Try to cancel it'], ['sound:1', 'Sound on or off']],
    x: 'The warning must begin at the greater of 5 kt or 5 % above the stall speed when slowing by 1 kt per second. A light alone is not enough. Flap position and, at high altitude, Mach change the warning angle.',
    q: { q: 'What does a stall warning system measure?', a: ['Pitch attitude', 'Indicated airspeed', 'Angle of attack', 'Load factor only'], c: 2, why: 'A wing always stalls at a critical angle of attack, whatever the speed.' } },
  { t: 'The flapper switch', s: 'Stall warning of light aircraft', set: { bench: 'flapper', a: 5 }, labels: ['Tab', 'Stagnation point', 'Horn'],
    b: `<p>The air splits at the <b>stagnation point</b>. At a low angle of attack this point is above the small tab, and the air pushes the tab down. The switch is open.</p>
<ul><li>Raise the angle of attack: the stagnation point moves down and back.</li><li>When it is below the tab, the air flows <b>up</b> and lifts the tab. The switch closes and the horn sounds.</li><li>Move the slider below the picture to find the angle.</li></ul>`,
    acts: [['a:5', '5°'], ['a:9', '9°'], ['a:12', '12°'], ['sound:1', 'Sound on or off'], ['view:shaker', 'Stick shaker']],
    x: 'Flapper switch: the stagnation point moves below the vane, the airflow lifts it, the contact closes. It works with angle of attack, but it does not know the flap position.',
    q: { q: 'Why does the tab of a flapper switch lift?', a: ['The airspeed falls below VS', 'The stagnation point moves below the tab', 'The static pressure rises', 'The flaps extend'], c: 1, why: 'With a high angle of attack the stagnation point moves down and back. The flow at the tab then runs upward.' } },
  { t: 'Shaker and pusher', s: 'Warning you can feel', set: { bench: 'shaker', a: 8 }, labels: ['AoA vane', 'Stick shaker', 'Stick pusher', 'Computer'],
    b: `<p>With a control column the warning can go through the hands. A motor with an <b>unbalanced weight</b> shakes the column before the stall.</p>
<ul><li>At the warning angle the computer starts the <b>stick shaker</b>. That is a warning.</li><li>If the angle rises further, a <b>stick pusher</b> moves the column forward. That is an action.</li><li>Pushers are used where a deep stall threatens, for example with a T-tail.</li></ul>`,
    acts: [['a:8', '8°'], ['a:12', '12°: shaker'], ['a:16', '16°: pusher'], ['a:5', 'Lower again'], ['sound:1', 'Sound on or off']],
    x: 'Shaker = artificial stall warning. Pusher = stall prevention: it pitches the nose down by itself. The computer uses angle of attack, flap position and often Mach or thrust.',
    q: { q: 'What is the task of a stick pusher?', a: ['To warn with vibration only', 'To push the nose down before the stall becomes dangerous', 'To trim the aircraft', 'To help with crosswind'], c: 1, why: 'The shaker warns. The pusher acts and lowers the nose, mainly on aircraft with a risk of deep stall.' } },
  { t: 'Warning or protection?', s: 'Two ways to stay out of the stall', set: { scn: 'stalln', view: 'vane' }, labels: ['Warning angle', 'Airflow'],
    b: `<p>Same flight, but now the fly-by-wire works in <b>normal law</b>. The vane stops before the red line. The computer limits the angle of attack and sets full thrust. No warning sounds.</p>
<ul><li>A <b>warning</b> tells the pilot. The pilot must act.</li><li>A <b>protection</b> acts by itself.</li><li>When the protection is lost, the warning is what remains.</li></ul>`,
    acts: [['scn:stalln', 'Normal law'], ['scn:stall', 'Alternate law'], ['do:nose', 'Nose down'], ['view:pfd', 'PFD']],
    x: 'On the A320 family the stall warning belongs to alternate and direct law. In normal law the high angle of attack protection keeps the aircraft below it.',
    q: { q: 'When do you expect the aural stall warning on an Airbus with fly-by-wire?', a: ['On every approach', 'In alternate or direct law', 'Only with the autopilot on', 'Only on the ground'], c: 1, why: 'In normal law the protection holds the angle of attack below the warning. Without it, the warning takes over.' } },
  { t: 'Landing gear not down', s: 'A smart condition', set: { scn: 'gear', view: 'seat' }, labels: ['Gear lever', 'Master lights'],
    b: `<p>An approach with the gear up. The computer does not simply look at the gear. It asks: is the aircraft <b>about to land</b>?</p>
<ul><li>Below 750 ft on the radio altimeter, with the thrust low and the gear not locked down, the warning comes.</li><li>Move the lever down. The warning stops when all three legs are <b>locked</b>.</li><li>During take-off it is blocked, otherwise it would sound on every flight.</li></ul>`,
    acts: [['do:gear', 'Gear down'], ['scn:gear', 'Again'], ['view:ewd', 'The message'], ['view:out', 'Outside'], ['view:seat', 'From the seat']],
    x: 'Typical inputs are gear position, radio altitude, thrust or N1, and flap position. With landing flaps the horn often cannot be silenced.',
    q: { q: 'Which inputs does a landing gear warning typically use?', a: ['Gear position, radio altitude, thrust and flaps', 'Fuel quantity and cabin altitude', 'Heading and Mach', 'Oil pressure and vibration'], c: 0, why: 'These inputs together show that the aircraft is about to land without its gear.' } },
  { t: 'Altitude alert', s: 'Approaching and leaving', set: { scn: 'alt', view: 'pfd' }, labels: [],
    b: `<p>6,000 ft is selected, and the aircraft climbs. It gives a short tone <b>when you come close</b>. This pilot does not level off, so the alert returns, and now it stays.</p>
<ul><li>Here the first alert comes 750 ft before the selected altitude.</li><li>The second comes when the aircraft has reached it and then leaves it by more than 250 ft.</li><li>With the gear down, or on the glide slope, it is switched off.</li></ul>`,
    acts: [['do:level', 'Level off'], ['key:mw', 'Silence it'], ['scn:alt', 'Again'], ['view:seat', 'From the seat'], ['sound:1', 'Sound on or off']],
    x: 'The altitude alert compares the selected altitude with the barometric altitude. It protects against a level bust. It knows nothing about terrain: that is the task of the GPWS.',
    q: { q: 'What does an altitude alerting system compare?', a: ['Radio altitude and terrain', 'Selected altitude and barometric altitude', 'Cabin altitude and aircraft altitude', 'GPS height and geoid'], c: 1, why: 'It warns when you approach or leave the altitude set by the crew.' } },
  { g: 'Working with ECAM' },
  { t: 'Read a red warning', s: 'Title, action, system page', set: { scn: 'fire', view: 'ewd' }, labels: [],
    b: `<p>After three seconds engine 1 burns. The upper screen shows the <b>red title</b> and below it the actions in <b>blue</b>. The lower screen opens the matching system page.</p>
<ul><li>First cancel the noise: press MASTER WARN.</li><li>Then do the blue lines from top to bottom. Each line disappears when it is done.</li><li>When the fire is out, the whole message goes.</li></ul>`,
    acts: [['key:mw', 'MASTER WARN'], ['do:next', 'Do the next action'], ['scn:fire', 'Again'], ['view:seat', 'From the seat']],
    x: 'Order of work: fly the aircraft, silence the warning, read the title, then do the actions together. The computer checks each action through its sensors.',
    q: { q: 'What do the blue lines below a red title mean?', a: ['Actions for the crew', 'Actions already done', 'Lost systems', 'Limits for landing'], c: 0, why: 'Blue is for actions to do. A finished action disappears from the list.' } },
  { t: 'Primary and secondary failure', s: 'One cause, several effects', set: { scn: 'hyd', view: 'ewd' }, labels: [],
    b: `<p>The green hydraulic system loses its fluid. This one <b>primary</b> failure takes parts of other systems with it. The right side lists them with a star: <b>*F/CTL</b> and <b>*WHEEL</b>.</p>
<ul><li>Independent failure: it affects nothing else, like one generator here.</li><li>Primary failure: it causes others.</li><li>Secondary failure: an effect. Treat the cause first.</li></ul>`,
    acts: [['scn:hyd', 'Green hydraulics'], ['scn:gen', 'One generator'], ['do:next', 'Do the next action'], ['key:clr', 'CLR']],
    x: 'Without this sorting the crew would see ten messages for one leak. The system groups them, so that the cause stands first.',
    q: { q: 'What is a secondary failure on ECAM?', a: ['The second failure of the flight', 'A failure caused by another, primary failure', 'A failure without a message', 'A failure of the second engine'], c: 1, why: 'It is the consequence of a primary failure and is shown with a star.' } },
  { t: 'Cancel, clear, recall', s: 'MASTER, CLR, RCL, EMER CANC', set: { scn: 'hyd', view: 'ecp' }, labels: ['CLR', 'RCL', 'EMER CANC', 'STS'],
    b: `<p>Each key does one job. The amber caution stands on the screen in the corner. Work through it.</p>
<ul><li><b>MASTER CAUT</b>: light off. The message stays.</li><li><b>CLR</b>: message away, then the status page. Press again to close it.</li><li><b>RCL</b>: brings cleared messages back.</li><li><b>EMER CANC</b>: cancels a caution for the <b>rest of the flight</b>. Use it only for a false one.</li></ul>`,
    acts: [['key:mc', 'MASTER CAUT'], ['key:clr', 'CLR'], ['key:rcl', 'RCL'], ['key:emer', 'EMER CANC'], ['key:rclh', 'Hold RCL 3 s'], ['key:sts', 'STS'], ['scn:hyd', 'Again']],
    x: 'To cancel is not to repair. The fault stays in the memory. Check with RCL before each departure whether something was cleared.',
    q: { q: 'You pressed CLR. How do you see the message again?', a: ['T.O CONFIG', 'RCL', 'MASTER CAUT', 'EMER CANC'], c: 1, why: 'RCL recalls cleared messages. Held for more than 3 seconds it also shows cautions cancelled with EMER CANC.' } },
  { t: 'Silence during take-off', s: 'T.O INHIBIT', set: { inj: 'gen@4', view: 'board' }, labels: [],
    b: `<p>A generator fails at 100 knots. The computer <b>holds the message back</b>. It appears only after 1,500 ft. The flight runs four times faster here.</p>
<ul><li>At high speed a pilot must decide in one second: stop or go. A small fault must not distract.</li><li>The purple parts are inhibited. The memo <b>T.O INHIBIT</b> tells the crew.</li><li>An engine fire is important enough: it is shown at once.</li></ul>`,
    acts: [['inj:gen@4', 'Generator at 100 kt'], ['inj:fire@4', 'Fire at 100 kt'], ['inj:gen@2', 'Generator at taxi'], ['view:ewd', 'E/WD'], ['view:board', 'Flight path']],
    x: 'Alerts that would distract in a critical phase are inhibited. They are not lost: they appear when the phase ends, if the fault is still there.',
    q: { q: 'A minor fault occurs at 120 kt in the take-off roll. When does the message appear?', a: ['At once', 'Never', 'After the inhibited phase, above 1,500 ft', 'After landing'], c: 2, why: 'The FWC inhibits it from take-off thrust to 1,500 ft and then shows it.' } },
  { t: 'Silence before landing', s: 'LDG INHIBIT and the ten phases', set: { inj: 'bleed@7', view: 'board' }, labels: [],
    b: `<p>The computer divides every flight into <b>ten phases</b>. From 800 ft down to 80 kt on the runway it holds back small faults again.</p>
<ul><li>Phases 3, 4, 5: take-off inhibit.</li><li>Phases 7, 8: landing inhibit.</li><li>Tap a phase and see what the engine and warning display shows.</li></ul>`,
    acts: [['inj:bleed@7', 'Bleed fault, phase 7'], ['inj:hyd@7', 'Hydraulics, phase 7'], ['ph:3', 'Phase 3'], ['ph:6', 'Phase 6'], ['ph:7', 'Phase 7'], ['ph:9', 'Phase 9'], ['view:ewd', 'E/WD']],
    x: 'You need the principle and the reason, not each number: the phase comes from engines, speed, radio altitude and ground contact.',
    q: { q: 'Which signals tell the computer the flight phase?', a: ['Engine state, speed, height and ground contact', 'The flight plan only', 'Time since departure', 'A selector set by the crew'], c: 0, why: 'The phases change automatically with engine start, take-off power, 80 kt, lift-off, height and touchdown.' } },
  { g: 'Which warning comes first' },
  { t: 'The order of voices', s: 'Stall, windshear, terrain, traffic', set: { al: 'stall+wind+terr+tcas', view: 'seat' }, labels: [],
    b: `<p>Four warnings at the same moment, but you hear only <b>one</b>. The computer picks the most urgent: the stall.</p>
<ul><li>First <b>stall</b>, then <b>windshear</b>, then <b>terrain</b>, then <b>TCAS</b>.</li><li>Below them come overspeed, configuration, fire and the other red warnings, then the amber ones.</li><li>Switch the top one off and the next takes over.</li></ul>`,
    acts: [['al:stall', 'Stall'], ['al:wind', 'Windshear'], ['al:terr', 'Terrain'], ['al:tcas', 'TCAS'], ['al:none', 'All off'], ['al:stall+wind+terr+tcas', 'All four'], ['tab:prio', 'More alerts']],
    x: 'Remember: stall, windshear, GPWS, TCAS. A wing that does not fly makes every escape manoeuvre useless.',
    q: { q: 'Stall warning, TCAS RA and GPWS «PULL UP» are triggered together. Which is announced?', a: ['TCAS RA', 'GPWS', 'Stall warning', 'All three at once'], c: 2, why: 'Stall has the highest priority, then windshear, GPWS and TCAS. Only one voice speaks at a time.' } },
  { t: 'Helios 522: one horn, two meanings', s: 'Why sounds must differ', set: { scn: 'cab', view: 'ewd' }, labels: [],
    b: `<p>In 2005 a Boeing 737 climbed without cabin pressure. The horn sounded, but the crew knew it as the <b>take-off configuration</b> horn. The same sound had two meanings. All 121 people died.</p>
<ul><li>Here the cabin altitude climbs too high. The message says so <b>in words</b>.</li><li>Above 10,000 ft a take-off warning makes no sense. Think: cabin altitude.</li><li>Masks on first, then descend.</li></ul>`,
    acts: [['do:next', 'Do the next action'], ['key:mw', 'MASTER WARN'], ['scn:cab', 'Again'], ['view:seat', 'From the seat'], ['view:out', 'Outside']],
    x: 'Each warning sound must have one clear meaning. If a horn sounds in flight on such an aircraft, put on the mask first and then look for the reason.',
    q: { q: 'What confused the crew of Helios 522?', a: ['Two warnings used the same horn', 'The stall warning was too quiet', 'TCAS had no voice', 'The lights were green'], c: 0, why: 'The cabin altitude warning used the same intermittent horn as the take-off configuration warning.' } },
  { t: 'False, nuisance and missed', s: 'How far you can trust it', set: { one: 'hyd', view: 'lights' }, labels: ['MASTER WARN', 'MASTER CAUT'],
    b: `<p>A warning system can fail in two directions. It can warn without reason, or stay silent when it should warn.</p>
<ul><li><b>False alert</b>: something is broken in the system itself.</li><li><b>Nuisance alert</b>: it works correctly, but the alert does not help in this situation.</li><li><b>Missed alert</b>: danger without warning, as in Madrid.</li><li>Many false alerts make crews slow to react. Still, act first and judge later.</li></ul>`,
    acts: [['one:hyd', 'A caution'], ['key:emer', 'Cancel a false one'], ['key:rclh', 'Hold RCL 3 s'], ['one:fire', 'A warning'], ['dead:1', 'A missed one']],
    x: 'If the alerting threshold is too sensitive, nuisance alerts increase and trust falls. If it is too coarse, alerts are missed. Both are design trade-offs.',
    q: { q: 'What is the main danger of frequent nuisance alerts?', a: ['The lamps wear out', 'The crew begins to distrust and ignore alerts', 'The computer overheats', 'Fuel flow increases'], c: 1, why: 'People get used to alarms. This cry-wolf effect delays the reaction to a real one.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'warnsysteme', open: setupLesson, act, isActive: isAct }); }
function setupLesson(k) {
  const s = lessonItems[k].set; S.slow = 1; S.inj = null;
  if (s.bench) { S.al = S.alT = s.a; setMode('bench', s.bench); S.play = true; }
  else if (s.inj) { setMode('phase', s.view); const [a, b] = s.inj.split('@'); phInject(a, +b); }
  else { setMode('fly', s.view); if (s.one || s.al) { start('prio'); st.f = {}; (s.one || s.al).split('+').forEach(q => { st.f[q] = 1; }); fwcStep(FW, st, 0.0001); } else if (s.dead) act('dead:1'); else if (s.to !== undefined) { start('to', parseO(s.to)); if (s.run) act('do:' + s.run); } else start(s.scn); if (s.chart) S.chart = s.chart; go(s.view); }
  syncUi();
}
