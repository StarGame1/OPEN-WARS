// Personnages en pixel art 8x8, garçons et filles (c=casque, b=corps couleur du joueur, s=peau, g=lame, y=garde dorée, l=jambes, h=chapeau, w=vêtement, p=cheveux)
const SPR = {
  soldier:    ['.cccccg.','ccccccg.','.sssssg.','.bbbbbg.','sbbbbbyy','.bbbbbb.','..l..l..','..l..l..'],
  soldier_f:  ['.cccccg.','cpcccpg.','.pssspg.','.bbbbbg.','sbbbbbyy','.bbbbbb.','bbbbbbbb','..l..l..'],
  civilian:   ['..hhhh..','..ssss..','..ssss..','.wwwwww.','swwwwwws','.wwwwww.','..l..l..','..l..l..'],
  civilian_f: ['..pppp..','.pssssp.','.pssssp.','.wwwwww.','swwwwwws','.wwwwww.','wwwwwwww','..l..l..']
};
const KCOL = ['#b08d57', '#cd7f32', '#9aa0a8', '#ffd34d', '#ffffff'];   // casque : Noob, Apprenti, Soldat, Pro, Général
const spriteCache = {};
function drawUnit(ctx, u, color) {      // chaque sprite est dessiné une seule fois puis copié (indispensable avec des milliers d'unités)
  const name = (u.type === 'soldier' ? 'soldier' : 'civilian') + (u.f ? '_f' : ''), key = name + color + CFG.T + (u.type === 'soldier' ? u.kind : u.role);
  let c = spriteCache[key];
  if (!c) {
    c = spriteCache[key] = document.createElement('canvas'); c.width = c.height = Math.ceil(CFG.T);
    const g = c.getContext('2d'), ps = CFG.T / 8;
    const pal = { c: u.type === 'soldier' ? KCOL[u.kind] : '#8a8a8a', b: color, s: '#f1c27d', g: '#f4f8ff', y: '#d4a017', l: '#2b2b2b', h: '#8b5a2b', w: '#e8e0c8', p: '#8a4b1a' };
    if (u.role === 'farmer') { pal.h = '#e6c75a'; pal.w = '#8aa83a'; }
    if (u.role === 'doctor') { pal.h = '#ee3333'; pal.w = '#ffffff'; }
    SPR[name].forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '.') return; g.fillStyle = pal[ch]; g.fillRect(i * ps, j * ps, ps + 0.4, ps + 0.4); }));
    if (u.type === 'soldier' && u.kind === 4) { g.fillStyle = '#d11'; g.fillRect(0, 2 * ps, ps, 4 * ps); g.fillRect(2 * ps, 0, 4 * ps, ps); }   // cape et plumet rouges du Général
  }
  ctx.drawImage(c, u.x * CFG.T, u.y * CFG.T);
}
