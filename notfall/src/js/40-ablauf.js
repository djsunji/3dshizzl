// Abläufe der drei Orte: Rauch in der Kabine (Zeit ×12), Räumung auf der Piste, Notwasserung. Aus Zeit und Zustand wird das Bild gestellt.
let R = {};                                                           // Ergebnis der Rechnung für den Ort
const SPD = { smoke: 12, evac: 1, ditch: 1 };
function recompute() {
  if (S.mode === 'smoke') { R = NF.smoke(S); R.T = 60 * Math.min(30, S.div + 3); R.E = smokeEvents(); }
  else if (S.mode === 'evac') { R = NF.evac(S); R.T = Math.min(240, Math.max(110, NF.T0 + (isFinite(R.total) ? R.total : 60) + 34)); R.E = evacEvents(); }
  else { const d = NF.ditch(S), v = NF.ditchEvac(d.level); R = { d, v, best: NF.bestHdg(S) }; R.T = Math.ceil(v.total + 12); R.E = ditchEvents();
    const co = Math.cos(d.rel * DEG), want = Math.abs(co) < 0.26 ? -0.5 : d.back ? (co > 0 ? -0.9 : 0.9) : co > 0 ? 1.0 : 0.9 * -1;      // −: Rücken der Dünung, +: Vorderhang
    setSwell(S.swFrom, S.swH, S.sec, 0); setSwell(S.swFrom, S.swH, S.sec, want + SW[0][2] * NF.DT.TD); }
  S.t = Math.min(S.t, R.T);
}
/* ---------- Ereignisse: [Sekunde, Titel, Text, Farbe] ---------- */
function smokeEvents() {
  const m = 60, L = [[0, 'Cruise, all normal', 'Nobody has noticed anything yet.', 'green'], [m, 'Smoke in the cabin', NF.SRC[S.src].n + ': smell and smoke. The nearest crew member acts, a second informs the flight deck, a third brings equipment.', 'red'],
    [1.4 * m, 'Pilots on oxygen', 'Masks on, 100 %, smoke goggles if needed, communication established.', 'amber'], [2 * m, 'MAYDAY, diversion', 'Turn to the nearest suitable airport at once. The checklist runs on the way.', 'red']];
  if (S.act !== 'none') L.push([R.tf * m, S.act === 'fast' ? 'Fire fought' : 'Fire found and fought', S.src === 'bin' ? 'Halon knocks the flames down, then water cools the battery.' : 'Halon at the base of the fire, crew with smoke hood and gloves.', 'blue'], [(R.tf + 3) * m, 'Watched', 'The area is checked again and again: a fire can flare up.', 'amber']);
  else L.push([6 * m, 'Nobody fights the fire', 'It spreads behind the panels.', 'red']);
  if (R.lost !== null) L.push([R.lost * m, 'Fire out of control', 'From here the systems fail one after the other.', 'red']);
  if (R.un !== null && R.un < R.land) L.push([R.un * m, 'Cabin no longer survivable', 'Hardly any view, toxic gases.', 'red']);
  L.push([R.land * m, 'On the ground', R.safe ? 'Fire services are waiting. Evacuate if there is any doubt.' : 'Too late: the airport was too far away for this fire.', R.safe ? 'green' : 'red']);
  return L.sort((a, b) => a[0] - b[0]);
}
function evacEvents() {
  const T0 = NF.T0, L = [[0, 'Aircraft stopped', 'Parking brake set. Look at the fire and the wind.', 'amber'], [4, 'ATC and cabin alert', 'MAYDAY to the tower, “Attention crew” to the cabin.', 'amber'], [8, 'Engines and fuel off', 'Engine master switches off, fire push buttons, agent discharged.', 'amber'], [T0, 'EVACUATE', 'The crew look outside before they open a door.', 'red'], [T0 + NF.DOOR_T, 'Doors open, slides inflate', 'Usable within 10 seconds, even in 25 kt of wind.', 'blue'], [T0 + NF.DOOR_T + NF.INFL_T + 1, 'Passengers leave', 'Leave everything. Jump, slide, run away against the wind.', 'blue']];
  if (isFinite(R.total)) L.push([T0 + R.total, 'Last passenger on the ground', Math.round(R.total) + ' s after the command.' + (R.ok ? '' : ' More than 90 s.'), R.ok ? 'green' : 'red']);
  L.push([T0 + 90, '90 seconds', 'The time allowed in the certification test, with half of the exits.', 'amber']);
  return L.sort((a, b) => a[0] - b[0]);
}
function ditchEvents() {
  const D = NF.DT, l = R.d.level;
  return [[0, 'Final approach, 1,000 ft', 'Gear up, landing flaps, all openings below the waterline closed (ditching push button).', 'amber'], [D.BRACE, 'BRACE', 'Below 200 ft. Life jackets on, not inflated.', 'red'], [D.TD - 8, 'Flare', 'Wings level, about 11° nose up, lowest possible sink rate.', 'amber'],
    [D.TD, 'Touchdown', { good: R.d.back ? 'Slow over the water, on the back of a swell: a short, firm deceleration.' : 'Along the swell, on the back of a crest: a smooth deceleration.', hard: 'Hard contact: the rear fuselage is damaged.', bad: 'Into the face of a swell: the impact breaks the rear fuselage open.' }[l], l === 'good' ? 'green' : 'red'], [D.STOP, 'EVACUATE', 'Water level checked at every door.', 'red'],
    [D.DOOR, l === 'good' ? 'Doors 1 and 4 open' : 'Aft doors stay closed', l === 'good' ? 'All four slide-rafts above the water.' : 'Their sills are below the water. Everybody goes forward.', l === 'good' ? 'blue' : 'red'], [D.RAFT, 'Slide-rafts inflated', 'Life jackets are inflated at the door, on leaving.', 'blue'], [R.v.total, 'Everybody out', 'Cut the rafts loose, tie them together, ELT on, stay together.', 'green']];
}
const evAt = t => { let e = R.E[0]; for (const x of R.E) if (t >= x[0] - 1e-6) e = x; return e; };

