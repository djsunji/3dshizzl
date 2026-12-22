// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Ort, Weg, Verkehr, Licht und Kamera ein.
// Inhalt nach EASA-Lernzielen 010 (Aerodromes, Rules of the Air) und 070; SERA.3210, SERA.3215, SERA Anhang 1, Annex 14, Doc 9870.
const STD = ['TP', 'TS', 'T2', 'T1', 'J1', 'X', 'E1', 'R1', 'RB', 'RC'];
const LESSONS = [
  { g: 'Leaving the stand' },
  { t: 'Pushback and lights', s: 'Who sees that you are moving?',
    set: { mode: 'push', view: 'front', v: 1 }, labels: ['Beacon', 'Navigation lights'],
    b: `<p>A tug pushes the A321neo off stand 21. The red <b>beacon</b> (anti-collision light) flashes before the engines start and before the aircraft moves. It warns everybody on the apron.</p><p><b>Navigation lights</b> show which way the aircraft points: red left, green right, white at the tail.</p>`,
    acts: [['again', 'Push again'], ['view:front', 'Ahead'], ['view:chase', 'Behind'], ['view:above', 'From above'], ['tod:night', 'Night'], ['tod:day', 'Day']],
    x: 'On the movement area by night: navigation lights. Engines running or about to start: anti-collision light. By day too, if the aircraft has one (SERA.3215).',
    q: { q: 'When must the red anti-collision light be on at the stand?', a: ['When the engines run or are about to be started', 'Only at night', 'Only on the runway', 'After the first turn on the taxiway'], c: 0, why: 'It warns people that engines are running or about to start.' } },
  { t: 'The taxi clearance', s: 'The clearance limit counts',
    set: { mode: 'taxi', at: ['I1', 420], view: 'route', v: 15, clr: [], greens: true, route: true }, labels: ['Clearance limit', 'Alpina 543'],
    b: `<p>"Alpina 543, taxi to holding point A1, runway 27, via N1 and A. <b>Hold short of runway 33.</b>"</p><p>The green line shows how far you may go. It ends at the <b>clearance limit</b>, the holding position of runway 15-33.</p>
<ul><li>A taxi clearance never includes a runway crossing. Each runway needs its own clearance, even if it is not in use.</li><li>Write the route down and compare it with the chart.</li><li>Read back the route, the runway and every hold-short instruction.</li></ul>`,
    acts: [['view:route', 'Whole route'], ['view:chase', 'Behind'], ['view:cockpit', 'Cockpit'], ['tab:taxi', 'Do it yourself']],
    x: 'Read back in full: clearances and instructions to enter, land on, take off from, hold short of, cross, taxi and backtrack on any runway.',
    q: { q: 'Your taxi route to runway 27 crosses the inactive runway 15-33. What do you need?', a: ['An explicit clearance to cross runway 15-33', 'Nothing, it is inactive', 'Only a look to both sides', 'Permission from the apron controller'], c: 0, why: 'Every runway crossing needs an explicit clearance, whether the runway is active or not.' } },
  { t: 'Chart and hot spots', s: 'Know the traps before you move',
    set: { mode: 'taxi', at: ['I1', 110], view: 'hs1', v: 0, hot: true, greens: true, clr: [] }, labels: ['HS 1', 'HS 2'],
    b: `<p>Orange circles on the aerodrome chart mark <b>hot spots</b>: places with a history or a risk of collision or runway incursion.</p>
<ul><li><b>HS 1:</b> taxiway N1 leads straight across A into B. Who misses the right turn ends up on runway 27.</li><li><b>HS 2:</b> taxiway A crosses runway 15-33.</li><li>Brief the hot spots on your route before you taxi. Tap the chart in the picture to zoom in.</li></ul>`,
    acts: [['view:hs1', 'HS 1'], ['view:hs2', 'HS 2'], ['view:cockpit', 'Cockpit']],
    x: 'Hot spot: a location on the movement area with a history or potential risk of collision or runway incursion, where heightened attention by pilots and drivers is necessary.',
    q: { q: 'Where do you find the hot spots of an aerodrome?', a: ['On the aerodrome chart', 'In the flight manual', 'On the weather chart', 'Only on the ATIS'], c: 0, why: 'They are published on the aerodrome chart, usually with a short description.' } },
  { t: 'Speed and turns', s: 'The cockpit goes first, the wheels cut the corner',
    set: { mode: 'taxi', at: ['I1', 95], view: 'above', v: 20, clr: [], stop: ['HXW', 250], track: true, greens: true }, labels: ['Nose gear', 'Main gear'],
    b: `<p>Straight ahead 20 to 30 kt is usual, in 90° turns about <b>10 kt</b>. Watch the A321neo turn from N1 onto A: the <b>nose gear</b> (pink track) stays on the line, the <b>main gear</b> (blue track) cuts the corner.</p>
<ul><li>The pilots sit ahead of the nose gear. In tight turns the cockpit swings beyond the line.</li><li>Brake before the turn, not in it.</li><li>One pilot steers and looks out, the other follows the chart. No checklists or other talk while a runway is near.</li></ul>`,
    acts: [['again', 'Turn again'], ['view:above', 'From above'], ['view:chase', 'Behind'], ['view:cockpit', 'Cockpit']],
    x: 'The main gear tracks inside the nose gear. Taxi speeds are operator limits: typically up to 30 kt straight ahead and about 10 kt in turns.',
    q: { q: 'In a turn on the ground, the main gear of a tricycle aircraft tracks…', a: ['inside the nose gear', 'outside the nose gear', 'exactly behind the nose gear', 'outside at low speed, inside at high speed'], c: 0, why: 'The main gear is towed behind and cuts the corner. Wide taxiway fillets make room for it.' } },

  { g: 'Reading the signs' },
  { t: 'Black and yellow signs', s: 'Where you are, where to turn',
    set: { mode: 'taxi', at: ['I1', 70], view: 'sign', focus: 'N1', v: 0, clr: [] }, labels: ['Location', 'Direction'],
    b: `<p><b>Yellow on black: location.</b> This is where you are: taxiway N1.</p><p><b>Black on yellow: direction.</b> The arrows show where the others go: A to the left, B straight ahead, A to the right.</p><p>Remember: "Black square, you're there. Yellow array points the way."</p>`,
    acts: [['sign:N1', 'End of N1'], ['sign:Ae1', 'On A, eastbound'], ['sign:Ae0', 'End of A'], ['view:cockpit', 'Cockpit']],
    x: 'Location sign: yellow on black, no arrow. Direction sign: black on yellow with an arrow. Left turns stand left of the location sign, right turns right of it.',
    q: { q: 'You see a sign with a yellow A on black. What does it mean?', a: ['You are on taxiway A', 'Taxiway A is ahead', 'Turn left for A', 'Taxiway A is closed'], c: 0, why: 'Yellow on black is a location sign.' } },
  { t: 'Red signs', s: 'Mandatory: do not pass without a clearance',
    set: { mode: 'taxi', at: ['HXW', 55], view: 'sign', focus: 'Xwl', v: 0, clr: [] }, labels: ['Mandatory'],
    b: `<p><b>White on red: mandatory instruction.</b> Behind this sign lies runway 15-33. Pass it only with a clearance.</p>
<ul><li>The numbers match your view: the start of runway 15 is on your left, the start of runway 33 on your right.</li><li>At the end of a runway only one number is shown, as at A1: 27.</li><li>Red signs stand on both sides of the taxiway. The same inscription is often painted on the ground.</li></ul>`,
    acts: [['sign:Xwl', 'Runway 15-33'], ['sign:A1l', 'Runway 27'], ['sign:A1cl', 'CAT II/III'], ['sign:NEl', 'No entry']],
    x: 'Mandatory instruction signs: runway designation, CAT I/II/III holding position, runway-holding position, road-holding position, NO ENTRY. White on red.',
    q: { q: 'Which colours does a mandatory instruction sign have?', a: ['White on red', 'Yellow on black', 'Black on yellow', 'White on blue'], c: 0, why: 'All mandatory instruction signs are white on red.' } },
  { t: 'Leaving the runway', s: 'Exit, vacated, no entry',
    set: { mode: 'taxi', nodes: ['RB', 'RC', 'JC', 'J2', 'T2', 'T1'], hold: 'HC', at: ['HC', 220], view: 'chase', v: 12, clr: ['HC'], stop: ['HC', -100], greens: true, tail: true }, labels: ['Tail'],
    b: `<p>After landing you turn off at C. The yellow sign with the line pattern marks the holding position seen from the runway side. The runway is <b>vacated</b> only when the <b>tail</b> is past it too.</p>
<ul><li>From the runway you meet the two dashed lines first. Cross them and the solid ones without stopping.</li><li>Exit signs beside the runway show the taxiway with an arrow.</li><li>C is one-way: NO ENTRY signs face everybody who comes from A.</li></ul>`,
    acts: [['again', 'Vacate again'], ['sign:Vc', 'Runway vacated'], ['sign:Xc', 'Exit sign'], ['sign:NEl', 'No entry'], ['view:above', 'From above']],
    x: 'Report "runway vacated" only when the entire aircraft is beyond the runway-holding position.',
    q: { q: 'When may you report "runway vacated"?', a: ['When the whole aircraft is past the holding position', 'When the nose wheel leaves the runway', 'When the cockpit passes the marking', 'When you are below 10 kt'], c: 0, why: 'The tail of an A321 is still 40 m behind you when the cockpit passes the line.' } },

  { g: 'The holding position' },
  { t: 'Solid means stop', s: 'Runway-holding position, pattern A',
    set: { mode: 'taxi', at: ['H1', 70], view: 'line', hold: 'H1', v: 6, clr: ['HXW'] }, labels: ['Solid lines', 'Dashed lines'],
    b: `<p>Four yellow lines across the taxiway: the two <b>solid lines</b> are on your side, the two <b>dashed lines</b> on the runway side.</p>
<ul><li>Solid lines on your side: <b>stop</b>, unless you are cleared to enter or cross.</li><li>Dashed lines on your side: you come from the runway, keep going.</li><li>No part of the aircraft may be beyond the line. Here the line is 90 m from the runway centreline.</li><li>About 45 m before the line the taxiway centreline gets dashed lines on both sides (enhanced centreline).</li></ul>`,
    acts: [['view:line', 'Holding side'], ['view:back', 'Runway side'], ['view:cockpit', 'Cockpit'], ['prot:1', 'Show the protected area'], ['prot:0', 'Hide it']],
    x: 'Pattern A: two solid + two dashed yellow lines, solid on the holding side. Runway code 4, CAT I: at least 90 m from the centreline.',
    q: { q: 'Two solid lines are nearest to you, two dashed lines behind them. You have no clearance to enter the runway. What do you do?', a: ['Hold before the solid lines', 'Hold between the solid and the dashed lines', 'Continue, the dashed lines are the limit', 'Continue to the runway edge'], c: 0, why: 'The solid lines are on the holding side: stop before them.' } },
  { t: 'Low visibility: hold further back', s: 'Pattern B and the ILS',
    set: { mode: 'taxi', at: ['H1C', 60], view: 'line', hold: 'H1C', v: 5, clr: ['HXW'], tod: 'lvp', greens: true }, labels: ['CAT II/III holding position'],
    b: `<p>Fog, RVR about 400 m: <b>low visibility procedures</b> are in force. Now you hold at the first position, the yellow "ladder" (<b>pattern B</b>) with the red CAT II/III sign.</p>
<ul><li>An aircraft close to the runway disturbs the ILS signal. That is why the CAT II/III position is further back.</li><li>In good weather you taxi past it to pattern A.</li><li>The holding position nearest to the runway always has pattern A.</li></ul>`,
    acts: [['tod:lvp', 'Fog'], ['tod:day', 'Clear day'], ['view:line', 'The ladder'], ['sign:A1cl', 'The sign'], ['view:cockpit', 'Cockpit']],
    x: 'With several holding positions, the one nearest to the runway has pattern A, the ones further away pattern B. CAT II/III positions protect the ILS critical and sensitive areas.',
    q: { q: 'Why is the CAT II/III holding position further from the runway?', a: ['To protect the ILS signal and the obstacle-free zone', 'Because braking is poor in fog', 'To leave room for the fire brigade', 'So the tower can see the aircraft'], c: 0, why: 'Aircraft too close to the runway can disturb the localizer and glide path signals.' } },
  { t: 'Stop bars and guard lights', s: 'Never cross a red stop bar',
    set: { mode: 'taxi', at: ['H1', 60], view: 'line', hold: 'H1', v: 5, clr: ['HXW'], tod: 'night', greens: true }, labels: ['Stop bar', 'Runway guard lights'],
    b: `<p>A row of red lights across the taxiway is a <b>stop bar</b>. While it is lit you stop, even if you hear a clearance. The yellow lights flashing in pairs at the sides are <b>runway guard lights</b>: a runway is ahead.</p>
<ul><li>You need both: the stop bar off <b>and</b> the clearance by voice.</li><li>When the bar goes off, green lights lead you onto the runway.</li><li>If voice and lights disagree, hold and ask.</li></ul>`,
    acts: [['clr:H1', 'Clear to line up'], ['clr:-H1', 'Stop bar on'], ['view:cockpit', 'Cockpit'], ['view:back', 'Runway side'], ['go:8', 'Taxi'], ['again', 'Start again']],
    x: 'SERA.3210: stop and hold at all lit stop bars. Proceed only when the lights are switched off and you have a clearance.',
    q: { q: 'Tower clears you to cross, but the stop bar stays lit. You…', a: ['hold and ask the controller', 'cross, because voice has priority', 'cross at walking speed', 'cross if the runway looks free'], c: 0, why: 'Never cross a lit stop bar. The controller must switch it off or give a contingency procedure.' } },
  { t: 'Follow the greens', s: 'Taxiway lights at night',
    set: { mode: 'taxi', at: ['I1', 45], view: 'cockpit', v: 12, clr: [], tod: 'night', greens: true, stop: ['HXW', 200] }, labels: [],
    b: `<p>Taxiway <b>centreline lights are green</b>, <b>edge lights are blue</b>. At some airports only the greens on your cleared route are lit: follow them to the clearance limit.</p>
<ul><li>On a runway exit the centreline alternates green and yellow until you are clear of the runway and the ILS area.</li><li>Three steady yellow lights across the centre: intermediate holding position.</li><li>Follow the greens, but still compare signs and chart.</li></ul>`,
    acts: [['greens:1', 'Only my route'], ['greens:0', 'All greens'], ['view:cockpit', 'Cockpit'], ['view:chase', 'Behind'], ['view:above', 'From above'], ['again', 'Start again']],
    x: 'Taxiway: green centreline, blue edges. Exit taxiway: alternating green and yellow. Stop bar: red. Intermediate holding position: three steady yellow lights.',
    q: { q: 'What do alternating green and yellow centreline lights mean?', a: ['You are still near the runway or in the ILS area', 'The taxiway is closed ahead', 'You are on the apron', 'Hold for crossing traffic'], c: 0, why: 'They mark the exit taxiway up to the edge of the ILS critical or sensitive area, or the lower edge of the transitional surface.' } },

  { g: 'Crossing and lining up' },
  { t: 'Crossing a runway', s: 'A Dash 8 takes off in front of you',
    set: { mode: 'taxi', at: ['HXW', 40], view: 'cross', v: 5, clr: [], traffic: ['dash33'] }, labels: ['Dash 8'],
    b: `<p>You hold short of runway 15-33. A <b>Dash 8</b> takes off on runway 33. Without the hold you would be in its way.</p>
<ul><li>Clearance: "Cross runway 33, report runway vacated."</li><li>Look left and right, strobes on, cross without stopping.</li><li>Then report "runway 33 vacated".</li></ul>`,
    acts: [['again', 'Take-off again'], ['clr:HXW', 'Cleared to cross'], ['view:cockpit', 'Cockpit'], ['view:cross', 'From the side']],
    x: 'Crossing needs an explicit clearance with the runway designator. Switch the strobes on when you enter or cross a runway.',
    q: { q: 'Which read-back is correct?', a: ['"Crossing runway 33, wilco, Alpina 543"', '"Roger, crossing"', '"Alpina 543"', '"OK, runway is free"'], c: 0, why: 'The runway designator and the callsign belong in the read-back.' } },
  { t: 'Who gives way?', s: 'The one on your right goes first',
    set: { mode: 'taxi', at: ['I1', 75], view: 'give', v: 8, clr: [], traffic: ['give', { v: 9, s0: 190 }], stop: ['I1', 3] }, labels: ['Dash 8', 'Alpina 543'],
    b: `<p>You come up N1. A <b>Dash 8</b> taxies on A from your <b>right</b>. You give way and stop at the intermediate holding position, a single dashed line.</p>
<ul><li><b>Converging:</b> the one who has the other on its right gives way.</li><li><b>Head-on:</b> both stop or turn right.</li><li><b>Overtaking:</b> the aircraft being overtaken has right of way.</li><li>ATC instructions come first. Vehicles give way to aircraft.</li></ul>`,
    acts: [['again', 'Again'], ['go:8', 'Now taxi on'], ['view:give', 'From above'], ['view:cockpit', 'Cockpit']],
    x: 'SERA.3210(d): converging: give way to the right. Head-on: stop or turn right. The overtaken aircraft has right of way.',
    q: { q: 'Another aircraft approaches on a converging taxiway from your left. Who gives way?', a: ['The other one, it has you on its right', 'You, it is on your left', 'Both stop', 'The smaller one'], c: 0, why: 'The aircraft that has the other on its right gives way. Still watch and be ready to stop.' } },
  { t: 'Behind the landing A321', s: 'The conditional clearance',
    set: { mode: 'taxi', at: ['H1', 14], view: 'lineup', v: 5, clr: ['HXW', 'H1'], cond: true, traffic: ['land', { d0: 2100 }], auto: true, waitLand: true, stop: ['H1', -190] }, labels: ['Landing A321'],
    b: `<p>"Behind the landing A321, line up and wait runway 27, behind." The condition is the <b>landing A321</b>. You move only after it has passed you.</p>
<ul><li>Both pilots must see and identify the traffic first.</li><li>Read back the condition: "Behind the landing A321, line up and wait runway 27, behind."</li><li>On the runway: strobes on, compare runway number and heading 270° with the clearance.</li><li>"Line up and wait" is not a take-off clearance.</li></ul>`,
    acts: [['again', 'Landing again'], ['view:lineup', 'From the side'], ['view:cockpit', 'Cockpit'], ['view:above', 'From above']],
    x: 'A conditional clearance has: callsign, condition, clearance, repeat of the condition. The word "take-off" is used only in or to cancel the take-off clearance; before that it is "departure".',
    q: { q: 'What does "line up and wait" allow?', a: ['Enter the runway and stop, no take-off', 'Enter the runway and take off', 'Taxi to the holding position only', 'Cross the runway'], c: 0, why: 'You need a separate take-off clearance.' } },

  { g: 'Runway incursion' },
  { t: 'What is a runway incursion?', s: 'Aircraft, vehicle or person',
    set: { mode: 'sev', sev: 'D', view: 'sevside', prot: true }, labels: ['Protected area', 'Alpina 543'],
    b: `<p>Any <b>incorrect presence</b> of an aircraft, vehicle or person on the <b>protected area</b> of a runway is a runway incursion. Here the nose is a few metres beyond the line at B. Nobody is near, but it counts.</p>
<ul><li>The red area is protected. It starts at the holding position, not at the runway edge.</li><li>Typical causes: wrong turn, misheard clearance, missed read-back error, work in the cockpit while taxiing, low visibility.</li></ul>`,
    acts: [['sev:D', 'A few metres over'], ['car:1', 'A vehicle'], ['view:sevside', 'From the side'], ['view:above', 'From above']],
    x: 'ICAO: any occurrence at an aerodrome involving the incorrect presence of an aircraft, vehicle or person on the protected area of a surface designated for the landing and take-off of aircraft.',
    q: { q: 'Which of these is a runway incursion?', a: ['A car on the runway without a clearance, no traffic near', 'A burst tyre on the taxiway', 'A go-around because of fog', 'An aircraft leaving the paved surface'], c: 0, why: 'A vehicle counts, and traffic does not have to be near. Leaving the runway surface is a runway excursion.' } },
  { t: 'Severity A to E', s: 'How close was it?',
    set: { mode: 'sev', sev: 'A', view: 'sevside', prot: true }, labels: ['Landing A321', 'Alpina 543'],
    b: `<p>You are beyond the line at B while an A321 comes in to land. ICAO rates how close it was.</p>
<ul><li><b>A:</b> serious incident, collision narrowly avoided.</li><li><b>B:</b> significant potential for collision, a time-critical response was needed.</li><li><b>C:</b> ample time or distance to avoid a collision.</li><li><b>D:</b> wrong presence, no immediate safety consequences.</li><li><b>E:</b> not enough information to decide.</li></ul>`,
    acts: [['sev:A', 'A'], ['sev:B', 'B'], ['sev:C', 'C'], ['sev:D', 'D'], ['view:sevside', 'From the side'], ['view:cockpit', 'Cockpit']],
    x: 'A is the most severe, D the least severe, E means insufficient or conflicting information (ICAO Doc 9870).',
    q: { q: 'A landing aircraft goes around 3 NM out because an aircraft stands on the runway. Nobody had to act in a hurry. Which category fits?', a: ['C', 'A', 'B', 'E'], c: 0, why: 'There was ample time and distance to avoid a collision.' } },
  { t: 'The wrong turn at HS 1', s: 'Straight on instead of right',
    set: { mode: 'taxi', nodes: ['T2', 'T1', 'J1', 'RB', 'RC'], at: ['HB', 150], view: 'cockpit', v: 12, clr: [], hot: true, traffic: ['land', { d0: 3600 }], stop: ['HB', 24] }, labels: ['HS 1'],
    b: `<p>The clearance said: right on A. The crew missed the turn and rolls into B. The last defences: the red sign, the painted 09-27, the solid lines, the stop bar.</p>
<ul><li>Unsure where you are? <b>Stop, tell ATC</b>, ask for help.</li><li>If you may be on a runway: <b>leave it at once</b>, then call.</li><li>Do not turn around on your own.</li></ul>`,
    acts: [['again', 'Wrong turn again'], ['view:cockpit', 'Cockpit'], ['view:chase', 'Behind'], ['view:hs1', 'From above'], ['tod:lvp', 'In fog'], ['tod:day', 'Clear day']],
    x: 'Lost on the ground: stop, inform ATC. On a runway by mistake: vacate immediately and inform ATC.',
    q: { q: 'In fog you suddenly see white lights along your centreline and touchdown markings. What now?', a: ['Vacate the runway at once and tell ATC', 'Stop and study the chart', 'Turn on the strobes and wait', 'Continue to the next sign'], c: 0, why: 'White centreline lights mean runway. Leave it first, then talk.' } },

  { g: 'Signals without radio' },
  { t: 'Light signals on the ground', s: 'Your radio is dead',
    set: { mode: 'gun', sig: 'gf', air: false, view: 'cockpit' }, labels: [],
    b: `<p>Without radio you watch the tower. It points a light at you, <b>steady</b> or <b>flashing</b>. Now: green flashes, cleared to taxi.</p>
<ul><li><b>Steady green:</b> cleared for take-off.</li><li><b>Green flashes:</b> cleared to taxi.</li><li><b>Steady red:</b> stop.</li><li><b>Red flashes:</b> taxi clear of the landing area in use.</li><li><b>White flashes:</b> return to the starting point.</li></ul>`,
    acts: [['sig:gs', 'Steady green'], ['sig:gf', 'Green flashes'], ['sig:rs', 'Steady red'], ['sig:rf', 'Red flashes'], ['sig:wf', 'White flashes'], ['ack', 'Acknowledge'], ['view:chase', 'Behind'], ['view:cockpit', 'Cockpit']],
    x: 'On the ground you acknowledge by day by moving ailerons or rudder, by night by flashing the landing lights twice.',
    q: { q: 'On the ground you see red flashes from the tower. They mean…', a: ['taxi clear of the landing area in use', 'stop', 'return to the starting point', 'aerodrome unsafe'], c: 0, why: 'Steady red is stop. Red flashes: clear the landing area.' } },
  { t: 'Light signals in flight', s: 'Same colours, other meaning',
    set: { mode: 'gun', sig: 'gs', air: true, view: 'cockpit' }, labels: [],
    b: `<p>On final 27 with a dead radio. The tower shows <b>steady green</b>: cleared to land.</p>
<ul><li><b>Steady green:</b> cleared to land.</li><li><b>Green flashes:</b> return for landing.</li><li><b>Steady red:</b> give way to other aircraft and continue circling.</li><li><b>Red flashes:</b> aerodrome unsafe, do not land.</li><li><b>White flashes:</b> land here and proceed to the apron.</li><li><b>Red flare:</b> do not land for the time being, whatever was said before.</li></ul>`,
    acts: [['sig:gs', 'Steady green'], ['sig:gf', 'Green flashes'], ['sig:rs', 'Steady red'], ['sig:rf', 'Red flashes'], ['sig:wf', 'White flashes'], ['sig:py', 'Red flare'], ['ack', 'Acknowledge'], ['view:chase', 'Behind']],
    x: 'In flight you acknowledge by day by rocking the wings (not on base and final), by night by flashing the landing lights twice. Green flashes: the landing clearance follows later.',
    q: { q: 'In flight you see green flashes from the tower. They mean…', a: ['return for landing', 'cleared to land', 'continue circling', 'land and proceed to the apron'], c: 0, why: 'Steady green is the landing clearance. Green flashes: come back for landing, the clearance follows.' } },
  { t: 'The marshaller', s: 'Hands and wands at the stand',
    set: { mode: 'stand', marsh: 'ahead', view: 'man' }, labels: [],
    b: `<p>At the stand a marshaller guides you in. They stand on the left side ahead of the aircraft, where the captain sees them best.</p>
<ul><li>Turn signals are given from the pilot's point of view: the arm that points shows the way.</li><li>Arms slowly crossing above the head: normal stop. Abruptly: emergency stop.</li><li>If you lose sight of the marshaller, stop.</li></ul>`,
    acts: [['marsh:gate', 'Identify gate'], ['marsh:ahead', 'Straight ahead'], ['marsh:left', 'Turn left'], ['marsh:right', 'Turn right'], ['marsh:slow', 'Slow down'], ['marsh:stop', 'Normal stop'], ['marsh:estop', 'Emergency stop'], ['marsh:brakes', 'Set brakes'], ['marsh:chocks', 'Chocks inserted'], ['marsh:cut', 'Cut engines'], ['view:cockpit', 'Cockpit'], ['view:man', 'Close up']],
    x: 'Set brakes: open hand closes to a fist. Brakes released: fist opens. Chocks inserted: wands jab inwards. Cut engines: wand across the throat.',
    q: { q: 'The marshaller raises an open hand above shoulder height and closes it to a fist. What does it mean?', a: ['Set brakes', 'Release brakes', 'Stop', 'Cut engines'], c: 0, why: 'Open palm to fist: set brakes. Fist to open palm: release brakes.' } },
];

