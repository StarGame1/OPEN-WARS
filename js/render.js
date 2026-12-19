// Dessin : sol mis en cache, territoires + bordures foncées, bâtiments médiévaux (plus c'est cher, plus c'est beau), personnages
let groundC = null, terrC = null, gGen = -1, tGen = -1, tT = 0;
const mkCanvas = () => document.createElement('canvas');

const tHash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function drawTree(g, x, y, T, snow) {      // SAPIN DE NOËL de 2 cases : branches en étages, étoile, boules de couleur ; tronc sur la case du bas (infranchissable)
  const u = T / 16, r = tHash(x, y), X = x * T, Y = (y - 1) * T, P = (a, c, w, h, f) => { g.fillStyle = f; g.fillRect(X + a * u, Y + c * u, w * u, h * u); };
  const pal = snow ? [['#e6f2ee', '#b9d6c9', '#7fa898'], ['#f2faf6', '#c8e0d4', '#8fb8a8']][r < .5 ? 0 : 1]
    : [['#6fc457', '#3b9a3a', '#1f6a2c'], ['#7ccc5a', '#42a23c', '#22722e'], ['#5fb852', '#33903a', '#1a6228']][(r * 3) | 0];
  const OL = '#0b2a12', tiers = [[1, 8, 4], [6, 9, 6], [12, 10, 7]];      // [début, hauteur, demi-largeur]
  P(4, 29, 9, 2, 'rgba(0,0,0,.22)');                                                                  // ombre au pied
  P(6, 22, 5, 8, OL); P(7, 22, 3, 7, '#7a4a22'); P(7, 22, 1, 7, '#a86a35'); P(9, 22, 1, 7, '#5a3418');   // tronc
  for (const [y0, h, hw] of tiers) for (let j = 0; j < h; j++) { const half = Math.max(1, Math.round(1 + (hw - 1) * (j / (h - 1)))); P(8 - half - 1, y0 + j - 1, half * 2 + 2, 3, OL); }   // contour
  for (const [y0, h, hw] of tiers) for (let j = 0; j < h; j++) {
    const half = Math.max(1, Math.round(1 + (hw - 1) * (j / (h - 1))));
    P(8 - half, y0 + j, half, 1, pal[1]); P(8, y0 + j, half, 1, pal[2]);                              // côté éclairé / côté ombré
    if (j === 0) P(8 - half, y0 + j, half * 2, 1, pal[0]);                                           // bord clair du haut de l'étage
    if (j === h - 1) P(8 - half, y0 + j, half * 2, 1, pal[2]);                                        // ombre sous l'étage
  }
  P(7, -1, 2, 1, OL); P(7, 0, 2, 2, '#ffd34d'); P(7, 0, 1, 1, '#fff2a8');                              // étoile au sommet
  const ball = ['#e8483a', '#ffd34d', '#4aa8ff', '#ff8fd0'];
  if (r > .25) { [[6, 9], [10, 11], [5, 15], [11, 17], [8, 19], [4, 20]].forEach(([bx, by], i) => { if (((r * 977 + i * 3) % 1) < .7) { P(bx, by, 2, 2, ball[(i + ((r * 10) | 0)) % 4]); P(bx, by, 1, 1, 'rgba(255,255,255,.7)'); } }); }
}

// ===== ❄️ NEIGE : toutes les 10 minutes il neige 3 min, la neige recouvre la carte, puis elle fond doucement pendant 5 min =====
const SNOW = { every: 600, fall: 180, melt: 300, layer: null, q: -1, caps: {}, hh: null, flakes: null, on: false, lastGen: -1 };
function snowK() {      // 0 = pas de neige, 1 = tout est blanc
  if (!G || G.time === undefined) return 0;
  if (SNOW.lastT !== undefined && G.time < SNOW.lastT - 1) G.snowStart = undefined;      // nouvelle partie : on repart de zéro
  SNOW.lastT = G.time;
  if (G.snowStart === undefined) { G.snowStart = -1e9; G.snowNext = SNOW.every; }
  if (G.time >= G.snowNext) { G.snowStart = G.snowNext; G.snowNext += SNOW.every; }
  const e = G.time - G.snowStart;
  return e < 0 ? 0 : e < SNOW.fall ? e / SNOW.fall : e < SNOW.fall + SNOW.melt ? 1 - (e - SNOW.fall) / SNOW.melt : 0;
}
function snowing() { return G && G.snowStart !== undefined && G.time - G.snowStart >= 0 && G.time - G.snowStart < SNOW.fall; }
function snowNow() { G.snowStart = G.time; }      // (outil créatif) lance la neige tout de suite
function capSprite(key, w, h, paint, raw) {      // petit calque blanc posé sur les bords du HAUT de ce qui est dessiné (toits, tours, branches)
  if (SNOW.caps[key]) return SNOW.caps[key];
  const T = CFG.T, c = mkCanvas(), W = (w + 2) * T, H = (h + 2) * T; c.width = W; c.height = H;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false; paint(g); const im = g.getImageData(0, 0, W, H), d = im.data, o = g.createImageData(W, H), od = o.data, dep = Math.max(2, Math.round(T * 0.22));
  if (raw) return SNOW.caps[key] = c;
  for (let x = 0; x < W; x++) { let rem = 0; for (let y = 0; y < H; y++) { const i = (y * W + x) * 4; if (d[i + 3] > 200) { if (y === 0 || d[i - W * 4 + 3] <= 200) rem = dep; if (rem > 0) { od[i] = rem === 1 ? 214 : 255; od[i + 1] = rem === 1 ? 230 : 255; od[i + 2] = 255; od[i + 3] = 255; rem--; } } else rem = 0; } }
  g.clearRect(0, 0, W, H); g.putImageData(o, 0, 0); return SNOW.caps[key] = c;
}
function bldCap(b) { const T = CFG.T, w = b.w || 1, h = b.h || 1; return capSprite(b.type + '|' + w + 'x' + h, w, h, g => drawBuilding(g, { ...b, x: 1, y: 1, hp: 1, max: 1 }, '#c1121f')); }
function treeCap() { return capSprite('tree', 1, 2, g => drawTree(g, 1, 3, CFG.T, false)); }
function buildSnow(k) {      // calque de neige au sol : la neige fond à des moments différents selon les cases (fonte inégale)
  const { W, H, T } = CFG; if (!SNOW.layer) SNOW.layer = mkCanvas(); const c = SNOW.layer; if (c.width !== W * T || c.height !== H * T) { c.width = W * T; c.height = H * T; SNOW.hh = null; }
  if (!SNOW.hh) { SNOW.hh = new Float32Array(W * H); for (let i = 0; i < SNOW.hh.length; i++) SNOW.hh[i] = tHash(i % W * 7 + 1, (i / W | 0) * 3 + 5); }
  const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); const cols = ['#ffffff', '#f2f7fd', '#e7eff9'], tc = treeCap();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const tl = GameMap.tiles[y][x]; if (tl.t === 1) continue; const h = SNOW.hh[y * W + x], cv = Math.max(0, Math.min(1, (k - h * 0.55) / 0.45)); if (cv <= 0.02) continue;
    g.globalAlpha = cv * 0.9; g.fillStyle = cols[(h * 3 | 0) % 3]; g.fillRect(x * T, y * T, T, T);
    if (tl.t === 6) { g.globalAlpha = cv; g.drawImage(tc, (x - 1) * T, (y - 2) * T); }
  }
  g.globalAlpha = 1;
}

