// Dinge: Flugzeuge (Cessna 172, DA42, ASK 21), Stromlinien und Schnittwand der Gebirgswelle, Luftpaket, Linien der Morning Glory und der Karte.
const linM = r => r.traverse(o => { if (o.isSprite) o.visible = false; if (o.isMesh) { o.castShadow = !o.userData.glas; o.receiveShadow = true; } for (const m of o.material ? [].concat(o.material) : []) { if (m._lin) continue; m._lin = 1; if (m.envMapIntensity !== undefined) m.envMapIntensity *= 0.55; } });
const ACG = group(scene); ACG.rotation.order = 'YZX'; let C2 = null, DA = null, GL = null, PROP = null, acK = '';
const bad = e => { console.error(e); fail('The aircraft could not be built. Please reload the page.'); };
function needAC(k) {
  if (k === 'c172' && !C2) try { C2 = makeC172(T); const r = C2.root; linM(r); const p = r.getObjectByName('propeller'); PROP = p ? p.children[0] : null; r.updateMatrixWorld(true); const b = new T.Box3().setFromObject(r), g = group(ACG); g.add(r); C2.g = g; r.position.y -= b.min.y; r.position.x -= (b.min.x + b.max.x) / 2 + 0.6; } catch (e) { bad(e); }
  if (k === 'da42' && !DA) try { DA = window.makeDA42(T); linM(DA.ROOT); DA.setGear(0, 0, 0); DA.ROOT.updateMatrixWorld(true); const b = new T.Box3().setFromObject(DA.ROOT); DA.g = group(ACG); DA.g.add(DA.ROOT); DA.ROOT.position.x -= (b.min.x + b.max.x) / 2; DA.ROOT.position.y -= 1.2; } catch (e) { bad(e); }
  if (k === 'ask' && !GL) try { const cs = new Set(), q = makeASK21({}); q.traverse(o => { if (o.userData.glas) return; let p = o; while (p) { if (p.userData && p.userData.J) return; p = p.parent; } for (const m of o.material ? [].concat(o.material) : []) if (!cs.has(m) && m.color && m.isMeshStandardMaterial && !m.userData.glas) { cs.add(m); m.color.convertSRGBToLinear(); } }); linM(q); GL = { g: group(ACG), root: q }; GL.g.add(q); } catch (e) { bad(e); }
  if (acK !== k) { acK = k; if (C2) C2.g.visible = k === 'c172'; if (DA) DA.g.visible = k === 'da42'; if (GL) GL.g.visible = k === 'ask'; }
}
let spinA = 0;

/* ---------- Pfeile und Farben ---------- */
const arrow = ([a, b], p, q, k) => { const d = V(q[0] - p[0], q[1] - p[1], q[2] - p[2]), l = d.length() || 1; d.multiplyScalar(1 / l); const h = Math.min(k, l * 0.45), c = V(camera.position.x - q[0], camera.position.y - q[1], camera.position.z - q[2]).cross(d).normalize().multiplyScalar(h * 0.55); a.set([p, q]); b.set([[q[0] - d.x * h + c.x, q[1] - d.y * h + c.y, q[2] - d.z * h + c.z], q, [q[0] - d.x * h - c.x, q[1] - d.y * h - c.y, q[2] - d.z * h - c.z]]); };
const mkArr = (c, px, hid) => [fatLine(2, c, px, hid), fatLine(3, c, px, hid)], showArr = (A, on) => { A[0].visible = A[1].visible = on; };
const cUp = rgb('#19c35a'), cDn = rgb('#ff3b4e'), cNo = rgb('#ffffff'), mixC = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const wCol = (w, m) => w > 0 ? mixC(cNo, cUp, smooth(w, 0.12 * m, 0.62 * m)) : mixC(cNo, cDn, smooth(-w, 0.12 * m, 0.62 * m));

