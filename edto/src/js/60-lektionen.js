// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Teil, Flughäfen, Wind und Ansicht ein.
// Inhalt nach EASA-Lernzielen 033 (Flight planning and monitoring: ETOPS/EDTO, critical point and point of no return, fuel policy),
// 061.05 (General navigation: point of equal time and point of safe return) und 070 (Operational procedures: ETOPS).
const LESSONS = [
  { g: 'EDTO: twins far from land' },
  { t: 'Zürich to New York with two engines', s: 'Why twins have a distance rule',
    set: { mode: 'edto', appr: 120, closed: [], wd: 270, ws: 60, view: 'all', t: 0 },
    b: `<p>A Boeing 777-300ER flies the great circle from Zürich to New York JFK: <b>3,407 NM</b>, initial course 296° true, about 8 hours with a 60 kt westerly headwind.</p>
<p>Over the ocean the nearest runway can be hours away. If one of the two engines fails, the other one alone must bring the aircraft to an aerodrome. That is why twins may fly far from land only with a special approval.</p>
<ul><li><b>EDTO</b> (extended diversion time operations) is the ICAO term. EU Air OPS and the FAA call it <b>ETOPS</b>.</li><li>The route is coloured: <b>green</b> within 60 min of an aerodrome, <b>blue</b> the EDTO segment, red where the approved time is exceeded.</li><li>Press play: the panel on the right shows the nearest aerodrome and how many minutes away it is with one engine.</li></ul>`,
    acts: [['view:all', 'North Atlantic'], ['view:chase', 'Behind the aircraft'], ['at:0', 'Fly from the start']],
    x: 'EDTO (ICAO) = ETOPS (EASA Air OPS, FAA). It limits how far, in flying time with one engine inoperative, a twin may be from an adequate aerodrome.',
    q: { q: 'What does EDTO limit?', a: ['The flying time with one engine inoperative from an adequate aerodrome', 'The total flight time of a twin-engined aeroplane', 'The distance between departure and destination', 'The time a twin may fly above FL 410'], c: 0, why: 'EDTO and ETOPS limit the diversion time: the time, at the approved one-engine-inoperative speed, from any point of the route to an adequate aerodrome.' } },
  { t: 'Adequate and suitable aerodromes', s: 'Available, equipped and with good weather',
    set: { mode: 'edto', appr: 120, closed: [], view: 'all' },
    b: `<p>An aerodrome is <b>adequate</b> when it is available at the expected time and has what the aircraft needs: a long and strong enough runway, ATS, lighting, rescue and fire-fighting services and at least one instrument approach.</p>
<p>For EDTO planning an adequate aerodrome becomes a usable <b>en-route alternate</b> (suitable) only when the forecasts are at or above the <b>planning minima</b> for the whole time it might be used: from the earliest possible landing until one hour after the latest possible landing.</p>
<ul><li>Precision approach: DA/H <b>+200 ft</b> and RVR/visibility <b>+800 m</b>.</li><li>Non-precision or circling: MDA/H <b>+400 ft</b> and <b>+1,500 m</b>.</li><li>Close Keflavík: its circle disappears and the nearest aerodrome over the mid-ocean is now Lajes or Gander.</li></ul>`,
    acts: [['close:BIKF', 'Keflavík below minima'], ['open:BIKF', 'Keflavík open again'], ['tab:edto', 'See all aerodromes']],
    x: 'EDTO en-route alternate planning minima (EASA): precision approach DA/H + 200 ft and RVR/VIS + 800 m; non-precision or circling MDA/H + 400 ft and RVR/VIS + 1,500 m.',
    q: { q: 'What are the planning minima for an EDTO en-route alternate with a precision approach?', a: ['DA/H + 200 ft and RVR/VIS + 800 m', 'DA/H + 400 ft and RVR/VIS + 1,500 m', 'DA/H + 100 ft and RVR/VIS + 400 m', 'The normal approach minima, without additions'], c: 0, why: 'For planning, the en-route alternate needs a margin above the approach minima: +200 ft and +800 m for a precision approach, +400 ft and +1,500 m for a non-precision approach.' } },
  { t: 'The 60-minute threshold', s: 'One engine, still air, standard day',
    set: { mode: 'edto', appr: 60, closed: [], c60: true, view: 'all' },
    b: `<p>Without an approval a twin of this size must stay within <b>60 minutes</b> of an adequate aerodrome, flown at the <b>one-engine-inoperative cruise speed</b> in <b>still air</b> and ISA (CAT.OP.MPA.140).</p>
<p>The operator fixes this speed for each type. Here it is 410 kt TAS, so the <b>threshold distance</b> is 60 × 410 ÷ 60 = <b>410 NM</b>: the dashed green circles.</p>
<ul><li>The rule uses still air on purpose: the circles do not change from day to day.</li><li>The rule applies to aeroplanes with 20 or more passenger seats or a maximum take-off mass of 45,360 kg or more. Smaller twins: 120 min.</li><li>With 60 min the route across the Atlantic is impossible: the mid-ocean part is red.</li></ul>`,
    acts: [['appr:60', 'No approval: 60 min'], ['view:gap', 'Look at the gap'], ['view:all', 'Whole route']],
    x: 'Threshold distance = 60 min × one-engine-inoperative cruise speed (TAS), in ISA and still air. 400 kt → 400 NM. Wind is not used for the rule distance.',
    q: { q: 'The approved one-engine-inoperative speed of a twin is 420 kt TAS. What is its 60-minute threshold distance?', a: ['420 NM, in still air', '420 NM corrected for the forecast wind', '840 NM', '210 NM'], c: 0, why: '60 minutes at 420 kt is 420 NM. The threshold and rule distances are always calculated in ISA and still air.' } },
  { t: 'The approved diversion time', s: '120, 138, 180 minutes and beyond',
    set: { mode: 'edto', appr: 120, closed: [], c60: true, cRule: true, view: 'all' },
    b: `<p>With an EDTO approval the operator may fly beyond the threshold, up to the <b>maximum diversion time</b> approved for the aircraft, engines and the operator. The blue areas show the <b>area of operation</b>: 120 min × 410 kt = <b>820 NM</b> around each suitable aerodrome.</p>
<ul><li>Typical approvals: 120, 138, 180 min, and beyond 180 min (for example 240 min) for some areas.</li><li>The whole route must lie inside the blue area. Here the farthest point is 794 NM from Keflavík: 116 min. 120 min is enough.</li><li>The aircraft type needs an EDTO type design approval, the operator an operational approval (SPA.ETOPS).</li></ul>`,
    acts: [['appr:120', '120 min'], ['appr:180', '180 min'], ['appr:60', '60 min']],
    x: 'Rule distance = approved diversion time × one-engine-inoperative speed, still air. 180 min at 400 kt = 1,200 NM. The route must stay within the rule distance of a suitable en-route alternate everywhere.',
    q: { q: 'An operator has a 180-minute approval and an approved one-engine-inoperative speed of 400 kt. What is the maximum distance from a suitable en-route alternate?', a: ['1,200 NM', '1,800 NM', '720 NM', '400 NM'], c: 0, why: '180 minutes is 3 hours; 3 h × 400 kt = 1,200 NM, in still air.' } },
  { t: 'EDTO entry and exit points', s: 'Where the EDTO segment starts and ends',
    set: { mode: 'edto', appr: 120, closed: [], view: 'all', t: 0 },
    b: `<p>The <b>EDTO entry point</b> is the first point of the route more than 60 min (the threshold) from an adequate aerodrome. Here it lies west of Ireland, about 1,141 NM from Zürich. The <b>exit point</b> is where the route comes back within 60 min, near Newfoundland.</p>
<ul><li>Between them is the <b>EDTO segment</b> (blue): 903 NM of ocean, about 2 h 10 min with today's headwind.</li><li>Before the entry point the crew checks that the EDTO-significant systems work, the en-route alternates are still suitable and the fuel covers the critical fuel. If not, they must not enter.</li><li>Press play and watch the panel on the right change from "Within 60 min" to "EDTO segment".</li></ul>`,
    acts: [['at:0', 'Fly the route'], ['view:chase', 'Behind the aircraft'], ['view:all', 'North Atlantic']],
    x: 'EDTO entry point = first point on the route beyond the threshold time (60 min for twins) from an adequate aerodrome, at one-engine-inoperative speed in still air.',
    q: { q: 'What is the EDTO entry point?', a: ['The first point of the route that is more than the threshold time from an adequate aerodrome', 'The point where the aircraft reaches its cruising level over the ocean', 'The equal time point between the first two en-route alternates', 'The point where the oceanic clearance begins'], c: 0, why: 'The entry point is defined by the threshold time (60 min for twins) from an adequate aerodrome. The ETP and the oceanic boundary are different points.' } },
  { t: 'When an alternate closes', s: 'Why 138 minutes exists',
    set: { mode: 'edto', appr: 120, closed: ['BIKF'], view: 'gap' },
    b: `<p>Keflavík is forecast below the planning minima. Without it, the farthest point of the route is <b>846 NM</b> from Lajes: 124 min with one engine. A 120-minute approval is no longer enough: the route turns red.</p>
<ul><li>The <b>138-minute</b> approval was created for exactly this: the North Atlantic when an alternate such as Keflavík or Shannon is not available. 138 × 410 ÷ 60 = 943 NM.</li><li>Close Gander as well: the next aerodrome on the American side is Halifax and the route needs <b>180 min</b>.</li><li>Instead of a higher approval the route could also move: further south, closer to Lajes.</li></ul>`,
    acts: [['appr:120', '120 min'], ['appr:138', '138 min'], ['close:CYQX', 'Close Gander too'], ['appr:180', '180 min'], ['openall:1', 'All open again']],
    x: 'If an en-route alternate becomes unsuitable, either a longer approved diversion time is needed, or the route must change so every point stays within the rule distance of another suitable aerodrome.',
    q: { q: 'Before departure the only en-route alternate in the middle of an EDTO segment is forecast below the planning minima. What can the operator do?', a: ['Plan a different route or use a longer approved diversion time, if available', 'Depart, because the weather may improve en route', 'Depart and keep 30 min extra holding fuel', 'Use the aerodrome anyway, because the approach minima are lower than the planning minima'], c: 0, why: 'At dispatch every point must be within the approved diversion time of a suitable aerodrome. Planning minima apply at planning; the lower approach minima only apply in flight.' } },
  { t: 'Time-limited systems', s: 'Cargo fire suppression sets the maximum',
    set: { mode: 'edto', appr: 240, closed: [], view: 'all' },
    b: `<p>Some systems work only for a limited time. The most important is the <b>cargo fire suppression</b>: the extinguishing agent keeps a fire down for a certified time, here <b>195 min</b>.</p>
<ul><li>The diversion time must not be longer than the most limiting time-limited system <b>minus 15 min</b> for approach and landing: 195 − 15 = <b>180 min</b>. A 240-minute approval is therefore not possible with this aircraft: see the red note in the EDTO tab.</li><li>An inoperative item on the MEL can also shorten the allowed diversion time for that flight.</li><li>Other EDTO-significant systems: electrical power (a third generator or the APU), hydraulics, fuel, communication and navigation.</li></ul>`,
    acts: [['appr:240', '240 min'], ['appr:180', '180 min'], ['tab:edto', 'See the EDTO tab']],
    x: 'Maximum diversion time ≤ time of the most limiting time-limited system (for example cargo fire suppression) − 15 min.',
    q: { q: 'The cargo fire suppression of a twin is certified for 180 min. What is the longest diversion time it can be planned for?', a: ['165 min', '180 min', '195 min', '120 min'], c: 0, why: '15 minutes are kept for the approach and landing: 180 − 15 = 165 min.' } },

  { g: 'The critical point (ETP)' },
  { t: 'Equal time point in still air', s: 'Halfway in distance',
    set: { mode: 'etp', pair: 'LSZH-KJFK', sc: 'normal', ws: 0, wd: 270, view: 'all', t: 0 },
    b: `<p>The <b>equal time point</b> (ETP), also called the <b>critical point</b> (CP), is the point from which it takes the same time to fly on to the destination as to go back to the departure aerodrome.</p>
<p>In still air the ground speed is the same both ways, so the ETP is <b>halfway in distance</b>: 1,703 NM from Zürich. Press play: at the ETP two aircraft part, one back to Zürich, one on to New York. They land at the same moment.</p>
<ul><li>A problem before the ETP: turning back is quicker. After the ETP: continuing is quicker.</li><li>The ETP does not depend on the fuel on board, only on distance and ground speeds.</li></ul>`,
    acts: [['at:0', 'Watch from the start'], ['view:etp', 'At the ETP'], ['view:all', 'North Atlantic']],
    x: 'In still air the ETP lies halfway between the two aerodromes (in distance). Fuel has no effect on the ETP.',
    q: { q: 'In still air, where is the equal time point between two aerodromes 2,400 NM apart?', a: ['1,200 NM from either aerodrome', 'Closer to the departure aerodrome, because the aircraft is heavier there', 'It depends on the fuel on board', '800 NM from the departure aerodrome'], c: 0, why: 'With the same ground speed both ways, equal time means equal distance: halfway.' } },
  { t: 'The wind moves the ETP into the wind', s: 'D × H ÷ (O + H)',
    set: { mode: 'etp', pair: 'LSZH-KJFK', sc: 'normal', ws: 60, wd: 270, view: 'all' },
    b: `<p>With a westerly wind the aircraft flies west against a headwind (slow out) and would fly back east with a tailwind (fast home). Going back is quicker, so the ETP moves <b>west, into the wind</b>: 1,902 NM from Zürich instead of 1,703.</p>
<p>Distance from the departure to the ETP: <b>D × H ÷ (O + H)</b>, with D the total distance, O the ground speed on to the destination and H the ground speed home.</p>
<ul><li>Example: 3,407 × 542 ÷ (422 + 542) ≈ 1,915 NM. The model follows the changing track along the great circle and gets 1,902 NM.</li><li>Turn the wind round (from 090°): the ETP moves east, towards Zürich, again into the wind.</li></ul>`,
    acts: [['wd:270', 'Wind from the west'], ['wd:90', 'Wind from the east'], ['ws:0', 'No wind'], ['ws:120', '120 kt']],
    x: 'The ETP always moves into the wind (towards the aerodrome you fly against). ETP distance from A = D × H / (O + H). Time to the ETP = ETP distance / O.',
    q: { q: 'Distance A to B 1,200 NM, TAS 400 kt, headwind component 50 kt from A to B. How far from A is the equal time point?', a: ['675 NM', '525 NM', '600 NM', '700 NM'], c: 0, why: 'O = 350 kt, H = 450 kt. 1,200 × 450 ÷ (350 + 450) = 675 NM. The ETP moves into the wind, past the halfway point.' } },
  { t: 'ETP after an engine failure', s: 'Use the speed after the event',
    set: { mode: 'etp', pair: 'LSZH-KJFK', sc: 'eng', ws: 60, wd: 270, view: 'all', t: 0 },
    b: `<p>The ETP is calculated for the speed the aircraft flies <b>after</b> the problem, not before it. After an engine failure the twin is slower (410 kt TAS); after a depressurisation it descends to FL 100 and flies at about 340 kt.</p>
<ul><li>A slower TAS makes the same wind more important: the ETP moves <b>further into the wind</b>. Compare normal cruise (1,902 NM), engine failure (1,937 NM) and depressurisation (1,984 NM).</li><li>The <b>time to reach</b> the ETP still uses the normal cruise ground speed: the aircraft is still flying normally until then.</li><li>EDTO flight plans therefore give separate ETPs for engine failure and depressurisation.</li></ul>`,
    acts: [['sc:normal', 'Normal cruise'], ['sc:eng', 'Engine failure'], ['sc:dep', 'Depressurisation'], ['sc:both', 'Both']],
    x: 'ETP for engine failure: use the one-engine TAS for O and H. Time to reach the ETP: ETP distance ÷ normal (all engines) ground speed. Lower TAS → the wind moves the ETP further.',
    q: { q: 'Which speeds are used to find the ETP for an engine failure?', a: ['The one-engine-inoperative TAS, corrected for the wind, for both directions', 'The normal cruise TAS for both directions', 'The normal cruise TAS out and the one-engine TAS home', 'The indicated airspeed, without wind'], c: 0, why: 'After the failure the aircraft flies at the one-engine speed whichever way it turns, so O and H both use that TAS with the wind.' } },
  { t: 'ETP between two en-route alternates', s: 'Keflavík or Gander?',
    set: { mode: 'etp', pair: 'BIKF-CYQX', sc: 'dep', ws: 60, wd: 270, view: 'etp', t: 0 },
    b: `<p>On an EDTO flight the ETPs that matter lie between <b>en-route alternates</b>, not between departure and destination. Here the aircraft is depressurised between Keflavík and Gander and must descend to FL 100.</p>
<ul><li>The aerodromes are not on the route: the model searches the point on the route from which both are the same time away, with the wind on each diversion track.</li><li>Press play: after the ETP both aircraft land at the same moment, 2 h 22 min later.</li><li>An EDTO flight plan lists one ETP per pair of alternates: Shannon–Keflavík and Keflavík–Gander. At each ETP the fuel is checked (see Critical fuel).</li></ul>`,
    acts: [['pair:EINN-BIKF', 'Shannon – Keflavík'], ['pair:BIKF-CYQX', 'Keflavík – Gander'], ['pair:EINN-CYQX', 'Shannon – Gander'], ['at:0', 'Watch again']],
    x: 'On EDTO routes ETPs are calculated between consecutive en-route alternates, for the engine-failure and the depressurisation case.',
    q: { q: 'Why is a separate ETP calculated for a depressurisation?', a: ['The aircraft flies lower and slower after it, so the wind and the ground speeds change', 'Because the en-route alternates change after a depressurisation', 'Because the fuel on board changes the ETP', 'It is not: one ETP is valid for all cases'], c: 0, why: 'After a depressurisation the aircraft descends to about FL 100 and flies at a lower TAS. Different TAS and wind give a different equal time point.' } },

  { g: 'Point of no return (PNR)' },
  { t: 'The point of no return', s: 'Out and back with the fuel on board',
    set: { mode: 'pnr', fob: 72.5, res: 7, ws: 0, wd: 270, view: 'all', t: 0 },
    b: `<p>The <b>point of no return</b> (PNR), or point of safe return, is the farthest point from which the aircraft can still fly back to the departure aerodrome and land with the required reserve.</p>
<p>It depends on the <b>safe endurance</b> E: usable fuel (fuel on board minus reserves) divided by the fuel flow. Here 72.5 t at take-off, 7 t reserve: E = 8 h 18 min.</p>
<ul><li>In still air, half of E out and half back: the PNR is 4 h 09 min and 2,000 NM from Zürich.</li><li>Press play: the aircraft turns at the PNR and lands in Zürich with exactly the reserve.</li></ul>`,
    acts: [['at:0', 'Watch out and back'], ['view:pnr', 'At the PNR'], ['fob:85', 'Fuel 85 t'], ['fob:72.5', 'Fuel 72.5 t']],
    x: 'Safe endurance E = (fuel on board − reserves) ÷ fuel flow. Time to PNR = E × H ÷ (O + H). In still air: E ÷ 2.',
    q: { q: 'Which change moves the PNR further away from the departure aerodrome?', a: ['More usable fuel on board', 'A stronger tailwind on the outbound leg', 'A stronger headwind on the outbound leg', 'A higher required reserve'], c: 0, why: 'More usable fuel gives a longer safe endurance and a farther PNR. Any wind brings the PNR closer.' } },
  { t: 'Any wind brings the PNR closer', s: 'E × O × H ÷ (O + H)',
    set: { mode: 'pnr', fob: 72.5, res: 7, ws: 60, wd: 270, view: 'all' },
    b: `<p>With 60 kt of wind the PNR comes <b>closer</b> to Zürich: 1,970 NM instead of 2,000. It does not matter whether the wind blows from the west or from the east.</p>
<p>The time lost against the wind is never fully regained with it: a headwind leg takes longer than a tailwind leg of the same length saves.</p>
<ul><li>Time to the PNR = <b>E × H ÷ (O + H)</b>. Distance = <b>E × O × H ÷ (O + H)</b>.</li><li>With a headwind out the PNR is reached later in time (more time out, less back), but still at a shorter distance.</li><li>Try 120 kt: 1,879 NM.</li></ul>`,
    acts: [['wd:270', 'From the west'], ['wd:90', 'From the east'], ['ws:0', 'No wind'], ['ws:120', '120 kt']],
    x: 'Wind always reduces the PNR distance, headwind or tailwind. The PNR time increases with a headwind out and decreases with a tailwind out.',
    q: { q: 'Safe endurance 6 h, TAS 300 kt, tailwind 50 kt outbound. What is the distance to the PNR?', a: ['875 NM', '900 NM', '1,050 NM', '750 NM'], c: 0, why: 'O = 350 kt, H = 250 kt. Time = 6 × 250 ÷ 600 = 2.5 h; distance = 2.5 × 350 = 875 NM. In still air it would be 900 NM.' } },
  { t: 'PNR or ETP?', s: 'Fuel decides one, ground speed the other',
    set: { mode: 'pnr', fob: 72.5, res: 7, ws: 60, wd: 270, view: 'all' },
    b: `<p>Both points are about turning back, but they answer different questions.</p>
<ul><li><b>ETP</b>: which way is quicker after a problem? It depends only on distances and ground speeds, <b>not on fuel</b>.</li><li><b>PNR</b>: how far can I go and still come back? It depends on the <b>fuel</b> as well.</li><li>The PNR is used where there is no en-route alternate, for example to a remote island. On EDTO routes the en-route alternates and the critical fuel take its place.</li><li>If the PNR lies before the ETP, the fuel is the limit: the crew must decide at the PNR whether to continue.</li></ul>`,
    acts: [['tab:pnr', 'PNR'], ['tab:etp', 'ETP'], ['res:10', 'Reserve 10 t'], ['res:7', 'Reserve 7 t']],
    x: 'ETP: independent of fuel and endurance. PNR: depends on safe endurance (fuel) and ground speeds. Wind moves the ETP into the wind but always brings the PNR closer.',
    q: { q: 'An aircraft takes 5 t more fuel. What happens to the ETP and the PNR?', a: ['The ETP stays, the PNR moves further away', 'Both move further away', 'The ETP moves further away, the PNR stays', 'Neither changes'], c: 0, why: 'The ETP depends only on ground speeds and distance. The PNR depends on the safe endurance, which grows with the fuel.' } },

  { g: 'EDTO critical fuel' },
  { t: 'Three things that can go wrong', s: 'Depressurisation, engine failure or both',
    set: { mode: 'fuel', fsc: 'auto', fpair: -1, closed: [], appr: 120, ice: false, apu: false, ws: 60, wd: 270, view: 'side', t: 0 },
    b: `<p>At the critical point the EDTO fuel is calculated for three cases. Each one starts at the ETP and ends with a landing at the en-route alternate.</p>
<ul><li><b>Depressurisation</b>: both engines run, but the aircraft must descend to <b>10,000 ft</b> (FL 100) where nobody needs oxygen. Down there two engines burn a lot: 9.5 t/h at 340 kt.</li><li><b>Engine failure and depressurisation</b>: one engine at FL 100.</li><li><b>Engine failure</b> only: the aircraft drifts down to its one-engine level (about FL 220) and flies there efficiently.</li></ul>
<p>The depressurisation case is usually the most critical: about <b>22 kg per NM</b> at FL 100 against 12 kg per NM in normal cruise. Press play to watch the emergency descent in the profile view.</p>`,
    acts: [['fsc:dep', 'Depressurisation'], ['fsc:both', 'Both'], ['fsc:eng', 'Engine failure'], ['at:etp', 'Jump to the critical point']],
    x: 'EDTO critical fuel scenarios: (1) depressurisation, all engines, descent to 10,000 ft; (2) engine failure and depressurisation; (3) engine failure, drift down to one-engine cruise level. The highest fuel requirement counts; usually the depressurisation.',
    q: { q: 'Which EDTO critical fuel case usually needs the most fuel?', a: ['Depressurisation with all engines operating at 10,000 ft', 'Engine failure with drift down to the one-engine cruise level', 'A normal diversion at cruise level', 'Engine failure in the climb after take-off'], c: 0, why: 'Low down both engines burn much more fuel per mile. The engine-only case can stay high and is more economical.' } },
  { t: 'What goes into the critical fuel', s: '5 %, icing, APU, holding, approach',
    set: { mode: 'fuel', fsc: 'dep', fpair: -1, closed: [], appr: 120, ice: true, apu: false, ws: 60, wd: 270, view: 'div' },
    b: `<p>The fuel for the diversion is only the start. On top come allowances (AMC 20-6):</p>
<ul><li><b>5 %</b> of the diversion fuel for errors in the forecast wind.</li><li><b>Icing</b> when it is forecast: engine and wing anti-ice and ice on the airframe (here 10 % of the diversion fuel).</li><li><b>APU</b> fuel when it must run, for example as an electrical source after an engine failure.</li><li><b>15 min holding</b> at 1,500 ft above the alternate, then an <b>instrument approach and landing</b>.</li><li>A correction for engine and airframe deterioration, if the fuel figures do not already include it.</li></ul>`,
    acts: [['ice:1', 'Icing forecast'], ['ice:0', 'No icing'], ['apu:1', 'APU running'], ['apu:0', 'APU off']],
    x: 'EDTO critical fuel = diversion fuel + 5 % (wind errors) + icing + APU (if required) + 15 min holding at 1,500 ft + approach and landing (+ performance deterioration).',
    q: { q: 'Which holding allowance is part of the EDTO critical fuel?', a: ['15 min at 1,500 ft above the en-route alternate', '30 min at 1,500 ft above the en-route alternate', '30 min at FL 100', '45 min at cruise level'], c: 0, why: 'The critical fuel includes 15 minutes of holding at 1,500 ft and then an approach and landing. The 30-minute final reserve belongs to the normal fuel plan.' } },
  { t: 'Critical fuel against planned fuel', s: 'When the plan needs extra fuel',
    set: { mode: 'fuel', fsc: 'auto', fpair: -1, closed: [], appr: 120, ice: false, apu: false, ws: 60, wd: 270, view: 'all' },
    b: `<p>The critical fuel is compared with the fuel the <b>normal flight plan</b> still has on board at each ETP. On the North Atlantic the normal plan usually covers it: at the ETP Keflavík–Gander the aircraft still carries 38.5 t, the depressurisation case needs 25.9 t.</p>
<ul><li>Close Keflavík and Gander and set 180 min: the ETP moves west and the diversion to Halifax is long. With icing and the APU the critical fuel is <b>more than planned</b>: the difference is loaded as <b>extra fuel</b> in Zürich.</li><li>The take-off fuel is the higher of the normal plan and the plan with the EDTO extra.</li><li>The most critical point is often the last ETP, where the least fuel is left.</li></ul>`,
    acts: [['scen:hard', 'Keflavík and Gander closed, icing, APU'], ['scen:easy', 'All open, no icing'], ['tab:fuel', 'See the fuel tab']],
    x: 'If the EDTO critical fuel at an ETP is more than the planned fuel remaining there, the difference must be added as extra fuel at departure.',
    q: { q: 'At the most critical ETP the planned fuel on board is 30 t, the EDTO critical fuel is 32 t. What must the operator do?', a: ['Load 2 t additional fuel at departure', 'Nothing: the final reserve covers it', 'Reduce the contingency fuel by 2 t', 'Plan the flight without an en-route alternate'], c: 0, why: 'The planned fuel must be at least the critical fuel at every ETP. The shortfall is carried as additional fuel from the start.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let curLes = -1, LES = null;
function buildLessons() {
  // Lektionen «Schritt für Schritt» im gemeinsamen Rahmen (Dejan, 13.12.2026): Liste mit Fortschritt, Schritte, Back/Next
  LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'edto', open: setupLesson, act });
}
// Werte, die eine Lektion setzen kann (der Rest bleibt)
const LES_KEYS = ['appr', 'pair', 'sc', 'wd', 'ws', 'fob', 'res', 'ice', 'apu', 'fsc', 'fpair', 'c60', 'cRule'];
function setupLesson(k) {
  curLes = k; if (k < 0) return;
  const s = lessonItems[k].set || {};
  for (const n of LES_KEYS) if (s[n] !== undefined) S[n] = s[n];
  if (s.closed) { S.ok = ALL_OK(); s.closed.forEach(id => S.ok.delete(id)); }
  S.t = 0; setMode(s.mode, s.view || 'all', true);
  if (s.t === 'end') S.t = TL.T; else if (typeof s.t === 'number') S.t = s.t;
  S.play = true; syncUi();
}
function openLesson(k) { if (k < 0) LES.list(); else LES.open(k, 0); }
// Knöpfe: «tab:…», «view:…», «at:0|etp|end», «close:ID», «open:ID», «openall:1», «scen:hard|easy», «Wert:Zahl»
const KEY_MODE = { appr: 'edto', pair: 'etp', sc: 'etp', fob: 'pnr', res: 'pnr', fsc: 'fuel', ice: 'fuel', apu: 'fuel' };
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); syncUi(); return; }
  if (k === 'at') { S.t = v === 'end' ? TL.T : v === 'etp' ? (TL.segs[0] ? Math.max(0, TL.segs[0].t1 * SPH - 1) : 0) : +v; S.play = true; changed(); syncUi(); return; }
  if (k === 'close' || k === 'open') { if (k === 'close') S.ok.delete(v); else S.ok.add(v); if (S.mode !== 'edto' && S.mode !== 'fuel') setMode('edto'); refresh(); syncUi(); return; }
  if (k === 'openall') { S.ok = ALL_OK(); refresh(); syncUi(); return; }
  if (k === 'scen') {
    if (v === 'hard') { S.ok = ALL_OK(); S.ok.delete('BIKF'); S.ok.delete('CYQX'); S.appr = 180; S.ice = true; S.apu = true; }
    else { S.ok = ALL_OK(); S.appr = 120; S.ice = false; S.apu = false; }
    S.fpair = -1; S.fsc = 'auto'; if (S.mode !== 'fuel') setMode('fuel'); else refresh(); syncUi(); return;
  }
  if (k === 'fpair') S.fpair = +v;
  else if (k === 'pair' || k === 'sc' || k === 'fsc') S[k] = v;
  else if (k === 'ice' || k === 'apu' || k === 'c60' || k === 'cRule') S[k] = v === '1';
  else S[k] = +v;
  if (k === 'fsc' || k === 'ice' || k === 'apu') S.fpair = S.fpair;
  const m = KEY_MODE[k];
  if (m && S.mode !== m) setMode(m, undefined, false); else { refresh(); if (k === 'pair' && S.view === 'etp') go('etp'); }
  if (k === 'pair' || k === 'sc' || k === 'fsc') { S.t = 0; S.play = true; }
  syncUi();
}
