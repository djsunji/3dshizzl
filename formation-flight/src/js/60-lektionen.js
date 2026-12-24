// Lektionen: Watch · Try it · Exam tip · Question. «set» stellt Reiter und Zustand ein (alles andere fällt auf DEF zurück).
// Inhalt nach den EASA-Lernzielen 081 (induzierter Widerstand, Wirbel, Auf- und Abwind), dazu 010/070 (Formationsflug, Wirbelschleppen). Zahlen aus 05-rechnen.js, geprüft in pruefen.js.
const LESSONS = [
  { g: 'The idea' },
  { t: 'A ride on rising air', s: 'How to read the picture', labels: ['Leader', 'Follower', 'Rising air', 'Sinking air'],
    set: { mode: 'surf', view: 'back', y: 70 },
    b: `<p>Two Airbus A350-900s cross the ocean. Behind the leader the air is moving: in the <b>red</b> area it sinks, in the <b>green</b> areas beside it rises.</p>
<p>The follower flies with one wing in the rising air. It needs less thrust and burns less fuel. This is called <b>wake surfing</b> or <b>wake energy retrieval</b>.</p>
<ul><li>Move the follower sideways and watch the fuel value.</li><li>The gap is drawn much shorter than it is. The real distance is about 1.2 NM.</li></ul>`,
    acts: [['y:130', 'Far to the side'], ['y:70', 'In the rising air'], ['y:0', 'Directly behind'], ['view:cockpit', 'From the cockpit']],
    x: 'A lifting wing leaves <b>downwash</b> behind itself between the wing tips and <b>upwash</b> outside them.',
    q: { q: 'Where does the air rise behind a wing that produces lift?', a: ['Outside the two wing tips', 'Between the two wing tips', 'Directly behind the fuselage', 'Nowhere, the air only sinks'], c: 0, why: 'The tip vortices push the air down between them and up outside them.' } },
  { t: 'Geese knew it first', s: 'Why birds fly in a V', labels: ['Rising air', 'First goose'],
    set: { mode: 'surf', who: 'goose', view: 'back' },
    b: `<p>Each goose flies behind and beside the one in front. One of its wings sits in the rising air of that bird’s wing tip.</p>
<p>The first goose gets no such help and works harder. In real flocks the birds take turns at the front.</p>
<ul><li>Look from above: the V puts every bird beside the wake of the next one, never directly behind it.</li></ul>`,
    acts: [['view:back', 'From behind'], ['view:above', 'From above'], ['view:side', 'From the side']],
    x: 'The benefit goes to the aircraft or bird <b>behind</b>. At a large distance the leader gains nothing from the follower.',
    q: { q: 'Why do geese fly beside and not directly behind each other?', a: ['Directly behind the air sinks, beside the wing tips it rises', 'Directly behind there is no air resistance at all', 'They could not see the first goose otherwise', 'The first goose pushes the air forward'], c: 0, why: 'A bird directly behind would fly in downwash and would have to work harder.' } },
  { t: 'Two vortices behind each wing', s: 'Where the wake really is', labels: ['Leader', 'Vortex', 'Follower'],
    set: { mode: 'surf', view: 'above', y: 70, map: 'off' },
    b: `<p>The pressure difference makes the air flow around both wing tips. Two vortices form. Behind an A350 they settle about <b>51 m</b> apart, closer together than the wing tips.</p>
<p>They push each other down at about 1.4 m/s. At 1.2 NM, after 9 seconds, they lie about <b>12 m</b> lower than the leader.</p>
<ul><li>Look straight from behind: the left vortex turns clockwise, the right one anticlockwise.</li></ul>`,
    acts: [['view:above', 'From above'], ['view:cross', 'Straight from behind'], ['map:air', 'Show the air'], ['map:off', 'Vortices only']],
    x: 'Spacing of the vortices with an elliptical lift distribution: about <b>0.8 × wingspan</b>. Seen from behind, the left one turns clockwise and the right one anticlockwise.',
    q: { q: 'You look at an aircraft from behind. How does the vortex of the left wing tip turn?', a: ['Clockwise', 'Anticlockwise', 'It does not turn, it only sinks', 'It changes direction every few seconds'], c: 0, why: 'Air flows from below, around the left tip and to the top. Seen from behind this is clockwise.' } },

  { g: 'Why it saves fuel' },
  { t: 'The lift tilts forward', s: 'Free thrust from the air', labels: ['Lift', 'Push', 'Upwash', 'Thrust'],
    set: { mode: 'surf', view: 'forces', y: 70 },
    b: `<p>Lift stands at right angles to the airflow at the wing. When the air comes from slightly below, the lift arrow tilts <b>forward</b>. A small part of it now pulls the aircraft along.</p>
<p>The tilt is only about 0.2°, here it is drawn 22 times larger. But the lift is about 20 times the drag, so even a tiny tilt counts.</p>
<ul><li>Green arrows under the wing: rising air. The wing nearer to the leader gets most of it.</li><li>The white ring shows the thrust needed when flying alone.</li></ul>`,
    acts: [['y:130', 'Far to the side'], ['y:90', 'Closer'], ['y:70', 'Safe place']],
    x: 'Induced drag is the part of the lift that points <b>backward</b> because of downwash. Upwash reduces it.',
    q: { q: 'What does upwash at the wing do to the lift vector?', a: ['It tilts it forward and reduces induced drag', 'It tilts it backward and increases induced drag', 'It makes it shorter and reduces weight', 'It has no effect in cruise'], c: 0, why: 'Lift is perpendicular to the local airflow. Air from below tilts it forward.' } },
  { t: 'Directly behind is the worst place', s: 'Sinking air costs fuel', labels: ['Lift', 'Pull', 'Thrust', 'Sinking air'],
    set: { mode: 'surf', view: 'forces', y: 0 },
    b: `<p>Directly behind the leader almost the whole wing flies in sinking air. The lift tilts <b>backward</b>, the drag grows and the aircraft needs far more thrust.</p>
<p>In this model it would be about a quarter more fuel. A smaller aircraft may not even be able to hold its altitude.</p>
<ul><li>Change to the view from behind: the follower sits in the red area.</li></ul>`,
    acts: [['y:0', 'Directly behind'], ['y:70', 'Safe place'], ['view:back', 'Behind both'], ['view:forces', 'Forces']],
    x: 'An aircraft between the two vortices meets <b>downwash</b>: less climb performance or an unwanted descent.',
    q: { q: 'An aircraft follows directly behind a heavy one, between its two vortices. What does it notice first?', a: ['It sinks or needs more thrust', 'It climbs without more thrust', 'It uses less fuel', 'It is pulled towards the leader'], c: 0, why: 'Between the vortices the air sinks. The follower must climb relative to the air just to stay level.' } },
  { t: 'How much is possible?', s: '5 % on a long flight', labels: ['Leader', 'Follower', 'Safe place'],
    set: { mode: 'surf', view: 'back', y: 70, map: 'fuel' },
    b: `<p>The colours now show the fuel saved for each place of the follower: green is less fuel, orange and red is more. The lines are 2 % apart.</p>
<ul><li>Two C-17s of the US Air Force averaged up to <b>7 to 8 %</b> in tests.</li><li>Airbus expects up to <b>5 %</b> on long flights.</li><li>Close to the vortex the saving is greatest, but there the map is striped: rough air or strong roll.</li></ul>`,
    acts: [['y:55', 'Highest saving'], ['y:70', 'Safe place'], ['y:90', 'Further out'], ['view:cross', 'Straight from behind']],
    x: 'Only the <b>follower</b> saves fuel. The saving comes from the energy that the leader has already put into its vortices.',
    q: { q: 'Two aircraft fly 1.2 NM apart, the follower saves 5 %. What does the leader save?', a: ['Nothing from the formation', 'Also 5 %', '10 %, because it is in front', 'It needs 5 % more fuel'], c: 0, why: 'The leader flies in undisturbed air. Its fuel consumption stays the same, neither better nor worse.' } },
  { t: 'Heavier leader, stronger wake', s: 'What the vortex strength depends on', labels: ['Leader', 'Rising air'],
    set: { mode: 'surf', view: 'cross', y: 70, m: 215 },
    b: `<p>A heavier aircraft must push more air down. Its vortices are stronger, and the follower saves more. The arrows get longer.</p>
<p>During the flight the leader gets lighter, so the benefit slowly falls.</p>
<ul><li>Heavy leader, 270 t: the saving here is about 6 %.</li><li>Light leader, 160 t: only about 4 %.</li><li>A stronger vortex also means more roll and more shaking.</li></ul>`,
    acts: [['m:160', '160 t'], ['m:215', '215 t'], ['m:270', '270 t']],
    x: 'Vortices are strongest when the aircraft is <b>heavy, slow and clean</b>: high lift coefficient, no flaps.',
    q: { q: 'Which aircraft leaves the strongest vortices?', a: ['Heavy and slow, flaps up', 'Light and fast, flaps up', 'Light and slow, flaps down', 'Heavy and fast, flaps down'], c: 0, why: 'Vortex strength grows with weight and falls with speed and span. Flaps make the wake break up sooner.' } },

  { g: 'The right place' },
  { t: 'The best place is next to a cliff', s: 'Why you stay further out', labels: ['Leader', 'Follower', 'Safe place'],
    set: { mode: 'surf', view: 'cross', y: 70 },
    b: `<p>Move in slowly from far out and the saving rises and rises. Then, within a few metres, it drops steeply. Next to the best place there is a cliff.</p>
<p>The peak lies where the wing tip touches the vortex. In this model it is 55 m to the side, about <b>0.85 wingspans</b>. Just 15 m further in, the saving is gone.</p>
<ul><li>Follow the pink dot on the green line in the corner, from right to left.</li><li>The safe place is a little <b>outside</b> the peak: about 5 % and a calm flight.</li></ul>`,
    acts: [['y:90', '90 m'], ['y:70', '70 m, safe'], ['y:55', '55 m, the peak'], ['y:40', '40 m, over the edge']],
    x: 'The follower’s inner wing tip should be near the vortex, but <b>outside</b> it. Studies find the best place at about 0.8 wingspans to the side.',
    q: { q: 'Why does the follower not fly exactly where the saving is greatest?', a: ['A small error to the inside brings strong roll and more fuel', 'There the fuel flow cannot be measured', 'The leader would lose speed', 'The rising air is too weak there'], c: 0, why: 'The vortex moves a little all the time. A margin to the outside costs a few percent, but keeps the aircraft out of the vortex.' } },
  { t: 'The vortex wants to roll you', s: 'One wing goes up, the other does not', labels: ['Follower', 'Rising air', 'Sinking air'],
    set: { mode: 'surf', view: 'cross', y: 60 },
    b: `<p>The air is not equal at both wings. Outside the vortex the inner wing is lifted more: the aircraft wants to roll <b>away</b> from the leader.</p>
<p>Too far inside, the inner wing is pushed down: the aircraft rolls <b>towards</b> the vortex, deeper into it.</p>
<ul><li>The ailerons must hold against it. This costs some of the saving.</li><li>At 25 m to the side most of the aileron is needed.</li></ul>`,
    acts: [['y:70', '70 m'], ['y:60', '60 m'], ['y:40', '40 m'], ['y:25', '25 m, in the vortex']],
    x: 'The main danger of a wake encounter is the <b>rolling moment</b>. If it is greater than the roll control available, the aircraft cannot be held.',
    q: { q: 'What is the main danger when an aircraft flies into a wake vortex?', a: ['An uncontrolled roll', 'A sudden loss of cabin pressure', 'Engine icing', 'A false altimeter reading'], c: 0, why: 'One wing meets rising air and the other sinking air. The rolling moment can exceed the control power.' } },
  { t: 'Small behind large', s: 'More saving, more danger', labels: ['Leader', 'Follower', 'Safe place'],
    set: { mode: 'surf', who: 'a321', view: 'back', y: 56 },
    b: `<p>Now an <b>A321neo</b> follows. Its whole short wing fits into the rising air: about 7 % at the safe place.</p>
<p>But for its small wing the vortex is huge. Too far inside the roll needs more than full aileron, and the aircraft cannot be controlled.</p>
<ul><li>Both fly at Mach 0.78 here, the A321neo is slower than an A350.</li></ul>`,
    acts: [['y:56', 'Safe place'], ['y:40', 'At the vortex'], ['y:24', 'Between vortex and leader'], ['who:a350', 'A350 as follower']],
    x: 'Wake separation depends on both aircraft: the <b>heavier</b> the leader and the <b>smaller</b> the follower, the larger the distance.',
    q: { q: 'Which combination is the most dangerous for a wake encounter?', a: ['Small aircraft behind a heavy one', 'Heavy aircraft behind a small one', 'Two equal small aircraft', 'Heavy behind heavy'], c: 0, why: 'A short wing can lie completely in the vortex, and the small aircraft has little inertia and roll control against it.' } },
  { t: 'Above or below?', s: 'The wake sinks', labels: ['Leader', 'Follower', 'Safe place', 'Vortex'],
    set: { mode: 'surf', view: 'cross', y: 70, z: 0 },
    b: `<p>The vortices sink about <b>12 m, or 40 ft</b>, on the way to the follower. The best height is level with the vortex, so slightly below the leader.</p>
<p>That is still the same flight level. A difference of 100 ft would already lose more than half of the saving.</p>
<ul><li>Move the follower up and down.</li></ul>`,
    acts: [['z:0', 'Level with the vortex'], ['z:12', 'Level with the leader'], ['z:30', '100 ft above the vortex'], ['z:-30', '100 ft below']],
    x: 'Wake vortices <b>sink</b> and drift with the wind. Behind large aircraft in cruise they typically sink some hundred feet.',
    q: { q: 'How do wake vortices of a large aircraft move in calm air?', a: ['They sink slowly', 'They rise slowly', 'They stay at the same height', 'They move forward with the aircraft'], c: 0, why: 'Each vortex lies in the downwash of the other. So the pair sinks, for an A350 in cruise at about 1.4 m/s.' } },

  { g: 'Finding an invisible wake' },
  { t: 'Wind moves the wake', s: 'Not behind the track', labels: ['Leader', 'Follower', 'Track', 'Where the wake', 'Safe place'],
    set: { mode: 'surf', view: 'above', y: 70, wind: 0 },
    b: `<p>With a crosswind the leader points its nose into the wind to stay on track. The wake stays in the moving air and drifts away from the track.</p>
<p>In 9 seconds a crosswind of 20 kt moves it about <b>90 m</b>. The safe place moves with it.</p>
<ul><li>Turn the wind on first and stay where you are. Then follow the wake.</li></ul>`,
    acts: [['wind:0', 'No wind'], ['wind:20', '20 kt from the left'], ['y:161', 'Follow the wake'], ['y:70', 'Stay at 70 m']],
    x: 'The wake drifts with the wind: distance = <b>crosswind × time</b>. 20 kt is about 10 m/s.',
    q: { q: 'A crosswind of 10 kt blows from the left. Where is the wake after 10 seconds?', a: ['About 50 m to the right of the track', 'About 50 m to the left of the track', 'Exactly on the track', 'About 500 m to the right of the track'], c: 0, why: '10 kt is about 5 m/s. In 10 seconds the air moves 50 m to the right and takes the wake with it.' } },
  { t: 'How far behind?', s: 'Fresh, but not too close', labels: ['Leader', 'Follower', 'Where the vortex'],
    set: { mode: 'surf', view: 'cross', y: 70, d: 1.2, unc: true },
    b: `<p>The vortex stays strong for a long time. Even at 5 NM most of the saving is left. But nobody can see it. Its place must be <b>calculated</b> from wind and time.</p>
<p>The dashed ovals show where it may be if the wind is known to 2 kt. The longer you wait, the larger they get.</p>
<ul><li>Too close: danger of collision, little time to react.</li><li>Too far: you no longer know where the edge is.</li><li>Airbus plans <b>1 to 1.5 NM</b>.</li></ul>`,
    acts: [['d:0.5', '0.5 NM'], ['d:1.2', '1.2 NM'], ['d:3', '3 NM'], ['d:5', '5 NM']],
    x: 'Close formation: a few wingspans, military. <b>Extended formation</b>: about 10 to 40 wingspans behind.',
    q: { q: 'What limits the distance between the two aircraft at the far end?', a: ['The position of the vortex becomes too uncertain', 'The vortex is completely gone after 1.5 NM', 'The radio does not reach that far', 'The follower runs out of oxygen'], c: 0, why: 'With every second the wind error moves the calculated position further away from the real one.' } },
  { t: 'A calm ride for the passengers', s: 'Shaking and loads', labels: ['Follower', 'Safe place'],
    set: { mode: 'surf', view: 'back', y: 60, map: 'fuel' },
    b: `<p>Near the vortex the air is rough. The cabin shakes, and the wing is bent again and again. Hours of it would tire people and structure.</p>
<p>In a NASA test with two Gulfstream jets the cabin began to vibrate at a saving of about 3.5 %.</p>
<ul><li>Find a place with a smooth ride and still a good saving.</li></ul>`,
    acts: [['y:55', '55 m'], ['y:65', '65 m'], ['y:75', '75 m'], ['y:90', '90 m']],
    x: 'More cycles of load mean more <b>fatigue</b>. The highest saving is not automatically the cheapest flight.',
    q: { q: 'Why is a slightly smaller saving often the better choice?', a: ['The ride is smoother and the structure is loaded less', 'The engines need a minimum fuel flow', 'The leader then flies faster', 'The altimeter works better'], c: 0, why: 'Closer to the vortex the vibration and the changing loads grow quickly.' } },

  { g: 'Rules' },
  { t: 'Why it is not allowed yet', s: 'Separation today', labels: ['Leader', 'Follower'],
    set: { mode: 'surf', view: 'back', y: 70, real: true },
    b: `<p>This is the true distance: 1.2 NM, nine seconds. Airliners normally keep far more:</p><ul><li>En route with radar: usually <b>5 NM</b>, or <b>1,000 ft</b> vertically.</li><li>Heavy behind heavy with radar: <b>4 NM</b> because of the wake.</li></ul>
<ul><li>Wake surfing needs new rules, new equipment and an autopilot that knows the vortex.</li><li>Look out of the cockpit: the leader is small, the wake is invisible.</li></ul>`,
    acts: [['real:true', 'True distance'], ['real:false', 'Shortened'], ['view:cockpit', 'From the cockpit']],
    x: 'ICAO radar wake separation: heavy behind heavy <b>4 NM</b>, medium behind heavy <b>5 NM</b>, light behind heavy <b>6 NM</b>.',
    q: { q: 'What is the ICAO radar wake turbulence separation for a heavy behind a heavy aircraft?', a: ['4 NM', '3 NM', '5 NM', '6 NM'], c: 0, why: 'Heavy behind heavy 4 NM, medium behind heavy 5 NM, light behind heavy 6 NM.' } },
  { t: 'Formation flight in the rules', s: 'SERA.3135', labels: ['Leader', 'Follower'],
    set: { mode: 'surf', view: 'above', y: 70, map: 'off', d: 0.5 },
    b: `<p>Formation flight exists in the European rules today, but only close together:</p><ul><li>The pilots-in-command must <b>arrange it before</b>.</li><li>One pilot-in-command is the <b>flight leader</b>.</li><li>For ATC the formation is <b>one aircraft</b> in navigation and position reports.</li><li>Each civil aircraft stays within <b>1 km (0.5 NM)</b> and <b>100 ft</b> of the leader.</li></ul>
<ul><li>Compare 0.5 NM with 1.2 NM: wake surfing does not fit into this rule.</li></ul>`,
    acts: [['d:0.5', '0.5 NM: a formation'], ['d:1.2', '1.2 NM: too far']],
    x: 'The flight leader and the other pilots are <b>themselves</b> responsible for separation inside the formation, also when joining and breaking away.',
    q: { q: 'Who is responsible for the separation between the aircraft of a formation?', a: ['The flight leader and the other pilots-in-command', 'The radar controller', 'The operator’s dispatch', 'The aircraft with the lowest registration'], c: 0, why: 'ATC treats the formation as one aircraft. Inside it the pilots separate themselves.' } },

  { g: 'Making it work' },
  { t: 'Meeting over the ocean', s: 'The rendezvous', labels: ['Leader', 'Follower', 'Rendezvous', 'Split'],
    set: { mode: 'pair', view: 'all', pair: 'zrh', save: 5, play: true },
    b: `<p>The leader flies from Paris to New York, the follower from Zürich to New York. They meet west of Ireland, fly together for 1,740 NM and split off before Canada.</p>
<p>On the green part the follower saves 5 %. Over the whole flight this is about <b>1 tonne</b> of fuel.</p>
<ul><li>Until the rendezvous the two stay separated by 1,000 ft. ATC must agree.</li><li>Aircraft are drawn much too large.</li></ul>`,
    acts: [['t:0', 'Take-off'], ['t:12', 'Before the rendezvous'], ['t:35', 'Together'], ['view:chase', 'With the follower']],
    x: '1 kg of jet fuel makes about <b>3.16 kg of CO₂</b>. One tonne less fuel is about 3.2 tonnes less CO₂.',
    q: { q: 'A follower saves 1,000 kg of fuel. How much CO₂ is this?', a: ['About 3.2 t', 'About 1 t', 'About 0.3 t', 'About 10 t'], c: 0, why: 'Carbon from the fuel combines with oxygen from the air. So the CO₂ weighs about 3.16 times the fuel.' } },
  { t: 'When is the detour worth it?', s: 'Not every partner fits', labels: ['Rendezvous', 'Split', 'Follower'],
    set: { mode: 'pair', view: 'all', pair: 'lon', save: 5, tt: 35 },
    b: `<p>The dashed line is the direct way, the coloured line the way with the leader. If the partner flies almost the same route, the detour is small.</p>
<ul><li>London to Boston: 12 NM detour, a clear gain.</li><li>Frankfurt to Chicago: 89 NM. With 5 % it is just not worth it, with 8 % it would be.</li><li>Lisbon to Miami: far too far.</li></ul>`,
    acts: [['pair:lon', 'London – Boston'], ['pair:fra', 'Frankfurt – Chicago'], ['pair:lis', 'Lisbon – Miami'], ['save:8', 'With 8 % saving'], ['save:5', 'With 5 % saving']],
    x: 'Compare the fuel for the <b>whole flight</b>. A detour pays only if the saving on the common part is greater than the fuel for the extra miles.',
    q: { q: 'A follower saves 5 % on 1,600 NM together. How long may the detour be at most?', a: ['About 80 NM', 'About 5 NM', 'About 320 NM', 'About 800 NM'], c: 0, why: '5 % of 1,600 NM is 80 NM. Every mile of detour beyond that burns more than surfing saves.' } },
  { t: 'Five minutes too late', s: 'Timing decides', labels: ['Rendezvous', 'Follower'],
    set: { mode: 'pair', view: 'all', pair: 'zrh', late: 0, tt: 12 },
    b: `<p>Both must reach the same point at the same time. If the leader is late, the follower can only fly a little slower or faster. That takes a long way to have an effect.</p>
<ul><li>5 minutes late: they meet much further west and save only about 400 kg.</li><li>10 minutes late: no rendezvous.</li><li>The FMS can fly to a point with a <b>required time of arrival (RTA)</b>.</li></ul>`,
    acts: [['late:0', 'On time'], ['late:3', '3 min late'], ['late:5', '5 min late'], ['late:10', '10 min late']],
    x: 'At Mach 0.85 a change of <b>0.01 Mach</b> gains or loses only about 0.7 minutes per hour.',
    q: { q: 'Why can a delay of 10 minutes not simply be made up in cruise?', a: ['The possible change of speed is only a few percent', 'The FMS cannot change the speed', 'ATC forbids every speed change over the ocean', 'The fuel would become too cold'], c: 0, why: 'Between Mach 0.82 and 0.87 lie only about 6 %. That is about two minutes per hour.' } },
  { t: 'What has been flown?', s: 'From test to airline', labels: ['Leader', 'Follower'],
    set: { mode: 'pair', view: 'chase', pair: 'zrh', tt: 25, play: true },
    b: `<p>Two steps have been flown so far:</p><ul><li><b>9 November 2021:</b> two A350s of Airbus fly from Toulouse to Montréal, about 1.2 NM apart. They save over 6 tonnes of CO₂.</li><li><b>September and October 2025:</b> airline crews from Air France, Delta, French bee and Virgin Atlantic practise only the <b>rendezvous</b>. Eight pairs meet, always with full vertical separation, without surfing.</li></ul>
<ul><li>Airline use is expected in the first half of the 2030s at the earliest, if tests and approval succeed.</li></ul>`,
    acts: [['t:12', 'Rendezvous'], ['t:35', 'Together'], ['view:all', 'Whole ocean']],
    x: 'State of 2026: wake surfing is <b>not</b> approved for airline flights.',
    q: { q: 'What did airline crews practise over the North Atlantic in 2025?', a: ['The rendezvous, with full vertical separation', 'Wake surfing with passengers', 'Refuelling in flight', 'Close formation at 0.5 NM'], c: 0, why: 'Only the meeting at one point at the right time was tested. Surfing itself has only been flown in test flights.' } },
  { t: 'Two aircraft, one contrail', s: 'A second benefit for the climate', labels: ['Leader', 'Follower', 'Contrails'],
    set: { mode: 'surf', view: 'back', y: 70, hum: true, map: 'off' },
    b: `<p>In cold, humid air both leave contrails. They lie side by side and share the same water vapour. Together they warm less than two contrails far apart.</p>
<p>The German Aerospace Center (DLR) calculated that the climate effect of such a pair can be up to <b>25 %</b> smaller, much more than the fuel alone.</p>
<ul><li>The leader’s contrail also shows its vortices: the exhaust is wound into them.</li></ul>`,
    acts: [['view:above', 'From above'], ['view:back', 'Behind both'], ['hum:false', 'Dry air'], ['hum:true', 'Humid air']],
    x: 'Contrails that last need air colder than the contrail limit and <b>supersaturated with respect to ice</b>.',
    q: { q: 'Why do two contrails close together warm less than two far apart?', a: ['They overlap and compete for the same water vapour', 'They cool the engine exhaust', 'They sink to the ground at once', 'They contain no ice crystals'], c: 0, why: 'The ice crystals share the available vapour, and overlapping clouds cover less sky.' } },
  { t: 'Hold the place yourself', s: '100 seconds beside the wake', labels: ['Leader', 'You', 'Vortex'],
    set: { mode: 'fly', view: 'back', day: 'calm', play: true },
    b: `<p>You start 130 m to the side. Move left into the yellow box of the small picture and stay there. The vortex wanders a little.</p>
<ul><li>Hold the arrow buttons in the picture, or use the arrow keys.</li><li>The aircraft reacts slowly: stop before you arrive.</li><li>Then let the autopilot do it and compare.</li><li>In the Fly tab the wind changes, or you have to break off.</li></ul>`,
    acts: [['fly:new', 'Start again'], ['auto:true', 'Autopilot on'], ['auto:false', 'Fly by hand'], ['peek:true', 'Show the air']],
    x: 'If the position of the vortex is in doubt: leave <b>to the outside</b>, away from the leader. The way inside leads through the vortex.',
    q: { q: 'You surf on the right side of the leader and must break off. Which way do you go?', a: ['To the right, away from the leader', 'To the left, behind the leader', 'Closer to the leader', 'Straight on at higher speed'], c: 0, why: 'Outside, the rising air just gets weaker. On the left lie the vortex and the sinking air.' } },
];
let LES = null;
const bool = v => v === 'true' ? true : v === 'false' ? false : v;
function openLesson(k) {
  const s = LESSONS.filter(x => x.t)[k].set; Object.assign(S, JSON.parse(JSON.stringify(DEF)), { unc: false }); for (const n in s) if (!/^(mode|view|tt|play|day)$/.test(n)) S[n] = s[n]; S.play = !!s.play; if (s.mode === 'pair') S.tt.pair = s.tt || 0; if (s.mode === 'fly') newFly(s.day); if (s.mode === 'surf') ease(0); setMode(s.mode, s.view);
}
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'view') { go(v); if (LES) LES.refresh(); return; }
  if (k === 't') { S.tt.pair = +v; S.play = +v === 0; if (S.view === 'chase') { placePair(0, performance.now()); go('chase', true); } }
  else if (k === 'who') { const was = geese(); S.who = v; if (v !== 'goose') { S.y = FF.SPOT[v]; S.z = 0; } if (geese() !== was) { go(geese() ? 'back' : S.view, true); } }
  else if (/^(y|z|d|m|wind|save|late)$/.test(k)) S[k] = +v; else if (k === 'real') { S.real = bool(v); go(S.view === 'cockpit' ? 'back' : S.view); }
  else if (k === 'fly') { newFly(S.day); S.play = true; } else if (k === 'day') { newFly(v); S.play = true; } else if (k === 'auto') { S.auto = bool(v); if (FLY.done) newFly(S.day); S.play = true; }
  else S[k] = bool(v);
  syncUi();
}
function isActive(g) { const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1); if (/^(t|tab|fly)$/.test(k)) return false; if (/^(y|z|d|m|wind|save|late)$/.test(k)) return Math.abs(S[k] - v) < 0.01; return String(!!S[k] === S[k] || S[k] !== undefined ? S[k] : false) === v; }
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'formation-flight', open: openLesson, act, isActive }); }
