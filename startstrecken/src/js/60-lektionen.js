// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Teil, Lage, Bedingungen, Zeit und Ansicht ein.
// Inhalt nach den EASA-Lernzielen 032.01.02 (angegebene Strecken), 032.04.01 (Start Klasse A), 032.04.06 (Landung Klasse A),
// CS-25.105–.125 und Part-CAT (CAT.POL.A.205–.235); gleich wie die ATPLReady-Lektionen in content/atpl/lessons/032.json.
const LESSONS = [
  { g: 'The runway' },
  { t: 'TORA, TODA and ASDA', s: 'What the runway offers for the take-off',
    set: { mode: 'to', sc: 'aeo', view: 'over', t: 0, play: 0 },
    b: `<p>The aerodrome publishes <b>declared distances</b> for each runway direction. They are what the aircraft may use, and the performance calculation compares them with what it needs.</p>
<ul><li><b>TORA</b> (take-off run available): the runway length for the take-off run, here 2,200 m.</li><li><b>ASDA</b> (accelerate-stop distance available) = TORA + stopway: 2,400 m.</li><li><b>TODA</b> (take-off distance available) = TORA + clearway: 2,500 m.</li><li>Without stopway and clearway, TORA = ASDA = TODA.</li></ul>`,
    acts: [['view:over', 'Whole runway'], ['view:end', 'Runway end'], ['tab:to', 'See the numbers']],
    x: 'ASDA = TORA + stopway. TODA = TORA + clearway. The clearway that counts in the TODA may not be longer than half the TORA.',
    q: { q: 'TORA 2,200 m, stopway 200 m, clearway 300 m. What is the TODA?', a: ['2,500 m', '2,400 m', '2,700 m', '2,200 m'], c: 0, why: 'TODA = TORA + clearway = 2,200 + 300 m. The stopway counts only in the ASDA (2,400 m).' } },
  { t: 'Stopway and clearway', s: 'One is for stopping, the other for climbing',
    set: { mode: 'to', sc: 'aeo', view: 'end', t: 0, play: 0 },
    b: `<p>Both lie beyond the end of the runway, but they are made for different jobs.</p>
<ul><li><b>Stopway</b> (yellow chevrons): at least as wide as the runway and strong enough to carry the aircraft in a <b>rejected take-off</b>. Not for taxiing, take-off or landing. It lengthens the ASDA.</li><li><b>Clearway</b> (green): an area under the control of the authority, at least 152 m (500 ft) wide, with <b>nothing sticking out above a plane rising at 1.25 %</b>. It need not carry the aircraft: the aircraft flies over it to 35 ft. It lengthens the TODA.</li><li>The red lights mark the end of the runway and of the stopway; the edge lights along the stopway are red too.</li></ul>`,
    acts: [['view:end', 'Look at the runway end'], ['sc:stop', 'A stop uses the stopway'], ['sc:go', 'A continued take-off uses the clearway']],
    x: 'Stopway: for the rejected take-off, counts in the ASDA. Clearway: obstacle-free plane of 1.25 %, at least 152 m wide, counts in the TODA, need not be paved.',
    q: { q: 'Which of these must be able to support the aircraft in a rejected take-off?', a: ['The stopway', 'The clearway', 'Both', 'Neither: only the runway'], c: 0, why: 'The stopway is prepared for stopping. The clearway is only an obstacle-free area to fly over.' } },
  { t: 'Displaced threshold and LDA', s: 'Shorter for landing, not for take-off',
    set: { mode: 'ldg', ld: 'demo', view: 'thr', t: 0, play: 1 },
    b: `<p>The threshold of runway 27 is <b>displaced by 250 m</b>: white arrows lead to a white bar, the green threshold lights and the wing bars.</p>
<ul><li>The <b>LDA</b> (landing distance available) starts at the threshold: 2,200 − 250 = <b>1,950 m</b>.</li><li>Before the threshold the aircraft may taxi, line up and start its take-off run, but not touch down. The take-off can use the full TORA.</li><li>A threshold is displaced for example because of an obstacle under the approach or a weak piece of runway.</li></ul>`,
    acts: [['view:thr', 'At the threshold'], ['view:side', 'From the side'], ['tab:ldg', 'Landing numbers']],
    x: 'A displaced threshold shortens the LDA, not the TORA. The arrows before it mean: usable for take-off and roll-out, not for landing.',
    q: { q: 'Runway 2,200 m with a threshold displaced by 250 m. What is the LDA?', a: ['1,950 m', '2,200 m', '2,450 m', '1,700 m'], c: 0, why: 'The landing distance is counted from the displaced threshold: 2,200 − 250 = 1,950 m.' } },

  { g: 'The speeds' },
  { t: 'VMCG: keep it on the runway', s: 'Minimum control speed on the ground',
    set: { mode: 'to', sc: 'vmcg', view: 'chase', t: 12, play: 1 },
    b: `<p>When an engine fails on the take-off run, the other one yaws the aircraft towards the dead side. The pilot holds it with the <b>rudder</b>.</p>
<ul><li><b>V<sub>MCG</sub></b>: the lowest speed at which, after a sudden failure of the critical engine, the aircraft can be kept within <b>30 ft</b> of the centreline with aerodynamic controls only (no nose-wheel steering).</li><li>Here the engine fails at ${P.AC.vmcg - 14} kt, well below V<sub>MCG</sub> (${P.AC.vmcg} kt): the rudder is too weak and the aircraft drifts off the centreline.</li><li><b>V<sub>MCA</sub></b> is the same in the air: heading held with at most 5° of bank towards the live engine.</li></ul>`,
    acts: [['view:chase', 'From behind'], ['view:over', 'From above'], ['sc:go', 'Compare: failure at V1']],
    x: 'VMCG: on the ground, rudder only, within 30 ft of the centreline. V1 may never be below VMCG. VMCA ≤ 1.13 VSR and V2 ≥ 1.10 VMCA.',
    q: { q: 'Which controls may be used to show VMCG?', a: ['Only the aerodynamic controls', 'Rudder and nose-wheel steering', 'Differential braking', 'Rudder and reduced thrust on the live engine'], c: 0, why: 'VMCG is found with the aerodynamic controls only, so that it also holds on a slippery runway.' } },
  { t: 'VEF and V1: go or stop', s: 'The decision speed',
    set: { mode: 'to', sc: 'go', view: 'chase', t: 20, play: 1 },
    b: `<p><b>V<sub>EF</sub></b> is the speed at which the engine is assumed to fail. The crew needs about one second to notice it: the aircraft keeps accelerating to <b>V1</b>.</p>
<ul><li><b>V1</b> is the highest speed at which the crew takes the first action to stop, and the lowest speed from which it can continue with one engine and still reach 35 ft within the TODA.</li><li>Failure <b>before</b> V1: stop. Failure <b>at or after</b> V1: continue.</li><li>Limits: V<sub>MCG</sub> ≤ V1 ≤ V<sub>R</sub>, and V1 ≤ V<sub>MBE</sub> (the brakes must be able to stop the aircraft).</li></ul>`,
    acts: [['sc:go', 'Failure at V1: go'], ['sc:stop', 'Failure before V1: stop'], ['view:cockpit', 'From the nose']],
    x: 'VEF ≥ VMCG; V1 = VEF + speed gained in the recognition time. VMCG ≤ V1 ≤ VR, V1 ≤ VMBE. The first action to stop is taken at V1 at the latest.',
    q: { q: 'Which statement about V1 is correct?', a: ['V1 must not be greater than VR', 'V1 must not be less than V2', 'V1 must be greater than VMBE', 'V1 must be less than VMCG'], c: 0, why: 'V1 lies between VMCG and VR and must not exceed VMBE.' } },
  { t: 'VR, VLOF and V2', s: 'Rotate, lift off, safe at 35 ft',
    set: { mode: 'to', sc: 'go', view: 'side', t: 30, play: 1 },
    b: `<p>At <b>V<sub>R</sub></b> the pilot rotates at about 3° per second. The aircraft lifts off at <b>V<sub>LOF</sub></b> and must reach the <b>take-off safety speed V2</b> by 35 ft above the runway, even with one engine.</p>
<ul><li>V<sub>R</sub> ≥ V1 and ≥ 1.05 V<sub>MCA</sub>. It is set so that V2 is reached at 35 ft with an engine failed.</li><li>V2 ≥ 1.13 V<sub>SR</sub> and ≥ 1.10 V<sub>MCA</sub> (jets). With one engine the crew flies V2 until the acceleration height.</li><li>Rotating too early or too fast risks a <b>tail strike</b>; late or slow rotation makes the distance longer. V<sub>MU</sub> is the lowest speed at which the aircraft can lift off at all.</li></ul>`,
    acts: [['view:side', 'From the side'], ['sc:aeo', 'All engines'], ['tab:to', 'All speeds']],
    x: 'V2 ≥ 1.13 VSR and ≥ 1.10 VMCA; VR ≥ 1.05 VMCA and ≥ V1. V2 is reached at the screen height of 35 ft with one engine inoperative.',
    q: { q: 'For a jet, V2 must be at least …', a: ['1.13 VSR and 1.10 VMCA', '1.2 VSR and 1.05 VMCA', '1.23 VSR', '1.10 VSR and 1.13 VMCA'], c: 0, why: 'CS-25: V2MIN is the greater of 1.13 VSR and 1.10 VMCA for turbojets.' } },

  { g: 'Take-off distances' },
  { t: 'All engines: plus 15 %', s: 'The normal take-off is checked too',
    set: { mode: 'to', sc: 'aeo', view: 'side', t: 26, play: 1 },
    b: `<p>With all engines the aircraft reaches 35 ft much earlier. The rules still check it, with a margin: the <b>all-engines distance to 35 ft × 1.15</b> must fit the TODA.</p>
<ul><li>Take-off distance (TOD) on a dry runway = the greater of the engine-out distance to 35 ft and 115 % of the all-engines distance to 35 ft.</li><li>With a clearway there is also a <b>take-off run</b> (TOR): to the point halfway between lift-off and 35 ft. It must fit the TORA.</li><li>For a twin the engine-out distance is usually the longer one.</li></ul>`,
    acts: [['sc:aeo', 'All engines'], ['sc:go', 'One engine'], ['tab:to', 'Required and available']],
    x: 'TOD = greater of (one engine inoperative to 35 ft) and (1.15 × all engines to 35 ft). TOR with clearway: to the midpoint between VLOF and 35 ft, ×1.15 for all engines.',
    q: { q: 'All engines, the aircraft reaches 35 ft after 1,800 m. What TOD does this case require?', a: ['2,070 m', '1,800 m', '1,980 m', '2,160 m'], c: 0, why: 'The all-engines case is factored by 1.15: 1,800 × 1.15 = 2,070 m.' } },
  { t: 'Engine failure: continue to 35 ft', s: 'The clearway is used to climb',
    set: { mode: 'to', sc: 'go', view: 'side', t: 24, play: 1 },
    b: `<p>The engine fails one second before V1. The crew continues: rudder to hold the centreline, rotate at V<sub>R</sub>, lift off, and climb to 35 ft at V2.</p>
<ul><li>With one engine the aircraft accelerates slowly; the last part of the climb to 35 ft happens over the clearway.</li><li>The <b>screen height</b> (the gate) is 35 ft on a dry runway and <b>15 ft on a wet runway</b> for this case.</li><li>The green gate shows where the take-off distance ends; it must lie within the TODA.</li></ul>`,
    acts: [['view:side', 'From the side'], ['view:end', 'Over the clearway'], ['view:chase', 'From behind']],
    x: 'Screen height: 35 ft for Class A on a dry runway; 15 ft in the engine-out case on a wet runway. The clearway may be used to reach it.',
    q: { q: 'What is the screen height for a Class A jet with an engine failure on a wet runway?', a: ['15 ft', '35 ft', '50 ft', '0 ft: lift-off'], c: 0, why: 'On a wet runway the engine-out take-off distance ends at 15 ft instead of 35 ft.' } },
  { t: 'The rejected take-off', s: 'Accelerate-stop distance',
    set: { mode: 'to', sc: 'stop', view: 'chase', t: 20, play: 1 },
    b: `<p>The engine fails before V1. At V1 the crew takes the first action: thrust levers to idle, maximum braking, spoilers.</p>
<ul><li>The <b>accelerate-stop distance</b> (ASD) is: accelerate to V<sub>EF</sub>, one more second to V1, stop, and add the distance flown in <b>2 seconds at V1</b> as a margin.</li><li>It is worked out for the engine failure and for a stop with all engines; the longer counts. It must fit the <b>ASDA</b>.</li><li>Reverse thrust is <b>not</b> credited on a dry runway, only on wet and contaminated runways.</li></ul>`,
    acts: [['sc:stop', 'Play the stop'], ['view:cockpit', 'From the nose'], ['view:end', 'At the stopway']],
    x: 'ASD = distance to VEF + to V1 + stopping distance + 2 s at V1. Reverse thrust: no credit on a dry runway. The ASD must not exceed the ASDA.',
    q: { q: 'What margin is added to the accelerate-stop distance?', a: ['The distance covered in 2 seconds at V1', '15 % of the distance', '2 seconds at VR', '35 ft'], c: 0, why: 'CS-25 adds a distance equal to 2 seconds at V1 to the accelerate-stop distance.' } },
  { t: 'Why never stop after V1', s: 'The runway is not long enough',
    set: { mode: 'to', sc: 'late', view: 'over', t: 26, play: 1 },
    b: `<p>Here the engine fails just after V1 and the crew stops anyway. The calculation does not cover this: the aircraft runs off the end of the stopway.</p>
<ul><li>V1 is chosen so that the stop just fits the ASDA when the crew acts <b>at</b> V1. Every knot more needs a lot more runway, because the stopping distance grows with the square of the speed.</li><li>After V1 the crew continues the take-off, even if it does not feel right. The aircraft can fly with one engine.</li></ul>`,
    acts: [['view:end', 'At the runway end'], ['sc:go', 'Compare: continue'], ['tab:to', 'Distances']],
    x: 'Failure after V1: continue. The ASD assumes the first action at V1; a stop from a higher speed will not fit the ASDA.',
    q: { q: 'An engine fails at V1 + 5 kt. What should the crew do?', a: ['Continue the take-off', 'Stop at once with maximum braking', 'Stop and use reverse thrust', 'Reduce thrust on the live engine'], c: 0, why: 'Above V1 the stop is no longer covered by the ASDA; the take-off is continued.' } },
  { t: 'Balanced field and the V1 range', s: 'Moving V1 up and down',
    set: { mode: 'to', sc: 'go', view: 'over', t: 0, play: 0, tab: 'to' },
    b: `<p>Open the chart <b>V1</b> on the Take-off tab. Raising V1 shortens the continued take-off (more speed before the failure) but lengthens the stop.</p>
<ul><li>Where the two lines cross is the <b>balanced V1</b>: TOD needed = ASD needed, the <b>balanced field length</b>.</li><li>Below the field-limited mass there is a <b>range</b> of V1 (green) in which both fit. A lower V1 makes a stop gentler, useful on a wet runway; a higher V1 gives more margin when continuing.</li><li>A long stopway allows a higher V1, a long clearway a lower one, but never below V<sub>MCG</sub>.</li></ul>`,
    acts: [['v1:lo', 'Lowest V1'], ['v1:bal', 'Balanced V1'], ['v1:hi', 'Highest V1'], ['c:heavy', 'Heavier: the range shrinks']],
    x: 'Higher V1: TODR shorter, ASDR longer. Balanced V1: TODR = ASDR. Extra stopway → higher V1 possible; extra clearway → lower V1 possible.',
    q: { q: 'What happens to the accelerate-stop distance when V1 is raised at the same mass?', a: ['It increases', 'It decreases', 'It does not change', 'It becomes equal to the TODA'], c: 0, why: 'A higher V1 means accelerating longer and stopping from a higher speed: the ASD grows.' } },
  { t: 'Wet runway', s: '15 ft, lower V1, reverse credited',
    set: { mode: 'to', sc: 'stop', view: 'chase', t: 20, play: 1, c: { wet: true } },
    b: `<p>On a wet runway the brakes stop the aircraft much less well. To keep the stop inside the ASDA, <b>V1 is lowered</b>.</p>
<ul><li>In return, the continued take-off with one engine may end at <b>15 ft</b> instead of 35 ft.</li><li>Reverse thrust may be credited in the accelerate-stop distance on wet and contaminated runways.</li><li>Wet: water up to 3 mm. More than that (or slush, snow, ice) over more than 25 % of the runway: <b>contaminated</b>, with its own, much longer distances.</li></ul>`,
    acts: [['c:dry', 'Dry'], ['c:wet', 'Wet'], ['sc:go', 'Continue on a wet runway']],
    x: 'Wet runway: lower V1, screen height 15 ft for the engine-out case, reverse thrust may be credited in the ASD. V1 may still not be below VMCG.',
    q: { q: 'Compared with a dry runway, what is done on a wet runway to keep the stop within the ASDA?', a: ['V1 is reduced', 'V1 is increased', 'V2 is reduced', 'The screen height is raised to 50 ft'], c: 0, why: 'Less braking friction means a lower V1, so that the stop starts earlier. The continued case may then end at 15 ft.' } },
  { t: 'What makes the take-off longer', s: 'Mass, heat, height, wind and slope',
    set: { mode: 'to', sc: 'go', view: 'over', t: 0, play: 0, tab: 'to' },
    b: `<p>Change the conditions on the Take-off tab and watch the bars.</p>
<ul><li><b>Mass</b>: higher speeds and less acceleration. The distance grows faster than the mass.</li><li><b>Temperature and elevation</b>: thinner air: same IAS means more TAS and ground speed, and less thrust above the flat-rating temperature.</li><li><b>Wind</b>: headwind helps, tailwind hurts. Only <b>50 % of a headwind</b> may be counted, but <b>150 % of a tailwind</b>.</li><li><b>Slope</b>: uphill lengthens the take-off, downhill lengthens the stop.</li></ul>`,
    acts: [['c:heavy', 'Maximum mass'], ['c:hot', '35 °C'], ['c:tail', '10 kt tailwind'], ['c:up', '1 % uphill'], ['c:std', 'Standard day']],
    x: 'Higher mass, temperature, pressure altitude, tailwind and upslope lengthen the take-off. Wind: 50 % of headwind, 150 % of tailwind.',
    q: { q: 'Which factors may be used for the reported wind in the take-off calculation?', a: ['Not more than 50 % of the headwind, not less than 150 % of the tailwind', '100 % of both', '150 % of the headwind, 50 % of the tailwind', 'Only the tailwind is used'], c: 0, why: 'Part-CAT: not more than 50 % of a headwind and not less than 150 % of a tailwind (the chart data already contain these factors).' } },
  { t: 'More flap: shorter run, poorer climb', s: 'The flap setting is a choice',
    set: { mode: 'to', sc: 'go', view: 'over', t: 0, play: 0, c: { flap: 4 }, tab: 'to' },
    b: `<p>More flap gives more lift: lower V-speeds and a shorter take-off run. But it also gives more drag, so the aircraft climbs worse once airborne.</p>
<ul><li>Short runway, no obstacle: more flap helps.</li><li>Long runway, high obstacle or hot and high: less flap gives the better climb gradient.</li><li>Try Flap 1 and Flap 4 here and on the Climb tab.</li></ul>`,
    acts: [['c:flap1', 'Flap 1'], ['c:flap4', 'Flap 4'], ['tab:climb', 'See the climb']],
    x: 'Larger take-off flap: shorter field length, lower speeds, but lower climb gradient (climb and obstacle limits worse).',
    q: { q: 'A larger take-off flap setting gives …', a: ['A shorter take-off distance and a lower climb gradient', 'A longer take-off distance and a better climb gradient', 'Higher V-speeds', 'No change of the climb gradient'], c: 0, why: 'More flap lowers the speeds and the distance but adds drag, so the climb gradient falls.' } },

  { g: 'Climb after take-off' },
  { t: 'The four segments', s: 'From 35 ft to 1,500 ft with one engine',
    set: { mode: 'climb', cl: 'oei', view: 'over', t: 30, play: 1 },
    b: `<p>The take-off flight path starts at 35 ft and ends at 1,500 ft (or when the aircraft is clean). With one engine it has four parts.</p>
<ul><li><b>1st segment</b>: gear retracting, V2, take-off thrust. Gradient positive (twin).</li><li><b>2nd segment</b>: gear up, take-off flap, V2. At least <b>2.4 %</b> for a twin (2.7 % three, 3.0 % four engines). Usually the limiting one.</li><li><b>3rd segment</b>: at the acceleration height (at least 400 ft) the aircraft flies level, accelerates and retracts the flaps.</li><li><b>Final segment</b>: clean, V<sub>FTO</sub> (≥ 1.18 V<sub>SR</sub>), maximum continuous thrust; at least 1.2 % (twin).</li></ul>`,
    acts: [['view:over', 'Whole path'], ['view:side', 'From the side'], ['view:chase', 'Behind the aircraft'], ['tab:climb', 'Gradients']],
    x: 'Twin minimum gross gradients: 1st segment positive, 2nd 2.4 %, final 1.2 %. 3rd segment: level acceleration from at least 400 ft. Take-off thrust limit 5 min (10 min if approved).',
    q: { q: 'Which segment usually limits the take-off mass of a twin with one engine inoperative?', a: ['The 2nd segment (2.4 %)', 'The 1st segment', 'The 3rd segment', 'The final segment (1.2 %)'], c: 0, why: 'In the 2nd segment the gear is up but the flaps are still out at V2: the required 2.4 % is often the hardest to meet.' } },
  { t: 'Gross, net and the 35 ft', s: 'Obstacles are checked on the net path',
    set: { mode: 'climb', cl: 'oei', view: 'mast', t: 90, play: 1, net: 1 },
    b: `<p>The <b>gross</b> path (blue) is what an average aircraft does. For obstacles the rules use the <b>net</b> path (red, dashed): the gradient reduced by <b>0.8 %</b> for a twin (0.9 % three, 1.0 % four engines).</p>
<ul><li>The net path must clear every obstacle by at least <b>35 ft</b> vertically.</li><li>In a turn with more than 15° of bank: 50 ft.</li><li>Here the mast stands 6 km from the start, 260 ft above the runway.</li></ul>`,
    acts: [['net:1', 'Net path on'], ['net:0', 'Only gross'], ['c:heavy', 'Maximum mass'], ['c:std', 'Standard day']],
    x: 'Net gradient = gross gradient − 0.8 % (twin). The net flight path must clear obstacles by 35 ft (50 ft with more than 15° bank). Gross 3.1 % → net 2.3 %.',
    q: { q: 'A twin has a gross gradient of 3.1 % in the 2nd segment. What net gradient is used for obstacle clearance?', a: ['2.3 %', '3.9 %', '2.4 %', '3.1 %'], c: 0, why: 'For a twin the net gradient is 0.8 % less than the gross gradient: 3.1 − 0.8 = 2.3 %.' } },
  { t: 'The obstacle domain', s: 'Which obstacles count',
    set: { mode: 'climb', cl: 'oei', view: 'dom', t: 40, play: 1, dom: 1 },
    b: `<p>Not every obstacle in the country counts, only those in a <b>domain</b> along the departure path.</p>
<ul><li>It starts at the end of the TODA with a half-width of 60 m plus half the wingspan (for wingspans below 60 m; otherwise 90 m).</li><li>It widens by <b>12.5 %</b> of the distance on each side (0.125 D).</li><li>Maximum half-width 300 m when the track does not change by more than 15° and the crew can navigate accurately, otherwise 600 m (900 m in turns without such guidance).</li></ul>`,
    acts: [['view:dom', 'From above'], ['dom:1', 'Domain on'], ['dom:0', 'Domain off']],
    x: 'Obstacle domain: half-width 60 m + ½ wingspan (or 90 m) + 0.125 D, up to 300 m or 600 m. Obstacles inside it must be cleared by 35 ft by the net flight path.',
    q: { q: 'By how much does the obstacle domain widen with the distance D from the end of the TODA?', a: ['0.125 × D on each side', '0.25 × D on each side', '15° on each side', 'It does not widen'], c: 0, why: 'The half-width grows by 0.125 D (12.5 %) up to the maximum of 300 m or 600 m.' } },
  { t: 'Climb and obstacle limits', s: 'When the climb limits the mass',
    set: { mode: 'climb', cl: 'oei', view: 'mast', t: 90, play: 1, c: { m: 61500, oat: 30 } },
    b: `<p>At maximum mass and 30 °C the second-segment gradient falls and the net path no longer clears the mast by 35 ft.</p>
<ul><li>The <b>climb limit</b> (2.4 %) does not depend on wind or runway, only on mass, temperature, pressure altitude, flap and bleeds.</li><li>The <b>obstacle limit</b> depends on the obstacles and also on the wind.</li><li>The allowed take-off mass is the <b>lowest</b> of the field length, climb, obstacle, tyre speed, brake energy and structural limits.</li></ul>`,
    acts: [['c:std', 'Standard day'], ['c:hot', '35 °C'], ['c:flap1', 'Flap 1'], ['tab:climb', 'Gradients']],
    x: 'Performance-limited take-off mass = lowest of field-length, climb, obstacle, tyre-speed, brake-energy limit and the structural MTOM. Higher temperature lowers the climb-limited mass.',
    q: { q: 'Which of these has no effect on the climb-limited take-off mass?', a: ['Wind', 'Temperature', 'Pressure altitude', 'Flap setting'], c: 0, why: 'The climb gradient is measured in the air mass, so wind does not change it. It does change the obstacle limit.' } },

  { g: 'Landing' },
  { t: 'Landing distance: 60 % and 115 %', s: 'Large margins for dispatch',
    set: { mode: 'ldg', ld: 'demo', view: 'side', t: 0, play: 1 },
    b: `<p>The <b>demonstrated</b> landing distance runs from <b>50 ft over the threshold</b> to a full stop, at V<sub>REF</sub>, with maximum manual braking and no reverse thrust on a dry runway.</p>
<ul><li>For dispatch a jet may use only <b>60 %</b> of the LDA (a turboprop 70 %): LDA ≥ demonstrated ÷ 0.6.</li><li>If the runway may be wet at arrival: a further <b>× 1.15</b>.</li><li>Example: demonstrated 1,500 m → dry 2,500 m, wet 2,875 m required.</li></ul>`,
    acts: [['view:side', 'From the side'], ['c:lwet', 'Wet runway'], ['c:ldry', 'Dry runway'], ['tab:ldg', 'Required and available']],
    x: 'Jet: required LDA = demonstrated landing distance ÷ 0.6 (turboprop ÷ 0.7). Wet: × 1.15. Demonstrated from 50 ft, maximum braking, no reverse.',
    q: { q: 'A jet has a demonstrated landing distance of 1,200 m. What LDA is required for a dry runway?', a: ['2,000 m', '1,380 m', '1,714 m', '2,300 m'], c: 0, why: 'Dry: 1,200 ÷ 0.6 = 2,000 m. (For a turboprop: ÷ 0.7 = 1,714 m.)' } },
  { t: 'The everyday landing', s: 'Autobrake and reverse',
    set: { mode: 'ldg', ld: 'line', view: 'chase', t: 0, play: 1 },
    b: `<p>In daily flying the crew lands with <b>autobrake</b> on a medium setting and <b>reverse thrust</b>. That is gentler for passengers and brakes than the demonstration.</p>
<ul><li>The aircraft uses more runway than in the demonstration, but much less than the 60 % margin allows.</li><li>Before landing the crew checks the distance again with the actual runway condition.</li><li>Reverse thrust works best at high speed, when the brakes are least effective.</li></ul>`,
    acts: [['ld:line', 'Everyday landing'], ['ld:demo', 'Demonstration'], ['view:cockpit', 'From the nose']],
    x: 'The demonstrated distance uses maximum manual braking without reverse. Autobrake at a low setting uses more runway; the dispatch margin (÷ 0.6) covers this.',
    q: { q: 'Which is NOT part of how the demonstrated landing distance is measured?', a: ['Reverse thrust', 'Crossing the threshold at 50 ft', 'Speed VREF', 'Full stop on a dry runway'], c: 0, why: 'The certified landing distance is shown without reverse thrust; it is only an extra margin.' } },
  { t: 'VREF and what changes the landing', s: '1.23 VSR0, wind, slope, height',
    set: { mode: 'ldg', ld: 'demo', view: 'thr', t: 0, play: 1 },
    b: `<p>The aircraft crosses the threshold at <b>V<sub>REF</sub></b>: at least <b>1.23 V<sub>SR0</sub></b> (reference stall speed with landing flap) and not below V<sub>MCL</sub>.</p>
<ul><li>V<sub>REF</sub> grows with the square root of the mass: heavier means faster and longer.</li><li>Tailwind, downhill slope, high temperature and high elevation lengthen the landing (more ground speed for the same IAS).</li><li>Headwind and uphill help. Again 50 % of the headwind, 150 % of the tailwind.</li></ul>`,
    acts: [['c:lheavy', 'Maximum landing mass'], ['c:ltail', '10 kt tailwind'], ['c:lstd', 'Back to normal']],
    x: 'VREF ≥ 1.23 VSR0 and ≥ VMCL. VREF ∝ √mass. Tailwind, downslope, high and hot lengthen the landing distance.',
    q: { q: 'VSR0 is 108 kt. What is the lowest VREF?', a: ['133 kt', '122 kt', '130 kt', '141 kt'], c: 0, why: 'VREF ≥ 1.23 × VSR0 = 1.23 × 108 ≈ 133 kt.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let curLes = -1;
function buildLessons() {
  let i = 0;
  $('#lessons').innerHTML = LESSONS.map(l => l.g ? `<p class="lgrp">${l.g}</p>` : (() => { const k = i++; return `<div class="lc" data-l="${k}"><button type="button" aria-expanded="false"><span class="n">${k + 1}</span><span><b>${l.t}</b><small>${l.s}</small></span></button><div class="lb">${l.b}${l.acts ? `<div class="acts">${l.acts.map(([v, n]) => `<button type="button" class="btn" data-go="${v}">${n}</button>`).join('')}</div>` : ''}${l.x ? `<div class="ar-exam"><b>Exam tip</b> ${l.x}</div>` : ''}${l.q ? `<div class="quiz"><p class="q">${l.q.q}</p>${l.q.a.map((a, j) => `<button type="button" data-j="${j}">${a}</button>`).join('')}<p class="why"></p></div>` : ''}</div></div>`; })()).join('');
  $$('.lc>button').forEach(b => b.addEventListener('click', () => { const k = +b.parentNode.dataset.l; openLesson(curLes === k ? -1 : k); }));
  $$('.lc [data-go]').forEach(b => b.addEventListener('click', () => act(b.dataset.go)));
  // Antworten gemischt anzeigen (die richtige ist im Text immer die erste)
  $$('.quiz').forEach((q, qi) => { const Q = lessonItems[+q.closest('.lc').dataset.l].q, bs = [...q.querySelectorAll('button')], why = q.querySelector('.why'), rot = (qi * 3 + 1) % bs.length;
    bs.slice(rot).concat(bs.slice(0, rot)).forEach(b => q.insertBefore(b, why));
    bs.forEach(b => b.addEventListener('click', () => { const j = +b.dataset.j;
      bs.forEach(x => { x.disabled = true; const jj = +x.dataset.j; if (jj === Q.c) x.classList.add('ok'); else if (jj === j) x.classList.add('bad'); });
      q.querySelector('.why').innerHTML = (j === Q.c ? '<b>Right.</b> ' : '<b>Not quite.</b> ') + Q.why; })); });
}
function openLesson(k) {
  curLes = k;
  $$('.lc').forEach(c => { const on = +c.dataset.l === k; c.classList.toggle('on', on); c.querySelector('button').setAttribute('aria-expanded', on); });
  if (k < 0) return;
  const s = lessonItems[k].set || {};
  stdDay();
  if (s.c) Object.assign(S.c, s.c);
  for (const n of ['sc', 'v1', 'cl', 'ld']) if (s[n] !== undefined) S[n] = s[n];
  if (s.net !== undefined) S.net = !!s.net; if (s.dom !== undefined) S.dom = !!s.dom;
  setMode(s.mode, s.t || 0, s.view || 'over');
  S.play = s.play !== 0; syncUi();
  if (s.tab) Rahmen.show(s.tab, false), Rahmen.show('lessons', false);
  const card = document.querySelector(`.lc[data-l="${k}"]`);
  if (card) requestAnimationFrame(() => card.scrollIntoView({ block: matchMedia('(max-width:820px)').matches ? 'start' : 'nearest', behavior: 'smooth' }));
}
function stdDay() { const m = S.c.accFt; S.c = P.defaults(); S.c.m = 58000; S.c.accFt = m || 1000; S.lm = 50000; S.lwind = 0; S.lwet = false; S.v1 = 'bal'; S.net = true; S.dom = true; }
// Knöpfe in den Lektionen
function act(g) {
  const [k, v] = g.split(':');
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); return; }
  if (k === 't') { setTime(+v); S.play = true; syncUi(); return; }
  const md = S.mode;
  if (k === 'sc') { S.sc = v; setMode('to', 0, md === 'to' ? S.view : 'chase'); }
  else if (k === 'v1') { S.v1 = v; setMode('to', md === 'to' ? 0 : 0, md === 'to' ? S.view : 'over'); }
  else if (k === 'cl') { S.cl = v; setMode('climb', 0, md === 'climb' ? S.view : 'over'); }
  else if (k === 'ld') { S.ld = v; setMode('ldg', 0, md === 'ldg' ? S.view : 'side'); }
  else if (k === 'net') { S.net = v === '1'; recompute(); }
  else if (k === 'dom') { S.dom = v === '1'; recompute(); }
  else if (k === 'c') {
    const C0 = { std: () => stdDay(), hot: () => { S.c.oat = 35; }, heavy: () => { S.c.m = 61500; }, tail: () => { S.c.wind = -10; }, head: () => { S.c.wind = 20; }, up: () => { S.c.slope = 1; }, down: () => { S.c.slope = -1; },
      wet: () => { S.c.wet = true; }, dry: () => { S.c.wet = false; }, flap1: () => { S.c.flap = 1; }, flap4: () => { S.c.flap = 4; },
      lwet: () => { S.lwet = true; }, ldry: () => { S.lwet = false; }, lheavy: () => { S.lm = 54000; }, ltail: () => { S.lwind = -10; }, lstd: () => { S.lm = 50000; S.lwind = 0; S.lwet = false; } };
    (C0[v] || (() => {}))();
    setMode(md, 0, S.view);
  }
  S.play = true; syncUi();
}
