// Start: Kameras, Schilder, Anzeigen, Bedienung, Bildschleife.
const VIEWS = {
  atlas: [['ground', 'From the ground', 'Ground'], ['side', 'From the side', 'Side'], ['above', 'From above', 'Above'], ['inside', 'Inside', 'Inside']],
  levels: [['front', 'All ten', 'All'], ['lowv', 'Low and middle', 'Low'], ['highv', 'High clouds', 'High']],
  fly: [['chase', 'Behind the aircraft', 'Behind'], ['cockpit', 'Pilot’s view', 'Pilot'], ['wide', 'From the side', 'Side']],
  identify: [['ground', 'From the ground', 'Ground']],
};
const viewsOf = () => S.mode === 'atlas' && S.g === 'cb' && S.sp !== 'cal' ? [...VIEWS.atlas.slice(0, 3), ['under', 'Anvil', 'Anvil'], VIEWS.atlas[3]] : VIEWS[S.mode];
const phone = () => matchMedia('(max-width:820px)').matches;
let tw = null; controls.addEventListener('start', () => { tw = null; });
const PX3 = V(0, 0, 0), AIR = { t: 15, ext: 0, vis: 1e5, ic: 0, tb: 0, inC: 0, roll: 0 };                 // Lage und Umgebung des Flugzeugs
const LOOK = v => /ground|inside|cockpit/.test(v) || v === 'under';                                        // Rundblick vom festen Punkt
// Der schönste Haufen in der Nähe der Mitte (nur Cu)
const CF = {}; function focus() { const k = S.g + '.' + S.sp; if (S.g === 'cb') return V(CBC[0], 0, CBC[1]); if (S.g !== 'cu') return V(0, 0, S.sp === 'len' ? 16000 : 0); if (CF[k]) return CF[k]; const m = cuMap(S.sp), o = cfg('cu', S.sp); let b = -1, r = V(0, 0, 0); for (let x = -7000; x <= 7000; x += 150) for (let z = -7000; z <= 7000; z += 150) { const h = m.at(x, z); if (h > b) { b = h; r = V(x + o.c[0], 0, z + o.c[1]); } } r.h = b; { let bs = 1e9; const D = SIDE[k][0]; r.az = -0.35; for (let az = -1.2; az <= 1.2; az += 0.08) { let q = 0; for (let u = 0.25; u < 1.15; u += 0.04) for (const e of [-0.12, 0, 0.12]) q += Math.max(0, m.at(((r.x - o.c[0] + Math.sin(az + e) * D * u + 39000) % 26000) - 13000, ((r.z - o.c[1] + Math.cos(az + e) * D * u + 39000) % 26000) - 13000)) / 300; q += Math.abs(az + 0.35) * 0.5; if (q < bs) { bs = q; r.az = az; } } } return CF[k] = r; }   // freie Sicht: Richtung ohne andere Haufen davor
const RI = (az, el) => V(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));          // Blickrichtung: az 0 = Süden, 90° = Osten
const SIDE = { ci: [15000, -0.03], cc: [3000, 0.10], cs: [15000, 0.10], 'ac.str': [5200, 0.13], 'ac.cas': [5600, -0.07], 'ac.len': [13000, -0.05], as: [15000, 0.17], ns: [21000, 0.20], sc: [7000, 0.17], st: [6500, 0.17], 'cu.hum': [3600, 0.05], 'cu.med': [6800, 0.05], 'cu.con': [17000, 0.03], cb: [38000, 0.01] };
const BLICK = { ci: [150, 27], cc: [160, 34], ac: [160, 30], as: [null, 29], cs: [null, 31], ns: [200, 17], sc: [150, 25], st: [-88, 12], cu: [165, 20], cb: [181, 15], 'as.opa': [170, 24], 'ac.len': [2, 15], 'cu.con': [170, 19] };
function camPose(id) {
  const as = camera.aspect, f = Math.max(1, 1.35 / Math.max(0.45, as)), M = S.mode, k = S.g + '.' + S.sp;
  if (M === 'levels') { const [x, y, z, w] = id === 'front' ? [4100, 5000, 0, 31000] : id === 'lowv' ? [-3800, 2500, 0, 17500] : [-7300, 6900, -4000, 14500], D = w / (Math.tan(17 * DEG) * as) * (as < 1 ? 0.82 : 1), u = S.lat === 'trop' && id !== 'lowv' ? 2600 : S.lat === 'polar' && id !== 'lowv' ? -1500 : 0; return { t: V(x, y + u, z), p: V(x - D * 0.06, y + u + D * 0.03, z + D), fov: 34 }; }
  if (M === 'fly') { const p = PX3; if (id === 'cockpit') return look(V(p.x + 25, p.y + 2, p.z), V(1, 0.0, 0), 58); if (id === 'wide') { const D = (flyK() === 'cb' ? 40000 : flyK() === 'tour' ? 15000 : 2400) * f; return { t: p.clone(), p: p.clone().add(V(-D * 0.25, D * 0.06, D)), fov: 40 }; } return { t: p.clone().add(V(8, 0, 0)), p: p.clone().add(V(-92 * f, 19 * f, 36 * f)), fov: 42 }; }
  const c = focus(), [y0, y1] = CA.levels(S.g, S.sp), ym = (y0 + y1) / 2;
  if (id === 'ground') { const b = BLICK[k] || BLICK[S.g]; let az = b[0] === null ? Math.atan2(SUN.x, SUN.z) : b[0] * DEG, el = b[1] * DEG; if (b[0] === null && S.low) el = 17 * DEG; return look(EYE, RI(az, el), phone() ? 66 : 60); }
  if (id === 'inside') return look(V(c.x, S.g === 'cu' ? y0 + (c.h || 800) * 0.5 : S.g === 'ns' ? 2600 : S.g === 'cb' ? 5200 : y0 + (y1 - y0) * 0.42, c.z), RI(160 * DEG, 0.04), 60);
  if (id === 'under') return look(V(c.x + 13500, 5600, c.z + 9500), V(-0.80, 0.24, -0.62).normalize(), phone() ? 66 : 58);
  const [D0, el] = SIDE[k] || SIDE[S.g], D = D0 * f; if (S.g === 'cu') { const h = (c.h || 800) * 0.95; if (id === 'above') return { t: V(c.x, y0 + h * 0.5, c.z), p: V(c.x + Math.sin(c.az) * D * 0.9, y0 + h * 0.5 + D * 0.52, c.z + Math.cos(c.az) * D * 0.9), fov: 40 }; return { t: V(c.x, y0 + h * 0.42, c.z), p: V(c.x + Math.sin(c.az) * D, y0 + h * 0.42 + D * el, c.z + Math.cos(c.az) * D), fov: 40 }; }
  if (S.g === 'cb') { const x = c.x + (S.sp === 'cal' ? -2500 : 1200); return id === 'above' ? { t: V(x, 8200, c.z), p: V(x - D * 0.2, 8200 + D * 0.33, c.z + D * 0.92), fov: 38 } : { t: V(x, 6000, c.z), p: V(x - D * 0.12, 6000 + D * el, c.z + D), fov: 38 }; }
  if (id === 'above') return { t: V(c.x, y1, c.z), p: V(c.x - D * 0.3, y1 + Math.max(D * 0.42, 500), c.z + D * 0.9), fov: 40 }; const sg = S.sp === 'len' ? -1 : 1; return { t: V(c.x, ym, c.z), p: V(c.x - D * 0.34, ym + D * el + (el > 0.06 ? (y1 - y0) * 0.5 : 0), c.z + sg * D * 0.94), fov: 40 };
}
function look(p, d, fov) { return { p: p.clone(), t: p.clone().addScaledVector(d, 2), fov, l: true }; }
function go(id, instant) {
  const L = viewsOf(); if (!L.some(v => v[0] === id)) id = L[0][0]; S.view = id; if (S.mode === 'fly') placeAir(0, 0); setSky(); buildViews();
  const c = camPose(id), far = S.mode + S.g + S.tour + !!c.l, jump = go.k !== far; go.k = far; go.f = c.fov; go.l = !!c.l; controls.minDistance = c.l ? 1 : S.mode === 'fly' ? 40 : 300; controls.maxDistance = c.l ? 3 : 140000; controls.maxPolarAngle = c.l ? Math.PI * 0.97 : Math.PI * 0.62; controls.enableZoom = controls.enablePan = !c.l; controls.rotateSpeed = c.l ? -0.36 : 1;
  if (instant || jump || c.l || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.fov = c.fov; tw = null; controls.update(); uiDirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1200 }; uiDirty = true;
}
function buildViews() { const sg = $('#camSeg'), k = viewsOf().map(v => v[0]).join(); if (sg._k !== k) { sg._k = k; sg.innerHTML = viewsOf().map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); sg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); if (LES) LES.refresh(); })); sg.hidden = viewsOf().length < 2; } $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === S.view; b.setAttribute('aria-pressed', on); if (on && sg.scrollWidth > sg.clientWidth) sg.scrollLeft = b.offsetLeft - (sg.clientWidth - b.offsetWidth) / 2; }); }
function setMode(m, view) {
  S.mode = m; if (m !== 'fly') S.tour = false; if (m !== 'levels') S.lat = 'temp'; if (m === 'identify' && !QZ.g) frage(); if (m === 'identify') quizSky(); $('#timebar').hidden = m !== 'fly'; go(view || VIEWS[m][0][0], true); syncUi();
}

