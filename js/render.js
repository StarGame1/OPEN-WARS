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

function drawBuilding(ctx, b, col) {
  const T = CFG.T, x = b.x * T, y = b.y * T, u = T / 8, it = ITEMS[b.type], t = it ? it.tier : 0, w2 = b.w === 2 ? 16 : 8;
  const R = (a, c, w, h, f) => { ctx.fillStyle = f; ctx.fillRect(x + a * u, y + c * u, w * u, h * u); };
  const wood = '#a0692f', dark = '#6b4220', stone = '#a8a8a8', gold = '#ffd34d';
  if (b.cat === 'mport' || b.cat === 'fport') {        // ponton en bois au bord de l'eau
    R(0,3,8,4,wood); R(0,3,8,1,dark); R(1,4,1,4,dark); R(6,4,1,4,dark); R(3,0,1,4,'#ddd');
    if (b.cat === 'mport') { R(4,0,3,2,col); R(3,0,1,1,'#ddd'); } else { R(4,1,3,1,'#8cf'); R(4,2,2,1,'#fa6'); }
  }
  else if (b.type === 'base') { R(0,2,8,6,'#8d8d8d'); R(0,0,2,3,'#8d8d8d'); R(3,0,2,3,'#8d8d8d'); R(6,0,2,3,'#8d8d8d'); R(3,5,2,3,'#444'); R(3,2,2,1,col); }
  else if (b.cat === 'wall') { const c = t <= 2 ? wood : stone, d = t <= 2 ? dark : '#6f6f6f'; R(0,1,8,6,c); R(0,3,8,1,d); R(0,5,8,1,d); R(3,1,1,6,d); if (t === 2 || t === 4) R(0,0,8,1,d); if (t === 4) R(1,0,1,1,gold); }
  else if (b.cat === 'house') {     // paille → bois → tuiles → grande maison à 2 blocs → belle maison dorée
    R(1,3,w2 - 2,5, t < 3 ? wood : '#d6c7a8'); R(0,1,w2,3,['#b58a3c','#8a5a2b','#a33a2e','#b83a2e','#c9a227'][t - 1]);
    R(w2 / 2 - 1,5,2,3,dark); if (t >= 3) { R(2,4,1,1,'#8cf'); R(w2 - 3,4,1,1,'#8cf'); } if (t >= 4) R(w2 - 3,0,1,2,'#777'); if (t === 5) { R(w2 / 2 - 1,0,2,1,gold); R(0,7,w2,1,gold); }
  }
  else if (b.cat === 'farm') { R(0,0,8,8,'#6b4a23'); for (let i = 0; i < 4; i++) R(0,1 + 2 * i,8,1,['#8fd14f','#c9d84a','#f0c94a','#e8a030','#ffd34d'][t - 1]); if (t >= 3) R(0,0,8,1,wood); if (t === 5) { R(5,2,1,4,'#ddd'); R(3,3,5,1,'#999'); } }
  else if (b.cat === 'fact') { R(0,3,8,5,t < 3 ? wood : '#8a8a99'); R(0,3,8,1,dark); for (let i = 0; i < Math.min(3, t); i++) R(1 + 2 * i,0,1,4,'#777'); R(5,4,2,2,gold); if (t >= 4) R(0,5,8,1,gold); }
  else if (b.cat === 'train') { R(0,2,8,6,['#a0692f','#b87333','#8a8a99','#4a6fa5','#7a2f8a'][t - 1]); R(0,2,8,1,dark); R(3,4,2,4,dark); R(6,0,1,3,'#ddd'); R(7,0,1,2,col); for (let i = 0; i < t; i++) R(i,3,1,1,gold); }
  if (b.cat !== 'wall') R(0,7,w2,1,col);
  if (b.hp < b.max) { ctx.fillStyle = '#000'; ctx.fillRect(x, y - 4, T * b.w, 3); ctx.fillStyle = '#4c4'; ctx.fillRect(x, y - 4, T * b.w * b.hp / b.max, 3); }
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
    ctx.fillRect(hover.x * T, hover.y * T, T * ITEMS[G.tool].w, T);
  }
}

function drawBoat(ctx, b) {
  const T = CFG.T, war = b.kind === 'war', L = war ? 4 : b.spec.w, Hh = war ? 1 : b.spec.h, col = G.players[b.owner].color;
  ctx.save(); ctx.translate((b.x + 0.5) * T, (b.y + 0.5) * T); ctx.scale(b.dir || 1, 1);
  const w = L * T, p = (pts, f) => { ctx.fillStyle = f; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x * T, y * T) : ctx.moveTo(x * T, y * T)); ctx.closePath(); ctx.fill(); };
  const h = L / 2;
  ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(-w / 2, 0.45 * T, w, 0.12 * T);                 // écume
  if (war) {
    p([[-h, -0.1], [h, -0.1], [h - 0.4, 0.5], [-h + 0.4, 0.5]], '#6b4220'); p([[-h, -0.1], [h, -0.1], [h, 0], [-h, 0]], '#a0692f');      // coque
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
