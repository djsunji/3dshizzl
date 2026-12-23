# WB2 64x32: Tagesmittel t2m, msl (NH), Polkappen-Geopotential 65-90N je Fläche, Tagesmittel ab 1959-01-02
import numpy as np,urllib.request,time
from numcodecs import Blosc,blosc
from concurrent.futures import ThreadPoolExecutor
blosc.use_threads=False
B='https://storage.googleapis.com/weatherbench2/datasets/era5/1959-2022-6h-64x32_equiangular_conservative.zarr/'
def get(u):
    for k in range(6):
        try: return Blosc().decode(urllib.request.urlopen(B+u,timeout=120).read())
        except Exception as e:
            if k==5: raise
            time.sleep(2**k)
lat=np.frombuffer(get('latitude/0'),'<f8'); lon=np.frombuffer(get('longitude/0'),'<f8'); print(lat,lon[:3])
try: t0=np.frombuffer(get('time/0'),'<i8'); print('Zeit',t0[:3]); print(__import__('json').loads(urllib.request.urlopen(B+'time/.zattrs').read()))
except Exception as e: print(e)
n=92044; nd=n//4; jc=lat>62; w=np.cos(np.radians(lat[jc])); 
def one(a):
    v,c=a
    if v=='geopotential':
        x=np.frombuffer(get(f'{v}/{c}.0.0.0'),'<f4').reshape(100,13,64,32)[:,:,:,jc].mean(2)@w/w.sum()
    else: x=np.frombuffer(get(f'{v}/{c}.0.0'),'<f4').reshape(100,64,32)
    return x[:100-100%4].reshape(25,4,*x.shape[1:]).mean(1)
o={}
with ThreadPoolExecutor(8) as ex:
    for v in ['2m_temperature','mean_sea_level_pressure','geopotential']:
        t=time.time(); o[v]=np.concatenate(list(ex.map(one,[(v,c) for c in range(921)])))[:nd]; print(v,o[v].shape,time.time()-t,flush=True)
np.savez('/tmp/w/compo.npz',lat=lat,lon=lon,t2=o['2m_temperature'],msl=o['mean_sea_level_pressure'],zc=o['geopotential'])
