// Lektionen: jede setzt Typ, Zustand und Ansicht. Knöpfe «sz:NAME» starten eine Variante aus SZ. Werte in <span data-v> kommen laufend aus der Rechnung.
const CV = (n, t) => `<canvas class="scr chart" data-ch="${n}" role="img" aria-label="${t}"></canvas>`;
// ev: [[Zeit, Änderungen, Ansage?]], loop: nach so vielen Sekunden von vorn
const SZ = {
  frei: { feet: 'fixed', loop: 11, ev: [[2, { vs: 850 }, ['red', 'More power, feet still', 'The nose turns right']]] },
  mit: { feet: 'hold', loop: 11, ev: [[2, { vs: 850 }, ['green', 'More power, more left pedal', 'The nose stays']]] },
  runter: { feet: 'fixed', loop: 11, h0: 60, ev: [[2, { vs: -900 }, ['red', 'Less power, feet still', 'The nose turns left']]] },
  runtermit: { feet: 'hold', loop: 11, h0: 60, ev: [[2, { vs: -900 }, ['green', 'Less power, right pedal', 'The nose stays']]] },
  schweben: { feet: 'hold', loop: 0, ev: null }, steigen: { feet: 'hold', vs: 750, h0: 12, loop: 14 }, sinken: { feet: 'hold', vs: -700, h0: 110, loop: 14 }, auto: { feet: 'hold', eng: false, vs: -1700, kt: 60, h0: 260, loop: 16 },
  links: { feet: 'hold', loop: 10, ev: [[1.5, { rate: -0.7 }, ['blue', 'Left pedal', 'More tail thrust, nose left']], [6, { rate: 0 }]] }, rechts: { feet: 'hold', loop: 10, ev: [[1.5, { rate: 0.7 }, ['blue', 'Right pedal', 'Less tail thrust, nose right']], [6, { rate: 0 }]] },
  drift: { cyc: true, loop: 9, ev: [[1.5, { cyc: false }, ['red', 'Rotor disc level', 'The helicopter drifts right']]] }, halten: { cyc: true, loop: 0, ev: [[0.3, {}, ['green', 'Rotor disc tilted left', 'It stays over the spot']]] },
  ausS: { feet: 'fixed', loop: 9, h0: 3.2, ev: [[2, { drv: false }, ['red', 'Tail drive fails', 'The nose spins right']]] },
  ausSg: { feet: 'fixed', loop: 11, h0: 2.4, ev: [[2, { drv: false }, ['red', 'Tail drive fails', 'The nose spins right']], [2.6, { eng: false, vs: -200 }, ['green', 'Throttle closed', 'No torque, the spin dies out']]] },
  ausR: { feet: 'fixed', loop: 14, h0: 150, kt: 85, ev: [[2, { drv: false }, ['red', 'Tail drive fails', 'The nose swings right, the fin catches it']]] },
  ausRg: { feet: 'fixed', loop: 17, h0: 300, kt: 85, ev: [[2, { drv: false }, ['red', 'Tail drive fails', 'The nose swings right']], [4.5, { eng: false, vs: -1700, kt: 72 }, ['green', 'Autorotation, keep the speed', 'No torque, the nose comes back']]] },
  klemmM: { feet: 'fixed', loop: 13, h0: 90, kt: 45, vs: 0, ev: [[2, { vs: 900 }, ['blue', 'More power', 'Nose to the right']]] }, klemmW: { feet: 'fixed', loop: 13, h0: 160, kt: 45, vs: 0, ev: [[2, { vs: -900 }, ['blue', 'Less power', 'Nose to the left']]] },
};
const LESSONS = [
  { g: 'The problem' },
  { t: 'Three answers to one problem', s: 'Tail rotor, Fenestron, NOTAR', set: { k: 'h145', fleet: true, view: 'over', force: false, air: false },
    b: `<p>A shaft-driven main rotor tries to turn the fuselage the other way. Something at the tail must hold against it. Here are three solutions: the open <b>tail rotor</b> of the R44, the <b>Fenestron</b> of the H145 and the <b>NOTAR</b> system of the MD 520N.</p><ul><li>Look at each tail from close up.</li></ul>`,
    acts: [['typ:r44', 'Tail rotor'], ['typ:h145', 'Fenestron'], ['typ:md520', 'NOTAR'], ['flotte:1', 'All three']],
    x: 'All three rotors here turn <b>counter-clockwise seen from above</b>. EASA questions usually state the direction. Read it first: it decides every left and right.',
    q: { q: 'What is the main job of the tail rotor?', a: ['To balance the main rotor torque and control yaw', 'To push the helicopter forward', 'To support part of the weight', 'To cool the gearbox'], why: 'It holds the fuselage against the torque reaction. Changing its thrust turns the nose.' } },
  { t: 'The torque reaction', s: 'Why the fuselage wants to turn', labels: ['Torque reaction', 'Rotor turns', 'Tail thrust'], set: { k: 'r44', view: 'top', sz: 'frei', air: false },
    b: `<p>The engine turns the rotor to the left. The <b>torque reaction</b> turns the fuselage to the <b>right</b>. In the hover, <b>tail thrust</b> balances it. Now the pilot raises the collective and keeps the feet still.</p><ul><li>Power up, feet still: the nose turns <b>right</b>.</li><li>Power up with <b>left pedal</b>: the nose stays.</li><li>Torque now: <b><span data-v="Q"></span></b>.</li></ul>`,
    acts: [['sz:frei', 'Feet still'], ['sz:mit', 'With left pedal']],
    x: 'Newton’s third law: the rotor gets torque, the fuselage gets the <b>opposite</b> torque. No engine torque, no reaction.',
    q: { q: 'Counter-clockwise main rotor (seen from above). The collective is raised, the pedals stay. The nose turns …', a: ['to the right', 'to the left', 'not at all', 'up'], why: 'More power means more torque reaction, opposite to the rotor: clockwise, nose right.' } },
  { t: 'Thrust times arm', s: 'How much force the tail needs', labels: ['Tail thrust', 'Torque reaction'], set: { k: 'r44', view: 'top', air: false },
    b: `<p>Rotor torque is <b>power divided by rotor speed</b>. The tail balances it with <b>thrust × arm</b>. A long tail boom needs less force.</p>${CV('schub', 'Thrust needed at the tail against main rotor power')}<ul><li>Torque <b><span data-v="Q"></span></b>, arm <b><span data-v="lt"></span></b>, thrust <b><span data-v="need"></span></b>.</li></ul>`,
    acts: [['sz:sinken', 'Descend'], ['sz:schweben', 'Hover'], ['sz:steigen', 'Climb'], ['mass:800', '800 kg'], ['mass:1134', '1,134 kg']],
    x: '<b>Q = P ÷ ω.</b> At constant RPM the tail thrust follows the <b>power</b>. Lower rotor RPM at the same power means more torque.',
    q: { q: 'The same power is delivered at a lower rotor RPM. The torque reaction …', a: ['increases', 'decreases', 'stays the same', 'becomes zero'], why: 'Torque is power divided by angular speed. Slower rotation needs more torque for the same power.' } },
  { t: 'Which pedal, when?', s: 'Climb, descent, autorotation', labels: ['Tail thrust', 'Torque reaction'], set: { k: 'r44', view: 'behind', sz: 'steigen', air: false },
    b: `<p>Every power change needs a pedal change. Climb: more torque, <b>left pedal</b>. Descent: less torque, <b>right pedal</b>.</p>${CV('lauf', 'Yaw rate and pedal over time')}<ul><li>In <b>autorotation</b> the engine torque is gone. Only a little gearbox friction is left, so the pedals go well to the right.</li><li>Pedal now: <b><span data-v="ped"></span></b>.</li></ul>`,
    acts: [['sz:steigen', 'Climb'], ['sz:schweben', 'Hover'], ['sz:sinken', 'Descend'], ['sz:auto', 'Autorotation']],
    x: 'In autorotation the main rotor drives the tail rotor <b>through the gearbox</b>. The freewheel sits before the gearbox, so the pedals keep working after an engine failure.',
    q: { q: 'Counter-clockwise rotor: which pedal is needed when entering autorotation?', a: ['Right pedal', 'Left pedal', 'No change', 'Both pedals together'], why: 'The torque reaction disappears. The tail thrust set for cruise would turn the nose left.' } },
  { g: 'The open tail rotor' },
  { t: 'A small rotor with one control', s: 'Collective pitch only', labels: ['Tail rotor', 'Pitch slider', 'Tail thrust'], set: { k: 'r44', view: 'inside' },
    b: `<p>The pedals move a <b>pitch slider</b> on the tail rotor shaft. It turns both blades by the same angle. The RPM stays constant, geared to the main rotor.</p><ul><li>Left pedal: more pitch, more thrust, nose left.</li><li>Tail rotor speed: <b><span data-v="rpmT"></span></b>, about <b><span data-v="gear"></span></b> times the main rotor.</li></ul>`,
    acts: [['sz:links', 'Left pedal'], ['sz:schweben', 'Neutral'], ['sz:rechts', 'Right pedal'], ['view:tail', 'From outside'], ['view:inside', 'Close up']],
    x: 'A tail rotor has <b>collective pitch but no cyclic pitch</b>. The pitch can also go slightly negative, which is needed in autorotation.',
    q: { q: 'How does the pilot change the thrust of a tail rotor?', a: ['By changing the pitch of all its blades together', 'By changing its RPM', 'By tilting its shaft', 'By cyclic pitch change'], why: 'The RPM is tied to the main rotor. The pedals change the blade pitch collectively.' } },
  { t: 'It flaps, too', s: 'Delta-three hinge', labels: ['Teeter hinge', 'Tail rotor'], set: { k: 'r44', view: 'inside', kt: 80, h0: 120 },
    b: `<p>In forward flight one tail rotor blade moves with the airflow and one against it. Without <b>flapping</b> the shaft would be bent at every turn. The R44 tail rotor therefore teeters on a hinge.</p><p>Many tail rotors have this hinge set at an angle: the <b>delta-three hinge</b>. When a blade flaps up, its pitch gets smaller.</p>`,
    acts: [['kt:0', 'Hover'], ['kt:80', '80 kt']],
    x: 'Delta-three: <b>flap up, pitch down</b>. This keeps the flapping small <b>without cyclic control</b>.',
    q: { q: 'What does a delta-three hinge do on a tail rotor?', a: ['It lowers the blade pitch when the blade flaps up', 'It raises the RPM in forward flight', 'It locks the blades in autorotation', 'It moves the blades fore and aft'], why: 'The slanted hinge couples flapping with pitch. The lift difference and the flapping get smaller.' } },
  { t: 'It pushes you sideways', s: 'Translating tendency (drift)', labels: ['Tail thrust', 'Rotor thrust'], set: { k: 'r44', view: 'behind', sz: 'drift', hang: true, drill: false, air: false },
    b: `<p>The tail thrust stops the rotation, but it also pushes the whole helicopter to the <b>right</b>. With a level rotor disc the R44 <b>drifts</b>.</p><ul><li>The pilot tilts the disc slightly <b>left</b>: about <b><span data-v="b"></span></b>.</li><li>Then the rotor pulls left with the same force.</li></ul>`,
    acts: [['sz:drift', 'Disc level'], ['sz:halten', 'Disc tilted left'], ['view:top', 'Top'], ['view:behind', 'Behind']],
    x: 'Also called <b>tail rotor drift</b>. Designers help the pilot: the mast is mounted with a small tilt, or the controls are rigged so that the disc tilts with neutral cyclic.',
    q: { q: 'A helicopter with a counter-clockwise rotor hovers in calm air with a level rotor disc. It drifts …', a: ['to the right', 'to the left', 'forward', 'backward'], why: 'The tail rotor thrust acts to the right and nothing balances it.' } },
  { t: 'One skid hangs low', s: 'Tail rotor roll', labels: ['Rotor thrust', 'Tail thrust', 'Weight'], set: { k: 'r44', view: 'behind', hang: true, drill: false, air: false, zoom: 0.92 },
    b: `<p>The rotor pulls left <b>high up</b> at the hub, the tail pushes right <b>lower down</b>. Together they roll the fuselage: the <b>left skid hangs low</b> by about <b><span data-v="phi"></span></b>.</p><ul><li>The closer the tail rotor is to the height of the rotor hub, the smaller this roll.</li><li>Compare the tail height of the R44 and the H145.</li></ul>`,
    acts: [['typ:r44', 'R44'], ['typ:h145', 'H145'], ['typ:md520', 'MD 520N']],
    x: 'Counter-clockwise rotor: <b>left skid low</b> in the hover, and it touches first on landing. A tail rotor on top of the fin, near hub height, reduces this.',
    q: { q: 'How can a designer reduce the roll caused by the tail rotor thrust in the hover?', a: ['Mount the tail rotor at about the height of the main rotor hub', 'Mount the tail rotor lower', 'Shorten the tail boom', 'Raise the tail rotor RPM'], why: 'If both side forces act at the same height, there is no lever between them and no rolling couple.' } },
  { t: 'The fin takes over', s: 'Tail force in cruise', labels: ['Fin force', 'Tail thrust'], set: { k: 'r44', view: 'top', kt: 100, h0: 120, air: false },
    b: `<p>In forward flight the vertical fin works like a small wing: it is cambered or set at an angle and pushes the same way as the tail rotor.</p>${CV('anteil', 'Who provides the anti-torque force against airspeed')}<ul><li>At <b><span data-v="kt"></span></b> the fin carries <b><span data-v="sf"></span></b>.</li></ul>`,
    acts: [['kt:0', 'Hover'], ['kt:60', '60 kt'], ['kt:100', '100 kt'], ['typ:r44', 'R44'], ['typ:h145', 'H145']],
    x: 'The fin force grows with the <b>square of the airspeed</b>. It <b>offloads</b> the tail rotor, saves power, and keeps the helicopter controllable if the tail rotor fails in cruise.',
    q: { q: 'Why is the vertical fin cambered or set at an angle?', a: ['To offload the tail rotor in forward flight', 'To give lift in the hover', 'To make the tail rotor turn faster', 'To hide the gearbox'], why: 'With airspeed the fin gives a side force in the anti-torque direction.' } },
  { g: 'The Fenestron' },
  { t: 'A fan inside the fin', s: 'Half the thrust comes from the duct', labels: ['Duct lip', 'Fan blades', 'Stator'], set: { k: 'h145', view: 'inside', force: false },
    b: `<p>The duct is cut open here. Air comes from the right and speeds up around the <b>duct lip</b> (red). Fast air means low pressure: the lip is <b>sucked to the right</b>. The duct gives about <b>half of the total thrust</b>.</p><ul><li>There are no free blade tips, so tip losses are small.</li><li>Air through the duct: about <b><span data-v="vd"></span></b>.</li></ul>`,
    acts: [['sz:links', 'Left pedal'], ['sz:schweben', 'Neutral'], ['sz:rechts', 'Right pedal'], ['view:tail', 'From outside'], ['view:inside', 'Cut open']],
    x: 'Fenestron = <b>shrouded (ducted) tail rotor</b>. For the same thrust and power it can be much <b>smaller</b> than an open tail rotor: about half the diameter.',
    q: { q: 'Where does about half of the thrust of a Fenestron come from in the hover?', a: ['From low pressure on the lip of the duct', 'From the exhaust of the engine', 'From the vertical fin', 'From the stator vanes only'], why: 'The air accelerates around the rounded inlet lip. The suction there acts on the shroud.' } },
  { t: 'Stator vanes', s: 'Taking the swirl out', labels: ['Stator', 'Fan blades'], set: { k: 'h145', view: 'tail', force: false },
    b: `<p>Behind the ten blades sits a ring of fixed <b>stator vanes</b>. The fan makes the air rotate. This swirl costs power and gives no thrust. The vanes turn it into a straight jet.</p><ul><li>Remove the vanes and watch the jet.</li></ul>`,
    acts: [['stat:1', 'With stator'], ['stat:0', 'Without stator'], ['view:tail', 'Outflow side'], ['view:inside', 'Cut open']],
    x: 'The stator <b>recovers the energy of the swirl</b> as extra thrust. It also carries the gearbox in the middle of the duct.',
    q: { q: 'What do the stator vanes of a Fenestron do?', a: ['They straighten the rotating airflow and recover energy', 'They change the thrust when the pedals move', 'They protect the blades from stones only', 'They cool the tail gearbox'], why: 'Only the fan blades change their pitch. The fixed vanes remove the swirl.' } },
  { t: 'Ten blades, uneven gaps', s: 'Why it sounds softer', labels: ['Fan blades'], set: { k: 'h145', view: 'tail', force: false, air: false },
    b: `<p>Ten blades at <b><span data-v="rpmT"></span></b>: with equal gaps that is one piercing tone. The H145 blades have <b>uneven gaps</b>. The same noise energy is spread over many frequencies.</p>${CV('klang', 'Strength of the tones of the blades')}<ul><li>Switch on the sound and compare. Watch the blades.</li></ul>`,
    acts: [['klang:even', 'Even gaps'], ['klang:uneven', 'Uneven gaps'], ['klang:r44', 'R44 tail rotor'], ['klang:off', 'Sound off']],
    x: 'Uneven (phase-modulated) blade spacing does not remove noise. It <b>spreads the tones</b>, so the ear finds them less annoying. High tones also fade faster with distance.',
    q: { q: 'Why are the blades of modern Fenestrons unevenly spaced?', a: ['To spread the noise over several frequencies', 'To increase the RPM', 'To balance the weight of the gearbox', 'To allow autorotation'], why: 'Equal spacing gives one strong tone at the blade passing frequency. Uneven spacing splits it up.' } },
  { t: 'What it costs, what it gives', s: 'Hover, cruise, safety', labels: ['Fin force', 'Tail thrust'], set: { k: 'h145', view: 'tail', kt: 0, h0: 120 },
    b: `<p>A Fenestron has a small disc that must move air fast. In the hover it needs <b>a little more power</b> than a large open tail rotor. In cruise the big fin does most of the work and the fan is <b>hidden from the airflow</b>.</p>${CV('power', 'Power at the tail against airspeed')}<ul><li>Tail power now: <b><span data-v="pt"></span></b> of the total.</li></ul>`,
    acts: [['kt:0', 'Hover'], ['kt:60', '60 kt'], ['kt:110', '110 kt']],
    x: 'Advantages: protected blades, <b>safer for people on the ground</b>, less noise and vibration, low power in cruise. Disadvantages: <b>heavier structure</b>, thicker fin, slightly more power in the hover.',
    q: { q: 'Which is an advantage of the Fenestron over an open tail rotor?', a: ['Less danger for people and from obstacles', 'It needs no drive shaft', 'It gives lift in the hover', 'It works without a gearbox'], why: 'The blades turn inside the duct. Drive shaft and gearbox are still there.' } },
  { g: 'The NOTAR system' },
  { t: 'No tail rotor', s: 'A fan inside the fuselage', labels: ['Fan', 'Slots', 'Rotating nozzle'], set: { k: 'md520', view: 'inside', force: false },
    b: `<p>NOTAR means <b>NO TAil Rotor</b>. A variable-pitch <b>fan</b>, driven by the main gearbox, blows air into the hollow tail boom. The air leaves in two places: through long <b>slots</b> on the right side, and through a <b>rotating nozzle</b> at the end.</p><ul><li>The pressure is very low, only about <b>0.5 psi</b> (35 hPa) above the outside air.</li></ul>`,
    acts: [['view:inside', 'See-through'], ['view:tail', 'From outside'], ['view:slice', 'Slice of the boom'], ['view:over', 'Overview']],
    x: 'Parts to know: <b>fan, circulation control slots, direct jet thruster, vertical stabilisers</b>. There is no tail rotor shaft and no tail gearbox.',
    q: { q: 'What drives the fan of a NOTAR helicopter?', a: ['The main rotor transmission', 'The exhaust gas of the engine', 'An electric motor', 'The downwash'], why: 'The fan is geared to the main rotor, so it also works in autorotation.' } },
  { t: 'The boom becomes a wing', s: 'Coandă effect and circulation control', labels: ['Low pressure', 'Air leaves to the left', 'Boom force', 'Upper slot', 'Lower slot'], set: { k: 'md520', view: 'slice' },
    b: `<p>You look forward along the boom. The rotor <b>downwash</b> flows around it. Thin jets from the slots cling to the round skin: the <b>Coandă effect</b>. They pull the downwash along, so it <b>leaves to the left</b>. The air on the right is faster: <b>low pressure</b> pulls the boom to the right.</p><ul><li>Close the slots: the flow breaks away on both sides, no side force.</li></ul>`,
    acts: [['slots:1', 'Slots blowing'], ['slots:0', 'Slots closed']],
    x: 'In the hover the slots give about <b>60 to 70%</b> of the anti-torque force. It is the <b>lift of a wing</b>, just turned sideways: the boom is the wing, the downwash is the airflow.',
    q: { q: 'What makes the boom of a NOTAR helicopter produce a side force in the hover?', a: ['Air from the slots keeps the downwash attached to one side', 'The rotating nozzle sucks in air', 'The boom rotates', 'Exhaust gas leaves through the slots'], why: 'This is circulation control with the Coandă effect. The downwash is deflected and the boom is pulled the other way.' } },
  { t: 'The rotating nozzle', s: 'Direct jet thruster', labels: ['Rotating nozzle', 'Tail thrust', 'Boom force'], set: { k: 'md520', view: 'tail', sz: 'links' },
    b: `<p>The slots give a steady force. The <b>fine control</b> comes from the nozzle at the end of the boom. The pedals turn its outer sleeve, so the opening points <b>left or right</b> and gets larger or smaller.</p><ul><li>Left pedal: the jet goes left, the tail goes right, the nose goes left.</li></ul>`,
    acts: [['sz:links', 'Left pedal'], ['sz:schweben', 'Neutral'], ['sz:rechts', 'Right pedal'], ['view:inside', 'See-through'], ['view:tail', 'From outside']],
    x: 'The pedals move three things together: <b>nozzle opening, fan pitch and the left vertical stabiliser</b>.',
    q: { q: 'Which part of the NOTAR system gives yaw control in the hover?', a: ['The rotating direct jet thruster', 'The slots alone', 'The horizontal stabiliser', 'The main rotor mast'], why: 'The slots carry most of the steady torque. The nozzle changes direction and size with the pedals.' } },
  { t: 'NOTAR in forward flight', s: 'When the downwash leaves the boom', labels: ['Fin force', 'Boom force', 'Tail thrust', 'Vertical stabiliser'], set: { k: 'md520', view: 'top', kt: 80, h0: 120 },
    b: `<p>With airspeed the downwash moves <b>behind the boom</b>. The slots lose their effect. Now the two <b>vertical stabilisers</b> take over.</p>${CV('anteil', 'Who provides the anti-torque force against airspeed')}<ul><li>Slots now <b><span data-v="ss"></span></b>, stabilisers <b><span data-v="sf"></span></b>, nozzle <b><span data-v="sd"></span></b>.</li></ul>`,
    acts: [['kt:0', 'Hover'], ['kt:25', '25 kt'], ['kt:80', '80 kt'], ['kt:110', '110 kt']],
    x: 'Three phases: <b>hover</b> slots plus nozzle, <b>transition</b> mostly nozzle, <b>cruise</b> mostly the vertical stabilisers.',
    q: { q: 'Why do the slots of a NOTAR boom hardly work in cruise?', a: ['The rotor downwash no longer flows around the boom', 'The fan stops above 60 kt', 'The slots are closed by the pilot', 'The boom becomes too cold'], why: 'Circulation control needs an airflow across the boom. In cruise the wake passes behind it.' } },
  { g: 'Side by side and failures' },
  { t: 'Which one is best?', s: 'Power, noise, safety', set: { k: 'md520', fleet: true, view: 'over', force: false, air: false },
    b: `<p>There is no perfect answer. The open tail rotor is <b>light and efficient in the hover</b>. The Fenestron <b>protects</b> its blades. NOTAR has <b>no exposed blades at all</b> and is very quiet.</p><table class="res drei"><tr><td></td><td>Tail rotor</td><td>Fenestron</td><td>NOTAR</td></tr><tr><td>Hover power</td><td>lowest</td><td>a little more</td><td>similar or more</td></tr><tr><td>Noise</td><td>loud, low tone</td><td>softer, high tone</td><td>quietest</td></tr><tr><td>Ground danger</td><td>high</td><td>small</td><td>smallest</td></tr><tr><td>Tail shaft</td><td>yes</td><td>yes</td><td>no</td></tr></table>${CV('power', 'Power at the tail against airspeed')}`,
    acts: [['typ:r44', 'Tail rotor'], ['typ:h145', 'Fenestron'], ['typ:md520', 'NOTAR'], ['flotte:1', 'All three']],
    x: 'An open tail rotor takes roughly <b>5 to 15% of the power</b> in the hover and much less in cruise. This power is not available for lift.',
    q: { q: 'Which system has no exposed rotating blades at the tail and no tail rotor drive shaft?', a: ['NOTAR', 'Fenestron', 'Open pusher tail rotor', 'Open tractor tail rotor'], why: 'The NOTAR fan sits inside the fuselage, next to the main gearbox.' } },
  { t: 'Rotor the other way round', s: 'H125: everything mirrored', labels: ['Torque reaction', 'Tail thrust', 'Rotor turns'], set: { k: 'h125', view: 'top', sz: 'frei', air: false },
    b: `<p>The H125 rotor turns <b>clockwise</b> seen from above. The torque reaction goes to the <b>left</b>, so the tail thrust goes to the left and more power needs <b>right pedal</b>.</p><ul><li>Drift in the hover: to the left. Low skid: the right one.</li></ul>`,
    acts: [['typ:h125', 'H125, clockwise'], ['typ:r44', 'R44, counter-clockwise'], ['sz:frei', 'Feet still'], ['sz:mit', 'With pedal']],
    x: 'Counter-clockwise: Robinson, Bell, Sikorsky, MD, H135 and H145. Clockwise: H125, H130 and other French designs.',
    q: { q: 'Clockwise main rotor (seen from above). The collective is raised. Which pedal keeps the heading?', a: ['Right pedal', 'Left pedal', 'No pedal', 'Depends on the airspeed only'], why: 'The torque reaction turns the nose left. Right pedal increases the tail rotor thrust.' } },
  { t: 'Tail drive failure in the hover', s: 'Take the torque away', labels: ['Torque reaction', 'Tail thrust'], set: { k: 'r44', view: 'over', sz: 'ausS' },
    b: `<p>The tail rotor shaft breaks. The torque is no longer balanced and the nose <b>spins to the right</b> within a second. No pedal helps.</p><ul><li>The only cure: <b>throttle closed</b>. Without engine torque the spin dies out. Then cushion the landing with the collective.</li></ul>${CV('lauf', 'Yaw rate over time')}`,
    acts: [['sz:ausS', 'Keep the power'], ['sz:ausSg', 'Close the throttle'], ['view:over', 'Overview'], ['view:top', 'Top']],
    x: 'R44 handbook, hover: <b>roll the throttle off</b> at once, let the helicopter settle, raise the collective just before touchdown.',
    q: { q: 'The tail rotor drive fails in a low hover. What is the first action?', a: ['Close the throttle', 'Full pedal and more collective', 'Forward cyclic to gain speed', 'Raise the collective'], why: 'The rotation comes from the engine torque. Closing the throttle removes it.' } },
  { t: 'Tail drive failure in cruise', s: 'Speed is your friend', labels: ['Fin force', 'Torque reaction'], set: { k: 'r44', view: 'top', sz: 'ausR' },
    b: `<p>At 85 kt the nose swings right, but the <b>fin catches it</b>: the R44 flies on with the nose off to the right.</p><ul><li>Sideslip now: <b><span data-v="beta"></span></b>.</li><li>Lower the collective: in <b>autorotation</b> the torque is gone and the nose comes back.</li><li>Keep the airspeed, or the fin stops working.</li></ul>`,
    acts: [['sz:ausR', 'Keep the power'], ['sz:ausRg', 'Autorotation'], ['view:top', 'Top'], ['view:behind', 'Behind']],
    x: 'R44 handbook, forward flight: enter <b>autorotation at once</b>, keep at least <b>70 KIAS</b> if practical, throttle off, autorotative landing.',
    q: { q: 'Why can a helicopter keep flying straight for some time after a tail rotor failure in cruise?', a: ['The vertical fin gives a side force', 'The main rotor torque is zero in cruise', 'The rotor changes its direction', 'The pedals work without the tail rotor'], why: 'At speed the fin holds the nose. At low airspeed this effect is lost.' } },
  { t: 'Stuck pedals', s: 'Steer with power', labels: ['Tail thrust', 'Torque reaction', 'Fin force'], set: { k: 'r44', view: 'top', sz: 'klemmM', air: false },
    b: `<p>The pedals are jammed. The tail rotor still turns and gives <b>one fixed thrust</b>. Now the <b>power</b> decides where the nose points.</p><ul><li>More power: nose <b>right</b>. Less power: nose <b>left</b>.</li><li>There is one power setting where the nose points straight ahead. Plan the landing around it.</li></ul>${CV('lauf', 'Yaw rate and pedal over time')}`,
    acts: [['sz:klemmM', 'More power'], ['sz:klemmW', 'Less power']],
    x: 'Counter-clockwise rotor. Stuck <b>left</b> (high thrust): land with <b>high power</b>, normal to steep approach. Stuck <b>right or neutral</b> (low thrust): shallow approach, <b>low power</b>, running landing with airspeed.',
    q: { q: 'Counter-clockwise rotor, pedals jammed with little tail thrust (right pedal). Which landing fits?', a: ['Shallow approach and running landing with low power', 'Vertical landing from a high hover', 'Steep approach with high power', 'Go around and hover until the fuel is used'], why: 'Little tail thrust balances only little torque. Keep airspeed and low power until touchdown.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
// Antworten der Lektionsfragen stehen oben richtig zuerst und werden hier fest gemischt
lessonItems.forEach((l, i) => { const q = l.q, k = [2, 0, 3, 1][i % 4], a = q.a.slice(), r = a.shift(); a.splice(k, 0, r); q.a = a; q.c = k; });
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'heckrotor', open: setupLesson, act, isActive: lesActive, after: () => { lesAfter(); drawCharts(true); } }); }
const pct = x => Math.round(x * 100) + '%', kNm = q => q > 9999 ? (q / 1000).toFixed(1) + ' kNm' : fmt(Math.round(q / 10) * 10) + ' Nm';
const pedTx = p => { const r = Math.round((p - 0.0) * 100), l = mir() ? ['right', 'left'] : ['left', 'right']; return Math.abs(r) < 3 ? 'neutral' : Math.abs(r) + '% ' + l[r > 0 ? 0 : 1]; };
function lesVal(k) {
  const s = S.st, H = H_(), tr = s.tr || trimm(S.k, massNow(), s.V, s.vs, rhoNow());
  switch (k) {
    case 'Q': return kNm(s.Q); case 'lt': return H.lt.toFixed(1) + ' m'; case 'need': return fmt(Math.round(s.need / 10) * 10) + ' N'; case 'ped': return pedTx(s.ped); case 'rpmT': return fmt(H.rpmT) + ' RPM'; case 'gear': return (H.rpmT / H.rpm).toFixed(0);
    case 'b': return Math.abs(haenge(S.k, massNow(), s.T).b / DEG).toFixed(1) + '°'; case 'phi': return Math.abs(haenge(S.k, massNow(), s.T).phi / DEG).toFixed(1) + '°'; case 'kt': return fmt(s.V / KTM) + ' kt'; case 'sf': return pct(tr.sf); case 'ss': return pct(tr.ss); case 'sd': return pct(tr.sd);
    case 'vd': return fmt(Math.sqrt(Math.abs(s.dev) / (rhoNow() * PI * TYP.h145.Rt * TYP.h145.Rt))) + ' m/s'; case 'pt': return (s.Pt / Math.max(1, s.P) * 100).toFixed(0) + '%'; case 'beta': return fmt(Math.abs(s.beta / DEG) % 360) + '°';
  } return '';
}
function lesAfter() { $$('#lessons [data-v]').forEach(e => { if (e.offsetParent === null) return; const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
let curSet = {};
// Lage setzen: Vorgabe, dann Lektion, dann Variante
function setze(o) { const v = o.view; Object.assign(S, VORGABE, { hang: false, ev: null, sz: null }, o); if (o.sz) Object.assign(S, SZ[o.sz], { sz: o.sz }); if (v) S.view = v; if (S.k !== 'md520' && S.view === 'slice') S.view = 'inside'; S.play = true; callT = 0; beginn(); luftRes(); }
function setupLesson(k) { if (k < 0) { ton(null); return; } ton(null); quizOff(); curSet = Object.assign({}, lessonItems[k].set); setze(curSet); go(S.view); syncUi(); }
// Knöpfe: «sz:NAME», «typ:…», «kt:…», «mass:…», «view:…», «slots:0|1», «stat:0|1», «klang:…», «flotte:1»
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  if (k === 'view') { go(v); syncUi(); return; }
  if (k === 'slots') { S.slots = v === '1'; cpKey = ''; syncUi(); return; } if (k === 'stat') { S.stat = v === '1'; syncUi(); return; }
  if (k === 'klang') { if (v === 'off') ton(null); else { if (v === 'r44') { if (S.k !== 'r44') { setze(Object.assign({}, curSet, { k: 'r44' })); go('tail'); } } else { if (S.k !== 'h145') { setze(Object.assign({}, curSet, { k: 'h145' })); go('tail'); } S.even = v === 'even'; } ton(v); } syncUi(); return; }
  if (k === 'flotte') { setze(Object.assign({}, curSet, { fleet: true, view: 'over' })); go('over'); syncUi(); return; }
  const sz = S.sz, o = { k: S.k, m: S.m, view: S.view, kt: S.kt, vs: S.vs, h0: S.h0, slots: S.slots, stat: S.stat, zoom: S.zoom };
  if (k === 'typ') { const nk = { k: v, m: null }; if (curSet.fleet) { setze(Object.assign({}, curSet, { k: v, fleet: false, air: true, view: 'tail', zoom: 1 })); go('tail'); } else { setze(Object.assign({}, curSet, sz ? { sz } : { kt: S.kt }, nk, { view: S.view })); go(S.view); } }
  else if (k === 'sz') { const b = Object.assign({}, curSet); delete b.sz; setze(Object.assign(b, { k: S.k, m: S.m, view: S.view, sz: v })); go(S.view); }
  else if (k === 'kt') { const n = +v, b = Object.assign({}, curSet); setze(Object.assign(b, { k: S.k, m: S.m, view: S.view, kt: n, h0: Math.max(curSet.h0 || 0, n > 10 ? 120 : 3.2) })); go(S.view); }
  else if (k === 'mass') { S.m = +v; }
  syncUi();
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  switch (k) { case 'view': return S.view === v; case 'slots': return S.slots === (v === '1'); case 'stat': return S.stat === (v === '1'); case 'klang': return v === 'off' ? !S.ton : S.ton === v; case 'flotte': return S.fleet; case 'typ': return !S.fleet && S.k === v; case 'sz': return S.sz === v || (v === 'schweben' && !S.sz); case 'kt': return S.kt === +v; case 'mass': return massNow() === +v; } return false;
}
