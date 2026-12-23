// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Flug, Ansicht und Zusatz im Bild ein, «labels» die Schilder, die dazu gehören.
// Inhalt nach den Themen 022 (Yaw damper, Mach trim) und 081 (Taumelschwingung, Machwirkung), NASA CR-2144 und Unfallberichten.
const LESSONS = [
  { g: 'Dutch roll' },
  { t: 'The nose swings, the wings rock', s: 'What Dutch roll looks like',
    set: { yd: 'up=0,lo=0', view: 'behind' }, labels: ['Right wingtip', 'Left wingtip'],
    b: `<p>A gust from the side hits this 747 at 40,000 ft. Both <b>yaw dampers are off</b>. The nose swings left and right, and the wings rock with it. This is <b>Dutch roll</b>.</p>
<ul><li>The ribbons show where the wingtips have been. They wave in opposite directions.</li><li>One full swing takes about <b>6.6 seconds</b>.</li><li>Press <b>Side gust</b> to start it again, or switch the dampers on in the picture.</li></ul>`,
    acts: [['gust:1', 'Side gust'], ['view:above', 'From above'], ['view:behind', 'From behind'], ['slow:0.5', 'Slow motion']],
    x: 'Dutch roll is a coupled oscillation in yaw, roll and sideslip. It is an oscillatory motion, the spiral is not.',
    q: { q: 'Which description fits Dutch roll?', a: ['A coupled oscillation in yaw and roll', 'A slow oscillation in speed and height', 'A growing bank to one side without swinging', 'A fast oscillation in pitch'], c: 0, why: 'Speed and height belong to the phugoid, the growing bank to the spiral, the fast pitch motion to the short period.' } },
  { t: 'Why a swept wing does this', s: 'Sideslip lifts one wing',
    set: { yd: 'up=0,lo=0', view: 'behind', show: 'why', slow: 0.5 }, labels: ['Lift', 'Fin', 'Airflow'],
    b: `<p>Look at the arrows. When the air comes from the <b>right</b>, the right wing meets it more squarely and gives more lift. The aircraft rolls <b>left</b>, away from the wind.</p>
<ul><li>At the same time the <b>fin</b> turns the nose back into the wind.</li><li>The nose swings through, the air then comes from the other side, and everything repeats.</li><li>The airflow angle is drawn three times larger.</li></ul>`,
    acts: [['gust:1', 'Side gust'], ['view:above', 'From above'], ['view:behind', 'From behind'], ['slow:0.5', 'Slow motion']],
    x: 'Sideslip to the right (wind from the right): the right swept wing gets a higher lift coefficient, so the aircraft rolls to the left. Sweepback adds to the dihedral effect.',
    q: { q: 'An aircraft with swept wings sideslips to the right. What happens first?', a: ['The right wing gains lift and the aircraft rolls left', 'The left wing gains lift and the aircraft rolls right', 'Both wings gain the same lift', 'The nose turns away from the wind'], c: 0, why: 'The leading edge of the right wing meets the air more squarely. The fin turns the nose into the wind.' } },
  { t: 'Stronger at height', s: 'Period, damping and altitude',
    set: { cmp: 'alt', view: 'behind' }, labels: [],
    b: `<p>Three 747s get the same gust with the dampers off: on approach, at 20,000 ft and at 40,000 ft. Watch the one on the right.</p>
<ul><li><b>Damping ratio</b> tells how fast a swing dies. Here: 0.11 on approach, 0.08 at 20,000 ft, only <b>0.03</b> at 40,000 ft.</li><li>Thin air gives small damping forces, but the mass of the aircraft stays the same.</li><li>At 40,000 ft it takes about <b>21 s</b> until the swing is half as large.</li></ul>`,
    acts: [['cmp:alt', 'Again'], ['yd:fc=app,up=0,lo=0', 'Approach'], ['yd:fc=mid,up=0,lo=0', '20,000 ft'], ['yd:fc=cr,up=0,lo=0', '40,000 ft']],
    x: 'Dutch roll damping decreases with altitude. That is why a yaw damper failure often leads to a lower maximum level or speed.',
    q: { q: 'Where is the natural damping of Dutch roll weakest?', a: ['At high altitude', 'At low altitude', 'On the ground', 'It is the same everywhere'], c: 0, why: 'Aerodynamic damping depends on air density. In thin air the swing dies slowly.' } },
  { t: 'Dihedral against fin', s: 'Dutch roll or spiral',
    set: { cmp: 'dih', view: 'behind' }, labels: [],
    b: `<p>Same 747, but the roll effect of sideslip has been changed: weak, as built, strong. <b>Strong</b> swings longest.</p>
<ul><li>Much dihedral effect and a small fin: <b>Dutch roll</b> gets worse.</li><li>Little dihedral effect and a large fin: Dutch roll is tame, but the aircraft slowly drops into a <b>spiral</b>.</li><li>Designers accept some Dutch roll and add a yaw damper.</li></ul>`,
    acts: [['cmp:dih', 'Again'], ['yd:up=0,lo=0,dih=0.4', 'Weak dihedral'], ['yd:up=0,lo=0,dih=1.3', 'Strong dihedral'], ['yd:up=0,lo=0', 'As built']],
    x: 'Lateral stability strong compared with directional stability: Dutch roll. Directional stability strong compared with lateral stability: spiral instability.',
    q: { q: 'Large static directional stability with small lateral stability leads to', a: ['spiral instability', 'Dutch roll', 'phugoid', 'Mach tuck'], c: 0, why: 'The fin turns the nose into the slip before the wing can level. The bank slowly grows.' } },

  { g: 'The yaw damper' },
  { t: 'Switch it on', s: 'Off, one, both',
    set: { cmp: 'on', view: 'behind' }, labels: [],
    b: `<p>Three 747s, the same gust. Left: both dampers off. Middle: one on. Right: both on.</p>
<ul><li>Both on: the swing is gone after about <b>two</b> movements.</li><li>One on: about half of the effect, still good.</li><li>Then fly alone: press Side gust and switch the dampers on in the middle of the swing.</li></ul>`,
    acts: [['cmp:on', 'Again'], ['yd:up=0,lo=0', 'Fly alone, off'], ['set:up=1,lo=1', 'Switch both on'], ['set:up=0,lo=0', 'Switch both off']],
    x: 'The yaw damper is on from take-off to landing on large aircraft. It works with the autopilot on or off.',
    q: { q: 'What is the purpose of the yaw damper?', a: ['To damp Dutch roll', 'To hold the heading', 'To damp the phugoid', 'To replace the rudder pedals'], c: 0, why: 'It adds the damping that swept wings lack at height. It also helps to coordinate turns.' } },
  { t: 'The rate gyro feels the turn', s: 'The sensor inside',
    set: { yd: 'up=0,lo=0', view: 'gyro', slow: 0.5 }, labels: ['Spinning rotor', 'Gimbal', 'Springs', 'Computer', 'Upper rudder', 'Lower rudder'],
    b: `<p>Here the parts are enlarged above the cabin. The brass <b>rotor</b> spins. When the nose yaws, the rotor <b>tilts</b> its blue frame. Springs hold it back.</p>
<ul><li>Faster yaw, more tilt: a <b>rate gyro</b> measures how fast the nose moves, not where it points.</li><li>The screen shows yaw rate in blue. The dampers are off, so no command leaves the computer.</li><li>Modern aircraft use ring laser gyros in the inertial system. They deliver the same signal.</li></ul>`,
    acts: [['gust:1', 'Side gust'], ['set:up=1,lo=1', 'Dampers on'], ['set:up=0,lo=0', 'Dampers off'], ['slow:0.5', 'Slow motion']],
    x: 'A rate gyro has one gimbal. Precession acts 90° later in the direction of rotation, the spring makes the tilt proportional to the rate.',
    q: { q: 'What does the rate gyro in a yaw damper measure?', a: ['Yaw rate', 'Heading', 'Bank angle', 'Sideslip angle'], c: 0, why: 'The tilt of the spring-loaded gimbal is proportional to the angular speed about the vertical axis.' } },
  { t: 'Rudder against the swing', s: 'From sensor to rudder',
    set: { yd: '', view: 'gyro', slow: 0.5 }, labels: ['Computer', 'Upper rudder', 'Lower rudder'],
    b: `<p>Now the dampers are on. Follow the signal: gyro, computer, then two lines to the <b>rudder actuators</b>. Nose moves right, rudder goes <b>left</b>.</p>
<ul><li>The rudder works against the <b>rate</b>. When the nose stops, the rudder returns to the middle.</li><li>So it does not steer. It only takes energy out, like the shock absorber of a car.</li><li>Rudder movement is drawn four times larger.</li></ul>`,
    acts: [['gust:1', 'Side gust'], ['view:tail', 'The two rudders'], ['view:gyro', 'Signal path'], ['slow:0.5', 'Slow motion']],
    x: 'Nose yawing to the right: the yaw damper gives left rudder. The command is proportional to the yaw rate, passed through a filter.',
    q: { q: 'The nose is swinging to the left. What does the yaw damper do?', a: ['It gives right rudder', 'It gives left rudder', 'It gives left aileron', 'It waits until the heading is wrong'], c: 0, why: 'It always opposes the yaw rate. The rudder force is therefore a damping force.' } },
  { t: 'Turns: the washout', s: 'Why it lets you turn',
    set: { yd: 'bank=25,gust=0', view: 'gyro' }, labels: ['Computer', 'Upper rudder', 'Lower rudder'],
    b: `<p>The 747 rolls into a 25° turn. The yaw rate stays <b>constant</b>. After a few seconds the rudder command fades to zero, although the gyro stays tilted.</p>
<ul><li>A <b>washout filter</b> passes only changes. Dutch roll changes all the time, a steady turn does not.</li><li>Switch the washout off: now the damper fights the turn. The rudder stays out against it.</li></ul>`,
    acts: [['yd:bank=25,gust=0', 'With washout'], ['yd:bank=25,gust=0,wash=0', 'Without washout'], ['view:behind', 'From behind'], ['view:gyro', 'Signal path']],
    x: 'The yaw damper is tuned to the Dutch roll frequency. The washout (high-pass filter) blocks the steady yaw rate of a turn.',
    q: { q: 'What would a yaw damper without a washout filter do in a steady turn?', a: ['Hold rudder against the turn', 'Hold rudder into the turn', 'Increase the bank', 'Nothing'], c: 0, why: 'It would see a constant yaw rate and oppose it, so every turn would be flown with sideslip.' } },
  { t: 'Turn coordination', s: 'Low speed, flaps down',
    set: { yd: 'fc=app,bank=25,gust=0', view: 'tail' }, labels: ['Upper rudder', 'Lower rudder'],
    b: `<p>Approach speed, flaps down, the aircraft rolls into a turn. Now the computer also gets a <b>roll</b> signal and moves the rudder <b>into</b> the turn while the bank is changing.</p>
<ul><li>At low speed the ailerons cause <b>adverse yaw</b>: the nose first moves the wrong way.</li><li>The damper adds the rudder that a pilot would otherwise give by foot.</li><li>Flaps down also means more gain, because the air is slower.</li></ul>`,
    acts: [['yd:fc=app,bank=25,gust=0', 'Dampers on'], ['yd:fc=app,bank=25,gust=0,up=0,lo=0', 'Dampers off'], ['view:behind', 'From behind'], ['view:tail', 'The rudders']],
    x: 'Two jobs of the yaw damper: Dutch roll damping and turn coordination.',
    q: { q: 'Which two functions does a typical yaw damper system have?', a: ['Dutch roll damping and turn coordination', 'Heading hold and altitude hold', 'Stall protection and trim', 'Engine failure detection and braking'], c: 0, why: 'Both use small rudder movements that are calculated from rates.' } },
  { t: 'The pedals stay still', s: 'Series actuator, small authority',
    set: { yd: '', view: 'tail' }, labels: ['Upper rudder', 'Lower rudder'],
    b: `<p>The rudders work, but the pilot's <b>pedals do not move</b>. The damper is connected <b>in series</b>, behind the pedals. Only the indicator on the right shows it.</p>
<ul><li>Its <b>authority</b> is small: in this model 4° per rudder, on a 737-200 about 2°.</li><li>The orange markers on the panel stop at the green range. A harder gust makes the damper reach its limit.</li><li>Pilot input and damper input add up.</li></ul>`,
    acts: [['gust:1', 'Side gust'], ['set:up=0,lo=1', 'Lower only'], ['set:up=1,lo=1', 'Both'], ['view:gyro', 'Signal path']],
    x: 'Series connection: no feedback to the pedals, limited authority. Parallel connection: the controls in the cockpit move too, as with an autopilot servo.',
    q: { q: 'How can a pilot see that a series yaw damper is working?', a: ['On an indicator, because the pedals do not move', 'The pedals move by themselves', 'The control wheel turns', 'The heading bug moves'], c: 0, why: 'The series actuator moves the rudder without moving the pedals.' } },
  { t: 'When a damper goes wrong', s: 'Hunting and hard over',
    set: { yd: 'fault=hunt,gust=0', view: 'behind' }, labels: ['Right wingtip', 'Left wingtip'],
    b: `<p>This damper reacts wrongly. It moves the rudder with the swing. There was <b>no gust</b>, and still the motion grows and grows.</p>
<ul><li>Switch <b>both dampers off</b>. The aircraft is stable by itself, so the swing slowly dies.</li><li><b>Hard over</b>: one rudder runs to its limit and stays there. Limited authority keeps this controllable with aileron.</li></ul>`,
    acts: [['yd:fault=hunt,gust=0', 'Hunting'], ['set:up=0,lo=0', 'Switch both off'], ['yd:fault=hard,gust=0', 'Hard over, hands off'], ['yd:fault=hard,gust=0,bank=0', 'Hard over, wings held']],
    x: 'Yaw damper malfunction: switch it off, then follow the checklist. Often this includes a lower altitude or speed.',
    q: { q: 'The yaw damper seems to cause a growing Dutch roll. First action?', a: ['Switch the yaw damper off', 'Push full rudder against the yaw', 'Climb', 'Engage a second autopilot'], c: 0, why: 'Take away the source of energy. Large rudder inputs could overload the fin.' } },
  { t: 'Can you do it by foot?', s: 'Pedals, ailerons or nothing',
    set: { cmp: 'pilot', view: 'behind' }, labels: [],
    b: `<p>Dampers off. Left: hands off. Middle: small <b>aileron</b> inputs. Right: the pilot chases the nose with the <b>pedals</b>, a little more than one second too late.</p>
<ul><li>The late pedals keep the swing <b>alive</b>. It never stops.</li><li>Small wheel movements against the roll make it die faster.</li><li>If in doubt: do less. A stable aircraft calms itself.</li></ul>`,
    acts: [['cmp:pilot', 'Again'], ['yd:up=0,lo=0,who=chase', 'Only the pedals'], ['yd:up=0,lo=0,who=ail', 'Only the ailerons'], ['hand:yd', 'Fly it yourself']],
    x: 'On most airliners Dutch roll is damped by hand with ailerons, not with rudder. Always follow the aircraft manual.',
    q: { q: 'Why is rudder a poor tool against Dutch roll for a human pilot?', a: ['The reaction comes too late and can amplify the swing', 'Rudder has no effect at height', 'Pedals are locked in cruise', 'Rudder only changes speed'], c: 0, why: 'With a delay of one second or more the force acts in the wrong part of the swing.' } },

  { g: 'Mach trim' },
  { t: 'The lift moves aft', s: 'Shock wave and centre of pressure',
    set: { lvl: 'M=0.70,mach=0', view: 'wing' }, labels: ['Centre of pressure', 'Centre of gravity', 'Shock wave', 'Supersonic'],
    b: `<p>Now a 737-200 at 33,000 ft. A cut through its wing stands beside it. At M 0.70 the lift acts near the <b>front quarter</b> of the wing.</p>
<ul><li>Go faster: air over the top becomes <b>supersonic</b> (orange). It ends in a <b>shock wave</b> (white and red).</li><li>The shock moves back, and the <b>centre of pressure</b> (blue arrow) moves back too.</li><li>A longer lever arm to the centre of gravity pushes the nose <b>down</b>.</li></ul>`,
    acts: [['lvl:M=0.70,mach=0', 'M 0.70'], ['lvl:M=0.76,mach=0', 'M 0.76'], ['lvl:M=0.80,mach=0', 'M 0.80'], ['lvl:M=0.84,mach=0', 'M 0.84']],
    x: 'Above the critical Mach number the centre of pressure moves aft, from about 25 % to 50 % of the chord in supersonic flow. Downwash at the tail also decreases.',
    q: { q: 'What happens to the centre of pressure in transonic flight as Mach increases?', a: ['It moves aft', 'It moves forward', 'It stays at 25 %', 'It moves to the wingtip'], c: 0, why: 'The supersonic region with low pressure grows towards the rear of the wing.' } },
  { t: 'Mach tuck', s: 'Faster makes it dive faster',
    set: { mt: 'mach=0', view: 'side', slow: 2 }, labels: [],
    b: `<p>Mach trim is <b>off</b>. A small nudge lowers the nose a little. The speed rises, the lift moves aft, the nose drops further, the speed rises again.</p>
<ul><li>This loop is called <b>Mach tuck</b>. Nobody touches the controls.</li><li>At first almost nothing happens. After one minute it is a dive beyond <b>M 0.84</b>, the limit.</li><li>Look at the whole path.</li></ul>`,
    acts: [['mt:mach=0', 'Again'], ['view:path', 'Whole path'], ['view:side', 'From the side'], ['view:wing', 'The wing']],
    x: 'Mach tuck: nose-down pitching moment as Mach increases above the critical Mach number. Causes: aft movement of the centre of pressure and less downwash at the tail.',
    q: { q: 'Mach tuck is a tendency to', a: ['pitch nose down as Mach increases', 'pitch nose up as Mach increases', 'yaw as Mach increases', 'stall at low Mach'], c: 0, why: 'The lift moves aft and the downwash at the tail weakens. Both push the nose down.' } },
  { t: 'Mach trim holds the nose', s: 'Same nudge, trim on',
    set: { cmp: 'mach', view: 'path', slow: 2 }, labels: ['Start'],
    b: `<p>Two flights with the same nudge. Red: Mach trim off. Green: Mach trim <b>on</b>. The green one makes a gentle wave and returns to its speed.</p>
<ul><li>The Mach trimmer reads the <b>Mach number</b> and gives <b>nose-up</b> trim when it rises.</li><li>The gentle wave is the normal phugoid.</li><li>Fly alone and switch the Mach trim off or on in flight.</li></ul>`,
    acts: [['cmp:mach', 'Again'], ['mt:mach=1', 'Fly alone, on'], ['set:mach=0', 'Switch it off'], ['set:mach=1', 'Switch it on']],
    x: 'The Mach trimmer trims nose up with increasing Mach number and nose down with decreasing Mach number.',
    q: { q: 'Mach number increases in cruise. The Mach trim system will', a: ['trim the aircraft nose up', 'trim the aircraft nose down', 'reduce thrust', 'extend the speedbrakes'], c: 0, why: 'It cancels the nose-down moment from the aft movement of the centre of pressure.' } },
  { t: 'Which way must you push?', s: 'Stick force and speed stability',
    set: { lvl: 'M=0.80,mach=0', view: 'side' }, labels: ['Tail'],
    b: `<p>The aircraft was trimmed at M 0.74 and now holds level flight at M 0.80. Mach trim is off, and the pilot must <b>pull</b>. That feels wrong: faster normally means <b>push</b>.</p>
<ul><li>With Mach trim the pilot pushes again, and more speed needs more push. This is <b>speed stability</b>.</li><li>In the Mach trim tab you can move the Mach number and see both curves.</li></ul>`,
    acts: [['lvl:M=0.80,mach=0', 'Trim off, M 0.80'], ['lvl:M=0.80,mach=1', 'Trim on, M 0.80'], ['lvl:M=0.84,mach=0', 'Trim off, M 0.84'], ['tab:mt', 'See the curves']],
    x: 'Mach trim keeps the stick force gradient stable: push to go faster, pull to go slower than the trim speed.',
    q: { q: 'Speed instability from Mach tuck means that, above the trim speed, the pilot needs', a: ['a pull force', 'a push force', 'no force', 'aileron'], c: 0, why: 'The nose wants to go down as speed grows, so it must be held up. A stable aircraft needs a push.' } },
  { t: 'Where it gets its data', s: 'Mach in, elevator out',
    set: { mt: 'mach=1', view: 'tail' }, labels: ['Mach trim', 'Tail'],
    b: `<p>The <b>air data computer</b> works out Mach from pitot and static pressure. The Mach trim actuator then moves the <b>elevator</b> neutral point on this 737. Other types move the <b>stabiliser</b>.</p>
<ul><li>On the 737-200 it works above <b>M 0.715</b>. Below, it waits.</li><li>It works with the autopilot off too. The autopilot needs it as well.</li><li>The elevator angle is drawn four times larger.</li></ul>`,
    acts: [['lvl:M=0.70,mach=1', 'M 0.70: waiting'], ['lvl:M=0.78,mach=1', 'M 0.78'], ['lvl:M=0.84,mach=1', 'M 0.84'], ['mt:mach=1', 'In flight']],
    x: 'Input of the Mach trimmer: Mach number. Output: elevator, stabiliser or, on some types, fuel transfer aft (Concorde).',
    q: { q: 'Which signal controls the Mach trim system?', a: ['Mach number', 'Indicated airspeed only', 'Angle of bank', 'Outside air temperature only'], c: 0, why: 'The shift of the centre of pressure depends on Mach, so the correction follows Mach too.' } },
  { t: 'Mach trim fails', s: 'React early, not late',
    set: { cmp: 'save', view: 'path', slow: 2 }, labels: ['Start'],
    b: `<p>Mach trim off, the same nudge three times. Green: thrust idle and a gentle pull <b>early</b>. Orange: the pilot waits until <b>M 0.84</b>. Red: nobody reacts.</p>
<ul><li>Early costs about <b>900 ft</b>, waiting about <b>4,900 ft</b> in this model.</li><li>Pull <b>gently</b>. At high Mach a hard pull brings buffet.</li><li>With a failed Mach trim the manual gives a <b>lower Mach limit</b>. Stay below it and nothing happens.</li></ul>`,
    acts: [['cmp:save', 'Again'], ['mt:mach=0,who=early', 'Early'], ['mt:mach=0,who=late', 'Late'], ['hand:mt', 'Fly it yourself']],
    x: 'Mach trim inoperative: reduce Mach to the limit in the manual. Lower Mach means no shock movement and no tuck.',
    q: { q: 'The MACH TRIM FAIL light comes on in cruise. Typical action?', a: ['Reduce to the lower Mach limit given in the manual', 'Accelerate to MMO', 'Descend below 10,000 ft at once', 'Switch off the yaw damper'], c: 0, why: 'Below the critical region the trimmer is not needed.' } },

  { g: 'Real cases' },
  { t: 'Shell 77', s: 'KC-135, Kyrgyzstan 2013',
    set: { yd: 'fault=hunt,gust=0', view: 'tail' }, labels: ['Upper rudder', 'Lower rudder'],
    b: `<p>On 3 May 2013 a US Air Force KC-135 had a fault in its rudder system after take-off. The rudder <b>hunted</b> about one degree left and right. A 747 plays its part here.</p>
<ul><li>The Dutch roll grew. The crew did not recognise it and <b>left the damper on</b>.</li><li>The autopilot made it worse. Then <b>rudder</b> was used in a turn, and the loads grew.</li><li>The tail separated. All three crew members died.</li></ul>`,
    acts: [['yd:fault=hunt,gust=0', 'Damper left on'], ['set:up=0,lo=0', 'Switch it off'], ['view:behind', 'From behind'], ['view:above', 'From above']],
    x: 'Recognise Dutch roll early, switch off a faulty damper, keep your feet still and use small aileron inputs.',
    q: { q: 'Which action would have removed the cause of the growing swing in this accident?', a: ['Switching the faulty damper system off', 'Alternating full rudder', 'More thrust', 'Engaging the autopilot again'], c: 0, why: 'The fault fed the oscillation. Without it the aircraft damps itself.' } },
  { t: 'Boeing 707, 1959', s: 'A demonstration that went too far',
    set: { yd: 'up=0,lo=0,who=chase', view: 'behind' }, labels: ['Right wingtip', 'Left wingtip'],
    b: `<p>On 19 October 1959 a new Boeing 707 showed Dutch roll during a training flight. The limit was 25° of bank. It was flown far beyond.</p>
<ul><li>During a recovery the aircraft rolled past <b>90°</b>. The loads tore off <b>three engines</b>.</li><li>Four of the eight people on board died in the forced landing.</li><li>Here you see wrong inputs keep the swing going. Dampers off, pedals too late.</li></ul>`,
    acts: [['yd:up=0,lo=0,who=chase', 'Late pedals'], ['set:who=none', 'Let go'], ['set:up=1,lo=1', 'Dampers on'], ['view:above', 'From above']],
    x: 'Sideslip loads fin and engine mounts. Rudder reversals at large sideslip can exceed the structural limit even below manoeuvring speed.',
    q: { q: 'Why are rapid rudder reversals dangerous on a large aircraft?', a: ['They can overload the fin, even below VA', 'They empty the hydraulic tank', 'They switch off the yaw damper', 'They increase cabin altitude'], c: 0, why: 'Rudder load and sideslip load add up at the wrong moment.' } },
  { t: 'Your turn', s: 'Stop the swing by hand',
    set: { hand: 'yd', view: 'behind' }, labels: ['Right wingtip', 'Left wingtip'],
    b: `<p>Both dampers have failed. A gust comes in a moment. Stop the Dutch roll with the <b>wheel</b>: drag it left or right, or use the arrow keys.</p>
<ul><li>Turn <b>against the roll</b>, only a little, and centre it before the wings are level.</li><li>The pedals work too. Try what happens when you use them.</li><li>Then take the 737 and catch a Mach tuck.</li></ul>`,
    acts: [['hand:yd', 'Dutch roll'], ['hand:mt', 'Mach tuck'], ['tab:practice', 'Read the motion']],
    x: 'Small, early, with the wheel. When unsure, hold the controls still.',
    q: { q: 'The aircraft rolls right during Dutch roll. The best small input is', a: ['a little left wheel, then back to centre', 'full right rudder', 'full left wheel until the wings are level', 'right wheel'], c: 0, why: 'A short input against the roll takes energy out. Held too long it starts the next swing.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'yaw-damper', open: setupLesson, act, isActive: lesActive }); }
// «up=0,lo=0,who=chase» → Zustand
const argOf = v => Object.fromEntries((v || '').split(',').filter(Boolean).map(p => { const [k, x] = p.split('='); return [k, ['up', 'lo', 'wash', 'gust', 'mach'].includes(k) ? x === '1' : ['bank', 'dih', 'M'].includes(k) ? +x : x]; }));
function run(o) { if (o.yd !== undefined) yawFly(argOf(o.yd)); else if (o.mt !== undefined) machFly(argOf(o.mt)); else if (o.lvl !== undefined) levelAt(argOf(o.lvl)); else if (o.cmp) compare(o.cmp); else if (o.hand) hand(o.hand); }
function setupLesson(k) { const L = lessonItems[k], s = L.set; S.slow = s.slow || 1; S.show = s.show || ''; S.lab = L.labels; PR.on = false; run(s); viewsFor(s.view); syncUi(); }
// Knöpfe: «yd:up=0,lo=0,fc=app,who=chase,fault=hunt,bank=25», «mt:mach=0,who=late», «lvl:M=0.80,mach=0», «cmp:…», «set:…» (im laufenden Flug),
// «hand:yd|mt» (selbst fliegen), «gust:1», «view:…», «slow:0.5», «tab:…»
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'slow') { S.slow = S.slow === +v ? 1 : +v; syncUi(); return; } if (k === 'gust') { if (S.mode !== 'yd') yawFly({ up: false, lo: false }); poke(); return; }
  if (k === 'view') { if (S.mode === 'cmp' && !VIEWS[viewKey()].some(x => x[0] === v)) replaySolo(); viewsFor(v); return; }
  if (k === 'set') { const o = argOf(v); if ('mach' in o ? !['mt', 'lvl'].includes(S.mode) : S.mode !== 'yd') { if ('mach' in o) machFly(o); else yawFly(o); viewsFor(''); } else { if (S.over) replay(); setLive(o); } return; }
  if (k === 'hand') { hand(v); viewsFor(v === 'yd' ? 'behind' : 'side'); return; } run({ [k]: v }); viewsFor('');
}
function replaySolo() { const C = CMP[S.cmp]; if (C.ac === 'yd') yawFly({ up: false, lo: false }); else machFly({ mach: false }); }
const same = (a, b) => Object.keys(b).every(k => a[k] === b[k]);
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'view') return S.view === v; if (k === 'slow') return S.slow === +v; if (k === 'cmp') return S.mode === 'cmp' && S.cmp === v; if (k === 'hand') return S.who === 'user' && S.mode === v;
  if (k === 'yd') return S.mode === 'yd' && S.who !== 'user' && same(YO, Object.assign({}, Y0, argOf(v))); if (k === 'mt') return S.mode === 'mt' && S.who !== 'user' && same(MO, Object.assign({}, M0_, argOf(v))); if (k === 'lvl') return S.mode === 'lvl' && same(LV, argOf(v));
  if (k === 'set') { const o = argOf(v); return S.mode === 'yd' && !('mach' in o) ? same(Object.assign({}, YO, { who: S.who }), o) : S.mode === 'mt' && 'mach' in o ? MO.mach === o.mach : false; } return false;
}
