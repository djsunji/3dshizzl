// Lektionen «Schritt für Schritt» (gemeinsamer Rahmen): Watch · Try it · Exam tip · Question.
const LESSONS = [
  { g: 'What stops the aircraft' },
  { t: 'Three helpers', s: 'Air, reverse, brakes', set: { scene: 'roll', view: 'side', rev: 'max' },
    b: `<p>71 t touch down at 135 kt. Three things slow the aircraft down. The length of each arrow shows how much it does:</p>
<ul><li><b>Blue:</b> the air, pushed against by flaps and spoilers.</li><li><b>Orange:</b> reverse thrust.</li><li><b>Red:</b> the wheel brakes.</li></ul>
<p>Play it again. The bar in the card shows the three shares, and how they change places while the aircraft gets slower.</p>`,
    acts: [['rev:max', 'Play again'], ['view:chase', 'From behind'], ['view:top', 'From above'], ['view:pilot', 'Pilot’s view'], ['rate:0.5', 'Slow motion'], ['tab:roll', 'Diagram']],
    x: 'Drag and reverse are strongest just after touchdown. The wheel brakes take over as the aircraft slows down.',
    q: { q: 'Which means of slowing down lose most of their effect as speed drops?', a: ['Aerodynamic drag', 'The wheel brakes', 'The nose wheel steering', 'The parking brake'], c: 0, why: 'Drag grows with the square of the speed. At half the speed only a quarter is left.' } },
  { t: 'Who does the work', s: 'Energy in the brakes', set: { scene: 'roll', view: 'gear', rev: 'none' },
    b: `<p>First without reverse: the brakes swallow three quarters of the energy and more, and end at about 420 °C.</p>
<ul><li>Energy goes with the <b>square of the speed</b>. At half the touchdown speed, three quarters are already gone.</li><li>With max reverse the same stop leaves the brakes at about 290 °C.</li><li>Cooler brakes mean less wear and a shorter wait before the next take-off.</li></ul>`,
    acts: [['rev:none', 'No reverse'], ['rev:idle', 'Idle reverse'], ['rev:max', 'Max reverse'], ['view:side', 'From the side'], ['tab:roll', 'Shares']],
    x: 'On a dry runway the wheel brakes do most of the work. Reverse takes some of the energy off them.',
    q: { q: 'An aircraft has slowed from 130 kt to 65 kt. How much of its energy has gone?', a: ['Three quarters', 'One half', 'One quarter', 'Nine tenths'], c: 0, why: 'Half the speed means a quarter of the kinetic energy.' } },
  { t: 'No load, no braking', s: 'Weight on the wheels', set: { scene: 'roll', view: 'side', spo: 'fail', man: '1', rev: 'max' },
    b: `<p>Friction needs load. Here the spoilers stay in, and the pilot presses the pedals fully two seconds after touchdown. Watch the green arrow: it is short.</p>
<ul><li>At touchdown speed the wing still carries more than <b>60 %</b> of the weight.</li><li>The tyres can only brake with what is left. Pressing harder does not help, the antiskid releases the pressure.</li></ul>`,
    acts: [['spo:fail', 'Spoilers in'], ['spo:auto', 'Spoilers out'], ['view:gear', 'At the wheels'], ['view:wing', 'At the wing'], ['rate:0.5', 'Slow motion']],
    x: 'Braking force = friction coefficient × load on the wheels. Lift on the ground reduces it.',
    q: { q: 'Why do the wheel brakes work badly right after touchdown without spoilers?', a: ['The wing still carries much of the weight', 'The brakes are still cold', 'The hydraulic pumps start late', 'The tyres are too hot'], c: 0, why: 'Little load on the wheels means little friction, however hard you press.' } },
  { g: 'Ground spoilers' },
  { t: 'What a spoiler does to the air', s: 'Lift gone, drag up', set: { scene: 'air', view: 'air', ang: 50, kt: 135 },
    b: `<p>You see the A321neo wing cut open, 9 m from the middle, with full flaps. The aircraft rolls at 135 kt. The orange plate is the spoiler, raised to <b>50°</b>.</p>
<ul><li>The air can no longer follow the upper surface. Behind the spoiler it swirls slowly (orange smoke).</li><li>Lift falls from 64 % of the weight to about 14 %.</li><li>Drag grows by about half.</li></ul>`,
    acts: [['ang:0', 'Spoiler in'], ['ang:10', '10°'], ['ang:50', '50°'], ['kt:135', '135 kt'], ['kt:70', '70 kt'], ['tab:sys', 'Sliders']],
    x: 'Ground spoilers are also called lift dumpers. Their main job is to put the weight on the wheels.',
    q: { q: 'What is the main purpose of ground spoilers?', a: ['To destroy lift and load the wheels', 'To roll the aircraft', 'To cool the brakes', 'To lower the nose wheel'], c: 0, why: 'They add drag as well, but the load on the wheels makes the brakes effective.' } },
  { t: 'Weight moves to the wheels', s: 'One second', set: { scene: 'roll', view: 'wing', rev: 'idle' },
    b: `<p>Look at the wing. About one second after touchdown the spoilers are fully up. They are painted orange here, so that you see them.</p>
<ul><li>The card shows how the weight moves from the wing to the wheels.</li><li>The spoilers do three things: they <b>end the lift</b>, they <b>add drag</b> and they <b>start the autobrake</b>.</li><li>On the A320 family all five panels per wing go up as ground spoilers.</li></ul>`,
    acts: [['spo:auto', 'Play again'], ['view:side', 'With the arrows'], ['view:chase', 'From behind'], ['rate:0.5', 'Slow motion'], ['rate:0.25', 'Very slow']],
    x: 'Call out what you see: «Spoilers» if they are out, «No spoilers» if not.',
    q: { q: 'What else depends on ground spoiler extension on the A320 family?', a: ['The start of the autobrake', 'The nose gear lights', 'The cabin pressure', 'The flap retraction'], c: 0, why: 'The autobrake begins to work when the ground spoilers extend.' } },
  { t: 'When they come out', s: 'Lever, wheels, armed', set: { scene: 'sys', view: 'sys', gl: 0, gr: 0 },
    b: `<p>The aircraft hangs in the air, spoilers armed, levers at idle. Nothing happens: the wheels are missing. Put them on the ground one after the other.</p>
<ul><li><b>Full, 50°:</b> armed, both levers at idle or reverse, both main gears on the ground.</li><li><b>Not armed</b> but reverse selected: full extension as well.</li><li>In the air they must never come out. That is why the logic asks for several signs.</li></ul>`,
    acts: [['sit:air', 'In the air'], ['sit:one', 'One main gear'], ['sit:down', 'Both main gears'], ['sit:noarm', 'Not armed'], ['sit:norev', 'Not armed, reverse'], ['tab:sys', 'All switches']],
    x: 'Conditions for full ground spoilers: on the ground on both main gears and thrust levers at idle, or reverse selected.',
    q: { q: 'Spoilers are not armed, both main gears are down. What brings them out on an A320?', a: ['Selecting reverse', 'Lowering the nose wheel', 'Pressing one brake pedal', 'Switching off the autobrake'], c: 0, why: 'With reverse on at least one engine and the other at idle the spoilers extend even if they were not armed.' } },
  { t: 'One wheel first', s: '10° help the other side', set: { scene: 'roll', view: 'chase', spo: 'one' },
    b: `<p>In a crosswind the upwind wheels touch first. The spoilers go to <b>10°</b> only.</p>
<ul><li>That takes a quarter of the effect: enough to help the other wheels down, not enough for a hard drop.</li><li>When the second main gear touches, they go to 50°.</li><li>The autobrake waits for full spoilers. Here the stop takes about 80 m more.</li></ul>`,
    acts: [['spo:one', 'One wheel first'], ['spo:auto', 'Both together'], ['view:wing', 'At the wing'], ['rate:0.25', 'Very slow'], ['tab:sys', 'Logic']],
    x: 'Phased lift dumping: partial extension on one main gear, full extension on both.',
    q: { q: 'Why do the spoilers extend only partly on one main gear?', a: ['To bring the other gear down gently', 'To save hydraulic fluid', 'To allow a go-around with reverse', 'To protect the flaps from heat'], c: 0, why: 'A sudden full loss of lift would drop the aircraft onto the second gear.' } },
  { t: 'No spoilers', s: 'Autobrake does not start', set: { scene: 'roll', view: 'side', spo: 'fail', rev: 'idle' },
    b: `<p>The spoilers fail and the crew only waits. The wing carries on, and the autobrake never gets its start signal. The aircraft runs over the end of the 2,800 m runway.</p>
<ul><li><b>With pedals:</b> the same failure ends after about 1,370 m.</li><li>So the callout «No spoilers» has an answer: check the levers at idle, reverse, and brake <b>by hand, fully</b>.</li></ul>`,
    acts: [['fail:0', 'Only waiting'], ['fail:1', 'With pedals'], ['spo:auto', 'Spoilers normal'], ['view:top', 'From above'], ['tab:roll', 'Diagram']],
    x: 'No ground spoilers means no autobrake. Brake manually at once.',
    q: { q: 'You hear «No spoilers» after touchdown. What must you expect as well?', a: ['The autobrake will not start', 'The reversers close by themselves', 'The antiskid is lost', 'The flaps retract'], c: 0, why: 'On the A320 family the autobrake is triggered by the spoilers.' } },
  { t: 'One lever forgotten', s: 'São Paulo, 2007', set: { scene: 'roll', view: 'side', cas: 'tam' },
    b: `<p>TAM flight 3054, an A320, 17 July 2007, wet runway of <b>1,940 m</b>. The right reverser was locked out. The left lever went to idle and reverse. The right lever stayed in <b>climb</b>.</p>
<ul><li>One lever above idle: no ground spoilers, no autobrake.</li><li>The right engine pushed while the left one reversed.</li><li>The aircraft left the runway at about 90 kt. 199 people died.</li></ul>`,
    acts: [['cas:tam', 'Play again'], ['norm:wet', 'Both levers at idle'], ['view:chase', 'From behind'], ['view:pilot', 'Pilot’s view'], ['sit:forgot', 'Newer logic'], ['tab:roll', 'Events']],
    x: 'Both levers to idle in the flare, also when one reverser is deactivated.',
    q: { q: 'One reverser is deactivated. What do you do with the levers at touchdown?', a: ['Move both to idle, then follow the procedure for reverse', 'Leave the affected one in climb', 'Move only the good one', 'Leave both in climb until the nose is down'], c: 0, why: 'A single lever above idle blocks the ground spoilers and the autobrake.' } },
  { t: 'Not armed', s: 'Little Rock, 1999', set: { scene: 'sys', view: 'sys', arm: 0 },
    b: `<p>American 1420, an MD-82, 1 June 1999: landing in a thunderstorm on a wet runway. Nobody had armed the spoilers, and nobody noticed that they stayed in.</p>
<ul><li>The investigation found that with spoilers the aircraft would have been about <b>75 kt slower</b> at the end of the runway.</li><li>It ran over the end. 11 people died.</li></ul>
<p>Arm them here and compare.</p>`,
    acts: [['arm:0', 'Not armed'], ['arm:1', 'Armed'], ['sit:norev', 'Not armed, reverse'], ['view:front', 'From the front'], ['tab:sys', 'All switches']],
    x: 'Arming the spoilers is a landing checklist item. After touchdown you look and call.',
    q: { q: 'What should have revealed the missing spoilers in Little Rock?', a: ['A look at the lever and a callout after touchdown', 'The weather radar', 'The stall warning', 'The cabin crew'], c: 0, why: 'The check after touchdown is the last net if arming was forgotten.' } },
  { g: 'Autobrake' },
  { t: 'You choose a deceleration', s: 'LO or MED', set: { scene: 'roll', view: 'side', ab: 'med', rev: 'idle' },
    b: `<p>The autobrake does not set a brake pressure. It keeps a <b>deceleration</b>. On the A320 family:</p>
<ul><li><b>LO:</b> 1.7 m/s², starts about 4 s after the spoilers.</li><li><b>MED:</b> 3 m/s², starts after about 2 s.</li><li><b>MAX</b> is for a rejected take-off, not for landing.</li></ul>
<p>In the card the white mark in the bar is the target. Air and reverse count too, and the brakes only fill the gap.</p>`,
    acts: [['ab:lo', 'LO'], ['ab:med', 'MED'], ['ab:off', 'Off, pedals'], ['view:gear', 'At the wheels'], ['tab:roll', 'Diagram']],
    x: 'Autobrake = a selected rate of deceleration, not a fixed pressure.',
    q: { q: 'What does the autobrake keep constant?', a: ['The deceleration', 'The brake pressure', 'The brake temperature', 'The wheel speed'], c: 0, why: 'It adds just as much braking as is missing to reach the selected deceleration.' } },
  { t: 'Why LO waits', s: 'Let the others work first', set: { scene: 'roll', view: 'side', ab: 'lo', rev: 'max' },
    b: `<p>LO starts late on purpose. In the first seconds the air and the reversers are strongest, and they work for free.</p>
<ul><li>With LO and max reverse the brakes stay below about 160 °C.</li><li>The price is distance: about 470 m more than with MED on this dry runway.</li><li>So LO is for long, dry runways. MED is for short or wet ones.</li></ul>`,
    acts: [['ab:lo', 'LO'], ['ab:med', 'MED'], ['rev:max', 'Max reverse'], ['rev:none', 'No reverse'], ['tab:roll', 'Diagram']],
    x: 'A lower autobrake setting means a later start and a longer landing distance.',
    q: { q: 'Which landing suits autobrake LO?', a: ['A long, dry runway', 'A short, wet runway', 'A runway with snow', 'A landing without spoilers'], c: 0, why: 'The brakes start late and gently, so you need distance in hand.' } },
  { t: 'Same distance, cooler brakes', s: 'Reverse with autobrake', set: { scene: 'roll', view: 'side', ab: 'med', rev: 'max' },
    b: `<p>Dry runway, autobrake MED. Try the three reverse settings and compare the stopping point. It hardly moves.</p>
<ul><li>The autobrake holds 3 m/s² in all three cases. More reverse means <b>less brake</b>, not a shorter stop.</li><li>What changes is the temperature: about 420, 370 and 290 °C.</li></ul>`,
    acts: [['rev:none', 'No reverse'], ['rev:idle', 'Idle reverse'], ['rev:max', 'Max reverse'], ['surf:slip', 'Now slippery'], ['surf:dry', 'Dry'], ['tab:roll', 'Diagram']],
    x: 'On a dry runway with autobrake, reverse saves the brakes but hardly shortens the landing.',
    q: { q: 'Dry runway, autobrake MED reaches its target. You add max reverse. What happens?', a: ['The brakes work less, the distance stays about the same', 'The distance is halved', 'The brakes work harder', 'The autobrake switches off'], c: 0, why: 'The target deceleration stays the same. Reverse only takes over part of the work.' } },
  { t: 'The DECEL light', s: '80 % of the target', set: { scene: 'roll', view: 'pilot', ab: 'med', surf: 'slip', rev: 'max' },
    b: `<p>DECEL lights up when the aircraft reaches <b>80 %</b> of the selected deceleration.</p>
<ul><li>Compare the runways and look at the DECEL lamp in the card.</li><li>On the slippery runway it goes out again while the aircraft slows down. The brakes work, but the tyres cannot give more.</li><li>So a dark light does not prove a brake failure. It says: the target is not reached.</li><li>It also does not prove that the <b>brakes</b> work. Reverse and drag alone can light it.</li></ul>`,
    acts: [['surf:slip', 'Slippery'], ['surf:dry', 'Dry'], ['rev:none', 'No reverse'], ['rev:max', 'Max reverse'], ['view:gear', 'At the wheels'], ['tab:roll', 'Diagram']],
    x: 'DECEL = 80 % of the selected deceleration, from all sources together.',
    q: { q: 'DECEL stays dark on a slippery runway with MED. What does that mean?', a: ['80 % of the target is not reached', 'The brakes have certainly failed', 'The reversers are locked', 'The spoilers are not armed'], c: 0, why: 'The runway may not give enough friction for 3 m/s², although the brakes work.' } },
  { t: 'Taking over', s: 'Pedals switch it off', set: { scene: 'roll', view: 'gear', cas: 'take' },
    b: `<p>At 60 kt the pilot presses the pedals. The autobrake switches off, and from now on the feet decide.</p>
<ul><li>Usual ways to end it: enough pressure on the pedals, the autobrake button, or stowing the spoilers.</li><li>Switch it off before about <b>20 kt</b>, or the aircraft stops on the runway.</li><li>In doubt you may always take over. Full manual braking stops shorter than MED on a dry runway.</li></ul>`,
    acts: [['cas:take', 'Pedals at 60 kt'], ['ab:med', 'Autobrake to the end'], ['ped:1', 'Full pedals'], ['view:side', 'From the side'], ['tab:roll', 'Diagram']],
    x: 'Manual braking always has priority over the autobrake.',
    q: { q: 'What happens to the autobrake when you press the pedals firmly?', a: ['It disconnects', 'It adds its pressure to yours', 'It switches from LO to MED', 'It ignores the pedals'], c: 0, why: 'The pilot’s input wins and the autobrake disarms.' } },
  { g: 'Thrust reversers' },
  { t: 'Cascades', s: 'Only the cold stream turns', set: { scene: 'eng', view: 'cut', k: 1, kt: 120, n: 1 },
    b: `<p>The LEAP-1A is cut open. Follow the air when the reverser is open:</p>
<ul><li>The <b>sleeve</b> slides back by about half a metre.</li><li>It pulls the <b>blocker doors</b> into the fan duct.</li><li>The cold fan air finds the way closed. It leaves through the <b>cascades</b>, whose vanes turn it forward.</li></ul>`,
    acts: [['k:0', 'Stowed'], ['k:0.5', 'Half'], ['k:1', 'Deployed'], ['view:cut', 'Cut open'], ['view:whole', 'From outside'], ['view:casc', 'Closer']],
    x: 'Cold stream reverser: translating sleeve, blocker doors, cascade vanes. High bypass engines reverse only the fan air.',
    q: { q: 'Which part of the airflow does a cascade reverser on a high bypass engine turn?', a: ['The fan air', 'The core exhaust', 'Both streams', 'The bleed air'], c: 0, why: 'The fan makes most of the thrust, and its cold air is easy to redirect.' } },
  { t: 'The core still pushes', s: 'Why reverse is moderate', set: { scene: 'eng', view: 'cut', k: 1, kt: 120, n: 1 },
    b: `<p>Look at the orange stream: the hot core gas still leaves to the rear and pushes the aircraft <b>forward</b>.</p>
<ul><li>The fan air does not go straight forward either. It leaves at an angle.</li><li>So max reverse gives only a fraction of the take-off thrust. In this model one engine brakes with about 40 kN. At take-off it pushes with more than 100 kN.</li></ul>`,
    acts: [['k:1', 'Deployed'], ['n:1', 'Max reverse'], ['n:0', 'Idle reverse'], ['view:whole', 'From outside'], ['tab:eng', 'Forces']],
    x: 'Net reverse = turned fan air plus intake drag, minus the forward thrust of the core.',
    q: { q: 'Why is reverse thrust much smaller than take-off thrust on a turbofan?', a: ['The core stream still pushes forward and the fan air leaves at an angle', 'The fan turns backwards', 'Only one engine may be used', 'The fuel flow is cut'], c: 0, why: 'Only the fan air is turned, and it does not go straight forward.' } },
  { t: 'Buckets', s: 'Boeing 737-200', set: { scene: 'tgt', view: 'tgt', k: 1, kt: 100, n: 1 },
    b: `<p>Older low bypass engines like the JT8D mix fan and core air in one nozzle. Two <b>buckets</b> close behind it and throw the <b>whole jet</b> forward.</p>
<ul><li>That is a target reverser. It turns hot and cold air.</li><li>On the 737-200 the buckets are tilted, so that the jet does not blow straight at the flaps and the ground.</li><li>With the engine above idle, dust and stones fly forward. That is why reverse is chosen with care on gravel.</li></ul>`,
    acts: [['k:0', 'Stowed'], ['k:0.5', 'Half'], ['k:1', 'Deployed'], ['view:tgt', 'From behind'], ['view:tgt2', 'From the side'], ['scene:eng', 'Cascades again']],
    x: 'Target (bucket) reversers turn the whole jet. Cascade reversers turn the fan air only.',
    q: { q: 'What does a target reverser do?', a: ['It closes two buckets behind the nozzle and turns the whole jet', 'It turns the fan blades', 'It opens cascades in the fan duct', 'It reverses the core rotation'], c: 0, why: 'The buckets catch the mixed jet behind the nozzle.' } },
  { t: 'Strong when fast', s: 'Select it early', set: { scene: 'roll', view: 'side', surf: 'slip', cas: 'late' },
    b: `<p>Slippery runway. Here the crew selects reverse only <b>15 s after touchdown</b>. The white line shows a normal landing.</p>
<ul><li>Reverse depends little on friction, so it counts most when the runway is slippery.</li><li>At high speed the engines must also slow down all the air they swallow. That adds to the braking.</li><li>And each second at 120 kt costs more than 60 m.</li></ul>
<p>In Chicago Midway in 2005 the reversers of a 737 came out about 15 s after touchdown. The aircraft ran over the end of the snowy runway.</p>`,
    acts: [['cas:late', '15 s late'], ['norm:slip', 'At once'], ['view:chase', 'From behind'], ['tab:eng', 'Force and speed'], ['tab:roll', 'Diagram']],
    x: 'Reverse thrust is most effective at high speed. Select it immediately after touchdown of the main wheels.',
    q: { q: 'When is reverse thrust most effective?', a: ['At high speed, right after touchdown', 'Below 60 kt', 'Just before the turn-off', 'Equally at every speed'], c: 0, why: 'Intake drag grows with speed, and the high speed part of the roll uses the most runway.' } },
  { t: 'Seventy knots', s: 'Back to idle reverse', set: { scene: 'eng', view: 'whole', k: 1, kt: 40, n: 1 },
    b: `<p>40 kt with max reverse. The turned air now reaches far ahead, and the engine sucks it in again (yellow).</p>
<ul><li>Own exhaust in the inlet disturbs the flow. The compressor may stall.</li><li>The air also whirls up stones, water and snow in front of the inlet.</li><li>So: at about <b>70 kt</b> back to idle reverse, and stow it at taxi speed. In an emergency max reverse may stay on until the aircraft stops.</li></ul>`,
    acts: [['kt:130', '130 kt'], ['kt:80', '80 kt'], ['kt:40', '40 kt'], ['n:1', 'Max reverse'], ['n:0', 'Idle reverse'], ['view:cut', 'Cut open']],
    x: 'Max reverse at low speed: re-ingestion, compressor stall, foreign object damage. Reduce at about 70 kt, or as your manual says.',
    q: { q: 'Why is reverse reduced to idle at about 70 kt?', a: ['The engine can suck in its own exhaust and debris', 'The brakes would get too cold', 'The spoilers retract at 70 kt', 'The autobrake needs forward thrust'], c: 0, why: 'At low speed the airflow no longer carries the turned jet away from the inlet.' } },
  { t: 'Idle or max?', s: 'Dry or slippery', set: { scene: 'roll', view: 'top', surf: 'slip', rev: 'none' },
    b: `<p>Slippery runway, autobrake MED. Compare the stopping points:</p>
<ul><li>No reverse: about 2,280 m. The engines even push a little at idle.</li><li>Idle reverse: about 1,930 m.</li><li>Max reverse: about 1,680 m.</li></ul>
<p>Now the same on the dry runway: the difference is gone. On long dry runways many operators use idle reverse, because it saves noise, fuel and engine life.</p>`,
    acts: [['rev:none', 'No reverse'], ['rev:idle', 'Idle reverse'], ['rev:max', 'Max reverse'], ['surf:dry', 'Dry'], ['surf:slip', 'Slippery'], ['tab:roll', 'Diagram']],
    x: 'The poorer the friction, the more reverse is worth. Even idle reverse removes the forward idle thrust.',
    q: { q: 'On which runway does max reverse shorten the landing most?', a: ['A slippery one', 'A dry one', 'A grooved wet one', 'It makes no difference'], c: 0, why: 'The brakes cannot reach the target there, so every other force counts fully.' } },
  { t: 'Pulling to one side', s: 'One reverser only', set: { scene: 'roll', view: 'chase', cas: 'inop' },
    b: `<p>The left reverser is locked out. Only the right engine brakes, so the nose wants to go <b>right</b>.</p>
<ul><li>At high speed the rudder holds it easily. As speed drops, rudder and then nose wheel steering take turns.</li><li>On a slippery runway with crosswind it gets hard. If the aircraft drifts, reduce reverse first, then steer back.</li><li>On aircraft with engines at the tail the reverse air can also blanket the rudder. In Little Rock that played a role.</li></ul>`,
    acts: [['cas:inop', 'Right side only'], ['rev:max', 'Both sides'], ['view:top', 'From above'], ['view:pilot', 'Pilot’s view'], ['rate:0.5', 'Slow motion']],
    x: 'Asymmetric reverse yaws towards the working reverser. Losing direction: reduce to idle reverse.',
    q: { q: 'Only the right reverser works. Where does the nose want to go?', a: ['To the right', 'To the left', 'Straight on', 'Up'], c: 0, why: 'The right engine holds the aircraft back on its side.' } },
  { t: 'Three locks', s: 'Lauda Air 004, 1991', set: { scene: 'eng', view: 'casc', k: 0, kt: 135, n: 0 },
    b: `<p>In flight a reverser must never open. The <b>sleeve</b> is held by three locks, and it moves only when all of them are open.</p>
<ul><li>Open the locks one by one and see what happens.</li><li>Lauda Air 004, a Boeing 767, 26 May 1991: the left reverser opened in the climb near 25,000 ft. The wing behind it lost a quarter of its lift. 223 people died.</li><li>Recovery was possible only within 4 to 6 seconds.</li><li>Afterwards an additional lock with its own power supply was required.</li></ul>`,
    acts: [['lock:0', 'Lock 1'], ['lock:1', 'Lock 2'], ['lock:2', 'Lock 3'], ['view:whole', 'From outside'], ['view:casc', 'Closer']],
    x: 'Reversers have several independent locks and work only with the aircraft on the ground.',
    q: { q: 'Why did an extra lock become mandatory on reversers after 1991?', a: ['So that no single fault can open them in flight', 'To make them open faster', 'To reduce noise', 'To save hydraulic pressure'], c: 0, why: 'The Lauda Air accident showed that an opening at high speed can be impossible to control.' } },
  { t: 'Reverse means full stop', s: 'No go-around any more', set: { scene: 'try', view: 'side', tf: 'none', ts: 'dry' },
    b: `<p>Once reverse is selected, the landing is final. Try the mistake: land, select reverse, then press TOGA.</p>
<ul><li>A sleeve needs about two seconds to close, and it may stick. Then one engine pushes with full thrust while the other one still reverses or stays at idle.</li><li>That happened to an A300-600 in 2012 after a bounce: one reverser stayed half open in the go-around.</li></ul>`,
    acts: [['tf:none', 'Land again'], ['view:chase', 'From behind'], ['view:pilot', 'Pilot’s view'], ['tab:try', 'Result']],
    x: 'After reverse is selected, a full-stop landing must be made.',
    q: { q: 'You have selected reverse and now doubt that you can stop. What do you do?', a: ['Stay on the ground with full braking and max reverse', 'Set TOGA and go around', 'Stow reverse and wait', 'Retract the flaps'], c: 0, why: 'A go-around with a reverser in transit can end in loss of control. The landing is final.' } },
  { g: 'Numbers and your turn' },
  { t: 'What counts on paper', s: '60 % and 115 %', set: { scene: 'roll', view: 'top', ab: 'off', man: '1', rev: 'none' },
    b: `<p>The certified dry landing distance is flown like this: full manual braking, spoilers, <b>no reverse</b>. Here the aircraft stops after about 1,210 m.</p>
<ul><li>Before departure a jet must fit into <b>60 %</b> of the landing distance available. So the distance is multiplied by 1.67.</li><li>Wet runway: another <b>15 %</b> on top.</li><li>In flight the crew calculates again for the real conditions, with autobrake and with the reverse they plan to use.</li></ul>`,
    acts: [['ped:1', 'Certified style'], ['ab:med', 'MED instead'], ['ab:lo', 'LO instead'], ['surf:wet', 'Wet'], ['tab:roll', 'Diagram']],
    x: 'Jets: planned landing distance at most 60 % of the LDA at destination, wet 115 % of that. The dry certified distance has no credit for reverse.',
    q: { q: 'Is reverse thrust included in the certified dry landing distance?', a: ['No, it is an extra margin', 'Yes, max reverse on all engines', 'Yes, idle reverse', 'Only on runways shorter than 2,000 m'], c: 0, why: 'The dry distance is shown with brakes and spoilers only.' } },
  { t: 'Four callouts', s: 'Look, call, act', set: { scene: 'roll', view: 'pilot', ab: 'med', rev: 'max' },
    b: `<p>Listen to the pilot monitoring, top left. After touchdown four things are checked, always in the same order:</p>
<ul><li><b>«Spoilers»</b> They are out.</li><li><b>«Reverse green»</b> Both sleeves are fully open.</li><li><b>«Decel»</b> The deceleration is there.</li><li><b>«Seventy knots»</b> Reverse back to idle.</li></ul>
<p>If one of them is missing, the callout says so: «No spoilers», «No reverse», «No decel». Then you brake with the pedals.</p>`,
    acts: [['rev:max', 'Play again'], ['fail:0', 'What is missing?'], ['cas:inop', 'And now?'], ['view:side', 'From the side'], ['rate:0.5', 'Slow motion'], ['tab:roll', 'Events']],
    x: 'Spoilers, reverse, decel: check them within the first seconds. Wording differs between operators.',
    q: { q: 'You hear «Spoilers, reverse green, no decel». What is your action?', a: ['Brake with the pedals', 'Go around', 'Stow the reversers', 'Retract the spoilers'], c: 0, why: 'The deceleration is missing, so you take over with manual braking.' } },
  { t: 'Stop it yourself', s: 'Levers and pedals', set: { scene: 'try', view: 'chase', tf: 'none', ts: 'wet' },
    b: `<p>Wet runway, autobrake MED, nothing fails. The levers are on the right of the picture.</p>
<ul><li>At «Retard» press <b>Idle</b>.</li><li>Touchdown: <b>Rev idle</b> or <b>Max rev</b>.</li><li>Follow the callouts. At 70 kt go back to <b>Rev idle</b>.</li></ul>
<p>The tab «Try» shows your result.</p>`,
    acts: [['tf:none', 'Again'], ['ts:dry', 'Dry'], ['ts:slip', 'Slippery'], ['view:pilot', 'Pilot’s view'], ['tab:try', 'Result']],
    x: 'Order after touchdown: idle, spoilers, reverse, deceleration, 70 kt.',
    q: { q: 'What must happen first so that spoilers and autobrake can work?', a: ['Both thrust levers at idle', 'The nose wheel on the ground', 'Max reverse', 'Speed below 100 kt'], c: 0, why: 'A lever above idle tells the system that you may want to fly away.' } },
  { t: 'Something fails', s: 'Surprise', set: { scene: 'try', view: 'pilot', tf: 'any', ts: 'wet' },
    b: `<p>Now something may be missing: the spoilers, the autobrake, one reverser, or nothing at all. You find out after touchdown.</p>
<ul><li>Look at the lamps in the card and at the callout.</li><li>If the deceleration is missing, push the <b>pedal slider</b> to the right at once.</li></ul>`,
    acts: [['tf:any', 'Surprise me'], ['tf:spo', 'No spoilers'], ['tf:ab', 'No autobrake'], ['tf:revL', 'One reverser'], ['view:side', 'From the side'], ['tab:try', 'Result']],
    x: 'If you do not feel the deceleration, do not search for the reason. Press the pedals.',
    q: { q: 'The spoilers did not extend. What gives you the shortest stop?', a: ['Full pedals and max reverse at once', 'Waiting for the autobrake', 'Reverse only', 'Pulling the stick back'], c: 0, why: 'The autobrake will not start without spoilers. Pedals and reverse are what is left.' } },
];
let LES = null, curLes = -1;
const lessonItems = LESSONS.filter(l => !l.g);
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'reversers', open: setupLesson, act, isActive }); }
function loadSet(s) { Object.assign(S, STD); for (const n in STD) if (s[n] !== undefined) S[n] = s[n]; S.locks = S.k > 0 ? 'ooo' : 'ccc'; S.rate = 1; }
function setupLesson(k) { curLes = k; if (k < 0) return; const s = lessonItems[k].set; loadSet(s); setScene(s.scene, s.view); S.play = true; syncUi(); }
function openLesson(k) { if (k < 0) LES.list(); else LES.open(k, 0); }
// Szene wechseln und die Ansicht behalten, wenn es sie dort gibt
function toScene(sc) { setScene(sc, VLIST[sc].includes(S.view) ? S.view : VLIST[sc][0]); }
// Lagen der Spoilerlogik: [scharf, linker Hebel, rechter Hebel, linkes Bein, rechtes Bein]
const SIT = { air: [1, 'idle', 'idle', 0, 0], one: [1, 'idle', 'idle', 1, 0], down: [1, 'idle', 'idle', 1, 1], noarm: [0, 'idle', 'idle', 1, 1], norev: [0, 'revi', 'revi', 1, 1], forgot: [1, 'idle', 'cl', 1, 1] }, SITK = ['arm', 'll', 'lr', 'gl', 'gr'];
const lockK = () => { S.k = S.locks === 'ooo' ? 1 : 0; };
function replay() { recompute(); setTime(startT()); placeAll(0, true); go(S.view, true); }
// Knöpfe in den Lektionen und im Menü
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1), n = +v, need = sc => { if (S.scene !== sc) toScene(sc); };
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'rate') { S.rate = S.rate === n ? 1 : n; if (running()) { if (S.t >= RUN.T - 0.1 || S.t > RUN.e('td').t + 8) setTime(startT()); S.play = true; } syncUi(); return; }
  if (k === 'scene') { if (S.scene === v) return; if (v === 'air') { S.ang = 50; S.kt = 135; } if (v === 'tgt') { S.k = 1; S.kt = 100; S.n = 1; } if (v === 'eng') { S.locks = 'ooo'; S.k = 1; S.kt = 120; S.n = 1; } toScene(v); S.play = true; syncUi(); return; }
  if (k === 'view') {
    if (!viewList().includes(v)) { const l = curLes >= 0 ? lessonItems[curLes].set : null, sc = l && VLIST[l.scene].includes(v) ? l.scene : Object.keys(VLIST).find(q => VLIST[q].includes(v)); if (l && l.scene === sc) loadSet(l); setScene(sc, v); }
    else { go(v); if (running() && S.t >= RUN.T - 0.1) setTime(startT()); }
    if (S.scene !== 'try' || !TRY.res) S.play = true; syncUi(); return;
  }
  if (k === 'ang') { S.ang = n; need('air'); S.play = true; syncUi(); return; }
  if (k === 'kt') { S.kt = n; if (!/^(air|eng|tgt)$/.test(S.scene)) toScene('eng'); S.play = true; syncUi(); return; }
  if (k === 'k' || k === 'n') { S[k] = n; if (k === 'k') S.locks = n > 0 ? 'ooo' : 'ccc'; if (!/^(eng|tgt)$/.test(S.scene)) toScene('eng'); S.play = true; syncUi(); return; }
  if (k === 'lock') { const L = S.locks.split(''); L[n] = L[n] === 'o' ? 'c' : 'o'; S.locks = L.join(''); lockK(); need('eng'); S.play = true; syncUi(); return; }
  if (k === 'sit') { SITK.forEach((q, j) => { S[q] = SIT[v][j]; }); need('sys'); S.play = true; syncUi(); return; }
  if (/^(arm|gl|gr)$/.test(k)) { S[k] = n; need('sys'); S.play = true; syncUi(); return; } if (k === 'll' || k === 'lr') { S[k] = v; need('sys'); S.play = true; syncUi(); return; }
  if (/^(ts|ta|tf|new)$/.test(k)) { if (k === 'ts') S.ts = v; if (k === 'ta') S.tab_ = v; if (k === 'tf') S.tf = v; if (S.scene !== 'try') toScene('try'); else { tryReset(); placeAll(0, true); go(S.view, true); } syncUi(); return; }
  // Landung: Fälle und einzelne Knöpfe
  if (k === 'cas') S.cas = v; else if (k === 'fail') { S.cas = ''; S.spo = 'fail'; S.man = v; } else if (k === 'ped') { S.cas = ''; S.ab = 'off'; S.man = '1'; S.spo = 'auto'; } else if (k === 'norm') { S.cas = ''; S.surf = v; S.spo = 'auto'; S.ab = 'med'; S.man = '0'; S.rev = 'max'; }
  else if (/^(surf|spo|ab|rev|man)$/.test(k)) { if (S.cas) { const c = CASES[S.cas].c; S.surf = c.surf; S.spo = 'auto'; S.ab = c.ab; S.rev = c.rev === 'full' ? 'max' : c.rev; S.man = '0'; S.cas = ''; } S[k] = v; if (k === 'ab') S.man = v === 'off' ? '1' : '0'; if (k === 'spo' && v !== 'fail' && S.ab !== 'off') S.man = '0'; } else return;
  if (S.scene !== 'roll') toScene('roll'); else replay(); S.play = true; syncUi();
}
function isActive(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1), sc = S.scene, en = sc === 'eng' || sc === 'tgt';
  if (k === 'view') return S.view === v; if (k === 'scene') return sc === v; if (k === 'rate') return running() && S.rate === +v; if (k === 'ang') return sc === 'air' && S.ang === +v; if (k === 'kt') return labOn() && S.kt === +v; if (k === 'k') return en && S.k === +v; if (k === 'n') return en && S.n === +v; if (k === 'lock') return en && S.locks[+v] === 'o';
  if (k === 'sit') return sc === 'sys' && SITK.every((q, j) => S[q] === SIT[v][j]); if (/^(arm|gl|gr)$/.test(k)) return sc === 'sys' && S[k] === +v; if (k === 'll' || k === 'lr') return sc === 'sys' && S[k] === v; if (k === 'ts') return S.ts === v; if (k === 'ta') return S.tab_ === v; if (k === 'tf') return sc === 'try' && S.tf === v;
  if (!running()) return false; if (k === 'cas') return S.cas === v; if (S.cas) return false; if (k === 'fail') return S.spo === 'fail' && S.man === v; if (k === 'ped') return S.ab === 'off' && S.man === '1' && S.spo === 'auto'; if (k === 'norm') return S.surf === v && S.spo === 'auto' && S.ab === 'med' && S.man === '0' && S.rev === 'max'; if (/^(surf|spo|ab|rev|man)$/.test(k)) return S[k] === v; return false;
}
