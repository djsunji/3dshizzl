// Lufträume und Hilfslinien: U-space-Luftraum, Kontrollzone, 5 km um die Piste, geografische Zonen, bewilligte Volumen in Raum und Zeit,
// 120-m-Linie, Gleitweg, Abstandsringe, C2-Verbindung und geplante Wege. zonen() baut sie neu, sobald Szene oder Schalter wechseln.
const K = { us: '#12b5cb', ctr: '#7c5cff', near: '#f08c00', geo: '#ff6b2c', a: '#2f7bff', b: '#d6246e', bad: '#f0283c', ok: '#1fb45a', lim: '#ffb300', gp: '#ffffff' };
const HILF = group(scene), ZL = { over: tubes(2.8), dash: tubes(3.2) }; ZL.over.renderOrder = ZL.dash.renderOrder = 6; scene.add(ZL.over, ZL.dash); ZL.over.raycast = ZL.dash.raycast = () => {};
const LIVE = { link: tubes(2.2), trail: tubes(2.2) }; LIVE.link.renderOrder = LIVE.trail.renderOrder = 6; scene.add(LIVE.link, LIVE.trail); LIVE.link.raycast = LIVE.trail.raycast = () => {};
const mZ = (c, o, wand) => { const m = new T.ShaderMaterial({ uniforms: { uC: { value: new T.Color(c) }, uO: { value: o }, uW: { value: wand ? 1 : 0 } }, transparent: true, depthWrite: false, side: T.DoubleSide,
  vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform vec3 uC; uniform float uO; uniform float uW; varying vec2 vU; void main(){ gl_FragColor = vec4(uC, uO * mix(1.0, 0.12 + 0.88 * pow(1.0 - vU.y, 1.6), uW)); }' }); return m; };
// Wand über einer Linie: P = [[x, z] …], y0(x, z), Höhe
function wand(P, y0, h, c, o, voll) {
  const p = [], u = [], ix = []; P.forEach(([x, z], i) => { const y = y0(x, z), q = typeof h === 'function' ? h(x, z) : h; p.push(x, y, z, x, y + q, z); u.push(0, 0, 0, 1); if (i) { const k = i * 2; ix.push(k - 2, k, k - 1, k - 1, k, k + 1); } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setIndex(ix); const m = mesh(g, mZ(c, o, !voll), HILF); m.renderOrder = 3; m.raycast = () => {}; return m;
}
const dicht = (P, d) => { const o = []; for (let i = 0; i < P.length - 1; i++) { const [a, b] = [P[i], P[i + 1]], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / d)); for (let k = 0; k < n; k++) o.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)]); } o.push(P[P.length - 1]); return o; };
const recht = b => [[b.x0, b.z0], [b.x1, b.z0], [b.x1, b.z1], [b.x0, b.z1], [b.x0, b.z0]], ring = (x, z, r, n) => [...Array((n || 72) + 1)].map((_, i) => [x + Math.cos(i / (n || 72) * TAU) * r, z + Math.sin(i / (n || 72) * TAU) * r]);
const NAH = (() => { const o = [], z = RW.z, r = 5000; for (let i = 0; i <= 40; i++) { const a = -PI / 2 + i / 40 * PI; o.push([RW.x1 + Math.cos(a) * r, z + Math.sin(a) * r]); } for (let i = 0; i <= 40; i++) { const a = PI / 2 + i / 40 * PI; o.push([RW.x0 + Math.cos(a) * r, z + Math.sin(a) * r]); } o.push(o[0]); return dicht(o, 200); })();
let Q3 = [], QD = []; const lin3 = (P, y, c, o) => (o && o.dash ? QD : Q3).push(Object.assign({ p: P.map(([x, z]) => V(x, typeof y === 'function' ? y(x, z) : y, z)), c }, o)), g0 = d => (x, z) => hAt(x, z) + d;
function quader(b, h0, h1, c, o, line) { const m = mesh(new T.BoxGeometry(b.x1 - b.x0, h1 - h0, b.z1 - b.z0), mZ(c, o), HILF, [(b.x0 + b.x1) / 2, (h0 + h1) / 2, (b.z0 + b.z1) / 2]); m.renderOrder = 3; m.raycast = () => {}; for (const y of [h0 + 1, h1]) lin3(recht(b), y, c, { a: line || 0.9 }); for (const [x, z] of recht(b).slice(0, 4)) Q3.push({ p: [V(x, h0, z), V(x, h1, z)], c, a: line || 0.9 }); return m; }
function zyl(x, z, r, h, c, o, y0) { const y = y0 === undefined ? hAt(x, z) : y0, g = new T.CylinderGeometry(r, r, h, 72, 1, true), m = mesh(g, mZ(c, o, true), HILF, [x, y + h / 2, z]); m.renderOrder = 3; m.raycast = () => {}; const d = mesh(new T.CircleGeometry(r, 72), mZ(c, o * 0.5), HILF, [x, y + h, z], [-PI / 2, 0, 0]); d.renderOrder = 3; d.raycast = () => {}; lin3(ring(x, z, r), y + 0.6, c); lin3(ring(x, z, r), y + h, c, { a: 0.8 }); return m; }
// Bewilligtes Volumen eines Teilstücks: gedrehter Quader mit Kanten
const VOLS = [];
function volBox(v, c, bad) {
  const ax = v.a[0], az = v.a[2], dx = v.b[0] - ax, dz = v.b[2] - az, L = Math.hypot(dx, dz), a = Math.atan2(dz, dx), h = v.h1 - v.h0, cx = ax + dx / 2, cz = az + dz / 2, l = L / 2 + HALB, m = mesh(new T.BoxGeometry(l * 2, h, HALB * 2), mZ(bad ? K.bad : c, 0.14), HILF, [cx, v.h0 + h / 2, cz], [0, -a, 0]); m.renderOrder = bad ? 5 : 4; m.raycast = () => {};
  const E = [[-l, -HALB], [l, -HALB], [l, HALB], [-l, HALB], [-l, -HALB]].map(([x, z]) => [cx + x * Math.cos(a) - z * Math.sin(a), cz + x * Math.sin(a) + z * Math.cos(a)]); for (const y of [v.h0 + 0.4, v.h1]) lin3(E, y, bad ? K.bad : c, { a: bad ? 1 : 0.75 }); for (const [x, z] of E.slice(0, 4)) Q3.push({ p: [V(x, v.h0, z), V(x, v.h1, z)], c: bad ? K.bad : c, a: bad ? 1 : 0.75 });
  VOLS.push({ m, v, bad });
}
// Lange Geraden in kurze Stücke teilen: die Strichbreite wird je Punkt aus dem Abstand zur Kamera gerechnet
const fein = l => { const P = l.p, o = []; let L = 0; for (let i = 1; i < P.length; i++) L += P[i].distanceTo(P[i - 1]); const st = Math.max(12, L / 400); for (let i = 1; i < P.length; i++) { const n = Math.max(1, Math.ceil(P[i].distanceTo(P[i - 1]) / st)); for (let k = 0; k < n; k++) o.push(P[i - 1].clone().lerp(P[i], k / n)); } o.push(P[P.length - 1]); return Object.assign({}, l, { p: o }); };
let ZK = '';
const zu = () => S.sc === 'dar' && S.op === 'closed' && S.t >= 14 && S.t < 90;          // Westteil des U-space-Luftraums geschlossen
function zonen() {
  const f = scene0(), k = [FL_KEY, S.us, S.ctr, S.geo, S.vol, S.gp, S.sc === 'zones' ? 1 : 0, zu()].join('|'); if (k === ZK) return; ZK = k;
  for (const c of HILF.children.slice()) { HILF.remove(c); c.geometry.dispose(); c.material.dispose(); } Q3 = []; QD = []; VOLS.length = 0; const sc = S.sc, op = S.op;
  if (S.us) { if (sc === 'dar') { const w = Object.assign({}, US, { x1: f.cut }), e = Object.assign({}, US, { x0: f.cut }), z = zu(); quader(w, 0, US.top, z ? K.bad : K.us, z ? 0.13 : 0.075); quader(e, 0, US.top, K.us, 0.075); } else quader(US, 0, US.top, K.us, sc === 'zones' ? 0.09 : S.vol ? 0.035 : 0.06, S.vol ? 0.5 : 0.9); }
  if (S.ctr) { const c = dicht(recht(CTR), 400); wand(c, g0(0), (x, z) => Math.max(60, CTR.top - hAt(x, z)), K.ctr, 0.34); lin3(c, CTR.top, K.ctr); lin3(c, g0(60), K.ctr); wand(NAH, g0(0), 120, K.near, 0.5); lin3(NAH, g0(120), K.near); lin3(NAH.map(([x, z]) => [x, z]), g0(60), K.near, { a: 0.6 }); lin3(dicht(recht(PLATZ), 200), 4, K.bad); }
  if (S.geo) for (const g of GEO) zyl(g.x, g.z, g.r, g.top, g.temp ? K.b : K.geo, 0.3, 0);
  if (S.gp) { const x1 = sc === 'final' ? Math.min(6400, f.xd + 2600) : 5600, P = [[RW.aim, RW.z], [x1, RW.z]]; lin3(P, (x) => gpH(x) + 0.5, K.gp, { a: 0.95 }); wand(P, () => 0, x => gpH(x), '#ffffff', 0.1, true); const D = [[RW.x1 - 400, RW.z], [x1, RW.z]]; lin3(D, 120, K.lim, { dash: 60 }); }
  if (sc === 'agl') { const P = dicht([[HUEGEL.x - 1500, HUEGEL.z], [HUEGEL.x + 260, HUEGEL.z]], 14); wand(P, g0(0), 120, K.lim, 0.26); lin3(P, g0(120), K.lim); }
  if (sc === 'mast') { zyl(MAST.x, MAST.z, 50, 155, K.ok, 0.2); const y = hAt(MAST.x, MAST.z); lin3(ring(MAST.x, MAST.z, 120), y + 120, K.lim, { dash: 60 }); }
  if (sc === 'sub') { const [x, z] = f.B, r = { a1: 0, a2: 30, a2s: 5, a3: 150 }[op]; if (r) zyl(x, z, op === 'a3' ? DORF.r + 150 : r, r > 100 ? 14 : r > 10 ? 3 : 1.4, K.near, 0.34); }
  if (sc === 'geo') { QD.push({ p: f.P.map(([x, h, z]) => V(x, Math.max(1, h), z)), c: op === 'direct' ? K.bad : K.ok, dash: 60 }); }
  if (['all', 'conf', 'lost'].includes(sc)) QD.push({ p: M2P.map(([x, h, z]) => V(x, h, z)), c: K.a, dash: 60, a: 0.9 });
  if (sc === 'lost' && op === 'cont') { zyl(AUSW.x, AUSW.z, 18, 4, K.ok, 0.35, 0); }
  if (S.vol) { if (sc === 'auth') { const A = f.A, bad = A.c && !A.prio ? A.c : []; if (!(A.prio && A.c)) A.A.forEach(v => volBox(v, K.a, bad.includes(v))); A.B.forEach(v => volBox(v, K.b, bad.includes(v))); } else if (sc === 'conf') volumen(M2K).forEach(v => volBox(v, K.a)); }
  tubeGeo(Q3.map(fein), ZL.over.geometry); tubeGeo(QD.map(fein), ZL.dash.geometry); dirty = true;
}
// Was sich jede Sekunde ändert: C2-Linie, Spur, Leuchten der gerade gültigen Volumen, Ort der eigenen Drohne
const ROT = [];
const linkOn = () => ['line', 'vlos', 'agl', 'sub', 'mast', 'lost', 'zones', 'yield', 'traffic'].includes(S.sc) && S.sc !== 'line' && LEUTE.pilot.visible;
function zonenLive() {
  const off = S.sc === 'auth' ? FL.off : 0; for (const q of VOLS) { const t = S.t + off, on = t >= q.v.t0 && t <= q.v.t1; q.m.material.uniforms.uO.value = q.bad ? 0.34 : on ? 0.22 : 0.07; }
  const d = FL.act.find(a => a.dr !== false && (UA[a.ty] || a.ty === 'me')), p = d && d.now; const L = [];
  if (p && linkOn() && S.view !== 'eye') { const a = PILOT.clone(); a.y -= 0.45; L.push({ p: [a, V(p.x, p.h + 0.1, p.z)], c: p.nolink ? K.bad : '#35d07f', a: p.nolink ? 0.9 : 0.75, dash: p.nolink ? 9 : 0, fein: 1 }); }
  if (S.sc === 'zones' && p) { const g = hAt(p.x, p.z); L.push({ p: [V(p.x, g, p.z), V(p.x, p.h, p.z)], c: VC[check(S.me.ty, S.me.x, S.me.z, S.me.h).res] }); const u = S.view === 'over' || S.view === 'top' ? 1 : 0.1; L.push({ p: ring(p.x, p.z, 60 * u, 40).map(([x, z]) => V(x, g + 1, z)), c: VC[check(S.me.ty, S.me.x, S.me.z, S.me.h).res] }); }
  tubeGeo(L.map(fein), LIVE.link.geometry); LIVE.link.visible = !!L.length;
  const W = []; for (const a of FL.act) if ((UA[a.ty] || a.ty === 'h145') && !['line', 'final', 'zones', 'sub'].includes(S.sc)) { const P = []; for (let i = 0; i <= 24; i++) { const q = a.f(Math.max(0, S.t - 24 + i)); P.push(V(q.x, q.h + 0.1, q.z)); } if (P[0].distanceTo(P[24]) > 2) W.push({ p: P.filter((q, i) => !i || q.distanceTo(P[i - 1]) > 0.05), c: a.ty === 'h145' ? '#ffd23f' : '#ffffff', a: 0, a1: 0.85 }); }
  const w = W.filter(l => l.p.length > 1); LIVE.trail.visible = w.length > 0 && S.view !== 'eye' && S.view !== 'cock'; if (LIVE.trail.visible) tubeGeo(w, LIVE.trail.geometry);
}
const VC = { ok: K.ok, ask: K.lim, no: K.bad };

