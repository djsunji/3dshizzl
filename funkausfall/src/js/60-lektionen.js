// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Flug, Zeit und Ansicht ein. Regeln nach SERA.14083 (Fassung (EU) 2024/404),
// SERA Anhang 1 (Lichtsignale) und ICAO Annex 2. Keine Funkphrasen (dafür gibt es den Funktrainer). Laufende Werte über <span data-v="…">.
const pc = (k, t) => `<b class="pc ${k}">${t}</b>`;
const LESSONS = [
  { g: 'The first minutes' },
  { t: 'One flight without radio', s: 'What everybody must be able to predict',
    set: { view: 'over', from: 0, rate: 30, filed: true }, labels: ['A321neo', 'NUDOR', 'Zurich'],
    b: `<p>An A321neo flies through cloud towards Zurich. At 10:02 nobody answers any more. The controller cannot ask what the crew will do, so the crew does what the rule says. Now: <b><span data-v="rule"></span></b>.</p>
<ul><li>${pc('keep', 'Amber')}: last assigned level, or the minimum level.</li><li>${pc('filed', 'Blue')}: level of the filed flight plan.</li><li>${pc('hold', 'Violet')}: hold over the fix NUDOR.</li><li>${pc('des', 'Green')}: descend, approach, land.</li><li>Tap the diagram to jump to a time.</li></ul>`,
    acts: [['t:tF', 'Radio fails'], ['t:tN-20', '20 minutes over'], ['t:tFix-40', 'Hold'], ['t:tD-20', 'Descent'], ['view:over', 'Overview'], ['view:side', 'Side'], ['view:chase', 'Behind']],
    x: 'The questions always ask for the same four things: route, level, time, and what to do at the destination.',
    q: { q: 'Why is there one fixed procedure for a radio failure?', a: ['So that ATC can predict the flight and keep others clear', 'So that the crew saves fuel', 'So that the aircraft lands as early as possible', 'So that military aircraft can follow'], c: 0, why: 'ATC separates all other traffic from the path that the rule gives.' } },
  { t: 'Check your own side first', s: 'The previous channel, then another one',
    set: { view: 'near', from: 125, to: 235, rate: 3, link: 'none', prof: false }, labels: ['A321neo', 'Area control', 'Other channel'],
    b: `<p>Red means: nothing gets through. Most failures are simple, so look for the simple reasons first: wrong channel, volume, stuck microphone button, headset plug, second radio.</p>
<ul><li>Call on the <b>previous channel</b>.</li><li>No success: another channel <b>suitable for the route</b>, for example the next sector or a tower nearby.</li><li>If one answers, the problem is over.</li></ul>`,
    acts: [['tr:', 'No answer'], ['tr:ch', 'Another channel answers'], ['view:near', 'Close-up'], ['view:chase', 'Behind']],
    x: 'Order in SERA.14083: previous channel, another channel appropriate to the route, then any other available means.',
    q: { q: 'No contact after a channel change. What comes first?', a: ['Try the previous channel', 'Squawk 7700', 'Descend', 'Return to the departure aerodrome'], c: 0, why: 'You probably still have contact on the channel you came from.' } },
  { t: 'Any other way', s: 'Relay, data link, telephone',
    set: { view: 'near', from: 125, to: 235, rate: 3, link: 'none', tr: 'rel', prof: false }, labels: ['A321neo', 'Relay aircraft', 'Area control', 'Satellite'],
    b: `<p>No channel answers. Now every means is allowed to reach an ATS unit or another aircraft. Here another aircraft passes the message on.</p>
<ul><li><b>Another aircraft</b> hears you and relays.</li><li><b>Data link</b> (CPDLC) or <b>satellite voice</b>.</li><li>Even a <b>mobile phone</b>, if it works at your height.</li></ul>`,
    acts: [['tr:rel', 'Other aircraft'], ['tr:dl', 'Data link, satellite'], ['tr:', 'Nothing works'], ['view:near', 'Close-up']],
    x: 'The list of means is open: SERA says “by any available means”. The phone is named there too.',
    q: { q: 'All channels are silent, the transmitter works on 121.5 MHz and another aircraft hears you. What is allowed?', a: ['The other aircraft relays your messages', 'Nothing, only ATC may answer', 'Only data link', 'Only light signals'], c: 0, why: 'Contact with other aircraft is one of the means in the rule.' } },
  { t: 'Squawk 7600', s: 'Now the controller knows it',
    set: { view: 'near', from: 205, to: 320, rate: 4, link: 'none', rad: true, prof: false }, labels: ['A321neo', 'Area control'],
    b: `<p>No contact by any means: set the transponder to <b>7600</b>. Watch the controller’s screen, bottom left. The label changes and starts to flash.</p>
<ul><li>Code now: <b><span data-v="code"></span></b>.</li><li>The other two codes: <b>7500</b> unlawful interference, <b>7700</b> emergency.</li><li>With ADS-B: also the mode for loss of communication, if fitted.</li><li>With surveillance the code also <b>starts the clock</b>.</li></ul>`,
    acts: [['t:205', 'Set the code'], ['view:near', 'Close-up'], ['view:chase', 'Behind']],
    x: 'Keep listening after setting the code: ATC goes on calling you, and one direction may still work.',
    q: { q: 'Transponder code for a radio communication failure?', a: ['7600', '7500', '7700', '7000'], c: 0, why: '75 hijack, 76 radio, 77 emergency.' } },
  { t: 'Can they still hear me?', s: 'One IDENT gives the answer',
    set: { view: 'near', from: 250, to: 420, rate: 2, link: 'rx', rad: true, prof: false }, labels: ['A321neo', 'Area control'],
    b: `<p>Often only one half is dead. Here the blue line still works: the crew hears the controller, but cannot answer. The controller asks for a sign, and the crew presses <b>IDENT</b>.</p>
<ul><li>Press the button and watch the screen.</li><li>The controller can also ask for a turn or a code change.</li><li>If the crew reacts, the receiver works and control can go on.</li></ul>`,
    acts: [['id:1', 'Press IDENT'], ['link:rx', 'Receiver works'], ['link:none', 'Nothing works']],
    x: 'The controller also calls on every channel on which the aircraft may listen, and through other aircraft.',
    q: { q: 'ATC asks a silent aircraft to press IDENT, and the label reacts. What follows?', a: ['The aircraft can receive', 'The aircraft can transmit', 'The transponder is faulty', 'The aircraft is hijacked'], c: 0, why: 'It acted on a spoken instruction, so the receiver works.' } },

  { g: 'VMC or IMC' },
  { t: 'The big question', s: 'Can you stay visual?',
    set: { view: 'chase', from: 400, rate: 5, imc: true }, labels: ['A321neo'],
    b: `<p>What you do next depends on what you see. In cloud the flight must go on as planned, because nobody can look out for others. In good weather you can land soon.</p>
<ul><li><b>IMC</b>: IFR procedure with last level, flight plan, holding fix and approach.</li><li><b>VMC</b>: stay in VMC, land at the nearest suitable aerodrome, report.</li></ul>`,
    acts: [['wx:imc', 'In cloud'], ['wx:vmc', 'Clear view'], ['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: 'An IFR flight in VMC does not have to land: the rule leaves the decision to the pilot. If you may enter cloud again, fly the IFR procedure.',
    q: { q: 'IFR flight, radio failure, in cloud. What is right?', a: ['Follow the IFR procedure to the destination', 'Descend until the ground is in sight', 'Land at the nearest aerodrome', 'Turn back'], c: 0, why: 'In IMC you follow the predictable path.' } },
  { t: 'VFR without radio', s: 'Stay visual, land, report',
    set: { sc: 'vfr', view: 'near', from: 380, rate: 10, imc: false }, labels: ['Cessna 172', 'Luzern-Beromünster', 'Birrfeld'],
    b: `<p>The Cessna 172 left Birrfeld for the south. At 10:07 the radio dies. The pilot stays in VMC, turns round and lands at the nearest suitable aerodrome.</p>
<ul><li>Remain in <b>VMC</b>.</li><li><b>7600</b> on the transponder.</li><li>Land at the <b>nearest suitable</b> aerodrome. Watch for light signals if it has a tower.</li><li><b>Report the arrival</b> by the quickest means, usually the phone.</li></ul>`,
    acts: [['t:380', 'Radio fails'], ['t:tL-150', 'Landing'], ['view:near', 'Close-up'], ['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: 'Suitable, not simply nearest: runway, weather and traffic must fit. Without the report the alerting service starts a search.',
    q: { q: 'VFR flight with radio failure. Which list is complete?', a: ['Stay in VMC, land at the nearest suitable aerodrome, report the arrival', 'Stay in VMC and continue for 20 minutes', 'Climb to the filed level and hold', 'Land at the destination at the ETA'], c: 0, why: 'Three steps: VMC, land, report.' } },
  { t: 'IFR in good weather: 7601', s: 'A new code since 2025',
    set: { sc: 'vmc', view: 'near', from: 200, rate: 10, imc: false, rad: true }, labels: ['A321neo', 'Milan Malpensa'],
    b: `<p>Same flight, clear sky. The pilot decides to stay visual and land at the nearest suitable aerodrome, here Malpensa. The code <b>7601</b> tells the controller: this one does not follow the IFR procedure.</p>
<ul><li>7600: expect the IFR procedure.</li><li>7601: expect a <b>visual flight to the nearest suitable aerodrome</b>.</li><li>In the EU since 1 May 2025. Some States introduced it later: in the first Swiss notice it was <b>not yet implemented</b>. Check the AIP.</li></ul>`,
    acts: [['t:tS-30', 'Set the code'], ['t:tL-120', 'Landing'], ['view:near', 'Close-up'], ['view:chase', 'Behind']],
    x: 'Older question banks and ICAO Annex 2 know only 7600. The three codes to learn stay 7500, 7600 and 7700.',
    q: { q: 'What does code 7601 stand for in the EU rules?', a: ['IFR flight with radio failure that continues in VMC to the nearest suitable aerodrome', 'Radio failure of a VFR flight in class G', 'Transmitter failure only', 'Radio is working again'], c: 0, why: 'SERA.14083, in force since 1 May 2025.' } },

  { g: 'Level and speed' },
  { t: 'Hold on for 20 minutes', s: 'Last assigned speed and level',
    set: { view: 'side', from: 235, to: 1100, rate: 20 }, labels: ['A321neo'],
    b: `<p>The last level the crew was given is <b>FL120</b>, although the flight plan says FL240. For <b>20 minutes</b> it keeps the last assigned level and speed. The amber field in the diagram shows this time.</p>
<ul><li>The time gives ATC a chance to clear the higher levels.</li><li>Elapsed: <b><span data-v="el"></span></b>.</li><li>No climb to the filed level yet, even if fuel would like it.</li></ul>`,
    acts: [['t:tS-5', 'From 7600'], ['asg:120', 'Assigned FL120'], ['asg:160', 'Assigned FL160'], ['view:side', 'Side'], ['view:chase', 'Behind']],
    x: 'Last assigned, not last flown. If you were cleared to FL160 and still climbing, FL160 counts.',
    q: { q: 'Last assigned FL120, filed FL240, radio failure in IMC over the EU. Your level five minutes after 7600?', a: ['FL120', 'FL240', 'FL180', 'The lowest IFR level'], c: 0, why: 'Last assigned level for 20 minutes, provided it is not below the minimum.' } },
  { t: 'When does the clock start?', s: '7600 or the missed report',
    set: { view: 'near', from: 225, to: 900, rate: 15, surv: true }, labels: ['A321neo', 'ADRIL'],
    b: `<p>There are two starting points. It depends on whether ATC can see you. Now the clock starts at <b><span data-v="t0"></span></b>.</p>
<ul><li><b>With surveillance</b>: when you set <b>7600</b> (or the ADS-B mode).</li><li><b>Without surveillance</b>: when you <b>fail to report</b> your position at a compulsory reporting point, here ADRIL.</li></ul>`,
    acts: [['surv:1', 'With surveillance'], ['surv:0', 'Without surveillance'], ['view:near', 'Close-up'], ['view:over', 'Overview']],
    x: 'Not the moment when you first notice the failure. ATC must be able to know the start of the time as well.',
    q: { q: 'No surveillance service. The 20 minutes begin…', a: ['when you fail to report over a compulsory reporting point', 'when the last message was heard', 'when 7600 is set', 'at the top of climb'], c: 0, why: 'ATC sees no code there. It notices the missing report.' } },
  { t: 'The mountains come first', s: 'Minimum flight altitude if higher',
    set: { view: 'side', from: 'tM-100', to: 'tN', rate: 10, mfa: true }, labels: ['A321neo', 'Minimum FL140'],
    b: `<p>The 20 minutes are not over, and FL120 is still the last assigned level. But the orange steps show the <b>minimum flight altitude</b>, and over the Bernina it is FL140. The crew climbs.</p>
<ul><li>Rule: last assigned level, <b>or the minimum flight altitude if higher</b>.</li><li>Climb in time to reach it before the leg.</li><li>Only up to the minimum, not to the filed level.</li></ul>`,
    acts: [['asg:120', 'Assigned FL120'], ['asg:160', 'Assigned FL160'], ['t:tM-100', 'Before the climb'], ['view:side', 'Side'], ['view:near', 'Close-up'], ['view:chase', 'Behind']],
    x: 'With an assigned level above the minimum nothing happens: try FL160.',
    q: { q: 'Last assigned FL120, minimum flight level FL140, filed FL240, ten minutes after 7600. Which level?', a: ['FL140', 'FL120', 'FL240', 'FL160'], c: 0, why: 'The higher of last assigned and minimum. The filed level comes only after 20 minutes.' } },
  { t: 'After the 20 minutes', s: 'Now the flight plan counts',
    set: { view: 'side', from: 'tN-45', to: 'tN+420', rate: 10 }, labels: ['A321neo'],
    b: `<p>At <b><span data-v="tN"></span></b> the 20 minutes are over. The crew climbs to the <b>filed level FL240</b> and flies the filed speed. The controller has kept this path free.</p>
<ul><li>Level and speed <b>as in the filed flight plan</b>.</li><li>Changes sent to ATC count too, for example a delay message.</li></ul>`,
    acts: [['t:tN-45', 'Time is over'], ['view:side', 'Side'], ['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: 'If the plan has several levels along the route, follow them in steps where they were filed.',
    q: { q: 'Which level do you fly after the 20 minutes?', a: ['The level in the filed flight plan', 'The level of the last radio call', 'The minimum flight altitude', 'The highest usable level'], c: 0, why: 'From then on, level and speed follow the filed plan.' } },
  { t: '7 minutes or 20?', s: 'EU rule and ICAO Annex 2',
    set: { view: 'side', from: 235, rate: 25, win: 20 }, labels: ['A321neo'],
    b: `<p>Two numbers are in use, and exam questions ask for both. Switch between them and watch the amber field.</p>
<ul><li><b>EU (SERA)</b>: always <b>20 minutes</b>.</li><li><b>ICAO Annex 2</b>, no surveillance: <b>20 minutes</b> after the missed report.</li><li><b>ICAO Annex 2</b>, with surveillance: <b>7 minutes</b>, counted from the latest of: level reached, 7600 set, report missed.</li></ul>`,
    acts: [['win:20', '20 min, SERA'], ['win:7', '7 min, Annex 2'], ['view:side', 'Side'], ['view:over', 'Overview']],
    x: 'Read the question: “SERA” or “EU” means 20, “ICAO” with radar or surveillance means 7. States may differ, look into the AIP.',
    q: { q: 'ICAO Annex 2, radar control, IMC. How long do you keep the last assigned speed and level?', a: ['7 minutes', '20 minutes', '3 minutes', '15 minutes'], c: 0, why: 'Annex 2: 7 with surveillance, 20 without.' } },

  { g: 'Route' },
  { t: 'The last clearance wins', s: 'Not the plan, for the route',
    set: { view: 'top', from: 60, to: 1290, rate: 25, dct: true, filed: true, prof: false }, labels: ['A321neo', 'CORVU', 'ADRIL', 'BREMI'],
    b: `<p>Before the failure the crew was cleared <b>direct to CORVU</b> and read it back. The dashed line is the filed route. The aircraft flies the shortcut.</p>
<ul><li>Route: the <b>last clearance received and acknowledged</b>.</li><li>From CORVU on, along the rest of the route.</li><li>Compare without the shortcut.</li></ul>`,
    acts: [['dct:1', 'Cleared direct'], ['dct:0', 'No shortcut'], ['view:top', 'From above'], ['view:over', 'Overview']],
    x: 'Received is not enough: it must be acknowledged. Otherwise ATC does not know that you heard it.',
    q: { q: 'Which route do you follow after the failure?', a: ['The last clearance received and acknowledged', 'Always the filed route', 'The shortest route', 'The route with the lowest minimum altitudes'], c: 0, why: 'Level: first assigned, later filed. Route: last acknowledged clearance.' } },
  { t: 'Failure on a radar vector', s: 'Back to the route',
    set: { view: 'near', foc: 'vec', from: 60, to: 620, rate: 12, vec: 'no', filed: true }, labels: ['A321neo', 'ADRIL', 'BREMI'],
    b: `<p>The controller had turned the aircraft off its route when the radio failed. A heading ends nowhere, so the crew must return.</p>
<ul><li><b>No limit given</b>: rejoin the last acknowledged route, no later than the <b>next significant point</b>, here ADRIL.</li><li><b>Limit given</b>: continue to the limit, then rejoin the route.</li><li>Always above the minimum flight altitude.</li></ul>`,
    acts: [['vec:no', 'No limit'], ['vec:lim', 'With limit'], ['vec:', 'No vector'], ['view:near', 'Close-up'], ['view:top', 'From above']],
    x: 'The same holds for an RNAV offset without a limit: back to the route by the next significant point.',
    q: { q: 'You fly a vector without a limit when the radio fails. By when must you be back on the route?', a: ['No later than the next significant point', 'After 20 minutes', 'At the destination fix', 'At the next FIR boundary'], c: 0, why: 'In the most direct way, above the minimum altitude.' } },
  { t: 'Read the chart', s: 'SID and STAR may say more',
    set: { sc: 'dep', view: 'side', from: 40, to: 900, rate: 12, pub: true }, labels: ['A321neo', 'DOLVI'],
    b: `<p>Now a departure from Zurich. The radio fails right after take-off, last assigned altitude 5,000 ft. Waiting 20 minutes would lead into the Alps. In this example the chart says: 5,000 ft until DOLVI, then climb to the filed level.</p>
<ul><li>If the SID or STAR chart has a <b>radio failure procedure</b>, fly it.</li><li>If not, the general rule applies: look at the difference.</li></ul>`,
    acts: [['pub:1', 'With chart procedure'], ['pub:0', 'General rule'], ['view:side', 'Side'], ['view:chase', 'Behind']],
    x: 'Look for the “COM failure” or “radio failure” box in the briefing before departure and approach.',
    q: { q: 'Radio failure on a SID. The chart contains a communication failure procedure. What applies?', a: ['The procedure on the chart', 'Always the 20 minutes', 'Immediate return to the runway', 'Climb to the transition altitude'], c: 0, why: 'The published procedure takes precedence over the general rule.' } },

  { g: 'Arrival' },
  { t: 'To the holding fix', s: 'Not straight to the runway',
    set: { view: 'near', foc: 'arr', from: 'tFix-150', to: 'tD+60', rate: 12 }, labels: ['A321neo', 'NUDOR', 'Zurich'],
    b: `<p>The route ends over the <b>navigation aid or fix that serves the destination</b>, here NUDOR. The crew arrives at <b><span data-v="tFix"></span></b>, too early, and <b>holds</b>.</p>
<ul><li>Stay at the level of the flight plan in the hold.</li><li>Do not descend yet, even if the runway is close.</li><li>ATC knows this place and this level and keeps them free.</li></ul>`,
    acts: [['t:tFix-150', 'Arrive'], ['view:near', 'Close-up'], ['view:top', 'From above'], ['view:chase', 'Behind']],
    x: 'If you arrive after the time to descend, there is no waiting: descend at once.',
    q: { q: 'You reach the fix that serves the destination before the ETA. What do you do?', a: ['Hold over the fix until it is time to descend', 'Start the approach', 'Descend to the minimum altitude at once', 'Fly to the alternate'], c: 0, why: 'Hold when required to wait for the right time.' } },
  { t: 'When to descend: EAT or ETA', s: 'The time that ATC also knows',
    set: { view: 'near', foc: 'arr', from: 'tD-90', to: 'tD+420', rate: 10, eat: false }, labels: ['A321neo', 'NUDOR'],
    b: `<p>The descent begins over the fix, at a time that both sides know. Now this is <b><span data-v="tD"></span></b>.</p>
<ul><li>An <b>expected approach time</b> (EAT) was received and acknowledged: descend at the EAT, here 10:52.</li><li>No EAT: descend at the <b>ETA</b> from the flight plan, here 10:40.</li><li>As close to this time as possible.</li></ul>`,
    acts: [['eat:0', 'No EAT: use the ETA'], ['eat:1', 'EAT 10:52'], ['t:tD-90', 'Descent'], ['view:near', 'Close-up'], ['view:chase', 'Behind']],
    x: 'If ATC changed the ETA with you before the failure, the revised ETA counts.',
    q: { q: 'EAT 10:52 acknowledged, ETA 10:40, arrival over the fix 10:35. When do you start down?', a: ['10:52', '10:40', '10:35', '11:10'], c: 0, why: 'The acknowledged EAT goes before the ETA.' } },
  { t: 'Approach and 30 minutes', s: 'Land inside the window',
    set: { view: 'near', foc: 'arr', from: 'tApp-90', rate: 10 }, labels: ['A321neo', 'NUDOR', 'Zurich'],
    b: `<p>From the fix the crew flies a normal <b>instrument approach</b> as published. The green field in the diagram is the time to land: <b>30 minutes</b> after the ETA or the EAT, <b>whichever is later</b>.</p>
<ul><li>Latest landing here: <b><span data-v="lim"></span></b>.</li><li>Real landing: <b><span data-v="tL"></span></b>.</li><li>Watch the tower for a <b>light signal</b>.</li></ul>`,
    acts: [['t:tApp-90', 'Approach'], ['t:tL-60', 'Landing'], ['eat:0', 'ETA'], ['eat:1', 'EAT 10:52'], ['view:near', 'Close-up'], ['view:chase', 'Behind']],
    x: '“If possible within 30 minutes”. ATC keeps the area clear at least for this time.',
    q: { q: 'ETA 10:40, acknowledged EAT 10:52. By when should you land?', a: ['11:22', '11:10', '10:52', '11:12'], c: 0, why: 'EAT is later than ETA: 10:52 plus 30 minutes.' } },

  { g: 'The other side' },
  { t: 'What the controller does', s: 'Clear the path, tell the others',
    set: { view: 'near', foc: 'atc', from: 700, rate: 20, prot: true, prof: false, hud: false }, labels: ['A321neo', 'Protected airspace', 'Traffic'],
    b: `<p>The controller sees 7600 and assumes that the crew follows the procedure. The blue tunnel is what stays free: the route, the levels from the assigned to the filed one, the hold and the approach.</p>
<ul><li>First: <b>is the receiver working?</b> Calls and IDENT.</li><li>Separation is based on the <b>expected path</b>.</li><li>Other units on the way, the destination and the operator get the news.</li></ul>`,
    acts: [['prot:1', 'Protected airspace'], ['prot:0', 'Without'], ['view:near', 'Close-up'], ['view:over', 'Overview'], ['view:top', 'From above']],
    x: 'If the aircraft does something else, this protection is gone. In VMC that is the reason for the code 7601.',
    q: { q: 'On what does ATC base the separation from an aircraft with radio failure in IMC?', a: ['On the assumption that it follows the published procedure', 'On its last heading only', 'On visual contact by other pilots', 'On nothing, the airspace is closed'], c: 0, why: 'The rule is a promise to both sides.' } },
  { t: 'Silent without knowing it', s: '121.5 MHz and a visitor',
    set: { view: 'near', from: 122, to: 236, rate: 2, link: 'none', sil: true, rad: true, prof: false }, labels: ['A321neo', 'Area control', 'Other channel', 'Relay aircraft', 'Satellite'],
    b: `<p>The most common case: the crew missed a channel change and does not know it. The code is normal, everything looks quiet. The controller tries every way:</p>
<ul><li>Calls on the emergency channel <b>121.5 MHz</b>.</li><li>Asks other aircraft to call.</li><li>Asks the operator to send a message by data link.</li><li>No reaction: a <b>military aircraft</b> may come to look. How interception works: see <a href="../vorflug/">Rules of the Air</a>.</li></ul>`,
    acts: [['tr:', 'Silence'], ['tr:ch', '121.5 MHz'], ['tr:rel', 'Other aircraft'], ['tr:dl', 'Operator, data link']],
    x: 'Listen to 121.5 MHz whenever a second radio is free. A long silence is a reason to check the channel.',
    q: { q: 'What protects best against an unnoticed loss of contact?', a: ['Listening to 121.5 MHz on the second radio', 'Code 7600 on every long flight', 'Lower cruising levels', 'Switching the transponder to standby'], c: 0, why: 'ATC and other aircraft will call you there.' } },

  { g: 'Light signals' },
  { t: 'Light to an aircraft in flight', s: 'Six signals from the tower',
    set: { scn: 'air-gs', view: 'pilot' }, labels: ['Tower', 'Landing A321neo', 'Vehicle', 'Cessna 172'],
    b: `<p>No radio, but a tower. It speaks with a <b>light gun</b>. You sit in the Cessna 172 and look at the tower. Meaning now: <b><span data-v="sig"></span></b>.</p>
<ul><li>${pc('g', 'Steady green')}: cleared to land.</li><li>${pc('g', 'Green flashes')}: return for landing.</li><li>${pc('r', 'Steady red')}: give way, continue circling.</li><li>${pc('r', 'Red flashes')}: aerodrome unsafe, do not land.</li><li><b>White flashes</b>: land here and proceed to the apron.</li><li>${pc('r', 'Red flare')}: do not land for the time being, whatever you were told.</li></ul>`,
    acts: [['scn:air-gs', 'Steady green'], ['scn:air-gf', 'Green flashes'], ['scn:air-rs', 'Steady red'], ['scn:air-rf', 'Red flashes'], ['scn:air-wf', 'White flashes'], ['scn:air-py', 'Red flare'], ['view:pilot', 'Pilot'], ['view:behind', 'Behind'], ['view:tower', 'Tower'], ['view:field', 'Aerodrome']],
    x: 'Steady means now, flashing means later or elsewhere: steady green “land”, green flashes “come back to land”.',
    q: { q: 'You are on final. The tower shows green flashes. What does it mean?', a: ['Return for landing', 'Cleared to land', 'Give way and continue circling', 'Land and proceed to the apron'], c: 0, why: 'Clearances to land and to taxi will follow in due time.' } },
  { t: 'Light to an aircraft on the ground', s: 'The same colours, other meanings',
    set: { scn: 'gnd-gf', view: 'behind' }, labels: ['Tower', 'Landing A321neo', 'Cessna 172'],
    b: `<p>On the ground the light speaks about taxiing and take-off. Meaning now: <b><span data-v="sig"></span></b>.</p>
<ul><li>${pc('g', 'Steady green')}: cleared for take-off.</li><li>${pc('g', 'Green flashes')}: cleared to taxi.</li><li>${pc('r', 'Steady red')}: stop.</li><li>${pc('r', 'Red flashes')}: taxi clear of the landing area in use.</li><li><b>White flashes</b>: return to the starting point on the aerodrome.</li></ul>`,
    acts: [['scn:gnd-gs', 'Steady green'], ['scn:gnd-gf', 'Green flashes'], ['scn:gnd-rs', 'Steady red'], ['scn:gnd-rf', 'Red flashes'], ['scn:gnd-wf', 'White flashes'], ['view:behind', 'Behind'], ['view:pilot', 'Pilot'], ['view:tower', 'Tower'], ['view:field', 'Aerodrome']],
    x: 'White is about the apron in both cases: in flight “land and go there”, on the ground “go back”.',
    q: { q: 'You taxi and see red flashes from the tower. What do you do?', a: ['Taxi clear of the landing area in use', 'Stop immediately', 'Return to the starting point', 'Take off without delay'], c: 0, why: 'Steady red is “stop”. Red flashes mean “get off the landing area”.' } },
  { t: 'Say that you have seen it', s: 'Wings, ailerons, lights',
    set: { scn: 'air-rs', view: 'behind', ackv: true }, labels: ['Tower', 'Landing A321neo', 'Cessna 172'],
    b: `<p>The tower must know that its signal arrived. By day in flight you <b>rock the wings</b>.</p>
<table class="res"><tr><td><b>In flight, day</b></td><td>rock the wings, not on base or final</td></tr><tr><td><b>In flight, dark</b></td><td>landing lights on and off twice</td></tr><tr><td><b>On the ground, day</b></td><td>move ailerons or rudder</td></tr><tr><td><b>On the ground, dark</b></td><td>landing lights on and off twice</td></tr></table>`,
    acts: [['ack:air-day', 'In flight, day'], ['ack:air-night', 'In flight, night'], ['ack:gnd-day', 'On the ground, day'], ['ack:gnd-night', 'On the ground, night'], ['view:behind', 'Behind'], ['view:tower', 'Tower']],
    x: 'No landing lights? Then switch the navigation lights on and off twice.',
    q: { q: 'How do you acknowledge a light signal in flight at night?', a: ['Landing lights on and off twice', 'Rock the wings', 'Code 7600', 'Three left turns'], c: 0, why: 'In darkness nobody sees rocking wings.' } },

  { g: 'All together' },
  { t: 'The whole flight', s: 'Say the next step before it comes',
    set: { view: 'chase', from: 60, rate: 20, mfa: true }, labels: ['A321neo', 'NUDOR'],
    b: `<p>From the failure to the landing. Before each change, say aloud what comes next. Now: <b><span data-v="rule"></span></b>.</p>
<ul><li>Time <b><span data-v="clock"></span></b>, level <b><span data-v="lvl"></span></b>.</li><li>Next: <b><span data-v="next"></span></b>.</li><li>Change the conditions in the tab Flight and fly it again.</li></ul>`,
    acts: [['t:60', 'Start'], ['t:tM-40', 'Mountains'], ['t:tN-40', '20 minutes over'], ['t:tFix-60', 'Hold'], ['t:tD-30', 'Descent'], ['t:tL-60', 'Landing'], ['view:chase', 'Behind'], ['view:over', 'Overview'], ['view:side', 'Side']],
    x: 'Short form: try, 7600, last level or minimum for 20 minutes, filed plan, fix, EAT or ETA, approach, 30 minutes.',
    q: { q: 'IMC, SERA, with surveillance. Which order is right?', a: ['7600, last level for 20 minutes, filed level, holding fix, descent at EAT or ETA, land within 30 minutes', '7600, filed level at once, holding fix, land within 20 minutes', '7700, nearest aerodrome, approach, report', '7600, descent to the minimum altitude, 30 minutes, holding fix'], c: 0, why: 'First the assigned level, then the plan, then the time over the fix.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'funkausfall', open: setupLesson, act, isActive: lesActive, after: lesAfter }); }
const NEXTN = { try: 'try to restore contact', keep: 'keep the last assigned level', mfa: 'climb to the minimum level', filed: 'climb to the filed level', hold: 'hold over NUDOR', des: 'begin the descent', app: 'instrument approach', gnd: 'land', vmc: 'nearest suitable aerodrome', vfr: 'nearest suitable aerodrome', chart: 'chart procedure', chart1: 'climb to the filed level' };
function lesVal(k) {
  const F = FL, a = S.ac;
  switch (k) {
    case 'rule': return RULE[a.ph][0].toLowerCase(); case 'code': return RADAR.code(); case 'clock': return clock(S.t); case 'lvl': return altF(a.ft);
    case 'el': { const e = Math.floor((S.t - F.t0) / 60); return e < 0 ? 'not started' : Math.min(e, F.o.win) + ' of ' + F.o.win + ' minutes'; }
    case 't0': return clock(F.t0) + (S.surv ? ', code 7600' : ', no report over ' + F.rep); case 'tN': case 'tFix': case 'tD': case 'tL': return F[k] === undefined ? 'later' : clock(F[k]);
    case 'lim': return clock(F.tB + LANDWIN); case 'next': { for (let i = a.i; i < F.n; i++) if (F.PH[i] !== a.ph) return NEXTN[F.PH[i]]; return 'tell ATS that you landed'; }
    case 'sig': { if (!S.scn) return ''; const c = SCN[S.scn], s = sigOn(S.scn, S.t); return s ? SIG[s][c.air ? 'air' : 'gnd'].toLowerCase() : 'wait for the light'; }
  }
  return '';
}
function lesAfter() { $$('#lessons [data-v]').forEach(e => { const v = String(lesVal(e.dataset.v)); if (e.textContent !== v) e.textContent = v; }); }
const DEF = { view: 'over', foc: 'own', ...FDEF, imc: true, link: '', tr: '', prot: false, filed: false, mfa: false, scn: '', night: false, sil: false, rad: false, ackv: false, hud: true, prof: true, from: 0, to: 0, rate: 20, play: true };
function setupLesson(k) { if (k < 0) return; const s = lessonItems[k].set || {}; quizOff(); apply(s); }
// eine Lage einstellen: alles auf Anfang, dann die Werte der Lektion
function apply(s) { for (const n of Object.keys(DEF)) if (n !== 'view') S[n] = s[n] !== undefined ? s[n] : DEF[n]; S.id = -99; if (S.scn) { S.rate = 1; if (s.from === undefined) S.from = scnFrom(S.scn); } flight(); S.fromK = S.from; S.toK = S.to; S.to = timeOf(S.to); startAt(timeOf(S.from)); go(s.view || 'over'); syncUi(); }
const scnFrom = k => Math.max(0, (S.ackv ? SCN[k].ack : SCN[k].on[0]) - 3);
function startAt(t) { flight(); S.from = clamp(t, 0, flEnd()); S.t = S.from; S.tt = 0; S.id = -99; S.wait = 0; S.lastT = S.t; S.lastSig = ''; callT = 0; acUpdate(); }
// «tN-20»: Zeit aus dem Flug, sonst Sekunden. Fehlt die Zeit in diesem Flug (kein Steigen auf die Mindesthöhe), gilt das Ende der 20 Minuten.
function timeOf(v) { const m = /^(t[A-Z]\w*)([+-]\d+)?$/.exec(v); if (!m) return +v || 0; let b = FL[m[1]]; if (b === undefined) b = m[1] === 'tM' ? 1137 : FL.tN || FL.tS; return b + (+m[2] || 0); }
// die Zeiten der Lektion nach einer Änderung am Flug neu ausrechnen und von vorn zeigen
function replay() { flight(); S.to = timeOf(S.toK || 0); startAt(timeOf(S.fromK || 0)); S.play = true; go(S.view); }
// Knöpfe: «view:…», «t:Zeit», «id:1» (IDENT), «wx:imc|vmc», «scn:Szene», «ack:air-day|…», «link:…», «tr:…», «prot:…» und die Werte des Fluges aus FK_
const BOOL = { surv: 1, eat: 1, dct: 1, pub: 1, prot: 1 }, valOf = (k, v) => BOOL[k] ? v === '1' : k === 'win' || k === 'asg' ? +v : v;
const ACKS = { 'air-day': ['air-rs', false], 'air-night': ['air-rs', true], 'gnd-day': ['gnd-gf', false], 'gnd-night': ['gnd-gf', true] };
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  if (k === 'view') { go(v); syncUi(); return; }
  if (k === 't') { S.to = 0; startAt(timeOf(v)); S.play = true; go(S.view); }
  else if (k === 'id') { S.id = S.tt; S.play = true; if (S.link === 'none') say('red', 'No reaction', 'The crew hears nothing', 3800), S.id = -99; else say('green', 'IDENT seen', 'The receiver works', 4200); }
  else if (k === 'wx') { const t = S.t; S.imc = v === 'imc'; S.sc = S.imc ? 'arr' : 'vmc'; flight(); startAt(t > FL.tS && t < 700 ? t : 400); go(S.view); }
  else if (k === 'scn') { S.scn = v; S.ackv = false; startAt(scnFrom(v)); S.play = true; go(S.view); }
  else if (k === 'ack') { S.ackv = true; [S.scn, S.night] = ACKS[v]; startAt(scnFrom(S.scn)); S.play = true; go(S.view); }
  else if (FK_.includes(k)) { S[k] = valOf(k, v); replay(); }
  else { S[k] = valOf(k, v); S.play = true; if (k === 'link') S.id = -99; if (k === 'tr' && S.view === 'near') go('near'); }
  syncUi();
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  if (k === 't') return false; if (k === 'id') return S.tt - S.id < 6; if (k === 'wx') return S.imc === (v === 'imc'); if (k === 'ack') return S.ackv && ACKS[v][0] === S.scn && ACKS[v][1] === S.night; return S[k] === valOf(k, v);
}
