// Das Vergleichsflugzeug: dieselbe A321neo, durchscheinend blau (voller Schub oder der gerechnete heisse Tag).
const ghost = new T.Group(); ghost.rotation.order = 'YZX'; scene.add(ghost);
{
  const M = new Map(), blue = o => o.traverse(c => { if (!c.isMesh) return; c.castShadow = false; const f = m => { if (!M.has(m)) { const q = m.clone(); q.transparent = true; q.opacity = 0.5; q.color && q.color.multiply(new T.Color(0.35, 0.6, 1.25)); if (q.emissive) { q.emissive.set(0x0b3f9c); q.emissiveIntensity = 0.55; q.emissiveMap = null; } q.depthWrite = true; M.set(m, q); } return M.get(m); }; c.material = Array.isArray(c.material) ? c.material.map(f) : f(c.material); c.renderOrder = 14; });
  if (JET.down) { ghost.dn = JET.down.clone(); blue(ghost.dn); ghost.add(ghost.dn); } if (JET.up) { ghost.up = JET.up.clone(); blue(ghost.up); ghost.add(ghost.up); }
}
