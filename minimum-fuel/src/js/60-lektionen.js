// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Welt, Treibstoff, Warten, Störungen, Zeit und Ansicht ein. Laufende Werte über
// <span data-v="…">. Quellen: CAT.OP.MPA.185 mit AMC/GM, ICAO Annex 6 (4.3.7), SERA.11012, NTSB AAR-91/04.
const dv = k => `<b><span data-v="${k}"></span></b>`, CURVE = '<canvas class="scr chart" data-c="fuel" data-r="0.62" role="img" aria-label="Fuel on board over time, and the fuel needed for each airport"></canvas>', VW = [['view:over', 'Overview'], ['view:hold', 'Hold'], ['view:chase', 'Behind']];
const LESSONS = [
  { g: 'The last 30 minutes' },
  { t: 'Fuel you never plan to use', s: 'Final reserve fuel',
    set: { fob: 65, hold: 14, from: -6, view: 'over' }, labels: [],
    b: `<p>You fly an A321neo to Zurich. At each airport stands a glass column. It shows the fuel you would have <b>left after landing there</b>, if you went there now.</p><p>The amber half is the <b>final reserve fuel</b>: 30 minutes of holding at 1,500 ft, here <b>1,200 kg</b>.</p>
<ul><li>Zurich now: ${dv('ZRH')}. Basel: ${dv('BSL')}. Milan: ${dv('MXP')}.</li><li>The reserve is there to protect a safe landing. You land <b>with</b> it, not <b>on</b> it.</li><li>Watch the levels sink with time.</li></ul>`,
    acts: VW, x: 'Final reserve fuel: turbine 30 minutes at holding speed, 1,500 ft above the aerodrome. Piston aeroplanes in commercial air transport: 45 minutes.',
    q: { q: 'An A321neo burns 40 kg per minute in the hold. How much is the final reserve fuel?', a: ['1,200 kg', '1,800 kg', '600 kg', '2,400 kg'], c: 0, why: '30 minutes × 40 kg = 1,200 kg.' } },
  { t: 'Not «how much», but «how much there»', s: 'The fuel check',
    set: { fob: 62, hold: 12, from: -5, view: 'over' }, labels: [],
    b: `<p>The gauge shows ${dv('fob')}. That number alone says little. The question is: <b>what is left when I land?</b></p>
<ul><li>Fuel now − fuel to get there = fuel at landing.</li><li>To Zurich you need ${dv('nZRH')}, to Basel ${dv('nBSL')}, to Milan ${dv('nMXP')}.</li><li>Then compare: is it more than the final reserve? Green yes, red no.</li></ul>`,
    acts: VW, x: 'Fuel checks: at intervals of not more than 60 minutes. Compare actual with planned use, and calculate the fuel at landing.',
    q: { q: 'Fuel on board 2,400 kg. Basel is 25 minutes away, burn 40 kg per minute. How much is left at landing?', a: ['1,400 kg', '2,000 kg', '1,000 kg', '1,200 kg'], c: 0, why: '2,400 − 25 × 40 = 1,400 kg. That is above the reserve of 1,200 kg.' } },
  { t: 'The circle shrinks', s: 'Where can you still go?',
    set: { fob: 62, hold: 30, from: 0, view: 'top', rate: 120 }, labels: [],
    b: `<p>Inside the green circle you can land <b>with the final reserve</b>. Outside, the map is dark. Its radius now is ${dv('ring')}.</p>
<ul><li>Every minute of holding makes the radius about <b>4 NM</b> smaller.</li><li>When the circle passes an airport, that way out is gone.</li><li>First Milan goes, then Basel, and Zurich last.</li></ul>`,
    acts: [['from:0', 'Start again'], ['from:6', 'After 6 min'], ['from:14', 'After 14 min'], ['view:top', 'From above'], ['view:over', 'Overview']],
    x: 'You must always be able to reach an aerodrome where a safe landing is possible with final reserve fuel still in the tanks.',
    q: { q: 'You hold for 10 minutes. What happens to the airports you can reach with final reserve fuel?', a: ['There may be fewer of them', 'There are more of them', 'Nothing changes in a hold', 'Only the destination changes'], c: 0, why: 'Holding burns fuel but brings you no closer to any airport.' } },
  { g: 'Waiting' },
  { t: 'A time and a limit', s: 'Entering the hold',
    set: { fob: 65, hold: 12, from: -1.5, view: 'hold' }, labels: ['Zurich'],
    b: `<p>A thunderstorm stands on the final approach. ATC sends you to the hold and gives an <b>expected approach time</b>. You plan to leave after ${dv('hold')}.</p>
<ul><li>Work out your own limit at once: how long can I wait and <b>still</b> reach the alternate with final reserve?</li><li>With Basel still possible you can wait ${dv('tBSL')}. After that you must have left.</li><li>If the approach time is later than this limit, you must decide before.</li></ul>`,
    acts: [['view:hold', 'Hold'], ['view:over', 'Overview'], ['view:chase', 'Behind'], ['hold:12', 'Wait 12 min'], ['hold:25', 'Wait 25 min']],
    x: 'Holding time = (fuel on board − trip to the alternate − final reserve) ÷ burn.',
    q: { q: 'Fuel 2,800 kg, to the alternate 1,000 kg, final reserve 1,200 kg, burn 40 kg per minute. How long can you hold?', a: ['15 minutes', '45 minutes', '25 minutes', '20 minutes'], c: 0, why: '2,800 − 1,000 − 1,200 = 600 kg. 600 ÷ 40 = 15 minutes.' } },
  { t: 'Read the curve', s: 'When does a line cross?',
    set: { fob: 65, hold: 25, from: 0, view: 'over', rate: 120 }, labels: [],
    b: `<p>The blue line is the fuel on board. Each dashed line shows what one airport needs, <b>reserve included</b>.</p>${CURVE}
<ul><li>Blue above the dashed line: this airport still works.</li><li>Where they <b>cross</b>, the airport is lost.</li><li>Ways out now: ${dv('n')}.</li></ul>`,
    acts: [['from:0', 'Start'], ['from:9', 'Before Basel is lost'], ['from:12', 'After it'], ['fob:58', 'Less fuel'], ['fob:65', 'More fuel']],
    x: 'Do not only read the gauge. Know beforehand the fuel figure at which you must leave for the alternate.',
    q: { q: 'What does it mean when the fuel line falls below the line of the alternate?', a: ['You can no longer land there with final reserve', 'The engines will stop', 'The alternate has closed', 'You must land there now'], c: 0, why: 'The dashed line is flight time to the alternate plus 30 minutes.' } },
  { t: 'Waiting on the alternate’s fuel', s: 'You commit to one airport',
    set: { fob: 65, hold: 22, from: 7, view: 'over' }, labels: ['Basel', 'Zurich'],
    b: `<p>The rules allow you to use the <b>fuel for the alternate</b> for more waiting. The price: you give up the alternate. Now the ways out are ${dv('n')}.</p>
<ul><li>You are then <b>committed</b> to Zurich.</li><li>Do it only if a safe landing there is really sure: weather, runways, traffic and your aircraft.</li><li>The final reserve is never part of this deal.</li></ul>`,
    acts: [['from:7', 'Two ways out'], ['from:11', 'Only Zurich'], ['view:over', 'Overview'], ['view:hold', 'Hold']],
    x: 'If the fuel at landing would be less than alternate + final reserve, look at traffic and weather at both airports. Then divert, or go on if a safe landing with final reserve is assured.',
    q: { q: 'Which fuel may you turn into holding time?', a: ['The alternate fuel, if the landing at the destination is sure', 'The final reserve fuel', 'Both, whenever ATC asks for it', 'Neither, ever'], c: 0, why: 'Final reserve stays untouched. Giving up the alternate is a decision of the commander.' } },
  { g: 'Minimum fuel' },
  { t: 'MINIMUM FUEL', s: 'Two conditions, two words',
    set: { fob: 65, hold: 18, from: 8.5, view: 'over', rate: 30 }, labels: ['Zurich'],
    b: `<p>Wait for the moment when Basel turns red. Now you say <b>MINIMUM FUEL</b>. Two things are true together:</p>
<ul><li>All planned options have come down to <b>one aerodrome</b>.</li><li><b>Any change</b> to your clearance may mean landing with less than final reserve.</li><li>Time in hand at Zurich: ${dv('marg')}.</li></ul>`,
    acts: [['from:8.5', 'Watch again'], ['from:12', 'Just after'], ['view:over', 'Overview'], ['view:hold', 'Hold']],
    x: 'MINIMUM FUEL = committed to one aerodrome + any change to the clearance may result in landing with less than planned final reserve fuel.',
    q: { q: 'Which statement fits MINIMUM FUEL?', a: ['Only one aerodrome is left and more delay is a problem', 'I will land below final reserve', 'I would like a shorter route', 'My alternate has bad weather'], c: 0, why: 'You will still land with final reserve, as long as nothing changes.' } },
  { t: 'It is not an emergency', s: 'What ATC does with it',
    set: { fob: 65, hold: 18, from: 11, view: 'over', rate: 30 }, labels: ['Zurich'],
    b: `<p>MINIMUM FUEL is <b>information</b>. It tells ATC: one more delay, and this becomes an emergency.</p>
<ul><li>ATC tells you <b>at once</b> about expected delays, or that there are none.</li><li>ATC passes the message on when another unit takes over.</li><li>You get <b>no priority</b>. Your place in the line stays the same.</li></ul>`,
    acts: [['from:11', 'After the call'], ['from:18', 'Leaving the hold'], ['view:over', 'Overview'], ['view:local', 'Airport']],
    x: 'SERA.11012: when a pilot reports a state of minimum fuel, the controller informs the pilot as soon as possible of any anticipated delays, or that none are expected.',
    q: { q: 'You have said MINIMUM FUEL. What can you expect from ATC?', a: ['Information about delays', 'Number one to land', 'A shorter runway', 'A fire engine at the runway'], c: 0, why: 'No priority. For that you need an emergency.' } },
  { t: 'An airport closes', s: 'A way out lost without burning fuel',
    set: { fob: 70, hold: 16, shut: 'BSL,MXP', shutAt: 4, from: 1, view: 'over' }, labels: ['Basel', 'Milan'],
    b: `<p>After a few minutes in the hold, fog closes Basel and Milan at the same moment. Their columns turn <b>grey</b>. Your fuel is the same as before, but the ways out go from 3 to 1.</p>
<ul><li>You are committed at once, much earlier than the fuel alone would say.</li><li>Time in hand at Zurich: ${dv('marg')}. While this is a lot, you are committed, but not yet at minimum fuel.</li><li>It gets less every minute. When any delay could cost the reserve, say it.</li></ul>`,
    acts: [['from:1', 'Before'], ['from:5', 'Just closed'], ['from:14', '10 minutes later'], ['view:over', 'Overview']],
    x: 'Alternates are lost through fuel, weather, blocked runways or closing times. Check the weather there during the hold too. The rule gives no fixed number of minutes: this model uses 12.',
    q: { q: 'Both alternates close. You have 25 minutes in hand at the destination. What is your state?', a: ['Committed, watch the time in hand', 'MAYDAY FUEL', 'Normal, nothing has changed', 'You must divert anyway'], c: 0, why: 'One aerodrome is left, but a small delay would not yet touch the reserve.' } },
  { t: 'Go-around, then divert', s: 'The alternate is now the only one',
    set: { fob: 64, hold: 0, ga: true, after: 'BSL', shut: 'MXP', shutAt: -99, storm: false, from: 8, view: 'local', rate: 60 }, labels: ['Basel', 'Zurich'],
    b: `<p>You are on final. The aircraft ahead bursts a tyre and the runway is <b>blocked</b>. You go around and fly to Basel.</p>
<ul><li>On the way there is no second chance: Basel is the only aerodrome left.</li><li>Expected at landing in Basel: ${dv('BSL')}. The reserve is 1,200 kg.</li><li>So you say MINIMUM FUEL on the way to the <b>alternate</b>. It is not only for the destination.</li></ul>`,
    acts: [['from:8', 'On the approach'], ['from:15', 'Go-around'], ['from:22', 'On the way to Basel'], ['view:local', 'Airport'], ['view:over', 'Overview'], ['view:chase', 'Behind']],
    x: 'Typical question: after a diversion with only alternate + final reserve fuel, the crew is committed to the alternate and declares MINIMUM FUEL.',
    q: { q: 'You divert with exactly alternate plus final reserve fuel. Why is this a case for MINIMUM FUEL?', a: ['Every delay on the way would cost final reserve', 'Every diversion is an emergency', 'The alternate has no fuel trucks', 'The first approach failed'], c: 0, why: 'One aerodrome and no spare minutes: both conditions are met.' } },
  { t: 'Twelve more minutes', s: 'A runway change on the approach',
    set: { fob: 62, hold: 2, ext: 12, shut: 'BSL,MXP', shutAt: -99, storm: false, from: 3, view: 'over', rate: 60 }, labels: ['Zurich'],
    b: `<p>Both alternates are closed. You approach with 15 minutes in hand. Then the wind turns, the way to the runway gets longer and costs <b>12 minutes</b>.</p>
<ul><li>Time in hand now: ${dv('marg')}.</li><li>Before the change: committed, but fine. After it: <b>MINIMUM FUEL</b>.</li><li>Tell ATC <b>when it happens</b>, not on short final.</li></ul>`,
    acts: [['from:3', 'Before the change'], ['from:8.5', 'After the change'], ['view:over', 'Overview'], ['view:top', 'From above']],
    x: 'Changes that cost fuel: another runway, longer vectors, lower levels, lower speeds, ice protection.',
    q: { q: 'You are committed with 15 minutes in hand. A runway change costs 12 minutes. What do you do?', a: ['Declare MINIMUM FUEL', 'Declare MAYDAY FUEL', 'Say nothing', 'Refuse the runway and hold'], c: 0, why: '3 minutes remain above the reserve. More delay would use it.' } },
  { g: 'Mayday fuel' },
  { t: 'MAYDAY FUEL', s: 'The calculation says it, not the gauge',
    set: { fob: 65, hold: 26, from: 18, view: 'over', rate: 30 }, labels: ['Zurich'],
    b: `<p>The waiting goes on. Now the Zurich column falls below the white ring too. No airport is left where you would land with the final reserve.</p>
<ul><li>You say <b>MAYDAY MAYDAY MAYDAY FUEL</b>.</li><li>There is still ${dv('fob')} on board, enough for ${dv('min')}. Nothing has stopped. The <b>calculated</b> fuel at landing decides.</li><li>At landing in Zurich: ${dv('ZRH')}.</li></ul>`,
    acts: [['from:18', 'Watch again'], ['from:21', 'Just after'], ['view:over', 'Overview'], ['view:hold', 'Hold'], ['view:chase', 'Behind']],
    x: 'MAYDAY FUEL: the calculated usable fuel at landing on the nearest aerodrome where a safe landing can be made is less than the planned final reserve fuel.',
    q: { q: 'Fuel on board 1,800 kg, final reserve 1,200 kg, 20 minutes to the only airport, burn 40 kg per minute. What do you say?', a: ['MAYDAY MAYDAY MAYDAY FUEL', 'MINIMUM FUEL', 'Nothing yet', 'Request priority'], c: 0, why: '1,800 − 800 = 1,000 kg at landing. That is below 1,200 kg.' } },
  { t: 'Now the way is clear', s: 'What an emergency changes',
    set: { fob: 65, hold: 21, from: 20.5, view: 'over', rate: 60 }, labels: ['Zurich'],
    b: `<p>Now you have <b>priority</b>. ATC moves others away and gives you the shortest way.</p>
<ul><li>You may use <b>any place</b> where a safe landing is possible: a military field, a closed runway, another airport.</li><li>As far as safety needs it, the commander may deviate from the rules.</li><li>If the situation gets better, you can cancel the emergency. Too early is easy to repair, too late is not.</li></ul>`,
    acts: [['from:20.5', 'Leaving the hold'], ['from:30', 'On the approach'], ['view:over', 'Overview'], ['view:local', 'Airport'], ['view:chase', 'Behind']],
    x: 'In an emergency the commander takes any action necessary for safety and may deviate from rules and procedures as far as needed.',
    q: { q: 'You have declared MAYDAY FUEL. A military field is nearer than Zurich, and a safe landing is possible. May you use it?', a: ['Yes, any safe landing option counts', 'No, only civil airports', 'Only with a written permit', 'Only if it is on the flight plan'], c: 0, why: 'In a fuel emergency safety is above the planned route.' } },
  { t: 'Better: go in time', s: 'The third way',
    set: { fob: 65, hold: 8, to: 'BSL', from: 5, view: 'over', rate: 60 }, labels: ['Basel'],
    b: `<p>The new delay is longer than your fuel for waiting. So you leave for Basel <b>while it still works</b>. No call about fuel is needed, and you land with ${dv('BSL')}.</p>
<ul><li>A diversion is a normal plan, not a failure.</li><li>Both calls together are the result of a decision made late or a surprise.</li><li>Set the limit before you enter the hold, and keep it.</li></ul>`,
    acts: [['from:5', 'Last minutes in the hold'], ['from:9', 'On the way'], ['to:BSL', 'Basel in time'], ['to:ZRH', 'Zurich'], ['view:over', 'Overview']],
    x: 'Order of thought: delay known? → fuel at landing at destination and alternate → divert, or commit → MINIMUM FUEL → MAYDAY FUEL.',
    q: { q: 'ATC says 25 minutes. Your fuel allows 10 minutes of waiting with the alternate in hand, and 20 without it. Best decision?', a: ['Divert now, while the alternate works', 'Wait 25 minutes', 'Wait 20 minutes, then decide', 'Say MINIMUM FUEL and wait'], c: 0, why: 'The delay is longer than both limits. Waiting would end in the final reserve.' } },
  { g: 'Avianca 52' },
  { t: 'Three holds', s: '25 January 1990, New York',
    set: { w: 'N', from: 2, view: 'over', rate: 600 }, labels: ['Norfolk', 'BOTON', 'CAMRN', 'JFK'],
    b: `<p>Avianca 52 is a Boeing 707 from Bogota and Medellin to New York JFK. 158 people are on board. Fog and wind at JFK let only few aircraft land. The queue grows.</p>
<ul><li>Hold near <b>Norfolk</b>: 19 minutes. Hold at <b>BOTON</b>: 29 minutes. Hold at <b>CAMRN</b>: 29 minutes.</li><li>Together <b>1 hour 17 minutes</b> of waiting.</li><li>Fuel in the picture now: ${dv('fob')}.</li></ul>`,
    acts: [['from:2', 'Norfolk'], ['from:42', 'BOTON'], ['from:77', 'CAMRN'], ['view:over', 'Overview'], ['view:hold', 'Hold'], ['view:chase', 'Behind']],
    x: 'Fuel in this part is calculated: 17,000 lb were written down at 19:42, and the engines stopped at 21:32. The line between them is even.',
    q: { q: 'What used up most of the spare fuel of Avianca 52?', a: ['Three holds with 77 minutes together', 'A leak', 'A wrong route', 'An engine failure'], c: 0, why: 'NTSB: no fault in the engines or the fuel system was found.' } },
  { t: 'Boston is gone', s: 'And nobody says it',
    set: { w: 'N', from: 58, view: 'over', rate: 300 }, labels: ['Boston', 'JFK'],
    b: `<p>The planned alternate was Boston. In the second hold its column falls below the reserve. In this calculation that is at about <b>20:05</b>.</p>${CURVE}
<ul><li>From now on there is only JFK. By today’s rules the crew is committed.</li><li>At about <b>20:33</b> little time is left in hand: today this is the point for <b>MINIMUM FUEL</b> at the latest.</li><li>The crew kept waiting. ATC did not know.</li></ul>`,
    acts: [['from:58', 'Before'], ['from:66', 'Boston is lost'], ['from:94', '20:34'], ['view:over', 'Overview'], ['view:hold', 'Hold']],
    x: 'The forecast for Boston was also below the limits, and the crew had not asked for new weather. An alternate you have not checked is not a way out.',
    q: { q: 'Which point was passed in silence in the second hold?', a: ['The alternate could not be reached with final reserve any more', 'The aircraft was above landing mass', 'The hold was left without clearance', 'The radio failed'], c: 0, why: 'After that every further minute came out of the last option.' } },
  { t: '«About five minutes»', s: 'The message gets lost',
    set: { w: 'N', from: 104, view: 'hold', rate: 30 }, labels: ['JFK'],
    b: `<p>20:44: ATC says to expect further clearance at <b>21:05</b>. The first officer answers that they can hold «about five minutes, that’s all we can do». Then: Boston is no longer possible, they «run out of fuel now».</p>
<ul><li>The next controller only learns: they can hold <b>five more minutes</b>. The part about Boston and the fuel is not passed on.</li><li>At landing in JFK: ${dv('JFK')}. The reserve is about 4,600 lb.</li><li>By today’s rules this is <b>MAYDAY FUEL</b>. The word emergency does not come.</li></ul>`,
    acts: [['from:104', 'Watch again'], ['from:106', '20:46'], ['view:hold', 'Hold'], ['view:over', 'Overview'], ['view:chase', 'Behind']],
    x: '«Low on fuel» or «we need priority» are not standard words. A controller cannot act on them as on an emergency.',
    q: { q: 'What did the next controller know when he took over Avianca 52?', a: ['It can hold for five more minutes', 'It has an emergency', 'It cannot reach Boston', 'It has no fuel left'], c: 0, why: 'The important part had not been heard and was not passed on.' } },
  { t: 'One approach', s: 'Windshear at 500 feet',
    set: { w: 'N', from: 135, view: 'local', rate: 60 }, labels: ['JFK'],
    b: `<p>ATC treats the flight like any other. It gets a full circle and long vectors. At <b>21:15</b> it is on the ILS for runway 22L. In this calculation about <b>2,700 lb</b> are left, 17 minutes.</p>
<ul><li>In windshear the 707 sinks below the glide path. The ground warning sounds.</li><li>The crew does not see the runway and goes around at <b>21:23</b>, about 200 ft high.</li><li>There is no fuel for a second long approach.</li></ul>`,
    acts: [['from:113', 'The circle'], ['from:135', 'On the ILS'], ['from:142.5', 'Go-around'], ['view:local', 'New York'], ['view:chase', 'Behind']],
    x: 'With an emergency declared, ATC keeps the pattern after a go-around as short as possible. Without it you get the normal one.',
    q: { q: 'What made the go-around so dangerous?', a: ['There was no fuel for another normal pattern', 'The runway was too short', 'The flaps were stuck', 'The aircraft was too heavy'], c: 0, why: 'By then the fuel at landing was close to zero.' } },
  { t: '21:32, the engines stop', s: 'And the word never came',
    set: { w: 'N', from: 143, view: 'local', rate: 60 }, labels: ['Cove Neck', 'JFK'],
    b: `<p>After the go-around the captain asks the first officer to declare an emergency. To the tower the first officer says that they are «running out of fuel». The captain thinks the emergency has been declared.</p>
<ul><li>ATC takes the flight north-east again for a normal pattern.</li><li>21:32: engine 4 stops, then engine 3, then the others.</li><li>21:34: the 707 hits a hill in <b>Cove Neck</b>. <b>73</b> of 158 people die. There is no fire, because there is no fuel.</li></ul>`,
    acts: [['from:143', 'Go-around'], ['from:150', '21:30'], ['from:152', 'Engines stop'], ['view:local', 'New York'], ['view:chase', 'Behind']],
    x: 'NTSB: the crew did not manage the fuel load and did not tell ATC about the emergency fuel situation before the fuel was gone.',
    q: { q: 'What was missing in the calls to ATC?', a: ['A clear declaration of an emergency', 'The callsign', 'The altitude', 'The type of aircraft'], c: 0, why: 'The words used did not say how serious it was.' } },
  { t: 'What we learned', s: 'Two calls with a fixed meaning',
    set: { w: 'N', from: 100, view: 'over', rate: 120 }, labels: [],
    b: `<p>The report also names the FAA’s traffic flow management, the airline’s missing dispatch support on the way, and <b>no standard words</b> for minimum and emergency fuel that all understood.</p>
<table class="res cmp"><tr><td>MINIMUM FUEL</td><td>one airport left, no more delay possible</td><td>information</td></tr><tr><td>MAYDAY FUEL</td><td>landing below final reserve</td><td>emergency, priority</td></tr></table>
<ul><li>ICAO made both calls standard worldwide in November 2012.</li><li>In the crew: say what you calculate, and check that the call was really made.</li><li>Between units: pass the fuel state on.</li></ul>`,
    acts: [['from:66', '20:06 Boston lost'], ['from:94', '20:34 minimum'], ['from:106', '20:46 mayday'], ['view:over', 'Overview'], ['tab:avianca', 'All calls']],
    x: 'No halfway words: either MINIMUM FUEL or MAYDAY MAYDAY MAYDAY FUEL.',
    q: { q: 'Which pair is right?', a: ['MINIMUM FUEL: no priority. MAYDAY FUEL: priority', 'Both give priority', 'Neither gives priority', 'MINIMUM FUEL: priority. MAYDAY FUEL: information'], c: 0, why: 'Only an emergency gives priority.' } },
  { t: 'Now you', s: 'You decide in the hold',
    set: { fob: 65, hold: 20, from: 0, view: 'over' }, labels: [],
    b: `<p>In the tab <b>Decide</b> you wait over NORIX. ATC gives you new times, airports close, and the fuel goes down.</p>
<ul><li>Each time you choose: wait, divert, MINIMUM FUEL or MAYDAY FUEL.</li><li>After each choice you see the calculation.</li><li>In the tab <b>Fuel</b> you can set the fuel, the waiting time and all problems yourself.</li></ul>`,
    acts: [['tab:decide', 'Open Decide'], ['tab:fuel', 'Open Fuel'], ['view:over', 'Overview']],
    x: 'Always the same three numbers: fuel at landing here, fuel at landing there, final reserve.',
    q: { q: 'What do you calculate first when ATC gives a new delay?', a: ['The fuel at landing after this delay', 'The landing distance', 'The cost of the delay', 'The new top of descent'], c: 0, why: 'All further decisions depend on it.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'minimum-fuel', open: setupLesson, act, isActive: lesActive, after: lesAfter }); }
function lesVal(k) {
  const R = {}; X.R.forEach(r => { R[r.k] = r; }); const mi = m => Math.max(0, Math.round(m)) + ' min';
  if (R[k]) return R[k].shut ? 'closed' : R[k].left <= 0 ? 'nothing left' : amt(R[k].left); if (k[0] === 'n' && R[k.slice(1)]) return amt(R[k.slice(1)].need); if (k[0] === 't' && R[k.slice(1)]) { const m = R[k.slice(1)].left - FRF; return m <= 0 ? 'no more waiting' : mi(m); }
  switch (k) { case 'fob': return amt(X.fob); case 'min': return mi(X.fob); case 'ring': return RG.r > 0 ? Math.round(RG.r / NM) + ' NM' : 'zero'; case 'n': return String(X.n); case 'marg': return X.n ? mi(X.marg) : 'none'; case 'hold': return S.hold + ' min'; } return '';
}
function lesAfter() { $$('#lessons [data-v]').forEach(e => { const v = String(lesVal(e.dataset.v)); if (e.textContent !== v) e.textContent = v; }); curves(); }
function setupLesson(k) { if (k < 0) return; const s = lessonItems[k].set || {}; quizOff(); gameOff(); Object.assign(S, DEF); for (const n of Object.keys(DEF)) if (s[n] !== undefined) S[n] = s[n]; startAt(s.from || 0); go(s.view || 'over'); syncUi(); }
function startAt(t) { S.from = S.t = +t; msg = null; lastSt = ''; step(); }
const NUM = ['fob', 'hold', 'ext', 'rate', 'shutAt'], BOOL = ['ga', 'play', 'storm', 'fog'];
// Knöpfe: «view:…», «from:…», «tab:…», sonst Einstellung:Wert
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); stage.dataset.act = c;
  if (k === 'view') go(v); else if (k === 'tab') { Rahmen.show(v, true); return; } else if (k === 'from') { S.play = true; startAt(v); go(S.view); } else { S[k] = NUM.includes(k) ? +v : BOOL.includes(k) ? v === '1' : v; if (k === 'to' || k === 'hold' || k === 'fob') startAt(S.from); else step(); } syncUi();
}
function lesActive(c) { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'tab') return false; if (NUM.includes(k) || k === 'from') return S[k] === +v; if (BOOL.includes(k)) return S[k] === (v === '1'); return S[k] === v; }