/* ---------- Reiter Identify ---------- */
const QZ = { g: '', sp: '', opts: [], pick: '', n: 0, ok: 0, last: '' }, QL = ['ci.fib', 'ci.unc', 'cc.str', 'cc.und', 'cs.neb', 'ac.str', 'ac.cas', 'ac.len', 'as.tra', 'ns.pra', 'ns.pan', 'sc.str', 'sc.und', 'st.neb', 'cu.hum', 'cu.med', 'cu.con', 'cb.cap'];
const LIKE = { ci: 'cs cc', cc: 'ac ci', cs: 'as ci', ac: 'cc sc', as: 'cs ns', ns: 'as st', sc: 'ac cu', st: 'ns as', cu: 'cb sc', cb: 'cu ns' };
const WARUM = { ci: 'Thin white threads or hooks of falling ice.', cc: 'Grains smaller than 1°, without shading.', cs: 'A thin veil, and the halo proves the ice crystals.', ac: 'Elements between 1° and 5°, with shading.', as: 'Grey sheet, sun as through ground glass, no halo.', ns: 'Dark, thick layer with steady rain, sun hidden.', sc: 'Lumps or rolls wider than 5° at low level.', st: 'Low, uniform grey layer that hides the hills.', cu: 'Detached heap with a flat base and sharp edges.', cb: 'Huge tower with a fibrous top and an anvil.' };
const WAR2 = { 'ac.len': 'A smooth lens: altocumulus lenticularis in a mountain wave.', 'ac.cas': 'Turrets on a common base at middle level: castellanus.', 'cu.con': 'A tall tower with a sharp, cauliflower-like top: congestus. There is no ice at the top yet.' };
function frage() { let k; do k = QL[Math.floor(Math.random() * QL.length)]; while (k === QZ.last || k.slice(0, 2) === QZ.last.slice(0, 2)); QZ.last = k; [QZ.g, QZ.sp] = k.split('.'); const o = [QZ.g, ...LIKE[QZ.g].split(' ')]; while (o.length < 4) { const r = CA.ORDER[Math.floor(Math.random() * 10)]; if (!o.includes(r)) o.push(r); } QZ.opts = o.sort((a, b) => CA.ORDER.indexOf(a) - CA.ORDER.indexOf(b)); QZ.pick = ''; }
function quizSky() { S.g = QZ.g; S.sp = QZ.sp; S.low = 0; S.tour = false; }
function drawQuiz() {
  $('#qzS').innerHTML = `<b>${QZ.ok}</b> of ${QZ.n} right`; $('#qzO').innerHTML = QZ.opts.map(o => `<button type="button" data-o="${o}" class="${QZ.pick ? o === QZ.g ? 'ok' : o === QZ.pick ? 'bad' : '' : ''}"${QZ.pick ? ' disabled' : ''}><b>${CA.G[o].n}</b></button>`).join('');
  const w = $('#qzW'); w.hidden = !QZ.pick; if (QZ.pick) { const t = CA.G[QZ.g], sp = t.sp.find(s => s[0] === QZ.sp); w.className = 'verdict ' + (QZ.pick === QZ.g ? 'good' : 'bad'); w.innerHTML = `<b>${QZ.pick === QZ.g ? 'Right.' : 'Not quite.'} ${t.n} ${sp[1]}.</b> ${WAR2[QZ.g + '.' + QZ.sp] || WARUM[QZ.g]}`; } $('#qzN').textContent = QZ.pick ? 'Next cloud ›' : 'Skip this one ›';
  $$('#qzO button').forEach(b => b.addEventListener('click', () => { QZ.pick = b.dataset.o; QZ.n++; if (QZ.pick === QZ.g) QZ.ok++; syncUi(); }));
}
$('#qzN').addEventListener('click', () => { frage(); quizSky(); go('ground', true); syncUi(); });

