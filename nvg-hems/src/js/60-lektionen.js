// Lektionen: jede setzt Flug, Licht, Blick und Ansicht. Werte in <span data-v> kommen laufend aus der Rechnung.
const CV = (n, t) => `<canvas class="scr chart" data-ch="${n}" role="img" aria-label="${t}"></canvas>`;
const HALB = { phase: 0.5, el: 42 };
const LESSONS = [
  { g: 'The goggles' },
  { t: 'Same valley, two pictures', s: 'Naked eye against goggles', labels: ['Power line'], set: { kind: 'mission', look: 'split', view: 'chase', from: ['cruise', 8], ...HALB },
    b: `<p>An H145 flies to a road accident at night. On the left you see the valley with the <b>naked eye</b>, on the right through <b>night vision goggles</b>.</p><ul><li>Drag the line across the picture.</li><li>Look for the road, the trees and the pylons.</li></ul>`,
    acts: [['look:eye', 'Eyes only'], ['look:nvg', 'Goggles'], ['look:split', 'Both'], ['look:day', 'By day']],
    x: 'NVIS means <b>night vision imaging system</b>: goggles, compatible lighting, radio altimeter, training and procedures together. The goggles alone are only one part.',
    q: { q: 'What does an NVIS consist of?', a: ['Goggles, compatible lighting, equipment, training and procedures', 'The goggles only', 'A thermal camera under the nose', 'An infrared landing light only'], c: 0, why: 'The approval covers the complete system. Goggles in a cockpit with the wrong lighting are of little use.' } },
  { t: 'Inside the tube', s: 'Light, electrons, light', labels: ['Photocathode', 'Microchannel plate', 'Phosphor screen'], set: { kind: 'lab', lab: 'tube', view: 'lab', ...HALB },
    b: `<p>Follow the dots from left to right:</p><ul><li>Weak <b>light</b> hits the <b>photocathode</b> and frees electrons.</li><li>The <b>microchannel plate</b> turns each electron into thousands.</li><li>They hit the <b>phosphor screen</b>, which glows.</li></ul>`,
    acts: [['moon:1,45', 'Full moon'], ['moon:0.5,42', 'Half moon'], ['moon:0,-10', 'Only stars']],
    x: 'Goggles <b>amplify light</b> that is already there. In total darkness they show nothing. A <b>thermal camera (FLIR)</b> is different: it sees heat and needs no light.',
    q: { q: 'What does an image intensifier need to make a picture?', a: ['Some light, even if it is very weak', 'Differences in temperature', 'A radar echo', 'Nothing, it works in total darkness'], c: 0, why: 'It multiplies the light that arrives. No light means no picture.' } },
  { t: 'Red and near infrared', s: 'What the goggles respond to', labels: ['Landing site'], set: { kind: 'mission', look: 'split', view: 'over', zoom: 5, from: ['recon', 14], phase: 1, el: 45 },
    b: `<p>Aviation goggles with a class B filter respond from about <b>665 to 930 nm</b>. That is deep red and <b>near infrared</b>, mostly beyond the eye.</p>${CV('spek', 'Sensitivity of eye and goggles over wavelength')}<ul><li>Leaves and grass reflect near infrared strongly: the forest looks <b>bright</b>.</li></ul>`,
    acts: [['look:eye', 'Eyes only'], ['look:nvg', 'Goggles'], ['look:split', 'Both'], ['look:day', 'By day']],
    x: 'The picture has <b>one colour</b>. You cannot tell a red light from a white or green one. Check colours <b>with the naked eye</b>.',
    q: { q: 'Which part of the spectrum do aviation goggles with a class B filter use?', a: ['About 665 to 930 nm, red and near infrared', 'About 400 to 700 nm, all visible light', 'About 8 to 14 µm, thermal infrared', 'Below 400 nm, ultraviolet'], c: 0, why: 'The filter keeps green and blue cockpit light out of the tubes.' } },
  { t: 'A 40° window', s: 'Narrow view, so scan', labels: ['Bulb mast', 'LED mast'], set: { kind: 'mission', look: 'nvg', view: 'pilot', from: ['cruise', 3], rate: 0.5, ...HALB },
    b: `<p>The bright circle is all you see through the goggles: <b>40°</b>. The naked eye covers about <b>120° by 80°</b>.</p><ul><li>Drag the picture to turn your head.</li><li>Press <b>Scan</b> and see what was outside the circle.</li></ul>`,
    acts: [['scan:1', 'Scan'], ['scan:0', 'Straight ahead'], ['look:eye', 'Eyes only']],
    x: 'Because of the small field of view you must <b>turn the head</b> all the time. This is tiring: the helmet is heavier, and its centre of gravity moves forward. The battery pack at the back balances it.',
    q: { q: 'How large is the field of view of typical aviation night vision goggles?', a: ['About 40°, circular', 'About 120° by 80°', 'About 10°, circular', 'About 180°'], c: 0, why: 'The narrow window is made up for by continuous scanning with the head.' } },
  { t: 'How sharp is it?', s: 'Detail depends on light', labels: [], set: { kind: 'mission', look: 'split', view: 'ground', from: ['short', 26], ...HALB },
    b: `<p>At this light the goggles reach about <b>20/<span data-v="akN"></span></b>, the eye about <b>20/<span data-v="akA"></span></b>. By day 20/20 is normal.</p>${CV('akut', 'Smallest visible detail over light level')}<ul><li>Take the moon away and compare.</li></ul>`,
    acts: [['moon:1,45', 'Full moon'], ['moon:0.5,42', 'Half moon'], ['moon:0,-10', 'Only stars']],
    x: '20/40 means: you see from 20 ft what a normal eye sees from 40 ft. Goggles <b>never</b> reach day vision, and <b>depth perception</b> is poor, above all close to the ground.',
    q: { q: 'How does vision with goggles compare with normal day vision?', a: ['Less sharp, one colour, less depth', 'As sharp as by day, only green', 'Sharper than by day', 'Less sharp, but with full colours'], c: 0, why: 'They are far better than the naked eye at night, and still clearly worse than daylight.' } },
  { t: 'Look under the goggles', s: 'Two ways of seeing', labels: ['View under the goggles', 'Battery pack', 'Goggles'], set: { kind: 'lab', lab: 'helm', view: 'lab' },
    b: `<p>The goggles sit about 2 cm <b>in front of</b> the eyes and are focused far away. Instruments and map are read by looking <b>underneath</b>, with the naked eye.</p><ul><li>Swing the goggles up and down.</li></ul>`,
    acts: [['flip:0', 'Goggles down'], ['flip:1', 'Goggles up'], ['lab:tube', 'Look inside']],
    x: '<b>Aided</b> means with goggles, <b>unaided</b> without. The operations manual sets a <b>minimum height</b> for the change from one to the other, because for a moment you see neither way well.',
    q: { q: 'How does the pilot read the instruments while flying with goggles?', a: ['By looking below the goggles with the naked eye', 'Through the goggles, they focus by themselves', 'By taking the helmet off', 'The other crew member reads them aloud only'], c: 0, why: 'The goggles are focused far away. The gap under them leaves the panel visible.' } },
  { t: 'Light in the cockpit', s: 'Why lighting must be compatible', labels: [], set: { kind: 'mission', look: 'nvg', view: 'pilot', from: ['cruise', 14], phase: 0.25, el: 40, rate: 0.5 },
    b: `<p>With <b>compatible lighting</b> the screens stay readable, but the goggles hardly see them.</p><ul><li>Switch to a normal white cockpit light.</li><li>The tubes <b>turn themselves down</b> and the outside fades.</li></ul><p>Amplification now: <b><span data-v="gain"></span></b> of the maximum.</p>`,
    acts: [['cab:1', 'Compatible light'], ['cab:0', 'Normal light']],
    x: 'Required: compatible instrument lighting, a way to <b>switch off</b> all lights that are not compatible, and a second <b>power source</b> for the goggles.',
    q: { q: 'What happens when a lamp that is not NVIS-compatible shines in the cockpit?', a: ['The goggles reduce their gain and the outside picture gets darker', 'The goggles get more light and the picture gets better', 'Nothing, goggles only see outside', 'The picture turns red'], c: 0, why: 'The automatic control reacts to the brightest light in view, also to reflections in the windscreen.' } },
  { g: 'Light, shadow and weather' },
  { t: 'How much light is enough?', s: 'Moon phase and height', labels: ['Moon'], set: { kind: 'mission', look: 'nvg', view: 'chase', from: ['cruise', 20], ...HALB },
    b: `<p>Light on the ground now: <b><span data-v="lux"></span></b>. For planning, at least <b>1.5 mlx</b> is recommended.</p>${CV('mond', 'Light on the ground over moon height')}<ul><li>With less light the picture gets <b>grainy</b>. This noise is called <b>scintillation</b>.</li></ul>`,
    acts: [['moon:1,45', 'Full moon'], ['moon:0.5,42', 'Half moon'], ['moon:0.25,20', 'Low crescent'], ['moon:0,-10', 'Only stars'], ['mc:0,0.9', 'Stars and cloud']],
    x: 'The moon moves about <b>15° per hour</b>. A flight that starts with good light can end without it, so the briefing includes moonrise, moonset and the height of the moon.',
    q: { q: 'What does increasing noise ("scintillation") in the goggles tell you?', a: ['There is less light, perhaps from cloud or terrain shadow', 'The battery is overcharged', 'The moon is rising', 'The goggles are focused too near'], c: 0, why: 'The tubes work at full gain. If the grain gets stronger in flight, conditions are getting worse.' } },
  { t: 'Low moon ahead', s: 'Glare and long shadows', labels: ['Moon'], set: { kind: 'mission', look: 'nvg', view: 'pilot', from: ['cruise', 2], rate: 0.5, phase: 1, el: 9, az: 88 },
    b: `<p>The moon is only <b>9°</b> high and right ahead. The goggles turn down and the ground gets dark.</p><ul><li>Turn the moon behind you.</li><li>Lift it: the shadows get shorter.</li></ul>`,
    acts: [['az:88,9', 'Low, ahead'], ['az:268,9', 'Low, behind'], ['az:88,50', 'High, ahead']],
    x: '<b>Shadows</b> help to see the shape of terrain, but they can also hide wires and ground. Never descend into a shadow area you cannot see into.',
    q: { q: 'When does the moon disturb a flight with goggles most?', a: ['When it is low and in the direction of flight', 'When it is high overhead', 'When it is low behind the helicopter', 'It never disturbs, more light is always better'], c: 0, why: 'In or near the field of view it makes the tubes reduce their gain. A small change of track can help.' } },
  { t: 'Halos around lamps', s: 'Bright light hides what is near', labels: ['Fire engine light', 'Landing site'], set: { kind: 'mission', look: 'nvg', view: 'pilot', from: ['final', 19], land: 'off', rate: 0.5, ...HALB },
    b: `<p>Each bright lamp gets a round <b>halo</b>. It has always the <b>same size</b> in the picture, near or far. So you cannot judge distance from it.</p><ul><li>Switch the floodlight of the fire engine off and on.</li></ul>`,
    acts: [['flut:0', 'Floodlight off'], ['flut:1', 'Floodlight on'], ['look:split', 'Both']],
    x: '<b>Blooming</b>: a very bright source washes out part or all of the picture. Ask people on the ground <b>not to point lamps</b> at the helicopter.',
    q: { q: 'Two lamps have halos of the same size in the goggles. What do you know about their distance?', a: ['Nothing, the halo size does not depend on distance', 'They are equally far away', 'The brighter one is closer', 'Both are closer than 1 NM'], c: 0, why: 'The halo is made inside the tube. Use other cues, the map and the radio altimeter for distance.' } },
  { t: 'The mast that vanishes', s: 'Red LED lights', labels: ['LED mast', 'Bulb mast'], set: { kind: 'mission', look: 'split', view: 'chase', from: ['cruise', -9], rate: 0.5, ...HALB },
    b: `<p>Two equal masts with red lights. Left: <b>LED</b>. Right: old <b>light bulbs</b>.</p><ul><li>Compare eyes and goggles.</li></ul><p>A narrow red LED at about 625 nm lies <b>below 665 nm</b>. The goggles cannot see it.</p>`,
    acts: [['look:eye', 'Eyes only'], ['look:nvg', 'Goggles'], ['look:split', 'Both']],
    x: 'So look <b>under and around</b> the goggles again and again. The FAA warned pilots about this in <b>SAFO 09007</b>.',
    q: { q: 'Why can a mast with red LED lights be invisible through goggles?', a: ['Its light lies outside the range of the goggles', 'LEDs flash too fast', 'LEDs are always weaker than bulbs', 'The goggles turn red into black on purpose'], c: 0, why: 'A bulb also gives off near infrared, an LED does not. Regular unaided looks find such lights.' } },
  { t: 'Wires', s: 'Look for the pylons', labels: ['Power line'], set: { kind: 'mission', look: 'nvg', view: 'chase', from: ['final', -5], rate: 0.5, ...HALB },
    b: `<p>A power line crosses the final approach. The wires are thin and reflect little light.</p><ul><li>Try to find them. Then press <b>Show the wires</b>.</li><li>Pylons and cut lanes in forests give them away.</li></ul>`,
    acts: [['ov:wire', 'Show the wires'], ['look:day', 'By day'], ['view:pilot', 'Pilot'], ['view:side', 'From the side']],
    x: 'Cross a line <b>at or above a pylon</b>: there the highest wire is safely below you. HEMS helicopters flying VFR by landmarks carry a <b>moving map with obstacles</b>.',
    q: { q: 'What is the best way to find power lines with goggles?', a: ['Look for the pylons and poles', 'Look for the shine of the wires', 'Listen on the radio', 'Wait for the radio altimeter warning'], c: 0, why: 'Wires are thinner than the detail the goggles can show. The radio altimeter only looks down.' } },
  { t: 'Seeing through thin cloud', s: 'A trap', labels: ['Cloud'], set: { kind: 'imc', react: 'back', look: 'split', view: 'pilot', from: 8, ...HALB },
    b: `<p>Goggles see <b>through</b> thin mist and light rain. So you may fly into worse weather <b>without noticing</b>. Signs:</p><ul><li>more <b>noise</b>, less contrast</li><li>halos get larger and softer</li><li>lights ahead go out one by one</li></ul>`,
    acts: [['react:back', 'Turn back in time'], ['react:norm', 'Fly on'], ['look:eye', 'Eyes only'], ['look:nvg', 'Goggles']],
    x: 'If you see it with the goggles but <b>not with the naked eye</b>, you may already be below the minimum visibility. Goggles do <b>not</b> lower the weather minima.',
    q: { q: 'Which change in the goggles warns of worsening visibility?', a: ['Halos around lights grow and noise increases', 'The picture becomes sharper', 'Halos disappear and stars get brighter', 'The colour changes to red'], c: 0, why: 'Moisture scatters the light and takes away ambient light. Look unaided as a check.' } },
  { g: 'HEMS rules' },
  { t: 'What makes a flight HEMS?', s: 'Speed decides', labels: ['Accident', 'Landing site'], set: { kind: 'site', look: 'nvg', view: 'over', zoom: 1.6, ...HALB },
    b: `<p><b>HEMS</b> is a helicopter flight for emergency medical help where <b>immediate and rapid transport is essential</b>. It carries medical staff, supplies or patients.</p><table class="res"><tr><td>Operating base</td><td>where crew and helicopter wait</td></tr><tr><td>Operating site</td><td>chosen by the commander during the flight</td></tr><tr><td>Approval</td><td>AOC and SPA.HEMS</td></tr></table>`,
    acts: [['view:over', 'Overview'], ['view:ground', 'From the ground'], ['look:day', 'By day'], ['look:nvg', 'At night']],
    x: 'A planned transfer of a patient without time pressure is an <b>air ambulance</b> flight, not HEMS. It follows the normal rules.',
    q: { q: 'Which flight is a HEMS flight?', a: ['Bringing a doctor to an accident where speed is essential', 'A planned transfer booked for next Tuesday', 'A sightseeing flight with a nurse on board', 'Moving the empty helicopter to maintenance'], c: 0, why: 'Emergency medical assistance and the need for immediate and rapid transport are the key words.' } },
  { t: 'Go or no-go at night?', s: 'Weather minima', labels: [], set: { kind: 'mission', look: 'nvg', view: 'chase', from: ['cruise', 6], ...HALB, pilots: 2, base: 1500, vis: 4000 },
    w: `<p>Night HEMS in performance class 1 or 2:</p><table class="res"><tr><td>Cloud base</td><td>1,200 ft</td></tr><tr><td>Visibility, two pilots</td><td>2,500 m</td></tr><tr><td>Visibility, one pilot</td><td>3,000 m</td></tr></table>`,
    b: `<p>Now: <b><span data-v="wx"></span></b></p>${CV('mini', 'Weather against the minima')}`,
    acts: [['wx:2,1500,4000', '1,500 ft, 4 km, two pilots'], ['wx:2,1300,2700', '1,300 ft, 2.7 km, two pilots'], ['wx:1,1300,2700', '1,300 ft, 2.7 km, one pilot'], ['wx:2,1000,6000', '1,000 ft, 6 km, two pilots']],
    x: 'On the way, the cloud base may drop to <b>1,000 ft for short periods</b>. If the weather falls below the minima, a helicopter that may only fly in VMC must <b>abandon the flight or return</b>. Goggles do not change the figures.',
    q: { q: 'HEMS at night, performance class 1, two pilots. What are the dispatch minima?', a: ['Cloud base 1,200 ft, visibility 2,500 m', 'Cloud base 500 ft, visibility 1,500 m', 'Cloud base 1,200 ft, visibility 5,000 m', 'Cloud base 300 ft, visibility 2,000 m'], c: 0, why: 'With one pilot, 3,000 m visibility is needed. The cloud base is 1,200 ft in both cases.' } },
  { t: 'Who has to be on board?', s: 'Crew by night', labels: ['Hospital'], set: { kind: 'roof', look: 'split', view: 'over', zoom: 0.6, ...HALB },
    b: `<p>The helicopter waits on the lit hospital roof. Crew:</p><table class="res"><tr><td>By day</td><td>one pilot and one HEMS technical crew member</td></tr><tr><td>By night</td><td>two pilots, or one pilot and one technical crew member in areas set in the operations manual</td></tr></table>`,
    acts: [['view:over', 'Overview'], ['view:pilot', 'Pilot'], ['view:top', 'From above']],
    x: 'Goggles: at least <b>three NVIS flights in the last 90 days</b>. HEMS pilots also need <b>30 minutes</b> of flight by instruments only in the last <b>six months</b>, as insurance against flying into cloud.',
    q: { q: 'How recent must a pilot\'s NVIS experience be?', a: ['3 NVIS flights in the last 90 days', '1 NVIS flight in the last 12 months', '10 NVIS flights in the last 30 days', '3 NVIS flights in the last 6 months'], c: 0, why: 'If the 90 days have passed, currency is regained by a training flight in the aircraft or an approved simulator.' } },
  { t: 'Which approvals?', s: 'SPA.HEMS and SPA.NVIS', labels: ['Landing site', 'Accident'], set: { kind: 'site', look: 'split', view: 'ground', phase: 0.25, el: 30, flut: false },
    b: `<p>This field was <b>never surveyed</b>, and there is no street light. A night landing here needs two approvals:</p><ul><li><b>SPA.HEMS</b> for the medical flight</li><li><b>SPA.NVIS</b> for the goggles</li></ul><p>Compare what each eye would get.</p>`,
    acts: [['look:eye', 'Eyes only'], ['look:nvg', 'Goggles'], ['flut:1', 'Fire engine light'], ['flut:0', 'No light']],
    x: 'The goggle approval is required for night flights to <b>sites that were not surveyed</b>, <b>outside congested areas</b> and <b>without enough artificial light</b>. The commander needs <b>20 h VFR at night as PIC</b> before NVIS training.',
    q: { q: 'Night landing on a dark field that was not surveyed. Which approvals does the operator need?', a: ['SPA.HEMS and SPA.NVIS', 'SPA.HEMS only', 'SPA.HOFO and SPA.HEMS', 'SPA.LVO only'], c: 0, why: 'HOFO is for offshore, LVO for low visibility operations. A dark unsurveyed site needs goggles.' } },
  { g: 'The flight' },
  { t: 'Off the roof, goggles down', s: 'From light into the dark', labels: ['Hospital'], set: { kind: 'mission', look: 'eye', auto: true, view: 'pilot', from: ['lift', 0], ...HALB },
    b: `<p>Over the bright city the goggles turn down. The crew departs with the <b>naked eye</b> and swings the goggles down above the minimum height, where the dark begins.</p><ul><li>Watch the amplification: <b><span data-v="gain"></span></b>.</li></ul>`,
    acts: [['from:lift', 'Take-off'], ['from:climb', 'Leaving the city'], ['from:cruise', 'In the dark valley'], ['look:eye', 'Eyes only'], ['look:nvg', 'Goggles']],
    x: 'After goggles the eyes need time to adapt to the dark again, <b>up to about five minutes</b> on very dark nights. The crew says every change aloud: "goggles down", "goggles up".',
    q: { q: 'Where is the height for changing between aided and unaided flight laid down?', a: ['In the operations manual, as a minimum height', 'In the flight plan', 'Nowhere, the pilot may change at any height', 'In the NOTAM of the hospital'], c: 0, why: 'SPA.NVIS asks the operator to set minimum transition heights to and from NVIS flight.' } },
  { t: 'Circle before you land', s: 'High reconnaissance', labels: ['Wires behind the site', 'Landing site', 'Power line'], set: { kind: 'mission', look: 'nvg', view: 'over', zoom: 8, from: ['recon', -2], rate: 2, ov: 'path', ...HALB },
    b: `<p>The crew circles at <b>500 ft</b> and searches:</p><ul><li><b>size</b> and slope of the field</li><li><b>wires</b>, poles, trees, fences</li><li><b>wind</b>, and a way out after the landing</li></ul>`,
    acts: [['view:over', 'Overview'], ['view:pilot', 'Pilot'], ['look:day', 'By day'], ['ov:wire', 'Show the wires']],
    x: 'With the goggles <b>and</b> the search light: first look aided, then unaided. In the last 100 ft judging distance with both eyes is <b>much weaker</b> than by day.',
    q: { q: 'What is the main purpose of the reconnaissance before a night landing?', a: ['To find obstacles, above all wires, and judge size and wind', 'To burn fuel', 'To let the eyes adapt', 'To warm up the search light'], c: 0, why: 'Most hazards of an unsurveyed site cannot be seen on short final any more.' } },
  { t: 'Is the field big enough?', s: '2 D by day, 4 D at night', labels: ['Landing site', 'Wires behind the site'], set: { kind: 'site', look: 'nvg', view: 'top', zoom: 1.5, ov: 'area', ...HALB },
    b: `<p>The H145 has a D-value of <b>13.54 m</b>. A site that was not surveyed should measure at least:</p><table class="res"><tr><td>By day</td><td>2 D × 2 D = <b>27 × 27 m</b></td></tr><tr><td>At night</td><td>4 D × 2 D = <b>54 × 27 m</b></td></tr></table>`,
    acts: [['area:day', 'Size by day'], ['area:night', 'Size at night'], ['view:over', 'Overview'], ['view:top', 'From above']],
    x: 'The crew estimates the size <b>from the air</b>. The longer side at night lies in the direction of approach. A <b>surveyed</b> site needs 2 D.',
    q: { q: 'Unsurveyed HEMS site at night, D = 12 m. What is the minimum size?', a: ['48 m × 24 m', '24 m × 24 m', '12 m × 24 m', '48 m × 48 m'], c: 0, why: '4 × 12 = 48 m in length and 2 × 12 = 24 m in width.' } },
  { t: 'The landing', s: 'Light on the ground', labels: ['Landing site', 'Wires behind the site'], set: { kind: 'mission', look: 'nvg', view: 'pilot', from: ['final', 32], ...HALB },
    b: `<p>The site and its obstacles must be <b>lit</b>. The helicopter brings its own light. Light from the ground helps, but does not replace it.</p><ul><li>Height above the ground: <b><span data-v="ra"></span></b>, speed <b><span data-v="gs"></span></b>.</li></ul>`,
    acts: [['land:auto', 'Landing light on'], ['land:off', 'Landing light off'], ['view:pilot', 'Pilot'], ['view:ground', 'From the ground'], ['view:side', 'Side']],
    x: 'The <b>radio altimeter</b> is required for NVIS: a spoken or audible warning below a preset height, and a warning by sound <b>and</b> light at a height the pilot selects.',
    q: { q: 'Which instrument is mandatory for flights with goggles?', a: ['A radio altimeter with audio and visual warning', 'A weather radar', 'An ILS receiver', 'A second magnetic compass'], c: 0, why: 'Height is hard to judge with goggles. The radio altimeter gives the true height above the ground.' } },
  { g: 'When it goes wrong' },
  { t: 'Suddenly in cloud', s: 'Eyes on the instruments', labels: [], set: { kind: 'imc', react: 'norm', look: 'nvg', view: 'pilot', from: ['inside', -10], ...HALB },
    b: `<p>The outside is gone in seconds. Do <b>not</b> search for the ground:</p><ul><li><b>instruments</b>: wings level</li><li><b>climb</b> to a safe height</li><li>landing light <b>off</b>, it dazzles</li><li>tell ATC and continue on instruments</li></ul>`,
    acts: [['from:inside', 'Enter the cloud'], ['land:on', 'Landing light on'], ['land:off', 'Landing light off'], ['react:back', 'Turn back in time']],
    x: 'The exam calls this <b>inadvertent entry into IMC (IIMC)</b>. The best cure is before: turn back or land while you can still see.',
    q: { q: 'You enter cloud by mistake during a flight with goggles. First action?', a: ['Fly on instruments, wings level, and climb', 'Descend to find the ground', 'Switch on the landing light and slow down', 'Take the goggles off and wait'], c: 0, why: 'Attitude first, then height. Descending without seeing the ground is the classic way to hit it.' } },
  { t: 'The goggles go dark', s: 'Tube or battery failure', labels: ['Power line'], set: { kind: 'fail', react: 'norm', look: 'nvg', view: 'pilot', from: ['dark', -7], ...HALB },
    b: `<p>The picture fails at 1,000 ft in the dark valley.</p><ul><li>Say it aloud: <b>"goggle failure"</b>.</li><li><b>Climb</b> away from the ground, look at the instruments.</li><li>Change to the second <b>battery</b>. If it does not help, fly on unaided to a lit place.</li></ul>`,
    acts: [['from:dark', 'Failure'], ['dead:1', 'One tube only'], ['dead:0', 'Second battery works']],
    x: 'If you can see it coming: <b>flicker</b> and a low-battery light. Low over the ground the pilot with a picture <b>takes over</b>, which is one reason for two crew members with goggles.',
    q: { q: 'Your goggles fail in low cruise flight at night. What comes first?', a: ['Tell the crew and climb to a safe height', 'Look for the fault and change the tubes', 'Land at once on the nearest dark field', 'Descend to see better'], c: 0, why: 'Height gives time. Then use the second battery, or continue unaided to a lit aerodrome or hospital.' } },
  { t: 'Fly the mission', s: 'Put it all together', labels: ['Landing site', 'Power line', 'LED mast'], set: { kind: 'mission', look: 'nvg', view: 'pilot', from: ['cruise', 0], rate: 2, ...HALB },
    b: `<p>Watch the flight once more and name each hazard before it comes:</p>${CV('profil', 'Height over time')}<ul><li>Masts, power line, wires behind the site.</li><li>Then fly it <b>yourself</b>.</li></ul>`,
    acts: [['hand:1', 'Fly it yourself'], ['from:cruise', 'Watch again'], ['from:recon', 'Reconnaissance'], ['from:final', 'Final approach']],
    x: 'Goggles make a night flight <b>safer</b>, not a forbidden flight legal. Minima, crew, performance and site size apply with or without them.',
    q: { q: 'Which statement about goggles is correct?', a: ['They improve safety, but the weather minima stay the same', 'They allow VFR flight in cloud', 'They replace the instrument scan', 'They halve the required visibility'], c: 0, why: 'NVIS operations may not go below the minima that apply to the type of night operation.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'nvg-hems', open: setupLesson, act, isActive: lesActive, after: () => { lesAfter(); drawCharts(true); } }); }

/* ---------- Werte in den Texten ---------- */
function lesVal(k) {
  const E = luxNow().sum; switch (k) {
    case 'lux': return mlxT(E) + (E < MINLX ? ', too dark' : ''); case 'akN': return String(Math.round(acuity(E) / 5) * 5); case 'akA': return String(Math.round(acuityEye(E) / 10) * 10); case 'gain': { const g = gainS / GMAX * 100; return (g < 10 ? g.toFixed(1) : Math.round(g)) + ' %'; } case 'ra': return ftm(raNow()); case 'gs': return Math.round(S.st.v / KTM) + ' kt';
    case 'wx': { const o = { night: true, pilots: S.pilots, base: S.base, vis: S.vis }, m = minima(o); return wxOk(o) ? 'Go' : 'No-go, ' + (S.base < m.base ? 'cloud base too low' : 'visibility too low'); }
  } return '';
}
function lesAfter() { $$('#lessons [data-v], [data-panel] [data-v]').forEach(e => { if (e.offsetParent === null) return; const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
let curSet = {};
function setTo(s) { handOff(); Object.assign(S, DEF, s || {}); if (S.kind === 'lab') S.view = 'lab'; else if (S.view === 'lab') S.view = 'pilot'; callT = 0; curFlight(); startAt(t0Of()); go(S.view, true); syncUi(); }
function setupLesson(k) { if (k < 0) return; curSet = lessonItems[k].set || {}; quizOff(); setTo(curSet); }
// Knöpfe: look view moon:Anteil,Höhe az:Richtung,Höhe mc:Anteil,Wolken cab flut land phos scan flip lab ov area dead react from wx hand
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v, L = v.split(',').map(Number);
  if (k === 'hand') { handOn(); return; } if (S.hand) handOff();
  if (k === 'look') { S.look = v; S.auto = false; if (S.kind === 'lab') setTo({ kind: 'mission', look: v }); } else if (k === 'view') { go(v); syncUi(); return; } else if (k === 'moon') { [S.phase, S.el] = L; S.cl = 0; } else if (k === 'az') [S.az, S.el] = L; else if (k === 'mc') { S.phase = L[0]; S.el = L[0] ? 45 : -10; S.cl = L[1]; } else if (k === 'cab') S.cab = v === '1'; else if (k === 'flut') S.flut = v === '1'; else if (k === 'land') S.land = v; else if (k === 'phos') S.phos = v;
  else if (k === 'scan') { S.scan = v === '1'; S.scT = 0; S.yaw = S.pitch = 0; } else if (k === 'flip') { S.lab = 'helm'; S.flip = n; } else if (k === 'lab') { S.lab = v; go('lab', true); } else if (k === 'ov') setOv(v, !has(v)); else if (k === 'area') { S.ov = v === 'night' ? 'area' : 'area2'; } else if (k === 'dead') { S.dead = n; S.deadMan = true; }
  else if (k === 'react') { S.react = v; S.from = v === 'back' ? 8 : ['inside', -26]; curFlight(); startAt(t0Of()); S.play = true; go(S.view, true); } else if (k === 'from') { S.from = [v, v === 'inside' || v === 'dark' ? -5 : v === 'final' ? 2 : 0]; if (S.kind === 'imc' && v === 'inside') S.react = 'norm'; S.deadMan = false; S.dead = 0; curFlight(); startAt(t0Of()); S.play = true; go(S.view, true); } else if (k === 'wx') { [S.pilots, S.base, S.vis] = L; }
  dirty = true; syncUi();
}
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), L = v.split(',').map(Number), eq = (a, b) => Math.abs(a - b) < 0.01;
  switch (k) { case 'look': return S.look === v; case 'view': return S.view === v; case 'moon': return eq(S.phase, L[0]) && eq(S.el, L[1]) && S.cl < 0.01; case 'az': return eq(S.az, L[0]) && eq(S.el, L[1]); case 'mc': return eq(S.phase, L[0]) && eq(S.cl, L[1]); case 'cab': return S.cab === (v === '1'); case 'flut': return S.flut === (v === '1'); case 'land': return S.land === v; case 'scan': return S.scan === (v === '1'); case 'flip': return S.lab === 'helm' && S.flip === +v; case 'lab': return S.lab === v; case 'ov': return has(v); case 'area': return has(v === 'night' ? 'area' : 'area2'); case 'dead': return S.deadMan && S.dead === +v; case 'react': return S.react === v; case 'wx': return S.pilots === L[0] && S.base === L[1] && S.vis === L[2]; }
  return false;
}
