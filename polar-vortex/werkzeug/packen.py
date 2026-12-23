# Rechnet aus den geladenen ERA5-Feldern die Dateien ../daten/w<jahr>.js (Volumen, Winde, Boden) und ../daten/reihen.js (Zeitreihen, 40 Erwärmungen).
# Aufruf: python3 packen.py 2018 2020 2019 2021 reihen   (vorher lade.py, klima.py, boden.py, ereignisse.py)
import base64,datetime as D,json,os,sys,zlib
import numpy as np
from scipy.ndimage import map_coordinates,gaussian_filter
W='/tmp/w/'; OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','daten')
SEL=[1,2,3,5,7,10,20,30,50,70,100,150,200,250,300,400,500,700,850,1000]; START={2018:(2018,1,20),2020:(2020,1,10),2019:(2018,12,15),2021:(2020,12,20)}; ND=65
G,RA,OM,D2=9.80665,6.371e6,7.2921e-5,np.pi/180; HS=np.arange(12,49,3.)            # Höhen der Schichten in km
la1=90-np.arange(91.)
def ld(v,d): return np.load(f'{W}{v}_{d:%Y%m%d}.npy')
# Gitter: Azimutalprojektion mit gleichen Abständen um den Pol, Rand 72° vom Pol. x = Länge 0°, y = Länge 90° Ost
def gitter(n): s=(np.arange(n)+.5)/n*2-1; X,Y=np.meshgrid(s*72,s*72); r=np.hypot(X,Y); return 90-r,np.degrees(np.arctan2(Y,X))%360
def auf(f,LA,LO):      # f (…,91,360), 1°
    g=np.concatenate([f,f[...,:2]],-1); c=[np.clip(90-LA,0,90),LO]; return np.stack([map_coordinates(x,c,order=1,mode='nearest') for x in g.reshape(-1,91,362)]).reshape(f.shape[:-2]+LA.shape)
def auf15(f,LA,LO):    # f (…,240,121), Länge × Breite von −90
    g=np.concatenate([f,f[...,:2,:]],-2); c=[LO/1.5,np.clip((LA+90)/1.5,0,120)]; return np.stack([map_coordinates(x,c,order=1,mode='nearest') for x in g.reshape(-1,242,121)]).reshape(f.shape[:-2]+LA.shape)
def tag(d):
    z,t,pv=(ld(k,d)[...,:360].astype('f8') for k in ('z','t','pv')); H=z/G/1000; th=t*(1000/np.array(SEL,float))[:,None,None]**.2857; lait=pv*1e6*(th/420)**-4.5
    q=np.empty((len(HS),91,360)); T=np.empty_like(q)
    for i,h in enumerate(HS):
        k=np.clip((H>h).sum(0)-1,0,len(SEL)-2); g=lambda a,j:np.take_along_axis(a,j[None],0)[0]; u=np.clip((h-g(H,k+1))/(g(H,k)-g(H,k+1)),0,1.); q[i]=g(lait,k+1)*(1-u)+g(lait,k)*u; T[i]=g(t,k+1)*(1-u)+g(t,k)*u
    return z,t,q,T
def geo(z):            # geostrophischer Wind (m/s) aus Geopotential (91,360), nördlich von 15° N
    f=2*OM*np.sin(np.maximum(la1,12)*D2)[:,None]; c=np.maximum(np.cos(la1*D2),.02)[:,None]; zz=gaussian_filter(z,(1,1),mode=('nearest','wrap')); u=np.gradient(zz,D2,axis=0)/(f*RA); v=(np.roll(zz,-1,1)-np.roll(zz,1,1))/(2*D2*RA*c*f); return u,v
def kart(u,v,LO): c,s=np.cos(LO*D2),np.sin(LO*D2); return -u*s-v*c,u*c-v*s      # Ost/Nord → x/y des Polgitters
def dreh(a,b):         # Drehung (Grad, nach Osten positiv), mit der Tag a am besten auf Tag b passt; Felder (91,360) zwischen 45 und 85 Nord
    m=(la1>=45)&(la1<=85); w=np.cos(la1[m]*D2)[:,None]; A,B=np.fft.rfft((a[m]-a[m].mean(1,keepdims=True))),np.fft.rfft((b[m]-b[m].mean(1,keepdims=True))); c=np.fft.irfft((np.conj(A)*B*w).sum(0),360); s=np.arange(-60,61); return int(s[np.argmax(c[s%360]*np.exp(-(s/60)**2))])
def pack(a,lo,st):
    q=np.clip(np.round((a-lo)/st),0,255).astype(np.int32); d=q.copy(); d[...,1:]-=q[...,:-1]; return (d&255).astype(np.uint8).tobytes(),list(a.shape),lo,st
