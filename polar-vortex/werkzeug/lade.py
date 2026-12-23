# lädt z, t, u, pv (00 UTC) je Tag, Nordhalbkugel, 1° (Mittel 0.25°), ausgewählte Flächen
import urllib.request,datetime as D,os,sys,time
import numpy as np
from numcodecs import Blosc, blosc
from concurrent.futures import ThreadPoolExecutor
blosc.use_threads=False
B='https://storage.googleapis.com/gcp-public-data-arco-era5/ar/full_37-1h-0p25deg-chunk-1.zarr-v3/'
LV=[1,2,3,5,7,10,20,30,50,70,100,125,150,175,200,225,250,300,350,400,450,500,550,600,650,700,750,775,800,825,850,875,900,925,950,975,1000]
SEL=[1,2,3,5,7,10,20,30,50,70,100,150,200,250,300,400,500,700,850,1000]; IX=[LV.index(x) for x in SEL]
L=dict(z='geopotential',t='temperature',u='u_component_of_wind',pv='potential_vorticity')
def eins(a):
    v,d=a; p=f'/tmp/w/{v}_{d:%Y%m%d}.npy'
    if os.path.exists(p): return
    i=int((d-D.datetime(1900,1,1)).total_seconds()//3600)
    for k in range(6):
        try: raw=urllib.request.urlopen(B+f'{L[v]}/{i}.0.0.0',timeout=120).read(); break
        except Exception as e:
            if k==5: print('FEHLER',a,e,flush=True); return
            time.sleep(2**k)
    a4=np.frombuffer(Blosc().decode(raw),'<f4').reshape(37,721,1440)[IX][:, :362]   # 90N..-0.25
    zm=a4.mean(2)[:, ::4]                                    # Zonalmittel je 1°
    x=np.concatenate([a4[:,:,-2:],a4,a4[:,:,:2]],2); s=x[:,:,2:-2:4]*.25+(x[:,:,1:-3:4]+x[:,:,3:-1:4])*.25+(x[:,:,0:-4:4]+x[:,:,4::4])*.125   # über 1° Länge glatt
    y=s[:, ::4].copy(); y[:,1:90]=s[:,4:360:4]*.5+(s[:,3:359:4]+s[:,5:361:4])*.25
    np.save(p,np.concatenate([y,zm[:,:,None]],2).astype('f4'))   # (20,91,361): letzte Spalte Zonalmittel
if __name__=='__main__':
    J=[]
    for y in map(int,sys.argv[1:]):
        d=D.datetime(y-1,12,1)
        while d<D.datetime(y,4,1): J+=[(v,d) for v in L]; d+=D.timedelta(1)
    t=time.time()
    with ThreadPoolExecutor(10) as p:
        for n,_ in enumerate(p.map(eins,J)):
            if n%100==0: print(n,len(J),round(time.time()-t),flush=True)
    print('fertig',time.time()-t)
