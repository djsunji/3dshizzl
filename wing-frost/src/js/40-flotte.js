// Die drei Flugzeuge aus dem Repo mit Rädern unten. Bezugspunkt nahe der Flügelmitte, Nase nach +x. Der Reif liegt nicht als eigenes Netz darauf: er wird in die
// Werkstoffe der Flugzeuge eingesetzt und bleibt deshalb auch auf Klappen, Rudern und Vorflügeln am richtigen Ort. Dazu das Vergleichsflugzeug ohne Reif.
const calm = (r, k) => r.traverse(c => { for (const m of c.material ? [].concat(c.material) : []) if (m.envMapIntensity !== undefined && !m._e) { m._e = 1; m.envMapIntensity *= k || 0.85; } });
const keyed = f => { let k = ''; return o => { const n = JSON.stringify(o); if (n !== k) { k = n; f(o); shadows(); } }; }, r20 = v => Math.round(v * 20) / 20;
// pose({ to: Klappen für den Start, el Höhenruder −1…1, ail Querruder −1…1 (+ rechts) })
const MAKE = {
  c172() { const C1 = makeC172(T), r = C1.root; r.rotation.z = 0; const le = C1.wingPt(0.8, 0, true), g = group(null); r.position.set(-le.x, -le.y + 0.04, 0); g.add(r);
    return { g, geo: { fl: le.y - 0.04 - (C1.WHEEL.my - C1.WHEEL.mr), xw: C1.WHEEL.mx - le.x }, spin: a => { C1.propSpin.rotation.x = a * 3; }, pose: keyed(o => C1.setSurfaces({ flap: o.to ? 10 : 0, roll: o.ail, pitch: o.el, yaw: 0, doors: 0, trim: 0 })) }; },
  pc24() { const P = window.makePC24(T, renderer, {}), g = group(null), N = P.ANIM, sst = (a, b, x) => smooth(x, a, b); P.ROOT.traverse(c => { if (c.isSprite) c.visible = false; }); P.comps.forEach(c => { if (c.vis === false) c.g.visible = false; }); P.poseGear(1); P.ROOT.position.set(7.4, 0, 0); g.add(P.ROOT); g.updateMatrixWorld(true);
    const lo = new T.Box3(); N.gearM.forEach(p => lo.expandByObject(p.g));
    return { g, geo: { fl: -lo.min.y, xw: 7.4 - 8.68 }, spin: a => P.spin(a * 0.8), pose: keyed(o => {   // Formeln aus pc-24/src/js/08-app.js
      const fl = o.to ? 15 : 0; N.flaps.forEach(p => { const k = sst(0, 17, fl); P.setPivot(p, -fl * 0.80 * DEG * p.side, V(0.42 * p.cf * k, -0.10 * p.cf * k, 0)); }); N.tabs.forEach(p => P.setPivot(p, -Math.max(0, fl - 6) / 27 * 16 * DEG * p.side));
      N.ail.forEach(p => { const u = p.side > 0 ? o.ail : -o.ail; P.setPivot(p, -u * (u > 0 ? 15 : 25) * DEG * p.side); }); N.elev.forEach(p => P.setPivot(p, (o.el > 0 ? o.el * 25 : o.el * 15) * DEG * p.side)); }) }; },
  a321() { const A = window.makeA321(T, renderer, {}); A.ROOT.traverse(c => { if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false; }); A.ROOT.position.set(20.5 - A.OX, -A.CY, 0); const g = group(null); g.add(A.ROOT);
    return { g, geo: { fl: A.CY, xw: 20.5 - 21.97 }, spin: a => { if (A.fans) for (const f of A.fans) f.set(a * 0.8); }, pose: keyed(o => A.pose({ gear: 1, conf: o.to ? 3 : 0, pitch: o.el, roll: o.ail })) }; },
};
const FLEET = {}, IDS = ['c172', 'pc24', 'a321'];

