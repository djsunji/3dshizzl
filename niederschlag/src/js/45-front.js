// Reiter Winter: Warmfront im Winter im Schnitt. Warme Luft gleitet auf den Keil aus Kaltluft; je nach Tiefe der warmen und der kalten Schicht fällt Schnee, Eiskorn, gefrierender Regen oder Regen.
// Bild: waagrecht 12 km je Einheit, senkrecht 0.625 km je Einheit (rund 19-fach überhöht).
const XF = 7, X = d => XF - d / 12, D_ = x => (XF - x) * 12, YS = 1.6, frontG = new T.Group(); out.add(frontG);
const fo = () => ({ warm: S.warm, cold: S.cold }), FU = { tP: { value: null }, uW: { value: 10 }, uCd: { value: -6 } };
const PW = 180, PHt = 104, phT = new T.DataTexture(new Uint8Array(PW * (PHt + 1) * 4), PW, PHt + 1, T.RGBAFormat); phT.minFilter = phT.magFilter = T.LinearFilter; FU.tP.value = phT;
const KCOL = { snow: [255, 255, 255, 0], melting: [120, 225, 215, 110], rain: [47, 139, 255, 255], super: [214, 70, 255, 255], pellet: [67, 224, 160, 40] };
let BANDS = [], frontKey = '';
function buildFront() {
  const key = S.warm + '|' + S.cold; if (key === frontKey) return; const first = !frontKey; frontKey = key; const o = fo();
  for (let i = 0; i < PW; i++) { const c = column(D_(-16 + 30 * i / (PW - 1)), o, PHt).L; for (let j = 0; j <= PHt; j++) { const q = KCOL[c[PHt - j].k], k = (j * PW + i) * 4; for (let e = 0; e < 4; e++) phT.image.data[k + e] = q[e]; } } phT.needsUpdate = true; BANDS = bands(o); FU.uW.value = S.warm; FU.uCd.value = S.cold;
  if (!first) return;
  const L = [], r = rng(301); for (let i = 0; i < 130; i++) { const x = -17 + 31 * r(), f = Math.max(0.2, frontY(Math.max(0, D_(x)))), lo = Math.max(2.3, Math.min(3.9, f + 0.5)), y = lo + (5.1 - lo) * r(); L.push([x, y * YS, -2.6 - 3.2 * r(), 2.2 + r(), 0.95 + 0.35 * r(), 1.4 + 0.5 * r(), 0.35 + 0.65 * (y - 2.3) / 2.8, 0]); } frontG.add(puffs(L, { density: 1.6 }));
  // Vorhang mit den Farben der Temperatur und der Linie 0 °C
  const cu = new T.Mesh(new T.PlaneGeometry(30, CLOUDTOP * YS, 1, 1), new T.ShaderMaterial({ uniforms: FU, transparent: true, depthWrite: false, side: T.DoubleSide, extensions: { derivatives: true }, vertexShader: 'varying vec3 vP; void main(){ vP = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uW; uniform float uCd; varying vec3 vP; float tf(float d, float y){ float u = d <= 0.0 ? 1.0 : smoothstep(-0.12, 0.12, y - d / 150.0); d = max(d, 0.0); return mix(uCd + (1.0 - min(d / 120.0, 1.0)) * 2.0 - 1.5 * y, uW - 6.0 * y, u); }
void main(){ float d = (${XF.toFixed(1)} - vP.x) * 12.0, y = vP.y / ${YS}, t = tf(d, y); vec3 c = t > 0.0 ? mix(vec3(1.0, 0.86, 0.55), vec3(0.95, 0.38, 0.16), clamp(t / 12.0, 0.0, 1.0)) : mix(vec3(0.66, 0.86, 1.0), vec3(0.10, 0.28, 0.75), clamp(-t / 16.0, 0.0, 1.0)); float w = fwidth(t) + 1e-4, l = 1.0 - smoothstep(1.0, 2.2, abs(t) / w); float e = smoothstep(0.0, 1.2, vP.x + 16.0) * smoothstep(0.0, 1.2, 14.0 - vP.x) * smoothstep(${(CLOUDTOP * YS).toFixed(2)}, ${(CLOUDTOP * YS - 2.6).toFixed(2)}, vP.y);
  gl_FragColor = vec4(mix(c, vec3(1.0), l), max(t > 0.0 ? 0.52 : 0.42, l) * e); }` })); cu.position.set(-1, CLOUDTOP * YS / 2, -0.6); cu.renderOrder = 6; frontG.add(cu);
  const P = []; for (let i = 0; i <= 60; i++) { const d = i / 60 * 276; P.push([X(d), frontY(d) * YS + 0.02, -0.5, '#ff3d4f', i / 60]); } frontG.add(ribbon(P, 3.4, { order: 7 }));
  const pr = precip(COARSE ? 4200 : 7000, [-16, 14, -0.4, 1.6], `uniform sampler2D tP; float TOP(float x){ return ${(3.6 * YS).toFixed(2)}; } vec4 PHASE(float x, float y){ return texture2D(tP, vec2((x + 16.0) / 30.0, y / ${(CLOUDTOP * YS).toFixed(2)})); }`, FU, { seed: 23 }); pr.U.uSp.value = 0.55; frontG.add(pr);
  WB.post = ribbon([[0, 0, 1.7, '#ffffff', 0], [0, 3.7 * YS, 1.7, '#ffffff', 1]], 2.2, { dash: 26, order: 12 }); frontG.add(WB.post); for (let i = 0; i < 4; i++) { const b = bigSet(); b.scale.setScalar(0.45); frontG.add(b); WB.B.push(b); }
}
const WB = { B: [], post: null, h: [3.35, 0, 0, 0.12] };
let COL = null;
function placeFront() {
  buildFront(); landU.uSea.value = 0; skyU.uGrey.value = 0.75; const o = fo(), sn = BANDS.find(b => b.c !== 'SN' && b.c !== 'PL'); landU.uSnow.value = sn ? X(sn.a) : 20; COL = column(S.dist, o); const x = X(S.dist), at = y => COL.L[clamp(Math.round((CLOUDTOP - y) / CLOUDTOP * (COL.L.length - 1)), 0, COL.L.length - 1)];
  // vier Höhen: in der Wolke, in der warmen Luft, darunter, am Boden (Linsen abwechselnd links und rechts der Messlatte)
  const f = frontY(Math.max(0, S.dist)), z0 = S.warm / 6, H = [3.45, 0, 0, 0.12]; H[1] = f < z0 - 0.1 ? (COL.code === 'PL' ? (f + z0) / 2 : z0 - 0.12) : 2.2; H[2] = f < z0 - 0.1 ? (COL.code === 'PL' ? f * 0.5 : f > 0.3 ? f + 0.12 : 0.75) : 1.1; H[1] = Math.max(H[1], H[2] + 0.4);
  WB.H = H; WB.post.position.x = x; WB.B.forEach((b, i) => { const q = i === 3 ? COL.L[COL.L.length - 1] : at(H[i]); b.q = q; b.position.set(x + (i % 2 ? 0.85 : -0.85), Math.max(H[i] * YS, 0.62), 1.8); b.setKind(q.k); b.face(); });
}
const FL_ = (h, get, o) => mkLabel(h, 'tag', get, Object.assign({ pr: 3, c: '#9fd0ff' }, o, { show: () => S.mode === 'winter' && !!COL && (!o || !o.on || o.on()) }));
const BN = { SN: ['Snow', '#ffffff'], PL: ['Ice pellets', '#43e0a0'], FZRA: ['Freezing rain', '#d646ff'], RA: ['Rain', '#2f8bff'], RASN: ['Rain and snow', '#7fe0d8'] };
for (const c in BN) FL_(`${c}<small>${BN[c][0]}</small>`, () => { const b = BANDS.filter(b => b.c === c).sort((a, b) => (b.a - b.b) - (a.a - a.b))[0]; return V(X((Math.min(b.a, 262) + Math.max(b.b, -70)) / 2), 0.05, 3.4); }, { pr: -1, c: BN[c][1], on: () => BANDS.some(b => b.c === c) });
FL_('Warm air', () => V(9.8, 2.1, -0.5), { pr: 2, c: '#ff8a4a' }); FL_('Cold air', () => V(-8.6, 1.0, -0.5), { pr: 2, c: '#4b8ff0' }); FL_('0 °C', () => V(12, S.warm / 6 * YS, -0.5), { pr: 2, c: '#ffffff' }); FL_('Warm front', () => V(XF, 0.1, 0), { pr: 3, c: '#ff3d4f' });
for (const i of [0, 1, 2, 3]) FL_('', () => WB.B[i].position.clone().add(V(i % 2 ? 0.75 : -0.75, 0, 0)), { pr: 0, on: () => WB.B.length > 0 }).side = i;
function updFrontLabels() { for (const l of LB) if (l.side !== undefined && WB.B[l.side] && WB.B[l.side].q) { const q = WB.B[l.side].q; setLabel(l, `${PN[q.k]}<small>${ftOf(l.side === 3 ? 0 : WB.H[l.side])} · ${tC(q.T)}</small>`, PH[q.k]); l.d.style.transform = l.side % 2 ? 'translate(0,-50%)' : 'translate(-100%,-50%)'; } }
function hudFront() { const c = COL; if (!c) return ''; return row('On the ground', BN[c.code][0]) + row('METAR', c.code, c.code === 'FZRA' ? 'bad' : 'ok') + row('Surface', tC(c.T)) + row('Front', S.dist > 0 ? S.dist + ' km away' : 'has passed') + row('Top of the cold air', S.dist > 0 ? ftOf(frontY(S.dist)) : '–', '', 1); }
function callFront() { const c = COL && COL.code; return c === 'FZRA' ? ['red', 'Freezing rain', 'Severe icing, warm air above'] : c === 'PL' ? ['amber', 'Ice pellets', 'Freezing rain is higher up'] : null; }