/* ---------- Gebirgswelle: Feld als Bild, Stromlinien mit wandernden Punkten, Schnittwand, Höhenleiter ---------- */
let WV = null, wvK = '';
const SLZ = [1750, 2300, 3000, 3700, 4500, 5300, 6200, 7200, 8300, 9500, 10800, 12200], SLN = 181, SL = SLZ.map(() => fatLine(SLN, '#ffffff', 2.8, 0.10)), SLD = dots(SLZ.length * 16, 7), hf16 = T.DataUtils.toHalfFloat; SL.forEach(l => { l.material.uniforms.uO.value = 0.78; });
// Im Überflug bleiben Linsen- und Rotorwolke weg: sonst fliegt die DA42 minutenlang im Weiss
function setWave() {
  const xr = S.mode === 'xr', k = [S.kt, S.ang, S.air, S.wet, xr].join(); if (k === wvK) return; wvK = k; WV = GW.wave(S.kt, S.ang, S.air); const cl = GW.clouds(WV, S.wet);
  for (let i = 0; i < FW; i++) { const x = GW.X0 + i * GW.DX; let j = 0; for (let q = 0; q < FH; q++) { const y = lerp(FY0, FY1, q / (FH - 1)), n = GW.NX + 1, Y = m => GW.ZG + m * GW.DZ + WV.E[m * n + i]; while (j < GW.NZ - 1 && Y(j + 1) < y) j++; const a = Y(j), b = Y(j + 1), f = clamp((y - a) / Math.max(1, b - a), y < a ? -3 : 0, 1), z0 = GW.ZG + (j + f) * GW.DZ, o = 4 * (q * FW + i), w = lerp(GW.W(WV, i, j), GW.W(WV, i, j + 1), clamp(f, 0, 1));
    let tb = 0; for (const r of WV.rot) { const dx = (x - r.x) / 5200, dz = (y - 3300) / 1500; tb = Math.max(tb, r.k * Math.exp(-dx * dx - dz * dz) * 1.15); } { const dx = (x - WV.bx) / 9000, dz = (y - WV.bz) / 1700; tb = Math.max(tb, WV.brk * Math.exp(-dx * dx - dz * dz)); }
    fdat[o] = hf16(z0 / 1000); fdat[o + 1] = hf16(w); fdat[o + 2] = hf16(Math.min(1, tb)); fdat[o + 3] = hf16(clamp((y - sierraH(x, 0)) / 90, 0, 1)); } }
  FTEX.needsUpdate = true; const L = [cl.cap, cl.low, cl.high]; L.forEach((q, i) => VU.uL.value[i].set(q ? q[0] : 0, q ? q[1] : 1, q ? q[2] : 1, q && (i === 0 || S.air !== 'none') && WV.Uc * KT > 13 && !(xr && i === 1) ? 1 : 0)); [0, 1, 2].forEach(i => { const r = WV.rot[i]; VU.uRo.value[i].set(r ? r.x - 900 : 0, 4450, r && cl.rotor && !xr ? r.k * (S.wet === 'wet' ? 1.15 : 1) : 0, 0); });
  SL.forEach((l, i) => { const P = [], K = []; for (let m = 0; m < SLN; m++) { const x = lerp(-29000, 88000, m / (SLN - 1)), y = GW.line(WV, x, SLZ[i]), [w] = wAtLine(x, SLZ[i]); P.push([x, Math.max(y, GW.groundAt(x) + 90), 0]); K.push(wCol(w, 7)); } l.set(P, K); });
}
function wAtLine(x, z0) { const d = 200, u = WV.U[Math.min(GW.NZ, Math.round((z0 - GW.ZG) / GW.DZ))]; return [u * (GW.line(WV, x + d, z0) - GW.line(WV, x - d, z0)) / (2 * d), u]; }
function waveLines(on, adv) {
  const f = on && S.show === 'flow'; SL.forEach(l => { l.visible = f; }); SLD.visible = f; if (!f) return; const P = [], K = []; SLZ.forEach((z0, i) => { const u = WV.U[Math.min(GW.NZ, Math.round((z0 - GW.ZG) / GW.DZ))], sp = 117000 / 16; for (let k = 0; k < 16; k++) { const x = -29000 + ((k * sp + i * 2300 + adv * u) % 117000), y = Math.max(GW.line(WV, x, z0), GW.groundAt(x) + 90); P.push([x, y, 0]); K.push([0.05, 0.16, 0.36]); } }); SLD.set(P, K);
}
const wallM = new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide, uniforms: { tDp: dtex, uRes: ORES, uHid: { value: 0 }, tF: { value: FTEX }, uK: { value: 1 }, uTb: { value: 1 } }, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: OV_FS + `varying vec2 vU; uniform sampler2D tF; uniform float uK; uniform float uTb; void main(){ vec4 q = texture2D(tF, vU); float w = q.g, a = smoothstep(0.6, 7.0, abs(w)) * 0.62 * uK, tb = smoothstep(0.12, 0.75, q.b) * uTb; vec3 c = w > 0.0 ? vec3(0.07, 0.72, 0.30) : vec3(0.92, 0.18, 0.26); float b = smoothstep(0.35, 0.5, abs(fract(abs(w) / 2.0) - 0.5)) * 0.14 * step(1.0, abs(w)) * uK; a += b;
  float h = 0.42 + 0.58 * smoothstep(0.30, 0.42, abs(fract((vU.x * 120.0 + vU.y * 13.0) * 0.9) - 0.5)); c = mix(c, vec3(1.0, 0.62, 0.05), tb * 0.95); a = max(a, tb * 0.62 * h); gl_FragColor = vec4(c, a * q.a * vis()); }` });
