// Treibstoff in der Luft: Sprühfahne hinter dem Leck als Volumen (Raymarching durch einen Kasten mit 3D-Rauschen), Aufbau wie im Modell
// treibstoffablass (32-treibstoff.js, Funktion MARCH, beim Bauen übernommen). Austritt am Pylon, am Triebwerk oder unter dem Flügeltank.
const PL = 170, PR = 9, U = { uSun: skyU.uSun, uDark: skyU.uDark };
/*MARCH*/
const plumeMat = MARCH({ uQ: { value: 1 }, uR: { value: 0.12 }, uS: { value: 1 } }, `
float rad(float x){ return uS * (uR + 0.026 * x + 0.16 * (1.0 - exp(-x / 5.0))); }
vec2 mid(float x){ return vec2(-0.012 * x - 0.30 * (1.0 - exp(-x / 14.0)), 0.0); }
float dens(vec3 p){ float x = -p.x; if (x < 0.0) return 0.0; float R = rad(x); vec2 c = p.yz - mid(x); float r2 = dot(c, c) / (R * R); if (r2 > 3.2) return 0.0;
  float f = uT * 26.0; vec3 q = vec3((x - f) * 0.034, c.x * 0.42, c.y * 0.42); float n = texture(tN, q * 0.8).r * 0.62 + texture(tN, q * 2.6 + 0.3).r * 0.38;
  float e = exp(-1.5 * r2) * smoothstep(0.12, 0.62, n + 0.55 * exp(-x / 16.0) - 0.16 * r2);
  return uQ * e * (1.0 / R) * (1.0 - smoothstep(${(PL * 0.3).toFixed(1)}, ${(PL * 0.98).toFixed(1)}, x)) * (0.45 + 0.55 * exp(-x / 30.0)); }
float lit(vec3 p){ float x = -p.x, R = rad(x); return clamp(0.90 + 0.20 * (p.y - mid(x).x) / R, 0.66, 1.10); }`, 44);
plumeMat.uniforms.uA.value.set(-PL, -PR - 2, -PR); plumeMat.uniforms.uB.value.set(0, PR - 2, PR);
const PLUME = (() => { const g = new T.BoxGeometry(PL, 2 * PR, 2 * PR); g.translate(-PL / 2, -2, 0); const m = new T.Mesh(g, plumeMat); m.frustumCulled = false; m.renderOrder = 12; ACG.add(m); return m; })();
const leakPt = s => { const sd = s.side ? 1 : -1; return s.case === 'tank' ? P(20.6, 2.45, sd * 4.2) : s.case === 'hp' ? P(XE + 2.7, YE - 0.75, sd * ZE) : P(XE + 3.3, YE + 0.55, sd * (ZE + 0.28)); };
function placePlume(s, dt, show) { const on = show && s.leak > 1; PLUME.visible = on; if (!on) return; PLUME.position.copy(leakPt(s)); plumeMat.uniforms.uQ.value = 0.55 + 0.75 * clamp(s.leak / 2600, 0, 1.6); plumeMat.uniforms.uR.value = s.case === 'tank' ? 0.2 : 0.12; plumeMat.uniforms.uS.value = isWin(S.view) ? s.case === 'tank' ? 0.42 : 0.7 : 1; plumeMat.uniforms.uT.value += dt; }
