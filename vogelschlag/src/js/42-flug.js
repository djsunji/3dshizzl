// Flüge der A321neo mit Vogelschlag: Lauf rechnen, Schwarm dazu bauen, alles an die Stelle zur Zeit S.t setzen.
let RUN = null, FB = [], cur = null;
const JOBS = {};
function calcRun() {
  const key = [S.run, S.hit, S.act].join('/'); if (JOBS[key]) return JOBS[key]; let R;
  if (S.run === 'climb') R = BS.takeoff({ hit: null, act: 'go', top: 5000 }); else if (S.run === 'to') R = BS.takeoff({ hit: S.hit, act: S.act, top: 1000 }); else if (S.run === 'geese') R = BS.geese(); else if (S.run === 'avoid') { R = BS.avoid(S.act); if (!R.moved) { R.moved = 1; const D = -5600; new Set([...R.tr, R.hit, R.pass]).forEach(o => { if (o && typeof o.x === 'number') o.x += D; }); } } else R = BS.approach(S.act);
  return JOBS[key] = R;
}
const poseM = new T.Matrix4(), _eu = new T.Euler(0, 0, 0, 'YZX');
const acPoint = (s, l, k) => { _eu.set((s.bank || 0) * DEG, -s.yaw, s.th * DEG); return poseM.makeRotationFromEuler(_eu) && l.clone().multiplyScalar(k || 1).applyMatrix4(poseM).add(V(s.x, s.h, s.z)); };
function recompute() {
  RUN = calcRun(); S.t = clamp(S.t, 0, RUN.T); buildPath(RUN); buildFlock(); if (S.scene === 'fly') tSl.max = RUN.T; changed();
}
// Schwarm im Flug. Vögel mit eng = 0/1 gehen in dieses Triebwerk; wer sonst im Weg der Zelle ist, wird beim Durchflug getroffen.
function buildFlock() {
  FB = []; const r = mulberry(17), R = RUN, H = R.hit || R.pass; if (S.run === 'climb') { // 100 Vögel: jeder steht für 1 % der Einschläge
    for (let i = 0; i < 100; i++) { const q = (i + 0.5) / 100; let h = 0; if (q > 0.43) { let a = 0, b = 9900; for (let k = 0; k < 30; k++) { const m = (a + b) / 2; if (BS.share(m) < q) a = m; else b = m; } h = a; } if (h > 5000) h = 3700 + r() * 1200;
      const o = R.tr.find(e => e.h >= h * FT) || R.tr[R.tr.length - 1]; FB.push({ k: 'gull', stat: 1, h: h * FT, x: h ? clamp(o.x + (r() - 0.5) * (h < 500 ? 2600 : 3200), 300, 11200) : 100 + r() * 2700, z: -700 + r() * 500, a: r() * TAU, gnd: !h }); } return; }
  if (!H) return; const st = BS.at(R.tr, H.t), add = (k, o) => FB.push(Object.assign({ k, a: r() * TAU, d: r() }, o));
  if (S.run === 'to') { for (let i = 0; i < 34; i++) { const e = i < 2 ? 1 : -1, x = H.x + 26 + gauss(r) * 46, z = gauss(r) * 24 + 3; add('gull', { gnd: 1, eng: e, x, z, y: 0, up: 3 + r() * 13, vx: 6 + r() * 5, vz: (z >= 0 ? 1 : -1) * (4 + r() * 6), t0: H.t - 1.6 - r() * 1.6 }); } }
  else if (S.run === 'geese') { for (let i = 0; i < 27; i++) { const n = Math.ceil(i / 2), sd = i % 2 ? 1 : -1, e = i === 3 || i === 5 ? 1 : i === 4 || i === 6 ? 0 : -1; add('goose', { eng: e, x: H.x + 24 + sd * n * 2.1 + r(), y: H.h - 1 + gauss(r) * 3 + n * 0.25, z: 8 - n * 2.6 + r(), vx: 0, vz: 15, vy: 0, dive: 7 * r() }); } }
  else if (S.run === 'avoid') { for (let i = 0; i < 23; i++) { const n = Math.ceil(i / 2), sd = i % 2 ? 1 : -1; add('goose', { eng: R.hit && i < 3 ? i % 2 : -1, x: H.x + 24 + sd * n * 1.9 + r(), y: BS.at(R.tr, 0).h * 0 + 2400 * FT + gauss(r) * 2.4, z: 9 - n * 2.4, vx: 0, vz: 11, avoid: 1 }); } }
  else for (let i = 0; i < 300; i++) add('star', { eng: i < 26 ? i % 2 : -1, x: H.x + 34 + gauss(r) * 52, y: Math.max(1.2, H.h + 3 + gauss(r) * 17), z: gauss(r) * 44, vx: 2 + r() * 3, vz: 9 + r() * 3, sw: 1 });
  // Wer steht im Weg der Zelle? Zeit, zu der die Nase dort ist
  const v = st.v * KT; for (const b of FB) { b.te = H.t + (b.eng >= 0 ? b.d * 0.35 : (b.x - H.x - 18) / v); if (b.eng >= 0) continue; const p = birdFly(b, b.te, _p2), s = BS.at(R.tr, b.te), y = p.y - s.h, z = p.z - s.z; b.hit = !(S.run === 'avoid' && !R.hit) && ((Math.abs(z) < 2.4 && y > 0.6 && y < 5.8) || (Math.abs(z) < 17.5 && Math.abs(y - 2.6 - Math.abs(z) * 0.09) < 0.7)); }
}
// Ort eines Vogels zur Zeit t (ohne Treffer)
function birdFly(b, t, out) {
  const H = RUN.hit || RUN.pass, q = t - H.t;
  if (b.gnd) { const u = Math.max(0, t - b.t0); return out.set(b.x + b.vx * u * smooth(u, 0, 1.5) * 0.9, FLK[b.k].u.stand + b.up * (1 - Math.exp(-u * 0.55)) * smooth(u, 0, 0.6) + Math.max(0, u - 5) * 1.5, b.z + b.vz * u * smooth(u, 0, 1.5)); }
  out.set(b.x + (b.vx || 0) * q, b.y, b.z + b.vz * q);
  if (b.avoid) out.y += RUN.pass ? RUN.pass.dive(t) : -46 * smooth(t, H.t - 3.6, H.t + 1.4); else if (b.dive !== undefined) out.y -= b.dive * 2.2 * smooth(q, -1.6, 2);
  if (b.sw) { out.x += Math.sin(q * 0.9 + b.z * 0.09) * 5; out.y += Math.sin(q * 1.1 + b.x * 0.07) * 3.2 * smooth(out.y, 2, 9) ; out.y = Math.max(1.2, out.y - Math.max(0, -q - 6) * 1.6); }
  return out;
}
function placeFlock(t) {
  if (!RUN) return; const px = S.view === 'over' ? 8 : S.view === 'stat' ? 13 : S.view === 'side' ? 5 : S.view === 'bird' ? 4 : S.run === 'app' ? 4.5 : 8, H = RUN.hit || RUN.pass;
  for (const b of FB) { const F = FLK[b.k];
    if (b.stat) { if (S.view !== 'stat') continue; _p.set(b.x + Math.sin(BIRDU.uT.value * 0.05 + b.a) * 60, b.h * HX.v + 40 + (b.gnd ? 0 : 0), b.z); F.put(_p, b.a, 0, 0, b.gnd ? 0 : 0.5, b.gnd ? 1 : 0, seeScale(_p, F.u.len, px)); continue; }
    if (t > b.te && (b.eng >= 0 || b.hit)) continue; if (t - H.t > 30 || (!b.gnd && H.t - t > 40)) continue;
    birdFly(b, t, _p); const fly = b.gnd ? smooth(t, b.t0, b.t0 + 0.4) : 1;
    if (b.eng >= 0) { const s = BS.at(RUN.tr, b.te), e = acPoint(s, ENGP[b.eng].clone().add(V(0, (b.d - 0.5) * 1.2, (b.a / TAU - 0.5) * 1.2))); _p.lerp(e, smooth(t, b.te - 1.5, b.te)); }
    birdFly(b, t + 0.12, _p2); const yaw = b.gnd && !fly ? b.a : Math.atan2(_p2.z - _p.z, _p2.x - _p.x); if (HX.v !== 1) _p.y *= HX.v; const gl = b.k === 'goose' ? 0.45 : 0.62;
    F.put(_p, b.eng >= 0 && fly ? yaw * 0 + Math.atan2(b.vz, (b.vx || 0) + 0.01) : yaw, b.avoid ? -0.5 * smooth(t, H.t - 3.6, H.t - 2.4) * (1 - smooth(t, H.t, H.t + 1.4)) : fly * 0.12, 0, gl * fly + 0.02, 1 - fly, seeScale(_p, F.u.len, px), b.gnd ? 0 : undefined); }
}
/* ---------- Rauch hinter dem beschädigten Triebwerk ---------- */
const SMK = [...Array(26)].map(() => { const s = new T.Sprite(new T.SpriteMaterial({ map: softSpr, color: 0x5a5c60, transparent: true, depthWrite: false, toneMapped: false })); s.visible = false; scene.add(s); return s; });
const noSmoke = () => SMK.forEach(s => { s.visible = false; });
function placeSmoke(t) {
  const H = RUN && RUN.hit, kind = !H ? 0 : S.run === 'to' ? (S.hit === 'low' ? 0 : 1) : S.run === 'geese' ? 2 : S.run === 'app' && S.act === 'ga' ? 2 : 0;
  SMK.forEach((s, i) => { const e = kind === 2 ? i % 2 : 1, age = (i / 26 * 2.6 + (t * 1) % (2.6 / 13)) , tb = t - age; s.visible = kind > 0 && tb > H.t + 0.3 && tb < H.t + 14 && S.view !== 'over' && S.view !== 'stat' && S.view !== 'pilot'; if (!s.visible) return; const q = BS.at(RUN.tr, tb); s.position.copy(acPoint(q, EXHP[e])); s.position.y += age * 0.8; s.scale.setScalar(1.4 + age * 3.2); s.material.opacity = 0.26 * (1 - age / 2.6) * (1 - smooth(tb, H.t + 6, H.t + 14)); });
}
/* ---------- Höhenbänder ---------- */
const BANDG = new T.Group(); OV.add(BANDG);
const BANDC = ['#e0364b', '#f0a01e', '#2f9e5b'];
const BANDL = BS.BANDS.map(([a, b, p], i) => { const t = Math.min(b, 5000), g = new T.PlaneGeometry(12600, (t - a) * FT); const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: new T.Color(BANDC[i]), transparent: true, opacity: 0.2, depthWrite: false, side: T.DoubleSide, toneMapped: false })); m.position.set(5500, (a + t) / 2 * FT, -1000); m.renderOrder = 18; BANDG.add(m);
  const o = label('v', () => V([9800, 4300, 1300][i], [260, 2300, 4300][i] * FT * HX.v, -1000), () => S.scene === 'fly' && S.view === 'stat', 0); setLabel(o, `${Math.round(p * 100)} %<br><small>${['up to 500 ft', '500 to 3,500 ft', 'above 3,500 ft'][i]}</small>`, undefined, 'lbl v ' + ['red', 'amb', 'grn'][i]); o.d.setAttribute('data-ar-keep', ''); return o; });

