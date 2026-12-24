// Höhenwind: gefärbte Hülle (Strahlstrom ab 60 kt) und wandernde Stromlinien. Stromlinien aus el-nino/src/js/30-winde.js.
const KTC = [[20, '#9cc9f2'], [50, '#d5ecff'], [70, '#ffe48f'], [100, '#ffa53b'], [135, '#ff5a3c'], [175, '#e2289a']].map(([k, c]) => [k, new T.Color(c)]);
const ktCol = k => { if (k <= KTC[0][0]) return KTC[0][1]; for (let i = 1; i < KTC.length; i++) if (k <= KTC[i][0]) return KTC[i - 1][1].clone().lerp(KTC[i][1], (k - KTC[i - 1][0]) / (KTC[i][0] - KTC[i - 1][0])); return KTC[KTC.length - 1][1]; };
const jetC = canvasTex(480, 240), jetI = jetC.g.createImageData(480, 240); jetC.t.wrapS = T.RepeatWrapping; jetC.t.generateMipmaps = false; jetC.t.minFilter = T.LinearFilter;
const JET = new T.Mesh(new T.SphereGeometry(RE + 0.7, 160, 80), new T.MeshBasicMaterial({ map: jetC.t, transparent: true, depthWrite: false })); JET.renderOrder = 4; GLOBE.add(JET);
const FLOW = flowTubes(2.4, 0.55); FLOW.renderOrder = 8; FLOW.material.uniforms.uB.value = 0.25; GLOBE.add(FLOW);
const LUTK = [...Array(256)].map((_, k) => ktCol(k));
let wKey = '', fKey = '';
function updWind() {
  const on = S.wind && S.mode !== 'val'; JET.visible = FLOW.visible = on; if (!on) return; JET.quaternion.copy(QE); JET.material.opacity = S.fronts ? 0.4 : 0.62; const o = O(), k = [S.day, S.fl, S.wk.toFixed(2)].join();
  if (k !== wKey) { wKey = k; const D = jetI.data; for (let y = 0; y < 240; y++) for (let x = 0; x < 480; x++) { const w = MT.windLL(o, -180 + (x + 0.5) * 0.75, 90 - (y + 0.5) * 0.75), s = Math.hypot(w[0], w[1]), c = LUTK[Math.min(255, Math.round(s))], q = (y * 480 + x) * 4; D[q] = c.r * 255; D[q + 1] = c.g * 255; D[q + 2] = c.b * 255; D[q + 3] = 235 * smooth(s, 48, 95); } jetC.g.putImageData(jetI, 0, 0); jetC.t.needsUpdate = true; }
  const kf = k + S.rt; if (kf === fKey) return; fKey = kf; const f = MT.frameOf({ rt: S.rt, dir: 0 }), m = f.at(f.L / 2, 0), cm = Math.cos(Math.min(1.5, f.L / 2 + 0.55)), L = [], n = COARSE ? 5200 : 8200;
  for (let i = 0; i < n; i++) {
    const y = 1 - 2 * (i + 0.5) / n, la0 = Math.asin(y) / DEG, lo0 = ((i * 2.399963 / DEG) % 360) - 180, p = MT.vec(lo0, la0); if (MT.dot(p, m) < cm || Math.abs(la0) > 86) continue; let lo = lo0, la = la0; const P = [], cs = [];
    for (let s = 0; s < 9; s++) { const w = MT.windLL(o, lo, la), v = Math.hypot(w[0], w[1]); if (v < 14) break; P.push(P3(lo, la, HT - 0.3)); cs.push(ktCol(v)); const c = Math.max(0.08, Math.cos(la * DEG)), q = 0.0075; lo += w[0] * q / c; la += w[1] * q; if (Math.abs(la) > 87) break; }
    if (P.length > 3) L.push({ p: P, c: '#fff', cs, a: 0.02, a1: 0.95, al: P.map((_, j) => j / P.length * 0.9 + (i * 0.618) % 1) });
  }
  FLOW.geometry = tubeGeo(L, FLOW.geometry);
}
