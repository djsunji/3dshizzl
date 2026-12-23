# Holt die Höhen für 04-hoehen.js (Terrain Tiles auf AWS). Aufruf: python3 hoehen_holen.py <Arbeitsordner>
import math,os,io,sys,json,base64,concurrent.futures as cf,urllib.request
import numpy as np
WERK=sys.argv[1];os.makedirs(WERK+'/tiles',exist_ok=True)
from PIL import Image
def tile(z,x,y):
    f=WERK+f'/tiles/{z}_{x}_{y}.png'
    if not os.path.exists(f):
        d=urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png',timeout=60).read();open(f,'wb').write(d)
    a=np.asarray(Image.open(f).convert('RGB')).astype(np.float32);return a[...,0]*256+a[...,1]+a[...,2]/256-32768
def px(lon,lat,z):
    n=256*2**z;return (lon+180)/360*n,(1-np.arcsinh(np.tan(np.radians(lat)))/math.pi)/2*n
LON0,LAT0=5.2,44.6
KX=111.32*math.cos(math.radians(LAT0))*1000;KZ=110950.
def grid(x0,x1,z0,z1,st,z):
    nx=int((x1-x0)/st)+1;nz=int((z1-z0)/st)+1
    X,Z=np.meshgrid(x0+np.arange(nx)*st,z0+np.arange(nz)*st)
    u,v=px(LON0+X/KX,LAT0-Z/KZ,z);u-=.5;v-=.5
    a,b,c,d=int(u.min()//256),int((u.max()+1)//256),int(v.min()//256),int((v.max()+1)//256)
    ts=[(i,j) for i in range(a,b+1) for j in range(c,d+1)]
    with cf.ThreadPoolExecutor(12) as ex: r=dict(zip(ts,ex.map(lambda t:tile(z,*t),ts)))
    M=np.vstack([np.hstack([r[(i,j)] for i in range(a,b+1)]) for j in range(c,d+1)])
    u-=a*256;v-=c*256;i=u.astype(int);j=v.astype(int);f=u-i;g=v-j
    return (M[j,i]*(1-f)+M[j,i+1]*f)*(1-g)+(M[j+1,i]*(1-f)+M[j+1,i+1]*f)*g
def enc(H,q):
    Q=np.where(H>0,np.maximum(1,np.round(H/q)),np.round(np.maximum(H,-2500)/ (q*8)) - 0).astype(int)
    f=Q.ravel();d=np.diff(np.concatenate([[0],f]));o=bytearray()
    for v in d.tolist():
        if -127<=v<=127:o.append(v&255)
        else:o+=bytes([128,v&255,(v>>8)&255])
    return base64.b64encode(bytes(o)).decode()
out={}
for k,b,st,z,q in [('gross',(-420e3,430e3,-470e3,530e3),2000,8,5),('zrh',(241e3,289e3,-342e3,-292e3),200,11,1),('bcn',(-274e3,-222e3,342e3,384e3),200,11,1)]:
    H=grid(*b,st,z)
    out[k]=dict(x0=b[0],z0=b[2],st=st,nx=H.shape[1],nz=H.shape[0],q=q,d=enc(H,q));print(k,H.shape,H.min(),H.max(),len(out[k]['d']))
kopf=["// Echte Höhen (Terrain Tiles auf AWS, Mapzen/Tilezen Joerd) von Zürich bis Barcelona: gross = Raster 2 km, zrh und bcn = Raster 200 m um die Flughäfen.",
"// x nach Osten, z nach Süden (m) ab 44,6° N 5,2° E. Höhen als Differenzen in Stufen von q Metern (Meer: 8 q), erzeugt mit daten/hoehen_holen.py.","const HOEHEN = {"]
for k,o in out.items(): kopf.append("  %s: { x0: %d, z0: %d, st: %d, nx: %d, nz: %d, q: %d, d: '%s' },"%(k,o['x0'],o['z0'],o['st'],o['nx'],o['nz'],o['q'],o['d']))
kopf+=["};","if (typeof module !== 'undefined') module.exports = HOEHEN;",""]
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','js','04-hoehen.js'),'w').write("\n".join(kopf))
