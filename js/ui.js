// Interface : boutons, souris, panneau caserne, boucle principale
let selMap = 'continents', selCat = 'fiction';
const canvas = document.getElementById('c'), ctx = canvas.getContext('2d');
canvas.width = CFG.W * CFG.T; canvas.height = CFG.H * CFG.T;
const $ = id => document.getElementById(id);
let hover = null;

function toast(t) { const e = $('toast'); e.textContent = t; e.style.display = 'block'; clearTimeout(toast.h); toast.h = setTimeout(() => e.style.display = 'none', 1800); }
function tileAt(e) {
  const r = canvas.getBoundingClientRect(), k = canvas.width / r.width;
  return { x: Math.floor((e.clientX - r.left) * k / CFG.T), y: Math.floor((e.clientY - r.top) * k / CFG.T) };
}
const pct = () => $('pct').value / 100;
function setTool(t) { G.tool = G.tool === t ? null : t; $('hammer').classList.toggle('on', !!G.tool && G.tool !== 'delete'); $('del').classList.toggle('on', G.tool === 'delete'); }

document.querySelectorAll('[data-tool]').forEach(b => b.onclick = () => setTool(b.dataset.tool));
document.querySelectorAll('[data-buy]').forEach(b => b.onclick = () => { if (!G.over && !buy(0, b.dataset.buy)) toast('Pas assez d’or ou population max (construis des maisons)'); });
$('pct').oninput = () => $('pctv').textContent = $('pct').value + '%';
addEventListener('keydown', e => { if (e.key === 'Escape') { if (G.tool) setTool(G.tool); G.selected = null; G.selBoat = null; showPanel(); } });

canvas.onmousemove = e => hover = tileAt(e);
canvas.oncontextmenu = e => { e.preventDefault(); if (!G.over) showSwd(e.clientX, e.clientY, tileAt(e)); };
let lastTap = { t: 0, x: -9, y: -9 }, tapTimer = 0, swdTile = null, swdTimer = 0;
canvas.onclick = e => {
  if (G.over) return;
  const t = tileAt(e), now = Date.now();
  if (G.tool === 'delete') { hideSwd(); const b = G.grid[t.y]?.[t.x]; if (b && b.owner === 0 && b.type !== 'base' && !b.scenery) { demolish(0, b); sfx.built('wall'); showPanel(); toast('🗑️ Supprimé (50 % remboursés)'); } else toast('Touche une de tes constructions (pas le château)'); return; }
  if (G.tool) { hideSwd(); if (!build(0, G.tool, t.x, t.y)) { const m = whyNot(0, G.tool, t.x, t.y); if (m.startsWith('⛔')) showLimit(m); else toast(m); } return; }
  if (G.selBoat && G.selBoat.mode === 'dest' && G.boats.includes(G.selBoat)) {          // le bateau attend sa destination
    const r = sendBoat(G.selBoat, t.x, t.y); G.selBoat.mode = null;
    if (r === true) { sfx.horn(); toast('⛵ Le bateau prend la mer !'); G.mark = { x: t.x, y: t.y, t: 1 }; } else toast(r);
    showPanel(); return;
  }
  const dbl = now - lastTap.t < 350 && Math.abs(t.x - lastTap.x) <= 1 && Math.abs(t.y - lastTap.y) <= 1;
  lastTap = { t: now, x: t.x, y: t.y }; clearTimeout(tapTimer);
  const bt = G.boats.find(b => b.owner === 0 && b.kind === 'war' && Math.abs(b.x + 0.5 - t.x - 0.5) < 2.6 && Math.abs(b.y - t.y) < 1.6);
  if (dbl && bt) { lastTap.t = 0; G.selBoat = bt; G.selected = null; showPanel(); return; }   // 2 appuis sur un bateau : menu du bateau
  if (dbl) { lastTap.t = 0; return showSwd(e.clientX, e.clientY, t); }   // 2 appuis : bouton ⚔️ à cet endroit
  hideSwd();
  tapTimer = setTimeout(() => {                                          // 1 appui : caserne ou envoi de l'armée
    const b = G.grid[t.y]?.[t.x];
    if (b && b.owner === 0 && (b.cat === 'mport' || b.cat === 'fport')) { G.selected = b; G.selBoat = null; showPanel(); return; }      // toucher un port : galerie des bateaux
    G.selected = null; G.selBoat = null; showPanel();      // 1 appui : on ne déplace plus les soldats (ils se baladent) ; pour agir : 2 appuis
  }, 320);
};

function showPanel() {
  const p = $('panel'), port = G.selected, bt = G.selBoat;
  if ($('bsheet') && !(port && G.blds.includes(port) && (port.cat === 'mport' || port.cat === 'fport'))) $('bsheet').style.display = 'none';
  if (bt && G.boats.includes(bt)) return panelBoat(p, bt);
  if (port && G.blds.includes(port) && (port.cat === 'mport' || port.cat === 'fport')) return panelPort(p, port);
  p.innerHTML = '';
}
function boatIcon(spec, fish, lvl) {      // image du bateau (dessinée avec le même dessin que sur la carte)
  const cv = document.createElement('canvas'), T0 = CFG.T, L = fish ? spec.w : 4, H = fish ? spec.h : 1;
  try {
    CFG.T = 20; cv.width = (L + 2) * 20; cv.height = fish ? (H + 3) * 20 : 76; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    drawBoat(g, { owner: 0, kind: fish ? 'fish' : 'war', spec, lvl, x: cv.width / 40 - 0.5, y: fish ? cv.height / 40 - 0.3 : 3.1, dir: 1, cargo: [], ph: 'sail' });
  } finally { CFG.T = T0; }
  return cv;
}
function panelPort(p, port) {     // galerie des bateaux : fond de vagues, image à gauche, explication, bouton d'achat
  p.innerHTML = ''; const fish = port.cat === 'fport', list = fish ? FBOATS : BOATS, lim = fish ? 1 : 2;
  let sh = $('bsheet'); if (!sh) { sh = document.createElement('div'); sh.id = 'bsheet'; document.body.append(sh); }
  sh.style.display = 'flex'; sh.replaceChildren();
  const mine = boatsOf(port).length, box = document.createElement('div'); box.className = 'bbox';
  const h = document.createElement('h3'); h.textContent = (fish ? '🎣 Port de pêche' : '⚓ Port militaire'); box.append(h);
  const sub = document.createElement('div'); sub.className = 'bsub'; sub.textContent = 'Bateaux : ' + mine + ' / ' + lim + '   ·   💰 ' + Math.floor(G.players[0].gold); box.append(sub);
  list.forEach((s, i) => {
    const open = isOpen(0, i ? (fish ? 'fboat' : 'boat') + (i + 1) : null), row = document.createElement('div'), ic = document.createElement('div'), info = document.createElement('div'), btn = document.createElement('button');
    row.className = 'brow'; ic.className = 'bicon'; ic.append(boatIcon(s, fish, i));
    const what = fish ? 'Va pêcher en mer et revient avec ' + s.gain + ' 💰 toutes les 15 s.' + (s.sea ? ' Seulement en mer (pas sur un lac).' : '') : 'Transporte jusqu’à ' + s.cap + ' soldats par la mer pour prendre une île ou attaquer une côte.';
    info.innerHTML = '<b></b><br><small></small><em></em>'; info.querySelector('b').textContent = s.name; info.querySelector('small').textContent = fish ? s.w + '×' + s.h + ' blocs · +' + s.gain + ' or par sortie' : s.cap + ' soldats à bord';
    info.querySelector('em').textContent = what;
    const full = mine >= lim, poor = G.players[0].gold < s.cost;
    btn.textContent = !open ? '🔒 Débloque-le dans 🧪 Recherche' : full ? 'Port plein (' + lim + '/' + lim + ')' : '⚓ Acheter · ' + s.cost + ' 💰';
    btn.disabled = !open || full || poor; if (open && !full && poor) btn.title = 'Il te manque ' + Math.ceil(s.cost - G.players[0].gold) + ' or';
    btn.onclick = () => { const r = buyBoat(0, port, i, fish); toast(r === true ? '⛵ Bateau construit !' : r); panelPort(p, port); };
    row.append(ic, info, btn); box.append(row);
  });
  const x = document.createElement('button'); x.className = 'bclose'; x.textContent = '← Fermer'; x.onclick = () => { sh.style.display = 'none'; G.selected = null; }; box.append(x);
  sh.append(box);
}
function panelBoat(p, bt) {
  const st = bt.ph === 'sail' ? '⛵ En mer…' : 'à quai';
  p.innerHTML = `⛵ ${bt.spec.name} — à bord ${bt.cargo.length}/${bt.cap} (${st}) · soldats à embarquer : <input id="bp" type="range" min="10" max="100" step="10" value="${bt.pc || 100}"><b id="bpv">${bt.pc || 100}%</b>
    <button id="bemb">Embarquer</button> <button id="bgo">${bt.mode === 'dest' ? '📍 Touche la rive sur la carte…' : '🧭 Choisir la destination'}</button> <button id="bx">✕</button>`;
  $('bp').oninput = () => { bt.pc = +$('bp').value; $('bpv').textContent = bt.pc + '%'; };
  $('bemb').onclick = () => { const n = embark(0, bt, (bt.pc || 100) / 100); toast(n ? '🪖 ' + n + ' soldats à bord' : 'Aucun soldat à embarquer (ou bateau plein)'); showPanel(); };
  $('bgo').onclick = () => { bt.mode = 'dest'; toast('Touche la rive où le bateau doit aborder (plage ou côte ennemie)'); showPanel(); };
  $('bx').onclick = () => { G.selBoat = null; bt.mode = null; showPanel(); };
}
function showLimit(m) { $('limtx').textContent = m; $('limit').style.display = 'flex'; }
$('limok').onclick = () => $('limit').style.display = 'none';

