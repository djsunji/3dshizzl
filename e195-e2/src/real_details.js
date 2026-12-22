/* ---- details (realism pass): window frames and wipers, door handles and gutters, skin joints, wheel-bay fairing, static dischargers on the tail ---- */
{
// cockpit windows: dark frames around the panes, two wipers on the windshields
for(const w of ckwin)for(const sd of [1,-1]){const pts=[];for(let k=0;k<48;k++){const e=Math.floor(k/12)%4,u=(k%12)/12,ab=[[u,0],[1,u],[1-u,1],[0,1-u]][e],XH=ckXH(w,ab[0],ab[1]);pts.push(surfFrame(XH[0],ckT(w,XH[0],XH[1],sd),0.006).p);}
 const fr=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts,true,'catmullrom',0.1),96,0.022,6,true),M.seal);G.skin.add(fr);tag(fr,'cockpitfenster',{skin:1});}
for(const sd of [1,-1]){const w=ckwin[0],at=(a,b,off)=>{const XH=ckXH(w,a,b);return surfFrame(XH[0],ckT(w,XH[0],XH[1],sd),off).p;};
 const a=at(0.62,0.03,0.03),b=at(0.5,0.62,0.035);G.skin.add(tag(cyl(a,b,0.011,M.seal,6),'cockpitfenster'));
 const c=at(0.5,0.34,0.03),d=at(0.5,0.9,0.03);G.skin.add(tag(cyl(c,d,0.014,M.seal,6),'cockpitfenster'));}
// inner window surrounds of the cockpit: a smooth band over the stepped cut-out of the lining
for(const w of ckwin)for(const sd of [1,-1]){const loop=m=>{const pts=[];for(let k=0;k<64;k++){const e=Math.floor(k/16)%4,u=(k%16)/16,ab=[[u,0],[1,u],[1-u,1],[0,1-u]][e],XH=ckXH(w,lerp(-m,1+m,ab[0]),lerp(-m,1+m,ab[1])),X=clamp(XH[0],0.85,XCB-0.02);pts.push(fpt(X,ckT(w,X,clamp(XH[1],fBot(X)+0.2,fTop(X)),sd),0.075));}return pts;};
 const band=new T.Mesh(skinG([loop(-0.02),loop(0.16)]),M.ckTrim);band.castShadow=false;G.interior.add(band);}
// cabin lighting: ceiling lights along the aisle, short range so that little reaches the outside
for(const X of [7.5,13,18.5,24,29.5,33.6]){const L=new T.PointLight(0xfff3e2,0.8,7.5,1.6);L.position.copy(P(X,fTop(X)-0.42,0));G.interior.add(L);}
// doors: handle recess on the door, rain gutter above the passenger doors
DOORS.forEach((D,i)=>{const [id,Xc,yc,w,h,sd,kind]=D,d=doorsArr[i];if(kind==='owe')return;
 const hg=kind==='pax'?rrPatch(Xc+w*0.22,yc-h*0.12,0.2,0.075,0.03,sd,0.016,3,2):rrPatch(Xc,yc-h*0.33,0.22,0.07,0.03,sd,0.016,3,2);
 hg.translate(-d.H0.x,-d.H0.y,-d.H0.z);const hm=new T.Mesh(hg,M.seal);d.piv.add(hm);
 if(kind==='pax'){const gt=add(G.skin,rrPatch(Xc,yc+h/2+0.075,w+0.16,0.03,0.012,sd,0.02,8,1),M.trim,id,{shadow:false,ud:{skin:1}});gt.castShadow=false;}});
// production joints of the fuselage barrels
{const jm=new T.LineBasicMaterial({color:0x8c96a0,transparent:true,opacity:0.45});
 for(const X of [4.22,12.25,24.45,35.0])G.skin.add(new T.LineLoop(new T.BufferGeometry().setFromPoints(ringF(X,-0.005,96)),jm));}
// fairing under the wing root that houses the retracted main gear leg
for(const sd of [1,-1]){const rings=[];for(let k=0;k<=14;k++){const u=k/14,z=lerp(1.75,3.1,u),b=Math.pow(Math.sin(Math.PI*(0.12+0.88*u)),0.6),r=[];
  for(let j=0;j<16;j++){const t=j/16*TAU;r.push(P(19.75+(0.85+0.25*(1-u))*Math.sin(t)*(Math.sin(t)>0?1.25:1),2.42+lerp(0,0.12,u)+(Math.cos(t)>0?0.1:0.36*b)*Math.cos(t),sd*z));}rings.push(r);}
 add(G.skin,skinG(rings,{capEnd:true,out:p=>V(0,p.y-2.4,0)}),M.fair,'fairing',{recv:true,ud:{skin:1}});}
// static dischargers on elevators, rudder and tail tips
for(const s of surfs){if(s.type==='elev'){const S=H[s.sd];for(const ss of [1.7,2.9,3.9,4.6])wick(wm(S,ss,0.995),s.piv,0.22);wick(wm(S,4.9,0.97),null,0.22);}
 if(s.type==='rud')for(const ss of [1.3,2.7,4.1])wick(wm(VS,ss,0.995),s.piv,0.22);}
wick(wm(VS,VTOP-0.08,0.97),null,0.22);
}
