// ===== 🏘️ La capitale : chaque pays commence dans une vraie ville de 20×20 cases (rues pavées, ruelles, place du château, maisons, commerces) + chemins de terre automatiques =====
// Cases de G.road : 1 = rue pavée, 3 = place pavée (on ne construit pas dessus), 2 = chemin de terre (créé quand on construit ; on peut construire dessus)
// Les bâtiments de la ville sont du décor solide (G.grid, cat 'town') : on ne les casse pas, les soldats les contournent. Il reste des parcelles libres où construire.
const TOWN_N = 20;
function townBands() { return [[0, 2], [4, 8], [11, 15], [17, 19]]; }
function makeTown(id, s) {
  const { W, H } = CFG, x0 = s.x - 9, y0 = s.y - 9, tl = GameMap.tiles;
  // 1) le terrain de la ville : arbres coupés, territoire de départ 20×20
  for (let j = 0; j < TOWN_N; j++) for (let i = 0; i < TOWN_N; i++) {
    const x = x0 + i, y = y0 + j; if (!GameMap.inb(x, y)) continue;
    if (tl[y][x].t === 6) tl[y][x].t = 0;      // plus d'arbres dans la ville
    const k = y * W + x; if (G.terr[k] < 0 && tl[y][x].t !== 1) G.terr[k] = id;
  }
  G.tv++;
  const ok = (i, j) => { const x = x0 + i, y = y0 + j; return i >= 0 && j >= 0 && i < TOWN_N && j < TOWN_N && GameMap.inb(x, y) && G.terr[y * W + x] === id && GameMap.passable(x, y) && !G.grid[y][x]; };
  const L = new Uint8Array(TOWN_N * TOWN_N), at = (i, j) => j * TOWN_N + i;      // 0 libre · 1 rue · 2 place · 3 château · 4 bâtiment
  for (let j = 0; j < TOWN_N; j++) for (let i = 0; i < TOWN_N; i++) {
    const castle = i >= 8 && i <= 11 && j >= 8 && j <= 11, plaza = i >= 6 && i <= 13 && j >= 6 && j <= 13;
    const ring = ((i === 3 || i === 16) && j >= 3 && j <= 16) || ((j === 3 || j === 16) && i >= 3 && i <= 16);
    const ave = ((i === 9 || i === 10) && (j <= 5 || j >= 14)) || ((j === 9 || j === 10) && (i <= 5 || i >= 14));
    L[at(i, j)] = castle ? 3 : plaza ? 2 : (ring || ave) ? 1 : 0;
  }
  const T = { id, x0, y0, objs: [] };
  const put = (i, j, w, h, kind, extra) => {
    for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) if (!ok(i + a, j + b) || L[at(i + a, j + b)] !== 0 && !(extra && extra.onPlaza && L[at(i + a, j + b)] === 2)) return false;
    const o = Object.assign({ cat: 'town', type: 'town', kind, scenery: true, owner: id, x: x0 + i, y: y0 + j, w, h, hp: 1, max: 1, v: Math.floor(Math.random() * 1000), i, j }, extra || {});
    for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { G.grid[y0 + j + b][x0 + i + a] = o; L[at(i + a, j + b)] = 4; }
    T.objs.push(o); return true;
  };
  // 2) les rues et la place (pavées)
  for (let j = 0; j < TOWN_N; j++) for (let i = 0; i < TOWN_N; i++) if ((L[at(i, j)] === 1 || L[at(i, j)] === 2) && ok(i, j)) G.road[(y0 + j) * W + x0 + i] = L[at(i, j)] === 2 ? 3 : 1;
  // 3) le marché : étals autour de la place, deux puits
  for (const [i, j, w] of [[6, 6, 2], [12, 6, 2], [6, 13, 2], [12, 13, 2]]) put(i, j, w, 1, 'stall', { onPlaza: true });
  for (const [i, j] of [[6, 7], [6, 12], [13, 7], [13, 12]]) put(i, j, 1, 1, 'stall', { onPlaza: true });
  for (const [i, j] of [[7, 7], [12, 12]]) put(i, j, 1, 1, 'well', { onPlaza: true });
  // 4) les quartiers : coins et bords = parcelles libres (certains), le reste = maisons, commerces, église, taverne, forge
  const B = townBands(), blocks = [];
  for (let by = 0; by < 4; by++) for (let bx = 0; bx < 4; bx++) {
    const inner = bx > 0 && bx < 3 && by > 0 && by < 3, corner = (bx === 0 || bx === 3) && (by === 0 || by === 3);
    blocks.push({ bx, by, x1: B[bx][0], x2: B[bx][1], y1: B[by][0], y2: B[by][1], inner, corner });
  }
  const edges = blocks.filter(b => !b.inner && !b.corner).sort(() => Math.random() - 0.5); edges.slice(0, 4).forEach(b => b.plot = true);
  blocks.filter(b => b.corner).forEach(b => b.plot = true);
  const specials = ['church', 'tavern', 'smith'];
  for (const b of blocks) {
    if (b.plot) continue;
    const sizes = [[3, 2], [2, 2], [2, 3], [3, 3], [2, 2], [3, 2]];
    for (let j = b.y1; j <= b.y2; j++) for (let i = b.x1; i <= b.x2; i++) {
      if (L[at(i, j)] !== 0) continue;
      const order = sizes.slice().sort(() => Math.random() - 0.5);
      for (const [w, h] of order) {
        if (i + w - 1 > b.x2 || j + h - 1 > b.y2) continue;
        let kind = 'house'; if (w === 3 && h === 3 && specials.includes('church')) kind = 'church'; else if (w === 3 && h === 2 && specials.includes('tavern') && Math.random() < 0.5) kind = 'tavern'; else if (w === 2 && h === 2 && specials.includes('smith') && Math.random() < 0.3) kind = 'smith'; else if (Math.random() < 0.35) kind = 'shop';
        if (put(i, j, w, h, kind)) { if (kind === 'church' || kind === 'tavern' || kind === 'smith') specials.splice(specials.indexOf(kind), 1); break; }
      }
    }
  }
  T.L = L; G.town.push(T); G.rv++;
}