def schreib(name,meta,F):
    f=[];b=b''
    for k,(a,lo,st) in F.items(): x,sh,_,_=pack(np.asarray(a),lo,st); f.append([k,sh,lo,st]); b+=x
    meta['f']=f; c=zlib.compressobj(9,8,-15); s=base64.b64encode(c.compress(b)+c.flush()).decode(); p=os.path.join(OUT,name+'.js'); open(p,'w').write(f'PVX({json.dumps(name)},{json.dumps(meta,separators=(",",":"))},"{s}");\n'); print(name,len(b),os.path.getsize(p),flush=True)
def rand():            # Randwert je Schicht: skalierte Wirbelstärke bei der flächengleichen Breite 62° N, Mittel über 12 Tage im Januar von vier Wintern
    p=W+'rand.npy'
    if os.path.exists(p): return np.load(p)
    w=np.cos(la1*D2)[:,None]*np.ones(360); fr=(1-np.sin(62*D2)); R=[]
    for y in (2018,2020,2019,2021):
        for t in (3,10,17):
            q=tag(D.datetime(y-1 if y in(2019,2021) else y,12 if y in(2019,2021) else 1,t))[2]
            for_=[]
            for x in q: o=np.argsort(-x.ravel()); c=np.cumsum(w.ravel()[o])/(w.sum()/(1-0)) ; for_.append(x.ravel()[o][np.searchsorted(c,fr)])
            R.append(for_)
    r=np.mean(R,0); np.save(p,r); return r
def winter(y):
    d0=D.datetime(*START[y]); LA,LO=gitter(72); LB,LC=gitter(48); LD_,LE=gitter(36); b=np.load(W+'boden.npz'); kt=np.load(W+'kt.npz'); R=rand(); i0=(d0-D.datetime(y-1,12,1)).days
    Q,TT,ZZ,U1,V1,DR=[],[],[],[],[],[]; alt=None; ZL=[500,250,100,30,10,3]
    for i in range(ND):
        z,t,q,T=tag(d0+D.timedelta(i)); q=q/R[:,None,None]; DR.append([0]*len(HS) if alt is None else [dreh(alt[k],q[k]) for k in range(len(HS))]); alt=q; Q.append(gaussian_filter(np.stack([gaussian_filter(x,s) for x,s in zip(auf(q,LA,LO),np.linspace(.7,1.35,13))]),(.5,0,0))); TT.append(auf(T,LD_,LE)); ZZ.append(auf(np.stack([gaussian_filter(z[SEL.index(p)],(1,1),mode=('nearest','wrap'))/G for p in ZL]),LB,LC))
        u,v=geo(z[SEL.index(10)]); u,v=(auf(a,LB,LC) for a in (u,v)); u,v=kart(u,v,LC); U1.append(u);V1.append(v)
    Q=np.clip(np.array(Q),.4,2.6); TT=np.array(TT)-273.15; ZZ=np.array(ZZ); zlo=[float(np.floor(ZZ[:,k].min()/10)*10) for k in range(6)]; zst=[float(np.ceil((ZZ[:,k].max()-zlo[k])/250)) for k in range(6)]
    tg=lambda k:b[f'{k}{y}'].reshape((-1,4)+b[f'{k}{y}'].shape[1:]).mean(1)[i0:i0+ND]; doy=[(d0+D.timedelta(i)).timetuple().tm_yday-1 for i in range(ND)]
    an=auf15(tg('t2')-kt['t2'].mean(0)[doy],LA,LO); ms=auf15(tg('msl')/100,LB,LC); u2,v2=kart(auf15(tg('u25')[:,1],LB,LC),auf15(tg('v25')[:,1],LB,LC),LC)
    F=dict(q=(Q,.4,.03),t=(TT,-100,1),u10=(np.array(U1),-150,1.5),v10=(np.array(V1),-150,1.5),u25=(u2,-120,1.5),v25=(v2,-120,1.5),an=(an,-32,.5),ms=(ms,930,.6))
    for k,p in enumerate(ZL): F[f'z{p}']=(ZZ[:,k],zlo[k],zst[k])
    schreib(f'w{y}',dict(d0=d0.strftime('%Y-%m-%d'),n=ND,hs=HS.tolist(),dr=DR[1:]),F); print('  Q>1 Anteil',[(i,round(float((Q[i,6]>1).mean()),3)) for i in range(0,ND,8)],'T',TT.min(),TT.max(),'an',an.min(),an.max(),'u10',np.abs(U1).max())
CT=dict(osl=(59.9,10.8),hel=(60.3,25),lhr=(51.5,-.5),ber=(52.4,13.5),zrh=(47.5,8.6),mad=(40.5,-3.6),jfk=(40.6,-73.8))
def ort(f,a,o):
    x=(o%360)/1.5;j_=(a+90)/1.5;i=int(x);j=int(j_);u=x-i;v=j_-j;i1=(i+1)%240; return (f[...,i,j]*(1-u)+f[...,i1,j]*u)*(1-v)+(f[...,i,j+1]*(1-u)+f[...,i1,j+1]*u)*v
