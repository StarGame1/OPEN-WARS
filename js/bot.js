// Intelligence des bots : économie par paliers, formation de soldats, défense, conquête
const BOT_STRAT = {      // 5 façons de jouer
  eco: { sp: 0.3, mil: 4, cas: 0.9, att: 1.7, farm: 0.5, rec: 1 },             // 🐷 économe : il garde son argent, améliore son château, attaque tard
  depensier: { sp: 1, mil: 1, cas: 0.25, att: 0.9, farm: 0.4, rec: 2 },        // 💸 dépensier : il dépense tout de suite
  riche: { sp: 0.85, mil: 3, cas: 0.9, att: 1.3, farm: 0.95, rec: 1 },         // 💰 cherche à devenir le plus riche : fermes, usines, château
  puissant: { sp: 0.85, mil: 1.1, cas: 0.6, att: 0.65, farm: 0.4, rec: 2 },    // ⚔️ cherche à devenir le plus puissant : gros centres, armée, attaque tôt
  equilibre: { sp: 1, mil: 1.5, cas: 0.5, att: 1, farm: 0.5, rec: 1 }
};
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
  if (boats.length < 2 && p.gold >= BOATS[0].cost + 60) { let bi = 0; for (let i = BOATS.length - 1; i > 0; i--) if (isOpen(id, 'boat' + (i + 1)) && BOATS[i].cost <= p.gold * 0.6) { bi = i; break; } for (const pt of ports) if (buyBoat(id, pt, bi, false) === true) break; }      // il achète le meilleur bateau qu'il a appris
  if (G.time <= L.grace || !boats.length) return;
  if (!boats.some(b => b.ph === 'idle' && !b.cargo.length)) return;
  let idle = 0; for (const u of G.units) if (u.owner === id && u.type === 'soldier' && !u.field && !u.d && !u.mar) idle++;
  if (idle < 3) return;
  let best = null, bd = 1e9;
  for (let i = 0; i < 40; i++) {
    const x = rnd(1, W - 2), y = rnd(1, H - 2), o = G.terr[y * W + x];
    if (!GameMap.claimable(x, y) || o === id || (o >= 0 && allied(id, o)) || !waterNear(x, y, 3) || nearOwn(id, x, y, 8)) continue;
    const d = Math.hypot(x - p.base.x, y - p.base.y) + (o < 0 ? 0 : 15); if (d < bd) { bd = d; best = [x, y]; }
  }
  if (best && boats.some(b => b.ph === 'idle' && boatCan(b, best[0], best[1]))) launchBoat(id, best[0], best[1], 0.6);
}
// Ce que les bots apprennent en plus : médecins, pêche (port de pêche + bateau de pêche)
function botExtras(p, sold, tryBuild) {
  const id = p.id; if (G.tuto || G.time < 45) return;
  if (sold >= 8 && p.gold > 220 && Math.random() < 0.08) { let d = 0; for (const u of G.units) if (u.owner === id && u.role === 'doctor') d++; if (d < 1 + Math.floor(sold / 25)) hire(id, 'doctor'); }
  if (Math.random() < 0.15) {
    const fp = G.blds.filter(b => b.owner === id && b.cat === 'fport');
    if (!fp.length) { if (p.gold > 250 && nCat(id, 'fport') < limitOf(id, 'fport')) { const tl = ownTiles(id); for (let i = 0; i < 80 && tl.length; i++) { const k = tl[rnd(0, tl.length - 1)]; if (build(id, 'fport1', k % CFG.W, (k / CFG.W) | 0)) break; } } }
    else for (const pt of fp) if (!boatsOf(pt).length) { let bi = 0; for (let i = FBOATS.length - 1; i > 0; i--) if (isOpen(id, 'fboat' + (i + 1)) && FBOATS[i].cost <= p.gold * 0.6) { bi = i; break; } if (p.gold >= FBOATS[bi].cost + 40 && buyBoat(id, pt, bi, true) === true) break; }
  }
}
// GUERRES : moins de guerres, et quand il y en a une elle est soit petite (30 % de l'armée, courte) soit grande (toute l'armée, vagues pendant ~100 s). Ensuite le pays se repose longtemps.
function botWar(p) {      // renvoie la part de l'armée à engager, ou 0 s'il n'y a pas de guerre maintenant
  if (G.time < (p.warUntil || 0)) return p.warPct;
  if (p.warAt === undefined) p.warAt = p.L.grace + rnd(40, 160);
  if (G.time < p.warAt) return 0;
  const big = Math.random() < 0.35;
  p.warBig = big; p.warPct = big ? 1 : 0.3; p.warUntil = G.time + (big ? 100 : 30); p.warAt = p.warUntil + (big ? rnd(240, 420) : rnd(120, 240));
  return p.warPct;
}
function botThink(p) {
  const id = p.id, L = p.L, cas = p.castle;
  let civ = count(id, 'civilian'); const cap = popCap(id), sold = count(id, 'soldier');
  // STRATÉGIE : chaque pays joue à sa façon (sp = envie de dépenser, mil = prix×coef avant de recruter, cas = envie d'améliorer le château, att = délai d'attaque, farm = envie de fermes)
  const ST = BOT_STRAT[p.strat] || BOT_STRAT.equilibre;
  if (p.gold > 50000) p.gold = 50000;      // les pays riches peuvent dépasser 10 000 💰, mais pas des millions
  const tryBuild = type => {
    const tl = ownTiles(id);
    for (let i = 0; i < 20 && tl.length; i++) { const k = tl[rnd(0, tl.length - 1)]; if (build(id, type, k % CFG.W, (k / CFG.W) | 0)) return true; }
    return false;
  };
  const pickTier = cat => { let t = 1; for (let i = 2; i <= CATLEN[cat]; i++) if (isOpen(id, resOfItem(cat + i)) && ITEMS[cat + i].cost <= p.gold * 0.7 && i <= 1 + cas + L.tactic) t = i; return cat + t; };
  // priorité : agrandir son terrain (pas obligatoire), puis construire
  if (p.gold > 30 && Math.random() < L.grow && (nCat(id, 'farm') >= 3 || p.gold > 500)) {      // d'abord l'économie (3 champs), ensuite il agrandit son terrain
 const es = G.players.filter(o => o.alive && o.id !== id); if (es.length) { const e = es[rnd(0, es.length - 1)]; expandAt(id, e.base.x, e.base.y, 80); } }
  // un pays se développe comme un joueur : plusieurs achats par tour tant qu'il a de l'or (champs, usines, maisons, villageois, centres, murs)
  const nAct = 1 + Math.min(4, Math.floor(p.gold / 300));
  for (let ac = 0; ac < nAct; ac++) {
  civ = count(id, 'civilian');
  if (civ < cap && Math.random() < 0.7) hire(id, 'villager');
  else if (Math.random() > ST.sp) { }      // il économise : ce tour-ci il ne dépense pas
  else if (!hasCenter(id, 0)) tryBuild('train1');
  else if (nCat(id, 'farm') < limitOf(id, 'farm') && Math.random() < Math.max(0.75, ST.farm)) tryBuild(pickTier('farm'));
  else if (nCat(id, 'fact') < limitOf(id, 'fact')) tryBuild(pickTier('fact'));
  else if (civ >= cap - 1 && nCat(id, 'house') < 10 + 4 * (cas - 1)) tryBuild(pickTier('house'));
  else if (Math.random() < 0.3 && nCat(id, 'wall') < 14) tryBuild(pickTier('wall'));
  else if (L.tactic >= 1 && Math.random() < 0.25) { const k = rnd(1, 4); if (!hasCenter(id, k)) tryBuild('train' + (k + 1)); }
  if (nCat(id, 'farm') >= 2 && p.gold > 80 && Math.random() < Math.max(0.3, ST.farm * 0.25)) hire(id, 'farmer');
  }
  if (p.castle < 5 && p.gold > CFG.castleCost[p.castle - 1] + 30 && Math.random() < ST.cas) upgradeCastle(id);      // il améliore son château
  for (let r = 0, nr = ST.rec + Math.min(3, Math.floor(p.gold / 600)); r < nr; r++) if (count(id, 'soldier') < CFG.armyMax[p.castle - 1]) for (let k = 3; k >= 0; k--) if (hasCenter(id, k) && p.gold >= SOLDIERS[k].cost * ST.mil) { recruit(id, k); break; }
  if (hasCenter(id, 4) && p.gold > 1300 + (L.tactic === 2 ? 0 : 700)) recruit(id, 4);      // le Général / l'Officier : tous les pays savent le recruter
  if (Math.random() < 0.5) botNaval(p);
  botExtras(p, sold, tryBuild);

  if (sold >= 3 && G.time > L.grace && Math.random() < (hasFree(id) ? L.border : L.border * 3) && botWar(p)) {     // conquête de frontière : les bots se volent du terrain entre eux
    const nb = neighborsOf(id);
    if (nb.length) { nb.sort((a, b) => count(a, 'soldier') - count(b, 'soldier')); if (attackBorder(id, nb[0], p.warBig ? 0.8 : 0.25)) return; }
  }
  const foe = G.units.find(u => u.owner !== id && !allied(id, u.owner) && u.type === 'soldier' && Math.hypot(u.x - p.base.x, u.y - p.base.y) < 9 && hostile(id, u.owner));      // il ne réagit que si on l'attaque
  if (foe && sold && !window.DEFLINE) { sendArmy(id, Math.round(foe.x), Math.round(foe.y), 1); return; }      // (chapitre 2 : ils tiennent la ligne de défense au lieu de courir vers l'ennemi)
  let idle = 0; for (const u of G.units) if (u.owner === id && u.type === 'soldier' && !u.field && !u.d && !u.mar) idle++;
  if (idle >= Math.min(p.attackAt, 3 + L.tactic * 2) && G.time > L.grace && botWar(p)) {
    // facile : attaque le plus proche avec 60% de l'armée | normal : évite les pays forts | difficile : vise le plus faible, attaque en supériorité
    const SC = {}; for (const u of G.units) if (u.type === 'soldier') SC[u.owner] = (SC[u.owner] || 0) + 1;
    const nbs = neighborsOf(id), targets = G.players.filter(o => o.alive && o.id !== id && !allied(id, o.id) && nbs.includes(o.id));      // on n'attaque que les pays qui touchent la frontière (les autres : par bateau)
    if (!targets.length) return;
    const w = [0, 2, 6][L.tactic], score = o => Math.hypot(o.base.x - p.base.x, o.base.y - p.base.y) + (SC[o.id] || 0) * w;
    let best = targets[0], bs = score(best); for (const o of targets) { const s = score(o); if (s < bs) { bs = s; best = o; } }
    if (L.tactic === 2 && sold < (SC[best.id] || 0) * 1.3) return;
    sendArmy(id, best.base.x, best.base.y, p.warPct);
    p.attackAt = Math.max(2, Math.round(rnd(L.att[0], L.att[1]) * ST.att));
  }
}
