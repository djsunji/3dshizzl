// Lektionen «Schritt für Schritt» (gemeinsamer Rahmen): Watch · Try it · Exam tip · Question.
const LESSONS = [
  { g: 'Off the runway' },
  { t: 'Two ways off', s: 'Overrun and veer-off', set: { scene: 'over', view: 'rwyend', fl: 'tail+spd+high+flt+wat+rev+brk', at: 'end' },
    b: `<p>A <b>runway excursion</b> means the aircraft leaves the runway surface during take-off or landing. There are two kinds:</p>
<ul><li><b>Overrun</b>: it runs off the end, because the energy is not gone in time.</li><li><b>Veer-off</b>: it leaves over the side, because the crew loses direction.</li></ul>`,
    acts: [['ovr:1', 'Overrun'], ['veer:1', 'Veer-off'], ['view:chase', 'Behind']],
    x: 'Runway excursion: a veer-off or an overrun off the runway surface. A runway incursion is something else: somebody is on the runway who must not be there.',
    q: { q: 'What is a runway excursion?', a: ['An aircraft veers off or overruns the runway surface', 'A vehicle enters the runway without clearance', 'An aircraft lands on the wrong runway', 'A go-around below minimum'], c: 0, why: 'Excursion: off the runway. Incursion: wrongly onto it.' } },
  { t: 'Mostly after landing', s: '435 of 548 accidents', set: { scene: 'over', view: 'side', fl: 'tail+spd+high+flt+wat+rev+brk' },
    b: `<p>The Flight Safety Foundation studied 548 excursion accidents from 1995 to 2008:</p>
<ul><li><b>435 at landing</b>: 230 veer-offs and 205 overruns.</li><li><b>113 at take-off</b>. The most common reason there: rejected above V<sub>1</sub>.</li><li>The most common factor in landing overruns: <b>touching down too far or too fast</b>, in 118 of 205. In 107 of them a go-around was due and nobody flew it.</li></ul>`,
    acts: [['ovr:1', 'Overrun'], ['veer:1', 'Veer-off'], ['set:', 'Normal landing']],
    x: 'Four out of five runway excursions happen at landing. Top factors: no go-around, long or fast touchdown, contaminated runway, unstabilised approach.',
    q: { q: 'In which phase do most runway excursions happen?', a: ['Landing', 'Take-off', 'Taxiing', 'Line-up'], c: 0, why: '435 of the 548 accidents studied were landings.' } },
  { t: 'What is normal', s: '1,230 of 2,100 m', set: { scene: 'over', view: 'map' },
    b: `<p>A321neo, 71 t, wet runway of 2,100 m. Everything goes right:</p>
<ul><li>50 ft and 140 kt over the threshold.</li><li>Touchdown after about 430 m.</li><li>Spoilers, reverse and brakes at once. The aircraft stops after about <b>1,230 m</b>.</li></ul>
<p>That leaves about 870 m. All of it is reserve.</p>`,
    acts: [['set:', 'Play again'], ['view:side', 'From the side'], ['view:pilot', 'Pilot’s view'], ['tab:over', 'Diagram']],
    x: 'Landing distance is measured from 50 ft over the threshold to the full stop. In flight, at least 15 % is added to the calculated distance.',
    q: { q: 'Where does the landing distance begin?', a: ['50 ft above the threshold', 'At the touchdown point', 'At the start of the approach lights', 'Where reverse is selected'], c: 0, why: 'The distance in the air counts too. That is why height at the threshold costs runway.' } },
  { t: 'Where could you still stop?', s: 'The line on the runway', set: { scene: 'over', view: 'chase', fl: 'rev+brk', at: 'td' },
    b: `<p>The coloured line shows the point where the aircraft would stop if you braked as hard as possible <b>from this moment on</b>.</p>
<ul><li>As long as you brake well, it hardly moves.</li><li>Every second without braking pushes it forward.</li><li>Green: plenty of reserve. Amber: less than 250 m. Red: the line lies behind the end. Then nothing helps any more.</li></ul>`,
    acts: [['set:', 'Normal landing'], ['set:rev+brk', 'Weak braking'], ['set:tail+spd+high+flt+wat+rev+brk', 'All mistakes'], ['view:map', 'Whole runway']],
    x: 'You notice an overrun late: the speed at the end is what is left over from mistakes much earlier.',
    q: { q: 'Reverse and brakes come 5 seconds late. What happens to the stopping point?', a: ['It moves further down the runway', 'It stays where it was', 'It moves closer', 'Only the brake temperature changes'], c: 0, why: 'At 130 kt every second without braking costs more than 60 m.' } },
  { g: 'Seven small mistakes' },
  { t: '10 kt of tailwind', s: 'More speed over the ground', set: { scene: 'over', view: 'map', fl: 'tail' },
    b: `<p>The airspeed is right, but the wind pushes from behind. Over the ground the aircraft is 20 kt faster than with 10 kt of headwind.</p>
<ul><li>Here 10 kt tailwind cost about <b>150 m</b> compared with calm air.</li><li>FAA rule of thumb: the first 10 kt of tailwind add about 21 % to the landing distance.</li></ul>`,
    acts: [['m:tail', 'Tailwind on or off'], ['view:side', 'From the side'], ['tab:over', 'Diagram']],
    x: 'Tailwind lengthens the landing distance strongly. The brakes must remove the ground speed, not the airspeed.',
    q: { q: 'Why does a tailwind lengthen the landing roll?', a: ['The ground speed at touchdown is higher', 'The airspeed at touchdown is higher', 'The brakes get wet', 'The spoilers stay in'], c: 0, why: 'Indicated speed is the same. Ground speed, and with it the energy, is higher.' } },
  { t: '10 kt too fast', s: 'Energy grows with the square', set: { scene: 'over', view: 'map', fl: 'spd' },
    b: `<p>Now the aircraft crosses the threshold with 150 instead of 140 kt.</p>
<ul><li>7 % more speed is about 15 % more energy.</li><li>On top, the aircraft floats longer in the flare.</li><li>Cost here: about <b>160 m</b>. Rule of thumb: 10 % too fast, 20 % more distance.</li></ul>`,
    acts: [['m:spd', 'Too fast on or off'], ['set:tail+spd', 'With tailwind'], ['view:side', 'From the side'], ['tab:over', 'Diagram']],
    x: '10 % more approach speed gives about 20 % more landing distance.',
    q: { q: 'Your speed at the threshold is 10 % too high. About how much does the landing distance grow?', a: ['20 %', '5 %', '10 %', '50 %'], c: 0, why: 'Energy grows with the square of the speed: 1.1 × 1.1 is 1.21.' } },
  { t: '80 ft at the threshold', s: 'High means long', set: { scene: 'over', view: 'map', fl: 'high' },
    b: `<p>30 ft too high at the threshold does not look dramatic from the cockpit.</p>
<ul><li>On a 3° path 30 ft of height are about <b>175 m</b> of distance.</li><li>All of it is lost in the air, where you cannot brake.</li><li>Do not dive for the runway: that turns height into speed.</li></ul>`,
    acts: [['m:high', '80 ft on or off'], ['view:side', 'From the side'], ['view:pilot', 'Pilot’s view'], ['tab:over', 'Diagram']],
    x: 'Rule of thumb: 10 ft too high at the threshold cost about 200 ft, 60 m, of runway.',
    q: { q: 'You cross the threshold at 100 ft instead of 50 ft on a 3° path. About how much further do you touch down?', a: ['300 m', '50 m', '100 m', '1,000 m'], c: 0, why: '50 ft are 15 m. Divided by the tangent of 3° that gives about 290 m.' } },
  { t: 'Waiting for a soft landing', s: '3 s of floating', set: { scene: 'over', view: 'side', fl: 'flt' },
    b: `<p>The aircraft floats a metre above the runway while the pilot waits for a gentle touch.</p>
<ul><li>At 135 kt that uses up almost <b>70 m every second</b>.</li><li>In the air the aircraft slows down far less than with brakes and reverse.</li><li>A firm touchdown at the right point is a good landing.</li></ul>`,
    acts: [['m:flt', 'Floating on or off'], ['view:map', 'Whole runway'], ['set:spd+flt', 'Fast and floating'], ['tab:over', 'Diagram']],
    x: 'Do not hold off for a smooth landing. A long flare uses runway, and on a wet runway a soft touchdown favours aquaplaning.',
    q: { q: 'What is the best landing on a short wet runway?', a: ['Firm, at the aiming point', 'As soft as possible', 'Late, to save the tyres', 'With a long hold-off to lose speed'], c: 0, why: 'A positive touchdown breaks through the water film, compresses the gear and starts the spoilers.' } },
  { t: 'Less grip than reported', s: 'Braking only medium', set: { scene: 'over', view: 'chase', fl: 'wat', at: 'td' },
    b: `<p>The report said good, but a shower has just passed.</p>
<ul><li>With less grip the brakes do less. Here that costs about <b>170 m</b>, even though spoilers and reverse work normally.</li><li>So calculate again before the descent, with the weather at landing time and not with the figures from dispatch.</li><li>Decide in advance: with which reported braking action do we no longer land?</li></ul>`,
    acts: [['m:wat', 'Less grip on or off'], ['view:map', 'Whole runway'], ['view:side', 'From the side'], ['tab:over', 'Diagram']],
    x: 'Landing distance assessment in flight: actual weather, runway condition report, planned braking, plus at least 15 %.',
    q: { q: 'Which data belong to the landing distance assessment before descent?', a: ['Current weather and runway condition', 'The weather used at dispatch', 'The figures of the last flight', 'Only the runway length'], c: 0, why: 'Dispatch figures are hours old. What counts is the runway you land on.' } },
  { t: 'Reverse 10 s late', s: 'Best at high speed', set: { scene: 'over', view: 'chase', fl: 'rev', at: 'td' },
    b: `<p>The crew thinks of something else, and the levers move only after ten seconds.</p>
<ul><li>Reverse thrust acts strongest at high speed. The first seconds are worth the most.</li><li>On a dry runway the brakes hide the loss. With little grip reverse carries much of the work.</li><li>On a wet or contaminated runway use full reverse, whatever the noise rules say.</li></ul>`,
    acts: [['m:rev', 'Late reverse on or off'], ['set:wat+rev', 'With little grip'], ['view:map', 'Whole runway'], ['tab:over', 'Diagram']],
    x: 'Select reverse immediately after main gear touchdown. Its share of the braking is greatest at high speed and on slippery runways.',
    q: { q: 'When is reverse thrust most effective?', a: ['At high speed, right after touchdown', 'Below 60 kt', 'Just before the stop', 'At any speed alike'], c: 0, why: 'At high speed it brakes most, and the tyres still carry little load then.' } },
  { t: 'Brakes eased too early', s: 'It feels slow enough', set: { scene: 'over', view: 'chase', fl: 'brk', at: 'td' },
    b: `<p>After seven seconds the pilot eases the brakes for five seconds, perhaps to reach a certain exit.</p>
<ul><li>After 140 kt, 90 kt feel slow. They are not.</li><li>The aircraft rolls on, and the line moves away with it.</li><li>Keep braking until taxi speed is certain. The last part of the runway is often the slippery one, with rubber from the other direction.</li></ul>`,
    acts: [['m:brk', 'Eased on or off'], ['set:rev+brk', 'With late reverse'], ['view:map', 'Whole runway'], ['tab:over', 'Diagram']],
    x: 'Keep full reverse and brakes until you are sure to stop. Change of control only below taxi speed.',
    q: { q: 'Why is the far end of a runway often more slippery?', a: ['Rubber deposits from landings in the other direction', 'The concrete is newer', 'It is always lower', 'It lies in the shade'], c: 0, why: 'That is the touchdown zone of the opposite runway. Rubber and water together leave little grip.' } },
  { g: 'The chain' },
  { t: 'All seven together', s: 'Off the end at 83 kt', set: { scene: 'over', view: 'map', fl: 'tail+spd+high+flt+wat+rev+brk' },
    b: `<p>No mistake here is a big one, and each alone leaves about 700 m of reserve. Together they need almost <b>2,470 m</b>. The runway has 2,100 m.</p>
<ul><li>The bands show what each one adds.</li><li>With the first five the aircraft still stops, just.</li><li>The sixth one sends it off the end.</li></ul>`,
    acts: [['set:tail+spd+high+flt+wat', 'The first five'], ['set:tail+spd+high+flt+wat+rev', 'Plus late reverse'], ['set:tail+spd+high+flt+wat+rev+brk', 'All seven'], ['view:rwyend', 'At the end'], ['tab:over', 'Diagram']],
    x: 'An overrun rarely has one cause. Small deviations add up, and nobody notices the sum.',
    q: { q: 'What is typical of a landing overrun?', a: ['Several small deviations add up', 'One single technical failure', 'The runway is too narrow', 'The crew brakes too early'], c: 0, why: 'Each step seems acceptable. Only the total no longer fits on the runway.' } },
  { t: 'More than the sum', s: 'Mistakes make each other worse', set: { scene: 'over', view: 'map', fl: 'spd+wat+rev' },
    b: `<p>Add up the seven single costs and you get about 1,110 m. Together they cost about <b>1,240 m</b>.</p>
<ul><li>Late reverse on good grip costs little. At higher speed and with little grip it costs almost twice as much.</li><li>The reverse is good news: take away one link and you gain more than its own length.</li></ul>`,
    acts: [['set:rev', 'Late reverse alone'], ['set:spd+wat+rev', 'Fast, slippery, late'], ['set:tail+spd+high+flt+wat+rev', 'Six mistakes'], ['set:tail+spd+high+flt+wat', 'Without late reverse'], ['tab:over', 'Diagram']],
    x: 'High speed on a slippery runway is the worst combination: more energy, and less grip to remove it.',
    q: { q: 'Why does late reverse cost more on a slippery runway?', a: ['The brakes can take over less of the work', 'Reverse thrust gets weaker', 'The engines spool up more slowly', 'The spoilers retract'], c: 0, why: 'With good grip the brakes make up for it. Without grip that metre is simply lost.' } },
  { t: 'The point of no return', s: 'About two seconds after touchdown', set: { scene: 'over', view: 'chase', fl: 'tail+spd+high+flt+wat+rev+brk', at: 'td' },
    b: `<p>All seven mistakes again. Watch the line after touchdown at 880 m.</p>
<ul><li>At touchdown a stop is just possible: about 100 m of reserve, if everything came at once.</li><li>Reverse does not come. <b>Two seconds later</b> the line passes the end and turns red.</li><li>From here on no braking in the world is enough. The crew learns of it twenty seconds later, at the end of the runway.</li></ul>`,
    acts: [['set:tail+spd+high+flt+wat+rev+brk', 'Play again'], ['view:map', 'Whole runway'], ['view:pilot', 'Pilot’s view'], ['rate:0.5', 'Slow motion']],
    x: 'If the touchdown is late, the decision is due at once. When the end comes into view, it is long made.',
    q: { q: 'When is an overrun usually decided?', a: ['During the flare and the first seconds on the ground', 'At 60 kt', 'At the last exit', 'Only at the runway end'], c: 0, why: 'At high speed every second costs more than 60 m. Later mistakes weigh much less.' } },
  { g: 'Break the chain' },
  { t: 'The touchdown zone', s: 'Past it: go around', set: { scene: 'over', view: 'chase', fl: 'tail+spd+high+flt+wat', ga: 'air' },
    b: `<p>The white line at 700 m marks the end of the <b>touchdown zone</b>: the first third of the runway, 900 m at most.</p>
<ul><li>Still in the air at the line? Go around.</li><li>Here the pilot does exactly that. All five mistakes are gone at once.</li><li>Agree on the point in the approach briefing. Then nobody has to think about it in the flare.</li></ul>`,
    acts: [['ga:air', 'Go around'], ['ga:', 'Land anyway'], ['view:pilot', 'Pilot’s view'], ['view:map', 'Whole runway']],
    x: 'If the touchdown inside the touchdown zone is not assured, go around.',
    q: { q: 'You are still floating at the end of the touchdown zone. What do you do?', a: ['Go around', 'Push the nose down', 'Select reverse in the air', 'Land and brake harder'], c: 0, why: 'Nobody calculated the landing distance for this touchdown point. The go-around gives every margin back.' } },
  { t: 'Until reverse is selected', s: 'After touchdown too', set: { scene: 'over', view: 'side', fl: 'tail+spd+high+flt+wat', ga: 'late' },
    b: `<p>Here the wheels have already touched, too far down. The crew still goes around, one second later.</p>
<ul><li>TOGA, hold the pitch, rotate when the speed is there.</li><li>Once <b>reverse is selected</b>, there is no way back. The reversers need seconds to stow, and one could stay open. Then you stop.</li></ul>`,
    acts: [['ga:late', 'Go around after touchdown'], ['ga:', 'Stay on the ground'], ['view:chase', 'Behind'], ['view:map', 'Whole runway']],
    x: 'A go-around is possible until reverse thrust is selected. With reverse selected, a full stop landing is mandatory.',
    q: { q: 'Until when may you go around at landing?', a: ['Until reverse thrust is selected', 'Until the wheels touch', 'Until 50 ft', 'Until the nose wheel is down'], c: 0, why: 'After the selection you commit to the stop, because a reverser may not stow again.' } },
  { t: 'The computer warns', s: 'Runway overrun protection', set: { scene: 'over', view: 'pilot', fl: 'tail+spd+high+flt+wat+rev', rops: 1 },
    b: `<p>Airbus calls the system <b>ROPS</b>. It does what the coloured line does in this model: it always computes where the aircraft would stop.</p>
<ul><li>In the air, from 500 ft: «RWY TOO SHORT», below 200 ft also as a spoken warning. <b>Go around.</b></li><li>On the ground: «MAX BRAKING, MAX REVERSE». Do it at once, and keep it.</li><li>It does not know that the runway is more slippery than expected.</li></ul>`,
    acts: [['rops:1', 'Warning on or off'], ['set:', 'Normal landing'], ['set:tail+spd+high+flt+wat+rev', 'Six mistakes'], ['view:side', 'From the side']],
    x: 'Runway overrun warning in the air: go around. Overrun protection on the ground: maximum braking and maximum reverse.',
    q: { q: 'At 150 ft you hear «Runway too short». What do you do?', a: ['Go around', 'Brake harder after touchdown', 'Land shorter by pushing down', 'Switch it off, it is often wrong'], c: 0, why: 'The predicted stop no longer fits on the runway, and the calculation still assumes a good landing.' } },
  { g: 'Over the side' },
  { t: 'Grip has two jobs', s: 'Braking and steering share it', set: { scene: 'veer', view: 'chase', vfl: 'wind' },
    b: `<p>24 kt of crosswind on a wet runway. The tyres have to do two things with the same grip: <b>brake</b> and <b>hold the direction</b>.</p>
<ul><li>Whatever goes into braking is missing for steering.</li><li>The wind pushes on the fin and turns the nose into the wind.</li><li>Here it works: decrab in time, feet active, stay on the centreline.</li></ul>`,
    acts: [['vset:', 'Little wind'], ['vset:wind', '24 kt with gusts'], ['view:top', 'From above'], ['view:pilot', 'Pilot’s view'], ['tab:veer', 'Diagram']],
    x: 'A tyre has one amount of grip for braking and cornering together. An aircraft wants to turn into the wind.',
    q: { q: 'Why does hard braking make it harder to stay on the centreline?', a: ['The tyres share their grip between braking and side force', 'The rudder is blocked', 'The nose wheel lifts off', 'The wind gets stronger'], c: 0, why: 'A tyre that uses all its grip for braking has none left to the side.' } },
  { t: 'Reverse pulls you out', s: 'Slippery, crosswind, full reverse', set: { scene: 'veer', view: 'top', vfl: 'wind+slip+rev' },
    b: `<p>Now the runway is slippery, and the pilot holds full reverse.</p>
<ul><li>The aircraft points <b>into the wind</b>. Reverse thrust acts along its axis: it brakes, but it also pulls the aircraft <b>downwind</b>.</li><li>The wind pushes the same way, and the tyres cannot hold against both.</li><li>With reverse idle the same landing stays on the runway.</li></ul>`,
    acts: [['vset:wind+slip', 'Reverse idle'], ['vset:wind+slip+rev', 'Full reverse'], ['view:chase', 'Behind'], ['view:side', 'From the side'], ['tab:veer', 'Diagram']],
    x: 'Crosswind on a slippery runway: with the nose into the wind, reverse thrust has a side component that pulls the aircraft downwind.',
    q: { q: 'The nose points into the wind on a slippery runway. Where does reverse thrust pull the aircraft?', a: ['Backwards and downwind', 'Only backwards', 'Backwards and into the wind', 'Forwards'], c: 0, why: 'It acts along the aircraft axis, which no longer lies along the runway.' } },
  { t: 'Catch it', s: 'Release, realign, brake again', set: { scene: 'veer', view: 'top', vfl: 'wind+slip+rev+late', fix: 1 },
    b: `<p>The same slide, but the pilot reacts correctly:</p>
<ul><li><b>Reverse to idle.</b> The sideways pull is gone.</li><li><b>Release the brakes.</b> The tyres get their grip back for steering.</li><li>Steer back to the centreline with rudder and nose wheel.</li><li>Then <b>reverse and brakes again</b>.</li></ul>
<p>It feels wrong to brake less while you slide. It is what brings the aircraft back.</p>`,
    acts: [['fix:1', 'Recovery on or off'], ['view:chase', 'Behind'], ['view:pilot', 'Pilot’s view'], ['rate:0.5', 'Slow motion'], ['tab:veer', 'Diagram']],
    x: 'Directional control lost at landing: reduce reverse to idle, release the brakes, regain the centreline, then apply both again.',
    q: { q: 'You drift to the runway edge with full reverse and hard braking. First action?', a: ['Reverse to idle and release the brakes', 'More reverse', 'Full brakes on both sides', 'Shut down the engines'], c: 0, why: 'Both take away what you need now: side force at the tyres.' } },
  { t: 'Five things at once', s: '22 of 25 on wet runways', set: { scene: 'veer', view: 'chase', vfl: 'wind+slip+side+rev+late' },
    b: `<p>Veer-offs are a chain too. Airbus looked at 25 of them: <b>22</b> on wet or contaminated runways, <b>19</b> with two or more environmental factors.</p>
<ul><li>Any two of them here still end on the runway. Three can be too many.</li><li>A touchdown beside the centreline takes away half of the room before anything else has happened.</li><li>The wheels sink into the soft ground. That can tear off landing gear.</li></ul>`,
    acts: [['vset:wind+slip', 'Two factors'], ['vset:wind+slip+side+rev+late', 'All five'], ['fix:1', 'With recovery'], ['view:top', 'From above'], ['tab:veer', 'Diagram']],
    x: 'Typical chain of a veer-off: crosswind near the limit, slippery runway, touchdown with drift or crab, late correction.',
    q: { q: 'Which landing carries the highest veer-off risk?', a: ['Gusty crosswind on a slippery runway, touchdown with drift', 'Headwind on a dry runway', 'Calm air at maximum landing mass', 'Tailwind of 3 kt on a dry runway'], c: 0, why: 'Side force from the wind and little grip against it, with half of the width already used.' } },
  { g: 'Behind the runway' },
  { t: 'Strip and RESA', s: '90 m or 240 m', set: { scene: 'end', view: 'rwyend', end: 'r90', ekt: 65 },
    b: `<p>Two areas are to reduce the damage:</p>
<ul><li>The <b>runway strip</b> surrounds the runway and reaches 60 m past its end.</li><li>Then follows the <b>RESA</b>, the runway end safety area. ICAO requires <b>90 m</b> for the larger runways and recommends <b>240 m</b>.</li><li>Here the aircraft leaves the end at 65 kt. 90 m are not enough, and it reaches the fence.</li></ul>`,
    acts: [['end:r90', 'RESA 90 m'], ['end:r240', 'RESA 240 m'], ['view:side', 'From the side'], ['view:chase', 'Behind'], ['tab:end', 'More speeds']],
    x: 'RESA begins at the end of the runway strip, not at the end of the runway. Code 3 and 4: at least 90 m, recommended 240 m. It never counts for the landing distance.',
    q: { q: 'Where does the RESA begin?', a: ['At the end of the runway strip', 'At the end of the runway', 'At the end of the stopway lights', 'At the airport fence'], c: 0, why: 'First come 60 m of strip, then the RESA.' } },
  { t: 'EMAS', s: 'Blocks that give way', set: { scene: 'end', view: 'rwyend', end: 'emas', ekt: 60 },
    b: `<p>Where there is no room for 240 m, a bed of light, crushable blocks can stop the aircraft: <b>EMAS</b>, engineered material arresting system.</p>
<ul><li>The wheels crush the blocks, and that takes the energy away.</li><li>The usual design speed is <b>70 kt</b> at the start of the bed.</li><li>Rolling into it: stay on the extended centreline, and do not try to taxi out afterwards.</li></ul>`,
    acts: [['end:emas', 'EMAS'], ['end:r240', 'Grass'], ['ekt:80', '80 kt'], ['ekt:60', '60 kt'], ['view:side', 'From the side'], ['view:chase', 'Behind']],
    x: 'EMAS: crushable material behind the runway end. Hold the direction, roll straight in.',
    q: { q: 'You cannot stop, and an EMAS lies ahead. What do you do?', a: ['Roll in straight on the extended centreline', 'Steer around it onto the grass', 'Swing the aircraft sideways', 'Release the brakes and go around'], c: 0, why: 'The bed works best when all wheels roll straight into its full length.' } },
  { t: 'Every knot at the end counts', s: 'Twice the speed, four times the way', set: { scene: 'end', view: 'side', end: 'r240', ekt: 30 },
    b: `<p>What matters behind the end is the square of the speed:</p>
<ul><li>30 kt: about 50 m.</li><li>60 kt: about 190 m. Four times as far.</li><li>80 kt: more than 300 m.</li></ul>
<p>So keep braking to the very end, even if a stop on the runway is no longer possible.</p>`,
    acts: [['ekt:30', '30 kt'], ['ekt:60', '60 kt'], ['ekt:80', '80 kt'], ['ekt:100', '100 kt'], ['tab:end', 'Diagram']],
    x: 'Overrun unavoidable: maximum reverse and brakes to the stop, hold the direction, ground spoilers out. Every knot less counts.',
    q: { q: 'The overrun can no longer be avoided. What still helps?', a: ['Keep maximum reverse and braking', 'Release the brakes to protect the tyres', 'Stow the reversers', 'Steer hard to the side'], c: 0, why: 'Half the speed at the end needs only a quarter of the distance behind it.' } },
  { g: 'Three real chains' },
  { t: 'Chicago Midway 2005', s: 'Reverse after 18 seconds', set: { scene: 'cases', view: 'lanes', cs: 'mdw' },
    b: `<p>Southwest 1248, a Boeing 737-700, snow, a short runway.</p>
<ul><li><b>8 kt of tailwind.</b> Touchdown normal, at 380 m.</li><li>The crew used the automatic brakes for the first time and forgot the reversers over them. Full reverse only <b>18 s</b> after touchdown.</li><li>Off the end at <b>53 kt</b>, through the fence onto a road. A child in a car died.</li><li>The NTSB found: with full reverse at once the aircraft would have stopped on the runway.</li></ul>`,
    acts: [['cs:mdw', 'Midway'], ['cs:kin', 'Kingston'], ['cs:yyz', 'Toronto'], ['set:wat+tail+rev', 'Similar in the model']],
    x: 'New equipment, little reserve, late reverse. Reverse belongs in the first seconds, before anything else.',
    q: { q: 'What would have prevented the Midway overrun according to the NTSB?', a: ['Prompt maximum reverse', 'A softer touchdown', 'A higher approach speed', 'Less flap'], c: 0, why: 'The reversers came 15 seconds after touchdown and reached full thrust after 18.' } },
  { t: 'Kingston 2009', s: 'Touchdown almost halfway', set: { scene: 'cases', view: 'lanes', cs: 'kin' },
    b: `<p>American 331, a Boeing 737-800, night, heavy rain.</p>
<ul><li><b>14 kt of tailwind</b>, close to the limit. A landing into the wind was available.</li><li>A long flare. Touchdown only after <b>1,250 m</b>, with 162 kt over the ground.</li><li>Off the end at <b>62 kt</b>, over a road to the beach. The aircraft broke up. 85 people were injured, and everybody survived.</li></ul>`,
    acts: [['cs:mdw', 'Midway'], ['cs:kin', 'Kingston'], ['cs:yyz', 'Toronto'], ['set:tail+flt+wat', 'Similar in the model']],
    x: 'Tailwind, a wet runway and a long touchdown together: that is the classic case for a go-around.',
    q: { q: 'Which decision during the flare could have broken the Kingston chain?', a: ['Go around when the touchdown came too late', 'Retract the flaps', 'Hold off longer', 'Extend the landing lights'], c: 0, why: 'After 1,250 m on a wet runway with a tailwind, no reserve was left.' } },
  { t: 'Toronto 2005', s: 'A storm over the runway', set: { scene: 'cases', view: 'lanes', cs: 'yyz' },
    b: `<p>Air France 358, an Airbus A340-300, landing in a thunderstorm.</p>
<ul><li>About <b>40 ft too high</b> at the threshold, the wind turned to a tailwind. Touchdown at 1,160 m.</li><li>Reverse only after <b>12.8 s</b>, full after 16.4 s.</li><li>Off the end at about <b>80 kt</b>, into a ravine 300 m further on. The aircraft burned out. All <b>309</b> people got out.</li></ul>`,
    acts: [['cs:mdw', 'Midway'], ['cs:kin', 'Kingston'], ['cs:yyz', 'Toronto'], ['set:tail+high+flt+wat+rev', 'Similar in the model']],
    x: 'Thunderstorm at the airport: expect wind shifts, standing water and poor visibility. Wait or divert, and keep the go-around ready to the last moment.',
    q: { q: 'What do Kingston and Toronto have in common?', a: ['Tailwind, wet runway, late touchdown and no go-around', 'An engine failure', 'A tyre burst at touchdown', 'A runway below 1,500 m'], c: 0, why: 'Both runways were about 2,700 m long. The metres went one by one.' } },
  { g: 'Your turn' },
  { t: 'Land or go around?', s: 'You decide', set: { scene: 'dec', view: 'pilot' },
    b: `<p>Every approach hides none, one or several of the mistakes. You sit in the left seat.</p>
<ul><li>Not good? <b>Go around</b>, in the air or right after touchdown.</li><li>Good? Press <b>Full reverse and brakes</b> as soon as the wheels are down. After that you stay on the ground.</li><li>Watch the height at the threshold, the speed over the ground and the touchdown point.</li></ul>`,
    acts: [['new:1', 'New approach'], ['hint:1', 'Show the stopping point'], ['view:pilot', 'Pilot’s view'], ['view:side', 'From the side'], ['tab:dec', 'Result']],
    x: 'An unnecessary go-around costs a few minutes. A missing one costs the aircraft. The standard operating procedures protect the crew that goes around.',
    q: { q: 'Which statement about the go-around is correct?', a: ['Either pilot may call for it, without a discussion', 'Only the commander may decide', 'It is allowed only above 200 ft', 'It has to be agreed with ATC first'], c: 0, why: 'In a good company culture the call «go-around» is carried out at once. Questions come later.' } },
];
let LES = null, curLes = -1;
const lessonItems = LESSONS.filter(l => !l.g);
const flags = (v, L, p) => { const on = v ? v.split('+') : []; for (const k of L) S[p + k] = on.includes(k) ? 1 : 0; }, flagKey = (L, p) => L.filter(k => S[p + k]).join('+'), order = (v, L) => { const on = v ? v.split('+') : []; return L.filter(k => on.includes(k)).join('+'); };
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'runway-excursion', open: setupLesson, act, isActive }); }
function loadSet(s) { Object.assign(S, STD); for (const n in STD) if (s[n] !== undefined) S[n] = s[n]; flags(s.fl || '', RX.FK, ''); flags(s.vfl || '', RX.VK, 'v'); S.rate = 1; }
function setupLesson(k) { curLes = k; if (k < 0) return; const s = lessonItems[k].set; loadSet(s); setScene(s.scene, s.view); if (s.at) setTime(RUN.e(s.at).t - (s.at === 'td' ? 3 : 7)); S.play = true; syncUi(); }
function openLesson(k) { if (k < 0) LES.list(); else LES.open(k, 0); }
// Szene wechseln und die Ansicht behalten, wenn es sie dort gibt
function toScene(sc, v) { setScene(sc, v || (VLIST[sc].includes(S.view) ? S.view : VLIST[sc][0])); }
// Am Pistenende gibt es erst kurz vor dem Ende etwas zu sehen
const toEnd = () => { const e = RUN.e('end') || RUN.e('stop'); if (e && S.t < e.t - 7) setTime(e.t - 7); };
const redo = sc => { if (S.scene !== sc) toScene(sc); else { recompute(); setTime(startT()); if (sc === 'over' && S.view === 'rwyend') toEnd(); placeAll(0); if (!CUSTOM(S.view)) go(S.view, true); } S.play = true; syncUi(); };
// Knöpfe in den Lektionen und im Menü
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1), n = +v;
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'rate') { S.rate = S.rate === n ? 1 : n; if (S.t >= RUN.T - 0.1) setTime(startT()); S.play = true; syncUi(); return; }
  if (k === 'view') { if (!VLIST[S.scene].includes(v)) { const sc = Object.keys(VLIST).find(q => VLIST[q].includes(v)); setScene(sc, v); } else { go(v); if (S.t >= RUN.T - 0.1 && !(S.scene === 'dec' && DR.done)) setTime(startT()); if (v === 'rwyend' && S.scene === 'over') toEnd(); } if (!(S.scene === 'dec' && DR.done)) S.play = true; syncUi(); return; }
  if (k === 'm') { S[v] = S[v] ? 0 : 1; S.ga = ''; redo('over'); return; }
  if (k === 'set') { flags(v, RX.FK, ''); S.ga = ''; redo('over'); return; }
  if (k === 'ovr') { flags(RX.FK.join('+'), RX.FK, ''); S.ga = ''; if (S.scene !== 'over') { toScene('over', curLes === 0 ? 'rwyend' : 'side'); if (S.view === 'rwyend') { toEnd(); placeAll(0); } } else redo('over'); S.play = true; syncUi(); return; }
  if (k === 'veer') { flags(RX.VK.join('+'), RX.VK, 'v'); S.fix = 0; if (S.scene !== 'veer') toScene('veer', 'chase'); else redo('veer'); S.play = true; syncUi(); return; }
  if (k === 'v') { S['v' + v] = S['v' + v] ? 0 : 1; redo('veer'); return; }
  if (k === 'vset') { flags(v, RX.VK, 'v'); S.fix = 0; redo('veer'); return; }
  if (k === 'fix') { S.fix = S.fix ? 0 : 1; redo('veer'); return; }
  if (k === 'ga') { S.ga = v; redo('over'); return; }
  if (k === 'rops') { S.rops = S.rops ? 0 : 1; redo('over'); return; }
  if (k === 'end') { S.end = v; redo('end'); return; }
  if (k === 'ekt') { S.ekt = n; redo('end'); return; }
  if (k === 'cs') { S.cs = v; if (S.scene !== 'cases') toScene('cases'); else setTime(0); S.play = true; syncUi(); return; }
  if (k === 'new') { if (S.scene !== 'dec') toScene('dec', 'pilot'); else { newDrill(); placeAll(0); go(S.view, true); } syncUi(); return; }
  if (k === 'hint') { S.hint = S.hint ? 0 : 1; if (S.scene !== 'dec') toScene('dec', 'pilot'); syncUi(); }
}
function isActive(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1), ov = S.scene === 'over', ve = S.scene === 'veer';
  if (k === 'view') return S.view === v; if (k === 'rate') return S.rate === +v; if (k === 'm') return ov && !!S[v]; if (k === 'set') return ov && !S.ga && flagKey(RX.FK, '') === order(v, RX.FK); if (k === 'ovr') return ov; if (k === 'veer') return ve;
  if (k === 'v') return ve && !!S['v' + v]; if (k === 'vset') return ve && !S.fix && flagKey(RX.VK, 'v') === order(v, RX.VK); if (k === 'fix') return ve && !!S.fix; if (k === 'ga') return ov && S.ga === v; if (k === 'rops') return ov && !!S.rops; if (k === 'end') return S.scene === 'end' && S.end === v; if (k === 'ekt') return S.scene === 'end' && S.ekt === +v; if (k === 'cs') return S.scene === 'cases' && S.cs === v; if (k === 'hint') return !!S.hint; return false;
}