/* ---------- Lage des Flugzeugs und Welt ---------- */
let modeNow = '', gearNow = '';
function setGear(k) { if (gearNow === k) return; gearNow = k; const up = k === 'up' || k === 'belly'; E.pose({ gear: up ? 0 : 1 }); E.gearSep(up || k === 'nose' ? 1 : 0, up ? 1 : 0, 0); for (const p of E.ANIM.gearM) p.inner.visible = !(k === 'main' && p.side > 0); }
function applyMode() {
  const c = S.mode === 'smoke' ? 'smoke' : S.mode; LAND.visible = c === 'evac'; SEA.visible = c === 'ditch'; modeNow = c;
  U.uGrey.value = c === 'ditch' ? smooth(S.wind, 18, 45) * 0.8 : c === 'evac' ? 0.12 : 0;
  VU.uCl.value.set(...(c === 'smoke' ? [-2600, -1500, 0.62, 1] : c === 'evac' ? [1000, 1900, 0.40, 1] : [800, 1500, 0.36 + 0.4 * smooth(S.wind, 10, 42), 1]));
  setGear(c === 'smoke' ? 'up' : c === 'ditch' ? 'up' : S.gear);
  E.pose({ conf: c === 'smoke' ? 0 : c === 'ditch' ? 5 : 3, spoiler: c === 'evac' ? 1 : 0 });
  hideSlides(); HM.IM.vest.visible = c === 'ditch'; SPR.clear(); HANDX.visible = false; PBE.forEach(p => { p.visible = false; }); PIL.forEach(q => { q.g.visible = false; }); lightMode(); shadowT = 0;
}
function lightMode() {
  const n = S.night ? 1 : 0, g = U.uGrey.value; U.uNight.value = n; hemiL.intensity = n ? 0.11 : 0.42; keyL.intensity = n ? 0.22 : 2.5 * (1 - 0.75 * g); keyL.color.set(n ? 0x9fb8ff : 0xfff1dc);
  WINL.emissiveIntensity = n ? 1.6 : 0; for (const k in MS) { MS[k].emissive.set(0xbfd4ff).convertSRGBToLinear(); MS[k].emissiveIntensity = n ? (k === 'lane' ? 0.02 : 0.16) : 0; } if (PIPE) PIPE.CU.uExp.value = n ? 1.5 : 0.92; makeEnv();
  if (S.mode === 'smoke' && !n) { hemiL.intensity = 0.62; keyL.intensity = 1.15; }
}
let shadowT = 0;
const F0 = V(0, 0, 0);