function hud() {
  const p = G.players[0];
  $('gold').textContent = Math.floor(p.gold); $('inc').textContent = ' +' + incomeRate(0).toFixed(1) + '/s';
  $('pop').textContent = count(0, 'civilian') + '/' + popCap(0);
  $('army').textContent = count(0, 'soldier');
  $('cas').innerHTML = p.castle >= 5 ? '🏰 Château niv.5 (max)' : '⬆️ Château niv.' + p.castle + '→' + (p.castle + 1) + ' <i>' + CFG.castleCost[p.castle - 1] + '</i>';
  updateRank();
  const m = $('msg');
  if (G.over) {
    m.style.display = 'flex';
    if (!m.dataset.on) { m.dataset.on = '1'; m.innerHTML = G.over + '<div style="font-size:22px">' + (G.free ? 'Mode libre : aucune récompense' : '💎 +' + G.gems + ' gagnés · ⭐ +' + G.xp + ' XP') + '</div><div><button id="rs">Rejouer</button> <button id="mn">Menu</button></div>'; $('rs').onclick = start; $('mn').onclick = goHome; }
  } else { m.style.display = 'none'; m.dataset.on = ''; }
}

function start() { lastAlert = -99; sfx.unlock(); newGame(); sizeCanvas(); showPanel(); setTimeout(() => centerOn(G.players[0].base.x, G.players[0].base.y), 50); document.querySelectorAll('[data-tool]').forEach(b => b.classList.remove('on')); }
let last = performance.now();
let errShown = false;
function loop(now) {
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  try { if (playing && !G.over) update(dt); draw(ctx, hover); hud(); tutoTick(); checkAlert(); }
  catch (e) { console.error(e); if (!errShown) { errShown = true; toast('Petit bug ignoré : ' + e.message); } }   // une erreur ne fige plus le jeu
  requestAnimationFrame(loop);
}
let playing = false;
$('go').onclick = () => { CFG.username = Save.get('name', '') || 'Joueur'; hide('home'); show('ranked'); showRanked(); };
$('bfree').onclick = () => { CFG.username = Save.get('name', '') || 'Joueur'; hide('home'); show('config'); selCat = (MAPS.find(m => m.id === selMap) || MAPS[0]).cat; buildMapCards(); };
$('back').onclick = () => { $('config').style.display = 'none'; $('home').style.display = 'flex'; };
$('play').onclick = () => {
  CFG.bots = +$('nb').value; CFG.level = $('lvl').value; CFG.map = selMap; CFG.free = true;
  Save.set('cfg', { bots: CFG.bots, level: CFG.level, map: CFG.map });
  $('config').style.display = 'none';
  connecting(() => { start(); playing = true; toast('🎮 Mode libre : pas de récompenses'); if (G.players.length - 1 < CFG.bots) toast('Carte trop petite : ' + (G.players.length - 1) + ' bots maximum'); centerOn(G.players[0].base.x, G.players[0].base.y); });
};
newGame(); requestAnimationFrame(loop);

// Zoom (boutons + pincement)
const wrap = document.querySelector('.wrap');
const PPT = 30;      // taille d'une case à l'écran (en pixels) : grosses cases bien visibles, comme OpenFront
let cw = CFG.W * PPT, pd = 0;
function setZoom(f) {      // le zoom garde le même point au centre de l'écran (plus de saut en haut à gauche)
  const w0 = canvas.getBoundingClientRect().width || cw, ar = canvas.height / canvas.width;
  const cx = (wrap.scrollLeft + wrap.clientWidth / 2) / w0, cy = (wrap.scrollTop + wrap.clientHeight / 2) / (w0 * ar);
  cw = Math.min(CFG.W * 96, Math.max(CFG.W * 7, cw * f)); canvas.style.width = cw + 'px';
  wrap.scrollLeft = cx * cw - wrap.clientWidth / 2; wrap.scrollTop = cy * cw * ar - wrap.clientHeight / 2;
}
$('zi').onclick = () => setZoom(1.25); $('zo').onclick = () => setZoom(0.8); setZoom(1);
wrap.addEventListener('touchmove', e => {
  if (e.touches.length !== 2) return;
  const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
  if (pd) setZoom(d / pd); pd = d; e.preventDefault();
}, { passive: false });
wrap.addEventListener('touchend', () => pd = 0);

// (le bouton « Assiéger un pays » a été retiré : on attaque en appuyant 2 fois sur le pays ennemi)


