import rasterio,numpy as np,os,base64,json
from rasterio.windows import from_bounds
from rasterio.warp import transform
from scipy.ndimage import map_coordinates,gaussian_filter
from PIL import Image
os.environ['GDAL_DISABLE_READDIR_ON_OPEN']='EMPTY_DIR'
LAT0,LON0=38+45/60+10.30/3600,-(27+4/60+53.11/3600)
KZ=111.0; KX=111.32*np.cos(np.radians(38.77))
def lonlat(x,z): return LON0+x/KX, LAT0-z/KZ
D={}
def dem(la,lo):
    k=(la,lo)
    if k not in D:
        n=f'Copernicus_DSM_COG_10_N{la:02d}_00_W{-lo:03d}_00_DEM'
        try:
            with rasterio.open(f'/vsicurl/https://copernicus-dem-30m.s3.amazonaws.com/{n}/{n}.tif') as r: D[k]=(r.read(1),r.transform)
        except Exception as e: print(k,str(e)[:80]); D[k]=None
    return D[k]
def height(lon,lat):
    o=np.zeros(lon.shape,np.float32)
    for la in range(int(np.floor(lat.min())),int(np.floor(lat.max()))+1):
        for lo in range(int(np.floor(lon.min())),int(np.floor(lon.max()))+1):
            q=dem(la,lo)
            if q is None: continue
            a,t=q; m=(np.floor(lon)==lo)&(np.floor(lat)==la)
            o[m]=map_coordinates(a,[(lat[m]-t.f)/t.e-.5,(lon[m]-t.c)/t.a-.5],order=1,mode='nearest')
    return o
def grid(x0,x1,z0,z1,d,ss):
    X=np.arange(x0,x1+1e-6,d); Z=np.arange(z0,z1+1e-6,d); s=0
    for i in range(ss):
        for j in range(ss):
            A,B=np.meshgrid(X+((i+.5)/ss-.5)*d,Z+((j+.5)/ss-.5)*d); s=s+height(*lonlat(A,B))
    return s/ss/ss
def enc(H,u):
    I=np.round(H/u).astype(np.int32); P=np.zeros_like(I); P[1:,1:]=I[1:,:-1]+I[:-1,1:]-I[:-1,:-1]; P[0,1:]=I[0,:-1]; P[1:,0]=I[:-1,0]
    b=bytearray()
    for d in (I-P).ravel():
        if -127<=d<=126: b.append(int(d)&255 if d<0 else int(d)) 
        else: v=int(d)+32768; b+=bytes([127,v>>8,v&255])
    # 127 ist die Marke; -128 kommt nicht vor
    return base64.b64encode(bytes(b)).decode()
