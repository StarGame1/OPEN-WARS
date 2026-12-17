// Réglages du jeu : modifie ici pour équilibrer
const CFG = {
  W: 180, H: 110, T: 16,
  startGold: 50, bots: 3, level: 'normal', map: 'tuto', free: false, maps: { continents: 0.46, archipel: 0.52, pangee: 0.38 }, startReach: 4,
  levels: { facile: { think: 4, att: [10, 14], inc: 0.8, bonus: 0, border: 0.05, grace: 240, tactic: 0, grow: 0.2 }, normal: { think: 2.5, att: [6, 9], inc: 1, bonus: 0, border: 0.12, grace: 150, tactic: 1, grow: 0.35 }, difficile: { think: 1.5, att: [4, 6], inc: 1.3, bonus: 60, border: 0.25, grace: 90, tactic: 2, grow: 0.5 } },
  cost: { soldier: 10, civilian: 15, factory: 60, wall: 10, house: 40, barracks: 80, field: 30 },
  hp: { base: 600, factory: 120, wall: 60, house: 100, barracks: 150, field: 50, soldier: 30, civilian: 10 },
  buildReach: 6,        // distance max autour de tes bâtiments pour construire
  basePop: 3, popPerHouse: 3, maxArmy: 80, armyMax: [5, 15, 30, 60, 200], respawn: 10, portMax: [2, 4, 6, 8, 10], fportMax: [1, 2, 3, 4, 5],
  baseIncome: 1, incomeCivilian: 0.5, 
  soldierDmg: 4, hitEvery: 0.5, soldierSpeed: 4, fieldRate: 3, factoryRate: 10, extendCost: 20, extendTiles: 100, baseEvery: 4, buildEvery: 6,
  fieldCost: [20, 30, 50], factoryCost: [60, 100, 150], castleCost: [150, 300, 2500, 20000], fieldMax: [3, 5, 7, 12, 20], factoryMax: [1, 2, 3, 5, 9], expandCost: 30, expandStep: 15, maxExpand: 30,
  trainTime: 4, upgradeCost: 100, maxLevel: 5, batchPerLevel: 3
};
// 10 couleurs (c = remplissage, d = bordure foncée). Elles sont mélangées à chaque partie : tu changes de couleur à chaque fois.
const PALETTE = Array.from({ length: 401 }, (_, i) => { const h = (i * 137.508) % 360, l = 40 + (i * 7) % 24, sa = 62 + (i * 13) % 30; return { c: 'hsl(' + h + ',' + sa + '%,' + l + '%)', d: 'hsl(' + h + ',85%,20%)' }; });   // 301 couleurs distinctes (300 bots max)
// Noms des pays des bots (tirés au hasard à chaque partie)
const NAMES = ['Valoria', 'Nordheim', 'Kazakar', 'Soléa', 'Drakmor', 'Aurelia', 'Tundria', 'Zephyra', 'Ombria', 'Karthagos',
  'Lumeria', 'Pyrenox', 'Ostrava', 'Velmar', 'Ishtara', 'Brumland', 'Sablia', 'Corvania', 'Eldoria', 'Mythria',
  'Kyrenia', 'Norvald', 'Tamarin', 'Estoria', 'Vaskor', 'Illyra', 'Brasilia', 'Zandor', 'Helvora', 'Orkadia'];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;