// Menu du double-appui : un rond coupé en deux — moitié ⚔️ épée · moitié ⛵ bateau (gris = impossible, rouge = possible)
function showSwd(cx, cy, t) {
  swdTile = t; const m = $('amenu'), { W } = CFG, o = G.terr[t.y * W + t.x]; m.innerHTML = '';
  const land = GameMap.passable(t.x, t.y), isAlly = land && o > 0 && allied(0, o), isFoe = land && o > 0 && !isAlly;
  let name = !land ? '🌊 La mer' : o < 0 ? '🏞️ Terrain libre' : o === 0 ? '🏰 Ton pays' : '🚩 ' + G.players[o].name;
  let swOk = false, swMsg = '', swFn = null;
  if (!land) swMsg = 'Vise une case de terre';
  else if (o === 0) swMsg = 'C’est déjà ton pays';
  else if (isAlly) swMsg = 'C’est ton allié : pas d’attaque';
  else if (o < 0) { swOk = nearOwn(0, t.x, t.y, 10); swMsg = swOk ? '' : 'Trop loin de ton territoire'; swFn = () => { const n = grabLand(0, t.x, t.y, 0.1); toast(n > 0 ? '⚔️ ' + n + ' soldat' + (n > 1 ? 's vont' : ' va') + ' récolter le terrain' : n < 0 ? '🚫 Impossible d’atteindre ce terrain libre (mer, montagne…) : essaie un autre endroit' : 'Pas de soldat libre'); }; }
  else { swOk = neighborsOf(0).includes(o); swMsg = swOk ? '' : 'Pas de frontière commune : utilise le bateau'; swFn = () => { const n = assaultCastle(0, o, pct()); toast(n ? '⚔️ ' + n + ' soldats attaquent le château !' : 'Pas de soldat libre'); if (n) helpAllies(o); }; }
  let boOk = false, boMsg = 'Vise une case de terre près de l’eau', boFn = null;
  if (land && o !== 0 && !isAlly && waterNear(t.x, t.y, 5)) {
    const boats = warBoats(0), free = boats.filter(z => z.ph === 'idle' && !z.cargo.length);
    boOk = free.some(z => boatCan(z, t.x, t.y));
    boMsg = boOk ? '' : !boats.length ? 'Achète un bateau dans un port' : !free.length ? 'Tes bateaux sont en mer' : 'Pas de route par la mer';
    boFn = () => { const r = launchBoat(0, t.x, t.y, pct()); toast(typeof r === 'number' ? '⛵ Le bateau part avec ' + r + ' soldats !' : r); if (typeof r === 'number' && o > 0) helpAllies(o); };
  } else if (land && o === 0) boMsg = 'C’est déjà ton pays';
  else if (isAlly) boMsg = 'C’est ton allié : pas d’attaque';
  else if (land) boMsg = 'Pas d’eau à moins de 5 cases';
  const head = document.createElement('div'); head.className = 'ah'; head.textContent = name; if (isAlly) { const bd = document.createElement('span'); bd.className = 'allyi'; bd.textContent = '🤝'; head.append(bd); } m.append(head);
  const ring = document.createElement('div'); ring.className = 'ring'; m.append(ring);
  const mk = (cls, ic, lab, ok, msg, fn) => { const b = document.createElement('button'); b.className = cls + (ok ? ' on' : ' off'); b.innerHTML = '<i>' + ic + '</i><span>' + lab + '</span>'; b.onclick = ev => { ev.stopPropagation(); if (!ok || !fn) { toast(msg || 'Impossible ici'); return; } hideSwd(); fn(); }; ring.append(b); };
  mk('sw', '⚔️', 'Épée', swOk, swMsg, swFn); mk('bo', '⛵', 'Bateau', boOk, boMsg, boFn);
  const hub = document.createElement('button'); hub.className = 'hub';
  if (isAlly) { hub.classList.add('trait'); hub.innerHTML = '<i>⚔️</i><span>Traître</span>'; hub.onclick = ev => { ev.stopPropagation(); hideSwd(); breakAlliance(0, o); }; }
  else if (isFoe) { hub.classList.add('ally'); hub.innerHTML = '<i>🤝</i><span>Alliance</span>'; hub.onclick = ev => { ev.stopPropagation(); hideSwd(); proposeAlliance(0, o); }; }
  else hub.style.display = 'none';
  ring.append(hub);
  m.style.display = 'flex'; const r = m.getBoundingClientRect(), vw = innerWidth, vh = innerHeight;
  m.style.left = Math.max(8, Math.min(vw - r.width - 8, cx - r.width / 2)) + 'px'; m.style.top = Math.max(8, Math.min(vh - r.height - 70, cy - r.height / 2)) + 'px';
  clearTimeout(swdTimer); swdTimer = setTimeout(hideSwd, 7000);
}
function hideSwd() { const m = $('amenu'); if (m) m.style.display = 'none'; }
$('cas').onclick = () => { if (!G.over) toast(upgradeCastle(0) ? (sfx.gong(), 'Château amélioré !') : G.players[0].castle >= 5 ? 'Château au niveau max' : 'Pas assez d’or (' + CFG.castleCost[G.players[0].castle - 1] + ' 💰)'); };
function centerOn(x, y) {
  const k = canvas.getBoundingClientRect().width / canvas.width;
  wrap.scrollLeft = x * CFG.T * k - wrap.clientWidth / 2; wrap.scrollTop = y * CFG.T * k - wrap.clientHeight / 2;
}
// Menu : pseudo et réglages gardés d'une partie à l'autre
const refreshGems = () => { $('gems').textContent = '💎 ' + gemsAvail(); $('wins').textContent = '🏆 ' + Save.get('wins', 0); $('xpchip').textContent = '⭐ ' + xpAvail() + ' XP'; $('who').textContent = '👤 ' + (Save.get('name', '') || 'Invité'); };
const LDESC = { facile: 'Facile : bots plus tranquilles, mais ils restent un peu agressifs.', normal: 'Normal : bots équilibrés, ils évitent les pays trop forts.', difficile: 'Difficile : IA tactique, bots plus forts. Ils visent le pays le plus faible, s’agrandissent vite et attaquent en supériorité.' };
const BOTOPTS = [...Array(30).keys()].map(i => i + 1).concat([40, 50, 75, 100, 150, 200, 250, 300, 350, 400]);
const recOf = m => m.id === 'mondegeant' ? null : Math.max(2, Math.round(m.cap * 0.4));      // nombre de bots le plus équilibré pour cette carte (sauf la carte du monde)
function fillBots(cap, rec) {      // le nombre de bots proposé ne dépasse jamais ce que la carte peut accueillir : ce que tu choisis = ce que tu obtiens
  const cur = +$('nb').value || 3, opts = BOTOPTS.filter(i => i <= cap), pick = opts.filter(i => i <= (rec || cur)).pop() || opts[0];
  $('nb').replaceChildren(...opts.map(i => new Option(i + (i === 1 ? ' bot' : ' bots'), i))); $('nb').value = pick;
}
fillBots(400);
const sc = Save.get('cfg', null); if (sc) { $('nb').value = sc.bots; $('lvl').value = sc.level; selMap = sc.map || 'continents'; }
$('lvl').onchange = () => $('ldesc').textContent = LDESC[$('lvl').value]; $('lvl').onchange();
refreshGems();

// ===== Écrans : compte, tutoriel, classement, boutique, cartes + classement en jeu =====
const show = id => $(id).style.display = 'flex', hide = id => $(id).style.display = 'none';
function goHome() { playing = false; closeSheet(); G.tuto = false; document.querySelectorAll('.hl').forEach(e => e.classList.remove('hl')); ['msg', 'conf', 'config', 'tdlg', 'shop', 'board', 'account', 'ranked', 'research'].forEach(hide); hideSwd(); show('home'); refreshGems(); }
$('menu').onclick = () => show('conf');          // bouton Abandonner → confirmation Oui / Non
$('no').onclick = () => hide('conf');
$('yes').onclick = goHome;
$('back').onclick = () => { hide('config'); show('home'); };

function openAccount() {
  $('aname').value = Save.get('name', '');
  $('anote').textContent = Acct.ready ? 'Ton compte est lié à ta session claude.ai : tes 💎 et 🏆 sont sauvegardés en ligne.' : 'Mode hors ligne : ta progression est sauvegardée sur cet appareil seulement.';
  show('account');
}
$('who').onclick = openAccount;
$('asave').onclick = () => {
  const n = $('aname').value.trim().slice(0, 14); if (!n) return toast('Choisis un pseudo');
  const first = !Save.get('name', ''); Save.set('name', n); CFG.username = n; hide('account'); refreshGems();
  if (first && !Save.get('cine', false)) playCinematic(() => { if (!Save.get('tuto', false)) startTutorial(); });      // 1re connexion : cinématique, puis tutoriel
  else if (first && !Save.get('tuto', false)) startTutorial();
};


