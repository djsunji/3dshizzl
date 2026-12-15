// Gelände der Wetter-Szenen aus echten Höhendaten: lädt Kacheln der AWS Terrain Tiles (Terrarium, aus SRTM, GMTED und ETOPO),
// rechnet sie auf das Gitter der Szene um und schreibt <app>/src/js/54-gelaende.js mit const DEM={…}.
// Seen stammen aus Natural Earth 1:10 Mio. (ne_10m_lakes und ne_10m_lakes_europe, aus dem Repository nvkelso/natural-earth-vector).
// Ein Byte pro Zelle: 0 Meer, 1 See, ab 2 Land mit der Höhe (Wert − 2) × step Meter.
// Projektion wie in den Szenen: x nach Osten, z nach Süden, x = (Länge − lon0) · cos(lat0) · 111,32 km / km, z = (lat0 − Breite) · 110,57 km / km.
// Aufruf: node gemeinsam/wetter/daten/gelaende.js [app …]   ohne Angabe alle Apps der Tabelle; die Kacheln bleiben in /tmp/terrarium.
const fs = require('fs'), path = require('path'), zlib = require('zlib'), { execFileSync } = require('child_process');
const root = path.join(__dirname, '..', '..', '..'), cache = '/tmp/terrarium';
/* Szenen: App, Mitte [Länge, Breite], km pro Einheit, Zellen nx × nz, Zoomstufe der Kacheln, Höhenschritt in m */
const CUTS = {
  foehn: { c: [8.55, 46.57], km: 9.5, nx: 288, nz: 192, zoom: 9, step: 20 },
  bise: { c: [7.6, 46.85], km: 9, nx: 288, nz: 192, zoom: 9, step: 20 },
  mistral: { c: [4.6, 43.6], km: 25, nx: 256, nz: 171, zoom: 7, step: 20 },
  bora: { c: [14.8, 44.75], km: 13, nx: 256, nz: 171, zoom: 8, step: 10 },
  /* dry: Kästen [W, S, E, N], in denen tiefe Stellen Land bleiben: die Schotts in Algerien und Tunesien liegen unter dem Meeresspiegel, sind aber Salzpfannen */
  scirocco: { c: [14, 36.8], km: 60, nx: 256, nz: 171, zoom: 6, step: 15, dry: [[5, 33.5, 9.5, 35]] },
};
const XW = 16.8, ZW = 11.2;
/* Herunterladen mit curl (nutzt den Proxy der Umgebung), mit Zwischenspeicher */
function get(url, file) {
  if (!fs.existsSync(file)) { fs.mkdirSync(path.dirname(file), { recursive: true }); execFileSync('curl', ['-sfL', '--retry', '3', '-o', file, url]); }
  return fs.readFileSync(file);
}
/* PNG 8 bit RGB oder RGBA ohne Interlace (wie die Terrarium-Kacheln) */
function png(buf) {
  let p = 8, w = 0, h = 0, ct = 0; const idat = [];
  while (p < buf.length) {
    const n = buf.readUInt32BE(p), t = buf.toString('ascii', p + 4, p + 8), d = buf.subarray(p + 8, p + 8 + n);
    if (t === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); ct = d[9]; if (d[8] !== 8 || d[12]) throw new Error('PNG-Format'); }
    else if (t === 'IDAT') idat.push(d); else if (t === 'IEND') break;
    p += 12 + n;
  }
  const bpp = ct === 6 ? 4 : 3, raw = zlib.inflateSync(Buffer.concat(idat)), st = w * bpp, out = Buffer.alloc(w * h * bpp);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (st + 1)], s = raw.subarray(y * (st + 1) + 1, (y + 1) * (st + 1)), o = y * st;
    for (let x = 0; x < st; x++) {
      const a = x >= bpp ? out[o + x - bpp] : 0, b = y ? out[o - st + x] : 0, c = x >= bpp && y ? out[o - st + x - bpp] : 0;
      let v = s[x];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const pp = a + b - c, pa = Math.abs(pp - a), pb = Math.abs(pp - b), pc = Math.abs(pp - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      out[o + x] = v & 255;
    }
  }
  return { w, h, bpp, d: out };
}
/* Seen als Ringe [[Länge, Breite], …] */
async function lakes() {
  const rings = [];
  for (const f of ['ne_10m_lakes', 'ne_10m_lakes_europe']) {
    const buf = get(`https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/${f}.geojson`, path.join(cache, f + '.geojson'));
    for (const ft of JSON.parse(buf.toString('utf8')).features) {
      const g = ft.geometry; if (!g) continue;
      for (const poly of g.type === 'Polygon' ? [g.coordinates] : g.coordinates) rings.push(poly[0]);
    }
  }
  return rings;
}
const inRing = (r, x, y) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
async function cut(app) {
  const C = CUTS[app], [lon0, lat0] = C.c, cs = Math.cos(lat0 * Math.PI / 180);
  const lonOf = x => lon0 + x * C.km / (111.32 * cs), latOf = z => lat0 - z * C.km / 110.57;
  const W = lonOf(-XW), E = lonOf(XW), N = latOf(-ZW), S = latOf(ZW), Z = C.zoom, n = 2 ** Z;
  const tx = lon => (lon + 180) / 360 * n, ty = lat => { const r = lat * Math.PI / 180; return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * n; };
  const tiles = {};
  for (let x = Math.floor(tx(W)); x <= Math.floor(tx(E)); x++) for (let y = Math.floor(ty(N)); y <= Math.floor(ty(S)); y++) {
    const b = get(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${Z}/${x}/${y}.png`, path.join(cache, `${Z}/${x}/${y}.png`));
    tiles[x + '/' + y] = png(b);
  }
  const hAt = (lon, lat) => {
    const fx = tx(lon), fy = ty(lat), x = Math.floor(fx), y = Math.floor(fy), T = tiles[x + '/' + y]; if (!T) return 0;
    const px = Math.min(255, Math.floor((fx - x) * 256)), py = Math.min(255, Math.floor((fy - y) * 256)), o = (py * T.w + px) * T.bpp;
    return T.d[o] * 256 + T.d[o + 1] + T.d[o + 2] / 256 - 32768;
  };
  const LR = (await lakes()).filter(r => r.some(([a, b]) => a > W - 1 && a < E + 1 && b > S - 1 && b < N + 1));
  const out = Buffer.alloc(C.nx * C.nz); let land = 0, lake = 0, top = 0; const SS = 4;
  for (let j = 0; j < C.nz; j++) for (let i = 0; i < C.nx; i++) {
    let sum = 0, max = -1e9, nl = 0, nk = 0, k = 0;
    for (let b = 0; b < SS; b++) for (let a = 0; a < SS; a++) {
      const x = -XW + (i + (a + 0.5) / SS) * 2 * XW / C.nx, z = -ZW + (j + (b + 0.5) / SS) * 2 * ZW / C.nz, lo = lonOf(x), la = latOf(z), h = hAt(lo, la);
      const dry = (C.dry || []).some(([w, s, e, n]) => lo >= w && lo <= e && la >= s && la <= n);
      k++; if (h > 0.5 || dry) { nl++; sum += Math.max(h, 0); max = Math.max(max, h); }
      if (LR.some(r => inRing(r, lo, la))) nk++;
    }
    let v = 0;
    if (nk * 2 >= k) { v = 1; lake++; }
    else if (nl * 2 >= k) { const h = 0.65 * sum / nl + 0.35 * max; v = Math.max(2, Math.min(255, 2 + Math.round(h / C.step))); land++; top = Math.max(top, h); }
    out[j * C.nx + i] = v;
  }
  const file = path.join(root, app, 'src', 'js', '54-gelaende.js');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `/* terrain of the scene: AWS Terrain Tiles (Terrarium, from SRTM, GMTED and ETOPO), lakes from Natural Earth 1:10m; built by gemeinsam/wetter/daten/gelaende.js */\n` +
    `/* one byte per cell: 0 sea, 1 lake, from 2 land with the height (value − 2) × step m; centre ${lon0}° E ${lat0}° N, ${C.km} km per unit */\n` +
    `const DEM={lon0:${lon0},lat0:${lat0},km:${C.km},nx:${C.nx},nz:${C.nz},step:${C.step},d:"${out.toString('base64')}"};\n`);
  console.log(path.relative(root, file), 'Land', (land / out.length * 100).toFixed(1) + ' %', 'Seen', lake, 'höchster Punkt', Math.round(top), 'm', 'Bereich', W.toFixed(2), E.toFixed(2), S.toFixed(2), N.toFixed(2));
}
(async () => { const want = process.argv.slice(2); for (const a of want.length ? want : Object.keys(CUTS)) { if (!CUTS[a]) throw new Error('Unbekannt: ' + a); await cut(a); } })();
