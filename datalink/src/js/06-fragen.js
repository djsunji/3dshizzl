// Fragen der Übung: [Thema, Frage, [richtig, falsch, falsch, falsch], Begründung], dazu gerechnete Fragen. Ohne Browser prüfbar.
const QBANK = [
  ['acars', 'ACARS stands for…', ['Aircraft Communications Addressing and Reporting System', 'Automatic Clearance and Route System', 'Air Carrier Radar Service', 'Airborne Collision Reporting System'], 'ACARS has sent short digital messages between aircraft and airline since 1978.'],
  ['acars', 'Which times does an OOOI report contain?', ['Out, off, on, in', 'Open, operate, observe, inform', 'Overhead, outbound, on track, inbound', 'Oil, oxygen, outflow, ignition'], 'Leaving the gate, lift-off, touchdown and arrival at the gate.'],
  ['acars', 'Which of these is an AOC message?', ['Engine report to maintenance', 'Climb clearance', 'Departure clearance', 'Next data authority'], 'AOC: Aeronautical Operational Control, traffic with the airline.'],
  ['acars', 'What is an advantage of D-ATIS?', ['It can be read far outside VHF range', 'It replaces the TAF', 'It is spoken more slowly', 'It is sent by the transponder'], 'D-ATIS comes as text over the data link, for any aerodrome that offers it.'],
  ['acars', 'What is a DCL?', ['A departure clearance as text', 'A list of deferred defects', 'A direct clearance by voice', 'A digital chart'], 'Departure Clearance over data link. The crew must accept it in time.'],
  ['link', 'Bit rate of VDL Mode 2?', ['31,500 bit/s', '2,400 bit/s', '300 bit/s', '10 Mbit/s'], 'VHF ACARS has 2,400 bit/s, VDL Mode 2 31,500 bit/s.'],
  ['link', 'Which data link covers both poles?', ['Iridium and HFDL', 'Geostationary satellites', 'VDL Mode 2', 'VHF ACARS'], 'Geostationary satellites are too low on the horizon beyond about 80° latitude.'],
  ['link', 'What does an aircraft do before it sends on a shared VHF data channel?', ['It listens whether the channel is free', 'It asks the controller', 'It changes to 121.5 MHz', 'It switches the transponder off'], 'CSMA: Carrier Sense Multiple Access, listen before you send.'],
  ['link', 'Who chooses between VHF, SATCOM and HF for a CPDLC message?', ['The avionics, automatically', 'The controller', 'The pilot, for every message', 'The airline by telephone'], 'The computer on board uses the best link available, typically VHF first.'],
  ['link', 'Which way does ATN B1 CPDLC in Europe use?', ['VDL Mode 2', 'HF data link', 'Iridium', 'The Mode S transponder'], 'ATN B1 runs over VDL Mode 2. FANS 1/A can use VHF, SATCOM and HF.'],
  ['link', 'Height of a geostationary satellite above the equator?', ['About 35,800 km', 'About 780 km', 'About 20,200 km', 'About 3,500 km'], '780 km is Iridium, 20,200 km is GPS.'],
  ['conn', 'Who opens the CPDLC connection after a valid logon?', ['The ground system', 'The pilot monitoring', 'The airline', 'The satellite operator'], 'The logon only introduces the aircraft. The connection request comes from the ground.'],
  ['conn', 'Which entry must match the flight plan exactly?', ['The flight identification', 'The cost index', 'The QNH', 'The captain’s name'], 'Otherwise the ground cannot find the flight plan and rejects the logon.'],
  ['conn', 'What does NEXT DATA AUTHORITY mean?', ['The next centre may set up an inactive connection', 'The next centre may already give clearances', 'The connection ends at once', 'The crew must change the squawk'], 'Clearances still come from the current data authority until END SERVICE.'],
  ['conn', 'Which message ends the CPDLC connection with a centre?', ['END SERVICE', 'MONITOR', 'STANDBY', 'ROGER'], 'With END SERVICE the connection closes and the next one becomes active.'],
  ['conn', 'A centre that is not the current data authority sends a clearance. What happens?', ['The avionics rejects it', 'It is flown', 'Both centres must be answered', 'It is shown as advice'], 'The aircraft answers NOT CURRENT DATA AUTHORITY.'],
  ['conn', 'Uplink MONITOR 132.600. What do you do?', ['Change the frequency and listen', 'Change the frequency and call', 'Stay on the frequency', 'Send a position report'], 'MONITOR: no call. CONTACT: call.'],
  ['conn', 'First logon to an oceanic centre?', ['15 to 45 minutes before the boundary', '2 hours before', 'At the boundary', 'After the first HF contact'], 'North Atlantic guidance: 15 to 45 minutes. In Europe 10 to 30 minutes.'],
  ['msg', 'Answer to CLIMB TO AND MAINTAIN FL370, if you can comply?', ['WILCO', 'ROGER', 'AFFIRM', 'STANDBY'], 'Instructions are answered with WILCO or UNABLE.'],
  ['msg', 'Answer to CAN YOU ACCEPT FL390 AT 30W?', ['AFFIRM or NEGATIVE', 'WILCO or UNABLE', 'ROGER only', 'No answer'], 'It is a question. AFFIRM does not allow you to climb.'],
  ['msg', 'Answer to EXPECT FL370?', ['ROGER', 'WILCO', 'AFFIRM', 'NEGATIVE'], 'EXPECT is information for planning, no clearance.'],
  ['msg', 'What does STANDBY to an uplink mean?', ['We are looking at it, an answer follows', 'We comply later', 'We cannot comply', 'The message is deleted'], 'The dialogue stays open and still needs a final answer.'],
  ['msg', 'One of three clearances in an uplink is not possible. Answer?', ['UNABLE for the whole message', 'WILCO for two of them', 'ROGER', 'AFFIRM'], 'There is one answer for the complete message.'],
  ['msg', 'AT 40W DESCEND TO AND MAINTAIN FL330. When does the descent begin?', ['At 40° W', 'At once', 'So that FL330 is reached at 40° W', 'At pilot’s discretion'], 'AT: from there. BY: finished until there.'],
  ['msg', 'How many requests belong in one downlink?', ['One', 'Up to five', 'As many as fit', 'Two or more, to save time'], 'The controller can then answer each request separately.'],
  ['msg', 'How should the two pilots read an uplink?', ['Silently and separately, then compare', 'One reads aloud, the other nods', 'Only the captain reads it', 'After sending WILCO'], 'Independent reading finds errors such as an overlooked AT.'],
  ['time', 'ATN B1 in Europe: time for the crew to answer?', ['100 s', '40 s', '240 s', '5 min'], 'Then the dialogue closes and must be solved by voice.'],
  ['time', 'What does RCP 240 mean?', ['Complete exchange within 240 s', 'Report every 240 s', '240 NM radio range', '240 bit/s'], 'Required Communication Performance: 240 s in 99.9 %, 210 s in 95 % of cases.'],
  ['time', 'A traffic conflict in 40 seconds. How does the controller warn?', ['By voice', 'By CPDLC', 'By ACARS', 'By NOTAM'], 'CPDLC is not for time-critical messages.'],
  ['time', 'A clearance arrives as a delayed uplink. What do you do?', ['Do not comply, ask by voice', 'Comply', 'Answer ROGER', 'Wait 300 s, then comply'], 'It could be out of date.'],
  ['time', 'CPDLC fails, voice works. What do you do?', ['Report CPDLC FAILURE by voice', 'Squawk 7600', 'Squawk 7500', 'Return'], '7600 is for the loss of voice communication.'],
  ['rule', 'CPDLC in European airspace is required…', ['above FL285', 'above FL195', 'above FL100', 'above FL410'], 'EU rule for IFR flights above FL285, with exceptions.'],
  ['rule', 'North Atlantic data link airspace?', ['FL290 to FL410', 'FL195 to FL285', 'FL330 to FL350', 'All levels'], 'FANS 1/A CPDLC and ADS-C are required from FL290 to FL410.'],
  ['rule', 'Which equipment does the North Atlantic data link mandate ask for?', ['FANS 1/A CPDLC and ADS-C', 'ATN B1', 'ADS-B Out only', 'ACARS weather'], 'ATN B1 is the European continental system.'],
  ['rule', 'Where in the flight plan do the CPDLC codes J1 to J7 stand?', ['Item 10a', 'Item 15', 'Item 9', 'Item 19'], 'Item 10a: communication, navigation and approach equipment.'],
  ['rule', 'J1 in the flight plan means…', ['CPDLC ATN, VDL Mode 2', 'CPDLC FANS 1/A, HFDL', 'ADS-C', 'SELCAL'], 'J2 is FANS 1/A over HFDL, J5 over Inmarsat, J7 over Iridium.'],
];
const pick4 = (r, wrong) => [...wrong].sort(() => r() - 0.5).slice(0, 3), rint = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const CALC = [
  r => { const n = [220, 440, 880][rint(r, 0, 2)], v = blockS(n, 2400); return { q: `How long does a VHF ACARS radio (2,400 bit/s) need for ${n} characters of 8 bits, without waiting?`, a: [v.toFixed(1) + ' s', (v / 8).toFixed(1) + ' s', (v * 4).toFixed(1) + ' s', (v * 13).toFixed(1) + ' s'], why: `${n} × 8 = ${n * 8} bits. ${n * 8} ÷ 2,400 = ${v.toFixed(1)} s.` }; },
  r => { const f = [250, 310, 360, 400][rint(r, 0, 3)], v = 1.23 * Math.sqrt(f * 100); const R = x => 'About ' + Math.round(x) + ' NM'; return { q: `Theoretical range of a VHF data link at FL${f}, antenna of the station at sea level?`, a: [R(v), R(v * 0.6), R(v * 1.5), R(v * 2.1)], why: `1.23 × √${(f * 100).toLocaleString('en-US')} ≈ ${Math.round(v)} NM.` }; },
  r => { const u = rint(r, 8, 25), c = rint(r, 3, 12) * 15, d = rint(r, 8, 25), v = u + c + d + 15, o = v <= 210; return { q: `Controller writes 15 s, uplink ${u} s, crew ${c} s, downlink ${d} s. How long is the exchange, and is it within 210 s?`, a: [`${v} s, ${o ? 'yes' : 'no'}`, `${v} s, ${o ? 'no' : 'yes'}`, `${v - 15} s, ${o ? 'no' : 'yes'}`, `${v + 60} s, ${v + 60 <= 210 ? 'yes' : 'no'}`], why: `15 + ${u} + ${c} + ${d} = ${v} s. RCP 240 asks for 210 s in 95 % and 240 s in 99.9 % of cases.` }; },
  r => { const g = rint(r, 42, 50) * 10, t = rint(r, 2, 6) * 30, v = g * t / 3600; const R = x => x.toFixed(1) + ' NM'; return { q: `Ground speed ${g} kt. How far do you fly while an answer needs ${t} s?`, a: [R(v), R(v / 2), R(v * 2), R(v * 3)], why: `${g} × ${t} ÷ 3,600 = ${v.toFixed(1)} NM.` }; },
];
function makeQuestion(r, type, last) {
  for (let g = 0; g < 40; g++) {
    let q; if (type === 'calc' || !type && r() < 0.15) { const c = CALC[rint(r, 0, CALC.length - 1)](r); q = { type: 'calc', q: c.q, R: c.a[0], W: c.a.slice(1), why: c.why }; } else { const L = QBANK.filter(b => !type || b[0] === type), b = L[rint(r, 0, L.length - 1)]; q = { type: b[0], q: b[1], R: b[2][0], W: b[2].slice(1), why: b[3] }; }
    if (q.q === last && g < 39) continue; const a = [q.R, ...pick4(r, q.W)]; for (let i = 3; i > 0; i--) { const j = rint(r, 0, i); [a[i], a[j]] = [a[j], a[i]]; } return { type: q.type, q: q.q, a, c: a.indexOf(q.R), why: q.why };
  }
}
if (typeof module !== 'undefined' && module.exports) module.exports = { QBANK, CALC, makeQuestion };