def gc(A,B,n):
    p=lambda a,o:np.array([np.cos(a*D2)*np.cos(o*D2),np.cos(a*D2)*np.sin(o*D2),np.sin(a*D2)]); a,c=p(*A),p(*B); w=np.arccos(a@c); s=np.linspace(0,1,n+1); X=(np.sin((1-s)*w)[:,None]*a+np.sin(s*w)[:,None]*c)/np.sin(w); return np.degrees(np.arcsin(X[:,2])),np.degrees(np.arctan2(X[:,1],X[:,0])),w*RA
def flug(u,v,t,A,B):   # Flugzeit (min) auf dem Grosskreis, 250 hPa (FL 340), Mach 0.78, Wind des Tages
    a,o,L=gc(A,B,60); am,om=(a[1:]+a[:-1])/2,(o[1:]+o[:-1])/2; dx=np.radians(o[1:]-o[:-1])*np.cos(am*D2); dy=np.radians(a[1:]-a[:-1]); h=np.hypot(dx,dy); ex,ey=dx/h,dy/h; m=0
    for i in range(60): U,VV,TK=(ort(f,am[i],om[i]) for f in (u,v,t)); al=U*ex[i]+VV*ey[i]; q=-U*ey[i]+VV*ex[i]; tas=.78*np.sqrt(1.4*287.05*TK); m=m+(L/60)/(np.sqrt(tas**2-q**2)+al)
    return m/60
def reihen():
    b=np.load(W+'boden.npz'); kt=np.load(W+'kt.npz'); o=dict(lv=SEL,w={}); wc=np.cos(la1*D2); cap=la1>=65; band=(la1>=45)&(la1<=75)
    for y in (2018,2020,2019,2021):
        d0=D.datetime(y-1,12,1); n=(D.datetime(y,4,1)-d0).days; U=[];T=[];Q=[];mx=[]
        for i in range(n):
            d=d0+D.timedelta(i); u,t,z=ld('u',d),ld('t',d),ld('z',d); U.append(u[:,30,360]); T.append((t[5,cap,360]*wc[cap]).sum()/wc[cap].sum()-273.15); mx.append(t[5,:31,:360].max()-273.15); x=t[10,:,:360]; v=geo(z[10,:,:360].astype('f8'))[1]; hf=((v-v.mean(1,keepdims=True))*(x-x.mean(1,keepdims=True))).mean(1); Q.append((hf[band]*wc[band]).sum()/wc[band].sum())
        r=lambda a,k=0:[round(float(x),k) if k else int(round(float(x))) for x in a]; tg=lambda k:b[f'{k}{y}'].reshape((n,4)+b[f'{k}{y}'].shape[1:]).mean(1); doy=[(d0+D.timedelta(i)).timetuple().tm_yday-1 for i in range(n)]
        t2,ms,u1,v1=tg('t2')-273.15,tg('msl')/100,tg('u10'),tg('v10'); kl=kt['t2'].mean(0)[doy]-273.15; c={}
        for k,p in CT.items(): c[k]=dict(t=r(ort(t2,*p),1),n=r(ort(kl,*p),1),p=r(ort(ms,*p)),u=r(ort(u1,*p),1),v=r(ort(v1,*p),1))
        u,v,t=(tg(k)[:,1] for k in ('u25','v25','t25')); L,J=CT['lhr'],CT['jfk']; w_=dict(d0=d0.strftime('%Y-%m-%d'),n=n,U=[r(np.array(U)[:,k]) for k in range(20)],T=r(T),mx=r(mx),hf=r(Q,1),c=c,west=r(flug(u,v,t,L,J)),east=r(flug(u,v,t,J,L)))
        if y in (2018,2020,2019,2021): o['w'][str(y)]=w_
        U=np.array(U); print(y,'U10 min',U[:,5].min(),'max',U[:,5].max(),'T',min(T),max(T),'HF max',max(Q),'west',min(w_['west']),max(w_['west']),'east',min(w_['east']),max(w_['east']))
    k=np.load(W+'klima.npy'); gl=lambda x:[round(float(v),1) for v in np.convolve(np.pad(x,2,mode='edge'),[1/9,2/9,3/9,2/9,1/9],'valid')]        # Normalwerte alle 5 Tage, über etwa 20 Tage geglättet
    o['kU']=dict(m=gl(k[0,:,:,5].mean(0)),lo=gl(np.percentile(k[0,:,:,5],10,0)),hi=gl(np.percentile(k[0,:,:,5],90,0))); o['kT']=gl(k[1,:,:,5].mean(0)-273.15)
    e=json.load(open(W+'ereignisse.json')); o['ev']=e; p=os.path.join(OUT,'reihen.js'); open(p,'w').write('PVR('+json.dumps(o,separators=(',',':'))+');\n'); print('reihen',os.path.getsize(p),o['kU'],o['kT'])
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True)
    for a in sys.argv[1:]: reihen() if a=='reihen' else winter(int(a))
