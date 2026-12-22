// Papiere als grosse Tafeln vor der Nase, die wie Dominosteine fallen; dazu die Ampel, die Rollen und die Papiere an Bord.
const DOCS = group(scene), INK = '#13233d';
// Muster-Urkunde: erfundenes Flugzeug, deutlich als SAMPLE gekennzeichnet
function paper(title, lines, foot, col, o) {
  o = o || {}; return canvasTex(TOUCH ? 512 : 768, TOUCH ? 717 : 1075, (g, W, H) => { const k = W / 768; g.scale(k, k); g.fillStyle = '#fbfaf4'; g.fillRect(0, 0, 768, 1075); g.strokeStyle = col; g.lineWidth = 16; g.strokeRect(20, 20, 728, 1035); g.lineWidth = 3; g.strokeRect(38, 38, 692, 999);
    g.save(); g.translate(384, 640); g.rotate(-0.5); g.fillStyle = 'rgba(19,35,61,.06)'; g.font = '800 190px ' + FONT; g.textAlign = 'center'; g.fillText('SAMPLE', 0, 0); g.restore();
    g.textAlign = 'center'; g.fillStyle = col; g.beginPath(); g.arc(384, 128, 50, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.font = '800 46px ' + FONT; g.textBaseline = 'middle'; g.fillText(o.ico || '✓', 384, 131); g.textBaseline = 'alphabetic';
    g.fillStyle = INK; const T0 = title.split('|'); T0.forEach((t, i) => { g.font = `800 ${T0.length > 1 ? 66 : 72}px ${FONT}`; let s = 72; while (g.measureText(t).width > 640) { s -= 3; g.font = `800 ${s}px ${FONT}`; } g.fillText(t, 384, 264 + i * 74); });
    let y = 300 + T0.length * 74; g.textAlign = 'left'; for (const [a, b] of lines) { g.fillStyle = '#6b7a90'; g.font = '600 28px ' + FONT; g.fillText(a, 78, y); g.fillStyle = INK; let s = 42; g.font = `700 ${s}px ${FONT}`; while (g.measureText(b).width > 610) { s -= 2; g.font = `700 ${s}px ${FONT}`; } g.fillText(b, 78, y + 46); g.strokeStyle = '#d8dde4'; g.lineWidth = 2; g.beginPath(); g.moveTo(78, y + 64); g.lineTo(690, y + 64); g.stroke(); y += 112; }
    g.textAlign = 'center'; g.fillStyle = col; let s = 40; g.font = `800 ${s}px ${FONT}`; while (g.measureText(foot).width > 630) { s -= 2; g.font = `800 ${s}px ${FONT}`; } g.fillText(foot, 384, 1000); });
}
const edgeM = mStd('#d9dee6', { roughness: 0.6 });
function slab(tex, w, h, th, col) { const g = new T.Group(), pm = new T.MeshStandardMaterial({ map: tex.t, roughness: 0.6, emissive: 0xffffff, emissiveMap: tex.t, emissiveIntensity: 0.32 }); const b = new T.Mesh(new T.BoxGeometry(th, h, w), edgeM); b.position.set(th / 2, h / 2, 0); b.castShadow = true; b.receiveShadow = true; g.add(b); const f = new T.Mesh(new T.PlaneGeometry(w * 0.985, h * 0.985), pm); f.rotation.y = Math.PI / 2; f.position.set(th + 0.006, h / 2, 0); f.receiveShadow = true; g.add(f); const r = new T.Mesh(new T.BoxGeometry(th * 1.02, 0.1, w * 1.01), mStd(col, { roughness: 0.4 })); r.position.set(th / 2, 0.05, 0); g.add(r); g.userData.face = pm; return g; }
const REG = 'HB-RDY', PC = { tc: '#6a4bc4', reg: '#0f8f86', coa: '#1d6fe0', arc: '#d9780f', crs: '#2f8a3c' }, X0 = 29.5, LANE = { tc: [2, -1.95], reg: [2, 1.95], coa: [1, 0], arc: [0, -1.95], crs: [0, 1.95] };
const SHEET = {
  tc: paper('Type|certificate', [['Type', 'Airbus A321-271NX'], ['Issued by', 'EASA'], ['For', 'the design, not one aircraft']], 'THE DESIGN IS APPROVED', PC.tc, { ico: 'TC' }),
  reg: paper('Certificate of|registration', [['Registration', REG], ['State of Registry', 'Switzerland'], ['Serial number', 'invented for this lesson']], 'BELONGS TO A STATE', PC.reg, { ico: 'R' }),
  coa: paper('Certificate of|airworthiness', [['Registration', REG], ['Issued by', 'State of Registry'], ['Valid', 'unlimited, with conditions']], 'THIS AIRCRAFT CONFORMS', PC.coa, { ico: 'A' }),
  arc: paper('Airworthiness review|certificate', [['Registration', REG], ['Issued by', 'CAMO or authority'], ['Valid until', '4 January 2028 (1 year)']], 'REVIEWED THIS YEAR', PC.arc, { ico: '1y' }),
  crs: paper('Release to|service', [['Aircraft', REG], ['Work', 'Wheel 2 replaced'], ['Signed by', 'certifying staff, Part-145']], 'THE WORK IS SIGNED', PC.crs, { ico: '✓' }),
};
const DOMI = {}; for (const k in LANE) { const g = slab(SHEET[k], AW.DOM.w, AW.DOM.h, AW.DOM.th, PC[k]); g.position.set(X0 + LANE[k][0] * AW.DOM.s, 0, LANE[k][1] * 1.0); DOCS.add(g); DOMI[k] = g; g.rotation.order = 'YZX'; }
// Kleine Tafel «Permit to fly», steigt neben der Reihe auf
const PTF = slab(paper('Permit|to fly', [['Purpose', 'one flight to maintenance'], ['Conditions', 'crew only, no passengers'], ['Valid', '12 months at most']], 'WITH APPROVED CONDITIONS', '#0b7fb5', { ico: 'P' }), 3.0, 4.2, 0.28, '#0b7fb5'); PTF.position.set(X0 + 0.4, -4.4, 6.2); PTF.rotation.y = -0.25; DOCS.add(PTF);
// Ampel vor dem Flugzeug
const SIG = group(DOCS, [24.4, 0, -4.6]); { mesh(new T.CylinderGeometry(0.09, 0.12, 3.0, 14), GM.dark, SIG, [0, 1.5, 0]); bx(0.42, 1.75, 0.62, GM.dark, 0, 3.75, 0, SIG); SIG.l = ['#ff3344', '#ffb020', '#25e06a'].map((c, i) => { const m = mStd('#20242a', { emissive: c, emissiveIntensity: 0, roughness: 0.3 }); mesh(new T.CylinderGeometry(0.21, 0.21, 0.08, 28), m, SIG, [0.23, 4.28 - i * 0.53, 0], [0, 0, Math.PI / 2]); return m; }); SIG.rotation.y = 0.42; SIG.traverse(o => { if (o.isMesh) o.castShadow = true; }); }
// Papiere an Bord: sieben kleinere Tafeln im Bogen (goldener Fuss = Original nötig)
const BOARD = group(scene); const BL7 = [['Certificate of|airworthiness', 'ORIGINAL', PC.coa, 1, 'A'], ['Certificate of|registration', 'ORIGINAL', PC.reg, 1, 'R'], ['Aircraft|radio licence', 'ORIGINAL', '#8a4bd0', 1, '((•))'], ['Noise|certificate', 'ORIGINAL OR COPY', '#5c6b7f', 0, 'dB'], ['Air operator|certificate', 'CERTIFIED TRUE COPY', '#5c6b7f', 0, 'AOC'], ['Liability|insurance', 'ORIGINAL OR COPY', '#5c6b7f', 0, '€'], ['Aircraft|technical log', 'ON BOARD', PC.crs, 0, '✎']];
BL7.forEach(([t, f, c, o, i], n) => { const g = slab(paper(t, [['Aircraft', 'Airbus A321neo ' + REG], ['On each flight', f.toLowerCase()]], f, c, { ico: i }), 2.1, 2.94, 0.18, o ? '#d8a93a' : c); const a = (n - 3) * 0.2; g.position.set(27.5 + 5.5 * (1 - Math.cos(a)) * 2.2, 0, Math.sin(a) * 14.5); g.rotation.y = a * 1.1; BOARD.add(g); });
// Rollen: wer steht wo (HM-Nummer, Ort, Blick, Haltung)
const TEAM = [[4, 26.5, -7.2, 0.3, 'write', 'Design organisation', 'Part 21: answers for the design', PC.tc], [5, 28.2, -3.6, 0.15, 'stand', 'Authority', 'issues the certificates', PC.coa], [6, 28.8, 0, 0, 'write', 'CAMO engineer', 'plans maintenance, checks status', PC.arc], [2, 28.2, 3.6, -0.15, 'point', 'Certifying staff', 'Part-145: signs the release', PC.crs], [0, 26.5, 7.2, -0.3, 'stand', 'Commander', 'accepts the aircraft', C.mag]];
let sigK = '';
function setSig(k) { if (sigK === k) return; sigK = k; SIG.l.forEach((m, i) => { m.emissiveIntensity = ['no', 'lim', 'go'][i] === k ? 2.6 : 0.03; }); }
function runDocs(t) {
  const chain = S.set === 'chain'; const a = AW.tilt(S.cas, t); for (const k in DOMI) { const g = DOMI[k]; g.visible = chain; g.rotation.z = a[k]; const i = AW.falls(S.cas).includes(k); g.userData.face.color.setScalar(i && a[k] > 0.05 ? 0.72 : 1); }
  const F = AW.falls(S.cas), u = S.cas === 'ptf' ? smooth(t, 4.2, 5.8) : 0; PTF.visible = chain && u > 0; PTF.position.y = -4.4 + 4.4 * u; SIG.visible = chain; BOARD.visible = S.mode === 'docs' && S.set === 'board';
  const last = F.length ? 1.2 + AW.LAW.hit * (F.includes('tc') || F.includes('reg') ? 1 : 0) : 0; setSig(!F.length || t < last ? 'go' : S.cas === 'ptf' && u > 0.9 ? 'lim' : 'no');
}
const DOCT = () => S.set !== 'chain' || S.cas === 'ok' ? 0 : S.cas === 'ptf' ? 7 : 9;