// ===== 🎄 Décorations de Noël sur les bâtiments (en décembre) : guirlande clignotante, couronne sur la porte, cadeaux, mini-sapins =====
const XMAS = new Date().getMonth() === 11, XLIGHT = ['#ff4b4b', '#ffd84a', '#4ab3ff', '#5fe07a'];
function lightsSprite(b, ph) {      // petites lumières accrochées juste sous le bord du toit (2 phases pour le clignotement)
  const w = b.w || 1, h = b.h || 1; return capSprite('L' + ph + b.type + '|' + w + 'x' + h, w, h, g => {
    const T = CFG.T; drawBuilding(g, { ...b, x: 1, y: 1, hp: 1, max: 1 }, '#c1121f'); const W = (w + 2) * T, H = (h + 2) * T, im = g.getImageData(0, 0, W, H), d = im.data, out = g.createImageData(W, H), od = out.data, dep = Math.max(2, Math.round(T * 0.22));
    for (let x = 1; x < W - 1; x += 2) { let y = 0; while (y < H && d[(y * W + x) * 4 + 3] <= 200) y++; if (y >= H) continue; const yy = Math.min(H - 1, y + dep); const i = (yy * W + x) * 4; if (d[i + 3] > 200) { const c = XLIGHT[((x >> 1) + ph) % 4]; od[i] = parseInt(c.slice(1, 3), 16); od[i + 1] = parseInt(c.slice(3, 5), 16); od[i + 2] = parseInt(c.slice(5, 7), 16); od[i + 3] = 255; } }
    g.clearRect(0, 0, W, H); g.putImageData(out, 0, 0); }, true);
}
function xmasDeco(ctx, b) {
  const T = CFG.T, x = b.x * T, y = b.y * T, u = T / 16, w = b.w || 1, h = b.h || 1, W = 16 * w, HH = 16 * h, it = ITEMS[b.type], cat = b.cat, ph = ((performance.now() / 700) | 0) % 4;
  const R = (a, c, ww, hh, f) => { ctx.fillStyle = f; ctx.fillRect(x + a * u, y + c * u, ww * u, hh * u); };
  ctx.drawImage(lightsSprite(b, ph), (b.x - 1) * T, (b.y - 1) * T);
  const wreath = (cx, cy, r) => { R(cx - r, cy - r + 1, r * 2, r * 2 - 2, '#14562a'); R(cx - r + 1, cy - r, r * 2 - 2, r * 2, '#2f8f45'); R(cx - r + 2, cy - r + 2, r * 2 - 4, r * 2 - 4, '#0c1c10'); R(cx - 1, cy + r - 1, 2, 2, '#e8483a'); R(cx - r + 1, cy - 1, 1, 1, '#ffd84a'); R(cx + r - 2, cy - 2, 1, 1, '#ffd84a'); };
  const gift = (gx, gy, c) => { R(gx, gy, 4, 4, '#2b1a0d'); R(gx + 0.5, gy + 0.5, 3, 3, c); R(gx + 1.5, gy + 0.5, 1, 3, '#ffe680'); R(gx + 0.5, gy + 1.5, 3, 1, '#ffe680'); };
  const tree = (tx, ty) => { R(tx + 2, ty + 6, 2, 2, '#5a3418'); R(tx + 1, ty + 4, 4, 2, '#1f7a35'); R(tx, ty + 5, 6, 1, '#1f7a35'); R(tx + 1.5, ty + 2, 3, 2, '#2f9a45'); R(tx + 2.5, ty, 1, 2.5, '#2f9a45'); R(tx + 2, ty - 1, 2, 1, '#ffd84a'); R(tx + 1, ty + 4, 1, 1, '#ff4b4b'); R(tx + 4, ty + 5, 1, 1, '#ffd84a'); R(tx + 3, ty + 3, 1, 1, '#4ab3ff'); };
  if (cat === 'house') { wreath(W / 2, HH - 7, 3); gift(2, HH - 5, '#d6362f'); if (w * h > 1) gift(W - 6, HH - 5, '#3b82c4'); if (w * h > 2) tree(W - 11, HH - 8); }
  else if (cat === 'farm') { gift(1.5, HH - 5, '#d6362f'); if (w > 1) gift(W - 5.5, HH - 5, '#3a9a4a'); }
  else if (cat === 'fact' || cat === 'train') { wreath(W / 2, 10 + 16 * (h - 1) - 0, 3); gift(1.5, HH - 5, '#8a4ad6'); if (w > 1) tree(W - 8, HH - 8); }
  else if (cat === 'wall') { R(W / 2 - 1.5, 3, 3, 3, '#e8483a'); R(W / 2 - 0.5, 4, 1, 1, '#ffd84a'); }
  else if (b.type === 'base') { wreath(W / 2, HH - 10, 4); tree(-3, HH - 9); tree(W - 3, HH - 9); gift(W / 2 - 9, HH - 5, '#d6362f'); gift(W / 2 + 5, HH - 5, '#3b82c4'); }
  else if (cat === 'mport') { wreath(W / 2, HH - 10, 4); tree(-3, HH - 9); gift(W - 4, HH - 5, '#d6362f'); }
  else if (cat === 'fport') { gift(1.5, HH - 5, '#d6362f'); }
}

