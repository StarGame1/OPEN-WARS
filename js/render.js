// Dessin : sol mis en cache, territoires + bordures foncées, bâtiments médiévaux (plus c'est cher, plus c'est beau), personnages
let groundC = null, terrC = null, gGen = -1, tGen = -1, tT = 0;
const mkCanvas = () => document.createElement('canvas');

function buildGround() {
  const { W, H, T } = CFG; groundC = groundC || mkCanvas(); groundC.width = W * T; groundC.height = H * T;
  const g = groundC.getContext('2d');
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    g.fillStyle = tileColor(GameMap.tiles[y][x], GameMap.def.biome); g.fillRect(x * T, y * T, T, T);
    g.fillStyle = 'rgba(0,0,0,.1)'; g.fillRect(x * T, y * T, T, 1); g.fillRect(x * T, y * T, 1, T);
    if (GameMap.tiles[y][x].t === 6) {          // petit arbre de 2 carrés : le tronc est sur cette case (infranchissable), la couronne sur la case au-dessus
      const snow = GameMap.def.biome === 'snow';
      g.fillStyle = '#6b4220'; g.fillRect(x * T + T * 0.4, y * T + T * 0.45, T * 0.2, T * 0.55);
      g.fillStyle = snow ? '#bcd8c8' : '#2f7a2a'; g.fillRect(x * T + T * 0.08, (y - 1) * T + T * 0.2, T * 0.84, T * 0.55); g.fillRect(x * T + T * 0.25, (y - 1) * T, T * 0.5, T * 0.3);
      g.fillStyle = snow ? '#ffffff' : '#46a03a'; g.fillRect(x * T + T * 0.2, (y - 1) * T + T * 0.25, T * 0.3, T * 0.2);
    }
  }
}
function buildTerr() {
  const { W, H, T } = CFG, own = G.terr; terrC = terrC || mkCanvas(); terrC.width = W * T; terrC.height = H * T;   // on réutilise la même image
  const g = terrC.getContext('2d'), bw = Math.max(2, Math.round(T / 5)); let last = -2; G.b0 = [];
  g.globalAlpha = 0.22;
  for (let k = 0; k < W * H; k++) { const o = own[k]; if (o < 0) continue; if (o !== last) { g.fillStyle = G.players[o].color; last = o; } g.fillRect((k % W) * T, ((k / W) | 0) * T, T, T); }
  g.globalAlpha = 1; last = -2;
  for (let k = 0; k < W * H; k++) {          // bordure foncée de chaque pays
    const o = own[k]; if (o < 0) continue;
    const x = k % W, y = (k / W) | 0, X = x * T, Y = y * T;
    const L = x === 0 || own[k - 1] !== o, R = x === W - 1 || own[k + 1] !== o, U = y === 0 || own[k - W] !== o, D = y === H - 1 || own[k + W] !== o;
    if (!(L || R || U || D)) continue;
    if (o === 0) G.b0.push([x, y, L, R, U, D]);      // bordure du joueur (pour la faire clignoter en rouge)
    if (o !== last) { g.fillStyle = G.players[o].dark; last = o; }
    if (L) g.fillRect(X, Y, bw, T); if (R) g.fillRect(X + T - bw, Y, bw, T); if (U) g.fillRect(X, Y, T, bw); if (D) g.fillRect(X, Y + T - bw, T, bw);
  }
  const S = G.players.map(() => ({ x: 0, y: 0, n: 0 }));      // noms des pays, un peu transparents
  for (let k = 0; k < W * H; k++) if (own[k] >= 0) { const s = S[own[k]]; s.x += k % W; s.y += (k / W) | 0; s.n++; }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.globalAlpha = 0.6;
  S.forEach((s, i) => {
    if (s.n < 8) return;
    const px = Math.max(8, Math.min(44, Math.sqrt(s.n) * T * 0.42)), cx = (s.x / s.n + 0.5) * T, cy = (s.y / s.n + 0.5) * T;
    g.font = 'bold ' + px + 'px system-ui, sans-serif'; g.lineWidth = px / 5;
    g.strokeStyle = G.players[i].dark; g.strokeText(G.players[i].name, cx, cy);
    g.fillStyle = '#fff'; g.fillText(G.players[i].name, cx, cy);
  });
  g.globalAlpha = 1;
}

