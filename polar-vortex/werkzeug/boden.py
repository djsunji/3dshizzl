# Boden und Jetstream der vier Winter aus WeatherBench 2 (ERA5, 1,5 Grad). Die Zeitachse beginnt am 2. Januar 1959.
import numpy as np,urllib.request,datetime as D,time
from numcodecs import Blosc,blosc
from concurrent.futures import ThreadPoolExecutor
blosc.use_threads=False
W='https://storage.googleapis.com/weatherbench2/datasets/'; B=W+'era5/1959-2022-6h-240x121_equiangular_with_poles_conservative.zarr/'; K=W+'era5-hourly-climatology/1990-2019_6h_240x121_equiangular_with_poles_conservative.zarr/'
def get(u):
    for k in range(6):
        try: return Blosc().decode(urllib.request.urlopen(u,timeout=120).read())
        except Exception as e:
            if k==5: raise
            time.sleep(2**k)
if __name__=='__main__':
    T0=D.datetime(1959,1,2); o={}
    PL=[50,100,150,200,250,300,400,500,600,700,850,925,1000]
    for y in (2018,2020,2019,2021):
        a=int((D.datetime(y-1,12,1)-T0).days*4); b=int((D.datetime(y,4,1)-T0).days*4); cs=range(a//8,(b-1)//8+1)
        for v,s in (('2m_temperature','t2'),('mean_sea_level_pressure','msl'),('10m_u_component_of_wind','u10'),('10m_v_component_of_wind','v10'),('total_precipitation_6hr','pr')):
            with ThreadPoolExecutor(12) as ex: x=np.concatenate(list(ex.map(lambda c:np.frombuffer(get(B+f'{v}/{c}.0.0'),'<f4').reshape(8,240,121),cs)))
            o[f'{s}{y}']=x[a-cs[0]*8:b-cs[0]*8]
        for v,s in (('u_component_of_wind','u'),('v_component_of_wind','v'),('temperature','t')):
            with ThreadPoolExecutor(12) as ex: x=np.concatenate(list(ex.map(lambda c:np.frombuffer(get(B+f'{v}/{c}.0.0.0'),'<f4').reshape(8,13,240,121)[:,[3,4]].copy(),cs)))
            o[f'{s}25{y}']=x[a-cs[0]*8:b-cs[0]*8]          # 200, 250 hPa
        print(y,o[f't2{y}'].shape,flush=True)
    np.savez('/tmp/w/boden.npz',**o)
