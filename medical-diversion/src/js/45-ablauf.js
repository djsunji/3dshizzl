// Aus Zustand und Zeit wird das Bild gestellt: Patient auf der Liege, Notfall in der Kabine, Übergabe am Boden, Arbeit im Cockpit.
const SM = PPL.userData.pt = {};
for (const p of [PTS, PTL]) { p.userData.sm = mkMask(p.userData.hd, true); const m = p.userData.mask; m.remove(m.children[2]); }   // Schlauch zum Cockpit weg, hier führt er zur Flasche
let PT = PTL;
/* ---------- Haltung ---------- */
// th: 0 aufrecht … π/2 liegend, leg: Beine über der Waagrechten, knee: 0 Unterschenkel hängen, π/2 Beine gestreckt; arms: Haltung je Arm
const ARM = { rest: (a, s) => [0.1, 0.3 * s, 0, -0.2], lie: (a, s) => [0.02, 0, -0.24 * s, -1.42], lift: (a, s) => [1.4, 0, -0.08 * s, -1.42], hang: (a, s) => [-0.05, 0, -0.05 * s, -1.2] };
function setArms(p, A, w) { p.userData.arms.forEach((a, i) => { const q = ARM[A[i] || A[0]](a, a.s); a.sh.rotation.order = 'XYZ'; a.sh.rotation.set(q[2], q[1], q[0]); a.el.rotation.set(0, 0, q[3]); }); }
// Innenleben nur dort, wo es der Lernstoff ist: Reiter Patient und Blick auf die Brust
const inside = () => S.mode === 'pat' || S.mode === 'cab' && S.view === 'cpr';
function patient(o) {
  const lie = o.th > 0.8, p = PT = lie ? PTL : PTS; PTS.visible = !lie; PTL.visible = lie; const u = p.userData; p.position.copy(o.pos); p.rotation.set(0, o.yaw || 0, 0); u.up.rotation.set(o.roll || 0, 0, o.th - (o.slump || 0)); u.hd.rotation.set(0.25 * (o.drop || 0), 0, o.head || 0);
  u.legs.forEach(l => { l.hip.rotation.set(0, 0, o.leg || 0); l.kn.rotation.set(0, 0, o.knee === undefined ? 0.06 : o.knee); }); setArms(p, o.arms || ['rest', 'rest']);
  if (o.sink) { const a = u.arms[1], k = o.sink; a.sh.rotation.z = lerp(1.4, 0.15, k); a.el.rotation.z = lerp(-1.42, -1.1, k); }
  u.state({ brain: o.brain, sick: o.sick, beat: o.beat, shut: o.shut }); u.mask.visible = !!o.oxy; u.sm.visible = !!o.sm; const m = u.mat.u; m.uHb.value.set(...(o.hb || [0, 0, 0, 0])); m.uHh.value.set(...(o.hh || [0, 0, 0, 0])); m.uLung.value = o.lung || 0; m.uIn.value = inside() ? 1 : 0; p.updateMatrixWorld(true);
}
const onUp = (x, y, z) => { const v = V(x, y, z); PT.userData.up.localToWorld(v); return v; }, onHd = (x, y, z) => { const v = V(x, y, z); PT.userData.hd.localToWorld(v); return v; };
function kneel(p, X, z, yaw, lean) { p.visible = true; p.position.copy(P(X, FLY + 0.4, z)); p.rotation.y = yaw; p.userData.legs.forEach(l => { l.hip.rotation.z = -Math.PI / 2 + 0.1; l.kn.rotation.z = -0.1; }); armRest(p, 0); p.userData.up.rotation.set(0, 0, -(lean || 0)); p.userData.hd.rotation.set(0, 0, 0); }
// Weg: [[Zeit der Ankunft, X, z], …]; gibt Ort, Schritt und Blick
function walk(K, t) { let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; const a = K[i], b = K[i + 1]; if (!b || a[1] === b[1] && a[2] === b[2]) return { X: a[1], z: a[2], w: null }; const L = Math.hypot(b[1] - a[1], b[2] - a[2]), tt = Math.min(b[0] - a[0], Math.max(0.01, L / 1.4)), u = clamp((t - (b[0] - tt)) / tt, 0, 1); if (u <= 0) return { X: a[1], z: a[2], w: null }; return { X: lerp(a[1], b[1], u), z: lerp(a[2], b[2], u), w: u * L * 5, yaw: Math.atan2(-(b[2] - a[2]), -(b[1] - a[1])) }; }
function stand(p, q, yaw, lean) { p.visible = true; p.position.copy(P(q.X, FLY + 0.915, q.z)); p.rotation.y = q.w !== null ? q.yaw : yaw; legSit(p, 0, q.w === null ? undefined : q.w); armRest(p, 0); const u = p.userData; u.up.rotation.set(0, 0, q.w === null ? -(lean || 0) : -0.06); u.hd.rotation.set(0, 0, 0); if (q.w !== null) u.arms.forEach(a => { a.sh.rotation.z = Math.sin(q.w + (a.s > 0 ? 0 : Math.PI)) * 0.35; a.el.rotation.z = -1.05; }); }
const face = (X, z, X1, z1) => Math.atan2(-(z1 - z), -(X1 - X));            // Blick von (X, z) nach (X1, z1)
const both = (p, v, dx) => { const a = Math.cos(p.rotation.y), b = Math.sin(p.rotation.y); reach(p, 0, v.clone().add(V(-b * dx, 0, -a * dx)), 1); reach(p, 1, v.clone().add(V(b * dx, 0, a * dx)), 1); };
const press = t => Math.max(0, Math.sin(t * TAU * 110 / 60));               // 110 Stösse je Minute
const LOOK = p => { const v = p.userData; v.sm.visible = false; };