/* ---------- Kabine ---------- */
const PHX = () => S.src === 'galley' ? 13.45 : 5.75;                     // Bordtelefon: vorn, bei Feuer in der vorderen Küche an Tür 2
function runSmoke(t, dt) {
  ACF.position.set(0, 0, 0); ACF.rotation.set(0, 0, 0); const m = t / 60, a = R.at(m), sr = NF.SRC[S.src], land = m >= R.land;
  a.z.forEach((v, i) => { VU.uZ.value[i] = v; }); VU.uCab.value = 1; VU.uPl.value = 0; VU.uSrc.value.set(OX - sr.X, sr.y, sr.z); VU.uSrcQ.value = a.q * 0.9 + (m > 0.5 && a.q > 0.01 ? 0.10 : 0); VU.uCut.value = skinCut ? 0 : 0;
  VU.uClO.value.set(t * 7, 0);
  const em = S.floor || a.m > 0.12; FLOORL.visible = em; EQ.g.visible = S.show === 'eq';
  fireL.intensity = a.q * 5; fireL.position.set(OX - sr.X, sr.y + 0.2, sr.z - 0.6); fireL.distance = 7;
  // Fluggäste sitzen, im Rauch tief gebeugt
  NF.SEATS.forEach((s, i) => { const zi = clamp(Math.floor((s.X - NF.CX0) / (NF.CX1 - NF.CX0) * NF.NZ), 0, NF.NZ - 1), b = smooth(a.z[zi], 0.18, 0.5); HM.set(i, F0.set(OX - s.X, FLY + 0.5, s.z), 0, -0.1 + 1.0 * b, HM.POSE.sit); });
  // Crew: Löscht (mit Haube), bringt Ausrüstung, meldet vorne; Piloten hat das Cockpit
  let c = NF.NPAX; const on = m >= 1, dir = S.src === 'galley' ? 1 : -1, fx = sr.X + dir * 1.1, foam = S.act !== 'none' && m > R.tf - 0.15 && m < R.tf + 1.6;
  const fight = on && S.act !== 'none' && m > (S.act === 'fast' ? 1.1 : R.tf - 0.8) && !land;
  const st = (X, z, yaw, lean, o) => HM.set(c++, F0.set(OX - X, FLY + HIP, z), yaw, lean, o);
  const ho = { th: [0.12, -0.12], kn: [0, 0], ar: [1.25, 1.35], vest: 0, hood: true };
  const yaw = dir < 0 ? Math.PI : 0;
  if (fight) { const u = smooth(m, S.act === 'fast' ? 1.1 : R.tf - 0.8, R.tf - 0.1), X = lerp(sr.X + dir * 5, fx, u); st(X, 0.02, yaw + dir * 0.45 * (sr.z > 0 ? 1 : -1) * u * (dir < 0 ? 1 : 1), 0.12, ho); st(X + dir * 1.3, -0.05, yaw, 0.05, ho);
    const w = dir < 0 ? 1 : -1; PBE.forEach((p, i) => { p.visible = true; p.position.set(OX - (X + dir * 1.3 * i) - 0.02 * w, FLY + HIP + 0.77, 0.02); });
    HANDX.visible = true; HANDX.position.set(OX - X + (dir < 0 ? -0.42 : 0.42), FLY + 1.02, 0.12); HANDX.rotation.y = yaw; }
  else { st(on && !land ? sr.X + dir * 3.2 : 34.2, 0, on ? yaw : 0, 0, HM.POSE.stand); st(12.9, 0, 0, 0, HM.POSE.stand); HANDX.visible = false; PBE.forEach(p => { p.visible = false; }); }
  st(PHX(), -0.3, 0, on ? 0.1 : 0, on ? { th: [0, 0], kn: [0, 0], ar: [0.1, 2.2], vest: 0 } : HM.POSE.stand); st(23.6, 0, Math.PI, 0, HM.POSE.stand);
  while (c < NP - 2) HM.hide(c++);
  // Piloten: Sauerstoffmaske und Brille ab 1,4 min
  PIL.forEach((q, i) => { HM.set(NP - 2 + i, F0.set(OX - PILX, PILY, q.z), 0, 0, HM.POSE.pilot); q.g.visible = m >= 1.4; const u = CREWG[NP - 2 + i].userData; u.hs.visible = m < 1.4; u.mask.visible = m >= 1.4; });
  VU.uAg.value.set(OX - sr.X, sr.y - 0.1, sr.z - 0.35, foam ? smooth(m, R.tf - 0.15, R.tf + 0.1) * (1 - smooth(m, R.tf + 0.9, R.tf + 1.6)) : 0);
}