/* ---------- Reif in den Werkstoffen ---------- */
// Koordinaten wie das Flugzeug: x zur Nase, y nach oben, z nach rechts, Ursprung im Bezugspunkt. uFP: Stationen (s, Vorderkante, Tiefe, Höhe) des Flügels.
const frostU = id => { const P = R.AC[id].chains[0], h = R.AC[id].b / 2, L = []; for (let i = 0; i < 9; i++) { const s = h * i / 8; let j = 1; while (j < P.length - 1 && P[j].s < s) j++; const a = P[j - 1], b = P[j], u = clamp((s - a.s) / (b.s - a.s), 0, 1); L.push(new T.Vector4(s, lerp(a.le, b.le, u), lerp(a.c, b.c, u), lerp(a.z, b.z, u))); }
  return { uFB: { value: new T.Matrix4() }, uFUp: { value: V(0, 1, 0) }, uFP: { value: L }, uFh: { value: h }, uFbody: { value: WF.AC[id].body }, uFhi: { value: id === 'c172' ? 1 : 0 }, uFa: { value: new T.Vector4(0, 0, 0, 0) }, uFpart: { value: 0 }, uFw: { value: new T.Vector3(-99, 0, 0) }, uFl: { value: new Float32Array(6) }, uFr: { value: new Float32Array(6) }, uFm: { value: 0 }, uFs: { value: id === 'c172' ? 1 : id === 'pc24' ? 0.8 : 0.5 } }; };
