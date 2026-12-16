// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Teil, Wetterlage und Ansicht ein.
// Inhalt nach EASA-Lernzielen 050.02 (Temperatur: vertikale Verteilung, Inversionen, adiabatische Vorgänge), 050.03.03/050.03.04
// (Feuchte, Taupunkt), 050.04 (Stabilität, Labilität), 050.05/050.06 (Wolkenbildung und -arten, Föhn) und 050.09 (Gefahren).
const LESSONS = [
  { g: 'Temperature and height' },
  { t: 'Reading the model', s: 'The Alps, an air parcel and a diagram',
    set: { sit: 'foehn', view: 'all', t: 0 },
    b: `<p>The block is a cut through the Alps from south to north: <b>Ticino</b> on the left at 1,000 ft, the <b>Alpine crest</b> in the middle with a pass at 10,000 ft, <b>Zürich</b> and the Swiss Plateau on the right at 1,500 ft. Heights are drawn twice as high.</p>
<p>The wind blows from the south. The ball is an <b>air parcel</b>: a bubble of air that rises and sinks without mixing with the air around it.</p>
<ul><li>The board on the right is a <b>temperature–height diagram</b>: height goes up, temperature to the right. It stands at the same heights as the 3D view.</li><li>Black line: the <b>surrounding air</b> (environment). Orange: the parcel while it is unsaturated. Green: the parcel in cloud. Dashed blue: its dew point.</li><li>The ball is <b>red</b> when the parcel is warmer than the air around it and <b>blue</b> when it is colder.</li></ul>`,
    acts: [['t:0', 'Start'], ['t:8.6', 'Cloud base'], ['t:14.3', 'Crest'], ['t:25', 'Zürich']],
    x: 'Air parcel: an imagined bubble of air that exchanges no heat with its surroundings (adiabatic). Always compare it with the environment at the same height: warmer → it rises, colder → it sinks.',
    q: { q: 'A rising air parcel is warmer than the air around it at the same height. What does it do?', a: ['It keeps rising', 'It sinks back', 'It stops at that height', 'It mixes with the surroundings at once'], c: 0, why: 'Warmer air is less dense than the air around it, so it is pushed up (buoyancy) and keeps rising.' } },
  { t: 'The environmental lapse rate', s: 'How the real air cools with height',
    set: { sit: 'foehn', view: 'board', t: 0 },
    b: `<p>The <b>environmental lapse rate (ELR)</b> tells how the temperature of the surrounding air changes with height. It is measured, for example by a radiosonde, and changes from day to day and from place to place.</p>
<ul><li>ISA: <b>1.98 °C per 1000 ft</b> (6.5 °C/km) up to the tropopause at 36,090 ft; above it −56.5 °C.</li><li><b>Inversion</b>: the temperature increases with height. <b>Isothermal layer</b>: it stays the same.</li><li>On a hot afternoon the air near the ground can cool by more than 3 °C/1000 ft: a <b>superadiabatic</b> layer.</li></ul>
<p>Change the lapse rate and watch the black line on the board tilt.</p>`,
    acts: [['elr:1', 'ELR 1.0'], ['elr:1.98', 'ISA 1.98'], ['elr:3', 'ELR 3.0'], ['inv:inv', 'Add an inversion'], ['inv:off', 'No inversion']],
    x: 'ISA lapse rate 1.98 °C/1000 ft (about 2 °C). Inversion: temperature rises with height; isothermal: constant. The ELR is measured; the dry and saturated adiabatic lapse rates follow from physics.',
    q: { q: 'What is an inversion?', a: ['A layer in which the temperature increases with height', 'A layer in which the temperature falls by more than 3 °C/1000 ft', 'A layer with constant temperature', 'The level at which the temperature is 0 °C'], c: 0, why: 'In an inversion the normal decrease of temperature with height is inverted: it gets warmer higher up. A layer with constant temperature is called isothermal.' } },
  { t: 'Rising air cools: the DALR', s: 'Dry adiabatic lapse rate, 3 °C/1000 ft',
    set: { sit: 'dry', view: 'follow', t: 0 },
    b: `<p>When air rises, the pressure around it falls. The parcel <b>expands</b>, and the work of expanding uses some of its heat energy: it <b>cools</b>. No heat is added from outside or taken away: the change is <b>adiabatic</b>.</p>
<ul><li>Unsaturated air cools at the <b>dry adiabatic lapse rate (DALR): 3 °C per 1000 ft</b> (about 1 °C per 100 m).</li><li>Sinking air is compressed and warms at the same rate.</li><li>Here the air is so dry that it never reaches saturation. It crosses the Alps without cloud and arrives in Zürich 1.5 °C cooler than it left Ticino, only because Zürich is 500 ft higher.</li></ul>`,
    acts: [['t:0', 'Start'], ['t:14.3', 'At the crest'], ['t:26', 'In Zürich']],
    x: 'DALR = 3 °C/1000 ft (9.8 °C/km), the same when rising and when sinking. Adiabatic: the temperature changes only by expansion or compression, with no heat exchange.',
    q: { q: 'Unsaturated air at 15 °C rises from 2,000 ft to 6,000 ft. What is its temperature now?', a: ['3 °C', '7 °C', '9 °C', '11 °C'], c: 0, why: '4,000 ft × 3 °C/1000 ft = 12 °C cooler: 15 − 12 = 3 °C.' } },

  { g: 'Water vapour and cloud' },
  { t: 'Dew point and cloud base', s: 'Spread × 400 ft',
    set: { sit: 'foehn', view: 'all', t: 0 },
    b: `<p>The <b>dew point</b> is the temperature to which air must be cooled to become saturated. Temperature minus dew point is the <b>spread</b>.</p>
<ul><li>In a rising unsaturated parcel the dew point falls too, but only by about <b>0.5 °C/1000 ft</b>.</li><li>So the spread shrinks by about 2.5 °C per 1000 ft. When it is zero, water vapour condenses: the <b>condensation level</b>, the base of the cloud.</li><li>Rule of thumb: <b>cloud base above the ground ≈ spread × 400 ft</b>. Here (20 − 12) × 400 = 3,200 ft above Ticino: 4,200 ft.</li></ul>`,
    acts: [['Td0:16', 'Dew point 16 °C'], ['Td0:12', 'Dew point 12 °C'], ['Td0:6', 'Dew point 6 °C'], ['t:8.6', 'Watch the cloud form']],
    x: 'Base of convective cloud ≈ (T − Td) × 400 ft above the ground (about 125 m per °C). The dew point of rising unsaturated air falls about 0.5 °C/1000 ft.',
    q: { q: 'Surface temperature 24 °C, dew point 14 °C. Roughly where is the base of cumulus clouds?', a: ['4,000 ft above the ground', '2,500 ft above the ground', '1,000 ft above the ground', '10,000 ft above the ground'], c: 0, why: '(24 − 14) × 400 ft = 4,000 ft above the ground.' } },
  { t: 'In the cloud: the SALR', s: 'Latent heat slows the cooling',
    set: { sit: 'foehn', view: 'follow', t: 11.5, play: false },
    b: `<p>Above the cloud base the parcel is saturated. As it rises further and cools, water vapour condenses into droplets and releases <b>latent heat</b>. This heat makes up for part of the cooling.</p>
<ul><li>Saturated air cools at the <b>saturated adiabatic lapse rate (SALR)</b>, on average about <b>1.8 °C/1000 ft</b>.</li><li>The SALR is <b>not constant</b>. Warm air holds much water vapour, so more latent heat is released: about 1.2 °C/1000 ft near 25 °C. In very cold air little vapour is left, and the SALR gets close to the DALR.</li><li>On the board the green line is steeper than the orange one. The panel at the top right shows the cooling rate right now.</li></ul>`,
    acts: [['set:T0=28,Td0=20', 'Warm and humid: 28 °C'], ['set:T0=20,Td0=12', '20 °C'], ['set:T0=6,Td0=-2', 'Cold: 6 °C']],
    x: 'SALR ≈ 1.8 °C/1000 ft on average; smaller in warm air (more latent heat), close to the DALR in very cold air and high up. The SALR is always smaller than the DALR.',
    q: { q: 'Why is the SALR smaller than the DALR?', a: ['Condensation releases latent heat inside the parcel', 'Saturated air is denser than dry air', 'Saturated air expands less when it rises', 'Water droplets take heat from the surroundings'], c: 0, why: 'When water vapour condenses, the latent heat that was used to evaporate it is released again and warms the parcel, so it cools more slowly.' } },
  { t: 'Cloud and rain on the windward side', s: 'Orographic lifting',
    set: { sit: 'foehn', view: 'all', t: 26, play: false },
    b: `<p>Air forced up a mountain cools. If it reaches its dew point, an <b>orographic cloud</b> forms on the windward side.</p>
<ul><li>The base is at the condensation level. Higher slopes and peaks are inside the cloud: <b>hill fog</b> for anyone flying there.</li><li>If the cloud is thick enough, rain or snow falls on the windward side; above the freezing level it falls as snow.</li><li>In stable air the cloud is layered and caps the crest. It ends abruptly just behind the crest: the <b>föhn wall</b>. <b>Lenticular</b> clouds can stand in the lee waves downwind.</li></ul>`,
    acts: [['view:all', 'Overview'], ['view:section', 'From the side'], ['t:11', 'Precipitation starts'], ['sit:stable', 'Very humid, stable air']],
    x: 'Orographic lifting: cloud and precipitation on the windward side, base at the condensation level. Stable air: stratiform cap cloud, lenticulars in the lee waves. Unstable air: cumulonimbus over the mountains.',
    q: { q: 'Moist stable air is forced over a mountain range. What do you expect on the windward side?', a: ['Layered cloud on the slopes with continuous precipitation', 'Isolated cumulus with blue sky in between', 'Only cirrus', 'No cloud, because stable air cannot rise'], c: 0, why: 'Forced lifting of stable air gives stratiform cloud and continuous rain or snow on the windward slopes. Stable air can be lifted; it just does not rise on its own.' } },
  { t: 'Föhn: warm and dry in the lee', s: 'Why Zürich gets warmer',
    set: { sit: 'foehn', view: 'all', t: 0 },
    b: `<p>Follow the parcel to the end. On the way up it cooled at 3 °C/1000 ft only to the cloud base, then at the SALR, and its water fell out as rain and snow.</p>
<ul><li>In the lee the air sinks and warms at the <b>DALR, 3 °C/1000 ft, all the way down</b>.</li><li>It arrives <b>warmer</b> than it started at the same height, and <b>much drier</b>: this is the <b>föhn</b>.</li><li>Here: <span data-v="t0"></span> in Ticino, <b><span data-v="lee"></span></b> in Zürich, relative humidity <span data-v="rh"></span>.</li><li>Flying in föhn: strong turbulence and rotors in the lee, mountain waves, and the föhn wall hides the crest.</li></ul>`,
    acts: [['t:26', 'Arrive in Zürich'], ['Td0:16', 'More humid air'], ['Td0:12', 'Dew point 12 °C'], ['sit:dry', 'No cloud: no föhn']],
    x: 'Föhn: up dry to the cloud base (3 °C/1000 ft), saturated to the crest (about 1.8 °C/1000 ft), down dry all the way (3 °C/1000 ft). The lee is warmer and drier. Without cloud on the windward side there is no föhn effect.',
    q: { q: 'Air at 1,000 ft, 20 °C, dew point 12 °C crosses a ridge at 10,000 ft and descends to 1,000 ft on the other side. With DALR 3 and SALR 1.8 °C/1000 ft, what is its temperature in the lee?', a: ['About 27 °C', 'About 20 °C', 'About 23 °C', 'About 32 °C'], c: 0, why: 'Dry to the base at 4,200 ft: 20 − 9.6 = 10.4 °C. Saturated to 10,000 ft: 10.4 − 5.8 × 1.8 ≈ 0 °C. Dry down 9,000 ft: 0 + 27 = 27 °C.' } },

  { g: 'Stability' },
  { t: 'What stability means', s: 'Lift a parcel and let go',
    set: { mode: 'push', elr: 1.98, top: 18000, inv: 'off', h1: 6000, pSat: false, pDir: 1, view: 'all', t: 0 },
    b: `<p>Lift a parcel 1,000 ft out of its place and let go. What happens next is the <b>stability</b> of the air.</p>
<ul><li><b>Stable</b>: the parcel is now colder than the air around it. It sinks back and swings around its old level.</li><li><b>Neutral</b>: it is as warm as the air around it and stays where it is.</li><li><b>Unstable</b>: it is warmer than the air around it and moves away, faster and faster.</li></ul>
<p>Here the dry parcel cools at 3 °C/1000 ft, the air around it at 2: the parcel ends up colder and returns. The motion is about 40 times faster than in reality.</p>`,
    acts: [['push:1', 'Lift and let go'], ['push:-1', 'Push down'], ['elr:3', 'ELR 3.0: neutral'], ['elr:1.98', 'ELR 1.98']],
    x: 'Stability compares the ELR with the parcel\'s adiabatic lapse rate: ELR smaller → stable (the parcel returns); equal → neutral; larger → unstable (it moves away).',
    q: { q: 'A parcel lifted from its level is colder than its new surroundings. The air is…', a: ['stable', 'unstable', 'neutral', 'superadiabatic'], c: 0, why: 'A colder parcel is denser than the air around it and sinks back to where it came from: the air is stable.' } },
  { t: 'Absolutely stable', s: 'ELR smaller than the SALR',
    set: { mode: 'push', elr: 1.0, top: 18000, inv: 'off', h1: 6000, pSat: false, pDir: 1, view: 'all', t: 0 },
    b: `<p>If the surrounding air cools by less than the SALR, every lifted parcel, dry or saturated, ends up colder than its surroundings. The air is <b>absolutely stable</b>.</p>
<ul><li>Switch the parcel to saturated: it still returns.</li><li>Isothermal layers and inversions are the most stable: the parcel swings back quickly.</li><li>Typical weather: layer cloud (St, Sc, As, Ns), drizzle or continuous rain, haze and poor visibility, smooth air.</li></ul>`,
    acts: [['pSat:0', 'Dry parcel'], ['pSat:1', 'Saturated parcel'], ['set:inv=iso,invBase=5500', 'In an isothermal layer'], ['set:inv=off', 'No layer']],
    x: 'Absolute stability: ELR < SALR. Isothermal layers and inversions are absolutely stable.',
    q: { q: 'The ELR is 1 °C/1000 ft. The air is…', a: ['absolutely stable', 'absolutely unstable', 'conditionally unstable', 'neutral for dry air'], c: 0, why: '1 °C/1000 ft is less than any SALR, so both dry and saturated parcels return.' } },
  { t: 'Absolutely unstable', s: 'ELR greater than the DALR',
    set: { mode: 'push', elr: 3.5, top: 9000, inv: 'off', h1: 4000, pSat: false, pDir: 1, view: 'all', t: 0 },
    b: `<p>If the surrounding air cools by more than 3 °C/1000 ft, even a dry parcel is warmer than its surroundings once lifted. It accelerates away: the air is <b>absolutely unstable</b>.</p>
<ul><li>This is found mainly near the ground on hot sunny days, in a <b>superadiabatic</b> layer: strong thermals, dust devils, turbulence.</li><li>Here the layer reaches 9,000 ft. Watch the parcel shoot up until the more stable air above stops it, then swing around a new level.</li></ul>`,
    acts: [['push:1', 'Lift and let go'], ['push:-1', 'Push down']],
    x: 'Absolute instability: ELR > DALR (3 °C/1000 ft). Mostly a thin layer near the ground on hot days.',
    q: { q: 'The ELR is 3.5 °C/1000 ft. The air is…', a: ['absolutely unstable', 'absolutely stable', 'conditionally unstable', 'neutral'], c: 0, why: '3.5 is more than the DALR of 3 °C/1000 ft, so even unsaturated parcels keep rising once lifted.' } },
  { t: 'Conditionally unstable', s: 'Stable when dry, unstable when saturated',
    set: { mode: 'push', elr: 2.6, top: 18000, inv: 'off', h1: 6000, pSat: false, pDir: 1, view: 'all', t: 0 },
    b: `<p>Most often the ELR lies <b>between the SALR and the DALR</b>. Then it depends on the moisture:</p>
<ul><li>A <b>dry</b> parcel cools faster than its surroundings: stable, it returns.</li><li>A <b>saturated</b> parcel cools more slowly: unstable, it keeps rising.</li><li>This is <b>conditional instability</b>, the normal case for showers and thunderstorms. The ISA lapse rate (1.98) is conditionally unstable too.</li></ul>`,
    acts: [['pSat:0', 'Dry: lift and let go'], ['pSat:1', 'Saturated: lift and let go'], ['tab:stability', 'Compare the lapse rates']],
    x: 'Conditional instability: SALR < ELR < DALR. Stable for unsaturated air, unstable for saturated air.',
    q: { q: 'The ELR is 2.5 °C/1000 ft and the SALR 1.8 °C/1000 ft. The air is…', a: ['conditionally unstable', 'absolutely stable', 'absolutely unstable', 'neutral'], c: 0, why: '2.5 lies between the SALR (1.8) and the DALR (3): stable for dry air, unstable for saturated air.' } },
  { t: 'Thunderstorms over the Alps', s: 'Lifting releases the instability',
    set: { sit: 'storm', view: 'all', t: 0 },
    b: `<p>Now humid air in a conditionally unstable atmosphere meets the Alps. Lifting brings it to saturation at a low cloud base. In the cloud it cools at the SALR, less than the ELR, and becomes <b>warmer than the air around it</b>.</p>
<ul><li>Above the <b>level of free convection</b> it no longer needs the mountain: it rises by itself almost to the tropopause.</li><li>A <b>cumulonimbus</b> grows over the crest, typical of a summer afternoon in the Alps. The red area on the board shows where the parcel is warmer than its surroundings.</li></ul>`,
    acts: [['t:14.3', 'At the crest'], ['t:26', 'Tower complete'], ['sit:foehn', 'Back to the föhn day']],
    x: 'Lifting by mountains, fronts or convergence can release conditional instability. Above the level of free convection a saturated parcel rises by itself: Cb with showers, thunder, severe turbulence and icing.',
    q: { q: 'What is the level of free convection?', a: ['The level above which a lifted saturated parcel is warmer than its surroundings and rises by itself', 'The condensation level', 'The level at which the temperature is 0 °C', 'The tropopause'], c: 0, why: 'Below it the parcel has to be lifted. Above it the parcel is warmer than its surroundings and buoyancy takes over.' } },
  { t: 'Inversions', s: 'A lid on the air',
    set: { sit: 'fairCu', invBase: 7500, view: 'all', t: 0 },
    b: `<p>An inversion is very stable. A rising parcel meets air that gets warmer with height and stops: the inversion is a <b>lid</b>.</p>
<ul><li>Cumulus stop at the inversion and spread out, often into stratocumulus.</li><li>Dust, smoke and moisture collect below it: <b>haze and poor visibility</b>, fog or stratus. Above it the air is usually clear and smooth.</li><li>Types: <b>radiation</b> (clear, calm nights, at the ground), <b>subsidence</b> (sinking air in a high, a few thousand ft up), <b>frontal</b> (warm air above cold), <b>turbulence</b> (top of a mixed layer).</li></ul>`,
    acts: [['inv:off', 'Remove the inversion'], ['inv:inv', 'Inversion back'], ['invBase:5000', 'Lower it to 5,000 ft'], ['invBase:7500', 'At 7,500 ft']],
    x: 'An inversion is an absolutely stable layer: it stops convection, traps haze (poor visibility below) and may cause wind shear at its top. Radiation inversions form at the ground on clear, calm nights; subsidence inversions in anticyclones.',
    q: { q: 'Which inversion forms over land on a clear night with little wind?', a: ['Radiation inversion', 'Subsidence inversion', 'Frontal inversion', 'Turbulence inversion'], c: 0, why: 'On a clear night the ground radiates heat away and cools the air just above it, so the lowest layer becomes colder than the air above.' } },
  { t: 'Changing the stability', s: 'Heating and cooling from below and above',
    set: { sit: 'fairCu', Td0: 14, heat: 0, view: 'all', t: 0 },
    b: `<p>The stability of an air mass changes all the time.</p>
<ul><li><b>Less stable</b>: heating from below (sun on the ground, cold air moving over a warmer sea), cooling aloft, lifting a whole layer.</li><li><b>More stable</b>: cooling from below (clear nights, warm air over cold ground or sea), warming aloft, sinking air (subsidence) in a high.</li><li>Try it: without sun the air does not rise; with sunshine the ground heats the air above it and thermals start.</li></ul>`,
    acts: [['heat:0', 'No sun'], ['heat:2', 'Sunny'], ['heat:4', 'Very hot ground']],
    x: 'Instability grows with surface heating and cooling aloft; stability grows with surface cooling, warming aloft and subsidence. Cold air over a warm surface: showers. Warm air over a cold surface: stratus, advection fog.',
    q: { q: 'Polar air moves south over a warmer sea. What happens to its stability?', a: ['It becomes less stable: cumulus and showers', 'It becomes more stable: fog and stratus', 'It does not change', 'It forms an inversion at the surface'], c: 0, why: 'The warm sea heats the cold air from below. The lapse rate increases and the air becomes unstable.' } },

  { g: 'Convection and clouds' },
  { t: 'Thermals and cumulus', s: 'Flat bases at the condensation level',
    set: { sit: 'fairCu', view: 'all', t: 0 },
    b: `<p>The sun heats the ground unevenly. Over a dry field the air near the ground gets warmer than its surroundings and rises as a <b>thermal</b>.</p>
<ul><li>It rises dry and cools at 3 °C/1000 ft, as long as it stays warmer than the air around it.</li><li>At the condensation level a <b>cumulus</b> forms. All thermals start from similar air, so all the clouds have <b>flat bases at the same height</b>.</li><li>The top is where the parcel is no longer warmer than its surroundings, here under the inversion. Between the clouds the air sinks: blue sky.</li></ul>`,
    acts: [['t:0', 'Start the thermal'], ['view:cloud', 'At the cloud'], ['Td0:9', 'Drier air'], ['Td0:13', 'Dew point 13 °C']],
    x: 'Cumulus: convective cloud. Base at the condensation level (spread × 400 ft), top where the parcel is no longer warmer than the environment. Without enough moisture: dry ("blue") thermals without cloud.',
    q: { q: 'Why do fair-weather cumulus have flat bases at the same height?', a: ['The thermals reach the condensation level at about the same height', 'The wind cuts the clouds off below', 'The tropopause stops them', 'Ice crystals fall out of the base'], c: 0, why: 'The thermals start from air with about the same temperature and dew point, so they all reach saturation at the same height.' } },
  { t: 'From cumulus to cumulonimbus', s: 'Deep instability',
    set: { sit: 'cb', view: 'all', t: 0 },
    b: `<p>Without a lid, and with humid air in a conditionally unstable atmosphere, the saturated parcel stays warmer than its surroundings far up. The cloud grows into a towering cumulus and then a <b>cumulonimbus</b>.</p>
<ul><li>The top reaches the <b>tropopause</b>, which acts as a lid: the cloud spreads into an <b>anvil</b>.</li><li>Above the freezing level the cloud holds supercooled water: severe icing.</li><li>Hazards: severe turbulence, hail, lightning, heavy showers, gust front, microbursts and windshear. Stay at least 10 NM away, 20 NM from severe storms.</li></ul>`,
    acts: [['t:0', 'Grow it again'], ['view:cloud', 'At the cloud'], ['Td0:12', 'Drier air'], ['Td0:18', 'Dew point 18 °C']],
    x: 'A thunderstorm needs a deep conditionally unstable layer, enough moisture and a trigger (heating, mountains, fronts, convergence). Its top spreads at the tropopause (anvil).',
    q: { q: 'Which conditions are needed for a thunderstorm?', a: ['Conditional instability through a deep layer, enough moisture and a trigger that lifts the air', 'Stable air, high pressure and strong wind', 'An inversion, fog and cold ground', 'A low tropopause, dry air and calm wind'], c: 0, why: 'All three are needed: the instability to keep the parcel rising, the moisture to saturate it low enough, and a trigger to start the lifting.' } },
  { t: 'Cloud families', s: 'Ten types on three levels',
    set: { mode: 'clouds', genus: 'all', view: 'all' },
    b: `<p>Clouds are named after their <b>shape</b> and their <b>height</b>.</p>
<ul><li>Shape: <b>cumulus</b>, heaped, from convection in unstable air; <b>stratus</b>, layered, from slow lifting or cooling of stable air. <b>Nimbo-</b> or <b>-nimbus</b>: it brings precipitation.</li><li>Height in mid-latitudes: <b>low</b> up to 6,500 ft (St, Sc), <b>medium</b> 6,500 to 23,000 ft (Ac, As: prefix alto-), <b>high</b> above 16,500 ft (Ci, Cc, Cs: prefix cirro-).</li><li>Ns, Cu and Cb have low bases but can be very deep.</li></ul>
<p>Pick a cloud in the Clouds tab to read what it means for a flight.</p>`,
    acts: [['genus:all', 'All ten'], ['genus:cb', 'Cumulonimbus'], ['genus:ns', 'Nimbostratus'], ['tab:clouds', 'Open the Clouds tab']],
    x: 'Low: St, Sc (and the bases of Cu, Cb). Medium: Ac, As (Ns, base often low). High: Ci, Cc, Cs, made of ice crystals. Precipitation: Ns continuous, Cb and large Cu showers.',
    q: { q: 'Which cloud produces a halo around the sun?', a: ['Cirrostratus', 'Altostratus', 'Nimbostratus', 'Stratocumulus'], c: 0, why: 'Cirrostratus is a thin veil of ice crystals; light refracted in the crystals forms the halo. Behind altostratus the sun looks as if seen through ground glass, without halo.' } },
  { t: 'Stable or unstable: the weather', s: 'What to expect in flight',
    set: { sit: 'stable', view: 'all', t: 26, play: false },
    b: `<p>Stability tells you a lot about the flight ahead.</p>
<ul><li><b>Stable air</b>: layer cloud, continuous rain or drizzle, poor visibility in haze or fog, smooth air; <b>rime ice</b> in layer cloud.</li><li><b>Unstable air</b>: heaped cloud, showers, good visibility outside the showers, gusty wind, turbulence; <b>clear ice</b> in cumulus and cumulonimbus.</li></ul>
<p>Compare the two days over the Alps.</p>`,
    acts: [['sit:stable', 'Stable day'], ['sit:storm', 'Unstable day']],
    x: 'Stable: St, Sc, As, Ns, continuous precipitation, poor visibility, smooth air, rime ice. Unstable: Cu, Cb, showers, good visibility between showers, turbulence, clear ice.',
    q: { q: 'Which combination is typical of an unstable air mass?', a: ['Heaped cloud, showers, good visibility between them, turbulence', 'Layer cloud, drizzle, poor visibility, smooth air', 'Fog and haze with light wind', 'A clear sky under an inversion with smog'], c: 0, why: 'Convection in unstable air builds cumulus and cumulonimbus with showers, mixes the air (good visibility) and makes it turbulent.' } },
];
// Wetterlagen: Zahlen für Paket und Umgebung (vorher mit node geprüft, siehe ../pruefen.js)
const SITS = {
  foehn: { n: 'Föhn day', s: 'Moist air, ISA', mode: 'oro', T0: 20, Td0: 12, heat: 2, elr: 1.98, top: 18000, inv: 'off', invBase: 6000 },
  dry: { n: 'Dry air', s: 'No cloud', mode: 'oro', T0: 20, Td0: -4, heat: 2, elr: 1.98, top: 18000, inv: 'off', invBase: 6000 },
  stable: { n: 'Stable, humid', s: 'Cap cloud, waves', mode: 'oro', T0: 12, Td0: 10, heat: 2, elr: 1.0, top: 18000, inv: 'off', invBase: 6000 },
  storm: { n: 'Unstable, humid', s: 'Cb over the crest', mode: 'oro', T0: 24, Td0: 18, heat: 2, elr: 2.6, top: 18000, inv: 'off', invBase: 6000 },
  fairCu: { n: 'Fair-weather Cu', s: 'Inversion at 8,500 ft', mode: 'conv', T0: 22, Td0: 13, heat: 2, elr: 2.7, top: 18000, inv: 'inv', invBase: 8500 },
  cb: { n: 'Thunderstorm', s: 'Humid, no lid', mode: 'conv', T0: 26, Td0: 18, heat: 2, elr: 2.6, top: 18000, inv: 'off', invBase: 8500 },
  blue: { n: 'Blue thermals', s: 'Too dry for cloud', mode: 'conv', T0: 26, Td0: 6, heat: 2, elr: 2.8, top: 18000, inv: 'inv', invBase: 6000 },
};
const lessonItems = LESSONS.filter(l => !l.g);
let curLes = -1, LES = null;
function buildLessons() {
  // Lektionen «Schritt für Schritt» im gemeinsamen Rahmen: Liste mit Fortschritt, Schritte, Back/Next
  LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'atmosphaere', open: setupLesson, act, isActive: lesActive, after: lesAfter });
}
// Zahlen im Text der Föhn-Lektion
function lesAfter() {
  $$('#lessons [data-v]').forEach(e => {
    if (!MD || S.mode !== 'oro') return; const R = MD.R, k = e.dataset.v;
    e.textContent = k === 't0' ? tC(S.T0) : k === 'lee' ? tC(R.lee.t) : k === 'rh' ? Math.round(R.rhLee) + ' %' : '';
  });
}
const LES_KEYS = ['T0', 'Td0', 'heat', 'elr', 'top', 'inv', 'invBase', 'h1', 'pSat', 'pDir', 'genus'];
function applySit(k) { const s = SITS[k]; if (!s) return; for (const n of ['T0', 'Td0', 'heat', 'elr', 'top', 'inv', 'invBase']) S[n] = s[n]; S.sit = k; return s.mode; }
function setupLesson(k) {
  curLes = k; if (k < 0) return;
  const s = lessonItems[k].set || {};
  let mode = s.mode;
  if (s.sit) mode = applySit(s.sit);
  for (const n of LES_KEYS) if (s[n] !== undefined) S[n] = s[n];
  S.sit = s.sit || null;
  setMode(mode, s.view || 'all');
  setTime(s.t || 0); S.play = s.play !== false && !(s.t >= RUNS[S.mode]);
  syncUi();
}
// Knöpfe: «tab:…», «view:…», «t:Sekunden», «push:±1», «sit:Lage», «set:a=1,b=2» oder «Wert:Zahl»
const NUMK = ['T0', 'Td0', 'heat', 'elr', 'top', 'invBase', 'h1', 'pDir'];
function parseVal(k, v) { return NUMK.includes(k) ? +v : k === 'pSat' ? v === '1' || v === 'true' : v; }
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); return; }
  if (k === 't') { setTime(+v); S.play = +v < RUNS[S.mode] - 0.05; syncUi(); return; }
  if (k === 'sit') { const m = applySit(v); setMode(m, S.mode === m ? S.view : 'all'); S.play = true; syncUi(); return; }
  if (k === 'push') { S.pDir = +v; if (S.mode !== 'push') setMode('push', 'all'); else refresh(); setTime(0); S.play = true; syncUi(); return; }
  if (k === 'genus') { S.genus = v; if (S.mode !== 'clouds') setMode('clouds', v === 'all' ? 'all' : 'focus'); else { galleryFocus(); go(v === 'all' ? 'all' : 'focus'); } syncUi(); return; }
  const pairs = k === 'set' ? v.split(',').map(p => p.split('=')) : [[k, v]];
  for (const [a, b] of pairs) S[a] = parseVal(a, b);
  if (Td0Clamp()) {}
  S.sit = null; refresh(); setTime(0); S.play = true; syncUi();
}
// Taupunkt nie über der Temperatur
function Td0Clamp() { if (S.Td0 > S.T0) { S.Td0 = S.T0; return true; } return false; }
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  if (k === 'view') return S.view === v;
  if (k === 't' || k === 'push') return false;
  if (k === 'sit') return S.sit === v;
  if (k === 'genus') return S.genus === v;
  if (k === 'invBase' && S.inv === 'off') return false; // ohne Inversion ist keine Höhe gewählt
  const pairs = k === 'set' ? v.split(',').map(p => p.split('=')) : [[k, v]];
  return pairs.every(([a, b]) => { const x = parseVal(a, b); return typeof x === 'number' ? Math.abs(S[a] - x) < 1e-6 : S[a] === x; });
}
