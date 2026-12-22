// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Szene, Zeit und Ansicht ein. Begriffe nach (EU) 2017/373 Teil ATS,
// ICAO Annex 11 und Doc 4444. Keine Funkphrasen (dafür gibt es den Funktrainer). Laufende Werte über <span data-v="…">.
const uc = (k, t) => `<b class="uc ${k}">${t}</b>`;
const GT = GROUND.T, tU = (id, o) => fly(o || {}).T[UI[id]].at;
const LESSONS = [
  { g: 'One flight, three services' },
  { t: 'From stand to stand', s: 'Nine units, one after the other',
    set: { view: 'over', L: 'auto', from: TLIFT, rate: 30 }, labels: ['A321neo', 'Zurich TMA', 'Milan TMA'],
    b: `<p>An A321neo flies from Zurich to Milan. On this short trip nine units look after it, always one at a time. The colour of the path shows which kind of unit is responsible.</p>
<ul><li>Follow the coloured beam: it starts at the unit that is responsible <b>now</b>: <b><span data-v="unit"></span></b>.</li><li>The matching piece of airspace lights up.</li><li>Tap a unit in the chain to jump there.</li></ul>`,
    acts: [['t:zapp', 'Departure'], ['t:zacc', 'En route'], ['t:mapp', 'Arrival'], ['view:over', 'Overview'], ['view:side', 'Side'], ['view:chase', 'Behind']],
    x: 'Aerodrome control, approach control and area control are the three parts of the air traffic control service (ATC).',
    q: { q: 'Into which three parts is the air traffic control service divided?', a: ['Area, approach and aerodrome control', 'Control, information and alerting', 'Upper, lower and ground control', 'Tower, ground and delivery'], c: 0, why: 'Area, approach and aerodrome control. Information and alerting are separate services.' } },
  { t: 'Three services', s: 'ATC, information, alerting',
    set: { view: 'near', foc: 'both', L: '', who: 'ifr', both: true, vf: 24, from: tU('zacc') + 10, rate: 5 }, labels: ['A321neo', 'Cessna 172', 'Area Control', 'Zurich Information'],
    b: `<p><b>Air traffic services</b> (ATS) is the word for everything together. It has three services.</p>
<ul><li>${uc('acc', 'Air traffic control')}: separates the A321neo from others and keeps traffic flowing.</li><li>${uc('fis', 'Flight information service')} (FIS): tells the Cessna 172 what is useful. The pilot decides.</li><li>${uc('alr', 'Alerting service')}: raises the alarm if an aircraft needs help.</li></ul>`,
    acts: [['who:ifr', 'A321neo: IFR'], ['who:vfr', 'Cessna: VFR'], ['view:near', 'Both'], ['view:over', 'Overview']],
    x: 'Some States add an advisory service for IFR flights in class F. Search and rescue itself is not part of ATS: ATS only notifies and assists it.',
    q: { q: 'Which of these is not an air traffic service?', a: ['Search and rescue', 'Flight information service', 'Alerting service', 'Air traffic control service'], c: 0, why: 'ATS notifies and assists the rescue organisations. The rescue is done by others.' } },
  { t: 'Five objectives', s: 'What ATS is there for',
    set: { view: 'field', fcam: 'rwy', field: 'car', from: 0, rate: 1, hud: false }, labels: ['Vehicle', 'Landing A321neo'],
    b: `<p>The exam likes this list. Each service has its own share.</p>
<ul><li>Prevent <b>collisions between aircraft</b>: ATC.</li><li>Prevent collisions with <b>obstructions on the manoeuvring area</b>: aerodrome control only.</li><li>Keep an <b>expeditious and orderly flow</b>: ATC.</li><li>Give <b>advice and information</b>: FIS.</li><li><b>Notify and assist</b> search and rescue: alerting.</li></ul>`,
    acts: [['fld:car', 'Vehicle on the runway'], ['fld:clear', 'Runway free'], ['view:field', 'Runway'], ['view:tower', 'Tower']],
    x: 'Terrain is not in the list. The pilot is responsible for terrain clearance, except when ATC vectors an IFR flight.',
    q: { q: 'Which objective belongs only to aerodrome control?', a: ['Preventing collisions with obstructions on the manoeuvring area', 'Preventing collisions between aircraft', 'Keeping an orderly flow of traffic', 'Preventing collisions with terrain'], c: 0, why: 'Vehicles and obstacles on the manoeuvring area are the task of the tower.' } },
  { t: 'Who gets which service', s: 'It depends on class and flight rules',
    set: { view: 'near', foc: 'both', L: '', both: true, vf: 24, from: tU('zacc') + 10, rate: 5 }, labels: ['A321neo', 'Cessna 172'],
    b: `<p>Not every flight is controlled. The class of airspace and the flight rules decide.</p>
<table class="res"><tr><td><b>ATC</b></td><td>all IFR in A to E<br>all VFR in B, C and D<br>all aerodrome traffic at controlled aerodromes</td></tr><tr><td><b>FIS</b></td><td>everybody under ATC<br>others known to ATS</td></tr><tr><td><b>Alerting</b></td><td>everybody under ATC<br>others with a flight plan or known, as far as practicable<br>unlawful interference: always</td></tr></table>`,
    acts: [['who:ifr', 'A321neo in class C'], ['who:vfr', 'Cessna in class E'], ['view:near', 'Both']],
    x: 'VFR in class E: no clearance, no radio needed, but you may call for flight information. More on the classes in the Airspace model.',
    q: { q: 'A VFR flight in class E gets…', a: ['flight information, but no ATC clearance and no separation', 'separation from IFR flights', 'a clearance and traffic information', 'no service at all'], c: 0, why: 'In class E only IFR flights are controlled. VFR flights get information as far as practical.' } },

  { g: 'At the aerodrome' },
  { t: 'ATIS', s: 'The same information for everybody',
    set: { view: 'field', fcam: 'atis', field: 'atis', from: 0, to: 55, rate: 1 }, labels: ['ATIS broadcast'],
    b: `<p>Before the crew calls anybody, it listens to the <b>automatic terminal information service</b>. A recording repeats what every pilot needs.</p>
<ul><li>Letter of the message, time, runway in use, approach to expect.</li><li>Wind, visibility, weather, clouds, temperature, dew point, <b>QNH</b>.</li><li>Runway condition, closed taxiways, birds and other essential information.</li></ul>`,
    acts: [['view:field', 'Aerodrome'], ['view:tower', 'Tower'], ['view:chase', 'Aircraft']],
    x: 'ATIS belongs to the flight information service. A significant change gives a new message with the next letter. It can cover arrivals, departures or both.',
    q: { q: 'Why does an aerodrome use ATIS?', a: ['To take routine information off the busy ATC frequencies', 'To give take-off clearances', 'To separate arrivals from departures', 'To replace the flight plan'], c: 0, why: 'One broadcast instead of the same words for every aircraft.' } },
  { t: 'The ATC clearance', s: 'How far, which way, how high',
    set: { view: 'over', L: '', clr: true, from: 0, to: 55, rate: 1, beam: false }, labels: ['Clearance limit', 'A321neo'],
    b: `<p>Still on the stand, the crew gets its <b>ATC clearance</b>. The yellow band shows what it covers: the way to the <b>clearance limit</b>, normally the destination.</p>
<ul><li>Aircraft identification</li><li><b>Clearance limit</b></li><li><b>Route</b> of flight</li><li><b>Level(s)</b> for the whole route or a part</li><li>Other instructions, such as departure manoeuvres or the squawk</li></ul>`,
    acts: [['view:over', 'Overview'], ['view:side', 'Levels'], ['view:top', 'Route']],
    x: 'A clearance allows you to proceed under the conditions given. It is based on known traffic. It never allows you to break a rule, and it does not check your aircraft limits.',
    q: { q: 'What is the clearance limit?', a: ['The point to which an aircraft is granted an ATC clearance', 'The highest level allowed', 'The time until which a clearance is valid', 'The edge of the control zone'], c: 0, why: 'It is a point: an aerodrome, a reporting point or an airspace boundary.' } },
  { t: 'Apron and manoeuvring area', s: 'Where the tower is in charge',
    set: { view: 'field', fcam: 'all', area: 'mov', from: GT.push, to: GT.hold, rate: 5 }, labels: ['Apron', 'Manoeuvring area'],
    b: `<p>The aerodrome surface has two parts. <b class="uc acc">Blue: the manoeuvring area</b>, runways and taxiways. <b class="uc apr">Orange: the apron</b>, where aircraft park.</p>
<ul><li>Aerodrome control works on the <b>manoeuvring area</b>.</li><li>Push-back and stands: often an <b>apron management service</b>, run by the airport or by the tower.</li><li>Both parts together are the <b>movement area</b>.</li></ul>`,
    acts: [['area:man', 'Manoeuvring area'], ['area:apr', 'Apron'], ['area:mov', 'Movement area'], ['view:field', 'Aerodrome'], ['view:chase', 'Behind']],
    x: 'Manoeuvring area = for take-off, landing and taxiing, excluding aprons. Movement area = manoeuvring area plus aprons.',
    q: { q: 'Which part does not belong to the manoeuvring area?', a: ['The apron', 'The runway', 'The parallel taxiway', 'The runway exit'], c: 0, why: 'The apron belongs to the movement area, not to the manoeuvring area.' } },
  { t: 'The tower', s: 'Eyes on the runway',
    set: { view: 'tower', field: 'clear', from: GT.taxi, to: GT.hold, rate: 1 }, labels: ['Landing A321neo', 'Vehicle'],
    b: `<p>${uc('twr', 'Aerodrome control')} looks after <b>aerodrome traffic</b>: everything on the manoeuvring area and all aircraft flying in the vicinity. You stand in the cab.</p>
<ul><li>The runway may be used by one movement at a time, with few exceptions.</li><li>Let the vehicle drive onto the runway: the landing aircraft must <b>go around</b>.</li><li>A busy tower splits into positions: delivery, ground and tower.</li></ul>`,
    acts: [['fld:clear', 'Runway free'], ['fld:car', 'Vehicle on the runway'], ['view:tower', 'Tower'], ['view:field', 'Runway']],
    x: 'Aerodrome traffic includes vehicles on the manoeuvring area as well. They too need permission from the tower.',
    q: { q: 'What is aerodrome traffic?', a: ['All traffic on the manoeuvring area and all aircraft flying in the vicinity', 'Only aircraft on the runway', 'All aircraft within the TMA', 'Only departing and arriving IFR flights'], c: 0, why: 'On the ground the manoeuvring area, in the air the vicinity of the aerodrome.' } },
  { t: 'From tower to departure', s: 'Good weather later, bad weather at once',
    set: { view: 'tower', dep: 'vmc', from: GT.roll - 6, to: TLIFT + 85, rate: 2 }, labels: ['A321neo'],
    b: `<p>When does the tower hand the departing aircraft to approach control? That depends on the weather at the aerodrome. Now responsible: <b><span data-v="unit"></span></b>.</p>
<ul><li><b>VMC</b>: before the aircraft leaves the vicinity or enters instrument weather.</li><li><b>IMC</b>: <b>immediately after it is airborne</b>. The tower cannot see it any more.</li><li>In both cases a fixed point or level may be agreed.</li></ul>`,
    acts: [['dep:vmc', 'VMC'], ['dep:imc', 'IMC, fog'], ['t:roll', 'Take-off again'], ['view:tower', 'Tower'], ['view:chase', 'Behind']],
    x: 'Arrivals the other way round: from approach to tower in the vicinity with visual reference or in VMC, at a prescribed point or level, or after landing.',
    q: { q: 'Fog at the aerodrome. When is a departing aircraft transferred to approach control?', a: ['Immediately after it is airborne', 'When it reaches the edge of the control zone', 'Before it lines up', 'At its cruising level'], c: 0, why: 'IMC at the aerodrome: immediately after airborne.' } },

  { g: 'Controlled airspace' },
  { t: 'Control zone', s: 'CTR: from the ground up',
    set: { view: 'near', foc: 'zrh', L: 'zctr', from: TLIFT, rate: 5 }, labels: ['Zurich CTR'],
    b: `<p>The ${uc('twr', 'control zone')} protects the lowest part of approach and departure. It is the only controlled airspace that <b>starts at the surface</b>.</p>
<ul><li>Sideways at least <b>9.3 km (5 NM)</b> from the centre of the aerodrome, in the directions of the approaches.</li><li>It is long in the direction of the runway.</li><li>Upwards to a given limit, usually the floor of the TMA.</li></ul>`,
    acts: [['view:near', 'Close-up'], ['view:side', 'Side'], ['air:zctr ztma', 'With the TMA'], ['air:zctr', 'CTR only']],
    x: 'CTR = surface to an upper limit. CTA = from a lower limit above the surface. This is the most common question of the topic.',
    q: { q: 'How far must a control zone extend at least from the centre of the aerodrome?', a: ['9.3 km (5 NM)', '3 km (1.6 NM)', '18.5 km (10 NM)', '28 km (15 NM)'], c: 0, why: 'At least 9.3 km or 5 NM in the directions from which approaches may be made.' } },
  { t: 'TMA and CTA', s: 'Controlled areas above the ground',
    set: { view: 'near', foc: 'ztma', L: 'zctr ztma zcta', from: TLIFT + 60, rate: 10 }, labels: ['Zurich CTR', 'Zurich TMA', 'Zurich CTA'],
    b: `<p>A ${uc('acc', 'control area')} (CTA) begins <b>above</b> the ground. A ${uc('app', 'terminal control area')} (TMA) is a control area where routes meet near a big aerodrome.</p>
<ul><li>The floor of a CTA is at least <b>200 m (700 ft)</b> above ground or water.</li><li>The TMA grows in steps, like an upside-down cake: climbs and descents stay inside.</li><li>Below the steps VFR flights can pass without a clearance.</li></ul>`,
    acts: [['hot:zctr', 'CTR'], ['hot:ztma', 'TMA'], ['hot:zcta', 'CTA'], ['hot:', 'All'], ['view:side', 'Side'], ['view:near', 'Close-up']],
    x: 'An airway is also a control area, or a part of one: in the form of a corridor.',
    q: { q: 'Lowest possible floor of a control area?', a: ['700 ft above ground or water', '500 ft above ground', '1,000 ft above ground', 'The surface'], c: 0, why: '200 m or 700 ft. If it starts at the surface, it is a control zone.' } },
  { t: 'Approach control', s: 'Up, down and in line',
    set: { view: 'near', foc: 'app', L: 'ztma', tr: 'app', from: tU('zapp') + 30, rate: 5 }, labels: ['Zurich TMA', 'Approach', 'Arrivals'],
    b: `<p>${uc('app', 'Approach control')} serves <b>arriving and departing controlled flights</b>. It lets the A321neo climb out and puts the arrivals in line on final approach.</p>
<ul><li>Aircraft on final must keep a distance, so the line is built far out.</li><li>Speeds, headings and levels make the gaps.</li><li>Quiet place? The tower or the area control centre may do approach control as well.</li></ul>`,
    acts: [['view:near', 'Close-up'], ['view:top', 'From above'], ['view:side', 'Side'], ['view:over', 'Overview']],
    x: 'Approach control may be combined with aerodrome control or area control, when it is necessary or desirable to combine them under one unit.',
    q: { q: 'Which flights does approach control serve?', a: ['Arriving and departing controlled flights', 'All flights below FL100', 'All flights in the control zone', 'Only flights with an emergency'], c: 0, why: 'Definition: ATC service for arriving or departing controlled flights.' } },
  { t: 'Area control', s: 'En route in sectors',
    set: { view: 'near', foc: 'acc', L: 'zcta', tr: 'acc', sect: 2, from: tU('zacc') + 60, rate: 5 }, labels: ['Zurich CTA', 'Area Control', 'Sector North', 'Sector South'],
    b: `<p>${uc('acc', 'Area control')} looks after controlled flights en route. The unit is the <b>area control centre</b> (ACC). It is a building, not a tower: nobody there sees an aircraft through a window.</p>
<ul><li>Lots of traffic? The airspace is split into <b>sectors</b>, each with its own frequency and team.</li><li>Little traffic at night: sectors are joined again.</li><li>How the controllers see and separate the aircraft: see En-route Separation.</li></ul>`,
    acts: [['sect:1', 'One sector'], ['sect:2', 'Two sectors'], ['view:near', 'Close-up'], ['view:top', 'From above']],
    x: 'Two sectors of the same centre are still one unit. For the crew a sector change is a change of frequency.',
    q: { q: 'Who provides area control service?', a: ['An area control centre', 'An aerodrome control tower', 'A flight information centre', 'An ATS reporting office'], c: 0, why: 'ACC. Where no ACC exists, an approach unit can take over the task in its CTA.' } },
  { t: 'One unit at a time', s: 'Transfer needs a yes',
    set: { view: 'near', foc: 'own', L: '', fir: true, from: tU('macc') - 75, rate: 5 }, labels: ['A321neo', 'FIR boundary'],
    b: `<p>The A321neo comes to the border. Responsible: <b><span data-v="unit"></span></b>. On the radio with: <b><span data-v="freq"></span></b>.</p>
<ul><li>A controlled flight is under <b>only one</b> ATC unit at any time.</li><li>The next unit must <b>agree</b> before responsibility moves.</li><li>The frequency often changes some minutes earlier. Control moves at the agreed point.</li><li>Press «Milan not ready» and watch what Zurich has to do.</li></ul>`,
    acts: [['hold:0', 'Milan accepts'], ['hold:1', 'Milan not ready'], ['view:near', 'Close-up'], ['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: 'Two different things: transfer of communication (new frequency) and transfer of control (new responsibility). They need not happen at the same moment.',
    q: { q: 'The next centre cannot take the flight. Who is responsible for it?', a: ['The present unit, until the next one accepts', 'The next unit from the boundary on', 'Nobody between the two', 'The pilot in command'], c: 0, why: 'No transfer without the consent of the accepting unit.' } },
  { t: 'Not a promise about rocks', s: 'What ATC does not do',
    set: { view: 'chase', L: '', from: tU('zacc') + 230, rate: 5 }, labels: ['A321neo'],
    b: `<p>Below the A321neo are the Alps: <b><span data-v="agl"></span></b> between aircraft and ground. ATC separates aircraft from <b>aircraft</b>, not from mountains.</p>
<ul><li>The pilot checks that every clearance keeps the aircraft above the minimum altitude.</li><li>Not acceptable? Ask for <b>another clearance</b> and say why.</li><li>Exception: while ATC <b>vectors</b> an IFR flight, the controller also keeps it clear of terrain.</li></ul>`,
    acts: [['view:chase', 'Behind'], ['view:side', 'Side'], ['view:near', 'Close-up']],
    x: 'Responsibility for terrain clearance: pilot. During vectors or a direct route off an ATS route given by the controller: ATC gives at least the minimum altitude.',
    q: { q: 'You fly IFR on an airway on your own navigation. Who is responsible for terrain clearance?', a: ['The pilot-in-command', 'The area control centre', 'The flight information centre', 'The airline operations centre'], c: 0, why: 'ATC takes this over only when it vectors you or takes you off the ATS route.' } },

  { g: 'Flight information' },
  { t: 'Flight information region', s: 'FIR: no gap on the map',
    set: { view: 'over', fir: true, L: '', from: TLIFT + 200, rate: 20, beam: false }, labels: ['Switzerland FIR', 'Milano FIR', 'FIR boundary'],
    b: `<p>All airspace belongs to a <b>flight information region</b>. In an FIR you always get at least two services: ${uc('fis', 'flight information')} and ${uc('alr', 'alerting')}.</p>
<ul><li>Control areas and zones lie <b>inside</b> the FIR and are part of it.</li><li>The borders follow State borders only roughly. They should suit the routes.</li><li>High up, a separate <b>UIR</b> may join several FIRs.</li></ul>`,
    acts: [['air:all', 'With controlled airspace'], ['air:', 'FIR only'], ['view:over', 'Overview'], ['view:top', 'From above']],
    x: 'FIR = information and alerting. A CTA or CTR inside it adds control. An FIR has no gaps between ground and upper limit, except where a UIR lies above.',
    q: { q: 'Which services does an FIR provide as a minimum?', a: ['Flight information and alerting service', 'Air traffic control and alerting service', 'Approach control only', 'Search and rescue'], c: 0, why: 'Definition: airspace within which flight information service and alerting service are provided.' } },
  { t: 'What FIS tells you', s: 'Weather, navaids, traffic',
    set: { who: 'vfr', view: 'near', foc: 'fis', L: '', fis: 'all', vf: 46, both: true, own: false, rate: 2 }, labels: ['Cessna 172', 'SIGMET', 'VOR out of service', 'Free balloon', 'Traffic'],
    b: `<p>The Cessna 172 crosses the Gotthard under VFR and talks to <b>Zurich Information</b>, a <b>flight information centre</b> (FIC). What could the FIC tell the pilot?</p>
<ul><li>SIGMET and AIRMET, volcanic ash</li><li>Navigation aids that have changed or failed</li><li>Aerodrome condition: snow, ice, water</li><li>Unmanned free balloons</li><li>Weather at the destination, collision hazards</li></ul>`,
    acts: [['fis:wx', 'Weather'], ['fis:nav', 'Navaid'], ['fis:bal', 'Balloon'], ['fis:trf', 'Traffic'], ['fis:all', 'All'], ['view:near', 'Close-up'], ['view:chase', 'Behind']],
    x: 'FIS gives advice and information useful for the safe and efficient conduct of flights. The pilot-in-command stays responsible.',
    q: { q: 'Which item is part of the flight information service?', a: ['Information on changes in the serviceability of navigation aids', 'Clearance to cross a control zone', 'Separation from IFR flights', 'Radar vectors to final'], c: 0, why: 'The others are ATC tasks.' } },
  { t: 'Information is not separation', s: 'You still have to look out',
    set: { who: 'vfr', view: 'chase', L: '', fis: 'trf', vf: 34, both: true, own: false, rate: 1 }, labels: ['Traffic'],
    b: `<p>Another Cessna comes the other way. The FIC may tell you about it, <b>if it knows</b>. It gives no heading and no level to keep you apart.</p>
<ul><li>VFR in class E and G: <b>see and avoid</b>.</li><li>Traffic that nobody knows of may not be mentioned.</li><li>If one unit does ATC and FIS, <b>ATC comes first</b> whenever it needs the time.</li></ul>`,
    acts: [['view:chase', 'Behind'], ['view:near', 'Close-up'], ['view:top', 'From above']],
    x: 'Traffic information does not relieve the pilot of any responsibility. The final decision about a change to the flight plan is the pilot’s.',
    q: { q: 'A controller has to separate two IFR flights while a VFR pilot asks for weather. What comes first?', a: ['The ATC service', 'The flight information', 'Whoever called first', 'Both at the same time'], c: 0, why: 'ATC has precedence over FIS whenever the provision of ATC so requires.' } },
  { t: 'AFIS', s: 'A voice, but no clearance',
    set: { view: 'near', foc: 'smv', L: '', tr: 'afis', who: 'afis', own: false, rate: 2, beam: false }, labels: ['Samedan', 'Cessna 172'],
    b: `<p>Samedan in the Engadin has a tower building, but <b>no control tower</b>. It is an uncontrolled aerodrome with an <b>aerodrome flight information service</b> (AFIS).</p>
<ul><li>AFIS tells you the wind, the runway in use and the known traffic.</li><li>It gives <b>no clearance</b> of its own. It may relay one from an ATC unit.</li><li>The pilot decides whether to take off or land.</li></ul>`,
    acts: [['view:near', 'Close-up'], ['view:top', 'From above'], ['view:chase', 'Behind']],
    x: 'AFIS = flight information and alerting for aerodrome traffic at an uncontrolled aerodrome. Do not mix it up with ATIS, which is a recording.',
    q: { q: 'What can an AFIS officer not do?', a: ['Issue a take-off clearance on their own', 'Report the surface wind', 'Inform about known traffic', 'Start the alerting service'], c: 0, why: 'AFIS is not ATC. Information and alerting only.' } },

  { g: 'Alerting' },
  { t: 'Who is looked after', s: 'Alerting service',
    set: { view: 'near', foc: 'both', both: true, L: '', vf: 24, from: tU('zacc') + 10, rate: 5, al: true, beam: false }, labels: ['A321neo', 'Cessna 172', 'No contact'],
    b: `<p>Would anybody notice if you did not arrive? That depends on who knows about you.</p>
<ul><li>${uc('alr', 'Always')}: every aircraft under <b>ATC</b>, and every aircraft believed to be subject to <b>unlawful interference</b>.</li><li>As far as practicable: every other aircraft with a <b>flight plan</b> or otherwise <b>known</b> to ATS.</li><li>The third aircraft flies VFR without a flight plan and without radio: nobody would notice.</li></ul>`,
    acts: [['who:ifr', 'Under ATC'], ['who:vfr', 'Flight plan filed'], ['view:near', 'Both']],
    x: 'The service has no separate unit. Every ATS unit gives it to the traffic it serves.',
    q: { q: 'To which flights is the alerting service always provided?', a: ['To all aircraft provided with ATC service', 'To all aircraft in the FIR', 'Only to flights with passengers', 'Only on request'], c: 0, why: 'Under ATC always. Others with a flight plan or otherwise known as far as practicable.' } },
  { t: 'The Cessna is missing', s: 'From question to alarm',
    set: { who: 'vfr', view: 'near', foc: 'alr', L: '', vf: 47, alr: 1, own: false, rate: 2 }, labels: ['Last known position', 'Zurich Information', 'RCC', 'Locarno', 'Birrfeld'],
    b: `<p>No sign of the Cessna 172. The <b>flight information centre</b> or the <b>ACC</b> is the central point: it asks other units, collects the answers and informs the <b>rescue coordination centre</b> (RCC).</p>
<ul><li><b class="uc twr">Uncertainty</b> (INCERFA): no news <b>30 minutes</b> after a report was due, or after the ETA.</li><li><b class="uc apr">Alert</b> (ALERFA): inquiries fail, or cleared to land and not down within <b>5 minutes</b>.</li><li><b class="uc alr">Distress</b> (DETRESFA): grave and imminent danger is likely, for example fuel exhausted.</li></ul>`,
    acts: [['alr:1', 'Uncertainty'], ['alr:2', 'Alert'], ['alr:3', 'Distress'], ['view:near', 'Close-up'], ['view:over', 'Overview']],
    x: 'A tower that notices a problem informs its FIC or ACC, which tells the RCC. If it is urgent, the tower alerts the local rescue services first. The rescue itself: see Search and Rescue.',
    q: { q: 'Who notifies the rescue coordination centre?', a: ['The ACC or FIC', 'The operator of the aircraft', 'The destination aerodrome only', 'The ATS reporting office'], c: 0, why: 'ACC or FIC is the central point for all information about an emergency in its area.' } },

  { g: 'All together' },
  { t: 'The whole flight', s: 'Name the unit before it changes',
    set: { view: 'chase', L: 'auto', from: 0, rate: 10, quizz: true }, labels: ['A321neo'],
    b: `<p>Now from the stand to the runway exit in Milan. Before each handover, say aloud who comes next. The chain shows if you were right.</p>
<ul><li>Now: <b><span data-v="unit"></span></b>, <span data-v="svc"></span>.</li><li>Airspace: <b><span data-v="air"></span></b>.</li><li>Next: <b><span data-v="next"></span></b>.</li></ul>`,
    acts: [['t:0', 'From the stand'], ['t:zapp', 'Departure'], ['t:macc', 'Border'], ['t:mtwr', 'Landing'], ['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: 'Order for the exam: Delivery, Ground, Tower, Approach, Area Control, then Area Control of the neighbour, Approach, Tower, Ground.',
    q: { q: 'An IFR flight climbs through a TMA into the airway system. Which units control it, in order?', a: ['Tower, approach control, area control', 'Tower, area control, approach control', 'Approach control, tower, area control', 'Flight information centre, tower, area control'], c: 0, why: 'From the ground up: CTR with the tower, TMA with approach, CTA and airways with area control.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'flugsicherung', open: setupLesson, act, isActive: lesActive, after: lesAfter }); }
function lesVal(k) {
  const a = S.ac, i = unitAt(FL, S.t), n = UNITS[i + 1], A = a.air ? airAt(a.x, a.z, a.ft, AREA[UNITS[i].id]) : null;
  switch (k) { case 'unit': return UNITS[i].n; case 'svc': return UNITS[i].svc.toLowerCase(); case 'freq': return UNITS[freqAt(FL, S.t)].n; case 'next': return n ? n.n : 'nobody, the flight is over'; case 'air': return A ? A.name : 'on the ground'; case 'agl': return f100(Math.max(0, a.ft - gFt(a.x, a.z))) + ' ft'; }
  return '';
}
function lesAfter() { $$('#lessons [data-v]').forEach(e => { const v = String(lesVal(e.dataset.v)); if (e.textContent !== v) e.textContent = v; }); }
const DEF = { view: 'over', foc: 'both', fcam: 'all', who: 'ifr', both: false, own: true, L: 'auto', hot: '', dep: 'lvl', hold: false, fir: false, tr: '', sect: 0, fis: '', alr: 0, clr: false, area: '', field: '', from: 0, to: 0, vf: VFR.d0, rate: 10, beam: true, hud: true, al: false, play: true };
function setupLesson(k) { if (k < 0) return; const s = lessonItems[k].set || {}; quizOff(); apply(s); }
// eine Lage einstellen: alles auf Anfang, dann die Werte der Lektion
function apply(s) { for (const n of Object.keys(DEF)) if (n !== 'view') S[n] = s[n] !== undefined ? s[n] : DEF[n]; flight(); startAt(S.from); go(s.view || 'over'); syncUi(); }
function startAt(t) { flight(); S.from = t; S.t = clamp(t, 0, flEnd()); S.vt = 0; S.tt = 0; S.wait = 0; S.said = {}; S.lastU = -1; callT = 0; acUpdate(); }
const timeOf = v => v === 'roll' ? GT.roll - 6 : UI[v] !== undefined ? FL.T[UI[v]].at + (UI[v] > 2 ? 2 : 0) : +v;
// Knöpfe: «view:…», «t:Stelle|roll|Sekunde», «who:ifr|vfr», «air:Gruppen», «hot:Gruppe», «dep:…», «hold:0|1», «sect:1|2», «fis:…», «alr:n», «area:…», «fld:…»
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  if (k === 'view') { go(v); syncUi(); return; }
  if (k === 't') { S.to = 0; const t = timeOf(v); startAt(t); S.play = true; go(S.view); }
  else if (k === 'who') { S.who = v; S.both = true; go('chase'); }
  else if (k === 'air') { S.L = v; S.hot = ''; } else if (k === 'hot') { S.hot = v; }
  else if (k === 'dep') { S.dep = v; flight(); startAt(GT.roll - 6); S.play = true; if (S.view !== 'chase') go('tower'); }
  else if (k === 'hold') { S.hold = v === '1'; flight(); const L = lessonItems[LES.current]; startAt((L && L.set.from) || FL.tFir - 60); S.play = true; go(S.view); }
  else if (k === 'sect') S.sect = +v; else if (k === 'fis') { S.fis = v; S.tt = 0; go('near'); } else if (k === 'alr') { S.alr = +v; }
  else if (k === 'area') { S.area = v; if (S.view !== 'field') go('field'); } else if (k === 'fld') { S.field = v; S.tt = 0; go(S.view); }
  syncUi();
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  if (k === 'view') return S.view === v; if (k === 'air') return S.L === v; if (k === 'hot') return S.hot === v; if (k === 'fld') return S.field === v; if (k === 'hold') return S.hold === (v === '1'); if (k === 'who') return S.view === 'chase' && S.who === v; if (k === 't') return false; return String(S[k]) === v;
}
