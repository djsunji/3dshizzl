import numpy as np,rasterio,os
from rasterio.windows import from_bounds
from rasterio.enums import Resampling
from PIL import Image
from geo import *
os.environ['GDAL_DISABLE_READDIR_ON_OPEN']='EMPTY_DIR'
B='/vsicurl/https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/30/U/'
d='2026/5/S2C_30U%s_20260525_0_L2A'
def mosaic(e0,n0,e1,n1,res):
    W,H=int((e1-e0)/res),int((n1-n0)/res); o=np.zeros((H,W,3),np.uint8)
    for t in('XB','YB','XC','YC'):
        try:
            with rasterio.open(B+t+'/'+d%t+'/TCI.tif') as r:
                b=r.bounds; a=max(e0,b.left),max(n0,b.bottom),min(e1,b.right),min(n1,b.top)
                if a[0]>=a[2] or a[1]>=a[3]: continue
                w,h=round((a[2]-a[0])/res),round((a[3]-a[1])/res)
                q=r.read(window=from_bounds(*a,r.transform),out_shape=(3,h,w),resampling=Resampling.average).transpose(1,2,0)
                x,y=round((a[0]-e0)/res),round((e1*0+n1-a[3])/res); s=o[y:y+h,x:x+w]; q=q[:s.shape[0],:s.shape[1]]; m=(q.sum(2)>0)&(s.sum(2)==0); s[m]=q[m]; print(t,w,h)
        except Exception as ex: print(t,str(ex)[:100])
    return o
def warp(src,e0,n1,res,x0,x1,z0,z1,W,H):
    from scipy.ndimage import map_coordinates
    X=(np.arange(W)+.5)/W*(x1-x0)+x0; Z=(np.arange(H)+.5)/H*(z1-z0)+z0; X,Z=np.meshgrid(X,Z); E,N=utm(X,Z)
    c=[(n1-N)/res-.5,(E-e0)/res-.5]; return np.stack([map_coordinates(src[...,k],c,order=1,mode='nearest') for k in range(3)],2)
e,n=A
S=mosaic(e-34000,n-34000,e+36000,n+34000,30); far=warp(S,e-34000,n+34000,30,-32000,32000,-32000,32000,2048,2048)
Image.fromarray(far).save('out/far_raw.png')
S=mosaic(e-11000,n-6000,e+11000,n+6000,10); mid=warp(S,e-11000,n+6000,10,-10000,10000,-5000,5000,2000,1000)
Image.fromarray(mid).save('out/mid_raw.png')
