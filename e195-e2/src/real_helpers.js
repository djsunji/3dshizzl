/* ---------------- realism pass: geometry helpers ---------------- */
// skin over rings of points (all rings the same length). out: function(p) -> rough outward direction, used once to set the winding
function skinG(rings,o={}){const nr=rings.length,nv=rings[0].length,wrap=o.open?nv-1:nv,pos=[],idx=[];
 for(const r of rings)for(const p of r)pos.push(p.x,p.y,p.z);
 for(let i=0;i<nr-1;i++)for(let j=0;j<wrap;j++){const j2=(j+1)%nv,a=i*nv+j,b=i*nv+j2,c=(i+1)*nv+j,d=(i+1)*nv+j2;idx.push(a,c,b,b,c,d);}
 if(o.out){const a=rings[0][0],b=rings[0][1],c=rings[1][0],n=c.clone().sub(a).cross(b.clone().sub(a)),m=a.clone().add(b).add(c).multiplyScalar(1/3);if(n.dot(o.out(m))<0)flipIdx(idx);}
 const cap=(ri,rev)=>{const r=rings[ri],c=ctr(r),base=pos.length/3;for(const p of r)pos.push(p.x,p.y,p.z);pos.push(c.x,c.y,c.z);const tri=[];for(let j=0;j<nv;j++)tri.push(base+nv,base+j,base+(j+1)%nv);
  const N=r[1].clone().sub(c).cross(r[2].clone().sub(c)).multiplyScalar(-1),d=c.clone().sub(ctr(rings[rev]));if((N.dot(d)<0))flipIdx(tri);for(const t of tri)idx.push(t);};
 if(o.capStart)cap(0,1);if(o.capEnd)cap(nr-1,nr-2);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g;}
// profile [[a,r],...] turned about the local x axis (a runs aft = -x, angle 0 = up); pos(a,r,th) may bend it
const revPt=(a,r,th)=>V(-a,r*Math.cos(th),r*Math.sin(th));
function revG(prof,n,o={}){const f=o.pos||revPt,rings=prof.map(p=>{const r=[];for(let j=0;j<n;j++)r.push(f(p[0],p[1],j/n*TAU));return r;});
 const dir=o.inner?-1:1;return skinG(rings,{out:p=>V(0,p.y,p.z).multiplyScalar(dir)});}
// dense samples of a curve given by a few points [[a,r],...]
function curveS(pts,n){const f=mono(pts.map(p=>p[0]),pts.map(p=>p[1])),a0=pts[0][0],a1=pts[pts.length-1][0],o=[];for(let i=0;i<=n;i++){const a=lerp(a0,a1,i/n);o.push([a,f(a)]);}return o;}
// streamlined body (canoe fairing, bullet): sections along x between x0 and x1, half width w(u), height above/below a centre line y(u)
function podG(n,m,fn){const rings=[];for(let i=0;i<=n;i++){const u=i/n,q=fn(u),r=[];for(let j=0;j<m;j++){const t=j/m*TAU;r.push(V(q.x,q.y+(Math.cos(t)>=0?q.up:q.dn)*Math.cos(t),q.z+q.w*Math.sin(t)));}rings.push(r);}
 return skinG(rings,{out:p=>V(0,p.y-fn(0.5).y,p.z-fn(0.5).z),capStart:true,capEnd:true});}
const moveG=(g,v)=>{g.translate(v.x,v.y,v.z);return g;};
