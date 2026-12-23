import base64,json,numpy as np,pyarrow.parquet as pq,shapely
from geo import *
b=lambda f:base64.b64encode(open(f,'rb').read()).decode()
T=pq.read_table('data/infrastructure.parquet').to_pylist(); tw=[]; ap=[]
for r in T:
    if r['class'] in('taxiway','apron') and 0.02<r['bbox']['xmin']<0.08:
        g=tl(shapely.from_wkb(r['geometry']))
        (tw if r['class']=='taxiway' else ap).append(np.round(shapely.get_coordinates(shapely.simplify(g,0.3)),1).tolist())
gates=[np.round(shapely.get_coordinates(tl(shapely.from_wkb(r['geometry'])))[0]).tolist() for r in T if r['class']=='airport_gate' and 0.02<r['bbox']['xmin']<0.08]; print(gates)
open('out/london-daten.js','w').write('/* Gebäude und Bäume im Osten von London. © OpenStreetMap-Mitwirkende (ODbL) und andere, über Overture Maps 2026-12-16. Gebaut mit src/daten/ */\nwindow.LONDON='+json.dumps(dict(haus=b('out/haus.bin'),baum=b('out/baum.bin'),taxi=tw),separators=(',',':'))+';\n')
from PIL import Image
f=np.asarray(Image.open('out/far_raw.png')).astype(np.float32); f=255*np.clip(f/255*1.55+0.06,0,1)**0.9; g=f.mean(2,keepdims=True); f=g+(f-g)*0.85; q=np.where(g>120,120+(g-120)*0.38,g); f=f*q/np.maximum(g,1); Image.fromarray(f.clip(0,255).astype(np.uint8)).save('out/fern.webp',quality=70,method=5)
