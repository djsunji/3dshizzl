// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Szene, Zustand und Ansicht ein.
// Inhalt nach den EASA-Lernzielen 062 01 (Basic Radio Propagation Theory): Wellen, Modulation, Antennen.
const LESSONS = [
  { g: 'The wave' },
  { t: 'What a radio wave is', s: 'Two fields that travel together', labels: ['Electric field', 'Magnetic field', 'Direction of travel'],
    set: { mode: 'wav', view: 'cir' },
    b: `<p>An alternating current runs up and down in the left antenna. It creates two fields that leave the antenna together: the <b>electric field</b> (orange) and the <b>magnetic field</b> (blue).</p>
<ul><li>The two fields are at <b>right angles</b> to each other and to the direction of travel. They rise and fall together.</li><li>The wave needs no air. It travels through a vacuum at the <b>speed of light</b>: 300,000 km per second, or 162,000 NM per second.</li><li>When it meets the right antenna, it drives a small alternating current in it. That is reception.</li></ul>`,
    acts: [['view:cir', 'At an angle'], ['view:end', 'Look along the wave'], ['hf:0', 'Electric field only'], ['hf:1', 'Both fields']],
    x: 'Radio waves, light and X-rays are all electromagnetic waves and travel at the same speed: 3 × 10⁸ m/s. The electric and the magnetic field are perpendicular to each other and to the direction of propagation.',
    q: { q: 'How are the electric and the magnetic field of a radio wave arranged?', a: ['At right angles to each other and to the direction of travel', 'Parallel to each other, along the direction of travel', 'Parallel to each other, across the direction of travel', 'One follows a quarter wavelength behind the other'], c: 0, why: 'Both fields lie across the direction of travel and at 90° to each other. Far from the antenna they reach their peaks at the same place.' } },
  { t: 'Frequency and wavelength', s: 'λ = 300 / MHz', labels: ['One wavelength'],
    set: { mode: 'wav', view: 'all', f: 100, hf: false },
    b: `<p>The <b>frequency</b> counts how many waves pass per second. The <b>wavelength</b> λ is the length of one wave, here marked in pink at true scale. The speed is always the same, so more waves per second must be shorter ones.</p>
<ul><li><b>λ (m) = 300 / f (MHz)</b>. At 100 MHz one wave is 3 m long.</li><li>1 kHz is a thousand, 1 MHz a million and 1 GHz a billion cycles per second.</li><li>Look at the antennas: they get shorter together with the wave.</li></ul>`,
    acts: [['f:75', '75 MHz (marker)'], ['f:100', '100 MHz'], ['f:150', '150 MHz'], ['f:300', '300 MHz']],
    x: 'Work in metres and megahertz: 300 / 121.5 MHz = 2.47 m. For kilohertz use 300,000 / kHz: an NDB on 300 kHz has a wavelength of 1,000 m. For gigahertz use 30 / GHz to get centimetres.',
    q: { q: 'What is the wavelength of a signal of 150 MHz?', a: ['2 m', '0.5 m', '20 m', '45 m'], c: 0, why: 'λ = 300 / 150 = 2 m.' } },
  { t: 'Amplitude and phase', s: 'How strong, and where in the cycle', labels: ['Phase difference', 'Wave 1', 'Wave 2'],
    set: { mode: 'wav', view: 'all', two: true, dph: 90, hf: false },
    b: `<p>Both waves have the same frequency. The green one runs <b>90°</b> behind the orange one: that is their <b>phase difference</b>.</p>
<ul><li><b>Amplitude</b> is the greatest value of the wave, its strength. It has nothing to do with the frequency.</li><li><b>Phase</b> is the position within one cycle, from 0° to 360°. One whole wavelength is 360°.</li><li>At <b>180°</b> the waves are opposite. Added together, two equal waves cancel. At 0° or 360° they add up.</li></ul>`,
    acts: [['dph:0', 'In phase'], ['dph:90', '90°'], ['dph:180', '180°, opposite'], ['amp:50', 'Half the amplitude'], ['amp:100', 'Full amplitude']],
    x: 'Phase differences can only be compared between signals of the same frequency. VOR works this way: it compares the phase of two 30 Hz signals, and the difference is the radial.',
    q: { q: 'Two equal waves of the same frequency are 180° out of phase. What do you receive where both arrive?', a: ['Almost nothing, they cancel', 'Twice the amplitude', 'Twice the frequency', 'The same as one wave'], c: 0, why: 'A crest always meets a trough of the same height. The sum is zero. This also explains why reflections can make a signal fade.' } },
  { t: 'Polarisation', s: 'Antenna and wave must match', labels: ['Transmitting antenna', 'Receiving antenna', 'Received voltage'],
    set: { mode: 'wav', view: 'all', hf: false, f: 120 },
    b: `<p>The <b>polarisation</b> is the direction of the electric field. A vertical antenna sends a <b>vertically</b> polarised wave, a horizontal antenna a <b>horizontally</b> polarised one.</p>
<ul><li>The receiving antenna works best when it lies in the <b>same direction</b> as the electric field. Turn it and read the meter.</li><li>At 90° it receives <b>almost nothing</b>. Reflections leave a little in practice.</li><li><b>Vertical</b>: VHF radio, NDB, DME, transponder. <b>Horizontal</b>: VOR and ILS.</li></ul>`,
    acts: [['tilt:0', 'Receiver upright'], ['tilt:45', 'Turned 45°'], ['tilt:90', 'Turned 90°'], ['pol:h', 'Horizontal wave'], ['pol:v', 'Vertical wave']],
    x: 'Polarisation is always named after the electric field, never the magnetic one. A vertical aerial radiates vertical polarisation. That is why the VHF whips stand upright and the VOR antenna lies flat.',
    q: { q: 'A transmitting antenna is vertical. How is the wave polarised?', a: ['Vertically, the electric field is vertical', 'Horizontally, the electric field is horizontal', 'Vertically, the magnetic field is vertical', 'Circularly'], c: 0, why: 'The electric field is parallel to the antenna rod. The magnetic field is at right angles to it, so it is horizontal here.' } },
  { t: 'Circular polarisation', s: 'Why GPS uses it', labels: ['Electric field', 'Received voltage', 'Transmitting antenna'],
    set: { mode: 'wav', view: 'cir', pol: 'c', hf: false, f: 100 },
    b: `<p>Two crossed antennas are fed a <b>quarter of a cycle</b> apart. The electric field no longer swings, it <b>turns</b>. Along the way it looks like a corkscrew.</p>
<ul><li>One wavelength is one full turn.</li><li>A straight antenna receives it equally well in <b>every</b> position. It loses half of the power, so the voltage drops to 71 %.</li><li><b>GPS</b> satellites send right-hand circular waves. The aircraft may turn and bank, the signal stays.</li><li>Rain clutter: circular waves reflected by round drops come back turning the other way, and a radar can reject them.</li></ul>`,
    acts: [['view:end', 'Look along the wave'], ['view:cir', 'From the side'], ['tilt:0', 'Receiver upright'], ['tilt:90', 'Turned 90°']],
    x: 'Circular polarisation has two directions, right-hand and left-hand. A reflection reverses the direction. Some ground radars switch to circular polarisation to see less rain.',
    q: { q: 'What does the electric field do in a circularly polarised wave?', a: ['It rotates once per wavelength', 'It swings in one fixed plane', 'It points along the direction of travel', 'It disappears, only the magnetic field remains'], c: 0, why: 'The strength stays the same and the direction rotates: one turn per cycle, which is one wavelength along the path.' } },

  { g: 'How an antenna works' },
  { t: 'How the wave leaves the antenna', s: 'Field lines that close and drift away', labels: ['Field lines', 'Current'],
    set: { mode: 'dip', view: 'all' },
    b: `<p>This is a calculated cut through the field of a dipole. The current swings up and down in the rod. Follow one bundle of <b>field lines</b>: it grows out of the rod, bends round, <b>closes</b> to a loop and drifts away. It never returns.</p>
<ul><li>The colours change with every half wave: orange and blue point in opposite directions.</li><li>Straight up and down, along the rod, there are <b>no waves</b>. Sideways they are strongest.</li><li>With a steady direct current the field stays attached and nothing is radiated. Only <b>alternating</b> current makes a wave.</li></ul>`,
    acts: [['view:near', 'Close to the rod'], ['view:all', 'Whole field'], ['t:0', 'Current at its peak'], ['t:90', 'A quarter cycle later']],
    x: 'An antenna converts the current of a transmitter into a wave and a wave back into a current. The same antenna works equally well in both directions, with the same pattern.',
    q: { q: 'What must flow in an antenna so that it radiates?', a: ['A high-frequency alternating current', 'A strong direct current', 'No current, only a static voltage', 'A steady magnetic field'], c: 0, why: 'Only a changing current makes fields that detach. At low frequency an antenna of normal size radiates almost nothing.' } },
  { t: 'Why half a wavelength', s: 'The rod that resonates', labels: ['Current', 'Voltage', 'Length'],
    set: { mode: 'dip', view: 'near', iv: true, L: 0.5 },
    b: `<p>At <b>half a wavelength</b> the current just has time to run to the end and back in half a cycle. The rod <b>resonates</b>, like a swing pushed at the right moment, and takes in all the power.</p>
<ul><li>The <b>current</b> (yellow) is greatest in the middle and zero at the ends. The <b>voltage</b> (blue) is greatest at the ends.</li><li>Change the length: a rod that does not fit sends much of the power <b>back</b> to the transmitter.</li><li>In practice the rod is about 5 % shorter than λ/2, because the wave on the metal is a little slower.</li></ul>`,
    acts: [['L:20', 'Too short: 0.2 λ'], ['L:35', '0.35 λ'], ['L:50', 'Right: 0.5 λ'], ['L:70', 'Too long: 0.7 λ']],
    x: 'Half-wave dipole: length = λ/2 = 150 / f (MHz) in metres. For 120 MHz that is 1.25 m. Current maximum in the middle, voltage maximum at the ends.',
    q: { q: 'How long is a half-wave dipole for 120 MHz, without correction?', a: ['1.25 m', '2.5 m', '0.63 m', '5 m'], c: 0, why: 'λ = 300 / 120 = 2.5 m, half of it is 1.25 m.' } },
  { t: 'The radiation pattern', s: 'A doughnut without a hole', labels: ['Strongest', 'No radiation'],
    set: { mode: 'dip', view: 'pat', show: 'pat' },
    b: `<p>The coloured body is the <b>radiation pattern</b> of the dipole. The further it reaches from the centre, the stronger the antenna sends in that direction. Red is strongest.</p>
<ul><li>Seen from above it is a <b>circle</b>: the same all round. The antenna is <b>omnidirectional</b> in this plane.</li><li>Along the rod there is a <b>null</b>. An aircraft exactly above the antenna hears little.</li><li>A <b>polar diagram</b> is a cut through this body. You find it in the values card.</li><li>If the rod is longer than one wavelength, the pattern splits into several lobes.</li></ul>`,
    acts: [['view:top', 'From above'], ['view:pat', 'From the side'], ['L:50', 'Half a wave'], ['L:100', 'One wave'], ['L:150', '1.5 waves']],
    x: 'The pattern applies to sending and receiving. Gain means that an antenna concentrates the power in one direction. It does not create power: more in front means less elsewhere.',
    q: { q: 'In which direction does a vertical dipole radiate least?', a: ['Along its axis, straight up and down', 'To the north', 'Horizontally in all directions', 'At right angles to its axis'], c: 0, why: 'Seen from the end of the rod, the current has no sideways movement, so nothing is radiated that way.' } },
  { t: 'Quarter wave on metal', s: 'The antenna on the fuselage', labels: ['Metal surface', 'Mirror image', 'Quarter-wave rod'],
    set: { mode: 'dip', view: 'gnd', gnd: true, show: 'field' },
    b: `<p>Take away the lower half of the dipole and put the upper half on a <b>metal surface</b>. The metal acts as a mirror: the wave above it looks as if the second half were still there.</p>
<ul><li>The rod only needs a <b>quarter</b> of a wavelength. For 127 MHz that is 59 cm.</li><li>The metal is called the <b>ground plane</b>. On an aircraft it is the skin of the fuselage.</li><li>All the power goes into the upper half. Below the metal there is hardly any signal, so airliners carry antennas on <b>top and bottom</b>.</li></ul>`,
    acts: [['gnd:0', 'Whole dipole'], ['gnd:1', 'Quarter wave on metal'], ['show:pat', 'Radiation pattern'], ['show:field', 'Field lines']],
    x: 'Quarter-wave antenna: length = 75 / f (MHz) in metres. It needs a conducting surface. On a composite aircraft a metal mesh or foil under the skin does the job.',
    q: { q: 'Why can a VHF whip on a metal fuselage be only λ/4 long?', a: ['The metal skin replaces the missing half', 'VHF waves are shorter near metal', 'A shorter antenna always has a wider range', 'The radio doubles the frequency'], c: 0, why: 'The conducting surface reflects the wave and forms a mirror image of the rod. Together they behave like a half-wave dipole.' } },
  { t: 'How big must it be?', s: 'From 250 m to 8 mm', labels: ['Quarter wave', 'Person', 'Pencil'],
    set: { mode: 'size', view: 'all', sf: 127 },
    b: `<p>The golden rod is a <b>quarter wavelength</b> at true scale. Move through the bands: the lower the frequency, the bigger the antenna.</p>
<ul><li><b>NDB, 300 kHz</b>: 250 m. Real masts are much shorter and are tuned with coils. They waste a lot of power.</li><li><b>HF, 10 MHz</b>: 7.5 m, about as tall as the fin of an airliner.</li><li><b>VHF, 127 MHz</b>: 59 cm. <b>Transponder, 1090 MHz</b>: 7 cm.</li><li><b>Weather radar, 9.4 GHz</b>: 8 mm. Hundreds of such elements fit in the nose, and that makes a narrow beam.</li></ul>`,
    acts: [['sf:0.3', 'NDB'], ['sf:10', 'HF'], ['sf:127', 'VHF radio'], ['sf:332', 'Glide path'], ['sf:1090', 'Transponder'], ['sf:9375', 'Weather radar']],
    x: 'Bands, each ten times higher than the one before: LF 30 to 300 kHz, MF 300 kHz to 3 MHz, HF 3 to 30 MHz, VHF 30 to 300 MHz, UHF 300 MHz to 3 GHz, SHF 3 to 30 GHz. The glide path, DME, SSR and GPS are UHF.',
    q: { q: 'In which band does a DME on 1000 MHz work?', a: ['UHF', 'VHF', 'SHF', 'HF'], c: 0, why: 'UHF reaches from 300 MHz to 3 GHz. A DME works between 960 and 1215 MHz.' } },

  { g: 'Antennas with a direction' },
  { t: 'The loop antenna', s: 'Finding the direction by silence', labels: ['Loop', 'Transmitter', 'Received voltage'],
    set: { mode: 'typ', view: 'loop', type: 'loop', look: 'both', turn: 0 },
    b: `<p>Waves from a transmitter arrive from the right. The <b>loop</b> receives best when its <b>edge</b> points at the transmitter. The wave then reaches one side a moment before the other.</p>
<ul><li>Turned <b>90°</b>, both sides get the same signal at the same time. The two voltages cancel: the <b>null</b>.</li><li>The pattern is a <b>figure of eight</b> with two peaks and two nulls. The nulls are much sharper than the peaks, so they are used to find the direction.</li><li>Two nulls mean two possible directions. A <b>sense antenna</b> is added and turns the eight into a heart shape, a <b>cardioid</b>, with a single null.</li></ul>`,
    acts: [['turn:0', 'Edge to transmitter'], ['turn:45', 'Turned 45°'], ['turn:90', 'Null'], ['sense:1', 'Add sense antenna'], ['turn:180', 'Turned 180°'], ['sense:0', 'Loop only']],
    x: 'Loop alone: figure of eight, two nulls, 180° ambiguity. Loop plus sense antenna: cardioid, one null. A modern ADF has two fixed crossed loops and does the turning electronically.',
    q: { q: 'What is the sense antenna of an ADF for?', a: ['It removes the 180° ambiguity of the loop', 'It increases the range at night', 'It filters out static from thunderstorms', 'It measures the distance'], c: 0, why: 'The loop has two nulls. Combined with the omnidirectional sense antenna, the pattern is a cardioid with one null.' } },
  { t: 'Yagi: rods that help each other', s: 'Reflector and directors', labels: ['Reflector', 'Driven rod', 'Director'],
    set: { mode: 'typ', view: 'all', type: 'yagi', el: 3, look: 'wave' },
    b: `<p>Only <b>one</b> rod is connected to the transmitter. The others are driven by its wave and send it out again. Their length and distance are chosen so that the waves add up in <b>front</b> and cancel behind.</p>
<ul><li>The <b>reflector</b> behind is a little longer, the <b>directors</b> in front are a little shorter.</li><li>More directors make the beam narrower and the gain higher.</li><li>The body and the numbers are calculated from the currents in all the rods. The brighter a rod glows, the more current it carries.</li></ul>`,
    acts: [['el:1', 'Driven rod only'], ['el:2', 'With reflector'], ['el:3', '3 rods'], ['el:8', '8 rods'], ['look:wave', 'Waves only'], ['look:both', 'With pattern']],
    x: 'A directional antenna sends and receives mainly in one direction. TV aerials and many direction-finding antennas use this principle of coupled rods.',
    q: { q: 'What happens when directors are added to a Yagi antenna?', a: ['The beam gets narrower and the gain higher', 'The beam gets wider', 'The frequency doubles', 'The antenna becomes omnidirectional'], c: 0, why: 'Each director adds in phase to the front. The same power goes into a smaller angle.' } },
  { t: 'The dish and its beam', s: 'Diameter decides', labels: ['Feed horn', 'Parabolic reflector', 'Main beam', 'Side lobes'],
    set: { mode: 'typ', view: 'all', type: 'dish', D: 8, look: 'wave' },
    b: `<p>A small <b>feed horn</b> sits at the focus of a <b>parabolic reflector</b>. Every path from the horn to the dish and out to the front has the same length, so the waves leave as a <b>parallel</b> beam.</p>
<ul><li><b>Beamwidth ≈ 70 × λ / D</b> in degrees, measured where the power has dropped to half. A bigger dish or a shorter wave makes a narrower beam.</li><li>Around the main beam there are <b>side lobes</b>. They waste power and can bring false echoes.</li><li>The feed and its struts stand in the way and make the side lobes stronger.</li></ul>`,
    acts: [['D:4', 'D = 4 λ'], ['D:8', 'D = 8 λ'], ['D:20', 'D = 20 λ'], ['look:wave', 'Waves only'], ['look:pat', 'Pattern only'], ['look:both', 'Both']],
    x: 'The body is drawn in decibels, so the weak side lobes can be seen. Beamwidth in degrees = 70 × wavelength / diameter. X band at 3.2 cm with a 0.76 m antenna: about 3°.',
    q: { q: 'How can the beam of a radar be made narrower?', a: ['Larger antenna or higher frequency', 'Smaller antenna or higher frequency', 'Larger antenna or lower frequency', 'More transmitter power'], c: 0, why: 'Beamwidth = 70 λ / D. A larger diameter D or a shorter wavelength λ makes it smaller. Power changes the range, not the shape.' } },
  { t: 'The flat plate', s: 'The weather radar in the nose', labels: ['Slots', 'Main beam', 'Side lobes'],
    set: { mode: 'typ', view: 'all', type: 'plate', D: 8, look: 'both' },
    b: `<p>Behind the plate run hollow <b>waveguides</b>. Each of the many <b>slots</b> lets a little of the wave out, all in step. Together they form one flat wave front.</p>
<ul><li>Nothing stands in front of the plate, and the slots near the rim send less. So the <b>side lobes</b> are weaker than those of a dish.</li><li>More of the power ends up in the main beam.</li><li>The plate is flat and light. It fits into the radome and can swing quickly.</li></ul>`,
    acts: [['type:dish', 'Compare: dish'], ['type:plate', 'Flat plate'], ['look:pat', 'Pattern only'], ['look:both', 'With waves']],
    x: 'Advantages of the slotted flat plate over the parabolic dish, as asked in the exam: narrower beam for the size, less power in side lobes, less power needed, and a simpler and lighter construction.',
    q: { q: 'What is the main advantage of a slotted flat plate antenna over a parabolic dish?', a: ['Less power is lost in side lobes', 'It works at any frequency', 'It receives from all directions', 'It needs no waveguide'], c: 0, why: 'There is no feed in the beam, and the power of each slot is chosen. The side lobes are weaker and the main beam gets more power.' } },
  { t: 'The phased array', s: 'Steering without moving', labels: ['Elements', 'Beam direction'],
    set: { mode: 'typ', view: 'all', type: 'array', n: 8, steer: 0, look: 'wave' },
    b: `<p>Many small elements send the same signal. If they are all in step, the waves add up straight ahead. If each one starts a little <b>later</b> than its neighbour, the wave front is <b>tilted</b> and the beam points to the side.</p>
<ul><li>The colour of the elements shows their <b>phase</b>. Steer the beam and watch the colours shift.</li><li>Nothing turns. The beam can jump in a few millionths of a second.</li><li>More elements make a narrower beam. Far to the side the beam becomes wider and weaker.</li><li>Used in Mode S and military radars, satellite links and the SATCOM antenna on the roof.</li></ul>`,
    acts: [['steer:0', 'Straight ahead'], ['steer:30', '30° to the side'], ['steer:-50', '50° to the other side'], ['n:4', '4 elements'], ['n:16', '16 elements'], ['look:both', 'With pattern']],
    x: 'With elements half a wavelength apart, a phase step of 90° from one to the next steers the beam to 30°, because sin 30° = 90° / 180°.',
    q: { q: 'How does a phased array point its beam to the side?', a: ['By changing the phase between the elements', 'By turning the whole antenna', 'By changing the polarisation', 'By switching off half of the elements'], c: 0, why: 'A constant phase step from element to element tilts the common wave front.' } },
  { t: 'The patch antenna', s: 'Flat, light and looking at the sky', labels: ['Metal patch', 'Electric field'],
    set: { mode: 'typ', view: 'all', type: 'patch', look: 'both' },
    b: `<p>A small square of <b>metal</b> on an insulating plate, half a wavelength wide <b>inside</b> the plate, which makes it much smaller than in air. The cut corners make the field turn, so it receives <b>circular</b> waves.</p>
<ul><li>It covers almost the whole half of space above it: ideal for <b>GPS</b>, where satellites stand everywhere in the sky.</li><li>Below the antenna there is almost nothing. Signals reflected from the ground are weakened.</li><li>In a steep bank the wing or the fuselage can hide low satellites.</li></ul>`,
    acts: [['look:wave', 'The rotating field'], ['look:pat', 'Pattern only'], ['look:both', 'Both']],
    x: 'GPS antennas sit on top of the fuselage, near the front, away from other transmitters. The signal is very weak on arrival, weaker than the noise of the receiver, and is easy to jam.',
    q: { q: 'Why is a GPS antenna mounted on top of the fuselage?', a: ['It needs a free view of the sky', 'It is cooler there', 'The signal comes as a ground wave', 'It must be close to the VOR antenna'], c: 0, why: 'GPS signals travel in a straight line from the satellites. The fuselage would block them.' } },

  { g: 'Putting a message on the wave' },
  { t: 'The carrier and Morse', s: 'On and off is the simplest message', labels: ['Carrier', 'Morse key', 'Modulated wave'],
    set: { mode: 'mod', view: 'all', kind: 'key', side: 'tx' },
    b: `<p>A steady <b>carrier</b> says nothing. To carry a message, something about it has to change. The oldest way: switch it <b>on and off</b> with a key. This is called <b>keying</b>. Here the identifier ZUE.</p>
<ul><li>A receiver alone makes no sound from a keyed carrier. It adds a second frequency close by, the <b>BFO</b> (beat frequency oscillator). The difference between the two is an audible tone.</li><li>Some NDBs send their identifier like this. On the ADF you select BFO or TONE to hear it.</li></ul>`,
    acts: [['kind:cw', 'Carrier only'], ['kind:key', 'Morse'], ['side:rx', 'Receiver'], ['bfo:0', 'BFO off'], ['bfo:1', 'BFO on'], ['hear:1', 'Listen']],
    x: 'N0N A1A: NDB with a keyed carrier, BFO needed to hear the identifier. N0N A2A: the identifier is a keyed audio tone on the carrier, no BFO needed. During identification an A1A beacon interrupts its carrier and the needle may wander.',
    q: { q: 'An NDB is marked N0N A1A. What do you need to hear its identifier?', a: ['The BFO switched on', 'The BFO switched off', 'A second VHF receiver', 'Nothing, it is audible anyway'], c: 0, why: 'A1A is a carrier that is only switched on and off. It contains no tone, the BFO has to make one.' } },
  { t: 'Amplitude modulation', s: 'How your voice rides on VHF', labels: ['Voice', 'Carrier', 'Modulated wave', 'Audio'],
    set: { mode: 'mod', view: 'all', kind: 'am', src: 'voice', m: 0.8, side: 'tx' },
    b: `<p>Top: the <b>voice</b> from the microphone. Middle: the <b>carrier</b>. Bottom: the voice makes the carrier stronger and weaker. Its outline, the <b>envelope</b>, is a copy of the voice. The frequency of the carrier does not change.</p>
<ul><li>This is <b>AM</b>, used by all civil VHF radio (118 to 137 MHz).</li><li>In the receiver a <b>diode</b> keeps only one half of the wave and a <b>filter</b> smooths it. What remains is the voice.</li><li>AM is simple, and if two stations send at once you usually notice it: both are heard, with a whistle.</li></ul>`,
    acts: [['side:tx', 'Transmitter'], ['side:rx', 'Receiver'], ['src:tone', 'One tone'], ['src:voice', 'Voice'], ['hear:1', 'Listen']],
    x: 'VHF communication is A3E: amplitude modulation, double sideband, analogue, telephony. Modulation is the process of putting information on a carrier. Demodulation gets it back.',
    q: { q: 'What changes in the carrier with amplitude modulation?', a: ['Its strength', 'Its frequency', 'Its speed', 'Its polarisation'], c: 0, why: 'The amplitude follows the audio signal. The carrier frequency stays the same.' } },
  { t: 'Modulation depth', s: 'Too little, just right, too much', labels: ['Modulated wave', 'Envelope', 'Audio'],
    set: { mode: 'mod', view: 'wav', kind: 'am', src: 'tone', n1: 2, m: 0.7, side: 'tx' },
    b: `<p>The <b>modulation depth</b> tells how much the message changes the carrier. At 100 % the wave just touches zero.</p>
<ul><li><b>Too low</b>: the carrier arrives, but the voice is quiet.</li><li><b>Above 100 %</b>: the carrier is cut off in the troughs. The voice is <b>distorted</b>, and new frequencies appear beside the channel (red bars). This is <b>overmodulation</b>.</li><li>Do not shout into the microphone. Speak normally, close to it.</li></ul>`,
    acts: [['m:20', '20 %'], ['m:70', '70 %'], ['m:100', '100 %'], ['m:150', '150 %, too much'], ['side:rx', 'Receiver'], ['hear:1', 'Listen']],
    x: 'Depth of modulation = amplitude of the audio / amplitude of the carrier × 100 %. The ILS uses this idea: the difference in depth of modulation (DDM) of the 90 Hz and 150 Hz tones moves the needle.',
    q: { q: 'What happens when the modulation depth exceeds 100 %?', a: ['The signal is distorted and spreads into other channels', 'The range doubles', 'The carrier frequency rises', 'The voice becomes clearer'], c: 0, why: 'The carrier is cut off during part of the cycle. The envelope is no longer a copy of the voice, and extra frequencies are created.' } },
  { t: 'Sidebands and bandwidth', s: 'Where the message really sits', labels: ['Carrier line', 'Lower sideband', 'Upper sideband', '8.33 kHz channel'],
    set: { mode: 'mod', view: 'spec', kind: 'am', src: 'tone', n1: 4, m: 1, side: 'tx' },
    b: `<p>The bars show which frequencies are really in the signal. Besides the <b>carrier</b> in the middle there are two new ones: carrier <b>plus</b> tone and carrier <b>minus</b> tone. These are the <b>sidebands</b>.</p>
<ul><li>The higher the tone, the further out they lie. With a voice they become two mirror images.</li><li><b>Bandwidth = 2 × highest audio frequency</b>. Speech up to 3 kHz needs 6 kHz.</li><li>It fits into an <b>8.33 kHz</b> channel, the green range. The older spacing was 25 kHz, so three channels now fit where there was one.</li><li>Even at 100 % depth the two sidebands hold only a <b>third</b> of the power.</li></ul>`,
    acts: [['tone:1', 'Low tone 0.5 kHz'], ['tone:4', '2 kHz'], ['tone:6', 'High tone 3 kHz'], ['src:voice', 'Voice'], ['src:tone', 'Tone']],
    x: 'A carrier of 1000 kHz with a 2 kHz tone contains 998, 1000 and 1002 kHz. Both sidebands carry the same information. The carrier itself carries none.',
    q: { q: 'A carrier of 500 kHz is amplitude modulated with a 2 kHz tone. What is the bandwidth?', a: ['4 kHz', '2 kHz', '500 kHz', '502 kHz'], c: 0, why: 'The sidebands lie at 498 and 502 kHz. The distance between them is 4 kHz, twice the tone.' } },
  { t: 'Single sideband', s: 'HF saves power and space', labels: ['Upper sideband', 'Audio', 'Modulated wave'],
    set: { mode: 'mod', view: 'all', kind: 'ssb', src: 'tone', n1: 4, m: 1, side: 'tx' },
    b: `<p>Both sidebands say the same, and the carrier says nothing. So leave out the <b>carrier</b> and one <b>sideband</b> and put all the power into the other. That is <b>SSB</b>.</p>
<ul><li>It needs <b>half the bandwidth</b> and reaches further with the same power. This matters on the crowded HF bands.</li><li>If nobody speaks, nothing is sent.</li><li>The receiver has to <b>add the missing carrier</b>. If it is slightly off, all the voices sound too high or too low.</li><li>Aviation HF uses the <b>upper</b> sideband (USB).</li></ul>`,
    acts: [['side:tx', 'Transmitter'], ['side:rx', 'Receiver'], ['src:voice', 'Voice'], ['off:1', 'Slightly off tune'], ['off:0', 'On tune'], ['hear:1', 'Listen']],
    x: 'HF two-way communication and VOLMET on HF use SSB, class J3E. Advantages: less power needed, less bandwidth, better signal-to-noise ratio. If the HF set is in AM mode, an SSB station sounds like Donald Duck.',
    q: { q: 'What is an advantage of SSB over double sideband AM?', a: ['Half the bandwidth and all the power in the message', 'It needs no receiver tuning', 'It is free of static', 'It works without an antenna tuner'], c: 0, why: 'The carrier and one sideband are left out. The power goes into the remaining sideband, which holds the full message.' } },
  { t: 'Frequency modulation', s: 'The height stays, the spacing changes', labels: ['Modulated wave', 'Audio'],
    set: { mode: 'mod', view: 'all', kind: 'fm', src: 'tone', n1: 1, dev: 8, side: 'tx' },
    b: `<p>With <b>FM</b> the strength of the wave stays the same. The message changes its <b>frequency</b>: where the tone is high, the waves are closer together.</p>
<ul><li>Lightning and other disturbances mostly change the <b>strength</b>. An FM receiver ignores it, so FM sounds cleaner.</li><li>The price is <b>bandwidth</b>. Look at the spectrum: many sidebands instead of two.</li><li>In the aircraft: the <b>radio altimeter</b> sweeps its frequency, and one of the two VOR signals is FM.</li></ul>`,
    acts: [['dev:3', 'Small swing'], ['dev:8', 'Large swing'], ['src:voice', 'Voice'], ['src:tone', 'Tone'], ['kind:am', 'Compare: AM'], ['kind:fm', 'FM']],
    x: 'AM: amplitude varies, frequency constant. FM: frequency varies, amplitude constant. FM has less static but needs a wider channel. A conventional VOR uses both: the reference phase is FM, the variable phase AM.',
    q: { q: 'Why is FM less disturbed by static than AM?', a: ['Static mostly changes the amplitude, which FM ignores', 'FM always uses more power', 'FM waves travel faster', 'FM uses vertical polarisation'], c: 0, why: 'The information is in the frequency. The receiver can cut off changes in strength.' } },
  { t: 'Pulses', s: 'Short, strong and then silent', labels: ['Trigger', 'Modulated wave'],
    set: { mode: 'mod', view: 'all', kind: 'pulse', pw: 10, prf: 2, side: 'tx' },
    b: `<p>With <b>pulse modulation</b> the carrier is sent in short bursts. In between the receiver listens. Radar, DME and the transponder work like this.</p>
<ul><li><b>Pulse length</b>: how long each burst lasts. <b>PRF</b> (pulse repetition frequency): how many bursts per second.</li><li>The <b>peak power</b> can be high while the <b>average power</b> stays low. A pulse of 1 µs, 1,000 times a second, at 10 kW gives an average of 10 W.</li><li><b>Shorter</b> pulses need more <b>bandwidth</b>. Watch the spectrum spread.</li></ul>`,
    acts: [['pw:5', 'Short pulses'], ['pw:10', 'Medium'], ['pw:40', 'Long pulses'], ['prf:4', 'More per second'], ['prf:2', 'Fewer']],
    x: 'Average power = peak power × pulse length × PRF. A long pulse carries more energy and reaches further. A short pulse separates targets better.',
    q: { q: 'A radar sends pulses of 2 µs with 20 kW peak power, 500 times per second. What is the average power?', a: ['20 W', '20 kW', '200 W', '2 kW'], c: 0, why: '20,000 W × 0.000002 s × 500 = 20 W.' } },
  { t: 'Phase modulation', s: 'Zeros and ones for GPS', labels: ['Data bits', 'Modulated wave'],
    set: { mode: 'mod', view: 'wav', kind: 'psk', side: 'tx' },
    b: `<p>Look closely at the lower wave: strength and frequency stay the same, but at each change between <b>0 and 1</b> it jumps by <b>half a cycle</b>, 180°. The message sits in the <b>phase</b>.</p>
<ul><li><b>GPS</b> sends its code this way, over a million changes per second. The receiver compares it with its own copy and measures the delay.</li><li>Phase modulation still works when the signal is weaker than the noise.</li><li>SATCOM and modern data links use the same idea with more steps.</li></ul>`,
    acts: [['kind:psk', 'Phase'], ['kind:fm', 'Compare: FM'], ['kind:am', 'Compare: AM'], ['view:spec', 'Spectrum'], ['view:wav', 'Waves']],
    x: 'Three things about a carrier can be changed: amplitude, frequency and phase. Pulse modulation switches it on and off. GNSS uses phase modulation: 0 and 1 differ by 180°.',
    q: { q: 'Which modulation do GPS satellites use?', a: ['Phase modulation', 'Amplitude modulation', 'Single sideband', 'Pulse modulation'], c: 0, why: 'The code and the navigation message shift the phase of the L1 carrier by 180°.' } },
  { t: 'A3E, J3E and the others', s: 'Three signs for each signal', labels: ['Modulated wave'],
    set: { mode: 'mod', view: 'wav', kind: 'am', src: 'voice', m: 0.8, side: 'tx' },
    b: `<p>Every type of transmission has a code of three signs: how the <b>carrier</b> is modulated, what kind of <b>signal</b> modulates it, and what <b>information</b> it carries. Here <b>A3E</b>: AM, one analogue channel, speech.</p>
<ul><li><b>First sign</b>: N no modulation, A double sideband AM, J single sideband with suppressed carrier, F frequency, G phase, P pulses.</li><li><b>Second sign</b>: 0 none, 1 digital without a tone, 2 digital with a tone, 3 analogue.</li><li><b>Third sign</b>: N nothing, A Morse for the ear, D data, E speech.</li></ul>`,
    acts: [['kind:cw', 'N0N: carrier'], ['kind:key', 'A1A: Morse'], ['kind:am', 'A3E: VHF voice'], ['kind:ssb', 'J3E: HF voice'], ['kind:fm', 'F3E: FM voice'], ['kind:pulse', 'P0N: pulses']],
    x: 'Learn these: VHF voice A3E, HF voice J3E, NDB N0N A1A or N0N A2A, DME P0N, ILS A8W. In A8W the 8 means several analogue channels and the W a combination, here guidance tones and identifier.',
    q: { q: 'What is the emission class of HF voice in aviation?', a: ['J3E', 'A3E', 'N0N A1A', 'P0N'], c: 0, why: 'J: single sideband, suppressed carrier. 3: one analogue channel. E: telephony.' } },

  { g: 'On the aircraft' },
  { t: 'Antennas of the A321neo', s: 'More than 20 of them', labels: ['VHF 1', 'VOR', 'HF', 'Weather radar', 'GPS', 'Radio altimeter'],
    set: { mode: 'ac', view: 'all', plane: 'a321', ant: '' },
    b: `<p>Each ring marks an antenna: orange for <b>communication</b>, blue for <b>navigation</b>, green for <b>surveillance</b>. Tap one to fly there and see its pattern.</p>
<ul><li>The place follows from the job. <b>Satellites</b>: on top. <b>Radio altimeter</b> and <b>marker</b>: below, looking down. <b>Weather radar</b> and <b>ILS</b>: in the nose, looking ahead.</li><li>The three <b>VHF</b> blades sit far apart so that one does not drown out the other.</li><li>The transponder has one antenna on top and one below. In a turn one of them always sees the radar.</li></ul>`,
    acts: [['ant:vhf1', 'VHF 1'], ['ant:gps', 'GPS'], ['ant:wxr', 'Weather radar'], ['ant:ra', 'Radio altimeter'], ['ant:vor', 'VOR'], ['view:low', 'From below']],
    x: 'Vertical blades and whips: VHF, DME, transponder. Horizontal: VOR, localizer, glide path. Flat on top: GPS. Flat below: radio altimeter. Ice, dirt or fresh paint on an antenna can weaken the signal.',
    q: { q: 'Why does an airliner carry a transponder antenna both on top and below?', a: ['So that the aircraft does not hide itself from the radar', 'One is for Mode A and one for Mode C', 'The upper one is a spare', 'To double the transmitter power'], c: 0, why: 'The fuselage and wings block the waves. In a turn or directly above other aircraft, one of the two always has a clear view.' } },
  { t: 'HF: hidden in the fin', s: 'When a quarter wave is too long', labels: ['HF'],
    set: { mode: 'ac', view: 'one', plane: 'a321', ant: 'hf' },
    b: `<p>HF works between 2 and 30 MHz. A quarter wave would be 2.5 to 37 m, too much for a blade. So the <b>leading edge of the fin</b> becomes the antenna: a slot there feeds the metal around it.</p>
<ul><li>An <b>antenna coupler</b> adjusts it to each new frequency with coils and capacitors. During this you hear a tone, for a few seconds.</li><li>Older aircraft carried a long wire from the cabin roof to the fin.</li><li>HF transmits with several hundred watts. Never use it on the ground while people are near the tail or the aircraft is being <b>refuelled</b>.</li></ul>`,
    acts: [['ant:hf', 'HF antenna'], ['ant:vhf1', 'Compare: VHF'], ['size:10', 'A quarter wave of HF']],
    x: 'If the wave is too long for the aircraft, the antenna is made shorter and tuned electrically. It works, but with less efficiency. The ADF loop goes even further: a coil on a ferrite core picks up a wave of about 1,000 m.',
    q: { q: 'Why does an HF radio need an antenna coupler?', a: ['The fixed antenna must be matched to each frequency', 'To change from USB to LSB', 'To connect the headset', 'To encrypt the signal'], c: 0, why: 'The length of the antenna does not fit most HF frequencies. The coupler cancels the mismatch so that the power is radiated and not reflected.' } },
  { t: 'The same jobs on a Cessna 172', s: 'Read the antennas on the walk-round', labels: ['COM 1', 'VOR and localizer', 'GPS', 'Transponder', 'ELT'],
    set: { mode: 'ac', view: 'all', plane: 'c172', ant: '' },
    b: `<p>On a light aircraft the antennas stand in the open. With what you now know, you can name each one.</p>
<ul><li>Two <b>upright rods</b> on the roof: <b>COM</b>. VHF radio, vertical, a quarter wave.</li><li>A <b>V lying flat</b> on the fin: <b>VOR and localizer</b>, horizontal.</li><li>A small <b>blade below</b>: the <b>transponder</b>. Only 7 cm, because of the high frequency.</li><li>A <b>flat button</b> on the roof: <b>GPS</b>. A rod behind the cabin: the <b>ELT</b>.</li></ul>`,
    acts: [['ant:com1', 'COM 1'], ['ant:vorc', 'VOR and localizer'], ['ant:xpdr', 'Transponder'], ['ant:gpsc', 'GPS'], ['ant:elt', 'ELT'], ['plane:c172', 'Whole aircraft']],
    x: 'Look at the direction and the size: upright means vertical polarisation, flat means horizontal, short means high frequency. During the walk-round check that all antennas are fixed and undamaged.',
    q: { q: 'You see two rods forming a flat V on the fin. What is it?', a: ['The VOR and localizer antenna', 'The transponder antenna', 'The VHF radio antenna', 'The GPS antenna'], c: 0, why: 'VOR and localizer waves are horizontally polarised, so the antenna lies flat. The V shape avoids blind directions.' } },
];
let LES = null;
function buildLessons() {
  LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'antennen', open(k) { openLesson(k); }, act, isActive });
}
function openLesson(k) {
  const l = LESSONS.filter(x => x.t)[k], s = l.set; Object.assign(S, S0); hush(); S.t = 0; lap = 0; S.play = true;
  for (const q in s) if (q !== 'mode' && q !== 'view') S[q] = s[q]; setMode(s.mode, s.view, true); syncUi();
}
