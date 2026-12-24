// Nur für den Patienten: gläserner Körper mit Gehirn, Herz, Lunge und Adern, weil der Blick hinein hier der Lernstoff ist.
// Stand von gemeinsam/glasmensch.js vor dem 23.12.2026 (alle anderen Menschen sind seither eine Hülle ohne Innenleben).
// u.uIn blendet das Innenleben ein (1) oder aus (0): ausgeblendet sieht der Patient aus wie die Hülle der Besatzung.
//   const GM = makePatient(THREE, { low, linear, pick }) low: gröberes Netz (Telefon), linear: Zubehörfarben linear umrechnen, pick: antippbar
//   const p = GM.person({ tint, stripes, headset, stand })  Gruppe: Blick nach +x, y nach oben, links −z, Ursprung Hüfte auf dem Kissen (m)
//     p.userData: up (Rumpf), hd (Kopf), arms[{ sh, tw, el, s }], legs[{ hip, kn, s }], belt, mask, hs (Gruppen zum Ein- und Ausblenden)
//     p.userData.state({ shut, sick, brain, beat, own, op })  Augen zu, Blässe 0…1, Gehirn wach 1…0, Puls 0…1.5,
//                                                           own: Blick aus den eigenen Augen (nur Arme und Beine), op Deckkraft
//   GM.pose(p, { hands: [l, r], feet: [l, r], out })        Hände und Füsse zu Punkten im Rahmen von p führen (null = Ruhelage)
//   GM.sitz({ at, k, lean, hands, feet, ... })             fertige, feste Figur: Ursprung at, Grösse k, Punkte im Rahmen des Ziels;
//     userData.J: Orte der Gelenke { sh, el, ha, hip, kn, an } als [links, rechts]; helm: 'jet' (Helm und Maske) oder 'druck' (Druckanzug)
//   GM.bake(p)                                              Haltung einfrieren: feste Netze ohne Gelenke (für Flugzeugseiten)
// Alle Drehungen null = sitzend, Oberarme hängen, Unterarme nach vorn. stand: Netz in aufrechter Haltung gerechnet (für Kabinenbesatzung).
function makePatient(T, opts) {
  opts = opts || {};
  const TAU = Math.PI * 2, OLD = +T.REVISION < 129, V = (x, y, z) => new T.Vector3(x, y, z), cl = (v, a, b) => Math.min(b, Math.max(a, v)), ss = (a, b, v) => { const t = cl((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  /* ---------- Abstandsfunktionen und Netz (Surface Nets, wie 25-formen.js in koerper/) ---------- */
  const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; }, smax = (a, b, k) => -smin(-a, -b, k);
  const ell = (x, y, z, cx, cy, cz, rx, ry, rz) => { const px = x - cx, py = y - cy, pz = z - cz, a = px / rx, b = py / ry, c = pz / rz, k0 = Math.sqrt(a * a + b * b + c * c), e = a / rx, f = b / ry, g = c / rz, k1 = Math.sqrt(e * e + f * f + g * g); return k1 < 1e-6 ? -Math.min(rx, ry, rz) : k0 * (k0 - 1) / k1; };
  const cap = (x, y, z, ax, ay, az, bx, by, bz, ra, rb) => { bx -= ax; by -= ay; bz -= az; x -= ax; y -= ay; z -= az; const h = cl((x * bx + y * by + z * bz) / (bx * bx + by * by + bz * bz), 0, 1); return Math.sqrt((x - bx * h) ** 2 + (y - by * h) ** 2 + (z - bz * h) ** 2) - (ra + ((rb === undefined ? ra : rb) - ra) * h); };
  function netz(f, lo, hi, h) {
    const nx = Math.ceil((hi[0] - lo[0]) / h) + 1, ny = Math.ceil((hi[1] - lo[1]) / h) + 1, nz = Math.ceil((hi[2] - lo[2]) / h) + 1, val = new Float32Array(nx * ny * nz), I = (i, j, k) => (k * ny + j) * nx + i, B = 5;
    for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
      const m = (B - 1) / 2, d = f(lo[0] + (i + m) * h, lo[1] + (j + m) * h, lo[2] + (k + m) * h), far = Math.abs(d) > h * B * 1.3;
      for (let c = k; c < Math.min(nz, k + B); c++) for (let b = j; b < Math.min(ny, j + B); b++) for (let a = i; a < Math.min(nx, i + B); a++) val[I(a, b, c)] = far ? d : f(lo[0] + a * h, lo[1] + b * h, lo[2] + c * h);
    }
    const vid = new Int32Array(nx * ny * nz).fill(-1), pos = [], ind = [], E = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]], v = new Float32Array(8);
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      let m = 0; for (let q = 0; q < 8; q++) { v[q] = val[I(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]; if (v[q] < 0) m |= 1 << q; }
      if (m === 0 || m === 255) continue;
      let sx = 0, sy = 0, sz = 0, n = 0;
      for (const [a, b] of E) if ((m >> a & 1) !== (m >> b & 1)) { const u = v[a] / (v[a] - v[b]); sx += (a & 1) + ((b & 1) - (a & 1)) * u; sy += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * u; sz += (a >> 2) + ((b >> 2) - (a >> 2)) * u; n++; }
      vid[I(i, j, k)] = pos.length / 3; pos.push(lo[0] + (i + sx / n) * h, lo[1] + (j + sy / n) * h, lo[2] + (k + sz / n) * h);
    }
    const quad = (a, b, c, d, s) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (s) ind.push(a, b, c, a, c, d); else ind.push(a, c, b, a, d, c); };
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
      const a = val[I(i, j, k)] < 0;
      if (a !== val[I(i + 1, j, k)] < 0) quad(vid[I(i, j - 1, k - 1)], vid[I(i, j, k - 1)], vid[I(i, j, k)], vid[I(i, j - 1, k)], a);
      if (a !== val[I(i, j + 1, k)] < 0) quad(vid[I(i - 1, j, k - 1)], vid[I(i - 1, j, k)], vid[I(i, j, k)], vid[I(i, j, k - 1)], a);
      if (a !== val[I(i, j, k + 1)] < 0) quad(vid[I(i - 1, j - 1, k)], vid[I(i, j - 1, k)], vid[I(i, j, k)], vid[I(i - 1, j, k)], a);
    }
    const N = pos.length / 3, nor = new Float32Array(N * 3), e = h * 0.35;
    for (let q = 0; q < N; q++) {
      let x = pos[q * 3], y = pos[q * 3 + 1], z = pos[q * 3 + 2], gx, gy, gz;
      for (let it = 0; it < 2; it++) {
        gx = f(x + e, y, z) - f(x - e, y, z); gy = f(x, y + e, z) - f(x, y - e, z); gz = f(x, y, z + e) - f(x, y, z - e); const l = Math.hypot(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l;
        if (!it) { const d = cl(f(x, y, z), -h * 0.5, h * 0.5); x -= gx * d; y -= gy * d; z -= gz * d; }
      }
      pos[q * 3] = x; pos[q * 3 + 1] = y; pos[q * 3 + 2] = z; nor[q * 3] = gx; nor[q * 3 + 1] = gy; nor[q * 3 + 2] = gz;
    }
    return { pos, nor, ind };
  }

  /* ---------- Gelenke ---------- */
  // Knochen: 0 Becken, 1 Rumpf, 2 Kopf, 3/4 Oberarme, 5/6 Unterarme, 7/8 Oberschenkel, 9/10 Unterschenkel (links zuerst)
  const U = 0.27, TH = 0.4, HD = [0.07, 0.76], SH = [0.01, 0.61, 0.205], HI = [0.02, 0.06, 0.095];
  const REST = { sit: { sh: 0, el: 0, hip: 0, kn: 0 }, stand: { sh: 0, el: -1.2, hip: -Math.PI / 2, kn: Math.PI / 2 } };
  // Lage der Knochen in der gerechneten Haltung: Ort und Drehung um z
  function rig(r) {
    const at = (p, a, x, y) => [p[0] + Math.cos(a) * x - Math.sin(a) * y, p[1] + Math.sin(a) * x + Math.cos(a) * y], a = r.sh, el = at(SH, a, 0, -U), b = a + r.el, c = r.hip, kn = at(HI, c, TH, 0), d = c + r.kn;
    const F = (p, w) => { const cs = Math.cos(w), sn = Math.sin(w); return { p, w, cs, sn, in: (x, y) => [(x - p[0]) * cs + (y - p[1]) * sn, -(x - p[0]) * sn + (y - p[1]) * cs], out: (x, y) => [p[0] + cs * x - sn * y, p[1] + sn * x + cs * y] }; };
    return { ua: F(SH, a), fa: F(el, b), th: F(HI, c), sn: F(kn, d) };
  }
  const HC = 0.0575, hx = x => 0.1 - x / HC, hy = y => 0.35 + (y - 0.115) / HC;                 // Kopfform von informationsverarbeitung/ (schaut nach −x)
  const headF = (X, Y, Z) => {
    const x = hx(X), y = hy(Y), z = Z / HC, q = Math.abs(z); let d = ell(x, y, z, 0.42, 0.72, 0, 1.78, 1.5, 1.34);
    d = smin(d, ell(x, y, z, -0.62, 0.62, 0, 1.02, 1.2, 1.12), 0.5); d = smin(d, ell(x, y, z, -0.68, -0.36, 0, 0.96, 1.1, 0.98), 0.45); d = smin(d, ell(x, y, q, -0.86, -0.3, 0.6, 0.5, 0.36, 0.32), 0.3);
    d = smin(d, cap(x, y, q, 0.2, -0.82, 0.86, -0.95, -1.42, 0.3, 0.16, 0.24), 0.4); d = smin(d, ell(x, y, z, -1.22, -1.36, 0, 0.36, 0.28, 0.4), 0.3); d = smin(d, ell(x, y, q, -1.36, 0.58, 0.42, 0.3, 0.11, 0.42), 0.24);
    d = smax(d, -ell(x, y, q, -1.74, 0.22, 0.56, 0.3, 0.2, 0.32), 0.16); d = smin(d, cap(x, y, z, -1.52, 0.44, 0, -1.94, -0.2, 0, 0.07, 0.12), 0.18); d = smin(d, ell(x, y, z, -1.88, -0.27, 0, 0.17, 0.12, 0.15), 0.1);
    d = smin(d, ell(x, y, q, -1.68, -0.3, 0.13, 0.17, 0.1, 0.11), 0.14); d = smin(d, ell(x, y, z, -1.52, -0.72, 0, 0.2, 0.085, 0.36), 0.09); d = smin(d, ell(x, y, z, -1.49, -0.89, 0, 0.2, 0.1, 0.31), 0.08); d = smax(d, -cap(x, y, q, -1.78, -0.805, 0, -1.62, -0.8, 0.34, 0.03, 0.015), 0.05);
    d = smin(d, smax(ell(x, y, q, 0.37, -0.04, 1.35, 0.25, 0.44, 0.1), -ell(x, y, q, 0.3, -0.06, 1.46, 0.13, 0.22, 0.09), 0.06), 0.07);                   // Ohren
    d = smin(d, cap(x, y, z, 0.62, -0.9, 0, 0.76, -3.4, 0, 0.78, 0.84), 0.4); return d * HC;
  };
  // Hand: Handfläche nach unten, Daumen innen, Finger leicht gekrümmt (im Rahmen des Unterarms, Handgelenk bei x = 0.225)
  const handF = (x, y, z) => {
    let d = cap(x, y, z, 0.15, 0, 0, 0.235, 0, 0, 0.0285, 0.0225); d = smin(d, ell(x, y, z, 0.268, 0.003, 0.003, 0.046, 0.0165, 0.036), 0.03);
    for (let i = 0; i < 4; i++) { const w = -0.024 + i * 0.0165, l = [0.86, 1, 0.95, 0.76][3 - i], r = i ? 0.0088 : 0.0076; d = smin(d, Math.min(cap(x, y, z, 0.296, 0.004, w, 0.296 + 0.036 * l, -0.004, w * 1.1, r, r * 0.95), cap(x, y, z, 0.296 + 0.036 * l, -0.004, w * 1.1, 0.296 + 0.047 * l, -0.032 * l, w * 1.08, r * 0.95, r * 0.8)), 0.007); }
    return smin(d, Math.min(cap(x, y, z, 0.25, -0.004, 0.026, 0.282, -0.014, 0.047, 0.0125, 0.0095), cap(x, y, z, 0.282, -0.014, 0.047, 0.312, -0.024, 0.044, 0.0095, 0.0078)), 0.012);
  };
  function parts(R) {
    const torso = (x, y, q) => {
      let d = ell(x, y, q, -0.025, 0.09, 0, 0.12, 0.1, 0.16); d = smin(d, ell(x, y, q, -0.005, 0.26, 0, 0.098, 0.16, 0.13), 0.1); d = smin(d, ell(x, y, q, -0.005, 0.45, 0, 0.112, 0.17, 0.152), 0.09);
      d = smin(d, ell(x, y, q, 0.066, 0.5, 0.066, 0.042, 0.05, 0.062), 0.05); d = smin(d, cap(x, y, q, -0.012, 0.605, 0, 0.004, 0.61, 0.17, 0.056, 0.05), 0.06); d = smin(d, cap(x, y, q, 0.0, 0.66, 0.02, 0, 0.62, 0.12, 0.034, 0.03), 0.05);
      return smin(d, cap(x, y, q, 0.0, 0.62, 0, 0.034, 0.79, 0, 0.052, 0.046), 0.05);
    };
    const arm = (x, y, q) => {
      const a = R.ua.in(x, y), b = R.fa.in(x, y), z = q - SH[2]; let d = cap(a[0], a[1], z, 0, -0.005, -0.004, 0, -U, 0, 0.052, 0.034); d = smin(d, ell(a[0], a[1], z, 0.012, -0.13, 0, 0.036, 0.075, 0.036), 0.03);
      d = smin(d, cap(b[0], b[1], z, 0, 0, 0, 0.235, 0, 0, 0.036, 0.0225), 0.02); return smin(d, ell(b[0], b[1], z, 0.07, 0.004, 0, 0.075, 0.037, 0.038), 0.03);
    };
    const leg = (x, y, q) => {
      const a = R.th.in(x, y), b = R.sn.in(x, y), z = q - HI[2]; let d = cap(a[0], a[1], z, 0, 0, 0, TH, 0.004, 0, 0.08, 0.05); d = smin(d, ell(b[0], b[1], z, 0.012, 0.004, 0, 0.05, 0.055, 0.05), 0.03);
      d = smin(d, cap(b[0], b[1], z, 0, 0, 0, 0.002, -0.41, 0, 0.048, 0.031), 0.025); d = smin(d, ell(b[0], b[1], z, -0.02, -0.13, 0, 0.044, 0.1, 0.045), 0.04);
      let f = cap(b[0], b[1], z, -0.03, -0.447, 0, 0.05, -0.43, 0, 0.031, 0.036); f = smin(f, ell(b[0], b[1], z, 0.12, -0.455, 0.004, 0.07, 0.023, 0.041), 0.05); return smax(smin(d, f, 0.035), -0.4775 - b[1], 0.012);
    };
    return { torso, arm, leg, all: (x, y, z) => { const q = Math.abs(z), a = torso(x, y, q); return smin(smin(a, arm(x, y, q), 0.045), leg(x, y, q), 0.055); } };
  }
  const bis = (p, F0, F1, hinge, k) => { const a = F0.p, u = [hinge[0] - a[0], hinge[1] - a[1]], lu = Math.hypot(u[0], u[1]), w = k === 'arm' ? [F1.cs, F1.sn] : [F1.sn, -F1.cs]; const n = [w[0] + u[0] / lu, w[1] + u[1] / lu], l = Math.hypot(n[0], n[1]); return ((p[0] - hinge[0]) * n[0] + (p[1] - hinge[1]) * n[1]) / l; };
  // Anteile der Knochen an einem Punkt. ch: 0 Rumpf, 1 Arm, 2 Bein, 3 Kopf, undefined: aus den Abständen
  function weigher(R, P) {
    return (x, y, z, ch) => {
      const q = Math.abs(z), k = z > 0 ? 1 : 0, w = {}, add = (b, v) => { if (v > 0.004) w[b] = (w[b] || 0) + v; };
      let a = 0, l = 0;
      if (ch === undefined) {
        const t = P.torso(x, y, q), da = P.arm(x, y, q), dl = P.leg(x, y, q);
        a = ss(-1, 1, (Math.min(t, dl) - da) / (0.001 + 0.05 * (1 - ss(0.07, 0.2, Math.hypot(x - SH[0], y - SH[1], q - SH[2])))));
        l = ss(-1, 1, (Math.min(t, da) - dl) / (0.001 + 0.07 * (1 - ss(0.09, 0.24, Math.hypot(x - HI[0], y - HI[1], q - HI[2])))));
      } else if (ch === 1) a = ss(0.12, 0.21, q); else if (ch === 2) l = ss(0, 0.13, Math.hypot(x, y - 0.13));
      const s = Math.max(0, 1 - a - l), hd = ch === 3 || ch === undefined || ch === 0 ? ss(0.665, 0.735, y) : 0, lo = ss(0.03, 0.17, y);
      add(2, s * hd); add(1, s * (1 - hd) * lo); add(0, s * (1 - hd) * (1 - lo));
      if (a > 0) { const e = ss(-0.04, 0.04, bis([x, y], R.ua, R.fa, R.fa.p, 'arm')); add(3 + k, a * (1 - e)); add(5 + k, a * e); }
      if (l > 0) { const e = ss(-0.055, 0.055, bis([x, y], R.th, R.sn, R.sn.p, 'leg')); add(7 + k, l * (1 - e)); add(9 + k, l * e); }
      const L = Object.entries(w).sort((m, n) => n[1] - m[1]).slice(0, 4), S = L.reduce((m, n) => m + n[1], 0) || 1; return [L.map(m => +m[0]).concat([0, 0, 0, 0]).slice(0, 4), L.map(m => m[1] / S).concat([0, 0, 0, 0]).slice(0, 4)];
    };
  }
  // Sammelt Netze zu einem mit Knochengewichten und Merkmal aK = (Art, a, b, Deckkraft)
  function sink() { const A = { p: [], n: [], k: [], si: [], sw: [], ix: [] }; return { A,
    put(m, wf, kf) { const b = A.p.length / 3; for (let i = 0; i < m.pos.length; i += 3) { const x = m.pos[i], y = m.pos[i + 1], z = m.pos[i + 2], w = wf(x, y, z); A.p.push(x, y, z); A.n.push(m.nor[i], m.nor[i + 1], m.nor[i + 2]); A.si.push(...w[0]); A.sw.push(...w[1]); A.k.push(...kf(x, y, z)); } for (const i of m.ind) A.ix.push(b + i); },
    geo() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(A.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(A.n, 3)); g.setAttribute('aK', new T.Float32BufferAttribute(A.k, 4)); g.setAttribute('skinIndex', new T.Uint16BufferAttribute(A.si, 4)); g.setAttribute('skinWeight', new T.Float32BufferAttribute(A.sw, 4)); g.setIndex(A.ix); g.computeBoundingSphere(); g.boundingSphere.radius = 1.2; return g; } }; }
  const move = (m, dx, dy, dz, fz) => { const o = { pos: m.pos.slice(), nor: Array.from(m.nor), ind: m.ind.slice() }; for (let i = 0; i < o.pos.length; i += 3) { o.pos[i] += dx; o.pos[i + 1] += dy; o.pos[i + 2] = (fz || 1) * o.pos[i + 2] + dz; o.nor[i + 2] *= fz || 1; } if (fz < 0) for (let i = 0; i < o.ind.length; i += 3) { const t = o.ind[i]; o.ind[i] = o.ind[i + 1]; o.ind[i + 1] = t; } return o; };
  const turn = (m, F) => { const o = { pos: m.pos.slice(), nor: Array.from(m.nor), ind: m.ind }; for (let i = 0; i < o.pos.length; i += 3) { const p = F.out(o.pos[i], o.pos[i + 1]); const nx = o.nor[i], ny = o.nor[i + 1]; o.pos[i] = p[0]; o.pos[i + 1] = p[1]; o.nor[i] = nx * F.cs - ny * F.sn; o.nor[i + 1] = nx * F.sn + ny * F.cs; } return o; };
  const ball = (c, r, n) => { const g = new T.SphereGeometry(1, n || 18, Math.round((n || 18) * 0.7)), p = g.attributes.position, o = { pos: [], nor: [], ind: Array.from(g.index.array) }; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), l = Math.hypot(x / r[0], y / r[1], z / r[2]); o.pos.push(c[0] + x * r[0], c[1] + y * r[1], c[2] + z * r[2]); o.nor.push(x / r[0] / l, y / r[1] / l, z / r[2] / l); } return o; };

  let HEAD = null, HANDM = null; const GEO = {}, Q = opts.low ? (opts.low === true ? 1.35 : opts.low) : 1;
  function geos(kind) {
    if (GEO[kind]) return GEO[kind];
    const R = rig(REST[kind]), P = parts(R), W = weigher(R, P), G = sink(), S = sink(), fixed = (b) => () => [[b, 0, 0, 0], [1, 0, 0, 0]];
    HEAD = HEAD || netz(headF, [-0.13, -0.085, -0.1], [0.14, 0.24, 0.1], 0.0052 * Q); HANDM = HANDM || netz(handF, [0.18, -0.06, -0.05], [0.37, 0.04, 0.075], 0.0044 * Q);
    /* ---- innen, gläsern: Gehirn und Lunge (zuerst gezeichnet) ---- */
    const brain = netz((x, y, z) => { const q = Math.abs(z), X = hx(x), Y = hy(y), Z = q / HC; let d = ell(X, Y, Z, 0.42, 0.88, 0.5, 1.5, 1.04, 0.64); d = smin(d, ell(X, Y, Z, 0, 0.32, 0.72, 0.9, 0.42, 0.36), 0.25); d = smin(d, ell(X, Y, Z, 1.32, -0.12, 0.34, 0.52, 0.36, 0.5), 0.06); return smin(d, cap(X, Y, z / HC, 0.62, 0.1, 0, 0.8, -1.7, 0, 0.24, 0.13), 0.2) * HC; }, [-0.12, -0.01, -0.08], [0.1, 0.22, 0.08], 0.0052 * Q);
    G.put(move(brain, HD[0], HD[1], 0), fixed(2), () => [1, 0, 0, 1]);
    const lung = netz((x, y, z0) => { const z = Math.abs(z0); return smax(smax(ell(x, y, z, -0.008, 0.45, 0.079, 0.082, 0.14, 0.054), -(y - 0.34 + z * 0.2), 0.03), -ell(x, y, z0, 0.045, 0.45, -0.02, 0.055, 0.075, 0.055), 0.02); }, [-0.11, 0.29, -0.15], [0.1, 0.62, 0.15], 0.0085 * Q);
    G.put(lung, (x, y, z) => W(x, y, z, 0), () => [2, 0, 0, 1]);
    /* ---- Haut: Körper, Kopf und Hände gehen weich ineinander über ---- */
    const bx = kind === 'sit' ? [[-0.17, -0.45, -0.3], [0.62, 0.8, 0.3]] : [[-0.17, -0.87, -0.3], [0.32, 0.8, 0.3]];
    G.put(netz(P.all, bx[0], bx[1], 0.0125 * Q), (x, y, z) => W(x, y, z), (x, y, z) => { const b = R.fa.in(x, y); return [0, 0, 0, Math.min(1 - ss(0.7, 0.75, y), Math.abs(z) > 0.15 && Math.abs(b[1]) < 0.06 ? 1 - ss(0.185, 0.215, b[0]) : 1)]; });
    G.put(move(HEAD, HD[0], HD[1], 0), (x, y, z) => W(x, y, z, 3), (x, y) => [0, 0, 0, ss(0.695, 0.745, y)]);
    [-1, 1].forEach((s, i) => { const h = turn(move(HANDM, 0, 0, s * SH[2], -s), R.fa); G.put(h, fixed(5 + i), (x, y) => [0, 0, 0, ss(0.185, 0.215, R.fa.in(x, y)[0])]); });

    /* ---- innen, fest: Adern, Herz, Augen ---- */
    const C = p => new T.CatmullRomCurve3(p.map(q => V(q[0], q[1], q[2])), false, 'catmullrom', 0.5);
    function tube(pts, r0, r1, v0, v1, d0, ch, step) {
      const c = C(pts), L = c.getLength(), n = Math.max(6, Math.round(L / (step || 0.024) / Q)), fr = c.computeFrenetFrames(n, false), K = r0 > 0.003 ? 7 : 4, b = S.A.p.length / 3, A = S.A;
      for (let i = 0; i <= n; i++) { const u = i / n, p = c.getPointAt(u), r = r0 + (r1 - r0) * u, w = W(p.x, p.y, p.z, ch), N = fr.normals[i], M = fr.binormals[i];
        for (let j = 0; j < K; j++) { const a = j / K * TAU, cs = Math.cos(a), sn = Math.sin(a), x = N.x * cs + M.x * sn, y = N.y * cs + M.y * sn, z = N.z * cs + M.z * sn; A.p.push(p.x + x * r, p.y + y * r, p.z + z * r); A.n.push(x, y, z); A.k.push(0, v0 + (v1 - v0) * u, d0 + L * u, r); A.si.push(...w[0]); A.sw.push(...w[1]); } }
      for (let i = 0; i < n; i++) for (let j = 0; j < K; j++) { const a = b + i * K + j, e = b + i * K + (j + 1) % K; A.ix.push(a, e, a + K, e, e + K, a + K); }
      return d0 + L;
    }
    let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const bed = (a, b, c, r, n, v0, v1, d0, w, ch) => { n = Math.round(n / Q); for (let i = 0; i < n; i++) { const th = rnd() * TAU, u = rnd() * 2 - 1, k = Math.pow(rnd(), 0.35), s = Math.sqrt(1 - u * u), m = [c[0] + r[0] * k * s * Math.cos(th), c[1] + r[1] * k * u, c[2] + r[2] * k * s * Math.sin(th)], q = (e, f) => [e[0] + (m[0] - e[0]) * f + (rnd() - 0.5) * 0.01, e[1] + (m[1] - e[1]) * f + (rnd() - 0.5) * 0.01, e[2] + (m[2] - e[2]) * f + (rnd() - 0.5) * 0.01]; tube([a, q(a, 0.55), m, q(b, 0.55), b], w, w, v0, v1, d0, ch, 0.03); } };
    const H = [0.035, 0.47, -0.018], ua = (x, y, z, s) => { const p = R.ua.out(x, y); return [p[0], p[1], s * (SH[2] + z)]; }, fa = (x, y, z, s) => { const p = R.fa.out(x, y); return [p[0], p[1], s * (SH[2] + z)]; }, th = (x, y, z, s) => { const p = R.th.out(x, y); return [p[0], p[1], s * (HI[2] + z)]; }, sn = (x, y, z, s) => { const p = R.sn.out(x, y); return [p[0], p[1], s * (HI[2] + z)]; };
    tube([H, [0.03, 0.53, -0.006], [0.008, 0.565, -0.004], [-0.032, 0.555, -0.012], [-0.05, 0.5, -0.014], [-0.05, 0.36, -0.012], [-0.046, 0.24, -0.01], [-0.045, 0.14, -0.006]], 0.0125, 0.0085, 0, 0, 0, 0);
    tube([[-0.045, 0.14, 0.016], [-0.04, 0.28, 0.02], [-0.018, 0.41, 0.03], [0.034, 0.48, 0.02]], 0.0085, 0.011, 1, 1, 0, 0); tube([[0, 0.59, 0.02], [0.014, 0.54, 0.03], [0.034, 0.5, 0.022]], 0.0095, 0.011, 1, 1, 0, 0);
    for (const s of [-1, 1]) {
      tube([[0.006, 0.565, 0.004 * s], [0.004, 0.61, 0.022 * s], [0.022, 0.69, 0.027 * s], [0.036, 0.77, 0.027 * s], [0.045, 0.83, 0.022 * s]], 0.005, 0.0034, 0, 0, 0.1, 0); tube([[0.022, 0.84, 0.032 * s], [0.018, 0.76, 0.036 * s], [0.002, 0.67, 0.036 * s], [0, 0.59, 0.02]], 0.0036, 0.0058, 1, 1, 0.3, 0);
      bed([0.045, 0.83, 0.022 * s], [0.022, 0.84, 0.032 * s], [0.055, 0.91, 0.03 * s], [0.07, 0.048, 0.03], 16, 0, 1, 0.4, 0.0011, 3);
      const ar = [[0, 0.568, 0.01 * s], [-0.008, 0.585, 0.07 * s], [-0.004, 0.6, 0.15 * s], ua(0.012, -0.08, 0, s), ua(0.012, -0.21, 0, s), fa(0.04, 0.005, 0, s), fa(0.16, 0, 0, s), fa(0.235, 0, 0, s)], ve = ar.map((p, i) => i < 3 ? [p[0], p[1] - 0.012, p[2] + 0.004] : i < 5 ? ua(-0.008, i === 3 ? -0.08 : -0.23, 0.006, s) : fa([0.02, 0.16, 0.235][i - 5], -0.006, -0.012, s));
      const da = tube(ar, 0.0062, 0.0034, 0, 0, 0.1, 1); tube(ve.reverse().concat([[0, 0.59, 0.02]]), 0.0036, 0.0066, 1, 1, 0.4, 1);
      bed(fa(0.235, 0, 0, s), fa(0.235, -0.006, -0.012, s), fa(0.275, -0.002, 0, s), [0.03, 0.006, 0.022], 9, 0, 1, da, 0.0012, 1); for (let i = 0; i < 4; i++) { const w = -0.024 + i * 0.0165, l = [0.86, 1, 0.95, 0.76][3 - i]; tube([fa(0.24, 0, 0, s), fa(0.29, 0.002, -w, s), fa(0.33, -0.006, -w * 1.1, s), fa(0.296 + 0.047 * l, -0.03 * l, -w * 1.08, s)], 0.0014, 0.0008, 0.1, 0.5, da, 1, 0.012); }
      bed(ua(0.012, -0.06, 0, s), ua(-0.008, -0.08, 0.006, s), ua(0.004, -0.13, 0, s), [0.028, 0.075, 0.026], 8, 0, 1, 0.3, 0.0012, 1); bed(fa(0.03, 0.004, 0, s), fa(0.03, -0.006, -0.01, s), fa(0.09, 0, 0, s), [0.07, 0.022, 0.022], 7, 0, 1, 0.45, 0.0012, 1);
      const le = [[-0.045, 0.145, -0.006], [-0.03, 0.1, 0.045 * s], th(0.03, 0.004, -0.006, s), th(0.2, 0.004, 0, s), th(0.34, 0.002, 0, s), sn(-0.004, -0.06, 0, s), sn(0, -0.22, 0, s), sn(0.004, -0.4, 0, s), sn(0.04, -0.438, 0.002, s), sn(0.12, -0.45, 0.004, s)], lv = [[-0.045, 0.145, 0.016], [-0.04, 0.095, 0.05 * s], th(0.03, -0.014, 0.012, s), th(0.2, -0.014, 0.016, s), th(0.33, -0.016, 0.014, s), sn(-0.018, -0.07, 0.014, s), sn(-0.014, -0.22, 0.014, s), sn(-0.008, -0.4, 0.012, s), sn(0.03, -0.446, 0.014, s), sn(0.11, -0.456, 0.016, s)];
      const dl = tube(le, 0.0078, 0.0036, 0, 0, 0.5, 2); tube(lv.reverse(), 0.004, 0.0082, 1, 1, 1.1, 2);
      bed(sn(0.1, -0.45, 0, s), sn(0.1, -0.456, 0.014, s), sn(0.13, -0.455, 0.004, s), [0.04, 0.008, 0.026], 7, 0, 1, dl, 0.0012, 2); bed(th(0.14, 0.004, 0, s), th(0.14, -0.014, 0.014, s), th(0.2, 0, 0, s), [0.14, 0.05, 0.046], 14, 0, 1, 0.8, 0.0013, 2); bed(sn(0, -0.1, 0, s), sn(-0.014, -0.1, 0.014, s), sn(-0.014, -0.15, 0, s), [0.032, 0.11, 0.03], 10, 0, 1, 1.1, 0.0012, 2);
      tube([H, [0.034, 0.5, 0.01 * s], [0.002, 0.495, 0.042 * s], [-0.01, 0.48, 0.06 * s]], 0.0085, 0.0055, 1, 1, 0, 0); tube([[-0.014, 0.45, 0.06 * s], [0.004, 0.455, 0.03 * s], [0.024, 0.465, -0.01]], 0.005, 0.0075, 0, 0, 0.3, 0); bed([-0.01, 0.48, 0.06 * s], [-0.014, 0.45, 0.06 * s], [-0.006, 0.45, 0.085 * s], [0.064, 0.105, 0.036], 24, 1, 0, 0.2, 0.0013, 0);
      bed([-0.05, 0.3, -0.01], [-0.042, 0.29, 0.018], [-0.055, 0.29, 0.066 * s], [0.02, 0.036, 0.02], 7, 0, 1, 0.35, 0.0013, 0);
    }
    bed([-0.046, 0.25, -0.01], [-0.042, 0.25, 0.018], [0.022, 0.22, 0], [0.05, 0.08, 0.085], 24, 0, 1, 0.42, 0.0014, 0);
    const heart = netz((x, y, z) => { let d = ell(x, y, z, 0.032, 0.448, -0.02, 0.034, 0.042, 0.036); d = smin(d, ell(x, y, z, 0.046, 0.415, -0.034, 0.02, 0.026, 0.021), 0.03); d = smin(d, ell(x, y, z, 0.02, 0.478, 0.006, 0.024, 0.024, 0.024), 0.012); return smin(d, ell(x, y, z, 0.026, 0.482, -0.036, 0.021, 0.02, 0.02), 0.012); }, [-0.02, 0.37, -0.075], [0.085, 0.52, 0.045], 0.006 * Q);
    S.put(heart, (x, y, z) => W(x, y, z, 0), () => [1, 0, 0, 1]);
    for (const s of [-1, 1]) { const c = [HD[0] + 0.0785, HD[1] + 0.1085, 0.0318 * s], r = 0.0122, m = ball(c, [r, r, r], 22), vor = i => m.pos[3 * i] > c[0] + 0.45 * r; m.ind = m.ind.filter((v, i, L) => { const k = i - i % 3; return vor(L[k]) && vor(L[k + 1]) && vor(L[k + 2]); }); S.put(m, fixed(2), (x, y, z) => { const d = Math.hypot(y - c[1], z - c[2]) / r; return [2, x > c[0] ? d : 1, 0, 1]; }); }
    return (GEO[kind] = { glass: G.geo(), solid: S.geo(), R });
  }

  /* ---------- Schattierer ---------- */
  const VS = 'attribute vec4 aK; uniform float uT, uBeat, uOwn; varying vec3 vN, vP, vQ; varying vec4 vK; varying float vO;\n#include <common>\n#include <skinning_pars_vertex>\n#include <logdepthbuf_pars_vertex>\n#include <clipping_planes_pars_vertex>\nvoid main(){ vK = aK; vQ = position; vO = 0.;\n#ifdef USE_SKINNING\n vO = uOwn * dot(skinWeight, step(vec4(.5), skinIndex) * step(skinIndex, vec4(2.5)));\n#endif\n#include <beginnormal_vertex>\n#include <skinbase_vertex>\n#include <skinnormal_vertex>\n vec3 transformed = position; DISP\n#include <skinning_vertex>\n vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.); vP = mvPosition.xyz; vN = normalize(normalMatrix * objectNormal); gl_Position = projectionMatrix * mvPosition;\n#include <logdepthbuf_vertex>\n#include <clipping_planes_vertex>\n}';
  const FH = 'uniform vec3 uC; uniform float uK, uA, uT, uSick, uBrain, uShut, uOp, uIn; varying vec3 vN, vP, vQ; varying vec4 vK; varying float vO;\n#include <common>\n#include <logdepthbuf_pars_fragment>\n#include <clipping_planes_pars_fragment>\n';
  const GLASS = FH + `float fold(vec3 p){ p.z = abs(p.z); p *= 1.3; vec3 a = p + .34 * sin(p.yzx * 2.7 + vec3(.3, 1.9, 4.1)); a += .17 * sin(a.zxy * 5.3 + vec3(2.2, .4, 1.1)); a += .06 * sin(a.yzx * 11.); return sin(a.x * 6.2 + 1.3 * sin(a.y * 4.1)) + sin(a.y * 7.1 + 1.2 * sin(a.z * 4.7)) + sin(a.z * 6.6 + 1.1 * sin(a.x * 3.9)); }
void main(){
#include <clipping_planes_fragment>
#include <logdepthbuf_fragment>
 vec3 n = normalize(vN), v = normalize(-vP); float f = 1. - abs(dot(n, v)), s = pow(max(dot(n, normalize(vec3(-.4, .8, .5))), 0.), 18.); vec4 c;
 if (vK.x < .5) { vec3 k = mix(uC, vec3(.74, .72, .68), uSick * .75); k = mix(mix(k, vec3(.52, .55, .61), (1. - uBrain) * .6), k, uIn); float l = max(dot(n, normalize(vec3(-.3, .7, .65))), 0.); c = vec4(k * mix(.72 + .22 * l + .3 * f, .86 + .3 * f, uIn) + s * .4, clamp(uA + (1. - uIn) * .09 + uK * pow(f, 2.1) + s * .28, 0., .96) * vK.w); }
  else if (uIn < .5) discard;
 else if (vK.x < 1.5) { vec3 q = (vQ - vec3(${(HD[0]).toFixed(3)}, ${(HD[1] + 0.115).toFixed(4)}, 0.)) / ${HC}; q = vec3(.1 - q.x, .35 + q.y, q.z); float w = fold(q), l = 1. - smoothstep(.0, .42, abs(w)); l *= 1. - smoothstep(-.35, -.6, q.y);
  float go = uBrain * (.5 + .5 * sin(uT * 2.1 + q.x * 2.4 + q.y * 1.7)); vec3 k = mix(vec3(.46, .49, .56), vec3(.96, .56, .72), uBrain) + s * .25 - .12 * l + go * .1; c = vec4(k, clamp(.24 + .3 * l + .55 * pow(f, 2.2) + s * .2, 0., .92)); }
 else c = vec4(vec3(.95, .56, .62) * mix(1., .72, uSick) + s * .2, clamp(.05 + .5 * pow(f, 2.1) + s * .15, 0., 1.));
 gl_FragColor = vec4(c.rgb, c.a * uOp * (1. - vO)); }`;
  const SOLID = FH + `uniform float uFlow;
void main(){
#include <clipping_planes_fragment>
#include <logdepthbuf_fragment>
 if (vO > .5 || (uIn < .5 && vK.x < 1.5)) discard; vec3 n = normalize(vN), c; float l = .62 + .5 * max(dot(n, normalize(vec3(-.3, .7, .65))), 0.), sp = pow(max(dot(n, normalize(vec3(-.2, .5, .85))), 0.), 30.);
 if (vK.x < .5) { c = mix(vec3(.88, .17, .18), vec3(.25, .39, .85), smoothstep(.25, .75, vK.y)); float b = fract(vK.z * 15. - uT * .9 * uFlow), k = smoothstep(.55, .8, b) * (1. - smoothstep(.92, 1., b)); c = mix(c, vec3(.55, .5, .56), uSick * .45) * l + vec3(1., .86, .8) * k * .26 * min(uFlow, 1.) + sp * .35; }
 else if (vK.x < 1.5) c = mix(vec3(.80, .16, .17), vec3(.42, .22, .26), uSick * .6) * l + sp * .5;
 else { float d = vK.y; c = mix(vec3(.02, .03, .05), mix(vec3(.16, .36, .60), vec3(.10, .2, .36), smoothstep(.36, .56, d)), smoothstep(.22, .27, d)); c = mix(c, vec3(.95, .96, .97), smoothstep(.56, .61, d)); c = mix(mix(mix(uC * .22, uC * .5, smoothstep(.22, .27, d)), mix(uC, vec3(1.), .6), smoothstep(.54, .61, d)), c, uIn); c = c * l + sp * .7; c = mix(c, uC * .72 * l, uShut); }
 gl_FragColor = vec4(c, uOp); }`;
  const T0 = { value: 0 }, now = () => { T0.value = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000 % 1000; };
  function mats(tint) {
    const u = { uC: { value: new T.Color(tint || '#8fbcf2') }, uK: { value: 0.86 }, uA: { value: 0.11 }, uT: T0, uSick: { value: 0 }, uBrain: { value: 1 }, uShut: { value: 0 }, uBeat: { value: 1 }, uFlow: { value: 1 }, uOp: { value: 1 }, uOwn: { value: 0 }, uIn: { value: 1 } };
    const mk = (fs, disp, o) => { const m = new T.ShaderMaterial(Object.assign({ uniforms: u, vertexShader: VS.replace('DISP', disp), fragmentShader: fs, clipping: true }, o)); if (OLD) m.skinning = true; return m; };
    const pulse = 'float ph = fract(uT * 1.15), pu = uBeat * smoothstep(0., .08, ph) * exp(-ph * 6.);';
    return { u, glass: mk(GLASS, '', { transparent: true, depthWrite: false }), solid: mk(SOLID, pulse + ' transformed += normal * (aK.x < .5 ? aK.w * .35 * pu * (1. - aK.y) : aK.x < 1.5 ? -.0035 * pu : 0.);', {}) };
  }

  /* ---------- Figur ---------- */
  const col = c => { const q = new T.Color(c); return opts.linear ? q.convertSRGBToLinear() : q; }, std = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: col(c), roughness: 0.5, metalness: 0, envMapIntensity: 0.6 }, o));
  const add = (g, geo, m, p, r) => { const q = new T.Mesh(geo, m); if (p) q.position.set(p[0], p[1], p[2]); if (r) q.rotation.set(r[0], r[1], r[2]); g.add(q); return q; }, grp = (g, x, y, z) => { const q = new T.Group(); q.position.set(x || 0, y || 0, z || 0); g.add(q); return q; };
  const wire = (pts, r, n) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => V(p[0], p[1], p[2]))), n || 20, r, 6, false);
  function person(o) {
    o = o || {}; const kind = o.stand ? 'stand' : 'sit', B = geos(kind), M = mats(o.tint), g = new T.Group(), up = grp(g), hd = grp(up, HD[0], HD[1], 0);
    const arms = [-1, 1].map(s => { const sh = grp(up, SH[0], SH[1], s * SH[2]), tw = grp(sh), el = grp(tw, 0, -U, 0); return { sh, tw, el, s }; }), legs = [-1, 1].map(s => { const hip = grp(g, HI[0], HI[1], s * HI[2]), kn = grp(hip, TH, 0, 0); return { hip, kn, s }; });
    const bones = [g, up, hd, arms[0].tw, arms[1].tw, arms[0].el, arms[1].el, legs[0].hip, legs[1].hip, legs[0].kn, legs[1].kn], R = B.R;
    const inv = (x, y, z, w) => new T.Matrix4().makeRotationZ(w).setPosition(x, y, z), I = m => { const q = new T.Matrix4(); return q.invert ? q.copy(m).invert() : q.getInverse(m); };
    const bi = [inv(0, 0, 0, 0), inv(0, 0, 0, 0), inv(HD[0], HD[1], 0, 0), ...[-1, 1].map(s => inv(R.ua.p[0], R.ua.p[1], s * SH[2], R.ua.w)), ...[-1, 1].map(s => inv(R.fa.p[0], R.fa.p[1], s * SH[2], R.fa.w)), ...[-1, 1].map(s => inv(R.th.p[0], R.th.p[1], s * HI[2], R.th.w)), ...[-1, 1].map(s => inv(R.sn.p[0], R.sn.p[1], s * HI[2], R.sn.w))].map(I);
    const sk = new T.Skeleton(bones, bi), one = new T.Matrix4(), skins = [['solid', o.order || 3], ['glass', (o.order || 3) + 1]].map(([k, ro]) => { const m = new T.SkinnedMesh(B[k], M[k]); m.bind(sk, one); m.frustumCulled = false; m.renderOrder = ro; m.onBeforeRender = now; m.raycast = () => {}; m.userData.glas = k; m.userData.keep = true; g.add(m); return m; });
    // Zubehör: Schulterklappen, Kopfhörer, Schultergurte, Sauerstoffmaske
    if (o.stripes) for (const s of [-1, 1]) { const ep = grp(up, -0.004, 0.668, s * 0.125); ep.userData.zub = true; ep.rotation.x = s * 0.26; for (let k = 0; k < o.stripes; k++) add(ep, new T.BoxGeometry(0.008, 0.004, 0.042), M.gold = M.gold || std('#e9b93e', { roughness: 0.3, metalness: 0.4, emissive: col('#7a5510'), emissiveIntensity: 0.5 }), [0.026 - k * 0.0165, 0, 0]); }
    const hs = grp(hd); if (o.headset) { const m = std('#262b32', { roughness: 0.4 }); add(hs, new T.TorusGeometry(0.116, 0.008, 8, 36, Math.PI), m, [-0.012, 0.108, 0], [0, Math.PI / 2, 0]).scale.set(0.84, 1, 1); for (const s of [-1, 1]) { add(hs, new T.CylinderGeometry(0.034, 0.034, 0.022, 28), m, [-0.014, 0.093, s * 0.094], [Math.PI / 2, 0, 0]); add(hs, new T.TorusGeometry(0.026, 0.0085, 8, 28), std('#12151a', { roughness: 0.8 }), [-0.014, 0.093, s * 0.083]); } add(hs, wire([[-0.01, 0.08, -0.105], [0.06, 0.045, -0.094], [0.108, 0.036, -0.04]], 0.0035), m); add(hs, new T.SphereGeometry(0.008, 12, 10), m, [0.109, 0.036, -0.036]); }
    const belt = grp(up); belt.visible = !!o.belt; { const m = std('#d9912b', { roughness: 0.8 }); for (const s of [-1, 1]) add(belt, wire([[-0.075, 0.62, s * 0.085], [-0.01, 0.678, s * 0.088], [0.06, 0.64, s * 0.086], [0.118, 0.53, s * 0.07], [0.118, 0.36, s * 0.04], [0.112, 0.22, 0.01 * s]], 0.0095, 30), m).scale.set(1, 1, 1); add(belt, new T.CylinderGeometry(0.028, 0.028, 0.018, 24), std('#c3c9cf', { metalness: 0.7, roughness: 0.3 }), [0.118, 0.21, 0], [0, 0, Math.PI / 2]); }
    const mask = grp(hd); mask.visible = !!o.mask; { const m = std('#e8d25a', { roughness: 0.45, transparent: true, opacity: 0.88 }), w = std('#eef1f4', { roughness: 0.5 }); add(mask, new T.SphereGeometry(0.043, 24, 16), m, [0.095, 0.045, 0]).scale.set(0.75, 1.1, 0.92); add(mask, new T.TorusGeometry(0.1, 0.0038, 6, 40), w, [-0.012, 0.062, 0], [Math.PI / 2, -0.15, 0]).scale.set(1.06, 0.88, 1); add(mask, wire([[0.122, 0.03, 0], [0.15, -0.08, 0.03], [0.12, -0.25, 0.12], [0.02, -0.42, 0.22]], 0.0065), w); }
    if (o.helm) {   // Helm als Glasschale mit dunklerem Visier: das Gehirn bleibt sichtbar
      const h = grp(hd), sh = (c, op, r) => std(c, { transparent: true, opacity: op, roughness: r, depthWrite: false, side: T.FrontSide }), put = (geo, m, x, y, z, a, b, c, ro) => { const q = add(h, geo, m, [x, y, z]); q.scale.set(a, b, c); q.renderOrder = (o.order || 3) + ro; q.userData.keep = true; return q; }, dr = o.helm === 'druck';
      put(new T.SphereGeometry(1, 40, 28), sh(o.helmC || (dr ? '#f2f4f5' : '#c3cace'), 0.3, 0.25), dr ? 0.012 : -0.01, 0.118, 0, dr ? 0.165 : 0.142, dr ? 0.17 : 0.146, dr ? 0.155 : 0.128, 2);
      put(new T.SphereGeometry(1, 40, 20, Math.PI - 1.15, 2.3, dr ? 0.8 : 0.95, dr ? 1.3 : 0.75), sh('#10161c', 0.5, 0.05), dr ? 0.016 : -0.006, 0.12, 0, dr ? 0.172 : 0.15, dr ? 0.172 : 0.15, dr ? 0.16 : 0.133, 3);
      if (dr) { const r = add(h, new T.TorusGeometry(0.125, 0.018, 12, 44), std('#aeb6bd', { metalness: 0.8, roughness: 0.3 }), [0.004, -0.04, 0], [Math.PI / 2, 0, 0]); r.userData.keep = true; }
      else { put(new T.SphereGeometry(1, 28, 20), std('#2d332c', { roughness: 0.8 }), 0.112, 0.045, 0, 0.042, 0.05, 0.043, 0); add(h, wire([[0.145, 0.02, 0], [0.165, -0.08, -0.02], [0.13, -0.2, -0.05], [0.115, -0.3, -0.1]], 0.012, 24), std('#22262a', { roughness: 0.9 })); }
    }
    if (!opts.pick) g.traverse(q => { q.raycast = () => {}; });
    const u = M.u; g.userData = { up, hd, head: hd, arms, legs, belt, mask, hs, skins, mat: M, kind, glas: true, tint: new T.Color(o.tint || '#8fbcf2'),
      state(s) { if (s.shut !== undefined) u.uShut.value = +s.shut; if (s.sick !== undefined) u.uSick.value = s.sick; if (s.brain !== undefined) u.uBrain.value = s.brain; if (s.beat !== undefined) { u.uBeat.value = s.beat; u.uFlow.value = Math.min(1, s.beat); } if (s.op !== undefined) u.uOp.value = s.op; if (s.own !== undefined) { u.uOwn.value = +s.own; up.children.forEach(c => { if (c.userData.zub) c.visible = !s.own; }); } } };
    if (o.stand) pose(g, { stand: true }); return g;
  }
  /* ---------- Haltung ---------- */
  const _a = V(0, 0, 0), _b = V(0, 0, 0), _q = new T.Quaternion(), L2 = 0.44, _c = V(0, 0, 0), _m = new T.Matrix4();
  // Zwei-Glied-Kette: Winkel im mittleren Gelenk aus dem Abstand
  function pose(p, o) {
    const u = p.userData; if (o.stand) { u.legs.forEach(l => { l.hip.rotation.set(0, 0, -Math.PI / 2); l.kn.rotation.set(0, 0, Math.PI / 2); }); u.arms.forEach(a => { a.sh.rotation.set(0, 0, 0); a.el.rotation.set(0, 0, -1.2); }); }
    if (o.lean !== undefined) u.up.rotation.z = -o.lean; if (o.head) u.hd.rotation.set(o.head[0], o.head[1], o.head[2]); u.up.updateMatrix(); const inv = _m.copy(u.up.matrix); if (inv.invert) inv.invert(); else inv.getInverse(u.up.matrix);
    const iv = inv.clone();
    (o.hands || []).forEach((h, k) => { if (!h) return; const a = u.arms[k]; _a.set(h.x, h.y, h.z).applyMatrix4(iv).sub(a.sh.position); const d = cl(_a.length(), 0.14, 2 * U - 0.008), e = Math.PI / 2 - Math.acos(cl((2 * U * U - d * d) / (2 * U * U), -1, 1));
      a.el.rotation.set(0, 0, e); _b.set(U * Math.cos(e), -U + U * Math.sin(e), 0).normalize(); _c.copy(_a).normalize(); a.sh.quaternion.setFromUnitVectors(_b, _c); const w = o.out === undefined ? 0.35 : o.out; a.sh.quaternion.premultiply(_q.setFromAxisAngle(_c, -a.s * w)); });
    (o.feet || []).forEach((h, k) => { if (!h) return; const l = u.legs[k], x = h.x - l.hip.position.x, y = h.y + 0.035 - l.hip.position.y, z = h.z - l.hip.position.z, d = cl(Math.hypot(x, y), 0.2, TH + L2 - 0.004), A = Math.acos(cl((TH * TH + d * d - L2 * L2) / (2 * TH * d), -1, 1)), C = Math.acos(cl((TH * TH + L2 * L2 - d * d) / (2 * TH * L2), -1, 1));
      l.hip.rotation.order = 'YZX'; l.hip.rotation.set(0, -Math.atan2(z, Math.max(0.2, x)), Math.atan2(y, Math.hypot(x, z)) + A); l.kn.rotation.set(0, 0, C - Math.PI / 2); });
    return p;
  }
  // Andere Fassung eines Stoffs mit eigenen Werten, sonst denselben (für Auswahl und Geisterbild auf den Flugzeugseiten)
  function variant(m, v, o) { const u = {}; for (const k in m.uniforms) u[k] = k in v ? { value: v[k] } : m.uniforms[k]; return new T.ShaderMaterial(Object.assign({ uniforms: u, vertexShader: m.vertexShader, fragmentShader: m.fragmentShader, clipping: true, transparent: m.transparent, depthWrite: m.depthWrite }, o)); }
  function sitz(o) {
    const k = o.k || 1, at = o.at || [0, 0, 0], p = person(o), loc = q => q && V((q.x - at[0]) / k, (q.y - at[1]) / k, (q.z - (at[2] || 0)) / k), l = o.lean || 0;
    pose(p, { lean: l, head: o.head || [0, 0, l], hands: (o.hands || []).map(loc), feet: (o.feet || []).map(loc), out: o.out }); p.updateMatrixWorld(true);
    const J = {}, u = p.userData, w = (g, x, y) => { const q = V(x || 0, y || 0, 0).applyMatrix4(g.matrixWorld).multiplyScalar(k); q.x += at[0]; q.y += at[1]; q.z += at[2] || 0; return q; };
    J.sh = u.arms.map(a => w(a.tw)); J.el = u.arms.map(a => w(a.el)); J.ha = u.arms.map(a => w(a.el, U)); J.hip = u.legs.map(a => w(a.hip)); J.kn = u.legs.map(a => w(a.kn)); J.an = u.legs.map(a => w(a.kn, 0, -0.42)); J.head = w(u.hd, 0, 0.115); J.neck = w(u.hd, -0.02, 0);
    bake(p); for (const m of [u.mat.glass, u.mat.solid]) { m.userData.hi = m.transparent ? variant(m, { uC: new T.Color('#ffb040'), uA: 0.3 }) : m; m.userData.gh = variant(m, { uOp: 0.16 }, { transparent: true, depthWrite: false }); }
    p.scale.setScalar(k); p.position.set(at[0], at[1], at[2] || 0); p.userData = { glas: true, J }; return p;
  }
  function bake(p) {
    const par = p.parent; if (par) par.remove(p); const pos = p.position.clone(), qu = p.quaternion.clone(), sc = p.scale.clone(); p.position.set(0, 0, 0); p.quaternion.set(0, 0, 0, 1); p.scale.set(1, 1, 1); p.updateMatrixWorld(true);
    for (const m of p.userData.skins) {
      const g = m.geometry, B = m.skeleton.bones.map((b, i) => new T.Matrix4().multiplyMatrices(b.matrixWorld, m.skeleton.boneInverses[i]).elements), P = g.attributes.position.array, N = g.attributes.normal.array, si = g.attributes.skinIndex.array, sw = g.attributes.skinWeight.array, n = P.length / 3, p2 = new Float32Array(n * 3), n2 = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const w = sw[4 * i + k]; if (!w) continue; const e = B[si[4 * i + k]], x = P[3 * i], y = P[3 * i + 1], z = P[3 * i + 2], a = N[3 * i], b = N[3 * i + 1], c = N[3 * i + 2]; for (let r = 0; r < 3; r++) { p2[3 * i + r] += w * (e[r] * x + e[4 + r] * y + e[8 + r] * z + e[12 + r]); n2[3 * i + r] += w * (e[r] * a + e[4 + r] * b + e[8 + r] * c); } }
      const h = new T.BufferGeometry(); h.setAttribute('position', new T.BufferAttribute(p2, 3)); h.setAttribute('normal', new T.BufferAttribute(n2, 3)); h.setAttribute('aK', g.attributes.aK); h.setIndex(g.index); if (m.userData.glas === 'glass') h.setAttribute('aO', g.attributes.position);
      if (OLD) m.material.skinning = false; if (m.userData.glas === 'glass') m.material.vertexShader = m.material.vertexShader.replace('attribute vec4 aK;', 'attribute vec4 aK; attribute vec3 aO;').replace('vQ = position;', 'vQ = aO;'); const q = new T.Mesh(h, m.material); q.renderOrder = m.renderOrder; q.onBeforeRender = now; if (!opts.pick) q.raycast = () => {}; q.userData = { glas: m.userData.glas, keep: true }; p.remove(m); p.add(q);
    }
    p.position.copy(pos); p.quaternion.copy(qu); p.scale.copy(sc); p.userData.baked = true; if (par) par.add(p); return p;
  }
  return { person, pose, bake, sitz, geos };
}
