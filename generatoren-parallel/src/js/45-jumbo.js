// Boeing 747-8 aus b747-8/, durchsichtig: vier Triebwerksgeneratoren, Kabel zur Elektronik vorne im Rumpf, APU im Heck. Wird erst gebaut, wenn man sie ansieht.
const JET = group(scene); let J = null; const X7 = x => 36 - x, JW = {};
function buildJet() {
  if (J) return; try { J = window.makeB7478(T, renderer, {}); } catch (e) { console.error('747', e); fail('The aircraft could not be built. Please reload the page.'); throw e; } JET.add(J.ROOT); J.ROOT.position.set(36, 0, 0); const seen = new Map(); J.mats = [];
  for (const c of J.comps) { if (/fahrwerk/.test(c.id)) { c.g.visible = false; continue; } c.g.traverse(o => { if (o.isSprite) { o.visible = false; return; } if (!o.isMesh) return; const f = m => { if (!seen.has(m)) { const n = m.clone(); n.onBeforeCompile = m.onBeforeCompile; n.customProgramCacheKey = m.customProgramCacheKey; Object.assign(n, { a0: m.transparent ? m.opacity : 1, transparent: true, depthWrite: false }); n.opacity = n.a0 * (/triebwerk|gondel/.test(c.id) ? 0.42 : 0.3); if (n.alphaTest) n.alphaTest *= 0.2; seen.set(m, n); } return seen.get(m); }; o.material = Array.isArray(o.material) ? o.material.map(f) : f(o.material); }); } for (const k of ['antennen', 'fluegelstruktur']) if (J.byId[k]) J.byId[k].g.visible = false; if (J.poseGear) J.poseGear(0);
  wireJet();
}
const JA = (x, y, z) => V(X7(x), y, -z);                                          // Meter der Quelle: x ab Nase nach hinten, y hoch, z nach links
function wireJet() {
  const g = JW.g = group(JET), W = (P, r, n, size) => { const c = way(P, 1.2), m = glowMat(), t = new T.Mesh(new T.TubeGeometry(c, 160, r, 10, false), m); t.renderOrder = 4; g.add(t); return { m, c: cur(g, c, { size: size || 0.62, gap: n || 2.4, sp: 5, col: '#06301b' }) }; };
  const E = J.ENG.slice().sort((a, b) => a.no - b.no); JW.pos = []; JW.gen = E.map(e => { const m = glowMat(), p = JA(e.x + 3.0, e.y - 1.15, e.z); JW.pos.push(p); const q = mesh(new T.CylinderGeometry(0.42, 0.42, 1.2, 28), m, g, p.toArray(), [0, 0, Math.PI / 2]); q.renderOrder = 5; return m; });
  JW.w = E.map((e, i) => { const s = Math.sign(e.z), o = (i % 3 ? 0.25 : 0.75) * s; return W([JW.pos[i], JA(e.x + 4.2, e.y + 1.5, e.z), ...(Math.abs(e.z) > 15 ? [JA(29.5, -1.0, s * 11.5)] : []), JA(25.5, -1.7, s * 3.0), JA(22, -1.9, o * 2.2), JA(12, -1.9, o * 2.2), JA(9.6, -1.75, [-1.5, -0.5, 0.5, 1.5][i] * -1)], 0.13); });
  JW.apu = mesh(new T.CylinderGeometry(0.5, 0.6, 1.6, 28), glowMat(), g, JA(71.5, 1.5, 0).toArray(), [0, 0, Math.PI / 2]); JW.aw = [-1, 1].map(s => W([JA(71, 1.4, s * 0.3), JA(62, -0.3, s * 0.5), JA(50, -1.4, s * 0.6), JA(24, -1.55, s * 0.6), JA(9.6, -1.4, s * 0.6)], 0.11));
  JW.box = [0, 1, 2, 3].map(i => { const m = glowMat(); rbox(g, 1.6, 0.9, 0.8, m, JA(9.0, -1.75, [1.5, 0.5, -0.5, -1.5][i]).toArray(), null, 0.08, 0.03).renderOrder = 5; return m; }); JW.sync = glowMat(); rbox(g, 0.35, 0.35, 4.0, JW.sync, JA(7.6, -1.75, 0).toArray(), null, 0.08, 0.03);
}
function drawJet(r) {
  for (let i = 0; i < 4; i++) { const id = 'g' + (i + 1), a = r.at[id], on = a.length > 0 && r.P[id] !== undefined; setGlow(JW.gen[i], a); setGlow(JW.w[i].m, a); JW.w[i].c.on = on; JW.w[i].c.i = on ? clamp(r.P[id] / 40, 0.5, 1.4) : 0; setGlow(JW.box[i], r.at['b' + (i + 1)]); }
  const l = ['a1', 'a2'].map(k => r.at[k]); setGlow(JW.apu.material, l[0].length ? l[0] : l[1]); JW.aw.forEach((w, i) => { setGlow(w.m, l[i]); w.c.on = l[i].length > 0; w.c.i = 1; w.c.im.parent && (w.m.visible = l[i].length > 0); }); setGlow(JW.sync, r.at.sl.length ? r.at.sl : r.at.sr);
}
