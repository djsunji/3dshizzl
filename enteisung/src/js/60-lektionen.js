// Lektionen (Englisch, EASA-Begriffe): Watch · Try it · Exam tip · Question. set stellt Ort, Zustand, Zeit und Ansicht ein.
const LESSONS = [
  { g: 'Clean aircraft' },
  { t: 'The clean aircraft concept', s: 'No take-off with contamination', labels: ['Snow', 'De-icing truck'],
    set: { mode: 'pad', pv: 'two', t: 0, view: 'all', play: true },
    b: `<p>Snow lies on the wings, the tail and the fuselage of this A321neo. It must not take off like this. Watch how the trucks clean it.</p>
<ul><li>Frost, ice, snow and slush make the wing rough. The wing then <b>stalls earlier</b>, at a smaller angle of attack and a higher speed.</li><li>Even a thin rough layer counts. Do not hope that snow blows off during the take-off run.</li></ul>`,
    acts: [['t:0', 'Before treatment'], ['view:wing', 'The left wing'], ['view:tail', 'The tail']],
    x: '<b>Clean aircraft concept:</b> no take-off while frost, ice, snow or slush sticks to wings, tail, control surfaces, propellers, engine intakes or other critical surfaces, except as the aircraft flight manual allows.',
    q: { q: 'Dry snow lies on the wing before take-off. What is correct?', a: ['It will blow off during the take-off run', 'It must be removed before take-off', 'A higher rotation speed is enough', 'Only wet snow must be removed'], c: 1, why: 'Ice can hide under loose snow, and nobody can be sure that it blows off. The wing must be clean before take-off.' } },
  { t: 'De-icing is not anti-icing', s: 'Remove, then protect', labels: ['De-icing truck', 'Hot Type I', 'Type IV'],
    set: { mode: 'pad', pv: 'two', t: 5, view: 'wing', play: true },
    b: `<p>The same truck does two different jobs. First the orange fluid takes the snow <b>away</b>. Then the green fluid keeps new snow from <b>sticking</b>.</p>
<ul><li><b>De-icing</b> removes frost, ice, snow and slush.</li><li><b>Anti-icing</b> protects a clean surface for a limited time.</li></ul>`,
    acts: [['t:6', 'De-icing'], ['t:20', 'Anti-icing'], ['view:basket', 'From the basket']],
    x: 'De-icing <b>removes</b> contamination. Anti-icing <b>protects</b> a clean surface for a limited time. On the ground both use fluid. In flight this fluid does not protect the aircraft.',
    q: { q: 'What does anti-icing on the ground do?', a: ['It protects a clean surface for a limited time', 'It removes thick ice', 'It protects the wing during the whole climb', 'It warms the fuel'], c: 0, why: 'Anti-icing goes on a surface that is already clean. The fluid flows off during take-off, so it gives no protection in flight.' } },
  { g: 'The fluids' },
  { t: 'Four types, four plates', s: 'Type I, II, III and IV', labels: ['Type I', 'Type II/100', 'Type III/100', 'Type IV/100'],
    set: { mode: 'lab', lab: 'types', oat: -2, wx: 'ms', view: 'all', play: true },
    b: `<p>Four plates stand in moderate snow at −2 °C. Each one has a different fluid. Watch in which order they turn white.</p>
<ul><li><b>Type I</b> (orange): thin, fails within minutes.</li><li><b>Type II</b> (pale yellow) and <b>Type IV</b> (green): with thickener. They stay on the surface.</li><li><b>Type III</b> (bright yellow): thickened too, but made for slower aircraft.</li></ul>`,
    acts: [['m:0', 'Start'], ['m:14', '14 minutes'], ['m:45', '45 minutes'], ['view:close', 'Closer']],
    x: 'Type I is <b>unthickened</b>, orange, short holdover time. Types II, III and IV are <b>thickened</b>. Type IV usually protects longest. Colours: I orange, II water white to pale yellow, III bright yellow, IV green.',
    q: { q: 'Which fluid contains no thickener?', a: ['Type I', 'Type II', 'Type III', 'Type IV'], c: 0, why: 'Type I runs off quickly and leaves only a thin film. The other three are thickened.' } },
  { t: 'Type I works with heat', s: 'At least 60 °C at the nozzle', labels: ['Hot Type I', 'Snow', 'De-icing truck'],
    set: { mode: 'pad', pv: 'two', t: 7, view: 'basket', play: true },
    b: `<p>Look at the steam. It is the <b>heat</b> and the pressure of the jet that melt the snow and push it off. The glycol only keeps the water from freezing again.</p>
<ul><li>At the nozzle Type I should have at least <b>60 °C</b>.</li><li>The warm skin also helps the thin film to last a few minutes.</li><li>The jet never goes straight into engines, probes, brakes or onto windows.</li></ul>`,
    acts: [['t:6', 'Hot jet'], ['view:wing', 'The left wing'], ['view:all', 'Whole pad']],
    x: 'Type I is applied <b>hot, at least 60 °C at the nozzle</b>. A cold Type I does not reach the published holdover times.',
    q: { q: 'What removes the snow when hot Type I is sprayed?', a: ['The colour of the fluid', 'The thickener', 'Mainly the heat and the force of the jet', 'The wind'], c: 2, why: 'Heat melts the contamination and the jet pushes it away. Glycol lowers the freezing point of what stays behind.' } },
  { t: 'Look inside the film', s: 'Why a thick film lasts', labels: ['Fluid film', 'Wing skin', 'Air', 'Freezing point'],
    set: { mode: 'skin', fl: 't4', mix: 100, oat: -5, wx: 'ls', view: 'all', play: true },
    b: `<p>This block shows the skin of the wing and the film on it, strongly enlarged. Snowflakes fall into the film and <b>melt</b>. Their water thins the fluid.</p><p>On the scale the <b>freezing point</b> climbs. When it reaches the air temperature, the film can melt no more snow.</p>
<ul><li>Then flakes stay on top and crystals grow in the film. The fluid has <b>failed</b>.</li><li>Compare the thick Type IV with the thin Type I.</li></ul>`,
    acts: [['fl:t4', 'Type IV'], ['fl:t1', 'Type I'], ['wx:ms', 'More snow'], ['wx:ls', 'Light snow']],
    x: 'Fluid fails because precipitation <b>dilutes</b> it: the freezing point rises to the temperature of the surface. More precipitation means a shorter holdover time.',
    q: { q: 'Why does anti-icing fluid stop protecting after some time in snow?', a: ['It evaporates', 'Melted snow dilutes it and its freezing point rises', 'It gets too warm', 'The colour fades'], c: 1, why: 'Every flake adds water. When the freezing point reaches the temperature of the skin, snow no longer melts.' } },
  { t: 'Fluid and water', s: '100/0, 75/25 and 50/50', labels: ['Type I', 'Type IV/50', 'Type IV/75', 'Type IV/100'],
    set: { mode: 'lab', lab: 'mix', oat: -2, wx: 'ls', view: 'all', play: true },
    b: `<p>Thickened fluid can be mixed with water. «Type IV/75» means 75 % fluid and 25 % water.</p><p>Watch the three Type IV plates next to Type I. At −2 °C the 50/50 mix fails first.</p>
<ul><li>Look at the 75/25 plate: here it lasts even <b>longer</b> than the undiluted one. So read the table, do not guess.</li><li>At −10 °C the 50/50 mix has no value at all.</li></ul>`,
    acts: [['oat:-2', '−2 °C'], ['oat:-10', '−10 °C'], ['view:close', 'Closer'], ['m:80', '80 minutes']],
    x: 'Mixes are written <b>fluid/water</b>: 100/0, 75/25, 50/50. In the tables <b>50/50 ends at −3 °C</b> and <b>75/25 at −14 °C</b>.',
    q: { q: 'What does the code «Type II/75» mean?', a: ['Type II at 75 °C', 'Type II, valid for 75 minutes', '75 % water and 25 % fluid', '75 % Type II fluid and 25 % water'], c: 3, why: 'The number is the share of fluid in the mix, in per cent.' } },
  { t: 'Buffer and LOUT', s: 'How cold may it be?', labels: ['Freezing point', 'Air', 'Fluid film'],
    set: { mode: 'skin', fl: 't1', mix: 100, oat: -8, wx: 'vls', view: 'all', play: false, t: 0 },
    b: `<p>At the start the freezing point of Type I must lie at least <b>10 °C below</b> the air temperature. This gap is the <b>buffer</b>. Here: air −8 °C, fluid −18 °C.</p>
<ul><li>Types II, III and IV need a buffer of <b>7 °C</b>.</li><li>The <b>lowest operational use temperature (LOUT)</b> is the higher of two values: freezing point plus buffer, or the lowest temperature at which the fluid still flows off well.</li><li>Example: a Type IV freezes at −36 °C. Then −36 + 7 = <b>−29 °C</b>.</li></ul>`,
    acts: [['fl:t1', 'Type I: 10 °C'], ['fl:t4', 'Type IV: 7 °C'], ['oat:-20', 'Air −20 °C'], ['oat:-8', 'Air −8 °C']],
    x: 'Freezing point buffer: <b>10 °C for Type I, 7 °C for Types II, III and IV</b>. Below the <b>LOUT</b> the fluid must not be used.',
    q: { q: 'A Type IV fluid freezes at −34 °C and still flows off well down to −30 °C. What is its LOUT?', a: ['−41 °C', '−34 °C', '−30 °C', '−27 °C'], c: 3, why: '−34 + 7 = −27 °C. The LOUT is the higher (warmer) of −27 °C and −30 °C.' } },
  { g: 'Treatment' },
  { t: 'One step', s: 'Clean and protect together', labels: ['Frost', 'Hot Type I'],
    set: { mode: 'pad', pv: 'one', t: 1, view: 'wing', play: true },
    b: `<p>A clear, cold night has left frost on the wing. Heated fluid removes it and protects the wing in <b>one step</b>.</p>
<ul><li>The holdover time starts at the <b>beginning</b> of this single step.</li><li>Look at the clock on the right: it starts when the first jet hits the wing, not when the last one ends.</li></ul>`,
    acts: [['t:0', 'Frost'], ['t:4', 'Step starts'], ['view:all', 'Whole pad']],
    x: '<b>One-step procedure:</b> one heated fluid removes and protects. Holdover time starts at the <b>start</b> of the treatment.',
    q: { q: 'One-step de-icing starts at 07:10 and ends at 07:16. When does the holdover time start?', a: ['07:10', '07:13', '07:16', 'At brake release'], c: 0, why: 'It starts at the beginning. The first treated surface has been in the weather since 07:10.' } },
  { t: 'Two steps', s: 'The clock starts with step 2', labels: ['Hot Type I', 'Type IV', 'De-icing truck'],
    set: { mode: 'pad', pv: 'two', t: 13, view: 'all', play: true },
    b: `<p>Step 1 has cleaned the aircraft. Now the trucks start again at the wing tips with <b>Type IV</b>. In this moment the holdover time starts.</p>
<ul><li>Step 1: hot water, or a hot mix with a suitable freezing point.</li><li>Step 2: a layer of anti-icing fluid on the clean surface.</li><li>The fluid of step 2 decides which table you use.</li></ul>`,
    acts: [['t:4', 'Step 1'], ['t:17.5', 'Step 2 starts'], ['view:wing', 'The left wing'], ['view:top', 'From above']],
    x: '<b>Two-step procedure:</b> holdover time starts at the <b>start of the second step</b>, not at its end.',
    q: { q: 'Step 1 starts at 10:39. Step 2 starts at 10:42 and ends at 10:45. When does the holdover time start?', a: ['10:39', '10:42', '10:45', 'When the engines start'], c: 1, why: 'The second step brings the protecting fluid. The time counts from its beginning.' } },
  { t: 'Three minutes', s: 'Before the first film freezes', labels: ['Ice under the film', 'De-icing truck'],
    set: { mode: 'pad', pv: 'late', t: 11, view: 'wing', play: true },
    b: `<p>After step 1 the truck runs empty. For eight minutes nobody sprays. The thin first film takes up snow and <b>freezes</b>.</p>
<ul><li>Step 2 must follow before the first film freezes, typically within <b>3 minutes</b>. If necessary, treat one area after the other.</li><li>Anti-icing fluid on top of ice does not help. Start again with step 1.</li></ul>`,
    acts: [['t:13', 'After step 1'], ['t:22', '8 minutes later'], ['view:all', 'Whole pad']],
    x: 'Second step: <b>before the first-step fluid freezes, typically within 3 minutes</b>, if necessary area by area.',
    q: { q: 'The first-step fluid has frozen on the wing. What now?', a: ['Cover it with Type IV', 'Wait until it melts', 'Repeat the first step, then apply the second', 'Take off quickly'], c: 2, why: 'The second fluid must go on a clean surface. Ice below it stays ice.' } },
  { t: 'Both sides the same', s: 'And who can see the tail?', labels: ['Snow left', 'Clean side'],
    set: { mode: 'pad', pv: 'miss', t: 23, view: 'tail', play: true },
    b: `<p>Both wings are green. But one truck did not come, and the <b>right tailplane</b> is still white. The pilots cannot see it from the flight deck.</p>
<ul><li>Treat both sides in the <b>same way</b>, with the same fluid. Otherwise lift and stall differ left and right.</li><li>A trained person makes the <b>post-treatment check</b> from a raised position with a view of all surfaces.</li></ul>`,
    acts: [['view:tail', 'The tail'], ['view:all', 'Whole aircraft'], ['t:25', 'The check']],
    x: 'Treatment must be <b>symmetrical</b>, also when snow lies on one side only. Before dispatch an external <b>post-treatment check</b> is made from points with a view of all treated surfaces.',
    q: { q: 'Snow lies only on the left wing. How do you treat the aircraft?', a: ['Left wing only', 'Both wings in the same way', 'Left wing with Type IV, right wing with Type I', 'Only the tail'], c: 1, why: 'Different surfaces left and right can give different lift. Both sides get the same treatment.' } },
  { t: 'The anti-icing code', s: 'What the crew must hear', labels: ['Coordinator', 'De-icing truck'],
    set: { mode: 'pad', pv: 'two', t: 36, view: 'crew', play: true },
    b: `<p>The coordinator reports to the crew: «<b>Type IV/100</b>, start <b>10:42</b>, post-treatment check completed. People and equipment are clear.»</p>
<ul><li>The code gives the <b>type</b>, the <b>mix</b> and the <b>start time</b> of the last step.</li><li>Type I is reported without a mix.</li><li>Do not move the aircraft or the flaps before you know that all are clear.</li></ul>`,
    acts: [['t:30', 'The check'], ['t:36', 'The code'], ['view:all', 'Whole pad']],
    x: 'Examples: «Type I at 10:42», «Type II/75», «Type IV/100». After two steps the code names the fluid of the <b>second step</b>.',
    q: { q: 'Two steps: hot Type I from 10:39, Type IV undiluted from 10:42. Which code does the crew get?', a: ['Type I, 10:39', 'Type I + IV, 10:39', 'Type IV/100, 10:39', 'Type IV/100, 10:42'], c: 3, why: 'The second-step fluid and the start of the second step count.' } },
  { g: 'Holdover time' },
  { t: 'Two numbers', s: 'Not a guarantee', labels: ['Protected', 'Failed fluid'],
    set: { mode: 'wait', fl: 't4', mix: 100, oat: -2, wx: 'ms', view: 'wing', play: true },
    b: `<p>The aircraft waits on the taxiway in moderate snow at −2 °C. For Type IV/100 the table says <b>0:25 to 0:55</b>. Watch the wing. The clock stands under «Values».</p>
<ul><li>Up to 25 minutes: protected, if the snow is really moderate.</li><li>25 to 55 minutes: it depends on how hard it snows. Look at the wing.</li><li>After 55 minutes: do not rely on the fluid.</li></ul>`,
    acts: [['m:10', '10 minutes'], ['m:40', '40 minutes'], ['m:62', '62 minutes'], ['view:cabin', 'From the cabin']],
    x: 'Holdover time is an <b>estimate</b>. The <b>shorter</b> time belongs to the heavier end of the precipitation, the longer one to the lighter end.',
    q: { q: 'A table gives 0:25 to 0:55 for moderate snow. The snow is at the heavy end of moderate. Which value do you use?', a: ['About 0:25', 'About 0:40', '0:55', '0:25 plus 0:55'], c: 0, why: 'The heavier the precipitation, the earlier the fluid fails. The lower value belongs to the heavy end.' } },
  { t: 'Read the table', s: 'Fluid, mix, temperature, weather', labels: ['Protected', 'Failed fluid'],
    set: { mode: 'wait', fl: 't4', mix: 75, oat: -5, wx: 'ls', view: 'all', play: true },
    b: `<p>Always go the same way: <b>fluid</b>, <b>mix</b>, <b>temperature row</b>, <b>weather column</b>. Here: Type IV, 75/25, −5 °C, light snow. The table gives 1:05 to 1:50.</p>
<ul><li>Then add the times to the <b>start time</b>: 10:42 plus 1:05 is 11:47.</li><li>Open the tab <b>Holdover</b> and choose your own case.</li></ul>`,
    acts: [['tab:hold', 'Open the table'], ['mix:100', 'Undiluted'], ['mix:75', '75/25'], ['wx:ms', 'Moderate snow']],
    x: 'If one input is uncertain, use the value that gives the <b>shorter</b> time. If you cannot tell light from moderate snow, take the shortest.',
    q: { q: 'Type II/100, −2 °C, freezing drizzle. The table gives 0:35 to 1:05. The second step started at 06:20. Until when are you protected even in the worst case of this column?', a: ['06:35', '06:55', '07:05', '07:25'], c: 1, why: '06:20 plus 0:35 is 06:55. After that you are in the range between the two values.' } },
  { t: 'Colder means shorter', s: 'The same snow at −15 °C', labels: ['Protected', 'Failed fluid'],
    set: { mode: 'wait', fl: 't4', mix: 100, oat: -15, wx: 'ms', view: 'wing', play: true },
    b: `<p>The same fluid and the same snow, but now −15 °C. Instead of 25 to 55 minutes the table gives only <b>2 to 9 minutes</b>.</p>
<ul><li>The gap to the freezing point is smaller, so the film can melt less snow.</li><li>Also shorter: strong wind, jet blast, and a skin that is colder than the air.</li></ul>`,
    acts: [['oat:-2', '−2 °C'], ['oat:-10', '−10 °C'], ['oat:-15', '−15 °C'], ['oat:-20', '−20 °C']],
    x: 'Holdover time gets <b>shorter</b> with more precipitation, lower temperature, strong wind, jet blast and a skin temperature below the air temperature.',
    q: { q: 'Which change makes the holdover time shorter?', a: ['Lighter snowfall', 'Less wind', 'Higher air temperature', 'Jet blast from the aircraft ahead'], c: 3, why: 'Wind and jet blast can push the fluid off or blow snow onto it. The time can even fall below the lowest value in the table.' } },
  { t: 'When there is no time', s: 'Heavy snow and freezing rain', labels: ['Protected', 'Failed fluid'],
    set: { mode: 'wait', fl: 't4', mix: 100, oat: -2, wx: 'hs', view: 'all', play: true },
    b: `<p>For <b>heavy snow</b> the table has no value. The film turns white within minutes.</p>
<ul><li>No values either for moderate and heavy freezing rain and for hail.</li><li>In <b>light freezing rain</b> Type IV/100 lasts only 15 to 30 minutes.</li><li>No value does not mean «no limit». It means: <b>nobody has shown that it works</b>.</li></ul>`,
    acts: [['wx:hs', 'Heavy snow'], ['wx:fzra', 'Light freezing rain'], ['wx:fzdz', 'Freezing drizzle'], ['wx:fzfg', 'Freezing fog']],
    x: '<b>No holdover times</b> exist for heavy snow, moderate or heavy freezing rain and hail. For ice pellets there are separate allowance times.',
    q: { q: 'METAR: +SN. You have just been treated with Type IV/100. How long is the holdover time?', a: ['The value for moderate snow', 'Half the value for moderate snow', 'There is no holdover time for heavy snow', '15 minutes'], c: 2, why: 'The tables end at moderate snow. Without a special approved procedure you wait for better weather.' } },
  { t: 'Metal, composite, flaps', s: 'Three traps in the table', labels: ['Protected', 'Failed fluid'],
    set: { mode: 'wait', fl: 't1', skin: 'al', oat: -2, wx: 'ls', view: 'wing', play: true },
    b: `<p>Type I has <b>two tables</b>. A metal wing keeps the heat of the fluid longer than a wing made of composite. The A321neo has a metal wing: 11 to 18 minutes in light snow.</p>
<ul><li>On a composite wing, as on the 787 or A350, only 6 to 12 minutes remain.</li><li>Flaps and slats out <b>before</b> the treatment: fluid runs off the steeper surfaces faster. Use the adjusted tables with <b>76 %</b> of the time.</li></ul>`,
    acts: [['skin:al', 'Metal wing'], ['skin:co', 'Composite wing'], ['flaps:1', 'Flaps out before'], ['flaps:0', 'Flaps up']],
    x: 'Type I: separate tables for <b>aluminium</b> and <b>composite</b>. Flaps and slats extended before de-icing and during taxi: <b>76 %</b> tables.',
    q: { q: 'Why is the Type I holdover time shorter on a composite wing?', a: ['The surface is rougher', 'Type I damages composite', 'Composite wings are thinner', 'Composite stores less heat, so the surface cools faster'], c: 3, why: 'Type I protects mostly through heat. A composite skin gives it back sooner.' } },
  { t: 'Active frost', s: 'Clear sky, cold wing', labels: ['Protected', 'Failed fluid'],
    set: { mode: 'wait', fl: 't1', skin: 'al', oat: -4, wx: 'frost', view: 'cabin', play: true },
    b: `<p>No snow falls, but the wing radiates heat to the clear sky. Its skin gets <b>colder than the air</b> and new frost grows.</p>
<ul><li>Type I on a metal wing: 45 minutes, only one value.</li><li>Type IV/100: at −4 °C 10 hours. That is enough for a night on the ground.</li></ul>`,
    acts: [['fl:t1', 'Type I'], ['fl:t4', 'Type IV/100'], ['fl:t2', 'Type II/100'], ['view:wing', 'The wing']],
    x: 'Frost forms on a skin <b>below 0 °C and below the frost point</b> of the air, also when the air itself is above 0 °C. Active frost has its own table with one value per cell.',
    q: { q: 'Clear night, no wind, OAT +2 °C. Can frost form on the wing?', a: ['No, only below 0 °C OAT', 'Yes, the skin can be colder than the air', 'Only in fog', 'Only with full tanks'], c: 1, why: 'Radiation cools the skin below the air temperature. Cold fuel can do the same.' } },
  { t: 'What failed fluid looks like', s: 'White, dull, rough', labels: ['Failed fluid', 'Protected'],
    set: { mode: 'wait', fl: 't4', mix: 100, oat: -2, wx: 'ms', view: 'le', play: true, m: 30 },
    b: `<p>Look at the front and rear edge of the wing. There the film is thin and the first <b>white islands</b> appear.</p>
<ul><li>Good fluid is <b>shiny</b> and clear.</li><li>Failed fluid is <b>dull and white</b>. Snow lies on top, or ice crystals sit in the film.</li><li>Type I fails suddenly, thickened fluid slowly.</li></ul>`,
    acts: [['m:10', '10 minutes'], ['m:48', '48 minutes'], ['m:60', '60 minutes'], ['view:cabin', 'From the cabin']],
    x: 'Signs of fluid failure: <b>loss of gloss, white colour, snow or ice crystals on the film</b>. It often starts at the leading and trailing edges.',
    q: { q: 'What shows that anti-icing fluid has failed?', a: ['It looks shiny and wet', 'It drips from the trailing edge', 'It looks dull, and snow stays on top', 'It is green'], c: 2, why: 'A working film melts the snow and stays shiny. Snow that stays on top is no longer melted.' } },
  { t: 'The time is over', s: 'Two checks, one decision', labels: ['Failed fluid', 'Protected'],
    set: { mode: 'wait', fl: 't4', mix: 100, oat: -2, wx: 'ms', view: 'all', play: false, m: 58 },
    b: `<p>58 minutes have passed, the table ended at 55. You are number two. What now?</p>
<ul><li><b>Pre-take-off check:</b> normally from the flight deck. Is the holdover time still right for the weather <b>now</b>?</li><li><b>Pre-take-off contamination check:</b> when the time is over or in doubt. Normally from <b>outside</b>, just before the take-off run.</li><li>If this check is not possible, go back and get a <b>new treatment</b>. Never spray new fluid on failed fluid without de-icing first.</li></ul>`,
    acts: [['m:20', '20 minutes'], ['m:58', '58 minutes'], ['view:cabin', 'From the cabin'], ['view:wing', 'Close to the wing']],
    x: 'Holdover time exceeded: take off only after a <b>pre-take-off contamination check</b> that shows clean surfaces, or after a complete <b>new treatment</b>.',
    q: { q: 'The holdover time has run out and no contamination check is possible. What do you do?', a: ['Take off with a higher rotation speed', 'Take off, because the fluid protects a little longer', 'Return for a new treatment', 'Switch on the wing anti-ice and go'], c: 2, why: 'Without a check nobody knows if the wing is clean. The aircraft must be treated again.' } },
  { g: 'Take-off' },
  { t: 'The fluid must leave', s: 'Shear by the airflow', labels: ['Fluid flows off', 'Leading edge clean'],
    set: { mode: 'roll', ac: 'a321', fl: 't4', view: 'wing', play: true },
    b: `<p>The take-off run starts. The airflow makes waves in the Type IV film and pushes it back over the trailing edge. At rotation, about 140 kt, almost all of it is gone.</p>
<ul><li>Thickened fluid gets <b>thin when the air pulls at it</b>. This is why it stays while you taxi and leaves when you take off.</li><li>Type I leaves much earlier.</li></ul>`,
    acts: [['t:12', 'Slow'], ['t:28', 'Faster'], ['fl:t1', 'Type I'], ['fl:t4', 'Type IV'], ['view:cabin', 'From the cabin']],
    x: 'Types II and IV are made for aircraft with a rotation speed of about <b>100 kt or more</b>. Follow the manual: some types need a higher speed, less mass or a slower rotation.',
    q: { q: 'What happens to Type IV fluid during the take-off run of an airliner?', a: ['It freezes to a smooth layer', 'The airflow makes it thin and pushes it off the wing', 'It stays and protects during the climb', 'It evaporates from the heat of the engines'], c: 1, why: 'The shear of the airflow breaks the thick structure. The fluid must be gone before the wing has to make lift.' } },
  { t: 'Too slow for Type IV', s: 'Why Type III exists', labels: ['Fluid stays', 'Fluid flows off'],
    set: { mode: 'roll', ac: 'c172', fl: 't4', view: 'wing', play: true },
    b: `<p>This Cessna 172 rotates at about 55 kt. That is much too slow to push off Type IV. The film is <b>still on the wing</b>.</p>
<ul><li>A thick film on the wing costs lift, adds drag and can stiffen the controls.</li><li><b>Type III</b> flows off earlier, for aircraft with a rotation speed of about <b>60 kt or more</b>.</li><li>For a light aircraft use only what its manual allows. Often this is Type I, or a warm hangar.</li></ul>`,
    acts: [['fl:t4', 'Type IV'], ['fl:t1', 'Type I'], ['ac:a321', 'A321neo'], ['ac:c172', 'Cessna 172']],
    x: '<b>Type III</b> is thickened, but made for aircraft with <b>low rotation speeds</b>.',
    q: { q: 'Which thickened fluid is meant for aircraft with a low rotation speed?', a: ['Type I', 'Type II', 'Type III', 'Type IV'], c: 2, why: 'Type III shears off at lower speeds than Types II and IV. Type I has no thickener.' } },
  { t: 'Failed fluid stays', s: 'New York, 22 March 1992', labels: ['Rough surface'],
    set: { mode: 'roll', ac: 'a321', fl: 't1', old: 1, view: 'wing', play: true },
    b: `<p>On this wing the fluid has failed. The frozen rough layer <b>does not flow off</b>. The aircraft rotates, but the lift is missing.</p><p>In New York a Fokker F28 took off about <b>35 minutes</b> after its second treatment with Type I. The wing had ice again, stalled after lift-off, and 27 people died.</p>
<ul><li>Compare with a film that still works.</li></ul>`,
    acts: [['old:1', 'Failed fluid'], ['old:0', 'Good fluid'], ['view:all', 'Whole aircraft']],
    x: 'Ice as rough as sandpaper can take away about <b>30 % of the lift</b> and add 40 % drag. The stall comes earlier, often <b>before</b> the stall warning.',
    q: { q: 'A wing with a thin rough ice layer: what changes?', a: ['Higher stall speed and smaller stalling angle', 'Lower stall speed', 'Only the mass changes', 'Nothing as long as the layer is thin'], c: 0, why: 'Roughness makes the airflow separate earlier. The mass of a thin layer is not the problem.' } },
  { g: 'Traps' },
  { t: 'The cold-soaked wing', s: 'Clear ice at +4 °C', labels: ['Clear ice', 'Cold fuel', 'Rain'],
    set: { mode: 'cold', view: 'all', play: true },
    b: `<p>It is +4 °C and it rains. But the fuel in the tank is still at −12 °C from the last flight. It cools the skin below 0 °C, and the rain <b>freezes to clear ice</b>.</p>
<ul><li>Clear ice is hard to see. It looks like a wet wing.</li><li>The only sure way is to <b>touch</b> the wing.</li><li>Pieces can break off at take-off and hit engines at the tail.</li></ul>`,
    acts: [['t:0', 'Start'], ['t:12', 'Later'], ['t:22', 'Thick ice']],
    x: 'Cold-soaked wing: cold fuel, high humidity or rain, air <b>above 0 °C</b>. The holdover table has its own column for <b>rain on a cold-soaked wing</b>. Check by touch.',
    q: { q: 'Which situation is typical for clear ice on the upper wing?', a: ['Dry air at −20 °C', 'Rain at +4 °C and very cold fuel in the wing tanks', 'Warm fuel after refuelling', 'Strong wind at +15 °C'], c: 1, why: 'The skin over the cold fuel is below 0 °C, although the air is warmer.' } },
  { t: 'Dry residue in the gap', s: 'Jammed elevator in the climb', labels: ['Gel', 'Elevator', 'Stabiliser', 'Commanded'],
    set: { mode: 'gel', gv: 'dirty', view: 'all', play: true },
    b: `<p>This is a cut through the tailplane. After many treatments with thickened fluid, a <b>dry powder</b> stays in the gap in front of the elevator. Rain makes it swell to a gel. In the climb the gel <b>freezes</b>, and the elevator hardly moves.</p>
<ul><li>It happens in quiet areas where no airflow cleans the surface.</li><li>In March 2005 a BAe 146 near Frankfurt lost normal pitch control like this. The crew flew on with manual elevator trim.</li><li>Aircraft <b>without powered controls</b> are at most risk.</li></ul>`,
    acts: [['gv:dirty', 'With residue'], ['gv:clean', 'Clean gap'], ['t:12', 'Gel'], ['t:22', 'Pull up'], ['view:gap', 'Into the gap']],
    x: 'Residues of thickened fluid <b>dry out, take up water, swell and freeze</b>. Remedy: inspect and clean regularly, and use hot water or Type I for the first step.',
    q: { q: 'Which fluids can leave residues that swell and freeze in flight?', a: ['Type I only', 'Hot water', 'All fluids equally', 'Thickened fluids such as Type II and IV'], c: 3, why: 'The thickener stays behind when the fluid dries. Type I has no thickener.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null, curLes = -1;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'enteisung', open: setupLesson, act, isActive, after: () => changed() }); }
const load = s => { Object.assign(S, DEFS(), s); setMode(s.mode, s.m !== undefined ? s.m / mEnd() * MT : s.t || 0, s.view, !!s.play); };
function setupLesson(k) { curLes = k; if (k < 0) return; if (S.night !== isDark()) S.night = isDark(); load(lessonItems[k].set); }
function openLesson(k, st) { if (k < 0) LES.list(); else LES.open(k, st || 0); }
const split = c => { const i = c.indexOf(':'); return [c.slice(0, i), c.slice(i + 1)]; };
function isActive(c) {
  const [k, v] = split(c), m = S.mode; if (k === 'view') return S.view === v; if (k === 't' || k === 'm' || k === 'tab') return false; if (k === 'night') return !!S.night === !!+v;
  if (k === 'pv') return m === 'pad' && S.pv === v; if (k === 'gv') return m === 'gel' && S.gv === v; if (k === 'lab') return m === 'lab' && S.lab === v; if (k === 'ac') return m === 'roll' && S.ac === v; if (k === 'oat' || k === 'mix' || k === 'flaps' || k === 'old') return +S[k] === +v; return String(S[k]) === v;
}
// Knöpfe in den Lektionen und im Menü
function act(g) {
  const [k, v] = split(g), keep = m => S.mode === m && views().some(q => q[0] === S.view) ? S.view : null;
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { if (views().some(q => q[0] === v)) go(v); return; }
  if (k === 'night') { S.night = !!+v; wxLight(); refresh(); return; }
  if (k === 't') { S.t = clamp(+v, 0, TMAX()); S.play = S.t < TMAX(); shadowT = 0; runAll(S.t, null); syncUi(); return; }
  if (k === 'm') { S.t = clamp(+v / mEnd() * MT, 0, MT); S.play = false; shadowT = 0; runAll(S.t, null); syncUi(); return; }
  if (k === 'pv') { S.pv = v; setMode('pad', 0, keep('pad'), true); return; } if (k === 'gv') { S.gv = v; setMode('gel', 0, keep('gel'), true); return; } if (k === 'lab') { S.lab = v; setMode('lab', 0, keep('lab'), true); return; }
  if (k === 'cold') { setMode('cold', 0, null, true); return; } if (k === 'ac') { S.ac = v; S.old = 0; setMode('roll', 0, keep('roll'), true); return; } if (k === 'old') { S.old = +v; setMode('roll', 0, keep('roll'), true); return; }
  if (['fl', 'mix', 'oat', 'wx', 'skin', 'flaps'].includes(k)) { S[k] = ['mix', 'oat', 'flaps'].includes(k) ? +v : v; if (k === 'fl' && v !== 't1' && !FL[v].mix.includes(S.mix)) S.mix = 100; const m = ['lab', 'skin', 'roll'].includes(S.mode) ? S.mode : 'wait'; if (m === 'roll') S.old = 0; setMode(m, 0, keep(m), true); return; }
}
const refresh = () => { applyMode(); runAll(S.t, null); if (LES) LES.refresh(); changed(); syncUi(); };
