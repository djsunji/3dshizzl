// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Teil, Fall, Zeit und Ansicht ein.
// Inhalt nach den EASA-Lernzielen 040 (Human Performance and Limitations): Dekompressionskrankheit und Tauchen, Magen-Darm,
// Tropen, giftige Stoffe. Quellen der Zahlen stehen in der README.
const LESSONS = [
  { g: 'Diving and decompression sickness' },
  { t: 'Gas dissolves under pressure', s: 'Henry and the bottle', labels: ['Dissolved gas', 'Pressure'],
    set: { mode: 'bottle', slow: 0, t: 0, view: 'all' },
    b: `<p>The bottle is under 3 bar. Violet dots are gas <b>dissolved</b> in the liquid: you cannot see it in a real bottle. Now watch it being opened.</p>
<ul><li><b>Henry's law</b>: the amount of gas dissolved in a liquid is proportional to the pressure of that gas above it.</li><li>Open it <b>quickly</b>: the pressure falls at once, the gas comes out as <b>bubbles</b>.</li><li>Open it <b>slowly</b>: the gas leaves through the surface and hardly any bubbles form.</li><li>Your body does the same with <b>nitrogen</b>, 78 % of the air. It is not used up, it only dissolves.</li></ul>`,
    acts: [['bot:0', 'Open quickly'], ['bot:1', 'Open slowly'], ['view:close', 'Close to the bubbles']],
    x: "Henry's law explains decompression sickness: when the outside pressure falls too fast, dissolved nitrogen forms bubbles. Boyle's law explains trapped gas (ears, sinuses, gut).",
    q: { q: 'Which gas law explains decompression sickness?', a: ["Henry's law", "Boyle's law", "Charles's law", "Dalton's law"], c: 0, why: 'Henry: the amount of dissolved gas depends on its pressure above the liquid. Boyle describes how trapped gas expands.' } },
  { t: 'What a dive does to the body', s: '1 bar more every 10 m', labels: ['Diver', 'Air bubbles'],
    set: { mode: 'sea', D: 30, bt: 25, W: 2, A: 8000, t: 3, view: 'diver' },
    b: `<p>Water is heavy. Every <b>10 m</b> of depth adds about <b>1 bar</b>. At 30 m the diver breathes air at 4 bar, so four times as much nitrogen can dissolve.</p>
<ul><li>Blood and brain fill with nitrogen within <b>minutes</b>, fat and joints take <b>hours</b>. Follow the bars in the values card.</li><li>On the way up it all has to come out again, and slow tissues give it back slowly.</li><li>Deep or long dives need <b>decompression stops</b> on the way up.</li><li>Even after a perfect dive you climb out of the water with <b>extra nitrogen</b> in the body.</li></ul>`,
    acts: [['t:15', 'At the bottom'], ['t:27', 'Coming up'], ['t:33', 'On the boat'], ['view:all', 'Whole scene'], ['tab:dive', 'Plan your own dive']],
    x: 'Pressure at 10 m depth is about 2 bar (1 bar air + 1 bar water), at 30 m about 4 bar. Tissues with much fat and little blood supply take up and release nitrogen slowly.',
    q: { q: 'What is the absolute pressure on a diver at a depth of 20 m?', a: ['About 3 bar', 'About 2 bar', 'About 20 bar', 'About 1 bar'], c: 0, why: '1 bar from the air plus 1 bar for each 10 m of water: 1 + 2 = 3 bar.' } },
  { t: 'Flying too soon after diving', s: 'The bubbles appear in the climb', labels: ['Nitrogen bubble', 'Dissolved nitrogen'],
    set: { mode: 'vessel', D: 30, bt: 25, W: 0.5, A: 8000, t: 58, view: 'all' },
    b: `<p>Half an hour after the dive the pilot takes off. Watch the vessel in the climb: the outside pressure falls again, and the violet nitrogen leaves the blood as <b>bubbles</b>.</p>
<ul><li>Without a dive, decompression sickness is rare below 18,000 ft. After a dive it can start at <b>5,000 ft or even lower</b>.</li><li>A <b>pressurised cabin does not protect you</b>: its cabin altitude of 6,000 to 8,000 ft is enough.</li><li>Bubbles block small vessels and press on nerves. Slowly growing, they can make themselves felt hours later.</li></ul>`,
    acts: [['w:0.5', 'Wait half an hour'], ['w:12', 'Wait 12 hours'], ['w:24', 'Wait 24 hours'], ['dv:sea', 'See the flight']],
    x: 'After scuba diving, decompression sickness can occur at normal cabin altitudes. The nitrogen from the dive adds to the pressure drop of the climb.',
    q: { q: 'You went scuba diving this morning. Why is a flight as a passenger in the afternoon a risk?', a: ['The cabin altitude can release nitrogen bubbles from the dive', 'The cabin air contains too much nitrogen', 'The cabin pressure is higher than on the ground', 'There is no risk in a pressurised cabin'], c: 0, why: 'A cabin altitude of up to 8,000 ft is a pressure drop of about a quarter. After a dive that is enough for bubbles.' } },
  { t: 'How long to wait', s: '12 hours, better 24', labels: ['Cessna 172', 'Diver'],
    set: { mode: 'sea', D: 18, bt: 40, W: 24, A: 8000, t: 45, view: 'all' },
    b: `<p>Time is the only cure for dissolved nitrogen. Change the waiting time and compare the load in the flight.</p>
<ul><li><b>EASA air operations</b> (guidance to CAT.GEN.MPA.100): <b>24 hours</b> is a suitable minimum after normal sport diving before flying duty.</li><li><b>FAA</b>: up to 8,000 ft wait at least <b>12 hours</b> after a dive without decompression stops and <b>24 hours</b> after a dive with stops. Above 8,000 ft always 24 hours. These are flight altitudes, not cabin altitudes.</li><li><b>Divers Alert Network</b>: 12 h after a single dive, 18 h after several dives or days, longer after decompression dives.</li><li>Your operator can ask for more. The strictest rule counts.</li></ul>`,
    acts: [['w:2', '2 hours'], ['w:12', '12 hours'], ['w:24', '24 hours'], ['tab:dive', 'Dive planner']],
    x: 'Remember 24 hours. Older exam questions also use: 12 hours after a dive, 24 hours if the depth was more than 10 m.',
    q: { q: 'What minimum time does the EASA guidance give between normal sport diving and flying duty?', a: ['24 hours', '2 hours', '6 hours', '72 hours'], c: 0, why: 'The guidance to CAT.GEN.MPA.100 calls 24 hours a suitable minimum after normal recreational diving or blood donation.' } },
  { t: 'Bends, creeps, chokes, staggers', s: 'Where the bubbles sit', labels: ['Bends', 'Creeps', 'Chokes', 'Staggers'],
    set: { mode: 'body', src: 'alt', H: 35000, pre: 0, site: 'all', t: 74, still: 1, view: 'all' },
    b: `<p>The symptoms depend on where the bubbles are. Tap the four names.</p>
<ul><li><b>Bends</b>: pain in the <b>joints</b>, mostly shoulder, elbow, knee. The most frequent form, about 60 to 70 % of cases.</li><li><b>Creeps</b>: <b>skin</b> itches and tingles, as if ants were crawling, sometimes marbled spots.</li><li><b>Chokes</b>: <b>lungs</b>. Pain behind the breastbone, dry cough, short of breath. Rare and dangerous.</li><li><b>Staggers</b>: <b>brain and spinal cord</b>. Dizzy, confused, blurred vision, weak or paralysed. Dangerous.</li></ul>`,
    acts: [['site:joint', 'Bends'], ['site:skin', 'Creeps'], ['site:lung', 'Chokes'], ['site:nerve', 'Staggers'], ['site:all', 'All']],
    x: 'Bends = joints. Creeps = skin. Chokes = lungs. Staggers = central nervous system.',
    q: { q: 'What are the «chokes»?', a: ['Bubbles in the lungs with chest pain and cough', 'Pain in the joints', 'Itching of the skin', 'Loss of balance'], c: 0, why: 'Joints: bends. Skin: creeps. Nervous system: staggers. Lungs: chokes.' } },
  { t: 'Without diving: 18,000 ft', s: 'Unpressurised or decompressed', labels: ['Nitrogen bubble', 'Dissolved nitrogen'],
    set: { mode: 'vessel', src: 'alt', H: 18000, pre: 0, t: 22, view: 'all' },
    b: `<p>Nobody has been diving here. The body is simply full of the nitrogen it holds at sea level. Now the cabin altitude rises.</p>
<ul><li>At <b>18,000 ft</b> the outside pressure is half. Around here the first bubbles become possible.</li><li>Most cases happen at <b>25,000 ft or higher</b>, and the longer you stay, the more likely.</li><li>That matters after a <b>decompression</b> and in unpressurised flight. It is one more reason for the emergency descent.</li><li>Breathing <b>100 % oxygen before</b> the climb washes nitrogen out. Military crews do it. Oxygen only during the flight does not prevent it.</li></ul>`,
    acts: [['h:8000', '8,000 ft'], ['h:18000', '18,000 ft'], ['h:35000', '35,000 ft'], ['pre:60', '35,000 ft after 1 h of oxygen']],
    x: 'Decompression sickness is rare below 18,000 ft without diving. The risk grows with altitude, time, speed of climb and repeated exposure.',
    q: { q: 'Below which altitude is decompression sickness unlikely in a healthy person who has not been diving?', a: ['18,000 ft', '8,000 ft', '30,000 ft', '5,000 ft'], c: 0, why: 'Below about 18,000 ft hardly any cases are known in people who have not been diving.' } },
  { t: 'What makes it worse', s: 'Fat, age, cold, exercise', labels: ['Bends'],
    set: { mode: 'body', src: 'alt', H: 30000, pre: 0, site: 'joint', t: 74, still: 1, view: 'joint' },
    b: `<p>Same altitude, different people. Some get bubbles long before others.</p>
<ul><li><b>Body fat</b>: only about 15 % of the body, but it holds more than half of the dissolved nitrogen.</li><li><b>Exercise</b> before, during or after the exposure. Moving a joint shakes bubbles loose, like shaking a bottle.</li><li><b>Fast climb, long stay</b>, several exposures within a few hours.</li><li>Higher <b>age</b>, recent <b>injury</b> of a joint, <b>cold</b>, alcohol the day before, too little water.</li></ul>`,
    acts: [['h:25000', '25,000 ft'], ['h:30000', '30,000 ft'], ['h:40000', '40,000 ft'], ['view:joint', 'Knee'], ['view:all', 'Whole body']],
    x: 'Risk factors: scuba diving before the flight, altitude, duration, rate of climb, obesity, age, exercise, cold, injuries, earlier exposure.',
    q: { q: 'Why does a high share of body fat raise the risk?', a: ['Fat stores a lot of nitrogen and releases it slowly', 'Fat blocks the ears', 'Fat uses up more oxygen', 'Fat lowers the blood pressure'], c: 0, why: 'Nitrogen dissolves well in fat, and fat has little blood supply to carry it away.' } },
  { t: 'It happens in flight', s: 'Oxygen, descend, land', labels: ['Cessna 172'],
    set: { mode: 'sea', D: 30, bt: 25, W: 0.5, A: 8000, t: 85, view: 'plane' },
    b: `<p>Half an hour in cruise, your shoulder starts to ache and gets worse. You were diving this morning. Act at once:</p>
<ol><li><b>100 % oxygen</b> on. It drives nitrogen out through the lungs.</li><li><b>Descend</b> as low as is safe. Higher pressure makes bubbles smaller.</li><li><b>Land as soon as possible</b>, tell ATC, ask for medical help.</li><li>Keep the joint still. <b>Do not rub</b> or exercise it.</li><li>See a doctor even if the pain is gone. Bad cases go into a <b>pressure chamber</b>.</li></ol><p>After decompression sickness do not fly again until an aviation doctor (AME) has agreed. After any rapid decompression do not fly for at least 24 hours.</p>`,
    acts: [['dv:body', 'In the body'], ['view:plane', 'The aircraft'], ['view:all', 'Whole scene']],
    x: 'Suspected decompression sickness: 100 % oxygen, descend, land, medical treatment (recompression). Symptoms can also start hours after landing.',
    q: { q: 'What is the right reaction to suspected bends in flight?', a: ['100 % oxygen, descend and land as soon as possible', 'Climb to relieve the pressure', 'Massage the joint and carry on', 'Take a painkiller and wait'], c: 0, why: 'Oxygen washes nitrogen out, a lower altitude shrinks the bubbles, and only a doctor can rule out worse.' } },

  { g: 'Food and water' },
  { t: 'The most common reason to give up control', s: 'Stomach and gut', labels: ['Captain', 'First officer'],
    set: { mode: 'meal', germ: 'staph', split: 0, t: 0, view: 'crew' },
    b: `<p>Sudden <b>incapacitation</b> is not mostly a heart attack. The most frequent cause among pilots is an upset stomach: <b>gastroenteritis</b>.</p>
<ul><li>Sickness, vomiting, cramps and diarrhoea come on quickly and leave you unable to concentrate, long before you collapse.</li><li>You lose <b>water and salt</b>. Dehydration makes you tired, dizzy and more likely to faint.</li><li>The case where <b>both pilots</b> are ill at the same time is the dangerous one. The next steps show how to prevent it.</li><li>Do not fly with it. Tablets against diarrhoea or vomiting hide the symptoms, and some make you sleepy.</li></ul>`,
    acts: [['t:1', 'The meal'], ['t:4.2', '3 hours later'], ['t:0', 'Back to the start']],
    x: 'Most frequent cause of in-flight incapacitation of pilots: gastrointestinal upset (acute gastroenteritis).',
    q: { q: 'What is the most frequent cause of in-flight incapacitation of pilots?', a: ['Gastroenteritis', 'Heart attack', 'Stroke', 'Epilepsy'], c: 0, why: 'Stomach and gut trouble is by far the most frequent. It seldom causes sudden collapse, but it can stop a pilot working.' } },
  { t: 'How one germ becomes a billion', s: 'The danger zone', labels: ['Bacteria', 'Toxin'],
    set: { mode: 'tray', temp: 30, heat: -1, t: 0, view: 'all' },
    b: `<p>Someone with a small cut on the hand touched this chicken. Under the lens: <b>Staphylococcus aureus</b>. Each golden ball is one bacterium.</p>
<ul><li>In the warmth they double every <b>20 to 40 minutes</b>. A thousand become a million in a few hours.</li><li>The danger zone is about <b>5 to 60 °C</b>. Colder: they rest. Hotter: they die.</li><li>Pilots eat late and trays wait: on the galley counter, in a warm cockpit, in the crew bag.</li><li>You see, smell and taste <b>nothing</b>.</li></ul>`,
    acts: [['temp:4', 'Fridge, 4 °C'], ['temp:30', 'Warm galley, 30 °C'], ['temp:65', 'Kept hot, 65 °C'], ['view:lens', 'Lens'], ['tab:food', 'Your own temperature']],
    x: 'Bacteria multiply between about 5 and 60 °C, fastest near body temperature. Keep food cold or hot, never lukewarm.',
    q: { q: 'At which temperature do food bacteria multiply fastest?', a: ['About 35 to 40 °C', 'About 4 °C', 'About 70 °C', 'About −18 °C'], c: 0, why: 'They like body temperature. Cold only stops them, heat above about 60 °C kills them.' } },
  { t: 'Heating it up does not save it', s: 'Germs die, the toxin stays', labels: ['Bacteria', 'Toxin'],
    set: { mode: 'tray', temp: 30, heat: 9, t: 7.5, view: 'lens' },
    b: `<p>The tray stood in the warmth for nine hours. Then it goes into the oven. Watch the golden balls and the purple dots.</p>
<ul><li>At 75 °C the bacteria die: they turn <b>grey</b>.</li><li>But some germs, like Staphylococcus, have already made a <b>toxin</b> (purple). It <b>survives heating</b>.</li><li>That is why this kind of food poisoning starts so quickly: the poison is already there and needs no time to grow in you.</li><li>So: when in doubt, throw it out.</li></ul>`,
    acts: [['t:8.9', 'Before the oven'], ['t:9.4', 'After the oven'], ['heat:3', 'Heated after 3 h'], ['heat:9', 'Heated after 9 h']],
    x: 'Infection: living germs multiply in the body, the illness starts after hours to days. Intoxication: a toxin in the food, the illness starts within hours.',
    q: { q: 'Why can food still make you ill after it was heated up well?', a: ['Some toxins of bacteria survive the heat', 'Heat makes the bacteria grow faster', 'Heated food has no vitamins', 'Bacteria cannot be killed by heat'], c: 0, why: 'The bacteria die, but the toxin of Staphylococcus aureus is not destroyed by normal heating.' } },
  { t: 'When does it start?', s: 'From 30 minutes to days', labels: ['Captain', 'First officer'],
    set: { mode: 'meal', germ: 'staph', split: 0, t: 0.8, view: 'crew' },
    b: `<p>The same meal, one hour into an eight-hour flight. Choose the germ and let the time run.</p>
<ul><li><b>Staphylococcus</b> (toxin): <b>30 minutes to 8 hours</b>. The one that hits you in the same flight.</li><li><b>Clostridium perfringens</b>: 6 to 24 hours.</li><li><b>Salmonella</b>: 6 hours to 6 days.</li><li><b>Norovirus</b>: 12 to 48 hours, and it jumps from person to person.</li></ul><p>So what you eat in the hotel <b>the evening before</b> counts as much as the crew meal.</p>`,
    acts: [['germ:staph', 'Staphylococcus'], ['germ:perf', 'Clostridium'], ['germ:salm', 'Salmonella'], ['germ:noro', 'Norovirus'], ['tab:food', 'All start times']],
    x: 'Staphylococcal toxin acts fastest, within hours. Salmonella and norovirus usually after 12 hours or more.',
    q: { q: 'Which food poisoning is most likely to start during the same flight as the meal?', a: ['The toxin of Staphylococcus aureus', 'Salmonella', 'Norovirus', 'Hepatitis A'], c: 0, why: 'It starts after 30 minutes to 8 hours. The others usually need longer, hepatitis A even weeks.' } },
  { t: 'Two pilots, two meals', s: 'Never the same dish', labels: ['Captain', 'First officer'],
    set: { mode: 'meal', germ: 'staph', split: 1, t: 0.8, view: 'crew' },
    b: `<p>The chicken is bad. With one dish for both, both pilots are ill four hours into the flight. With <b>two different dishes</b> one of them can still fly.</p>
<ul><li>Eat <b>different meals</b>, and leave some time between them. That also holds for the meal before the flight.</li><li>The operations manual (part A, chapter 6) contains the meal precautions of your operator.</li><li>Be careful with the classics: shellfish, raw meat and fish, eggs, cream, mayonnaise, salad, ice cream.</li><li>One of you is ill: the other takes over, calls for help from the cabin, tells ATC and lands at a suitable aerodrome.</li></ul>`,
    acts: [['split:1', 'Different meals'], ['split:0', 'Same meal'], ['t:4.6', 'Four and a half hours in']],
    x: 'Captain and first officer should eat different meals, at different times, before and during the flight.',
    q: { q: 'Why should the two pilots eat different meals?', a: ['So that one bad dish cannot put both out of action', 'To save weight', 'Because of allergies', 'So that both are hungry at different times'], c: 0, why: 'Food poisoning hits everyone who ate the dish. With two dishes one pilot stays fit.' } },
  { t: 'Water, ice and clean hands', s: 'On layover', labels: ['Stomach', 'Kidneys'],
    set: { mode: 'route', route: 'swallow', view: 'all' },
    b: `<p>In many places tap water carries germs. They travel from hand to mouth, in water and on food washed in it.</p>
<ul><li>Drink from <b>sealed bottles</b> or boiled water. No <b>ice cubes</b>. Use bottled water for your teeth too.</li><li>Food: <b>boil it, cook it, peel it or leave it</b>.</li><li><b>Wash your hands</b> with soap before eating and after the toilet. Against norovirus alcohol gel works poorly.</li><li><b>Hepatitis A</b> comes this way: tired, no appetite, yellow eyes, <b>14 to 28 days</b> later, and unfit for weeks. There is a vaccine.</li><li><b>Cholera</b> and <b>typhoid</b> take the same way.</li><li>Diarrhoea: drink a lot, with salt and sugar (rehydration solution). Blood or fever: see a doctor.</li></ul>`,
    acts: [['view:gut', 'Stomach'], ['view:all', 'Whole body']],
    x: 'Hepatitis A, cholera and typhoid spread through contaminated food and water. Hepatitis B and HIV spread through blood and sexual contact.',
    q: { q: 'How is hepatitis A mainly transmitted?', a: ['Through contaminated food and water', 'By mosquito bites', 'Through the air in the cabin', 'Through dry skin'], c: 0, why: 'It spreads through food, water and dirty hands. Hepatitis B spreads through blood and sexual contact.' } },

  { g: 'Tropical diseases' },
  { t: 'The malaria mosquito', s: 'Anopheles bites at night', labels: ['Anopheles', 'Blood vessel'],
    set: { mode: 'mos', hour: 23, view: 'ano' },
    b: `<p>Malaria comes from a parasite, <b>Plasmodium</b>. It travels in the saliva of the female <b>Anopheles</b> mosquito.</p>
<ul><li>You know her by her position: head down, the back end <b>up at an angle</b>, spotted wings.</li><li>She bites between <b>dusk and dawn</b>. Turn the clock and see when she comes.</li><li>In the evening: long sleeves and trousers, repellent (for example DEET or icaridin) on bare skin.</li><li>At night: a room with air conditioning or screens, a treated <b>mosquito net</b>.</li></ul>`,
    acts: [['hour:23', '11 at night'], ['hour:19', '7 in the evening'], ['hour:12', 'Noon'], ['view:bite', 'In the skin'], ['tab:trop', 'Clock']],
    x: 'Malaria: parasite (Plasmodium), carried by the Anopheles mosquito, bites from dusk to dawn. Best protection: do not get bitten, plus tablets where recommended.',
    q: { q: 'When does the malaria mosquito mostly bite?', a: ['From dusk to dawn', 'Around noon', 'Only in the morning', 'Only in the rain'], c: 0, why: 'Anopheles is active in the evening and at night. That makes nets and screens so effective.' } },
  { t: 'Ill when you are back home', s: 'Malaria in the red cells', labels: ['Red cell with parasite'],
    set: { mode: 'mal', treat: 0, t: 0, view: 'all' },
    b: `<p>Day 0: one bite on a two-day layover. Then <b>nothing</b>. The parasites grow unseen in the liver. Let the days pass.</p>
<ul><li>After about <b>10 to 15 days</b> they are in the blood. They multiply in the red cells and burst them, all at the same time.</li><li>Each burst brings a wave of <b>fever, chills and headache</b>. It feels like flu.</li><li>You are at home by then and nobody thinks of the tropics. <b>Tell the doctor where you have been.</b></li><li>The severe form (falciparum) can kill within <b>24 hours</b> after the first symptoms if it is not treated.</li></ul>`,
    acts: [['t:0', 'The bite'], ['t:6', 'Day 6'], ['t:14', 'Day 14: fever'], ['treat:1', 'Treated from day 13'], ['view:cell', 'Close to the cells']],
    x: 'Incubation usually 10 to 15 days, sometimes months. Any fever after a stay in the tropics is malaria until proven otherwise.',
    q: { q: 'Twelve days after a layover in West Africa you get a high fever. What do you do?', a: ['See a doctor at once and mention the layover', 'Take aspirin and go on duty', 'Wait a week, it is probably flu', 'Drink more water and rest until the next flight'], c: 0, why: 'It fits malaria exactly. Falciparum malaria can become deadly within a day.' } },
  { t: 'Yellow fever and dengue', s: 'Aedes bites by day', labels: ['Aedes', 'Blood vessel'],
    set: { mode: 'mos', hour: 17, view: 'aed' },
    b: `<p>This one is black with <b>white bands</b> on the legs, and it sits <b>flat</b> on the skin: <b>Aedes</b>. It carries viruses and bites in the <b>daytime</b>, so a net at night is not enough.</p>
<ul><li><b>Yellow fever</b>: fever, later bleeding and yellow skin. Starts after 3 to 6 days. There is a <b>vaccine</b>: one dose protects for life, but it needs about <b>10 days</b> to work.</li><li>Some countries let you in only with the entry in the yellow <b>vaccination certificate</b>.</li><li><b>Dengue</b>: high fever, headache, pain behind the eyes, in muscles and joints. Starts after 4 to 10 days. No <b>aspirin or ibuprofen</b>: they raise the risk of bleeding.</li></ul>`,
    acts: [['hour:8', '8 in the morning'], ['hour:17', '5 in the afternoon'], ['hour:23', '11 at night'], ['view:both', 'Both mosquitoes']],
    x: 'Yellow fever: virus, Aedes mosquito, vaccine valid from 10 days after the injection, for life. Dengue: same mosquito, daytime.',
    q: { q: 'When does a yellow fever vaccination become valid for travel?', a: ['10 days after the injection', 'At once', '24 hours after the injection', '6 months after the injection'], c: 0, why: 'The body needs time to build protection. Since 2016 the certificate is then valid for life.' } },
  { t: 'Where the risk is', s: 'The belt around the equator', labels: [],
    set: { mode: 'globe', map: 'mal', view: 'africa' },
    b: `<p>Coloured countries have malaria or yellow fever, at least in part of the country. Turn the globe.</p>
<ul><li><b>Malaria</b>: about <b>94 % of all cases</b> are in Africa. Parts of South Asia, South-East Asia and Latin America are affected too.</li><li><b>Yellow fever</b>: tropical Africa and South America. <b>Not in Asia</b>, which is why countries there check the certificate so strictly.</li><li>The risk changes with season, altitude and region, and cities are often safer than the countryside.</li><li>Check your roster early: a travel clinic or your company doctor gives the current advice for each destination.</li></ul>`,
    acts: [['map:mal', 'Malaria'], ['map:yf', 'Yellow fever'], ['view:africa', 'Africa'], ['view:america', 'Americas'], ['view:asia', 'Asia']],
    x: 'Malaria is the most important tropical disease for crews. Yellow fever occurs in Africa and South America, not in Asia.',
    q: { q: 'On which continent does yellow fever NOT occur?', a: ['Asia', 'Africa', 'South America', 'It occurs on all three'], c: 0, why: 'The mosquito lives in Asia, but the virus has not spread there. Vaccination rules are meant to keep it that way.' } },
  { t: 'Protected on every layover', s: 'Before, during and after', labels: ['Anopheles', 'Aedes'],
    set: { mode: 'mos', hour: 18.7, view: 'both' },
    b: `<p>At dusk both can be about. A few habits cover nearly everything.</p>
<ul><li><b>Before</b>: vaccinations up to date (yellow fever, hepatitis A and B, typhoid, tetanus). Malaria tablets if the doctor advises them.</li><li>Try new tablets <b>on days off</b>. Some malaria medicines, such as <b>mefloquine</b>, can cause dizziness and mental effects and are not suitable for pilots. Ask your AME.</li><li><b>During</b>: repellent, long clothes, net, safe food and water. Condoms protect against HIV and hepatitis B.</li><li><b>After</b>: keep taking malaria tablets as long as prescribed. Fever within the next <b>months</b>: doctor, and say where you were.</li><li>Do not touch strange dogs, cats or monkeys: <b>rabies</b> is almost always deadly once it breaks out.</li></ul>`,
    acts: [['hour:18.7', 'Dusk'], ['hour:12', 'Noon'], ['hour:1', 'Night'], ['view:both', 'Both mosquitoes']],
    x: 'Prevention: hygiene, clean food and water, protection against bites, vaccination, medicines on medical advice only.',
    q: { q: 'A doctor on holiday gives you malaria tablets that you have never taken. What is right?', a: ['Ask your AME whether they are allowed for flying, and try them on days off', 'Take them for the first time on the day of the flight', 'Take half the dose', 'Take them only once you have a fever'], c: 0, why: 'Some malaria medicines affect balance and mind. An AME knows which are acceptable for flight crew.' } },

  { g: 'Toxic hazards' },
  { t: 'Four ways into the body', s: 'Lungs, skin, eyes, mouth', labels: ['Lungs', 'Eyes', 'Skin', 'Stomach', 'Kidneys'],
    set: { mode: 'route', route: 'breathe', view: 'all' },
    b: `<p>An aircraft is full of useful things that do not belong in people. What counts is how they get in.</p>
<ul><li><b>Breathed in</b>: the fastest way. Vapour, mist, smoke and gas go from the lungs into the blood within seconds.</li><li><b>Skin</b>: fuel, solvents and hydraulic fluid irritate the skin, and some pass through it.</li><li><b>Eyes</b>: a splash can blind you at the worst moment.</li><li><b>Swallowed</b>: usually from dirty hands when eating.</li></ul><p>Typical first signs: smell, burning eyes, cough, <b>headache, dizziness, sickness</b>, poor judgement. If two people feel it at once, think of a poison.</p>`,
    acts: [['route:breathe', 'Breathed in'], ['route:skin', 'Skin'], ['route:eyes', 'Eyes'], ['route:swallow', 'Swallowed']],
    x: 'Breathing in is the most important way in the cockpit. First measure: get away from the source or go on 100 % oxygen, and bring in fresh air.',
    q: { q: 'Which is usually the fastest way for a poison to reach the blood in the cockpit?', a: ['Through the lungs', 'Through the skin of the hands', 'Through the stomach', 'Through the ears'], c: 0, why: 'The lungs have a huge, thin surface. Gas and vapour pass into the blood within seconds.' } },
  { t: 'Where the poisons sit', s: 'Fuel, hydraulics, oil', labels: ['Hydraulic fluid', 'Jet fuel', 'Hot engine oil'],
    set: { mode: 'ac', spot: 'hyd', view: 'spot' },
    b: `<p>An A321neo with a glass skin. Each dot is a substance that harms people when it leaks. Start with the fluids.</p>
<ul><li><b>Hydraulic fluid</b> (phosphate ester, purple): irritates the <b>skin</b> and burns in the <b>eyes</b>. Under 3,000 psi a pinhole leak sprays a mist you hardly see. Never search for it with your hand.</li><li><b>Fuel</b>: the vapour makes you dizzy and drowsy. Soaked clothes damage the skin and burn easily.</li><li><b>Engine oil</b>: with a worn seal, hot oil vapour can enter the bleed air and so the cabin. Often noticed as a smell of <b>old socks</b>.</li></ul>`,
    acts: [['spot:hyd', 'Hydraulic fluid'], ['spot:fuel', 'Jet fuel'], ['spot:oil', 'Engine oil'], ['view:all', 'Whole aircraft'], ['tab:tox', 'All nine']],
    x: 'Hydraulic fluid: irritation of skin and eyes, rinse with water. Fuel vapour: headache, dizziness. Oil in the bleed air: fume event.',
    q: { q: 'Hydraulic fluid has splashed into a mechanic\'s eyes. What comes first?', a: ['Rinse with plenty of water and get medical help', 'Rub the eyes with a cloth', 'Wait until it stops burning', 'Put a bandage on and carry on'], c: 0, why: 'Long rinsing with water thins and removes the fluid. Then a doctor must look at it.' } },
  { t: 'De-icing fluid and ozone', s: 'Poison that comes with the air', labels: ['De-icing fluid', 'Ozone'],
    set: { mode: 'ac', spot: 'ice', view: 'spot' },
    b: `<p>Both are outside the aircraft, and both come in with the <b>air supply</b>.</p>
<ul><li><b>De-icing fluid</b> contains <b>glycol</b>. Swallowed, ethylene glycol damages the <b>kidneys</b> and can kill; propylene glycol is much less poisonous. The mist irritates and smells sweet. Bleed air and packs are <b>off</b> while the aircraft is sprayed.</li><li><b>Ozone</b> is formed high up in the stratosphere. Near and above the tropopause it reaches the cabin: dry throat, <b>cough</b>, chest pain, burning eyes, headache.</li><li>Limits (CS-25.832): never above <b>0.25 ppm</b> above FL320, and not more than <b>0.1 ppm</b> on average over three hours above FL270.</li><li>Heat and <b>catalytic converters</b> turn most of it back into oxygen.</li></ul>`,
    acts: [['spot:ice', 'De-icing fluid'], ['spot:o3', 'Ozone'], ['view:all', 'Whole aircraft']],
    x: 'Ozone: irritates airways and eyes, more of it at high altitude and high latitude, broken down by catalytic converters and heat.',
    q: { q: 'Which symptoms does too much ozone in the cabin cause?', a: ['Cough, dry throat and burning eyes', 'Ear pain in the descent', 'Joint pain', 'Itching between the toes'], c: 0, why: 'Ozone is a strongly irritating gas. It attacks the airways and the eyes.' } },
  { t: 'Batteries, plastics, extinguishers', s: 'Fire makes the poison', labels: ['Lithium battery', 'Burning plastic and foam', 'Extinguishing agent'],
    set: { mode: 'ac', spot: 'bat', view: 'spot' },
    b: `<p>In a cabin fire most people are not killed by the flames but by the <b>smoke</b>.</p>
<ul><li><b>Seat foam, plastics and insulation</b> give off <b>carbon monoxide</b> and <b>hydrogen cyanide</b>. Both stop the body using oxygen. Hydrogen chloride burns eyes and lungs.</li><li><b>Lithium batteries</b> in thermal runaway give off flammable and corrosive gas. Fight the flames with halon or water, then <b>cool with plenty of water</b>. No ice, no blanket over it, do not pick it up.</li><li><b>Extinguishing agent</b> in a small space can make you dizzy. In the cockpit: masks first, then ventilate.</li><li><b>Lead-acid and nickel batteries</b> contain acid or lye that eats skin and metal.</li></ul>`,
    acts: [['spot:bat', 'Lithium battery'], ['spot:foam', 'Foam and plastic'], ['spot:hal', 'Extinguisher'], ['view:all', 'Whole aircraft']],
    x: 'Burning cabin material gives off carbon monoxide and hydrogen cyanide. Lithium battery: put out the flames, then cool with water.',
    q: { q: 'The flames on a passenger\'s phone are out. What next?', a: ['Pour plenty of water over it to cool it', 'Cover it with a blanket', 'Put it on ice', 'Put it back in the bag'], c: 0, why: 'The next cells can still catch fire. Only cooling stops the chain. Ice and blankets hold the heat in.' } },
  { t: 'Mercury eats the aircraft', s: 'A broken thermometer', labels: ['Mercury', 'Aluminium oxide', 'Crack'],
    set: { mode: 'merc', load: 0, t: 0, view: 'all' },
    b: `<p>A thermometer broke in the hold. Mercury is dangerous <b>twice</b>. Let the hours pass.</p>
<ul><li><b>For people</b>: it evaporates at room temperature. The vapour has <b>no smell</b> and harms the <b>nervous system</b>: headache, trembling, poor coordination.</li><li><b>For the aircraft</b>: where the oxide skin is scratched it forms an <b>amalgam</b> with the aluminium. White oxide needles grow, and the mercury is free again for more.</li><li>High-strength alloys become <b>brittle</b> and can crack under a small load. Switch on the load.</li><li>So it is <b>dangerous goods</b>. Do not sweep, do <b>not vacuum</b>. Close off the area and call maintenance: the aircraft must be inspected.</li></ul>`,
    acts: [['t:3', '3 hours'], ['t:20', '20 hours'], ['t:47', '2 days'], ['load:1', 'Put load on it'], ['load:0', 'No load'], ['view:near', 'Close up']],
    x: 'Mercury: toxic vapour, and it corrodes aluminium and makes it brittle. A spill in an aircraft means an inspection of the structure.',
    q: { q: 'Why is spilled mercury so dangerous for an aircraft?', a: ['It attacks aluminium and makes it brittle', 'It explodes on contact with air', 'It freezes the control cables', 'It dissolves the windows'], c: 0, why: 'Mercury forms an amalgam with aluminium. The metal corrodes and can crack under load.' } },
  { t: 'Fumes in the cockpit', s: 'Masks first, then think', labels: ['Captain', 'First officer'],
    set: { mode: 'fumes', mask: 1, t: 0, view: 'crew' },
    b: `<p>A strange smell, then haze. Watch both versions to the end.</p>
<ol><li><b>Oxygen masks on, 100 %</b>, with emergency pressure if there is smoke. <b>Goggles</b> or full-face mask.</li><li><b>Communicate</b>: with each other over the mask microphone, then with ATC and the cabin crew.</li><li><b>Smoke and fumes checklist</b>: find the source, shut it off, clear the air.</li><li><b>Divert and land</b>. A hidden fire can leave you only 15 to 20 minutes.</li></ol><p>The trap: poor judgement is itself a symptom. Whoever waits to see if it gets worse may no longer notice.</p>`,
    acts: [['mask:1', 'Masks on at once'], ['mask:0', 'Nobody reacts'], ['t:8', 'First haze'], ['t:50', '50 seconds']],
    x: 'Smoke or fumes: oxygen masks on, 100 %, establish crew communication, then checklist. When in doubt, act.',
    q: { q: 'You notice a strong smell of oil and your eyes burn. What is the first action?', a: ['Oxygen masks on, 100 %', 'Look for the source in the manual', 'Call the cabin crew to ask about the smell', 'Reduce the thrust'], c: 0, why: 'First protect the people who fly the aircraft. Everything else can only be done by a crew that can think.' } },
];
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'gesundheit', open: openLesson, act, isActive }); }
function openLesson(k) {
  const s = LESSONS.filter(x => x.t)[k].set; S.play = !s.still && s.mode !== 'mos'; S.site = 'all'; S.src = s.src || 'dive';
  for (const q of ['D', 'bt', 'W', 'A', 'H', 'pre', 'site', 'temp', 'heat', 'germ', 'map', 'spot', 'route']) if (s[q] !== undefined) S[q] = s[q];
  for (const [q, z] of [['slow', 'slow'], ['split', 'split'], ['treat', 'treat'], ['mask', 'mask'], ['load', 'load']]) if (s[q] !== undefined) S[z] = !!s[q];
  setMode(s.mode, s.hour !== undefined ? s.hour : s.t || 0, s.view); syncUi();
}