// Sauvegarde dans le navigateur (pseudo, réglages, 💎 diamants) : reste entre les parties
const Save = {
  get(k, d) { try { const v = localStorage.getItem('myarmy:' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('myarmy:' + k, JSON.stringify(v)); } catch (e) {} if (typeof Acct !== 'undefined') Acct.push(); }
};
const gemsAvail = () => Math.max(0, Save.get('gems', 0) - Save.get('spent', 0));
const skinOwned = id => Save.get('skins', []).includes(id), skinOn = id => skinOwned(id) && Save.get('skinon', []).includes(id);
const pskin = (o, id) => o === 0 ? skinOn(id) : !!(G.players && G.players[o] && G.players[o].sk && G.players[o].sk.includes(id));   // skins d'un pays : les tiens (équipés) ou ceux, au hasard, des bots
const addGems = n => Save.set('gems', Save.get('gems', 0) + n);
const addWin = () => Save.set('wins', Save.get('wins', 0) + 1);

// Noms des pays : les 30 premiers sont fixes, les autres sont inventés (jusqu'à 300 bots)
function botNames(n) {
  const out = shuffle(NAMES).slice(0, n), used = new Set(out);
  const A = ['Kor', 'Val', 'Mar', 'Tor', 'Zan', 'Bel', 'Dra', 'Nor', 'Sol', 'Ur', 'Ka', 'Lu', 'Vor', 'Eth', 'Ras', 'Tal', 'Gal', 'Mon', 'Sar', 'Fen', 'Ish', 'Qua', 'Bru', 'Cal', 'Dor'];
  const B = ['an', 'or', 'ad', 'el', 'ur', 'im', 'ak', 'en', 'ol', 'ar'], C = ['ia', 'land', 'stan', 'ora', 'heim', 'ania', 'burg', 'mar', 'ica', 'ovia'];
  while (out.length < n) { const s = A[rnd(0, A.length - 1)] + B[rnd(0, B.length - 1)] + C[rnd(0, C.length - 1)]; if (!used.has(s)) { used.add(s); out.push(s); } }
  return out;
}
// ===== Catalogue (thème médiéval : plus c'est cher, plus c'est beau) =====
const ITEMS = {};
const tiers = (cat, names, costs, f) => names.forEach((name, i) => { ITEMS[cat + (i + 1)] = { id: cat + (i + 1), cat, tier: i + 1, name, cost: costs[i], w: 1, ...f(i) }; });
tiers('house', ['Maison du pauvre', 'Vieille maison', 'Maison médiévale', 'Maison standard', 'Belle maison'], [30, 60, 150, 250, 400], i => ({ cap: i + 1, hp: 60 + i * 30, w: [2, 2, 2, 3, 3][i], h: [2, 2, 2, 2, 3][i] }));      // maisons : 2x2, 2x2, 2x2, 3x2, 3x3      // médiévale 2 blocs, standard 3 blocs, belle maison 2x2 (2 étages)
tiers('farm', ['Ferme du pauvre', 'Vieille ferme', 'Ferme amateur', 'Ferme standard', 'Belle ferme'], [30, 70, 160, 250, 400], i => ({ rate: [2, 4, 6, 8, 12][i], hp: 50 + i * 20, w: [2, 2, 2, 3, 3][i], h: [2, 2, 2, 2, 3][i] }));      // fermes : 2x2, 2x2, 2x2, 3x2, 3x3      // champs de plus en plus grands
tiers('fact', ['Usine du pauvre', 'Vieille usine', 'Usine amateur', 'Usine standard', 'Belle usine'], [100, 200, 300, 400, 500], i => ({ rate: [15, 25, 35, 45, 60][i], hp: 100 + i * 40, w: [2, 2, 2, 3, 3][i], h: [2, 2, 2, 2, 3][i] }));      // usines de plus en plus longues
tiers('wall', ['Mur en bois mal fait', 'Mur en bois', 'Mur en pierre', 'Mur en pierre renforcé'], [30, 70, 150, 300], i => ({ hp: [40, 80, 100, 120][i] }));   // résistance 4, 8, 10, 12
tiers('train', ['Centre de formation Noob', 'Centre de formation Apprenti', 'Centre de formation Soldat', 'Centre de formation Pro', 'Maison du Général'], [100, 200, 400, 600, 1000], i => ({ hp: [60, 120, 200, 300, 500][i], kind: i, once: true, w: [2, 2, 2, 3, 3][i], h: [2, 2, 2, 2, 3][i] }));      // centres de formation de plus en plus larges
const SOLDIERS = [
  { name: 'Noob', cost: 10, dmg: 1, hp: 12 }, { name: 'Apprenti', cost: 40, dmg: 2, hp: 20 }, { name: 'Soldat', cost: 100, dmg: 3, hp: 30 },
  { name: 'Soldat pro', cost: 300, dmg: 4, hp: 45 }, { name: 'Général', cost: 1000, dmg: 5, hp: 80, unique: true }];
const VILLAGERS = [
  { role: 'villager', name: 'Villageois', cost: 10, desc: 'rapporte de l’or' },
  { role: 'farmer', name: 'Fermier', cost: 50, desc: '+10% sur tes fermes' },
  { role: 'doctor', name: 'Médecin', cost: 200, desc: 'soigne les blessés' }];

// ===== 🧪 Recherche : l'XP gagnée en jouant débloque les niveaux supérieurs (le niveau 1 de chaque catégorie est offert) =====
const LOCKMSG = '🔒 Pas encore débloqué : va dans 🧪 Recherche (menu) avec de l’XP';
const RESEARCH = [];
const chain = (cat, ids, xp, name, desc) => ids.forEach((id, i) => RESEARCH.push({ id, cat, xp: xp[i], req: i ? ids[i - 1] : null, name: name(i), desc: desc(i) }));
chain('house', ['house2', 'house3', 'house4', 'house5'], [100, 300, 700, 1500], i => ITEMS['house' + (i + 2)].name, i => 'capacité ' + (i + 2) + ' villageois · ' + ITEMS['house' + (i + 2)].cost + ' 💰 en jeu');
chain('farm', ['farm2', 'farm3', 'farm4', 'farm5'], [120, 350, 800, 1700], i => ITEMS['farm' + (i + 2)].name, i => '+' + ITEMS['farm' + (i + 2)].rate + ' or/s · ' + ITEMS['farm' + (i + 2)].cost + ' 💰 en jeu');
chain('fact', ['fact2', 'fact3', 'fact4', 'fact5'], [200, 500, 1100, 2200], i => ITEMS['fact' + (i + 2)].name, i => '+' + ITEMS['fact' + (i + 2)].rate + ' or/s · ' + ITEMS['fact' + (i + 2)].cost + ' 💰 en jeu');
chain('wall', ['wall2', 'wall3', 'wall4'], [100, 300, 700], i => ITEMS['wall' + (i + 2)].name, i => 'résistance ' + ITEMS['wall' + (i + 2)].hp / 10 + ' · ' + ITEMS['wall' + (i + 2)].cost + ' 💰 en jeu');
chain('sol', ['sol1', 'sol2', 'sol3', 'sol4'], [150, 400, 900, 2000], i => SOLDIERS[i + 1].name + ' + ' + ITEMS['train' + (i + 2)].name, i => SOLDIERS[i + 1].dmg + ' dégâts · ' + SOLDIERS[i + 1].cost + ' 💰 le soldat');
chain('vil', ['vil_farmer', 'vil_doctor'], [150, 400], i => VILLAGERS[i + 1].name, i => VILLAGERS[i + 1].desc + ' · ' + VILLAGERS[i + 1].cost + ' 💰 en jeu');

// ===== Ports et bateaux (thème médiéval) =====
ITEMS.mport1 = { id: 'mport1', cat: 'mport', tier: 1, name: 'Fort portuaire médiéval', cost: 400, hp: 400, w: 2, h: 2, coast: true };      // fort de 4 blocs (2x2)
ITEMS.fport1 = { id: 'fport1', cat: 'fport', tier: 1, name: 'Port de pêche en bois', cost: 150, hp: 120, w: 2, h: 2, comp: true, coast: true };
const BOATS = [      // bateaux militaires : 4 blocs de long ; capacité 5 soldats, +3 par niveau
  { name: 'Voilier en bois', cost: 100, cap: 5 }, { name: 'Caravelle', cost: 250, cap: 8 }, { name: 'Galion', cost: 500, cap: 11 },
  { name: 'Frégate', cost: 900, cap: 14 }, { name: 'Vaisseau amiral', cost: 1500, cap: 17 }];
const FBOATS = [     // bateaux de pêche : de 2x2 à 4x2 blocs, plus grand = plus d'or ; le 3e niveau ne va qu'en mer
  { name: 'Barque de pêche', cost: 100, w: 2, h: 2, gain: 30 }, { name: 'Chalutier', cost: 250, w: 3, h: 2, gain: 70 }, { name: 'Grand chalutier', cost: 600, w: 4, h: 2, gain: 150, sea: true }];
chain('boat', ['boat2', 'boat3', 'boat4', 'boat5'], [300, 700, 1500, 3000], i => BOATS[i + 1].name, i => 'capacité ' + BOATS[i + 1].cap + ' soldats · ' + BOATS[i + 1].cost + ' 💰');
chain('boat', ['fboat2', 'fboat3'], [250, 600], i => FBOATS[i + 1].name, i => '+' + FBOATS[i + 1].gain + ' or par sortie · ' + FBOATS[i + 1].cost + ' 💰' + (FBOATS[i + 1].sea ? ' · mer uniquement' : ''));
