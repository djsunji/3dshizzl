// Lektionen (Englisch, EASA-Begriffe): Watch · Try it · Exam tip · Question. set stellt Ort, Zustand, Zeit und Ansicht ein.
const LESSONS = [
  { g: 'Jet blast' },
  { t: 'Idle is not harmless', s: 'Blast with engines just running', labels: ['Safety cone', 'Person', '30 kt'],
    set: { mode: 'blast', ac: 'a321', th: 'idle', obj: 'cone', d: 25, view: 'all', play: true },
    b: `<p>An A321neo waits on the taxiway with both engines at <b>idle</b>. The coloured areas show how fast the air moves behind it. The edge of the yellow area is <b>30 kt</b>.</p><p>Watch the safety cone 25 m behind the engine.</p>
<ul><li><b>Yellow:</b> more than 30 kt. Walking gets difficult, dust and stones fly.</li><li><b>Orange:</b> more than 60 kt. A person can be knocked over.</li><li><b>Red:</b> more than 90 kt.</li><li>At idle the yellow area ends about <b>40 m</b> behind the engine.</li></ul>`,
    acts: [['obj:cone', 'A safety cone'], ['obj:person', 'A person'], ['d:15', 'Closer: 15 m'], ['view:reach', 'From above']],
    x: 'Jet blast is dangerous <b>already at idle</b>. Before you start an engine, make sure that the area <b>behind</b> the aircraft is clear.',
    q: { q: 'Both engines of an A321neo run at idle. How far behind the engines does a wind of about 30 kt reach?', a: ['About 5 m', 'About 40 m', 'About 200 m', 'There is no blast at idle'], c: 1, why: 'The Airbus document gives about 40 m for 15 m/s (30 kt) at idle.' } },
  { t: 'Breakaway thrust', s: 'To start rolling costs more', labels: ['Baggage cart', '30 kt'],
    set: { mode: 'blast', ac: 'a321', th: 'brk', obj: 'cart', d: 60, view: 'all', play: true },
    b: `<p>To start moving from standstill, the crew needs more thrust than to keep rolling. This is <b>breakaway thrust</b>. The yellow area grows from 40 m to about <b>70 m</b>.</p><p>The empty baggage cart stands 60 m behind. Its brake is off.</p>
<ul><li>Compare idle and breakaway.</li><li>Then set the brake of the cart and look again.</li></ul>`,
    acts: [['th:idle', 'Idle'], ['th:brk', 'Breakaway'], ['obj:cart', 'Cart, brake off'], ['obj:cartb', 'Cart, brake on'], ['view:reach', 'From above']],
    x: 'Use the <b>lowest possible thrust</b> to start rolling, then go back to idle at once. If you need unusually much thrust, stop: is a chock or a brake still in the way?',
    q: { q: 'Why is the blast strongest at the start of taxiing?', a: ['The engines are cold', 'Starting to roll needs more thrust than keeping rolling', 'The flaps direct the air downwards', 'The brakes blow air backwards'], c: 1, why: 'The aircraft must overcome its rolling resistance from standstill. Once it rolls, idle thrust is often enough.' } },
  { t: 'Taxi on one engine', s: 'Fewer engines, longer blast', labels: ['Running engine', 'Empty container', '30 kt'],
    set: { mode: 'blast', ac: 'a321', th: 'one', obj: 'uld', d: 70, view: 'reach', play: true },
    b: `<p>Taxiing on one engine saves fuel. But now this one engine must give the <b>whole thrust</b> to start rolling. Its blast reaches almost <b>100 m</b>.</p>
<ul><li>Two engines: 30 kt end at about 70 m.</li><li>One engine: 30 kt end at about 95 m.</li><li>Turning <b>towards</b> the running engine needs even more thrust. Plan your turns.</li></ul>`,
    acts: [['th:brk', 'Both engines'], ['th:one', 'One engine'], ['obj:uld', 'Empty container'], ['view:obj', 'Behind the engine']],
    x: 'Single-engine taxi saves fuel, but the running engine needs <b>more thrust</b>, so the blast behind it is <b>stronger and longer</b>.',
    q: { q: 'An aircraft starts to taxi with one of its two engines. What happens to the blast behind the running engine?', a: ['It is half as strong', 'It does not change', 'It reaches further than with two engines', 'It only exists above the ground'], c: 2, why: 'One engine must produce the thrust that two engines normally share.' } },
  { t: 'Behind a take-off', s: 'Full thrust on the runway', labels: ['Cessna 172', '30 kt'],
    set: { mode: 'blast', ac: 'a321', th: 'to', obj: 'c172', d: 80, view: 'all', play: true },
    b: `<p>Now the A321neo stands on the runway with <b>take-off thrust</b>. A Cessna 172 waits 80 m behind it. The blast lifts one wing and tips it over.</p>
<ul><li>30 kt still blow at almost <b>200 m</b>.</li><li>Move the Cessna back to 250 m and try again.</li></ul>`,
    acts: [['d:80', '80 m'], ['d:250', '250 m'], ['obj:person', 'A person'], ['view:reach', 'From above']],
    x: 'Never line up or cross <b>close behind</b> an aircraft that may set take-off thrust. In a light aircraft keep a large distance and hold the controls against the wind.',
    q: { q: 'You wait in a light aircraft behind an airliner that is about to take off. What is the best protection against its blast?', a: ['Close the windows', 'A large distance, not directly behind it', 'Switch off the strobe lights', 'Extend the flaps'], c: 1, why: 'The speed of the jet falls with distance. Extended flaps would make even more lift.' } },
  { t: 'A heavy: the 777-9', s: 'Everything gets bigger', labels: ['777-9', 'Cessna 172', '30 kt'],
    set: { mode: 'blast', ac: 'b777', th: 'brk', obj: 'c172', d: 60, view: 'all', play: true },
    b: `<p>The 777-9 has the largest engines of all airliners. With breakaway thrust its 30-knot line lies about <b>140 m</b> behind the engines, twice as far as with the A321neo.</p>
<ul><li>On one engine: about 200 m.</li><li>With take-off thrust: more than <b>700 m</b>.</li></ul>`,
    acts: [['ac:a321', 'A321neo'], ['ac:b777', '777-9'], ['th:one', 'One engine'], ['th:to', 'Take-off thrust'], ['view:reach', 'From above']],
    x: 'The bigger the aircraft, the longer the blast. Leave <b>more room</b> behind a heavy, also when it only starts to taxi.',
    q: { q: 'A 777-9 sets take-off thrust. In which order of size does the 30-knot blast reach backwards?', a: ['20 m', '70 m', '150 m', '700 m'], c: 3, why: 'Boeing gives about 720 m for 35 mph, which is about 30 kt.' } },
  { t: 'What flies away?', s: 'The 30-knot limit', labels: ['Empty container', 'Safety cone', 'Person', 'Baggage cart', 'Cessna 172'],
    set: { mode: 'blast', ac: 'a321', th: 'brk', obj: 'uld', d: 45, view: 'obj', play: true },
    b: `<p>Airport designers use about <b>30 kt (56 km/h)</b> as the limit for people and vehicles. Light things with a large surface move earlier.</p><p>The empty cargo container weighs only 80 kg and starts to slide.</p>
<ul><li>Change the object and the distance.</li><li>A loose cart is the worst: it <b>rolls</b>, gets faster and hits the next aircraft.</li></ul>`,
    acts: [['obj:cart', 'Cart, brake off'], ['obj:uld', 'Empty container'], ['obj:cone', 'Safety cone'], ['obj:person', 'A person'], ['obj:c172', 'Cessna 172']],
    x: 'On the ramp: <b>brakes on, chocks in, loose things secured</b>. Blast also throws stones and loose parts. This is <b>FOD</b>, foreign object damage.',
    q: { q: 'Which object is moved first by jet blast?', a: ['A standing person', 'A parked Cessna 172', 'A baggage cart without brake', 'A loaded fuel truck'], c: 2, why: 'A free cart only has to overcome a very small rolling resistance. A light wind is enough.' } },

  { g: 'In front of the engine' },
  { t: 'The intake zone', s: 'A zone you never enter', labels: ['Intake zone', 'Exhaust zone', 'Entry corridor'],
    set: { mode: 'stand', st: 'idle', view: 'engine' },
    b: `<p>A running engine sucks in air from the front <b>and from the sides</b>. Red shows the zone where a person can be pulled in. For the A321neo at idle it reaches <b>2.9 m</b> around the intake.</p>
<ul><li><b>Red:</b> intake zone. Nobody.</li><li><b>Orange:</b> exhaust, nearly 40 m long at idle.</li><li><b>Green:</b> entry corridor. Only for trained people who must go to a running engine.</li><li>With more thrust the zones grow.</li></ul>`,
    acts: [['th:idle', 'Idle'], ['th:brk', 'Breakaway'], ['th:to', 'Take-off thrust'], ['view:top', 'From above']],
    x: 'The intake is dangerous <b>in front and at the side</b>, the exhaust <b>behind</b>. The zones are printed in the manuals of each aircraft type.',
    q: { q: 'Where is the danger of being pulled into a running jet engine?', a: ['Only directly in front of the fan', 'In front of and beside the intake', 'Only behind the engine', 'Only above idle thrust'], c: 1, why: 'Air flows into the intake from all sides in the front half, also at idle.' } },
  { t: 'The largest intake', s: '777-9 at take-off thrust', labels: ['Intake zone'],
    set: { mode: 'blast', ac: 'b777', th: 'to', obj: 'person', d: 250, show: 'zone', view: 'intake', play: true },
    b: `<p>The same picture for the 777-9 with take-off thrust: the zone reaches more than <b>14 m</b> around the intake. A bus would fit into it.</p>
<ul><li>Idle: 6.2 m.</li><li>Breakaway: 8.1 m.</li><li>Take-off: 14.3 m.</li><li>It also reaches a few metres <b>behind</b> the edge of the intake.</li></ul>`,
    acts: [['th:idle', 'Idle'], ['th:brk', 'Breakaway'], ['th:to', 'Take-off thrust'], ['ac:a321', 'A321neo'], ['ac:b777', '777-9']],
    x: 'The size of the intake zone depends on the <b>type</b> and on the <b>thrust</b>. One number for all aircraft does not exist.',
    q: { q: 'What decides how large the danger zone in front of an engine is?', a: ['Only the length of the aircraft', 'Engine type and thrust', 'The colour of the spinner', 'The time of day'], c: 1, why: 'Bigger engines and more thrust move more air, so the zone grows.' } },
  { t: 'Propellers', s: 'The invisible disc', labels: ['Propeller plane'],
    set: { mode: 'stand', st: 'prop', view: 'engine' },
    b: `<p>A turning propeller is almost <b>invisible</b>, at night even more. The red areas show where nobody may walk, on both sides of the Dash 8.</p>
<ul><li>Treat every propeller as if it could turn <b>at any moment</b>.</li><li>Passengers need a marked way far away from it.</li><li>It also blows air backwards, like a jet engine.</li></ul>`,
    acts: [['view:engine', 'At the propeller'], ['view:top', 'From above'], ['night:1', 'At night'], ['night:0', 'By day']],
    x: 'Never walk through the <b>plane of a propeller</b>, also when it stands still.',
    q: { q: 'Why is a turning propeller so dangerous on the apron?', a: ['It is very hard to see', 'It is always louder than a jet', 'It only turns in flight', 'It sucks in air from behind'], c: 0, why: 'The blades blur. People lose the feeling for where the disc is, especially in the dark.' } },
  { t: 'One engine still running', s: 'APU out of order', labels: ['Engine 1 running', 'Ground power'],
    set: { mode: 'arr', av: 'apu', t: 26, view: 'all', play: true },
    b: `<p>Normally the APU gives electricity after parking. If it is <b>out of order</b>, one engine keeps running until <b>ground power</b> is connected. The stand looks quiet, but it is not.</p><p>In 2022 a ramp worker was killed like this in Montgomery, USA.</p>
<ul><li>The crew tells the station <b>before</b> arrival.</li><li>Only the person with the power cable goes in, from the front.</li><li>All others wait until the engine is off, has slowed down <b>and the beacon is off</b>.</li></ul>`,
    acts: [['t:26', 'Engine 2 off'], ['t:40', 'Ground power comes'], ['t:63', 'Engine 1 off'], ['t:100', 'Beacon off'], ['view:engine', 'At engine 1']],
    x: 'Beacon on = <b>stay away</b>. An arrival with an engine running needs a <b>briefing</b> of the whole ground crew.',
    q: { q: 'An aircraft arrives with the APU out of order. What does the ground crew have to expect?', a: ['No light in the terminal', 'One engine keeps running at the stand', 'The aircraft cannot use its brakes', 'The doors must stay closed all day'], c: 1, why: 'Without APU the engine feeds the aircraft until ground power is connected.' } },

  { g: 'At the stand' },
  { t: 'Clearances and the red line', s: 'How much room is left?', labels: ['Clearance', 'Red line', 'Ground power'],
    set: { mode: 'stand', st: 'clr', view: 'all' },
    b: `<p>The <b>red line</b> marks the area around the aircraft where only equipment for this aircraft may stand. During arrival and departure it must be <b>empty</b>.</p><p>Between the wing tips there must be a <b>minimum clearance</b>.</p>
<ul><li>Code letter A and B: 3 m.</li><li>Code letter C, like the A321neo: <b>4.5 m</b>.</li><li>Code letter D, E and F: <b>7.5 m</b>.</li></ul>`,
    acts: [['view:top', 'From above'], ['view:tail', 'Between the wing tips'], ['view:all', 'Whole stand']],
    x: 'Clearance on aircraft stands (Annex 14): <b>A, B 3 m · C 4.5 m · D, E, F 7.5 m</b>.',
    q: { q: 'What is the minimum clearance on a stand between an aircraft of code letter C and other aircraft or objects?', a: ['1.5 m', '3 m', '4.5 m', '7.5 m'], c: 2, why: 'Annex 14: 4.5 m for code letter C.' } },
  { t: 'Arrival: wait for the beacon', s: 'Engines off is not enough', labels: ['Beacon', 'Marshaller', 'Red line'],
    set: { mode: 'arr', av: 'ok', t: 6, view: 'all', play: true },
    b: `<p>The aircraft rolls in. Everybody waits <b>behind the red line</b>. After shutdown the fans still turn for <b>30 to 60 seconds</b> and suck in air.</p>
<ul><li>Aircraft stopped, brakes set.</li><li>Engines off, fans slow down.</li><li><b>Beacon off:</b> this is the signal to come.</li></ul>`,
    acts: [['t:6', 'Arrival'], ['t:23', 'Engines off'], ['t:62', 'Beacon off'], ['view:engine', 'At the engine']],
    x: 'The red <b>anti-collision light</b> (beacon) shows: engines run or are about to start. As long as it flashes, <b>stay away</b>.',
    q: { q: 'When may the ground crew approach a parked jet after arrival?', a: ['When it has stopped', 'When the engine noise gets quieter', 'When engines are off, have slowed down and the beacon is off', 'When the jet bridge moves'], c: 2, why: 'A fan that slows down can still pull in a person. The beacon goes off when it is safe.' } },
  { t: 'One step too early', s: 'The loader who was in a hurry', labels: ['Loader', 'Beacon'],
    set: { mode: 'arr', av: 'early', t: 24, view: 'engine', play: true },
    b: `<p>The flight is late. A loader runs to the cargo door while the fan of engine 2 still turns. The way leads <b>through the intake zone</b>.</p>
<ul><li>A colleague sees the beacon and calls the loader back.</li><li><b>Everybody</b> may shout «Stop».</li><li>A late flight is never a reason.</li></ul>`,
    acts: [['t:24', 'Again'], ['t:36', 'In the intake zone'], ['view:top', 'From above'], ['av:ok', 'How it should be']],
    x: 'Many ramp accidents happen under <b>time pressure</b>. Being late is not a reason to skip a safety step.',
    q: { q: 'You see a colleague walk towards an engine while the beacon is still on. What do you do?', a: ['Report it at the end of the shift', 'Stop them at once', 'Follow to help', 'Nothing, they will know'], c: 1, why: 'Everybody on the ramp has the right and the duty to stop a dangerous action.' } },
  { t: 'Chocks, cones, equipment', s: 'What comes first?', labels: ['Chocks', 'Safety cone', 'Ground power'],
    set: { mode: 'arr', av: 'ok', t: 63, view: 'nose', play: true },
    b: `<p>The beacon is off. Now the order counts. First the <b>chocks</b>, nose wheels first. Then the cones, and only then the vehicles.</p>
<ul><li><b>Chocks</b> hold the aircraft even without brakes.</li><li><b>Cones</b> show wing tips and engines to drivers.</li><li>Vehicles drive at <b>walking speed</b> and stop once before they come close.</li></ul>`,
    acts: [['t:63', 'Chocks'], ['t:70', 'Cones'], ['t:74', 'Equipment'], ['view:all', 'Whole stand']],
    x: 'No equipment touches the aircraft before the <b>chocks</b> are in. Parking brakes can lose pressure over time.',
    q: { q: 'What is placed at the aircraft first after the beacon is off?', a: ['The belt loader', 'The fuel truck', 'The chocks', 'The catering truck'], c: 2, why: 'The aircraft must be held safely before anything comes close to it.' } },

  { g: 'Pushback' },
  { t: 'The team', s: 'Who does what?', labels: ['Headset operator', 'Tug driver', 'Wing walker'],
    set: { mode: 'push', pv: 'ok', t: 26, view: 'all', play: true },
    b: `<p>The aircraft cannot see behind itself. During the pushback the <b>ground crew</b> looks for it and leads the movement.</p>
<ul><li>The <b>headset operator</b> talks to the flight crew.</li><li>The <b>tug driver</b> moves the aircraft.</li><li>The <b>wing walkers</b> watch wing tips and tail. They can stop everything.</li><li>The commander asks ATC for the clearance and passes it on.</li></ul>`,
    acts: [['t:26', 'Pushback'], ['view:tail', 'At the tail'], ['view:cap', 'From the flight deck'], ['view:top', 'From above']],
    x: 'ATC <b>clears</b> the pushback. The ground crew <b>carries it out</b> and watches for obstacles. The clearance alone does not mean that the way is free.',
    q: { q: 'Who watches that wing tips and tail stay clear during the pushback?', a: ['ATC on the ground radar', 'The first officer in the mirror', 'The ground crew, for example wing walkers', 'The passengers at the windows'], c: 2, why: 'Neither ATC nor the flight crew can see behind the aircraft well enough.' } },
  { t: 'Pin before bar', s: 'Switching off the steering', labels: ['Bypass pin', 'Tow bar', 'Headset operator'],
    set: { mode: 'push', pv: 'ok', t: 0, view: 'nose', play: true },
    b: `<p>The nose wheels are normally steered by <b>hydraulic pressure</b>. During the pushback the tug steers. So the steering must be off: the <b>bypass pin</b> with the red flag does this.</p>
<ul><li>First the pin.</li><li>Then the tow bar.</li><li>The chocks stay until the tug holds the aircraft.</li></ul>`,
    acts: [['t:0', 'Pin in'], ['t:8', 'Bar and tug'], ['t:17', 'Chocks out'], ['view:all', 'Whole aircraft']],
    x: 'The <b>bypass pin</b> separates the nose wheel steering from hydraulic pressure. It must be in <b>before</b> the tow bar is connected and out <b>before</b> taxi.',
    q: { q: 'What is the bypass pin at the nose gear for?', a: ['It locks the landing gear down', 'It switches off the hydraulic steering for towing', 'It holds the tow bar', 'It releases the parking brake'], c: 1, why: 'With the pin in, the wheels turn freely and follow the tow bar.' } },
  { t: 'The pin was forgotten', s: 'When the bar swings', labels: ['No pin', 'Headset operator'],
    set: { mode: 'push', pv: 'pin', t: 6, view: 'nose', play: true },
    b: `<p>Nobody put in the pin. The bar is already connected to the nose gear. Now <b>hydraulic pressure</b> comes on and the wheels turn at once.</p><p>The bar swings to the side and hits the person beside it.</p>
<ul><li>Never stand in the <b>swing area</b> of the bar.</li><li>Never step over a connected bar.</li><li>Flight crew: hydraulics on only when the ground crew agrees.</li></ul>`,
    acts: [['t:6', 'Again'], ['t:15.5', 'The bar swings'], ['view:top', 'From above'], ['pv:ok@0', 'How it should be']],
    x: 'Before you pressurise <b>hydraulic systems</b> on the ground, ask the ground crew. Steering, doors, flaps and brakes can move.',
    q: { q: 'The bypass pin is missing and hydraulic pressure comes on with the tow bar connected. What can happen?', a: ['The nose wheels turn and swing the bar', 'The main gear retracts', 'The engines start', 'Nothing, the bar holds the wheels'], c: 0, why: 'The steering is much stronger than a person. The swinging bar causes serious injuries.' } },
  { t: 'Brakes released?', s: 'The most important question', labels: ['Shear pin', 'Tow bar'],
    set: { mode: 'push', pv: 'brake', t: 5, view: 'nose', play: true },
    b: `<p>The tug pushes, but the <b>parking brake is still set</b>. The small <b>shear pin</b> in the bar breaks. This is planned: it breaks so that the nose gear does not.</p>
<ul><li>Ground: «Confirm brakes released.»</li><li>Flight deck: «Brakes released.»</li><li>From here on the <b>tug</b> holds the aircraft.</li></ul>`,
    acts: [['t:5', 'Again'], ['pv:ok@17', 'Correct pushback'], ['view:all', 'Whole aircraft']],
    x: 'The shear pin is the <b>weak point on purpose</b>. If it breaks, stop, check the nose gear and use a new pin of the <b>right type</b>.',
    q: { q: 'What is the job of the shear pin in a tow bar?', a: ['It switches off the steering', 'It breaks first and protects the nose gear', 'It holds the chocks together', 'It grounds the aircraft electrically'], c: 1, why: 'Too much pull or twist breaks the cheap pin instead of the landing gear.' } },
  { t: 'Engine start on the move', s: 'Is it clear behind?', labels: ['Engine 1', 'Engine 2', 'Intake zone'],
    set: { mode: 'push', pv: 'ok', t: 42, view: 'tail', play: true },
    b: `<p>Often the engines are started <b>during</b> the pushback. The flight crew first asks the ground crew whether the area is clear. From then on there are <b>intake and blast zones</b> on the moving aircraft.</p>
<ul><li>Here engine 2 starts first, then engine 1.</li><li>The headset operator stays well in front of the engines.</li><li>If the tug has to stop suddenly, the start may wait.</li></ul>`,
    acts: [['t:42', 'Before the start'], ['t:60', 'Engine 2 runs'], ['t:80', 'Both run'], ['view:top', 'From above']],
    x: 'No engine start without <b>«Clear to start»</b> from the ground crew. The <b>beacon</b> is on before the start.',
    q: { q: 'What does the flight crew need before starting an engine during the pushback?', a: ['Confirmation from the ground crew that it is clear', 'A signal from the cabin crew', 'The take-off clearance', 'The end of the pushback in any case'], c: 0, why: 'Only the ground crew can see whether people or equipment are near the engine.' } },
  { t: 'With bar or without', s: 'Two kinds of tugs', labels: ['Tow bar', 'Tug driver'],
    set: { mode: 'push', pv: 'ok', tug: 'tbl', t: 24, view: 'nose', play: true },
    b: `<p>A <b>towbarless tug</b> takes the nose wheels between two arms and lifts them. No bar, fast to connect, easy to steer.</p>
<ul><li>But there is <b>no shear pin</b>. Protection must come from somewhere else.</li><li>For example the tug limits its force or gives a warning.</li><li>The bar must fit the <b>type</b>. The towbarless tug must be approved for the type too.</li></ul>`,
    acts: [['tug:tbl', 'Without bar'], ['tug:bar', 'With tow bar'], ['view:all', 'Whole aircraft'], ['view:top', 'From above']],
    x: 'Towing without a bar is allowed only if the <b>nose wheel steering is protected</b> from damage, or the crew is <b>warned</b> when damage may have happened (AMC1 CAT.OP.MPA.205).',
    q: { q: 'What is special about towing without a tow bar?', a: ['The parking brake stays on', 'Protection against overload cannot come from a shear pin', 'It is not allowed for airliners', 'No headset operator is needed'], c: 1, why: 'The bar with its shear pin is missing, so tug or aircraft must protect the nose gear in another way.' } },
  { t: 'Turned too tight', s: 'The limit of the nose gear', labels: ['Nose wheel', 'Limit'],
    set: { mode: 'push', pv: 'angle', t: 35, view: 'nose', play: true },
    b: `<p>The nose wheels must not be turned as far as you like. The A321neo allows <b>75°</b> to each side. Red marks on the gear show the limit to the driver.</p>
<ul><li>Green: allowed.</li><li>Red: too far. Parts of the steering can break.</li><li>Start the turn <b>late and wide</b> instead of early and tight.</li></ul>`,
    acts: [['t:35', 'Again'], ['t:41', 'At the limit'], ['view:top', 'From above'], ['pv:ok@50', 'A wide turn']],
    x: 'Was the limit exceeded? <b>Stop and report.</b> The nose gear must be inspected before the flight, also if nothing can be seen.',
    q: { q: 'During the pushback the maximum angle of the nose wheels was exceeded. What must happen?', a: ['Turn back and continue', 'Tell the crew after landing', 'The nose gear is inspected before flight', 'The tug driver writes a note for the next shift'], c: 2, why: 'Hidden damage could make the steering fail during take-off or landing.' } },
  { t: 'Show the pin', s: 'Disconnect and all clear', labels: ['Bypass pin', 'Headset operator', 'Tug driver'],
    set: { mode: 'push', pv: 'ok', t: 104, view: 'cap', play: true },
    b: `<p>The pushback ends. First the crew sets the <b>brakes</b>. Then bar and tug leave. At last the headset operator pulls the pin, walks to the side and <b>shows it</b> to the crew.</p>
<ul><li>The pin in the hand means: the steering works again.</li><li>Then follows the <b>all clear</b> signal.</li><li>The crew answers with a light or a hand signal. Only then it taxis.</li></ul>`,
    acts: [['t:104', 'Tug leaves'], ['t:113', 'Pin shown'], ['t:122', 'Taxi'], ['view:nose', 'At the nose gear'], ['t:93', 'Disconnect']],
    x: 'Before taxi you need three things: <b>pin seen, all clear received, tug and people out of the way</b>. And of course the taxi clearance.',
    q: { q: 'Why does the ground crew show the bypass pin to the flight crew?', a: ['To say goodbye', 'To show that it has been removed and the steering works', 'To show that the brakes are on', 'To ask for the next flight number'], c: 1, why: 'A pin left in would mean no steering during taxi.' } },
  { t: 'The tug is still there', s: 'Taxi without the all clear', labels: ['Tug driver', 'Intake zone'],
    set: { mode: 'push', pv: 'clear', t: 98, view: 'tug', play: true },
    b: `<p>The flight crew believes that everything is finished and starts to roll. But the tug still drives <b>beside engine 2</b>.</p><p>This happened in Melbourne in 2016 with an A330. Nobody was hurt, by luck.</p>
<ul><li>Nobody had shown the pin.</li><li>Nobody had given the all clear.</li><li>From the flight deck the tug could <b>not be seen</b>.</li></ul>`,
    acts: [['t:98', 'Again'], ['view:cap', 'From the flight deck'], ['view:top', 'From above'], ['pv:ok@98', 'Correct pushback']],
    x: 'You did not see the all clear? Then <b>do not move</b>. Ask the ground crew or have the area checked.',
    q: { q: 'The crew has the taxi clearance but has not seen the all clear signal. What is correct?', a: ['Taxi slowly', 'Wait until the ground crew gives the all clear', 'Taxi with one engine', 'Sound the horn and go'], c: 1, why: 'ATC does not know whether tug and people are still at the aircraft.' } },

  { g: 'Leaving the apron' },
  { t: 'Two pushbacks at once', s: 'Tails meet', labels: ['Distance', 'Wing walker'],
    set: { mode: 'push', pv: 'two', t: 44, view: 'top', play: true },
    b: `<p>Stand 12 and stand 14 push back at the same time, and the tails swing <b>towards each other</b>. Both tugs look forward, both flight crews cannot see it.</p>
<ul><li>The wing walkers cross their wands: <b>stop</b>.</li><li>Tail and wing tips move <b>sideways</b> in the turn, further than you think.</li></ul>`,
    acts: [['t:44', 'Again'], ['t:66', 'Just before'], ['view:tail', 'At the tail'], ['view:all', 'Whole aircraft']],
    x: 'On the apron ATC gives clearances, but <b>collision avoidance</b> during the pushback is the task of the people on the ground around the aircraft.',
    q: { q: 'Two aircraft next to each other are pushed at the same time. Who can best prevent a collision of the tails?', a: ['The flight crews', 'The wing walkers', 'The cabin crews', 'The automatic brake'], c: 1, why: 'They stand where they can see tail and wing tips, and they can stop the tug at once.' } },
  { t: 'Where does your tail point?', s: 'Stairs at the next stand', labels: ['Stairs', 'Blast at the stairs'],
    set: { mode: 'leave', ang: 0, lth: 'one', view: 'top', play: true },
    b: `<p>A 777-9 starts to roll. Its tail points straight at a stand where <b>stairs</b> stand at an aircraft. The blast tips them over.</p><p>In Brisbane in 2011 a pilot fell like this from the stairs, behind a 747.</p>
<ul><li>Turn the aircraft away from the stand and try again.</li><li>10 to 20 degrees can decide it.</li><li>With idle thrust the stairs stay up, but people on them still feel a storm.</li></ul>`,
    acts: [['view:stairs', 'At the stairs'], ['lth:idle', 'Idle'], ['lth:one', 'One engine'], ['ang:20', 'Turned by 20°'], ['ang:0', 'Tail to the stand'], ['view:all', 'Both aircraft']],
    x: 'Before you add thrust, ask: <b>what is behind me?</b> If you must stop on the apron, think about where the tail points. Keep rolling with <b>minimum thrust</b> if it is safe.',
    q: { q: 'You must stop your heavy aircraft in a turn, with the tail towards an occupied stand. What is the main problem when you continue?', a: ['The brakes get cold', 'Breakaway thrust blows directly at the stand', 'The nose wheel cannot be turned', 'The radio does not work'], c: 1, why: 'Starting again needs much more thrust than rolling on. Tell ATC or ask for a tug.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null, curLes = -1;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'pushback', open: setupLesson, act, isActive, after: () => changed() }); }
function setupLesson(k) { curLes = k; if (k < 0) return; const s = lessonItems[k].set; if (S.night !== isDark()) { S.night = isDark(); lightMode(); } Object.assign(S, DEFS(), s); setMode(s.mode, s.t || 0, s.view, !!s.play); }
function openLesson(k, st) { if (k < 0) LES.list(); else LES.open(k, st || 0); }
const split = c => { const i = c.indexOf(':'); return [c.slice(0, i), c.slice(i + 1)]; };
function isActive(c) {
  const [k, w] = split(c), v = w.split('@')[0], m = S.mode;
  if (k === 'view') return S.view === v; if (k === 'night') return !!S.night === !!+v; if (k === 't') return false;
  if (k === 'th') return (m === 'blast' || m === 'stand') && S.th === v; if (k === 'd') return m === 'blast' && S.d === +v; if (k === 'ang') return m === 'leave' && S.ang === +v;
  return { ac: m === 'blast' && S.ac === v, obj: m === 'blast' && S.obj === v, show: m === 'blast' && S.show === v, st: m === 'stand' && S.st === v, av: m === 'arr' && S.av === v, pv: m === 'push' && S.pv === v, tug: m === 'push' && S.tug === v, lth: m === 'leave' && S.lth === v }[k] || false;
}
// Knöpfe in den Lektionen und im Menü
function act(g) {
  const [k, v] = split(g), keep = m => S.mode === m && views().some(q => q[0] === S.view) ? S.view : null;
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { if (views().some(q => q[0] === v)) go(v); return; }
  if (k === 'night') { S.night = !!+v; lightMode(); shadowT = 0; refresh(); return; }
  if (k === 't') { S.t = clamp(+v, T0(), TMAX()); S.play = true; shadowT = 0; runAll(S.t, null); go(S.view, true); syncUi(); return; }
  if (k === 'th' && S.mode === 'stand') { S.th = v; refresh(); return; }
  if (['ac', 'th', 'obj', 'd', 'show'].includes(k)) { S[k] = k === 'd' ? +v : v; setMode('blast', 0, keep('blast'), true); return; }
  if (k === 'st') { S.st = v; if (v === 'idle') S.th = 'idle'; setMode('stand', 0, keep('stand'), false); return; }
  if (k === 'av') { S.av = v; setMode('arr', 0, keep('arr'), true); return; }
  if (k === 'pv') { const [q, t] = v.split('@'); S.pv = q; setMode('push', t ? +t : PB.T0P[q], keep('push'), true); return; }   // «ok@17»: ab Sekunde 17
  if (k === 'tug') { S.tug = v; const p = S.mode === 'push'; if (p && !['ok', 'angle', 'clear', 'two'].includes(S.pv)) S.pv = 'ok'; if (p) { applyMode(); runAll(S.t, null); refresh(); } else setMode('push', 0, null, true); return; }
  if (k === 'ang' || k === 'lth') { S[k] = k === 'ang' ? +v : v; setMode('leave', 0, keep('leave'), true); return; }
}
const refresh = () => { applyMode(); lightMode(); runAll(S.t, null); if (LES) LES.refresh(); changed(); syncUi(); };