const SKINS = [
  { id: 'santa', e: '🎅', name: 'Père Noël', d: 'Tes soldats deviennent des Pères Noël : bonnet, grande barbe blanche, manteau rouge, ceinture et botte noire. La couleur de la boucle montre leur grade.', price: 25, grp: 's' },
  { id: 'elf', e: '🧝', name: 'Villageois Lutins', d: 'Tes villageois deviennent des lutins : chapeau vert pointu avec une clochette, oreilles pointues, tunique verte et collants rayés.', price: 15 },
  { id: 'ginger', e: '🍪', name: 'Maisons pain d’épice', d: 'Toit en glaçage à rayures de sucre d’orge, murs en biscuit, glaçage qui coule, bonbons et cannes en sucre.', price: 30 },
  { id: 'gcastle', e: '🏰', name: 'Château en sucre', d: 'Un château de sucre rose et blanc, couvert de guirlandes, de boules et de lumières partout.', price: 40 },
  { id: 'ninja', e: '🥷', name: 'Soldats Ninjas', d: 'Tenue noire, cagoule, écharpe rouge et katana dans le dos. Silencieux et rapides (juste pour le style).', price: 20, grp: 's', shop: 'n' },
  { id: 'pirate', e: '🏴‍☠️', name: 'Soldats Pirates', d: 'Tricorne à tête de mort, cache-œil, grande barbe, marinière aux couleurs de ton pays et sabre.', price: 25, grp: 's', shop: 'n' },
  { id: 'knight', e: '🛡️', name: 'Chevaliers dorés', d: 'Armure dorée brillante, visière, plumet aux couleurs de ton pays et épée d’argent.', price: 35, grp: 's', shop: 'n' },
  { id: 'king', e: '👑', name: 'Soldats Rois', d: 'Couronne en or, manteau violet bordé d’hermine, grande barbe blanche et sceptre. Très rare : un skin légendaire.', price: 60, grp: 's', shop: 'n' },
  { id: 'viking', e: '🪓', name: 'Soldats Vikings', d: 'Casque à cornes, grande barbe rousse, tunique de fourrure aux couleurs de ton pays et hache de guerre.', price: 30, grp: 's', shop: 'n' },
  { id: 'zombie', e: '🧟', name: 'Soldats Zombies', d: 'Peau verte, yeux rouges, vêtements en lambeaux et bras tendus. Fait peur à tes ennemis !', price: 20, grp: 's', shop: 'n' }
], SKIN_END = new Date(2027, 0, 6).getTime();      // fin de l'événement : 6 janvier 2027
const saleOpen = () => Date.now() < SKIN_END;
const skinSale = s => s.shop === 'n' || saleOpen();
const equipOnly = ids => { const seen = new Set(), out = []; for (const id of ids) { const g = (SKINS.find(s => s.id === id) || {}).grp; if (g) { if (seen.has(g)) continue; seen.add(g); } out.push(id); } return out; };     // un seul skin de soldat à la fois
function toggleSkin(id, on) { const a = Save.get('skinon', []).filter(z => z !== id); if (!on) { const g = (SKINS.find(s => s.id === id) || {}).grp; Save.set('skinon', [...(g ? a.filter(z => (SKINS.find(s => s.id === z) || {}).grp !== g) : a), id]); } else Save.set('skinon', a); }
let shopTab = 'lim', shopCat = null;
function leftText() { const ms = SKIN_END - Date.now(); if (ms <= 0) return 'Terminé'; const d = Math.floor(ms / 864e5), hh = Math.floor(ms % 864e5 / 36e5), m = Math.floor(ms % 36e5 / 6e4); return '⏳ Fin dans ' + (d ? d + ' j ' : '') + hh + ' h ' + m + ' min'; }
function skinIcon(s) {      // aperçu pixel art de chaque skin
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; const T0 = CFG.T; CFG.T = 8;
  g.fillStyle = s.id === 'gcastle' || s.id === 'ginger' ? '#5aa23c' : '#5aa23c'; g.fillRect(0, 0, 64, 64);
  try {
    if (s.grp === 's' || s.grp === 'v' || s.id === 'elf') { const t = document.createElement('canvas'); t.width = t.height = 16; const tg = t.getContext('2d'); G_SKINPREV = s.id; drawUnit(tg, s.grp === 's' ? { type: 'soldier', kind: 3, x: 0.4, y: 0.5, f: false, owner: 0 } : { type: 'civilian', role: 'villager', x: 0.4, y: 0.5, f: false, owner: 0 }, '#c1121f'); G_SKINPREV = null; g.drawImage(t, 0, 0, 16, 16, 4, 2, 56, 56); }
    else { const big = s.id === 'gcastle', w = big ? 4 : 2, it = { type: big ? 'base' : 'house3', cat: big ? 'base' : 'house', x: 1, y: 1, w, h: w, hp: 1, max: 1, owner: 0 }, t = document.createElement('canvas'); t.width = t.height = (w + 2) * 8; const tg = t.getContext('2d'); tg.drawImage(skinSprite(it, s.id, '#c1121f'), 0, 0); const k = 60 / ((w + 0.4) * 8); g.drawImage(t, 8 - 4, 8 - 4, (w + 2) * 8, (w + 2) * 8, 2 - 8 * k + 8 * k * 0.5, 2 - 8 * k + 8 * k * 0.5, (w + 2) * 8 * k, (w + 2) * 8 * k); }
  } catch (e) { console.warn(e); }
  CFG.T = T0; return cv;
}
function renderShop() {
  $('sgems').textContent = '💎 ' + gemsAvail(); $('xtimer').textContent = leftText();
  $('stab-n').classList.toggle('on', shopTab === 'n'); $('stab-l').classList.toggle('on', shopTab === 'lim'); $('xban').style.display = shopTab === 'lim' ? 'flex' : 'none';
  const box = $('skins'); box.textContent = '';
  if (shopTab === 'n' && !shopCat) {      // catalogue : on touche une catégorie pour voir ses skins
    const cats = [['🪖', 'Skins de soldats', 's'], ['👷', 'Skins de villageois', 'v'], ['🏠', 'Skins de maisons', 'h'], ['💥', 'Skins de soldats spéciaux (1 seule utilisation)']];
    cats.forEach(([e, n, k]) => {
      const c = document.createElement('div'); c.className = 'sk' + (k ? ' cat' : ' lock');
      if (k && SKINS.some(s => s.shop === 'n' && s.grp === k)) { const l = SKINS.filter(s => s.shop === 'n' && s.grp === k), nb = l.filter(s => skinOwned(s.id)).length; c.innerHTML = '<div class="skic big">' + e + '</div><div class="skt"><b>' + n + '</b><small>' + l.length + ' skins · ' + nb + ' acheté' + (nb > 1 ? 's' : '') + '</small></div><span class="ch2 go">VOIR ▶</span>'; c.onclick = () => { shopCat = k; renderShop(); $('shop').scrollTop = 0; }; }
      else c.innerHTML = '<div class="skic big">' + e + '</div><div class="skt"><b>' + n + '</b><small>🔒 Disponible dans le <b>chapitre 2</b></small></div><span class="ch2">CH. 2</span>';
      box.append(c);
    });
    return;
  }
  if (shopTab === 'n' && shopCat) { const bk = document.createElement('button'); bk.className = 'eqall'; bk.textContent = '◀ Retour au catalogue'; bk.onclick = () => { shopCat = null; renderShop(); }; box.append(bk); const t = document.createElement('p'); t.className = 'eqnote'; t.textContent = ({ s: '🪖 Skins de soldats', v: '👷 Skins de villageois', h: '🏠 Skins de maisons' })[shopCat] || ''; box.append(t); }
  const list = shopTab === 'eq' ? SKINS.filter(s => skinOwned(s.id)) : SKINS.filter(s => s.shop !== 'r' && (s.shop === 'n') === (shopTab === 'n') && (shopTab !== 'n' || s.grp === shopCat));
  if (shopTab === 'eq') {
    const n = document.createElement('p'); n.className = 'eqnote'; n.textContent = list.length ? 'Touche un skin pour l’équiper ou le retirer. Tu peux en équiper autant que tu veux.' : 'Tu n’as encore acheté aucun skin. Va les acheter dans la 🛒 Boutique !'; box.append(n);
    if (list.length > 1) { const all = document.createElement('button'); all.className = 'eqall'; const allOn = equipOnly(list.map(s => s.id)).every(id => skinOn(id)); all.textContent = allOn ? 'Tout retirer' : 'Tout équiper'; all.onclick = () => { Save.set('skinon', allOn ? [] : equipOnly(list.map(s => s.id))); renderShop(); }; box.append(all); }
  }
  list.forEach(s => {
    const own = skinOwned(s.id), on = skinOn(s.id), c = document.createElement('div'); c.className = 'sk' + (on ? ' on' : '');
    const ic = skinIcon(s); ic.className = 'skic';
    const t = document.createElement('div'); t.className = 'skt'; t.innerHTML = '<b>' + s.e + ' ' + s.name + (s.price > 55 ? ' <em class="rare">RARE</em>' : '') + '</b><small>' + s.d + '</small>';
    const b = document.createElement('button');
    if (own && shopTab !== 'eq') { b.textContent = '✔ Acheté'; b.className = 'eq'; b.disabled = true; }
    else if (own) { b.textContent = on ? '✔ Équipé' : 'Équiper'; b.className = on ? 'eq' : 'g'; b.onclick = () => { toggleSkin(s.id, on); renderShop(); }; }
    else if (!skinSale(s)) { b.textContent = '⏳ Terminé'; b.disabled = true; }
    else { b.innerHTML = 'Acheter · 💎 ' + s.price; if (gemsAvail() < s.price) b.classList.add('poor'); b.onclick = () => { if (gemsAvail() < s.price) { toast('💎 Il te faut ' + s.price + ' 💎 (tu en as ' + gemsAvail() + ')'); return; } Save.set('spent', Save.get('spent', 0) + s.price); Save.set('skins', [...Save.get('skins', []), s.id]); Save.set('skinon', [...Save.get('skinon', []), s.id]); sfx.built && sfx.built(); renderShop(); toast('🎉 ' + s.name + ' acheté et équipé !'); }; }
    c.append(ic, t, b); box.append(c);
  });
}
$('stab-n').onclick = () => { shopTab = 'n'; shopCat = null; renderShop(); };
$('stab-l').onclick = () => { shopTab = 'lim'; renderShop(); };
let shopTimer = null;
$('bequip').onclick = () => { $('shop').classList.add('eqonly'); $('shoptitle').textContent = '🎽 Équiper'; shopTab = 'eq'; renderShop(); show('shop'); };
$('bshop').onclick = () => { $('shop').classList.remove('eqonly'); $('shoptitle').textContent = '🛒 Boutique'; if (shopTab === 'eq') shopTab = 'lim'; renderShop(); show('shop'); clearInterval(shopTimer); shopTimer = setInterval(() => { if ($('shop').style.display === 'none') return clearInterval(shopTimer); $('xtimer').textContent = leftText(); }, 20000); };
$('sclose').onclick = () => hide('shop');
$('bclose').onclick = () => hide('board');
if ($('bboard')) $('bboard').onclick = async () => {
  show('board'); const box = $('brows'); box.textContent = 'Chargement…';
  const rows = await Acct.top().catch(() => null);
  if (!rows) { box.textContent = Acct.ready ? 'Classement indisponible pour le moment.' : 'Le classement en ligne demande une connexion claude.ai (version hébergée sur claude.ai).'; return; }
  if (!rows.length) { box.textContent = 'Personne n’a encore gagné. Sois le premier ! 🏆'; return; }
  box.replaceChildren(...rows.map((r, i) => { const d = document.createElement('div'); d.className = 'brow' + (r.id === Acct.uid ? ' me' : ''); d.textContent = '#' + (i + 1) + '   ' + r.name + '   —   🏆 ' + r.wins; return d; }));
};

