/* ---- landing gear (realism pass): trailing-link main gear with shock strut, brakes, leg doors and wheel-well doors; nose gear with torque links ---- */
// tyre with shoulders and three tread grooves, wheel with a dished rim on both sides
const tireG=(r,w)=>{const p=[[r*0.6,-w*0.43],[r*0.8,-w/2],[r*0.93,-w*0.445],[r*0.985,-w*0.31]];for(const c of [-0.17,0,0.17]){p.push([r,(c-0.045)*w],[r-0.011,(c-0.03)*w],[r-0.011,(c+0.03)*w],[r,(c+0.045)*w]);}
 p.push([r*0.985,w*0.31],[r*0.93,w*0.445],[r*0.8,w/2],[r*0.6,w*0.43]);const g=new T.LatheGeometry(p.map(q=>new T.Vector2(q[0],q[1])),40);g.rotateX(Math.PI/2);return g;};
const rimG=(r,w)=>{const h=[[0.001,0.34],[0.1,0.34],[0.16,0.3],[0.2,0.22],[0.3,0.2],[0.5,0.3],[0.57,0.4],[0.6,0.44],[0.615,0.41]],gs=[];
 for(const s of [1,-1]){const g=new T.LatheGeometry(h.map(q=>new T.Vector2(q[0]*r,s*q[1]*w)),32);g.rotateX(Math.PI/2);gs.push(g);}return mergeG(gs);};
function wheel(grp,c,r,w,pid){const t=new T.Mesh(tireG(r,w),M.rubber);t.position.copy(c);t.castShadow=true;grp.add(t);tag(t,pid);
 const rm=new T.Mesh(rimG(r,w),M.rim);rm.position.copy(c);grp.add(rm);tag(rm,pid);
 const core=new T.Mesh(new T.CylinderGeometry(r*0.58,r*0.58,w*0.5,24),M.dark);core.rotation.x=Math.PI/2;core.position.copy(c);grp.add(core);
 for(const s of [1,-1]){const cap=new T.Mesh(new T.CylinderGeometry(r*0.1,r*0.14,w*0.1,16),M.chrome);cap.rotation.x=Math.PI/2;cap.position.copy(c).add(V(0,0,s*w*0.37));grp.add(cap);}}
