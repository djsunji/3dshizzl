// Lektionen: Watch · Try it · Exam tip · Question. «set» stellt Reiter, Erscheinung und Ansicht ein (alles andere fällt auf DEF zurück).
// Zusatzwissen zu 050 (Gewitter). Höhen nach SKYbrary, WMO und Environment Canada, Streamer nach Pasko u. a. (2013), Schwelle nach Hu u. a. (2002), Häufigkeit nach Chen u. a. (2008).
const LESSONS = [
  { g: 'Lightning above the storm' },
  { t: 'What flashes above a thunderstorm?', s: 'The overview', labels: ['Sprite', 'Tropopause', 'Stratopause'],
    set: { mode: 'lights', ev: 'sprite', view: 'side' },
    b: `<p>Lightning does not only strike down. High above big thunderstorms, <b>faint lights</b> flash in the thin air. They are over in a fraction of a second. The collective name is <b>transient luminous events</b>, or TLEs.</p>
<p>Here you see one in slow motion: a <b>red sprite</b>, far above the cloud and far above every airliner.</p>
<ul><li>Heights and widths are to scale. The cloud top is at 13 km, the sprite reaches 90 km.</li><li>Tap the other lights and compare where they begin.</li></ul>`,
    acts: [['ev:sprite', 'Sprite'], ['ev:halo', 'Halo'], ['ev:elve', 'Elve'], ['ev:jet', 'Blue jet'], ['ev:gjet', 'Gigantic jet']],
    x: 'TLEs are extra knowledge. What the exam asks is the storm below: lightning, hail, turbulence, icing and windshear.',
    q: { q: 'What are transient luminous events?', a: ['Short flashes of light above thunderstorms', 'Lightning strokes to the ground', 'The northern lights', 'Reflections of city lights on cirrus'], c: 0, why: 'They happen above the cloud, up to the lower edge of the ionosphere.' } },
  { t: 'Two families', s: 'Free above, or out of the cloud', labels: ['Sprite', 'Blue jet', 'Tropopause'],
    set: { mode: 'lights', ev: 'jet', view: 'side' },
    b: `<p>Ask one question first: <b>where does it start?</b></p>
<p><b>Sprites, halos and elves</b> are set off by a lightning stroke, but they hang free, tens of kilometres above the cloud. <b>Blue starters, blue jets and gigantic jets</b> shoot out of the cloud top itself.</p>
<ul><li>Switch between sprite and jet and look at the gap above the cloud.</li></ul>`,
    acts: [['ev:sprite', 'Sprite: a gap'], ['ev:jet', 'Jet: no gap'], ['view:side', 'From the side'], ['view:near', 'Close up']],
    x: 'Free above the cloud: sprite, halo, elve. Out of the cloud top: starter, jet, gigantic jet.',
    q: { q: 'Which light begins at the cloud top?', a: ['Blue jet', 'Sprite', 'Elve', 'Halo'], c: 0, why: 'Jets grow upwards out of the cloud. The others start high above it.' } },
  { t: 'Why red, why blue?', s: 'Thin air and dense air', labels: ['Sprite', 'Tendrils', 'Gigantic jet'],
    set: { mode: 'lights', ev: 'gjet', view: 'side', sp: 'photo' },
    b: `<p>All these lights come from <b>nitrogen</b>, hit by fast electrons. In very thin air nitrogen glows <b>red</b>. Lower down, the molecules collide so often that the red light is quenched. The <b>blue</b> light remains.</p>
<p>The gigantic jet shows both in one picture: blue below, red above.</p>
<ul><li>So colour tells you the height, roughly. Red means above about 50 km.</li></ul>`,
    acts: [['ev:gjet', 'Gigantic jet'], ['ev:sprite', 'Sprite'], ['ev:jet', 'Blue jet'], ['sp:photo', 'Long exposure'], ['sp:slow', 'Slow motion']],
    x: 'Density falls with height. At 50 km the air has less than a thousandth of its density at sea level.',
    q: { q: 'Why are the lower ends of a sprite bluish?', a: ['In denser air the red light of nitrogen is quenched', 'The air there is colder', 'They reflect the sky', 'They consist of water drops'], c: 0, why: 'Collisions take the energy away before the red light can be sent out.' } },

  { g: 'Set off by lightning' },
  { t: 'Red sprites', s: 'Jellyfish and carrots', labels: ['Sprite', 'Tendrils', 'Streamers start here'],
    set: { mode: 'lights', ev: 'sprite', view: 'near' },
    b: `<p>A sprite is a bundle of <b>streamers</b>: thin channels in which the air conducts for a moment. They start at <b>65 to 85 km</b>. First they shoot <b>down</b>, then others shoot up and spread into a red glow.</p>
<p>People name the shapes after what they see: <b>jellyfish</b>, <b>carrot</b>, column. Often several stand together, up to 50 km across.</p>
<ul><li>Watch the clock beside the slider: the channels cross 30 km in about 3 thousandths of a second.</li></ul>`,
    acts: [['view:near', 'Close up'], ['view:side', 'From the side'], ['sp:slow', 'Slow motion'], ['sp:photo', 'Long exposure']],
    x: 'Extra knowledge: sprites reach from about 40 up to 90 km, in the mesosphere and upper stratosphere.',
    q: { q: 'Where do the streamers of a sprite start?', a: ['At about 65 to 85 km', 'At the cloud top', 'At the ground', 'At 400 km'], c: 0, why: 'From there they grow downwards first, then upwards.' } },
  { t: 'Blink and you miss it', s: 'Real speed', labels: ['Sprite'],
    set: { mode: 'lights', ev: 'sprite', view: 'side', sp: 'real' },
    b: `<p>This is the <b>true speed</b>. A sprite lasts from a few milliseconds to a little over 100. A blink of your eye takes longer.</p>
<p>That is why pilots reported lights above storms for decades and nobody believed them. The first picture was taken by chance on <b>6 July 1989</b>, with a sensitive video camera.</p>
<ul><li>Switch to slow motion to see what your eye cannot separate.</li><li>The long exposure shows what a camera collects.</li></ul>`,
    acts: [['sp:real', 'Real speed'], ['sp:slow', 'Slow motion'], ['sp:photo', 'Long exposure']],
    x: 'Report unusual lights calmly and with time, position and direction. A phone video in night mode helps.',
    q: { q: 'Why were sprites photographed only in 1989?', a: ['They are faint and last only milliseconds', 'They did not exist before', 'They appear only by day', 'They are visible only from space'], c: 0, why: 'Without a sensitive camera there was no proof, only reports.' } },
  { t: 'The halo', s: 'A disc before the sprite', labels: ['Halo', 'Stratopause'],
    set: { mode: 'lights', ev: 'halo', view: 'side' },
    b: `<p>Often a flat, smooth <b>disc</b> lights up at about <b>80 km</b> one or two milliseconds after the stroke. This is a sprite halo. It sinks a little and fades.</p>
<p>The air glows as a whole here. Channels need denser air and a field that reaches further down. If that is missing, the halo stays alone.</p>
<ul><li>Do not mix it up with the 22° halo around the sun. That one is made by ice crystals.</li></ul>`,
    acts: [['ev:halo', 'Halo alone'], ['ev:sprite', 'Halo, then sprite'], ['view:side', 'From the side'], ['view:air', 'From an airliner'], ['view:space', 'From space']],
    x: 'In the exam «halo» means the ring around the sun or moon in cirrostratus, never this one.',
    q: { q: 'How does a sprite halo differ from a sprite?', a: ['It is a smooth disc without channels', 'It is blue', 'It touches the cloud top', 'It lasts for minutes'], c: 0, why: 'The field is strong enough for a glow, but not for streamers.' } },
  { t: 'Elves: a ring at the speed of light', s: 'One thousandth of a second', labels: ['Elve', 'Ionosphere at night'],
    set: { mode: 'lights', ev: 'elve', view: 'space' },
    b: `<p>Every lightning stroke is also a <b>radio transmitter</b>. You hear it as crackling on the ADF or HF. The pulse of a very strong stroke is so powerful that the lower edge of the <b>ionosphere</b> lights up when it arrives.</p>
<p>The pulse reaches the points above the storm first and the outer ones later. So you see a <b>ring</b> that runs outwards, up to 400 km wide, within about 1 ms.</p>
<ul><li>Straight above the stroke it stays dark. An upright antenna sends almost nothing upwards.</li></ul>`,
    acts: [['view:space', 'From space'], ['view:side', 'From the side'], ['sp:slow', 'Slow motion'], ['sp:photo', 'Long exposure']],
    x: 'Useful for 062: a vertical antenna has a cone of silence above it. Thunderstorms disturb NDB and ADF.',
    q: { q: 'What makes an elve glow?', a: ['The radio pulse of a strong lightning stroke', 'Ice crystals in the anvil', 'Particles from the sun', 'Heat from the storm'], c: 0, why: 'The pulse heats electrons at about 90 km, and they make nitrogen glow.' } },

  { g: 'What sets off a sprite' },
  { t: 'Charges in a big storm', s: 'Plus and minus', labels: ['Positive charge', 'Negative charge'],
    set: { mode: 'trigger', M: 1500, pol: '+', view: 'side' },
    b: `<p>In the towers, colliding graupel and ice crystals separate charge: mostly <b>negative</b> in the middle, <b>positive</b> at the top. Behind the towers lies a wide, calmer rain area. Over a large surface it collects <b>positive</b> charge.</p>
<p>Most strokes to ground carry negative charge out of the towers. Sprites need the rare <b>positive</b> stroke out of the wide area.</p>
<ul><li>Watch the red plus signs vanish in the moment of the stroke.</li></ul>`,
    acts: [['stroke:huge', 'Very strong positive'], ['stroke:neg', 'Ordinary negative'], ['view:side', 'Section'], ['view:space', 'From space']],
    x: 'Cumulonimbus: main negative charge in the middle of the cloud, near −10 to −20 °C, positive charge at the top.',
    q: { q: 'Which stroke sets off most sprites?', a: ['A strong positive stroke to ground', 'A weak negative stroke', 'A flash between two clouds', 'A stroke into an aircraft'], c: 0, why: 'It removes a lot of charge from high up, in a short time.' } },
  { t: 'The field above the storm', s: 'Two curves that cross', labels: ['Field stronger than the air'],
    set: { mode: 'trigger', M: 1500, pol: '+', view: 'side' },
    b: `<p>When charge leaves the cloud, the <b>electric field</b> above the storm jumps up. It gets weaker with height, but only slowly. The field that air can bear drops <b>much faster</b>, because the air gets so thin.</p>
<p>So the two curves cross, high up. Above the crossing, up to the edge of the ionosphere, the field is stronger than the air. That is the <b>red area</b>.</p>
<ul><li>Tap the strokes and watch the crossing in the diagram.</li></ul>`,
    acts: [['stroke:neg', 'Ordinary negative'], ['stroke:pos', 'Normal positive'], ['stroke:big', 'Strong positive'], ['stroke:huge', 'Very strong positive']],
    x: 'Same idea as in an aircraft: at high altitude electrical insulation holds less voltage than on the ground.',
    q: { q: 'Why does the discharge begin at 75 km and not just above the cloud?', a: ['Thin air breaks down at a much weaker field', 'The field is strongest up there', 'There is more oxygen', 'The air is warmer'], c: 0, why: 'The field falls with height, but the strength of the air falls much faster.' } },
  { t: 'Charge times height', s: 'The charge moment', labels: ['Field stronger than the air', 'Halo', 'Sprite'],
    set: { mode: 'trigger', M: 700, pol: '+', view: 'side' },
    b: `<p>What counts is not the current, but the <b>charge moment</b>: how much charge, times the height it came from. 100 coulombs from 7 km give 700 C·km.</p>
<p>Measurements of storms in the USA showed: below <b>600 C·km</b> a sprite follows in fewer than 1 in 10 cases, above <b>1,000 C·km</b> in more than 9 of 10.</p>
<ul><li>Find the value at which the halo turns into a sprite. The slider in the Trigger tab gives you every step.</li><li>An ordinary stroke stays far below.</li></ul>`,
    acts: [['M:250', '250 C·km'], ['M:700', '700 C·km'], ['M:900', '900 C·km'], ['M:2000', '2,000 C·km']],
    x: 'Extra knowledge. For the exam: a stroke typically carries tens of thousands of amperes, positive ones often more.',
    q: { q: 'A stroke moves 200 C from a height of 6 km. Is a sprite likely?', a: ['Yes, 1,200 C·km is above 1,000', 'No, 206 C·km is too little', 'No, only the current counts', 'Only if the stroke is negative'], c: 0, why: '200 × 6 = 1,200 C·km.' } },
  { t: 'Which storms do it?', s: 'Large, old and flat', labels: ['Sprite', 'Tropopause'],
    set: { mode: 'lights', ev: 'sprite', view: 'space' },
    b: `<p>Look for a <b>mesoscale convective system</b>: many storms grown together, with towers at the front and a wide shield of steady rain behind. Sprites stand above this <b>calmer part</b>, not above the towers.</p>
<p>Typical time: late evening to early morning, when the system is mature. The flashes get rarer, but single ones are huge.</p>
<ul><li>Italy and the northern Mediterranean see many of them. People film them from Switzerland, across the Alps.</li></ul>`,
    acts: [['view:space', 'From space'], ['view:side', 'From the side'], ['view:air', 'From an airliner'], ['ev:elve', 'Elve'], ['ev:sprite', 'Sprite']],
    x: 'The steady rain behind a squall line is still a thunderstorm area. Lightning strikes there too, often near the freezing level.',
    q: { q: 'Above which part of a large storm system do sprites usually appear?', a: ['Above the wide area of steady rain', 'Above the tallest tower', 'Ahead of the gust front', 'Only at the edge of the anvil'], c: 0, why: 'There the positive charge is spread over a large area.' } },

  { g: 'Out of the cloud top' },
  { t: 'Blue jets', s: '100 km per second', labels: ['Blue jet', 'Tropopause', 'Airliner'],
    set: { mode: 'lights', ev: 'jet', view: 'near' },
    b: `<p>A blue jet is a narrow <b>cone</b> that shoots out of the cloud top. It climbs at about <b>100 km/s</b>, fades at <b>40 to 50 km</b> and lives for about a quarter of a second.</p>
<p>No stroke to ground is needed. At the top of a very active storm, positive charge meets a thin negative skin on the cloud. When this contact breaks through, the discharge runs on upwards.</p>
<ul><li>It lasts longer than a sprite. With luck you can see it with the naked eye.</li></ul>`,
    acts: [['view:near', 'Close up'], ['view:side', 'From the side'], ['view:air', 'From an airliner'], ['sp:real', 'Real speed'], ['sp:slow', 'Slow motion']],
    x: 'Extra knowledge: blue jet, cloud top to 40 to 50 km.',
    q: { q: 'How far up does a blue jet reach?', a: ['40 to 50 km', '12 km', '90 km', '400 km'], c: 0, why: 'Then the air no longer keeps the channel going.' } },
  { t: 'Blue starters', s: 'Jets that give up', labels: ['Blue starter', 'Tropopause', 'Airliner'],
    set: { mode: 'lights', ev: 'starter', view: 'near' },
    b: `<p>A blue starter begins like a jet, but it ends at about <b>20 km</b>. It is short and bright.</p>
<p>It was found by researchers who flew past storms at night. It is the light that comes <b>closest to airliners</b>, a few kilometres above cruising level in the tropics.</p>
<ul><li>Compare starter, jet and gigantic jet from the side.</li></ul>`,
    acts: [['ev:starter', 'Blue starter'], ['ev:jet', 'Blue jet'], ['ev:gjet', 'Gigantic jet'], ['view:side', 'From the side'], ['view:near', 'Close up']],
    x: 'Starter: about 20 km. Jet: up to 50 km. Gigantic jet: 70 to 90 km.',
    q: { q: 'What is a blue starter?', a: ['A blue jet that ends at about 20 km', 'The first stage of a sprite', 'The leader of a stroke to ground', 'St. Elmo’s fire'], c: 0, why: 'It leaves the cloud top, but does not get far.' } },
  { t: 'Gigantic jets', s: 'From cloud to space', labels: ['Gigantic jet', 'Ionosphere at night', 'Tropopause'],
    set: { mode: 'lights', ev: 'gjet', view: 'side' },
    b: `<p>Rarest of all: a lightning channel inside the cloud misses its partner and <b>escapes upwards</b>. It climbs slowly at first, then faster and faster, and joins the cloud with the <b>ionosphere</b>.</p>
<p>A jet over Oklahoma in 2018 carried about <b>300 coulombs</b>, as much as the strongest strokes to ground.</p>
<ul><li>The lower part is a real, hot lightning channel. The upper part resembles a sprite.</li><li>Most of them stand over warm sea in the tropics.</li></ul>`,
    acts: [['view:side', 'From the side'], ['view:near', 'Close up'], ['view:air', 'From an airliner'], ['view:space', 'From space'], ['sp:photo', 'Long exposure']],
    x: 'One more reason never to fly over a storm at low clearance: lightning can also leave the cloud upwards.',
    q: { q: 'What is special about a gigantic jet?', a: ['It connects the cloud top with the ionosphere', 'It strikes the ground', 'It is wider than an elve', 'It occurs without a thunderstorm'], c: 0, why: 'It is the only one that joins both ends.' } },

  { g: 'Watch from a safe place' },
  { t: 'Distance is your friend', s: '200 to 500 km', labels: ['Sprite', 'You', 'Storm cloud'],
    set: { mode: 'spot', view: 'geo', D: 280 },
    b: `<p>Close to the storm, the cloud hides everything. From far away you look <b>over its top</b>. At 280 km a sprite stands 6° to 14° above the horizon as seen from FL370.</p>
<p>A good distance is <b>200 to 500 km</b>. That is far outside the 20 NM you must keep anyway.</p>
<ul><li>Move the distance slider in the Spot tab, or use the buttons.</li></ul>`,
    acts: [['D:60', '60 km'], ['D:150', '150 km'], ['D:280', '280 km'], ['D:500', '500 km'], ['view:see', 'Through your eyes'], ['view:geo', 'From the side']],
    x: 'Avoid severe thunderstorms by at least 20 NM. 200 km are 108 NM.',
    q: { q: 'Why do you see sprites better from 300 km than from 50 km?', a: ['You look over the cloud instead of being under it', 'They are brighter at a distance', 'Sound arrives later', 'The air is clearer near storms'], c: 0, why: 'Close by, the anvil covers the sky above you.' } },
  { t: 'The Earth is in the way', s: 'Horizon and height', labels: ['Sprite', 'Horizon', 'You'],
    set: { mode: 'spot', view: 'geo', D: 900, ho: 'ground' },
    b: `<p>The Earth curves away. From the ground, the top of a sprite sinks below the horizon at about <b>1,000 km</b>. From FL370 you see almost <b>400 km further</b>.</p>
<p>It is the same geometry as for VHF range: the higher the aircraft, the further away the horizon.</p>
<ul><li>Switch between ground and airliner and read the angle at the top right.</li></ul>`,
    acts: [['ho:ground', 'On the ground'], ['ho:air', 'In an airliner'], ['D:500', '500 km'], ['D:900', '900 km'], ['D:1200', '1,200 km']],
    x: 'VHF range in NM: 1.23 × (√ height of transmitter + √ height of receiver), heights in feet.',
    q: { q: 'Why does an airliner crew see a more distant sprite than someone on the ground?', a: ['Their horizon is further away', 'The windows magnify', 'Sprites follow aircraft', 'The air is warmer up there'], c: 0, why: 'From FL370 the horizon is about 380 km away, from an open hill about 75 km.' } },
  { t: 'Dark eyes, dark sky', s: 'How to look', labels: ['Sprite'],
    set: { mode: 'spot', view: 'see', D: 280 },
    b: `<p>Sprites are <b>faint</b>. You need a dark sky and eyes that had <b>20 to 30 minutes</b> to adapt. Dim the cockpit lights as far as the work allows.</p>
<p>Look <b>above</b> the storm, not at the flashes. Your rods, off the centre of the eye, are the sensitive ones, but they hardly see red. So most people notice a grey flicker, not the colour.</p>
<ul><li>Try the full moon and the city lights.</li></ul>`,
    acts: [['sky:dark', 'Dark night'], ['sky:moon', 'Full moon'], ['sky:city', 'City lights'], ['sp:real', 'Real speed'], ['sp:slow', 'Slow motion']],
    x: 'From 040: full dark adaptation takes about 30 minutes for the rods and 7 to 10 minutes for the cones. White light destroys it at once.',
    q: { q: 'Your eyes are fully adapted. Where do you look to spot a sprite?', a: ['A little above the flashing cloud', 'Straight at the brightest flash', 'At the ground below the storm', 'At the instrument panel'], c: 0, why: 'The sprite stands above the cloud, and off-centre vision is more sensitive in the dark.' } },
  { t: 'Seen from the flight deck', s: 'A normal night flight', labels: ['A321neo', 'Sprite'],
    set: { mode: 'spot', view: 'chase', D: 250 },
    b: `<p>This is the view beside an A321neo at <b>FL370</b>, 135 NM from the storm. The cloud flickers from inside, and above it a red light appears for an instant.</p>
<p>For you it is a sight, not a threat. But it says something: below stands a <b>large, electrically strong storm</b>.</p>
<ul><li>Check it on the weather radar and plan the way round it early.</li></ul>`,
    acts: [['view:chase', 'Beside the aircraft'], ['view:see', 'Through your eyes'], ['view:geo', 'From the side'], ['sp:real', 'Real speed'], ['sp:slow', 'Slow motion']],
    x: 'Frequent lightning is a sign of a severe thunderstorm. The weather radar shows the rain, not the lightning.',
    q: { q: 'You see flickering above a distant storm. What does it tell you?', a: ['There is a large, very active storm: plan around it', 'The storm is dying, fly through', 'Your eyes are ill', 'An engine is surging'], c: 0, why: 'Strong lights above need strong strokes below.' } },

  { g: 'What it means for flying' },
  { t: 'Can it hit my aircraft?', s: 'Height is the answer', labels: ['Sprite', 'Tendrils', 'Tropopause'],
    set: { mode: 'lights', ev: 'sprite', view: 'air' },
    b: `<p>Even the lowest tendrils of a sprite end at about <b>40 km</b>. You fly at 12. There is no known airliner accident caused by a sprite.</p>
<p><b>Jets</b> are different: they leave the <b>cloud top</b>. An aircraft just above it would be close to a lightning channel. SKYbrary mentions possible effects on electronics when flying directly over a storm, with limited evidence.</p>
<ul><li>Compare how far each light stays away from you.</li></ul>`,
    acts: [['ev:sprite', 'Sprite'], ['ev:starter', 'Blue starter'], ['ev:gjet', 'Gigantic jet'], ['view:air', 'From an airliner'], ['view:side', 'From the side']],
    x: 'After any lightning strike: check instruments, compass and radios, and have the aircraft inspected.',
    q: { q: 'Which light could come closest to an aircraft above a storm?', a: ['A blue starter or jet from the cloud top', 'An elve', 'A sprite', 'A halo'], c: 0, why: 'The others stay tens of kilometres higher.' } },
  { t: 'Why you do not fly over the top', s: 'The storm is the danger', labels: ['Blue starter', 'Airliner', 'Tropopause'],
    set: { mode: 'lights', ev: 'starter', view: 'side' },
    b: `<p>The real dangers sit in the cloud and close above it: <b>turbulence</b>, hail thrown out of the top, icing and ordinary lightning. Towers can grow faster than you climb.</p>
<p>So go <b>around, by at least 20 NM</b>. If you must pass above, a common FAA rule asks for <b>1,000 ft for every 10 kt</b> of wind at the cloud top. Most airliners do not have that much height in hand.</p>
<ul><li>Here the top reaches about 16 km, 54,000 ft. FL370 is far below it.</li></ul>`,
    acts: [['view:side', 'From the side'], ['view:near', 'Close up'], ['view:air', 'From an airliner'], ['ev:starter', 'Blue starter'], ['ev:gjet', 'Gigantic jet']],
    x: 'Wind 60 kt at the top: pass at least 6,000 ft above it. And never fly under the anvil: hail.',
    q: { q: 'The wind at the cloud top is 50 kt. How much clearance does the rule ask for?', a: ['5,000 ft', '500 ft', '1,000 ft', '50,000 ft'], c: 0, why: '1,000 ft for every 10 kt gives 5,000 ft.' } },
  { t: 'The balloon of 1989', s: 'An odd accident', labels: ['Sprite', 'Stratopause'],
    set: { mode: 'lights', ev: 'gjet', view: 'near', sp: 'photo' },
    b: `<p>In June 1989 a research balloon drifted at about <b>120,000 ft</b> over a thunderstorm in Texas. Suddenly it dropped its payload, without a command.</p>
<p>The investigators found traces of large currents in the electronics. They suspected a <b>discharge that rose from the storm</b>. One month later came the first picture of a sprite.</p>
<ul><li>Which kind of light it was remains unknown.</li><li>For balloons, rockets and very high aircraft, storms matter even far above the cloud.</li></ul>`,
    acts: [['ev:gjet', 'Gigantic jet'], ['ev:jet', 'Blue jet'], ['ev:sprite', 'Sprite'], ['view:side', 'From the side']],
    x: '120,000 ft are about 37 km: above any cloud, but within reach of a blue jet.',
    q: { q: 'At about 37 km, which light could have reached the balloon?', a: ['A blue jet or gigantic jet', 'Only an elve', 'Only a halo', 'None, all end at the cloud top'], c: 0, why: 'Jets pass this height, elves and halos stay far above it.' } },
  { t: 'Name the light', s: 'Your turn', labels: ['Sprite', 'Blue jet'],
    set: { mode: 'lights', ev: 'sprite', view: 'side' },
    b: `<p>Three questions are enough. <b>Where does it start?</b> Cloud top or free above. <b>What colour?</b> Blue low, red high. <b>What shape?</b> Channels, a cone, a disc or a ring.</p>
<p>Go through all six once more. Then test yourself in <b>Identify</b>.</p>
<ul><li>How often? Seen from a satellite: about 3 elves, but only 1 sprite every 2 minutes, worldwide. A gigantic jet came about every 100 minutes.</li></ul>`,
    acts: [['ev:sprite', 'Sprite'], ['ev:halo', 'Halo'], ['ev:elve', 'Elve'], ['ev:starter', 'Blue starter'], ['ev:jet', 'Blue jet'], ['ev:gjet', 'Gigantic jet'], ['tab:identify', 'Start the test']],
    x: 'Remember one sentence: the light above is harmless for you, the storm below is not.',
    q: { q: 'A red ring runs outwards at about 90 km and is gone after 1 ms. What was it?', a: ['An elve', 'A sprite', 'A blue jet', 'The 22° halo'], c: 0, why: 'Only an elve is a ring that runs outwards.' } },
];
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'sprites', open: openLesson, act, isActive }); }
function openLesson(k) { const s = LESSONS.filter(l => l.t)[k].set; Object.assign(S, DEF); for (const n in DEF) if (s[n] !== undefined) S[n] = s[n]; neuT(); setMode(s.mode, s.view); }
function neuT() { S.t = 0; S.hold = false; S.wait = 0; S.play = true; }
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { if (viewsOf().some(x => x[0] === v)) go(v); }
  else if (k === 'ev') { S.ev = v; neu(); if (S.mode !== 'lights') setMode('lights', 'side'); else go(S.view, stormOf() !== act.st); }
  else if (k === 'sp') { S.sp = v; neu(); }
  else if (k === 'stroke') { S.M = STROKES[v][2]; S.pol = STROKES[v][3]; neu(); } else if (k === 'M') { S.M = +v; S.pol = '+'; neu(); }
  else if (k === 'D') { S.D = +v; go(S.view, true); } else if (k === 'ho') { S.ho = v; go(S.view === 'chase' && v !== 'air' ? 'see' : S.view, true); } else if (k === 'sky') S.sky = v;
  act.st = stormOf(); syncUi();
}
function isActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'view') return S.view === v; if (k === 'ev') return S.mode === 'lights' && S.ev === v; if (k === 'sp') return S.sp === v; if (k === 'stroke') return S.M === STROKES[v][2] && S.pol === STROKES[v][3];
  if (k === 'M') return S.M === +v && S.pol === '+'; if (k === 'D') return S.D === +v; if (k === 'ho' || k === 'sky') return S[k] === v; return false;
}
