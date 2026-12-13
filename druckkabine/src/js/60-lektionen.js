// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Teil, Fall, Zeit und Ansicht ein.
// Inhalt nach den EASA-Lernzielen 021 (Druckkabine, Sauerstoff), 040 (Hypoxie, Druckänderungen) und 070 (Notabstieg),
// Regeln aus CS 25.841, CS 25.1447 und Verordnung (EU) 965/2012 (CAT.IDE.A.230/235, CAT.OP.MPA.285).
const LESSONS = [
  { g: 'Pressurisation' },
  { t: 'Why the cabin is pressurised', s: 'Cabin altitude instead of flight altitude',
    set: { mode: 'press', press: 'normal', t: 1500, view: 'all' },
    b: `<p>At FL370 the outside pressure is only about <b>217 hPa</b>, a fifth of the sea-level value. Nobody could stay conscious there for more than a minute or so.</p>
<ul><li>The aircraft keeps the cabin at a pressure that matches a much lower altitude: the <b>cabin altitude</b>. Here: about 7,900 ft at FL370.</li><li>CS 25.841: at the maximum operating altitude the cabin altitude must not be higher than <b>8,000 ft</b> in normal operation.</li><li>The fuselage is a pressure vessel between the <b>forward and the aft pressure bulkhead</b>. Radome, tail cone and wheel wells are not pressurised.</li></ul>`,
    acts: [['view:all', 'Whole aircraft'], ['view:cabin', 'Inside the cabin'], ['tab:press', 'Watch a whole flight']],
    x: 'Cabin altitude = the pressure altitude that the cabin pressure corresponds to. Normal maximum 8,000 ft (CS 25.841). A warning is required when it exceeds 10,000 ft.',
    q: { q: 'What is the highest cabin altitude allowed in normal operation at the maximum operating altitude (CS 25.841)?', a: ['8,000 ft', '10,000 ft', '14,000 ft', '5,000 ft'], c: 0, why: 'CS 25.841(a): not more than 8,000 ft at the maximum operating altitude under normal conditions. 10,000 ft is the warning.' } },
  { t: 'Where the air comes from', s: 'Bleed air, packs, mixing, ducts',
    set: { mode: 'press', press: 'normal', t: 1500, view: 'packs' },
    b: `<p>The cabin is not pumped up with a separate compressor: the air comes from the engines.</p>
<ul><li><b>Bleed air</b> (red pipes) is taken from the compressor of each engine, cooled in the precooler and led to the fuselage.</li><li>Two <b>packs</b> (air cycle machines) in the belly cool it further and take out the water. Out comes cold, dry air.</li><li>A <b>mixing unit</b> adds filtered cabin air (recirculation). <b>Risers</b> carry the air up the side walls to the <b>distribution ducts</b> above the ceiling and out over the seats.</li><li>The packs deliver an almost <b>constant mass flow</b>. They set how much air comes in, not the cabin pressure.</li></ul>`,
    acts: [['view:packs', 'Packs and risers'], ['view:cabin', 'Air over the seats'], ['flow:1', 'Show the air']],
    x: 'Pressurisation air on most airliners is engine bleed air, conditioned by the packs. The packs supply a roughly constant mass flow; the cabin pressure is controlled by the outflow valve.',
    q: { q: 'In a typical jet airliner, which part controls the cabin pressure?', a: ['The outflow valve', 'The packs', 'The bleed air valves', 'The safety valves'], c: 0, why: 'The packs deliver a roughly constant flow of air. The outflow valve opens more or less to let air out and so sets the pressure.' } },
  { t: 'The outflow valve sets the pressure', s: 'Less open = higher cabin pressure',
    set: { mode: 'press', press: 'normal', t: 400, view: 'ofv' },
    b: `<p>Air flows in all the time. The cabin pressure stays constant when the same amount flows out again.</p>
<ul><li><b>Valve closes a little</b>: less air out than in, the cabin pressure rises, the cabin altitude <b>descends</b>.</li><li><b>Valve opens a little</b>: more air out, the cabin pressure falls, the cabin altitude <b>climbs</b>.</li><li>The cabin pressure controller moves the valve by an electric motor, all the time and in small steps. In cruise this valve is only a few per cent open.</li><li>On the ground the valve is <b>fully open</b>, so that the cabin cannot keep any pressure.</li></ul>`,
    acts: [['view:ofv', 'Outflow valve'], ['t:200', 'Climb: nearly closed'], ['t:3250', 'On the ground: fully open']],
    x: 'Closing the outflow valve increases the cabin pressure and decreases the cabin altitude. Opening it does the opposite.',
    q: { q: 'In cruise the outflow valve moves towards closed. What happens to the cabin altitude?', a: ['It decreases', 'It increases', 'It stays the same', 'It follows the aircraft altitude'], c: 0, why: 'Less air leaves the cabin, the pressure rises, which corresponds to a lower cabin altitude.' } },
  { t: 'Differential pressure', s: 'The load on the fuselage',
    set: { mode: 'press', press: 'normal', t: 1000, view: 'all' },
    b: `<p>The <b>differential pressure</b> (ΔP) is cabin pressure minus outside pressure. It pushes the fuselage outwards on every flight.</p>
<ul><li>The structure allows only a <b>maximum ΔP</b> (in this model 7.8 psi up to FL370 and 8.4 psi above).</li><li>This sets the cabin altitude: the higher the aircraft flies, the higher the cabin must climb so that ΔP stays below the limit.</li><li>The controller follows a <b>schedule</b>: here the cabin rises to about a fifth of the aircraft altitude. At FL370: aircraft 37,000 ft, cabin 7,900 ft, ΔP 7.8 psi.</li><li>Every flight is one <b>pressure cycle</b> for the fuselage: fatigue sets its life.</li></ul>`,
    acts: [['tab:press', 'See the chart'], ['t:1500', 'Cruise'], ['t:2900', 'Descent']],
    x: 'ΔP = cabin pressure − outside pressure. Maximum ΔP is a structural limit. With the cabin at its maximum altitude, ΔP is highest at the maximum flight level.',
    q: { q: 'What limits how low the cabin altitude can be kept at high flight levels?', a: ['The maximum differential pressure of the fuselage', 'The capacity of the outflow valve', 'The rate of climb of the cabin', 'The number of packs'], c: 0, why: 'A lower cabin altitude means a higher cabin pressure and so a higher ΔP. The structure limits ΔP.' } },
  { t: 'Safety valves', s: 'Too much pressure: they open',
    set: { mode: 'press', press: 'closed', t: 10, view: 'aft' },
    b: `<p>What if the outflow valve sticks closed? The packs go on pushing air in, the cabin pressure rises and ΔP climbs towards the limit of the structure.</p>
<ul><li>Two <b>positive pressure relief valves</b> (safety valves) open by spring force and cabin pressure when ΔP exceeds their setting (here 8.8 psi) and let the surplus out.</li><li>They work without electrical power, independently of the controller.</li><li>The cabin altitude drops well below normal. The crew can reduce the flow (one pack off) and takes over the outflow valve manually if it still moves.</li></ul>`,
    acts: [['view:aft', 'Safety valves'], ['view:ofv', 'Outflow valve stuck'], ['t:40', 'Valves open']],
    x: 'The positive pressure relief (safety) valve protects the structure against too high a differential pressure, e.g. when the outflow valve fails closed.',
    q: { q: 'What is the purpose of the safety (positive pressure relief) valve?', a: ['To prevent the differential pressure exceeding its maximum', 'To keep the cabin altitude below 8,000 ft', 'To let outside air in when the outside pressure is higher', 'To dump the cabin pressure after landing'], c: 0, why: 'It opens when ΔP becomes too high, for example with a closed outflow valve.' } },
  { t: 'Negative pressure relief', s: 'When outside is higher than inside',
    set: { mode: 'press', press: 'packs', t: 360, view: 'neg' },
    b: `<p>Normally the cabin pressure is higher than outside. It can be the other way round, for example after losing both packs, during a fast descent.</p>
<ul><li>The cabin was at 20,000 ft. The aircraft descends at 4,000 ft/min and passes <b>below the cabin altitude</b>: outside pressure higher than inside, negative ΔP.</li><li>The fuselage is not built for that. A <b>negative pressure relief valve</b> (inward relief) opens at a small negative ΔP (here −0.5 psi) and lets outside air in.</li><li>The same protection works when the aircraft descends faster than the cabin, or after ditching.</li></ul>`,
    acts: [['view:neg', 'Negative relief valve'], ['t:300', 'Before it opens'], ['tab:press', 'See the chart']],
    x: 'The negative (inward) relief valve prevents the outside pressure from exceeding the cabin pressure by more than a small amount.',
    q: { q: 'When does the negative pressure relief valve open?', a: ['When the outside pressure exceeds the cabin pressure', 'When ΔP exceeds its maximum', 'When the cabin altitude exceeds 10,000 ft', 'When the outflow valve fails open'], c: 0, why: 'It protects the fuselage against a negative differential pressure by letting outside air in.' } },
  { t: 'Cabin rate and landing', s: 'Ears, and no pressure left on the ground',
    set: { mode: 'press', press: 'normal', t: 2950, view: 'cabin' },
    b: `<p>The controller changes the cabin altitude slowly, because ears and sinuses must follow the pressure change.</p>
<ul><li>Typical cabin rates: about <b>500 ft/min climb</b> and <b>300 ft/min descent</b>. The descent is the harder part for the ears.</li><li>Before take-off the cabin is pressurised slightly below the field elevation, so that the transition after lift-off is smooth.</li><li>For the descent the crew sets the <b>landing field elevation</b> (or the FMS does). The cabin arrives at the field pressure at touch-down.</li><li>After landing the outflow valve opens fully: no <b>residual pressure</b> may be left when the doors are opened. Pressure on a door can blow it open with deadly force.</li></ul>`,
    acts: [['t:2950', 'Descent'], ['t:3160', 'Touch-down'], ['view:ofv', 'Valve opens']],
    x: 'Typical maximum comfortable cabin rates: about 500 ft/min up and 300 ft/min down. Landing field elevation must be set for the controller; no residual ΔP before opening the doors.',
    q: { q: 'Why is the rate of descent of the cabin limited more than its rate of climb?', a: ['Pressure in the middle ear equalises less easily when the outside pressure rises', 'The outflow valve cannot close quickly', 'The packs cannot deliver more air in the descent', 'The structure is weaker in the descent'], c: 0, why: 'Air leaves the middle ear easily through the Eustachian tube but enters it with difficulty. A rising cabin pressure (descent) is therefore harder on the ears.' } },
  { g: 'Decompression' },
  { t: 'Slow decompression', s: 'The dangerous one goes unnoticed',
    set: { mode: 'deco', deco: 'slow', t: 0, view: 'all' },
    b: `<p>A door seal leaks. The air flowing out through the gap is more than the outflow valve can make up for, even fully closed.</p>
<ul><li>The cabin climbs a few thousand feet per minute. There is <b>no bang and no fog</b>: nobody notices.</li><li>At a cabin altitude of <b>10,000 ft</b> the <b>CABIN ALTITUDE</b> warning sounds. That is the moment to act: masks on first, then descend.</li><li>The danger is hypoxia that creeps up unnoticed. Several accidents began with a pressurisation problem that the crew did not recognise.</li></ul>`,
    acts: [['t:0', 'From the start'], ['view:cabin', 'Inside the cabin'], ['tab:deco', 'Cabin altitude chart']],
    x: 'Slow decompression is often not felt. The cabin altitude warning at 10,000 ft must be trusted: oxygen masks on immediately, then descend.',
    q: { q: 'At which cabin altitude must the crew be warned (CS 25.841)?', a: ['Above 10,000 ft', 'Above 8,000 ft', 'Above 14,000 ft', 'Above 15,000 ft'], c: 0, why: 'CS 25.841(b)(6) requires a warning when the cabin pressure altitude exceeds 10,000 ft.' } },
  { t: 'Rapid and explosive decompression', s: 'Seconds or less than a second',
    set: { mode: 'deco', deco: 'explosive', t: 4, view: 'cabin' },
    b: `<p>A large hole: the cabin air rushes out and the cabin reaches the outside pressure almost at once.</p>
<ul><li><b>Explosive</b>: faster than the lungs can empty, under about half a second. Possible lung damage. Here: the aft cargo door is lost.</li><li><b>Rapid</b>: within seconds, the lungs can follow. Here: a cabin window is lost.</li><li>Signs: a bang, a rush of air, flying dust and paper, <b>fog</b> (the expanding air cools and its water condenses), cold, pain in ears and sinuses, expanding gas in the body.</li><li>The passenger masks drop automatically, at the latest before the cabin reaches 15,000 ft (CS 25.1447); typically at about 14,000 ft.</li></ul>`,
    acts: [['deco:explosive', 'Explosive: cargo door'], ['deco:rapid', 'Rapid: window'], ['view:out', 'Outside view']],
    x: 'Explosive decompression: faster than the lungs can empty (about 0.5 s or less). Fog appears because the air cools when it expands quickly. Masks deploy automatically before 15,000 ft cabin altitude.',
    q: { q: 'Why does fog form in the cabin during a rapid decompression?', a: ['The air cools as it expands, and its water vapour condenses', 'Outside clouds enter through the hole', 'The packs deliver very cold air', 'The oxygen generators produce steam'], c: 0, why: 'The sudden expansion cools the air below its dew point, the water vapour condenses into fog for a few seconds.' } },
  { t: 'The emergency descent', s: 'Masks on, then down',
    set: { mode: 'deco', deco: 'rapid', t: 22, view: 'all' },
    b: `<p>After a decompression the time of useful consciousness at FL370 is well under a minute. The order matters.</p>
<ul><li><b>1. Oxygen masks on</b>, 100 %, and establish crew communication.</li><li><b>2. Emergency descent</b>: thrust idle, speed brakes, high speed (up to MMO/VMO if the structure is intact), turn off the airway if needed.</li><li>Descend to <b>10,000 ft or the minimum safe altitude</b>, whichever is higher. Squawk <b>7700</b>, MAYDAY.</li><li>From FL370 the descent takes about 4 to 5 minutes. The passenger oxygen must last at least that long.</li></ul>`,
    acts: [['t:6', 'The hole'], ['t:22', 'Descent starts'], ['tab:deco', 'Chart']],
    x: 'Memory items: crew oxygen masks on first, then emergency descent to 10,000 ft or MSA (whichever is higher), transponder 7700.',
    q: { q: 'After a rapid decompression at FL370, what does the crew do first?', a: ['Put on the oxygen masks', 'Start the emergency descent', 'Squawk 7700', 'Check the cabin'], c: 0, why: 'Without oxygen the pilots have well under a minute of useful consciousness. Masks first, then the descent.' } },
  { t: 'What decides the decompression time', s: 'Volume, hole size and pressure difference',
    set: { mode: 'deco', deco: 'rapid', t: 4, view: 'out' },
    b: `<p>The same hole empties a small cabin much faster than a large one.</p>
<ul><li><b>Large cabin volume</b>: slower decompression. <b>Large hole</b>: faster.</li><li>A <b>higher differential pressure</b> also makes the first part faster, and the air leaves at the speed of sound until the pressure ratio drops below about 1.9.</li><li>In this model: window (0.09 m²) about 15 s to the outside pressure, cargo door (1 m²) under 1 s, door seal leak several minutes.</li></ul>`,
    acts: [['deco:slow', 'Small leak'], ['deco:rapid', 'Window'], ['deco:explosive', 'Cargo door']],
    x: 'Decompression time increases with cabin volume and decreases with the size of the opening and with the differential pressure.',
    q: { q: 'Which combination gives the fastest decompression?', a: ['Small cabin, large hole', 'Large cabin, small hole', 'Large cabin, large hole', 'Small cabin, small hole'], c: 0, why: 'The time grows with the volume and falls with the size of the hole.' } },
  { g: 'Oxygen' },
  { t: 'Passenger oxygen: chemical generators', s: 'Pull the mask to start it',
    set: { mode: 'oxy', oxy: 'pax', t: 0, view: 'row' },
    b: `<p>Above each seat row a generator produces oxygen by a chemical reaction. It needs no cylinder and no pipes.</p>
<ul><li>The masks drop automatically. Pulling a mask pulls a <b>firing pin</b>: the generator starts. Pull it firmly to your face.</li><li>Inside, <b>sodium chlorate</b> with iron powder burns slowly from one end to the other and releases oxygen.</li><li>It cannot be switched off. It runs for about <b>12 to 22 minutes</b>, depending on the type (here 15 min). It gets very hot and smells of burning: that is normal.</li><li>The reservoir bag <b>may not inflate</b> even though oxygen is flowing.</li></ul>`,
    acts: [['view:row', 'Seat row'], ['view:gen', 'Inside the generator'], ['t:6', 'Pin pulled']],
    x: 'Passenger chemical oxygen generator: started by pulling the mask (firing pin), cannot be stopped, about 12–22 min, gets hot. Oxygen flows even if the bag does not inflate.',
    q: { q: 'How is a chemical passenger oxygen generator started?', a: ['By pulling the mask, which pulls the firing pin', 'Automatically when the masks drop', 'By the cabin crew from the attendant panel', 'By the cabin altitude switch'], c: 0, why: 'The masks drop automatically, but the generator starts only when a mask on that unit is pulled down.' } },
  { t: 'Crew oxygen: quick-donning masks', s: 'On the face within 5 seconds',
    set: { mode: 'oxy', oxy: 'crew', t: 0, view: 'cockpit', reg: '100' },
    b: `<p>The pilots breathe from a <b>gaseous oxygen cylinder</b> in the electronics bay, through pipes to a mask stowed at each seat.</p>
<ul><li><b>Quick-donning</b>: with one hand on the face within <b>5 seconds</b> (CS 25.1447). Squeezing the red levers inflates the harness; letting go tightens it on the head.</li><li>Regulator <b>N</b> (normal, diluted): oxygen mixed with cabin air, more oxygen the higher the cabin.</li><li><b>100 %</b>: pure oxygen, also against smoke and fumes.</li><li><b>EMERGENCY</b>: 100 % with slight overpressure, pushes smoke out of mask and goggles and helps at very high cabin altitudes.</li></ul>`,
    acts: [['reg:n', 'N'], ['reg:100', '100 %'], ['reg:emer', 'EMERGENCY'], ['view:mask', 'Close to the mask']],
    x: 'Flight crew quick-donning masks: on within 5 s with one hand. Diluter-demand regulator: N = diluted, 100 % = pure oxygen, EMERGENCY = positive pressure.',
    q: { q: 'What does the EMERGENCY position of the crew oxygen regulator give?', a: ['100 % oxygen with overpressure', 'Oxygen diluted with cabin air', '100 % oxygen on demand without overpressure', 'Oxygen only when the cabin altitude exceeds 10,000 ft'], c: 0, why: 'EMERGENCY gives pure oxygen with a slight overpressure, which keeps smoke out of the mask.' } },
  { t: 'How much oxygen must be carried', s: 'CAT.IDE.A.235',
    set: { mode: 'oxy', oxy: 'pax', t: 30, view: 'row', rl: 14500, tab: 'oxy' },
    b: `<p>For pressurised aeroplanes the rule ties the oxygen supply to the cabin altitude after a pressurisation failure.</p>
<ul><li><b>Flight crew</b>: all time above 13,000 ft; between 10,000 and 13,000 ft after the first 30 min.</li><li><b>All passengers</b> (100 %): all time above 15,000 ft, at least 10 min.</li><li><b>30 % of passengers</b>: all time between 14,000 and 15,000 ft. <b>10 %</b>: between 10,000 and 14,000 ft after 30 min.</li><li>Above 25,000 ft: quick-donning masks for the pilots and at least <b>10 % more</b> passenger outlets than seats. For first aid: oxygen for 2 % of the passengers (at least one).</li></ul>`,
    acts: [['tab:oxy', 'Table with your cabin altitude']],
    x: 'CAT.IDE.A.235: 100 % of passengers above 15,000 ft (min 10 min), 30 % between 14,000 and 15,000 ft, 10 % between 10,000 and 14,000 ft after 30 min. Masks for 110 % of seats.',
    q: { q: 'For which part of the passengers must oxygen be carried for the time between 14,000 and 15,000 ft cabin altitude?', a: ['30 %', '10 %', '100 %', '2 %'], c: 0, why: 'CAT.IDE.A.235 Table 1: 30 % between 14,000 and 15,000 ft; 10 % between 10,000 and 14,000 ft after the first 30 minutes; 100 % above 15,000 ft.' } },
  { t: 'When pilots must use oxygen', s: 'CAT.OP.MPA.285',
    set: { mode: 'oxy', oxy: 'crew', t: 8, view: 'cockpit', reg: 'n' },
    b: `<p>Carrying oxygen is one rule; using it is another.</p>
<ul><li>Flight crew members on duty must use supplemental oxygen <b>continuously</b> when the cabin altitude exceeds <b>10,000 ft for more than 30 minutes</b>, and <b>always above 13,000 ft</b> (CAT.OP.MPA.285).</li><li>The passengers are supplied following the same bands as in the table of CAT.IDE.A.235.</li><li>First-aid oxygen (CAT.IDE.A.230) is undiluted oxygen for passengers who still need it after a decompression, carried by the cabin crew in portable bottles.</li></ul>`,
    acts: [['view:cockpit', 'Cockpit'], ['tab:oxy', 'Rules table']],
    x: 'CAT.OP.MPA.285: flight crew use oxygen continuously above 10,000 ft cabin altitude for more than 30 min and whenever above 13,000 ft.',
    q: { q: 'The cabin altitude is 12,000 ft. From when must the flight crew use oxygen?', a: ['After 30 minutes', 'Immediately', 'Only above 13,000 ft, so not at all', 'After 10 minutes'], c: 0, why: 'Between 10,000 and 13,000 ft the rule applies to the time after the first 30 minutes; above 13,000 ft always.' } },
  { g: 'The human body' },
  { t: 'Hypoxia: the partial pressure falls', s: '21 % at every altitude',
    set: { mode: 'hyp', hAlt: 18000, breathe: 'air', view: 'all' },
    b: `<p>The share of oxygen in the air is <b>21 % at every altitude</b>. What falls is the pressure, and with it the <b>partial pressure</b> of oxygen (Dalton's law).</p>
<ul><li>The partial pressure pushes oxygen from the lungs into the blood. In the alveoli it is about 100 mmHg at sea level; at 10,000 ft about 60 mmHg, and the saturation falls to about 90 %.</li><li>At 18,000 ft the pressure is <b>half</b> that at sea level: half the molecules in the same volume.</li><li>Stages: <b>indifferent</b> (to 10,000 ft, night vision suffers from 5,000 ft), <b>compensatory</b> (10,000–15,000 ft), <b>disturbance</b> (15,000–20,000 ft), <b>critical</b> (above 20,000 ft).</li><li>Symptoms are often <b>not noticed</b>: euphoria, poor judgement, blue lips (cyanosis), tunnel vision.</li></ul>`,
    acts: [['h:5000', '5,000 ft'], ['h:10000', '10,000 ft'], ['h:18000', '18,000 ft'], ['h:25000', '25,000 ft']],
    x: 'Hypoxia at altitude: the oxygen percentage stays 21 %, the partial pressure falls with total pressure (Dalton). Half the sea-level pressure at about 18,000 ft.',
    q: { q: 'What causes hypoxia at high altitude?', a: ['The lower partial pressure of oxygen', 'A lower percentage of oxygen in the air', 'A higher percentage of nitrogen', 'Low temperature'], c: 0, why: 'The air still has 21 % oxygen, but at lower total pressure the partial pressure of oxygen is lower.' } },
  { t: 'Time of useful consciousness', s: 'Seconds at cruise altitude',
    set: { mode: 'hyp', hAlt: 35000, breathe: 'air', view: 'all' },
    b: `<p>The <b>time of useful consciousness</b> (TUC) is how long someone can still act sensibly without oxygen, for example put on a mask.</p>
<ul><li>EASA values (sitting, at rest): <b>20,000 ft: 30 min</b> · <b>25,000 ft: 3–5 min</b> · <b>30,000 ft: 1–2 min</b> · <b>35,000 ft: 30–90 s</b> · <b>40,000 ft: 15–20 s</b>.</li><li>After a <b>rapid decompression</b> it is shorter, roughly half, because the lungs empty and oxygen is even drawn out of the blood.</li><li>Exercise, smoking, alcohol, fatigue and cold shorten it further.</li><li>With <b>100 % oxygen</b> the alveoli at 33,700 ft get as much oxygen as with air at sea level; at 40,000 ft as much as with air at 10,000 ft. Above that only pressure breathing helps.</li></ul>`,
    acts: [['h:25000', '25,000 ft'], ['h:35000', '35,000 ft'], ['h:40000', '40,000 ft'], ['br:o2', 'Breathe 100 %']],
    x: 'TUC (EASA): 20,000 ft 30 min, 25,000 ft 3–5 min, 30,000 ft 1–2 min, 35,000 ft 30–90 s, 40,000 ft 15–20 s; shorter after rapid decompression. 100 % O₂ at 33,700 ft ≈ air at sea level; at 40,000 ft ≈ air at 10,000 ft.',
    q: { q: 'What is the time of useful consciousness at 35,000 ft?', a: ['30–90 seconds', '3–5 minutes', '15–20 seconds', '30 minutes'], c: 0, why: 'At 35,000 ft about 30 to 90 seconds; at 40,000 ft only 15 to 20 seconds.' } },
  { t: 'Hyperventilation or hypoxia?', s: 'Similar symptoms, same first step',
    set: { mode: 'hyp', hAlt: 12000, breathe: 'air', view: 'all' },
    b: `<p><b>Hyperventilation</b> is breathing too fast or too deep, often from stress or fear. Too much CO₂ is breathed off.</p>
<ul><li>Symptoms: dizziness, tingling in fingers and around the mouth, cramps in the hands, feeling hot or cold, finally unconsciousness.</li><li>Many symptoms are the <b>same as hypoxia</b>. At altitude you cannot tell them apart in time.</li><li>Rule: if in doubt, treat it as <b>hypoxia</b>: oxygen 100 %, check the cabin altitude. Then slow, controlled breathing (talking aloud helps).</li></ul>`,
    acts: [['h:12000', '12,000 ft'], ['br:o2', 'Breathe 100 %'], ['br:air', 'Back to cabin air']],
    x: 'Hyperventilation = too much CO₂ breathed off (tingling, dizziness, cramps). If unsure at altitude, assume hypoxia: 100 % oxygen first, then slow the breathing.',
    q: { q: 'A pilot at FL250 feels dizzy and has tingling fingers. What is the first action?', a: ['Oxygen, 100 %, and check the cabin altitude', 'Breathe into a paper bag', 'Breathe faster and deeper', 'Descend without oxygen'], c: 0, why: 'At altitude hypoxia cannot be ruled out. Oxygen first; only if the cabin is fine is it treated as hyperventilation.' } },
  { t: 'Trapped and evolved gas', s: 'Boyle, ears and decompression sickness',
    set: { mode: 'hyp', hAlt: 25000, breathe: 'air', view: 'bag' },
    b: `<p>Gas in a closed space expands when the pressure falls (<b>Boyle's law</b>: pressure × volume stays the same). The bag was sealed at sea level.</p>
<ul><li>At 8,000 ft gas expands by about a third, at 18,000 ft to <b>twice</b> its volume, at 34,000 ft to four times.</li><li><b>Trapped gas</b> in the body: middle ear, sinuses, teeth, stomach and gut. Ears give most trouble in the <b>descent</b> (Valsalva helps). Do not fly with a cold.</li><li><b>Evolved gas</b>: nitrogen dissolved in the body forms bubbles when the pressure falls (<b>Henry's law</b>): decompression sickness (the bends), rare below 18,000 ft.</li><li>After scuba diving wait before flying: at least 12 h, and 24 h after dives that needed decompression stops.</li></ul>`,
    acts: [['h:8000', '8,000 ft'], ['h:18000', '18,000 ft'], ['h:34000', '34,000 ft']],
    x: "Boyle's law: P × V = constant. Gas doubles at about 18,000 ft. Decompression sickness: nitrogen comes out of solution (Henry's law), rare below 18,000 ft; no flying soon after diving.",
    q: { q: 'A sealed bag has a volume of 1 litre at sea level. About how large is it at 18,000 ft?', a: ['2 litres', '1.3 litres', '4 litres', '1 litre'], c: 0, why: 'At about 18,000 ft the pressure is half that at sea level; by Boyle the volume doubles.' } },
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
  for (const n of ['press', 'deco', 'oxy', 'reg', 'hAlt', 'breathe']) if (s[n] !== undefined) S[n] = s[n];
  if (s.rl !== undefined) $('#rlSl').value = s.rl;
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
  if (k === 'flow') { S.flow = v === '1'; changed(); syncUi(); return; }
  if (k === 'press') { S.press = v; setMode('press', v === 'normal' ? 0 : 0, S.mode === 'press' ? S.view : 'all'); }
  else if (k === 'deco') { S.deco = v; setMode('deco', 0, S.mode === 'deco' ? S.view : 'all'); }
  else if (k === 'oxy') { S.oxy = v; setMode('oxy', 0, v === 'crew' ? 'cockpit' : 'row'); }
  else if (k === 'reg') { S.reg = v; if (S.mode !== 'oxy' || S.oxy !== 'crew') { S.oxy = 'crew'; setMode('oxy', 8, 'cockpit'); } changed(); }
  else if (k === 'h') { S.hAlt = +v; if (S.mode !== 'hyp') setMode('hyp', 0, 'all'); changed(); }
  else if (k === 'br') { S.breathe = v; if (S.mode !== 'hyp') setMode('hyp', 0, 'all'); changed(); }
  S.play = true; syncUi();
}
