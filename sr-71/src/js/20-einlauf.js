/* SR-71A, Teil 20: Gondeln und Einläufe. Je Seite Gondelhaut, Einlaufkanal, Kegel (Spike, 26 Zoll verschiebbar), vordere Bypassklappen, Grenzschichtabsaugung, Zusatzluftklappen vor der Düse.
   Dazu die Luft im Einlauf mit Verdichtungsstössen. Gezeichnet entlang x ab der Einlauflippe nach hinten, Ursprung in der Wellenmitte. Der vordere Teil ist um 5,6° nach unten und 3,2° nach innen geneigt.
   Lippe 1,51 m Durchmesser (Dreiseitenansicht); Kegel mit 13° halbem Winkel; Lage ganz vorn aus dem Kegelstoss bei Mach 3,2 abgeleitet. Innenkontur angenähert. */
const P_INL = part('inlet-lip', 'inlet'), P_SPK = part('spikes', 'inlet'), P_DUCT = part('inlet-ducts', 'inlet'), P_FBY = part('forward-bypass-doors', 'inlet'), P_ABY = part('aft-bypass-doors', 'inlet'), P_BLD = part('centrebody-bleed', 'inlet'), P_BLOW = part('blow-in-doors', 'inlet');
const RENG = [], SPIKE = [], FBY = [[], []], BLOW = [[], []], DOORB = [[], []], SHK = [];
const pt = (P, i) => { const g = new T.Group(); g.position.set(EX0, ENG.y, (i ? 1 : -1) * ENG.z); g.rotation.y = PI; P.g.add(g); return g; };
const bendAt = x => x > 2.6 ? 0 : x > 0 ? (2.6 - x) * (2.6 - x) : 6.76 - 5.2 * x;
/* Neigung des vorderen Teils: Punkte nach unten und nach innen verschieben */
function bend(geo, i) { const p = geo.attributes.position, q = i ? 1 : -1; for (let k = 0; k < p.count; k++) { const b = bendAt(p.getX(k)); p.setY(k, p.getY(k) - 0.0188 * b); p.setZ(k, p.getZ(k) + q * 0.0108 * b); } geo.computeVertexNormals(); return geo; }
const outR = curve([[0, 0.762], [0.15, 0.785], [0.6, 0.825], [1.5, 0.868], [2.6, 0.893], [4, 0.90], [8.4, 0.90], [9.4, 0.885], [10.1, 0.855], [10.45, 0.82]]);
const ductR = x => tab([[0, 0.755], [0.45, 0.752], [0.8, 0.728], [1.1, 0.703], [1.5, 0.705], [2.2, 0.735], [3.4, 0.735], [4.6, 0.67], [5.6, 0.60]], x);
const bodyR = curve([[0, 0], [2.45, 0.5656], [2.75, 0.625], [3.0, 0.637], [3.5, 0.60], [4.0, 0.53], [4.6, 0.47]]);                  // Kegel ab der Spitze
/* Kegelfläche am Ort x (ab Lippe) bei Stellung k (0 vorn, 1 hinten) */
const spikeR = (x, k) => { const u = x + SPK.tip - k * SPK.travel; return u < 0 ? 0 : u < 4.6 ? bodyR(u)[0] : 0.47; };
/* Gondelhaut abgewickelt: d nach rechts, Winkel nach oben */
const nacTex = canvasTex(TOUCH ? 1024 : 2048, TOUCH ? 512 : 1024, (g, W, H) => {
  const x = v => v / 10.5 * W, k = W / 2048; g.fillStyle = hexOf(COL.g1); g.fillRect(0, 0, W, H); weather(g, W, H, 120);
  const L = (a, b, c, d, al) => { g.strokeStyle = 'rgba(5,6,8,' + (al || 0.75) + ')'; g.lineWidth = 2.4 * k; g.beginPath(); g.moveTo(x(a), b * H); g.lineTo(x(c), d * H); g.stroke(); g.strokeStyle = 'rgba(150,158,168,.16)'; g.lineWidth = 1.2 * k; g.beginPath(); g.moveTo(x(a) + 2 * k, b * H + 2 * k); g.lineTo(x(c) + 2 * k, d * H + 2 * k); g.stroke(); };
  [0.35, 1.05, 2.25, 3.6, 4.9, 6.6, 8.3, 8.62, 9.42].forEach(a => L(a, 0, a, 1)); [0.02, 0.25, 0.48, 0.52, 0.75, 0.98].forEach(a => L(1.05, a, 8.3, a, 0.5));
  g.fillStyle = 'rgba(4,5,6,.85)'; for (let q = 0; q < 8; q++) for (let i = 0; i < 9; i++) g.fillRect(x(2.5 + i * 0.075), (q / 8 + 0.03) * H, 0.035 / 10.5 * W, 0.045 * H);                        // Schlitze der Grenzschichtabsaugung
  const st = g.createLinearGradient(x(7.6), 0, W, 0); st.addColorStop(0, 'rgba(92,72,58,0)'); st.addColorStop(1, 'rgba(104,82,66,.42)'); g.fillStyle = st; g.fillRect(x(7.6), 0, W, H);          // Anlauffarben des heissen Titans
});
MAT.nacO = texMat(nacTex, 0.48, T.FrontSide); MAT.nacI = M(0x2e3136, { roughness: 0.75, metalness: 0.2, side: T.FrontSide });
/* Öffnungen der Bypass- und Zusatzluftklappen: dunkler Schacht mit Lamellen. Die Klappen selbst schwenken wie am Original nach innen, nichts steht in den Fahrtwind. */
MAT.louv = new T.MeshStandardMaterial({ map: canvasTex(64, 64, (g, W, H) => { g.fillStyle = '#060708'; g.fillRect(0, 0, W, H); for (let k = 0; k < 6; k++) { g.fillStyle = '#23262b'; g.fillRect(k * W / 6 + 1, 0, 3, H); g.fillStyle = '#3a3e45'; g.fillRect(k * W / 6 + 4, 0, 1, H); } }), roughness: 0.7, metalness: 0.4, side: T.DoubleSide });
const cutSkin = (i, q) => { const m = cutMat(q || MAT.nacO, i); if (SKINS.indexOf(m) < 0) SKINS.push(m); return m; };
(function () {
  const ringX = (r, x, n) => { const R = []; for (let k = 0; k <= n; k++) { const a = k / n * TAU; R.push(V(x, r * Math.cos(a), r * Math.sin(a))); } return R; };
  for (let i = 0; i < 2; i++) {
    const all = [P_NAC, P_INL, P_SPK, P_DUCT, P_FBY, P_ABY, P_BLD, P_BLOW], own = all.map(P => [P.g, P.g.children.length]), sd = i ? 1 : -1, xs = [0, 0.05, 0.15].concat(span(0.35, 10.45, 40));
    const nac = pt(P_NAC, i), og = bend(loft(xs.map(x => ringX(outR(x)[0], x, 72)), { open: true }), i); outwardX(og); nac.add(new T.Mesh(og, cutSkin(i)));
    /* Schnittfläche: geschlossene Schale zwischen Haut und Kanal */
    const prof = xs.map(x => [x < 0.2 ? (outR(x)[0] + ductR(x)) / 2 : outR(x)[0] - 0.012, x]).concat([[0.83, 10.45], [0.82, 9.4], [0.835, 8.4], [0.83, 5.62]], span(5.6, 0, 40).map(x => [ductR(x), x])), sh = new T.Mesh(bend(revolve(prof, { axis: 'x', seg: 72 }), i), cutSkin(i, MAT.nacI)); const dg = pt(P_DUCT, i); dg.add(sh); withCap(sh, i); sh.userData.keep = true;
    const lp = pt(P_INL, i), lg = bend(revolve([[0.755, 0.0], [0.762, 0.0], [0.791, 0.16], [0.787, 0.16], [0.750, 0.16]], { axis: 'x', seg: 72 }), i); lp.add(new T.Mesh(lg, cutMat(MAT.g2, i)));
    /* Kegel: Gruppe in der geneigten Achse, gleitet nach hinten. Stützen des Mittelkörpers dahinter */
    const sg = pt(P_SPK, i), ax = new T.Group(); ax.position.set(0, -0.0188 * 6.76, sd * 0.0108 * 6.76); ax.rotation.set(0, sd * 0.0562, 0.0978, 'YZX'); sg.add(ax); const sl = new T.Group(); ax.add(sl); SPIKE.push(sl); const pr = span(0, 4.6, 46).map(u => [bodyR(u)[0], u - SPK.tip]); pr.push([0.44, 4.6 - SPK.tip], [0, 4.55 - SPK.tip]);
    const sm = new T.Mesh(revolve(pr, { axis: 'x', seg: 64, crease: 30 }), MAT.radome); sl.add(sm); [1.55, 2.62].forEach(u => sl.add(mesh(new T.TorusGeometry(bodyR(u)[0] + 0.001, 0.005, 6, 64).rotateY(PI / 2), MAT.dark, u - SPK.tip, 0, 0)));
    const fb = pt(P_BLD, i); fb.add(new T.Mesh(revolve([[0, 1.9], [0.44, 1.9], [0.44, 4.4], [0.40, 5.0], [0.29, 5.5], [0, 5.52]], { axis: 'x', seg: 48 }), MAT.kase)); for (let k = 0; k < 4; k++) { const a = PI / 4 + k * PI / 2, b = new T.Group(); b.rotation.x = a; const s = bladeP([[3.3, 0.42], [3.55, 0.735], [4.25, 0.70], [4.5, 0.42]], 0.05, cutMat(MAT.kase, i)); b.add(s); fb.add(b); }
    { const h = new T.InstancedMesh(new T.BoxGeometry(0.03, 0.006, 0.05), MAT.soot, 144), m = new T.Matrix4(), t = new T.Matrix4(); for (let k = 0; k < 144; k++) { m.makeRotationX((k % 36) / 36 * TAU + (k / 36 | 0) % 2 * 0.087); t.makeTranslation(2.72 + (k / 36 | 0) * 0.09 - SPK.tip, bodyR(2.72 + (k / 36 | 0) * 0.09)[0] + 0.001, 0); h.setMatrixAt(k, m.multiply(t)); } sl.add(h); h.userData.keep = true; }                                  // poröser Streifen auf der Schulter
    /* vordere Bypassklappen: ein Kranz im Kanal hinter der engsten Stelle, Austritt durch Schlitze in der Haut */
    const fg = pt(P_FBY, i), n = 12; for (let k = 0; k < n; k++) { const a = (k + 0.5) / n * TAU, w = new T.Group(), p = new T.Group(); w.rotation.x = a; w.position.set(1.95, -0.0188 * bendAt(1.95), sd * 0.0108 * bendAt(1.95)); p.position.set(0.30, outR(2.1)[0] + 0.012, 0); w.add(p); p.add(new T.Mesh(surf((u, v) => { const r = outR(2.1)[0] + 0.012, b = lerp(-0.21, 0.21, v); return V(-0.30 + 0.30 * u, r * Math.cos(b) - r, r * Math.sin(b)); }, 2, 8, { out: V(0, 1, 0) }), cutMat(MAT.g2, i))); w.add(new T.Mesh(surf((u, v) => { const r = outR(2.1)[0] + 0.005, b = lerp(-0.20, 0.20, v); return V(0.01 + 0.28 * u, r * Math.cos(b), r * Math.sin(b)); }, 2, 8, { out: V(0, 1, 0) }), cutMat(MAT.louv, i))); fg.add(w); FBY[i].push(p); }
    /* hintere Bypassklappen: Schieberring vor dem Triebwerk, lässt Luft um das Triebwerk herum */
    const ab = pt(P_ABY, i); ab.add(new T.Mesh(revolve([[0.605, 5.2], [0.655, 5.12], [0.66, 5.4], [0.61, 5.48]], { axis: 'x', seg: 60 }), cutMat(MAT.alu, i))); for (let k = 0; k < 24; k++) { const a = k / 24 * TAU; ab.add(box(0.16, 0.012, 0.09, cutMat(MAT.dark, i), 5.30, 0.662 * Math.cos(a), 0.662 * Math.sin(a))); ab.children[ab.children.length - 1].rotation.x = a; }
    /* Zusatzluftklappen kurz vor der Düse: unter Mach 1,2 offen */
    const bw = pt(P_BLOW, i), nb = 12; for (let k = 0; k < nb; k++) { const a = (k + 0.5) / nb * TAU, w = new T.Group(), p = new T.Group(); w.rotation.x = a; w.position.x = 8.72; const R0 = outR(9)[0]; p.position.set(0, R0 + 0.004, 0); w.add(p); p.add(new T.Mesh(surf((u, v) => { const b = lerp(-0.19, 0.19, v); return V(0.62 * u, R0 * Math.cos(b) - R0, R0 * Math.sin(b)); }, 3, 8, { out: V(0, 1, 0) }), cutMat(MAT.g2, i))); w.add(new T.Mesh(surf((u, v) => { const b = lerp(-0.18, 0.18, v); return V(0.02 + 0.58 * u, (R0 + 0.002) * Math.cos(b), (R0 + 0.002) * Math.sin(b)); }, 3, 8, { out: V(0, 1, 0) }), cutMat(MAT.louv, i))); bw.add(w); BLOW[i].push(p); }

    /* Luft im Einlauf: Stossfläche vor der Lippe, reflektierte Stösse im Kanal, senkrechter Stoss (Farbe SYS.shock) */
    const sk = pt(P_SPK, i); sk.userData.keep = true; const smat = (o) => new T.MeshBasicMaterial({ color: lin(SYS.shock), transparent: true, opacity: o, side: T.DoubleSide, depthWrite: false, toneMapped: false, clippingPlanes: [i ? cutR : cutL] }), Q = { g: sk, key: '', cone: new T.Mesh(new T.BufferGeometry(), smat(0.22)), refl: new T.Mesh(new T.BufferGeometry(), smat(0.22)), norm: new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: lin(SYS.fire), transparent: true, opacity: 0.6, side: T.DoubleSide, depthWrite: false, toneMapped: false, clippingPlanes: [i ? cutR : cutL] })), ln: [] };
    [Q.cone, Q.refl, Q.norm].forEach(m => { m.raycast = function () {}; m.userData.keep = true; m.renderOrder = 6; ax.add(m); }); for (let k = 0; k < 14; k++) { const m = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 8), new T.MeshBasicMaterial({ color: lin(k > 11 ? SYS.fire : SYS.shock), toneMapped: false, transparent: true, opacity: 0.95 })); m.raycast = function () {}; m.userData.keep = true; m.renderOrder = 7; ax.add(m); Q.ln.push(m); } SHK.push(Q);
    if (i) own.forEach(q => RENG.push(...q[0].children.slice(q[1])));
    /* Strömung durch den Einlauf und um das Triebwerk */
    const W = (x, r, a) => { const b = bendAt(x); return V(EX0 - x, ENG.y + r * Math.cos(a) - 0.0188 * b, sd * (ENG.z - 0.0108 * b) - sd * r * Math.sin(a)); }, see = () => (S.cut || S.ovr === 'inlet') && E.e[i].uns <= 0 && (E.fly ? E.M > 0.2 : E.e[i].rpm > 1200), rt = () => clamp(0.35 + E.M * 0.35, 0.35, 1.5);
    [0, PI, 0.75, PI - 0.75].forEach(a => { const O = o => Object.assign({ part: P_DUCT, v: 2.6, gap: 0.15, size: 0.0115, col: SYS.air, on: see, rate: rt }, o);
      flow([W(-4.2, 0.60, a), W(-1.2, 0.62, a), W(0, 0.69, a), W(1.0, 0.675, a), W(1.6, 0.67, a), W(2.8, 0.66, a), W(4.0, 0.58, a), W(5.5, 0.44, a)], O({}));
      flow([W(2.0, 0.71, a), W(3.4, 0.70, a), W(4.8, 0.66, a), W(5.15, 0.72, a), W(5.8, 0.77, a), W(8.6, 0.77, a), W(9.9, 0.74, a), W(11.6, 0.68, a), W(13.5, 0.66, a)], O({ col: '#a8e6ff', v: 2.2, size: 0.0095, on: () => see() && E.M > 1.4 }));
      flow(rline([W(1.9, 0.70, a), W(2.05, 0.80, a), W(2.4, 1.08, a), W(4.6, 1.28, a)], 0.15), O({ col: '#ffd08a', v: 2.4, on: () => (S.cut || S.ovr === 'inlet') && E.e[i].fwd > 0.3 && E.M > 0.2, rate: () => 0.5 + E.e[i].fwd }));
      flow(rline([W(7.6, 1.06, a), W(8.7, 0.98, a), W(9.2, 0.84, a), W(10.0, 0.76, a), W(11.6, 0.68, a)], 0.2), O({ col: '#a8e6ff', size: 0.0095, on: () => S.cut && E.fly && E.M < 1.2 })); });
    [0, PI, 1.1, PI - 1.1].forEach(a => flow(rline([W(0.4, 0.66, a), W(-0.2, 0.80, a), W(0.1, 1.1, a), W(2.4, 1.4, a)], 0.2), { part: P_DUCT, v: 3.4, gap: 0.10, size: 0.014, col: '#ff9a7a', on: () => E.e[i].uns > 0 }));
  }
})();
function outwardX(g) { const p = g.attributes.position, ix = g.index.array, a = V(0, 0, 0), b = V(0, 0, 0), c = V(0, 0, 0); a.fromBufferAttribute(p, ix[600]); b.fromBufferAttribute(p, ix[601]); c.fromBufferAttribute(p, ix[602]); const m = a.clone(); m.x = 0; if (b.sub(a).cross(c.sub(a)).dot(m) < 0) for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } g.computeVertexNormals(); return g; }
const _i1 = V(0, 0, 0);
/* Stab m zwischen zwei Punkten in der Schnittebene (x nach hinten, y nach oben) */
function lineTo(m, x0, y0, x1, y1, r) { _i1.set(x1 - x0, y1 - y0, 0); const L = _i1.length(); m.visible = L > 1e-3; m.scale.set(r, Math.max(L, 1e-3), r); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0); m.quaternion.setFromUnitVectors(_Y, _i1.normalize()); }
function setInlets(E) {
  for (let i = 0; i < 2; i++) {
    const e = E.e[i], Q = SHK[i]; SPIKE[i].position.x = e.spike * SPK.travel; FBY[i].forEach(p => { p.rotation.z = e.fwd * 16 * D2R; }); const bl = 1 - sstep(1.0, 1.25, E.M); BLOW[i].forEach(p => { p.rotation.z = (E.e[i].run ? bl : 0) * 17 * D2R; });
    const show = (S.ovr === 'inlet' || S.cut) && E.fly && E.M > 1.12, k = show ? [Math.round(E.M * 50), Math.round(e.spike * 60), e.uns > 0 ? 1 : 0].join() : '0'; if (k === Q.key) continue; Q.key = k; [Q.cone, Q.refl, Q.norm].forEach(m => { m.visible = show; }); Q.ln.forEach(m => { m.visible = false; }); if (!show) continue;
    const b = coneShock(E.M), tb = Math.tan(b), xt = -SPK.tip + e.spike * SPK.travel, st = inletState(E.M, e.uns), xl = xt + SPK.lip / tb, rv = p => surf((u, v) => { const n = p.length - 1, f = u * n, j = Math.min(n - 1, f | 0), t = f - j, x = lerp(p[j][0], p[j + 1][0], t), r = lerp(p[j][1], p[j + 1][1], t), a = v * TAU; return V(x, r * Math.cos(a), r * Math.sin(a)); }, (p.length - 1) * 2, 60, {}); let n = 0;
    const L = (x0, r0, x1, r1, w) => { [1, -1].forEach(s => { if (n < 12) lineTo(Q.ln[n++], x0, r0 * s, x1, r1 * s, w || 0.0085); }); }, set = (m, p) => { m.geometry.dispose(); m.geometry = rv(p); };
    const xe = Math.max(0.9, xl + 0.35), re = (xe - xt) * tb; set(Q.cone, [[xt, 0], [Math.min(xe, 1.2), Math.min(re, 1.25)]]); { const x1 = Math.min(xl <= 0 ? xl + 0.9 : 0.35, xt + 1.25 / tb); L(xt, 0, x1, (x1 - xt) * tb); }
    let xn; if (st === 'started') {                                                         // Zickzack zwischen Lippe und Kegel bis zur engsten Stelle
      const p = [[0.0, ductR(0)]]; let x = 0, up = false; const tp = 1.12; for (let j = 0; j < 3; j++) { let q = x; const g = up ? -1 : 1, r0 = p[p.length - 1][1]; for (; q < tp; q += 0.01) { const r = r0 - g * (q - x) * lerp(0.55, 0.9, j / 2); if (g > 0 ? r <= spikeR(q, e.spike) : r >= ductR(q)) break; } if (q >= tp) break; p.push([q, up ? ductR(q) : spikeR(q, e.spike)]); x = q; up = !up; }
      Q.refl.visible = p.length > 1; if (p.length > 1) { set(Q.refl, p); for (let j = 1; j < p.length; j++) L(p[j - 1][0], p[j - 1][1], p[j][0], p[j][1]); } xn = 1.32;
    } else { Q.refl.visible = false; xn = st === 'unstarted' ? -0.55 : -0.16; }
    const r0 = spikeR(xn, e.spike), r1 = xn < 0 ? 0.84 : ductR(xn); set(Q.norm, [[xn, r0], [xn + (xn < 0 ? 0.05 : 0), r1]]); [1, -1].forEach((s, j) => lineTo(Q.ln[12 + j], xn, r0 * s, xn, r1 * s, 0.012));
  }
}
