import sys,numpy as np,pyarrow.parquet as pq,shapely
from PIL import Image,ImageDraw,ImageFilter
from geo import *
which=sys.argv[1]
X0,X1,Z0,Z1,W,H={'stadt':(-7680,7680,-3072,3072,5120,2048),'nah':(-900,2376.8,-819.2,819.2,4096,2048)}[which]
SS=2; k=W/(X1-X0)*SS
def P(c): return [((x-X0)*k,(z-Z0)*k) for x,z in c]
def load(t,cols): 
    T=pq.read_table(f'data/{t}.parquet',columns=['geometry']+cols); G=tl(shapely.from_wkb(np.array(T['geometry'].to_pylist(),dtype=object))); b=shapely.bounds(G)
    m=(b[:,0]<X1)&(b[:,2]>X0)&(b[:,1]<Z1)&(b[:,3]>Z0); cs=[T[c].to_pylist() for c in cols]
    return [(G[i],*[c[i] for c in cs]) for i in np.nonzero(m)[0]]
def polys(g):
    if g.geom_type=='Polygon': return [g]
    if g.geom_type in('MultiPolygon','GeometryCollection'): return [q for p in g.geoms for q in polys(p)]
    return []
def lines(g):
    if g.geom_type=='LineString': return [g]
    if g.geom_type=='MultiLineString': return list(g.geoms)
    return []
def fill(d,im,g,c):
    for p in polys(g):
        if p.area*k*k<3: continue
        if len(p.interiors)==0: d.polygon(P(p.exterior.coords),fill=c)
        else:
            m=Image.new('L',im.size,0) if False else None
            b=p.bounds; ox,oz=int(max(0,(b[0]-X0)*k)),int(max(0,(b[1]-Z0)*k)); w=int(min(im.width,(b[2]-X0)*k+2)-ox); h=int(min(im.height,(b[3]-Z0)*k+2)-oz)
            if w<=0 or h<=0: continue
            m=Image.new('L',(w,h),0); e=ImageDraw.Draw(m); q=lambda r:[(x-ox,y-oz) for x,y in P(r.coords)]
            e.polygon(q(p.exterior),fill=255); [e.polygon(q(r),fill=0) for r in p.interiors]; im.paste(c,(ox,oz,ox+w,oz+h),m)
raw=Image.open('out/mid_raw.png'); a=np.asarray(raw).astype(np.float32); a=255*np.clip(a/255*1.55+0.06,0,1)**0.9; g=a.mean(2,keepdims=True); a=g+(a-g)*0.85; q=np.where(g>120,120+(g-120)*0.38,g); a=a*q/np.maximum(g,1)
raw=Image.fromarray(a.clip(0,255).astype(np.uint8)); r=0.1
base=raw.crop((int((X0+10000)*r),int((Z0+5000)*r),int((X1+10000)*r)+1,int((Z1+5000)*r)+1)).resize((W*SS,H*SS),Image.BICUBIC)
im=base.copy(); d=ImageDraw.Draw(im); wat=Image.new('L',im.size,0); dw=ImageDraw.Draw(wat)
LU={'grass':(98,112,68),'garden':(96,108,70),'park':(94,110,66),'pitch':(92,118,66),'playground':(134,122,104),'recreation_ground':(94,112,66),'meadow':(112,116,72),'cemetery':(92,104,70),'golf':(96,114,66),'railway':(118,111,103),'construction':(146,134,116),'brownfield':(134,126,106),'allotments':(100,104,70),'pedestrian':(156,151,143),'plaza':(158,153,145),'track':(150,92,74),'flowerbed':(88,104,62),'nature_reserve':(88,102,64),'fairway':(100,118,68),'green':(104,124,70)}
L=load('land_use',['class']); L.sort(key=lambda t:-t[0].area)
for g,c in L:
    if c in LU and not(c in('grass','park') and g.area>4e6): fill(d,im,g,LU[c])
for g,s,c in load('land',['subtype','class']):
    if s in('forest','shrub','grass','wetland'): fill(d,im,g,{'forest':(62,80,48),'shrub':(82,96,58),'grass':(100,112,70),'wetland':(110,106,80)}[s])
    if s=='sand': fill(d,im,g,(150,136,110))