const FROST_HEAD = `
varying vec3 vFp; uniform mat4 uFB; uniform vec3 uFUp; uniform vec4 uFP[9]; uniform float uFh, uFbody, uFhi, uFpart, uFm, uFs; uniform vec4 uFa; uniform vec3 uFw; uniform float uFl[6]; uniform float uFr[6];
float fH(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float fN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(fH(i), fH(i + vec2(1, 0)), f.x), mix(fH(i + vec2(0, 1)), fH(i + vec2(1, 1)), f.x), f.y); }
float fF(vec2 p){ return fN(p) * 0.5 + fN(p * 2.1 + 7.1) * 0.27 + fN(p * 4.3 + 3.7) * 0.15 + fN(p * 9.1 + 1.3) * 0.08; }`;
// uFa: Reif links, rechts, Rumpf und Leitwerk, Unterseite am Tank. uFpart: 0 ganz, 1 nur Nase, 2 nur dahinter, 3 glatt gerieben. uFm: 1 Ablösung rot, 2 Farbe nach k/c
const FROST_BODY = `{
  float az = abs(vFp.z), up = dot(normal, normalize(uFUp)), t = clamp(az / uFh, 0.0, 1.0) * 8.0; int k = int(min(t, 7.0)); vec4 A = uFP[0], B = uFP[1]; for (int i = 0; i < 8; i++) if (i == k) { A = uFP[i]; B = uFP[i + 1]; } vec4 Q = mix(A, B, t - float(k));
  float fr = (-vFp.x - Q.y) / max(Q.z, 0.1), isW = step(-0.12, fr) * step(fr, 1.25) * step(az, uFh * 1.03) * max(step(uFbody, az), uFhi) * step(Q.w - 0.16 * Q.z - 0.12, vFp.y) * step(vFp.y, Q.w + 0.16 * Q.z + 0.25);
  float am = mix(uFa.z, vFp.z > 0.0 ? uFa.y : uFa.x, isW), pl = 1.0; vec2 q = vec2(vFp.x, vFp.z) / uFs;
  if (isW > 0.5) { float j = (fN(q * 5.0) - 0.5) * 0.05; if (uFpart > 0.5 && uFpart < 1.5) pl = 1.0 - smoothstep(0.16, 0.20, fr + j); else if (uFpart > 1.5 && uFpart < 2.5) pl = smoothstep(0.18, 0.22, fr + j); pl *= 1.0 - (1.0 - smoothstep(uFw.y - 0.02, uFw.y + 0.02, abs(vFp.z - uFw.x) + j * 0.6)); }
  float lee = smoothstep(0.02, 0.34, up + (fN(q * 14.0) - 0.5) * 0.16); if (isW > 0.5 && fr < 0.06) lee = max(lee, smoothstep(-0.55, -0.1, up));
  float n = fF(q * 2.3), a = am * pl * lee; float bt = uFa.w * isW * smoothstep(0.2, 0.6, -up) * smoothstep(0.14, 0.24, fr + (n - 0.5) * 0.2) * (1.0 - smoothstep(0.52, 0.66, fr + (n - 0.5) * 0.2)) * (1.0 - smoothstep(0.55, 0.64, az / uFh + (n - 0.5) * 0.1));
  a = max(a, bt); float cov = a <= 0.001 ? 0.0 : smoothstep(1.0 - a * 1.25, 1.35 - a * 1.25, n * 0.55 + 0.35 + a * 0.35);
  float px = fwidth(q.x) + fwidth(q.y), fine = 1.0 - smoothstep(0.004, 0.03, px), feather = pow(abs(sin(fN(q * 21.0) * 9.0 + fN(q * 47.0) * 5.0)), 0.7);
  float fv = cov * mix(0.90, 0.72 + 0.28 * feather, fine); if (uFpart > 2.5 && isW > 0.5) fv *= 0.62 + 0.2 * smoothstep(0.35, 0.65, fN(q * vec2(1.5, 22.0)));
  vec3 fc = mix(vec3(0.13, 0.215, 0.33), vec3(0.46, 0.60, 0.74), clamp(-0.15 + 1.1 * n + 0.8 * (feather - 0.5) * fine, 0.0, 1.0)); if (bt > am * pl * lee) fc = vec3(0.92, 0.97, 1.0); fc += step(0.986, fH(floor(q * 190.0))) * 0.45 * fine;
  diffuseColor.rgb = mix(diffuseColor.rgb, fc, fv); roughnessFactor = mix(roughnessFactor, uFpart > 2.5 && isW > 0.5 ? 0.45 : 0.96, fv); metalnessFactor *= 1.0 - fv; gFrost = fv; if (bt > am * pl * lee) totalEmissiveRadiance += vec3(0.30, 0.36, 0.42) * fv;
  vec2 e = vec2(0.35, 0.0) / 46.0; float g0 = fN(q * 46.0); normal = normalize(normal + (viewMatrix * vec4(fN((q + e.xy) * 46.0) - g0, 0.0, fN((q + e.yx) * 46.0) - g0, 0.0)).xyz * -1.1 * fv * fine);
  if (uFm > 0.5 && isW > 0.5 && up > 0.05) { float s = clamp((az - uFbody) / (uFh - uFbody), 0.0, 0.9999) * 6.0 - 0.5, v0 = 0.0, v1 = 0.0; int i0 = int(max(floor(s), 0.0)), i1 = int(min(floor(s) + 1.0, 5.0)); for (int i = 0; i < 6; i++) { float w = vFp.z > 0.0 ? uFr[i] : uFl[i]; if (i == i0) v0 = w; if (i == i1) v1 = w; } float v = mix(v0, v1, clamp(s - floor(s), 0.0, 1.0));
    if (uFm < 1.5) { float ed = smoothstep(1.02 - v, 1.16 - v, fr + 0.10 + (fN(q * 4.0) - 0.5) * 0.12) * step(0.03, v); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.74, 0.045, 0.06), 0.80 * ed); }
    else { vec3 c = mix(vec3(0.02, 0.36, 0.10), vec3(0.90, 0.40, 0.01), smoothstep(0.0, 0.5, v)); c = mix(c, vec3(0.62, 0.01, 0.03), smoothstep(0.5, 1.0, v)); diffuseColor.rgb = mix(diffuseColor.rgb, c, 0.94); } }
}`;
function frostMat(m, U) {
  if (!m || !m.isMeshStandardMaterial || m._fr || m.transparent && m.opacity < 0.9) return; m._fr = 1; const old = m.onBeforeCompile, key = m.customProgramCacheKey ? m.customProgramCacheKey.call(m) : '';
  m.onBeforeCompile = function (sh, r) {
    if (old) old.call(this, sh, r); Object.assign(sh.uniforms, U); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vFp; uniform mat4 uFB;').replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 fq = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\nfq = instanceMatrix * fq;\n#endif\nvFp = (uFB * modelMatrix * fq).xyz; }');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>' + FROST_HEAD).replace('void main() {', 'void main() {\n float gFrost = 0.0;').replace('#include <lights_physical_fragment>', FROST_BODY + '\n#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat *= 1.0 - gFrost;\n#endif');
    if (!sh.fragmentShader.includes('uFl[i]') || !sh.vertexShader.includes('vFp = (')) console.error('Reif: Marke im Schattierer fehlt', m.name);
  };
  m.customProgramCacheKey = () => 'reif|' + key; m.needsUpdate = true;
}

/* ---------- Vergleichsflugzeug ---------- */
const GHM = { g: new T.MeshStandardMaterial({ color: lin('#5fe39a'), roughness: 0.5, transparent: true, opacity: 0.40, emissive: lin('#0b7a3e'), emissiveIntensity: 0.35, depthWrite: false }) };
// userData der Modelle zeigt teils im Kreis: vor dem Kopieren beiseite legen
function cloneOf(src) { const k = []; src.traverse(o => { k.push([o, o.userData]); o.userData = {}; }); const c = src.clone(true); k.forEach(([o, u]) => { o.userData = u; }); return c; }
function ghostOf(src, mat) { const c = cloneOf(src); const rm = []; c.traverse(o => { if (o.isSprite || o.isLine || o.isLight) { rm.push(o); return; } if (o.isMesh) { const m = [].concat(o.material)[0]; if (m && m.transparent && m.opacity < 0.6) rm.push(o); o.material = mat; o.castShadow = o.receiveShadow = false; o.renderOrder = 3; o.onBeforeRender = () => {}; } }); rm.forEach(o => { if (o.parent) o.parent.remove(o); }); return c; }
function craft(id) {
  if (FLEET[id]) return FLEET[id]; let M; try { M = MAKE[id](); } catch (e) { console.error(id, e); fail('The aircraft could not be built.'); throw e; }
  const a = R.AC[id]; GE.setGeo(id, Object.assign({ zw: a.chains[0][12].z }, M.geo)); const g = group(scene), body = group(g), U = frostU(id); body.add(M.g); calm(M.g); M.pose({ to: 1, el: 0, ail: 0 });
  M.g.traverse(o => { if (!o.isMesh) return; const L = [].concat(o.material); if (!(L[0] && L[0].transparent)) { o.castShadow = true; o.receiveShadow = id !== 'c172' || !o.isInstancedMesh; } L.forEach(m => frostMat(m, U)); });
  return FLEET[id] = { id, a, g, body, M, U, gh: null };
}
const geoOf = id => GE.SET[id], zTip = id => R.AC[id].chains[0][32].z;
// Räder stehen auf h: Bezugspunkt über der Piste bei Nicklage th (Grad)
const refY = (id, h, th) => { const q = geoOf(id); return h - q.xw * Math.sin(th * DEG) + q.fl * Math.cos(th * DEG); };
const hideAll = keep => { for (const k in FLEET) { FLEET[k].g.visible = keep === k; if (FLEET[k].gh) FLEET[k].gh.visible = false; } };
function ghost(f) { if (!f.gh) { f.gh = group(scene); f.gh.b = group(f.gh); f.gh.b.add(ghostOf(f.M.g, GHM.g)); f.gh.visible = false; } return f.gh; }
// Lage setzen: Kurs, Nick- und Querlage in dieser Reihenfolge (rechts hängend = +)
const attitude = (g, b, th, phi, psi) => { g.rotation.y = -psi * DEG; b.rotation.order = 'ZXY'; b.rotation.set(phi * DEG, 0, th * DEG); };
// Deckung des Reifs im Bild aus der Höhe der Körner
const visAmt = mm => mm <= 0 ? 0 : clamp(0.42 + 0.30 * Math.log10(mm / 0.05), 0.3, 1);
function frostSet(f, o) {                                              // o: { mm, L, R, part, fus, bot, wipe, mode 0|1|2, l[6], r[6] }
  const U = f.U, h = f.a.b / 2; U.uFa.value.set(visAmt(o.mm * o.L) * (o.L > 0.02 ? 1 : 0), visAmt(o.mm * o.R) * (o.R > 0.02 ? 1 : 0), o.fus ? visAmt(Math.max(o.mm, 0.2)) : 0, o.bot ? 0.95 : 0); U.uFpart.value = { full: 0, le: 1, aft: 2, smooth: 3 }[o.part]; U.uFw.value.set(o.wipe ? h * 0.5 : -99, h * 0.06, 0);
  U.uFm.value = o.mode || 0; if (o.l) { U.uFl.value.set(o.l); U.uFr.value.set(o.r); } f.body.updateWorldMatrix(true, false); U.uFB.value.copy(f.body.matrixWorld).invert(); U.uFUp.value.set(0, 1, 0).transformDirection(f.body.matrixWorld).transformDirection(camera.matrixWorldInverse);
}