/* ---------- Räumung ---------- */
const _yaw = (dx, dz) => Math.atan2(-dz, dx);
// Weg eines Fluggasts nach der Rutsche: weg vom Flugzeug, um Bug oder Heck, zum Sammelplatz gegen den Wind
function groundPath(p, e) {
  const as = R.as, z0 = e.sd * 8.6, r = (p.i * 0.61803) % 1, r2 = (p.i * 0.7548) % 1, pts = [[e.x, z0], [e.x + (r - 0.5) * 6, e.sd * (17 + r2 * 5)]];
  if (Math.abs(as.z) > 10 && Math.sign(as.z) !== e.sd) { const nose = as.x > 40 || (as.x > -40 && e.x > 0), xx = nose ? 33 + r * 5 : -38 - r * 5; pts.push([xx, e.sd * (12 + r2 * 4)], [xx, -e.sd * 10]); }
  const an = p.i * 2.399, rr = 1.05 * Math.sqrt(p.i + 1); pts.push([as.x + Math.cos(an) * rr, as.z + Math.sin(an) * rr]); return pts;
}
function runEvac(t, dt) {
  const G = NF.GEAR[S.gear], px = OX - NF.MLG; ACF.rotation.set(G.roll * DEG, 0, G.pitch * DEG);
  ACF.position.set(px - px * Math.cos(G.pitch * DEG), -px * Math.sin(G.pitch * DEG) + G.dy, 0); ACF.updateMatrixWorld(true);
  const F = NF.FIRES[S.fire], te = t - NF.T0, wv = NF.windVec(S.from); VU.uCab.value = 0; VU.uClO.value.set(-wv.x * t * 6, -wv.z * t * 6);
  if (F.x != null) { const big = S.fire === 'fuelL', k = 0.65 + 0.35 * smooth(t, 0, 25), len = 130; VU.uPl.value = k; VU.uPS.value.set(F.x, F.y, F.z); VU.uPR.value = big ? 2.9 : 1.55; VU.uPW.value.set(wv.x, wv.z, Math.max(3, S.kt) * 0.514);
    const r = VU.uPR.value, W = 6 + r * 4 + len * 0.42, ex = [F.x + wv.x * len, F.z + wv.z * len]; const h = Math.min(75, 12 + 34 / (VU.uPW.value.z + 5) * Math.pow(len, 0.62) + r * 10);
    VU.uPA.value.set(Math.min(F.x - r * 3, ex[0] - (Math.abs(wv.z) * W + r * 3)), 0, Math.min(F.z - r * 3, ex[1] - (Math.abs(wv.x) * W + r * 3))); VU.uPB.value.set(Math.max(F.x + r * 3, ex[0] + (Math.abs(wv.z) * W + r * 3)), h, Math.max(F.z + r * 3, ex[1] + (Math.abs(wv.x) * W + r * 3)));
    fireL.position.set(F.x, F.y + 1.5, F.z); fireL.distance = 60; fireL.intensity = (S.night ? 4 : 3) * k * (0.85 + 0.15 * Math.sin(t * 17) * Math.sin(t * 7.3)); groundM.uniforms.uFire.value.set(F.x, 1, F.z); groundM.uniforms.uFireQ.value = (S.night ? 9 : 0.5) * k; }
  else { VU.uPl.value = 0; fireL.intensity = 0; groundM.uniforms.uFireQ.value = 0; }
  FLOORL.visible = true; EQ.g.visible = false;
  for (const e of R.ex) { const o = e.use ? smooth(te, 0.4, NF.DOOR_T) : 0; setDoor(e.id, o); setSlide(e.id, e.use ? clamp((te - NF.DOOR_T) / NF.INFL_T, 0, 1) : 0, e.L, 0.52, 0); }
  const EX = {}; R.ex.forEach(e => { EX[e.id] = e; }); const done = new Set();
  for (const p of R.pax) { done.add(p.i); const e = EX[p.e], s = SLIDES[p.e], tot = Math.abs(p.z) + Math.abs(e.X - p.X) + 1.75;
    if (te < p.out) { inside(p, e, te, tot, e.rate, 2); continue; }
    const u = (te - p.out) / NF.SLIDE_T;
    if (u < 1) { slidePt(s, u * 0.96, 0, 0.13, _v); slidePt(s, Math.min(1, u * 0.96 + 0.03), 0, 0.13, _w); const sl = Math.atan2(_v.y - _w.y, Math.hypot(_w.x - _v.x, _w.z - _v.z)); HM.set(p.i, _v, _yaw(s.out.x, s.out.z), sl - 0.35, HM.POSE.slide); continue; }
    let d = (te - p.gnd) * (2.6 + 0.7 * ((p.i * 0.37) % 1)); const G2 = p.path || (p.path = groundPath(p, e)); let i = 0, L = 0; for (; i < G2.length - 1; i++) { L = Math.hypot(G2[i + 1][0] - G2[i][0], G2[i + 1][1] - G2[i][1]); if (d < L) break; d -= L; }
    if (i >= G2.length - 1) { const q = G2[G2.length - 1]; HM.set(p.i, F0.set(q[0], HIP, q[1]), _yaw(-q[0], -q[1]) + Math.sin(p.i) * 0.6, 0, HM.POSE.stand); }
    else { const k = d / L, a = G2[i], b = G2[i + 1]; HM.set(p.i, F0.set(lerp(a[0], b[0], k), HIP - 0.03, lerp(a[1], b[1], k)), _yaw(b[0] - a[0], b[1] - a[1]), 0.18, HM.walk(te * 9 + p.i, 0.75)); } }
  for (let i = 0; i < NF.NPAX; i++) if (!done.has(i)) { const s = NF.SEATS[i]; HM.set(i, F0.set(OX - s.X, FLY + 0.5, s.z), 0, -0.1, HM.POSE.sit, ACF.matrixWorld); }
  // Crew an den offenen Türen
  let c = NF.NPAX; for (const e of R.ex) { if (c >= NP - 1) break; if (e.sd < 0 && e.n % 2 && !e.use) continue; if (e.use && te > 0) HM.set(c++, F0.set(e.x + 0.62, FLY + HIP, e.sd * 1.3), -e.sd * 1.9, 0, { th: [0, 0], kn: [0, 0], ar: [0.2, 1.5], vest: 0 }, ACF.matrixWorld); } while (c < NP) HM.hide(c++);
  TRUCKS.forEach((k, i) => { const x = 40 + i * 13 + 520 * (1 - smooth(t, 35 + i * 4, 96 + i * 4)), z = F.z > 0 ? 13 + i * 8 : -13 - i * 8; k.g.position.set(x, 0, z); k.g.rotation.y = Math.PI; k.bl.forEach((b, j) => { b.visible = Math.sin(t * 11 + j * Math.PI + i) > 0; }); k.g.visible = S.fire !== 'none'; });
}
// Fluggast in der Kabine: Sitz → Gang → Schlange → Tür
function inside(p, e, te, tot, rate, t1, vest) {
  let r = tot; if (te > t1) r = Math.min(tot, Math.max(tot - 1.7 * (te - t1), (p.out - te) * Math.min(1.7, rate * 0.46))); const sx = Math.sign(OX - p.X - e.x) || 1, dx = Math.abs(e.X - p.X); let x, z, yaw;
  if (r >= tot - 0.02) { HM.set(p.i, F0.set(OX - p.X, FLY + (te > t1 ? HIP : 0.5), p.z), 0, te > t1 ? 0.05 : -0.1, te > t1 ? HM.POSE.stand : Object.assign({}, HM.POSE.sit, { vest: vest || 0 }), ACF.matrixWorld); return; }
  if (r < 1.75) { x = e.x; z = e.sd * (1.75 - r); yaw = -e.sd * Math.PI / 2; } else if (r < 1.75 + dx) { x = e.x + sx * (r - 1.75); z = 0; yaw = sx > 0 ? Math.PI : 0; } else { x = OX - p.X; z = Math.sign(p.z) * (r - 1.75 - dx); yaw = Math.sign(p.z) * Math.PI / 2; }
  const w = HM.walk(te * 7 + p.i, 0.32); w.vest = vest || 0; HM.set(p.i, F0.set(x, FLY + HIP, z), yaw, 0.1, w, ACF.matrixWorld);
}

