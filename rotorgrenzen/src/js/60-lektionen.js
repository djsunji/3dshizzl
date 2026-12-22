// Lektionen: jede setzt Übung, Reaktion, Masse, Wetter und Ansicht. Werte in <span data-v> kommen laufend aus der Rechnung.
const CV = (n, t) => `<canvas class="scr chart" data-ch="${n}" role="img" aria-label="${t}"></canvas>`;
const HV0 = { kind: 'hold', vs: 0, kt: 0 };
const LESSONS = [
  { g: 'Vortex ring state' },
  { t: 'Sinking in your own downwash', s: 'What this model is about', labels: ['Vortex ring', 'Air goes round'], set: { kind: 'vrs', react: 'none', from: ['On', -4] },
    b: `<p>An R44 comes straight down with power on. Suddenly the <b>sink rate grows by itself</b>: the rotor stirs the air it has just pushed down. Watch the orange air.</p><ul><li>Now fly out of it: <b>forward cyclic</b>.</li><li>Or try the wrong thing: <b>more collective</b>.</li></ul>`,
    acts: [['react:none', 'Do nothing'], ['react:pull', 'More collective'], ['react:fwd', 'Forward cyclic']],
    x: 'EASA uses <b>vortex ring state</b>. Older books also say <b>settling with power</b>. That name is also used for a helicopter that simply lacks power, so read the question carefully.',
    q: { q: 'In the vortex ring state, what happens to the air under the rotor?', a: ['Part of it is drawn through the rotor again', 'It becomes supersonic', 'It stops moving', 'It flows only sideways'], c: 0, why: 'The tip vortices grow into a ring around the disc. The rotor pushes the same air down again and again.' } },
  { t: 'The normal hover', s: 'Tip vortices and downwash', labels: ['Tip vortices', 'Downwash'], set: Object.assign({}, HV0),
    b: `<p>In the hover the rotor pushes air down at about <b><span data-v="vi"></span></b>. A vortex leaves each blade tip and moves <b>down and away</b> with the downwash.</p><ul><li>Fly forward: the wake moves <b>back</b> and the rotor meets fresh air.</li><li>Power needed now: <b><span data-v="pw"></span></b> of what the engine gives.</li></ul>`,
    acts: [['kt:0', 'Hover'], ['kt:20', '20 kt'], ['kt:60', '60 kt'], ['slice:1', 'Slice'], ['slice:0', 'All round']],
    x: 'The <b>induced velocity</b> in the hover grows with disc loading. It sets the scale of the whole problem: a heavy helicopter with a small rotor meets the vortex ring at a higher rate of descent.',
    q: { q: 'Why does a helicopter need less power at 50 kt than in the hover?', a: ['The rotor works on more fresh air, so induced power is lower', 'The engine gives more power', 'Parasite drag becomes zero', 'The rotor turns faster'], c: 0, why: 'More air mass flows through the disc, so each kilogram of air needs less downward speed.' } },
  { t: 'How the ring forms', s: 'Descent rate against downwash', labels: ['Vortex ring', 'Tip vortices', 'Upflow'], set: { kind: 'hold', vs: -900 },
    b: `<p>Descend, and air comes up from below. When this <b>upflow</b> is about as fast as the downwash, the tip vortices <b>cannot leave</b>. They pile up around the disc.</p><ul><li><b>300 ft/min</b>: the wake still leaves downwards.</li><li><b>900 ft/min</b>: a ring forms.</li><li><b>1,500 ft/min</b>: fully developed.</li><li><b>3,000 ft/min</b>: air flows up through the whole rotor, the windmill state of autorotation.</li></ul>`,
    acts: [['vs:-300', '300 ft/min'], ['vs:-900', '900 ft/min'], ['vs:-1500', '1,500 ft/min'], ['vs:-3000', '3,000 ft/min']],
    x: 'The ring starts when the rate of descent reaches roughly <b>half</b> the induced velocity in the hover. For a light helicopter this is about 700 to 1,000 ft/min. The <b>300 ft/min</b> in the books are the lowest value, with a margin.',
    q: { q: 'What keeps the tip vortices at the rotor in the vortex ring state?', a: ['The upflow of the descent balances the downwash', 'A high outside temperature', 'Low rotor RPM', 'The wind at the tail rotor'], c: 0, why: 'Upflow and downwash are about equal, so the vortices neither leave downwards nor upwards.' } },
  { t: 'Three conditions together', s: 'Steep, slow and with power', labels: ['Vortex ring'], set: { kind: 'hold', vs: -900 },
    b: `<p>The vortex ring needs <b>all three</b>: a <b>descent of 300 ft/min or more</b>, <b>low airspeed</b>, below effective translational lift, and <b>power on</b> (20 to 100%).</p>${CV('vrs', 'Map of vertical speed against airspeed with the vortex ring area')}<ul><li>Take one away and the ring is gone.</li><li>Point: the helicopter now. Dashed: a safe habit, no more than 500 ft/min below 30 kt.</li></ul>`,
    acts: [['vsk:-900,0', '900 ft/min, 0 kt'], ['vsk:-900,35', '900 ft/min, 35 kt'], ['vsk:-300,0', '300 ft/min, 0 kt'], ['vsk:-2600,60', 'Autorotation, 60 kt']],
    x: 'FAA: vertical or nearly vertical descent of at least <b>300 ft/min</b>, some power applied, airspeed below effective translational lift. Airbus: do not exceed <b>500 ft/min below 30 kt</b>.',
    q: { q: 'Which combination can lead to a vortex ring state?', a: ['Rate of descent 900 ft/min, 10 kt, 60% power', 'Rate of descent 1,500 ft/min, 60 kt, power off', 'Climb at 500 ft/min, 0 kt, full power', 'Level flight at 100 kt'], c: 0, why: 'High rate of descent, low airspeed and power on. In autorotation the air flows up through the rotor, and there is no ring.' } },
  { t: 'More collective makes it worse', s: 'The natural reaction is wrong', labels: ['Vortex ring', 'Air goes round'], set: { kind: 'vrs', react: 'pull', from: ['Re', -2] },
    b: `<p>The ground comes closer and the pilot <b>raises the collective</b>. The rotor only drives the ring harder. Sink rate now: <b><span data-v="sink"></span></b>.</p><ul><li>Signs: vibration, random pitch, roll and yaw, a cyclic that feels loose.</li><li>The sink rate stays high although the engine works hard.</li></ul>`,
    acts: [['react:pull', 'More collective'], ['react:none', 'Do nothing'], ['view:pilot', 'Pilot'], ['view:side', 'Side']],
    x: 'In the developed state the rate of descent can exceed <b>2,000 ft/min</b>. The FAA handbook mentions values up to 6,000 ft/min.',
    q: { q: 'In a developed vortex ring state the pilot raises the collective. What is the usual result?', a: ['The rate of descent does not fall and may increase', 'The helicopter climbs at once', 'The tail rotor stops', 'The rotor RPM rises above the limit'], c: 0, why: 'More blade angle strengthens the vortices and stalls the inner part of the blades.' } },
  { t: 'Recovery: forward cyclic', s: 'Leave the disturbed air', labels: ['Vortex ring', 'Tip vortices'], set: { kind: 'vrs', react: 'fwd', from: ['Re', -2] },
    b: `<p>Push the <b>cyclic forward</b>, lower the collective a little, and gain airspeed. The ring stays behind, the rotor bites into fresh air, then climb.</p><ul><li>Height lost here: <b><span data-v="loss"></span></b>.</li><li>At low height there is no room for this: prevention counts.</li></ul>`,
    acts: [['react:fwd', 'Forward cyclic'], ['react:auto', 'Autorotation'], ['view:side', 'Side'], ['view:over', 'Overview'], ['view:pilot', 'Pilot']],
    x: 'Standard answer: <b>forward cyclic to gain airspeed and reduce collective</b>, power up once clear. With enough height you can also enter autorotation, because without power there is no vortex ring.',
    q: { q: 'What is the classic recovery from the vortex ring state?', a: ['Cyclic forward to gain airspeed and reduce collective', 'Raise the collective to maximum', 'Aft cyclic and full left pedal', 'Increase rotor RPM only'], c: 0, why: 'Airspeed carries the rotor out of its own wake into undisturbed air.' } },
  { t: 'Vuichard recovery', s: 'Sideways out of the ring', labels: ['Vortex ring', 'Tip vortices'], set: { kind: 'vrs', react: 'vui', view: 'chase', from: ['Re', -2] },
    b: `<p>Here the pilot goes <b>sideways</b>: climb power, <b>10 to 20° of bank</b> to the right and left pedal to keep the heading. One rotor diameter is enough to reach fresh air.</p>${CV('cmp', 'Height lost after different reactions')}<ul><li>Height lost: <b><span data-v="lvui"></span></b>. With forward cyclic: <b><span data-v="lfwd"></span></b>.</li></ul>`,
    acts: [['react:vui', 'Vuichard'], ['react:fwd', 'Forward cyclic'], ['view:chase', 'Behind'], ['view:side', 'Side']],
    x: 'Direction: towards the <b>advancing blade</b>. With a counter-clockwise rotor that is to the right, helped by the tail rotor thrust. With a clockwise rotor bank left and use right pedal. Use the technique your flight manual and instructor teach.',
    q: { q: 'Vuichard recovery with a counter-clockwise rotor (seen from above). Which inputs?', a: ['Climb power, left pedal for heading, right cyclic', 'Collective fully down, left cyclic', 'Climb power, right pedal, left cyclic', 'Full right pedal and aft cyclic'], c: 0, why: 'Power and pedal together add side thrust to the right, the cyclic banks the same way.' } },
  { t: 'The approach downwind', s: 'Where the trap is hidden', labels: ['Vortex ring', 'Wind'], set: { kind: 'hold', vs: -800, kt: 0, wind: 15, wdir: 180, tail0: 1 },
    b: `<p>Over the ground this approach moves at 15 kt. It looks normal. But a <b>15 kt tailwind</b> blows: the <b>airspeed is zero</b> and the rate of descent is 800 ft/min.</p>${CV('vrs', 'Map of vertical speed against airspeed with the vortex ring area')}<ul><li>Turn into wind: same ground speed, <b>30 kt</b> of airspeed.</li></ul>`,
    acts: [['app:tail', '15 kt tailwind'], ['app:head', '15 kt headwind'], ['app:shallow', 'Tailwind, 300 ft/min']],
    x: 'Typical places: steep or downwind approach, out-of-ground-effect hover without outside reference, quick stop downwind, formation or load work close to another rotor.',
    q: { q: 'Which approach has the highest risk of a vortex ring state?', a: ['Steep, downwind, low airspeed', 'Shallow, into wind, 60 kt', 'Autorotation at 65 kt', 'Normal approach into 20 kt of headwind'], c: 0, why: 'A tailwind hides a low airspeed and leads to a higher rate of descent for the same angle.' } },
  { t: 'Simply not enough power', s: 'Not the same as a vortex ring', labels: ['Downwash'], set: { kind: 'hold', mass: 1134, pa: 6000, oat: 30, vs: 0, kt: 0 },
    b: `<p>Hot, high and heavy: this hover needs <b><span data-v="ph"></span></b> of the available power. The helicopter sinks because <b>power is missing</b>, not because of a vortex ring.</p>${CV('power', 'Power needed against airspeed compared with the power available')}<ul><li>Close to the ground or with airspeed there is a reserve again.</li></ul>`,
    acts: [['atm:1134,6000,30', '6,000 ft, 30 °C'], ['atm:1134,1000,15', '1,000 ft, 15 °C'], ['atm:900,6000,30', '900 kg']],
    x: 'Difference in the exam: in the <b>vortex ring</b> there may be plenty of power, and more collective does not help. With a <b>lack of power</b>, more collective makes the rotor RPM fall.',
    q: { q: 'A heavy helicopter in hot mountain air sinks in the hover at full power. No vortex ring is present. What is the reason?', a: ['Power required is higher than power available', 'Retreating blade stall', 'The tail rotor thrust is too high', 'Mast bumping'], c: 0, why: 'High density altitude lowers engine power and raises the power needed to hover.' } },
  { g: 'Unanticipated yaw' },
  { t: 'What the tail rotor must do', s: 'Torque and thrust', labels: ['Tail rotor thrust', 'Rotor thrust', 'Tail rotor'], set: { kind: 'hold', site: 'deck', force: true, tail: true, view: 'over', zoom: 0.62, vs: 0 },
    b: `<p>The rotor turns <b>counter-clockwise</b> seen from above. The fuselage wants to turn the other way, <b>nose right</b>. The tail rotor pushes the tail to the right and stops this.</p><ul><li>More power, more torque: <b>more left pedal</b>.</li><li>Pedal now: <b><span data-v="ped"></span></b>.</li></ul>`,
    acts: [['vsk:-400,0', 'Descend'], ['vsk:0,0', 'Hover'], ['vsk:400,0', 'Climb'], ['view:over', 'Overview'], ['view:top', 'Top']],
    x: 'The tail rotor also <b>pushes the helicopter sideways</b> (translating tendency, to the right here). The pilot holds a little left cyclic, so the left skid hangs lower in the hover.',
    q: { q: 'Counter-clockwise main rotor. You raise the collective for a climb. What does the nose do without pedal input?', a: ['It yaws right', 'It yaws left', 'It stays still', 'It pitches down only'], c: 0, why: 'The torque reaction turns the fuselage opposite to the rotor. Left pedal increases tail rotor thrust.' } },
  { t: 'Wind from the wrong side', s: 'Three sectors to know', labels: ['Wind', 'Tail rotor vortex', 'Weathercock', 'Main rotor'], set: { kind: 'hold', site: 'deck', sect: true, view: 'top', wind: 17, wdir: 300, vs: 0 },
    b: `<p>Hover in 17 kt of wind. The angles count clockwise from the nose. The bright sector is the one the wind blows from now.</p><ul><li><b>285–315°</b>: main rotor tip vortices blow into the tail rotor.</li><li><b>120–240°</b>: wind from behind turns the nose into the wind.</li><li><b>210–330°</b>: the tail rotor can meet its own vortex ring.</li></ul>`,
    acts: [['wd:300', '300°'], ['wd:270', '270°'], ['wd:180', '180°'], ['wd:60', '60°'], ['view:top', 'Top'], ['view:over', 'Overview']],
    x: 'FAA AC 90-95, for a counter-clockwise rotor. The loss of translational lift adds to it: more power, more torque. It matters most below <b>30 kt</b>, with disc vortices at winds of 10 to 30 kt.',
    q: { q: 'Counter-clockwise main rotor. From which relative wind do the main rotor vortices enter the tail rotor?', a: ['285° to 315°', '030° to 060°', '090° to 120°', '150° to 180°'], c: 0, why: 'Wind from ahead on the left carries the vortices of the left disc edge into the tail rotor.' } },
  { t: 'The nose swings away', s: 'Unanticipated yaw', labels: ['Wind', 'Main rotor', 'Tail rotor vortex'], set: { kind: 'lte', react: 'none', from: ['On', -5] },
    b: `<p>A slow turn to the right, 500 ft above a town, 18 kt of wind. The wind reaches the critical sectors, the turn <b>speeds up</b>, and the pilot does not react. Yaw rate: <b><span data-v="yaw"></span></b>.</p><ul><li>With this rotor the unwanted turn is to the <b>right</b>, with the torque reaction.</li><li>In <b>8 kt</b> of wind the same slow turn stays under control.</li></ul>`,
    acts: [['wk:18', '18 kt of wind'], ['wk:8', '8 kt of wind'], ['view:top', 'Top'], ['view:pilot', 'Pilot'], ['tail:1', 'Tail rotor airflow']],
    x: 'EASA and the FAA also say <b>LTE, loss of tail rotor effectiveness</b>. The tail rotor is <b>not broken and not stalled</b>. Airbus prefers the name <b>unanticipated yaw</b>, because the thrust is there if the pilot asks for it.',
    q: { q: 'What is a loss of tail rotor effectiveness (LTE)?', a: ['An uncommanded yaw caused by airflow, without a technical failure', 'A broken tail rotor drive shaft', 'Icing of the tail rotor', 'A hydraulic failure'], c: 0, why: 'LTE is aerodynamic: the helicopter yaws without command and can spin if nobody corrects it.' } },
  { t: 'Full pedal, at once', s: 'How to stop the rotation', labels: ['Wind'], set: { kind: 'lte', react: 'full', from: ['On', -2.5] },
    b: `<p>Same turn, but now <b>full left pedal immediately</b>, held until the rotation stops, and <b>forward cyclic</b> to gain speed.</p>${CV('yaw', 'Yaw rate and pedal over time')}<ul><li>With only a little pedal the nose still swings all the way round.</li><li>With height in hand, also reduce power: less torque.</li></ul>`,
    acts: [['react:full', 'Full left pedal'], ['react:small', 'A little pedal'], ['react:none', 'No reaction']],
    x: 'FAA order: <b>full left pedal, forward cyclic, reduce power if height permits</b>. Hold the pedal: the turn may take a few seconds to stop. If it does not stop, autorotation can be the best way out.',
    q: { q: 'Sudden right yaw at low airspeed, counter-clockwise rotor. What first?', a: ['Full left pedal and forward cyclic', 'Full right pedal and aft cyclic', 'Raise the collective', 'Neutral pedals and wait'], c: 0, why: 'Left pedal gives more tail rotor thrust, forward cyclic brings airspeed and a working vertical fin.' } },
  { t: 'A rotor that turns the other way', s: 'H125: everything mirrored', labels: ['Wind', 'Main rotor', 'Tail rotor vortex'], set: { kind: 'lte', react: 'full', heli: 'h125', from: ['On', -2.5] },
    b: `<p>The H125 rotor turns <b>clockwise</b> seen from above. The torque turns the nose <b>left</b>, so the unwanted yaw is to the left and the cure is <b>right pedal</b>.</p><ul><li>The wind sectors are mirrored as well: disc vortices from <b>045–075°</b>.</li></ul>`,
    acts: [['heli:h125', 'H125, clockwise'], ['heli:r44', 'R44, counter-clockwise'], ['react:full', 'Full pedal'], ['react:none', 'No reaction']],
    x: 'Read the question first: <b>which way does the rotor turn?</b> Robinson, Bell, Sikorsky and the H145 turn counter-clockwise, the H125 and other French designs clockwise.',
    q: { q: 'A helicopter with a clockwise rotor (seen from above) yaws left without command. Which pedal?', a: ['Right pedal', 'Left pedal', 'No pedal, only cyclic', 'Both pedals alternately'], c: 0, why: 'The torque reaction is to the left, the right pedal increases the tail rotor thrust.' } },
  { g: 'Too fast' },
  { t: 'Two sides of the disc', s: 'Dissymmetry of lift', labels: ['Advancing', 'Retreating'], set: { kind: 'hold', kt: 90, disc: 'aoa', view: 'top', zoom: 0.62, site: 'field', mass: 1088, pa: 4000 },
    b: `<p>In forward flight the <b>advancing blade</b> meets fast air, the <b>retreating blade</b> slow air. To carry the same on both sides, the retreating blade needs a <b>larger angle of attack</b>.</p>${CV('blade', 'Angle of attack over one turn of the blade')}<ul><li>At the tip now: <b><span data-v="aA"></span></b> on the right, <b><span data-v="aR"></span></b> on the left.</li></ul>`,
    acts: [['kt:0', 'Hover'], ['kt:50', '50 kt'], ['kt:90', '90 kt'], ['kt:110', '110 kt']],
    x: 'Blades that <b>flap</b> level out the lift: the advancing blade flaps up and loses angle of attack, the retreating blade flaps down and gains. Close to the hub, air meets the retreating blade from <b>behind</b>: the reversed flow region (grey).',
    q: { q: 'How is the dissymmetry of lift compensated?', a: ['By blade flapping (and cyclic feathering)', 'By the tail rotor', 'By a higher rotor RPM', 'By the horizontal stabiliser alone'], c: 0, why: 'Flapping changes the angle of attack so that both halves of the disc give the same lift.' } },
  { t: 'Retreating blade stall', s: 'The upper speed limit', labels: ['Retreating', 'Advancing'], set: { kind: 'rbs', react: 'none', from: ['On', -5], view: 'chase' },
    b: `<p>1,134 kg at 4,000 ft, and the R44 gets faster and faster. At about <b><span data-v="vst"></span></b> the retreating blade <b>stalls</b>: vibration, the nose <b>pitches up</b>, the helicopter <b>rolls left</b>.</p><ul><li>First <b>lower the collective</b>, then slow down.</li><li>Forward cyclic makes the stall deeper.</li></ul>`,
    acts: [['react:none', 'No reaction'], ['react:low', 'Lower collective'], ['react:fwd', 'Forward cyclic'], ['view:top', 'Top'], ['view:chase', 'Behind']],
    x: 'The stall happens on the left, the effect appears about 90° later because of the rotor lag: <b>nose up</b>. The roll goes <b>towards the retreating side</b>.',
    q: { q: 'Signs of a retreating blade stall (counter-clockwise rotor)?', a: ['Low-frequency vibration, nose up, roll to the left', 'Nose down, roll to the right', 'Sudden yaw to the right', 'High rate of descent without vibration'], c: 0, why: 'The retreating side is on the left. The nose pitches up and the helicopter rolls to that side.' } },
  { t: 'Why VNE falls with height', s: 'Mass, altitude, RPM, load', labels: ['Retreating'], set: { kind: 'hold', kt: 105, disc: 'aoa', view: 'chase', site: 'field', mass: 1134, pa: 6000, oat: 3 },
    b: `<p>Same airspeed, different day: everything that needs <b>more blade angle</b> brings the stall closer.</p>${CV('vne', 'Calculated speed of the blade stall against altitude for three masses')}<ul><li>Stall starts now at about <b><span data-v="vst"></span></b>. You fly <b><span data-v="ias"></span></b>.</li></ul>`,
    acts: [['atm:1134,6000,3', '1,134 kg, 6,000 ft'], ['atm:1134,0,15', '1,134 kg, sea level'], ['atm:900,6000,3', '900 kg, 6,000 ft'], ['atm:1134,6000,30', '6,000 ft, 30 °C']],
    x: 'Retreating blade stall comes earlier with <b>high mass, high density altitude, low rotor RPM, turbulence and steep turns</b>. That is why VNE is a table of altitude and temperature, not one number.',
    q: { q: 'Which change brings the retreating blade stall closer?', a: ['Higher density altitude', 'Lower mass', 'Higher rotor RPM', 'Lower airspeed'], c: 0, why: 'Thin air needs more blade angle for the same lift.' } },
  { t: 'The other limit: tip Mach', s: 'Compressibility on the advancing blade', labels: ['Advancing', 'Retreating'], set: { kind: 'hold', kt: 110, disc: 'mach', view: 'top', zoom: 0.62, site: 'field', mass: 900, pa: 1000, oat: 15 },
    b: `<p>On the right side rotor speed and airspeed <b>add up</b>. The advancing tip of this R44 now flies at <b>Mach <span data-v="mA"></span></b>, the retreating tip at Mach <b><span data-v="mR"></span></b>.</p><ul><li>Cold air lowers the speed of sound: the Mach number rises.</li><li>Close to Mach 0.9 shock waves bring drag, noise and vibration.</li></ul>`,
    acts: [['kt:0', 'Hover'], ['kt:110', '110 kt'], ['oat:15', '15 °C'], ['oat:-30', '−30 °C']],
    x: 'A faster rotor delays the retreating blade stall but raises the advancing tip Mach number. The usual tip speed is a <b>compromise</b> of about 200 to 220 m/s.',
    q: { q: 'Which condition favours compressibility effects on the advancing blade?', a: ['High airspeed in cold air', 'Hover in hot air', 'Low rotor RPM', 'Low mass at sea level in the hover'], c: 0, why: 'The tip speed is rotor speed plus airspeed, and cold air has a low speed of sound.' } },
  { g: 'Rotor and controls' },
  { t: 'Low-g and mast bumping', s: 'Two-bladed teetering rotors', labels: ['Rotor thrust', 'Tail rotor thrust', 'Teeter', 'Mast'], set: { kind: 'lowg', react: 'left', force: true, from: 0, rate: 0.5 },
    b: `<p>Pull up, then push over: the rotor <b>carries almost nothing</b>. The tail rotor still pushes, above the centre of gravity, and rolls the R44 to the <b>right</b>. Left cyclic only tilts the rotor. Its hub <b>hits the mast</b>.</p><ul><li>Right: <b>gentle aft cyclic first</b>, load the rotor, then roll level.</li></ul>${CV('load', 'Load factor over time')}`,
    acts: [['react:left', 'Left cyclic'], ['react:aft', 'Aft cyclic'], ['view:hub', 'Rotor hub'], ['view:side', 'Side'], ['view:chase', 'Behind']],
    x: 'Never fly a <b>low-g push-over</b>. In turbulence reduce speed. A thrust near zero means the cyclic cannot roll the fuselage: the disc moves, the fuselage does not follow.',
    q: { q: 'A two-bladed helicopter rolls right in a low-g condition. What is the correct first action?', a: ['Gentle aft cyclic to load the rotor', 'Full left cyclic', 'Forward cyclic', 'Full right pedal'], c: 0, why: 'Only a loaded rotor can roll the fuselage. Lateral cyclic at low-g can lead to mast bumping.' } },
  { t: 'Low rotor RPM and rotor stall', s: 'Rotor speed is life', labels: ['Rotor thrust'], set: { kind: 'rpm', react: 'pull', from: ['On', -2.5], air: false, force: true },
    b: `<p>Hot day, heavy R44, too much collective: the engine is at its limit and the <b>rotor slows down</b>. Raising the collective to stop the sink ends in a <b>rotor stall</b>. Rotor speed: <b><span data-v="nr"></span></b>.</p>${CV('nr', 'Rotor speed and collective over time')}<ul><li>Right: <b>lower the collective and roll on throttle</b> at once.</li></ul>`,
    acts: [['react:pull', 'Raise collective'], ['react:low', 'Lower collective'], ['view:side', 'Side'], ['view:pilot', 'Pilot']],
    x: 'Lift changes with the <b>square of the RPM</b>: 90% RPM leaves 81% lift. In forward flight a little <b>aft cyclic</b> helps as well: more air flows up through the disc and drives the rotor.',
    q: { q: 'The low rotor RPM horn sounds in cruise. What do you do?', a: ['Lower the collective, roll on throttle, gentle aft cyclic', 'Raise the collective', 'Forward cyclic and full throttle only', 'Full left pedal'], c: 0, why: 'Less blade angle means less drag, so the RPM recovers. Aft cyclic adds energy to the rotor.' } },
  { t: 'Dynamic rollover', s: 'When one skid stays on the ground', labels: ['Rotor thrust', 'Weight', 'Pivot point'], set: { kind: 'roll', react: 'left', force: true, air: false, rate: 0.5, from: 0 },
    b: `<p>The right skid is stuck in soft ground. The pilot lifts: the R44 <b>pivots around the skid</b>. Past the <b>critical angle</b>, left cyclic no longer helps.</p>${CV('roll', 'Critical tilt against rotor thrust')}<ul><li>Right: <b>lower the collective smoothly</b>. The thrust that turns it is gone.</li></ul>`,
    acts: [['react:left', 'Left cyclic'], ['react:low', 'Lower collective'], ['view:chase', 'Behind'], ['view:over', 'Overview']],
    x: 'Three ingredients: a <b>pivot point</b>, a <b>rolling moment</b>, and <b>thrust</b>. The more thrust, the smaller the critical angle. Slopes, ice, a tie-down left on and crosswind take-offs are typical.',
    q: { q: 'During lift-off a skid is caught and the helicopter rolls. What stops a dynamic rollover?', a: ['Lowering the collective', 'Raising the collective to lift off', 'Opposite cyclic alone', 'Full pedal'], c: 0, why: 'Rotor thrust turns the helicopter around the skid. Without thrust the weight puts it back.' } },
  { t: 'One sign, one first action', s: 'All limits side by side', labels: ['Vortex ring', 'Wind', 'Retreating', 'Rotor thrust'], set: { kind: 'vrs', react: 'fwd', from: ['On', -2] },
    b: `<p>Six situations, one correct first action each. Start any of them and watch the reaction.</p><table class="res"><tr><td><b>Vortex ring</b></td><td>Cyclic, gain airspeed</td></tr><tr><td><b>Unanticipated yaw</b></td><td>Full opposite pedal</td></tr><tr><td><b>Blade stall</b></td><td>Collective down</td></tr><tr><td><b>Low-g</b></td><td>Gentle aft cyclic</td></tr><tr><td><b>Low RPM</b></td><td>Collective down, throttle on</td></tr><tr><td><b>Rollover</b></td><td>Collective down</td></tr></table>`,
    acts: [['show:vrs', 'Vortex ring'], ['show:lte', 'Yaw'], ['show:rbs', 'Blade stall'], ['show:lowg', 'Low-g'], ['show:rpm', 'Low RPM'], ['show:roll', 'Rollover']],
    x: '<b>Collective down</b> is right in three of six cases. In the vortex ring and during unanticipated yaw it also helps when there is height. <b>More collective</b> is the first action in none of them.',
    q: { q: 'For which situation is "collective down" NOT the main first action?', a: ['Low-g in a two-bladed helicopter', 'Low rotor RPM', 'Retreating blade stall', 'Dynamic rollover'], c: 0, why: 'At low-g the rotor must be loaded again with gentle aft cyclic.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
// Antworten der Lektionsfragen stehen oben richtig zuerst und werden hier fest gemischt
lessonItems.forEach((l, i) => { const q = l.q, k = [2, 0, 3, 1][i % 4], a = q.a.slice(), r = a.shift(); a.splice(k, 0, r); q.a = a; q.c = k; });
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'rotorgrenzen', open: setupLesson, act, isActive: lesActive, after: () => { lesAfter(); drawCharts(true); } }); }
function lesVal(k) {
  const h = S.h, at = siteAt(), los = r => { const R = getFlight(flOpt({ kind: 'vrs', react: r })); return R.loss === null ? '' : fmt(R.loss / FTM / 10) * 10 + ' ft'; };
  switch (k) {
    case 'vi': return fmt(trim(at, S.mass, 0, 0).vi * 1.94384) + ' kt'; case 'pw': return Math.round(h.P / h.Pm * 100) + '%'; case 'ph': return Math.round(hoverP(at, S.mass) / pMax(at, 102) * 100) + '%'; case 'sink': return h.vy < -0.1 ? fmt(Math.round(-h.vy * FPM / 20) * 20) + ' ft/min' : '0 ft/min';
    case 'loss': return FL.loss === null || FL.o.kind !== 'vrs' ? '' : fmt(Math.round(FL.loss / FTM / 10) * 10) + ' ft'; case 'lvui': return los('vui'); case 'lfwd': return los('fwd'); case 'ped': return h.ped > 0.02 ? Math.round(h.ped * 100) + '% left' : h.ped < -0.02 ? Math.round(-h.ped * 100) + '% right' : 'neutral';
    case 'yaw': return fmt(Math.abs(h.r / DEG)) + '° per second'; case 'vst': return fmt(vSt(S.mass, S.pa, S.oat)) + ' kt'; case 'ias': return fmt(iasKt(h)) + ' kt'; case 'nr': return Math.round(h.nr) + '%';
    case 'aA': case 'aR': { const a = aoaAt(betNow(), 0.95, (k === 'aA' ? 90 : 270) * DEG); return a.toFixed(1) + '°'; } case 'mA': case 'mR': return machAt(betNow(), 1, (k === 'mA' ? 90 : 270) * DEG).toFixed(2);
  } return '';
}
function lesAfter() { $$('#lessons [data-v]').forEach(e => { if (e.offsetParent === null) return; const v = lesVal(e.dataset.v); if (e.textContent !== v) e.textContent = v; }); }
let curSet = {};
function setupLesson(k) {
  if (k < 0) return; const s = curSet = lessonItems[k].set || {}; quizOff(); setKind(s.kind, s); S.rate = s.rate || 1; S.play = true; curFlight(); startAt(t0Of()); go(S.view); syncUi();
}
// Knöpfe: «react:…», «vs:ft/min», «kt:kt», «vsk:ft/min,kt», «wd:°», «wk:kt», «atm:kg,ft,°C», «oat:°C», «heli:…», «app:…», «slice:0|1», «tail:1», «show:…», «view:…»
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v, again = () => { curFlight(); startAt(t0Of()); S.play = true; syncUi(); };
  if (k === 'view') { go(v); syncUi(); return; } if (k === 'slice') { S.slice = v === '1'; if (!S.slice && S.view === 'side') go('over'); else if (S.slice) go('side'); syncUi(); return; } if (k === 'tail') { S.tail = !S.tail; S.zoom = S.tail ? 0.75 : 1; luftRes(); go(S.view); syncUi(); return; }
  if (k === 'show') { const r = S.rate; setKind(v, { react: DEFR[v], from: v === 'lowg' || v === 'roll' ? 0 : ['On', -2] }); S.rate = v === 'lowg' || v === 'roll' ? 0.5 : 1; if (v === 'roll') S.air = false; again(); go(S.view); return; }
  if (k === 'react') { S.react = v; if (curSet.kind !== 'lowg' && curSet.kind !== 'roll') S.from = v === 'none' || curSet.kind === 'rbs' || curSet.kind === 'lte' || curSet.kind === 'rpm' ? ['On', curSet.kind === 'rbs' ? -3 : -2.5] : ['Re', -2]; }
  else if (k === 'vs') { S.vs = n; S.kt = 0; } else if (k === 'kt') S.kt = n; else if (k === 'vsk') [S.vs, S.kt] = v.split(',').map(Number); else if (k === 'wd') { S.wdir = n; } else if (k === 'wk') { S.wind = n; S.from = n < 12 ? 0 : ['On', -5]; }
  else if (k === 'atm') [S.mass, S.pa, S.oat] = v.split(',').map(Number); else if (k === 'oat') S.oat = n; else if (k === 'heli') { S.heli = v; curFlight(); }
  else if (k === 'app') { const [a, b, d] = APP[v]; S.vs = a; S.kt = b; S.wind = 15; S.wdir = d; }
  again();
}
const APP = { tail: [-800, 0, 180], head: [-800, 30, 0], shallow: [-300, 0, 180] };
function lesActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), n = +v, L = v.split(',').map(Number);
  switch (k) {
    case 'view': return S.view === v; case 'slice': return S.slice === (v === '1'); case 'tail': return S.tail; case 'react': return S.react === v; case 'vs': return S.vs === n && S.kind === 'hold'; case 'kt': return S.kt === n; case 'vsk': return S.vs === L[0] && S.kt === L[1]; case 'wd': return S.wdir === n; case 'wk': return S.wind === n;
    case 'atm': return S.mass === L[0] && S.pa === L[1] && S.oat === L[2]; case 'oat': return S.oat === n; case 'heli': return S.heli === v; case 'app': return S.vs === APP[v][0] && S.kt === APP[v][1] && S.wdir === APP[v][2]; case 'show': return S.kind === v;
  } return false;
}
