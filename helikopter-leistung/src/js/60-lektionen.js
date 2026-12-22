// Lektionen: jede setzt Schauplatz, Verfahren, Ausfall, Masse und Ansicht. Werte in <span data-v> kommen laufend aus der Rechnung.
const CV = (n, t) => `<canvas class="scr chart" data-ch="${n}" role="img" aria-label="${t}"></canvas>`;
const LESSONS = [
  { g: 'Categories and classes' },
  { t: 'One engine fails: now what?', s: 'The idea of Category A', labels: ['TDP'], set: { fail: 0, view: 'over', from: ['fail', -7] },
    b: `<p>An H145 takes off and <b>engine 1 fails</b>. With one decision point and enough performance, there is a safe way out at every moment of the take-off.</p><ul><li>Failure recognised before the point: <b>back down</b> onto the field.</li><li>At the point or later: <b>fly on</b> with the other engine.</li></ul>`,
    acts: [['fail:-1', 'Fail 1 s earlier'], ['fail:0', 'Fail at the point'], ['view:over', 'Overview'], ['view:chase', 'Behind']],
    x: '<b>Category A</b> is a certification standard for multi-engine helicopters (CS-27 Appendix C, CS-29): engine isolation plus scheduled performance after an engine failure. <b>Category B</b> does not guarantee continued flight.',
    q: { q: 'What does Category A certification assure?', a: ['Continued safe flight or a safe landing after one engine failure', 'Autorotation from any height', 'Flight in icing', 'Hover on one engine at any mass'], c: 0, why: 'Engine isolation and scheduled performance data allow a safe landing or continued flight when the critical engine fails.' } },
  { t: 'Performance classes 1, 2 and 3', s: 'Category describes the helicopter, class the operation', labels: ['TDP', 'DPATO'], set: { site: 'deck', fail: 0, view: 'over', from: ['fail', -7] },
    b: `<p>The <b>category</b> belongs to the helicopter. The <b>performance class</b> belongs to the flight. Here: class 1 from a hospital roof.</p><table class="res"><tr><td><b>Class 1</b></td><td>Failure at any time: land in the rejected take-off area or continue safely</td></tr><tr><td><b>Class 2</b></td><td>Continue safely, except early in the take-off or late in the landing, where a forced landing may be needed</td></tr><tr><td><b>Class 3</b></td><td>Failure at any time: a forced landing may be needed</td></tr></table>`,
    acts: [['cls:1', 'Class 1'], ['cls:2', 'Class 2'], ['cls:3', 'Class 3']],
    x: 'Classes 1 and 2 need a Category A (or equivalent) helicopter. Class 3 can be flown with one engine or several.',
    q: { q: 'Which performance class may need a forced landing after an engine failure at any time of the flight?', a: ['Class 1', 'Class 2', 'Class 3', 'None'], c: 2, why: 'In class 3 an engine failure at any time may lead to a forced landing.' } },
  { t: 'Which class do I need?', s: 'Seats, surroundings and heliport', labels: ['TDP'], set: { site: 'deck', cls: 1, fail: -1, view: 'chase', from: ['fail', -7] },
    b: `<p>A hospital roof in a town: streets, people, no field to land in. This is a <b>congested hostile environment</b>, so the operator flies in <b>performance class 1</b>.</p><table class="res"><tr><td>To or from a congested hostile environment</td><td>Class 1 *</td></tr><tr><td>More than 19 passenger seats</td><td>Class 1 *</td></tr><tr><td>10 to 19 passenger seats</td><td>Class 1 or 2</td></tr><tr><td>9 or fewer passenger seats</td><td>Class 1, 2 or 3</td></tr></table><p>* Exceptions exist for public interest sites and helidecks.</p>`,
    acts: [['site:deck', 'Hospital roof'], ['site:pad', 'Forest helipad'], ['site:field', 'Aerodrome']],
    x: 'CAT.POL.H.100 counts the <b>maximum operational passenger seating configuration</b>, not the passengers on board. Hostile means: no safe forced landing, no protection of the occupants, or danger to people on the ground.',
    q: { q: 'A helicopter with 16 passenger seats flies between two aerodromes in open farmland. Which classes are allowed?', a: ['Only class 1', 'Class 1 or 2', 'Class 2 or 3', 'Class 1, 2 or 3'], c: 1, why: '10 to 19 seats: performance class 1 or 2.' } },
  { g: 'Power and ratings' },
  { t: 'Power required', s: 'Why speed saves the day', labels: [], set: { fail: null, view: 'chase', from: 0 },
    b: `<p>Hovering needs the most power, flying at <b>65 kt</b> the least. After lift-off the H145 accelerates into the area where one engine is enough.</p>${CV('power', 'Power required against airspeed with the limits for two engines and one engine')}<ul><li>Black point: the H145 now.</li><li>Hover: <b><span data-v="p0"></span></b>. At 65 kt: <b><span data-v="p65"></span></b>.</li><li>One engine gives <b><span data-v="poc"></span></b> continuously.</li></ul>`,
    acts: [['mass:3000', '3,000 kg'], ['mass:3500', '3,500 kg'], ['mass:3800', '3,800 kg'], ['view:chase', 'Behind'], ['view:side', 'Side'], ['view:pilot', 'Pilot']],
    x: 'Induced power falls with speed, parasite power rises with the cube of speed. The minimum of the sum is the speed for best rate of climb, <b>VY</b>.',
    q: { q: 'After an engine failure, which speed gives the best rate of climb?', a: ['Zero, in the hover', 'The speed for minimum power required, VY', 'VNE', 'VTOSS'], c: 1, why: 'The excess of available over required power is largest where the required power is smallest.' } },
  { t: 'Hover performance', s: 'Ground effect and density altitude', labels: [], set: { site: 'pad', fail: null, view: 'chase', from: 0 },
    b: `<p>Close to the ground the downwash is slowed, and the hover needs less power: <b>in ground effect</b> (IGE). Climbing away from the pad, the H145 loses this help: <b>out of ground effect</b> (OGE).</p>${CV('hover', 'Largest hover mass against pressure altitude, in and out of ground effect')}<ul><li>Density altitude: <b><span data-v="da"></span></b>.</li><li>Largest mass IGE <b><span data-v="hige"></span></b>, OGE <b><span data-v="hoge"></span></b>.</li></ul>`,
    acts: [['atm:0,15', 'Sea level, 15 °C'], ['atm:4000,30', '4,000 ft, 30 °C'], ['atm:8000,25', '8,000 ft, 25 °C']],
    x: 'High, hot and humid all reduce hover mass. Ground effect fades above about <b>one rotor diameter</b> and is weaker over grass, water or a small roof.',
    q: { q: 'Which take-off always needs hover performance out of ground effect?', a: ['A vertical take-off over trees', 'A take-off from a long runway', 'A running take-off', 'Air taxi at 5 ft'], c: 0, why: 'Climbing vertically above obstacles takes the rotor out of ground effect.' } },
  { t: 'One-engine ratings', s: '30 seconds, 2 minutes, continuous', labels: ['1st segment', 'Accelerate', '2nd segment'], set: { mass: 3700, fail: 0, view: 'chase', from: ['fail', -3], segs: true, hud: true },
    b: `<p>When engine 1 fails, the FADEC lets engine 2 give much more than usual. Watch the bar of engine 2 and its marks:</p><ul><li><b>30-second OEI</b>: to save the take-off or the landing.</li><li><b>2-minute OEI</b>: to climb to a safe height.</li><li><b>Continuous OEI</b>: to fly home.</li></ul><p>Rating now: <b><span data-v="rate"></span></b>. Rotor speed: <b><span data-v="nr"></span></b>.</p>`,
    acts: [['view:chase', 'Behind'], ['view:pilot', 'Pilot'], ['seek:go2,0', 'First segment'], ['seek:go4,0', 'Second segment']],
    x: '<b>OEI</b> = one engine inoperative, <b>AEO</b> = all engines operating. Using the 30-second or 2-minute rating requires maintenance action afterwards.',
    q: { q: 'Which rating may be used without a time limit after an engine failure?', a: ['30-second OEI', '2-minute OEI', 'Continuous OEI', 'Take-off AEO'], c: 2, why: 'Only the continuous OEI rating has no time limit.' } },
  { t: 'The height-velocity diagram', s: 'Where one engine is not enough', labels: [], set: { cls: 3, heli: 'h125', mass: 2200, fail: null, view: 'side', from: 0 },
    b: `<p>A single-engine H125 must be able to land in autorotation. Low and slow there is neither speed nor height to do it: the <b>avoid area</b>. The normal take-off passes below it.</p>${CV('hv', 'Height against airspeed with the avoid area and the take-off profile')}<ul><li>Below the knee: the rotor energy is enough to cushion.</li><li>Above the top: enough height to gain speed.</li></ul>`,
    acts: [['mass:1900', '1,900 kg'], ['mass:2370', '2,370 kg'], ['tf:5', 'Fail at 6 kt'], ['tf:40', 'Fail in the climb'], ['tf:none', 'No failure']],
    x: 'The H-V diagram grows with <b>mass and density altitude</b>. For Category A take-offs it is replaced by the approved profile with a TDP.',
    q: { q: 'How does a higher mass change the avoid area of the H-V diagram?', a: ['It gets smaller', 'It gets larger', 'It stays the same', 'It disappears'], c: 1, why: 'More mass needs more rotor energy and a higher rate of descent, so the area to avoid grows.' } },
  { g: 'Category A take-off' },
  { t: 'Take-off decision point', s: 'TDP: one point, one decision', labels: ['TDP'], set: { fail: null, view: 'side', from: 0, to: ['climb', 4] },
    b: `<p>The H145 accelerates close to the ground and climbs through the purple ring: the <b>TDP</b>. It is defined by at most two values, here <b>30 ft and 35 kt</b>.</p>${CV('prof', 'Height against distance with the take-off decision point')}<ul><li>Before the TDP the pilot is prepared to <b>reject</b>.</li><li>From the TDP on, to <b>continue</b>.</li></ul>`,
    acts: [['seek:dp,-3', 'Just before'], ['seek:dp,0', 'At the TDP'], ['view:side', 'Side'], ['view:pilot', 'Pilot'], ['view:chase', 'Behind']],
    x: 'The TDP is the <b>first point</b> from which a continued take-off is assured and the <b>last point</b> from which a rejected take-off is assured. It includes the pilot recognition time.',
    q: { q: 'The engine failure is recognised exactly at the TDP. What may the crew do?', a: ['Only continue', 'Only reject', 'Reject or continue, both are assured', 'Autorotate'], c: 2, why: 'At the TDP both the rejected and the continued take-off are assured. After it, continue.' } },
  { t: 'Rejected take-off', s: 'RTODR and the FATO', labels: ['TDP', 'RTODR'], set: { fail: -1, view: 'side', pR: true, from: ['fail', -4] },
    b: `<p>The failure is recognised one second before the TDP. The pilot flares, lowers the helicopter and stops on the <b>FATO</b>, the final approach and take-off area.</p><ul><li>Rejected take-off distance required: <b><span data-v="rtodr"></span></b>.</li><li>Available here: <b>380 m</b>.</li><li>The remaining engine cushions the touchdown.</li></ul>`,
    acts: [['atm:0,15', 'Sea level, 15 °C'], ['atm:6000,30', '6,000 ft, 30 °C'], ['view:side', 'Side'], ['view:chase', 'Behind'], ['view:pilot', 'Pilot']],
    x: 'Condition: <b>RTODR ≤ RTODA</b>. Hot and high, the same indicated speed is a higher true speed, so the stop gets longer.',
    q: { q: 'What is the rejected take-off distance?', a: ['From the start of the take-off to the complete stop after a failure recognised at the TDP', 'From the TDP to 35 ft', 'The length of the runway', 'From the stop to the end of the FATO'], c: 0, why: 'It covers the acceleration to the TDP and the landing with a complete stop.' } },
  { t: 'Continued take-off', s: 'TODR, VTOSS and 35 ft', labels: ['TDP', 'TODR', '35 ft', 'RTODR'], set: { fail: 0, view: 'side', pG: true, from: ['fail', -4] },
    b: `<p>Same failure, one second later. Now the pilot lowers the nose, trades a little height for speed and accelerates to <b>VTOSS</b>, the take-off safety speed.</p><ul><li>Lowest height after the failure: <b><span data-v="hmin"></span></b>, never below 15 ft.</li><li>TODR ends where the helicopter has <b>35 ft, VTOSS and a positive climb</b>: <b><span data-v="todr"></span></b>.</li></ul>`,
    acts: [['fail:0', 'Continue'], ['fail:-1', 'Reject'], ['paths:1', 'Both ways'], ['view:side', 'Side'], ['view:chase', 'Behind']],
    x: 'Rotor speed droops to the lower limit during the acceleration. VTOSS here is 45 kt, a teaching value.',
    q: { q: 'The take-off distance required (TODR) of a Category A helicopter ends where', a: ['the skids leave the ground', 'VTOSS, 35 ft and a positive climb are reached', '1,000 ft is reached', 'VY is reached'], c: 1, why: 'CS-29: VTOSS, a minimum height of 35 ft and a positive climb gradient.' } },
  { t: 'The climb segments', s: 'From 35 ft to 1,000 ft', labels: ['1st segment', 'Accelerate', '2nd segment'], set: { mass: 3700, fail: 0, view: 'side', pG: true, segs: true, zoom: 1500, from: ['fail', -2], to: null },
    b: `<p>Zoom out: with one engine the way to 1,000 ft takes about two minutes and several kilometres.</p>${CV('prof', 'Height against distance up to 1,000 ft')}<ul><li><b>First segment</b> at VTOSS with 2-min OEI: <b><span data-v="s1"></span></b>, at least 100 ft/min at 200 ft.</li><li>Level: accelerate to VY.</li><li><b>Second segment</b> at VY with continuous OEI: <b><span data-v="s2"></span></b>, at least 150 ft/min at 1,000 ft.</li></ul>`,
    acts: [['seek:go2,0', 'First segment'], ['seek:go3,0', 'Acceleration'], ['seek:go4,0', 'Second segment'], ['mass:3200', '3,200 kg'], ['mass:3700', '3,700 kg']],
    x: 'Remember the pair: <b>100 ft/min at 200 ft</b> and <b>150 ft/min at 1,000 ft</b> above the take-off surface.',
    q: { q: 'Which one-engine climb is required 1,000 ft above the take-off surface?', a: ['50 ft/min', '100 ft/min', '150 ft/min', '300 ft/min'], c: 2, why: 'At least 150 ft/min at 1,000 ft, 100 ft/min at 200 ft.' } },
  { t: 'Obstacles after take-off', s: '35 ft on one engine', labels: ['Trees', 'Crane'], set: { mass: 3700, fail: 0, view: 'side', pG: true, clr: true, zoom: 950, from: ['fail', -2], to: ['go4', 12] },
    b: `<p>The trees at 960 m and the crane at 1,520 m are inside the take-off flight path area. With one engine the helicopter must clear them by <b>35 ft</b> in VFR.</p><ul><li>Smallest clearance now: <b><span data-v="clr"></span></b>.</li><li>IFR: 35 ft <b>+ 1% of the distance</b> flown beyond the end of the TODR.</li></ul>`,
    acts: [['mass:3300', '3,300 kg'], ['mass:3700', '3,700 kg'], ['hot:4000,35', '4,000 ft, 35 °C'], ['hot:0,15', 'Sea level, 15 °C']],
    x: 'Turns of more than 15° are not planned below <b>200 ft</b>. If an obstacle is too high, reduce the mass or choose another direction.',
    q: { q: 'IFR departure. An obstacle stands 1,000 m beyond the end of the TODR. Which clearance is needed?', a: ['35 ft', '35 ft + 10 m, about 68 ft', '50 ft', '100 ft'], c: 1, why: '35 ft + 0.01 DR = 35 ft + 10 m (33 ft) = about 68 ft.' } },
  { t: 'WAT: weight, altitude, temperature', s: 'The Category A mass limit', labels: ['TDP', 'TODR'], set: { mass: 3700, pa: 4000, oat: 35, fail: 0, view: 'over', pG: true, from: ['fail', -4] },
    b: `<p>Before each flight the crew reads the largest mass that still meets both climb segments. Hot and high there is less power left, so 3,700 kg is too much here and the way to VTOSS gets longer.</p>${CV('wat', 'Largest Category A mass against temperature for several pressure altitudes')}<ul><li>Limit now: <b><span data-v="wat"></span></b>. Actual: <b><span data-v="mass"></span></b>.</li><li>TODR: <b><span data-v="todr"></span></b>.</li></ul>`,
    acts: [['wat:3700,4000,35', 'Hot and high'], ['wat:3700,0,15', 'Sea level, 15 °C'], ['wat:3400,4000,35', 'Lighter: 3,400 kg']],
    x: 'WAT limits come from the climb performance. The field length and the obstacles can limit the mass even further.',
    q: { q: 'What limits a WAT-limited take-off mass?', a: ['The length of the FATO', 'The one-engine climb performance', 'The floor strength', 'The fuel tank'], c: 1, why: 'Weight, altitude and temperature limits ensure the climb gradients with one engine inoperative.' } },
  { t: 'Wind', s: 'Half the headwind, one and a half times the tailwind', labels: ['TDP', 'RTODR'], set: { fail: -1, hw: 20, view: 'side', pR: true, from: ['fail', -4] },
    b: `<p>Headwind gives airspeed for free: the TDP comes earlier and the stop is shorter. The calculation may use only part of it.</p><table class="res"><tr><td>RTODR, calm</td><td><span data-v="r0"></span></td></tr><tr><td>RTODR, planned with 10 kt (50%)</td><td><span data-v="r50"></span></td></tr><tr><td>RTODR, real 20 kt</td><td><span data-v="r100"></span></td></tr></table>`,
    acts: [['hw:0', 'Calm'], ['hw:10', '10 kt'], ['hw:20', '20 kt'], ['view:side', 'Side'], ['view:chase', 'Behind']],
    x: 'Not more than <b>50%</b> of a steady headwind of 5 kt or more, not less than <b>150%</b> of any tailwind. More credit needs precise wind measurement at the FATO.',
    q: { q: 'Reported headwind 16 kt. How much may the take-off calculation use?', a: ['16 kt', '12 kt', '8 kt', '0 kt'], c: 2, why: '50% of 16 kt is 8 kt.' } },
  { g: 'Helipads and landing' },
  { t: 'Helipad: climbing backwards', s: 'Keep the pad in sight', labels: ['TDP', 'RTODR'], set: { site: 'pad', fail: -1, view: 'side', pR: true, from: 3 },
    b: `<p>No runway, trees all around. The H145 climbs <b>up and slightly backwards</b>, so that the pad stays in view through the front window. If an engine fails before the TDP at 120 ft, it slides back down onto the pad.</p><ul><li>After the TDP: nose down, dive to VTOSS and clear the trees by 35 ft.</li><li>Smallest clearance when continuing: <b><span data-v="clrG"></span></b>.</li></ul>`,
    acts: [['fail:-1', 'Reject'], ['fail:0', 'Continue'], ['fail:none', 'Both engines'], ['view:side', 'Side'], ['view:pilot', 'Pilot']],
    x: 'Vertical and backward procedures need more power: the climb is out of ground effect, so the mass is often lower than for a clear area take-off.',
    q: { q: 'Why does the helicopter move backwards during a helipad take-off?', a: ['To use a tailwind', 'To keep the pad in sight for a rejected take-off', 'To save fuel', 'To warm the engines'], c: 1, why: 'The pad remains visible ahead and below, so that the pilot can land back on it.' } },
  { t: 'Rooftop: dropping below the deck', s: 'Elevated heliport', labels: ['TDP', 'VTOSS', 'Buildings', 'Tower'], set: { site: 'deck', fail: 0, view: 'side', pG: true, clr: true, from: ['fail', -6] },
    b: `<p>From a roof, height below the deck can be turned into speed. After a failure at the TDP the H145 dives over the edge and accelerates to VTOSS.</p><ul><li>Lowest point: <b><span data-v="hmin"></span></b> relative to the deck.</li><li>The deck edge must be cleared by <b>15 ft</b>, obstacles by <b>35 ft</b>.</li></ul>`,
    acts: [['fail:0', 'Continue'], ['fail:-1', 'Reject'], ['mass:3300', '3,300 kg'], ['mass:3750', '3,750 kg'], ['view:chase', 'Behind']],
    x: 'The drop below the take-off surface is scheduled in the flight manual (<b>drop-down height</b>). It grows with mass, altitude and temperature.',
    q: { q: 'What may a Category A take-off from an elevated heliport do after the TDP?', a: ['Touch the deck edge', 'Descend below the level of the deck while clearing obstacles', 'Turn at once at 10 ft', 'Return to the deck in every case'], c: 1, why: 'The flight path may go below the take-off surface if the deck edge and all obstacles are cleared.' } },
  { t: 'Landing decision point', s: 'LDP: land or go around', labels: ['LDP'], set: { site: 'pad', op: 'ldg', fail: -1, view: 'side', pR: true, pG: true, from: ['fail', -6] },
    b: `<p>On the approach there is a point too: the <b>LDP</b>, here 130 ft and 25 kt. An engine fails just before it, and the pilot flies a <b>balked landing</b>.</p><ul><li>Recognised before the LDP: go around <b>or</b> land.</li><li>After the LDP: <b>land</b>. Going around is no longer assured.</li></ul>`,
    acts: [['fail:-1', 'Balked landing'], ['fail:0', 'Land on one engine'], ['fail:none', 'Both engines'], ['site:pad', 'Helipad'], ['site:deck', 'Roof'], ['view:pilot', 'Pilot']],
    x: 'In the balked landing the obstacles must be cleared by <b>35 ft</b>. The landing distance of CS-29 starts at 50 ft above the surface.',
    q: { q: 'An engine failure is recognised after the LDP. The crew must', a: ['go around', 'land', 'climb to 200 ft and decide', 'shut down the other engine'], c: 1, why: 'After the LDP only the landing is assured.' } },
  { g: 'Class 2, class 3 and en route' },
  { t: 'Class 2: DPATO and exposure', s: 'A few seconds without a way out', labels: ['DPATO', 'Exposure'], set: { site: 'deck', cls: 2, fail: null, risk: true, mass: 3700, oat: 25, view: 'side', from: 0, to: ['climb', 1] },
    b: `<p>In class 2 the take-off is flown without a TDP. Until the <b>DPATO</b>, the defined point after take-off, safe continued flight on one engine is not assured. The red part is the <b>exposure time</b>.</p><ul><li>Exposure now: <b><span data-v="exp"></span></b>.</li><li>DPATO: <b><span data-v="dpato"></span></b>.</li><li>Heavier or hotter: the red part gets longer.</li></ul>`,
    acts: [['wat:3700,0,25', '3,700 kg, 25 °C'], ['wat:3800,2000,30', '2,000 ft, 30 °C'], ['tf:6', 'Fail in the red part'], ['tf:11', 'Fail after the DPATO'], ['tf:none', 'No failure']],
    x: 'Without an assured safe forced landing during the exposure time, the operator needs an <b>approval</b> with a risk assessment (CAT.POL.H.305). DPATO must be reached by <b>200 ft</b>. For the landing the point is the <b>DPBL</b>.',
    q: { q: 'What does the DPATO mark in performance class 2?', a: ['The last point for a rejected take-off', 'The point from which safe continued flight on one engine is assured', 'The top of climb', 'The point of no return'], c: 1, why: 'Before the DPATO a forced landing may be needed. From the DPATO on, the flight can continue on one engine.' } },
  { t: 'Class 3: autorotation', s: 'One engine, no second chance', labels: [], set: { cls: 3, heli: 'h125', mass: 2200, fail: 0, tf: 40, view: 'chase', from: ['fail', -3], hud: true },
    b: `<p>The engine of the H125 fails at 450 ft. <b>Collective down</b>: air from below keeps the rotor turning. Near the ground the flare turns speed into rotor energy, and the last energy cushions the landing.</p><ul><li>Rotor speed: <b><span data-v="nr"></span></b>.</li><li>Rate of descent: <b><span data-v="ws"></span></b>.</li></ul>`,
    acts: [['seek:auto,0', 'Entry'], ['seek:flare,-1', 'Flare'], ['view:chase', 'Behind'], ['view:side', 'Side'], ['view:pilot', 'Pilot']],
    x: 'Class 3 is flown only over a <b>non-hostile</b> environment (with few exceptions), by day, in sight of the surface, ceiling at least <b>600 ft</b> and visibility at least <b>800 m</b>.',
    q: { q: 'Performance class 3 operations are not allowed', a: ['with a visibility of 5 km', 'at night', 'over farmland', 'with six passengers'], c: 1, why: 'CAT.POL.H.400: not at night, not out of sight of the surface, ceiling at least 600 ft, visibility at least 800 m.' } },
  { t: 'En route on one engine', s: 'The last requirement', labels: ['2nd segment'], set: { mass: 3700, fail: 0, view: 'chase', pG: true, segs: true, from: ['go4', 8] },
    b: `<p>Climbing at 65 kt on one engine: the flight goes on. For classes 1 and 2 the route is planned for a failure at any point.</p><ul><li>At least <b>50 ft/min</b> climb at <b>1,000 ft</b> above terrain and obstacles, <b>2,000 ft</b> in mountains.</li><li>Obstacles count within <b>5 NM</b> of the track.</li><li>Or drift down with this clearance to a place where a landing is possible.</li></ul>`,
    acts: [['view:chase', 'Behind'], ['view:pilot', 'Pilot'], ['view:side', 'Side'], ['seek:go4,8', 'Again']],
    x: 'If the navigation accuracy is not met, the width grows to <b>10 NM</b>. Fuel jettison is allowed if the reserves remain.',
    q: { q: 'Which one-engine climb must be possible en route, 1,000 ft above the terrain?', a: ['50 ft/min', '100 ft/min', '150 ft/min', '0 ft/min'], c: 0, why: 'CAT.POL.H.215: at least 50 ft/min at 1,000 ft (2,000 ft in mountainous areas).' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'helikopter-leistung', open: setupLesson, act, isActive: lesActive, after: () => { lesAfter(); drawCharts(true); } }); }
