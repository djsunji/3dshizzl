// Feuerwache mit drei offenen Toren zum Rollweg: Fahrzeughalle, Bürotrakt, Schlauchturm, Vorplatz.
const FST = {};
{
  const ribT = (a, b, c) => canvasTex(128, 128, (g, w, h) => { for (let i = 0; i < 8; i++) { const q = g.createLinearGradient(i * 16, 0, i * 16 + 16, 0); q.addColorStop(0, a); q.addColorStop(0.18, b); q.addColorStop(0.75, b); q.addColorStop(1, c); g.fillStyle = q; g.fillRect(i * 16, 0, 16, h); } }).t;
  const rep = (t, m) => { t.wrapS = t.wrapT = T.RepeatWrapping; return new T.MeshStandardMaterial(Object.assign({ map: t }, m)); };
  // Quader mit Bild in Metern statt je Fläche gestreckt
  const box = (l, h, w, m, p, pos, s) => { const g = new T.BoxGeometry(l, h, w), u = g.attributes.uv, D = [[w, h], [w, h], [l, w], [l, w], [l, h], [l, h]]; for (let i = 0; i < 24; i++) { const d = D[i >> 2]; u.setXY(i, u.getX(i) * d[0] / s, u.getY(i) * d[1] / s); } return mesh(g, m, p, pos); };
  const RED = rep(ribT('#6d1a17', '#a62a25', '#c23b34'), { roughness: 0.55, metalness: 0.15 }), GRY = rep(ribT('#a5abb1', '#d6dade', '#eef0f2'), { roughness: 0.6, metalness: 0.15 }), dk = mStd('#33383e', { roughness: 0.75 }), rf = mStd('#4d555d', { roughness: 0.6, metalness: 0.3 }), inn = mStd('#c3c9ce', { roughness: 0.9 }), fr = mStd('#2a2f35', { roughness: 0.5, metalness: 0.4 }), flo = mStd('#6f757b', { roughness: 0.45 }), strip = mStd('#ffffff', { emissive: '#fff6e0', emissiveIntensity: 2.2 }), con = mStd('#b9b8b2', { roughness: 0.9 });
  const door = new T.MeshStandardMaterial({ roughness: 0.4, metalness: 0.5, map: canvasTex(256, 64, (g, w, h) => { for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#e9ecee' : '#dfe3e6'; g.fillRect(0, i * 16, w, 16); g.fillStyle = '#9aa2a9'; g.fillRect(0, i * 16 + 14, w, 2); } }).t });
  const sign = canvasTex(2048, 192, (c, w, h) => { c.fillStyle = '#fff'; c.font = '800 148px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('AIRPORT FIRE SERVICE', w / 2, h / 2 + 8); }).t; sign.anisotropy = 16;
  const mark = canvasTex(1024, 768, (g, w, h) => { const X = x => (x + 14) / 28 * w; g.strokeStyle = '#e9bc1f'; g.lineWidth = 7; for (const x of [-7, 0, 7]) { g.beginPath(); g.moveTo(X(x), 0); g.lineTo(X(x), h * 0.655); g.stroke(); } g.strokeStyle = '#d8dcdf'; g.lineWidth = 6; for (const x of [-10.4, -3.5, 3.5, 10.4]) { g.beginPath(); g.moveTo(X(x), 0); g.lineTo(X(x), h * 0.62); g.stroke(); }
    g.save(); g.beginPath(); g.rect(X(-10.4), h * 0.66, X(10.4) - X(-10.4), h * 0.13); g.clip(); g.strokeStyle = 'rgba(224,58,48,.95)'; g.lineWidth = 12; for (let x = -200; x < w + 200; x += 44) { g.beginPath(); g.moveTo(x, h * 0.66); g.lineTo(x + 110, h * 0.80); g.stroke(); } g.restore(); g.strokeStyle = '#e03a30'; g.lineWidth = 7; g.strokeRect(X(-10.4), h * 0.66, X(10.4) - X(-10.4), h * 0.13);
    g.fillStyle = '#eef1f3'; g.font = '800 58px ' + FONT; g.textAlign = 'center'; g.fillText('KEEP CLEAR', w / 2, h * 0.90);
    g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 2600; i++) { g.fillStyle = 'rgba(0,0,0,' + (0.15 + rnd() * 0.5) + ')'; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 5, 1 + rnd() * 3); } }).t; mark.anisotropy = 16;
  for (const k in NF.STATIONS) {
    const g = group(LAND, [NF.STATIONS[k].x, 0, -252]), bx = (l, h, w, m, x, y, z) => mesh(new T.BoxGeometry(l, h, w), m, g, [x, y, z]), cy = (r, h, m, x, y, z, rot) => mesh(new T.CylinderGeometry(r, r, h, 14), m, g, [x, y, z], rot);
    /* Halle: Boden, Wände mit Trapezblech, Dach mit Attika */
    bx(25, 0.06, 20, flo, 0, 0.03, 0); bx(24.6, 7.2, 0.3, inn, 0, 3.6, -9.7); for (const x of [-12.0, 12.0]) bx(0.2, 7.2, 19.6, inn, x, 3.6, 0); for (const x of [-12.35, 12.35]) box(0.5, 7.3, 20.4, GRY, g, [x, 3.65, 0], 2.4); box(25.2, 7.3, 0.4, GRY, g, [0, 3.65, -10], 2.4);
    bx(25.6, 0.35, 20.8, rf, 0, 7.55, 0); for (const z of [-10.3, 10.35]) bx(25.9, 0.75, 0.3, rf, 0, 7.95, z); for (const x of [-12.8, 12.8]) bx(0.3, 0.75, 20.9, rf, x, 7.95, 0);
    for (const x of [-11.05, 11.05]) box(3.1, 7.6, 0.5, RED, g, [x, 3.8, 10], 2.0); for (const x of [-3.5, 3.5]) box(1.35, 7.6, 0.5, RED, g, [x, 3.8, 10], 2.0); box(25.1, 1.95, 0.56, RED, g, [0, 6.63, 10.02], 2.0);
    mesh(new T.PlaneGeometry(16.5, 1.55), new T.MeshStandardMaterial({ map: sign, transparent: true, roughness: 0.4, emissive: new T.Color(1, 1, 1), emissiveMap: sign, emissiveIntensity: 0.12 }), g, [0, 6.68, 10.34]);
    for (const [i, x] of [-7, 0, 7].entries()) {
      // Tor: Rahmen, aufgerolltes Tor als Rest unter dem Sturz, Führungsschienen, Nummer, Leuchte
      for (const s of [-1, 1]) { bx(0.14, 5.7, 0.62, fr, x + s * 2.84, 2.85, 10.02); bx(0.08, 5.6, 0.2, TM.al, x + s * 2.72, 2.8, 9.7); cy(0.09, 1.0, TM.yel, x + s * 3.3, 0.5, 10.9); cy(0.093, 0.16, fr, x + s * 3.3, 0.62, 10.9); } bx(5.8, 0.14, 0.62, fr, x, 5.64, 10.02); mesh(new T.BoxGeometry(5.5, 0.55, 0.1), door, g, [x, 5.32, 9.75]); bx(5.5, 0.08, 0.12, TM.dk, x, 5.02, 9.75);
      cy(0.40, 0.05, TM.wh, x + 3.5, 4.55, 10.29, [Math.PI / 2, 0, 0]); if (i < 3) mesh(new T.PlaneGeometry(0.62, 0.62), txtM(String(i + 1), 128, 128, 104, '#20262d'), g, [x + 3.5, 4.55, 10.33]); bx(0.5, 0.14, 0.34, fr, x, 5.86, 10.5); bx(0.42, 0.03, 0.26, strip, x, 5.78, 10.5);
      for (const s of [-1, 1]) bx(0.12, 0.015, 17, TM.yel, x + s * 1.95, 0.075, 0.5); for (const z of [-6, -1, 4]) bx(0.22, 0.08, 3.2, strip, x, 6.9, z);
    }
    for (let i = 0; i < 6; i++) { const x = -10.4 + i * 4.15; bx(0.3, 0.35, 19.4, rf, x, 7.18, 0); }                                                     // Dachträger
    // Spinde mit Einsatzkleidung, Schlauchregal an der Rückwand
    for (let i = 0; i < 17; i++) { const x = -10.8 + i * 1.35; bx(1.25, 2.1, 0.5, i % 2 ? TM.red : dk, x, 1.1, -9.25); bx(0.5, 1.1, 0.12, mStd('#c9a868', { roughness: 0.9 }), x, 1.25, -8.95); const h = mesh(new T.SphereGeometry(0.16, 12, 8), TM.yel, g, [x, 2.32, -9.1]); h.scale.y = 0.8; }
    /* Bürotrakt mit Fensterband */
    box(14, 5.6, 14, GRY, g, [-19.7, 2.8, 1], 2.4); bx(14.4, 0.6, 14.4, rf, -19.7, 5.75, 1); bx(14.06, 0.5, 14.06, dk, -19.7, 0.25, 1); for (const y of [1.75, 4.1]) { bx(12.6, 1.35, 0.1, WINL, -19.7, y, 8.02); for (let i = 0; i <= 7; i++) bx(0.12, 1.5, 0.2, fr, -26 + i * 1.8, y, 8.04); for (const s of [-1, 1]) bx(12.8, 0.1, 0.24, fr, -19.7, y + s * 0.72, 8.05); bx(0.1, 1.35, 12, WINL, -26.72, y, 1); }
    bx(1.5, 2.3, 0.14, WINL, -14.4, 1.2, 8.06); bx(2.2, 0.12, 1.4, rf, -14.4, 2.7, 8.6); bx(0.08, 2.3, 0.18, fr, -14.4, 1.2, 8.08);
    /* Schlauchturm mit Lamellen */
    box(5, 15, 5, RED, g, [15.6, 7.5, -5], 2.0); bx(3.4, 3.0, 5.12, dk, 15.6, 12.2, -5); bx(5.12, 3.0, 3.4, dk, 15.6, 12.2, -5); for (let i = 0; i < 10; i++) { bx(3.5, 0.12, 5.3, TM.al, 15.6, 10.85 + i * 0.3, -5).rotation.x = 0; bx(5.3, 0.12, 3.5, TM.al, 15.6, 10.85 + i * 0.3, -5); } bx(5.6, 0.4, 5.6, rf, 15.6, 15.2, -5); cy(0.05, 5, TM.al, 15.6, 17.8, -5); for (const y of [17.4, 18.6]) bx(1.4, 0.04, 0.04, TM.al, 15.6, y, -5);
    /* Vorplatz: Markierung, Fahnen, Leuchten, Hydrant */
    const mk = mesh(new T.PlaneGeometry(28, 21), new T.MeshStandardMaterial({ map: mark, transparent: true, roughness: 0.9, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -14 }), g, [0, 0.02, 20.8], [-Math.PI / 2, 0, 0]); mk.renderOrder = 0;
    NDIM.push([mk.material, 0.5]); for (const [x, c] of [[-29.5, '#c4161c'], [-32, '#f2f4f6']]) { cy(0.06, 9, TM.al, x, 4.5, 9); const f = sheet(14, 4, (a, b) => [x + 0.08 + a * 2.3, 7.3 + b * 1.45 - 0.18 * a, 9 + 0.20 * Math.sin(a * 7) * a], mStd(c, { roughness: 0.8, side: T.DoubleSide }), g); }
    cy(0.13, 0.75, TM.red, 14.3, 0.38, 9.4); mesh(new T.SphereGeometry(0.15, 14, 8), TM.red, g, [14.3, 0.78, 9.4]); cy(0.06, 0.42, TM.al, 14.3, 0.55, 9.4, [0, 0, Math.PI / 2]); bx(8, 0.16, 0.3, con, -19.7, 0.08, 9.6);
    bake(g); g.traverse(o => { if (o.isMesh) { o.castShadow = o !== mk; o.receiveShadow = true; } }); FST[k] = g;
  }
}
