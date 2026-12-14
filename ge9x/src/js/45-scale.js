/* ====================== GRÖSSENVERGLEICH ======================
   Eine 1,80 m grosse Figur steht vor dem Einlauf auf dem Hallenboden. Sie ist kein Bauteil: kein Schnitt, keine Auswahl, keine Explosion.
   Gezeichnet wird sie mit dem Boden (bgScene), damit der Querschnitt sie nicht kappt. Ein unsichtbarer Zwilling in der Hauptszene
   deckt im Hilfsbild die Bauteile hinter ihr ab, damit kein Schild auf die Figur zeigt. */
const FIG = (function () {
  const HGT = 1.80, at = new T.Vector3(0, FLOOR, 0), YAW = Math.atan2(-0.64, 0.72);   // Blick zur Kamera der Schrägansicht
  /* Körperteil aus waagrechten Ellipsen [x, y, z, Halbachse quer, Halbachse längs], von unten nach oben, an beiden Enden geschlossen */
  function loft(secs, n) {
    const pos = [], idx = [], m = secs.length;
    secs.forEach(q => { for (let k = 0; k < n; k++) { const a = k / n * TAU; pos.push(q[0] + q[3] * Math.cos(a), q[1], q[2] + q[4] * Math.sin(a)); } });
    for (let i = 0; i < m - 1; i++) for (let k = 0; k < n; k++) { const a = i * n + k, b = i * n + (k + 1) % n; idx.push(a, b + n, b, a, a + n, b + n); }
    [0, m - 1].forEach((i, top) => {
      const c = pos.length / 3, q = secs[i]; pos.push(q[0], q[1], q[2]);
      for (let k = 0; k < n; k++) { const a = i * n + k, b = i * n + (k + 1) % n; if (top) idx.push(c, b, a); else idx.push(c, a, b); }
    });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    fixWinding(g); g.computeVertexNormals(); return g;
  }
  function ball(cx, cy, cz, rx, ry, rz) { const g = new T.SphereGeometry(1, 18, 12); g.scale(rx, ry, rz); g.translate(cx, cy, cz); return g; }
  const mir = secs => secs.map(q => [-q[0], q[1], q[2], q[3], q[4]]);
  /* Masse eines 1,80 m grossen Erwachsenen: Schritt 0,84, Hüfte 0,95, Schulter 1,46, Kinn 1,57, Handgelenk 0,88, Knie 0,50 */
  const TORSO = [[0, 0.800, 0, 0.060, 0.050], [0, 0.840, 0, 0.130, 0.090], [0, 0.900, 0, 0.165, 0.108], [0, 0.960, 0, 0.172, 0.112], [0, 1.040, 0, 0.158, 0.104],
    [0, 1.120, 0.005, 0.142, 0.096], [0, 1.220, 0.010, 0.158, 0.106], [0, 1.320, 0.012, 0.176, 0.116], [0, 1.400, 0.008, 0.190, 0.112], [0, 1.445, 0.004, 0.192, 0.102],
    [0, 1.474, 0.002, 0.160, 0.086], [0, 1.496, 0, 0.100, 0.068], [0, 1.516, 0, 0.056, 0.054], [0, 1.600, 0.005, 0.047, 0.050]];
  /* Arm von der Fingerspitze bis zur Schulterkuppe; die Hand ist ein flacher Fäustling */
  const ARM = [[0.292, 0.700, 0.052, 0.004, 0.008], [0.292, 0.708, 0.052, 0.012, 0.024], [0.292, 0.735, 0.050, 0.018, 0.036], [0.291, 0.780, 0.046, 0.021, 0.043],
    [0.288, 0.835, 0.040, 0.023, 0.041], [0.283, 0.885, 0.032, 0.027, 0.031], [0.270, 1.030, 0.006, 0.039, 0.040], [0.260, 1.115, -0.004, 0.039, 0.040],
    [0.252, 1.160, -0.005, 0.042, 0.043], [0.238, 1.300, 0, 0.050, 0.052], [0.226, 1.385, 0, 0.056, 0.058], [0.218, 1.430, 0, 0.055, 0.057],
    [0.210, 1.458, 0, 0.047, 0.050], [0.202, 1.476, 0, 0.034, 0.038], [0.196, 1.486, 0, 0.016, 0.020]];
  const LEG = [[0.110, 0.050, 0.004, 0.040, 0.050], [0.110, 0.095, 0, 0.036, 0.042], [0.108, 0.200, -0.004, 0.042, 0.048], [0.106, 0.330, -0.006, 0.054, 0.062],
    [0.104, 0.420, 0, 0.052, 0.058], [0.102, 0.490, 0.006, 0.054, 0.058], [0.100, 0.560, 0.004, 0.060, 0.064], [0.098, 0.700, 0.002, 0.074, 0.080],
    [0.094, 0.840, 0, 0.084, 0.090], [0.090, 0.905, 0, 0.080, 0.086]];
  const foot = sg => { const g = new T.SphereGeometry(1, 14, 10); g.scale(0.050, 0.045, 0.130); g.translate(0, 0.045, 0.062); g.rotateY(sg * 0.14); g.translate(sg * 0.112, 0, 0); return g; };
  const geo = merge([loft(TORSO, 20), ball(0, HGT - 0.115, 0.012, 0.078, 0.115, 0.096), loft(ARM, 14), loft(mir(ARM), 14), loft(LEG, 14), loft(mir(LEG), 14), foot(1), foot(-1)]);
  geo.computeBoundingBox(); geo.computeBoundingSphere();

  const grp = new T.Group(); grp.rotation.y = YAW; bgScene.add(grp);
  const mesh = new T.Mesh(geo, new T.MeshLambertMaterial({ color: lin(0xd6dde4), emissive: lin(0x2a3138), fog: false })); grp.add(mesh);
  /* weicher Schatten unter den Füssen */
  const cvs = document.createElement('canvas'); cvs.width = cvs.height = 64;
  const x = cvs.getContext('2d'), gr = x.createRadialGradient(32, 32, 2, 32, 32, 32);
  gr.addColorStop(0, 'rgba(0,0,0,.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  const sh = new T.Mesh(new T.PlaneGeometry(1.25, 0.95), new T.MeshBasicMaterial({ map: new T.CanvasTexture(cvs), transparent: true, depthWrite: false }));
  sh.rotation.x = -PI / 2; sh.position.y = 0.008; grp.add(sh);
  /* dasselbe Licht wie in der Hauptszene */
  bgScene.add(new T.HemisphereLight(0xdcebf8, 0x202a35, 0.42));
  const l1 = new T.DirectionalLight(0xfff6ea, 0.95); l1.position.copy(sun.position); bgScene.add(l1);
  const l2 = new T.DirectionalLight(0x9cc8ff, 0.4); l2.position.copy(rim.position); bgScene.add(l2);

  /* Zwilling für das Hilfsbild: schreibt die Nummer 255 und die Tiefe, sonst unsichtbar. Ohne Schnittebenen, wie die Figur selbst */
  const occ = new T.Mesh(geo, new T.ShaderMaterial({
    vertexShader: 'void main() {\n\tgl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );\n}',
    fragmentShader: 'void main() {\n\tfloat z = gl_FragCoord.z * 255.0;\n\tgl_FragColor = vec4( 1.0, floor( z ) / 255.0, fract( z ), 1.0 );\n}'
  }));
  occ.rotation.y = YAW; occ.visible = false; occ.userData.occ = true; scene.add(occ);

  /* Standort. Dazu die Stützpunkte für das Einpassen der Kamera: Figur samt Masslinie und Schild daneben */
  const pts = new Float32Array(48);
  function place(x, z) {
    at.set(x, FLOOR, z); grp.position.copy(at); occ.position.copy(at); grp.updateMatrixWorld(true); occ.updateMatrixWorld(true);
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, cs = Math.cos(a), sn = Math.sin(a); pts.set([x + 0.5 * cs, FLOOR, z + 0.5 * sn, x + 0.62 * cs, FLOOR + HGT + 0.14, z + 0.62 * sn], i * 6); }
  }
  /* vorn vor dem Einlauf, auf der von der Schrägansicht abgewandten Seite: dort steht sie im Bild unten links neben dem Einlaufring,
     fast gleich weit weg wie die breiteste Stelle der Gondel, und verdeckt nichts vom aufgeschnittenen Teil */
  place(-2.25, -1.15);
  return { HGT, at, grp, mesh, occ, pts, place };
})();