/* ---------- Notwasserung ---------- */
const FLT = { s: 0, h: 0, wl: 0 };
function ditchPos(t) {
  const D = NF.DT, v = R.d.gs * NF.KT; const s = t < D.TD ? v * (t - D.TD) : v * 5 * (1 - Math.pow(1 - clamp((t - D.TD) / 10, 0, 1), 2));
  const b = D.TD - t, h = b <= 0 ? 0 : b < 8 ? b * 1.0 + b * b * 0.12 : 15.7 + (b - 8) * 5.2; return { s, h };
}
function runDitch(t, dt) {
  const D = NF.DT, d = R.d, q = ditchPos(t), a = S.hdg * DEG, dx = Math.sin(a), dz = -Math.cos(a), x = dx * q.s, z = dz * q.s, F = NF.FLOAT[d.level], sea = seaH(x, z, t);
  const hF = (seaH(x + dx * 14, z + dz * 14, t) - seaH(x - dx * 14, z - dz * 14, t)) / 28, hS = (seaH(x - dz * 9, z + dx * 9, t) - seaH(x + dz * 9, z - dx * 9, t)) / 18;
  const on = smooth(t, D.TD - 0.2, D.TD + 2.5), fl = smooth(t, D.TD + 1.5, D.STOP), kick = d.level === 'good' ? 0 : (d.level === 'bad' ? 5 : 2.4) * Math.exp(-Math.pow((t - D.TD - 1.6) / 1.1, 2));
  const pit = lerp(lerp(4, 11, smooth(t, D.TD - 9, D.TD - 2)), 4, smooth(t, D.TD + 0.4, D.TD + 4)); const pitch = lerp(pit, F.pitch, fl) - kick;
  // Heck setzt zuerst auf: Rumpfunterkante hinten am Wasser
  const wl = lerp(2.45 + Math.sin(pitch * DEG) * -11, F.wl, fl); ACF.position.set(x, sea * smooth(t, D.TD - 8, D.TD) + q.h - lerp(wl, F.wl, fl) + (t < D.TD ? 0 : 0), z);
  ACF.rotation.set(-hS * fl * 0.8, Math.PI / 2 - a, pitch * DEG + Math.atan(hF) * 0.8 * on * fl, 'YZX'); ACF.updateMatrixWorld(true);
  placeSea(t, x, z); seaU.uWind.value.set(Math.sin((S.windFrom + 180) * DEG), -Math.cos((S.windFrom + 180) * DEG), S.wind); VU.uCab.value = 0; VU.uPl.value = 0; VU.uClO.value.set(-seaU.uWind.value.x * t * 7, -seaU.uWind.value.y * t * 7);
  seaU.uWake.value.set(-dx * 6, -dz * 6, dx, dz); seaU.uWakeP.value.set(Math.max(0, q.s), 6.5, t < D.TD ? 0 : 1 - 0.75 * smooth(t, D.STOP, D.STOP + 45), 0); fireL.intensity = 0;
  if (t > D.TD - 0.05 && t < D.STOP && dt > 0) { const sp = 1 - (t - D.TD) / 10, n = Math.round((TOUCH ? 200 : 480) * dt * sp * (d.level === 'good' ? 0.8 : 1.5)); const bow = smooth(t, D.TD + 0.8, D.TD + 2.5);
    for (let i = 0; i < n; i++) { const sd = rnd() < 0.5 ? -1 : 1, e = rnd() < 0.35 * bow; _v.set(e ? 5.5 : lerp(-13, 10, bow * rnd()), 1.7, sd * (e ? 5.75 : 1.5)).applyMatrix4(ACF.matrixWorld); _v.y = Math.max(_v.y, seaH(_v.x, _v.z, t)); const v = d.gs * NF.KT * sp * (0.25 + 0.3 * rnd()), o = sd * (3 + 9 * rnd()) * (0.4 + sp); _w.set(dx * v - dz * o, (3 + 8 * rnd()) * (0.35 + sp) * (d.level === 'bad' ? 1.35 : 1), dz * v + dx * o); SPR.emit(_v, _w, 0.7 + rnd() * 1.1, 0.8 + rnd() * 1.0); } }
  FLOORL.visible = true; EQ.g.visible = false;
  const raft = new Set(R.v.rafts.map(e => e.id)), aid = new Set(R.v.aids.filter(e => e.cnt).map(e => e.id));
  for (const e of R.v.ex) { const use = raft.has(e.id) || aid.has(e.id), o = use ? smooth(t, D.STOP + 2, D.DOOR) : 0; setDoor(e.id, o); const wy = seaH(x, z, t) + 0; setSlide(e.id, use ? clamp((t - D.DOOR) / 5, 0, 1) : 0, raft.has(e.id) ? 8.2 : 6.2, raft.has(e.id) ? 1.15 : 0.55, wy, '#e9b21c'); }
  const EX = {}; R.v.ex.forEach(e => { EX[e.id] = e; }); const vest = 0.12;
  for (const p of R.v.pax) { const e = EX[p.e]; if (t < D.STOP) { const br = t > D.BRACE && t < D.STOP - 1; HM.set(p.i, F0.set(OX - p.X, FLY + 0.5, p.z), 0, br ? 0.85 : -0.1, Object.assign({}, br ? HM.POSE.brace : HM.POSE.sit, { vest }), ACF.matrixWorld); continue; }
    const tot = Math.abs(p.z) + Math.abs(e.X - p.X) + 1.75; if (t < p.out) { inside(p, e, t, tot, 0.95, D.STOP + 1.5, vest); continue; }
    const s = SLIDES[p.e], k = p.k - 1, nw = raft.has(p.e) ? 4 : 2, row = Math.floor(k / nw), nr = raft.has(p.e) ? 14 : 12, tr = clamp((t - p.out) / 2.5, 0, 1), far = 0.97 - (row % nr) / nr * 0.86 - (row >= nr ? 0.03 : 0), u = lerp(0, far, tr), lat = ((k % nw) / (nw - 1) * 2 - 1) * (s.w - 0.15) * tr;
    slidePt(s, u, lat, 0.12, _v); HM.set(p.i, _v, _yaw(s.out.x, s.out.z) + (tr < 1 ? 0 : (k % nw < nw / 2 ? 0.5 : -0.5)), tr < 1 ? 0.2 : 0, Object.assign({}, HM.POSE.raft, { vest: 0.12 + 0.88 * smooth(t, p.out - 0.6, p.out + 0.8) })); }
  let c = NF.NPAX; for (const e of R.v.rafts) if (t > D.STOP + 1) HM.set(c++, F0.set(e.x + 0.62, FLY + HIP, e.sd * 1.3), -e.sd * 1.9, 0, { th: [0, 0], kn: [0, 0], ar: [0.2, 1.5], vest }, ACF.matrixWorld); while (c < NP) HM.hide(c++);
  FLT.sea = sea;
}