function drawBuilding(ctx, b, col) {      // pixel art 16x16 par case : contours, ombres, reflets, détails selon le niveau
  const T = CFG.T, x = b.x * T, y = b.y * T, u = T / 16, it = ITEMS[b.type], t = it ? it.tier : 1, W = 16 * (b.w || 1), HH = 16 * (b.h || 1);
  const R0 = (a, c, w, h, f) => { ctx.fillStyle = f; ctx.fillRect(x + a * u, y + c * u, w * u, h * u); };
  let R = R0;
  const OL = '#2b1a0d', wood = ['#b9803f', '#a0692f', '#8a5726'], dark = '#5a3818', stone = ['#c4c4c4', '#a8a8a8', '#868686'], gold = ['#ffe680', '#ffd34d', '#c9a227'];
  const box0 = (a, c, w, h, f, hl, sh) => { R0(a - 1, c - 1, w + 2, h + 2, OL); R0(a, c, w, h, f); if (hl) R0(a, c, w, 1, hl); if (sh) R0(a, c + h - 1, w, 1, sh); };
  let box = box0;     // rectangle avec contour, reflet en haut et ombre en bas
  R(1, HH - 2, W - 2, 2, 'rgba(0,0,0,.22)');      // ombre au sol
  if (b.cat === 'mport' || b.cat === 'fport') {        // ponton en bois au bord de l'eau
    box(0, 7, 16, 6, wood[1], wood[0], wood[2]); for (let i = 3; i < 16; i += 4) R(i, 7, 1, 6, dark);
    R(1, 13, 2, 3, dark); R(7, 13, 2, 3, dark); R(13, 13, 2, 3, dark);
    if (b.cat === 'mport') { R(7, 0, 1, 8, OL); R(8, 1, 6, 4, col); R(8, 1, 6, 1, 'rgba(255,255,255,.4)'); R(8, 4, 6, 1, 'rgba(0,0,0,.3)'); R(5, 5, 2, 2, '#ddd'); R(2, 4, 3, 3, stone[1]); R(2, 4, 3, 1, stone[0]); }
    else { box(2, 2, 6, 5, '#e8e0c8', '#fff', '#b8ad8c'); R(3, 3, 2, 2, '#8cf'); R(9, 3, 5, 1, '#cde'); R(9, 5, 5, 1, '#cde'); R(10, 3, 1, 3, '#cde'); R(12, 3, 1, 3, '#cde'); R(10, 9, 3, 1, '#fa6'); R(11, 10, 2, 1, '#fa6'); }
    return hpBar(ctx, b, x, y, T);
  }
  if (b.type === 'base') {      // château : donjon central, deux tours, créneaux, porte, bannière du pays
    box(1, 6, 14, 9, stone[1], stone[0], stone[2]); for (let i = 1; i < 15; i += 3) { R(i, 8, 2, 1, stone[2]); R(i + 1, 11, 2, 1, stone[2]); }
    box(0, 1, 4, 14, stone[0], '#e4e4e4', stone[2]); box(12, 1, 4, 14, stone[0], '#e4e4e4', stone[2]);
    for (const a of [0, 12]) { R(a, 0, 1, 2, stone[0]); R(a + 3, 0, 1, 2, stone[0]); R(a + 1, 4, 2, 3, '#222'); }
    for (let i = 5; i < 12; i += 3) R(i, 4, 2, 3, stone[0]);
    R(6, 9, 4, 6, OL); R(7, 10, 2, 5, '#3a2514'); R(6, 9, 4, 1, stone[2]); R(7, 0, 1, 6, OL); R(8, 0, 5, 3, col); R(8, 0, 5, 1, 'rgba(255,255,255,.45)'); R(8, 2, 5, 1, 'rgba(0,0,0,.3)');
    return hpBar(ctx, b, x, y, T);
  }
  if (b.cat === 'wall') {
    if (t <= 2) { for (let i = 0; i < 4; i++) { const lx = i * 4; R(lx, 3, 4, 12, OL); R(lx + 1, 4, 2, 10, wood[i % 2 ? 1 : 0]); R(lx + 1, 4, 1, 10, 'rgba(255,255,255,.18)'); R(lx + 1, 2, 2, 2, wood[0]); R(lx + 1, 1, 1, 1, wood[0]); } R(0, 7, 16, 1, dark); R(0, 11, 16, 1, dark); if (t === 2) { R(0, 7, 16, 1, '#777'); R(0, 11, 16, 1, '#777'); } }
    else { const c = t === 3 ? stone[1] : stone[0]; box(0, 4, 16, 11, c, '#e8e8e8', stone[2]); for (let r = 0; r < 3; r++) { R(0, 7 + r * 3, 16, 1, stone[2]); for (let k = 0; k < 4; k++) R(((k * 4) + (r % 2) * 2) % 16, 5 + r * 3, 1, 3, stone[2]); } for (let k = 0; k < 16; k += 5) { R(k, 1, 3, 3, OL); R(k + 0, 2, 3, 2, c); R(k, 2, 3, 1, '#e8e8e8'); } if (t === 4) { R(0, 12, 16, 1, gold[1]); R(6, 7, 4, 3, col); } }
    return hpBar(ctx, b, x, y, T);
  }
  if (b.cat === 'house') {      // paille → bois → tuiles → grande maison → belle maison dorée
    const roofC = [['#d8b04c', '#b58a3c', '#8c6a2a'], ['#a8683a', '#8a5a2b', '#6a431e'], ['#d0584a', '#b83a2e', '#8e2a20'], ['#c94a3a', '#a33a2e', '#7c2a20'], ['#ffe680', '#e0b92f', '#a8801a']][t - 1];
    const wallC = [wood[1], wood[0], '#efe3c4', '#e6dcc2', '#f6f0df'][t - 1], wallS = ['#7a4a1d', '#7a4a1d', '#c4b48a', '#b8a982', '#d8cfae'][t - 1];
    box(2, 8, W - 4, 7, wallC, 'rgba(255,255,255,.35)', wallS);
    if (t <= 2) for (let i = 4; i < W - 2; i += 4) R(i, 8, 1, 7, wallS);                       // planches
    else { R(2, 8, 1, 7, dark); R(W - 3, 8, 1, 7, dark); R(2, 11, W - 4, 1, dark); }           // colombages
    const rows = 7;
    for (let r = 0; r < rows; r++) { const wd = Math.round((W + 2) * (r + 2) / (rows + 1) / 2) * 2, a = (W - wd) / 2, c = 1 + r; R(a - 1, c, wd + 2, 1, OL); R(a, c, wd, 1, r % 2 ? roofC[1] : roofC[0]); if (r) R(a, c, wd, 1, r % 2 ? roofC[1] : roofC[0]); if (r % 2 === 0) R(a, c, wd, 1, roofC[0]); }
    R(1, 8, W - 2, 1, roofC[2]); R(0, 7, W, 1, OL);                                                    // bord du toit + ombre sous le toit
    for (let r = 0; r < rows; r++) { const wd = Math.round((W + 2) * (r + 2) / (rows + 1) / 2) * 2, a = (W - wd) / 2, c = 1 + r; R(a + wd - 2, c, 2, 1, roofC[2]); }
    const dx = W / 2 - 2; R(dx - 1, 10, 6, 6, OL); R(dx, 11, 4, 5, t >= 3 ? '#4a2f15' : dark); R(dx + 1, 12, 1, 3, 'rgba(255,255,255,.15)'); R(dx + 3, 13, 1, 1, '#ffd34d');
    if (b.h === 2) return drawManor(ctx, b, col, R, box, W, HH, OL, dark, gold, stone);
    if (t >= 2) { const n = Math.max(2, W / 8), wx = []; for (let k = 0; k < n; k++) { const wxk = Math.round(3 + k * (W - 10) / (n - 1)); if (Math.abs(wxk + 1.5 - W / 2) > 4) wx.push(wxk); } wx.forEach(a => { R(a - 1, 9, 5, 4, OL); R(a, 10, 3, 2, '#ffe9a0'); R(a + 1, 10, 1, 2, dark); }); }
    if (t >= 2) { R(W - 6, 0, 3, 5, OL); R(W - 5, 1, 1, 4, '#8a8a8a'); R(W - 4, 1, 1, 4, '#6a6a6a'); R(W - 5, -1, 2, 1, 'rgba(220,220,220,.6)'); }
    if (t === 5) { R(1, 14, W - 2, 1, gold[1]); R(W / 2 - 1, 5, 2, 2, '#fff'); R(W / 2 - 3, 2, 6, 1, gold[0]); }
  }
  else if (b.cat === 'farm') {      // champ labouré (de plus en plus grand) : plants qui grandissent, barrière, épouvantail
    box(0, 2, W, HH - 3, '#6b4a23', '#7d5a2c', '#4f3519');
    const cc = [['#7fd13f', '#a8e062'], ['#bfd83a', '#d8e866'], ['#f0c94a', '#ffe27a'], ['#e8a030', '#ffc860'], ['#ffd34d', '#fff0a0']][t - 1];
    for (let ry = 3; ry < HH - 4; ry += 3) { R(0, ry + 2, W, 1, '#4f3519'); for (let k = 1; k < W - 2; k += 3) { R(k, ry - (t > 2 ? 1 : 0), 2, 2 + (t > 2 ? 1 : 0), cc[0]); R(k, ry - (t > 2 ? 1 : 0), 1, 1, cc[1]); } }
    if (t >= 3) { R(0, 1, W, 1, wood[0]); for (let k = 0; k < W; k += 5) R(k, 0, 1, 3, wood[2]); }
    if (t >= 4) { R(W - 5, 0, 1, 6, wood[2]); R(W - 7, 1, 5, 1, wood[2]); R(W - 6, 0, 3, 1, '#d8b04c'); }
    if (t === 5) { R(1, HH - 6, 4, 4, OL); R(2, HH - 5, 2, 2, '#4aa7d6'); R(1, HH - 7, 4, 1, stone[0]); }
  }
  else if (b.cat === 'fact' || b.cat === 'train') {      // bâtiments longs : on enchaîne des modules de 1 bloc (plus le niveau est haut, plus c'est long)
    const n = b.w || 1, midK = (n - 1) >> 1;
    for (let k = 0; k < n; k++) {
      R = (a, c, w, h, f) => R0(a + 16 * k, c, w, h, f); box = (a, c, w, h, f, hl, sh) => box0(a + 16 * k, c, w, h, f, hl, sh);
      if (b.cat === 'fact') {      // atelier : toit en dents de scie, cheminées qui fument, engrenage
        const body = t < 3 ? wood[0] : t === 3 ? '#9a9aab' : t === 4 ? '#7d8396' : '#5e6a85';
        box(1, 6, 14, 9, body, 'rgba(255,255,255,.3)', 'rgba(0,0,0,.25)'); for (let i = 0; i < 3; i++) { R(1 + i * 5, 3, 5, 4, OL); R(1 + i * 5 + 1, 4, 4, 3, i % 2 ? dark : '#6a4a2a'); R(1 + i * 5 + 1, 4, 4, 1, 'rgba(255,255,255,.25)'); }
        const ch = Math.min(3, Math.ceil(t / 2)); for (let i = 0; i < ch; i++) { R(2 + i * 5, 0, 3, 5, OL); R(3 + i * 5, 1, 1, 4, '#8a8a8a'); R(4 + i * 5, 1, 1, 4, '#666'); R(3 + i * 5, -1, 2, 1, 'rgba(230,230,230,.65)'); }
        R(6, 9, 4, 4, OL); R(7, 10, 2, 2, gold[1]); R(7, 9, 2, 1, gold[1]); R(6, 10, 1, 2, gold[1]); R(9, 10, 1, 2, gold[1]);
        R(2, 9, 3, 3, '#ffe9a0'); R(11, 9, 3, 3, '#ffe9a0'); if (t >= 4) R(1, 13, 14, 1, gold[1]);
      } else {      // caserne : salle en bois/pierre, drapeau du pays au milieu, bouclier et épées
        const c = ['#a0692f', '#b87333', '#9a9aab', '#4a6fa5', '#7a2f8a'][t - 1];
        box(1, 5, 14, 10, c, 'rgba(255,255,255,.3)', 'rgba(0,0,0,.28)'); R(0, 3, 16, 3, OL); R(1, 4, 14, 2, dark); R(1, 4, 14, 1, 'rgba(255,255,255,.2)');
        if (k === midK) { R(6, 9, 4, 6, OL); R(7, 10, 2, 5, '#3a2514'); R(8, 0, 1, 5, OL); R(9, 0, 5, 3, col); R(9, 0, 5, 1, 'rgba(255,255,255,.4)'); }
        else { R(6, 8, 4, 4, OL); R(7, 9, 2, 2, '#ffe9a0'); }
        R(2, 8, 3, 3, '#ddd'); R(3, 8, 1, 3, '#c33'); R(11, 7, 1, 5, '#e8eef7'); R(10, 9, 3, 1, gold[1]); R(12, 7, 1, 5, '#cdd6e2');
        for (let i = 0; i < t; i++) R(2 + i * 2, 13, 1, 1, gold[1]);
      }
    }
    R = R0; box = box0;
  }
  R(0, HH - 1, W, 1, col);      // liseré aux couleurs du pays
  hpBar(ctx, b, x, y, T);
}
function hpBar(ctx, b, x, y, T) {
  if (b.hp < b.max) { ctx.fillStyle = '#000'; ctx.fillRect(x, y - 4, T * (b.w || 1), 3); ctx.fillStyle = '#4c4'; ctx.fillRect(x, y - 4, T * (b.w || 1) * b.hp / b.max, 3); }
}

