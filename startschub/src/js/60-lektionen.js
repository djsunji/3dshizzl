// Lektionen «Schritt für Schritt» (gemeinsamer Rahmen): Watch · Try it · Exam tip · Question.
const LESSONS = [
  { g: 'The idea' },
  { t: 'More thrust than you need', s: 'Two take-offs, one runway', set: { view: 'over', ev: 0 }, labels: ['Flex', 'Full thrust', 'Lift-off'],
    b: `<p>An A321neo of 72 t takes off from a 2,800 m runway. The <b>blue</b> one uses full thrust and is airborne after about 1,030 m. The <b>pink</b> one uses 19 % less and needs about 1,240 m.</p><p>Both are legal. A light aircraft on a long runway has thrust to spare, and spare thrust only wears the engines.</p>
<ul><li>Follow both from the side.</li><li>Look back from the runway end: how much runway is left at lift-off?</li></ul>`,
    acts: [['view:side', 'From the side'], ['view:end', 'Runway end'], ['view:over', 'Overview'], ['ev:vr', 'Just before VR']],
    x: 'Reduced take-off thrust is used when the actual take-off mass is below the mass that full thrust would allow. It saves engine life. It does not shorten or steepen anything.',
    q: { q: 'What is the main reason for a reduced thrust take-off?', a: ['Longer engine life', 'A shorter take-off run', 'A steeper climb', 'Lower minimum control speeds'], c: 0, why: 'The turbine runs cooler and slower, so it lasts longer. The take-off run gets longer and the climb flatter.' } },
  { t: 'Flat rating and TREF', s: 'Where the thrust starts to fall', set: { view: 'limits', T: 'toga', c: { oat: 15 } }, labels: ['TREF', 'OAT', 'Climb'],
    b: `<p>Full take-off thrust stays the same up to the <b>reference temperature T<sub>REF</sub></b>. The engine is <b>flat rated</b>. Above T<sub>REF</sub> the turbine would get too hot, so the thrust must fall.</p><p>Here T<sub>REF</sub> is 27 °C, which is ISA + 15 at this airport. The columns show the mass that each limit allows.</p>
<ul><li>Go from 0 to 25 °C: the columns stay.</li><li>Go to 40 °C: they drop.</li></ul>`,
    acts: [['oat:0', 'OAT 0 °C'], ['oat:25', 'OAT 25 °C'], ['oat:40', 'OAT 40 °C']],
    x: 'Below T<sub>REF</sub> the thrust is limited by the pressure rating and is constant. Above T<sub>REF</sub> it is limited by the turbine temperature and falls as the air gets warmer.',
    q: { q: 'An engine is flat rated to ISA + 15 °C. At sea level the OAT rises from 10 °C to 25 °C. The take-off thrust …', a: ['stays the same', 'falls steadily', 'rises slightly', 'halves'], c: 0, why: 'ISA + 15 °C is 30 °C at sea level. Up to there the rated thrust does not change.' } },
  { t: 'The assumed temperature', s: 'Pretend it is hotter than it is', set: { view: 'limits', T: null }, labels: ['Take-off mass', 'Climb', 'Assumed'],
    b: `<p>At which temperature would <b>your</b> mass just be the highest allowed mass? That is the <b>assumed</b> or <b>flex temperature</b>. Tell the engines it is that hot and they give just enough thrust.</p><p>The pink plane is your 72 t. A higher assumed temperature lowers the columns until the first one touches it: here at 48 °C.</p>
<ul><li>Start with full thrust and go up in steps.</li><li>Try 58 °C. Which columns fall below your mass?</li></ul>`,
    acts: [['T:toga', 'Full thrust'], ['T:40', '40 °C'], ['T:max', 'Highest: 48 °C'], ['T:58', '58 °C, too much']],
    x: 'The flex temperature is the highest temperature at which the actual take-off mass still meets every limit. It must be above both the OAT and T<sub>REF</sub>, otherwise nothing is reduced.',
    q: { q: 'OAT is 20 °C, T<sub>REF</sub> is 30 °C. The tables give an assumed temperature of 26 °C. The thrust is …', a: ['full: 26 °C is still below T<sub>REF</sub>', 'reduced by 6 °C worth', 'reduced by 4 °C worth', 'higher than full thrust'], c: 0, why: 'Below T<sub>REF</sub> the thrust is flat. Only an assumed temperature above T<sub>REF</sub> reduces it.' } },
  { t: 'In the cockpit', s: 'FLEX TO TEMP, FLX detent, FMA', set: { view: 'cockpit', ev: 0, rate: 1, c: { flap: 2 } },
    b: `<p>The crew types <b>48</b> into FLEX TO TEMP on the MCDU. For take-off they set the thrust levers to the <b>FLX/MCT</b> detent, not to TOGA.</p><p>The mode line reads <b>MAN FLX +48</b> and the upper centre screen shows FLX 48 °C with the N1 limit.</p>
<ul><li>Look at the three screens from close up.</li><li>Compare with full thrust: MAN TOGA and a higher N1.</li><li>No flex temperature entered means the detent must not be used for take-off.</li></ul>`,
    acts: [['ck:mcdu', 'MCDU'], ['ck:ewd', 'N1 and EGT'], ['ck:pfdL', 'Speeds and FMA'], ['view:cockpit', 'Whole cockpit'], ['T:max', 'Flex 48 °C'], ['T:toga', 'Full thrust']],
    x: 'If the entered flex temperature is below the actual air temperature, the engine computer uses the actual one, so the thrust is not reduced. The entry has to be checked against the take-off data.',
    q: { q: 'An Airbus crew plans a flex take-off. Where do the thrust levers go?', a: ['FLX/MCT detent', 'CL detent', 'TOGA detent', 'halfway between CL and FLX'], c: 0, why: 'With a flex temperature entered, the FLX/MCT detent commands the reduced take-off thrust.' } },

  { g: 'The rules' },
  { t: 'How far down?', s: 'The largest reduction', set: { view: 'limits', T: null, c: { m: 52500 } }, labels: ['Max', 'Assumed', 'Take-off mass'],
    b: `<p>This aircraft weighs only 52.5 t. The limits would allow even less thrust, but there is a cap: with the assumed temperature method the thrust may be at most <b>40 %</b> below full (EASA AMC 25-13). The FAA advisory circular says <b>25 %</b>.</p>
<ul><li>The orange pointer on the thermometer is the cap: 71 °C.</li><li>Add mass and see the climb limit take over from the cap.</li></ul>`,
    acts: [['m:52500', '52.5 t'], ['m:72000', '72 t'], ['m:80000', '80 t'], ['view:engine', 'Look into the engine']],
    x: 'Older question sets use 25 % for the assumed temperature method. The figure in the flight manual or operations manual of the aircraft always counts.',
    q: { q: 'The performance data would allow an assumed temperature of 75 °C, but the maximum for the engine is 71 °C. You use …', a: ['71 °C', '75 °C', 'full thrust, flex is not allowed', '73 °C, the average'], c: 0, why: 'The lower value counts: the cap on the reduction is a limit like the others.' } },
  { t: 'The hidden margin', s: 'Real air is colder than assumed', set: { view: 'side', cmp: 'calc', ev: 'v1' }, labels: ['As calculated', 'Flex'],
    b: `<p>The calculation assumes the <b>air</b> is 48 °C hot. In fact it is 15 °C. Colder air is denser, so the same indicated speed is a <b>lower true airspeed</b>, and the aircraft gets there earlier.</p><p>The blue aircraft flies the calculated hot day. The pink one, in the real air, lifts off about 130 m sooner.</p>
<ul><li>Compare the two lift-off gates.</li><li>Do the same with a rejected take-off at V1.</li></ul>`,
    acts: [['view:over', 'Overview'], ['sc:norm', 'Normal'], ['sc:stop', 'Stop at V1'], ['ev:lof', 'Lift-off']],
    x: 'With an assumed temperature the real distances are shorter than calculated, because the true airspeed is lower in the actual, colder air. A derate has no such margin.',
    q: { q: 'Compared with a take-off at a real 48 °C, the same mass with an assumed temperature of 48 °C at OAT 15 °C needs …', a: ['less runway, the true airspeed is lower', 'more runway, the thrust is lower', 'the same runway', 'more runway, the air is denser'], c: 0, why: 'Thrust is the same or slightly better, but the ground speed at V1, VR and V2 is lower.' } },
  { t: 'Engine failure with flex', s: 'Full thrust is always there', set: { view: 'side', sc: 'go', ev: 'fail' }, labels: ['Engine fails', 'Lift-off', '35 ft'],
    b: `<p>The left engine fails just before V1. The crew continues with <b>flex thrust on the other engine</b>, and it is enough: the calculation already covers this case. 35 ft are reached 2,030 m after the start, with 3,000 m available.</p>
<ul><li>They <b>may</b> select TOGA at any time. The speeds allow it, because V<sub>MCG</sub> and V<sub>MCA</sub> were taken for full thrust.</li><li>Follow the climb to the mast.</li></ul>`,
    acts: [['sc:go', 'Again, with flex'], ['tg:125', 'With TOGA after the failure'], ['view:mast', 'Watch at the mast'], ['view:cockpit', 'Cockpit']],
    x: 'The assumed temperature is not a certified limitation: full thrust may be selected at any time. But the performance is met without touching the thrust levers.',
    q: { q: 'Flex take-off, engine failure after V1. Which statement is right?', a: ['The required gradients are met with flex thrust', 'TOGA must be set at once or the gradients are not met', 'TOGA is forbidden, the rudder is too weak', 'The take-off must be rejected'], c: 0, why: 'All limits were calculated for the reduced thrust. TOGA is allowed as an extra, since the minimum speeds are based on full thrust.' } },
  { t: 'Not today', s: 'When flex is forbidden', set: { view: 'end', c: { sfc: 'snow' }, ev: 'v1' }, labels: ['Full thrust'],
    b: `<p>Snow on the runway: a <b>contaminated</b> runway. No assumed temperature here, the aircraft goes with full thrust or a derate. Flex is also forbidden with the <b>anti-skid inoperative</b>. Operators add their own cases, usually <b>windshear</b>.</p><p>A <b>wet</b> runway is fine, if the longer stopping distance on a wet surface is in the calculation.</p>
<ul><li>Switch between dry, wet and snow, and watch the label on the aircraft.</li></ul>`,
    acts: [['sfc:dry', 'Dry'], ['sfc:wet', 'Wet'], ['sfc:snow', 'Snow'], ['tab:flex', 'See the numbers']],
    x: 'Contaminated means standing water, slush, snow or ice. Wet is not contaminated. This difference is a favourite in the exam.',
    q: { q: 'When is a take-off with an assumed temperature not permitted?', a: ['On a runway covered with slush', 'On a wet runway with performance for wet', 'At an OAT below 0 °C', 'With engine anti-ice on and allowed for'], c: 0, why: 'Slush is a contaminant. Wet runways are allowed when the stopping distance takes the wet surface into account.' } },
  { t: 'Derate: a smaller engine', s: 'Less thrust can carry more', set: { view: 'limits', c: { sfc: 'snow', pos: 'C', der: 0, m: 60000 }, T: 'toga' }, labels: ['Runway', 'Take-off mass', 'Climb'],
    b: `<p>A <b>derate</b> is a second, lower rating with its own data in the flight manual, as if a smaller engine were fitted. Its <b>minimum control speeds are lower</b> too. In return you must not go back to full thrust during the take-off until the procedure allows it.</p><p>Short runway with snow: with full thrust V1 has to be so high, because of V<sub>MCG</sub>, that you cannot stop any more.</p>
<ul><li>Select derate 8, then 16 %: the runway column <b>rises</b>.</li><li>With 24 % the missing thrust wins.</li></ul>`,
    acts: [['der:0', 'Full'], ['der:8', 'Derate 8 %'], ['der:16', 'Derate 16 %'], ['der:24', 'Derate 24 %']],
    x: 'A derate may be used on a contaminated runway, an assumed temperature may not. When V<sub>MCG</sub> decides, a derate can give a <b>higher</b> take-off mass.',
    q: { q: 'Why can a derated take-off allow a higher mass on a short, slippery runway?', a: ['V<sub>MCG</sub> is lower, so V1 can be lower', 'The brakes get more hydraulic pressure', 'The climb gradient is better', 'The flat rating ends later'], c: 0, why: 'A lower V1 shortens the accelerate-stop distance, which is what limits you on snow.' } },

  { g: 'Which limit bites first?' },
  { t: 'Runway limit', s: 'TODA, TORA, ASDA', set: { view: 'over', c: { pos: 'C', flap: 2 }, sc: 'go', ev: 'v1' }, labels: ['TOD', 'TOR', 'ASD'],
    b: `<p>Now the take-off starts at intersection C: only 1,650 m of runway. The three strips beside the runway show what is <b>required</b> (colour) and what is <b>available</b> (white): take-off distance, take-off run and accelerate-stop distance.</p><p>The flex temperature drops from 48 to 39 °C, and the runway column is now the lowest.</p>
<ul><li>Set 48 °C and see which strip turns red beyond the end.</li><li>Then stop at V1 instead.</li></ul>`,
    acts: [['T:max', 'Highest flex'], ['T:48', 'Flex 48 °C'], ['sc:stop', 'Stop at V1'], ['view:limits', 'Columns']],
    x: 'Runway limited: a longer runway, more flap, headwind or a higher pressure helps. A higher V1 shortens the take-off distance with an engine failed but lengthens the stop.',
    q: { q: 'A take-off is limited by the accelerate-stop distance. Which change helps?', a: ['A lower V1', 'A higher V1', 'A smaller flap setting', 'A higher assumed temperature'], c: 0, why: 'A lower V1 means less speed to stop from. The price is a longer distance if you continue.' } },
  { t: 'Climb limit', s: '2.4 % on one engine', set: { view: 'limits', c: { oat: 40, m: 82000 }, T: 'toga' }, labels: ['Climb', 'Take-off mass', 'OAT'],
    b: `<p>On a hot day the runway is no problem, but the <b>climb</b> is. In the second segment, gear up and one engine out, a two-engine aeroplane must climb at <b>2.4 %</b>. This depends on mass, thrust and flaps, and <b>not on the runway or the wind</b>.</p>
<ul><li>At 40 °C the 82 t are too heavy, even with full thrust.</li><li>Try a headwind, then a longer look at the flaps.</li></ul>`,
    acts: [['wind:20', '20 kt headwind'], ['wind:0', 'Calm'], ['flap:1', 'Flaps 1+F'], ['flap:3', 'Flaps 3']],
    x: 'The climb limited mass is called WAT limit: weight, altitude, temperature. It is a gradient through the air, so wind and runway length do not change it.',
    q: { q: 'Which of these changes the climb limited take-off mass?', a: ['Pressure altitude', 'Runway slope', 'Headwind', 'Take-off distance available'], c: 0, why: 'WAT: weight, altitude, temperature. Slope, wind and length belong to the runway limit.' } },
  { t: 'Obstacle limit', s: 'Net path plus 35 ft', set: { view: 'mast', c: { ob: 500 }, sc: 'go', ev: 'mast', back: 24 }, labels: ['Net path', 'Gross path', 'Mast'],
    b: `<p>A mast stands on the hill 6.5 km after the start of the runway, 500 ft above it. With one engine out the <b>net path</b> must pass <b>35 ft</b> above it. For two engines the net path is <b>0.8 %</b> flatter than the gross path that is really expected.</p>
<ul><li>Raise the mast and watch the flex temperature fall.</li><li>Set 48 °C: the net path turns red.</li></ul>`,
    acts: [['ob:200', 'Mast 200 ft'], ['ob:500', 'Mast 500 ft'], ['ob:700', 'Mast 700 ft'], ['T:48', 'Flex 48 °C'], ['T:max', 'Highest flex']],
    x: 'Net gradient: gross minus 0.8 % with two engines, 0.9 % with three, 1.0 % with four. The net path clears obstacles by 35 ft, or 50 ft when banking more than 15°.',
    q: { q: 'Gross second segment gradient of a twin is 3.6 %. Which gradient is used for obstacle clearance?', a: ['2.8 %', '3.6 %', '4.4 %', '2.4 %'], c: 0, why: '3.6 % minus 0.8 % gives the net gradient of 2.8 %.' } },
  { t: 'Brakes and tyres', s: 'VMBE and tyre speed', set: { view: 'limits', c: { oat: 40, wind: -10, flap: 1, ratio: 1.34, m: 72000 }, T: 'toga' }, labels: ['Tyres', 'Brakes', 'Take-off mass'],
    b: `<p>Two limits come from speed. The <b>tyres</b> are built for a maximum <b>ground speed</b>, here 195 kt. The <b>brakes</b> can absorb only so much energy: V1 must not exceed <b>V<sub>MBE</sub></b>.</p><p>Hot air and a tailwind raise the ground speed. Little flap and a high V2 raise all speeds. Now the tyres come first.</p>
<ul><li>Take the tailwind away.</li><li>Use more flap.</li></ul>`,
    acts: [['wind:-10', '10 kt tailwind'], ['wind:0', 'Calm'], ['flap:1', 'Flaps 1+F'], ['flap:3', 'Flaps 3']],
    x: 'Tyre and brake limits appear at hot and high airports, with a tailwind and with small flap settings. Tyre speed is a ground speed.',
    q: { q: 'Which combination makes a tyre speed limit most likely?', a: ['High airport, hot, tailwind, small flap setting', 'Sea level, cold, headwind, large flap setting', 'Short runway with a wet surface', 'High obstacle after take-off'], c: 0, why: 'All four raise the ground speed at lift-off.' } },

  { g: 'Optimise' },
  { t: 'Which flap setting?', s: 'Runway against climb', set: { view: 'limits', c: { flap: 1 }, T: 48 }, labels: ['Runway', 'Climb', 'Take-off mass'],
    b: `<p>More flap means lower speeds and a <b>shorter run</b>, but more drag and a <b>flatter climb</b>. The columns show it at the same thrust: the runway column rises with flap, the climb column falls.</p><p>On the full runway the climb decides, so <b>little flap</b> gives the highest flex: 54 °C with 1+F and 42 °C with flaps 3. At intersection C it is the other way round.</p>
<ul><li>Compare the flap settings, first from A, then from C.</li></ul>`,
    acts: [['flap:1', 'Flaps 1+F'], ['flap:2', 'Flaps 2'], ['flap:3', 'Flaps 3'], ['pos:A', 'Full runway'], ['pos:C', 'Intersection C'], ['T:max', 'Highest flex'], ['tab:opt', 'Compare all']],
    x: 'Long runway, climb or obstacle limited: small flap setting. Short runway: large flap setting. The best setting is where the lowest limits meet.',
    q: { q: 'The take-off is limited by the second segment climb, the runway is very long. You choose …', a: ['a smaller flap setting', 'a larger flap setting', 'a lower V2', 'a higher assumed temperature'], c: 0, why: 'Less flap has less drag and climbs better. The longer run does not matter here.' } },
  { t: 'Improved climb', s: 'Trade runway for speed', set: { view: 'limits', c: { flap: 1, ratio: 1.13 }, T: 57 }, labels: ['Runway', 'Climb', 'Tyres'],
    b: `<p>There is a second way to use a long runway: <b>rotate later and climb faster</b>. The minimum V2 is 1.13 V<sub>SR</sub>, but the best gradient is flown at a higher speed. This is called <b>improved climb</b> or increased V2.</p><p>The columns are set for 57 °C. With the lowest V2 the climb column is too short.</p>
<ul><li>Raise V2 step by step: climb goes up, runway and tyres come down.</li><li>At 1.31 the runway decides.</li></ul>`,
    acts: [['ratio:1.13', 'V2 = 1.13 VSR'], ['ratio:1.22', '1.22'], ['ratio:1.31', '1.31'], ['T:max', 'Highest flex now']],
    x: 'Improved climb raises V1, VR and V2 together. It costs runway, brake energy and tyre speed, so it needs a long runway.',
    q: { q: 'An increased V2 procedure is used to raise the mass that is limited by …', a: ['climb', 'field length', 'tyre speed', 'brake energy'], c: 0, why: 'The higher speed improves the gradient. All other limits listed get worse.' } },
  { t: 'Bleeds off', s: 'Packs, anti-ice and APU', set: { view: 'limits', c: { oat: 40, m: 80000, packs: true }, T: 'toga' }, labels: ['Climb', 'Take-off mass'],
    b: `<p>Air conditioning and anti-ice take <b>bleed air</b> from the compressor. That costs thrust above T<sub>REF</sub>, and turbine temperature below it. At 40 °C and 80 t the climb limit fails with the packs on.</p>
<ul><li>Switch the packs off: about 1.9 t more. Or let the <b>APU</b> supply them.</li><li>On a cold day compare engine anti-ice with engine and wing anti-ice.</li></ul>`,
    acts: [['packs:off', 'Packs off'], ['packs:on', 'Packs on'], ['ice:1', '5 °C, engine anti-ice'], ['ice:2', 'Engine and wing anti-ice'], ['ice:0', 'Back to 40 °C']],
    x: 'Bleed air on: lower take-off mass or lower flex temperature. Packs are switched on again after take-off, one after the other.',
    q: { q: 'What happens to the performance limited mass if engine and wing anti-ice are needed for take-off?', a: ['It gets lower', 'It gets higher', 'It stays the same', 'Only the runway limit changes'], c: 0, why: 'The bleed air is missing in the engine, so less thrust is available for every limit that needs it.' } },
  { t: 'Take-off from an intersection', s: 'Save taxi time, pay with thrust', set: { view: 'over', c: { pos: 'B', flap: 2 }, ev: 0 }, labels: ['TOD', 'Lift-off', 'Flex'],
    b: `<p>From intersection B, 700 m down the runway, 2,100 m are left. With flaps 2 the flex temperature is still 48 °C: the climb decides, not the runway. From C, with 1,650 m, it drops to 39 °C.</p><p>So B costs nothing, and C costs engine life.</p>
<ul><li>Compare the start points.</li><li>The data must be calculated for the point where you really line up.</li></ul>`,
    acts: [['pos:A', 'Full length'], ['pos:B', 'From B'], ['pos:C', 'From C'], ['view:end', 'Runway end'], ['view:limits', 'Columns']],
    x: 'TORA, TODA and ASDA all shrink by the distance to the intersection. Lining up at another point than calculated is a classic cause of runway overruns.',
    q: { q: 'TORA 2,800 m, ASDA 2,800 m, TODA 3,000 m. You take off from an intersection 700 m after the start. Which TODA counts?', a: ['2,300 m', '2,100 m', '3,000 m', '3,700 m'], c: 0, why: 'All declared distances lose 700 m: TODA 3,000 − 700 = 2,300 m.' } },
  { t: 'Put it together', s: 'Short runway and a mast', set: { view: 'limits', c: { pos: 'C', ob: 500, flap: 3 }, T: null }, labels: ['Obstacle', 'Runway', 'Climb', 'Take-off mass'],
    b: `<p>Intersection C and a mast of 500 ft. The runway wants much flap, the mast wants little. Find the best setting for 72 t.</p>
<ul><li>Read which column is the lowest.</li><li>Change flaps or V2 so that this column rises. Stop when two different columns are equally low.</li><li>Then press <b>Show the best</b>.</li></ul>`,
    acts: [['flap:1', 'Flaps 1+F'], ['flap:2', 'Flaps 2'], ['flap:3', 'Flaps 3'], ['best:flex', 'Show the best'], ['tab:opt', 'All settings']],
    x: 'The optimum lies where two limits cross. Any change from there improves one limit and worsens the other.',
    q: { q: 'With flaps 1 the runway limits at 70 t, with flaps 3 the obstacle limits at 71 t. Flaps 2 gives 73 t for both. The best choice is …', a: ['flaps 2', 'flaps 1', 'flaps 3', 'any, the mass is the same'], c: 0, why: 'The highest of the lowest limits wins: 73 t with flaps 2.' } },

  { g: 'Why it matters' },
  { t: 'Inside the engine', s: 'Cooler turbine, longer life', set: { view: 'engine', T: 'toga' }, labels: ['Turbine', 'Combustor', 'Fan'],
    b: `<p>A LEAP-1A cut open. At full thrust the gas behind the combustor heats the turbine blades most, and they pull hardest on their roots because the shaft turns fastest. Heat and pull together make the metal <b>creep</b>.</p>
<ul><li>Switch to flex 48 °C: over 100 °C less exhaust gas temperature.</li><li>The last few per cent of thrust cost the most life.</li></ul>`,
    acts: [['T:toga', 'Full thrust'], ['T:max', 'Flex 48 °C'], ['m:54000', '54 t: flex 71 °C'], ['m:72000', '72 t again']],
    x: 'Reduced thrust lowers EGT and rotor speed, so there is less creep and fatigue and engines fail less often in the critical phase. The fuel used in the whole climb may even rise a little.',
    q: { q: 'Which effect does a flex take-off have on the engine?', a: ['Lower EGT and N1', 'Higher EGT, lower N1', 'Lower EGT, higher N1', 'No effect below T<sub>REF</sub>'], c: 0, why: 'Less fuel is burned: less heat and lower shaft speeds.' } },
  { t: 'The wrong number', s: 'Belfast, 21 July 2017', set: { view: 'end', sc: 'wrong', c: { pos: 'B', m: 78000 }, ev: 'lof', back: 14, rate: 1 }, labels: ['Wrong entry', 'Full thrust'],
    b: `<p>A Boeing 737-800 crew entered an <b>outside air temperature of −52 °C</b> instead of 16 °C. The engines gave only about <b>60 %</b> of the rated thrust. The aircraft reached the end of the runway before it climbed and hit a light. Nobody noticed the slow acceleration in time.</p><p>Here our A321neo repeats it with 60 % thrust from intersection B.</p>
<ul><li>See where it lifts off.</li><li>Then set full thrust at 100 kt.</li></ul>`,
    acts: [['wr:0', '60 % thrust, again'], ['wr:100', 'TOGA at 100 kt'], ['view:side', 'From the side'], ['view:cockpit', 'Cockpit']],
    x: 'Check the N1 or the thrust on the screen against an independent value. If the aircraft accelerates badly: thrust levers to TOGA, at once. That is always allowed with flex.',
    q: { q: 'At 100 kt you notice that a flex take-off accelerates far too slowly and little runway is left. The best action is …', a: ['set full thrust', 'keep flex thrust, it was calculated', 'rotate at once', 'raise the assumed temperature'], c: 0, why: 'Full thrust is always available. Rotating too early only adds drag.' } },
];
let LES = null, curLes = -1;
const lessonItems = LESSONS.filter(l => !l.g);
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'startschub', open: setupLesson, act, isActive }); }
function evTime(v, back) { const e = RT.evOf(RUN.a, v); return e ? Math.max(0, e.t - (back === undefined ? 5 : back)) : 0; }
function setupLesson(k) {
  curLes = k; if (k < 0) return; quizOff(); const s = lessonItems[k].set || {}; S.c = Object.assign(RT.defaults(), s.c || {}); S.T = s.T === undefined ? null : s.T; S.sc = s.sc || 'norm'; S.cmp = s.cmp || 'toga'; S.fr = 0.6; S.tg = null; S.rate = s.rate || 1;
  recompute(); setTime(s.ev ? evTime(s.ev, s.back) : 0); S.play = true; go(s.view || 'over'); syncUi();
}
function openLesson(k) { if (k < 0) LES.list(); else LES.open(k, 0); }
// Nach einer Wahl läuft der Start von einer passenden Stelle neu; in der Ansicht der Säulen bleibt das Bild stehen.
function replay(ev, back) { setTime(ev ? evTime(ev, back) : 0); S.play = true; }
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1), c = S.c;
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); if (/^(mast)$/.test(v) && !/go/.test(S.sc)) { S.sc = 'go'; recompute(); } if (v === 'mast') replay('mast', 24); else if (v === 'end') replay(S.sc === 'stop' ? 'fail' : 'lof', S.sc === 'stop' ? 4 : 12); else if (S.t >= RUN.T - 0.1 && !/limits|engine/.test(v)) replay(); if (!/limits/.test(v)) S.play = true; syncUi(); return; }
  if (k === 'ck') { S.ck = v; go('cockpit', true, true); if (v === 'pfdL' && S.t < 5) replay('v1', 8); S.play = true; syncUi(); return; }
  if (k === 'ev') { if (!RT.evOf(RUN.a, v)) { S.sc = 'norm'; recompute(); } if (/limits|engine/.test(S.view)) go('side'); replay(v, v === 'vr' ? 3 : 5); syncUi(); return; }
  if (k === 'std') { S.c = RT.defaults(); S.T = null; S.sc = 'norm'; S.tg = null; S.cmp = 'toga'; }
  else if (k === 'T') S.T = v === 'max' ? null : v === 'toga' ? 'toga' : +v;
  else if (k === 'best') { const b = RT.optimise(c, v).best; if (b && b.v > -90) { c.flap = b.flap; c.ratio = b.ratio; } S.T = v === 'mass' ? 'toga' : null; if (S.view !== 'limits') go('limits'); }
  else if (k === 'goal') { S.goal = v; S.T = v === 'mass' ? 'toga' : null; }
  else if (k === 'ice') { c.ai = +v; c.oat = v === '0' ? 40 : 5; c.packs = true; S.T = 'toga'; }
  else if (k === 'tg') { S.sc = 'go'; S.tg = +v; }
  else if (k === 'wr') { S.sc = 'wrong'; S.tg = +v || null; }
  else if (k === 'sc') { S.sc = v; S.tg = null; }
  else if (k === 'cmp') S.cmp = v;
  else if (k === 'packs') c.packs = v === 'on';
  else if (INC.test(k)) { c[k] = NUM.test(k) ? +v : v; }
  recompute();
  if (k !== 'goal' && !/limits|engine/.test(S.view)) { if (k === 'sc' || k === 'tg') replay(v === 'norm' ? 'v1' : 'fail', 5); else if (k === 'wr') replay('lof', 14); else if (S.view === 'mast') replay('mast', 24); else if (S.view === 'end') replay('lof', 10); else if (S.view === 'side' || S.view === 'chase' || S.view === 'cockpit') { if (S.t > evTime('v1', 0)) replay('v1', 8); S.play = true; } else replay(); }
  if (S.view === 'engine') S.play = true; if (S.view === 'mast' && k === 'ob') go('mast'); syncUi();
}
function isActive(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1), c = S.c;
  if (k === 'ck') return S.view === 'cockpit' && S.ck === v; if (k === 'view') return S.view === v && !S.ck; if (k === 'T') return v === 'max' ? S.T === null : v === 'toga' ? S.T === 'toga' : S.T === +v;
  if (k === 'sc') return S.sc === v && !S.tg; if (k === 'tg') return S.sc === 'go' && S.tg === +v; if (k === 'wr') return S.sc === 'wrong' && (S.tg || 0) === +v; if (k === 'ice') return c.ai === +v && (c.oat === 5) === (v !== '0'); if (k === 'packs') return c.packs === (v === 'on') && c.oat > 5;
  if (INC.test(k)) return String(c[k]) === v; return false;
}
