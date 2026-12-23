# Funkfeuer für 03-navdaten.js aus OurAirports (gemeinfrei). Aufruf: python3 -I feuer_holen.py <navaids.csv> > ../js/06-navdaten.js
# Alle VOR zwischen Zürich und Barcelona, dazu jedes Funkfeuer der Welt mit derselben Kennung.
import csv,sys,json
N=[]
for r in csv.DictReader(open(sys.argv[1],encoding='utf-8')):
    try: la,lo=float(r['latitude_deg']),float(r['longitude_deg'])
    except ValueError: continue
    N.append((r['ident'],r['name'],r['type'],int(float(r['frequency_khz'] or 0)),round(la,4),round(lo,4),r['iso_country']))
weg={'LNP','CGS','PRA','AVN'}  # doppelt am selben Ort oder ohne Nutzen
ids={n[0] for n in N if 40.6<n[4]<47.95 and .0<n[5]<9.3 and 'VOR' in n[2]}-weg
out={}
for n in N:
    if n[0] in ids:
        L=out.setdefault(n[0],[])
        if any(abs(q[0]-n[4])<.3 and abs(q[1]-n[5])<.3 for q in L): continue
        L.append([n[4],n[5],'NDB' if n[2]=='NDB' else 'VOR',n[3],n[6],n[1].title()])
print('// Funkfeuer mit echten Orten und Frequenzen (OurAirports, gemeinfrei), erzeugt mit daten/feuer_holen.py: Kennung → [Breite, Länge, Art, kHz, Land, Name].')
print('// Alle VOR zwischen Zürich und Barcelona, dazu die Funkfeuer mit derselben Kennung in der übrigen Welt.')
print('const FEUER = {')
for k in sorted(out): print(f"  {k}: "+json.dumps(out[k],ensure_ascii=False,separators=(',',':'))+',')
print("};\nif (typeof module !== 'undefined') module.exports = FEUER;")
