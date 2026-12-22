# Holt die echte Landschaft für vogelschlag/ (Seeland, 46.99 N 7.16 E) und schreibt nah.webp, mitte.webp, fern.webp und
# src/js/15-landschaft.js. Luftbild: SWISSIMAGE (c) swisstopo; Höhen: AWS Terrain Tiles. Zwischenablage: $ARBEIT (sonst /tmp/seeland).
# Aufruf: python3 vogelschlag/src/werkzeug/landschaft.py (braucht numpy, Pillow, curl)
import math,sys,os,subprocess
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
ARB=os.environ.get('ARBEIT','/tmp/seeland');os.makedirs(ARB+'/t',exist_ok=True);HIER=os.path.dirname(os.path.abspath(__file__))
R=6378137
def merc(lat,lon):return R*math.radians(lon),R*math.log(math.tan(math.pi/4+math.radians(lat)/2))
def url(k,z,x,y):
    return (f'https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.swissimage/default/current/3857/{z}/{x}/{y}.jpeg' if k=='s' else f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png')
def get(a):
    k,z,x,y=a;p=f'{ARB}/t/{k}_{z}_{x}_{y}.img'
    if not os.path.exists(p):
        subprocess.run(['curl','-sf','-m','25','--retry','2','-o',p,url(*a)])
    try:return Image.open(p).convert('RGB')
    except Exception:return None
def area(k,z,lat0,lon0,x0,x1,z0,z1,w,h,rs=Image.LANCZOS):
    """Ausschnitt: links x0 .. rechts x1 (x nach Westen), oben z0 .. unten z1 (z nach Norden), wie das Bild in der Szene liegt"""
    X0,Y0=merc(lat0,lon0);s=1/math.cos(math.radians(lat0));n=2**z;ts=2*math.pi*R/n
    mw,me=X0-x1*s,X0-x0*s; mb,mt=Y0+z0*s,Y0+z1*s   # Mercator west/ost, süd/nord
    px=lambda m:(m+math.pi*R)/ts; py=lambda m:(math.pi*R-m)/ts
    a,b,c,d=px(mw),px(me),py(mt),py(mb)
    T=[(k,z,i,j) for i in range(int(a),int(b)+1) for j in range(int(c),int(d)+1)]
    with ThreadPoolExecutor(12) as e:I=list(e.map(get,T))
    im=Image.new('RGB',((int(b)-int(a)+1)*256,(int(d)-int(c)+1)*256),(110,125,80));miss=0
    for t,i in zip(T,I):
        if i is None:miss+=1;continue
        im.paste(i,((t[2]-int(a))*256,(t[3]-int(c))*256))
    print(k,z,len(T),'Kacheln,',miss,'fehlen')
    q=im.resize((w,h),rs,box=((a-int(a))*256,(c-int(c))*256,(b-int(a))*256,(d-int(c))*256))
    return q.transpose(Image.ROTATE_180)   # x nach Westen = rechts, z nach Norden = unten
import numpy as np
W0=(4950,-600)
def loc(k,z,x0,x1,z0,z1,w,h,rs=Image.LANCZOS):return area(k,z,46.99,7.16,W0[0]+x0,W0[0]+x1,W0[1]+z0,W0[1]+z1,w,h,rs)
def dem(im):
    a=np.asarray(im).astype(np.float32);return a[...,0]*256+a[...,1]+a[...,2]/256-32768
def holen():
    loc('s',16,-3000,6600,-2800,2000,4096,2048).save('near.png');loc('s',15,-9000,12000,-10500,10500,4096,4096).save('mid.png');loc('s',12,-62500,65500,-64000,64000,2048,2048).save('far.png')
    np.save('dmid.npy',dem(loc('d',12,-9000,12000,-10500,10500,840,840,Image.BOX)));np.save('dfar.npy',dem(loc('d',10,-62500,65500,-64000,64000,1280,1280,Image.BOX)))
os.chdir(ARB)
if not os.path.exists('dfar.npy'):holen()
from PIL import ImageFilter
import base64
O=os.path.join(HIER,'..','..','')
def grade(im,far=0):
    a=np.asarray(im).astype(np.float32)/255
    l=a@np.array([.3,.59,.11],np.float32);l=l[...,None]
    mx=a.max(-1,keepdims=True);mn=a.min(-1,keepdims=True);sat=(mx-mn)/(mx+.02)
    grey=np.clip(1-sat/.16,0,1)*np.clip((l-.16)/.12,0,1)      # graue Äcker wärmer, weisse Folien gedämpft
    a=a*(1+grey*(np.array([1.12,1.0,.80],np.float32)-1))
    hi=np.clip((l-.58)/.3,0,1)*np.clip(1-sat/.2,0,1);a=a*(1-.22*hi)
    l=(a@np.array([.3,.59,.11],np.float32))[...,None]
    a=l+(a-l)*1.10
    a=np.clip(a,0,1)**(.80);a=a*np.array([1.03,1.0,.93],np.float32)
    return Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8))
def b64(b):return base64.b64encode(b).decode()
near=Image.open('near.png');mid=Image.open('mid.png');far=Image.open('far.png')
for n,i,q in(('nah',near,66),('mitte',mid,56),('fern',far,60)):
    grade(i).save(O+n+'.webp',quality=q,method=4)