function pose(g, s) {
  g.position.set(s.x, s.h * HX.v, s.z); const d = camera.position.distanceTo(g.position), far = S.view === 'over' || S.view === 'stat', k = far ? Math.max(1, (phone() ? 38 : 50) * PX.k * d / 44.5) : 1; g.scale.setScalar(k); g.rotation.set((s.bank || 0) * DEG, -s.yaw, s.th * DEG); return k;
}
function placeFly(dt) {
  const s = cur = BS.at(RUN.tr, S.t), H = RUN.hit, tau = H ? S.t - H.t : -1; craft.visible = true; body.visible = S.view !== 'pilot';
  pose(craft, s); setCfg(s.gear, s.conf, s.brake && (S.act === 'stop' || s.ph === 'gnd') ? s.brake : 0);
  FANS.forEach((f, i) => { f.target = 0.25 + 1.3 * s.thr[Math.min(1, i)]; });
  const both = S.run === 'geese' || (S.run === 'app' && S.act === 'ga'), big = both || (S.run === 'to' && S.hit !== 'low'); const k = craft.scale.x < 3 && S.view !== 'pilot' && big ? 1 : 0; setFlame(1, tau, k); setFlame(0, both ? tau - 0.2 : -1, k);
  OV.scale.y = HX.v; OV.visible = S.view === 'over' || S.view === 'stat'; BANDG.visible = S.view === 'stat'; if (OV.visible) drawDone(RUN, S.t); placeFlock(S.t); placeSmoke(S.t);
  if (H && S.view !== 'over' && S.view !== 'stat') { const h0 = BS.at(RUN.tr, H.t), e = S.run === 'avoid' ? ENGP[0] : ENGP[1]; PUFF(acPoint(h0, e.clone().add(V(1, 0, 0))), tau, S.run === 'to' ? 'gull' : S.run === 'app' ? 'star' : 'goose', 5, V(h0.v * KT * 0.12, 0, 0), S.run === 'app' ? 0.16 : 0.3, 8); } else PUFF(null);
}
