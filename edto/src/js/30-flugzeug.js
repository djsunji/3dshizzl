// Das Flugzeug: Boeing 777-300ER, prozedural gebaut, in ATPLReady-Bemalung
// (weiss, Schriftzug hinter der vorderen Tür, dunkelblaues Seitenleitwerk mit dem AR-Rund wie bei der E195-E2 der Reihe).
// Masse nach Boeing (777 Airplane Characteristics for Airport Planning): Länge 73,9 m, Spannweite 64,8 m mit den schrägen
// Flügelspitzen (raked wingtips), Rumpfdurchmesser 6,2 m, Pfeilung 31,6°, Höhenleitwerk 21,5 m, GE90-115B mit 3,25 m Fan.
// Typisch 777: grosse runde Triebwerke weit vor dem Flügel, keine Winglets, Heckkonus als senkrechte Klinge (APU-Auslass).
// Rahmen des Modells in Metern: x nach vorn, y nach oben, z nach rechts (Steuerbord). Ursprung etwa im Schwerpunkt.
// Eigenständig (braucht nur T, TAU, DEG und V), damit andere Modelle die 777 übernehmen können.
const TWIN = (() => {
  const L = 73.9, R = 3.1, X0 = 34; // Rumpflänge, Radius, Abstand Nase–Ursprung
  const root = new T.Group();
  const mat = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.42, metalness: 0.08 }, o || {}));
  const M = { white: mat('#f4f6f9'), grey: mat('#c9d0da', { roughness: 0.5 }), dark: mat('#2b3442', { roughness: 0.6 }), navy: mat('#0b1f5e', { roughness: 0.38 }), metal: mat('#9aa3ad', { metalness: 0.6, roughness: 0.32 }), inlet: mat('#1a2230', { roughness: 0.7 }), wing: mat('#dfe4ea', { roughness: 0.48 }) };

  /* ---------- Rumpf mit Bemalung ---------- */
  // Querschnitt: Kreis mit Radius r(s) um die Mittellinie in der Höhe zc(s); s = Abstand von der Nase
  // Querschnitt: Ellipse mit den Halbachsen ry (oben–unten) und rz (seitlich) um die Mittellinie in der Höhe zc(s);
  // s = Abstand von der Nase. Hinten wird der Konus seitlich schmaler als hoch: die «Klinge» der 777.
  const NOSE = 8, TAIL0 = 51.5;
  const ryOf = s => s < NOSE ? R * Math.pow(1 - Math.pow(1 - s / NOSE, 2.2), 0.5) : s < TAIL0 ? R : (() => { const u = (s - TAIL0) / (L - TAIL0); return R * Math.pow(1 - u, 0.92) + 0.62 * u; })();
  const rzOf = s => s < TAIL0 ? ryOf(s) : (() => { const u = (s - TAIL0) / (L - TAIL0); return R * Math.pow(1 - u, 1.12) + 0.2 * u; })();
  const zcOf = s => s < NOSE ? -0.6 * Math.pow(1 - s / NOSE, 2) : s < TAIL0 ? 0 : (R - ryOf(s)) * 0.84;
  const rOf = ryOf;
  const fusTex = (() => {
    const W = 4096, H = 1024, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    const X = s => s / L * W, Y = th => (1 - th / TAU) * H; // th: Winkel ab oben, im Uhrzeigersinn von vorn gesehen (π/2 = rechts)
    g.fillStyle = '#f4f6f9'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#d3d9e2'; g.fillRect(0, Y(Math.PI * 1.3), W, Y(Math.PI * 0.7) - Y(Math.PI * 1.3)); // Bauch
    // Fensterreihen und Türen auf beiden Seiten
    for (const side of [1, -1]) {
      const thW = side > 0 ? Math.PI / 2 - 0.34 : Math.PI * 1.5 + 0.34, yW = Y(thW);
      g.fillStyle = '#26324a';
      for (let s = 9.4; s < 63.6; s += 0.98) { if ([[18.0, 20.1], [39.5, 41.6], [52.0, 54.1]].some(([a, b]) => s > a && s < b)) continue; g.beginPath(); g.ellipse(X(s), yW, 6, 12, 0, 0, TAU); g.fill(); }
      g.strokeStyle = '#9aa6b6'; g.lineWidth = 3;
      for (const s of [7.9, 19.05, 40.55, 53.05, 64.4]) { const y0 = Y(side > 0 ? Math.PI / 2 - 0.78 : Math.PI * 1.5 + 0.78), y1 = Y(side > 0 ? Math.PI / 2 + 0.22 : Math.PI * 1.5 - 0.22); g.beginPath(); g.roundRect ? g.roundRect(X(s - 0.55), Math.min(y0, y1), X(1.1), Math.abs(y1 - y0), 8) : g.rect(X(s - 0.55), Math.min(y0, y1), X(1.1), Math.abs(y1 - y0)); g.stroke(); }
    }
    // Cockpitfenster
    g.fillStyle = '#1b2433';
    for (const side of [1, -1]) {
      const p = [[3.6, 0.42], [4.75, 0.36], [5.35, 0.62], [5.15, 1.02], [4.35, 1.02], [3.55, 0.78]];
      g.beginPath(); p.forEach(([s, th], i) => { const t = side > 0 ? th : TAU - th; i ? g.lineTo(X(s), Y(t)) : g.moveTo(X(s), Y(t)); }); g.closePath(); g.fill();
    }
    g.fillRect(X(3.55), Y(0.36), X(1.15), Y(0) - Y(0.36)); g.fillRect(X(3.55), Y(TAU) , X(1.15), Y(TAU - 0.36) - Y(TAU));
    // Schriftzug «ATPLReady» oberhalb der Fenster: die Haut läuft in u andersherum, darum gespiegelt; rechts zusätzlich um 180° gedreht
    const title = (side) => {
      const s0 = 10.6, s1 = 26.5, th = side > 0 ? Math.PI / 2 - 0.62 : Math.PI * 1.5 + 0.62, h = Y(0) - Y(0.42);
      g.save(); g.translate(X((s0 + s1) / 2), Y(th)); if (side > 0) g.rotate(Math.PI);
      g.font = `600 ${Math.round(h * 0.95)}px Montserrat, "Avenir Next", "Segoe UI", Arial, sans-serif`; g.textBaseline = 'middle';
      const wA = g.measureText('ATPL').width, wR = g.measureText('Ready').width, sc = Math.min(1, (X(s1) - X(s0)) / (wA + wR));
      g.scale(-sc, 1); g.fillStyle = '#0b1f5e'; g.fillText('ATPL', -(wA + wR) / 2, 0); g.fillStyle = '#1f86f2'; g.fillText('Ready', -(wA + wR) / 2 + wA, 0); g.restore();
    };
    title(1); title(-1);
    // dunkelblauer Schwanz hinten oben (geht ins Seitenleitwerk über)
    g.fillStyle = '#0b1f5e'; g.beginPath(); g.moveTo(X(55.5), Y(TAU)); g.lineTo(X(L), Y(TAU)); g.lineTo(X(L), Y(TAU - 1.3)); g.quadraticCurveTo(X(61), Y(TAU - 0.4), X(55.5), Y(TAU)); g.fill();
    g.beginPath(); g.moveTo(X(55.5), Y(0)); g.lineTo(X(L), Y(0)); g.lineTo(X(L), Y(1.3)); g.quadraticCurveTo(X(61), Y(0.4), X(55.5), Y(0)); g.fill();
    const t = new T.CanvasTexture(c); t.anisotropy = 8; return t;
  })();
  const fus = (() => {
    const NS = 110, NQ = 56, pos = [], uv = [], idx = [];
    for (let i = 0; i <= NS; i++) {
      const u = i / NS, s = L * (u < 0.15 ? Math.pow(u / 0.15, 1.6) * 0.15 : u); const ry = ryOf(s), rz = rzOf(s), zc = zcOf(s);
      for (let k = 0; k <= NQ; k++) { const th = k / NQ * TAU; pos.push(X0 - s, zc + ry * Math.cos(th), rz * Math.sin(th)); uv.push(s / L, th / TAU); }
    }
    for (let i = 0; i < NS; i++) for (let k = 0; k < NQ; k++) { const a = i * (NQ + 1) + k, b = a + NQ + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    return new T.Mesh(g, mat('#ffffff', { map: fusTex, roughness: 0.36 }));
  })();
  root.add(fus);

  /* ---------- Flügel, Leitwerk: Profile zwischen Stationen ---------- */
  // st: [{ x (Vorderkante), y, z, c (Tiefe), t (Dicke/Tiefe) }]; th: Dickenrichtung 'y' (Flügel) oder 'z' (Seitenleitwerk)
  const NACA = x => 5 * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x * x * x - 0.1036 * x * x * x * x);
  function loft(st, th, m, mirror) {
    const NC = 18, pts = [];
    for (let k = 0; k <= NC; k++) { const b = k / NC * Math.PI; pts.push((1 - Math.cos(b)) / 2); }
    const ring = []; // oben von vorn nach hinten, dann unten von hinten nach vorn
    pts.forEach(x => ring.push([x, 1])); for (let k = pts.length - 2; k > 0; k--) ring.push([pts[k], -1]);
    const pos = [], idx = [], nr = ring.length, sz = mirror ? -1 : 1;
    st.forEach(s => ring.forEach(([x, sd]) => {
      const camber = th === 'y' ? 0.018 * s.c * 4 * x * (1 - x) : 0, d = sd * s.t * s.c * NACA(x) + camber;
      pos.push(s.x - x * s.c, s.y + (th === 'y' ? d : 0), sz * (s.z + (th === 'z' ? d : 0)));
    }));
    for (let i = 0; i + 1 < st.length; i++) for (let k = 0; k < nr; k++) { const a = i * nr + k, b = i * nr + (k + 1) % nr, c = a + nr, d = b + nr; if (mirror) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c); }
    // Endkappen
    const cap = (i, flip) => { const base = i * nr; for (let k = 1; k < nr - 1; k++) { const tri = [base, base + k, base + k + 1]; if (flip !== !!mirror) tri.reverse(); idx.push(...tri); } };
    cap(0, true); cap(st.length - 1, false);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    return new T.Mesh(g, m);
  }
  const yW = -R * 0.5, dih = Math.tan(6 * DEG);
  // Stationen: Abstand von der Mitte, Vorderkante ab Nase, Tiefe, Dicke; aussen die schräge Spitze (raked wingtip), kein Winglet
  const wingSt = [[0.4, 25.8, 14.6, 0.15], [3.1, 26.4, 13.8, 0.14], [11.2, 31.8, 8.6, 0.12], [22.0, 38.8, 5.3, 0.105], [29.4, 43.6, 3.7, 0.1], [32.4, 47.6, 1.4, 0.09]]
    .map(([z, s, c, t]) => ({ z, x: X0 - s, y: yW + Math.max(0, z - 3.1) * dih, c, t }));
  for (const m of [false, true]) root.add(loft(wingSt, 'y', M.wing, m));
  // Flügelwurzelverkleidung (Belly fairing)
  const fair = new T.Mesh(new T.SphereGeometry(1, 32, 16), M.grey); fair.scale.set(12.5, 1.6, 3.2); fair.position.set(X0 - 33, -R * 0.6, 0); root.add(fair);
  // Höhenleitwerk
  const htpSt = [[0.6, -59.6, 7.4, 0.11], [1.8, -60.4, 6.8, 0.11], [10.75, -67.4, 2.4, 0.1]].map(([z, x, c, t]) => ({ z, x: X0 + x, y: 0.75 + z * Math.tan(7 * DEG), c, t }));
  for (const m of [false, true]) root.add(loft(htpSt, 'y', M.white, m));
  // Seitenleitwerk (Spannweite nach oben: z der Stationen = Höhe, mit th 'z' bleibt die Dicke seitlich)
  const fin = (() => {
    const st = [[2.2, -56.0, 11.0, 0.11], [3.2, -57.0, 10.2, 0.11], [12.3, -65.8, 4.2, 0.1]];
    const NC = 18, pts = []; for (let k = 0; k <= NC; k++) { const b = k / NC * Math.PI; pts.push((1 - Math.cos(b)) / 2); }
    const ring = []; pts.forEach(x => ring.push([x, 1])); for (let k = pts.length - 2; k > 0; k--) ring.push([pts[k], -1]);
    const pos = [], idx = [], nr = ring.length;
    st.forEach(([h, x, c, t]) => ring.forEach(([u, sd]) => pos.push(X0 + x - u * c, h, sd * t * c * NACA(u))));
    for (let i = 0; i + 1 < st.length; i++) for (let k = 0; k < nr; k++) { const a = i * nr + k, b = i * nr + (k + 1) % nr, c = a + nr, d = b + nr; idx.push(a, c, b, b, c, d); }
    const base = (st.length - 1) * nr; for (let k = 1; k < nr - 1; k++) idx.push(base, base + k + 1, base + k);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    return new T.Mesh(g, M.navy);
  })();
  root.add(fin);
  // AR-Rund auf beiden Seiten des Seitenleitwerks
  const logoTex = (() => {
    const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), Rr = S / 2;
    g.strokeStyle = '#fff'; g.lineWidth = S * 0.045; g.beginPath(); g.arc(Rr, Rr, Rr - S * 0.03, 0, TAU); g.stroke();
    g.fillStyle = '#fff'; g.font = `500 ${Math.round(S * 0.56)}px Montserrat, "Avenir Next", Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('AR', Rr, Rr + S * 0.03);
    const t = new T.CanvasTexture(c); t.anisotropy = 8; return t;
  })();
  const logoMat = new T.MeshBasicMaterial({ map: logoTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  for (const sd of [1, -1]) { const p = new T.Mesh(new T.PlaneGeometry(2.8, 2.8), logoMat); p.position.set(X0 - 62.6, 7.4, sd * 0.4); p.rotation.y = sd > 0 ? 0 : Math.PI; root.add(p); }

  /* ---------- Triebwerke ---------- */
  const ENG = [];
  // GE90-115B: Fan 3,25 m, Gondel rund 4 m dick und 7,3 m lang, weit vor der Flügelvorderkante
  function engine(sd) {
    const g = new T.Group(), zc = 9.6 * sd, xf = X0 - 26.4, yc = yW + (9.6 - 3.1) * dih - 2.75;
    const prof = [[0, 1.82], [0.15, 1.95], [0.6, 2.02], [2.8, 2.03], [5.2, 1.86], [6.9, 1.52], [7.3, 1.46]].map(([x, r]) => new T.Vector2(r, -x));
    const nac = new T.Mesh(new T.LatheGeometry(prof, 56), M.white); nac.rotation.z = -Math.PI / 2; g.add(nac);
    // Lippe innen dunkel, Fan mit 22 breiten Schaufeln und Spinner
    const lip = new T.Mesh(new T.CylinderGeometry(1.8, 1.8, 1.0, 56, 1, true), M.inlet); lip.rotation.z = Math.PI / 2; lip.position.x = -0.45; g.add(lip);
    const fan = new T.Group(); fan.position.x = -0.85; g.add(fan);
    const bladeG = new T.BoxGeometry(0.06, 1.42, 0.36); bladeG.translate(0, 0.92, 0);
    for (let k = 0; k < 22; k++) { const b = new T.Mesh(bladeG, M.metal); b.rotation.x = k / 22 * TAU; b.rotateY(0.6); fan.add(b); }
    const hub = new T.Mesh(new T.ConeGeometry(0.5, 1.1, 32), M.metal); hub.rotation.z = -Math.PI / 2; hub.position.x = 0.45; fan.add(hub);
    const disc = new T.Mesh(new T.CircleGeometry(1.8, 56), M.inlet); disc.rotation.y = -Math.PI / 2; disc.position.x = -1.05; g.add(disc);
    // Kernstrom-Düse und Abgaskegel
    const core = new T.Mesh(new T.CylinderGeometry(1.05, 1.28, 1.8, 40, 1, true), M.metal); core.rotation.z = Math.PI / 2; core.position.x = -8.1; g.add(core);
    const plug = new T.Mesh(new T.ConeGeometry(0.72, 2.2, 32), M.dark); plug.rotation.z = Math.PI / 2; plug.position.x = -9.9; g.add(plug);
    // Pylon zum Flügel
    const py = new T.Mesh(new T.BoxGeometry(7.6, 2.4, 0.6), M.white); py.position.set(-4.6, 1.95, 0); g.add(py);
    g.position.set(xf, yc, zc); root.add(g);
    const e = { g, fan, sd, spin: 0, on: true, pos: () => V(xf - 9, yc, zc) }; ENG.push(e); return e;
  }
  engine(-1); engine(1);

  /* ---------- Lichter ---------- */
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
  const light = (c, p, s) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: c, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); sp.position.copy(p); sp.scale.setScalar(s); root.add(sp); return sp; };
  const tipR = wingSt[wingSt.length - 1], LT = {
    red: light('#ff3030', V(tipR.x - 0.3, tipR.y, -tipR.z), 1.6), green: light('#30ff60', V(tipR.x - 0.3, tipR.y, tipR.z), 1.6), tail: light('#ffffff', V(X0 - L + 0.2, zcOf(L - 0.2), 0), 2),
    bcnT: light('#ff2020', V(X0 - 27, R + 0.2, 0), 3), bcnB: light('#ff2020', V(X0 - 22, -R - 0.15, 0), 3),
    strL: light('#ffffff', V(tipR.x - 0.9, tipR.y, -tipR.z), 2.8), strR: light('#ffffff', V(tipR.x - 0.9, tipR.y, tipR.z), 2.8),
  };
  function lights(t) {
    const b = (t % 1.2) < 0.12, s = (t % 1.0) < 0.06;
    LT.bcnT.visible = LT.bcnB.visible = b; LT.strL.visible = LT.strR.visible = s;
  }
  // Triebwerke drehen (ein ausgefallenes dreht im Fahrtwind langsam mit: windmilling)
  function spin(dt) { for (const e of ENG) { e.spin += dt * (e.on ? 38 : 3.2); e.fan.rotation.x = e.spin; } }
  root.traverse(o => { if (o.isMesh) { o.castShadow = false; } });
  return { root, ENG, spin, lights, L, span: 64.8, name: 'Boeing 777-300ER' };
})();
