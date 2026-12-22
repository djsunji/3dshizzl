// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Teil, Lage und Ansicht ein. Fach 081 (Subsonic aerodynamics:
// Grenzschicht, Überziehen, Flügelformen, Deep Stall).
const LESSONS = [
  { g: 'The boundary layer' },
  { t: 'What the boundary layer is', s: 'Air slowed down by the surface', labels: ['Transition point'],
    set: { mode: 'layer', obj: 'wing', foil: 'round', aoa: 2, V: 50, probe: 0.2, view: 'section' },
    b: `<p>Air sticks to the surface: right at the wall its speed is <b>zero</b>. A little higher it already moves, and after a few millimetres it has the full speed of the outer flow. This thin slowed-down layer is the <b>boundary layer</b>.</p>
<p>The round window looks into the layer. The arrows show how fast the air moves at each height.</p>
<ul><li>The top of the layer (δ) is where the air reaches <b>99 %</b> of the outer speed.</li><li>It starts very thin at the leading edge and gets <b>thicker towards the trailing edge</b>.</li><li>Above it the air flows almost without friction.</li></ul>`,
    acts: [['probe:0.05', 'Near the leading edge'], ['probe:0.25', 'Quarter chord'], ['probe:0.9', 'Near the trailing edge'], ['view:lens', 'Look into the layer']],
    x: 'Boundary layer: from the surface (speed zero) to the point where the speed is 99 % of the free stream. It thickens downstream.',
    q: { q: 'What is the speed of the air directly at the surface of the wing?', a: ['Zero relative to the surface', '99 % of the free stream speed', 'Equal to the free stream speed', 'Half the free stream speed'], c: 0, why: 'Friction holds the lowest air particles on the surface. The speed grows with height inside the boundary layer.' } },
  { t: 'Laminar and turbulent', s: 'Two very different layers', labels: ['Transition point'],
    set: { mode: 'layer', obj: 'wing', foil: 'round', aoa: 2, V: 50, probe: 0.2, view: 'lens' },
    b: `<p>At the front the layer is <b>laminar</b> (blue): smooth sheets of air slide over each other and do not mix.</p><p>Further back it is <b>turbulent</b> (orange): small eddies mix the layer all the time and bring fast air down to the surface.</p>
<ul><li>Laminar: thin, <b>little friction</b>, but little energy near the surface.</li><li>Turbulent: thicker, <b>more friction</b>, but more energy near the surface.</li><li>Look at the arrows low down: in the turbulent layer they are much longer.</li></ul>`,
    acts: [['probe:0.2', 'Laminar part'], ['probe:0.6', 'Turbulent part'], ['tab:layer', 'Compare the profiles']],
    x: 'Turbulent compared with laminar: thicker, more skin friction, more kinetic energy near the surface, separates later.',
    q: { q: 'Compared with a laminar boundary layer, a turbulent one…', a: ['is thicker, has more friction and separates later', 'is thinner, has more friction and separates later', 'is thicker, has less friction and separates earlier', 'is thinner, has less friction and separates earlier'], c: 0, why: 'Mixing brings fast air to the surface. That means more friction, but also more energy to stay attached.' } },
  { t: 'The transition point', s: 'Speed and angle of attack move it', labels: ['Transition point'],
    set: { mode: 'layer', obj: 'wing', foil: 'round', aoa: 0, V: 20, probe: 0.3, view: 'section' },
    b: `<p>The change from laminar to turbulent happens at the <b>transition point</b>. It depends mainly on the <b>Reynolds number</b>, Re = speed × length ÷ viscosity, and on the pressure along the surface.</p>
<ul><li><b>Faster</b>: higher Reynolds number, the transition moves <b>forward</b>.</li><li><b>More angle of attack</b>: the lowest pressure moves towards the leading edge. Behind it the pressure rises, and the transition on the upper surface moves <b>forward</b> too.</li></ul>`,
    acts: [['V:20', '20 m/s'], ['V:80', '80 m/s'], ['aoa:0', '0°'], ['aoa:8', '8°']],
    x: 'Higher speed or larger angle of attack: the transition point on the upper surface moves forward. Re = V · c / ν.',
    q: { q: 'The angle of attack increases. How does the transition point on the upper surface move?', a: ['Forward, towards the leading edge', 'Aft, towards the trailing edge', 'It does not move', 'Forward at first, then to the trailing edge'], c: 0, why: 'The point of lowest pressure moves forward. The rising pressure behind it makes the laminar layer unstable sooner.' } },
  { t: 'Insects, dirt and ice', s: 'A rough leading edge', labels: ['Rough leading edge', 'Transition point'],
    set: { mode: 'layer', obj: 'wing', foil: 'lam', aoa: 1, V: 50, rough: true, probe: 0.3, view: 'section' },
    b: `<p>Small bumps on the leading edge disturb the thin laminar layer. It becomes turbulent <b>immediately</b>, over the whole wing.</p>
<ul><li>Compare the friction drag in the values card: rough and clean.</li><li>The layer becomes thicker and has less energy at the rear. The wing <b>stalls at a smaller angle of attack</b> and with less lift.</li><li>That is why the wing must be clean before take-off: frost like medium sandpaper is enough to spoil it.</li></ul>`,
    acts: [['rough:0', 'Clean'], ['rough:1', 'Rough']],
    x: 'Contamination on the leading edge: earlier transition, thicker layer, more drag, lower CLmax and a lower stalling angle.',
    q: { q: 'What does a rough leading edge do to the stall?', a: ['Smaller stalling angle and lower CLmax', 'Larger stalling angle and higher CLmax', 'Smaller stalling angle but higher CLmax', 'It only changes the drag'], c: 0, why: 'The thick, tired boundary layer separates earlier. The stall comes at a smaller angle and a higher speed.' } },
  { t: 'Laminar-flow aerofoil', s: 'Thickest point far back', labels: ['Transition point'],
    set: { mode: 'layer', obj: 'wing', foil: 'lam', aoa: 1, V: 50, probe: 0.45, view: 'section' },
    b: `<p>As long as the pressure <b>falls</b> along the surface, the layer stays laminar more easily. A laminar-flow aerofoil has its thickest point far back, so the pressure falls over a long way.</p>
<ul><li>At a small angle of attack the blue part reaches beyond the middle of the chord: <b>less friction drag</b>.</li><li>At a larger angle the transition jumps forward and the advantage is gone.</li><li>The wing must be very smooth and clean.</li></ul>`,
    acts: [['foil:round', 'Rounded aerofoil'], ['foil:lam', 'Laminar aerofoil'], ['aoa:1', '1°'], ['aoa:6', '6°']],
    x: 'Laminar aerofoil: maximum thickness further aft, low drag in a small range of angles of attack only. Sensitive to dirt.',
    q: { q: 'How does a laminar-flow aerofoil keep the layer laminar for longer?', a: ['Its thickest point is further aft, so the pressure falls over a longer distance', 'Its leading edge is rough', 'It has vortex generators near the leading edge', 'It has more camber at the trailing edge'], c: 0, why: 'Falling pressure (a favourable gradient) keeps the layer laminar. The further aft the lowest pressure, the longer it lasts.' } },
  { t: 'Friction or pressure drag: the golf ball', s: 'Why turbulent can be better', labels: ['Separation', 'Wake'],
    set: { mode: 'layer', obj: 'ball', dimple: false, V: 60, view: 'section' },
    b: `<p>Behind a ball the air cannot follow the round surface. It separates and leaves a wide <b>wake</b> with low pressure. This is <b>pressure drag</b> (form drag), and for a ball it is much larger than friction.</p><p>On the smooth ball the layer is laminar. It has little energy and separates before the widest point.</p>
<ul><li>The dimples of a golf ball make the layer <b>turbulent</b>. It holds on until well behind the widest point: a narrow wake and <b>half the drag</b>.</li><li>For a thin wing at a small angle of attack it is the other way round: friction dominates, so laminar flow is better.</li></ul>`,
    acts: [['dimple:0', 'Smooth ball'], ['dimple:1', 'Golf ball']],
    x: 'Laminar: low friction drag. Turbulent: later separation, so less pressure drag. Which one wins depends on the shape.',
    q: { q: 'Why does a golf ball have dimples?', a: ['They make the layer turbulent, so it separates later and the wake is smaller', 'They keep the layer laminar', 'They reduce the skin friction', 'They move the separation point forward'], c: 0, why: 'The friction rises a little, but the pressure drag falls much more because the wake is narrow.' } },
  { g: 'Separation and stall' },
  { t: 'Against the pressure', s: 'The adverse pressure gradient', labels: ['Separation point', 'Stagnation point'],
    set: { mode: 'stall', foil: 'round', aoa: 8, V: 50, press: true, view: 'section' },
    b: `<p>Blue is low pressure, orange is high pressure. From the leading edge to the blue core the pressure falls and pulls the air along.</p><p>Behind it the pressure <b>rises</b> again towards the trailing edge. This is the <b>adverse pressure gradient</b>: the air has to run uphill, and the slow air near the surface has little energy for it.</p>
<ul><li>More angle of attack: the lowest pressure becomes lower and moves forward. The hill gets <b>steeper</b>.</li><li>When the air at the surface stops and turns back, the layer <b>separates</b>.</li></ul>`,
    acts: [['aoa:2', '2°'], ['aoa:8', '8°'], ['aoa:14', '14°'], ['tab:stall', 'See the pressure curve']],
    x: 'Separation happens in an adverse pressure gradient: static pressure rises in the direction of flow and the layer runs out of energy.',
    q: { q: 'What causes the boundary layer to separate?', a: ['An adverse pressure gradient that is too strong for the energy of the layer', 'A pressure that falls along the flow', 'A laminar layer becoming turbulent', 'A Reynolds number that is too high'], c: 0, why: 'The slow air near the surface cannot move against the rising pressure any more, stops and flows back.' } },
  { t: 'The critical angle of attack', s: 'More angle, less lift', labels: ['Separation point', 'Separated flow'],
    set: { mode: 'stall', foil: 'round', aoa: 0, V: 50, run: 'slow', view: 'section' },
    b: `<p>The angle of attack rises slowly. Watch the <b>separation point</b> move from the trailing edge towards the front.</p><p>At first lift still grows. At the <b>critical angle of attack</b> the lost part of the wing outweighs the gain: C<sub>L</sub> has its maximum. Beyond it lift falls and drag rises steeply. That is the <b>stall</b>.</p>
<ul><li>A wing always stalls at the <b>same angle of attack</b>, at any speed and any mass.</li><li>The red threads flutter and point forward: the air there flows backwards.</li><li>The shaking wake is felt as <b>buffet</b>.</li></ul>`,
    acts: [['run:slow', 'Raise the angle again'], ['aoa:15', 'At CLmax'], ['aoa:20', 'Stalled'], ['tab:stall', 'See the lift curve']],
    x: 'The stall depends on the angle of attack, not on the speed. The separation point moves forward as the angle increases.',
    q: { q: 'At what point does a given wing stall?', a: ['When it exceeds its critical angle of attack', 'When it flies slower than the 1 g stall speed', 'When the nose is above the horizon', 'When the load factor exceeds 1'], c: 0, why: 'The stall speed changes with mass and load factor, the critical angle of attack does not.' } },
  { t: 'The centre of pressure', s: 'Forward, then back', labels: ['Lift', 'Separation point'],
    set: { mode: 'stall', foil: 'round', aoa: 3, V: 50, view: 'section' },
    b: `<p>The green arrow is the lift, drawn at the <b>centre of pressure</b>. The red arrow is the drag.</p>
<ul><li>On this cambered section the centre of pressure moves <b>forward</b> as the angle of attack rises.</li><li>It is furthest forward near the critical angle.</li><li>In the stall the suction near the leading edge collapses and it moves <b>back</b>. This helps to drop the nose.</li></ul>`,
    acts: [['aoa:3', '3°'], ['aoa:13', '13°'], ['aoa:20', '20°']],
    x: 'Cambered section: CP moves forward with increasing angle of attack up to the stall, then aft.',
    q: { q: 'How does the centre of pressure of a cambered aerofoil move when the angle of attack goes beyond the critical angle?', a: ['Aft', 'Forward', 'It does not move', 'To the leading edge'], c: 0, why: 'The suction peak at the front is lost, so the remaining lift acts further back.' } },
  { t: 'Gentle or sudden stall', s: 'The shape of the nose', labels: ['Separation point'],
    set: { mode: 'stall', foil: 'round', aoa: 13, V: 50, view: 'section' },
    b: `<p>A thick section with a <b>rounded nose</b> stalls from the trailing edge. The separation creeps forward and gives a good warning.</p>
<ul><li>A <b>thin section with a sharp nose</b> stalls from the leading edge. The air cannot follow the tight curve, and nearly the whole upper surface separates <b>at once</b>.</li><li>Its critical angle and its C<sub>Lmax</sub> are lower, too.</li><li>Try both at 9° and 11°.</li></ul>`,
    acts: [['foil:round', 'Rounded nose'], ['foil:thin', 'Thin, sharp nose'], ['aoa:9', '9°'], ['aoa:11', '11°']],
    x: 'Large nose radius and thickness: gradual stall, high CLmax. Small nose radius: abrupt leading-edge stall, low CLmax.',
    q: { q: 'Which aerofoil has the most abrupt stall?', a: ['A thin one with a small leading-edge radius', 'A thick one with a large leading-edge radius', 'A thick cambered one', 'A clean one with vortex generators'], c: 0, why: 'At a sharp nose the flow separates at the leading edge and the lift collapses suddenly.' } },
  { t: 'Vortex generators', s: 'New energy for the tired layer', labels: ['Vortex generators', 'Separation point'],
    set: { mode: 'stall', foil: 'round', aoa: 17, V: 50, vg: true, view: 'above' },
    b: `<p>These small vanes stand at an angle to the flow. Each one makes a little vortex that pulls <b>fast air from above down</b> to the surface.</p>
<ul><li>The layer gets more energy and <b>separates later</b>: higher critical angle, higher C<sub>Lmax</sub>, lower stall speed.</li><li>The price is a little more drag in the cruise.</li><li>On many aircraft they stand ahead of the ailerons, so these keep working near the stall.</li></ul>`,
    acts: [['vg:1', 'With vortex generators'], ['vg:0', 'Without'], ['view:section', 'See the section'], ['tab:stall', 'Compare the lift curves']],
    x: 'Vortex generators mix high-energy air into the boundary layer and delay separation.',
    q: { q: 'What is the purpose of vortex generators on a wing?', a: ['To add energy to the boundary layer and delay separation', 'To keep the boundary layer laminar', 'To reduce the induced drag', 'To reduce the skin friction'], c: 0, why: 'Their small vortices exchange slow air at the surface for fast air from the outer flow.' } },
  { t: 'Slat and flap', s: 'Two ways to more lift', labels: ['Slat', 'Flap', 'Separation point'],
    set: { mode: 'stall', foil: 'round', aoa: 12, V: 50, slat: true, view: 'section' },
    b: `<p>The <b>slat</b> moves out from the leading edge and leaves a slot. The fresh air through the slot gives the layer on the upper surface new energy.</p>
<ul><li>Slat: the lift curve gets <b>longer</b>. The critical angle rises a lot.</li><li>Flap: more camber moves the curve <b>up</b>. More lift at the same angle, but the critical angle becomes <b>smaller</b>.</li><li>Together they give the most lift for take-off and landing.</li></ul>`,
    acts: [['dev:none', 'Clean'], ['dev:slat', 'Slat'], ['dev:flap', 'Flap'], ['dev:both', 'Slat and flap'], ['aoa:12', '12°'], ['aoa:20', '20°'], ['tab:stall', 'Compare the lift curves']],
    x: 'Slats increase the critical angle of attack. Trailing-edge flaps increase CL at a given angle but decrease the critical angle.',
    q: { q: 'What happens to the critical angle of attack when only the trailing-edge flaps are extended?', a: ['It decreases', 'It increases', 'It stays exactly the same', 'It becomes zero'], c: 0, why: 'The flap increases the camber and the suction at the leading edge. The section reaches its limit at a smaller angle.' } },
  { g: 'Wing shapes and tip stall' },
  { t: 'Rectangular wing: root first', s: 'A friendly stall', labels: ['Stall starts here', 'Ailerons'],
    set: { mode: 'wings', plan: 'rect', wA: 0, run: 'wslow', view: 'above' },
    b: `<p>The angle of attack rises slowly. On the rectangular wing the red area starts at the <b>root</b> and grows outwards.</p><p>The strong tip vortices push the air down at the tips. The <b>effective angle of attack</b> is smaller there than at the root.</p>
<ul><li>The <b>ailerons</b> near the tips keep working for a long time.</li><li>The turbulent air from the root hits the tailplane: a natural <b>buffet warning</b>.</li><li>The nose drops by itself.</li></ul>`,
    acts: [['run:wslow', 'Raise the angle again'], ['wA:19', '19°'], ['view:behind', 'From behind'], ['tab:wings', 'Lift along the span']],
    x: 'Rectangular wing: the root stalls first. Ailerons stay effective, buffet on the tail, nose-down tendency.',
    q: { q: 'Where does an untwisted rectangular wing stall first?', a: ['At the root', 'At the tip', 'Along the whole span at once', 'At the ailerons'], c: 0, why: 'The downwash of the tip vortices reduces the effective angle of attack at the tips, so the root reaches the critical angle first.' } },
  { t: 'Elliptical and tapered', s: 'All at once, or outside first', labels: ['Stall starts here', 'Ailerons'],
    set: { mode: 'wings', plan: 'ell', wA: 21, view: 'above' },
    b: `<p>The <b>elliptical</b> wing has the same downwash everywhere. That gives the least induced drag, but the whole span reaches the critical angle <b>almost at the same time</b>, with little warning.</p>
<ul><li>A <b>strongly tapered</b> wing has small tips that must work hard. The stall starts <b>outboard</b>, in front of the ailerons.</li><li>If one wing drops there, the pilot has little aileron left to stop it.</li><li>A moderate taper comes close to the elliptical wing.</li></ul>`,
    acts: [['plan:ell', 'Elliptical'], ['plan:taper', 'Strongly tapered'], ['plan:rect', 'Rectangular'], ['tab:wings', 'Lift along the span']],
    x: 'Elliptical: uniform spanwise stall. Strong taper: stall starts towards the tip, risk of wing drop and loss of aileron control.',
    q: { q: 'What is the disadvantage of a strongly tapered, untwisted wing at the stall?', a: ['It stalls near the tips first', 'It stalls at the root first', 'It cannot stall', 'It has more induced drag than any other wing'], c: 0, why: 'The short tip chords have a high local lift coefficient and reach their limit first, right where the ailerons are.' } },
  { t: 'Swept wing: tip stall', s: 'The layer drifts outwards', labels: ['Spanwise flow', 'Stall starts here', 'Ailerons'],
    set: { mode: 'wings', plan: 'swept', wA: 13, view: 'above' },
    b: `<p>On a swept wing the slow air of the boundary layer <b>drifts towards the tip</b> (blue lines). It collects there and forms a thick, weak layer.</p><p>The tips also carry more lift for their size. Both together: the <b>tips stall first</b>.</p>
<ul><li>The ailerons lose their effect early.</li><li>Usually one tip stalls before the other and the aircraft <b>rolls</b>.</li></ul>`,
    acts: [['wA:10', '10°'], ['wA:14', '14°'], ['wA:17', '17°'], ['view:behind', 'From behind']],
    x: 'Swept-back wing: spanwise flow of the boundary layer towards the tips, so the tips stall first.',
    q: { q: 'Why does a swept-back wing tend to stall at the tips first?', a: ['The boundary layer drifts outwards and thickens there, and the tips are highly loaded', 'The tip vortices increase the downwash at the root', 'The root chord is too short', 'The tips fly at a lower Mach number'], c: 0, why: 'The spanwise pressure difference moves the slow boundary-layer air to the tips, where it separates early.' } },
  { t: 'Pitch-up', s: 'The nose rises by itself', labels: ['Lift', 'Centre of gravity', 'Stall starts here'],
    set: { mode: 'wings', plan: 'swept', wA: 11, view: 'side' },
    b: `<p>The tips of a swept wing lie <b>behind the centre of gravity</b>. When they stall, the lift at the back is lost.</p><p>The remaining lift (green arrow) moves <b>forward</b>. It pulls the nose <b>up</b>, deeper into the stall. This is <b>pitch-up</b>.</p>
<ul><li>Compare the arrow at 11° and at 17°.</li><li>The rectangular wing stalls later and does the opposite. Look at it at 20°: the arrow moves back and the nose drops.</li></ul>`,
    acts: [['wA:11', '11°'], ['wA:17', '17°'], ['wA:20', '20°'], ['plan:rect', 'Rectangular wing'], ['plan:swept', 'Swept wing']],
    x: 'Tip stall on a swept wing: the centre of pressure moves forward (and inboard), causing a nose-up moment.',
    q: { q: 'The tips of a swept-back wing stall. Which way does the centre of pressure move?', a: ['Forward and inboard', 'Aft and outboard', 'Aft and inboard', 'Forward and outboard'], c: 0, why: 'The lost lift was behind and outside. What remains acts further forward and closer to the fuselage.' } },
  { t: 'Washout and stall strips', s: 'Make the root stall first', labels: ['Stall strip', 'Stall starts here', 'Ailerons'],
    set: { mode: 'wings', plan: 'taper', wA: 18.5, view: 'above' },
    b: `<p>Designers want the root to stall first. The most common way is <b>washout</b>: the wing is twisted so that the tip has a smaller angle than the root.</p>
<ul><li><b>Stall strips</b> are small wedges on the leading edge near the root. They trip the root into an early stall.</li><li>Their price: a little less maximum lift.</li><li>The strongly tapered wing needs both to keep its ailerons working.</li></ul>`,
    acts: [['prot:none', 'Plain wing'], ['prot:wash', 'Washout 4°'], ['prot:strip', 'Stall strips'], ['prot:both', 'Both']],
    x: 'Washout: the angle of incidence decreases from root to tip. Stall strips are fitted at the root.',
    q: { q: 'What is washout?', a: ['The angle of incidence decreases from root to tip', 'The angle of incidence increases from root to tip', 'The chord decreases from root to tip', 'The thickness increases from root to tip'], c: 0, why: 'The tip then flies at a smaller angle of attack and stalls after the root.' } },
  { t: 'Fences and slats on the swept wing', s: 'Protect the tips', labels: ['Wing fence', 'Outboard slat', 'Spanwise flow'],
    set: { mode: 'wings', plan: 'swept', wA: 15, fence: true, view: 'above' },
    b: `<p>A <b>wing fence</b> is a thin plate on the upper surface. It stops the layer from drifting all the way to the tip.</p>
<ul><li><b>Slats on the outer wing</b> raise the critical angle there. The stall then starts further inboard.</li><li>Other means: vortex generators, a sawtooth or notch in the leading edge, washout.</li><li>Airliners combine several of them.</li></ul>`,
    acts: [['prot:none', 'Plain wing'], ['prot:fence', 'Fences'], ['prot:slat', 'Outboard slats'], ['prot:fs', 'Both']],
    x: 'Against tip stall: washout, fences, vortex generators, sawtooth or notched leading edge, outboard slats.',
    q: { q: 'What does a wing fence do?', a: ['It reduces the spanwise flow of the boundary layer', 'It makes the tip stall first', 'It increases the sweep angle', 'It works as a speed brake'], c: 0, why: 'Less slow air reaches the tip, so the layer there stays thinner and separates later.' } },
  { g: 'The tail and the deep stall' },
  { t: 'Low tail: the nose drops', s: 'The tailplane stays in good air', labels: ['Wake of the wing', 'Tailplane'],
    set: { mode: 'tail', run: 'low', t: 0, view: 'side' },
    b: `<p>An <b>A321neo</b> turns freely in the wind tunnel, and the pilot pulls slowly into the stall. The red smoke is the <b>wake</b> of the stalled wing.</p><p>As the nose rises, the low tailplane swings <b>below</b> the wake. The air there is clean and the elevator works.</p>
<ul><li>Lower the nose, and the wing flies again.</li><li>The recovery always starts with <b>less angle of attack</b>. Power and level wings come after that.</li></ul>`,
    acts: [['t:0', 'Start'], ['t:9', 'Stall'], ['t:10', 'Push'], ['t:13', 'Recovered'], ['tab:tail', 'See the pitching moment']],
    x: 'Stall recovery: first reduce the angle of attack (nose down), then roll wings level, add thrust as needed, retract speed brakes, return to the flight path.',
    q: { q: 'What is the first and most important action in a stall recovery?', a: ['Reduce the angle of attack', 'Apply full power', 'Level the wings with the ailerons', 'Extend the flaps'], c: 0, why: 'Only a smaller angle of attack lets the flow attach again. Everything else comes afterwards.' } },
  { t: 'T-tail: the deep stall', s: 'Trapped in the wake', labels: ['Wake of the wing', 'Tailplane', 'Pitching moment'],
    set: { mode: 'tail', run: 'deep', t: 0, view: 'side' },
    b: `<p>The same pull with a <b>CRJ900</b>, which has a <b>T-tail</b>. High up, the tailplane is in clean air before the stall. But as the nose rises, it sinks <b>into the wake</b> of the wing.</p><p>In the slow, turbulent air the elevator has hardly any effect. The nose goes on rising until the aircraft is stable at a very large angle of attack: the <b>deep stall</b> or super stall.</p>
<ul><li>The pilot pushes fully, but nothing happens.</li><li>In flight the aircraft sinks steeply with a nearly level nose.</li><li>In 1980 a test aircraft of the Challenger, the forerunner of the CRJ, was lost after a deep stall test.</li><li>Swept wings with pitch-up and engines at the rear make it more likely.</li></ul>`,
    acts: [['t:0', 'Start'], ['t:9', 'Stall'], ['t:11', 'Full push'], ['t:18', 'Locked'], ['view:tail', 'At the tailplane'], ['tab:tail', 'See the pitching moment']],
    x: 'Deep stall: typical of T-tail aircraft with swept wings. The tailplane is in the wing wake and the elevator is ineffective. Recovery may be impossible.',
    q: { q: 'Which aircraft is most prone to a deep stall?', a: ['A swept wing with a T-tail', 'A straight wing with a low tail', 'A canard aircraft', 'A straight wing with a V-tail'], c: 0, why: 'The swept wing pitches up at the stall, and the T-tail then lies in the wake of the wing.' } },
  { t: 'Stick shaker and stick pusher', s: 'Never let it get that far', labels: ['Angle-of-attack vane', 'Tailplane'],
    set: { mode: 'tail', run: 'pusher', t: 0, view: 'side' },
    b: `<p>The small <b>vane</b> on the nose (drawn larger here) turns into the airflow and measures the angle of attack. When it comes close to the critical angle, the <b>stick shaker</b> shakes the control column.</p><p>If the pilot keeps pulling, the <b>stick pusher</b> moves the column forward before the stall. The nose goes down, and the tailplane never gets into the wake.</p>
<ul><li>Shaker: a <b>warning</b>. The pilot has to act.</li><li>Pusher: <b>acts by itself</b>. It is fitted where the stall itself would be dangerous, as on the CRJ900.</li></ul>`,
    acts: [['t:0', 'Start'], ['t:6.3', 'Shaker'], ['t:7.6', 'Pusher'], ['t:15', 'Recovered'], ['run:deep', 'Without the pusher']],
    x: 'Stick shaker = stall warning. Stick pusher = pushes the nose down automatically, used on aircraft with bad stall behaviour such as a deep stall.',
    q: { q: 'What does a stick pusher do?', a: ['It lowers the nose automatically before the stall', 'It shakes the control column as a warning', 'It adds thrust automatically', 'It trims the aircraft nose-up'], c: 0, why: 'It keeps aircraft with dangerous stall behaviour from reaching the critical angle of attack.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
const BASE = { obj: 'wing', rough: false, vg: false, slat: false, flap: false, press: false, wash: 0, strip: false, fence: false, slatO: false, run: 'free', tufts: true, flow: true };
const DEV = { none: {}, slat: { slat: true }, flap: { flap: true }, both: { slat: true, flap: true } }, PROT = { none: {}, wash: { wash: 4 }, strip: { strip: true }, both: { wash: 4, strip: true }, fence: { fence: true }, slat: { slatO: true }, fs: { fence: true, slatO: true } };
const same = (o, base) => Object.keys(base).every(k => (S[k] || 0) === (o[k] || 0) || S[k] === (o[k] === undefined ? base[k] : o[k]));
const DEV0 = { slat: false, flap: false }, PROT0 = { wash: 0, strip: false, fence: false, slatO: false };
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'grenzschicht', open: setupLesson, act, isActive }); }
function setupLesson(k) {
  if (k < 0) return; const s = Object.assign({}, BASE, lessonItems[k].set), m = s.mode, v = s.view; delete s.mode; delete s.view;
  if (s.t === undefined) s.t = 0; Object.assign(S, s); S.play = true; if (m === 'tail' && S.run === 'free') S.de = 0; S.mode = m; lastKey = ''; setMode(m, v); syncUi();
}
const NUMK = ['aoa', 'V', 'probe', 'wA', 'wash', 'tA', 'de'], KEYM = { aoa: null, V: null, probe: 'layer', foil: null, rough: null, obj: 'layer', dimple: 'layer', vg: 'stall', plan: 'wings', wA: 'wings' };
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); syncUi(); return; }
  if (k === 'run') { startRun(v); return; }
  if (k === 't') { lastKey = ''; setTime(+v); S.play = true; syncUi(); return; }
  if (k === 'dev') { setS(Object.assign({}, DEV0, DEV[v]), 'stall'); return; }
  if (k === 'prot') { setS(Object.assign({}, PROT0, PROT[v]), 'wings'); return; }
  if (k === 'aoa' || k === 'wA') S.run = 'free';
  setS({ [k]: NUMK.includes(k) ? +v : v === '1' ? true : v === '0' ? false : v }, KEYM[k] || (S.mode === 'layer' || S.mode === 'stall' ? null : 'stall'));
  if (k === 'probe' && S.view === 'lens') go('lens');
}
function isActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  if (k === 'view') return S.view === v; if (k === 'run') return S.run === v && S.play; if (k === 'dev') return same(DEV[v], DEV0); if (k === 'prot') return same(PROT[v], PROT0);
  if (NUMK.includes(k)) return S.run !== 'slow' && S.run !== 'wslow' && Math.abs(S[k] - v) < 1e-6; return v === '1' ? S[k] === true : v === '0' ? S[k] === false : S[k] === v;
}
