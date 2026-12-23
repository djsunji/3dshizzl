// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Teil, Hebel, Wetter und Ansicht ein.
// Inhalt nach den EASA-Lernzielen 021 (Kolbenmotor): Vergaser, Vereisung, Vorwärmung, Gemisch. Quellen im README.
const LESSONS = [
  { g: 'Inside the carburettor' },
  { t: 'Air pulls the fuel out', s: 'The venturi', labels: ['Venturi', 'Main nozzle', 'Throttle valve', 'Float chamber'],
    set: { mode: 'carb', view: 'throat', thr: 0.6 },
    b: `<p>The carburettor is cut open. Air comes from below and must squeeze through the narrow <b>venturi</b>. There it speeds up, and its pressure falls.</p>
<ul><li>The fuel in the float chamber stands under normal air pressure. In the venturi the pressure is lower. This <b>pressure difference</b> pushes fuel out of the main nozzle.</li><li>More air means a bigger difference, so more fuel. The carburettor meters by itself.</li><li>The <b>throttle valve</b> above the nozzle decides how much air the engine gets. The pilot moves this valve with the throttle.</li></ul>`,
    acts: [['thr:0.25', 'A little throttle'], ['thr:0.6', 'Cruise'], ['thr:1', 'Full throttle'], ['view:carb', 'Whole carburettor']],
    x: 'Bernoulli in the venturi: higher speed, lower static pressure. The difference between float chamber and venturi draws the fuel through the main nozzle. The throttle valve sits downstream of the venturi.',
    q: { q: 'What makes the fuel flow out of the main nozzle?', a: ['The lower pressure in the venturi compared with the float chamber', 'The pressure of the engine-driven fuel pump', 'The weight of the fuel in the tanks', 'The heat of the engine'], c: 0, why: 'The float chamber stands under air pressure, the venturi below it. The pump only fills the float chamber.' } },
  { t: 'The float keeps the level', s: 'Like in a toilet cistern', labels: ['Float', 'Needle valve', 'Float chamber', 'Main jet'],
    set: { mode: 'carb', view: 'bowl', thr: 0.6 },
    b: `<p>The brass <b>float</b> swims on the fuel. When the level falls, it sinks and opens the <b>needle valve</b>. Fresh fuel runs in until the float lifts the needle shut again.</p>
<ul><li>The level stays just <b>below</b> the opening of the nozzle. So no fuel runs out while the engine stands still.</li><li>Level too <b>high</b>: mixture too rich. Level too <b>low</b>: mixture too lean.</li><li>If the needle leaks or the float has a hole, the carburettor <b>floods</b>: fuel drips out, and there is a danger of fire.</li><li>A float needs gravity. In inverted flight or with negative g the engine cuts out.</li></ul>`,
    acts: [['thr:0.15', 'Little fuel used'], ['thr:1', 'Much fuel used'], ['view:throat', 'Look at the nozzle']],
    x: 'Float and needle valve hold a constant fuel level in the float chamber, slightly below the nozzle. A float carburettor does not suit negative g.',
    q: { q: 'The float level is set too high. What follows?', a: ['The mixture becomes too rich', 'The mixture becomes too lean', 'The engine gets no fuel at idle', 'The throttle valve sticks'], c: 0, why: 'With a high level the fuel has a shorter way to the nozzle, so more fuel flows for the same air.' } },
  { t: 'Idling', s: 'When the venturi is too weak', labels: ['Idle holes', 'Throttle valve', 'Main nozzle'],
    set: { mode: 'carb', view: 'plate', thr: 0.02, gnd: 1 },
    b: `<p>The throttle valve is almost closed. So little air flows that the venturi cannot lift any fuel. But at the <b>edge of the valve</b> the engine sucks strongly.</p>
<ul><li>There, small <b>idle holes</b> in the wall deliver the fuel, through their own idle jet.</li><li>Open the throttle a little, and the edge passes the second hole. It bridges the gap until the main nozzle works.</li><li>The idle circuit works up to about <b>1,100 rpm</b>.</li><li>The mixture at idle is <b>rich</b>, because the cylinders still hold a lot of old exhaust gas. Idling for long fouls the spark plugs.</li></ul>`,
    acts: [['thr:0.02', 'Idle'], ['thr:0.13', 'Just off idle'], ['thr:0.4', 'Main nozzle takes over'], ['view:throat', 'Look at the nozzle']],
    x: 'At idle the fuel comes from the idle jet at the edge of the throttle valve, where the pressure is lowest. The main nozzle does not flow yet.',
    q: { q: 'Where does the engine get its fuel at idle?', a: ['From small holes near the edge of the throttle valve', 'From the main nozzle in the venturi', 'From the accelerator pump', 'From the primer'], c: 0, why: 'The narrow gap at the almost closed throttle valve gives a strong suction just there.' } },
  { t: 'Opening the throttle fast', s: 'The accelerator pump', labels: ['Accelerator pump', 'Throttle valve', 'Main nozzle'],
    set: { mode: 'carb', view: 'carb', thr: 0.15 },
    b: `<p>In the next step you open the throttle fast. Then watch the <b>pump</b> on the right. Air is light and rushes in at once. Fuel is heavy and comes <b>too late</b>. For a moment the mixture would be too lean, and the engine would cough.</p>
<ul><li>The <b>accelerator pump</b> is linked to the throttle. When you open it quickly, a piston squirts extra fuel into the air.</li><li>Still, open the throttle <b>smoothly</b>, over about two to three seconds.</li><li>Never pump the throttle to start the engine. Fuel can collect in the air box and catch <b>fire</b> when the engine backfires.</li><li>Many carburettors also enrich the mixture near <b>full throttle</b>. The extra fuel cools the cylinders.</li></ul>`,
    acts: [['pump:1', 'Open it fast'], ['thr:0.15', 'Close it again'], ['thr:1', 'Full throttle: extra fuel']],
    x: 'The accelerator pump prevents a lean mixture when the throttle is opened rapidly. The power enrichment (economiser) richens the mixture at full throttle to cool the engine and to prevent detonation.',
    q: { q: 'What is the purpose of the accelerator pump?', a: ['To prevent a too lean mixture when the throttle is opened quickly', 'To raise the fuel pressure in climb', 'To keep the float chamber full', 'To stop the engine'], c: 0, why: 'The fuel flow lags behind the air flow. The pump fills this gap.' } },
  { t: 'The mixture lever', s: 'A valve in the fuel channel', labels: ['Mixture valve', 'Main jet', 'Main nozzle'],
    set: { mode: 'carb', view: 'carb', thr: 0.5, gnd: 1 },
    b: `<p>The red lever in the cockpit moves the <b>mixture valve</b> in the float chamber. Pull it out and the needle goes down: less fuel for the same air.</p>
<ul><li>Lever fully in: <b>full rich</b>. Pulling it out is called <b>leaning</b>.</li><li>Fully out: <b>idle cut-off</b>. No fuel at all. This is how you stop the engine.</li><li>Why not with the ignition? With the cut-off, no fuel stays in the cylinders. If someone turns the propeller later, the engine cannot fire by accident.</li><li>Just before it stops, the rpm rises by <b>25 to 50</b>. This shows that the idle mixture is set a little rich, as it should be.</li></ul>`,
    acts: [['mix:1', 'Full rich'], ['mix:0.6', 'Leaned'], ['mix:0', 'Idle cut-off'], ['restart:1', 'Start again']],
    x: 'The engine is stopped with the mixture lever in idle cut-off, so that no combustible mixture remains in the cylinders. After that, switch the magnetos off.',
    q: { q: 'Why is the engine stopped with the mixture control and not with the ignition?', a: ['So that no fuel remains in the cylinders', 'To save the battery', 'Because the magnetos cannot be switched off', 'To cool the cylinder heads'], c: 0, why: 'Fuel left in the cylinders could ignite when the propeller is moved by hand, for example with a faulty magneto switch.' } },

  { g: 'How ice gets in' },
  { t: 'A refrigerator in the engine', s: 'Three reasons for the cold', labels: ['Outside air', 'In the venturi', 'At the throttle'],
    set: { mode: 'carb', view: 'temp', thr: 0.45, T: 18, Td: 6 },
    b: `<p>It is 18 °C outside. Read the temperature at the throttle valve: far below freezing. The colour of the arrows shows the temperature.</p>
<ul><li>The <b>fuel evaporates</b> and takes the heat for this from the air. This is the biggest part.</li><li>In the <b>venturi</b> the air speeds up and cools a little.</li><li>Behind the partly closed <b>throttle valve</b> the pressure falls, and the air expands and cools again.</li><li>Altogether the air can become more than <b>30 °C</b> colder. Any moisture in it freezes to the metal.</li></ul>`,
    acts: [['thr:0.12', 'Throttle nearly closed'], ['thr:0.45', 'Cruise'], ['thr:1', 'Full throttle'], ['tab:carb', 'Temperature curve']],
    x: 'Carburettor icing comes from the evaporation of the fuel and the expansion of the air at venturi and throttle valve. It can happen at outside temperatures far above freezing.',
    q: { q: 'What cools the air in a float carburettor the most?', a: ['The evaporation of the fuel', 'Contact with the cold metal', 'The propeller slipstream', 'The fuel temperature in the tank'], c: 0, why: 'Evaporation needs heat, and the fuel takes it from the air. The pressure drop adds more cooling.' } },
  { t: 'Throttle ice', s: 'The passage gets narrower', labels: ['Ice', 'Throttle valve', 'At the throttle'],
    set: { mode: 'carb', view: 'plate', thr: 0.46, T: 12, Td: 11, fast: 30 },
    b: `<p>Time runs 30 times faster. Ice grows on the wall behind the throttle valve and on the valve itself. The engine gets less and less air.</p>
<ul><li>The ice acts like a hand that slowly <b>closes the throttle</b>. Rpm and power fall.</li><li>It also disturbs the air flow. The mixture gets <b>richer</b>, and the engine starts to run rough.</li><li>In the end the valve can <b>freeze solid</b>, or the engine stops.</li><li>It builds up slowly. Many pilots notice it only when much power is already gone.</li></ul>`,
    acts: [['clear:1', 'Start again'], ['fast:1', 'Real time'], ['fast:30', '30 × faster'], ['heat:1', 'Carb heat on']],
    x: 'Throttle icing forms at or near a partly closed throttle valve. It reduces the air flow, enriches the mixture and lowers the power.',
    q: { q: 'What happens to the mixture when ice narrows the carburettor?', a: ['It becomes richer', 'It becomes leaner', 'It does not change', 'It changes only at idle'], c: 0, why: 'There is less air for the fuel, so the mixture becomes too rich.' } },
  { t: 'Low power is the dangerous one', s: 'Descent with the throttle closed', labels: ['Ice', 'Throttle valve', 'At the throttle'],
    set: { mode: 'carb', view: 'plate', thr: 0.1, T: 24, Td: 16, fast: 30 },
    b: `<p>A warm day, 24 °C, throttle nearly closed. The gap is tiny, so a <b>little ice</b> is enough to close it. And behind the valve it is coldest.</p>
<ul><li>At descent power, <b>serious icing</b> is possible even above <b>25 °C</b> and with only 30 % humidity.</li><li>The exhaust is cooler at low power. Carb heat then gives <b>less heat</b> than in cruise.</li><li>You hardly notice it: the throttle is closed, the propeller turns in the wind. The surprise comes when you <b>open the throttle</b> and nothing happens.</li></ul>`,
    acts: [['pre:desc', 'Throttle closed'], ['pre:cruise2', 'Cruise power'], ['clear:1', 'Clear the ice'], ['heat:1', 'Carb heat on']],
    x: 'The risk is highest at low power settings, for example in a descent or on the approach, because the throttle valve is nearly closed.',
    q: { q: 'At which power setting is carburettor icing most likely?', a: ['At low power, with the throttle nearly closed', 'At take-off power', 'At 75 % cruise power', 'It does not depend on the power'], c: 0, why: 'A nearly closed throttle valve gives the largest pressure drop and the narrowest gap.' } },
  { t: 'Impact ice', s: 'Snow on the air filter', labels: ['Air filter', 'Carb heat flap'],
    set: { mode: 'carb', view: 'box', thr: 0.6, T: -2, Td: -2, wet: 1, fast: 30 },
    b: `<p>This ice does not need a carburettor. Wet snow and supercooled droplets hit the <b>air filter</b>, stick and close it.</p>
<ul><li>It forms in <b>visible moisture</b> near or below 0 °C: in cloud, wet snow, sleet or freezing rain. Worst at about <b>−4 °C</b>.</li><li>Engines with <b>fuel injection</b> can get it too.</li><li>Cure: <b>carb heat</b>. The flap closes the way through the filter and lets in warm air from the heat muff.</li><li>With fuel injection, the <b>alternate air</b> door does the same.</li></ul>`,
    acts: [['clear:1', 'Start again'], ['heat:1', 'Carb heat on'], ['heat:0', 'Carb heat off'], ['view:all', 'The whole way of the air']],
    x: 'Three kinds of induction icing: impact ice (filter, air intake), fuel evaporation ice and throttle ice. Fuel-injected engines can only suffer from impact ice.',
    q: { q: 'Which kind of induction icing can also affect a fuel-injected engine?', a: ['Impact ice on the air intake and filter', 'Fuel evaporation ice in the venturi', 'Ice on the main nozzle', 'None'], c: 0, why: 'An injected engine has no venturi with evaporating fuel, but it still has a filter that can clog.' } },
  { t: 'The icing chart', s: 'Temperature and dew point', labels: ['Ice', 'At the throttle'],
    set: { mode: 'carb', view: 'plate', thr: 0.46, T: 15, Td: 13, fast: 30 },
    b: `<p>Open the <b>Ice</b> tab and tap into the chart. Right is warm, up is moist. The point shows your day.</p>
<ul><li>The closer <b>dew point and temperature</b> are together, the moister the air, and the worse the icing.</li><li>Most dangerous: about <b>−5 °C to +20 °C</b> with humid air.</li><li>Very <b>cold</b> air is less critical: it holds hardly any moisture.</li><li>Warning signs: haze, low cloud, dew on the grass, rain, flight close below or between clouds, over water.</li></ul>`,
    acts: [['tab:ice', 'Open the chart'], ['wx:12:11', 'Damp autumn day'], ['wx:26:10', 'Warm summer day'], ['wx:25:-5', 'Dry day']],
    x: 'Carburettor icing is likely with a relative humidity above about 50 % and an outside temperature from −5 °C to +20 °C or more. A small spread between temperature and dew point is a warning.',
    q: { q: 'Which weather is most critical for carburettor icing in cruise?', a: ['+12 °C, dew point +11 °C', '+30 °C, dew point 0 °C', '−20 °C, dew point −22 °C', '+20 °C, dew point −10 °C'], c: 0, why: 'Mild and nearly saturated air carries much water. Very cold air holds almost none.' } },
  { t: 'How you notice it', s: 'Rpm or manifold pressure', labels: ['Ice', 'Throttle valve'],
    set: { mode: 'carb', view: 'plate', thr: 0.46, T: 12, Td: 11, ice: 4, fast: 30 },
    b: `<p>The ice takes the air away from the engine. Which gauge shows it first depends on the <b>propeller</b>.</p>
<ul><li><b>Fixed-pitch</b> propeller: the <b>rpm</b> falls slowly.</li><li><b>Constant-speed</b> propeller: the governor holds the rpm. Here the <b>manifold pressure</b> falls.</li><li>Later in both cases: rough running, loss of speed or height.</li><li>Typical trap: you open the throttle a little more, again and again, and do not ask why.</li></ul>`,
    acts: [['cs:0', 'Fixed pitch'], ['cs:1', 'Constant speed'], ['clear:1', 'Start again'], ['heat:1', 'Carb heat on']],
    x: 'First sign with a fixed-pitch propeller: a drop in rpm. With a constant-speed propeller: a drop in manifold pressure, while the rpm stays constant.',
    q: { q: 'What is the first sign of carburettor icing with a constant-speed propeller?', a: ['A drop in manifold pressure', 'A drop in rpm', 'A rise in manifold pressure', 'A rise in oil pressure'], c: 0, why: 'The governor makes the blades finer and keeps the rpm. The loss of air shows on the manifold pressure gauge.' } },

  { g: 'Carburettor heat' },
  { t: 'Where the heat comes from', s: 'Muff, hose and flap', labels: ['Heat muff', 'Exhaust pipe', 'Hot air hose', 'Carb heat flap', 'Air filter'],
    set: { mode: 'carb', view: 'all', thr: 0.55, heat: 1, T: 8, Td: 5 },
    b: `<p>Around the exhaust pipe sits a sheet-metal jacket, the <b>heat muff</b>. Air flows through it and gets hot. The <b>flap</b> in the air box chooses: cold air through the filter, or hot air through the hose.</p>
<ul><li>Hot air is thin and the mixture gets richer. You <b>lose some power</b>, roughly 10 to 15 %.</li><li>The hot air goes <b>around the filter</b>. On the ground, dust gets into the engine, so use it there only for the check.</li><li>A certified system must warm the air by about <b>50 °C</b> at 75 % power.</li><li>After a long glide the exhaust is cool, and the heat is weak.</li></ul>`,
    acts: [['heat:0', 'COLD'], ['heat:1', 'HOT'], ['view:box', 'Look at the flap'], ['thr:0.08', 'Low power: weak heat']],
    x: 'Carburettor heat is unfiltered air, warmed at the exhaust. It lowers the air density, so the power falls and the mixture gets richer.',
    q: { q: 'What happens to the mixture when you select carburettor heat?', a: ['It becomes richer, because the warm air is less dense', 'It becomes leaner, because the warm air is less dense', 'It stays the same', 'The fuel flow stops'], c: 0, why: 'The same volume of warm air has less mass. The fuel flow hardly changes, so there is more fuel for each kilogram of air.' } },
  { t: 'First worse, then better', s: 'What the rpm does', labels: ['Ice', 'At the throttle'],
    set: { mode: 'carb', view: 'plate', thr: 0.5, T: 12, Td: 11, ice: 7, fast: 10 },
    b: `<p>There is a lot of ice. Pull the carb heat and follow the rpm. It first falls even <b>further</b>.</p>
<ul><li>The hot air costs power, and the melting ice runs as <b>water</b> through the engine. It coughs and shakes.</li><li>Do <b>not</b> push the heat back in. This is the sign that it works.</li><li>When the ice is gone, the rpm <b>rises</b> above the value before.</li><li>This can take from half a minute to several minutes.</li><li>If the rpm only falls and then stays <b>steady</b>, there was no ice.</li></ul>`,
    acts: [['heat:1', 'Carb heat on'], ['heat:0', 'Off'], ['iced:7', 'Ice again'], ['iced:0', 'Without ice']],
    x: 'Carburettor heat with ice present: the rpm drops, the engine may run rough, then the rpm rises. Without ice: the rpm drops and stays there.',
    q: { q: 'You select full carb heat. The rpm drops, the engine runs rough, then the rpm rises above the old value. What does it mean?', a: ['There was ice, and it has melted', 'There was no ice', 'The carburettor heat is defective', 'The mixture was too lean'], c: 0, why: 'The rise at the end is the proof: the passage is free again.' } },
  { t: 'The check on the ground', s: 'Before every take-off', labels: ['Carb heat flap', 'Hot air hose', 'Air filter'],
    set: { mode: 'carb', view: 'all', thr: 0.35, gnd: 1, T: 12, Td: 9 },
    b: `<p>During the run-up, pull the carb heat fully and watch the rpm. In a typical trainer it drops by about <b>75 to 100 rpm</b>.</p>
<ul><li>The drop proves that the <b>flap</b> moves and hot air arrives. No drop: cable or flap defective, or it was already hot.</li><li>Leave it on for at least <b>15 seconds</b>, so that ice from taxiing can melt.</li><li>Back to COLD: the rpm must return. If it is higher than before, there <b>was ice</b>.</li><li>Take off with heat <b>COLD</b>. Hot air costs power and can cause detonation.</li></ul>`,
    acts: [['heat:1', 'HOT'], ['heat:0', 'COLD'], ['thr:1', 'Take-off, heat cold']],
    x: 'Take-off with carburettor heat COLD: full power, filtered air, no risk of detonation. If ice is likely, use heat just before take-off, then select COLD.',
    q: { q: 'During the run-up you select carb heat, and the rpm does not change. What is likely?', a: ['The carb heat system does not work', 'Everything is normal', 'There is ice in the carburettor', 'The mixture is too lean'], c: 0, why: 'Hot air must cost some power. Without a drop, no hot air reaches the carburettor.' } },
  { t: 'Full or nothing', s: 'Why half heat is a trap', labels: ['At the throttle', 'Ice'],
    set: { mode: 'carb', view: 'plate', thr: 0.46, T: -14, Td: -15, wet: 1, heat: 0.45, fast: 30 },
    b: `<p>Dry snow at −14 °C. The crystals just fly through and do not stick. Now <b>half</b> heat melts them in the air box, and the water freezes again at the cold throttle valve.</p>
<ul><li>Rule: carb heat <b>fully on</b> or <b>fully off</b>.</li><li>Partial heat only with a <b>carburettor temperature gauge</b>, which shows that you are outside the yellow range.</li><li>With <b>full</b> heat the throttle valve is above freezing.</li></ul>`,
    acts: [['heat:0', 'Off'], ['heat:0.45', 'Half'], ['heat:1', 'Full'], ['clear:1', 'Start again']],
    x: 'Without a carburettor air temperature gauge, carb heat is used only fully on or fully off. Partial heat can raise the temperature into the icing range.',
    q: { q: 'Why should you not use partial carb heat without a temperature gauge?', a: ['It can bring the air into the icing range', 'It damages the flap', 'It makes the mixture too lean', 'It blocks the filter'], c: 0, why: 'Dry snow and ice crystals would pass through. Slightly warmed, they melt and freeze to the metal again.' } },

  { g: 'The right mixture' },
  { t: 'Fifteen to one', s: 'What burns, and what is left over', labels: [],
    set: { mode: 'cyl', view: 'all', thr: 0.6, ft: 4000, lean: 'peak', play: 1 },
    b: `<p>Blue is air, yellow is fuel. For a complete burn, 1 kg of fuel needs about <b>15 kg of air</b>. This is the chemically correct mixture.</p>
<ul><li><b>Rich</b>: more fuel than the air can burn. Yellow drops are left over and leave through the exhaust. They <b>cool</b> the cylinder.</li><li><b>Lean</b>: air is left over. The flame is weaker and <b>slower</b>.</li><li>The mixture only burns from about <b>8 : 1</b> to <b>20 : 1</b>.</li><li><b>Best power</b> is on the rich side, at about 12.5 : 1.</li><li>The ratio is by <b>weight</b>, not by volume.</li></ul>`,
    acts: [['lean:rich', 'Rich'], ['lean:rop', 'Best power'], ['lean:peak', '15 : 1'], ['lean:lop', 'Lean']],
    x: 'Chemically correct (stoichiometric) mixture: about 15 : 1 air to fuel by weight. Best power slightly richer, about 12 to 13 : 1. Best economy at or slightly leaner than 15 : 1.',
    q: { q: 'The air to fuel ratio of a mixture is 10 : 1. What is it called?', a: ['Rich', 'Lean', 'Chemically correct', 'Not burnable'], c: 0, why: 'There is less air than the 15 parts needed, so there is too much fuel.' } },
  { t: 'Richer with height', s: 'Why you must lean', labels: ['Exhaust', 'Intake pipe', 'Carburettor'],
    set: { mode: 'eng', view: 'all', thr: 0.8, ft: 8000, T: -1, Td: -20 },
    b: `<p>8,000 ft, lever still fully rich. The carburettor measures <b>volume</b>. The air is thinner here, but nearly as much fuel flows. The mixture is far too rich.</p>
<ul><li>Lost power, rough running, high fuel burn, <b>fouled spark plugs</b>.</li><li>Leaning gives the power back. Pull the lever slowly and see the rpm <b>rise</b>.</li><li>Many trainers: lean in the climb above about <b>3,000 ft</b>, and in cruise at 75 % power or less at any height.</li><li>At high aerodromes, above about <b>5,000 ft</b> density altitude, lean already before take-off.</li></ul>`,
    acts: [['lean:rich', 'Full rich'], ['lean:rop', 'Lean to highest rpm'], ['alt:0', 'Sea level'], ['alt:8000', '8,000 ft']],
    x: 'With increasing altitude the air density falls and the mixture gets richer. It must be leaned to keep the ratio of the masses.',
    q: { q: 'You climb without touching the mixture lever. What happens to the mixture?', a: ['It becomes richer, because the air density falls', 'It becomes leaner, because the air density falls', 'It stays constant', 'It becomes leaner, because the temperature falls'], c: 0, why: 'The fuel flow stays nearly the same, while the mass of the air gets smaller.' } },
  { t: 'Leaning with the EGT', s: 'The peak of the exhaust temperature', labels: ['Exhaust', 'EGT probe'],
    set: { mode: 'eng', view: 'ex', thr: 0.65, ft: 6000, T: 3, Td: -15 },
    b: `<p>Pull the lever slowly. The exhaust pipes glow brighter. The <b>exhaust gas temperature</b> (EGT) rises, reaches a peak, and falls again.</p>
<ul><li><b>Peak EGT</b>: about the correct mixture, all burns. This gives the <b>best economy</b>.</li><li><b>Best power</b>: about 50 to 60 °C (100 °F) on the <b>rich side</b> of the peak.</li><li>The <b>cylinder heads</b> (CHT) are hottest slightly rich of the peak, not at the peak.</li><li>No EGT gauge? Lean until the engine just runs rough, then enrich until it runs smoothly.</li></ul>`,
    acts: [['lean:rich', 'Full rich'], ['lean:rop', 'Best power'], ['lean:peak', 'Peak EGT'], ['tab:mix', 'Curves']],
    x: 'When leaning from full rich, the EGT rises to a peak and then falls. Best power lies on the rich side of the peak.',
    q: { q: 'You lean from full rich past the peak. What does the EGT do?', a: ['It rises, reaches a maximum and falls', 'It falls all the time', 'It rises all the time', 'It stays constant'], c: 0, why: 'On the rich side, extra fuel cools. On the lean side, extra air cools.' } },
  { t: 'Four cylinders, four mixtures', s: 'One carburettor cannot share fairly', labels: ['Cylinder', 'Intake pipe', 'Carburettor'],
    set: { mode: 'eng', view: 'in', thr: 0.6, ft: 6000, T: 3, Td: -15, lean: 'rop' },
    b: `<p>One carburettor feeds four cylinders. Drops are heavier than air and do not follow every bend. Some cylinders get <b>more fuel</b>, some less. The drops in the pipes show it exaggerated.</p>
<ul><li>So the cylinders reach their EGT peak <b>one after the other</b>.</li><li>The <b>leanest</b> cylinder peaks first and is the first to miss. It limits how far you can lean.</li><li>A single EGT probe tells you only about <b>one</b> cylinder.</li><li><b>Fuel injection</b> gives each cylinder its own nozzle: more even, and no carburettor ice.</li></ul>`,
    acts: [['lean:rop', 'Best power'], ['lean:peak', 'Average at peak'], ['lean:lop', 'First ones miss'], ['tab:mix', 'Four EGT bars']],
    x: 'Disadvantage of the carburettor: uneven mixture distribution and the risk of icing. Advantage of fuel injection: even distribution, no evaporation ice. Disadvantage: vapour lock when starting hot.',
    q: { q: 'What is an advantage of fuel injection over a carburettor?', a: ['A more even mixture for all cylinders', 'It needs no fuel pump', 'It cannot suffer from impact ice', 'It starts better when hot'], c: 0, why: 'Each cylinder has its own nozzle. The hot start is in fact a weak point of injection.' } },
  { t: 'Too lean at high power', s: 'Detonation', labels: [],
    set: { mode: 'cyl', view: 'head', thr: 1, ft: 0, T: 30, Td: 5, lean: 'peak', knock: 1, play: 1, slow: 0.6 },
    b: `<p>Full power near the ground, and the lever is pulled too far. The hot cylinder and the slow flame give the rest of the mixture time to <b>explode by itself</b>.</p>
<ul><li>This is <b>detonation</b>: a hard pressure blow instead of an even push. It breaks pistons and valves.</li><li>So: <b>full rich</b> for take-off and climb at high power, except at high density altitude.</li><li>The extra fuel cools and slows down this self-ignition.</li><li>If it happens: mixture <b>rich</b>, throttle back, fly faster for more cooling air.</li><li><b>Pre-ignition</b> is something else: a glowing spot lights the mixture <b>before</b> the spark.</li></ul>`,
    acts: [['knock:1', 'Too lean'], ['knock:0', 'Full rich'], ['ev:357', 'Stop at the bang'], ['tab:mix', 'Pressure curve']],
    x: 'An excessively lean mixture at high power leads to overheating and detonation. Remedy: enrich the mixture, reduce power, increase airspeed.',
    q: { q: 'What can follow from a too lean mixture at high power?', a: ['High cylinder head temperature and detonation', 'Fouled spark plugs', 'Low cylinder head temperature', 'Black smoke from the exhaust'], c: 0, why: 'Fouled plugs and black smoke are signs of a too rich mixture.' } },
  { t: 'Forgotten in the descent', s: 'From high to low with a leaned lever', labels: ['Exhaust', 'Cylinder'],
    set: { mode: 'eng', view: 'all', thr: 0.6, ft: 9000, T: -3, Td: -20, lean: 'peak' },
    b: `<p>The mixture was set correctly at 9,000 ft. Now descend, without touching the lever. The air gets <b>denser</b>, but the fuel does not follow.</p>
<ul><li>The mixture becomes too <b>lean</b>. The engine runs rough, can overheat, or loses power when you need it.</li><li>So <b>enrich</b> step by step in the descent.</li><li>Before landing: full rich as the checklist says, ready for a <b>go-around</b>.</li><li>Always enrich <b>before</b> you increase the power.</li></ul>`,
    acts: [['alt:9000', '9,000 ft'], ['alt:5000', '5,000 ft'], ['alt:1000', '1,000 ft'], ['mix:1', 'Enrich']],
    x: 'In a descent the mixture becomes leaner. Enrich it on the way down and before every power increase.',
    q: { q: 'You descend from 9,000 ft with the mixture leaned for cruise. What must you do?', a: ['Enrich the mixture on the way down', 'Lean the mixture further', 'Leave the lever until landing', 'Select idle cut-off'], c: 0, why: 'The denser air needs more fuel. Without correction the mixture gets too lean.' } },

  { g: 'In flight' },
  { t: 'Cruise in moist air', s: 'Slowly, without any warning light', labels: [],
    set: { mode: 'fly', view: 'chase', scn: 'cruise', fast: 30 },
    b: `<p>4,500 ft, 9 °C, clouds just above. Time runs faster. Do nothing, and watch rpm and speed. The small picture shows the carburettor.</p>
<ul><li>Opening the throttle a little more only <b>hides</b> the ice.</li><li>Better: a check at least every <b>10 minutes</b>. Carb heat fully on for about 15 seconds or more, then compare the rpm.</li><li>Higher afterwards than before? There was ice. Check <b>more often</b>, or leave the heat on.</li><li>With heat on for longer, <b>lean</b> again.</li></ul>`,
    acts: [['scn:cruise', 'Start again'], ['heat:1', 'Carb heat on'], ['heat:0', 'Off'], ['fast:10', '10 × faster']],
    x: 'In possible icing conditions, check at regular intervals with full carb heat. Do not wait for rough running.',
    q: { q: 'In cruise the rpm sinks slowly, although you have not touched anything. What do you do first?', a: ['Select full carburettor heat', 'Open the throttle and wait', 'Select idle cut-off', 'Switch off one magneto'], c: 0, why: 'With a fixed-pitch propeller, a slow drop in rpm is the classic sign of carburettor ice.' } },
  { t: 'Descent and go-around', s: 'Heat before you close the throttle', labels: [],
    set: { mode: 'fly', view: 'side', scn: 'idle', fast: 4 },
    b: `<p>Descent with the throttle closed on a moist day. Without carb heat, the narrow gap at the valve freezes shut.</p>
<ul><li>Carb heat <b>HOT</b> first, <b>then</b> reduce the power. The exhaust is still hot at that moment.</li><li>In a long descent, open the throttle about every <b>500 ft</b>. This warms the engine and shows that it still answers.</li><li>On short final, follow the flight manual. Many schools select COLD, to be ready for full power.</li><li><b>Go-around</b>: full throttle and carb heat <b>COLD</b>.</li></ul>`,
    acts: [['scn:idle', 'Without heat'], ['scn:idleh', 'With heat'], ['thr:1', 'Full throttle'], ['heat:0', 'Heat COLD']],
    x: 'Select carb heat before reducing the power for the descent. In a go-around, set full power and carb heat to COLD.',
    q: { q: 'When do you select carburettor heat for a glide approach?', a: ['Before closing the throttle', 'After closing the throttle, when the engine is cold', 'Only when the engine runs rough', 'After landing'], c: 0, why: 'At cruise power the exhaust is hot and the heat is strong. At idle it soon gets weak.' } },
  { t: 'Which fault is it?', s: 'Three causes, one symptom', labels: [],
    set: { mode: 'fly', view: 'chase', scn: 'high', fast: 1 },
    b: `<p>Less power can have many causes. Look at the <b>levers, the height and the weather</b> before you act. Here: 9,500 ft, mixture full rich, dark smoke.</p>
<ul><li><b>Climbed high, lever still rich</b>: too rich. Lean it.</li><li><b>Descended, lever still leaned</b>: too lean. Enrich it.</li><li><b>Moist air, power falls slowly</b>: carb ice. Full heat.</li><li><b>Snow, cloud below zero</b>: filter blocked. Full heat, or alternate air.</li><li><b>Weak climb after a go-around</b>: is the heat still on?</li></ul>`,
    acts: [['lean:rop', 'Lean the mixture'], ['scn:snow', 'Wet snow'], ['tab:fly', 'Find the fault']],
    x: 'Loss of power in flight: carb heat fully on, mixture as needed, other fuel tank, fuel pump on, check the magnetos. Follow the checklist of the aircraft.',
    q: { q: 'At 9,500 ft the engine runs rough and smokes black. The mixture lever is fully in. What is the cause?', a: ['The mixture is too rich', 'The mixture is too lean', 'Carburettor heat is off', 'The throttle is too far open'], c: 0, why: 'Black smoke is unburnt fuel. In thin air, the full rich setting gives far too much of it.' } },
];
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'vergaser', open: openLesson, act, isActive }); }
function openLesson(k) {
  const s = LESSONS.filter(x => x.t)[k].set; reset(s); setMode(s.mode, s.view, s); syncUi();
}
