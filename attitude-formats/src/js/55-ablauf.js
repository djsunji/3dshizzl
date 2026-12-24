// Ablauf: welcher Raum gezeigt wird, Flüge, eigener Versuch, Befehle aus Lektionen und Menü, Zeitschritte.
let SIM = null;
function neu(from) { SIM = AF.newSim(S.scn, { ph: S.hph, th: S.hth, from: from && (S.scn === 'hold' || S.scn === 'hand') ? from : null }); S.t = 0; S.done = false; camReset = true; if (S.scn === 'x498') { DPOS.x = -9000; DPOS.z = 2600; } else if (DPOS.y !== 3100) DPOS.set(0, 3100, 0); }
const night = () => S.mode === 'fly' && S.scn === 'x498';
let nightOn = null;
function lights() {
  const m = S.mode, f = m === 'fly', d = isDark(), n = night(); if (nightOn !== n) { nightOn = n; const D = n ? NIGHT : THEME[d ? 'dark' : 'light']; skyU.uTop.value.set(D.top); skyU.uHor.value.set(D.hor); skyU.uBot.value.set(D.bot); skyU.uDark.value = n || d ? 1 : 0; groundU.uFog.value.set(D.hor); groundU.uDark.value = n || d ? 1 : 0; groundU.uLight.value = n ? 1.7 : d ? 1.35 : 1.16; skyU.uGlow.value.set(n ? '#3c2614' : d ? '#3a2418' : '#1c140a'); keyL.color.set(n || d ? '#a9c0ff' : '#ffe6c2').convertSRGBToLinear(); if (CU.U) { CU.U.uDark.value = n || d ? 1 : 0; CU.U.uTint.value.set(n ? '#9fb2dc' : d ? '#b4c2e4' : '#fffaf0'); CU.sh.material.opacity = 0.34; } }
  hemiL.intensity = f ? n ? NIGHT.hemi : TH.hemi : d ? 0.42 : 0.5; keyL.intensity = f ? n ? NIGHT.key : TH.key : m === 'field' ? 0.7 : d ? 0.12 : 0.2; labL.intensity = f ? 0 : m === 'field' ? d ? 1.1 : 1.0 : d ? 1.15 : 1.05; labL.visible = !f; keyL.castShadow = f; const E_ = f ? n || d ? ENVS.night : ENVS.day : ENVS.lab; if (scene.environment !== E_) scene.environment = E_;
}
function setMode(m) { const nu = S.mode !== m; S.mode = m; const f = m === 'fly'; LAB.visible = m === 'bench' || m === 'test'; FIELD.visible = m === 'field'; FLY.visible = f; sky.visible = ground.visible = f; CU.show(f); if (!f) APT.visible = false; scene.background = f ? null : BGT.t; if (m !== 'test') stopTest(); lights(); return nu; }
themeHooks.push(d => { floorM.opacity = d ? 0.5 : 0.2; POOL.material.opacity = d ? 0.16 : 0.9; nightOn = null; if (SIM) lights(); });
/* ---------- Eigener Versuch ---------- */
// Q: noch zu prüfende Anzeigen, i: laufender Versuch, st: wait (geradeaus), show (Schräglage da, Eingabe erwartet), after (Antwort), end
const TS = { on: 0, f: 'W', Q: [], L: [], A: [], i: 0, st: 'idle', t: 0, ph: 0, a0: 0, msg: '' };
function stopTest() { if (TS.on) { TS.on = 0; TS.st = 'idle'; TS.ph = 0; } }
function startTest(v) { const Q = v === 'both' ? ['W', 'R'] : [v]; MY = MY || {}; TS.Q = Q.slice(1); beginRun(Q[0]); }
function beginRun(f) { Object.assign(TS, { on: 1, f, L: AF.trials(Math.random, AF.NT), A: [], i: 0, st: 'ready', t: 0, ph: 0, msg: '' }); S.one = f; S.play = true; }
function testKey(k) {
  if (S.mode !== 'test') return; if (TS.st === 'end') return; if (TS.st !== 'show' || !S.play) return; const L = TS.L[TS.i], ok = AF.judge(L.ph, k), rt = performance.now() - TS.t0; TS.A.push({ ok, rt, ph: L.ph }); TS.ok = ok; TS.a0 = TS.ph; TS.st = 'after'; TS.t = 0;
}
function stepTest(d) {
  if (!TS.on) { TS.ph = 0; return; } TS.t += d; const L = TS.L[TS.i];
  if (TS.st === 'ready') { TS.ph = 0; if (TS.t > 2.4) { TS.st = 'wait'; TS.t = 0; } }
  else if (TS.st === 'wait') { TS.ph = 0; if (TS.t > L.wait) { TS.st = 'show'; TS.t = 0; TS.t0 = performance.now(); } }
  else if (TS.st === 'show') TS.ph = L.ph * smooth(TS.t, 0, 0.22);
  else if (TS.st === 'after') { const s = Math.sign(L.ph); TS.ph = TS.ok ? TS.a0 * (1 - smooth(TS.t, 0, 0.55)) : TS.t < 0.6 ? TS.a0 + s * 28 * smooth(TS.t, 0, 0.6) : (TS.a0 + s * 28) * (1 - smooth(TS.t, 0.75, 1.5)); if (TS.t > (TS.ok ? 0.65 : 1.6)) { TS.i++; TS.t = 0; if (TS.i < TS.L.length) TS.st = 'wait'; else { MY[TS.f] = AF.summary(TS.A); if (TS.Q.length) beginRun(TS.Q.shift()); else TS.st = 'end'; syncUi(); } } }
}
function testCard() { const c = f => MY && MY[f] ? [[`${MY[f].wrong} of ${MY[f].n}`, MY[f].wrong ? 'x' : 'g'], MY[f].rt ? (MY[f].rt / 1000).toFixed(2) + ' s' : '–'] : ['–', '–']; return tab(['You', 'Wrong', 'Time'], [['Moving horizon', ...c('W')], ['Moving aircraft', ...c('R')]]); }
/* ---------- Befehle: «schlüssel:wert», mehrere mit | getrennt ---------- */
// mode:fly|bench|test|field  scn:flug  hold:quer,längs  dials:WR  mis:1  one:W  test:W|R|both  field:nov  seek:20  view:  slow:  tab:
const VW = { fly: ['split', 'ship', 'earth', 'inside'], bench: ['front', 'room', 'open'], test: ['front'], field: ['over'] };
function act(c) {
  const st = {}, o = SIM ? { ph: SIM.ph, th: SIM.th, slow: SIM.slow, psi: SIM.psi } : null;
  for (const q of c.split('|')) { const i = q.indexOf(':'), k = q.slice(0, i), v = q.slice(i + 1), P = v.split(',');
    if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'view') st.view = v; else if (k === 'slow') S.slow = +v; else if (k === 'mode') { st.mode = v; if (v === 'bench') S.one = S.one && st.one ? S.one : ''; } else if (k === 'scn') { S.scn = v; st.neu = 1; if (v === 'x498') S.mis = 0; if (S.mode === 'test' || S.mode === 'field') st.mode = st.mode || 'fly'; } else if (k === 'hold') { S.scn = 'hold'; S.hph = +P[0]; S.hth = +P[1] || 0; st.neu = 1; if (S.mode === 'test' || S.mode === 'field') st.mode = st.mode || 'fly'; } else if (k === 'dials') S.dials = v; else if (k === 'mis') S.mis = +v; else if (k === 'one') { S.one = v; st.one = 1; } else if (k === 'seek') st.seek = +v; else if (k === 'test') { st.mode = 'test'; st.test = v; } else if (k === 'field') { st.mode = 'field'; S.set = v; S.t = 0; S.play = true; } }
  const nu = st.mode ? setMode(st.mode) : false; if (st.neu) { neu(o); S.play = true; } if (st.seek !== undefined) { SIM.t = st.seek; AF.place(SIM); S.play = true; S.done = false; } lights(); if (st.test) startTest(st.test);
  const L = VW[S.mode].filter(v => !(v === 'inside' && S.scn === 'x498')); let v = st.view || S.view; if (!L.includes(v)) v = L[0]; if (st.view || nu || v !== S.view || st.neu && S.scn === 'x498' || S.mode === 'field' || curK !== camKey()) go(v, nu); syncUi();
}
const lesActive = c => c.split('|').every(q => { const i = q.indexOf(':'), k = q.slice(0, i), v = q.slice(i + 1), P = v.split(','); switch (k) { case 'mode': return S.mode === v; case 'view': return S.view === v; case 'slow': return S.slow === +v; case 'scn': return S.scn === v && (S.mode === 'fly' || S.mode === 'bench'); case 'hold': return S.scn === 'hold' && S.hph === +P[0] && S.hth === (+P[1] || 0) && (S.mode === 'fly' || S.mode === 'bench'); case 'dials': return S.dials === v; case 'mis': return S.mis === +v; case 'one': return S.one === v; case 'test': return S.mode === 'test' && TS.on === 1 && TS.f === v; case 'field': return S.mode === 'field' && S.set === v; } return false; });
function replay() { if (S.mode === 'fly' || S.mode === 'bench') { const q = S.scn === 'hand' || S.scn === 'hold' ? null : null; neu(q); } else if (S.mode === 'test' && TS.on) startTest(TS.f); S.t = 0; S.play = true; S.done = false; syncUi(); }
/* ---------- Zeit ---------- */
const keysOn = { left: 0, right: 0 };
function advance(dt) {
  const d = S.play ? dt * S.slow : 0; if (!d) return 0; S.t += d; if (S.mode === 'test') { stepTest(d); return d; } if (S.mode === 'field') return d; const s = SIM; if (s.scn === 'hand') s.inp = keysOn.right - keysOn.left; let r = d; while (r > 1e-9) { const q = Math.min(0.05, r); AF.step(s, q); r -= q; } if (s.D.T && s.t >= s.D.T) { S.play = false; S.done = true; syncUi(); }
  if (S.mode === 'fly') { const v = (s.scn === 'x498' ? s.kt * AF.KT * Math.cos(s.th * DEG) : 70) * d; DPOS.x += Math.cos(s.psi * DEG) * v; DPOS.z += Math.sin(s.psi * DEG) * v; } return d;
}
