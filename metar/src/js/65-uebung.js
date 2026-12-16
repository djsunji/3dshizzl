// Übung: zufälliges Wetter in Zürich. «Decode» fragt nach einer Gruppe, «Read the sky» zeigt das Wetter nur im Bild
// und man wählt das passende METAR. Jede Frage hat vier Antworten, die richtige wird gemischt.
const QZ = { mode: 'dec', seed: 1 + Math.floor(Math.random() * 99999), q: null, done: false, ok: 0, n: 0, last: [] };
try { const r = JSON.parse(localStorage.getItem('metar-quiz') || 'null'); if (r) { QZ.ok = r.ok || 0; QZ.n = r.n || 0; } } catch (e) {}
const uniq = a => { const o = []; for (const x of a) if (x && !o.includes(x)) o.push(x); return o; };
const QGEN = {
  wind(W) {
    const w = W.wind; if (!w || w.calm) return null;
    const g = (w.vrb ? 'VRB' : pad(w.dir, 3)) + pad(w.spd) + (w.gust ? 'G' + pad(w.gust) : '') + 'KT';
    if (w.vrb) return { g, q: 'What does ' + g + ' mean?', a: ['Variable direction, ' + w.spd + ' kt', 'From 0' + pad(w.spd) + '° at ' + w.spd + ' kt', 'Wind varying between ' + w.spd + ' and 10 kt', 'Gusts up to ' + w.spd + ' kt'], why: 'VRB: the direction is variable, usually when the speed is below 3 kt.' };
    const d = pad(w.dir, 3), gs = w.gust ? ', gusts ' + w.gust + ' kt' : '';
    return { g, q: 'What does ' + g + ' mean?', a: ['From ' + d + '° true at ' + w.spd + ' kt' + gs, 'Towards ' + d + '° at ' + w.spd + ' kt' + gs, 'From ' + d + '° magnetic at ' + w.spd + ' kt' + gs, w.gust ? 'From ' + d + '° true at ' + w.gust + ' kt, lulls ' + w.spd + ' kt' : 'From ' + d + '° true at ' + w.spd + ' m/s'], why: 'The direction is where the wind blows from, in degrees true; the speed is the 10-minute mean' + (w.gust ? ', G gives the gusts.' : '.') };
  },
  vis(W) {
    if (W.cavok || W.vis === null) return null;
    const v = W.vis, g = v >= 10000 ? '9999' : pad(v, 4);
    if (v >= 10000) return { g, q: 'What does the visibility group ' + g + ' mean?', a: ['Visibility 10 km or more', 'Visibility 9,999 ft', 'Visibility exactly 9.999 km', 'Visibility not measured'], why: '9999 stands for 10 km or more.' };
    return { g, q: 'What does the visibility group ' + g + ' mean?', a: ['Visibility ' + fmt(v) + ' m', 'Visibility ' + fmt(v) + ' ft', 'Visibility ' + fmt(v * 10) + ' m', 'RVR ' + fmt(v) + ' m'], why: 'Visibility is given in metres with four digits.' };
  },
  rvr(W) {
    const r = W.rvr[0]; if (!r) return null;
    const g = 'R' + r.rwy + '/' + r.pre + pad(r.m, 4) + r.tend, t = { U: ', increasing', D: ', decreasing', N: ', no change' }[r.tend] || '';
    return { g, q: 'What does ' + g + ' mean?', a: ['RVR on runway ' + r.rwy + ': ' + fmt(r.m) + ' m' + t, 'Visibility ' + fmt(r.m) + ' m in the direction of runway ' + r.rwy, 'RVR on runway ' + r.rwy + ': ' + fmt(r.m) + ' ft' + t, 'Runway ' + r.rwy + ' braking action ' + r.m], why: 'R, runway, slash, RVR in metres and the tendency U, D or N.' };
  },
  wx(W) {
    const w = W.wx.find(x => !x.unk); if (!w) return null;
    const g = w.g || '', alt = [];
    const mk = o => MET.wxText(Object.assign({}, w, o));
    alt.push(mk({ int: w.int === '-' ? '+' : '-' }));
    alt.push(mk({ vc: !w.vc, int: '' }));
    alt.push(mk({ desc: w.desc === 'SH' ? 'FZ' : w.desc ? '' : 'SH' }));
    alt.push(mk({ ph: w.ph.map(p => ({ RA: 'SN', SN: 'RA', DZ: 'RA', FG: 'BR', BR: 'FG', HZ: 'FU', GR: 'GS' })[p] || p) }));
    return { g, q: 'What does ' + g + ' mean?', a: uniq([MET.wxText(w), ...alt]).slice(0, 4), why: 'Intensity (− light, + heavy), descriptor, phenomenon. ' + MET.wxText(w) + '.' };
  },
  cloud(W) {
    const l = W.clouds.find(x => x.ft !== null); if (!l) return null;
    const g = l.cov + pad(l.ft / 100, 3) + (l.type || ''), ok = { FEW: '1–2', SCT: '3–4', BKN: '5–7', OVC: '8' }[l.cov], other = { FEW: '3–4', SCT: '5–7', BKN: '3–4', OVC: '5–7' }[l.cov];
    const ty = l.type === 'CB' ? ', cumulonimbus' : l.type === 'TCU' ? ', towering cumulus' : '';
    return { g, q: 'What does ' + g + ' mean?', a: [ok + ' oktas, base ' + fmt(l.ft) + ' ft above the aerodrome' + ty, ok + ' oktas, base ' + fmt(l.ft) + ' ft above sea level' + ty, ok + ' oktas, base ' + fmt(l.ft * 10) + ' ft above the aerodrome' + ty, other + ' oktas, base ' + fmt(l.ft) + ' ft above the aerodrome' + ty], why: l.cov + ' = ' + ok + ' oktas; the height is in hundreds of feet above the aerodrome.' };
  },
  ceil(W) {
    if (W.cavok || (!W.clouds.length && W.vv === undefined)) return null;
    const c = MET.ceiling(W), g = W.vv !== undefined ? 'VV' + pad(W.vv / 100, 3) : W.clouds.map(l => l.cov + pad(l.ft / 100, 3) + (l.type || '')).join(' ');
    const right = c ? fmt(c.ft) + ' ft' : 'No ceiling';
    const alts = [c ? 'No ceiling' : null, ...W.clouds.map(l => fmt(l.ft) + ' ft'), c ? fmt(c.ft * 10) + ' ft' : null, W.clouds[0] ? fmt(W.clouds[0].ft + 1416) + ' ft' : null, '5,000 ft'];
    return { g, q: 'What is the ceiling?', a: uniq([right, ...alts.filter(x => x !== right)]).slice(0, 4), why: 'The ceiling is the lowest BKN or OVC layer below 20,000 ft (or the vertical visibility). ' + (c ? 'Here ' + fmt(c.ft) + ' ft.' : 'There is none here.') };
  },
  temp(W) {
    if (W.t === null) return null;
    const tt = v => (v < 0 ? 'M' : '') + pad(Math.abs(v)), g = tt(W.t) + '/' + tt(W.td), c = v => (v < 0 ? '−' : '') + Math.abs(v) + ' °C';
    return { g, q: 'What does ' + g + ' mean?', a: ['Temperature ' + c(W.t) + ', dew point ' + c(W.td), 'Temperature ' + c(-W.t || 1) + ', dew point ' + c(-W.td || 2), 'Temperature ' + c(W.td) + ', dew point ' + c(W.t), 'Maximum ' + c(W.t) + ', minimum ' + c(W.td)], why: 'Temperature first, then dew point; M stands for minus.' };
  },
  qnh(W) { if (!W.qnh) return null; const g = 'Q' + pad(W.qnh, 4); return { g, q: 'What does ' + g + ' mean?', a: ['QNH ' + W.qnh + ' hPa', 'QFE ' + W.qnh + ' hPa', 'QNH ' + (W.qnh / 100).toFixed(2) + ' inHg', 'Pressure altitude ' + fmt(W.qnh) + ' ft'], why: 'Q gives the QNH in whole hectopascals (rounded down).' }; },
  xwind(W) {
    const w = W.wind; if (!w || w.vrb || w.calm || w.spd < 8) return null;
    const x = MET.rwyWind(W, R14.qfu), cr = Math.round(x.cross), g = pad(w.dir, 3) + pad(w.spd) + (w.gust ? 'G' + pad(w.gust) : '') + 'KT';
    const alts = [Math.round(Math.abs(x.head)), w.spd, Math.max(0, cr - 6), cr + 6].filter(v => v !== cr);
    return { g, q: 'Runway 14 points 137° true. What is the mean crosswind component?', a: uniq([cr + ' kt', ...alts.map(v => v + ' kt')]).slice(0, 4), why: 'Crosswind = speed × sin(angle). Angle ' + Math.round(Math.abs(((w.dir - R14.qfu + 540) % 360) - 180)) + '°: ' + w.spd + ' × sin ≈ ' + cr + ' kt.' };
  },
  vfr(W) {
    const v = MET.ctrVfr(W), g = MET.write(W).split(' ').slice(3).join(' ');
    return { g: null, q: 'May a VFR flight take off from Zürich (control zone) without special VFR?', a: v.ok ? ['Yes: visibility 5 km or more and ceiling 1,500 ft or more', 'No: the ceiling is below 1,500 ft', 'No: the visibility is below 5 km', 'Only with special VFR'] : ['No: ' + v.why.join(' and '), 'Yes: the minima are 1,500 m and 500 ft', 'Yes: VFR minima do not apply at night', 'Yes, if the pilot holds an instrument rating'], why: 'SERA.5005: in a control zone VFR take-off and landing need a ground visibility of 5 km and a ceiling of 1,500 ft.' };
  },
};
function newQuestion() {
  QZ.seed++; QZ.done = false;
  const z = MET.random(QZ.seed), W = z.W, code = MET.write(W);
  if (QZ.mode === 'sky') {
    const kinds = [z.kind]; const pool = MET.KINDS.filter(k => k !== z.kind);
    while (kinds.length < 4) { const k = pool.splice(Math.floor(Math.random() * pool.length), 1)[0]; if (!(z.kind === 'cavok' && k === 'fair') && !(z.kind === 'fair' && k === 'cavok')) kinds.push(k); }
    const opts = kinds.map((k, i) => { if (!i) return code; const o = MET.random(QZ.seed * 7 + i, k).W; o.time = W.time; return MET.write(o); });
    QZ.q = { sky: true, q: 'Look at the sky, the runway and the windsock (try all views). Which METAR fits?', a: opts, why: 'The report: ' + code + '.', code };
  } else {
    const keys = Object.keys(QGEN).filter(k => !QZ.last.includes(k)), order = keys.sort(() => Math.random() - 0.5);
    let q = null; for (const k of order) { q = QGEN[k](W); if (q && q.a.length === 4) { QZ.last = [k, ...QZ.last].slice(0, 4); break; } q = null; }
    if (!q) q = QGEN.vis(W) || QGEN.temp(W);
    q.code = code; QZ.q = q;
  }
  const n = QZ.q.a.length, ord = [...Array(n).keys()].sort(() => Math.random() - 0.5);
  QZ.q.ord = ord;
  S.src = 'quiz'; S.trend = false; applyWeather(W); setTime(0); S.play = true;
  if (QZ.mode === 'sky' && S.view !== 'rwy' && S.view !== 'over') go('rwy');
  drawQuiz(); syncUi();
}
function drawQuiz() {
  const q = QZ.q; if (!q) return;
  let code = q.code;
  if (q.g && !q.sky) { const i = code.indexOf(q.g); if (i >= 0) code = code.slice(0, i) + '<mark>' + q.g + '</mark>' + code.slice(i + q.g.length); }
  let h = q.sky && !QZ.done ? '' : `<div class="code">${code}</div>`;
  h += `<p class="q">${q.q}</p><div class="ans">` + q.ord.map((j, i) => `<button type="button" data-j="${j}"${q.sky ? ' class="mono"' : ''}><b>${'ABCD'[i]}</b><span>${q.a[j]}</span></button>`).join('') + '</div><div class="why" hidden></div>';
  setOut('#qz', h);
  $$('#qz .ans button').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j)));
  setOut('#qScore', QZ.n ? `<b>${QZ.ok}</b> of ${QZ.n} right` : 'Answer to start the score');
}
function answer(j) {
  if (QZ.done) return; QZ.done = true; QZ.n++; const ok = j === 0; if (ok) QZ.ok++;
  try { localStorage.setItem('metar-quiz', JSON.stringify({ ok: QZ.ok, n: QZ.n })); } catch (e) {}
  const q = QZ.q;
  if (q.sky) { drawQuiz(); }
  $$('#qz .ans button').forEach(b => { b.disabled = true; const jj = +b.dataset.j; if (jj === 0) b.classList.add('ok'); else if (jj === j) b.classList.add('bad'); });
  const w = $('#qz .why'); w.hidden = false; w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`;
  setOut('#qScore', `<b>${QZ.ok}</b> of ${QZ.n} right`); changed();
}
$$('#qSeg [data-q]').forEach(b => b.addEventListener('click', () => { QZ.mode = b.dataset.q; $$('#qSeg [data-q]').forEach(x => x.setAttribute('aria-pressed', x === b)); newQuestion(); }));
$('#qNext').addEventListener('click', newQuestion);
