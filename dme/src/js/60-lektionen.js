// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Flug, Startzeit, Station, Zeitlupe und Ansicht ein.
// Inhalt nach EASA-Lernzielen 062 Radio Navigation (DME) und ICAO Annex 10 Band I Kap. 3.5.
// Zahlen aus dem Modell stehen als <span data-v="…"> im Text und werden in lesAfter gefüllt.
const LESSONS = [
  { g: 'Time becomes distance' },
  { t: 'Question and answer', s: 'Secondary radar turned round',
    set: { nm: 10, ft: 9000, slow: 30000, aux: 'time', view: 'over' }, labels: ['A321neo', 'Waldau VOR/DME'],
    b: `<p>Time runs <b>30,000 times slower</b> here. The A321neo sends an <b>interrogation</b> (orange). It spreads at the speed of light. The ground station hears it, waits, and sends a <b>reply</b> (turquoise). The aircraft measures how long this takes.</p>
<ul><li>The aircraft asks and the ground answers. With the radar of ATC it is the other way round.</li><li>In real time one round takes <b><span data-v="round"></span></b>.</li><li>Fly closer or farther away and watch the time.</li></ul>`,
    acts: [['nm:5|ft:9000', '5 NM'], ['nm:10|ft:9000', '10 NM'], ['nm:17|ft:9000', '17 NM'], ['view:over', 'Overview'], ['view:side', 'Side'], ['view:pilot', 'Pilot']],
    x: 'DME is secondary radar: an interrogator in the aircraft and a transponder on the ground. It measures time and gives a distance, never a bearing.',
    q: { q: 'Which part of a DME system sends first?', a: ['The interrogator in the aircraft', 'The ground transponder', 'The VOR', 'The ATC radar'], c: 0, why: 'The aircraft asks, the station on the ground replies.' } },
  { t: 'From microseconds to miles', s: 'Take away 50, divide by 12.36',
    set: { nm: 8, ft: 7000, slow: 30000, aux: 'time', view: 'side' }, labels: ['A321neo', 'Waldau VOR/DME'],
    b: `<p>Light needs <b>12.36 µs</b> for one nautical mile there and back. The station also waits exactly <b>50 µs</b> before it replies. The receiver knows that and takes it away again.</p>
<ul><li>Measured now: <b><span data-v="us"></span></b>.</li><li>(<span data-v="us"></span> − 50) ÷ 12.36 = <b><span data-v="nm"></span></b>.</li><li>Why wait? Very close to the station the reply would otherwise arrive while the aircraft is still sending. Try 2 NM.</li></ul>`,
    acts: [['nm:2|ft:7000', '2 NM'], ['nm:8|ft:7000', '8 NM'], ['nm:14|ft:7000', '14 NM'], ['view:side', 'Side'], ['view:over', 'Overview']],
    x: 'Distance = (time − 50 µs) × speed of light ÷ 2. Forget the 50 µs and you are 4 NM wrong.',
    q: { q: 'An X channel reply arrives 297 µs after the interrogation. What is the slant range?', a: ['20 NM', '24 NM', '40 NM', '10 NM'], c: 0, why: '(297 − 50) ÷ 12.36 = 20 NM.' } },
  { t: 'Always two pulses', s: 'Why a pair',
    set: { nm: 9, ft: 8000, slow: 30000, aux: 'pair', view: 'over', m: 'X' }, labels: ['A321neo'],
    b: `<p>The air is full of other pulses. That is why DME sends <b>pairs</b>. The receiver only accepts two pulses with exactly the right spacing: <b>12 µs</b> on an X channel. A single pulse, however strong, does not count.</p>
<ul><li>Each pulse lasts 3.5 µs. In the picture that is about 1 km of radio wave, and the two pulses fly 3.6 km apart.</li><li>In the panel the grey pulses are strangers. Only turquoise pairs survive the decoder.</li><li><b>Y channels</b> use other spacings: 36 µs for the question and 30 µs for the answer. The two kinds do not disturb each other.</li></ul>`,
    acts: [['m:X', 'X channel'], ['m:Y', 'Y channel'], ['aux:pair', 'Decoder'], ['aux:time', 'Timeline'], ['view:over', 'Overview'], ['view:top', 'Map']],
    x: 'Pulse pairs keep out interference by single pulses. X: 12 and 12 µs. Y: 36 µs up, 30 µs down.',
    q: { q: 'What is the reason for using pulse pairs?', a: ['Single stray pulses are not taken for DME signals', 'The bearing can be measured too', 'The range is doubled', 'Two aircraft can be served at once'], c: 0, why: 'The decoder checks the spacing.' } },
  { g: 'The channel' },
  { t: 'Tune VHF, get UHF', s: 'Frequency pairing',
    set: { nm: 9, ft: 8000, f: 113.3, aux: 'chan', view: 'over' }, labels: ['A321neo', 'Waldau VOR/DME', 'ILS DME'],
    b: `<p>You tune <b><span data-v="vhf"></span> MHz</b> for the VOR or ILS. The DME follows by itself: this frequency is paired with channel <b><span data-v="ch"></span></b>. The DME itself works in the <b>UHF</b> band between 960 and 1,215 MHz.</p>
<ul><li>The aircraft asks on <b><span data-v="fq"></span></b>, the ground replies on <b><span data-v="fr"></span></b>.</li><li>There are always <b>63 MHz</b> between them. The aircraft can listen while it sends, and an echo of its own question comes back on the wrong frequency.</li><li>Frequencies ending in .05 belong to Y channels.</li></ul>`,
    acts: [['st:IWAL|f:109.5', '109.50 ILS'], ['st:WAL|f:113.3', '113.30 VOR'], ['st:WAL|f:113.35', '113.35 VOR'], ['st:WAL|f:117.9', '117.90 VOR']],
    x: 'DME: UHF, 960 to 1,215 MHz, 252 channels, 63 MHz between question and answer. The pilot selects it with the VHF frequency of VOR or ILS.',
    q: { q: 'What prevents an aircraft from taking a ground echo of its own interrogation for a reply?', a: ['The reply comes on a frequency 63 MHz away', 'The echo is always too weak', 'The reply is horizontally polarised', 'The echo comes before the interrogation'], c: 0, why: 'The receiver does not listen on its own transmitting frequency.' } },
  { t: 'Is it the right station?', s: 'Morse at 1,350 Hz',
    set: { nm: 9, ft: 8000, aux: 'id', view: 'over' }, labels: ['Waldau VOR/DME'],
    b: `<p>VOR and DME of Waldau share the same three letters: <b>WAL</b>. The VOR identifies itself about three times, then the DME once. That is <b>about every 40 seconds</b>.</p>
<ul><li>You can tell them apart by ear: the VOR sounds at 1,020 Hz, the DME higher at <b>1,350 Hz</b>.</li><li>Do you hear only one of the two? Then the other is not working, even if you still see a value for a moment.</li><li>During its identification the station does not reply. The aircraft bridges this gap with its memory.</li></ul>`,
    acts: [['snd:1020', '♪ VOR 1,020 Hz'], ['snd:1350', '♪ DME 1,350 Hz'], ['view:sta', 'Station'], ['view:over', 'Overview']],
    x: 'Hear only one code about every 40 seconds? Only the DME works. Some stations are paired but not at one place: check the chart.',
    q: { q: 'You tune a VOR/DME and hear only a high Morse code about every 40 seconds. What does it mean?', a: ['Only the DME is in service', 'Only the VOR is in service', 'Both work normally', 'You are too close to the station'], c: 0, why: 'The rare high code belongs to the DME. The VOR code is missing.' } },
  { t: 'One place, one fix', s: 'VOR/DME and VORTAC',
    set: { nm: 12, ft: 9000, brg: 50, vor: true, ring: true, view: 'top' }, labels: ['A321neo', 'Waldau VOR/DME'],
    b: `<p>The DME alone says: you are somewhere on this <b>circle</b> (light blue). The VOR adds the <b>radial</b> (green). Where the two cross, there you are. One station is enough for a position.</p>
<ul><li>Radial <b><span data-v="radial"></span></b>, distance <b><span data-v="nm"></span></b>.</li><li>Go to another bearing and see how the position moves along the circle.</li><li><b>TACAN</b> is the military system. Its distance part works like a DME. A <b>VORTAC</b> is a VOR and a TACAN at one place: civil aircraft use both parts.</li></ul>`,
    acts: [['brg:50|nm:12', 'North-east'], ['brg:120|nm:12', 'South-east'], ['brg:350|nm:8', 'North'], ['view:top', 'Map'], ['view:over', 'Overview'], ['view:sta', 'Station']],
    x: 'VOR/DME fix: bearing and distance (rho-theta). VORTAC: civil aircraft take the bearing from the VOR and the distance from the TACAN.',
    q: { q: 'Which information can a civil aircraft take from a VORTAC?', a: ['Bearing from the VOR and distance from the TACAN', 'Only the distance', 'Only the bearing', 'Bearing, distance and height'], c: 0, why: 'The distance part of TACAN works like a civil DME.' } },
  { g: 'Whose reply is it?' },
  { t: 'Everybody hears everything', s: 'Replies without an address',
    set: { nm: 11, ft: 9000, crowd: true, slow: 26000, aux: 'strobe', view: 'over' }, labels: ['A321neo'],
    b: `<p>Four aircraft ask the same station on the same frequency. The station answers <b>each</b> of them, but its replies go out in all directions. So you receive the answers to all the others too. And no reply says for whom it is.</p>
<ul><li>Orange and turquoise: your question and your reply. Grey: those of the others.</li><li>In the panel each line is one interrogation. Dots show when a reply came in, whoever it was for.</li><li>Can you already see which dots are yours?</li></ul>`,
    acts: [['crowd:1', 'With others'], ['crowd:0', 'Alone'], ['view:over', 'Overview'], ['view:top', 'Map'], ['view:side', 'Side']],
    x: 'All aircraft that use one station ask on the same frequency and receive all replies.',
    q: { q: 'What does a DME reply contain to show for which aircraft it is meant?', a: ['Nothing', 'The 24-bit address', 'The squawk', 'The registration'], c: 0, why: 'The replies are plain pulse pairs. The aircraft must find its own by timing.' } },
  { t: 'The trick with the rhythm', s: 'Jittered interrogations',
    set: { nm: 11, ft: 9000, aux: 'strobe', jit: true, view: 'side' }, labels: ['A321neo'],
    b: `<p>Every aircraft asks in its own <b>random rhythm</b>. After each question it writes down when replies come in. Its own replies always come after the <b>same time</b>, so the dots stand in a straight column. The replies for the others are scattered.</p>
<ul><li>Now all aircraft ask <b><span data-v="jit"></span></b>.</li><li>Tap <b>Fixed rhythm</b>: if everybody asked exactly 25 times per second, the strangers would form columns too. Which one would be yours?</li></ul>`,
    acts: [['jit:1', 'Random rhythm'], ['jit:0', 'Fixed rhythm'], ['nm:6|ft:9000', '6 NM'], ['nm:11|ft:9000', '11 NM'], ['nm:18|ft:9000', '18 NM']],
    x: 'Key words in the exam: random or jittered pulse repetition frequency (PRF), unique to each aircraft.',
    q: { q: 'Why does each DME interrogator vary the interval between its pulse pairs at random?', a: ['To recognise the replies to its own interrogations', 'To save power', 'To measure its ground speed', 'To avoid the 63 MHz difference'], c: 0, why: 'Only its own replies follow its rhythm with a constant delay.' } },
  { t: 'Search and track', s: '150, then about 25 per second',
    set: { nm: 14, ft: 9000, aux: 'strobe', srch: true, view: 'over' }, labels: ['A321neo', 'Waldau VOR/DME'],
    b: `<p>After tuning, the receiver does not know where to look. It moves a small time window, the <b>gate</b>, from zero outwards until it finds a column of replies. This is the <b>search</b>. Then it locks on and only follows small changes: <b>track</b>.</p>
<ul><li>Now: <b><span data-v="trk"></span></b>, <span data-v="prf"></span>.</li><li>In search it asks up to <b>150</b> times per second, in track about <b>25</b> times. That leaves room for others.</li><li>Many modern receivers need less than one second. Here the gate moves slowly.</li></ul>`,
    acts: [['srch:1|nm:14', 'Search again'], ['srch:1|nm:5', 'Station at 5 NM'], ['sta:0', 'Station off'], ['sta:1', 'Station on']],
    x: 'Search: high PRF, up to 150 pulse pairs per second. Track: low PRF, about 25 per second. While searching no valid distance is shown.',
    q: { q: 'When does a DME interrogator use its high pulse rate?', a: ['While it searches', 'While it tracks', 'Overhead the station', 'In memory mode'], c: 0, why: 'A high rate finds the own replies sooner. After lock-on the rate drops.' } },
  { t: 'Ten seconds of memory', s: 'When the reply is missing',
    set: { scn: 'pass', ft: 9000, from: ['go', 25], aux: 'strobe', view: 'chase' }, labels: ['A321neo'],
    b: `<p>In a turn a wing can hide the antenna, or the station sends its identification. The replies stop for a moment. The indicator does not drop out at once. It <b>keeps the value going</b> as if nothing had happened: memory.</p>
<ul><li>Switch the station off and watch the status: <b><span data-v="trk"></span></b>.</li><li>After about <b>10 seconds</b> the receiver gives up and starts to search again.</li><li>So a dead station can still show a distance for a while.</li></ul>`,
    acts: [['sta:0', 'Station off'], ['sta:1', 'Station on'], ['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: 'Memory bridges about 10 seconds. After that the interrogator goes back to search and the display shows a flag or dashes.',
    q: { q: 'The DME station fails. What do you see first?', a: ['The distance goes on for about 10 seconds', 'The display jumps to zero', 'The display shows the height', 'The VOR needle turns'], c: 0, why: 'The memory hides short gaps. A real failure shows only after that.' } },
  { t: 'The detour over the mountain', s: 'Echoes',
    set: { scn: 'still', nm: HID.nm, brg: HID.brg, ft: 9000, echo: true, aux: 'strobe', view: 'over' }, labels: ['A321neo', 'Reflecting slope'],
    b: `<p>The reply also hits a mountain side and arrives a second time by a <b>detour</b> (red). A detour is longer, so this echo always comes <b>later</b>. The receiver searches from zero outwards and finds the direct reply first.</p>
<ul><li>True slant range: <b><span data-v="slant"></span></b>. The display shows <b><span data-v="nm"></span></b>.</li><li>Tap <b>Behind the ridge</b>: now the terrain blocks the direct way. Only the echo is left and the reading is <b>too long</b>.</li></ul>`,
    acts: [['ft:9000|nm:' + HID.nm + '|srch:0', 'High: free view'], ['ft:' + HID.ft + '|nm:' + HID.nm + '|srch:1', 'Behind the ridge'], ['view:over', 'Overview'], ['view:side', 'Side']],
    x: 'A reflected reply always gives too much distance, never too little. Low flying in mountains is the typical case.',
    q: { q: 'A DME locks on to a reply reflected by a mountain. The indicated distance is …', a: ['too long', 'too short', 'correct', 'zero'], c: 0, why: 'The reflected way is always longer than the straight line.' } },
  { g: 'Slant range' },
  { t: 'The line through the air', s: 'Not the distance on the chart',
    set: { nm: 8, ft: 25000, brg: 70, tri: true, aux: 'err', view: 'side' }, labels: ['A321neo', 'Slant range', 'Over the ground', 'Height'],
    b: `<p>A DME measures the straight line to the station: the <b>slant range</b> (violet). On your chart you measure along the ground (green). The height (orange) makes the difference.</p>
<ul><li>Slant <b><span data-v="slant"></span></b>, ground <b><span data-v="ground"></span></b>, height <b><span data-v="hnm"></span></b>.</li><li>Pythagoras: ground² = slant² − height². One NM is 6,076 ft.</li><li>Fly away at the same height: the error becomes smaller and smaller.</li></ul>`,
    acts: [['nm:5|ft:25000', '5 NM'], ['nm:8|ft:25000', '8 NM'], ['nm:15|ft:25000', '15 NM'], ['ft:5000|nm:8', '5,000 ft'], ['ft:25000|nm:8', '25,000 ft'], ['view:side', 'Side']],
    x: 'Rule of thumb: you can neglect the error when you are at least 1 NM away per 1,000 ft of height. At FL250 that is 25 NM.',
    q: { q: 'The DME reads 10 NM. You are 36,500 ft above the station (6 NM). How far is it over the ground?', a: ['8 NM', '10 NM', '4 NM', '16 NM'], c: 0, why: '√(10² − 6²) = 8 NM.' } },
  { t: 'Overhead is never zero', s: 'The DME becomes a height meter',
    set: { scn: 'over', ft: 36000, from: ['go', 42], rate: 4, tri: true, aux: 'err', view: 'side' }, labels: ['A321neo', 'Waldau VOR/DME', 'Slant range'],
    b: `<p>The A321neo passes exactly over the station. The distance falls, but <b>not to zero</b>. Overhead the whole reading is height.</p>
<ul><li>Now the DME shows <b><span data-v="nm"></span></b>, the ground distance is <b><span data-v="ground"></span></b>.</li><li>At FL360 the smallest value is about <b>5.7 NM</b>, because the station itself stands 1,400 ft high.</li><li>A VOR loses its signal in the cone of confusion. The distance is usually still there, although some antennas are weak straight up.</li></ul>`,
    acts: [['ft:36000|from:go,42', 'FL360'], ['ft:18000|from:go,42', 'FL180'], ['ft:7500|from:go,42', '7,500 ft'], ['view:side', 'Side'], ['view:over', 'Overview'], ['view:chase', 'Behind']],
    x: 'Overhead: DME distance = height ÷ 6,076 ft. FL300 gives 4.9 NM, FL360 gives 5.9 NM above a station at sea level.',
    q: { q: 'You are overhead a DME at sea level at 24,000 ft. What does it show?', a: ['3.9 NM', '0 NM', '2.4 NM', '24 NM'], c: 0, why: '24,000 ÷ 6,076 ≈ 3.9 NM.' } },
  { t: 'A ground speed with a catch', s: 'Only straight to or from',
    set: { scn: 'pass', ft: 9000, from: ['go', 20], rate: 4, spd: true, aux: 'kt', view: 'top' }, labels: ['A321neo', 'Waldau VOR/DME', 'Ground speed', 'Seen by the DME'],
    b: `<p>The indicator also shows a speed. It only sees how fast the <b>slant range changes</b>. This flight passes 4 NM beside the station at 300 kt. The white arrow is the real movement, turquoise is the part <b>towards the station</b>.</p>
<ul><li>Display: <b><span data-v="kt"></span></b>. Ground speed: <span data-v="gs"></span>.</li><li>Abeam the station the distance does not change for a moment: the display falls to <b>zero</b>.</li><li>The time to the station (MIN) is wrong for the same reason.</li></ul>`,
    acts: [['scn:pass|from:go,20', 'Pass abeam'], ['scn:over|ft:9000|from:go,20', 'Straight over it'], ['view:top', 'Map'], ['view:over', 'Overview'], ['view:chase', 'Behind']],
    x: 'DME ground speed and time to station are right only on a track straight to or from the station and well away from it.',
    q: { q: 'The DME shows 180 kt, your real ground speed is 300 kt. What is the reason?', a: ['You are not flying straight to or from the station', 'The station is overloaded', 'You are too far away', 'The DME shows the airspeed'], c: 0, why: 'Only the part of the movement along the line to the station counts.' } },
  { t: 'Round the station', s: 'The DME arc',
    set: { scn: 'arc', ft: 6000, from: ['go', 30], rate: 6, ring: true, spd: true, aux: 'kt', view: 'top' }, labels: ['A321neo', 'Waldau VOR/DME'],
    b: `<p>On a <b>DME arc</b> you fly a circle round the station, here at 10 NM. The distance stays the same, so the DME speed is <b>about zero</b> although you fly at 210 kt.</p>
<ul><li>Distance: <b><span data-v="nm"></span></b>. DME speed: <b><span data-v="kt"></span></b>.</li><li>The station stays close to the wing tip. If the distance grows, turn towards it.</li><li>The published arc is a slant range. Low and at 10 NM the difference to the ground is tiny.</li></ul>`,
    acts: [['view:top', 'Map'], ['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: 'On an arc clockwise round the station the VOR needle points about 90° to the right. DME distance constant, DME speed near zero.',
    q: { q: 'What does the DME speed show on a perfect DME arc?', a: ['About zero', 'The ground speed', 'The true airspeed', 'Half the ground speed'], c: 0, why: 'The slant range does not change.' } },
  { t: 'Zero at the threshold', s: 'DME paired with an ILS',
    set: { scn: 'app', st: 'IWAL', f: 109.5, from: ['go', 60], rate: 2, zero: true, view: 'side' }, labels: ['A321neo', 'ILS DME', 'Threshold'],
    b: `<p>This DME stands beside the glide path mast, 300 m <b>behind</b> the threshold. The pilot wants to know the distance to the <b>threshold</b>. So the station waits 2 µs less before it answers. That moves the zero point.</p>
<ul><li>The display shows <b><span data-v="nm"></span></b>, to the threshold it is <b><span data-v="tothr"></span></b>.</li><li>Tap <b>Zero at the mast</b> to see what an unadjusted station would show: 0.16 NM more.</li><li>Height check on 3°: about 320 ft per NM.</li></ul>`,
    acts: [['zero:1', 'Zero at threshold'], ['zero:0', 'Zero at the mast'], ['from:go,30', '5 NM out'], ['from:go,135', 'Short final'], ['view:side', 'Side'], ['view:pilot', 'Pilot']],
    x: 'With an ILS the DME normally reads zero at the threshold or touchdown zone it serves. Some serve both ends of the runway. Always check the chart.',
    q: { q: 'How can a DME beside the glide path mast read zero at the threshold?', a: ['Its reply delay is made slightly shorter', 'It sends with less power', 'It uses a Y channel', 'The pilot sets a correction'], c: 0, why: 'A shorter delay makes the measured time, and so the distance, smaller.' } },
  { g: 'Reach and overload' },
  { t: 'Behind the horizon', s: 'Line of sight',
    set: { reg: true, los: true, rd: 150, rft: 35000, view: 'regs' }, labels: ['A321neo', 'Waldau VOR/DME', 'No signal here'],
    b: `<p>This is the real curve of the Earth for radio waves, with heights drawn eight times larger. UHF goes straight on. Below the white line the Earth itself is in the way (<b>red</b>).</p>
<ul><li>At <b><span data-v="rd"></span></b> you need at least <b><span data-v="need"></span></b>. You are at <b><span data-v="rft"></span></b>: <b><span data-v="see"></span></b>.</li><li>Range in NM = 1.23 × (√height of the station + √your height), both in ft.</li><li>The station stands 400 ft above its surroundings. That alone gives 25 NM.</li></ul>`,
    acts: [['rft:35000|rd:150', 'FL350'], ['rft:10000|rd:150', 'FL100'], ['rft:10000|rd:100', 'FL100, 100 NM'], ['rft:35000|rd:200', 'FL350, 200 NM'], ['view:regs', 'Side'], ['view:reg', 'Region']],
    x: 'DME is limited by line of sight and reaches about 200 NM at high level. Night and ionosphere play no part.',
    q: { q: 'How far away can you receive a DME at sea level at FL250?', a: ['About 195 NM', 'About 95 NM', 'About 25 NM', 'About 310 NM'], c: 0, why: '1.23 × √25,000 ≈ 194 NM.' } },
  { t: 'Too many questions', s: 'Beacon saturation',
    set: { reg: true, n: 60, aux: 'load', view: 'reg' }, labels: ['Waldau VOR/DME'],
    b: `<p>Every aircraft within sight that has tuned this station asks. A normal station can send about <b>2,700 replies per second</b>. That is enough for <b>about 100 aircraft</b>.</p>
<ul><li><span data-v="n"></span> aircraft ask <b><span data-v="dem"></span></b> times per second. <b><span data-v="lost"></span></b>.</li><li>With 180 aircraft it is too much. The station turns its <b>receiver down</b> until only 2,700 replies are left.</li><li>Then it no longer hears the weakest. Turquoise: answered. Red: not answered.</li></ul>`,
    acts: [['n:20', '20 aircraft'], ['n:60', '60 aircraft'], ['n:100', '100 aircraft'], ['n:180', '180 aircraft'], ['view:reg', 'Region'], ['view:regt', 'Map']],
    x: 'Saturation: about 100 aircraft. The station reduces its receiver gain and answers the strongest signals, not those who came first.',
    q: { q: 'About how many aircraft can use one DME station at the same time?', a: ['100', '20', '500', 'Any number'], c: 0, why: 'The limit is about 2,700 replies per second.' } },
  { t: 'Who drops out first?', s: 'The strongest win',
    set: { reg: true, n: 180, aux: 'load', view: 'regt' }, labels: ['Waldau VOR/DME'],
    b: `<p>Look at the map with 180 aircraft. The red ones sit mostly <b>far outside</b>: their signals arrive weakest. The farthest one still served is at <b><span data-v="far"></span></b>.</p>
<ul><li>It is not a sharp circle. An aircraft with a stronger transmitter can keep its DME while a nearer one loses it.</li><li>What does the crew of a red aircraft see? Memory for about 10 seconds, then search, then no distance.</li><li>What helps: tune another station.</li></ul>`,
    acts: [['n:100', '100 aircraft'], ['n:140', '140 aircraft'], ['n:180', '180 aircraft'], ['n:240', '240 aircraft'], ['view:regt', 'Map'], ['view:reg', 'Region']],
    x: 'When a DME is saturated, distant aircraft usually lose lock first, because the nearest signals are normally the strongest.',
    q: { q: 'A DME station is saturated. Which aircraft does it go on serving?', a: ['Those with the strongest signals, usually the nearest', 'Those that locked on first', 'Those at the highest level', 'Those on an instrument approach'], c: 0, why: 'It lowers its sensitivity and does not know who is asking.' } },
  { t: 'A quiet night', s: 'Random fillers (squitter)',
    set: { reg: true, n: 5, aux: 'load', view: 'reg' }, labels: ['Waldau VOR/DME'],
    b: `<p>At night only a few aircraft ask. The station still never falls silent. It fills the gaps with <b>random pulse pairs</b> (violet in the panel), at least <b>700 pulse pairs per second</b> in total.</p>
<ul><li>The aircraft always have a signal to adjust their receivers to.</li><li>A monitor on the ground can see that the station is alive.</li><li>Nobody is misled: random pulses never form a column. Some stations always send 2,700 per second in this way.</li></ul>`,
    acts: [['n:0', 'Nobody'], ['n:5', '5 aircraft'], ['n:20', '20 aircraft'], ['n:60', '60 aircraft']],
    x: 'Random pulses at low traffic are called squitter. In older textbooks the station sends a constant 2,700 pulse pairs per second.',
    q: { q: 'Why does a DME station send pulses although hardly anyone asks?', a: ['So that receivers stay adjusted and the station can be monitored', 'To find new aircraft', 'To send the weather', 'To keep other stations silent'], c: 0, why: 'These random pulse pairs are called squitter.' } },
  { g: 'Accuracy and DME/DME' },
  { t: 'Good to 0.2 miles', s: 'Accuracy',
    set: { nm: 12, ft: 9000, brg: 60, dd: false, ring: true, tri: true, view: 'over' }, labels: ['A321neo', 'Slant range'],
    b: `<p>A modern DME system must be right within <b>±0.2 NM</b> (370 m) in 95 % of all cases. This does not grow with the distance. A VOR is different: its error is an angle and becomes wider and wider.</p>
<ul><li>Older rule, still in many questions: <b>±0.25 NM + 1.25 % of the distance</b>. At <span data-v="nm"></span> that is ±<span data-v="old"></span>.</li><li>One microsecond of timing error is already 150 m.</li><li>Slant range is <b>not</b> an error of the DME. It measures correctly, only something else than your chart.</li></ul>`,
    acts: [['nm:5|ft:9000', '5 NM'], ['nm:12|ft:9000', '12 NM'], ['nm:18|ft:9000', '18 NM'], ['view:over', 'Overview'], ['view:side', 'Side']],
    x: 'Learn both: ±0.2 NM (new) and ±0.25 NM + 1.25 % of the range (old).',
    q: { q: 'With the older rule ±(0.25 NM + 1.25 % of range), what is the largest error at 100 NM?', a: ['±1.5 NM', '±0.25 NM', '±1.25 NM', '±12.5 NM'], c: 0, why: '0.25 + 1.25 = 1.5 NM.' } },
  { t: 'Two circles, one position', s: 'DME/DME for the FMS',
    set: { scn: 'dd', ft: 12000, dd: true, from: ['go', 205], rate: 6, aux: 'dd', view: 'top' }, labels: ['A321neo', 'Waldau VOR/DME', 'Berg DME'],
    b: `<p>The FMS tunes several DME stations by itself, one after the other within moments. Each gives a circle. Where the two cross, there you are, without any satellite. The bands are as wide as the error of <b>±0.2 NM</b>.</p>
<ul><li>The circles cross at <b>two</b> points. The FMS knows its rough position and rules one out.</li><li>For this it corrects the slant range with the height.</li><li>If GPS fails, DME/DME is the most important replacement in the RNAV network over land.</li></ul>`,
    acts: [['from:go,205', 'Good angle'], ['from:go,85', 'Between the two'], ['view:top', 'Map'], ['view:over', 'Overview'], ['view:chase', 'Behind']],
    x: 'DME/DME (rho-rho) is more accurate than VOR/DME, because a distance error does not grow with range. It can support RNAV 1 and RNAV 5.',
    q: { q: 'What does an FMS need for a DME/DME position?', a: ['Two suitable DME stations and a rough position', 'One DME and one NDB', 'One VOR and its radial', 'Four satellites'], c: 0, why: 'Two circles give two points. The rough position shows which one is right.' } },
  { t: 'The angle decides', s: '30° to 150°',
    set: { scn: 'dd', ft: 12000, dd: true, from: ['go', 85], rate: 3, aux: 'dd', view: 'top' }, labels: ['A321neo', 'Waldau VOR/DME', 'Berg DME'],
    b: `<p>Now you are almost on the line <b>between</b> the two stations. The circles hardly cross, they only touch. The area where both bands overlap becomes long and thin, and the position is poor.</p>
<ul><li>Cut angle: <b><span data-v="cut"></span></b>. Position error: about <b><span data-v="err"></span></b>.</li><li>Best is <b>90°</b>. The FMS uses pairs between <b>30° and 150°</b>: <b><span data-v="ddok"></span></b>.</li><li>Let the flight go on and watch the angle improve.</li></ul>`,
    acts: [['from:go,85', 'Between the two'], ['from:go,165', 'About 130°'], ['from:go,213', 'About 90°'], ['view:top', 'Map'], ['view:over', 'Overview'], ['view:chase', 'Behind']],
    x: 'Error of the position grows with 1 ÷ sin(cut angle): at 30° or 150° it is twice as large as at 90°.',
    q: { q: 'At which cut angle are two DME stations best for a position?', a: ['90°', '30°', '150°', '180°'], c: 0, why: 'At 90° the two circles cross squarely.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'dme', open: setupLesson, act, isActive: lesActive, after: lesAfter }); }
const nmT = v => v.toFixed(1) + ' NM';
function lesVal(k) {
  const a = S.ac, c = chanOf(S.f), F = freqOf(c), us = usOf(slantNm(a, stn()), S.m);
  switch (k) {
    case 'round': return (us / 1000).toFixed(2) + ' ms'; case 'us': return Math.round(usOf(slantNm(a, stn()), 'X')) + ' µs'; case 'nm': return RX.st === 'search' || RX.st === 'none' ? 'no value yet' : nmT(RX.nm);
    case 'vhf': return S.f.toFixed(2); case 'ch': return c.n + c.m; case 'fq': return fmt(F.q) + ' MHz'; case 'fr': return fmt(F.r) + ' MHz';
    case 'radial': return String(Math.round(S.brg)).padStart(3, '0') + '°'; case 'jit': return S.jit ? 'in a random rhythm' : 'exactly 25 times per second';
    case 'trk': return { search: 'searching', track: 'locked on', mem: 'memory' }[TK.st]; case 'prf': return TK.st === 'track' ? 'about 25 pulse pairs per second' : TK.st === 'mem' ? 'still asking' : 'up to 150 pulse pairs per second';
    case 'slant': return nmT(slantNm(a, stn())); case 'ground': return nmT(groundNm(a, stn())); case 'hnm': return nmT((a.ft - stn().ft) / 6076.12);
    case 'kt': return Math.round(RX.kt) + ' kt'; case 'gs': return Math.round(a.kt) + ' kt'; case 'tothr': return a.u > 0 ? nmT(Math.hypot(a.u, (a.ft - THR_FT) * FTK) / NMK) : '0.0 NM'; case 'old': return (0.25 + 0.0125 * RX.nm).toFixed(2) + ' NM';
    case 'rd': return S.rd + ' NM'; case 'rft': return fmt(S.rft) + ' ft'; case 'need': return fmt(Math.round(minFt(S.rd, HS_FT) / 100) * 100) + ' ft'; case 'see': return regSee() ? 'you receive the station' : 'no signal';
    case 'n': return String(S.n); case 'dem': return fmt(LOAD.D); case 'lost': return LOAD.no ? LOAD.no + ' get no answer' : 'All are served'; case 'far': return Math.round(LOAD.far) + ' NM';
    case 'cut': return Math.round(cutAng(a, STN.WAL, STN.BRG)) + '°'; case 'err': { const e = ddErr(cutAng(a, STN.WAL, STN.BRG), RAD); return e > 3 ? 'more than 3 NM' : e.toFixed(2) + ' NM'; } case 'ddok': return ddOk(cutAng(a, STN.WAL, STN.BRG)) ? 'this pair is usable now' : 'this pair is not usable now';
  }
  return '';
}
function lesAfter() { if (!S.ac) return; $$('#lessons [data-v]').forEach(e => { const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
function setupLesson(k) {
  if (k < 0) return;
  const s = lessonItems[k].set || {}; quizOff(); Object.assign(S, DEF);
  for (const n of Object.keys(DEF)) if (s[n] !== undefined) S[n] = s[n];
  S.clk = 0; startAt(...(s.from || ['go', 0])); go(s.view || 'over'); syncUi();
}
// Startpunkt: Sekunden seit Beginn des Flugs
function startAt(ph, dt) {
  S.from = [ph, dt || 0]; callT = 0; S.hold = 0; S.t = isFlight() ? clamp(dt || 0, 0, flEnd() - 1) : 0; if (S.slow) S.clk = 0; trK = ''; acUpdate(); receive(-1); placeAc(-1);
}
// Knöpfe: «Schlüssel:Wert», mehrere mit | getrennt. view, from und snd haben eigene Regeln, alle anderen setzen einen Wert in S.
const NUM = { nm: 1, ft: 1, brg: 1, f: 1, n: 1, rd: 1, rft: 1, slow: 1 }, BOOL = { jit: 1, crowd: 1, sta: 1, srch: 1, zero: 1, echo: 1, reg: 1, los: 1, tri: 1, ring: 1, spd: 1, dd: 1, vor: 1 };
const MOVE = ['scn', 'nm', 'ft', 'brg', 'st', 'reg', 'los', 'rd', 'rft', 'crowd'];
function act(code) {
  let mv = false, vw = null, fr = null; const v0 = S.view, was = S.reg;
  for (const c of code.split('|')) {
    const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
    if (k === 'view') vw = v; else if (k === 'snd') { playId(+v); return; } else if (k === 'from') { const [p, d] = v.split(','); fr = [p, +d]; }
    else { const n = NUM[k] ? +v : BOOL[k] ? v === '1' : v; if (MOVE.includes(k) && S[k] !== n || k === 'srch') mv = true; S[k] = n; if (k === 'f') S.m = chanOf(n).m; if (k === 'm' && S.slow) S.clk = 0; }
  }
  if (vw && code.startsWith('view') && !code.includes('|')) { go(vw); return; }
  if (S.reg !== was && !vw) vw = S.reg ? 'reg' : 'over';
  if (fr) startAt(...fr); else if (mv) startAt(S.from[0], isFlight() ? S.t || S.from[1] : 0);
  acUpdate(); if (vw || fr || mv) go(vw || v0); S.play = true; syncUi();
}
function lesActive(code) {
  if (code.startsWith('snd')) return false;
  return code.split('|').every(c => {
    const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'view') return code.includes('|') || S.view === v; if (k === 'from') return code.includes('|') && !code.startsWith('from'); if (k === 'srch') return S.srch === (v === '1');
    return NUM[k] ? Math.abs(S[k] - +v) < 1e-6 : BOOL[k] ? S[k] === (v === '1') : S[k] === v;
  });
}
