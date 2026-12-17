let G_SKINPREV = null;
// Personnages en pixel art 8x8, garçons et filles (c=casque, b=corps couleur du joueur, s=peau, g=lame, y=garde dorée, l=jambes, h=chapeau, w=vêtement, p=cheveux)
const SPR = {
  soldier:    ['.cccccg.','ccccccg.','.sssssg.','.bbbbbg.','sbbbbbyy','.bbbbbb.','..l..l..','..l..l..'],
  soldier_f:  ['.cccccg.','cpcccpg.','.pssspg.','.bbbbbg.','sbbbbbyy','.bbbbbb.','bbbbbbbb','..l..l..'],
  civilian:   ['..hhhh..','..ssss..','..ssss..','.wwwwww.','swwwwwws','.wwwwww.','..l..l..','..l..l..'],
  civilian_f: ['..pppp..','.pssssp.','.pssssp.','.wwwwww.','swwwwwws','.wwwwww.','wwwwwwww','..l..l..']
};
const KCOL = ['#b08d57', '#cd7f32', '#9aa0a8', '#ffd34d', '#ffffff'];   // casque : Noob, Apprenti, Soldat, Pro, Général
const spriteCache = {};
// Skins de Noël : personnages plus grands (10x11) et plus détaillés
const SKSPR = {
  santa: ['..rrrr..w.', '.rrrrrrww.', '.wwwwwww.g', '.wssssswg.', '.wsesesw.g', 'bwwwwwwwwg', 'brrrrrrrby', '.rkkykkrs.', '.rrrrrrr..', '.rrw..wrr.', '.kk....kk.'],
  elf:   ['....y.....', '...ggg....', '..ggggg...', '.bbbbbbb..', 'sssssssss.', '..sksks...', '..gRRRg...', 'sgggggggs.', '.gkykkg...', '..rw..rw..', '.ky....yk.']
};
const SKPAL = { r: '#d11f1f', R: '#d11f1f', w: '#ffffff', s: '#f1c27d', e: '#2a1a10', k: '#1a1a1a', y: '#ffd34d', g: '#cfd6e0', n: '#6a4220' };
function skinUnit(ctx, u, color, which) {
  const T = CFG.T, ps = T / 8, key = 'sk' + which + color + T + (u.kind || 0), grid = SKSPR[which];
  let c = spriteCache[key];
  if (!c) {
    c = spriteCache[key] = document.createElement('canvas'); c.width = Math.ceil(10 * ps); c.height = Math.ceil(11 * ps);
    const g = c.getContext('2d'), pal = { ...SKPAL, b: color };
    if (which === 'santa') { pal.y = ['#b08d57', '#cd7f32', '#9aa0a8', '#ffd34d', '#ffffff'][u.kind || 0]; }
    else { pal.g = '#1f9d3a'; pal.R = '#d11f1f'; pal.r = '#d11f1f'; pal.w = '#ffffff'; }
    grid.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '.') return; g.fillStyle = pal[ch] || '#f0f'; g.fillRect(i * ps, j * ps, ps + 0.4, ps + 0.4); }));
    g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(2 * ps, 10.6 * ps, 6 * ps, 0.4 * ps);
  }
  ctx.drawImage(c, u.x * T - ps, u.y * T - 3 * ps);
}
function drawUnit(ctx, u, color) {      // chaque sprite est dessiné une seule fois puis copié (indispensable avec des milliers d'unités)
  const hat = G_SKINPREV ? (u.type === 'soldier' ? (G_SKINPREV === 'santa' ? 'santa' : '') : (G_SKINPREV === 'elf' ? 'elf' : '')) : (u.type === 'soldier' ? (pskin(u.owner, 'santa') ? 'santa' : '') : (pskin(u.owner, 'elf') ? 'elf' : ''));
  const name = (u.type === 'soldier' ? 'soldier' : 'civilian') + (u.f ? '_f' : ''), key = name + color + CFG.T + (u.type === 'soldier' ? u.kind : u.role) + hat;
  if (hat) return skinUnit(ctx, u, color, hat);
  let c = spriteCache[key];
  if (!c) {
    c = spriteCache[key] = document.createElement('canvas'); c.width = Math.ceil(CFG.T * (u.role === 'farmer' ? 1.25 : 1)); c.height = Math.ceil(CFG.T);
    const g = c.getContext('2d'), ps = CFG.T / 8;
    const pal = { c: u.type === 'soldier' ? KCOL[u.kind] : '#8a8a8a', b: color, s: '#f1c27d', g: '#f4f8ff', y: '#d4a017', l: '#2b2b2b', h: '#8b5a2b', w: '#e8e0c8', p: '#8a4b1a' };
    if (u.role === 'farmer') { pal.h = '#e6c75a'; pal.w = '#8aa83a'; }
    if (u.role === 'doctor') { pal.h = '#ee3333'; pal.w = '#ffffff'; }
    SPR[name].forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '.') return; g.fillStyle = pal[ch]; g.fillRect(i * ps, j * ps, ps + 0.4, ps + 0.4); }));
    const px = (x, y, col) => { g.fillStyle = col; g.fillRect(x * ps, y * ps, ps + 0.4, ps + 0.4); };
    if (u.type === 'civilian' && u.role === 'farmer') {      // fourche avec du foin
      for (let y = 2; y < 8; y++) px(8, y, '#8b5a2b');
      [7, 8, 9].forEach(x => px(x, 1, '#cfd6e0')); px(7, 2, '#cfd6e0'); px(9, 2, '#cfd6e0');
      [7, 8, 9].forEach(x => px(x, 0, '#e9c64a')); px(7, 1, '#e9c64a'); px(9, 1, '#d9b23a'); px(8, 1, '#f3da72'); px(6, 1, '#d9b23a');
    }
    if (u.type === 'civilian' && u.role === 'doctor') {      // croix d'hôpital rouge sur la blouse blanche
      [[3, 3], [4, 3], [2, 4], [3, 4], [4, 4], [5, 4], [3, 5], [4, 5]].forEach(([x, y]) => px(x, y, '#e01818'));
    }
    if (u.type === 'soldier' && u.kind === 4) { g.fillStyle = '#d11'; g.fillRect(0, 2 * ps, ps, 4 * ps); g.fillRect(2 * ps, 0, 4 * ps, ps); }   // cape et plumet rouges du Général
  }
  ctx.drawImage(c, u.x * CFG.T, u.y * CFG.T);
}