const minClr = R => { const c = R && R.clear ? R.clear.filter(x => x !== null) : []; return c.length ? Math.min(...c) : null; };
function lesVal(k) {
  const H = HELI[S.heli], at = siteAt(), h = S.h, F = FL && (FL.mode === 'go' || FL.mode === 'bal') ? FL : FG, r = o => { const R = flight(flOpt(Object.assign({ fail: -1, failT: null, act: 'reject' }, o))); return R.rtodr ? mtr(R.rtodr) : ''; };
  switch (k) {
    case 'p0': return fmt(pLevel(H, at, S.mass, 0, 0)) + ' kW'; case 'p65': return fmt(pLevel(H, at, S.mass, 65 * KTM / Math.sqrt(at.sig), 0)) + ' kW'; case 'poc': return fmt(pLim(H, at, 'oc')) + ' kW';
    case 'da': return fmt(at.da) + ' ft'; case 'hige': return fmt(higeM(S.pa, S.oat)) + ' kg'; case 'hoge': return fmt(hogeM(S.pa, S.oat)) + ' kg'; case 'rate': return RTN[h.ph === 'stop' ? 'mcp' : h.rt]; case 'nr': return Math.round(h.nr) + '%';
    case 'rtodr': return FR && FR.rtodr ? mtr(FR.rtodr) : ''; case 'todr': return F && F.todr ? mtr(F.todr) : 'not reached'; case 'hmin': return F && F.hMin !== undefined ? ftm(F.hMin) : ''; case 's1': return fmt(FN.vy1) + ' ft/min'; case 's2': return fmt(FN.vy2) + ' ft/min';
    case 'clr': case 'clrG': { const c = minClr(k === 'clr' ? F : FG); return c === null ? '' : c < 0 ? 'none, collision' : ftm(c); } case 'wat': return fmt(watM(S.pa, S.oat).m) + ' kg'; case 'mass': return fmt(S.mass) + ' kg';
    case 'r0': return r({ hw: 0 }); case 'r50': return r({ hw: 10 }); case 'r100': return r({ hw: 20 }); case 'exp': return CP ? CP.exp < 0.25 ? 'none' : CP.exp.toFixed(1) + ' s' : ''; case 'dpato': return CP ? ftm(CP.D[1]) + ' and ' + Math.round(CP.D[2]) + ' kt' : ''; case 'ws': return h.w < -0.05 ? fmt(-h.w / FTM * 60) + ' ft/min' : '0 ft/min';
  } return '';
}
const LVC = {};
function lesAfter() { $$('#lessons [data-v]').forEach(e => { const n = e.dataset.v, slow = /^(r0|r50|r100|hige|hoge|da|p0|p65|poc|wat)$/.test(n), key = slow ? n + S.mass + '|' + S.pa + '|' + S.oat + S.site + S.heli : null; let v; if (slow) { if (LVC.k !== undefined && LVC[key] !== undefined) v = LVC[key]; else { LVC.k = 1; v = LVC[key] = lesVal(n); } } else v = lesVal(n); if (e.textContent !== v) e.textContent = v; }); }
const DEF = { site: 'field', op: 'to', cls: 1, heli: 'h145', mass: 3500, pa: 0, oat: 15, hw: 0, fail: 0, failT: null, act: 'auto', pN: true, pR: false, pG: false, gate: true, dist: true, clr: false, segs: false, risk: false, zoom: 0, from: 0, to: null, rate: 1, play: true };
let curSet = {};
function setupLesson(k) {
  if (k < 0) return; const s = curSet = lessonItems[k].set || {}; quizOff(); Object.assign(S, DEF); for (const n of Object.keys(DEF)) if (s[n] !== undefined) S[n] = s[n]; if (s.tf) S.failT = s.tf; document.body.classList.toggle('hud-on', !!s.hud); curFlight(); wegeSync(); startAt(t0Of()); go(s.view || 'over'); syncUi();
}
// Knöpfe: «fail:-1|0|none», «tf:s|none» (Ausfall zu dieser Zeit), «cls:1..3», «site:…», «mass:kg», «atm:ft,°C», «hot:ft,°C», «wat:kg,ft,°C», «hw:kt», «paths:1», «seek:Phase,s», «view:…»
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v, again = () => { curFlight(); wegeSync(); startAt(t0Of()); S.play = true; go(S.view); syncUi(); };
  if (k === 'view') { go(v); syncUi(); return; }
  if (k === 'seek') { const [p, d] = v.split(','); S.from = [p, +d]; if (p !== 'dp') S.to = curSet.to || null; again(); return; }
  if (k === 'fail') { S.fail = v === 'none' ? null : n; S.failT = null; S.act = 'auto'; if (curSet.pR || curSet.pG) { S.pR = v === '-1' ? S.op === 'to' : v === '0' ? S.op === 'ldg' : false; S.pG = v === '0' ? S.op === 'to' : v === '-1' ? S.op === 'ldg' : false; if (S.op === 'ldg' && v !== 'none') S.pR = S.pG = true; } S.from = v === 'none' ? (S.op === 'ldg' ? ['dp', -8] : 0) : ['fail', S.site === 'field' ? -4 : -6]; }
  else if (k === 'tf') { S.failT = v === 'none' ? null : n; S.fail = v === 'none' ? null : S.fail; S.from = v === 'none' ? 0 : ['fail', -4]; S.to = v === 'none' ? curSet.to || null : null; }
  else if (k === 'cls') { S.cls = n; S.heli = n === 3 ? 'h125' : 'h145'; S.site = n === 3 ? 'field' : 'deck'; S.mass = n === 3 ? 2200 : 3500; S.risk = n === 2; S.fail = n === 2 ? null : 0; S.failT = n === 3 ? 40 : n === 2 ? 6 : null; S.from = ['fail', n === 1 ? -7 : -4]; }
  else if (k === 'site') { S.site = v; S.from = ['fail', v === 'field' ? -4 : -6]; }
  else if (k === 'mass') { S.mass = n; if (S.fail !== null) S.from = curSet.from || S.from; }
  else if (k === 'atm' || k === 'hot') [S.pa, S.oat] = v.split(',').map(Number); else if (k === 'wat') { [S.mass, S.pa, S.oat] = v.split(',').map(Number); if (curSet.risk) { S.failT = null; S.fail = null; S.from = 0; S.to = curSet.to; } }
  else if (k === 'hw') S.hw = n; else if (k === 'paths') S.pR = S.pG = true;
  again();
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v, L = () => v.split(',').map(Number);
  switch (k) {
    case 'view': return S.view === v; case 'fail': return S.failT === null && (v === 'none' ? S.fail === null : S.fail === n); case 'tf': return v === 'none' ? S.failT === null : S.failT === n; case 'cls': return S.cls === n; case 'site': return S.site === v; case 'mass': return S.mass === n;
    case 'atm': case 'hot': return S.pa === L()[0] && S.oat === L()[1]; case 'wat': return S.mass === L()[0] && S.pa === L()[1] && S.oat === L()[2]; case 'hw': return S.hw === n; case 'paths': return S.pR && S.pG; case 'seek': return Array.isArray(S.from) && S.from.join() === v;
  } return false;
}
