# Erzeugt js/02-sterne.js: Sterne bis 4.7 mag, Sternbildlinien und die 57 Navigationssterne, alle auf das Äquinoktium 2027.0 gerechnet.
# Quelle: d3-celestial 0.7.35 (npm), Copyright (c) 2015 Olaf Frohn, BSD-3-Clause; Sterndaten aus dem Hipparcos-Katalog.
# Aufruf: python3 -I sterne.py <Ordner data von d3-celestial> <js/02-sterne.js>
import json, math, sys
D, OUT = sys.argv[1], sys.argv[2]
# Präzession J2000 -> 2027.0 (IAU 1976), Eigenbewegung ist vernachlässigt (höchstens 1.6' bei Rigil Kentaurus)
t = 0.27; s = math.pi / 180 / 3600
z1, z, th = (2306.2181 * t + 0.30188 * t * t) * s, (2306.2181 * t + 1.09468 * t * t) * s, (2004.3109 * t - 0.42665 * t * t) * s
def prec(ra, de):
    a, d = math.radians(ra), math.radians(de)
    A = math.cos(d) * math.sin(a + z1); B = math.cos(th) * math.cos(d) * math.cos(a + z1) - math.sin(th) * math.sin(d); C = math.sin(th) * math.cos(d) * math.cos(a + z1) + math.cos(th) * math.sin(d)
    return (math.degrees(math.atan2(A, B) + z) % 360, math.degrees(math.asin(C)))
NAV = '''Acamar 13847|Achernar 7588|Acrux 60718|Adhara 33579|Aldebaran 21421|Alioth 62956|Alkaid 67301|Alnair 109268|Alnilam 26311|Alphard 46390|Alphecca 76267|Alpheratz 677|Altair 97649|Ankaa 2081|Antares 80763|Arcturus 69673|Atria 82273|Avior 41037|Bellatrix 25336|Betelgeuse 27989|Canopus 30438|Capella 24608|Deneb 102098|Denebola 57632|Diphda 3419|Dubhe 54061|Elnath 25428|Eltanin 87833|Enif 107315|Fomalhaut 113368|Gacrux 61084|Gienah 59803|Hadar 68702|Hamal 9884|Kaus Australis 90185|Kochab 72607|Markab 113963|Menkar 14135|Menkent 68933|Miaplacidus 45238|Mirfak 15863|Nunki 92855|Peacock 100751|Pollux 37826|Procyon 37279|Rasalhague 86032|Regulus 49669|Rigel 24436|Rigil Kentaurus 71683|Sabik 84012|Schedar 3179|Shaula 85927|Sirius 32349|Spica 65474|Suhail 44816|Vega 91262|Zubenelgenubi 72622'''.split('|')
nav = {int(n.rsplit(' ', 1)[1]): n.rsplit(' ', 1)[0] for n in NAV}; assert len(nav) == 57
EX = {11767: 'Polaris', 53910: 'Merak', 65378: 'Mizar', 62434: 'Mimosa', 26727: 'Alnitak', 25930: 'Mintaka', 27366: 'Saiph', 95947: 'Albireo', 36850: 'Castor'}
st = json.load(open(D + '/stars.6.json'))['features']; out = []; names = {}
for f in sorted(st, key=lambda f: f['properties']['mag']):
    i, m = f['id'], f['properties']['mag']
    if m > 4.75 and i not in nav: continue
    ra, de = prec(f['geometry']['coordinates'][0] % 360, f['geometry']['coordinates'][1])
    try: bv = float(f['properties']['bv'])
    except ValueError: bv = 0.5
    if i in nav or i in EX: names[i] = len(out)
    out.append([ra, de, m, bv])
lost = [n for i, n in {**nav, **EX}.items() if i not in names]; assert not lost, lost
L = []
for f in json.load(open(D + '/constellations.lines.json'))['features']:
    for ln in f['geometry']['coordinates']: L.append([f['id'], [prec(p[0] % 360, p[1]) for p in ln]])
fl = lambda v, n: ('%.' + str(n) + 'f') % v
with open(OUT, 'w') as o:
    o.write('// Sterne und Sternbildlinien, erzeugt mit werkzeug/sterne.py. Rektaszension und Deklination in Grad, Äquinoktium 2027.0, Helligkeit, Farbindex B-V.\n')
    o.write('// Daten: d3-celestial, Copyright (c) 2015 Olaf Frohn, BSD-3-Clause (Text in README.md); Sterne aus dem Hipparcos-Katalog der ESA.\n')
    o.write("const STERNE = '" + ' '.join(','.join([fl(a, 2 if m > 3 and k not in names.values() else 3), fl(d, 2 if m > 3 and k not in names.values() else 3), fl(m, 1), fl(b, 1)]) for k, (a, d, m, b) in enumerate(out)) + "'.split(' ').map(s => s.split(',').map(Number));\n")
    o.write('// Die 57 Sterne des Nautical Almanac: Name -> Zeile in STERNE\nconst NAVST = ' + json.dumps({n: names[i] for i, n in sorted(nav.items(), key=lambda q: q[1])}, separators=(',', ':')) + ';\n')
    o.write('// Weitere Sterne mit Namen, nicht unter den 57\nconst MEHR = ' + json.dumps({n: names[i] for i, n in EX.items()}, separators=(',', ':')) + ';\n')
    o.write("const BILDER = '" + '|'.join(c + ' ' + ' '.join(fl(a, 1) + ',' + fl(d, 1) for a, d in p) for c, p in L) + "'.split('|').map(s => { const q = s.split(' '); return { c: q[0], p: q.slice(1).map(x => x.split(',').map(Number)) }; });\n")
    o.write("if (typeof module !== 'undefined') module.exports = { STERNE, NAVST, MEHR, BILDER };\n")
print(len(out), 'Sterne')
