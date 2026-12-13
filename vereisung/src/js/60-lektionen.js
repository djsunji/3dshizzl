// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Teil, Lage, Zeit und Ansicht ein.
// Inhalt nach EASA-Lernzielen 050.09 (Icing), 021.07 (Ice and rain protection), 081.01.12 (Contamination), 021.10.04
// (Induction icing), 071.02.02 (Ground de-icing); PPL P50, P20, P80, P70. Holdover-Zeiten: FAA HOT Guidelines 2025–26.
const LESSONS = [
  { g: 'How ice forms' },
  { t: 'Supercooled water', s: 'Liquid below 0 °C',
    set: { mode: 'ice', cloud: 'st', oat: -14, kt: 180, heat: false, t: 8, view: 'all' },
    b: `<p>Cloud droplets do not freeze at 0 °C. They need a <b>freezing nucleus</b>, and there are few of them, so the drops stay liquid far below zero: they are <b>supercooled</b>.</p>
<ul><li>A supercooled drop freezes the moment it hits something: a wing, a probe, an antenna.</li><li>Icing needs two things: supercooled liquid water <b>and</b> a skin at or below 0 °C.</li><li>Most icing happens between <b>0 and −15 °C</b>. The colder the cloud, the less liquid water is left; below about <b>−40 °C</b> all water is ice, and dry crystals bounce off.</li></ul>`,
    acts: [['oat:-5', 'At −5 °C'], ['oat:-25', 'At −25 °C'], ['oat:-42', 'At −42 °C'], ['oat:3', 'At +3 °C']],
    x: 'Airframe icing: supercooled water droplets and a skin temperature at or below 0 °C. Supercooled water exists down to about −40 °C; most frequent and most severe icing between 0 and −15 °C.',
    q: { q: 'Below which temperature can you expect no more supercooled water droplets?', a: ['About −40 °C', 'About −10 °C', 'About −20 °C', '0 °C'], c: 0, why: 'Below about −40 °C water freezes spontaneously, so clouds consist only of ice crystals, which do not stick to the airframe.' } },
  { t: 'Rime ice', s: 'Small drops, well below zero',
    set: { mode: 'ice', cloud: 'st', oat: -18, kt: 180, heat: false, t: 12, view: 'nose' },
    b: `<p>Small droplets in layer cloud, well below zero, freeze <b>at once</b> where they hit. Air is trapped between the frozen drops.</p>
<ul><li>White, opaque, rough and brittle. Light, and fairly easy to remove.</li><li>It grows <b>forward into the airflow</b>, close to the stagnation point, because small drops follow the air and hit only near the nose.</li><li>Typical in stratiform cloud at about −10 °C and colder.</li></ul>`,
    acts: [['view:nose', 'Close to the nose'], ['t:0', 'From the start'], ['tab:ice', 'Change the cloud']],
    x: 'Rime ice: small supercooled droplets, low temperature, instant freezing with trapped air: white, opaque, brittle, light. Typical in layer cloud below about −10 °C.',
    q: { q: 'Which ice is white, opaque and brittle?', a: ['Rime ice', 'Clear ice', 'Glaze from freezing rain', 'Mixed ice'], c: 0, why: 'Rime ice freezes instantly and traps air, which makes it white, opaque and brittle.' } },
  { t: 'Clear ice', s: 'Large drops, just below zero',
    set: { mode: 'ice', cloud: 'cu', oat: -5, kt: 180, heat: false, t: 12, view: 'nose' },
    b: `<p>Large drops near 0 °C do not freeze at once. Freezing releases latent heat: only about <b>1/80 of the drop per degree</b> of supercooling freezes on impact (1/10 at −8 °C). The rest <b>runs back</b> and freezes slowly.</p>
<ul><li>Transparent, dense, <b>heavy</b>, strongly adhesive and hard to see and remove.</li><li>It spreads further back and can form <b>horns</b> that wreck the airflow.</li><li>Typical in cumuliform cloud from 0 to about −10 °C and in freezing rain. The most dangerous type of airframe ice.</li></ul>`,
    acts: [['view:nose', 'Close to the nose'], ['view:side', 'Along the span'], ['oat:-18', 'Colder: mixed ice']],
    x: 'Clear (glaze) ice: large supercooled drops, temperature close to 0 °C, slow freezing with run-back: transparent, heavy, very adhesive, horn shapes. Most dangerous; in Cu/Cb from 0 to about −10 °C and in freezing rain.',
    q: { q: 'Why does clear ice spread further back on the wing than rime ice?', a: ['Only part of each drop freezes at once; the rest runs back before freezing', 'Clear ice forms only on the lower surface', 'Clear ice forms at higher airspeed', 'Small drops follow the airflow better'], c: 0, why: 'Near 0 °C the latent heat lets only a small part freeze on impact; the remaining water flows back and freezes behind the impact area.' } },
  { t: 'Mixed ice', s: 'Cumulus near −10 °C',
    set: { mode: 'ice', cloud: 'cu', oat: -14, kt: 180, heat: false, t: 12, view: 'nose' },
    b: `<p>In cumulus the droplet sizes vary a lot. Small drops freeze at once, large ones partly run back: both types grow together.</p>
<ul><li>Rough, hard and adhesive, partly white, partly clear.</li><li>Typical in cumulus between about −10 and −20 °C.</li><li>Colder still, in cumulus below about −20 °C, mostly rime remains; but vigorous Cb can carry large drops up to −20 to −40 °C.</li></ul>`,
    acts: [['oat:-5', 'Warmer: clear'], ['oat:-14', 'Mixed'], ['oat:-25', 'Colder: rime']],
    x: 'Cumuliform cloud: larger drops and more water than layer cloud, so clear and mixed ice; in Cb icing possible down to −20 °C and below. Layer cloud: mainly rime, mostly light to moderate.',
    q: { q: 'Which cloud usually gives the most severe icing?', a: ['Cumulonimbus between the freezing level and about −20 °C', 'Cirrus at −45 °C', 'Stratus at −30 °C', 'Altostratus with ice crystals'], c: 0, why: 'Cb has the largest drops and the most liquid water just above the freezing level; cirrus consists of ice crystals.' } },
  { t: 'Where the droplets hit', s: 'Size decides',
    set: { mode: 'ice', cloud: 'st', oat: -12, kt: 180, heat: false, t: 6, view: 'side' },
    b: `<p>Ahead of the wing the air turns away. A small drop has little mass and turns with the air; a large drop flies straight on and hits.</p>
<ul><li><b>Small drops</b> hit only close to the nose: a narrow band between the two impingement limits (magenta marks).</li><li><b>Large drops</b> hit more often and much further back, especially on the lower side.</li><li><b>Thin parts</b> (tailplane, antennas, probes) turn the air less and so collect more ice than a thick wing. Higher speed also collects more.</li></ul>`,
    acts: [['cloud:st', 'Small drops'], ['cloud:fzdz', 'Large drops'], ['view:side', 'Along the span']],
    x: 'Collection efficiency rises with droplet size and airspeed and falls with the radius of the leading edge: thin tailplanes, antennas and probes ice up first.',
    q: { q: 'Which part usually collects ice fastest?', a: ['The thin leading edge of the tailplane', 'The thick wing root', 'The fuselage', 'The wing trailing edge'], c: 0, why: 'A small leading-edge radius deflects the air less, so more droplets hit it.' } },
  { t: 'Freezing rain and large drops', s: 'Ice behind the protected area',
    set: { mode: 'ice', cloud: 'fzra', oat: -4, kt: 160, heat: true, t: 14, view: 'nose' },
    b: `<p>Ahead of a <b>warm front</b> rain falls from warm air above into a sub-zero layer below. The drops become supercooled and stay very large: <b>freezing rain</b>. Freezing drizzle forms in sub-zero stratus.</p>
<ul><li>These <b>supercooled large drops (SLD)</b> hit far behind the leading edge. Water from the heated nose runs back and freezes as a <b>ridge</b> behind the protected area, where nothing can remove it.</li><li>Clear ice builds very fast. Ice on the side windows or far aft means severe icing.</li><li>Leave at once: climb into the warm layer above if you can, or turn back.</li></ul>`,
    acts: [['heat:1', 'Leading edge heated'], ['heat:0', 'Not heated'], ['tab:ice', 'See the warm layer']],
    x: 'Freezing rain: inversion with a warm layer (above 0 °C) above a sub-zero layer, typically ahead of warm fronts and occlusions. Clear ice, very fast, also aft of the protected areas. Climb into the warm air or leave.',
    q: { q: 'Freezing rain is typically found …', a: ['… ahead of a warm front, below a warm layer', '… behind a cold front in showers', '… in cirrus clouds', '… only over mountains'], c: 0, why: 'The rain forms in warm air above the frontal surface and falls into the cold air below, where it becomes supercooled.' } },
  { t: 'Kinetic heating', s: 'Faster means warmer skin',
    set: { mode: 'ice', cloud: 'cu', oat: -8, kt: 300, heat: false, t: 8, view: 'all' },
    b: `<p>The air is stopped and compressed at the nose, which warms the skin by about <b>(TAS/100)² °C</b>, TAS in knots.</p>
<ul><li>At 300 kt that is about +9 °C: at −8 °C outside the skin is just above zero and no ice forms.</li><li>At −12 °C the skin is at about −3 °C: now drops freeze slowly and more <b>clear ice</b> and run-back form.</li><li>Slow aircraft gain almost nothing: 100 kt gives only +1 °C.</li></ul>`,
    acts: [['kt:300', '300 kt'], ['kt:150', '150 kt'], ['oat:-12', 'OAT −12 °C']],
    x: 'Kinetic heating ≈ (TAS/100)² °C. A skin slightly below 0 °C gives more clear ice and run-back. Fast jets can be ice-free at OATs where a slow aircraft ices up.',
    q: { q: 'TAS 300 kt, OAT −12 °C. About how warm is the leading edge?', a: ['About −3 °C', 'About −12 °C', 'About +9 °C', 'About −21 °C'], c: 0, why: '(300/100)² = 9 °C of kinetic heating: −12 + 9 = −3 °C.' } },
  { t: 'Hoar frost', s: 'Clear night, no cloud',
    set: { mode: 'ice', cloud: 'frost', oat: -2, kt: 0, heat: false, t: 16, view: 'all' },
    b: `<p>On a clear night the skin radiates heat away and gets colder than the air. Water vapour turns <b>directly into ice</b> on it (deposition): feathery white crystals.</p>
<ul><li>It also forms when a cold-soaked aircraft descends into warm, moist air, and on wings over cold fuel even above 0 °C air temperature.</li><li>Light, but its roughness on the whole upper surface lowers the maximum lift. <b>It must be removed before take-off.</b></li></ul>`,
    acts: [['oat:-2', 'OAT −2 °C'], ['oat:4', 'OAT +4 °C'], ['tab:gnd', 'Remove it on the ground']],
    x: 'Hoar frost: deposition of water vapour on a surface below 0 °C, e.g. clear night with radiative cooling, or a cold-soaked aircraft descending into moist air. Must be removed before take-off.',
    q: { q: 'How does hoar frost form?', a: ['Water vapour turns directly into ice on a surface below 0 °C', 'Supercooled drops freeze on impact', 'Rain freezes on a cold wing', 'Snow sticks to a wet wing'], c: 0, why: 'Hoar frost is a deposit from water vapour (sublimation/deposition) without a liquid phase.' } },

  { g: 'What ice does' },
  { t: 'Less lift, earlier stall', s: 'CLmax and the critical angle fall',
    set: { mode: 'fx', fx: 'stall', ice: 2, t: 0, view: 'all' },
    b: `<p>Ice changes the shape and the roughness of the leading edge. The flow separates earlier.</p>
<ul><li><b>CLmax</b> falls by up to about 30 %, and the <b>critical angle of attack</b> falls with it.</li><li>The <b>stall speed rises</b>: 30 % less CLmax gives about 20 % more stall speed (1 ÷ √0.7 ≈ 1.2).</li><li>The aircraft slows down here at 2 kt per second. Compare clean, light and severe ice in the lift curve.</li></ul>`,
    acts: [['ice:0', 'Clean'], ['ice:1', 'Light ice'], ['ice:2', 'Severe ice'], ['tab:fx', 'See the lift curve']],
    x: 'Ice: CLmax ↓ (up to about 30 %), critical angle of attack ↓, stall speed ↑ (VS ∝ 1/√CLmax), drag ↑. Even thin frost or roughness has this effect.',
    q: { q: 'Ice reduces CLmax by 30 %. The clean stall speed is 120 kt. About what is the new stall speed?', a: ['143 kt', '156 kt', '132 kt', '120 kt'], c: 0, why: 'VS rises with 1/√CLmax: 120 ÷ √0.7 ≈ 143 kt.' } },
  { t: 'The stall warning comes too late', s: 'Set for a clean wing',
    set: { mode: 'fx', fx: 'stall', ice: 2, t: 16, view: 'wing' },
    b: `<p>The stick shaker works with the angle of attack and is set a little below the critical angle of the <b>clean</b> wing.</p>
<ul><li>With severe ice the wing stalls at a smaller angle: it is stalled <b>before</b> the shaker fires.</li><li>Watch the wool tufts and the red area: the flow separates from the trailing edge forward, the tufts flutter and point forward, the wing drops and the aircraft shakes.</li><li>Recovery: reduce the angle of attack first (push), then power. Keep more speed in icing conditions.</li></ul>`,
    acts: [['view:wing', 'Look at the wing'], ['ice:0', 'Clean: shaker in time'], ['ice:2', 'Severe ice: stall first']],
    x: 'An AoA-based stall warning set for a clean wing may trigger only after an iced wing has already stalled. Some aircraft move the warning threshold when ice protection is on.',
    q: { q: 'Why may the stall warning not protect an iced aircraft?', a: ['The iced wing stalls at a smaller angle of attack than the warning setting', 'Ice blocks the stall warning horn', 'The stall speed falls with ice', 'The warning works only with flaps extended'], c: 0, why: 'The critical angle falls with ice; a warning set for the clean wing comes after the iced wing has stalled.' } },
  { t: 'Tailplane stall', s: 'Flaps out, nose down',
    set: { mode: 'fx', fx: 'tail', ice: 2, t: 0, view: 'tail' },
    b: `<p>The tailplane pushes <b>down</b>: it works at a negative angle of attack. Extending the flaps increases the <b>downwash</b> from the wing and makes that angle even more negative.</p>
<ul><li>The thin tailplane collects ice faster than the wing, and iced it stalls at a smaller (less negative) angle.</li><li>Here at the last flap step the iced tail stalls: the down-force is lost and the <b>nose pitches down</b> sharply, close to the ground.</li><li>Recovery is the <b>opposite</b> of a wing stall: <b>pull</b>, retract the flaps to the previous setting, use power with care.</li></ul>`,
    acts: [['view:tail', 'Look at the tailplane'], ['ice:1', 'Light ice'], ['ice:2', 'Severe ice'], ['tab:fx', 'See the tail angle']],
    x: 'Tailplane stall: iced tail, flap extension (more downwash, more negative tail angle of attack) → sudden nose-down pitch. Recovery: pull back, flaps to the previous setting, careful with power.',
    q: { q: 'During the approach in icing conditions the nose pitches down sharply as the flaps reach full. What should the pilot do?', a: ['Pull back and retract the flaps to the previous setting', 'Push forward and extend more flap', 'Increase power to maximum and push', 'Lower the landing gear'], c: 0, why: 'This is a tailplane stall: reducing the downwash (flaps back) and pulling restore the tail\'s down-force.' } },
  { t: 'Drag, weight, engines and probes', s: 'In the holding pattern',
    set: { mode: 'fx', fx: 'drag', ice: 2, t: 0, view: 'all' },
    b: `<p>In a holding pattern in cloud ice builds up slowly on every leading edge.</p>
<ul><li><b>Drag</b> rises by up to about 40 %: with the same thrust the speed falls and the angle of attack rises, which adds more induced drag.</li><li><b>Weight</b> rises a little; the loss of lift matters far more.</li><li>Ice on the <b>engine inlet</b> can break off into the engine; ice on <b>probes</b> gives false airspeed, altitude and angle of attack; ice on propellers causes vibration.</li></ul>`,
    acts: [['ice:1', 'Light ice'], ['ice:2', 'Severe ice'], ['tab:prot', 'How it is prevented']],
    x: 'Effects of ice: lift ↓, drag ↑ (up to ~40 %), weight ↑, stall speed ↑, thrust needed ↑, controls less effective, false instrument readings, engine damage from shed ice.',
    q: { q: 'Which effect of airframe icing is the most dangerous?', a: ['The loss of maximum lift and the higher stall speed', 'The added weight', 'The change in the colour of the wing', 'The higher fuel temperature'], c: 0, why: 'The aerodynamic effects (less CLmax, more drag) are much larger than the effect of the added mass.' } },

  { g: 'Ice protection' },
  { t: 'Anti-icing or de-icing', s: 'Prevent or remove',
    set: { mode: 'prot', prot: 'wing', on: true, t: 0, view: 'all' },
    b: `<p><b>Anti-icing</b> prevents ice from forming: it is switched on <b>before</b> or on entering icing conditions and runs continuously. <b>De-icing</b> removes ice that has already formed, in cycles.</p>
<ul><li>Anti-icing: hot air (wings, engine inlets), electric heat (windshields, probes), fluid (weeping wing).</li><li>De-icing: pneumatic boots, cyclic electric heaters on propellers.</li><li>Icing conditions in most manuals: TAT 10 °C or colder with visible moisture (cloud, visibility below about 1 mile, rain, snow) or on contaminated runways.</li></ul>`,
    acts: [['prot:wing', 'Anti-icing: hot air'], ['prot:boots', 'De-icing: boots'], ['on:0', 'System off']],
    x: 'Anti-icing = prevent formation, switch on before ice forms. De-icing = remove ice already formed, cyclic. Thermal and electric systems can do both; boots only de-ice.',
    q: { q: 'What is the difference between anti-icing and de-icing?', a: ['Anti-icing prevents ice from forming, de-icing removes ice that has formed', 'Anti-icing uses fluid, de-icing uses hot air', 'De-icing is only used on the ground', 'There is no difference'], c: 0, why: 'Anti-icing works before ice forms; de-icing removes a layer that has built up.' } },
  { t: 'Hot air in the leading edge', s: 'Piccolo tube in the slats',
    set: { mode: 'prot', prot: 'wing', on: true, t: 4, view: 'wing' },
    b: `<p>Bleed air from the engine compressor flows through a valve into a perforated <b>piccolo tube</b> along the inside of the slats. The jets heat the skin from inside, then the air leaves through vents.</p>
<ul><li>Water that hits the warm skin cannot freeze: it evaporates or runs back.</li><li>Very effective, but bleed air costs <b>thrust and fuel</b>: the manual gives performance corrections, N1 or EPR limits change.</li><li>Switched off here, ice builds on the slats; the hot air system is meant to keep them clean, not to remove a thick layer.</li></ul>`,
    acts: [['on:1', 'Anti-ice on'], ['on:0', 'Anti-ice off'], ['view:wing', 'Close to the slats']],
    x: 'Thermal (hot air) anti-icing: bleed air via piccolo tube to the leading edges; reduces available thrust and increases fuel flow. On some jets the tailplane has no protection.',
    q: { q: 'What is a disadvantage of hot-air (bleed air) wing anti-icing?', a: ['It reduces the available thrust and increases fuel consumption', 'It works only at night', 'It needs large electric power', 'It changes the shape of the aerofoil'], c: 0, why: 'Bleed air taken from the compressor is no longer available for thrust; more fuel is needed for the same thrust.' } },
  { t: 'Engine inlet', s: 'Always anti-icing',
    set: { mode: 'prot', prot: 'engine', on: false, t: 0, view: 'engine' },
    b: `<p>Hot air from the high-pressure compressor flows into a ring duct inside the <b>inlet lip</b>, goes all the way round and leaves through a grille.</p>
<ul><li>Turbine engine inlets are <b>always anti-iced</b>: ice that breaks off in front of the fan is swallowed and can damage the blades, cause vibration or even a flameout.</li><li>Here the system is off: watch the ice build on the lip and break off.</li><li>In clouds of tiny ice crystals at high altitude, ice can build inside the warm core of the engine (ice crystal icing): avoid flying near large storm cells.</li></ul>`,
    acts: [['on:0', 'Off: ice breaks off'], ['on:1', 'On: lip hot'], ['view:engine', 'Look into the inlet']],
    x: 'Engine intakes are protected by anti-icing only (hot air or electric), never by de-icing, because shed ice would be ingested. Engine anti-ice: switch on in icing conditions on the ground and in flight.',
    q: { q: 'Why is the engine intake protected by anti-icing and not by de-icing?', a: ['Ice shed from the intake would be ingested and could damage the engine', 'De-icing systems are too heavy', 'Ice cannot form on intakes', 'De-icing would need too much bleed air'], c: 0, why: 'A de-icing system lets ice build and then sheds it; in front of the engine that ice would be swallowed.' } },
  { t: 'Electric heat and the ice detector', s: 'Windshield, probes, vibrating probe',
    set: { mode: 'prot', prot: 'elec', on: true, t: 0, view: 'nose' },
    b: `<p>Small parts are heated electrically: <b>windshields</b>, <b>pitot probes, static ports, angle-of-attack vanes, TAT probes</b>, propellers and drain masts.</p>
<ul><li>The <b>ice detector</b> is a probe that vibrates at its natural frequency. Ice makes it heavier and the frequency <b>falls</b>; at a threshold it signals ICE, heats itself free and starts again. Fast cycling means heavy icing.</li><li>On many aircraft the detector is <b>advisory</b>: the crew must still recognise icing conditions.</li><li>Switch the probe heat off here: the pitot tube ices up and the airspeed becomes unreliable.</li></ul>`,
    acts: [['on:1', 'Heat on'], ['on:0', 'Probe heat off'], ['tab:prot', 'See the frequency']],
    x: 'Vibrating (resonance) ice detector: ice adds mass → frequency falls → ice signal at threshold → probe heated → cycle repeats. Other types: pressure (pneumatic) and rotating with scraper.',
    q: { q: 'How does a vibrating-probe ice detector sense ice?', a: ['Ice adds mass and the natural frequency falls', 'Ice increases the frequency', 'Ice blocks a light beam', 'Ice changes the colour of the probe'], c: 0, why: 'The extra mass of the ice lowers the resonance frequency; at a threshold the system signals ice.' } },
  { t: 'Pneumatic boots', s: 'De-icing on turboprops',
    set: { mode: 'prot', prot: 'boots', on: true, t: 0, view: 'all' },
    b: `<p>Rubber boots on the leading edge contain tubes. Air under pressure <b>inflates</b> them for a few seconds: the ice cracks and the airflow blows it away. Between cycles <b>suction</b> holds them flat.</p>
<ul><li>Boots are <b>de-icing</b>: a thin layer forms first. Modern manuals say: use them at the first sign of ice. The old advice to wait for a thick layer ("ice bridging") is outdated.</li><li>The tubes inflate in sequence to limit the air needed.</li><li>Boots age and crack; a little extra drag even when flat.</li></ul>`,
    acts: [['on:1', 'Boots cycling'], ['on:0', 'Boots off'], ['view:nose', 'Close to the boot']],
    x: 'Pneumatic boots: de-icing system on wing and tail leading edges, inflated cyclically with pressure air, held flat by suction between cycles. Use as the AFM says, normally at the first sign of icing.',
    q: { q: 'Pneumatic de-icing boots …', a: ['… crack ice that has already formed by inflating', '… keep the leading edge warm with bleed air', '… spray glycol onto the wing', '… stay inflated all the time in icing'], c: 0, why: 'Boots are a mechanical de-icing system: they inflate in cycles to break off ice that has formed.' } },
  { t: 'Carburettor icing', s: 'Even on a warm, humid day',
    set: { mode: 'prot', prot: 'carb', on: true, t: 0, view: 'all' },
    b: `<p>In a float carburettor the air speeds up in the <b>venturi</b>: its pressure and temperature drop, and the <b>fuel evaporates</b> and cools it further, by up to about 30 °C.</p>
<ul><li>Ice forms on the venturi and the throttle valve <b>from about −10 to +30 °C</b> in humid air, also in clear air. Worst at low power and high humidity.</li><li>First sign: <b>rpm drop</b> (fixed-pitch propeller) or manifold pressure drop (constant speed), then rough running.</li><li><b>Carb heat</b>: unfiltered warm air from around the exhaust. The rpm drops first (less dense air, water from the ice), then rises as the ice melts.</li></ul>`,
    acts: [['on:1', 'Use carb heat'], ['on:0', 'No carb heat'], ['tab:prot', 'See the rpm']],
    x: 'Carburettor icing: from about −10 to +30 °C with high humidity, worst at low power settings. Signs: rpm (fixed pitch) or MAP (CS) drop. Carb heat: rpm drops, then rises if ice was present. Fuel injection engines do not have venturi icing (but can have intake icing).',
    q: { q: 'A pilot applies carb heat. The rpm drops, then rises. What does this show?', a: ['There was carburettor ice, which has now melted', 'There was no ice', 'The mixture is too lean', 'The carb heat has failed'], c: 0, why: 'The first drop comes from the less dense warm air; the following rise shows that ice was present and is melting.' } },

  { g: 'De-icing on the ground' },
  { t: 'Clean aircraft concept', s: 'No take-off with contamination',
    set: { mode: 'gnd', wx: 'msn', band: 'a', proc: 'two', toMin: 30, t: 0, view: 'all' },
    b: `<p>No take-off with <b>frost, ice, snow or slush</b> on the critical surfaces: wings, control surfaces, stabilisers, propellers and engine inlets.</p>
<ul><li>Even thin frost on the upper wing must go; frost under the wing over cold fuel only within the limits of the flight manual.</li><li>Both wings are always treated alike, even if only one is contaminated.</li><li>The commander decides and checks; a missed slot costs far less than an accident.</li></ul>`,
    acts: [['wx:msn', 'Snow'], ['wx:frost', 'Frost'], ['t:3', 'Start de-icing']],
    x: 'Clean aircraft concept (EASA CAT.OP.MPA.250, ICAO): take-off only with critical surfaces free of frost, ice, snow and slush. The commander is responsible.',
    q: { q: 'There is thin frost on the upper side of the wing before departure. What is required?', a: ['It must be removed before take-off', 'It may stay; it blows off on the take-off run', 'Only the frost on the leading edge must be removed', 'It may stay if the engine anti-ice is on'], c: 0, why: 'Frost roughens the whole upper surface and reduces maximum lift; the clean aircraft concept requires its removal.' } },
  { t: 'The fluids', s: 'Type I, II, III and IV',
    set: { mode: 'gnd', wx: 'msn', band: 'a', proc: 'two', toMin: 30, t: 6, view: 'wing' },
    b: `<p>De-icing and anti-icing fluids are glycol and water. They lower the freezing point of water.</p>
<ul><li><b>Type I</b> (orange): unthickened, low viscosity, applied <b>hot</b> to remove snow and ice. Short holdover time. Freezing point at least 10 °C below the OAT.</li><li><b>Type II</b> (pale yellow) and <b>Type IV</b> (green): <b>thickened</b>, they stay on the wing and protect much longer; Type IV longest. They <b>shear off</b> during the take-off run; for aircraft rotating at about 100 kt or more.</li><li><b>Type III</b> (bright yellow): for slower aircraft whose rotation speed is too low for Types II and IV.</li></ul>`,
    acts: [['t:6', 'Type I: de-icing'], ['t:14', 'Type IV: anti-icing'], ['view:wing', 'Look at the wing']],
    x: 'Type I: unthickened, heated, de-icing, short HOT (orange). Types II/IV: thickened, anti-icing, long HOT, shear off at take-off (VR ≥ about 100 kt); IV green, II pale yellow. Type III: for lower rotation speeds (yellow).',
    q: { q: 'Which fluid gives the longest protection against renewed icing?', a: ['Type IV', 'Type I', 'Hot water', 'Type I mixed 50 % with water'], c: 0, why: 'Type IV is thickened and stays on the surface longest; Type I runs off quickly.' } },
  { t: 'One-step and two-step', s: 'When the holdover time starts',
    set: { mode: 'gnd', wx: 'msn', band: 'a', proc: 'one', toMin: 15, t: 4, view: 'all' },
    b: `<p><b>One-step</b>: heated fluid cleans and protects in one application. The holdover time starts at the <b>beginning</b> of that application.</p>
<ul><li><b>Two-step</b>: first de-icing (heated Type I), then, before it can freeze, the anti-icing fluid (Type IV). The holdover time starts at the <b>beginning of the second step</b>.</li><li>Ground staff report the <b>anti-icing code</b>: fluid type, mix, start time of the final step and that the post-treatment check is complete.</li><li>Fluid is not sprayed into engine inlets or onto probes.</li></ul>`,
    acts: [['proc:one', 'One-step'], ['proc:two', 'Two-step'], ['tab:gnd', 'See the time line']],
    x: 'HOT begins at the start of the final (anti-icing) application: one-step at the start of the single application, two-step at the start of the second step.',
    q: { q: 'Two-step de-icing/anti-icing: when does the holdover time begin?', a: ['At the start of the second (anti-icing) step', 'At the start of the first step', 'At the end of the second step', 'When the engines are started'], c: 0, why: 'The holdover time counts from the start of the final application, which is the anti-icing step.' } },
  { t: 'Holdover time and take-off', s: 'Only an estimate',
    set: { mode: 'gnd', wx: 'msn', band: 'a', proc: 'two', toMin: 70, t: 0, view: 'all' },
    b: `<p>The <b>holdover time</b> (HOT) is the estimated time the anti-icing fluid keeps the surfaces free of new ice. Here: moderate snow, Type IV, 25 to 55 min.</p>
<ul><li>The lower value applies in heavier, the upper in lighter precipitation. Strong wind, jet blast, lower temperatures and cold-soaked wings shorten it.</li><li>HOT exceeded: take off only after a new treatment or a <b>pre-take-off contamination check</b> from outside the aircraft.</li><li>Here take-off comes after 70 min: the fluid has failed and the aircraft must be treated again.</li></ul>`,
    acts: [['to:30', 'Take-off after 30 min'], ['to:50', 'After 50 min'], ['to:70', 'After 70 min']],
    x: 'HOT tables are guidance only. If the HOT is exceeded: no take-off unless a pre-take-off contamination check (from outside) confirms clean surfaces, or the aircraft is treated again. Fluid failure: loss of gloss, snow lying on the fluid, ice.',
    q: { q: 'Type IV anti-icing started at 09:40. The table gives 25–50 min, the snow is moderate. Protection ends at about …', a: ['10:05', '10:30', '09:55', '10:40'], c: 0, why: 'Moderate (heavier) snow: use the lower value, 25 min after the start of the anti-icing step: 10:05.' } },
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
  for (const n of ['cloud', 'oat', 'kt', 'heat', 'fx', 'ice', 'prot', 'on', 'wx', 'band', 'proc', 'toMin']) if (s[n] !== undefined) S[n] = s[n];
  setMode(s.mode, s.t || 0, s.view || 'all');
  S.play = s.play !== 0; syncUi();
  const card = document.querySelector(`.lc[data-l="${k}"]`);
  if (card) requestAnimationFrame(() => card.scrollIntoView({ block: matchMedia('(max-width:820px)').matches ? 'start' : 'nearest', behavior: 'smooth' }));
}
// Knöpfe in den Lektionen und im Menü
function act(g) {
  const [k, v] = g.split(':');
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); return; }
  if (k === 't') { setTime(+v); S.play = true; syncUi(); return; }
  const keepT = m => S.mode === m ? S.t : 0, keepV = (m, d) => S.mode === m ? S.view : d;
  if (k === 'cloud') { S.cloud = v; S.oat = CLOUDS[v].oat; if (v === 'frost') S.heat = false; setMode('ice', 0, keepV('ice', 'all')); }
  else if (k === 'oat') { S.oat = +v; setMode('ice', keepT('ice'), keepV('ice', 'all')); }
  else if (k === 'kt') { S.kt = +v; setMode('ice', keepT('ice'), keepV('ice', 'all')); }
  else if (k === 'heat') { S.heat = v === '1'; setMode('ice', keepT('ice'), keepV('ice', 'nose')); }
  else if (k === 'fx') { S.fx = v; setMode('fx', 0, keepV('fx', v === 'tail' ? 'tail' : 'all')); }
  else if (k === 'ice') { S.ice = +v; setMode('fx', S.mode === 'fx' ? Math.min(S.t, 2) : 0, keepV('fx', 'all')); }
  else if (k === 'prot') { S.prot = v; S.on = true; setMode('prot', 0, ['wing', 'engine', 'elec'].includes(v) ? VIEWS['prot-' + v][1][0] : 'all'); }
  else if (k === 'on') { S.on = v === '1'; setMode('prot', 0, keepV('prot', 'all')); }
  else if (k === 'wx') { S.wx = v; setMode('gnd', 0, keepV('gnd', 'all')); }
  else if (k === 'band') { S.band = v; setMode('gnd', keepT('gnd'), keepV('gnd', 'all')); }
  else if (k === 'proc') { S.proc = v; setMode('gnd', 0, keepV('gnd', 'all')); }
  else if (k === 'to') { S.toMin = +v; setMode('gnd', 0, keepV('gnd', 'all')); }
  S.play = true; syncUi();
}
