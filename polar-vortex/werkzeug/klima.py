# Klima bei 10 hPa: Wind 60 N und Polkappe je 5 Tage, 20 Winter 2001-2020
import urllib.request,datetime as D,time,numpy as np
from numcodecs import Blosc,blosc
from concurrent.futures import ThreadPoolExecutor
blosc.use_threads=False
from lade import B,L
w=np.cos(np.radians(90-np.arange(101)*.25))
def f(a):
    v,d=a;i=int((d-D.datetime(1900,1,1)).total_seconds()//3600)
    for k in range(6):
        try: raw=urllib.request.urlopen(B+f'{L[v]}/{i}.0.0.0',timeout=120).read();break
        except Exception: time.sleep(2**k)
    x=np.frombuffer(Blosc().decode(raw),'<f4').reshape(37,721,1440)
    return x[:,120].mean(1) if v=='u' else (x[:,:101].mean(2)*w).sum(1)/w.sum()
J=[(v,D.datetime(y-1,12,5)+D.timedelta(5*k)) for v in ('u','t') for y in range(2001,2021) for k in range(24)]
with ThreadPoolExecutor(8) as p: r=np.array(list(p.map(f,J))).reshape(2,20,24,37)
np.save('/tmp/w/klima.npy',r); print('ok')