NB=(-28.5,6.5,-8.5,16); d=.1
H=grid(*NB,d,3)
# Piste 15/33 eben: Schwellen aus der AIP Portugal
x15,z15=(-(27+6/60+20.00/3600)-LON0)*KX, -(38+46/60+33.40/3600-LAT0)*KZ
print('thr15',x15,z15,np.hypot(x15,z15),np.degrees(np.arctan2(x15,-z15))%360)
L=np.hypot(x15,z15); ux,uz=x15/L,z15/L
X,Z=np.meshgrid(np.arange(H.shape[1])*d+NB[0],np.arange(H.shape[0])*d+NB[2])
s=X*ux+Z*uz; q=np.abs(-X*uz+Z*ux)
hr=(179.81+(158.06-179.81)*np.clip(s/L,0,1))*.3048
w=np.clip(1-(q-.16)/.25,0,1)*np.clip(1-(np.maximum(-s,s-L)-.2)/.35,0,1); w=w*w*(3-2*w)
print('DEM an den Schwellen',H[int(round(-NB[2]/d)),int(round(-NB[0]/d))])
H=H*(1-w)+hr*w; H[H<.5]=0
FB=(-131,-49,-42,46); df=.5; F=grid(*FB,df,4); F[F<2]=0
print(H.shape,H.max(),F.shape,F.max())
o=dict(near=dict(nx=H.shape[1],nz=H.shape[0],x0=NB[0],z0=NB[2],d=d,u=.5,b=enc(H,.5)),far=dict(nx=F.shape[1],nz=F.shape[0],x0=FB[0],z0=FB[2],d=df,u=2,b=enc(F,2)))
os.makedirs('out',exist_ok=True)
open('out/azoren-daten.js','w').write('/* Gelände Terceira und Nachbarinseln: Copernicus DEM GLO-30, © DLR e.V. 2010-2014 und © Airbus Defence and Space GmbH 2014-2018, bereitgestellt unter COPERNICUS durch die Europäische Union und ESA. Gebaut mit werkzeug/gelaende.py */\nwindow.AZOREN='+json.dumps(o,separators=(',',':'))+';\n')
# Bild
W,Hh=3500,2450
xs=(np.arange(W)+.5)/W*(NB[1]-NB[0])+NB[0]; zs=(np.arange(Hh)+.5)/Hh*(NB[3]-NB[2])+NB[2]; A,B=np.meshgrid(xs,zs); lo,la=lonlat(A,B)
from pyproj import Transformer
E,N=Transformer.from_crs(4326,32626,always_xy=True).transform(lo,la)
Q='/vsicurl/https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/26/S/MH/'
def rd(p,f,order=1):
    with rasterio.open(Q+p+f) as r:
        wi=from_bounds(E.min()-100,N.min()-100,E.max()+100,N.max()+100,r.transform).round_offsets().round_lengths(); a=r.read(window=wi); t=r.window_transform(wi)
    return np.stack([map_coordinates(k.astype(np.float32),[(N-t.f)/t.e-.5,(E-t.c)/t.a-.5],order=order,mode='nearest') for k in a],2)
from scipy.ndimage import binary_dilation,label
from concurrent.futures import ThreadPoolExecutor
J=[('2026/8/S2B_26SMH_20260825_0_L2A/','TCI.tif',1),('2026/8/S2B_26SMH_20260825_0_L2A/','SCL.tif',0),('2025/9/S2C_26SMH_20250901_0_L2A/','TCI.tif',1),('2025/9/S2C_26SMH_20250901_0_L2A/','SCL.tif',0),('2026/8/S2A_26SMH_20260802_1_L2A/','TCI.tif',1),('2026/8/S2A_26SMH_20260802_1_L2A/','SCL.tif',0)]
with ThreadPoolExecutor(6) as p: R=list(p.map(lambda j:rd(*j),J))
hh=height(lo,la); bad=lambda s:binary_dilation(np.isin(s[...,0],[0,1,3,8,9,10]),iterations=9)
C=R[0]; m=bad(R[1]); m|=binary_dilation(C.min(2)>150,iterations=9)&(hh>40)
for k in (2,4):
    B=R[k]; b=bad(R[k+1]); ok=(hh>1)&~m&~b
    for c in range(3): B[...,c]=(B[...,c]-B[ok][:,c].mean())/B[ok][:,c].std()*C[ok][:,c].std()+C[ok][:,c].mean()
    w=gaussian_filter((m&~b).astype(np.float32),4)[...,None]; w=np.clip(w*1.6,0,1); C=C*(1-w)+B*w; m&=b
    print('Rest Wolke',m[hh>1].mean())
land=(hh>.6)&~((R[1][...,0]==6)&(hh<4))
lb,n=label(land); sz=np.bincount(lb.ravel()); keep=sz>120; keep[0]=False; land=keep[lb]
sea=label(~land)[0]; big=np.bincount(sea.ravel()); big[0]=0; land=~(big[sea]>4000)
Image.fromarray(C.clip(0,255).astype(np.uint8)).save('out/roh.png')
Image.fromarray((gaussian_filter(land.astype(np.float32),1.2)*255).astype(np.uint8)).resize((1750,1225),Image.LANCZOS).convert('RGB').save('out/maske.webp',quality=60)
# aufhellen, Grün dämpfen
a=C.clip(0,255)/255; a=np.clip(a*1.9+.03,0,1)**.86; g=a.mean(2,keepdims=True); a=g+(a-g)*.82; q=np.where(g>.62,.62+(g-.62)*.45,g); a=a*q/np.maximum(g,1e-3)
Image.fromarray((a.clip(0,1)*255).astype(np.uint8)).save('out/terceira.webp',quality=66,method=6)
