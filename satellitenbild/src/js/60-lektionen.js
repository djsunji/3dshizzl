// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Bild, Wetterlage, Zeit und Ansicht ein (Rest = DEF),
// «spot» sucht eine Wolke dieser Art. Inhalt nach EASA-Lernzielen 050 10 01 03 (Satellitenbilder) und 050 10 01 04 (Radar am Boden).
// Zahlen aus dem Modell stehen als <span data-v="…"> im Text und werden in lesAfter gefüllt.
const LESSONS = [
  { g: 'The satellites' },
  { t: 'Standing still over the equator', s: 'Geostationary orbit',
    set: { mode: 'orbit', sat: 'geo', view: 'space' },
    b: `<p>Meteosat circles the Earth once a day, at <b>35,786 km</b> above the equator. The Earth turns at the same rate, so the satellite stays over <b>0° longitude</b>.</p>
<p>It always sees the same third of the globe. That is why its pictures can be played as a <b>loop</b>.</p>
<ul><li>The green line is the scan. A full picture takes <b>10 minutes</b>.</li><li>A second satellite scans only Europe and northern Africa, every <b>2.5 minutes</b>.</li><li>The orange line on the globe is the horizon as seen from the satellite. The poles are out of sight.</li></ul>`,
    acts: [['view:space', 'True distance'], ['view:sat', 'From the satellite'], ['view:earth', 'What it sees']],
    x: 'Geostationary: about 36,000 km above the equator, period one sidereal day, same view all the time, images every few minutes. Weak point: high latitudes are seen at a flat angle, the poles not at all.',
    q: { q: 'Why can a geostationary satellite show the movement of clouds so well?', a: ['It takes pictures of the same area every few minutes', 'It flies low over the clouds', 'It passes over both poles', 'It follows the weather systems'], c: 0, why: 'It stays over the same point of the equator, so picture after picture shows the same area.' } },
  { t: 'Pole to pole in 101 minutes', s: 'Polar orbit',
    set: { mode: 'orbit', sat: 'pol', view: 'space' },
    b: `<p>Metop flies only <b>817 km</b> high and crosses close to both poles. One orbit takes about <b>101 minutes</b>.</p>
<p>The Earth turns below, so each strip lies further west than the last. The coloured band is the area scanned, about 2,900 km wide.</p>
<ul><li>Green: scanned in daylight. Blue: scanned at night.</li><li>From close up the picture is sharp, also at high latitudes.</li><li>One place is seen only a few times a day, so there is no smooth loop.</li></ul>`,
    acts: [['view:space', 'Whole orbit'], ['view:sat', 'Close to Metop'], ['sat:geo', 'Compare Meteosat'], ['sat:pol', 'Back to Metop']],
    x: 'Polar orbiting: about 800 to 900 km high, period roughly 100 minutes, sun-synchronous (same local time on each pass). High resolution and good polar coverage, but only a few passes a day.',
    q: { q: 'Which advantage does a polar orbiting satellite have over a geostationary one?', a: ['Better resolution, also at high latitudes', 'A new picture of the same area every 5 minutes', 'It sees a third of the Earth at once', 'It stays over the same point'], c: 0, why: 'It flies about 40 times lower and passes directly over high latitudes.' } },
  { t: 'Pixels stretch towards the pole', s: 'Resolution and parallax',
    set: { mode: 'orbit', sat: 'geo', view: 'pixel', lat: 47, band: 2 },
    b: `<p>Meteosat looks straight down only at the equator. Further north it looks at a slant, so each pixel covers <b>more ground</b>. The yellow net on the globe has equal steps as seen from the satellite.</p>
<p>The slant also shifts high clouds <b>away</b> from the satellite. This is <b>parallax</b>.</p>
<ul><li>At <span data-v="lat"></span>N a 2 km pixel is <b><span data-v="px"></span></b> long.</li><li>A cloud top at 40,000 ft appears <b><span data-v="par"></span></b> too far north.</li><li>Move the latitude slider in the <b>Orbits</b> tab.</li></ul>`,
    acts: [['lat:0', 'Equator'], ['lat:47', 'Zürich'], ['lat:60', 'Oslo'], ['lat:70', 'North Cape']],
    x: 'The resolution of geostationary images gets worse with latitude. In Europe high tops appear shifted to the north, away from the point below the satellite.',
    q: { q: 'A storm top at 40,000 ft over central Europe is seen by Meteosat at 0°. Where does it appear in the uncorrected image?', a: ['Slightly too far north', 'Slightly too far south', 'Exactly in the right place', 'On the equator'], c: 0, why: 'The satellite looks from the south at a slant. The line of sight past the high top reaches the ground further north.' } },

  { g: 'The images' },
  { t: 'Visible: how bright is the cloud?', s: 'VIS, reflected sunlight',
    set: { mode: 'wx', scn: 'front', t: 6, ch: 'vis', view: 'image' },
    b: `<p>The visible channel works like a black and white photo. It shows <b>reflected sunlight</b>.</p>
<p><b>Thick</b> clouds are bright, thin ones are grey and let the ground shine through. Water is almost black.</p>
<ul><li>Low sun gives shadows, and they show the relief of the tops.</li><li>Drag the time bar to the evening: the image goes dark from the east.</li><li>Switch to the clouds and compare.</li></ul>`,
    acts: [['view:image', 'VIS image'], ['view:all', 'Clouds in 3D'], ['hour:6', 'Noon'], ['hour:11', 'Evening']],
    x: 'VIS: brightness = reflected sunlight. White means thick cloud (or snow), whatever its height. Only useful in daylight.',
    q: { q: 'What does a very bright white area in a visible satellite image tell you?', a: ['A thick, highly reflecting cloud or snow', 'Always a very high cloud', 'Always a very cold cloud', 'Heavy precipitation'], c: 0, why: 'The visible image shows how much light is reflected. Fog, a cumulonimbus and fresh snow can all be equally white.' } },
  { t: 'Infrared: how cold is the top?', s: 'IR, emitted heat',
    set: { mode: 'wx', scn: 'front', t: 6, ch: 'ir', view: 'image' },
    b: `<p>Every surface emits heat. At 10.8 µm the satellite measures the <b>temperature</b> of the ground or of the cloud top.</p>
<p>The image is turned round so that clouds look like clouds: <b>cold is white, warm is dark</b>. In the troposphere cold means high.</p>
<ul><li>High tops of the fronts are white, low cloud is grey.</li><li>No sunlight is needed. Go to the evening: the picture stays.</li><li>In the coloured version the coldest tops stand out.</li></ul>`,
    acts: [['ch:ir', 'Infrared'], ['ch:irc', 'IR colour'], ['ch:vis', 'Visible'], ['hour:11', 'Evening']],
    x: 'IR: brightness = temperature. White = cold = high tops, dark = warm surface. Works by day and at night. Forecasters read the height of the top from it with a temperature profile.',
    q: { q: 'A cloud is bright white in the infrared image. What does this mean?', a: ['Its top is very cold and therefore high', 'It reflects much sunlight', 'It is made of water droplets', 'It has a low base'], c: 0, why: 'In the usual display cold surfaces are white. High cloud tops are cold.' } },
  { t: 'Two images, one answer', s: 'VIS and IR side by side',
    set: { mode: 'wx', scn: 'front', t: 6, ch: 'vis', ch2: 'ir', split: 0.5, view: 'image', cn: 0, hc: 'cut' },
    b: `<p>Left of the red line is the visible image, right of it the infrared. Move the divider. One image alone can mislead, both together tell you the cloud:</p>
<ul><li><b>White in both</b>: thick and high. Cumulonimbus or nimbostratus.</li><li><b>White in VIS, grey in IR</b>: thick and low. Stratus, fog.</li><li><b>Grey in VIS, white in IR</b>: thin and high. Cirrus.</li><li><b>Dark in both</b>: no cloud.</li></ul>
<p>The section shows why. The strips above it are what each sensor sees along the line.</p><canvas class="scr chart" id="lesCv" width="720" height="420" aria-label="Section from west to east through the clouds"></canvas>
<ul><li>Tap a cloud on the map and read the values.</li></ul>`,
    acts: [['split:0.15', 'Mostly IR'], ['split:0.85', 'Mostly VIS'], ['view:cut', 'Cut the clouds open'], ['view:stack', 'All sensors']],
    x: 'White/white: Cb, Ns. White/grey: low stratus or fog. Grey/white: cirrus. Learn this table, the exam asks it in many forms.',
    q: { q: 'A cloud is bright in VIS and dark grey in IR. Which cloud is it?', a: ['Stratus or fog', 'Cirrus', 'Cumulonimbus', 'Cirrostratus'], c: 0, why: 'Bright in the visible: thick. Dark grey in the infrared: warm top, so low.' } },
  { t: 'Water vapour: moist and dry air above', s: 'WV, 6.2 µm',
    set: { mode: 'wx', scn: 'front', t: 6, ch: 'wv', view: 'image' },
    b: `<p>At 6.2 µm water vapour itself emits heat. The satellite cannot look down to the ground. It sees the air above about <b>15,000 ft</b>.</p>
<p><b>White</b> is moist air or high cloud. <b>Dark</b> is dry air. You see the flow even where there is no cloud.</p>
<ul><li>Look for the dark band behind the cold front: dry air that has come down from the tropopause.</li><li>Low stratus and fog are invisible here.</li></ul>`,
    acts: [['ch:wv', 'Water vapour'], ['ch:ir', 'Infrared'], ['fronts:1', 'Show the fronts'], ['fronts:0', 'Hide the fronts']],
    x: 'WV: moisture in the middle and upper troposphere. White = moist, dark = dry. Sharp edges between dark and light often mark a jet stream.',
    q: { q: 'What does a dark area in a water vapour image show?', a: ['Dry air in the upper troposphere', 'Fog', 'Warm ground', 'Rain'], c: 0, why: 'With little vapour above, the radiation comes from lower and warmer layers, and warm is shown dark.' } },
  { t: 'Fog at night', s: 'When IR alone fails',
    set: { mode: 'wx', scn: 'high', t: 0, ch: 'ir', view: 'image', cn: -20 },
    b: `<p>It is 04:00 UTC in January. In the infrared image the ground and the fog are almost <b>equally cold</b>. The fog in the valleys disappears.</p>
<p>The night fog image combines three infrared channels. Small water droplets show up in <b>pale green</b>.</p>
<ul><li>Fog fills the Po valley, the Swiss plateau and the Danube.</li><li>After sunrise the mixture no longer works. Then use the visible image.</li></ul>`,
    acts: [['ch:ir', 'Infrared'], ['ch:fog', 'Night fog'], ['view:all', 'Clouds in 3D'], ['hour:0', '04:00 UTC'], ['hour:6', '10:00 UTC']],
    x: 'Fog and low stratus are hard to see in IR because the top has nearly the temperature of the ground. At night use a multi-channel fog product, by day the VIS image.',
    q: { q: 'Why is radiation fog difficult to see in a single infrared image at night?', a: ['Its top has almost the same temperature as the ground', 'It reflects no light', 'It is too thick', 'It moves too fast'], c: 0, why: 'IR shows temperature only. Without a temperature difference there is no contrast.' } },

  { g: 'Clouds from above' },
  { t: 'Layers or heaps?', s: 'Stratiform and cumuliform',
    set: { mode: 'wx', scn: 'front', t: 7, ch: 'vis', view: 'spot', spot: 'Cumulus', mark: true }, labels: [],
    b: `<p>Texture gives the cloud away. <b>Cumuliform</b> cloud is lumpy, with gaps and sharp edges. <b>Stratiform</b> cloud is smooth and covers a large area.</p>
<ul><li>Behind the cold front the air is unstable: single cells and rings of <b>cumulus</b> with showers.</li><li>In front of the warm front the air slides up slowly: a smooth sheet of <b>nimbostratus</b> and altostratus.</li></ul>`,
    acts: [['spot:Cumulus', 'Cumulus cells'], ['spot:Nimbostratus', 'Nimbostratus'], ['view:image', 'Same place in VIS'], ['view:spot', 'Same place in 3D']],
    x: 'Cumuliform: granular, cellular, sharp edges = unstable air, showers, turbulence. Stratiform: smooth, uniform = stable air, steady rain, icing in layers.',
    q: { q: 'Over the sea behind a cold front the image shows many small cells with clear centres. What does that mean?', a: ['Unstable cold air with showers', 'Stable air with stratus', 'Advection fog', 'A jet stream'], c: 0, why: 'Cold air is heated from below by the sea. Convection arranges itself in open cells with cumulus and showers.' } },
  { t: 'The anvil hides the core', s: 'Thunderstorms',
    set: { mode: 'wx', scn: 'storm', t: 5.5, ch: 'irc', ch2: '', view: 'image', spot: 'Cumulonimbus', mark: true },
    b: `<p>A mature cumulonimbus carries a large <b>anvil</b> of ice. From above you see the anvil, not the storm below it.</p>
<p>The anvil drifts downwind, here to the east. The sharp edge and the <b>coldest spot</b> lie on the upwind side, near the updraught.</p>
<ul><li>Compare with the radar: the rain core is far smaller than the white shield.</li><li>Play the time bar and watch the shields grow within an hour or two.</li></ul>`,
    acts: [['ch:irc', 'IR colour'], ['ch:rad', 'Radar'], ['ch:vis', 'Visible'], ['view:spot', 'Storm in 3D']],
    x: 'Cb in satellite images: white in VIS and IR, sharp edge upwind, fuzzy anvil downwind. A growing, colder top means a strengthening storm. Avoid the anvil side too: hail and turbulence are found below it.',
    q: { q: 'Where is the most active part of a cumulonimbus in an infrared image with an anvil drifting east?', a: ['Near the sharp western edge with the coldest top', 'At the fuzzy eastern end', 'Evenly under the whole anvil', 'Outside the cloud'], c: 0, why: 'The wind carries the ice away from the updraught. The core stays at the upwind edge, where the top is coldest.' } },
  { t: 'Fog or snow?', s: 'Two white things in VIS',
    set: { mode: 'wx', scn: 'high', t: 7, ch: 'vis', view: 'image' },
    b: `<p>Late morning in January. The Alps are white with <b>snow</b>, the lowlands with <b>fog</b>. Both reflect sunlight equally well.</p>
<ul><li><b>Snow</b> does not move. Dark, forked valleys run through it like the veins of a leaf.</li><li><b>Fog</b> is smooth and fills the valleys. Its edge follows the height of the terrain.</li><li>Play the loop: the fog shrinks from the edges, the snow stays.</li></ul>`,
    acts: [['view:image', 'VIS image'], ['view:alps', 'The Alps in 3D'], ['hour:7', '11:00 UTC'], ['hour:12', '16:00 UTC']],
    x: 'Snow and fog are both white in VIS. Snow is stationary and shows the valley pattern, fog fills the valleys and changes with time.',
    q: { q: 'How do you tell snow on mountains from fog in a loop of visible images?', a: ['Snow keeps its place and shape', 'Snow is darker than the sea', 'Snow moves with the wind', 'Snow is visible only at night'], c: 0, why: 'Snow cover does not change within hours. Fog and low stratus thin out, spread or drift.' } },
  { t: 'Thin cirrus looks solid', s: 'A trap in IR',
    set: { mode: 'wx', scn: 'high', t: 10, ch: 'ir', view: 'image', spot: 'Cirrus', mark: true },
    b: `<p>The marker is on <b>cirrus</b>. In the infrared image it is bright and looks like serious weather. In the visible image the ground shines through.</p>
<ul><li>Cirrus that is only half opaque mixes its own cold with the heat from below. It looks <b>warmer</b> than it is, so its height is read too low.</li><li>No rain falls from it: the radar shows nothing.</li></ul>`,
    acts: [['ch:ir', 'Infrared'], ['ch:vis', 'Visible'], ['ch:rad', 'Radar'], ['view:spot', 'In 3D']],
    x: 'Never judge a cloud from one channel. Thin cirrus: white or light grey in IR, faint in VIS, no radar echo.',
    q: { q: 'A band is bright in IR, hardly visible in VIS and has no radar echo. What is it?', a: ['Cirrus', 'Nimbostratus', 'Cumulonimbus', 'Fog'], c: 0, why: 'Cold but thin, and without precipitation: ice cloud at high level.' } },

  { g: 'Fronts and jet streams' },
  { t: 'The cold front band', s: 'A long arc behind the warm air',
    set: { mode: 'wx', scn: 'front', t: 7, ch: 'ir', fronts: true, view: 'image', cn: -120 }, 
    b: `<p>A cold front is a long, narrow, <b>curved band</b> of cloud that trails from the low towards the south-west. The blue line is the front on the ground.</p>
<p>Inside the band thicker, whiter spots mark embedded <b>cumulonimbus</b>. Behind it the sky clears quickly, then come the cells of the cold air.</p>
<ul><li>Hide the front and find it again from the cloud alone.</li><li>Swap to the radar: a thin red line lies along the front.</li></ul>`,
    acts: [['fronts:1', 'Show the fronts'], ['fronts:0', 'Hide the fronts'], ['ch:ir', 'Infrared'], ['ch:rad', 'Radar']],
    x: 'Active cold front: well defined, often curved cloud band, bright in VIS and IR, sharp rear edge. Weak front: broken band, mostly low cloud, grey in IR.',
    q: { q: 'What does an active cold front look like in a satellite image?', a: ['A long, curved, bright band with cellular cloud behind it', 'A round, cloud-free area', 'Isolated white dots', 'A uniform dark area'], c: 0, why: 'The rising warm air along the front forms a long band. Behind it unstable cold air gives open cells.' } },
  { t: 'Warm front and spiral', s: 'Shield, wedge and comma',
    set: { mode: 'wx', scn: 'front', t: 7, ch: 'ir', fronts: true, view: 'image' }, 
    b: `<p>Ahead of the <b>warm front</b> lies a wide <b>shield</b>: first cirrus, then altostratus, then nimbostratus at the front.</p>
<p>Where the cold front has caught up, the <b>occlusion</b> winds round the low. The spiral shows its centre.</p>
<ul><li>Between the two fronts is the warm sector with low cloud, dark grey in IR.</li><li>Cut the clouds open: the base sinks towards the warm front.</li></ul>`,
    acts: [['view:image', 'Image'], ['view:warm', 'Cut the warm front'], ['fronts:0', 'Hide the fronts'], ['fronts:1', 'Show the fronts']],
    x: 'Warm front: broad shield, smooth texture, leading edge of cirrus. Occlusion: cloud spiral (comma) into the centre of the low. A tight spiral means a mature or decaying low.',
    q: { q: 'A cloud band winds in a spiral around a point. What do you find at that point?', a: ['The centre of an occluded low', 'The centre of a high', 'The jet stream core', 'A warm sector'], c: 0, why: 'The occluded front wraps round the low. The spiral ends near its centre.' } },
  { t: 'Finding the jet stream', s: 'The sharp edge of the cirrus',
    set: { mode: 'wx', scn: 'high', t: 6, ch: 'ir', view: 'image' }, 
    b: `<p>In the north-west, cirrus lies along a <b>jet stream</b>. Its edge on the cold side is <b>sharp and straight</b>, sometimes slightly curved. On the warm side the cirrus frays.</p>
<ul><li>The jet axis runs close to the sharp edge, just on the cold side of it.</li><li>In the water vapour image a <b>dark band</b> of dry air lies right beside it.</li><li>Expect CAT near the sharp edge. Fine stripes <b>across</b> the flow, if you see them, are a further sign of turbulence.</li></ul>`,
    acts: [['ch:ir', 'Infrared'], ['ch:wv', 'Water vapour'], ['ch:vis', 'Visible'], ['view:jet', 'Along the edge in 3D']],
    x: 'Jet stream in satellite images: long cirrus band with a sharp edge towards the pole (cold side, northern hemisphere) and a dark dry band next to it in WV. Transverse bands in the cirrus are a sign of turbulence.',
    q: { q: 'Where does the jet axis lie relative to jet stream cirrus in the northern hemisphere?', a: ['Along its sharp poleward edge', 'In the middle of its frayed southern part', 'At right angles to the band', 'Far away on the warm side'], c: 0, why: 'The cirrus forms in the rising air on the warm side. It ends sharply near the axis, because the air on the cold side sinks and is dry.' } },

  { g: 'Radar on the ground' },
  { t: 'A beam that climbs step by step', s: 'How a weather radar scans',
    set: { mode: 'radar', rw: 'cells', el: 2.5, view: 'all', prod: 'ppi' },
    b: `<p>The radar sends short pulses and listens for the echo of <b>rain, snow and hail</b>. The travel time gives the distance, the strength gives the intensity.</p>
<p>The antenna turns at a fixed elevation, then tilts up and turns again. In Switzerland <b>20 elevations</b> take 5 minutes. The model has eight of them.</p>
<ul><li>The green sheet is one turn. The colours on it are what the beam hits.</li><li>The map below shows the same turn as a flat picture.</li><li>Cloud droplets are too small: <b>cloud and fog give no echo</b> here.</li></ul>`,
    acts: [['el:0.5', '0.5°'], ['el:2.5', '2.5°'], ['el:8.5', '8.5°'], ['prod:max', 'Maximum of all'], ['view:tower', 'At the antenna'], ['view:all', 'Overview']],
    x: 'A ground weather radar shows the position, movement and intensity of precipitation. It does not show cloud, fog, icing or clear air turbulence.',
    q: { q: 'What does a ground weather radar detect?', a: ['Precipitation', 'All clouds', 'Fog and low stratus', 'Clear air turbulence'], c: 0, why: 'Raindrops, hail and snow are large enough to send back a useful echo. Cloud droplets are far too small.' } },
  { t: 'From green to magenta', s: 'Reflectivity and rain rate',
    set: { mode: 'radar', rw: 'cells', prod: 'max', view: 'top', el: 0.5 },
    b: `<p>The strength of the echo is given in <b>dBZ</b>. The scale is logarithmic: 10 dBZ more means ten times more power.</p>
<ul><li><b>Green</b>, 20 to 30 dBZ: light rain, up to about 3 mm/h.</li><li><b>Yellow</b>, 30 to 40 dBZ: moderate, up to about 12 mm/h.</li><li><b>Red</b>, 40 to 50 dBZ: heavy, up to about 50 mm/h.</li><li><b>Magenta</b>, above 50 dBZ: very heavy, hail likely.</li></ul>
<p>Look at the <b>gradient</b> as well.</p>
<ul><li>Many colours packed close together mean a steep change: strong up- and downdraughts and severe turbulence.</li></ul>`,
    acts: [['view:top', 'From above'], ['view:all', 'In 3D'], ['rw:cells', 'Thunderstorms'], ['rw:strat', 'Steady rain']],
    x: 'Colour gradation with increasing intensity: green, yellow, red, magenta. Steep gradients and hooked or finger-shaped echoes: avoid by a wide margin. The colours of ground products vary, so always read the legend.',
    q: { q: 'In which order do radar colours show increasing precipitation intensity?', a: ['Green, yellow, red, magenta', 'Magenta, red, yellow, green', 'Yellow, green, magenta, red', 'Red, green, yellow, magenta'], c: 0, why: 'Green is light, yellow moderate, red strong, magenta very strong.' } },
  { t: 'The beam flies over the weather', s: 'Range and height of the beam',
    set: { mode: 'radar', rw: 'low', el: 0.5, view: 'side', prod: 'ppi', az: 25, spin: false, hc: 'rhi' },
    b: `<p>The Earth curves away below the beam. Even at 0.5° it gets higher and higher, and it widens by about 1.7 km per 100 km.</p>
<p>These snow showers reach only 7,000 ft. Near the radar they show well, far away the beam passes <b>over</b> them.</p>
<ul><li>At 50 km the centre of the 0.5° beam is at <b><span data-v="h50"></span></b>, at 120 km at <b><span data-v="h120"></span></b>.</li><li>The picture ends in a circle, but the snow does not.</li></ul><canvas class="scr chart" id="lesCv" width="720" height="400" aria-label="Section along the beam with terrain and precipitation"></canvas>`,
    acts: [['el:-0.2', '−0.2°'], ['el:0.5', '0.5°'], ['el:1.5', '1.5°'], ['el:2.5', '2.5°']],
    x: 'The further from the radar, the higher and wider the beam. Shallow snow, drizzle and the lower part of storms can be missed at long range.',
    q: { q: 'Why does a radar underestimate shallow snow showers at 150 km?', a: ['The beam passes above them', 'Snow absorbs all energy', 'The pulses are too fast', 'Snow moves too slowly'], c: 0, why: 'Because of the elevation angle and the curved Earth the beam is far above the ground at that range.' } },
  { t: 'Blind behind the mountains', s: 'Shielding and ground clutter',
    set: { mode: 'radar', rw: 'cells', el: 0.5, view: 'south', prod: 'ppi', az: 160, spin: false, hc: 'rhi' },
    b: `<p>To the south the Alps stop the low beams. In the <b>dark sectors</b> the radar sees nothing at this elevation, although it may rain there.</p>
<p>Mountains also send back strong echoes that look like rain. This is <b>ground clutter</b>. It does not move, and filters remove most of it.</p>
<ul><li>Raise the beam: the shadow shrinks, but the beam is then high above the valleys.</li><li>Switch the filter off to see the raw picture.</li></ul><canvas class="scr chart" id="lesCv" width="720" height="400" aria-label="Section along the beam with terrain and precipitation"></canvas>`,
    acts: [['el:0.5', '0.5°'], ['el:4.5', '4.5°'], ['clut:1', 'Filter off'], ['clut:0', 'Filter on']],
    x: 'Errors of ground radar: shielding by terrain, ground clutter, attenuation behind heavy rain, beam above the weather at long range. No echo does not prove that there is no weather.',
    q: { q: 'A mountain valley shows no radar echo. What can you conclude?', a: ['Nothing for certain, the beam may be blocked', 'It is certainly dry', 'The radar has failed', 'There is fog in the valley'], c: 0, why: 'Behind mountains the low beams are blocked. Rain in the valley can stay hidden.' } },
  { t: 'The bright band', s: 'Melting snow looks like heavy rain',
    set: { mode: 'radar', rw: 'strat', el: 2.5, view: 'band', prod: 'ppi', az: 20, spin: false, hc: 'rhi' },
    b: `<p>Steady rain starts as snow. At about <b>6,500 ft</b> the flakes melt. A wet flake is large like snow and reflects like water, so the echo jumps up.</p>
<p>In the section this is a thin strong layer, the <b>bright band</b>. On the map it appears as a <b>ring</b> where the beam crosses it.</p>
<ul><li>The rain at the ground is no heavier there.</li><li>For you the band marks the <b>0 °C level</b>: icing in cloud lies just above.</li></ul><canvas class="scr chart" id="lesCv" width="720" height="400" aria-label="Section along the beam with terrain and precipitation"></canvas>`,
    acts: [['el:1.5', '1.5°'], ['el:2.5', '2.5°'], ['el:4.5', '4.5°'], ['view:top', 'Ring on the map'], ['view:band', 'Section in 3D']],
    x: 'Bright band: high reflectivity just below the freezing level, caused by melting snow. It makes the rain look too heavy.',
    q: { q: 'What causes the bright band in a radar picture?', a: ['Snowflakes melting just below the 0 °C level', 'Hail in a thunderstorm', 'Echoes from mountains', 'Sunlight on the cloud top'], c: 0, why: 'Melting flakes have a water film but are still large. They reflect much more than dry snow or small raindrops.' } },
  { t: 'Echoes without rain', s: 'Anomalous propagation',
    set: { mode: 'radar', rw: 'clear', el: 0.5, ducts: true, view: 'top', prod: 'ppi', az: 330, spin: false },
    b: `<p>A clear, calm night with a strong <b>inversion</b>. No drop falls, yet the radar shows echoes over the lowlands.</p>
<p>The inversion bends the lowest beam down until it hits the ground. This is <b>anomalous propagation</b>.</p>
<ul><li>The echoes are patchy, do not move with the wind, and vanish at higher elevations.</li><li>The satellite image shows no cloud there. That settles it.</li></ul>`,
    acts: [['ducts:1', 'Inversion'], ['ducts:0', 'Normal air'], ['el:0.5', '0.5°'], ['el:1.5', '1.5°'], ['view:side', 'From the side'], ['view:top', 'Map']],
    x: 'Under an inversion the radar beam is bent down more than normal and returns false echoes from the ground. Check with the satellite image, METARs and the loop.',
    q: { q: 'On a clear night with a strong inversion the radar shows stationary echoes. What is the most likely cause?', a: ['Anomalous propagation', 'Embedded thunderstorms', 'A cold front', 'Freezing rain'], c: 0, why: 'The beam is bent down to the ground by the inversion and the ground sends the echo.' } },

  { g: 'In the briefing' },
  { t: 'Satellite and radar together', s: 'Each fills the gaps of the other',
    set: { mode: 'wx', scn: 'storm', t: 5.5, ch: 'ir', ch2: 'rad', split: 0.5, view: 'image', cn: -100, hc: 'cut' },
    b: `<p>Left the infrared image, right the radar. Move the divider over a storm.</p>
<ul><li>The <b>satellite</b> shows all clouds, also over the sea and behind mountains, but not what falls out of them.</li><li>The <b>radar</b> shows where it really rains, but only within range. The hatched area has no radar.</li><li>High cloud without echo: often harmless cirrus. Echo below a cold top: thunderstorm.</li></ul>
<ul><li>Fog over the North Sea is missing in both. You need the visible image or a METAR.</li></ul><canvas class="scr chart" id="lesCv" width="720" height="420" aria-label="Section from west to east through the clouds"></canvas>`,
    acts: [['split:0.2', 'More radar'], ['split:0.8', 'More satellite'], ['view:stack', 'All sensors'], ['spot:Fog', 'Sea fog']],
    x: 'Main uses in the briefing: location and type of cloud, fronts, jet streams, thunderstorms, fog areas, areas without observations such as oceans. Combine with radar, METAR and SIGWX.',
    q: { q: 'What can a satellite image show that a ground radar cannot?', a: ['Clouds without precipitation over the ocean', 'Rain rate in mm/h', 'Hail inside a storm', 'The height of the melting layer'], c: 0, why: 'Satellites see all clouds over a whole third of the Earth. The radar needs precipitation and ends after about 250 km.' } },
  { t: 'Old pictures, moving weather', s: 'Play the loop, then look ahead',
    set: { mode: 'wx', scn: 'front', t: 4, ch: 'ir', fronts: true, view: 'image', play: true, mark: false },
    b: `<p>Every image is <b>already old</b> when you see it. Check the time first, it is in <b>UTC</b>.</p>
<p>Play the loop. The front moves east at a steady <b>26 kt</b>. From two pictures you can estimate when it reaches your aerodrome.</p>
<ul><li>In 3 hours it covers <b>78 NM</b>.</li><li>This works for fronts. Thunderstorms grow and die within one or two hours, so a picture from 30 minutes ago can miss a new one.</li></ul>`,
    acts: [['t:0', 'Start'], ['t:4', '4 h later'], ['t:8', '8 h later'], ['t:12', '12 h later']],
    x: 'Read the time (UTC), the channel and the legend before you interpret an image. Extrapolate fronts for a few hours only, single thunderstorms for minutes.',
    q: { q: 'A front lies 100 NM west of your aerodrome in the 0900 UTC image and moves east at 25 kt. When does it arrive?', a: ['About 1300 UTC', 'About 1100 UTC', 'About 1000 UTC', 'About 1700 UTC'], c: 0, why: '100 NM at 25 kt takes 4 hours: 0900 + 4 h = 1300 UTC.' } },
];

