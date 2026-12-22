/* Robinson R44, Teil 20: Hauptrotor (halbstarr, Wippgelenk und zwei Konusgelenke), Mast, Taumelscheibe mit Steuerstangen, Heckrotor.
   Alles bewegt sich mit der richtigen Kinematik: Blatthebel hebt die Taumelscheibe, die Zyklik neigt sie, die Stangen verstellen die Blätter,
   die Rotorebene folgt rund 90° später. setRotor() stellt alles aus Azimut und Steuerung ein. */
const HUB = V(0, 3.15, 0), SWY = KY(2.965), CONE_X = 0.17;
const P_MASTT = part('mast', 'rotor'), P_HUB = part('hub', 'rotor'), P_BLADE = part('blades', 'rotor'), P_SWASH = part('swashplate', 'ctl'), P_LINK = part('pitch-links', 'ctl'), P_TUBES = part('push-pull-tubes', 'ctl');
const TUBEP = [[0.072, 0], [-0.1, 0.045], [-0.1, -0.045]];                    // Anschlüsse der drei Stangen an der Taumelscheibe (x, z)
const mastSpin = new T.Group(), hubSpin = new T.Group(), hubTeeter = new T.Group(), bladeSpin = new T.Group(), bladeTeeter = new T.Group(), blades = [], grips = [];
MAT.bladeUp = M(0xc7ccd1, { roughness: 0.45, metalness: 0.25, side: T.DoubleSide }); MAT.bladeLo = M(0x15181c, { roughness: 0.6, metalness: 0.1, side: T.DoubleSide }); MAT.bladeTip = M(0xf0a21c, { roughness: 0.5, side: T.DoubleSide });
MAT.hub = M(0x8f979f, { roughness: 0.42, metalness: 0.75 }); MAT.boot = M(0x24282d, { roughness: 0.8 });
function foilRing(x, le, te, tw, t, oy) {              // Profilring quer zu x; Nase bei -z
  const r = [], n = 10, P = (u, s) => { const y = s * 5 * t * (0.2969 * Math.sqrt(u) - 0.126 * u - 0.3516 * u * u + 0.2843 * u * u * u - 0.1036 * u * u * u * u) * (te - le), z = lerp(le, te, u), c = Math.cos(tw), q = Math.sin(tw); r.push(V(x, (oy || 0) + y * c - z * q, y * q + z * c)); };
  for (let i = 0; i <= n; i++) P((1 + Math.cos(i / n * PI)) / 2, 1); for (let i = 1; i < n; i++) P((1 - Math.cos(i / n * PI)) / 2, -1); return r;
}
(function () {
  mastSpin.add(rod(KV(0, 1.38, 0), V(0, HUB.y - 0.03, 0), 0.034, MAT.steel, 20)); P_MASTT.g.add(mastSpin);
  P_MASTT.g.add(rod(KV(0, 1.55, 0), KV(0, 2.72, 0), 0.05, MAT.dark, 20));                                      // feststehendes Mastrohr
  hubSpin.position.copy(HUB); P_HUB.g.add(hubSpin); hubSpin.add(hubTeeter); bladeSpin.position.copy(HUB); P_BLADE.g.add(bladeSpin); bladeSpin.add(bladeTeeter);
  /* Nabe: zwei Platten beidseits des Masts, verbunden durch das Wippgelenk (Mitte) und die zwei Konusgelenke */
  const pl = new T.Shape(); pl.moveTo(-0.225, -0.035); pl.lineTo(-0.08, -0.062); pl.lineTo(0.08, -0.062); pl.lineTo(0.225, -0.035); pl.lineTo(0.235, 0.02); pl.lineTo(0.12, 0.075); pl.lineTo(0.05, 0.1); pl.lineTo(-0.05, 0.1); pl.lineTo(-0.12, 0.075); pl.lineTo(-0.235, 0.02); pl.closePath();
  [[0, 0.055, 0.026], [0.085, 0.022, 0.017], [-0.085, 0.022, 0.017], [CONE_X, -0.005, 0.022], [-CONE_X, -0.005, 0.022]].forEach(q => { const h = new T.Path(); h.absarc(q[0], q[1], q[2], 0, TAU, true); pl.holes.push(h); });
  const pg = new T.ExtrudeGeometry(pl, { depth: 0.022, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2, curveSegments: 14 });
  [1, -1].forEach(s => hubTeeter.add(mesh(pg, MAT.hub, 0, 0, s * 0.068 - 0.011)));
  hubTeeter.add(rod(V(0, 0, -0.105), V(0, 0, 0.105), 0.021, MAT.chrome, 16)); [1, -1].forEach(s => { hubTeeter.add(rod(V(0, 0, s * 0.095), V(0, 0, s * 0.118), 0.031, MAT.dark, 6)); [1, -1].forEach(k => { hubTeeter.add(rod(V(k * CONE_X, -0.005, s * 0.06), V(k * CONE_X, -0.005, s * 0.105), 0.017, MAT.chrome, 14)); hubTeeter.add(rod(V(k * CONE_X, -0.005, s * 0.1), V(k * CONE_X, -0.005, s * 0.116), 0.026, MAT.dark, 6)); }); });
  hubTeeter.add(box(0.06, 0.035, 0.12, MAT.hub, 0, 0.082, 0));
  hubSpin.add(mesh(revolve([[0, -0.06], [0.046, -0.06], [0.046, 0.035], [0.03, 0.05], [0, 0.05]], { seg: 24 }), MAT.steel));
  [1, -1].forEach(s => hubSpin.add(box(0.05, 0.02, 0.05, MAT.rubber, s * 0.055, -0.085, 0)));                        // Anschläge gegen zu weites Wippen
  /* Blatt: Wurzel mit Spindel in der Manschette, Blattverstellhorn an der Vorderkante, Blatt mit 6° Schränkung */
  for (let b = 0; b < 2; b++) {
    const hold = o => { const spinB = new T.Group(); spinB.rotation.y = b * PI; o.add(spinB); const cone = new T.Group(); cone.position.set(CONE_X, -0.005, 0); spinB.add(cone); const fea = new T.Group(); cone.add(fea); return { cone: cone, fea: fea }; };
    const g = hold(hubTeeter), m = hold(bladeTeeter); grips.push(g); blades.push(m);
    g.cone.add(box(0.09, 0.075, 0.09, MAT.hub, 0.01, 0, 0));
    g.fea.add(mesh(revolve([[0.03, 0.05], [0.048, 0.055], [0.052, 0.075], [0.046, 0.085], [0.052, 0.095], [0.046, 0.105], [0.05, 0.12], [0.044, 0.13], [0.03, 0.13]], { axis: 'x', seg: 22 }), MAT.boot));
    g.fea.add(mesh(revolve([[0, 0.12], [0.043, 0.12], [0.047, 0.14], [0.047, 0.23], [0.036, 0.25], [0, 0.25]], { axis: 'x', seg: 22 }), MAT.hub));
    g.fea.add(box(0.05, 0.03, 0.2, MAT.hub, 0.14, 0, -0.1)); g.horn = V(0.02, 0, -0.205); g.fea.add(mesh(sweep(rline([V(0.14, 0, -0.17), V(0.1, 0, -0.205), g.horn], 0.03), 0.014, 8), MAT.hub)); g.fea.add(ball(0.018, MAT.steel, g.horn.x, g.horn.y, g.horn.z, 12));
    const R = R44.R - CONE_X, tw = r => (0.75 - (r + CONE_X) / R44.R) * 6 * D2R, cs = [[0.2, -0.03, 0.035, 0.55], [0.26, -0.045, 0.06, 0.34], [0.42, -0.064, 0.16, 0.17], [0.62, -0.0635, 0.19, 0.13], [1.5, -0.0635, 0.19, 0.125], [2.9, -0.0635, 0.19, 0.12], [3.0, -0.066, 0.203, 0.12], [R - 0.27, -0.066, 0.203, 0.11], [R - 0.02, -0.066, 0.203, 0.105], [R, -0.06, 0.19, 0.06]];
    const nr = cs.length, geo = loft(cs.map(q => foilRing(q[0], q[1], q[2], tw(q[0]), q[3])), { capB: 2, mats: (i, j) => i >= nr - 3 ? 2 : j < 10 ? 0 : 1 });
    const me = mesh(geo, [MAT.bladeUp, MAT.bladeLo, MAT.bladeTip]); me.userData.keep = true; m.fea.add(me);
    m.fea.add(box(0.13, 0.004, 0.035, MAT.steel, 1.2, 0.012, 0.21));                                                      // Trimmkante
  }
})();
/* unscharfe Rotorscheibe bei hoher Drehzahl */
const discTex = canvasTex(256, 256, (x, w) => { const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.08, 'rgba(225,232,240,.22)'); g.addColorStop(0.93, 'rgba(225,232,240,.10)'); g.addColorStop(0.945, 'rgba(240,170,40,.34)'); g.addColorStop(0.995, 'rgba(240,170,40,.34)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w); });
const blur = new T.Mesh(new T.CircleGeometry(R44.R, 72), new T.MeshBasicMaterial({ map: discTex, transparent: true, depthWrite: false, side: T.DoubleSide, opacity: 0 }));
blur.raycast = function () {}; blur.rotation.x = -PI / 2; blur.renderOrder = 4; blur.userData.keep = true;
const discTilt = new T.Group(); discTilt.position.copy(HUB); P_BLADE.g.add(discTilt); discTilt.add(blur);

/* ---------- Taumelscheibe ---------- */
const swStat = new T.Group(), links = [], tubes = [];
(function () {
  P_SWASH.g.add(swStat); const spin = new T.Group(); swStat.add(spin); swStat.spin = spin;
  P_SWASH.g.add(rod(KV(0, 2.78, 0), KV(0, 3.05, 0), 0.043, MAT.chrome, 20));                                       // Gleitrohr mit Kugel
  swStat.add(ball(0.056, MAT.chrome, 0, 0, 0, 20));
  swStat.add(mesh(revolve([[0.052, -0.026], [0.098, -0.026], [0.104, -0.004], [0.052, -0.002]], { seg: 32 }), MAT.dark));
  TUBEP.forEach(q => { const l = Math.hypot(q[0], q[1]); swStat.add(rod(V(q[0] / l * 0.09, -0.016, q[1] / l * 0.09), V(q[0], -0.018, q[1]), 0.011, MAT.dark, 8)); });
  spin.add(mesh(revolve([[0.052, 0.002], [0.1, 0.002], [0.108, 0.012], [0.1, 0.026], [0.052, 0.026]], { seg: 32 }), MAT.hub));
  [1, -1].forEach(s => { spin.add(rod(V(0, 0.014, s * -0.1), V(s * 0.19, 0.014, s * -0.205), 0.012, MAT.hub, 10)); spin.add(ball(0.017, MAT.steel, s * 0.19, 0.014, s * -0.205, 12)); });
  /* Mitnehmerschere: dreht den oberen Teil mit dem Mast */
  spin.add(rod(V(-0.09, 0.02, 0), V(-0.115, 0.075, 0), 0.008, MAT.steel, 8)); spin.add(rod(V(-0.115, 0.075, 0), V(-0.035, 0.115, 0), 0.008, MAT.steel, 8));
  for (let b = 0; b < 2; b++) { const m = mesh(new T.CylinderGeometry(0.0085, 0.0085, 1, 10), MAT.red); m.userData.keep = true; P_LINK.g.add(m); links.push(m); }
  TUBEP.forEach(q => { const m = mesh(new T.CylinderGeometry(0.0125, 0.0125, 1, 10), MAT.s_ctl); m.userData.keep = true; P_TUBES.g.add(m); tubes.push(m); });
})();
function stretch(m, a, b) { const d = b.clone().sub(a), l = d.length(); m.position.copy(a).addScaledVector(d, 0.5); m.scale.y = l; m.quaternion.setFromUnitVectors(_Y, d.normalize()); }

/* ---------- Heckrotor ---------- */
const TRH = V(KX(-6.02), KY(1.9), -0.30);
const P_TROT = part('tail-rotor', 'tail'), P_TPIT = part('tail-pitch', 'tail'), trSpin = new T.Group(), trTeeter = new T.Group(), trBlades = [], trSlide = new T.Group();
(function () {
  trSpin.position.copy(TRH); P_TROT.g.add(trSpin); trSpin.add(trTeeter); trSpin.rotation.order = 'ZXY';
  trTeeter.add(box(0.05, 0.13, 0.035, MAT.hub, 0, 0, 0)); trTeeter.add(rod(V(-0.045, 0, 0), V(0.045, 0, 0), 0.012, MAT.chrome, 12));
  const stripe = [MAT.white, MAT.black];
  for (let b = 0; b < 2; b++) {
    const g = new T.Group(); g.rotation.z = b * PI; trTeeter.add(g); const f = new T.Group(); g.add(f); trBlades.push(f);
    f.add(rod(V(0, 0.055, 0), V(0, 0.15, 0), 0.02, MAT.hub, 12)); f.add(rod(V(0, 0.09, 0), V(0.062, 0.075, 0), 0.008, MAT.steel, 8));
    const ring = r => { const c = 0.13, o = []; for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, u = (1 - Math.cos(a)) / 2, y = 0.62 * c * (0.2969 * Math.sqrt(u) - 0.126 * u - 0.3516 * u * u + 0.2843 * u * u * u - 0.1036 * u * u * u * u); o.push(V((0.27 - u) * c, r, (a <= PI ? 1 : -1) * y - 0.017 * r)); } return o; };          // 1° Vorkonus nach aussen
    const rs = [0.12, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.732];
    f.add(Object.assign(mesh(loft(rs.map(ring), { capA: 0, capB: 1, mats: i => [0, 0, 1, 0, 1, 0, 1][i] }), stripe), { userData: { keep: true } }));
  }
  const dm = new T.Mesh(new T.CircleGeometry(R44.Rt, 48), new T.MeshBasicMaterial({ color: 0xdfe6ee, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide })); dm.raycast = function () {}; dm.userData.keep = true; dm.position.copy(TRH); P_TROT.g.add(dm); P_TROT.blur = dm;
  /* Verstellung: Schieber auf der Abtriebswelle, zwei kurze Stangen */
  P_TPIT.g.add(trSlide); trSlide.position.copy(TRH); trSlide.rotation.order = 'ZXY';
  trSlide.add(mesh(revolve([[0.018, 0.05], [0.032, 0.05], [0.032, 0.08], [0.018, 0.08]], { axis: 'z', seg: 20 }), MAT.brass)); trSlide.add(box(0.014, 0.17, 0.014, MAT.steel, 0, 0, 0.065));
  [1, -1].forEach(s => trSlide.add(rod(V(0, s * 0.078, 0.065), V(s * 0.062, s * 0.078, 0.004), 0.006, MAT.red, 8)));
})();

/* ---------- Bewegung ---------- */
const _a = V(0, 0, 0), _b = V(0, 0, 0);
/* c: th Azimut (rad), tt Azimut Heckrotor, coll 0..1, fwd und right Neigung der Rotorebene (rad), cone (rad), ped -1..1, pit Einstellwinkel (Grad) */
function setRotor(c) {
  const beta = t => -c.fwd * Math.cos(t) + c.right * Math.sin(t), th = c.th, te = beta(th);
  mastSpin.rotation.y = hubSpin.rotation.y = bladeSpin.rotation.y = th; hubTeeter.rotation.z = bladeTeeter.rotation.z = te;
  for (let b = 0; b < 2; b++) {
    const p = (c.pit + 1.0 * beta(th + b * PI + PI / 2) / D2R) * D2R;
    grips[b].cone.rotation.z = blades[b].cone.rotation.z = c.cone; grips[b].fea.rotation.x = blades[b].fea.rotation.x = p;
  }
  discTilt.rotation.set(c.right, 0, -c.fwd);
  /* Taumelscheibe: parallel zur Rotorebene, Höhe nach dem Blatthebel */
  swStat.position.set(0, SWY + (c.pit - 6) * D2R * 0.205, 0); swStat.rotation.set(c.right, 0, -c.fwd); swStat.spin.rotation.y = th;
  hubSpin.updateMatrixWorld(true); swStat.updateMatrixWorld(true); const inv = _inv.copy(root.matrixWorld).invert();
  for (let b = 0; b < 2; b++) {
    const s = b ? -1 : 1; _a.set(s * 0.19, 0.014, s * -0.205).applyMatrix4(swStat.spin.matrixWorld).applyMatrix4(inv); _b.copy(grips[b].horn).applyMatrix4(grips[b].fea.matrixWorld).applyMatrix4(inv); stretch(links[b], _a, _b);
  }
  TUBEP.forEach((q, i) => { _a.set(q[0], -0.018, q[1]).applyMatrix4(swStat.matrixWorld).applyMatrix4(inv); const st = _a.y - (SWY - 0.018); servoRise[i] = st; _b.set(q[0], KY(1.98) + st, q[1]); stretch(tubes[i], _b, _a); });
  trSpin.rotation.z = trSlide.rotation.z = c.tt; const tp = (-9 + 14 * -c.ped) * D2R; trBlades.forEach(f => { f.rotation.y = tp; }); trSlide.position.z = TRH.z + 0.012 * c.ped;
}
const _inv = new T.Matrix4(), servoRise = [0, 0, 0];
