// Lektionen: Watch · Try it · Exam tip · Question. «set» stellt Reiter, Luft, Flugzeug, Alter, Ansicht ein (alles andere fällt auf DEF zurück).
// Inhalt nach den EASA-Lernzielen 050 (Wolken, Feuchte, Vereisung der Luft in der Höhe) und 070 (Wirbelschleppen); Klima nach Lee u. a. 2021, Teoh u. a. 2024.
const LESSONS = [
  { g: 'How a contrail forms' },
  { t: 'Ice, not smoke', s: 'Water from the fuel freezes', labels: ['Ice crystals', 'Exhaust parcel'],
    set: { mode: 'form', view: 'side', fl: 370, rhi: 70 },
    b: `<p>Burning <b>1 kg of jet fuel</b> makes about <b>1.24 kg of water vapour</b>. Behind the engine it meets very cold air, condenses on soot particles and freezes at once.</p>
<p>The white line is a <b>cloud of ice crystals</b>. The word contrail is short for <b>condensation trail</b>.</p>
<ul><li>Soot particles from the exhaust act as condensation nuclei.</li><li>Four engines first leave four trails. They soon merge.</li></ul>`,
    acts: [['ac:a321', 'A321neo'], ['ac:b748', '747-8, four engines'], ['view:engine', 'Engine exit'], ['view:behind', 'From behind']],
    x: 'A contrail is an ice cloud. It needs water vapour from the exhaust, condensation nuclei and very cold air.',
    q: { q: 'What are condensation trails made of?', a: ['Ice crystals', 'Smoke', 'Unburnt fuel', 'Dust from the tropopause'], c: 0, why: 'The water vapour in the exhaust condenses and freezes. The visible trail consists of ice crystals.' } },
  { t: 'The gap behind the engine', s: 'Hot exhaust is invisible', labels: ['Gap', 'Exhaust parcel'],
    set: { mode: 'form', view: 'engine', fl: 370, rhi: 70 },
    b: `<p>Look at the <b>gap</b>. Right behind the engine the exhaust is still hot, so its relative humidity is low and nothing can condense.</p>
<p>The <b>exhaust parcel</b> mixes with cold air. After about a tenth of a second it reaches saturation and the trail begins, some <b>20 to 50 m</b> behind the engine.</p>
<ul><li>In colder air the gap is shorter.</li><li>Close to the temperature limit it is longer.</li></ul>`,
    acts: [['dev:-10', '10 °C colder'], ['dev:0', 'ISA'], ['dev:5', '5 °C warmer'], ['t:13', 'Before the trail'], ['t:50', 'In the trail']],
    x: 'The trail starts some distance behind the engine, because the hot exhaust must first cool by mixing.',
    q: { q: 'Why is there a clear gap between the engine and the start of the contrail?', a: ['The exhaust is still too hot to be saturated', 'The jet blows the ice crystals away', 'The crystals are too small to see near the engine', 'The engine sucks the moisture in'], c: 0, why: 'Saturation is reached only after the exhaust has mixed with enough cold air.' } },
  { t: 'The mixing line', s: 'Why hot and cold together make a cloud', labels: ['Exhaust parcel'],
    set: { mode: 'form', view: 'side', fl: 360, rhi: 60 },
    b: `<p>The diagram shows water vapour against temperature. The exhaust starts far to the upper right and moves along the <b>pink mixing line</b> to the air outside, the white dot.</p>
<p>If the line crosses into the <b>blue area</b>, the mixture is saturated over water. Droplets form and freeze: a contrail. Your <b>breath on a winter day</b> works the same way.</p>
<ul><li>Follow the orange dot. It is the ringed <b>exhaust parcel</b> in the picture.</li><li>In warm air the line passes below the blue area.</li></ul>`,
    acts: [['dev:0', 'ISA'], ['dev:12', 'Warm air: no contact'], ['view:engine', 'Engine exit'], ['view:side', 'From the side']],
    x: 'Two unsaturated gases can be saturated when mixed. Contrails are mixing clouds.',
    q: { q: 'Which everyday effect works like a contrail?', a: ['Visible breath on a cold day', 'Dew on grass in the morning', 'Smoke from a fire', 'Fog over cold water'], c: 0, why: 'Warm, moist breath mixes with cold air and the mixture becomes saturated.' } },
  { t: 'The temperature limit', s: 'Cold enough or not', labels: ['Ice crystals', 'Gap'],
    set: { mode: 'form', view: 'side', fl: 350, rhi: 60 },
    b: `<p>For each level there is a <b>temperature limit</b>. At FL 350 it is near <b>−50 °C</b> in air of average humidity. Colder air gives a contrail, warmer air does not.</p>
<p>The limit is called the <b>Schmidt–Appleman criterion</b>. It depends on pressure, humidity and the engine.</p>
<ul><li>Engine contrails are not expected in air warmer than about −40 °C.</li><li>Change the temperature by a few degrees and watch the trail vanish.</li></ul>`,
    acts: [['dev:0', 'ISA: −54 °C'], ['dev:3', '3 °C warmer'], ['dev:6', '6 °C warmer'], ['dev:15', '15 °C warmer']],
    x: 'Contrails need outside air colder than roughly −40 °C, at typical cruise levels nearer −50 °C.',
    q: { q: 'Which outside air temperature allows engine contrails?', a: ['−55 °C', '−25 °C', '−15 °C', '0 °C'], c: 0, why: 'Only very cold air brings the mixture to saturation. Above about −40 °C engine contrails do not form.' } },
  { t: 'At which level?', s: 'Climb into the contrail zone', labels: ['Ice crystals'],
    set: { mode: 'form', view: 'side', fl: 280, rhi: 60 },
    b: `<p>In the standard atmosphere the air is cold enough for this A321neo above about <b>FL 320</b>. Below, the engines leave no trail.</p>
<p>In winter or in polar air the zone starts lower. In the tropics it starts higher, because the air at the same level is warmer.</p>
<ul><li>Climb step by step and watch the first trail appear.</li><li>In air 15 °C colder the trail appears much lower.</li></ul>`,
    acts: [['fl:280', 'FL 280'], ['fl:310', 'FL 310'], ['fl:330', 'FL 330'], ['fl:390', 'FL 390'], ['dev:-15', '15 °C colder'], ['dev:0', 'ISA']],
    x: 'Contrails are typical of the upper troposphere and the lower stratosphere. A climb or descent of a few thousand feet can start or stop them.',
    q: { q: 'An aircraft climbs from FL 250 to FL 370 in mid latitudes. When will a contrail most likely start?', a: ['In the upper part of the climb, when the air is cold enough', 'Right after take-off', 'At the freezing level', 'Only after levelling off'], c: 0, why: 'The temperature falls with height. The limit is usually passed above about FL 300.' } },
  { t: 'Old engine, new engine', s: 'Efficient engines make more trails', labels: ['A321neo', '737-200'],
    set: { mode: 'form', view: 'side', fl: 330, dev: 1, rhi: 60, duo: true },
    b: `<p>Both aircraft fly in the same air at −49 °C. The <b>A321neo</b> leaves a contrail, the old <b>737-200</b> does not.</p>
<p>A modern engine turns more of the fuel energy into thrust. Its exhaust is <b>cooler</b>, but it holds the same water per kilogram of fuel. So the mixture gets saturated more easily.</p>
<ul><li>The limit of the modern engine is about 1½ °C warmer.</li><li>In colder air both leave a trail.</li></ul>`,
    acts: [['dev:1', '−49 °C'], ['dev:-3', '−53 °C'], ['view:behind', 'From behind'], ['view:side', 'From the side']],
    x: 'Higher propulsion efficiency allows contrails in slightly warmer air, so at slightly lower levels.',
    q: { q: 'Why can a modern turbofan leave a contrail where an old engine does not?', a: ['Its exhaust is cooler for the same amount of water', 'It burns more fuel', 'It produces more soot', 'It flies faster'], c: 0, why: 'Less waste heat goes into the exhaust, but the water per kilogram of fuel stays the same.' } },

  { g: 'Short or lasting' },
  { t: 'Humidity over ice', s: '60 % can mean saturated', labels: ['Ice crystals'],
    set: { mode: 'form', view: 'side', fl: 350, rhi: 100 },
    b: `<p>Ice holds its molecules more firmly than water. So the <b>saturation pressure over ice is lower</b> than over water.</p>
<p>At −55 °C, <b>60 % relative humidity over water</b> already means <b>100 % over ice</b>. Droplets cannot form in this air, but ice crystals do not evaporate.</p>
<ul><li>In the diagram the dashed ice curve lies below the blue water curve.</li><li>Read both humidities in the values.</li></ul>`,
    acts: [['rhi:50', '50 % over ice'], ['rhi:100', '100 % over ice'], ['rhi:130', '130 % over ice'], ['tab:form', 'Open the Form tab']],
    x: 'Saturation vapour pressure over ice is lower than over water at the same temperature below 0 °C.',
    q: { q: 'Air at −50 °C is saturated over ice. What is its relative humidity over water?', a: ['Clearly below 100 %', 'Exactly 100 %', 'Above 100 %', '0 %'], c: 0, why: 'The saturation pressure over water is higher, so the same vapour gives a lower percentage, about 60 to 65 %.' } },
  { t: 'Dry air: a short trail', s: 'It evaporates in a minute', labels: ['A321neo'],
    set: { mode: 'form', view: 'wide', fl: 360, rhi: 40 },
    b: `<p>Here the air is cold but <b>dry</b>: 40 % over ice. The trail forms, but the crystals evaporate again. It follows the aircraft like a <b>short tail</b>.</p>
<p>More humidity makes the tail longer. Its length tells you how humid the air is up there.</p>
<ul><li>At this speed one minute is about 14 km, one second 230 m.</li></ul>`,
    acts: [['rhi:20', '20 %'], ['rhi:50', '50 %'], ['rhi:80', '80 %'], ['view:ground', 'From the ground'], ['view:wide', 'Whole trail']],
    x: 'Short contrails that vanish quickly show dry air at cruise level.',
    q: { q: 'A contrail disappears a few hundred metres behind the aircraft. What does this show?', a: ['The air at that level is dry', 'The air is supersaturated over ice', 'The engine has a low thrust setting', 'A cold front has arrived'], c: 0, why: 'In dry air the ice crystals turn back into vapour within seconds.' } },
  { t: 'Humid air: a lasting trail', s: 'Supersaturated over ice', labels: ['Ice-supersaturated', 'A321neo'],
    set: { mode: 'form', view: 'wide', fl: 360, rhi: 125, level: true },
    b: `<p>Now the air holds <b>more than 100 % over ice</b>. The crystals do not evaporate. They take water from the surrounding air and <b>grow</b>.</p>
<p>Such air is called <b>ice-supersaturated</b>. It is often clear: without nuclei no cloud forms, until an aircraft brings them.</p>
<ul><li>After some time nearly all the ice in the trail comes from the air, not from the fuel.</li></ul>`,
    acts: [['rhi:90', '90 %'], ['rhi:125', '125 %'], ['view:ground', 'From the ground'], ['view:wide', 'Whole trail']],
    x: 'A contrail persists when the air is saturated or supersaturated with respect to ice.',
    q: { q: 'When does a contrail last for hours?', a: ['When the air is supersaturated with respect to ice', 'When the air is dry and very cold', 'When there is no wind', 'When the aircraft flies slowly'], c: 0, why: 'Over 100 % relative humidity over ice the crystals grow instead of evaporating.' } },
  { t: 'Thin, wide layers', s: 'About 500 m thick', labels: ['Humid layer', 'A321neo'],
    set: { mode: 'avoid', view: 'side', t: 25 },
    b: `<p>Humid air at cruise level comes in <b>flat layers</b>, the blue areas. Typical values: about <b>500 m thick</b> and <b>150 km</b> along the flight path, some are much larger.</p>
<p>They lie mostly just below the <b>tropopause</b>, often where air rises ahead of a warm front.</p>
<ul><li>The trail lasts only inside a layer.</li><li>On average about 5 % of the distance flown leaves a persistent contrail. Over the North Atlantic it is about 10 %.</li><li>The heights in this picture are stretched, most of all at cruise level.</li></ul>`,
    acts: [['t:0', 'Start in Zürich'], ['t:35', 'First layer'], ['t:67', 'Second layer'], ['view:chase', 'Behind the aircraft']],
    x: 'Ice-supersaturated regions are shallow. A change of one or two levels is often enough to leave them.',
    q: { q: 'What is the typical thickness of an ice-supersaturated layer?', a: ['A few hundred metres', 'About 10 m', 'About 5 km', 'From the ground to the tropopause'], c: 0, why: 'The average is around 500 m. Horizontally the layers extend for 150 km or more.' } },

  { g: 'The life of a trail' },
  { t: 'Into the wake vortices', s: 'The first two minutes', labels: ['Wake vortices', '1,000 ft below'],
    set: { mode: 'life', view: 'cross', fl: 360, rhi: 125, age: 6 },
    b: `<p>First the engine jets mix with the air. After some seconds the <b>wake vortices</b> of the wing catch the crystals and roll them up into <b>two tubes</b>.</p>
<p>The pair sinks at about <b>2 m/s</b>. After two to three minutes it breaks up, <b>300 to 500 m</b> lower.</p>
<ul><li>The ladder shows the next level, 1,000 ft below.</li></ul>`,
    acts: [['t:12', '6 seconds'], ['t:37.4', '1 minute'], ['t:49.4', '3 minutes'], ['view:side', 'From the side'], ['view:cross', 'Cut through']],
    x: 'Wake vortices sink and drift with the wind. A contrail makes them visible.',
    q: { q: 'What happens to a contrail in the first two minutes?', a: ['It is caught by the wake vortices and sinks', 'It rises because it is warm', 'It stays exactly at flight level', 'It turns into rain'], c: 0, why: 'The two wingtip vortices carry the crystals down with them.' } },
  { t: 'A warning from above', s: 'Wake turbulence you can see', labels: ['Wake vortices', '1,000 ft below'],
    set: { mode: 'life', view: 'side', fl: 370, rhi: 115, age: 90, ac: 'b748' },
    b: `<p>This is the trail of a <b>747-8</b> after 90 seconds. The vortices of a heavy aircraft can sink close to the level <b>1,000 ft below</b>.</p>
<p>In level flight behind or under a heavy, look at its contrail. If the <b>trail sinks towards you</b>, expect a jolt or a roll. Ask ATC for an offset or go upwind.</p>
<ul><li>No contrail does not mean no wake. The vortices are there in dry air too.</li></ul>`,
    acts: [['t:29.8', '30 seconds'], ['t:37.4', '1 minute'], ['t:45', '2 minutes'], ['view:cross', 'Cut through'], ['ac:a321', 'A321neo'], ['ac:b748', '747-8']],
    x: 'En-route wake encounters happen mostly up to 1,000 ft below and behind heavier aircraft. An upwind offset helps.',
    q: { q: 'You cruise 1,000 ft below the contrail of a heavy aircraft ahead. What is the risk?', a: ['Its wake vortices may sink to your level', 'The ice crystals may block your engines', 'The contrail disturbs the ILS', 'None, wake turbulence exists only near the ground'], c: 0, why: 'Vortices sink several hundred feet and can reach the next lower level.' } },
  { t: 'Spreading into cirrus', s: 'From a line to a veil', labels: ['Ice-supersaturated', 'Drier air below'],
    set: { mode: 'life', view: 'side', fl: 360, rhi: 125, age: 900 },
    b: `<p>In humid air the trail lives on. The wind changes with height and pulls it apart sideways, at about <b>walking pace</b>. After one hour it can be <b>several kilometres</b> wide.</p>
<p>A trail that has lasted at least <b>10 minutes</b> has an official name: <b>Cirrus homogenitus</b>, cirrus made by man.</p>
<ul><li>Crystals grow, become heavy and fall into the <b>drier air below</b>, where they evaporate.</li><li>Persistent trails live 2 to 3 hours on average.</li></ul>`,
    acts: [['t:62.7', '10 minutes'], ['t:82.4', '1 hour'], ['t:94.4', '3 hours'], ['view:above', 'From above'], ['view:ground', 'From the ground']],
    x: 'Persistent contrails can spread and become indistinguishable from natural cirrus.',
    q: { q: 'What makes an old contrail wide?', a: ['Wind shear between its top and its base', 'The engine thrust', 'The rotation of the Earth', 'The heat of the exhaust'], c: 0, why: 'The wind at the top and at the base differs. This stretches the trail sideways.' } },
  { t: 'Reading the sky', s: 'Contrails and the warm front', labels: ['A321neo'],
    set: { mode: 'form', view: 'ground', fl: 360, rhi: 40 },
    b: `<p>Stand on the ground and look up. <b>Short trails</b>: dry air aloft, the weather usually stays fair.</p>
<p><b>Long, spreading trails</b> and more and more cirrus: humid air is moving in aloft. This is often the first sign of a <b>warm front</b>, many hours before the rain.</p>
<ul><li>Contrails do not cause the front. They show the humidity.</li></ul>`,
    acts: [['sky:none', 'Dry air aloft'], ['sky:humid', 'Humid air aloft'], ['sky:front', 'Warm front ahead']],
    x: 'Persistent, spreading contrails with increasing cirrus point to an approaching warm front.',
    q: { q: 'In the morning contrails vanished at once, now they stay and spread and cirrus thickens. What is likely?', a: ['A warm front is approaching', 'High pressure is getting stronger', 'The air aloft is drying', 'Dew will form at noon'], c: 0, why: 'Ahead of a warm front moist air glides up and reaches the cirrus level first.' } },

  { g: 'Other trails' },
  { t: 'The cloud on the wing', s: 'No engine needed', labels: ['Wing cloud'],
    set: { mode: 'form', view: 'behind', fl: 280, dev: 7, rhi: 98, wing: true },
    b: `<p>Here it is −33 °C, too warm for an engine contrail. Still a trail starts <b>directly at the wing</b>, over the whole span.</p>
<p>Above the wing the <b>pressure drops</b> and the air cools for an instant. In very humid air tiny droplets form and freeze: an <b>aerodynamic contrail</b>. In sunlight it can shimmer in <b>rainbow colours</b>.</p>
<ul><li>It has no gap, because it does not come from the engines.</li><li>Vapour streaks from flaps and wingtips at low level have the same cause, but consist of water droplets.</li></ul>`,
    acts: [['view:behind', 'From behind'], ['view:side', 'From the side'], ['dev:-8', '15 °C colder: both trails'], ['dev:7', 'Back to −33 °C']],
    x: 'Exhaust trails come from mixing. Wing and tip trails come from the pressure drop, which cools the air adiabatically.',
    q: { q: 'Why can vapour appear above a wing in humid air?', a: ['The pressure drop cools the air below its dew point', 'The wing is heated by friction', 'Fuel leaks from the tank', 'The engines blow vapour over the wing'], c: 0, why: 'Air expands above the wing, cools adiabatically and becomes saturated.' } },
  { t: 'The opposite: a distrail', s: 'A clear lane in the cloud', labels: ['Lane'],
    set: { mode: 'form', view: 'side', fl: 270, rhi: 99, dev: 6, sky: 'distrail' },
    b: `<p>This A321neo flies through a <b>thin cloud layer</b>. Behind it the cloud disappears and leaves a <b>clear lane</b>. This is a dissipation trail, short <b>distrail</b>.</p>
<p>The warm exhaust evaporates the particles and the wake mixes drier air into the thin layer.</p>
<ul><li>In supercooled cloud the aircraft can also start freezing. Ice crystals fall out and leave a hole.</li></ul>`,
    acts: [['view:side', 'From above'], ['view:behind', 'From the front']],
    x: 'Contrail: a cloud line in clear air. Distrail: a clear line in a thin cloud.',
    q: { q: 'What is a distrail?', a: ['A clear lane left by an aircraft in a thin cloud', 'A contrail that lasts longer than 10 minutes', 'A trail of smoke from an engine fire', 'The trail of a glider'], c: 0, why: 'Heat and mixing dissolve the thin cloud along the flight path.' } },

  { g: 'Contrails and climate' },
  { t: 'Mirror and blanket', s: 'Two effects at once', labels: ['Sunlight', 'Reflected', 'Trapped heat', 'Contrail'],
    set: { mode: 'climate', view: 'side', gnd: 'land', t: 46, play: false },
    b: `<p>A lasting trail acts like a <b>mirror</b>: it sends part of the <b>sunlight</b> back to space. This cools.</p>
<p>It also acts like a <b>blanket</b>: it absorbs <b>heat from the ground</b> and sends part of it back down. This warms.</p>
<ul><li>Yellow is sunlight, red is heat radiation.</li><li>The trail is as cold as the air around it, so it sends little heat to space.</li></ul>`,
    acts: [['t:46', '11 h'], ['t:0', 'Midnight'], ['view:above', 'From above'], ['view:side', 'From the side']],
    x: 'High thin clouds let most sunlight through but hold back heat radiation. On balance they warm.',
    q: { q: 'How do contrails warm the Earth?', a: ['They hold back heat radiation from the ground', 'They release hot exhaust gas', 'They reflect sunlight to space', 'They destroy the ozone layer'], c: 0, why: 'The cold ice cloud absorbs heat from below and radiates little of it to space.' } },
  { t: 'Night flights warm', s: 'By day the mirror helps', labels: ['Trapped heat', 'Reflected', 'Contrail'],
    set: { mode: 'climate', view: 'side', gnd: 'land', t: 0 },
    b: `<p>Watch one day go by. At <b>night</b> there is no sunlight to reflect. Only the blanket works, so every lasting trail <b>warms</b>.</p>
<p>By <b>day</b> over dark land the mirror can win and the trail may even <b>cool</b>. Over 24 hours the warming is stronger.</p>
<ul><li>Trails that live from the evening into the night warm the most.</li><li>In this model the net effect turns within an hour or so of sunrise and sunset.</li></ul>`,
    acts: [['t:0', 'Midnight'], ['t:30', '7 h'], ['t:50', 'Noon'], ['t:85', '20 h']],
    x: 'Night: warming only. Day: warming and cooling, the sum can be close to zero or negative.',
    q: { q: 'Which lasting contrail certainly warms?', a: ['One at night', 'One at noon over a dark ocean', 'One in the morning over a forest', 'None of them'], c: 0, why: 'Without sunlight the contrail cannot reflect anything. It only traps heat.' } },
  { t: 'Snow and cloud below', s: 'A mirror above a mirror', labels: ['Reflected', 'Contrail'],
    set: { mode: 'climate', view: 'side', gnd: 'snow', t: 50, play: false },
    b: `<p>The effect depends on the <b>surface</b>. Dark land or sea absorbs sunlight, so a trail above it changes a lot.</p>
<p><b>Snow</b> or <b>low cloud</b> is already bright. The trail can hardly reflect more, but it still traps heat. So it <b>warms even at noon</b>.</p>
<ul><li>Compare the net effect at noon for the three surfaces.</li></ul>`,
    acts: [['gnd:land', 'Dark land'], ['gnd:snow', 'Snow'], ['gnd:fog', 'Low cloud'], ['view:above', 'From above']],
    x: 'Contrails above bright surfaces warm by day and by night.',
    q: { q: 'At noon a contrail lies above a closed deck of low cloud. What is its effect?', a: ['It warms', 'It cools strongly', 'It has no effect at all', 'It dissolves the low cloud'], c: 0, why: 'The low cloud already reflects the sunlight. The contrail adds mainly the blanket.' } },
  { t: 'How large is the effect?', s: 'As important as CO₂', labels: ['Contrail'],
    set: { mode: 'climate', view: 'side', gnd: 'land', t: 88, card: 'erf', play: false },
    b: `<p>A large study for 2018 gives <b>57 mW/m²</b> for contrails and the cirrus from them, and <b>34 mW/m²</b> for all CO₂ from aviation since it began.</p>
<p>The value for contrails is <b>uncertain</b>, but the size is comparable to CO₂.</p>
<ul><li>A contrail acts for hours. CO₂ stays for centuries.</li><li>So fewer contrails would help quickly, while CO₂ keeps adding up.</li></ul>`,
    acts: [['card:erf', 'Compare the effects'], ['card:day', 'Balance of this trail'], ['tab:climate', 'Open the Climate tab']],
    x: 'Aviation warms by CO₂ and by non-CO₂ effects. The largest non-CO₂ effect is contrail cirrus.',
    q: { q: 'What is the main difference between contrails and CO₂?', a: ['Contrails act for hours, CO₂ for centuries', 'Contrails cool, CO₂ warms', 'Only CO₂ depends on fuel', 'Contrails act only at airports'], c: 0, why: 'A contrail disappears within hours. Part of the CO₂ stays in the atmosphere for a very long time.' } },

  { g: 'Avoiding contrails' },
  { t: 'Few flights do most of it', s: '3 of 100', labels: ['Contrail'],
    set: { mode: 'climate', view: 'side', gnd: 'land', t: 80, card: 'few', play: false },
    b: `<p>Of 100 flights in 2019 about <b>24</b> left a lasting contrail somewhere. Only about <b>3 of 100</b> caused <b>80 %</b> of the contrail warming.</p>
<p>So it is not necessary to change every flight. It helps to find the few that matter: in humid layers, in the evening and at night.</p>
<ul><li>Red: the 3 flights. Blue: the other flights with lasting trails.</li></ul>`,
    acts: [['card:few', '100 flights'], ['card:day', 'Balance of this trail'], ['t:80', '19 h'], ['t:50', 'Noon']],
    x: 'A small share of flights causes most of the contrail warming (about 3 % cause 80 %).',
    q: { q: 'Why is contrail avoidance promising?', a: ['A few flights cause most of the effect', 'All flights contribute equally', 'It saves fuel on every flight', 'It works only with hydrogen'], c: 0, why: 'Only the few flights with long, warming trails need a different level.' } },
  { t: 'Change the level', s: '2,000 ft can be enough', labels: ['Humid layer', 'A321neo'],
    set: { mode: 'avoid', view: 'side', t: 0 },
    b: `<p>At FL 360 the A321neo crosses two humid layers at night and leaves long contrails. The layers are flat, so another level helps.</p>
<p>Westbound the even levels are used. One step is <b>2,000 ft</b>. ATC must agree, and other traffic must be clear.</p>
<ul><li>Green path: dry air. Red path: lasting contrail.</li><li>Try the choices, then set each leg yourself in the Avoid tab.</li></ul>`,
    acts: [['pre:plan', 'Planned FL 360'], ['pre:two', '2,000 ft lower in the humid part'], ['pre:best', 'Best mix'], ['tab:avoid', 'Open the Avoid tab']],
    x: 'Avoidance works mainly with small level changes around the humid layers. It needs a good humidity forecast.',
    q: { q: 'What is usually the simplest way to avoid a persistent contrail?', a: ['A small change of level', 'Reducing the speed by half', 'Switching off one engine', 'Flying below FL 100'], c: 0, why: 'The humid layers are shallow, so one or two levels up or down are often enough.' } },
  { t: 'What does it cost?', s: 'Extra fuel against less warming', labels: ['A321neo', 'Humid layer'],
    set: { mode: 'avoid', view: 'side', t: 60, lv: [320, 320, 320, 320, 320, 320] },
    b: `<p>Away from the best level the aircraft burns <b>more fuel</b>. Staying 4,000 ft lower for the whole flight costs several times more than leaving the level only in the humid layers.</p>
<p>At night the saved warming is far larger than the extra CO₂. <b>By day</b> avoiding can be pointless: the trail may cool, and the extra fuel always warms.</p>
<ul><li>In a trial in 2025 with 2,400 transatlantic flights, those that flew the changed routes made <b>62 % fewer contrails</b>, without a measurable rise in fuel burn.</li></ul>`,
    acts: [['pre:down', '4,000 ft lower all the way'], ['pre:best', 'Best mix'], ['day:0', 'Night'], ['day:1', 'Day']],
    x: 'Contrail avoidance is a trade-off: extra CO₂ for certain against less contrail warming if the forecast is right.',
    q: { q: 'What is the drawback of flying at another level to avoid contrails?', a: ['A little more fuel and CO₂', 'More wake turbulence for others', 'The cabin pressure cannot be held', 'It is not allowed above FL 290'], c: 0, why: 'Away from the optimum level the fuel burn rises. The change should be short and well chosen.' } },
  { t: 'Cleaner fuel', s: 'Fewer crystals, same line', labels: ['Ice crystals', 'Exhaust parcel'],
    set: { mode: 'form', view: 'side', fl: 370, rhi: 70, fuel: 'saf' },
    b: `<p><b>Sustainable aviation fuel</b> burns with less soot. Behind an A350 with 100 % SAF, researchers measured <b>56 % fewer ice crystals</b> per kilogram of fuel. The calculated warming falls by about <b>26 %</b>.</p>
<p>The contrail does not vanish. SAF holds more hydrogen, so it makes a little <b>more water vapour</b>. <b>Hydrogen</b> makes about seven times as much per kilogram and leaves trails in warmer air.</p>
<ul><li>Since 2025 airlines must <b>monitor and report</b> their non-CO₂ effects in the EU emissions trading system, first for flights within Europe.</li></ul>`,
    acts: [['fuel:jet', 'Jet A-1'], ['fuel:saf', '100 % SAF'], ['fuel:h2', 'Hydrogen'], ['tab:form', 'Open the Form tab']],
    x: 'SAF reduces soot and so the number of ice crystals. It does not prevent contrails.',
    q: { q: 'What does 100 % SAF change in a contrail?', a: ['It has fewer ice crystals', 'It cannot form any more', 'It consists of water droplets', 'It lasts for days'], c: 0, why: 'Fewer soot particles give fewer nuclei. The trail is thinner and warms less, but it still forms.' } },
];
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'contrails', open: openLesson, act, isActive }); }
function openLesson(k) {
  const s = LESSONS.filter(l => l.t)[k].set; Object.assign(S, JSON.parse(JSON.stringify(DEF))); for (const n in DEF) if (s[n] !== undefined) S[n] = JSON.parse(JSON.stringify(s[n]));
  S.play = s.play !== false; calc(); S.tt[s.mode] = s.age ? lifeT(s.age) : s.t || 0; setMode(s.mode, s.view); syncUi();
}
const HUM = s => { S.sky = s === 'front' ? 'front' : 'none'; S.rhi = s === 'none' ? 40 : s === 'humid' ? 120 : 130; };
const CASE = { none: { fl: 280, dev: 5, rhi: 30, duo: false }, short: { fl: 360, dev: 0, rhi: 45, duo: false }, long: { fl: 360, dev: 0, rhi: 125, duo: false }, duo: { fl: 330, dev: 1, rhi: 60, duo: true, ac: 'a321' } };
const PRE = { plan: () => PLAN0, down: () => [320, 320, 320, 320, 320, 320], two: () => EASY, best: () => { buildAv(); return PLB.L; } };
const MODE1 = { fl: 'form', dev: 'form', fuel: 'form', case: 'form', sky: 'form', age: 'life', gnd: 'climate', pre: 'avoid', day: 'avoid', afuel: 'avoid' };
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); syncUi(); return; }
  if (MODE1[k] && S.mode !== MODE1[k]) setMode(MODE1[k]);
  if (k === 't') { S.tt[S.mode] = +v; S.play = !(S.mode === 'climate' && v !== '0' || S.mode === 'form'); syncUi(); return; }
  if (k === 'age') { S.tt.life = lifeT(+v); S.play = false; syncUi(); return; }
  if (k === 'case') { Object.assign(S, { sky: 'none', wing: false }, CASE[v]); go(v === 'duo' ? 'side' : v === 'none' ? 'side' : 'wide'); }
  else if (k === 'pre') { S.lv = PRE[v]().slice(); if (S.tt.avoid >= 99.9) S.tt.avoid = 0; S.play = true; }
  else if (k === 'day') S.day = v === '1'; else if (k === 'afuel') S.fuel = v; else if (k === 'sky') { HUM(v); if (S.view !== 'ground') go('ground'); }
  else if (k === 'ac') { S.ac = v; S.duo = false; go(S.view); } else S[k] = /^(fuel|gnd|card)$/.test(k) ? v : +v;
  if (k === 'rhi' && S.mode === 'life') { if (S.tt.life >= 99.9) S.tt.life = 0; S.play = true; } if (k === 'fl' && S.view === 'ground' || k === 'rhi' && S.view === 'wide') { calc(); go(S.view); }
  syncUi();
}
function isActive(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1); if (k === 'tab' || k === 't') return false; if (k === 'view') return S.view === v; if (k === 'day') return S.day === (v === '1'); if (k === 'afuel') return S.fuel === v; if (k === 'pre') return S.lv.join() === PRE[v]().join();
  if (k === 'case') return Object.entries(CASE[v]).every(([a, b]) => S[a] === b); if (k === 'age') return S.mode === 'life' && Math.abs(lifeT(+v) - S.tt.life) < 0.5; if (k === 'sky') return S.sky === (v === 'front' ? 'front' : 'none') && S.rhi === (v === 'none' ? 40 : v === 'humid' ? 120 : 130); if (k === 'ac') return S.ac === v && !S.duo; if (k === 'card') return S.card === v || v === 'day' && !/erf|few/.test(S.card); return String(S[k]) === v;
}
