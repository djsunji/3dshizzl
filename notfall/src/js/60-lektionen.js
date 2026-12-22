// Lektionen (Englisch, EASA-Begriffe): Watch · Try it · Exam tip · Question. set stellt Ort, Zustand, Zeit und Ansicht ein.
const LESSONS = [
  { g: 'Fire and smoke' },
  { t: 'The first minutes decide', s: 'Fire in flight and time to land', labels: ['Fire', 'Fire crew'],
    set: { mode: 'smoke', src: 'lav', act: 'none', recirc: true, div: 17, view: 'all', t: 50, play: true },
    b: `<p>A fire starts in the waste bin of an aft lavatory and nobody fights it. Watch the smoke fill the cabin while the aircraft is still on its way to the airport.</p><p>Accident studies show that a hidden fire can be out of control in about <b>8 to 10 minutes</b> and the aircraft lost in <b>less than 20</b>. A diversion and landing takes about 17 minutes on average.</p>
<ul><li>Start the diversion <b>at once</b>, not after the checklist.</li><li>Fight the fire at the same time: every minute counts.</li><li>Compare: the crew react at once and the smoke never reaches the front.</li></ul>`,
    acts: [['act:none', 'Nobody reacts'], ['act:fast', 'Crew react at once'], ['t:60', 'Smoke seen'], ['t:480', '8 minutes']],
    x: 'Smoke or fire in flight: treat every report as real until proven otherwise. Oxygen masks on, establish communication, <b>divert immediately</b> and work the checklist on the way.',
    q: { q: 'Smoke of unknown origin is reported in the cabin during the cruise. What is the correct plan?', a: ['Start a diversion to the nearest suitable airport at once and fight the fire on the way', 'Find the source first and decide on a diversion afterwards', 'Continue to destination if the smoke gets thinner', 'Climb, because the thinner air puts the fire out'], c: 0, why: 'A hidden fire can be out of control within about ten minutes. The diversion can be cancelled later, lost time cannot be recovered.' } },
  { t: 'Fire classes and agents', s: 'Water, CO₂, dry powder, Halon', labels: ['Fire extinguisher'],
    set: { mode: 'smoke', src: 'galley', act: 'fast', recirc: false, div: 12, view: 'fire', t: 100, play: true },
    b: `<p>An oven burns in the forward galley. First the power is switched off. Then the crew use <b>Halon 1211 (BCF)</b>: it works on solids, liquids and electrical equipment and leaves no residue.</p><p>The agent has to match the fire:</p>
<ul><li><b>Water</b>: only class A (paper, fabric, wood). Never on electrical equipment or burning liquids.</li><li><b>CO₂</b>: electrical equipment and liquids. It displaces oxygen, so take care in small rooms.</li><li><b>Dry powder</b>: liquids, gas and <b>wheel brakes</b>. Not on the flight deck: it takes away the view and damages equipment.</li><li><b>Halon (BCF)</b>: all of these except metals. Ventilate afterwards.</li></ul>`,
    acts: [['t:108', 'Halon on the fire'], ['src:lav', 'Paper in the bin: class A'], ['src:galley', 'Oven: electrical'], ['view:fire', 'At the fire']],
    x: 'Class A solids, B liquids, C gases, D metals. Water only on class A. Electrical fire: power off, then Halon or CO₂. <b>Hot brakes on fire: dry powder</b>, approach the wheel from the front or the rear, never from the side.',
    q: { q: 'Which extinguishing agent is preferred for a wheel brake fire?', a: ['Dry powder', 'Water jet', 'CO₂', 'Foam sprayed from the side'], c: 0, why: 'Water and CO₂ cool the hot wheel suddenly and it can burst. Dry powder puts the fire out without the thermal shock.' } },
  { t: 'Equipment on board', s: 'How many extinguishers, axes, megaphones', labels: ['Fire extinguisher', 'Crash axe', 'Megaphone'],
    set: { mode: 'smoke', src: 'lav', act: 'fast', recirc: true, div: 15, view: 'eq', t: 0, show: 'eq' },
    b: `<p>The number of hand fire extinguishers in the cabin depends on the <b>maximum operational passenger seating configuration (MOPSC)</b>. This A321neo has ${NF.NPAX} seats: four in the cabin and one more on the flight deck.</p>
<ul><li>7–30 seats: 1 · 31–60: 2 · 61–200: 3 · <b>201–300: 4</b> · 301–400: 5 · 401–500: 6 · 501–600: 7 · more: 8.</li><li><b>Crash axe or crowbar</b>: one on the flight deck. Above 200 seats a second one near the rearmost galley, out of the passengers' sight.</li><li><b>Megaphones</b>: 61–99 seats one, from 100 seats two.</li></ul>`,
    acts: [['view:eq', 'Whole cabin'], ['view:front', 'Front'], ['view:rear', 'Rear']],
    x: 'CAT.IDE.A.250: 61–200 seats → 3, 201–300 → 4 extinguishers in the cabin, plus one on the flight deck. Second axe above 200 seats. Two megaphones from 100 seats.',
    q: { q: 'How many hand fire extinguishers are required in the passenger cabin of an aeroplane with a MOPSC of 180?', a: ['3', '2', '4', '5'], c: 0, why: 'From 61 to 200 seats three are required. The one on the flight deck comes on top.' } },
  { t: 'Fighting a cabin fire', s: 'Three crew members, one plan', labels: ['Fire', 'Fire crew', 'Second crew member', 'Interphone'],
    set: { mode: 'smoke', src: 'lav', act: 'fast', recirc: false, div: 15, view: 'fire', t: 64, play: true },
    b: `<p>Smoke comes from the aft lavatory. The nearest crew member attacks the fire at once with extinguisher, gloves and <b>smoke hood (PBE)</b>. The second brings more equipment and stands by. The third tells the flight deck what burns, where, how much smoke there is and what is being done.</p>
<ul><li>Feel the door with the back of the hand. Hot: open it only a crack and discharge the extinguisher inside.</li><li>Aim at the <b>base of the flames</b>.</li><li>Move the passengers away from the smoke, give them wet towels, keep them low.</li><li>Do not open masks for them: the oxygen would feed the fire and the masks mix in cabin air.</li><li>Keep watching: a fire can flare up.</li></ul>`,
    acts: [['t:64', 'Crew arrive'], ['t:108', 'Extinguisher'], ['t:200', 'Watching'], ['view:aisle', 'From the aisle']],
    x: 'Passenger oxygen masks do <b>not</b> protect against smoke: they mix in cabin air. They stay stowed in case of smoke or fire, unless the cabin altitude requires them.',
    q: { q: 'Why are the passenger oxygen masks not used against smoke in the cabin?', a: ['They mix in cabin air, so the passengers still breathe smoke, and oxygen can feed the fire', 'The generators only work above 25,000 ft', 'They give pure oxygen under pressure, which is harmful', 'They may only be released by ATC'], c: 0, why: 'The continuous flow masks for passengers dilute the oxygen with the air around the face.' } },
  { t: 'Lithium battery on fire', s: 'Thermal runaway in a bag', labels: ['Fire', 'Fire crew'],
    set: { mode: 'smoke', src: 'bin', act: 'fast', recirc: true, div: 15, view: 'fire', t: 70, play: true },
    b: `<p>A power bank in an overhead bin goes into <b>thermal runaway</b>. One cell heats the next and the fire comes back after the flames are out.</p><p>Two steps: <b>Halon</b> knocks the flames down, then <b>water</b> or another non-alcoholic liquid cools the cells.</p>
<ul><li>Do not cover the battery and do not use ice: both keep the heat inside.</li><li>Do not move it while it burns or smokes.</li><li>When it is cool, put it in a container with water or a fire bag and watch it until landing.</li></ul>`,
    acts: [['t:70', 'Smoke from the bin'], ['t:108', 'Halon'], ['act:slow', 'Found too late'], ['act:fast', 'At once']],
    x: 'Lithium battery: extinguish the flames with Halon, then <b>cool with water</b>. No ice, no covering. Risk of re-ignition.',
    q: { q: 'The flames of a burning laptop are out after using Halon. What comes next?', a: ['Cool the battery with plenty of water', 'Cover it with ice', 'Wrap it in a blanket', 'Put it back in the bin and close the door'], c: 0, why: 'Halon does not cool the cells. Without cooling the thermal runaway goes on to the next cell.' } },
  { t: 'Recirculation fans off', s: 'Where the smoke goes', labels: ['Fire', 'Outflow'],
    set: { mode: 'smoke', src: 'bin', act: 'slow', recirc: true, div: 15, view: 'all', t: 150, play: true },
    b: `<p>With the <b>recirculation fans on</b>, the cabin air is mixed and sent through the whole cabin again. Smoke from one row reaches every row within minutes.</p>
<ul><li>Fans <b>off</b>: only fresh air from the packs comes in. The smoke moves aft to the outflow valve and leaves the aircraft.</li><li>Compare the front rows with the fans on and off at the same time.</li><li>Smoke from the air conditioning itself: isolate the packs one after the other.</li></ul>`,
    acts: [['rec:1', 'Fans on'], ['rec:0', 'Fans off'], ['t:300', '5 minutes'], ['tab:smoke', 'Chart']],
    x: 'Smoke in the cabin: recirculation fans <b>off</b>, so that smoke is not spread. Fresh air flows from the front to the outflow valve at the rear.',
    q: { q: 'Why are the recirculation fans switched off when there is smoke in the cabin?', a: ['So that the smoke is not distributed through the whole cabin', 'So that the engines get more bleed air', 'So that the cabin altitude rises and the fire dies', 'Because the fans would drain the batteries'], c: 0, why: 'The fans take cabin air and blow it back in everywhere. Without them only fresh air comes in.' } },
  { t: 'Smoke on the flight deck', s: 'Masks first, then everything else', labels: ['Pilots', 'Flight deck'],
    set: { mode: 'smoke', src: 'galley', act: 'slow', recirc: true, div: 12, view: 'deck', t: 170, play: true },
    b: `<p>Smoke from the forward galley reaches the flight deck. First action: <b>oxygen masks on, 100 %</b>, and smoke goggles if the eyes are affected. Then establish crew communication.</p>
<ul><li>The mask in EMERGENCY gives overpressure: smoke is kept out of the mask and the goggles.</li><li>One pilot flies, the other works the checklist.</li><li>Dense smoke: smoke removal procedure, descend to 10,000 ft or MEA, whichever is higher, then the cabin can be depressurised and ventilated.</li><li>If the fire cannot be put out: land or ditch immediately.</li></ul>`,
    acts: [['view:deck', 'Flight deck'], ['act:fast', 'Fire fought at once'], ['act:slow', 'Fire fought late'], ['t:360', '6 minutes']],
    x: 'Smoke in the cockpit, first item: <b>crew oxygen masks on, 100 %</b>. EMERGENCY position when there are fumes. Smoke removal only when the fire is out or the smoke is the greatest threat.',
    q: { q: 'What is the first action of the pilots when smoke enters the flight deck?', a: ['Put on the oxygen masks, 100 %', 'Open a cockpit window', 'Call the cabin crew for a fire extinguisher', 'Switch off both generators'], c: 0, why: 'A pilot who breathes smoke is out of action within a short time. Protection comes first, then communication and the checklist.' } },
  { t: 'Below the smoke', s: 'Floor path lights and staying low', labels: ['Floor path', 'Exit sign'],
    set: { mode: 'smoke', src: 'bin', act: 'none', recirc: true, div: 17, view: 'floor', t: 330, floor: true, play: false },
    b: `<p>Hot smoke collects under the ceiling and the layer grows downwards. The best air and the best view are close to the floor. Most victims of cabin fires die from <b>toxic gases</b>, not from burns: carbon monoxide and hydrogen cyanide.</p>
<ul><li>The <b>floor proximity escape path marking</b> leads to the exits when the ceiling lights and signs are hidden.</li><li>Count the seat rows to the nearest exit before take-off.</li><li>Stay low, hold a wet cloth over nose and mouth.</li></ul>`,
    acts: [['t:200', 'Thin layer'], ['t:330', 'Half filled'], ['t:460', 'Down to the floor'], ['view:aisle', 'Standing up']],
    x: 'Carbon monoxide has no colour and no smell and binds to haemoglobin much more strongly than oxygen. The emergency lighting and the escape path marking near the floor work without the normal electrical system.',
    q: { q: 'Which gas is the main cause of death in cabin fires?', a: ['Carbon monoxide', 'Carbon dioxide', 'Nitrogen', 'Ozone'], c: 0, why: 'Carbon monoxide blocks the transport of oxygen in the blood. Hydrogen cyanide from burning plastics makes it worse.' } },

  { g: 'Evacuation' },
  { t: 'Stop and decide', s: 'From standstill to the command', labels: ['Fire', 'Wind'],
    set: { mode: 'evac', fire: 'engL', from: 90, kt: 12, gear: 'ok', open: 'crew', view: 'over', t: 0, play: true },
    b: `<p>Rejected take-off with a fire in the left engine. The aircraft stops on the runway. Now the order matters: <b>parking brake, ATC, cabin alert, engines and fuel off, fire push buttons and agent, then the command</b>.</p>
<ul><li>The engines must be off before the doors open: the intake and the jet blast are deadly.</li><li>If possible, stop so that the wind blows the fire away from the fuselage.</li><li>No immediate danger: a normal or rapid disembarkation hurts nobody. In every evacuation there are injuries.</li></ul>`,
    acts: [['t:0', 'Stopped'], ['t:8', 'Engines off'], ['t:14', 'EVACUATE'], ['view:left', 'Fire side']],
    x: 'The commander orders the evacuation. If the situation is clearly catastrophic and the flight deck gives no answer, the <b>cabin crew may start it</b>.',
    q: { q: 'What must be done before the evacuation command is given?', a: ['Parking brake set, engines shut down', 'Flaps retracted', 'Permission from ATC received', 'All baggage taken from the bins'], c: 0, why: 'A rolling aircraft or a running engine is a danger to everybody outside. ATC is informed, but gives no permission.' } },
  { t: 'Ninety seconds', s: 'The certification test', labels: ['Door'],
    set: { mode: 'evac', fire: 'none', from: 0, kt: 5, gear: 'ok', open: 'half', view: 'over', t: 14, play: true, night: true },
    b: `<p>For certification the manufacturer has to show that a full cabin and the crew can be on the ground within <b>90 seconds</b>, with only <b>half of the exits</b>. One door of every pair is used, at night, with nothing but the emergency lighting.</p>
<ul><li>${NF.NPAX} passengers through four doors: watch the clock.</li><li>With all eight doors it takes about half as long.</li><li>With two doors only it is far more than 90 seconds.</li></ul>`,
    acts: [['open:half', 'Half of the exits'], ['open:all', 'All eight'], ['open:two', 'Doors 1 only'], ['tab:evac', 'Doors']],
    x: 'CS 25.803: maximum seating capacity including crew, <b>90 seconds, not more than 50 % of the exits</b>. Required for more than 44 passenger seats.',
    q: { q: 'What does the evacuation demonstration of a large aeroplane have to prove?', a: ['Evacuation within 90 seconds using half of the exits', 'Evacuation within 60 seconds using all exits', 'Evacuation within 120 seconds using half of the exits', 'Evacuation within 90 seconds using all exits'], c: 0, why: 'In an accident a fire on one side usually blocks half of the exits.' } },
  { t: 'Doors and slides', s: 'Armed, open, inflated', labels: ['Slide', 'Door'],
    set: { mode: 'evac', fire: 'engL', from: 90, kt: 12, gear: 'ok', open: 'crew', view: 'door', t: 13, play: true },
    b: `<p>Before departure the cabin crew <b>arm</b> the slides: the girt bar is fixed to the floor. When an armed door is opened from inside, the door assist pushes it open and the slide inflates by itself.</p>
<ul><li>A slide is required where the sill is more than <b>1.83 m (6 ft)</b> above the ground.</li><li>It must be ready within 10 seconds and stay usable in a wind of <b>25 kt</b>.</li><li>No inflation: pull the red manual handle.</li><li>Jump with arms forward. No high heels, no baggage.</li></ul>`,
    acts: [['t:14', 'Command'], ['t:18', 'Inflating'], ['t:26', 'First passengers'], ['view:right', 'Whole side']],
    x: 'Doors to automatic (armed) before the aircraft moves, to manual (disarmed) after parking. Opening the door from <b>outside</b> disarms the slide.',
    q: { q: 'Escape slides are required at an emergency exit whose sill is higher than …', a: ['1.83 m (6 ft)', '1.0 m', '2.44 m (8 ft)', '3.0 m'], c: 0, why: 'Air OPS and CS-25 use the same limit: more than 1.83 m above the ground with the gear extended.' } },
  { t: 'Which doors? Fire and wind', s: 'Look out before you open', labels: ['Fire', 'Smoke', 'Wind', 'Assembly'],
    set: { mode: 'evac', fire: 'engL', from: 0, kt: 15, gear: 'ok', open: 'crew', view: 'over', t: 40, play: true },
    b: `<p>Engine 1 burns and the wind comes from the front. Flames block door 2 left, the smoke drifts aft and blocks doors 3 and 4 left. The crew look through the window, keep these doors closed and send the passengers to the others.</p>
<ul><li>Turn the wind: from the right it blows the smoke away from the fuselage.</li><li>From the left it blows the smoke over the fuselage onto the other side.</li><li>A door opened into smoke lets the fire into the cabin.</li></ul>`,
    acts: [['wfrom:0', 'Wind from ahead'], ['wfrom:90', 'Wind from the right'], ['wfrom:270', 'Wind from the left'], ['wfrom:180', 'Wind from behind']],
    x: 'Check the outside conditions at every exit <b>before</b> opening. Fire on the left: use the right side and all exits upwind of the fire.',
    q: { q: 'The left engine burns and the wind blows from the right. Where do you expect usable exits?', a: ['On the right side and, away from the fire, also on the left', 'Only on the left side', 'Only at the rear', 'Nowhere, the passengers stay on board'], c: 0, why: 'The wind keeps smoke and flames away from the fuselage. Only the doors next to the burning engine are blocked.' } },
  { t: 'Landing gear collapsed', s: 'Slides too steep or too flat', labels: ['Slide 1', 'Slide 4', 'Slide'],
    set: { mode: 'evac', fire: 'none', from: 20, kt: 8, gear: 'nose', open: 'crew', view: 'right', t: 40, play: true },
    b: `<p>The nose gear has collapsed. The nose lies on the runway, the tail stands up. The aft sills are now almost five metres above the ground and the slides hang <b>steeply</b>. At the front they are almost flat.</p>
<ul><li>Steep slide: people arrive fast and get hurt. Use other exits first.</li><li>Flat slide: passengers have to walk or be pulled down, the flow is slower.</li><li>Main gear collapsed: the aircraft leans to one side, and there may be a fuel leak under the wing.</li></ul>`,
    acts: [['gear:nose', 'Nose gear'], ['gear:main', 'Left main gear'], ['gear:belly', 'Gear up'], ['gear:ok', 'Normal']],
    x: 'Slides must also be usable with one or more landing gear legs collapsed (CS 25.810). The crew check that the slide <b>reaches the ground</b> before they send anybody.',
    q: { q: 'The nose gear has collapsed. What is the problem at the aft doors?', a: ['The sill is high and the slide becomes very steep', 'The slide lies flat on the ground', 'The door cannot be opened against the pressure', 'The slide points into the engine'], c: 0, why: 'The aircraft turns nose down around the main gear and the tail rises. The slide no longer covers the height at a gentle angle.' } },
  { t: 'Outside the aircraft', s: 'Upwind, together, away', labels: ['Assembly', 'Wind', 'Fire'],
    set: { mode: 'evac', fire: 'fuelL', from: 60, kt: 14, gear: 'ok', open: 'crew', view: 'high', t: 60, play: true },
    b: `<p>Fuel burns under the left wing. The passengers run <b>against the wind</b> to an assembly point at least 100 metres away. Downwind there are smoke, heat and possibly burning fuel.</p>
<ul><li>Keep the group together and count.</li><li>No smoking, no phones near fuel.</li><li>Look out for the fire engines: in smoke and at night the drivers do not see people.</li><li>Commander: last one to leave, after checking the cabin as far as conditions allow.</li></ul>`,
    acts: [['t:40', 'Running'], ['t:110', 'Fire services arrive'], ['wfrom:60', 'Wind from the front right'], ['wfrom:240', 'Wind from the rear left']],
    x: 'Assembly point: <b>upwind</b>, at a safe distance of at least 100 m. Give first aid, count the passengers, keep them together.',
    q: { q: 'Where do the passengers gather after the evacuation?', a: ['Upwind, at least 100 m from the aircraft', 'Downwind, so that the smoke hides them', 'Under the wing, protected from rain', 'On the runway behind the tail'], c: 0, why: 'Upwind there is neither smoke nor drifting fuel vapour.' } },

  { g: 'Ditching' },
  { t: 'Before the water', s: 'Equipment and preparation', labels: ['Slide-raft'],
    set: { mode: 'ditch', swFrom: 300, swH: 1.5, windFrom: 20, wind: 12, sec: false, hdg: 30, view: 'chase', t: 0, play: true },
    b: `<p>1,000 ft above the sea, both engines out. The preparation decides what happens after the touchdown: <b>MAYDAY with position</b>, transponder 7700, cabin informed, life jackets on, loose items stowed.</p>
<ul><li><b>Life jackets</b> for everybody on flights more than <b>50 NM from the shore</b>, or when the take-off or approach path crosses water.</li><li><b>Life-rafts</b> when the aircraft is further from land suitable for an emergency landing than <b>120 minutes at cruising speed or 400 NM</b>, whichever is less. This applies to aeroplanes that can reach an aerodrome with one engine out.</li><li>All others: 30 minutes or 100 NM.</li><li>With the rafts: life-saving equipment and at least two survival ELTs.</li></ul>`,
    acts: [['t:0', '1,000 ft'], ['t:48', 'Brace'], ['view:side', 'From the side'], ['view:chase', 'Behind']],
    x: 'CAT.IDE.A.285: life jackets beyond <b>50 NM</b>. Life-rafts beyond <b>120 min or 400 NM</b> (one engine out capable), otherwise 30 min or 100 NM, whichever is the <b>shorter</b> distance.',
    q: { q: 'A twin that can continue with one engine inoperative cruises at 180 kt. From which distance to land suitable for an emergency landing does it need life-rafts?', a: ['360 NM', '400 NM', '100 NM', '90 NM'], c: 0, why: '120 minutes at 180 kt are 360 NM. That is less than 400 NM, so 360 NM counts.' } },
  { t: 'Read the sea', s: 'Swell, waves and wind', labels: ['Swell', 'Secondary', 'Wind'],
    set: { mode: 'ditch', swFrom: 300, swH: 3, windFrom: 20, wind: 14, sec: false, hdg: 30, view: 'plan', t: 10, play: true },
    b: `<p><b>Swell</b> comes from distant weather. It is long, regular and keeps its direction for days. <b>Waves</b> are made by the local wind, short and steep. The two often come from different directions: here the swell runs from the north-west and the wind blows from the north-north-east.</p>
<ul><li><b>Primary swell</b>: the system with the greatest height. A smaller one across it is the secondary swell.</li><li>Swell is seen best from about 2,000 ft, waves and wind from lower down.</li><li><b>Wind direction</b>: foam streaks lie along the wind. <b>Wind speed</b>: whitecaps from about 10 kt, many at 15–20 kt, long streaks from about 30 kt.</li></ul>`,
    acts: [['sec:1', 'Secondary swell'], ['sec:0', 'Primary only'], ['wkt:8', 'Wind 8 kt'], ['wkt:35', 'Wind 35 kt'], ['view:low', 'Close to the water'], ['view:plan', 'From above']],
    x: 'Swell direction is where the swell <b>comes from</b>, like wind. Whitecaps begin at about 10 kt. Foam streaks along the wind mean about 30 kt or more.',
    q: { q: 'What is the primary swell?', a: ['The swell system with the greatest height', 'The swell with the shortest period', 'The waves made by the local wind', 'The first wave behind the aircraft'], c: 0, why: 'Primary means the highest system. All lower systems are secondary swells.' } },
  { t: 'Land along the swell', s: 'The most important choice', labels: ['Swell', 'Wind', 'Heading'],
    set: { mode: 'ditch', swFrom: 300, swH: 2.5, windFrom: 350, wind: 15, sec: false, hdg: 30, view: 'side', t: 46, play: true },
    b: `<p>With normal winds the rule is: <b>ditch parallel to the swell</b>, on the crest or on its back, and accept some crosswind. The aircraft meets flat water in its direction of travel. Of the two directions along the swell, take the one with the headwind component.</p>
<ul><li>Turn into the swell: the nose hits the rising face of the next wave.</li><li>Down the swell is less bad than into it, but still a hard impact.</li><li>With two systems: parallel to the <b>primary</b> and down the secondary swell.</li></ul>`,
    acts: [['hdg:30', '030°: along, headwind'], ['hdg:210', '210°: along, tailwind'], ['hdg:300', '300°: into the swell'], ['hdg:120', '120°: down the swell'], ['view:plan', 'From above'], ['tab:ditch', 'Compass']],
    x: 'Never into the <b>face</b> of the swell. Moderate wind: parallel to the primary swell, touch down on the <b>crest or the back</b>.',
    q: { q: 'The swell comes from 300°, the wind from 350° at 15 kt. Which ditching heading is best?', a: ['030°', '300°', '350°', '210°'], c: 0, why: '030° and 210° are both parallel to the swell. Only 030° has a headwind component.' } },
  { t: 'Strong wind', s: 'When the wind wins', labels: ['Swell', 'Wind', 'Heading'],
    set: { mode: 'ditch', swFrom: 300, swH: 3, windFrom: 350, wind: 38, sec: false, hdg: 350, view: 'side', t: 46, play: true },
    b: `<p>Wind 38 kt: foam streaks and spray everywhere. Along the swell the crosswind would now be too strong. From about <b>30 to 35 kt</b> a large aircraft lands <b>into the wind</b> and touches down on the <b>back of a swell</b>, just behind the crest.</p>
<ul><li>The strong headwind takes a lot of ground speed away, so the energy of the impact falls.</li><li>Calm sea or a very long, low swell: also into the wind.</li><li>Use a heading between the two when the wind is strong and the swell is high.</li></ul>`,
    acts: [['hdg:350', 'Into the wind'], ['hdg:30', 'Along the swell'], ['hdg:300', 'Into the swell'], ['view:plan', 'From above'], ['view:side', 'From the side']],
    x: 'Up to about 30 kt the swell decides, above that the wind. Into the wind: touch down on the <b>back (receding face)</b> of the swell.',
    q: { q: 'A large aircraft has to ditch in a wind of 40 kt with a moderate swell. Which technique is recommended?', a: ['Into the wind, touching down on the back of a swell', 'Parallel to the swell, whatever the crosswind', 'Downwind, on the face of a swell', 'Across the wind, in the trough'], c: 0, why: 'The strong headwind reduces the ground speed. The back of the swell falls away from the aircraft.' } },
  { t: 'The touchdown', s: 'Gear up, wings level, nose up', labels: ['Slide-raft'],
    set: { mode: 'ditch', swFrom: 300, swH: 1.5, windFrom: 350, wind: 12, sec: false, hdg: 30, view: 'side', t: 52, play: true },
    b: `<p>Gear <b>up</b>, landing flaps, all valves below the waterline closed. The aircraft is flown onto the water with the <b>wings level</b>, about <b>11° nose up</b> and the lowest possible sink rate. It must not stall.</p>
<ul><li>A lowered gear would dig in and pitch the nose down.</li><li>A wing tip in the water turns the aircraft round.</li><li>If there is still engine power, use it: ditch before the fuel is gone.</li><li>Expect more than one impact. The second is often the harder one.</li><li>At night and over smooth water the height is hard to judge: radio altimeter and landing lights help.</li></ul>`,
    acts: [['t:52', 'Flare'], ['t:62', 'Contact'], ['hdg:300', 'Into the swell'], ['hdg:30', 'Along the swell'], ['view:low', 'Close to the water']],
    x: 'Ditching: <b>gear up</b>, flaps as in the manual (usually landing flaps), minimum rate of descent, wings level, normal to slightly high nose attitude. Do not stall.',
    q: { q: 'Which configuration is normally used for ditching a jet transport?', a: ['Landing gear up, flaps in a landing position', 'Landing gear down, flaps up', 'Landing gear down, landing flaps', 'Landing gear up, flaps up'], c: 0, why: 'The flaps reduce the touchdown speed. An extended gear digs into the water and pitches the nose down.' } },
  { t: 'Out and into the rafts', s: 'Water level first', labels: ['Slide-raft', 'Closed'],
    set: { mode: 'ditch', swFrom: 300, swH: 1.5, windFrom: 350, wind: 12, sec: false, hdg: 30, view: 'raft', t: 72, play: true },
    b: `<p>The aircraft floats, usually with the nose higher than the tail. Before opening a door the crew check the <b>water level outside</b>. Doors 1 and 4 have <b>slide-rafts</b>: they stay attached until everybody is in, then they are cut loose.</p>
<ul><li>Hard touchdown: water comes in at the rear and the aft doors stay closed. This happened on the Hudson River in 2009.</li><li>Life jackets: put on inside, inflate <b>only when leaving</b> the aircraft. An inflated jacket holds people under the ceiling when the cabin fills with water.</li><li>In the water: tie the rafts together, ELT on, protect against cold, first aid. In water below 15 °C survival is a matter of about an hour.</li></ul>`,
    acts: [['hdg:30', 'Good ditching'], ['hdg:300', 'Hard ditching'], ['t:86', 'Boarding'], ['view:over', 'From above'], ['view:raft', 'At door 1']],
    x: 'Inflate the life jacket <b>outside</b>. Slide-rafts must hold everybody even if one raft of the largest capacity is lost (overload allowed).',
    q: { q: 'When do the passengers inflate their life jackets?', a: ['When leaving the aircraft, at the door', 'As soon as they have put them on', 'At the brace command', 'Only when they are in the raft'], c: 0, why: 'Inside, an inflated jacket blocks the way and presses the wearer against the ceiling in rising water.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null, curLes = -1;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'notfall', open: setupLesson, act, isActive }); }
const OPENS = { crew: null, half: ['1L', '2R', '3L', '4R'], all: NF.EXITS.map(e => e.id), two: ['1L', '1R'] };
function openKey() { if (!S.open) return 'crew'; const k = S.open.slice().sort().join(); for (const n of ['half', 'all', 'two']) if (OPENS[n].slice().sort().join() === k) return n; return 'own'; }
function setupLesson(k) {
  curLes = k; if (k < 0) return; const s = lessonItems[k].set;
  S.show = ''; S.floor = false; S.night = isDark();
  for (const n of ['src', 'act', 'recirc', 'div', 'show', 'floor', 'fire', 'from', 'kt', 'gear', 'swFrom', 'swH', 'windFrom', 'wind', 'sec', 'hdg']) if (s[n] !== undefined) S[n] = s[n];
  if (s.night) S.night = true; if (s.open) S.open = OPENS[s.open];
  setMode(s.mode, s.t || 0, s.view, !!s.play);
}
function openLesson(k) { if (k < 0) LES.list(); else LES.open(k, 0); }
function isActive(c) {
  const a = c.split(':'), k = a[0], v = a[1];
  return k === 'act' ? S.act === v : k === 'src' ? S.src === v : k === 'rec' ? S.recirc === (v === '1') : k === 'view' ? S.view === v : k === 'open' ? openKey() === v : k === 'gear' ? S.gear === v : k === 'wfrom' ? S.from === +v
    : k === 'sec' ? S.sec === (v === '1') : k === 'wkt' ? S.wind === +v : k === 'hdg' ? norm(S.hdg) === norm(+v) : false;
}
// Knöpfe in den Lektionen und im Menü
function act(g) {
  const a = g.split(':'), k = a[0], v = a[1];
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); return; }
  if (k === 't') { S.t = clamp(+v, 0, R.T); SPR.clear(); S.play = S.t < R.T - 0.5; shadowT = 0; changed(); syncUi(); return; }
  if (k === 'src') { S.src = v; restart(100); if (S.view === 'fire') go('fire'); return; }
  if (k === 'act') { S.act = v; restart(S.view === 'deck' ? 170 : 60); return; }
  if (k === 'rec') { S.recirc = v === '1'; restart(null); return; }
  if (k === 'open') { S.open = OPENS[v]; restart(14); return; }
  if (k === 'fire') { S.fire = v; restart(14); return; }
  if (k === 'gear') { S.gear = v; restart(40); return; }
  if (k === 'wfrom') { S.from = +v; restart(40); return; }
  if (k === 'hdg') { S.hdg = +v; restart(S.view === 'plan' ? 10 : S.view === 'raft' || S.view === 'over' ? 72 : 48); return; }
  if (k === 'sec') { S.sec = v === '1'; restart(null); return; }
  if (k === 'wkt') { S.wind = +v; restart(null); }
}
