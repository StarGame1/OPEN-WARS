// Logique du jeu : joueurs, bâtiments (catalogue ITEMS), PNJ, combat, économie
const G = { players: [], units: [], blds: [], grid: [], time: 0, over: false, selected: null, tool: null, mark: null, fx: [], cells: new Map(), cw: 1, gens: [], cellT: 0, boats: [] };
const DIRS = [[1,0],[-1,0],[0,1],[0,-1]];
const fx = (b, text) => G.fx.push({ x: b.x + 0.5, y: b.y, text, t: 1 });   // petit "+or" qui monte

function newGame() {
  Object.assign(G, { al: {}, wait: [], env: null, envQ: [], grudge: {}, players: [], units: [], blds: [], time: 0, over: false, selected: null, tool: null, mark: null, fx: [], gems: 0, tuto: false, sent: 0, cells: new Map(), gens: [], cellT: 0, boats: [], sqs: [], armies: [], sqT: 0, town: [], rv: 0, road: null, selBoat: null, free: !!CFG.free, pend: [], rsv: new Set(), pops: [], b0: [], xp: 0, xpT: 0, res: new Set(Save.get('research', [])) });
  const L = CFG.levels[CFG.level], sp = GameMap.generate(CFG.bots + 1), { W, H } = CFG, pal = shuffle(PALETTE), names = botNames(sp.length);
  G.grid = Array.from({ length: H }, () => Array(W).fill(null));
  G.terr = new Array(W * H).fill(-1); G.road = new Uint8Array(W * H); G.gen = (G.gen || 0) + 1; G.tv = 0;   // G.terr = propriétaire de chaque case
  sp.forEach((s, i) => {
    G.players.push({ id: i, name: i ? names[i - 1] : (CFG.username || 'Toi'), color: pal[i].c, dark: pal[i].d, bot: i > 0, adv: i ? 0.35 + Math.random() * 1.3 : 1, strat: i ? ['eco', 'depensier', 'riche', 'puissant', 'equilibre'][Math.floor(Math.random() * 5)] : '', castle: 1, L,
      gold: CFG.startGold + (i ? L.bonus : 0), alive: true, base: s, botT: 1 + Math.random() * 2, attackAt: rnd(L.att[0], L.att[1]), sk: i ? botSkins() : [], social: i > 0 && Math.random() < 0.25 });
    for (let j = -1; j <= 2; j++) for (let k = -1; k <= 2; k++) { const tt = GameMap.tiles[s.y + j]?.[s.x + k]; if (tt && (tt.t === 5 || tt.t === 6)) tt.t = 0; else if (tt && tt.t === 1) tt.t = 2; }      // le château (4x4) a besoin de terre ferme
    addBuilding(i, 'base', s.x - 1, s.y - 1); if (typeof makeTown === 'function' && CFG.town !== false) makeTown(i, s); else claim(i, s.x, s.y, CFG.startReach);
    addUnit(i, 'soldier', s.x + 1, s.y + 1);
  });
}
function claim(id, x, y, r) {      // annexe les cases libres autour d'un point
  for (let j = Math.max(0, y - r); j <= Math.min(CFG.H - 1, y + r); j++) for (let i = Math.max(0, x - r); i <= Math.min(CFG.W - 1, x + r); i++) {
    const k = j * CFG.W + i; if (G.terr[k] < 0 && GameMap.tiles[j][i].t !== 1) G.terr[k] = id;
  }
  G.tv++;
}
const footprint = (x, y, w = 1, h = 1) => { const a = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) a.push([x + i, y + j]); return a; };
const cellsOf = b => footprint(b.x, b.y, b.w || 1, b.h || 1);
function clearTree(x, y) {      // un arbre sous un bâtiment disparaît (tronc et feuillage)
  const t = GameMap.tiles[y] && GameMap.tiles[y][x]; if (!t || t.t !== 6) return;
  t.t = 0; if (typeof refreshTile === 'function') refreshTile(x, y);
}
const buildable = (x, y) => GameMap.passable(x, y) || (GameMap.inb(x, y) && GameMap.tiles[y][x].t === 6);      // les arbres ne bloquent pas la construction
function addBuilding(owner, type, x, y) {
  const it = ITEMS[type], hp = it ? it.hp : CFG.hp.base;
  const b = { owner, type, cat: it ? it.cat : 'base', inv: !!it && it.cat !== 'wall', x, y, w: it ? it.w : (type === 'base' ? 4 : 1), h: it ? (it.h || 1) : (type === 'base' ? 4 : 1), hp, max: hp, t: 0 };
  G.blds.push(b); cellsOf(b).forEach(([cx, cy]) => { G.grid[cy][cx] = b; clearTree(cx, cy); if (G.road && G.road[cy * CFG.W + cx] === 2 && typeof clearRoadAt === 'function') clearRoadAt(cx, cy); }); return b;
}
function addUnit(owner, type, x, y, o = {}) {
  const kind = o.kind || 0, k = type === 'soldier' ? SOLDIERS[kind] : null, hp = k ? k.hp : 10;
  const u = { owner, type, f: Math.random() < 0.5, kind, role: o.role || 'villager', dmg: k ? k.dmg : 0, x, y, hp, max: hp, cd: 0, field: null, tg: null, sc: Math.random() * 0.2, ox: (Math.random() - 0.5) * 0.7, oy: (Math.random() - 0.5) * 0.7 };
  G.units.push(u); return u;
}
const count = (id, type) => { let n = 0; for (const u of G.units) if (u.owner === id && u.type === type) n++; return n; };
const nCat = (id, cat) => { let n = 0; for (const b of G.blds) if (b.owner === id && b.cat === cat) n++; return n; };
const popCap = id => { let c = CFG.basePop; for (const b of G.blds) if (b.owner === id && b.cat === 'house') c += ITEMS[b.type].cap; return c; };
const limitOf = (id, cat) => { const c = G.players[id].castle - 1; return cat === 'farm' ? CFG.fieldMax[c] : cat === 'fact' ? CFG.factoryMax[c] : cat === 'mport' ? CFG.portMax[c] : cat === 'fport' ? CFG.fportMax[c] : cat === 'mg' ? (G.players[id].bot ? 8 + 4 * c : 2 + c) : cat === 'cn' ? (G.players[id].bot ? 4 + 2 * c : 1 + c) : Infinity; };
const hasCenter = (id, kind) => G.blds.some(b => b.owner === id && b.cat === 'train' && ITEMS[b.type].kind === kind);
function farmBonus(id) {   // chaque fermier : +10% sur les fermes (max 2 fermiers par ferme)
  let f = 0; for (const u of G.units) if (u.owner === id && u.role === 'farmer') f++;
  return 1 + 0.1 * Math.min(f, 2 * nCat(id, 'farm'));
}
function incomeRate(id) {   // or par seconde (moyenne)
  let r = CFG.baseIncome + 0, bonus = farmBonus(id);
  for (const u of G.units) if (u.owner === id && u.type === 'civilian' && (u.role === 'villager' || u.role === 'farmer')) r += CFG.incomeCivilian;
  for (const b of G.blds) if (b.owner === id && ITEMS[b.type] && ITEMS[b.type].rate) r += ITEMS[b.type].rate * (b.cat === 'farm' ? bonus : 1);
  return r;
}

function spawnPos(b) {
  const cx = b.x + ((b.w || 1) - 1) / 2 | 0, cy = b.y + ((b.h || 1) - 1) / 2 | 0, r0 = (b.w || 1) > 1 ? 3 : 1;      // on sort autour du château
  for (let r = r0; r < r0 + 5; r++) for (let i = 0; i < 20; i++) {
    const x = cx + rnd(-r, r), y = cy + rnd(-r, r);
    if (GameMap.passable(x, y) && !G.grid[y][x]) return { x, y };
  }
  return { x: cx, y: cy + r0 + 1 };
}
function canBuild(id, type, x, y) {   // on construit seulement sur son propre territoire
  const it = ITEMS[type]; if (!it) return false;
  if (it.coast && !footprint(x, y, it.w || 1, it.h || 1).some(([cx, cy]) => GameMap.nearWater(cx, cy))) return false;
  return footprint(x, y, it.w || 1, it.h || 1).every(([cx, cy]) => buildable(cx, cy) && !G.grid[cy][cx] && G.terr[cy * CFG.W + cx] === id && !(G.road && (G.road[cy * CFG.W + cx] === 1 || G.road[cy * CFG.W + cx] === 3)));
}
function whyNot(id, type, x, y) {
  const it = ITEMS[type], p = G.players[id];
  if (!isOpen(id, resOfItem(type))) return LOCKMSG;
  if (p.gold < it.cost) return 'Pas assez d’or (' + it.cost + ' 💰)';
  if (it.once && G.blds.some(b => b.owner === id && b.type === type)) return 'Déjà construit : un seul autorisé';
  if (nCat(id, it.cat) >= limitOf(id, it.cat)) return (p.castle >= 5 ? '⛔ Plus de place : tu as utilisé les ' : '⛔ Plus de place : tu as utilisé les ') + limitOf(id, it.cat) + ' emplacements de cette catégorie.' + (p.castle >= 5 ? ' (château au niveau max)' : ' Améliore ton château ⬆️');
  if (it.coast && !footprint(x, y, it.w || 1, it.h || 1).some(([cx, cy]) => GameMap.nearWater(cx, cy))) return 'Un port se construit sur ton territoire, au bord de l’eau 🌊';
  return 'Impossible ici : hors de ton territoire, occupé ou mer' + ((it.w || 1) * (it.h || 1) > 1 ? ' (cette maison prend ' + (it.w || 1) * (it.h || 1) + ' cases)' : '');
}
function build(id, type, x, y) {
  const it = ITEMS[type], p = G.players[id];
  if (!it || !isOpen(id, resOfItem(type)) || p.gold < it.cost || (it.once && G.blds.some(b => b.owner === id && b.type === type)) || nCat(id, it.cat) >= limitOf(id, it.cat) || !canBuild(id, type, x, y)) return false;
  p.gold -= it.cost;
  const nb = addBuilding(id, type, x, y); if (typeof autoPath === 'function') autoPath(nb); if (id === 0) { addXp(it.tier * 3); sfx.built(it.cat); }   // XP : 3 par niveau de bâtiment
  if (it.cat === 'house' && count(id, 'civilian') < popCap(id)) { const s = spawnPos(nb); addUnit(id, 'civilian', s.x, s.y, { role: 'villager' }); }   // 1 villageois offert
  return nb;
}
function hire(id, role) {       // renvoie true, ou la raison de l'échec
  const p = G.players[id], v = VILLAGERS.find(x => x.role === role);
  if (!isOpen(id, resOfRole(role))) return LOCKMSG;
  if (p.gold < v.cost) return 'Pas assez d’or (' + v.cost + ' 💰)';
  if (count(id, 'civilian') >= popCap(id)) return 'Plus de place : construis des maisons 🏠';
  const s = spawnPos(G.blds.find(b => b.owner === id && b.type === 'base'));
  p.gold -= v.cost; addUnit(id, 'civilian', s.x, s.y, { role }); if (id === 0) sfx.pop(); return true;
}
function recruit(id, kind) {    // soldats : il faut le centre de formation correspondant
  const p = G.players[id], k = SOLDIERS[kind], c = G.blds.find(b => b.owner === id && b.cat === 'train' && ITEMS[b.type].kind === kind);
  if (!isOpen(id, resOfKind(kind))) return LOCKMSG;
  if (!c) return '🔒 Construis d’abord : ' + ITEMS['train' + (kind + 1)].name;
  if (p.gold < k.cost) return 'Pas assez d’or (' + k.cost + ' 💰)';
  if (count(id, 'soldier') >= CFG.armyMax[p.castle - 1]) return 'Armée au maximum (' + CFG.armyMax[p.castle - 1] + ') : améliore ton château ⬆️';
  if (k.unique && G.units.some(u => u.owner === id && u.type === 'soldier' && u.kind === kind)) return 'Tu as déjà un Général (s’il meurt, tu pourras en recruter un autre)';
  const s = spawnPos(c); p.gold -= k.cost; addUnit(id, 'soldier', s.x, s.y, { kind }); if (id === 0) sfx.recruit(kind); return true;
}
function upgradeCastle(id) {
  const p = G.players[id];
  if (p.castle >= 5 || p.gold < CFG.castleCost[p.castle - 1]) return false;
  p.gold -= CFG.castleCost[p.castle - 1]; p.castle++; return true;
}