/* ---------- Zahlen im Text ---------- */
let LES = null;
const lessonItems = LESSONS.filter(l => !l.g);
function openLesson(k) {
  const s = lessonItems[k].set; if (S.quiz) quizOff(); Object.assign(S, DEF, { t: 5 }); for (const q of Object.keys(s)) if (q in DEF) S[q] = s[q];
  refresh(); if (s.spot) spot(s.spot); buildViews(); go(s.view); syncUi(); lesAfter();
}
function lesAfter() {
  const o = {}, g = WX.geoView(S.lat, 0, 2); o.lat = S.lat + '°'; o.px = g.along.toFixed(1) + ' km'; o.par = Math.round(WX.parallax(12.2, S.lat, 0)) + ' km';
  o.h50 = ftK(WX.beamH(50, 0.5, H0)); o.h120 = ftK(WX.beamH(120, 0.5, H0));
  const c = $('#lesCv'); if (c && S.hc) { const k = [S.scn, S.t.toFixed(1), S.cn, S.px, S.mark, S.az, S.el, S.rw, S.ducts, isDark(), !!AH, !!HG].join(); if (c._k !== k) { c._k = k; if (S.hc === 'cut' && S.mode === 'wx') drawCutCv(c); else if (S.mode === 'radar') drawRHI(c); } }
  $$('#lessons [data-v]').forEach(e => { const v = o[e.dataset.v]; if (v !== undefined && e.textContent !== v) e.textContent = v; });
}
const NUM = ['t', 'split', 'el', 'lat', 'band', 'cn', 'az'], BOOL = ['fronts', 'clut', 'ducts', 'spin', 'cut', 'mark'];
const HOUR = c => c === 'hour' ? 't' : c;
function act(code) {
  const i = code.indexOf(':'), k0 = code.slice(0, i), v = code.slice(i + 1), k = HOUR(k0);
  if (k === 'view') { go(v); syncUi(); return; } if (k === 'tab') { Rahmen.show(v); return; } if (k === 'spot') { spot(v); if (S.view !== 'image') go('spot'); else changed(); syncUi(); return; }
  if (k === 't') { S.t = +v; if (k0 === 'hour') S.play = false; else S.play = S.t < 11.9; } else S[k] = NUM.includes(k) ? +v : BOOL.includes(k) ? v === '1' : v;
  if (k === 'ch') { if (S.mode === 'wx' && S.view !== 'image') go('image'); if (S.ch2 === S.ch) S.ch2 = ''; }
  if (k === 'fronts' && S.view !== 'image' && S.view !== 'all') go('image');
  if (k === 'el') S.prod = 'ppi'; if (k === 'sat') go('space'); if (k === 'rw' || k === 'prod' || k === 'clut' || k === 'ducts' || k === 'el') refresh(); else if (k === 'lat') { refresh(); go('pixel'); } else refresh();
  syncUi();
}
function isActive(code) {
  const i = code.indexOf(':'), k = HOUR(code.slice(0, i)), v = code.slice(i + 1); if (k === 'spot') return S.mark && SPOT === v && Math.abs(S.px - SPAT[0]) < 1; if (k === 't') return Math.abs(S.t - v) < 0.05;
  if (k === 'el' && S.prod === 'max') return false; return BOOL.includes(k) ? S[k] === (v === '1') : String(S[k]) === v;
}
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'satellitenbild', open: openLesson, act, isActive, after: () => lesAfter() }); }