// Aperçu des cartes : le vrai terrain, dessiné 1 pixel par case
const thumbs = {};
const CATS = [['monde', '🌍 Monde & continents'], ['region', '🗺️ Régions'], ['pays', '🏳️ Pays'], ['fiction', '🎲 Imaginaires']];
function buildMapCards() {
  $('tabs').replaceChildren(...CATS.map(([id, label]) => {
    const b = document.createElement('button'); b.textContent = label; b.className = 'tab' + (id === selCat ? ' on' : ''); b.onclick = () => { selCat = id; buildMapCards(); }; return b;
  }));
  const box = $('maps'); box.replaceChildren();
  MAPS.filter(m => m.cat === selCat).forEach((m, i) => {
    const card = document.createElement('div'), b = document.createElement('b');
    const cv = thumbs[m.id] || (thumbs[m.id] = Object.assign(document.createElement('canvas'), { width: m.w || 360, height: m.h || 220 }));
    card.className = 'mc' + (m.id === selMap ? ' sel' : ''); b.textContent = m.name + (m.cap !== undefined ? ' · 🤖 max ' + m.cap + (recOf(m) ? ' · ⚖️ ' + recOf(m) : '') : ''); card.append(cv, b); box.append(card);
    card.onclick = () => { selMap = m.id; box.querySelectorAll('.mc').forEach(c => c.classList.remove('sel')); card.classList.add('sel'); fillBots(mapCap(m), recOf(m)); };
    if (!cv.dataset.done) setTimeout(() => {
      const g = cv.getContext('2d');
      paintThumb(m, cv, b); cv.dataset.done = '1';
    }, i * 40);
  });
}

// Classement en jeu (petit, transparent) : pays avec le plus d'or et de soldats
let rkT = 0;
function updateRank() {
  $('rank').style.display = playing ? 'block' : 'none'; $('sendbar').style.display = playing ? 'flex' : 'none';
  const now = performance.now(); if (now - rkT < 500) return; rkT = now;
  $('xp').textContent = xpAvail() + (G.xp ? ' (+' + G.xp + ')' : '');
  const SC = {}; for (const u of G.units) if (u.type === 'soldier') SC[u.owner] = (SC[u.owner] || 0) + 1;
  if (G.landGen !== G.gen) { G.landGen = G.gen; let n = 0; for (let y = 0; y < CFG.H; y++) for (let x = 0; x < CFG.W; x++) if (GameMap.tiles[y][x].t !== 1) n++; G.landN = n || 1; }
  const TC = new Int32Array(G.players.length); for (let k = 0; k < G.terr.length; k++) { const o = G.terr[k]; if (o >= 0) TC[o]++; }
  const rk = G.players.filter(q => q.alive).map(q => ({ q, s: SC[q.id] || 0, t: TC[q.id] / G.landN * 100 })).sort((a, b) => b.t - a.t || b.s - a.s);      // classement par territoire, comme OpenFront
  const me = rk.findIndex(r => r.q.id === 0), rows = rk.slice(0, 5).map((r, i) => [i + 1, r]);
  if (me >= 5) rows.push([me + 1, rk[me]]);
  const head = document.createElement('div'); head.className = 'rk h'; head.innerHTML = '<span>#</span><span>Pays</span><span>Terre</span><span>🪖</span><span>💰</span>';
  const goal = document.createElement('div'); goal.className = 'rk goal'; goal.textContent = '🎯 Gagne avec 60 % de la carte';
  $('rank').replaceChildren(head, ...rows.map(([n, r]) => {
    const d = document.createElement('div'); d.className = 'rk' + (r.q.id === 0 ? ' me' : '');
    const f = (v, t) => { const s = document.createElement('span'); s.textContent = v; if (t) s.title = t; return s; };
    const nm = f(r.q.name); nm.style.borderLeft = '4px solid ' + r.q.color; nm.style.paddingLeft = '5px'; if (r.q.id !== 0 && r.q.strat && r.q.strat !== 'equilibre') { const sb = document.createElement('b'); sb.className = 'allyi'; sb.textContent = { eco: '🐷', depensier: '💸', riche: '💰', puissant: '⚔️' }[r.q.strat]; sb.title = r.q.strat; nm.append(sb); } if (r.q.id !== 0 && r.q.adv !== undefined && Math.abs(r.q.adv - 1) > 0.15) { const rs = document.createElement('b'); rs.className = 'allyi'; rs.textContent = r.q.adv > 1 ? '🧪▲' : '🧪▼'; rs.title = r.q.adv > 1 ? 'Plus avancé que toi en recherche' : 'Moins avancé que toi en recherche'; nm.append(rs); } if (r.q.id !== 0 && allied(0, r.q.id)) { const al = document.createElement('b'); al.className = 'allyi'; const s = Math.ceil(allyLeft(0, r.q.id)); al.textContent = '🤝' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); nm.append(al); }
    d.append(f(n), nm, f((r.t < 10 ? r.t.toFixed(1) : Math.round(r.t)) + '%'), f(r.s), f(Math.floor(r.q.gold) >= 10000 ? (r.q.gold / 1000).toFixed(0) + 'k' : Math.floor(r.q.gold)));
    return d;
  }), goal);
}

CFG.username = Save.get('name', '') || undefined;
const afterLang = () => { if (!Save.get('name', '')) openAccount(); else if (!Save.get('cine', false)) playCinematic(() => show('home')); };      // tout le monde voit la cinématique une fois (même les anciens joueurs)
Acct.init().finally(() => { if (!Save.get('lang', '')) { show('langpick'); } else afterLang(); refreshGems(); });