/* ---------- Lektion einstellen ---------- */
let LES = null, curSet = null;
function applySet(q, keepView) {
  curSet = q; quizOff();
  Object.assign(S, { free: false, auto: true, inc: null, cond: !!q.cond, waitLand: !!q.waitLand, clr: new Set(q.clr || []), stop: null, turn: null, to: false, done: false, conf: false, goal: null, barsOff: false, greens: !!q.greens, focus: q.focus || null, holdV: q.hold || 'H1', route: !!q.route, hot: !!q.hot, track: !!q.track, tail: !!q.tail, play: true, v: 0, vt: 0, ack: -9, mode: q.mode });
  G.ask = null; PROT.visible = !!q.prot; if (q.tod) S.tod = q.tod; else if (S.todOwn === false) S.tod = isDark() ? 'night' : 'day'; else S.tod = S.todOwn;
  applyTheme(); setTraffic(null);
  if (q.mode === 'taxi') {
    setPath(q.nodes || STD); const all = X.holdsOn(PATH), sOf = ([id, d]) => { const h = all.find(o => o.h.id === id); return h ? h.s - d : 0; };
    S.s = Math.max(0, q.at ? sOf(q.at) : q.s || 0); if (q.stop) S.stop = sOf(q.stop); S.vt = (q.v || 0) * KT; S.v = Math.min(S.vt, X.vMax(PATH, S.s, autoStopAt()));
    if (!q.hold) { const h = nextHold(); if (h) S.holdV = h.h.id; }
    if (q.traffic) setTraffic(...q.traffic);
  } else if (q.mode === 'push') { S.s = pushPath.len - 1; S.v = 0; }
  else if (q.mode === 'stand') { S.s = pushPath.len - 50; S.marsh = q.marsh; }
  else if (q.mode === 'gun') { S.sig = q.sig; S.air = !!q.air; }
  else if (q.mode === 'sev') setSev(q.sev);
  wayDirty = true; TRK.reset(); stepWorld(0);
  buildViews(); if (!keepView) go(q.view); changed(); syncUi();
}
function setSev(k) { S.sev = k; if (k === 'D' || k === 'E') setTraffic(null); else setTraffic('land', { A: { d0: 700, ga: null }, B: { d0: 1700, ga: 420 }, C: { d0: 5200, ga: 3800 } }[k]); }
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'rollen', open: k => applySet(LESSONS.filter(l => !l.g)[k].set), act, isActive: lesActive }); }
// Knöpfe: «again», «view:…», «sign:id», «tod:…», «go:kt», «clr:id» («clr:-id» nimmt zurück), «greens:0|1», «prot:0|1», «sig:…», «ack», «marsh:…», «sev:…», «car:1», «tab:…»
function act(c) {
  const i = c.indexOf(':'), k = i < 0 ? c : c.slice(0, i), v = i < 0 ? '' : c.slice(i + 1), n = +v;
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'again') { if (curSet) { const tod = S.tod, vw = S.view, g = S.greens; applySet(curSet, true); S.greens = g; S.tod = tod; applyTheme(); wayDirty = true; go(VIEWS[S.mode].some(q => q[0] === vw) || vw === curSet.view ? vw : curSet.view); } return; }
  if (k === 'view') { go(v); return; }
  if (k === 'sign') { S.focus = v; go('sign'); }
  else if (k === 'tod') setTod(v);
  else if (k === 'go') { if (S.traffic === 'give') S.tt = Math.max(S.tt, 38); S.vt = n * KT; S.stop = null; S.waitLand = false; S.play = true; }
  else if (k === 'clr') { if (v[0] === '-') { S.clr.delete(v.slice(1)); if (S.s > (HLD.find(o => o.h.id === v.slice(1)) || { s: 1e9 }).s - 2) act('again'); } else { S.clr.add(v); S.stop = null; if (v === 'HXW') { S.vt = 10 * KT; if (!dashGone()) S.tt = 35; } } S.play = true; wayDirty = true; }
  else if (k === 'greens') { S.greens = !!n; wayDirty = true; }
  else if (k === 'prot') PROT.visible = !!n;
  else if (k === 'sig') { S.sig = v; S.ack = -9; S.play = true; }
  else if (k === 'ack') { S.ack = S.t; S.play = true; if (S.view === 'cockpit') go('chase'); }
  else if (k === 'marsh') { S.marsh = v; S.play = true; if (v === 'ahead' || v === 'gate' || v === 'slow') { if (S.s > pushPath.len - 8) { S.s = pushPath.len - 48; S.v = 0; } } }
  else if (k === 'sev') setSev(v);
  else if (k === 'car') { S.sev = 'D'; setTraffic('car'); go('car'); }
  changed(); syncUi();
}
function lesActive(c) {
  const i = c.indexOf(':'), k = i < 0 ? c : c.slice(0, i), v = i < 0 ? '' : c.slice(i + 1), n = +v;
  if (k === 'view') return S.view === v; if (k === 'sign') return S.view === 'sign' && S.focus === v; if (k === 'tod') return S.tod === v;
  if (k === 'go') return S.vt > 0 && S.stop === null; if (k === 'clr') return v[0] === '-' ? !S.clr.has(v.slice(1)) : S.clr.has(v);
  if (k === 'greens') return S.greens === !!n; if (k === 'prot') return PROT.visible === !!n; if (k === 'sig') return S.sig === v; if (k === 'ack') return S.t - S.ack < 4;
  if (k === 'marsh') return S.marsh === v; if (k === 'sev') return S.sev === v && S.traffic !== 'car'; if (k === 'car') return S.traffic === 'car';
  return false;
}
