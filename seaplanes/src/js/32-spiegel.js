// Spiegelbild von Flugzeug, Bojen und Booten im See: dieselbe Szene von unten gesehen, auf ein kleines Bild gezeichnet (Schicht 1), im Wasser-Schattierer verzerrt
const MIR = (() => {
  const rt = new T.WebGLRenderTarget(4, 4, { type: renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float') ? T.HalfFloatType : T.UnsignedByteType, samples: LOW ? 2 : 4 }), cam = new T.PerspectiveCamera(), tm = new T.Matrix4(), pl = new T.Plane(), cp = new T.Vector4(), q4 = new T.Vector4(), p = new T.Vector3(), t = new T.Vector3(), up = new T.Vector3(), rot = new T.Matrix4(), clear = new T.Color(); let k = 0, key = '';
  WU.uMir.value = rt.texture; WU.uMirM.value = tm; cam.layers.set(1); for (const o of [AC, ...FLOATERS.map(f => f.g)]) o.traverse(m => m.layers.enable(1)); for (const l of [hemiL, keyL, rimL]) l.layers.enable(1);
  return () => {
    const on = camera.position.y > 0.25 && (!SIM.air || SIM.z < 25); WU.uMirOn.value = on ? 1 : 0; if (!on) return;
    const c = camera, kk = c.position.toArray().concat(c.quaternion.toArray(), c.fov).map(v => v.toFixed(3)).join(); if (kk === key && ++k % (LOW ? 3 : 2)) return; key = kk;
    const w = Math.max(64, Math.round(cv.width * (LOW ? 0.4 : 0.55))), h = Math.max(64, Math.round(cv.height * (LOW ? 0.4 : 0.55))); if (rt.width !== w || rt.height !== h) rt.setSize(w, h);
    c.updateMatrixWorld(); rot.extractRotation(c.matrixWorld); p.setFromMatrixPosition(c.matrixWorld); t.set(0, 0, -1).applyMatrix4(rot).add(p); up.set(0, 1, 0).applyMatrix4(rot); cam.position.set(p.x, -p.y, p.z); cam.up.set(up.x, -up.y, up.z).negate().multiplyScalar(-1); cam.lookAt(t.x, -t.y, t.z);
    cam.far = c.far; cam.updateMatrixWorld(); cam.projectionMatrix.copy(c.projectionMatrix); tm.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
    // Schräge Nahebene am Wasserspiegel: was eingetaucht ist, spiegelt sich nicht
    pl.setFromNormalAndCoplanarPoint(up.set(0, 1, 0), t.set(0, 0.01, 0)).applyMatrix4(cam.matrixWorldInverse); cp.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant); const e = cam.projectionMatrix.elements; q4.set((Math.sign(cp.x) + e[8]) / e[0], (Math.sign(cp.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); cp.multiplyScalar(2 / cp.dot(q4)); e[2] = cp.x; e[6] = cp.y; e[10] = cp.z + 1; e[14] = cp.w; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    const tone = renderer.toneMapping, a = renderer.getClearAlpha(), bg = scene.background; renderer.getClearColor(clear); renderer.toneMapping = T.NoToneMapping; renderer.setClearColor(0, 0); scene.background = null; renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, cam); renderer.setRenderTarget(null); renderer.toneMapping = tone; renderer.setClearColor(clear, a); scene.background = bg;
  };
})();
