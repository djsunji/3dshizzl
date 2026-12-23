// Lektionen: jede stellt Gerät oder Szene, Zeit und Kamera ein. Schritte macht der gemeinsame Rahmen (gemeinsam/rahmen.js).
const LESSONS = [
  { g: 'The battery' },
  { t: 'Inside a cell', s: 'Layers thinner than paper', labels: ['Copper', 'Graphite', 'Separator', 'Metal oxide', 'Aluminium'],
    set: { mode: 'bat', dev: 'bank', soc: 100, trig: 'short', does: [], view: 'in', t: 0, play: false },
    b: `<p>A lithium-ion cell is a stack of thin layers. Between graphite and metal oxide lies the <b>separator</b>, a plastic film about as thick as a hair is wide, often much thinner. The green lithium ions pass through its pores, the electrons take the wire.</p>
<p>All of it is soaked in a liquid that <b>burns</b>. Energy and fuel sit in the same small case.</p>`,
    acts: [['view:in', 'Inside the cell'], ['view:dev', 'The power bank'], ['dev:phone', 'Phone, 1 cell'], ['dev:laptop', 'Laptop, 6 cells']],
    x: 'A <b>lithium-ion</b> battery can be recharged. A <b>lithium metal</b> battery cannot, and its burning metal reacts with water. In phones, laptops and power banks it is lithium-ion.',
    q: { q: 'What keeps the two electrodes of a lithium-ion cell apart?', a: ['The separator', 'The copper foil', 'The case', 'The charger'], c: 0, why: 'If this thin film fails, the electrodes touch and the cell is short-circuited inside.' } },
  { t: 'Three ways to a short circuit', s: 'Defect, crush, overcharge', labels: ['Separator', 'Short circuit'],
    set: { mode: 'bat', dev: 'bank', soc: 100, trig: 'crush', does: [], view: 'in', t: 0, play: true },
    b: `<p>The separator can be damaged in three ways: from inside by a <b>defect</b>, from outside by a <b>crush</b>, or by <b>overcharging</b>. The result is always the same. Current flows directly through the damaged spot and heats it.</p>`,
    acts: [['trig:short', 'Metal needle, defect'], ['trig:crush', 'Crushed from outside'], ['trig:over', 'Overcharged']],
    x: 'Typical causes: <b>manufacturing defect, mechanical damage, overcharging, external heat, external short circuit</b> at the terminals.',
    q: { q: 'Which of these does NOT start a thermal runaway?', a: ['Storing the device switched off at 30 % charge', 'Crushing it in a seat mechanism', 'Overcharging it', 'Heating it from outside'], c: 0, why: 'A lower charge and no load are the safest state for a battery.' } },
  { t: 'Thermal runaway', s: 'Heat that makes more heat', labels: ['Cell 1', 'Hottest'],
    set: { mode: 'bat', dev: 'bank', soc: 100, trig: 'over', does: [], view: 'in', t: 25, play: true },
    b: `<p>From about <b>${LB.T_SELF} °C</b> the cell starts to heat itself. At about <b>${LB.T_SEP} °C</b> the separator melts. At about <b>${LB.T_RUN} °C</b> nothing can stop it: the temperature jumps to several hundred degrees within seconds.</p>
<p>This is <b>thermal runaway</b>. The cell makes heat faster than it can lose it.</p>`,
    acts: [['t:20', 'Getting warm'], ['t:62', 'Self-heating'], ['t:150', 'Runaway'], ['view:in', 'Inside'], ['view:dev', 'From outside'], ['tab:bat', 'Temperature chart']],
    x: 'Thermal runaway is a <b>chain reaction</b>: an uncontrolled rise of temperature and pressure that feeds itself. It can reach about <b>600 °C</b> and more.',
    q: { q: 'What defines a thermal runaway?', a: ['The cell produces heat faster than it can lose it', 'The cell discharges too slowly', 'The charger gets too hot', 'The battery cools below its limit'], c: 0, why: 'More heat speeds up the reactions, and faster reactions give more heat.' } },
  { t: 'Signs before the fire', s: 'Swelling, heat, hissing, smell', labels: ['Cell 1', 'Swollen'],
    set: { mode: 'bat', dev: 'phone', soc: 100, trig: 'over', does: [], view: 'dev', t: 60, play: true },
    b: `<p>Gas forms before the flames. It <b>swells</b> the cell and presses the screen out of its frame. The phone becomes hot, it may <b>hiss</b>, and a sweet smell of solvent comes out.</p>
<p>This is the best moment to act. Passengers should report it to the crew at once:</p>
<ul><li>Unplug the device and switch it off.</li><li>Do not charge it, do not cover it.</li><li>Put it where it can be watched.</li></ul>`,
    acts: [['t:40', 'Warm'], ['t:80', 'Swollen'], ['trig:over', 'Slow: overcharged'], ['trig:crush', 'Fast: crushed'], ['view:side', 'From the side']],
    x: 'Warning signs: <b>swelling, excessive heat, hissing, odour, smoke</b>. A device that is hot or damaged is reported to the cabin crew at once.',
    q: { q: 'A passenger shows you a phone with a bulging back. What does this mean?', a: ['Gas has formed in the cell, it may ignite', 'The phone is only too cold', 'The case is a bad fit', 'The battery is fully charged and safe'], c: 0, why: 'Swelling comes from gas inside the cell. Switch it off, unplug it and watch it.' } },
  { t: 'One cell lights the next', s: 'Why it burns again and again', labels: ['Cell 1', 'Cell 2', 'Cell 3', 'Cell 4'],
    set: { mode: 'bat', dev: 'bank', soc: 100, trig: 'crush', does: [], view: 'dev', t: 0, play: true },
    b: `<p>A power bank has several cells side by side. The first one burns for seconds, but its heat moves on. <b>One cell after the other</b> goes into runaway, sometimes minutes apart.</p>
<p>That is why a fire that looks finished can start again.</p>`,
    acts: [['t:4', 'First cell'], ['t:48', 'Second cell'], ['t:120', 'Last cell'], ['dev:laptop', 'Laptop, 6 cells'], ['dev:phone', 'Phone, 1 cell']],
    x: 'Heat passing from cell to cell is called <b>propagation</b>. The danger is over only when <b>all</b> cells are cold.',
    q: { q: 'The flames of a burning laptop are out. Why must the crew keep watching it?', a: ['The heat can start the next cell', 'The screen may break', 'Halon attracts moisture', 'The keyboard keeps the charge'], c: 0, why: 'Each cell can go into runaway minutes after the last one.' } },
  { t: 'Charge is fuel', s: 'Full batteries burn harder', labels: ['Cell 1', 'Hottest'],
    set: { mode: 'bat', dev: 'bank', soc: 30, trig: 'crush', does: [], view: 'dev', t: 0, play: true },
    b: `<p>The same power bank, but only <b>30 % charged</b>. The crushed cell gets hot and smokes. The heat is not enough for its neighbours.</p>
<p>At 100 % all four cells go. The charge decides how much energy is released.</p>`,
    acts: [['soc:30', '30 %'], ['soc:60', '60 %'], ['soc:100', '100 %'], ['tab:bat', 'Compare in the chart']],
    x: 'Lithium-ion batteries shipped by themselves as air cargo are limited to <b>30 % state of charge</b>.',
    q: { q: 'Why is the state of charge of lithium-ion batteries limited to 30 % for air cargo?', a: ['Less stored energy means a weaker runaway', 'They weigh less', 'They do not need a label', 'They cannot freeze'], c: 0, why: 'The heat released and the risk of spreading rise with the charge.' } },
  { g: 'Fighting the fire' },
  { t: 'Flames out is not enough', s: 'What the extinguisher can do', labels: ['Extinguisher', 'Hottest', 'Cell 4'],
    set: { mode: 'bat', dev: 'bank', soc: 100, trig: 'crush', does: [[10, 'halon']], view: 'dev', t: 7, play: true },
    b: `<p>The hand fire extinguisher (<b>Halon</b> or its replacement) knocks the flames down in seconds. This is the right first step, because the flames would light the seat and the bags.</p>
<p>But it does <b>not cool</b>. The cells stay hot, and the next one goes.</p>`,
    acts: [['t:9', 'Discharge'], ['t:48', 'It starts again'], ['mix:halon', 'Halon only'], ['mix:both', 'Halon, then water']],
    x: 'Halon <b>stops the flames, not the thermal runaway</b>. Always go on with cooling.',
    q: { q: 'What does a Halon extinguisher do to a burning lithium battery?', a: ['It puts out the flames but does not stop the runaway', 'It cools the cells below 50 °C', 'It neutralises the electrolyte', 'It does nothing at all'], c: 0, why: 'The surroundings are saved. The cells must then be cooled with liquid.' } },
  { t: 'Cool it with liquid', s: 'Water, juice, anything without alcohol', labels: ['Water', 'Hottest'],
    set: { mode: 'bat', dev: 'bank', soc: 100, trig: 'crush', does: [[10, 'halon'], [18, 'water']], view: 'dev', t: 9, play: true },
    b: `<p>Water carries the heat away. The first cell is lost, but the other three stay below their limit. Pour <b>slowly and a lot</b>: water, tea, juice or soft drinks, but <b>nothing with alcohol</b>.</p>
<ul><li>Hot steam rises. Keep your hands and face away.</li><li>One glass is often too little.</li><li>If no water is near, take what is on the trolley.</li></ul>`,
    acts: [['mix:both', 'Halon, then water'], ['mix:glass', 'Only one glass'], ['mix:halon', 'Halon only'], ['mix:none', 'Do nothing']],
    x: 'After the flames: <b>water or another non-alcoholic liquid</b>. It cools the cells and stops the spread. For lithium-ion devices water is right.',
    q: { q: 'Which liquid must NOT be used for cooling?', a: ['Whisky', 'Orange juice', 'Cold tea', 'Mineral water'], c: 0, why: 'Alcohol burns. All other drinks from the galley may be used.' } },
  { t: 'No ice, no blanket', s: 'They keep the heat in', labels: ['Ice', 'Hottest'],
    set: { mode: 'bat', dev: 'bank', soc: 100, trig: 'crush', does: [[10, 'ice']], view: 'dev', t: 8, play: true },
    b: `<p>Ice cubes look like a good idea. But they touch the battery only at a few points, and the air between them <b>insulates</b>. The heat stays in the case, and the next cells go even faster.</p>
<p>A blanket, a bag or a cushion does the same.</p>`,
    acts: [['mix:ice', 'Ice'], ['mix:cover', 'Cover it'], ['mix:both', 'Halon, then water'], ['tab:bat', 'Compare']],
    x: '<b>Never cover</b> a hot lithium battery and never pack it in <b>ice</b>. Both insulate it.',
    q: { q: 'Why is a pack of ice a bad choice for a hot power bank?', a: ['It insulates, and the heat stays inside', 'It cools too fast and the case breaks', 'It makes the battery charge itself', 'It reacts with Halon'], c: 0, why: 'Liquid flows into every gap and takes the heat with it. Ice cubes do not.' } },
  { g: 'In the cabin' },
  { t: 'Three people, three jobs', s: 'Fight, inform, support', labels: ['Firefighter', 'Second', 'Third', 'Burning'],
    set: { mode: 'cab', place: 'seat', view: 'all', t: 20, play: true },
    b: `<p>Nobody fights a fire alone. The crew splits up at once.</p>
<table class="res"><tr><td>Firefighter</td><td>finds it, fights it</td></tr><tr><td>Communicator</td><td>tells the pilots</td></tr><tr><td>Assistant</td><td>equipment, water, passengers</td></tr></table>`,
    acts: [['at:call', 'Call for help'], ['at:com', 'Tell the pilots'], ['at:halon', 'Discharge'], ['at:water', 'Water'], ['view:front', 'Interphone'], ['view:fire', 'At the fire']],
    x: 'The <b>first</b> crew member at the fire is the firefighter. The second informs the flight crew: <b>location, source, severity, smoke, actions</b>.',
    q: { q: 'A cabin crew member discovers a burning phone. What is their role?', a: ['Firefighter: they start to fight it at once', 'Communicator: they go to the cockpit first', 'Observer until the purser arrives', 'They look for a doctor'], c: 0, why: 'Time counts. Others bring equipment and inform the pilots.' } },
  { t: 'First minute at the seat', s: 'Unplug, extinguish, cool', labels: ['Burning', 'Firefighter', 'Second'],
    set: { mode: 'cab', place: 'seat', view: 'fire', t: 32, play: true },
    b: `<p>A phone burns on a seat. The passengers go first, then the cable comes out. The firefighter wears a <b>smoke hood</b> and aims at the <b>base of the flames</b>. Then the second crew member pours water.</p>
<ul><li>Switch off the power of the seat row.</li><li>Move passengers several rows away. Smoke is toxic.</li><li>Never pick up the phone while it smokes.</li></ul>`,
    acts: [['at:pax', 'Passengers away'], ['at:src', 'Unplug'], ['at:halon', 'Discharge'], ['at:water', 'Water'], ['view:aisle', 'In the aisle']],
    x: 'Order at the seat: <b>unplug if possible, extinguisher, liquid</b>. <b>Never move</b> a device that burns or smokes.',
    q: { q: 'A phone in a seat burns while it is charging. What comes right before the extinguisher, if it can be done safely?', a: ['Take away the external power', 'Remove the battery by hand', 'Open the overhead bins', 'Fetch the owner’s receipt'], c: 0, why: 'Without power the charger can no longer feed the fault.' } },
  { t: 'Smoke from an overhead bin', s: 'A small gap, not a wide open door', labels: ['Smoke from the bin', 'Firefighter'],
    set: { mode: 'cab', place: 'bin', view: 'fire', t: 33, play: true },
    b: `<p>Smoke comes out of a closed bin. The firefighter feels the door with the <b>back of the hand</b>, opens it only <b>a few centimetres</b>, puts the nozzle in, discharges and <b>closes it again</b>.</p>
<p>A bin thrown wide open gives the fire fresh air, and the flames come into your face. When the flames are gone, open it and pour water on the bag.</p>`,
    acts: [['at:src', 'Feel and open a gap'], ['at:halon', 'Discharge, close'], ['at:water', 'Open, pour water'], ['view:all', 'The whole cabin']],
    x: 'Overhead bin: <b>check for heat, open slightly, discharge, close, wait</b>, then find the source and cool it.',
    q: { q: 'How do you attack a fire in a closed overhead bin?', a: ['Open a small gap, discharge inside and close it', 'Open it fully and take the bags out', 'Pour water over the closed door', 'Leave it closed until landing'], c: 0, why: 'The agent works best in the closed bin, and little fresh air gets in.' } },
  { t: 'Phone lost in the seat', s: 'Nobody touches the switch', labels: ['Phone', 'Second'],
    set: { mode: 'cab', place: 'mech', view: 'mech', t: 0, play: true },
    b: `<p>A phone slips between the cushions. The passenger moves the seat to find it, and the <b>mechanism crushes the battery</b>. Seconds later it burns under the seat.</p>
<p>So the rule for passengers is:</p>
<ul><li>Do not move the seat. Call the crew.</li><li>The crew asks the passenger to stand up and switches the seat power off.</li><li>Then it searches by hand, without moving the seat.</li></ul>`,
    acts: [['t:0', 'Phone in the gap'], ['t:20', 'Crushed'], ['at:halon', 'Discharge'], ['at:water', 'Water'], ['view:all', 'The whole cabin']],
    x: 'Lost device in a seat: <b>do not move the seat</b> electrically or by hand until the device is found.',
    q: { q: 'A passenger has lost a phone inside a seat. What is the first instruction?', a: ['Do not move the seat', 'Recline the seat slowly', 'Call the phone until it rings', 'Pull out the cushion yourself'], c: 0, why: 'The seat mechanism can crush the phone and start a fire.' } },
  { t: 'Now wait', s: '10 to 15 minutes without touching', labels: ['Hottest', 'Firefighter', 'Phone'],
    set: { mode: 'cab', place: 'bin', view: 'fire', at: 'wait', play: true },
    b: `<p>The battery lies in water and steams. Now comes the hard part: <b>do nothing</b>. The crew watches it for <b>10 to 15 minutes</b>, with the extinguisher and more water ready.</p>
<p>In the picture the clock runs fast here.</p>`,
    acts: [['at:wait', 'Wait starts'], ['no:', 'With water'], ['no:water', 'Without water'], ['view:fire', 'At the fire'], ['tab:cab', 'Your turn']],
    x: 'Leave the device <b>10–15 minutes</b> after cooling before you move it. If it smokes again: extinguisher and water again.',
    q: { q: 'The power bank has been cooled and no longer smokes. When may it be moved?', a: ['After 10 to 15 minutes', 'At once', 'After one minute', 'As soon as the pilots ask'], c: 0, why: 'A cell that is still hot inside could go while somebody carries it.' } },
  { t: 'Into the water', s: 'Gloves, container, lavatory', labels: ['Container', 'Firefighter', 'Lavatory', 'Guard'],
    set: { mode: 'cab', place: 'seat', view: 'fire', at: 'store', play: true },
    b: `<p>With <b>gloves</b> on, the crew puts the device into a container full of water, for example a waste drawer or an ice bucket. It must be <b>completely under water</b>. The container goes into the nearest lavatory, which is then closed for passengers.</p>
<p>One crew member checks it until landing.</p>`,
    acts: [['at:store', 'Into the container'], ['at:watch', 'Guard it'], ['view:all', 'The whole cabin']],
    x: 'Storage: <b>gloves, container, immersed in liquid, nearest lavatory, monitored</b>. Special containment bags exist, but the FAA has no test standard for them.',
    q: { q: 'How is a cooled device stored for the rest of the flight?', a: ['Under water in a container, for example in a lavatory', 'Dry in a cockpit locker', 'In a waste bin', 'In the pocket of its owner'], c: 0, why: 'Water keeps the cells cold. A lavatory has a smoke detector and can be locked.' } },
  { t: 'Sydney to Hobart, 2025', s: 'A real fire in a bin', labels: ['Smoke from the bin', 'Firefighter', 'Third'],
    set: { mode: 'cab', place: 'bin', view: 'all', t: 26, play: true },
    b: `<p>21 July 2025, a Boeing 737-800 of Virgin Australia is descending to Hobart. At about <b>09:01</b> smoke and flames come out of a bin above row 7. A <b>37 Wh power bank</b> burns in a backpack.</p>
<table class="res"><tr><td>09:01</td><td>fire found</td></tr><tr><td>09:05</td><td>PAN PAN</td></tr><tr><td>09:09</td><td>fire out</td></tr><tr><td>09:10</td><td>touchdown</td></tr></table>
<p>The crew used <b>two extinguishers and water</b>. The backpack stayed in the bin and was kept soaking wet. No passenger was injured. The scene here shows our A321neo, not that aircraft.</p>`,
    acts: [['at:src', 'Open a gap'], ['at:halon', 'Discharge'], ['at:water', 'Water'], ['no:water', 'If there were no water'], ['view:fire', 'At the fire']],
    x: 'The investigators (ATSB) pointed out: power banks should be <b>within sight and reach</b>, not in the overhead bin.',
    q: { q: 'What helped in the fire of July 2025 near Hobart?', a: ['Two extinguishers and then a lot of water on the bag', 'Carrying the bag to the cockpit', 'Ice from the galley', 'Opening all bins'], c: 0, why: 'The water kept the bag and the cells cold until landing.' } },
  { t: 'Air Busan 391, 2025', s: 'When nobody can stop it', labels: ['Smoke from the bin'],
    set: { mode: 'cab', place: 'bin', plan: 'none', view: 'all', t: 14, play: true },
    b: `<p>28 January 2025, Busan. An Airbus A321 is about to leave the gate when a fire starts in a bin at the rear left. All <b>176 people</b> escape on the slides. The aircraft <b>burns out</b>.</p>
<p>The likely cause is a failed insulation inside a power bank. The aircraft was on the ground. In cruise a landing takes 15 minutes or more. The scene here shows such a fire in flight.</p>`,
    acts: [['t:20', 'It starts'], ['t:60', '40 seconds later'], ['t:140', 'Two minutes later'], ['plan:crew', 'With a crew in action'], ['plan:none', 'Nobody acts']],
    x: 'A hidden fire can be out of control after about <b>8 to 10 minutes</b>. Crews may have as little as <b>15 to 20 minutes</b> to land.',
    q: { q: 'How long may it take until a hidden fire in flight cannot be controlled any more?', a: ['About 8 to 10 minutes', 'About 1 hour', 'About 45 minutes', 'It never gets out of control'], c: 0, why: 'FAA figures. That is why the diversion starts together with the fire fighting.' } },
  { g: 'In the cockpit' },
  { t: 'Oxygen first', s: 'Look into the lungs', labels: ['Smoke in the lungs', 'Oxygen', 'Tablet'],
    set: { mode: 'deck', view: 'crew', t: 14, play: true },
    b: `<p>A tablet on its mount beside the captain starts to smoke. The cockpit is small and fills within a minute. The first action is always the same: <b>masks on, 100 %, goggles on</b>.</p>
<p>Look at the lungs of the glass figures. Without a mask the dark smoke goes in.</p>`,
    acts: [['late:0', 'Mask at once'], ['late:60', 'Mask one minute late'], ['at:mask', 'Masks on'], ['view:fire', 'At the tablet'], ['view:pilot', 'What they see']],
    x: 'Smoke on the flight deck: <b>oxygen masks on, 100 %, crew communication established</b>. Then everything else.',
    q: { q: 'What is the first action of the pilots when smoke appears in the cockpit?', a: ['Oxygen masks on, 100 %', 'Find the circuit breaker', 'Call the airline', 'Reduce the cabin temperature'], c: 0, why: 'Smoke contains carbon monoxide and acids. Pilots who breathe it soon cannot act.' } },
  { t: 'One flies, one fights', s: 'Who is nearest to the fire?', labels: ['Fights the fire', 'Flies', 'Tablet'],
    set: { mode: 'deck', view: 'crew', at: 'fly', play: true },
    b: `<p>The tablet is on the captain's side. So the <b>co-pilot takes the controls</b> and the captain fights the fire. The rule: the pilot <b>nearest to the fire</b> fights it, the other one flies.</p>
<p>The one who flies also talks to air traffic control and turns towards an airport.</p>`,
    acts: [['at:fly', 'Hand over'], ['at:power', 'Unplug'], ['at:halon', 'Discharge'], ['at:divert', 'MAYDAY'], ['view:fire', 'At the tablet']],
    x: 'Fire in the cockpit: <b>pilot flying stays on oxygen and flies</b>. The other one uses extinguisher and protective breathing equipment.',
    q: { q: 'The fire is on the side of the pilot flying. What is right?', a: ['Transfer control, then this pilot fights the fire', 'The pilot flying does both', 'The other pilot climbs across', 'Both leave the cockpit'], c: 0, why: 'Somebody always flies, and the shortest way to the fire is the best.' } },
  { t: 'Water in the cockpit', s: 'Cool it, then get it out', labels: ['Tablet', 'Water', 'Container'],
    set: { mode: 'deck', view: 'fire', at: 'halon', play: true },
    b: `<p>Halon first, then water, poured <b>slowly on the device</b> and not over the panels. When it is cool, the cabin crew brings a container with water and takes the tablet <b>out of the cockpit</b>.</p>
<p>If it cannot be removed, it is cooled where it is, again and again.</p>`,
    acts: [['at:halon', 'Discharge'], ['at:water', 'Water'], ['at:out', 'Hand it over'], ['view:crew', 'Both pilots']],
    x: 'The device leaves the flight deck <b>only after cooling</b>, in a container with liquid. Storage is the job of the cabin crew.',
    q: { q: 'A built-in tablet cannot be taken off. What does the crew do?', a: ['Cool it with liquid where it is and watch it', 'Break the mount with the crash axe', 'Put a map on it', 'Switch the display to night mode'], c: 0, why: 'Cooling matters more than the place. The fire stays under observation.' } },
  { t: 'Clear the smoke and land', s: 'The clock is running', labels: ['Flies', 'Tablet'],
    set: { mode: 'deck', view: 'pilot', at: 'halon', play: true },
    b: `<p>Four burning laptop cells are enough to hide the instruments for minutes. FAA tests in a cockpit showed this even with full ventilation.</p>
<p>The smoke removal checklist brings the view back. The <b>diversion has already begun</b>. If the smoke cannot be stopped, land at once.</p>`,
    acts: [['at:halon', 'Thick smoke'], ['at:air', 'Smoke removal'], ['late:0', 'Fast crew'], ['late:60', 'One minute late'], ['view:crew', 'Both pilots']],
    x: 'If smoke or fire becomes <b>unmanageable</b>: immediate landing. Start the diversion <b>early</b>, stop it later if the fire is surely out.',
    q: { q: 'When is the diversion started?', a: ['At once, in parallel with the fire fighting', 'When both extinguishers are empty', 'After the device is in the lavatory', 'After 30 minutes'], c: 0, why: 'You can always cancel a diversion. You cannot get lost minutes back.' } },
  { g: 'Before the flight' },
  { t: 'Watt-hours', s: 'The number that decides', labels: ['Cabin', 'Hold'],
    set: { mode: 'rule', item: 'bank', w: 74, where: 'cabin', cnt: 1, view: 'bags', play: true },
    b: `<p>The energy counts, not the size: <b>Wh = Ah × V</b>. A power bank with 20,000 mAh at 3.7 V has 20 × 3.7 = <b>74 Wh</b>.</p>
<table class="res"><tr><td>Phone</td><td>≈ 15 Wh</td></tr><tr><td>Laptop</td><td>≈ 60 Wh</td></tr><tr><td>Limit without approval</td><td>100 Wh</td></tr><tr><td>Limit with approval</td><td>160 Wh</td></tr></table>`,
    acts: [['w:37', '10,000 mAh'], ['w:74', '20,000 mAh'], ['w:111', '30,000 mAh'], ['tab:rule', 'Calculate']],
    x: '<b>Up to 100 Wh</b>: allowed. <b>100–160 Wh</b>: approval of the operator. <b>Above 160 Wh</b>: forbidden for passengers, except mobility aids under special rules.',
    q: { q: 'A battery is marked 26,800 mAh, 3.7 V. How much energy is stored?', a: ['About 99 Wh', 'About 27 Wh', 'About 268 Wh', 'About 7 Wh'], c: 0, why: '26.8 Ah × 3.7 V = 99 Wh, just below the limit of 100 Wh.' } },
  { t: 'Cabin, not hold', s: 'Where a fire can be seen', labels: ['Cabin', 'Hold'],
    set: { mode: 'rule', item: 'spare', w: 74, where: 'hold', cnt: 2, view: 'bags', play: true },
    b: `<p><b>Spare batteries and power banks never go into the hold.</b> In the cabin somebody sees the smoke and can pour water. In the hold there is only Halon, and that does not stop a runaway.</p>
<p>If a cabin bag is taken away at the gate, the batteries must come out first.</p>`,
    acts: [['where:cabin', 'Into the cabin'], ['where:hold', 'Into the hold'], ['item:spare', 'Spare battery'], ['item:ecig', 'E-cigarette'], ['item:dev', 'Laptop']],
    x: '<b>Cabin only</b>: spare batteries, power banks, e-cigarettes. Protect the <b>terminals</b> against a short circuit.',
    q: { q: 'Which item may travel in checked baggage under conditions?', a: ['A laptop, switched off and protected', 'A power bank', 'A spare camera battery', 'An e-cigarette'], c: 0, why: 'Installed batteries may go into the hold if the device is completely off. Spares may not.' } },
  { t: 'New rules for power banks', s: 'Since 27 March 2026', labels: ['Cabin', 'Hold'],
    set: { mode: 'rule', item: 'bank', w: 74, where: 'cabin', cnt: 2, view: 'bags', play: true },
    b: `<p>After the fires of 2025 the ICAO tightened the rules. Since <b>27 March 2026</b> a passenger may bring <b>two power banks</b>, each up to <b>100 Wh</b>, and may <b>not recharge them on board</b>.</p>
<p>Many airlines ask for more: keep it at the seat, not in the bin, and do not use it. EASA recommends the same.</p>`,
    acts: [['cnt:2', 'Two'], ['cnt:3', 'Three'], ['w:111', '111 Wh'], ['w:74', '74 Wh'], ['where:hold', 'Into the hold']],
    x: 'Power banks: <b>2 per passenger, ≤ 100 Wh, cabin only, no recharging on board</b>. The operator may be stricter.',
    q: { q: 'What applies to power banks of passengers since 27 March 2026?', a: ['Two at most, cabin only, not recharged on board', 'Any number, if switched off', 'One, only in the hold', 'They are forbidden'], c: 0, why: 'Addendum to the ICAO Technical Instructions.' } },
  { t: 'How often it happens', s: 'United States, 2025', labels: ['Cabin', 'Hold'],
    set: { mode: 'rule', item: 'dev', w: 15, where: 'cabin', cnt: 1, view: 'bags', play: true },
    b: `<p>The FAA counted <b>93</b> incidents with lithium batteries in air transport in 2025, about <b>one every four days</b>. Most were in passenger aircraft and ended well, because crews knew what to do.</p>
<table class="res"><tr><td>Power banks and spare batteries</td><td>31</td></tr><tr><td>E-cigarettes</td><td>22</td></tr><tr><td>Phones</td><td>21</td></tr><tr><td>Laptops</td><td>8</td></tr><tr><td>Others</td><td>11</td></tr></table>`,
    acts: [['item:bank', 'Power bank'], ['item:ecig', 'E-cigarette'], ['item:dev', 'Phone'], ['tab:cab', 'Fight a cabin fire'], ['tab:deck', 'Fight a cockpit fire']],
    x: 'The largest group are <b>battery packs and power banks</b>, followed by e-cigarettes and phones.',
    q: { q: 'Which group caused the most reported incidents in the US in 2025?', a: ['Battery packs and power banks', 'Laptops', 'Cameras', 'Hearing aids'], c: 0, why: '31 of 93 incidents.' } },
];
const lessonItems = LESSONS.filter(l => l.t); let LES = null, curLes = -1;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'lithium-battery', open: setupLesson, act, isActive }); }
function setupLesson(k) {
  curLes = k; if (k < 0) return; quizOff(); trainOff(); const s = lessonItems[k].set; Object.assign(S, DEF, { does: [], st: {}, rate: s.mode === 'bat' ? 3 : 1 });
  for (const n of ['dev', 'soc', 'trig', 'place', 'no', 'late', 'item', 'where', 'cnt']) if (s[n] !== undefined) S[n] = s[n];
  if (s.does) S.does = s.does.map(a => a.slice()); if (s.w) setW(s.w); if (s.plan === 'none') { S.auto = false; S.st = {}; }
  let t = s.t || 0; if (s.at) t = LB.plan(s.mode, S.late)[s.at]; setMode(s.mode, t, s.view, !!s.play);
}
const MIX = { none: [], halon: [[10, 'halon']], both: [[10, 'halon'], [18, 'water']], glass: [[10, 'glass']], water: [[10, 'water']], ice: [[10, 'ice']], cover: [[10, 'cover']] };
const isMix = v => JSON.stringify(MIX[v]) === JSON.stringify(S.does);
function isActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), str = x => String(x) === v;
  return k === 'view' ? S.view === v : k === 'dev' ? S.dev === v : k === 'soc' ? str(S.soc) : k === 'trig' ? S.trig === v : k === 'mix' ? isMix(v) : k === 'no' ? S.auto && S.no === v : k === 'late' ? str(S.late) : k === 'plan' ? S.auto === (v === 'crew')
    : k === 'item' ? S.item === v : k === 'w' ? str(Math.round(S.w)) : k === 'where' ? S.where === v : k === 'cnt' ? str(S.cnt) : k === 'place' ? S.place === v : false;
}
// Knöpfe in den Lektionen und im Menü
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); return; }
  if (k === 't') { seek(+v, true); return; }
  if (k === 'at') { S.auto = true; recompute(); if (v === 'watch' && S.view === 'fire') go('lav'); else if (S.view === 'lav' && v !== 'watch') go('fire'); seek(S.st[v] + (v === 'watch' ? 0.2 : 0), true); return; }
  if (k === 'mix') { S.does = MIX[v].map(a => a.slice()); restart(v === 'none' ? 4 : 9.3); return; }
  if (k === 'do') { S.does = S.does.filter(a => a[0] < S.t); S.does.push([Math.round(S.t * 10) / 10 + 0.3, v]); S.play = true; restart(null); return; }
  if (k === 'dev') { S.dev = v; restart(S.view === 'in' ? null : 0); return; }
  if (k === 'soc') { S.soc = +v; restart(0); return; }
  if (k === 'trig') { S.trig = v; restart(v === 'over' && S.view !== 'in' ? 30 : 0); return; }
  if (k === 'place') { S.place = v; S.auto = true; S.no = ''; restart(16); return; }
  if (k === 'no') { const w = S.st.wait; S.no = v; S.auto = true; restart(S.mode === 'deck' ? S.st.water : S.view === 'all' ? S.st.water : w); return; }
  if (k === 'late') { S.late = +v; S.auto = true; restart(S.view === 'pilot' ? 21 : 18); return; }
  if (k === 'plan') { S.auto = v === 'crew'; S.st = {}; restart(20); return; }
  if (k === 'item') { S.item = v; if (v === 'dev' && S.w > 100) setW(60); restart(null); return; }
  if (k === 'w') { setW(+v); restart(null); return; }
  if (k === 'where') { S.where = v; restart(null); return; }
  if (k === 'cnt') { S.cnt = +v; restart(null); }
}
