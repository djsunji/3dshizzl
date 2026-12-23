import numpy as np,pyarrow.parquet as pq,shapely,base64,json,struct
from geo import *
T=pq.read_table('data/building.parquet'); r=T.to_pylist(); G=tl(shapely.from_wkb(np.array(T['geometry'].to_pylist(),dtype=object)))
Tp=pq.read_table('data/building_part.parquet'); rp=Tp.to_pylist(); GP=tl(shapely.from_wkb(np.array(Tp['geometry'].to_pylist(),dtype=object)))
b=shapely.bounds(G); ar=shapely.area(G); cx=(b[:,0]+b[:,2])/2; cz=(b[:,1]+b[:,3])/2
def dist(x,z): return np.hypot(np.maximum(np.maximum(-104-x,0),x-1404),z)
runs=[]; names={}
def hh(q,a):
    h=q.get('height') or (q.get('num_floors') or 0)*3.2
    return h or (6.5 if a<150 else 9 if a<900 else 10)
out=[]   # (poly, h, base, roof apex)
small=[]
for i,q in enumerate(r):
    x,z,a=cx[i],cz[i],ar[i]; h=hh(q,a)
    n=q['names'] and q['names']['primary']
    if n and h>60: names[n]=(round(x),round(z),h)
    if not(-9600<x<8500 and abs(z)<3600): continue
    if n and ('O2' in n or 'Millennium Dome' in n): print(n,x,z,h,a,q['has_parts'])
    if n=='The O2': continue
    d=dist(x,z); zz=abs(z)
    if q['has_parts'] and h>25: continue
    if h>28 and (zz<3600): out.append((G[i],h,0,0)); continue
    if d<1500: 
        if a>25: small.append((G[i],h))
        continue
    if zz<2700 and -7400<x<7000 and a>(90 if zz<1200 else 170): small.append((G[i],h))
from collections import defaultdict
pb=shapely.bounds(GP); np_=0
tree=shapely.STRtree(G)
for j,q in enumerate(rp):
    x,z=(pb[j,0]+pb[j,2])/2,(pb[j,1]+pb[j,3])/2
    if not(-9600<x<8500 and abs(z)<3600): continue
    k=[i for i in tree.query(GP[j].representative_point(),predicate='within')]
    if not any(hh(r[i],ar[i])>25 and r[i]['has_parts'] for i in k): continue
    h=hh(q,GP[j].area); mh=q['min_height'] or 0; rf=q['roof_height'] or 0; 
    ap= rf if (q['roof_shape'] or '') in('pyramidal','cone','dome') and rf else 0
    if h-mh<1: continue
    out.append((GP[j],h,mh,ap)); np_+=1
# Reihenhaeuser zusammenlegen: gleiche Hoehenstufe, beruehrend
lv=defaultdict(list)
for g,h in small: lv[round(h/1.5)].append(g)
m=0
for l,gs in lv.items():
    u=shapely.unary_union([shapely.buffer(g,0.35,join_style='mitre') for g in gs]); u=u if u.geom_type=='MultiPolygon' else shapely.MultiPolygon([u])
    for p in u.geoms: out.append((p,max(4,l*1.5),0,0)); m+=1
print(len(small),'->',m,'parts',np_,'tot',len(out))
# schreiben: int16 dm? Position in 0.5 m Schritten: x,z int16 (±16 km), Hoehe uint8*? -> uint16 dm
buf=[]; nb=nv=0
for g,h,mh,ap in out:
    for p in (g.geoms if g.geom_type=='MultiPolygon' else [g]):
        if p.geom_type!='Polygon': continue
        d=dist(*p.centroid.coords[0]); tol=0.6 if d<1500 else 1.0 if h>28 else 2.2
        e=shapely.Polygon(p.exterior).simplify(tol)
        if e.is_empty or e.area<20: continue
        c=np.round(np.array(shapely.geometry.polygon.orient(e,1).exterior.coords)[:-1]*4).astype(int)
        keep=[0]+[i for i in range(1,len(c)) if (c[i]!=c[i-1]).any()]; c=c[keep]
        if len(c)<3 or len(c)>250: 
            if len(c)>250: c=np.round(np.array(shapely.geometry.polygon.orient(e.simplify(4),1).exterior.coords)[:-1]*4).astype(int)
            if len(c)<3: continue
        o=c.mean(0).round().astype(int); buf+= [struct.pack('<iiHHBB',o[0],o[1],int(h*10),int(mh*10),len(c),min(255,int(ap)))]; q=c-o
        if abs(q).max()>32000: print('gross',abs(q).max())
        buf.append(q.astype('<i2').tobytes()); nb+=1; nv+=len(c)
raw=b''.join(buf); print(nb,'buildings',nv,'verts',len(raw)); open('out/haus.bin','wb').write(raw)
for n in sorted(names,key=lambda n:-names[n][2])[:30]: print(n,names[n])
# Baeume
t=pq.read_table('data/land.parquet').to_pylist(); g=tl(shapely.from_wkb(np.array([q['geometry'] for q in t if q['class']=='tree'],dtype=object))); xy=shapely.get_coordinates(g)
d=dist(xy[:,0],xy[:,1]); s=xy[(xy[:,0]>-7000)&(xy[:,0]<6500)&(abs(xy[:,1])<2500)]; print('trees',len(s))
rng=np.random.default_rng(1); W=[(q,gg) for q,gg in zip([q for q in t if q['subtype']=='forest'],tl(shapely.from_wkb(np.array([q['geometry'] for q in t if q['subtype']=='forest'],dtype=object)))) if gg.area>200]
ex=[]
for q,gg in W:
    bb=gg.bounds
    if not(bb[2]>-5000 and bb[0]<6000 and bb[1]<2000 and bb[3]>-2000): continue
    n=int(min(900,(bb[2]-bb[0])*(bb[3]-bb[1])/170)); p=rng.uniform((bb[0],bb[1]),(bb[2],bb[3]),(n,2)); ex.append(p[shapely.contains_xy(gg,p)])
ex=np.vstack(ex); s=np.vstack([s,ex]); s=s[(abs(s[:,1])>60)|(s[:,0]<-900)|(s[:,0]>2200)]; print('with woods',len(s))
key=dist(s[:,0],s[:,1])*rng.uniform(.4,1,len(s)); s=s[np.argsort(key)][:26000]; (np.round(s).astype('<i2')).tofile('out/baum.bin'); print(len(s))
