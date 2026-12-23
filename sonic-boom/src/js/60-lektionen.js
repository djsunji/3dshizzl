// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Ort, Ansicht und Zustand ein. Werte aus dem Bild: <span data-v="…">.
// Inhalt nach EASA-Lernzielen 081 (transonic and supersonic aerodynamics: Mach cone, sonic boom, area rule). Lehrwerte gerundet.
const LESSONS = [
  { g: 'Where the boom comes from' },
  { t: 'The cone follows the aircraft', s: 'Concorde at Mach 2', set: { place: 'gnd', view: 'all', ac: 'conc', M: 2, ft: 52, t: 235 }, labels: ['Mach cone', 'Cone meets the ground'],
    b: `<p>Faster than sound, an aircraft outruns its own pressure waves. They pile up into a <b>cone of shock waves</b> that travels with it. Watch where the cone touches the ground.</p><ul><li>The cone is there <b>all the time</b>, not only at the moment of passing Mach 1.</li><li>Its half angle at the aircraft is the <b>Mach angle</b>, now <b><span data-v="mu"></span></b>.</li><li>Faster flight makes the cone narrower.</li></ul>`,
    acts: [['set:M=1.3', 'Mach 1.3'], ['set:M=2', 'Mach 2'], ['view:side', 'From the side'], ['view:all', 'Whole picture']],
    x: 'sin μ = 1 / M. The boom is produced continuously during supersonic flight, not once when the aircraft "breaks the sound barrier".',
    q: { q: 'When does an aircraft in supersonic cruise produce its sonic boom?', a: ['All the time', 'Only when it passes Mach 1', 'Only when it slows down', 'Only in a climb'], c: 0, why: 'The shock waves travel with the aircraft as long as it flies faster than sound.' } },
  { t: 'The boom moves along the ground', s: 'The boom carpet', set: { place: 'gnd', view: 'top', ac: 'conc', M: 2, ft: 52, t: 150 }, labels: ['Boom carpet', 'Cone meets the ground'],
    b: `<p>Where the cone meets the ground, people hear the boom. This line moves with the speed of the aircraft and paints a long strip, the <b>boom carpet</b>.</p><ul><li>Everybody inside the strip hears the boom <b>once</b>, one after the other.</li><li>The strip is about <b><span data-v="wid"></span></b> wide here.</li><li>Its length is the whole supersonic part of the flight.</li></ul>`,
    acts: [['set:t=90', 'Start again'], ['view:top', 'From above'], ['view:all', 'Whole picture'], ['set:cone=0', 'Hide the cone'], ['set:cone=1', 'Show the cone']],
    x: 'The boom carpet is a strip along the whole supersonic track. Rule of thumb: 1 mile of width for every 1000 ft of altitude.',
    q: { q: 'An aircraft flies 1000 km at Mach 2 in level flight. Where can the boom be heard?', a: ['In a strip along the whole 1000 km', 'Only below the point where it passed Mach 1', 'In a circle around the departure airport', 'Only at the end of the leg'], c: 0, why: 'The cone sweeps over the ground along the whole supersonic track.' } },
  { t: 'First the aircraft, then the bang', s: 'Watch house A', set: { place: 'gnd', view: 'house', ac: 'conc', M: 2, ft: 52, t: 185 }, labels: ['A'],
    b: `<p>Look at house A. The aircraft passes overhead and it is <b>silent</b>. The boom arrives only when the cone reaches the house.</p><ul><li>Delay here: about <b><span data-v="del"></span></b> after the overflight.</li><li>By then the aircraft is <b><span data-v="ahead"></span></b> further on.</li><li>Lower flight gives a shorter delay.</li></ul>`,
    acts: [['set:t=185', 'Overflight again'], ['view:house', 'At the house'], ['view:side', 'From the side']],
    x: 'An observer hears a supersonic aircraft only after it has passed. Ahead of the Mach cone there is no disturbance.',
    q: { q: 'A supersonic aircraft is exactly overhead in level flight. The observer on the ground hears…', a: ['nothing yet', 'the boom at this moment', 'the boom and then the engine from the front', 'the engine only'], c: 0, why: 'The observer is still outside the cone. The boom comes many seconds later.' } },
  { t: 'Two bangs: the N-wave', s: 'Pressure at the ground', set: { place: 'gnd', view: 'house', ac: 'conc', M: 2, ft: 52, t: 215 }, labels: ['A'],
    b: `<p>The air pressure at house A <b>jumps up</b>, falls <b>below normal</b> and <b>jumps back</b>. Drawn over time it looks like the letter <b>N</b>.</p><ul><li>See the small chart in the picture.</li><li>First jump: the <b>bow shock</b>. Second jump: the <b>tail shock</b>.</li><li>The ear hears each jump as a bang. So a big aircraft gives a <b>double boom</b>.</li><li>Time between them now: <b><span data-v="dt"></span></b>.</li></ul>`,
    acts: [['set:ac=conc;M=2;ft=52', 'Concorde'], ['set:ac=fa18;M=1.4;ft=36', 'F/A-18C'], ['listen:1', 'Listen']],
    x: 'Far from the aircraft the pressure pattern is an N-wave: bow shock, expansion, tail shock. Fighter about 0.1 s, large aircraft 0.3 s and more.',
    q: { q: 'Why does a large supersonic aircraft often cause two bangs?', a: ['The bow shock and the tail shock arrive one after the other', 'It has two engines on each side', 'The boom is reflected by the clouds', 'It passes Mach 1 twice'], c: 0, why: 'Two pressure jumps, one at each end of the N-wave.' } },
  { t: 'How strong is a boom?', s: 'Overpressure in psf', set: { place: 'gnd', view: 'all', ac: 'conc', M: 2, ft: 52, t: 215 }, labels: ['A', 'Boom carpet'],
    b: `<p>The strength is the first pressure jump, the <b>overpressure</b>. It is given in pounds per square foot (psf). 1 psf is about 48 Pa.</p><ul><li>Now: <b><span data-v="psf"></span></b>. That is less than 0.1 % of the normal air pressure.</li><li>The <b>speed</b> of the jump makes it loud, not the size.</li><li>At 1 psf no damage is expected. From 1.5 psf people complain. From 2 to 5 psf minor damage is possible but rare.</li></ul>`,
    acts: [['set:ac=conc;M=2;ft=52', 'Concorde'], ['set:ac=fa18;M=1.4;ft=36', 'F/A-18C'], ['listen:1', 'Listen'], ['tab:boom', 'Try it yourself']],
    x: 'Concorde in cruise: about 1.9 psf (93 Pa) on the ground below the track. The values come from NASA.',
    q: { q: 'What is the usual order of size of the overpressure of a Concorde boom on the ground?', a: ['About 100 Pa', 'About 100 hPa', 'About 1000 hPa', 'About 10 hPa'], c: 0, why: 'Close to 2 psf or 93 Pa. This is about 1 hPa.' } },
  { g: 'How far the boom reaches' },
  { t: 'Sound rays bend upwards', s: 'Warm air below', set: { place: 'gnd', view: 'front', ac: 'conc', M: 2, ft: 52, t: 255, rays: true, cone: false }, labels: ['Carpet edge', 'Never reaches the ground'],
    b: `<p>The lines show the path of the sound. It is <b>warmer near the ground</b>, so sound is faster there. This bends the rays <b>upwards</b>.</p><ul><li>Yellow rays reach the ground.</li><li>Blue rays turn round in the air and go up again.</li><li>The last ray just touching the ground marks the <b>edge of the carpet</b>.</li></ul>`,
    acts: [['view:front', 'From the front'], ['view:side', 'From the side'], ['set:t=170', 'Start again']],
    x: 'Refraction in the normal temperature gradient bends the rays away from the warm ground. This limits the width of the carpet.',
    q: { q: 'Why does the boom carpet have a limited width?', a: ['The rays bend upwards in the warmer air below', 'The wings are too short', 'The Coriolis force turns the sound', 'Sound cannot travel sideways'], c: 0, why: 'Further out, the rays turn round before they reach the ground.' } },
  { t: 'The edge of the carpet', s: 'Three houses', set: { place: 'gnd', view: 'rear', ac: 'conc', M: 2, ft: 52, t: 225 }, labels: ['A', 'B', 'C'],
    b: `<p>House A lies below the track, B is 28 km to the side, C is 62 km to the side.</p><ul><li>A hears <b><span data-v="pA"></span></b>, B only <b><span data-v="pB"></span></b> and later.</li><li>C lies outside and hears <b>nothing</b> from this carpet.</li><li>At the edge the boom fades to a rumble.</li></ul>`,
    acts: [['set:M=2;ft=52', 'Mach 2, 52 000 ft'], ['set:M=1.3;ft=36', 'Mach 1.3, 36 000 ft'], ['view:top', 'From above']],
    x: 'The boom is strongest directly under the track and gets weaker to the sides.',
    q: { q: 'Where on the ground is the sonic boom of a level flight the strongest?', a: ['Directly under the flight path', 'At the edge of the carpet', 'Ahead of the aircraft', 'It is equal everywhere in the carpet'], c: 0, why: 'There the path of the sound is the shortest.' } },
  { t: 'Supersonic without a boom', s: 'The cut-off Mach number', set: { place: 'gnd', view: 'side', ac: 'fa18', M: 1.1, ft: 36, t: 400, rays: true }, labels: ['Never reaches the ground'],
    b: `<p>This F/A-18C flies faster than sound, but nobody below hears a boom. <b>All rays turn round</b> above the ground.</p><ul><li>The limit is the <b>cut-off Mach number</b>. Here it is <b><span data-v="mc"></span></b>.</li><li>It is reached when the speed over the ground equals the <b>speed of sound at the ground</b>.</li><li>Speed now: Mach <b><span data-v="M"></span></b>.</li></ul>`,
    acts: [['set:M=1.1', 'Mach 1.10'], ['set:M=1.2', 'Mach 1.20'], ['set:M=1.4', 'Mach 1.40'], ['view:side', 'From the side']],
    x: 'In the standard atmosphere without wind the cut-off Mach number is about 1.15 above the tropopause. Wind and temperature change it.',
    q: { q: 'Level flight at Mach 1.1 at FL360, standard atmosphere, no wind. On the ground…', a: ['no boom is heard', 'the boom is twice as strong', 'the boom arrives before the aircraft', 'windows break'], c: 0, why: 'Mach 1.1 is below the cut-off Mach number of about 1.15.' } },
  { t: 'Fly higher: weaker but wider', s: 'Altitude', set: { place: 'gnd', view: 'rear', ac: 'fa18', M: 1.4, ft: 20, t: 330 }, labels: ['A', 'Boom carpet'],
    b: `<p>Change the altitude and compare the colour and the width of the carpet.</p><ul><li>Overpressure now: <b><span data-v="psf"></span></b>. More distance weakens the shock.</li><li>Width now: <b><span data-v="wid"></span></b>. From higher up the rays reach further.</li><li>Altitude is the best way to protect the people below.</li></ul>`,
    acts: [['set:ft=20', '20 000 ft'], ['set:ft=36', '36 000 ft'], ['set:ft=48', '48 000 ft']],
    x: 'Higher altitude: lower overpressure, wider carpet, longer delay.',
    q: { q: 'A supersonic aircraft climbs at constant Mach number. The boom on the ground becomes…', a: ['weaker and the carpet wider', 'stronger and the carpet wider', 'weaker and the carpet narrower', 'stronger and the carpet narrower'], c: 0, why: 'The sound travels further: it loses strength and spreads over a wider strip.' } },
  { t: 'Size and weight', s: 'Concorde and F/A-18C', set: { place: 'gnd', view: 'rear', ac: 'conc', M: 1.7, ft: 48, t: 280 }, labels: ['A', 'Boom carpet'],
    b: `<p>Same height, same Mach number, two aircraft. The larger and heavier one pushes more air aside.</p><ul><li>Overpressure now: <b><span data-v="psf"></span></b>. Duration: <b><span data-v="dt"></span></b>.</li><li>A <b>long</b> aircraft gives a <b>long</b> N-wave.</li><li>Mach number itself has a small effect above about Mach 1.3.</li></ul>`,
    acts: [['set:ac=conc;M=1.7;ft=48', 'Concorde'], ['set:ac=fa18;M=1.7;ft=48', 'F/A-18C'], ['listen:1', 'Listen']],
    x: 'The boom depends on weight, size and shape of the aircraft, on altitude, attitude, flight path and the atmosphere. Lift also causes shock waves.',
    q: { q: 'Which change makes the sonic boom on the ground weaker?', a: ['Lower aircraft weight', 'Lower altitude', 'A shorter and thicker aircraft', 'A dive towards the observer'], c: 0, why: 'Less weight needs less lift, so the shock waves are weaker.' } },
  { t: 'Focus boom', s: 'Acceleration through Mach 1', set: { place: 'gnd', view: 'side', ac: 'fa18', M: 1.5, ft: 36, kind: 'acc', t: 130, rays: true, cone: false }, labels: ['Focus line', 'A', 'B'],
    b: `<p>The aircraft accelerates. Each later ray leaves at a steeper angle, so rays from different moments <b>meet at the same place</b>.</p><ul><li>At this focus line the boom is <b>2 to 5 times</b> stronger.</li><li>The line is narrow and does <b>not</b> move with the aircraft.</li><li>Turns and dives can focus the boom too.</li></ul>`,
    acts: [['set:t=130', 'Start again'], ['view:side', 'From the side'], ['view:top', 'From above']],
    x: 'Acceleration, turns and pushovers can focus the shock waves (superboom). That is why Concorde accelerated over the sea.',
    q: { q: 'A focus boom, much stronger than the normal one, is typical for…', a: ['acceleration to supersonic speed', 'steady cruise at high altitude', 'steady deceleration', 'flight below Mach 1'], c: 0, why: 'During acceleration the rays of different moments cross at the ground.' } },
  { t: 'Slow down before the coast', s: 'Concorde arriving', set: { place: 'gnd', view: 'coast', ac: 'conc', M: 2, ft: 55, kind: 'dec', t: 100 }, labels: ['Ship', 'Town'],
    b: `<p>Concorde was supersonic only over the sea. It had to slow down early, because the boom runs <b>ahead over the water</b> after the aircraft has slowed down.</p><ul><li>The ship hears the boom, the town does not.</li><li>The last boom hits the sea <b><span data-v="coast"></span></b> before the coast.</li><li>Rays that went <b>up</b> can come back from the warm layer near 50 km height. This faint <b>secondary boom</b> lands more than 100 km away.</li></ul>`,
    acts: [['set:t=100', 'Start again'], ['view:coast', 'The coast'], ['view:side', 'From the side']],
    x: 'The deceleration point is chosen so that the primary boom stays clear of land. Concorde kept about 30 NM from the coast.',
    q: { q: 'Why did Concorde slow down below Mach 1 well before the coast?', a: ['The shock waves travel on ahead of the slowing aircraft', 'The engines need cold sea air', 'The radar does not work at Mach 2', 'To let the fuel warm up'], c: 0, why: 'Waves that left earlier still move forward and down for many kilometres.' } },
  { g: 'The pressure wave and its shape' },
  { t: 'Many shocks at the aircraft', s: 'The pattern close by', set: { place: 'near', view: 'top', nac: 'conc', d: 0.04 }, labels: ['Nose', 'Wing', 'Engine intakes', 'Tail'],
    b: `<p>The sheet shows the pressure below the aircraft. <b>Red</b> is above normal, <b>blue</b> below normal. White lines are shocks.</p><ul><li>Close by, <b>each part</b> makes its own shock: nose, wing, intakes, tail.</li><li>Now you see <b><span data-v="ns"></span></b> shocks at the yellow line.</li><li>Between them the air expands and the pressure falls.</li></ul>`,
    acts: [['set:nac=conc', 'Concorde'], ['set:nac=fa18', 'F/A-18C'], ['view:all', 'Down to the ground'], ['view:top', 'Close to the aircraft']],
    x: 'Wherever the cross-section grows or the flow is turned into itself, a shock wave forms. Where it turns away, an expansion follows.',
    q: { q: 'Close to a supersonic aircraft the pressure pattern shows…', a: ['several shocks from different parts', 'exactly one shock', 'no pressure change', 'only a fall in pressure'], c: 0, why: 'Nose, canopy, wing, intakes and tail all make their own shock.' } },
  { t: 'Shocks merge on the way down', s: 'From many to two', set: { place: 'near', view: 'all', nac: 'conc', d: 0, scan: true }, labels: ['Bow shock', 'Tail shock'],
    b: `<p>Follow the yellow line to the ground. The strong shocks run a little faster and <b>swallow the weak ones</b>.</p><ul><li>High pressure is warmer and moves forward. Low pressure falls behind.</li><li>So the pattern gets <b>longer</b> and at the end only a <b>bow shock</b> and a <b>tail shock</b> remain.</li><li>Shocks at the line now: <b><span data-v="ns"></span></b>, distance <b><span data-v="dist"></span></b>.</li></ul>`,
    acts: [['scan:1', 'Follow it down'], ['set:d=0.1', 'Near the aircraft'], ['set:d=0.5', 'Half way'], ['set:d=1', 'At the ground']],
    x: 'In the far field the many shocks have joined into an N-wave. Its length grows with distance.',
    q: { q: 'What remains of the many shocks of a normal supersonic aircraft at the ground?', a: ['A bow shock and a tail shock', 'All of them, but weaker', 'Only the shock of the wing', 'A steady tone'], c: 0, why: 'The shocks join on the way down and form an N-wave.' } },
  { t: 'X-59: a thump instead of a bang', s: 'Shape against the boom', set: { place: 'near', view: 'all', nac: 'x59', d: 1 }, labels: ['Many weak shocks'],
    b: `<p>The NASA X-59 is built so that its shocks <b>do not merge</b>. It first flew in October 2025 and reached its design speed of Mach 1.4 in June 2026.</p><ul><li>Volume and lift are spread evenly over a very <b>long, slim</b> body.</li><li>The engine sits <b>on top</b>, so its shocks go upwards.</li><li>At the ground many small steps arrive. NASA aims for a quiet <b>thump</b> of 75 PLdB. Concorde had about 105.</li></ul>`,
    acts: [['set:nac=x59', 'X-59'], ['set:nac=conc', 'Concorde'], ['scan:1', 'Follow it down'], ['view:top', 'Close to the aircraft']],
    x: 'A smooth distribution of volume and lift along a long body keeps the shocks apart and weak. The pressure rises slowly instead of in one jump.',
    q: { q: 'What is the main idea of a low-boom aircraft?', a: ['Keep the shocks weak and apart', 'Fly without any shock wave', 'Reflect the boom with the wings', 'Cancel the boom with loudspeakers'], c: 0, why: 'Many weak steps are much quieter than two strong jumps.' } },
  { t: 'X-59 over the houses', s: 'Compare on the ground', set: { place: 'gnd', view: 'house', ac: 'x59', M: 1.4, ft: 55, t: 320 }, labels: ['A'],
    b: `<p>The X-59 also has a cone and a carpet. What changes is the <b>shape of the pressure curve</b> in the chart.</p><ul><li>Many small steps instead of two jumps.</li><li>In the USA, civil supersonic flight over land is <b>banned</b> without a special authorisation. In July 2026 the FAA proposed a <b>noise limit</b> instead.</li><li>NASA will ask people on the ground how they hear the thump.</li></ul>`,
    acts: [['set:ac=x59;M=1.4;ft=55', 'X-59'], ['set:ac=conc;M=2;ft=52', 'Concorde'], ['listen:1', 'Listen'], ['view:all', 'Whole picture']],
    x: 'The limits for supersonic flight over land are national rules. ICAO asks its members to protect the public from unacceptable sonic booms.',
    q: { q: 'A low-boom aircraft in level flight at Mach 1.4…', a: ['still trails shock waves over the ground', 'has no Mach cone', 'flies below its cut-off Mach number', 'can only be heard ahead of it'], c: 0, why: 'The waves are weaker and rise slowly, but they are still there.' } },
  { g: 'The area rule' },
  { t: 'Cross-section', s: 'Cut the aircraft into slices', set: { place: 'area', view: 'all', mode: 'slice', w: 0, x: 0.12, sweep: true }, labels: ['Section'],
    b: `<p>Now to the drag. An imaginary knife cuts the Convair YF-102 across. The <b>orange area</b> is its cross-section: fuselage, wing and fin together.</p><ul><li>Area at this place: <b><span data-v="sa"></span></b>.</li><li>The chart shows the area from nose to tail.</li><li>The body below has the <b>same area at every station</b>.</li></ul>`,
    acts: [['sweep:1', 'Cut through'], ['set:x=0.3', 'Ahead of the wing'], ['set:x=0.75', 'Through the wing'], ['view:front', 'From behind']],
    x: 'The cross-sectional area at a station includes everything: fuselage, wing, tail, nacelles and stores.',
    q: { q: 'For the area rule, the cross-section at a station contains…', a: ['all parts of the aircraft cut there', 'only the fuselage', 'only the wing', 'the wing area seen from above'], c: 0, why: 'The air close to Mach 1 feels the total area, not the single parts.' } },
  { t: 'Whitcomb\'s discovery', s: 'Same area, same drag', set: { place: 'area', view: 'side', mode: 'body', w: 0, x: 0.5 }, labels: ['Same area at every station'],
    b: `<p>In 1952 Richard Whitcomb of NACA found the <b>transonic area rule</b>. Near Mach 1 an aircraft has almost the same <b>drag rise</b> as a simple round body with the <b>same distribution of area</b>.</p><ul><li>What counts is how the area <b>changes along the length</b>.</li><li>Every sudden change makes stronger shock waves.</li><li>The wing of the YF-102 sits as a bump on the fuselage. The round body shows it.</li></ul>`,
    acts: [['view:side', 'From the side'], ['view:all', 'Oblique'], ['set:mode=slice;sweep=1', 'Cut again']],
    x: 'Transonic area rule: the wave drag near Mach 1 depends mainly on the longitudinal distribution of the total cross-sectional area.',
    q: { q: 'The area rule says that near Mach 1 the wave drag depends mainly on…', a: ['how the total cross-section changes along the length', 'the wing area alone', 'the skin friction', 'the wing span alone'], c: 0, why: 'A smooth change of the total area gives weak shocks and low wave drag.' } },
  { t: 'The YF-102 was too slow', s: 'Drag rise near Mach 1', set: { place: 'area', view: 'rear', mode: 'both', am: 0.85 }, labels: ['YF-102', 'F-102A'],
    b: `<p>The YF-102 should have been supersonic in level flight. In the flight tests it got stuck at about <b>Mach 0.98</b>. Raise the Mach number and watch the red drag arrows.</p><ul><li>Up to about Mach 0.9 both aircraft have the same drag.</li><li>Then <b>wave drag</b> comes on top. The drag of the YF-102 almost triples.</li><li>Extra drag now: YF-102 <b><span data-v="cY"></span></b>, F-102A <b><span data-v="cF"></span></b>.</li></ul>`,
    acts: [['set:am=0.85', 'Mach 0.85'], ['set:am=0.96', 'Mach 0.96'], ['set:am=1.05', 'Mach 1.05'], ['set:am=1.2', 'Mach 1.20'], ['tab:area', 'Slider and chart']],
    x: 'The steep rise of the drag coefficient begins at the drag divergence Mach number, a little above the critical Mach number.',
    q: { q: 'The drag that appears because of shock waves near Mach 1 is called…', a: ['wave drag', 'induced drag', 'skin friction', 'trim drag'], c: 0, why: 'Shock waves take energy out of the flow. The aircraft feels this as wave drag.' } },
  { t: 'The wasp waist', s: 'F-102A: take area away', set: { place: 'area', view: 'top', mode: 'body', w: 1, x: 0.72 }, labels: ['Waist', 'Bulge at the tail'],
    b: `<p>Convair made the fuselage <b>narrow where the wing is thick</b>. Seen from above it looks like a wasp or a cola bottle. Move between the two versions.</p><ul><li>Longer nose, thinner middle, bulges at the tail.</li><li>Largest area now: <b><span data-v="am"></span></b>.</li><li>In December 1954 the new shape went through Mach 1 in level flight.</li></ul>`,
    acts: [['set:w=0', 'YF-102'], ['set:w=1', 'F-102A'], ['view:side', 'With the round body'], ['set:mode=slice;x=0.75', 'Cut at the wing'], ['view:top', 'From above']],
    x: 'Waisting: the fuselage is made smaller at the wing so that the total area stays smooth. This lowers the transonic drag peak.',
    q: { q: 'Why does the fuselage of an area-ruled aircraft get narrower at the wing?', a: ['To balance the added area of the wing', 'To save weight only', 'To give the pilot a better view', 'To increase the critical Mach number of the tail'], c: 0, why: 'Fuselage plus wing then give a smooth curve of the total area.' } },
  { t: 'The ideal shape', s: 'Sears and Haack', set: { place: 'area', view: 'side', mode: 'body', w: 1, x: 0.5, ideal: true }, labels: ['Sears-Haack body', 'Same area at every station'],
    b: `<p>For a given length and volume there is a body with the <b>least wave drag</b>: the slim green shape of Sears and Haack. Compare it with the blue body of the aircraft.</p><ul><li>The closer the blue body comes to the green one, the lower the wave drag.</li><li>Volume matters: thinner is better.</li><li>Length matters even more: the <b>longer</b> the same volume, the lower the drag.</li></ul>`,
    acts: [['set:w=0', 'YF-102'], ['set:w=1', 'F-102A'], ['view:side', 'From the side']],
    x: 'Smooth, slender and pointed at both ends: this area distribution gives the lowest wave drag.',
    q: { q: 'Which area distribution gives low wave drag?', a: ['A smooth one, slowly growing and slowly falling', 'One with a sharp peak in the middle', 'A constant one with flat ends', 'One with several steps'], c: 0, why: 'Steps and peaks make strong shocks.' } },
  { t: 'Above Mach 1: tilted cuts', s: 'Supersonic area rule', set: { place: 'area', view: 'all', mode: 'slice', w: 1, x: 0.6, tilt: true, am: 1.2 }, labels: ['Cut along the Mach angle'],
    b: `<p>Faster than sound, disturbances spread along the <b>Mach cone</b>. So the cuts are tilted to the <b>Mach angle</b>, now <b><span data-v="amu"></span></b>, and taken all around the aircraft.</p><ul><li>One waist fits exactly only <b>one Mach number</b>.</li><li>A slanted cut meets left and right wing at different places. The bump of the wing gets longer and lower.</li><li>That is why fast aircraft have a less visible waist.</li></ul>`,
    acts: [['set:am=1.05', 'Mach 1.05'], ['set:am=1.2', 'Mach 1.2'], ['set:am=1.4', 'Mach 1.4'], ['set:tilt=0', 'Straight cut'], ['set:tilt=1', 'Tilted cut']],
    x: 'Transonic area rule: planes at right angles to the airflow. Supersonic area rule: planes at the Mach angle, averaged around the axis.',
    q: { q: 'The supersonic area rule uses cutting planes that are…', a: ['inclined at the Mach angle', 'parallel to the wing', 'horizontal', 'at right angles to the wing leading edge'], c: 0, why: 'Disturbances spread along Mach lines, so the cuts must follow them.' } },
  { t: 'Airliners use it too', s: 'Boeing 747-8', set: { place: 'area', view: 'all', mode: 'real', x: 0.2, hump: true }, labels: ['Upper deck'],
    b: `<p>Airliners fly close to the drag rise, at Mach 0.78 to 0.86. The area rule helps them as well.</p><ul><li>The <b>upper deck</b> of the 747 adds area <b>ahead of the wing</b>. The rise to the wing gets gentler.</li><li>The Convair 990 carried long bodies behind the wing for the same reason.</li><li>Look at the chart with and without the upper deck. The curve is an estimate from this model.</li></ul>`,
    acts: [['sweep:1', 'Cut through'], ['set:hump=1', 'With upper deck'], ['set:hump=0', 'Curve without it'], ['view:side', 'From the side']],
    x: 'Ways to smooth the area: waist, bulges, position of nacelles, upper deck, bodies at the trailing edge.',
    q: { q: 'How can an airliner profit from the area rule?', a: ['A smoother total area delays and weakens the drag rise', 'It can fly without sweepback at Mach 2', 'It needs no wing any more', 'Its induced drag disappears'], c: 0, why: 'It can cruise a little faster or with less drag.' } },
];
for (const l of LESSONS) if (l.q) { const k = (l.t.length * 7 + l.q.q.length) % 4, a = l.q.a; if (k) { const r = a[0]; a[0] = a[k]; a[k] = r; l.q.c = k; } }   // richtige Antwort verteilen
const lessonItems = LESSONS.filter(l => !l.g); let LES = null;
const buildLessons = () => { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'sonicboom', open: setupLesson, act, isActive: lesActive, after: lesAfter }); };
const PCT = ' %', km = m => f0(m / 1000) + ' km', psf = p => f1(p / BM.PSF) + ' psf (' + f0(p) + ' Pa)';
function lesVal(k) {
  const f = FL.f, h = S.ft * 304.8; if (!f) return '';
  switch (k) {
    case 'M': return f2(S.kind === 'steady' ? S.M : f.at(S.t).M); case 'mu': return f0(BM.mu(S.M)) + '°'; case 'mc': return 'Mach ' + f2(BM.cutoff(h)); case 'wid': return f.kind === 'steady' && !f.e ? 'no carpet' : f.e ? km(2 * f.e.y) : ''; case 'psf': return S.ac === 'x59' ? 'a soft thump' : f.b ? psf(f.b.dp) : 'no boom'; case 'dt': return S.ac === 'x59' ? 'no sharp jumps' : f.b ? f2(f.b.dt) + ' s' : 'no boom';
    case 'del': return f.u ? f0(f.u.t - f.u.x / (S.M * BM.a(h))) + ' s' : 'no boom'; case 'ahead': return f.u ? km(f.u.t * S.M * BM.a(h) - f.u.x) : ''; case 'pA': return PIN[0].hit ? f1(PIN[0].hit.dp) + ' psf' : 'nothing'; case 'pB': return PIN[1].on && PIN[1].hit ? f1(PIN[1].hit.dp) + ' psf' : 'nothing';
    case 'coast': { let m = -1e9; if (S.kind !== 'dec') return ''; for (const r of f.rows) if (r) m = Math.max(m, r[12][0]); return f0(74 - m) + ' km'; }
    case 'ns': return String(nearShocks()); case 'dist': { const d = nearDist(); return S.d < 0.02 ? 'at the aircraft' : S.d > 0.99 ? 'at the ground' : d < 950 ? fmt(Math.round(d / 10) * 10) + ' m' : f1(d / 1000) + ' km'; }
    case 'sa': return f2(secA(S.x)) + ' m²'; case 'am': return f2(A0.max) + ' m²'; case 'cY': return '+' + f0(BM.cdp(0, S.am) / BM.CDF * 100) + PCT; case 'cF': return '+' + f0(BM.cdp(1, S.am) / BM.CDF * 100) + PCT; case 'amu': return f0(BM.mu(Math.max(1.001, S.am))) + '°';
  }
  return '';
}
const secA = x => S.mode === 'real' ? area747(x, S.hump) : areaAt(wNow === null ? S.w : Math.round(wNow * 50) / 50, x, beta());
function lesAfter() { $$('#lessons [data-v]').forEach(e => { const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
function setupLesson(k) { if (k < 0) return; const s = lessonItems[k].set || {}; Object.assign(S, DEF()); for (const n in s) if (n !== 'place' && n !== 'view') S[n] = s[n]; TASK.on = null; wNow = null; setPlace(s.place, s.view); syncUi(); }

/* ---------- Knöpfe der Lektionen und im Menü. set:a=1;b=2 setzt mehrere Werte und wechselt wenn nötig den Ort ---------- */
const PL_OF = { ac: 'gnd', M: 'gnd', ft: 'gnd', kind: 'gnd', t: 'gnd', rays: 'gnd', cone: 'gnd', carpet: 'gnd', nac: 'near', d: 'near', mode: 'area', w: 'area', x: 'area', am: 'area', tilt: 'area', hump: 'area', ideal: 'area', sweep: 'area' }, BOO = ['rays', 'cone', 'carpet', 'tilt', 'hump', 'ideal', 'sweep'], STR = ['ac', 'kind', 'nac', 'mode'];
const LIM = { conc: [1.0, 2.04, 30, 60], fa18: [1.0, 1.8, 10, 50], x59: [1.0, 1.5, 30, 60] };
const parseSet = v => v.split(';').map(q => { const [k, w] = q.split('='); return [k, STR.includes(k) ? w : BOO.includes(k) ? w === '1' : +w]; });
const cap = () => { const l = LIM[S.ac]; S.M = clamp(S.M, l[0], l[1]); S.ft = clamp(S.ft, l[2], l[3]); if (S.kind === 'acc') S.M = Math.max(S.M, 1.35); if (S.kind === 'dec') S.M = Math.max(S.M, 1.3); };
// gleicher Ort auf der Strecke, auch wenn das Flugzeug jetzt schneller oder langsamer ist
const keepPos = u => { if (S.kind !== 'steady') return; plan(); S.t = u * FL.f.T; };
function act(c) {
  const i = c.indexOf(':'), k = i < 0 ? c : c.slice(0, i), v = i < 0 ? '' : c.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'view') { go(v); return; } if (k === 'listen') { listen(); return; } if (k === 'task') { startTask(+v); return; }
  if (k === 'scan') { if (S.place !== 'near') setPlace('near', 'all'); S.d = 0; S.scan = true; } else if (k === 'sweep') { if (S.place !== 'area') setPlace('area', 'all'); if (S.mode !== 'real') S.mode = 'slice'; S.x = 0; S.sweep = true; }
  else if (k === 'set') {
    const L = parseSet(v), p = PL_OF[L[0][0]], om = S.mode, ok = S.kind, u0 = FL.f ? S.t / FL.f.T : 0, oa = S.ac + S.ft; for (const [a, b] of L) S[a] = b; cap(); if (L.some(q => q[0] === 'd')) S.scan = false; if (L.some(q => q[0] === 'x')) S.sweep = false; if (L.some(q => q[0] === 't')) S.play = true;
    if (L.some(q => q[0] === 'nac') && S.place === 'near' && !S.scan) { /* gleiche Tiefe, anderes Flugzeug */ } if (p === 'gnd' && S.place === 'gnd' && ok === S.kind && !L.some(q => q[0] === 't')) keepPos(u0); if (S.place !== p) setPlace(p); else if (p === 'area' && om !== S.mode) { const ow = areaOK() ? 'hall' : S.mode, was = om === 'slice' || om === 'body' ? 'hall' : om; if (ow !== was) setPlace('area', S.mode === 'both' ? 'rear' : 'all'); else go(S.view); } else if (p === 'gnd' && ok !== S.kind) { S.t = 0; placeAll(0); go(S.kind === 'dec' ? 'coast' : S.view === 'coast' ? 'all' : S.view); } else if (p === 'gnd' && oa !== S.ac + S.ft) { placeAll(0); if (!go.free) go(S.view); } else if (p === 'near' && L.some(q => q[0] === 'nac')) { placeAll(0); go(S.view, true); }
  }
  changed(); syncUi();
}
function lesActive(c) {
  const i = c.indexOf(':'), k = i < 0 ? c : c.slice(0, i), v = c.slice(i + 1); if (k === 'view') return S.view === v; if (k === 'scan') return S.place === 'near' && S.scan; if (k === 'sweep') return S.place === 'area' && S.sweep; if (k === 'task') return TASK.on === +v;
  if (k === 'set') { const L = parseSet(v); return S.place === PL_OF[L[0][0]] && L.every(([a, b]) => a !== 't' && (typeof b === 'number' ? Math.abs(S[a] - b) < 0.001 : S[a] === b)); } return false;
}

/* ---------- Aufgaben: Ziel erreichen, der Haken kommt von selbst ---------- */
const TASK = { on: null, done: {} };
const TASKS = [
  { n: 'Silent and supersonic', d: 'Fly the F/A-18C faster than Mach 1, at 36 000 ft, so that no boom reaches the ground.', set: { place: 'gnd', view: 'side', ac: 'fa18', M: 1.4, ft: 36, rays: true, t: 340 }, ok: () => S.kind === 'steady' && S.ac === 'fa18' && S.ft === 36 && S.M > 1.015 && S.M < BM.cutoff(S.ft * 304.8), why: 'Below the cut-off Mach number of about 1.15 all rays turn round in the air.' },
  { n: 'A softer Concorde', d: 'Concorde at Mach 1.6 or more. Bring the boom below the track to 1.8 psf or less.', set: { place: 'gnd', view: 'rear', ac: 'conc', M: 2, ft: 45, t: 235 }, ok: () => S.kind === 'steady' && S.ac === 'conc' && S.M >= 1.6 && FL.f.b && FL.f.b.dp / BM.PSF <= 1.8, why: 'Height helps most. A lower Mach number helps only a little.' },
  { n: 'A narrow carpet', d: 'F/A-18C at Mach 1.3 or faster. Keep the carpet narrower than 40 km. What happens to the overpressure?', set: { place: 'gnd', view: 'top', ac: 'fa18', M: 1.5, ft: 45, t: 330 }, ok: () => S.kind === 'steady' && S.ac === 'fa18' && S.M >= 1.3 && FL.f.e && FL.f.e.y < 20000, why: 'Low and only a little supersonic makes the carpet narrow, but close to the ground the boom is much stronger.' },
  { n: 'Only two shocks left', d: 'Move the yellow line down until the Concorde pattern has only two shocks. Stop as close to the aircraft as you can.', set: { place: 'near', view: 'all', nac: 'conc', d: 0.05 }, ok: () => S.nac === 'conc' && !S.scan && nearShocks() === 2 && S.d < NTWO() + 0.12, why: 'From here on it is an N-wave with a bow shock and a tail shock.' },
  { n: 'Find the bump', d: 'Move the cut to the station where the YF-102 has its largest total cross-section.', set: { place: 'area', view: 'all', mode: 'slice', w: 0, x: 0.3 }, ok: () => S.mode === 'slice' && !S.tilt && !S.sweep && S.w === 0 && A0.w === 0 && Math.abs(S.x - A0.xm) < 0.025, why: 'The wing is thick here and the fuselage has not become thinner. This is the bump that cost the YF-102 its speed.' },
];
let ntwo = 0; const NTWO = () => { if (!ntwo) for (ntwo = 0.02; ntwo < 1 && BM.shocks(BM.aged('conc', ntwo), 0.015).length > 2; ntwo += 0.01); return ntwo; };
function startTask(i) { const s = TASKS[i].set; Object.assign(S, DEF()); for (const n in s) if (n !== 'place' && n !== 'view') S[n] = s[n]; TASK.on = i; TASK.hold = 0; wNow = null; setPlace(s.place, s.view); changed(); syncUi(); }
function stepTask(dt) { if (TASK.on === null) return; const q = TASKS[TASK.on]; if (q.ok()) TASK.hold += dt; else TASK.hold = 0; if (TASK.hold > 0.9 && !TASK.done[TASK.on]) { TASK.done[TASK.on] = true; drawTasks(); uiDirty = true; } }
function drawTasks() { $('#tasks').innerHTML = TASKS.map((q, i) => `<div class="task${TASK.on === i ? ' on' : ''}${TASK.done[i] ? ' done' : ''}"><b>${q.n}</b><p>${q.d}</p>${TASK.done[i] ? `<p class="why"><strong>Done.</strong> ${q.why}</p>` : ''}<button type="button" class="btn" data-task="${i}">${TASK.on === i ? 'Start again' : 'Start'}</button>${TASK.on === i ? `<button type="button" class="btn" data-ctl="${{ gnd: 'boom', near: 'near', area: 'area' }[q.set.place]}">Open the controls</button>` : ''}</div>`).join(''); $$('[data-ctl]').forEach(b => b.addEventListener('click', () => Rahmen.show(b.dataset.ctl, true))); $$('[data-task]').forEach(b => b.addEventListener('click', () => { delete TASK.done[b.dataset.task]; startTask(+b.dataset.task); })); }
