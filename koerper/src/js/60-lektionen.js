// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Teil, Fall, Zeit und Ansicht ein.
// Inhalt nach den EASA-Lernzielen 040 (Human Performance and Limitations): Kreislauf, Gesundheit, Kohlenmonoxid, Gehör,
// Druck im Mittelohr und Beschleunigungen. Hypoxie durch Höhe und Tieftauchen stehen in druckkabine/.
const LESSONS = [
  { g: 'Heart and circulation' },
  { t: 'Two circuits, one heart', s: 'Lungs and body', labels: ['Lungs', 'Brain', 'Heart'],
    set: { mode: 'body', body: 'rest', view: 'all' },
    b: `<p>Blood runs through two circuits, one after the other. <b>Red</b> blood carries oxygen, <b>blue</b> blood has given it away. In truth both are red: one bright, one dark.</p>
<ul><li><b>Pulmonary circuit</b>: from the right side of the heart to the <b>lungs</b> and back. The blood takes up oxygen and gives off carbon dioxide.</li><li><b>Systemic circuit</b>: from the left side to brain, organs and muscles and back.</li><li><b>Arteries</b> lead away from the heart, <b>veins</b> lead back to it. Gases and nutrients are exchanged only in the finest vessels, the <b>capillaries</b>.</li><li>The pulmonary artery is the exception to the colour rule: it is an artery, but it carries blood low in oxygen.</li></ul>`,
    acts: [['view:lungs', 'Lungs'], ['view:head', 'Brain'], ['view:all', 'Whole body']],
    x: 'Arteries carry blood away from the heart, veins towards it. The pulmonary artery is the only artery (in adults) carrying oxygen-poor blood. Exchange takes place in the capillaries.',
    q: { q: 'What does the pulmonary artery carry?', a: ['Oxygen-poor blood from the heart to the lungs', 'Oxygen-rich blood from the lungs to the heart', 'Oxygen-rich blood from the heart to the body', 'Oxygen-poor blood from the body to the heart'], c: 0, why: 'It is an artery because it leads away from the heart, but its blood has not yet been to the lungs.' } },
  { t: 'Four chambers, four valves', s: 'The heart cut open', labels: ['Left ventricle', 'Right ventricle', 'Left atrium', 'Right atrium'],
    set: { mode: 'heart', view: 'heart', slow: 4 },
    b: `<p>You look at the pilot from the front, so the <b>left</b> side of the heart is on your <b>right</b>. Follow the blood cells: veins, atrium, ventricle, artery.</p>
<ul><li>The <b>atria</b> above collect the blood, the <b>ventricles</b> below pump it out.</li><li>The <b>left ventricle</b> has the thickest wall: it supplies the whole body. The right one only needs to reach the lungs.</li><li>Valves let the blood through in one direction. Between atrium and ventricle: <b>tricuspid</b> on the right, <b>mitral</b> on the left. At the exits: <b>pulmonary</b> and <b>aortic</b> valve.</li><li>The wall between left and right (septum) keeps the two kinds of blood apart.</li></ul>`,
    acts: [['view:valves', 'Look at the valves'], ['view:heart', 'Whole heart'], ['slow:1', 'Real speed'], ['slow:4', 'Slow motion']],
    x: 'Order: vena cava → right atrium → tricuspid valve → right ventricle → pulmonary artery → lungs → pulmonary veins → left atrium → mitral valve → left ventricle → aorta.',
    q: { q: 'Which chamber has the thickest wall?', a: ['The left ventricle', 'The right ventricle', 'The left atrium', 'The right atrium'], c: 0, why: 'It pumps blood through the whole body against the highest pressure.' } },
  { t: 'One heartbeat', s: 'Systole and diastole', labels: ['Mitral valve', 'Aortic valve', 'Left ventricle'],
    set: { mode: 'heart', view: 'heart', slow: 8 },
    b: `<p>One beat in slow motion. In <b>systole</b> the ventricles squeeze, in <b>diastole</b> they relax and fill.</p>
<ul><li>Start of systole: the pressure rises and shuts mitral and tricuspid valve. That is the first heart sound.</li><li>When the pressure in the ventricle passes the pressure in the artery, the exit valves open and the blood shoots out.</li><li>Diastole: the exit valves shut (second sound), the inlet valves open, the ventricles fill. At the end the atria push in the rest.</li><li>The <b>ECG</b> shows the electrical trigger. The heart's own pacemaker, the <b>sinus node</b> in the right atrium, sets the pace without any order from the brain.</li></ul>`,
    acts: [['beat:0.2', 'Systole'], ['beat:0.65', 'Diastole'], ['slow:8', 'Run slowly'], ['tab:heart', 'Pressure and ECG']],
    x: 'Systole = contraction (higher pressure), diastole = relaxation and filling (lower pressure). The coronary arteries are supplied mainly in diastole.',
    q: { q: 'What happens during diastole?', a: ['The ventricles relax and fill with blood', 'The ventricles contract', 'The aortic valve opens', 'Blood is pushed into the pulmonary artery'], c: 0, why: 'Diastole is the resting and filling phase; blood is pushed out in systole.' } },
  { t: 'Cardiac output', s: 'Heart rate × stroke volume',
    set: { mode: 'body', body: 'rest', view: 'all' },
    b: `<p>The amount of blood the heart pumps in a minute is the <b>cardiac output</b>: at rest about 70 beats × 70 ml = <b>5 litres</b>. That is all the blood you have, once round every minute.</p>
<ul><li><b>Running</b>: the pulse and the stroke volume rise and the vessels in the muscles open. The output goes up to 15 litres and more.</li><li><b>Stress</b>: adrenaline speeds up the heart, although the muscles do no work.</li><li>A trained heart is larger, pumps more per beat and beats more slowly at rest.</li><li>Hypoxia and heat also speed up the pulse.</li></ul>`,
    acts: [['body:rest', 'At rest'], ['body:run', 'Running'], ['body:stress', 'Stress'], ['tab:heart', 'Set your own values']],
    x: 'Cardiac output = heart rate × stroke volume ≈ 70 /min × 70 ml ≈ 5 l/min at rest. An adult has about 5 to 6 litres of blood.',
    q: { q: 'The heart beats 80 times a minute and pumps 75 ml with each beat. What is the cardiac output?', a: ['6.0 l/min', '5.0 l/min', '1.1 l/min', '9.4 l/min'], c: 0, why: '80 × 75 ml = 6,000 ml = 6.0 litres per minute.' } },
  { t: 'Blood pressure', s: '120 over 80',
    set: { mode: 'body', body: 'rest', view: 'all', tab: '' },
    b: `<p>Blood pressure is given as two numbers in mmHg: <b>systolic</b> (peak of the beat) over <b>diastolic</b> (between beats). A healthy value is about <b>120/80</b>, measured at the upper arm because it is level with the heart.</p>
<ul><li><b>High pressure (hypertension)</b> has often no symptoms, but it is the main risk factor for a <b>stroke</b> and damages heart, eyes and kidneys.</li><li>Part-MED: a pilot is <b>unfit</b> if the pressure is consistently above <b>160 systolic or 95 diastolic</b>, with or without treatment.</li><li><b>Low pressure</b> gives less reserve against fainting and G-forces.</li><li><b>Pressoreceptors</b> in the neck arteries (carotid sinus) and the aorta measure it and correct heart rate and vessel width within seconds.</li></ul>`,
    acts: [['body:rest', 'Normal'], ['body:high', 'High'], ['body:faint', 'Too low'], ['tab:heart', 'Vessel resistance']],
    x: 'Normal about 120/80 mmHg. Limit for medical fitness: 160/95. Pressure rises with cardiac output and with the resistance of the vessels. Hypertension is the main risk factor for stroke.',
    q: { q: 'Above which blood pressure, measured consistently, is a pilot assessed as unfit under Part-MED?', a: ['160 systolic or 95 diastolic', '140 systolic or 80 diastolic', '180 systolic or 110 diastolic', '120 systolic or 80 diastolic'], c: 0, why: 'MED.B.010 gives 160 mmHg systolic or 95 mmHg diastolic, with or without treatment.' } },
  { t: 'Fainting and blood clots', s: 'Standing up, sitting long',
    set: { mode: 'body', body: 'faint', view: 'all' },
    b: `<p>Blood is heavy. When it stays in the legs, too little comes back to the heart, the pressure drops and the brain runs short. The person <b>faints</b>.</p>
<ul><li>Typical triggers: standing up quickly, standing still for long, heat, dehydration, pain, fear, an empty stomach.</li><li>First aid: <b>lie flat, legs up</b>. The blood flows back and the person wakes within a minute or so.</li><li>Sitting still for hours on a long flight slows the flow in the leg veins. A clot can form (<b>deep vein thrombosis</b>) and travel to the lungs, which is life-threatening.</li><li>Prevention: move the feet, walk, drink water, compression stockings for people at risk.</li></ul>`,
    acts: [['view:legs', 'Legs'], ['view:head', 'Brain'], ['body:rest', 'Normal again']],
    x: 'Fainting (vasovagal or orthostatic) = sudden drop of blood supply to the brain. Deep vein thrombosis: long immobility, dehydration; danger of pulmonary embolism.',
    q: { q: 'A cabin crew member faints. What helps first?', a: ['Lay the person flat and raise the legs', 'Sit the person upright', 'Give coffee', 'Make the person breathe quickly'], c: 0, why: 'Flat with raised legs, the blood flows back to heart and brain without having to climb.' } },

  { g: 'Healthy heart' },
  { t: 'Coronary arteries: angina', s: 'The heart feeds itself first', labels: ['Coronary artery', 'Narrowing'],
    set: { mode: 'coro', nar: 0, effort: 0, view: 'coro' },
    b: `<p>The heart muscle does not live on the blood inside its chambers. It has its own supply: the <b>coronary arteries</b> on its surface.</p>
<ul><li>Fat, cholesterol and calcium settle in the wall over years. The artery gets narrower (<b>arteriosclerosis</b>).</li><li>Flow falls with the <b>fourth power</b> of the radius. At rest the narrow vessel may still be enough. On <b>effort</b> the muscle needs three times as much and runs short of oxygen: the dark area.</li><li>That is <b>angina pectoris</b>: pain or pressure behind the breastbone, often into the left arm, neck or jaw. It eases with rest.</li></ul>`,
    acts: [['cor:0.6:0', '60 % narrower, at rest'], ['cor:0.6:1', 'The same, on effort'], ['cor:0:1', 'Healthy, on effort'], ['tab:heart', 'Set the narrowing']],
    x: 'Angina pectoris: the coronary arteries deliver too little oxygen to the heart muscle, typically on effort. It is reversible with rest. A history of angina means a specialist assessment before any medical.',
    q: { q: 'What causes angina pectoris?', a: ['Narrowed coronary arteries deliver too little oxygen to the heart muscle', 'Too little blood in the chambers of the heart', 'A blood clot in the leg', 'Too much oxygen in the blood'], c: 0, why: 'The heart muscle is supplied by the coronary arteries. When they are narrowed, the supply is not enough on effort.' } },
  { t: 'Heart attack', s: 'The artery is blocked', labels: ['Coronary artery', 'Dead muscle'],
    set: { mode: 'coro', nar: 1, effort: 0, view: 'coro' },
    b: `<p>A plaque tears, a clot forms and shuts the artery. The muscle behind it gets no blood and <b>dies</b>: a <b>heart attack</b> (myocardial infarction).</p>
<ul><li>Severe, crushing chest pain that does <b>not</b> ease with rest, often into the left arm or jaw; pale, cold sweat, fear of death. Sometimes only sickness or breathlessness.</li><li>Dead muscle does not grow back. Every minute counts.</li><li>Heart disease is one of the main medical reasons why professional pilots lose their licence, and a cause of <b>sudden incapacitation</b> in flight.</li></ul>`,
    acts: [['cor:0.6:1', 'Before: angina'], ['cor:1:0', 'Blocked'], ['view:coro2', 'Close to the clot']],
    x: 'Myocardial infarction: complete blockage of a coronary artery, permanent damage. Angina: reversible shortage.',
    q: { q: 'What is the difference between angina and a heart attack?', a: ['In a heart attack the muscle dies because the artery is blocked', 'Angina always comes with loss of consciousness', 'A heart attack eases with rest', 'There is none'], c: 0, why: 'Angina is a temporary shortage. In a heart attack part of the muscle dies for good.' } },
  { t: 'Risk factors you can change', s: 'And three you cannot',
    set: { mode: 'coro', nar: 0.35, effort: 0, view: 'coro' },
    b: `<p>Coronary disease grows quietly over decades. Most of what drives it is in your hands.</p>
<ul><li><b>Not in your hands</b>: family history, age, sex.</li><li><b>In your hands</b>: <b>smoking</b>, <b>high blood pressure</b>, high <b>cholesterol</b>, lack of exercise, overweight, diabetes, long-lasting stress.</li><li><b>Exercise</b>: regular sport that clearly raises the pulse. The usual exam answer is to <b>double the resting pulse for at least 20 minutes, three times a week</b>.</li><li><b>Body mass index</b> = mass in kg ÷ (height in m)². Normal is 18.5 to 25, overweight above 25, obese from 30.</li></ul>`,
    acts: [['cor:0:0', 'Healthy artery'], ['cor:0.35:0', 'After years'], ['cor:0.7:1', 'Later, on effort'], ['tab:heart', 'Your BMI']],
    x: 'BMI = kg ÷ m². Example: 81 kg, 1.80 m → 81 ÷ 3.24 = 25. Main risk factors for coronary disease: family history, smoking, high blood pressure, high cholesterol, lack of exercise, obesity, diabetes, stress.',
    q: { q: 'A pilot is 1.75 m tall and weighs 95 kg. What is the BMI?', a: ['31, obese', '27, overweight', '24, normal', '54, obese'], c: 0, why: '95 ÷ (1.75 × 1.75) = 95 ÷ 3.06 = 31. From 30 it counts as obese.' } },

  { g: 'Blood and oxygen' },
  { t: 'What is in the blood', s: 'Red, white, platelets, plasma', labels: ['Red cell', 'White cell', 'Platelet', 'Plasma'],
    set: { mode: 'blood', blood: 'normal', view: 'all' },
    b: `<p>A vessel cut open. More than half of the blood is <b>plasma</b>: water with proteins, salts, sugar and dissolved carbon dioxide. The rest is cells.</p>
<ul><li><b>Red cells</b> carry oxygen. They are full of <b>haemoglobin</b>, which contains iron, and are made in the bone marrow.</li><li><b>White cells</b> fight infection. They are larger and far fewer.</li><li><b>Platelets</b> make the blood clot at a wound.</li><li>Almost all oxygen travels on haemoglobin, only about 2 % is dissolved in the plasma. <b>Carbon dioxide</b> travels mostly dissolved in the plasma as bicarbonate, and controls the breathing.</li></ul>`,
    acts: [['view:cell', 'Close to a red cell'], ['view:all', 'Vessel']],
    x: 'Red cells: oxygen. White cells: defence. Platelets: clotting. The breathing rate is controlled mainly by the carbon dioxide level in the blood.',
    q: { q: 'Which part of the blood carries nearly all the oxygen?', a: ['Haemoglobin in the red cells', 'Plasma', 'Platelets', 'White cells'], c: 0, why: 'About 98 % of the oxygen is bound to haemoglobin, only a little is dissolved in the plasma.' } },
  { t: 'Haemoglobin and altitude', s: 'Why the first 10,000 ft cost little', labels: ['Red cell'],
    set: { mode: 'blood', blood: 'alt', ft: 10000, view: 'cell' },
    b: `<p>White dots are oxygen, dark dots are empty places. The higher the cabin, the lower the pressure that pushes oxygen onto the haemoglobin.</p>
<ul><li>At sea level about <b>97 %</b> of the places are taken.</li><li>The curve is flat at the top: at 8,000 ft still about 90 %. Above 10,000 ft it gets <b>steep</b>, and each further thousand feet costs a lot.</li><li>Blood low in oxygen is darker. From a distance you see it as <b>blue lips and nails</b> (cyanosis).</li><li>Altitude hypoxia and its symptoms are covered in the model Pressurisation, Oxygen &amp; Hypoxia.</li></ul>`,
    acts: [['ft:0', 'Sea level'], ['ft:8000', '8,000 ft'], ['ft:15000', '15,000 ft'], ['tab:blood', 'The curve']],
    x: 'The oxygen dissociation curve is S-shaped: flat at the top (reserve up to about 10,000 ft), then steep. Saturation about 97 % at sea level and about 90 % at 8,000 to 10,000 ft.',
    q: { q: 'Why does the oxygen saturation fall only slightly up to 10,000 ft?', a: ['The dissociation curve of haemoglobin is flat in this range', 'The oxygen percentage of the air rises with altitude', 'The body makes new red cells within minutes', 'The partial pressure of oxygen stays constant'], c: 0, why: 'The partial pressure does fall, but on the flat part of the curve haemoglobin still fills up almost completely.' } },
  { t: 'Carbon monoxide', s: 'Black dots that do not let go', labels: ['Red cell'],
    set: { mode: 'blood', blood: 'co', t: 0, view: 'cell' },
    b: `<p>In a Cessna 172 the cabin heat is fresh air warmed around the <b>exhaust muffler</b>. A crack lets exhaust gas in, and with it <b>carbon monoxide</b> (CO). You cannot see or smell the CO itself.</p>
<ul><li>CO binds to haemoglobin <b>more than 200 times</b> more strongly than oxygen and blocks its places (black dots).</li><li>Haemoglobin also holds on to the remaining oxygen more tightly and gives less of it to the tissue.</li><li>Symptoms: <b>headache</b>, tiredness, dizziness, poor judgement, then sickness, muscle weakness, unconsciousness. The skin stays <b>pink to cherry red</b>, not blue.</li><li>Do: <b>heater off, fresh air in, oxygen if you have it, land as soon as possible</b>. In fresh air it takes <b>hours</b> to leave the blood.</li></ul>`,
    acts: [['t:0', 'Leak starts'], ['t:3600', 'After 1 h: heater off'], ['ox:0', 'Then fresh air'], ['ox:1', 'Then 100 % oxygen']],
    x: 'CO: colourless, odourless, affinity to haemoglobin about 210–250 times that of oxygen. Countermeasures: heater off, fresh air, oxygen, land. Recovery takes hours. The effect adds to altitude hypoxia.',
    q: { q: 'You suspect carbon monoxide in the cockpit of a single-engine piston aircraft. What do you do first?', a: ['Switch off the cabin heat and open the fresh air vents', 'Climb to a higher level', 'Turn the cabin heat to full to dry the air', 'Breathe faster'], c: 0, why: 'The exhaust gas enters through the cabin heat. Shut it off, bring in fresh air, use oxygen and land as soon as possible.' } },
  { t: 'Smoking: already at altitude', s: 'CO at sea level', labels: ['Red cell'],
    set: { mode: 'blood', blood: 'smoke', view: 'cell' },
    b: `<p>Cigarette smoke contains carbon monoxide too. A heavy smoker always has <b>5 to 10 %</b> of the haemoglobin blocked.</p>
<ul><li>The blood of a smoker at sea level carries as little oxygen as that of a non-smoker several thousand feet higher. The values card shows how high, for this model.</li><li>Climb with the smoker: at the same cabin altitude the smoker is always «higher» and shows hypoxia earlier.</li><li>The first thing to suffer is <b>night vision</b>.</li><li><b>Nicotine</b> narrows the vessels and raises pulse and blood pressure. Tar damages the lungs and causes cancer.</li></ul>`,
    acts: [['smo:0', 'Smoker, sea level'], ['smo:8000', 'Smoker, 8,000 ft'], ['blood:normal', 'Non-smoker'], ['tab:blood', 'Set CO and altitude']],
    x: 'Smoking lowers altitude tolerance: carbon monoxide occupies haemoglobin. Exam answers usually give a smoker a physiological altitude of 4,000 to 5,000 ft at sea level, others up to 8,000 ft.',
    q: { q: 'Why does a smoker suffer from hypoxia at a lower altitude than a non-smoker?', a: ['Carbon monoxide blocks part of the haemoglobin', 'Nicotine widens the blood vessels', 'Tar lowers the outside pressure', 'Smokers breathe more slowly'], c: 0, why: 'The blocked haemoglobin cannot carry oxygen, so the blood starts with less of it.' } },
  { t: 'Giving blood and anaemia', s: 'Fewer carriers', labels: ['Red cell'],
    set: { mode: 'blood', blood: 'give', view: 'all' },
    b: `<p>Every red cell is well filled, but there are <b>fewer</b> of them. The blood carries less oxygen although the saturation reads normal.</p>
<ul><li>A blood donation takes about half a litre. The fluid is replaced within about a day, the red cells take <b>weeks</b>.</li><li>Risk: <b>fainting</b> in the hours after, and less altitude tolerance.</li><li>Do not give blood or plasma in the <b>24 hours</b> before a flying duty.</li><li><b>Anaemia</b>: too little haemoglobin, for example from lack of iron or hidden bleeding. Signs are tiredness, pale skin and breathlessness on effort. A pulse oximeter does not show it.</li></ul>`,
    acts: [['blood:normal', 'Before'], ['blood:give', 'After giving blood'], ['hb:8', 'Severe anaemia'], ['tab:blood', 'Set haemoglobin']],
    x: 'No flying duty within 24 hours after giving blood. The pulse oximeter measures the percentage of filled haemoglobin, not the amount: it misses anaemia, and it reads falsely high with carbon monoxide.',
    q: { q: 'How long should you wait between giving blood and a flying duty?', a: ['24 hours', '2 hours', '12 hours', '72 hours'], c: 0, why: 'The usual rule is at least 24 hours, because of the risk of fainting and the lower altitude tolerance.' } },
  { t: 'Four kinds of hypoxia', s: 'One result, four causes', labels: ['Red cell'],
    set: { mode: 'blood', blood: 'alt', ft: 18000, view: 'all' },
    b: `<p><b>Hypoxia</b> means that the tissue gets or uses too little oxygen. The chain can break in four places. Tap each one and look at the cells.</p>
<ul><li><b>Hypoxic</b>: too little oxygen pressure in the lungs. Empty places. Altitude.</li><li><b>Anaemic</b> (hypaemic): the blood cannot carry enough. Few cells or blocked places. Blood loss, carbon monoxide.</li><li><b>Stagnant</b>: the blood carries enough but hardly moves. G-forces, fainting, heart failure, cold fingers.</li><li><b>Histotoxic</b>: the cells of the tissue cannot use the oxygen. Alcohol, cyanide from burning plastics. The blood leaves still full.</li></ul>`,
    acts: [['blood:alt18', 'Hypoxic'], ['blood:give8', 'Anaemic'], ['blood:stag', 'Stagnant'], ['blood:hist', 'Histotoxic']],
    x: 'Hypoxic: altitude. Anaemic: carbon monoxide, blood loss. Stagnant: G-forces, poor circulation. Histotoxic: alcohol, cyanide.',
    q: { q: 'Which kind of hypoxia is caused by high positive G?', a: ['Stagnant hypoxia', 'Hypoxic hypoxia', 'Anaemic hypoxia', 'Histotoxic hypoxia'], c: 0, why: 'The blood is full of oxygen, but it does not reach the head.' } },

  { g: 'Hearing' },
  { t: 'From air to nerve', s: 'Outer, middle and inner ear', labels: ['Eardrum', 'Ossicles', 'Cochlea', 'Ear canal'],
    set: { mode: 'ear', ear: 'hear', f: 500, L: 75, view: 'all', hl: 'ok' },
    b: `<p>Sound is a wave of pressure. Watch the air particles: the dense bands run down the <b>ear canal</b>, although each particle only swings to and fro.</p>
<ul><li><b>Outer ear</b>: pinna and ear canal lead the sound to the <b>eardrum</b>.</li><li><b>Middle ear</b>, filled with air: three small bones, the <b>ossicles</b> (hammer, anvil, stirrup), pass the movement on and strengthen it.</li><li><b>Inner ear</b>, filled with fluid: in the <b>cochlea</b> hair cells turn the movement into nerve signals.</li><li>The auditory nerve carries them to the brain.</li></ul>`,
    acts: [['view:middle', 'Eardrum and ossicles'], ['view:coch', 'Cochlea'], ['view:all', 'Whole ear']],
    x: 'Outer ear: air. Middle ear: air and three ossicles (malleus, incus, stapes). Inner ear: fluid; cochlea for hearing, vestibular system for balance.',
    q: { q: 'What do the ossicles do?', a: ['They pass the vibration from the eardrum to the inner ear', 'They equalise the pressure in the middle ear', 'They turn vibration into nerve signals', 'They sense rotation of the head'], c: 0, why: 'Hammer, anvil and stirrup link the eardrum to the oval window of the cochlea.' } },
  { t: 'High and low tones', s: 'A map in the cochlea', labels: ['High tones', 'Low tones', 'Basilar membrane'],
    set: { mode: 'ear', ear: 'hear', f: 4000, L: 75, view: 'coch', hl: 'ok' },
    b: `<p>The pitch of a tone is its <b>frequency</b> in hertz (vibrations per second). Each frequency makes the <b>basilar membrane</b> swing most at one place.</p>
<ul><li><b>High tones</b> peak at the entrance of the cochlea, <b>low tones</b> at the tip.</li><li>A healthy young ear hears from <b>20 Hz to 20,000 Hz</b>. It is most sensitive between about 750 and 3,000 Hz, where speech lies.</li><li>Speech uses roughly 300 to 3,000 Hz. Radio channels carry little more than that.</li></ul>`,
    acts: [['tone:125', '125 Hz'], ['tone:1000', '1,000 Hz'], ['tone:4000', '4,000 Hz'], ['tone:12000', '12,000 Hz'], ['snd:1', 'Sound on'], ['snd:0', 'Sound off']],
    x: 'Audible range 20 Hz to 20 kHz. Highest sensitivity about 750 to 3,000 Hz.',
    q: { q: 'What is the hearing range of a healthy young person?', a: ['20 Hz to 20,000 Hz', '20 Hz to 2,000 Hz', '200 Hz to 200,000 Hz', '500 Hz to 3,000 Hz'], c: 0, why: 'About 20 Hz to 20 kHz. The upper limit falls with age.' } },
  { t: 'Decibels and dose', s: '3 dB more, half the time', labels: ['Hair cells', 'Cochlea'],
    set: { mode: 'ear', ear: 'noise', L: 85, hours: 8, prot: 0, view: 'coch', hl: 'ok' },
    b: `<p>Loudness is measured in <b>decibels</b>, on a logarithmic scale. <b>3 dB</b> more is <b>twice</b> the sound energy. About 10 dB more sounds twice as loud.</p>
<ul><li>0 dB is the hearing threshold, 60 dB a conversation, about 120 dB is uncomfortable, 140 dB hurts and damages at once.</li><li>Damage depends on <b>level and time</b>. Above about <b>85 to 90 dB</b> over a working day the hair cells suffer.</li><li>EU rules at work: action values <b>80 and 85 dB(A)</b>, limit <b>87 dB(A)</b> as a daily average over 8 hours. From 85 dB(A) hearing protection must be worn.</li><li>Each 3 dB more halves the allowed time: 88 dB for 4 hours, 100 dB for 15 minutes.</li></ul>`,
    acts: [['noi:85:8', '85 dB, 8 h'], ['noi:94:2', '94 dB, 2 h'], ['noi:100:2', '100 dB, 2 h'], ['tab:ear', 'Your own noise']],
    x: 'dB is logarithmic: +3 dB = double the intensity. Noise-induced hearing loss: exposure above about 90 dB (exam value); it depends on intensity and duration.',
    q: { q: 'At 85 dB(A) the daily dose is reached after 8 hours. How long at 94 dB(A)?', a: ['1 hour', '2 hours', '4 hours', '30 minutes'], c: 0, why: '94 − 85 = 9 dB = 3 steps of 3 dB. 8 h → 4 h → 2 h → 1 h.' } },
  { t: 'Three kinds of hearing loss', s: 'Noise, age, conduction', labels: ['Hair cells', 'Dead hair cells', 'Eardrum'],
    set: { mode: 'ear', ear: 'noise', L: 100, hours: 8, prot: 0, view: 'coch', hl: 'noise' },
    b: `<p>Look at the hair cells: where they lie flat and grey they are dead. In people they <b>never grow back</b>.</p>
<ul><li><b>Noise-induced hearing loss (NIHL)</b>: hair cells die, first near <b>4,000 Hz</b>. You notice it late, when speech gets blurred. A short loud event gives a temporary loss and ringing (tinnitus); repeated often it becomes permanent.</li><li><b>Presbycusis</b>: ageing. The <b>high tones</b> go first.</li><li><b>Conductive deafness</b>: the way to the inner ear is disturbed, for example by wax, fluid, a damaged eardrum or stiff ossicles. <b>All tones</b> get quieter. Often it can be treated.</li></ul>`,
    acts: [['hl:noise', 'Noise'], ['hl:age', 'Old age'], ['hl:cond', 'Conduction'], ['hl:ok', 'Healthy'], ['tab:ear', 'Audiogram']],
    x: 'NIHL: damage to the hair cells in the cochlea, permanent. Presbycusis: age, high frequencies first. Conductive: outer or middle ear.',
    q: { q: 'Where is the damage in noise-induced hearing loss?', a: ['In the hair cells of the cochlea', 'In the eardrum', 'In the ossicles', 'In the Eustachian tube'], c: 0, why: 'Long exposure to loud noise kills the sensitive hair cells. They do not regenerate.' } },
  { t: 'Protecting your hearing', s: 'Plugs, headsets, medical', labels: ['Eardrum', 'Ear canal', 'Ear plug'],
    set: { mode: 'ear', ear: 'noise', L: 100, hours: 2, prot: 0, view: 'all', hl: 'ok' },
    b: `<p>100 dB for two hours is far too much. Put the protection in and watch how much less arrives at the eardrum.</p>
<ul><li><b>Ear plugs</b> and <b>ear defenders</b> take about 20 dB or more off. On the apron near running engines wear both.</li><li>Good protection does not make speech harder to understand: noise and voice both drop, and the ear is no longer overloaded.</li><li><b>Noise-cancelling headsets</b> work best against low engine noise.</li><li><b>Medical</b>: at the first examination not more than <b>35 dB</b> loss at 500, 1,000 and 2,000 Hz and <b>50 dB</b> at 3,000 Hz, in either ear. Class 1 audiometry every 5 years until 40, then every 2 years.</li></ul>`,
    acts: [['prot:0', 'Without'], ['prot:1', 'With ear plug'], ['tab:ear', 'Dose and audiogram']],
    x: 'MED.B.080, first examination: hearing loss at most 35 dB at 500, 1,000 and 2,000 Hz, at most 50 dB at 3,000 Hz, each ear separately.',
    q: { q: 'What hearing loss is allowed at 3,000 Hz at the first class 1 medical?', a: ['Not more than 50 dB', 'Not more than 35 dB', 'Not more than 20 dB', 'None'], c: 0, why: '35 dB applies at 500, 1,000 and 2,000 Hz; at 3,000 Hz it is 50 dB.' } },
  { t: 'Ears in climb and descent', s: 'The Eustachian tube is a one-way street', labels: ['Eustachian tube', 'Eardrum', 'Middle ear'],
    set: { mode: 'ear', ear: 'baro', baro: 'ok', t: 0, view: 'tube' },
    b: `<p>The middle ear holds air. Its only way out is the <b>Eustachian tube</b> to the throat. It is normally closed.</p>
<ul><li><b>Climb</b>: the cabin pressure falls and the trapped air expands. It pushes the tube open <b>by itself</b>; you feel a pop.</li><li><b>Descent</b>: the pressure outside rises. It presses the soft end of the tube <b>shut</b>. You must open it yourself: swallow, yawn, chew.</li><li>That is why ears hurt mostly in the <b>descent</b>, and most at <b>low level</b>, where pressure changes fastest with height.</li></ul>`,
    acts: [['t:500', 'Climb'], ['t:1700', 'Descent'], ['bar:ok', 'Swallowing'], ['bar:none', 'Doing nothing']],
    x: 'Pressure equalises easily in the climb and with difficulty in the descent, because the Eustachian tube works like a valve. Pain or damage from the pressure difference is called barotrauma (otic barotrauma).',
    q: { q: 'When is ear pain from pressure changes most likely?', a: ['In the descent at low altitude', 'In the climb at high altitude', 'In level cruise', 'In the climb at low altitude'], c: 0, why: 'In the descent the tube does not open by itself, and near the ground the pressure changes most per 1,000 ft.' } },
  { t: 'Valsalva, and flying with a cold', s: 'When the tube stays shut', labels: ['Eustachian tube', 'Eardrum'],
    set: { mode: 'ear', ear: 'baro', baro: 'none', t: 1500, view: 'tube' },
    b: `<p>This passenger sleeps through the descent. The eardrum is pressed <b>inwards</b>. Try to equalise early, and then late.</p>
<ul><li><b>Valsalva manoeuvre</b>: hold the nose, close the mouth, blow <b>gently</b>. Do it early and often.</li><li>If you wait too long (about 90 mmHg difference) the tube is locked and blowing no longer helps. Then <b>climb again</b> until it works, and descend slowly.</li><li>With a <b>cold</b> the lining is swollen: the tube stays shut. Risk of severe pain, dizziness, a burst eardrum. The same happens in the <b>sinuses</b> of the forehead and cheeks.</li><li>So: <b>do not fly with a cold</b>. Decongestants can wear off before the descent.</li></ul>`,
    acts: [['val:1800', 'Valsalva early'], ['val:2700', 'Valsalva too late'], ['bar:cold', 'With a cold'], ['bar:none', 'Asleep']],
    x: 'If the ears do not clear in the descent: level off, climb again, equalise, then descend at a lower rate. Valsalva is for the descent, not for the climb.',
    q: { q: 'In the descent one ear blocks and hurts. Valsalva does not help. What is the best action?', a: ['Climb again until the ear clears, then descend more slowly', 'Descend faster to get it over with', 'Hold your breath', 'Blow as hard as possible'], c: 0, why: 'Climbing reduces the outside pressure, so the tube can open again. Then descend slowly and equalise often.' } },

  { g: 'G-forces' },
  { t: 'What G does to you', s: 'A 60° turn is 2 G', labels: ['Load factor', 'Weight'],
    set: { mode: 'g', g: 'turn', t: 0, view: 'all', clear: 1 },
    b: `<p>A Cessna 172 rolls into a level turn with 60° bank. To stay level the wings must carry <b>twice</b> the weight: <b>2 G</b>. The pilot weighs twice as much too.</p>
<ul><li>Load factor in a level turn: n = 1 ÷ cos(bank). 30° gives 1.15, 45° gives 1.4, 60° gives 2.</li><li>The body feels the <b>inertia</b>, opposite to the acceleration. Three directions: <b>Gz</b> head to foot, <b>Gx</b> chest to back, <b>Gy</b> side to side.</li><li><b>+Gz</b> presses you into the seat: arms and head get heavy, the blood too.</li><li>Accelerations over seconds are called <b>long duration</b>; an impact under a second is <b>short duration</b>, and the body tolerates far more of it.</li></ul>`,
    acts: [['view:all', 'Aircraft'], ['view:pilot', 'The pilot'], ['t:12', '2 G'], ['t:0', 'Roll in']],
    x: 'n = 1 ÷ cos φ in a level turn. +Gz: inertia from head to foot. Tolerance is highest for Gx (lying), lowest for −Gz.',
    q: { q: 'Your body has a mass of 80 kg. What is the apparent weight in a level turn with 60° bank?', a: ['As if you had 160 kg', 'As if you had 80 kg', 'As if you had 120 kg', 'As if you had 240 kg'], c: 0, why: 'cos 60° = 0.5, so n = 2: everything weighs twice as much.' } },
  { t: 'Grey, tunnel, black', s: 'The blood column gets heavy', labels: ['Brain', 'Heart', 'Load'],
    set: { mode: 'g', g: 'gor', t: 20, view: 'pilot', clear: 1 },
    b: `<p>The G load rises slowly, by 0.1 G each second. Watch the vessels in the head turn pale and thin while the legs fill up.</p>
<ul><li>The eye is about <b>30 cm above the heart</b>. Lifting blood that far costs about <b>23 mmHg for every G</b>.</li><li>The <b>eye fails first</b>, because the pressure inside the eyeball works against the blood.</li><li><b>Greyout</b>: colours fade and the edge of the picture goes, at about 3 to 4 G. Then <b>tunnel vision</b>.</li><li><b>Blackout</b>: no vision at about 4 to 5 G, but you still hear and think.</li><li><b>G-LOC</b>: loss of consciousness from about 5 G. All values for a relaxed person without a G-suit.</li></ul>`,
    acts: [['t:31', 'Greyout'], ['t:35', 'Tunnel vision'], ['t:42', 'Blackout'], ['t:48', 'G-LOC'], ['view:eyes', 'Pilot\'s eyes'], ['view:pilot', 'Pilot']],
    x: 'Order with rising +Gz: greyout → tunnel vision → blackout → G-LOC. Relaxed tolerance about 3.5 to 5 G. Kind of hypoxia: stagnant.',
    q: { q: 'What is the difference between blackout and G-LOC?', a: ['In a blackout you cannot see but are still conscious', 'In a blackout you are unconscious', 'G-LOC only affects vision', 'Blackout is caused by negative G'], c: 0, why: 'The eye fails before the brain. After a blackout the next step is loss of consciousness.' } },
  { t: 'Fast onset: no warning', s: 'G-LOC in seconds', labels: ['Brain', 'Load'],
    set: { mode: 'g', g: 'ror', t: 3, view: 'pilot', clear: 1 },
    b: `<p>Now 3 G per second up to 7 G, like a hard pull in a fighter or an aerobatic aircraft.</p>
<ul><li>The <b>pressoreceptors</b> need about <b>6 to 12 seconds</b> to raise pulse and pressure. That is too slow here.</li><li>The brain has oxygen for about <b>5 seconds</b>. After that you are gone, with almost no greyout as a warning.</li><li>The centrifuge stops, the blood returns. Still the pilot is unconscious for about <b>12 seconds</b> and confused for about as long again.</li><li>In an aircraft that is 20 seconds or more with <b>nobody flying</b>.</li></ul>`,
    acts: [['t:4', 'Pull'], ['t:10', 'Blackout'], ['t:12', 'G-LOC'], ['t:26', 'Awake, confused'], ['view:eyes', 'Pilot\'s eyes'], ['view:all', 'Centrifuge']],
    x: 'With rapid onset G-LOC may come without visual warning. Total incapacitation on average about 24 seconds: about 12 s unconscious and about 12 s confused.',
    q: { q: 'Why is a very fast G onset so dangerous?', a: ['Loss of consciousness can come without a greyout first', 'The body reacts too strongly and the pressure gets too high', 'It only affects the ears', 'The heart stops at once'], c: 0, why: 'The circulatory reflex is too slow and the oxygen reserve of the brain lasts only a few seconds.' } },
  { t: 'Raising your G tolerance', s: 'Strain, suit, lie back', labels: ['Brain', 'Load'],
    set: { mode: 'g', g: 'hold', t: 2, view: 'pilot', clear: 1 },
    b: `<p>5 G for 20 seconds. Without help this pilot loses consciousness. Now add one measure after the other.</p>
<ul><li><b>Straining</b>: tense legs and stomach <b>before</b> the pull, hold the breath against a closed throat and exchange air quickly every 3 seconds. Gains about 3 G or more.</li><li><b>G-suit</b>: air bladders squeeze legs and stomach and keep the blood up. Gains about 1 to 1.5 G.</li><li><b>Lying back</b>: the vertical distance from heart to eye shrinks. That is why astronauts lie on their backs at launch.</li><li>In a light aircraft the simplest measure is to <b>ease the pull</b>.</li></ul>`,
    acts: [['cm:none', 'Relaxed'], ['cm:strain', 'Straining'], ['cm:suit', 'G-suit'], ['cm:rec', 'Lying back'], ['view:eyes', 'Pilot\'s eyes'], ['view:pilot', 'Pilot']],
    x: 'Tolerance rises with: muscle straining, G-suit, reclined seat, fitness, short stature (short heart-to-brain distance), regular practice.',
    q: { q: 'Why does a reclined seat raise the tolerance to +Gz?', a: ['The vertical distance between heart and brain gets smaller', 'The heart beats more slowly', 'The blood takes up more oxygen', 'The load factor of the aircraft falls'], c: 0, why: 'A shorter blood column in the direction of the load costs less pressure.' } },
  { t: 'Negative G: redout', s: 'Blood in the head', labels: ['Brain', 'Load'],
    set: { mode: 'g', g: 'neg', t: 0, view: 'pilot', clear: 1 },
    b: `<p>The cabin turns the pilot upside down, then the centrifuge starts. Now the load runs from foot to <b>head</b>. In flight this happens in a hard push-over, in inverted flight or in an outside loop.</p>
<ul><li>The blood is pushed into the head: throbbing, puffy face, small vessels in the eyes may burst.</li><li><b>Redout</b>: vision may turn red. Usual explanation: the lower eyelid, full of blood, slides over the eye.</li><li>The limit is only about <b>−3 G</b>. The heart <b>slows down</b>, and there is no straining that helps.</li><li>A pull right after a push is worse: vessels are wide and the pulse is slow, so greyout comes earlier.</li></ul>`,
    acts: [['t:9', '−1 G, inverted'], ['t:20', '−3 G'], ['view:eyes', 'Pilot\'s eyes'], ['view:pilot', 'Pilot']],
    x: 'Negative Gz is tolerated worst: about −3 G. Effect: redout, facial pain, slow heart rate.',
    q: { q: 'What is the limit of tolerance for most people under negative Gz?', a: ['About −3 G', 'About −6 G', 'About −9 G', 'About −1 G'], c: 0, why: 'The blood is forced into the head and the body has no means against it.' } },
  { t: 'A bad day costs G', s: 'What lowers the tolerance', labels: ['Brain', 'Load'],
    set: { mode: 'g', g: 'own', G: 4, rate: 1, t: 2, view: 'pilot', clear: 1 },
    b: `<p>The same pilot, the same 4 G. Once rested, once dehydrated and hungover. The starting blood pressure is a little lower, and that decides.</p>
<ul><li>Tolerance falls with: <b>dehydration</b>, <b>alcohol</b> and hangover, <b>heat</b>, hypoxia, <b>low blood sugar</b>, <b>hyperventilation</b>, tiredness, illness, smoking, obesity, low blood pressure.</li><li>An empty stomach and too little water are the most common traps before aerobatics.</li><li>Warning signs? Ease the pull at the <b>first grey</b>. Do not try to see how far it goes.</li></ul>`,
    acts: [['wk:0', 'Good day'], ['wk:1', 'Bad day'], ['view:eyes', 'Pilot\'s eyes'], ['tab:g', 'Set your own G']],
    x: 'Factors that reduce G tolerance: hypoxia, hyperventilation, heat, hypoglycaemia, smoking, alcohol, dehydration, fatigue, illness.',
    q: { q: 'Which of these does NOT lower the G tolerance?', a: ['A reclined seat', 'Dehydration', 'Hyperventilation', 'Low blood sugar'], c: 0, why: 'A reclined seat shortens the blood column between heart and brain and raises the tolerance.' } },
];
let LES = null;
function buildLessons() {
  LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'koerper', open: openLesson, act, isActive });
}
function openLesson(k) {
  const l = LESSONS.filter(x => x.t)[k], s = l.set; vclear(); S.play = true;
  if (s.mode === 'body') { setBody(s.body); S.slow = 1; }
  if (s.mode === 'heart') { S.slow = s.slow; setBody('rest'); }
  if (s.mode === 'coro') { S.nar = s.nar; S.effort = !!s.effort; setBody('rest'); S.slow = 1; }
  if (s.mode === 'blood') { setBlood(s.blood); if (s.ft !== undefined) S.ft = s.ft; }
  if (s.mode === 'ear') { S.ear = s.ear; S.hl = s.hl || 'ok'; if (s.f) S.f = s.f; if (s.L) S.L = s.L; if (s.hours) S.hours = s.hours; S.prot = !!s.prot; if (s.baro) S.baro = s.baro; }
  if (s.mode === 'g') { S.g = s.g; S.strain = S.suit = S.rec = S.weak = false; if (s.G) S.G = s.G; if (s.rate) S.rate = s.rate; }
  setMode(s.mode, s.t || 0, s.view); syncUi();
}
function vclear() { S.vals = []; S.o2 = false; }
