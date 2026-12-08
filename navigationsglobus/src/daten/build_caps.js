// Builds the list of capitals (caps.js): one capital per country, English names (German ones as search words), coordinates rounded to 1'.
// Usage: node build_caps.js <ne_110m_populated_places.geojson> <cities.json> [out]
// Sources (read as data only): Natural Earth populated places (which city is a capital, English and German names),
// GeoNames via the npm package cities.json (coordinates of the city centre).
const fs = require('fs');
const [, , nePath, gnPath, outPath = __dirname + '/build/caps.js'] = process.argv;
const ne = JSON.parse(fs.readFileSync(nePath, 'utf8')).features.map(f => ({ ...f.properties, lon: f.geometry.coordinates[0], lat: f.geometry.coordinates[1] }));
const gn = JSON.parse(fs.readFileSync(gnPath, 'utf8'));
const fold = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’'ʻ‘`.,()]/g, '').replace(/[-–]/g, ' ').replace(/ß/g, 'ss').replace(/\s+/g, ' ').trim().toLowerCase();
const RAD = Math.PI / 180;
const km = (a, b, c, d) => { const x = (d - b) * RAD * Math.cos((a + c) / 2 * RAD), y = (c - a) * RAD; return Math.hypot(x, y) * 6371; };

// Countries with several capitals: the one named in the constitution or law (Pretoria: seat of government).
const PICK = { BEN: 'Porto-Novo', BOL: 'Sucre', CIV: 'Yamoussoukro', MMR: 'Naypyidaw', ZAF: 'Pretoria', TZA: 'Dodoma', LKA: 'Sri Jayawardenepura Kotte' };
const SKIP = new Set(['SOL', 'SAH', 'HKG']);                    // not on the list of states used here
// Changes since the Natural Earth file was compiled, and states it has no capital for. [iso2, a3, English country, city in GeoNames, German city]
const ADD = [
  ['BI', 'BDI', 'Burundi', 'Gitega', 'Gitega'],                 // political capital since 2019
  ['GQ', 'GNQ', 'Equatorial Guinea', 'Ciudad de la Paz', 'Ciudad de la Paz'],   // capital since January 2026
  ['NR', 'NRU', 'Nauru', 'Yaren', 'Yaren'],                     // seat of government, Nauru has no official capital
  ['PS', 'PSX', 'Palestine', 'Ramallah', 'Ramallah']            // seat of the administration
];
// English names shown on the page, where Natural Earth or the region names of the browser differ from common usage
const CITY_EN = { ATG: 'St John’s', KAZ: 'Astana', KWT: 'Kuwait City', TKM: 'Ashgabat', PLW: 'Ngerulmud', TON: 'Nuku’alofa', LKA: 'Sri Jayewardenepura Kotte', USA: 'Washington', KIR: 'Tarawa', GRD: 'St George’s' };
const LAND_EN = { CD: 'DR Congo', CG: 'Congo', MM: 'Myanmar', PS: 'Palestine', ST: 'São Tomé and Príncipe' };
const CITY_DE = { KAZ: 'Astana', KWT: 'Kuwait-Stadt', TKM: 'Aschgabat', PLW: 'Ngerulmud', TON: 'Nuku’alofa', LKA: 'Sri Jayewardenepura Kotte', USA: 'Washington' };
const CITY_GN = { KAZ: ['Astana'], PLW: ['Ngerulmud'], MMR: ['Nay Pyi Taw'], PAN: ['Panama', 'Panamá'], FSM: ['Palikir - National Government Center', 'Palikir'], LKA: ['Sri Jayewardenepura Kotte'], MNG: ['Ulan Bator'], KIR: ['Tarawa', 'Bairiki Village', 'Bairiki'], VAT: ['Vatican City'], TON: ['Nuku‘alofa', "Nuku'alofa"], DNK: ['Copenhagen'], USA: ['Washington'] };
const LAND_DE = { MD: 'Moldova', PS: 'Palästina' };
// extra search words (other English names, German everyday names, abbreviations)
const WORDS_EN = { CI: 'Ivory Coast', GB: 'Great Britain England UK', US: 'USA America', CZ: 'Czech Republic', SZ: 'Swaziland', TL: 'East Timor', CV: 'Cabo Verde', CD: 'Democratic Republic Kinshasa Zaire', CG: 'Republic Brazzaville', MM: 'Burma', TR: 'Turkey', VA: 'Holy See', MK: 'Macedonia', AE: 'UAE Emirates', KR: 'Korea', RU: 'Russian Federation', PS: 'West Bank', KZ: 'Nur-Sultan', BI: 'Bujumbura', GQ: 'Malabo', PW: 'Melekeok', NL: 'Holland', BY: 'Belarus' };
const WORDS = { CI: 'Elfenbeinküste', GB: 'Grossbritannien England UK', US: 'USA Amerika', NL: 'Holland', BY: 'Weissrussland', MM: 'Burma Birma', SZ: 'Swasiland', TL: 'Timor-Leste', CV: 'Cabo Verde Kap Verde', AE: 'VAE Emirate', CD: 'Demokratische Republik Kongo DR Kongo Zaire', CG: 'Republik Kongo', MD: 'Moldau Moldawien', CZ: 'Tschechische Republik', KR: 'Korea', MK: 'Mazedonien', VA: 'Vatikan Heiliger Stuhl', RU: 'Russische Föderation', DJ: 'Djibouti', RW: 'Rwanda', ZW: 'Simbabwe', BW: 'Botsuana', KG: 'Kirgistan', BN: 'Brunei Darussalam', SB: 'Salomonen', GQ: 'Malabo', BI: 'Bujumbura', KZ: 'Nur-Sultan', PW: 'Melekeok', IL: '', PS: 'Palestine Westjordanland' };
const NO_ALT = new Set(['MAR', 'JPN', 'ISR', 'PHL', 'NGA']);   // former, seasonal or disputed "capital alt" entries are not offered as search words