/* ---------- Schilder ---------- */
const lp = V(0, 0, 0), inA = () => S.mode === 'atlas', farP = (d, m) => lp.copy(camera.position).addScaledVector(d, m || 20000);
const is = (g, sp) => S.g === g && (!sp || S.sp === sp), gv = () => S.view === 'ground', sv = () => S.view === 'side';
for (const g of CA.ORDER) { const L = label(CA.G[g].n, '', CA.LVL[CA.G[g].lvl].c, () => { const y = CA.levels(g, LSP[g], S.lat), t = TILE[g]; return lp.set(t[0], g === 'cb' ? y[1] + 700 : g === 'ns' ? 3000 : y[1] + (g === 'cu' ? 900 : 500), t[1]); }, () => S.mode === 'levels', g === 'cb' || g === 'ci' || g === 'st' ? 1 : 2); L.g = g; }
for (const k of ['low', 'mid', 'high']) label(CA.LVL[k].n, 'level', CA.LVL[k].c, () => { const a = CA.LAT[S.lat][k]; return lp.set(LX[k], k === 'low' ? 1300 : (a[0] + a[1]) * (k === 'high' ? 560 : 480), 3000); }, () => S.mode === 'levels' && S.view === 'front', 1);
label('Tropopause', '', '#8fa9c8', () => lp.set(24500, CA.LAT[S.lat].trop * 1000 + 250, -11000), () => S.mode === 'levels' && S.view !== 'lowv', 3);
const sunA = () => Math.atan2(SUN.x, SUN.z), sunE = () => Math.asin(SUN.y);
label('Sun', '', '#d99a00', () => farP(RI(sunA(), sunE() - 0.035)), () => inA() && gv() && (is('cs') || is('as', 'tra')), 2);
label('22° halo', 'ice crystals', '#1d6fe0', () => farP(RI(sunA(), sunE() - 22 * DEG)), () => inA() && gv() && is('cs') && !S.low, 1);
label('Fall streak', 'falling ice', '#1d6fe0', () => farP(RI(BLICK.ci[0] * DEG + 0.1, 0.42)), () => inA() && is('ci') && gv(), 3);
label('Cirrocumulus', 'under 1°', '#1d6fe0', () => farP(RI(160 * DEG, 0.70)), () => inA() && is('cc') && gv() && (S.ring || LES), 2); label('Altocumulus', '1° to 5°', '#e08a1e', () => farP(RI(160 * DEG, 0.64)), () => inA() && is('ac', 'str') && gv() && (S.ring || LES), 2); label('Stratocumulus', 'over 5°', '#2f9e6b', () => farP(RI(150 * DEG, 0.54)), () => inA() && is('sc') && gv() && (S.ring || LES), 2);
label('Turrets', 'unstable air', '#e08a1e', () => lp.set(0, 4650, 0), () => inA() && is('ac', 'cas') && sv(), 1);
label('Lens', 'stays in place', '#e08a1e', () => lp.set(260, 5050, 16250), () => inA() && is('ac', 'len') && (sv() || gv()), 1); label('Wind', 'blows through', '#1d6fe0', () => lp.set(-4300, 4300, 16500), () => inA() && is('ac', 'len') && sv(), 2);
label('Rain', 'continuous', '#1d6fe0', () => gv() ? farP(RI(200 * DEG, 0.055), 9000) : lp.set(0, 700, 0), () => inA() && is('ns') && (gv() || sv()), 2); label('Pannus', 'ragged scud', '#5a6b80', () => farP(RI(212 * DEG, 0.20), 4000), () => inA() && is('ns', 'pan') && gv(), 1);
label('Cumulus', 'sharp edges', '#2f9e6b', () => farP(RI((phone() ? 138 : 130) * DEG, 0.50)), () => inA() && is('cu') && gv() && !!LES, 2);
label('Hills in cloud', '', '#e0364b', () => farP(RI(-89 * DEG, 0.03), 9000), () => inA() && is('st', 'neb') && gv(), 1);
label('Flat base', 'condensation level', '#2f9e6b', () => { const c = focus(); return lp.set(c.x, 1080, c.z); }, () => inA() && is('cu') && sv(), 2); label('Towering cumulus', 'TCU in a METAR', '#2f9e6b', () => { const c = focus(); return lp.set(c.x, 1400 + (c.h || 4000) * 1.08, c.z); }, () => inA() && is('cu', 'con') && sv(), 1);
label('Anvil', 'ice crystals', '#1d6fe0', () => S.view === 'under' ? farP(V(-0.55, 0.45, -0.75).normalize()) : lp.set(CBC[0] + 10500, 11900, CBC[1]), () => inA() && is('cb') && S.sp !== 'cal' && (sv() || gv() || S.view === 'under'), 1); label('Mamma', 'sinking cold air', '#7b61ff', () => farP(V(-0.86, 0.32, -0.52).normalize()), () => inA() && is('cb', 'mam') && S.view === 'under', 1);
label('Heavy rain', 'and hail', '#1d6fe0', () => lp.set(CBC[0] + 700, 900, CBC[1] + 2000), () => inA() && is('cb') && sv(), 2); label('Flanking line', 'young towers', '#2f9e6b', () => lp.set(CBC[0] - 8200, 4300, CBC[1] + 700), () => inA() && is('cb') && sv(), 3);
const lbA = label('A321neo', '', '#d6246e', () => lp.copy(PX3).add(V(0, S.view === 'wide' ? 30 : 10, 0)), () => S.mode === 'fly' && S.view !== 'cockpit', 1);