// ===== Tutoriel guidé : une vraie partie sur une île, le bot reste passif pendant que tu apprends =====
let TS = [], si = 0, stepBase = 0;
const ownCount = () => { let n = 0; for (const o of G.terr) if (o === 0) n++; return n; };
function startTutorial() {
  ['home', 'config', 'account', 'shop', 'board', 'conf', 'msg'].forEach(hide);
  CFG.bots = 1; CFG.level = 'facile'; CFG.map = 'tuto'; CFG.free = false;
  start(); G.tuto = true; G.players[0].gold = 150; playing = true;
  TS = [
    { e: '👋', h: 'Bienvenue !', t: 'Dans My Army, tu construis un village, tu fais une armée et tu prends les pays des autres. Ce tutoriel dure 2 minutes.' },
    { e: '🏆', h: 'Le but du jeu', t: 'Détruis toutes les bases ennemies pour gagner.\n💎 1 base détruite = 1 diamant · 🏆 partie gagnée = 6 diamants.' },
    { e: '🗺️', h: 'Ton territoire', t: 'Ta zone est colorée avec un bord foncé. Tu peux construire seulement à l’intérieur.\nTu peux bouger la carte avec ton doigt et zoomer avec ＋ et −.' },
    { e: '🌾', h: 'Étape 1 : une ferme', t: 'Une ferme te donne de l’or toute seule, toutes les 2 secondes. L’or sert à tout acheter.', do: '👉 Touche 🔨 Construire → 🌾 Fermes → « Ferme du pauvre », puis touche une case de ton territoire.', hl: '#hammer', tab: '🌾 Fermes', item: 'Ferme du pauvre', gold: 150, ok: () => nCat(0, 'farm') >= 1 },
    { e: '🏭', h: 'Étape 2 : une usine', t: 'Une usine rapporte beaucoup plus d’or qu’une ferme. Au début tu peux avoir 3 fermes et 1 usine.', do: '👉 Touche 🔨 Construire → 🏭 Usines → « Usine du pauvre », puis touche une case.', hl: '#hammer', tab: '🏭 Usines', item: 'Usine du pauvre', gold: 250, ok: () => nCat(0, 'fact') >= 1 },
    { e: '🏠', h: 'Étape 3 : une maison', t: 'Les villageois habitent dans des maisons. Plus la maison est chère, plus elle a de places (et plus elle est belle !).', do: '👉 Touche 🔨 Construire → 🏠 Maisons → « Maison du pauvre », puis touche une case.', hl: '#hammer', tab: '🏠 Maisons', item: 'Maison du pauvre', gold: 100, ok: () => nCat(0, 'house') >= 1 },
    { e: '🧱', h: 'Étape 4 : un mur', t: 'Un mur ralentit l’ennemi : il doit le casser pour passer.', do: '👉 Touche 🔨 Construire → 🧱 Murs → « Mur en bois mal fait », puis touche une case.', hl: '#hammer', tab: '🧱 Murs', item: 'Mur en bois', gold: 100, ok: () => nCat(0, 'wall') >= 1 },
    { e: '🛖', h: 'Étape 5 : former des soldats', t: 'Pour avoir des soldats, il faut un centre de formation. Chaque centre débloque un type de soldat et ne se construit qu’une fois.', do: '👉 Touche 🔨 Construire → 🛖 Formation → « Centre de formation Noob », puis touche une case.', hl: '#hammer', tab: '🛖 Formation', item: 'Centre de formation Noob', gold: 250, ok: () => hasCenter(0, 0) },
    { e: '👷', h: 'Étape 6 : un villageois', t: 'Un villageois rapporte de l’or toutes les 2 secondes. Tu en as autant que tes maisons le permettent.', do: '👉 Touche 👥 PNJ → 👷 Villageois → « Villageois ».', hl: '#pnj', tab: '👷 Villageois', item: 'Villageois', gold: 100, ok: () => count(0, 'civilian') >= 2 },
    { e: '🪖', h: 'Étape 7 : un soldat', t: 'Les soldats se battent pour toi. Dégâts : Noob 1 · Apprenti 2 · Soldat 3 · Pro 4 · Général 5.', do: '👉 Touche 👥 PNJ → 🪖 Soldats → « Noob ».', hl: '#pnj', tab: '🪖 Soldats', item: 'Noob', gold: 100, ok: () => count(0, 'soldier') >= 2 },
    { e: '🧑‍🌾', h: 'Deux villageois spéciaux', t: 'Le Fermier (50 or) rend tes fermes plus riches (+10 %).\nLe Médecin (200 or) soigne tes soldats blessés.' },
    { e: '🏰', h: 'Étape 8 : le château', t: 'Ton château a 5 niveaux. Plus il monte, plus tu peux avoir de soldats (5 · 15 · 30 · 60 · 200) et de bâtiments.', do: '👉 Touche le bouton violet ⬆️ Château en bas.', hl: '#cas', gold: 250, ok: () => G.players[0].castle >= 2 },
    { e: '➕', h: 'Étape 9 : agrandir ton territoire', t: 'Tu peux prendre de la place sur la carte : +10×10 cases pour 20 or.', do: '👉 Appuie 2 fois sur une case libre juste à côté de ton territoire, puis touche ⚔️ (la moitié épée du rond) : tes soldats vont récolter le terrain.', gold: 60, ok: () => ownCount() > stepBase },
    { e: '⚔️', h: 'Étape 10 : attaquer', t: 'Le curseur en bas règle le pourcentage de ton armée envoyée.', do: '👉 Appuie 2 fois sur un pays ennemi voisin, puis touche ⚔️ rouge : tes soldats attaquent son château. (Pays loin : moitié ⛵ bateau.)', ok: () => G.sent > 0 },
    { e: '🎉', h: 'Bravo, c’est fini !', t: 'Tu vas revenir au menu (+100 XP la 1re fois).\nAgrandis-toi, forme une armée et détruis les bases pour gagner des 💎. Bonne chance !' }
  ];
  si = 0; showStep();
}
function showStep() {
  const s = TS[si];
  document.querySelectorAll('.hl').forEach(e => e.classList.remove('hl'));
  if (s.hl) document.querySelectorAll(s.hl).forEach(e => e.classList.add('hl'));
  if (s.gold) G.players[0].gold = Math.max(G.players[0].gold, s.gold);
  stepBase = ownCount();
  $('dav').textContent = s.e || '🎯'; $('dtt').textContent = s.h || ''; $('dtx').textContent = s.t;
  $('dstep').textContent = 'Étape ' + (si + 1) + ' / ' + TS.length; $('dbar').firstChild.style.width = Math.round((si + 1) / TS.length * 100) + '%';
  $('dto').textContent = s.do || ''; $('dto').style.display = s.do ? 'block' : 'none'; $('dto').classList.remove('fait');
  $('dnext').disabled = !!s.ok; $('dnext').textContent = si === TS.length - 1 ? 'Terminer ✔' : 'Suivant ▶';
  show('tdlg'); $('tdlg').style.top = (document.querySelector('header').getBoundingClientRect().bottom + 6) + 'px';
}
function tutoTick() {
  if (!G.tuto) return;
  const s = TS[si];
  if (s.ok && !s.done && s.ok()) { s.done = true; $('dnext').disabled = false; $('dto').textContent = '✅ Bien joué ! Touche « Suivant ».'; $('dto').classList.add('fait'); document.querySelectorAll('.hl').forEach(e => e.classList.remove('hl')); toast('✅ Bien joué !'); }
  if (s.ok && !s.done && (s.tab || s.item) && $('sheet').style.display !== 'none') {      // dans le menu 🔨 / 👥 : on fait briller le bon onglet et le bon bouton
    $('sheet').querySelectorAll('.tab').forEach(t => t.classList.toggle('hl', !!s.tab && t.textContent === s.tab));
    $('sheet').querySelectorAll('.it').forEach(b => b.classList.toggle('hl', !!s.item && b.firstChild && b.firstChild.textContent.startsWith(s.item) && !b.classList.contains('lock')));
  }
}
function endTutorial() { if (!Save.get('tuto', false)) Save.set('xp', Save.get('xp', 0) + 100); Save.set('tuto', true); goHome(); }     // fin du tuto : +100 XP la 1re fois, retour au menu
$('dnext').onclick = () => { if (si < TS.length - 1) { si++; showStep(); } else endTutorial(); };
$('dskip').onclick = endTutorial;
$('btuto').onclick = startTutorial;