function draw(ctx, hover) {
  const T = CFG.T;
  if (!groundC || gGen !== G.gen) { buildGround(); gGen = G.gen; tGen = -1; }
  const now = performance.now(), gap = CFG.W * CFG.H > 60000 ? 500 : 150;
  if (tGen !== G.tv && (tGen < 0 || now - tT > gap)) { buildTerr(); tGen = G.tv; tT = now; }
  ctx.drawImage(groundC, 0, 0); ctx.drawImage(terrC, 0, 0);
  const p0 = G.players[0];
  if (p0 && p0.alive && G.time - (p0.hitT || -99) < 2.5 && ((G.time * 5) | 0) % 2 === 0) {      // le joueur est attaqué : bordure rouge clignotante
    const bw = Math.max(2, Math.round(T / 5)) + 1; ctx.fillStyle = 'rgba(255,30,30,.95)';
    for (const [x, y, L, R, U, D] of G.b0) { const X = x * T, Y = y * T; if (L) ctx.fillRect(X, Y, bw, T); if (R) ctx.fillRect(X + T - bw, Y, bw, T); if (U) ctx.fillRect(X, Y, T, bw); if (D) ctx.fillRect(X, Y + T - bw, T, bw); }
  }
  for (const p of G.pops) { ctx.fillStyle = 'rgba(255,255,255,' + Math.min(0.8, p.t * 1.6) + ')'; ctx.fillRect(p.x * T, p.y * T, T, T); }   // petite lueur sur chaque case conquise
  G.blds.forEach(b => { if (b.cat === 'mport' || b.cat === 'fport') drawPier(ctx, b); });      // passerelle en bois sur l'eau, sous les bâtiments et les bateaux
  G.blds.forEach(b => drawBuilding(ctx, b, G.players[b.owner].color));
  G.boats.forEach(b => drawBoat(ctx, b));
  if (G.selected) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.strokeRect(G.selected.x * T, G.selected.y * T, T, T); }
  [...G.units].sort((a, b) => a.y - b.y).forEach(u => {
    drawUnit(ctx, u, G.players[u.owner].color);
    if (u.hp < u.max) { ctx.fillStyle = '#c33'; ctx.fillRect(u.x * T, u.y * T - 3, T * u.hp / u.max, 2); }
  });
  ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.font = 'bold ' + Math.max(10, T) + 'px system-ui, sans-serif'; ctx.strokeStyle = '#000'; ctx.fillStyle = '#ffd34d';
  G.fx.forEach(f => { ctx.globalAlpha = Math.min(1, f.t * 1.5); const y = f.y * T - (1 - f.t) * 26; ctx.strokeText(f.text, f.x * T, y); ctx.fillText(f.text, f.x * T, y); });
  ctx.globalAlpha = 1;
  if (G.mark) { ctx.strokeStyle = 'rgba(255,60,60,' + G.mark.t + ')'; ctx.lineWidth = 3; ctx.strokeRect(G.mark.x * T, G.mark.y * T, T, T); }
  if (hover && G.tool && ITEMS[G.tool] && GameMap.inb(hover.x, hover.y)) {
    ctx.fillStyle = canBuild(0, G.tool, hover.x, hover.y) ? 'rgba(80,255,80,.45)' : 'rgba(255,60,60,.45)';
    ctx.fillRect(hover.x * T, hover.y * T, T * (ITEMS[G.tool].w || 1), T * (ITEMS[G.tool].h || 1));
  }
}