im=Image.blend(base,im,0.72); d=ImageDraw.Draw(im)
river=(98,101,84); dock=(60,78,80)
WL=load('water',['subtype','class']); WL.sort(key=lambda t:-t[0].area)
for g,s,c in WL:
    if s in('physical','human_made','spring') or c=='wastewater': continue
    fill(d,im,g,river if (s=='river' and g.area>2e5) or (c in('water','river') and g.area>2e5 and shapely.bounds(g)[3]>700) else dock); fill(dw,wat,g,255)
    if s in('river','stream','canal'):
        for l in lines(g):
            if s=='river' : continue
            d.line(P(l.coords),fill=dock,width=max(1,int(3*k)))
RW={'trunk':15,'primary':13,'secondary':11,'tertiary':9.5,'unclassified':8,'residential':7,'service':4.5,'living_street':6,'pedestrian':6,'footway':1.8,'cycleway':2,'path':1.6,'standard_gauge':4,'light_rail':4,'subway':4}
order=['footway','path','cycleway','service','pedestrian','living_street','residential','unclassified','tertiary','secondary','primary','trunk','standard_gauge','light_rail','subway']
SG=load('segment',['subtype','class'])
for o in order:
    if which=='stadt' and o in('footway','path','cycleway'): continue
    col=(112,102,94) if o in('standard_gauge','light_rail','subway') else (172,166,156) if o in('footway','path','pedestrian','cycleway') else (104,103,102) if o in('trunk','primary','secondary') else (118,116,113)
    for g,s,c in SG:
        if c==o and s in('road','rail'):
            for l in lines(g): d.line(P(l.coords),fill=col,width=max(1,round(RW[o]*k)),joint='curve')
IF=load('infrastructure',['subtype','class'])
for g,s,c in IF:
    if c in('pier','quay','breakwater'): fill(d,im,g,(150,142,130)); fill(dw,wat,g,0)
    if c in('parking','bridge') : fill(d,im,g,(120,118,115)); 
    if c in('bridge','viaduct'): fill(dw,wat,g,0)
if which=='nah':
    for g,s,c in IF:
        if c=='apron': fill(d,im,g,(150,150,147)); fill(dw,wat,g,0)
        if c=='taxiway':
            for l in lines(g): d.line(P(l.coords),fill=(96,97,99),width=round(18*k),joint='curve'); dw.line(P(l.coords),fill=0,width=round(26*k))
# Schatten: Sonne aus Suedwest, 37 Grad hoch
SX,SZ=0.5/0.6,-0.62/0.6; sh=Image.new('L',im.size,0); ds=ImageDraw.Draw(sh)
for g,h,nf,c in load('building',['height','num_floors','class']):
    a_=g.area; h=h or (nf or 0)*3.2 or (6.5 if a_<150 else 9)
    if a_<12: continue
    for p in polys(g):
        c0=np.array(shapely.simplify(p,0.8).exterior.coords)
        for i in range(len(c0)-1):
            q=[c0[i],c0[i+1],c0[i+1]+[h*SX,h*SZ],c0[i]+[h*SX,h*SZ]]; ds.polygon(P(q),fill=255)
        ds.polygon(P(c0+[h*SX,h*SZ]),fill=255)
for g,c in load('land',['class']):
    if c=='tree':
        x,z=g.coords[0] if g.geom_type=='Point' else g.centroid.coords[0]; r_=3.6*k; x=(x+4*SX-X0)*k; z=(z+4*SZ-Z0)*k; ds.ellipse((x-r_*1.3,z-r_,x+r_*1.3,z+r_),fill=200)
sh=sh.filter(ImageFilter.GaussianBlur(0.35*k)); im=Image.composite(Image.fromarray((np.asarray(im)*np.array([0.50,0.54,0.62])).astype(np.uint8)),im,sh)
# Haeuser als dunkle Flaeche (Schattenrand)
rs=np.random.RandomState(4)
for g,c in load('building',['class']):
    v=rs.randint(-14,14); a_=g.area; col=(126+v,112+v,100+v) if a_<260 else (148+v,146+v,141+v); fill(d,im,g,col)
im=im.resize((W,H),Image.LANCZOS); wat=wat.resize((W//(2 if which=='nah' else 1),H//(2 if which=='nah' else 1)),Image.LANCZOS)
im.save(f'out/{which}.webp',quality=72,method=4); wat.save(f'out/{which}-wasser.png'); 
if which=='nah': wat.convert('L').save('out/nah-wasser.png',optimize=True)
im.resize((1600,int(1600*H/W))).save(f'out/{which}_p.jpg'); print(which,'ok')
