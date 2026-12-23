// Piloten im Cockpit als durchsichtige Menschen (glasmensch.js) in Szenen, deren Menschen sonst Instanzen sind
// (HM aus unfall/, notfall/, sicherheit/ und treibstoff/). HM.set und HM.hide bleiben gleich, die Nummern in wer zeichnen neu eine Glasfigur.
//   glasBesatzung(THREE, HM, { 0: { tint, stripes, headset }, 1: { ... } }, { low, linear, parent, hdr })  ->  { 0: Figur, 1: Figur }
// hdr: die Szene wird linear gezeichnet und erst im letzten Schritt belichtet, die Farben des Glases werden dafür umgerechnet.
function glasBesatzung(T, HM, wer, opts) {
  const GM = makeGlasmensch(T, opts), P = {}, set0 = HM.set, hide0 = HM.hide, up = new T.Vector3(0, 1, 0), HIPY = 0.06, one = new T.Vector3(1, 1, 1), pos = new T.Vector3(), q = new T.Quaternion();
  for (const i in wer) { const p = P[i] = GM.person(wer[i]); if (opts.hdr) for (const m of [p.userData.mat.glass, p.userData.mat.solid]) if (!m.userData.hdr) { m.userData.hdr = true; m.fragmentShader = m.fragmentShader.replace(/gl_FragColor = vec4\((c(?:\.rgb)?),/, 'gl_FragColor = vec4(pow(max($1, vec3(0.)), vec3(2.1)) * .8,'); m.needsUpdate = true; }
    let on = false; p.matrixAutoUpdate = false; opts.parent.add(p); hide0(+i);
    Object.defineProperty(p, 'visible', { get: () => on && HM.IM.torso.visible, set: v => { on = v; } }); p.visible = false; }   // verschwindet mit den übrigen Menschen
  // Haltung aus denselben Winkeln: th Oberschenkel, kn Knie, ar Arme (rad nach vorn), lean Rumpf nach vorn
  HM.set = function (i, at, yaw, lean, o, F) {
    const p = P[i]; if (!p) return set0(i, at, yaw, lean, o, F); const u = p.userData;
    p.matrix.compose(pos.set(at.x, at.y - HIPY, at.z), q.setFromAxisAngle(up, yaw), one); if (F) p.matrix.premultiply(F); p.matrixWorldNeedsUpdate = true; p.visible = true;
    u.up.rotation.z = -lean; u.hd.rotation.z = lean;
    u.legs.forEach((l, k) => { l.hip.rotation.z = o.th[k] - Math.PI / 2; l.kn.rotation.z = Math.PI / 2 - o.kn[k]; });
    u.arms.forEach((a, k) => { a.sh.rotation.z = o.ar[k] * 0.55; a.el.rotation.z = 0.35 - Math.PI / 2 + o.ar[k] * 0.65; });
  };
  HM.hide = function (i) { if (P[i]) P[i].visible = false; else hide0(i); };
  return P;
}
