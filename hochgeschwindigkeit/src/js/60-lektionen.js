// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Teil, Lage und Ansicht ein.
// Inhalt nach EASA-Lernzielen 081.02 (High-speed aerodynamics: 081.02.01 Speed of sound and Mach number, 081.02.02 Shock waves,
// 081.02.03 Above Mcrit, 081.02.05 Raising Mcrit), 081.03.02 (Buffet onset boundary, coffin corner) und 081.06.01 (VMO, MMO).
const LESSONS = [
  { g: 'Speed of sound and Mach number' },
  { t: 'The speed of sound depends only on temperature', s: 'Colder air, slower sound',
    set: { mode: 'mach', run: 'free', M: 0.78, ft: 0, dT: 0, view: 'side' },
    b: `<p>Sound is a small pressure disturbance. It travels through the air at a speed that depends <b>only on the absolute temperature</b>: a ≈ 38.95 √T kt, with T in kelvin. Pressure and density alone do not change it.</p>
<ul><li>ISA sea level, 15 °C (288 K): <b>661 kt</b>.</li><li>In the troposphere the air gets colder with height, so a falls.</li><li>From the tropopause (36,089 ft) up to 20 km the temperature stays at −56.5 °C: a stays at <b>573 kt</b>, about 87 % of the sea-level value.</li><li>Warmer than ISA: faster sound at the same level. Always use the static (outside) air temperature, not the heated TAT.</li></ul>`,
    acts: [['ft:0', 'Sea level'], ['ft:20000', 'FL 200'], ['ft:37000', 'FL 370'], ['tab:mach', 'See it on the chart']],
    x: 'a = 38.95 √T (kt, T in K). 661 kt at ISA sea level, 573 kt above the tropopause. Only temperature counts: not pressure, not density.',
    q: { q: 'Which change increases the speed of sound?', a: ['A higher outside air temperature', 'A higher air pressure at the same temperature', 'A higher air density at the same temperature', 'A higher true airspeed'], c: 0, why: 'The speed of sound depends only on the absolute temperature. Pressure and density alone have no effect.' } },
  { t: 'Mach number', s: 'True airspeed divided by the speed of sound',
    set: { mode: 'mach', run: 'free', M: 0.78, ft: 37000, dT: 0, view: 'all' },
    b: `<p><b>M = TAS ÷ local speed of sound.</b> The same TAS is a higher Mach number in colder air.</p>
<ul><li>At FL 370 (−56.5 °C) a = 573 kt: M 0.78 is about <b>447 kt TAS</b>.</li><li>At −40 °C a ≈ 595 kt: M 0.80 ≈ 476 kt TAS.</li><li>At a constant flight level and constant CAS, a temperature change does <b>not</b> change the Mach number: TAS and the speed of sound change in the same proportion.</li></ul>
<p>Look at the panel on the right of the 3D view: Mach, TAS, CAS and the outside temperature for this level.</p>`,
    acts: [['dT:-15', 'ISA −15'], ['dT:0', 'ISA'], ['dT:15', 'ISA +15']],
    x: 'M = TAS / a. Example: 450 kt TAS at −30 °C (a ≈ 607 kt) is about M 0.74. Constant FL and CAS: warmer air raises TAS, Mach stays.',
    q: { q: 'An aircraft flies at FL 350 with constant CAS. The air becomes warmer. What happens to the Mach number?', a: ['It stays the same', 'It increases', 'It decreases', 'It increases, then decreases'], c: 0, why: 'At constant pressure altitude and CAS the Mach number is fixed. The warmer air raises the TAS and the speed of sound by the same factor.' } },
  { t: 'Pressure waves ahead of the aircraft', s: 'Subsonic, sonic and supersonic',
    set: { mode: 'mach', run: 'free', M: 0.5, ft: 37000, view: 'above' },
    b: `<p>The aircraft sends out pressure waves that travel at the speed of sound. Watch the blue wave fronts spreading from the nose like bubbles.</p>
<ul><li><b>Subsonic</b>: the waves run ahead and "warn" the air, which starts to move aside before the wing arrives.</li><li><b>M 1</b>: the waves cannot get ahead; they pile up at the nose into one strong front.</li><li><b>Supersonic</b>: the aircraft overtakes its own waves. They form the <b>Mach cone</b> with the half-angle μ, sin μ = 1 ÷ M. The air gets no warning and must change suddenly: a <b>shock wave</b>.</li></ul>
<p>The E195-E2 cannot fly faster than M 0.82 (MMO). Above that the model only shows the idea.</p>`,
    acts: [['M:0.5', 'M 0.5'], ['M:0.9', 'M 0.9'], ['M:1', 'M 1.0'], ['M:1.5', 'M 1.5']],
    x: 'Mach angle: sin μ = 1 / M. M 1.5 → μ ≈ 42°; M 2 → 30°. Higher Mach, narrower cone.',
    q: { q: 'What is the half-angle of the Mach cone at M 2.0?', a: ['30°', '60°', '45°', '90°'], c: 0, why: 'sin μ = 1 / M = 0.5, so μ = 30°.' } },
  { t: 'Flow regimes', s: 'Subsonic, transonic, supersonic',
    set: { mode: 'shock', sM: 0.6, aoa: 4.3, foil: 'conv', view: 'section' },
    b: `<p>The colours show the local Mach number around the wing section: blue is slow, white just below M 1, <b>yellow from M 1</b>, orange and red supersonic.</p>
<ul><li><b>Subsonic</b> (below about M 0.4 incompressible, then high subsonic): the flow is subsonic everywhere.</li><li><b>Transonic</b> (about M 0.75 to 1.2): subsonic and supersonic regions side by side, with shock waves.</li><li><b>Supersonic</b> (about M 1.2 to 5): supersonic everywhere. Above M 5: hypersonic.</li><li>From about M 0.4 the density changes along a streamline: <b>compressibility</b>. It lowers CLmax and the critical angle of attack.</li></ul>`,
    acts: [['sM:0.6', 'M 0.60'], ['sM:0.8', 'M 0.80'], ['sM:1.2', 'M 1.20']],
    x: 'Transonic flow = mixed subsonic and supersonic regions on the aircraft, roughly M 0.75–1.2. Compressibility from about M 0.4.',
    q: { q: 'In which regime do subsonic and supersonic flow exist side by side on the aircraft?', a: ['Transonic', 'Subsonic', 'Supersonic', 'Hypersonic'], c: 0, why: 'In the transonic range the free stream may be subsonic while the flow over the wing is locally supersonic, or the reverse.' } },
  { t: 'Climbing at constant IAS, then Mach', s: 'The crossover altitude',
    set: { mode: 'mach', run: 'climb', view: 'side' },
    b: `<p>The E195-E2 climbs at 290 kt IAS. TAS rises with height and the speed of sound falls, so the <b>Mach number rises quickly</b>.</p>
<ul><li>At the <b>crossover altitude</b> 290 kt and M 0.78 give the same TAS (here near FL 310). Above it the crew climbs at constant Mach.</li><li>Climbing at constant Mach in the troposphere: TAS falls with the temperature, and IAS falls even faster.</li><li>Above the tropopause TAS stays constant while IAS keeps falling.</li><li>Risk below the crossover: exceeding <b>MMO</b> if IAS is held too long. Risk above: a low IAS near the stall at high altitude.</li></ul>`,
    acts: [['run:climb', 'Climb again'], ['tab:mach', 'See IAS, TAS and Mach']],
    x: 'Climb at constant IAS: TAS and Mach increase. Climb at constant Mach: TAS and IAS decrease (TAS constant above the tropopause). The crossover altitude does not depend on the temperature.',
    q: { q: 'An aircraft climbs at constant Mach number below the tropopause. What do TAS and IAS do?', a: ['Both decrease', 'TAS increases, IAS decreases', 'TAS stays constant, IAS decreases', 'Both increase'], c: 0, why: 'The air gets colder, so the speed of sound and with it the TAS fall. IAS falls even more because the density falls too.' } },
  { t: 'Descending at constant Mach, then IAS', s: 'Watch out for VMO',
    set: { mode: 'mach', run: 'descent', view: 'side' },
    b: `<p>Now the reverse: the descent starts at M 0.78.</p>
<ul><li>At constant Mach the <b>IAS rises</b> as the aircraft descends. Angle of attack and pitch attitude reduce.</li><li>Risk: exceeding <b>VMO</b>. At the crossover altitude the crew changes to IAS (here 290 kt).</li><li>Below it, at constant IAS, TAS and Mach both decrease.</li></ul>
<p>High up the Mach number is the limit, low down the IAS: <b>MMO</b> above the crossover, <b>VMO</b> below.</p>`,
    acts: [['run:descent', 'Descend again'], ['tab:mach', 'See the chart']],
    x: 'Descent at constant Mach → IAS increases (VMO risk). Descent at constant IAS → TAS and Mach decrease. Limit above the crossover: MMO; below: VMO.',
    q: { q: 'During a descent at constant Mach number, what happens to the IAS?', a: ['It increases', 'It decreases', 'It stays the same', 'It first decreases, then increases'], c: 0, why: 'The air becomes denser and warmer during the descent. At the same Mach number the IAS rises, so VMO can be reached.' } },

  { g: 'Shock waves' },
  { t: 'The critical Mach number', s: 'Where the local flow first reaches M 1',
    set: { mode: 'shock', sM: 0.7, aoa: 4.3, foil: 'conv', view: 'section' },
    b: `<p>The air speeds up over the upper surface. It reaches M 1 <b>before the aircraft does</b>.</p>
<ul><li><b>Mcrit</b>: the free-stream Mach number at which the local flow somewhere on the aircraft first reaches M 1. For a lifting wing it is always below 1.</li><li>Move the Mach number up slowly. At Mcrit the first yellow spot appears near the top of the section.</li><li>Anything that needs a higher CL lowers Mcrit: more angle of attack, more mass, a turn or pull-up (load factor), a higher altitude at the same Mach, a forward CG.</li></ul>`,
    acts: [['sM:0.66', 'Below Mcrit'], ['sM:0.71', 'Just above'], ['aoa:6.5', 'More angle of attack'], ['aoa:4.3', 'Back to cruise']],
    x: 'Mcrit = free-stream Mach number at which the local flow first reaches M 1. It is lowered by higher CL: higher mass, load factor, altitude, angle of attack and forward CG.',
    q: { q: 'Which change lowers the critical Mach number?', a: ['A higher mass at the same Mach number and level', 'Burning fuel', 'Moving the CG aft', 'Descending to a lower level at the same Mach number'], c: 0, why: 'More mass needs a higher CL and so more angle of attack. The air accelerates more over the wing and reaches M 1 at a lower free-stream Mach number.' } },
  { t: 'The supersonic region and the normal shock', s: 'From supersonic back to subsonic',
    set: { mode: 'shock', sM: 0.76, aoa: 4.3, foil: 'conv', view: 'section' },
    b: `<p>Above Mcrit a pocket of supersonic flow forms over the upper surface (yellow to red). The dashed dark line is the <b>sonic line</b>, where the local flow is exactly M 1.</p>
<ul><li>In supersonic flow pressure disturbances cannot travel upstream. The air cannot adjust gradually.</li><li>The pocket ends in a <b>normal shock wave</b>: a very thin layer at right angles to the flow, roughly perpendicular to the surface.</li><li>Behind the shock the flow is subsonic again.</li></ul>`,
    acts: [['view:section', 'Section'], ['view:wing', 'Over the wing'], ['flow:1', 'Air moving']],
    x: 'On a wing in transonic flight the supersonic region normally ends in a normal shock, roughly at right angles to the surface. Behind a normal shock the flow is always subsonic.',
    q: { q: 'What is true for the flow just behind a normal shock wave?', a: ['It is always subsonic', 'It is always supersonic', 'It has the same Mach number as ahead of the shock', 'It is supersonic only above M 1.3'], c: 0, why: 'A normal shock always turns supersonic flow into subsonic flow.' } },
  { t: 'What changes across a normal shock', s: 'Pressure, density, temperature up',
    set: { mode: 'shock', sM: 0.78, aoa: 4.3, foil: 'conv', view: 'section' },
    b: `<p>Across the shock the values jump within a fraction of a millimetre. The panel on the right of the 3D view shows them for this shock, from the shock equations.</p>
<ul><li><b>Velocity</b> and Mach number fall: M 1.3 becomes about M 0.79.</li><li><b>Static pressure, density and static temperature</b> increase.</li><li>The local speed of sound increases (higher temperature).</li><li><b>Total pressure decreases</b>: energy is lost as heat. Total temperature stays the same.</li><li>The stronger the shock, the bigger the jumps.</li></ul>`,
    acts: [['sM:0.74', 'Weak shock'], ['sM:0.8', 'Strong shock']],
    x: 'Across a normal shock: velocity ↓, static pressure ↑, density ↑, static temperature ↑, speed of sound ↑, total pressure ↓, total temperature unchanged.',
    q: { q: 'Which value decreases across a normal shock wave?', a: ['Total pressure', 'Static pressure', 'Density', 'Static temperature'], c: 0, why: 'The shock is irreversible: energy is lost as heat, so total pressure falls. Static pressure, density and temperature rise.' } },
  { t: 'More Mach: stronger, further aft', s: 'Lower shock and bow wave',
    set: { mode: 'shock', sM: 0.74, aoa: 4.3, foil: 'conv', view: 'section' },
    b: `<p>Increase the Mach number step by step.</p>
<ul><li>The supersonic region grows, the local Mach number in it rises and the upper shock becomes <b>stronger and moves aft</b>.</li><li>The flow under the wing is slower. A <b>lower-surface shock</b> forms at a higher Mach number, then moves aft faster and can reach the trailing edge first.</li><li>Above M 1 a <b>bow wave</b> stands ahead of the leading edge; the upper and lower shocks sit at the trailing edge.</li></ul>`,
    acts: [['sM:0.74', 'M 0.74'], ['sM:0.86', 'M 0.86'], ['sM:0.95', 'M 0.95'], ['sM:1.2', 'M 1.20']],
    x: 'With increasing Mach the upper shock strengthens and moves aft. The lower shock appears later but moves aft faster. Above M 1: bow wave ahead, shocks at the trailing edge.',
    q: { q: 'Mach number increases above Mcrit. What does the shock on the upper surface do?', a: ['It becomes stronger and moves aft', 'It becomes weaker and moves forward', 'It stays where it is but becomes stronger', 'It moves ahead of the leading edge'], c: 0, why: 'The supersonic region grows with Mach: the shock moves towards the trailing edge and the Mach number ahead of it, and so its strength, increases.' } },
  { t: 'More angle of attack at the same Mach', s: 'Pulling g at high altitude',
    set: { mode: 'shock', sM: 0.8, aoa: 4.3, foil: 'super', view: 'section' },
    b: `<p>Now keep the Mach number and increase the angle of attack, as in a turn or when flying heavy.</p>
<ul><li>The flow over the top accelerates more: local sonic flow appears at a <b>lower</b> free-stream Mach number, and an existing shock becomes <b>stronger</b>.</li><li>Example: at M 0.80 a gentle 1.3 g turn needs a higher angle of attack. The shock strengthens and the aircraft may meet the high-speed buffet boundary although the Mach number has not changed.</li></ul>`,
    acts: [['aoa:4.3', '1 g cruise'], ['aoa:5.6', '1.3 g turn'], ['aoa:7', 'Steep turn']],
    x: 'At constant Mach, more angle of attack (load factor, mass, altitude) strengthens the shock and lowers Mcrit: high-speed buffet comes at a lower Mach number.',
    q: { q: 'At a constant Mach number above Mcrit the pilot banks into a turn. What happens to the shock wave?', a: ['It becomes stronger', 'It becomes weaker', 'It disappears', 'It moves ahead of the wing'], c: 0, why: 'The turn needs more lift, so more angle of attack. The upper surface flow accelerates more and the shock strengthens.' } },

  { g: 'Above the critical Mach number' },
  { t: 'Drag rise: creep and divergence', s: 'Wave drag and MDD',
    set: { mode: 'shock', sM: 0.74, aoa: 4.3, foil: 'conv', view: 'section', tab: 'shock' },
    b: `<p>The chart in the menu shows the drag coefficient against Mach number at a constant angle of attack.</p>
<ul><li>Up to Mcrit CD is almost constant.</li><li>Just above Mcrit the shocks are weak: drag <b>creeps</b> up slightly.</li><li>From the <b>drag divergence Mach number MDD</b> (always above Mcrit) it rises steeply: <b>wave drag</b> from the energy lost in the shocks and above all from shock-induced separation. Peak near M 1, lower again in supersonic flow.</li><li>Beyond MDD the thrust required rises so fast that the maximum level speed is only slightly above it. Many jets cruise a little above Mcrit.</li></ul>`,
    acts: [['sM:0.7', 'At Mcrit'], ['sM:0.76', 'At MDD'], ['sM:0.84', 'Beyond MDD']],
    x: 'CD constant up to Mcrit, drag creep just above, steep rise from MDD > Mcrit, peak near M 1. MDD falls with higher CL, like Mcrit.',
    q: { q: 'What is the drag divergence Mach number?', a: ['The Mach number above which the drag coefficient rises steeply', 'The Mach number at which the local flow first reaches M 1', 'The Mach number at which the drag is lowest', 'The free-stream Mach number 1.0'], c: 0, why: 'MDD is where the steep rise of CD starts. It is always above Mcrit, where only the first local sonic flow appears.' } },
  { t: 'Shock stall and high-speed buffet', s: 'The boundary layer cannot cope',
    set: { mode: 'shock', sM: 0.84, aoa: 4.3, foil: 'conv', view: 'wing', press: false },
    b: `<p>The pressure jumps up across the shock. For the slow air in the boundary layer this is a severe adverse pressure gradient.</p>
<ul><li>A strong shock (here from about M 1.3 ahead of it) makes the boundary layer <b>separate behind it</b>: red particles, turbulent wake.</li><li>The unsteady wake shakes the airframe: <b>high-speed (Mach) buffet</b>.</li><li>The lift coefficient drops: <b>shock stall</b>.</li><li>The oscillating shock can also cause <b>control buzz</b> on an aileron or elevator.</li></ul>`,
    acts: [['sM:0.78', 'Weak shock'], ['sM:0.84', 'Separated'], ['vg:1', 'Add vortex generators'], ['vg:0', 'Remove them']],
    x: 'Shock-induced separation causes high-speed buffet and shock stall (CL falls). Vortex generators do not raise Mcrit; they re-energise the boundary layer so it survives the shock.',
    q: { q: 'What do vortex generators on the upper surface of a transonic wing do?', a: ['They delay shock-induced separation', 'They raise the critical Mach number', 'They prevent the shock wave from forming', 'They move the shock wave forward'], c: 0, why: 'They mix fast outer air into the boundary layer. The shock still forms, but the boundary layer can withstand the pressure jump: less buffet, controls stay effective.' } },
  { t: 'Mach tuck and the Mach trimmer', s: 'The nose wants to go down',
    set: { mode: 'shock', sM: 0.84, aoa: 4.3, foil: 'super', view: 'aircraft', trim: false },
    b: `<p>Above Mcrit the shock moves aft and the low pressure behind the leading edge grows rearwards: the <b>centre of pressure moves aft</b> (green arrow). On a swept wing the root separates first, which moves the CP further aft and reduces the downwash at the tail.</p>
<ul><li>Both give a <b>nose-down moment</b> that grows with Mach: <b>Mach tuck</b> (tuck under). Nose down makes the aircraft faster, which makes it worse.</li><li>The <b>Mach trimmer</b> moves the elevator or stabiliser nose-up with Mach, so the stick force still increases with speed.</li><li>Mach trim inoperative: a reduced maximum Mach number (MEL). If it happens: thrust back, nose up gently, speed brakes.</li></ul>`,
    acts: [['trim:0', 'Mach trim off'], ['trim:1', 'Mach trim on'], ['sM:0.76', 'M 0.76'], ['sM:0.86', 'M 0.86']],
    x: 'Mach tuck: above Mcrit the CP moves aft (and on swept wings the tail downwash changes) → nose-down pitching moment. Remedy: Mach trimmer, trims nose-up as Mach rises.',
    q: { q: 'What is the main cause of Mach tuck?', a: ['The centre of pressure moves aft as the shock moves aft', 'The centre of gravity moves aft as fuel is used', 'The elevator becomes more effective', 'The bow wave pushes the nose down'], c: 0, why: 'Above Mcrit the shock and the area of low pressure move aft, so the CP moves aft and the wing produces a nose-down moment.' } },

  { g: 'Raising the critical Mach number' },
  { t: 'Sweepback', s: 'Only M · cos Λ counts',
    set: { mode: 'sweep', wM: 0.78, lam: 30, lowspd: false, view: 'all' },
    b: `<p>Two aircraft with the same wing section fly at the same Mach number. Only the swept wing is free of shocks.</p>
<ul><li>The pressure on a swept wing depends mainly on the velocity component <b>perpendicular to the quarter-chord line</b>: M · cos Λ (red arrow). The part along the wing (green) does not change the pressures.</li><li>M 0.78 with 30° of sweep: the wing "feels" only M 0.68.</li><li>Simple theory: Mcrit (swept) = Mcrit (straight) ÷ cos Λ. Real wings gain somewhat less.</li><li>Seen another way: the chord along the airflow becomes longer, the thickness stays the same, so the effective <b>thickness-to-chord ratio falls</b> (12 % becomes about 10.4 % at 30°).</li></ul>`,
    acts: [['lam:0', 'No sweep'], ['lam:30', '30°'], ['lam:40', '40°'], ['view:above', 'From above']],
    x: 'Swept wing: effective Mach = M · cos Λ. Mcrit rises to Mcrit / cos Λ (simple theory). Sweep delays the drag rise and lowers the peak drag coefficient.',
    q: { q: 'A wing section has Mcrit 0.70 when unswept. What is the Mcrit with 30° of sweep, according to simple sweep theory?', a: ['About 0.81', 'About 0.61', 'About 0.70', 'About 0.87'], c: 0, why: 'Mcrit swept = Mcrit straight ÷ cos Λ = 0.70 ÷ 0.866 ≈ 0.81.' } },
  { t: 'The price of sweep at low speed', s: 'Spanwise flow, tip stall, pitch-up',
    set: { mode: 'sweep', wM: 0.3, lam: 30, lowspd: true, view: 'above' },
    b: `<p>Slow flight at a high angle of attack. The short lines are wool tufts on the upper surface.</p>
<ul><li>On the swept wing the boundary layer drifts outwards (<b>spanwise flow</b>). It becomes thick near the tips, which also carry high loading.</li><li>The <b>tips stall first</b>. They lie behind the CG, so the CP moves forward and the aircraft can <b>pitch up</b> into a deeper stall. Ailerons lose effect.</li><li>The straight wing stalls first at the root: the ailerons keep working.</li><li>Also: the lift curve is flatter (nose-high approach), CLmax is lower, flaps are less effective. Hence slats, multi-slotted flaps, wing fences and vortex generators.</li></ul>`,
    acts: [['lowspd:1', 'Slow, high angle of attack'], ['lowspd:0', 'Back to cruise']],
    x: 'Swept wing at low speed: spanwise flow, tip stall first, CP moves forward → pitch-up. Lower CLmax and flatter CL–α curve: higher approach attitude.',
    q: { q: 'Why does a swept-back wing tend to pitch up at the stall?', a: ['The tips stall first, so the centre of pressure moves forward', 'The root stalls first, so the centre of pressure moves aft', 'The shock wave moves forward', 'The tailplane stalls first'], c: 0, why: 'The tips of a swept wing lie behind the CG. When they lose lift first, the remaining lift is further forward and the nose rises.' } },
  { t: 'Thin and supercritical aerofoils', s: 'A weaker shock, further aft',
    set: { mode: 'shock', sM: 0.78, aoa: 4.3, foil: 'conv', view: 'section' },
    b: `<p>Compare the two sections at the same Mach number and angle of attack.</p>
<ul><li>A <b>thin section with little camber</b> accelerates the air less: higher Mcrit, but lower CLmax and less room for fuel and spars.</li><li>A <b>supercritical section</b> has a large nose radius, a <b>flat upper surface</b> and strong camber near the trailing edge with a cusped lower surface. The local supersonic Mach number stays moderate, so the <b>shock is weak and well aft</b>: drag divergence and buffet are delayed.</li><li>Use of the gain: a higher cruise Mach, a thicker, lighter wing with more fuel, or less sweep.</li><li>Price: the <b>aft loading</b> gives a strong nose-down pitching moment, balanced by tail download (trim drag).</li></ul>`,
    acts: [['foil:conv', 'Conventional'], ['foil:super', 'Supercritical']],
    x: 'Supercritical aerofoil: flat top, large nose radius, aft camber. Weak shock further aft → higher MDD. Disadvantage: nose-down pitching moment and trim drag.',
    q: { q: 'What is a typical feature of a supercritical aerofoil?', a: ['A relatively flat upper surface', 'A sharp leading edge', 'Its greatest thickness close to the leading edge', 'No camber at all'], c: 0, why: 'The flat upper surface keeps the local supersonic Mach number low, so the shock stays weak.' } },

  { g: 'The buffet limits' },
  { t: 'Low-speed and high-speed buffet', s: 'Two limits at high altitude',
    set: { mode: 'buffet', bM: 0.78, bft: 37000, mass: 52, bank: 0, cg: 25, view: 'all' },
    b: `<p>The board in the sky shows the flight level against the Mach number for the E195-E2.</p>
<ul><li>Left: <b>low-speed buffet</b>, separation as CLmax is reached. CLmax is already reduced by the Mach number.</li><li>Right: <b>high-speed buffet</b>, shock-induced separation.</li><li>Both depend on the lift coefficient the wing must produce: <b>CL = n · W ÷ (0.7 · p · M² · S)</b>, with p the static pressure. At high altitude p is small, so CL is large.</li><li>The green bar is the buffet-free Mach range at this level.</li></ul>`,
    acts: [['bM:0.6', 'Slow'], ['bM:0.78', 'Cruise'], ['bM:0.86', 'Fast']],
    x: 'Low-speed buffet = approach to CLmax (stall). High-speed buffet = shock-induced separation. Both depend on the required CL = n·W / (0.7·p·M²·S).',
    q: { q: 'What causes high-speed buffet?', a: ['Shock-induced separation of the boundary layer', 'Flow separation at CLmax at low Mach number', 'Flutter of the ailerons', 'Turbulence from the engines'], c: 0, why: 'Above Mcrit a strong shock separates the boundary layer. The unsteady wake shakes the aircraft.' } },
  { t: 'What narrows the buffet-free range', s: 'Mass, altitude, load factor, CG',
    set: { mode: 'buffet', bM: 0.78, bft: 37000, mass: 52, bank: 0, cg: 25, view: 'all' },
    b: `<p>Anything that increases the required CL brings both limits closer together:</p>
<ul><li><b>Higher mass</b> (the margin grows as fuel burns).</li><li><b>Higher altitude</b> (lower static pressure).</li><li><b>Load factor and bank</b>: low-speed buffet at a higher speed, high-speed buffet at a lower Mach. At 40° bank the low-speed buffet speed is about 14 % higher.</li><li><b>Forward CG</b>: more tail download, so more wing lift, like extra mass.</li><li>A gust that raises the angle of attack.</li></ul>
<p><b>Descending</b> raises the pressure, lowers the required CL and widens the range: the most effective cure when buffet appears at altitude.</p>`,
    acts: [['mass:60', 'Heavy, 60 t'], ['bank:40', 'Bank 40°'], ['gust:1', 'Gust'], ['bft:31000', 'Descend to FL 310']],
    x: 'Narrower buffet margin: higher mass, higher altitude, bank/load factor, forward CG, gusts. Wider: descend, burn fuel, aft CG.',
    q: { q: 'An aircraft cruises close to its buffet limits. Which action increases the buffet margin most effectively?', a: ['Descending to a lower flight level', 'Climbing to a higher flight level', 'Banking to turn away from turbulence', 'Moving the CG forward'], c: 0, why: 'Lower down the static pressure is higher, so the required CL is smaller and both buffet limits move apart.' } },
  { t: 'The coffin corner', s: 'The aerodynamic ceiling',
    set: { mode: 'buffet', bM: 0.74, bft: 44500, mass: 58, bank: 0, cg: 25, view: 'corner' },
    b: `<p>With increasing altitude the two limits close in until they meet at 1 g: the <b>aerodynamic ceiling</b>.</p>
<ul><li>The region where stall and Mach buffet nearly coincide is the <b>coffin corner</b>. Any gust or bank causes buffet or a stall.</li><li>A higher mass lowers the aerodynamic ceiling.</li><li>The aerodynamic ceiling is not the same as the <b>thrust-limited</b> ceiling, which depends on the engines. Here the certified limit is FL 410 anyway.</li></ul>`,
    acts: [['mass:46', 'Light, 46 t'], ['mass:58', 'Heavy, 58 t'], ['bank:25', 'Bank 25°'], ['bank:0', 'Wings level']],
    x: 'Coffin corner = altitude where low-speed and high-speed buffet meet (aerodynamic ceiling, 1 g). Higher mass → lower aerodynamic ceiling.',
    q: { q: 'What happens to the aerodynamic ceiling when the mass increases?', a: ['It decreases', 'It increases', 'It stays the same', 'It only changes with temperature'], c: 0, why: 'More mass needs a higher CL at every Mach number. The two buffet limits meet at a lower altitude.' } },
  { t: 'The 1.3 g buffet margin and MMO', s: 'Room for a gust',
    set: { mode: 'buffet', bM: 0.78, bft: 39000, mass: 52, bank: 0, cg: 25, view: 'all' },
    b: `<p>Operators keep a margin of <b>0.3 g</b> to buffet onset: enough for a moderate gust or a level turn at about 40° bank (n = 1 ÷ cos 40° ≈ 1.3). The dotted curve is the 1.3 g boundary.</p>
<ul><li>The <b>1.3 g buffet margin altitude</b> is the highest level at which 1.3 g is available. It rises as fuel is burnt.</li><li><b>MMO</b> (here 0.82) is set below the Mach number of buffet in 1 g flight, to leave a margin for gusts and upsets. Beyond it: light buffet first, growing heavier, possibly Mach tuck.</li><li>VMO protects the structure lower down (flutter, loads); MMO protects against compressibility effects high up.</li></ul>`,
    acts: [['bank:40', 'Bank 40° (1.3 g)'], ['bank:0', 'Wings level'], ['bft:41000', 'FL 410'], ['bft:35000', 'FL 350']],
    x: '1.3 g buffet margin: 0.3 g to buffet onset, covers a 40° bank turn or a moderate gust. MMO lies below the 1 g Mach buffet; above it compressibility effects.',
    q: { q: 'An aircraft must have a 1.3 g buffet margin. Which bank angle in a level turn uses up this margin?', a: ['About 40°', 'About 30°', 'About 50°', 'About 60°'], c: 0, why: 'In a level turn n = 1 / cos φ. 1 / cos 40° ≈ 1.31.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let curLes = -1;
function buildLessons() {
  let i = 0;
  $('#lessons').innerHTML = LESSONS.map(l => l.g ? `<p class="lgrp">${l.g}</p>` : (() => { const k = i++; return `<div class="lc" data-l="${k}"><button type="button" aria-expanded="false"><span class="n">${k + 1}</span><span><b>${l.t}</b><small>${l.s}</small></span></button><div class="lb">${l.b}${l.acts ? `<div class="acts">${l.acts.map(([v, n]) => `<button type="button" class="btn" data-go="${v}">${n}</button>`).join('')}</div>` : ''}${l.x ? `<div class="ar-exam"><b>Exam tip</b> ${l.x}</div>` : ''}${l.q ? `<div class="quiz"><p class="q">${l.q.q}</p>${l.q.a.map((a, j) => `<button type="button" data-j="${j}">${a}</button>`).join('')}<p class="why"></p></div>` : ''}</div></div>`; })()).join('');
  $$('.lc>button').forEach(b => b.addEventListener('click', () => { const k = +b.parentNode.dataset.l; openLesson(curLes === k ? -1 : k); }));
  $$('.lc [data-go]').forEach(b => b.addEventListener('click', () => act(b.dataset.go)));
  // Antworten gemischt anzeigen (die richtige ist im Text immer die erste)
  $$('.quiz').forEach((q, qi) => { const Q = lessonItems[+q.closest('.lc').dataset.l].q, bs = [...q.querySelectorAll('button')], why = q.querySelector('.why'), rot = (qi * 3 + 1) % bs.length;
    bs.slice(rot).concat(bs.slice(0, rot)).forEach(b => q.insertBefore(b, why));
    bs.forEach(b => b.addEventListener('click', () => { const j = +b.dataset.j;
      bs.forEach(x => { x.disabled = true; const jj = +x.dataset.j; if (jj === Q.c) x.classList.add('ok'); else if (jj === j) x.classList.add('bad'); });
      q.querySelector('.why').innerHTML = (j === Q.c ? '<b>Right.</b> ' : '<b>Not quite.</b> ') + Q.why; })); });
}
// Werte, die eine Lektion setzen kann (der Rest bleibt)
const LES_KEYS = ['M', 'ft', 'dT', 'run', 'sM', 'aoa', 'foil', 'press', 'trim', 'vg', 'wM', 'lam', 'lowspd', 'bM', 'bft', 'mass', 'bank', 'cg'];
function openLesson(k) {
  curLes = k;
  $$('.lc').forEach(c => { const on = +c.dataset.l === k; c.classList.toggle('on', on); c.querySelector('button').setAttribute('aria-expanded', on); });
  if (k < 0) return;
  const s = lessonItems[k].set || {};
  if (s.mode === 'shock') { S.press = true; S.vg = false; S.trim = true; }
  if (s.mode === 'sweep') S.lowspd = false;
  if (s.mode === 'buffet') S.gust = -1;
  for (const n of LES_KEYS) if (s[n] !== undefined) S[n] = s[n];
  setMode(s.mode, s.view || 'all');
  if (s.tab) Rahmen.show(s.tab);
  S.play = true; syncUi();
  const card = document.querySelector(`.lc[data-l="${k}"]`);
  if (card) requestAnimationFrame(() => card.scrollIntoView({ block: matchMedia('(max-width:820px)').matches ? 'start' : 'nearest', behavior: 'smooth' }));
}
// Knöpfe in den Lektionen: «tab:…», «view:…», «run:…», «gust:1» oder «Wert:Zahl» (stellt den Teil des Werts ein)
const KEY_MODE = { M: 'mach', ft: 'mach', dT: 'mach', sM: 'shock', aoa: 'shock', foil: 'shock', press: 'shock', trim: 'shock', vg: 'shock', wM: 'sweep', lam: 'sweep', lowspd: 'sweep', bM: 'buffet', bft: 'buffet', mass: 'buffet', bank: 'buffet', cg: 'buffet' };
function act(g) {
  const [k, v] = g.split(':');
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); return; }
  if (k === 'flow') { S.flow = v === '1'; syncUi(); return; }
  if (k === 'run') { S.run = v; setMode('mach', S.mode === 'mach' ? S.view : 'side'); S.play = true; syncUi(); return; }
  if (k === 'gust') { if (S.mode !== 'buffet') setMode('buffet', 'all'); S.gust = 0; syncUi(); return; }
  const num = ['foil'].includes(k) ? v : ['press', 'trim', 'vg', 'lowspd'].includes(k) ? v === '1' : +v;
  S[k] = num;
  if (k === 'M' || k === 'ft' || k === 'dT') S.run = 'free';
  if (k === 'lowspd') S.wM = num ? 0.3 : 0.78;
  const m = KEY_MODE[k];
  if (m && S.mode !== m) setMode(m, m === 'shock' && k === 'trim' ? 'aircraft' : 'all'); else refresh();
  S.play = true; syncUi();
}
