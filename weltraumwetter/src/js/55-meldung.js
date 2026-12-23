// Reiter Advisory: Übungsmeldungen im Aufbau nach ICAO Annex 3 / PANS-MET (Stufe seit November 2025 beim Gebiet, «DAYSIDE» statt
// «DAYLIGHT SIDE», Vielecke möglich) und Übungsfälle auf echten Strecken. Alle Meldungen sind erfunden (STATUS: EXER).
const band = (n, a, b) => { const B = { HNH: [60, 90], MNH: [30, 60], EQN: [0, 30], EQS: [-30, 0], MSH: [-60, -30], HSH: [-90, -60] }[n]; if (b <= a) b += 360; const p = []; for (let l = a; l <= b; l += 5) p.push([B[0], l]); for (let l = b; l >= a; l -= 5) p.push([B[1], l]); return p; };
const box = (s, w, n, e) => [[s, w], [s, e], [n, e], [n, w]];
// Zeilen: [Schlüssel, Text, Erklärung, Gebiete, Stunden nach der Beobachtung]
const HEAD = 'Who issued it and when. DTG is the time of issue in UTC. EXER marks an exercise.';
const ADV = {
  flare: { n: 'Solar flare', s: 'HF COM', utc: 14.2, kp: 2, L: [
    ['head', 'SWX ADVISORY\nSTATUS:         EXER\nDTG:            20260512/1420Z\nSWXC:           PECASUS', HEAD],
    ['eff', 'SWX EFFECT:     HF COM', 'The system that suffers: HF COM, GNSS, SATCOM or RADIATION. One effect per advisory.'],
    ['nr', 'ADVISORY NR:    2026/41', 'Running number in the year. A later advisory for the same event says which number it replaces (NR RPLC).'],
    ['obs', 'OBS SWX:        12/1410Z SEV DAYSIDE', 'Observed on day 12 at 14:10 UTC: severe on the whole sunlit side of the Earth.', [{ l: 2, day: true }], 0],
    ['f6', 'FCST SWX +6 HR: 12/2100Z NO SWX EXP', 'Six hours later nothing is expected: a flare fades within an hour or two.', [], 6],
    ['f12', '         +12 HR: 13/0300Z NO SWX EXP\n         +18 HR: 13/0900Z NO SWX EXP\n         +24 HR: 13/1500Z NO SWX EXP', 'The forecast always looks at 6, 12, 18 and 24 hours.', [], 12],
    ['rmk', 'RMK:            SOLAR FLARE X12. LOWER HF\n                FREQ MOST AFFECTED', 'Plain words: the cause and what to expect.', [{ l: 2, day: true }], 0],
    ['nxt', 'NXT ADVISORY:   20260512/2020Z=', 'When the next one is due, at the latest.', [{ l: 2, day: true }], 0]] },
  polar: { n: 'Polar cap', s: 'HF COM', utc: 20, kp: 2, L: [
    ['head', 'SWX ADVISORY\nSTATUS:         EXER\nDTG:            20260512/2010Z\nSWXC:           PECASUS', HEAD],
    ['eff', 'SWX EFFECT:     HF COM', 'HF radio again, but this time the cause is protons.'],
    ['nr', 'ADVISORY NR:    2026/42\nNR RPLC:        2026/41', 'This advisory replaces number 41.'],
    ['obs', 'OBS SWX:        12/2000Z SEV HNH W180 - E180\n                MOD HSH W180 - E180', 'Severe in the high latitudes of the northern hemisphere (HNH: 60° N to 90° N), moderate in the southern ones (HSH). W180 to E180 means all longitudes.', [{ l: 2, p: band('HNH', -180, 180) }, { l: 1, p: band('HSH', -180, 180) }], 0],
    ['f6', 'FCST SWX +6 HR: 13/0300Z SEV HNH W180 - E180\n                MOD HSH W180 - E180', 'No change after 6 hours: protons keep coming for days.', [{ l: 2, p: band('HNH', -180, 180) }, { l: 1, p: band('HSH', -180, 180) }], 6],
    ['f12', '         +12 HR: 13/0900Z MOD HNH HSH W180 - E180\n         +18 HR: 13/1500Z MOD HNH HSH W180 - E180\n         +24 HR: 13/2100Z MOD HNH HSH W180 - E180', 'Down to moderate, still over both polar caps.', [{ l: 1, p: band('HNH', -180, 180) }, { l: 1, p: band('HSH', -180, 180) }], 12],
    ['rmk', 'RMK:            POLAR CAP ABSORPTION. HF AT\n                HIGH LAT MAY BE UNUSABLE', 'Polar cap absorption: protons follow the field lines to the poles.', [{ l: 2, p: band('HNH', -180, 180) }, { l: 1, p: band('HSH', -180, 180) }], 0],
    ['nxt', 'NXT ADVISORY:   20260513/0210Z=', 'When the next one is due, at the latest.', [{ l: 2, p: band('HNH', -180, 180) }, { l: 1, p: band('HSH', -180, 180) }], 0]] },
  gnss: { n: 'Equator, evening', s: 'GNSS', utc: 24.2, kp: 2, L: [
    ['head', 'SWX ADVISORY\nSTATUS:         EXER\nDTG:            20260320/0020Z\nSWXC:           ACFJ', HEAD + ' ACFJ is Australia, Canada, France and Japan.'],
    ['eff', 'SWX EFFECT:     GNSS', 'Satellite navigation and everything that uses it, such as ADS-B.'],
    ['nr', 'ADVISORY NR:    2026/17', 'Running number in the year.'],
    ['obs', 'OBS SWX:        20/0010Z MOD S30 W075 - S30 W030 -\n                N00 W030 - N00 W075 - S30 W075', 'A polygon: go from corner to corner, back to the first one. Moderate over Brazil, where it is evening.', [{ l: 1, p: box(-30, -75, 0, -30) }], 0],
    ['f6', 'FCST SWX +6 HR: 20/0700Z MOD S30 W180 - S30 W135 -\n                N00 W135 - N00 W180 - S30 W180', 'Seven hours later the evening is over the Pacific. The area has moved west with the sunset.', [{ l: 1, p: box(-30, -180, 0, -135) }], 7],
    ['f12', '         +12 HR: 20/1300Z NOT AVBL\n         +18 HR: 20/1900Z NOT AVBL\n         +24 HR: 21/0100Z NOT AVBL', 'No forecast available. That does not mean that nothing will happen.', [], 13],
    ['rmk', 'RMK:            IONOSPHERIC SCINTILLATION.\n                LOSS OF GNSS SIGNAL POSSIBLE', 'Scintillation: the signals flicker and receivers lose satellites.', [{ l: 1, p: box(-30, -75, 0, -30) }], 0],
    ['nxt', 'NXT ADVISORY:   20260320/0620Z=', 'When the next one is due, at the latest.', [{ l: 1, p: box(-30, -75, 0, -30) }], 0]] },
  rad: { n: 'Radiation', s: 'RADIATION', utc: 14.7, kp: 2, L: [
    ['head', 'SWX ADVISORY\nSTATUS:         EXER\nDTG:            20260512/1450Z\nSWXC:           PECASUS', HEAD],
    ['eff', 'SWX EFFECT:     RADIATION', 'Higher radiation dose at flight levels. Only strong flares with very fast protons cause it.'],
    ['nr', 'ADVISORY NR:    2026/43', 'Another number: every effect gets its own advisory.'],
    ['obs', 'OBS SWX:        12/1440Z MOD HNH HSH W180 - E180\n                FL340-460', 'Moderate (30 µSv/h or more) in the high latitudes of both hemispheres, between FL 340 and FL 460. Only this effect names flight levels.', [{ l: 1, p: band('HNH', -180, 180) }, { l: 1, p: band('HSH', -180, 180) }], 0],
    ['f6', 'FCST SWX +6 HR: 12/2100Z NO SWX EXP', 'The burst lasts a few hours at most.', [], 6],
    ['f12', '         +12 HR: 13/0300Z NO SWX EXP\n         +18 HR: 13/0900Z NO SWX EXP\n         +24 HR: 13/1500Z NO SWX EXP', 'Nothing expected for the rest of the day.', [], 12],
    ['rmk', 'RMK:            NIL', 'NIL: no remark.', [{ l: 1, p: band('HNH', -180, 180) }, { l: 1, p: band('HSH', -180, 180) }], 0],
    ['nxt', 'NXT ADVISORY:   20260512/2050Z=', 'When the next one is due, at the latest.', [{ l: 1, p: band('HNH', -180, 180) }, { l: 1, p: band('HSH', -180, 180) }], 0]] },
};
/* ---------- Übungsfälle: Strecke und eine Zeile der Meldung ---------- */
const AP = { ZRH: [47.46, 8.55], JFK: [40.64, -73.78], ICN: [37.46, 126.44], GRU: [-23.44, -46.47], LAX: [33.94, -118.41], DXB: [25.25, 55.36], JNB: [-26.14, 28.25], SIN: [1.36, 103.99], HNL: [21.32, -157.92], HEL: [60.32, 24.96] };
const NP = [{ l: 2, p: band('HNH', -180, 180) }];
const CASES = [
  { n: 'New York to Seoul, over the pole', a: AP.JFK, b: AP.ICN, utc: 18, u: 0.4, A: NP, x: 'HF COM · 12/1800Z SEV HNH W180 - E180', q: 'The flight leaves in three hours. Best plan?', o: ['File a route south of 60° N, with fuel for the longer way', 'Fly the polar route and use a lower HF frequency', 'Fly the polar route at a lower level'], w: 'Near the pole HF is often the main link, and a geostationary satellite is below the horizon. Protons keep HF out for days, so plan around the area.' },
  { n: 'Zürich to New York', a: AP.ZRH, b: AP.JFK, utc: 14, u: 0.5, A: [{ l: 2, day: true }], x: 'HF COM · 12/1410Z SEV DAYSIDE · +6 HR NO SWX EXP', q: 'You are at 30° W and lose HF contact. What now?', o: ['Use CPDLC or SATCOM voice, and try a higher HF frequency', 'Turn back to the last VHF station at once', 'Descend below the ionosphere'], w: 'Satellite links use much higher frequencies and pass through the D layer. High HF frequencies suffer least. It is over in an hour or two.' },
  { n: 'Zürich to São Paulo', a: AP.ZRH, b: AP.GRU, utc: 24.2, u: 0.82, A: [{ l: 1, p: box(-30, -75, 0, -30) }], x: 'GNSS · 20/0010Z MOD S30 W075 - S30 W030 - N00 W030 - N00 W075', q: 'You land in the evening. The plan was an RNP approach. What do you prepare?', o: ['An ILS or VOR approach that does not need GNSS', 'The same approach with a higher speed', 'Nothing: MOD means only the forecast is uncertain'], w: 'After sunset near the magnetic equator receivers can lose satellites. Have an approach ready that uses ground stations.' },
  { n: 'Dubai to Johannesburg', a: AP.DXB, b: AP.JNB, utc: 10, u: 0.5, A: [{ l: 2, p: band('HNH', -180, 180) }, { l: 1, p: band('HSH', -180, 180) }], x: 'HF COM · 13/1000Z SEV HNH W180 - E180 MOD HSH W180 - E180', q: 'Is this flight affected?', o: ['No, the route stays between 30° N and 30° S', 'Yes, SEV always means worldwide', 'Yes, all HF in the southern hemisphere is lost'], w: 'HNH and HSH start at 60° latitude. The route is far away from both.' },
  { n: 'Helsinki to Los Angeles', a: AP.HEL, b: AP.LAX, utc: 14.7, u: 0.4, A: [{ l: 1, p: band('HNH', -180, 180) }], x: 'RADIATION · 12/1440Z MOD HNH W180 - E180 FL340-460 · +6 HR NO SWX EXP', q: 'You are over Greenland at FL 380. What reduces the dose?', o: ['Descend below FL 340 with ATC clearance, fuel permitting', 'Climb to FL 410', 'Switch off the weather radar'], w: 'More air above the aircraft absorbs the protons. The advisory names the levels: FL 340 to FL 460.' },
  { n: 'Singapore to Zürich', a: AP.SIN, b: AP.ZRH, utc: 13.5, u: 0.12, A: [{ l: 1, p: box(-10, 80, 25, 150) }], x: 'GNSS · 28/1330Z MOD S10 E080 - S10 E150 - N25 E150 - N25 E080', q: 'After take-off "GPS PRIMARY LOST" appears. Which is most likely?', o: ['Scintillation after sunset: the inertial system and DME carry on', 'The GPS receiver has overheated', 'A solar flare is burning the satellites'], w: 'It is 20:30 local time near the magnetic equator, the typical hour. Position continues with the inertial system, updated by DME.' },
  { n: 'Los Angeles to Honolulu', a: AP.LAX, b: AP.HNL, utc: 8, u: 0.5, A: [{ l: 2, day: true }], x: 'HF COM · 14/0800Z SEV DAYSIDE', q: 'It is midnight on your route. Is your HF affected by the flare?', o: ['No, a flare only hits the sunlit side', 'Yes, X-rays go through the Earth', 'Yes, at night the D layer is thicker'], w: 'X-rays travel in a straight line from the Sun. On the night side the D layer stays away.' },
  { n: 'Zürich to New York, two days after the flare', a: AP.ZRH, b: AP.JFK, utc: 20, u: 0.5, A: [{ l: 2, p: band('MNH', -90, 45) }], x: 'HF COM · 14/2000Z SEV MNH W090 - E045 · RMK POST-STORM DEPRESSION OF THE MUF', q: 'HF is noisy on 13.3 MHz. What do you try?', o: ['A lower frequency, such as 5.6 MHz', 'A higher frequency, such as 17.9 MHz', 'The same frequency with more volume'], w: 'After the storm the F layer is thin and the MUF is low. High frequencies pass through it. This is the opposite of a flare.' },
];
const advOf = () => ADV[S.adv], lineOf = () => advOf().L.find(l => l[0] === S.line) || advOf().L[3];
const advUtc = () => S.quiz ? CASES[S.qk].utc % 24 : (advOf().utc + (lineOf()[4] || 0)) % 24, advKp = () => 2;
let areaKey = ''; function placeAdv() { const on = S.mode === 'adv'; area.visible = on; if (!on) return; const k = S.quiz ? 'q' + S.qk : S.adv + S.line; if (k !== areaKey) { areaKey = k; paintArea(S.quiz ? CASES[S.qk].A : lineOf()[3] || advOf().L[3][3], advUtc()); } }
let rtM = null, rtKey = -1;
function placeRoute() { const on = S.mode === 'adv' && S.quiz; if (on && rtKey !== S.qk) { rtKey = S.qk; drop(rtM); const c = CASES[S.qk], p = []; for (let i = 0; i <= 80; i++) p.push(posOf(slerpLL(c.a, c.b, i / 80), 0).setLength(RE + 0.055)); rtM = lineMesh([{ p, c: '#ffffff', w: 3 }], { op: 1, normal: true }); } if (rtM) rtM.visible = on; }
