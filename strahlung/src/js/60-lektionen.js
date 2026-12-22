// Lektionen: Watch · Try it · Exam tip · Question. «set» stellt Reiter, Höhe, Sonne, Strecke und Ansicht ein.
// Inhalt nach den EASA-Lernzielen 040 (Human Performance: Strahlung) und 070; Zahlen des Modells aus 05-rechnen.js (siehe Info im Menü).
const LESSONS = [
  { g: 'Where it comes from' },
  { t: 'Particles from space', s: 'Galactic and solar', labels: ['Magnetic field'],
    set: { mode: 'shield', view: 'all', rig: 6, sun: 0.5, fl: 370, map: true, field: true, parts: true },
    b: `<p><b>Cosmic radiation</b> is a rain of fast atomic nuclei, mostly <b>protons</b>. It never stops and it comes from all directions.</p>
<p><b>Galactic</b> radiation comes from outside the solar system and is always there. <b>Solar</b> radiation comes in bursts after strong flares.</p>
<ul><li><b>Orange</b> tracks reach the atmosphere, <b>blue</b> ones are turned away by the magnetic field.</li><li>Three shields protect us: the magnetic field, the solar wind and the air above us.</li></ul>`,
    acts: [['view:all', 'Whole field'], ['view:globe', 'Close to the Earth']],
    x: 'Two sources: galactic (constant, from outside the solar system) and solar (irregular, after flares). The galactic part gives aircrew almost all of their dose.',
    q: { q: 'Which statement about cosmic radiation is correct?', a: ['Galactic radiation is always present, solar particle events are occasional', 'It comes only from the Sun', 'It is only present at night', 'It is caused by the ozone layer'], c: 0, why: 'Galactic radiation arrives all the time from outside the solar system. The Sun adds short bursts after strong flares.' } },
  { t: 'A shower in the atmosphere', s: 'One proton makes thousands of particles', labels: ['First', 'Primary', 'Neutron', 'Muon'],
    set: { mode: 'air', view: 'all', aft: 35000, alat: 'mid', sun: 0.5 },
    b: `<p>High above the airliner a proton hits an air nucleus. The <b>first collision</b> happens mostly above 50,000 ft. The fragments hit more nuclei: a <b>shower</b> of secondary particles.</p>
<p>At cruise level the crew meets mainly these <b>secondary</b> particles, not the proton from space.</p>
<ul><li><b>Red</b>: neutrons. <b>Yellow</b>: protons. <b>Green</b>: electrons and photons. <b>Blue</b>: muons, the ones that reach the ground.</li><li>The picture is slowed down about 50,000 times. The whole shower takes less than a tenth of a millisecond.</li></ul>`,
    acts: [['view:all', 'Whole atmosphere'], ['view:cruise', 'At cruise level'], ['view:low', 'At 8,000 ft']],
    x: 'Primary particles collide with air nuclei and make secondary particles. The aircrew dose at cruise level comes mainly from secondaries.',
    q: { q: 'What reaches an airliner at cruise level?', a: ['Mainly secondary particles made by collisions in the air above', 'Mainly primary protons that have not yet collided', 'Only ultraviolet light', 'Only alpha particles from the aircraft structure'], c: 0, why: 'Most primaries have already collided above the aircraft. Their showers of secondaries cause the dose.' } },
  { t: 'Neutrons do most of the harm', s: 'What makes up the dose', labels: ['Neutron', 'A321neo'],
    set: { mode: 'air', view: 'cruise', aft: 35000, alat: 'mid', sun: 0.5 },
    b: `<p>At 35,000 ft in temperate latitudes about <b>55 %</b> of the dose comes from <b>neutrons</b>, 20 % from electrons and positrons, 15 % from protons, 5 % each from photons and muons.</p>
<p>This is <b>ionising</b> radiation: it knocks electrons out of atoms and can damage DNA. The aircraft skin gives almost no protection.</p>
<ul><li>Near the ground nearly all particles are muons.</li><li>The Air tab shows both mixtures side by side.</li></ul>`,
    acts: [['tab:air', 'Open the Air tab'], ['view:low', 'At 8,000 ft']],
    x: 'Neutrons give about half of the effective dose at cruise altitude. The fuselage does not shield the crew.',
    q: { q: 'Which particles contribute most to the dose at cruise altitude?', a: ['Neutrons', 'Muons', 'Photons', 'Radon gas'], c: 0, why: 'Neutrons give around 50 to 55 % of the dose at cruise altitude.' } },
  { t: 'Sievert: the unit of dose', s: 'µSv per hour and mSv per year', labels: ['Level'],
    set: { mode: 'air', view: 'all', aft: 0, alat: 'mid', sun: 0.5 },
    b: `<p>The <b>sievert</b> (Sv) measures the effect of radiation on the body. In flight we use <b>microsievert per hour</b> (µSv/h), for a year <b>millisievert</b> (mSv). <b>1 mSv = 1,000 µSv</b>.</p>
<p>On the ground cosmic radiation gives about 0.04 µSv/h. At FL 350 it is around <b>100 times</b> as much.</p>
<ul><li>Gray (Gy) is the absorbed energy per kilogram. Sievert also counts how harmful the type of radiation is.</li><li>Move the measuring frame and read the value.</li></ul>`,
    acts: [['aft:0', 'Ground'], ['aft:8000', '8,000 ft'], ['aft:35000', 'FL 350'], ['aft:41000', 'FL 410']],
    x: '1 Sv = 1,000 mSv = 1,000,000 µSv. The limits for crews are given in mSv per year.',
    q: { q: 'A flight gives 40 µSv. How many such flights make 1 mSv?', a: ['25', '40', '4', '250'], c: 0, why: '1 mSv is 1,000 µSv. 1,000 ÷ 40 = 25 flights.' } },

  { g: 'Altitude, latitude and the Sun' },
  { t: 'Higher means more', s: 'Less air above, less shielding', labels: ['Level', 'A321neo'],
    set: { mode: 'air', view: 'all', aft: 31000, alat: 'pole', sun: 0.5 },
    b: `<p><b>Altitude</b> is the strongest influence. The air above the aircraft is the shield, and every climb makes it thinner.</p>
<p>At high latitude the model gives 3.8 µSv/h at FL 310 and <b>6.8 µSv/h</b> at FL 390: almost <b>80 % more</b> for 8,000 ft.</p>
<ul><li>As a rule the dose rate doubles about every 6,000 ft in the lower atmosphere, a little more slowly at cruise level.</li><li>Below 8,000 ft it hardly matters: a Cessna 172 crew gets about 0.2 µSv/h.</li></ul>`,
    acts: [['aft:8000', '8,000 ft'], ['aft:31000', 'FL 310'], ['aft:39000', 'FL 390'], ['aft:49000', '49,000 ft']],
    x: 'Cosmic radiation increases with altitude. A lower cruising level reduces the dose rate.',
    q: { q: 'How does cosmic radiation change when an airliner climbs from FL 310 to FL 390?', a: ['It increases clearly', 'It decreases, because the air is colder', 'It stays the same above the tropopause', 'It falls to zero above FL 360'], c: 0, why: 'There is less air above the aircraft to absorb the particles, so the dose rate rises.' } },
  { t: 'The maximum near 60,000 ft', s: 'Where the showers are densest', labels: ['Level'],
    set: { mode: 'air', view: 'all', aft: 60000, alat: 'pole', sun: 0.5 },
    b: `<p>The dose rate grows up to about <b>60,000 ft</b>. Above that there is too little air to make new secondary particles, and it falls slightly.</p>
<p>Airliners fly below the maximum. For them "higher means more" is always true.</p>
<ul><li>Concorde cruised near 60,000 ft and carried a radiation meter.</li><li>ICAO Annex 6: aeroplanes meant to fly above <b>49,000 ft</b> (15,000 m) need equipment that shows the dose rate and the total dose of the flight.</li></ul>`,
    acts: [['aft:41000', 'FL 410'], ['aft:49000', '49,000 ft'], ['aft:60000', '60,000 ft'], ['aft:65000', '65,000 ft']],
    x: 'Maximum exposure at about 60,000 ft. Radiation measuring equipment on board: above 49,000 ft (15,000 m).',
    q: { q: 'Above which altitude must an aeroplane carry equipment that measures cosmic radiation (ICAO Annex 6)?', a: ['49,000 ft', '25,000 ft', '37,000 ft', '60,000 ft'], c: 0, why: 'ICAO Annex 6 asks for it on aeroplanes intended to be operated above 15,000 m, that is 49,000 ft.' } },
  { t: 'The magnetic shield', s: 'Weak particles only get in near the poles', labels: ['Geomagnetic'],
    set: { mode: 'shield', view: 'all', rig: 2, sun: 0.5, fl: 370, map: true, field: true, parts: true },
    b: `<p>The magnetic field bends the path of charged particles. Near the <b>equator</b> they cross the field lines and are turned away. Near the <b>poles</b> they can follow the field lines down.</p>
<p>How stiff a particle is against bending is its <b>rigidity</b>, in gigavolts (GV). At 2 GV only the polar regions are open.</p>
<ul><li>Choose 6 GV: the open caps grow. At 18 GV particles arrive everywhere.</li><li>The lowest rigidity that still gets in is called the <b>cut-off</b>: about 0 GV at the poles and 17 GV near India.</li></ul>`,
    acts: [['rig:2', '2 GV'], ['rig:6', '6 GV'], ['rig:18', '18 GV'], ['view:pole', 'Over the pole']],
    x: 'The Earth\'s magnetic field deflects charged particles. The protection is best at the magnetic equator and weakest at the poles.',
    q: { q: 'Why is cosmic radiation weaker near the equator?', a: ['The magnetic field deflects more of the charged particles there', 'The ozone layer is thicker there', 'The equator is farther from the galaxy', 'The Sun is higher there'], c: 0, why: 'At the equator the field lines lie across the path of the particles. Only very energetic ones get through.' } },
  { t: 'Latitude: poles against equator', s: 'Three times more', labels: ['Anchorage', 'Singapore', 'Zürich'],
    set: { mode: 'shield', view: 'pacific', rig: 6, sun: 0.5, fl: 370, map: true, field: false, parts: false, place: 'ANC' },
    b: `<p>The colours show the dose rate at the chosen flight level. At FL 370 it is about <b>6 µSv/h</b> at high latitude and <b>2 µSv/h</b> at the magnetic equator: a factor of <b>three</b>.</p>
<p>Towards the pole the values rise until about 60° magnetic latitude. Beyond that they stay the same.</p>
<ul><li>The higher you fly, the bigger the difference between pole and equator.</li><li>Tap a place to read its value.</li></ul>`,
    acts: [['place:ANC', 'Anchorage'], ['place:SIN', 'Singapore'], ['fl:310', 'FL 310'], ['fl:410', 'FL 410']],
    x: 'Dose rate increases with latitude, up to about 60°, then it stays nearly constant. Pole to equator at cruise level: about 3 to 4 times.',
    q: { q: 'Two aircraft fly at FL 370, one near 65° N, the other near the equator. Compare the dose rates.', a: ['About three times higher at 65° N', 'About three times higher at the equator', 'The same, only altitude counts', 'About 50 times higher at 65° N'], c: 0, why: 'The magnetic field protects the equator. At cruise level high latitudes get about three to four times as much.' } },
  { t: 'Magnetic, not geographic', s: 'New York is less protected than it looks', labels: ['Magnetic equator', 'New York', 'Geomagnetic'],
    set: { mode: 'shield', view: 'atl', rig: 6, sun: 0.5, fl: 370, map: true, field: false, parts: false, place: 'JFK' },
    b: `<p>What counts is the <b>magnetic</b> latitude. The <b>geomagnetic pole</b> lies in the Canadian Arctic, so the high-dose zone reaches farther south over America than over Asia.</p>
<p><b>New York</b> (41° N) gets more than Zürich (47° N): 5.6 against 4.7 µSv/h at FL 370. The <b>magnetic equator</b>, the white line, wanders north and south of the real one.</p>
<ul><li>Best protected is the region around India and South-East Asia, with a cut-off near 17 GV.</li></ul>`,
    acts: [['view:atl', 'Atlantic'], ['view:india', 'India'], ['view:pole', 'Over the pole'], ['place:JFK', 'New York']],
    x: 'Exam questions say "latitude". The physical reason is the magnetic latitude: the field protects best at the magnetic equator.',
    q: { q: 'At the same geographic latitude of 45° N and the same level, where is the dose rate higher?', a: ['Over eastern Canada', 'Over Mongolia', 'It is identical everywhere at 45° N', 'Over the Black Sea'], c: 0, why: 'The geomagnetic pole lies in the Canadian Arctic. Eastern Canada has a higher magnetic latitude and less protection.' } },
  { t: 'The 11-year cycle, the other way round', s: 'Active Sun, less galactic radiation', labels: ['Zürich', 'Anchorage', 'Keflavík'],
    set: { mode: 'shield', view: 'atl', rig: 2, sun: 1, fl: 390, map: true, field: false, parts: true, place: 'KEF' },
    b: `<p>The Sun's activity rises and falls in about <b>11 years</b>. An active Sun sends out a stronger solar wind, and its magnetic field keeps galactic particles away.</p>
<p>So at <b>solar maximum</b> galactic radiation is <b>lowest</b>, at <b>solar minimum</b> it is <b>highest</b>. The swing is about ±10 to 25 % around the mean and largest near the poles.</p>
<ul><li>At solar maximum there are more flares. They can add a short solar burst on top.</li></ul>`,
    acts: [['sun:0', 'Solar minimum'], ['sun:1', 'Solar maximum']],
    x: 'Typical trap: at solar maximum the galactic radiation is lowest, but solar particle events are more frequent.',
    q: { q: 'When is the galactic radiation at cruise level highest?', a: ['At solar minimum', 'At solar maximum', 'In summer at noon', 'It does not depend on the Sun'], c: 0, why: 'At solar minimum the solar wind is weak and more galactic particles reach the Earth.' } },

  { g: 'Your flight, your year' },
  { t: 'Zürich to New York', s: 'What one crossing costs', labels: ['777', 'New York'],
    set: { mode: 'flight', view: 'side', route: 'JFK', ffl: 370, sun: 0.5, t: 0 },
    b: `<p>The wall above the route shows the dose rate at every point. It rises in the climb and stays near <b>5 to 6 µSv/h</b> across the North Atlantic.</p>
<p>At the end the 777-9 has collected about <b>37 µSv</b>, with the return flight about 75 µSv.</p>
<ul><li>Climb and descent add almost nothing. What counts is the time at cruise level.</li></ul>`,
    acts: [['at:0', 'Fly from the start'], ['view:side', 'The wall'], ['view:chase', 'Behind the aircraft']],
    x: 'Order of magnitude: about 5 µSv/h at cruise on North Atlantic routes, 30 to 50 µSv for one crossing.',
    q: { q: 'What is a typical dose for one flight between Europe and New York?', a: ['About 40 µSv', 'About 40 mSv', 'About 4 mSv', 'About 0.04 µSv'], c: 0, why: 'About 5 µSv/h for 7 to 8 hours gives roughly 40 µSv. 40 mSv would be twice the yearly limit.' } },
  { t: 'North or south?', s: 'The longer flight can cost less', labels: ['Johannesburg', '777'],
    set: { mode: 'flight', view: 'all', route: 'JNB', ffl: 370, sun: 0.5, t: 12 },
    b: `<p>To <b>Johannesburg</b> the flight takes 9 h 36 min, over two hours longer than to New York. It still gives only about <b>24 µSv</b>, because it crosses the magnetic equator.</p>
<p>Watch the wall shrink over Africa and rise a little again in the south.</p>
<ul><li>Los Angeles leads over Greenland and gives about 59 µSv, more than twice as much.</li><li>The Flight tab compares all five routes.</li></ul>`,
    acts: [['route:JNB', 'Johannesburg'], ['route:SIN', 'Singapore'], ['route:JFK', 'New York'], ['route:LAX', 'Los Angeles']],
    x: 'The dose of a flight depends on duration, altitude and latitude. Long flights over high latitudes give the most.',
    q: { q: 'Which flight gives the highest dose at the same level?', a: ['Zürich to Los Angeles over Greenland', 'Zürich to Johannesburg', 'Zürich to Singapore', 'Zürich to São Paulo'], c: 0, why: 'It is long and stays at high latitude, where the magnetic shield is weak.' } },
  { t: 'What a level costs', s: 'FL 330 or FL 410', labels: ['777'],
    set: { mode: 'flight', view: 'side', route: 'JFK', ffl: 410, sun: 0.5, t: 10 },
    b: `<p>The same flight to New York gives about 28 µSv at FL 330, 37 µSv at FL 370 and <b>48 µSv</b> at FL 410.</p>
<p>Lower is better for the dose, but it burns more fuel. Operators balance both and look at the whole year of each crew member.</p>
<ul><li>Dispatch choices that reduce the dose: a lower level, a lower latitude, less time at cruise.</li></ul>`,
    acts: [['ffl:330', 'FL 330'], ['ffl:370', 'FL 370'], ['ffl:410', 'FL 410']],
    x: 'To reduce the dose: fly lower, fly at lower latitudes, shorten the exposure time. The aircraft cannot be shielded.',
    q: { q: 'Which change reduces the cosmic radiation dose of a flight?', a: ['A lower cruising level', 'A higher cruising level', 'A route closer to the pole', 'Closing the window blinds'], c: 0, why: 'At a lower level more air lies above the aircraft. Blinds stop light, not neutrons.' } },
  { t: 'A year in the cockpit', s: '1, 6 and 20 millisievert', labels: ['777'],
    set: { mode: 'flight', view: 'all', route: 'JFK', ffl: 370, sun: 0.5, hours: 700, t: 14 },
    b: `<p>700 hours a year on the New York route give about <b>3.6 mSv</b>. Aircrew are among the groups with the highest occupational dose.</p>
<p>EU rules (Directive 2013/59/Euratom) work in steps:</p>
<ul><li>Over <b>1 mSv</b> a year possible: the operator must assess the dose, consider it in the roster and inform the crew.</li><li>Over <b>6 mSv</b>: the full rules for radiation workers apply.</li><li>Limit: <b>20 mSv</b> a year. In special cases up to 50 mSv in one year, if the five-year average stays at 20 mSv.</li></ul>`,
    acts: [['hours:300', '300 h'], ['hours:700', '700 h'], ['hours:900', '900 h'], ['tab:flight', 'Open the Flight tab']],
    x: '1 mSv: assess and inform. 6 mSv: full rules for exposed workers. 20 mSv per year: limit (ICRP: average over 5 years, maximum 50 mSv in one year).',
    q: { q: 'From which possible yearly dose must an EU operator assess the exposure of its aircrew?', a: ['More than 1 mSv', 'More than 6 mSv', 'More than 20 mSv', 'More than 100 mSv'], c: 0, why: 'Above 1 mSv a year the operator must assess the dose, organise the roster accordingly and inform the crew.' } },
  { t: 'Pregnancy', s: '1 mSv for the unborn child', labels: ['777'],
    set: { mode: 'flight', view: 'all', route: 'JFK', ffl: 370, sun: 0.5, hours: 700, preg: true, t: 14 },
    b: `<p>The unborn child is protected like a member of the public. After the pregnancy is declared, its dose should stay below <b>1 mSv</b> for the rest of the pregnancy.</p>
<p>With 37 µSv per flight, 1 mSv is reached after <b>26 flights</b> to New York, about 190 flight hours.</p>
<ul><li>Tell the operator early: the roster can only change once the pregnancy is known.</li><li>The Flight tab shows the number for every route.</li></ul>`,
    acts: [['route:JFK', 'New York'], ['route:LAX', 'Los Angeles'], ['route:JNB', 'Johannesburg'], ['tab:flight', 'Open the Flight tab']],
    x: 'Unborn child: at most 1 mSv for the rest of the pregnancy, from the declaration on.',
    q: { q: 'What dose should the unborn child of a crew member not exceed after the pregnancy is declared?', a: ['1 mSv for the rest of the pregnancy', '6 mSv for the rest of the pregnancy', '20 mSv', '1 mSv per month'], c: 0, why: 'The unborn child has the same protection as a member of the public: 1 mSv.' } },
  { t: 'What it does to the body', s: 'A small extra risk, no sickness', labels: ['777'],
    set: { mode: 'flight', view: 'chase', route: 'LAX', ffl: 390, sun: 0.5, hours: 700, t: 18 },
    b: `<p>At these doses nobody feels anything and nobody falls ill at once. Radiation sickness needs hundreds of millisievert in a short time.</p>
<p>What remains is a <b>small extra risk of cancer</b> later in life. It grows with the <b>total dose</b> and has no known safe threshold.</p>
<ul><li>30 years at 3 mSv make 90 mSv. With the usual risk factor that is about half a percent on top of a lifetime risk of roughly 40 %.</li><li>That is why the principle is "as low as reasonably achievable" (ALARA).</li></ul>`,
    acts: [['view:chase', 'Behind the aircraft'], ['view:all', 'The route']],
    x: 'Long-term effects (cancer, genetic) depend on chance and on the total dose. Acute effects do not occur at normal flight doses.',
    q: { q: 'What is the main health concern of cosmic radiation for aircrew?', a: ['A slightly higher risk of cancer in the long term', 'Acute radiation sickness after a long flight', 'Night blindness during the flight', 'Hypoxia'], c: 0, why: 'The doses are far too small for acute effects. The concern is the accumulated dose over a career.' } },

  { g: 'Solar storm' },
  { t: 'Flare and protons', s: 'Eight minutes, then ten more', labels: ['Solar flare', 'Protons', 'Earth'],
    set: { mode: 'storm', sub: 'flight', view: 'sun', sroute: 'LAX', resp: 'stay', sun: 1, t: 2 },
    b: `<p>A strong <b>flare</b> can throw protons at almost the speed of light. Its flash needs about 8 minutes to reach us. On 11 November 2025 the first <b>protons</b> arrived about <b>10 minutes</b> after the peak of the flare.</p>
<p>There is hardly any warning time. The burst rises within minutes and fades over one or two hours.</p>
<ul><li>Only strong events make it down to flight levels. Neutron monitors have counted 77 such events since 1942.</li><li>Sizes and distances here are not to scale.</li></ul>`,
    acts: [['at:2', 'Watch the flare'], ['view:sun', 'Sun and Earth'], ['view:all', 'The flight']],
    x: 'Solar particle events are short, irregular and more frequent around solar maximum. They mainly affect high altitudes and high latitudes.',
    q: { q: 'Where does a solar particle event raise the dose most?', a: ['At high flight levels in high latitudes', 'At low level near the equator', 'Equally at all levels and latitudes', 'Only on the night side of the Earth'], c: 0, why: 'Solar protons have less energy than galactic ones. Air and magnetic field stop them more easily, so they matter near the poles and high up.' } },
  { t: 'Radiation advisory', s: 'MOD and SEV', labels: ['777', 'Los Angeles'],
    set: { mode: 'storm', sub: 'flight', view: 'side', sroute: 'LAX', resp: 'stay', sun: 1, t: 3 },
    b: `<p>The 777-9 is over Greenland at FL 370 when the burst arrives. The dose rate jumps from 5 to about <b>52 µSv/h</b>.</p>
<p>ICAO space weather centres then send an <b>advisory</b> for radiation:</p>
<ul><li><b>MOD</b> (moderate): 30 µSv/h or more between FL 250 and FL 460.</li><li><b>SEV</b> (severe): 80 µSv/h or more between FL 250 and FL 600.</li><li>It names latitude bands, such as HNH for 60° N to 90° N, and the flight levels affected.</li></ul>`,
    acts: [['at:3', 'Watch the burst'], ['view:side', 'The wall'], ['view:all', 'High latitudes']],
    x: 'ICAO space weather advisories cover HF communication, GNSS, satellite communication and radiation. Radiation: MOD from 30 µSv/h, SEV from 80 µSv/h.',
    q: { q: 'A space weather advisory reads "RADIATION MOD, HNH, ABV FL 350". What does it mean?', a: ['Raised radiation above FL 350 in northern high latitudes', 'Radio failure above FL 350 worldwide', 'Moderate icing above FL 350 in the north', 'Radiation only below FL 350 near the equator'], c: 0, why: 'MOD is the level (30 µSv/h or more), HNH means high latitudes of the northern hemisphere, ABV FL 350 the levels.' } },
  { t: 'Descend or turn south', s: 'What the crew can do', labels: ['777'],
    set: { mode: 'storm', sub: 'flight', view: 'side', sroute: 'LAX', resp: 'down', sun: 1, t: 6 },
    b: `<p>The best answer is to <b>descend</b>. Air stops solar protons quickly: at FL 290 the rate is less than half. The whole flight gives 74 instead of 99 µSv.</p>
<p>Turning south helps only where it raises the magnetic shield. Over Greenland it hardly does, on the New York route it helps more.</p>
<ul><li>The advisory needs time. Here the descent starts 30 minutes after the flare, when the peak is already there.</li><li>Coordinate with ATC first, check fuel for the lower level, and record the event.</li></ul>`,
    acts: [['resp:stay', 'Stay at FL 370'], ['resp:down', 'Descend to FL 290'], ['resp:south', 'Turn south'], ['sroute:JFK', 'New York route']],
    x: 'Solar particle event: descend and, if possible, fly at lower latitudes. Clearance from ATC and enough fuel come first.',
    q: { q: 'During a solar particle event over the Arctic, what is the most effective action?', a: ['Descend to a lower level after coordination with ATC', 'Climb above the radiation', 'Close the window blinds', 'Turn towards the pole'], c: 0, why: 'More air above the aircraft absorbs the solar protons. Climbing would raise the dose.' } },
  { t: 'After the storm: less radiation', s: 'The Forbush decrease', labels: ['Plasma', 'Earth'],
    set: { mode: 'storm', sub: 'days', view: 'sun', sun: 1, t: 1 },
    b: `<p>One to three days after a flare a <b>plasma cloud</b> (coronal mass ejection, CME) can reach the Earth. It causes auroras and disturbs HF radio and GNSS.</p>
<p>Its magnetic field sweeps galactic particles away. For some days the dose rate is <b>lower</b> than before: the <b>Forbush decrease</b>. The model shows −15 %; in May 2024 it was about 10 %.</p>
<ul><li>The Storm tab draws the curve over eight days.</li></ul>`,
    acts: [['at:1', 'Watch from the flare'], ['view:sun', 'Sun and Earth'], ['view:globe', 'Dose on the globe'], ['tab:storm', 'Open the Storm tab']],
    x: 'Order of events: flash after 8 minutes, protons within minutes to hours, plasma cloud after 1 to 3 days.',
    q: { q: 'What happens to galactic radiation when a plasma cloud from the Sun passes the Earth?', a: ['It falls for some days', 'It doubles for some weeks', 'It stops completely', 'Nothing, only light is affected'], c: 0, why: 'The magnetic field in the cloud deflects galactic particles. This is called the Forbush decrease.' } },
];
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'strahlung', open: openLesson, act, isActive }); }
const LKEYS = ['sun', 'fl', 'rig', 'field', 'parts', 'map', 'place', 'aft', 'alat', 'route', 'ffl', 'hours', 'sub', 'resp', 'sroute'];
function openLesson(k) {
  const s = LESSONS.filter(l => l.t)[k].set; for (const n of LKEYS) if (s[n] !== undefined) S[n] = s[n]; S.preg = !!s.preg;
  setMode(s.mode, s.view, s.t || 0); S.play = true; syncUi();
}
const ONE = { route: 'flight', ffl: 'flight', hours: 'flight', rig: 'shield', fl: 'shield', place: 'shield', aft: 'air', alat: 'air', resp: 'storm', sroute: 'storm', sub: 'storm' };
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); return; }
  if (k === 'at') { S.t = +v; S.play = true; syncUi(); return; }
  S[k] = /^(route|sroute|place|alat|resp|sub)$/.test(k) ? v : +v;
  if (k === 'rig') S.parts = true;
  if (ONE[k] && S.mode !== ONE[k]) setMode(ONE[k]);
  if (k === 'sub') { S.t = v === 'days' ? 1 : 3; go(v === 'days' ? 'sun' : 'side'); S.play = true; }
  if (k === 'route' || k === 'sroute') { S.t = k === 'route' ? Math.min(S.t, runT()) : 4; if (S.view !== 'chase') go(S.view); S.play = true; }
  if (k === 'resp') { S.sub = 'flight'; S.t = 6; S.play = true; if (S.view === 'sun') go('side'); }
  if (k === 'place') go(PV[v] || S.view);
  if (k === 'aft' && S.view !== 'all') go('all');
  syncUi();
}
function isActive(g) { const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1); return k === 'view' ? S.view === v : k === 'at' || k === 'tab' ? false : String(S[k]) === v; }
