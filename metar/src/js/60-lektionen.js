// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» lädt einen Bericht und stellt Ansicht, Zeit und Kategorie ein.
// Inhalt nach EASA-Lernzielen 050.10.01/050.10.02 (METAR, SPECI, TAF, Trend), ICAO Annex 3 und SERA.5005; Anflugminima und
// Anflugverbot nach EASA Air OPS (CAT.OP.MPA.305).
const M = s => 'METAR LSZH 151150Z ' + s;
const LESSONS = [
  { g: 'Reading a METAR' },
  { t: 'Reading the model', s: 'A METAR becomes the sky over Zürich',
    set: { ex: 'cavok', view: 'over' },
    b: `<p>A <b>METAR</b> is the routine weather report of an aerodrome, issued every 30 minutes. A <b>SPECI</b> is a special report between two METARs when the weather changes a lot. This model reads the report and builds the sky over Zürich (LSZH) from it.</p>
<p>The groups always come in the same order: station, day and time in UTC, wind, visibility, RVR, weather, cloud, temperature and dew point, QNH, then recent weather, wind shear and the trend.</p>
<ul><li>Type your own report in the <b>METAR</b> tab, or pick an example.</li><li>An A321neo flies the ILS to runway 14 in the weather you set. Look at it from the outside, from the runway or from the cockpit.</li></ul>`,
    acts: [['view:over', 'Overview'], ['view:rwy', 'On the runway'], ['view:cock', 'Cockpit'], ['view:side', 'From the side']],
    x: 'Order of a METAR: identifier, ICAO location, day/time (UTC, Z), wind, visibility, RVR, present weather, cloud, temperature/dew point, QNH, supplementary information (RE, WS), trend. All times are UTC.',
    q: { q: 'What does "METAR LSZH 151150Z" tell you?', a: ['Routine report for Zürich, 15th of the month, 11:50 UTC', 'Forecast for Zürich, valid from 11:50 to 15:00 UTC', 'Special report for Zürich, 15:11 local time', 'Routine report for Zürich, 11:50 local time on the 15th'], c: 0, why: 'DDHHMMZ: day 15, 11:50, Z = UTC. METARs never use local time.' } },
  { t: 'Wind and the windsock', s: 'Direction, speed, gusts, variable',
    set: { m: M('06018G30KT 9999 SCT035 BKN045 02/M05 Q1028 NOSIG'), view: 'rwy' },
    b: `<p>The wind group gives the direction the wind blows <b>from</b>, in degrees <b>true</b>, and the mean speed over 10 minutes: <b>06018KT</b> is 18 kt from 060°.</p>
<ul><li><b>G30</b>: gusts to 30 kt. Gusts are reported when they exceed the mean by 10 kt or more.</li><li><b>160V220</b>: the direction varies between 160° and 220° (variation of 60° or more, mean speed 3 kt or more).</li><li><b>VRB02KT</b>: variable, usually when the speed is below 3 kt. <b>00000KT</b>: calm.</li><li>The windsock points downwind. It is fully stretched at about 15 kt; in gusts it jumps.</li></ul>`,
    acts: [['m:' + M('00000KT 9999 FEW040 05/M01 Q1024'), 'Calm'], ['m:' + M('VRB02KT 9999 FEW040 05/M01 Q1024'), 'VRB02KT'], ['m:' + M('24008KT 9999 FEW040 08/02 Q1018'), '24008KT'], ['m:' + M('06018G30KT 9999 SCT035 BKN045 02/M05 Q1028 NOSIG'), 'Bise 06018G30KT'], ['m:' + M('19022G38KT 160V220 9999 FEW080 BKN180 19/M02 Q0998'), 'Föhn 160V220']],
    x: 'METAR and TAF wind: true north. ATIS and the tower give magnetic direction. Gusts: when 10 kt or more above the mean. dddVddd: variation ≥ 60° and < 180° with ≥ 3 kt.',
    q: { q: 'What does 19022G38KT 160V220 mean?', a: ['From 190° true at 22 kt, gusts 38 kt, direction varying between 160° and 220°', 'Towards 190° at 22 kt, gusts 38 kt, between 16:00 and 22:00 UTC', 'From 190° magnetic, 22 to 38 kt, visibility 160 to 220 m', 'From 190° true at 38 kt, lulls to 22 kt'], c: 0, why: 'Direction is where the wind comes from, in degrees true. G gives the gusts; dddVddd the range of directions.' } },
  { t: 'Visibility', s: 'Metres, 9999 and the lowest visibility',
    set: { m: M('24006KT 6000 BR SCT008 BKN020 06/04 Q1018'), view: 'over' },
    b: `<p>Visibility is given in <b>metres</b> with four digits. <b>9999</b> means 10 km or more, <b>0000</b> less than 50 m. It is the <b>prevailing</b> visibility: reached or exceeded in at least half of the circle around the station.</p>
<ul><li>If the visibility in one direction is much lower, it is added with the direction: <b>3000 1200SW</b>. This is done when it is below 1,500 m, or below half the prevailing visibility and below 5,000 m.</li><li>In the 3D view everything farther away than the visibility fades into the haze.</li></ul>`,
    acts: [['m:' + M('24006KT 9999 SCT030 10/04 Q1018'), '9999'], ['m:' + M('24006KT 6000 BR SCT008 BKN020 06/04 Q1018'), '6000 BR'], ['m:' + M('24006KT 3000 1200SW BR SCT008 BKN020 06/05 Q1018'), '3000 1200SW'], ['m:' + M('VRB02KT 0800 FG BKN002 03/03 Q1022'), '0800 FG'], ['view:rwy', 'On the runway']],
    x: 'Visibility in metres; 9999 = 10 km or more. Minimum visibility with direction when < 1,500 m, or < 50 % of the prevailing visibility and < 5,000 m.',
    q: { q: 'A METAR shows "4000 1400NE". What does it mean?', a: ['Prevailing visibility 4 km, lowest visibility 1,400 m towards the north-east', 'Visibility 4,000 ft, cloud at 1,400 ft in the north-east', 'Visibility between 1,400 and 4,000 m', 'RVR 4,000 m, falling to 1,400 m'], c: 0, why: 'The second group is the minimum visibility with its direction.' } },
  { t: 'Runway visual range', s: 'RVR and the runway lights',
    set: { ex: 'fog', view: 'rwy' },
    b: `<p>The <b>runway visual range (RVR)</b> is the distance over which a pilot on the centreline can see the runway markings or the lights. Instruments beside the runway, <b>transmissometers</b>, measure it at the touchdown zone, the middle and the end.</p>
<ul><li>It is in the METAR when the visibility or the RVR is below 1,500 m: <b>R14/0350N</b> is 350 m on runway 14, no change.</li><li><b>U</b> up, <b>D</b> down, <b>N</b> no change. <b>P2000</b>: more than 2,000 m. <b>M0050</b>: less than 50 m. <b>0275V0450</b>: varies.</li><li>Bright lights are seen farther than objects, so the RVR is often higher than the visibility. In the 3D view the lights fade at the RVR.</li></ul>`,
    acts: [['m:' + M('00000KT 0800 R14/1200N FG VV002 02/02 Q1027'), 'RVR 1,200 m'], ['m:' + M('00000KT 0300 R14/0550N FG VV001 02/02 Q1027'), 'RVR 550 m'], ['m:' + M('00000KT 0100 R14/0175D FG VV001 02/02 Q1027'), 'RVR 175 m'], ['view:cock', 'Cockpit']],
    x: 'RVR in METAR when visibility or RVR < 1,500 m. Runway designator, value in metres, tendency U/D/N; P = above the highest value that can be measured, M = below the lowest.',
    q: { q: 'What does R14/M0050 mean?', a: ['RVR on runway 14 below 50 m', 'RVR on runway 14 more than 50 m', 'Minimum visibility 50 m to the east of runway 14', 'Runway 14 wet, braking action medium'], c: 0, why: 'M = less than the lowest value the instrument can measure, P = more than the highest.' } },
  { t: 'Present weather', s: 'Intensity, descriptor, phenomenon',
    set: { m: M('22014KT 4000 -RA BR FEW006 BKN012 OVC025 07/06 Q1004'), view: 'rwy' },
    b: `<p>Present weather is built from up to three parts: <b>intensity</b> (− light, none moderate, + heavy), a <b>descriptor</b> and the <b>phenomenon</b>.</p>
<ul><li>Descriptors: MI shallow, BC patches, PR partial, DR low drifting, BL blowing, SH showers, TS thunderstorm, FZ freezing.</li><li>Precipitation: DZ drizzle, RA rain, SN snow, SG snow grains, PL ice pellets, GR hail, GS small hail. Obscuration: <b>BR mist (1,000–5,000 m)</b>, <b>FG fog (below 1,000 m)</b>, HZ haze, FU smoke.</li><li><b>VC</b> means in the vicinity: 8 to 16 km from the aerodrome.</li></ul>`,
    acts: [['m:' + M('22014KT 4000 -RA BR FEW006 BKN012 OVC025 07/06 Q1004'), '-RA BR'], ['m:' + M('22014KT 1500 +RA BKN005 OVC012 07/06 Q1004'), '+RA'], ['m:' + M('25016G28KT 6000 SHRA FEW020TCU SCT040 14/10 Q1009'), 'SHRA'], ['m:' + M('03006KT 2500 -SN BKN008 OVC015 M01/M02 Q1010'), '-SN'], ['m:' + M('00000KT 0300 FZFG VV001 M02/M02 Q1030'), 'FZFG'], ['m:' + M('VRB02KT 4000 HZ NSC 30/14 Q1016'), 'HZ']],
    x: 'BR: visibility 1,000–5,000 m with water droplets; FG: below 1,000 m (BCFG, MIFG, PRFG may be reported with higher visibility). HZ: dry particles, visibility ≤ 5,000 m. FZ: supercooled droplets. VC: 8–16 km.',
    q: { q: 'What does FZRA mean?', a: ['Freezing rain: supercooled drops that freeze on impact', 'Rain and fog', 'Rain mixed with snow', 'Rain showers in the vicinity'], c: 0, why: 'FZ = freezing: the drops are supercooled and freeze when they hit the aircraft or the ground.' } },
  { t: 'Cloud amount and height', s: 'Oktas, feet above the aerodrome',
    set: { m: M('24008KT 9999 FEW015 SCT030 BKN060 09/03 Q1015'), view: 'side' },
    b: `<p>The amount is given in eighths of the sky (<b>oktas</b>): <b>FEW</b> 1–2, <b>SCT</b> 3–4, <b>BKN</b> 5–7, <b>OVC</b> 8.</p>
<ul><li>The height of the base follows in hundreds of feet <b>above the aerodrome</b>: BKN015 is 1,500 ft above Zürich (1,416 ft), about 2,900 ft above sea level.</li><li>Only two cloud types are named: <b>CB</b> cumulonimbus and <b>TCU</b> towering cumulus.</li><li><b>NSC</b>: no significant cloud. <b>NCD</b>: no cloud detected by an automatic station. <b>VV002</b>: sky obscured, vertical visibility 200 ft.</li></ul>`,
    acts: [['m:' + M('24008KT 9999 FEW015 09/03 Q1015'), 'FEW015'], ['m:' + M('24008KT 9999 SCT015 09/03 Q1015'), 'SCT015'], ['m:' + M('24008KT 9999 BKN015 09/03 Q1015'), 'BKN015'], ['m:' + M('24008KT 9999 OVC015 09/03 Q1015'), 'OVC015'], ['view:over', 'Overview']],
    x: 'FEW 1–2, SCT 3–4, BKN 5–7, OVC 8 oktas. Heights in METAR and TAF: above aerodrome elevation. Only CB and TCU are named. NSC: no cloud below 5,000 ft or MSA and no CB/TCU, but CAVOK not possible.',
    q: { q: 'Zürich (1,416 ft) reports BKN015. Roughly where is the cloud base above sea level?', a: ['About 2,900 ft', '1,500 ft', 'About 15,000 ft', '84 ft'], c: 0, why: '1,500 ft above the aerodrome + 1,416 ft elevation ≈ 2,900 ft above sea level.' } },
  { t: 'Ceiling', s: 'The lowest layer that counts',
    set: { m: M('24008KT 8000 FEW005 SCT009 BKN014 OVC030 07/05 Q1011'), view: 'side' },
    b: `<p>The <b>ceiling</b> is the height of the base of the lowest cloud layer below 20,000 ft that covers <b>more than half the sky</b>: the lowest BKN or OVC. FEW and SCT do not count. When the sky is obscured, the vertical visibility is used.</p>
<ul><li>Here: FEW at 500 ft, SCT at 900 ft, but the ceiling is the BKN at 1,400 ft.</li><li>For VFR in the control zone you need a ground visibility of 5 km and a ceiling of 1,500 ft (SERA.5005). Below that, only special VFR.</li></ul>`,
    acts: [['m:' + M('24008KT 8000 FEW005 SCT009 BKN014 OVC030 07/05 Q1011'), 'BKN014'], ['m:' + M('24008KT 9999 SCT004 SCT008 BKN025 08/05 Q1011'), 'SCT, SCT, BKN025'], ['m:' + M('24008KT 6000 BKN007 OVC012 06/05 Q1011'), 'BKN007'], ['tab:metar', 'See "What it means"']],
    x: 'Ceiling (EASA): height above ground of the base of the lowest layer below 6,000 m (20,000 ft) covering more than half the sky, i.e. the lowest BKN or OVC.',
    q: { q: 'METAR: SCT005 BKN009 OVC020. What is the ceiling?', a: ['900 ft', '500 ft', '2,000 ft', 'There is no ceiling'], c: 0, why: 'SCT is not more than half the sky. The lowest BKN or OVC is at 900 ft.' } },
  { t: 'CAVOK', s: 'Ceiling and visibility OK',
    set: { ex: 'cavok', view: 'over' },
    b: `<p><b>CAVOK</b> replaces visibility, RVR, weather and cloud when all of these are true at the same time:</p>
<ul><li>visibility <b>10 km or more</b>,</li><li><b>no cloud below 5,000 ft</b> or below the highest minimum sector altitude, whichever is higher,</li><li><b>no CB or TCU</b>,</li><li>no significant weather.</li></ul><p>CAVOK does not mean a clear sky: there can be cloud above 5,000 ft.</p>`,
    acts: [['m:' + M('24006KT CAVOK 08/M02 Q1031'), 'CAVOK'], ['m:' + M('24006KT 9999 BKN080 08/M02 Q1031'), '9999 BKN080'], ['m:' + M('24006KT 9999 FEW040 08/M02 Q1031'), '9999 FEW040'], ['tab:metar', 'Check: "CAVOK conditions"']],
    x: 'CAVOK: visibility ≥ 10 km, no cloud below 5,000 ft or highest MSA (whichever is greater), no CB/TCU, no significant weather. Cloud above that is possible.',
    q: { q: 'Which can be present when CAVOK is reported?', a: ['BKN at 8,000 ft', 'FEW cumulonimbus at 7,000 ft', 'Shallow fog', 'Visibility 8 km'], c: 0, why: 'Cloud above 5,000 ft (and above the MSA) is allowed, but never CB or TCU, never significant weather and never visibility below 10 km.' } },
  { t: 'Temperature, dew point and QNH', s: 'Spread and pressure',
    set: { ex: 'stratus', view: 'rwy' },
    b: `<p><b>M01/M03</b>: temperature −1 °C, dew point −3 °C. M means minus; values are in whole degrees.</p>
<ul><li>A small <b>spread</b> (temperature minus dew point) means the air is nearly saturated: fog and low cloud are likely, especially at night.</li><li><b>Q1033</b>: QNH 1033 hPa, rounded down to a whole hectopascal. In the USA <b>A2992</b> is 29.92 inHg.</li></ul>`,
    acts: [['m:' + M('06008KT 7000 OVC014 M01/M03 Q1033 NOSIG'), 'M01/M03'], ['m:' + M('19022G38KT 160V220 9999 FEW080 BKN180 19/M02 Q0998'), 'Föhn 19/M02'], ['m:' + M('00000KT 0300 R14/0450N FG VV001 02/02 Q1027'), 'Spread 0: fog']],
    x: 'Temperature and dew point in whole °C, M = minus. QNH in whole hPa, rounded down. Spread ≤ 2–3 °C: watch for fog and low stratus.',
    q: { q: 'What does 04/M02 mean?', a: ['Temperature 4 °C, dew point −2 °C', 'Temperature −4 °C, dew point 2 °C', 'Wind 040° at 2 kt', 'Temperature 4 °C, maximum −2 °C'], c: 0, why: 'Temperature first, dew point second; M stands for minus.' } },
  { t: 'Trend and extra groups', s: 'NOSIG, BECMG, TEMPO, RE, WS',
    set: { ex: 'fog', view: 'over' },
    b: `<p>Many METARs end with a <b>trend</b>, a landing forecast valid for <b>2 hours</b> from the time of the observation.</p>
<ul><li><b>NOSIG</b>: no significant change expected. <b>BECMG</b>: a lasting change. <b>TEMPO</b>: temporary fluctuations. FM, TL and AT give the times.</li><li>Here <b>BECMG 0800</b>: the fog is expected to lift to 800 m. Switch between <i>Now</i> and <i>Trend group</i> in the METAR tab.</li><li>Before the trend: <b>RE</b> recent weather (since the last report, not now) and <b>WS R14</b> wind shear on runway 14.</li></ul>`,
    acts: [['tr:0', 'Now'], ['tr:1', 'After the trend'], ['tab:metar', 'METAR tab']],
    x: 'Trend: valid 2 hours from the observation time. RE: recent weather (since the previous report). WS: wind shear in the take-off or approach path.',
    q: { q: 'METAR at 07:50 UTC ends with "NOSIG". What does it mean?', a: ['No significant change expected until 09:50 UTC', 'No significant weather at the moment', 'No signal from the automatic station', 'No significant change in the last hour'], c: 0, why: 'The trend is a forecast for 2 hours from the observation time.' } },

  { g: 'On the approach' },
  { t: 'Ceiling and the decision altitude', s: 'Do you see the runway at 200 ft?',
    set: { m: M('20010KT 4000 -RA BR BKN004 OVC012 06/05 Q1008'), view: 'cock', cat: 1, t: 0 },
    b: `<p>The A321neo flies the ILS to runway 14, CAT I: decision altitude (DA) <b>200 ft</b> above the threshold, RVR at least <b>550 m</b>. Watch from the cockpit when it comes out of the cloud.</p>
<ul><li>With BKN004 the pilots break out at about 400 ft and see the approach lights long before the DA: they land.</li><li>With OVC002 or lower they are still in cloud at 200 ft: no visual reference, <b>go around</b>.</li></ul>`,
    acts: [['m:' + M('20010KT 4000 -RA BR BKN004 OVC012 06/05 Q1008'), 'BKN004'], ['m:' + M('20010KT 3000 -RA BR OVC002 06/05 Q1008'), 'OVC002'], ['view:side', 'From the side'], ['view:cock', 'Cockpit']],
    x: 'At the DA/DH the required visual reference (approach lights, threshold, touchdown zone) must be seen; otherwise go around. The ceiling is not part of the CAT I minima, only the RVR.',
    q: { q: 'At DA 200 ft you are still in cloud. What do you do?', a: ['Go around', 'Continue to 100 ft and look again', 'Continue if the RVR is above 550 m', 'Level off at 200 ft until you see the runway'], c: 0, why: 'Without the required visual reference at the DA the approach must be discontinued.' } },
  { t: 'Fog: approach ban, CAT II and III', s: 'RVR decides before 1,000 ft',
    set: { ex: 'fog', view: 'cock', cat: 1, t: 0 },
    b: `<p>If the reported RVR is below the minimum, the approach must not be continued <b>below 1,000 ft</b> above the aerodrome: the <b>approach ban</b>.</p>
<ul><li>Here RVR 350 m: CAT I needs 550 m, so the A321neo goes around at 1,000 ft.</li><li><b>CAT II</b>: DH 100 ft, RVR 300 m. <b>CAT IIIA</b>: DH below 100 ft (here 50 ft), RVR 200 m. Crew, aircraft and aerodrome must be approved; low visibility procedures (LVP) protect the ILS.</li></ul>`,
    acts: [['cat:1', 'CAT I'], ['cat:2', 'CAT II'], ['cat:3', 'CAT IIIA'], ['m:' + M('00000KT 0100 R14/0150N FG VV001 M01/M01 Q1029'), 'RVR 150 m']],
    x: 'Approach ban (EASA): if the reported RVR is below the applicable minimum, do not continue below 1,000 ft AAL (or into the final approach segment). CAT I 550 m/200 ft, CAT II 300 m/100 ft, CAT IIIA 200 m/< 100 ft.',
    q: { q: 'CAT II approach, reported RVR 250 m. At what point must you discontinue?', a: ['Before descending below 1,000 ft above the aerodrome', 'At the DH of 100 ft', 'Only if the lights are not visible at 100 ft', 'You may continue: CAT II needs 200 m'], c: 0, why: 'CAT II needs RVR 300 m. With a lower reported RVR the approach ban applies at 1,000 ft.' } },

  { g: 'TAF' },
  { t: 'Reading a TAF', s: 'Issue time, validity, base forecast',
    set: { taf: 'front', h: 2, view: 'over' },
    b: `<p>A <b>TAF</b> is the forecast for an aerodrome. <b>TAF LSZH 151100Z 1512/1618</b>: issued on the 15th at 11:00 UTC, valid from the 15th 12:00 to the 16th 18:00 UTC (30 hours).</p>
<ul><li>TAFs are valid for 9 to 30 hours. A changed forecast is marked <b>AMD</b>.</li><li>The groups are like the METAR, but without RVR, temperature and dew point (except <b>TX</b>/<b>TN</b>, maximum and minimum) and without QNH.</li><li>Move the time in the TAF tab: the sky follows the forecast.</li></ul>`,
    acts: [['tab:taf', 'TAF tab'], ['h:2', '14 UTC'], ['h:8', '20 UTC'], ['h:22', '10 UTC next day']],
    x: 'TAF: validity 9–30 h (DDHH/DDHH). No RVR, no T/Td (only TX/TN), no QNH. AMD = amended, COR = corrected.',
    q: { q: 'What is the validity of "1512/1618"?', a: ['From the 15th 12:00 to the 16th 18:00 UTC', 'From 15:12 to 16:18 UTC', 'From the 12th to the 18th of the month', 'From the 15th 12:00 for 18 hours'], c: 0, why: 'DDHH/DDHH: day and hour of the beginning and the end, in UTC.' } },
  { t: 'BECMG, TEMPO, FM and PROB', s: 'How the forecast changes',
    set: { taf: 'front', h: 4.5, view: 'rwy' },
    b: `<p>Change groups modify the base forecast:</p>
<ul><li><b>BECMG 1515/1517</b>: the change happens at some time in the period and then lasts. After 17 UTC it applies fully.</li><li><b>TEMPO 1518/1606</b>: temporary fluctuations, each shorter than 1 hour, together less than half the period.</li><li><b>FM160800</b>: from 08:00 UTC everything changes to the new conditions.</li><li><b>PROB30</b> or <b>PROB40</b>: probability in per cent, also with TEMPO.</li></ul><p>Switch on <i>Include TEMPO and PROB</i> to see the temporary conditions.</p>`,
    acts: [['h:4.5', 'During BECMG'], ['h:6', 'After BECMG'], ['tempo:1', 'With TEMPO'], ['tempo:0', 'Without TEMPO'], ['h:21', 'After FM'], ['h:23', 'PROB30 TEMPO TSRA']],
    x: 'BECMG: gradual or sudden change within the period, usually ≤ 2 h (max 4 h). TEMPO: fluctuations < 1 h each, in total < half the period. FM: all conditions change from that time. PROB30/40 only.',
    q: { q: 'TEMPO 1518/1606 1500 +RA means:', a: ['Between 18 and 06 UTC, visibility 1,500 m in heavy rain at times, each spell less than 1 hour', 'From 18 UTC the visibility becomes 1,500 m', 'Heavy rain with 15 % probability', 'Heavy rain for 15 hours from 18 UTC'], c: 0, why: 'TEMPO: temporary fluctuations within the period, each less than 1 hour and together less than half the period.' } },
  { t: 'Fog in the forecast', s: 'Planning with BECMG',
    set: { taf: 'fog', h: 1, view: 'rwy' },
    b: `<p>A typical night with fog in Zürich: in the evening mist, after midnight fog, in the morning low stratus, at midday it clears.</p>
<ul><li>For flight planning a <b>deterioration</b> in a BECMG group applies from the <b>start</b> of the period, an <b>improvement</b> only from its <b>end</b>.</li><li>So for this TAF plan with fog from 00 UTC and with the better conditions only after 11 UTC.</li></ul>`,
    acts: [['h:1', '19 UTC'], ['h:4', '22 UTC'], ['h:7', '01 UTC'], ['tempo:1', 'With TEMPO'], ['h:16', '10 UTC'], ['h:21', '15 UTC']],
    x: 'Planning with BECMG: deterioration from the start of the change period, improvement from the end. FM: from the stated time.',
    q: { q: '"BECMG 1600/1602 0300 FG VV002": from when must you plan with the fog?', a: ['From 00 UTC on the 16th', 'From 02 UTC on the 16th', 'From 01 UTC, the middle of the period', 'Not at all, BECMG is only a possibility'], c: 0, why: 'A deterioration in a BECMG group applies for planning from the start of the period.' } },

  { g: 'Weather at Zürich' },
  { t: 'Low stratus under an inversion', s: 'Grey below, sun above',
    set: { ex: 'stratus', view: 'over' },
    b: `<p>In winter high pressure, cold air collects on the Swiss Plateau under an <b>inversion</b>. A layer of stratus forms below it, often for days, and the Bise blows from the north-east.</p>
<ul><li>The METAR shows <b>OVC014</b> and no weather; the spread is small.</li><li>Above the stratus at 3,000 to 5,000 ft it is sunny and the air is clear.</li></ul>`,
    acts: [['view:over', 'Overview'], ['view:rwy', 'On the runway'], ['view:cock', 'Cockpit']],
    x: 'Winter stratus on the Swiss Plateau: cold air under an inversion, OVC low, little or no precipitation, often with Bise. Tops usually 3,000–6,000 ft.',
    q: { q: 'Which METAR fits winter stratus at Zürich?', a: ['06008KT 7000 OVC014 M01/M03 Q1033', '25016G32KT 3000 +TSRA FEW025CB 18/16 Q1012', '19022G38KT 9999 FEW080 19/M02 Q0998', 'VRB02KT CAVOK 28/12 Q1016'], c: 0, why: 'Bise from the north-east, low overcast, small spread and high pressure.' } },
  { t: 'Thunderstorm', s: 'CB, gusts and wind shear',
    set: { ex: 'ts', view: 'over' },
    b: `<p><b>+TSRA FEW025CB</b>: thunderstorm with heavy rain, cumulonimbus with base at 2,500 ft. The gusts reach 32 kt and wind shear is reported on runway 14.</p>
<ul><li>The cumulonimbus reaches the tropopause and spreads out as an anvil.</li><li><b>TEMPO 1500 +TSGR</b>: at times visibility 1,500 m in heavy thunderstorm with hail.</li></ul>`,
    acts: [['view:over', 'Overview'], ['view:rwy', 'On the runway'], ['light:day', 'Day'], ['light:auto', 'From the time']],
    x: 'TS: thunderstorm (thunder heard or lightning seen). CB is always named in the cloud group. Gusts, wind shear, hail, icing and turbulence: avoid by a wide margin.',
    q: { q: 'What does VCTS mean?', a: ['Thunderstorm in the vicinity, 8 to 16 km from the aerodrome', 'Very strong thunderstorm', 'Thunderstorm with visibility under 1,000 m', 'Thunderstorm over the aerodrome, cloud base very low'], c: 0, why: 'VC = vicinity: not at the aerodrome, but within 8 to 16 km.' } },
  { t: 'Föhn and Bise', s: 'Two winds, two runways',
    set: { ex: 'foehn', view: 'rwy' },
    b: `<p>Zürich has two typical strong winds: the <b>föhn</b> from the south, warm and dry with strong gusts, and the <b>Bise</b> from the north-east, cold and steady.</p>
<ul><li>Föhn: high temperature, large spread, high cloud. The direction varies (160V220).</li><li>Bise: wind 06018G30KT, often with stratus.</li><li>The METAR tab shows head- and crosswind on runways 14, 28 and 16. METAR wind is true.</li></ul>`,
    acts: [['m:' + M('19022G38KT 160V220 9999 FEW080 BKN180 19/M02 Q0998'), 'Föhn'], ['m:' + M('06018G30KT 9999 SCT035 BKN045 02/M05 Q1028 NOSIG'), 'Bise'], ['tab:metar', 'Wind on the runways']],
    x: 'Föhn: warm, dry, gusty downslope wind in the lee of the Alps; turbulence and wind shear. Bise: cold north-east wind between the Jura and the Alps.',
    q: { q: 'Wind 06018G30KT, runway 14 (137° true). Roughly what crosswind do the gusts give?', a: ['About 29 kt from the left', 'About 18 kt from the right', 'About 6 kt from the left', 'No crosswind, it is a headwind'], c: 0, why: 'Angle 137° − 60° = 77°: crosswind = 30 × sin 77° ≈ 29 kt. The wind comes from the left of the runway direction.' } },
];
let LES = null, curLes = -1;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'metar', open: setupLesson, act, isActive: lesActive }); }
function loadM(c) { $('#mIn').value = c; S.trend = false; showMetar(c); }
function setupLesson(k) {
  curLes = k; if (k < 0) return;
  const s = LESSONS.filter(l => !l.g)[k].set || {};
  if (s.cat) S.cat = s.cat;
  S.light = s.light || 'auto';
  if (s.m) loadM(s.m);
  if (s.ex) loadM(EX_METAR.find(e => e.k === s.ex).c);
  if (s.taf) { const e = EX_TAF.find(x => x.k === s.taf); $('#tIn').value = e.c; S.tempo = !!s.tempo; showTaf(e.c, s.h || 0); }
  go(s.view || 'over'); setTime(s.t || 0); S.play = true; syncUi();
}
// Knöpfe: «m:METAR», «view:…», «t:s», «cat:n», «h:Stunde», «tempo:0/1», «tr:0/1», «light:…», «tab:…»
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); return; }
  if (k === 'm') { loadM(v); return; }
  if (k === 't') { setTime(+v); S.play = true; syncUi(); return; }
  if (k === 'cat') { S.cat = +v; DEC = decide(); setTime(0); S.play = true; syncUi(); panels(); return; }
  if (k === 'h') { if (!TAFP || S.src !== 'taf') showTaf($('#tIn').value, +v); else { S.tafH = +v; tafApply(); syncUi(); panels(); } return; }
  if (k === 'tempo') { S.tempo = v === '1'; if (TAFP) { tafApply(); panels(); } syncUi(); return; }
  if (k === 'tr') { S.trend = v === '1'; showMetar(S.metar, true); return; }
  if (k === 'light') { S.light = v; applyWeather(S.W); syncUi(); panels(); return; }
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  if (k === 'view') return S.view === v;
  if (k === 'm') return S.src === 'metar' && S.metar === v;
  if (k === 'cat') return S.cat === +v;
  if (k === 'h') return S.src === 'taf' && Math.abs(S.tafH - +v) < 0.01;
  if (k === 'tempo') return S.tempo === (v === '1');
  if (k === 'tr') return S.trend === (v === '1');
  if (k === 'light') return S.light === v;
  return false;
}
