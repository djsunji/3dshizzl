/* Robinson R44, Teil 55: Aerodynamik zum Anschauen. Farbige Rotorscheibe (Anströmung, Anstellwinkel, Bereiche der Autorotation),
   Luftstrom durch den Rotor (Schwebeflug mit und ohne Bodeneffekt, Vorwärtsflug, Autorotation, Wirbelring) und Kraftpfeile. */
/* ---------- Rotorscheibe: Ringe × Azimut, Farbe je Ecke. Azimut 0 hinten, 90° rechts (vorlaufendes Blatt) ---------- */
const DR = 30, DA = 96, discGeo = new T.BufferGeometry();
(function () { const p = new Float32Array((DR + 1) * (DA + 1) * 3), ix = []; for (let i = 0; i < DR; i++) for (let j = 0; j < DA; j++) { const a = i * (DA + 1) + j, b = a + DA + 1; ix.push(a, a + 1, b + 1, a, b + 1, b); } discGeo.setAttribute('position', new T.BufferAttribute(p, 3)); discGeo.setAttribute('color', new T.BufferAttribute(new Float32Array(p.length), 3)); discGeo.setIndex(ix); })();
const discMesh = new T.Mesh(discGeo, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.72, side: T.DoubleSide, depthWrite: false, toneMapped: false }));
discMesh.raycast = function () {}; discMesh.renderOrder = 5; discMesh.frustumCulled = false; discMesh.userData.keep = true; discTilt.add(discMesh);
const RAMP = ['#2f6fe0', '#2f9bff', '#35c46a', '#ffb224', '#f0563c'].map(lin), C_GREY = lin('#5a6472'), C_STALL = lin('#e5322d'), C_DRIVE = lin('#35c46a'), C_DRIVEN = lin('#2f9bff'), _c = new T.Color();
const ramp4 = f => { f = clamp(f, 0, 0.9999) * 4; const i = Math.floor(f); return _c.copy(RAMP[i]).lerp(RAMP[i + 1], f - i); };
/* Bereiche der Autorotation: Verhältnis von Auftrieb und Widerstand am Blattelement bei Anströmung von unten */
function autoRegion(r, psi, V, pc) {
  const u = tipSpeed(pc) * r + V * Math.sin(psi * D2R); if (u < 6) return 'stall'; const th = 2 + (0.75 - r) * 6, ph = 6.5 / u, al = th + ph / D2R; if (al > 11) return 'stall';
  const cl = 0.1 * al, cd = 0.01 + 0.0004 * al * al; return ph > cd / cl ? 'driving' : 'driven';
}
let discKey = '';
function setDisc(cone) {
  discMesh.visible = !!S.disc && E.rot > 70; if (!discMesh.visible) return; const k = S.disc + '|' + Math.round(E.V * 1.5) + '|' + Math.round(E.rot) + '|' + Math.round(cone * 300); if (k === discKey) return; discKey = k;
  const p = discGeo.attributes.position.array, c = discGeo.attributes.color.array, tc = Math.tan(cone), vmax = tipSpeed(102) + 130 * KT; let q = 0;
  for (let i = 0; i <= DR; i++) for (let j = 0; j <= DA; j++) {
    const r = lerp(0.07, 1, i / DR), psi = j / DA * 360, a = psi * D2R, R = r * R44.R; p[q] = -R * Math.cos(a); p[q + 1] = 0.035 + R * tc; p[q + 2] = R * Math.sin(a); let col;
    if (S.disc === 'speed') { const v = relSpeed(r, psi, E.V, Math.max(E.rot, 1)); col = v < 0 ? C_GREY : ramp4(v / vmax); }
    else if (S.disc === 'aoa') { const al = aoa(r, psi, E.V, Math.max(E.rot, 60)); col = al === -99 ? C_GREY : al > 13.5 ? C_STALL : ramp4((al - 1) / 14 * 0.8); }
    else { const g = autoRegion(r, psi, E.V, Math.max(E.rot, 60)); col = g === 'stall' ? C_GREY : g === 'driving' ? C_DRIVE : C_DRIVEN; }
    c[q] = col.r; c[q + 1] = col.g; c[q + 2] = col.b; q += 3;
  }
  discGeo.attributes.position.needsUpdate = discGeo.attributes.color.needsUpdate = true;
}
/* ---------- Luftstrom ---------- */
function wakeNow() {
  if (!S.wake) return null; const V = E.V / KT;
  if (E.mode === 'hover') return E.h < 0.05 ? null : E.h < 2.4 ? 'ige' : 'oge'; if (E.mode === 'cruise') return V < 12 ? 'oge' : V < 42 ? 'slow' : 'fast';
  if (E.mode === 'glide') return 'auto'; if (E.mode === 'auto') return E.phase === 'down' ? null : E.fail && E.phase !== 'fail' ? 'auto' : 'fast'; if (E.mode === 'vrs') return E.phase === 'vrs' ? 'vrs' : E.phase === 'exit' && E.V > 8 ? 'slow' : 'oge'; return null;
}
(function () {
  const H = HUB.y, W = (k, P, o) => flow(rline(P, 1.2, 6), Object.assign({ col: '#a8e2ff', v: 5, size: 0.042, gap: 0.62, wake: k, on: () => WAKE === k }, o || {}));
  const pol = (r, a, y, dx) => V(r * Math.cos(a) + (dx || 0), y, r * Math.sin(a));
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; [0.5, 0.92].forEach((q, n) => { const r = q * R44.R, b = a + n * 0.2;
    W('oge', [pol(r * 1.32, b, H + 3), pol(r * 1.05, b, H + 0.7), pol(r * 0.92, b, H - 0.8), pol(r * 0.76, b, H - 3), pol(r * 0.72, b, H - 9)]);
    W('ige', [pol(r * 1.32, b, H + 3), pol(r * 1.05, b, H + 0.7), pol(r * 0.97, b, H - 0.9), pol(r * 1.06, b, H - 2.3), pol(r * 1.5 + 1, b, 0.35 - 0.9 + n * 0.35), pol(9.5, b, 0.25 - 0.9 + n * 0.2)]); });
    W('vrs', Array.from({ length: 25 }, (_, j) => { const u = -j / 24 * TAU; return pol(R44.R * 0.96 + Math.cos(u) * 1.35, a, H + 0.25 + Math.sin(u) * 1.15); }), { v: 6.5, gap: 0.5, col: '#ffd0a0' });
    W('vrs', Array.from({ length: 17 }, (_, j) => { const u = -j / 16 * TAU; return pol(R44.R * 0.26 + Math.cos(u) * -0.8, a, H + 0.1 + Math.sin(u) * 0.9); }), { v: 3.6, gap: 0.5, col: '#ffd0a0' });
  }
  for (let i = 0; i < 10; i++) { const z = lerp(-4.4, 4.4, i / 9), l = Math.sqrt(25 - z * z); [0.72, -0.35].forEach((t, n) => { const x = l * t, s = -n;
    W('fast', [V(8.5, H + 0.75, z), V(x + 1.5, H + 0.3, z), V(x - 1.2, H - 0.18, z), V(-10, H - 1.3 - 0.35 * n, z)], { v: 11, gap: 0.75 });
    W('slow', [V(7.5, H + 3.2, z), V(x + 1.2, H + 0.9, z), V(x - 0.7, H - 0.6, z), V(x - 3.2, H - 2.8, z), V(x - 6.5, H - 5.6, z)], { v: 6.5 });
    W('auto', [V(7.5, H - 3.6, z), V(x + 1.6, H - 0.7, z), V(x - 1.0, H + 0.45, z), V(-9.5, H + 2.6 + 0.5 * n, z)], { v: 9, gap: 0.75, col: '#a6f0c4' }); }); }
})();
let WAKE = null;
/* ---------- Kraftpfeile ---------- */
const VEC = {};
(function () {
  const mt = c => new T.MeshBasicMaterial({ color: lin(c), toneMapped: false }), G = k => { const g = new T.Group(); g.visible = false; g.userData.keep = true; root.add(g); VEC[k] = g; g.raycast = function () {}; return g; };
  const arrow = (k, a, b, c, r) => { const g = VEC[k] || G(k), m = mt(c), d = b.clone().sub(a).normalize(), n = b.clone().addScaledVector(d, -r * 5.5); g.add(rod(a, n, r, m, 12), rod(n, b, r * 2.5, m, 16, 0.001)); };
  arrow('trt', V(-5.87, 1.93, 0.15), V(-5.87, 1.93, 1.55), '#4fc98a', 0.045); arrow('drift', V(0, 2.05, 0.75), V(0, 2.05, 2.1), '#56c2f0', 0.045); arrow('lift', V(0, 3.4, 0), V(0, 5.1, 0), '#ffd24a', 0.05); arrow('weight', V(0, 1.25, 0), V(0, -0.45, 0), '#c9d2db', 0.05);
  /* Drehmoment auf den Rumpf: im Uhrzeigersinn von oben, Nase nach rechts */
  const P = [], r = 1.15, a0 = -0.5; for (let i = 0; i <= 40; i++) { const a = a0 + i / 40 * 4.0; P.push(V(Math.cos(a) * r, 2.02, Math.sin(a) * r)); } const g = G('torque'), m = mt('#ff8f5a'), e = P[40], d = e.clone().sub(P[38]).normalize(); g.add(mesh(sweep(P, 0.04, 10), m), rod(e, e.clone().addScaledVector(d, 0.28), 0.11, m, 16, 0.001));
  const c = G('cg'); c.add(mesh(new T.SphereGeometry(0.1, 20, 14), new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, depthTest: false, transparent: true }), 0.02, 1.25, 0)); c.children[0].renderOrder = 9;
  Object.keys(VEC).forEach(k => VEC[k].traverse(o => { o.raycast = function () {}; o.userData.keep = true; }));
})();
function setVec() { for (const k in VEC) VEC[k].visible = S.vec.indexOf(k) >= 0; const f = E.mode === 'lowg' ? clamp(E.n, 0.06, 1.3) : 1; VEC.lift.scale.y = f; VEC.lift.position.y = 3.4 * (1 - f); SPOTS.lift.a[1] = 3.45 + 1.65 * f; }