// ===== Chemins de terre : un bâtiment construit se relie au réseau de routes le plus proche (et donc aux bâtiments voisins) =====
function autoPath(b) {
  if (!G.road || !(b.cat === 'house' || b.cat === 'farm' || b.cat === 'fact' || b.cat === 'train' || /^c2[a-z]$/.test(b.cat || ''))) return;
  const W = CFG.W, H = CFG.H, id = b.owner, w = b.w || 1, h = b.h || 1, free = (x, y) => GameMap.inb(x, y) && GameMap.passable(x, y) && !G.grid[y][x] && G.terr[y * W + x] === id;
  const src = [];      // cases collées au bâtiment : devant (sud) d'abord
  for (let a = 0; a < w; a++) src.push([b.x + a, b.y + h]);
  for (let a = 0; a < h; a++) { src.push([b.x + w, b.y + a]); src.push([b.x - 1, b.y + a]); }
  for (let a = 0; a < w; a++) src.push([b.x + a, b.y - 1]);
  const prev = new Map(), q = []; let goal = -1;
  for (const [x, y] of src) { if (!GameMap.inb(x, y)) continue; const k = y * W + x; if (G.road[k] > 0) return; if (free(x, y) && !prev.has(k)) { prev.set(k, -1); q.push(k); } }      // déjà collé à une route : rien à faire
  for (let qi = 0; qi < q.length && qi < 3000 && goal < 0; qi++) {
    const k = q[qi], x = k % W, y = (k / W) | 0;
    for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) {
      const nx = x + dx, ny = y + dy; if (!GameMap.inb(nx, ny)) continue; const nk = ny * W + nx; if (prev.has(nk)) continue;
      if (G.road[nk] > 0) { prev.set(nk, k); goal = nk; break; }
      if (free(nx, ny) && Math.abs(nx - b.x) < 30 && Math.abs(ny - b.y) < 30) { prev.set(nk, k); q.push(nk); }
    }
  }
  if (goal < 0) return;
  for (let k = prev.get(goal); k >= 0 && prev.has(k); k = prev.get(k)) { if (G.road[k] === 0) { G.road[k] = 2; paintRoadCell(k % W, (k / W) | 0); } }
}
function clearRoadAt(x, y) { if (G.road && G.road[y * CFG.W + x] === 2) { G.road[y * CFG.W + x] = 0; paintRoadCell(x, y); } }

