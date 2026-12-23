// Reiter «Meet» (auf einer Linie) und «Cross» (Kreuzen, Gewitter, Abfangen): Fall wählen, Regler schieben, Ergebnis und Rechenweg lesen.
const LAB = { meet: { k: 'opp', ks: ['opp', 'same', 'gap', 'slow', 'vert'] }, cross: { k: 'cross', ks: ['cross', 'cell', 'icpt'] } }, LV = {}; for (const k of KEYS) LV[k] = defs(k);
const EXTRA = { slow: [['Reduce at the right distance', () => ({ x: clamp(Math.round(FL.need), 10, 180) })]], cross: [['Collision course', () => ({ s: 0, turn: 0, dv: 0 })], ['Turn 30° right', () => ({ turn: 30, dv: 0 })]], cell: [['Pass behind', () => ({ turn: 20 })], ['Straight on', () => ({ turn: 0 })]], icpt: [['Fly with lead', () => ({ pure: 0 })], ['Point at the target', () => ({ pure: 1 })]] };
for (const t in LAB) $('#' + t + 'Case').innerHTML = LAB[t].ks.map(k => `<button type="button" data-k="${k}">${CASES[k].n}</button>`).join(''), $$('#' + t + 'Case [data-k]').forEach(b => b.addEventListener('click', () => openLab(t, b.dataset.k)));
function openLab(t, k, v) { const L = LAB[t]; L.k = k = k || L.k; if (v) LV[k] = { ...defs(k), ...v }; load(k, LV[k], { mode: t, view: CASES[k].view }); LV[k] = S.v; buildLab(t); }
function buildLab(t) {
  const k = LAB[t].k, C = CASES[k], h = $('#' + t + 'Ins');
  h.innerHTML = C.ins.map(i => `<div class="slrow"><label for="${t}-${i.k}">${i.n}</label><output id="${t}-${i.k}-o"></output></div><input type="range" id="${t}-${i.k}" min="${i.a}" max="${i.b}" step="${i.st}">`).join('') + (EXTRA[k] ? `<div class="two">${EXTRA[k].map((e, i) => `<button type="button" class="btn" data-x="${i}">${e[0]}</button>`).join('')}</div>` : '');
  for (const i of C.ins) { const e = $(`#${t}-${i.k}`), set = cam => { LV[k] = { ...S.v, [i.k]: +e.value }; load(k, LV[k], { mode: t, view: S.view, soft: true, noCam: !cam }); LV[k] = S.v; }; e.addEventListener('input', () => set(false)); e.addEventListener('change', () => set(true)); }
  h.querySelectorAll('[data-x]').forEach(b => b.addEventListener('click', () => { LV[k] = { ...S.v, ...EXTRA[k][+b.dataset.x][1]() }; load(k, LV[k], { mode: t, view: S.view, soft: true }); LV[k] = S.v; })); labUi();
}
const tone = () => { const F = FL; return F.k === 'vert' ? (F.tight ? 'red' : 'green') : F.icpt ? (F.ok ? (F.v.pure ? 'amber' : 'green') : 'red') : F.g === 'cross' ? (F.hit || F.cell && F.cpa.d < F.R ? 'red' : F.cpa.d < (F.sep || 0.5) ? 'amber' : 'green') : F.k === 'slow' ? (Math.abs(F.late - F.v.m) < 0.06 ? 'green' : 'amber') : 'blue'; };
const resTxt = () => (FL.hit && !FL.icpt && !FL.cell ? 'Collision course. ' : '') + FL.txt;
function labUi() {
  for (const t in LAB) { if (S.mode !== t) continue; const k = LAB[t].k, C = CASES[k]; $$('#' + t + 'Case [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); for (const i of C.ins) { const e = $(`#${t}-${i.k}`); if (!e) return; if (+e.value !== S.v[i.k]) e.value = S.v[i.k]; setOut(`#${t}-${i.k}-o`, i.f(S.v[i.k])); }
    const r = $('#' + t + 'Res'), c = tone(); r.className = 'verd' + (c === 'red' ? ' bad' : ''); setOut('#' + t + 'Res', `<b>${resTxt()}.</b>`); setOut('#' + t + 'How', FL.how.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')); }
}
