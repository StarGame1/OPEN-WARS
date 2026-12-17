// Intelligence des bots : économie par paliers, formation de soldats, défense, conquête
const CATLEN = { house: 5, farm: 5, fact: 5, wall: 4, train: 5 };

// Navigation des bots : fort portuaire, bateau de guerre, puis traversée vers une autre île / côte ennemie
function botNaval(p) {
  const id = p.id, L = p.L, { W, H } = CFG;
  if (G.tuto || !p.alive) return;
  const ports = G.blds.filter(b => b.owner === id && b.cat === 'mport');
  if (!ports.length) {
    if (p.gold >= 450 && G.time > 40 && Math.random() < 0.25) { const tl = ownTiles(id); for (let i = 0; i < 40 && tl.length; i++) { const k = tl[rnd(0, tl.length - 1)]; if (build(id, 'mport1', k % W, (k / W) | 0)) break; } }
    return;
  }
  const boats = warBoats(id);
  if (boats.length < 2 && p.gold >= BOATS[0].cost + 60) { for (const pt of ports) if (buyBoat(id, pt, 0, false) === true) break; }
  if (G.time <= L.grace || !boats.length) return;
  if (!boats.some(b => b.ph === 'idle' && !b.cargo.length)) return;
  let idle = 0; for (const u of G.units) if (u.owner === id && u.type === 'soldier' && !u.field && !u.d) idle++;
  if (idle < 3) return;
  let best = null, bd = 1e9;
  for (let i = 0; i < 40; i++) {
    const x = rnd(1, W - 2), y = rnd(1, H - 2), o = G.terr[y * W + x];
    if (!GameMap.claimable(x, y) || o === id || (o >= 0 && allied(id, o)) || !waterNear(x, y, 3) || nearOwn(id, x, y, 8)) continue;
    const d = Math.hypot(x - p.base.x, y - p.base.y) + (o < 0 ? 0 : 15); if (d < bd) { bd = d; best = [x, y]; }
  }
  if (best && boats.some(b => b.ph === 'idle' && boatCan(b, best[0], best[1]))) launchBoat(id, best[0], best[1], 0.6);
}
function botThink(p) {
  const id = p.id, L = p.L, cas = p.castle;
  const civ = count(id, 'civilian'), cap = popCap(id), sold = count(id, 'soldier');
  const tryBuild = type => {
    const tl = ownTiles(id);
    for (let i = 0; i < 20 && tl.length; i++) { const k = tl[rnd(0, tl.length - 1)]; if (build(id, type, k % CFG.W, (k / CFG.W) | 0)) return true; }
    return false;
  };
  const pickTier = cat => { let t = 1; for (let i = 2; i <= CATLEN[cat]; i++) if (isOpen(id, resOfItem(cat + i)) && ITEMS[cat + i].cost <= p.gold * 0.7 && i <= 1 + cas + L.tactic) t = i; return cat + t; };
  // priorité : agrandir son terrain (pas obligatoire), puis construire
  if (p.gold > 30 && Math.random() < L.grow) { const es = G.players.filter(o => o.alive && o.id !== id); if (es.length) { const e = es[rnd(0, es.length - 1)]; expandAt(id, e.base.x, e.base.y, 80); } }
  if (civ < cap && Math.random() < 0.7) hire(id, 'villager');
  else if (!hasCenter(id, 0)) tryBuild('train1');
  else if (nCat(id, 'farm') < limitOf(id, 'farm') && Math.random() < 0.5) tryBuild(pickTier('farm'));
  else if (nCat(id, 'fact') < limitOf(id, 'fact')) tryBuild(pickTier('fact'));
  else if (civ >= cap - 1 && nCat(id, 'house') < 10) tryBuild(pickTier('house'));
  else if (Math.random() < 0.3 && nCat(id, 'wall') < 14) tryBuild(pickTier('wall'));
  else if (L.tactic >= 1 && Math.random() < 0.25) { const k = rnd(1, 4); if (!hasCenter(id, k)) tryBuild('train' + (k + 1)); }
  if (nCat(id, 'farm') >= 2 && p.gold > 80 && Math.random() < 0.1) hire(id, 'farmer');
  if (p.castle < 5 && p.gold > CFG.castleCost[p.castle - 1] + 30 && Math.random() < 0.5) upgradeCastle(id);
  if (sold < CFG.armyMax[cas - 1]) for (let k = 3; k >= 0; k--) if (hasCenter(id, k) && p.gold >= SOLDIERS[k].cost * 1.5) { recruit(id, k); break; }
  if (L.tactic === 2 && hasCenter(id, 4) && p.gold > 1300) recruit(id, 4);
  if (Math.random() < 0.5) botNaval(p);

  if (sold >= 3 && G.time > L.grace && Math.random() < (hasFree(id) ? L.border : L.border * 3)) {     // conquête de frontière : les bots se volent du terrain entre eux
    const nb = neighborsOf(id);
    if (nb.length) { nb.sort((a, b) => count(a, 'soldier') - count(b, 'soldier')); if (attackBorder(id, nb[0], 0.6)) return; }
  }
  const foe = G.units.find(u => u.owner !== id && !allied(id, u.owner) && u.type === 'soldier' && Math.hypot(u.x - p.base.x, u.y - p.base.y) < 9);
  if (foe && sold) { sendArmy(id, Math.round(foe.x), Math.round(foe.y), 1); return; }
  let idle = 0; for (const u of G.units) if (u.owner === id && u.type === 'soldier' && !u.field && !u.d) idle++;
  if (idle >= Math.min(p.attackAt, 3 + L.tactic * 2) && G.time > L.grace) {
    // facile : attaque le plus proche avec 60% de l'armée | normal : évite les pays forts | difficile : vise le plus faible, attaque en supériorité
    const SC = {}; for (const u of G.units) if (u.type === 'soldier') SC[u.owner] = (SC[u.owner] || 0) + 1;
    const targets = G.players.filter(o => o.alive && o.id !== id && !allied(id, o.id));
    if (!targets.length) return;
    const w = [0, 2, 6][L.tactic], score = o => Math.hypot(o.base.x - p.base.x, o.base.y - p.base.y) + (SC[o.id] || 0) * w;
    let best = targets[0], bs = score(best); for (const o of targets) { const s = score(o); if (s < bs) { bs = s; best = o; } }
    if (L.tactic === 2 && sold < (SC[best.id] || 0) * 1.3) return;
    sendArmy(id, best.base.x, best.base.y, L.tactic ? 1 : 0.6);
    p.attackAt = rnd(L.att[0], L.att[1]);
  }
}