// Carte de distance (BFS) : les murs sont "traversables" pour que les soldats les détruisent
// 🧱 Les bâtiments (maisons, fermes, usines, centres…) bloquent le passage : on les contourne. Restent traversables : murs (les ennemis les cassent), tranchées, mitrailleuses et château (géré à part).
const solidAt = (x, y) => { const b = G.grid[y] && G.grid[y][x]; return !!b && b.cat !== 'wall' && b.cat !== 'trench' && b.cat !== 'mg' && b.type !== 'base'; };
function makeField(tx, ty) {
  if (!GameMap.passable(tx, ty)) return null;
  const { W, H } = CFG, f = new Int32Array(W * H).fill(-1);
  const tb = G.grid[ty] && G.grid[ty][tx];
  f[ty * W + tx] = 0; const q = [ty * W + tx];
  for (let i = 0; i < q.length; i++) {
    const k = q[i], x = k % W, y = (k / W) | 0;
    for (const [dx, dy] of DIRS) { const nx = x + dx, ny = y + dy; if (GameMap.passable(nx, ny) && f[ny * W + nx] < 0 && !(G.grid[ny][nx] && G.grid[ny][nx].type === 'base' && G.grid[ny][nx] !== tb) && (!solidAt(nx, ny) || G.grid[ny][nx] === tb)) {      // les châteaux sont contournés dès le calcul du chemin (sinon les soldats collés au château perdaient leur ordre)
      f[ny * W + nx] = f[k] + 1; q.push(ny * W + nx); } }
  }
  return f;
}
function markAtk(id, o) { if (o === undefined || o < 0 || o === id) return; (G.atk = G.atk || {})[id + '>' + o] = G.time + 120; }      // « j'attaque ce pays » (valable 2 min, renouvelé à chaque ordre) : seuls les soldats en route vers lui lui prennent du terrain
const isAtk = (id, o) => !!G.atk && G.atk[id + '>' + o] > G.time;
function sendArmy(id, tx, ty, pct) {
  if (GameMap.inb(tx | 0, ty | 0)) markAtk(id, G.terr[(ty | 0) * CFG.W + (tx | 0)]);
  const f = makeField(tx, ty); if (!f) return;
  const s = G.units.filter(u => u.owner === id && u.type === 'soldier' && !u.mar && !u.crew);
  s.slice(0, Math.ceil(s.length * pct)).forEach(u => u.field = f);
  if (id === 0) { G.mark = { x: tx, y: ty, t: 1 }; G.sent++; sfx.horn(); }
}

function hit(t, dmg, by) {
  if (t.cat && t.cat !== 'wall' && t.type !== 'base') return;      // seuls les murs et le château se cassent : le reste est indestructible
  t.hp -= dmg;
  if (by !== undefined && by !== t.owner) { const o = G.players[t.owner]; if (o) { o.hitT = G.time; o.hitBy = by; } if (by === 0 || t.owner === 0) sfx.hit(); }   // pays attaqué → bordure rouge qui clignote
  if (t.hp > 0 || t.dead) return;
  t.dead = true;
  if (!t.cat) { if (by === 0 && t.type === 'soldier') addXp(2); const i = G.units.indexOf(t); if (i >= 0) G.units.splice(i, 1); return; }   // une unité meurt (si c'est le Général, on pourra en recruter un autre)
  G.blds.splice(G.blds.indexOf(t), 1); cellsOf(t).forEach(([cx, cy]) => G.grid[cy][cx] = null);
  if (G.selected === t) G.selected = null;
  if (t.type === 'base') eliminate(t.owner, by);
}
function eliminate(id, by) {
  G.players[id].alive = false;
  const heir = (by !== undefined && by !== id && G.players[by] && G.players[by].alive) ? by : -1;     // le vainqueur hérite du territoire et des bâtiments
  for (let k = 0; k < G.terr.length; k++) if (G.terr[k] === id) G.terr[k] = heir;
  G.tv++;
  G.units.forEach(u => { if (u.owner === id) u.dead = true; });
  G.units = G.units.filter(u => u.owner !== id);
  G.boats = G.boats.filter(b => b.owner !== id || (heir >= 0 && ((b.owner = heir), true)));
  G.blds.forEach(b => { if (b.owner === id) { if (heir >= 0 && b.type !== 'base') b.owner = heir; else cellsOf(b).forEach(([cx, cy]) => G.grid[cy][cx] = null); } });
  G.blds = G.blds.filter(b => b.owner !== id);
  if (by === 0 && id !== 0 && !G.free) { G.gems++; addGems(1); addXp(60); }   // 1 💎 par pays détruit
  let alive = 0; for (const p of G.players) if (p.alive) alive++;
  if (!G.players[0].alive) { G.over = 'DÉFAITE 💀'; sfx.lose(); }
  else if (alive === 1) { G.over = 'VICTOIRE 🏆'; if (!G.free) { G.gems += 6; addGems(6); addWin(); addXp(250); } sfx.win(); }   // 6 💎 pour une victoire
}

