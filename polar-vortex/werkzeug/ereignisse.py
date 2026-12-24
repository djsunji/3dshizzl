# Was nach den grossen Erwärmungen 1960–2021 am Boden geschah: Anomalien (Trend und Jahresgang abgezogen) aus ERA5 auf 5,6°.
# Daten der Erwärmungen: NOAA CSL SSW Compendium, Spalte ERA5. compo.py lädt die Tagesmittel.
import numpy as np,datetime as D,json
d=np.load('/tmp/w/compo.npz'); lat,lon=d['lat'],d['lon']; t2,msl,zc=d['t2'],d['msl'],d['zc']; n=len(t2); D0=D.date(1959,1,1); dates=[D0+D.timedelta(i) for i in range(n)]
SSW='1960-01-17 1963-01-27 1965-12-16 1966-02-22 1968-01-07 1968-11-28 1969-03-13 1970-01-02 1971-01-18 1971-03-20 1973-01-31 1977-01-09 1979-02-22 1980-02-29 1981-03-04 1981-12-04 1984-02-24 1985-01-01 1987-01-23 1987-12-08 1988-03-14 1989-02-21 1998-12-15 1999-02-26 2000-03-20 2001-02-11 2001-12-30 2002-02-17 2003-01-18 2004-01-05 2006-01-21 2007-02-24 2008-02-22 2009-01-24 2010-02-09 2010-03-24 2013-01-06 2018-02-12 2019-01-01 2021-01-05'.split()
I=[(D.date.fromisoformat(s)-D0).days for s in SSW]; doy=np.array([x.timetuple().tm_yday for x in dates]); t=np.arange(n)/365.25; ph=doy/365.25*2*np.pi; A=np.stack([np.ones(n),t-t.mean()]+[f(k*ph) for k in (1,2,3,4) for f in (np.sin,np.cos)],1)
def an(x): x=x.reshape(n,-1).astype('f8'); c,*_=np.linalg.lstsq(A,x,rcond=None); return x-A@c
rz=an(zc); sg=np.stack([np.sqrt((rz[np.minimum(np.abs(doy-k),366-np.abs(doy-k))<=15]**2).mean(0)) for k in range(1,367)]); P=rz/sg[doy-1]
M=np.stack([P[i-20:i+61] for i in I]).mean(0); rt=an(t2).reshape(n,64,32); w=np.cos(np.radians(lat)); lo=(lon+180)%360-180
def box(a,b,c,e): i=(lo>=a)&(lo<=b); j=(lat>=c)&(lat<=e); return (rt[:,i][:,:,j]*w[j]).sum((1,2))/(i.sum()*w[j].sum())
s=box(5,40,52,66); E=[round(float(s[i+8:i+53].mean()),1) for i in I]; r=np.convolve(s,np.ones(45)/45,'valid'); win=np.array([x.month in (12,1,2,3) for x in dates])[:len(r)]; ao=[float(P[i+8:i+53,12].mean()) for i in I]
q=np.array([rt[i+8:i+53].mean(0) for i in I]).mean(0)       # mittlere Karte
o=dict(d=SSW,e=E,cold=sum(x<0 for x in E),base=round(float((r[win]<0).mean()),2),mean=round(float(np.mean(E)),2),ao=sum(x>0 for x in ao),lv=[50,100,150,200,250,300,400,500,600,700,850,925,1000],M=[[round(float(x),2) for x in M[:,k]] for k in range(13)],map=[[round(float(q[i,j]),2) for i in range(64)] for j in range(31,18,-1)],mlat=[round(float(lat[j]),2) for j in range(31,18,-1)])
json.dump(o,open('/tmp/w/ereignisse.json','w')); print({k:o[k] for k in ('cold','base','mean','ao')},E); print(M[::10,[0,3,7,12]].round(2))
