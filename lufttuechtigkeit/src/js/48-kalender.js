// Kalender: eine Bahn aus Tagesfeldern, die A321neo (verkleinert) rollt Tag für Tag bis zur Schranke am Ende der Frist.
const CAL = group(scene), LX0 = -17, LX1 = 17, LW = 4.4, CSC = 0.115;
const calT = canvasTex(4096, 512), calM = new T.MeshStandardMaterial({ map: calT.t, roughness: 0.55 });
{ const f = canvasTex(512, 512, g => { const r = g.createRadialGradient(256, 256, 30, 256, 256, 256); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.5, 'rgba(255,255,255,.7)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 512, 512); }).t;
  CAL.fl = new T.MeshBasicMaterial({ map: f, transparent: true, depthWrite: false }); mesh(new T.CircleGeometry(44, 64), CAL.fl, CAL, [0, -0.62, 0], [-Math.PI / 2, 0, 0]).renderOrder = -5; const s = mesh(new T.PlaneGeometry(90, 60), new T.ShadowMaterial({ opacity: 0.28 }), CAL, [0, -0.61, 0], [-Math.PI / 2, 0, 0]); s.receiveShadow = true; }
const laneB = mesh(rboxG(LX1 - LX0 + 0.5, 0.6, LW + 0.5, 0.12), mStd('#e7ecf2', { roughness: 0.5 }), CAL, [0, -0.32, 0]); laneB.castShadow = laneB.receiveShadow = true;
const laneT = mesh(new T.PlaneGeometry(LX1 - LX0, LW), calM, CAL, [0, 0.004, 0], [-Math.PI / 2, 0, 0]); laneT.receiveShadow = true;
const GATE = group(CAL); { for (const s of [-1, 1]) mesh(new T.CylinderGeometry(0.09, 0.11, 1.5, 16), GM.dark, GATE, [0, 0.75, s * (LW / 2 + 0.12)]); GATE.arm = group(GATE, [0, 1.25, LW / 2 + 0.12]); const t = canvasTex(256, 32, g => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#fff' : '#d9202c'; g.fillRect(i * 32, 0, 32, 32); } }).t; const m = mesh(new T.BoxGeometry(0.12, 0.2, LW + 0.3), [0, 1, 2, 3, 4, 5].map(i => i < 2 ? new T.MeshStandardMaterial({ map: t, roughness: 0.5 }) : mStd('#d9202c')), GATE.arm, [0, 0, -(LW + 0.3) / 2]); m.castShadow = true; }
const calN = () => AW.total(S.cat, S.ext), cells = () => S.cat === 'A' ? AW.FL_A + 2 : calN() + 1 + Math.max(1, Math.round(calN() * 0.1)), cw = () => (LX1 - LX0) / cells();
let calK = '';
function drawCal() {
  const k = [S.cat, S.ext, isDark()].join(); if (calK === k) return; calK = k; const g = calT.g, W = 4096, H = 512, n = cells(), w = W / n, N = calN(), b = S.cat === 'A' ? 0 : AW.RI[S.cat];
  for (let i = 0; i < n; i++) { const d0 = i === 0, over = i > N, ex = S.cat !== 'A' && i > b && !over; g.fillStyle = d0 ? '#bcc5d1' : over ? '#d23a4c' : ex ? (i % 2 ? '#f3b63d' : '#eeab28') : (i % 2 ? '#45b36b' : '#3aa660'); g.fillRect(i * w, 0, w + 1, H); if (w > 60) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(i * w, 0, 5, H); }
    g.fillStyle = over ? '#fff' : d0 ? '#1b2633' : ex ? '#3a2600' : '#0a2c17'; const ink = g.fillStyle; g.textAlign = 'center'; g.textBaseline = 'middle'; if (w > 150) { const s = Math.min(170, w * 0.62); g.font = `800 ${s}px ${FONT}`; g.fillText(over ? '✕' : String(i), (i + 0.5) * w, 115); g.font = `700 ${Math.min(50, w * 0.17)}px ${FONT}`; if (S.cat !== 'A') { const [a, d, m] = AW.date(i).split(' '); g.fillText(a, (i + 0.5) * w, 400); g.fillText(d + ' ' + m, (i + 0.5) * w, 454); } else if (!d0 && !over) g.fillText('flight', (i + 0.5) * w, 425); }
    else if (i % 10 === 0 && !over) { g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(i * w, 0, 4, H); g.fillStyle = ink; g.font = '800 92px ' + FONT; g.textAlign = 'left'; g.fillText(String(i), i * w + 12, 90); g.font = '700 46px ' + FONT; g.fillText(AW.date(i).slice(4), i * w + 12, 450); } }
  calT.t.needsUpdate = true;
}
const CALT = () => S.cat === 'D' ? 14 : S.cat === 'B' && !S.ext ? 8 : 12;
const dayAt = t => { const N = calN(); return Math.min(N + 0.5, 0.5 + (N + 0.4) * clamp(t / (CALT() - 1), 0, 1)); };
const calX = d => LX0 + d * cw();
function runCal(t) { drawCal(); const d = dayAt(t), x = calX(d); GATE.position.x = calX(calN() + 1); GATE.arm.rotation.x = 0; ACF.scale.setScalar(CSC); ACF.position.set(Math.min(x, GATE.position.x - 21 * CSC - 0.1), 0.01, 0); }