dm=np.load('dmid.npy');df=np.load('dfar.npy')
# Gitter mit Knoten: mitte 211 x 211 (100 m), fern 257 x 257 (500 m)
def nodes(a,n):
    p=np.pad(a,((1,1),(1,1)),'edge');s=(a.shape[0])/(n-1);o=np.zeros((n,n),np.float32);h=max(1,int(s/2))
    for j in range(n):
        for i in range(n):
            y=int(j*s);x=int(i*s);o[j,i]=a[max(0,y-h):y+h,max(0,x-h):x+h].mean()
    return o
gm=nodes(dm,211);gf=nodes(df,257)
# Wasser aus dem Luftbild: glatte, blaugrüne Flächen auf Seehöhe
s=np.asarray(mid.resize((512,512),Image.BOX)).astype(np.float32);el=np.asarray(Image.fromarray(dm).resize((512,512),Image.BILINEAR))
g=np.asarray(mid.convert('L').resize((1536,1536),Image.BOX)).astype(np.float32).reshape(512,3,512,3).std(axis=(1,3))
w=((np.abs(el-429.3)<1.6)|(el<430.6))&(g<7)&((s[...,2]>s[...,0]+6)|(s.max(-1)<60))
w=Image.fromarray((w*255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MedianFilter(5))
wa=np.asarray(w)>127
# nur grosse zusammenhängende Flächen
from collections import deque
lab=np.zeros(wa.shape,bool);seen=np.zeros(wa.shape,bool)
for y in range(0,512):
    for x in range(0,512):
        if wa[y,x] and not seen[y,x]:
            q=deque([(y,x)]);seen[y,x]=1;c=[]
            while q:
                a,b=q.popleft();c.append((a,b))
                for i,j in((a+1,b),(a-1,b),(a,b+1),(a,b-1)):
                    if 0<=i<512 and 0<=j<512 and wa[i,j] and not seen[i,j]:seen[i,j]=1;q.append((i,j))
            if len(c)>900:
                for a,b in c:lab[a,b]=1
print('Wasser',lab.mean());Image.fromarray((lab*255).astype(np.uint8)).save('w.png')
# Wald und Baumreihen im nahen Bild: dunkel, grün oder braun, körnig
n=near.resize((2048,1024),Image.BOX);a=np.asarray(n).astype(np.float32)
L=a@np.array([.3,.59,.11],np.float32);sd=L.reshape(512,2,1024,2).std(axis=(1,3));m=a.reshape(512,2,1024,2,3).mean(axis=(1,3));l=L.reshape(512,2,1024,2).mean(axis=(1,3))
blur=lambda q,r:np.asarray(Image.fromarray(np.clip(q,0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32)
f=(blur(l,1.2)<74)&(blur(sd*10,1.6)>42)&(m[...,1]>=m[...,2]+4)
xx=-3000+(np.arange(1024)+.5)*9.375;zz=-2800+(np.arange(512)+.5)*9.375
f=np.asarray(Image.fromarray((f*255).astype(np.uint8)).filter(ImageFilter.MedianFilter(3)))>127
wl=np.asarray(Image.fromarray((lab*255).astype(np.uint8)))
iy=np.clip(((zz+10500)/21000*512).astype(int),0,511);ix=np.clip(((xx+9000)/21000*512).astype(int),0,511)
f&=~(wl[np.ix_(iy,ix)]>0)
Image.fromarray((f*255).astype(np.uint8)).save('f.png');print('Wald',f.mean())
print('Flugplatz Höhe',dm[(np.arange(840)*25-10500>-300)&(np.arange(840)*25-10500<300)][:,(np.arange(840)*25-9000>0)&(np.arange(840)*25-9000<2800)].mean())
i16=lambda g:b64(np.round((g-427.5)*4).astype('<i2').tobytes())
js='''// Erzeugt von src/werkzeug/landschaft.py. Höhen: AWS Terrain Tiles (Viertelmeter über 427,5 m ü. M.), Wasser und Wald aus dem
// Luftbild SWISSIMAGE (© swisstopo). Mitte 211 × 211 Knoten zu 100 m, fern 257 × 257 zu 500 m.
const LAND = { mid: { x: -9000, z: -10500, s: 100, n: 211, h: '%s' }, far: { x: -62500, z: -64000, s: 500, n: 257, h: '%s' },
  water: '%s', wood: '%s' };
'''%(i16(gm),i16(gf),b64(np.packbits(lab).tobytes()),b64(np.packbits(f).tobytes()))
open(O+'src/js/15-landschaft.js','w').write(js);print(len(js))
# Wasser im fernen Bild (250 m): glatte Flächen in den Höhen
fs2=np.asarray(far.resize((512,512),Image.BOX)).astype(np.float32);e=df[:1280,:1280];ei=np.asarray(Image.fromarray(e).resize((512,512),Image.BILINEAR))
mx=np.asarray(Image.fromarray(e).filter(ImageFilter.MaxFilter(5)).resize((512,512)));mn=np.asarray(Image.fromarray(e).filter(ImageFilter.MinFilter(5)).resize((512,512)))
wf=(mx-mn<1.2)&(fs2[...,2]>fs2[...,0]+4)
wf=np.asarray(Image.fromarray((wf*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MedianFilter(3)))>127
print('Seen fern',wf.mean());Image.fromarray((wf*255).astype(np.uint8)).save('wf.png')
js=js.replace("' };\n","', waterFar: '"+b64(np.packbits(wf).tobytes())+"' };\n");open(O+'src/js/15-landschaft.js','w').write(js)