function drawBoat(ctx, b) {
  const T = CFG.T, war = b.kind === 'war', L = war ? 4 : b.spec.w, Hh = war ? 1 : b.spec.h, col = G.players[b.owner].color;
  let ox = 0, oy = 0;
  if (b.ph === 'idle' && b.port && b.port._pier && b.port._pier.cells.length) {      // à quai : le bateau est amarré le long de la passerelle (pas dessus)
    const vert = b.port._pier.vert, tryS = vert ? [[3, 0], [-3, 0], [2, 0], [-2, 0]] : [[0, 1], [0, -1]];      // passerelle verticale : le bateau (4 de long) se met à côté ; horizontale : une rangée plus bas
    for (const [dx, dy] of tryS) { const cx = Math.round(b.x) + dx, cy = Math.round(b.y) + dy; if (GameMap.inb(cx, cy) && GameMap.tiles[cy][cx].t === 1 && (!vert || (GameMap.tiles[cy][cx + Math.sign(dx)] || {}).t === 1)) { ox = dx; oy = dy; break; } }
  }
  ctx.save(); ctx.translate((b.x + ox + 0.5) * T, (b.y + oy + 0.5) * T); ctx.scale(b.dir || 1, 1);
  const w = L * T, p = (pts, f) => { ctx.fillStyle = f; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x * T, y * T) : ctx.moveTo(x * T, y * T)); ctx.closePath(); ctx.fill(); };
  const h = L / 2;
  ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(-w / 2, 0.45 * T, w, 0.12 * T);                 // écume
  if (war) {
    const lv = b.lvl || 0; p([[-h, -0.1], [h, -0.1], [h - 0.4, 0.5], [-h + 0.4, 0.5]], ['#6b4220', '#7a3a2a', '#3a4a6a', '#4a4a55', '#5a2a6a'][lv]); p([[-h, -0.1], [h, -0.1], [h, 0], [-h, 0]], lv > 3 ? '#ffd34d' : '#a0692f'); if (lv >= 2) { ctx.fillStyle = '#ffd34d'; ctx.fillRect(-h * T, 0.1 * T, w, 0.06 * T); }      // coque (couleur et dorures selon le niveau)
    if (lv >= 1) { ctx.fillStyle = '#4a2f15'; ctx.fillRect(-h * T * 0.62, -1.3 * T, 0.08 * T, 1.2 * T); p([[-h * 0.62 + 0.05, -1.25], [-h * 0.62 + 0.9, -0.15], [-h * 0.62 + 0.05, -0.15]], '#f4f1e6'); }
    if (lv >= 3) { ctx.fillStyle = '#4a2f15'; ctx.fillRect(h * T * 0.55, -1.3 * T, 0.08 * T, 1.2 * T); p([[h * 0.55 + 0.05, -1.25], [h * 0.55 - 0.8, -0.15], [h * 0.55 + 0.05, -0.15]], '#f4f1e6'); }
    ctx.fillStyle = '#4a2f15'; ctx.fillRect(-0.05 * T, -1.9 * T, 0.1 * T, 1.8 * T);                                                      // mât
    p([[0.1, -1.8], [h - 0.4, -0.15], [0.1, -0.15]], '#f4f1e6'); p([[-0.1, -1.5], [-h + 0.8, -0.15], [-0.1, -0.15]], '#dfe6ee');         // voiles
    ctx.fillStyle = col; ctx.fillRect(0.05 * T, -2.1 * T, 0.5 * T, 0.28 * T);                                                            // pavillon du pays
    if (b.cargo && b.cargo.length) { ctx.fillStyle = '#fff'; ctx.font = 'bold ' + Math.max(8, T * 0.7) + 'px system-ui'; ctx.textAlign = 'center'; ctx.scale(b.dir || 1, 1); ctx.fillText(b.cargo.length, 0, -0.4 * T); }
  } else {
    const c = ['#c2792a', '#2a7ac2', '#1f9a6a'][b.lvl];
    p([[-h, 0.1], [h, 0.1], [h - 0.3, 0.1 + Hh * 0.5], [-h + 0.3, 0.1 + Hh * 0.5]], c);
    ctx.fillStyle = '#e8e0c8'; ctx.fillRect(-h * T * 0.2, -0.45 * T, 0.7 * T * Math.min(1.6, L / 2), 0.55 * T); ctx.fillStyle = col; ctx.fillRect(-h * T * 0.2, -0.55 * T, 0.7 * T * Math.min(1.6, L / 2), 0.12 * T);   // cabine
    ctx.strokeStyle = '#ddd'; ctx.lineWidth = Math.max(1, T / 8); ctx.beginPath(); ctx.moveTo(-h * T + 2, 0.1 * T); ctx.lineTo(-h * T - 0.3 * T, -0.5 * T); ctx.stroke();      // canne
    if (b.ph === 'fish') { ctx.fillStyle = '#7ec8ff'; ctx.fillRect(-h * T - 0.4 * T, 0.4 * T, 0.25 * T, 0.12 * T); }
  }
  ctx.restore();
  if (G.selBoat === b) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.strokeRect((b.x - 1.5) * T, (b.y - 1) * T, 5 * T, 2.2 * T); }
}

