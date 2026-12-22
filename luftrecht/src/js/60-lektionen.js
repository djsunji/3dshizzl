// Lektionen: Watch · Try it · Exam tip · Question. «set» überschreibt BASE. look: [Breite, Länge, Abstand der Kamera in 1000 km].
const BASE = { mode: 'globe', view: 'world', at: 0, play: true, map: 'icao', sel: '', route: '', wall: false, offices: false, look: [38, 12, 24], sc: 'own', perm: false, sarp: false, annex: 0, calc: false, kind: 'injury', claim: 200000, defence: false, wilful: false, kg: 100 };
const LESSONS = [
  { g: 'The Chicago Convention' },
  { t: 'Chicago, 1944', s: 'One treaty for the whole sky',
    set: { look: [41, -60, 25], map: 'icao' },
    b: `<p>In November 1944 the war was not over, but the United States invited the world to Chicago to agree on the rules for civil flying. On <b>7 December 1944</b>, 52 States signed the <b>Convention on International Civil Aviation</b>.</p>
<p>It came into force on <b>4 April 1947</b> and created <b>ICAO</b>, an agency of the United Nations in Montréal. Today <b>193 States</b> are members, shown in blue.</p>
<ul><li>Turn the globe and tap a few States.</li><li>Liechtenstein has no seat of its own. The Convention applies there through Switzerland.</li><li>The Convention covers <b>civil</b> aircraft. State aircraft follow other rules.</li></ul>`,
    acts: [['sel:CH', 'Switzerland'], ['sel:LI', 'Liechtenstein'], ['sel:CK', 'Cook Islands'], ['sel:', 'Whole world']],
    x: 'Chicago Convention: signed 7 December 1944, in force 4 April 1947. It is the basis of ICAO. ICAO is an agency of the United Nations, IATA is a trade association of airlines.',
    q: { q: 'Which document is the basis of ICAO?', a: ['The Chicago Convention of 1944', 'The Warsaw Convention of 1929', 'The Tokyo Convention of 1963', 'The Treaty of Rome'], c: 0, why: 'Part II of the Chicago Convention sets up the International Civil Aviation Organization. Warsaw deals with liability, Tokyo with offences on board.' } },
  { t: 'Who owns the sky?', s: 'Complete and exclusive sovereignty',
    set: { route: 'JNB', view: 'route', wall: true, map: 'none', at: 14 },
    b: `<p>Article 1 is the most important sentence in air law: every State has <b>complete and exclusive sovereignty</b> over the airspace above its territory.</p>
<p>The coloured walls stand on the borders. On the way from Zurich to Johannesburg the A350 leaves one sovereign airspace and enters the next, ten States on one flight.</p>
<ul><li>"Complete" means the State makes the rules there. "Exclusive" means nobody else does.</li><li>The Convention sets no upper limit. Outer space is free, but no treaty says where it starts.</li></ul>`,
    acts: [['jump:0.04', 'Over Italy'], ['jump:0.43', 'Over Chad'], ['view:chase', 'Behind the aircraft'], ['view:route', 'Whole route']],
    x: 'Article 1: complete and exclusive sovereignty over the airspace above the territory. This holds for every State, not only for ICAO members.',
    q: { q: 'What does Article 1 of the Chicago Convention recognise?', a: ['Every State has complete and exclusive sovereignty over the airspace above its territory', 'Airspace above FL 660 belongs to nobody', 'ICAO controls the airspace of its members', 'Airlines may overfly any member State'], c: 0, why: 'Sovereignty is the starting point. All rights to fly in foreign airspace are given by the State below.' } },
  { t: 'Where territory ends', s: 'Land, 12 miles of sea, then nobody',
    set: { mode: 'air', view: 'over', sc: 'own', at: 3 },
    b: `<p>Article 2: territory is the land <b>and the territorial waters next to it</b>. Most States claim <b>12 nautical miles</b>, the limit in the law of the sea.</p>
<p>The A321neo comes in from the <b>high seas</b>. There no State is sovereign, but the flight is not without rules: Article 12 says the rules of the air are those of <b>ICAO Annex 2</b>.</p>
<ul><li>At the dashed line, 22 km before the beach, it enters State A.</li><li>The model is to scale: the walls stand 12 NM off the coast. Only the aircraft is enlarged.</li></ul>`,
    acts: [['t:3', 'High seas'], ['t:11.5', '12 NM line'], ['t:16', 'Coast'], ['t:23.5', 'Border']],
    x: 'Territory = land areas and adjacent territorial waters. Over the high seas the rules of the air are those established under the Convention: Annex 2, without differences.',
    q: { q: 'Which rules of the air apply over the high seas?', a: ['ICAO Annex 2', 'Those of the State of departure', 'Those of the nearest State', 'None'], c: 0, why: 'Article 12 makes Annex 2 binding over the high seas. No State can file a difference for this airspace.' } },
  { t: 'State aircraft and civil aircraft', s: 'Why the fighter must ask first',
    set: { mode: 'air', view: 'side', sc: 'state', at: 2 },
    b: `<p>Aircraft used in <b>military, customs and police</b> services are State aircraft (Article 3). They may not fly over or land in another State without <b>special authorisation</b>.</p>
<p>The F/A-18C of State B has none. It turns before the border.</p>
<ul><li>What counts is the use. An airliner on military service is a State aircraft too.</li><li>State aircraft must still have <b>due regard</b> for the safety of civil aircraft.</li></ul>`,
    acts: [['perm:0', 'No authorisation'], ['perm:1', 'With authorisation'], ['view:side', 'From the side'], ['view:top', 'From above']],
    x: 'State aircraft: military, customs and police services. The Chicago Convention applies only to civil aircraft.',
    q: { q: 'Which of these is a State aircraft under the Chicago Convention?', a: ['A helicopter on police duty', 'An airliner of a State-owned airline', 'A private jet carrying a minister on holiday', 'An aircraft registered in a State'], c: 0, why: 'Article 3 names military, customs and police services. Who owns the aircraft is not the test.' } },
  { t: 'Intercepted, not attacked', s: 'Article 3 bis',
    set: { mode: 'air', view: 'low', sc: 'icept', at: 4 },
    b: `<p>An airliner enters State A off its route. The State may <b>intercept</b> it and may <b>require it to land</b> at a designated airport.</p>
<p>Article 3 bis draws a line: States must <b>refrain from the use of weapons against civil aircraft in flight</b>. It was added after a Korean Boeing 747 was shot down in 1983.</p>
<ul><li>The aircraft must obey the order. Its own State must make this a legal duty and punish violations.</li><li>The signals of the interceptor are in Annex 2.</li></ul>`,
    acts: [['t:4', 'Off route'], ['t:12', 'Beside it'], ['t:21', 'Follow me'], ['t:30.5', 'Landed']],
    x: 'Article 3 bis: no weapons against civil aircraft in flight. In an interception the lives of persons on board and the safety of the aircraft must not be endangered.',
    q: { q: 'A civil aircraft enters a State without permission. What may the State do?', a: ['Require it to land at a designated airport', 'Use weapons after one warning', 'Seize the aircraft in flight', 'Nothing, until it leaves'], c: 0, why: 'The State may demand a landing and may intercept. It must not use weapons against a civil aircraft in flight.' } },
  { t: 'Scheduled or not?', s: 'Two flights, two articles',
    set: { mode: 'air', view: 'over', sc: 'sched', at: 3 },
    b: `<p><b>Article 5</b>: a flight that is <b>not scheduled</b> may enter, cross and stop for non-traffic purposes <b>without prior permission</b>. The State may require it to land. So the Cessna flies on.</p>
<p><b>Article 6</b>: a <b>scheduled</b> international service needs <b>special permission</b>. Without it the A321neo turns back at the border.</p>
<ul><li>The permission normally comes from a <b>bilateral agreement</b> between the two States.</li><li>In practice many States also want charter flights to ask first. Check the AIP.</li><li><b>Cabotage</b>, traffic inside another State, may be refused (Article 7).</li></ul>`,
    acts: [['perm:0', 'No permission'], ['perm:1', 'Agreement signed'], ['view:top', 'From above'], ['view:over', 'Overview']],
    x: 'Non-scheduled (Art. 5): no prior permission for overflight and stops for non-traffic purposes. Scheduled (Art. 6): special permission or other authorisation needed.',
    q: { q: 'What does a scheduled international air service need to operate into another contracting State?', a: ['Special permission or other authorisation of that State', 'Only a flight plan', 'Approval by the ICAO Council', 'Nothing, Article 5 allows it'], c: 0, why: 'Article 6: no scheduled service without the permission of the State, and only under its terms.' } },
  { t: 'The first two freedoms on the map', s: 'Transit Agreement: 135 yes, some big gaps',
    set: { map: 'transit', look: [48, 60, 25] },
    b: `<p>Asking for every overflight would be slow. So in Chicago many States also signed the <b>International Air Services Transit Agreement</b>. It exchanges the two <b>technical freedoms</b>: overfly, and land for non-traffic purposes such as fuel.</p>
<p>Green States are parties, 135 on the ICAO list. Some of the largest States are grey: the <b>Russian Federation</b> and <b>Canada</b>, which left in 1988. There every airline needs the right from a separate agreement.</p>
<ul><li>The <b>Transport Agreement</b> offers five freedoms at once. Only 11 States are in it.</li><li>All nine freedoms are in the model Airline Business Models.</li></ul>`,
    acts: [['map:transit', 'Transit: 2 freedoms'], ['map:transport', 'Transport: 5 freedoms'], ['sel:CA', 'Canada'], ['sel:RU', 'Russian Federation']],
    x: 'Technical freedoms: 1st, overfly without landing; 2nd, land for non-traffic purposes. Commercial freedoms: 3rd, 4th and 5th.',
    q: { q: 'Which freedoms are exchanged in the International Air Services Transit Agreement?', a: ['The first and second', 'The third and fourth', 'The first to fifth', 'All nine'], c: 0, why: 'The Transit Agreement holds the two technical freedoms. The Transport Agreement adds the third, fourth and fifth.' } },
  { t: 'An aircraft has a nationality', s: 'One State, painted on the fuselage',
    set: { mode: 'annex', view: 'pin', annex: 7 },
    b: `<p>An aircraft has the nationality of the State in which it is <b>registered</b> (Article 17). It cannot be registered in more than one State at a time, but the registration may be moved.</p>
<p>The marks show it: the nationality mark first, then the registration mark. <b>Annex 7</b> says how large they must be and where they go.</p>
<ul><li>The <b>State of Registry</b> issues the certificate of airworthiness and the certificate of registration.</li><li>On an international flight the aircraft must carry its papers (Article 29): registration, airworthiness, crew licences, journey log book, radio licence, passenger list, cargo manifest.</li></ul>`,
    acts: [['annex:7', 'Marks, Annex 7'], ['annex:8', 'Airworthiness, Annex 8'], ['annex:1', 'Licences, Annex 1'], ['view:over', 'Whole airport']],
    x: 'Nationality = State of registration, never two at once. The ICAO nationality marks are in Annex 7: D Germany, F France, G United Kingdom, HB Switzerland, N United States.',
    q: { q: 'What decides the nationality of an aircraft?', a: ['The State in which it is registered', 'The nationality of the owner', 'The State of the manufacturer', 'The nationality of the commander'], c: 0, why: 'Article 17. The owner may be a leasing company in a third State. This does not change the nationality.' } },
  { t: 'Whose rules apply now?', s: 'Zurich to Boston, State by State',
    set: { route: 'BOS', view: 'route', map: 'none', wall: true, at: 5 },
    b: `<p>Two laws travel together. The rules of the air come from the <b>State below</b>. Registration, airworthiness and many crew matters stay with the <b>State of Registry</b>, here Switzerland (HB).</p>
<p>Over the Atlantic the line turns light blue: <b>high seas</b>. Now Annex 2 applies, and air traffic control is provided by States under regional ICAO agreements.</p>
<ul><li>Providing air traffic control over the ocean does <b>not</b> make the airspace theirs.</li><li>Article 33: other States must accept the certificates and licences, if they meet the ICAO minimum.</li></ul>`,
    acts: [['jump:0.06', 'Over France'], ['jump:0.5', 'Mid-Atlantic'], ['jump:0.78', 'Over Canada'], ['view:chase', 'Behind the aircraft']],
    x: 'An aircraft follows the rules of the State it flies over. Certificates and licences of the State of Registry are recognised by the others if they meet the minimum standards (Art. 33).',
    q: { q: 'A Swiss aircraft flies over France. Whose rules of the air must it follow?', a: ['Those of France', 'Those of Switzerland', 'Those of the State of destination', 'Those of the State of the manufacturer'], c: 0, why: 'Articles 11 and 12: the rules of the State overflown apply to all aircraft, whatever their nationality.' } },

  { g: 'ICAO at work' },
  { t: 'Assembly, Council, Commission', s: 'Who decides what',
    set: { mode: 'hall', view: 'hall' },
    b: `<p>The <b>Assembly</b> is all 193 States, one vote each. It meets at least once in <b>three years</b>, sets the policy and the budget and elects the Council.</p>
<p>The <b>Council</b> is the permanent body. It answers to the Assembly and adopts the Annexes. Since June 2026 it has <b>40</b> seats, before that 36. The <b>Air Navigation Commission</b> prepares the technical standards. It has <b>21</b> members, before that 19.</p>
<ul><li>Colours in the Council: gold for States of chief importance in air transport, green for the largest contribution to facilities, blue for all regions of the world.</li><li>Purple: the four seats filled on 20 November 2026, Ethiopia, Indonesia, Oman and Türkiye.</li></ul>`,
    acts: [['view:assembly', 'Assembly'], ['view:council', 'Council'], ['view:anc', 'Commission'], ['world:council', 'Council on the map']],
    x: 'Assembly: sovereign body, every 3 years. Council: permanent body, elected for 3 years, adopts SARPs. Many question banks still say 36 Council States and 19 Commission members, the numbers before June 2026.',
    q: { q: 'Which body of ICAO adopts the Standards and Recommended Practices?', a: ['The Council', 'The Assembly', 'The Air Navigation Commission', 'The Secretariat'], c: 0, why: 'The Commission prepares and recommends, the Council adopts, with a majority of two thirds.' } },
  { t: 'How a standard is born', s: 'About two years from idea to rule',
    set: { mode: 'hall', view: 'hall', sarp: true, at: 0 },
    b: `<p>Follow the white sheet. A proposal goes to the <b>Air Navigation Commission</b>. After a first review all States get a letter and <b>three months</b> to comment.</p>
<p>After the final review the <b>Council</b> votes. An Annex needs <b>two thirds</b>, so 27 of 40. Then the States can still object: the change fails only if a <b>majority</b> of them disapproves.</p>
<ul><li>At the end most States turn green: they comply. The orange ones have told ICAO about a <b>difference</b>.</li></ul>`,
    acts: [['t:5', 'Review'], ['t:12', 'Letter'], ['t:24', 'Vote'], ['t:37', 'In use']],
    x: 'Annexes: adopted by the Council with a two-thirds majority. PANS are approved, not adopted, and have a lower status than Standards.',
    q: { q: 'What majority does the Council need to adopt an Annex?', a: ['Two thirds', 'A simple majority', 'All members', 'Three quarters'], c: 0, why: 'Article 90 asks for two thirds of the Council. With 40 members this is 27.' } },
  { t: 'Standard, recommendation, difference', s: '"Shall" and "should"',
    set: { mode: 'hall', view: 'assembly', sarp: true, at: 41, play: false },
    b: `<p>A <b>Standard</b> uses the word "shall". Uniform application is <b>necessary</b> for safety or regularity. A <b>Recommended Practice</b> uses "should": uniform application is <b>desirable</b>.</p>
<p>A State that cannot comply with a Standard must notify ICAO <b>at once</b> (Article 38). The orange delegates have done so. For a Recommended Practice a State is invited to tell, but not obliged.</p>
<ul><li>The significant differences are published in the State's <b>AIP, GEN 1.7</b>.</li><li>An Annex does not bind you as a pilot directly. The <b>national or European law</b> that puts it into force does.</li><li><b>PANS</b> are procedures in more detail, for example Doc 4444. <b>SUPPS</b> (Doc 7030) hold for one region.</li></ul>`,
    acts: [['view:assembly', 'Assembly'], ['view:council', 'Council'], ['jumpt:30.5', 'Before the deadline'], ['jumpt:41', 'After it']],
    x: 'Standard: necessary. Recommended Practice: desirable. Differences: notify ICAO under Article 38, publish in AIP GEN 1.7.',
    q: { q: 'A State cannot comply with an ICAO Standard. What must it do?', a: ['Notify ICAO of the difference immediately', 'Leave ICAO', 'Ask the Council for an exemption', 'Nothing, Standards are voluntary'], c: 0, why: 'Article 38. ICAO passes the information to the other States, and the difference also appears in the AIP.' } },
  { t: 'The Annexes on the ground', s: 'Airport, tower, weather, papers',
    set: { mode: 'annex', view: 'over' },
    b: `<p>There are <b>19 Annexes</b>. You do not need to learn a dry list: every one of them has its place at an airport. Tap the numbers.</p>
<p>Start with the ones you see from the cockpit: <b>14</b> the runway, <b>11</b> the tower, <b>10</b> the localizer, <b>3</b> the weather, <b>4</b> the chart and <b>15</b> the NOTAM.</p>
<ul><li>Neighbours that get mixed up: <b>10</b> is the radio, <b>11</b> is the controller.</li><li><b>14</b> is the aerodrome, <b>15</b> is the information about it.</li></ul>`,
    acts: [['annex:14', '14 Aerodromes'], ['annex:11', '11 Air Traffic Services'], ['annex:10', '10 Telecommunications'], ['annex:3', '3 Meteorology'], ['annex:4', '4 Charts'], ['annex:15', '15 AIS']],
    x: 'Learn these by heart: 1 Licensing, 2 Rules of the Air, 6 Operation, 8 Airworthiness, 10 Telecommunications, 11 ATS, 14 Aerodromes, 15 AIS.',
    q: { q: 'Which Annex deals with the design of aerodromes?', a: ['Annex 14', 'Annex 11', 'Annex 15', 'Annex 9'], c: 0, why: 'Annex 14: Volume I aerodromes, Volume II heliports. Annex 15 holds the information services.' } },
  { t: 'The Annexes for people and safety', s: 'Crew, passengers, rescue, investigation',
    set: { mode: 'annex', view: 'pin', annex: 9 },
    b: `<p>The other Annexes are about people and safety. <b>9</b> Facilitation gets passengers and cargo through the border quickly. <b>17</b> Security keeps dangerous people out. They stand close together and are often confused.</p>
<p><b>12</b> finds you after an accident, <b>13</b> finds out why it happened. <b>18</b> is dangerous goods, <b>16</b> the environment, and <b>19</b>, the youngest, is safety management.</p>
<ul><li>The purpose of an Annex 13 investigation is <b>prevention</b>, not blame.</li><li>Only two Annexes are not mainly technical: 9 and 17.</li></ul>`,
    acts: [['annex:9', '9 Facilitation'], ['annex:17', '17 Security'], ['annex:12', '12 Search and Rescue'], ['annex:13', '13 Investigation'], ['annex:18', '18 Dangerous Goods'], ['annex:19', '19 Safety Management']],
    x: 'Annex 9 Facilitation, Annex 17 Security, Annex 12 SAR, Annex 13 Accident Investigation, Annex 18 Dangerous Goods, Annex 19 Safety Management.',
    q: { q: 'Customs and immigration procedures for aircraft and passengers are in which Annex?', a: ['Annex 9', 'Annex 17', 'Annex 6', 'Annex 18'], c: 0, why: 'Annex 9 is Facilitation: entry and departure of aircraft, persons and cargo. Annex 17 is Security.' } },
  { t: 'Seven offices for the world', s: 'Regions and audits',
    set: { map: 'icao', offices: true, look: [25, 5, 25] },
    b: `<p>Headquarters are in <b>Montréal</b>. Seven <b>regional offices</b> help the States to put the standards into practice: Mexico City, Lima, Paris, Dakar, Cairo, Nairobi and Bangkok.</p>
<p>ICAO is no police. But it <b>audits</b> how well each State watches over its aviation (USOAP, Universal Safety Oversight Audit Programme) and publishes the result.</p>
<ul><li>Europe and the North Atlantic belong to the office in <b>Paris</b>.</li><li>If States disagree about the Convention, the <b>Council</b> decides. They can appeal to the International Court of Justice (Article 84).</li></ul>`,
    acts: [['look:47,2,16', 'Paris'], ['look:5,20,22', 'Africa'], ['look:15,100,20', 'Bangkok'], ['look:20,-85,22', 'Americas']],
    x: 'Headquarters Montréal, seven regional offices. Europe is looked after by Paris (EUR/NAT).',
    q: { q: 'Where are the headquarters of ICAO?', a: ['Montréal', 'Geneva', 'Chicago', 'Paris'], c: 0, why: 'The Convention was signed in Chicago, the organisation sits in Montréal. Paris is the regional office for Europe and the North Atlantic.' } },

  { g: 'Europe' },
  { t: 'EASA, EUROCONTROL, ECAC, IATA', s: 'Four names that get mixed up',
    set: { map: 'easa', look: [50, 14, 13.5] },
    b: `<p><b>EASA</b> in Cologne is the safety agency of the European Union. It drafts the rules and certifies aircraft. 31 States take part: the 27 of the EU plus Switzerland, Norway, Iceland and Liechtenstein.</p>
<p><b>EUROCONTROL</b> in Brussels works for air traffic management: flow management, route charges and the control centre in Maastricht. 42 States. <b>ECAC</b> near Paris is a forum of 44 States for a common policy.</p>
<ul><li><b>IATA</b> is no authority at all. It is the <b>association of airlines</b>: tickets, tariffs, clearing house, dangerous goods handbook.</li><li>European regulations bind directly. An ICAO Annex does not.</li></ul>`,
    acts: [['map:easa', 'EASA'], ['map:eurocontrol', 'EUROCONTROL'], ['map:ecac', 'ECAC'], ['sel:GB', 'United Kingdom']],
    x: 'EASA: safety rules and certification. EUROCONTROL: air traffic management. ECAC: policy forum. IATA: airlines.',
    q: { q: 'What is IATA?', a: ['A trade association of airlines', 'An agency of the United Nations', 'An agency of the European Union', 'The association of airline pilots'], c: 0, why: 'ICAO is the UN agency, EASA the EU agency, IFALPA the pilots. IATA represents airlines.' } },

  { g: 'Offences on board' },
  { t: 'The Tokyo Convention', s: 'What the commander may do',
    set: { mode: 'air', view: 'side', sc: 'tokyo', at: 0 },
    b: `<p>A passenger attacks the crew between two States. Whose law applies? The <b>Tokyo Convention of 1963</b>: the <b>State of registration</b> has jurisdiction over offences on board.</p>
<p>There are two clocks. For the offences "in flight" runs from <b>take-off power</b> to the <b>end of the landing run</b>. For the powers of the commander it runs longer: from the moment <b>all external doors are closed</b> until one is <b>opened</b>.</p>
<ul><li>The commander may restrain a person, <b>disembark</b> them, or <b>deliver</b> them to the authorities after a serious offence.</li><li>The commander can <b>order the crew</b> to help and can <b>ask passengers</b>, but cannot order them.</li><li>Since 2020 the Montréal Protocol 2014 also gives jurisdiction to the State of landing and the State of the operator, for the States that have joined it.</li></ul>`,
    acts: [['t:4', 'Doors closed'], ['t:9', 'Take-off'], ['t:33', 'Run ends'], ['t:39', 'Doors open']],
    x: 'Tokyo 1963: State of registration has jurisdiction. Commander’s powers: doors closed to doors open. Crew may be required to assist, passengers only requested or authorised.',
    q: { q: 'The commander must restrain a passenger. Whom may the commander require to help?', a: ['The other crew members', 'Any passenger', 'Only police officers on board', 'Nobody'], c: 0, why: 'Article 6: the commander may require crew members to assist. Passengers can only be requested or authorised.' } },
  { t: 'The Hague, Montréal, Beijing', s: 'No safe harbour for hijackers',
    set: { map: 'icao', look: [48, 20, 24] },
    b: `<p>Tokyo said little about hijacking. As cases rose, two more treaties followed. <b>The Hague 1970</b>: unlawful <b>seizure</b> of aircraft. <b>Montréal 1971</b>: other unlawful acts against the <b>safety</b> of civil aviation, such as sabotage and bombs.</p>
<p>Both follow one idea: the State where the offender is found must <b>extradite or prosecute</b>. There is no safe harbour.</p>
<ul><li>A Protocol of 1988 added acts of violence at <b>airports</b>.</li><li>The <b>Beijing</b> Convention and Protocol of 2010 bring both up to date, for example the use of an aircraft as a weapon.</li><li>After a hijacking the State of landing must let passengers and crew <b>continue their journey</b> and return the aircraft.</li></ul>`,
    acts: [['sel:JP', 'Tokyo 1963'], ['sel:NL', 'The Hague 1970'], ['sel:CA', 'Montréal 1971'], ['sel:CN', 'Beijing 2010']],
    x: 'Tokyo 1963: offences on board. The Hague 1970: unlawful seizure. Montréal 1971: unlawful acts against safety. Do not confuse it with Montréal 1999, which is about liability.',
    q: { q: 'Which convention deals with the unlawful seizure of aircraft?', a: ['The Hague 1970', 'Warsaw 1929', 'Rome 1952', 'Montréal 1999'], c: 0, why: 'The Hague Convention for the Suppression of Unlawful Seizure of Aircraft. Montréal 1971 covers sabotage and other acts.' } },

  { g: 'Who pays?' },
  { t: 'From Warsaw to Montréal', s: 'When does the Convention apply?',
    set: { map: 'mc99', look: [38, 5, 25] },
    b: `<p>The <b>Warsaw Convention of 1929</b> was the first treaty on what an airline owes its passengers. Its limits were low. The <b>Montréal Convention of 1999</b> replaces it between its parties, in force since 4 November 2003.</p>
<p>It applies to <b>international carriage</b>: departure and destination are in two party States. It also applies if both are in the <b>same</b> party State with an agreed stop abroad.</p>
<ul><li>So a <b>return ticket</b> counts from its starting point: Zurich to anywhere and back is covered, because Switzerland is a party.</li><li>What counts is the <b>contract</b>, not the nationality of the airline or the passenger.</li><li>Where only one of the two States is a party to Montréal, the old Warsaw rules may still apply.</li></ul>`,
    acts: [['trip:CH-US-0', 'Zurich to Boston'], ['trip:CH-DZ-0', 'Zurich to Algiers'], ['trip:CH-DZ-1', 'Zurich to Algiers and back'], ['trip:CH-CH-0', 'Zurich to Geneva']],
    x: 'Warsaw 1929 and Montréal 1999: liability of the air carrier for passengers, baggage and cargo in international carriage. The ticket is the evidence of the contract.',
    q: { q: 'What does the Montréal Convention of 1999 deal with?', a: ['The liability of the air carrier', 'Offences on board', 'The freedoms of the air', 'Damage to third parties on the ground'], c: 0, why: 'Passengers, baggage and cargo. Offences are in Tokyo 1963, third parties on the ground in Rome 1952.' } },
  { t: 'Injury and death: two tiers', s: '151,880 SDR without any fault',
    set: { mode: 'coin', view: 'injury', calc: true, kind: 'injury', claim: 250000, defence: false },
    b: `<p>One coin is 100 <b>special drawing rights</b> (SDR), a unit of the International Monetary Fund. If a passenger is killed or injured in an <b>accident</b> on board or while boarding or leaving, the carrier pays in two tiers.</p>
<p>Up to <b>151,880 SDR</b> (gold) it is liable <b>without fault</b>. Above that (green) there is <b>no limit</b>, unless the carrier proves that it was not negligent.</p>
<ul><li>Press the second button: with this proof only the first tier is paid. The red coins are not.</li><li>The amount is valid since <b>28 December 2024</b>. Before that it was 128,821 SDR, in 1999 it was 100,000.</li></ul>`,
    acts: [['defence:0', 'Carrier has no proof'], ['defence:1', 'Carrier proves: no negligence'], ['claim:100000', 'Claim 100,000'], ['claim:250000', 'Claim 250,000']],
    x: 'Under Montréal 1999 liability for death and injury is in principle unlimited. The first tier is strict, the second presumes fault of the carrier.',
    q: { q: 'What does the figure of 151,880 SDR mean?', a: ['Up to it, the carrier is liable without fault', 'It is the maximum any passenger can get', 'It is the minimum paid after any accident', 'It is the limit for cargo'], c: 0, why: 'It is the end of the first tier. Beyond it the carrier also pays, unless it proves that it was not at fault.' } },
  { t: 'Delay, baggage, cargo', s: 'Three limits and three deadlines',
    set: { mode: 'coin', view: 'all' },
    b: `<p>Here the piles are much smaller, and they are real <b>limits</b>. Delay of a passenger: <b>6,303 SDR</b>. Baggage: <b>1,519 SDR</b> per passenger. Cargo: <b>26 SDR per kilogram</b>, shown for 100 kg.</p>
<p>The deadlines are short. Damaged baggage: complain in writing within <b>7 days</b>. Damaged cargo: <b>14 days</b>. Delayed baggage or cargo: <b>21 days</b>.</p>
<ul><li>Baggage worth more? Declare its value at check-in and pay the supplement.</li><li>For delay the carrier is free if it took all measures that could reasonably be required.</li><li>If the damage was done on purpose or recklessly, the limits for delay and baggage fall.</li><li>After <b>two years</b> the right to sue is gone.</li></ul>`,
    acts: [['kind:delay', 'Delay'], ['kind:bag', 'Baggage'], ['kind:cargo', 'Cargo'], ['kind:all', 'Compare all']],
    x: 'Complaints: 7 days damaged baggage, 14 days damaged cargo, 21 days delay. Court action: 2 years.',
    q: { q: 'Your suitcase is damaged. Within which time must you complain in writing?', a: ['7 days', '14 days', '21 days', '2 years'], c: 0, why: 'Article 31: 7 days for damaged checked baggage, 14 days for cargo, 21 days for delay.' } },
  { t: 'Late in Europe', s: 'EC 261: money without damage',
    set: { map: 'easa', look: [50, 10, 14] },
    b: `<p>European <b>Regulation 261/2004</b> goes further. It pays a fixed sum for <b>denied boarding, cancellation</b> and a delay of <b>three hours or more</b> at the destination. No damage has to be proven.</p>
<p>It covers every flight <b>from</b> the EU, and flights <b>to</b> the EU with an EU airline. Switzerland, Norway and Iceland apply it too.</p>
<ul><li><b>250 €</b> up to 1,500 km, <b>400 €</b> up to 3,500 km, <b>600 €</b> beyond.</li><li>Nothing is paid in <b>extraordinary circumstances</b>, such as a storm or a closed airport. Care, such as meals and a hotel, is still due.</li><li>A reform was published in October 2026. It applies from 23 October 2027 and keeps the three hours and the amounts.</li></ul>`,
    acts: [['sel:FR', 'France, EU'], ['sel:CH', 'Switzerland'], ['sel:US', 'United States'], ['tab:liability', 'Calculator']],
    x: 'EC 261/2004: denied boarding, cancellation and long delay. 250, 400 or 600 euros, by distance.',
    q: { q: 'Which flight is NOT covered by EC 261/2004?', a: ['New York to Paris with a US airline', 'Paris to New York with a US airline', 'New York to Paris with a French airline', 'Rome to Madrid with a Spanish airline'], c: 0, why: 'Into the EU the Regulation covers only EU carriers. Out of the EU it covers every airline.' } },
  { t: 'Damage on the ground', s: 'The Rome Convention',
    set: { mode: 'air', view: 'low', sc: 'rome', at: 4 },
    b: `<p>A panel falls off and hits a house. The people below have no ticket and no contract with the airline. For them there is the <b>Rome Convention of 1952</b> on damage to <b>third parties on the surface</b>.</p>
<p>The <b>operator</b> is liable, and the victim has to prove only that the damage came from an <b>aircraft in flight</b> or something falling from it. <b>No fault</b> has to be shown.</p>
<ul><li>In return the liability is <b>limited</b>, by the mass of the aircraft.</li><li>Not many States have joined. Elsewhere <b>national law</b> decides, often with similar rules.</li><li>Do not confuse it with the Rome Convention of 1933 on the precautionary arrest of aircraft.</li></ul>`,
    acts: [['t:4', 'In flight'], ['t:8', 'Panel falls'], ['t:13', 'Damage'], ['view:side', 'From the side']],
    x: 'Rome Convention: damage caused by foreign aircraft to third parties on the surface. The operator is liable without proof of fault.',
    q: { q: 'A part falls from a foreign aircraft and damages a house. Which convention was made for this?', a: ['Rome 1952', 'Warsaw 1929', 'Tokyo 1963', 'Montréal 1999'], c: 0, why: 'Rome protects third parties on the surface. Warsaw and Montréal protect passengers and shippers, who have a contract.' } },
];
let LES = null;
function openLesson(k) { applySet(LESSONS.filter(x => x.t)[k].set); }
function applySet(s) { const o = Object.assign({}, BASE, s), at = o.at, view = o.view; S.quiz = null; delete o.at; delete o.view; const cutM = o.mode !== S.mode; Object.assign(S, o); S.t = at; S.trip = ''; go(view, cutM); syncUi(); }
const lookAt = k => { S.sel = k; if (!k) return; const l = selLL(); if (l) S.look = [clamp(l[0], -62, 72), l[1], ['RU', 'US', 'CA', 'CN', 'BR', 'AU'].includes(k) ? 22 : 15]; };
function toMode(m, view) { const c = S.mode !== m; S.mode = m; if (c) { S.t = 0; S.sarp = m === 'hall' ? S.sarp : false; } go(view || VIEWS[m][0][0], c); }
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); S.quiz = null;
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); syncUi(); return; }
  if (k === 't' || k === 'jumpt') { S.t = +v; S.play = k === 't'; }
  else if (k === 'jump') { S.t = +v * globeT; S.play = false; if (S.view === 'chase') go('chase', true); }
  else if (k === 'map') { S.map = v; if (S.mode !== 'globe') toMode('globe'); }
  else if (k === 'world') { S.map = v; S.sel = ''; S.look = [30, 10, 25]; toMode('globe'); }
  else if (k === 'sel') { S.route = ''; S.trip = ''; S.wall = false; lookAt(v); if (!v) S.look = [38, 12, 24]; if (S.mode !== 'globe') toMode('globe'); else go('world'); }
  else if (k === 'look') { S.look = v.split(',').map(Number); S.sel = ''; S.route = ''; go('world'); }
  else if (k === 'route') { S.sel = ''; S.offices = false; S.route = v; S.t = 0; S.play = true; S.wall = !!v; S.map = v ? 'none' : 'icao'; if (S.mode !== 'globe') toMode('globe', v ? 'route' : 'world'); else go(v ? 'route' : 'world'); }
  else if (k === 'sc') { S.sc = v; S.t = 0; S.play = true; S.perm = false; toMode('air', { state: 'side', tokyo: 'side', icept: 'low', rome: 'low' }[v] || 'over'); }
  else if (k === 'perm') { S.perm = v === '1'; S.t = S.sc === 'state' ? 3 : 4; S.play = true; }
  else if (k === 'sarp') { S.sarp = v === '1'; S.t = 0; S.play = true; toMode('hall', 'hall'); S.sarp = v === '1'; }
  else if (k === 'offices') { S.offices = true; S.sel = ''; S.route = ''; S.wall = false; S.map = 'icao'; S.look = [25, 5, 25]; toMode('globe', 'world'); }
  else if (k === 'annex') { S.annex = +v; toMode('annex', +v ? 'pin' : 'over'); }
  else if (k === 'trip') { const p = v.split('-'); setTrip(p[0], p[1], p[2] === '1'); }
  else if (k === 'kind') { if (v === 'all') { S.calc = false; toMode('coin', 'all'); } else { S.kind = v; S.calc = true; S.defence = S.wilful = false; S.claim = { injury: 250000, delay: 9000, bag: 2500, cargo: 4000 }[v]; toMode('coin', v === 'injury' ? 'injury' : v); } }
  else if (k === 'claim') { S.calc = true; S.claim = +v; if (S.mode !== 'coin') toMode('coin', S.kind); }
  else if (k === 'defence' || k === 'wilful') { S.calc = true; S[k] = v === '1'; if (S.mode !== 'coin') toMode('coin', S.kind); }
  syncUi();
}
function isActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  if (k === 'jumpt') return !S.play && Math.abs(S.t - v) < 0.05; if (k === 'jump') return !!S.route && !S.play && Math.abs(S.t / globeT - v) < 0.004;
  if (k === 'perm' || k === 'defence' || k === 'wilful' || k === 'sarp') return S[k] === (v === '1') && (k !== 'sarp' || S.mode === 'hall'); if (k === 'annex') return S.mode === 'annex' && S.annex === +v; if (k === 'sc') return S.mode === 'air' && S.sc === v;
  if (k === 'kind') return S.mode === 'coin' && (v === 'all' ? !S.calc : S.calc && S.kind === v); if (k === 'claim') return S.calc && S.claim === +v; if (k === 'look') return S.look.join() === v && !S.sel; if (k === 'map') return S.mode === 'globe' && S.map === v; if (k === 'world') return false;
  if (k === 'trip') return S.trip === v; if (k === 'offices') return S.offices && S.mode === 'globe'; if (k === 'view') return S.view === v; return String(S[k]) === v;
}
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'luftrecht', open: openLesson, act, isActive }); }