// Recherche d'ennemis par cases de 3x3 (indispensable avec des centaines de pays)
function rebuildCells() {
  const m = G.cells = new Map(), CW = G.cw = Math.ceil(CFG.W / 3) + 2;
  G.gens = [];
  for (const u of G.units) {
    const k = ((u.y / 3) | 0) * CW + ((u.x / 3) | 0); let a = m.get(k); if (!a) m.set(k, a = []); a.push(u);
    if (u.type === 'soldier' && u.kind === 4) G.gens.push(u);
  }
}
function attackersOn(o, except) {     // combien de soldats sont déjà en train d'attaquer o
  const cx = (o.x / 3) | 0, cy = (o.y / 3) | 0; let n = 0;
  for (let j = cy - 1; j <= cy + 1; j++) for (let i = cx - 1; i <= cx + 1; i++) { const a = G.cells.get(j * G.cw + i); if (!a) continue; for (const v of a) if (v !== except && !v.dead && v.owner !== o.owner && v.d === o) n++; }
  return n;
}
let hostile = (a, b) => true;      // en guerre ? (le chapitre 2 remplace cette règle : on ne se bat que si un pays a déclaré la guerre à l'autre)
function findFoe(u, R) {     // best = ennemi libre le plus proche ; busy = il y a des ennemis mais tous déjà en duel
  const rc = Math.ceil(R / 3), cx = (u.x / 3) | 0, cy = (u.y / 3) | 0; let best = null, bd = R, busy = false;
  for (let j = cy - rc; j <= cy + rc; j++) for (let i = cx - rc; i <= cx + rc; i++) {
    const a = G.cells.get(j * G.cw + i); if (!a) continue;
    for (const o of a) {
      if (o.owner === u.owner || o.dead || allied(u.owner, o.owner) || !hostile(u.owner, o.owner)) continue;
      const d = Math.hypot(o.x - u.x, o.y - u.y); if (d >= R) continue;
      if (o.type === 'soldier' && o.d && !o.d.dead && o.d !== u && attackersOn(o, u) >= 2) { busy = true; continue; }      // max 2 attaquants contre 1 soldat
      if (d < bd) { bd = d; best = o; }
    }
  }
  return { best, busy };
}
function separate(u, dt) {      // les soldats ne se superposent pas : ils s'écartent doucement
  const cx = (u.x / 3) | 0, cy = (u.y / 3) | 0; let px = 0, py = 0;
  for (let j = cy - 1; j <= cy + 1; j++) for (let i = cx - 1; i <= cx + 1; i++) {
    const a = G.cells.get(j * G.cw + i); if (!a) continue;
    for (const o of a) if (o !== u && !o.dead && o.type === 'soldier') {
      const dx = u.x - o.x, dy = u.y - o.y, d = Math.hypot(dx, dy);
      if (d < 0.8) { if (d < 0.001) { const a = Math.random() * 6.283; px += Math.cos(a); py += Math.sin(a); } else { const f = (0.8 - d) / d; px += dx * f; py += dy * f; } }
    }
  }
  if (px || py) {
    const pm = Math.hypot(px, py); if (pm > 0.5) { px *= 0.5 / pm; py *= 0.5 / pm; }      // foule dense (400+ soldats) : la poussée est plafonnée, sinon elle bloque la marche
    const nx = u.x + px * 6 * dt, ny = u.y + py * 6 * dt, rx = Math.round(nx), ry = Math.round(ny), b = G.grid[ry]?.[rx];
    if (GameMap.passable(rx, ry) && !solidAt(rx, ry) && !(b && b.owner !== u.owner && !allied(u.owner, b.owner))) { u.x = nx; u.y = ny; }
  }
}
// ----- contournement des lacs et des mers : si un soldat (ou canon, char…) est bloqué sur la plage en allant tout droit, il suit un vrai chemin autour de l'eau -----
const PFC = new Map(); let pfT = -1, pfN = 0;
function pathField(tx, ty) {      // champ de distance vers la cible (partagé entre tous les soldats qui vont au même endroit, gardé 8 s)
  if (pfT !== G.time) { pfT = G.time; pfN = 0; }
  const key = tx + ',' + ty, c = PFC.get(key);
  if (c && G.time >= c.t && G.time - c.t < 8) return c.f;
  if (pfN >= 2) return undefined;      // on ne calcule pas plus de 2 chemins à la fois (le soldat réessaiera à l'image suivante)
  pfN++;
  let f = null; for (let r = 0; r <= 3 && !f; r++) for (let dy = -r; dy <= r && !f; dy++) for (let dx = -r; dx <= r && !f; dx++) if (Math.max(Math.abs(dx), Math.abs(dy)) === r && GameMap.passable(tx + dx, ty + dy)) f = makeField(tx + dx, ty + dy);
  if (PFC.size > 10) PFC.delete(PFC.keys().next().value);
  PFC.set(key, { f, t: G.time }); return f;
}
function straightClear(x0, y0, x1, y1) { const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / 0.6); for (let i = 1; i <= n; i++) { const k = i / n; { const cx = Math.round(x0 + (x1 - x0) * k), cy = Math.round(y0 + (y1 - y0) * k); if (!GameMap.passable(cx, cy) || solidAt(cx, cy)) return false; } } return true; }
function stepPath(u, tx, ty, s, dt) {      // renvoie true s'il a avancé en suivant le chemin ; false = reprendre la marche directe
  u.pmT = (u.pmT || 0) + dt; if (u.pmT > 25 || straightClear(u.x, u.y, tx, ty)) { u.pm = false; u.stk = 0; return false; }
  const f = pathField(Math.round(tx), Math.round(ty)); if (f === undefined) return true;      // en attente de calcul : on ne bouge pas cette image
  const W = CFG.W, cx = Math.round(u.x), cy = Math.round(u.y), here = f ? f[cy * W + cx] : -1;
  if (!f || here < 0) { u.pm = false; u.stk = 0; u.nop = G.time + 3; return false; }      // la cible est inatteignable à pied (autre île…)
  if (here === 0) { u.pm = false; u.stk = 0; return false; }
  let best = null, bv = here; for (const [dx, dy] of DIRS) { const nx = cx + dx, ny = cy + dy; if (!GameMap.inb(nx, ny)) continue; const v = f[ny * W + nx]; if (v >= 0 && v < bv) { bv = v; best = [nx, ny]; } }
  if (!best) { u.pm = false; u.stk = 0; return false; }
  const ddx = best[0] - u.x, ddy = best[1] - u.y, dd = Math.hypot(ddx, ddy) || 1, st = Math.min(s, dd); u.x += ddx / dd * st; u.y += ddy / dd * st; return true;
}
function moveToward(u, tx, ty, speed, dt) {
  const dx = tx - u.x, dy = ty - u.y, d = Math.hypot(dx, dy), s = speed * dt;
  const land = (u.type === 'soldier' || u.type === 'civilian' || u.type === 'cannon' || u.type === 'tank') && GameMap.passable(Math.round(u.x), Math.round(u.y));      // soldats et villageois ne marchent jamais sur l'eau
  if (land && u.pm && d > 0.5 && stepPath(u, tx, ty, s, dt)) return false;
  const inside = land && solidAt(Math.round(u.x), Math.round(u.y));      // déjà dans un bâtiment (posé juste là) : il peut en sortir
  const ok = (x, y) => !land || (GameMap.passable(Math.round(x), Math.round(y)) && (inside || !solidAt(Math.round(x), Math.round(y))));
  const arrive = d <= s, nx = arrive ? tx : u.x + dx / d * s, ny = arrive ? ty : u.y + dy / d * s;
  if (ok(nx, ny)) { u.x = nx; u.y = ny; if (u.stk) u.stk = Math.max(0, u.stk - dt); return arrive; }
  const ox = u.x, oy = u.y;
  if (ok(nx, u.y)) u.x = nx; else if (ok(u.x, ny)) u.y = ny;      // on glisse le long du bord
  if (land && d > 2.5 && Math.hypot(u.x - ox, u.y - oy) < s * 0.5) { u.stk = (u.stk || 0) + dt; if (u.stk > 0.5 && G.time >= (u.nop || 0)) { u.pm = true; u.pmT = 0; } }      // coincé sur la plage : on cherche un chemin
  return false;
}
function stepCivil(u, dt) {
  if (u.role === 'doctor') {      // le médecin suit le soldat blessé le plus proche et soigne autour de lui
    u.sc -= dt;
    if (u.sc <= 0) {
      u.sc = 0.5; u.heal = null; let bd = 30;
      for (const o of G.units) if (o.owner === u.owner && o.type === 'soldier' && o.hp < o.max) {
        const d = Math.hypot(o.x - u.x, o.y - u.y);
        if (d < 3) o.hp = Math.min(o.max, o.hp + 2);
        if (d < bd) { bd = d; u.heal = o; }
      }
    }
    if (u.heal && !u.heal.dead) { if (Math.hypot(u.heal.x - u.x, u.heal.y - u.y) > 1.5) moveToward(u, u.heal.x, u.heal.y, 2, dt); return; }
  }
  if (!u.tg) {      // les villageois se promènent sur tout le territoire (pas seulement près du château)
    if (Math.random() < dt * 0.4) { const W = CFG.W; for (let i = 0; i < 10; i++) { const x = Math.round(u.x + rnd(-14, 14)), y = Math.round(u.y + rnd(-14, 14)); if (GameMap.inb(x, y) && GameMap.passable(x, y) && G.terr[y * W + x] === u.owner && !G.grid[y][x]) { u.tg = { x, y }; u.tgT = 14; break; } } }
    return;
  }
  if (moveToward(u, u.tg.x, u.tg.y, 0.8, dt) || (u.tgT -= dt) <= 0) u.tg = null;
}
function wander(u, dt) {      // les soldats se baladent sur tout leur territoire ; s'ils sont dehors (après une guerre), ils rentrent
  const W = CFG.W; u.wcd = (u.wcd === undefined ? Math.random() * 3 : u.wcd) - dt;
  const here = GameMap.inb(Math.round(u.x), Math.round(u.y)) ? G.terr[Math.round(u.y) * W + Math.round(u.x)] : -1, outside = here !== u.owner;
  if (u.wcd <= 0 || (outside && !u.wt)) {
    u.wcd = 1.5 + Math.random() * 3.5; u.wt = null; const R = outside ? 30 : 14;
    for (let i = 0; i < (outside ? 40 : 10); i++) { const x = Math.round(u.x + (Math.random() - 0.5) * 2 * R), y = Math.round(u.y + (Math.random() - 0.5) * 2 * R); if (GameMap.inb(x, y) && GameMap.passable(x, y) && G.terr[y * W + x] === u.owner && !G.grid[y][x]) { u.wt = [x, y]; u.wtT = 20; break; } }
    if (!u.wt && outside) { const bs = G.players[u.owner].base; u.wt = [bs.x + rnd(-3, 3), bs.y + 3]; u.wtT = 30; }
  }
  if (u.wt) { if (Math.hypot(u.wt[0] - u.x, u.wt[1] - u.y) < 0.3 || (u.wtT -= dt) <= 0) u.wt = null; else moveToward(u, u.wt[0], u.wt[1], CFG.soldierSpeed * (outside ? 0.8 : 0.35), dt); }
}
function stepUnit(u, dt) {
  if (u.dead) return;
  u.cd -= dt;
  if (u.type === 'civilian') return stepCivil(u, dt);
  u.sc -= dt;
  if (u.sc <= 0) {
    u.sc = 0.15 + Math.random() * 0.1;
    u.ag = G.gens.some(g => g.owner === u.owner && g !== u && Math.hypot(g.x - u.x, g.y - u.y) < 6);
    if (u.d && (u.d.dead || Math.hypot(u.d.x - u.x, u.d.y - u.y) > 2.4)) { if (u.d.d === u) u.d.d = null; u.d = null; }   // duel terminé
    u.foe = null; u.busy = false; u.chase = null;
    if (!u.d) {
      const r = findFoe(u, 1.6);
      if (r.best) { u.foe = r.best; if (r.best.type === 'soldier') { u.d = r.best; if (!r.best.d || r.best.d.dead) r.best.d = u; } }   // 1 soldat contre 1 soldat
      else if (r.busy) u.busy = true;                                      // tous les ennemis sont en duel : j'attends mon tour
      else if (!u.field) { const c = findFoe(u, 6); if (c.best && c.best.type === 'soldier') u.chase = c.best; }   // défense : on va aider
    }
  }
  const foe = (u.d && !u.d.dead) ? u.d : (u.foe && !u.foe.dead && u.foe.type !== 'soldier' ? u.foe : null), dmg = u.dmg + (u.ag ? 1 : 0);
  if (foe) { if (u.cd <= 0) { hit(foe, dmg, u.owner); u.cd = CFG.hitEvery; } separate(u, dt); return; }
  if (u.busy && !u.field) { separate(u, dt); return; }      // en attaque on n'attend pas : on avance vers le château pendant que les camarades se battent                                  // en attente, il reprendra la place d'un camarade tombé
  if (u.chase && !u.chase.dead) { moveToward(u, u.chase.x, u.chase.y, CFG.soldierSpeed, dt); separate(u, dt); return; }
  const tx = Math.round(u.x), ty = Math.round(u.y), W = CFG.W;
  for (const [dx, dy] of DIRS) {        // le château ennemi collé à nous : on le casse
    const b = G.grid[ty + dy]?.[tx + dx];
    if (b && b.owner !== u.owner && !allied(u.owner, b.owner) && b.type === 'base') { if (u.cd <= 0) { hit(b, dmg, u.owner); u.cd = CFG.hitEvery; } separate(u, dt); return; }
  }
  if (u.sq && !u.field && squadStep(u, dt)) return;      // en colonne (marche ou patrouille)
  if (!u.field) { if (u.push) crawl(u, dt); else wander(u, dt); conquer(u, dt); separate(u, dt); return; }
  if (u.fx || u.fy) {      // en formation mais coincé (la case décalée est dans l'eau, un mur, la foule…) : il lâche la formation et suit le chemin tout seul
    u.fT = (u.fT || 0) + dt; if (u.fT >= 1.2) { if (u.fX !== undefined && Math.hypot(u.x - u.fX, u.y - u.fY) < 0.6) { u.fx = 0; u.fy = 0; } u.fX = u.x; u.fY = u.y; u.fT = 0; }
  }
  let fx = u.fx || 0, fy = u.fy || 0, ax = tx, ay = ty; if (fx || fy) { ax = Math.round(u.x - fx); ay = Math.round(u.y - fy); if (!GameMap.inb(ax, ay) || !(u.field[ay * W + ax] >= 0)) { ax = tx; ay = ty; fx = 0; fy = 0; } }      // en formation : on suit le chemin avec le « centre » du groupe, et chacun garde sa place
  const here = u.field[ay * W + ax];
  if (here !== undefined && here < 0) {      // posé sur une case que le chemin évite (contre/dans un château, poussé par la foule) : il en sort au lieu de perdre son ordre
    let bx = -1, by = -1, bd = 1e9; for (let r = 1; r <= 4 && bd === 1e9; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const x = ax + i, y = ay + j; if (!GameMap.inb(x, y) || !(u.field[y * W + x] >= 0)) continue; const d = Math.hypot(x - u.x, y - u.y); if (d < bd) { bd = d; bx = x; by = y; } }
    if (bx < 0) { u.field = null; return; }
    moveToward(u, bx, by, CFG.soldierSpeed, dt); separate(u, dt); return;
  }
  if (here === undefined || here <= 0) { u.field = null; return; }
  let best = null, bv = here;
  for (const [dx, dy] of DIRS) { const nx = ax + dx, ny = ay + dy; if (!GameMap.inb(nx, ny)) continue; const v = u.field[ny * W + nx]; if (v >= 0 && v < bv && !(G.grid[ny][nx] && G.grid[ny][nx].type === 'base') && !solidAt(nx, ny)) { bv = v; best = [nx, ny]; } }      // les soldats contournent les châteaux et les bâtiments
  if (!best) { u.field = null; return; }
  const wb = G.grid[best[1]][best[0]];
  if (wb && wb.owner !== u.owner && !allied(u.owner, wb.owner) && wb.cat === 'wall') { if (u.cd <= 0) { hit(wb, dmg, u.owner); u.cd = CFG.hitEvery; } separate(u, dt); return; }   // un mur barre la route : on le casse
  const kx = (fx || fy) && GameMap.passable(Math.round(best[0] + fx), Math.round(best[1] + fy)) ? fx : 0, ky = kx ? fy : 0;
  moveToward(u, best[0] + u.ox + kx, best[1] + u.oy + ky, CFG.soldierSpeed, dt); conquer(u, dt); separate(u, dt);     // chacun sa trajectoire : ils ne se touchent pas
}
// Conquête de terrain : un soldat qui se tient sur le territoire ennemi (sans combat) le prend case par case, bâtiments compris
function conquer(u, dt) {
  u.cqT = (u.cqT || 0) - dt; if (u.cqT > 0) return;
  const W = CFG.W, x = Math.round(u.x), y = Math.round(u.y), o = G.terr[y * W + x];
  if (o < 0 || o === u.owner || !G.players[o] || !G.players[o].alive || allied(u.owner, o) || !hostile(u.owner, o) || !isAtk(u.owner, o)) return;      // on ne vole que le pays qu'on attaque (et seulement en guerre) : traverser un 3e pays ne prend rien
  u.cqT = 0.7;
  for (const [dx, dy] of [[0, 0], ...DIRS]) {
    const nx = x + dx, ny = y + dy; if (!GameMap.inb(nx, ny)) continue;
    const k = ny * W + nx; if (G.terr[k] !== o) continue;
    const b = G.grid[ny][nx]; if (b && b.type === 'base') continue;
    if (b) b.owner = u.owner; G.terr[k] = u.owner;
  }
  G.players[o].hitT = G.time; G.tv++;      // le pays attaqué clignote en rouge
}
function crawl(u, dt) {      // arrivé sur le terrain ennemi, le soldat continue d'avancer de case en case
  const W = CFG.W, x = Math.round(u.x), y = Math.round(u.y), o = G.terr[y * W + x];
  if (o < 0 || o === u.owner || allied(u.owner, o) || !isAtk(u.owner, o) || !hostile(u.owner, o)) { u.cw = null; u.push = false; return; }
  if (!u.cw || (Math.abs(u.cw[0] + u.ox - u.x) < 0.15 && Math.abs(u.cw[1] + u.oy - u.y) < 0.15)) {
    u.cw = null; const c = [];
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const nx = x + i, ny = y + j; if (GameMap.passable(nx, ny) && G.terr[ny * W + nx] === o && !(G.grid[ny][nx] && G.grid[ny][nx].type === 'base') && (i || j)) c.push([nx, ny]); }
    if (c.length) u.cw = c[rnd(0, c.length - 1)];
  }
  if (u.cw) moveToward(u, u.cw[0] + u.ox, u.cw[1] + u.oy, CFG.soldierSpeed * 0.7, dt);
}