function drawPier(ctx, port) {      // chemin de 3 planches de bois qui avance sur l'eau depuis le port (décor)
  if (!port._pier) {
    const d = dockOf(port), cells = [];
    if (d) { const dx = d[0] - port.x, dy = d[1] - port.y; for (let k = 0; k < 3; k++) { const x = d[0] + dx * k, y = d[1] + dy * k; if (GameMap.inb(x, y) && GameMap.tiles[y][x].t === 1) cells.push([x, y]); else break; } port._pier = { cells, vert: dx === 0 }; }
    else port._pier = { cells: [], vert: false };
  }
  const T = CFG.T, u = T / 16, { cells, vert } = port._pier;
  cells.forEach(([cx, cy], i) => {
    const x = cx * T, y = cy * T, R = (a, c, w, h, f) => { ctx.fillStyle = f; ctx.fillRect(x + a * u, y + c * u, w * u, h * u); };
    R(0, 15, 16, 1, 'rgba(0,0,0,.18)');
    if (vert) { R(3, 0, 10, 16, '#2b1a0d'); R(4, 0, 8, 16, '#b9803f'); for (let k = 0; k < 16; k += 4) R(4, k, 8, 1, '#7a4a1d'); R(4, 0, 1, 16, '#d49a55'); R(2, i === cells.length - 1 ? 12 : 4, 2, 3, '#5a3818'); R(12, i === cells.length - 1 ? 12 : 4, 2, 3, '#5a3818'); }
    else { R(0, 3, 16, 10, '#2b1a0d'); R(0, 4, 16, 8, '#b9803f'); for (let k = 0; k < 16; k += 4) R(k, 4, 1, 8, '#7a4a1d'); R(0, 4, 16, 1, '#d49a55'); R(i === cells.length - 1 ? 12 : 4, 2, 3, 2, '#5a3818'); R(i === cells.length - 1 ? 12 : 4, 12, 3, 2, '#5a3818'); }
  });
}

