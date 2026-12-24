// Ablauf: welcher Raum gezeigt wird, Neustart der Flüge, Befehle aus Lektionen und Menü, Zeitschritte.
let SIM = null, acc = 0, dpsi = 0;
const LABS = { chip: CHIP, acce: ACCE, disc: DSC, gens: GENS, box: BOX, fan: FANG, north: NOR }, FLOOR = { chip: -1.5, acce: -3.86, disc: -0.55, gens: -1.56, box: -1.62, fan: -0.62, north: -0.62 };
function neu() { SIM = AH.newSim(S.scn, { src: S.src, grade: S.grade, inp: inpOf(), dual: S.dual, ali: S.ali, seed: 5 }); S.t = 0; acc = 0; S.done = false; camReset = true; ghA = 0; if (SIM.D.gnd || SIM.D.rwy || DPOS.y < 100) DPOS.set(0, 900, 0); }
function setMode(m) {
  const nu = S.mode !== m; S.mode = m; const f = m === 'fly'; LAB.visible = !f; FLY.visible = f; for (const k in LABS) LABS[k].visible = k === m; sky.visible = ground.visible = f; CU.show(f); if (!f) { APT.visible = false; LFL.position.y = FLOOR[m]; LFL.updateMatrixWorld(); } scene.background = f ? null : BGT.t; labL.visible = !f; hemiL.intensity = f ? TH.hemi : isDark() ? 0.42 : 0.5; keyL.intensity = f ? TH.key : isDark() ? 0.12 : 0.2; if (nu && !f) { S.t = 0; CS.tr = []; } return nu;
}
themeHooks.push(d => { labL.intensity = d ? 1.05 : 0.95; floorM.opacity = d ? 0.45 : 0.24; if (SIM) setMode(S.mode); });
/* ---------- Befehle: «schlüssel:wert», mehrere mit | getrennt ---------- */
// scn:flug,quelle  inp:ausgefallene  grade:  ali:  dual:  xray:  up:  slow:  view:  chip:rate,30  acce:0.2  disc:free,40  gens:  box:roll  fan:bias  north:47  tab:
const VW = { fly: ['behind', 'side', 'above', 'inside'], chip: ['over', 'side', 'fingers', 'ride'], acce: ['over', 'side'], disc: ['over', 'above', 'ride'], gens: ['over', 'chip'], box: ['over', 'gyros'], fan: ['over', 'above'], north: ['over', 'above'] };
function run1(c, st) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), P = v.split(',');
  if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'view') { st.view = v; return; } if (k === 'slow') { S.slow = +v; return; }
  if (k === 'scn') { S.scn = P[0]; if (P[1]) S.src = P[1]; S.out = ''; S.dual = 0; if (P[0] !== 'align') S.ali = 'still'; st.mode = 'fly'; st.neu = true; return; }
  if (k === 'inp') { if (S.mode !== 'fly' || SIM.scn !== 'weave' || SIM.o.src !== 'full' || SIM.o.dual || S.frisch) { S.scn = 'weave'; S.src = 'full'; S.dual = 0; st.neu = true; } st.mode = 'fly'; S.out = v; return; }
  if (k === 'grade' || k === 'ali') { S[k] = v; if (k === 'ali') { S.scn = 'align'; S.src = 'full'; S.dual = 0; S.out = ''; } st.mode = 'fly'; st.neu = true; return; }
  if (k === 'dual') { S.dual = +v; if (+v) { S.scn = 'weave'; S.src = 'full'; S.out = ''; } st.mode = 'fly'; st.neu = true; return; }
  if (k === 'xray' || k === 'up') { S[k] = +v; return; }
  st.mode = k; if (k === 'chip') S[P[0]] = +P[1]; else if (k === 'acce') S.ag = +v; else if (k === 'disc') { S.dk = P[0]; S.w = +P[1]; DS.t = 0; } else if (k === 'box') S.ax = v || 'roll'; else if (k === 'fan') { S.fk = v; S.t = 0; } else if (k === 'north') S.lat = +v;
}
function act(c) {
  const st = {}, k0 = S.ali; c.split('|').forEach(q => run1(q, st)); const nu = st.mode ? setMode(st.mode) : false; if (st.neu) neu(); else if (SIM) SIM.o.inp = inpOf(); if (st.neu || nu || st.mode === 'fan') S.play = true;
  S.frisch = 0; if (st.view || nu || !VW[S.mode].includes(S.view)) go(st.view && VW[S.mode].includes(st.view) ? st.view : nu || !VW[S.mode].includes(S.view) ? VW[S.mode][0] : S.view, nu); if (k0 !== S.ali && S.view === 'side' && S.mode === 'fly') go('side'); syncUi();
}
const isOut = v => S.out.split(',').filter(Boolean).sort().join() === v.split(',').filter(Boolean).sort().join();
function lesActive(c) {
  return c.split('|').every(q => { const i = q.indexOf(':'), k = q.slice(0, i), v = q.slice(i + 1), P = v.split(','), f = S.mode === 'fly'; switch (k) {
    case 'view': return S.view === v; case 'slow': return S.slow === +v; case 'scn': return f && S.scn === P[0] && (!P[1] || S.src === P[1]) && !S.dual && !S.out; case 'inp': return f && S.scn === 'weave' && S.src === 'full' && !S.dual && isOut(v); case 'grade': return f && S.grade === v; case 'ali': return f && S.scn === 'align' && S.ali === v; case 'dual': return f && S.dual === +v; case 'xray': case 'up': return f && S[k] === +v;
    case 'chip': return S.mode === 'chip' && S[P[0]] === +P[1]; case 'acce': return S.mode === k && S.ag === +v; case 'disc': return S.mode === k && S.dk === P[0] && S.w === +P[1]; case 'box': return S.mode === k && S.ax === v; case 'fan': return S.mode === k && S.fk === v; case 'north': return S.mode === k && S.lat === +v; case 'gens': return S.mode === k; } return false; });
}
function replay() { if (S.mode === 'fly') neu(); else { S.t = 0; DS.t = 0; CS.tr = []; CS.a = 0; } S.play = true; syncUi(); }
/* ---------- Zeit ---------- */
function advance(dt) {
  const d = S.play ? dt * S.slow : 0; dpsi = 0; if (S.mode !== 'fly') { S.t += d; return d; } const s = SIM, D = s.D; if (!d) return 0; acc = Math.min(acc + d * D.warp, 0.1 * D.warp * Math.max(1, S.slow) + D.dt); while (acc >= D.dt) { acc -= D.dt; AH.step(s); if (D.T && s.t >= D.T) { S.play = false; S.done = true; acc = 0; syncUi(); break; } }
  S.t = s.t; if (!D.gnd && !D.rwy) { const v = 70 * d; DPOS.x += Math.cos(s.psi) * v; DPOS.z += Math.sin(s.psi) * v; } return d;
}