const gm=M.metal,gp=M.gearP;
// main gear: axle at station 20.26, track 6.74 m (APM); shown with the struts compressed as at 60 t
for(const sd of [1,-1]){const pv=P(19.6,2.5,sd*3.25);const grp=new T.Group();grp.position.copy(pv);G.gear.add(grp);const L=(X,y,z)=>P(X,y,sd*z).sub(pv);
 const K=[19.74,1.2,3.36],A=[20.26,0.71,3.37],U=[20.0,1.98,3.35],Mq=[20.15,0.87,3.37],mid=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
 const parts=[
  cyl(L(19.6,2.5,3.25),L(...K),0.115,gp,18),                                  // main fitting (post)
  cyl(L(19.61,2.42,3.25),L(19.63,2.2,3.27),0.14,gp,18),                       // upper collar
  cyl(L(K[0],K[1],K[2]-0.17),L(K[0],K[1],K[2]+0.17),0.1,gm,16),               // pivot pin of the trailing link
  cyl(L(...K),L(...A),0.1,gm,14,0.085),                                       // trailing link
  cyl(L(19.66,2.02,3.3),L(...U),0.055,gp,10),                                 // bracket of the shock strut
  cyl(L(...U),L(...mid(U,Mq,0.58)),0.078,gp,16),                              // shock strut: cylinder
  cyl(L(...mid(U,Mq,0.5)),L(...Mq),0.048,M.chrome,14),                        // shock strut: piston
  cyl(L(A[0],A[1],A[2]-0.62),L(A[0],A[1],A[2]+0.62),0.06,gm,14),              // axle
  cyl(L(19.6,2.2,3.37),L(19.72,1.3,3.48),0.013,M.dark,6)];                    // brake line
 const brace=cyl(L(19.75,2.42,1.95),L(19.68,1.7,3.27),0.05,gp,12),lock=cyl(L(19.73,2.2,2.36),L(19.64,2.36,3.05),0.028,gm,8);
 for(const p of parts.concat([brace,lock])){grp.add(p);tag(p,'gearM');}braces.push(brace,lock);
 // leg door: closes the outer part of the bay when the gear is up
 {const rings=[];for(let k=0;k<=8;k++){const y=lerp(1.28,2.5,k/8),bow=0.05*Math.sin(Math.PI*k/8),r=[];for(const q of [[-0.3,0],[-0.26,0.02],[0.26,0.02],[0.3,0],[0.26,-0.012],[-0.26,-0.012]])r.push(L(19.66+q[0]+0.06*(1-k/8),y,3.5+q[1]+bow));rings.push(r);}
  const door=new T.Mesh(skinG(rings,{capStart:true,capEnd:true}),M.wing);door.castShadow=true;grp.add(door);tag(door,'gearM');
  for(const y of [1.6,2.2]){const lk=cyl(L(19.68,y,3.36),L(19.68,y,3.5),0.02,gm,6);grp.add(lk);}}
 for(const o of [-0.45,0.45]){const c=L(A[0],A[1],A[2]+o);wheel(grp,c,0.56,0.41,'gearM');
  const bk=new T.Mesh(new T.CylinderGeometry(0.3,0.3,0.15,24),M.dark);bk.rotation.x=Math.PI/2;bk.position.copy(c).add(V(0,0,-sd*Math.sign(o)*0.2));grp.add(bk);tag(bk,'brake');}
 gearM.push({grp,sd,pv:pv.clone()});
 // wheel-well door in the belly fairing: open only while the gear travels
 {const fp=(X,z)=>{const tp=ffT(X),bt=ffB(X),hw=ffW(X),tau=Math.asin(Math.pow(clamp(z/hw,0,1),1.6)),t=Math.PI-tau;return V(OX-X,(tp+bt)/2+(tp-bt)/2*sp(Math.cos(t),2/3.2),sd*z);};
  const X0=19.5,X1=21.0,z0=0.1,z1=1.58,nrm=(X,z)=>{const a=fp(X,z),dx=fp(X+0.02,z).sub(fp(X-0.02,z)),dz=fp(X,z+0.02).sub(fp(X,z-0.02));const n=dx.cross(dz).normalize();if(n.y>0)n.negate();return[a,n];};
  const patch=off=>gridPatch(8,10,(a,b)=>{const q=rr((a-0.5)*(X1-X0),(b-0.5)*(z1-z0),X1-X0,z1-z0,0.12),f=nrm((X0+X1)/2+q[0],(z0+z1)/2+q[1]);return[f[0].addScaledVector(f[1],off),f[1]];});
  add(G.skin,patch(0.004),M.duct,null,{shadow:false});
  const H0=fp((X0+X1)/2,z0),g=patch(0.014);g.translate(-H0.x,-H0.y,-H0.z);const piv=new T.Group();piv.position.copy(H0);G.gear.add(piv);
  const me=new T.Mesh(g,M.fair);me.castShadow=true;piv.add(me);tag(me,'gearM',{skin:1});ngDoors.push({piv,sd:-sd,axis:V(1,0,0)});
  const ol=[];for(let k=0;k<=40;k++){const e=Math.floor(k/10)%4,u=(k%10)/10,ab=[[u,0],[1,u],[1-u,1],[0,1-u]][e],f=nrm(lerp(X0,X1,ab[0]),lerp(z0,z1,ab[1]));ol.push(f[0].addScaledVector(f[1],0.018));}
  G.skin.add(new T.Line(new T.BufferGeometry().setFromPoints(ol),lineMat));}
}
// nose gear: axle at station 4.55 (wheelbase 15.71 m), twin tyres 0.76 m at +-0.227 m (APM)
{const pv=P(4.40,2.55,0);const grp=new T.Group();grp.position.copy(pv);G.gear.add(grp);const L=(X,y,z)=>P(X,y,z).sub(pv);
 const brace=cyl(L(3.45,2.42,0),L(4.44,1.62,0),0.045,gp,12);
 const np=[cyl(L(4.40,2.55,0),L(4.49,1.3,0),0.088,gp,18),                     // strut
  cyl(L(4.485,1.36,0),L(4.495,1.22,0),0.11,gm,18),                            // steering collar
  cyl(L(4.48,1.5,0),L(4.55,0.685,0),0.055,M.chrome,16),                       // piston
  brace,
  cyl(L(4.55,0.685,-0.33),L(4.55,0.685,0.33),0.045,gm,12),                    // axle
  cyl(L(4.55,0.76,0),L(4.55,0.61,0),0.075,gm,14),                             // axle fitting
  cyl(L(4.6,1.3,0),L(4.78,1.02,0),0.024,gm,8),cyl(L(4.78,1.02,0),L(4.62,0.76,0),0.024,gm,8),   // torque links
  cyl(L(4.44,1.46,-0.22),L(4.44,1.46,0.22),0.035,gm,10),                      // steering actuators
  cyl(L(4.42,2.2,0.09),L(4.47,1.4,0.1),0.011,M.dark,6)];                      // hydraulic line
 for(const p of np){grp.add(p);tag(p,'gearN');}braces.push(brace);
 for(const o of [-0.227,0.227])wheel(grp,L(4.55,0.685,o),0.38,0.25,'gearN');
 // taxi and landing lights on the strut
 const bar=cyl(L(4.38,1.3,-0.16),L(4.38,1.3,0.16),0.02,gm,8);grp.add(bar);
 for(const o of [-0.11,0.11]){const lt=new T.Mesh(new T.SphereGeometry(0.06,14,10),mat('#f8f4e6',{emissive:col('#ffffff'),emissiveIntensity:0.25,roughness:0.1}));lt.scale.set(0.6,1,1);lt.position.copy(L(4.35,1.3,o));grp.add(lt);tag(lt,'landl');
  const hs=cyl(L(4.42,1.3,o),L(4.36,1.3,o),0.066,M.dark,14);grp.add(hs);}
 glow(L(4.28,1.3,0),0xfff4d6,1.6,'land',grp);
 beam(L(4.3,1.3,0),V(1,-0.1,0).normalize(),24,3.2,'land',grp);
 gearN={grp};}