const WALL = mesh(new T.PlaneGeometry(120000, FY1 - FY0), wallM, null, [30000, (FY0 + FY1) / 2, 0]); over(WALL); WALL.renderOrder = 8; WALL.frustumCulled = false; scene.add(WALL);
// Schnittfläche des Geländes unter der Schnittwand
const CURT = (() => { const n = 700, P = [], I = []; for (let i = 0; i <= n; i++) { const x = lerp(-99000, 123000, i / n); P.push(x, sierraH(x, 0), 0, x, -30000, 0); if (i) { const o = 2 * i; I.push(o - 2, o - 1, o, o - 1, o + 1, o); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); const o = mesh(g, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: SKU, vertexShader: 'varying vec3 vW; void main(){ vW = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: SKY_GLSL + NOISE_GLSL + 'varying vec3 vW; void main(){ float n = fb(vec2(vW.x / 2600.0, vW.y / 420.0)); vec3 c = mix(vec3(0.17, 0.125, 0.09), vec3(0.29, 0.22, 0.16), n) * (0.35 + 0.65 * smoothstep(-7000.0, 3000.0, vW.y)); gl_FragColor = vec4(mix(c, fogTo(c, vW), smoothstep(-3000.0, 2500.0, vW.y)), 1.0); }' }), SIERRA); o.frustumCulled = false; o.visible = false; return o; })();
const LAD = [10000, 20000, 30000, 40000].map(ft => ({ ft, l: fatLine(2, '#ffffff', 1.3, 0.0) })); LAD.forEach(q => { q.l.set([[-29500, q.ft / FT, 0], [88000, q.ft / FT, 0]]); q.l.material.uniforms.uO.value = 0.42; });
// Rotor: zwei geschlossene Bahnen mit Punkten
const RTL = [0, 1].map(() => [fatLine(61, '#ffb020', 4, 0.35), fatLine(61, '#ffb020', 2.6, 0.35)]), RTD = dots(16, 9);
function rotorDraw(on, t) { const L = WV ? WV.rot : []; const D = []; RTL.forEach((q, i) => { const r = L[i], v = on && r && r.k > 0.12; q.forEach((l, n) => { l.visible = !!v; if (!v) return; const P = [], f = n ? 0.5 : 1; for (let m = 0; m <= 60; m++) { const a = m / 60 * TAU; P.push([r.x + Math.cos(a) * 3000 * f, 3150 + Math.sin(a) * 950 * f, 0]); } l.set(P); for (let m = 0; m < 4; m++) { const a = -t * 0.5 / f + m / 4 * TAU; D.push([r.x + Math.cos(a) * 3000 * f, 3150 + Math.sin(a) * 950 * f, 0]); } }); }); RTD.visible = D.length > 0; if (D.length) RTD.set(D, D.map(() => rgb('#c85a00'))); }
const WINDA = mkArr(C.blue, 7, 0.5);

/* ---------- Luftpaket: gläserner Ballen in geschichteter Luft ---------- */
const PAR = group(scene), PM = new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, roughness: 0.08, metalness: 0, depthWrite: false, envMapIntensity: 1.4 }), PSH = mesh(new T.IcosahedronGeometry(1, 5), PM, PAR);
const OSX = 5000, OSY = 2000, LAYL = Array.from({ length: 12 }, () => fatLine(2, '#ffffff', 1.6, 0.4)), PTH = fatLine(400, '#ffffff', 5, 0.6), PEQ = fatLine(2, C.amber, 3, 0.6), PFA = mkArr(C.red, 7, 0.9);
const parX = t => OSX + S.w0 / KT * t;
const osF = () => 15500, osX = () => Math.max(OSX + 6000, parX(S.t) - 3500);
const osW = () => S.w0 ? S.w0 / KT * GW.OST + 2500 : 3600;
function parcelDraw(on) {
  PAR.visible = on; LAYL.forEach(l => { l.visible = on; }); PTH.visible = on && S.w0 > 0; PEQ.visible = on; if (!on) { showArr(PFA, false); return; }
  const p = GW.parcel(S.t, S.lap), x = S.w0 ? parX(S.t) : OSX, y = OSY + p.y, w = osW(), x0 = S.w0 ? OSX - 1200 : OSX - 1400, r = S.w0 ? 380 : 190; LAYL.forEach((l, i) => { const h = OSY + (i - 3) * 400; l.set([[x0, h, 0], [x0 + w, h, 0]]); l.material.uniforms.uO.value = 0.55; }); PEQ.set([[x0, OSY, 0], [x0 + w, OSY, 0]]);
  PAR.position.set(x, y, 0); PSH.scale.set(r * (1 + p.y / 9000), r * (1 + p.y / 9000), r * (1 + p.y / 9000)); PM.color.set(p.dT > 0.15 ? '#ff6a4d' : p.dT < -0.15 ? '#4c9dff' : '#ffffff').convertSRGBToLinear();
  const P = [], K = []; for (let i = 0; i < 400; i++) { const t = S.t * i / 399, q = GW.parcel(t, S.lap); P.push([S.w0 ? parX(t) : OSX + 700 + t * 1.3, OSY + q.y, 0]); K.push(q.dT > 0.15 ? rgb('#ff6a4d') : q.dT < -0.15 ? rgb('#4c9dff') : cNo); } PTH.set(P, K);
  const F = clamp(p.dT * 95, -900, 900), up = S.t < 58; showArr(PFA, up || Math.abs(F) > 90); const c = up ? C.amber : F > 0 ? C.red : C.blue; PFA.forEach(l => l.material.uniforms.uC.value.set(c)); arrow(PFA, [x, y, 0], [x, y + (up ? 700 : Math.sign(F) * (r * 1.9 + Math.abs(F))), 0], 150);
}

/* ---------- Morning Glory: Luft im Schnitt ---------- */
const MZ = [60, 180, 340, 520, 760, 1050, 1450, 2000, 2700], ML1 = MZ.map((z, i) => fatLine(260, i === 4 ? '#ffc233' : '#ffffff', i === 4 ? 4.5 : 2.8, 0.2)), MDT = dots(MZ.length * 26, 7), GWND = mkArr(C.blue, 7, 0.7), GPS = mkArr(C.mag, 6, 0.7);
function gloryLines(on, cx) {
  ML1.forEach(l => { l.visible = on; }); MDT.visible = on; if (!on) return; const a = cx - 25000, b = cx + 16000, D = [], K = [];
  MZ.forEach((z0, i) => { const P = [], C1 = []; for (let m = 0; m < 260; m++) { const x = lerp(a, b, m / 259), q = GW.glory(x - cx, z0, S.inv); P.push([x, z0 + q.e * GW.vert(z0), 0]); C1.push(i === 4 ? cNo : wCol(q.w, 3.6)); } ML1[i].set(P, C1); for (let m = 0; m < 26; m++) { const x = Math.floor(a / 1600) * 1600 + m * 1600 + i * 170, q = GW.glory(x - cx, z0, S.inv); D.push([x, z0 + q.e * GW.vert(z0), 0]); K.push([0.05, 0.16, 0.36]); } }); MDT.set(D, K);
}

/* ---------- Karte: Seewinde, Linie der Morning Glory, Burketown ---------- */
const ORW = fatLine(41, '#35c3ff', 6, 1), ORL = fatLine(41, '#ff9a3c', 6, 1), ORB = [0, 1, 2].map(i => fatLine(41, '#ffffff', [7, 5, 3.5][i], 1)), ORS = dots(1, 16), ORA2 = [0, 1, 2, 3, 4, 5].map(() => mkArr('#ffffff', 5, 1));
function mapDraw(on) {
  [ORW, ORL, ...ORB, ORS].forEach(l => { l.visible = on; }); ORA2.forEach(a => showArr(a, false)); if (!on) return; const h = S.t, q = GW.breeze(h), y = 9000; ORW.visible = ORL.visible = q.k > 0.02; ORW.material.uniforms.uO.value = ORL.material.uniforms.uO.value = q.k; ORW.set(q.w.map(p => [p[0], y, p[1]])); ORL.set(q.e.map(p => [p[0], y, p[1]]));
  if (q.k > 0.3) [8, 20, 32].forEach((i, n) => { const a = q.w[i], b = q.e[i]; showArr(ORA2[n], true); showArr(ORA2[n + 3], true); arrow(ORA2[n], [a[0] - 62000, y, a[1]], [a[0] - 12000, y, a[1]], 22000); arrow(ORA2[n + 3], [b[0] + 78000, y, b[1]], [b[0] + 12000, y, b[1]], 22000); });
  ORB.forEach((l, i) => { const o = GW.breeze(h - i * 10000 * 1.0 / GW.MC / 3600 * 1.6).b; l.visible = o.length > 0; if (o.length) l.set(o.map(p => [p[0], y, p[1]])); }); if (h > GW.MEET + 0.8) { const o = q.b, a = o[24], b = GW.breeze(h + 0.9).b[24]; showArr(ORA2[0], true); arrow(ORA2[0], [a[0], y, a[1]], [a[0] + (b[0] - a[0]) * 1.9, y, a[1] + (b[1] - a[1]) * 1.9], 24000); }
  ORS.set([[GW.BKT[0], y, GW.BKT[1]]], [rgb('#d6246e')]);
}

/* ---------- Flugwege ---------- */
const TRK = fatLine(700, '#ffffff', 4, 0.45), GSL = fatLine(2, '#ffffff', 2.4, 0.3), ACD = dots(1, 15), WA = mkArr(C.red, 7, 0.9);