/* ---------- Beschriftungen: Name je Beteiligtem und Zone ---------- */
const NL = {}, _lp = V(0, 0, 0);
const idTxt = (a, p) => { const c = (Math.round((a.M ? a.M.hd : 0) / 10) * 10 + 360) % 360 || 360; return `${Math.round(Math.max(0, p.h - (a.M && a.M.dr ? hAt(p.x, p.z) : 0)))} m AGL · ${String(c).padStart(3, '0')}° · ${Math.round(Math.hypot(p.vx, p.vz))} m/s`; };
function actorLabels() {
  for (const a of FL.act) if (!NL[a.n]) { const n = a.n; NL[n] = label(n, '', { a321: '#8796ab', h145: '#ffd23f', car: '#2b62d9' }[a.ty] || K.a, () => { const q = NL[n].a, p = q.now || P0, d = camera.position.distanceTo(_lp.set(p.x, p.h, p.z)); return V(p.x, p.h + Math.max((q.ty === 'a321' ? 7 : q.ty === 'h145' ? 4 : q.M && q.M.dr ? q.M.w * 0.42 : 1) * ((q.M && q.M.k0) || 1), 0) + d * PX.k * 6, p.z); }, () => NL[n].a && FL.act.includes(NL[n].a) && !(S.view === 'cock' && NL[n].a.id === cabId()) && !(S.sc === 'all' && !S.ids && S.view === 'chase' && NL[n].a.id !== mainId()), a.ty === 'me' ? 0 : UA[a.ty] ? 1 : 2); }
  for (const a of FL.act) { const l = NL[a.n]; l.a = a; setLabel(l, a.n, S.ids && UA[a.ty] ? idTxt(a, a.now || P0) : a.dark ? 'Not conspicuous' : S.sc === 'line' ? UA[a.ty].cls || 'Specific' : ''); }
}
const frei = () => !S.quiz || QZ.q.done !== null;                       // in der Übung verraten die Schilder nichts, bis geantwortet ist
const inV = (...v) => v.includes(S.view), far = () => !inV('eye', 'cock');
label('U-space airspace', 'To 500 ft', K.us, () => V(S.sc === 'dar' ? 950 : US.x1 - 40, US.top, S.sc === 'dar' ? -300 : S.view === 'over' ? US.z1 : 0), () => S.us && far() && S.view !== 'chase', 4);
label('Closed for drones', 'H145 inbound', K.bad, () => V(-500, US.top, 500), () => S.us && zu() && far(), 0);
label('CTR', 'Ground to 4,500 ft', K.ctr, () => V(CTR.x1, 900, 1700), () => S.ctr && far() && S.view !== 'chase', 4);
label('5 km', 'From the runway', K.near, () => V(RW.x1 + 3500, 130, RW.z + 3570), () => S.ctr && far() && S.view !== 'chase', 3);
label('Hospital helipad', 'Zone, 190 m', K.geo, () => V(0, 150, 0), () => S.geo && far(), 2);
label('Open-air event', 'Zone, today only', K.b, () => V(470, 150, -470), () => S.geo && far(), 2);
label('Glide path', '3°', '#8796ab', () => V(S.sc === 'final' ? FL.xd + (S.view === 'side' ? 190 : 25) : 2600, gpH(S.sc === 'final' ? FL.xd + (S.view === 'side' ? 190 : 25) : 2600), RW.z), () => S.gp && far(), 3);
label('120 m', 'Open category limit', K.lim, () => S.sc === 'agl' ? V(HUEGEL.x - 1080, hAt(HUEGEL.x - 1080, HUEGEL.z) + 120, HUEGEL.z) : S.sc === 'mast' ? V(MAST.x + 120, hAt(MAST.x, MAST.z) + 120, MAST.z) : V(FL.xd - (S.view === 'side' ? 190 : 25), 120, RW.z), () => far() && frei() && (S.sc === 'agl' || S.sc === 'mast' || S.sc === 'final' && S.gp), 2);
label('155 m', '15 m above the mast', K.ok, () => V(MAST.x - 50, hAt(MAST.x, MAST.z) + 155, MAST.z), () => S.sc === 'mast' && far() && frei(), 2);
label('Uninvolved people', '', K.near, () => V(FL.B[0], hAt(...FL.B) + 2.1, FL.B[1]), () => S.sc === 'sub' && S.op !== 'a3' && far(), 3);
label('Residential area', 'Keep 150 m away', K.near, () => V(FL.B[0], 32, FL.B[1]), () => S.sc === 'sub' && S.op === 'a3' && far() && frei(), 3);
label('Remote pilot', '', '#e7b800', () => V(PILOT.x, PILOT.y + 0.35, PILOT.z), () => LEUTE.pilot.visible && far() && !['all', 'line', 'sight'].includes(S.sc), 3);
label('Observer', '', '#e27a1f', () => V(LEUTE.beob.position.x, PILOT.y + 0.3, LEUTE.beob.position.z), () => LEUTE.beob.visible && far() && camera.position.distanceTo(PILOT) < 60, 4);
label('C2 link', 'Command and control', '#35d07f', () => { const p = at('m2'); return V((PILOT.x + p.x) / 2, (PILOT.y + p.h) / 2, (PILOT.z + p.z) / 2); }, () => S.sc === 'lost' && far() && S.view !== 'chase' && !at('m2').nolink, 3);
label('Alternate site', '', K.ok, () => V(AUSW.x, 5, AUSW.z), () => S.sc === 'lost' && S.op === 'cont' && far() && S.view !== 'chase', 3);
label('Conflict', 'Same volume, same time', K.bad, () => { const [a, b] = FL.A.c; return V(408, Math.max(a.h1, b.h1) + 6, -230); }, () => S.sc === 'auth' && S.vol && FL.A.c && !FL.A.prio && far() && frei(), 0);
