import numpy as np
from pyproj import Transformer
import shapely
TR=Transformer.from_crs(4326,32630,always_xy=True)
A=np.array(TR.transform(0.0457334,51.5055242)); B=np.array(TR.transform(0.0649822,51.5049209))
D=(B-A); LEN=float(np.hypot(*D)); D=D/LEN; R=np.array([D[1],-D[0]])   # rechts von 09 = Sueden
SHIFT=(LEN-1319)/2                                                     # Schwellen genau 1319 m auseinander
def loc(lon,lat):
    e,n=TR.transform(lon,lat); e=np.asarray(e)-A[0]; n=np.asarray(n)-A[1]
    return e*D[0]+n*D[1]-SHIFT, e*R[0]+n*R[1]
def utm(x,z): x=np.asarray(x)+SHIFT; return A[0]+x*D[0]+z*R[0], A[1]+x*D[1]+z*R[1]
def tl(g): return shapely.transform(g,lambda c: np.column_stack(loc(c[:,0],c[:,1])))