// ===== Dessin : routes (sur le sol) et bâtiments de la ville (calque cuit une fois par ville) =====
const rHash = (x, y, s = 0) => { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function paintRoadCell(x, y) {      // redessine une case et ses voisines (le bord des chemins change)
  if (typeof groundC === 'undefined' || !groundC || !G.road) return;
  const g = groundC.getContext('2d'), T = CFG.T, W = CFG.W;
  for (const [cx, cy] of [[x, y], [x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) {
    if (!GameMap.inb(cx, cy)) continue;
    if (G.road[cy * W + cx] > 0) { g.save(); g.scale(T / 16, T / 16); drawRoadCell(g, cx, cy); g.restore(); }
    else if (cx === x && cy === y) { drawTile(g, cx, cy); if (cy + 1 < CFG.H && GameMap.tiles[cy + 1][cx].t === 6) drawTree(g, cx, cy + 1, T, GameMap.def.biome === 'snow'); }
  }
  SNOW.q = -1;
}
function drawRoadCell(g, x, y) {      // g est déjà mis à l'échelle (16 px par case)
  const W = CFG.W, r = G.road[y * W + x], X = x * 16, Y = y * 16, n = (dx, dy) => GameMap.inb(x + dx, y + dy) && G.road[(y + dy) * W + x + dx] > 0;
  if (r === 2) {
    g.fillStyle = '#d3b577'; g.fillRect(X, Y, 16, 16);
    for (let k = 0; k < 9; k++) { const px = (rHash(x, y, k) * 15) | 0, py = (rHash(x, y, k + 20) * 15) | 0; g.fillStyle = k % 3 === 0 ? '#d4b985' : k % 3 === 1 ? '#a58650' : '#8f7442'; g.fillRect(X + px, Y + py, k % 4 === 0 ? 2 : 1, 1); }
    g.fillStyle = 'rgba(90,100,50,.55)';      // bord herbeux là où il n'y a pas de chemin
    if (!n(0, -1)) { g.fillRect(X, Y, 16, 1); g.fillRect(X + 2, Y + 1, 5, 1); g.fillRect(X + 9, Y + 1, 4, 1); }
    if (!n(0, 1)) { g.fillRect(X, Y + 15, 16, 1); g.fillRect(X + 3, Y + 14, 5, 1); g.fillRect(X + 10, Y + 14, 4, 1); }
    if (!n(-1, 0)) { g.fillRect(X, Y, 1, 16); g.fillRect(X + 1, Y + 3, 1, 5); g.fillRect(X + 1, Y + 10, 1, 4); }
    if (!n(1, 0)) { g.fillRect(X + 15, Y, 1, 16); g.fillRect(X + 14, Y + 2, 1, 5); g.fillRect(X + 14, Y + 9, 1, 4); }
    return;
  }
  const plaza = r === 3;
  g.fillStyle = plaza ? '#cbc3af' : '#b3ab99'; g.fillRect(X, Y, 16, 16);
  if (plaza) {      // dalles carrées
    g.fillStyle = '#8f8878'; g.fillRect(X, Y + 7, 16, 1); g.fillRect(X + 7, Y, 1, 16); g.fillRect(X, Y + 15, 16, 1); g.fillRect(X + 15, Y, 1, 16);
    for (let a = 0; a < 4; a++) { const sh = rHash(x * 2 + (a & 1), y * 2 + (a >> 1)); g.fillStyle = sh < 0.5 ? 'rgba(255,255,255,.18)' : 'rgba(0,0,0,.08)'; g.fillRect(X + (a & 1) * 8, Y + (a >> 1) * 8, 7, 7); }
  } else {      // pavés irréguliers
    for (let row = 0; row < 4; row++) {
      const yy = Y + row * 4, off = (row & 1) ? 3 : 0;
      g.fillStyle = '#8b8472'; g.fillRect(X, yy + 3, 16, 1);
      for (let k = -1; k < 3; k++) {
        const xx = X + off + k * 6 + ((rHash(x + k, y * 4 + row, 3) * 2) | 0); g.fillStyle = '#8b8472'; g.fillRect(xx, yy, 1, 3);
        const sh = rHash(x * 3 + k, y * 4 + row, 5); g.fillStyle = sh < 0.33 ? 'rgba(255,255,255,.22)' : sh < 0.66 ? 'rgba(0,0,0,.10)' : 'rgba(0,0,0,0)'; g.fillRect(Math.max(X, xx + 1), yy, 5, 3);
      }
    }
  }
  g.fillStyle = 'rgba(55,48,38,.75)';      // bordure de rue (bordure en pierre) là où la rue s'arrête
  if (!n(0, -1)) g.fillRect(X, Y, 16, 1); if (!n(0, 1)) g.fillRect(X, Y + 15, 16, 1); if (!n(-1, 0)) g.fillRect(X, Y, 1, 16); if (!n(1, 0)) g.fillRect(X + 15, Y, 1, 16);
}
{
  const _bg = buildGround; buildGround = function () {
    _bg();
    if (!groundC || !G.road) return; const g = groundC.getContext('2d'), T = CFG.T; g.save(); g.scale(T / 16, T / 16);
    for (let y = 0; y < CFG.H; y++) for (let x = 0; x < CFG.W; x++) if (G.road[y * CFG.W + x] > 0) drawRoadCell(g, x, y);
    g.restore();
  };
}

// ----- bâtiments de la ville : pixel art (16 px par case), cuits une fois dans un calque par ville -----
const OLN = '#2a1a10';
const shadeC = (hex, a) => { const n = parseInt(hex.slice(1), 16), c = k => Math.max(0, Math.min(255, ((n >> k) & 255) + a)); return 'rgb(' + c(16) + ',' + c(8) + ',' + c(0) + ')'; };
function townPainter(g, px, py) { return (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(px + x, py + y, w, h); }; }
function pHouse(g, px, py, o, ww) {
  const w = o.w * 16, h = o.h * 16, kind = o.kind, rv = k => rHash(o.v, k, 9), R = townPainter(g, px, py);
  const walls = ww ? ['#a8553b', '#9a4a33', '#b46246', '#d9d1bc'] : ['#eadfc4', '#dccfa8', '#c9c1b0', '#e8d6b0'], roofs = ww ? ['#4b5562', '#59606c', '#6b3b36', '#3f4854'] : ['#b4442f', '#8a5a35', '#b89a4c', '#5f6b7a', '#c8692f'];
  const wi = Math.floor(rv(1) * walls.length), wallC = walls[wi]; let roofC = roofs[Math.floor(rv(2) * roofs.length)];
  if (kind === 'smith') roofC = ww ? '#353a42' : '#59606c'; if (kind === 'tavern') roofC = ww ? '#6b3b36' : '#8a5a35';
  const brick = ww && wi < 3, timber = !ww && wi !== 2, wallH = 11, wy = h - wallH;
  R(2, h - 1, w - 1, 2, 'rgba(0,0,0,.26)'); R(w - 1, wy + 3, 2, wallH, 'rgba(0,0,0,.2)');      // ombres
  R(1, wy, w - 2, wallH, OLN); R(2, wy + 1, w - 4, wallH - 2, wallC); R(2, h - 3, w - 4, 1, 'rgba(0,0,0,.14)'); R(w - 4, wy + 1, 2, wallH - 2, 'rgba(0,0,0,.10)');
  if (brick) { for (let r = wy + 3; r < h - 2; r += 3) { R(2, r, w - 4, 1, 'rgba(60,25,15,.35)'); for (let x = 3 + ((r / 3) & 1) * 2; x < w - 3; x += 4) R(x, r - 2, 1, 2, 'rgba(60,25,15,.3)'); } }
  if (timber) { const bm = '#5b3a1e'; R(2, wy + 1, w - 4, 1, bm); R(2, h - 3, w - 4, 1, bm); for (let x = 2; x < w - 2; x += (o.w === 2 ? 13 : 15)) R(x, wy + 1, 2, wallH - 2, bm); R(w - 4, wy + 1, 2, wallH - 2, bm); if (rv(3) < 0.6) for (let k = 0; k < 4; k++) R(4 + k, wy + 2 + k, 1, 1, bm); }
  // fenêtres et porte
  const door = (x) => { R(x - 1, h - 9, 8, 8, OLN); R(x, h - 8, 6, 7, '#6b4423'); R(x, h - 8, 6, 1, '#8a5a35'); R(x + 1, h - 8, 1, 7, '#5a3818'); R(x + 4, h - 4, 1, 1, '#e6c25a'); R(x - 1, h - 2, 8, 1, '#8b8473'); };
  const win = (x) => { const gh = ww ? 6 : 4, gy = wy + 2; R(x - 1, gy - 1, 6, gh + 2, OLN); R(x, gy, 4, gh, rv(x) < 0.4 ? '#f0c85a' : '#4a6a84'); R(x, gy, 4, 1, 'rgba(255,255,255,.35)'); R(x + 1, gy, 1, gh, 'rgba(30,20,10,.55)'); if (!ww) { R(x - 2, gy, 1, gh, '#7a4a2a'); R(x + 4, gy, 1, gh, '#7a4a2a'); } if (rv(x + 5) < 0.4) { R(x - 1, gy + gh + 1, 6, 2, '#6b4a2a'); R(x, gy + gh, 1, 1, '#e86a8a'); R(x + 2, gy + gh, 1, 1, '#f2d24a'); R(x + 4, gy + gh, 1, 1, '#e86a8a'); } };
  if (o.w === 2) { door(5); win(20); } else { win(6); door(21); win(37); }
  // toit
  R(0, 1, w, wy + 3, OLN); R(1, 2, w - 2, wy + 1, roofC); R(1, 2, w - 2, 3, shadeC(roofC, 28)); R(1, wy, w - 2, 2, shadeC(roofC, -38));
  for (let r = 6; r < wy; r += 3) { R(1, r, w - 2, 1, shadeC(roofC, -22)); for (let x = 1 + (((r / 3) | 0) & 1) * 2; x < w - 1; x += 4) R(x, r + 1, 1, 2, shadeC(roofC, -14)); }
  R(w - 3, 2, 2, wy, shadeC(roofC, -30));
  const cx = o.w === 3 ? w - 10 : w - 9; R(cx - 1, 0, 6, 8, OLN); R(cx, 1, 4, 6, ww ? '#7a3f2d' : '#8b857a'); R(cx, 1, 4, 1, '#3c3733'); R(cx + 3, 2, 1, 5, 'rgba(0,0,0,.2)');      // cheminée
  if (ww && rv(8) < 0.5) { R(6, 0, 5, 7, OLN); R(7, 1, 3, 5, '#7a3f2d'); R(7, 1, 3, 1, '#3c3733'); }
  if (o.h === 3 && kind === 'house') { R(w / 2 - 5, 7, 10, 9, OLN); R(w / 2 - 4, 8, 8, 7, wallC); R(w / 2 - 2, 10, 4, 4, '#4a6a84'); R(w / 2 - 2, 10, 4, 1, 'rgba(255,255,255,.35)'); R(w / 2 - 5, 5, 10, 3, OLN); R(w / 2 - 4, 6, 8, 2, roofC); }      // lucarne
  if (kind === 'shop') {      // auvent rayé
    const pairs = [['#c8402f', '#f2ead6'], ['#2f6fb0', '#f2ead6'], ['#3d8a4a', '#f0d65a'], ['#8a3da0', '#f2ead6']], pr = pairs[Math.floor(rv(4) * pairs.length)], ax = 3, aw = w - 8;
    R(ax - 1, wy + 3, aw + 2, 5, OLN); for (let x = 0; x < aw; x += 3) R(ax + x, wy + 4, 3, 3, pr[(x / 3) & 1]); for (let x = 0; x < aw; x += 3) R(ax + x, wy + 7, 3, 1, pr[(x / 3) & 1]);
    R(w - 7, wy + 9, 4, 1, OLN); R(w - 6, wy + 8, 2, 2, '#e6c25a');
  }
  if (kind === 'tavern') { R(w - 3, wy - 1, 1, 12, '#5b3a1e'); R(w - 9, wy + 2, 7, 6, OLN); R(w - 8, wy + 3, 5, 4, '#e6c25a'); R(w - 7, wy + 4, 2, 2, '#8a5a35'); for (const bx of [2, 7]) { R(bx, h - 7, 5, 6, OLN); R(bx + 1, h - 6, 3, 4, '#8a5a35'); R(bx + 1, h - 5, 3, 1, '#3c2a18'); } }
  if (kind === 'smith') { R(w - 11, h - 6, 8, 5, OLN); R(w - 10, h - 5, 6, 3, '#4a4f58'); R(w - 9, h - 6, 4, 1, '#7a808a'); R(8, wy + 3, 5, 5, OLN); R(9, wy + 4, 3, 3, '#ff9a3c'); R(10, wy + 5, 1, 1, '#fff2a0'); for (let k = 0; k < 4; k++) R(cx + 1 + (k & 1), -4 - k * 2, 2, 2, 'rgba(200,200,200,' + (0.6 - k * 0.12) + ')'); }
}
function pChurch(g, px, py, o, ww) {
  const R = townPainter(g, px, py), stone = ww ? '#c0b8a8' : '#cbc5b8', slate = ww ? '#3f4854' : '#5f6b7a';
  R(3, 46, 46, 2, 'rgba(0,0,0,.26)');
  R(14, 21, 34, 26, OLN); R(15, 22, 32, 24, stone); R(15, 22, 32, 3, shadeC(stone, 22)); for (let x = 15; x < 47; x += 6) R(x, 38, 1, 8, 'rgba(0,0,0,.14)'); R(44, 22, 3, 24, 'rgba(0,0,0,.12)');      // nef
  R(13, 9, 36, 16, OLN); R(14, 10, 34, 14, slate); R(14, 10, 34, 3, shadeC(slate, 26)); for (let r = 14; r < 24; r += 3) R(14, r, 34, 1, shadeC(slate, -20)); R(14, 22, 34, 2, shadeC(slate, -38)); R(45, 10, 3, 14, shadeC(slate, -28));
  for (const wx of [19, 38]) { R(wx - 1, 28, 7, 11, OLN); R(wx, 29, 5, 9, '#3a5f9a'); R(wx, 29, 5, 2, '#b84a3a'); R(wx + 2, 31, 1, 7, '#e6c25a'); R(wx, 33, 5, 1, '#e6c25a'); }      // vitraux
  R(25, 33, 11, 15, OLN); R(26, 34, 9, 13, '#6b4423'); R(26, 34, 9, 2, '#8a5a35'); R(30, 34, 1, 13, '#4a2e14'); R(33, 41, 1, 1, '#e6c25a');      // grande porte
  R(1, -8, 15, 56, OLN); R(2, -7, 13, 54, stone); R(2, -7, 13, 3, shadeC(stone, 22)); R(10, -7, 3, 54, 'rgba(0,0,0,.14)'); for (let y = 6; y < 44; y += 7) R(2, y, 13, 1, 'rgba(0,0,0,.14)');      // clocher
  R(5, 4, 7, 11, OLN); R(6, 5, 5, 9, '#1c1c24'); R(6, 5, 5, 2, '#3a3a46'); R(7, 9, 3, 3, '#e6c25a');      // cloche
  R(3, 28, 9, 12, OLN); R(4, 29, 7, 10, '#3a5f9a'); R(4, 29, 7, 2, '#b84a3a');
  R(0, -15, 17, 9, OLN); for (let k = 0; k < 8; k++) { R(2 + k, -14 + (7 - k) * 0, 13 - k * 0, 1, slate); } R(1, -14, 15, 7, slate); R(1, -14, 15, 2, shadeC(slate, 26)); R(12, -14, 3, 7, shadeC(slate, -30));
  R(7, -22, 3, 9, OLN); R(8, -21, 1, 7, '#e6c25a'); R(5, -19, 7, 3, OLN); R(6, -18, 5, 1, '#e6c25a');      // croix
}
function pStall(g, px, py, o) {
  const w = o.w * 16, R = townPainter(g, px, py), pairs = [['#c8402f', '#f2ead6'], ['#2f6fb0', '#f2ead6'], ['#3d8a4a', '#f0d65a'], ['#8a3da0', '#f2ead6']], pr = pairs[Math.floor(rHash(o.v, 4, 9) * pairs.length)];
  R(1, 14, w - 1, 2, 'rgba(0,0,0,.25)'); R(1, 8, w - 2, 7, OLN); R(2, 9, w - 4, 5, '#8a5a35'); R(2, 9, w - 4, 1, '#b9803f'); R(2, 13, w - 4, 1, '#5a3818');
  for (let x = 3; x < w - 4; x += 4) { const c = ['#d9402f', '#e8b53c', '#f0e6c8', '#5a8a3a', '#7a6aa0'][Math.floor(rHash(o.v, x, 3) * 5)]; R(x, 7, 3, 3, c); R(x, 7, 3, 1, shadeC(c, 30)); }
  R(0, 1, w, 8, OLN); for (let x = 0; x < w - 2; x += 4) { R(1 + x, 2, 4, 5, pr[(x / 4) & 1]); R(1 + x, 7, 4, 1, pr[(x / 4) & 1]); } R(1, 2, w - 2, 1, 'rgba(255,255,255,.3)');
}
function pWell(g, px, py) {
  const R = townPainter(g, px, py);
  R(2, 14, 13, 2, 'rgba(0,0,0,.25)'); R(2, 6, 12, 9, OLN); R(3, 7, 10, 7, '#a8a39a'); R(3, 7, 10, 2, '#c4bfb4'); R(5, 8, 6, 4, OLN); R(6, 9, 4, 2, '#3c6d9c'); R(6, 9, 4, 1, '#7fb2dc');
  R(3, 2, 2, 8, '#5b3a1e'); R(11, 2, 2, 8, '#5b3a1e'); R(1, 0, 14, 4, OLN); R(2, 1, 12, 2, '#8a5a35'); R(2, 1, 12, 1, '#b9803f');
}
function bakeTown(T) {
  const c = T.canvas || (T.canvas = document.createElement('canvas')); c.width = TOWN_N * 16; c.height = (TOWN_N + 2) * 16; const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); g.imageSmoothingEnabled = false;
  const ww = !!window.CH2ON, objs = T.objs.slice().sort((a, b) => (a.j + a.h) - (b.j + b.h) || a.i - b.i);
  for (const o of objs) { const px = o.i * 16, py = o.j * 16 + 32; if (o.kind === 'stall') pStall(g, px, py, o); else if (o.kind === 'well') pWell(g, px, py); else if (o.kind === 'church') pChurch(g, px, py, o, ww); else pHouse(g, px, py, o, ww); }
  T.key = ww ? 'w' : 'm';
}
function drawTown(ctx) {
  if (!G.town || !G.town.length) return; const T = CFG.T, k = window.CH2ON ? 'w' : 'm'; ctx.imageSmoothingEnabled = false;
  for (const t of G.town) { if (t.key !== k || !t.canvas) bakeTown(t); ctx.drawImage(t.canvas, 0, 0, TOWN_N * 16, (TOWN_N + 2) * 16, t.x0 * T, (t.y0 - 2) * T, TOWN_N * T, (TOWN_N + 2) * T); }
}
