// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Bild, Flug und Ansicht ein (Befehle siehe 55-ablauf.js).
// Inhalt nach EASA-Lernzielen 022 (AHRS, Kreisel, Trägheitsplattformen), Garmin G1000 Pilot's Guide, FAA SAFO 14004, CASA AWB 34-019 und Analog Devices (iMEMS).
const LESSONS = [
  { g: 'From rotor to chip' },
  { t: 'What an AHRS is', s: 'One box for attitude and heading', set: 'scn:weave,full|xray:1|view:behind', labels: ['AHRS', 'Magnetometer', 'GPS antenna', 'Air data computer', 'Display'],
    b: `<p>The DA42 is made of glass. The pink box is the <b>AHRS</b>, the Attitude and Heading Reference System. It feels every movement and sends <b>pitch, bank and heading</b> to the display.</p>
<ul><li>Inside are three gyros and three accelerometers, all on tiny chips.</li><li>The <b>magnetometer</b> sits far out in the wing, away from iron and electric current.</li><li>GPS and air data help the computer.</li><li>No rotor, no suction pump, no toppling.</li></ul>`,
    acts: [['xray:1', 'Look inside'], ['xray:0', 'Outside'], ['view:inside', "Pilot's seat"], ['view:behind', 'From behind']],
    x: 'AHRS outputs: pitch, bank, magnetic heading, rates of turn and accelerations. They feed the PFD, the autopilot and the flight director. Combined with an air data computer it is called ADAHRS.',
    q: { q: 'What does an AHRS replace?', a: ['The mechanical attitude and directional gyros', 'The altimeter and the airspeed indicator', 'The GPS receiver', 'The standby compass'], c: 0, why: 'It gives attitude and heading from solid state sensors instead of spinning rotors.' } },
  { t: 'Three generations of gyros', s: 'Rotor, light, silicon', set: 'gens:|view:over', labels: ['Spinning gyro', 'Ring laser gyro', 'MEMS gyro'],
    b: `<p>All three measure turning, and all three are drawn at the <b>same scale</b>. The coin shows how small the chip on the right is.</p>
<ul><li><b>Spinning gyro:</b> a heavy rotor keeps its direction in space.</li><li><b>Ring laser gyro:</b> two light beams run round in opposite directions. Turning changes their frequency.</li><li><b>MEMS gyro:</b> a tiny mass swings and is pushed sideways when the chip turns.</li></ul>`,
    acts: [['view:chip', 'Go to the chip'], ['view:over', 'All three']],
    x: 'Spinning gyro: rigidity and precession. Ring laser gyro: frequency difference of two beams (Sagnac effect). MEMS gyro: Coriolis force on a vibrating mass. MEMS is the lightest and cheapest, but it drifts most.',
    q: { q: 'Which gyro has no rotating mass and works with the Coriolis force?', a: ['The MEMS gyro', 'The ring laser gyro', 'The directional gyro', 'The rate gyro of a turn indicator'], c: 0, why: 'MEMS stands for micro electro-mechanical system. Its mass vibrates instead of rotating.' } },
  { t: 'A push from the side', s: 'Coriolis on a turntable', set: 'disc:free,40|view:over', labels: ['Ball'],
    b: `<p>A ball rolls outwards over a turning table without friction. Seen from the room its path is <b>straight</b> (green). The table turns away under it, so on the table the path is <b>curved</b> (pink).</p>
<ul><li>Now put the ball in a groove. It must turn with the table.</li><li>The wall has to push it sideways: that is the <b>Coriolis</b> effect (orange).</li><li>Faster turning gives a larger push. No turning, no push.</li></ul>`,
    acts: [['disc:free,40', 'Free ball'], ['disc:groove,40', 'In a groove'], ['disc:groove,80', 'Turn faster'], ['disc:groove,0', 'No turning'], ['view:ride', 'Ride along']],
    x: 'Coriolis acceleration = 2 × turn rate × speed of the mass. It acts at right angles to the motion and is proportional to the turn rate. That makes it useful for measuring.',
    q: { q: 'The turn rate doubles and the mass moves as fast as before. The Coriolis force', a: ['doubles', 'stays the same', 'is halved', 'becomes four times as large'], c: 0, why: 'Force per mass = 2 × Ω × v. It is proportional to the turn rate Ω.' } },
  { g: 'Inside the chip' },
  { t: 'The mass that swings', s: 'Driven thousands of times per second', set: 'chip:rate,0|chip:push,0|chip:sec,0|view:over', labels: ['Moving mass', 'Drive combs', 'Sense frame'],
    b: `<p>This is the chip, enlarged many thousand times. Two blue <b>masses</b> hang on thin silicon springs. Electric combs pull them back and forth, always in <b>opposite directions</b>, like a tuning fork.</p>
<ul><li>The blue arrows show the speed. It is highest in the middle.</li><li>In reality they swing several thousand times per second and move only a few thousandths of a millimetre.</li><li>The chip does not turn, so nothing else happens: the yellow frames stand still.</li></ul>`,
    acts: [['view:side', 'From the side'], ['view:over', 'Whole chip'], ['slow:0.5', 'Slow motion'], ['slow:1', 'Normal speed']],
    x: 'A Coriolis force needs a moving mass. A spinning gyro moves its mass in a circle, a MEMS gyro moves it back and forth.',
    q: { q: 'Why must the mass in a MEMS gyro vibrate all the time?', a: ['Without speed there is no Coriolis force', 'To keep the chip warm', 'To save electric power', 'To hold its direction in space'], c: 0, why: 'The force is 2 × Ω × v. With v = 0 turning would have no effect.' } },
  { t: 'Turn the chip', s: 'The frames start to move', set: 'chip:rate,30|chip:push,0|view:over', labels: ['Coriolis force', 'Sense frame'],
    b: `<p>Now the chip turns. The moving masses are pushed <b>sideways</b> (orange) and take the yellow <b>sense frames</b> with them.</p>
<ul><li>The masses move in opposite directions, so the frames also swing <b>opposite</b> to each other.</li><li>Twice the turn rate, twice the swing.</li><li>Turn the other way, and the signal is upside down against the drive. So the chip also knows the direction.</li></ul>`,
    acts: [['chip:rate,0', 'No turning'], ['chip:rate,15', 'Slow turn'], ['chip:rate,30', 'Right, 30°/s'], ['chip:rate,-30', 'Left, 30°/s'], ['view:ride', 'Ride along']],
    x: 'The swing of the sense frame is proportional to the rate of turn. Its phase against the drive gives the direction of turn.',
    q: { q: 'What is proportional to the turn rate in a vibrating gyro?', a: ['The sideways swing of the sense frame', 'The drive frequency', 'The length of the springs', 'The mass of the chip'], c: 0, why: 'The Coriolis force grows with the turn rate, and with it the sideways swing.' } },
  { t: 'Reading the movement', s: 'Fingers and capacitance', set: 'chip:rate,30|chip:push,0|view:fingers', labels: ['Fixed fingers', 'Moving fingers'],
    b: `<p>How can such a tiny movement be measured? Each yellow <b>finger</b> of the frame sits between a red and a green one that are fixed. Together they form two small <b>capacitors</b>.</p>
<ul><li>The finger moves towards red: that capacitance grows, the other shrinks.</li><li>Electronics on the chip compare the two.</li><li>One well-known sensor detects a movement of 0.000 016 nanometres, far less than the size of an atom.</li></ul>`,
    acts: [['chip:rate,60', 'Turn faster'], ['chip:rate,0', 'No turning'], ['view:fingers', 'Close to the fingers'], ['view:over', 'Whole chip']],
    x: 'MEMS sensors measure the movement of the mass by a change of capacitance between fixed and moving electrodes. The result is an electric signal, then a digital number.',
    q: { q: 'How is the movement in most MEMS gyros detected?', a: ['By a change of electrical capacitance', 'By a light beam and a mirror', 'By a potentiometer', 'By the current of the drive'], c: 0, why: 'The gap between the fingers changes, and with it the capacitance.' } },
  { t: 'Why there are two masses', s: 'Shocks cancel out', set: 'chip:rate,0|chip:push,2|view:over', labels: ['Sense frame'],
    b: `<p>A landing or turbulence <b>pushes</b> the whole chip sideways. Both frames move the <b>same way</b>. The chip only takes the <b>difference</b> of the two, and that stays zero.</p>
<ul><li>Turning moves the frames in opposite directions: the difference is large.</li><li>Try both together. The push appears only in the lowest trace.</li></ul>`,
    acts: [['chip:rate,0|chip:push,2', 'Only a push'], ['chip:rate,30|chip:push,0', 'Only turning'], ['chip:rate,30|chip:push,2', 'Both together']],
    x: 'Two masses in antiphase form a tuning fork. Linear acceleration acts on both alike and is cancelled. Turning acts in opposite directions and is added.',
    q: { q: 'Why does a tuning-fork gyro use two masses in opposite motion?', a: ['Linear shocks act on both and cancel out', 'To double the electric power', 'One is a spare for the other', 'One measures bank, the other pitch'], c: 0, why: 'Only the difference counts, and a common push has no difference.' } },
  { t: 'Rate, not angle', s: 'Three gyros at right angles', set: 'box:roll|view:over', labels: ['Roll gyro', 'Pitch gyro', 'Yaw gyro', 'Computer'],
    b: `<p>The AHRS box is open and shakes about one axis. <b>One gyro per axis</b> feels it. The gyro that lights up measures how <b>fast</b> the box turns, not how far.</p>
<ul><li>The computer adds up the rate over time: 3°/s for 20 s makes 60°.</li><li>There is no gimbal. The sensors are fixed to the box and the box to the aircraft: <b>strapdown</b>.</li><li>So the box must sit exactly in line with the axes of the aircraft.</li></ul>`,
    acts: [['box:roll', 'Roll'], ['box:pitch', 'Pitch'], ['box:yaw', 'Yaw'], ['view:gyros', 'Close to the gyros'], ['view:over', 'Whole box']],
    x: 'Strapdown: three rate gyros and three accelerometers are fixed to the aircraft axes. Attitude comes from integrating the rates by computer. Mechanical platforms with gimbals are not needed.',
    q: { q: 'The bank angle in an AHRS comes from', a: ['adding up the roll rate over time', 'the angle of a gimbal', 'the direction of a spinning rotor', 'the airspeed alone'], c: 0, why: 'The gyro gives degrees per second. The computer integrates it to degrees.' } },
  { t: 'The accelerometer', s: 'A mass on springs', set: 'acce:0.2|view:over', labels: ['Tilted', 'Accelerating'],
    b: `<p>Two equal <b>accelerometers</b>. In each one a mass hangs on springs. The left one is <b>tilted</b> nose up and stands still. The right one is level but <b>accelerates</b> to the right.</p>
<ul><li>In both the mass moves back by the same distance.</li><li>Both give exactly the same signal.</li><li>The sensor cannot tell gravity from acceleration. Remember this for the take-off.</li></ul>`,
    acts: [['acce:0', 'Level, at rest'], ['acce:0.1', '0.1 g'], ['acce:0.2', '0.2 g'], ['acce:0.35', '0.35 g']],
    x: 'An accelerometer measures gravity and acceleration together (specific force). At rest it shows the tilt. While accelerating it shows a false tilt.',
    q: { q: 'An accelerometer along the aircraft axis shows the same value in two cases. Which?', a: ['Nose-up at rest, and level while accelerating', 'Bank to the left and to the right', 'Climb and descent at constant speed', 'High and low altitude'], c: 0, why: 'In both cases the mass is pushed towards the tail.' } },
  { g: 'Where the errors come from' },
  { t: 'Bias becomes drift', s: 'A small error, added up', set: 'fan:bias|view:over', labels: [],
    b: `<p>These are 48 equal gyros in an aircraft that flies <b>exactly straight</b>. Each shows a rate that is a little wrong, the <b>bias</b>. The computer adds it up, minute by minute, and the needles run away together.</p>
<ul><li>30° per hour gives 30° of error after one hour.</li><li>The error grows evenly with time: this is <b>drift</b>.</li><li>In the aircraft it looks like a slow bank that is not there.</li></ul>`,
    acts: [['fan:bias', 'One hour, 48 gyros'], ['scn:hour,gyro|grade:ahrs|view:behind', 'In flight, AHRS grade'], ['scn:hour,gyro|grade:phone|view:behind', 'In flight, phone grade']],
    x: 'Drift = bias × time. A constant rate error becomes an angle error that grows with time. This is why gyros alone are good for seconds and minutes, not for hours.',
    q: { q: 'A gyro has a bias of 12°/h. How large is the angle error after 20 minutes without correction?', a: ['4°', '12°', '0.6°', '240°'], c: 0, why: '12°/h × 1/3 h = 4°.' } },
  { t: 'Noise', s: 'Why the needles spread', set: 'fan:noise|view:over', labels: [],
    b: `<p>Now the gyros have no bias, only <b>noise</b>. Each reading is a little too high or too low by chance. The needles do not run off together, they <b>spread out</b>.</p>
<ul><li>The average stays right, a single gyro does not.</li><li>The spread grows fast at first, then more slowly: with the square root of time.</li><li>Real gyros have both, bias and noise.</li></ul>`,
    acts: [['fan:noise', 'Noise only'], ['fan:bias', 'Bias only'], ['fan:both', 'Both']],
    x: 'Bias can be measured and taken out. Noise is random and cannot be predicted. Even a perfectly calibrated gyro needs a reference in the long run.',
    q: { q: 'Which gyro error cannot be removed by calibration?', a: ['Random noise', 'A constant bias', 'A known temperature error', 'A known scale error'], c: 0, why: 'Only errors that repeat themselves can be written into a table.' } },
  { t: 'Cold start', s: 'Temperature changes the bias', set: 'fan:cold|view:over', labels: [],
    b: `<p>A cold winter morning, minus 20 °C. While the box warms up, the silicon and its springs change, and the <b>bias changes</b> with them. The needles run off in a curve.</p>
<ul><li>The maker measures each unit from cold to hot and stores a <b>table</b>.</li><li>The box measures its own temperature and corrects the gyros.</li><li>Outside the approved range the AHRS may not align, or may show a red X.</li></ul>`,
    acts: [['fan:cold', 'Without a table'], ['fan:cal', 'With the table'], ['fan:both', 'Constant temperature']],
    x: 'MEMS gyros are sensitive to temperature. AHRS units are calibrated over temperature at the factory. In very cold weather allow time for warming up.',
    q: { q: 'What does an AHRS do against the temperature error of its gyros?', a: ['It corrects them with a table stored in the unit', 'It switches to the standby horizon', 'It spins the rotor faster', 'It uses the outside air temperature'], c: 0, why: 'Each unit is measured over temperature, and the correction is stored.' } },
  { t: 'Too coarse to find north', s: 'Why it needs a magnetometer', set: 'north:47|view:over', labels: ['Laser gyro', 'Better MEMS', 'MEMS gyro'],
    b: `<p>The Earth turns 15° per hour. A very good gyro can feel this and work out <b>true north</b> by itself. The orange fan shows how far each gyro can be wrong.</p>
<ul><li><b>Laser gyro, 0.01°/h:</b> a small fraction of a degree. That is how an IRS aligns.</li><li><b>MEMS gyro, 10°/h:</b> its own error is as large as the signal. North is a guess.</li><li>Further north the useful part of the Earth rate gets smaller.</li></ul>`,
    acts: [['north:0', 'Equator'], ['north:47', '47° north'], ['north:70', '70° north'], ['view:above', 'From above'], ['view:over', 'From the side']],
    x: 'An IRS finds true north by gyrocompassing. An AHRS with MEMS gyros cannot. It takes its heading from a magnetometer, so it shows magnetic heading.',
    q: { q: 'Why does a typical AHRS need a magnetometer?', a: ['Its gyros are too inaccurate to sense the rotation of the Earth', 'Its gyros do not measure yaw', 'GPS does not work in the north', 'It must measure variation'], c: 0, why: 'The drift is about as large as the Earth rate of 15°/h, so north cannot be found from it.' } },
  { g: 'Mixing the sensors' },
  { t: 'Accelerometers alone', s: 'No drift, but nervous', set: 'scn:bumps,acc|view:behind', labels: ['Shown attitude'],
    b: `<p>In smooth air the accelerometers know where <b>down</b> is, and they never drift. So why not use only them? Watch the pink aircraft in <b>turbulence</b>.</p>
<ul><li>Every gust is an acceleration. The shown attitude jumps about.</li><li>Gyros do not care about gusts, they stay calm.</li><li>But the gyros lose the way over time.</li></ul>`,
    acts: [['scn:bumps,acc', 'Accelerometers only'], ['scn:bumps,gyro', 'Gyros only'], ['scn:bumps,full', 'AHRS'], ['view:inside', "Pilot's seat"], ['view:behind', 'From behind']],
    x: 'Gyros: smooth and quick, but they drift. Accelerometers: no drift, but disturbed by every acceleration. One is good for the short term, the other for the long term.',
    q: { q: 'Which statement about the sensors of an AHRS is right?', a: ['Gyros are good in the short term, accelerometers in the long term', 'Accelerometers are good in the short term, gyros in the long term', 'Both drift in the same way', 'Neither is affected by turbulence'], c: 0, why: 'Gyros drift slowly. Accelerometers are noisy but do not drift.' } },
  { t: 'The lie in the turn', s: 'Accelerometers feel no bank', set: 'scn:turn,acc|up:1|view:behind', labels: ['Real up', 'Up as felt', 'Shown attitude'],
    b: `<p>A clean turn with 30° of bank. Gravity and the turn add up and press you <b>straight into the seat</b>. The yellow arrow is what the accelerometers feel as up. It points along the fin.</p>
<ul><li>So the accelerometers report <b>wings level</b>, although the aircraft banks 30°.</li><li>A coffee cup and your inner ear make the same mistake.</li><li>The gyros noticed the roll into the turn.</li></ul>`,
    acts: [['scn:turn,acc|up:1', 'Accelerometers only'], ['scn:turn,gyro|up:1', 'Gyros only'], ['scn:turn,full|up:1', 'AHRS'], ['view:inside', "Pilot's seat"], ['view:behind', 'From behind']],
    x: 'In a coordinated turn the apparent vertical lies along the normal axis of the aircraft. Accelerometers alone would show no bank.',
    q: { q: 'What would accelerometers alone show in a coordinated 30° banked turn?', a: ['Wings level', '30° of bank', '60° of bank', '30° nose-up'], c: 0, why: 'The resultant of weight and centrifugal force points straight through the cabin floor.' } },
  { t: 'Best of both', s: 'The filter', set: 'scn:hour,fuse|view:behind', labels: ['Shown attitude'],
    b: `<p>The computer <b>mixes</b> them. It follows the gyros from moment to moment. At the same time it leads the result back to the accelerometers, very slowly. One hour passes here in one minute.</p>
<ul><li>The bumps are too short to do harm.</li><li>The drift is too slow to get away.</li><li>Compare with the gyros alone: after an hour the wings seem to hang.</li></ul>`,
    acts: [['scn:hour,fuse', 'Mixed'], ['scn:hour,gyro', 'Gyros only'], ['scn:bumps,fuse', 'Mixed, in turbulence']],
    x: 'Sensor fusion, usually a Kalman filter: gyros give the quick changes, accelerometers and magnetometer slowly correct the drift. The filter also estimates the bias of the gyros.',
    q: { q: 'What is the task of the filter in an AHRS?', a: ['To combine quick gyro data with slow references', 'To keep dust out of the box', 'To remove radio noise from GPS', 'To average the two pilots\' displays'], c: 0, why: 'Each sensor is used where it is good: gyros quickly, references slowly.' } },
  { t: 'Taking out the acceleration', s: 'What GPS and air data are for', set: 'scn:accel,acc|up:1|view:side', labels: ['Real up', 'Up as felt', 'Shown attitude'],
    b: `<p>The <b>take-off run</b>: 0.2 g forward. The felt up tilts back, and accelerometers alone would show about <b>12° nose-up</b> although the aircraft still rolls on its wheels.</p>
<ul><li>The mixed solution without help follows this lie slowly.</li><li>GPS or airspeed tell the computer how strongly the aircraft really accelerates.</li><li>It subtracts that. What remains is gravity, and gravity points down.</li></ul>`,
    acts: [['scn:accel,acc|up:1', 'Accelerometers only'], ['scn:accel,fuse|up:1', 'Mixed, no help'], ['scn:accel,full|up:1', 'With GPS and air data'], ['scn:turn,fuse|up:1|view:behind', 'A turn without help']],
    x: 'Long accelerations and long turns mislead a simple filter. GPS speed or true airspeed is used to remove the acceleration. This is called aiding.',
    q: { q: 'Why does an AHRS use GPS or airspeed?', a: ['To separate acceleration from gravity', 'To calculate the wind', 'To set the clock', 'To replace the gyros'], c: 0, why: 'If the real acceleration is known, the rest of what the accelerometers feel is gravity.' } },
  { t: 'Where the heading comes from', s: 'Yaw gyro and magnetometer', set: 'scn:weave,full|xray:1|view:behind', labels: ['Magnetometer', 'AHRS'],
    b: `<p>Gravity says nothing about <b>heading</b>. This needs the Earth's magnetic field. The green <b>magnetometer</b> measures it in three axes. The AHRS uses its attitude to pick out the level part, which points to magnetic north.</p>
<ul><li>The yaw gyro makes the heading quick and steady.</li><li>The magnetometer keeps it right over time.</li><li>No turning and acceleration errors as with the standby compass.</li></ul>`,
    acts: [['inp:', 'All inputs good'], ['inp:mag', 'Magnetometer fails'], ['xray:0', 'Outside'], ['xray:1', 'Look inside']],
    x: 'Heading = yaw gyro (short term) + magnetometer (long term). The attitude is used to find the horizontal part of the field. The AHRS may use a stored model of the magnetic field, which must be updated about every five years.',
    q: { q: 'The magnetometer fails and GPS still works. What does a G1000 show?', a: ['Valid attitude, red X on the heading', 'Red X on attitude and heading', 'Valid heading, red X on the attitude', 'Everything stays valid'], c: 0, why: 'GPS supports the attitude. Nothing else can hold the heading.' } },
  { g: 'In the cockpit' },
  { t: 'Switching on', s: 'Do not move', set: 'ali:still|view:side', labels: ['Tug'],
    b: `<p>After switching on, the AHRS <b>aligns</b>. In the first seconds it takes the gyro output as <b>zero</b>, because the aircraft should stand still. Then it searches for level and for the magnetic heading.</p>
<ul><li>Now let the <b>tug</b> turn the aircraft in the first ten seconds.</li><li>The computer takes the turning for bias. Afterwards the heading runs away, although the aircraft is parked.</li><li>Remedy: switch off and align again, standing still.</li></ul>`,
    acts: [['ali:still', 'Standing still'], ['ali:tow', 'Moved by the tug'], ['view:above', 'From above'], ['view:side', 'From the side']],
    x: 'Do not move the aircraft while the AHRS initialises. If the heading drifts while the aircraft stands still, do not take off. Cycle the power and align again.',
    q: { q: 'Parked, engines running. The heading on the PFD changes slowly by itself. What do you do?', a: ['Do not take off, align the AHRS again', 'Take off, it will settle in the air', 'Set the heading bug to the runway', 'Switch off the GPS'], c: 0, why: 'The gyros were set to a wrong zero. In the climb the attitude can fail too.' } },
  { t: 'Steel next to the wing', s: 'A disturbed magnetic field', set: 'ali:steel|view:above', labels: ['Truck'],
    b: `<p>This time the aircraft stands still, but a <b>truck</b> parks beside the wing while the AHRS aligns. Its steel bends the magnetic field at the magnetometer.</p>
<ul><li>The heading is wrong at first.</li><li>Worse: the change is taken for a yaw bias. When the truck drives off, the heading keeps running.</li><li>Steel in the ground, hangar doors and other aircraft do the same.</li></ul>`,
    acts: [['ali:steel', 'Truck beside the wing'], ['ali:still', 'Nothing nearby'], ['view:side', 'From the side'], ['view:above', 'From above']],
    x: 'Align away from hangars, vehicles and reinforced concrete. Compare the heading with the standby compass and the runway before take-off.',
    q: { q: 'Which check finds a wrong AHRS heading before take-off?', a: ['Compare it with the runway direction and the standby compass', 'Compare both altimeters', 'Check the bank angle on the ground', 'Test the stall warning'], c: 0, why: 'Lined up on the runway you know the heading exactly.' } },
  { t: 'Losing an input', s: 'What still works', set: 'inp:gps|xray:1|view:behind', labels: ['AHRS', 'Magnetometer', 'GPS antenna', 'Air data computer'],
    b: `<p>Switch off one input after the other. The failed line turns <b>red</b>. The display shows what the AHRS of a G1000 can still give.</p>
<ul><li><b>GPS lost:</b> air data and magnetometer take over. Everything stays valid.</li><li><b>Air data lost:</b> attitude and heading stay. Airspeed and altitude are gone.</li><li><b>Magnetometer lost:</b> heading gone, attitude stays.</li></ul>`,
    acts: [['inp:', 'All good'], ['inp:gps', 'GPS'], ['inp:air', 'Air data'], ['inp:mag', 'Magnetometer'], ['inp:air,mag', 'Air data and magnetometer']],
    x: 'Attitude needs GPS, or air data together with the magnetometer. Heading needs the magnetometer. Other makes have other rules: see the flight manual.',
    q: { q: 'G1000: GPS reception is lost, everything else works. What happens to the attitude?', a: ['It stays valid with air data and magnetometer', 'Red X at once', 'It freezes', 'Only the bank angle is lost'], c: 0, why: 'Airspeed helps to remove the acceleration instead of GPS.' } },
  { t: 'Coasting to the red X', s: 'When the gyros are alone', set: 'inp:gps,mag|slow:4|view:behind', labels: ['Shown attitude'],
    b: `<p>GPS <b>and</b> the magnetometer are lost. Nothing can correct the gyros now. The AHRS <b>coasts</b> on them for a while. Then it no longer trusts itself and puts a <b>red X</b> over attitude and heading.</p>
<ul><li>No picture is better than a wrong one.</li><li>Now the <b>standby horizon</b> counts. The autopilot disconnects.</li><li>When the inputs return, the AHRS can align again in flight. Keep the wings level.</li></ul>`,
    acts: [['inp:gps,mag', 'GPS and magnetometer lost'], ['inp:gps,air', 'GPS and air data lost'], ['inp:', 'Inputs return'], ['slow:1', 'Normal speed'], ['slow:4', 'Four times faster']],
    x: 'Red X on the attitude: fly the standby horizon, do not trust the autopilot. Most AHRS can realign in flight, in smooth and level flight. It takes from seconds to minutes.',
    q: { q: 'Red X over the attitude in cloud. What is your first reference?', a: ['The standby horizon', 'The flight director', 'The GPS track', 'The magnetic compass'], c: 0, why: 'The standby horizon has its own sensor and its own power supply.' } },
  { t: 'Two AHRS and a referee', s: 'Miscompare', set: 'dual:1|view:behind', labels: [],
    b: `<p>Larger aircraft have <b>two</b> AHRS. After a few seconds number 2 starts to drift in bank. Both horizons look healthy, there is no red X.</p>
<ul><li>A <b>comparator</b> watches both. More than 6° apart in bank: <b>ROL MISCOMP</b>.</li><li>It cannot know who is right.</li><li>The <b>standby horizon</b> decides. Two that agree against one.</li><li>Then switch the wrong side to the good AHRS.</li></ul>`,
    acts: [['dual:1', 'Again from the start'], ['view:inside', "Pilot's seat"], ['view:behind', 'From behind']],
    x: 'Comparator limits of a G1000: 6° in bank, 5° in pitch, 10° in heading. After a message compare both displays with the standby horizon, then select the good source.',
    q: { q: 'ROL MISCOMP appears. Display 1 shows 10° right, display 2 shows 25° right, standby 10° right. What do you do?', a: ['Use AHRS 1 for both sides', 'Use AHRS 2 for both sides', 'Fly the average of 17°', 'Ignore the message'], c: 0, why: 'Two independent sources agree on 10°, so number 2 is wrong.' } },
  { t: 'AHRS or IRS', s: 'What it cannot do', set: 'gens:|view:over', labels: ['Ring laser gyro', 'MEMS gyro'],
    b: `<p>Both are strapdown systems with gyros and accelerometers. The difference lies in the <b>quality</b> of the sensors.</p>
<ul><li><b>IRS</b> with laser gyros: finds true north by itself and calculates position and ground speed, without any help from outside. It aligns in 5 to 10 minutes and is heavy and expensive.</li><li><b>AHRS</b> with MEMS: attitude and magnetic heading only, always with references. Ready in about a minute, light and cheap.</li></ul>`,
    acts: [['gens:', 'The gyros'], ['north:47', 'Who finds north?'], ['scn:hour,gyro|grade:laser|view:behind', 'Laser gyros, one hour'], ['scn:hour,gyro|grade:ahrs|view:behind', 'MEMS gyros, one hour']],
    x: 'IRS: attitude, true heading, position, ground speed, self-contained. AHRS: attitude and magnetic heading, no position. An AHRS needs aiding, an IRS does not.',
    q: { q: 'Which output does an IRS give that a simple AHRS does not?', a: ['Position', 'Pitch', 'Bank', 'Rate of turn'], c: 0, why: 'Position needs very accurate gyros and accelerometers, because errors are added up twice.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS.map(l => l.g ? l : Object.assign({}, l, { set: {} })), key: 'ahrs', open: setupLesson, act, isActive: lesActive }); }
function setupLesson(k) { Object.assign(S, DEFS()); S.slow = 1; S.frisch = 1; act(lessonItems[k].set); CS.rate = S.rate; CS.push = 0; CS.tr = []; }
