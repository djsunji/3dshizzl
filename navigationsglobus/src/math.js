// ---------- Navigation mathematics on the sphere (1' of arc = 1 NM) ----------
const RAD = Math.PI / 180, DEG = 180 / Math.PI;
const { sin, cos, tan, asin, acos, atan, atan2, sqrt, abs, PI, hypot, round, floor, ceil, min, max, log, exp, sign } = Math;
const clamp = (x, a, b) => min(b, max(a, x));
const wrap180 = x => ((x + 180) % 360 + 360) % 360 - 180;          // [-180, 180)
const wrap360 = x => (x % 360 + 360) % 360;
const V = (lat, lon) => { const c = cos(lat * RAD); return [c * cos(lon * RAD), c * sin(lon * RAD), sin(lat * RAD)]; };
const LL = v => ({ lat: asin(clamp(v[2], -1, 1)) * DEG, lon: atan2(v[1], v[0]) * DEG });
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const nrm = a => { const l = hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const lin = (a, b, s, t) => [a[0] * s + b[0] * t, a[1] * s + b[1] * t, a[2] * s + b[2] * t];
// local north and east unit vectors at a point of the sphere
const NE = c => { const p = LL(c), sp = sin(p.lat * RAD), l = p.lon * RAD; return [[-sp * cos(l), -sp * sin(l), cos(p.lat * RAD)], [-sin(l), cos(l), 0]]; };
const dirAt = (c, brg) => { const f = NE(c); return lin(f[0], f[1], cos(brg * RAD), sin(brg * RAD)); };
const dest = (c, brg, d) => lin(c, dirAt(c, brg), cos(d * RAD), sin(d * RAD));   // along a great circle, d in degrees
const merc = lat => log(tan(PI / 4 + clamp(lat, -89.9999, 89.9999) * RAD / 2));  // Mercator latitude
const imerc = y => (2 * atan(exp(y)) - PI / 2) * DEG;

function nav(A, B) {
  const a = V(A.lat, A.lon), b = V(B.lat, B.lon);
  const dlat = B.lat - A.lat;
  let dlon = wrap180(B.lon - A.lon); if (dlon === -180) dlon = 180;      // shorter way, + = east
  const mlat = (A.lat + B.lat) / 2, dlm = abs(dlon) * 60;
  const dep = l => dlm * cos(l * RAD);
  const convS = dlon * sin(mlat * RAD);                                   // + = great-circle track increases from A to B
  const d = atan2(hypot(...cross(a, b)), dot(a, b)) * DEG;
  const same = d < 1e-7, anti = d > 180 - 1e-6;
  const f1 = A.lat * RAD, f2 = B.lat * RAD, dl = dlon * RAD;
  const t1 = same ? NaN : wrap360(atan2(sin(dl) * cos(f2), cos(f1) * sin(f2) - sin(f1) * cos(f2) * cos(dl)) * DEG);
  const t2 = same ? NaN : wrap360(atan2(sin(dl) * cos(f1), -cos(f2) * sin(f1) + sin(f2) * cos(f1) * cos(dl)) * DEG);
  let w = cross(cross(a, b), a); if (hypot(...w) < 1e-9) w = NE(a)[0]; w = nrm(w);   // direction of travel at A
  const pole = nrm(cross(a, w));
  let vx = null;
  if (abs(pole[2]) < 1 - 1e-9) {
    let v = nrm([-pole[0] * pole[2], -pole[1] * pole[2], 1 - pole[2] * pole[2]]);
    if (mlat < 0) v = [-v[0], -v[1], -v[2]];
    const s = wrap360(atan2(dot(v, w), dot(v, a)) * DEG);
    vx = { lat: LL(v).lat, lon: LL(v).lon, v, s, on: s <= d + 1e-9 };
  }
  const dpsi = merc(B.lat) - merc(A.lat);
  const q = abs(dpsi) > 1e-12 ? dlat * RAD / dpsi : cos(f1);
  const rlD = hypot(dlat, q * dlon);
  const rlT = same ? NaN : wrap360(atan2(dl, dpsi) * DEG);
  return { a, b, dlat, dlon, mlat, dlm, dep, convS, conv: abs(convS), ca: abs(convS) / 2, d, nm: d * 60, t1, t2, dT: same ? 0 : wrap180(t2 - t1),
    w, pole, vx, rlD, rlNM: rlD * 60, rlT, ew: abs(q * dlon) * 60, same, anti };
}
const gcPoint = (c, s) => lin(c.a, c.w, cos(s * RAD), sin(s * RAD));          // s degrees from A along the great circle
const gcTrack = (c, s) => {                                                    // true track of the great circle at that point
  const p = gcPoint(c, s), t = lin(c.a, c.w, -sin(s * RAD), cos(s * RAD)), f = NE(p);
  return wrap360(atan2(dot(t, f[1]), dot(t, f[0])) * DEG);
};
function gcPath(c, s0, s1, n) { const o = []; for (let i = 0; i <= n; i++) o.push(gcPoint(c, s0 + (s1 - s0) * i / n)); return o; }
function rlLL(A, c, t) {                                                        // point of the rhumb line, t = 0..1
  const p1 = merc(A.lat), dp = merc(A.lat + c.dlat) - p1;
  const lat = A.lat + c.dlat * t;
  return { lat, lon: A.lon + c.dlon * (abs(dp) > 1e-12 ? (merc(lat) - p1) / dp : t) };
}
function rlPath(A, c, n) { const o = []; for (let i = 0; i <= n; i++) { const p = rlLL(A, c, i / n); o.push(V(p.lat, p.lon)); } return o; }

// ---------- Sun (low-precision almanac formulae, good to about a minute of time) ----------
function sun(ms) {
  const n = ms / 864e5 - 10957.5;                                              // days since J2000.0
  const L = wrap360(280.460 + 0.9856474 * n), g = (357.528 + 0.9856003 * n) * RAD;
  const lam = (L + 1.915 * sin(g) + 0.020 * sin(2 * g)) * RAD, eps = (23.439 - 4e-7 * n) * RAD;
  const ra = atan2(cos(eps) * sin(lam), cos(lam)) * DEG, dec = asin(sin(eps) * sin(lam)) * DEG;
  const eot = 4 * wrap180(L - ra);                                             // minutes, apparent minus mean time
  const ut = ((ms / 36e5) % 24 + 24) % 24;
  return { dec, eot, lon: wrap180(-(15 * (ut - 12) + eot / 4)) };
}
// rise/set of the sun for the local (LMT) day that starts at dayMs UTC midnight; h0 = altitude of the sun's centre
function sunEvents(lat, lon, dayMs, h0) {
  let noon = dayMs + (12 - lon / 15) * 36e5; noon -= sun(noon).eot * 6e4;
  const ev = sg => {
    let t = noon;
    for (let k = 0; k < 3; k++) {
      const s = sun(t), c = (sin(h0 * RAD) - sin(lat * RAD) * sin(s.dec * RAD)) / (cos(lat * RAD) * cos(s.dec * RAD));
      if (c > 1) return 'night'; if (c < -1) return 'day';
      t = noon + sg * acos(c) * DEG / 15 * 36e5;
    }
    return t;
  };
  return { noon, rise: ev(-1), set: ev(1) };
}

// ---------- World Magnetic Model 2025 (NOAA NCEI / BGS), degree 12 ----------
const WMM = { epoch: 2025,
  g: [0,-29351.8,-1410.8,-2556.6,2951.1,1649.3,1361,-2404.1,1243.8,453.6,895,799.5,55.7,-281.1,12.1,-233.2,368.9,187.2,-138.7,-142,20.9,64.4,63.8,76.9,-115.7,-40.9,14.9,-60.7,79.5,-77,-8.8,59.3,15.8,2.5,-11.1,14.2,23.2,10.8,-17.5,2,-21.7,16.9,15,-16.8,0.9,4.6,7.8,3,-0.2,-2.5,-13.1,2.4,8.6,-8.7,-12.9,-1.3,-6.4,0.2,2,-1,-0.6,-0.9,1.5,0.9,-2.7,-3.9,2.9,-1.5,-2.5,2.4,-0.6,-0.1,-0.6,-0.1,1.1,-1,-0.2,2.6,-2,-0.2,0.3,1.2,-1.3,0.6,0.6,0.5,-0.1,-0.4,-0.2,-1.3,-0.7],
  h: [0,0,4545.4,0,-3133.6,-815.1,0,-56.6,237.5,-549.5,0,278.6,-133.9,212,-375.6,0,45.4,220.2,-122.9,43,106.1,0,-18.4,16.8,48.8,-59.8,10.9,72.7,0,-48.9,-14.4,-1,23.4,-7.4,-25.1,-2.3,0,7.1,-12.6,11.4,-9.7,12.7,0.7,-5.2,3.9,0,-24.8,12.2,8.3,-3.3,-5.2,7.2,-0.6,0.8,10,0,3.3,0,2.4,5.3,-9.1,0.4,-4.2,-3.8,0.9,-9.1,0,0,2.9,-0.6,0.2,0.5,-0.3,-1.2,-1.7,-2.9,-1.8,-2.3,0,-1.3,0.7,1,-1.4,0,0.6,-0.1,0.8,0.1,-1,0.1,0.2],
  dg: [0,12,9.7,-11.6,-5.2,-8,-1.3,-4.2,0.4,-15.6,-1.6,-2.4,-6,5.6,-7,0.6,1.4,0,0.6,2.2,0.9,-0.2,-0.4,0.9,1.2,-0.9,0.3,0.9,0,-0.1,-0.1,0.5,-0.1,-0.8,-0.8,0.8,-0.1,0.2,0,0.5,-0.1,0.3,0.2,0,0.2,0,-0.1,0.1,0.3,-0.3,0,0.3,-0.1,0.1,-0.1,0.1,0,0.1,0.1,0,-0.3,0,-0.1,-0.1,0,0,0,0,0,0,0,-0.1,0,0,-0.1,-0.1,-0.1,-0.1,0,0,0,0,0,0,0.1,0,0,0,-0.1,0,-0.1],
  dh: [0,0,-21.5,0,-27.7,-12.1,0,4,-0.3,-4.1,0,-1.1,4.1,1.6,-4.4,0,-0.5,2.2,0.4,1.7,1.9,0,0.3,-1.6,-0.4,0.9,0.7,0.9,0,0.6,0.5,-0.8,0,-1,0.6,-0.2,0,-0.2,0.5,-0.4,0.4,-0.5,-0.6,0.3,0.2,0,-0.3,0.3,-0.3,0.3,0.2,-0.1,-0.2,0.4,0.1,0,0,0,-0.2,0.1,-0.1,0.1,0,-0.1,0.2,0,0,0,0.1,0,0.1,0,0,0.1,0,0,0,0,0,0,0,-0.1,0.1,0,0,0,0,0,0,0,-0.1] };
// model(year) -> field(lat, lon) at sea level: { d: variation (+ east), i: dip, h: horizontal intensity nT }
function magModel(year, M) {
  M = M || WMM;
  const dy = year - M.epoch, G = M.g.map((v, i) => v + dy * M.dg[i]), Hc = M.h.map((v, i) => v + dy * M.dh[i]);
  const NM = 12, a = 6378.137, b = 6356.7523142, re = 6371.2, e2 = 1 - b * b / (a * a);
  // per latitude: Schmidt quasi-normalised Legendre functions; returns a function of longitude
  return lat => {
    const P = new Float64Array(91), dP = new Float64Array(91);
    lat = clamp(lat, -89.999, 89.999);
    const sl = sin(lat * RAD), cl = cos(lat * RAD), rc = a / sqrt(1 - e2 * sl * sl);
    const xp = rc * cl, zp = rc * (1 - e2) * sl, r = hypot(xp, zp), pg = asin(zp / r);
    const st = cos(pg), ct = sin(pg), psi = pg - lat * RAD;
    P[0] = 1; dP[0] = 0;
    for (let n = 1; n <= NM; n++) for (let m = 0; m <= n; m++) {
      const i = n * (n + 1) / 2 + m;
      if (n === m) { const k = n === 1 ? 1 : sqrt((2 * n - 1) / (2 * n)), j = (n - 1) * n / 2 + m - 1; P[i] = k * st * P[j]; dP[i] = k * (st * dP[j] + ct * P[j]); }
      else {
        const j = (n - 1) * n / 2 + m, q = sqrt(n * n - m * m), has = n - 2 >= m, k2 = has ? (n - 2) * (n - 1) / 2 + m : 0, c2 = has ? sqrt((n - 1) * (n - 1) - m * m) : 0;
        P[i] = ((2 * n - 1) * ct * P[j] - c2 * (has ? P[k2] : 0)) / q;
        dP[i] = ((2 * n - 1) * (ct * dP[j] - st * P[j]) - c2 * (has ? dP[k2] : 0)) / q;
      }
    }
    const q0 = re / r;
    return lon => {
      const l = lon * RAD; let X = 0, Y = 0, Z = 0, rr = q0 * q0;
      for (let n = 1; n <= NM; n++) {
        rr *= q0;
        for (let m = 0; m <= n; m++) {
          const i = n * (n + 1) / 2 + m, cm = cos(m * l), sm = sin(m * l), t = G[i] * cm + Hc[i] * sm;
          X += rr * t * dP[i]; Y += rr * m * (G[i] * sm - Hc[i] * cm) * P[i]; Z -= rr * (n + 1) * t * P[i];
        }
      }
      Y /= st;
      const x = X * cos(psi) - Z * sin(psi), z = X * sin(psi) + Z * cos(psi), h = hypot(x, Y);
      return { d: atan2(Y, x) * DEG, i: atan2(z, h) * DEG, h };
    };
  };
}
// magnetic dip pole (H = 0) near a start position, by pattern search
function dipPole(model, lat, lon) {
  const H = (la, lo) => model(la)(lo).h; let best = H(lat, lon);
  for (let step = 2; step > 5e-4; step /= 2) {
    let moved = true;
    while (moved) {
      moved = false;
      for (const [dy, dx] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const la = clamp(lat + dy * step, -89.9, 89.9), lo = lon + dx * step / max(cos(la * RAD), .02), h = H(la, lo);
        if (h < best) { best = h; lat = la; lon = lo; moved = true; }
      }
    }
  }
  return { lat, lon: wrap180(lon) };
}
// isogonic lines: marching squares on a 2-degree grid; returns { level: [[lat, lon, lat, lon], ...] } and the grid itself
function isogons(model, step, levels) {
  const nl = round(176 / step) + 1, nc = round(360 / step) + 1, g = [];
  for (let i = 0; i < nl; i++) { const f = model(-88 + i * step), row = new Float32Array(nc); for (let j = 0; j < nc; j++) row[j] = f(-180 + j * step).d; g.push(row); }
  const out = {};
  for (const L of levels) out[L] = [];
  for (let i = 0; i < nl - 1; i++) for (let j = 0; j < nc - 1; j++) {
    const v = [g[i][j], g[i][j + 1], g[i + 1][j + 1], g[i + 1][j]], lo = min(...v), hi = max(...v);
    if (hi - lo > 60) continue;                                                // wrap-around of the angle near the poles
    const la0 = -88 + i * step, lo0 = -180 + j * step;
    const corner = [[la0, lo0], [la0, lo0 + step], [la0 + step, lo0 + step], [la0 + step, lo0]];
    for (const L of levels) {
      if (L < lo || L >= hi) continue;
      const pts = [];
      for (let e = 0; e < 4; e++) {
        const a = v[e], b = v[(e + 1) % 4];
        if ((a <= L) !== (b <= L)) { const t = (L - a) / (b - a), p = corner[e], q = corner[(e + 1) % 4]; pts.push(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t); }
      }
      if (pts.length >= 4) out[L].push(pts.slice(0, 4));
      if (pts.length === 8) out[L].push(pts.slice(4));
    }
  }
  return { lines: out, grid: g, step };
}

// ---------- Chart projections (for the small chart picture) ----------
// returns [x, y] with y up; dl = longitude difference to the central meridian in degrees; p0 = reference latitude
function chartXY(kind, lat, dl, p0) {
  if (kind === 'merc') return [dl * RAD, merc(clamp(lat, -84, 84))];
  const s = p0 < 0 ? -1 : 1; lat = clamp(lat * s, -55, 90);
  if (kind === 'lamb') {
    const f0 = abs(p0) * RAD, n = sin(f0), rho = cos(f0) / n * Math.pow(tan(PI / 4 + f0 / 2) / tan(PI / 4 + lat * RAD / 2), n), th = n * dl * RAD * s;
    return [rho * sin(th) * s, s * (cos(f0) / n - rho * cos(th))];
  }
  const rho = 2 * tan(PI / 4 - lat * RAD / 2), th = dl * RAD * s;
  return [rho * sin(th) * s, -s * rho * cos(th)];
}
// scale factor relative to the scale where the projection is true
function chartScale(kind, lat, p0) {
  if (kind === 'merc') return 1 / cos(lat * RAD);
  const s = p0 < 0 ? -1 : 1; lat *= s;
  if (kind === 'lamb') { const f0 = abs(p0) * RAD, n = sin(f0); return cos(f0) / cos(lat * RAD) * Math.pow(tan(PI / 4 + f0 / 2) / tan(PI / 4 + lat * RAD / 2), n); }
  return 2 / (1 + sin(lat * RAD));
}

// ---------- Formatting and parsing of angles ----------
const NB = ' ';
function dm(v) {                                                               // [deg, minutes] rounded to 0.1'
  const t = round(abs(v) * 600) / 10, d = floor(t / 60), m = round((t - d * 60) * 10) / 10;
  return [d, m];
}
const mm = m => (m < 10 ? '0' : '') + (Number.isInteger(m) ? m : m.toFixed(1));
const fLat = v => { const [d, m] = dm(v); return String(d).padStart(2, '0') + '°' + mm(m) + '′' + (v < 0 ? 'S' : 'N'); };
const fLon = v => { const [d, m] = dm(v); return String(d).padStart(3, '0') + '°' + mm(m) + '′' + (v < 0 ? 'W' : 'E'); };
const fDM = v => { const [d, m] = dm(v); return d + '°' + mm(m) + '′'; };
const fDeg = (v, n = 1) => v.toFixed(n) + '°';
const fTrk = v => { if (!isFinite(v)) return '–'; let t = round(v * 10) / 10 % 360; return (t < 100 ? t < 10 ? '00' : '0' : '') + t.toFixed(1) + '°'; };
const fInt = v => String(round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, NB);
const fNM = v => (abs(v) < 100 ? (round(v * 10) / 10).toFixed(1) : fInt(v)) + NB + 'NM';
const fHM = h => { let t = round(((h % 24) + 24) % 24 * 60) % 1440; return String(floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };
const fDur = h => { const t = round(abs(h) * 60); return floor(t / 60) + NB + 'h ' + String(t % 60).padStart(2, '0') + NB + 'min'; };
// "47 28 N", "47°27.5'N", "N4728", "-73.78", "073 47 W", "8,55 O" ...
function parseAng(str, isLat) {
  let s = String(str).trim().toUpperCase().replace(/,/g, '.').replace(/OST|EAST/g, 'E').replace(/WEST/g, 'W').replace(/NORD|NORTH/g, 'N').replace(/S[ÜU]E?D|SOUTH/g, 'S');
  if (!s) return null;
  const hem = s.match(/[NSEWO]/g) || [];
  if (hem.length > 1) return null;
  let sg = 1;
  if (hem.length) { const c = hem[0]; if (isLat ? !/[NS]/.test(c) : !/[EWO]/.test(c)) return null; if (c === 'S' || c === 'W') sg = -1; }
  s = s.replace(/[NSEWO]/g, ' ');
  if (/[^0-9.\s°'′’"″:+-]/.test(s)) return null;
  const neg = /^\s*-/.test(s); if (neg) { if (hem.length) return null; sg = -1; }
  const num = s.match(/\d+(?:\.\d+)?|\.\d+/g); if (!num || num.length > 3) return null;
  let d = +num[0], m = +(num[1] || 0), sc = +(num[2] || 0);
  const w = isLat ? 2 : 3;
  if (num.length === 1 && /^\d+$/.test(num[0]) && num[0].length === w + 2) { d = +num[0].slice(0, w); m = +num[0].slice(w); }   // ddmm / dddmm
  if (m >= 60 || sc >= 60 || (num.length > 1 && !Number.isInteger(d))) return null;
  const v = d + m / 60 + sc / 3600;
  if (v > (isLat ? 90 : 180)) return null;
  return sg * v || 0;
}