function drawManor(ctx, b, col, R, box, W, HH, OL, dark, gold, stone) {      // belle maison : 2 blocs en haut + 2 blocs en bas = 2 étages
  const cream = '#f6f0df', shade = '#d8cfae', roof = ['#ffe680', '#e0b92f', '#a8801a'];
  box(2, 13, W - 4, 18, cream, '#fff', shade);
  R(2, 21, W - 4, 2, gold[1]); R(2, 21, W - 4, 1, gold[0]);                       // corniche dorée entre les deux étages
  for (let r = 0; r < 9; r++) { const wd = Math.round((W + 2) * (r + 3) / 12 / 2) * 2, a = (W - wd) / 2, c = 3 + r; R(a - 1, c, wd + 2, 1, OL); R(a, c, wd, 1, r % 2 ? roof[1] : roof[0]); R(a + wd - 2, c, 2, 1, roof[2]); }
  R(1, 12, W - 2, 2, roof[2]); R(0, 12, W, 1, OL); R(W / 2 - 1, 0, 2, 4, gold[0]); R(W / 2 - 1, -1, 4, 2, col);                          // faîtage doré + drapeau du pays
  R(W - 9, 1, 4, 7, OL); R(W - 8, 2, 2, 6, '#8a8a8a');                                                                                       // cheminée
  for (let k = 0; k < 3; k++) { const wx = 5 + k * 9; R(wx - 1, 14, 6, 6, OL); R(wx, 15, 4, 4, '#ffe9a0'); R(wx + 1, 15, 1, 4, dark); R(wx, 17, 4, 1, dark); R(wx - 1, 20, 6, 1, gold[1]); }   // étage : 3 fenêtres
  for (const wx of [4, W - 9]) { R(wx - 1, 24, 6, 6, OL); R(wx, 25, 4, 4, '#ffe9a0'); R(wx + 1, 25, 1, 4, dark); R(wx, 27, 4, 1, dark); }       // rez-de-chaussée : 2 fenêtres
  R(W / 2 - 3, 23, 8, 9, OL); R(W / 2 - 2, 24, 6, 8, '#4a2f15'); R(W / 2, 24, 1, 8, '#2b1a0d'); R(W / 2 + 2, 28, 1, 1, gold[1]); R(W / 2 - 4, 22, 10, 1, gold[1]);   // grande porte
  R(1, 31, W - 2, 1, gold[1]);
  hpBar(ctx, b, b.x * CFG.T, b.y * CFG.T, CFG.T);
}