// ===== 🍪 Skins de Noël des bâtiments : maison en pain d'épice et château en sucre (le bâtiment est redessiné en bonbons) =====
function skinSprite(b, id, col) {
  const w = b.w || 1, h = b.h || 1;
  return capSprite('S' + id + b.type + '|' + w + 'x' + h + col, w, h, g => {
    const T = CFG.T; drawBuilding(g, { ...b, x: 1, y: 1, hp: 1, max: 1, owner: 0 }, col);
    const W = (w + 2) * T, H = (h + 2) * T, im = g.getImageData(0, 0, W, H), d = im.data, ox = T, oy = T, bw = w * T, bh = h * T;
    const put = (x, y, c) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; };
    const cand = [[230, 50, 50], [60, 190, 90], [255, 210, 60], [70, 150, 255], [255, 120, 200]];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4; if (d[i + 3] < 200) continue; const R = d[i], G = d[i + 1], B = d[i + 2], L = (R + G + B) / 3, yy = y - oy, xx = x - ox;
      if (id === 'ginger') {
        const roof = yy < bh * 0.52, lit = R > 225 && G > 200 && B < 200 && R - B > 50;       // fenêtres allumées : on les garde
        if (lit) continue;
        if (L < 70) { d[i] = 70; d[i + 1] = 36; d[i + 2] = 20; }                                                     // contours et porte : chocolat
        else if (roof) { const st = (xx + yy) % 5 < 2; const c = st ? [232, 52, 58] : [255, 250, 250]; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; }          // toit en glaçage à rayures de sucre d'orge
        else { const sh = L < 150 ? 0.78 : 1; d[i] = 196 * sh; d[i + 1] = 126 * sh; d[i + 2] = 64 * sh; }                // murs : biscuit
      } else {
        if (R > 200 && G < 140 && B < 140 || (col && Math.abs(R - parseInt(col.slice(1, 3), 16)) < 12 && Math.abs(G - parseInt(col.slice(3, 5), 16)) < 12)) continue;      // drapeaux du pays gardés
        if (L < 60) { d[i] = 120; d[i + 1] = 40; d[i + 2] = 70; }
        else if (L > 200) { d[i] = 255; d[i + 1] = 246; d[i + 2] = 250; }
        else if (L > 160) { d[i] = 250; d[i + 1] = 184; d[i + 2] = 206; }
        else if (R > 200 && G > 170) continue;
        else { d[i] = 214; d[i + 1] = 112; d[i + 2] = 150; }
      }
    }
    g.putImageData(im, 0, 0);
    if (id === 'ginger') {      // glaçage qui coule + bonbons + cannes en sucre
      const ry = oy + Math.round(bh * 0.52);
      for (let x = ox; x < ox + bw; x++) { const dl = 1 + (((x * 7) % 5) < 2 ? 1 : 0) + (((x * 3) % 4) === 0 ? 1 : 0); g.fillStyle = '#fffafa'; g.fillRect(x, ry, 1, dl); }
      for (let x = ox + 1; x < ox + bw - 1; x += 3) { const c = cand[(x / 3 | 0) % 5]; g.fillStyle = 'rgb(' + c + ')'; g.fillRect(x, ry - 2 - (x % 2), 2, 2); }
      for (const cxp of [ox + 1, ox + bw - 2]) for (let y = oy + Math.round(bh * 0.55); y < oy + bh - 1; y++) { g.fillStyle = (y % 3 === 0) ? '#ffffff' : '#e8343a'; g.fillRect(cxp, y, 1, 1); }
    } else {      // château : guirlandes partout (festons verts + boules + lumières) et bonbons sur les créneaux
      const fest = (x0, x1, y0, sag, rows) => { for (let x = x0; x <= x1; x++) { const t = (x - x0) / Math.max(1, x1 - x0), y = Math.round(y0 + Math.sin(t * Math.PI) * sag); g.fillStyle = '#1f7a35'; g.fillRect(x, y, 1, 2); g.fillStyle = '#4cc46a'; g.fillRect(x, y, 1, 1); if ((x - x0) % 4 === 1) { const c = cand[((x - x0) / 4 | 0) % 5]; g.fillStyle = 'rgb(' + c + ')'; g.fillRect(x, y + 2, 1, 2); } } };
      const X0 = ox + 1, X1 = ox + bw - 2;
      fest(X0, X0 + Math.round(bw * 0.3), oy + Math.round(bh * 0.18), 3); fest(X0 + Math.round(bw * 0.3), X0 + Math.round(bw * 0.7), oy + Math.round(bh * 0.08), 3); fest(X0 + Math.round(bw * 0.7), X1, oy + Math.round(bh * 0.18), 3);
      fest(X0, X1, oy + Math.round(bh * 0.5), 4); fest(X0, X1, oy + Math.round(bh * 0.72), 3);
      for (const px of [ox + 1, ox + bw - 3]) for (let y = oy + Math.round(bh * 0.1); y < oy + bh - 2; y += 2) { g.fillStyle = (y / 2 | 0) % 2 ? '#fff' : '#e8343a'; g.fillRect(px, y, 1, 2); }
    }
  }, true);
}
function skinOf(b) {      // quel skin de bâtiment pour ce bâtiment ? (seulement les tiens, et seulement s'il est équipé)
  if (typeof pskin !== 'function') return null;
  if (b.cat === 'house' && pskin(b.owner, 'ginger')) return 'ginger';
  if (b.type === 'base' && pskin(b.owner, 'gcastle')) return 'gcastle';
  return null;
}
function drawSkinned(ctx, b, col, id) { const T = CFG.T; ctx.drawImage(skinSprite(b, id, col), (b.x - 1) * T, (b.y - 1) * T); hpBar(ctx, b, b.x * T, b.y * T, T); }
function snowFlakes(on) {
  if (!SNOW.flakes) { const d = document.createElement('div'); d.id = 'gsnow'; for (let i = 0; i < 46; i++) { const f = document.createElement('i'); f.textContent = i % 4 ? '❄' : '❅'; f.style.left = Math.random() * 100 + '%'; f.style.fontSize = 10 + Math.random() * 16 + 'px'; f.style.animationDuration = 4 + Math.random() * 6 + 's'; f.style.animationDelay = -Math.random() * 8 + 's'; d.append(f); } document.body.append(d); SNOW.flakes = d; }
  SNOW.flakes.style.display = on ? 'block' : 'none';
}
function snowDraw(ctx, k) {      // appelé par draw() : retourne le coefficient pour les toits
  const sn = snowing() && playing; if (sn !== SNOW.on) { SNOW.on = sn; snowFlakes(sn); if (typeof toast === 'function' && playing) toast(sn ? '❄️ Il neige ! La neige recouvre tout…' : '☀️ La neige arrête de tomber et commence à fondre'); }
  if (k <= 0.01) { SNOW.q = -1; return 0; }
  const q = Math.round(k * 30); if (q !== SNOW.q || SNOW.lastGen !== G.gen) { SNOW.q = q; SNOW.lastGen = G.gen; buildSnow(q / 30); }
  ctx.drawImage(SNOW.layer, 0, 0); return Math.min(1, k * 1.3);
}
let depthA = null;
function calcDepth() {      // profondeur de l'eau (distance à la côte) : mer claire près du rivage, plus foncée au large, comme OpenFront
  const { W, H } = CFG, d = new Uint8Array(W * H).fill(255), q = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (GameMap.tiles[y][x].t !== 1) { d[y * W + x] = 0; q.push(y * W + x); }
  for (let i = 0; i < q.length; i++) { const k = q[i], x = k % W, y = (k / W) | 0; if (d[k] >= 9) continue; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const nk = ny * W + nx; if (d[nk] === 255) { d[nk] = d[k] + 1; q.push(nk); } } }
  depthA = d;
}
const WCOL = ['#7cc4f0', '#5eaee8', '#4a9ae0', '#3c88d4', '#3077c4', '#2767b4', '#2058a2', '#1b4d94', '#184486', '#163f7c'];
function drawTile(g, x, y) {
  const T = CFG.T, tl = GameMap.tiles[y][x], h = tHash(x + 7, y + 3);
  if (tl.t === 1) { const d = depthA ? Math.min(9, depthA[y * CFG.W + x]) : 5; g.fillStyle = WCOL[d]; }
  else g.fillStyle = tileColor(tl, GameMap.def.biome);
  g.fillRect(x * T, y * T, T, T);
  g.fillStyle = h < .5 ? 'rgba(255,255,255,' + (0.035 * (1 - h * 2)) + ')' : 'rgba(0,0,0,' + (0.045 * (h * 2 - 1)) + ')'; g.fillRect(x * T, y * T, T, T);      // légère variation de teinte par case, sans quadrillage
  if (tl.t === 4 || tl.t === 5) drawRelief(g, x, y, T, tl, h);
  else if (tl.t !== 1) { const sh = (isMt(x - 1, y) ? 1 : 0) + (isMt(x, y - 1) ? 1 : 0) + (isMt(x - 1, y - 1) ? 1 : 0); if (sh) { g.fillStyle = 'rgba(20,20,40,' + (0.07 * sh) + ')'; g.fillRect(x * T, y * T, T, T); } }      // ombre portée de la montagne (lumière au nord-ouest)
  if (tl.t === 6) drawTree(g, x, y, T, GameMap.def.biome === 'snow');
}
// ===== Relief des montagnes (purement visuel) : ombres, hauteur, pics avec face éclairée / face sombre et neige au sommet =====
let mtHc = null;
const isMt = (x, y) => { const t = GameMap.tiles[y]?.[x]; return !!t && (t.t === 4 || t.t === 5); };
function mtHeight(x, y) {      // hauteur d'une case : plus elle est entourée de montagne, plus elle est haute (0 à 1)
  if (!isMt(x, y)) return 0; const W = CFG.W; if (!mtHc || mtHc.length !== W * CFG.H) mtHc = new Float32Array(W * CFG.H).fill(-1);
  const k = y * W + x; if (mtHc[k] >= 0) return mtHc[k];
  let n = 0; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (isMt(x + i, y + j)) n++;
  return mtHc[k] = n / 25;
}
function drawRelief(g, x, y, T, tl, h) {
  const X = x * T, Y = y * T, hv = mtHeight(x, y), slope = (mtHeight(x + 1, y + 1) - mtHeight(x - 1, y - 1)) * 1.6 + (mtHeight(x + 1, y) - mtHeight(x - 1, y)) * 0.8;
  g.fillStyle = 'rgba(255,255,255,' + (0.04 + hv * 0.22) + ')'; g.fillRect(X, Y, T, T);      // plus haut = plus clair
  if (slope > 0.02) g.fillStyle = 'rgba(255,255,255,' + Math.min(0.28, slope * 0.6) + ')'; else g.fillStyle = 'rgba(15,15,35,' + Math.min(0.32, -slope * 0.7 + 0.04) + ')';
  g.fillRect(X, Y, T, T);      // face tournée vers la lumière = claire, face à l'ombre = sombre
}
const peakBase = (x, y) => isMt(x, y) && mtHeight(x, y) > 0.28 && tHash(x * 3 + 11, y * 5 + 2) < 0.24;
const isPeak = (x, y) => peakBase(x, y) && !peakBase(x - 1, y) && !peakBase(x - 2, y) && !peakBase(x, y - 1) && !peakBase(x - 1, y - 1) && !peakBase(x + 1, y - 1);
function drawPeak(g, x, y, T) {      // un vrai pic qui dépasse un peu sur les cases voisines : face éclairée à gauche, face sombre à droite, neige en haut
  const hv = mtHeight(x, y), h2 = tHash(x * 5 + 3, y * 7 + 1), tl = GameMap.tiles[y][x];
  const cx = (x + 0.5 + (h2 - 0.5) * 0.5) * T, by = (y + 0.95) * T, w = T * (1.0 + hv * 0.9 + h2 * 0.3), ph = T * (1.2 + hv * 1.3 + h2 * 0.5), ax = cx + (h2 - 0.5) * T * 0.3, ay = by - ph;
  g.fillStyle = 'rgba(0,0,20,0.20)'; g.beginPath(); g.ellipse(cx + w * 0.35, by, w * 0.85, T * 0.2, 0, 0, 6.283); g.fill();      // ombre au sol
  g.fillStyle = 'rgba(95,95,110,0.55)'; g.beginPath(); g.moveTo(cx - w, by); g.lineTo(ax - w * 0.12, ay + ph * 0.45); g.lineTo(ax, ay); g.lineTo(ax + w * 0.14, ay + ph * 0.4); g.lineTo(cx + w, by); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.32)'; g.beginPath(); g.moveTo(cx - w, by); g.lineTo(ax - w * 0.12, ay + ph * 0.45); g.lineTo(ax, ay); g.lineTo(ax + w * 0.1, by); g.closePath(); g.fill();      // face éclairée
  g.fillStyle = 'rgba(8,8,30,0.30)'; g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax + w * 0.14, ay + ph * 0.4); g.lineTo(cx + w, by); g.lineTo(ax + w * 0.1, by); g.closePath(); g.fill();      // face dans l'ombre
  if (hv > 0.5 || tl.t === 5) {      // neige au sommet
    const sh = ph * 0.34; g.fillStyle = 'rgba(255,255,255,0.95)'; g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax - w * 0.3, ay + sh); g.lineTo(ax - w * 0.14, ay + sh * 0.75); g.lineTo(ax, ay + sh * 1.05); g.lineTo(ax + w * 0.13, ay + sh * 0.78); g.lineTo(ax + w * 0.3, ay + sh * 0.95); g.closePath(); g.fill();
    g.fillStyle = 'rgba(120,140,185,0.45)'; g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax + w * 0.3, ay + sh * 0.95); g.lineTo(ax + w * 0.13, ay + sh * 0.78); g.lineTo(ax, ay + sh * 1.05); g.closePath(); g.fill();
  }
}
function drawPeaks(g, x0, y0, x1, y1) { const T = CFG.T; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (GameMap.inb(x, y) && isPeak(x, y)) drawPeak(g, x, y, T); }
function buildGround() {
  const { W, H, T } = CFG; groundC = groundC || mkCanvas(); groundC.width = W * T; groundC.height = H * T;
  const g = groundC.getContext('2d'); calcDepth(); mtHc = null;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) drawTile(g, x, y);
  drawPeaks(g, 0, 0, W - 1, H - 1);
}
function refreshTile(x, y) {
  SNOW.q = -1;      // un arbre vient d'être coupé : on redessine seulement les cases touchées (pas toute la carte)
  if (!groundC) return; const g = groundC.getContext('2d');
  if (y > 0) drawTile(g, x, y - 1);
  drawTile(g, x, y);
  drawPeaks(g, x - 2, y, x + 2, y + 4);
  if (GameMap.inb(x, y + 1) && GameMap.tiles[y + 1][x].t === 6) drawTree(g, x, y + 1, CFG.T, GameMap.def.biome === 'snow');
  if (y > 1 && GameMap.tiles[y - 1][x].t === 6) drawTree(g, x, y - 1, CFG.T, GameMap.def.biome === 'snow');
}
function buildTerr() {
  const { W, H, T } = CFG, own = G.terr; terrC = terrC || mkCanvas(); terrC.width = W * T; terrC.height = H * T;   // on réutilise la même image
  const g = terrC.getContext('2d'), bw = Math.max(2, Math.round(T / 5)); let last = -2; G.b0 = [];
  g.globalAlpha = 0.42;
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
  const S = G.players.map(() => ({ x: 0, y: 0, n: 0, top: 1e9 }));      // centre de chaque pays, pour écrire son nom dessus (dessiné à chaque image avec le nombre de soldats)
  for (let k = 0; k < W * H; k++) if (own[k] >= 0) { const s = S[own[k]]; s.x += k % W; s.y += (k / W) | 0; s.n++; if (((k / W) | 0) < s.top) s.top = (k / W) | 0; }
  G.lab = S.map((s, i) => s.n < 8 ? null : { cx: (s.x / s.n + 0.5) * T, cy: s.n < 500 ? (s.top - 1.6) * T : (s.y / s.n + 0.5) * T, px: Math.max(7, Math.min(26, Math.sqrt(s.n) * T * 0.2)), up: s.n < 500 });      // petits pays : le nom est au-dessus (il ne cache pas le château)
  g.globalAlpha = 1;
}


