// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Ort, Ansicht und Zustand ein. Werte aus dem Bild: <span data-v="…">,
// Diagramme: <canvas data-ch="…">. Inhalt nach EASA-Lernzielen 081 (Lift augmentation) mit Betrieb aus 021 und 032. Lehrwerte gerundet.
const CHT = (k, l) => `<p><canvas class="scr chart" data-ch="${k}" width="640" height="${k === 'to' ? 330 : 380}" aria-label="${l}"></canvas></p>`;
const LESSONS = [
  { g: 'Why high lift' },
  { t: 'Slow flight needs more lift', s: 'Clean or with flaps at 170 kt', set: { place: 'a321', view: 'side', conf: 0, kt: 170, lines: true }, labels: ['Flight path', 'Aircraft axis'],
    b: `<p>Lift is <b>½ρV²·S·C<sub>L</sub></b>. In level flight it must equal the weight. When the speed V falls, the wing needs a larger lift coefficient C<sub>L</sub>.</p><p>This A321neo weighs 75 t and flies clean at 170 kt. It needs an angle of attack of <b><span data-v="aoa"></span></b> and is only 10 kt above the stall.</p><ul><li>With flaps FULL the same speed needs only a small angle of attack.</li><li>Clean at 155 kt, the wing cannot carry the aircraft any more.</li></ul>`,
    acts: [['ac:a321/0/170', 'Clean, 170 kt'], ['ac:a321/5/170', 'FULL, 170 kt'], ['ac:a321/0/155', 'Clean, 155 kt'], ['ac:a321/5/140', 'FULL, 140 kt']],
    x: 'High-lift devices raise C<sub>Lmax</sub>. They make take-off and landing speeds lower and distances shorter. In cruise they are retracted because they add drag.',
    q: { q: 'What is the main purpose of high-lift devices?', a: ['To increase C<sub>Lmax</sub> and so reduce the stall speed', 'To reduce drag in the cruise', 'To increase the critical Mach number', 'To reduce the wing loading in the cruise'], c: 0, why: 'More C<sub>Lmax</sub> means that the same weight can be carried at a lower speed.' } },
  { t: 'C<sub>Lmax</sub> sets the stall speed', s: 'Each lever step, a lower VS', set: { place: 'a321', view: 'front', conf: 0, kt: 200 }, labels: ['Slats', 'Flaps'],
    b: `<p>At the stall speed the wing flies at C<sub>Lmax</sub>. So the stall speed falls with the <b>square root</b> of C<sub>Lmax</sub>.</p>${CHT('vs', 'Speed range for each lever setting')}<ul><li>Now: C<sub>Lmax</sub> <b><span data-v="clmA"></span></b>, stall speed <b><span data-v="vs"></span></b>.</li><li>Twice the C<sub>Lmax</sub> gives a stall speed about 30 % lower.</li><li>The first step, slats alone, already brings a large part of the gain.</li></ul>`,
    acts: [['conf:0', 'Clean'], ['conf:1', 'Flaps 1'], ['conf:3', 'Flaps 2'], ['conf:5', 'FULL']],
    x: 'V<sub>S</sub> is proportional to √(1 ÷ C<sub>Lmax</sub>). Example: C<sub>Lmax</sub> rises from 1.5 to 3.0, V<sub>S</sub> falls to 71 % of its value.',
    q: { q: 'Flaps raise C<sub>Lmax</sub> from 1.5 to 2.4. The clean stall speed is 100 kt. What is the new one?', a: ['About 79 kt', 'About 63 kt', 'About 90 kt', 'About 126 kt'], c: 0, why: '√(1.5 ÷ 2.4) = 0.79, so about 79 kt.' } },
  { t: 'Three ways to more lift', s: 'Camber, area, boundary layer', set: { place: 'sec', view: 'sec', te: 'plain', d: 40, aoa: 4 }, labels: ['Flap', 'Slat', 'Slot'],
    b: `<p>High-lift devices use three effects, often all together:</p><ul><li><b>More camber</b>: the air is turned down more strongly.</li><li><b>More area</b>: the device moves out and makes the chord longer.</li><li><b>A fresh boundary layer</b>: fast air through a slot keeps the flow attached for longer.</li></ul>`,
    acts: [['cfg:plain/40/none/1/4', 'Camber'], ['cfg:fowler/40/none/1/4', 'Area'], ['cfg:none/40/slat/1/16', 'Boundary layer'], ['cfg:fowler/40/slat/1/12', 'All three']],
    x: 'Camber, wing area and boundary layer control. Only devices that move outwards (Fowler flap, slat, Krueger flap) add area. Only slotted devices energise the boundary layer.',
    q: { q: 'Which device increases camber but not the wing area?', a: ['Plain flap', 'Fowler flap', 'Slat', 'Double-slotted Fowler flap'], c: 0, why: 'A plain flap only turns about its hinge. The chord stays the same.' } },
  { g: 'Trailing edge flaps' },
  { t: 'Plain flap', s: 'Simple hinge, early separation', set: { place: 'sec', view: 'te', te: 'plain', d: 10, aoa: 4 }, labels: ['Flap', 'Separated flow'],
    b: `<p>The rear part of the wing turns down about a hinge. At a small angle the air follows the bend, and lift rises with little extra drag.</p><ul><li>From about 15° the air on top can no longer follow the kink. It <b>separates over the flap</b>.</li><li>More deflection then gives little more lift but a lot more drag.</li><li>Lift coefficient now: <b><span data-v="cl"></span></b>. Drag coefficient: <b><span data-v="cd"></span></b>.</li></ul>`,
    acts: [['d:0', '0°'], ['d:10', '10°'], ['d:25', '25°'], ['d:40', '40°']],
    x: 'Plain flap: more camber, no change of wing area. It is light and simple and is used on small aircraft.',
    q: { q: 'Why does a plain flap lose effect at large angles?', a: ['The flow separates over the flap', 'The wing area becomes smaller', 'The slot closes', 'The stagnation point moves to the trailing edge'], c: 0, why: 'There is no slot to energise the boundary layer, so it cannot follow the sharp bend.' } },
  { t: 'Split flap', s: 'Lift and very much drag', set: { place: 'sec', view: 'te', te: 'split', d: 40, aoa: 4 }, labels: ['Flap', 'Separated flow'],
    b: `<p>Only the lower skin folds down. The upper surface keeps its shape, so the flow on top stays attached. Behind the plate there is a <b>wide wake</b>.</p><ul><li>C<sub>Lmax</sub> is a little higher than with a plain flap.</li><li>Drag is the highest of all flap types: <b><span data-v="cd"></span></b> here. Compare the plain flap.</li></ul>`,
    acts: [['cfg:split/40/none/1/4', 'Split 40°'], ['cfg:plain/40/none/1/4', 'Plain 40°'], ['cfg:split/15/none/1/4', 'Split 15°'], ['press:1', 'Pressure']],
    x: 'Split flap: large drag increase from small angles on, because of the low pressure in the wake behind it.',
    q: { q: 'Which trailing edge flap produces the most drag at the same angle?', a: ['Split flap', 'Slotted flap', 'Fowler flap', 'Plain flap'], c: 0, why: 'The space between upper surface and plate is one large separated region.' } },
  { t: 'Slotted flap', s: 'Air through the gap', set: { place: 'sec', view: 'te', te: 'slotted', d: 40, aoa: 4 }, labels: ['Flap', 'Slot'],
    b: `<p>A gap opens between wing and flap. High pressure below pushes air through it, shown in <b>turquoise</b>. This fast air sweeps over the flap and starts a <b>new, thin boundary layer</b>.</p><ul><li>The flow stays attached even at 40°.</li><li>More lift and less drag than a plain flap at the same angle.</li></ul>`,
    acts: [['cfg:slotted/20/none/1/4', '20°'], ['cfg:slotted/40/none/1/4', '40°'], ['cfg:plain/40/none/1/4', 'Plain 40°'], ['tufts:1', 'Tufts']],
    x: 'The slot delays separation: air from the high-pressure side adds energy to the boundary layer on the flap.',
    q: { q: 'What does the slot of a slotted flap do?', a: ['It leads air from below to the upper surface of the flap', 'It drains the boundary layer into the wing', 'It lets air flow from top to bottom', 'It reduces the wing area'], c: 0, why: 'The pressure below is higher than above, so the air flows upwards through the slot.' } },
  { t: 'Fowler flap', s: 'First back, then down', set: { place: 'sec', view: 'sec', te: 'fowler', d: 10, aoa: 4 }, labels: ['Flap', 'Slot'],
    b: `<p>The Fowler flap runs back on tracks. The first part of its travel mainly makes the <b>chord longer</b>, the last part mainly turns it <b>down</b>.</p><ul><li>Chord now: <b><span data-v="ext"></span></b> longer than clean.</li><li>Early steps: much lift, little drag. Good for take-off.</li><li>Last steps: camber and drag. Good for landing.</li></ul>`,
    acts: [['d:0', 'Retracted'], ['d:10', '10°'], ['d:25', '25°'], ['d:40', '40°']],
    x: 'The Fowler flap increases camber <b>and</b> wing area, and it opens a slot. Airliners use it in single- or double-slotted form.',
    q: { q: 'Which flap clearly increases the wing area?', a: ['Fowler flap', 'Split flap', 'Plain flap', 'Slotted flap with a fixed hinge'], c: 0, why: 'Only the Fowler flap travels back out of the wing on tracks.' } },
  { t: 'Double-slotted flap', s: 'Two fresh boundary layers', set: { place: 'sec', view: 'te', te: 'double', d: 40, aoa: 4 }, labels: ['Flap', 'Aft flap', 'Slot'],
    b: `<p>The flap has two parts with a slot each. Every slot starts a new boundary layer, so the air can be turned further before it separates.</p><ul><li>C<sub>Lmax</sub>: <b><span data-v="clm"></span></b> here, against 3.1 for one slot.</li><li>The price is weight, tracks and maintenance. The Boeing 747-8 has double-slotted flaps inboard and single-slotted flaps outboard. The A321neo uses a small tab behind the flap.</li></ul>`,
    acts: [['cfg:double/40/none/1/4', 'Two slots'], ['cfg:fowler/40/none/1/4', 'One slot'], ['ac:b748/6/170', 'Boeing 747-8'], ['cfg:double/15/none/1/4', '15° only']],
    x: 'Order of C<sub>Lmax</sub> gain: plain, split, slotted, Fowler, double-slotted Fowler.',
    q: { q: 'Which flap gives the largest increase of C<sub>Lmax</sub>?', a: ['Double-slotted Fowler flap', 'Split flap', 'Single-slotted flap', 'Plain flap'], c: 0, why: 'It combines camber, area and two energised boundary layers.' } },
  { t: 'Flaps move the lift curve up', s: 'And lower the critical angle', set: { place: 'sec', view: 'sec', te: 'fowler', d: 40, aoa: 4 }, labels: ['Flap', 'Separated flow'],
    b: `<p>With flaps the whole lift curve moves <b>up and to the left</b>. At the same angle of attack there is more lift.</p>${CHT('cl', 'Lift coefficient over angle of attack')}<ul><li>C<sub>Lmax</sub> rises to <b><span data-v="clm"></span></b>.</li><li>The critical angle falls from 15° to <b><span data-v="am"></span></b>. The wing with flaps stalls at a <b>smaller</b> angle of attack.</li></ul>`,
    acts: [['cfg:none/40/none/1/14', 'Clean, 14°'], ['cfg:fowler/40/none/1/4', 'Flap, 4°'], ['cfg:fowler/40/none/1/12', 'Flap, 12°'], ['cfg:fowler/40/none/1/15', 'Flap, 15°']],
    x: 'Trailing edge flaps: C<sub>Lmax</sub> up, critical angle of attack down, zero-lift angle more negative.',
    q: { q: 'Flaps are extended. What happens to the critical angle of attack?', a: ['It decreases', 'It increases', 'It stays the same', 'It becomes zero'], c: 0, why: 'The flap increases the upwash at the nose. The suction peak grows and the flow separates earlier.' } },
  { g: 'Leading edge devices' },
  { t: 'Slat and slot', s: 'More angle before the stall', set: { place: 'sec', view: 'sec', te: 'none', le: 'slat', k: 1, aoa: 18 }, labels: ['Slat', 'Slot', 'Separated flow'],
    b: `<p>The slat moves forward and down and opens a slot. The air through it gives the boundary layer on the wing new energy.</p><ul><li>Without the slat the wing has long stalled at 18°. With it the flow still follows the surface.</li><li>Critical angle now: <b><span data-v="am"></span></b>.</li><li>At small angles the slat brings almost no extra lift.</li></ul>`,
    acts: [['cfg:none/40/slat/1/18', 'Slat, 18°'], ['cfg:none/40/none/1/18', 'No slat, 18°'], ['cfg:none/40/slat/1/6', 'Slat, 6°'], ['cfg:none/40/slat/1/25', 'Slat, 25°']],
    x: 'A slat extends the lift curve to a <b>higher</b> critical angle of attack. The slope stays the same.',
    q: { q: 'What is the main effect of a slat on the lift curve?', a: ['C<sub>Lmax</sub> and the critical angle increase', 'The critical angle decreases', 'The curve moves down', 'C<sub>L</sub> rises strongly at small angles'], c: 0, why: 'Slot air delays separation, so the wing reaches a larger angle of attack.' } },
  { t: 'The slat relieves the nose', s: 'Pressure at the leading edge', set: { place: 'sec', view: 'le', te: 'none', le: 'none', aoa: 14, press: true }, labels: ['Slat', 'Suction peak'],
    b: `<p>At 14° the clean nose has a very deep <b>suction peak</b>. Behind it the pressure rises steeply, and that slows the boundary layer down.</p>${CHT('cp', 'Pressure along the chord')}<ul><li>With the slat out, the slat carries its own suction. The peak on the main wing becomes lower.</li><li>The pressure rise behind it is gentler, so the air stays attached.</li></ul>`,
    acts: [['cfg:none/40/none/1/14', 'Clean, 14°'], ['cfg:none/40/slat/1/14', 'Slat, 14°'], ['press:1', 'Pressure on'], ['press:0', 'Pressure off']],
    x: 'Leading edge devices reduce the suction peak at the nose of the main wing and so the adverse pressure gradient behind it.',
    q: { q: 'Why does the air separate later with a slat?', a: ['The adverse pressure gradient on the main wing is smaller', 'The wing has less camber', 'The Reynolds number falls', 'The slat blocks the airflow'], c: 0, why: 'A lower suction peak means a gentler pressure rise behind it. The slot air adds energy too.' } },
  { t: 'Krueger flap', s: 'Folds out from below', set: { place: 'b748', view: 'le', conf: 2, kt: 200 }, labels: ['Krueger flaps', 'Krueger flap'],
    b: `<p>A Krueger flap lies in the <b>lower surface</b> of the nose. It swings forward and forms a new, rounder leading edge with more camber. On the Boeing 747-8 they run along almost the whole wing.</p><ul><li>In the section you see how the plate folds out.</li><li>It has no slot here, so it brings less than a slat: critical angle about 19° instead of 21°.</li></ul>`,
    acts: [['ac:b748/0/260', 'Retracted'], ['ac:b748/2/200', 'Flaps 5'], ['cfg:none/40/krueger/0.5/8', 'Section, half way'], ['cfg:none/40/krueger/1/14', 'Section, out']],
    x: 'Where Krueger flaps are used inboard and slats outboard, the weaker device sits at the root. The <b>root stalls first</b> and the ailerons stay effective.',
    q: { q: 'Where is a Krueger flap when it is retracted?', a: ['In the lower surface of the leading edge', 'In the upper surface of the leading edge', 'In the trailing edge', 'Inside the wing tip'], c: 0, why: 'It is hinged at the nose and folds out of the lower surface.' } },
  { t: 'Droop nose', s: 'Bends without a gap', set: { place: 'sec', view: 'sec', te: 'none', le: 'droop', k: 1, aoa: 16 }, labels: ['Droop nose', 'Slat', 'Separated flow'],
    b: `<p>The whole front part of the wing bends down. The nose then points into the oncoming air, and the suction peak becomes smaller.</p><ul><li>There is no slot and no step: little noise and little drag.</li><li>The gain in angle is smaller than with a slat: critical angle <b><span data-v="am"></span></b>.</li><li>The Airbus A380 and A350 use droop noses on the inner wing, next to the engines.</li></ul>`,
    acts: [['cfg:none/40/droop/1/16', 'Droop, 16°'], ['cfg:none/40/none/1/16', 'Clean, 16°'], ['cfg:none/40/slat/1/16', 'Slat, 16°'], ['press:1', 'Pressure']],
    x: 'Leading edge devices are slats, slots, Krueger flaps and droop noses. All of them raise the critical angle of attack.',
    q: { q: 'Which leading edge device works without a slot?', a: ['Droop nose', 'Slat', 'Fixed slot', 'Automatic slat'], c: 0, why: 'The droop nose only bends the front part of the wing. No gap opens.' } },
  { t: 'Front and back together', s: 'The complete landing wing', set: { place: 'sec', view: 'sec', te: 'fowler', d: 40, le: 'slat', k: 1, aoa: 12 }, labels: ['Slat', 'Flap', 'Slot'],
    b: `<p>Flaps move the lift curve up, slats make it longer. Together they more than double C<sub>Lmax</sub>: <b><span data-v="clm"></span></b> instead of 1.5.</p>${CHT('cl', 'Lift coefficient over angle of attack')}<ul><li>Flaps alone stall at 13°.</li><li>With the slat out as well, the critical angle is <b><span data-v="am"></span></b>.</li></ul>`,
    acts: [['cfg:none/40/none/1/12', 'Clean'], ['cfg:none/40/slat/1/12', 'Slat only'], ['cfg:fowler/40/none/1/12', 'Flap only'], ['cfg:fowler/40/slat/1/12', 'Both']],
    x: 'Trailing edge flap: more lift at the <b>same</b> angle, lower critical angle. Leading edge device: lift up to a <b>larger</b> angle, higher critical angle.',
    q: { q: 'Compared with flaps only, slats and flaps together give a stall at…', a: ['a higher angle of attack', 'a lower angle of attack', 'the same angle of attack', 'zero angle of attack'], c: 0, why: 'The slat protects the nose, where flaps would otherwise cause an early separation.' } },
  { g: 'What else changes' },
  { t: 'Drag and lift-to-drag ratio', s: 'More lift is not free', set: { place: 'sec', view: 'sec', te: 'fowler', d: 15, le: 'slat', k: 0.7, aoa: 5 }, labels: ['Lift', 'Drag', 'Flap'],
    b: `<p>Every flap step adds lift and drag, but not in the same proportion. The <b>first steps bring mostly lift</b>, the <b>last steps mostly drag</b>.</p>${CHT('ld', 'Lift coefficient over drag coefficient')}<ul><li>Lift-to-drag ratio of the section now: <b><span data-v="ld"></span></b>.</li><li>The best ratio always belongs to the clean wing.</li></ul>`,
    acts: [['cfg:none/40/none/1/5', 'Clean'], ['cfg:fowler/15/slat/0.7/5', 'Take-off'], ['cfg:fowler/40/slat/1/5', 'Landing'], ['cfg:split/40/none/1/5', 'Split flap']],
    x: 'Extending flaps lowers the maximum L/D ratio and V<sub>MD</sub>. Glide range becomes shorter, climb gradient smaller.',
    q: { q: 'How do flaps change the maximum lift-to-drag ratio?', a: ['They reduce it', 'They increase it', 'It does not change', 'They double it'], c: 0, why: 'C<sub>D</sub> grows faster than C<sub>L</sub>, so the best ratio falls.' } },
  { t: 'Pitch when flaps move', s: 'Centre of pressure and downwash', set: { place: 'c172', view: 'side', conf: 0, kt: 80, mom: true, arrows: true }, labels: ['Wing lift', 'Tail force', 'Downwash'],
    b: `<p>Flaps change the pitching moment in two ways that work <b>against each other</b>:</p><ul><li>The centre of pressure moves <b>aft</b>. This pitches the nose <b>down</b>.</li><li>The <b>downwash</b> behind the wing becomes stronger and pushes harder on the tailplane. This pitches the nose <b>up</b>.</li></ul><p>On the high-wing Cessna 172 the tail wins: extend the flaps with hands off, and the nose rises. The pilot must push and trim.</p>`,
    acts: [['conf:0', 'Flaps up'], ['conf:1', '10°'], ['conf:2', '20°'], ['conf:3', '30°']],
    x: 'The flap itself always gives a nose-down moment on the wing. The change for the whole aircraft depends on the position of wing and tail.',
    q: { q: 'Flaps are extended. How does the moment of the wing alone change?', a: ['It becomes more nose-down', 'It becomes more nose-up', 'It becomes zero', 'It does not change'], c: 0, why: 'The extra lift acts far aft on the chord, so the centre of pressure moves back.' } },
  { t: 'A better view of the runway', s: 'Pitch attitude on approach', set: { place: 'a321', view: 'side', conf: 5, kt: 144, gam: -3, gear: 1, lines: true }, labels: ['Flight path', 'Aircraft axis'],
    b: `<p>On a 3° glide path the nose attitude is the angle of attack minus 3°. Flaps give the lift at a small angle of attack, so the nose stays low and the pilots see the runway.</p><ul><li>FULL at 144 kt: pitch <b><span data-v="pitch"></span></b>.</li><li>With slats only, the aircraft would need 170 kt and a nose about 6° higher.</li></ul>`,
    acts: [['ap:5/144', 'FULL, 144 kt'], ['ap:4/149', 'Flaps 3, 149 kt'], ['ap:1/170', 'Slats only, 170 kt'], ['view:front', 'From the front']],
    x: 'With trailing edge flaps the aircraft flies the same approach with a lower nose attitude. Slats alone do the opposite: they need a high nose attitude to use their lift.',
    q: { q: 'Why does extending trailing edge flaps lower the nose attitude at the same speed?', a: ['The same lift needs a smaller angle of attack', 'The weight becomes smaller', 'The drag becomes smaller', 'The thrust line moves up'], c: 0, why: 'The lift curve moves up, so the required C<sub>L</sub> is reached at a smaller angle.' } },
  { g: 'In operation' },
  { t: 'Slats first out, last in', s: 'The order of the lever steps', set: { place: 'a321', view: 'front', run: 'late', t: 0, play: true }, labels: ['Slats', 'Flaps'],
    b: `<p>After take-off the A321neo accelerates and cleans up in steps. The <b>flaps go in first</b>, the <b>slats stay out</b> until the speed is high enough.</p><ul><li>With flaps in and slats out, the wing keeps its large critical angle.</li><li>When extending it is the other way round: slats first, then flaps.</li><li>Flaps without slats would stall early, at the nose.</li></ul>`,
    acts: [['t:0', 'Start'], ['t:11', 'Flaps up'], ['t:21', 'Slats up'], ['conf:1', 'Slats only']],
    x: 'Extension: leading edge devices first. Retraction: trailing edge flaps first, leading edge devices last. So the leading edge is always protected.',
    q: { q: 'In which order are high-lift devices retracted after take-off?', a: ['Trailing edge flaps first, then slats', 'Slats first, then trailing edge flaps', 'All at the same time', 'Only the slats are retracted'], c: 0, why: 'The slats keep the critical angle high while the flaps are moving.' } },
  { t: 'Never faster than V<sub>FE</sub>', s: 'Loads on flaps and tracks', set: { place: 'a321', view: 'rear', conf: 5, kt: 200 }, labels: ['Flaps'],
    b: `<p>Extended flaps carry large loads. Each setting has a maximum speed, the <b>flaps extended speed V<sub>FE</sub></b>. The load grows with the square of the speed.</p>${CHT('vs', 'Speed range for each lever setting')}<ul><li>FULL on the A321neo: 190 kt. At 200 kt the limit is broken.</li><li>Some airliners have a <b>load relief</b> system. It brings the flaps in by one step when the speed is too high.</li></ul>`,
    acts: [['ac:a321/5/200', 'FULL, 200 kt'], ['ac:a321/5/150', 'FULL, 150 kt'], ['ac:a321/3/200', 'Flaps 2, 200 kt'], ['ac:a321/1/225', 'Flaps 1, 225 kt']],
    x: 'V<sub>FE</sub>: maximum speed with flaps extended in a given position. It is lower for larger flap angles. The white arc on the airspeed indicator of a light aircraft ends at V<sub>FE</sub>.',
    q: { q: 'Why does V<sub>FE</sub> fall with larger flap settings?', a: ['The air loads on the flap structure are larger', 'The stall speed is higher', 'The critical Mach number is higher', 'The engines give less thrust'], c: 0, why: 'A larger deflection gives more force at the same dynamic pressure, so the allowed speed is lower.' } },
  { t: 'Configure step by step', s: 'An approach from clean to FULL', set: { place: 'a321', view: 'rear', run: 'app', t: 0, play: true }, labels: ['Slats', 'Flaps'],
    b: `<p>Watch the speed bar at the top right. Each step is selected <b>below V<sub>FE</sub></b> of the next setting and well <b>above the stall speed</b> of the current one.</p><ul><li>Flaps 1, then 2, gear down, flaps 3, FULL.</li><li>The stall speed drops with every step, and the aircraft may slow down further.</li><li>The nose first drops with the flaps and then settles near 3° up.</li></ul>`,
    acts: [['t:0', 'Flaps 1'], ['t:9', 'Flaps 2'], ['t:21', 'Flaps 3'], ['t:26', 'FULL']],
    x: 'The approach speed is at least 1.23 times the stall speed V<sub>SR0</sub> in landing configuration (V<sub>REF</sub>).',
    q: { q: 'When may the next flap setting be selected?', a: ['When the speed is below V<sub>FE</sub> of that setting', 'When the speed is above V<sub>FE</sub> of that setting', 'Only after the gear is down', 'Only below the clean stall speed'], c: 0, why: 'Otherwise the flaps would be overloaded while they extend.' } },
  { t: 'Retracted too early', s: 'Below the clean stall speed', set: { place: 'a321', view: 'side', run: 'early', t: 0, play: true, lines: true }, labels: ['Flight path', 'Aircraft axis'],
    b: `<p>At 148 kt the wing with slats and flaps flies safely. Now everything is retracted at once. The <b>clean stall speed is 160 kt</b>, and lift is lost while the pilot pulls to hold the climb.</p><ul><li>The climb becomes flat, the angle of attack grows and the wing stalls.</li><li>Lowering the nose gives speed and attached flow again.</li><li>Many airliners block the slats when the angle of attack is too high or the speed too low (<b>alpha/speed lock</b> on the A320 family).</li></ul>`,
    acts: [['t:0', 'Start'], ['t:3', 'Retraction'], ['t:8', 'Stall'], ['t:10', 'Recovery']],
    x: 'Retracting flaps raises the stall speed and needs a larger angle of attack at the same speed. After a go-around, retract step by step and only with enough speed.',
    q: { q: 'Flaps are retracted in level flight at constant speed. What must happen to the angle of attack?', a: ['It must increase', 'It must decrease', 'It stays the same', 'It becomes negative'], c: 0, why: 'The lift curve moves down, so the same C<sub>L</sub> needs a larger angle.' } },
  { t: 'Flaps not symmetrical', s: 'One side jams', set: { place: 'a321', view: 'back', run: 'asym', t: 0, play: true, arrows: true }, labels: ['Left flap', 'Right flap'],
    b: `<p>The flaps should run from 10° to 25°, but the right one jams. The left wing now makes more lift, and the aircraft <b>rolls to the right</b>. At some point full aileron is no longer enough.</p><ul><li>Airliners compare the position of both sides.</li><li>At a small difference the <b>wing tip brakes</b> lock the drive on both sides. The flaps then stay where they are, and the ailerons can hold the wings level.</li></ul>`,
    acts: [['run:asym', 'No protection'], ['run:wtb', 'Wing tip brakes'], ['t:3', 'Flap jams'], ['t:14', 'Result']],
    x: 'Flap asymmetry causes a roll towards the wing with less flap. Protection: asymmetry detection stops the flap system and locks it.',
    q: { q: 'Only the left flap extends. The aircraft…', a: ['rolls to the right', 'rolls to the left', 'pitches up only', 'does not react'], c: 0, why: 'More lift on the left wing lifts it, so the aircraft rolls right.' } },
  { t: 'Steeper approach', s: 'Glide with flaps, Cessna 172', set: { place: 'c172', view: 'path', conf: 0, kt: 65, gam: 'glide', lines: true }, labels: ['Flight path', 'Aircraft axis'],
    b: `<p>Engine at idle, 65 kt. The glide angle depends only on the lift-to-drag ratio. Flaps 30° add much drag, and the path becomes steeper <b>without more speed</b>.</p><ul><li>Glide angle now: <b><span data-v="glide"></span></b>.</li><li>From 1,000 ft the aircraft glides <b><span data-v="dist"></span></b> in still air.</li><li>Never retract the flaps to stretch the glide close to the ground: the aircraft sinks first.</li></ul>`,
    acts: [['conf:0', 'Flaps up'], ['conf:1', '10°'], ['conf:2', '20°'], ['conf:3', '30°']],
    x: 'Flaps at landing setting: lower speed, steeper path, better forward view. The best glide distance is flown with flaps up.',
    q: { q: 'With flaps extended, the best glide angle is…', a: ['steeper', 'flatter', 'unchanged', 'zero'], c: 0, why: 'The maximum L/D ratio is lower, so the glide angle is larger.' } },
  { t: 'Which flaps for take-off?', s: 'Short run or steep climb', set: { place: 'a321', view: 'side', conf: 2, tconf: 2, kt: 160, gam: 6, lines: true }, labels: ['Flight path'],
    b: `<p>More flap lowers the lift-off speed, so the take-off run is <b>shorter</b>. But it also adds drag, so the climb with one engine failed is <b>flatter</b>.</p>${CHT('to', 'Take-off run and climb gradient')}<ul><li>Now: run <b><span data-v="run"></span></b>, gradient <b><span data-v="grad"></span></b> with one engine at 85 t.</li><li>Short runway: more flap. Obstacles or a high, hot aerodrome: less flap.</li><li>Twins must reach at least 2.4 % in the second segment.</li></ul>`,
    acts: [['tc:2', 'Flaps 1+F'], ['tc:3', 'Flaps 2'], ['tc:4', 'Flaps 3']],
    x: 'More take-off flap: shorter take-off distance, lower climb gradient. The field length and the climb limit decide which setting allows the highest mass.',
    q: { q: 'A larger take-off flap setting gives…', a: ['a shorter run and a lower climb gradient', 'a longer run and a higher climb gradient', 'a shorter run and a higher climb gradient', 'no change'], c: 0, why: 'C<sub>Lmax</sub> rises, but the lift-to-drag ratio falls.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'hochauftrieb', open: setupLesson, act, isActive: lesActive, after: lesAfter }); }
function lesVal(k) {
  const q = FS.q;
  switch (k) {
    case 'cl': return FL ? f2(FL.cl) : ''; case 'cd': return FL ? FL.cd.toFixed(3) : ''; case 'clm': return FL ? f1(FL.c.clm) : ''; case 'am': return FL ? Math.round(FL.c.am) + '°' : ''; case 'ld': return FL ? String(Math.round(FL.cl / FL.cd)) : '';
    case 'ext': return Math.round(HL.extOf({ te: cur.te, d: cur.d, le: cur.le, k: cur.k }) * 100) + ' %';
    case 'aoa': return q ? f1(q.aoa) + '°' : ''; case 'pitch': return q ? f1(q.pitch) + '°' : ''; case 'vs': return q ? Math.round(q.vs) + ' kt' : ''; case 'clmA': return q ? f2(q.q.clm) : '';
    case 'glide': return q ? f1(-q.glide) + '°' : ''; case 'dist': return q ? f1(1000 / Math.tan(-q.glide * DEG) / 6076) + ' NM' : '';
    case 'run': return Math.round(HL.takeoff(S.tconf).run / 10) * 10 + ' m'; case 'grad': return f1(HL.takeoff(S.tconf).grad) + ' %';
  }
  return '';
}
function lesAfter() { $$('#lessons [data-v]').forEach(e => { const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); lastPanel = 0; }
// Zustand einer Lektion setzen; die Bewegung beginnt in der neuen Stellung
function setState(s) { Object.assign(S, DEF()); for (const n in s) if (n !== 'place' && n !== 'view') S[n] = s[n]; }
function setupLesson(k) { if (k < 0) return; const s = lessonItems[k].set || {}; setState(s); setPlace(s.place, s.view, true); syncUi(); }

// Knöpfe der Lektionen und im Menü
const NUM = ['d', 'k', 'aoa', 'kt'], BOOL = ['press', 'tufts', 'arrows', 'mom', 'lines', 'gear'];
function stopRun() { if (S.run) { S.run = ''; S.play = false; S.t = 0; FS.ph = 0; } }
function act(c) {
  const i = c.indexOf(':'), k = i < 0 ? c : c.slice(0, i), v = i < 0 ? '' : c.slice(i + 1), n = +v;
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { if (v === 'te' && S.place !== 'sec' && !VIEWS[S.place].te) setPlace('sec', 'te'); else go(v); syncUi(); return; }
  if (k === 't') { if (!S.run) S.run = RUNL[lessonNow()] || 'app'; if (S.place !== 'a321') setPlace('a321'); S.t = n; S.play = true; }
  else if (k === 'cfg') { const p = v.split('/'); Object.assign(S, { te: p[0], d: +p[1], le: p[2], k: +p[3], aoa: +p[4] }); if (S.place !== 'sec') setPlace('sec', 'sec'); }
  else if (k === 'te') { S.te = v; if (S.d < 1) S.d = 40; if (v !== 'none' && S.view === 'le') go('te'); } else if (k === 'le') { S.le = v; if (S.k < 0.05) S.k = 1; if (v !== 'none' && S.view === 'te') go('le'); }
  else if (k === 'ac') { const p = v.split('/'); stopRun(); const ch = S.place !== p[0]; Object.assign(S, { conf: +p[1], kt: +p[2] }); if (ch) setPlace(p[0], p[0] === 'b748' ? (+p[1] === 6 ? 'te' : 'le') : null); }
  else if (k === 'ap') { const p = v.split('/'); Object.assign(S, { conf: +p[0], kt: +p[1], gam: -3, gear: 1, lines: true }); }
  else if (k === 'conf') { stopRun(); S.conf = n; if (S.place === 'a321' && S.kt > HL.AC.a321.st[n][6]) S.kt = HL.AC.a321.st[n][6] - 10; }
  else if (k === 'tc') { stopRun(); if (S.place !== 'a321') setPlace('a321'); S.tconf = S.conf = n; S.gam = { 2: 6, 3: 5, 4: 4 }[n]; S.kt = Math.round(HL.takeoff(n).v2); }
  else if (k === 'run') { S.run = v; S.t = 0; S.play = true; S.lines = v === 'early'; const w = v === 'asym' || v === 'wtb' ? 'back' : v === 'early' ? 'side' : 'rear'; if (S.place !== 'a321') setPlace('a321', w, true); else go(w); }
  else if (NUM.includes(k)) S[k] = n; else if (BOOL.includes(k)) S[k] = !!n;
  changed(); syncUi();
}
const RUNL = {}; lessonItems.forEach((l, i) => { if (l.set.run) RUNL[i] = l.set.run; });
const lessonNow = () => LES ? LES.current : -1;
function lesActive(c) {
  const i = c.indexOf(':'), k = i < 0 ? c : c.slice(0, i), v = c.slice(i + 1), n = +v, p = v.split('/'), nr = (a, b) => Math.abs(a - b) < 0.02;
  if (k === 'cfg') return S.place === 'sec' && S.te === p[0] && (p[0] === 'none' || nr(S.d, +p[1])) && S.le === p[2] && (p[2] === 'none' || nr(S.k, +p[3])) && nr(S.aoa, +p[4]);
  if (k === 'ac') return S.place === p[0] && !S.run && S.conf === +p[1] && nr(S.kt, +p[2]); if (k === 'ap') return S.conf === +p[0] && nr(S.kt, +p[1]);
  if (k === 'conf') return !S.run && S.conf === n; if (k === 'tc') return S.tconf === n; if (k === 'run') return S.run === v; if (k === 'view') return S.view === v; if (k === 'te' || k === 'le') return S[k] === v;
  if (k === 'd') return S.te !== 'none' && nr(S.d, n); if (NUM.includes(k)) return nr(S[k], n); if (BOOL.includes(k)) return !!S[k] === !!n;
  return false;
}
