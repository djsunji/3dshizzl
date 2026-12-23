// Flugzeug: der A321neo mit Kabine (a321neo/src/a321-auszug.js), Schnitt durch die linke Hälfte, Türen; dazu die Menschen und die
// Gegenstände der Szenen: Cockpittür, Fund, sicherster Platz, Druckpfeile, Suchbereiche, Treppen und der andere Verkehr.
let E;
try { E = window.makeA321Kabine(T, renderer); } catch (e) { console.error('A321', e); fail('The aircraft could not be built.'); throw e; }
const P = E.PK, ACF = E.ROOT, OX = E.OX, FLY = E.FLY;
ACF.rotation.order = 'YZX'; scene.add(ACF);
const SHOW = { skin: 1, surf: 1, doorP: 1, struct: 0, cabin: 1, interior: 1, cargo: 0, fc: 0, fuel: 0, hyd: 0, elec: 0, pneu: 0, ac: 0, oxy: 0, water: 0, fire: 0, gear: 1, lights: 0, nav: 0, apu: 0, doors: 0, eng: 1, dims: 0, glow: 0 };
for (const k in E.G) E.G[k].visible = !!SHOW[k];
ACF.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; });
for (const id of ['kabine', 'cockpit', 'struktur']) if (E.byId[id]) E.byId[id].g.traverse(o => { if (o.isMesh) o.castShadow = false; });

/* ---------- Haut: geschlossen oder linke Hälfte aufgeschnitten ---------- */
const WINGM = E.matsOf(['fluegel', 'sharklet', 'vorfluegel', 'klappen', 'querruder', 'spoiler', 'hoehenleitwerk', 'hoehenruder', 'seitenleitwerk', 'seitenruder', 'gondel', 'pylone']);
const FUSM = E.skinMats.filter(m => !WINGM.includes(m)), CUT = [new T.Plane(V(0, 0, 1), 0.01)];
let skinCut = null;
function setSkin(cut) {
  if (skinCut === cut) return; skinCut = cut;
  for (const m of [...FUSM, ...E.decalMats, E.M.ckWall].filter(Boolean)) { m.clippingPlanes = cut ? CUT : null; m.needsUpdate = true; }
}
const BIN0 = E.M.bin, BING = BIN0.clone(); BING.transparent = true; BING.opacity = 0.3; BING.depthWrite = false;
const BINS = E.pickables.filter(o => o.userData.pid === 'bins'), LAVS = E.pickables.filter(o => o.userData.pid === 'lav');
for (const o of LAVS) { o.material = o.material.clone(); o.material.transparent = true; o.material.side = T.DoubleSide; }
const OVER = []; E.byId.kabine.g.traverse(o => { if (/service units|Ceiling lights/.test(o.userData.sub || '')) OVER.push(o); });
// on: Fächer durchsichtig; noLav: Waschräume weg; noBin: Fächer und Serviceleisten weg (Nahansichten)
function glassIn(on, noLav, noBin) { for (const b of [...BINS, ...OVER]) b.visible = !noBin; for (const o of LAVS) o.visible = !noLav; for (const b of BINS) b.material = on ? BING : BIN0; for (const o of LAVS) { o.material.opacity = on ? 0.35 : 1; o.material.depthWrite = !on; } }

/* ---------- Türen: heben ab, schwenken hinaus und nach vorn ---------- */
const DOORS = E.ANIM.doors.map((d, i) => ({ g: d.g, w: d.w, id: (Math.floor(i / 2) + 1) + (d.side > 0 ? 'L' : 'R'), s: d.side, u: 0 }));
const DOOR = {}; DOORS.forEach(d => { DOOR[d.id] = d; });
function setDoor(id, u) { const d = DOOR[id]; if (Math.abs(d.u - u) < 1e-4 && d.set) return; d.set = 1; d.u = u; const o = smooth(u, 0, 0.45), f = smooth(u, 0.35, 1); d.g.position.set(-f * (d.w + 0.12), 0.04 * o, d.s * 0.26 * o); }

