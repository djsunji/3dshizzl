/* Nur in debug.html (DEBUG=1): Kamera direkt setzen und den Zustand lesen, für automatische Tests */
window.__cam=(p,g,f)=>{tw=null;cam.position.set(...p);ctl.target.set(...g);if(f){cam.fov=f;cam.updateProjectionMatrix()}ctl.update()};
window.__G=()=>({G,st,CNT,R,cam,T,VEGN});
window.__pick=(x,y)=>{const b=pick(x,y);return b?(b.inf?b.inf.n:(b.o.userData.nm&&b.o.userData.nm[b.i])||b.id):null};