/* ---------- Werte, Ansage, Finger-Massstab ---------- */
let uiDirty = true; const setOut = (el, h) => { const e = typeof el === 'string' ? $(el) : el; if (e._h !== h) { e._h = h; e.innerHTML = h; } }, row = (n, a, c, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${c || 'ok'}">${a}</td></tr>`, kurz = (a, b) => phone() ? b : a;
const visT = v => v > 9000 ? 'over 10 km' : v > 1000 ? km1(v) : v > 95 ? fmt(Math.round(v / 10) * 10) + ' m' : v > 45 ? 'about 50 m' : 'below 50 m';
function hudHtml() {
  if (S.mode === 'levels') { const L = CA.LAT[S.lat], r = k => `${fmt(Math.round(L[k][0] / 0.3048 / 0.5) * 500)}`; return ['high', 'mid', 'low'].map(k => row(CA.LVL[k].n, (L[k][0] ? L[k][0] + ' to ' : '0 to ') + L[k][1] + ' km')).join('') + row('Cb top here', ftT(CA.levels('cb', 'cap', S.lat)[1]), '', 1); }
  if (S.mode === 'fly') return row('Altitude', ftT(PX3.y)) + row(kurz('Temperature', 'Temp.'), deg(AIR.t), AIR.t < 0 ? 'cold' : 'ok') + row('Visibility', visT(AIR.vis), AIR.vis < 1500 ? 'bad' : 'ok') + row('Icing', CA.ICE[AIR.ic], AIR.ic > 1 ? 'bad' : AIR.ic ? 'warn' : 'ok') + row('Turbulence', CA.TURB(AIR.tb), AIR.tb >= 0.3 ? 'bad' : 'ok');
  const a = CA.G[S.g], y = CA.levels(S.g, S.sp); return row('Level', CA.LVL[a.lvl].n) + row('Base', ftT(y[0])) + row('Top', ftT(y[1])) + row(kurz('Precipitation', 'Rain'), kurz({ ns: 'continuous', cb: 'heavy showers, hail', st: 'drizzle', as: 'light, continuous', cu: S.sp === 'con' ? 'showers' : 'none', sc: 'none or light', ac: 'rare, virga' }[S.g] || 'none', { ns: 'steady', cb: 'showers', st: 'drizzle', as: 'light', cu: S.sp === 'con' ? 'showers' : 'none', sc: 'light', ac: 'rare' }[S.g] || 'none')) + (CA.metar(S.g, S.sp) ? row('In a METAR', CA.metar(S.g, S.sp), 'bad') : '');
}
const callEl = $('#call'); function updCall() {
  let c = null; if (S.mode === 'atlas') { const a = CA.G[S.g], s = a.sp.find(x => x[0] === S.sp); c = [{ low: 'green', mid: 'amber', high: 'blue' }[a.lvl], a.ab, a.n + ' ' + s[1]]; } else if (S.mode === 'levels') c = ['blue', 'Region', CA.LAT[S.lat].n]; else if (S.mode === 'identify') c = QZ.pick ? [QZ.pick === QZ.g ? 'green' : 'red', 'Answer', CA.G[QZ.g].n] : ['blue', 'Question', 'Which cloud is this?'];
  else { const on = VOLS.filter(v => v.m.visible), g = airIn(); c = AIR.inC > 0.4 ? [g === 'cb' ? 'red' : 'amber', 'In cloud', CA.G[g].n] : PX3.y > Math.max(...on.map(v => v.o.y + (v.o.g === 'cu' ? 0 : v.o.h))) && S.g !== 'cu' ? ['blue', 'Above', 'Clear sky'] : ['green', 'Outside', S.tour ? 'Climb to FL 350' : 'Clear of cloud']; }
  const key = c.join(); if (callEl._k === key) return; callEl._k = key; callEl.className = 'on ' + c[0]; callEl.innerHTML = `<small>${c[1]}</small><b>${c[2]}</b>`;
}
const airIn = () => { if (!S.tour) return S.g; let b = 'sc', m = 1e9; for (const v of VOLS) if (v.m.visible) { const d = Math.abs(PX3.y - v.o.y - v.o.h / 2); if (d < m) { m = d; b = v.o.g; } } return b; };
function updRing() { const e = $('#ring'), on = S.ring && S.view === 'ground' && (S.mode === 'atlas' || S.mode === 'identify'); e.hidden = !on; if (!on) return; const px = stage.clientHeight / 2 / Math.tan(camera.fov * DEG / 2), r = a => 2 * px * Math.tan(a * DEG / 2); e.style.left = (stage.clientWidth / 2 - shK) + 'px'; e.style.top = stage.clientHeight * (phone() ? 0.56 : 0.5) + 'px'; $('#ring .a').style.width = $('#ring .a').style.height = r(1) + 'px'; $('#ring .b').style.width = $('#ring .b').style.height = r(5) + 'px'; }

/* ---------- Bedienung ---------- */
const pick = (id, L) => { $(id).innerHTML = L.map(([v, a, b, st]) => `<button type="button" data-p="${v}"${st ? ` style="${st}"` : ''}>${a}${b ? `<small>${b}</small>` : ''}</button>`).join(''); $(id).querySelectorAll('[data-p]').forEach(x => x.addEventListener('click', () => act(x.dataset.p))); };
const colr = g => 'border-left:4px solid ' + CA.LVL[CA.G[g].lvl].c; pick('#gSeg', CA.ORDER.map(g => ['g:' + g, CA.G[g].n, CA.G[g].ab, colr(g)])); pick('#fSeg', [['tour:1', 'All three levels', 'Climb through Sc, Ac and Cs'], ...CA.ORDER.map(g => ['f:' + g, CA.G[g].n, CA.G[g].ab, colr(g)])]); pick('#lSeg', ['low:0', 'low:1'].map((v, i) => [v, i ? 'Evening' : 'Daylight'])); pick('#rSeg', [['ring:1', 'Show'], ['ring:0', 'Hide']]); pick('#r2Seg', [['ring:1', 'Show'], ['ring:0', 'Hide']]); pick('#latSeg', [['lat:polar', 'Polar'], ['lat:temp', 'Temperate'], ['lat:trop', 'Tropical']]); pick('#cSeg', [['cold:0', 'Summer', 'standard'], ['cold:1', 'Winter', '15 °C colder']]);
$$('#gSeg [data-p]').forEach(b => { const g = b.dataset.p.slice(2); b.dataset.g = g; b.addEventListener('click', () => { S.g = g; S.sp = firstSp(g); go(S.view === 'under' ? 'side' : S.view, true); syncUi(); }); }); $$('#fSeg [data-p^="f:"]').forEach(b => { const g = b.dataset.p.slice(2); b.dataset.g = g; b.addEventListener('click', () => act('fly:' + g)); });
let spK = '';
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', tSl = $('#tSl');
function togglePlay() { if (!S.play && S.t >= 99.9) S.t = 0; S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { S.t = 0; S.play = true; syncUi(); }); tSl.addEventListener('input', () => { S.play = false; S.t = +tSl.value; syncUi(); }); $('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && S.mode === 'fly' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
// Reiter Levels: Wolke antippen öffnet sie im Atlas
{ let d = null; cv.addEventListener('pointerdown', e => { d = [e.clientX, e.clientY]; }); cv.addEventListener('pointerup', e => { if (!d || S.mode !== 'levels' || Math.hypot(e.clientX - d[0], e.clientY - d[1]) > 6) return; const g = hit(e.clientX, e.clientY); if (g) besuch(g); }); LB.filter(o => o.g).forEach(o => { o.d.style.pointerEvents = 'auto'; o.d.style.cursor = 'pointer'; o.d.addEventListener('click', () => besuch(o.g)); }); }
function hit(x, y) { const r = cv.getBoundingClientRect(), rc = new T.Raycaster(), P = V(0, 0, 0); rc.setFromCamera(new T.Vector2((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2), camera); let b = null, m = 1e12; for (const g of CA.ORDER) { const t = TILE[g], y2 = CA.levels(g, LSP[g], S.lat), bx = new T.Box3(V(t[0] - t[2], g === 'ns' || g === 'cb' ? 425 : y2[0] - 300, t[1] - t[3]), V(t[0] + t[2], y2[1] + 500, t[1] + t[3])); if (rc.ray.intersectBox(bx, P)) { const d = P.distanceTo(camera.position); if (d < m) { m = d; b = g; } } } return b; }
function besuch(g) { S.g = g; S.sp = firstSp(g); Rahmen.show('atlas', true); if (S.mode !== 'atlas') setMode('atlas'); go(g === 'cb' ? 'side' : 'ground', true); syncUi(); }
function syncUi() {
  setSky(); buildViews(); const a = CA.G[S.g], y = CA.levels(S.g, S.sp); $$('[data-p]').forEach(b => { const g = b.dataset.g; b.setAttribute('aria-pressed', g ? S.g === g && !S.tour : isActive(b.dataset.p)); }); $('#lblBtn').checked = S.labels;
  if (S.mode !== 'identify') { if (spK !== S.g) { spK = S.g; pick('#spSeg', a.sp.map(s => ['sp:' + s[0], s[1], s[2]])); $$('#spSeg [data-p]').forEach(b => b.setAttribute('aria-pressed', isActive(b.dataset.p))); }
    setOut('#facT', `<span class="chipc" style="--c:${CA.LVL[a.lvl].c}">${a.ab}</span>${a.n}`); setOut('#facP', a.look + '.'); setOut('#facD', [['Level', CA.LVL[a.lvl].n], ['Shown here', `${ftT(y[0])} to ${ftT(y[1])}`], ['Made of', a.made], ['Precipitation', a.rain], ['Icing', a.ice], ['Turbulence', a.turb], ['Visibility inside', a.vis]].map(r => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('')); }
  const L = CA.LAT[S.lat]; setOut('#latT', ['high', 'mid', 'low'].map(k => `<tr><td><i style="background:${CA.LVL[k].c}"></i>${CA.LVL[k].n}</td><td>${L[k][0] ? L[k][0] : 'Surface'} to ${L[k][1]} km</td><td>${CA.ORDER.filter(g => CA.G[g].lvl === k).map(g => CA.G[g].ab).join(' ')}</td></tr>`).join(''));
  drawQuiz(); const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); tSl.value = S.t; setOut('#hudT', S.mode === 'levels' ? 'Levels, ' + L.n.toLowerCase() : S.mode === 'fly' ? 'Around the aircraft' : a.n); $('#hud').classList.toggle('empty', S.mode === 'identify'); setLabel(lbA, 'A321neo', S.mode === 'fly' && S.view === 'wide' ? ftT(PX3.y) : ''); if (LES) LES.refresh(); uiDirty = true;
}
$('#specs').innerHTML = [['10', 'genera in the WMO atlas'], ['6,500 ft', 'top of the low level'], ['16,500 to 45,000 ft', 'high level, temperate'], ['1° and 5°', 'limits for Cc, Ac, Sc'], ['22°', 'radius of the halo'], ['0 to −20 °C', 'worst icing in Cu con and Cb'], ['CB and TCU', 'named in a METAR'], ['20 NM', 'distance to a severe Cb']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');

/* ---------- Flug ---------- */
let prT = -1e9, tbS = 0; const wob = (t, a, b, c) => Math.sin(t * a) * 0.5 + Math.sin(t * b + 1.3) * 0.32 + Math.sin(t * c + 4.1) * 0.18;
function placeAir(dt, now) {
  const k = flyK(), u = S.t / 100, q = CA.flyAt(k, u), q2 = CA.flyAt(k, Math.min(1, u + 0.004)), P = plane(), t = now / 1000; PX3.set(q.x + flyX(k), q.y, flyZ(k)); const g = airIn(), tb = AIR.inC * CA.G[g].tb * (g === 'cu' ? { hum: 0.45, med: 1, con: 1.4 }[S.sp] || 1 : 1); tbS += (tb - tbS) * Math.min(1, dt * 2.5); AIR.tb = tb;
  P.g.position.copy(PX3); P.g.position.y += tbS * 2.6 * wob(t, 7.1, 11.3, 17.9); const pitch = Math.atan2(q2.y - q.y, Math.max(1, q2.x - q.x)); P.g.rotation.set(tbS * 0.10 * wob(t + 9, 4.3, 7.7, 12.1), 0, clamp(pitch, -0.2, 0.2) + 0.035 + tbS * 0.022 * wob(t + 5, 5.3, 9.1, 13.7)); P.g.visible = S.mode === 'fly' && S.view !== 'cockpit'; planeLife(dt, now);
}
function sense(now) { if (now - prT < 140 && now > prT) return; prT = now; const x = probe(PX3); AIR.ext = x; AIR.vis = Math.min(3.912 / Math.max(x, 1e-6), 5e4); const g = airIn(), ice = /ci|cs/.test(g); AIR.inC = ice ? smooth(x, 5e-5, 2.5e-4) : g === 'as' ? smooth(x, 2e-4, 1.2e-3) : smooth(x, 6e-4, 4e-3); AIR.t = CA.isaT(PX3.y, isaD()); AIR.ic = CA.icing(g, PX3.y, isaD(), AIR.inC > 0.4); }

/* ---------- Grösse und Bildschleife ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); sizeVol(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); uiDirty = true; if (!resize.a || Math.abs(resize.a - camera.aspect) > 0.12) { resize.a = camera.aspect; go(S.view, true); } }
window.addEventListener('resize', resize);
let shK = 0; function shiftView() { const w = stage.clientWidth, h = stage.clientHeight, hd = $('#hud'), on = getComputedStyle(hd).display !== 'none' && hd.offsetWidth > 0 && S.mode !== 'levels' && !phone(), to = on ? (hd.offsetWidth + 16) / 2 : 0; shK += (to - shK) * (window.CLA_STOP ? 1 : 0.12); if (Math.abs(to - shK) < 0.3) shK = to; const dy = phone() ? -h * 0.06 : 0; if (shK > 0.3 || dy) camera.setViewOffset(w, h, shK, dy, w, h); else camera.clearViewOffset(); }
let last = performance.now(), lastUi = 0, glT = 0, unK = -1; const HZ0 = new T.Color('#bdd2e8'), GRAU = new T.Color('#aeb6c0'), _d = V(0, 0, 0);
function frame(now, dt) {
  const M = S.mode; if (M === 'fly' && S.play) { S.t += dt / CA.FLY[flyK()][3] * 100; if (S.t >= 100) { S.t = 100; S.play = false; syncUi(); } }
  if (M === 'fly') { const o = PX3.clone(); placeAir(dt, now); sense(now); _d.copy(PX3).sub(o); if (tw) { const c = camPose(S.view); tw.p1 = c.p; tw.t1 = c.t; tw.p0.add(_d); tw.t0.add(_d); } else { camera.position.add(_d); controls.target.add(_d); } } else if (PLN.g) PLN.g.visible = false; placeStock(M === 'levels'); placePath(M === 'fly' && S.view === 'wide');
  // Wind: die Felder ziehen langsam, die Haufen quellen; Linsen und Cb bleiben stehen
  if (M === 'atlas' || M === 'identify') DR.x = (DR.x + dt * ({ ci: 60, cc: 26, cs: 45, ac: 22, as: 40, ns: 24, sc: 14, st: 9, cu: 12 }[S.g] || 0)) % 26000; const fl = M === 'fly' || S.view === 'side' && S.g === 'cu' || S.view === 'inside' && S.g === 'cu' ? 0 : DR.x; for (const v of VOLS) if (v.m.visible) v.U.uFlow.value = M === 'levels' || v.o.kind === 'cb' ? 0 : fl; VC.uBoil.value = now / 1000 * 3.2 % 100000;
  if (fl !== shFlow && Math.abs(fl - shFlow) > 1500 || fl === 0 && shFlow !== 0) { const a = DR.x; DR.x = fl; shade(); DR.x = a; } { const c = terrU.uSh.value; c.x = -shC.x - (fl - shFlow); }
  if (S.g === 'cb' && M !== 'levels' && !S.tour) { glT -= dt; if (glT < 0) glT = 2.5 + Math.random() * 6; const q = glT < 0.35 ? (glT > 0.2 ? 1 : glT > 0.13 ? 0.15 : 0.8) : 0; VC.uGl.value = q; } else VC.uGl.value = 0;
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else controls.update();
  camera.fov += (go.f - camera.fov) * Math.min(1, dt ? dt * 6 : 1); const cd = camera.position.distanceTo(controls.target); if (!go.l) { const g = groundY(camera.position.x, camera.position.z) + 40; if (camera.position.y < g) camera.position.y = g; } camera.near = go.l ? 2 : clamp(cd * 0.02, 0.8, 300); camera.far = 700000; TREES.visible = S.view === 'ground';
  const pl = M === 'fly'; VC.uNr.value = pl && S.view === 'chase' ? cd * 1.15 : pl && S.view === 'wide' && flyK() !== 'cb' && flyK() !== 'tour' ? cd * 0.6 : 0; VC.uFar.value = M === 'levels' ? 320000 : 115000; const weit = M === 'levels' ? 330 : S.g === 'cb' && !S.tour ? 210 : 0; VC.uHz.value = (weit || 110) * 1000; terrU.uVis.value = weit || 170;
  if (pl && S.view === 'cockpit' && tbS > 0.01) { const t = now / 1000; camera.rotation.z += tbS * 0.03 * wob(t, 5.1, 8.3, 14.7); camera.rotation.x += tbS * 0.012 * wob(t + 3, 6.7, 10.1, 16.3); }
  const un = under(); if (Math.abs(un - unK) > 0.004) { unK = un; terrU.uAmb.value = un; } skyU.uHaze.value = un < 0.99 ? 0.75 : 0.35; if (S.low) skyU.uHazeC.value.set('#d9b8a4').lerp(GRAU, (1 - un) * 0.8); else skyU.uHazeC.value.copy(HZ0).lerp(GRAU, clamp((1 - un) * 2, 0, 1)).multiplyScalar(lerp(1, 0.86, clamp((1 - un) * 1.8, 0, 1)));
  shiftView(); camera.updateProjectionMatrix(); lineMats.forEach(m => { m.uniforms.uPx.value = 2 * Math.tan(camera.fov * DEG / 2) / stage.clientHeight; });
  draw(); if (now - lastUi > 160 || uiDirty) { lastUi = now; uiDirty = false; setOut('#hudTab', hudHtml()); setOut('#tOut', fmt(CA.kft(PX3.y) ) + ' ft'); if (document.activeElement !== tSl) tSl.value = S.t; }
  updCall(); updRing(); updLabels(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone');
}
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!window.CLA_STOP && !document.hidden) frame(now, dt); }

/* ---------- Los ---------- */
buildLessons(); Rahmen.init({ onTab: n => { if (VIEWS[n] && S.mode !== n) { S.play = true; S.t = 0; setMode(n); } syncUi(); }, onLayout: resize });
S.view = 'ground'; resize(); setMode('atlas', 'ground'); requestAnimationFrame(tick);