/* ---------- Zeichen auf dem Meer: Dünung, Wind, Landekurs, Kämme ---------- */
const SIGN = { g: group(SEA), swell: flatArrow('#0e8fa8', 0.11), wind: flatArrow('#1d6fe0', 0.11), hdg: flatArrow('#d6246e', 0.08), best: flatArrow('#16a34a', 0.05), sec: flatArrow('#7c5ce0', 0.09), crest: [] };
for (const k of ['swell', 'wind', 'hdg', 'best', 'sec']) SIGN.g.add(SIGN[k]);
{ const m = new T.MeshBasicMaterial({ color: lin('#c9f3fb'), transparent: true, opacity: 0.75, depthTest: false }); for (let i = 0; i < 9; i++) { const b = mesh(new T.PlaneGeometry(1, 1), m, SIGN.g); b.rotation.x = -Math.PI / 2; b.renderOrder = 20; SIGN.crest.push(b); } }
const EVS = { wind: flatArrow('#1d6fe0', 0.13), as: null }; scene.add(EVS.wind); EVS.wind.children.forEach(m => { m.material.depthTest = true; });
{ const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.strokeStyle = '#16a34a'; g.lineWidth = 16; g.beginPath(); g.arc(128, 128, 116, 0, TAU); g.stroke(); g.fillStyle = 'rgba(22,163,74,.22)'; g.fill(); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; EVS.as = mesh(new T.PlaneGeometry(38, 38), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -30 }), scene, [0, 0.05, 0], [-Math.PI / 2, 0, 0]); }
const setArrow = (a, x, y, z, brg, L) => { a.visible = true; a.position.set(x, y, z); a.rotation.y = Math.PI / 2 - brg * DEG; a.scale.setScalar(L); };
function placeSigns() {
  const plan = S.mode === 'ditch' && S.view === 'plan'; SIGN.g.visible = plan;
  if (plan) { const y = S.swH / 2 + 1, at = (brg, r) => [Math.sin(brg * DEG) * r, -Math.cos(brg * DEG) * r], q = ACF.position;
    const w = at(S.windFrom, 330), s = at(S.swFrom, 330); setArrow(SIGN.swell, s[0], y, s[1], S.swFrom + 180, 150); if (S.wind > 2) setArrow(SIGN.wind, w[0], y, w[1], S.windFrom + 180, 60 + S.wind * 3); else SIGN.wind.visible = false;
    if (S.sec) { const c = at(S.swFrom + 90, 330); setArrow(SIGN.sec, c[0], y, c[1], S.swFrom + 270, 110); } else SIGN.sec.visible = false;
    const h = at(S.hdg + 180, 190); setArrow(SIGN.hdg, h[0], y, h[1], S.hdg, 380); SIGN.best.visible = false;
    const L = TAU / Math.hypot(SW[0][0], SW[0][1]), kx = SW[0][0] * L / TAU, kz = SW[0][1] * L / TAU, ph = ((SW[0][2] * S.t - SW[0][3]) / TAU) % 1;
    SIGN.crest.forEach((b, i) => { const r = (i - 4 + ph) * L; b.position.set(kx * r, y - 0.5, kz * r); b.rotation.z = Math.atan2(-kx, -kz) ; b.scale.set(1100, 2.2, 1); b.visible = Math.abs(r) < 560; }); }
  const ev = S.mode === 'evac'; EVS.as.visible = ev; EVS.wind.visible = ev && S.kt >= 3 && S.view !== 'door' && S.view !== 'cabin';
  if (ev) { EVS.as.position.set(R.as.x, 0.05, R.as.z); const w = NF.windVec(S.from), r = 46; setArrow(EVS.wind, -w.x * r, 0.4, -w.z * r, 0, 9 + S.kt * 0.55); EVS.wind.rotation.y = _yaw(w.x, w.z); }
}
function runAll(t, dt) {
  U.uT.value = (S.mode === 'smoke' ? performance.now() / 1000 % 4000 : t); if (S.mode === 'smoke') { for (const d of DOORS) setDoor(d.id, 0); runSmoke(t, dt); } else if (S.mode === 'evac') runEvac(t, dt); else runDitch(t, dt);
  HM.done(); SPR.step(dt); placeSigns(); keyL.position.copy(ACF.position).addScaledVector(SUN, 120); keyL.target.position.copy(ACF.position);
}
