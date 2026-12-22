// Lektionen (Englisch, EASA-Begriffe): Watch · Try it · Exam tip · Question. set stellt Ort, Zustand, Zeit und Ansicht ein.
const LESSONS = [
  { g: 'The rules' },
  { t: 'What is unlawful interference?', s: 'The definition in Annex 17', labels: ['Flight crew', 'Cabin crew'],
    set: { mode: 'cabin', sc: 'calm', view: 'all' },
    b: `<p><b>Acts of unlawful interference</b> are acts, or attempted acts, that put the safety of civil aviation at risk. ICAO <b>Annex 17</b> lists them. Most have nothing to do with the classic hijacking.</p>
<ul><li>Unlawful <b>seizure</b> of an aircraft, in flight or on the ground.</li><li>Destruction of an aircraft in service, or using it as a weapon.</li><li><b>Hostage-taking</b> on board or at an aerodrome.</li><li>Forcible intrusion on board, at an airport or at a facility such as a radar station.</li><li>Bringing a weapon or hazardous device on board or into an airport for criminal purposes.</li><li><b>False information</b> that puts an aircraft or people at risk, for example a bomb hoax.</li></ul>`,
    acts: [['view:all', 'Whole cabin'], ['view:deck', 'Flight deck'], ['sc:special', 'Who is on board?'], ['sc:door', 'Barrier: the door']],
    x: 'An <b>attempt</b> counts, and so does a <b>false threat</b>. Annex 17 is Security. Annex 18 is dangerous goods, Annex 9 is facilitation.',
    q: { q: 'Which ICAO Annex contains the standards for protecting civil aviation against acts of unlawful interference?', a: ['Annex 17', 'Annex 18', 'Annex 9', 'Annex 13'], c: 0, why: 'Annex 17 is Security. Annex 9 is Facilitation, 13 is Accident Investigation and 18 is Dangerous Goods.' } },
  { t: 'Landside, airside, restricted', s: 'Security zones at the airport', labels: ['Landside', 'Airside', 'Security restricted area'],
    set: { mode: 'ground', gsc: 'zones', view: 'zones' },
    b: `<p>The airport is divided into zones. The orange zone is <b>landside</b>: everybody may go there. Blue is <b>airside</b>, with controlled access. Pink is the <b>security restricted area</b>, the part of the airside with the highest risk: departure lounges after screening, the apron, baggage and cargo areas.</p>
<ul><li>Passengers and cabin baggage are <b>screened</b> before they enter the security restricted area.</li><li>Screened and unscreened people must not mix. If they do, they are screened again before boarding.</li><li>Hold baggage of a passenger who is <b>not on board</b> is taken off, unless it has had additional security controls.</li></ul>`,
    acts: [['view:zones', 'Overview'], ['view:zplan', 'From above'], ['view:zapron', 'On the apron'], ['gsc:iso', 'Without zones']],
    x: 'Security restricted area = <b>airside + access control + other security controls</b>. A checked-in passenger does not board: the bag comes off too.',
    q: { q: 'Screened departing passengers have mixed with people who were not screened. What has to happen?', a: ['The passengers and their cabin baggage are screened again before boarding', 'The flight leaves, but the commander is informed', 'Only the hold baggage is screened again', 'Nothing, if they mixed for less than five minutes'], c: 0, why: 'After contact nobody can be sure any more that no article was handed over. The controls start again from the beginning.' } },
  { t: 'Check or search?', s: 'Before the passengers board', labels: ['Exterior', 'Flight deck', 'Forward', 'Cabin', 'Aft'],
    set: { mode: 'cabin', sc: 'search', srch: 'check', view: 'all', t: 0, play: true },
    b: `<p>Annex 17 knows two levels. The <b>security check</b> covers the parts of the interior that passengers may have reached, and the hold. The <b>security search</b> is thorough: the whole interior <b>and the exterior</b>.</p>
<ul><li>Watch the areas change from grey to amber to green.</li><li>Switch to the search: the flight deck and the exterior are added.</li><li>The operator has a <b>search checklist</b> on board. It also says what to do when something is found.</li><li>Afterwards the aircraft is guarded. An unguarded aircraft has to be checked again.</li></ul>`,
    acts: [['srch:check', 'Security check'], ['srch:search', 'Security search'], ['t:12', 'In the cabin'], ['tend', 'Complete']],
    x: 'Check: interior to which passengers may have had access, and the hold. Search: <b>interior and exterior</b>, thorough. The checklist on board covers both searching and the action when something is found.',
    q: { q: 'What is the difference between an aircraft security search and a security check?', a: ['The search is a thorough inspection of the interior and exterior', 'The search covers only the hold', 'The check includes the exterior, the search does not', 'The search is made only in flight'], c: 0, why: 'The check covers the interior passengers may have reached, and the hold. The search goes further and includes the exterior.' } },
  { t: 'Special passengers', s: 'What the commander must know', labels: ['Deportee', 'Escort', 'Armed'],
    set: { mode: 'cabin', sc: 'special', view: 'spec' },
    b: `<p>Some passengers travel because an authority obliges them to: people being <b>deported</b> or in custody. The operator and the commander are told in advance, so that they can plan the right measures.</p>
<ul><li>Amber: the person under escort. Green: the escorts beside them.</li><li>Blue: a person who is <b>authorised to carry a weapon</b>. This needs the agreement of all States involved.</li><li>The commander is told <b>how many</b> armed persons are on board and <b>where they sit</b>.</li><li>All other weapons: checked by a qualified person that they are not loaded, and stowed where <b>nobody can reach them in flight</b>.</li></ul>`,
    acts: [['view:spec', 'Rear cabin'], ['view:armed', 'Armed person'], ['view:all', 'Whole cabin'], ['view:deck', 'Commander']],
    x: 'Armed persons on board: the commander gets the <b>number and the seat locations</b>. Weapons of other passengers: unloaded and not accessible during the flight.',
    q: { q: 'Law enforcement officers with weapons travel on your flight. What must the commander be told?', a: ['The number of armed persons and their seat locations', 'Only that there are armed persons on board', 'The serial numbers of the weapons', 'Nothing, this is confidential'], c: 0, why: 'Annex 17 requires that the commander is notified of the number of armed persons and where they sit.' } },

  { g: 'In the cabin' },
  { t: 'The flight deck door', s: 'Closed before engine start', labels: ['Flight crew compartment door', 'Flight crew'],
    set: { mode: 'cabin', sc: 'door', dcase: 'ok', view: 'door', t: 0 },
    b: `<p>The door is the last barrier. It is <b>closed before engine start</b> for take-off and <b>locked</b> when the crew procedures or the commander require it, until the engines are shut down after landing. Only authorised persons go in.</p><p>An approved secure door, which can be locked and unlocked from both pilot seats, is required (ORO.SEC.100) for passenger aeroplanes with:</p>
<ul><li>a maximum certificated take-off mass above <b>54,500 kg</b>, or</li><li>above <b>45,500 kg</b> and more than <b>19</b> passenger seats, or</li><li>more than <b>60</b> passenger seats.</li></ul>`,
    acts: [['view:door', 'At the door'], ['view:deck', 'Flight deck'], ['tab:cabin', 'Try your own numbers']],
    x: '54,500 kg · 45,500 kg with more than 19 seats · more than 60 seats. Pilots on <b>either</b> seat must be able to watch the area outside the door.',
    q: { q: 'Which of these aeroplanes needs an approved secure flight crew compartment door under ORO.SEC.100?', a: ['MCTOM 38,000 kg, 76 passenger seats', 'MCTOM 23,000 kg, 50 passenger seats', 'MCTOM 47,000 kg, 16 passenger seats', 'MCTOM 8,600 kg, 19 passenger seats'], c: 0, why: 'More than 60 seats is enough on its own. The aeroplane with 47,000 kg has only 16 seats, and up to 54,500 kg more than 19 are needed.' } },
  { t: 'Who comes in?', s: 'Opening the door in flight', labels: ['Flight crew compartment door', 'Cabin crew', 'Unknown'],
    set: { mode: 'cabin', sc: 'door', dcase: 'ok', view: 'door', t: 4, play: true },
    b: `<p>A crew member wants to come in. They call first. The pilots <b>look at the area outside the door</b> from their seats and only then release it. The door closes again at once.</p>
<ul><li>Red light: locked. Green light: released.</li><li>Now let an unknown person stand there: the door <b>stays locked</b>, whatever happens in the cabin.</li><li>The cabin crew need a means of telling the flight crew about suspicious activity or a security breach.</li></ul>`,
    acts: [['dcase:ok', 'Crew member'], ['dcase:deny', 'Unknown person'], ['t:20', 'Look outside'], ['t:34', 'Door']],
    x: 'Violence in the cabin is <b>no reason to open the door</b>. The first task of the flight crew is to keep control of the aircraft and land.',
    q: { q: 'There is a violent dispute in the cabin during the cruise. What do the pilots do with the flight deck door?', a: ['Keep it closed and locked, and plan a landing', 'Open it, so that one pilot can help', 'Open it only for the commander', 'Unlock it, so that the cabin crew can escape'], c: 0, why: 'A pilot who leaves the flight deck opens the barrier. The flight crew protect everybody on board by landing.' } },
  { t: 'Disruptive passengers', s: 'Four levels of threat', labels: ['Level'],
    set: { mode: 'cabin', sc: 'unruly', lvl: 1, view: 'inc', t: 0, play: true },
    b: `<p>ICAO sorts disruptive behaviour into four levels. The higher the level, the more it becomes a matter of security instead of service.</p>
<ul><li><b>Level 1</b>: disruptive, verbal. Stay calm, talk, warn.</li><li><b>Level 2</b>: physically abusive. Separate people, move the neighbours.</li><li><b>Level 3</b>: life-threatening. Restrain, divert.</li><li><b>Level 4</b>: attempted or actual breach of the flight crew compartment. This is treated as unlawful interference.</li></ul>`,
    acts: [['lvl:1', 'Level 1'], ['lvl:2', 'Level 2'], ['lvl:3', 'Level 3'], ['lvl:4', 'Level 4']],
    x: 'Level 4 = <b>flight crew compartment</b>. From the first level on the flight crew are informed. A person who is obviously a danger is refused before departure.',
    q: { q: 'A passenger tries to force the flight deck door open. Which level of threat is this?', a: ['Level 4', 'Level 1', 'Level 2', 'Level 3'], c: 0, why: 'An attempted or actual breach of the flight crew compartment is the highest level.' } },
  { t: 'Powers of the commander', s: 'Tokyo, The Hague, Montreal', labels: ['Level', 'Flight crew'],
    set: { mode: 'cabin', sc: 'unruly', lvl: 3, view: 'inc', t: 0, play: true },
    b: `<p>The <b>Tokyo Convention (1963)</b> gives the commander the power to take <b>reasonable measures, including restraint</b>, to protect the aircraft, the people on board, and good order.</p>
<ul><li>The commander may <b>require</b> crew members to help and may <b>request or authorise</b> passengers to help. Passengers cannot be forced.</li><li><b>Disembark</b>: the person may be put off in any State where the aircraft lands. <b>Deliver</b>: after a serious offence, handed over to the authorities of a contracting State.</li><li><b>The Hague 1970</b>: unlawful seizure of aircraft.</li><li><b>Montreal 1971</b>: sabotage and other acts against the safety of civil aviation.</li><li><b>Montreal Protocol 2014</b>: the State of landing also has jurisdiction over unruly passengers. In force since 1 January 2020.</li></ul>`,
    acts: [['lvl:3', 'Restrained'], ['lvl:2', 'Crew step in'], ['view:all', 'Whole cabin'], ['view:deck', 'Commander']],
    x: '<b>Tokyo</b>: offences on board and powers of the commander. <b>The Hague</b>: hijacking. <b>Montreal 1971</b>: sabotage.',
    q: { q: 'Which convention gives the commander the right to restrain a passenger who puts safety at risk?', a: ['Tokyo Convention 1963', 'Warsaw Convention 1929', 'Chicago Convention, Annex 9', 'Rome Convention 1952'], c: 0, why: 'Tokyo deals with offences and certain other acts on board. Warsaw covers liability for passengers, Rome covers damage on the ground.' } },

  { g: 'Hijacking' },
  { t: 'Code 7500', s: 'Telling ATS without a word', labels: ['Your aircraft', 'FL350'],
    set: { mode: 'flight', fsc: 'sq', vsm: 1000, view: 'side', t: 6, play: true },
    b: `<p>Unlawful interference on board. The crew set transponder code <b>7500</b> and, if it is possible, tell ATS what is happening and how they will leave the flight plan. The code alone is enough: the radar display shows an alarm.</p>
<ul><li>Keep flying the aircraft. Do not do anything that makes the situation on board worse.</li><li>7500 unlawful interference · 7600 radio failure · 7700 emergency.</li><li>The code gives ATS the chance to give you <b>priority</b> over other traffic.</li></ul>`,
    acts: [['t:6', 'Before'], ['t:20', 'Code 7500'], ['tab:flight', 'Radar display'], ['view:behind', 'Behind the aircraft']],
    x: 'SERA.11005: <b>endeavour to set 7500</b> and notify the ATS unit of the circumstances and any deviation from the current flight plan.',
    q: { q: 'Which transponder code means unlawful interference?', a: ['7500', '7600', '7700', '2000'], c: 0, why: '7600 is radio failure and 7700 is emergency. 2000 is used when entering airspace without an assigned code.' } },
  { t: 'What ATC does and says', s: 'Confirm, or stay silent', labels: ['Your aircraft', 'Boeing'],
    set: { mode: 'flight', fsc: 'sq', vsm: 1000, view: 'side', t: 26, play: true },
    b: `<p>ATC may ask you to <b>confirm the code</b>. Confirm it, or <b>do not answer at all</b>. The controller takes silence as a sign that the code was not set by mistake.</p>
<ul><li>Controllers do <b>not mention</b> the interference on the radio unless the pilot has spoken about it first. Somebody may be listening.</li><li>ATC moves the other traffic away. Watch the 787 turn.</li><li>ATC keeps sending information for a safe flight <b>without expecting a reply</b>.</li><li>The neighbouring units, the operator and the State's authority are informed.</li></ul>`,
    acts: [['t:30', 'ATC asks'], ['t:40', 'Traffic moved'], ['view:above', 'From above'], ['tab:flight', 'Radar display']],
    x: 'Asked to confirm 7500: <b>confirm or do not reply</b>. No reply = the selection was not a mistake. Never change the code back just to “clear up” the question.',
    q: { q: 'You have set 7500 and ATC asks you to confirm the code. You do not answer. What does ATC assume?', a: ['That the code was not set by mistake', 'That the radio has failed and 7600 will follow', 'That the code was set by mistake', 'That the aircraft has landed'], c: 0, why: 'The missing answer is taken as a sign that it is not an inadvertent false code selection.' } },
  { t: 'Land as soon as practicable', s: 'Which aerodrome?', labels: ['Your aircraft', 'FL350', 'Assigned'],
    set: { mode: 'flight', fsc: 'sq', vsm: 1000, view: 'behind', t: 52, play: true },
    b: `<p>Unless the situation on board makes it impossible, the commander tries to land <b>as soon as practicable</b> at the <b>nearest suitable aerodrome</b>, or at an aerodrome <b>assigned by the authority</b>.</p>
<ul><li>The pink line is the assigned track. The aircraft leaves it only when ATS knows about it.</li><li>ATS speeds up all phases of the flight, above all the landing.</li><li>An escort by military aircraft is possible. Then the interception signals apply.</li></ul>`,
    acts: [['t:56', 'Turn'], ['t:80', 'Descent'], ['view:above', 'From above'], ['view:side', 'From the side']],
    x: 'Nearest <b>suitable</b> aerodrome, or a dedicated one assigned by the competent authority, <b>unless considerations aboard dictate otherwise</b>.',
    q: { q: 'Your aircraft is subject to unlawful interference. Where should you try to land?', a: ['At the nearest suitable aerodrome or one assigned by the authority', 'Always at the destination in the flight plan', 'Always at the aerodrome of departure', 'At the aerodrome with the longest runway in the FIR'], c: 0, why: 'SERA.11005 puts the time in front, unless the situation on board requires something else.' } },
  { t: 'No contact with ATS', s: 'Stay where they expect you', labels: ['Your aircraft', 'Assigned'],
    set: { mode: 'flight', fsc: 'lost', vsm: 1000, off: true, view: 'behind', t: 14, play: true },
    b: `<p>Now there is no radio contact and no radar or ADS-B coverage. If the commander cannot go to an aerodrome, the rule is simple: <b>keep the assigned track and the assigned level</b>.</p>
<ul><li>Others are separated from you as long as you are where ATS expects you.</li><li>Keep to this at least until you can <b>notify ATS</b> or are <b>within radar or ADS-B coverage</b>.</li><li>Set 7500 in any case: other aircraft and the next radar station can receive it.</li></ul>`,
    acts: [['t:14', 'Interference'], ['t:25', 'On the track'], ['t:45', 'Forced off'], ['view:above', 'From above']],
    x: 'Unable to land and unable to notify: <b>assigned track, assigned cruising level</b>, until ATS can be notified or sees the aircraft.',
    q: { q: 'Hijacked, no radio contact, no radar coverage, and the commander can keep the flight path. What is correct?', a: ['Continue on the assigned track at the assigned level', 'Descend at once to 10,000 ft', 'Turn 90° right and climb 500 ft', 'Fly a triangular pattern to the left'], c: 0, why: 'On the assigned track and level the separation from others still holds.' } },
  { t: 'Forced off the track', s: '500 ft or 1,000 ft', labels: ['Your aircraft', 'Vertical', 'Boeing', 'Airbus', 'FL'],
    set: { mode: 'flight', fsc: 'lost', vsm: 1000, off: true, view: 'side', t: 42, play: true },
    b: `<p>The crew are forced to leave the track and cannot tell ATS. They broadcast warnings on the VHF channel in use and on <b>121.5 MHz</b>, and fly at a level that <b>differs from the levels normally used</b>.</p>
<ul><li>Vertical separation 1,000 ft (RVSM, or below FL290): offset <b>500 ft</b>.</li><li>Vertical separation 2,000 ft: offset <b>1,000 ft</b>.</li><li>Special procedures for the region (Doc 7030) come first.</li><li>Compare: without the offset the 787 comes at the same level.</li></ul>`,
    acts: [['off:1', 'With offset'], ['off:0', 'Without offset'], ['vsm:1000', 'Separation 1,000 ft'], ['vsm:2000', 'Separation 2,000 ft']],
    x: 'The offset is <b>half of the vertical separation minimum</b>: 150 m (500 ft) where 300 m (1,000 ft) applies, 300 m (1,000 ft) where 600 m (2,000 ft) applies.',
    q: { q: 'A hijacked aircraft in RVSM airspace is forced to leave its track without telling ATS. By how much should its level differ from the cruising levels in use?', a: ['500 ft', '1,000 ft', '2,000 ft', '300 ft'], c: 0, why: 'In RVSM airspace the vertical separation is 1,000 ft. Half of it lies exactly between two used levels.' } },
  { t: 'After the landing', s: 'Kept on the ground, then reported', labels: ['Isolated', 'Fire services'],
    set: { mode: 'ground', gsc: 'iso', gcase: 'hijack', pad: 'd', view: 'pad', t: 46, play: true },
    b: `<p>The hijacked aircraft has landed. The State where it lands takes measures to <b>keep it on the ground</b>, unless its departure is required by the overriding duty to protect human life.</p>
<ul><li>Navigation aids, air traffic services and permission to land are given as the situation requires.</li><li>The State informs the <b>State of Registry</b> and the <b>State of the Operator</b> by the quickest means, and ICAO.</li><li>After an act of unlawful interference the <b>commander reports without delay</b> to the designated local authority.</li></ul>`,
    acts: [['t:46', 'Taxiing'], ['t:72', 'Parked'], ['view:high', 'From above'], ['gcase:bomb', 'With a bomb threat']],
    x: 'The commander submits the report <b>without delay to the local authority</b> designated for it. The aircraft is detained unless human life requires a departure.',
    q: { q: 'To whom does the commander report after an act of unlawful interference?', a: ['Without delay to the designated local authority', 'Within 10 days to ICAO', 'Only to the operator, after returning home', 'Within 72 hours to the State of design'], c: 0, why: 'Annex 6 requires a report to the designated local authority without delay.' } },

  { g: 'Bomb threat' },
  { t: 'The threat arrives', s: 'From the message to the crew', labels: ['Isolated', 'Boeing', 'Airbus'],
    set: { mode: 'ground', gsc: 'iso', gcase: 'bomb', pad: 'a', view: 'high', t: 60 },
    b: `<p>A threat against your flight reaches the airport. ATS passes it to the crew <b>without delay</b>, directly or over the quickest other way. The commander, the operator and the authority assess it.</p>
<ul><li>On the ground: passengers leave, the aircraft is moved to the <b>isolated parking position</b> and searched.</li><li>In flight: search with the checklist, divert, prepare for landing.</li><li>ATS gives <b>no advice</b> on how to handle an explosive device.</li><li>Here the aircraft went to a normal stand. See what is within 100 m.</li></ul>`,
    acts: [['pad:a', 'Normal stand'], ['pad:d', 'Isolated position'], ['view:pad', 'At the aircraft'], ['view:high', 'From above']],
    x: 'Every threat is taken seriously until it has been assessed. ATS informs the crew and <b>does not suggest what to do with a device</b>.',
    q: { q: 'ATC receives a bomb threat against an aircraft in flight that is in radio contact. What is the correct action?', a: ['Tell the flight crew about the threat without delay', 'Wait until the aircraft has landed, to avoid panic', 'Tell the crew how to defuse the device', 'Inform only the operator'], c: 0, why: 'The crew can only act if they know. Advice on explosives is not a task for ATS.' } },
  { t: 'Suspicious article on board', s: 'Do not touch, do not open', labels: ['Suspicious', 'Cabin crew'],
    set: { mode: 'cabin', sc: 'article', mv: 'stay', view: 'fund', t: 2, play: true },
    b: `<p>A bag lies under a seat and nobody knows whose it is. The crew do <b>not touch, move or open</b> it. They tell the flight deck where it is and what it looks like, and work through the <b>aircraft checklist</b>.</p>
<ul><li>Move the passengers away, calmly.</li><li>Remove flammable liquids and oxygen bottles from the area. Have fire extinguishers ready.</li><li>Do not cut or pull wires, do not turn or tilt the article.</li><li>Keep searching: there may be more than one.</li></ul>`,
    acts: [['t:6', 'Found'], ['t:14', 'Report'], ['t:30', 'Move passengers'], ['view:all', 'Whole cabin']],
    x: 'First rule: <b>do not move, touch or open</b>. Exception: the checklist allows it to be taken to the least-risk bomb location when it can be moved safely.',
    q: { q: 'A cabin crew member finds a suspicious article in flight. What is the first action?', a: ['Leave it untouched and inform the flight crew', 'Open it to see what is inside', 'Put it into an empty trolley', 'Carry it to the flight deck'], c: 0, why: 'Any movement can be dangerous. The flight crew need the information and decide with the checklist.' } },
  { t: 'Least-risk bomb location', s: 'Where the structure can take it best', labels: ['Least-risk', 'Suspicious'],
    set: { mode: 'cabin', sc: 'article', mv: 'lrbl', view: 'lrbl', t: 40, play: true },
    b: `<p>The <b>least-risk bomb location (LRBL)</b> is the place where an explosion would do the least harm to the structure and the systems. The <b>manufacturer</b> sets it for every type. On many airliners it is at the <b>rear door on the right</b>, as shown here.</p>
<ul><li>Required for aeroplanes above <b>45,500 kg</b> or with more than <b>60 passenger seats</b>.</li><li>The article goes there only if the checklist allows it to be moved.</li><li>Soft material soaked with water around it dampens the effect. The checklist describes how.</li><li>Nobody sits near it for the rest of the flight.</li></ul>`,
    acts: [['t:46', 'Moving'], ['t:70', 'Protected'], ['mv:stay', 'Cannot be moved'], ['mv:lrbl', 'Can be moved']],
    x: 'LRBL: more than <b>60 seats or above 45,500 kg</b>. It is <b>specific to the aeroplane type</b> and stated in the checklist. Usually the aft right door.',
    q: { q: 'For which aeroplanes is a least-risk bomb location specified?', a: ['Maximum take-off mass above 45,500 kg or more than 60 passengers', 'All aeroplanes with a pressure cabin', 'Maximum take-off mass above 5,700 kg or more than 19 passengers', 'Only aeroplanes with two aisles'], c: 0, why: 'The limits are 45,500 kg or 60 passenger seats. Many exam questions use exactly these numbers.' } },
  { t: 'Take the pressure off', s: 'Descend to the cabin altitude', labels: ['Differential'],
    set: { mode: 'cabin', sc: 'press', alt: 35000, cab: 7000, view: 'press' },
    b: `<p>At FL350 the cabin is at 7,000 ft. The air presses outwards with almost <b>8 psi</b>. If the skin were damaged now, this pressure would tear the hole further open.</p><p>So the flight crew <b>keep the cabin altitude</b> and descend the aircraft towards it. The difference disappears, and the passengers feel almost nothing.</p>
<ul><li>Aim: about <b>1 psi or less</b>. But never below the minimum safe altitude.</li><li>Avoid large changes of the cabin pressure: do not let the cabin climb.</li><li>Low altitude costs fuel: plan a near aerodrome.</li><li>Avoid turbulence and abrupt manoeuvres. Set the landing configuration early.</li></ul>`,
    acts: [['alt:35000', 'FL350'], ['alt:20000', 'FL200'], ['alt:9000', '9,000 ft'], ['tab:cabin', 'Own values']],
    x: 'Bomb on board, pressurised: <b>descend to the altitude that corresponds to the cabin altitude</b>, with regard to the minimum safe altitude. Keep the cabin altitude constant.',
    q: { q: 'A bomb is suspected on board a pressurised aeroplane. Fuel is not a problem. What should the crew do?', a: ['Descend to the cabin altitude, not below the minimum safe altitude', 'Climb, so that the air outside is thinner', 'Keep the level and raise the cabin altitude to 14,000 ft', 'Increase the differential pressure to stiffen the fuselage'], c: 0, why: 'When inside and outside pressure are almost equal, the skin is hardly loaded and a hole does not tear open further.' } },
  { t: 'Isolated parking position', s: 'At least 100 m from everything', labels: ['Isolated', 'Fuel', 'Stand', 'Pad'],
    set: { mode: 'ground', gsc: 'iso', gcase: 'bomb', pad: 'd', view: 'high', t: 60 },
    b: `<p>Every aerodrome designates an <b>isolated aircraft parking position</b>. It is as far away as practicable and <b>never less than 100 m</b> from other parking positions, buildings or public areas. The ring shows the 100 m.</p>
<ul><li>It must not lie above <b>underground utilities</b> such as gas and aviation fuel, and as far as possible not above electrical or communication cables.</li><li>Try all four places. Only one of them is right.</li><li>The taxi route keeps the risk for others small.</li></ul>`,
    acts: [['pad:a', 'Stand A'], ['pad:b', 'Pad B'], ['pad:c', 'Pad C'], ['pad:d', 'Pad D']],
    x: 'Annex 14: maximum distance practicable, <b>never less than 100 m</b>, and not above gas or fuel lines.',
    q: { q: 'What is the minimum distance between the isolated aircraft parking position and other parking positions, buildings or public areas?', a: ['100 m', '50 m', '200 m', '500 m'], c: 0, why: 'Annex 14 requires the maximum distance practicable, in no case less than 100 m.' } },
  { t: 'Leave quickly, stay upwind', s: 'Disembarkation after a bomb threat', labels: ['Assembly', 'Wind', 'Fire services'],
    set: { mode: 'ground', gsc: 'iso', gcase: 'bomb', pad: 'd', wf: 'w', view: 'pad', t: 62, play: true },
    b: `<p>The aircraft stands on the isolated position. Two stairs arrive and everybody leaves quickly. <b>All hand baggage stays on board</b>. The passengers gather well away from the aircraft, <b>upwind</b>.</p>
<ul><li>Stairs if there is time, slides if there is immediate danger.</li><li>Do not use a door next to the article.</li><li>Passengers and crew stay together: they are counted and the authority wants to talk to them.</li><li>Nobody goes back before the authority has released the aircraft.</li></ul>`,
    acts: [['t:72', 'Stairs'], ['t:110', 'On the way'], ['tend', 'Assembled'], ['view:crowd', 'Assembly point'], ['wf:e', 'Wind from the other side']],
    x: 'Quick disembarkation, baggage stays, assembly <b>upwind and far away</b>. The aircraft is released by the authority, not by the crew.',
    q: { q: 'Where do passengers gather after leaving an aircraft with a bomb threat?', a: ['Upwind and well away from the aircraft', 'Under the wing, protected from the weather', 'Downwind, close to the fire engines', 'Directly in front of the nose, so that the pilots can count them'], c: 0, why: 'Upwind, smoke and fumes do not reach them. Distance protects against the effect of an explosion.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null, curLes = -1;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'sicherheit', open: setupLesson, act, isActive }); }
const KEYS = ['sc', 'dcase', 'srch', 'lvl', 'mv', 'alt', 'cab', 'fsc', 'vsm', 'off', 'gsc', 'pad', 'gcase', 'wf'];
function setupLesson(k) { curLes = k; if (k < 0) return; const s = lessonItems[k].set; S.night = isDark(); for (const n of KEYS) if (s[n] !== undefined) S[n] = s[n]; setMode(s.mode, s.t || 0, s.view, !!s.play); }
function openLesson(k) { if (k < 0) LES.list(); else LES.open(k, 0); }
function isActive(c) { const [k, v] = c.split(':'); return k === 'view' ? S.view === v : KEYS.includes(k) ? (k === 'off' ? S.off === (v === '1') : String(S[k]) === v) : false; }
// Knöpfe in den Lektionen und im Menü
function act(g) {
  const [k, v] = g.split(':');
  if (k === 'tab') return Rahmen.show(v, true);
  if (k === 'view') { if (v === 'crowd' && S.t < 150) act('t:150'); return go(v); }
  if (k === 't' || k === 'tend') { S.t = k === 'tend' ? R.T - 0.2 : clamp(+v, 0, R.T); S.play = k === 't' && S.t < R.T - 0.5; shadowT = 0; if (S.mode !== 'cabin') { runAll(S.t); go(S.view, true); } changed(); syncUi(); return; }
  if (!KEYS.includes(k)) return;
  const num = typeof S[k] === 'number'; S[k] = k === 'off' ? v === '1' : num ? +v : v;
  if (k === 'sc') { setMode('cabin', 0, null, true); return; }
  if (k === 'gsc') { setMode('ground', v === 'zones' ? 0 : 60, null, false); return; }
  if (k === 'fsc') { setMode('flight', 6, null, true); return; }
  if (k === 'pad') { restart(60, S.play); return; }
  if (k === 'off' || k === 'vsm') { restart(48); return; }
  if (k === 'mv') { restart(44); go(v === 'lrbl' ? 'lrbl' : 'fund'); return; }
  if (k === 'gcase' || k === 'wf') { restart(k === 'wf' ? 100 : 60); return; }
  if (k === 'alt' || k === 'cab') { restart(0); return; }
  if (k === 'lvl') { restart(0); go('inc'); return; }
  restart(0);
}