// ===== Menus 🔨 Construire et 👥 PNJ =====
const BCATS = [['house', '🏠 Maisons'], ['farm', '🌾 Fermes'], ['fact', '🏭 Usines'], ['wall', '🧱 Murs'], ['train', '🛖 Formation'], ['mport', '⚓ Port militaire'], ['fport', '🎣 Port de pêche']];
let sheetMode = null, bCat = 'house', pCat = 'sol', qty = 1;
function closeSheet() { sheetMode = null; $('sheet').style.display = 'none'; }
function openSheet(mode) { if (sheetMode === mode) return closeSheet(); sheetMode = mode; renderSheet(); }
function renderSheet() {
  const box = $('sheet'); box.style.display = 'block'; box.replaceChildren();
  const tabs = document.createElement('div'); tabs.className = 'tabs'; box.append(tabs);
  const tab = (label, on, fn) => { const b = document.createElement('button'); b.textContent = label; b.className = 'tab' + (on ? ' on' : ''); b.onclick = fn; tabs.append(b); };
  const item = (title, sub, locked, fn) => { const b = document.createElement('button'), t = document.createElement('b'), s = document.createElement('small'); b.className = 'it' + (locked ? ' lock' : ''); t.textContent = title; s.textContent = sub; b.append(t, document.createElement('br'), s); b.onclick = fn; box.append(b); };
  if (sheetMode === 'build') BCATS.forEach(([id, l]) => tab(l, id === bCat, () => { bCat = id; renderSheet(); }));
  else { tab('🪖 Soldats', pCat === 'sol', () => { pCat = 'sol'; renderSheet(); }); tab('👷 Villageois', pCat === 'vil', () => { pCat = 'vil'; renderSheet(); }); [1, 5, 10].forEach(q => tab('×' + q, qty === q, () => { qty = q; renderSheet(); })); }
  tab('✕', false, closeSheet);
  const buy = (n, fn) => { let ok = 0, why; for (let i = 0; i < n; i++) { const r = fn(); if (r === true) ok++; else { why = r; break; } } toast(ok ? '✅ ' + ok + ' recruté(s)' : why); renderSheet(); };
  if (sheetMode === 'build') Object.values(ITEMS).filter(i => i.cat === bCat && !i.hide).forEach(it => {
    const built = it.once && G.blds.some(b => b.owner === 0 && b.type === it.id);
    const stat = it.cat === 'house' ? 'capacité ' + it.cap + ((it.w || 1) * (it.h || 1) > 1 ? ' · ' + (it.w || 1) * (it.h || 1) + ' blocs' : '') : it.rate ? '+' + it.rate + ' or/s' : it.cat === 'wall' ? 'résistance ' + it.hp / 10 : it.coast ? 'au bord de l’eau · ' + (it.cat === 'mport' ? CFG.portMax[0] + ' max au départ' : CFG.fportMax[0] + ' max au départ') : it.info ? it.info : 'débloque ' + SOLDIERS[it.kind].name + ' · 1 seul';
    const open = isOpen(0, resOfItem(it.id));
    item(it.name, it.cost + ' 💰 · ' + stat + (built ? ' · ✔ construit' : '') + (open ? '' : ' · 🧪 recherche requise'), built || !open, () => { if (!open) return toast(LOCKMSG); G.tool = it.id; $('del').classList.remove('on'); $('hammer').classList.add('on'); closeSheet(); toast(it.name + ' : touche une case de ton territoire'); });
  });
  else if (pCat === 'sol') SOLDIERS.forEach((k, i) => item(k.name, k.cost + ' 💰 · ' + k.dmg + ' dégât' + (k.dmg > 1 ? 's' : '') + (k.unique ? ' · chef (1 seul)' : '') + (isOpen(0, resOfKind(i)) ? (hasCenter(0, i) ? '' : ' · 🔒') : ' · 🧪 recherche requise'), !hasCenter(0, i) || !isOpen(0, resOfKind(i)), () => buy(k.unique ? 1 : qty, () => recruit(0, i))));
  else VILLAGERS.forEach(v => item(v.name, v.cost + ' 💰 · ' + v.desc + (isOpen(0, resOfRole(v.role)) ? '' : ' · 🧪 recherche requise'), !isOpen(0, resOfRole(v.role)), () => buy(qty, () => hire(0, v.role))));
}
$('hammer').onclick = () => { if (G.over) return; if (G.tool && sheetMode !== 'build') setTool(G.tool); else openSheet('build'); };
$('pnj').onclick = () => { if (!G.over) openSheet('pnj'); };
function sizeCanvas() {       // chaque carte a sa taille
  const w = CFG.W * CFG.T, h = CFG.H * CFG.T;
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  cw = CFG.W * PPT; canvas.style.width = cw + 'px';      // zoom de départ recalculé à chaque partie
}

// ===== 🧪 Recherche : dépense ton XP pour débloquer les niveaux supérieurs =====
const RES_CATS = [['boat', '⛵ Bateaux'], ['house', '🏠 Maisons'], ['farm', '🌾 Fermes'], ['fact', '🏭 Usines'], ['wall', '🧱 Murs'], ['sol', '🪖 Soldats'], ['vil', '👷 Villageois']];
let rCat = 'house';
const WHAT = { house: 'Une maison fait vivre des villageois : plus elle est grande, plus il y en a, et ils te rapportent de l’or.', farm: 'Une ferme produit de l’or toute seule, toutes les 2 secondes.', fact: 'Une usine produit beaucoup d’or toutes les 4 secondes.', wall: 'Un mur arrête les ennemis. Plus il est solide, plus il résiste.', sol: 'Un centre de formation + un soldat plus fort, pour mieux combattre.', vil: 'Un villageois spécial qui t’aide à gagner plus d’or ou à soigner.', boat: 'Un bateau pour traverser l’eau (soldats) ou pêcher de l’or.' };
function resIcon(r) {      // petite image du bâtiment / soldat / villageois à gauche de la ligne
  const box = document.createElement('div'); box.className = 'ricon';
  try {
    const it = ITEMS[r.id], cv = document.createElement('canvas'), w = it ? it.w || 1 : 1, hh = it ? it.h || 1 : 1; const T0 = CFG.T; CFG.T = 64; cv.width = 64 * w; cv.height = 64 * hh; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    if (it) { try { drawBuilding(g, { type: r.id, cat: it.cat, x: 0, y: 0, w, h: hh, hp: 1, max: 1 }, '#c1121f'); } finally { CFG.T = T0; } box.append(cv); }
    else if (r.cat === 'sol') { CFG.T = T0; drawUnit(g, { type: 'soldier', kind: +r.id.slice(3), x: 0, y: 0, f: false }, '#c1121f'); box.append(cv); }
    else if (r.cat === 'vil') { CFG.T = T0; drawUnit(g, { type: 'civilian', role: r.id.slice(4), x: 0, y: 0, f: false }, '#c1121f'); box.append(cv); }
    else { CFG.T = T0; box.textContent = r.id.startsWith('f') ? '🎣' : '⛵'; }
  } catch (e) { box.textContent = '❓'; }
  return box;
}
function renderResearch() {
  const q = $('rsearch').value.trim().toLowerCase(), have = Save.get('research', []);
  $('rxp').textContent = '⭐ ' + xpAvail() + ' XP disponibles';
  $('rtabs').replaceChildren(...RES_CATS.map(([id, l]) => { const b = document.createElement('button'); b.textContent = l; b.className = 'tab' + (!q && id === rCat ? ' on' : ''); b.onclick = () => { rCat = id; $('rsearch').value = ''; renderResearch(); }; return b; }));
  const list = $('rlist'); list.replaceChildren();
  RESEARCH.filter(r => q ? r.name.toLowerCase().includes(q) : r.cat === rCat).forEach(r => {
    const row = document.createElement('div'), info = document.createElement('div'), t = document.createElement('b'), s = document.createElement('small'), btn = document.createElement('button');
    row.className = 'rrow'; t.textContent = r.name; s.textContent = r.desc; info.append(t, document.createElement('br'), s, document.createElement('br'), Object.assign(document.createElement('em'), { textContent: WHAT[r.cat] || '' }));
    const owned = have.includes(r.id), reqOk = !r.req || have.includes(r.req), can = xpAvail() >= r.xp;
    btn.textContent = owned ? '✔ Débloqué' : !reqOk ? '🔒 Niveau précédent d’abord' : '⭐ ' + r.xp + ' XP';
    btn.disabled = owned || !reqOk || !can; if (!owned && reqOk && !can) btn.title = 'Il te manque ' + (r.xp - xpAvail()) + ' XP';
    btn.onclick = () => { if (unlockResearch(r)) { sfx.ding(); toast('🧪 ' + r.name + ' débloqué !'); refreshGems(); renderResearch(); } };
    row.append(resIcon(r), info, btn); list.append(row);
  });
  if (!list.children.length) list.textContent = 'Aucun résultat.';
}
$('bres').onclick = () => { hide('home'); show('research'); renderResearch(); };
$('rclose').onclick = () => { hide('research'); show('home'); refreshGems(); };
$('rsearch').oninput = renderResearch;
refreshGems();