/* ---------- Kabine ---------- */
let R = null; const PSX_ = PSEAT.X, PSZ_ = PSEAT.z, LX = 5.3, SEATP = P(PSX_ - 0.02, FLY + 0.53, PSZ_), FLOORP = P(LX, FLY + 0.125, 0.0), CHX = LX + 0.47, st0 = k => (S.st[k] === undefined ? 1e9 : S.st[k]), en0 = k => MD.endOf(S.st, k);
PHB.position.copy(P(4.32, FLY + 1.32, 0.5));
function hideAll() { for (const p of CREW) p.visible = false; for (const p of [FF, AS, CO]) LOOK(p); AED.show(false); OXY.visible = KIT.g.visible = BAG.visible = OXH.visible = LITR.visible = RING.visible = RINGF.visible = false; PHN.visible = false; }
// Dritte Person am Bordtelefon vorn rechts
function phoneMan(K, t, on) { const q = walk(K, t); stand(CO, q, on ? 0.5 : -Math.PI + 0.3, 0.02); PHN.visible = true; if (on && q.w === null) { const h = CO.position.clone().add(V(0.09 * Math.cos(CO.rotation.y) + 0.12 * Math.sin(CO.rotation.y), 0.78, -0.09 * Math.sin(CO.rotation.y) + 0.12 * Math.cos(CO.rotation.y))); reach(CO, 1, h, 1); PHN.position.copy(handOf(CO, 1)); PHN.rotation.set(0, CO.rotation.y, 0.2); } else { PHN.position.copy(P(4.38, FLY + 1.32, 0.46)); PHN.rotation.set(0, 0, 0); } }
function carry(p, k, o) { const c = Math.cos(p.rotation.y), s = Math.sin(p.rotation.y); reach(p, k, p.position.clone().add(V(0.27 * c + 0.12 * s * (k ? 1 : -1), 0.1, -0.27 * s + 0.12 * c * (k ? 1 : -1))), 1); o.position.copy(handOf(p, k)); o.rotation.set(0, p.rotation.y, 0); }

