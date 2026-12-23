// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Situation, Ansicht und Vorgaben ein.
// Inhalt nach EASA SIB 2022-02R4 (GNSS outage and alterations), Airbus- und OPSGROUP-Hinweisen und den Lernzielen 062.
const LESSONS = [
  { g: 'A very weak signal' },
  { t: 'A whisper from space', s: 'Why GNSS is easy to disturb', set: { sig: 'ok', view: 'sig' }, labels: [],
    b: `<p>The satellites are about 20,000 km away. Their signal arrives <b>weaker than the natural noise</b> in the receiver. The receiver only finds it because it knows the code it is looking for.</p>
<ul><li>Green lines: signals from eight satellites, each from its own direction.</li><li>The bars show how clearly each one is heard. High satellites are usually stronger.</li><li>Below the line, the receiver loses the signal.</li></ul>`,
    acts: [['sig:ok', 'Normal'], ['sig:jam', 'With a jammer'], ['view:chase', 'From outside']],
    x: 'The received GNSS signal is far below the thermal noise level. This is why a small transmitter on the same frequency can disturb it.',
    q: { q: 'Why can a small transmitter disturb GNSS?', a: ['The satellites switch off when disturbed', 'Aircraft antennas point at the ground', 'The satellite signal is extremely weak when it arrives', 'GNSS uses the same frequency as VHF radio'], c: 2, why: 'After 20,000 km very little power is left. A nearby transmitter is easily stronger.' } },
  { t: 'Jamming', s: 'Noise covers the signal', set: { sig: 'jam', view: 'sig' }, labels: [],
    b: `<p><b>Jamming</b> means: somebody sends strong noise on the GNSS frequency. The satellites are still there, but the receiver no longer hears them.</p>
<ul><li>All bars fall below the line.</li><li>The receiver says honestly: <b>no position</b>.</li><li>You usually notice it at once, because messages appear.</li></ul>`,
    acts: [['sig:ok', 'Normal'], ['sig:jam', 'Jamming'], ['view:nd', 'Navigation display'], ['view:ecam', 'ECAM']],
    x: 'Jamming = loss of the signal. The effect is normally immediate and noticeable. No position is calculated, or it is of poor quality.',
    q: { q: 'What does jamming do?', a: ['It prevents the receiver from tracking the satellites', 'It moves the satellites to a wrong orbit', 'It sends a false but believable position', 'It changes the frequency of the ILS'], c: 0, why: 'The noise covers the satellite signals. The receiver then has nothing to calculate with.' } },
  { t: 'Spoofing', s: 'A liar on the frequency', set: { sig: 'spoof', view: 'sig' }, labels: [],
    b: `<p><b>Spoofing</b> means: a transmitter imitates satellites. The receiver follows the false signals and calculates a position and a time that are <b>wrong, but look valid</b>.</p>
<ul><li>All false signals come from <b>one direction</b> and are <b>equally strong</b>.</li><li>The receiver is happy. It may show no fault at all.</li><li>Compare with jamming: there the position is missing. Here it lies.</li></ul>`,
    acts: [['sig:ok', 'Normal'], ['sig:jam', 'Jamming'], ['sig:spoof', 'Spoofing'], ['view:pfd', 'PFD']],
    x: 'Spoofing = false signals that lead to a false position, navigation and time solution. It is harder to detect than jamming and more dangerous.',
    q: { q: 'What is the main difference between spoofing and jamming?', a: ['Spoofing only affects light aircraft', 'Spoofing gives a wrong solution that can look valid', 'Spoofing is always weaker than jamming', 'Spoofing works only on the ground'], c: 1, why: 'Jamming takes the position away. Spoofing replaces it with a false one.' } },
  { t: 'How far does it reach?', s: 'Height helps the jammer', set: { rx: { tx: 'ship', w: 2000, alt: 35000, d: 250000, kind: 'jam' }, view: 'map' }, labels: ['Transmitter'],
    b: `<p>GNSS frequencies travel in a <b>straight line</b>. A transmitter on the surface reaches you only if you can «see» it. So the higher you fly, the larger the disturbed area.</p>
<ul><li>Red: here an aircraft at the chosen altitude loses GPS.</li><li>Go down to 2,000 ft and see the area shrink. The Troodos mountains on Cyprus throw a shadow.</li></ul>`,
    acts: [['al:35000', 'FL350'], ['al:10000', '10,000 ft'], ['al:2000', '2,000 ft'], ['view:over', 'From the side'], ['tab:reach', 'All settings']],
    x: 'Line of sight limits the range: about 230 NM at FL350 for a transmitter at sea level. Terrain gives protection at low altitude.',
    q: { q: 'Which aircraft is most likely to be affected by a distant jammer on the ground?', a: ['One on the apron behind a hangar', 'One in a valley at low altitude', 'One parked inside a hangar', 'One in cruise at FL370'], c: 3, why: 'At high altitude the line of sight reaches several hundred kilometres.' } },
  { t: 'A jammer in a van', s: 'Small device, big trouble', set: { rx: { tx: 'van', w: 0.02, alt: 1500, d: 1200, kind: 'jam' }, view: 'over' }, labels: ['Jammer in a van'],
    b: `<p>Some drivers use a small jammer so that their company cannot track the vehicle. This is <b>illegal</b>. If they drive past an airport, GPS there can fail.</p>
<ul><li>Here the device has only 20 mW. It still disturbs an area of about 1 km.</li><li>Four times the power gives twice the range.</li></ul>`,
    acts: [['pw:0.02', '20 mW'], ['pw:0.08', '80 mW'], ['pw:1', '1 W'], ['view:map', 'From above'], ['tx:ship', 'Back to the ship']],
    x: 'Sources: military activity near conflict zones, personal privacy devices, repeaters in hangars, faulty transmitters. NOTAMs warn only of what is known.',
    q: { q: 'A jammer gets four times the power. What happens to its range in free space?', a: ['It doubles', 'It stays the same', 'It becomes four times larger', 'It becomes sixteen times larger'], c: 0, why: 'Power falls with the square of the distance. Four times the power is enough for twice the distance.' } },
  { g: 'What it does to the aircraft' },
  { t: 'Who needs GNSS?', s: 'More than the map', set: { sys: 'ok', view: 'sys' }, labels: ['GPS antennas', 'GPS receivers', 'FMS'],
    b: `<p>GPS does not only give the position to the FMS. The same receivers also give <b>time</b>, <b>altitude</b> and <b>ground speed</b> to many other systems.</p>
<ul><li>Tap a box, or change the signal, and see who suffers.</li><li>VOR, DME, ILS and the radio altimeter do <b>not</b> need GNSS.</li></ul>`,
    acts: [['sig:ok', 'Normal'], ['sig:jam', 'Jamming'], ['sig:spoof', 'Spoofing'], ['tab:sys', 'List of systems']],
    x: 'Possible effects: RNP lost, ADS-B lost or false, TAWS look-ahead lost or false alerts, wrong clock, CPDLC problems, HUD and synthetic vision degraded.',
    q: { q: 'Which system keeps working normally without GNSS?', a: ['ADS-B Out', 'RNP approach', 'ILS receiver', 'Look-ahead terrain warning'], c: 2, why: 'The ILS uses its own ground transmitters. The other three need the GNSS position.' } },
  { t: 'GPS PRIMARY LOST', s: 'The FMS has a plan B', set: { scn: 'jam', at: 150, view: 'nd' }, labels: [],
    b: `<p>The jammer is stronger than the satellites. The ND shows <b>GPS PRIMARY LOST</b>. The aircraft does not get lost: the FMS keeps using the <b>IRS</b> and corrects it with ground stations.</p>
<ol><li>IRS with GPS: best.</li><li>IRS with <b>DME/DME</b>: two DME stations.</li><li>IRS with VOR/DME, close to the station.</li><li>IRS alone.</li></ol>`,
    acts: [['view:nd', 'Navigation display'], ['view:map', 'The two DMEs'], ['view:ecam', 'ECAM'], ['skip:0', 'Again']],
    x: 'Usual order of FMS position updating: GNSS, DME/DME, VOR/DME, IRS only. The exact logic depends on the aircraft type.',
    q: { q: 'GNSS is lost over land. Which source does an FMS normally use next to correct the IRS?', a: ['The weather radar', 'DME/DME', 'The NDB', 'The radio altimeter'], c: 1, why: 'Two DME distances give an accurate position if the angle between the stations is good.' } },
  { t: 'Alone with the IRS', s: 'Uncertainty grows', set: { scn: 'jam', opt: { nodme: 1 }, at: 200, view: 'over' }, labels: ['True position'],
    b: `<p>Far from any ground station only the <b>IRS</b> is left. It needs no signal from outside, so nobody can jam it. But it <b>drifts</b>, up to about 2 NM per hour.</p>
<ul><li>Watch <b>EPU</b> in the panel: the estimated position uncertainty. It grows with time.</li><li>If EPU is larger than the required RNP value, you may not fly that procedure.</li></ul>`,
    acts: [['scn:jam+nodme', 'IRS only'], ['scn:jam', 'With DME/DME'], ['view:nd', 'ND'], ['do:again', 'Again']],
    x: 'IRS: independent, but the error grows with time. EPU or ANP is only an estimate. It is no proof that the position is right.',
    q: { q: 'What happens to the position after a long time with IRS only?', a: ['It gets better', 'It jumps to the nearest airport', 'It fails after ten minutes', 'It slowly drifts away'], c: 3, why: 'Small sensor errors add up. That is why the IRS is normally corrected from outside.' } },
  { g: 'Jamming on the way' },
  { t: 'Into the red area', s: 'Zürich to Larnaca at FL350', set: { scn: 'jam', view: 'over' }, labels: ['True position', 'Transmitter'],
    b: `<p>Your A321neo flies towards Cyprus. When it enters the red area, GPS is gone. Watch the panel: which lines change?</p>
<ul><li>The aircraft stays on the route. DME/DME helps.</li><li>ADS-B has <b>no position to send</b>.</li><li>The look-ahead part of the terrain system is lost.</li></ul>`,
    acts: [['skip:0', 'Jump to the start'], ['view:ecam', 'ECAM'], ['view:nd', 'ND'], ['crew:tell', 'Tell ATC'], ['do:again', 'Again']],
    x: 'Jamming: do the ECAM or EICAS actions, check the position with other navaids, tell ATC. In a region with known interference, expect it.',
    q: { q: 'GPS is lost in cruise. The FMS uses DME/DME. What is a sensible first step?', a: ['Check the position with other navaids and tell ATC', 'Descend at once', 'Switch off both IRS', 'Fly back to the departure airport'], c: 0, why: 'The aircraft still navigates. Check it with other sources, and tell ATC what you have lost.' } },
  { t: 'Out of the area', s: 'Is GPS really back?', set: { scn: 'out', at: 270, view: 'over' }, labels: ['True position'],
    b: `<p>On the way home you leave the area. The signal returns, and the FMS uses GPS again. But do not trust it at once.</p>
<ul><li>Compare time, position, altitude and ground speed for <b>several minutes</b>.</li><li>Some receivers need a long time to recover. In a large study, some needed <b>more than 30 minutes</b>.</li><li>If you took GPS out of the FMS, remember to put it back.</li></ul>`,
    acts: [['view:nd', 'ND'], ['view:map', 'From above'], ['gps:0', 'GPS off in the FMS'], ['gps:1', 'GPS on again'], ['do:again', 'Again']],
    x: 'After the area: check that GNSS data are correct, then restore the normal configuration. Effects can last until the receiver is reset on the ground.',
    q: { q: 'GPS shows a position again after an interference area. What do you do?', a: ['Trust it at once', 'Never use it again on any flight', 'Compare it with other sources before you use it', 'Declare an emergency'], c: 2, why: 'A receiver can still hold false data. Several minutes of matching values are a good sign.' } },
  { g: 'When GPS lies' },
  { t: 'Suddenly in Beirut', s: 'The position jumps', set: { scn: 'jump', at: 158, view: 'map' }, labels: ['True position', 'GPS position'],
    b: `<p>First GPS is lost for a short time. Then it comes back, and says you are parked at <b>Beirut airport</b>, 300 km away.</p>
<ul><li>GPS altitude: 87 ft. Ground speed: 0 kt. You are at FL350.</li><li>The FMS sees that the jump is impossible and <b>rejects</b> GPS: «NAV FM/GPS POS DISAGREE».</li><li>Not every aircraft type rejects it so well.</li></ul>`,
    acts: [['view:map', 'Two positions'], ['view:ecam', 'ECAM'], ['view:chase', 'Real aircraft'], ['gps:0', 'GPS off in the FMS'], ['skip:40', 'Again']],
    x: 'Typical signs: position disagreement, jump of the clock, wrong GPS altitude, ground speed that makes no sense, EPU rising quickly.',
    q: { q: 'You are at FL350. GPS altitude shows 87 ft and ground speed 0 kt. What is the likely cause?', a: ['Blocked static port', 'Strong headwind', 'Engine failure', 'Spoofing'], c: 3, why: 'Several GPS values are wrong together, while the other instruments are normal.' } },
  { t: 'The slow pull', s: 'The most dangerous kind', set: { scn: 'drag', view: 'over' }, labels: ['True position', 'GPS position'],
    b: `<p>Here the false position moves away slowly, about 1 NM per minute. There is no jump, so the FMS <b>believes</b> it. The autopilot keeps the <b>false</b> position on the route. The real aircraft drifts to the other side.</p>
<ul><li>Look at the ND: it looks perfect.</li><li>Then look at the panel: <b>IRS</b> and <b>VOR/DME</b> do not agree with GPS.</li></ul>`,
    acts: [['skip:300', 'Jump ahead'], ['view:nd', 'The perfect map'], ['gps:0', 'GPS off in the FMS'], ['view:map', 'From above'], ['do:again', 'Again']],
    x: 'Slow spoofing may cause no message at all. Only a comparison with independent sources shows it: IRS, VOR/DME, radar, or a look outside.',
    q: { q: 'Slow spoofing: the ND shows the aircraft exactly on track. Where is it really?', a: ['Exactly on track', 'Possibly miles away from the track', 'Always at the transmitter', 'At the last waypoint'], c: 1, why: 'The autopilot steers the false position along the route. The true position moves off.' } },
  { t: 'Flying in circles', s: 'Strange patterns', set: { scn: 'circ', at: 175, view: 'map' }, labels: ['True position', 'GPS position'],
    b: `<p>Some spoofers send a position that moves. Here GPS says that you fly <b>circles</b> near the coast. You fly straight ahead.</p>
<ul><li>Places and patterns often change from week to week.</li><li>The false position is often <b>not</b> the place of the transmitter.</li></ul>`,
    acts: [['view:map', 'From above'], ['view:nd', 'ND'], ['gh:0', 'Hide GPS'], ['gh:1', 'Show GPS'], ['skip:50', 'Again']],
    x: 'Spoofed positions can stand still, move in circles or follow a realistic path. Current reports and NOTAMs help you to prepare.',
    q: { q: 'What does a spoofed position tell you about the transmitter?', a: ['It is exactly there', 'It is always at an airport', 'Nothing certain about its place', 'It is above you'], c: 2, why: 'The transmitter can imitate any position. It may be far away from it.' } },
  { t: 'The clock jumps', s: 'GPS also gives the time', set: { scn: 'jump', at: 170, view: 'seat' }, labels: [],
    b: `<p>Look at the panel: the aircraft clock shows <b>14:02</b>, your watch <b>10:45</b>. The false signals also carry a false time.</p>
<ul><li><b>CPDLC</b> puts a time on each message. With a wrong time, messages can be rejected.</li><li>Set the clock to <b>INT</b> before the area. Then it runs by itself.</li><li>Take a watch with the right time.</li></ul>`,
    acts: [['clk:gps', 'Clock on GPS'], ['clk:int', 'Clock on INT'], ['crew:tell', 'Tell ATC'], ['view:ecam', 'ECAM'], ['skip:55', 'Again']],
    x: 'Time is one of the best spoofing detectors. Compare the aircraft clock with a watch, or ask ATC: «Request time check».',
    q: { q: 'Why does a wrong aircraft time matter?', a: ['Data link messages can be rejected', 'The engines need it for ignition', 'The altimeter uses it', 'The ILS switches off'], c: 0, why: 'CPDLC messages carry a time. If it does not fit, the system may discard them.' } },
  { t: '«Terrain, pull up!» at FL350', s: 'A false alert', set: { scn: 'jump', at: 192, view: 'pfd' }, labels: [],
    b: `<p>The terrain system also believes GPS: it thinks you are at <b>87 ft</b> next to the Lebanon mountains. So it shouts <b>PULL UP</b>, although you are 35,000 ft high.</p>
<ul><li>The look-ahead function compares GPS position and altitude with a map.</li><li>The <b>basic</b> function uses the radio altimeter. It is not fooled.</li><li>If your procedures allow it, TERR is switched off before the area.</li></ul>`,
    acts: [['view:nd', 'Terrain on the ND'], ['terr:0', 'TERR off'], ['crew:pull', 'Pull up'], ['view:map', 'Why?'], ['skip:88', 'Again']],
    x: 'In 2024 and later, crews reported false PULL UP alerts in cruise and on approach. Unnecessary climbs in cruise are a risk for other traffic.',
    q: { q: 'Which part of the terrain system does not depend on GPS?', a: ['The look-ahead alert', 'The terrain picture on the ND', 'The runway alert', 'The basic modes with the radio altimeter'], c: 3, why: 'The radio altimeter measures the height above the ground directly with radio waves.' } },
  { t: 'What the controller sees', s: 'ADS-B repeats the lie', set: { scn: 'drag', at: 520, view: 'map' }, labels: ['True position', 'GPS position'],
    b: `<p>ADS-B sends the GPS position. If GPS lies, ADS-B lies too. <b>Radar</b> measures by itself and sees the real aircraft.</p>
<ul><li>Orange: what radar sees. Pink: what ADS-B says.</li><li>The controller can tell you where you really are, and give you headings.</li><li>Ask as soon as you have a doubt.</li></ul>`,
    acts: [['crew:tell', 'Ask ATC'], ['lat:hdg', 'Fly ATC headings'], ['gps:0', 'GPS off in the FMS'], ['lat:nav', 'NAV again'], ['skip:414', 'Again']],
    x: 'ADS-B needs GNSS. Primary and secondary radar and multilateration are independent of the GNSS position on board.',
    q: { q: 'GPS on board is spoofed. Which surveillance shows the true position?', a: ['ADS-B', 'Secondary radar', 'ADS-C', 'All of them'], c: 1, why: 'Secondary radar measures direction and distance itself. ADS-B and ADS-C only pass on the position from on board.' } },
  { t: 'Spoofed at the gate', s: 'A bad start for the IRS', set: { scn: 'gnd', at: 70, view: 'map' }, labels: ['True position', 'GPS position'],
    b: `<p>You stand in Larnaca and align the IRS. If it takes the start position from a spoofed GPS, it begins the flight in <b>Beirut</b>. The error stays for the whole flight.</p>
<ul><li>Before the flight, do a <b>full alignment</b>.</li><li>Enter the true gate position, and check it.</li><li>An IRS that was aligned correctly is not disturbed by spoofing in flight. Some <b>hybrid</b> systems with GPS are an exception.</li></ul>`,
    acts: [['view:nd', 'ND: where are we?'], ['crew:gate', 'Enter the gate position'], ['view:chase', 'At the stand'], ['do:again', 'Again']],
    x: 'A pure IRS is immune to jamming and spoofing after a correct alignment. A wrong start position means a wrong position during the whole flight.',
    q: { q: 'When can spoofing mislead a pure IRS without GPS input in flight?', a: ['During the alignment on the ground', 'At any time in cruise', 'Only over water', 'Only in a turn'], c: 0, why: 'The IRS needs one correct start position. After that it only measures its own movement.' } },
  { g: 'What the crew does' },
  { t: 'Compare, compare, compare', s: 'Find the liar', set: { scn: 'drag', at: 420, view: 'nd' }, labels: [],
    b: `<p>No light says «spoofing». You find it by comparing sources that <b>do not depend on each other</b>.</p>
<ul><li><b>Position</b>: GPS with IRS and VOR/DME.</li><li><b>Altitude</b>: GPS with the barometric altimeter.</li><li><b>Speed</b>: ground speed with TAS and wind.</li><li><b>Time</b>: clock with your watch.</li></ul>
<p>On this ND the needle of VOR LCA and its distance are independent of GPS.</p>`,
    acts: [['view:nd', 'VOR LCA'], ['view:map', 'The truth'], ['scn:jump', 'Compare: jump'], ['scn:drag', 'Slow pull']],
    x: 'Raw data from VOR/DME are a simple and strong check. Two values from the same GPS are not a check.',
    q: { q: 'Which is a real cross-check of the GPS position?', a: ['The ADS-B position', 'The second GPS receiver', 'Bearing and distance from a VOR/DME', 'The GPS altitude'], c: 2, why: 'VOR/DME uses other transmitters. Both GPS receivers hear the same false signals.' } },
  { t: 'Prepare before the area', s: 'Half the work is done early', set: { scn: 'jump', opt: { pre: 1 }, view: 'map' }, labels: ['True position', 'GPS position'],
    b: `<p>This crew prepared. The false signals are the same as before, but almost nothing happens in the cockpit.</p>
<ul><li>On the ground: NOTAMs, full IRS alignment, an alternate with a <b>non-GNSS</b> approach, more fuel.</li><li>Before the area, if your procedures say so: GPS out of the FMS, clock on INT, TERR off.</li><li>Brief it: who flies, who checks?</li></ul>`,
    acts: [['scn:jump+pre', 'Prepared'], ['scn:jump', 'Not prepared'], ['skip:100', 'Jump ahead'], ['view:pfd', 'PFD']],
    x: 'Operators should plan alternates and approaches without GNSS. Which switches you use depends on the manual of your aircraft type.',
    q: { q: 'Your route leads through a region with known spoofing. What belongs to the preparation?', a: ['A route with RNP approaches only', 'Less fuel, to be lighter', 'Switching off the VORs', 'An alternate with an approach that does not need GNSS'], c: 3, why: 'If GNSS is lost for the rest of the flight, you still need a safe way to land.' } },
  { t: 'Tell ATC', s: 'Clear words', set: { scn: 'jam', at: 150, view: 'seat' }, labels: [],
    b: `<p>ATC must know what you can no longer do. Your report also warns the crews behind you.</p>
<ul><li>«<b>Basic GNSS unavailable</b> due to interference.»</li><li>«<b>Unable RNAV</b> due equipment.»</li><li>«<b>Request time check</b>.»</li><li>After an alert: say that you climb, and which level you pass.</li></ul>
<p>After landing, write a report and make an entry in the technical log.</p>`,
    acts: [['crew:tell', 'Tell ATC'], ['view:ecam', 'What is lost?'], ['view:map', 'Where are we?'], ['skip:20', 'Again']],
    x: 'Report GNSS interference to ATC at once, and after the flight to your operator. Use the standard phrases.',
    q: { q: 'How do you tell ATC that you have lost GNSS?', a: ['«Position unknown, mayday»', '«Basic GNSS unavailable due to interference»', '«Radar failure»', '«Request higher level»'], c: 1, why: 'The standard phrase says what is missing and why. ATC then knows that RNP procedures are not possible.' } },
  { g: 'On the approach' },
  { t: 'RNP approach without GPS', s: 'Go around in time', set: { scn: 'rnp', view: 'chase' }, labels: [],
    b: `<p>You fly an <b>RNP approach</b> to runway 22 in Larnaca. Shortly after the start GPS is lost. This approach needs GNSS. Without it you may <b>not continue</b>, unless you see the runway and may land visually.</p>
<ul><li>PFD and ND: GPS PRIMARY LOST.</li><li>Go around, climb, and ask for another approach.</li></ul>`,
    acts: [['crew:ga', 'Go around'], ['view:pfd', 'PFD'], ['view:nd', 'ND'], ['view:seat', 'From the seat'], ['do:again', 'Again']],
    x: 'Loss of RNP capability on an RNP approach: go around, if there is no visual contact that allows you to continue. DME/DME is not enough for the final approach.',
    q: { q: 'On final of an RNP approach in cloud, RNP capability is lost. What now?', a: ['Go around', 'Continue with the IRS to the minimum', 'Continue with double the speed', 'Wait 30 seconds below the minimum'], c: 0, why: 'The required accuracy and monitoring are no longer available. Below terrain and obstacles there is no margin.' } },
  { t: 'The ILS does not care', s: 'Old technology helps', set: { scn: 'ils', opt: { pre: 1 }, view: 'chase' }, labels: [],
    b: `<p>Same area, false GPS. But this crew flies the <b>ILS</b>. Localizer and glide path come from antennas beside the runway. The aircraft lands normally.</p>
<ul><li>GPS says «Beirut». The ILS does not notice.</li><li>That is why ILS, VOR and DME must stay in service.</li></ul>`,
    acts: [['view:pfd', 'Localizer and glide path'], ['view:nd', 'ND'], ['view:seat', 'From the seat'], ['do:again', 'Again']],
    x: 'ILS, VOR, DME and radar vectors are independent of GNSS. In April 2024 Finnair stopped its flights to Tartu for a month, because the approaches there needed GPS.',
    q: { q: 'GNSS is spoofed at the destination. Which approach is the best choice?', a: ['RNP APCH', 'RNP AR', 'ILS', 'GBAS (GLS)'], c: 2, why: 'The other three need GNSS signals. GBAS only corrects GNSS, it does not replace it.' } },
  { t: '«Pull up!» on final', s: 'True or false?', set: { scn: 'ils', at: 46, view: 'pfd' }, labels: [],
    b: `<p>You are on the ILS. The terrain system still has a false GPS position and shouts <b>PULL UP</b>. Here you can look outside. In cloud or at night you cannot. Would you be sure that it is only the spoofing?</p>
<ul><li>Near the ground, react <b>at once</b>. Follow the procedure for a terrain alert.</li><li>Look for the reason at a safe altitude.</li><li>In January 2025 a flight broke off its landing in Vilnius after such an alert and diverted to Warsaw.</li></ul>`,
    acts: [['crew:pull', 'Pull up'], ['view:chase', 'The truth outside'], ['view:nd', 'ND'], ['skip:34', 'Again']],
    x: 'Too many false alerts make crews ignore the real one. In doubt a terrain alert is real, above all at low altitude, in cloud or at night.',
    q: { q: 'In cloud at 1,200 ft you get «Pull up». You know that GPS was spoofed before. What do you do?', a: ['Ignore it, it is false', 'Ask ATC if it is real', 'Switch TERR off and continue', 'Pull up at once'], c: 3, why: 'You cannot prove in a few seconds that it is false. A needless climb costs minutes. The other mistake costs lives.' } },
  { t: 'Now you', s: 'Jamming, spoofing or normal?', set: { game: 'drag', view: 'nd' }, labels: [],
    b: `<p>You get the values, but no colours and no hints. Compare the sources. Then decide: <b>jamming</b>, <b>spoofing</b>, or everything normal?</p>
<ul><li>If everything is normal, press nothing.</li><li>Find the slow pull before it takes you far away.</li></ul>`,
    acts: [['game:jam', 'Jamming'], ['game:spoof', 'Spoofing'], ['game:new', 'New round'], ['view:pfd', 'PFD'], ['tab:game', 'Your results']],
    x: 'Order of thinking: Is GPS there? Do time, altitude and speed make sense? Do IRS and VOR/DME agree with the position?',
    q: { q: 'GPS works without a fault message, clock and altitude are right, but VOR/DME shows you 4 NM off the FMS position. What do you suspect?', a: ['Jamming', 'Slow spoofing', 'A wrong altimeter setting', 'Nothing, this is normal'], c: 1, why: 'The independent source disagrees. A slow pull changes only the position at first.' } },
];
/* ENDE LEKTIONEN */
const lessonItems = LESSONS.filter(l => !l.g);
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'gnss-stoerung', open: setupLesson, act, isActive: isAct }); }
function setupLesson(k) {
  const s = lessonItems[k].set; S.slow = 1; S.gh = true; S.sel = '';
  if (s.game) { newRound(s.game); } else if (s.rx) { S.rx = Object.assign({}, s.rx); reach({}); } else if (s.sys) { demo(s.sys); S.mode = 'sys'; } else if (s.sig) { S.mode = 'fly'; demo(s.sig); } else { S.mode = 'fly'; start(s.scn, Object.assign({}, s.opt)); if (s.at) { let n = 0; while (!fl.end && fl.t < s.at && n++ < 9000) step(fl, 0.2); fl.hold = 4; updTrails(true); } }
  go(s.view, true); syncUi();
}
