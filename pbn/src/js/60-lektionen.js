// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Verfahren, Startpunkt, Wind, Temperatur, Fehler und Ansicht ein.
// Inhalt nach EASA-Lernzielen 062 Radio Navigation (PBN), ICAO Doc 9613 (PBN Manual) und Doc 8168 (PANS-OPS).
// Zahlen, die vom Flug abhängen, stehen als <span data-v="…"> im Text und werden in lesAfter gefüllt.
const LESSONS = [
  { g: 'PBN basics' },
  { t: 'Performance-based navigation', s: 'What the aircraft must achieve',
    set: { proc: 'y', from: 'WILDA', view: 'over' },
    labels: ['WILDA', 'RW24'],
    b: `<p>An A321neo flies the <b>RNP Y RWY 24 (AR)</b> into Talheim, an invented airport in an Alpine valley. The magenta line is the path the FMS computes from the coded procedure.</p>
<ul><li><b>PBN</b> says what the aircraft must achieve (accuracy, integrity, continuity, functions), not which sensor to use.</li><li>The aircraft flies from waypoint to waypoint: no beacon on the ground is needed.</li><li>The green tube shows how accurately the path must be flown: the <b>RNP</b> value, here <b><span data-v="rnp"></span></b>.</li></ul>`,
    acts: [['again', 'Start again'], ['view:chase', 'Behind'], ['view:pilot', 'Pilot'], ['view:over', 'Overview']],
    x: 'PBN = area navigation based on performance requirements, written as navigation specifications. The navspec says which accuracy, integrity, continuity and functions are needed and which sensors may provide them (GNSS, DME/DME, IRS …).',
    q: { q: 'What does performance-based navigation specify?', a: ['The performance the aircraft and crew must achieve', 'Which beacons must be used', 'Only the GNSS receiver type', 'The airways only'], c: 0, why: 'PBN moves from sensor-based to performance-based navigation: accuracy, integrity, continuity and functionality.' } },
  { t: 'RNAV or RNP?', s: 'The difference is monitoring',
    set: { proc: 'z', mode: 'lpv', from: 'OBRAL', view: 'chase', specs: true },
    labels: ['OBRAL'],
    b: `<p>Both are area navigation. An <b>RNP</b> specification adds <b>on-board performance monitoring and alerting</b> (OBPMA): the system checks its own accuracy and warns the crew.</p>
<ul><li><b>RNAV 10, RNAV 5, RNAV 2, RNAV 1</b>: no alerting requirement.</li><li><b>RNP 4, RNP 2, RNP 1, Advanced RNP, RNP APCH, RNP AR</b>: with alerting.</li><li>The number is the accuracy in NM: e.g. RNAV 1 and RNP 1 both mean ±1 NM for 95 % of the time.</li></ul>`,
    acts: [['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: 'RNP = RNAV + on-board performance monitoring and alerting. The value alone does not tell them apart: RNAV 1 and RNP 1 have the same accuracy; only RNP must alert the crew.',
    q: { q: 'What is the main difference between RNAV 1 and RNP 1?', a: ['RNP 1 requires on-board performance monitoring and alerting', 'RNP 1 is more accurate', 'RNAV 1 uses only VOR/DME', 'RNP 1 is only for oceanic airspace'], c: 0, why: 'Same accuracy (1 NM, 95 %); RNP adds the monitoring and alerting function.' } },
  { t: 'Navigation specifications', s: 'Which RNP for which phase',
    set: { proc: 'y', from: 'SOLMA', view: 'over', specs: true, arRnp: 0.3 },
    labels: ['SOLMA', 'RW24'],
    b: `<p>Press the values and watch the tube in the valley:</p>
<ul><li><b>RNP 1</b> (SIDs, STARs, initial approach): ±1.85 km. It does not fit between the slopes.</li><li><b>RNP 0.3</b> (final approach of RNP APCH, Advanced RNP): ±556 m.</li><li><b>RNP 0.1</b> (lowest for RNP AR): ±185 m.</li></ul>
<p>Oceanic: RNAV 10 and RNP 4; continental en route: RNAV 5, RNAV 2, RNP 2.</p>`,
    acts: [['rnp:1', 'RNP 1'], ['rnp:0.3', 'RNP 0.3'], ['rnp:0.1', 'RNP 0.1'], ['view:pilot', 'Pilot'], ['view:over', 'Overview']],
    x: 'Typical use: RNAV 10 / RNP 4 oceanic; RNAV 5 continental en route; RNAV 1, RNP 1 terminal (SID/STAR); RNP APCH 1 NM initial/intermediate/missed, 0.3 NM final; RNP AR APCH 0.3 to 0.1 NM.',
    q: { q: 'The final approach segment of an RNP APCH requires …', a: ['RNP 0.3', 'RNP 1', 'RNP 0.1', 'RNAV 1'], c: 0, why: 'RNP APCH: 1 NM in initial, intermediate and missed approach, 0.3 NM in the final approach.' } },
  { t: 'Total system error', s: 'PDE + FTE + NSE',
    set: { proc: 'z', mode: 'lpv', from: 'ENZIA', at: 1.5, view: 'top', err: true, pde: 0.04, fte: 0.09, nse: 0.06, tube2: false, rate: 1 },
    labels: ['PDE', 'FTE', 'NSE'],
    b: `<p>Three errors add up to the <b>total system error</b> (TSE), the distance from the desired path to the true position:</p>
<ul><li><b>PDE</b> (violet), path definition error: the path in the FMS differs from the desired path (database, datum).</li><li><b>FTE</b> (blue), flight technical error: the aircraft is not exactly on the FMS path. The blue ring is the estimated position.</li><li><b>NSE</b> (orange), navigation system error: true position minus estimated position.</li></ul><p>Now: TSE <b><span data-v="tse"></span></b>.</p>`,
    acts: [['err:ap', 'Autopilot'], ['err:hand', 'Hand flown'], ['err:nse', 'Large NSE'], ['view:chase', 'Behind'], ['view:top', 'Map']],
    x: 'TSE is the combination of PDE, FTE and NSE (statistically: TSE = √(PDE² + FTE² + NSE²)). PDE is usually negligible; FTE is reduced by autopilot or flight director; NSE depends on the sensor (GNSS small, DME/DME larger, IRS growing with time).',
    q: { q: 'The pilot follows the FMS path badly by hand. Which error grows?', a: ['FTE', 'NSE', 'PDE', 'None, the FMS corrects it'], c: 0, why: 'Flight technical error: the difference between the estimated position and the defined path.' } },
  { t: '1 × RNP and 2 × RNP', s: 'Accuracy and integrity',
    set: { proc: 'z', mode: 'lpv', from: 'ENZIA', at: 1.2, view: 'chase', err: true, fte: 0.18, nse: 0.06, rate: 1 },
    labels: ['ENZIA'],
    b: `<p>Two limits, two tubes:</p>
<ul><li><b>Green, 1 × RNP</b>: accuracy. The TSE must stay inside for at least <b>95 %</b> of the flight time.</li><li><b>Amber, 2 × RNP</b>: integrity. The probability of being outside without an alert must be below <b>10⁻⁵</b> per hour.</li><li>Now: RNP <b><span data-v="rnp"></span></b>, TSE <b><span data-v="tse"></span></b> (<span data-v="tsepct"></span> of RNP).</li></ul>`,
    acts: [['err:ap', 'Autopilot'], ['err:sloppy', 'Sloppy, still inside'], ['err:out', 'Outside 1 × RNP'], ['view:top', 'Map']],
    x: 'Accuracy: TSE ≤ 1 × RNP for 95 % of the flight time. Integrity (containment): P(TSE > 2 × RNP without alert) < 10⁻⁵ per hour. Continuity: loss of function is a rare event.',
    q: { q: 'For how much of the flight time must the TSE stay within 1 × RNP?', a: ['At least 95 %', '99.999 %', '50 %', '100 %'], c: 0, why: 'The accuracy requirement is 95 %. The 2 × RNP limit belongs to integrity (10⁻⁵ per hour).' } },
  { t: 'Monitoring and alerting', s: 'When GNSS is lost',
    set: { proc: 'y', from: 'SOLMA', at: 0.5, view: 'chase', arRnp: 0.3, rate: 2 },
    labels: ['SOLMA'],
    b: `<p>The FMS computes how accurate its position is: <b>EPU</b> (estimated position uncertainty, Airbus) or <b>ANP</b> (actual navigation performance, Boeing). Here EPU <b><span data-v="epu"></span></b> against a required RNP of <b><span data-v="rnp"></span></b>.</p>
<ul><li>Press <b>GNSS lost</b>: only IRS and DME/DME are left in the valley. The EPU grows.</li><li>When EPU exceeds the RNP, the FMS alerts (<b>NAV ACCUR DOWNGRAD</b>, <b>UNABLE RNP</b>).</li><li>The crew goes around and flies the missed approach.</li></ul>`,
    acts: [['gnss:lost', 'GNSS lost'], ['gnss:ok', 'GNSS back'], ['ga', 'Go around'], ['again', 'Start again']],
    x: 'OBPMA compares the estimated accuracy (EPU/ANP) with the required RNP and alerts the crew. The crew also monitors lateral and vertical deviation (L/DEV, V/DEV). An alert below the minimum or in the final approach means: go around.',
    q: { q: 'During the final of an RNP approach "NAV ACCUR DOWNGRAD" appears. What do you do?', a: ['Go around, unless visual references are established', 'Continue: it is advisory only', 'Increase the RNP to 1 and continue', 'Switch to raw data and descend'], c: 0, why: 'The required navigation performance is no longer guaranteed. A go-around is required (unless the visual references for landing are already established).' } },
  { g: 'Waypoints and legs' },
  { t: 'Fly-by and fly-over', s: 'Turn before or after the waypoint',
    set: { proc: 'z', mode: 'lpv', from: 'KUNDO', at: 4.5, view: 'top', tube1: false, tube2: false, rate: 2 },
    labels: ['OBRAL'],
    b: `<p>At OBRAL the procedure turns 90° from the IAF onto the final approach course.</p>
<ul><li><b>Fly-by</b> (normal): the FMS starts the turn before the waypoint (turn anticipation) and rolls out on the next leg.</li><li><b>Fly-over</b> (star in a circle): the aircraft passes overhead first, then turns back to intercept. The path is longer and overshoots.</li><li>The missed approach point RW24 is always a fly-over waypoint.</li></ul>`,
    acts: [['flyover:0', 'Fly-by'], ['flyover:1', 'Fly-over'], ['again', 'Fly again'], ['view:chase', 'Behind']],
    x: 'Fly-by: turn anticipation, the aircraft does not pass the waypoint. Fly-over: overhead the waypoint, then turn (chart symbol: waypoint inside a circle). The MAPt of an RNP APCH is a fly-over waypoint.',
    q: { q: 'Which statement about a fly-over waypoint is correct?', a: ['The turn begins only after passing overhead', 'The turn begins before the waypoint', 'It is only used en route', 'It is flown with a constant radius'], c: 0, why: 'Fly-over: overhead first, then turn. Fly-by: the turn begins before the waypoint.' } },
  { t: 'TF and CF legs', s: 'Track or course to a fix',
    set: { proc: 'z', mode: 'lpv', from: 'ENZIA', at: 7, view: 'over', tube1: false, tube2: false, ga: true, rate: 2 },
    labels: ['MIKAL', 'RW24'],
    b: `<p>Each leg of a coded procedure has a <b>path terminator</b>: two letters for the path and the end.</p>
<ul><li><b>TF</b>, track to fix: the straight track between two waypoints, here KUNDO–OBRAL–ENZIA–RW24.</li><li><b>CF</b>, course to fix: a published course into a fix. After the go-around the aircraft flies <b>CF 240</b> to MIKAL.</li><li>Current leg: <b><span data-v="leg"></span></b>.</li></ul>`,
    acts: [['again', 'Fly again'], ['view:chase', 'Behind'], ['view:top', 'Map']],
    x: 'ARINC 424 path terminators: first letter = path (T track, C course, D direct, R radius, H hold, V heading, F from), second = terminator (F fix, A altitude, M manual, I intercept …). PBN procedures use mainly IF, TF, RF, and in departures and missed approaches also CF, DF, CA, FA.',
    q: { q: 'Which leg type is defined by two waypoints?', a: ['TF', 'CF', 'DF', 'VA'], c: 0, why: 'TF = track to fix: the great-circle track from the previous fix to the fix.' } },
  { t: 'DF: direct to', s: 'The path depends on where you are',
    set: { proc: 'z', mode: 'lpv', from: 'RW24', at: -1.5, view: 'top', tube1: false, tube2: false, ga: true, rate: 2 },
    labels: ['MIKAL', 'SEPAS'],
    b: `<p>After MIKAL (fly-over) the missed approach continues <b>DF SEPAS</b>, turning left.</p>
<ul><li><b>DF</b>, direct to fix: from wherever the aircraft is, straight to the fix.</li><li>The path is not fixed over the ground: it depends on the position and the turn when the leg starts.</li><li>That makes DF unsuitable where the track must be exact, such as in a narrow valley.</li></ul>`,
    acts: [['again', 'Fly again'], ['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: 'DF: direct from the present position to a fix. Simple, but the ground track varies. Used in SIDs and missed approaches where the area is wide enough; RNP AR procedures use TF and RF instead.',
    q: { q: 'Why is the ground track of a DF leg not fixed?', a: ['It starts from wherever the aircraft is', 'It uses a magnetic course', 'It ends at an altitude', 'It is a heading leg'], c: 0, why: 'Direct to fix starts at the aircraft position, so the track depends on where the previous leg ended.' } },
  { t: 'RF: radius to fix', s: 'A fixed arc over the ground',
    set: { proc: 'y', from: 'KIRBO', at: 1.5, view: 'over', rate: 2 },
    labels: ['RF centre', 'TAVEL', 'JORIN'],
    b: `<p>From TAVEL the aircraft turns 120° right on an <b>RF leg</b>: a circle with a defined centre and radius (<b>2.2 km</b>), ending at JORIN on a short final.</p>
<ul><li>The ground track is the same every time, whatever the speed or wind.</li><li>The aircraft must change its bank with the ground speed: now <b><span data-v="bank"></span></b> at GS <b><span data-v="gs"></span></b>.</li><li>Try a tailwind in the turn: more bank for the same radius.</li></ul>`,
    acts: [['wind:240,0', 'No wind'], ['wind:300,30', 'Wind 300/30'], ['wind:120,30', 'Wind 120/30'], ['view:chase', 'Behind'], ['view:pilot', 'Pilot']],
    x: 'RF legs need Advanced RNP or RNP AR capability. Bank for a fixed radius: tan φ = GS² / (g · R). With a tailwind the GS rises and the bank must increase; procedure design limits the speed on RF legs so that the bank stays within limits.',
    q: { q: 'An aircraft flies an RF leg. The tailwind increases. What happens?', a: ['The bank increases, the ground track stays the same', 'The radius increases', 'The aircraft flies a fly-by turn', 'The bank decreases'], c: 0, why: 'The radius over the ground is fixed; more ground speed needs more bank.' } },
  { t: 'Why RF in a valley', s: 'Fly-by turns move with speed and wind',
    set: { proc: 'y', from: 'TAVEL', at: -2, view: 'top', ghost: true, tube2: false, rate: 2 },
    labels: ['TAVEL', 'JORIN'],
    b: `<p>Imagine the same 120° turn coded as two TF legs with a fly-by waypoint:</p>
<ul><li><b>Green</b>: fly-by at 140 kt, no wind. The turn is tight and cuts inside.</li><li><b>Red</b>: fly-by at 230 kt ground speed (fast, tailwind). The turn is wide and leaves the tube towards the slope.</li><li><b>Magenta</b>: the RF leg. One track for every speed.</li></ul>`,
    acts: [['rf:1', 'Fly the fly-by version'], ['rf:0', 'Fly the RF leg'], ['view:over', 'Overview'], ['view:pilot', 'Pilot']],
    x: 'A fly-by turn radius depends on ground speed and bank (R = GS² / (g · tan φ)), so the protected area must cover many tracks. An RF leg has one defined track; this allows narrow areas close to terrain.',
    q: { q: 'Why does the protected area of a fly-by turn have to be larger than for an RF leg?', a: ['Its track depends on speed, wind and bank', 'Fly-by turns are flown manually', 'GNSS is less accurate in turns', 'Fly-by waypoints are not in the database'], c: 0, why: 'The radius and start of a fly-by turn change with ground speed; the RF track does not.' } },
  { g: 'RNP approach minima' },
  { t: 'The RNP approach chart', s: 'One approach, three minima lines',
    set: { proc: 'z', mode: 'lpv', from: 'KUNDO', view: 'over', minima: 'all', rate: 3 },
    labels: ['KUNDO', 'OBRAL', 'ENZIA', 'RW24'],
    b: `<p>The <b>RNP Z RWY 24</b> (formerly called RNAV (GNSS)) uses a <b>T</b> layout: IAF KUNDO (or LIRAS) → IF OBRAL → FAF ENZIA → MAPt RW24.</p>
<ul><li><b>LPV</b> DA 1,700 ft: 3D, SBAS vertical guidance.</li><li><b>LNAV/VNAV</b> DA 1,830 ft: 3D, baro-VNAV.</li><li><b>LNAV</b> MDA 1,950 ft: 2D, lateral guidance only.</li></ul><p>Each line needs its own equipment and approval.</p>`,
    acts: [['mode:lpv', 'LPV'], ['mode:lnavvnav', 'LNAV/VNAV'], ['mode:lnav', 'LNAV'], ['view:side', 'Side'], ['view:over', 'Overview']],
    x: 'ICAO chart title: RNP RWY xx, minima lines LPV, LNAV/VNAV, LNAV (and LP where no vertical guidance is possible). Lateral: 1 NM initial and intermediate, 0.3 NM final (LPV: angular like an ILS). 3D Type A: DH ≥ 250 ft; 3D Type B: DH < 250 ft, e.g. LPV 200.',
    q: { q: 'Which minima line of an RNP approach is flown without vertical guidance?', a: ['LNAV', 'LPV', 'LNAV/VNAV', 'All three'], c: 0, why: 'LNAV is a 2D approach with an MDA; LPV and LNAV/VNAV give vertical guidance and a DA.' } },
  { t: 'LNAV: 2D with CDFA', s: 'MDA, no glide path',
    set: { proc: 'z', mode: 'lnav', from: 'ENZIA', at: -1, view: 'side', minima: true, vpath: true, rate: 2, tube2: false },
    labels: ['LNAV MDA', 'ENZIA'],
    b: `<p>LNAV gives lateral guidance only. The aircraft descends with the <b>CDFA</b> technique: a constant angle (here 3°) from the FAF, using the FMS vertical path as advisory or a set rate of descent.</p>
<ul><li>Minimum: <b>MDA 1,950 ft</b> (450 ft above the threshold).</li><li>With CDFA, the MDA is flown like a DA: no level flight at the MDA; not visual → go around.</li><li>Lateral RNP in the final: 0.3 NM.</li></ul>`,
    acts: [['ga:0', 'Visual: land'], ['ga:1', 'Not visual: go around'], ['again', 'Fly again'], ['view:chase', 'Behind']],
    x: 'CDFA (continuous descent final approach) is required for 2D approaches in commercial air transport (EU OPS). The operator may add a margin to the MDA (e.g. +50 ft) so that the aircraft does not descend below the MDA during the go-around.',
    q: { q: 'Using CDFA on an LNAV approach, you reach the MDA without visual reference. What do you do?', a: ['Go around', 'Level off and fly to the MAPt', 'Descend 100 ft more', 'Continue to the threshold'], c: 0, why: 'CDFA: the MDA is treated like a DA; no level flight at the MDA.' } },
  { t: 'LNAV/VNAV: baro-VNAV', s: 'Cold air bends the path down',
    set: { proc: 'z', mode: 'lnavvnav', from: 'ENZIA', at: -1, view: 'side', minima: true, vpath: true, isa: -30, rate: 2, tube2: false },
    labels: ['LNAV/VNAV DA', 'ENZIA'],
    b: `<p><b>LNAV/VNAV</b> takes the vertical path from the barometric altimeter (<b>baro-VNAV</b>). The altimeter assumes ISA.</p>
<ul><li>Now: <b><span data-v="isa"></span></b> at the airport. In cold air the true altitude is lower than indicated: the true path (blue) is <b><span data-v="tpa"></span></b> instead of 3°.</li><li>At the FAF the aircraft is <b><span data-v="fafErr"></span></b>.</li><li>Charts give a lowest temperature (here <b>−15 °C</b>); below it LNAV/VNAV is not allowed.</li></ul>`,
    acts: [['isa:0', 'ISA'], ['isa:-30', 'ISA −30'], ['isa:25', 'ISA +25'], ['view:chase', 'Behind'], ['view:side', 'Side']],
    x: 'Baro-VNAV: cold → true path lower and flatter (less obstacle clearance); hot → higher and steeper. The published minimum temperature protects the final approach; cold temperature corrections apply to procedure altitudes and DA. A wrong QNH also moves the path.',
    q: { q: 'On a day much colder than ISA the baro-VNAV glide path is …', a: ['Flatter and lower than published', 'Steeper and higher', 'Unchanged', 'Shifted laterally'], c: 0, why: 'The altimeter over-reads in cold air: the aircraft is lower than indicated, so the true path is lower and flatter.' } },
  { t: 'LPV: SBAS vertical guidance', s: 'Like an ILS, from satellites',
    set: { proc: 'z', mode: 'lpv', from: 'ENZIA', at: -1, view: 'side', minima: true, vpath: true, isa: -30, rate: 2, tube2: false },
    labels: ['LPV DA', 'ENZIA'],
    b: `<p><b>LPV</b> (localizer performance with vertical guidance) uses GNSS corrected by <b>SBAS</b>, in Europe EGNOS (see the GNSS model).</p>
<ul><li>The final approach path is <b>geometric</b>, stored in the FAS data block: temperature does not bend it. Here at <b><span data-v="isa"></span></b> it is still 3°.</li><li>Guidance is <b>angular</b> like an ILS: more sensitive closer to the runway.</li><li><b>DA 1,700 ft</b>: 200 ft above the threshold (LPV 200, Type B like CAT I).</li></ul>`,
    acts: [['mode:lpv', 'LPV'], ['mode:lnavvnav', 'LNAV/VNAV'], ['isa:0', 'ISA'], ['isa:-30', 'ISA −30'], ['view:chase', 'Behind']],
    x: 'LPV: SBAS-based APV/precision-like approach, DH down to 200 ft. LP = SBAS lateral only (2D, MDA), used where no vertical guidance is possible. The DA is still read on the baro altimeter, so cold temperature corrections apply to the DA.',
    q: { q: 'What provides the vertical guidance of an LPV approach?', a: ['SBAS-augmented GNSS (e.g. EGNOS)', 'The barometric altimeter', 'A glide path transmitter', 'The radio altimeter'], c: 0, why: 'LPV vertical guidance is geometric from SBAS-corrected GNSS; baro-VNAV is used for LNAV/VNAV.' } },
  { g: 'RNP AR' },
  { t: 'RNP AR APCH', s: 'Authorization required',
    set: { proc: 'y', from: 'WILDA', view: 'pilot', arRnp: 0.3, minima: true, rate: 3 },
    labels: ['SOLMA', 'RW24'],
    b: `<p>The <b>RNP Y RWY 24 (AR)</b> winds through the side valley with two RF legs and joins the final only 1.5 NM before the threshold.</p>
<ul><li>RNP <b>0.3 down to 0.1</b> in the final; RF legs; vertical path by baro-VNAV.</li><li>Obstacle area <b>2 × RNP</b> either side, with no secondary areas.</li><li>Operator, aircraft and crew need a specific <b>authorization</b>. Lower RNP → lower DA: now <b><span data-v="min"></span></b>.</li></ul>`,
    acts: [['rnp:0.3', 'RNP 0.30'], ['rnp:0.15', 'RNP 0.15'], ['rnp:0.1', 'RNP 0.10'], ['view:pilot', 'Pilot'], ['view:over', 'Overview']],
    x: 'RNP AR APCH: RNP ≤ 0.3 NM in the final (down to 0.1), RF legs, missed approach RNP may be below 1.0, area half-width 2 × RNP without buffer, baro-VNAV with temperature limits. Each RNP value has its own minima line on the chart.',
    q: { q: 'What does a lower RNP value on an RNP AR approach chart usually allow?', a: ['A lower decision altitude', 'A higher speed', 'Flying without GNSS', 'A steeper path'], c: 0, why: 'A narrower protected area clears more obstacles, so a lower DA can be published.' } },
  { t: 'Going around in the valley', s: 'The missed approach has its own RNP',
    set: { proc: 'y', from: 'JORIN', at: -1, view: 'chase', arRnp: 0.1, minima: true, ga: true, rate: 2 },
    labels: ['RW24', 'MIKAL', 'SEPAS'],
    b: `<p>At the DA the runway is not in sight: go around. The aircraft climbs straight ahead (<b>CF 240</b>) into the basin, passes MIKAL and turns left to SEPAS.</p>
<ul><li>The missed approach is part of the procedure: the RNP changes to <b><span data-v="rnp"></span></b>.</li><li>In RNP AR the missed approach may need RNP below 1.0 and a higher climb gradient.</li><li>An engine failure in the go-around must also be planned for in a valley.</li></ul>`,
    acts: [['ga:1', 'Go around'], ['ga:0', 'Land'], ['again', 'Fly again'], ['view:over', 'Overview']],
    x: 'If the RNP requirement cannot be met (alert, loss of GNSS) or no visual reference at DA: go around and follow the published missed approach, which keeps the lateral RNP of its segment. RNP AR may require RNP < 1.0 in the missed approach.',
    q: { q: 'During an RNP AR approach the aircraft can no longer meet the required RNP. What then?', a: ['Go around and fly the missed approach', 'Continue with raw data', 'Increase the RNP and continue', 'Descend to the MDA'], c: 0, why: 'Without the required performance the approach must be discontinued.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'pbn', open: setupLesson, act, isActive: lesActive, after: lesAfter }); }
function lesVal(k) {
  const a = S.ac, p = PATH;
  switch (k) {
    case 'rnp': return a.rnp.toFixed(2) + ' NM (±' + fmt(a.rnp * NMK * 1000) + ' m)';
    case 'epu': return a.epu.toFixed(2) + ' NM';
    case 'tse': return nm2(a.tse) + ' (' + fmt(Math.abs(a.tse) * NMK * 1000) + ' m)';
    case 'tsepct': return Math.round(Math.abs(a.tse) / a.rnp * 100) + ' %';
    case 'bank': return Math.abs(a.bank).toFixed(0) + '°';
    case 'gs': return kt(a.gs);
    case 'leg': return legName();
    case 'isa': { const t = isaC(THR_FT) + S.isa; return 'ISA ' + (S.isa >= 0 ? '+' : '−') + Math.abs(S.isa) + ' (' + Math.round(t) + ' °C)'; }
    case 'tpa': return truePath(S.isa).toFixed(2) + '°';
    case 'fafErr': { const d = trueAlt(3200, S.isa) - 3200; return Math.abs(d) < 5 ? 'on the published 3,200 ft' : fmt(Math.abs(d)) + ' ft ' + (d < 0 ? 'low' : 'high'); }
    case 'min': { const m = curMin(); return m.n + ' DA ' + fmt(m.ft) + ' ft'; }
  }
  return '';
}
function lesAfter() { $$('#lessons [data-v]').forEach(e => { const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
const DEF = { proc: 'y', mode: 'lpv', arRnp: 0.3, tube1: true, tube2: true, minima: false, vpath: false, err: false, ghost: false, specs: false, flyover: false, rfFlyBy: false, wd: 240, ws: 0, isa: 0, pde: 0, fte: 0, nse: 0, gnssLost: false, ga: false, rate: 3, play: true };
function setupLesson(k) {
  if (k < 0) return;
  const s = lessonItems[k].set || {};
  quizOff();
  Object.assign(S, DEF);
  for (const n of Object.keys(DEF)) if (s[n] !== undefined) S[n] = s[n];
  if (s.wind) { S.wd = s.wind[0]; S.ws = s.wind[1]; }
  startAt(s.from || 'WILDA', s.at || 0);
  go(s.view || 'over'); syncUi();
}
// Startpunkt: Wegpunkt plus Abstand entlang der Bahn (km)
function startAt(id, dk) {
  const p = curPath(); let s0 = 0;
  if (id === 'RW24') s0 = p.sThr; else if (p.fixS[id]) s0 = p.fixS[id].s; else if (id === 'FAF') s0 = p.sFaf;
  S.s = clamp(s0 + (dk || 0), 0, p.len - 0.5); S.t = 0; S.landed = 0; S.done = false; S.lostAt = S.t; S.minCalled = false; S.alerted = false; S.gaAt = null; S.alert = false; S.from = [id, dk || 0];
  trailClear(); acUpdate(0);
}
// Knöpfe: «view:…», «rnp:n», «mode:…», «err:ap|hand|nse|sloppy|out», «gnss:lost|ok», «ga», «ga:0|1», «flyover:0|1», «rf:0|1», «wind:d,s», «isa:n», «again»
function act(c) {
  if (c === 'again') { if (LES && LES.current >= 0) setupLesson(LES.current); else startAt(...(S.from || ['WILDA', 0])); return; }
  if (c === 'ga') { S.ga = true; S.gaAt = S.s; S.play = true; say('amber', 'Go around', 'TOGA · missed approach', 3000); changed(); syncUi(); return; }
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v;
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); return; }
  if (k === 'rnp') { S.arRnp = n; }
  else if (k === 'mode') { S.mode = v; if (S.proc !== 'z') { S.proc = 'z'; startAt('ENZIA', -1); } }
  else if (k === 'err') {
    const E = { ap: [0.0, 0.03, 0.02], hand: [0.0, 0.16, 0.02], nse: [0.0, 0.03, 0.14], sloppy: [0, 0.2, 0.05], out: [0, 0.34, 0.08] }[v];
    if (E) { S.fte = E[1]; S.nse = E[2]; S.err = true; }
  }
  else if (k === 'gnss') { S.gnssLost = v === 'lost'; S.lostAt = S.t; S.alerted = false; if (!S.gnssLost) S.ga = S.ga && false; }
  else if (k === 'ga') { S.ga = n === 1; S.gaAt = null; if (S.done || S.s > PATH.sThr) startAt(...(S.from || ['ENZIA', -1])); }
  else if (k === 'flyover') { S.flyover = n === 1; curPath(); startAt(...(S.from || ['KUNDO', 4.5])); }
  else if (k === 'rf') { S.rfFlyBy = n === 1; S.ghost = true; if (S.rfFlyBy) { S.ws = 40; S.wd = 300; } else { S.ws = 0; } curPath(); startAt('TAVEL', -2); }
  else if (k === 'wind') { const [d, w] = v.split(',').map(Number); S.wd = d; S.ws = w; }
  else if (k === 'isa') { S.isa = n; }
  S.play = true; changed(); syncUi();
}
function lesActive(c) {
  if (c === 'again' || c === 'ga') return c === 'ga' && S.ga;
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v;
  if (k === 'view') return S.view === v;
  if (k === 'rnp') return S.proc === 'y' && Math.abs(S.arRnp - n) < 1e-6;
  if (k === 'mode') return S.proc === 'z' && S.mode === v;
  if (k === 'err') { const E = { ap: 0.03, hand: 0.16, nse: 0.03, sloppy: 0.2, out: 0.34 }[v]; return S.err && Math.abs(S.fte - E) < 1e-6 && (v !== 'nse' || S.nse > 0.1) && (v === 'nse' || S.nse < 0.1); }
  if (k === 'gnss') return S.gnssLost === (v === 'lost');
  if (k === 'ga') return S.ga === (n === 1);
  if (k === 'flyover') return S.flyover === (n === 1);
  if (k === 'rf') return S.rfFlyBy === (n === 1);
  if (k === 'wind') { const [d, w] = v.split(',').map(Number); return S.ws === w && (w === 0 || S.wd === d); }
  if (k === 'isa') return S.isa === n;
  return false;
}
