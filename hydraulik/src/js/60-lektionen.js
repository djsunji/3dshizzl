// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Teil, Zustand und Ansicht ein.
// Inhalt nach den EASA-Lernzielen 021 (Hydraulik): Grundlagen, Flüssigkeiten und Dichtungen, Behälter, Pumpen, Speicher, Ventile, Aktuatoren.
const LESSONS = [
  { g: 'Force from fluid' },
  { t: 'Pascal’s law', s: 'One pressure, two forces', labels: ['Small piston', 'Large piston', 'Same pressure'],
    set: { mode: 'pas', view: 'all', f: 100 },
    b: `<p>Two pistons stand on the same fluid. The small one is pushed down with 100 lbf. The large one lifts nine times as much.</p>
<ul><li>Pressure in a closed fluid acts <b>equally in all directions</b>. This is <b>Pascal’s law</b>.</li><li><b>Pressure = force ÷ area</b>. 100 lbf on 1 in² gives 100 psi.</li><li><b>Force = pressure × area</b>. The same 100 psi on 9 in² gives 900 lbf.</li><li>An aircraft system works at about <b>3,000 psi</b>, the A350 and A380 at 5,000 psi. High pressure allows small, light parts.</li></ul>`,
    acts: [['f:50', '50 lbf'], ['f:100', '100 lbf'], ['f:200', '200 lbf'], ['view:oil', 'Look at the fluid']],
    x: 'F = p × A. The pressure is the same everywhere in the connected fluid, whatever the size of the piston. Higher system pressure means smaller actuators and pipes for the same force.',
    q: { q: 'A pressure of 3,000 psi acts on a piston of 2 in². How large is the force?', a: ['6,000 lbf', '1,500 lbf', '3,000 lbf', '12,000 lbf'], c: 0, why: 'Force = pressure × area = 3,000 × 2 = 6,000 lbf.' } },
  { t: 'Force is not free', s: 'Less way, same work', labels: ['Small piston', 'Large piston'],
    set: { mode: 'pas', view: 'all', px: 0 },
    b: `<p>Push the small piston all the way down and compare how far the two pistons move.</p>
<ul><li>The small piston goes <b>9 inches</b> down, the large one only <b>1 inch</b> up.</li><li>The volume that leaves one cylinder arrives in the other. Fluid can hardly be <b>compressed</b>.</li><li>So force times distance is the same on both sides. You win force and pay with distance.</li><li>That is why a hydraulic jack answers at once and stays exactly where it is. Air in the system would make it <b>spongy</b>.</li></ul>`,
    acts: [['px:1', 'Push down'], ['px:0', 'Let it come back'], ['px:0.5', 'Half way'], ['view:oil', 'Look at the fluid']],
    x: 'Work in = work out (without friction). Volume moved = area × stroke. The speed of an actuator depends on the flow, its force on the pressure.',
    q: { q: 'What decides how fast a hydraulic actuator moves?', a: ['The flow of fluid into it', 'The system pressure only', 'The size of the reservoir', 'The nitrogen charge'], c: 0, why: 'Speed = flow ÷ piston area. The pressure decides the force.' } },
  { t: 'Seals', s: 'How a soft ring holds 3,000 psi', labels: ['O-ring', 'Back-up ring', 'Pressure side'],
    set: { mode: 'seal', view: 'ring', fluid: 'sky', ring: 'ep', sp: 0 },
    b: `<p>Between piston and cylinder there must be a gap. A soft <b>O-ring</b> in a groove closes it. Raise the pressure and watch its shape.</p>
<ul><li>Without pressure the ring is only squeezed a little.</li><li>The pressure pushes it to the far side of the groove and flattens it. The higher the pressure, the <b>tighter</b> it seals.</li><li>The stiff <b>back-up ring</b> keeps the soft ring from being pressed into the gap.</li><li>Seals fail in two ways: <b>internal</b> leakage past the piston, or <b>external</b> leakage to the outside.</li></ul>`,
    acts: [['sp:0', 'No pressure'], ['sp:1500', '1,500 psi'], ['sp:3000', '3,000 psi'], ['view:all', 'Whole piston']],
    x: 'Internal leakage loses no fluid from the system, but the actuator creeps, the pump works more and the fluid gets warm. External leakage lowers the reservoir level.',
    q: { q: 'What is a sign of internal leakage in an actuator?', a: ['It moves slowly or creeps, while the reservoir level stays the same', 'The reservoir level falls quickly', 'The nitrogen pressure rises', 'The fluid freezes'], c: 0, why: 'The fluid only slips past the piston to the other side and returns to the reservoir.' } },
  { t: 'The right fluid', s: 'Purple, red, and why never to mix', labels: ['O-ring', 'Cylinder wall'],
    set: { mode: 'seal', view: 'ring', fluid: 'min', ring: 'ep', sp: 3000 },
    b: `<p>Someone filled red mineral oil into a system for purple phosphate ester. Look at the ring: it swells, softens and leaks.</p>
<ul><li><b>Phosphate ester</b> (for example Skydrol): purple, used in airliners because it is <b>fire resistant</b>. It attacks skin, eyes and paint. Seals: butyl or <b>EPDM</b> rubber.</li><li><b>Mineral oil</b>: red, used in light aircraft and landing gear struts. It burns more easily. Seals: nitrile or <b>neoprene</b>.</li><li>A good fluid: low viscosity over a wide temperature range, high flash point, no foam, no corrosion, good lubrication.</li><li>Never mix them. A contaminated system must be flushed and its seals replaced.</li></ul>`,
    acts: [['mix:sky/ep', 'Purple, EPDM'], ['mix:min/ep', 'Red, EPDM'], ['mix:min/ni', 'Red, nitrile'], ['mix:sky/ni', 'Purple, nitrile']],
    x: 'Phosphate ester: purple, fire resistant, irritates skin and eyes, butyl or EPDM seals. Mineral: red, flammable, synthetic rubber seals such as neoprene or nitrile. The wrong fluid destroys the seals.',
    q: { q: 'What happens if mineral oil is put into a system designed for phosphate ester fluid?', a: ['The seals are damaged and the system leaks', 'Nothing, the fluids are interchangeable', 'Only the colour changes', 'The system pressure doubles'], c: 0, why: 'Each fluid needs its own seal material. The wrong one makes the seals swell and fail.' } },

  { g: 'Reservoir and pumps' },
  { t: 'The reservoir', s: 'More than a tank', labels: ['Standpipe', 'Bottom outlet', 'Reserve', 'Air pressure'],
    set: { mode: 'res', view: 'all', qty: 0.85 },
    b: `<p>The reservoir is cut open. Two pipes leave it, but they start at different heights. Let the level fall and see who runs dry first.</p>
<ul><li>It stores fluid, makes room for <b>thermal expansion</b>, replaces small leaks and lets air bubbles escape.</li><li>The level changes in normal operation: jacks with a rod on one side hold different volumes, and the accumulator takes fluid too.</li><li>The engine pump draws through a <b>standpipe</b>. If a leak empties the system, the pump stops at the top of this pipe.</li><li>What remains below is the <b>reserve</b> for the emergency pump, which draws from the bottom.</li></ul>`,
    acts: [['qty:0.85', 'Normal level'], ['qty:0.45', 'Leak: level falls'], ['qty:0.22', 'Below the standpipe'], ['view:stand', 'Look at the pipes']],
    x: 'The standpipe keeps a reserve of fluid for the emergency or hand pump. Check the level in the condition the manual asks for, for example accumulator charged and gear down.',
    q: { q: 'Why does the engine-driven pump take its fluid through a standpipe?', a: ['So that a reserve stays in the reservoir for the emergency pump', 'So that the fluid is cooled', 'To raise the system pressure', 'To keep water out of the pump'], c: 0, why: 'After a leak the engine pump can only empty the reservoir down to the top of the standpipe.' } },
  { t: 'Cavitation', s: 'Why the reservoir is pressurised', labels: ['Pump inlet', 'Air pressure', 'Standpipe'],
    set: { mode: 'res', view: 'inlet', air: false, ft: 30000 },
    b: `<p>30,000 ft, and no air pressure on the fluid. Look into the pump inlet: <b>bubbles</b>.</p>
<ul><li>A pump cannot pull fluid. The <b>pressure on the reservoir</b> has to push it in.</li><li>At altitude the outside air is too thin. The pressure at the inlet gets so low that vapour and dissolved air form bubbles. This is <b>cavitation</b>.</li><li>In the pump the bubbles collapse: noise, falling output, and pitted metal.</li><li>Cure: 15 to 50 psi on the fluid, from <b>bleed air</b> or from a small piston driven by system pressure (<b>bootstrap</b> reservoir). A boost pump also helps.</li></ul>`,
    acts: [['ra:0/0', 'Sea level, vented'], ['ra:0/30000', '30,000 ft, vented'], ['ra:1/30000', '30,000 ft, 50 psi'], ['view:all', 'Whole reservoir']],
    x: 'Reservoirs are pressurised to give the pump a positive inlet pressure and so prevent cavitation. Do not say that this raises the system pressure: that is made by the pump and its load.',
    q: { q: 'What is the purpose of pressurising a hydraulic reservoir?', a: ['To prevent cavitation of the pump', 'To increase the system pressure', 'To close the relief valve', 'To charge the accumulator'], c: 0, why: 'The air pressure keeps the pump inlet filled with solid fluid at any altitude.' } },
  { t: 'The gear pump', s: 'The same volume with every turn', labels: ['Suction side', 'Pressure side', 'Fluid between the teeth'],
    set: { mode: 'gear', view: 'gears' },
    b: `<p>Two gears turn in a tight housing. Follow the arrows: the fluid does not go through the middle, it travels <b>around the outside</b>, in the gaps between the teeth.</p>
<ul><li>Left, the teeth separate. The space grows and fluid flows in.</li><li>Right, the teeth mesh. They fill each other’s gaps and squeeze the fluid out.</li><li>Every turn moves the same volume. This is a <b>constant displacement</b> pump: the flow depends only on the <b>speed</b>.</li><li>A pump makes <b>flow</b>. Pressure only appears when something resists the flow.</li></ul>`,
    acts: [['view:gears', 'The gears'], ['view:all', 'Whole system'], ['gn:1', 'Users take fluid'], ['gn:0', 'Nobody takes fluid']],
    x: 'Constant displacement (constant volume) pumps: gear, vane, gerotor, fixed-angle piston pumps. They need a cut-out valve or an unloading valve, otherwise the pressure rises until the relief valve opens.',
    q: { q: 'What does the flow of a constant displacement pump depend on?', a: ['Its speed', 'The system pressure', 'The fluid level in the reservoir', 'The nitrogen charge of the accumulator'], c: 0, why: 'Each turn delivers the same volume, so more turns give more flow.' } },
  { t: 'The cut-out valve', s: 'Rest for the gear pump', labels: ['Cut-out valve', 'Check valve', 'Accumulator', 'Return'],
    set: { mode: 'gear', view: 'all' },
    b: `<p>When no one needs fluid, the gear pump still delivers. The <b>automatic cut-out valve</b> gives this flow a way out. Watch the gauge.</p>
<ul><li>At 3,000 psi the system pressure pushes the spool to the left. The pump line opens to the <b>return</b>: <b>cut-out</b>. The pump idles with almost no load.</li><li>The <b>check valve</b> closes and traps the pressure in the system. The <b>accumulator</b> feeds small leaks.</li><li>When the pressure has dropped to the lower limit (here 2,600 psi), the spring closes the valve: <b>cut-in</b>.</li><li>If it cycles very often, the accumulator has lost its gas or something leaks.</li></ul>`,
    acts: [['view:cut', 'Look at the valve'], ['gn:1', 'Users take fluid'], ['gs:1', 'Valve stuck'], ['gs:0', 'Valve works']],
    x: 'Cut-out (unloading) valve: used with constant displacement pumps. The accumulator behind it lengthens the time between cut-out and cut-in. Frequent cycling points to a leak or a missing accumulator charge.',
    q: { q: 'A system with a constant displacement pump cuts in and out much more often than usual. What is a likely cause?', a: ['The accumulator has lost its nitrogen charge', 'The reservoir is too full', 'The pump speed is too low', 'The fluid is too cold'], c: 0, why: 'Without gas the accumulator stores no pressure. The smallest use lets the pressure drop at once.' } },
  { t: 'The piston pump', s: 'A plate that sets the flow', labels: ['Swash plate', 'Pistons', 'Inlet', 'Outlet', 'Suction side', 'Pressure side'],
    set: { mode: 'pump', view: 'swash', need: 100 },
    b: `<p>Nine pistons sit in a turning block. Their feet slide on a tilted plate that does not turn, the <b>swash plate</b>. So every piston goes in and out once per turn.</p>
<ul><li>On the near side the pistons move <b>out</b> and draw fluid in (blue).</li><li>On the far side the plate pushes them <b>in</b> and fluid goes to the system (red).</li><li>Large angle: long stroke, <b>much flow</b>. Plate upright: no stroke, <b>no flow</b>, although the pump keeps turning.</li><li>This is a <b>variable displacement</b> pump, the standard in airliners.</li></ul>`,
    acts: [['need:140', 'Much flow'], ['need:60', 'Little flow'], ['need:0', 'No flow'], ['view:plate', 'Look at the ports']],
    x: 'Axial piston pump: the angle of the swash plate (cam plate) sets the stroke and so the displacement. Zero angle means zero flow at full pressure.',
    q: { q: 'How does a variable displacement pump change its flow at constant speed?', a: ['The angle of the swash plate changes the stroke of the pistons', 'The number of pistons in use changes', 'A gearbox changes the pump speed', 'The relief valve lets the excess flow out'], c: 0, why: 'A smaller angle gives a shorter stroke, so less fluid per turn.' } },
  { t: 'The compensator', s: 'Constant pressure without a pilot', labels: ['Compensator', 'Control piston', 'Swash plate', 'Spring'],
    set: { mode: 'pump', view: 'comp', need: 60 },
    b: `<p>On top of the pump sits its brain: a small <b>spool</b>. The outlet pressure pushes it from the right, a <b>spring</b> from the left. Change the demand and watch spool and plate.</p>
<ul><li>Users stop: the pressure rises, the spool moves left and lets pressure to the <b>control piston</b>. It pushes the plate upright, the flow drops.</li><li>Users start: the pressure falls, the spring moves the spool back. The control piston drains, the plate tilts, the flow grows.</li><li>The reduction starts at about <b>2,850 psi</b>. At <b>3,000 psi</b> the flow is zero.</li><li>So this system needs <b>no cut-out valve</b>. A relief valve is only the safety net.</li></ul>`,
    acts: [['need:0', 'No demand'], ['need:100', '100 l/min'], ['need:200', 'Too much demand'], ['view:all', 'Whole pump']],
    x: 'Constant pressure pump: it delivers only the flow that is needed and holds the pressure nearly constant. When demand is greater than the maximum flow, the pressure falls.',
    q: { q: 'No hydraulic service is in use, and the engine drives a variable displacement pump. What does the pump do?', a: ['It keeps the system pressure at almost zero flow', 'It stops turning', 'It delivers full flow through the relief valve', 'It lets the pressure fall to zero'], c: 0, why: 'The compensator brings the swash plate close to zero angle. A little flow remains for cooling and lubrication.' } },
  { t: 'Cooling, and the pump switch', s: 'What “pump off” really does', labels: ['Solenoid', 'Case drain', 'Blocking valve', 'Inlet'],
    set: { mode: 'pump', view: 'all', on: false },
    b: `<p>The pilot has switched the engine pump off. Look closely: it is <b>still turning</b>, because the engine drives it.</p>
<ul><li>A <b>solenoid</b> moves the compensator, and the plate goes upright at low pressure. A <b>blocking valve</b> separates the pump from the system.</li><li>Without current the pump works. So it stays available after an electrical failure.</li><li>A small flow always runs through the housing and leaves by the <b>case drain</b>. It cools and lubricates the pump.</li><li>That drain flow passes a filter. Metal chips there are the first sign of a dying pump.</li></ul>`,
    acts: [['on:1', 'Pump on'], ['on:0', 'Pump off'], ['need:0', 'On, but no demand'], ['view:comp', 'Look at the solenoid']],
    x: 'Switching the engine-driven pump off depressurises it; it does not stop it. The solenoid is de-energised in normal operation. Case drain fluid cools the pump, and many aircraft cool this fluid in a heat exchanger in the fuel tank.',
    q: { q: 'What happens when the pilot switches off an engine-driven pump with a depressurising solenoid?', a: ['It keeps turning, but no longer supplies the system', 'A clutch stops it', 'The engine gearbox stops', 'It runs dry'], c: 0, why: 'The drive is mechanical. The solenoid only takes the pressure and the flow away.' } },
  { t: 'The shear neck', s: 'A weak point on purpose', labels: ['Shear neck', 'Drive shaft'],
    set: { mode: 'pump', view: 'shaft', need: 60 },
    b: `<p>The drive shaft has a thin spot, marked in the picture. Break it and see what still turns.</p>
<ul><li>If the pump <b>jams</b>, the neck breaks. The engine gearbox keeps turning and stays unharmed.</li><li>The red marks show it: the left part turns, the right part stands still.</li><li>The system loses this pump for the rest of the flight. The crew sees low pressure.</li><li>Pumps can also be driven by an <b>electric motor</b>, by <b>bleed air</b>, by the airflow (<b>RAT</b>) or by hand.</li></ul>`,
    acts: [['shear:1', 'Pump jams'], ['shear:0', 'New shaft'], ['view:all', 'Whole pump'], ['view:shaft', 'Look at the neck']],
    x: 'The shear section (quill drive) protects the accessory gearbox of the engine if the pump seizes.',
    q: { q: 'What is the purpose of the shear neck in the drive shaft of a hydraulic pump?', a: ['To protect the engine gearbox if the pump seizes', 'To reduce the pump speed', 'To let the pilot disconnect the pump', 'To cool the shaft'], c: 0, why: 'It breaks before the gearbox is damaged.' } },

  { g: 'Stored pressure' },
  { t: 'The accumulator', s: 'A spring made of nitrogen', labels: ['Nitrogen', 'Hydraulic fluid', 'Check valve'],
    set: { mode: 'acc', view: 'all', acc: 'fill' },
    b: `<p>Fluid cannot be squeezed, gas can. In an accumulator the pump presses fluid against a cushion of <b>nitrogen</b>. Three types do the same job.</p>
<ul><li>A floating <b>piston</b>, a rubber <b>bladder</b> or a <b>diaphragm</b> keeps gas and fluid apart.</li><li>It <b>stores</b> pressure for the time when the pump stands still, for example for the brakes.</li><li>It helps the pump when many users start at once, and it <b>absorbs pressure surges</b>.</li><li>It takes up thermal expansion. Always nitrogen: oxygen or air with oil can <b>explode</b>.</li></ul>`,
    acts: [['view:piston', 'Piston'], ['view:bladder', 'Bladder'], ['view:dia', 'Diaphragm'], ['view:all', 'All three']],
    x: 'Purposes of the accumulator: store energy for emergency use, damp pressure fluctuations, support the pump at peak demand, allow for thermal expansion. Filled with nitrogen.',
    q: { q: 'Which gas is an accumulator charged with?', a: ['Nitrogen', 'Oxygen', 'Hydrogen', 'Carbon monoxide'], c: 0, why: 'Nitrogen does not react with the fluid. Oxygen together with oil can explode.' } },
  { t: 'Reading the gauge', s: '1,000 or 3,000?', labels: ['Nitrogen', 'Hydraulic fluid', 'Floating piston'],
    set: { mode: 'acc', view: 'piston', acc: 'empty' },
    b: `<p>The gauge sits on the gas side. Without any fluid pressure it already shows <b>1,000 psi</b>: the nitrogen charge.</p>
<ul><li>Start the pump. As soon as fluid enters, the piston floats, and both sides have the <b>same pressure</b>.</li><li>The gauge goes up to 3,000 psi. It never shows 4,000: the pressures do <b>not add up</b>.</li><li>At 3,000 psi the gas is squeezed to one third. The other two thirds are fluid.</li><li>To check the charge, the fluid pressure must be <b>zero</b> first. Otherwise you read the system.</li></ul>`,
    acts: [['acc:empty', 'No fluid pressure'], ['acc:fill', 'Pump on'], ['pre:500', 'Charge 500 psi'], ['pre:1000', 'Charge 1,000 psi']],
    x: 'Charged with 1,000 psi and system at 3,000 psi: the gauge reads 3,000 psi. System pressure below the charge: the gauge reads the charge.',
    q: { q: 'An accumulator is charged with 1,000 psi of nitrogen. The system is then pressurised to 3,000 psi. What does the accumulator gauge show?', a: ['3,000 psi', '1,000 psi', '4,000 psi', '2,000 psi'], c: 0, why: 'Fluid compresses the gas until both have the same pressure.' } },
  { t: 'Braking without a pump', s: 'How many times?', labels: ['Hydraulic fluid', 'Nitrogen', 'Check valve'],
    set: { mode: 'acc', view: 'piston', acc: 'full' },
    b: `<p>The pump is off. Only the accumulator feeds the brakes now. Brake several times and watch the gauge.</p>
<ul><li>Each braking takes a little fluid. The gas expands and the pressure falls <b>step by step</b>.</li><li>Down at the nitrogen charge the last fluid is gone. The brake pressure then drops <b>suddenly to zero</b>.</li><li>The gauge still shows the gas. So a reading equal to the charge means: <b>empty</b>.</li><li>A <b>check valve</b> keeps the pressure from escaping back to the dead pump. The same store holds the parking brake.</li></ul>`,
    acts: [['acc:use', 'Brake once'], ['acc:fill', 'Refill'], ['view:all', 'All types'], ['pre:2000', 'Charge 2,000 psi']],
    x: 'The brake accumulator allows a limited number of brake applications. Do not pump the brakes: each release wastes fluid. A charge that is too high or too low leaves less usable fluid.',
    q: { q: 'All pumps have failed, and the brakes work on the accumulator. How should you brake?', a: ['With one steady application, without pumping', 'With many short applications', 'Only below 30 kt', 'With the parking brake on and off'], c: 0, why: 'Every application uses up fluid from the accumulator, and there are only a few.' } },
  { t: 'Pressure surges', s: 'When fluid hits a closed door', labels: ['Nitrogen', 'Hydraulic fluid'],
    set: { mode: 'acc', view: 'all', acc: 'full', damp: false },
    b: `<p>A valve slams shut while fluid is rushing through the pipe. The moving fluid has nowhere to go. Compare the curve with and without accumulator.</p>
<ul><li><b>Without</b>: the pressure jumps far above 3,000 psi and swings to and fro. The pipes knock. This is <b>hydraulic hammering</b>.</li><li><b>With</b>: the nitrogen gives way, and only a small wave is left.</li><li>It also smooths the small pulses that a piston pump makes with every stroke.</li><li>Hammering in the pipes can therefore mean: the accumulator has <b>lost its charge</b>.</li></ul>`,
    acts: [['damp:0', 'Without'], ['damp:1', 'With accumulator'], ['view:piston', 'Look at the piston'], ['view:all', 'All three']],
    x: 'High-frequency vibration or hammering in the system often points to a low or missing gas charge in the accumulator.',
    q: { q: 'High-frequency hammering is heard in a hydraulic system. What is the most likely cause?', a: ['Too little gas pressure in the accumulator', 'Too much fluid in the reservoir', 'A clogged return filter', 'A closed shut-off valve in the fuel system'], c: 0, why: 'Without the gas cushion nothing damps the pressure pulses.' } },

  { g: 'Valves and filter' },
  { t: 'The filter', s: 'A button that warns', labels: ['Filter element', 'Bypass valve', 'Red button'],
    set: { mode: 'val', v: 'fil', vs: 10 },
    b: `<p>The fluid comes in at the left, flows down around the pleated paper, passes to the inside and leaves clean. Now let the element clog.</p>
<ul><li>Dirt makes the way harder: the <b>pressure drop</b> across the filter grows.</li><li>At a set difference the <b>red button</b> pops out. It tells the mechanic to change the element, long before anything fails.</li><li>If it gets worse, the <b>bypass valve</b> opens. Dirty fluid is better than no fluid.</li><li>Filters sit in the pressure line, the return line and the case drain. Some return and pressure filters have a bypass, some do not.</li></ul>`,
    acts: [['val:fil/10', 'Clean'], ['val:fil/75', 'Button pops out'], ['val:fil/95', 'Bypass opens'], ['view:all', 'All nine valves']],
    x: 'Differential pressure across the filter moves the pop-out indicator. Bypass open: the system keeps working with unfiltered fluid.',
    q: { q: 'The red button on a hydraulic filter has popped out. What does it mean?', a: ['The pressure drop across the filter is too large, the element is clogged', 'The system pressure is too high', 'The reservoir is empty', 'The accumulator needs nitrogen'], c: 0, why: 'The button reacts to the difference in pressure before and after the element.' } },
  { t: 'The check valve', s: 'One way only', labels: ['Ball', 'Spring', 'Arrow'],
    set: { mode: 'val', v: 'chk', vs: 'fwd' },
    b: `<p>The simplest valve of all: a ball, a seat and a weak spring. Turn the pressure around.</p>
<ul><li>Flow <b>with</b> the arrow: the ball lifts, the fluid passes.</li><li>Pressure from <b>behind</b>: the ball is pressed on its seat. The higher the pressure, the tighter it closes.</li><li>The <b>arrow</b> on the housing shows the direction of free flow.</li><li>It sits behind every pump, so that one pump cannot drive the other backwards, and in front of accumulators. Also called <b>non-return valve</b>.</li></ul>`,
    acts: [['val:chk/fwd', 'Forwards'], ['val:chk/rev', 'From behind'], ['val:chk/hold', 'No flow'], ['view:all', 'All nine valves']],
    x: 'Non-return (check) valve: flow in one direction only. The arrow shows the direction of flow.',
    q: { q: 'Where would you expect a check valve?', a: ['Behind a pump, to stop fluid flowing back into it', 'In the vent of the reservoir', 'Between the two sides of a jack', 'In the sight glass'], c: 0, why: 'It keeps the pressure in the system when the pump stops.' } },
  { t: 'The relief valve', s: 'The last line of defence', labels: ['Poppet', 'Spring', 'Return'],
    set: { mode: 'val', v: 'rel', vs: 3000 },
    b: `<p>System pressure presses on the poppet from below, a strong spring holds it down. Raise the pressure with the buttons or the slider in the Valves tab.</p>
<ul><li>Below its setting the valve is <b>closed</b>. At 3,000 psi nothing happens.</li><li>Above the setting (here 3,450 psi) it opens and lets fluid back to the reservoir.</li><li>It is a <b>safety device</b>, for the case that the pump control fails. It is set above the normal pressure.</li><li>While it is open, all the pump power turns into <b>heat</b>. A small version, the <b>thermal relief valve</b>, protects closed-off pipes when trapped fluid warms up.</li></ul>`,
    acts: [['val:rel/2500', '2,500 psi'], ['val:rel/3000', '3,000 psi'], ['val:rel/3600', '3,600 psi'], ['tab:val', 'Use the slider']],
    x: 'The relief valve limits the pressure if the pressure regulation fails. The excess fluid returns to the reservoir. Thermal relief valves protect blocked lines.',
    q: { q: 'What is the purpose of a pressure relief valve?', a: ['To limit the system pressure if the pressure control fails', 'To keep the pressure at its normal value all the time', 'To supply the essential users first', 'To pressurise the reservoir'], c: 0, why: 'It is a back-up. The normal pressure is set by the pump compensator or the cut-out valve.' } },
  { t: 'The selector valve', s: 'Gear up, gear down', labels: ['Spool', 'Pressure', 'Return', 'Jack'],
    set: { mode: 'val', v: 'sel', vs: -1 },
    b: `<p>One spool, four connections: pressure, return and the two sides of a jack. Move the spool and follow both flows.</p>
<ul><li>One side of the jack gets pressure. At the same moment the other side opens to <b>return</b>. Without that way out, the piston could not move.</li><li>Shift the spool the other way and everything is reversed.</li><li>In <b>neutral</b> both ports are closed. The trapped fluid holds the jack: a <b>hydraulic lock</b>.</li><li>The spool is moved by a lever, by a solenoid or by pilot pressure.</li></ul>`,
    acts: [['val:sel/-1', 'Extend'], ['val:sel/0', 'Neutral'], ['val:sel/1', 'Retract'], ['view:all', 'All nine valves']],
    x: 'A selector valve connects one side of the actuator to pressure and the other to return. It sets the direction of movement.',
    q: { q: 'A selector valve sends pressure to one side of a jack. What happens to the fluid on the other side?', a: ['It flows through the selector valve back to the reservoir', 'It is compressed', 'It flows into the accumulator', 'It stays in the jack'], c: 0, why: 'The selector opens the return line at the same time as the pressure line.' } },
  { t: 'The shuttle valve', s: 'Normal or emergency', labels: ['Shuttle', 'Normal system', 'Emergency system', 'To the gear'],
    set: { mode: 'val', v: 'shu', vs: 'norm' },
    b: `<p>Two sources, one user. Between them slides a small <b>shuttle</b>. Let the normal system fail.</p>
<ul><li>The higher pressure pushes the shuttle to the other side and feeds the user.</li><li>At the same time the dead line is <b>closed off</b>. The emergency pressure cannot escape into the broken pipe.</li><li>Nobody has to switch anything: the pressure does it.</li><li>Typical places: landing gear and brakes with a second supply, from another system or from a nitrogen bottle.</li></ul>`,
    acts: [['val:shu/norm', 'Normal system'], ['val:shu/emer', 'Normal system fails'], ['tab:val', 'Open the Valves tab'], ['view:all', 'All nine valves']],
    x: 'Shuttle valve: connects a user to one of two supplies and isolates the other. Used for the alternate supply of gear or brakes.',
    q: { q: 'What does a shuttle valve do?', a: ['It lets a user be supplied from either of two sources and isolates the failed one', 'It limits the maximum pressure', 'It moves fluid between two reservoirs', 'It slows the extension of the landing gear'], c: 0, why: 'The higher pressure moves the shuttle and closes the port with the lower pressure.' } },
  { t: 'The priority valve', s: 'Flight controls first', labels: ['Essential users', 'Heavy users', 'Poppet'],
    set: { mode: 'val', v: 'pri', vs: 3000 },
    b: `<p>The upper line runs straight to the flight controls. The way to gear and flaps leads through a valve with a spring. Lower the system pressure.</p>
<ul><li>At normal pressure the valve is open, and <b>everyone</b> gets fluid.</li><li>When the pressure falls, for example with only a small pump left, the spring <b>closes</b> the valve.</li><li>The heavy users stop. What is left goes to the <b>flight controls</b>.</li><li>Also called <b>pressure maintaining valve</b>. It looks like a relief valve, but it closes at <b>low</b> pressure and its outlet is a user, not the return.</li></ul>`,
    acts: [['val:pri/3000', '3,000 psi'], ['val:pri/1500', '1,500 psi'], ['tab:val', 'Use the slider'], ['view:all', 'All nine valves']],
    x: 'The priority valve cuts off the non-essential (heavy) users at low pressure, so that the essential ones such as flight controls keep their pressure.',
    q: { q: 'The system pressure falls because a pump has failed. What does the priority valve do?', a: ['It cuts off the heavy users such as gear and flaps', 'It cuts off the flight controls', 'It opens the return line', 'It starts the electric pump'], c: 0, why: 'The remaining pressure is kept for the essential services.' } },
  { t: 'The hydraulic fuse', s: 'It counts the fluid', labels: ['Piston', 'To the brake', 'Seat'],
    set: { mode: 'val', v: 'fus', vs: 'brake' },
    b: `<p>In normal braking the small piston moves a little to and fro. Now burst the brake line.</p>
<ul><li>Fluid rushes through and carries the piston along, until it sits on its seat: <b>closed</b>.</li><li>Only a small amount is lost. The rest of the system lives on.</li><li>This type closes after a certain <b>volume</b>. Others close when the <b>flow</b> is too fast.</li><li>It sits in front of vulnerable pipes, such as the lines to the wheel brakes. When the line is repaired and pressure is released, the spring resets it.</li></ul>`,
    acts: [['val:fus/brake', 'Normal braking'], ['val:fus/burst', 'Line bursts'], ['val:fus/reset', 'Repaired'], ['view:all', 'All nine valves']],
    x: 'A hydraulic fuse shuts off a line after a large leak. Unlike an electrical fuse it is not destroyed. Unlike a relief valve it does not react to high pressure.',
    q: { q: 'What does a hydraulic fuse protect against?', a: ['Loss of the fluid after a line downstream has burst', 'Pressure above the limit', 'Overheating of the pump', 'Dirt in the fluid'], c: 0, why: 'It closes when too much fluid passes and so saves the rest of the system.' } },
  { t: 'Less pressure, less speed', s: 'Reducing valve and restrictor', labels: ['Spool', 'High pressure', 'Reduced pressure', 'Poppet with a small hole'],
    set: { mode: 'val', v: 'red', vs: 3000 },
    b: `<p>Not every user can take the full 3,000 psi at full speed. Two valves help.</p>
<ul><li><b>Pressure reducing valve</b>: its own outlet pressure pushes the spool up and throttles the inlet. 3,000 psi come in, a steady <b>1,000 psi</b> go out.</li><li>If the inlet pressure is already lower, it simply stays open.</li><li><b>One-way restrictor</b>: free flow in one direction. In the other the poppet sits, and only a small hole is left.</li><li>So the landing gear goes up quickly but comes down <b>slowly</b>, although its weight and the airflow pull it. Flaps use it too.</li></ul>`,
    acts: [['val:red/3000', 'Reduce 3,000 psi'], ['val:red/600', 'Inlet 600 psi'], ['val:res/free', 'Restrictor: free'], ['val:res/slow', 'Restrictor: slow']],
    x: 'Reducing valve: lower constant pressure for one user. Restrictor: limits the flow and so the speed, not the final pressure. A one-way restrictor in the gear line prevents a too rapid extension.',
    q: { q: 'Why is a one-way restrictor fitted in the up line of a landing gear jack?', a: ['To limit the speed of extension', 'To limit the speed of retraction', 'To increase the force during retraction', 'To lock the gear up'], c: 0, why: 'During extension the fluid leaving the up side must squeeze through the small hole. Retraction is not slowed.' } },

  { g: 'Actuators' },
  { t: 'Jacks', s: 'Stronger out, faster in', labels: ['Piston', 'Piston rod', 'Port A', 'Port B'],
    set: { mode: 'jack', jk: 'da', jd: 1, view: 'all' },
    b: `<p>Pressure on the left pushes the rod out, pressure on the right pulls it in. Compare force and speed in the two directions.</p>
<ul><li>Extending: the pressure acts on the <b>whole</b> piston. 3,000 psi on 4 in² give 12,000 lbf.</li><li>Retracting: the rod covers part of the area. <b>Less force</b>, but the smaller space fills <b>faster</b>.</li><li><b>Hold</b>: both ports closed. The jack is locked by its own fluid.</li><li>A <b>hydraulic motor</b> turns pressure into rotation. It is built like a piston pump that runs backwards, for example for flaps.</li></ul>`,
    acts: [['jd:1', 'Extend'], ['jd:0', 'Hold'], ['jd:-1', 'Retract'], ['view:pis', 'Look at the piston']],
    x: 'Double-acting unbalanced jack: greater force in extension (full area), greater speed in retraction (annular area), at the same pressure and flow.',
    q: { q: 'A double-acting jack has its rod on one side. Compared with extension, retraction at the same pressure and flow is:', a: ['weaker, but faster', 'stronger and faster', 'stronger, but slower', 'exactly the same'], c: 0, why: 'The rod reduces the area. Less area means less force and less volume to fill.' } },
  { t: 'Three kinds of jack', s: 'Which one for what', labels: ['Piston', 'Return spring', 'Piston rod', 'Vent'],
    set: { mode: 'jack', jk: 'sa', jd: 1, view: 'all' },
    b: `<p>This jack has only one fluid port. Let it retract and see who does the work.</p>
<ul><li><b>Single acting</b>: pressure in one direction, a <b>spring</b> brings it back. For brakes and up-lock releases.</li><li><b>Double acting, unbalanced</b>: rod on one side. For landing gear and doors.</li><li><b>Balanced</b>: rod through both ends. Same area, same force and speed both ways. For steering and flight controls.</li><li>At the end of the stroke many jacks have a <b>cushion</b>, so that the piston does not hit the end hard.</li></ul>`,
    acts: [['jk:sa', 'Single acting'], ['jk:da', 'Double acting'], ['jk:eq', 'Balanced'], ['jd:-1', 'Retract']],
    x: 'Single acting: hydraulic power in one direction, spring return. Balanced actuator: equal force and speed in both directions.',
    q: { q: 'Which jack gives the same force and speed in both directions?', a: ['A balanced jack with a rod on both sides', 'A single-acting jack', 'A jack with a rod on one side', 'A jack with a return spring'], c: 0, why: 'The areas on both sides of the piston are equal.' } },
  { t: 'Servo control', s: 'The aileron follows the stick', labels: ['Servo valve', 'Fixed piston rod', 'Moving body', 'Aileron', 'Stick'],
    set: { mode: 'servo', view: 'all', u: 0 },
    b: `<p>The piston rod is fixed to the wing. The <b>body</b> moves and takes the aileron with it. Inside the same body sits the <b>servo valve</b>. Move the stick.</p>
<ul><li>The stick only shifts a light spool. That opens the valve, and pressure moves the body.</li><li>The body moves the <b>same way</b> as the spool, until it has caught up. Then the valve is closed again: <b>follow-up</b>, or feedback.</li><li>So every stick position gives one aileron position.</li><li>With the valve closed the fluid is trapped. Air loads cannot push the aileron back: the control is <b>irreversible</b>.</li></ul>`,
    acts: [['u:-1', 'Stick left'], ['u:0', 'Neutral'], ['u:1', 'Stick right'], ['view:valve', 'Look at the valve']],
    x: 'Powered flying control: servo valve plus follow-up. A fully powered control is irreversible, so the pilot feels no air loads. It needs artificial feel and no trim tabs or mass balance against flutter in the usual sense.',
    q: { q: 'Why does a fully powered flight control need an artificial feel system?', a: ['The control is irreversible, so no air loads reach the stick', 'The hydraulic pressure is too low', 'The servo valve is too heavy to move', 'The control surface has a trim tab'], c: 0, why: 'The trapped fluid takes all the air loads. Without artificial feel the pilot could overstress the aircraft without noticing.' } },
  { t: 'When the pressure is gone', s: 'Flying by hand', labels: ['Servo valve', 'Moving body', 'Stick', 'Aileron'],
    set: { mode: 'servo', view: 'all', u: 0, pl: true },
    b: `<p>No pressure. Move the stick: first nothing happens, then the rod touches its stop in the valve and pulls the whole body along.</p>
<ul><li>This is <b>manual reversion</b>. The controls are heavy, and there is a small dead movement around neutral.</li><li>A <b>bypass</b> connects both sides of the piston, so that the fluid does not block the movement.</li><li>Large aircraft cannot be flown like that. They have <b>two or three systems</b> and several actuators at every surface.</li><li>An actuator without pressure is then used as a <b>damper</b> against flutter.</li></ul>`,
    acts: [['u:-1', 'Stick left'], ['u:1', 'Stick right'], ['pl:0', 'Pressure back'], ['pl:1', 'Pressure lost']],
    x: 'Without manual reversion, loss of all hydraulic systems would mean loss of control. That is why such aircraft have independent systems and a RAT.',
    q: { q: 'Two actuators move one aileron, and one of them has lost its pressure. What must this one be able to do?', a: ['Let the fluid pass from one side of the piston to the other', 'Lock the aileron in place', 'Take over the full load', 'Pump fluid back to the reservoir'], c: 0, why: 'A bypass (damping mode) lets the other actuator move the surface. A locked actuator would jam it.' } },

  { g: 'The whole circuit' },
  { t: 'From tank to jack', s: 'Every part in its place', labels: ['Reservoir', 'Pump', 'Filter', 'Accumulator', 'Selector valve', 'Jack'],
    set: { mode: 'cir', view: 'all', sel: 0 },
    b: `<p>Now all the parts work together. Red is pressure, blue is return. Move the jack and follow the fluid.</p>
<ul><li><b>Reservoir</b>, <b>pump</b>, <b>filter</b>, <b>check valve</b>: this is the supply.</li><li>The <b>accumulator</b> and the <b>relief valve</b> hang on the pressure line.</li><li>The <b>selector valve</b> sends the pressure to one side of the jack, and the other side back to the reservoir.</li><li>While the jack moves, the pressure dips a little and the pump swings to more flow. When it stops, the flow goes back to almost zero.</li></ul>`,
    acts: [['sel:1', 'Extend'], ['sel:0', 'Neutral'], ['sel:-1', 'Retract'], ['tab:cir', 'Look at the pressure curve']],
    x: 'Order in the pressure line: reservoir, pump, filter, check valve, accumulator, selector, actuator, return. Relief valve between pressure and return line.',
    q: { q: 'Between which two lines is the system relief valve fitted?', a: ['Between the pressure line and the return line', 'Between the two sides of the jack', 'Between reservoir and pump inlet', 'Between nitrogen and fluid'], c: 0, why: 'It lets excess fluid flow from the pressure line back to the reservoir.' } },
  { t: 'What has failed?', s: 'Read the signs', labels: ['Pump', 'Relief valve', 'Accumulator', 'Reservoir'],
    set: { mode: 'cir', view: 'all', sel: 0, fault: 'pump' },
    b: `<p>The pump has failed. The gauge still shows almost 3,000 psi: that is only the accumulator. Move the jack and watch how long it lasts. Then try the other faults.</p>
<ul><li><b>Pump fails</b>: the pressure stays at first, then each movement takes some away.</li><li><b>Compensator stuck</b>: full flow all the time. The pressure climbs until the <b>relief valve</b> opens, and the fluid gets <b>hot</b>.</li><li><b>Leak</b>: the <b>level</b> falls while the pressure is still normal. The pressure goes only when the standpipe runs dry.</li><li>So read both: pressure <b>and</b> quantity. And temperature.</li></ul>`,
    acts: [['fault:pump', 'Pump fails'], ['fault:comp', 'Compensator stuck'], ['fault:leak', 'Leak'], ['sel:1', 'Extend the jack'], ['sel:-1', 'Retract the jack'], ['reset:1', 'All repaired']],
    x: 'Falling quantity with normal pressure: external leak. Low pressure with normal quantity: pump failure. High temperature: relief valve open, internal leakage or a pump without cooling flow.',
    q: { q: 'The hydraulic quantity falls slowly, while the pressure is still normal. What is the most likely fault?', a: ['An external leak', 'A failed pump', 'A clogged filter', 'A sheared pump drive'], c: 0, why: 'The pump holds the pressure as long as it gets fluid. A failed pump would lower the pressure but not the quantity.' } },
];
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'hydraulik', open: openLesson, act, isActive }); }
function openLesson(k) {
  const s = LESSONS.filter(x => x.t)[k].set, d = (n, v) => s[n] === undefined ? v : s[n]; S.play = true;
  S.f = d('f', 100); S.pgo = s.px === undefined; S.pto = d('px', 0); S.fluid = d('fluid', 'sky'); S.ring = d('ring', 'ep'); S.sp = d('sp', 3000); S.jk = d('jk', 'da'); S.jd = d('jd', 1); S.u = d('u', 0); S.pl = d('pl', false);
  S.need = d('need', 60); S.rpm = 3800; S.on = d('on', true); S.shear = false; S.gneed = false; S.gstuck = false; S.ft = d('ft', 0); S.air = d('air', true); S.qty = d('qty', 0.85); S.damp = d('damp', true); S.pre = 1000;
  if (s.acc) { AS.sur = s.damp === undefined ? -1 : 0; AS.use = 0; AS.pump = s.acc === 'fill'; AS.v = s.acc === 'full' ? R.accV(3000, 1000) : 0; }
  if (s.v) { S.v = s.v; S.vs[s.v] = s.vs; } S.sel = d('sel', 0); S.fault = d('fault', ''); S.pump = true; if (s.mode === 'cir') { Object.assign(CS, R.newCir()); TR.cir.length = 0; }
  if (s.mode === 'jack' && B.jack) B.jack.k[S.jk].x = -1; setMode(s.mode, s.mode === 'val' ? 'one' : s.view); syncUi();
}
