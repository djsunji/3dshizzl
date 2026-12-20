// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Teil, Flugzeug, Vergleich, Grafik, Werte und Ansicht ein.
// Inhalt nach EASA-Lernzielen 081.01.05 (Widerstandskurve, VMD, Geschwindigkeitsstabilität), 032.01.02–05 (Reichweite und
// Flugdauer, spezifische Reichweite, Wind, Masse, Höhe, Temperatur; Steigflug mit Vx und Vy; Sink- und Gleitflug),
// 081.08.01.04 (VMD und VMP im Gleitflug) und 032.04.03.07 / 022.11.02.02.05 (Cost Index).
// Zahlen, die von den Reglern abhängen, stehen als <span data-v="…"> im Text und werden in lesAfter gefüllt.
const LESSONS = [
  { g: 'The drag curve' },
  { t: 'Reading the model', s: 'Same fuel, four speeds',
    set: { mode: 'range', ac: 'a321', cmp: 'speed', chart: 'ff', view: 'all' },
    labels: ['VMD', 'MRC'],
    b: `<p>Four A321neo start side by side at FL350, each with <b>10 t of fuel</b>. Each one flies a different speed and keeps it until its tanks are empty. The coloured ball and the pole mark where it ends.</p>
<ul><li><b>VMD</b>: the speed for minimum drag.</li><li><b>MRC</b>: maximum range cruise.</li><li><b>LRC</b>: long-range cruise, a little faster.</li><li><b>M.82</b>: as fast as the A321neo may fly.</li></ul>
<p>Watch the race. The farthest today: <b><span data-v="far"></span></b>; the longest in the air: <b><span data-v="long"></span></b>.</p>`,
    acts: [['view:follow', 'Follow the leader'], ['view:top', 'From above'], ['at:end', 'Show the end']],
    x: 'Range = distance flown with a given fuel. Endurance = time in the air with a given fuel. They are flown at different speeds.',
    q: { q: 'Which statement is correct?', a: ['Endurance is the time an aeroplane can stay airborne with a given amount of fuel', 'Range and endurance are always achieved at the same speed', 'Endurance is the distance flown per kilogram of fuel', 'Range is the time airborne per kilogram of fuel'], c: 0, why: 'Range is distance, endurance is time. Distance per unit of fuel is the specific range.' } },
  { t: 'Two kinds of drag', s: 'Parasite and induced',
    set: { mode: 'range', ac: 'a321', cmp: 'speed', chart: 'drag', view: 'all', t: 'end' },
    labels: ['VMD'],
    b: `<p>Total drag is the sum of two parts that behave in opposite ways:</p>
<ul><li><b>Parasite drag</b> (form, friction, interference) grows with the <b>square of the speed</b>.</li><li><b>Induced drag</b> comes from making lift. At low speed the wing needs a large angle of attack, so it is large; it falls with <b>1/V²</b>.</li><li>Where both are equal, total drag is least: <b>VMD</b>, here <b><span data-v="vmd"></span></b>, at the best lift/drag ratio.</li></ul>
<p>For the jet, wave drag adds to it near Mach 0.8.</p>`,
    acts: [['chart:drag', 'Drag curve'], ['set:range.m=94', 'Heavier: 94 t'], ['set:range.m=62', 'Lighter: 62 t']],
    x: 'At VMD: parasite drag = induced drag, L/D maximum, angle of attack for (L/D)max. A higher mass moves the curve up and VMD to a higher IAS (VMD ∝ √mass); altitude does not change VMD in IAS.',
    q: { q: 'At the speed for minimum drag (VMD) …', a: ['induced drag equals parasite drag', 'induced drag is zero', 'parasite drag is twice the induced drag', 'the lift/drag ratio is at its minimum'], c: 0, why: 'The total drag curve has its lowest point where the falling induced drag and the rising parasite drag are equal; L/D is then maximum.' } },
  { t: 'Speed stability', s: 'The back of the drag curve',
    set: { mode: 'range', ac: 'a321', cmp: 'speed', chart: 'drag', view: 'all', t: 'end' },
    b: `<p>Fly with constant thrust and let a gust take a few knots away:</p>
<ul><li><b>Faster than VMD</b>: slower means less drag, the thrust is now bigger than the drag, and the aircraft speeds up again. It is <b>speed stable</b>.</li><li><b>Slower than VMD</b> (shaded): slower means <b>more</b> drag, the aircraft keeps slowing down. It is <b>speed unstable</b> and the pilot (or autothrust) must keep correcting.</li><li>At VMD itself the speed is <b>neutral</b>.</li></ul>`,
    acts: [['chart:drag', 'Drag curve']],
    x: 'Below VMD (on the back of the drag curve) the aeroplane is speed unstable: if speed decreases, drag increases, and speed decreases further unless thrust is added.',
    q: { q: 'An aeroplane flying below VMD loses some speed in a gust with constant thrust. What happens?', a: ['Drag increases and the speed keeps decreasing', 'Drag decreases and the aeroplane accelerates back', 'Drag stays constant', 'The aeroplane climbs to recover the speed'], c: 0, why: 'In the speed-unstable region, a lower speed means more drag, so there is a deceleration that continues.' } },

  { g: 'Range' },
  { t: 'Miles per tonne', s: 'Specific range',
    set: { mode: 'range', ac: 'a321', cmp: 'speed', chart: 'sr', view: 'all', t: 'end' },
    labels: ['MRC', 'LRC'],
    b: `<p>The fuel planner does not care about kilograms per hour. What counts is <b>distance per fuel</b>:</p>
<ul><li><b>Specific range</b> (SR) = true airspeed ÷ fuel flow, in nautical <b>air</b> miles per kilogram or tonne.</li><li><b>Specific ground range</b> (SRG) = ground speed ÷ fuel flow, in nautical <b>ground</b> miles. With wind they differ.</li><li>Today at MRC: <b><span data-v="sr"></span></b>.</li></ul>
<p><b>LRC</b> flies a few knots faster than MRC and accepts 1 % less specific range: it saves time for very little fuel.</p>`,
    acts: [['chart:sr', 'Range graph'], ['chart:ff', 'Fuel flow graph']],
    x: 'SR = TAS ÷ FF (NAM per kg). SRG = GS ÷ FF (NGM per kg). LRC = the speed above MRC at which SR is 99 % of the maximum.',
    q: { q: 'An aeroplane flies at 450 kt TAS with a fuel flow of 2,500 kg/h. Its specific range is …', a: ['0.18 NM/kg', '5.6 NM/kg', '0.18 kg/NM', '1,125 NM/kg'], c: 0, why: 'SR = TAS ÷ FF = 450 ÷ 2,500 = 0.18 nautical air miles per kilogram (5.6 kg per NM).' } },
  { t: 'The jet flies faster for range', s: 'Tangent from the origin',
    set: { mode: 'range', ac: 'a321', cmp: 'speed', chart: 'ff', view: 'all', t: 'end' },
    labels: ['MRC', 'VMD'],
    b: `<p>For a jet the fuel flow follows the <b>thrust</b>, and in level flight thrust = drag. So the fuel-flow curve looks like the drag curve.</p>
<ul><li><b>Endurance</b>: least fuel per hour, the lowest point of the curve: <b>VMD</b>.</li><li><b>Range</b>: most miles per kilogram, where speed ÷ fuel flow is greatest. Draw a line from the origin that just touches the curve: the touching point is <b>MRC</b>, here <b><span data-v="mrc"></span></b>.</li><li>In theory MRC ≈ <b>1.32 × VMD</b> (TAS); real jets reach Mach limits first.</li></ul>`,
    acts: [['chart:ff', 'Fuel flow and tangent'], ['view:side', 'From the side'], ['at:end', 'Show the end']],
    x: 'Jet: max endurance at VMD (minimum fuel flow = minimum thrust required); max range at the tangent from the origin to the thrust (drag) curve, ≈ 1.32 VMD.',
    q: { q: 'For a turbojet aeroplane, maximum range in still air is obtained …', a: ['at the speed where a line from the origin touches the drag (thrust required) curve', 'at the minimum of the drag curve', 'at the minimum of the power required curve', 'at the maximum speed'], c: 0, why: 'Range needs the greatest TAS per unit of thrust (fuel). The tangent from the origin to the thrust-required curve gives the smallest drag per knot, about 1.32 VMD.' } },
  { t: 'The propeller aircraft', s: 'Range at VMD, endurance at VMP',
    set: { mode: 'range', ac: 'dash', cmp: 'speed', chart: 'ff', view: 'all', t: 'end' },
    labels: ['VMD', 'VMP'],
    b: `<p>Now the Dash 8-400. A turboprop burns fuel in proportion to <b>power</b>, not thrust. Power required = drag × speed.</p>
<ul><li><b>Endurance</b>: least power, at <b>VMP</b>, slower than VMD (about 0.76 VMD).</li><li><b>Range</b>: the tangent from the origin to the <b>power</b> curve touches at <b>VMD</b>, the speed for minimum drag.</li></ul>
<p>So every speed is one step lower than for the jet: jet range ≈ 1.32 VMD, propeller range = VMD; jet endurance = VMD, propeller endurance = VMP.</p>`,
    acts: [['chart:ff', 'Fuel flow (power)'], ['chart:drag', 'Drag'], ['ac:a321', 'Back to the jet']],
    x: 'Propeller: max endurance at VMP (minimum power required), max range at VMD (tangent from the origin to the power-required curve). Jet: endurance VMD, range ≈ 1.32 VMD.',
    q: { q: 'For a propeller-driven aeroplane, the speed for maximum range in still air is …', a: ['VMD, the speed for minimum drag', 'VMP, the speed for minimum power', '1.32 VMD', 'the maximum cruise speed'], c: 0, why: 'The fuel flow of a propeller aeroplane follows power. The tangent from the origin to the power-required curve touches at the minimum of power ÷ speed, which is drag: VMD.' } },
  { t: 'Head- and tailwind', s: 'Speed up into the wind',
    set: { mode: 'range', ac: 'a321', cmp: 'wind', chart: 'ff', view: 'all', t: 'end', p: { wind: -100 } },
    labels: ['No wind'],
    b: `<p>Three A321neo: one in calm air, two into a <b>100 kt headwind</b>. One of them keeps the calm-air MRC, the other flies faster.</p>
<ul><li>A headwind costs every minute the same miles. Flying faster shortens the time in the wind: the best speed <b>rises</b>.</li><li>On the graph, start the tangent at the headwind speed on the speed axis: it touches the curve at a higher speed.</li><li>A <b>tailwind</b> moves the start left: fly a little <b>slower</b>, the wind does part of the work.</li></ul>`,
    acts: [['set:range.wind=-100', '100 kt headwind'], ['set:range.wind=100', '100 kt tailwind'], ['chart:sr', 'Ground miles']],
    x: 'Headwind: increase speed above still-air MRC for best SRG. Tailwind: reduce speed slightly. Endurance is not affected by wind.',
    q: { q: 'To obtain maximum range in a strong headwind, a pilot should …', a: ['fly faster than the still-air maximum range speed', 'fly slower than the still-air maximum range speed', 'fly at the maximum endurance speed', 'not change the speed, wind has no effect on range'], c: 0, why: 'Ground miles per kg = (TAS − headwind) ÷ fuel flow. Shifting the tangent point to +headwind on the speed axis moves it to a higher speed.' } },
  { t: 'Mass and centre of gravity', s: 'Heavier: fewer miles',
    set: { mode: 'range', ac: 'a321', cmp: 'mass', chart: 'drag', view: 'all', t: 'end' },
    labels: ['62 t', '94 t'],
    b: `<p>Three A321neo with the same fuel, at 62, 78 and 94 t.</p>
<ul><li>A heavier aircraft needs more lift, so more induced drag and more fuel per hour: <b>specific range falls</b>.</li><li>VMD and MRC rise with the <b>square root of the mass</b>.</li><li>During the flight the aircraft burns fuel and gets lighter: the best speed slowly decreases.</li><li>A <b>forward centre of gravity</b> needs more down-force on the tail, so more lift from the wing and more drag: less range. An aft CG (within limits) saves fuel.</li></ul>`,
    acts: [['chart:drag', 'Drag curves'], ['chart:sr', 'Range']],
    x: 'Higher mass: higher VMD/MRC (∝ √mass), higher fuel flow, lower SR and lower optimum altitude. Forward CG: more trim drag, less range.',
    q: { q: 'How does an increase in mass affect the speed for maximum range of a jet aeroplane?', a: ['It increases', 'It decreases', 'It does not change', 'It increases only at low altitude'], c: 0, why: 'All speeds of the drag curve scale with the square root of the weight; MRC and VMD increase with mass.' } },
  { t: 'Higher is better for the jet', s: 'The optimum level',
    set: { mode: 'range', ac: 'a321', cmp: 'alt', chart: 'alt', view: 'side', t: 'end' },
    labels: ['FL200', 'optimum'],
    b: `<p>The same A321neo at four levels, each at its MRC.</p>
<ul><li>Higher up the air is thinner: the same IAS means a higher <b>TAS</b> for about the same drag, and the engines run at a better thrust setting in colder air. The jet gets <b>more miles per tonne</b>.</li><li>Above the <b>optimum level</b> (here <b><span data-v="opt"></span></b>) the aircraft must fly close to its buffet and Mach limits and the engines near their maximum: the range falls again.</li><li>A heavier aircraft has a <b>lower</b> optimum level. That is why long flights climb in <b>steps</b> as fuel burns.</li></ul>
<p>The Dash 8-400 is different: its best range hardly changes with level.</p>`,
    acts: [['chart:alt', 'Optimum level'], ['ac:dash', 'Dash 8-400'], ['ac:a321', 'A321neo']],
    x: 'Jet: SR increases with altitude up to the optimum altitude; optimum altitude decreases with increasing mass (step climbs). Propeller: SR nearly independent of altitude (but TAS higher).',
    q: { q: 'As fuel is burnt during a long flight, the optimum altitude of a jet aeroplane …', a: ['increases', 'decreases', 'stays the same', 'first decreases, then increases'], c: 0, why: 'A lighter aircraft can fly at its best lift coefficient in thinner air, so the optimum altitude rises as mass decreases. Crews follow it with step climbs.' } },
  { t: 'Temperature and the engines', s: 'Specific fuel consumption',
    set: { mode: 'range', ac: 'a321', cmp: 'speed', chart: 'sr', view: 'all', t: 'end', p: { dT: 20 } },
    b: `<p>This race is flown on a hot day, <b>ISA +20 °C</b>. Compare it with ISA.</p>
<ul><li><b>Specific fuel consumption</b> (SFC) is the fuel per unit of thrust (jet) or of power (turboprop) and hour.</li><li>A turbojet's SFC <b>rises with temperature</b>: in warm air the engine works less efficiently. And it is best near its design thrust setting: SFC <b>falls with a higher thrust setting</b> (more RPM).</li><li>Lower SFC means lower fuel flow for the same thrust, so more range and more endurance.</li></ul>`,
    acts: [['set:range.dT=20', 'ISA +20 °C'], ['set:range.dT=0', 'ISA'], ['set:range.dT=-15', 'ISA −15 °C']],
    x: 'Turbojet SFC increases with increasing outside air temperature and decreases with increasing thrust setting (RPM). Specific range is inversely proportional to SFC.',
    q: { q: 'For a turbojet engine, the specific fuel consumption …', a: ['increases when the outside air temperature increases', 'decreases when the outside air temperature increases', 'does not depend on temperature', 'increases when the thrust setting is increased towards the design RPM'], c: 0, why: 'Warm air reduces the efficiency of the engine cycle, so SFC rises. Near the design RPM (higher thrust setting) the engine is most efficient.' } },

  { g: 'Endurance' },
  { t: 'Holding: the least fuel per hour', s: 'The jet holds at VMD',
    set: { mode: 'hold', ac: 'a321', cmp: 'speed', chart: 'ff', view: 'all' },
    labels: ['VMD'],
    b: `<p>Three A321neo hold over their own beacons with <b>4 t of fuel</b>. Endurance counts the <b>time</b>, the miles do not matter.</p>
<ul><li>The jet burns the least fuel per hour where it needs the least <b>thrust</b>: at <b>VMD</b>, here <b><span data-v="vmdH"></span></b>.</li><li>Slower is not better: below VMD drag rises again, and the aircraft is speed unstable.</li><li>Faster (MRC) burns more per hour: fine for range, wrong for waiting.</li></ul>
<p>Airbus shows this speed as <b>green dot</b>. In practice the holding speed is close to it, within the ICAO holding speed limits.</p>`,
    acts: [['view:close', 'Close to one aircraft'], ['view:top', 'From above'], ['at:end', 'Show the end']],
    x: 'Turbojet: maximum endurance at VMD (minimum drag = minimum thrust = minimum fuel flow).',
    q: { q: 'At which speed does a turbojet aeroplane achieve maximum endurance?', a: ['VMD', 'VMP', '1.32 VMD', 'VMO'], c: 0, why: 'Fuel flow of a jet is proportional to thrust; in level flight thrust equals drag; drag is least at VMD.' } },
  { t: 'Holding with propellers', s: 'VMP, and why it is uncomfortable',
    set: { mode: 'hold', ac: 'dash', cmp: 'speed', chart: 'ff', view: 'all' },
    labels: ['VMP'],
    b: `<p>Now three Dash 8-400. Their fuel flow follows <b>power</b>, so the best endurance is at <b>VMP</b>, the speed for minimum power, slower than VMD.</p>
<p>But VMP has disadvantages:</p>
<ul><li>A <b>high angle of attack</b>, closer to the stall, and less margin in turbulence and turns.</li><li>It lies on the back of the drag curve: <b>no speed stability</b>, the pilot must keep adjusting power.</li></ul>
<p>So propeller aircraft often hold a little faster than VMP.</p>`,
    acts: [['view:close', 'Close'], ['chart:ff', 'Fuel flow'], ['ac:a321', 'Compare the jet']],
    x: 'Propeller: maximum endurance at VMP. Disadvantages: high angle of attack (near the stall) and speed instability (below VMD).',
    q: { q: 'A disadvantage of holding a propeller aeroplane at the speed for minimum power is …', a: ['the lack of speed stability and the high angle of attack', 'the very high fuel flow', 'the high Mach number', 'the large turn radius'], c: 0, why: 'VMP is slower than VMD, on the speed-unstable side of the drag curve, at a high angle of attack close to the stall.' } },
  { t: 'High or low for holding?', s: 'Jet up, propeller down',
    set: { mode: 'hold', ac: 'a321', cmp: 'alt', chart: 'alt', view: 'all' },
    labels: ['FL100', 'FL300'],
    b: `<p>Same fuel, three levels.</p>
<ul><li>The <b>jet</b> stays up longer the <b>higher</b> it holds: the drag at VMD is about the same at every level, but in cold, thin air the engine needs a higher thrust setting and works more efficiently. Today: <b><span data-v="holdGain"></span></b> longer at FL300 than at FL100.</li><li>The <b>propeller</b> aircraft stays up longest <b>low down</b>: power required = drag × TAS, and at the same IAS the TAS is lower in dense air.</li><li><b>Wind does not change endurance</b>: the time in the air is the same, only the hold is blown over the ground.</li></ul>`,
    acts: [['chart:alt', 'Endurance by level'], ['ac:dash', 'Dash 8-400'], ['ac:a321', 'A321neo']],
    x: 'Jet: endurance increases with altitude (SFC improves). Propeller: endurance is best at low altitude (power required ∝ TAS). Wind has no effect on endurance.',
    q: { q: 'How does wind affect the endurance of an aeroplane?', a: ['It has no effect on endurance', 'A headwind increases endurance', 'A tailwind increases endurance', 'A crosswind decreases endurance'], c: 0, why: 'Endurance is time in the air for a given fuel: the fuel flow depends on airspeed, not on ground speed.' } },
  { t: 'Wait en route, not in the hold', s: 'Managing the speed',
    set: { mode: 'range', ac: 'a321', cmp: 'speed', chart: 'ff', view: 'all', t: 'end' },
    b: `<p>Air traffic control says: expect 20 minutes of holding at the destination. What is better?</p>
<ul><li>Keep cruising at MRC and burn the 20 minutes in a hold at low level, or</li><li><b>slow down en route</b> (towards VMD at cruise level) and arrive later, so the delay is absorbed high up where the jet burns little per hour.</li></ul>
<p>Slowing en route usually saves fuel, noise and holding stacks. ATC sometimes asks for it (speed control, «linear holding»), or the crew does it when the delay is known.</p>`,
    acts: [['view:side', 'From the side'], ['tab:hold', 'Open Endurance']],
    x: 'Absorbing a known delay by reducing speed en route (at high altitude) normally costs less fuel than holding later at low altitude.',
    q: { q: 'A delay of 15 minutes at the destination is known well in advance. Which action normally saves the most fuel for a jet?', a: ['Reduce speed en route at cruise level to absorb the delay', 'Fly at maximum speed and hold at the destination', 'Descend early and hold at low level', 'Climb above the optimum level'], c: 0, why: 'The jet burns the least fuel per hour high up near VMD; absorbing the delay there is cheaper than holding at low level.' } },

  { g: 'Climb and glide' },
  { t: 'What makes an aircraft climb', s: 'Excess thrust and excess power',
    set: { mode: 'climb', ac: 'a321', chart: 'xs', view: 'side' },
    labels: ['Vx', 'Vy'],
    b: `<p>In a steady climb part of the weight acts backwards along the flight path. The engines must provide drag <b>plus</b> this part:</p>
<ul><li><b>Climb gradient</b> (angle) = (thrust − drag) ÷ weight: it depends on the <b>excess thrust</b>.</li><li><b>Rate of climb</b> (feet per minute) = gradient × TAS: it depends on the <b>excess power</b>.</li><li>The <b>climb angle</b> is measured against the horizon, the <b>gradient</b> is the height gained per distance in percent (tan of the angle).</li></ul>`,
    acts: [['chart:xs', 'Excess thrust and power'], ['view:follow', 'Follow'], ['view:all', 'Overview']],
    x: 'Gradient (%) = (T − D) ÷ W × 100. Rate of climb = gradient × TAS. Example: (T − D) = 20 % of W at 180 kt TAS → ROC ≈ 0.2 × 180 × 101.3 ≈ 3,650 ft/min.',
    q: { q: 'A twin has a thrust of 200 kN, drag 80 kN and a weight of 600 kN. The climb gradient is about …', a: ['20 %', '13 %', '33 %', '47 %'], c: 0, why: 'Gradient = (T − D) ÷ W = (200 − 80) ÷ 600 = 0.20 = 20 %.' } },
  { t: 'Vx and Vy', s: 'Over the ridge or up the fastest',
    set: { mode: 'climb', ac: 'a321', chart: 'xs', view: 'side', t: 'end' },
    labels: ['Vx', 'Vy', 'Ridge'],
    b: `<p>Two A321neo take off together. Look at the ridge 6 NM ahead (<b><span data-v="ob"></span></b>):</p>
<ul><li><b>Vx</b> gives the <b>steepest</b> path: the most height per mile. Use it to clear an obstacle. For a jet Vx ≈ VMD.</li><li><b>Vy</b> gives the <b>highest rate</b>: the most height per minute. It is faster than Vx; it reaches 10,000 ft first but over a longer distance.</li></ul>
<p>Today at the ridge: <b><span data-v="ridge"></span></b>.</p>`,
    acts: [['view:side', 'From the side'], ['set:climb.ob=5500', 'Lower ridge'], ['set:climb.ob=6300', 'As before']],
    x: 'Vx: best angle (max gradient, max excess thrust), used for obstacle clearance. Vy: best rate (max excess power), reaches altitude in the shortest time. Vx < Vy. Jet: Vx ≈ VMD. Propeller: Vx < VMD, Vy ≈ VMD.',
    q: { q: 'Which speed must be flown to clear an obstacle after take-off with the greatest margin?', a: ['Vx', 'Vy', 'VMO', 'V2 + 30 kt'], c: 0, why: 'Vx gives the maximum climb angle, so the greatest height over a given distance.' } },
  { t: 'Heavier, higher, hotter', s: 'Up to the ceiling',
    set: { mode: 'climb', ac: 'a321', chart: 'env', view: 'side', t: 'end' },
    b: `<p>Climb performance gets worse when the aircraft is:</p>
<ul><li><b>heavier</b>: more drag and more weight to lift; Vx and Vy rise, angle and rate fall;</li><li><b>higher or hotter</b>: thinner air, less thrust; Vx (IAS) rises a little, Vy (IAS) falls. At the <b>absolute ceiling</b> both meet and the rate of climb is zero;</li><li>flying with <b>flaps or gear</b> out: more drag, less excess thrust;</li><li>flying with <b>one engine out</b>: half the thrust but the full drag, so the excess thrust falls by much more than half.</li></ul>
<p>An <b>inversion</b> (warmer air above) also reduces the climb performance in that layer.</p>`,
    acts: [['oei:1', 'One engine out'], ['oei:0', 'Both engines'], ['set:climb.h0=8000', 'Aerodrome at 8,000 ft'], ['set:climb.h0=0', 'Sea level']],
    x: 'With increasing altitude Vx increases slightly (IAS) and Vy decreases; they coincide at the absolute ceiling, where the ROC is zero. Higher mass, temperature or drag reduce angle and rate of climb.',
    q: { q: 'At the absolute ceiling …', a: ['Vx and Vy are equal and the rate of climb is zero', 'Vx is greater than Vy', 'the rate of climb is 100 ft/min', 'the aeroplane can only fly at VMO'], c: 0, why: 'As altitude increases, Vx increases and Vy decreases until they meet at the absolute ceiling, where no excess thrust remains. (The service ceiling is where ROC is still 100 ft/min for piston aircraft or 500 ft/min for jets.)' } },
  { t: 'Gliding: far or long?', s: 'VMD and VMP without engines',
    set: { mode: 'glide', ac: 'a321', chart: 'polar', view: 'side' },
    labels: ['VMD', 'VMP', 'Airport'],
    b: `<p>Both engines stop at FL350. Three A321neo glide at different speeds towards an airport <b>${GLX} NM</b> away.</p>
<ul><li>In the glide the drag is paid by the height. <b>Glide distance = height × L/D</b>, so the flattest glide is at the best L/D: <b>VMD</b>. Today <b><span data-v="glD"></span></b>.</li><li>The <b>longest time</b> is at the least sink rate (sink = drag × TAS ÷ weight, i.e. least power): <b>VMP</b>, slower. It stays up longer but does not reach the airport.</li><li>Faster than VMD: both distance and time get worse.</li></ul>`,
    acts: [['view:follow', 'Follow'], ['view:all', 'Overview'], ['at:end', 'Show the end']],
    x: 'Glide: max distance (min glide angle) at VMD = (L/D)max; minimum rate of descent (max time) at VMP. Glide ratio = L/D; e.g. L/D 17 from 35,000 ft ≈ 98 NM in still air.',
    q: { q: 'Both engines have failed. To stay airborne for the longest time, the pilot should fly …', a: ['at the speed for minimum power (VMP)', 'at the speed for minimum drag (VMD)', 'as fast as possible', 'at VMO'], c: 0, why: 'Rate of descent = drag × TAS ÷ weight = power required ÷ weight; it is least at VMP. VMD gives the greatest distance.' } },
  { t: 'Wind and mass in the glide', s: 'Into the wind: fly faster',
    set: { mode: 'glide', ac: 'a321', chart: 'polar', view: 'side', p: { wind: -60 } },
    labels: ['Best for the wind'],
    b: `<p>Now a <b>60 kt headwind</b>. The air carries the gliding aircraft backwards every minute.</p>
<ul><li>Flying faster than VMD shortens the time in the wind: the <b>best speed in a headwind is higher</b> than VMD. On the polar, start the tangent at the wind speed.</li><li>In a <b>tailwind</b> a little slower than VMD is best, and the aircraft glides farther.</li><li><b>Mass</b>: at VMD a heavier aircraft has the <b>same glide angle and distance</b> (L/D does not change), but it flies faster, so it is <b>down sooner</b>.</li></ul>`,
    acts: [['set:glide.wind=-60', '60 kt headwind'], ['set:glide.wind=60', '60 kt tailwind'], ['set:glide.m=95', 'Heavier: 95 t'], ['set:glide.m=65', 'Lighter: 65 t']],
    x: 'Headwind: increase glide speed above VMD; tailwind: slightly below. A heavier aeroplane at its (higher) VMD glides the same distance in still air but reaches the ground sooner.',
    q: { q: 'Two identical aeroplanes glide at their own VMD from the same height in still air, one heavier than the other. Which statement is correct?', a: ['They glide the same distance; the heavier one arrives sooner', 'The heavier one glides farther', 'The lighter one glides farther', 'They arrive at the same time'], c: 0, why: 'The glide angle depends only on L/D, which is the same at VMD. The heavier aeroplane flies faster (VMD ∝ √mass), so it descends faster and lands sooner.' } },

  { g: 'Cost index' },
  { t: 'Time is money', s: 'What the cost index means',
    set: { mode: 'ci', ac: 'a321', chart: 'cost', view: 'all' },
    labels: ['CI 0', 'CI 999'],
    b: `<p>An airline pays for <b>fuel</b> and for <b>time</b> (crew, maintenance by the hour, leasing, missed connections). The <b>cost index</b> tells the flight management system how they compare:</p>
<ul><li><b>CI = time cost ÷ fuel cost</b>, on Airbus in kg of fuel per minute.</li><li><b>CI 0</b>: time costs nothing, fly for the least fuel: the speed is <b>MRC</b>.</li><li><b>CI max</b> (999 on Airbus): only time counts, the FMS flies close to <b>VMO/MMO</b>.</li><li>In between, the FMS finds the <b>ECON</b> speed with the lowest total cost per mile. With CI <span data-v="ci"></span>: <b><span data-v="econ"></span></b>.</li></ul>`,
    acts: [['ci:0', 'CI 0'], ['ci:30', 'CI 30'], ['ci:100', 'CI 100'], ['at:end', 'Show the end']],
    x: 'Cost index = cost of time ÷ cost of fuel. CI 0 = maximum range cruise (min fuel); maximum CI = minimum time (near VMO/MMO). The FMS computes ECON speeds for climb, cruise and descent from it.',
    q: { q: 'A cost index of zero results in …', a: ['the maximum range cruise speed (minimum fuel)', 'the minimum time speed', 'the long-range cruise speed', 'the maximum endurance speed'], c: 0, why: 'With CI 0, time has no cost; the FMS minimises fuel burnt per distance, which is the maximum range speed.' } },
  { t: 'Cost index in climb and descent', s: 'Faster climb, later descent',
    set: { mode: 'ci', ac: 'a321', chart: 'cost', view: 'side', t: 'end', p: { ci: 100 } },
    b: `<p>The FMS uses the same cost index for the whole flight:</p>
<ul><li><b>Climb</b>: a higher CI gives a <b>higher climb speed</b>. The aircraft climbs less steeply and reaches the cruise level later and farther away.</li><li><b>Cruise</b>: a higher CI gives a <b>higher Mach number</b> (ECON Mach).</li><li><b>Descent</b>: a higher CI gives a <b>higher descent speed</b>, so a steeper descent and a <b>later top of descent</b>.</li></ul>
<p>With a low CI the aircraft climbs at slower speeds, cruises at MRC and starts down earlier at a lower speed.</p>`,
    acts: [['ci:0', 'CI 0'], ['ci:100', 'CI 100'], ['view:side', 'From the side']],
    x: 'Increasing the cost index increases climb, cruise and descent speeds; the top of descent moves closer to the destination (later descent).',
    q: { q: 'What is the effect of increasing the cost index on the descent?', a: ['Higher descent speed and a later top of descent', 'Lower descent speed and an earlier top of descent', 'No effect, the cost index only affects the cruise', 'Lower descent speed and a later top of descent'], c: 0, why: 'A higher CI gives higher ECON speeds in all phases; a faster descent is steeper, so it starts later (closer to the destination).' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let curLes = -1, LES = null;
function buildLessons() {
  LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'reichweite', open: setupLesson, act, isActive: lesActive, after: lesAfter });
}
// Zahlen im Text
function lesAfter() {
  $$('#lessons [data-v]').forEach(e => {
    if (!SC) return; const k = e.dataset.v, L = SC.lanes, p = P();
    const by = f => L.reduce((a, l) => (f(l) > f(a) ? l : a), L[0]);
    let v = '';
    try {
      if (k === 'far') { const w = by(l => l.run.D); v = w.n + ', ' + nmS(w.run.D); }
      else if (k === 'long') { const w = by(l => l.run.T); v = w.n + ', ' + tS(w.run.T); }
      else if (k === 'vmd') { const C = baseCurves(); v = ktS(C.vmd.ve) + ' IAS'; }
      else if (k === 'mrc') { const C = baseCurves(); v = ktS(C.mrc.ve) + ' IAS, ' + mS(C.mrc.M); }
      else if (k === 'sr') { const C = baseCurves(); v = fmt(C.mrc.sr) + ' NM per tonne (' + (1000 / C.mrc.sr).toFixed(1) + ' kg per NM)'; }
      else if (k === 'opt') v = flS(srByLevel({ ac: S.ac, m: p.m, dT: p.dT }).opt.fl);
      else if (k === 'vmdH') { const C = curves({ ac: S.ac, m: p.m, fl: p.fl, dT: p.dT }); v = ktS(C.minff.ve) + ' IAS, ' + fmt(C.minff.ff) + ' kg/h'; }
      else if (k === 'holdGain') { const a = holdRun({ ac: 'a321', m: p.m, fl: 10000, fuel: p.fuel, spd: 'minff' }), b = holdRun({ ac: 'a321', m: p.m, fl: 30000, fuel: p.fuel, spd: 'minff' }); v = Math.round((b.T - a.T) * 60) + ' min'; }
      else if (k === 'ob') v = ftS(p.ob || 0) + ' above the aerodrome';
      else if (k === 'ridge') { const a = L[0].run.at('x', OBX), b = L[1].run.at('x', OBX); v = 'Vx ' + (a ? ftS(a.h - p.h0) : '—') + ', Vy ' + (b ? ftS(b.h - p.h0) : '—'); }
      else if (k === 'glD') { const l = L.find(x => x.key === 'vmd'); v = nmS(l.run.X) + ' at L/D ' + l.run.ld0.toFixed(1); }
      else if (k === 'ci') v = String(p.ci);
      else if (k === 'econ') { const C = curves({ ac: 'a321', m: p.m, fl: p.fl, ci: p.ci, wind: p.wind }); v = mS(C.econ.M); }
    } catch (err) { v = ''; }
    if (e.textContent !== v) e.textContent = v;
  });
}
// Ausgangswerte je Teil (für jede Lektion neu, damit sie gleich beginnt)
const DEF0 = JSON.parse(JSON.stringify({ range: S.range, hold: S.hold, climb: S.climb, glide: S.glide, ci: S.ci }));
function resetParams(ac) {
  for (const m of Object.keys(DEF0)) Object.assign(S[m], JSON.parse(JSON.stringify(DEF0[m])));
  S.ac = 'a321'; if (ac === 'dash') { S.ac = ''; setAc('dash'); }
}
function setupLesson(k) {
  curLes = k; if (k < 0) return;
  const s = lessonItems[k].set || {};
  resetParams(s.ac);
  const mode = s.mode || 'range';
  if (s.cmp) S[mode].cmp = s.cmp;
  if (s.p) Object.assign(S[mode], s.p);
  if (s.chart) S.chart = s.chart;
  if (s.chart) lastChart[mode] = s.chart;
  S.mode = ''; setMode(mode, s.view);
  setTime(s.t === 'end' ? SC.T : 0); S.play = s.t !== 'end';
  syncUi();
}
// Knöpfe: «tab:…», «view:…», «at:end|start», «ac:a321|dash», «range:speed|alt|wind|mass», «hold:speed|alt|mass», «mode:…»,
// «chart:…», «ci:n», «oei:0|1», «set:teil.schlüssel=wert,…»
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); return; }
  if (k === 'at') { setTime(v === 'end' ? SC.T : 0); S.play = v !== 'end'; syncUi(); return; }
  if (k === 'chart') { S.chart = v; lastChart[S.mode] = v; lastPanel = 0; drawPanels._k = ''; syncUi(); return; }
  if (k === 'mode') { setMode(v); S.play = true; syncUi(); return; }
  if (k === 'ac') { setAc(v); if (S.mode === 'ci') setMode('range'); else refresh(); go(S.view); setTime(0); S.play = true; syncUi(); return; }
  if (k === 'range' || k === 'hold') {
    S[k].cmp = v; if (k === 'range' && v === 'wind' && !S.range.wind) S.range.wind = isJet() ? -100 : -40;
    if (S.mode !== k) setMode(k); else { refresh(); go(S.view); }
    setTime(0); S.play = true; syncUi(); return;
  }
  if (k === 'ci') { S.ci.ci = +v; if (S.mode !== 'ci') setMode('ci'); else refresh(); setTime(0); S.play = true; syncUi(); return; }
  if (k === 'oei') { S.climb.n = v === '1' ? 1 : 2; if (S.mode !== 'climb') setMode('climb'); else { refresh(); go(S.view); } setTime(0); S.play = true; syncUi(); return; }
  if (k === 'set') {
    let mode = S.mode;
    v.split(',').forEach(pr => { const [a, b] = pr.split('='), [m, key] = a.split('.'); S[m][key] = isNaN(+b) ? b : +b; mode = m; });
    if (S.mode !== mode) setMode(mode); else { refresh(); go(S.view); }
    setTime(0); S.play = true; syncUi(); return;
  }
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  if (k === 'view') return S.view === v;
  if (k === 'at' || k === 'tab' || k === 'mode') return false;
  if (k === 'chart') return S.chart === v;
  if (k === 'ac') return S.ac === v;
  if (k === 'range' || k === 'hold') return S[k].cmp === v;
  if (k === 'ci') return S.ci.ci === +v;
  if (k === 'oei') return (S.climb.n === 1) === (v === '1');
  if (k === 'set') return v.split(',').every(pr => { const [a, b] = pr.split('='), [m, key] = a.split('.'); return String(S[m][key]) === b; });
  return false;
}
