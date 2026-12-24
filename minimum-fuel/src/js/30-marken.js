// Was auf der Karte steht: Reichweite mit Endreserve (ausserhalb wird die Karte dunkel), Weg, Warteschleife und an jedem Platz eine Glassäule mit dem
// Treibstoff, der dort bei der Landung bliebe. Untere Hälfte der Säule: Endreserve (30 Minuten).
const ROUTE = tubes(2.4), PAST = tubes(3.4), HOLDL = tubes(2.4), DROPL = tubes(1.4), RINGL = tubes(3), LINKS = tubes(2.2); [ROUTE, HOLDL, RINGL, LINKS, PAST, DROPL].forEach((m, i) => { m.renderOrder = 9 + i; scene.add(m); });
const fill = (m, L) => { m.visible = L.length > 0; if (L.length) tubeGeo(L, m.geometry); };
const yMin = (p, ft) => Math.max(Y(ft), hY(p.x, p.z) + 0.25), P3 = p => V(p.x, yMin(p, p.ft), p.z);

/* ---------- Reichweite ---------- */
// Mittelpunkt: in der Schleife das Fix, sonst das Flugzeug. Radius: so weit, dass bei der Landung genau die Endreserve bleibt
const RG = { x: 0, z: 0, r: 0, on: false };
function reach() {
  const n = S.w === 'N', q = X.q, c = S.game || q.k === 'hold' ? n ? q.f : FIX : X, sp = n ? SPN : SPA, fx = n ? FIXN : FIXA, inb = !n && !S.game && q.k === 'in' ? -S.t : 0;
  RG.x = inb ? FIX.x : c.x; RG.z = inb ? FIX.z : c.z; RG.r = Math.max(0, (X.fob - inb - FRF - fx) * sp * NM); RG.on = !X.done && !(q.k === 'app' || q.k === 'div') && !(n && S.t > hm(20, 47)) && S.view !== 'chase' && !S.quiz; reachU.uR.value.set(RG.x, RG.z, RG.r, RG.on ? 1 : 0);
}
let rk = '';
function drawReach() { const k = [RG.on, RG.x, RG.z, RG.r.toFixed(1), S.w].join(); if (k === rk) return; rk = k; if (!RG.on || RG.r < 1) { RINGL.visible = false; return; } const o = []; for (let i = 0; i < 160; i++) { const a = i / 160 * TAU, x = RG.x + Math.cos(a) * RG.r, z = RG.z + Math.sin(a) * RG.r; o.push(V(x, Math.max(hY(x, z), hY(x + 1, z), hY(x, z + 1)) + 0.5, z)); } fill(RINGL, [{ p: o, c: COL.ok, a: 0.95, closed: true }]); }

/* ---------- Wege ---------- */
let ptK = '', psK = '';
function drawPath() {
  const P = plan(), n = S.w === 'N', k = n ? 'N' : PKEY.map(q => S[q]).join() + S.game; if (k !== ptK) {
    ptK = k; psK = ''; const L = [], H = []; if (S.game) H.push(...['x'].map(() => ({ p: [...Array(72)].map((_, i) => { const q = track(FIX, HCRS, HLEG, HR, i / 72); return V(q.x, Y(HFT), q.z); }), c: '#ffffff', a: 0.95, closed: true })));
    else for (const q of P.L) { if (q.k === 'hold') H.push({ p: [...Array(72)].map((_, i) => { const w = n ? track(q.f, q.crs, q.leg, q.r, i / 72) : track(FIX, HCRS, HLEG * q.s, HR * q.s, i / 72); return V(w.x, Y(n ? q.ft[1] : HFT), w.z); }), c: '#ffffff', a: 0.95, closed: true }); else { const c = []; for (let i = 0; i <= 90; i++) c.push(P3(along(q.c, i / 90))); L.push({ p: c, c: '#ffffff', a: 0.6, dash: Math.max(8, Math.round(q.c.L / (n ? 9 : 3.4))) }); } }
    fill(ROUTE, n ? [] : L); fill(HOLDL, H);
  }
  const s = S.game ? 'g' : (S.t / (n ? 0.25 : 0.1) | 0) + k; if (s !== psK) { psK = s; const o = []; if (!S.game) for (let t = P.t0; t < Math.min(S.t, P.land); t += n ? 0.15 : 0.12) o.push(P3(P.pos(t))); o.push(ACP.clone()); fill(PAST, o.length > 1 ? [{ p: o, c: '#ffe14d', a: 0.95 }] : []); }
  fill(DROPL, S.view === 'chase' ? [] : [{ p: seg(ACP.clone(), V(X.x, hY(X.x, X.z), X.z), 2), c: '#ffffff', a: 0.7 }]);
}