// ===== Cartes : capacité en bots, aperçu =====
const mapCap = m => m.cap !== undefined ? m.cap : (m.cap = GameMap.capOfTiles(GameMap.build(m), m.w || 360, m.h || 220));
function paintThumb(m, cv, label) {
  const W = m.w || 360, H = m.h || 220, T = GameMap.build(m); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'); T.forEach((row, y) => row.forEach((t, x) => { g.fillStyle = tileColor(t, m.biome); g.fillRect(x, y, 1, 1); }));
  m.cap = GameMap.capOfTiles(T, W, H); if (label) label.textContent = m.name + ' · 🤖 max ' + m.cap + (recOf(m) ? ' · ⚖️ ' + recOf(m) : '');
  if (m.id === selMap) fillBots(m.cap);
}
// ===== ▶ Jeu : la carte change toutes les minutes ; seul ce mode donne XP, 💎 et 🏆 =====
const RANKED = ['mondegeant', 'continents', 'europe', 'asie', 'pangeegeante', 'afrique', 'namerique', 'deux', 'archipel', 'anneau', 'samerique', 'desert', 'glacier'];
const rankedId = () => RANKED[Math.floor(Date.now() / 60000) % RANKED.length];
let rShown = null;
function showRanked() {
  const m = MAPS.find(x => x.id === rankedId()); $('rname').textContent = m.name;
  if (rShown !== m.id) { rShown = m.id; paintThumb(m, $('rthumb')); }
  $('rtimer').textContent = '⏱ Prochaine carte dans ' + (60 - Math.floor(Date.now() / 1000) % 60) + ' s';
}
setInterval(() => { if ($('ranked').style.display === 'flex') showRanked(); }, 1000);
$('rback').onclick = () => { hide('ranked'); show('home'); };
$('rplay').onclick = () => {
  CFG.free = false; CFG.bots = 30; CFG.level = 'normal'; CFG.map = rankedId(); hide('ranked');
  connecting(() => { start(); playing = true; centerOn(G.players[0].base.x, G.players[0].base.y); });
};
// ===== Alerte quand ton pays est attaqué, son on/off, clic =====
let lastAlert = -99;
function checkAlert() {
  if (!playing || G.over || !G.players.length) return;
  const p = G.players[0];
  if (G.time - (p.hitT || -99) < 1 && G.time - lastAlert > 6) { lastAlert = G.time; sfx.alert(); toast('⚠️ Ton pays est attaqué !'); }
}
if (Save.get('mute', false)) { sfx.toggle(); $('mute').textContent = '🔇'; }
$('mute').onclick = () => { const m = sfx.toggle(); $('mute').textContent = m ? '🔇' : '🔊'; Save.set('mute', m); };
document.addEventListener('pointerdown', () => sfx.unlock(), true);     // débloque le son dès le premier toucher
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('button')) sfx.click(); });

// ===== 🗑️ Supprimer une construction =====
$('del').onclick = () => {
  if (G.over) return; closeSheet(); const on = G.tool !== 'delete'; G.tool = on ? 'delete' : null;
  $('del').classList.toggle('on', on); $('hammer').classList.remove('on'); if (on) toast('🗑️ Touche une de tes constructions pour la supprimer (50 % remboursés)');
};
// ===== 🎄 Noël : le menu est décoré du 1er au 31 décembre, puis la décoration disparaît toute seule (et revient chaque année) =====
if (new Date().getMonth() === 11) {
  document.body.classList.add('noel');
}



// ===== Enveloppe de demande d'alliance (dure 20 s) =====
const envBox = document.createElement('div'); envBox.id = 'env'; document.body.append(envBox);
let envShown = null;
function updateEnv() {
  const e = playing && !G.over ? G.env : null;
  if (!e) { envBox.style.display = 'none'; envShown = null; return; }
  if (envShown !== e) {
    envShown = e; const nm = G.players[e.other].name;
    envBox.innerHTML = '<div class="envl"><div class="envi"><b></b></div><div class="envt"><u>' + (e.kind === 'ask' ? 'Demande d’alliance' : e.kind === 'help' ? 'Ton allié est attaqué !' : 'Renouveler l’alliance ?') + '</u><small>' + (e.kind === 'ask' ? nm + ' te propose une alliance' : e.kind === 'help' ? nm + ' est attaqué par ' + G.players[e.foe].name + ' : l’aider ?' : 'Ton alliance avec ' + nm + ' va se terminer') + '</small></div></div><div class="envbar"><i></i></div><div class="envb"><button class="y">✔ Oui</button><button class="n">✖ Non</button></div>';
    envBox.querySelector('.y').onclick = () => answerEnv(true); envBox.querySelector('.n').onclick = () => answerEnv(false);
    envBox.style.display = 'block';
  }
  envBox.querySelector('.envbar i').style.width = Math.max(0, (e.until - G.time) / 20 * 100) + '%';
}
setInterval(updateEnv, 150);


// ===== Écran « Connexion à la carte… » : 4 à 8 s (au hasard) avant de jouer =====
const conBox = document.createElement('div'); conBox.id = 'conmap';
conBox.innerHTML = '<div class="cmt">🗺️ Connexion à la carte…</div><div class="cmb"><i></i></div><div class="cms"></div>';
document.body.append(conBox);
let conTimer = null;
function connecting(go) {
  const dur = 4000 + Math.random() * 4000, t0 = performance.now(), bar = conBox.querySelector('i'), st = conBox.querySelector('.cms');
  const steps = ['Recherche des serveurs…', 'Chargement de la carte…', 'Placement des pays…', 'Arrivée des bots…', 'Presque prêt !'];
  conBox.style.display = 'flex'; bar.style.width = '0%'; clearInterval(conTimer);
  conTimer = setInterval(() => {
    const k = Math.min(1, (performance.now() - t0) / dur); bar.style.width = (k * 100) + '%'; st.textContent = steps[Math.min(steps.length - 1, Math.floor(k * steps.length))];
    if (k >= 1) { clearInterval(conTimer); conBox.style.display = 'none'; go(); }
  }, 80);
}

$('sup').onclick = () => $('shop').scrollTo({ top: 0, behavior: 'smooth' });
$('sdown').onclick = () => $('shop').scrollTo({ top: $('shop').scrollHeight, behavior: 'smooth' });


// ===== Réglages : langue + volume ; choix de la langue au premier lancement =====
const showSettings = () => { document.querySelectorAll('#slang button').forEach(b => b.classList.toggle('on', b.dataset.lang === LANG)); $('vol').value = Math.round(Save.get('vol', 1) * 100); $('volv').textContent = $('vol').value + '%'; show('settings'); };
function applyLang(l) { Save.set('lang', l); setLang(l); document.querySelectorAll('#slang button').forEach(b => b.classList.toggle('on', b.dataset.lang === l)); refreshGems(); }
document.querySelectorAll('#langpick button').forEach(b => b.onclick = () => { applyLang(b.dataset.lang); hide('langpick'); afterLang(); });
document.querySelectorAll('#slang button').forEach(b => b.onclick = () => applyLang(b.dataset.lang));
$('bset').onclick = showSettings; $('setclose').onclick = () => hide('settings');

// ===== 🎁 Codes bonus (Réglages) : un code ne marche qu'une fois par joueur. Les codes ne sont pas écrits en clair dans le jeu (seulement leur empreinte). =====
const cyrb53 = (str, seed = 7) => { let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed; for (let i = 0, ch; i < str.length; i++) { ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); } h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909); return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36); };
const CODES = {
  'mvkut0tpln': {xp: 10000, msg: 'Code secret !'}
};
function codeMsg(t, ok) { const m = $('codemsg'); m.textContent = t; m.className = ok ? 'ok' : 'no'; }
function redeemCode(raw) {
  const code = String(raw || '').trim().toUpperCase().replace(/\s+/g, ''); if (!code) { codeMsg('✏️ Écris un code', 0); return; }
  const h = cyrb53('MA|' + code), r = CODES[h]; if (!r) { codeMsg('❌ Code non valide', 0); return; }
  if (r.until && Date.now() > new Date(r.until + 'T23:59:59').getTime()) { codeMsg('⌛ Code expiré', 0); return; }
  const got = [];
  if (r.g) { addGems(r.g); got.push('💎 +' + r.g); }
  if (r.xp) { Save.set('xp', Save.get('xp', 0) + r.xp); got.push('⭐ +' + r.xp + ' XP'); }
  refreshGems(); sfx.built && sfx.built();
  codeMsg('✅ Code validé ! ' + got.join(' · '), 1);
  $('codein').value = '';
}
$('codego').onclick = () => redeemCode($('codein').value); $('codein').onkeydown = e => { if (e.key === 'Enter') redeemCode($('codein').value); };
// 📢 Actus : infos sur la mise à jour qui arrive (le point rouge disparaît une fois lu ; il revient quand NEWS_VER change)
const NEWS_VER = 'v2.2-fix';
const refreshNews = () => { $('newsdot').style.display = Save.get('newsSeen', '') === NEWS_VER ? 'none' : ''; };
$('bnews').onclick = () => { Save.set('newsSeen', NEWS_VER); refreshNews(); show('news'); }; $('newsclose').onclick = () => hide('news'); refreshNews();
$('vol').oninput = () => { const v = +$('vol').value / 100; Save.set('vol', v); sfx.setVol(v); $('volv').textContent = $('vol').value + '%'; };
sfx.setVol(Save.get('vol', 1));
setLang(Save.get('lang', 'fr'));
