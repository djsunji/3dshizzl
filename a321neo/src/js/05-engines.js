/* ====================== TRIEBWERKE (aus dem LEAP-1A-Schnittmodell übernommen) ====================== */
/* Triebwerksbezug (Fan-Ebene) nach den Airbus-Massen (Aircraft Characteristics A321, Bild 2-2-0 und 2-12-0): Oberlippe des Einlaufs
   15,40 m hinter der Nase (XE − 0,80), Achse 5,75 m neben der Rumpfmitte, tiefster Punkt der Gondel rund 0,5 m über dem Boden.
   Die Düsenkante der Gondel (XE + 2,754) liegt damit knapp vor der Flügelvorderkante. PYD = Abstand, um den die Anschlusspunkte
   im flügelfesten Teil des Pylons (Vorkühler, Löschflaschen, Leitungen; pylP in 07-systems.js) hinter den Punkten am Triebwerk liegen. */
const XE = 16.20, YE = -2.08, ZE = 5.75, PYD = 1.0;
const ENG_URL = 'https://claude.ai/artifact/Cnitzuwnu4fzAGr5SPVmML';
comp({
  id: 'gondel', name: 'Engine nacelles', short: 'Nacelle', cat: 'Engines', ata: '71', color: 0xc8cfd6, anchor: [XE - 0.5, YE + 1.35, ZE + 0.7], engine: true,
  text: 'The nacelle wraps the engine: at the front the air intake, anti-iced with bleed air, then two fan cowls that swing up, behind them the thrust reverser with translating sleeves and blocker doors, inside the core cowl. Hide the nacelle or make it transparent and the LEAP-1A is exposed with all its stages.',
  facts: [['Intake', 'Aluminium lip, anti-iced with bleed air'], ['Thrust reverser', 'Cascades with translating sleeves, bypass flow only'], ['Access', 'Fan cowls hinged on the pylon'], ['Size', '2.60 m wide, 2.52 m high'], ['Ground clearance', 'approx. 0.5 m']],
  parts: ['Air intake', 'Fan cowls', 'Thrust reverser', 'Core cowl']
});
comp({
  id: 'triebwerk', name: 'CFM LEAP-1A engine', short: 'LEAP-1A', cat: 'Engines', ata: '72', color: 0x9fb4c8, anchor: [XE + 1.6, YE - 0.15, ZE + 1.2], engine: true,
  text: 'Two twin-spool turbofan engines CFM LEAP-1A with a 3D-woven CFRP fan, 3-stage booster, 10-stage high-pressure compressor, lean annular combustor, 2-stage high-pressure and 7-stage low-pressure turbine. It is the complete cutaway model from the engine page; there it can be cut open and pulled apart on its own. With the nacelle closed, the model hides the inner stages so it runs smoothly.',
  facts: [['Take-off thrust', 'up to approx. 143 kN (LEAP-1A32/33)'], ['Bypass ratio', 'approx. 11 : 1'], ['Fan diameter', '1.98 m'], ['Stages', '1 + 3 + 10 | 2 + 7'], ['Alternative', 'Pratt & Whitney PW1100G-JM']],
  parts: ['Fan', 'Booster', 'High-pressure compressor', 'Combustor', 'High-pressure turbine', 'Low-pressure turbine', 'Shafts and bearings']
});
comp({
  id: 'anbau', name: 'Engine accessories', short: 'Accessories', cat: 'Engines', ata: '73–80', color: 0xd9a54a, label: false, anchor: [XE + 1.0, YE - 1.0, ZE + 0.6], engine: true,
  text: 'The units that supply and control the engine sit on the fan case and the core: accessory gearbox with generator (IDG), hydraulic pump and fuel pump, air starter, control computer (FADEC/EEC), oil tank, ignition, bleed valves, clearance control and fire detection loops.',
  facts: [['Generator', 'IDG 90 kVA per engine'], ['Hydraulic pump', 'Engine 1 green, engine 2 yellow'], ['Control', 'FADEC with 2 channels'], ['Starting', 'Air starter, bleed air from the APU or the other engine']],
  parts: ['Accessory gearbox', 'Starter', 'EEC', 'Oil tank', 'Ignition', 'Bleed valves', 'Fire detection']
});
c = comp({
  id: 'pylone', name: 'Engine pylons', short: 'Pylon', cat: 'Engines', ata: '54', color: 0xc3cad1, label: false, cast: true, recv: true, anchor: [XE + 2.6, YE + 1.5, ZE + 0.3], engine: true,
  text: 'The pylons hang the engines ahead of and below the wing and carry thrust and weight into the wing box through forward and aft mounts. Fuel, bleed air, hydraulics and cables run through them; the bleed air precooler sits in the pylon. Under the wing the pylon continues as the aft fairing with a heat shield above the hot core exhaust.',
  facts: [['Attachment', 'forward and aft mounts, thrust links'], ['Lines', 'Fuel, bleed air, hydraulics, electrics'], ['In the pylon', 'Precooler, firewall'], ['Aft fairing', 'with heat shield above the core exhaust']],
  parts: ['Primary structure', 'Mounts', 'Aft pylon fairing', 'Heat shield']
});
(function () {
  /* Pylon wie am A321neo: beginnt als flacher Rücken auf der Fan-Verkleidung, läuft über dem Schubumkehrer waagrecht nach hinten und
     geht an der Flügelvorderkante in den Flügel über; unter dem Flügel folgt die hintere Verkleidung bis gegen die halbe Flügeltiefe.
     s = Abstand hinter dem Triebwerksbezug XE. NAT = Oberseite der Gondel (wie NAO in leap1a-geo.js, oben um 2,2 % gestaucht). */
  const NAT = (f => s => f(Math.min(s, 2.754)) * 0.978)(pchip([[-0.71, 1.030], [-0.547, 1.200], [-0.347, 1.262], [-0.13, 1.292], [0.3, 1.300], [0.9, 1.298], [1.45, 1.276], [1.9, 1.235], [2.27, 1.165], [2.55, 1.050], [2.754, 0.935]]));
  const BYI = pchip([[2.0, 0.730], [2.45, 0.737], [2.754, 0.717], [3.0, 0.668], [3.2, 0.602], [3.43, 0.515], [3.645, 0.465]]);
  const sLE = W.le(ZE) - XE, S1 = 5.35;                                  // Flügelvorderkante am Pylon, Ende der hinteren Verkleidung
  const wy = (s, f, side) => foilPt(W, ZE, clamp((s - sLE) / W.ch(ZE), 0, 1), side)[1] - YE;   // Höhe der Flügelober- oder -unterseite über der Triebwerksachse
  const PT = 1.56;                                                       // Rücken des Pylons über der Triebwerksachse
  const top = s => s < sLE - 0.25 ? lerp(NAT(s) + 0.02, PT, sstep(0.35, 1.45, s)) : lerp(PT, wy(s, 0, 0), sstep(sLE - 0.25, sLE + 0.55, s));
  const bot = s => s <= 2.754 ? NAT(s) - 0.09 : s <= 3.40 ? BYI(s) - 0.012 : lerp(BYI(3.40) - 0.012, wy(S1, 0, -1) + 0.02, Math.pow(sstep(3.40, S1, s), 1.25));
  const wid = s => s < 1.5 ? lerp(0.03, 0.21, sstep(0.35, 1.4, s)) : s < 3.6 ? 0.21 : lerp(0.21, 0.02, Math.pow(sstep(3.6, S1, s), 1.2));
  const secs = uniq(stepsBy(0.35, S1, 0.07).concat([2.754, 2.76])).map(s => ({ x: XE + s, y0: YE + bot(s), y1: YE + Math.max(top(s), bot(s) + 0.02), w: wid(s), z: ZE }));
  const g = loft(secs, 3, 24), m = c.m(0xc6ccd2, paint({ rough: 0.45 }));
  c.add(both(g), m, null, 'Pylon and aft fairing');
  const hs = loft(stepsBy(2.80, 4.7, 0.1).map(s => ({ x: XE + s, y0: YE + bot(s) - 0.012, y1: YE + bot(s) + 0.05, w: wid(s) * 0.92, z: ZE })), 2.4, 16);
  c.add(both(hs), c.m(0x8b8478, { metal: 0.85, rough: 0.4 }), null, 'Heat shield', { cast: false });
})();
const MAPE = { inlet: 'gondel', fancowl: 'gondel', reverser: 'gondel', corecowl: 'gondel', pylon: 'pylone', mounts: 'pylone', agb: 'anbau', start: 'anbau', eec: 'anbau', oil: 'anbau', fuel: 'anbau', ign: 'anbau', bleed: 'anbau', acc: 'anbau', sens: 'anbau', fire: 'anbau' };
/* Innere Baugruppen, die bei geschlossener Gondel unsichtbar sind */
const ENG_INNER = ['booster', 'fanhub', 'hpc', 'comb', 'hpt', 'tcf', 'lpt', 'n1', 'n2', 'brg', 'agb', 'start', 'eec', 'oil', 'fuel', 'ign', 'bleed', 'acc', 'sens', 'fire', 'mounts'];
const ENG_SHADOW = ['inlet', 'fancowl', 'reverser', 'corecowl', 'nozzle'];
const ENG = [];
SIDES.forEach((side, k) => {
  const E = window.buildLEAP1A(DPR); E.no = side > 0 ? 1 : 2; E.side = side; ENG.push(E);
  const hold = {};
  ['gondel', 'triebwerk', 'anbau', 'pylone'].forEach(id => { const h = new T.Group(); h.position.set(XE, YE, ZE * side); byId[id].g.add(h); hold[id] = h; });
  const pl = E.byId.pylon; if (pl && pl.stat.children.length) pl.stat.remove(pl.stat.children[0]);      // eigener Pylon ersetzt den Stummel
  E.comps.forEach(ec => {
    const id = MAPE[ec.id] || 'triebwerk';
    hold[id].add(ec.g); ec.g.visible = true; ec.inner = ENG_INNER.indexOf(ec.id) >= 0;
    const nm = ec.name + ' · Engine ' + E.no + (side > 0 ? ' (left)' : ' (right)');
    const sh = ENG_SHADOW.indexOf(ec.id) >= 0;
    ec.g.traverse(o => { if (o.isMesh) { o.userData.sub = nm; o.castShadow = sh; o.receiveShadow = sh; } });
  });
});
/* Lackierung der Gondeln: Aussenhaut von Einlauf, Fan-Verkleidung und Schubumkehrer umfärbbar (die Einlauflippe bleibt blank) */
ENG.forEach(E => ['inlet', 'fancowl', 'reverser'].forEach(id => { const ec = E.byId[id], c0 = lin(ec.color); ec.mats.forEach(m => { if (Math.abs(m.color.r - c0.r) + Math.abs(m.color.g - c0.g) + Math.abs(m.color.b - c0.b) < 1e-4) LIVM.nac.push({ m, c0: m.color.clone(), a0: m.userData.u.uCutA.value.clone(), b0: m.userData.u.uCutB.value.clone() }); }); }));
/* Logo auf den Gondeln (bei Lackierungen mit Gondellogo): Ring mit AR-Monogramm beidseits auf der Fan-Verkleidung, als Folie knapp über der Haut */
(function () {
  const N = 512, cvs = document.createElement('canvas'); cvs.width = cvs.height = N; const q = cvs.getContext('2d');
  const tex = new T.CanvasTexture(cvs); tex.encoding = T.sRGBEncoding; tex.anisotropy = MAXANI;
  const Rn = pchip([[-0.347, 1.262], [-0.13, 1.292], [0.3, 1.300], [0.9, 1.298], [1.45, 1.276]]), sc = 0.64, hw = 0.52, fl = y => y * (1 - (y > 0 ? 0.022 : 0.054)), gm = byId.gondel, L = [];
  const m = gm.m(0xffffff, { map: tex, metal: 0, rough: 0.6, side: T.FrontSide, env: 0.3 }); m.transparent = true; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2;
  SIDES.forEach(side => [1, -1].forEach(dir => {
    const g = gridGeo(range(sc - hw, sc + hw, 10), range(-hw, hw, 14), (s, a) => { const r = Rn(s) + 0.005, ph = a / 1.3; return [XE + s, YE + fl(r * Math.sin(ph)), ZE * side + dir * r * Math.cos(ph)]; },
      { flip: dir < 0, uv: (s, a) => [0.5 + dir * (s - sc) / (2 * hw), 0.5 + a / (2 * hw)] });
    L.push(gm.add(g, m, null, 'Logo on the nacelle', { cast: false, recv: false }));
  }));
  LIVP.logo = Lv => { q.clearRect(0, 0, N, N); if (Lv.logo) livMono(q, N / 2, N / 2, N * 0.43, Lv.logo); tex.needsUpdate = true; L.forEach(me => { me.visible = !!Lv.logo; }); };
  LIVP.logo(LIVS[LIVI]);
})();