function update(dt) {
  G.time += dt; stepGrabs(); stepAlliances(dt); checkLand(dt);
  if (!G.tuto && G.players[0].alive && (G.xpT += dt) >= 10) { G.xpT -= 10; addXp(1); }   // XP : 1 toutes les 10 s de survie
  for (const p of G.players) {
    if (!p.alive) continue;
    p.pt = (p.pt || 0) + dt;      // villageois et château : toutes les 2 s
    if (p.pt >= CFG.baseEvery) {
      p.pt -= CFG.baseEvery; let w = 0;
      for (const u of G.units) if (u.owner === p.id && u.type === 'civilian' && (u.role === 'villager' || u.role === 'farmer')) w++;
      const g = (CFG.baseIncome + w * CFG.incomeCivilian) * CFG.baseEvery * (p.bot ? p.L.inc : 1); p.gold += g; if (p.id === 0) { fx(p.base, '+' + Math.round(g)); sfx.coin(); }
    }
    if (p.bot && !G.tuto && (p.botT -= dt) <= 0) { p.botT = p.L.think; botThink(p); }
  }
  for (const b of G.blds) {        // fermes (2 s) et usines (4 s)
    const it = ITEMS[b.type];
    const per = b.cat === 'farm' ? 2 : 4;      // les fermes paient toutes les 2 s, les usines toutes les 4 s (même or par seconde qu'avant)
    if (it && it.rate && (b.t += dt) >= per) {
      b.t -= per; const g = it.rate * per * (b.cat === 'farm' ? farmBonus(b.owner) : 1);
      G.players[b.owner].gold += g; if (b.owner === 0) fx(b, '+' + Math.round(g));
    }
  }
  if ((G.cellT -= dt) <= 0) { G.cellT = 0.2; rebuildCells(); }
  if (G.pend.length) {      // le terrain s'étale case par case
    const keep = [];
    for (const e of G.pend) {
      if (e.at > G.time) { keep.push(e); continue; }
      G.rsv.delete(e.k);
      if (G.terr[e.k] < 0 && G.players[e.id].alive) { G.terr[e.k] = e.id; G.tv++; if (e.id === 0) G.pops.push({ x: e.k % CFG.W, y: (e.k / CFG.W) | 0, t: 0.5 }); }
    }
    G.pend = keep;
  }
  if (G.pops.length) G.pops = G.pops.filter(p => (p.t -= dt) > 0);
  updateBoats(dt);
  stepSquads(dt);
  [...G.units].forEach(u => stepUnit(u, dt));
  if (G.mark && (G.mark.t -= dt) <= 0) G.mark = null;
  G.fx = G.fx.filter(f => (f.t -= dt) > 0);
}

const ownTiles = id => { const a = []; for (let k = 0; k < G.terr.length; k++) if (G.terr[k] === id) a.push(k); return a; };
function hasFree(id) {   // reste-t-il du terrain libre collé à ton territoire ?
  const { W, H } = CFG;
  for (let k = 0; k < W * H; k++) if (G.terr[k] === id) {
    const x = k % W, y = (k / W) | 0;
    for (const [dx, dy] of DIRS) if (GameMap.claimable(x + dx, y + dy) && G.terr[(y + dy) * W + x + dx] < 0) return true;
  }
  return false;
}
// Extension : agrandit ton territoire de 10x10 cases libres (les plus proches du point visé, collées à ton territoire) pour 20 or, case par case
function expandAt(id, tx, ty, n = CFG.extendTiles) {
  const p = G.players[id], { W, H } = CFG;
  if (p.gold < CFG.extendCost) return false;
  const gx = tx ?? p.base.x, gy = ty ?? p.base.y, fr = new Set(), picked = [];
  const addNb = k => { const x = k % W, y = (k / W) | 0; for (const [dx, dy] of DIRS) { const nx = x + dx, ny = y + dy; if (!GameMap.claimable(nx, ny)) continue; const nk = ny * W + nx; if (G.terr[nk] < 0 && !G.rsv.has(nk)) fr.add(nk); } };
  for (let k = 0; k < W * H; k++) if (G.terr[k] === id) addNb(k);
  if (!fr.size) return false;
  let c0 = -1, cd = 1e9; for (const k of fr) { const dd = Math.hypot((k % W) - gx, ((k / W) | 0) - gy); if (dd < cd) { cd = dd; c0 = k; } }
  const cx = c0 % W, cy = (c0 / W) | 0, d = k => { const dx = Math.abs((k % W) - cx), dy = Math.abs(((k / W) | 0) - cy); return Math.max(dx, dy) + (dx + dy) * 0.01; };   // un bloc carré compact autour du point le plus proche (jamais une ligne)
  for (let i = 0; i < n && fr.size; i++) {
    let bk = -1, bd = 1e9; for (const k of fr) { const dd = d(k); if (dd < bd) { bd = dd; bk = k; } }
    fr.delete(bk); G.rsv.add(bk); picked.push(bk); addNb(bk);
  }
  picked.forEach((k, i) => G.pend.push({ k, id, at: G.time + 0.015 * (i + 1) }));
  p.gold -= CFG.extendCost; return true;
}
function neighborsOf(id, withAllies) {   // pays voisins = pays dont une case touche une case du pays id
  const { W, H } = CFG, s = new Set();
  for (let k = 0; k < W * H; k++) if (G.terr[k] === id) {
    const x = k % W, y = (k / W) | 0;
    for (const [dx, dy] of DIRS) if (GameMap.inb(x + dx, y + dy)) { const o = G.terr[(y + dy) * W + x + dx]; if (o >= 0 && o !== id && G.players[o].alive && (withAllies || !allied(id, o))) s.add(o); }
  }
  return [...s];
}
function attackBorder(id, tid, pct) {    // envoie des soldats à la frontière : ils prennent le terrain ennemi en y marchant (ils ne disparaissent pas)
  const { W, H } = CFG;
  if (!neighborsOf(id).includes(tid)) return 0;
  markAtk(id, tid);
  const bs = G.players[id].base; let best = -1, bd = 1e9;
  for (let k = 0; k < W * H; k++) {
    if (G.terr[k] !== tid) continue;
    const x = k % W, y = (k / W) | 0; if (!GameMap.passable(x, y) || (G.grid[y][x] && G.grid[y][x].type === 'base')) continue;
    if (!DIRS.some(([dx, dy]) => GameMap.inb(x + dx, y + dy) && G.terr[(y + dy) * W + x + dx] === id)) continue;
    const d = Math.hypot(x - bs.x, y - bs.y); if (d < bd) { bd = d; best = k; }
  }
  if (best < 0) return 0;
  const f = makeField(best % W, (best / W) | 0); if (!f) return 0;
  const s = G.units.filter(u => u.owner === id && u.type === 'soldier' && !u.d && !u.mar && !u.crew), n = Math.min(s.length, Math.ceil(s.length * pct));
  s.slice(0, n).forEach(u => { u.field = f; u.push = true; });
  if (id === 0 && n) { G.mark = { x: best % W, y: (best / W) | 0, t: 1 }; G.sent++; sfx.horn(); }
  return n;
}

// ===== XP et recherche =====
let resOfItem = t => { const it = ITEMS[t]; if (!it || it.tier === 1) return null; return it.cat === 'train' ? 'sol' + (it.tier - 1) : t; };
let resOfKind = k => k > 0 ? 'sol' + k : null;
const resOfRole = r => r === 'farmer' ? 'vil_farmer' : r === 'doctor' ? 'vil_doctor' : null;
let _rm = null;      // recherche des bots : chaque pays a son propre avancement (adv), plus ou moins avancé que le joueur
const botXp = p => p.adv * ((G.free ? 1500 : Math.max(Save.get('xp', 0), spentXp())) + 150 + G.time * 0.5);
let isOpen = (id, rid) => {
  if (!rid) return true;
  const p = G.players[id], base = G.res.has(rid);
  if (!p || !p.bot || p.adv === undefined || G.tuto) return G.free || base;
  if (!_rm || _rm.n !== RESEARCH.length) { _rm = new Map(RESEARCH.map(r => [r.id, r])); _rm.n = RESEARCH.length; }
  const r = _rm.get(rid); return r ? r.xp <= botXp(p) : (G.free || base);
};
function addXp(n) { if (G.tuto || G.free) return; G.xp += n; Save.set('xp', Save.get('xp', 0) + n); }
const spentXp = () => { const have = Save.get('research', []); return RESEARCH.reduce((s, r) => s + (have.includes(r.id) ? r.xp : 0), 0); };
const xpAvail = () => Save.get('xp', 0) - spentXp();      // XP gagnée - XP dépensée en recherche
function unlockResearch(r) {
  const have = Save.get('research', []);
  if (have.includes(r.id) || (r.req && !have.includes(r.req)) || xpAvail() < r.xp) return false;
  Save.set('research', [...have, r.id]); G.res = new Set(Save.get('research', [])); return true;
}

