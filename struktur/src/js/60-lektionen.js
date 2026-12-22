// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Ort, Ansicht und Zustand ein. Werte aus dem Bild: <span data-v="…">.
// Inhalt nach EASA-Lernzielen 021 (System design, loads, stresses, maintenance; Airframe). Lehrwerte gerundet.
const LESSONS = [
  { g: 'Loads on the airframe' },
  { t: 'Lift up, weight down', s: 'Why a wing bends', set: { place: 'ac', view: 'all', air: 'fly', n: 1 }, labels: ['Lift', 'Weight'],
    b: `<p>In level flight the <b>lift</b> is spread along the wings, but most of the <b>weight</b> sits in the fuselage. The wings carry the fuselage between them, so they <b>bend upwards</b>.</p><ul><li>The wing tip is now <b><span data-v="tip"></span></b> above its unloaded position.</li><li>The bending is largest at the <b>wing root</b>, where all the loads further out add up.</li><li>On the ground there is no lift. The wings hang down under their own weight and their fuel.</li></ul>`,
    acts: [['n:1', 'Level flight, 1 g'], ['n:2', 'Turn, 2 g'], ['n:0', 'Zero g'], ['air:ground', 'On the ground']],
    x: 'In flight the wing bends up and the largest bending moment is at the wing root. On the ground the bending reverses. This change on every flight is one reason for fatigue.',
    q: { q: 'Where is the wing bending moment largest in level flight?', a: ['At the wing root', 'At the wing tip', 'At the engine pylon', 'It is the same along the wing'], c: 0, why: 'Every load further outboard acts with its own lever arm about the root, so the bending moment grows from tip to root.' } },
  { t: 'Top squeezed, bottom stretched', s: 'Compression and tension in the skins', set: { place: 'ac', view: 'top', air: 'fly', n: 2, arrows: false }, labels: ['Upper skin', 'Lower skin'],
    b: `<p>The colours show the stress in the skin: <b>blue is compression</b>, <b>red is tension</b>. When the wing bends up, its <b>upper skin</b> is squeezed and its <b>lower skin</b> is stretched.</p><ul><li>Look from below: the lower skin is red. Tension opens cracks, so fatigue mainly attacks the <b>lower</b> skin.</li><li>The upper skin must not buckle under compression.</li><li>The fuselage hangs on the wing at both ends: its <b>top is stretched</b>, its belly squeezed.</li></ul>`,
    acts: [['view:top', 'From above'], ['view:below', 'From below'], ['n:2.5', '2.5 g'], ['n:-1', '−1 g']],
    x: 'Positive load factor: upper wing skin in compression, lower wing skin in tension. Upper fuselage skin in tension, lower in compression. Negative g reverses all of them.',
    q: { q: 'In normal flight, the lower wing skin is mainly in…', a: ['tension', 'compression', 'torsion', 'shear'], c: 0, why: 'The wing bends upwards, so the lower skin is stretched (tension) and the upper skin squeezed (compression).' } },
  { t: 'Bending relief', s: 'Fuel and engines help the wing', set: { place: 'ac', view: 'front', air: 'fly', n: 1, heat: true, zfm: 75.6, fuel: 21.4 }, labels: ['Fuel', 'Engine', 'Lift'],
    b: `<p><b>Fuel in the wings</b> and the <b>engines</b> pull down exactly where the lift pushes up. This <b>bending relief</b> makes the root bending moment smaller.</p><ul><li>Root bending now: <b><span data-v="root"></span></b> of the limit value.</li><li>Press «Same mass, no wing fuel»: the aircraft is as heavy as before, but all of it is in the fuselage. The bending goes up.</li><li>That is why centre-tank fuel is used <b>first</b> and wing fuel <b>last</b>.</li></ul>`,
    acts: [['ld:std', 'Wing tanks full'], ['ld:dry', 'Same mass, no wing fuel'], ['n:1', '1 g'], ['n:2.5', '2.5 g']],
    x: 'Wing fuel and wing-mounted engines reduce the wing root bending moment (bending relief). Use centre-tank fuel first and keep fuel in the outer tanks as long as possible.',
    q: { q: 'Why is fuel in the wing tanks normally used last?', a: ['It relieves the bending at the wing root', 'It is warmer there', 'It improves the glide', 'It moves the centre of gravity forward'], c: 0, why: 'The weight of the wing fuel acts against the lift and reduces the bending moment at the root.' } },
  { t: 'Maximum zero fuel mass', s: 'A limit made by bending', set: { place: 'ac', view: 'front', air: 'fly', n: 2.5, zfm: 75.6, fuel: 0 }, labels: ['Weight', 'Lift'],
    b: `<p>Every kilogram in the fuselage bends the wings. Fuel in the wings does so much less. So there is a limit for the aircraft <b>without usable fuel</b>: the <b>maximum zero fuel mass</b> (MZFM).</p><ul><li>At 2.5 g and MZFM the root bending is <b><span data-v="root"></span></b> of the limit.</li><li>Load about 20 tonnes more payload and no fuel: <b>too much bending</b>, although the aircraft is no heavier than at a normal maximum-mass take-off.</li></ul>`,
    acts: [['zf:75.6', 'At MZFM 75.6 t'], ['zf:97', 'Far above MZFM'], ['n:1', '1 g'], ['n:2.5', '2.5 g']],
    x: 'MZFM is a structural limit set by the wing root bending moment. Any mass above MZFM must be fuel (in the wings).',
    q: { q: 'The maximum zero fuel mass is mainly set by…', a: ['the bending moment at the wing root', 'the strength of the landing gear', 'the tyre speed', 'the engine thrust'], c: 0, why: 'Without wing fuel there is less bending relief, so the mass in the fuselage must be limited.' } },
  { t: 'Limit load and ultimate load', s: 'The factor of 1.5', set: { place: 'ac', view: 'front', air: 'fly', n: 2.5, zfm: 75.6, fuel: 21.4 }, labels: ['Lift'],
    b: `<p>The <b>limit load</b> is the highest load expected in service. For large aeroplanes with flaps up it is at least <b>+2.5 g</b> and <b>−1 g</b>. The structure must take it <b>without harmful permanent deformation</b>.</p><ul><li><b>Ultimate load</b> = limit load × <b>1.5</b>. It must be carried for at least <b>3 seconds</b> without failure.</li><li>At 3.75 g the wing tip is <b><span data-v="tip"></span></b> up. It may be bent for good, but it must not break.</li><li>Manufacturers prove this by pulling a real airframe in a test rig.</li></ul>`,
    acts: [['n:1', '1 g'], ['n:2.5', 'Limit 2.5 g'], ['n:3.75', 'Ultimate 3.75 g'], ['n:-1', 'Negative limit −1 g']],
    x: 'Factor of safety 1.5 (CS 25.303). Limit load: no detrimental permanent deformation. Ultimate load: no failure for at least 3 seconds (CS 25.305). Limit load factor +2.5 / −1.0 clean, +2.0 with flaps.',
    q: { q: 'The ultimate load is…', a: ['1.5 × the limit load', 'equal to the limit load', '2.5 × the limit load', '1.1 × the limit load'], c: 0, why: 'The factor of safety for aircraft structures is 1.5.' } },
  { t: 'Gusts: loads that come and go', s: 'Static, dynamic and cyclic loads', set: { place: 'ac', view: 'gust', air: 'gust' }, labels: ['Lift'],
    b: `<p>A <b>static</b> load is steady. A <b>dynamic</b> load changes quickly, like a gust or a hard landing. A load that comes back again and again is <b>cyclic</b>.</p><ul><li>Watch the load factor: <b><span data-v="n"></span></b>. The trace at the top right shows the stress at the wing root.</li><li>None of these gusts comes near the limit load. Still, each one uses up a little of the structure's life.</li><li>The largest cycle is the flight itself: wings down on the ground, up in the air.</li></ul>`,
    acts: [['air:gust', 'Turbulence'], ['air:fly', 'Smooth air'], ['air:ground', 'On the ground']],
    x: 'Fatigue comes from repeated (cyclic) loads far below the limit load. Ground-air-ground cycle, gusts, manoeuvres, landings and pressurisation all count.',
    q: { q: 'Fatigue damage is caused by…', a: ['repeated loads, even well below the limit load', 'only loads above the limit load', 'steady loads only', 'low temperature'], c: 0, why: 'Cyclic stresses start and grow cracks although each single load is harmless.' } },
  { g: 'Stress and structure' },
  { t: 'Five kinds of stress', s: 'Tension, compression, shear, bending, torsion', set: { place: 'bench', view: 'all', bench: 'all' }, labels: ['Tension', 'Compression', 'Shear', 'Bending', 'Torsion'],
    b: `<p><b>Stress</b> is force divided by area. Five rubber-like bars show what loads do to a part:</p><ul><li><b>Tension</b> stretches, <b>compression</b> squeezes.</li><li><b>Shear</b> slides one layer over the next, like the load on a rivet.</li><li><b>Bending</b> is tension on one side and compression on the other.</li><li><b>Torsion</b> (twisting) is shear all around the part.</li></ul>`,
    acts: [['view:left', 'Tension and compression'], ['view:mid', 'Shear and bending'], ['view:right', 'Torsion'], ['view:all', 'All five']],
    x: 'Stress = force / area (N/m²). Strain = change of length / original length (no unit). Bending = tension + compression (+ shear). Torsion produces shear.',
    q: { q: 'A bent beam has…', a: ['tension on one side and compression on the other', 'tension everywhere', 'compression everywhere', 'only torsion'], c: 0, why: 'The outer side of the bend is stretched, the inner side squeezed. In between is a neutral line without stress.' } },
  { t: 'Stress and strain', s: 'Elastic, plastic, broken', set: { place: 'bench', view: 'one', bench: 'pull', eps: 0.3 }, labels: ['Test piece'],
    b: `<p>An aluminium bar is pulled until it breaks. <b>Strain</b> is how much longer it gets: now <b><span data-v="eps"></span></b> at <b><span data-v="sig"></span></b>.</p><ul><li><b>Elastic</b>: let go and it springs back. Stress and strain rise together (Hooke's law).</li><li>Above the <b>yield point</b> it is <b>plastic</b>: it stays longer for good.</li><li>At the <b>ultimate strength</b> it starts to neck, then it breaks.</li></ul>`,
    acts: [['eps:0.3', 'Elastic'], ['eps:5', 'Plastic'], ['eps:13', 'Ultimate strength'], ['eps:18', 'Fracture']],
    x: 'Elastic deformation disappears when the load is removed; plastic deformation remains. Limit load must stay without harmful permanent deformation.',
    q: { q: 'A part is loaded beyond its yield point and unloaded. It…', a: ['stays permanently deformed', 'returns exactly to its shape', 'breaks at once', 'becomes shorter'], c: 0, why: 'Beyond the yield point the deformation is plastic. Only the elastic part springs back.' } },
  { t: 'Inside the wing', s: 'Spars, ribs, stringers and skin', set: { place: 'box', view: 'all', box: 'bend', load: 40, cover: false, heat: false }, labels: ['Spar', 'Rib', 'Stringer', 'Skin'],
    b: `<p>The upper skin is partly removed. This is a <b>torsion box</b>, the main structure of the wing:</p><ul><li><b>Spars</b> at the front and rear carry the shear and, with their caps, bending.</li><li><b>Ribs</b> (orange) hold the aerofoil shape and pass loads from the skin to the spars.</li><li><b>Stringers</b> (green) run along the span and keep the thin skin from buckling.</li><li>The <b>skin</b> carries bending and torsion as well: a <b>stressed skin</b>.</li></ul>`,
    acts: [['cover:0', 'Open the box'], ['cover:1', 'Close the box'], ['heat:1', 'Show stress'], ['heat:0', 'Show parts']],
    x: 'Spars: main load carriers, shear and bending. Ribs: aerofoil shape, transfer of loads to the spars. Stringers: stiffen the skin, take axial load. Stressed skin: carries part of the loads.',
    q: { q: 'What is the main task of the wing ribs?', a: ['They keep the aerofoil shape and pass loads to the spars', 'They carry most of the bending', 'They seal the cabin', 'They hold the engine cowlings'], c: 0, why: 'Ribs give the wing its section and feed the air loads from the skin into the spars.' } },
  { t: 'Buckling and twisting', s: 'What stringers and the closed box are for', set: { place: 'box', view: 'top', box: 'bend', load: 100, stri: true, cover: true }, labels: ['Upper skin'],
    b: `<p>A thin sheet carries tension well, but under <b>compression</b> it escapes sideways: it <b>buckles</b>. The upper wing skin is at risk.</p><ul><li>Take the <b>stringers</b> away at the same load: waves appear in the upper skin.</li><li>Now twist the box. The closed box of skins and spars resists <b>torsion</b>, for example when an aileron moves.</li><li>Violet shows shear stress. Every wall of the box takes part.</li></ul>`,
    acts: [['stri:0', 'Without stringers'], ['stri:1', 'With stringers'], ['box:twist', 'Twist the wing'], ['box:bend', 'Bend the wing']],
    x: 'Buckling is a failure in compression, long before the material itself is crushed. Stringers divide the skin into narrow panels. Torsion is carried by the closed box as shear.',
    q: { q: 'Stringers on the upper wing skin mainly prevent…', a: ['buckling under compression', 'corrosion', 'flutter of the ailerons', 'fuel from freezing'], c: 0, why: 'The upper skin is squeezed in flight. Stringers stop the thin sheet from buckling.' } },
  { t: 'Metal, composite, sandwich', s: 'Strong and light in different ways', set: { place: 'mat', view: 'all' }, labels: ['Aluminium alloy', 'Carbon fibre laminate', 'Honeycomb sandwich'],
    b: `<ul><li><b>Aluminium alloy</b>: light, cheap to repair and dents show. But it corrodes and suffers from fatigue.</li><li><b>Carbon fibre laminate</b>: thin layers, each strong along its fibres, so the layers lie in different directions. Very light for its strength, does not corrode and hardly suffers from fatigue. An impact can damage it <b>inside</b> with little to see, and it needs a metal mesh against lightning.</li><li><b>Honeycomb sandwich</b>: two thin skins on a light core. Very stiff in bending, but water must stay out.</li></ul>`,
    acts: [['view:al', 'Aluminium'], ['view:cf', 'Carbon fibre'], ['view:hc', 'Honeycomb'], ['view:all', 'All three']],
    x: 'Composites: high strength-to-weight ratio, no corrosion, strength can be laid in the load direction. Drawbacks: hidden impact damage, lightning protection, costly repair, moisture in sandwich cores.',
    q: { q: 'Which is a drawback of carbon fibre structures?', a: ['Impact damage may be hidden inside', 'They corrode quickly', 'They are heavier than steel', 'They cannot carry tension'], c: 0, why: 'A knock can separate the layers inside (delamination) while the surface shows almost nothing.' } },
  { g: 'The pressurised fuselage' },
  { t: 'Frames, stringers, skin', s: 'A semi-monocoque tube', set: { place: 'fus', view: 'all', fus: 'press', dp: 0, heat: false, arrows: false }, labels: ['Frame', 'Stringer', 'Floor beam', 'Pressure bulkhead'],
    b: `<p>A thin <b>skin</b> on a skeleton: that is a <b>semi-monocoque</b> fuselage. The skin here is only about 1.2 mm thick and carries much of the load.</p><ul><li><b>Frames</b> are the rings. They give the round shape.</li><li><b>Stringers</b> run lengthwise and stiffen the skin. Heavier ones are called <b>longerons</b>.</li><li><b>Floor beams</b> carry cabin loads into the frames.</li><li>The <b>pressure bulkhead</b> closes the pressurised cabin at the rear, shaped like a dome.</li></ul>`,
    acts: [['view:in', 'Look inside'], ['view:bulk', 'Pressure bulkhead'], ['view:all', 'Whole barrel']],
    x: 'Monocoque: the skin carries all loads. Semi-monocoque: skin + frames + stringers (longerons) share them. A dome-shaped bulkhead carries pressure mostly in tension and is lighter than a flat one.',
    q: { q: 'In a semi-monocoque fuselage the loads are carried by…', a: ['skin, frames and stringers together', 'the skin alone', 'the cabin floor', 'a steel tube frame, with fabric on it'], c: 0, why: 'The stressed skin works together with frames and stringers.' } },
  { t: 'Hoop stress', s: 'Twice as large around as along', set: { place: 'fus', view: 'hoop', fus: 'press', dp: 8.1 }, labels: ['Hoop stress', 'Longitudinal stress'],
    b: `<p>The cabin air pushes outwards on every part of the skin. The skin is stretched in two directions:</p><ul><li><b>Around</b> the fuselage: <b>hoop stress</b>, now <b><span data-v="hoop"></span></b>.</li><li><b>Along</b> the fuselage: <b>longitudinal stress</b>, only <b>half</b> of it: <b><span data-v="long"></span></b>.</li><li>So a crack that runs <b>lengthwise</b> is pulled open twice as hard. This is why the lengthwise joints matter so much.</li></ul>`,
    acts: [['dp:0', 'No pressure'], ['dp:4', '4 psi'], ['dp:8.1', '8.1 psi, cruise'], ['view:in', 'Look inside']],
    x: 'Hoop stress = Δp × r / t. Longitudinal stress = Δp × r / 2t. The hoop stress is twice the longitudinal stress. Tension everywhere in the skin.',
    q: { q: 'In a pressurised cylinder the hoop stress is…', a: ['twice the longitudinal stress', 'half the longitudinal stress', 'equal to the longitudinal stress', 'zero'], c: 0, why: 'Δp·r/t around, Δp·r/2t along: a factor of two.' } },
  { t: 'One flight, one cycle', s: 'The fuselage breathes', set: { place: 'fus', view: 'cyc', fus: 'flight', t: 0, arrows: false }, labels: ['Skin'],
    b: `<p>In the climb the pressure difference grows, in the descent it goes back to zero. The fuselage swells and shrinks <b>once per flight</b> (drawn larger than real). Now: <b><span data-v="dp"></span></b>.</p><ul><li>That is <b>one pressure cycle</b>, whether the flight takes 40 minutes or 12 hours.</li><li>For the cabin, <b>flight cycles</b> count more than flight hours.</li><li>Short-haul aircraft collect cycles fast, long-haul aircraft slowly.</li></ul>`,
    acts: [['t:0', 'On the ground'], ['t:20', 'Climb'], ['t:60', 'Cruise'], ['t:115', 'Landed']],
    x: 'Fatigue life of the pressure cabin is counted in flight cycles (pressurisation cycles). Wing fatigue depends on hours, gusts and ground-air-ground cycles.',
    q: { q: 'The fatigue life of a pressurised fuselage mainly depends on…', a: ['the number of flight cycles', 'the number of flight hours', 'the average ground speed', 'the number of passengers'], c: 0, why: 'Each flight pressurises the cabin once. Every pressurisation is one load cycle for the skin.' } },
  { t: 'Why windows are round', s: 'Stress concentration and the Comet', set: { place: 'fus', view: 'win', fus: 'press', dp: 8.1, win: 'square', arrows: false }, labels: ['Window corner'],
    b: `<p>Stress flows around a hole, like water around a stone. At a <b>sharp corner</b> it crowds together: a <b>stress concentration</b>.</p><ul><li>With squarish windows the corners glow red. With round corners the stress spreads out.</li><li>In 1954 two <b>de Havilland Comets</b> broke up in flight. One of them had made only <b>1,290</b> pressurised flights.</li><li>A third Comet was tested in a water tank and failed after about <b>3,060</b> cycles, from the corner of a squarish window.</li></ul>`,
    acts: [['win:square', 'Squarish windows'], ['win:oval', 'Rounded windows'], ['wincrack', 'Run the tank test'], ['fus:press', 'Stop the test']],
    x: 'Holes, notches, sharp corners, scratches and rivet holes raise the local stress. Fatigue cracks begin there. Remedies: large radii, doublers, polished surfaces.',
    q: { q: 'Why do cabin windows have rounded corners?', a: ['To avoid stress concentrations', 'To save weight only', 'To reduce drag', 'To improve the view'], c: 0, why: 'Sharp corners concentrate the stress, and fatigue cracks start there.' } },
  { g: 'Fatigue' },
  { t: 'Birth of a crack', s: 'From a rivet hole', set: { place: 'fus', view: 'crack', fus: 'crack', N: 0 }, labels: ['Rivet hole', 'Crack tip'],
    b: `<p>This is a lengthwise joint, seen from very close. The crack starts at a <b>rivet hole</b>, hidden by the rivet head. With each flight it grows a tiny step.</p><ul><li>Now <b><span data-v="N"></span></b> flights: the crack is <b><span data-v="len"></span></b> long.</li><li>The <b>crack tips</b> are red: there the stress is highest. The longer the crack, the higher it gets.</li><li>So growth is <b>slow for a long time, then faster and faster</b>.</li></ul>`,
    acts: [['cr:0', 'New'], ['cr:0.5', 'Half its life'], ['cr:0.8', '80 %'], ['cr:0.97', 'Shortly before']],
    x: 'Three phases: crack initiation (at a notch, rivet hole, scratch or corrosion pit), slow crack growth, sudden fracture. Growth accelerates because the stress at the tip rises with crack length.',
    q: { q: 'How does a fatigue crack normally grow?', a: ['Slowly at first, then faster and faster', 'At a constant rate', 'Fast at first, then it stops', 'Only during landing'], c: 0, why: 'A longer crack has a higher stress at its tip, so each cycle adds more length.' } },
  { t: 'Critical length', s: 'And what stops the tear', set: { place: 'fus', view: 'burst', fus: 'crack', N: 0, strap: true, crit: 0.985 }, labels: ['Tear strap', 'Frame'],
    b: `<p>At its <b>critical length</b> the crack no longer needs another flight: it runs on by itself, at once. Here that is at about <b><span data-v="crit"></span></b>, almost the distance between two frames.</p><ul><li>With <b>tear straps</b> (magenta, under the skin at each frame) the tear stops and turns. A flap opens and the pressure escapes in a controlled way.</li><li>Without them it runs through several bays.</li><li>A weaker pressure gives a longer critical crack, and a much longer life.</li></ul>`,
    acts: [['burst:1', 'Tear with straps'], ['burst:0', 'Tear without straps'], ['cr:0.985', 'Just before']],
    x: 'Critical crack length: the length at which the remaining (residual) strength no longer carries the load. Crack stoppers, tear straps, frames and several load paths limit the damage.',
    q: { q: 'What happens when a crack reaches its critical length?', a: ['It fails suddenly under the normal load', 'It stops growing', 'It closes again', 'It grows at the same slow rate'], c: 0, why: 'The remaining material cannot carry the load any more: fast fracture.' } },
  { t: 'The S-N curve', s: 'Less stress, many more cycles', set: { place: 'bench', view: 'one', bench: 'fat', mat: 'al', sn: 250, u: 0 }, labels: ['Test piece'],
    b: `<p>The bar is pulled again and again with <b><span data-v="sn"></span></b>, far below its strength. It has done <b><span data-v="cyc"></span></b> cycles and breaks at about <b><span data-v="nf"></span></b>.</p><ul><li>Lower the stress a little and it lasts many times longer.</li><li><b>Steel</b> has a <b>fatigue limit</b>: below it, it practically never breaks.</li><li><b>Aluminium</b> has <b>no</b> such limit. Every cycle counts, so its life is always finite.</li></ul>`,
    acts: [['sn:300', '300 MPa'], ['sn:200', '200 MPa'], ['mat:al', 'Aluminium'], ['mat:st', 'Steel']],
    x: 'S-N (Wöhler) curve: stress amplitude against number of cycles to failure. Steel has a fatigue limit, aluminium alloys do not.',
    q: { q: 'Which statement about aluminium alloys is correct?', a: ['They have no fatigue limit', 'They never fail by fatigue', 'They only fail above the yield stress', 'Their life does not depend on stress'], c: 0, why: 'Even small stresses use up fatigue life in aluminium. Steel has a limit below which it survives almost any number of cycles.' } },
  { t: 'Corrosion', s: 'The partner of fatigue', set: { place: 'fus', view: 'crack', fus: 'press', dp: 8.1, corr: true, arrows: false }, labels: ['Lap joint'],
    b: `<p><b>Corrosion</b> eats the metal away. The skin gets thinner, so its stress rises, and every pit is a small notch where a crack can start.</p><ul><li>It likes hidden wet places: under galleys and toilets, in the bilge, and between the sheets of a <b>lap joint</b>.</li><li><b>Stress corrosion</b> needs both a steady tension and a corrosive environment. Cracks then grow even without load cycles.</li><li><b>Corrosion fatigue</b>: load cycles and corrosion together are worse than each alone.</li></ul>`,
    acts: [['corr:1', 'With corrosion'], ['corr:0', 'Clean'], ['view:crack', 'Lap joint'], ['view:hoop', 'Whole skin']],
    x: 'Stress corrosion = tensile stress + corrosive environment. Corrosion fatigue = cyclic stress + corrosion. Protection: cladding, anodising, primer, sealant, drainage, inspection.',
    q: { q: 'Stress corrosion cracking needs…', a: ['a tensile stress and a corrosive environment', 'compression and heat', 'only a large number of cycles', 'a composite structure'], c: 0, why: 'A steady tensile stress and a corrosive environment together open cracks along the metal grain.' } },
  { t: 'Many small cracks', s: 'Aloha Airlines Flight 243', set: { place: 'fus', view: 'msd', fus: 'msd', N: 0, crit: 0.9, strap: true }, labels: ['Lap joint'],
    b: `<p>In an old aircraft small cracks can start at <b>many rivet holes at the same time</b>: <b>widespread fatigue damage</b>. Each one looks harmless.</p><ul><li>When they meet, they become <b>one long crack</b> in an instant. Tear straps cannot stop that.</li><li>In 1988 a Boeing 737-200 of Aloha Airlines lost <b>5.5 m</b> of its upper fuselage at FL240, after <b>89,680</b> flight cycles in salty air.</li><li>Cracks and a disbonded, corroded lap joint had been missed in inspections.</li></ul>`,
    acts: [['cr:0.6', 'Tiny cracks'], ['cr:0.95', 'Almost touching'], ['burst:msd', 'They join'], ['cr:0', 'New']],
    x: 'Widespread (multiple site) fatigue damage: several small cracks link up. Lesson for ageing aircraft: corrosion control, special inspections and a limit of validity (LOV) for the maintenance programme.',
    q: { q: 'Why are many small cracks in one rivet row so dangerous?', a: ['They can suddenly link up to one long crack', 'They make the aircraft heavier', 'They only appear in new aircraft', 'They reduce the cabin temperature'], c: 0, why: 'Each crack is far below the critical length, but joined together they are far above it.' } },
  { g: 'Design and maintenance' },
  { t: 'Safe-life', s: 'Replace it before it can crack', set: { place: 'con', view: 'sl', cN: 0, con: 'sl' }, labels: [],
    b: `<p>A <b>safe-life</b> part is used for a fixed number of cycles or hours, then it is <b>thrown away</b>, even if it looks perfect. A typical example is the <b>landing gear</b>.</p><ul><li>Test pieces are loaded until they break. The allowed life is only a <b>fraction</b> of that, here a quarter.</li><li>Here the leg is retired at <b>20,000</b> cycles. Now: <b><span data-v="cn"></span></b>.</li><li>The weak point: damage from corrosion or a tool mark is not covered.</li></ul>`,
    acts: [['cn:0', 'New'], ['cn:19000', 'Near the limit'], ['cn:20500', 'Replaced'], ['cn:41000', 'Third leg']],
    x: 'Safe-life: the part is expected not to crack within its approved life. Retired at a fixed life (hours, cycles or calendar time) regardless of condition. Used where a crack could not be found in time or a second load path is impossible.',
    q: { q: 'A safe-life component is…', a: ['replaced after a fixed life, whatever its condition', 'used until a crack is found', 'never replaced', 'always doubled'], c: 0, why: 'Safe-life parts are retired at a life limit even without any visible damage.' } },
  { t: 'Fail-safe', s: 'Another part takes over', set: { place: 'con', view: 'fs', cN: 18000, con: 'fs' }, labels: ['Front lug', 'Second lug'],
    b: `<p>A <b>fail-safe</b> structure has <b>more than one load path</b>. If one part breaks, the others carry the load until the damage is found.</p><ul><li>Two lugs share the pull. Now: <b><span data-v="fs"></span></b>.</li><li>When the front lug breaks, the second one turns red: it now carries everything.</li><li>The catch: someone must <b>look</b>. In 1977 a Boeing 707 crashed near Lusaka because a cracked tailplane spar was not found and the second path did not hold long enough.</li></ul>`,
    acts: [['cn:18000', 'Both carry'], ['cn:25500', 'A crack grows'], ['cn:29000', 'One is broken'], ['cn:33000', 'Replaced']],
    x: 'Fail-safe: multiple load paths. After the failure of one element, the rest still carries a defined load (residual strength) until the next inspection.',
    q: { q: 'What makes a structure fail-safe?', a: ['Several load paths, so that one can fail', 'A fixed retirement life', 'A thicker coat of paint', 'Use of steel only'], c: 0, why: 'If one element fails, the remaining elements carry the load until the failure is discovered.' } },
  { t: 'Damage tolerance', s: 'Assume the crack is already there', set: { place: 'con', view: 'dt', cN: 14000, con: 'dt' }, labels: [],
    b: `<p>Modern structures are <b>damage tolerant</b>. The designer assumes that a small crack exists <b>from day one</b> and calculates how fast it grows.</p><ul><li>Inspections are set so that the crack is found <b>before</b> it becomes critical, with at least two chances to see it.</li><li>Here: first look at 24,000 cycles, then every 8,000. At the second look the crack is just too small to see, at the third it is found. Now: <b><span data-v="cn"></span></b>, crack <b><span data-v="dt"></span></b>.</li><li>Found means repaired: a patch carries the load around the damage.</li></ul>`,
    acts: [['cn:24000', 'Inspection 1'], ['cn:32000', 'Inspection 2'], ['cn:39600', 'Inspection 3'], ['cn:43000', 'Repaired']],
    x: 'Damage tolerance (CS 25.571): the structure keeps enough strength with a crack, corrosion or accidental damage until it is detected. Based on crack growth analysis, tests and an inspection programme.',
    q: { q: 'The damage-tolerant concept is based on…', a: ['the assumption that cracks exist and will be found by inspection in time', 'the assumption that no crack can ever start', 'replacing parts at a fixed life', 'using only composites'], c: 0, why: 'Cracks are expected. Slow growth, residual strength and planned inspections keep the aircraft safe.' } },
  { t: 'Finding cracks in time', s: 'Inspection intervals and maintenance', set: { place: 'fus', view: 'crack', fus: 'crack', N: 0, crit: 0.8 }, labels: ['Crack tip'], tabHint: 'fatigue',
    b: `<p>Between the moment a crack <b>can be seen</b> and the moment it is <b>critical</b> there is a window. At least two inspections must fit into it.</p><ul><li>By eye this crack can be found from about 25 mm, with <b>eddy current</b> testing from about 5 mm, still under the rivet head.</li><li><b>Hard time</b>: overhaul or replace at a fixed limit. <b>On condition</b>: check regularly, keep it if it is good. <b>Condition monitoring</b>: watch data and act on trends.</li><li>And pilots help: report every hard landing, overspeed, severe turbulence and tail strike.</li></ul>`,
    acts: [['det:eddy', 'Found by eddy current'], ['det:visual', 'Found by eye'], ['cr:0.97', 'Almost critical'], ['tab:fatigue', 'Open the plan']],
    x: 'Hard time (fixed limits), on condition (regular checks against a standard), condition monitoring (analysis of failures and data, no fixed limit). Overloads must be written in the technical log so that an inspection follows.',
    q: { q: 'A component is checked at fixed intervals and stays installed as long as it meets the standard. This is…', a: ['on-condition maintenance', 'hard-time maintenance', 'safe-life design', 'condition monitoring'], c: 0, why: 'On condition: repeated checks decide whether the part may continue in service.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'struktur', open: setupLesson, act, isActive: lesActive, after: lesAfter }); }
const pct = v => (Math.round(v) + ' %').replace('-', '−'), mpa = v => Math.round(v) + ' MPa', cyc = v => v === Infinity ? 'no limit' : v >= 1e6 ? f1(v / 1e6) + ' million' : fmt(v >= 1e4 ? Math.round(v / 1000) * 1000 : Math.round(v / 100) * 100);
const mmL = a => { const v = a * 2000; return v < 10 ? f1(v) + ' mm' : v < 100 ? Math.round(v) + ' mm' : Math.round(v / 10) + ' cm'; };
const crN = () => S.fus === 'win' ? WIN_N : S.fus === 'msd' ? R.nLink(S.dp) : R.nOf(R.aCrit(S.dp), S.dp);
function lesVal(k) {
  switch (k) {
    case 'tip': return (AC.tip < 0 ? '−' : '') + Math.abs(AC.tip).toFixed(1) + ' m';
    case 'root': return pct(AC.rootPct);
    case 'n': return f2(AC.n) + ' g';
    case 'eps': return f1(S.eps) + ' %'; case 'sig': return mpa(R.sigma(S.eps));
    case 'hoop': return mpa(R.hoop(S.dp)); case 'long': return mpa(R.longi(S.dp));
    case 'dp': return f1(FS.dp || 0) + ' psi';
    case 'N': return k100(S.N); case 'len': return FS.burst ? 'torn open' : mmL(FS.a || 0);
    case 'crit': return mmL(R.aCrit(S.dp));
    case 'sn': return S.sn + ' MPa'; case 'cyc': return cyc(Math.min(snNow(), R.snN(S.sn, S.mat))); case 'nf': return cyc(R.snN(S.sn, S.mat));
    case 'cn': return k100(S.cN) + ' cycles';
    case 'fs': { const f = R.concept(S.cN).fs; return f.fixed ? 'found and replaced' : f.broken ? 'one lug is broken' : f.crack > 0 ? 'the front lug cracks' : 'both are sound'; }
    case 'dt': { const d = R.concept(S.cN).dt; return d.fixed ? 'repaired' : Math.round(d.a * 2000) + ' mm'; }
  }
  return '';
}
function lesAfter() { $$('#lessons [data-v]').forEach(e => { const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
function setupLesson(k) {
  if (k < 0) return;
  const s = lessonItems[k].set || {}; Object.assign(S, DEF()); S.instant = false; FS.burst = false;
  for (const n in s) if (n !== 'place' && n !== 'view' && n !== 'crit') S[n] = s[n];
  if (s.crit) { S.N = crN() * s.crit; S.play = false; }
  setPlace(s.place, s.view); syncUi();
}
// Knöpfe der Lektionen und Regler im Menü
function act(c) {
  const i = c.indexOf(':'), k = i < 0 ? c : c.slice(0, i), v = i < 0 ? '' : c.slice(i + 1), n = +v;
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); return; }
  S.instant = false;
  if (k === 'n') { S.n = n; S.air = 'fly'; }
  else if (k === 'air') { S.air = v; if (v !== 'gust') S.n = 1; if (v === 'ground') go('front'); }
  else if (k === 'ld') { if (v === 'std') { S.zfm = 75.6; S.fuel = 21.4; } else { S.zfm = 97; S.fuel = 0; } S.air = 'fly'; }
  else if (k === 'zf') { S.zfm = n; S.fuel = 0; S.air = 'fly'; }
  else if (k === 'eps') { S.eps = n; S.play = false; }
  else if (k === 'bench') { S.bench = v; go(v === 'all' ? 'all' : 'one'); if (v === 'fat') { S.u = 0; S.play = true; } }
  else if (k === 'sn' || k === 'mat') { S[k] = k === 'sn' ? n : v; if (k === 'mat') S.sn = v === 'st' ? 500 : 250; S.u = 0; S.play = true; }
  else if (k === 'box') { S.box = v; if (S.load < 60) S.load = 80; go(v === 'twist' ? 'end' : v === 'down' ? 'below' : 'top'); }
  else if (k === 'load') S.load = n;
  else if (k === 'stri') { S.stri = !!n; S.box = 'bend'; S.cover = true; }
  else if (k === 'cover') S.cover = !!n; else if (k === 'heat') S.heat = !!n; else if (k === 'corr') S.corr = !!n;
  else if (k === 'dp') { S.dp = n; if (S.fus === 'flight') S.fus = 'press'; }
  else if (k === 'fus') { S.fus = v; S.N = 0; S.t = 0; S.play = true; S.corr = false; S.dp = 8.1; }
  else if (k === 't') { S.t = n; S.play = true; }
  else if (k === 'win') { S.win = v; if (S.fus === 'win') S.fus = 'press'; }
  else if (k === 'wincrack') { S.win = 'square'; S.fus = 'win'; S.N = 0; S.play = true; FS.burst = false; go('win'); }
  else if (k === 'cr') { S.N = crN() * n; S.play = n === 0; FS.burst = false; }
  else if (k === 'burst') { S.strap = v !== '0'; S.N = crN() * 0.992; FS.burst = false; S.play = true; }
  else if (k === 'det') { S.insp = v; S.N = R.nOf(R.DET[v], S.dp); S.play = false; }
  else if (k === 'cn') { S.cN = n; S.play = false; }
  changed(); syncUi();
}
function lesActive(c) {
  const i = c.indexOf(':'), k = i < 0 ? c : c.slice(0, i), v = c.slice(i + 1), n = +v, nr = (a, b, e) => Math.abs(a - b) < e;
  switch (k) {
    case 'view': return S.view === v; case 'n': return S.air === 'fly' && nr(S.n, n, 0.01); case 'air': return S.air === v;
    case 'ld': return v === 'std' ? S.fuel > 20 : S.fuel < 1; case 'zf': return nr(S.zfm, n, 0.1); case 'eps': return nr(S.eps, n, 0.01);
    case 'bench': return S.bench === v; case 'sn': return S.sn === n; case 'mat': return S.mat === v; case 'box': return S.box === v;
    case 'stri': return S.stri === !!n; case 'cover': return S.cover === !!n; case 'heat': return S.heat === !!n; case 'corr': return S.corr === !!n;
    case 'dp': return nr(S.dp, n, 0.05); case 'fus': return S.fus === v; case 'win': return S.win === v; case 'wincrack': return S.fus === 'win';
    case 'cr': return !S.play && nr(S.N, crN() * n, 5); case 'burst': return FS.burst && (v === 'msd' || S.strap === (v === '1')); case 'det': return nr(S.N, R.nOf(R.DET[v], S.dp), 5); case 'cn': return nr(S.cN, n, 1);
  }
  return false;
}