function runArrest(t) {
  const st = S.st, A = R, rosc = A.rosc, cp = A.press(t), c = cp ? press(t) : 0, onG = t >= A.land, fl = st0('floor'), u = smooth(t, fl + 2, fl + 6.5), down = smooth(t, MD.T0 - 0.6, MD.T0 + 0.8);
  // Patient
  const pos = SEATP.clone().lerp(FLOORP, u); pos.y += 0.12 * Math.sin(u * Math.PI); pos.z = lerp(PSZ_, 0, smooth(u, 0, 0.6)); const back = smooth(t, rosc, rosc + 10), bl = t < MD.T0 ? 1 : t < rosc ? lerp(lerp(1, 0.04, smooth(t, MD.T0, MD.T0 + 5)), 0.42, t > A.cpr ? smooth(t, A.cpr, A.cpr + 6) : 0) : lerp(0.42, 0.85, back);
  const jolt = t > A.shock && t < A.shock + 0.35 ? Math.sin((t - A.shock) / 0.35 * Math.PI) : 0;
  patient({ pos, yaw: 0, th: lerp(0, Math.PI / 2, u) - jolt * 0.1, slump: (1 - u) * down * 0.42, head: -0.45 * down * (1 - u), drop: down * (1 - u), leg: lerp(0, 0, u), knee: lerp(0.06, Math.PI / 2, u), arms: u > 0.5 ? ['lie', 'lie'] : down > 0.5 ? ['hang', 'hang'] : ['rest', 'rest'], brain: bl, sick: t < MD.T0 ? 0 : t < rosc ? 0.85 * down : lerp(0.85, 0.25, back), beat: t < MD.T0 ? 1 : t < rosc ? c * 1.5 : 1, shut: down, oxy: t > rosc + 3, hh: null });
  if (t >= MD.T0 && t < rosc && !cp) PT.userData.mat.u.uBeat.value = 0.25 + 0.22 * Math.sin(t * 43) * Math.sin(t * 17);
  const chest = onUp(0.115 - 0.045 * c, 0.46, 0), shd = onUp(0.1, 0.5, -0.12);
  // Erste Person: prüft, hebt, drückt
  const ck = st0('check'), k0 = Math.min(ck, MD.T0 + 3), q = walk([[0, 8.6, 0], [k0 + 0.3, 5.46, 0.22]], t); const kn = smooth(t, fl + 6, fl + 7) > 0.5;
  if (onG && t > A.land + 5) stand(FF, { X: 6.55, z: 0.0, w: null }, 0, 0.05);
  else if (kn && fl < 1e8) { kneel(FF, CHX, 0.47, Math.PI / 2, cp ? 0.88 + 0.055 * c : 0.42); if (cp) both(FF, chest, 0.012); else if (t < A.cpr) both(FF, chest.clone().add(V(0, 0.12, 0.05)), 0.05); }
  else { stand(FF, q, face(5.46, 0.22, PSX_, PSZ_), t > ck ? 0.36 : 0.05); if (t > ck + 0.4 && t < fl) { reach(FF, 1, shd, 1); if (t > ck + 2.4 && t < ck + 5) FF.userData.up.rotation.z = -0.5; } if (t >= fl && fl < 1e8) { FF.position.copy(P(lerp(5.46, CHX + 0.2, u), FLY + 0.915 - 0.35 * u, lerp(0.22, 0.5, u))); FF.userData.up.rotation.z = -0.55; legSit(FF, 0.4 * u); both(FF, onUp(0.0, 0.52, 0), 0.14); } }
  // Zweite Person: holt vorn AED und Koffer
  const ad = st0('aed'), hp = st0('help'), KA = [[0, 3.95, -0.3]]; if (hp < 1e8) KA.push([hp + 5, 3.95, -0.3]); if (st0('cpr') < 1e8) KA.push([st0('cpr') + 4, 5.12, -0.52]); const qa = walk(KA, t), there = qa.w === null && qa.X > 5, pd = smooth(t, ad + 1.2, ad + 4.5), hv = hp < 1e8 && t > hp + 2.5;
  if (there && !(onG && t > A.land + 5)) { kneel(AS, 5.12, -0.52, face(5.12, -0.52, CHX + 0.1, 0), 0.35); } else stand(AS, onG && t > A.land + 5 ? { X: 4.45, z: 0.35, w: null } : qa, onG ? Math.PI : Math.PI - 0.2, 0.03);
  AED.show(hv, t > ad + 1.2); const ap = P(5.62, FLY, -0.5); if (hv && !there && !onG) carry(AS, 0, AED.g); else { AED.g.position.copy(ap); AED.g.rotation.set(0, -0.35, 0); }
  if (hv) KIT.g.visible = true; KIT.g.position.copy(there || onG ? P(4.66, FLY, 0.78) : P(4.5, FLY, 0.6)); KIT.g.rotation.set(0, 0.3, 0); KIT.lid.rotation.x = t > rosc ? -1.9 : 0;
  if (AED.pads[0].visible) { const a = onUp(0.105, 0.56, 0.075), b = onUp(0.05, 0.34, -0.135), h = AED.g.position.clone().add(V(0, 0.12, 0)); [a, b].forEach((e, i) => { const w = smooth(pd, i * 0.45, i * 0.45 + 0.5), s = h.clone().lerp(e, w); s.y += 0.12 * Math.sin(w * Math.PI); AED.pads[i].position.copy(s); AED.pads[i].rotation.set(i ? -0.75 * w : 0, 0.3, 0); AED.wires[i].set(AED.g.position.clone().add(V(0.05 - i * 0.1, 0.09, 0.11)), s.clone().lerp(h, 0.5).add(V(0, 0.09, 0)), s); if (there && w > 0.02 && w < 0.98 && !onG) reach(AS, i, s.clone().add(V(0, 0.03, 0)), 1); }); }
  if (there && t > ad + 5 && t < A.shock + 0.4 && !onG) reach(AS, 1, t > A.shock - 0.9 ? AED.g.position.clone().add(V(-0.09, 0.13, 0.03)) : AED.g.position.clone().add(V(-0.05, 0.4, -0.05)), 1);
  AED.bt.material.emissiveIntensity = t > A.shock - 1.2 && t < A.shock + 0.3 ? 1.6 + Math.sin(t * 20) : 0.3; aedScreen(!hv ? '' : t < ad + 4.6 ? 'ATTACH PADS' : t < A.shock - 1.2 ? 'ANALYSING' : t < A.shock + 0.5 ? 'SHOCK' : t < rosc ? 'CONTINUE CPR' : 'PULSE?', A.rhythm(t), t);
  // Dritte Person: hilft heben, telefoniert, sagt durch, macht den Gang frei
  const fe = en0('floor'), tl = st0('tell'), pg = st0('page'), pr = st0('prep'), KC = [[0, 3.8, 0.1]]; if (fl < 1e8) KC.push([fl + 1.6, 4.55, 0.1], [fe, 4.55, 0.1]); if (tl < 1e8 || pg < 1e8) KC.push([Math.min(tl, pg) + 1, 4.2, 0.12]); const ph = t > Math.min(tl, pg) + 0.8 && (t < en0('tell') || t > pg && t < en0('page') || t > pr && t < en0('prep')); phoneMan(KC, t, ph);
  if (fl < 1e8 && t > fl + 1.6 && t < fe - 0.6) { CO.rotation.y = Math.PI; CO.userData.up.rotation.z = -0.75; PT.userData.legs.forEach((l, i) => { const v = V(0, -0.36, 0); l.kn.localToWorld(v); reach(CO, 1 - i, v, 1); }); }
  // Ärztin: steht nach der Durchsage auf, kniet am Kopf und beatmet
  const dg = pg + 5; let dk = false; if (pg > 1e8 || t < dg) seatDoc(); else { const qd = walk([[dg, DSEAT.X, DSEAT.z], [dg + 0.8, DSEAT.X, 0], [dg + 4.6, 6.86, 0]], t); dk = qd.w === null && qd.X < 7; if (dk) { kneel(DOC, 6.8, 0, 0, 0.45); } else stand(DOC, qd, 0); }
  BAG.visible = dk && t < rosc + 3; if (BAG.visible) { BAG.position.copy(onHd(0.2, 0.05, 0)); BAG.rotation.set(0, 0, Math.PI / 2 - 0.0); const sq = cp ? 0 : Math.max(0, Math.sin(t * 2.4)); BAG.scale.set(1, 1 - 0.25 * sq, 1 - 0.25 * sq); reach(DOC, 1, BAG.position.clone().add(V(0, 0.09, 0.02)), 1); reach(DOC, 0, onHd(0.1, 0.04, -0.04), 1); } else if (dk) { reach(DOC, 0, onHd(0.02, -0.03, -0.08), 1); reach(DOC, 1, onHd(0.02, -0.03, 0.08), 1); }
  if (t > rosc + 3) { OXY.visible = OXH.visible = true; OXY.position.copy(P(6.42, FLY, -0.42)); const m = onHd(0.13, 0.03, 0); OXH.set(OXY.position.clone().add(V(0, 0.47, 0)), OXY.position.clone().lerp(m, 0.5).add(V(0, 0.2, 0)), m); }
  // Tür offen: zwei Rettungskräfte mit Trage
  if (onG) { const g = t - A.land; LITR.visible = g > 2; RT.forEach((p, i) => { const z1 = i ? -0.66 : -0.62, X1 = i ? 4.95 : 5.95, q2 = walk([[0, 5.35, -2.6 - i * 0.9], [2.2 + i * 0.9, 5.35, -1.25], [3.6 + i * 0.9, X1, z1]], g), ok = q2.w === null && q2.z > -0.9; if (ok) { kneel(p, X1, z1, face(X1, z1, X1 + (i ? 0.25 : -0.1), 0), 0.5); both(p, i ? onUp(0.05, 0.12, 0) : onUp(0.1, 0.5, 0), 0.08); } else { stand(p, q2, -Math.PI / 2); p.visible = g > 0.2; } }); LITR.position.copy(P(5.35, FLY + 0.05, lerp(-2.3, -1.55, smooth(g, 2, 4.5)))); AED.g.position.copy(P(5.62, FLY, -0.28)); if (AS.visible && t > A.land + 5) AED.show(true, true); }
}
function seatDoc() { DOC.visible = true; DOC.position.copy(P(DSEAT.X, FLY + 0.5, DSEAT.z)); DOC.rotation.y = 0; legSit(DOC, 1); armRest(DOC, 1); DOC.userData.up.rotation.set(0, 0, 0); DOC.userData.hd.rotation.set(0, 0, 0); }
let aedK = 0; function aedScreen(tx, r, t) { if (!tx || t - aedK < 0.12 && t >= aedK) return; aedK = t; const g = AEDTX.g; g.fillStyle = '#04140c'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#4dff9a'; g.lineWidth = 3; g.beginPath(); for (let x = 0; x <= 256; x += 3) { const y = 58 - 38 * MD.ecg(r, t - (256 - x) / 90); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.fillStyle = tx === 'SHOCK' ? '#ff5a3c' : '#ffffff'; g.font = '700 26px ' + FONT; g.textAlign = 'center'; g.fillText(tx, 128, 116); AEDTX.t.needsUpdate = true; }

// Übrige Fälle in der Kabine
function runSoft(t) {
  const c = S.cs, Z = MD.SOFT[c], a = smooth(t, 5, 7), inf = c === 'infect'; 
  if (c === 'faint') {
    const fall = smooth(t, 5.4, 6.4), u = smooth(t, Z.floor, Z.floor + 4.5), lg = smooth(t, Z.legs, Z.legs + 1.6) * (1 - smooth(t, Z.up - 2, Z.up - 0.5)), bk = smooth(t, Z.legs + 1, Z.back), up = smooth(t, Z.up, Z.up + 2), pos = SEATP.clone().lerp(FLOORP, u); pos.y += 0.1 * Math.sin(u * Math.PI); pos.z = lerp(PSZ_, 0, smooth(u, 0, 0.6));
    patient({ pos, th: lerp(0, Math.PI / 2, u) - up * 1.15, slump: (1 - u) * fall * 0.42, head: -0.45 * fall * (1 - u), leg: 0.62 * lg, knee: lerp(0.06, Math.PI / 2, u), arms: u > 0.5 ? ['lie', 'lie'] : fall > 0.5 ? ['hang', 'hang'] : ['rest', 'rest'], brain: lerp(lerp(1, 0.22, a), 1, bk), sick: lerp(0.75 * a, 0.1, bk), beat: lerp(lerp(1, 0.55, a), 1, bk), shut: a > 0.5 && t < Z.back - 1 ? 1 : 0 });
    const q = walk([[0, 8.6, 0], [Z.see, 5.46, 0.22]], t); if (u < 0.05) { stand(FF, q, face(5.46, 0.22, PSX_, PSZ_), 0.36); if (q.w === null) reach(FF, 1, onUp(0.1, 0.5, -0.12), 1); } else if (u < 0.95) { stand(FF, { X: lerp(5.46, CHX + 0.2, u), z: lerp(0.22, 0.5, u), w: null }, Math.PI / 2, 0.55); both(FF, onUp(0, 0.52, 0), 0.14); } else { kneel(FF, CHX + 0.1, 0.47, Math.PI / 2, 0.35); reach(FF, 1, onUp(0.0, 0.62, 0.14), 1); }
    const lift = t > Z.floor + 0.5 && t < Z.up; stand(AS, walk([[0, 3.8, 0.1], [Z.floor, 4.2, 0]], t), Math.PI, lift ? 0.45 : 0.05); if (lift && t > Z.floor + 1) PT.userData.legs.forEach((l, i) => { const v = V(0, -0.38, 0); l.kn.localToWorld(v); reach(AS, 1 - i, v, 1); });
    phoneMan([[0, 3.7, 0.4], [Z.tell, 4.2, 0.45]], t, t > Z.tell && t < Z.tell + 9); AS.position.x -= 0; seatDoc(); return;
  }
  const mk = inf ? t > Z.mask : false, ox = !inf && t > Z.kit + 5, wh = c === 'heart', k = smooth(t, 6, 40), arms = c === 'stroke' ? (t > 11 && t < 17 ? ['lift', 'lift'] : ['rest', 'hang']) : ['rest', 'rest'];
  patient({ pos: SEATP, th: 0.12 + (wh ? 0.14 * a : 0), arms, sink: c === 'stroke' && t > 11 && t < 17 ? smooth(t, 12.4, 14.5) : 0, roll: c === 'stroke' ? 0.09 * a : 0, brain: c === 'stroke' ? 0.85 : 1, sick: (inf ? 0.3 : 0.45) * a, beat: wh ? 0.75 : 1, shut: 0, oxy: ox && !inf, sm: mk, hb: c === 'stroke' ? [HEADC.x + 0.005, HEADC.y + 0.03, -0.045, 0.02 + 0.045 * k] : null, hh: wh ? [0.05, 0.42, -0.04, 0.012 + 0.024 * k] : null, lung: inf ? 0.75 * a : 0, head: inf && !mk && (t % 6) < 0.8 && t > 5 ? -0.35 : 0 });
  if (wh && t > 6) reach(PT, 0, onUp(0.13, 0.46, 0.02), 1);
  const q = walk([[0, 8.6, 0], [Z.see - 0.5, 5.7, 0.05]], t); if (q.w === null && q.X < 6) { kneel(FF, 5.62, 0.16, face(5.62, 0.16, PSX_, PSZ_), 0.12); if (t > Z.see + 1) reach(FF, 1, mk && t < Z.mask + 1.5 || inf && t > Z.mask - 1.5 && t < Z.mask + 1 ? onHd(0.12, 0.03, 0) : c === 'stroke' && t > 11 && t < 17 ? P(5.75, FLY + 1.05, 0.35) : onUp(0.02, 0.3, -0.24), 1); } else stand(FF, q, 0, 0.05); FF.userData.sm.visible = inf && t > 6;
  const tl = t > Z.tell && t < Z.tell + 9 || t > (Z.page || 99) && t < (Z.page || 99) + 6; phoneMan([[0, 3.8, 0.1], [Z.tell, 4.2, 0.12]], t, tl); CO.userData.sm.visible = inf && t > Z.tell;
  if (inf) { stand(AS, { X: 8.9, z: 0, w: null }, 0, 0); const o = t > Z.zone; RING.visible = RINGF.visible = o; if (o) for (const r of [RING, RINGF]) { r.position.copy(P(PSX_, FLY + 0.014, PSZ_)); r.scale.setScalar(smooth(t, Z.zone, Z.zone + 1.2) + 0.001); } seatDoc(); return; }
  const qa = walk([[0, 3.95, -0.3], [Z.kit - 4, 3.95, -0.3], [Z.kit + 3, 5.2, -0.42]], t), th = qa.w === null && qa.X > 5; if (th) kneel(AS, 5.2, -0.42, face(5.2, -0.42, PSX_ - 0.2, 0.3), 0.15); else stand(AS, qa, Math.PI, 0.03);
  OXY.visible = KIT.g.visible = t > Z.kit - 2; if (OXY.visible) { if (!th) { carry(AS, 0, OXY); OXY.position.y -= 0.4; } else { OXY.position.copy(P(5.75, FLY, -0.32)); OXY.rotation.set(0, 0, 0); } KIT.g.position.copy(P(4.75, FLY, 0.25)); KIT.g.rotation.set(0, 0.2, 0); KIT.lid.rotation.x = t > Z.doc ? -1.9 * smooth(t, Z.doc, Z.doc + 1) : 0; }
  OXH.visible = ox; if (ox) { const m = onHd(0.13, 0.03, 0); OXH.set(OXY.position.clone().add(V(0, 0.47, 0)), OXY.position.clone().lerp(m, 0.55).add(V(0, 0.14, -0.05)), m); }
  if (t < Z.page + 4) seatDoc(); else { const d = Z.page + 4, qd = walk([[d, DSEAT.X, DSEAT.z], [d + 0.8, DSEAT.X, 0], [d + 4.6, 6.98, 0.02]], t); stand(DOC, qd, face(6.98, 0.02, PSX_, PSZ_), 0.22); if (qd.w === null && qd.X < 7.2) { reach(DOC, 0, onUp(-0.02, 0.36, -0.22), 1); } }
}
function pilotsFly(t) { for (const p of [CAP, FO]) { sitPilot(p, p === CAP ? -1 : 1); p.userData.state({ brain: 1, sick: 0, beat: 1, shut: 0 }); } reach(FO, 1, STK[1].p, 1); reach(FO, 0, LEV(), 1); reach(CAP, 0, STK[0].p, 1); }
function runCab(t) {
  hideAll(); pilotsFly(t); GND.visible = false; if (S.cs === 'arrest') runArrest(t); else runSoft(t); const g = S.cs === 'arrest' && t >= R.land; ground(g);
}
/* ---------- Boden: Fahrwerk, Tür, Treppe, Rettungswagen ---------- */
const DOOR = E.ANIM.doors.map(d => { const b = new T.Box3().setFromObject(d.g); return { d, X: 21 - (b.min.x + b.max.x) / 2, z: b.min.z + b.max.z }; }).filter(q => q.z < 0).sort((a, b) => a.X - b.X)[0], DOOR0 = DOOR.d.g.position.clone();
let gNow = null; function ground(on) { GND.visible = on; STAIR.visible = S.view === 'stand'; if (gNow === on) return; gNow = on; E.pose({ gear: on ? 1 : 0, conf: 0 }); E.G.gear.visible = on; const d = DOOR.d; if (on) d.g.position.set(-(d.w + 0.12), 0.05, d.side * 0.3); else d.g.position.copy(DOOR0); VU.uCl.value.set(on ? 1500 : -2600, on ? 2300 : -1500, on ? 0.45 : 0.62, 1); shadowT = 0; }

/* ---------- Cockpit ---------- */
// Bildschirme: Reiseflug auf FL 360, Autopilot an
{ const K = E.ck, D = '#3ce46c', W = '#f1f3f5', ps = { pwr: 1, roll: 0, pitch: 2.4, slip: 0, fd: 1, fdp: 0, fdr: 0, ias: 257, iasT: 257, spdMan: false, vmax: 274, vls: 205, trend: 0, mach: 0.78, alt: 36000, altT: 36000, altMan: false, gnd: false, vs: 0, hdg: 235, trk: 235, fma: [[['MACH', D]], [['ALT CRZ', D]], [['NAV', D]], [], [['AP1', W], ['1 FD 2', W], ['A/THR', W]]], std: true, ils: null };
  for (const d of K.DU.pfd) K.drawPFD(d, ps); K.drawISIS(K.DU.isis, ps); K.drawEWD(K.DU.ewd, { pwr: 1, n1: [0.82, 0.82], n2: [0.91, 0.91], thr: 0.74, lim: ['CLB', '88.0%'], fob: 11200, slat: 0, flap: 0, conf: '0', memo: [] }); K.DU.nd.forEach(d => K.drawND(d, Object.assign({}, ps, { gs: 420, tas: 450, air: false, rng: 80 }))); K.drawSD(K.DU.sd, { pwr: 1, page: 'hyd', hyd: [3000, 3000, 3000], ptu: 0, rat: 0, eng: [1, 1], bluePump: 1, yelec: 0, tat: -26, sat: -56, gw: 78500 }); }
const WAVE = group(ACF), WV = [0, 1, 2].map(() => mesh(new T.TorusGeometry(1, 0.03, 8, 40), new T.MeshBasicMaterial({ color: lin('#ffd27a'), transparent: true, opacity: 0.8, depthWrite: false }), WAVE, null, [0, Math.PI / 2, 0])); WAVE.visible = false;
const deckNow = t => { let r = null; for (const q of MD.DECK) if (t >= q.t) r = q; return r; };
function runDeck(t) {
  hideAll(); PTS.visible = PTL.visible = false; ground(false); pilotsFly(t); const q = deckNow(t), a = q && t < q.t + q.d ? q.a : '', split = t > 20; const w = 0.5 + 0.5 * Math.sin(t * 5.2);
  if (E.ck.COCKPIT.thr) E.ck.COCKPIT.thr.forEach(g => { g.rotation.z = 0.18; }); if (split) { reach(CAP, 0, P(2.62, 4.02, -0.74), 1); } reach(CAP, 1, a === 'plan' ? P(2.25, 4.42, -0.42) : P(2.6, 4.03, -0.36), 1);
  CAP.userData.hd.rotation.y = a === 'split' ? -0.7 : a === 'plan' ? -0.15 : a === 'cab' ? -0.35 : 0; FO.userData.hd.rotation.y = a === 'split' ? 0.6 : 0; if (a === 'plan') CAP.userData.hd.rotation.z = -0.3;
  const ph = a === 'cab' || a === 'back' || a === 'doc'; if (ph) { const h = CAP.userData.hd.position.clone(); const v = V(0.05, 0.05, 0.125); CAP.userData.hd.localToWorld(v); reach(CAP, 1, v, 1); PHN.visible = true; PHN.position.copy(handOf(CAP, 1)); PHN.rotation.set(0.15, 0, 0.25); }
  WAVE.visible = !!a && a !== 'plan'; if (WAVE.visible) { const m = V(0.13, 0.05, 0); CAP.userData.hd.localToWorld(m); WAVE.position.copy(m); WAVE.rotation.y = CAP.userData.hd.rotation.y; WV.forEach((r, i) => { const f = (t * 0.9 + i / 3) % 1; r.position.x = 0.02 + 0.2 * f; r.scale.setScalar(0.02 + 0.075 * f); r.material.opacity = 0.75 * (1 - f); }); }
}

/* ---------- Patient auf der Liege ---------- */
const FIX = { faint: 'Raise the legs', heart: 'Half upright, oxygen if short of breath', stroke: 'Head slightly raised, note the time', arrest: 'Chest compressions', infect: 'Put on a mask' };
function runPat(t) {
  hideAll(); ground(false); pilotsFly(0); CAP.visible = FO.visible = true; const c = S.cs, f = S.fix, a = smooth(t, 3, 5.5), tf = clamp(t - 3, 0, 60), base = V(0, CTOP + 0.125, 0); let o = { pos: base, th: 0.95, leg: 0, knee: Math.PI / 2, arms: ['lie', 'lie'], brain: 1, sick: 0, beat: 1, shut: 0 };
  if (c === 'faint') { const lg = f ? smooth(t, 9, 10.5) : 0, bk = f ? smooth(t, 9.5, 14) : 0.25 * smooth(t, 14, 30); o = Object.assign(o, { th: lerp(0.35, 1.5, smooth(t, 4.5, 6)), leg: 0.65 * lg, brain: lerp(lerp(1, 0.12, a), 1, bk), sick: lerp(0.8 * a, 0, bk), beat: lerp(lerp(1, 0.5, a), 1, bk), shut: a > 0.5 && bk < 0.8 ? 1 : 0 }); }
  if (c === 'heart') { const k = smooth(t, 3, f ? 45 : 28); o = Object.assign(o, { th: f ? 0.62 : 0.95, sick: 0.5 * a, beat: 0.75, oxy: f, hh: [0.05, 0.42, -0.04, 0.034 * k + 0.001] }); }
  if (c === 'stroke') { const k = smooth(t, 3, 34); o = Object.assign(o, { th: f ? 1.05 : 0.45, arms: f ? ['lie', 'lie'] : ['lift', 'lift'], sink: f ? 0 : smooth(t, 5, 7.5), sick: 0.25 * a, brain: 0.9, hb: [HEADC.x + 0.005, HEADC.y + 0.03, -0.045, 0.066 * k + 0.001], roll: 0.05 * a }); }
  if (c === 'arrest') { const d = smooth(t, 3, 7), pr = f && t > 7, q = pr ? press(t) : 0; o = Object.assign(o, { th: Math.PI / 2, sick: 0.9 * d, shut: d > 0.4 ? 1 : 0, brain: lerp(1, pr ? lerp(0.05, 0.42, smooth(t, 7, 13)) : 0.04, d), beat: t < 3 ? 1 : pr ? q * 1.5 : 0.25 + 0.22 * Math.sin(t * 43) * Math.sin(t * 17) }); }
  if (c === 'infect') o = Object.assign(o, { th: 0.8, sick: 0.3 * a, lung: 0.8 * a, sm: f, head: !f && t > 5 && t % 5 < 0.7 ? -0.35 : 0 });
  patient(o); CBACK.rotation.z = o.th - Math.PI / 2 > 0 ? 0 : -(Math.PI / 2 - Math.max(0.35, o.th)); if (c === 'heart' && t > 4) reach(PT, 0, onUp(0.13, 0.46, 0.02), 1);
  if (c === 'faint' && f && t > 7.5) { stand(FF, { X: 21 - 1.24, z: 0.0, w: null }, Math.PI, 0.3); FF.position.y = 0.915; if (t > 9) PT.userData.legs.forEach((l, i) => { const v = V(0, -0.3, 0); l.kn.localToWorld(v); reach(FF, 1 - i, v, 1); }); }
  if (c === 'arrest' && f && t > 5.5) { FF.visible = true; const q = t > 7 ? press(t) : 0; FF.position.set(-0.47, 0.915, 0.62); FF.rotation.y = Math.PI / 2; legSit(FF, 0); FF.userData.up.rotation.set(0, 0, -(0.85 + 0.05 * q)); FF.userData.hd.rotation.set(0, 0, 0); armRest(FF, 0); both(FF, onUp(0.115 - 0.045 * q, 0.46, 0), 0.012); }
}
const rhythmNow = () => (S.mode === 'cab' ? (S.cs === 'arrest' ? R.rhythm(S.t) : S.t < 5.5 ? 'sinus' : S.cs === 'heart' ? 'st' : S.cs === 'faint' ? (S.t < MD.SOFT.faint.back ? 'slow' : 'sinus') : 'fast') : S.t < 3 ? 'sinus' : { faint: S.fix && S.t > 11 ? 'sinus' : 'slow', heart: 'st', stroke: 'sinus', arrest: 'vf', infect: 'fast' }[S.cs]);

/* ---------- Neu rechnen und stellen ---------- */
function recompute() { if (!R) R = MD.arrest({}); if (S.mode === 'cab' && S.cs === 'arrest') { if (S.auto) S.st = MD.plan({ skip: S.skip, late: S.late }); R = MD.arrest(S.st); } if (S.mode === 'cab' && !MD.SOFT[S.cs] && S.cs !== 'arrest') S.cs = 'arrest'; if (S.mode === 'pat' && S.cs === 'dead') S.cs = 'arrest'; }
const tEnd = () => (S.mode === 'cab' ? (S.cs === 'arrest' ? R.end : MD.SOFT[S.cs].end) : S.mode === 'deck' ? MD.DECKEND : S.mode === 'map' ? MAPEND() : 40);
let worldNow = '';
function applyWorld() {
  if (worldNow === S.mode) return; worldNow = S.mode; const m = S.mode; ACF.visible = m === 'cab' || m === 'deck'; COUCH.visible = m === 'pat'; MAPG.visible = m === 'map'; PPL.visible = m !== 'map'; WAVE.visible = false; if (m === 'map') setCut(''); VU.uCl.value.w = ACF.visible ? 1 : 0; lightMode();
}
function lightMode() {
  const n = S.night || S.mode === 'map' && S.day === 'night' ? 1 : 0, m = S.mode, tb = m === 'pat' || m === 'map'; U.uNight.value = n; U.uStu.value = tb ? 1 : 0; hemiL.intensity = m === 'map' ? (n ? 0.62 : 0.8) : tb ? (n ? 0.3 : 0.6) : n ? 0.3 : 0.62; keyL.intensity = m === 'map' ? (n ? 1.75 : 2.4) : tb ? (n ? 0.9 : 1.7) : n ? 0.35 : 1.05; keyL.color.set(n && !tb ? 0xaac2ff : 0xfff1dc); COUCH.userData.floor.color.copy(lin(n ? '#2c3644' : '#8d9aa8')); mapNight(n); if (PIPE) PIPE.CU.uExp.value = n ? 1.05 : 0.95; makeEnv();
}
let shK = ''; function shadowBox(s, f) { const k = s + ':' + f; if (k === shK) return; shK = k; Object.assign(keyL.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 1, far: f }); keyL.shadow.camera.updateProjectionMatrix(); }
function runAll() {
  U.uT.value = S.wall % 4000; VU.uClO.value.set(GND.visible ? 0 : S.wall * 60, 0); const m = S.mode; if (m === 'pat') runPat(S.t); else if (m === 'cab') runCab(S.t); else if (m === 'deck') runDeck(S.t); else runMap(S.t);
  const c = m === 'cab' ? (S.view === 'stand' ? P(6, 2, -5) : P(6.2, 4, 0)) : m === 'deck' ? P(2.6, 4.3, 0) : m === 'map' ? V(MCX, 0, MCZ) : V(0, 0.7, 0); shadowBox(m === 'map' ? 14 : S.view === 'stand' ? 16 : m === 'pat' ? 2.4 : 5, 70); keyL.position.copy(c).add(m === 'pat' ? V(3, 9, -6) : m === 'map' ? V(-10, 22, -12) : V(-6, 14, -16)); keyL.target.position.copy(c);
}
