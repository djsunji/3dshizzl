// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Teil, Gesetz, Fahrt, Klappen und Skript ein.
// Inhalt nach EASA-Lernzielen 021 (Flight controls, fly-by-wire), 022 (Flight envelope protection) und 081; Zahlen der A320-Familie.
const LESSONS = [
  { g: 'What fly-by-wire does' },
  { t: 'From the stick to the surface', s: 'Signals, computers, actuators',
    set: { law: 'normal', kt: 250, run: 'pulse', view: 'surf' }, labels: ['Elevator', 'Stabiliser', 'Aileron'],
    b: `<p>The sidestick is not connected to the elevator. It sends an <b>electrical signal</b> to computers, the computers move the surfaces, and sensors report what the aircraft does.</p>
<ul><li><b>Input</b>: sidestick and pedals, as a request.</li><li><b>Computers</b>: compare request and aircraft response, then command the actuators.</li><li><b>Actuators</b>: hydraulic, electrically signalled.</li><li><b>Feedback</b>: load factor, attitude, rates, angle of attack and speed go back to the computers.</li></ul>
<p>Drag the stick at the bottom left, or use the arrow keys. Pull back to raise the nose.</p>`,
    acts: [['run:pulse', 'Pull, then let go'], ['run:roll3', 'Roll'], ['view:behind', 'From behind'], ['tab:fly', 'Fly yourself']],
    x: 'Advantages of fly-by-wire: less weight (no cables and pulleys), lower workload (auto-trim, same handling at any speed and CG), flight envelope protection. It must be redundant, because there may be no direct mechanical link to the surfaces.',
    q: { q: 'Which is an advantage of a fly-by-wire system over conventional controls?', a: ['Flight envelope protection and lower weight', 'It needs no electrical power', 'It needs only one computer', 'The pilot feels the air loads directly in the stick'], c: 0, why: 'Computers can protect the envelope, and cables, pulleys and artificial-feel parts disappear. Power supply and computers must be redundant.' } },
  { t: 'You command a load factor', s: 'Pitch in normal law',
    set: { law: 'normal', kt: 250, run: 'pulse', view: 'side' }, labels: ['Load factor', 'Weight'],
    b: `<p>In flight, fore and aft stick does not set an elevator angle. It asks for a <b>load factor</b>. Watch the blue arrow grow while the stick is back.</p>
<ul><li>Let go: the computers return to <b>1 g</b> and the aircraft <b>keeps its flight path</b>.</li><li><b>Automatic trim</b> moves the stabiliser (THS on the PFD), so the pilot never trims by hand.</li><li>Compare with direct law: there the stick moves the elevator, and the nose does not simply stay where you leave it.</li></ul>`,
    acts: [['law:normal', 'Normal law'], ['law:direct', 'Direct law'], ['run:pull', 'Full back stick'], ['view:surf', 'Look at the tail']],
    x: 'Normal law, flight mode: stick fore/aft = load factor demand. Stick neutral = 1 g (corrected for pitch and for bank up to 33°), short-term flight path stable, automatic pitch trim.',
    q: { q: 'In normal law flight mode, what does the pilot demand with the sidestick in pitch?', a: ['A load factor', 'An elevator angle', 'An angle of attack at any speed', 'A stabiliser position'], c: 0, why: 'The stick commands a load factor, independent of speed. Neutral stick means 1 g.' } },
  { t: 'You command a roll rate', s: 'Bank stays where you leave it',
    set: { law: 'normal', kt: 250, run: 'roll30', view: 'behind' }, labels: [],
    b: `<p>Sideways, the stick asks for a <b>roll rate</b>, at most <b>15° per second</b>. Let go and the bank stays.</p>
<ul><li>Up to <b>33°</b> the computers hold the bank and add the back stick for the turn.</li><li>Beyond 33° the stick must be held over. Let go and the aircraft rolls <b>back to 33°</b>.</li><li>Rudder for the turn is added automatically (turn coordination).</li></ul>`,
    acts: [['run:roll30', 'Roll to about 30°'], ['run:roll', 'Hold full right'], ['law:direct', 'The same in direct law'], ['law:normal', 'Back to normal law']],
    x: 'Lateral normal law: roll rate demand, max 15°/s. Neutral stick holds bank up to 33°. Above 33° positive spiral stability returns the aircraft to 33°. Turn coordination and yaw damping are automatic.',
    q: { q: 'In normal law the pilot banks to 50° and releases the sidestick. What happens?', a: ['The bank returns to 33°', 'The bank stays at 50°', 'The wings go level', 'The bank increases to 67°'], c: 0, why: 'Above 33° the law adds spiral stability: hands off, the bank returns to 33°.' } },
  { t: 'Ground, flight and flare', s: 'Three modes of normal law',
    set: { law: 'normal', kt: 138, conf: 5, gear: true, runway: true, run: 'land', view: 'side' }, labels: [],
    b: `<p>Normal law changes its pitch mode with height. Here the A321neo lands: watch the message at the top left.</p>
<ul><li><b>Ground mode</b>: stick directly to the elevator, no automatic trim.</li><li><b>Flight mode</b>: load factor demand, from shortly after lift-off.</li><li><b>Flare mode</b> from <b>50 ft</b> radio height: the pitch attitude is memorised. From 30 ft the computers lower it slowly to −2° over 8 seconds, so the pilot has to <b>pull gently</b>, as in any aircraft.</li></ul>`,
    acts: [['run:land', 'With a flare'], ['run:land0', 'Hands off'], ['view:behind', 'From behind'], ['view:side', 'From the side']],
    x: 'Modes: ground → flight → flare (50 ft RA) → ground. The stabiliser trim freezes in the flare. The computers create the nose-down tendency on purpose, to give the landing a conventional feel. Some later versions switch at 100 ft.',
    q: { q: 'Why does the aircraft lower its nose slightly below 30 ft in flare mode?', a: ['So that the pilot has to pull, as in a conventional flare', 'To protect against a tail strike by autopilot', 'Because alpha protection is active', 'Because the autotrim has failed'], c: 0, why: 'The attitude memorised at 50 ft is reduced to −2° over 8 s. The pilot must apply gentle back stick.' } },

  { g: 'Protections in normal law' },
  { t: 'Load factor limitation', s: '+2.5 g and −1 g',
    set: { law: 'normal', kt: 320, run: 'pull', view: 'side' }, labels: ['Load factor', 'Weight'],
    b: `<p>Full back stick at 320 kt. The load factor rises to <b>2.5 g</b> and no further, however hard the pilot pulls.</p>
<ul><li><b>Clean</b>: +2.5 g to −1 g, the limit loads for large aeroplanes.</li><li><b>Slats or flaps extended</b>: +2 g to 0 g.</li><li>So the pilot can use full stick at once, for example to avoid terrain, without overstressing the aircraft.</li><li>In direct law nothing limits the load. Try the same pull there.</li></ul>`,
    acts: [['run:pull', 'Full back'], ['run:push', 'Full forward'], ['law:direct', 'In direct law'], ['law:normal', 'In normal law']],
    x: 'Load factor limitation: clean +2.5/−1 g, slats/flaps extended +2/0 g. It is kept in alternate law and lost in direct law. The limits are the CS-25 limit manoeuvring loads.',
    q: { q: 'What load factor range does normal law allow with flaps extended?', a: ['+2.0 g to 0 g', '+2.5 g to −1 g', '+3.8 g to −1.5 g', '+1.5 g to 0 g'], c: 0, why: 'Clean: +2.5/−1 g. With slats or flaps extended: +2/0 g.' } },
  { t: 'Pitch attitude protection', s: '30° up, 15° down',
    set: { law: 'normal', kt: 320, run: 'pullhold', view: 'side' }, labels: [],
    b: `<p>The stick stays fully back. The nose rises, slows down near the limit, and stops at <b>30°</b>.</p>
<ul><li><b>Nose up</b>: 30° in CONF 0 to 3, reduced to 25° at low speed. In CONF FULL 25°, reduced to 20°.</li><li><b>Nose down</b>: 15°.</li><li>On the PFD green <b>=</b> marks show the limits. The load factor fades before the limit, so the stop is smooth.</li></ul>`,
    acts: [['run:pullhold', 'Hold full back'], ['run:pushhold', 'Hold full forward'], ['law:alt', 'In alternate law'], ['law:normal', 'In normal law']],
    x: 'Pitch limits: +30° (25° at low speed), CONF FULL +25° (20°), −15°. Attitude protection prevents energy loss in a steep climb and overspeed in a dive. It exists only in normal law.',
    q: { q: 'Which pitch attitude limits apply in normal law, clean, at normal speed?', a: ['30° up, 15° down', '25° up, 13° down', '45° up, 30° down', '20° up, 10° down'], c: 0, why: 'Limits +30°/−15°. (25° up and 13° down are where the flight director bars disappear.)' } },
  { t: 'High angle of attack protection', s: 'α prot and α max',
    set: { law: 'normal', kt: 196, thr: 'idle', afloor: false, run: 'aft', view: 'side' }, labels: [],
    b: `<p>Thrust idle, stick slowly to full back. The aircraft slows, but it <b>does not stall</b>.</p>
<ul><li>Above <b>α prot</b> the stick no longer commands g. It commands the <b>angle of attack</b>.</li><li>Stick neutral: α stays at α prot. Full back: α goes to <b>α max</b>, still below the stall.</li><li>Nose-up trim stops at α prot. The bank is limited to 45°.</li><li>PFD speed scale: amber and black strip from V<sub>α prot</sub>, solid red from V<sub>α max</sub>.</li></ul>`,
    acts: [['run:aft', 'Slowly full back'], ['run:none', 'Hands off'], ['law:alt', 'In alternate law'], ['law:normal', 'In normal law']],
    x: 'High AoA protection has priority over all other protections. Between α prot and α max the stick commands α directly. To leave: push the stick forward. The aircraft cannot be stalled with the stick in normal law.',
    q: { q: 'High AoA protection is active and the stick is released to neutral. The angle of attack …', a: ['goes back to α prot and stays there', 'stays at α max', 'increases to the stall', 'returns to the value for VLS'], c: 0, why: 'With neutral stick the law holds α prot. Only a forward input leaves the protection.' } },
  { t: 'Alpha floor', s: 'TOGA thrust on its own',
    set: { law: 'normal', kt: 192, thr: 'idle', afloor: true, run: 'aft', view: 'behind' }, labels: [],
    b: `<p>The same slowdown, now with <b>alpha floor</b> armed. Between α prot and α max the autothrust sets <b>TOGA thrust</b>, wherever the thrust levers are.</p>
<ul><li>The PFD shows <b>A.FLOOR</b> in an amber box. The speed stops falling.</li><li>It belongs to the <b>autothrust</b> system, not to the flight control law, but it needs normal law.</li><li>It is available from lift-off down to 100 ft radio height on approach.</li><li>After leaving α floor, TOGA stays locked (TOGA LK) until autothrust is disconnected.</li></ul>`,
    acts: [['set:afloor=1', 'α floor armed'], ['set:afloor=0', 'Without α floor'], ['law:alt', 'In alternate law'], ['law:normal', 'In normal law']],
    x: 'α prot < α floor < α max. α floor gives TOGA automatically. Lost in alternate and direct law, below 100 ft RA in the landing, and without autothrust.',
    q: { q: 'What does alpha floor do?', a: ['Commands TOGA thrust automatically', 'Pushes the nose down to α prot', 'Extends the slats', 'Limits the bank to 45°'], c: 0, why: 'Alpha floor is an autothrust function: TOGA thrust, whatever the lever position.' } },
  { t: 'High speed protection', s: 'Beyond VMO',
    set: { law: 'normal', kt: 335, gam: -8, thr: 'man', run: 'pushhold', view: 'side' }, labels: [],
    b: `<p>A dive with the stick held forward. Beyond <b>VMO</b> (350 kt) the computers raise the nose on their own, even against the stick.</p>
<ul><li>The pilot's nose-down authority fades to zero at about <b>VMO + 16 kt</b> (MMO + 0.04).</li><li>Hands off, the speed returns to VMO. Trim is frozen.</li><li>Bank is limited to <b>40°</b>. With the stick released the wings go level.</li></ul>`,
    acts: [['run:pushhold', 'Hold forward'], ['run:none', 'Hands off'], ['set:kt=356,gam=-6,run=roll', 'Full right stick'], ['law:alt', 'In alternate law']],
    x: 'Overspeed warning at VMO + 4 kt / MMO + 0.006. High speed protection adds a nose-up demand the pilot cannot override. Bank limit 40°, neutral stick gives 0°. The autopilot disconnects.',
    q: { q: 'High speed protection is active and the pilot releases the stick in a 30° bank. The bank …', a: ['returns to 0°', 'stays at 30°', 'returns to 33°', 'increases to 40°'], c: 0, why: 'In high speed protection spiral stability works from 0° instead of 33°: the wings level themselves.' } },
  { t: 'Bank angle protection', s: '67° and no more',
    set: { law: 'normal', kt: 270, run: 'roll', view: 'behind' }, labels: [],
    b: `<p>Full right stick, held. The roll stops at <b>67°</b>. Let go and the aircraft comes back to 33°.</p>
<ul><li>Why 67°? A level turn at 67° needs <b>2.5 g</b> (1 ÷ cos 67° = 2.56), the load limit.</li><li>In high AoA protection the limit is <b>45°</b>, in high speed protection <b>40°</b>.</li><li>In alternate and direct law there is no limit. The roll goes on.</li></ul>`,
    acts: [['run:roll', 'Full right stick'], ['law:alt', 'In alternate law'], ['law:direct', 'In direct law'], ['law:normal', 'In normal law']],
    x: 'Bank limits in normal law: 67° (full stick), 45° with high AoA protection, 40° with high speed protection. Green marks at 67° on the PFD bank scale. Beyond 45° the autopilot and flight director drop out.',
    q: { q: 'What is the maximum bank angle in normal law with high angle of attack protection active?', a: ['45°', '67°', '33°', '40°'], c: 0, why: 'Normal 67°, high AoA 45°, high speed 40°.' } },

  { g: 'When protections are lost' },
  { t: 'One stick, three laws', s: 'Normal, alternate and direct side by side',
    set: { mode: 'cmp', kt: 300, run: 'pullhold', view: 'side' }, labels: [],
    b: `<p>Three A321neo get <b>exactly the same stick input</b>: full back.</p>
<ul><li><b>Normal</b> (green): 2.5 g, then the nose stops at 30°.</li><li><b>Alternate</b> (amber): also 2.5 g, but nothing stops the pitch.</li><li><b>Direct</b> (red): the elevator goes where the stick goes. More than 2.5 g, then the wing stalls and drops.</li></ul>
<p>Drag the stick yourself. All three follow you.</p>`,
    acts: [['run:pullhold', 'Full back'], ['run:roll', 'Full right'], ['run:pushhold', 'Full forward'], ['tab:cmp', 'Open Compare']],
    x: 'Normal: all protections. Alternate: load factor limit kept, attitude, bank, α and speed protections lost (stabilities instead). Direct: no protection, only stall and overspeed warnings.',
    q: { q: 'Which protection is still available in alternate law?', a: ['Load factor limitation', 'Bank angle protection', 'Pitch attitude protection', 'Alpha floor'], c: 0, why: 'Alternate law keeps the load factor limitation. Attitude, bank and alpha floor are gone.' } },
  { t: 'Alternate law can stall', s: 'Low speed stability and the warning',
    set: { law: 'alt', kt: 186, thr: 'idle', run: 'aft', view: 'side' }, labels: [],
    b: `<p>Alternate law, thrust idle, stick slowly back. The <b>stall warning</b> comes on, and then the wing <b>stalls</b>.</p>
<ul><li>Instead of high AoA protection there is <b>low speed stability</b>: a gentle nose-down order that starts 5 to 10 kt above the stall warning.</li><li>Hands off it lowers the nose. But the pilot can <b>override</b> it by pulling.</li><li>PFD: the amber and red α strips are gone. A <b>red and black</b> strip begins at V<sub>SW</sub>, the stall warning speed.</li></ul>`,
    acts: [['run:aft', 'Pull into the stall'], ['run:none', 'Hands off'], ['law:normal', 'In normal law'], ['law:alt', 'In alternate law']],
    x: 'Alternate law: low speed stability and high speed stability can be overridden, protections cannot. The aircraft can be stalled. The aural STALL warning is active. In normal law it is not needed.',
    q: { q: 'What is the difference between low speed stability and high AoA protection?', a: ['The pilot can override low speed stability', 'Low speed stability sets TOGA thrust', 'Low speed stability exists only in normal law', 'There is no difference'], c: 0, why: 'Stability is a gentle nose-down tendency that a stick pull overcomes. A protection cannot be overridden.' } },
  { t: 'Alternate law in roll and at speed', s: 'Direct roll, overridable nose-up',
    set: { law: 'alt', kt: 250, run: 'roll', view: 'behind' }, labels: [],
    b: `<p>In every degraded law, <b>roll is direct</b>: the stick sets the ailerons and spoilers, not a roll rate. The aircraft rolls faster, and past 67°.</p>
<ul><li>Roll rate about 30°/s clean, 25°/s with slats out. No hold at 33°, no turn coordination, only yaw damping.</li><li>Beyond VMO, <b>high speed stability</b> raises the nose gently. Forward stick overrides it.</li><li>Maximum speed in alternate law: <b>320 kt</b>.</li></ul>`,
    acts: [['run:roll', 'Full right stick'], ['run:roll3', 'For 3 seconds'], ['set:kt=345,gam=-8,thr=man,run=none', 'Dive, hands off'], ['law:normal', 'In normal law']],
    x: 'Alternate law: pitch = load factor demand with autotrim, roll = direct, yaw = damper only (±5° rudder). ECAM: F/CTL ALTN LAW (PROT LOST), MAX SPEED 320 KT. PFD: amber × instead of green =.',
    q: { q: 'How does the roll control work in alternate law?', a: ['Direct: stick position gives surface position', 'Roll rate demand with 67° limit', 'Bank angle demand', 'Only with the rudder pedals'], c: 0, why: 'Any degradation from normal law puts roll into direct law.' } },
  { t: 'Direct law', s: 'USE MAN PITCH TRIM',
    set: { law: 'direct', kt: 250, run: 'half', view: 'surf' }, labels: ['Elevator', 'Stabiliser'],
    b: `<p>Direct law: the stick angle <b>is</b> the elevator angle. Watch the tail: the elevator stays up as long as the stick is back, and the stabiliser does not move.</p>
<ul><li><b>No automatic trim.</b> The PFD shows amber <b>USE MAN PITCH TRIM</b>. Use the trim wheel buttons beside the stick.</li><li>No protection at all. Stall and overspeed <b>warnings</b> still work.</li><li>Thrust changes pitch the nose, because the engines hang below the centre of gravity.</li></ul>`,
    acts: [['run:half', 'Pull and hold'], ['run:trimup', 'Trim nose up'], ['set:law=normal,run=half', 'Same pull in normal law'], ['set:law=direct,run=half', 'And in direct law']],
    x: 'Direct law: stick proportional to surface, no autotrim, no protections, no yaw damper or turn coordination. Handling changes with speed and CG, like a conventional aircraft. ECAM: F/CTL DIRECT LAW (PROT LOST), MAX SPEED 320/.77.',
    q: { q: 'Which message on the PFD is typical of direct law?', a: ['USE MAN PITCH TRIM (amber)', 'MAN PITCH TRIM ONLY (red)', 'A.FLOOR (amber box)', 'SPEED SPEED SPEED'], c: 0, why: 'Amber USE MAN PITCH TRIM = direct law. Red MAN PITCH TRIM ONLY = mechanical backup.' } },
  { t: 'Gear down: alternate becomes direct', s: 'Why the last miles change',
    set: { law: 'alt', kt: 170, conf: 2, gear: false, run: 'pulse', view: 'side' }, labels: [],
    b: `<p>In alternate law the stick still commands g. When the <b>landing gear goes down</b>, pitch changes to <b>direct law</b>.</p>
<ul><li>The reason: there is no flare mode in alternate law, and direct law gives a conventional flare.</li><li>So the pilot must be ready to trim by hand on the approach.</li><li>Press «Gear down» and watch the PFD change to USE MAN PITCH TRIM.</li></ul>`,
    acts: [['gear:1', 'Gear down'], ['gear:0', 'Gear up'], ['run:pulse', 'Pull, then let go'], ['run:trimup', 'Trim nose up']],
    x: 'Alternate law with gear down = direct law in pitch (when the autopilot is off). Normal law stays normal with gear down and uses flare mode at 50 ft.',
    q: { q: 'The aircraft is in alternate law. What happens to the pitch law at gear extension?', a: ['It changes to direct law', 'It returns to normal law', 'It stays a load factor demand down to touchdown', 'Mechanical backup takes over'], c: 0, why: 'Alternate has no flare mode, so the system goes to direct law with the gear down.' } },
  { t: 'Mechanical backup', s: 'Trim wheel and pedals',
    set: { law: 'mech', kt: 250, run: 'dead', view: 'behind' }, labels: [],
    b: `<p>All flight control computers have stopped. The stick moves, and <b>nothing happens</b>.</p>
<ul><li>Pitch: the <b>trim wheel</b> moves the stabiliser through cables and hydraulics.</li><li>Roll: the <b>rudder pedals</b>. Yaw makes the aircraft sideslip, and that rolls it.</li><li>PFD: red <b>MAN PITCH TRIM ONLY</b>.</li></ul>
<p>It is meant to keep the aircraft under control while the crew brings the computers back, not to land with.</p>`,
    acts: [['run:dead', 'Move the stick'], ['run:trimup', 'Trim wheel nose up'], ['run:pedals', 'Right pedal'], ['view:surf', 'Look at the tail']],
    x: 'Mechanical backup covers a temporary total loss of electrical power or computers. Pitch: trim wheel to the THS. Lateral: pedals to the rudder. Both need hydraulic pressure.',
    q: { q: 'In mechanical backup, how is pitch controlled?', a: ['With the pitch trim wheel, moving the stabiliser', 'With the sidestick through cables', 'With the rudder pedals', 'With the speed brakes'], c: 0, why: 'The trim wheel is mechanically linked to the stabiliser actuator. The sidestick has no mechanical link.' } },
  { t: 'Abnormal attitude law', s: 'Upset, and the way back',
    set: { law: 'normal', kt: 230, bank: 138, pitch: -6, run: 'abn', view: 'behind' }, labels: [],
    b: `<p>Thrown far outside the envelope, for example by a wake vortex, the protections would be in the way. The computers switch to a law made for <b>recovery</b>.</p>
<ul><li>It engages beyond about <b>125° bank</b>, <b>50° nose up</b>, <b>30° nose down</b>, or at extreme speed or angle of attack.</li><li>Pitch: load factor demand without autotrim. Roll: direct, with full authority.</li><li>Back in the envelope, the aircraft stays in <b>alternate law without protections</b> for the rest of the flight. It does not go to direct law with the gear down.</li></ul>`,
    acts: [['run:abn', 'Watch the recovery'], ['view:side', 'From the side'], ['view:behind', 'From behind'], ['slow:0.5', 'Slow motion']],
    x: 'Abnormal attitude law: gives the pilot full authority to recover. Afterwards: pitch alternate without protections (autotrim back), roll direct, yaw alternate, until landing.',
    q: { q: 'After recovery from an extreme attitude in abnormal attitude law, which law remains?', a: ['Alternate law for the rest of the flight', 'Normal law', 'Mechanical backup', 'Direct law at once'], c: 0, why: 'Normal law does not come back in flight. The aircraft stays in alternate law without protections.' } },

  { g: 'Failures and design' },
  { t: 'One failure changes nothing', s: 'Redundancy',
    set: { law: 'normal', kt: 250, fails: 'E1', run: 'roll3', view: 'surf', tab: '' }, labels: ['Aileron', 'Elevator', 'Spoilers'],
    b: `<p><b>ELAC 1</b> has failed. The aircraft stays in <b>normal law</b>: ELAC 2 takes over the ailerons.</p>
<ul><li><b>2 ELAC</b> (elevator aileron computers), <b>3 SEC</b> (spoiler elevator computers), <b>2 FAC</b> (flight augmentation: yaw damper and rudder).</li><li>Different hardware and software in ELAC and SEC, so one error cannot stop them all.</li><li>Each main surface has actuators on different hydraulic systems. Green surfaces work, red ones are lost.</li></ul>`,
    acts: [['fail:E1', 'ELAC 1 fails'], ['fail:E1+E2', 'Both ELACs fail'], ['fail:S1', 'SEC 1 fails'], ['tab:fail', 'Open Failures']],
    x: 'Redundancy: several dissimilar computers, separate power sources, three hydraulic systems, separate signal paths. A single failure never degrades normal law.',
    q: { q: 'One of the two ELACs fails. Which flight control law applies?', a: ['Normal law', 'Alternate law', 'Direct law', 'Mechanical backup'], c: 0, why: 'A single failure leaves normal law. The second ELAC takes over.' } },
  { t: 'Which failure gives which law?', s: 'Two lost, three lost',
    set: { law: 'normal', kt: 250, fails: 'A1+A2', run: 'roll3', view: 'surf' }, labels: ['Aileron', 'Elevator', 'Spoilers'],
    b: `<p>Two of three <b>ADRs</b> have failed. The computers can no longer cross-check speed and angle of attack, so the protections go: <b>alternate law</b>.</p>
<ul><li><b>Alternate</b>: two ADRs or two IRs, both ELACs, all three SECs, both FACs, green + yellow or green + blue hydraulics, emergency electrics.</li><li><b>Direct</b>: all <b>three IRs</b>. Or alternate law with the gear down.</li><li><b>Mechanical</b>: both elevators or all computers lost.</li></ul>`,
    acts: [['fail:A1+A2', 'Two ADRs'], ['fail:I1+I2+I3', 'Three IRs'], ['fail:G+Y', 'Green + yellow'], ['fail:B+Y', 'Blue + yellow']],
    x: 'Remember: one failure → normal. Two similar failures → alternate. Three IRs → direct. Three ADRs → alternate without low and high speed stability. Blue + yellow hydraulics: normal law stays.',
    q: { q: 'Which failure leads to direct law?', a: ['Loss of all three inertial references', 'Loss of one ADR', 'Loss of both ELACs', 'Loss of SEC 3'], c: 0, why: 'Without IRs there is no attitude and rate feedback, so only the direct stick-to-surface link remains.' } },
  { t: 'Reading the law on the PFD', s: 'Green =, amber ×, red text',
    set: { law: 'alt', kt: 250, run: 'none', view: 'behind' }, labels: [],
    b: `<p>The crew sees the law on the <b>PFD</b> and the <b>ECAM</b>. Compare the marks on the display at the top right:</p>
<ul><li><b>Normal</b>: green <b>=</b> at 67° bank, at the pitch limits and at VMO + 6 kt.</li><li><b>Alternate</b>: amber <b>×</b> instead, red and black strip from V<sub>SW</sub>.</li><li><b>Direct</b>: the same, plus amber USE MAN PITCH TRIM.</li><li><b>Mechanical backup</b>: red MAN PITCH TRIM ONLY.</li></ul><p>Switch through the laws and look for the marks beside the bank scale and at 30° pitch.</p>`,
    acts: [['law:normal', 'Normal'], ['law:alt', 'Alternate'], ['law:direct', 'Direct'], ['law:mech', 'Mechanical']],
    x: 'Green = means protection available. Amber × means protection lost. «PROT LOST» is written on the ECAM in alternate and direct law.',
    q: { q: 'Amber crosses replace the green marks at 67° on the bank scale. What does this mean?', a: ['Bank angle protection is lost', 'The bank limit is now 45°', 'The IRS is aligning', 'The autopilot is engaged'], c: 0, why: 'Green double lines show an available protection. Amber × shows that it is lost: alternate or direct law.' } },
  { t: 'Hard and soft protection', s: 'Airbus and Boeing',
    set: { mode: 'cmp', kt: 270, run: 'roll', view: 'behind' }, labels: [],
    b: `<p>Not every fly-by-wire aircraft protects in the same way. Watch the green aircraft: its limit is <b>hard</b>.</p>
<ul><li><b>Airbus</b>: sidestick without force feedback. In normal law the limits cannot be exceeded.</li><li><b>Boeing 777 and 787</b>: control wheel with artificial feel. Near the limit the <b>force rises</b>. The pilot can still push through it: <b>soft</b> protection.</li><li>On the 777 bank protection starts at about 35°. The pilot also trims for speed.</li></ul>`,
    acts: [['run:roll', 'Full right stick'], ['run:pullhold', 'Full back stick'], ['view:side', 'From the side'], ['view:behind', 'From behind']],
    x: 'Hard limits: the system has the last word (Airbus normal law). Soft limits: the pilot has the last word against a higher force (B777, B787). The 777 laws are called normal, secondary and direct mode.',
    q: { q: 'How does envelope protection on the Boeing 777 differ from an Airbus in normal law?', a: ['The pilot can override it with more force', 'It has no protection at all', 'It works only on the ground', 'It limits the load factor to 1.5 g'], c: 0, why: 'The 777 raises the control force near the limit but lets the pilot exceed it. Airbus normal law does not.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'fly-by-wire', open: setupLesson, act, isActive: lesActive }); }
const failSet = v => { const o = {}; (v || '').split('+').filter(Boolean).forEach(k => { o[k] = true; }); return o; };
const failKey = () => Object.keys(S.fails).filter(k => S.fails[k]).sort().join('+');
function setIni(o) { for (const k in INI0) if (o[k] !== undefined) S.ini[k] = o[k]; if ('pitch' in o) S.ini.pitch = o.pitch; }
function setupLesson(k) {
  const s = lessonItems[k].set;
  S.ini = Object.assign({}, INI0); setIni(s); S.fails = failSet(s.fails); S.slow = 1;
  setMode(s.mode || 'fly', s.view); play(s.run);
}
// Knöpfe: «run:…», «law:…», «view:…», «tab:…», «fail:E1+E2», «gear:0|1», «slow:0.5», «set:a=1,b=2»
const TYP = (k, v) => k === 'thr' || k === 'law' ? v : k === 'afloor' ? v === '1' : +v;
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), sc = S.script || lastRun;
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); return; }
  if (k === 'slow') { S.slow = S.slow === +v ? 1 : +v; syncUi(); return; }
  if (k === 'run') { const o = LES && LES.current >= 0 ? lessonItems[LES.current].set : null; if (o && o.kt && (S.ini.kt !== o.kt || S.ini.gam !== (o.gam || 0))) { const law = S.ini.law; S.ini = Object.assign({}, INI0); setIni(o); S.ini.law = law; } play(v); return; }
  if (k === 'law') { S.fails = {}; S.ini.law = v; if (S.mode !== 'fly') setMode('fly'); play(sc || 'none'); return; }
  if (k === 'fail') { S.fails = failSet(v); play(sc || 'roll3'); return; }
  if (k === 'gear') { S.ini.gear = v === '1'; play(sc || 'pulse'); return; }
  if (k === 'set') { let run = sc; if (/law=/.test(v)) S.fails = {}; v.split(',').forEach(p => { const [a, b] = p.split('='); if (a === 'run') run = b; else S.ini[a] = TYP(a, b); }); play(run || 'none'); }
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  if (k === 'view') return S.view === v; if (k === 'slow') return S.slow === +v; if (k === 'run') return (S.script || lastRun) === v && !S.user;
  if (k === 'law') return S.mode === 'fly' && S.ini.law === v; if (k === 'fail') return failKey() === v.split('+').sort().join('+'); if (k === 'gear') return S.ini.gear === (v === '1');
  if (k === 'set') return v.split(',').every(p => { const [a, b] = p.split('='); return a === 'run' ? S.script === b : S.ini[a] === TYP(a, b); });
  return false;
}
