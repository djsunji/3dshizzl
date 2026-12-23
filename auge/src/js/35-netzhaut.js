// Ein Stück Netzhaut unter dem Mikroskop: 50 × 50 µm mit der echten Zahl Zapfen und Stäbchen an dieser Stelle (Curcio u. a. 1990).
// Das Licht kommt von oben. 1 µm = 0,08 Einheiten; die Länge der Zellen ist gekürzt.
const RETG = group(scene); RETG.visible = false;
const UM = 0.08, FLD = 50, RH = FLD * UM / 2, NMAX = 640;
const CLR = { rod: lin('#8d4dff'), rodB: lin('#d9d3e6'), L: lin('#ff5a4a'), M: lin('#38c96a'), S: lin('#3f8cff') };
const PATCH = (function () {
  const cyl = (r0, r1, h, y) => { const g = new T.CylinderGeometry(r1, r0, h, 10, 1); g.translate(0, y, 0); return g; }, join = L => { const o = new T.BufferGeometry(); let n = 0; const G = L.map(g => g.toNonIndexed()); for (const g of G) n += g.attributes.position.count; for (const k of ['position', 'normal']) { const a = new Float32Array(n * 3); let i = 0; for (const g of G) { a.set(g.attributes[k].array, i); i += g.attributes[k].array.length; } o.setAttribute(k, new T.BufferAttribute(a, 3)); } return o; };
  // Aussenglied (unten, mit Farbstoff) und Innenglied (oben) getrennt, damit nur der Farbstoff leuchtet
  const rodO = cyl(0.42, 0.42, 1.0, 0.5), rodI = join([cyl(0.36, 0.44, 0.75, 1.42), cyl(0.12, 0.12, 0.5, 2.0), new T.SphereGeometry(0.42, 10, 8).translate(0, 2.35, 0)]);
  const conO = cyl(0.16, 0.42, 0.7, 0.62), conI = join([cyl(0.5, 0.5, 0.7, 1.36), cyl(0.16, 0.16, 0.45, 1.95), new T.SphereGeometry(0.46, 12, 8).translate(0, 2.35, 0)]);
  const mt = o => new T.MeshPhysicalMaterial(Object.assign({ color: 0xffffff, roughness: 0.35, clearcoat: 0.5, clearcoatRoughness: 0.3 }, o));
  const mk = (g, m) => { const q = new T.InstancedMesh(g, m, NMAX); q.count = 0; q.frustumCulled = false; q.setColorAt(0, new T.Color()); RETG.add(q); return q; };
  const glowM = () => { const m = mt({}); m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * max(max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)) - 1.0, 0.0) * 1.2; diffuseColor.rgb = min(diffuseColor.rgb, vec3(1.0));'); }; return m; };
  const I = { rO: mk(rodO, glowM()), rI: mk(rodI, mt({})), cO: mk(conO, glowM()), cI: mk(conI, mt({})) }, D = new T.Object3D(); let cells = [], key = '', nR = 0, nC = 0;
  function build(ecc) {
    const e = Math.round(ecc * 10) / 10, k = String(e); if (k === key) return; key = k; const A = FLD * FLD / 1e6 * 1000, c = R.cones(e) * A, r = R.rods(e) * A; nC = Math.round(c); nR = Math.round(r); cells = []; const q = rng(77 + Math.round(e * 10));
    const n = nC + nR; if (n) { // Reihen versetzt, etwas gestört, dann mischen: jede Zelle bekommt ihren Platz
      const a = FLD / Math.sqrt(n / 0.86), P = []; for (let j = 0; j * a * 0.866 < FLD; j++) for (let i = 0; i * a < FLD + a; i++) P.push([(i + (j % 2) / 2) * a, (j + 0.5) * a * 0.866]); const S0 = P.filter(p => p[0] < FLD); for (let i = S0.length - 1; i > 0; i--) { const j = Math.floor(q() * (i + 1)); [S0[i], S0[j]] = [S0[j], S0[i]]; }
      const coneR = Math.min(4.2, Math.max(1.15, a * 0.5, 1.2 + Math.abs(e) * 0.14)), taken = [], put = (p, cone) => { cells.push({ x: (p[0] - FLD / 2 + (q() - 0.5) * a * 0.18) * UM, z: (p[1] - FLD / 2 + (q() - 0.5) * a * 0.18) * UM, cone, t: cone ? (q() < 0.06 ? 'S' : q() < 0.64 ? 'L' : 'M') : 'rod', h: q(), a }); };
      let u = 0; for (const p of S0) { if (u >= nC) { put(p, false); continue; } if (nR && taken.some(z => Math.hypot(z[0] - p[0], z[1] - p[1]) < coneR * 1.7)) { put(p, false); continue; } taken.push(p); u++; put(p, true); }
      let rr = 0; cells = cells.filter(c => c.cone || (rr++ < nR && !taken.some(z => Math.hypot((z[0] - FLD / 2) * UM - c.x, (z[1] - FLD / 2) * UM - c.z) < coneR * 0.95 * UM))); cells.forEach(c => c.r = c.cone ? (nR ? coneR : a * 0.5) : Math.min(1.1, a * 0.48));
    }
    let i = 0, j = 0; for (const c of cells) { const s = c.r * UM / 0.5; D.position.set(c.x, 0, c.z); D.scale.set(s, 1, s); D.rotation.y = c.h * 6; D.updateMatrix(); if (c.cone) { c.i = i; I.cO.setMatrixAt(i, D.matrix); I.cI.setMatrixAt(i++, D.matrix); } else { c.i = j; I.rO.setMatrixAt(j, D.matrix); I.rI.setMatrixAt(j++, D.matrix); } }
    I.cO.count = I.cI.count = Math.min(NMAX, i); I.rO.count = I.rI.count = Math.min(NMAX, j); const w = lin('#f0e6ea'), wc = new T.Color(); for (const c of cells) { wc.copy(w).lerp(CLR[c.t], c.cone ? 0.5 : 0.34).multiplyScalar(0.85 + 0.15 * c.h); (c.cone ? I.cI : I.rI).setColorAt(c.i, wc); } for (const m of Object.values(I)) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  }
  // Signale: Zapfen melden ab der Zapfenschwelle, Stäbchen bei schwachem Licht; bei hellem Licht sind sie ausgebleicht
  const col = new T.Color(); function light(logL, time) {
    const cS = smooth(logL, R.coneThr(0) - 0.4, 1.5), rS = smooth(logL, R.rodThr(0), -2.2) * (1 - smooth(logL, 0.6, 2)), bl = smooth(logL, 0.3, 2.2);
    for (const c of cells) { const f = Math.pow(0.5 + 0.5 * Math.sin(time * (3.4 + 2.5 * c.h) + c.h * 40), 6), a = c.cone ? cS : rS; col.copy(CLR[c.t]); if (!c.cone) col.lerp(CLR.rodB, bl * 0.85); col.multiplyScalar(0.55 + 0.12 * c.h + a * f * 2.6); (c.cone ? I.cO : I.rO).setColorAt(c.i, col); } if (I.cO.instanceColor) I.cO.instanceColor.needsUpdate = true; if (I.rO.instanceColor) I.rO.instanceColor.needsUpdate = true; return { cS, rS };
  }
  return { build, light, get nC() { return nC; }, get nR() { return nR; } };
})();
// Boden (Pigmentschicht), Glasplatte oben (Nervenfasern), Rahmen
mesh(new T.BoxGeometry(RH * 2 + 0.1, 0.22, RH * 2 + 0.1), new T.MeshPhysicalMaterial({ color: lin('#4a2418'), roughness: 0.6 }), RETG, [0, -0.12, 0]);
{ const K = canvasTex(256, 256), g = K.g, r = rng(4); g.clearRect(0, 0, 256, 256); for (let i = 0; i < 46; i++) { g.strokeStyle = `rgba(255,214,150,${0.25 + r() * 0.4})`; g.lineWidth = 1 + r() * 2.4; const y = r() * 256; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(80, y + (r() - 0.5) * 30, 170, y + (r() - 0.5) * 30, 256, y + (r() - 0.5) * 20); g.stroke(); } const m = mesh(new T.PlaneGeometry(RH * 2, RH * 2), new T.MeshBasicMaterial({ map: K.t, transparent: true, opacity: 0.35, depthWrite: false, side: T.DoubleSide }), RETG, [0, 2.95, 0], [-Math.PI / 2, 0, 0]); m.renderOrder = 4; }
const NERVEH = (function () { const g = group(RETG); g.visible = false; const n = 150, im = new T.InstancedMesh(new T.CylinderGeometry(0.11, 0.11, 3.0, 8), new T.MeshPhysicalMaterial({ color: lin('#f3d58c'), roughness: 0.5 }), n), D = new T.Object3D(), r = rng(9); for (let i = 0; i < n; i++) { const a = i * 2.39996, d = Math.sqrt((i + 0.5) / n) * RH * 1.02; D.position.set(Math.cos(a) * d, 1.4 + (r() - 0.5) * 0.25, Math.sin(a) * d); D.updateMatrix(); im.setMatrixAt(i, D.matrix); } g.add(im); return g; })();
// Lichtteilchen: fallen von oben ein, ihre Zahl folgt der Helligkeit
const PHO = (function () {
  const N = 170, geo = new T.CylinderGeometry(0.012, 0.012, 0.34, 6), m = new T.InstancedMesh(geo, new T.MeshBasicMaterial({ color: lin('#ffe98a'), toneMapped: false, transparent: true, opacity: 0.9 }), N), D = new T.Object3D(), r = rng(31), A = [...Array(N)].map(() => [(r() - 0.5) * 2 * RH, (r() - 0.5) * 2 * RH, r(), 0.8 + r() * 0.5]); m.frustumCulled = false; RETG.add(m);
  return { step(t, logL) { const n = Math.round(clamp((logL + 4.6) / 8, 0.02, 1) ** 1.6 * N); m.count = n; for (let i = 0; i < n; i++) { const [x, z, u, v] = A[i], q = (u + t * 0.55 * v) % 1; D.position.set(x, 5.4 - q * 4.6, z); D.scale.setScalar(q > 0.92 ? (1 - q) / 0.08 + 0.01 : 1); D.updateMatrix(); m.setMatrixAt(i, D.matrix); } m.instanceMatrix.needsUpdate = true; } };
})();
let rtS = { cS: 0, rS: 0 };
function placeRet(time) { const b = R.inBlind(S.ecc); NERVEH.visible = b; PATCH.build(S.ecc); rtS = PATCH.light(S.retL, time); PHO.step(time, S.retL); }
