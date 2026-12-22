// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Versuch, Lage und Ansicht ein. Fach 081 (Subsonic aerodynamics: Grundgesetze, Strömung um das
// Profil, Beiwerte, Druckpunkt und Neutralpunkt, Zirkulation).
const LESSONS = [
  { g: 'Air in a tube' },
  { t: 'Continuity', s: 'A narrow place makes the air faster', labels: ['Air parcel', 'Throat', 'Inlet'],
    set: { mode: 'tube', k: 0.5, tv: 30, pitot: false, view: 'side' },
    b: `<p>A fan sucks room air through a glass tube with a narrow <b>throat</b>. Follow an orange air parcel: its volume never changes. In the throat it becomes thinner, so it must become <b>longer</b>, and it moves <b>faster</b>.</p>
<ul><li>The same mass passes every point of the tube each second: here 7.2 kg.</li><li>Half the area means <b>twice the speed</b>.</li><li>Set the tube to constant width: the speed stays the same.</li></ul>`,
    acts: [['k:1', 'Constant width'], ['k:0.75', '75 % of the area'], ['k:0.5', 'Half the area'], ['view:throat', 'Look at the throat']],
    x: 'Equation of continuity: ρ · A · V = constant. At low speed (below about Mach 0.4) the density hardly changes, so A · V = constant.',
    q: { q: 'Air flows slowly through a tube. The area falls to one half. What happens to the speed?', a: ['It doubles', 'It becomes four times higher', 'It falls to one half', 'It stays the same'], c: 0, why: 'A · V stays constant in incompressible flow. Half the area needs twice the speed.' } },
  { t: 'Bernoulli', s: 'Fast air has a low static pressure', labels: ['Throat', 'Inlet', 'Outlet'],
    set: { mode: 'tube', k: 0.5, tv: 30, pitot: false, view: 'side' },
    b: `<p>Each glass column is open to a small hole in the tube wall. Low <b>static pressure</b> in the tube sucks the water up. The column at the throat is the highest: there the air is fastest and the static pressure is <b>lowest</b>.</p>
<ul><li>Static pressure + dynamic pressure = <b>total pressure</b>.</li><li>When the air speeds up, static pressure turns into dynamic pressure.</li><li>Behind the throat the air slows down and the static pressure rises again.</li></ul>`,
    acts: [['k:1', 'Constant width'], ['k:0.5', 'Half the area'], ['k:0.4', '40 % of the area'], ['tab:tube', 'See the pressure curve']],
    x: 'Bernoulli: p + ½ρV² = constant along a streamline (steady flow, no friction, incompressible).',
    q: { q: 'What happens to the static and the total pressure in the throat of a Venturi tube?', a: ['Static pressure falls, total pressure stays the same', 'Static pressure rises, total pressure stays the same', 'Both fall', 'Static pressure falls, total pressure rises'], c: 0, why: 'The dynamic pressure rises by the same amount as the static pressure falls.' } },
  { t: 'Who speeds the air up?', s: 'Pressure difference comes first', labels: ['Higher pressure', 'Lower pressure'],
    set: { mode: 'tube', k: 0.4, tv: 30, pitot: false, push: true, view: 'throat' },
    b: `<p>Does the speed cause the low pressure? It is the other way round. Watch the two arrows on a parcel on its way into the throat. The pressure <b>behind</b> it is higher than the pressure <b>ahead</b>. The difference is a force, and the force accelerates the parcel.</p>
<ul><li>After the throat it is the other way round: higher pressure ahead <b>slows</b> the parcel down.</li><li>So low pressure and high speed always come together. That is Newton's second law, written for air.</li><li>The same happens over a wing.</li></ul>`,
    acts: [['push:1', 'Show the forces'], ['push:0', 'Hide them'], ['k:1', 'Constant width'], ['k:0.4', '40 % of the area']],
    x: 'Air accelerates from high towards low static pressure and slows down when it flows against rising pressure.',
    q: { q: 'Why does an air parcel accelerate on its way into the throat?', a: ['The static pressure behind it is higher than ahead of it', 'The total pressure rises in the throat', 'Its mass becomes smaller', 'Friction with the wall pulls it along'], c: 0, why: 'The pressure difference between its two ends gives a net force in the direction of flow.' } },
  { t: 'Dynamic pressure', s: 'Twice the speed, four times the pressure', labels: ['Throat', 'Inlet'],
    set: { mode: 'tube', k: 0.5, tv: 15, pitot: false, view: 'side' },
    b: `<p><b>Dynamic pressure</b> is the energy of the moving air: <b>q = ½ρV²</b>. The room air starts at rest, so here every water column shows exactly q at its place.</p>
<ul><li>In the throat the air is twice as fast as at the inlet. Compare the columns: the water there stands <b>four times</b> as high.</li><li>Now go from 15 to 30 m/s: every column becomes four times as high.</li><li>The airspeed indicator uses the same rule. It measures q and shows it as speed.</li></ul>`,
    acts: [['tv:15', '15 m/s'], ['tv:30', '30 m/s'], ['tab:tube', 'See the pressure curve']],
    x: 'q = ½ρV². Double the speed gives four times the dynamic pressure. Half the density gives half of it.',
    q: { q: 'The true airspeed doubles at constant density. What happens to the dynamic pressure?', a: ['It becomes four times as large', 'It doubles', 'It becomes eight times as large', 'It stays the same'], c: 0, why: 'V is squared in q = ½ρV².' } },
  { t: 'Total pressure and the pitot tube', s: 'Stop the air and feel everything', labels: ['Pitot tube', 'Total pressure', 'Throat'],
    set: { mode: 'tube', k: 0.5, tv: 30, pitot: true, parcel: false, view: 'throat' },
    b: `<p>The pink <b>pitot tube</b> points into the flow. The air stops at its opening, and all the dynamic pressure turns back into static pressure. So it feels the <b>total pressure</b>.</p><p>Its water column does not rise at all: the total pressure in the throat is still the pressure of the room.</p>
<ul><li>The hole in the wall beside it feels only the <b>static</b> pressure.</li><li>Total minus static gives the <b>dynamic pressure</b>, and from it the airspeed.</li></ul>`,
    acts: [['tv:10', '10 m/s'], ['tv:20', '20 m/s'], ['tv:30', '30 m/s'], ['view:side', 'Whole tube']],
    x: 'Pitot tube: total pressure. Static port: static pressure. The difference is the dynamic pressure.',
    q: { q: 'Which pressure does the opening of a pitot tube feel?', a: ['Total pressure', 'Static pressure only', 'Dynamic pressure only', 'Total minus static pressure'], c: 0, why: 'The moving air stops there. Static pressure plus the converted dynamic pressure is the total pressure.' } },
  { g: 'Air around a wing' },
  { t: 'Shape and angle', s: 'The words you need', labels: ['Chord line', 'Camber line', 'Angle of attack', 'Relative airflow'],
    set: { mode: 'wing', foil: 'c2', aoa: 6, geo: true, view: 'section' },
    b: `<p>This is the wing section of the <b>Cessna 172</b>, NACA 2412. The yellow <b>chord line</b> joins the leading edge and the trailing edge. The pink <b>camber line</b> runs halfway between the upper and the lower surface.</p>
<ul><li><b>Angle of attack</b>: between the chord line and the relative airflow.</li><li><b>Camber</b>: the distance between chord line and camber line. Here 2 % of the chord.</li><li><b>Relative thickness</b>: largest thickness ÷ chord. Here 12 %.</li><li>On the symmetrical section both lines are the same.</li></ul>`,
    acts: [['foil:c2', 'Cessna 172'], ['foil:s0', 'Symmetrical'], ['foil:c4', 'More camber'], ['aoa:0', '0°'], ['aoa:6', '6°'], ['aoa:12', '12°']],
    x: 'Angle of attack: chord line to relative airflow. Angle of incidence: chord line to the longitudinal axis of the aircraft.',
    q: { q: 'The angle of attack is the angle between…', a: ['the chord line and the relative airflow', 'the chord line and the horizon', 'the chord line and the longitudinal axis', 'the camber line and the horizon'], c: 0, why: 'Only the direction of the air counts, not the horizon. The angle to the longitudinal axis is the angle of incidence.' } },
  { t: 'Upwash and downwash', s: 'The air knows before the wing arrives', labels: ['Stagnation point', 'Upwash', 'Downwash'],
    set: { mode: 'wing', foil: 'c2', aoa: 6, view: 'section' },
    b: `<p>The light in the smoke runs at the real local speed, in slow motion. Look at three places. Ahead of the wing the air already <b>rises</b> (upwash). At the <b>stagnation point</b> it stops and divides. Behind the wing it flows <b>down</b> (downwash).</p>
<ul><li>Above the wing the light moves fastest.</li><li>With more angle of attack the stagnation point moves back along the <b>lower</b> surface.</li></ul>`,
    acts: [['aoa:0', '0°'], ['aoa:6', '6°'], ['aoa:12', '12°'], ['view:nose', 'Look at the nose']],
    x: 'Stagnation point: speed zero, static pressure highest (equal to total pressure). It moves down and aft when the angle of attack increases.',
    q: { q: 'The angle of attack increases. How does the front stagnation point move?', a: ['Down and aft along the lower surface', 'Up and aft along the upper surface', 'It does not move', 'Forward to the leading edge'], c: 0, why: 'More air from below is drawn around the nose to the upper surface, so the dividing point lies further back underneath.' } },
  { t: 'Which air arrives first?', s: 'A famous wrong explanation', labels: [],
    set: { mode: 'wing', foil: 'c2', aoa: 6, look: 'puffs', view: 'section' },
    b: `<p>Often you hear: the upper way is longer, so the air there must hurry to meet the lower air again at the trailing edge. Check it. Each row of smoke puffs starts at the same moment, blue above and orange below.</p><p>Behind the wing the blue half is <b>ahead</b>. The two halves <b>never meet again</b>.</p>
<ul><li>Nothing forces them to arrive together.</li><li>The upper air is even faster than the story says.</li><li>With no lift the rows stay together: try the symmetrical section at 0°.</li></ul>`,
    acts: [['foil:c2', 'Cessna 172'], ['foil:s0', 'Symmetrical'], ['aoa:0', '0°'], ['aoa:6', '6°'], ['aoa:10', '10°']],
    x: 'The «equal transit time» story is wrong. The upper air is faster because of the pressure field and arrives first.',
    q: { q: 'Two neighbouring air particles divide at the nose of a wing that makes lift. Which one reaches the trailing edge first?', a: ['The one over the upper surface', 'The one under the lower surface', 'Both at the same time', 'It depends only on the length of the way'], c: 0, why: 'The air above is so much faster that it arrives first, although its way is slightly longer.' } },
  { t: 'The stream tube over the wing', s: 'The glass tube again, without glass', labels: ['Stream tube'],
    set: { mode: 'wing', foil: 'c2', aoa: 6, stube: true, view: 'section' },
    b: `<p>Air never crosses a <b>streamline</b>. So two streamlines work like the walls of a tube. Follow the blue band: over the front of the wing it becomes <b>narrow</b>, just like the throat of the glass tube.</p>
<ul><li>Narrow: the air is fast and the static pressure is low.</li><li>Towards the trailing edge it becomes wide again: the air slows down and the pressure rises.</li><li>Raise the angle and the narrow place becomes even narrower.</li></ul>`,
    acts: [['aoa:0', '0°'], ['aoa:6', '6°'], ['aoa:12', '12°'], ['press:1', 'Add the pressure colours'], ['press:0', 'Colours off']],
    x: 'Streamlines close together: high speed, low static pressure. Streamlines far apart: low speed, higher static pressure.',
    q: { q: 'What do converging streamlines mean in low-speed flow?', a: ['The speed rises and the static pressure falls', 'The speed falls and the static pressure rises', 'Both rise', 'The total pressure falls'], c: 0, why: 'Continuity gives the higher speed, Bernoulli gives the lower static pressure.' } },
  { t: 'Pressure makes the lift', s: 'Pulled from above, pushed from below', labels: ['Lowest pressure', 'Stagnation point'],
    set: { mode: 'wing', foil: 'c2', aoa: 6, arrows: true, view: 'section' },
    b: `<p>The air touches the wing only through <b>pressure</b> and a little friction. Blue arrows: the pressure is lower than in the free air, it pulls the surface outwards. Orange arrows: it is higher and pushes on the surface.</p>
<ul><li>Most of the lift comes from the low pressure on the <b>upper</b> surface: about three quarters here.</li><li>The strongest suction lies near the <b>front</b>.</li><li>Look at the curve in the Wing tab: the area between the two lines is the lift.</li></ul>`,
    acts: [['press:1', 'Add the pressure colours'], ['press:0', 'Colours off'], ['aoa:2', '2°'], ['aoa:6', '6°'], ['tab:wing', 'See the pressure curve']],
    x: 'Lift is the sum of all pressure differences between the lower and the upper surface, at right angles to the relative airflow.',
    q: { q: 'Which part of the wing gives most of the lift at a normal angle of attack?', a: ['The upper surface, through low pressure', 'The lower surface, through high pressure', 'The leading edge, through the stagnation pressure', 'Both surfaces in equal parts'], c: 0, why: 'The suction above the wing is much stronger than the overpressure below it.' } },
  { t: 'More angle, more suction', s: 'The peak moves to the nose', labels: ['Lowest pressure'],
    set: { mode: 'wing', foil: 'c2', aoa: 2, arrows: true, press: true, view: 'section' },
    b: `<p>Raise the angle of attack step by step. The suction grows and its peak moves <b>towards the leading edge</b>. The air races around the nose.</p>
<ul><li>Lift grows in a straight line with the angle: about 0.1 in C<sub>L</sub> for each degree.</li><li>Behind the peak the pressure rises steeply. That is hard for the slow air near the surface. When it gives up, the wing <b>stalls</b>.</li><li>At a small negative angle the lift is gone: the <b>zero-lift angle</b>.</li></ul>`,
    acts: [['aoa:-2', '−2°'], ['aoa:2', '2°'], ['aoa:6', '6°'], ['aoa:12', '12°'], ['tab:wing', 'See the lift curve']],
    x: 'With increasing angle of attack the point of lowest pressure moves forward and the suction peak becomes higher.',
    q: { q: 'The angle of attack increases below the stall. What happens to the point of lowest static pressure on the upper surface?', a: ['It moves forward', 'It moves aft', 'It stays in place', 'It moves to the lower surface'], c: 0, why: 'The air accelerates more strongly around the nose, so the suction peak moves to the front.' } },
  { t: 'Camber', s: 'Lift at zero angle', labels: ['Camber line', 'Lift'],
    set: { mode: 'wing', foil: 's0', aoa: 0, arrows: true, res: 'cp', view: 'section' },
    b: `<p>At 0° the <b>symmetrical</b> section has the same suction above and below. The arrows cancel: no lift. Now choose a cambered section at the same angle. The upper suction is stronger and lift appears.</p>
<ul><li>Zero-lift angle: 0° for the symmetrical section, about <b>−2°</b> for the Cessna section, about <b>−4°</b> with more camber.</li><li>Camber moves the whole lift curve <b>up and to the left</b>. The slope stays the same.</li><li>Flaps use this: they add camber.</li></ul>`,
    acts: [['foil:s0', 'Symmetrical'], ['foil:c2', 'Cessna 172'], ['foil:c4', 'More camber'], ['aoa:0', '0°'], ['aoa:-4', '−4°'], ['tab:wing', 'Compare the lift curves']],
    x: 'Symmetrical section: CL = 0 at 0°. Positive camber: CL = 0 at a negative angle, positive CL at 0°.',
    q: { q: 'What is true for a positively cambered section at an angle of attack of 0°?', a: ['It has positive lift', 'It has no lift', 'It has negative lift', 'It is at its zero-lift angle'], c: 0, why: 'Its zero-lift angle is negative. At 0° it is already above that angle.' } },
  { t: 'Centre of pressure', s: 'Where the lift acts', labels: ['Lift', 'Lowest pressure'],
    set: { mode: 'wing', foil: 'c2', aoa: 0, arrows: true, res: 'cp', view: 'section' },
    b: `<p>All the small pressure arrows together act like one force. The point on the chord where it acts is the <b>centre of pressure</b> (CP). Raise the angle and watch the green arrow.</p>
<ul><li>Cambered section: the CP moves <b>forward</b> when the angle of attack grows.</li><li>Symmetrical section: the CP stays at about <b>25 %</b> of the chord.</li><li>At small angles the CP of a cambered section lies far back.</li></ul>`,
    acts: [['aoa:0', '0°'], ['aoa:4', '4°'], ['aoa:12', '12°'], ['foil:s0', 'Symmetrical'], ['foil:c2', 'Cessna 172']],
    x: 'Cambered section: CP moves forward with increasing angle of attack until the stall. Symmetrical section: CP nearly fixed at 25 %.',
    q: { q: 'How does the centre of pressure of a positively cambered section move when the angle of attack increases below the stall?', a: ['Forward', 'Aft', 'It does not move', 'First aft, then forward'], c: 0, why: 'The extra lift appears near the front, so the average position moves forward.' } },
  { t: 'Aerodynamic centre', s: 'The point where the moment stays the same', labels: ['Lift', 'Nose-down moment'],
    set: { mode: 'wing', foil: 'c2', aoa: 0, res: 'ac', view: 'section' },
    b: `<p>A moving centre of pressure is awkward. So we draw the lift at a fixed point instead, the <b>aerodynamic centre</b> (AC), at about <b>25 %</b> of the chord. The price is a small moment (purple arrow).</p><p>Change the angle: the lift changes, the purple arrow does <b>not</b>.</p>
<ul><li>Cambered section: a constant <b>nose-down</b> moment.</li><li>More camber: a stronger nose-down moment. The tailplane must balance it.</li><li>Symmetrical section: no moment at all.</li></ul>`,
    acts: [['aoa:0', '0°'], ['aoa:6', '6°'], ['aoa:12', '12°'], ['foil:s0', 'Symmetrical'], ['foil:c2', 'Cessna 172'], ['foil:c4', 'More camber']],
    x: 'AC: the point about which the pitching moment does not change with angle of attack. About 25 % chord in subsonic flow, about 50 % in supersonic flow.',
    q: { q: 'What is the aerodynamic centre of a wing section?', a: ['The point where the pitching moment coefficient does not change with the angle of attack', 'The point where the lift is zero', 'The point where the pitching moment is always zero', 'The thickest point of the section'], c: 0, why: 'For a cambered section the moment there is not zero, but it is constant.' } },
  { t: 'Speed in the lift formula', s: 'L = ½ρV² · S · CL', labels: ['Lift'],
    set: { mode: 'wing', foil: 'c2', aoa: 4, V: 40, arrows: true, res: 'cp', view: 'section' },
    b: `<p>Keep the angle and double the speed from 40 to 80 m/s. The flow has the same <b>shape</b>, only faster. Every pressure arrow becomes <b>four times</b> as long, and so does the lift.</p>
<ul><li>C<sub>L</sub> describes shape and angle of attack. It stays the same here.</li><li>½ρV² describes the air: speed and density.</li><li>S is the wing area. The values card shows the lift for each metre of span.</li></ul>`,
    acts: [['V:40', '40 m/s'], ['V:80', '80 m/s'], ['aoa:2', '2°'], ['aoa:4', '4°']],
    x: 'L = ½ρV² · S · CL. Lift grows with the square of the speed and in proportion to density, wing area and CL.',
    q: { q: 'Speed rises by 10 % at the same angle of attack and density. By how much does the lift rise?', a: ['About 21 %', 'About 10 %', 'About 20 % less', 'About 40 %'], c: 0, why: '1.1 × 1.1 = 1.21.' } },
  { t: 'Upside down', s: 'Why aerobatic aircraft can do it', labels: ['Angle of attack', 'Lift'],
    set: { mode: 'wing', foil: 'inv', aoa: 0, arrows: true, res: 'cp', view: 'section' },
    b: `<p>Turn the Cessna section upside down. At 0° its lift points <b>down</b>. If the curved upper side were the whole secret, nobody could fly inverted.</p><p>Raise the angle of attack to 8°: the lift points up again.</p>
<ul><li>The <b>angle of attack</b> decides more than the shape.</li><li>The inverted wing needs about 4° more for the same lift.</li><li>That is why aerobatic aircraft often use symmetrical sections.</li></ul>`,
    acts: [['aoa:0', '0°'], ['aoa:4', '4°'], ['aoa:8', '8°'], ['foil:inv', 'Upside down'], ['foil:c2', 'Right side up'], ['foil:s0', 'Symmetrical']],
    x: 'A cambered wing can fly inverted, but it needs a larger angle of attack and reaches a lower maximum lift.',
    q: { q: 'What does an inverted cambered wing need to give the same lift as in normal flight?', a: ['A larger angle of attack', 'A smaller angle of attack', 'The same angle of attack', 'It cannot give upward lift'], c: 0, why: 'Its camber now works against it. A larger angle makes up for that.' } },
  { g: 'Circulation' },
  { t: 'A turning cylinder', s: 'The Magnus effect', labels: ['Lift', 'Circulation', 'Stagnation point'],
    set: { mode: 'vortex', obj: 'cyl', spin: 0, view: 'section' },
    b: `<p>A round cylinder has no angle of attack and no camber. Without rotation the flow is the same above and below: <b>no lift</b>. Now let it turn. Its surface drags the air along: faster above, slower below. The pressure is lower above and lift appears.</p>
<ul><li>Both stagnation points move <b>down</b>.</li><li>This is the <b>Magnus effect</b>. It also bends the path of a spinning ball.</li><li>The air that turns around the body is called <b>circulation</b>.</li></ul>`,
    acts: [['spin:0', 'No rotation'], ['spin:1', 'Surface at 1 × V'], ['spin:2', 'Surface at 2 × V'], ['arrows:1', 'Pressure arrows'], ['arrows:0', 'Arrows off']],
    x: 'Magnus effect: a rotating cylinder in an airflow makes lift, because circulation is added to the straight flow.',
    q: { q: 'Air flows from left to right past a cylinder that turns clockwise. In which direction does the force act?', a: ['Up', 'Down', 'To the left', 'There is no force'], c: 0, why: 'The top surface moves with the air. The air above is faster, so the pressure there is lower.' } },
  { t: 'A wing without circulation', s: 'It would not fly', labels: ['Rear stagnation point', 'Stagnation point'],
    set: { mode: 'vortex', obj: 'wing', foil: 'c2', aoa: 8, part: 'stream', view: 'tail' },
    b: `<p>This is a flow that air without friction could choose: no circulation, no lift. Look at the trailing edge. The air from below turns sharply <b>around the edge</b> and leaves the wing from the upper surface.</p><p>Real air cannot follow such a sharp corner. It leaves smoothly <b>at</b> the trailing edge. This is the <b>Kutta condition</b>.</p>
<ul><li>Switch to «Both»: the rear stagnation point is now at the edge.</li><li>Exactly one amount of circulation does that. It sets the lift.</li></ul>`,
    acts: [['part:stream', 'No circulation'], ['part:all', 'With circulation'], ['view:tail', 'Trailing edge'], ['view:section', 'Whole section']],
    x: 'Kutta condition: the flow leaves a sharp trailing edge smoothly. This fixes the circulation and so the lift.',
    q: { q: 'What does the Kutta condition say?', a: ['The flow leaves the sharp trailing edge smoothly', 'The upper and the lower air arrive together', 'The stagnation point lies at the leading edge', 'The total pressure is lower above the wing'], c: 0, why: 'With friction the air cannot turn around the sharp edge, so the rear stagnation point lies at the trailing edge.' } },
  { t: 'Straight flow plus circulation', s: 'Two simple flows make a wing', labels: ['Circulation', 'Lift'],
    set: { mode: 'vortex', obj: 'wing', foil: 'c2', aoa: 8, part: 'swirl', view: 'section' },
    b: `<p>Here is the <b>circulation</b> alone. The air turns around the wing: up ahead of it, backwards above it, down behind it, forwards below it. Now add the straight flow.</p>
<ul><li><b>Above</b> both go the same way: faster air, low pressure.</li><li><b>Below</b> they go against each other: slower air, higher pressure.</li><li>Upwash and downwash are simply the front and the back of the circulation.</li><li>No particle really travels around the wing. The circulation is the <b>difference</b> to the straight flow.</li></ul>`,
    acts: [['part:stream', 'Straight flow'], ['part:swirl', 'Circulation'], ['part:all', 'Both']],
    x: 'Flow around a wing = straight flow + circulation. Upwash ahead of the wing and downwash behind it belong to it.',
    q: { q: 'The circulation around a lifting wing adds speed to the free stream…', a: ['above the wing and takes it away below', 'below the wing and takes it away above', 'on both sides', 'only behind the wing'], c: 0, why: 'Above the wing the circulation has the direction of the free stream, below it is opposite.' } },
  { t: 'Lift follows circulation', s: 'Kutta and Joukowski', labels: ['Circulation', 'Lift', 'Rear stagnation point'],
    set: { mode: 'vortex', obj: 'wing', foil: 'c2', aoa: 6, part: 'all', kc: 0.5, view: 'section' },
    b: `<p>Turn the circulation up and down with the buttons. The lift arrow follows exactly: half the circulation, half the lift. For each metre of span <b>L = ρ · V · Γ</b>, where Γ (gamma) is the circulation.</p>
<ul><li>At 50 % and 150 % the air must turn around the trailing edge. Real air only allows <b>100 %</b>.</li><li>A larger angle of attack or more camber needs more circulation to satisfy the trailing edge. So it gives more lift.</li></ul>`,
    acts: [['kc:0', '0 %'], ['kc:0.5', '50 %'], ['kc:1', '100 %'], ['kc:1.5', '150 %'], ['aoa:3', '3°'], ['aoa:10', '10°']],
    x: 'Kutta-Joukowski: lift per metre of span = ρ · V · Γ. In level flight a slow aircraft needs more circulation than a fast one.',
    q: { q: 'An aircraft slows down in level flight at constant altitude. What happens to the circulation around its wing?', a: ['It increases', 'It decreases', 'It stays the same', 'It becomes zero'], c: 0, why: 'L = ρVΓ per metre of span. With the same lift and less speed, Γ must be larger.' } },
  { t: 'The starting vortex', s: 'Where the circulation comes from', labels: ['Starting vortex', 'Bound circulation'],
    set: { mode: 'vortex', obj: 'tank', t: 0, view: 'section' },
    b: `<p>A wing is towed through still water, as Ludwig Prandtl did it a hundred years ago. Bright flakes show the movement. When the wing starts, the water turns around the trailing edge for a moment and rolls up: the <b>starting vortex</b>. It stays behind.</p>
<ul><li>The wing gets a circulation of the <b>same strength</b> in the opposite direction: the <b>bound vortex</b>.</li><li>Together they are zero, as they were before the start.</li><li>The lift does not appear at once. It grows while the wing moves away from the starting vortex.</li></ul>`,
    acts: [['t:0', 'Start'], ['t:0.8', 'The vortex rolls up'], ['t:2.2', 'Full tow'], ['tab:vortex', 'See the circulation']],
    x: 'The starting vortex leaves the trailing edge when lift begins. It turns opposite to the bound vortex around the wing.',
    q: { q: 'How does the starting vortex turn compared with the bound vortex of the wing?', a: ['In the opposite direction', 'In the same direction', 'It does not turn', 'It changes its direction all the time'], c: 0, why: 'The total circulation was zero before the start and must stay zero.' } },
  { t: 'Stop the wing', s: 'The circulation goes into the water', labels: ['Starting vortex', 'Stopping vortex'],
    set: { mode: 'vortex', obj: 'tank', t: 2, view: 'section' },
    b: `<p>Now the wing stops. Its circulation cannot simply vanish. It leaves the trailing edge as the <b>stopping vortex</b>, which turns the other way than the starting vortex.</p><p>Watch the pair for a while: the water between the two flows down, and both vortices sink together.</p>
<ul><li>Every change of lift leaves a vortex behind: a pull-up, a gust, a roll.</li><li>In flight, the starting vortex, the wing and the two wing tip vortices form one closed ring.</li></ul>`,
    acts: [['t:2', 'Just before the stop'], ['t:3.6', 'Stopped'], ['t:8', 'The pair sinks'], ['t:0', 'From the start']],
    x: 'Each change of lift sheds a vortex from the trailing edge. Bound vortex, tip vortices and starting vortex form a closed system.',
    q: { q: 'What happens at the trailing edge when the lift of a wing suddenly falls?', a: ['A vortex with the same sense of rotation as the bound vortex is shed', 'Nothing', 'A new starting vortex appears, opposite to the bound vortex', 'The bound vortex becomes stronger'], c: 0, why: 'The lost part of the circulation goes into the wake. The total stays zero.' } },
  { g: 'In flight' },
  { t: 'The wing pushes air down', s: 'Newton and Bernoulli agree', labels: ['Downwash', 'Air the wing works on', 'Trench in the fog'],
    set: { mode: 'flight', kt: 70, ft: 3000, kg: 1111, rings: true, view: 'rear' },
    b: `<p>A <b>Cessna 172</b> flies close above a layer of fog. The rings mark the air that the wing works on: a tube as wide as the span. Behind the wing it sinks, and the downwash presses a <b>trench</b> into the fog.</p>
<ul><li>At 70 kt the wing takes hold of about <b>four tonnes of air</b> every second and pushes it down at 2.7 m/s.</li><li>Mass flow × downward speed = <b>lift</b>. The air pushes back with the weight of the aircraft.</li><li>Pressure and downwash are not two kinds of lift. They are two ways to measure the <b>same</b> force.</li></ul>`,
    acts: [['view:rear', 'From behind'], ['view:side', 'From the side'], ['kt:70', '70 kt'], ['kt:110', '110 kt']],
    x: 'Lift is the reaction to the change of momentum of the air. Downwash exists behind every wing that makes lift.',
    q: { q: 'What is the link between lift and downwash?', a: ['The wing gives the air a downward momentum, and the reaction is the lift', 'Downwash makes lift only near the ground', 'Downwash gives half of the lift, pressure the other half', 'There is no link'], c: 0, why: 'The pressure on the wing and the momentum of the air describe the same force.' } },
  { t: 'Slower means more angle', s: 'Lift must equal weight', labels: ['Lift', 'Weight'],
    set: { mode: 'flight', kt: 110, ft: 3000, kg: 1111, rings: false, flow: true, view: 'wing' },
    b: `<p>In level flight the lift is always as large as the weight. When V becomes smaller, C<sub>L</sub> must become larger, so the pilot raises the <b>angle of attack</b>.</p>
<ul><li>From 110 kt to 55 kt is half the speed: the wing needs <b>four times</b> the C<sub>L</sub>.</li><li>Look at the smoke: at 55 kt it bends much more strongly around the wing.</li><li>There is a limit. Beyond the maximum C<sub>L</sub> the wing stalls.</li></ul>`,
    acts: [['kt:110', '110 kt'], ['kt:80', '80 kt'], ['kt:55', '55 kt'], ['view:side', 'From the side'], ['tab:flight', 'See the curve']],
    x: 'Level flight: L = W. CL is proportional to 1/V². Half the speed needs four times the CL.',
    q: { q: 'An aircraft in level flight reduces its speed from 120 kt to 60 kt. How does CL change?', a: ['It becomes four times as large', 'It doubles', 'It falls to one half', 'It stays the same'], c: 0, why: 'The dynamic pressure falls to one quarter, so CL must become four times as large.' } },
  { t: 'Higher up', s: 'Thin air, same indicated speed', labels: ['Lift', 'Weight'],
    set: { mode: 'flight', kt: 90, ft: 0, kg: 1111, rings: false, flow: true, view: 'side' },
    b: `<p>Climb to 10,000 ft and keep the <b>indicated</b> airspeed. The density there is about 26 % lower. The aircraft flies faster through the air (higher <b>TAS</b>), and the dynamic pressure stays the same.</p>
<ul><li>Same q, same C<sub>L</sub>, same angle of attack.</li><li>So the wing always stalls at about the same <b>indicated</b> airspeed.</li><li>If you kept the TAS instead, the lift would be too small.</li></ul>`,
    acts: [['ft:0', 'Sea level'], ['ft:5000', '5,000 ft'], ['ft:10000', '10,000 ft'], ['kt:60', '60 kt'], ['kt:90', '90 kt']],
    x: 'At the same IAS (low speed), dynamic pressure and angle of attack are the same at every altitude. TAS increases with altitude.',
    q: { q: 'Same mass, same IAS, level flight at a higher altitude and low Mach number. What about the angle of attack?', a: ['It is the same', 'It is larger', 'It is smaller', 'It doubles every 10,000 ft'], c: 0, why: 'IAS stands for dynamic pressure. The same q and the same weight need the same CL.' } },
  { t: 'Heavier', s: 'More weight, more of everything', labels: ['Lift', 'Weight', 'Downwash'],
    set: { mode: 'flight', kt: 70, ft: 3000, kg: 750, rings: true, view: 'side' },
    b: `<p>Load the Cessna from 750 kg to its maximum of 1,157 kg at the same speed. The wing must now carry about half as much again. It flies at a larger angle of attack and pushes the air down <b>faster</b>.</p>
<ul><li>C<sub>L</sub> grows in proportion to the weight.</li><li>The stalling speed rises with the <b>square root</b> of the weight: from about 43 to 53 kt.</li><li>Watch the trench: it starts closer behind the aircraft.</li></ul>`,
    acts: [['kg:750', '750 kg'], ['kg:1157', '1,157 kg'], ['view:rear', 'From behind'], ['tab:flight', 'See the curve']],
    x: 'At a constant speed CL is proportional to weight. VS changes with the square root of the weight.',
    q: { q: 'The mass of an aircraft rises by 21 %. By how much does its stalling speed rise?', a: ['About 10 %', 'About 21 %', 'About 42 %', 'It does not change'], c: 0, why: '√1.21 = 1.1.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
const BASE = { parcel: true, pitot: true, push: false, look: 'smoke', arrows: false, press: false, geo: false, stube: false, res: '', V: 50, kc: 1, part: 'all', rings: true, flow: false, forces: true, t: 0, play: true };
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'auftrieb', open: setupLesson, act, isActive }); }
function setupLesson(k) { if (k < 0) return; const s = Object.assign({}, BASE, lessonItems[k].set), m = s.mode, v = s.view; delete s.mode; delete s.view; Object.assign(S, s); S.mode = m; setMode(m, v); syncUi(); }
const NUMK = ['k', 'tv', 'aoa', 'V', 'spin', 'kc', 'kt', 'ft', 'kg'], KEYM = { k: 'tube', tv: 'tube', push: 'tube', spin: 'vortex', kc: 'vortex', part: 'vortex', obj: 'vortex', kt: 'flight', ft: 'flight', kg: 'flight', rings: 'flight', V: 'wing', geo: 'wing', stube: 'wing', res: 'wing' };
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); syncUi(); return; }
  if (k === 't') { S.obj = 'tank'; if (S.mode !== 'vortex') setMode('vortex'); S.t = +v; S.play = true; refresh(); syncUi(); return; }
  const o = { [k]: NUMK.includes(k) ? +v : v === '1' ? true : v === '0' ? false : v }; if (k === 'kc' && S.part !== 'all') o.part = 'all'; setS(o, KEYM[k] || (isWing() || isCyl() ? null : 'wing'));
}
function isActive(c) { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'view') return S.view === v; if (NUMK.includes(k)) return Math.abs(S[k] - v) < 1e-6; return v === '1' ? S[k] === true : v === '0' ? S[k] === false : S[k] === v; }
