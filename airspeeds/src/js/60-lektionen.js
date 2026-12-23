// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Bild und Ansicht ein. Zahlen im Text kommen aus dem Rechenkern,
// laufende Werte über <span data-v="…">.
const _s = o => speeds({ ...o }), K0 = _s({ ft: 35000, hold: 'mach', v: 0.78 }), XF = (c, m) => 'FL' + Math.round(crossover(c, m) / 100), C250 = h => _s({ ft: h, hold: 'cas', v: 250 }), n0 = Math.round;
const C290 = [0, 10000, 20000, 30000].map(h => _s({ ft: h, hold: 'cas', v: 290 })), M78 = [31000, 35000, 39000].map(h => _s({ ft: h, hold: 'mach', v: 0.78 })), PE = (x, o) => n0(portErr(_s({ ft: 5000, hold: 'cas', v: 250 }), cpAt(x, o))), HOT = _s({ ft: 35000, hold: 'mach', v: 0.78, dT: 15 }), COLD = _s({ ft: 35000, hold: 'mach', v: 0.78, dT: -15 });
const FIN = _s({ ft: 37000, hold: 'mach', v: 0.79, dT: 10, wind: -60 }), T450 = [0, 36000].map(h => _s({ ft: h, hold: 'tas', v: 450 }));
const LESSONS = [
  { g: 'Five speeds' },
  { t: 'One flight, five speeds', s: 'What an A321neo really flies at FL350',
    set: { wind: 60 }, labels: ['CAS', 'TAS', 'GS', 'EAS', 'IAS'],
    b: `<p>This A321neo cruises at FL350 with ${mach(0.78)}. Ask for its speed and you get five answers. Each bar shows how far that speed goes in <b>one second</b>, in the same scale as the aircraft. The pilot reads <b>${kts(K0.cas)}</b>, but the aircraft moves through the air at <b>${kts(K0.tas)}</b>.</p>
<ul><li><b>IAS</b>: what the instrument shows.</li><li><b>CAS</b>: IAS without the errors of the installation.</li><li><b>EAS</b>: CAS without the effect of compressed air.</li><li><b>TAS</b>: the real speed through the air.</li><li><b>GS</b>: the real speed over the ground, here with 60 kt from behind.</li></ul>`,
    acts: [['ft:0|hold:cas|v:250', 'Sea level, 250 kt'], ['ft:35000|hold:mach|v:0.78', 'FL350, M .78'], ['wind:60', '60 kt tailwind'], ['wind:0', 'Calm'], ['view:side', 'Side'], ['view:behind', 'Behind']],
    x: 'Remember the order <b>I C E T</b>: IAS, CAS, EAS, TAS. Each step removes exactly one error: position and instrument, compressibility, density.',
    q: { q: 'Which of these speeds is normally the smallest in cruise at FL350?', a: ['EAS', 'CAS', 'TAS', 'GS with a tailwind'], c: 0, why: `EAS is CAS minus the compressibility correction: ${kts(K0.eas)} against ${kts(K0.cas)}.` } },
  { t: 'The instrument feels pressure', s: 'Inside the pitot tube',
    set: { mode: 'probe', ft: 0, hold: 'cas', v: 250 }, labels: ['Stagnation point', 'Static port', 'Still air'],
    b: `<p>No sensor on the aircraft can feel speed. The <b>pitot tube</b>, cut open here, catches the air and stops it. Its pressure is the <b>total pressure</b>. The <b>static port</b> on the skin feels only the outside pressure. The difference is the <b>impact pressure</b>, now <b><span data-v="qc"></span></b>, and from that the instrument makes a speed.</p>
<ul><li>Red dots: high pressure where the air is stopped. Blue dots: the air speeds up around the tube.</li><li>Twice the speed gives four times the pressure: ½ρV².</li><li>The scale is made for <b>sea level ISA</b>. Only there does it also show the true speed.</li></ul>`,
    acts: [['v:150', '150 kt'], ['v:250', '250 kt'], ['v:300', '300 kt'], ['view:side', 'Tube'], ['view:tip', 'Close-up']],
    x: 'Pitot tube: total pressure. Static port: static pressure. Total minus static = impact pressure, at low speed equal to the dynamic pressure ½ρV².',
    q: { q: 'The CAS doubles from 100 to 200 kt at sea level. The dynamic pressure becomes…', a: ['four times as high', 'twice as high', 'eight times as high', '1.4 times as high'], c: 0, why: 'The dynamic pressure grows with the square of the speed.' } },
  { t: 'IAS to CAS: a badly placed port', s: 'Position error',
    set: { mode: 'port', ft: 5000, hold: 'cas', v: 250 }, labels: ['Static port', 'Suction', 'High pressure'],
    b: `<p>The aircraft disturbs the air around it. The ribbon shows the pressure along the fuselage: red is above the outside pressure, blue below. A static port must sit where the ribbon crosses <b>zero</b>. In a wrong place it feels a wrong static pressure, and the IAS is wrong: <b><span data-v="perr"></span></b>.</p>
<ul><li>Port in <b>suction</b>: static too low, the IAS reads <b>too high</b>.</li><li>Port in <b>high pressure</b>: static too high, the IAS reads <b>too low</b>.</li><li>The zero point moves with the angle of attack, flaps and gear. So the error is never exactly zero.</li></ul>`,
    acts: [['port:5.6', 'Behind door 1'], ['port:14', 'Ahead of the wing'], ['port:19', 'Over the wing'], ['aoa:2', 'Angle of attack 2°'], ['aoa:10', 'Angle of attack 10°'], ['view:front', 'Front part']],
    x: 'IAS corrected for <b>position error and instrument error</b> = CAS. In airliners the air data computer does it, so the crew reads CAS straight from the display.',
    q: { q: 'The static port lies in an area with less pressure than the air outside. The airspeed indicator reads…', a: ['too high', 'too low', 'correctly', 'zero'], c: 0, why: 'Total minus static becomes too large, so the instrument shows too much.' } },
  { t: 'When the error is large', s: 'A Cessna 172 flies slowly',
    set: { ac: 'c172', ft: 3000, hold: 'ias', v: 50, show: 'ias cas tas' }, labels: ['IAS', 'CAS', 'TAS'],
    b: `<p>In a light aircraft you do the correction yourself, with a table in the flight manual. Near the stall the nose is high and the air meets pitot tube and static port at an angle. The instrument shows <b><span data-v="ias"></span></b>, the CAS is <b><span data-v="cas"></span></b>.</p>
<ul><li>Around 70 kt the two are equal.</li><li>In fast cruise the IAS reads a few knots <b>too high</b>.</li><li>Stall speeds in KIAS and KCAS therefore differ. Look which one the question gives.</li></ul>`,
    acts: [['v:50', '50 KIAS'], ['v:70', '70 KIAS'], ['v:100', '100 KIAS'], ['v:120', '120 KIAS'], ['view:side', 'Side'], ['view:quart', 'Angle']],
    x: 'V<sub>S</sub> as a multiple (1.3 V<sub>S</sub>, 1.23 V<sub>S</sub>) must be worked out in <b>CAS</b>, and turned back into IAS at the end.',
    q: { q: 'Where do you find the correction from IAS to CAS for a light aircraft?', a: ['In the performance section of its flight manual', 'On the weather chart', 'In the ISA table', 'On the en-route chart'], c: 0, why: 'It depends on the aircraft type, the flap setting and the static source.' } },
  { t: 'CAS to EAS: squeezed air', s: 'Compressibility',
    set: { mode: 'probe', ft: 35000, hold: 'mach', v: 0.78 }, labels: ['Same air', 'Air outside', 'Stagnation point'],
    b: `<p>Fast air is not only stopped in the tube, it is also <b>squeezed</b>. Watch the two cubes: the same air takes less room inside the tube. At ${mach(0.78)} it is ${n0((stagRho(0.78) - 1) * 100)} % denser, and the pressure is <b>${n0((K0.qc / K0.q - 1) * 100)} % higher</b> than ½ρV². The instrument was calibrated with the small effect at sea level. The rest makes the CAS too high.</p>
<ul><li>Correction now: <b><span data-v="comp"></span></b>. EAS is never above CAS.</li><li>It grows with <b>speed</b> and with <b>altitude</b>.</li><li>Below about 200 kt and 10,000 ft you can forget it.</li></ul>`,
    acts: [['ft:35000|hold:mach|v:0.78', 'FL350, M .78'], ['ft:10000|hold:cas|v:250', '10,000 ft, 250 kt'], ['ft:5000|hold:cas|v:140', '5,000 ft, 140 kt'], ['comp:0', 'If air did not compress'], ['comp:1', 'Real air'], ['view:tip', 'Close-up']],
    x: 'The compressibility correction is always <b>negative or zero</b>. On the flight computer you use the correction window when the TAS is above 300 kt.',
    q: { q: 'For which flight is the difference between CAS and EAS the largest?', a: ['300 kt CAS at FL300', '300 kt CAS at 5,000 ft', '120 kt CAS at FL100', '250 kt CAS at sea level'], c: 0, why: 'High speed and high altitude both make it larger. At sea level ISA it is zero.' } },
  { t: 'EAS to TAS: thin air', s: 'Fewer molecules, more speed',
    set: { tube: 1, show: 'eas tas', hold: 'eas', v: 250, ft: 0 }, labels: ['TAS', 'EAS', 'Air of one second'],
    b: `<p>The glass tube holds the air that the pitot tube meets in one second. At sea level it is full of molecules. High up only a few are left: <b><span data-v="sig"></span></b> of the density. To feel the same pressure the aircraft must run into them <b>faster</b>, so the tube gets longer. The EAS stays at 250 kt, the TAS is <b><span data-v="tas"></span></b>.</p>
<ul><li>TAS = EAS ÷ √σ, with σ = density compared with sea level ISA.</li><li>At 40,000 ft σ is about ¼. √¼ = ½, so the TAS is <b>twice</b> the EAS.</li><li>Climb and watch the tube grow while it empties.</li></ul>`,
    acts: [['ft:0', 'Sea level'], ['ft:10000', '10,000 ft'], ['ft:20000', 'FL200'], ['ft:39000', 'FL390'], ['go:up', 'Climb'], ['view:quart', 'Angle']],
    x: 'Easy anchor points for 1 ÷ √σ: about 1.16 at 10,000 ft, 1.37 at 20,000 ft, 1.63 at 30,000 ft, 2.0 at 40,000 ft.',
    q: { q: 'EAS 230 kt at 40,000 ft, relative density 0.25. TAS?', a: ['460 kt', '230 kt', '345 kt', '920 kt'], c: 0, why: '230 ÷ √0.25 = 230 ÷ 0.5 = 460 kt.' } },
  { t: 'TAS to GS: the wind', s: 'The air itself moves',
    set: { wind: 100, show: 'tas gs' }, labels: ['TAS', 'GS'],
    b: `<p>Everything up to TAS happens inside the air. But the air moves over the ground, and it takes the aircraft along. With <b><span data-v="wind"></span></b> the groundspeed is <b><span data-v="gs"></span></b>.</p>
<ul><li>The wind does not change IAS, CAS, EAS, TAS or Mach. The instrument cannot feel it.</li><li>Only a <b>change</b> of wind shows for a moment, as a gust or windshear.</li><li>Flight time and fuel depend on GS, lift and stall on EAS.</li></ul>`,
    acts: [['wind:100', '100 kt tailwind'], ['wind:0', 'Calm'], ['wind:-100', '100 kt headwind'], ['view:side', 'Side'], ['view:behind', 'Behind']],
    x: 'With a crosswind you need the wind triangle. Only the part along the track adds or subtracts.',
    q: { q: 'A steady headwind increases from 20 to 70 kt, at the same CAS and level. What changes?', a: ['Only the groundspeed', 'TAS and groundspeed', 'CAS and groundspeed', 'Mach number and TAS'], c: 0, why: 'The aircraft keeps its speed through the air. It only covers less ground.' } },
  { g: 'Mach' },
  { t: 'How fast is sound?', s: 'Only the temperature counts',
    set: { snd: 1, show: 'tas' }, labels: ['Speed of sound', 'TAS'],
    b: `<p>The pink ring is a sound that leaves the nose at the same moment as the white ball on the TAS bar. After one second the sound is at the gate: <b><span data-v="a"></span></b> at <b><span data-v="tc"></span></b>. Warm air carries it faster, cold air slower. <b>Pressure and density do not matter.</b></p>
<ul><li>a = <b>38.95 × √T</b>, T in kelvin (°C + 273).</li><li>Sea level ISA, 15 °C: <b>661 kt</b>. Tropopause, −56.5 °C: <b>${kts(air(36089).a)}</b>.</li><li>Above the tropopause the ISA temperature stays the same, and so does the speed of sound.</li></ul>`,
    acts: [['ft:0|hold:cas|v:250', 'Sea level'], ['ft:20000|hold:mach|v:0.78', 'FL200'], ['ft:36000|hold:mach|v:0.78', 'FL360'], ['ft:39000|hold:mach|v:0.78', 'FL390'], ['dT:0', 'ISA'], ['dT:15', 'ISA +15']],
    x: 'If a question gives pressure altitude <b>and</b> temperature for the speed of sound, use the temperature. The altitude is there to distract you.',
    q: { q: 'The outside air temperature is −50 °C. The speed of sound is about…', a: ['582 kt', '661 kt', '275 kt', '620 kt'], c: 0, why: '38.95 × √223 = 582 kt.' } },
  { t: 'The Mach number', s: 'Your speed as a part of the speed of sound',
    set: { snd: 1, show: 'tas' }, labels: ['TAS', 'Speed of sound'],
    b: `<p>Mach is a comparison: how far do you get while the sound runs to the gate? Here the TAS bar reaches <b><span data-v="mpc"></span></b> of the way, so the Mach number is <b><span data-v="M"></span></b>.</p>
<ul><li><b>M = TAS ÷ a.</b></li><li>The air on the wing reacts to this ratio. Near ${mach(0.82)} the first strong shock waves form, whatever the TAS is.</li><li>Same TAS of 450 kt: ${mach(T450[0].M)} at sea level, ${mach(T450[1].M)} at FL360.</li></ul>`,
    acts: [['hold:mach|v:0.7', 'M .70'], ['hold:mach|v:0.78', 'M .78'], ['hold:mach|v:0.82', 'M .82'], ['hold:tas|v:450|ft:36000', '450 kt at FL360'], ['hold:tas|v:450|ft:0', '450 kt at sea level'], ['view:quart', 'Angle']],
    x: 'Quick TAS in cruise: Mach × speed of sound. In ISA at the tropopause: M × 573, so ' + mach(0.8) + ' is about 459 kt.',
    q: { q: 'TAS 480 kt, speed of sound 600 kt. Mach number?', a: ['0.80', '1.25', '0.73', '0.48'], c: 0, why: '480 ÷ 600 = 0.80.' } },
  { t: 'A hot day at the same level', s: 'What the temperature changes',
    set: { snd: 1, show: 'cas tas', dT: 15 }, labels: ['CAS', 'TAS', 'Speed of sound'],
    b: `<p>Stay at FL350 with ${mach(0.78)} and change only the temperature. The TAS and the speed of sound grow together, by about 1 kt per degree: <b><span data-v="tas"></span></b>. The CAS does not move: <b><span data-v="cas"></span></b>.</p>
<ul><li>A flight level is a <b>pressure</b>. The Machmeter compares impact pressure with static pressure. Neither of them knows the temperature.</li><li>So at one flight level each CAS belongs to one Mach number, on hot and cold days.</li><li>ISA −15: ${kts(COLD.tas)}. ISA +15: ${kts(HOT.tas)}.</li></ul>`,
    acts: [['dT:-15', 'ISA −15'], ['dT:0', 'ISA'], ['dT:15', 'ISA +15'], ['view:side', 'Side'], ['view:behind', 'Behind']],
    x: 'Constant flight level and constant CAS: a change in temperature changes the TAS, but <b>not</b> the Mach number. A favourite question.',
    q: { q: 'FL350, constant CAS. The temperature drops by 10 °C. What happens?', a: ['TAS decreases, Mach stays constant', 'TAS and Mach decrease', 'TAS stays constant, Mach increases', 'Both increase'], c: 0, why: 'Pressure altitude and CAS fix the Mach number. The colder air has a lower speed of sound, so the TAS falls.' } },
  { g: 'Climb and descent' },
  { t: 'Climb at constant CAS', s: 'The hidden acceleration',
    set: { hold: 'cas', v: 290, ft: 0, from: 0, to: 34000, dir: 1, snd: 1, show: 'cas tas' }, labels: ['CAS', 'TAS', 'Speed of sound'],
    b: `<p>The pilot holds <b>290 kt</b> and the needle does not move. But the air gets thinner. The TAS bar grows from ${n0(C290[0].tas)} to over 460 kt, and the sound gate comes closer at the same time. Now: <b><span data-v="tas"></span></b>, <b><span data-v="M"></span></b>.</p>
<ul><li>TAS increases, because the density falls.</li><li>Mach increases even faster, because the speed of sound falls too.</li><li>Part of the engine power goes into this acceleration. So the climb is a little weaker than at constant TAS.</li></ul>`,
    acts: [['go:up', 'Climb again'], ['at:0', 'Sea level'], ['at:10000', '10,000 ft'], ['at:20000', 'FL200'], ['at:30000', 'FL300'], ['view:quart', 'Angle']],
    x: 'Draw three lines, CAS, TAS and Mach, all falling to the left at the bottom. From left to right: <b>C T M</b>. Make the constant one vertical, and the others show what happens.',
    q: { q: 'During a climb at constant CAS in the ISA troposphere…', a: ['TAS and Mach increase', 'TAS increases, Mach stays constant', 'TAS and Mach decrease', 'TAS decreases, Mach increases'], c: 0, why: 'Less density means more TAS for the same CAS, and less temperature means a lower speed of sound.' } },
  { t: 'Climb at constant Mach', s: 'Now the CAS falls',
    set: { hold: 'mach', v: 0.78, ft: 28000, from: 28000, to: 39000, dir: 1, snd: 1, show: 'cas tas' }, labels: ['CAS', 'TAS', 'Speed of sound'],
    b: `<p>From about FL310 the crew keeps <b>${mach(0.78)}</b>. The TAS bar now always reaches 78 % of the way to the gate. The gate comes closer in the cold, so the TAS falls slightly. The CAS falls clearly: <b><span data-v="cas"></span></b>.</p>
<ul><li>${mach(0.78)} gives ${kts(M78[0].cas)} CAS at FL310, ${kts(M78[1].cas)} at FL350 and ${kts(M78[2].cas)} at FL390.</li><li><b>Above the tropopause</b> (FL361 in ISA) the temperature is constant: now the TAS stays constant too. Only the CAS goes on falling.</li></ul>`,
    acts: [['go:up', 'Climb again'], ['at:31000', 'FL310'], ['at:35000', 'FL350'], ['at:39000', 'FL390'], ['view:side', 'Side'], ['view:quart', 'Angle']],
    x: 'Constant Mach below the tropopause: CAS <b>and</b> TAS decrease. Above it: CAS decreases, TAS stays constant.',
    q: { q: 'Climb from FL370 to FL410 at constant Mach, ISA. The TAS…', a: ['stays constant', 'decreases', 'increases', 'becomes equal to the CAS'], c: 0, why: 'Both levels lie above the tropopause: −56.5 °C everywhere, so the speed of sound is constant.' } },
  { t: 'The crossover altitude', s: 'Where 290 kt and M .78 meet',
    set: { prof: 'plan', pc: 290, pm: 0.78, ft: 24000, from: 24000, to: 38000, dir: 1, show: 'cas tas', snd: 1 }, labels: ['CAS', 'TAS', 'Speed of sound'],
    b: `<p>A climb with 290 kt would end above the Mach limit, a climb with ${mach(0.78)} from the ground above the CAS limit. So the crew flies the CAS first and changes to Mach where both are the <b>same speed</b>: the <b>crossover altitude</b>, here <b><span data-v="xo"></span></b>. Follow the blue TAS line in the chart: it bends there.</p>
<ul><li><b>Higher CAS</b>: you reach the Mach number earlier, crossover <b>lower</b> (310 kt: ${XF(310, 0.78)}).</li><li><b>Higher Mach</b>: crossover <b>higher</b> (${mach(0.8)}: ${XF(290, 0.8)}).</li><li>The temperature does not change it.</li></ul>`,
    acts: [['pc:290|pm:0.78', '290 / .78'], ['pc:310|pm:0.78', '310 / .78'], ['pc:260|pm:0.78', '260 / .78'], ['pc:290|pm:0.8', '290 / .80'], ['go:up', 'Climb again'], ['view:quart', 'Angle']],
    x: 'The TAS reaches its highest value at the crossover altitude (climb with constant CAS, then constant Mach).',
    q: { q: 'Climb with 300 kt / M .78 instead of 280 kt / M .78. The crossover altitude is…', a: ['lower', 'higher', 'the same', 'above the tropopause'], c: 0, why: `${XF(300, 0.78)} instead of ${XF(280, 0.78)}: with more CAS the Mach number is reached earlier.` } },
  { t: 'A whole climb', s: '250, 290, .78',
    set: { prof: 'plan', ft: 0, from: 0, to: 39000, dir: 1, show: 'cas eas tas' }, labels: ['CAS', 'TAS', 'EAS'],
    b: `<p>A typical airliner climb in three parts: <b>250 kt</b> up to 10,000 ft, then <b>290 kt</b>, then <b>${mach(0.78)}</b>. Watch the bars and the chart below. The crew sees 250, 290 and then a falling number. The TAS runs from 250 to over 460 kt. Phase now: <b><span data-v="phase"></span></b>.</p>
<ul><li>In the first part the TAS grows by about 2 % per 1,000 ft.</li><li>At 10,000 ft the aircraft lowers the nose and accelerates.</li><li>At the top the violet EAS is only about half of the TAS.</li></ul>`,
    acts: [['go:up', 'Climb again'], ['at:9000', 'Below 10,000 ft'], ['at:20000', '290 kt'], ['at:30800', 'Crossover'], ['at:39000', 'FL390'], ['view:behind', 'Behind']],
    x: 'A clearance «climb at 290 knots» means IAS. Speed control by ATC uses IAS at lower levels and Mach high up.',
    q: { q: 'Climb with 250 / 290 / M .78. Where is the TAS highest?', a: ['At the crossover altitude', 'At FL100', 'At the top of climb', 'At sea level'], c: 0, why: 'Up to there it grows at constant CAS. After that it falls with the speed of sound.' } },
  { t: 'And down again', s: 'First Mach, then CAS',
    set: { prof: 'plan', pc: 300, ft: 39000, from: 39000, dir: -1, lim: 1, show: 'cas tas' }, labels: ['CAS', 'VMO', 'MMO', 'TAS'],
    b: `<p>In the descent everything runs backwards. At constant ${mach(0.78)} the <b>CAS rises</b> towards the red VMO gate. At the crossover the crew changes to 300 kt. From there TAS and Mach fall all the way down. Now: <b><span data-v="cas"></span></b>, <b><span data-v="M"></span></b>.</p>
<ul><li>If you forget the change and keep ${mach(0.78)}, you fly through VMO near ${XF(350, 0.78)}.</li><li>Try it with the button «Mach all the way».</li></ul>`,
    acts: [['prof:plan|go:down', 'Normal descent'], ['prof:hold|hold:mach|v:0.78|go:down', 'Mach all the way'], ['at:28000', 'FL280'], ['at:15000', 'FL150'], ['view:side', 'Side'], ['view:quart', 'Angle']],
    x: 'Descent at constant Mach: watch <b>VMO</b>. Climb at constant CAS: watch <b>MMO</b>.',
    q: { q: 'You descend at constant Mach below the tropopause. CAS and TAS…', a: ['both increase', 'both decrease', 'CAS increases, TAS decreases', 'stay constant'], c: 0, why: 'More pressure gives more CAS, warmer air gives more TAS.' } },
  { g: 'Limits' },
  { t: 'Two speed limits', s: 'VMO and MMO',
    set: { lim: 1, show: 'cas tas', hold: 'cas', v: 340, ft: 10000 }, labels: ['VMO', 'MMO', 'CAS', 'TAS', 'Stall'],
    b: `<p>Low down the <b>pressure</b> on the structure is the limit: VMO, 350 kt CAS. High up it is the <b>shock waves</b>: MMO, ${mach(0.82)}. The two gates belong to different bars. The highest CAS allowed here is <b><span data-v="vmo"></span></b>.</p>
<ul><li>Below ${XF(350, 0.82)} the VMO is reached first, above it the MMO.</li><li>On the speed tape this is the red and black strip. In the climb it stands still at 350 kt, then it comes down.</li><li>At FL390 only ${kts(vmoAt(39000))} are left.</li></ul>`,
    acts: [['ft:10000|hold:cas|v:340', '10,000 ft, 340 kt'], ['ft:24000|hold:cas|v:340', 'FL240, 340 kt'], ['ft:30000|hold:cas|v:300', 'FL300, 300 kt'], ['ft:39000|hold:mach|v:0.81', 'FL390, M .81'], ['view:side', 'Side'], ['view:quart', 'Angle']],
    x: 'VMO protects against dynamic pressure, MMO against compressibility (buffet, Mach tuck).',
    q: { q: 'An aircraft climbs at constant CAS just below VMO. What limits the climb first?', a: ['MMO', 'VMO', 'VLE', 'VFE'], c: 0, why: 'The CAS does not change, but the Mach number increases until MMO.' } },
  { t: 'The stall speed up high', s: 'The corridor gets narrow',
    set: { lim: 1, show: 'cas tas', hold: 'mach', v: 0.78, ft: 39000, mass: 90 }, labels: ['Stall', 'MMO', 'VMO', 'CAS', 'TAS'],
    b: `<p>A wing stalls at a certain <b>EAS</b>, because lift needs dynamic pressure. So the yellow gate hardly moves in CAS: ${kts(vsAt(90, 0))} at sea level, ${kts(vsAt(90, 39000))} at FL390 for 90 t. But the red gate comes down. The green part between them is all you have: <b><span data-v="corr"></span></b>.</p>
<ul><li>In <b>TAS</b> the stall speed grows a lot: ${kts(vsEas(90))} at sea level, ${kts(tasEas(vsEas(90), 39000))} at FL390.</li><li>More mass moves the yellow gate to the right.</li><li>In reality it is even narrower. Buffet begins before the stall, and turns and gusts need a margin.</li></ul>`,
    acts: [['ft:0|hold:cas|v:250', 'Sea level'], ['ft:20000|hold:cas|v:290', 'FL200'], ['ft:39000|hold:mach|v:0.78', 'FL390'], ['mass:60', '60 t'], ['mass:75', '75 t'], ['mass:90', '90 t']],
    x: 'Stall speed with altitude: <b>IAS and CAS nearly constant</b>, with a small rise from compressibility. <b>TAS increases.</b>',
    q: { q: 'The same aircraft at the same mass: how does the stall speed change from sea level to FL200?', a: ['TAS increases, EAS stays the same', 'TAS and EAS increase', 'TAS stays the same, EAS decreases', 'Both stay the same'], c: 0, why: 'The wing needs the same dynamic pressure, so the same EAS. In thinner air this is a higher TAS.' } },
  { g: 'Compare and calculate' },
  { t: 'Same CAS, three levels', s: 'A race of one second',
    set: { mode: 'race', hold: 'cas', v: 250 }, labels: ['Sea level', 'FL200', 'FL390'],
    b: `<p>Three A321neo, all with <b>250 kt</b> on the speed tape. One flies at sea level, one at FL200, one at FL390. The orange bars are equal, but after one second the aircraft are not in the same place: ${n0(C250(0).tas)}, ${n0(C250(20000).tas)} and ${n0(C250(39000).tas)} kt TAS.</p>
<ul><li>That is why ATC cannot give the same speed to aircraft on very different levels and expect the same spacing.</li><li>Going down, the follower behind you is still higher. With the same IAS it comes closer.</li></ul>`,
    acts: [['hold:cas|v:250', '250 kt CAS'], ['hold:cas|v:200', '200 kt CAS'], ['view:side', 'Angle'], ['view:top', 'Above'], ['view:low', 'Side']],
    x: 'Rule of thumb for the difference: 1,000 ft of altitude are worth about 5 to 6 kt of TAS at the same IAS (250 to 300 kt).',
    q: { q: 'Two aircraft have the same IAS. A is at FL150, B at FL250. No wind.', a: ['B has the higher groundspeed', 'A has the higher groundspeed', 'Both have the same groundspeed', 'B has the lower Mach number'], c: 0, why: 'Thinner air at FL250: more TAS for the same IAS, and more groundspeed.' } },
  { t: 'Same Mach, three levels', s: 'The lower one is faster',
    set: { mode: 'race', hold: 'mach', v: 0.78, rs: 1, r1: 28000, r2: 33000, r3: 39000 }, labels: ['FL', 'Sea level'],
    b: `<p>Now all three fly <b>${mach(0.78)}</b>. The pink rings are their own sound waves. Every aircraft stays at 78 % of its ring. But sound is faster in the warmer air low down, so the <b>lowest</b> one wins. The difference is small.</p>
<ul><li>The orange CAS bars are now very different: lots of pressure low down, little high up.</li><li>On ocean tracks all aircraft on a track keep the same Mach number. Their TAS is then almost equal and the spacing stays. This is the <b>Mach number technique</b>.</li></ul>`,
    acts: [['r1:28000|r2:33000|r3:39000', 'FL280, 330, 390'], ['r1:0|r2:20000|r3:39000', 'SL, FL200, FL390'], ['hold:mach|v:0.78', 'M .78'], ['hold:tas|v:450', '450 kt TAS'], ['view:side', 'Angle'], ['view:top', 'Above']],
    x: 'Same Mach: the aircraft in the <b>warmer</b> air has the higher TAS. Below the tropopause that is the lower one.',
    q: { q: 'Two aircraft fly M .80, one at FL290, the other at FL350, ISA. Which has the higher TAS?', a: ['The one at FL290', 'The one at FL350', 'Both the same', 'It depends on the mass'], c: 0, why: 'Warmer air at FL290, so a higher speed of sound and a higher TAS.' } },
  { t: 'Speeds in your head', s: 'Two rules without a computer',
    set: { ac: 'c172', ft: 8000, hold: 'cas', v: 110, show: 'cas tas' }, labels: ['CAS', 'TAS'],
    b: `<p>Low and slow: <b>TAS = CAS + 2 % per 1,000 ft</b>. The Cessna has 110 kt CAS at 8,000 ft: 16 % more is <b>${n0(110 * 1.16)} kt</b>. Exact: <b>${kts(_s({ ft: 8000, hold: 'cas', v: 110 }).tas)}</b>.</p>
<ul><li>For a jet: <b>TAS ≈ CAS + FL ÷ 2</b>. 290 kt at FL200: 290 + 100 = 390 kt, exact ${n0(C290[2].tas)}.</li><li>Warmer than ISA: add about 1 % per 5 °C.</li><li>In cruise use the Mach number: M × speed of sound.</li></ul>`,
    acts: [['ft:0', 'Sea level'], ['ft:4000', '4,000 ft'], ['ft:8000', '8,000 ft'], ['ft:12000', '12,000 ft'], ['dT:0', 'ISA'], ['dT:20', 'ISA +20']],
    x: 'Rules of thumb find the right answer when the options lie far apart. If two are close, calculate with σ or the flight computer.',
    q: { q: 'CAS 120 kt at 10,000 ft, ISA. TAS with the 2 % rule?', a: ['144 kt', '122 kt', '132 kt', '160 kt'], c: 0, why: '10 × 2 % = 20 %. 120 × 1.2 = 144 kt. Exact: ' + kts(_s({ ft: 10000, hold: 'cas', v: 120 }).tas) + '.' } },
  { t: 'Put it all together', s: 'From Mach to groundspeed',
    set: { ft: 37000, hold: 'mach', v: 0.79, dT: 10, wind: -60, snd: 1 }, labels: ['TAS', 'GS', 'CAS', 'Speed of sound'],
    b: `<p>FL370, ${mach(0.79)}, ISA +10, 60 kt headwind. What is the groundspeed? Go step by step: temperature, speed of sound, TAS, wind. The bars show every number: groundspeed <b><span data-v="gs"></span></b>.</p>
<ol><li>ISA at FL370: −56.5 °C. Plus 10: <b>−46.5 °C</b> = 226.5 K.</li><li>a = 38.95 × √226.5 = <b>${kts(FIN.a)}</b>.</li><li>TAS = 0.79 × ${n0(FIN.a)} = <b>${kts(FIN.tas)}</b>.</li><li>GS = ${n0(FIN.tas)} − 60 = <b>${kts(FIN.gs)}</b>.</li></ol>
<ul><li>The CAS of ${kts(FIN.cas)} was not needed. Now try the tab <b>Practice</b>.</li></ul>`,
    acts: [['dT:0', 'ISA'], ['dT:10', 'ISA +10'], ['wind:-60', '60 kt headwind'], ['wind:60', '60 kt tailwind'], ['view:side', 'Side'], ['view:behind', 'Behind']],
    x: 'From Mach you go <b>straight to TAS</b> with the temperature. From CAS you need the pressure altitude as well.',
    q: { q: 'M .80, outside temperature −50 °C, tailwind 40 kt. Groundspeed?', a: ['506 kt', '466 kt', '426 kt', '569 kt'], c: 0, why: 'a = 38.95 × √223 = 582 kt. × 0.80 = 465 kt. Plus 40 kt = about 506 kt.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'airspeeds', open: setupLesson, act, isActive: lesActive, after: lesAfter }); }
function lesVal(k) {
  const s = S.now; switch (k) {
    case 'ias': case 'cas': case 'eas': case 'tas': case 'gs': case 'a': return kts(s[k]); case 'M': return mach(s.M); case 'mpc': return Math.round(s.M * 100) + ' %'; case 'tc': return tcS(s.tc); case 'qc': return fmt(s.qc / 100) + ' hPa'; case 'sig': return Math.round(s.sig * 100) + ' %';
    case 'perr': { const e = Math.round(pErr()); return e ? (e > 0 ? '+' : '−') + Math.abs(e) + ' kt' : 'no error'; } case 'comp': { const e = Math.round(s.eas - s.cas); return S.comp ? (e ? '−' + Math.abs(e) + ' kt' : '0 kt') : '0 kt'; }
    case 'wind': return S.wind ? Math.abs(S.wind) + ' kt ' + (S.wind > 0 ? 'from behind' : 'from ahead') : 'calm air'; case 'xo': return XF(S.pc, S.pm); case 'vmo': return kts(vmoAt(s.ft)); case 'corr': return Math.round(vmoAt(s.ft) - vsAt(S.mass, s.ft)) + ' kt';
    case 'phase': return { lo: '250 kt', acc: 'accelerating', cas: S.pc + ' kt', mach: mach(S.pm) }[planAt(s.ft, { lo: 250, cas: S.pc, m: S.pm }).ph];
  }
  return '';
}
function lesAfter() { $$('#lessons [data-v]').forEach(e => { const v = String(lesVal(e.dataset.v)); if (e.textContent !== v) e.textContent = v; }); }
function setupLesson(k) { if (k < 0) return; const s = lessonItems[k].set || {}; quizOff(); Object.assign(S, DEF); for (const n of Object.keys(DEF)) if (s[n] !== undefined) S[n] = s[n]; S.u = 0; waitT = 0; recalc(); go(s.view || 'side'); syncUi(); }
// Knöpfe: «schlüssel:wert|schlüssel:wert». go:up / go:down lässt die Höhe laufen, at:ft springt auf eine Höhe und hält sie.
function act(c) {
  let view = null; const seg0 = S.wind;
  for (const p of c.split('|')) {
    const i = p.indexOf(':'), k = p.slice(0, i), v = p.slice(i + 1), n = +v;
    if (k === 'view') view = v; else if (k === 'go') { S.dir = v === 'up' ? 1 : -1; if (v === 'up') { S.from = S.from > 0 && S.from < S.to ? S.from : 0; if (S.to <= 0) S.to = 39000; } else S.from = 39000; S.ft = S.from; S.play = true; waitT = 0; }
    else if (k === 'at') { S.ft = n; S.dir = 0; } else if (k === 'ft') { S.ft = n; S.dir = 0; } else S[k] = isNaN(n) ? v : n;
  }
  if (S.mode === 'race' && !view) S.u = 0; if (/p[cm]:/.test(c)) { S.dir = 1; S.ft = S.from; waitT = 0; S.play = true; } recalc(); if (view) go(view); else if (S.wind !== seg0) go(S.view); syncUi();
}
function lesActive(c) {
  return c.split('|').every(p => { const i = p.indexOf(':'), k = p.slice(0, i), v = p.slice(i + 1); if (k === 'go') return S.dir === (v === 'up' ? 1 : -1); if (k === 'at' || k === 'ft') return !S.dir && Math.abs(S.ft - +v) < 1; return String(S[k]) === v; });
}
