/* ---- wings (realism pass): gull wing with raked tip, flap track fairings that follow the flaps, static dischargers ---- */
// thin rod that bleeds static charge off a trailing edge; parent may be the pivot of a control surface
const wick=(p,parent,len=0.26)=>{const m=cyl(p,p.clone().add(V(-len,-0.012,0)),0.006,M.wick,5,0.003);m.castShadow=false;if(parent){m.position.sub(parent.position);parent.add(m);}else G.skin.add(m);return m;};
const WSEG=[[0,2.0,0,1],[2.0,4.95,0.13,0.72],[4.95,5.55,0,0.72],[5.55,15.6,0.13,0.72],[15.6,16.2,0.13,1],[16.2,17.56,0,1]];
for(const sd of [1,-1]){const S=W[sd];
 for(const g of WSEG)add(G.skin,surfGeo(S,g[0],g[1],g[2],g[3],{n:24,step:0.5}),M.wing,'fluegel',{recv:true,ud:{skin:1}});
 const s0=surfs.length;
 // control surfaces
 const CS=[['flap','flap',2.05,5.45,0.72,1],['flap','flap',5.6,11.92,0.72,1],['ail','ail',12.0,15.55,0.72,1],['slat','slat',2.05,4.92,0,0.13],['slat','slat',5.58,9.1,0,0.13],['slat','slat',9.14,12.66,0,0.13],['slat','slat',12.7,16.17,0,0.13]];
 for(const c of CS){const geo=surfGeo(S,c[2],c[3],c[4],c[5],{n:c[1]==='slat'?14:12,step:0.5});
  let h0,h1;const q0=S.pl(c[2]),q1=S.pl(c[3]);
  if(c[1]==='flap'){h0=wm(S,c[2],0.70).add(V(0,-0.25*q0.c,0));h1=wm(S,c[3],0.70).add(V(0,-0.25*q1.c,0));}
  else if(c[1]==='slat'){h0=wm(S,c[2],0.32).add(V(0,-0.30*q0.c,0));h1=wm(S,c[3],0.32).add(V(0,-0.30*q1.c,0));}
  else{h0=wm(S,c[2],c[4]);h1=wm(S,c[3],c[4]);}
  addSurf(geo,h0,h1,c[1],sd,c[1]==='slat'?M.le:M.wing,c[0]);}
 // flap track fairings (canoes) under the wing: the front part is fixed, the rear part rides on the flap. Positions approximated
 for(const [ss,fi] of [[4.5,0],[7.7,1],[10.9,1]]){const q=S.pl(ss),xTE=q.xle+q.c,x0=xTE-2.0,x1=xTE+0.8,xs=q.xle+0.715*q.c,us=(xs-x0)/(x1-x0);
  const low=X=>{const f=(X-q.xle)/q.c;return f<=0.985?S.pt(ss,f,0).y:S.pt(ss,0.985,0).y-(X-(q.xle+0.985*q.c))*0.05;};
  const sec=u=>{const X=lerp(x0,x1,u),b=Math.pow(Math.sin(Math.PI*Math.pow(u,0.62)),0.75);return{x:OX-X,y:low(X)+0.02,z:sd*ss,w:0.012+0.18*b,up:0.03,dn:0.012+0.36*b};};
  add(G.skin,podG(14,14,u=>sec(u*us)),M.wing,'fluegel',{ud:{skin:1}});
  const fl=surfs[s0+fi],g=podG(12,14,u=>sec(us+u*(1-us)));g.translate(-fl.piv.position.x,-fl.piv.position.y,-fl.piv.position.z);const me=new T.Mesh(g,M.wing);me.castShadow=true;fl.piv.add(me);tag(me,'flap',{skin:1});}
 // static dischargers on aileron and wingtip
 {const ai=surfs[s0+2];for(const ss of [12.6,13.6,14.6,15.4])wick(wm(S,ss,0.995),ai.piv);for(const ss of [16.2,16.8,17.3])wick(wm(S,ss,0.99));}
 // spoilers
 const SPL=[[2.15,3.45,'gs'],[3.5,4.85,'gs'],[5.65,7.35,'mfs'],[7.4,9.1,'mfs'],[9.15,10.9,'mfs']];
 for(const s of SPL){const rings=[];for(const ss of [s[0],(s[0]+s[1])/2,s[1]]){const fd=fdist(0.6,0.715,6);const up=fd.map(f=>S.pt(ss,f,1).add(V(0,0.012,0)));const lo=fd.slice().reverse().map(f=>S.pt(ss,f,1).add(V(0,-0.02,0)));rings.push(up.concat(lo));}
  const geo=loft(rings,{capStart:true,capEnd:true});addSurf(geo,S.pt(s[0],0.6,1),S.pt(s[1],0.6,1),s[2],sd,M.wing,s[2]);}
 // wingtip light housings & lights
 const tip=S.pt(17.3,0.03,1).add(S.pt(17.3,0.03,0)).multiplyScalar(0.5);
 const hous=new T.Mesh(new T.SphereGeometry(0.06,16,10),mat(sd<0?'#ff3b30':'#30d158',{emissive:col(sd<0?'#ff3b30':'#30d158'),emissiveIntensity:0.6,roughness:0.2}));hous.scale.set(2.4,0.7,1);hous.position.copy(tip).add(V(0.03,0,sd*0.02));G.lights.add(hous);tag(hous,sd<0?'navL':'navR');
 glow(tip.clone().add(V(0.1,0,sd*0.1)),sd<0?0xff3b30:0x30d158,1.4,'nav');glow(tip.clone().add(V(-0.25,0.02,sd*0.12)),0xffffff,0,'strobe');
 // landing light in wing root LE
 const ll=wm(S,2.3,0.02);const lm=new T.Mesh(new T.SphereGeometry(0.11,14,10),mat('#f8f4e6',{emissive:col('#fff6d8'),emissiveIntensity:0.3,roughness:0.1}));lm.position.copy(ll);G.lights.add(lm);tag(lm,'landl');
 glow(ll.clone().add(V(0.15,0,0)),0xfff4d6,1.8,'land');beam(ll.clone(),V(1,-0.12,sd*0.05).normalize(),26,4,'land');
 // wing inspection light on fuselage side
 const ifr=surfFrame(12.9,tAtY(12.9,3.55,sd),0.01);const im=new T.Mesh(new T.SphereGeometry(0.05,10,8),mat('#f8f4e6',{emissive:col('#ffffff'),emissiveIntensity:0.2}));im.position.copy(ifr.p);G.lights.add(im);tag(im,'insp');glow(ifr.p.clone().addScaledVector(ifr.n,0.08),0xffffff,0.8,'insp');
}