// ===== Bâtiments à plusieurs cases : le bâtiment principal + une cour (jardin, caisses, mannequins…) pour remplir toute l'emprise =====
function yardRow(ctx, b, col, row, kind) {
  const T = CFG.T, u = T / 16, X = b.x * T, Y = (b.y + row) * T, W = 16 * (b.w || 1), OL = '#2b1a0d', wood = ['#b9803f', '#a0692f', '#8a5726'];
  const P = (a, c, w, h, f) => { ctx.fillStyle = f; ctx.fillRect(X + a * u, Y + c * u, w * u, h * u); };
  const dirt = kind !== 'house', g1 = dirt ? '#b99a68' : '#76b84e', g2 = dirt ? '#a98a5c' : '#69ab45';
  P(0, 0, W, 16, g1); for (let i = 0; i < W / 4; i++) for (let j = 0; j < 4; j++) if (tHash(b.x * 9 + i, (b.y + row) * 7 + j) > .55) P(i * 4, j * 4, 4, 4, g2);
  const cx = W / 2;
  P(cx - 3, 0, 6, 16, '#cdbb92'); for (let j = 0; j < 16; j += 4) { P(cx - 3, j, 6, 1, '#b8a67c'); P(cx - 1 + (j % 8 ? 2 : -2), j + 2, 1, 2, '#b8a67c'); }
  if (kind === 'house') {
    for (let k = 0; k < W; k += 4) { if (Math.abs(k + 1 - cx) < 5) continue; P(k, 12, 2, 4, OL); P(k, 12, 1, 3, wood[0]); P(k + 1, 12, 1, 3, wood[2]); }
    for (let k = 0; k < W; k += 4) if (Math.abs(k + 1 - cx) >= 5) { P(k, 13, 4, 1, wood[1]); }
    P(2, 4, 7, 5, '#1f6b2d'); P(3, 3, 5, 5, '#2f8f45'); P(3, 3, 3, 1, '#5fc46a');                                   // buisson
    const fl = ['#ff5a5a', '#ffd84a', '#ff8fd0', '#ffffff'];
    for (let i = 0; i < 4; i++) { const fx = 10 + i * 3 + ((i * 7) % 2), fy = 5 + (i * 5) % 6; if (Math.abs(fx - cx) > 4 && fx < W - 2) { P(fx, fy, 2, 2, fl[(i + b.x) % 4]); P(fx, fy + 2, 1, 2, '#2f8f45'); } }
    if (W >= 48) { P(W - 12, 2, 8, 8, OL); P(W - 11, 3, 6, 6, '#a8a8a8'); P(W - 10, 4, 4, 4, '#4aa7d6'); P(W - 11, 3, 6, 1, '#d0d0d0'); P(W - 12, 0, 1, 3, wood[2]); P(W - 5, 0, 1, 3, wood[2]); P(W - 12, 0, 8, 1, wood[1]); }   // puits
    else { P(W - 8, 3, 5, 5, '#c9a227'); P(W - 7, 4, 3, 3, '#ffe680'); }                                                  // meule de foin
  } else if (kind === 'fact') {
    P(2, 3, 8, 8, OL); P(3, 4, 6, 6, '#a0692f'); P(3, 6, 6, 1, wood[2]); P(5, 4, 1, 6, wood[2]);                             // caisse
    P(W - 11, 4, 6, 8, OL); P(W - 10, 5, 4, 6, '#7a5a3a'); P(W - 10, 7, 4, 1, '#444'); P(W - 10, 9, 4, 1, '#444');         // tonneau
    if (W >= 48) { P(W / 2 + 5, 7, 7, 4, OL); P(W / 2 + 6, 8, 5, 2, '#8a5726'); P(W / 2 + 6, 10, 2, 2, '#222'); P(W / 2 + 10, 10, 2, 2, '#222'); }
  } else {
    P(3, 2, 2, 12, wood[2]); P(0, 5, 8, 2, wood[2]); P(2, 0, 4, 4, '#d9b27a'); P(2, 0, 4, 1, '#f2d8a8'); P(1, 7, 6, 4, '#c9a06a');                // mannequin d'entraînement
    P(W - 12, 2, 10, 10, OL); P(W - 11, 3, 8, 8, '#fff'); P(W - 10, 4, 6, 6, '#d6362f'); P(W - 9, 5, 4, 4, '#fff'); P(W - 8, 6, 2, 2, '#d6362f'); P(W - 8, 12, 2, 4, wood[2]);   // cible
  }
}
function drawComposite(ctx, b, col) {
  const T = CFG.T, it = ITEMS[b.type], w = b.w, h = b.h, x = b.x * T, y = b.y * T, u = T / 16, sub = (dy, hh, type) => drawBuilding(ctx, { ...b, y: b.y + dy, h: hh, hp: 1, max: 1, sub: true, type: type || b.type }, col);
  if (b.cat === 'fport') {      // ponton en bois 2x2 : la cabane + filets, tonneaux et caisses de poisson
    const P = (a, c, ww, hh, f) => { ctx.fillStyle = f; ctx.fillRect(x + a * u, y + c * u, ww * u, hh * u); }, wd = ['#b9803f', '#a0692f', '#8a5726'];
    P(0, 0, 16 * w, 16 * h, wd[1]); for (let r = 0; r < 4 * h; r++) P(0, r * 4, 16 * w, 1, wd[2]); for (let k = 0; k < 4 * w; k++) P(k * 4 + (k % 2) * 2, 0, 1, 16 * h, wd[2]);
    drawBuilding(ctx, { ...b, w: 1, h: 1, hp: 1, max: 1, sub: true }, col);
    P(20, 3, 10, 8, '#2b1a0d'); P(21, 4, 8, 6, '#6aa0d6'); for (let k = 21; k < 29; k += 2) P(k, 4, 1, 6, '#2b4a6a'); P(21, 7, 8, 1, '#2b4a6a'); P(19, 2, 1, 12, wd[2]); P(30, 2, 1, 12, wd[2]);   // filet qui sèche
    P(4, 20, 7, 8, '#2b1a0d'); P(5, 21, 5, 6, '#7a5a3a'); P(5, 23, 5, 1, '#444'); P(18, 21, 11, 8, '#2b1a0d'); P(19, 22, 9, 6, '#a0692f'); P(21, 24, 2, 1, '#cde'); P(25, 25, 2, 1, '#cde');
    P(0, 16 * h - 1, 16 * w, 1, col); return hpBar(ctx, b, x, y, T);
  }
  const kind = b.cat === 'house' ? 'house' : b.cat === 'fact' ? 'fact' : 'train';
  if (b.cat === 'house') { sub(0, h - 1); yardRow(ctx, b, col, h - 1, 'house'); }
  else { sub(0, 1); if (h === 3) sub(1, 1, b.cat + '1'); yardRow(ctx, b, col, h - 1, kind); }
  ctx.fillStyle = col; ctx.fillRect(x, y + (16 * h - 1) * u, 16 * w * u, u); hpBar(ctx, b, x, y, T);
}
function drawBuilding(ctx, b, col) {
  if (!b.sub && ITEMS[b.type] && ITEMS[b.type].comp && b.w * b.h > 1) return drawComposite(ctx, b, col);      // pixel art 16x16 par case : contours, ombres, reflets, détails selon le niveau
  const T = CFG.T, x = b.x * T, y = b.y * T, u = T / 16, it = ITEMS[b.type], t = it ? it.tier : 1, W = 16 * (b.w || 1), HH = 16 * (b.h || 1);
  const R0 = (a, c, w, h, f) => { ctx.fillStyle = f; ctx.fillRect(x + a * u, y + c * u, w * u, h * u); };
  let R = R0;
  const OL = '#2b1a0d', wood = ['#b9803f', '#a0692f', '#8a5726'], dark = '#5a3818', stone = ['#c4c4c4', '#a8a8a8', '#868686'], gold = ['#ffe680', '#ffd34d', '#c9a227'];
  const box0 = (a, c, w, h, f, hl, sh) => { R0(a - 1, c - 1, w + 2, h + 2, OL); R0(a, c, w, h, f); if (hl) R0(a, c, w, 1, hl); if (sh) R0(a, c + h - 1, w, 1, sh); };
  let box = box0;     // rectangle avec contour, reflet en haut et ombre en bas
  R(1, HH - 2, W - 2, 2, 'rgba(0,0,0,.22)');      // ombre au sol
  if (b.cat === 'mport') {      // fort médiéval de 4 blocs (2x2) : murailles de pierre, deux tours, donjon central, porte à herse, bannière du pays
    const S = ['#c9c9c9', '#a8a8a8', '#868686'];
    box(3, 14, 26, 17, S[1], S[0], S[2]); for (let r = 0; r < 4; r++) { R(3, 17 + r * 4, 26, 1, S[2]); for (let k = 0; k < 6; k++) R(4 + ((k * 5 + (r % 2) * 2) % 24), 18 + r * 4, 1, 3, S[2]); }
    for (let k = 3; k < 29; k += 5) { R(k - 0, 11, 3, 3, OL); R(k, 12, 3, 2, S[1]); R(k, 12, 3, 1, S[0]); }                    // créneaux de la muraille
    for (const tx of [0, 24]) { box(tx, 6, 8, 25, S[0], '#e8e8e8', S[2]); for (let r = 0; r < 4; r++) R(tx, 11 + r * 5, 8, 1, S[2]); for (let k = 0; k < 8; k += 3) { R(tx + k, 3, 2, 3, OL); R(tx + k, 4, 2, 2, S[0]); } R(tx + 3, 14, 2, 4, '#222'); R(tx + 3, 23, 2, 4, '#222'); R(tx - 1, 5, 10, 1, OL); R(tx, 6, 8, 1, S[2]); }
    box(11, 4, 10, 16, S[0], '#e8e8e8', S[2]); for (let k = 11; k < 21; k += 3) { R(k, 1, 2, 3, OL); R(k, 2, 2, 2, S[0]); } R(14, 9, 4, 5, '#222'); R(13, 8, 6, 1, S[2]);   // donjon central
    R(15, -4, 1, 8, OL); R(16, -4, 7, 4, col); R(16, -4, 7, 1, 'rgba(255,255,255,.45)'); R(16, -1, 7, 1, 'rgba(0,0,0,.3)');                              // bannière
    R(11, 20, 10, 11, OL); R(12, 21, 8, 10, '#3a2514'); R(12, 19, 8, 2, S[2]); for (let k = 13; k < 20; k += 2) R(k, 21, 1, 10, '#6a6a6a'); for (let k = 23; k < 31; k += 3) R(12, k, 8, 1, '#6a6a6a');   // porte à herse
    R(6, 20, 3, 4, '#222'); R(23, 20, 3, 4, '#222'); R(8, 26, 3, 1, gold[1]); R(21, 26, 3, 1, gold[1]);
    return hpBar(ctx, b, x, y, T);
  }
  if (b.cat === 'fport') {        // cabane de pêche en bois au bord de l'eau
    box(0, 7, 16, 6, wood[1], wood[0], wood[2]); for (let i = 3; i < 16; i += 4) R(i, 7, 1, 6, dark);
    R(1, 13, 2, 3, dark); R(7, 13, 2, 3, dark); R(13, 13, 2, 3, dark);
    if (b.cat === 'mport') { R(7, 0, 1, 8, OL); R(8, 1, 6, 4, col); R(8, 1, 6, 1, 'rgba(255,255,255,.4)'); R(8, 4, 6, 1, 'rgba(0,0,0,.3)'); R(5, 5, 2, 2, '#ddd'); R(2, 4, 3, 3, stone[1]); R(2, 4, 3, 1, stone[0]); }
    else { box(2, 2, 6, 5, '#e8e0c8', '#fff', '#b8ad8c'); R(3, 3, 2, 2, '#8cf'); R(9, 3, 5, 1, '#cde'); R(9, 5, 5, 1, '#cde'); R(10, 3, 1, 3, '#cde'); R(12, 3, 1, 3, '#cde'); R(10, 9, 3, 1, '#fa6'); R(11, 10, 2, 1, '#fa6'); }
    return hpBar(ctx, b, x, y, T);
  }
  if (b.type === 'base') {      // château 4x4 : donjon central, deux grandes tours, remparts, porte à herse, bannières du pays
    const S = ['#d2d2d2', '#adadad', '#878787'], bricks = (a, c, w, h) => { for (let r = 0; r < h; r += 4) { R(a, c + r, w, 1, S[2]); for (let k = 0; k < w; k += 6) R(a + ((k + (r / 4 % 2) * 3) % w), c + r + 1, 1, 3, S[2]); } };
    R(2, 58, 60, 6, 'rgba(0,0,0,.22)');
    box(6, 32, 52, 29, S[1], S[0], S[2]); bricks(6, 34, 52, 27);
    for (let k = 6; k < 58; k += 8) { R(k, 28, 5, 4, OL); R(k + 1, 29, 4, 3, S[1]); R(k + 1, 29, 4, 1, S[0]); }
    for (const tx of [0, 50]) { box(tx, 16, 14, 45, S[0], '#eee', S[2]); bricks(tx, 20, 14, 41); for (let k = 0; k < 14; k += 5) { R(tx + k, 11, 4, 5, OL); R(tx + k + 1, 12, 3, 4, S[0]); R(tx + k + 1, 12, 3, 1, '#fff'); } R(tx + 5, 26, 4, 7, '#222'); R(tx + 5, 41, 4, 7, '#222'); R(tx - 1, 15, 16, 2, OL); R(tx, 16, 14, 1, S[2]); }
    box(22, 3, 20, 58, S[0], '#f2f2f2', S[2]); bricks(22, 7, 20, 54); for (let k = 22; k < 42; k += 6) { R(k, 0, 4, 4, OL); R(k + 1, 1, 3, 3, S[0]); R(k + 1, 1, 3, 1, '#fff'); }
    for (let k = 0; k < 3; k++) { R(26 + k * 5, 11, 3, 7, OL); R(27 + k * 5, 12, 2, 5, '#ffe9a0'); R(27 + k * 5, 14, 2, 1, dark); } R(24, 22, 16, 2, gold[1]);
    R(31, -10, 2, 12, OL); R(33, -10, 12, 6, col); R(33, -10, 12, 2, 'rgba(255,255,255,.45)'); R(33, -6, 12, 2, 'rgba(0,0,0,.3)'); R(45, -10, 1, 6, col);
    for (const fx of [6, 56]) { R(fx, 5, 1, 9, OL); R(fx + 1, 5, 5, 4, col); R(fx + 1, 5, 5, 1, 'rgba(255,255,255,.4)'); }
    R(26, 38, 12, 23, OL); R(27, 39, 10, 22, '#3a2514'); R(27, 36, 10, 3, S[2]); R(28, 37, 8, 1, S[1]); for (let k = 28; k < 37; k += 3) R(k, 39, 1, 22, '#6a6a6a'); for (let k = 43; k < 61; k += 6) R(27, k, 10, 1, '#6a6a6a');
    R(24, 36, 2, 5, gold[1]); R(38, 36, 2, 5, gold[1]); R(22, 61, 20, 2, S[2]);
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
    if ((b.h || 1) >= 2) {      // grande maison qui remplit TOUTE l'emprise (toit en haut, murs, fenêtres, porte en bas) : pas de jardin
      const rr = Math.round(HH * 0.5), wt = rr + 1, floors = HH >= 48 ? 2 : 1, wh = HH - wt - 1, R_ = R;
      box(1, wt, W - 2, wh, wallC, 'rgba(255,255,255,.3)', wallS);
      if (t <= 2) for (let i = 5; i < W - 2; i += 4) R(i, wt, 1, wh, wallS);
      else { R(1, wt, 1, wh, dark); R(W - 2, wt, 1, wh, dark); R(1, wt + (wh >> 1), W - 2, 1, dark); for (let i = 9; i < W - 4; i += 12) R(i, wt, 1, wh, dark); }
      for (let r = 0; r < rr; r++) { const wd = Math.round((W + 2) * (r + 2) / (rr + 1) / 2) * 2, a = (W - wd) / 2, cy = 1 + r; R(a - 1, cy, wd + 2, 1, OL); R(a, cy, wd, 1, r % 3 === 2 ? roofC[2] : r % 2 ? roofC[1] : roofC[0]); R(a + wd - 2, cy, 2, 1, roofC[2]); }
      R(0, wt - 1, W, 1, OL); R(1, wt, W - 2, 1, roofC[2]);
      const left = W >= 48 ? [4, 14] : [4], win = (wx, wy) => { R(wx - 1, wy - 1, 6, 6, OL); R(wx, wy, 4, 4, '#ffe9a0'); R(wx + 1, wy, 1, 4, dark); R(wx, wy + 1, 4, 1, dark); R(wx - 1, wy, 1, 4, roofC[2]); R(wx + 4, wy, 1, 4, roofC[2]); };
      for (let f = 0; f < floors; f++) { const wy = wt + 2 + f * 10; if (f === 1) { R(1, wt + 8, W - 2, 1, gold[1]); } for (const a of left) { win(a, wy); win(W - a - 4, wy); } if (f === floors - 1 && floors === 2) win(W / 2 - 2, wy); }
      const dx = W / 2 - 3; R(dx - 1, HH - 12, 8, 12, OL); R(dx, HH - 11, 6, 11, t >= 3 ? '#4a2f15' : dark); R(dx + 1, HH - 12, 4, 1, OL); R(dx + 1, HH - 10, 1, 9, 'rgba(255,255,255,.15)'); R(dx + 4, HH - 6, 1, 1, gold[1]); R(dx - 2, HH - 1, 10, 1, stone[1]);
      R(W - 10, 3, 4, 9, OL); R(W - 9, 4, 2, 8, '#8a8a8a'); R(W - 9, 1, 2, 1, 'rgba(230,230,230,.6)');
      if (t === 5) { R(W / 2 - 1, 0, 2, 4, gold[0]); R(W / 2 - 1, -1, 4, 2, col); R(1, HH - 2, W - 2, 1, gold[1]); }
      R(0, HH - 1, W, 1, col); return hpBar(ctx, b, x, y, T);
    }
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
    const n = b.w || 1, midK = (n - 1) >> 1, rows = b.h || 1, ex = 16 * (rows - 1);      // plusieurs étages : le bâtiment remplit toute l'emprise
    for (let k = 0; k < n; k++) {
      R = (a, c, w, h, f) => R0(a + 16 * k, c, w, h, f); box = (a, c, w, h, f, hl, sh) => box0(a + 16 * k, c, w, h, f, hl, sh);
      if (b.cat === 'fact') {      // atelier : toit en dents de scie, cheminées qui fument, engrenage
        const body = t < 3 ? wood[0] : t === 3 ? '#9a9aab' : t === 4 ? '#7d8396' : '#5e6a85';
        box(1, 6, 14, 9 + ex, body, 'rgba(255,255,255,.3)', 'rgba(0,0,0,.25)'); for (let i = 0; i < 3; i++) { R(1 + i * 5, 3, 5, 4, OL); R(1 + i * 5 + 1, 4, 4, 3, i % 2 ? dark : '#6a4a2a'); R(1 + i * 5 + 1, 4, 4, 1, 'rgba(255,255,255,.25)'); }
        const ch = Math.min(3, Math.ceil(t / 2)); for (let i = 0; i < ch; i++) { R(2 + i * 5, 0, 3, 5, OL); R(3 + i * 5, 1, 1, 4, '#8a8a8a'); R(4 + i * 5, 1, 1, 4, '#666'); R(3 + i * 5, -1, 2, 1, 'rgba(230,230,230,.65)'); }
        R(6, 9 + ex, 4, 5, OL); R(7, 10 + ex, 2, 4, '#3a2514'); R(6, 8, 4, 4, OL); R(7, 9, 2, 2, gold[1]); R(7, 8, 2, 1, gold[1]); R(6, 9, 1, 2, gold[1]); R(9, 9, 1, 2, gold[1]);      // engrenage en haut, grande porte en bas
        for (let f = 0; f <= rows - 1; f++) { const wy = f === rows - 1 ? 9 + ex : 9 + 16 * f + 4; if (f < rows - 1) { R(2, wy, 3, 3, '#ffe9a0'); R(11, wy, 3, 3, '#ffe9a0'); R(7, wy, 2, 3, '#ffe9a0'); } else { R(2, wy, 3, 3, '#ffe9a0'); R(11, wy, 3, 3, '#ffe9a0'); } }
        if (t >= 4) R(1, 13 + ex, 14, 1, gold[1]);
      } else {      // caserne : salle en bois/pierre, drapeau du pays au milieu, bouclier et épées
        const c = ['#a0692f', '#b87333', '#9a9aab', '#4a6fa5', '#7a2f8a'][t - 1];
        box(1, 5, 14, 10 + ex, c, 'rgba(255,255,255,.3)', 'rgba(0,0,0,.28)'); R(0, 3, 16, 3, OL); R(1, 4, 14, 2, dark); R(1, 4, 14, 1, 'rgba(255,255,255,.2)');
        if (k === midK) { R(6, 9 + ex, 4, 6, OL); R(7, 10 + ex, 2, 5, '#3a2514'); R(8, 0, 1, 5, OL); R(9, 0, 5, 3, col); R(9, 0, 5, 1, 'rgba(255,255,255,.4)'); }
        else { R(6, 8 + ex, 4, 4, OL); R(7, 9 + ex, 2, 2, '#ffe9a0'); }
        for (let f = 0; f < rows - 1; f++) { R(6, 8 + 16 * f, 4, 4, OL); R(7, 9 + 16 * f, 2, 2, '#ffe9a0'); R(2, 9 + 16 * f, 3, 3, '#ffe9a0'); R(11, 9 + 16 * f, 3, 3, '#ffe9a0'); }
        R(2, 8 + ex, 3, 3, '#ddd'); R(3, 8 + ex, 1, 3, '#c33'); R(11, 7 + ex, 1, 5, '#e8eef7'); R(10, 9 + ex, 3, 1, gold[1]); R(12, 7 + ex, 1, 5, '#cdd6e2');
        for (let i = 0; i < t; i++) R(2 + i * 2, 13 + ex, 1, 1, gold[1]);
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
  const sk = snowK(); ctx.drawImage(groundC, 0, 0); const sa = snowDraw(ctx, sk); ctx.drawImage(terrC, 0, 0); if (typeof drawTown === 'function') drawTown(ctx);
  const p0 = G.players[0];
  if (p0 && p0.alive && G.time - (p0.hitT || -99) < 2.5 && ((G.time * 5) | 0) % 2 === 0) {      // le joueur est attaqué : bordure rouge clignotante
    const bw = Math.max(2, Math.round(T / 5)) + 1; ctx.fillStyle = 'rgba(255,30,30,.95)';
    for (const [x, y, L, R, U, D] of G.b0) { const X = x * T, Y = y * T; if (L) ctx.fillRect(X, Y, bw, T); if (R) ctx.fillRect(X + T - bw, Y, bw, T); if (U) ctx.fillRect(X, Y, T, bw); if (D) ctx.fillRect(X, Y + T - bw, T, bw); }
  }
  for (const p of G.pops) { ctx.fillStyle = 'rgba(255,255,255,' + Math.min(0.8, p.t * 1.6) + ')'; ctx.fillRect(p.x * T, p.y * T, T, T); }   // petite lueur sur chaque case conquise
  G.blds.forEach(b => { if (b.cat === 'mport' || b.cat === 'fport') drawPier(ctx, b); });      // passerelle en bois sur l'eau, sous les bâtiments et les bateaux
  G.blds.forEach(b => { const sid = skinOf(b); if (sid) drawSkinned(ctx, b, G.players[b.owner].color, sid); else drawBuilding(ctx, b, G.players[b.owner].color); if (sa > 0) { ctx.globalAlpha = sa; ctx.drawImage(bldCap(b), (b.x - 1) * T, (b.y - 1) * T); ctx.globalAlpha = 1; } if (XMAS)  xmasDeco(ctx, b); });
  { const cvk = (typeof canvas !== 'undefined' && canvas.width) ? canvas.getBoundingClientRect().width / canvas.width : 1; BOAT_S = Math.min(4, Math.max(1, 26 / (4 * T * (cvk || 1)))); }      // dézoomé (carte du monde) : les bateaux gardent une taille lisible
  G.boats.forEach(b => drawBoat(ctx, b)); BOAT_S = 1;
  drawLabels(ctx);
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

let BOAT_S = 1;
function drawBoat(ctx, b) {
  const T = CFG.T, war = b.kind === 'war', L = war ? 4 : b.spec.w, Hh = war ? 1 : b.spec.h, col = G.players[b.owner].color;
  let ox = 0, oy = 0;
  if (b.ph === 'idle' && b.port && b.port._pier && b.port._pier.cells.length) {      // à quai : le bateau est amarré le long de la passerelle (pas dessus)
    const vert = b.port._pier.vert, tryS = vert ? [[3, 0], [-3, 0], [2, 0], [-2, 0]] : [[0, 1], [0, -1]];      // passerelle verticale : le bateau (4 de long) se met à côté ; horizontale : une rangée plus bas
    for (const [dx, dy] of tryS) { const cx = Math.round(b.x) + dx, cy = Math.round(b.y) + dy; if (GameMap.inb(cx, cy) && GameMap.tiles[cy][cx].t === 1 && (!vert || (GameMap.tiles[cy][cx + Math.sign(dx)] || {}).t === 1)) { ox = dx; oy = dy; break; } }
  }
  ctx.save(); ctx.translate((b.x + ox + 0.5) * T, (b.y + oy + 0.5) * T); ctx.scale((b.dir || 1) * BOAT_S, BOAT_S);
  const w = L * T, p = (pts, f) => { ctx.fillStyle = f; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x * T, y * T) : ctx.moveTo(x * T, y * T)); ctx.closePath(); ctx.fill(); };
  const h = L / 2;
  ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(-w / 2, 0.45 * T, w, 0.12 * T);                 // écume
  if (war) {
    drawWarShip(ctx, T, col, b.lvl || 0);
    if (b.cargo && b.cargo.length) { ctx.fillStyle = '#fff'; ctx.font = 'bold ' + Math.max(8, T * 0.7) + 'px system-ui'; ctx.textAlign = 'center'; ctx.scale(b.dir || 1, 1); ctx.fillText(b.cargo.length, 0, -0.4 * T); }
  } else {
    drawFishShip(ctx, T, col, b.lvl || 0, L, b.ph === 'fish');
  }
  ctx.restore();
  if (G.selBoat === b) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.strokeRect((b.x - 1.5) * T, (b.y - 1) * T, 5 * T, 2.2 * T); }
}

function drawPier(ctx, port) {      // chemin de 3 planches de bois qui avance sur l'eau depuis le port (décor)
  if (!port._pier) {
    const d = dockOf(port), cells = [];
    if (d) { const dx = d[2], dy = d[3]; for (let k = 0; k < 3; k++) { const x = d[0] + dx * k, y = d[1] + dy * k; if (GameMap.inb(x, y) && GameMap.tiles[y][x].t === 1) cells.push([x, y]); else break; } port._pier = { cells, vert: dx === 0 }; }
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

function drawWarShip(ctx, T, col, lv) {      // navires médiévaux en pixel art : voilier, caravelle (voiles latines), galion (voiles carrées à croix rouge, château arrière)
  const u = T / 6, P = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x * u, y * u, w * u, h * u); };
  const OL = '#2b1a0d', hull = [['#8a5a2b', '#6b4220', '#4a2f15'], ['#9a5a30', '#7a3a2a', '#4f2418'], ['#7a5030', '#5a3a22', '#3a2514'], ['#58585f', '#44444c', '#2c2c32'], ['#6a2a6a', '#4f1f4f', '#331433']][lv];
  const cream = '#f4f1e6', creamS = '#d6d0bd', red = '#c1121f', gold = '#ffd34d';
  const flag = (x, y, w = 3) => { P(x, y, 1, 3, OL); P(x + 1, y, w, 2, col); P(x + 1, y, w, 1, 'rgba(255,255,255,.4)'); };
  const sq = (cx, top, w, h) => {      // voile carrée avec croix rouge de chevalier
    P(cx - w / 2 - 1, top - 1, w + 2, h + 2, OL); P(cx - w / 2, top, w, h, cream); P(cx - w / 2, top + h - 1, w, 1, creamS);
    P(cx - 0.5, top, 1, h, red); P(cx - w / 2, top + (h >> 1), w, 1, red); P(cx - w / 2 - 1, top - 1, w + 2, 1, '#8a8a8a');
  };
  const lat = (mx, top, len, dirx) => {      // voile latine triangulaire
    for (let i = 0; i < len; i++) { const w = Math.max(1, Math.round((len - i) * 0.7)); P(dirx > 0 ? mx + 1 : mx - w, top + i, w, 1, i % 3 === 2 ? creamS : cream); }
    P(dirx > 0 ? mx : mx - 1, top - 1, 1, len + 1, OL);
  };
  const lat2 = (mx, top, len, back) => {      // voile latine : triangle accroché au mât, grand vers l'avant (ou vers l'arrière)
    for (let k = 0; k < len; k++) { const w = Math.max(1, Math.round((k + 1) * 0.95)); P(back ? mx - w : mx + 1, top + k, w, 1, k % 3 === 2 ? creamS : cream); }
    P(back ? mx - len : mx + 1, top + len, len, 1, OL); P(mx, top - 1, 1, 1, OL);
  };
  const mast = (x, top, bot) => { P(x - 0.5, top, 1, bot - top, OL); P(x - 0.5, top, 0.5, bot - top, '#7a5230'); };
  // écume
  P(-12, 3, 24, 1, 'rgba(255,255,255,.4)'); P(-9, 4, 14, 1, 'rgba(255,255,255,.22)');
  // coque
  P(-11, -1, 23, 5, OL); P(-10, 0, 21, 3, hull[0]); P(-9, 3, 18, 1, hull[1]); P(-10, 0, 21, 1, hull[0]); P(-8, 3, 16, 1, hull[2]);
  P(-10, 1, 21, 1, hull[1]); for (let k = -8; k < 10; k += 4) P(k, 0, 1, 3, hull[2]);                   // planches
  P(10, -2, 2, 1, OL); P(10, -1, 2, 1, hull[0]); P(11, -3, 1, 1, OL);                                      // étrave relevée
  if (lv >= 1) { P(-12, -3, 3, 3, OL); P(-11, -2, 3, 2, hull[0]); P(-11, -2, 3, 1, hull[1]); }              // poupe relevée
  if (lv >= 2) { P(-12, -5, 6, 5, OL); P(-11, -4, 5, 4, hull[0]); P(-11, -4, 5, 1, gold); P(-10, -2, 2, 2, '#ffe9a0'); P(-8, -2, 1, 1, '#ffe9a0'); P(-12, -6, 6, 1, OL); P(-11, -6, 5, 1, gold); P(10, -3, 5, 1, OL); P(10, -2, 4, 1, hull[1]); }
  if (lv >= 2) { P(-9, 0, 18, 1, gold); for (let k = -6; k < 8; k += 4) P(k, 1, 2, 1, OL); }               // dorure et sabords de canon
  if (lv >= 4) { P(-9, 0, 18, 1, gold); P(-9, 2, 18, 1, gold); }
  if (lv === 0) { mast(1, -11, -1); sq(1, -10, 7, 6); P(-2, -7, 7, 1, col); P(7, -4, 4, 1, OL); P(7, -4, 3, 3, '#ddd'); flag(1, -14, 3); }
  else if (lv === 1) { mast(-3, -9, -1); mast(4, -11, -1); lat2(-3, -9, 7); lat2(4, -11, 8); flag(4, -15, 3); flag(-3, -12, 2); P(11, -3, 3, 1, OL); P(11, -3, 2, 1, '#ddd'); }
  else { mast(-7, -9, -1); mast(0, -13, -1); mast(7, -10, -1); lat2(-7, -9, 6, true); sq(0, -9, 8, 5); sq(0, -14, 6, 4); sq(7, -8, 5, 4);
    if (lv >= 3) sq(7, -12, 4, 3); if (lv >= 4) { sq(-7, -13, 4, 3); } P(11, -4, 4, 1, OL); P(12, -5, 3, 2, cream); P(12, -5, 3, 1, red);
    flag(0, -17, 4); flag(7, -13 - (lv >= 3 ? 3 : 0), 3); flag(-7, -12, 3);
    if (lv >= 4) for (let k = -10; k < 10; k += 5) P(k, -1, 1, 1, gold); }
}

function drawFishShip(ctx, T, col, lv, L, fishing) {      // bateaux de pêche médiévaux (même style que les navires de guerre, plus petits) : barque, chalutier, grand chalutier
  const u = T / 6, h = L * 3, P = (x, y, w, hh, c) => { ctx.fillStyle = c; ctx.fillRect(x * u, y * u, w * u, hh * u); };
  const OL = '#2b1a0d', hull = [['#b9803f', '#8a5a2b', '#5a3818'], ['#8a5a2b', '#6b4220', '#4a2f15'], ['#3f6f7a', '#2f5560', '#1f3a42']][lv], cream = '#f4f1e6', creamS = '#d6d0bd';
  const mast = (x, top) => { P(x - 0.5, top, 1, -top, OL); P(x - 0.5, top, 0.5, -top, '#7a5230'); };
  const sq = (cx, top, w, hh) => { P(cx - w / 2 - 1, top - 1, w + 2, hh + 2, OL); P(cx - w / 2, top, w, hh, cream); P(cx - w / 2, top + hh - 1, w, 1, creamS); P(cx - w / 2, top + 1, w, 1, col); };
  const fish = (x, y) => { P(x, y, 2, 1, '#9fd6ff'); P(x + 2, y, 1, 1, '#6ab0e8'); };
  P(-h, 3, L * 6, 1, 'rgba(255,255,255,.4)');
  P(-h - 1, -1, L * 6 + 2, 4, OL); P(-h, 0, L * 6, 2, hull[0]); P(-h + 1, 2, L * 6 - 2, 1, hull[1]); P(-h + 2, 3, L * 6 - 4, 1, hull[2]);
  for (let k = -h + 3; k < h - 2; k += 4) P(k, 0, 1, 3, hull[2]);                                           // planches
  P(h - 1, -2, 2, 1, OL); P(h - 1, -1, 2, 1, hull[0]); P(-h - 1, -2, 2, 2, OL); P(-h, -1, 1, 1, hull[1]);     // étrave et poupe relevées
  P(-h + 2, -2, 3, 2, OL); P(-h + 3, -1, 1, 1, '#c9a227'); P(-h + 2, -2, 3, 1, '#7a5230');                     // tonneau
  if (lv === 0) { mast(0, -8); P(-1, -8, 5, 5, OL); P(0, -7, 3, 3, cream); P(0, -6, 3, 1, col); P(-4, -2, 4, 1, '#7a8a5a'); P(-3, -3, 2, 1, '#7a8a5a'); P(h - 2, -5, 1, 4, OL); P(h - 3, -6, 3, 1, OL); }   // petite voile, filet roulé, canne
  else if (lv === 1) { mast(0, -10); sq(0, -9, 6, 4); P(-5, -3, 5, 2, '#7a8a5a'); P(-4, -3, 1, 1, OL); P(-1, -3, 1, 1, OL); P(-h + 6, -2, 3, 2, OL); P(-h + 7, -1, 1, 1, '#c9a227'); P(1, -12, 1, 2, OL); P(2, -12, 3, 2, col); }
  else { mast(-4, -9); mast(4, -12); sq(-4, -8, 5, 3); sq(4, -11, 7, 4); P(2, -16, 5, 2, OL); P(3, -15, 3, 1, '#7a5230'); P(4, -19, 1, 3, OL); P(5, -19, 4, 2, col); P(-9, -3, 6, 2, '#7a8a5a'); for (let k = -9; k < -3; k += 2) P(k, -3, 1, 1, OL); fish(-h + 8, -3); P(h - 5, -4, 1, 4, OL); }
  if (fishing) { P(-3, 4, 1, 3, 'rgba(120,80,40,.9)'); P(-3, 7, 8, 1, 'rgba(255,255,255,.55)'); P(-1, 6, 5, 1, 'rgba(255,255,255,.35)'); fish(0, 8); fish(3, 9); }      // filet dans l'eau avec des poissons
}

let tcT = 0, tcA = [];
function drawLabels(ctx) {      // nom du pays + nombre de soldats, façon OpenFront
  if (!G.lab) return;
  if (G.time - tcT > 0.4 || tcT > G.time) { tcT = G.time; tcA = G.players.map(() => 0); for (const u of G.units) if (u.type === 'soldier') tcA[u.owner]++; }
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.globalAlpha = 0.85;
  G.lab.forEach((l, i) => {
    if (!l || !G.players[i] || !G.players[i].alive) return;
    const p = G.players[i], px = l.px;
    ctx.font = 'bold ' + px + 'px system-ui, sans-serif'; ctx.lineWidth = px / 4.5; ctx.strokeStyle = p.dark; ctx.strokeText(p.name, l.cx, l.cy - px * 0.55); ctx.fillStyle = '#fff'; ctx.fillText(p.name, l.cx, l.cy - px * 0.55);
    if (i !== 0 && allied(0, i)) {      // alliance : 🤝 sur fond vert à la fin du nom
      const tw = ctx.measureText(p.name).width, s = px * 1.1, bx = l.cx + tw / 2 + px * 0.25, by = l.cy - px * 0.55 - s / 2;
      ctx.save(); ctx.globalAlpha = 1; ctx.fillStyle = '#1f9d3a'; ctx.strokeStyle = '#0b4a1a'; ctx.lineWidth = px / 10; ctx.beginPath(); ctx.roundRect(bx, by, s * 1.25, s, s * 0.25); ctx.fill(); ctx.stroke();
      ctx.textAlign = 'center'; ctx.font = (s * 0.75) + 'px system-ui, sans-serif'; ctx.fillStyle = '#fff'; ctx.fillText('🤝', bx + s * 0.625, by + s * 0.55); ctx.restore();
    }
    const f2 = px * 0.82; ctx.font = 'bold ' + f2 + 'px system-ui, sans-serif'; ctx.lineWidth = f2 / 4.5; const t = '⚔ ' + (tcA[i] || 0); ctx.strokeText(t, l.cx, l.cy + px * 0.5); ctx.fillStyle = '#ffe9a0'; ctx.fillText(t, l.cx, l.cy + px * 0.5);
  });
  ctx.restore();
}
