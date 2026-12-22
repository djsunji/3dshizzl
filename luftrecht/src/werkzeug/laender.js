// Macht js/02-laender.js aus Natural Earth 1:50 Mio. (gemeinfrei, npm world-atlas@2, countries-50m.json):
// Grenzen vereinfacht (Visvalingam je Bogen, gemeinsame Grenzen bleiben gemeinsam), Gebiete ihrem Staat zugeordnet.
// Aufruf: node luftrecht/src/werkzeug/laender.js <pfad/zu/countries-50m.json>
const fs = require('fs'), path = require('path');
const t = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
// ISO-Nummer -> Schlüssel des Staates; Gebiete stehen beim verantwortlichen Staat
const K = {};
`716 ZW,894 ZM,887 YE,704 VN,862 VE,548 VU,860 UZ,858 UY,583 FM,584 MH,840 US,826 GB,784 AE,804 UA,800 UG,795 TM,792 TR,788 TN,780 TT,776 TO,768 TG,626 TL,764 TH,834 TZ,762 TJ,760 SY,756 CH,752 SE,748 SZ,740 SR,728 SS,729 SD,144 LK,724 ES,410 KR,710 ZA,706 SO,90 SB,703 SK,705 SI,702 SG,694 SL,690 SC,688 RS,686 SN,682 SA,678 ST,674 SM,882 WS,670 VC,662 LC,659 KN,646 RW,643 RU,642 RO,634 QA,620 PT,616 PL,608 PH,604 PE,600 PY,598 PG,591 PA,585 PW,586 PK,512 OM,578 NO,408 KP,566 NG,562 NE,558 NI,554 NZ,184 CK,528 NL,524 NP,520 NR,516 NA,508 MZ,504 MA,499 ME,496 MN,498 MD,492 MC,484 MX,480 MU,478 MR,470 MT,466 ML,462 MV,458 MY,454 MW,450 MG,807 MK,442 LU,440 LT,438 LI,434 LY,430 LR,426 LS,422 LB,428 LV,418 LA,417 KG,414 KW,296 KI,404 KE,398 KZ,400 JO,392 JP,388 JM,380 IT,376 IL,372 IE,368 IQ,364 IR,360 ID,356 IN,352 IS,348 HU,340 HN,332 HT,328 GY,624 GW,324 GN,320 GT,308 GD,300 GR,288 GH,276 DE,268 GE,270 GM,266 GA,250 FR,246 FI,242 FJ,231 ET,233 EE,232 ER,226 GQ,222 SV,818 EG,218 EC,214 DO,212 DM,262 DJ,208 DK,203 CZ,196 CY,192 CU,191 HR,384 CI,188 CR,180 CD,178 CG,174 KM,170 CO,156 CN,152 CL,148 TD,140 CF,132 CV,124 CA,120 CM,116 KH,104 MM,108 BI,854 BF,100 BG,96 BN,76 BR,72 BW,70 BA,68 BO,64 BT,204 BJ,84 BZ,56 BE,112 BY,52 BB,50 BD,48 BH,44 BS,31 AZ,40 AT,36 AU,51 AM,32 AR,28 AG,24 AO,20 AD,12 DZ,8 AL,4 AF,
580 US,850 US,316 US,16 US,630 US,239 GB,86 GB,654 GB,612 GB,660 GB,238 GB,136 GB,60 GB,92 GB,796 GB,500 GB,832 GB,831 GB,833 GB,533 NL,531 NL,534 NL,666 FR,876 FR,663 FR,652 FR,258 FR,540 FR,260 FR,248 FI,304 DK,234 DK,446 CN,344 CN,334 AU,574 AU,570 NZ`.replace(/\n/g, '').split(',').forEach(x => { const [n, k] = x.split(' '); K[+n] = k; });
const tr = t.transform, Q = 100; // 0,01°
const raw = t.arcs.map(a => { let x = 0, y = 0; return a.map(p => { x += p[0]; y += p[1]; return [x * tr.scale[0] + tr.translate[0], y * tr.scale[1] + tr.translate[1]]; }); });
const area = (a, b, c) => Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2 * Math.cos(b[1] * Math.PI / 180);
function simp(p, th) { p = p.slice(); const closed = p[0][0] === p[p.length - 1][0] && p[0][1] === p[p.length - 1][1], min = closed ? 5 : 2; for (;;) { let m = th, k = -1; for (let i = 1; i < p.length - 1; i++) { const a = area(p[i - 1], p[i], p[i + 1]); if (a < m) { m = a; k = i; } } if (k < 0 || p.length <= min) return p; p.splice(k, 1); } }
const ringPts = r => { const o = []; r.forEach(i => { const a = i < 0 ? raw[~i].slice().reverse() : raw[i]; a.forEach((p, j) => { if (j || !o.length) o.push(p); }); }); return o; };
const ringArea = r => { const p = ringPts(r); let s = 0, y = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; y += a[1]; } return Math.abs(s / 2) * Math.cos(y / p.length * Math.PI / 180); };
const feats = [], used = new Map(), arcs = [];
const aid = i => { const j = i < 0 ? ~i : i; if (!used.has(j)) { used.set(j, arcs.length); arcs.push(simp(raw[j], 0.006)); } const n = used.get(j); return i < 0 ? ~n : n; };
for (const g of t.objects.countries.geometries) {
  const polys = g.type === 'Polygon' ? [g.arcs] : g.arcs, k = K[+g.id] || '', A = polys.map(p => ringArea(p[0])), top = Math.max(...A);
  if (/Ashmore|Siachen|Indian Ocean Ter/.test(g.properties.name)) continue;
  const keep = polys.filter((p, i) => A[i] > 0.03 || A[i] === top || (k && !['CA', 'RU', 'NO', 'GL', 'DK', 'CL', 'US'].includes(k) && A[i] > 0.012));
  feats.push([k, g.properties.name, keep.map(p => p.filter((r, i) => !i || ringArea(r) > 0.004).map(r => r.map(aid)))]);
}
const B = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'; let s = '';
const vi = v => { v = v < 0 ? -v * 2 - 1 : v * 2; do { let d = v & 31; v >>>= 5; if (v) d |= 32; s += B[d]; } while (v); };
arcs.forEach(a => { let x = 0, y = 0; const p = a.map(q => [Math.round(q[0] * Q), Math.round(q[1] * Q)]).filter((q, i, l) => !i || q[0] !== l[i - 1][0] || q[1] !== l[i - 1][1] || (i === l.length - 1 && l.length === 2)); vi(p.length); p.forEach(q => { vi(q[0] - x); vi(q[1] - y); x = q[0]; y = q[1]; }); });
const out = '// Erzeugt von werkzeug/laender.js aus Natural Earth 1:50 Mio. (gemeinfrei). Bögen in 0,01°, Gebiete beim verantwortlichen Staat.\nconst WELT_A = "' + s + '";\nconst WELT_F = ' + JSON.stringify(feats) + ';\n';
fs.writeFileSync(path.join(__dirname, '..', 'js', '02-laender.js'), out);
console.log(feats.length, 'Gebiete', arcs.length, 'Bögen', arcs.reduce((a, b) => a + b.length, 0), 'Punkte', out.length, 'Bytes', feats.filter(f => !f[0]).map(f => f[1]).join(', '));
