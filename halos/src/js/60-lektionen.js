// Lektionen: Watch · Try it · Exam tip · Question. «set» stellt Reiter, Erscheinung, Sonne und Ansicht ein (alles andere fällt auf DEF zurück).
// Zusatzwissen zu 050 (Wolken, Niederschlag, Vereisung); Winkel und Beschreibungen nach dem Wolkenatlas der WMO, die Glorie als Zeichen für flüssiges Wasser nach NASA.
const LESSONS = [
  { g: 'What the light tells you' },
  { t: 'Rings and bows name the cloud', s: 'Ice or liquid water?', labels: ['22° halo', 'Sun'],
    set: { mode: 'sky', p: 'halo', view: 'see' },
    b: `<p>Rings, bows and bright spots are sunlight that <b>ice crystals or water drops</b> send to your eye. Each shape belongs to one kind of particle.</p>
<p><b>Ice</b> makes halos: sharp rings and spots about 22° from the sun. <b>Water</b> makes coronas, rainbows, fogbows and glories.</p>
<ul><li>So one look out of the window tells you what a cloud is made of.</li><li>Drag the picture to look around.</li></ul>`,
    acts: [['p:halo', '22° halo · ice'], ['p:corona', 'Corona · water'], ['p:rainbow', 'Rainbow · water'], ['p:glory', 'Glory · water']],
    x: 'Most of this model is extra knowledge. For the exam, keep one link: halo means ice crystals and cirrostratus.',
    q: { q: 'What do you learn from a halo or a glory?', a: ['Whether the cloud consists of ice or of liquid drops', 'How fast the cloud moves', 'The exact cloud base', 'The wind at cruising level'], c: 0, why: 'Halos need ice crystals, a glory needs liquid droplets.' } },
  { t: 'Towards the sun or away from it', s: 'Where to look', labels: ['Rainbow', 'Your eye', 'Opposite the sun'],
    set: { mode: 'sky', p: 'rainbow', view: 'geo', el: 20 },
    b: `<p>Halos and coronas stand <b>around the sun</b>. Rainbows, fogbows and glories stand on the other side, around the <b>point opposite the sun</b>. That is where the shadow of your head falls.</p>
<p>The yellow lines are sunlight, the red lines are the light that reaches <b>your eye</b>. All drops on this cone send you the same angle.</p>
<ul><li>Someone beside you sees a rainbow from other drops.</li><li>You can never fly to a rainbow. It moves with you.</li></ul>`,
    acts: [['p:rainbow', 'Rainbow'], ['p:halo', '22° halo'], ['p:glory', 'Glory'], ['view:geo', 'From outside'], ['view:see', 'Through your eyes']],
    x: 'Sun behind you: rainbow, fogbow, glory. Sun in front of you: halo, sun dogs, corona.',
    q: { q: 'Where is the centre of a rainbow?', a: ['Opposite the sun, at the shadow of your head', 'At the sun', 'At the zenith', 'At the nearest shower'], c: 0, why: 'The bow is a circle around the point opposite the sun.' } },
  { t: 'Measure with your hand', s: 'Angles instead of metres', labels: ['22° halo', 'Sun'],
    set: { mode: 'sky', p: 'halo', view: 'see', el: 34 },
    b: `<p>These lights have no size in metres, only an <b>angle</b>. Stretch out your arm: the spread hand from thumb to little finger covers about <b>20°</b>, a fist about 10°.</p>
<p>Cover the sun with your thumb. If the little finger almost touches the ring, it is the <b>22° halo</b>. A corona is much smaller, only a few degrees.</p>
<ul><li><b>Never look straight at the sun.</b> Always cover it.</li></ul>`,
    acts: [['p:halo', 'Halo · 22°'], ['p:corona', 'Corona · few degrees'], ['view:geo', 'From outside'], ['view:see', 'Through your eyes']],
    x: 'The radius settles it: 22° is a halo, a few degrees is a corona.',
    q: { q: 'A ring around the sun is as wide as your spread hand at arm’s length, measured from the sun to the ring. What is it?', a: ['The 22° halo', 'A corona', 'A glory', 'A rainbow'], c: 0, why: 'A spread hand covers about 20°.' } },

  { g: 'Ice crystals' },
  { t: 'Inside an ice crystal', s: 'Why 22°', labels: ['Ice crystal', 'To your eye'],
    set: { mode: 'lab', lab: 'halo' },
    b: `<p>Ice crystals have <b>six sides</b>. Light enters one side and leaves through the next but one. Together these two faces act like a prism of 60°.</p>
<p>Turn the crystal with the slider. The light is bent by <b>at least 22°</b>, never less. Over a wide range of positions it stays close to 22°.</p>
<ul><li>Many crystals at once: the light crowds at 22°, and inside the ring it stays darker.</li><li>Red is bent least, so the inner edge is red.</li></ul>`,
    acts: [['v:0.08', 'Steep'], ['v:0.364', 'Smallest angle'], ['v:0.85', 'Flat'], ['many:1', 'Many crystals'], ['many:0', 'One crystal']],
    x: 'Smallest deviation in ice: 22° through two sides, 46° through a side and an end face.',
    q: { q: 'Why is the sky inside the 22° halo a little darker?', a: ['The crystals cannot bend light by less than 22° through these faces', 'The cloud has a hole there', 'The sun heats the crystals', 'The eye is dazzled'], c: 0, why: 'Below the smallest deviation no light of this kind arrives.' } },
  { t: 'The 22° halo and the weather', s: 'Cirrostratus overhead', labels: ['22° halo', 'Sun'],
    set: { mode: 'sky', p: 'halo', view: 'see', el: 38 },
    b: `<p>Crystals tilted in every direction make a full <b>ring</b>. The cloud is almost always <b>cirrostratus</b>, a thin veil at high level.</p>
<p>If the veil <b>thickens and sinks</b>, a warm front may follow, with altostratus and then rain. The halo disappears when the cloud becomes too thick.</p>
<ul><li>A halo alone is no forecast. Check the chart and the TAF.</li><li>Around the moon it looks the same, mostly white.</li></ul>`,
    acts: [['el:20', 'Sun 20°'], ['el:38', 'Sun 38°'], ['el:55', 'Sun 55°'], ['view:geo', 'From outside'], ['view:see', 'Through your eyes']],
    x: 'Halo: cirrostratus, ice crystals, often ahead of a warm front. Altostratus shows no halo.',
    q: { q: 'Which cloud typically shows a halo?', a: ['Cirrostratus', 'Altostratus', 'Stratocumulus', 'Nimbostratus'], c: 0, why: 'It needs a thin, even layer of ice crystals.' } },
  { t: 'Sun dogs', s: 'Flat plates float level', labels: ['Sun dog', 'Sun'],
    set: { mode: 'sky', p: 'dogs', view: 'see', el: 18 },
    b: `<p>Flat, plate-like crystals fall like leaves, with the large face <b>level</b>. Then light is bent only sideways. Instead of a ring you see two <b>sun dogs</b>, left and right of the sun and at the same height.</p>
<p>With a low sun they sit on the 22° ring. The higher the sun, the <b>further out</b> they move.</p>
<ul><li>Change the height of the sun and watch the gap between ring and spots.</li><li>The model traces light through thousands of crystals, so the picture builds up.</li></ul>`,
    acts: [['el:8', 'Sun 8°'], ['el:18', 'Sun 18°'], ['el:35', 'Sun 35°'], ['el:48', 'Sun 48°'], ['view:geo', 'From outside'], ['view:see', 'Through your eyes']],
    x: 'Sun dogs: same height as the sun, about 22° beside it or a little more, red side towards the sun.',
    q: { q: 'What do you need for sun dogs?', a: ['Flat ice crystals that float level', 'Large raindrops', 'Dust', 'Small droplets of equal size'], c: 0, why: 'Level plates bend the light sideways, to the left and right of the sun.' } },
  { t: 'The arc overhead', s: 'Circumzenithal arc', labels: ['Circumzenithal arc', 'Sun'],
    set: { mode: 'sky', p: 'cza', view: 'see', el: 22 },
    b: `<p>High above the sun you may find a curved <b>smile in very pure colours</b>. Light enters the top of a level plate and leaves through a side.</p>
<p>It appears only when the sun is <b>lower than 32°</b>. With a higher sun the light cannot leave through the side and stays trapped in the crystal.</p>
<ul><li>It is best between 15° and 25°, often together with sun dogs.</li><li>Many people miss it because they do not look up.</li></ul>`,
    acts: [['el:15', 'Sun 15°'], ['el:22', 'Sun 22°'], ['el:30', 'Sun 30°'], ['el:38', 'Sun 38°'], ['p:cza', 'In the sky'], ['lab:cza', 'In the crystal']],
    x: 'Extra knowledge: circumzenithal arc only with the sun below 32°.',
    q: { q: 'The sun stands 45° high. Can you see a circumzenithal arc?', a: ['No, the sun must be lower than 32°', 'Yes, it is brightest then', 'Yes, but only from an aircraft', 'Only in rain'], c: 0, why: 'Above 32° the light is totally reflected inside the plate.' } },
  { t: 'Sun pillar', s: 'A thousand small mirrors', labels: ['Sun pillar', 'Sun'],
    set: { mode: 'sky', p: 'pillar', view: 'see', el: 5 },
    b: `<p>Plates that rock a little work like <b>small mirrors</b>. When the sun is low they stretch its image into a <b>pillar</b>.</p>
<p>Nothing is bent here, only reflected. So the pillar has the colour of the sun, without a rainbow.</p>
<ul><li>In very cold air crystals float close to the ground: <b>diamond dust</b>. Then street lamps get pillars too.</li><li>In a METAR diamond dust is <b>IC</b> (ice crystals).</li></ul>`,
    acts: [['el:3', 'Sun 3°'], ['el:5', 'Sun 5°'], ['el:12', 'Sun 12°'], ['view:geo', 'From outside'], ['view:see', 'Through your eyes']],
    x: 'Reflection gives white light or the colour of the sun. Refraction gives colours.',
    q: { q: 'Why does a sun pillar show no rainbow colours?', a: ['The light is only reflected, not refracted', 'The crystals are too cold', 'The sun is too bright', 'It consists of dust'], c: 0, why: 'A mirror treats all colours alike.' } },
  { t: 'Subsun', s: 'A mirror below your aircraft', labels: ['Subsun', 'Horizon'],
    set: { mode: 'sky', p: 'subsun', view: 'see', el: 28 },
    b: `<p>From the cockpit you may see a <b>bright white spot below the horizon</b>. It races along on the cloud beneath you. Level plates reflect the sun like a calm lake.</p>
<p>It lies exactly <b>as far below the horizon as the sun stands above it</b>.</p>
<ul><li>It proves that the top of the cloud is <b>ice</b>.</li><li>A lake or wet ground can shine in the same direction. Check that there is a cloud below.</li></ul>`,
    acts: [['el:15', 'Sun 15°'], ['el:28', 'Sun 28°'], ['el:45', 'Sun 45°'], ['view:geo', 'From outside'], ['view:see', 'Through your eyes'], ['lab:subsun', 'One crystal']],
    x: 'Extra knowledge: subsun below you means ice crystals, glory below you means liquid droplets.',
    q: { q: 'The sun is 30° above the horizon. Where is the subsun?', a: ['30° below the horizon, under the sun', '22° below the sun', 'Opposite the sun', '42° below the horizon'], c: 0, why: 'A level mirror sends the light back at the same angle.' } },

  { g: 'Water drops' },
  { t: 'Inside a raindrop', s: 'Why 42°', labels: ['Water drop', 'To your eye'],
    set: { mode: 'lab', lab: 'bow1' },
    b: `<p>Light enters the drop, is <b>reflected once</b> at the back and leaves again on the side of the sun. Water bends violet more than red, so the colours separate.</p>
<p>Move the slider: the angle grows to <b>42°</b> for red and then shrinks again. No ray leaves at a larger angle.</p>
<ul><li>Many rays: they crowd at the largest angle. This crowd is the rainbow.</li><li>Red leaves at 42°, violet at about 40°. So red is outside.</li></ul>`,
    acts: [['v:0.3', 'Near the centre'], ['v:0.866', 'Largest angle'], ['v:0.98', 'At the edge'], ['many:1', 'Many rays'], ['many:0', 'One ray']],
    x: 'Rainbow: refraction, one reflection, refraction. Radius 42°, red outside.',
    q: { q: 'What makes the bright bow at 42°?', a: ['Many rays leave the drop close to the largest angle', 'The drops glow', 'The drops are ice inside', 'The light goes straight through'], c: 0, why: 'Around the largest angle the direction hardly changes, so much light bundles there.' } },
  { t: 'Rainbow and the height of the sun', s: 'No bow at noon in summer', labels: ['Rainbow'],
    set: { mode: 'sky', p: 'rainbow', view: 'see', el: 20 },
    b: `<p>The centre of the bow lies as far <b>below</b> the horizon as the sun stands above it. So the top of the bow is at <b>42° minus the height of the sun</b>.</p>
<p>Low sun: a high, wide arch. With the sun above <b>42°</b> the whole bow is below the horizon, and from the ground you see nothing.</p>
<ul><li>That is why rainbows are a sight of the morning and the late afternoon.</li></ul>`,
    acts: [['el:8', 'Sun 8°'], ['el:20', 'Sun 20°'], ['el:32', 'Sun 32°'], ['el:45', 'Sun 45°'], ['view:geo', 'From outside'], ['view:see', 'Through your eyes']],
    x: 'Extra knowledge: top of the rainbow = 42° − height of the sun.',
    q: { q: 'The sun is 30° high. How high is the top of the rainbow?', a: ['12°', '42°', '30°', '72°'], c: 0, why: '42° − 30° = 12°.' } },
  { t: 'The second bow and the dark band', s: 'Two reflections', labels: ['Second bow', 'Rainbow', 'Dark band'],
    set: { mode: 'sky', p: 'rainbow', view: 'see', el: 10 },
    b: `<p>Some light is reflected <b>twice</b> in the drop. It makes a weaker, wider <b>second bow at 51°</b>. Its colours are <b>reversed</b>: red is inside.</p>
<p>Between the two bows the sky is darker, the <b>dark band</b>. The rain there sends no light of either bow to you.</p>
<ul><li>In the lab the smallest angle with two reflections is about 50°.</li></ul>`,
    acts: [['p:rainbow', 'In the sky'], ['lab:bow2', 'Two reflections'], ['lab:bow1', 'One reflection']],
    x: 'First bow 42°, red outside. Second bow 51°, red inside. Dark band between them.',
    q: { q: 'How do you recognise the second bow?', a: ['It is outside, weaker, and its colours are reversed', 'It is inside and brighter', 'It is white', 'It stands around the sun'], c: 0, why: 'The second reflection turns the order of the colours round.' } },
  { t: 'A rainbow shows you the shower', s: 'And from above a full circle', labels: ['Rainbow'],
    set: { mode: 'sky', p: 'rainbow', view: 'see', el: 24 },
    b: `<p>A rainbow says two things: there is <b>rain</b> opposite the sun, and the <b>sun reaches it</b> through a gap. That is typical of <b>showers</b>, not of a closed rain area.</p>
<p>In a westerly flow, a bow in the <b>west in the morning</b> means the shower is coming. In the <b>east in the evening</b> it has passed.</p>
<ul><li>From an aircraft the ground does not cut it off. You may see a <b>full circle</b>.</li><li>Showers can hide a Cb with gusts and hail. Keep clear.</li></ul>`,
    acts: [['view:see', 'From the ground'], ['view:air', 'From the air'], ['view:geo', 'From outside']],
    x: 'Showers with sunny gaps belong to unstable air: Cu congestus and Cb, good visibility outside the rain.',
    q: { q: 'In the morning you see a rainbow in the west, and the weather comes from the west. What do you expect?', a: ['A shower that comes towards you', 'A shower that has passed', 'Fog', 'A warm front within a day'], c: 0, why: 'The rain is in the west and moves east, towards you.' } },
  { t: 'Fogbow', s: 'The white rainbow', labels: ['Fogbow'],
    set: { mode: 'sky', p: 'fogbow', view: 'see', el: 20 },
    b: `<p>Fog droplets are about a hundred times smaller than raindrops. In such small drops the light spreads out, the colours overlap, and the bow becomes <b>broad and almost white</b>.</p>
<p>Change the droplets: the larger they are, the narrower and more colourful the bow becomes.</p>
<ul><li>A fogbow needs sun, so the fog is <b>thin</b> above you. It may be about to clear.</li><li>From above, the same bow lies on a cloud deck: a <b>cloudbow</b>.</li></ul>`,
    acts: [['r:7', '7 µm'], ['r:12', '12 µm'], ['r:50', '50 µm'], ['view:see', 'In the fog'], ['view:air', 'From the air']],
    x: 'Fog: visibility below 1,000 m. A fogbow shows liquid droplets, also in freezing fog.',
    q: { q: 'Why is a fogbow white?', a: ['The droplets are so small that the colours overlap', 'The fog is frozen', 'The sun is white in fog', 'There is only one reflection'], c: 0, why: 'Diffraction widens each colour more, the smaller the drop is.' } },
  { t: 'Corona', s: 'Light bends round small droplets', labels: ['Corona', 'Sun'],
    set: { mode: 'sky', p: 'corona', view: 'see', el: 38 },
    b: `<p>A <b>corona</b> is a bright disc close around the sun or moon with a <b>red-brown rim</b>, sometimes with more coloured rings. Light bends round small droplets, this is <b>diffraction</b>.</p>
<p><b>Small droplets give large rings</b>, large droplets give small rings.</p>
<ul><li>Typical in thin altocumulus and altostratus.</li><li>Neat rings mean droplets of equal size.</li></ul>`,
    acts: [['r:5', '5 µm'], ['r:8', '8 µm'], ['r:16', '16 µm'], ['p:corona', 'In the sky'], ['lab:corona', 'One droplet']],
    x: 'Corona: a few degrees, red outside. Halo: 22°, red inside.',
    q: { q: 'The corona around the moon grows larger. What happens in the cloud?', a: ['The droplets are smaller there', 'The droplets are larger there', 'The cloud freezes', 'The cloud comes closer'], c: 0, why: 'Smaller droplets bend light through larger angles.' } },
  { t: 'Halo or corona?', s: 'Two rings, two clouds', labels: ['22° halo', 'Corona', 'Sun'],
    set: { mode: 'sky', p: 'halo', view: 'see', el: 38 },
    b: `<p>Both stand around the sun or the moon. Two checks separate them: the <b>size</b> and the <b>order of colours</b>.</p>
<p><b>Halo</b>: large, 22°, red <b>inside</b>, ice. <b>Corona</b>: small, a few degrees, red <b>outside</b>, usually water droplets.</p>
<ul><li>Neither of them: look for the sun as if through ground glass. That is altostratus.</li></ul>`,
    acts: [['p:halo', '22° halo'], ['p:corona', 'Corona'], ['view:see', 'Through your eyes'], ['view:geo', 'From outside']],
    x: 'Large ring: cirrostratus. Small coloured disc: thin altocumulus or altostratus.',
    q: { q: 'A small disc with a red-brown rim surrounds the moon, about 3° in radius. What is it?', a: ['A corona in a thin water cloud', 'A 22° halo in cirrostratus', 'A glory', 'A fogbow'], c: 0, why: 'Small and red outside: corona.' } },

  { g: 'Above the clouds' },
  { t: 'Glory', s: 'Rings around your own shadow', labels: ['Glory', 'Shadow'],
    set: { mode: 'sky', p: 'glory', view: 'see', el: 42, h: 500 },
    b: `<p>Look down to the side away from the sun. On the cloud you see small coloured rings, the <b>glory</b>. Close to the cloud the aircraft’s <b>shadow</b> stands in it.</p>
<p>The centre is the shadow of <b>your own eye</b>. From the cockpit the rings surround the shadow of the nose, from row 30 the shadow of row 30.</p>
<ul><li>The rings keep their angle at any height above the cloud. The shadow shrinks.</li></ul>`,
    acts: [['h:200', '200 m above'], ['h:500', '500 m above'], ['h:2500', '2,500 m above'], ['view:geo', 'From outside'], ['view:see', 'Through your eyes']],
    x: 'Extra knowledge: a glory needs small liquid droplets of similar size.',
    q: { q: 'Where is the centre of the glory you see?', a: ['At the shadow of your own eye', 'Always at the shadow of the wings', 'At the sun', 'At the lowest point of the cloud'], c: 0, why: 'It surrounds the point exactly opposite the sun, seen from your eye.' } },
  { t: 'Why light comes straight back', s: 'A wave along the rim', labels: ['Surface wave', 'Rings', 'To your eye'],
    set: { mode: 'lab', lab: 'glory' },
    b: `<p>No simple ray returns exactly the way it came. At the <b>rim</b> of the droplet, light can travel a short way along the surface as a <b>surface wave</b>. This closes the gap of about 14°.</p>
<p>The waves from both sides of the droplet meet again and <b>interfere</b>. This makes the rings.</p>
<ul><li>Small droplets: large rings. Large droplets: small rings.</li><li>The droplet and the rings are drawn much larger than they are.</li></ul>`,
    acts: [['v:0.1', 'Small droplets'], ['v:0.42', 'Medium'], ['v:0.9', 'Large droplets'], ['p:glory', 'In the sky']],
    x: 'Extra knowledge. Remember only: smaller droplets, larger rings.',
    q: { q: 'Two clouds show a glory. In the second the rings are twice as wide. What about its droplets?', a: ['They are about half as large', 'They are twice as large', 'They are ice', 'They are raindrops'], c: 0, why: 'The angle of the rings is inversely proportional to the droplet size.' } },
  { t: 'Where the shadow goes', s: 'The sun is not a point', labels: ['Shadow', 'Glory'],
    set: { mode: 'sky', p: 'glory', view: 'see', el: 42, h: 150 },
    b: `<p>The sun is about <b>half a degree</b> wide. So every shadow has soft edges, and they grow with distance.</p>
<p>Behind a fuselage 4 m wide, the full shadow ends after about <b>430 m</b>. Higher up the aircraft becomes a grey smudge and finally disappears. <b>The glory stays.</b></p>
<ul><li>A sharp shadow means the cloud is close below you.</li></ul>`,
    acts: [['h:100', '100 m above'], ['h:400', '400 m above'], ['h:1200', '1,200 m above'], ['h:3000', '3,000 m above'], ['view:geo', 'From outside'], ['view:see', 'Through your eyes']],
    x: 'Extra knowledge: far above the cloud you see a glory without a shadow.',
    q: { q: 'You see a glory but no aircraft shadow. Why?', a: ['The cloud is far below, and the shadow has blurred away', 'The cloud is ice', 'The sun has set', 'The aircraft is too fast'], c: 0, why: 'The half shadow widens by about 9 m per 1,000 m of distance.' } },
  { t: 'Estimate the droplet size', s: 'The ring as a ruler', labels: ['Glory'],
    set: { mode: 'sky', p: 'glory', view: 'see', el: 42, h: 1200, r: 9 },
    b: `<p>The angle of the red ring gives the size of the droplets. Rule: <b>radius of the ring in degrees ≈ 18 divided by the droplet radius in µm</b>.</p>
<p>A ring of <b>2°</b> means droplets of about 9 µm. Satellites use the same effect to measure clouds.</p>
<ul><li>Mixed sizes blur the outer rings.</li><li>Droplets large enough for freezing drizzle, over 50 µm in diameter, make rings below 1°. A normal glory does not rule them out inside the cloud.</li></ul>`,
    acts: [['r:5', '5 µm'], ['r:9', '9 µm'], ['r:18', '18 µm']],
    x: 'Extra knowledge. Exam: many large supercooled drops mean clear ice and the most severe icing.',
    q: { q: 'The red ring has a radius of 3°. How large are the droplets?', a: ['About 6 µm in radius', 'About 18 µm', 'About 54 µm', 'About 1 mm'], c: 0, why: '18 ÷ 3 = 6 µm.' } },

  { g: 'What it means for your flight' },
  { t: 'Glory below zero: expect icing', s: 'Liquid water at −10 °C', labels: ['Glory', 'Shadow'],
    set: { mode: 'fly', view: 'eye', cld: 'cold', el: 42, t: 0 },
    b: `<p>A glory proves <b>liquid droplets</b> at the top of the cloud. If the temperature there is <b>below 0 °C</b>, they are <b>supercooled</b>. When you descend into the cloud, expect <b>icing</b>.</p>
<p>Watch the descent: the values change as soon as the aircraft enters the cloud.</p>
<ul><li>Prepare before you enter: anti-ice as your manual says, and a way out.</li><li>Same picture at +8 °C: no icing.</li></ul>`,
    acts: [['cld:cold', 'Water, −8 °C'], ['cld:warm', 'Water, +8 °C'], ['cld:ice', 'Ice, −43 °C'], ['view:eye', 'Look at the light'], ['view:chase', 'Behind the aircraft']],
    x: 'Airframe icing needs liquid water below 0 °C. The most severe icing is between 0 and −20 °C.',
    q: { q: 'You see a glory on the cloud top. The temperature there is −8 °C. What do you expect in the cloud?', a: ['Icing from supercooled droplets', 'No icing, because the cloud is ice', 'Hail', 'Dust'], c: 0, why: 'A glory means liquid water. Below 0 °C it freezes on the aircraft.' } },
  { t: 'Subsun: mostly ice', s: 'And the limits of these signs', labels: ['Subsun', 'Glory'],
    set: { mode: 'fly', view: 'eye', cld: 'ice', el: 28, t: 0 },
    b: `<p>A <b>subsun</b> or a halo below you shows <b>ice crystals</b>. Ice bounces off the airframe, so little airframe icing is likely at the top of this cloud.</p>
<p>But you only see the <b>uppermost layer</b>. Deeper down there can be liquid water. In thunderstorm anvils many ice crystals can also harm <b>engines and probes</b>.</p>
<ul><li>No glory is no proof of safety: at night or without sun you see nothing.</li><li>Temperature, forecast, PIREP and ice detector always come first.</li></ul>`,
    acts: [['cld:ice', 'Ice, −43 °C'], ['cld:cold', 'Water, −8 °C'], ['view:eye', 'Look at the light'], ['view:chase', 'Behind the aircraft'], ['view:cockpit', 'Straight ahead']],
    x: 'Ice crystal clouds: hardly any airframe icing, but risk for engines and pitot probes near a Cb.',
    q: { q: 'What does a subsun NOT tell you?', a: ['Whether there is liquid water deeper in the cloud', 'That the top consists of ice', 'That plates float level', 'That the sun shines on the cloud'], c: 0, why: 'The light comes only from the uppermost layer.' } },
  { t: 'Name that light', s: 'Your turn', labels: [],
    set: { mode: 'identify', view: 'see' },
    b: `<p>Look around and decide. Ask yourself:</p>
<ul><li><b>Where</b>: around the sun, or opposite?</li><li><b>How large</b>: a few degrees, 22° or 42°?</li><li><b>Red</b>: inside or outside?</li><li><b>Then</b>: ice or water?</li></ul>
<ul><li>The Identify tab counts your score.</li></ul>`,
    acts: [['tab:identify', 'Start the test']],
    x: 'Keep for the exam: halo, ice crystals, cirrostratus.',
    q: { q: 'Which pair shows ice crystals?', a: ['Halo and sun dogs', 'Corona and glory', 'Rainbow and fogbow', 'Glory and rainbow'], c: 0, why: 'All others are made by water drops.' } },
];
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'halos', open: openLesson, act, isActive }); }
function openLesson(k) { const s = LESSONS.filter(l => l.t)[k].set; Object.assign(S, DEF); const q = HA.P[s.p || S.p]; S.p = s.p || S.p; S.el = s.el || (s.mode === 'fly' ? 42 : q.el[0]); S.r = s.r || (q.r ? q.r[0] : 9); for (const n of ['h', 'cld', 'lab']) if (s[n] !== undefined) S[n] = s[n]; S.v = LABV0[S.lab]; S.t = s.t || 0; S.play = true; setMode(s.mode, s.view); }
// Von oben zeigt sich der Wolkenbogen erst bei hoher Sonne ganz auf der Wolke, im Nebel nur bei tiefer
function bogenSonne(v) { if (S.mode === 'sky' && S.p === 'fogbow') { if (v !== 'see' && S.el < 36) S.el = 46; else if (v === 'see' && S.el > 36) S.el = 20; } }
// Knöpfe: «p:Erscheinung» zeigt sie am Himmel, «lab:Versuch» im Labor, «el», «r», «h», «v», «many», «cld» stellen Werte
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'view') { bogenSonne(v); go(v); syncUi(); return; }
  if (k === 'p') { const q = HA.P[v], neu = S.p !== v; S.p = v; if (neu) { S.el = q.el[0]; if (q.r) S.r = q.r[0]; } if (S.mode !== 'sky') setMode('sky', 'see'); else go(viewsOf().some(a => a[0] === S.view) ? S.view : 'see', true); }
  else if (k === 'lab') { S.lab = v; S.v = LABV0[v]; S.many = false; if (S.mode !== 'lab') setMode('lab'); else go(S.view, true); } else if (k === 'cld') { S.cld = v; S.el = v === 'ice' ? 28 : 42; S.t = 0; S.play = true; if (S.mode !== 'fly') setMode('fly'); else go(S.view, true); }
  else if (k === 'many') S.many = v === '1'; else if (k === 'v') { S.v = +v; S.many = false; } else { S[k] = +v; if (S.mode === 'sky') go(S.view); } syncUi();
}
function isActive(c) { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'view') return S.view === v; if (k === 'p') return S.mode === 'sky' && S.p === v; if (k === 'lab') return S.mode === 'lab' && S.lab === v; if (k === 'cld') return S.cld === v; if (k === 'many') return S.many === (v === '1'); if (k === 'v') return !S.many && Math.abs(S.v - v) < 0.004; if (k === 'tab') return false; return S[k] === +v; }
