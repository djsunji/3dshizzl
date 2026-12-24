// Reiter Calculate: jede Aufgabe mit eigenen Werten, der Rechner stellt sich sofort ein.
$('#cSel').innerHTML = [['num', 'Numbers'], ...TG].map(([g, n]) => `<optgroup label="${n}">${TASKS.filter(t => t.g === g).map(t => `<option value="${t.id}">${t.n}</option>`).join('')}</optgroup>`).join('');
const CK = { id: 'time', v: {} };
function openTask(id) {
  CK.id = id; const t = TASK[id], v = CK.v[id] = CK.v[id] || defs(id); S.mode = 'calc'; $('#cSel').value = id;
  $('#cIns').innerHTML = t.ins.map(i => i.opt ? `<div class="slrow"><span>${i.n}</span></div><div class="pick four" data-o="${i.k}">${i.opt.map(o => `<button type="button" data-v="${o}">${MK[o].n}</button>`).join('')}</div>` : `<div class="slrow"><label for="in_${i.k}">${i.n}</label><output id="out_${i.k}"></output></div><input type="range" id="in_${i.k}" data-k="${i.k}" min="${i.a}" max="${i.b}" step="${i.s}">`).join('');
  $$('#cIns input').forEach(e => { e.value = v[e.dataset.k]; e.addEventListener('input', () => { v[e.dataset.k] = +e.value; setTask(); }); }); $$('#cIns [data-o] button').forEach(b => b.addEventListener('click', () => { const k = b.parentNode.dataset.o; v[k] = b.dataset.v; if (id === 'conv') { const o = k === 'a' ? 'b' : 'a'; if (MK[v[o]].g !== MK[v[k]].g || v[o] === v[k]) v[o] = Object.keys(MK).find(q => q !== v[k] && MK[q].g === MK[v[k]].g); } setTask(); }));
  load(id, v, S.view, undefined); calcUi();
}
function setTask() { const st = S.st; S.v = { ...CK.v[CK.id] }; S.ms = null; S.hide = false; solve(); if (STEPS.length) { S.play = false; setStep(Math.max(st, STEPS.length - 1)); } syncUi(); }
function calcUi() {
  if (S.mode !== 'calc' || tab0 !== 'calc') return; const t = TASK[CK.id], v = CK.v[CK.id], ok = okTask(CK.id, v);
  for (const i of t.ins) { if (i.opt) $$(`#cIns [data-o="${i.k}"] button`).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v[i.k])); else setOut('#out_' + i.k, (i.u === '°' && !/Drift/.test(i.n) ? r3(v[i.k]) : i.k === 'c' || /Drift/.test(i.n) ? sgn(v[i.k]) : F(v[i.k], 5)) + (i.u && i.u !== '°' ? ' ' + i.u : i.u)); }
  const r = $('#cRes'); r.className = 'verd' + (ok ? '' : ' bad'); r.innerHTML = ok ? `<b>${t.name}${t.id === 'hdg' ? ' and GS' : t.wind && t.id !== 'xw' ? ' and speed' : ''}: ${ans(CK.id, v)}</b>` : 'These values do not fit on the computer. The wind would be too strong.';
  setOut('#cSteps', ok ? STEPS.map((s, i) => `<li><button type="button" data-i="${i}" class="${i === S.st ? 'on' : ''}">${s.t}</button></li>`).join('') : ''); $$('#cSteps [data-i]').forEach(b => { b.onclick = () => setStep(+b.dataset.i, true); });
  const e = extra(CK.id, v); setOut('#cNote', ok ? e : '');
}
// Vergleich mit der genauen Rechnung, wo sich das lohnt
function extra(id, v) { if (id === 'tas') { const x = tasX(v.cas, v.pa, v.c); return `Exact formula with compressibility: ${Math.round(x)} kt.`; } if (id === 'mass') return `Density of the fuel: ${v.sg.toFixed(2)} kg per litre.`; if (id === 'da') return `ISA at this height: ${sgn(Math.round(isaC(v.pa)))} °C.`; if (id === 'true') return `ISA at this height: ${sgn(Math.round(isaC(v.h)))} °C.`; return ''; }
$('#cSel').addEventListener('change', e => openTask(e.target.value)); const stepTask = d => { const i = TASKS.findIndex(t => t.id === CK.id); openTask(TASKS[(i + d + TASKS.length) % TASKS.length].id); }; $('#cPrev').addEventListener('click', () => stepTask(-1)); $('#cNext').addEventListener('click', () => stepTask(1));