/* ---------- Menschen: ein Skelett aus Teilen, alle als Instanzen ---------- */
const NP = SEC.NPAX + 11, HIP = 0.88;
const HM = (function () {
  const cap = (r, l, y, sx, sz) => { const g = new T.CapsuleGeometry(r, l, TOUCH ? 2 : 3, TOUCH ? 7 : 9); g.scale(sx || 1, 1, sz || 1); g.translate(0, y, 0); return g; };
  const G = {
    torso: merge([cap(0.135, 0.34, 0.3, 0.85, 1.3), cap(0.12, 0.08, 0.02, 1, 1.25)]), vest: merge([cap(0.15, 0.2, 0.34, 1.15, 1.32), (() => { const g = new T.TorusGeometry(0.105, 0.05, 8, 16); g.rotateX(Math.PI / 2); g.translate(0.02, 0.57, 0); return g; })()]),
    head: merge([cap(0.1, 0.05, 0.75, 0.95, 0.84), cap(0.045, 0.06, 0.6)]), hair: (() => { const g = new T.SphereGeometry(0.112, 14, 8, 0, TAU, 0, Math.PI * 0.56); g.rotateZ(0.42); g.translate(-0.014, 0.79, 0); return g; })(),
    arm: merge([cap(0.045, 0.22, -0.13), (() => { const g = cap(0.038, 0.2, -0.13); g.rotateZ(0.35); g.translate(0, -0.27, 0); return g; })()]), hand: (() => { const g = new T.SphereGeometry(0.045, 8, 6); g.translate(0.095, -0.53, 0); return g; })(),
    thigh: cap(0.075, 0.3, -0.2), shin: cap(0.055, 0.3, -0.2), shoe: (() => { const g = new T.BoxGeometry(0.25, 0.08, 0.095); g.translate(0.055, -0.42, 0); return g; })(),
  };
  const n2 = { arm: 1, hand: 1, thigh: 1, shin: 1, shoe: 1 }, IM = {};
  for (const k in G) { const m = new T.InstancedMesh(G[k], mStd('#ffffff', { roughness: k === 'vest' ? 0.45 : 0.8 }), NP * (n2[k] ? 2 : 1)); m.frustumCulled = false; m.castShadow = k === 'torso' || k === 'head' || k === 'thigh' || k === 'shin'; m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.renderOrder = 1; scene.add(m); IM[k] = m; }
  const SH = ['#4c6f9c', '#9b4a55', '#c9c4b6', '#4d7a60', '#d0a24a', '#6b5f8f', '#2f3b4c', '#b7683f', '#7fa3b8', '#e4e2dc'], SK = ['#e0b896', '#d2a27c', '#b98a68', '#8d5b3e', '#6d4630', '#efcdb0'], HA = ['#2a1c14', '#5a3d24', '#1a1512', '#8a6a42', '#b9b3aa', '#3a2a1e'], TR = ['#2b3340', '#3d4048', '#55606e', '#6e5f4b', '#20262f'];
  const P2 = []; for (let i = 0; i < NP; i++) { const crew = i >= SEC.NPAX, c = { crew }; const col = (k, hex) => { const q = lin(hex); if (n2[k]) { IM[k].setColorAt(2 * i, q); IM[k].setColorAt(2 * i + 1, q); } else IM[k].setColorAt(i, q); };
    const pick = L => L[Math.floor(rnd() * L.length)], sk = pick(SK), sh = crew ? (i >= NP - 2 ? '#f3f5f7' : '#a3174f') : pick(SH), tr = crew ? '#1c2433' : pick(TR);
    col('torso', sh); col('arm', sh); col('head', sk); col('hand', sk); col('hair', pick(HA)); col('thigh', tr); col('shin', tr); col('shoe', '#191b1f'); col('vest', '#f5c400'); c.sz = crew ? 1 : 0.92 + rnd() * 0.12; P2.push(c); }
  const B = new T.Matrix4(), L = new T.Matrix4(), M = new T.Matrix4(), qy = new T.Quaternion(), qz = new T.Quaternion(), ax = V(0, 1, 0), az = V(0, 0, 1), one = V(1, 1, 1), Z = new T.Matrix4().makeScale(0, 0, 0), sc = V(1, 1, 1), pp = V(0, 0, 0);
  const setK = (k, i, m) => IM[k].setMatrixAt(i, m);
  // p Hüfte (Welt oder mit Rahmen F), yaw um y (0 = +x), lean nach vorn, o: { th:[l,r], kn:[l,r], ar:[l,r], vest 0…1 } Winkel in rad nach vorn
  function set(i, p, yaw, lean, o, F) {
    qy.setFromAxisAngle(ax, yaw); qz.setFromAxisAngle(az, -lean); B.compose(p, qy.multiply(qz), sc.setScalar(P2[i].sz)); if (F) B.premultiply(F);
    setK('torso', i, B); setK('head', i, B); if (o.hood) setK('hair', i, Z); else setK('hair', i, B);
    if (o.vest > 0) { M.copy(B); L.makeScale(0.7 + 0.42 * o.vest, 1, 0.75 + 0.3 * o.vest); M.multiply(L); setK('vest', i, M); } else setK('vest', i, Z);
    for (let s = 0; s < 2; s++) { const z = s ? 1 : -1, j = 2 * i + s;
      qz.setFromAxisAngle(az, o.ar[s]); L.compose(pp.set(0, 0.5, z * 0.205), qz, one); M.multiplyMatrices(B, L); setK('arm', j, M); setK('hand', j, M);
      qz.setFromAxisAngle(az, o.th[s] + lean); L.compose(pp.set(0, 0, z * 0.09), qz, one); M.multiplyMatrices(B, L); setK('thigh', j, M);
      qz.setFromAxisAngle(az, -o.kn[s]); L.compose(pp.set(0, -0.42, 0), qz, one); M.multiply(L); setK('shin', j, M); setK('shoe', j, M); }
  }
  function hide(i) { for (const k in IM) if (n2[k]) { setK(k, 2 * i, Z); setK(k, 2 * i + 1, Z); } else setK(k, i, Z); }
  const POSE = { pilot: { th: [1.57, 1.57], kn: [1.45, 1.45], ar: [0.9, 0.9], vest: 0 }, sit: { th: [1.45, 1.45], kn: [1.4, 1.4], ar: [0.45, 0.45], vest: 0 }, brace: { th: [1.45, 1.45], kn: [1.55, 1.55], ar: [2.3, 2.3], vest: 0 }, stand: { th: [0, 0], kn: [0, 0], ar: [0.05, 0.05], vest: 0 }, slide: { th: [1.5, 1.42], kn: [0.12, 0.2], ar: [1.25, 1.25], vest: 0 }, raft: { th: [1.5, 1.45], kn: [0.9, 1.0], ar: [0.8, 0.8], vest: 0 } };
  const wk = { th: [0, 0], kn: [0, 0], ar: [0, 0], vest: 0 };
  const walk = (ph, a) => { const s = Math.sin(ph) * a; wk.th[0] = s; wk.th[1] = -s; wk.kn[0] = Math.max(0, -Math.cos(ph)) * a * 1.5; wk.kn[1] = Math.max(0, Math.cos(ph)) * a * 1.5; wk.ar[0] = -s * 0.9; wk.ar[1] = s * 0.9; return wk; };
  const done = () => { for (const k in IM) IM[k].instanceMatrix.needsUpdate = true; };
  return { IM, set, hide, POSE, walk, done };
})();
const CREWG = glasBesatzung(T, HM, { [NP - 2]: { tint: '#8fc0ff', stripes: 4, headset: true }, [NP - 1]: { tint: '#74dcc6', stripes: 3, headset: true } }, { low: TOUCH, linear: true, hdr: !!PIPE, parent: scene });   // Piloten durchsichtig, siehe gemeinsam/glas-besatzung.js
