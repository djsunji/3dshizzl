// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Flug und Ansicht ein, «from» die Sekunde (das Leck kommt bei 15).
// Zahlen im Text kommen aus dem Rechenkern, laufende Werte über <span data-v="…">.
const RR = o => fly(o || {}).r, tM = r => mmss(r.time) + ' min', nM = r => Math.round(r.dist) + ' NM', rM = r => f100(r.rate) + ' ft/min', b14 = r => mmss(r.b14 - r.drop) + ' min';
const N0 = RR(), NSB = RR({ sb: 0 }), NID = RR({ idle: 0 }), NDM = RR({ leak: 'window', spd: 'dam' }), NGR = RR({ leak: 'window', spd: 'dam', gear: 1 }), NOUT = RR({ react: 'none' }), NSL = RR({ leak: 'seal', at: 'north', react: 'none' }), NMO = RR({ at: 'mid' }), NMB = RR({ at: 'mid', lat: 'back' }), NNO = RR({ at: 'north' }), NNB = RR({ at: 'north', lat: 'back' }), NAU = RR({ react: 'none', auto: 1 }), N35 = RR({ fl: 350 }), N33 = RR({ fl: 330 });
const TON = N0.tr, TOFF = RR({ lat: 'off' }).tr, nm1 = q => q.d.toFixed(1) + ' NM', RHI = range(39000, mCas(0.78, 39000)), RLO = range(10000, 250);
const LESSONS = [
  { g: 'What happens' },
  { t: 'Five minutes that matter', s: 'From FL390 down to air you can breathe',
    set: { view: 'side', from: 9 }, labels: ['A321neo', 'Descent starts', 'Below 14,000 ft', '10,000 ft'],
    b: `<p>An A321neo cruises at <b>FL390</b>. The passengers breathe air like at 8,000 ft, because the cabin is under pressure. Then the pressure is lost, and the cabin altitude shoots up. The way out is an <b>emergency descent</b> to 10,000 ft: here <b>${tM(N0)}</b> and <b>${nM(N0)}</b>.</p>
<ul><li>The curtain shows the <b>cabin altitude</b>: green up to 10,000 ft, yellow up to 14,000 ft, red above.</li><li>Bottom left: aircraft white, cabin in colour, minimum altitude orange, passenger oxygen as a bar. Tap the chart to jump.</li><li>Cabin altitude now: <b><span data-v="ca"></span></b>.</li></ul>`,
    acts: [['view:side', 'Side'], ['view:over', 'Overview'], ['view:chase', 'Behind'], ['view:deck', 'Cockpit'], ['view:cabin', 'Cabin'], ['from:9', 'Again']],
    x: 'Rule of thumb for a jet: about 5 minutes and 40 NM from cruise level to 10,000 ft.',
    q: { q: 'Why is 10,000 ft the target of an emergency descent?', a: ['There a healthy person can breathe without extra oxygen', 'The engines work best there', 'ATC has reserved it', 'The passenger masks only work below it'], c: 0, why: 'Up to about 10,000 ft the partial pressure of oxygen is enough without a mask.' } },
  { t: 'Slow, rapid, explosive', s: 'The size of the hole decides',
    set: { view: 'cabin', leak: 'door', from: 11 },
    b: `<p>The bigger the hole, the faster the air leaves. With a lost cargo door the cabin is at outside pressure in about a second: that is <b>explosive</b>. With a lost window or an open outflow valve it takes seconds to a minute: <b>rapid</b>. A leaking door seal needs minutes: <b>slow</b>.</p>
<ul><li>Fast loss: bang, cold, and <b>fog</b>, because the air cools below its dew point.</li><li>The fog looks like smoke, but it is gone after some seconds.</li><li>Highest cabin altitude in this flight: <b><span data-v="max"></span></b>.</li></ul>`,
    acts: [['leak:seal', 'Slow: seal'], ['leak:valve', 'Rapid: valve'], ['leak:window', 'Rapid: window'], ['leak:door', 'Explosive: door'], ['view:cabin', 'Cabin'], ['view:side', 'Side']],
    x: 'Time of decompression depends on cabin volume, size of the hole and pressure difference. Small cabin, big hole: fastest.',
    q: { q: 'Fog fills the cabin directly after a bang. What is it most likely?', a: ['Water vapour condensing in the air that suddenly expands', 'Smoke from an electrical fire', 'Hydraulic mist', 'Oxygen from the generators'], c: 0, why: 'Air that expands cools down. Its moisture condenses and disappears again after a short time.' } },
  { t: 'Seconds of clear thinking', s: 'Time of useful consciousness',
    set: { view: 'deck', react: 'none', from: 11 },
    b: `<p>The <b>time of useful consciousness</b> (TUC) is how long you can still act sensibly without oxygen. At FL390 about 20 s. After a rapid loss it is roughly <b>halved</b>. In this flight nobody puts on a mask. The cabin needs some seconds to climb, then it goes quickly: <b>${Math.round(NOUT.out - NOUT.drop)} s</b> after the cabin passed 14,000 ft both pilots are unconscious.</p>
<table class="res"><tr><td>FL180</td><td>20 to 30 min</td></tr><tr><td>FL250</td><td>3 to 5 min</td></tr><tr><td>FL300</td><td>1 to 2 min</td></tr><tr><td>FL350</td><td>30 to 60 s</td></tr><tr><td>FL400</td><td>15 to 20 s</td></tr></table>
<ul><li>Now: cabin <b><span data-v="ca"></span></b>, crew <b><span data-v="crew"></span></b>.</li></ul>`,
    acts: [['react:5', 'Mask after 5 s'], ['react:15', 'After 15 s'], ['react:45', 'After 45 s'], ['react:none', 'Never'], ['view:deck', 'Cockpit'], ['view:side', 'Side']],
    x: 'TUC is not the time until unconsciousness. It ends earlier, when you can no longer act correctly. Exercise and smoking make it shorter.',
    q: { q: 'Which statement about TUC is right?', a: ['It is shorter after a rapid decompression', 'It is longer after a rapid decompression', 'It is the same at FL250 and FL400', 'It starts only when the masks drop'], c: 0, why: 'The quick pressure drop draws oxygen out of the blood through the lungs.' } },
  { t: 'Slow and silent', s: 'The most dangerous loss',
    set: { view: 'side', leak: 'seal', at: 'north', react: 'none', from: 15 }, labels: ['A321neo'],
    b: `<p>No bang, no fog. A seal gives way over minutes. The warning comes <b>${mmss(NSL.warn - TEV)} min</b> after the start of the leak. Who does not trust it, thinks more slowly with every minute and feels fine. Here the crew loses consciousness after <b>${mmss(NSL.out - TEV)} min</b>.</p>
<ul><li>The passenger masks drop at 14,000 ft. The cockpit does not see that by itself.</li><li>First sign for the crew: the <b>cabin altitude warning</b>. Then the mask, before any search for the cause.</li><li>Cabin now: <b><span data-v="ca"></span></b>.</li></ul>`,
    acts: [['react:none', 'Nobody reacts'], ['react:5', 'Mask at the warning'], ['view:side', 'Side'], ['view:deck', 'Cockpit'], ['view:cabin', 'Cabin'], ['from:15', 'Again']],
    x: 'Signs of hypoxia: euphoria, bad judgement, tunnel vision, blue lips. The affected person does not notice them.',
    q: { q: 'Cabin altitude warning during climb, no bang, you feel well. First action?', a: ['Oxygen mask on', 'Reset the warning', 'Look for the faulty valve', 'Ask the cabin crew'], c: 0, why: 'Feeling well proves nothing: euphoria is a symptom of hypoxia.' } },
  { g: 'The first minute' },
  { t: 'Masks first', s: 'On the face within 5 seconds',
    set: { view: 'deck', react: 5, from: 12 },
    b: `<p>The quick-donning masks hang in a box beside each pilot. You squeeze the red levers, the harness inflates, you pull it over the head with <b>one hand</b> and let go. The rule for the design: on the face within <b>5 seconds</b>.</p>
<ul><li>Regulator at <b>100 %</b>. In smoke: emergency, with overpressure.</li><li>Switch the microphone to <b>mask</b> and check that you hear each other.</li><li>Only then everything else. Watch the red warning on the engine display.</li></ul>`,
    acts: [['react:5', 'After 5 s'], ['react:15', 'After 15 s'], ['view:deck', 'Cockpit'], ['view:cabin', 'Cabin'], ['from:12', 'Again']],
    x: 'Order in every question: 1. own mask, 2. communication, 3. descent. An answer that starts with ATC or with the checklist is wrong.',
    q: { q: 'What must a quick-donning mask allow (CS 25.1447)?', a: ['Placing it on the face with one hand within 5 s', 'Eating and drinking', 'Use without a microphone', 'Placing it with both hands within 30 s'], c: 0, why: 'One hand, 5 seconds, without disturbing glasses and with the hand free afterwards.' } },
  { t: 'The order of actions', s: 'Known by heart',
    set: { view: 'deck', from: 14 },
    b: `<p>There is no time to read. The first actions of the A320 family are done from memory:</p>
<ol><li><b>Masks on</b>, check communication.</li><li>Seat belt signs on.</li><li><b>Emergency descent</b>: lower altitude, turn if needed, target speed.</li><li>Thrust levers <b>idle</b>.</li><li><b>Speedbrakes</b> full.</li><li>Then: <b>MAYDAY</b>, 7700, cabin announcement, checklist.</li></ol>
<ul><li>One pilot flies, the other works and talks.</li><li>Aviate, navigate, communicate: the call to ATC comes last, but soon.</li><li>Phase now: <b><span data-v="ph"></span></b>.</li></ul>`,
    acts: [['view:deck', 'Cockpit'], ['view:chase', 'Behind'], ['view:side', 'Side'], ['from:14', 'Again']],
    x: 'Details differ between airlines and types. Exams ask the principle: oxygen, descent, then communication.',
    q: { q: 'Which order is right?', a: ['Masks, descent, MAYDAY, checklist', 'MAYDAY, masks, checklist, descent', 'Descent, checklist, masks, MAYDAY', 'Checklist, masks, descent, MAYDAY'], c: 0, why: 'Without oxygen no other action is certain. The call is important, but does not bring you down.' } },
  { t: 'In the cabin', s: 'Yellow masks at 14,000 ft',
    set: { view: 'cabin', from: 14 },
    b: `<p>At about <b>14,000 ft</b> cabin altitude the flaps above the seats open by themselves. Pulling the mask starts a <b>chemical generator</b>. It gets hot, cannot be stopped, and lasts about <b>12 to 22 minutes</b> depending on the type fitted.</p>
<ul><li>Pull the mask, cover nose <b>and</b> mouth, then help others.</li><li>The bag does not have to inflate. Oxygen flows anyway.</li><li>The cabin crew take the nearest mask and sit down.</li><li>Oxygen left: <b><span data-v="o2"></span></b>.</li></ul>`,
    acts: [['view:cabin', 'Cabin'], ['oxy:12', '12 min'], ['oxy:15', '15 min'], ['oxy:22', '22 min'], ['from:14', 'Again'], ['view:side', 'Side']],
    x: 'There must be at least 10 % more masks than seats. The cockpit does not use generators but a bottle.',
    q: { q: 'What starts the flow of a chemical oxygen generator?', a: ['Pulling the mask towards you', 'The opening of the flap', 'A switch in the cockpit', 'The first breath'], c: 0, why: 'The pull releases the pin of the generator. It then runs until it is empty.' } },
  { g: 'The way down' },
  { t: 'Idle and speedbrakes', s: 'Drag eats the height',
    set: { view: 'chase', from: 28 },
    b: `<p>To lose height quickly you have to get rid of energy. Thrust to <b>idle</b>, <b>speedbrakes</b> out. Now <b><span data-v="vs"></span></b>.</p>
<table class="res"><tr><td>Idle and speedbrakes</td><td>${rM(N0)}, ${tM(N0)}</td></tr><tr><td>Without speedbrakes</td><td>${rM(NSB)}, ${tM(NSB)}</td></tr><tr><td>Thrust not idle</td><td>${rM(NID)}, ${tM(NID)}</td></tr></table>
<ul><li>Without speedbrakes it takes about twice as long.</li><li>Look at the panels on the wing.</li></ul>`,
    acts: [['sb:1', 'Speedbrakes out'], ['sb:0', 'Speedbrakes in'], ['idle:1', 'Idle'], ['idle:0', 'Not idle'], ['view:chase', 'Behind'], ['view:side', 'Side']],
    x: 'Rate of descent ≈ (drag − thrust) × speed ÷ weight. More drag and more speed both help.',
    q: { q: 'What does NOT help in an emergency descent?', a: ['A higher thrust setting', 'Speedbrakes', 'A higher speed', 'Idle thrust'], c: 0, why: 'Thrust works against the drag. The aircraft then descends more slowly.' } },
  { t: 'Fast, but not too fast', s: 'First Mach, then airspeed',
    set: { view: 'side', from: 28 }, labels: ['A321neo'],
    b: `<p>Drag grows with the square of the speed. So you fly close to the limit: at first just below <b>MMO</b> (here M .82), from about <b>FL${Math.round(crossover(SPD.max.v, SPD.max.m) / 100)}</b> on just below <b>VMO</b> (350 kt). Now: <b><span data-v="spd"></span></b>.</p>
<ul><li>High up the Mach number is the limit, low down the airspeed.</li><li>At the same Mach number the airspeed rises on the way down.</li><li>Too fast helps nobody: leave a margin for turbulence.</li></ul>`,
    acts: [['spd:max', 'High speed'], ['spd:dam', 'Speed held'], ['view:side', 'Side'], ['view:chase', 'Behind'], ['view:deck', 'Cockpit'], ['from:28', 'Again']],
    x: 'Descent at constant Mach number: CAS rises, so you reach VMO. Descent at constant CAS: Mach number falls.',
    q: { q: 'You descend at constant M .80. What does the CAS do?', a: ['It rises', 'It falls', 'It stays the same', 'It first falls, then rises'], c: 0, why: 'The air gets denser. The same Mach number means more dynamic pressure, so VMO becomes the limit.' } },
  { t: 'A loud bang', s: 'Do not load a damaged aircraft',
    set: { view: 'side', leak: 'window', spd: 'dam', from: 11 }, labels: ['Leak', 'A321neo', '10,000 ft'],
    b: `<p>A window is gone, there was a bang, perhaps vibration. Nobody knows how much of the structure is damaged. Then you <b>do not accelerate</b>: hold about the airspeed at which it happened, and use the speedbrakes with care.</p>
<table class="res"><tr><td>High speed</td><td>${tM(RR({ leak: 'window' }))}</td></tr><tr><td>Speed held</td><td>${tM(NDM)}</td></tr></table>
<ul><li>The price is time: about twice as long in thin air.</li><li>So oxygen and terrain count even more.</li></ul>`,
    acts: [['spd:dam', 'Speed held'], ['spd:max', 'High speed'], ['view:side', 'Side'], ['view:cabin', 'Cabin'], ['view:chase', 'Behind'], ['from:11', 'Again']],
    x: 'If structural damage is suspected: limit the speed, avoid high loads, gentle turns.',
    q: { q: 'Explosive decompression with strong vibration. Which descent speed?', a: ['About the speed at the time of the failure', 'VMO', 'MMO plus 0.02', 'Minimum speed with full flaps'], c: 0, why: 'The aircraft held together at that speed. More speed means more load on a weakened structure.' } },
  { t: 'Gear as an air brake', s: 'When the speed must stay low',
    set: { view: 'chase', leak: 'window', spd: 'dam', gear: 1, from: 28 },
    b: `<p>If you may not fly fast, more drag helps. The landing gear is a big air brake. With it the slow descent takes <b>${tM(NGR)}</b> instead of <b>${tM(NDM)}</b>. Now <b><span data-v="vs"></span></b> at <b><span data-v="cas"></span></b>.</p>
<ul><li>Only below the <b>gear limit speeds</b> (VLO to move it, VLE with gear down, plus Mach and altitude limits).</li><li>With a high-speed descent the gear stays up: speed brings more.</li><li>Flaps are not used high up.</li></ul>`,
    acts: [['gear:1', 'Gear down'], ['gear:0', 'Gear up'], ['view:chase', 'Behind'], ['view:side', 'Side'], ['from:28', 'Again']],
    x: 'VLO: maximum speed while the gear moves. VLE: maximum speed with the gear locked down.',
    q: { q: 'Which limit do you check before extending the gear in the descent?', a: ['VLO', 'VMCA', 'VREF', 'V2'], c: 0, why: 'VLO is the maximum speed for operating the gear.' } },
  { t: 'How far, how long', s: 'Sum for your head',
    set: { view: 'side', from: 26 }, labels: ['Descent starts', '10,000 ft'],
    b: `<p>Height ÷ rate = time. Time × NM per minute = distance. From <b><span data-v="fl"></span></b> to 10,000 ft with 6,000 ft/min: <b><span data-v="sum"></span></b>. The model: <b><span data-v="real"></span></b>.</p>
<table class="res"><tr><td>From FL330</td><td>${tM(N33)}, ${nM(N33)}</td></tr><tr><td>From FL350</td><td>${tM(N35)}, ${nM(N35)}</td></tr><tr><td>From FL390</td><td>${tM(N0)}, ${nM(N0)}</td></tr></table>
<ul><li>A quick descent flies about 7 to 8 NM per minute.</li></ul>`,
    acts: [['fl:330', 'FL330'], ['fl:350', 'FL350'], ['fl:390', 'FL390'], ['view:side', 'Side'], ['view:over', 'Overview'], ['from:26', 'Again']],
    x: 'Use groundspeed for the distance, not IAS. 450 kt = 7.5 NM per minute.',
    q: { q: 'FL370 to 10,000 ft at 5,400 ft/min, groundspeed 480 kt. Distance?', a: ['40 NM', '27 NM', '54 NM', '80 NM'], c: 0, why: '27,000 ÷ 5,400 = 5 min. 480 ÷ 60 × 5 = 40 NM.' } },
  { g: 'Not below the mountains' },
  { t: '10,000 ft is not always free', s: 'The higher of the two',
    set: { view: 'side', at: 'mid', alt: 'mora', grid: true, from: 26 }, labels: ['A321neo', 'Grid MORA', 'Terrain'],
    b: `<p>Now the pressure is lost <b>over the Alps</b>. The summits reach above 15,000 ft. The target is always the <b>higher</b> of 10,000 ft and the minimum safe altitude. So the first level-off here is <b>${f100(fly({ at: 'mid' }).A.h[NMO.lvl])} ft</b>.</p>
<ul><li>Try «10,000 ft anyway»: the flight ends in the rock.</li><li>Minimum altitude here: <b><span data-v="floor"></span></b>. Cabin: <b><span data-v="ca"></span></b>.</li><li>As soon as the ground allows it, descend further.</li></ul>`,
    acts: [['alt:mora', 'Minimum altitude'], ['alt:100', '10,000 ft anyway'], ['view:side', 'Side'], ['view:chase', 'Behind'], ['view:over', 'Overview'], ['from:26', 'Again']],
    x: 'In the question look for the MORA or MEA first. If it is above 10,000 ft, 10,000 ft is the wrong answer.',
    q: { q: 'Emergency descent, MORA 13,700 ft. First level-off?', a: ['13,700 ft', '10,000 ft', '14,000 ft', '15,700 ft'], c: 0, why: 'Not below the minimum altitude. The MORA already contains the clearance.' } },
  { t: 'Read the grid MORA', s: 'One number for each square',
    set: { view: 'over', at: 'mid', grid: true, from: 26 }, labels: ['Grid MORA', 'Zurich', 'Milan'],
    b: `<p>On the route chart every square of latitude and longitude has a number: big for thousands, small for hundreds. Here the squares measure 30 minutes. The model works them out from the real terrain: <b>highest point + 1,000 ft</b>, above 5,000 ft of terrain <b>+ 2,000 ft</b>, rounded up to 100 ft.</p>
<ul><li>Over you now: <b><span data-v="mora"></span></b>.</li><li>Red squares are above 14,000 ft: there the passengers need oxygen.</li><li>The numbers here are calculated for learning. <b>Not for navigation.</b></li></ul>`,
    acts: [['view:over', 'Overview'], ['view:top', 'From above'], ['view:side', 'Side'], ['view:chase', 'Behind'], ['from:26', 'Again']],
    x: 'MORA = minimum off-route altitude. It clears terrain and obstacles, but does not promise navigation or radio reception.',
    q: { q: 'Highest point in the square 9,230 ft. Grid MORA with this rule?', a: ['11,300 ft', '10,300 ft', '9,300 ft', '12,300 ft'], c: 0, why: 'Above 5,000 ft: + 2,000 = 11,230, rounded up 11,300 ft.' } },
  { t: 'Go on or turn back', s: 'The nearest low ground wins',
    set: { view: 'side', at: 'mid', lat: 'back', grid: true, from: 26 }, labels: ['A321neo', 'Below 14,000 ft', 'Oxygen used up'],
    b: `<p>The mountains end in the north and in the south. Where do you get down sooner? Time until the cabin is below 14,000 ft again:</p>
<table class="res"><tr><td>Before the Alps, turn back</td><td>${b14(NNB)}</td></tr><tr><td>Before the Alps, straight on</td><td>${b14(NNO)}</td></tr><tr><td>Over the Alps, turn back</td><td>${b14(NMB)}</td></tr><tr><td>Over the Alps, straight on</td><td>${b14(NMO)}</td></tr><tr><td>Behind the ridge, straight on</td><td>${b14(N0)}</td></tr></table>
<ul><li>The turn costs under a minute. The wrong direction costs ten.</li></ul>`,
    acts: [['lat:back', 'Turn back'], ['lat:on', 'Straight on'], ['at:north', 'Before the Alps'], ['at:mid', 'Over the Alps'], ['at:south', 'Behind the ridge'], ['view:side', 'Side'], ['view:top', 'From above']],
    x: 'On routes over high ground there is a decision point: before it you turn back, after it you go on.',
    q: { q: 'Pressure is lost shortly after the last decision point over mountains. What does the plan say?', a: ['Continue on the planned escape route', 'Always turn back', 'Descend to 10,000 ft on the spot', 'Hold and wait for ATC'], c: 0, why: 'The points are chosen so that each part of the route has its own safe way out.' } },
  { t: 'The oxygen clock', s: 'Down to 14,000 ft before it ends',
    set: { view: 'side', at: 'north', oxy: 12, grid: true, from: 26 }, labels: ['A321neo', 'Oxygen used up', 'Below 14,000 ft'],
    b: `<p>The generators run from the moment the masks are pulled. You must be at or below <b>14,000 ft</b> before they are empty. Here somebody flies straight on into the Alps with 12-minute generators: <b><span data-v="no2"></span></b> without oxygen.</p>
<ul><li>12 min at 7 NM per minute are 84 NM. The descent itself is part of them.</li><li>Oxygen left: <b><span data-v="o2"></span></b>.</li><li>After that at most 30 minutes until 10,000 ft.</li></ul>`,
    acts: [['oxy:12', '12 min'], ['oxy:15', '15 min'], ['oxy:22', '22 min'], ['lat:on', 'Straight on'], ['lat:back', 'Turn back'], ['view:side', 'Side']],
    x: 'The generators run once and cannot be switched off. The crew oxygen lasts much longer and is not the limit.',
    q: { q: 'Generators 15 min, 5 min used, groundspeed 420 kt. How far can you still fly above 14,000 ft?', a: ['70 NM', '105 NM', '35 NM', '140 NM'], c: 0, why: '10 min × 7 NM per minute = 70 NM.' } },
  { g: 'The others in the sky' },
  { t: 'Traffic below you', s: 'You pass every level without a clearance',
    set: { view: 'over', traf: true, lat: 'off', from: 26 }, labels: ['A321neo', 'FL370', 'FL350', 'FL330', 'FL310'],
    b: `<p>On an airway others fly below you, on the same line. Your descent goes through all their levels. Smallest distance at their level:</p>
<table class="res"><tr><td></td><td>straight on · turned off</td></tr>${TRAF.map((q, i) => `<tr><td>FL${q[1]}</td><td>${nm1(TON[i])} · ${nm1(TOFF[i])}</td></tr>`).join('')}</table>
<ul><li>Many operators turn off the route before or during the descent. The first level comes so soon that the turn hardly helps. Further down it makes a clear difference.</li><li>All <b>exterior lights on</b>, look out, watch TCAS.</li></ul>`,
    acts: [['lat:off', 'Turn off'], ['lat:on', 'Straight on'], ['view:over', 'Overview'], ['view:top', 'From above'], ['view:chase', 'Behind'], ['from:26', 'Again']],
    x: 'ICAO Doc 4444 says: navigate as deemed appropriate by the pilot. In some regions the rules ask for a turn off the track. A resolution advisory is still followed.',
    q: { q: 'What helps other aircraft to see you in an emergency descent?', a: ['Exterior lights on and squawk 7700', 'Lights off to save power', 'Transponder on standby', 'A change to a company frequency'], c: 0, why: 'Doc 4444, 15.1.4.2: lights on, 7700, watch for traffic visually and with ACAS.' } },
  { t: 'Tell ATC', s: 'Short, then again',
    set: { view: 'over', traf: true, lat: 'off', from: 32 }, labels: ['A321neo'],
    b: `<p>As soon as somebody has a hand free: <b>MAYDAY</b>, emergency descent, heading, altitude, and transponder <b>7700</b>. With a mask you are hard to understand, so keep it short.</p>
<ul><li>The controller expects hardly more than this in the first minutes. 7700 may also come late.</li><li>ATC moves other traffic, gives the <b>minimum altitude</b> and the <b>altimeter setting</b>, and informs the next unit.</li><li>At 10,000 ft you fly with <b>QNH</b> again: ask for it.</li><li>Level now: <b><span data-v="h"></span></b>.</li></ul>`,
    acts: [['view:over', 'Overview'], ['view:side', 'Side'], ['view:deck', 'Cockpit'], ['from:32', 'Again']],
    x: '7700 emergency, 7600 radio failure, 7500 unlawful interference.',
    q: { q: 'Which information does ATC give an aircraft in emergency descent?', a: ['Minimum flight altitude and altimeter setting', 'The operator’s fuel price', 'A new cruise level', 'The passenger list'], c: 0, why: 'Doc 4444, 15.1.4.1. It helps not to fly into terrain.' } },
  { t: 'When another one comes down', s: 'You are the traffic',
    set: { view: 'chase', traf: true, from: 32 }, labels: ['FL370', 'FL350', 'FL330', 'FL310'],
    b: `<p>Now think of the crews in the other aircraft, with the blue labels. ATC may broadcast: «Emergency descent between … all aircraft …». What do they do?</p>
<ul><li><b>Continue</b> on the current clearance, unless ATC says otherwise or there is immediate danger.</li><li>Keep a <b>listening watch</b> on the frequency.</li><li>Look out and watch ACAS.</li><li>Do not block the frequency with questions.</li></ul>`,
    acts: [['view:chase', 'Behind'], ['view:over', 'Overview'], ['view:top', 'From above'], ['view:side', 'Side'], ['from:32', 'Again']],
    x: 'If everybody turned away on their own, nobody could predict anything. So: stay on the clearance until told otherwise.',
    q: { q: 'You hear an emergency descent broadcast for your area without an instruction for you. You…', a: ['stay on your clearance and listen', 'descend with the other aircraft', 'turn 90° at once', 'climb 1,000 ft'], c: 0, why: 'Doc 4444, 15.1.4.3.' } },
  { g: 'The rules' },
  { t: 'Oxygen on board', s: 'Who needs how much',
    set: { view: 'cabin', from: 30 },
    b: `<p>For pressurised aeroplanes in commercial air transport, CAT.IDE.A.235 counts the <b>cabin altitude</b> after a failure at the worst point:</p>
<table class="res"><tr><td>Above 15,000 ft</td><td>100 % of the passengers, at least 10 min</td></tr><tr><td>14,000 to 15,000 ft</td><td>30 % of the passengers</td></tr><tr><td>10,000 to 14,000 ft</td><td>10 %, after the first 30 min</td></tr><tr><td>Flight crew</td><td>all time above 13,000 ft, and above 10,000 ft after 30 min; at least 2 h if certified above FL250</td></tr></table>
<ul><li>Masks must drop by themselves if the aircraft flies above 25,000 ft, or cannot get to 13,000 ft within 4 minutes.</li></ul>`,
    acts: [['view:cabin', 'Cabin'], ['view:deck', 'Cockpit'], ['view:side', 'Side'], ['from:14', 'Masks drop']],
    x: 'The limits 10,000, 13,000, 14,000 and 15,000 ft and the numbers 10, 30 and 100 % are asked often.',
    q: { q: 'For how many passengers is oxygen required while the cabin is between 14,000 and 15,000 ft?', a: ['30 %', '10 %', '50 %', '100 %'], c: 0, why: '100 % above 15,000 ft, 30 % between 14,000 and 15,000 ft, 10 % between 10,000 and 14,000 ft after 30 minutes.' } },
  { t: 'What the aircraft must do', s: 'Limits for the design',
    set: { view: 'side', leak: 'door', from: 11 }, labels: ['A321neo'],
    b: `<p>The certification rules also limit how high the cabin may go. Normal flight: at most <b>8,000 ft</b>. Warning at <b>10,000 ft</b>. After a failure that is not extremely improbable (US rule 14 CFR 25.841): not above <b>25,000 ft</b> for more than <b>2 minutes</b>, never above <b>40,000 ft</b>.</p>
<ul><li>This flight: <b><span data-v="a25"></span></b> above 25,000 ft.</li><li>With a mask on after 5 s and all brakes out, FL390 is close to the limit. The crew must react quickly.</li></ul>`,
    acts: [['leak:door', 'Cargo door'], ['leak:window', 'Window'], ['leak:valve', 'Valve'], ['fl:350', 'FL350'], ['fl:390', 'FL390'], ['react:15', 'Mask after 15 s'], ['react:5', 'After 5 s']],
    x: 'Pressure warning at 10,000 ft cabin altitude, passenger masks at about 14,000 ft. Do not mix the two up.',
    q: { q: 'Highest cabin altitude in normal operation for which a large aeroplane is designed?', a: ['8,000 ft', '10,000 ft', '14,000 ft', '6,000 ft'], c: 0, why: 'CS 25.841: not more than 8,000 ft at the maximum operating altitude.' } },
  { t: 'When nobody reacts', s: 'Automatic emergency descent',
    set: { view: 'side', react: 'none', auto: 1, from: 11 }, labels: ['A321neo', 'Descent starts', '10,000 ft'],
    b: `<p>Newer types such as the A350 can descend by themselves. If the cabin altitude is too high and the crew does not react, a <b>countdown of 15 s</b> runs. Then the autopilot takes the aircraft down with speedbrakes to a safe altitude.</p>
<ul><li>Here the pilots faint after ${Math.round(NAU.out - TEV)} s. ${mmss(NAU.b14 - NAU.drop)} min after the masks dropped the cabin is below 14,000 ft again, and they can wake up.</li><li>This A321neo is not assumed to have it. The scene shows the <b>principle</b>.</li></ul>`,
    acts: [['auto:1', 'Fitted'], ['auto:0', 'Not fitted'], ['view:side', 'Side'], ['view:deck', 'Cockpit'], ['from:11', 'Again']],
    x: 'The crew can stop the automatic descent at any time by switching off the autopilot.',
    q: { q: 'What is the purpose of an automatic emergency descent?', a: ['To save the aircraft if the crew is incapacitated', 'To save fuel', 'To replace the oxygen masks', 'To make the descent steeper than by hand'], c: 0, why: 'It works only when the pilots do not react to the warning.' } },
  { g: 'Afterwards' },
  { t: 'Level at 10,000 ft', s: 'And now?',
    set: { view: 'over', from: 330 }, labels: ['Milan', 'A321neo', '10,000 ft'],
    b: `<p>Masks off when the cabin is at or below 10,000 ft. Check the passengers and the damage. Then the fuel: low down one tonne gives only <b>${f10(RLO.sr)} NM</b> instead of <b>${f10(RHI.sr)} NM</b> at FL390.</p>
<ul><li>The planned destination is often out of reach. Here the flight goes to <b>Milan</b>.</li><li>Flight planning must cover this case: enough fuel for the way at 10,000 ft from the worst point.</li><li>Injured or unconscious persons: the nearest suitable aerodrome with a hospital.</li></ul>`,
    acts: [['view:over', 'Overview'], ['view:top', 'From above'], ['view:chase', 'Behind'], ['view:cabin', 'Cabin'], ['from:330', 'Again']],
    x: 'The critical point for a pressure loss with all engines running is not the same as the one for an engine failure: altitude and fuel flow differ.',
    q: { q: 'Why is a diversion usually needed after an emergency descent?', a: ['Range at 10,000 ft is much smaller', 'The engines may only run 1 hour', 'The transponder must be reset', 'The masks must be used again'], c: 0, why: 'At the same fuel you fly far fewer miles in the dense air.' } },
  { t: 'What really happened', s: 'Three flights',
    set: { view: 'side', leak: 'seal', at: 'north', react: 'none', from: 15 }, labels: ['A321neo'],
    b: `<p><b>Helios 522</b> (14.8.2005, 737-300): the pressurisation was left in manual mode. The crew took the cabin altitude warning in the climb for the take-off configuration warning, which had the same sound. The aircraft flew on at FL340 until the fuel ended. 121 people died.</p>
<p><b>Qantas 30</b> (25.7.2008, 747-400): an oxygen cylinder burst at FL290. Masks, MAYDAY, descent to 10,000 ft, landing in Manila. Nobody was hurt.</p>
<p><b>Ryanair 7312</b> (13.7.2018, 737-800): pressure loss, about 27,000 ft lost in some 7 minutes, landing in Hahn. 33 people went to hospital.</p>
<ul><li>The picture shows only the <b>principle</b> of a crew that does not react, flown with the A321neo.</li></ul>`,
    acts: [['react:none', 'Nobody reacts'], ['react:5', 'Mask at the warning'], ['view:side', 'Side'], ['view:deck', 'Cockpit']],
    x: 'After such accidents types got separate lights and messages for cabin altitude. Learn the warnings of your own type.',
    q: { q: 'What went wrong first in the cockpit of Helios 522?', a: ['The warning was mistaken for another one', 'The masks did not drop', 'The descent was too fast', 'ATC gave a wrong altitude'], c: 0, why: 'The same horn stood for two different warnings. The crew looked for a configuration fault instead of taking oxygen.' } },
];
// Endet der Absatz mit «:», gehört die Tabelle danach noch zu «Watch»: der Rahmen nimmt dort nur Listen mit
for (const l of LESSONS) if (l.b) l.b = l.b.replace(/:<\/p>\n(<table[\s\S]*?<\/table>)/, ':</p>\n<ul class="tb"><li>$1</li></ul>');
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'emergency-descent', open: setupLesson, act, isActive: lesActive, after: lesAfter }); }
const PHN = { crz: 'cruise', desc: 'descent', lvl: 'level' };
function lesVal(k) {
  const a = S.ac, r = FL.r || {}; switch (k) {
    case 'ca': return f100(a.ca) + ' ft'; case 'max': return f100(r.max) + ' ft'; case 'crew': return crewTxt(a); case 'ph': return a.ph === 'crz' ? a.mask ? 'masks on, preparing the descent' : S.t < TEV ? 'cruise' : 'masks' : a.ph === 'desc' ? S.t < (FL.ev.call || 1e9) ? 'idle, speedbrakes' : 'MAYDAY, 7700, cabin' : 'level'; case 'o2': return a.drop ? mmss(a.o2) + ' min' : 'not started';
    case 'vs': return Math.abs(a.vs) < 60 ? 'level' : f100(Math.abs(a.vs)) + ' ft/min'; case 'cas': return Math.round(a.cas) + ' kt'; case 'spd': return 'M .' + String(Math.round(a.mach * 100)).padStart(2, '0') + ', ' + Math.round(a.cas) + ' kt'; case 'fl': return 'FL' + S.fl; case 'h': return altS(a.h);
    case 'sum': { const m = (S.fl * 100 - 10000) / 6000; return m.toFixed(1) + ' min × 7.5 = ' + Math.round(m * 7.5) + ' NM'; } case 'real': return tM(r) + ', ' + nM(r); case 'floor': return f100(a.floor) + ' ft'; case 'mora': return f100(a.mora) + ' ft'; case 'no2': return r.noO2 ? mmss(r.noO2) + ' min' : 'no time'; case 'a25': return mmss(r.a25) + ' min';
  }
  return '';
}
function lesAfter() { $$('#lessons [data-v]').forEach(e => { const v = String(lesVal(e.dataset.v)); if (e.textContent !== v) e.textContent = v; }); }
function setupLesson(k) {
  if (k < 0) return; const s = lessonItems[k].set || {}; quizOff(); Object.assign(S, DEF); for (const n of Object.keys(DEF)) if (s[n] !== undefined) S[n] = s[n];
  startAt(s.from === undefined ? 9 : s.from); go(s.view || 'side'); syncUi();
}
// Knöpfe: «view:…», «from:s», sonst «Eigenschaft:Wert» aus DEFO. Ein geänderter Wert rechnet den Flug neu und beginnt vorn.
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'view') { go(v); syncUi(); return; }
  if (k === 'from') startAt(+v); else { S[k] = val(v); startAt(k === 'leak' || k === 'react' || k === 'auto' ? TEV - 5 : S.from === undefined || S.from > 40 ? TEV + 10 : S.from); }
  S.play = true; if (inCab(S.view)) { scrT = -1e9; syncUi(); } else go(S.view); syncUi();
}
function lesActive(c) { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); return k === 'from' ? false : k === 'view' ? S.view === v : S[k] === val(v); }
