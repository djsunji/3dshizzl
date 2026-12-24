// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» wählt Ablauf, Zeit und Ansicht. Inhalt: 021 (Sicherheitsausrüstung) und
// 070 (Notverfahren). Zahlen aus Handbuch SR22 (P/N 13772-004), CAPS Guide und NTSB SA-102. Werte aus der Rechnung: <span data-v="…">.
const v_ = k => `<b><span data-v="${k}"></span></b>`, dot_ = i => `<i class="c" style="--c:${CO[i]}"></i>`;
const VW = { side: ['view:side', 'Path'], follow: ['view:follow', 'Whole'], close: ['view:close', 'Close'], above: ['view:above', 'Above'], cabin: ['view:cabin', 'Cabin'], crew: ['view:crew', 'Crew'], ground: ['view:ground', 'Ground'] };
const SLOW = ['rate:0.5', 'Half speed'], VSLOW = ['rate:0.25', 'Slow motion'], NORM = ['rate:1', 'Real time'], AGAIN = ['again', 'Start again'];
const HC = '<canvas class="scr chart" data-chart="height" aria-label="Height above ground against time"></canvas>', LC = '<canvas class="scr chart" data-chart="load" aria-label="Load factor after the pull"></canvas>';
const LAD_ = ['Ground', '200 ft', '400 ft', '500 ft', '600 ft', '800 ft', '1,000 ft', '1,200 ft', '1,500 ft', '2,000 ft'];
const LESSONS = [
  { g: 'The system' },
  { t: 'An aircraft on a parachute', s: 'From the pull to the ground', set: { agl: 1200, view: 'follow' }, labels: ['Canopy'],
    b: `<p>A Cirrus SR22 flies at 100 kt. The pilot pulls a red handle at the ceiling. A rocket pulls out a canopy, and a few seconds later the <b>whole aircraft</b> hangs under it.</p>
<ul><li class="lr">Height ${v_('agl')}, sinking ${v_('vs')}.</li><li>The system is called <b>CAPS</b>: Cirrus Airframe Parachute System.</li><li>It saves the people, not the aircraft.</li><li>The colours of the time slider show the phases. Drag it to any moment.</li></ul>`,
    acts: [AGAIN, SLOW, NORM, VW.follow, VW.close, VW.side, VW.cabin],
    x: 'A whole-aircraft parachute is a ballistic system: a solid-fuel rocket, not the airflow, pulls the canopy out.',
    q: { q: 'What does the parachute of the SR22 carry?', a: ['The complete aircraft with its occupants', 'Only the pilot', 'Only the cabin after separation', 'The engine'], c: 0, why: 'Straps join the canopy to the structure of the fuselage.' } },
  { t: 'Where it hides', s: 'Look through the skin', set: { pull: 99, glass: true, view: 'close', agl: 1500, stop0: 14 }, labels: ['Handle', 'Parachute and rocket', 'Front strap', 'Rear strap'],
    b: `<p>From outside you see only a <b>red triangle</b>. The packed canopy and the rocket sit in a box <b>behind the baggage compartment</b>.</p>
<ul><li><b>Red cable</b>: runs from the handle along the ceiling to the igniter.</li><li><b>Orange straps</b>: two run under the skin to the front of the cabin, two short ones hold the rear.</li><li>The front straps lie under a thin cover. The canopy tears them out.</li></ul>`,
    acts: [['glass:1', 'See-through'], ['glass:0', 'With skin'], VW.close, VW.above, VW.cabin],
    x: 'Parts: activation handle, cable, igniter, rocket, canopy in its deployment bag, slider, front and rear harness, line cutters.',
    q: { q: 'What does the triangle on the rear fuselage warn of?', a: ['The place where the rocket comes out', 'The fuel filler', 'The static port', 'A step'], c: 0, why: 'Nobody should stand or work in front of the exit.' } },
  { t: 'Cover off, both hands', s: 'The pull', set: { view: 'cabin', t0: 0, stop0: 4.5, rate: 0.5 }, labels: ['Handle'],
    b: `<p>You sit on the back seat. The pilot takes off the cover, grips the handle with <b>both hands</b> and pulls it <b>straight down</b>, like in a chin-up.</p>
<ul><li>The pull needs about <b>45 lb</b> (200 N). One hand from an awkward seat may not be enough.</li><li>Pull until the handle stops.</li><li>After that there is <b>no way back</b>. The system works once.</li></ul>`,
    acts: [AGAIN, VSLOW, SLOW, NORM, VW.cabin, VW.crew, VW.close],
    x: 'Remove the cover, both hands, straight down, full travel. If there is time: slow down first, engine off after the pull.',
    q: { q: 'How should the handle be pulled?', a: ['Both hands, straight down to the stop', 'One hand, forwards', 'Quick jerk to the side', 'Slowly turned'], c: 0, why: 'This gives enough force in every attitude of the aircraft.' } },
  { t: 'The rocket pulls the lines tight', s: 'The first two seconds', set: { view: 'follow', t0: 1.3, stop0: 4.4, rate: 0.25 }, labels: ['Rocket', 'Packed canopy'],
    b: `<p>In slow motion. The rocket knocks off the cover and pulls the bag <b>up and back</b>. The canopy stays packed until all lines are stretched.</p>
<ul><li class="lr">${v_('up')} after the pull.</li><li>In less than <b>2 seconds</b> the lines are fully out.</li><li>Lines first, canopy second: so nothing tangles.</li><li>A rocket works even when the aircraft is slow, spinning or falling. A spring or a small pilot chute may not.</li></ul>`,
    acts: [AGAIN, VSLOW, NORM, VW.follow, VW.close, VW.above],
    x: 'Lines-first deployment: the bag keeps the canopy closed until the lines are tight.',
    q: { q: 'Why is a rocket used?', a: ['It pulls the canopy clear at any speed and attitude', 'It slows the aircraft', 'It heats the canopy', 'It steers the canopy'], c: 0, why: 'It does not depend on the airflow.' } },
  { t: 'The slider tames the opening', s: 'Not all at once', set: { view: 'follow', t0: 3, stop0: 16, rate: 0.5 }, labels: ['Slider', 'Canopy'],
    b: `<p>A canopy that opens at once at 100 kt would tear or hurt the people. The dark ring, the <b>slider</b>, holds the skirt together. As the speed falls, the canopy spreads and pushes the ring <b>down the lines</b>.</p>
<ul><li class="lr">Canopy open: ${v_('a')}. Speed ${v_('ias')}. Load ${v_('n')}.</li><li>Fast: the ring stays up longer. Slow: it comes down sooner.</li><li>The nose goes <b>up</b> first, because the canopy pulls backwards.</li></ul>${LC}`,
    acts: [AGAIN, VSLOW, SLOW, NORM, VW.follow, VW.close, VW.above],
    x: 'Opening in stages (reefing) limits the load on canopy, straps and people.',
    q: { q: 'What would happen without a slider at high speed?', a: ['A very high opening shock', 'The canopy would not come out', 'The aircraft would climb', 'Nothing different'], c: 0, why: 'The force grows with the area and with the square of the speed.' } },
  { t: 'Nose low, then level', s: 'The line cutter', set: { view: 'close', t0: 9.2, stop0: 18, rate: 0.5 }, labels: ['Line cutter', 'Rear strap', 'Front strap'],
    b: `<p>The rear strap is tied <b>short</b>. So the nose cannot pitch up too far, and later the aircraft hangs nose-low. Then small charges <b>cut the tie</b>: the tail drops and the aircraft hangs almost level.</p>
<ul><li class="lr">Nose ${v_('pit')}, ${v_('up')} after the pull.</li><li>In the G5 the cutters fire after <b>10 seconds</b>, in older models after 8.</li><li>The wheels must meet the ground first. That is why the aircraft has to be level.</li></ul>`,
    acts: [AGAIN, VSLOW, SLOW, NORM, VW.close, VW.follow, VW.above],
    x: 'Below about 10 seconds the aircraft still hangs nose-low. A pull very close to the ground can end in this attitude.',
    q: { q: 'What do the line cutters release?', a: ['The short tie of the rear strap', 'The canopy', 'The rocket', 'The front straps'], c: 0, why: 'With the full length at the rear the tail comes down.' } },

  { g: 'Height' },
  { t: 'What it costs from level flight', s: 'Demonstrated: 561 ft', set: { agl: 1000, view: 'side' }, labels: ['Pull', ...LAD_],
    b: `<p>Follow the coloured path. After the pull the aircraft first flies on, then <b>falls</b> while the canopy opens. Only then does it sink evenly.</p>
<ul><li class="lr">Lost in this model: ${v_('L0')}, until it hangs level and sinks steadily.</li><li>Demonstrated with the G5: <b>561 ft</b>. With older, lighter models: 400 ft.</li><li>Most of it is lost <b>after</b> the speed is gone and before the canopy is full.</li></ul>${HC}`,
    acts: [AGAIN, SLOW, NORM, VW.side, VW.follow],
    x: 'SR22 G5: 561 ft from level flight. The numbers are test results with a trained pilot, not a promise.',
    q: { q: 'Which height loss was demonstrated for the G5 from level flight?', a: ['561 ft', '56 ft', '1,081 ft', '1,700 ft'], c: 0, why: '1,081 ft is the value from a spin.' } },
  { t: 'What it costs from a spin', s: 'Demonstrated: 1,081 ft', set: { cmp: 'loss', view: 'side' }, labels: ['From level flight', 'From a spin', ...LAD_],
    b: `<p>Same height, two starts. The second aircraft stalls and spins for about one turn before the pull. It already falls <b>fast</b> when the canopy opens.</p>
<ul><li class="lr">Lost in this model: ${dot_(0)}${v_('L0')}, ${dot_(1)}${v_('S1')} from the start of the spin.</li><li>Demonstrated with the G5: <b>1,081 ft</b>, older models 920 ft.</li><li>The red part of the path is the spin.</li></ul>${HC}`,
    acts: [AGAIN, SLOW, NORM, VW.side],
    x: 'In a Cirrus the parachute is the handbook method to end a spin. No spin recovery by the controls was demonstrated for certification.',
    q: { q: 'Why does a pull in a spin cost more height?', a: ['The aircraft already falls fast when the canopy opens', 'The rocket is weaker', 'The canopy is smaller', 'The slider is missing'], c: 0, why: 'This speed has to be braked as well, and the spin itself costs height.' } },
  { t: 'Too low', s: '1,000, 600 and 250 ft', set: { cmp: 'low', view: 'side' }, labels: ['Pulled at 1,000 ft', 'Pulled at 600 ft', 'Pulled at 250 ft', ...LAD_],
    b: `<p>Three aircraft pull in level flight at different heights. The ring on the ground shows how it ends: green, amber or red.</p>
<ul><li class="lr">Sink rate at the ground: ${dot_(0)}${v_('V0')}, ${dot_(1)}${v_('V1')}, ${dot_(2)}${v_('V2')}.</li><li>At 600 ft the canopy is full just in time.</li><li>At 250 ft the aircraft hits <b>while it is still falling</b>.</li><li>A half-open canopy can still be better than none, but do not plan with it.</li></ul>${HC}`,
    acts: [AGAIN, SLOW, NORM, VW.side],
    x: 'Low pulls fail for lack of time, not for lack of canopy.',
    q: { q: 'What goes wrong in a pull at 250 ft?', a: ['The ground comes before the canopy is open', 'The rocket cannot fire', 'The air is too dense', 'The handle is locked'], c: 0, why: 'Opening takes about ten seconds and several hundred feet.' } },
  { t: 'No minimum in the handbook', s: 'But a clear advice', set: { agl: 2000, view: 'side' }, labels: ['Pull', ...LAD_],
    b: `<p>The handbook sets <b>no minimum height</b>, because the loss depends on speed, attitude and height. But it gives a clear advice: once the parachute is the only way out, activate <b>at or above 2,000 ft</b> above the ground.</p>
<ul><li class="lr">Time under the canopy from here: ${v_('T0')}.</li><li>That is time for the radio, engine and fuel off, and belts tight.</li><li>In a <b>spin</b>: activate at once, whatever the height.</li></ul>${HC}`,
    acts: [AGAIN, NORM, ['rate:2', 'Double speed'], VW.side, VW.follow],
    x: 'No minimum altitude is set. If you can choose: at or above 2,000 ft AGL. Spin: immediately, regardless of altitude.',
    q: { q: 'At what height must you no longer pull, according to the handbook?', a: ['It names no such height', 'Below 1,000 ft', 'Below 500 ft', 'Below 2,000 ft'], c: 0, why: 'If nothing else is survivable, a low pull is still a chance.' } },
  { t: 'Trying costs height', s: 'Engine failure at 720 ft', set: { cmp: 'wait', view: 'side' }, labels: ['Pulls after 3 s', 'Tries for 12 s', 'Tries for 26 s', ...LAD_],
    b: `<p>Three pilots lose the engine in the climb-out. One pulls. Two first try to restart, and glide down at 92 kt.</p>
<ul><li class="lr">At the ground: ${dot_(0)}${v_('K0')}, ${dot_(1)}${v_('K1')}, ${dot_(2)}${v_('K2')}.</li><li>A gliding SR22 loses about <b>18 ft every second</b>.</li><li>CAPS Guide for the G5: from <b>600 to 2,000 ft</b> activate immediately.</li></ul>${HC}`,
    acts: [AGAIN, SLOW, NORM, ['rate:2', 'Double speed'], VW.side],
    x: 'Between 600 ft (older models 500 ft) and 2,000 ft there is no time for a restart.',
    q: { q: 'You glide at 1,060 ft/min. How much height do 30 s of trying cost?', a: ['About 530 ft', 'About 100 ft', 'About 1,060 ft', 'About 2,100 ft'], c: 0, why: '1,060 ÷ 2 = 530 ft. That is almost the whole demonstrated height loss.' } },
  { t: 'Turning back', s: 'Or pulling', set: { cmp: 'back', view: 'side' }, labels: ['Pulls after 3 s', 'Turns back', ...LAD_],
    b: `<p>Engine failure at 750 ft. One pilot pulls. The other turns back to the runway, gets slow in the steep turn, <b>stalls and spins</b>.</p>
<ul><li class="lr">Sink rate at the ground: ${dot_(0)}${v_('V0')}, ${dot_(1)}${v_('V1')}.</li><li>From the start of this spin there is no height left for the parachute.</li><li>The good decision had to come <b>before</b> the turn.</li></ul>${HC}`,
    acts: [AGAIN, SLOW, NORM, VW.side],
    x: 'The parachute does not replace the decision. It only works for those who pull early.',
    q: { q: 'What is the main danger of the turn back?', a: ['Stall and spin at low height', 'Overheating of the engine', 'Too much speed', 'Flap damage'], c: 0, why: 'Bank raises the stall speed while the speed falls.' } },

  { g: 'Speed' },
  { t: 'The demonstrated speed', s: 'VPD 140 KIAS', set: { cmp: 'speed', view: 'side' }, labels: ['100 kt', '140 kt', '190 kt', ...LAD_],
    b: `<p><b>VPD</b> is the highest speed at which the opening was demonstrated: <b>140 KIAS</b> for the G5, 133 for older SR22. Compare the load on the straps.</p>
<ul><li class="lr">Highest load in this model: ${dot_(0)}${v_('N0')}, ${dot_(1)}${v_('N1')}, ${dot_(2)}${v_('N2')}.</li><li>Twice the speed means <b>four times</b> the air force.</li><li>Real pulls at up to 190 KIAS have worked. One at an estimated speed above 300 kt failed.</li></ul>${LC}`,
    acts: [AGAIN, SLOW, NORM, VW.side],
    x: 'VPD is a demonstrated value, not a guarantee and not a ban. Slow down if you can. If the ground is close, pull at any speed.',
    q: { q: 'Speed 165 KIAS, no control, 900 ft above ground. What now?', a: ['Pull at once', 'Wait for 140 KIAS', 'Extend the flaps', 'Do not pull any more'], c: 0, why: 'The handbook says: if height and time are critical, activate regardless of airspeed.' } },
  { t: 'Lost in cloud', s: 'The speed runs away', set: { kind: 'spiral', ias: 118, agl: 2300, pull: 3.6, view: 'follow', stop0: 24 }, labels: ['Canopy'],
    b: `<p>The pilot has lost the horizon. Bank and speed grow: a <b>spiral dive</b>. The pull comes while the speed is still within 140 KIAS.</p>
<ul><li class="lr">Speed ${v_('ias')}, height ${v_('agl')}.</li><li>Each second makes it worse: more speed, more load, less height.</li><li>Loss of control is a clear case for the parachute. You do not have to understand first <b>why</b> it happened.</li></ul>`,
    acts: [AGAIN, SLOW, NORM, VW.follow, VW.close, VW.side, VW.cabin],
    x: 'In a spin the speed stays low, in a spiral dive it rises. In a spiral dive waiting takes you past VPD.',
    q: { q: 'Why must the pull in a spiral dive come early?', a: ['The speed rises above the demonstrated value', 'The rocket cools down', 'The canopy gets wet', 'The handle locks'], c: 0, why: 'And the height runs away as well.' } },

  { g: 'Under the canopy' },
  { t: 'A steady 1,700 ft/min', s: 'As fast as a jump from 13 ft', set: { agl: 1200, view: 'follow', t0: 16 }, labels: ['Canopy'],
    b: `<p>The canopy of the G5 has a diameter of <b>65 ft</b> (19.8 m). Its drag now equals the weight, so the sink rate stays constant.</p>
<ul><li class="lr">Sinking ${v_('vs')}, that is ${v_('ms')}. Touchdown in ${v_('tt')}.</li><li>Handbook: <b>less than 1,700 ft/min</b>.</li><li>This is the speed after a fall from about <b>13 ft</b> (4 m).</li></ul>`,
    acts: [AGAIN, NORM, ['rate:2', 'Double speed'], VW.follow, VW.above, VW.ground, VW.cabin],
    x: 'Height ÷ 1,700 gives the minutes to touchdown. From 850 ft it is half a minute.',
    q: { q: 'Which forces balance under the open canopy?', a: ['Drag and weight', 'Lift and thrust', 'Thrust and drag', 'Lift and drag'], c: 0, why: 'No acceleration, so the forces are equal.' } },
  { t: 'The wind decides where', s: 'No steering', set: { cmp: 'wind', view: 'side' }, labels: ['No wind', '15 kt', '30 kt', ...LAD_],
    b: `<p>Three aircraft, three winds. Under a round canopy <b>nothing can be steered</b>. The aircraft drifts exactly with the wind.</p>
<ul><li class="lr">Drift from the pull to the ground: ${dot_(0)}${v_('D0')}, ${dot_(1)}${v_('D1')}, ${dot_(2)}${v_('D2')}.</li><li>Even without wind it moves on for some 200 m while it slows down.</li><li>At the touchdown it still moves <b>sideways or forwards</b> at wind speed.</li></ul>`,
    acts: [AGAIN, SLOW, NORM, VW.side],
    x: 'Lateral speed at touchdown = speed of the surface wind.',
    q: { q: '15 kt of wind, 40 s under the canopy. How far does the aircraft drift?', a: ['About 310 m', 'About 60 m', 'About 1,500 m', 'It does not drift'], c: 0, why: '15 kt is 7.7 m/s, times 40 s.' } },
  { t: 'Thin air', s: 'Sea level and 8,000 ft', set: { cmp: 'air', view: 'side' }, labels: ['Sea level air', 'Air of 8,000 ft', ...LAD_],
    b: `<p>The same aircraft, once in sea level air, once in the thin air of 8,000 ft. The canopy needs more speed for the same drag.</p>
<ul><li class="lr">Sink rate at the ground: ${dot_(0)}${v_('V0')}, ${dot_(1)}${v_('V1')}.</li><li>The impact energy grows with the <b>square</b>: ${v_('EN')} more.</li><li>In the mountains it is still often the better choice: a forced landing on rocks is worse.</li></ul>`,
    acts: [AGAIN, SLOW, NORM, VW.side],
    x: 'True sink rate under a canopy ∝ 1/√density. High and hot means harder.',
    q: { q: 'Where is the touchdown hardest?', a: ['On a hot, high plateau', 'At sea level in winter', 'On a cold day in the lowlands', 'Everywhere the same'], c: 0, why: 'There the air is thinnest.' } },
  { t: 'Heavy or light', s: '2,600 lb and 3,600 lb', set: { cmp: 'mass', view: 'side' }, labels: ['2,600 lb', '3,600 lb', ...LAD_],
    b: `<p>The G5 may weigh 3,600 lb, 200 lb more than earlier SR22. That is why its canopy grew from <b>55 to 65 ft</b>.</p>
<ul><li class="lr">Sink rate: ${dot_(0)}${v_('V0')} and ${dot_(1)}${v_('V1')}.</li><li>The light aircraft sinks more slowly, but the opening feels <b>harder</b>: ${v_('N0')} against ${v_('N1')} in this model.</li><li>An overloaded aircraft sinks faster than anyone has tested.</li></ul>${LC}`,
    acts: [AGAIN, SLOW, NORM, VW.side],
    x: 'Sink rate ∝ √weight. 10 % more weight gives about 5 % more sink rate.',
    q: { q: 'Why did the G5 get a larger canopy?', a: ['It may weigh more', 'It flies slower', 'It has a larger cabin', 'To carry it more easily'], c: 0, why: 'A larger area keeps the sink rate below 1,700 ft/min.' } },

  { g: 'Touchdown and after' },
  { t: 'Sit up straight', s: 'The last seconds in the cabin', set: { agl: 850, view: 'crew', t0: 18 }, labels: [],
    b: `<p>First, if there is time: mixture, fuel, pump off, <b>radio call</b>, then electrics and ignition off, ELT on. Then tighten the belts and wait in the right position.</p>
<ul><li class="lr">Touchdown in ${v_('tt')}.</li><li><b>Back upright</b> against the seat, hands in the lap, one hand holds the other wrist.</li><li>Not bent forward: the blow comes from <b>below</b> and must run along a straight spine.</li><li>Leave the doors latched in most cases.</li></ul>`,
    acts: [AGAIN, SLOW, NORM, VW.crew, VW.cabin, VW.close],
    x: 'After the pull: engine and fuel off, call, electrics off, ELT on, belts tight, position.',
    q: { q: 'Why do you not bend forward as in an airliner?', a: ['The impact comes from below, the spine must be straight', 'The panel is too hot', 'To see the ground', 'Because of the headset'], c: 0, why: 'A bent back breaks more easily under a load from below.' } },
  { t: 'The touchdown', s: 'Gear, structure and seats bend', set: { agl: 620, view: 'close', t0: 17.5, rate: 0.5 }, labels: [],
    b: `<p>The aircraft meets the ground at ${v_('V0')}. The energy has to go somewhere: the <b>landing gear</b> spreads, the <b>airframe</b> and the <b>seats</b> crush by design.</p>
<ul><li class="lr">Time to touchdown: ${v_('tt')}.</li><li>The longer the way to stop, the smaller the load on the back.</li><li>Do not raise your hopes for the aircraft: it is usually badly damaged. Some were repaired and fly again.</li></ul>`,
    acts: [AGAIN, SLOW, NORM, VW.close, VW.follow, VW.ground],
    x: 'Average load = fall height ÷ stopping distance. A fall from 13 ft stopped within 1 ft gives about 13 g.',
    q: { q: 'What lowers the load on the occupants?', a: ['A longer stopping distance by crushing parts', 'A stiffer seat', 'A harder ground', 'A lighter canopy'], c: 0, why: 'The same speed is taken away over a longer distance.' } },
  { t: 'The wind pulls on', s: 'Get out upwind', set: { agl: 560, wind: 28, view: 'close', after: 16, t0: 17 }, labels: ['Canopy'],
    b: `<p>28 kt of wind. The aircraft is down, but the canopy <b>stays full</b> and drags it across the field.</p>
<ul><li class="lr">Speed over the ground: ${v_('gs')}.</li><li>Leave when the aircraft has stopped, and go <b>upwind</b>. There no line and no wing can catch you.</li><li>Helpers wait until the canopy has collapsed. It can fill again with one gust.</li></ul>`,
    acts: [AGAIN, SLOW, NORM, VW.close, VW.follow, VW.above],
    x: 'After stopping: evacuate quickly and move upwind.',
    q: { q: 'Why upwind?', a: ['The canopy can fill again and pull the aircraft downwind', 'The air is cleaner', 'The road is there', 'The ELT works better'], c: 0, why: 'Downwind you stand in the way of aircraft, lines and canopy.' } },
  { t: 'The rocket that did not fire', s: 'Danger for helpers', set: { kind: 'glide', ias: 92, agl: 70, pull: 99, view: 'close', glass: true, t0: 9, after: 40 }, labels: ['Handle', 'Parachute and rocket'],
    b: `<p>This SR22 has landed in a field without its parachute. The rocket is <b>still live</b>. After an accident it can fire when somebody pulls or cuts the cable, or when it gets hot.</p>
<ul><li>Look for the <b>red triangle</b> and stay clear of the area above and behind it.</li><li>Do not cut or pull the <b>red cable</b>. A bent fuselage may already have stretched it.</li><li>In 2025 in Georgia (USA) a rocket fired minutes after the accident, with helpers close by. Nobody was hurt.</li></ul>`,
    acts: [['glass:1', 'See-through'], ['glass:0', 'With skin'], VW.close, VW.above, VW.cabin],
    x: 'NTSB Safety Alert 102: assume that every Cirrus has the system. The Swiss accident board asked for clear hazard triangles in 2012.',
    q: { q: 'Which part must helpers not cut?', a: ['The activation cable of the parachute', 'The seat belts', 'The door hinge', 'The canopy lines on the ground'], c: 0, why: 'Tension on this cable can fire the rocket.' } },

  { g: 'The decision' },
  { t: 'Decide before you take off', s: 'Three heights', set: { kind: 'climb', ias: 91, agl: 1000, pull: 3, view: 'side' }, labels: ['Pull', ...LAD_],
    b: `<p>CAPS Guide for the G5, engine failure after take-off. Say it aloud before each flight:</p>
<table class="res"><tr><td>Below 600 ft</td><td>land ahead, CAPS if no other survivable option</td></tr><tr><td>600 to 2,000 ft</td><td>CAPS immediately</td></tr><tr><td>Above 2,000 ft</td><td>troubleshoot, CAPS as required</td></tr></table>
<ul><li>Older models: 500 ft instead of 600 ft.</li><li>Also for CAPS: <b>loss of control, spin, mid-air collision, structural failure, incapacitated pilot</b>, engine failure over water, mountains, at night or in fog.</li></ul>`,
    acts: [AGAIN, NORM, VW.side, VW.follow],
    x: 'The height bands belong to the briefing before take-off. In the emergency you only carry out what is decided.',
    q: { q: 'Engine failure at 1,400 ft after take-off in a G5. What did you brief?', a: ['CAPS immediately', 'Troubleshoot first', 'Turn back in any case', 'Glide to 600 ft, then decide'], c: 0, why: '600 to 2,000 ft: immediately.' } },
  { t: 'What the record shows', s: 'Pulled in time, survived', set: { agl: 1500, view: 'ground', t0: 13 }, labels: ['Canopy'],
    b: `<p>By September 2021 there were <b>126 activations</b>, 107 of them with a successful opening, with <b>220 survivors</b> and one death. By March 2023 Cirrus owners counted 253 survivors.</p>
<ul><li>No death when the parachute was used <b>within the demonstrated speed and height</b>.</li><li>After 2011 training put the parachute first. Since then there are more pulls and <b>fewer fatal accidents</b>.</li><li>Many pilots died with a parachute they never pulled.</li></ul>`,
    acts: [AGAIN, NORM, VW.ground, VW.follow, VW.above],
    x: 'Typical mistake: waiting, because the aircraft would be lost. After the engine fails it belongs to the insurance.',
    q: { q: 'What changed the accident figures after 2011?', a: ['Training to use the parachute early', 'A larger engine', 'A ban on flights at night', 'A second rocket'], c: 0, why: 'The system was the same. The decision came earlier.' } },
];
const lessonItems = LESSONS.filter(l => !l.g); let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'airframe-parachute', open: k => setupLesson(k), act, isActive: lesActive, after: () => lesAfter() }); }
const vsT = v => v > -60 ? 'hardly' : f10(-v) + ' ft/min', KT = { ok: 'down safely', hard: 'hard impact', crash: 'fatal impact', land: 'landed' };
const leftT = () => { const f = FL[0], t = f && f.td ? f.td.t - S.t : 0; return t > 0.05 ? Math.ceil(t) + ' s' : 'on the ground'; };
function lesVal(k) {
  const s = F[0]; if (!s || !s.l || S.man) return ''; const m = k.match(/^([A-Z])(\d)$/);
  if (m) { const f = FL[+m[2]]; if (!f) return ''; switch (m[1]) { case 'L': return f.loss ? f10(f.loss) + ' ft' : 'not enough height'; case 'S': return f.lossS ? f10(f.lossS) + ' ft' : '–'; case 'V': return f.td ? vsT(-f.td.vs) : '–'; case 'N': return f.nmax.toFixed(1) + ' g'; case 'K': return f.td ? KT[f.td.k] : '–'; case 'T': return f.td ? Math.round(f.td.t - f.ev.pull) + ' s' : '–'; case 'D': { const a = at(f, f.ev.pull).x, b = f.td && at(f, f.td.t).x; return b ? f10(Math.hypot(b[0] - a[0], b[2] - a[2])) + ' m' : '–'; } } }
  switch (k) { case 'agl': return f10(s.l.agl) + ' ft'; case 'vs': return vsT(s.l.vs); case 'ms': return (-s.l.vs * FPM).toFixed(1) + ' m/s'; case 'ias': return kt(s.l.ias); case 'gs': return kt(s.l.gs); case 'pit': return Math.abs(s.l.pitch) < 2 ? 'level' : Math.round(Math.abs(s.l.pitch)) + '° ' + (s.l.pitch > 0 ? 'up' : 'down'); case 'a': return Math.round(s.x.a * 100) + ' %'; case 'n': return s.x.n.toFixed(1) + ' g'; case 'up': return Math.max(0, S.t - (FL[0].ev.pull || 0)).toFixed(1) + ' s'; case 'tt': return leftT(); case 'EN': return FL[1] && FL[1].td ? Math.round(((FL[1].td.vs / FL[0].td.vs) ** 2 - 1) * 100) + ' %' : ''; } return '';
}
function lesAfter() { $$('#lessons [data-v]').forEach(e => { const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); charts(); }
function setupLesson(k) { if (k < 0) return; quizOff(); setup(lessonItems[k].set); }
function setup(o) { manOff(); Object.assign(S, DEF); for (const k in o) if (k !== 'view') S[k] = o[k]; S.play = true; rebuild(); go(o.view || 'follow', true); syncUi(); }
// Knöpfe: «view:…», «rate:…», «again», «glass:0/1»
function act(c) { const [k, v] = c.split(':'); if (k === 'view') go(v); else if (k === 'rate') S.rate = +v; else if (k === 'again') { S.t = S.t0; S.play = true; placeAll(); go(S.view, true); } else if (k === 'glass') S.glass = v === '1'; syncUi(); }
function lesActive(c) { const [k, v] = c.split(':'); return k === 'view' ? S.view === v : k === 'rate' ? S.rate === +v : k === 'glass' ? S.glass === (v === '1') : false; }
