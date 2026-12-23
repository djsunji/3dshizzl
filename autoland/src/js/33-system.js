// Blick ins Flugzeug: durchscheinender A321neo mit den Teilen, die automatisch landen. Zwei Systeme nebeneinander (grün und blau): Antennen,
// Empfänger, Radiohöhenmesser, Autopilotrechner und der Weg zu Rudern, Bugrad und Triebwerken. Punkte wandern auf den Leitungen, solange
// das Teil arbeitet; ein ausgefallenes Teil wird rot, seine Leitung grau. Ort der Teile vereinfacht.
const GLM = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uD: { value: 0 } },
  vertexShader: 'varying vec3 vN; varying vec3 vP; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.0); vP = p.xyz; vN = normalMatrix * normal; gl_Position = projectionMatrix * p; }',
  fragmentShader: 'uniform float uD; varying vec3 vN; varying vec3 vP; void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(-vP))); gl_FragColor = vec4(mix(vec3(0.33, 0.46, 0.64), vec3(0.62, 0.78, 1.0), uD), 0.05 + 0.55 * pow(f, 2.2)); }' });
// Dunkle Bühne: die Landschaft bleibt nur angedeutet, die Leitungen leuchten
const NIGHTQ = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vU; void main(){ vU = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'varying vec2 vU; void main(){ float r = length(vU * vec2(0.8, 1.0)); gl_FragColor = vec4(mix(vec3(0.055, 0.115, 0.21), vec3(0.012, 0.025, 0.055), smoothstep(0.0, 1.2, r)), 0.9); }' })); NIGHTQ.renderOrder = 3.9; NIGHTQ.frustumCulled = false; NIGHTQ.raycast = () => {}; NIGHTQ.visible = false; scene.add(NIGHTQ);
themeHooks.push(d => { GLM.uniforms.uD.value = 1; });
let SYS = null; const SC = { 1: '#22c55e', 2: '#3f8cff', bad: '#ff2d4b', off: '#94a3b8' };
function buildSys() {
  const g = flatCopy(GLM); g.traverse(o => { if (o.isMesh) o.renderOrder = 4; }); const M_ = group(g); M_.scale.setScalar(0.001);
  const parts = {}, mk = (id, sy, X, y, z, l, h, b) => { const m = new T.Mesh(new T.BoxGeometry(l, h, b), new T.MeshStandardMaterial({ color: SC[sy], emissive: SC[sy], emissiveIntensity: 0.75, roughness: 0.4, transparent: true, fog: false })); m.position.copy(PW(X, y, z)); m.renderOrder = 5; M_.add(m); parts[id] = { m, sy, p: m.position }; };
  const D = E.DIM, hx = D.htp.x + 3.2, hy = D.htp.y + 0.4;
  for (const s of [1, 2]) { const z = s === 1 ? -0.55 : 0.55; mk('ant' + s, s, 0.75, 3.35 + (s === 1 ? 0.22 : -0.22), 0, 0.12, 0.16, 1.1); mk('ils' + s, s, 4.3, 2.75, z, 0.7, 0.42, 0.5); mk('fg' + s, s, 6.6, 2.75, z, 0.95, 0.62, 0.62); mk('ra' + s, s, s === 1 ? 29.2 : 31, 2.08, 0, 0.42, 0.12, 0.42); }
  const act = { elL: [hx, hy, -4.2], elR: [hx, hy, 4.2], rud: [D.fin.x + 4.2, D.fin.y + 3.2, 0], aiL: [24.6, 4.35, -14.6], aiR: [24.6, 4.35, 14.6], nws: [D.nlg.x, 0.75, 0], enL: [D.eng.x + 1.8, D.eng.y, -D.eng.z], enR: [D.eng.x + 1.8, D.eng.y, D.eng.z] };
  for (const k in act) mk(k, 1, ...act[k], 0.7, 0.42, 0.7);
  const L = { 1: flowTubes(3.2, 1.1), 2: flowTubes(3.2, 1.1) }, off = tubes(2); for (const l of [L[1], L[2], off]) { l.renderOrder = 6; M_.add(l); }
  const poly = (P, n) => { const o = []; for (let i = 1; i < P.length; i++) { const a = PW(...P[i - 1]), b = PW(...P[i]); for (let k = i === 1 ? 0 : 1; k <= n; k++) o.push(a.clone().lerp(b, k / n)); } return o; };
  // Wege [Teil am Anfang, Stützpunkte] je System; z-Versatz trennt die beiden
  const ways = s => { const z = s === 1 ? -0.55 : 0.55, e = z * 0.55, dy = s === 1 ? 0.1 : -0.1; return [['ant', [[0.8, 3.35 + (s === 1 ? 0.22 : -0.22), z * 0.6], [3.4, 2.9, z], [4, 2.75, z]], 'ils'], ['ils', [[4.6, 2.75, z], [6.2, 2.75, z]], 'ils'], ['ra', [[s === 1 ? 29.2 : 31, 2.15, 0], [s === 1 ? 29.2 : 31, 2.5 + dy, e], [8, 2.55 + dy, e], [7, 2.75, z]], 'ra'],
    ...['L', 'R'].map(q => { const m = q === 'L' ? -1 : 1; return ['fg', [[7, 2.95, z], [9, 3.5 + dy, e], [36, 3.8 + dy, e], [hx, hy, m * 0.6 + e * 0.2], [hx, hy + dy * 0.6, m * 4]], 'fg']; }), ['fg', [[36, 3.8 + dy, e], [D.fin.x + 2.6, D.fin.y + 0.4, e * 0.4], [D.fin.x + 4.1, D.fin.y + 3.1, e * 0.3]], 'fg'],
    ...['L', 'R'].map(q => { const m = q === 'L' ? -1 : 1; return ['fg', [[17, 3.55 + dy, e], [18.5 + dy * 2, 3.4 + dy, m * 2], [24.4 + dy * 2, 4.3 + dy, m * 14.3]], 'fg']; }), ['fg', [[6.4, 2.5, z], [5.6, 1.9, e], [5.1, 0.9, e * 0.4]], 'nws'], ...['L', 'R'].map(q => { const m = q === 'L' ? -1 : 1; return ['fg', [[14, 3.5 + dy, e], [15 + dy, 3.1 + dy, m * 2.4], [D.eng.x + 1.6, D.eng.y + 0.3 + dy, m * D.eng.z]], 'ath']; })]; };
  SYS = { g, parts, L, off, W: { 1: ways(1), 2: ways(2) }, poly, k: '' }; return SYS;
}
// Zustand der Teile zum gezeigten Zeitpunkt
function sysState() {
  const P = FL.P, o = FL.o, f = P.fault !== undefined && S.t >= P.fault ? o.f : 'none', two = o.arch === 'dual', bad = new Set(); if (f === 'ap1') bad.add('fg1'); if (f === 'aps') bad.add('fg1').add('fg2'); if (f === 'ra') bad.add('ra1'); if (f === 'loc' || f === 'gs' || f === 'bend') bad.add('ils1').add('ils2');
  const ga = S.ac.ga, fg = s => !bad.has('fg' + s) && (s === 1 || two) && !(ga && P.ga <= S.t), run = f === 'ap1' && o.arch === 'mono'; return { f, two, bad, fg, run, ath: f !== 'ath', nws: S.ac.ph === 'roll' && f !== 'roll', roll: f === 'roll' };
}
function drawSys(now) {
  const on = S.view === 'sys' && !S.quiz; NIGHTQ.visible = on; if (SYS) SYS.g.visible = on; if (!on) return; if (!SYS) buildSys(); setAtt(SYS.g, S.ac, 1); SYS.g.visible = true; const st = sysState(), a1 = st.fg(1) || st.run, act = a1 ? 1 : st.fg(2) ? 2 : 0;
  const k = JSON.stringify([st.f, st.two, [...st.bad], a1, st.fg(2), st.nws, act, S.ac.ph === 'flare', S.ac.ga]); if (k !== SYS.k) {
    SYS.k = k; const grey = []; for (const s of [1, 2]) { const L = []; if (s === 1 || st.two) for (const [from, pts, kind] of SYS.W[s]) { const src = from + s, dead = st.bad.has(src) || (from === 'fg' && !(s === 1 ? a1 : st.fg(2))) || (kind === 'ath' && !st.ath) || (kind === 'nws' && !st.nws); if (kind === 'nws' && !st.nws && !st.roll) continue; const p = SYS.poly(pts, 14); if (dead) grey.push({ p, c: kind === 'nws' && st.roll ? SC.bad : SC.off, a: 0.7, dash: Math.max(6, Math.round(p.length / 4)) }); else L.push({ p, c: st.run ? SC.bad : SC[s], a: from === 'fg' && s !== act ? 0.55 : 1, dash: Math.max(2, Math.round(pts.length * 1.6)) }); } tubeGeo(L, SYS.L[s].geometry); }
    tubeGeo(grey, SYS.off.geometry);
    for (const id in SYS.parts) { const p = SYS.parts[id], sy = /[12]$/.test(id) ? +id.slice(-1) : 0, b = st.bad.has(id), c = b ? SC.bad : sy ? SC[sy] : act ? SC[act] : SC.off; p.m.visible = sy !== 2 || st.two; if (id === 'nws' && !st.nws) { p.m.material.color.set(st.roll ? SC.bad : SC.off); p.m.material.emissive.set(st.roll ? SC.bad : SC.off); continue; } const cc = (id === 'enL' || id === 'enR') && !st.ath ? SC.bad : c; p.m.material.color.set(cc); p.m.material.emissive.set(cc); }
  }
  for (const s of [1, 2]) SYS.L[s].material.uniforms.uT.value = now / 1000;
}
const sysP = id => { const v = SYS.parts[id].p.clone(); return SYS.g.localToWorld(v.multiplyScalar(0.001)); };
