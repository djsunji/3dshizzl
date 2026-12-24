// Die E195-E2 (nach Bildschirmgrösse vergrössert), der geflogene Weg und der Vorhang bis zum Boden.
const OWN = group(scene); OWN.rotation.order = 'YXZ'; const OWNL = 0.0415; let E195 = null;
(function makeOwn() {
  try {
    E195 = window.makeE195(T, renderer); const r = E195.ROOT; { const l = []; r.traverse(o => { if (o.isPointLight) l.push(o); }); l.forEach(o => o.parent.remove(o)); }   // das Kabinenlicht würde die ganze Karte beleuchten
    r.traverse(o => { if (o.isSprite || o.userData && o.userData.kind) o.visible = false; if (o.isMesh) for (const m of Array.isArray(o.material) ? o.material : [o.material]) if (!m._e) { m._e = 1; if (m.envMapIntensity !== undefined) m.envMapIntensity *= 0.45; } });
    r.scale.setScalar(0.001); r.position.set(-0.0007, 0, 0); OWN.add(r);
    E195.gearN.grp.rotation.z = 92 * DEG; for (const m of E195.gearM) { m.grp.rotation.x = m.sd * 88 * DEG; m.grp.position.y -= 0.04; m.grp.position.z -= m.sd * 0.6; } for (const b of E195.braces) if (b && b.m) b.m.visible = false; else if (b && b.isObject3D) b.visible = false; E195.G.gear.visible = false;
  } catch (e) { console.error('E195', e); }
})();
const D3 = (R, r, d) => { const q = R.pos(d), s = atD(r, d); const p = P3(q[0], q[1], s.fl); if (s.fl < 200) p.y = Math.max(p.y, gYp(p) + 0.02); return p; };                 // Punkt der Zeitreihe r auf der Strecke R
const M3 = d => D3(MAIN, P0.m, d), G3 = (d, off) => { const q = MAIN.pos(d), a = q[2] * DEG, k = off || 0, x = mx(q[1]) + Math.cos(a) * k, z = mz(q[0]) + Math.sin(a) * k; return V(x, 0, z); };   // off: rechts der Strecke
const OG = (d, off, up) => { const p = G3(d, off); p.y = Math.max(0, gYp(p)) + (up || 0.02); return p; };
const line3 = (f, a, b, n) => Array.from({ length: (n || 60) + 1 }, (_, i) => f(lerp(a, b, i / (n || 60))));
const PATHL = tubes(3.2), DONE = tubes(5), CURT = new T.Mesh(new T.BufferGeometry(), new T.ShaderMaterial({ uniforms: { uC: { value: new T.Color(BLU) } }, side: T.DoubleSide, transparent: true, depthWrite: false, vertexShader: 'attribute float h; varying float vH; void main(){ vH = h; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform vec3 uC; varying float vH; void main(){ gl_FragColor = vec4(uC, 0.05 + 0.26 * vH * vH); }' }));
PATHL.renderOrder = 8; DONE.renderOrder = 9; CURT.renderOrder = 4; CURT.frustumCulled = false; scene.add(PATHL, DONE, CURT);
function curtain(P) { const pos = [], h = [], I = []; P.forEach((p, i) => { pos.push(p.x, Math.min(p.y, gYp(p) + 0.01), p.z, p.x, p.y, p.z); h.push(0, 1); if (i) { const k = i * 2; I.push(k - 2, k - 1, k, k, k - 1, k + 1); } }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('h', new T.Float32BufferAttribute(h, 1)); g.setIndex(I); return g; }
let pathK = '';
function drawPath() {
  const r = RUN(), k = S.day + '|' + S.t.toFixed(1); if (k === pathK) return; const day = !pathK.startsWith(S.day + '|'); pathK = k;
  if (day) { const P = line3(d => D3(MAIN, r, d), 0, MAIN.D, 220); tubeGeo([{ p: P, c: BLU }], PATHL.geometry); CURT.geometry.dispose(); CURT.geometry = curtain(P); }
  const d = atT(r, S.t).d; tubeGeo(d > 1 ? [{ p: line3(q => D3(MAIN, r, q), 0, d, Math.max(8, Math.round(d / 3))), c: MAG }] : [], DONE.geometry);
}
const AC = { p: V(0, 0, 0), d: V(1, 0, 0), s: null };
function placeOwn() {
  const r = RUN(), s = atT(r, S.t), a = D3(MAIN, r, Math.max(0, s.d - 0.6)), b = D3(MAIN, r, Math.min(MAIN.D, s.d + 0.6)); AC.s = s; AC.p = D3(MAIN, r, s.d); AC.d = b.sub(a).normalize();
  OWN.position.copy(AC.p); const h = Math.hypot(AC.d.x, AC.d.z); const q = MAIN.pos(s.d), A = air(q[0], s.fl), wca = s.fl > 30 ? gsOf(440, q[2], A.dir, A.kt).wca * DEG : 0; OWN.rotation.set(0, Math.atan2(-AC.d.z, AC.d.x) - wca, clamp(Math.atan2(AC.d.y, h), -0.14, 0.2)); const cd = camera.position.distanceTo(AC.p); OWN.scale.setScalar(clamp(cd * PX.k * (S.view === 'chase' || S.foc === 'reg' && S.view === 'foc' ? 190 : 62) / OWNL, 1, 60));
}