// ===== Suppression d'une construction (50 % remboursés) =====
function demolish(id, b) {
  if (!b || b.owner !== id || b.type === 'base') return false;
  const it = ITEMS[b.type]; G.players[id].gold += Math.floor((it ? it.cost : 0) / 2);
  G.blds.splice(G.blds.indexOf(b), 1); cellsOf(b).forEach(([cx, cy]) => G.grid[cy][cx] = null);
  G.boats = G.boats.filter(x => x.port !== b); if (G.selected === b) G.selected = null; return true;
}

// ===== Ports et bateaux =====
function dockOf(port) {      // case d'eau collée au port (sur n'importe quel côté du fort) + direction pour la passerelle
  for (const [cx, cy] of cellsOf(port)) for (const [dx, dy] of DIRS) { const x = cx + dx, y = cy + dy; if (GameMap.inb(x, y) && GameMap.tiles[y][x].t === 1) return [x, y, dx, dy]; }
  return null;
}
const boatsOf = port => G.boats.filter(b => b.port === port);
function waterField(tx, ty) {
  const { W, H } = CFG, f = new Int32Array(W * H).fill(-1); f[ty * W + tx] = 0; const q = [ty * W + tx];
  for (let i = 0; i < q.length; i++) { const k = q[i], x = k % W, y = (k / W) | 0; for (const [dx, dy] of DIRS) { const nx = x + dx, ny = y + dy; if (GameMap.inb(nx, ny) && GameMap.tiles[ny][nx].t === 1 && f[ny * W + nx] < 0) { f[ny * W + nx] = f[k] + 1; q.push(ny * W + nx); } } }
  return f;
}
function buyBoat(id, port, idx, fish) {         // renvoie true ou la raison de l'échec
  const p = G.players[id], spec = (fish ? FBOATS : BOATS)[idx], { W } = CFG;
  if (G.boats.length >= 400) return 'Il y a déjà 400 bateaux sur la carte (maximum)';
  if (!isOpen(id, idx ? (fish ? 'fboat' : 'boat') + (idx + 1) : null)) return LOCKMSG;
  if (p.gold < spec.cost) return 'Pas assez d’or (' + spec.cost + ' 💰)';
  if (boatsOf(port).length >= (fish ? 1 : 2)) return fish ? 'Ce port a déjà son bateau de pêche' : 'Ce port a déjà ses 2 bateaux';
  const d = dockOf(port); if (!d) return 'Pas d’eau à côté de ce port';
  if (fish && spec.sea && !GameMap.sea.has(GameMap.wid[d[1] * W + d[0]])) return 'Ce bateau ne va qu’en mer (ce port est sur un lac)';
  p.gold -= spec.cost;
  const b = { owner: id, kind: fish ? 'fish' : 'war', port, lvl: idx, spec, x: d[0] + 0.0, y: d[1] + 0.0, dock: d, cargo: [], cap: fish ? 0 : spec.cap, ph: 'idle', t: 0, dir: 1 };
  G.boats.push(b); if (fish) startFish(b); if (id === 0) sfx.built('mport'); return true;
}
function startFish(b) {      // choisit un coin de pêche à quelques cases du port (plus court sur un lac) et prépare le trajet
  const { W } = CFG, sea = GameMap.sea.has(GameMap.wid[b.dock[1] * W + b.dock[0]]), D = sea ? 12 : 5, start = b.dock[1] * W + b.dock[0];
  const par = new Map([[start, -1]]), dep = new Map([[start, 0]]), q = [start]; let far = start;
  for (let i = 0; i < q.length; i++) {
    const k = q[i], x = k % W, y = (k / W) | 0; if (dep.get(k) > dep.get(far)) far = k; if (dep.get(k) >= D) continue;
    for (const [dx, dy] of DIRS) { const nx = x + dx, ny = y + dy; if (!GameMap.inb(nx, ny) || GameMap.tiles[ny][nx].t !== 1) continue; const nk = ny * W + nx; if (!par.has(nk)) { par.set(nk, k); dep.set(nk, dep.get(k) + 1); q.push(nk); } }
  }
  const path = []; for (let k = far; k !== -1; k = par.get(k)) path.unshift([k % W, (k / W) | 0]);
  Object.assign(b, { path, tOut: sea ? 6 : 3, tFish: 3, ph: 'out', t: 0 });       // aller 6 s + pêche 3 s + retour 6 s = 15 s (plus court sur un lac)
}
function updateBoats(dt) {
  for (const b of G.boats) {
    if (b.port.owner !== b.owner) { b.owner = b.port.owner; b.cargo = []; }
    if (b.kind === 'fish') {
      b.t += dt; const n = b.path.length - 1;
      if (b.ph === 'out' || b.ph === 'back') {
        const fr = Math.min(1, b.t / b.tOut), pf = (b.ph === 'out' ? fr : 1 - fr) * n, i = Math.min(n - 1, Math.floor(pf)), a = b.path[i], c = b.path[Math.min(n, i + 1)];
        if (n > 0) { b.x = a[0] + (c[0] - a[0]) * (pf - i); b.y = a[1] + (c[1] - a[1]) * (pf - i); b.dir = c[0] >= a[0] ? 1 : -1; if (b.ph === 'back') b.dir = -b.dir; }
        if (b.t >= b.tOut) { b.t = 0; if (b.ph === 'out') b.ph = 'fish'; else { G.players[b.owner].gold += b.spec.gain; if (b.owner === 0) { fx(b.port, '+' + b.spec.gain + ' 🐟'); sfx.coin(); } b.ph = 'out'; } }
      } else if (b.t >= b.tFish) { b.t = 0; b.ph = 'back'; }
    } else if (b.ph === 'sail') {
      const W = CFG.W, cx = Math.round(b.x), cy = Math.round(b.y), here = b.f[cy * W + cx];
      if (here === undefined || here <= 0) { disembark(b); continue; }
      let best = null, bv = here; for (const [dx, dy] of DIRS) { const nx = cx + dx, ny = cy + dy; if (!GameMap.inb(nx, ny)) continue; const v = b.f[ny * W + nx]; if (v >= 0 && v < bv) { bv = v; best = [nx, ny]; } }
      if (!best) { b.ph = 'idle'; continue; }
      b.dir = best[0] > b.x ? 1 : best[0] < b.x ? -1 : b.dir; moveToward(b, best[0], best[1], 2.4, dt);
    }
  }
}
function embark(id, boat, pct) {       // les soldats les plus proches montent à bord
  const pool = G.units.filter(u => u.owner === id && u.type === 'soldier').sort((a, c) => Math.hypot(a.x - boat.x, a.y - boat.y) - Math.hypot(c.x - boat.x, c.y - boat.y));
  const n = Math.min(boat.cap - boat.cargo.length, Math.ceil(pool.length * pct)), take = pool.slice(0, Math.max(0, n)); if (!take.length) return 0;
  const set = new Set(take); take.forEach(u => { if (u.d && u.d.d === u) u.d.d = null; u.d = null; u.field = null; u.foe = null; u.sq = null; u.mar = null; });
  G.units = G.units.filter(u => !set.has(u)); boat.cargo.push(...take); return take.length;
}
function planLanding(boat, tx, ty) {     // quelle case d'eau (même mer) touche la rive la plus proche de la cible ?
  const { W } = CFG, wb = GameMap.wid[Math.round(boat.y) * W + Math.round(boat.x)]; let best = null, bd = 1e9;
  for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) {
    const x = tx + i, y = ty + j; if (!GameMap.inb(x, y) || GameMap.tiles[y][x].t !== 1 || GameMap.wid[y * W + x] !== wb) continue;
    for (const [dx, dy] of DIRS) { const lx = x + dx, ly = y + dy; if (GameMap.passable(lx, ly)) { const d = Math.hypot(lx - tx, ly - ty); if (d < bd) { bd = d; best = { dock: [x, y], land: [lx, ly] }; } } }
  }
  return best;
}
function sendBoat(boat, tx, ty) {          // renvoie true ou la raison de l'échec
  const plan = planLanding(boat, tx, ty); if (!plan) return 'Aucune rive accessible par la mer près de cet endroit';
  const f = waterField(plan.dock[0], plan.dock[1]), W = CFG.W;
  if (f[Math.round(boat.y) * W + Math.round(boat.x)] < 0) return 'Pas de chemin par la mer jusque-là';
  Object.assign(boat, { f, land: plan.land, ph: 'sail' }); return true;
}
function disembark(b) {
  b.ph = 'idle'; if (!b.land || !b.cargo.length) return;      // (après le débarquement, le bateau rentre tout seul au port)
  const [lx, ly] = b.land, W = CFG.W, o = G.terr[ly * W + lx], id = b.owner, enemy = o >= 0 && o !== id && G.players[o].alive && !allied(id, o);
  if (o < 0) { claim(id, lx, ly, 5); if (id === 0) sfx.expand(); }      // terrain vide : on s'installe (territoire 10x10)
  const f = enemy ? makeField(G.players[o].base.x, G.players[o].base.y) : null;
  for (const u of b.cargo) { u.x = lx + (Math.random() - 0.5) * 0.8; u.y = ly + (Math.random() - 0.5) * 0.8; u.dead = false; u.field = f; G.units.push(u); }
  if (enemy) G.players[o].hitT = G.time;
  b.cargo = [];
  if (b.dock) { b.f = waterField(b.dock[0], b.dock[1]); b.land = null; b.ph = 'sail'; }
}

