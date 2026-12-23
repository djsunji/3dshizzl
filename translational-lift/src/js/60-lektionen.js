// Lektionen: jede setzt Flug, Rotorzustand, Farben und Ansicht. Werte in <span data-v> kommen laufend aus der Rechnung.
const CV = (n, t) => `<canvas class="scr chart" data-ch="${n}" role="img" aria-label="${t}"></canvas>`;
const VAL = k => `<b><span data-v="${k}"></span></b>`;
const SPD = [['kt:0', 'Hover'], ['kt:40', '40 kt'], ['kt:80', '80 kt'], ['kt:120', '120 kt']];
const ROUND = [['ps:0', 'Tail'], ['ps:90', 'Right'], ['ps:180', 'Nose'], ['ps:270', 'Left']];
const LESSONS = [
  { g: 'One side is faster' },
  { t: 'Blade by blade', s: 'What each blade feels in cruise', labels: ['Advancing side', 'Retreating side', 'Flight direction'], set: { kt: 80, arr: true, rate: 60 },
    b: `<p>An R44 cruises at 80 kt, in slow motion. The arrows are the <b>air that meets the blade</b>. On the right the blade moves with the flight and the arrows grow. On the left it moves away from the flight and they shrink.</p><ul><li>Follow one blade for a full turn. Its airflow never stays the same.</li></ul>`,
    acts: [['view:rotor', 'Rotor'], ['view:top', 'Top'], ['view:blade', 'On the blade'], ['ps:-1', 'Keep turning'], ['ps:90', 'Stop on the right'], ['ps:270', 'Stop on the left']],
    x: 'The R44 rotor turns <b>counter-clockwise</b> seen from above. The blade on the <b>right</b> is the <b>advancing</b> blade, the one on the left the <b>retreating</b> blade.',
    q: { q: 'Rotor turning counter-clockwise from above, forward flight. Where is the advancing blade?', a: ['On the right side', 'On the left side', 'Over the nose', 'Over the tail'], c: 0, why: 'On the right the blade moves forward, in the direction of flight.' } },
  { t: 'Plus and minus airspeed', s: 'Speed at the blade tips', labels: ['Advancing side', 'Retreating side'], set: { kt: 80, arr: true, map: 'speed', view: 'top' },
    b: `<p>Rotation gives every tip 215 m/s. The airspeed comes <b>on top</b> on one side and is <b>taken away</b> on the other. Now: ${VAL('vadv')} against ${VAL('vret')}.</p>${CV('rspeed', 'Airflow speed at the blade tip round one turn')}<ul><li>Over nose and tail the airspeed runs along the blade and changes nothing.</li></ul>`,
    acts: SPD,
    x: 'Advancing tip: <b>rotation + airspeed</b>. Retreating tip: <b>rotation − airspeed</b>. In a hover without wind both are the same.',
    q: { q: 'Tip speed from rotation 210 m/s, airspeed 60 m/s. Airflow speed at the retreating tip?', a: ['150 m/s', '210 m/s', '270 m/s', '60 m/s'], c: 0, why: '210 − 60 = 150 m/s. The advancing tip meets 270 m/s.' } },
  { t: 'Reverse flow', s: 'Air from behind the blade', labels: ['Reverse flow', 'Retreating side'], set: { kt: 120, arr: true, map: 'speed', view: 'top', ps: 270 },
    b: `<p>Close to the hub the blade itself is slow. On the retreating side the helicopter flies <b>faster than this part of the blade</b>, so the air comes from the trailing edge. The red circle is now ${VAL('rev')} wide.</p><ul><li>More speed, bigger circle.</li></ul>`,
    acts: [['kt:40', '40 kt'], ['kt:80', '80 kt'], ['kt:120', '120 kt'], ['ps:-1', 'Keep turning']],
    x: 'The <b>reverse flow region</b> lies at the root of the retreating blade. It grows with airspeed and with a lower rotor RPM. It gives no useful lift.',
    q: { q: 'Where is the reverse flow region?', a: ['Near the root of the retreating blade', 'At the tip of the retreating blade', 'Near the root of the advancing blade', 'Over the whole rear of the disc'], c: 0, why: 'There the speed from rotation is smaller than the airspeed.' } },
  { t: 'Speed squared', s: 'If the blades were rigid', labels: ['Advancing side', 'Retreating side'], set: { kt: 80, flap: 'none', berg: true },
    b: `<p>Imagine blades that cannot move, with the same pitch all round. The surface shows their <b>lift</b>: the higher, the more. A huge hill grows on the advancing side: ${VAL('ladv')} against ${VAL('lret')}.</p>${CV('rlift', 'Lift of one blade round one turn')}<ul><li>Lift grows with the <b>square</b> of the speed. A small difference in speed becomes a big one in lift.</li></ul>`,
    acts: SPD,
    x: '<b>Dissymmetry of lift</b>: unequal lift between the advancing and the retreating half of the disc, caused by forward flight or by wind in the hover.',
    q: { q: 'What causes dissymmetry of lift?', a: ['Different airflow speeds at the advancing and retreating blade', 'Different blade weights', 'Torque of the engine', 'Thrust of the tail rotor'], c: 0, why: 'At the same pitch the faster blade gives more lift.' } },
  { t: 'It would roll over', s: 'Why early rotorcraft crashed', labels: ['Advancing side', 'Retreating side'], set: { kt: 60, flap: 'none', strobe: true, view: 'behind' },
    b: `<p>Look from behind: strong lift on the right, weak lift on the left. A rigid rotor would push the helicopter over to the <b>retreating side</b> with ${VAL('roll')}.</p><ul><li>That is a ${VAL('rollkg')} mass hanging one metre to the left of the mast.</li></ul>`,
    acts: [['kt:0', 'Hover'], ['kt:30', '30 kt'], ['kt:60', '60 kt'], ['kt:100', '100 kt'], ['flap:free', 'Let the blades flap'], ['flap:none', 'Rigid blades']],
    x: 'Juan de la Cierva had this trouble with his first autogiros. His <b>C.4 of January 1923</b> flew because its blades had <b>flapping hinges</b>.',
    q: { q: 'Without any compensation, to which side would dissymmetry of lift roll the helicopter?', a: ['To the retreating side', 'To the advancing side', 'It would pitch nose down', 'It would yaw only'], c: 0, why: 'The advancing half lifts more, so the disc is pushed over towards the weaker side.' } },
  { g: 'The blades help themselves' },
  { t: 'Flapping evens it out', s: 'Up on one side, down on the other', labels: ['Advancing side', 'Retreating side', 'Hub plane'], set: { kt: 80, flap: 'free', strobe: true, ring: true },
    b: `<p>Now the blades may <b>flap</b>. The extra lift does not roll the helicopter, it <b>lifts the blade</b>. Right and left are close now, ${VAL('ladv')} and ${VAL('lret')}, and nothing rolls any more.</p>${CV('rlift', 'Lift of one blade with and without flapping')}`,
    acts: [['flap:none', 'Rigid blades'], ['flap:free', 'Flapping blades'], ['berg:1', 'Lift as a hill'], ['berg:0', 'Single blades'], ['view:behind', 'Behind'], ['view:rotor', 'Rotor']],
    x: 'Two things equalise the lift: <b>blade flapping</b> happens by itself, <b>cyclic feathering</b> comes from the pilot.',
    q: { q: 'Which movement of the blade compensates dissymmetry of lift automatically?', a: ['Flapping', 'Lead-lag', 'Coning', 'Drooping'], c: 0, why: 'The blade with more lift flaps up and loses angle of attack. The other one does the opposite.' } },
  { t: 'Why flapping changes the lift', s: 'Air from above, air from below', labels: ['This blade'], set: { kt: 80, flap: 'free', view: 'blade', ps: 90, mark: false, arr: true },
    b: `<p>A blade that moves <b>up</b> meets extra air <b>from above</b>. The airflow tilts and the angle of attack gets <b>smaller</b>. A blade that moves <b>down</b> gets a <b>larger</b> angle.</p>${CV('sect', 'Blade section with airflow and angle of attack')}<ul><li>Pitch is the same everywhere. Only the airflow changes. Its angle is drawn 4 times larger.</li></ul>`,
    acts: [['ps:90', 'Right: going up'], ['ps:270', 'Left: going down'], ['flap:free', 'Flapping'], ['flap:none', 'Rigid'], ['ps:-1', 'Keep turning']],
    x: 'Flapping up <b>decreases</b> the angle of attack. Flapping down <b>increases</b> it. The pitch angle does not have to change.',
    q: { q: 'A blade flaps up. What happens to its angle of attack?', a: ['It decreases', 'It increases', 'It stays the same', 'It becomes equal to the pitch angle'], c: 0, why: 'The upward motion adds airflow from above, so the inflow angle grows and the angle of attack shrinks.' } },
  { t: 'Highest point near the nose', s: 'A quarter turn later', labels: ['Highest point', 'Lowest point', 'Hub plane'], set: { kt: 80, flap: 'free', ring: true, top2: true, ex: 3 },
    b: `<p>On the advancing side the blade climbs <b>fastest</b>, but it is not yet at the top. It keeps climbing and reaches the highest point about <b>90° later</b>, towards the nose.</p>${CV('rflap', 'Flap angle and flapping speed round one turn')}<ul><li>Purple: how fast it moves. Orange: how high it is.</li><li>Highest point now: over ${VAL('hoch')}.</li></ul>`,
    acts: ROUND.concat([['ps:-1', 'Keep turning'], ['view:side', 'Side']]),
    x: 'Greatest <b>upflapping velocity</b> over the advancing side, greatest <b>upward displacement</b> about 90° later. In simple theory that is the nose. The uneven downwash moves it a little towards the retreating side.',
    q: { q: 'Counter-clockwise rotor in forward flight. Where is the upflapping velocity greatest?', a: ['On the right side', 'Over the nose', 'On the left side', 'Over the tail'], c: 0, why: 'There the extra lift is largest. The highest position follows about 90° later, over the nose.' } },
  { t: 'Blowback', s: 'The disc tilts to the rear', labels: ['Hub plane', 'Highest point'], set: { kt: 80, flap: 'free', ring: true, view: 'side', ex: 3 },
    b: `<p>High at the nose, low at the tail: the whole disc tilts <b>back</b>. With the cyclic held still it is ${VAL('tilt')} now. The thrust pulls backwards, the <b>nose rises</b> and the helicopter slows down.</p>${CV('blow', 'Disc tilt with a fixed cyclic against airspeed')}`,
    acts: SPD,
    x: 'Blowback, also <b>flapback</b>: while accelerating the pilot has to push the cyclic <b>further and further forward</b>. While slowing down, the disc tilts forward and needs aft cyclic.',
    q: { q: 'The helicopter accelerates and the cyclic is held still. What does the nose do?', a: ['It pitches up', 'It pitches down', 'It stays where it is', 'It yaws to the right'], c: 0, why: 'The disc blows back and its thrust turns the nose up.' } },
  { t: 'The pilot finishes the job', s: 'Cyclic feathering', labels: ['Advancing side', 'Retreating side'], set: { kt: 80, flap: 'trim', map: 'aoa', view: 'top' },
    b: `<p>With forward cyclic the disc stands straight again. Now the <b>swashplate</b> does what flapping did before: it gives the advancing blade <b>less pitch</b> and the retreating blade <b>more</b>.</p>${CV('raoa', 'Angle of attack round one turn')}<ul><li>The angle of attack is the same as with free flapping. Compare it.</li><li>Pitch right ${VAL('thadv')}, left ${VAL('thret')}.</li></ul>`,
    acts: [['flap:none', 'Rigid, no cyclic'], ['flap:free', 'Flapping, no cyclic'], ['flap:trim', 'Cyclic forward'], ['kt:40', '40 kt'], ['kt:80', '80 kt'], ['kt:120', '120 kt']],
    x: 'Flapping and feathering are <b>equivalent</b>: one degree of flapping changes the lift as much as one degree of cyclic pitch, a quarter turn apart.',
    q: { q: 'How does the retreating blade produce as much lift as the advancing one?', a: ['With a larger angle of attack', 'With a higher rotation speed', 'With a larger blade area', 'With a smaller angle of attack'], c: 0, why: 'Its airflow is slower. Only a larger angle of attack can make up for it.' } },
  { t: 'Where the lift ends up', s: 'Balanced, but not even', labels: ['Advancing side', 'Retreating side'], set: { kt: 100, flap: 'trim', berg: true },
    b: `<p>Left and right are balanced now. But the hill has not become flat: <b>front and rear carry more</b> than the sides. The slow side limits the fast side.</p>${CV('rlift', 'Lift of one blade round one turn')}<ul><li>Switch to rigid blades to see the difference.</li></ul>`,
    acts: [['flap:none', 'Rigid blades'], ['flap:trim', 'Balanced'], ['kt:0', 'Hover'], ['kt:60', '60 kt'], ['kt:100', '100 kt'], ['kt:120', '120 kt']],
    x: 'The advancing blade <b>could</b> lift much more, but then the helicopter would roll. So the <b>retreating blade decides</b> how much a fast rotor can carry.',
    q: { q: 'Which part of the disc limits the lift of a helicopter at high speed?', a: ['The retreating side', 'The advancing side', 'The front', 'The hub'], c: 0, why: 'The other side has to stay in balance with it.' } },
  { t: 'The price of speed', s: 'Closer to the stall', labels: ['Advancing side', 'Retreating side'], set: { kt: 120, flap: 'trim', map: 'aoa', view: 'top' },
    b: `<p>Every knot takes airflow away from the retreating blade. It needs <b>more and more angle</b>: ${VAL('aret')} at the outer blade now, against ${VAL('aadv')} on the advancing side.</p>${CV('ret', 'Angle of attack of both sides against airspeed')}<ul><li>Watch the red colour spread on the left.</li></ul>`,
    acts: SPD,
    x: 'Compensation ends when the retreating blade <b>stalls</b>. This is one reason for <b>V<sub>NE</sub></b>. High mass, high altitude, turbulence, turns and low RPM bring the stall earlier.',
    q: { q: 'Why does a helicopter have a maximum speed set by the rotor?', a: ['The retreating blade reaches its stalling angle', 'The advancing blade has no more lift', 'The tail rotor stops', 'The coning angle becomes zero'], c: 0, why: 'The retreating blade runs out of angle of attack. The other limit is high Mach number at the advancing tip.' } },
  { t: 'A rotor that turns the other way', s: 'H125: sides swapped', labels: ['Advancing side', 'Retreating side'], set: { head: 'h125', kt: 80, flap: 'trim', arr: true, map: 'speed' },
    b: `<p>The Airbus H125 turns <b>clockwise</b> seen from above. Its advancing blade is on the <b>left</b>. Everything you learned is a mirror image.</p><ul><li>Always ask first: which way does the rotor turn?</li></ul>`,
    acts: [['head:r44', 'R44, counter-clockwise'], ['head:h125', 'H125, clockwise'], ['map:speed', 'Speed'], ['map:aoa', 'Angle of attack'], ['view:top', 'Top'], ['view:rotor', 'Rotor']],
    x: 'Clockwise: advancing side <b>left</b>, retreating side <b>right</b>. A rigid rotor would roll it to the <b>right</b>. Blowback to the rear stays the same.',
    q: { q: 'Rotor turning clockwise from above, forward flight. Which side is the retreating side?', a: ['The right side', 'The left side', 'The front', 'The rear'], c: 0, why: 'On the right the blade of a clockwise rotor moves backwards.' } },
  { g: 'Translational lift' },
  { t: 'Hover: working in used air', s: 'The rotor sinks its own air', labels: ['Own downwash', 'Tip vortices'], set: { kt: 0, air: true, view: 'side' },
    b: `<p>In a hover the rotor stays over the same spot. All the lift has to come from a <b>small amount of air</b> that is pushed down <b>fast</b>: ${VAL('vi')}. That costs a lot of power.</p><ul><li>White rings: tip vortices. They stay close to the blades.</li></ul>`,
    acts: [['kt:0', 'Hover'], ['kt:10', '10 kt'], ['kt:20', '20 kt'], ['kt:40', '40 kt'], ['slice:1', 'Slice'], ['slice:0', 'All round']],
    x: 'The downward speed of the air at the disc is the <b>induced velocity</b>. It tilts the lift back and causes <b>induced drag</b>. It is highest in the hover.',
    q: { q: 'In which condition is the induced velocity of the rotor highest?', a: ['In a hover out of ground effect', 'At the speed for minimum power', 'In fast cruise', 'At effective translational lift'], c: 0, why: 'Without forward speed only little air passes the disc, so it has to be accelerated strongly.' } },
  { t: 'Flying into clean air', s: 'More air, less push', labels: ['Own downwash', 'Tip vortices'], set: { kt: 20, air: true, view: 'side' },
    b: `<p>With every knot <b>fresh air</b> streams in from the front. More air each second means each kilogram needs less push. Air through the disc: ${VAL('flow')}. Induced velocity: ${VAL('vi')}.</p>${CV('vi', 'Induced velocity against airspeed')}<ul><li>The vortices stay behind instead of under the rotor.</li></ul>`,
    acts: [['kt:0', 'Hover'], ['kt:10', '10 kt'], ['kt:20', '20 kt'], ['kt:40', '40 kt'], ['kt:60', '60 kt'], ['kt:100', '100 kt']],
    x: '<b>Translational lift</b>: better rotor efficiency through horizontal airflow, from flying or from wind. It starts with the first knot and grows with speed.',
    q: { q: 'Why does the rotor become more efficient in forward flight?', a: ['A larger mass of air passes the disc, so the induced velocity falls', 'The blades turn faster', 'The blades become longer', 'The air density increases'], c: 0, why: 'Same lift, more kilograms per second, less downward speed: less induced drag.' } },
  { t: 'Effective translational lift', s: 'Between 16 and 24 kt', labels: ['16 kt', '24 kt'], set: { kind: 'take', pil: 'coll', trace: true, view: 'side' },
    b: `<p>The collective <b>does not move</b> in this take-off. First the helicopter sinks a little. Then, between 16 and 24 kt, it <b>starts to climb by itself</b>.</p>${CV('flug', 'Airspeed, power and height during take-off')}<ul><li>Green band: effective translational lift, ETL. Airspeed ${VAL('ias')}.</li></ul>`,
    acts: [['re:0', 'Start again'], ['re:e', 'Just before ETL'], ['view:side', 'Side'], ['view:rotor', 'Rotor'], ['air:1', 'Airflow'], ['air:0', 'No airflow']],
    x: '<b>ETL</b> at about <b>16 to 24 kt</b>: the rotor completely outruns its old vortices and works in undisturbed air. The exact speed depends on rotor and mass.',
    q: { q: 'At which airspeed does effective translational lift typically occur?', a: ['16 to 24 kt', '1 to 5 kt', '40 to 60 kt', '80 to 100 kt'], c: 0, why: 'In this range the rotor leaves the recirculating air behind.' } },
  { t: 'Same collective, more thrust', s: 'What speed is worth', labels: ['Own downwash'], set: { kt: 20, air: true, view: 'side', flap: 'free' },
    b: `<p>Less downward air means a <b>larger angle of attack</b> at the same pitch. With the collective of the hover the rotor would give ${VAL('gain')} at this speed.</p>${CV('gain', 'Thrust with the hover collective against airspeed')}<ul><li>So the pilot can lower the collective, or climb.</li></ul>`,
    acts: [['kt:0', 'Hover'], ['kt:10', '10 kt'], ['kt:20', '20 kt'], ['kt:30', '30 kt'], ['kt:40', '40 kt'], ['kt:60', '60 kt']],
    x: 'The chain to remember: more airflow, <b>less induced flow</b>, larger angle of attack, <b>more thrust</b>. The tail rotor gains too, so a take-off also needs pedal corrections.',
    q: { q: 'Collective unchanged, the helicopter accelerates through ETL. What happens?', a: ['Rotor thrust increases and it climbs', 'Rotor thrust decreases and it sinks', 'Nothing changes', 'The rotor stalls'], c: 0, why: 'The angle of attack grows as the induced flow gets smaller.' } },
  { t: 'The power curve', s: 'Why slow flight is expensive', labels: ['Own downwash'], set: { kt: 55, air: true, view: 'side' },
    b: `<p>Translational lift is the steep first part of this curve. The R44 needs ${VAL('pow')} at ${VAL('kt')}. In the hover it is ${VAL('powh')}.</p>${CV('pow', 'Power required against airspeed')}<ul><li>Tap the diagram to choose a speed.</li><li>Further right, the drag of the fuselage takes over.</li></ul>`,
    acts: [['kt:0', 'Hover'], ['kt:20', '20 kt'], ['kt:55', '55 kt'], ['kt:100', '100 kt']],
    x: '<b>Induced power</b> falls with speed, <b>profile power</b> rises slowly, <b>parasite power</b> rises with the cube of speed. At the lowest point: best endurance, best rate of climb, slowest autorotation.',
    q: { q: 'Which part of the power falls when a helicopter accelerates from the hover?', a: ['Induced power', 'Parasite power', 'Profile power', 'Tail rotor gearbox losses'], c: 0, why: 'Induced power falls quickly because the induced velocity falls. The other parts rise.' } },
  { g: 'What the pilot feels' },
  { t: 'Front and rear are different', s: 'Transverse flow effect', labels: ['More air drawn down', 'Less air drawn down'], set: { kt: 20, map: 'inflow', flap: 'free' },
    b: `<p>At low speed the front of the disc works in <b>fresh air</b>. The rear works in air that already <b>moves down</b>. So the rear has less angle of attack and less lift.</p>${CV('raoa', 'Angle of attack round one turn')}<ul><li>A quarter turn later the difference shows as a tilt: here ${VAL('seit')}.</li></ul>`,
    acts: [['kt:0', 'Hover'], ['kt:10', '10 kt'], ['kt:20', '20 kt'], ['kt:40', '40 kt'], ['uni:0', 'Real downwash'], ['uni:1', 'Even downwash']],
    x: '<b>Transverse flow effect</b>, also inflow roll: stronger downwash at the rear. A counter-clockwise rotor rolls <b>right</b>, towards the advancing side. Most noticeable at about <b>10 to 20 kt</b>, with vibration just below ETL.',
    q: { q: 'Transverse flow effect with a counter-clockwise rotor. What does the pilot correct?', a: ['A roll to the right, with left cyclic', 'A roll to the left, with right cyclic', 'A nose-down pitch, with aft cyclic', 'A yaw to the left, with left pedal'], c: 0, why: 'Less lift at the rear appears 90° later as a low disc on the right.' } },
  { t: 'Hands still', s: 'Both effects at once', labels: [], set: { kind: 'take', pil: 'fixed', view: 'behind' },
    b: `<p>At 9 kt the pilot stops moving the controls. First the helicopter <b>rolls right</b>, then the <b>nose comes up</b>. Bank ${VAL('bank')}, pitch ${VAL('pit')}.</p><ul><li>Roll: transverse flow. Pitch: blowback.</li><li>The acceleration stops before ETL.</li></ul>`,
    acts: [['re:0', 'Start again'], ['re:h', 'Controls freeze'], ['pil:fixed', 'Hands still'], ['pil:ok', 'Pilot corrects'], ['view:behind', 'Behind'], ['view:side', 'Side']],
    x: 'On take-off with a counter-clockwise rotor expect: <b>left cyclic</b> against the roll at 10 to 20 kt, then <b>forward cyclic</b> against the nose-up at ETL.',
    q: { q: 'What does a counter-clockwise helicopter want to do as it accelerates through 10 to 24 kt?', a: ['Roll right and pitch up', 'Roll left and pitch down', 'Roll left and pitch up', 'Only yaw to the right'], c: 0, why: 'Transverse flow lowers the right side, blowback raises the nose.' } },
  { t: 'A clean take-off', s: 'Step by step through ETL', labels: ['16 kt', '24 kt'], set: { kind: 'take', pil: 'ok', trace: true, view: 'side' },
    b: `<p>Same helicopter, now the pilot stays ahead. Forward to start, a little <b>left cyclic</b>, a little collective to stay level. At ETL <b>more forward cyclic</b>, and away it goes.</p>${CV('flug', 'Airspeed, power and height during take-off')}<ul><li>In the green band the helicopter accelerates with less power. The climb then uses what is left over.</li></ul>`,
    acts: [['re:0', 'Start again'], ['re:e', 'Just before ETL'], ['view:side', 'Side'], ['view:behind', 'Behind'], ['view:rotor', 'Rotor'], ['trace:1', 'Path in colours']],
    x: 'The first metres need <b>extra collective</b>: the disc tilts, so less thrust points up, and the <b>ground cushion</b> is left behind. ETL then gives the power back.',
    q: { q: 'Why may a helicopter sink just after it starts moving forward from a low hover?', a: ['Thrust is tilted and the ground cushion is lost before ETL', 'The retreating blade stalls', 'The rotor speed doubles', 'The parasite drag is highest'], c: 0, why: 'Until about 16 kt the gain from fresh air is still smaller than these two losses.' } },
  { t: 'Headwind and tailwind', s: 'Airspeed counts, not ground speed', labels: ['Headwind', 'Tailwind', '16 kt', '24 kt'], set: { kind: 'take', pil: 'ok', hw: 15, trace: true, view: 'side' },
    b: `<p>A hover in 15 kt headwind is already a flight at 15 kt. 24 kt come after only ${VAL('etlm')}.</p>${CV('flug', 'Airspeed, power and height during take-off')}<ul><li>With 10 kt tailwind the airspeed first drops to <b>zero</b>. The way to ETL gets long.</li></ul>`,
    acts: [['hw:15', '15 kt headwind'], ['hw:0', 'Calm'], ['hw:-10', '10 kt tailwind'], ['re:0', 'Start again']],
    x: 'In a steady wind of <b>16 to 24 kt</b> a hovering helicopter has ETL without moving. Take off and land <b>into the wind</b>.',
    q: { q: 'A helicopter hovers over a spot in a steady 20 kt headwind. What is true?', a: ['It already benefits from translational lift', 'It has no translational lift, the ground speed is zero', 'It needs more power than in calm air', 'Dissymmetry of lift cannot occur'], c: 0, why: 'The rotor only feels the airflow. For the same reason it also has dissymmetry of lift.' } },
  { t: 'Losing it on the approach', s: 'The bill comes at the end', labels: ['24 kt', '16 kt'], set: { kind: 'land', pil: 'ok', trace: true, view: 'side', from: 12 },
    b: `<p>Slowing down, everything runs backwards. Below 24 kt the rotor falls back into its own air and the power goes <b>up steeply</b>. Now ${VAL('p')} at ${VAL('ias')}.</p>${CV('flug', 'Airspeed, power and height during the approach')}`,
    acts: [['re:0', 'Start again'], ['re:e', 'Just before 24 kt'], ['view:side', 'Side'], ['view:behind', 'Behind']],
    x: 'On the approach the vibration comes just <b>after</b> passing through ETL. Plan the power: if the hover power is not available, the landing cannot be stopped.',
    q: { q: 'What must the pilot do when translational lift is lost on the approach?', a: ['Increase collective pitch', 'Lower the collective', 'Reduce the rotor speed', 'Push the cyclic fully forward'], c: 0, why: 'More induced flow means less thrust at the same pitch. Collective and power have to come up.' } },
  { t: 'Too late with the collective', s: 'Sinking through', labels: ['24 kt', '16 kt'], set: { kind: 'land', pil: 'late', trace: true, view: 'side', from: 13 },
    b: `<p>Here the collective stays where it is below 25 kt. The sink rate grows by itself: ${VAL('vs')}. When the pilot finally pulls, the ground is already there.</p>${CV('flug', 'Airspeed, power and height during the approach')}<ul><li>High mass, heat and altitude leave even less power in reserve.</li></ul>`,
    acts: [['pil:late', 'Too late'], ['pil:ok', 'In time'], ['re:0', 'Start again']],
    x: 'Low speed, high sink rate and power applied: keep in mind that this is also the way into the <b>vortex ring state</b>.',
    q: { q: 'A helicopter decelerates through 20 kt with constant collective. What happens to the rate of descent?', a: ['It increases', 'It decreases', 'It stays constant', 'It becomes a climb'], c: 0, why: 'Translational lift disappears, so the thrust falls below the weight.' } },
  { t: 'From zero to cruise', s: 'Summary', labels: ['Advancing side', 'Retreating side'], set: { kt: 0, flap: 'free', strobe: true, ring: true, sweep: true },
    b: `<p>One slow run from the hover to 120 kt with the cyclic held still. Speed now: ${VAL('kt')}.</p><ul><li><b>10 to 20 kt</b>: rear of the disc weak, tilt to the right, vibration.</li><li><b>16 to 24 kt</b>: ETL, less power, nose wants up.</li><li><b>Above</b>: dissymmetry grows with every knot, blowback too.</li><li><b>Near V<sub>NE</sub></b>: the retreating blade has no angle left.</li></ul>`,
    acts: [['sweep:1', 'Run again'], ['kt:15', '15 kt'], ['kt:55', '55 kt'], ['kt:120', '120 kt'], ['berg:1', 'Lift as a hill'], ['berg:0', 'Single blades']],
    x: 'Two different things: <b>dissymmetry of lift</b> compares left and right, <b>transverse flow</b> compares front and rear. Both show up in the disc about 90° later.',
    q: { q: 'Which pair is correct?', a: ['Dissymmetry of lift: left and right. Transverse flow: front and rear', 'Dissymmetry of lift: front and rear. Transverse flow: left and right', 'Both compare front and rear', 'Both compare upper and lower blade surface'], c: 0, why: 'Dissymmetry leads to blowback, transverse flow leads to a roll.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
// Antworten der Lektionsfragen stehen oben richtig zuerst und werden hier fest gemischt
lessonItems.forEach((l, i) => { const q = l.q, k = [2, 0, 3, 1][i % 4], a = q.a.slice(), r = a.shift(); a.splice(k, 0, r); q.a = a; q.c = k; });
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'translational-lift', open: setupLesson, act, isActive: lesActive, after: () => { lesAfter(); drawCharts(true); } }); }
const neig = (w, a, b) => Math.abs(w) < 0.1 * DEG ? 'level' : f1(Math.abs(w) / DEG) + '° ' + (w > 0 ? a : b);
function lesVal(k) {
  const c = CN; if (!c) return ''; const kn = p => f1(blattL(c, p) / 1000) + ' kN', aus = p => { let a = 0; for (const r of [0.7, 0.8, 0.9]) a = Math.max(a, schnitt(c, r, p).a); return f1(a / DEG) + '°'; };
  switch (k) {
    case 'kt': return S.kt + ' kt'; case 'vadv': return tipV(1) + ' m/s'; case 'vret': return tipV(-1) + ' m/s'; case 'rev': return f1(revR(c)) + ' m'; case 'ladv': return kn(PI / 2); case 'lret': return kn(-PI / 2);
    case 'roll': return f1(Math.abs(c.roll || 0) / 1000) + ' kNm'; case 'rollkg': return fmt(rund(Math.abs(c.roll || 0) / G, 10)) + ' kg'; case 'tilt': return neig(c.A, 'to the rear', 'forward'); case 'seit': return neig(-c.B, 'to the right', 'to the left'); case 'hoch': return Math.hypot(c.bc, c.bs) < 0.003 ? 'no side' : ort(Math.atan2(c.bs, c.bc));
    case 'thadv': return f1((c.th0 + c.ts) / DEG) + '°'; case 'thret': return f1((c.th0 - c.ts) / DEG) + '°'; case 'aadv': return aus(PI / 2); case 'aret': return aus(-PI / 2); case 'vi': return f1(c.vi) + ' m/s'; case 'flow': return fmt(rund(RHO0 * area(c.H) * Math.hypot(c.V, c.vi), 10)) + ' kg/s';
    case 'gain': { const c0 = rotorOf('r44', 0, 'free'), n = rotorOf('r44', S.kt, 'free', { coll: c0.th0 }); return Math.round(n.T / n.W * 100) + '% of the weight'; } case 'pow': return Math.round(power(HX(), HX().m, S.kt).tot / HPW) + ' hp'; case 'powh': return Math.round(power(HX(), HX().m, 0).tot / HPW) + ' hp';
  }
  if (!H0) return ''; const h = H0; switch (k) { case 'ias': return Math.round(h.ias) + ' kt'; case 'bank': return neig(rund(h.rol, DEG), 'right', 'left'); case 'pit': return neig(rund(h.pit, DEG), 'nose up', 'nose down'); case 'p': return Math.round(h.P / HPW) + ' hp'; case 'vs': return h.w < -0.2 ? fmt(rund(-h.w * FPM, 10)) + ' ft/min' : 'none'; case 'etlm': return FL.M.e1 === undefined ? '' : Math.round(Math.abs(stateAt(FL, FL.M.e1).x)) + ' m'; } return '';
}
function lesAfter() { $$('#lessons [data-v]').forEach(e => { if (e.offsetParent === null) return; const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
function setupLesson(k) { if (k < 0) { S.les = false; return; } quizOff(); setzen(lessonItems[k].set); S.les = true; go(S.view, !lastAnchor); syncUi(); }
// Knöpfe: view, kt, flap, map, berg, air, slice, uni, head, ps (Blatt anhalten, -1 dreht weiter), pil, hw, trace, re (0 von vorn, e kurz vor dem Band, h Steuer stehen), sweep
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v;
  switch (k) {
    case 'view': go(v); break; case 'kt': S.kt = n; S.sweep = false; break; case 'flap': S.flap = v; break; case 'map': S.map = v; break; case 'berg': S.berg = v === '1'; S.strobe = v !== '1'; break; case 'air': case 'slice': S[k] = v === '1'; luftRes(); break; case 'uni': case 'trace': S[k] = v === '1'; break;
    case 'head': S.head = v; go(S.view, true); break; case 'ps': if (n < 0) { S.ps = null; S.play = true; } else halte(n * DEG); break;
    case 'pil': S.pil = v; neuFlug(); break; case 'hw': S.hw = n; S.from = 0; neuFlug(); break; case 're': startAt(v === 'e' ? Math.max(0, Math.min(FL.M.e0 === undefined ? 0 : FL.M.e0, FL.M.e1 === undefined ? 99 : FL.M.e1) - 2) : v === 'h' ? Math.max(0, (FL.M.hold || 1) - 1) : S.kind === 'land' ? S.from || 0 : 0); S.play = true; break;
    case 'sweep': S.sweep = true; S.kt = 0; S.play = true; S.ps = null; break;
  }
  syncUi();
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v;
  switch (k) { case 'view': case 'flap': case 'map': case 'head': case 'pil': return S[k] === v; case 'kt': return S.kt === n && !S.sweep; case 'hw': return S.hw === n; case 'berg': case 'air': case 'slice': case 'uni': case 'trace': return !!S[k] === (v === '1'); case 'ps': return n < 0 ? S.ps === null : S.ps !== null && Math.abs(S.ps - n * DEG) < 0.01; case 'sweep': return !!S.sweep; } return false;
}
