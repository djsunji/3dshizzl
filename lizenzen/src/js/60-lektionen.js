// Lektionen (Englisch, EASA-Begriffe): Watch · Try it · Exam tip · Question. set stellt Ort, Zustand, Zeit und Ansicht ein.
const LESSONS = [
  { g: 'From the first solo to the left seat' },
  { t: 'A career on one line', s: 'Sixteen to seventy', labels: ['Age'],
    set: { mode: 'career', view: 'all', t: 0 },
    b: `<p>The painted line is a pilot's life. It starts on the left with the first solo flight at 16 and runs past the barrier at 65. The glowing ring is <b>today</b>.</p><p>The colour of the line is the licence: grey for none, green for PPL, blue for CPL, pink for ATPL.</p>
<ul><li>Press play, or drag the time slider, and follow the ring.</li><li>The distances are not to scale: the first years are drawn much wider, because most licences fall into them.</li></ul>`,
    acts: [['run:0', 'Play the career'], ['view:stop', 'Go along with it'], ['view:all', 'Whole career'], ['stop:5', 'Jump to age 28']],
    x: 'Minimum ages in Part-FCL: <b>16</b> first solo, <b>17</b> PPL, <b>18</b> CPL and MPL, <b>21</b> ATPL. ICAO Annex 1 is the basis for personnel licensing.',
    q: { q: 'What is the minimum age for the issue of an ATPL(A)?', a: ['21 years', '18 years', '23 years', '25 years'], c: 0, why: 'FCL.500 asks for 21 years. The CPL and the MPL are possible from 18, the PPL from 17.' } },
  { t: 'Solo and PPL', s: 'Sixteen and seventeen', labels: ['First solo', 'PPL(A)'],
    set: { mode: 'career', view: 'stop', t: 0 },
    b: `<p>A <b>student pilot</b> must be 16 for the first solo flight, needs a medical certificate and flies under the supervision of an instructor.</p><p>One year later comes the <b>PPL(A)</b>: act as pilot-in-command without pay, on non-commercial flights.</p>
<ul><li>At least <b>45 hours</b>: 25 with an instructor and 10 solo.</li><li>The solo time includes one cross-country flight of 270 km (150 NM) with landings at two other aerodromes.</li><li>Friends may share the cost, but the pilot may not earn money with the flight.</li></ul>`,
    acts: [['stop:0', 'First solo'], ['stop:1', 'PPL'], ['view:side', 'From the side']],
    x: 'PPL(A): <b>17 years, 45 hours</b> (25 dual, 10 solo), class 2 medical. The LAPL(A) needs 30 hours.',
    q: { q: 'How many flight hours does the course for the PPL(A) need at least?', a: ['45, with 25 dual and 10 solo', '30, with 15 dual and 6 solo', '60, with 40 dual and 20 solo', '100, all with an instructor'], c: 0, why: 'FCL.210.A asks for 45 hours. The figures 30, 15 and 6 belong to the LAPL(A).' } },
  { t: 'Flying for a living', s: 'What the CPL allows', labels: ['CPL(A) + IR'],
    set: { mode: 'career', view: 'stop', t: 8 },
    b: `<p>With 18 years and the course behind them, our pilot holds a <b>CPL(A)</b>. From now on flying can be a job. The twin on the right was used for the multi-engine and instrument training.</p>
<ul><li>In commercial air transport: <b>commander</b> of a <b>single-pilot</b> aircraft, or <b>co-pilot</b>.</li><li>Outside commercial air transport: commander or co-pilot of any aircraft, if the ratings fit.</li><li>Modular way: about 200 hours in total. Integrated ATP course: at least 195 hours of flying training.</li></ul>`,
    acts: [['stop:2', 'CPL and IR'], ['stop:3', 'First airline job'], ['tab:career', 'All stations']],
    x: 'CPL: <b>18 years, class 1 medical</b>. Commander in commercial air transport only on <b>single-pilot</b> aircraft. For multi-pilot aircraft the holder is <b>co-pilot</b>.',
    q: { q: 'What may the holder of a CPL(A) do in commercial air transport?', a: ['Command single-pilot aeroplanes or act as co-pilot', 'Command any aeroplane below 5,700 kg and any airliner', 'Act as co-pilot only', 'Nothing until 1,500 hours are reached'], c: 0, why: 'FCL.305: pilot-in-command of a single-pilot aircraft with restrictions, or co-pilot. Command of a multi-pilot airliner needs the ATPL.' } },
  { t: 'Licence plus rating', s: 'Class, type and instrument', labels: ['Type rating'],
    set: { mode: 'career', view: 'stop', t: 12 },
    b: `<p>A licence alone does not let you fly this Dash 8-400. A <b>rating</b> in the licence must say so. Every rating has its own date.</p>
<ul><li><b>Class rating:</b> a group of similar aircraft, for example single-engine piston. Valid for <b>2 years</b>.</li><li><b>Type rating:</b> one type, for example the Dash 8. Valid for <b>1 year</b>. Multi-engine class ratings also last 1 year.</li><li><b>Instrument rating:</b> flying under IFR. Valid for <b>1 year</b>.</li><li>Airliners also need a course in multi-crew cooperation, MCC.</li></ul>`,
    acts: [['stop:3', 'Dash 8-400'], ['stop:0', 'Cessna 172'], ['pil:rat', 'Rating expired']],
    x: 'Single-engine single-pilot class ratings: <b>2 years</b>. All other class and type ratings and the IR: <b>1 year</b>. The check may be taken in the <b>last 3 months</b> without losing time.',
    q: { q: 'How long is the type rating for an airliner valid?', a: ['1 year', '2 years', '6 months', 'As long as the medical certificate'], c: 0, why: 'FCL.740: one year. The two years apply to single-pilot single-engine class ratings.' } },
  { t: 'Thirteen exams, one clock', s: 'The frozen ATPL', labels: ['CPL(A) + IR', 'Type rating'],
    set: { mode: 'career', view: 'stop', t: 10.4 },
    b: `<p>Between the twin and the Dash 8 lie the theory exams that you are learning for now. Several clocks run at the same time.</p>
<ul><li>Pass mark: <b>75 %</b> in every paper. Wrong answers do not cost extra marks.</li><li>All papers within <b>18 months</b>, counted from the end of the month of the first attempt.</li><li>At most <b>4 attempts</b> per paper and <b>6 sittings</b>.</li><li>For CPL and IR the passed exams count for <b>36 months</b>. For the ATPL they stay valid for <b>7 years</b> after the last expiry of an instrument rating.</li><li>Theory passed, hours still missing: pilots call that a <b>frozen ATPL</b>. It is not a separate licence.</li></ul>`,
    acts: [['stop:2', 'CPL and IR'], ['stop:3', 'First airline job'], ['stop:4', 'ATPL issued']],
    x: 'FCL.025: <b>75 % · 18 months · 4 attempts · 6 sittings</b>. ATPL theory: <b>7 years</b> from the last validity date of the IR.',
    q: { q: 'Within which period must all ATPL theory papers be passed?', a: ['18 months from the end of the month of the first attempt', '12 months from the first attempt', '36 months from the start of the course', '7 years from the first attempt'], c: 0, why: 'The 18 months start at the end of the calendar month of the first attempt. 36 months and 7 years describe how long the passed exams count.' } },
  { t: 'Filling 1,500 hours', s: 'The way to the ATPL', labels: ['Total', 'Multi-pilot'],
    set: { mode: 'hours', view: 'all', t: 0 },
    b: `<p>Six glass tubes, six conditions. The <b>yellow ring</b> is the minimum. Our co-pilot flies 58 hours a month and the tubes fill up. A tube turns green when it is full enough.</p>
<ul><li><b>1,500</b> hours in total, of these <b>500</b> in multi-pilot operations.</li><li><b>250</b> as pilot-in-command. At least 70 of them real command, the rest may be command under supervision, <b>PICUS</b>.</li><li><b>200</b> cross-country, <b>75</b> instrument, <b>100</b> at night.</li><li>Which tube is the last one? Run the time and see.</li></ul>`,
    acts: [['run:0', 'Fill the tubes'], ['t:4.3', 'After 9 months'], ['t:10.55', 'After 2 years']],
    x: 'FCL.510.A: <b>1,500 h</b> total · <b>500</b> multi-pilot · <b>250</b> PIC (or 500 PICUS, or 250 with at least 70 PIC and the rest PICUS) · <b>200</b> cross-country · <b>75</b> instrument · <b>100</b> night.',
    q: { q: 'How many hours in multi-pilot operations does the ATPL(A) require?', a: ['500', '250', '1,000', '1,500'], c: 0, why: 'At least 500 of the 1,500 hours must be flown in multi-pilot operations.' } },
  { t: 'MPL: straight to the airliner', s: 'Another way to the right seat', labels: ['Licence'],
    set: { mode: 'cards', view: 'all', pil: 'mpl', flt: 'foa' },
    b: `<p>The <b>multi-crew pilot licence</b>, MPL, trains a co-pilot directly for an airliner. At least 240 hours, most of them in the simulator. All six cards stand for a flight as airline co-pilot.</p>
<ul><li>Now put the same person <b>alone</b> into a commercial flight: the licence card falls.</li><li>The private flight fails as well, as long as the PPL privileges have not been added.</li><li>With 1,500 hours an MPL holder can get the ATPL too.</li></ul>`,
    acts: [['flt:foa', 'Airline co-pilot'], ['flt:sp', 'Alone, commercial'], ['flt:pvt', 'Private flight'], ['pil:cpl', 'Compare a CPL']],
    x: 'MPL: <b>18 years</b>, at least <b>240 hours</b> of training. Privileges: <b>co-pilot</b> in aeroplanes that need one. Other privileges must be added.',
    q: { q: 'Which privilege does an MPL give without further training?', a: ['Co-pilot in an aeroplane that requires a co-pilot', 'Commander of single-pilot aeroplanes for pay', 'Private flights in any single-engine aeroplane', 'Commander of an airliner after 500 hours'], c: 0, why: 'FCL.405.A limits the MPL to the co-pilot seat of aeroplanes that must have a co-pilot.' } },
  { t: 'Sixty and sixty-five', s: 'When airline flying ends', labels: ['Age 60', 'Age 65', 'Private flying'],
    set: { mode: 'career', view: 'stop', t: 28 },
    b: `<p>From the <b>60th birthday</b> the line turns amber: commercial air transport is only allowed as part of a <b>multi-pilot crew</b>. At <b>65</b> the barrier closes for good.</p>
<ul><li>The barrier stops only <b>commercial air transport</b>. The licence itself stays valid.</li><li>Behind it stands the Cessna again. Private flying goes on as long as the medical and the rating are valid.</li></ul>`,
    acts: [['stop:7', 'Age 60'], ['stop:8', 'Age 65'], ['stop:9', 'Age 70'], ['pil:a61.sp', 'Alone at 61']],
    x: 'FCL.065: <b>60 to 64</b> only in a multi-pilot crew, <b>65</b> and older no commercial air transport.',
    q: { q: 'A 62-year-old ATPL holder wants to fly in commercial air transport. What applies?', a: ['Allowed as a member of a multi-pilot crew', 'Not allowed at all', 'Allowed only as co-pilot', 'Allowed without any limit'], c: 0, why: 'Between 60 and 64 the pilot must be part of a multi-pilot crew. The seat does not matter.' } },
  { g: 'Valid today?' },
  { t: 'Six cards before each flight', s: 'May I fly today?', labels: ['Licence', 'Rating', 'Medical', 'Recent flying', 'Age', 'Fit today'],
    set: { mode: 'cards', view: 'all', pil: 'ok', flt: 'pic' },
    b: `<p>The privileges of a licence count only when everything else fits too. Six cards stand in front of the aircraft. If <b>one</b> falls, this pilot does not fly this flight.</p>
<ul><li>Take the medical away: a card falls and the light turns red.</li><li>Change the flight. A class 2 medical stops an airline flight, but not a private one.</li><li>On board you carry the <b>licence</b>, the <b>medical certificate</b> and a <b>document with your photo</b>.</li></ul>`,
    acts: [['pil:med', 'Medical expired'], ['pil:c2', 'Only class 2'], ['flt:pvt', 'Private flight'], ['pil:ok', 'All in order']],
    x: 'FCL.040: privileges depend on the validity of the <b>ratings</b> and of the <b>medical certificate</b>. FCL.045: carry licence, medical and photo ID.',
    q: { q: 'Which documents must a pilot carry when flying?', a: ['Licence, medical certificate and a personal ID with photo', 'Licence and logbook only', 'Medical certificate and training record', 'Licence and exam results'], c: 0, why: 'The logbook must be shown on request without undue delay, but it is not on the list of documents that are always carried.' } },
  { t: 'Three medicals', s: 'Class 1, class 2 and LAPL', labels: ['Class 1', 'Class 2', 'LAPL medical'],
    set: { mode: 'lanes', view: 'all', lane: 'med', age: 30, t: 0, play: true },
    b: `<p>Every bar starts today, on the day of the examination, and is as long as the certificate is valid. The yellow line is the running time. This pilot is <b>30</b>.</p>
<ul><li><b>Class 1</b> for CPL, MPL and ATPL: <b>12 months</b>.</li><li><b>Class 2</b> for the PPL: <b>60 months</b> at this age.</li><li>The <b>LAPL medical</b> is for light aircraft licences.</li><li>Class 1 also covers what class 2 covers.</li></ul>`,
    acts: [['run:0', 'Let the time run'], ['view:close', 'Closer'], ['age:45', 'Now aged 45']],
    x: 'CPL, MPL, ATPL: <b>class 1</b>. PPL: <b>class 2</b>. LAPL: <b>LAPL medical</b>. Part-MED, MED.A.030 and MED.A.045.',
    q: { q: 'How long is the class 1 medical certificate of a 30-year-old airline pilot valid?', a: ['12 months', '6 months', '24 months', '60 months'], c: 0, why: 'Twelve months is the basic validity. It drops to six months only from 60, or from 40 in single-pilot commercial passenger flights.' } },
  { t: 'Older means shorter', s: 'Forty, fifty and sixty', labels: ['Class 1', 'Class 2', 'LAPL medical'],
    set: { mode: 'lanes', view: 'all', lane: 'med', age: 45, t: 0 },
    b: `<p>Change the age and watch the bars shrink. The posts mark the last valid month.</p>
<ul><li><b>Class 1:</b> 12 months, but <b>6 months from 60</b>. Also 6 months <b>from 40</b> for single-pilot commercial flights with passengers.</li><li><b>Class 2:</b> 60 months below 40, <b>24</b> between 40 and 49, <b>12</b> from 50.</li><li><b>LAPL:</b> 60 months below 40, then 24.</li><li>Nobody gains time with an exam just before a birthday: a class 2 issued before 40 ends at 42 at the latest.</li></ul>`,
    acts: [['age:30', '30'], ['age:39', '39'], ['age:45', '45'], ['age:55', '55'], ['age:62', '62'], ['sp:1', 'Single-pilot, passengers']],
    x: 'Class 1: <b>12 months</b>, <b>6</b> from 60, <b>6</b> from 40 when single-pilot with passengers. Class 2: <b>60 / 24 / 12 months</b> with limits at 40 and 50.',
    q: { q: 'A 45-year-old flies passengers alone in commercial air transport. How long is the class 1 valid for this work?', a: ['6 months', '12 months', '24 months', '60 months'], c: 0, why: 'From 40, single-pilot commercial flights with passengers shorten the class 1 to six months. For multi-pilot flying it would still be twelve.' } },
  { t: 'Early, but not too early', s: 'Revalidation keeps the date', labels: ['Exam in time', 'Exam too early', 'Exam too late'],
    set: { mode: 'lanes', view: 'all', lane: 'reval', t: 0, play: true },
    b: `<p>Three pilots, the same old certificate for 12 months. The first goes to the doctor one month before it ends. The new certificate starts at the <b>old expiry date</b>: nothing is lost.</p>
<ul><li>The medical may be renewed up to <b>45 days</b> before expiry without losing time.</li><li>The second pilot goes 3 months early. Now the new period counts from the examination, and 3 months are lost.</li><li>The third comes too late. In the red gap there is no flying.</li></ul>`,
    acts: [['run:0', 'Let the time run'], ['t:6.7', 'Month 12'], ['t:7.4', 'In the gap']],
    x: 'Medical: up to <b>45 days</b> early. Class and type ratings: check within the last <b>3 months</b>. <b>Revalidation</b> happens before expiry, <b>renewal</b> after it.',
    q: { q: 'How early may a medical certificate be revalidated so that the new period starts at the old expiry date?', a: ['Up to 45 days before expiry', 'Up to 14 days before expiry', 'Up to 3 months before expiry', 'At any time'], c: 0, why: '45 days for the medical. The 3 months belong to the proficiency check for ratings.' } },
  { t: 'Not fit today', s: 'A valid medical is not enough', labels: ['Fit today', 'Medical'],
    set: { mode: 'cards', view: 'all', pil: 'cold', flt: 'pic', play: true },
    b: `<p>The medical is valid, but the pilot has a cold, took a tablet and feels dizzy. The last card falls, and the pilot alone has to notice it.</p>
<ul><li>Do not fly with <b>reduced fitness</b>, or with medicine or a treatment that could affect safety.</li><li>Ask an <b>aero-medical examiner</b> before the next flight after an operation, a serious illness or injury, a stay in hospital, when regular medicine or glasses are needed for the first time, and in pregnancy.</li></ul>`,
    acts: [['pil:cold', 'A cold and pills'], ['flt:pvt', 'Private flight'], ['pil:ok', 'Healthy again']],
    x: 'MED.A.020: a <b>decrease in medical fitness</b> grounds you at once, even if the certificate is valid. No privileges until the examiner has assessed you.',
    q: { q: 'A pilot starts to take medicine regularly. The medical certificate is valid for 5 more months. What is right?', a: ['Seek aero-medical advice before flying again', 'Fly on and report it at the next examination', 'Fly only as co-pilot', 'Wait 24 hours, then fly'], c: 0, why: 'Starting regular medication is on the list of MED.A.020. Advice comes first, flying after.' } },
  { t: 'Three landings in ninety days', s: 'Recent experience', labels: ['Recent flying'],
    set: { mode: 'cards', view: 'all', pil: 'ldg', flt: 'pic', play: true },
    b: `<p>Licence, rating and medical are fine, but this pilot was on holiday: only two landings in 90 days. The card for recent flying falls.</p>
<ul><li>For flights with passengers and in commercial air transport: <b>3 take-offs, approaches and landings</b> in the last <b>90 days</b>, in the same type or class.</li><li>A <b>full flight simulator</b> of the type counts too.</li><li>Commander at <b>night</b> with passengers: one of them at night, unless the pilot holds an instrument rating.</li></ul>`,
    acts: [['pil:ldg', 'Two landings'], ['pil:ok', 'Three or more'], ['flt:pvt', 'With friends']],
    x: 'FCL.060: <b>3 + 3 in 90 days</b> as pilot flying, in the aircraft or a <b>full flight simulator</b>.',
    q: { q: 'Which recent experience does a pilot need to carry passengers?', a: ['3 take-offs, approaches and landings in the last 90 days', '3 flights in the last 30 days', '12 hours in the last 12 months', '1 landing in the last 28 days'], c: 0, why: 'Ninety days and three of each, in the same type or class or in a full flight simulator.' } },
  { t: 'The rhythm of a year', s: 'Checks that keep coming back', labels: ['Class 1 medical', 'Type rating check', 'Operator check', 'Line check'],
    set: { mode: 'lanes', view: 'all', lane: 'year', age: 34, t: 0, play: true },
    b: `<p>Two years of an airline pilot, one row for each thing that expires. Where the shade of a bar changes, something was passed again.</p>
<ul><li>The <b>operator proficiency check</b> comes every <b>6 months</b>, in the simulator.</li><li><b>Line check</b> and <b>emergency equipment training</b>: every 12 months.</li><li>Type rating and medical: 12 months.</li><li>Leave one out: the row turns red and flying for the airline stops, although all others are valid.</li></ul>`,
    acts: [['run:0', 'Let the time run'], ['skip:opc', 'Miss the operator check'], ['skip:med', 'Miss the medical'], ['skip:0', 'Nothing missed']],
    x: 'ORO.FC.230: operator proficiency check <b>6 calendar months</b>, line check <b>12</b>, emergency and safety equipment <b>12</b>.',
    q: { q: 'How long is an operator proficiency check valid?', a: ['6 calendar months', '12 calendar months', '90 days', '24 calendar months'], c: 0, why: 'Six months. The line check and the emergency equipment check last twelve.' } },
  { g: 'One day on duty' },
  { t: 'Duty, FDP and flight time', s: 'Three clocks that run together', labels: ['Report', 'Limit', 'End of FDP'],
    set: { mode: 'duty', view: 'all', duty: 'day', t: 0, play: true },
    b: `<p>The dial shows 24 hours, midnight at the back. At <b>07:00</b> the crew report. The blue band is the <b>flight duty period</b>, FDP. The pink arches are the flights.</p>
<ul><li><b>FDP:</b> from reporting until the engines stop after the <b>last sector</b>.</li><li><b>Duty period:</b> until the crew are free of all duties. The grey piece after the last flight belongs to it.</li><li><b>Flight time</b> (block time): from the first movement of the aircraft for take-off until it stands with engines off.</li><li>The light band is unused time up to the red post, the <b>limit</b>.</li></ul>`,
    acts: [['run:0', 'Run the day'], ['m:rep', 'Report'], ['m:end', 'End of FDP'], ['view:top', 'From above']],
    x: 'FDP: <b>report → engines off after the last sector</b>. The duty period is longer, because it includes post-flight duty.',
    q: { q: 'When does the flight duty period end?', a: ['When the aircraft stands with engines off after the last sector', 'When the crew leave the airport', 'At the last touchdown', 'When the crew arrive at the hotel'], c: 0, why: 'The FDP covers reporting until engines off at the end of the last sector. Post-flight duty counts as duty, but not as FDP.' } },
  { t: 'Start time and sectors', s: 'The table for the maximum FDP', labels: ['Limit', 'Report'],
    set: { mode: 'duty', view: 'all', duty: 'day', t: 9 },
    b: `<p>How far away is the red post? Two things decide: <b>when</b> you report and <b>how many sectors</b> you fly.</p>
<ul><li>Best case: report between <b>06:00 and 13:29</b>, one or two sectors: <b>13 hours</b>.</li><li>From the <b>third</b> sector on, each one takes away <b>30 minutes</b>.</li><li>Report between <b>17:00 and 04:59</b>: only <b>11 hours</b>.</li><li>It never goes below <b>9 hours</b>.</li></ul>`,
    acts: [['duty:day', '07:00, 4 sectors'], ['d:sec=2', '2 sectors'], ['duty:hops', '8 short sectors'], ['duty:eve', '17:30, 2 sectors'], ['tab:duty', 'Set your own day']],
    x: 'ORO.FTL.205, acclimatised crew: <b>13:00</b> for 1 to 2 sectors at 06:00 to 13:29, minus <b>0:30</b> for each sector from the third, <b>11:00</b> at night, never below <b>9:00</b>.',
    q: { q: 'An acclimatised crew report at 08:00 for 4 sectors. What is the basic maximum daily FDP?', a: ['12:00', '13:00', '11:30', '11:00'], c: 0, why: '13:00 for one or two sectors, minus 30 minutes for the third and 30 for the fourth.' } },
  { t: 'Early starts and the WOCL', s: 'The low point of the body clock', labels: ['Limit', 'Report'],
    set: { mode: 'duty', view: 'all', duty: 'early', t: 0, play: true },
    b: `<p>The purple piece on the dial is the <b>window of circadian low</b>, WOCL: 02:00 to 05:59 in the time zone to which the crew are acclimatised. A report at 05:15 already touches it, and the limit shrinks.</p>
<ul><li>05:15 with four sectors: <b>11:15</b> instead of 12:00.</li><li>A duty that touches 02:00 to 04:59 is a <b>night duty</b>.</li><li>For early starts, late finishes and nights in a row the operator must plan more recovery.</li></ul>`,
    acts: [['duty:early', 'Report 05:15'], ['d:rep=360', 'Report 06:00'], ['d:rep=240', 'Report 04:00'], ['view:top', 'From above']],
    x: 'WOCL: <b>02:00 to 05:59</b>. Night duty: any part of <b>02:00 to 04:59</b>. How the body feels it is part of 040.',
    q: { q: 'Which period is the window of circadian low?', a: ['02:00 to 05:59 in the acclimatised time zone', '00:00 to 06:00 UTC', '22:00 to 06:00 at the destination', '03:00 to 04:59 at the home base'], c: 0, why: 'The WOCL is tied to the time zone to which the crew member is acclimatised.' } },
  { t: 'The thunderstorm', s: 'Commander’s discretion', labels: ['Limit', 'Discretion ends'],
    set: { mode: 'duty', view: 'all', duty: 'day', dv: { rep: 390, blk: 100, ta: 50, delay: 120 }, t: 0, play: true },
    b: `<p>The day was planned within the limit. Before the last sector a thunderstorm costs two hours, and the blue band runs past the red post. Now it is <b>amber</b>.</p>
<ul><li>For <b>unforeseen</b> events after reporting, the commander may extend the FDP by up to <b>2 hours</b>, with an augmented crew up to <b>3</b>.</li><li>The commander asks <b>all crew members</b> how alert they are first.</li><li>Every use is reported to the operator. Above <b>1 hour</b> the authority gets a copy within 28 days.</li><li>Discretion is not a planning tool. A plan beyond the limit is not allowed.</li></ul>`,
    acts: [['d:delay=0', 'No delay'], ['d:delay=120', '2 hours late'], ['d:delay=300', '5 hours late'], ['m:end', 'End of FDP']],
    x: 'ORO.FTL.205(f): up to <b>+2 h</b>, augmented <b>+3 h</b>. Rest may be reduced, but never below <b>10 h</b>. Report above <b>1 h</b>: copy to the authority within <b>28 days</b>.',
    q: { q: 'By how much may the commander extend the FDP of a non-augmented crew after unforeseen circumstances?', a: ['Up to 2 hours', 'Up to 1 hour', 'Up to 3 hours', 'Without limit, if all agree'], c: 0, why: 'Two hours, or three with an augmented crew. The agreement of the crew does not raise the limit.' } },
  { t: 'Longer by plan', s: 'Extension and split duty', labels: ['Limit', 'Report'],
    set: { mode: 'duty', view: 'all', duty: 'split', t: 0, play: true },
    b: `<p>One flight in the evening, a long break in a hotel, one flight in the morning: a <b>split duty</b>. Half of the break is added to the limit, so the red post moves on.</p>
<ul><li>The break must last at least <b>3 hours</b>, without the time for travel and preparation. It still counts in full as FDP.</li><li>From 6 hours, or when it touches the WOCL, the operator provides <b>suitable accommodation</b>.</li><li>Without a break, the operator can plan <b>1 hour</b> more, at most <b>twice in 7 days</b>, with extra rest.</li></ul>`,
    acts: [['duty:split', 'Split duty'], ['d:brk=0', 'Without the break'], ['duty:day.ext=1', 'Planned extension']],
    x: 'Planned extension: <b>+1 h, twice in 7 consecutive days</b>. Split duty: break of at least <b>3 h</b>, FDP plus up to <b>50 %</b> of it.',
    q: { q: 'How often may an operator plan the extension of the FDP by up to 1 hour?', a: ['Not more than twice in any 7 consecutive days', 'Once per day', 'Three times in 28 days', 'As often as the crew agree'], c: 0, why: 'Twice in seven consecutive days, with longer rest before and after, or after the duty.' } },
  { t: 'Waiting by the phone', s: 'Standby', labels: ['Standby', 'Report', 'Limit'],
    set: { mode: 'duty', view: 'all', duty: 'sby', t: 0, play: true },
    b: `<p>The yellow band outside is <b>standby at home</b>, from 07:00. The call comes late and the crew report at 15:30, after 8½ hours. The limit has moved closer.</p>
<ul><li>Everything beyond the first <b>6 hours</b> of standby is taken off the maximum FDP: here 2½ hours.</li><li>Standby at home lasts <b>16 hours</b> at most, and <b>25 %</b> of it counts as duty.</li><li>At the <b>airport</b>, standby counts in full as duty, and the FDP shrinks after <b>4 hours</b>.</li></ul>`,
    acts: [['duty:sby', '8½ hours of standby'], ['d:sby=600', '5½ hours of standby'], ['d:sby=0', 'No standby']],
    x: 'Standby at home: maximum <b>16 h</b>, reduction after <b>6 h</b>, <b>25 %</b> counts as duty. Airport standby: reduction after <b>4 h</b>, counts in full.',
    q: { q: 'A crew member is called from home standby and reports after 8 hours. What happens to the maximum FDP?', a: ['It is reduced by 2 hours', 'It stays the same', 'It is reduced by 8 hours', 'It is extended by 2 hours'], c: 0, why: 'The time beyond the first 6 hours of standby is taken off the maximum FDP.' } },
  { t: 'Sleeping on board', s: 'The augmented crew', labels: ['Limit', 'Report', 'Rest'],
    set: { mode: 'duty', view: 'all', duty: 'long', t: 0, play: true },
    b: `<p>A 777-9 flies 12½ hours in one go. Two pilots could never do that within 13 hours, so a <b>third pilot</b> comes along and they take turns in the bunk.</p>
<ul><li>One additional pilot: <b>14, 15 or 16 hours</b>, depending on the rest facility. Class 1 is a flat bunk, class 3 a reclining seat.</li><li>Two additional pilots: <b>15, 16 or 17 hours</b>.</li><li>One more hour if a sector lasts more than <b>9 hours</b> and there are at most two.</li><li>At most <b>3 sectors</b>, and every pilot rests at least 90 minutes in a row.</li></ul>`,
    acts: [['duty:long', '3 pilots, bunk'], ['d:fac=3', '3 pilots, seat'], ['d:crew=4', '4 pilots'], ['duty:long.crew=2', 'Only 2 pilots']],
    x: 'In-flight rest, class 3 / 2 / 1: <b>14 / 15 / 16 h</b> with one, <b>15 / 16 / 17 h</b> with two additional pilots. All rest on board counts as FDP.',
    q: { q: 'Which rest facility allows the longest FDP for an augmented crew?', a: ['Class 1, a flat or almost flat bunk', 'Class 2, a deeply reclining seat', 'Class 3, a seat that reclines 40 degrees', 'All three are equal'], c: 0, why: 'The better the sleep, the longer the FDP. Class 1 reclines at least 80 degrees and is separated from passengers and flight deck.' } },
  { t: 'Then sleep', s: 'Minimum rest', labels: ['Rest', 'End of duty'],
    set: { mode: 'duty', view: 'all', duty: 'eve', t: 13 },
    b: `<p>After the duty the green band begins on the inner ring: <b>rest</b>. Only at its end may the next FDP start.</p>
<ul><li>At the <b>home base</b>: as long as the duty before, at least <b>12 hours</b>.</li><li>Away from home: as long as the duty before, at least <b>10 hours</b>, with an <b>8-hour</b> chance to sleep.</li><li>Every week a long recovery: at least <b>36 hours with 2 local nights</b>. Not more than <b>168 hours</b> may lie between two of them.</li></ul>`,
    acts: [['d:away=0', 'At home: 12 hours'], ['d:away=1', 'Away: 10 hours'], ['m:off', 'End of duty'], ['m:next', 'Rest completed']],
    x: 'Rest: home base <b>≥ 12 h</b>, away <b>≥ 10 h</b>, in both cases <b>at least the length of the duty before</b>. Recovery: <b>36 h incl. 2 local nights</b>, every <b>168 h</b>.',
    q: { q: 'A duty period of 13 hours ends at the home base. What is the minimum rest?', a: ['13 hours', '12 hours', '10 hours', '36 hours'], c: 0, why: 'The rest is at least as long as the preceding duty period. Twelve hours is only the lower limit.' } },
  { g: 'Weeks and years' },
  { t: 'Windows that roll', s: '60, 110 and 190 hours', labels: ['7 days', '14 days', '28 days'],
    set: { mode: 'roster', view: 'all', ros: 'norm', t: 0, play: true },
    b: `<p>Each column is one day: blue for duty, pink for flight time. Three glass boxes roll along and always look back over the last <b>7, 14 and 28 days</b>. The tubes behind show what is inside.</p>
<ul><li>Duty: <b>60 h</b> in 7 days, <b>110 h</b> in 14, <b>190 h</b> in 28. The red ring is the limit.</li><li>Every day a new day comes in at the front and an old one drops out at the back.</li><li>In the heavy week the smallest tube overflows first.</li></ul>`,
    acts: [['ros:norm', 'Normal month'], ['ros:week', 'Heavy week'], ['ros:creep', 'Slowly too much'], ['view:side', 'Along the days']],
    x: 'ORO.FTL.210, duty: <b>60 h / 7 days · 110 h / 14 days · 190 h / 28 days</b>. All are <b>consecutive</b> days, not calendar weeks.',
    q: { q: 'What is the maximum duty time in any 7 consecutive days?', a: ['60 hours', '55 hours', '70 hours', '100 hours'], c: 0, why: 'Sixty hours in 7, 110 in 14 and 190 in 28 consecutive days.' } },
  { t: 'The slow overflow', s: 'Why one window is not enough', labels: ['7 days', '14 days', '28 days'],
    set: { mode: 'roster', view: 'all', ros: 'creep', t: 0, play: true },
    b: `<p>This crew member works <b>58 hours every week</b>. The 7-day tube stays below 60 all the time. Watch the second tube.</p>
<ul><li>After the second week: 116 hours in 14 days. The limit is <b>110</b>.</li><li>In 28 days it would be 232 hours instead of 190.</li><li>So a full week must be followed by a lighter one.</li></ul>`,
    acts: [['run:0', 'Run the weeks'], ['day:6', 'After week 1'], ['day:13', 'After week 2'], ['day:27', 'After week 4']],
    x: 'All limits apply <b>at the same time</b>. 2 × 60 is more than 110, and 4 × 60 is far more than 190.',
    q: { q: 'A crew member has worked 60 hours in the last 7 days. How many hours of duty are possible in the next 7 days at most?', a: ['50 hours', '60 hours', '40 hours', '130 hours'], c: 0, why: 'In 14 consecutive days 110 hours are allowed. 110 minus 60 leaves 50.' } },
  { t: '100, 900 and 1,000 hours', s: 'Limits for flight time', labels: ['12 months', 'Calendar year'],
    set: { mode: 'roster', view: 'all', yr: 'hump', t: 0, play: true },
    b: `<p>Now each column is a <b>month</b> of flight time. One box stands still and shows the <b>calendar year</b>, the other rolls over the last <b>12 months</b>.</p><p>Both years stay below 900 hours, and still this pilot is grounded in spring. The busy months lie around New Year: the calendar cuts them in two, the rolling box does not.</p>
<ul><li><b>100 h</b> in 28 consecutive days.</li><li><b>900 h</b> in a calendar year.</li><li><b>1,000 h</b> in 12 consecutive calendar months.</li></ul>`,
    acts: [['run:0', 'Run two years'], ['day:11', 'End of year 1'], ['day:17', 'June of year 2'], ['yr:even', 'Even year'], ['ros:fly', '100 hours in 28 days']],
    x: 'Flight time: <b>100 h / 28 days · 900 h / calendar year · 1,000 h / 12 consecutive calendar months</b>.',
    q: { q: 'What is the maximum total flight time in 12 consecutive calendar months?', a: ['1,000 hours', '900 hours', '1,200 hours', '2,000 hours'], c: 0, why: '1,000 hours in any 12 consecutive calendar months. The 900 hours apply to the calendar year.' } },
  { t: 'Who is responsible?', s: 'Operator and crew', labels: ['Fit today'],
    set: { mode: 'cards', view: 'crew', pil: 'ok', flt: 'pic' },
    b: `<p>Limits do not make anybody rested. Both sides have duties, and the light turns green only when both do their part.</p>
<ul><li>The <b>operator</b> publishes rosters early, plans enough rest, names a <b>home base</b> and keeps the records.</li><li>The <b>crew member</b> uses the rest to sleep, keeps to the limits, also when working for several operators, and <b>does not fly when tired or unfit</b>.</li><li>The rules follow ICAO <b>Annex 6</b> for flight time and <b>Annex 1</b> for licences.</li></ul>`,
    acts: [['pil:cold', 'Not fit today'], ['pil:ok', 'All in order'], ['tab:practice', 'Decide yourself']],
    x: 'CAT.GEN.MPA.100: a crew member <b>shall not perform duties</b> when unfit or fatigued. Being within the limits is no excuse.',
    q: { q: 'A pilot is within all limits, but did not sleep and feels too tired. What is right?', a: ['The pilot must not fly and reports it', 'The pilot must fly, because the limits are met', 'The commander may order the flight', 'The pilot flies and takes a longer rest afterwards'], c: 0, why: 'Limits are the outer frame. The duty not to fly when unfit or fatigued applies in addition.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null, curLes = -1;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'lizenzen', open: setupLesson, act, isActive, after: () => changed() }); }
function setupLesson(k) { curLes = k; if (k < 0) return; const s = Object.assign({}, lessonItems[k].set); Object.assign(S, DEFS()); for (const q of ['pil', 'flt', 'lane', 'age', 'ros', 'yr']) if (q in s) S[q] = s[q]; if (s.duty) S.d = dutyOf(s.duty); if (s.dv) Object.assign(S.d, s.dv); setMode(s.mode, s.t || 0, s.view, !!s.play); }
function openLesson(k, st) { if (k < 0) LES.list(); else LES.open(k, st || 0); }
const dutyOf = id => Object.assign({}, LX.D0, LX.DUTY[id][2]);
const split = c => { const i = c.indexOf(':'); return [c.slice(0, i), c.slice(i + 1)]; }, kv = v => { const i = v.indexOf('='); return [v.slice(0, i), +v.slice(i + 1)]; };
const isDuty = id => { const d = dutyOf(id); return Object.keys(d).every(k => d[k] === S.d[k]); };
const MARK = { rep: () => S.d.rep + 1, end: () => PL.end - 1, off: () => PL.off + 1, next: () => PL.next };
function isActive(c) {
  const [k, v] = split(c), md = S.mode;
  if (k === 'view') return S.view === v; if (k === 'stop') return md === 'career' && Math.abs(S.t - v * LX.SEC) < 0.05; if (k === 'pil') { const [a, b] = v.split('.'); return md === 'cards' && S.pil === a && (!b || S.flt === b); } if (k === 'flt') return md === 'cards' && S.flt === v;
  if (k === 'age') return S.age === +v; if (k === 'sp') return S.sp === +v; if (k === 'skip') return S.skip === (v === '0' ? '' : v); if (k === 'ros') return md === 'roster' && !S.yr && S.ros === v; if (k === 'yr') return S.yr === v; if (k === 'day') return md === 'roster' && !S.play && rosDay(S.t) === +v;
  if (k === 'duty') { const [a, b] = v.split('.'); if (!b) return isDuty(a); const [q, w] = kv(b), d = dutyOf(a); d[q] = w; return Object.keys(d).every(x => d[x] === S.d[x]); } if (k === 'd') { const [q, w] = kv(v); return S.d[q] === w; } return false;
}
// Knöpfe in den Lektionen und im Menü
function act(g) {
  const [k, v] = split(g), md = S.mode, vw = m => md === m && S.view ? S.view : 'all';
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { if (views().some(q => q[0] === v)) go(v); return; }
  if (k === 'run') { S.t = +v; S.play = true; go(S.view, true); syncUi(); return; }
  if (k === 't') { S.t = clamp(+v, 0, TMAX()); S.play = false; tick1(); return; }
  if (k === 'stop') { if (md !== 'career') setMode('career', v * LX.SEC, 'stop', false); else { S.t = v * LX.SEC; S.play = false; go(S.view === 'all' || S.view === 'top' ? 'stop' : S.view); syncUi(); } return; }
  if (k === 'pil') { const [a, b] = v.split('.'); S.pil = a; if (b) S.flt = b; setMode('cards', 0, vw('cards'), true); return; }
  if (k === 'flt') { S.flt = v; setMode('cards', 0, vw('cards'), true); return; }
  if (k === 'lane') { S.lane = v; S.skip = ''; setMode('lanes', 0, vw('lanes'), true); return; }
  if (k === 'age' || k === 'sp') { S[k] = +v; if (k === 'sp' && +v && S.age < 40) S.age = 45; if (S.lane === 'reval') S.lane = 'med'; if (md !== 'lanes') setMode('lanes', 0, 'all', false); else { if (S.view === 'close') go('all'); S.t = 0; S.play = false; tick1(); } return; }
  if (k === 'skip') { S.skip = v === '0' ? '' : v; S.lane = 'year'; setMode('lanes', S.skip ? 7.4 : 0, vw('lanes'), true); return; }
  if (k === 'hours') { setMode('hours', 0, 'all', true); return; }
  if (k === 'duty') { const [a, b] = v.split('.'); S.d = dutyOf(a); if (b) { const [q, w] = kv(b); S.d[q] = w; } setPlan(); setMode('duty', 0, vw('duty'), true); return; }
  if (k === 'd') { const [q, w] = kv(v); S.d[q] = w; if (q === 'crew' && w === 2) S.d.fac = 1; LX.cap(S.d); setPlan(); const m = md === 'duty' ? S.t : 0; if (md !== 'duty') setMode('duty', 0, 'all', false); S.t = Math.max(m, dutyT(q === 'away' ? PL.next : PL.end - 1)); S.play = false; tick1(); return; }
  if (k === 'm') { if (md !== 'duty') return; S.t = dutyT(MARK[v]()); S.play = false; tick1(); return; }
  if (k === 'ros') { S.ros = v; S.yr = ''; S.add = 0; setMode('roster', 0, vw('roster'), true); return; }
  if (k === 'yr') { S.yr = v; setMode('roster', 0, vw('roster'), true); return; }
  if (k === 'day') { S.t = rosT4(+v); S.play = false; tick1(); return; }
}
function tick1() { shadowT = 0; runAll(S.t, 0); if (LES) LES.refresh(); syncUi(); }