// ===== Menu du double-appui : prendre du terrain / attaquer par terre / bateau =====
function waterNear(x, y, r = 5) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (GameMap.inb(x + i, y + j) && GameMap.tiles[y + j][x + i].t === 1) return true; return false; }
function nearOwn(id, x, y, r = 10) { const { W } = CFG; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const xx = x + i, yy = y + j; if (GameMap.inb(xx, yy) && G.terr[yy * W + xx] === id) return true; } return false; }
function boatCan(b, tx, ty) { const plan = planLanding(b, tx, ty); if (!plan) return false; const f = waterField(plan.dock[0], plan.dock[1]); return f[Math.round(b.y) * CFG.W + Math.round(b.x)] >= 0; }
function warBoats(id) { return G.boats.filter(b => b.owner === id && b.kind === 'war'); }
function launchBoat(id, tx, ty, pct) {
  if (GameMap.inb(tx | 0, ty | 0)) markAtk(id, G.terr[(ty | 0) * CFG.W + (tx | 0)]);      // un bateau libre embarque des soldats et part vers la cible : il prend du terrain et dépose les soldats (qui attaquent si c'est un pays ennemi)
  const all = warBoats(id); if (!all.length) return 'Tu n’as pas de bateau : achète-en un dans un port 🔨';
  const free = all.filter(b => b.ph === 'idle' && !b.cargo.length); if (!free.length) return 'Tes bateaux sont déjà en mer';
  const ok = free.filter(b => boatCan(b, tx, ty)).sort((a, c) => Math.hypot(a.x - tx, a.y - ty) - Math.hypot(c.x - tx, c.y - ty)); if (!ok.length) return 'Aucun de tes bateaux ne peut rejoindre cette rive par la mer';
  const b = ok[0], n = embark(id, b, pct); if (!n) return 'Pas de soldat libre à embarquer';
  const r = sendBoat(b, tx, ty); if (r !== true) { for (const u of b.cargo) { u.x = b.x; u.y = b.y; G.units.push(u); } b.cargo = []; return r; }
  if (id === 0) { G.mark = { x: tx, y: ty, t: 1 }; G.sent++; sfx.horn(); } return n;
}

// Épée sur terrain libre : les soldats marchent jusqu'au bord et récoltent le terrain (10x10)
function grabLand(id, tx, ty, pct) {      // renvoie le nombre de soldats envoyés ; 0 = aucun soldat ; -1 = du terrain libre existe mais aucun soldat ne peut l'atteindre
  const { W, H } = CFG, cand = new Map();
  for (let k = 0; k < W * H; k++) if (G.terr[k] === id) {
    const x = k % W, y = (k / W) | 0;
    for (const [dx, dy] of DIRS) { const nx = x + dx, ny = y + dy; if (!GameMap.claimable(nx, ny)) continue; const nk = ny * W + nx; if (G.terr[nk] >= 0 || G.rsv.has(nk) || cand.has(nk)) continue; cand.set(nk, Math.hypot(nx - tx, ny - ty)); }
  }
  if (!cand.size) return -1;
  const all = G.units.filter(u => u.owner === id && u.type === 'soldier' && !u.d && !u.crew && !u.dead && !u.mar);
  if (!all.length) return 0;
  const order = [...cand.entries()].sort((a, b) => a[1] - b[1]).slice(0, 400);      // le terrain libre le plus proche du clic d'abord (même si le tout premier est inatteignable : montagne, île…)
  let tries = 0;
  for (const [c0] of order) {
    const cx = c0 % W, cy = (c0 / W) | 0; if (!GameMap.passable(cx, cy)) continue; if (++tries > 12) break;
    const f = makeField(cx, cy); if (!f) continue;
    const s = all.filter(u => f[Math.round(u.y) * W + Math.round(u.x)] >= 0); if (!s.length) continue;
    const n = Math.max(1, Math.ceil(s.length * 0.1));   // 10 % des soldats (au moins 1)
    s.slice(0, n).forEach(u => { u.field = f; u.push = false; });
    (G.grabs = (G.grabs || [])).push({ id, x: cx, y: cy, tx, ty, t0: G.time });
    if (id === 0) { G.mark = { x: cx, y: cy, t: 1 }; G.sent++; sfx.horn(); }
    return n;
  }
  return -1;
}
function stepGrabs() {
  if (!G.grabs || !G.grabs.length) return;
  G.grabs = G.grabs.filter(a => {
    if (a.t0 > G.time || G.time - a.t0 > 90) return false;
    const here = G.units.some(u => u.owner === a.id && u.type === 'soldier' && Math.hypot(u.x - a.x, u.y - a.y) < 2.5);
    if (!here) return true;
    if (!expandAt(a.id, a.tx, a.ty) && a.id === 0) toast('Pas assez d’or pour prendre ce terrain (20 💰)');
    else if (a.id === 0) sfx.expand();
    return false;
  });
}
// Épée sur un pays ennemi : les soldats marchent jusqu'à son château et essaient de le détruire
function assaultCastle(id, tid, pct) {
  const { W } = CFG; if (!neighborsOf(id).includes(tid)) return 0;
  markAtk(id, tid);
  const b = G.players[tid].base; let f = null, tx = 0, ty = 0;
  for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, 1], [1, -1], [-1, -1], [0, 2], [0, -2], [2, 0], [-2, 0]]) { f = makeField(b.x + dx, b.y + dy); if (f && !(G.grid[b.y + dy]?.[b.x + dx])) { tx = b.x + dx; ty = b.y + dy; break; } f = null; }
  if (!f) return 0;
  const s = G.units.filter(u => u.owner === id && u.type === 'soldier' && !u.d && !u.mar && !u.crew && f[Math.round(u.y) * W + Math.round(u.x)] >= 0), n = Math.min(s.length, Math.ceil(s.length * pct));
  s.slice(0, n).forEach(u => { u.field = f; u.push = true; });
  if (id === 0 && n) { G.mark = { x: tx, y: ty, t: 1 }; G.sent++; sfx.horn(); }
  return n;
}

// Skins des bots : plus un skin coûte cher, plus il est rare (au-dessus de 55 💎 = rare : ~3 % de chance)
const skinChance = price => price > 55 ? 0.03 : Math.max(0.05, 0.5 * (1 - price / 70));
function botSkins() { let L; try { L = SKINS; } catch (e) { L = []; } const out = [], seen = new Set(); for (const s of L) if (Math.random() < skinChance(s.price)) { if (s.grp) { if (seen.has(s.grp)) continue; seen.add(s.grp); } out.push(s.id); } return out; }


// ===== Alliances =====
// Une alliance dure 2 min. Alliés : pas de combat, pas de vol de terrain (on peut traverser), et ils s'entraident contre un 3e pays.
const ALLY_TIME = 120, REQ_TIME = 20;
const akey = (a, b) => a < b ? a + '|' + b : b + '|' + a;
function allied(a, b) { if (a === b) return true; const x = G.al && G.al[akey(a, b)]; return !!x && x.until > G.time; }
function allyLeft(a, b) { const x = G.al && G.al[akey(a, b)]; return x ? Math.max(0, x.until - G.time) : 0; }
function botAccepts(b) { const p = G.players[b]; if (!p || !p.alive) return false; if ((G.grudge[b] || 0) > G.time) return false; return Math.random() < (G.time - (p.hitT || -99) < 25 ? 0.15 : 0.65); }
function makeAlliance(a, b, accepted) {
  G.al[akey(a, b)] = { until: G.time + ALLY_TIME, ask: false };
  for (const u of G.units) if (u.type === 'soldier' && (u.owner === a || u.owner === b)) { u.d = null; u.foe = null; u.chase = null; }
  if (a === 0 || b === 0) { const o = a === 0 ? b : a; toast(accepted ? '🤝 ' + G.players[o].name + ' a accepté votre demande' : '🤝 Alliance avec ' + G.players[o].name); sfx.horn && sfx.horn(); }
}
function proposeAlliance(from, to) {      // le joueur propose à un bot → réponse tout de suite ; un bot propose au joueur → enveloppe
  if (allied(from, to) || !G.players[to].alive) return;
  if (from === 0) { if (G.wait.some(w => w.to === to)) { toast('✉️ Votre demande a déjà été envoyée'); return; } G.wait.push({ to, kind: 'ask', at: G.time + 5 + Math.random() * 5 }); toast('✉️ Votre demande a été envoyée'); return; }
  if (to === 0) { if (G.env && G.env.other === from) return; if (G.envQ.some(e => e.other === from)) return; pushEnv({ kind: 'ask', other: from }); }
}
function pushEnv(e) { e.until = G.time + REQ_TIME; if (G.env) { G.envQ.push(e); } else G.env = e; }
function answerEnv(yes) {
  const e = G.env; if (!e) return; G.env = G.envQ.shift() || null; if (G.env) G.env.until = G.time + REQ_TIME;
  if (!G.players[e.other].alive) return;
  if (e.kind === 'ask') { if (yes) makeAlliance(0, e.other); return; }
  if (e.kind === 'help') { if (yes) helpAlly(e); return; }
  const x = G.al[akey(0, e.other)]; if (!x) return;
  if (yes) { G.wait.push({ to: e.other, kind: 'renew', at: G.time + 5 + Math.random() * 5 }); toast('✉️ Votre réponse a été envoyée'); }
}
function breakAlliance(a, b) {      // traître : l'alliance saute ; avec un pays frontalier, c'est la guerre (ses soldats peuvent à nouveau se battre)
  const o = a === 0 ? b : a, border = neighborsOf(a, true).includes(b);
  delete G.al[akey(a, b)]; if (a === 0) G.grudge[b] = G.time + 300;
  for (const u of G.units) if (u.type === 'soldier') { u.sc = 0; }
  if (a === 0) toast(border ? '🗡️ Trahison ! C’est la guerre avec ' + G.players[o].name : '🗡️ Alliance rompue avec ' + G.players[o].name);
  if (a === 0 && G.players[b]) G.players[b].hitT = G.time;
}
function helpAllies(tid) {      // le joueur attaque tid : ses alliés envoient des soldats aussi
  for (const p of G.players) if (p.alive && p.bot && p.id !== tid && allied(0, p.id) && !allied(p.id, tid)) {
    if (neighborsOf(p.id).includes(tid)) attackBorder(p.id, tid, 0.5); else if (G.players[tid].alive) sendArmy(p.id, G.players[tid].base.x, G.players[tid].base.y, 0.4);
  }
}
function helpAlly(e) {      // le joueur accepte d'aider son allié attaqué : il attaque l'agresseur (frontalier) ou envoie des soldats défendre l'allié
  const foe = G.players[e.foe], ally = G.players[e.other]; if (!foe || !foe.alive || !ally || !ally.alive || allied(0, e.foe)) return;
  if (typeof declare === 'function') declare(0, e.foe);
  if (neighborsOf(0).includes(e.foe)) { const n = attackBorder(0, e.foe, 0.5); toast(n ? '🛡️ Tu aides ' + ally.name + ' : tes soldats attaquent ' + foe.name : 'Pas de soldat libre'); }
  else { sendArmy(0, ally.base.x, ally.base.y, 0.4); toast('🛡️ Tes soldats vont défendre ' + ally.name + ' (pas de frontière avec ' + foe.name + ')'); }
}
let alT = 0;
function stepWait() {      // les bots mettent 5 à 10 s pour répondre
  if (!G.wait.length) return;
  G.wait = G.wait.filter(w => {
    if (w.at > G.time) return true;
    const nm = G.players[w.to].name;
    if (w.kind === 'ask') { if (allied(0, w.to)) return false; if (botAccepts(w.to)) makeAlliance(0, w.to, true); else toast('✉️ ' + nm + ' refuse l’alliance'); }
    else { const x = G.al[akey(0, w.to)]; if (!x || x.until <= G.time) return false; if (Math.random() < 0.85) { x.until += ALLY_TIME; x.ask = false; toast('🤝 ' + nm + ' a accepté de renouveler l’alliance'); } else toast('✉️ ' + nm + ' ne veut pas renouveler'); }
    return false;
  });
}
function stepAlliances(dt) {
  stepWait();
  if (G.env && G.env.until <= G.time) { G.env = G.envQ.shift() || null; if (G.env) G.env.until = G.time + REQ_TIME; }
  if ((alT += dt) < 1) return; alT = 0;
  for (const k of Object.keys(G.al)) {
    const x = G.al[k], [a, b] = k.split('|').map(Number), me = a === 0 || b === 0, o = a === 0 ? b : a;
    if (x.until <= G.time) { delete G.al[k]; if (me) toast('🤝 L’alliance avec ' + G.players[o].name + ' est terminée'); continue; }
    if (me && !x.ask && x.until - G.time <= REQ_TIME) { x.ask = true; pushEnv({ kind: 'renew', other: o }); }
  }
  if (G.tuto || G.over || G.time < 40) return;
  for (const p of G.players) if (p.id > 0 && p.alive && allied(0, p.id) && G.time - (p.hitT || -99) < 4 && p.hitBy !== undefined && p.hitBy !== 0 && p.hitBy !== p.id && G.players[p.hitBy] && G.players[p.hitBy].alive && !allied(0, p.hitBy) && G.time >= (p.helpAt || 0) && !(G.env && G.env.kind === 'help') && !G.envQ.some(q => q.kind === 'help')) { p.helpAt = G.time + 90; pushEnv({ kind: 'help', other: p.id, foe: p.hitBy }); }      // ton allié est attaqué : veux-tu l'aider ?
  if (G.time < (G.nextAsk || 0) || G.env || G.envQ.length) return;      // une demande d'alliance au plus toutes les 1,5 à 3 min (avant : une toutes les quelques secondes)
  for (const p of G.players) if (p.bot && p.alive && p.social && Math.random() < 0.02 && !allied(0, p.id) && (G.grudge[p.id] || 0) < G.time && (G.time - (G.players[0].hitT || -99)) > 0 && !(G.asked && G.asked[p.id] > G.time)) { proposeAlliance(p.id, 0); (G.asked = G.asked || {})[p.id] = G.time + 300; G.nextAsk = G.time + 90 + Math.random() * 90; break; }
}