const de = new Intl.DisplayNames(['de-CH'], { type: 'region' }), en = new Intl.DisplayNames(['en-GB'], { type: 'region' });
const byCountry = new Map();
for (const p of ne) {
  if (!/^Admin-0 capital/.test(p.FEATURECLA) || SKIP.has(p.ADM0_A3)) continue;
  if (!byCountry.has(p.ADM0_A3)) byCountry.set(p.ADM0_A3, []);
  byCountry.get(p.ADM0_A3).push(p);
}
const rows = [], report = [];
function coords(iso2, names, near) {
  const want = new Set(names.map(fold).filter(Boolean)); let best = null;
  for (const c of gn) {
    if (c.country !== iso2 || !want.has(fold(c.name))) continue;
    const d = near ? km(near[0], near[1], +c.lat, +c.lng) : 0;
    if (!best || d < best.d) best = { lat: +c.lat, lon: +c.lng, d, name: c.name };
  }
  return best;
}
for (const [a3, list] of byCountry) {
  if (ADD.some(q => q[1] === a3)) continue;
  let p = list.find(q => q.NAME === PICK[a3]) || list.filter(q => q.FEATURECLA === 'Admin-0 capital');
  if (Array.isArray(p)) { if (p.length !== 1) throw new Error('choose a capital for ' + a3 + ': ' + list.map(q => q.NAME).join(', ')); p = p[0]; }
  const iso2 = p.ISO_A2 === '-99' ? (a3 === 'KOS' ? 'XK' : null) : p.ISO_A2; if (!iso2) throw new Error('no ISO code for ' + a3);
  const names = [p.NAME, p.NAMEASCII, p.NAME_EN, p.NAME_DE, ...(p.NAMEALT || '').split('|'), ...(CITY_GN[a3] || [])];
  const g = coords(iso2, names, [p.lat, p.lon]);
  if (!g || g.d > 40) report.push('NO MATCH ' + a3 + ' ' + p.NAME + (g ? ' nearest name match ' + g.name + ' at ' + g.d.toFixed(0) + ' km' : ''));
  const others = NO_ALT.has(a3) ? [] : list.filter(q => q !== p).flatMap(q => [q.NAME_DE, q.NAME]);
  rows.push({ iso2, land: LAND_EN[iso2] || en.of(iso2).replace(' & ', ' and '), city: CITY_EN[a3] || p.NAME_EN || p.NAME, alt: [p.ADM0NAME, p.NAME, p.NAMEASCII, LAND_DE[iso2] || de.of(iso2), CITY_DE[a3] || p.NAME_DE || '', ...others, WORDS_EN[iso2] || '', WORDS[iso2] || ''], lat: g ? g.lat : p.lat, lon: g ? g.lon : p.lon, d: g ? g.d : -1, pop: p.POP_MAX, src: g ? 'GeoNames' : 'Natural Earth' });
}
for (const [iso2, a3, ename, name, cityDe] of ADD) {
  const g = coords(iso2, [name], null); if (!g) throw new Error('not in GeoNames: ' + name);
  const old = (byCountry.get(a3) || []).flatMap(q => [q.NAME_DE, q.NAME]);
  rows.push({ iso2, land: LAND_EN[iso2] || en.of(iso2).replace(' & ', ' and '), city: name, alt: [ename, LAND_DE[iso2] || de.of(iso2), cityDe, ...old, WORDS_EN[iso2] || '', WORDS[iso2] || ''], lat: g.lat, lon: g.lon, d: 0, pop: 50000, src: 'GeoNames' });
}
const coll = new Intl.Collator('en');
rows.sort((a, b) => coll.compare(a.land, b.land));
const out = rows.map(r => {
  const shown = fold(r.land + ' ' + r.city).split(' ');
  const extra = [...new Set(r.alt.flatMap(s => fold(s).split(' ').concat(fold(String(s || '').replace(/[äÄ]/g, 'ae').replace(/[öÖ]/g, 'oe').replace(/[üÜ]/g, 'ue')).split(' '))).filter(w => w && !shown.includes(w) && !['and', 'the', 'of', 'city', 'saint', 'und', 'die', 'der', 'stadt'].includes(w)))].join(' ');
  return [r.land, r.city, extra, Math.round(r.lat * 60), Math.round(r.lon * 60), Math.max(3, Math.min(7, Math.floor(Math.log10(Math.max(r.pop, 1000)))))];
});
fs.writeFileSync(outPath, 'window.CAPS=' + JSON.stringify(out) + ';\n');
const far = rows.filter(r => r.d > 8).sort((a, b) => b.d - a.d).map(r => r.land + ' ' + r.city + ' ' + r.d.toFixed(0) + ' km');
console.log(rows.length + ' capitals written to ' + outPath + ', ' + fs.statSync(outPath).size + ' bytes');
console.log(report.length ? report.join('\n') : 'every capital matched in GeoNames');
console.log('GeoNames position more than 8 km from the Natural Earth one: ' + (far.join('; ') || 'none'));
if (process.env.LIST) for (const r of out) console.log(r.join(' | '));
