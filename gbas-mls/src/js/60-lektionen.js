// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Flug oder Messpunkt, Startpunkt (Phase + Sekunden), Anlage und
// Ansicht ein. Inhalt nach EASA-Lernzielen 062 Radio Navigation (MLS, GBAS), ICAO Annex 10 Band I Kap. 3.7 und 3.11, 14 CFR 171 J.
// Zahlen aus dem Modell stehen als <span data-v="…"> im Text und werden in lesAfter gefüllt.
const LESSONS = [
  { g: 'Precision without an ILS' },
  { t: 'Three ways to the runway', s: 'ILS, MLS and GLS',
    set: { scn: 'line', sys: 'gls', nm: 6, vdb: true, rays: 'ac', view: 'over', rate: 4 },
    labels: ['A321neo', 'GBAS station'],
    b: `<p>The A321neo flies a precision approach to runway 27. The needles always look the same, but the guidance comes from very different places. Now it is <b><span data-v="sys"></span></b>.</p>
<ul><li><b>ILS</b>: two antennas per runway end paint fixed lobes into the air.</li><li><b>MLS</b>: two narrow microwave beams sweep to and fro. The aircraft measures times.</li><li><b>GBAS</b>: nothing points at the aircraft. It knows its own position from satellites, and one ground station corrects it by radio.</li></ul>`,
    acts: [['sys:ils', 'ILS'], ['sys:mls|scan:both', 'MLS'], ['sys:gls', 'GBAS'], ['view:over', 'Overview'], ['view:pilot', 'Pilot'], ['view:chase', 'Behind']],
    x: 'An approach that uses GBAS is called a GLS approach (GBAS landing system). A multi-mode receiver (MMR) can use ILS, MLS and GLS.',
    q: { q: 'What is a GLS approach based on?', a: ['Satellite positions corrected by a ground station', 'Scanning microwave beams', 'VHF and UHF lobes', 'Radar vectors down to the runway'], c: 0, why: 'GLS = GBAS landing system.' } },
  { t: 'What bends an ILS', s: 'A jumbo beside the localizer',
    set: { scn: 'line', sys: 'ils', nm: 5, ob: 'b747', s: 0.65, aux: 'cmp', view: 'obv', rate: 2 },
    labels: ['747-8'],
    b: `<p>A Boeing 747-8 leaves the runway right in front of the localizer. It reflects the ILS signal and <b>bends the course</b>. The chart compares the three systems along the approach.</p>
<ul><li>ILS: up to <b><span data-v="bend"></span></b> off. That is too much for CAT III, so in fog this area must stay free.</li><li>MLS and GLS: no such bend. Their guidance does not come from big lobes over the airfield.</li><li>In low visibility aircraft can follow each other more closely, because nobody has to wait until the last one has left the large ILS sensitive area.</li></ul>`,
    acts: [['ob:b747|s:0.65', '747-8 turning off'], ['ob:none', 'Nobody there'], ['ob:b747|s:0.65|view:obv', '747-8'], ['view:over', 'Overview'], ['sys:ils', 'ILS'], ['sys:gls', 'GBAS']],
    x: 'Reasons for MLS and GBAS: sites where buildings or terrain disturb an ILS, more landings in low visibility, more freedom for the path.',
    q: { q: 'Why can MLS or GLS raise the landing rate in fog?', a: ['There is no large ILS sensitive area to keep free', 'The aircraft approach faster', 'The decision height is higher', 'Two aircraft may land at the same time'], c: 0, why: 'With an ILS the spacing must grow until the last aircraft is clear of the sensitive area.' } },
  { g: 'GBAS: the ground station' },
  { t: 'Four receivers that never move', s: 'Measuring the error',
    set: { scn: 'line', sys: 'gls', nm: 8, rays: 'sta', aux: 'err', tun: false, view: 'sky', rate: 1 },
    labels: ['Reference receivers', 'GBAS station'],
    b: `<p>Every satellite range is a few metres wrong: orbit, clock, ionosphere, troposphere. The station knows <b>exactly where it stands</b>. So it can calculate the true distance and compare it with the measured one. The difference is the error, separately <b>for each satellite</b>.</p>
<ul><li>Low satellites have larger errors: their signal takes a longer way through the atmosphere.</li><li>Several receivers check each other. If one is wrong, it is left out.</li><li>Tap <b>Station</b> to stand between the antennas.</li></ul>`,
    acts: [['view:sky', 'Satellites'], ['view:sta', 'Station'], ['bad:5', 'G24 goes wrong'], ['bad:-1', 'All healthy']],
    x: 'Principle of GBAS: measure the errors of the satellite signals on the ground and send them to the user, who corrects them.',
    q: { q: 'Why can the ground station measure the satellite errors?', a: ['Because it knows its own position exactly', 'Because it has a more powerful transmitter', 'Because it sees more satellites than there are', 'Because it stands beside the localizer'], c: 0, why: 'Known position and known satellite orbit give the true range. The rest is error.' } },
  { t: 'Same error, same place', s: 'What the correction does',
    set: { scn: 'line', sys: 'gls', nm: 5, rays: 'none', trace: true, aux: 'err', tun: true, vdb: true, view: 'chase', rate: 1 },
    labels: ['GPS only', 'With GBAS'],
    b: `<p>The aircraft is only a few miles from the station and sees the same satellites through the same air. So it has nearly the same errors. The orange line is the position from <b>GPS alone</b>, green the position <b>with corrections</b>. Errors are drawn ten times larger.</p>
<ul><li>GPS alone: <b><span data-v="raw"></span></b> off, most of it in height.</li><li>With GBAS: <b><span data-v="cor"></span></b>.</li><li>What remains is only what differs between the two places: noise and reflections at the aircraft itself.</li></ul>`,
    acts: [['cor:0', 'GPS alone'], ['cor:1', 'With GBAS'], ['view:chase', 'Behind'], ['view:pilot', 'Pilot'], ['view:side', 'Side']],
    x: 'Only errors that are common to station and aircraft can be corrected. Multipath at the aircraft is not common.',
    q: { q: 'Which error can GBAS not remove?', a: ['Multipath at the aircraft antenna', 'The satellite clock error', 'The orbit error', 'The normal ionospheric delay'], c: 0, why: 'The station cannot see reflections that arise at the aircraft.' } },
  { t: 'The message', s: 'VHF data broadcast (VDB)',
    set: { scn: 'line', sys: 'gls', nm: 8, vdb: true, aux: 'vdb', tun: false, view: 'over', rate: 2 },
    labels: ['VDB antenna', 'A321neo'],
    b: `<p>One antenna on the airfield sends everything to everybody: the <b>VHF data broadcast</b>. It shares the band <b>108 to 118 MHz</b> with ILS and VOR, here on 113.35 MHz.</p>
<ul><li>Two frames per second with eight time slots each. Neighbouring stations can share one frequency by using different slots.</li><li><b>Type 1</b>: corrections for each satellite. <b>Type 2</b>: data about the station. <b>Type 4</b>: the approach paths.</li><li>The aircraft only listens. Any number of aircraft can use the station.</li></ul>`,
    acts: [['view:over', 'Overview'], ['view:sta', 'Station'], ['view:side', 'Side'], ['view:chase', 'Behind']],
    x: 'SBAS (EGNOS, WAAS): corrections from geostationary satellites for a continent. GBAS: corrections by VHF from the airport.',
    q: { q: 'How does a GBAS station send its data to the aircraft?', a: ['By VHF in the band 108 to 118 MHz', 'Over geostationary satellites on L1', 'By SHF at 5 GHz', 'By the transponder on 1,090 MHz'], c: 0, why: 'VDB: VHF data broadcast.' } },
  { g: 'GBAS: the approach' },
  { t: 'The approach comes by radio', s: 'FAS data block',
    set: { scn: 'line', sys: 'gls', nm: 6, vdb: false, view: 'over', rate: 2 },
    labels: ['A321neo', 'GBAS station'],
    b: `<p>There is no beam to follow. The station sends the path itself as a few numbers, the <b>final approach segment (FAS) data block</b>: threshold point, direction, threshold crossing height and glide path angle. The turquoise line with its gates is made of this. Now: <b><span data-v="app"></span></b>.</p>
<ul><li>The gates show full scale: 105 m to each side at the threshold, a quarter of the glide path angle up and down.</li><li>Another block, another path: <b>3.2°</b> or a touchdown point <b>600 m further</b> down the runway. No antenna has to be moved.</li><li>Steeper or longer paths can reduce noise and help to stay above the wake of a heavy.</li></ul>`,
    acts: [['app:A', '3.0°'], ['app:B', '3.2°'], ['app:C', '600 m further'], ['view:over', 'Overview'], ['view:side', 'Side'], ['view:pilot', 'Pilot'], ['view:chase', 'Behind']],
    x: 'GBAS transmits the FAS data block for three-dimensional guidance on the final approach.',
    q: { q: 'Where does the aircraft get the glide path angle of a GLS approach from?', a: ['From the FAS data block of the ground station', 'From the angle of a beam', 'From the radio altimeter', 'From a mast beside the runway'], c: 0, why: 'The path is data. The receiver compares it with its own position.' } },
  { t: 'One station, every runway', s: 'The five-digit channel',
    set: { scn: 'line', sys: 'gls', nm: 6, all: true, view: 'over', rate: 2 },
    labels: ['GBAS station', 'A321neo'],
    b: `<p>One station serves this whole airport: three approaches to runway 27 and one to runway 09. All of them come on the same frequency. You choose with a <b>five-digit channel number</b>: now <b><span data-v="ch"></span></b> for <b><span data-v="app"></span></b>.</p>
<ul><li>The number contains two things: the <b>frequency</b> and <b>which approach</b> you want.</li><li>Channel = 20,000 + 40 × (113.35 − 108.0) + 411 × approach number.</li><li>Check the identifier on the display against the chart, here <b><span data-v="id"></span></b>.</li><li>An ILS or MLS needs its own antennas for each runway end.</li></ul>`,
    acts: [['app:A|view:over', 'GLS Z 27'], ['app:B|view:over', 'GLS Y 27'], ['app:C|view:over', 'GLS X 27'], ['app:D|view:over', 'GLS 09'], ['view:over', 'Overview'], ['view:pilot', 'Pilot']],
    x: 'GLS channel numbers: 20,001 to 39,999. Numbers from 40,000 belong to SBAS approaches.',
    q: { q: 'An airport has four runway ends. How many GBAS ground stations does it need for precision approaches to all of them?', a: ['One', 'Two', 'Four', 'Eight'], c: 0, why: 'One station can support all aircraft and all approaches within its coverage.' } },
  { t: 'The needle is calculated', s: 'ILS lookalike',
    set: { scn: 'probe', sys: 'gls', paz: 0.5, pel: 3.2, pnm: 4, view: 'chase' },
    labels: ['A321neo'],
    b: `<p>The receiver takes the corrected position and works out how far it is from the path. Then it drives the needles <b>as if there were an ILS</b>. You see: <b><span data-v="ldots"></span></b> and <b><span data-v="vdots"></span></b>.</p>
<ul><li>The deviation is an angle, as on an ILS: more sensitive the closer you get.</li><li>Autopilot, flight director and crew work as always.</li><li>One big difference: the path has <b>no false glide paths</b> and no back course.</li></ul>`,
    acts: [['paz:0|pel:3', 'On path'], ['paz:0.7|pel:3', 'Right'], ['paz:-0.7|pel:3', 'Left'], ['paz:0|pel:3.36', 'High'], ['paz:0|pel:2.64', 'Low'], ['pnm:4', '4 NM'], ['pnm:1', '1 NM'], ['view:chase', 'Behind'], ['view:pilot', 'Pilot']],
    x: 'GLS displays are ILS lookalikes: lateral and vertical deviation, plus the distance to the threshold.',
    q: { q: 'What do GLS deviations look like to the crew?', a: ['Like those of an ILS', 'Like an RMI needle', 'Like a row of satellites', 'There are none, only a map'], c: 0, why: 'The receiver calculates them from position and FAS data.' } },
  { t: 'Where it may be used', s: '20 and 15 nautical miles',
    set: { scn: 'probe', sys: 'gls', paz: 5, pel: 3, pnm: 10, cov: 'gbas', tun: false, view: 'over' },
    labels: ['20 NM', '15 NM', 'A321neo'],
    b: `<p>The turquoise body is the minimum approach coverage. The A321neo is <b><span data-v="incov"></span></b>.</p>
<ul><li>Within <b>±10°</b> of the final approach path: out to <b>20 NM</b>.</li><li>Between 10° and <b>±35°</b>: out to <b>15 NM</b>.</li><li>In height up to 7° (or 1.75 × the glide path angle) and 10,000 ft.</li><li>Outside it the FAS data are not used. Beyond a maximum distance around the station (dashed, 23 NM here) the corrections are not used at all.</li></ul>`,
    acts: [['paz:5|pnm:10|pel:3', 'Inside'], ['paz:25|pnm:12|pel:3', '25° beside'], ['paz:25|pnm:17|pel:3', 'Too far'], ['paz:0|pnm:18|pel:3', '18 NM ahead'], ['dome:1', 'Show 23 NM'], ['dome:0', 'Hide it'], ['view:over', 'Overview'], ['view:top', 'Map'], ['view:side', 'Side']],
    x: 'GBAS: ±10° to between 15 and 20 NM, ±35° to 15 NM. ILS localizer: ±10° to 25 NM, ±35° to 17 NM.',
    q: { q: 'What is the minimum GBAS coverage 30° beside the final approach path?', a: ['15 NM', '20 NM', '25 NM', '10 NM'], c: 0, why: '±35° out to 15 NM, ±10° out to 20 NM.' } },
  { g: 'GBAS: can you trust it?' },
  { t: 'How sure is it?', s: 'Protection level and alert limit',
    set: { scn: 'line', sys: 'gls', from: ['nm2', 0], rays: 'ac', aux: 'pl', view: 'sky', rate: 1 },
    labels: ['A321neo'],
    b: `<p>In flight nobody knows the true error. So the receiver calculates a limit that the error will practically never exceed: the <b>protection level</b> (bars). Now it is <b><span data-v="vpl"></span></b> in height. The yellow mark is the <b>alert limit</b>, the thin green one the true error.</p>
<ul><li>Fewer satellites or poor geometry: the bars grow.</li><li>Protection level above alert limit: <b>flag, no guidance</b>, even if the position is still good.</li><li>For CAT I the vertical limit is <b>10 m</b> near the decision height and wider further out.</li></ul>`,
    acts: [['off:0', 'All 8 satellites'], ['off:33', 'Without two'], ['off:43', 'Without four'], ['view:sky', 'Satellites'], ['view:chase', 'Behind'], ['from:nm2,0', 'Restart']],
    x: 'Integrity: the measure of trust in the position, with a warning in time. For CAT I the time to alert is 6 seconds.',
    q: { q: 'The vertical protection level rises above the vertical alert limit. What happens?', a: ['The GLS guidance is flagged', 'The alert limit is raised', 'The aircraft continues to CAT III limits', 'Only the distance disappears'], c: 0, why: 'The system can no longer guarantee the position.' } },
  { t: 'When the sky is not the same', s: 'Ionospheric front',
    set: { scn: 'line', sys: 'gls', nm: 7, iono: 'storm', rays: 'both', trace: false, aux: 'err', tun: false, view: 'sky', rate: 1 },
    labels: ['Ionospheric front', 'GBAS station', 'A321neo'],
    b: `<p>During a solar storm the ionosphere can change steeply within a few kilometres. Here the aircraft looks through the thick orange part, the station through the thin blue part. The correction <b>no longer fits</b>: <b><span data-v="cor"></span></b> remain. The closer to the station, the smaller the error.</p>
<ul><li>This is the hardest case for GBAS. So the station assumes the worst and is careful with its limits.</li><li>For <b>CAT III</b> (service type D) the aircraft helps: it compares two differently smoothed ranges, 30 and 100 seconds, and rejects satellites that do not fit.</li><li>Frankfurt has flown <b>CAT II</b> with GBAS since July 2022.</li></ul>`,
    acts: [['iono:calm', 'Calm day'], ['iono:storm', 'Solar storm'], ['from:go,0', 'Far out'], ['from:nm2,0', 'Close in'], ['view:sky', 'Satellites'], ['view:over', 'Overview']],
    x: 'The error of a differential system grows with the distance to the reference station.',
    q: { q: 'When is a GBAS correction least accurate?', a: ['Far from the station with a strong ionospheric gradient', 'Close to the station', 'With many satellites in view', 'At low ground speed'], c: 0, why: 'Then station and aircraft no longer have the same error.' } },
  { t: 'A jammer on the road', s: 'Newark, August 2012',
    set: { scn: 'line', sys: 'gls', nm: 6, failE: 'jam', vdb: true, from: ['fail', -8], view: 'over', rate: 2 },
    labels: ['Jammer', 'GBAS station', 'A321neo'],
    b: `<p>A driver passes the airport with a small GPS jammer in the car. Satellite signals are extremely weak, so a tiny transmitter is enough. The station loses its satellites and stops. Flags in the aircraft: <b><span data-v="flag"></span></b>.</p>
<ul><li>This happened: in August 2012 a man near Newark wanted to hide from his employer's vehicle tracker and disturbed the GBAS there during its tests. The proposed fine was almost 32,000 dollars.</li><li>One fault hits <b>all runway ends</b> at once. So airports keep an ILS as a backup.</li><li>Flags below 1,000 ft without the runway in sight: go around.</li></ul>`,
    acts: [['from:fail,-8', 'Watch again'], ['failE:stn|from:fail,-8', 'Station fails'], ['failE:jam|from:fail,-8', 'Jammer'], ['view:over', 'Overview'], ['view:pilot', 'Pilot'], ['view:van', 'Jammer']],
    x: 'All GLS approaches of an airport depend on the same station and the same satellites: a common point of failure.',
    q: { q: 'GPS is jammed at an airport with one GBAS station. Which approaches are affected?', a: ['The GLS approaches to all runways', 'Only the approach nearest to the jammer', 'None, the station has its own clock', 'Only the ILS approaches'], c: 0, why: 'Without satellites neither the station nor the aircraft can work.' } },
  { g: 'MLS: the scanning beam' },
  { t: 'A beam that sweeps', s: 'TO and FRO',
    set: { scn: 'probe', sys: 'mls', paz: 12, pel: 3, pnm: 5, scan: 'az', aux: 'tof', dme: true, tun: false, view: 'over' },
    labels: ['Azimuth antenna', 'A321neo'],
    b: `<p>The azimuth antenna stands behind the far end of the runway. Its narrow, tall beam swings across the approach area and back, electronically and without moving parts. First <b>TO</b>, then <b>FRO</b>. It hits the aircraft <b>twice</b>.</p>
<ul><li>You see it <b><span data-v="slow"></span> times slower</b> than real. In reality one sweep lasts six thousandths of a second.</li><li>The real beam crosses 20,000° per second and comes 13 times per second.</li><li>Frequency: <b>5,031 to 5,091 MHz</b> (SHF), 200 channels. The wavelength is only 6 cm, so a small antenna makes a narrow beam.</li></ul>`,
    acts: [['view:over', 'Overview'], ['view:azv', 'Antenna'], ['view:top', 'Map'], ['slow:400', 'Slower'], ['slow:150', 'Faster']],
    x: 'MLS: time-referenced scanning beam, SHF band, 200 channels.',
    q: { q: 'How often does the azimuth beam pass the aircraft in one measurement?', a: ['Twice: TO and FRO', 'Once', 'Four times', 'It always points at the aircraft'], c: 0, why: 'The time between the two passages gives the angle.' } },
  { t: 'Time becomes an angle', s: '6,800 microseconds',
    set: { scn: 'probe', sys: 'mls', paz: 0, pel: 3, pnm: 5, scan: 'az', aux: 'tof', tun: false, view: 'top', slow: 300 },
    labels: ['A321neo', 'Azimuth antenna'],
    b: `<p>The receiver only needs a clock. It measures the time between the two pulses: now <b><span data-v="taz"></span></b>. That means <b><span data-v="azt"></span></b>.</p>
<ul><li>On the centre line: <b>6,800 µs</b>.</li><li>Each degree changes the time by <b>100 µs</b>: longer on the right of the approach, shorter on the left.</li><li>Move the aircraft and watch the two pulses come together or drift apart.</li></ul>`,
    acts: [['paz:-20', '20° left'], ['paz:-5', '5° left'], ['paz:0', 'Centre line'], ['paz:5', '5° right'], ['paz:20', '20° right'], ['view:top', 'Map'], ['view:over', 'Overview']],
    x: 'The MLS angle is proportional to the time difference between TO and FRO scan. Signal strength and modulation depth do not matter.',
    q: { q: 'What does the MLS receiver measure?', a: ['The time between two passages of the beam', 'The difference in depth of modulation', 'The phase of the signal', 'The Doppler shift'], c: 0, why: 'Time-referenced scanning beam.' } },
  { t: 'Choose your own glide path', s: 'The elevation beam',
    set: { scn: 'probe', sys: 'mls', paz: 0, pel: 3, pnm: 4, scan: 'el', aux: 'tof', slow: 1200, sel: 3, view: 'side' },
    labels: ['Elevation antenna', 'A321neo'],
    b: `<p>A second antenna beside the touchdown zone sweeps a flat, wide beam <b>up and down</b>, 39 times per second. The aircraft is at <b><span data-v="elt"></span></b>, the time between the pulses is <b><span data-v="tel"></span></b>.</p>
<ul><li>The beam passes every angle from 0.9° to 15°. So the <b>crew chooses</b> the glide path. Selected now: <b><span data-v="sel"></span></b>, needle <b><span data-v="vdots"></span></b>.</li><li>A helicopter may take 6°, an airliner 3°, at the same time on the same system.</li><li>No mirror on the ground: snow or uneven ground in front of the antenna do not bend the path.</li></ul>`,
    acts: [['sel:3|pel:3', '3° path'], ['sel:4|pel:4', '4° path'], ['sel:6|pel:6', '6° path'], ['sel:3|pel:4', 'Too high for 3°'], ['view:side', 'Side'], ['view:elv', 'Antenna'], ['view:over', 'Overview']],
    x: 'ILS: one fixed glide path. MLS: any azimuth and any elevation inside the coverage can be selected, within the limits of the procedure and the aircraft.',
    q: { q: 'What is special about vertical guidance with MLS?', a: ['The glide path angle can be selected in the aircraft', 'It is always exactly 3°', 'It needs flat ground as a mirror', 'It comes from the DME'], c: 0, why: 'The aircraft compares its measured elevation with the selected one.' } },
  { t: 'Reflections come at the wrong time', s: 'The jumbo again',
    set: { scn: 'line', sys: 'mls', nm: 5, ob: 'b747', s: 0.65, scan: 'az', aux: 'tof', slow: 400, tun: false, view: 'over', rate: 1 },
    labels: ['747-8', 'Azimuth antenna', 'A321neo'],
    b: `<p>The 747-8 stands beside the azimuth antenna as before. The beam lights it up as well, but <b>at another moment</b> than the aircraft. So the reflection (red) arrives as a small extra pulse, away from the real ones.</p>
<ul><li>The receiver follows the strong pair of pulses it already knows and ignores the rest.</li><li>That is why MLS works at airports where buildings and hills make an ILS impossible.</li><li>An aircraft standing directly in front of the antenna can still block the beam. MLS has protected areas too, but they are smaller.</li></ul>`,
    acts: [['ob:b747|s:0.65', '747-8 there'], ['ob:none', 'Nobody there'], ['view:over', 'Overview'], ['view:obv', '747-8'], ['view:azv', 'Antenna'], ['from:go,0', 'Restart']],
    x: 'MLS can be installed where the effects of surrounding buildings or terrain make ILS siting difficult.',
    q: { q: 'Why does a reflection from a hangar hardly disturb MLS?', a: ['It reaches the receiver at another time than the direct beam', 'Hangars absorb all microwaves', 'The receiver measures the signal strength', 'MLS works only above 3,000 ft'], c: 0, why: 'The beam points at the hangar and at the aircraft one after the other.' } },
  { g: 'MLS: the whole system' },
  { t: 'Who stands where', s: 'Azimuth, elevation, back azimuth, DME/P',
    set: { scn: 'line', sys: 'mls', nm: 5, scan: 'both', aux: 'none', view: 'azv', rate: 2, slow: 400 },
    labels: ['Azimuth antenna', 'Elevation antenna', 'Back azimuth antenna', 'DME/P'],
    b: `<p>You stand at the <b>azimuth</b> antenna, about 300 m behind the end of the runway. Beside it is the <b>DME/P</b>, a precision DME. Visit the other antennas as well.</p>
<ul><li><b>Elevation</b> antenna: beside the touchdown zone, tall and narrow.</li><li><b>Back azimuth</b> antenna: at the other end, for missed approach and departure.</li><li>All angle signals use <b>one frequency</b>, one after the other. A short code before each sweep says which one it is.</li><li>Between the sweeps there is time for data: identifier, runway conditions, weather.</li></ul>`,
    acts: [['view:azv', 'Azimuth'], ['view:elv', 'Elevation'], ['view:bzv', 'Back azimuth'], ['view:over', 'Overview']],
    x: 'DME/P is accurate to about 30 m (100 ft). The MLS identifier has four letters and starts with M.',
    q: { q: 'Which part of MLS gives the distance?', a: ['The DME/P', 'The elevation antenna', 'The back azimuth', 'Two marker beacons'], c: 0, why: 'DME/P is a DME with higher precision.' } },
  { t: 'Coverage', s: '40 degrees to each side',
    set: { scn: 'probe', sys: 'mls', paz: 20, pel: 5, pnm: 10, cov: 'mls', scan: 'none', tun: false, view: 'over' },
    labels: ['20 NM', '±40°', '10 NM', 'A321neo'],
    b: `<p>Compared with an ILS this is a huge volume. Anywhere in it the aircraft knows its angle exactly, not only near the centre line. It is <b><span data-v="incov"></span></b>.</p>
<ul><li>Azimuth: <b>±40°</b> out to <b>20 NM</b>.</li><li>Elevation: <b>0.9° to 15°</b>, up to 20,000 ft.</li><li>Back azimuth (blue): ±20° out to 10 NM in the other direction.</li></ul>`,
    acts: [['paz:20|pel:5|pnm:10', '20° beside'], ['paz:45|pel:5|pnm:10', '45° beside'], ['paz:0|pel:3|pnm:18', '18 NM ahead'], ['cov:mls', 'Approach'], ['cov:both', 'With back azimuth'], ['view:over', 'Overview'], ['view:top', 'Map'], ['view:side', 'Side']],
    x: 'MLS approach coverage: ±40° about the centre line, 20 NM from the threshold.',
    q: { q: 'What is the azimuth coverage of an MLS in the approach direction?', a: ['±40° to 20 NM', '±10° to 25 NM', '±35° to 17 NM', '±8° to 10 NM'], c: 0, why: 'The other values belong to localizer and glide path.' } },
  { t: 'Curved and segmented', s: 'Only with DME/P',
    set: { scn: 'seg', sys: 'mls', scan: 'both', dme: true, aux: 'none', slow: 200, view: 'top', rate: 6 },
    labels: ['A321neo', 'Azimuth antenna'],
    b: `<p>Azimuth, elevation and distance together give the <b>position in space</b>. A computer can then guide along any path inside the coverage. Here: <b><span data-v="path"></span></b>, straight only for the last <b><span data-v="straight"></span></b>.</p>
<ul><li><b>Segmented</b>: straight pieces with two changes of direction. <b>Curved</b>: joined by long turns.</li><li>Useful to avoid towns and mountains or a neighbouring runway.</li><li>Without DME/P only the angles remain: a <b>straight-in</b> approach like an ILS.</li></ul>`,
    acts: [['scn:seg|dme:1|view:top', 'Segmented'], ['scn:curve|dme:1|view:top', 'Curved'], ['scn:ils|dme:0|view:top', 'Without DME/P'], ['view:top', 'Map'], ['view:over', 'Overview'], ['view:chase', 'Behind'], ['view:pilot', 'Pilot']],
    x: 'Segmented and curved approaches need DME/P on board. MLS without DME/P: ILS lookalike straight-in approach.',
    q: { q: 'Which equipment is needed for a curved MLS approach?', a: ['DME/P', 'Marker beacons', 'A GBAS station', 'A second localizer'], c: 0, why: 'Angles alone do not tell where along the path you are.' } },
  { t: 'Guidance after the go-around', s: 'The back azimuth',
    set: { scn: 'mis', sys: 'mls', scan: 'bz', slow: 300, aux: 'none', cov: 'none', from: ['ga', -6], view: 'over', rate: 4 },
    labels: ['Back azimuth antenna', 'A321neo'],
    b: `<p>At 200 ft nothing is in sight, so the A321neo goes around. Behind the runway the <b>back azimuth</b> takes over and guides it straight out. The aircraft is <b><span data-v="back"></span></b>.</p>
<ul><li>It works like the approach azimuth, only to the other side and with fewer sweeps: 6.5 per second.</li><li>It can also guide <b>departures</b>.</li><li>An ILS offers nothing like this. Its back course has reversed needles and was never made for missed approaches.</li></ul>`,
    acts: [['from:ga,-6', 'Go around'], ['from:ga,45', 'Climbing out'], ['cov:back', 'Show coverage'], ['cov:none', 'Hide coverage'], ['view:over', 'Overview'], ['view:chase', 'Behind'], ['view:bzv', 'Antenna']],
    x: 'MLS gives horizontal guidance for approach, departure and missed approach, plus vertical guidance for the approach.',
    q: { q: 'What is the back azimuth good for?', a: ['Missed approach and departure guidance', 'Approaches with tailwind', 'Checking the DME', 'Guidance on the taxiway'], c: 0, why: 'It covers the sector beyond the stop end of the runway.' } },
  { g: 'Side by side' },
  { t: 'Which one is it?', s: 'Frequencies and antennas',
    set: { scn: 'line', sys: 'ils', nm: 6, view: 'over', rate: 4 },
    labels: [],
    b: `<p>Same runway, same A321neo, three systems. Switch between them and look at the airfield and the panel top left.</p>
<ul><li><b>ILS</b>: VHF localizer, UHF glide path, 40 channels. Measures the depth of modulation.</li><li><b>MLS</b>: SHF 5 GHz, 200 channels. Measures time.</li><li><b>GBAS</b>: GPS on L1 plus VHF data, channels 20,001 to 39,999. Calculates a position.</li></ul>`,
    acts: [['sys:ils|view:over', 'ILS'], ['sys:mls|scan:both|view:over', 'MLS'], ['sys:gls|vdb:1|rays:ac|view:over', 'GBAS'], ['view:azv', 'Runway end'], ['view:over', 'Overview'], ['view:pilot', 'Pilot']],
    x: 'ILS lookalike in the cockpit does not mean ILS outside. Know band, measuring principle and coverage of all three.',
    q: { q: 'Which pair is correct?', a: ['MLS: SHF, 200 channels', 'ILS localizer: UHF, 200 channels', 'GBAS data link: SHF', 'MLS: VHF, 40 channels'], c: 0, why: 'MLS uses 5,031 to 5,091 MHz with 200 channels.' } },
  { t: 'What became of them', s: 'Heathrow and Frankfurt',
    set: { scn: 'line', sys: 'mls', nm: 6, scan: 'both', view: 'side', rate: 4 },
    labels: [],
    b: `<p>MLS was meant to replace the ILS worldwide. Then GPS arrived, and most states stopped. The best-known MLS worked at <b>London Heathrow</b> from March 2009 to 2017 and helped to land more aircraft in fog. The successor in most plans is <b>GBAS</b>.</p>
<ul><li>In fog Heathrow fell from more than 40 landings per hour to about 24 with ILS. MLS brought up to a fifth more.</li><li>GBAS: Newark was approved in 2012, Frankfurt started with CAT I in 2014 and CAT II in July 2022.</li><li>For the exam you need both, even if you may never fly an MLS approach.</li></ul>`,
    acts: [['sys:mls|scan:both', 'MLS'], ['sys:gls|vdb:1|rays:ac', 'GBAS'], ['view:side', 'Side'], ['view:over', 'Overview'], ['view:pilot', 'Pilot']],
    x: 'Order of ideas: ILS problems, MLS as the answer, GBAS as the satellite answer. Questions like to mix their numbers.',
    q: { q: 'What was the main benefit of MLS at a busy airport such as Heathrow?', a: ['More landings in low visibility', 'Higher approach speeds', 'Approaches without any ground equipment', 'A longer runway'], c: 0, why: 'Smaller protected areas mean less spacing between arrivals.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'gbas-mls', open: setupLesson, act, isActive: lesActive, after: lesAfter }); }
const dotTxt = (d, neg, pos) => (Math.abs(d) < 0.08 ? 'centred' : (Math.abs(d) >= 1.98 ? 'full scale' : Math.abs(d).toFixed(1) + (Math.abs(Math.abs(d) - 1) < 0.05 ? ' dot' : ' dots')) + ' ' + (d > 0 ? pos : neg));
const mTxt = q => (q ? mag(q).toFixed(1) + ' m' : 'no position');
function lesVal(k) {
  const a = S.ac, A = APP(), G = RX.gls && RX.gls.G;
  switch (k) {
    case 'sys': return { ils: 'an ILS', mls: 'an MLS', gls: 'GBAS' }[S.sys];
    case 'bend': return S.ob === 'none' ? 'nothing' : bendMax ? bendMax.toFixed(0) + ' µA' : '13 µA';
    case 'raw': return G ? mTxt(G.raw) : ''; case 'cor': return G ? mTxt(G.cor) : '';
    case 'app': return A.n + ', ' + A.gpa.toFixed(1) + '°' + (A.in ? ', 600 m further' : ''); case 'ch': return chan(VDBF, A.rpds).toLocaleString('en-US'); case 'id': return A.id;
    case 'ldots': return ND.flag ? 'a flag' : 'sideways ' + dotTxt(ND.l, 'fly right', 'fly left'); case 'vdots': return ND.vflag ? 'a flag' : (S.sys === 'gls' ? 'in height ' : '') + dotTxt(ND.v, 'fly up', 'fly down');
    case 'incov': return (S.sys === 'mls' ? inMls(a) || inBack(a) : inGbas(A, a)) ? 'inside the coverage' : 'outside, the needles show flags';
    case 'vpl': return G ? G.vpl.toFixed(1) + ' m' : ''; case 'flag': return ND.flag ? 'in view' : 'not yet';
    case 'slow': return String(S.slow); case 'taz': return (Math.round(tGap('az', mlsTh('az', a)) / 5) * 5).toLocaleString('en-US') + ' µs'; case 'azt': return Math.abs(mlsAz(a)) < 0.05 ? 'on the centre line' : side(mlsAz(a)) + ' of the centre line';
    case 'elt': return mlsEl(a).toFixed(1) + '°'; case 'tel': return (Math.round(tGap('el', mlsEl(a)) / 5) * 5).toLocaleString('en-US') + ' µs'; case 'sel': return S.sel + '°';
    case 'path': return { seg: 'a segmented approach', curve: 'a curved approach' }[S.scn] || 'radar vectors to a long straight final'; case 'straight': return isFlight() && FL.P.join !== undefined ? at(FL, FL.P.join).nm.toFixed(1) + ' NM' : '';
    case 'back': return RX.mls && RX.mls.back ? 'inside the back azimuth coverage' : 'not yet in the back azimuth coverage';
  }
  return '';
}
function lesAfter() { if (!S.ac || !(RX.gls || RX.mls || RX.ils)) return; $$('#lessons [data-v]').forEach(e => { const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
function setupLesson(k) {
  if (k < 0) return;
  const s = lessonItems[k].set || {}; quizOff(); Object.assign(S, DEF);
  for (const n of Object.keys(DEF)) if (s[n] !== undefined) S[n] = s[n];
  S.clk = 0; startAt(...(s.from || ['go', 0])); go(s.view || 'over'); syncUi();
}
// Startpunkt: Phase plus Sekunden
function startAt(ph, dt) {
  S.from = [ph, dt || 0]; callT = 0; S.hold = 0;
  if (!isFlight()) { S.t = 0; acUpdate(); placeAc(-1); return; }
  flight(); const p = FL.P[ph] === undefined ? 0 : FL.P[ph]; S.t = clamp(p + (dt || 0), 0, flEnd() - 1); S.evT = S.t; acUpdate(); placeAc(-1);
}
// Knöpfe: «Schlüssel:Wert», mehrere mit | getrennt. view und from haben eigene Regeln, alle anderen setzen einen Wert in S.
const NUM = { off: 1, bad: 1, slow: 1, saz: 1, sel: 1, s: 1, snow: 1, paz: 1, pel: 1, pnm: 1 }, BOOL = { vdb: 1, tun: 1, all: 1, trace: 1, cor: 1, dome: 1, dme: 1, low: 1 };
const RESTART = ['scn', 'app', 'failE'];
function act(code) {
  let re = false, vw = null, fr = null; const v0 = S.view;
  for (const c of code.split('|')) {
    const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
    if (k === 'view') vw = v; else if (k === 'from') { const [p, d] = v.split(','); fr = [p, +d]; }
    else { const n = NUM[k] ? +v : BOOL[k] ? v === '1' : v; if (RESTART.includes(k) && S[k] !== n) re = true; S[k] = n; if (k === 'sys' && !viewOk(S.view)) vw = vw || 'over'; if (k === 'ob' && v === 'none' && S.view === 'obv') vw = vw || 'over'; }
  }
  if (vw && code.startsWith('view') && !code.includes('|')) { go(vw); return; }
  if (fr) startAt(...fr); else if (re && isFlight()) startAt(S.scn === 'line' || S.failE !== 'none' ? S.from[0] : 'go', S.scn === 'line' || S.failE !== 'none' ? S.from[1] : 0); else if (!isFlight()) startAt('go', 0);
  acUpdate(); if (vw || fr || re || !isFlight() || /cov:|dome:|sys:/.test(code)) go(vw || v0); S.play = true; syncUi();
}
function lesActive(code) {
  return code.split('|').every(c => {
    const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'view') return code.includes('|') || S.view === v; if (k === 'from') return code.includes('|');
    return NUM[k] ? Math.abs(S[k] - +v) < 1e-6 : BOOL[k] ? S[k] === (v === '1') : S[k] === v;
  });
}