// ===== Victoire : 60 % de la carte (cases de terre) =====
const WIN_PCT = 0.6; let lcT = 0;
function landTotal() { if (G.landGen !== G.gen) { G.landGen = G.gen; let n = 0; for (let y = 0; y < CFG.H; y++) for (let x = 0; x < CFG.W; x++) if (GameMap.tiles[y][x].t !== 1) n++; G.landN = n || 1; } return G.landN; }
function checkLand(dt) {
  if ((lcT += dt) < 1 || G.over || G.tuto) return; lcT = 0;
  const N = landTotal(), c = new Int32Array(G.players.length); for (let k = 0; k < G.terr.length; k++) { const o = G.terr[k]; if (o >= 0) c[o]++; }
  for (let i = 0; i < c.length; i++) if (G.players[i].alive && c[i] / N >= WIN_PCT) {
    if (i === 0) { G.over = 'VICTOIRE 🏆'; if (!G.free) { G.gems += 6; addGems(6); addWin(); addXp(250); } sfx.win(); }
    else { G.over = 'DÉFAITE 💀 (' + G.players[i].name + ' contrôle 60 % de la carte)'; sfx.lose(); }
    return;
  }
}


// ===== 🪖 Marche militaire : colonnes de 2 par 2 (groupes de 10 ou 20), canons derrière, patrouilles et repos en temps de paix =====
// Un « escadron » (G.sqs) a un point-guide (ax, ay) et un cap (hx, hy) ; chaque soldat a sa place dans la colonne, par rapport au guide.
//  • attaque : les soldats se rassemblent en colonnes (phase « rally »), puis tout le monde marche ensemble (phase « march ») ; à la frontière ennemie les colonnes se défont et la guerre commence
//  • paix : des groupes de 10 se reposent, d'autres font des rondes dans leur pays
const SQ = { on: false, peace: false, gap: 1.7, walk: 1.5, march: 3.4, cannon: 2.2 };
function sqSpot(x, y) {      // case libre (passable, sans bâtiment) la plus proche
  const rx = Math.round(x), ry = Math.round(y);
  for (let r = 0; r <= 4; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
    if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const cx = rx + i, cy = ry + j;
    if (GameMap.inb(cx, cy) && GameMap.passable(cx, cy) && !G.grid[cy][cx]) return [cx, cy];
  }
  return [rx, ry];
}
function sqSlot(S, i, can) {      // place du soldat n°i (2 par rang) ou du canon n°i (derrière la colonne)
  let lat, back;
  if (can) { lat = 0; back = Math.ceil(S.units.length / 2) * SQ.gap + 1.2 + i * 3; } else { lat = ((i & 1) - 0.5) * SQ.gap; back = (i >> 1) * SQ.gap; }
  return [S.ax - S.hx * back - S.hy * lat, S.ay - S.hy * back + S.hx * lat];
}
function sqTarget(S, i, can) {      // sa place dans la colonne ; si c'est de l'eau ou une montagne, on réduit la distance jusqu'à trouver de la terre (sinon le guide)
  let p = sqSlot(S, i, can); if (GameMap.passable(Math.round(p[0]), Math.round(p[1]))) return p;
  for (let k = 0.75; k > 0.05; k -= 0.25) { const q = [S.ax + (p[0] - S.ax) * k, S.ay + (p[1] - S.ay) * k]; if (GameMap.passable(Math.round(q[0]), Math.round(q[1]))) return q; }
  return [S.ax, S.ay];
}
function sqFollow(u, x, y, sp, dt, max) {
  const d = Math.hypot(x - u.x, y - u.y);
  if (d < 0.08) { u.x = x; u.y = y; return d; }
  moveToward(u, x, y, Math.min(max || 5.5, sp + d * 3), dt); return d;
}
function sqCannon(c, dt) {      // appelé par le canon (chap2) : il garde sa place derrière la colonne
  const S = c.mar; if (!S || S.dead) { c.mar = null; return; }
  const j = S.can.indexOf(c); if (j < 0) { c.mar = null; return; }
  const [x, y] = sqTarget(S, j, true), ox = c.x, oy = c.y, d = sqFollow(c, x, y, S.spd + 0.3, dt, 2.8);
  if (Math.abs(c.x - ox) > 0.001) c.face = c.x >= ox ? 1 : -1; c.mv = d > 0.15;
}
function sqNear(S, r) {      // part de la colonne qui est bien à sa place
  let n = 0, t = 0;
  S.units.forEach((u, i) => { const [x, y] = sqTarget(S, i); t++; if (Math.hypot(x - u.x, y - u.y) < r) n++; });
  S.can.forEach((c, j) => { const [x, y] = sqTarget(S, j, true); t++; if (Math.hypot(x - c.x, y - c.y) < r + 1) n++; });
  return t ? n / t : 1;
}
function sqRelease(S, cancel) {      // la colonne se défait : chacun repart avec l'ordre d'attaque (la guerre commence), ou rentre chez lui
  const A = S.army; S.dead = true;
  for (const u of S.units) { if (u.sq === S) { u.sq = null; u.mar = null; if (A && !cancel) { u.field = A.f; u.push = !!u.mp; } } }
  for (const c of S.can) { if (c.mar === S) { c.mar = null; if (A && !cancel) c.field = A.f; } }
}
function makeArmy(id, got, f, tid, cannons) {
  const W = CFG.W; if (got.length < 4) return false;
  let cx = 0, cy = 0; for (const u of got) { cx += u.x; cy += u.y; } cx /= got.length; cy /= got.length;
  let sx = Math.round(cx), sy = Math.round(cy);
  if (!(f[sy * W + sx] >= 0)) { let ok = false; for (let r = 1; r <= 8 && !ok; r++) for (let j = -r; j <= r && !ok; j++) for (let i = -r; i <= r && !ok; i++) if (GameMap.inb(sx + i, sy + j) && f[(sy + j) * W + sx + i] >= 0) { sx += i; sy += j; ok = true; } if (!ok) return false; }
  let ex = sx, ey = sy;
  for (let k = 0; k < 7; k++) {      // on descend le chemin de 7 cases pour trouver l'endroit de rassemblement et le cap
    const here = f[ey * W + ex]; let best = null, bv = here;
    for (const [dx, dy] of DIRS) { const nx = ex + dx, ny = ey + dy; if (!GameMap.inb(nx, ny)) continue; const v = f[ny * W + nx]; if (v >= 0 && v < bv) { bv = v; best = [nx, ny]; } }
    if (!best) break; ex = best[0]; ey = best[1];
  }
  let hx = ex - sx, hy = ey - sy; const hl = Math.hypot(hx, hy) || 1; if (hl < 0.01 || (!hx && !hy)) { hx = 1; hy = 0; } else { hx /= hl; hy /= hl; }
  const n = got.length, sizes = []; let q = Math.floor(n / 20), r = n % 20;
  if (!q) sizes.push(n); else { for (let i = 0; i < q; i++) sizes.push(20); if (r >= 10) sizes.push(r); else for (let i = 0; r > 0; i = (i + 1) % q, r--) sizes[i]++; }
  const ns = sizes.length, cols = Math.min(ns, 4), maxCan = Math.ceil(cannons.length / ns), stride = Math.ceil(Math.max(...sizes) / 2) * SQ.gap + maxCan * 3 + 4, A = { id, tid, f, phase: 'rally', t0: G.time, squads: [], mk: 0 };
  got.sort((a, b) => Math.hypot(a.x - ex, a.y - ey) - Math.hypot(b.x - ex, b.y - ey));
  let at = 0;
  for (let i = 0; i < ns; i++) {
    const lat = ((i % cols) - (cols - 1) / 2) * 6.5, back = ((i / cols) | 0) * stride, [px, py] = sqSpot(ex - hy * lat - hx * back, ey + hx * lat - hy * back);
    const S = { owner: id, army: A, units: got.slice(at, at + sizes[i]), can: [], ax: px, ay: py, hx, hy, spd: 0, wt: 0, dead: false }; at += sizes[i];
    for (const u of S.units) { u.sq = S; u.mar = S; u.mp = !!u.push; u.field = null; u.push = false; u.lag = 0; u.cw = null; }
    A.squads.push(S); G.sqs.push(S);
  }
  cannons.forEach((c, j) => { if (c.dead || c.mar) return; const S = A.squads[j % ns]; S.can.push(c); c.mar = S; c.field = null; });
  G.armies.push(A); return true;
}
function withMarch(id, tid, order) {      // un ordre d'attaque : les soldats choisis se mettent en colonnes au lieu de partir en vrac
  const prev = new Map(); for (const u of G.units) if (u.owner === id && u.type === 'soldier' && !u.dead) prev.set(u, u.field);
  const res = order();
  if (!SQ.on) return res;
  if (!(tid >= 0 && tid !== id && G.players[tid] && !allied(id, tid))) return res;
  const got = []; let f = null;
  for (const [u, f0] of prev) if (u.field && u.field !== f0 && !u.mar && !u.crew && !u.dead) { got.push(u); f = u.field; }
  if (got.length >= 4 && makeArmy(id, got, f, tid, typeof marchCannons === 'function' ? marchCannons(id) : [])) { if (id === 0) toast('🪖 Tes soldats se mettent en colonne…'); }
  return res;
}
{
  const _sa = sendArmy; sendArmy = (id, tx, ty, pct) => withMarch(id, GameMap.inb(tx | 0, ty | 0) ? G.terr[(ty | 0) * CFG.W + (tx | 0)] : -1, () => _sa(id, tx, ty, pct));
  const _ab = attackBorder; attackBorder = (id, tid, pct) => withMarch(id, tid, () => _ab(id, tid, pct));
  const _ac = assaultCastle; assaultCastle = (id, tid, pct) => withMarch(id, tid, () => _ac(id, tid, pct));
}
const sqRoom = (S, x, y) => !G.sqs.some(o => o !== S && !o.dead && !o.army && o.owner === (S ? S.owner : o.owner) && Math.hypot(o.ax - x, o.ay - y) < 4.5);      // pas collé à un autre groupe
{
  const _gl = grabLand;      // prendre du terrain libre : un groupe de soldats part en colonne jusqu'au bord
  grabLand = (id, tx, ty, pct) => {
    const prev = new Map(); for (const u of G.units) if (u.owner === id && u.type === 'soldier' && !u.dead) prev.set(u, u.field);
    const ng = (G.grabs || []).length, res = _gl(id, tx, ty, pct), got = []; let f = null;
    if (!SQ.on) return res;
    for (const [u, f0] of prev) if (u.field && u.field !== f0 && !u.mar && !u.crew && !u.dead) { got.push(u); f = u.field; }
    if (got.length >= 4 && makeArmy(id, got, f, -1, [])) { const A = G.armies[G.armies.length - 1]; if (G.grabs && G.grabs.length > ng) A.grab = G.grabs[G.grabs.length - 1]; }
    return res;
  };
}
function sqWaypoint(S) {      // une ronde : un point de son pays, en ligne droite libre
  const W = CFG.W;
  for (let t = 0; t < 14; t++) {
    const a = Math.random() * 6.283, r = 6 + Math.random() * 9, x = Math.round(S.ax + Math.cos(a) * r), y = Math.round(S.ay + Math.sin(a) * r);
    if (!GameMap.inb(x, y) || !GameMap.passable(x, y) || G.grid[y][x] || G.terr[y * W + x] !== S.owner || !straightClear(S.ax, S.ay, x, y) || !sqRoom(S, x, y)) continue;
    return [x, y];
  }
  return null;
}
function formSquads(id) {      // les soldats libres d'un pays se regroupent par 10
  const W = CFG.W, own = [];
  for (const u of G.units) if (u.owner === id && u.type === 'soldier' && !u.dead && !u.sq && !u.mar && !u.field && !u.push && !u.crew && !u.hid && !u.trench && !u.defPos && !u.d) {
    const x = Math.round(u.x), y = Math.round(u.y); if (GameMap.inb(x, y) && G.terr[y * W + x] === id) own.push(u);
  }
  const mine0 = G.sqs.filter(S => S.owner === id && !S.army && !S.dead), inSq = mine0.reduce((a, S) => a + S.units.length, 0), cap = Math.min(3, Math.floor((inSq + own.length) / 8));      // au repos : 3 groupes au maximum (moins si l'armée est petite), les autres soldats se promènent librement
  if (own.length < 3) return;
  for (const S of G.sqs) if (S.owner === id && !S.army && !S.dead && S.units.length < 10) {
    while (S.units.length < 10 && own.length) {
      let bi = -1, bd = 30; own.forEach((u, i) => { const d = Math.hypot(u.x - S.ax, u.y - S.ay); if (d < bd) { bd = d; bi = i; } });
      if (bi < 0) break; const u = own.splice(bi, 1)[0]; u.sq = S; S.units.push(u);
    }
  }
  while (own.length >= 4 && G.sqs.filter(S => S.owner === id && !S.army && !S.dead).length < cap) {
    const seed = own.pop(); own.sort((a, b) => Math.hypot(a.x - seed.x, a.y - seed.y) - Math.hypot(b.x - seed.x, b.y - seed.y));
    const grp = [seed]; while (grp.length < 10 && own.length && Math.hypot(own[0].x - seed.x, own[0].y - seed.y) < 30) grp.push(own.shift());
    if (grp.length < 3) break;
    let cx = 0, cy = 0; for (const u of grp) { cx += u.x; cy += u.y; } let [ax, ay] = sqSpot(cx / grp.length, cy / grp.length); const a = Math.random() * 6.283;
    for (let t = 0; t < 14 && G.sqs.some(o => !o.dead && !o.army && o.owner === id && Math.hypot(o.ax - ax, o.ay - ay) < 4.5); t++) { const q = sqSpot(cx / grp.length + (Math.random() - 0.5) * 16, cy / grp.length + (Math.random() - 0.5) * 16); if (G.terr[q[1] * W + q[0]] === id) { ax = q[0]; ay = q[1]; } }
    const S = { owner: id, army: null, units: grp, can: [], ax, ay, hx: Math.cos(a), hy: Math.sin(a), spd: 0, wt: 0, dead: false, role: Math.random() < 0.5 ? 'patrol' : 'rest', rt: 15 + Math.random() * 35, pn: 2 + rnd(0, 2), pw: null };
    for (const u of grp) { u.sq = S; u.lag = 0; } G.sqs.push(S);
  }
}
function stepSquads(dt) {
  const W = CFG.W;
  for (const A of G.armies) {
    A.squads = A.squads.filter(S => !S.dead); if (!A.squads.length) { A.done = true; continue; }
    if (A.grab) A.grab.t0 = Math.max(A.grab.t0, G.time - 10);      // la prise de terrain reste valable pendant la marche
    if (A.tid >= 0 && (A.mk -= dt) <= 0) { A.mk = 5; markAtk(A.id, A.tid); }      // l'ordre de guerre reste valable pendant la marche
    if (A.phase === 'rally') {
      let n = 0, t = 0; for (const S of A.squads) { const k = S.units.length + S.can.length; n += sqNear(S, 2.4) * k; t += k; }
      if ((t && n / t >= 0.85) || G.time - A.t0 > 30) { A.phase = 'march'; A.tm = G.time; }
    }
  }
  G.armies = G.armies.filter(A => !A.done);
  for (const S of G.sqs) {
    if (S.dead) continue;
    S.units = S.units.filter(u => !u.dead && u.sq === S && (S.army || !(u.field || u.push || u.hid || u.trench || u.crew)));
    S.can = S.can.filter(c => { const ok = !c.dead && c.mar === S && c.crew && c.crew.length; if (!ok && c.mar === S) c.mar = null; return ok; });
    if (!S.units.length && !S.can.length) { S.dead = true; continue; }
    const A = S.army;
    if (!A && S.units.length < 3) { for (const u of S.units) u.sq = null; S.dead = true; continue; }      // groupe trop petit : ils redeviennent libres
    let sp = 0, goal = null;
    if (A) {
      if (A.phase !== 'march') { S.spd = 0; continue; }
      if (A.tid >= 0 && allied(S.owner, A.tid)) { sqRelease(S, true); continue; }
      let rx = Math.round(S.ax), ry = Math.round(S.ay), here = GameMap.inb(rx, ry) ? A.f[ry * W + rx] : -1;
      if (!(here >= 0)) { let ok = false; for (let r = 1; r <= 4 && !ok; r++) for (let j = -r; j <= r && !ok; j++) for (let i = -r; i <= r && !ok; i++) if (GameMap.inb(rx + i, ry + j) && A.f[(ry + j) * W + rx + i] >= 0) { S.ax = rx + i; S.ay = ry + j; ok = true; } if (!ok) { sqRelease(S); continue; } rx = Math.round(S.ax); ry = Math.round(S.ay); here = A.f[ry * W + rx]; }
      const o = G.terr[ry * W + rx];
      if ((o >= 0 && o !== S.owner && !allied(S.owner, o)) || here <= 2 || G.time - A.tm > 160) { sqRelease(S); continue; }      // la frontière est passée : la guerre commence
      let bv = here; for (const [dx, dy] of DIRS) { const nx = rx + dx, ny = ry + dy; if (!GameMap.inb(nx, ny)) continue; const v = A.f[ny * W + nx]; if (v >= 0 && v < bv && !(G.grid[ny][nx] && G.grid[ny][nx].type === 'base')) { bv = v; goal = [nx, ny]; } }
      if (!goal) { sqRelease(S); continue; }
      sp = S.can.length ? SQ.cannon : SQ.march;
    } else {
      S.rt -= dt;
      if (S.role === 'patrol') {
        if (!S.pw) { S.pw = sqWaypoint(S); if (!S.pw) { S.role = 'rest'; S.rt = 15 + Math.random() * 25; } }
        if (S.pw) { if (Math.hypot(S.pw[0] - S.ax, S.pw[1] - S.ay) < 0.4) { S.pw = null; if (--S.pn <= 0) { S.role = 'rest'; S.rt = 20 + Math.random() * 30; S.pn = 2 + rnd(0, 2); } } else { goal = S.pw; sp = SQ.walk; } }
      } else if (S.rt <= 0) { S.role = 'patrol'; S.rt = 0; }
    }
    if (goal) {
      const near = sqNear(S, 3.2); if (near >= 0.7) S.wt = 0; else S.wt += dt;
      const fac = near >= 0.7 ? 1 : S.wt > 5 ? 0.5 : 0, dx = goal[0] - S.ax, dy = goal[1] - S.ay, d = Math.hypot(dx, dy) || 1, st = sp * fac * dt;
      if (d > 0.01) { const k = Math.min(1, 4 * dt), nx = S.hx + (dx / d - S.hx) * k, ny = S.hy + (dy / d - S.hy) * k, nl = Math.hypot(nx, ny) || 1; S.hx = nx / nl; S.hy = ny / nl; }
      if (d <= st) { S.ax = goal[0]; S.ay = goal[1]; } else { S.ax += dx / d * st; S.ay += dy / d * st; }
      S.spd = sp * fac;
    } else S.spd = 0;
  }
  G.sqs = G.sqs.filter(S => !S.dead);
  if ((G.sqT = (G.sqT || 0) - dt) <= 0) { G.sqT = 0.5; G.sqo = ((G.sqo || 0) + 1) % G.players.length; const p = G.players[G.sqo]; if (p && p.alive && SQ.peace) formSquads(G.sqo); }
}
function squadStep(u, dt) {      // appelé pour chaque soldat d'un escadron : il va à sa place dans la colonne
  const S = u.sq;
  if (!S || S.dead || (!S.army && (u.field || u.push || u.crew || u.hid || u.trench))) { u.sq = null; u.mar = null; return false; }
  const i = S.units.indexOf(u); if (i < 0) { u.sq = null; u.mar = null; return false; }
  const [x, y] = sqTarget(S, i), d = sqFollow(u, x, y, S.spd + 0.6, dt);
  if (d > 12) { if ((u.lag += dt) > 8) { u.lag = 0; if (S.army) { u.field = S.army.f; u.push = !!u.mp; } u.sq = null; u.mar = null; return false; } } else u.lag = 0;
  return true;
}
