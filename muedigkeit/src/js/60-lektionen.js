// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Teil, Flug, Nacht, Dienst, Abend und Ansicht ein.
// Inhalt nach den EASA-Lernzielen 040.02.03.02 (Body rhythm and sleep), 040.02.03.04 (Intoxication), 040.02.03.05 (Incapacitation)
// und 040.03.06.05 (Fatigue and stress management), mit den Lehrwerten des ATPLReady-Kurses 040 (Lektionen 18, 19, 23–25, 45, 46).
const LESSONS = [
  { g: 'The body clock' },
  { t: 'Circadian rhythms and the internal clock', s: 'About 25 hours, reset by daylight',
    set: { mode: 'sleep', bed: 23, sleepH: 8, alc: false, view: 'dial', t: 0 },
    b: `<p>Almost every function of the body rises and falls about once a day: sleep and waking, body temperature, alertness, hormones such as melatonin and cortisol, digestion. These are <b>circadian rhythms</b> (circa dies, about a day).</p>
<p>They are driven by a <b>biological clock in the hypothalamus</b> of the brain. Without any time cues, in a cave or a bunker, the clock keeps running but <b>free-runs at about 25 hours</b>: it would drift later every day.</p>
<ul><li>External time cues called <b>zeitgebers</b> reset it every day. The strongest is <b>daylight</b>; others are meal times, social contact, activity and work.</li><li>Because the free-running clock is longer than 24 hours, it is easier to stay up later (lengthen the day) than to go to bed earlier. Remember this for jet lag.</li><li>On the dial, 00 is in front, 12 at the back: the day runs round like the sun.</li></ul>`,
    acts: [['view:top', 'Dial from above'], ['view:dial', 'Body clock'], ['at:0', 'Play the day']],
    x: 'The body clock sits in the hypothalamus and free-runs at about 25 hours. Zeitgebers (external cues, strongest: daylight) reset it to 24 hours. The pineal gland only releases melatonin when the clock tells it to.',
    q: { q: 'What is the approximate period of the free-running human circadian rhythm?', a: ['About 25 hours', 'Exactly 24 hours', 'About 90 minutes', 'About 22 hours'], c: 0, why: 'Without zeitgebers the clock runs slow, at about 25 hours (the figure taught for the exam). 90 minutes is the sleep cycle, an ultradian rhythm.' } },
  { t: 'Body temperature sets performance', s: 'Lowest at dawn, highest in the evening',
    set: { mode: 'sleep', bed: 23, sleepH: 8, alc: false, view: 'dial', t: 0 },
    labels: ['37.3', '36.3'],
    b: `<p>The wall round the edge of the dial is the <b>core body temperature</b>. It changes by only about <b>1 °C</b> over the day, but very regularly:</p>
<ul><li><b>Minimum</b> in the early morning, around <b>04:00 to 06:00</b> (here 36.3 °C).</li><li>A quick rise after waking, a small <b>post-lunch dip</b> in the early afternoon.</li><li><b>Maximum</b> in the late afternoon and evening, roughly <b>17:00 to 21:00</b> (here 37.3 °C).</li></ul>
<p>Alertness, reaction time and vigilance follow this curve: best near the peak, worst near the minimum. The temperature also decides when you sleep well: you fall asleep easily while it is <b>falling</b>, and sleep in the late morning, while it rises, is short and broken.</p>`,
    acts: [['at:5', 'Jump to 05:00'], ['at:19', 'Jump to 19:00'], ['view:low', 'Close to the wall']],
    x: 'Body temperature is the most important circadian rhythm for sleep and performance. Lowest about 04:00–06:00 (worst performance), highest late afternoon to evening. «Four to six, you\'re in a fix; five to nine, you\'re fine.»',
    q: { q: 'When is a person who is adapted to local time normally least alert?', a: ['Around 04:00 to 06:00, at the lowest body temperature', 'Around 14:00, after lunch', 'Around 18:00, at the highest body temperature', 'Just after waking up, whatever the time'], c: 0, why: 'Alertness follows core temperature. Its minimum in the early morning is the time of greatest sleepiness and highest error risk.' } },
  { t: 'The window of circadian low', s: 'WOCL: 02:00 to 05:59',
    set: { mode: 'sleep', bed: 23, sleepH: 8, alc: false, view: 'top', t: 0 },
    labels: ['WOCL'],
    b: `<p>The EU flight time limitation rules give the low point of the body clock a name: the <b>window of circadian low (WOCL)</b>, the time between <b>02:00 and 05:59</b> in the time zone to which the crew member is <b>acclimatised</b>. It is the red wedge on the dial.</p>
<ul><li>Duties that touch the WOCL are treated as more fatiguing and are limited more strictly.</li><li>«Acclimatised» matters: after a quick trip to New York, the WOCL is still 02:00 to 05:59 <b>Zürich time</b>, which is 20:00 to 23:59 in New York.</li><li>On a night flight the descent and approach often fall right into the WOCL.</li></ul>`,
    acts: [['at:2', 'Jump to 02:00'], ['tab:duty', 'See a night duty']],
    x: 'WOCL (EASA ORO.FTL.105) = 02:00 to 05:59 in the time zone to which the crew member is acclimatised.',
    q: { q: 'How is the window of circadian low (WOCL) defined in the EU flight time limitation rules?', a: ['02:00 to 05:59 in the time zone to which the crew member is acclimatised', '00:00 to 06:00 local time at the place of departure', '02:00 to 05:59 UTC', '22:00 to 06:00 in the time zone of the home base'], c: 0, why: 'The WOCL is tied to the body clock, so it uses the time zone to which the crew member is acclimatised, not UTC or the local time where the aircraft happens to be.' } },

  { g: 'Sleep' },
  { t: 'Sleep stages and 90-minute cycles', s: 'Stage 1 to deep sleep and REM',
    set: { mode: 'sleep', bed: 23, sleepH: 8, alc: false, view: 'low', t: 0 },
    b: `<p>Brain waves, eye movements and muscle tone show two kinds of sleep: <b>non-REM</b> in stages of increasing depth, and <b>REM</b> (rapid eye movement). On the dial the sleep ring is taller the deeper the sleep.</p>
<ul><li><b>Stage 1</b>: the light transition into sleep, a few minutes. <b>Stage 2</b>: true but light sleep, about half of the night.</li><li><b>Stages 3 and 4</b>: deep or <b>slow wave sleep</b>, hard to wake from.</li><li><b>REM</b>: the brain is very active, vivid dreams, the large muscles almost paralysed.</li></ul>
<p>A night is made of <b>cycles of about 90 minutes</b>, four to six a night. Deep sleep comes mostly in the <b>first cycles</b>; the REM periods grow from about 10 minutes to 30 minutes or more towards the morning. REM is about 20 to 25 % of the night.</p>`,
    acts: [['at:0.5', 'First cycle'], ['at:5.5', 'Last cycles'], ['sleepH:4.5', 'Only 4.5 hours'], ['sleepH:8', '8 hours'], ['tab:sleep', 'See the hypnogram']],
    x: 'Sleep cycle ≈ 90 min: stage 1 → 2 → 3/4 (slow wave sleep) → back up → REM. Deep sleep early in the night, REM longer towards the morning, REM ≈ 20–25 %.',
    q: { q: 'How long is a typical sleep cycle?', a: ['About 90 minutes', 'About 30 minutes', 'About 4 hours', 'About 25 minutes'], c: 0, why: 'A cycle from light sleep through deep sleep to REM lasts about 90 minutes (roughly 70 to 110). Adults have four to six of them a night.' } },
  { t: 'REM and non-REM, and alcohol', s: 'Slow wave for the body, REM for the mind',
    set: { mode: 'sleep', bed: 23, sleepH: 8, alc: false, view: 'low', t: 0 },
    b: `<p><b>Slow wave sleep</b> is mainly for <b>physical recovery</b>: growth hormone, repair of tissues. After heavy physical work the next night has more of it, and after sleep loss deep sleep is recovered first.</p>
<p><b>REM sleep</b> is linked to the <b>brain</b>: storing memories, learning, emotional balance. After a day of intensive learning, such as a simulator session, there is more REM. Someone deprived of REM shows a <b>REM rebound</b> the next night.</p>
<ul><li>Switch on alcohol: you fall asleep quickly, but <b>REM is suppressed</b> in the first half of the night and the sleep breaks up towards morning.</li><li>Sleep inertia: woken from deep sleep you are confused and slow for 15 to 30 minutes.</li></ul>`,
    acts: [['alc:1', 'Alcohol in the evening'], ['alc:0', 'No alcohol'], ['tab:sleep', 'Compare the minutes']],
    x: 'Slow wave sleep = physical recovery (more after physical work); REM = memory and learning (more after mental work), REM rebound after REM loss. Alcohol, caffeine and many sleeping tablets suppress REM or deep sleep.',
    q: { q: 'A pilot had a day of intensive simulator training with many new procedures. What changes in the following night?', a: ['The proportion of REM sleep increases', 'The proportion of slow wave sleep increases', 'The sleep cycles become 3 hours long', 'There is no REM sleep in the first half of the night'], c: 0, why: 'REM sleep is linked to learning and memory, so it increases after mental work. Slow wave sleep increases after physical work.' } },
  { t: 'Sleep credit and debit', s: 'One hour asleep buys two awake',
    set: { mode: 'sleep', bed: 23, sleepH: 8, alc: false, view: 'dial', t: 0 },
    labels: ['Sleep credit'],
    b: `<p>A simple model counts sleep in <b>credits</b>, the column of discs beside the dial:</p>
<ul><li>every hour of sleep earns <b>2 credits</b>, every hour awake uses <b>1</b>;</li><li>the bank holds at most <b>16 credits</b>: 8 hours of sleep cover 16 hours awake;</li><li>when the credits are used up, the pilot is in <b>sleep debt</b> (red discs) and performance falls.</li></ul>
<p>Sleeping 11 hours does not give 22 credits: the cap of 16 applies. A 2-hour nap earns 4 credits. Shorten the night to 6 hours and watch the bank: 12 credits, empty 12 hours after waking.</p>`,
    acts: [['sleepH:6', '6 hours'], ['sleepH:8', '8 hours'], ['sleepH:10', '10 hours'], ['at:end', 'Jump to the next afternoon']],
    x: 'Sleep credit: 1 h sleep = 2 credits, 1 h awake = −1 credit, maximum 16. Apply the cap before you go on with the calculation. Naps count at the same rate.',
    q: { q: 'A pilot sleeps 6 hours and then has an 18-hour day. How large is his sleep debit at the end of the day?', a: ['6 hours', '12 hours', '2 hours', 'None, because 6 hours is enough'], c: 0, why: '6 h of sleep = 12 credits. After 12 h awake the credits are gone, so at the end of 18 h he is 18 − 12 = 6 h in debit.' } },
  { t: 'Cumulative sleep debt and naps', s: 'Short nights add up',
    set: { mode: 'duty', duty: 'early', view: 'dial', t: 0 },
    b: `<p>A sleep debt does not disappear by itself. Six hours instead of eight for five nights is a <b>cumulative debt</b> of 10 hours: on the fifth day performance is as poor as after a whole night without sleep, while the person feels only slightly tired.</p>
<ul><li>Typical causes: early starts in a row, night duties, minimum rest in noisy hotels, jet lag.</li><li>Recovery needs <b>at least two consecutive nights</b> of unrestricted sleep, ideally local nights.</li><li><b>Naps</b>: short (20 to 30 minutes, no deep sleep and so no sleep inertia) or a full 90-minute cycle. The most effective preparation for a night duty is a nap beforehand.</li></ul>
<p>This early start began with only 5.5 hours of sleep: the bank runs out before the end of the day.</p>`,
    acts: [['duty:early', 'Early start after 5.5 h'], ['ds:8', 'With 8 h of sleep'], ['tab:duty', 'See the duty tab']],
    x: 'Sleep debt is cumulative and underestimated by the person affected. Recovery: at least two consecutive nights of unrestricted sleep. Naps: about 20–30 min or a full 90-min cycle.',
    q: { q: 'Which statement about a cumulative sleep debt is correct?', a: ['The person affected usually underestimates how impaired he is', 'One long night of 12 hours always repays it', 'Caffeine repays it if taken regularly', 'It only builds up when a pilot sleeps less than 4 hours a night'], c: 0, why: 'People with chronic sleep restriction feel only slightly tired and seriously underestimate their impairment. Recovery needs at least two good nights; caffeine only hides sleepiness.' } },

  { g: 'Jet lag' },
  { t: 'Westbound: the day gets longer', s: 'Zürich to New York, 6 time zones',
    set: { mode: 'jet', flight: 'west', day: 0, view: 'all', t: 0 },
    labels: ['Body', 'New York', 'Zürich'],
    b: `<p>The 787-9 leaves Zürich at 13:00 and lands in New York after 9 hours at <b>16:00 local</b>. The body clock, still on Zürich time, says <b>22:00</b>. Watch the yellow time zones pass under the aircraft and the sun stay with it: the day lasts 30 hours.</p>
<ul><li>Westbound the local clock is <b>behind</b> the body clock. You stay up later than your body is used to and wake very early.</li><li>The body clock has to be <b>delayed</b>. Because it free-runs at about 25 hours, delaying is relatively easy.</li><li>Different rhythms adapt at different speeds (sleep faster, temperature and digestion slower): <b>internal desynchronisation</b>.</li></ul>`,
    acts: [['at:0', 'Fly the route'], ['view:chase', 'Behind the aircraft'], ['view:arr', 'Arrival in New York']],
    x: 'Westbound travel lengthens the day: local time is behind body time and the body clock must be delayed, which is easier because the free-running rhythm is longer than 24 hours.',
    q: { q: 'After a westbound flight across six time zones, what must the body clock do?', a: ['Delay: shift to a later time', 'Advance: shift to an earlier time', 'Nothing, because the flight was in daylight', 'Reset immediately at the first local night'], c: 0, why: 'Westbound the local clock is behind the body clock, so the body clock must move later (delay). That matches its natural tendency to run slow.' } },
  { t: 'Eastbound is harder', s: 'Overnight from New York, landing in the WOCL',
    set: { mode: 'jet', flight: 'east', day: 0, view: 'all', t: 0 },
    b: `<p>The return flight leaves New York at 18:30 and lands in Zürich at <b>08:15</b>. For the body it is <b>02:15</b>: the approach comes in the middle of the WOCL, after a short night in the air (the sun rises early over the Atlantic).</p>
<ul><li>Eastbound the local clock is <b>ahead</b>: you must go to bed and get up earlier. The body clock has to be <b>advanced</b>, against its natural tendency.</li><li>So <b>eastbound jet lag is more severe and lasts longer</b>. Falling asleep in the local evening is hard: the body still thinks it is afternoon.</li><li>«Go West, rest best. Go East, sleep least.»</li></ul>`,
    acts: [['at:0', 'Fly the night'], ['view:arr', 'Arrival in Zürich'], ['flight:west', 'Compare: westbound']],
    x: 'Eastbound travel shortens the day: the body clock must be advanced, which works against its natural 25-hour tendency. Eastbound jet lag is usually more severe and lasts longer than westbound.',
    q: { q: 'Why is jet lag usually worse after an eastbound flight than after a westbound flight?', a: ['The body clock must be advanced, against its natural tendency to run longer than 24 hours', 'Eastbound flights are always longer', 'The cabin altitude is higher eastbound', 'Westbound flights cross fewer time zones'], c: 0, why: 'Eastbound shortens the day and the clock must move earlier. Its free-running period of about 25 hours makes a delay (westbound) easier than an advance.' } },
  { t: 'How long it takes to adapt', s: '1.5 h a day west, 1 h a day east',
    set: { mode: 'jet', flight: 'west', day: 0, view: 'arr', t: 'end' },
    labels: ['Body'],
    b: `<p>Local daylight and meal times pull the body clock towards the new time, but only slowly. The rule of thumb:</p>
<ul><li><b>westbound</b>: about <b>1.5 hours per day</b>; New York needs 6 ÷ 1.5 = <b>4 days</b>;</li><li><b>eastbound</b>: about <b>1 hour per day</b>; back to Zürich needs 6 ÷ 1 = <b>6 days</b>;</li><li>as a simple overall estimate: <b>one day per time zone</b>.</li></ul>
<p>Move the days in the Jet lag tab and watch the two hands of the clock above New York come together. On a typical two-day layover the crew <b>never adapts</b>: the body clock moves only 2 to 3 hours before the flight home.</p>`,
    acts: [['day:2', 'Day 2'], ['day:4', 'Day 4'], ['flight:east', 'Eastbound'], ['tab:jet', 'See the chart']],
    x: 'Adaptation: about 1.5 h per day westbound, about 1 h per day eastbound, roughly one day per time zone. 6 zones west ≈ 4 days, 6 zones east ≈ 6 days.',
    q: { q: 'A crew flies 7 time zones eastbound. Roughly how long does the body clock need to adapt?', a: ['About 7 days', 'About 2 days', 'About 4.5 days', 'It adapts during the first local night'], c: 0, why: 'Eastbound the clock adapts by about 1 hour per day: 7 zones ≈ 7 days.' } },
  { t: 'North–south: tired, but no jet lag', s: 'Zürich to Johannesburg',
    set: { mode: 'jet', flight: 'south', day: 0, view: 'all', t: 0 },
    b: `<p>Zürich to Johannesburg is a long flight, 10 h 45 min overnight, but it crosses only <b>one</b> time zone. The body clock and the local clock stay almost together: <b>no circadian dysrhythmia</b>.</p>
<ul><li>The crew is still tired: they have been awake through the night and flown through the WOCL.</li><li>That is <b>fatigue</b> from sleep loss, not jet lag. One or two good nights repay it.</li><li>Jet lag needs a change of time zone: the length of the flight alone does not cause it.</li></ul>`,
    acts: [['at:0', 'Fly the night'], ['view:arr', 'Arrival in Johannesburg'], ['flight:far', 'Compare: Singapore']],
    x: 'Jet lag (circadian dysrhythmia) is caused by crossing time zones quickly, not by the flight time. A long north–south night flight causes fatigue but no jet lag.',
    q: { q: 'Which flight is most likely to cause circadian dysrhythmia (jet lag)?', a: ['Zürich to Singapore, 7 time zones eastbound', 'Zürich to Johannesburg overnight, 1 time zone', 'A 10-hour north–south flight in daylight', 'A day of four short sectors within Europe'], c: 0, why: 'Jet lag needs a rapid change of time zones; the more zones and the eastbound direction make it worse. The north–south flights cause fatigue, not jet lag.' } },
  { t: 'Coping with jet lag', s: 'Light, meals, naps; no alcohol or pills',
    set: { mode: 'jet', flight: 'far', day: 0, view: 'all', t: 0 },
    b: `<p>Symptoms of jet lag: poor sleep at local night, sleepiness and microsleeps during the day, slower reactions and poorer judgement, <b>stomach and bowel problems</b>, headache and irritability, and a growing sleep debt over a rotation.</p>
<ul><li><b>Start rested.</b> On a <b>short layover</b> stay on home time for sleep and meals; dark, quiet, cool room.</li><li>On a <b>longer stay</b> adopt local time quickly: daylight in the morning after an eastbound flight, in the afternoon and evening after a westbound one; meals at local times.</li><li>Naps: short or a full cycle. Exercise, light meals, plenty of water.</li><li><b>No alcohol</b> to fall asleep, and no sleeping tablets or melatonin unless agreed with an aero-medical examiner.</li></ul>`,
    acts: [['at:0', 'Fly to Singapore'], ['day:3', 'Day 3'], ['tab:jet', 'See the tips']],
    x: 'Accepted coping strategies: rest before, stay on home time for short layovers, light and meal timing, naps, exercise and water. Alcohol and unapproved sleeping tablets (also melatonin) are wrong answers.',
    q: { q: 'Which is an accepted way for aircrew to cope with jet lag after a long layover eastbound?', a: ['Seek daylight in the local morning and eat at local meal times', 'Drink a glass of wine to fall asleep at the local bedtime', 'Take a sleeping tablet bought at the airport', 'Stay awake for 36 hours to reset the clock'], c: 0, why: 'Daylight is the strongest zeitgeber; morning light helps to advance the clock after an eastbound flight. Alcohol and unapproved sleeping tablets impair sleep and performance.' } },

  { g: 'Fatigue on duty' },
  { t: 'A night duty into the WOCL', s: 'Sleep pressure and the body clock together',
    set: { mode: 'duty', duty: 'night', view: 'dial', t: 0 },
    labels: ['Duty', 'Sleep credit'],
    b: `<p>Two forces decide how sleepy a pilot is: <b>sleep pressure</b>, which grows the longer he is awake, and the <b>body clock</b>. On a night flight both work against him: the credit runs down while the temperature falls towards its minimum.</p>
<ul><li>Up at 07:00, report 21:00, 11 hours of duty: at the end he has been awake for 23 hours and the last hours are in the WOCL (the red part of the green duty ring).</li><li>The inner wall shows <b>alertness</b>: it drops sharply in the last hours, during the descent and approach.</li><li>Vigilance also falls with <b>time on task</b>, especially in a monotonous, automated cruise.</li></ul>`,
    acts: [['at:end', 'Jump to the approach'], ['view:low', 'Close to the duty'], ['tab:duty', 'See the chart']],
    x: 'Performance on duty depends on time of day (circadian), time awake (sleep credit) and time on task. Worst: the end of a long duty in the WOCL, e.g. an approach at 05:00 body time after a night flight.',
    q: { q: 'During a night flight, when is a pilot\'s alertness usually lowest?', a: ['Towards the end of the duty, in the early morning hours of the body clock', 'Just after take-off around midnight', 'In the evening before the duty', 'It stays constant if the pilot is motivated'], c: 0, why: 'Sleep pressure has built up for many hours and the body clock reaches its low point around 04:00–06:00: the descent and approach often fall into this window.' } },
  { t: 'A nap before the night', s: 'Credits for the end of the duty',
    set: { mode: 'duty', duty: 'nightnap', view: 'dial', t: 0 },
    labels: ['Nap', 'Sleep credit'],
    b: `<p>The same night duty with a <b>2-hour nap</b> in the afternoon: +4 credits, and the time awake at the end of the duty drops from 23 to 12 hours. The bank no longer runs empty.</p>
<ul><li>An afternoon nap is not easy: sleep pressure is still low and the temperature is rising towards its evening peak. A dark, quiet room helps.</li><li>Choose the length: about 20 to 30 minutes or a full 90-minute cycle, to avoid waking from deep sleep (sleep inertia).</li><li>In flight, some operators allow <b>controlled rest</b> on the flight deck in the cruise, so that the pilot is fresh for the descent. It is not a cure for a duty planned badly.</li></ul>`,
    acts: [['duty:night', 'Without the nap'], ['duty:nightnap', 'With the nap'], ['nap:0.5', '30-minute nap']],
    x: 'A well-timed nap before a night duty is the most effective preparation. Nap about 20–30 min (no deep sleep) or a full 90-min cycle. Controlled rest only where the operator\'s procedures allow it.',
    q: { q: 'Why should a nap be either short (about 20–30 min) or a full cycle of about 90 min?', a: ['To avoid waking from deep sleep and suffering sleep inertia', 'Because shorter naps do not earn any credits', 'Because REM sleep is dangerous before a flight', 'Because naps longer than 30 minutes reset the body clock'], c: 0, why: 'Waking from slow wave sleep causes grogginess (sleep inertia) for 15–30 minutes. Short naps stay in light sleep; a full cycle ends in light sleep or REM.' } },
  { t: 'Fatigue: kinds, signs and FRMS', s: 'Short-term and chronic',
    set: { mode: 'duty', duty: 'early', view: 'dial', t: 'end' },
    b: `<p><b>Fatigue</b> is a reduced ability to perform after too little sleep, too long awake, the wrong time of day or high workload.</p>
<ul><li><b>Short-term (acute) fatigue</b>: after one long day or one short night; a good sleep repairs it.</li><li><b>Chronic fatigue</b>: builds up over weeks without enough recovery, with stress; needs longer rest and often a change in the roster or life.</li><li><b>Signs</b>: slower reactions, missed calls, reading the same line twice, poor memory, fixation, irritability, microsleeps. The tired pilot is the last to notice.</li><li><b>Fatigue risk management system (FRMS)</b>: a data-driven way for the operator to monitor and manage fatigue risk, based on science and operational experience, beyond the fixed limits.</li></ul>
<p>Report fatigue when it affected you: a fatigue report is part of a healthy safety culture, not an admission of weakness.</p>`,
    acts: [['duty:early', 'Early start'], ['duty:day', 'Normal day duty'], ['tab:duty', 'Change the duty']],
    x: 'Two types of fatigue: short-term (acute) and chronic. Prevention: enough sleep, naps, good rostering, exercise, nutrition. FRMS = data-driven, continuous management of fatigue risk.',
    q: { q: 'Which statement about chronic fatigue is correct?', a: ['It builds up when recovery is not enough over a long period and one night of sleep does not cure it', 'It occurs after one single long duty day', 'It is cured by a strong coffee before each flight', 'It only affects pilots on night duties'], c: 0, why: 'Chronic fatigue results from insufficient recovery over a long time, often with stress. Short-term fatigue follows one long day and is repaired by a good sleep.' } },

  { g: 'Fit to fly' },
  { t: 'Alcohol: 0.2 ‰ and 8 hours', s: 'Both rules apply',
    set: { mode: 'fit', eve: 'party', frep: 30.5, view: 'dial', t: 0 },
    labels: ['8 hours', 'Report'],
    b: `<p>The EU rules set two limits for crew: the blood alcohol must not exceed <b>0.2 ‰</b> when reporting and during duty, and no alcohol may be consumed within <b>8 hours</b> before reporting. Both must be met; many operators are stricter.</p>
<ul><li>An evening out until 22:30: 3 beers and 2 large glasses of wine, about 14 units. The wall on the dial is the blood alcohol, the red circle the 0.2 ‰ limit, the amber wedge the 8 hours before the 06:30 report.</li><li>The last drink at 22:30 just keeps the 8-hour rule. But at 06:30 the level is still about 0.5 ‰: <b>not fit</b>. It reaches 0.2 ‰ only at about 08:30.</li><li>Alcohol impairs reasoning, gives false confidence, worsens vision and balance (positional vertigo for hours after the level is zero), reduces REM sleep and adds to hypoxia.</li></ul>`,
    acts: [['at:end', 'Jump to the report'], ['frep:33', 'Report at 09:00'], ['eve:dinner', 'Two beers with dinner'], ['tab:fit', 'See the numbers']],
    x: 'EU crew limits: blood alcohol ≤ 0.2 ‰ and no alcohol within 8 h before reporting. Keeping the 8-hour rule after heavy drinking does not guarantee a legal level.',
    q: { q: 'A crew member\'s last drink was 9 hours before reporting. Is he fit for duty?', a: ['Only if his blood alcohol is also not above 0.2 ‰', 'Yes, the 8-hour rule is met', 'Yes, if he slept at least 6 hours', 'No, the minimum is 12 hours'], c: 0, why: 'Both rules apply: 8 hours without alcohol and not more than 0.2 ‰. After heavy drinking the level can still be above the limit after 8 hours.' } },
  { t: 'Nothing speeds up elimination', s: '0.15 ‰ per hour, units',
    set: { mode: 'fit', eve: 'late', frep: 31, view: 'dial', t: 0 },
    b: `<p>The liver breaks alcohol down at an almost <b>fixed rate</b> of about <b>0.15 ‰ per hour</b> (roughly one unit an hour). Coffee, exercise, fresh air, a cold shower or sleep do <b>not</b> speed it up.</p>
<ul><li>A <b>unit</b> (UK) is 10 ml of pure alcohol, about 8 g: units = ml × % ÷ 1000. Beer 500 ml at 5 % = 2.5; wine 250 ml at 13 % = 3.25; a 25 ml spirit at 40 % = 1.</li><li>Food slows the absorption and lowers the peak, but not the amount absorbed.</li><li>Example: 1.2 ‰ at midnight. 0.2 ‰ after (1.2 − 0.2) ÷ 0.15 ≈ 6.7 h, at 06:40; all gone after 8 h.</li><li>Low-risk drinking: not more than <b>14 units a week</b>, spread over three or more days.</li></ul>`,
    acts: [['at:end', 'Jump to the report'], ['frep:34', 'Report at 10:00'], ['eve:none', 'No alcohol']],
    x: 'Elimination ≈ 0.15 ‰ per hour, nothing speeds it up. Time to 0.2 ‰ = (level − 0.2) ÷ 0.15. Read the question: to 0.2 ‰ or to zero?',
    q: { q: 'At 23:00 a pilot\'s blood alcohol is 0.95 ‰. At about 0.15 ‰ per hour, when does it reach 0.2 ‰?', a: ['04:00', '02:00', '06:00', '05:20'], c: 0, why: '0.95 − 0.2 = 0.75 ‰; 0.75 ÷ 0.15 = 5 hours; 23:00 + 5 h = 04:00.' } },
  { t: 'Medicines: if you need one, you may not be fit', s: 'Antihistamines, decongestants, new drugs',
    set: { mode: 'fit', eve: 'none', frep: 30.5, view: 'dial', t: 0 },
    b: `<p>The general rule: <b>if a pilot is so unwell that he needs any medication, he should consider himself unfit to fly</b>. The illness itself impairs performance, and the medicine adds side effects and may hide the symptoms.</p>
<ul><li><b>Antihistamines</b> (hay fever, allergies, colds, travel sickness): drowsiness and slowed reactions, even «non-drowsy» types, sometimes into the next day.</li><li><b>Nasal decongestants</b>: fast heart rate, nervousness, poor sleep; the effect may wear off in the descent.</li><li>Cold and flu remedies combine several drugs; codeine and sleeping tablets sedate; all add up with alcohol.</li><li>A medicine <b>not used before</b>: consult an aero-medical examiner and try it on the ground for at least <b>24 hours</b>.</li></ul>`,
    acts: [['tab:fit', 'See the medicine list']],
    x: 'Antihistamines → drowsiness and slow reactions; decongestants → fast heart rate and nervousness. New medicine: aero-medical advice and a ground trial (at least 24 h) before flying.',
    q: { q: 'What is the typical side effect of antihistamines taken for hay fever that makes them dangerous for pilots?', a: ['Drowsiness and slowed reactions', 'A fast heart rate and nervousness', 'Improved night vision', 'Higher tolerance to hypoxia'], c: 0, why: 'Antihistamines sedate, even many «non-drowsy» types. A fast heart rate and nervousness are the side effects of nasal decongestants.' } },
  { t: 'Incapacitation in flight', s: 'The silent one is the deadly one',
    set: { mode: 'duty', duty: 'night', view: 'dial', t: 'end' },
    b: `<p><b>Incapacitation</b> is any condition that makes a crew member unable to do his duties, partly or completely. The most common cause is a <b>gastrointestinal upset</b> (food poisoning); others are fainting, heart attack or stroke, hypoxia, carbon monoxide or fumes, a seizure, severe pain, hypoglycaemia, severe fatigue and microsleep, alcohol and drugs.</p>
<ul><li>It is <b>most dangerous when its onset is insidious</b>: slow hypoxia, fumes or growing pain, while the pilot keeps flying and nobody notices.</li><li><b>Two-communication rule</b>: suspect incapacitation when the other pilot does not respond appropriately to two communications, or to a significant deviation from the flight path.</li><li>The fit pilot: <b>fly the aircraft</b> (autopilot), take control, secure the incapacitated pilot with the cabin crew, give oxygen, declare an emergency and land at the nearest suitable aerodrome.</li><li>Prevention: eat a different meal from the other pilot, drink enough, no flying when ill.</li></ul>`,
    acts: [['view:dial', 'Body clock'], ['tab:fit', 'See the fitness tab']],
    x: 'Incapacitation is most dangerous when insidious. Two-communication rule. Most common cause: gastrointestinal upset. Pilots eat different meals.',
    q: { q: 'According to the two-communication rule, when should a pilot suspect that the other pilot is incapacitated?', a: ['When he fails to respond appropriately to two communications', 'Only when he collapses or loses consciousness', 'When he does not answer within five seconds once', 'When he asks for the checklist twice'], c: 0, why: 'One missed answer can be distraction; a failure to respond appropriately to two communications, or to a significant flight path deviation, must trigger action. Subtle incapacitation is otherwise easily missed.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let curLes = -1, LES = null;
function buildLessons() {
  // Lektionen «Schritt für Schritt» im gemeinsamen Rahmen (Dejan, 13.12.2026): Liste mit Fortschritt, Schritte, Back/Next
  LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'muedigkeit', open: setupLesson, act, isActive });
}
// Werte, die eine Lektion setzen kann (der Rest bleibt)
const LES_KEYS = ['flight', 'day', 'bed', 'sleepH', 'alc', 'eve', 'frep'];
function setDuty(k) { const d = DUTIES[k]; if (!d) return; S.dutyK = k; S.wake = d.wake; S.dSleep = d.dSleep; S.rep = d.rep; S.dur = d.dur; S.dNap = d.dNap; }
function setupLesson(k) {
  curLes = k; if (k < 0) return;
  const s = lessonItems[k].set || {};
  for (const n of LES_KEYS) if (s[n] !== undefined) S[n] = s[n];
  if (s.duty) setDuty(s.duty);
  S.t = 0; setMode(s.mode, s.view, true);
  if (s.t === 'end') S.t = TL.T; else if (typeof s.t === 'number') S.t = s.t;
  S.play = s.t !== 'end'; syncUi();
}
function openLesson(k) { if (k < 0) LES.list(); else LES.open(k, 0); }
// Knöpfe: «tab:…», «view:…», «at:Stunde|end» (auf dem Zifferblatt: Uhrzeit, auf dem Globus: Flugstunde), «flight:…», «day:n», «duty:…», «eve:…»,
// «frep:h», «alc:0|1», «sleepH:h», «bed:h», «ds:h» (Schlaf vor dem Dienst), «nap:h»
const KEY_MODE = { flight: 'jet', day: 'jet', duty: 'duty', ds: 'duty', nap: 'duty', eve: 'fit', frep: 'fit', alc: 'sleep', sleepH: 'sleep', bed: 'sleep' };
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); syncUi(); return; }
  if (k === 'at') {
    if (v === 'end') S.t = TL.T;
    else if (S.mode === 'jet') S.t = clamp(+v * SPH, 0, TL.T);
    else { let h = +v; while (h < C.h0) h += 24; S.t = clamp((h - C.h0) * SPD, 0, TL.T); }
    S.play = v !== 'end'; changed(); syncUi(); return;
  }
  const m = KEY_MODE[k];
  if (k === 'flight') { S.flight = v; S.day = 0; }
  else if (k === 'day') { S.day = +v; }
  else if (k === 'duty') setDuty(v);
  else if (k === 'ds') { S.dSleep = +v; S.wake = S.wake || 7; S.dutyK = ''; }
  else if (k === 'nap') { S.dNap = +v; S.dutyK = ''; }
  else if (k === 'eve') S.eve = v;
  else if (k === 'alc') S.alc = v === '1';
  else S[k] = +v;
  if (m && S.mode !== m) setMode(m, undefined, false); else refresh();
  if (k === 'day') { S.t = TL.T; S.play = false; }
  else if (k === 'flight' || k === 'duty' || k === 'eve') { S.t = 0; S.play = true; }
  syncUi();
}
// gewählte Einstellung in «Try it» mit Haken
function isActive(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  if (k === 'view') return S.view === v;
  if (k === 'flight') return S.flight === v;
  if (k === 'day') return S.mode === 'jet' && S.day === +v;
  if (k === 'duty') return S.dutyK === v;
  if (k === 'eve') return S.eve === v;
  if (k === 'alc') return S.alc === (v === '1');
  if (k === 'sleepH' || k === 'frep' || k === 'bed') return S[k] === +v;
  if (k === 'ds') return S.dSleep === +v && !S.dutyK;
  if (k === 'nap') return S.dNap === +v && !S.dutyK;
  return false;
}
