# Normalwerte 1990-2019 von Temperatur (2 m) und Luftdruck je Kalendertag und 6 Stunden
import numpy as np
from concurrent.futures import ThreadPoolExecutor
from boden import get,K
def f(a): v,c=a; return np.frombuffer(get(K+f'{v}/0.{c}.0.0'),'<f4').reshape(4,30,240,121)
o={}
for v,s in (('2m_temperature','t2'),('mean_sea_level_pressure','msl')):
    with ThreadPoolExecutor(6) as ex: o[s]=np.concatenate(list(ex.map(f,[(v,c) for c in range(13)])),1)[:,:366]
np.savez('/tmp/w/kt.npz',**o); print(o['t2'].shape)
