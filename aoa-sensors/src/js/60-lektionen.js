// Lektionen. set = Aufbau beim Öffnen, view = Kamera, acts = Knöpfe im Schritt «Try it». Codes stehen bei run() und act().
const LESSONS = [
  { g: 'What it measures' },
  { t: 'The angle to the air', s: 'Not the pitch of the nose', set: 'nose:4,0', view: 'left', labels: ['Air', 'Vane 1'],
    b: `<p>The orange vane turns like a <b>weather vane</b>. The dark dashes show the fuselage axis. The angle between them is what it measures: the <b>angle of attack</b> (AOA).</p>
<ul><li>Raise the angle: the vane follows the <b>air</b>, not the horizon.</li><li><b>Pitch</b> is the angle between the nose and the horizon. In still air: AOA = pitch minus flight path angle.</li><li>Pitch 6° in a 2° climb means an AOA of 4°.</li></ul>`,
    acts: [['nose:2,0', '2°'], ['nose:6,0', '6°'], ['nose:12,0', '12°']],
    x: 'Angle of attack: between the relative airflow and the chord line or the fuselage axis. Pitch: between the fuselage axis and the horizon. Do not mix them up.',
    q: { q: 'Pitch 5°, descending on a path of 3° down. How large is the angle of attack?', a: ['8°', '2°', '5°', '3°'], c: 0, why: '5° minus minus 3° is 8°. The air meets the aircraft from below.' } },
  { t: 'Why pilots need it', s: 'A wing stalls at an angle, not at a speed', set: 'scn:prot', view: 'side',
    b: `<p>The green line is the air, the white dashes show the fuselage. Between them opens the angle of attack, drawn three times larger.</p>
<ul><li>A wing stalls at the <b>critical angle of attack</b>. The stall <b>speed</b> changes with weight, load factor and flaps, the critical angle hardly does.</li><li>At high Mach numbers and with ice, the critical angle is <b>smaller</b>.</li><li>So one sensor for the angle warns better than any speed limit.</li></ul>`,
    acts: [['scn:prot', 'Fly it again'], ['view:path', 'Flight path'], ['view:vanes', 'At the vanes']],
    x: 'Stall warning is based on angle of attack, with a correction for the flap setting and, on jets, for Mach number.',
    q: { q: 'The aircraft gets heavier. What happens to the stall?', a: ['Higher stall speed, same critical angle', 'Same stall speed, larger angle', 'Lower stall speed, same angle', 'Higher stall speed, much smaller angle'], c: 0, why: 'More lift is needed, so the critical angle is reached at a higher speed.' } },
  { t: 'Where it sits', s: 'Low on the sides of the nose', set: 'nose:4,0', view: 'front', labels: ['Vane 1', 'Vane 2', 'Vane 3'],
    b: `<p>Three vanes on this A321neo: one on the left, two on the right. Each one feeds its own computer, called <b>ADIRU</b> on an Airbus.</p>
<ul><li>The nose is the best place: no wing, engine or door has disturbed the air yet.</li><li>Vane 1 belongs to the captain, vane 2 to the first officer, vane 3 to the standby system.</li><li>The vanes are drawn about three times larger than they are.</li></ul>`,
    acts: [['view:left', 'Left side'], ['view:right', 'Right side'], ['view:front', 'From the front']],
    x: 'The sensors sit near the nose, where the flow is clean, but errors from flaps, gear, Mach and sideslip remain. The air data computer corrects them.',
    q: { q: 'Why are the vanes on the forward fuselage?', a: ['The airflow there is hardly disturbed', 'It is the warmest place', 'They are easy to reach from the cockpit', 'They must be close to the engines'], c: 0, why: 'Behind the wing, doors or engines, the flow would have a different direction.' } },
  { t: 'Steeper at the skin', s: 'The vane shows more than the wing feels', set: 'nose:8,0', view: 'left', labels: ['Air', 'Vane 1'],
    b: `<p>Follow the lines: blue is undisturbed air, <b>orange</b> is air that climbs steeply around the fuselage. The vane turns further than the angle of attack.</p>
<ul><li>In this model 8° becomes about 13° at the skin. On real aircraft, 1° at the wing gives roughly 1.5° to 2° near the nose.</li><li>The computer converts this <b>local angle</b> into the true one.</li></ul>`,
    acts: [['nose:2,0', '2°'], ['nose:8,0', '8°'], ['nose:12,0', '12°']],
    x: 'The vane measures the local angle of attack. The air data computer turns it into the true (corrected) angle of attack.',
    q: { q: 'What does the vane itself measure?', a: ['The local flow direction at the skin', 'The angle of the wing chord to the horizon', 'The airspeed', 'The flight path angle'], c: 0, why: 'Only the correction in the computer makes it the angle of attack of the aircraft.' } },
  { t: 'Sideslip', s: 'Why both sides need one', set: 'nose:4,8', view: 'front', labels: ['Vane 1', 'Vane 2', 'Vane 3'],
    b: `<p>Now the air comes from the right. It has to climb over one side and dive under the other. The left vane shows <b>too much</b>, the right one <b>too little</b>.</p>
<ul><li>The <b>average</b> of left and right is correct again.</li><li>Turn the sideslip around and the error changes sides.</li><li>A single vane cannot tell sideslip from angle of attack.</li></ul>`,
    acts: [['nose:4,0', 'No sideslip'], ['nose:4,8', 'Air from the right'], ['nose:4,-8', 'Air from the left'], ['view:left', 'Left side']],
    x: 'Sideslip gives opposite errors on the two sides. Combining both sensors removes the error.',
    q: { q: 'In a sideslip the left vane reads 13°, the right one 3°. What is the best estimate?', a: ['8°', '13°', '3°', '16°'], c: 0, why: 'The errors are equal and opposite, so the average is right.' } },
  { g: 'Inside the sensor' },
  { t: 'The vane, cut open', s: 'Blade, shaft, transmitter', set: 'bench:vane,ok,8', view: 'cut', labels: ['Blade', 'Two resolvers', 'Counterweight'],
    b: `<p>The air holds the blade in line with the flow. The blade turns the shaft, and the shaft turns two <b>copper rotors</b>.</p>
<ul><li>Around the rotors sit fixed windings. This <b>resolver</b> turns the angle into an electrical signal.</li><li>There are two, for two different computers.</li><li>Ball bearings keep the friction tiny. Even a slow airflow must be able to turn the blade.</li></ul>`,
    acts: [['bench:vane,ok,0', '0°'], ['bench:vane,ok,8', '8°'], ['bench:vane,ok,16', '16°'], ['view:front', 'From outside']],
    x: 'Vane type: a blade aligned with the relative airflow drives a transmitter, for example a resolver, synchro or potentiometer.',
    q: { q: 'What sends the vane angle to the computer?', a: ['A resolver on the shaft', 'The heater current', 'A pressure line', 'The counterweight'], c: 0, why: 'The voltages in the fixed windings depend on the angle of the rotor.' } },
  { t: 'Balanced and damped', s: 'Two parts you never see', set: 'bench:vane,ok,8', view: 'cut', labels: ['Counterweight', 'Damper', 'Blade'], sway: 1,
    b: `<p>The air is gusty now. The blade follows, but it does not flutter.</p>
<ul><li>The brass <b>counterweight</b> balances the blade. Without it, gravity would pull the blade down.</li><li>A disc turns in thick <b>oil</b>: the damper. It swallows the fast shaking and lets slow changes through.</li></ul>`,
    acts: [['sway:1', 'Gusty air'], ['sway:0', 'Smooth air'], ['bench:vane,snap,8', 'Blade broken off']],
    x: 'The vane is statically balanced and damped, so that acceleration and turbulence do not disturb the reading.',
    q: { q: 'What is the damper for?', a: ['To stop fast oscillations of the vane', 'To heat the vane', 'To hold the vane on the ground', 'To increase its angle'], c: 0, why: 'Slow changes of the airflow still pass through.' } },
  { t: 'The heater', s: 'Ice would hold the blade', set: 'bench:vane,ok,8', view: 'front', labels: ['Heater', 'Blade'],
    b: `<p>The orange wire is the <b>heater</b>. Switch it off in cloud and watch the ice grow.</p>
<ul><li>After a few seconds the blade freezes. Then change the angle: it no longer moves.</li><li>Heating runs automatically as soon as the engines run. On the ground it works with less power.</li><li>It protects the <b>outside</b>. Water that is already inside the bearing is a different problem.</li></ul>`,
    acts: [['heat:0', 'Heater off'], ['bench:vane,ok,16', '16°'], ['heat:1', 'Heater on']],
    x: 'Angle of attack vanes are electrically heated. The heating belongs to the probe heat system, together with pitot, static and TAT probes.',
    q: { q: 'What does the vane show when it is iced up and stuck?', a: ['Always the same angle', 'Zero', 'The largest angle', 'The pitch'], c: 0, why: 'It keeps the last value, and that can look perfectly normal.' } },
  { t: 'The slotted cone', s: 'It searches for equal pressure', set: 'bench:cone,ok,12', view: 'cut', labels: ['Slots', 'Paddle chamber'],
    b: `<p>This older design has no blade. A <b>cone</b> with two rows of slots sticks out into the air. Red means high pressure, blue means low pressure.</p>
<ul><li>Change the angle: one slot gets more pressure. It pushes a <b>paddle</b> inside, and the paddle turns the cone.</li><li>It stops when both slots feel the <b>same pressure</b>. Then the cone points exactly into the flow.</li></ul>`,
    acts: [['bench:cone,ok,0', '0°'], ['bench:cone,ok,12', '12°'], ['bench:cone,ok,20', '20°'], ['view:front', 'From outside']],
    x: 'Conical (null-seeking) probe: it rotates until the pressures at the two slots are equal. The shaft position is the angle of attack.',
    q: { q: 'When does the slotted cone stop turning?', a: ['When both slots have the same pressure', 'When the airspeed is constant', 'When it reaches the horizon', 'When the heater is on'], c: 0, why: 'With no pressure difference, the paddle feels no force.' } },
  { t: 'No moving part', s: 'Angle from pressures', set: 'bench:mfp,ok,8', view: 'cut', labels: ['Pressure holes', 'Computer'],
    b: `<p>This probe does not turn. It has a hole at the tip, one above and one below.</p>
<ul><li>With a positive angle, the <b>lower</b> hole gets more pressure (red), the upper one less (blue).</li><li>A small computer in the probe works out the angle from the difference. It also gets pitot and static pressure from the same probe.</li><li>Nothing can freeze at a bearing, but a <b>blocked hole</b> gives a wrong angle.</li></ul>`,
    acts: [['bench:mfp,ok,0', '0°'], ['bench:mfp,ok,8', '8°'], ['bench:mfp,ok,16', '16°'], ['view:front', 'From outside']],
    x: 'Multi-function probes measure total pressure, static pressure and angle of attack in one fixed unit, with their own air data computer.',
    q: { q: 'How does a fixed probe find the angle of attack?', a: ['From the pressure difference between two holes', 'By turning into the wind', 'From the outside temperature', 'From the radio altimeter'], c: 0, why: 'At 0° both holes feel the same pressure.' } },
  { t: 'Light aircraft', s: 'A tab or a horn on the leading edge', set: 'bench:tab,ok,6', view: 'wing', labels: ['Stagnation point', 'Tab', 'Reed horn'],
    b: `<p>The red dot is the <b>stagnation point</b>: here the air splits into above and below. The yellow tab sits just under it.</p>
<ul><li>Raise the angle: the point moves <b>down and back</b>. From 10° on, it lies below the tab. The air now pushes the tab <b>up</b> and the warning sounds.</li><li>The reed horn has only a hole. At a high angle there is suction in front of it, and air drawn through the reed makes the sound. It needs no electricity.</li><li>Both give only a warning, no value.</li></ul>`,
    acts: [['bench:tab,ok,6', 'Tab at 6°'], ['bench:tab,ok,12', 'Tab at 12°'], ['bench:reed,ok,4', 'Horn at 4°'], ['bench:reed,ok,12', 'Horn at 12°']],
    x: 'Lift detector (stall warning vane): it reacts to the movement of the stagnation point. The warning comes at least 5 kt before the stall.',
    q: { q: 'The angle of attack increases. Where does the stagnation point go?', a: ['Down and back along the lower side', 'Up to the upper side', 'It stays in place', 'To the trailing edge'], c: 0, why: 'More air takes the way around the nose to the upper side.' } },
  { g: 'Who listens to it' },
  { t: 'Three customers', s: 'One value goes to many systems', set: 'vote:three,ok-ok-ok,4', view: 'board',
    b: `<p>Follow the lines from the vanes to the computer and on to its customers. Now raise the real angle.</p>
<ul><li><b>Stall warning</b>: a voice on an Airbus, a <b>stick shaker</b> on many others.</li><li><b>Alpha protection</b> or a stick pusher: the aircraft lowers its own nose.</li><li><b>Speed and altitude</b>: static pressure at the skin depends on the angle of attack, so the computer corrects it.</li></ul>`,
    acts: [['vote:three,ok-ok-ok,4', '4°'], ['vote:three,ok-ok-ok,10.5', '10.5°'], ['vote:three,ok-ok-ok,13', '13°']],
    x: 'Users of the AOA signal: stall warning, stick shaker and pusher, flight envelope protection, correction of the static pressure error, autothrust (alpha floor), minimum speeds on the speed tape.',
    q: { q: 'Why can a wrong angle of attack also make the airspeed wrong?', a: ['The static pressure correction uses it', 'The pitot tube turns with the vane', 'The vane blocks the pitot tube', 'It cannot'], c: 0, why: 'That is why unreliable speed messages can have a broken vane as their cause.' } },
  { t: 'When all is well', s: 'Full back stick, and no stall', set: 'scn:prot', view: 'side',
    b: `<p>Thrust is at idle and the pilot pulls all the way. Look at the angle: it grows, then it <b>stops</b>.</p>
<ul><li>Above <b>alpha prot</b> (amber strip on the speed tape) the stick no longer commands load factor, it commands the angle directly.</li><li>Full back stick gives <b>alpha max</b> (red strip) and not more. The stall lies above it.</li><li>The aircraft sinks, but it stays controllable.</li></ul>`,
    acts: [['scn:prot', 'Fly it again'], ['hand:prot', 'Try it yourself'], ['q:a', 'Angle chart']],
    x: 'Airbus normal law: alpha prot, alpha floor (TOGA thrust), alpha max. In alternate law this protection is lost, and the stall warning takes over.',
    q: { q: 'Normal law, full back stick at low speed. What angle do you get?', a: ['Alpha max', 'The stall angle', 'Alpha prot', 'Zero'], c: 0, why: 'The protection works, as long as the measured angle is right.' } },
  { g: 'When it jams' },
  { t: 'Four ways to lie', s: 'And why most look normal', set: 'bench:vane,stuck,8', view: 'cut', labels: ['Blade', 'Frozen water', 'Broken off here'],
    b: `<p>Switch through the faults, and change the angle each time. Compare green (real) with the sensor.</p>
<ul><li><b>Stuck</b>: water froze at the bearing. The value is right only by chance.</li><li><b>Bent</b>: moves well, but always a few degrees wrong. A jet bridge or a bird is enough.</li><li><b>Broken off</b>: only the counterweight is left. It drops, and the sensor shows a huge angle.</li><li><b>Set wrong</b>: a repair shop calibrated it badly.</li></ul>`,
    acts: [['fault:stuck', 'Stuck'], ['fault:bent', 'Bent'], ['fault:snap', 'Broken off'], ['fault:cal', 'Set wrong'], ['ang:3', '3°'], ['ang:15', '15°']],
    x: 'A frozen vane gives a constant, plausible value. There is no flag, because the signal itself is electrically healthy.',
    q: { q: 'Which fault is hardest to notice at first?', a: ['Stuck at a normal cruise value', 'Broken off', 'Heater failure with a warning', 'No signal at all'], c: 0, why: 'As long as the real angle stays the same, the frozen value is even correct.' } },
  { t: 'One against two', s: 'The vote works', set: 'vote:three,stuck-ok-ok,4', view: 'board',
    b: `<p>Vane 1 is stuck at 4°. Raise the real angle and watch the computer.</p>
<ul><li>It takes the <b>middle value</b> as reference. A value too far from it is <b>voted out</b>.</li><li>The other two carry on. The pilots see hardly more than a message.</li><li>In flight the same thing happens: the autopilot does not even move.</li></ul>`,
    acts: [['vote:three,stuck-ok-ok,4', '4°'], ['vote:three,stuck-ok-ok,11', '11°'], ['scn:one', 'In flight']],
    x: 'With three independent sources, a single failure can be found and removed. The threshold here (2°) is a teaching value.',
    q: { q: 'Readings: 3.9°, 8.1°, 8.0°. What happens?', a: ['3.9° is rejected', '8.1° is rejected', 'The average of all three is used', 'All three are rejected'], c: 0, why: 'The middle value is 8.0°, and 3.9° is far away from it.' } },
  { t: 'Two liars win', s: 'The healthy vane is thrown out', set: 'vote:three,stuck-stuck-ok,11', view: 'board',
    b: `<p>Vanes 1 and 2 are frozen at the <b>same</b> angle. The real angle is 11°, only vane 3 knows it.</p>
<ul><li>The middle value is wrong, so vane 3 is far away from it: <b>voted out</b>.</li><li>The computer is sure and wrong. The stall warning may stay silent and the protection stays asleep.</li><li>Voting helps against <b>independent</b> failures. The same water at the same wash hits several vanes at once.</li></ul>`,
    acts: [['vote:three,stuck-stuck-ok,4', '4°'], ['vote:three,stuck-stuck-ok,8', '8°'], ['vote:three,stuck-stuck-ok,11', '11°']],
    x: 'Common mode failure: one cause hits several redundant channels. Redundancy alone does not protect against it.',
    q: { q: 'Two of three vanes freeze at the same angle. Which one is rejected?', a: ['The healthy one', 'The first one that froze', 'Both frozen ones', 'None'], c: 0, why: 'For the computer, two equal values are the majority.' } },
  { t: 'Stuck in the climb', s: 'The nose drops, against the stick', set: 'scn:fast,adr', view: 'side',
    b: `<p>Two vanes froze at 4.3° in the climb. For a while all is well. Then the aircraft pushes its nose down by itself.</p>
<ul><li>The limit for the protection <b>falls as Mach rises</b>. When it reaches the frozen 4.3°, the computer believes in a stall. The orange wedge shows what it believes.</li><li>The nose-down order comes <b>against</b> the pilot's stick. The higher the Mach number, the stronger it gets.</li><li>In November 2014 an <b>A321</b> near Pamplona lost about 4,000 ft like this, until the crew understood it.</li></ul>`,
    acts: [['scn:fast,adr', 'Two ADRs off'], ['scn:fast,pull', 'Only pull'], ['cmp:fast', 'Compare'], ['q:a', 'Angle chart']],
    x: 'Signs of blocked vanes: the alpha prot strip jumps by more than 30 kt or disappears behind the alpha max strip. Autopilot may drop out, nose goes down.',
    q: { q: 'Why does the nose drop only later in the climb?', a: ['The protection limit falls as Mach increases', 'The fuel moves aft', 'The vane slowly turns', 'The autopilot saves fuel'], c: 0, why: 'The frozen value stays the same, the limit comes down to it.' } },
  { t: 'Stuck when slowing down', s: 'The protection never comes', set: 'scn:slow,wait', view: 'side',
    b: `<p>Same fault, opposite trap. Two vanes froze at 4°, and the aircraft gets slower and slower. This crew waits for the protection.</p>
<ul><li>The real angle grows to the stall, the computer still sees 4°. The strips on the speed tape are <b>too low</b>.</li><li>Vane 3 still worked: the <b>stall warning</b> is right.</li><li>On 27 November 2008 an <b>A320</b> crashed near Perpignan during such a check at about 3,000 ft. The aircraft had been rinsed without covers, the water froze in two sensors. Seven people died.</li></ul>`,
    acts: [['scn:slow,wait', 'Waiting'], ['scn:slow,card', 'Stop at the card speed'], ['cmp:slow', 'Compare'], ['view:path', 'Flight path']],
    x: 'Never test a protection at low altitude, and never rely on it. Know the speed at which it must act, and stop there.',
    q: { q: 'Two vanes are frozen at 4° and the aircraft slows down. What do the red and amber strips show?', a: ['Limit speeds that are too low', 'Limit speeds that are too high', 'The correct limits', 'Nothing at all'], c: 0, why: 'The computer sees a small angle and thinks the stall is far away.' } },
  { t: 'One sensor decides', s: 'The trim that came back', set: 'scn:mcas,fight', view: 'side',
    b: `<p>Only <b>one</b> vane is wrong here, 21° too high. But nobody votes. A trim system believes it and turns the stabiliser nose down, again and again.</p>
<ul><li>This was the first version of <b>MCAS</b> on the Boeing 737 MAX. It used one vane at a time and could trim 2.5° per activation, with a pause of 5 seconds.</li><li>Lion Air 610 (October 2018) and Ethiopian 302 (March 2019): 346 people died.</li><li>The new software compares both vanes. Above 5.5° difference it stays off, and it acts only once.</li></ul>`,
    acts: [['scn:mcas,fight', 'Only pull'], ['scn:mcas,cutout', 'Cut it out'], ['scn:mcas,compare', 'New software'], ['vote:one,cal-ok-ok,4', 'The logic']],
    x: 'A system that can move a flight control must not depend on a single sensor. Compare, limit the authority, and give the crew a clear way to switch it off.',
    q: { q: 'What was the main weakness of the first MCAS design?', a: ['It acted on the signal of a single vane', 'It had no electrical power', 'It could only trim nose up', 'It used three vanes'], c: 0, why: 'One wrong value was enough, and it could act again and again.' } },
  { t: 'Two sensors', s: 'They can disagree, but not vote', set: 'vote:two,cal-ok-ok,4', view: 'board',
    b: `<p>Vane 1 is 21° too high, vane 2 is right. The computer sees a difference, but not who is lying.</p>
<ul><li>So the only safe answer is to <b>stop</b> the function and tell the crew: <b>AOA DISAGREE</b>.</li><li>One sensor: nobody notices. Two: you notice. Three: you can carry on.</li></ul>`,
    acts: [['vote:one,cal-ok-ok,4', 'One'], ['vote:two,cal-ok-ok,4', 'Two'], ['vote:three,cal-ok-ok,4', 'Three']],
    x: 'Two sources: fail-passive (detect and switch off). Three sources: fail-operational (detect, remove, continue).',
    q: { q: 'How many independent sources do you need to find the wrong one by voting?', a: ['Three', 'One', 'Two', 'None'], c: 0, why: 'With two you only know that something is wrong.' } },
  { g: 'What pilots do' },
  { t: 'A321: two ADRs off', s: 'Take the voters away', set: 'scn:fast,adr', view: 'side',
    b: `<p>The crew holds level flight with the stick and switches <b>two air data references</b> (ADR) off.</p>
<ul><li>Without three sources the computers leave normal law: <b>alternate law</b>. The false protection is gone, and the stick works again.</li><li>Keep <b>one ADR on</b>. The speed must not increase, because a higher Mach number makes the order stronger.</li><li>Then fly by hand and by the stall warning, not by the strips.</li></ul>`,
    acts: [['scn:fast,adr', 'Watch it'], ['hand:fast', 'Do it yourself'], ['cmp:fast', 'With and without']],
    x: 'The Airbus procedure since 2012 (EASA emergency AD 2012-0264): keep one ADR on, turn two off, result: alternate law.',
    q: { q: 'Why does switching off two ADRs help?', a: ['The law changes and the false protection disappears', 'The vanes thaw', 'The autopilot takes over', 'The engines give more thrust'], c: 0, why: 'Alternate law has no alpha protection that could push the nose down.' } },
  { t: '737: trim, then cut out', s: 'First back, then off', set: 'scn:mcas,cutout', view: 'side',
    b: `<p>The stick shaker runs on the left side only. Then the trim runs nose down.</p>
<ul><li>First use the <b>trim switches</b>: nose up until the column is light. They interrupt the system.</li><li>Then both <b>stab trim switches to cut-out</b>. After that nothing electric moves the stabiliser.</li><li>Cut out too early, and the aircraft stays out of trim. At high speed the hand wheel is then hard to turn.</li></ul>`,
    acts: [['scn:mcas,cutout', 'Watch it'], ['hand:mcas', 'Do it yourself'], ['cmp:mcas', 'With and without']],
    x: 'Runaway stabiliser: hold the pitch, autopilot off, trim against it, stab trim cut-out, then trim by hand. Control the speed with thrust.',
    q: { q: 'Why trim nose up before the cut-out?', a: ['So that the aircraft is in trim when the motor is off', 'To test the motor', 'To warm the motor', 'To reset the vane'], c: 0, why: 'After the cut-out only the slow hand wheel is left.' } },
  { t: 'Which one is lying?', s: 'Check with pitch and path', set: 'find:1', view: 'board',
    b: `<p>You need no fourth sensor. In still air with wings level: <b>angle of attack = pitch minus flight path</b>.</p>
<ul><li>The board gives you pitch and flight path. Subtract them and compare the result with the three vanes.</li><li>Pitch comes from the gyros, not from the vanes. So it is an <b>independent</b> check.</li><li>Does everything fit? Pitch, thrust, speed and angle belong together.</li></ul>`,
    acts: [['find:1', 'Show the answer'], ['find:2', 'Another one'], ['tab:practice', 'Practise it']],
    x: 'Level flight: the pitch attitude equals the angle of attack. A vane that shows 21° more than the pitch in level flight cannot be right.',
    q: { q: 'Level flight with 4° pitch. Vane 1 says 25°, vane 2 says 4°. Which one is right?', a: ['Vane 2', 'Vane 1', 'Both', 'Neither'], c: 0, why: 'In level flight pitch and angle of attack are equal. With 25° the aircraft would be stalled.' } },
  { t: 'On the walk-round', s: 'Ten seconds that count', set: 'bench:vane,bent,8', view: 'front', labels: ['Bent blade', 'Blade', 'Broken off here'],
    b: `<p>Look at this blade: it is bent by 5°. On the ramp you can see it, in the cockpit you cannot.</p>
<ul><li><b>Covers</b> removed? A forgotten cover holds the vane.</li><li>Blade straight, no dents, nothing painted or taped?</li><li>Was the aircraft <b>washed</b> or de-iced? Ask if the sensors were covered. Never spray fluid directly at them.</li><li>Careful with your fingers: the vane can be <b>hot</b>.</li></ul>`,
    acts: [['fault:bent', 'Bent'], ['fault:ok', 'Healthy'], ['fault:snap', 'Broken off'], ['view:cut', 'Inside']],
    x: 'Pre-flight check: all probe covers removed, vanes free and undamaged. Do not direct de-icing fluid at pitot probes, static ports or AOA vanes.',
    q: { q: 'The aircraft was washed last night. What could happen to the vanes?', a: ['Water gets in and freezes in the climb', 'They show more speed', 'They get lighter', 'Nothing, they are sealed for ever'], c: 0, why: 'This is what happened to the A320 of Perpignan.' } },
];
const lessonItems = LESSONS.filter(l => !l.g); let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'aoa-sensors', open: setupLesson, act, isActive: lesActive }); }
function setupLesson(k) { const l = lessonItems[k]; S.slow = 1; S.q = 'a'; S.play = true; VO.quiz = null; BE.heat = true; BE.ice = 0; BE.sway = !!l.sway; run(l.set); viewsFor(l.view); }
// Codes: «nose:alpha,beta», «bench:art,fehler,winkel», «fault:…», «ang:…», «heat:0|1», «sway:0|1», «vote:bauart,f1-f2-f3,winkel», «find:1» (zeigen) «find:2» (neu),
// «scn:lage,technik», «cmp:lage», «hand:lage», «view:…», «q:…», «tab:…»
function run(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), [a, b, d] = v.split(',');
  if (k === 'nose') { NO.ta = +a; NO.tb = +b; setMode('nose'); S.play = true; } else if (k === 'bench') { if (BE.type !== a || BE.fault !== b) { BE.dw = 0; BE.w = b === 'snap' ? 20 : +d; } BE.type = a; BE.fault = b; BE.a = +d; setMode('bench'); S.play = true; }
  else if (k === 'fault') { if (a === 'stuck') BE.w = BE.a; BE.fault = a; BE.type = 'vane'; setMode('bench'); } else if (k === 'ang') { BE.a = +a; setMode('bench'); }
  else if (k === 'heat') { BE.heat = a === '1'; setMode('bench'); } else if (k === 'sway') { BE.sway = a === '1'; if (BE.sway) BE.fault = 'ok'; setMode('bench'); }
  else if (k === 'vote') { VO.quiz = null; VO.des = a; VO.f = b.split('-'); VO.a = +d; setMode('vote'); } else if (k === 'find') { if (a === '2' || !PR.p || !VO.quiz) PR.p = randomPanel(Math.random), PR.a = -1; else PR.a = PR.a < 0 ? 9 : PR.a; VO.quiz = { p: PR.p, shown: PR.a >= 0 }; setMode('vote'); }
  else if (k === 'scn') demo(a, b); else if (k === 'cmp') compare(a); else if (k === 'hand') hand(a); syncUi();
}
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), was = S.mode; if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'view') { go(v); return; } if (k === 'q') { S.q = v; if (S.mode !== 'fly' && S.mode !== 'cmp') demo('prot'); Rahmen.show('fly', true); syncUi(); return; }
  run(c); viewsFor(k === 'cmp' ? 'path' : S.mode !== was ? DEFV() : S.mode === 'fly' && S.view === 'path' ? 'side' : '');
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), [a, b, d] = v.split(','), B = S.mode === 'bench';
  if (k === 'view') return S.view === v; if (k === 'nose') return S.mode === 'nose' && NO.ta === +a && NO.tb === +b; if (k === 'bench') return B && BE.type === a && BE.fault === b && BE.a === +d; if (k === 'fault') return B && BE.fault === a; if (k === 'ang') return B && BE.a === +a; if (k === 'heat') return B && BE.heat === (a === '1'); if (k === 'sway') return B && BE.sway === (a === '1');
  if (k === 'vote') return S.mode === 'vote' && !VO.quiz && VO.des === a && VO.a === +d && VO.f.join('-') === b; if (k === 'find') return a === '1' && !!VO.quiz && VO.quiz.shown; if (k === 'scn') return S.mode === 'fly' && S.who === 'demo' && S.scn === a && S.tech === (b || SCN[a].ok); if (k === 'cmp') return S.mode === 'cmp' && S.scn === a; if (k === 'hand') return S.mode === 'fly' && S.who === 'user' && S.scn === a; return false;
}