/* ---------- Glassäulen an den Plätzen ---------- */
const colU = () => ({ uL: { value: 0 }, uOff: { value: 0 }, uT: { value: 0 } });
const colFS = `uniform float uL, uOff, uT; varying vec3 vP, vN, vE;
void main(){ float y = vP.y, w = 0.012 * sin(vP.x * 9.0 + uT * 2.0) * step(0.02, uL); if (y > uL + w) discard; vec3 c = y < 0.5 ? vec3(0.98, 0.66, 0.14) : vec3(0.22, 0.83, 0.48); if (uL < 0.5) c = vec3(1.0, 0.27, 0.32); if (uOff > 0.5) c = vec3(0.55, 0.6, 0.67);
 float f = abs(dot(normalize(vN), normalize(vE))); c *= 0.72 + 0.34 * f; c = mix(c, vec3(1.0), 0.45 * smoothstep(0.03, 0.0, uL + w - y)); gl_FragColor = vec4(c, 1.0); }`;
const colGlass = new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.24, roughness: 0.05, envMapIntensity: 1.6, depthWrite: false }), colRim = new T.MeshBasicMaterial({ color: '#ffffff' }), colBase = mStd('#26364e', { roughness: 0.5 });
const COLS = {}; for (const [w, ports] of [['A', PA], ['N', PN]]) for (const k in ports) {
  const g = group(scene, [ports[k].x, 0, ports[k].z]), u = colU(), r = 0.13; mesh(new T.CylinderGeometry(r, r, 1, 40, 1).translate(0, 0.5, 0), new T.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec3 vP, vN, vE; void main(){ vP = position; vec4 m = modelViewMatrix * vec4(position, 1.0); vE = -m.xyz; vN = normalMatrix * normal; gl_Position = projectionMatrix * m; }', fragmentShader: colFS, side: T.DoubleSide }), g);
  const gl = mesh(new T.CylinderGeometry(r * 1.16, r * 1.16, 1.03, 40, 1, true).translate(0, 0.51, 0), colGlass, g); gl.renderOrder = 20; mesh(new T.CylinderGeometry(r * 1.6, r * 1.75, 0.05, 40).translate(0, -0.02, 0), colBase, g); mesh(new T.TorusGeometry(r * 1.17, 0.012, 8, 48).rotateX(Math.PI / 2), colRim, g, [0, 1.025, 0]); mesh(new T.TorusGeometry(r * 1.22, 0.02, 8, 48).rotateX(Math.PI / 2), colRim, g, [0, 0.5, 0]);
  const o = COLS[k] = { w, g, u, L: 0, h: 1, l: null }; o.l = label(ports[k].n, '', AC[k], () => V(g.position.x, g.position.y + o.h * 1.1, g.position.z), () => g.visible, 0); o.l.d.classList.add('port');
}
function drawCols(dt) {
  for (const k in COLS) {
    const o = COLS[k], r = X.R.find(q => q.k === k); o.g.visible = !!r && o.w === S.w && S.view !== 'chase' && !(S.quiz && S.quiz.type !== 'ava' && !QZ.answered); if (!r) continue;
    o.g.position.y = hY(r.x, r.z) + 0.1; const px = (phone() ? 74 : 112) * clamp(stage.clientHeight / 700, 0.7, 1.5); o.h = camera.position.distanceTo(o.g.position) * PX.k * px; o.g.scale.setScalar(o.h);
    const L = r.shut ? 0.06 : clamp(r.left / 60, 0, 1); o.L += (L - o.L) * (dt ? Math.min(1, dt * 5) : 1); o.u.uL.value = o.L; o.u.uOff.value = r.shut ? 1 : 0; o.u.uT.value = spinA * 0.4;
    setLabel(o.l, r.n, r.shut ? 'closed' : r.left <= 0 ? 'out of reach' : amt(r.left)); const c = r.shut ? 'off' : r.ok ? 'ok' : 'may'; if (o.c !== c) { o.c = c; o.l.d.style.setProperty('--c', COL[c]); }
  }
}
