// Markierungen: Belag der TLOF, Rand, gelber Kreis, H, Spitalkreuz, Masse und D-Wert, Zielpunkt, Randmarken der FATO, Pfeile, Name, Rollweg.
const MKG = { field: group(ORT.field), deck: group(ORT.deck, [0, 32, 0]) };
const HF = '800 100px Inter, Arial, sans-serif';
// Zeichnet auf eine quadratische Tafel mit Seite w Metern; Bildoberkante zeigt nach +x (so sieht sie der Pilot im Anflug)
function tafel(parent, w, px, draw, x, y, z, o) {
  const k = canvasTex(px, px), g = k.g, q = px / w; g.translate(px / 2, px / 2); g.scale(q, q); draw(g); k.t.needsUpdate = true;
  const m = new T.Mesh(new T.PlaneGeometry(w, w), mStd('#ffffff', Object.assign({ map: k.t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, roughness: 0.9 }, o))); m.rotation.set(-PI / 2, 0, -PI / 2); m.position.set(x, y, z); m.receiveShadow = true; m.raycast = () => {}; m.renderOrder = 2; parent.add(m); return m;
}
// H: 3 m hoch, 1.8 m breit, Strich 0.4 m (Pisten-FATO dreimal so gross)
function malH(g, c, f, rot) { f = f || 1; g.save(); if (rot) g.rotate(rot); g.fillStyle = c; const h = 3 * f, w = 1.8 * f, s = 0.4 * f; g.fillRect(-w / 2, -h / 2, s, h); g.fillRect(w / 2 - s, -h / 2, s, h); g.fillRect(-w / 2, -s / 2, w, s); g.restore(); }
function txt(g, t, x, y, h, c, al) { g.save(); g.translate(x, y); const k = h / 73; g.scale(k, k); g.font = HF; g.fillStyle = c || '#fff'; g.textAlign = al || 'center'; g.textBaseline = 'alphabetic'; g.fillText(t, 0, 36.5); g.restore(); }
const kreis = (g, r, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); };
function zielpunkt(g) { const a = 9, h = a * Math.sqrt(3) / 2, t = 1, P = [[0, -h * 2 / 3], [a / 2, h / 3], [-a / 2, h / 3]], q = 1 - t * 2 * Math.sqrt(3) / a; g.fillStyle = '#fff'; g.beginPath(); P.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.closePath(); P.slice().reverse().forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0] * q, p[1] * q)); g.closePath(); g.fill(); }
const fleck = (g, w, R) => { for (let i = 0; i < 260; i++) { const s = w * (0.03 + 0.08 * R()), x = (R() - 0.5) * w, y = (R() - 0.5) * w, c = R() < 0.55 ? '0,0,0' : '255,255,255', q = g.createRadialGradient(x, y, 0, x, y, s); q.addColorStop(0, `rgba(${c},.05)`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - s, y - s, 2 * s, 2 * s); } };
let mkKey = '';
function mkSync() {
  curFlight(); const d = DI, roof = isRoof(), k = [S.heli, S.cls, S.site, S.lay, S.fault].join('|'); if (k === mkKey) return; mkKey = k; const G = MKG[S.site];
  for (const g of Object.values(MKG)) for (const c of g.children.slice()) { g.remove(c); c.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material.map) { o.material.map.dispose(); o.material.dispose(); } }); }
  const F = S.fault, [px, pz] = padXZ(), hoch = d.D < 15 ? 0.6 : 0.9, R = rnd(99), PX2 = COARSE ? 1024 : 2048, big = d.lang ? 3 : 1;
  const dreh = F === 'hrot' ? PI / 2 : 0, mass = F === 'mass' ? String(Math.round(HELI[S.heli].m * 1000)) : d.mass + 't';
  // Pisten-FATO der Klasse 1: Asphalt mit weissen Strichen am Rand (1 m breit, 9 m lang) und grossem H
  if (d.lang) { const xm = (d.len - d.fato) / 2; tafel(G, d.len + 2, 2048, g => { g.fillStyle = '#5b5e61'; g.fillRect(-d.fato / 2, -d.len / 2, d.fato, d.len); fleck(g, d.fato, R); g.fillStyle = '#fff'; const n = Math.ceil((d.len - 9) / 40); for (let i = 0; i <= n; i++) { const y = lerp(-d.len / 2, d.len / 2 - 9, i / n); g.fillRect(-d.fato / 2, y, 1, 9); g.fillRect(d.fato / 2 - 1, y, 1, 9); } const q = d.fato / 5; for (const y of [-d.len / 2, d.len / 2 - 1]) for (const x of [-1, 0, 1]) g.fillRect(x * (d.fato / 2 - q / 2) - q / 2, y, q, 1); }, xm, 0.03, 0); }
  // Belag und Rand der TLOF
  if (roof) tafel(G, 27, PX2, g => { g.fillStyle = '#48515a'; g.fillRect(-13.5, -13.5, 27, 27); fleck(g, 27, R); g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 0.04; for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(-13.5, i * 3); g.lineTo(13.5, i * 3); g.moveTo(i * 3, -13.5); g.lineTo(i * 3, 13.5); g.stroke(); } }, 0, 0.02, 0, { transparent: false, depthWrite: true });
  tafel(G, Math.max(d.tlof + 3, 14), PX2, g => {
    if (!roof) { g.fillStyle = d.lang ? '#676b6e' : '#8d9091'; g.beginPath(); g.arc(0, 0, d.tlof / 2 + 0.55, 0, TAU); g.fill(); g.save(); g.clip(); fleck(g, d.tlof, R); g.restore(); }
    kreis(g, d.tlof / 2 - 0.15, 0.3, '#fff');
    const ziel = S.lay === 'aim';
    if (roof && F !== 'nocross') { g.fillStyle = '#fff'; g.fillRect(-4.5, -1.5, 9, 3); g.fillRect(-1.5, -4.5, 3, 9); }
    kreis(g, d.circle / 2 + 0.25, 0.5, F === 'circle' ? '#ffffff' : '#f2c21a');
    if (!ziel && big === 1) malH(g, roof && F !== 'nocross' ? '#d4212b' : '#ffffff', 1, dreh); if (!ziel && big > 1) malH(g, '#fff', 1);
    const rr = d.tlof / 2 - 0.45 - hoch / 2; if (rr - hoch / 2 > d.circle / 2 + 0.5) { const s = Math.SQRT1_2 * rr; txt(g, mass, 0, rr, hoch); txt(g, 'D ' + d.dval, 0, -rr, hoch); }
  }, px, d.lang ? 0.06 : 0.05, pz);
  if (roof || d.tlof / 2 - 0.45 - hoch < d.circle / 2 + 0.5) { }
  if (S.lay === 'aim') tafel(G, 14, 1024, g => { zielpunkt(g); malH(g, '#fff', 1, dreh); }, 0, 0.04, 0);
  // Randmarken der FATO: 30 cm × 1.5 m, 1.5 bis 2 m Abstand
  if (!d.lang) { const r = d.fato / 2 - 0.15, n = Math.round(TAU * r / 3.25), g = new T.RingGeometry(r - 0.15, r + 0.15, 4, 1, 0, 1.5 / r), m = new T.InstancedMesh(g, mStd('#f7f7f5', { polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, side: T.DoubleSide }), n), q = new T.Matrix4(), l = new T.Matrix4().makeRotationX(-PI / 2); for (let i = 0; i < n; i++) m.setMatrixAt(i, q.makeRotationY(i / n * TAU).multiply(l)); m.position.y = 0.05; m.receiveShadow = true; m.raycast = () => {}; if (!roof || d.fato < 27) G.add(m); }
  // Pfeil für die Anflugrichtung: Strich 50 cm breit, mindestens 3 m lang
  { const a = d.tlof / 2 + 0.9, b = (roof ? 13.3 : -d.x0 - 0.3), Lp = Math.max(3.4, Math.min(6.2, b - a)), xm = d.lang ? 0 : -(S.lay === 'aim' ? 6.4 : a) - Lp / 2; if (!d.lang) tafel(G, 7, 256, g => { g.fillStyle = '#fff'; g.fillRect(-0.25, -Lp / 2 + 1.1, 0.5, Lp - 1.1); g.beginPath(); g.moveTo(0, -Lp / 2); g.lineTo(0.8, -Lp / 2 + 1.4); g.lineTo(-0.8, -Lp / 2 + 1.4); g.closePath(); g.fill(); }, xm, 0.05, 0); G.userData.pfeil = [xm, Lp]; }
  if (!roof) {
    // Name des Heliports, Rollmarkierung, Standplätze
    if (!d.lang) tafel(G, 16, 512, g => { txt(g, 'WALDAU', 0, 0, 1.5); }, d.hw + 2.6, 0.04, 0);
    const c = bau(), ge = '#f0c22a', y = 0.03; c.box(ge, 0, y, (d.hw + ZT - 9) / 2, 0.15, 0.01, ZT - 9 - d.hw); for (const s of [-1, 1]) { for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * PI / 2; c.box(ge, s * (9 - 9 * Math.cos(a)), y, ZT - 9 + 9 * Math.sin(a), 0.15, 0.01, 1.22, s * (a)); } c.box(ge, s * (9 + 40) / 2, y, ZT, 31, 0.01, 0.15); }
    const m = c.fertig(G); m.castShadow = false;
    STANDS.forEach(([x, z], i) => { if (S.lay === 'aim' && !i) return; tafel(G, d.stand + 1, 1024, g => { kreis(g, d.stand / 2 - 0.15, 0.3, '#fff'); kreis(g, d.circle / 2 + 0.25, 0.5, '#f2c21a'); txt(g, String(i + 1), 0, -d.stand / 2 + 1.4, 1.2, '#f2c21a'); }, x, 0.05, z); });
  }
  const sk = S.fault === 'sock' ? [roof ? 6 : -3, roof ? -10.2 : -d.hw + 2.2] : roof ? [-18, -11] : [-34, 33]; SACK[S.site].position.set(sk[0], (roof ? 32 : 0) + (roof && S.fault !== 'sock' ? -6 : 0), sk[1]); SACK[S.site].children[0].scale.y = roof ? (S.fault === 'sock' ? 1.6 : 4.2) : 1; const z = SACK[S.site].children[0]; z.children.forEach(c => { if (c.type === 'Group') c.scale.y = 1 / z.scale.y; });
}
