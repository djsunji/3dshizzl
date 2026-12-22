// ICAO-Saal: Versammlung (193 Sitze), Rat (40), Luftfahrtkommission (21), Sekretariat. Ein Entwurf wandert als Blatt durch die Stationen (S.t).
const HALL = { ana: V(-15.5, 0, 5), cou: V(0, 0, 6), sec: V(15, 0, 6) }, SEAT = { as: [], co: [], an: [] };
(() => {
  const fl = mesh(new T.CylinderGeometry(27, 27, 0.6, 96), mat('#5a6d92', { roughness: 0.5 }), HL, 0, -0.3, 0); fl.castShadow = false; mesh(new T.CylinderGeometry(27.6, 27.9, 0.5, 96), '#2b3856', HL, 0, -0.75, 0);
  // Versammlung: sechs gestufte Reihen im Halbkreis
  const rows = [23, 27, 31, 34, 38, 40]; let y = 0; rows.forEach((n, r) => { const R = 13.4 + r * 1.75; y = 0.35 + r * 0.55; const a0 = Math.PI * 1.06, a1 = Math.PI * 1.94;
    const sh = new T.Shape(); sh.absarc(0, 0, R + 0.95, a0 - 0.05, a1 + 0.05, false); sh.absarc(0, 0, R - 0.8, a1 + 0.05, a0 - 0.05, true); const e = new T.ExtrudeGeometry(sh, { depth: y, bevelEnabled: false, curveSegments: 48 }); e.rotateX(Math.PI / 2); mesh(e, r % 2 ? '#3d4d72' : '#46587f', HL, 0, y, 0);
    const d = new T.Shape(); d.absarc(0, 0, R - 0.42, a0, a1, false); d.absarc(0, 0, R - 0.72, a1, a0, true); const dg = new T.ExtrudeGeometry(d, { depth: 0.08, bevelEnabled: false, curveSegments: 48 }); dg.rotateX(Math.PI / 2); mesh(dg, mat('#c89a63', { roughness: 0.45 }), HL, 0, y + 0.62, 0);
    for (let i = 0; i < n; i++) { const a = lerp(a0, a1, (i + 0.5) / n); SEAT.as.push([Math.cos(a) * R, y, Math.sin(a) * R, -a - Math.PI / 2]); } });
  // Rat: Hufeisen, Öffnung zur Versammlung
  const C = HALL.cou; for (let i = 0; i < 40; i++) { const u = i / 39, L = 3.4, R = 4.6, arc = Math.PI * R, tot = arc + 2 * L; let s = u * tot, x, z, a; if (s < L) { x = -R; z = -L + s; a = Math.PI / 2; } else if (s < L + arc) { const q = Math.PI - (s - L) / R; x = Math.cos(q) * R; z = Math.sin(q) * R; a = -q - Math.PI / 2; } else { x = R; z = -(s - L - arc); a = -Math.PI / 2; } SEAT.co.push([C.x + x, 0, C.z + z, a]); }
  { const R = 3.75, sh = new T.Shape(); sh.moveTo(-R, 3.4); sh.lineTo(-R, 0); sh.absarc(0, 0, R, Math.PI, TAU, false); sh.lineTo(R, 3.4); sh.lineTo(R - 0.8, 3.4); sh.lineTo(R - 0.8, 0); sh.absarc(0, 0, R - 0.8, TAU, Math.PI, true); sh.lineTo(-R + 0.8, 3.4); const g = new T.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: false, curveSegments: 40 }); g.rotateX(-Math.PI / 2); g.rotateY(0); mesh(g, mat('#c89a63', { roughness: 0.4 }), HL, C.x, 0.66, C.z); }
  // Luftfahrtkommission: runder Tisch
  const A = HALL.ana; mesh(new T.TorusGeometry(2.5, 0.42, 10, 60), mat('#c89a63', { roughness: 0.4 }), HL, A.x, 0.68, A.z).rotation.x = Math.PI / 2; HL.children[HL.children.length - 1].scale.z = 0.25; for (let i = 0; i < 21; i++) { const a = i / 21 * TAU; SEAT.an.push([A.x + Math.cos(a) * 3.5, 0, A.z + Math.sin(a) * 3.5, -a - Math.PI / 2]); }
  // Sekretariat: Haus in Montréal, stilisiert
  const g = group(HL, HALL.sec.x, 0, HALL.sec.z); for (let i = 0; i < 9; i++) { box(g, 3.6, 0.28, 2.6, '#dfe7f2', 0, 0.2 + i * 0.55, 0); if (i < 8) box(g, 3.4, 0.27, 2.4, mat('#5f8fc4', { roughness: 0.15, metalness: 0.3 }), 0, 0.475 + i * 0.55, 0); } box(g, 4.6, 0.14, 3.6, '#9aa8bf', 0, 0.07, 0); box(g, 1.4, 1.1, 0.5, '#eef3fa', 0, 0.6, 1.4);
})();
// Menschen: Körper, Schultern und Kopf als drei Instanzen-Sätze
const bodyG = new T.CylinderGeometry(0.17, 0.24, 0.62, 10), headG = new T.SphereGeometry(0.145, 14, 10), chairG = new T.BoxGeometry(0.5, 0.75, 0.1), PPL = {};
for (const k of ['as', 'co', 'an']) { const L = SEAT[k], m = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8 }), sk = ['#f0c9a4', '#c98f63', '#8b5a3a', '#e2b088', '#5f3d28']; PPL[k] = inst(bodyG, m, L.map(s => [s[0], s[1] + 0.62, s[2]]), HL); const h = inst(headG, new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.7 }), L.map(s => [s[0], s[1] + 1.1, s[2]]), HL); L.forEach((s, i) => h.setColorAt(i, new T.Color(sk[(i * 7 + 3) % 5]))); inst(chairG, '#27324d', L.map(s => { const o = 0.3; return [s[0] - Math.sin(s[3]) * -o, s[1] + 0.62, s[2] - Math.cos(s[3]) * -o, s[3]]; }), HL); }
const PARTC = i => i < 10 ? '#e0a21b' : i < 22 ? '#2f9e6e' : i < 36 ? '#4a86e0' : '#b757d0';
// Blatt des Entwurfs und die Briefe an die Staaten
const paperT = canvasTex(256, 340, (g, w, h) => { g.fillStyle = '#fffdf6'; g.fillRect(0, 0, w, h); g.fillStyle = '#1f4f9e'; g.fillRect(0, 0, w, 54); g.fillStyle = '#fff'; g.font = '700 30px Arial'; g.fillText('ANNEX', 22, 38); g.fillStyle = '#7f8aa0'; for (let i = 0; i < 9; i++) g.fillRect(22, 84 + i * 26, i % 3 === 2 ? 130 : 212, 9); });
const paper = new T.Mesh(new T.BoxGeometry(1.7, 2.25, 0.05), [0, 0, 0, 0, 1, 1].map(i => i ? new T.MeshBasicMaterial({ map: paperT }) : new T.MeshBasicMaterial({ color: '#fff' }))); paper.castShadow = true; HL.add(paper);
const letters = inst(new T.PlaneGeometry(0.34, 0.46), new T.MeshBasicMaterial({ color: '#fffdf0', side: T.DoubleSide }), SEAT.as.map(() => [0, 0, 0]), HL); letters.castShadow = false;
const isHall = () => S.mode === 'hall', _c = new T.Color(), _d = new T.Object3D(), up1 = (p, y) => V(p.x, y, p.z), stT = V(0, 7.4, -15.2);
const STN = [stT, up1(HALL.ana, 3.4), stT, up1(HALL.ana, 3.4), up1(HALL.cou, 3.6), stT, stT];
const objAt = i => h2(i, 7) < 0.06, diffAt = i => h2(i, 3) < 0.17, votes = i => (i * 23) % 40 < 34;
function updHall() {
  const t = S.t, k = S.sarp ? sarpAt(t) : -1, ini = S.sarp && t > 0.01;
  // Farben: Sitze leuchten, wo gerade gearbeitet wird
  SEAT.as.forEach((s, i) => { let c = '#7f9fd6'; if (k === 2) c = t > 13.5 + h2(i, 1) * 4 ? '#4fd39a' : '#7f9fd6'; if (k === 5) c = objAt(i) && t > 31.5 + h2(i, 2) * 3 ? '#ff5a6a' : '#7f9fd6'; if (k === 6) c = t > 37 + h2(i, 4) * 3 ? diffAt(i) ? '#ffa02e' : '#4fd39a' : '#7f9fd6'; if (S.sarp && k >= 0 && ![2, 5, 6].includes(k)) c = '#5b6f99'; PPL.as.setColorAt(i, _c.set(c)); });
  SEAT.co.forEach((s, i) => { let c = PARTC(i); if (k === 4) c = t > 24.5 + ((i * 17) % 40) * 0.1 ? votes(i) ? '#4fd39a' : '#ff5a6a' : '#8e9ab2'; else if (S.sarp) c = '#5b6f99'; PPL.co.setColorAt(i, _c.set(c)); });
  SEAT.an.forEach((s, i) => { PPL.an.setColorAt(i, _c.set(!S.sarp || k === 1 || k === 3 ? '#5cc0e8' : '#5b6f99')); });
  for (const q in PPL) PPL[q].instanceColor.needsUpdate = true;
  paper.visible = !!S.sarp; if (S.sarp) { const s0 = SARP[k][0], u = smooth(t, s0, s0 + 1.6), a = k ? STN[k - 1] : V(9, 6, -14), b = k ? STN[k] : V(9, 6, -14).lerp(stT, smooth(t, 1, 4)); paper.position.lerpVectors(a, b, k ? u : 1); paper.position.y += Math.sin(u * Math.PI) * 1.6 * (k ? 1 : 0) + 0.12 * Math.sin(t * 1.6); const d = camera.position.clone().sub(paper.position); paper.rotation.set(0, Math.atan2(d.x, d.z), 0); }
  letters.visible = k === 2 || k === 6; if (letters.visible) SEAT.as.forEach((s, i) => { const t0 = (k === 2 ? 12 : 36.4) + h2(i, 9) * 1.6, u = smooth(t, t0, t0 + 1.6), back = k === 2 ? smooth(t, 15 + h2(i, 5) * 1.4, 17 + h2(i, 5)) : 0, w = u * (1 - back); _d.position.set(lerp(stT.x, s[0], w), lerp(stT.y, s[1] + 1.75, w) + Math.sin(w * Math.PI), lerp(stT.z, s[2], w)); _d.rotation.set(0, i + t * 0.6 * (1 - w), 0); _d.scale.setScalar(w > 0.01 ? 1 : 0.001); _d.updateMatrix(); letters.setMatrixAt(i, _d.matrix); }); if (letters.visible) letters.instanceMatrix.needsUpdate = true; void ini;
}
const hallL = (h, c, p) => mkLabel(h, 'flag', () => p, { pr: 2, c, keep: 1, show: isHall });
hallL('Assembly<small>193 States, every 3 years</small>', '#3f6fc4', V(0, 5.6, -22.5)); hallL('Council<small>40 States, 3-year term</small>', '#b07800', V(0, 0, 16.6)); hallL('Air Navigation Commission<small>21 experts</small>', '#1f7fae', V(-15.5, 0, 14)); hallL('Secretariat<small>Montréal</small>', '#5a6b86', V(15, 5.6, 6));
const hallCall = () => { if (!S.sarp) return null; const s = SARP[sarpAt(S.t)], k = sarpAt(S.t); return [k === 4 ? S.t > 29 ? 'green' : 'amber' : k === 5 ? 'amber' : k === 6 ? 'green' : 'blue', s[1], k === 4 && S.t > 28.6 ? '34 of 40 say yes: adopted' : k === 6 && S.t > 40 ? 'Green: complies. Orange: has filed a difference' : s[2]]; };
