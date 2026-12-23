// Lektionen: Watch · Try it · Exam tip · Question. «set» stellt Reiter, Luftraum, Wolken und Ansicht ein (alles andere fällt auf DEF zurück).
// Inhalt nach SERA.5001 (Tabelle S5-1), SERA.5005, SERA.5010 und GM1 SERA.5010(c).
const LESSONS = [
  { g: 'VMC: see and be seen' },
  { t: 'Flying by looking out', s: 'What VMC means', labels: ['Traffic'],
    set: { mode: 'min', view: 'pilot', alt: 5500, dh: 2200, tr: 'cross' },
    b: `<p>Under <b>visual flight rules</b> you avoid other aircraft by <b>seeing</b> them. That only works in good weather and with some distance from cloud.</p>
<p><b>Visual meteorological conditions (VMC)</b> are the minimum values for visibility and distance from cloud. Below them only IFR or special VFR is possible.</p>
<ul><li>VMC describes the weather. VFR and IFR are the rules you fly by.</li><li>IFR flights also fly in VMC, and there they look out as well.</li></ul>`,
    acts: [['view:pilot', 'Pilot’s view'], ['view:near', 'Behind the aircraft'], ['view:side', 'From the side']],
    x: 'VMC and IMC are weather. VFR and IFR are rules. An IFR flight in VMC is still an IFR flight.',
    q: { q: 'What does VMC describe?', a: ['Minimum visibility and distance from cloud', 'The flight rules of a private pilot', 'Weather in which IFR is not allowed', 'The equipment needed for visual flight'], c: 0, why: 'VMC is expressed in visibility, distance from cloud and ceiling. The rules you fly by are VFR or IFR.' } },
  { t: 'The bubble', s: '1,500 m and 1,000 ft', labels: ['To the cloud'],
    set: { mode: 'min', view: 'side', alt: 5500, dh: 2000 },
    b: `<p>Keep a bubble around the aircraft free of cloud: <b>1,500 m to the side</b> and <b>1,000 ft (300 m) up and down</b>.</p>
<p>It applies in classes B, C, D and E at all levels. It also applies in F and G above the low band, which comes later.</p>
<ul><li>Move the cloud into the bubble and watch it turn red.</li><li>The bubble is wide and flat: 3,000 m across, 600 m high.</li></ul>`,
    acts: [['dh:2000', 'Cloud at 2,000 m'], ['dh:1500', 'At 1,500 m'], ['dh:800', 'At 800 m'], ['view:above', 'From above']],
    x: 'Horizontal in metres: 1,500 m. Vertical in feet: 1,000 ft, about 300 m. Do not mix them up.',
    q: { q: 'Which distance from cloud applies in class E at 5,500 ft?', a: ['1,500 m horizontally and 1,000 ft vertically', '1,000 m horizontally and 1,500 ft vertically', 'Clear of cloud', '1 NM horizontally and 500 ft vertically'], c: 0, why: 'SERA table S5-1: 1,500 m horizontally and 300 m (1,000 ft) vertically.' } },
  { t: 'Above and below', s: 'On top is legal too', labels: ['To the cloud'],
    set: { mode: 'min', view: 'side', alt: 6500, cl: 'below', dv: 1000 },
    b: `<p>1,000 ft also counts <b>above a layer</b>. In class E at 6,500 ft you may fly VFR over a closed deck, as long as the bubble stays free and you have 5 km visibility.</p>
<p>The table does not ask for sight of the surface here. Your licence, national rules or your own plan may still forbid it: <b>how do you get down?</b></p>
<ul><li>Below a layer the same 1,000 ft applies.</li></ul>`,
    acts: [['cl:below', 'Above the layer'], ['cl:above', 'Below the layer'], ['dv:1000', '1,000 ft'], ['dv:500', '500 ft']],
    x: '«Surface in sight» stands in the table only for classes F and G in the low band.',
    q: { q: 'You cruise in class E below a layer with its base at 6,000 ft AMSL. What is the highest legal altitude?', a: ['5,000 ft', '5,500 ft', '5,900 ft', '4,500 ft'], c: 0, why: '1,000 ft vertical distance: 6,000 minus 1,000 ft.' } },
  { t: 'Why 1,500 m?', s: 'Someone may come out of it', labels: ['Traffic'],
    set: { mode: 'min', view: 'side', alt: 5500, dh: 1500, tr: 'cross', sp: 180 },
    b: `<p>An airliner under IFR flies inside the cloud. When it comes out, nobody has seen the other before.</p>
<p>At <b>180 kt</b> it covers 1,500 m in <b>16 seconds</b>. To see it, recognise the danger and turn away takes about <b>12.5 seconds</b> (FAA figure).</p>
<ul><li>At 250 kt only 12 seconds are left.</li><li>At 500 m from cloud you have no chance.</li></ul>`,
    acts: [['dh:1500|sp:180', '1,500 m, 180 kt'], ['dh:1500|sp:250', '1,500 m, 250 kt'], ['dh:500|sp:180', '500 m, 180 kt'], ['view:pilot', 'Pilot’s view']],
    x: 'In class E, IFR flights are separated from IFR flights only. From VFR they are kept apart by looking out.',
    q: { q: 'Why must a VFR flight in class E stay 1,500 m away from cloud?', a: ['An IFR flight can come out of the cloud', 'Turbulence is always severe there', 'The transponder does not work near cloud', 'The altimeter shows an error near cloud'], c: 0, why: 'IFR flights use the cloud, and in class E they are not separated from VFR traffic.' } },
  { t: '5 km visibility', s: 'Head-on takes twice the speed', labels: ['Traffic', 'Visibility'],
    set: { mode: 'min', view: 'pilot', alt: 5500, cl: 'none', vis: 5000, tr: 'head', sp: 250 },
    b: `<p>Below 10,000 ft you need <b>5 km flight visibility</b>. Two aircraft that meet head-on close with the sum of both speeds.</p>
<p>110 kt and 250 kt make 360 kt: 5 km last <b>27 seconds</b>. With 1,500 m only 8 seconds remain.</p>
<ul><li>In the pilot’s view the airliner appears out of the haze as a small dot that does not move sideways.</li></ul>`,
    acts: [['vis:5000', '5 km'], ['vis:1500', '1,500 m'], ['view:pilot', 'Pilot’s view'], ['view:side', 'From the side']],
    x: '5 km applies below 10,000 ft AMSL in every class where VFR is allowed.',
    q: { q: 'What flight visibility does VFR need in class D at 7,000 ft AMSL?', a: ['5 km', '8 km', '1,500 m', '3 km'], c: 0, why: 'Below 10,000 ft AMSL the table asks for 5 km.' } },
  { t: '8 km from 10,000 ft', s: 'No 250 kt limit up there', labels: ['Traffic', 'Visibility'],
    set: { mode: 'min', view: 'side', alt: 10500, cl: 'none', vis: 8000, tr: 'head', sp: 300, kt: 130 },
    b: `<p>At and above <b>10,000 ft AMSL</b> you need <b>8 km</b>. The distances from cloud stay the same.</p>
<p>The reason is speed. Below 10,000 ft the speed limit is 250 kt IAS for most flights. Above it the traffic is faster.</p>
<ul><li>If the transition altitude is lower than 10,000 ft, use FL 100 instead of 10,000 ft.</li></ul>`,
    acts: [['alt:10500|vis:8000', '10,500 ft, 8 km'], ['alt:10500|vis:5000', '10,500 ft, 5 km'], ['alt:9500|vis:5000', '9,500 ft, 5 km']],
    x: '10,000 ft counts as «at and above»: exactly at 10,000 ft you already need 8 km.',
    q: { q: 'You are VFR in class C at FL 120. What are the minima?', a: ['8 km, 1,500 m horizontally, 1,000 ft vertically', '5 km, 1,500 m horizontally, 1,000 ft vertically', '8 km and clear of cloud', '5 km and clear of cloud'], c: 0, why: 'At and above 10,000 ft: 8 km. The distance from cloud does not change.' } },

  { g: 'Close to the ground' },
  { t: 'The low band', s: '3,000 ft or 1,000 ft above terrain', labels: ['3,000 ft', '1,000 ft'],
    set: { mode: 'min', view: 'band', alt: 4000, cl: 'none', band: true },
    b: `<p>The table has a low band. It reaches up to <b>3,000 ft AMSL</b> or <b>1,000 ft above terrain</b>, whichever is <b>higher</b>.</p>
<p>Over low ground the limit is flat (<b>blue</b>). Where the terrain is higher than 2,000 ft, the limit follows the hills (<b>orange</b>).</p>
<ul><li>Over a summit of 6,000 ft the band ends at 7,000 ft.</li><li>Near Bern the ground is at about 1,700 ft, so 3,000 ft applies.</li></ul>`,
    acts: [['view:band', 'Towards the Alps'], ['view:bandlow', 'Close to the hills']],
    x: 'Compare both values and take the higher one. The change happens where the ground is at 2,000 ft.',
    q: { q: 'The terrain is at 4,500 ft AMSL. Up to which altitude does the low band reach?', a: ['5,500 ft', '3,000 ft', '7,500 ft', '4,500 ft'], c: 0, why: '4,500 plus 1,000 = 5,500 ft, which is higher than 3,000 ft.' } },
  { t: 'Clear of cloud in F and G', s: 'And the surface in sight', labels: ['To the cloud'],
    set: { mode: 'min', view: 'side', cls: 'G', alt: 2700, cl: 'above', dv: 300 },
    b: `<p>In the low band of <b>class F and G</b> the bubble disappears. You must stay <b>clear of cloud</b> and keep the <b>surface in sight</b>.</p>
<p>Few IFR flights use this airspace so close to the ground. Visibility stays at <b>5 km</b>.</p>
<ul><li>Clear of cloud means you are not in it. No distance is written down.</li><li>Higher up in class G the bubble is back.</li></ul>`,
    acts: [['alt:2700', '2,700 ft'], ['alt:3500', '3,500 ft'], ['view:near', 'Behind the aircraft'], ['view:pilot', 'Pilot’s view']],
    x: '«Clear of cloud and with the surface in sight»: only F and G, only in the low band.',
    q: { q: 'Class G, 2,500 ft AMSL, ground at 800 ft. Which distance from cloud applies?', a: ['Clear of cloud, with the surface in sight', '1,500 m and 1,000 ft', '1,000 ft vertically only', 'No rule applies'], c: 0, why: '2,500 ft lies below 3,000 ft, so in class G the low band applies.' } },
  { t: 'Not in C, D and E', s: 'Same height, other class', labels: ['To the cloud'],
    set: { mode: 'min', view: 'side', cls: 'E', alt: 2700, cl: 'above', dv: 300 },
    b: `<p>Same place, same cloud, but the airspace is now <b>class E</b>. The bubble of 1,500 m and 1,000 ft applies down to the ground.</p>
<p>Controlled airspace belongs to IFR flights as well. That is why classes B to E have no relief near the ground.</p>
<ul><li>Switch between the classes and watch the values.</li></ul>`,
    acts: [['cls:G', 'Class G'], ['cls:E', 'Class E'], ['cls:D', 'Class D'], ['dv:1000', 'Cloud 1,000 ft above']],
    x: 'Read the class first, then the altitude. Many exam questions hide a class D or E at low level.',
    q: { q: 'You fly in class E, 1,500 ft above ground. The cloud base is 700 ft above you. Is that VMC?', a: ['No, 1,000 ft vertical distance is required', 'Yes, you are clear of cloud', 'Yes, below 3,000 ft no distance applies', 'Yes, if you fly slower than 140 kt'], c: 0, why: 'Classes B to E keep 1,500 m and 1,000 ft at every height.' } },
  { t: 'Less than 5 km', s: '1,500 m, if the authority allows it', labels: ['Visibility'],
    set: { mode: 'min', view: 'side', cls: 'G', alt: 2700, cl: 'none', vis: 1500, kt: 110, red: true, turn: true },
    b: `<p>In the low band of F and G the authority may allow flight visibility down to <b>1,500 m</b>. The condition: <b>140 kt IAS or less</b>, so that you can still see and avoid. Or a place where you hardly ever meet anyone.</p>
<p>The drawn line is a turn back with 30° of bank, after 5 seconds to decide. At 110 kt it fits into 1,500 m.</p>
<ul><li>At 180 kt the turn is wider than you can see.</li><li>Your AIP tells you whether the lower value is allowed.</li></ul>`,
    acts: [['kt:110', '110 kt'], ['kt:140', '140 kt'], ['kt:180', '180 kt'], ['red:0', 'Without the permission'], ['red:1', 'With the permission']],
    x: 'Without permission from the authority it stays 5 km. The speed limit for 1,500 m is 140 kt IAS.',
    q: { q: 'The authority allows 1,500 m flight visibility in class G at low level. At which speed?', a: ['140 kt IAS or less', '160 kt IAS or less', '250 kt IAS or less', '100 kt IAS or less'], c: 0, why: 'At 140 kt IAS or less there is time to see other traffic and obstacles.' } },
  { t: 'Helicopters: 800 m', s: 'They can stop', labels: ['Visibility'],
    set: { mode: 'min', view: 'side', cls: 'G', alt: 2500, cl: 'none', vis: 800, ac: 'h145', kt: 60, red: true, turn: true },
    b: `<p>Helicopters may be allowed to fly with less than 1,500 m, but <b>not less than 800 m</b>. They must fly at a speed that leaves time to see and avoid.</p>
<p>At 60 kt the H145 turns back within about 330 m, and it can even stop in the air.</p>
<ul><li>Some flights may go lower than 800 m in special cases, for example medical flights or firefighting.</li></ul>`,
    acts: [['ac:h145|kt:60', 'H145, 60 kt'], ['ac:h145|kt:130', 'H145, 130 kt'], ['ac:c172|kt:110', 'Cessna 172, 110 kt']],
    x: 'Helicopter: 800 m. Aeroplane: 1,500 m. The same pair comes back with special VFR.',
    q: { q: 'What is normally the lowest visibility the authority can allow a helicopter in class G?', a: ['800 m', '1,500 m', '500 m', '3 km'], c: 0, why: '800 m, if it is manoeuvred at a speed that gives time to see and avoid.' } },
  { t: 'Class A and FL 195', s: 'Where VFR ends', labels: [],
    set: { mode: 'min', view: 'near', cls: 'A', alt: 12500, cl: 'none' },
    b: `<p>In <b>class A</b> VFR is <b>not allowed</b>, however good the weather is. The table shows values for class A only as guidance.</p>
<p>Above <b>FL 195</b> VFR flights need reserved airspace or a special permission.</p>
<ul><li>In class B VFR is allowed. The same minima apply as in C, D and E.</li></ul>`,
    acts: [['cls:A', 'Class A'], ['cls:B', 'Class B'], ['cls:C', 'Class C']],
    x: 'Class A: IFR only. A perfect blue sky does not change that.',
    q: { q: 'Visibility 50 km, no cloud, class A airspace. May you enter VFR?', a: ['No, class A is for IFR only', 'Yes, VMC exist', 'Yes, with a transponder', 'Yes, below 140 kt'], c: 0, why: 'The class decides. VFR is not permitted in class A.' } },

  { g: 'In the control zone' },
  { t: '1,500 ft and 5 km', s: 'The two limits at the aerodrome', labels: ['Control zone', 'Ceiling'],
    set: { mode: 'ctr', view: 'over', ceil: 2500, gv: 8000 },
    b: `<p>In a <b>control zone</b> VMC are not enough. A VFR flight may not take off, land or enter the traffic circuit when the <b>ceiling is below 1,500 ft</b> or the <b>ground visibility is below 5 km</b>.</p>
<p>The only way out is a <b>special VFR clearance</b>.</p>
<ul><li>One of the two values is enough to stop you.</li><li>The heights count above the aerodrome.</li></ul>`,
    acts: [['ceil:2500|gv:8000', '2,500 ft, 8 km'], ['ceil:1400|gv:8000', '1,400 ft, 8 km'], ['ceil:2500|gv:4000', '2,500 ft, 4 km'], ['view:slot', 'Near the aerodrome']],
    x: 'Ceiling 1,500 ft (450 m) and ground visibility 5 km. The word is «or»: one value below is enough.',
    q: { q: 'Control zone: ceiling 1,300 ft, ground visibility 10 km. May you take off VFR without a special clearance?', a: ['No, the ceiling is below 1,500 ft', 'Yes, the visibility is above 5 km', 'Yes, if you stay clear of cloud', 'Yes, below 140 kt'], c: 0, why: 'The ceiling must be at least 1,500 ft and the visibility at least 5 km. Both count.' } },
  { t: 'What is a ceiling?', s: 'More than half the sky', labels: ['Cloud base'],
    set: { mode: 'ctr', view: 'slot', ceil: 1200, cov: 'SCT' },
    b: `<p>The <b>ceiling</b> is the height of the <b>lowest layer that covers more than half of the sky</b>, below 20,000 ft.</p>
<p>In a METAR that is <b>BKN</b> or <b>OVC</b>. FEW and SCT are no ceiling, however low they are.</p>
<ul><li>SCT012 BKN040: the ceiling is 4,000 ft.</li><li>You still have to keep your distance from the scattered cloud.</li></ul>`,
    acts: [['cov:FEW', 'FEW'], ['cov:SCT', 'SCT'], ['cov:BKN', 'BKN'], ['cov:OVC', 'OVC']],
    x: 'Read the METAR from the left. The first BKN or OVC is the ceiling.',
    q: { q: 'METAR: FEW008 SCT014 BKN025 OVC060. What is the ceiling?', a: ['2,500 ft', '800 ft', '1,400 ft', '6,000 ft'], c: 0, why: 'BKN025 is the first layer that covers more than half of the sky.' } },
  { t: 'Ground or flight visibility', s: 'Two different numbers', labels: ['Control zone'],
    set: { mode: 'ctr', view: 'tower', ceil: 3000, gv: 4000 },
    b: `<p><b>Ground visibility</b> is reported at the aerodrome by an accredited observer or an automatic system. <b>Flight visibility</b> is what you see forward from the cockpit.</p>
<p>For take-off, landing and the circuit in a control zone the <b>ground visibility</b> counts. En route the <b>flight visibility</b> counts.</p>
<ul><li>Haze near the ground: 4 km on the ground, 10 km for the pilot above it. You still need special VFR to land.</li></ul>`,
    acts: [['gv:8000|view:tower', '8 km from the tower'], ['gv:4000|view:tower', '4 km'], ['gv:1500|view:tower', '1,500 m'], ['view:pilot', 'Pilot’s view']],
    x: 'Ground visibility: observer. Flight visibility: pilot. The control zone limit of 5 km is ground visibility.',
    q: { q: 'Who determines the flight visibility?', a: ['The pilot, looking forward from the cockpit', 'The tower', 'The meteorological observer', 'The runway sensor'], c: 0, why: 'Flight visibility is the visibility forward from the cockpit of an aircraft in flight.' } },
  { t: 'The slot under the cloud', s: 'Why 1,500 ft?', labels: ['Room'],
    set: { mode: 'ctr', view: 'slot', ceil: 1500, gv: 8000 },
    b: `<p>From below, the minimum height leaves you <b>500 ft</b> above ground. From above, the cloud pushes you <b>1,000 ft</b> down. With a ceiling of <b>1,500 ft</b> exactly nothing is left.</p>
<p>The coloured disc shows the room for the circuit. With 2,500 ft it is 1,000 ft high.</p>
<ul><li>Over a built-up area the minimum is 1,000 ft above the highest obstacle within 600 m. Then you need a ceiling of 2,000 ft.</li></ul>`,
    acts: [['ceil:2500', '2,500 ft'], ['ceil:2000', '2,000 ft'], ['ceil:1500', '1,500 ft'], ['ceil:1200', '1,200 ft']],
    x: '500 ft minimum height plus 1,000 ft from cloud: 1,500 ft.',
    q: { q: 'Ceiling 2,200 ft in a class D control zone. How high can you fly the circuit under VFR?', a: ['1,200 ft above aerodrome', '2,100 ft above aerodrome', '1,700 ft above aerodrome', '700 ft above aerodrome'], c: 0, why: '2,200 minus 1,000 ft distance from cloud.' } },

  { g: 'Special VFR' },
  { t: 'The exception', s: 'VFR below VMC, with a clearance', labels: ['Control zone'],
    set: { mode: 'ctr', view: 'over', ceil: 1000, gv: 3500 },
    b: `<p><b>Special VFR</b> is a VFR flight that <b>air traffic control</b> clears to operate <b>within a control zone</b> in conditions <b>below VMC</b>.</p>
<p>It exists only in a control zone. Outside, the normal table applies to you again.</p>
<ul><li>The controller may offer it, but <b>you</b> decide whether you want to fly in this weather.</li><li>By day only, unless the authority permits it at night.</li></ul>`,
    acts: [['ceil:2500|gv:8000', 'Good weather'], ['ceil:1000|gv:3500', 'Below VMC'], ['ceil:400|gv:3500', 'Too low'], ['view:pilot', 'Pilot’s view']],
    x: 'Control zone and clearance: both words must be in the answer. There is no special VFR in class G or in a TMA.',
    q: { q: 'Where can you fly special VFR?', a: ['Within a control zone, with an ATC clearance', 'In every controlled airspace', 'In class G below 3,000 ft', 'Everywhere below 140 kt'], c: 0, why: 'A special VFR flight is cleared by ATC to operate within a control zone in conditions below VMC.' } },
  { t: 'What the pilot must keep', s: '1,500 m, clear of cloud, 140 kt', labels: ['Room', 'Ceiling'],
    set: { mode: 'ctr', view: 'near', ceil: 900, gv: 2000, t: 118 },
    b: `<p>Under special VFR the pilot must stay <b>clear of cloud</b>, with the <b>surface in sight</b>, have a <b>flight visibility of at least 1,500 m</b> and fly at <b>140 kt IAS or less</b>.</p>
<p>So the bubble is gone and you may fly just below the cloud. The minimum heights still apply, except for take-off and landing.</p>
<ul><li>For a helicopter the visibility is 800 m.</li></ul>`,
    acts: [['view:near', 'Behind the aircraft'], ['view:pilot', 'Pilot’s view'], ['view:slot', 'Near the aerodrome'], ['gv:5000', '5 km']],
    x: 'Pilot: clear of cloud, surface in sight, 1,500 m (helicopter 800 m), 140 kt.',
    q: { q: 'Which speed limit applies to a special VFR flight?', a: ['140 kt IAS', '250 kt IAS', '160 kt IAS', '100 kt IAS'], c: 0, why: 'SERA.5010: at a speed of 140 kt IAS or less, to see other aircraft and obstacles in time.' } },
  { t: 'When the controller must refuse', s: '1,500 m and 600 ft', labels: ['Ceiling', '600 ft'],
    set: { mode: 'ctr', view: 'slot', ceil: 600, gv: 1500 },
    b: `<p>The controller may not clear a special VFR flight to take off, land or enter the circuit when the <b>ground visibility is below 1,500 m</b> (helicopter 800 m) or the <b>ceiling is below 600 ft</b> (180 m).</p>
<p>At 600 ft and 1,500 m it is just possible. One step less and the answer is no.</p>
<ul><li>The lower ring at the ruler is 600 ft, the upper one 1,500 ft.</li></ul>`,
    acts: [['ceil:600|gv:1500', '600 ft, 1,500 m'], ['ceil:500|gv:1500', '500 ft, 1,500 m'], ['ceil:600|gv:1200', '600 ft, 1,200 m'], ['ceil:600|gv:1200|ac:h145', '1,200 m, helicopter']],
    x: 'Three pairs: 5 km and 1,500 ft for VFR. 1,500 m and 600 ft for special VFR. 800 m and 600 ft for helicopters.',
    q: { q: 'Ground visibility 2,000 m, ceiling 500 ft. Can you get a special VFR clearance to land?', a: ['No, the ceiling is below 600 ft', 'Yes, the visibility is above 1,500 m', 'Yes, below 140 kt', 'Only with two pilots'], c: 0, why: 'Both limits must be met: 1,500 m and 600 ft.' } },
  { t: 'Waiting for an IFR flight', s: 'Now you are separated', labels: ['IFR arrival', 'You'],
    set: { mode: 'ctr', view: 'over', ceil: 1200, gv: 3000, ifr: true },
    b: `<p>Below VMC nobody can rely on looking out. So the controller <b>separates special VFR flights from IFR flights</b>, and normally from each other.</p>
<p>That costs time. The airliner lands first and you wait <b>outside the control zone</b> until you are cleared.</p>
<ul><li>In normal VFR in class D you would only get traffic information about it.</li><li>Outside, the normal minima apply while you wait.</li></ul>`,
    acts: [['ifr:1', 'With an IFR arrival'], ['ifr:0', 'Without'], ['view:over', 'Control zone'], ['view:near', 'Behind the aircraft']],
    x: 'Class D: VFR is not separated from IFR. Special VFR is.',
    q: { q: 'From which traffic does ATC separate a special VFR flight?', a: ['From IFR flights, and normally from other special VFR flights', 'From nobody, only traffic information is given', 'Only from military flights', 'Only from departing flights'], c: 0, why: 'SERA.8005: between IFR and special VFR, and between special VFR flights unless the authority prescribes otherwise.' } },
  { t: 'Only crossing', s: 'What you see counts', labels: ['Control zone', 'You'],
    set: { mode: 'ctr', view: 'over', ceil: 1300, gv: 1200, op: 'cross' },
    b: `<p>You want to cross the control zone and not land. The ground visibility is <b>1,200 m</b>, too little for landing.</p>
<p>The controller can still clear the crossing if you report a <b>flight visibility of at least 1,500 m</b> (helicopter 800 m). Fog on the runway does not have to stop you 1,000 ft above it.</p>
<ul><li>In the model the crossing aircraft sees 1,500 m or more.</li></ul>`,
    acts: [['op:cross', 'Cross the zone'], ['op:land', 'Land']],
    x: 'Ground visibility limits take-off, landing and circuit. For a crossing the pilot’s flight visibility counts.',
    q: { q: 'Ground visibility 1,000 m. You report 3 km flight visibility and want to cross the control zone. What is possible?', a: ['A special VFR clearance to cross, but not to land', 'Nothing, the zone is closed for VFR', 'Crossing without a clearance', 'Landing below 140 kt'], c: 0, why: 'GM1 SERA.5010(c): the crossing can be cleared on the reported flight visibility.' } },

  { g: 'Night and judgement' },
  { t: 'VFR at night', s: 'Stricter than by day', labels: ['To the cloud', 'Visibility'],
    set: { mode: 'min', view: 'side', cls: 'E', alt: 4500, cl: 'above', dv: 1500, night: true },
    b: `<p>If the authority permits night VFR, more is needed: a <b>ceiling of at least 1,500 ft</b>, no reduced visibility, and in the low band the <b>surface in sight</b> all the time.</p>
<p>At night you see a cloud only when the lights behind it disappear.</p>
<ul><li>Outside the vicinity of the aerodrome: flight plan and two-way radio.</li><li>Minimum height: 1,000 ft above the highest obstacle within 8 km, over mountains 2,000 ft.</li></ul>`,
    acts: [['night:0', 'By day'], ['night:1', 'At night'], ['view:pilot', 'Pilot’s view'], ['dv:500', 'Cloud 500 ft above']],
    x: 'At night: ceiling 1,500 ft, 5 km also in class G, 1,000 ft within 8 km (2,000 ft over high terrain).',
    q: { q: 'Which minimum height applies to night VFR over high terrain or mountains?', a: ['2,000 ft above the highest obstacle within 8 km', '1,000 ft above the highest obstacle within 600 m', '500 ft above ground', '3,000 ft above ground'], c: 0, why: 'SERA.5005(c): 2,000 ft over high terrain or in mountains, elsewhere 1,000 ft, within 8 km of the aircraft.' } },
  { t: 'Special VFR at night', s: 'Normally not', labels: ['Ceiling'],
    set: { mode: 'ctr', view: 'slot', ceil: 1200, gv: 4000, night: true },
    b: `<p>Special VFR is for the <b>day</b>, unless the authority permits it at night.</p>
<p>Here the ceiling is 1,200 ft. By day you could ask for special VFR. At night the answer is no.</p>
<ul><li>Switch the light and the permission and compare.</li></ul>`,
    acts: [['night:1|auth:0', 'At night'], ['night:0', 'By day'], ['night:1|auth:1', 'Night, permitted']],
    x: 'SERA.5010: «by day only, unless otherwise permitted by the competent authority».',
    q: { q: 'It is night, the ceiling is 1,200 ft and the authority has given no permission. Can the controller clear special VFR?', a: ['No, special VFR is normally for daytime', 'Yes, above 600 ft it is possible', 'Yes, with landing lights', 'Yes, below 140 kt'], c: 0, why: 'Without permission from the authority special VFR ends with the day.' } },
  { t: 'Judging the distance', s: 'Eleven degrees', labels: ['To the cloud', 'Visibility'],
    set: { mode: 'min', view: 'pilot', alt: 5500, dh: 1500, vis: 10000 },
    b: `<p>No instrument shows the distance from cloud. Use angles: the corner of the bubble, 1,500 m away and 1,000 ft higher, stands <b>11°</b> above the horizon. That is about one <b>fist</b> at arm’s length.</p>
<p>For visibility, use the map: find a landmark you can just see and measure how far away it is.</p>
<ul><li>At 110 kt you fly 5 km in 88 seconds. So a town ahead that you see 1½ minutes before you reach it was 5 km away.</li></ul>`,
    acts: [['dh:3000', 'Cloud at 3,000 m'], ['dh:1500', 'At 1,500 m'], ['dh:500', 'At 500 m'], ['view:above', 'From above']],
    x: '1,000 ft over 1,500 m: 305 ÷ 1,500 = 0.2, which is 11°.',
    q: { q: 'You fly 120 kt over the ground and reach a tower 75 seconds after you first saw it. How good was the visibility?', a: ['About 4.6 km', 'About 9 km', 'About 1.5 km', 'About 7.5 km'], c: 0, why: '120 kt are 62 m/s. 62 × 75 = 4,630 m, so just below 5 km.' } },
  { t: 'Under a sinking cloud', s: 'Thun to Bern', labels: ['Cloud base'],
    set: { mode: 'fly', view: 'near', wx: 'low', pm: 'stay', t: 100 },
    b: `<p>The cloud base sinks slowly on the way to Bern. A pilot who <b>holds the altitude</b> first loses the 1,000 ft and then flies into cloud.</p>
<p>The profile at the top right shows the cloud, the ground and your path. <b>Red</b> means a rule is broken.</p>
<ul><li>With «Slip under» the pilot follows the cloud down. It looks clever and ends near the ground.</li><li>With special VFR the flight is legal all the way.</li></ul>`,
    acts: [['pm:stay', 'Hold the altitude'], ['pm:duck', 'Slip under'], ['pm:svfr', 'Ask for special VFR']],
    x: 'In class E and D you need 1,000 ft below the cloud. Descend or turn before you touch that limit.',
    q: { q: 'You cruise at 4,500 ft in class E. The base ahead sinks from 6,000 to 5,000 ft. What do you do?', a: ['Descend early or turn back', 'Continue, you are still below the cloud', 'Climb through the cloud', 'Speed up to pass the area'], c: 0, why: 'You need 1,000 ft of distance. With a base of 5,000 ft, 4,000 ft is the highest legal altitude.' } },
  { t: 'Turn back early', s: 'The best tool you have', labels: ['Cloud base'],
    set: { mode: 'fly', view: 'near', wx: 'bad', pm: 'back', t: 230 },
    b: `<p>Now Bern closes in: visibility below 1,500 m and a ceiling below 600 ft. Special VFR is no longer possible. The pilot asks <b>before</b> the control zone and <b>turns back</b> while the way home is still open.</p>
<p>Legal minima are limits, not targets. Set your <b>own minima</b> higher, and decide on the ground when you turn back.</p>
<ul><li>Flying on into bad weather is one of the deadliest mistakes in visual flying.</li></ul>`,
    acts: [['pm:back', 'Turn back early'], ['pm:svfr', 'Ask for special VFR'], ['pm:duck', 'Slip under'], ['wx:good', 'High cloud']],
    x: 'Special VFR is a help near the aerodrome. It is no plan for a flight in bad weather.',
    q: { q: 'The controller offers you special VFR. What does this mean for you?', a: ['The clearance is possible, but you decide whether it is safe', 'The controller guarantees obstacle clearance', 'The weather is good enough for every pilot', 'You must accept it'], c: 0, why: 'The clearance does not replace your own decision. Obstacles and weather stay your job.' } },
];
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'vmc-minima', open: openLesson, act, isActive }); }
function openLesson(k) { const s = LESSONS.filter(l => l.t)[k].set; Object.assign(S, DEF); for (const n in DEF) if (s[n] !== undefined) S[n] = s[n]; S.t = s.t || 0; S.cmd = []; S.play = true; TRF.t = 0; setMode(s.mode, s.view); }
