// Der Kreis, aufgerollt zum geraden Rechenschieber: zwei Bänder mit gleicher Skala, die sich strecken. Das obere ist die feste, das untere die drehbare Skala.
const STL = TAU * RB, STN = 180, STH = 2.2, STRIP = group(scene); STRIP.rotation.x = -Math.PI / 2; const STOP = V(0, 1.3, -RB), SGO = V(0, 1.6, 17);
// s: Weg entlang der Trennlinie ab Mitte, q: Abstand davon (+ = aussen)
function bent(s, q, u) { const k = (1 - u) / RB; if (k < 1e-4) return [s, q]; const p = k * s; return [Math.sin(p) / k + q * Math.sin(p), (Math.cos(p) - 1) / k + q * Math.cos(p)]; }
function stripTex(top) {
  const W = SMALL ? 4096 : 8192, q = W / STL, H = Math.round(STH * q), t = canvasTex(W, H), g = t.g; g.fillStyle = top ? '#f4f5ef' : '#fdf6e0'; g.fillRect(0, 0, W, H); t.t.wrapS = T.RepeatWrapping;
  scale10((a, k, v) => { const x = a / 360 * W, l = [0.28, 0.42, 0.55][k] * q; g.fillStyle = INK; g.fillRect(x - q * 0.012 * (k + 1), top ? H - l : 0, q * 0.024 * (k + 1), l); if (!numAt(v)) return; const big = v % 10 === 0, h = (big ? 0.8 : v <= 20 ? 0.46 : 0.42) * q; g.font = `${big ? 800 : 600} ${h}px ${FNT}`; g.textBaseline = 'middle'; for (const d of v === 10 ? [0, W] : [0]) { g.textAlign = v === 10 && top ? (d ? 'right' : 'left') : 'center'; g.fillText(v, x + d + (v === 10 && top ? (d ? -0.12 : 0.12) * q : 0), top ? H * 0.36 : H * 0.66); } }); return t.t;
}
const stT = [stripTex(1), stripTex(0)];
const BANDS = [0, 1].map(i => { const g = new T.PlaneGeometry(1, 1, STN, 1), m = mesh(g, new T.MeshStandardMaterial({ map: stT[i], side: T.DoubleSide, ...PL }), STRIP); m.castShadow = true; m.frustumCulled = false; return m; });
let stU = -1; function bendAll(u) { if (Math.abs(u - stU) < 1e-4) return; stU = u; BANDS.forEach((b, i) => { const p = b.geometry.attributes.position; for (let r = 0; r < 2; r++) for (let j = 0; j <= STN; j++) { const [x, y] = bent((j / STN - 0.5) * STL, i ? -r * STH : (1 - r) * STH, u); p.setXYZ(r * (STN + 1) + j, x, y, 0); } p.needsUpdate = true; b.geometry.computeVertexNormals(); }); }
// Balken = Längen: von Winkel a0 um l Grad nach rechts; läuft er über das Ende, geht er links weiter
const barM = c => new T.MeshStandardMaterial({ color: lin(c), roughness: 0.4, emissive: lin(c), emissiveIntensity: 0.2 }), BARS = ['set', 'tas', 'read'].map(k => [0, 1].map(() => { const m = mesh(new T.BoxGeometry(1, 0.42, 0.3), barM(COL[k]), STRIP); m.castShadow = true; return m; }));
const stX = a => (a / 360 - 0.5) * STL, stPt = (a, q) => { const [x, y] = bent(stX(w360(a)), q, NOW.strip); return STRIP.localToWorld(V(x, y, 0.1)); };
function bar(i, a0, l, y) { const u = smooth((NOW.strip - 0.85) / 0.15), [p, q] = BARS[i]; a0 = w360(a0); const e = Math.min(360, a0 + l), r = a0 + l - 360; p.visible = u > 0.01 && l > 0.5; q.visible = p.visible && r > 0.5; const set = (m, x0, x1) => { const w = (stX(x1) - stX(x0)) * u; m.scale.set(Math.max(0.01, w), 1, 1); m.position.set(stX(x0) + w / 2, y, 0.16); }; set(p, a0, e); if (r > 0.5) set(q, 0, r); }
const SMK = [0, 1].map(i => { const m = mesh(new T.PlaneGeometry(0.1, STH * 1.7), markM(i ? COL.read : COL.set), STRIP); m.renderOrder = 6; return m; });
let BARL = [];
function drawStrip() {
  const u = NOW.strip; STRIP.visible = u > 0.004; if (!STRIP.visible) return; bendAll(clamp((u - 0.35) / 0.65, 0, 1)); STRIP.position.copy(STOP).lerp(SGO, smooth(u / 0.6)); STRIP.position.y += Math.sin(clamp(u, 0, 1) * Math.PI) * 3; stT[1].offset.x = -NOW.th / 360;
  const M = !S.ms && STEP && STEP.m && u > 0.9 ? STEP.m : []; SMK.forEach((m, i) => { const k = M.filter(q => !q.w && (q.c === 'read') === !!i)[0]; m.visible = !!k && !(S.hide && i); if (k) m.position.set(stX(w360(k.a)), 0, 0.04); });
  BARL = []; for (const b of BARS) b[0].visible = b[1].visible = false;
  if (u > 0.85 && !S.ms && !S.hide && S.task === 'mult') { const a = 360 * L10(S.v.a), b = 360 * L10(S.v.b), y = STH + 0.55; bar(0, 0, a, y); BARL.push(['log ' + S.v.a, a / 2, y, 0]); if (S.st > 0) { bar(1, a, b, y + 0.02 + 0.55); BARL.push(['log ' + S.v.b, a + Math.min(b, Math.max(30, 360 - a)) / 2, y + 0.57, 1]); bar(2, 0, w360(a + b), -STH - 0.45); BARL.push([a + b > 360 ? `log ${F(S.v.a * S.v.b)}, minus one full length` : 'log ' + F(S.v.a * S.v.b), w360(a + b) / 2, -STH - 0.45, 2]); } }
}
