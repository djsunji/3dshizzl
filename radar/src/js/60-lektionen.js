// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Ansicht, Radar und Verkehr ein.
const LESSONS = [
  { g: 'How radar works' },
  { t: 'Pulse and echo', s: 'Range from the time the echo needs',
    set: { view: 'pulse', pulse: 'ezs', hud: 'gnd', wxDim: 1 },
    b: `<p>A radar sends a short, strong pulse of radio energy and then listens. When the pulse hits an aircraft, a tiny part of the energy comes back as an <b>echo</b>. Radio waves travel at the speed of light, so the time until the echo returns gives the <b>range</b>.</p>
<ul><li>Range = speed of light × time ÷ 2, because the pulse goes out and comes back.</li><li>One nautical mile out and back takes 12.36 µs: the <b>radar mile</b>.</li><li>The <b>bearing</b> comes from the antenna: the echo arrives while the antenna points at the aircraft. The narrower the beam, the better two aircraft side by side can be told apart.</li></ul>
<p>In the picture the green dot is the pulse and the yellow dot the echo, slowed down about a million times.</p>`,
    acts: [['pulse:ezs', 'Pulse to the A320'], ['pulse:gld', 'Pulse to the glider'], ['tab:ground', 'Open the radar screen']],
    x: 'Echo time in µs ÷ 12.36 = range in NM. An echo after 1236 µs comes from 100 NM.',
    q: { q: 'An echo returns 247 µs after the pulse. How far away is the aircraft?', a: ['About 10 NM', 'About 20 NM', 'About 40 NM', 'About 5 NM'], c: 1, why: '247 µs ÷ 12.36 µs per NM = 20 NM. The 12.36 µs already include the way out and back.' } },
  { t: 'Pulse rate and maximum range', s: 'Why the next pulse has to wait',
    set: { view: 'all', hud: 'gnd', ppiR: 60, wxDim: 1 },
    b: `<p>The radar sends the next pulse only when the echoes of the last one can be back. The number of pulses per second is the <b>pulse repetition frequency (PRF)</b>.</p>
<ul><li>Maximum unambiguous range = c ÷ (2 × PRF). At 1000 pulses per second: 150 km or 81 NM.</li><li>An echo from further away arrives after the next pulse has left. The radar shows it far too close: a <b>second-trace echo</b>.</li><li>A long range needs a low PRF. A high PRF gives more hits on each aircraft and suits short ranges.</li><li>The pulse length sets the shortest range and how close two aircraft one behind the other may be: half the pulse length (1 µs gives 150 m).</li></ul>
<p>Raise the PRF to 3000: the orange ring shows the new maximum range, and our E195 far in the west appears as an orange cross much too close.</p>`,
    acts: [['prf:3000', 'PRF 3000 (max. 27 NM)'], ['prf:1000', 'PRF 1000 (max. 81 NM)'], ['tab:ground', 'Open the radar screen']],
    x: 'Maximum range in NM ≈ 81,000 ÷ PRF. Half the PRF doubles the range.',
    q: { q: 'A radar has a PRF of 500 pulses per second. What is its maximum unambiguous range?', a: ['About 81 NM', 'About 162 NM', 'About 300 NM', 'About 40 NM'], c: 1, why: 'c ÷ (2 × PRF) = 300,000 km/s ÷ 1000 per second = 300 km, about 162 NM.' } },
  { t: 'Line of sight and radar horizon', s: 'Hills and the curve of the Earth hide aircraft',
    set: { view: 'heli', shadow: 1, los: 1, hud: 'gnd', ppiR: 60, wxDim: 1, notes: { linth: 1 } },
    b: `<p>Radar waves travel in straight lines, bent only a little by the atmosphere. Hills hide the valleys behind them, and the curve of the Earth hides low aircraft far away.</p>
<ul><li>Radar horizon in NM ≈ 1.23 × (√ height of the antenna in ft + √ height of the aircraft in ft).</li><li>Red on the ground: an aircraft 1000 ft above the ground there is hidden from the radar. Most of it lies behind the hills to the south-east, towards the Alps.</li><li>The helicopter in the Linth valley near Mollis flies in such a shadow. The red line of sight ends at the hill in between. Let the helicopter climb and watch it appear on the screen.</li></ul>`,
    acts: [['heli:4500', 'Helicopter climbs to 4500 ft above the ground'], ['heli:500', 'Back down to 500 ft'], ['shH:3000', 'Shadow for 3000 ft'], ['shH:1000', 'Shadow for 1000 ft']],
    x: 'A radar at 100 ft sees an aircraft at FL100 up to about 1.23 × (10 + 100) ≈ 135 NM. In the standard atmosphere the radar horizon is a little further than the visual horizon.',
    q: { q: 'How far can a radar at ground level see an aircraft at FL100, without hills in between?', a: ['About 12 NM', 'About 123 NM', 'About 250 NM', 'About 60 NM'], c: 1, why: '1.23 × √10,000 = 1.23 × 100 = 123 NM.' } },
  { g: 'Ground radar: PSR and SSR' },
  { t: 'Primary radar (PSR)', s: 'Echoes from everything: aircraft, ground, rain',
    set: { view: 'all', hud: 'gnd', ssr: 0, ppiR: 40 },
    b: `<p>The primary radar needs nothing from the aircraft: every surface reflects a little. It sees the glider without a transponder, but also the ground and the rain.</p>
<ul><li>It gives only <b>range and bearing</b>: no height and no identity.</li><li><b>Ground clutter</b>: echoes from hills and buildings, strongest near the radar.</li><li>The <b>moving target indicator (MTI)</b> compares the echoes of following pulses (Doppler) and removes everything that does not move.</li><li>The energy has to travel out and back, so the echo is very weak: the range grows only with the fourth root of the transmitter power.</li></ul>`,
    acts: [['mti', 'MTI on / off'], ['ssr', 'Secondary radar on / off'], ['tab:ground', 'Open the radar screen']],
    x: 'Twice the range needs 16 times the power for a primary radar (fourth root), but only 4 times for a secondary radar (square root).',
    q: { q: 'What does a primary radar show of the glider without a transponder?', a: ['Range and bearing only', 'Range, bearing and height', 'Its identity and height', 'Nothing, because it has no transponder'], c: 0, why: 'The primary radar only measures the echo: time gives the range, the antenna the bearing.' } },
  { t: 'Secondary radar (SSR)', s: 'Question on 1030 MHz, answer on 1090 MHz',
    set: { view: 'radar', hud: 'gnd', psr: 0, ppiR: 40, wxDim: 1 },
    b: `<p>The secondary radar asks: its interrogator sends pulses on <b>1030 MHz</b>, and the transponder in the aircraft answers on <b>1090 MHz</b>.</p>
<ul><li><b>Mode A</b>: the four-digit code (squawk) with the digits 0 to 7, so 4096 codes.</li><li><b>Mode C</b>: the pressure altitude, referenced to 1013.25 hPa, in steps of 100 ft.</li><li>The transponder answers with its own power, so each signal travels only one way: less power, longer range, and no echoes from the ground or the rain.</li><li>An aircraft without a transponder is invisible to the secondary radar: the glider is gone from the screen.</li></ul>
<p>The blue dots are the questions, the orange dots the answers.</p>`,
    acts: [['psr', 'Primary radar on / off'], ['tab:ground', 'Open the radar screen']],
    x: 'Interrogation 1030 MHz up, reply 1090 MHz down. Mode C reports the pressure altitude; below the transition level the ATC system converts it with the QNH.',
    q: { q: 'On which frequency does the transponder reply?', a: ['1030 MHz', '1090 MHz', '978 MHz', '9.3 GHz'], c: 1, why: 'The ground station asks on 1030 MHz, the transponder answers on 1090 MHz.' } },
  { t: 'Mode S', s: 'Selective calls with a 24-bit address',
    set: { view: 'all', hud: 'gnd', ppiR: 40, wxDim: 1 },
    b: `<p>With Mode S every aircraft has its own <b>24-bit address</b>, about 16 million in all. The radar calls one aircraft at a time, so the replies of aircraft close together no longer overlap (garbling).</p>
<ul><li>The aircraft identification appears on the screen: SWR28K, EZS91T, RDY195.</li><li><b>Elementary surveillance (ELS)</b>: address, aircraft identification, pressure altitude and flight status.</li><li><b>Enhanced surveillance (EHS)</b> adds data such as selected altitude, heading, speeds and vertical rate.</li><li>The Cessna has only Mode A and C: the screen shows its code 7000.</li><li>ACAS (TCAS) also uses the replies of Mode S and Mode C transponders.</li></ul>`,
    acts: [['tab:ground', 'Open the radar screen']],
    x: 'Mode S = selective interrogation with a unique 24-bit address plus a data link. It reduces garbling and the load on the frequencies.',
    q: { q: 'What does Mode S add to Mode A and C?', a: ['A unique 24-bit address and selective interrogation', 'The height above the ground', 'A second frequency for the reply', 'Weather on the radar screen'], c: 0, why: 'Each Mode S transponder has its own address, so the ground station can interrogate one aircraft at a time and read data from it.' } },
  { t: 'Squawk codes', s: '7000, 7500, 7600, 7700 and Ident',
    set: { view: 'cessna', hud: 'gnd', ppiR: 40, wxDim: 1 },
    b: `<ul><li><b>7000</b>: VFR flight without an assigned code (in most of Europe).</li><li><b>2000</b>: entering airspace with SSR without an assigned code.</li><li><b>7500</b>: unlawful interference (hijacking).</li><li><b>7600</b>: radio failure.</li><li><b>7700</b>: emergency.</li><li><b>Ident (SPI)</b>: when ATC asks, the pilot presses IDENT, and the reply carries a special position indication for about 18 seconds.</li></ul>
<p>Set a code for the Cessna over Lake Zurich and watch its label on the screen.</p>`,
    acts: [['sq:7700', 'Squawk 7700'], ['sq:7600', 'Squawk 7600'], ['sq:7000', 'Back to 7000'], ['ident', 'Press Ident']],
    x: 'When you change the code, do not pass through 7500, 7600 or 7700 by accident.',
    q: { q: 'A pilot loses radio contact. Which code does he set?', a: ['7500', '7600', '7700', '2000'], c: 1, why: '7600 means radio failure; 7500 is unlawful interference and 7700 emergency.' } },
  { g: 'Weather radar in the aircraft' },
  { t: 'The weather radar in the nose', s: 'X band, colours and what reflects',
    set: { view: 'ac', hud: 'wx' },
    b: `<p>In the nose of the E195-E2 sits a flat antenna that swings from side to side and sends pulses on about <b>9.3 GHz</b> (X band, wavelength 3.2 cm). Water drops reflect these waves; the bigger the drops, the stronger the echo.</p>
<ul><li>Colours: <b>green</b> light rain, <b>yellow</b> moderate, <b>red</b> heavy, <b>magenta</b> extreme rain or hail.</li><li><b>Wet hail</b> reflects best, then rain. Dry snow and ice crystals reflect very little. Cloud droplets and turbulence in clear air give no echo.</li><li>The beam of this radar is about 3.5° wide; a bigger antenna gives a narrower beam.</li></ul>
<p>In 3D the beam fans out ahead of the aircraft; its middle shows the colours the radar paints.</p>`,
    acts: [['cores', 'Show the rain cores'], ['tab:wx', 'Open the weather radar']],
    x: 'Best reflectors: wet hail, then rain, wet snow, dry hail, dry snow, ice crystals. Turbulence shows only where there is rain (Doppler, wet turbulence).',
    q: { q: 'Which colour shows the strongest echo?', a: ['Red', 'Magenta', 'Yellow', 'Green'], c: 1, why: 'Magenta stands for the strongest echoes: extreme rain or hail.' } },
  { t: 'Tilt', s: 'Point the beam at the wet part of the storm',
    set: { view: 'storm', hud: 'wx', alt: 35000, tilt: 0, frz: 1 },
    b: `<p>The <b>tilt</b> moves the beam up or down from the horizon. The radar sees a storm only where the beam passes through it.</p>
<ul><li>The strongest echoes come from the rain below the freezing level. Above it, ice reflects weakly: a beam that passes through the top of a storm makes it look harmless.</li><li>Too much down tilt: the beam hits the ground, and ground returns fill the screen.</li><li>Rule of thumb: 1° of tilt moves the beam about 100 ft per NM of range.</li></ul>
<p>We are at FL350. With tilt 0 the beam passes through the ice in the tops: only green. Tilt down until the cores show red and magenta.</p>`,
    acts: [['tilt:0', 'Tilt 0°'], ['tilt:-3', 'Tilt −3°'], ['tilt:-6', 'Tilt −6°'], ['alt:15000', 'Descend to FL150']],
    x: 'Height change ≈ range in NM × tilt in degrees × 100 ft. At FL350 with tilt −2°, the middle of the beam is near FL270 at 40 NM.',
    q: { q: 'At FL350 a big thunderstorm 40 NM ahead shows only green with tilt 0. What do you do?', a: ['Nothing, the storm is weak', 'Tilt down to look at the wet part of the storm', 'Switch to MAP mode', 'Increase the gain until it shows red'], c: 1, why: 'At FL350 the beam passes through the ice in the top of the storm. Tilted down, it hits the rain and hail below the freezing level.' } },
  { t: 'Attenuation and radar shadow', s: 'What hides behind a strong cell',
    set: { view: 'shadow', hud: 'wx', cores: 1, pos: 18, notes: { shad: 1 } },
    b: `<p>Heavy rain absorbs and scatters the X-band waves. Behind a strong cell little energy is left, and the radar sees less or nothing at all. This black area is a <b>radar shadow</b>, and it can hide another storm.</p>
<ul><li>Cell B lies straight behind cell A and is nearly invisible from our track.</li><li>Fly 10 km further north and look again: B appears.</li><li>Be careful with a black area behind a red or magenta cell, and with colours that end suddenly on the far side.</li><li><b>Gain</b>: in CAL (calibrated) the colours match the rain rates. Less gain shows only the strongest parts of a storm; more gain shows weaker echoes too, but the colours are no longer calibrated.</li></ul>`,
    acts: [['trk:n', '10 km further north'], ['trk:c', 'Straight at A'], ['gain:-8', 'Gain −8 dB'], ['gain:0', 'Gain CAL']],
    x: 'Attenuation is strong in the X band (short wavelength). Ground radars on longer wavelengths, such as the S band (about 10 cm), hardly suffer from it.',
    q: { q: 'Behind a magenta cell the screen is black. What does this mean?', a: ['There is no weather behind the cell', 'The beam may be absorbed: more storms can hide there', 'The radar is in MAP mode', 'The cell is moving away'], c: 1, why: 'Heavy rain takes the energy out of the beam. The black area is a radar shadow, not clear air.' } },
  { t: 'Ground mapping', s: 'MAP mode: lakes, towns and hills',
    set: { view: 'ac', hud: 'wx', mode: 'map', tilt: -6, alt: 15000, pos: 20 },
    b: `<p>In MAP mode the beam is spread downwards like a fan, so the ground is lit evenly from near to far. Calm water reflects the waves away like a mirror and stays black; towns and slopes facing the aircraft give strong echoes.</p>
<ul><li>The lakes around Zurich show as black shapes: compare them with the map on the ground.</li><li>Ground mapping helps to check the position and to tell ground returns from weather.</li><li>In WX mode, ground returns appear where the beam hits the ground and move away when you tilt up; weather stays.</li><li>Many radars use other colours in MAP mode, for example cyan, yellow and magenta.</li></ul>`,
    acts: [['mode:wx', 'Back to WX'], ['mode:map', 'MAP mode'], ['tilt:-3', 'Tilt −3°'], ['tilt:-8', 'Tilt −8°']],
    x: 'To find out if an echo is ground or weather, tilt up: ground returns move away or disappear, weather stays.',
    q: { q: 'Why do lakes appear black in MAP mode?', a: ['Water absorbs all radar energy', 'Smooth water reflects the energy away from the aircraft', 'The radar filters water out', 'Lakes lie below the beam'], c: 1, why: 'Calm water acts like a mirror and sends the energy onwards, not back to the aircraft.' } },
  { t: 'Avoiding thunderstorms', s: 'Distance, side and what the radar does not show',
    set: { view: 'all', hud: 'wx', wxR: 40, tilt: -1, cores: 1 },
    b: `<ul><li>Avoid red and magenta cells by at least 20 NM in cruise (your operator sets the exact values), and give more room to cells that grow fast or show hooks, fingers or scalloped edges.</li><li>Pass on the <b>upwind</b> side: the anvil, hail and turbulence are carried downwind.</li><li>Do not fly under the anvil, and never into a radar shadow.</li><li>Plan early, at 40 to 80 NM. Close to a storm the beam can pass above or below the core.</li><li>Turbulence and hail can reach well outside the coloured areas, even into clear air.</li></ul>`,
    acts: [['wxR:80', 'Range 80 NM'], ['wxR:40', 'Range 40 NM'], ['pos:12', 'Fly closer (12 NM)'], ['pos:29', 'Back to 29 NM']],
    x: 'A deviation needs ATC clearance and time: plan it while the storms are still 40 NM or more ahead.',
    q: { q: 'On which side do you pass a thunderstorm?', a: ['Downwind, behind the anvil', 'Upwind', 'Below the anvil', 'Through the green gap between two red cells'], c: 1, why: 'The upper wind carries the anvil, hail and turbulence downwind. The upwind side is the safer one.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let curLes = -1;
function buildLessons() {
  let i = 0;
  $('#lessons').innerHTML = LESSONS.map(l => l.g ? `<p class="lgrp">${l.g}</p>` : (() => { const k = i++; return `<div class="lc" data-l="${k}"><button type="button" aria-expanded="false"><span class="n">${k + 1}</span><span><b>${l.t}</b><small>${l.s}</small></span></button><div class="lb">${l.b}${l.acts ? `<div class="acts">${l.acts.map(([v, n]) => `<button type="button" class="btn" data-go="${v}">${n}</button>`).join('')}</div>` : ''}${l.x ? `<div class="ar-exam"><b>Exam tip</b> ${l.x}</div>` : ''}${l.q ? `<div class="quiz"><p class="q">${l.q.q}</p>${l.q.a.map((a, j) => `<button type="button" data-j="${j}">${a}</button>`).join('')}<p class="why"></p></div>` : ''}</div></div>`; })()).join('');
  $$('.lc>button').forEach(b => b.addEventListener('click', () => { const k = +b.parentNode.dataset.l; openLesson(curLes === k ? -1 : k); }));
  $$('.lc [data-go]').forEach(b => b.addEventListener('click', () => act(b.dataset.go)));
  $$('.quiz').forEach(q => { const Q = lessonItems[+q.closest('.lc').dataset.l].q;
    q.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { const j = +b.dataset.j;
      q.querySelectorAll('button').forEach(x => { x.disabled = true; const jj = +x.dataset.j; if (jj === Q.c) x.classList.add('ok'); else if (jj === j) x.classList.add('bad'); });
      q.querySelector('.why').innerHTML = (j === Q.c ? '<b>Right.</b> ' : '<b>Not quite.</b> ') + Q.why; })); });
}
const DEF = { psr: true, ssr: true, mti: false, prf: 1000, ppiR: 40, sq: '7000', heliAgl: 500, mode: 'wx', tilt: 0, gain: 0, wxR: 40, alt: 15000, pos: 29, trk: 'c', los: false, cores: false, shadow: false, shH: 1000, frz: false, pulse: null, wxDim: false };
function resetState() { Object.assign(S, DEF); S.notes = {}; S.echo = null; S.identT = -99; }
function openLesson(k) {
  curLes = k;
  $$('.lc').forEach(c => { const on = +c.dataset.l === k; c.classList.toggle('on', on); c.querySelector('button').setAttribute('aria-expanded', on); });
  if (k < 0) return;
  const s = lessonItems[k].set || {};
  resetState();
  for (const n of Object.keys(DEF)) if (s[n] !== undefined) S[n] = typeof DEF[n] === 'boolean' ? !!s[n] : s[n];
  if (s.notes) S.notes = Object.assign({}, s.notes);
  if (s.hud) S.hud = s.hud;
  changed(); syncUi(); go(s.view || 'all');
  const card = document.querySelector(`.lc[data-l="${k}"]`);
  // am Handy den Kopf der Karte direkt unter das 3D-Bild holen
  if (card) requestAnimationFrame(() => card.scrollIntoView({ block: matchMedia('(max-width:820px)').matches ? 'start' : 'nearest', behavior: 'smooth' }));
}
// Knöpfe in den Lektionen
function act(g) {
  const [k, v] = g.split(':');
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); return; }
  if (k === 'pulse') { S.pulse = v; S.hud = 'gnd'; go('pulse'); }
  else if (k === 'prf') { S.prf = +v; S.hud = 'gnd'; }
  else if (k === 'heli') { S.heliAgl = +v; S.hud = 'gnd'; }
  else if (k === 'shH') { S.shH = +v; S.shadow = true; }
  else if (k === 'mti') S.mti = !S.mti;
  else if (k === 'ssr') S.ssr = !S.ssr;
  else if (k === 'psr') S.psr = !S.psr;
  else if (k === 'sq') { S.sq = v; S.hud = 'gnd'; }
  else if (k === 'ident') { S.identT = tSim; S.hud = 'gnd'; }
  else if (k === 'cores') S.cores = !S.cores;
  else if (['tilt', 'gain', 'alt', 'pos', 'wxR'].includes(k)) { S[k] = +v; S.hud = 'wx'; }
  else if (k === 'trk' || k === 'mode') { S[k] = v; S.hud = 'wx'; }
  changed(); syncUi();
}
