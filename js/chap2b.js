// ===== Chapitre 2 · partie B (PRIVÉ) : fermes, usines, murs, bateaux et villageois de 1914 =====
// Chargé AVANT chap2.js. chap2.js appelle window.CH2B() quand le chapitre 2 est débloqué (addCh2).
(function () {
  const OL = '#2b1a0d';
  // ---------- petit outil de dessin : coordonnées en « pixels » de 16 par case, à partir du coin du bâtiment ----------
  const painter = (g, b, X0, Y0) => {
    const T = CFG.T, u = T / 16, ox = X0 === undefined ? b.x * T : X0, oy = Y0 === undefined ? b.y * T : Y0;
    return (a, c, w, h, f) => { g.fillStyle = f; const X = Math.round(ox + a * u), Y = Math.round(oy + c * u); g.fillRect(X, Y, Math.max(1, Math.round(ox + (a + w) * u) - X), Math.max(1, Math.round(oy + (c + h) * u) - Y)); };
  };
  const smoke = (R, x, y, n) => { for (let i = 0; i < n; i++) { const s = 3 + i, c = i % 2 ? 'rgba(150,150,150,.55)' : 'rgba(190,190,190,.6)'; R(x + (i % 2 ? 1 : -1) * i, y - i * 3 - s, s, s, c); } };
  const flag = (R, x, y, col) => { R(x, y, 1, 7, '#4a3a2a'); R(x + 1, y, 5, 3, col); R(x + 1, y, 5, 1, 'rgba(255,255,255,.4)'); };

  // ===================== 🌾 FERMES 1914 =====================
  function drawFarm1914(g, b, tier, col, X0, Y0) {
    const R = painter(g, b, X0, Y0), W = 16 * (b.w || 2), H = 16 * (b.h || 2);
    const post = (x, y) => { R(x, y - 3, 1, 4, '#5a3a1e'); };
    const fence = (x0, y0, x1, y1) => { for (let x = x0; x <= x1; x += 4) { post(x, y0 + 3); post(x, y1); } R(x0, y0, x1 - x0 + 1, 1, '#9a9a9a'); R(x0, y1 - 2, x1 - x0 + 1, 1, '#9a9a9a'); };
    R(1, H - 2, W - 2, 2, 'rgba(0,0,0,.22)');
    const soil = (x, y, w, h) => { R(x, y, w, h, '#5a4129'); for (let r = 0; r < h; r += 3) R(x, y + r, w, 1, '#6b4d2f'); };
    if (tier === 1) {      // potager de guerre : choux, poireaux, clôture de piquets et de fil de fer
      R(1, 3, 30, 27, '#7a5a34'); soil(3, 6, 26, 22);
      for (let r = 0; r < 3; r++) for (let k = 0; k < 5; k++) { const x = 5 + k * 5, y = 8 + r * 6; R(x, y, 4, 3, '#2d6a2a'); R(x + 1, y - 1, 2, 4, '#4a9a3a'); R(x + 1, y, 2, 1, '#8fd06a'); }
      for (let x = 3; x < 29; x += 4) { R(x, 4, 1, 3, '#7a5230'); R(x, 28, 1, 3, '#7a5230'); }
      R(3, 5, 26, 1, '#aaa'); R(3, 29, 26, 1, '#aaa'); R(2, 14, 2, 8, '#7a5230'); R(28, 14, 2, 8, '#7a5230'); flag(R, 3, -2, col);
    } else if (tier === 2) {      // champ de blé avec coquelicots et épouvantail
      R(1, 2, 30, 28, '#6b8a3a'); for (let i = 0; i < 7; i++) { const x = 2 + i * 4; R(x, 3, 3, 26, i % 2 ? '#d9b23a' : '#e8c84a'); for (let k = 0; k < 9; k++) R(x, 4 + k * 3, 3, 1, '#f3dc72'); }
      for (const [x, y] of [[5, 22], [13, 8], [24, 24], [26, 10], [9, 14]]) { R(x, y, 2, 2, '#d62828'); R(x, y + 2, 1, 2, '#3a6a2a'); }
      R(15, 8, 2, 14, '#5a3a1e'); R(10, 12, 12, 2, '#5a3a1e'); R(13, 4, 6, 4, '#c9a15a'); R(12, 7, 8, 1, '#7a4a1d'); R(14, 5, 1, 1, OL); R(17, 5, 1, 1, OL); R(15, 14, 2, 5, '#7a2a2a'); flag(R, 27, 0, col);
    } else if (tier === 3) {      // champ labouré au cheval : sillons, cheval brun, charrue, paysan
      for (let r = 0; r < 9; r++) R(1, 2 + r * 3, 30, 3, r % 2 ? '#5a3d22' : '#7a5530'); R(1, 1, 30, 1, '#3a2a18'); R(1, 29, 30, 1, '#3a2a18');
      const hx = 9; R(hx + 2, 10, 10, 5, OL); R(hx + 3, 11, 8, 3, '#8a5a2b'); R(hx + 3, 11, 8, 1, '#a8743a'); R(hx + 10, 8, 4, 4, OL); R(hx + 11, 9, 3, 2, '#8a5a2b'); R(hx + 13, 10, 2, 1, '#2b1a0d');
      R(hx + 10, 8, 1, 2, '#2b1a0d'); for (const lx of [3, 5, 9, 11]) { R(hx + lx, 14, 1, 4, OL); R(hx + lx, 17, 1, 1, '#6b4220'); } R(hx + 1, 11, 2, 2, '#2b1a0d');
      R(hx - 6, 11, 8, 1, '#7a5230'); R(hx - 9, 10, 4, 6, OL); R(hx - 8, 11, 2, 4, '#9a9a9a'); R(hx - 6, 15, 3, 1, '#9a9a9a');
      R(hx - 14, 6, 3, 3, '#f1c27d'); R(hx - 14, 5, 3, 1, '#222'); R(hx - 15, 9, 5, 6, '#3d5a8a'); R(hx - 15, 15, 2, 2, '#222'); R(hx - 12, 15, 2, 2, '#222'); flag(R, 27, 0, col);
    } else if (tier === 4) {      // ferme à la grange : champ de betteraves + grande grange rouge + meule de foin
      R(1, 2, 28, 28, '#6b8a3a'); for (let r = 0; r < 7; r++) { R(2, 4 + r * 4, 26, 2, '#4a7a2a'); for (let k = 0; k < 8; k++) R(3 + k * 3, 3 + r * 4, 2, 2, '#9a2a4a'); }
      R(31, 2, 1, 28, '#9a9a9a'); for (let y = 4; y < 30; y += 6) R(31, y, 2, 2, '#5a3a1e');
      R(33, 14, 14, 16, OL); R(34, 16, 12, 13, '#a8322a'); for (let k = 0; k < 6; k++) R(35 + k * 2, 16, 1, 13, '#8a2820'); R(33, 12, 14, 3, OL); R(34, 8, 12, 5, '#6a2a1e'); R(36, 5, 8, 4, '#5a2418'); R(38, 2, 4, 3, '#4a1c12');
      R(37, 20, 6, 9, OL); R(38, 21, 4, 8, '#7a4a1d'); R(38, 21, 4, 1, '#e8e0c8'); R(40, 22, 1, 7, '#e8e0c8'); R(38, 24, 4, 1, '#e8e0c8'); R(39, 17, 2, 2, '#ffe9a0'); flag(R, 38, -5, col);
      R(41, 25, 5, 5, '#d9b23a'); R(42, 24, 3, 1, '#e8c84a'); R(32, 26, 3, 4, '#d9b23a');
    } else {      // grande exploitation : moulin à vent, silo, grange, meules, champs
      R(1, 2, 46, 44, '#6b8a3a'); for (let r = 0; r < 4; r++) { R(2, 30 + r * 4, 30, 2, '#4a7a2a'); for (let k = 0; k < 10; k++) R(3 + k * 3, 29 + r * 4, 2, 2, r % 2 ? '#d9b23a' : '#9a2a4a'); }
      R(32, 2, 14, 24, 'rgba(0,0,0,0)'); R(33, 14, 12, 14, OL); R(34, 16, 10, 11, '#a8322a'); R(33, 12, 12, 3, OL); R(34, 9, 10, 4, '#6a2a1e'); R(35, 6, 8, 3, '#5a2418'); R(37, 19, 4, 8, '#7a4a1d'); R(37, 19, 4, 1, '#e8e0c8');
      R(4, 8, 10, 22, OL); R(5, 9, 8, 20, '#bda980'); for (let r = 0; r < 20; r += 4) R(5, 9 + r, 8, 1, '#9a8660'); R(3, 6, 12, 3, OL); R(4, 4, 10, 3, '#8a2a20'); R(6, 2, 6, 3, '#6a1c14'); R(8, 24, 3, 5, '#5a3a1e');      // silo
      R(20, 4, 3, 19, OL); R(21, 5, 1, 17, '#bda980'); R(17, 3, 9, 3, OL); R(18, 2, 7, 3, '#5a2418'); R(21, 0, 1, 3, '#222');                                                     // moulin
      for (const [dx, dy] of [[-8, -1], [8, 1]]) { R(21 + dx / 2, 10, 1, 1, OL); } R(12, 10, 18, 1, '#e8e0c8'); R(21, 1, 1, 18, '#e8e0c8'); R(12, 9, 1, 3, '#e8e0c8'); R(30, 9, 1, 3, '#e8e0c8'); R(20, 1, 3, 1, '#e8e0c8'); R(20, 18, 3, 1, '#e8e0c8');
      R(2, 40, 6, 5, '#d9b23a'); R(3, 39, 4, 1, '#e8c84a'); R(10, 41, 5, 4, '#d9b23a'); flag(R, 24, 31, col);
      R(30, 36, 16, 1, '#9a9a9a'); for (let x = 30; x < 46; x += 4) R(x, 33, 1, 4, '#5a3a1e');
    }
  }

  // ===================== 🏭 USINES 1914 =====================
  function drawFact1914(g, b, tier, col, X0, Y0) {
    const R = painter(g, b, X0, Y0), W = 16 * (b.w || 2), H = 16 * (b.h || 2), brick = ['#9a4a32', '#b05a3c', '#7e3a28'], slate = ['#4a4f58', '#363a42', '#6a707a'];
    R(1, H - 2, W - 2, 2, 'rgba(0,0,0,.25)');
    const bricks = (x, y, w, h) => { R(x - 1, y - 1, w + 2, h + 2, OL); R(x, y, w, h, brick[0]); for (let r = 0; r < h; r += 3) { R(x, y + r, w, 1, brick[2]); for (let k = ((r / 3) % 2) * 3; k < w; k += 6) R(x + k, y + r, 1, 3, brick[2]); } R(x, y, w, 1, brick[1]); };
    const chimney = (x, y, w, h, n) => { R(x - 1, y - 1, w + 2, h + 1, OL); R(x, y, w, h, '#8a4a38'); R(x, y, 1, h, '#a8604a'); for (let r = 2; r < h; r += 4) R(x, y + r, w, 1, '#6a3626'); R(x - 1, y - 1, w + 2, 2, '#3a2a22'); smoke(R, x + w / 2 - 1, y - 2, n); };
    const win = (x, y, w, h) => { R(x - 1, y - 1, w + 2, h + 2, OL); R(x, y, w, h, '#ffcc66'); R(x + w / 2 - 0.5, y, 1, h, OL); R(x, y + h / 2, w, 1, OL); };
    const saw = (x, y, w, n) => { for (let i = 0; i < n; i++) { const a = x + i * w; R(a - 1, y - 1, w + 1, 7, OL); R(a, y, w - 1, 6, slate[0]); R(a, y, 2, 6, slate[1]); R(a + 2, y + 2, w - 5, 3, '#9ad0e8'); R(a, y, w - 1, 1, slate[2]); } };
    if (tier === 1) {      // forge de village : petit bâtiment en pierre, toit d'ardoise, cheminée, enclume
      bricks(4, 14, 24, 14); R(3, 10, 26, 2, OL); for (let r = 0; r < 5; r++) { const wd = 26 - r * 4; R(16 - wd / 2 - 1, 5 + r * 2, wd + 2, 3, OL); R(16 - wd / 2, 5 + r * 2, wd, 2, r % 2 ? slate[1] : slate[0]); }
      R(7, 18, 8, 10, OL); R(8, 19, 6, 9, '#ff8a1c'); R(9, 21, 4, 7, '#ffd34d'); R(8, 19, 6, 1, '#5a3a1e'); chimney(21, 3, 4, 10, 3); win(18, 18, 6, 5); R(3, 27, 8, 3, OL); R(4, 25, 6, 2, '#555'); R(5, 24, 4, 1, '#888'); flag(R, 25, 0, col);
    } else if (tier === 2) {      // fabrique de munitions : toit en dents de scie, une cheminée, caisses d'obus
      bricks(2, 14, 28, 14); saw(2, 8, 7, 4); chimney(24, 0, 4, 10, 3); R(3, 12, 26, 2, OL); win(5, 18, 5, 5); win(13, 18, 5, 5); R(21, 18, 7, 10, OL); R(22, 19, 5, 9, '#4a2f15'); R(22, 19, 5, 1, '#8a8a8a');
      R(0, 26, 6, 5, OL); R(1, 27, 4, 3, '#a0692f'); R(1, 27, 4, 1, '#c9a15a'); R(6, 28, 4, 3, OL); R(7, 29, 2, 2, '#c9a227'); flag(R, 0, 6, col);
    } else if (tier === 3) {      // usine d'obus : 2 cheminées, grande porte, obus en laiton empilés
      bricks(2, 12, 28, 17); saw(2, 6, 7, 4); chimney(5, -2, 4, 8, 4); chimney(23, 0, 4, 6, 3); R(2, 10, 28, 2, OL);
      win(5, 16, 4, 5); win(11, 16, 4, 5); win(17, 16, 4, 5); R(23, 17, 7, 12, OL); R(24, 18, 5, 11, '#4a4f58'); R(26, 18, 1, 11, OL); R(24, 18, 5, 1, '#8a8a8a');
      for (let k = 0; k < 4; k++) { R(2 + k * 2, 25, 2, 5, OL); R(2 + k * 2, 26, 1, 3, '#d6a23a'); R(3 + k * 2, 26, 1, 3, '#a8782a'); } R(2, 24, 3, 1, '#7a4a1d'); R(12, 28, 8, 2, '#555'); R(13, 27, 2, 1, '#555'); R(17, 27, 2, 1, '#555'); flag(R, 14, 0, col);
    } else if (tier === 4) {      // usine d'armement : longue halle, 4 dents de scie, 2 hautes cheminées, wagonnet avec canons
      bricks(2, 14, 44, 15); saw(2, 7, 11, 4); R(2, 11, 44, 3, OL); chimney(6, -4, 5, 12, 5); chimney(36, -2, 5, 10, 4);
      for (let k = 0; k < 4; k++) win(6 + k * 10, 18, 6, 5); R(38, 18, 8, 11, OL); R(39, 19, 6, 10, '#4a4f58'); R(42, 19, 1, 10, OL);
      R(0, 29, 48, 2, '#555'); for (let x = 0; x < 48; x += 4) R(x, 30, 2, 1, '#7a5a30'); R(14, 25, 14, 4, OL); R(15, 26, 12, 2, '#6a707a'); R(17, 24, 10, 1, '#555'); R(14, 27, 2, 3, OL); R(26, 27, 2, 3, OL); flag(R, 22, 0, col);
    } else {      // grande aciérie : haut fourneau rougeoyant, 3 cheminées, tuyaux, grue, rails
      R(1, 29, 46, 2, '#555'); for (let x = 1; x < 47; x += 4) R(x, 30, 2, 1, '#7a5a30');
      bricks(2, 28, 44, 17); saw(2, 22, 11, 4); R(2, 26, 44, 2, OL);
      R(15, 8, 18, 20, OL); R(16, 9, 16, 19, '#6a707a'); R(16, 9, 3, 19, '#8a909a'); for (let r = 11; r < 28; r += 5) R(16, r, 16, 1, '#4a4f58'); R(14, 6, 20, 3, OL); R(15, 4, 18, 3, '#4a4f58'); R(20, 12, 8, 8, '#ff6a1c'); R(22, 14, 4, 5, '#ffd34d'); R(20, 12, 8, 1, '#3a3a3a');
      chimney(5, 4, 5, 22, 5); chimney(38, 4, 5, 22, 5); chimney(23, -2, 3, 8, 6);
      R(10, 14, 6, 2, '#8a909a'); R(32, 14, 6, 2, '#8a909a'); R(10, 14, 6, 1, '#aab0ba'); R(9, 14, 1, 10, '#8a909a'); R(38, 14, 1, 10, '#8a909a');
      R(40, 30, 6, 4, OL); R(41, 31, 4, 2, '#555'); for (let k = 0; k < 4; k++) win(6 + k * 10, 33, 6, 5);
      R(10, 38, 8, 8, OL); R(11, 39, 6, 7, '#4a4f58'); R(24, 40, 14, 6, OL); R(25, 41, 12, 4, '#ff8a1c'); R(27, 42, 8, 2, '#ffd34d'); flag(R, 22, 36, col);
    }
  }

  // ===================== 🧱 MURS 1914 =====================
  function drawWall1914(g, b, tier) {
    const R = painter(g, b);
    if (tier === 1) {      // barbelés : piquets en fer tordus et rouleaux de fil de fer
      R(2, 14, 12, 1, 'rgba(0,0,0,.25)'); for (const x of [2, 12]) { R(x, 3, 2, 12, OL); R(x, 4, 1, 10, '#6a6a6a'); R(x - 1, 6, 4, 1, '#6a6a6a'); }
      for (let r = 0; r < 3; r++) { const y = 5 + r * 3; for (let x = 0; x < 16; x += 2) R(x, y + (x % 4 ? 1 : 0), 2, 1, '#b8b8b8'); for (let x = 1; x < 16; x += 4) { R(x, y - 1, 1, 3, '#888'); R(x - 1, y, 3, 1, '#888'); } }
    } else if (tier === 2) {      // palissade de rondins pointus
      for (let i = 0; i < 4; i++) { const lx = i * 4; R(lx, 4, 4, 11, OL); R(lx + 1, 5, 2, 10, i % 2 ? '#8a5a2b' : '#a0692f'); R(lx + 1, 5, 1, 10, 'rgba(255,255,255,.18)'); R(lx + 1, 3, 2, 2, '#a0692f'); R(lx + 1, 2, 1, 1, OL); }
      R(0, 8, 16, 1, '#3a2514'); R(0, 12, 16, 1, '#3a2514'); R(0, 14, 16, 2, 'rgba(0,0,0,.22)');
    } else if (tier === 3) {      // mur de sacs de sable empilés
      R(0, 14, 16, 2, 'rgba(0,0,0,.25)');
      for (let r = 0; r < 4; r++) for (let x = r % 2 ? -4 : 0; x < 16; x += 8) { const x0 = Math.max(0, x), x1 = Math.min(16, x + 8), y = 3 + r * 3; R(x0, y, x1 - x0, 3, OL); R(x0 + (x < 0 ? 0 : 1), y + 1, Math.max(1, x1 - x0 - (x < 0 ? 1 : 2) - (x + 8 > 16 ? -1 : 0)), 1, (r + x / 8) % 2 ? '#c4aa6e' : '#b49a5e'); R(x0 + (x < 0 ? 0 : 1), y, Math.max(1, x1 - x0 - 2), 1, '#dcc88a'); }
    } else {      // béton armé : dalle grise, joints, fers qui dépassent, barbelé au sommet
      R(0, 14, 16, 2, 'rgba(0,0,0,.25)'); R(0, 4, 16, 11, OL); R(1, 5, 14, 9, '#9a9d96'); R(1, 5, 14, 2, '#c0c3bb'); R(1, 12, 14, 2, '#7a7d76'); R(8, 5, 1, 9, '#6a6d68'); R(4, 9, 3, 1, '#6a6d68'); R(10, 8, 3, 1, '#6a6d68');
      for (const x of [2, 7, 12]) { R(x, 1, 1, 4, '#6a6a6a'); R(x - 1, 2, 3, 1, '#6a6a6a'); } R(0, 3, 16, 1, '#b8b8b8'); R(0, 1, 16, 1, '#b8b8b8');
    }
  }

  // ===================== ⚓ PORTS 1914 =====================
  function drawPort1914(g, b, col, X0, Y0, kind) {
    const R = painter(g, b, X0, Y0), W = 32, H = 32, conc = ['#9a9d96', '#c0c3bb', '#6a6d68'];
    R(1, H - 2, W - 2, 2, 'rgba(0,0,0,.25)');
    if (kind === 'mport') {      // fort côtier : bloc de béton, créneaux, canon de marine sous casemate, projecteur, sacs de sable
      R(2, 11, 28, 19, OL); R(3, 12, 26, 17, conc[0]); R(3, 12, 26, 2, conc[1]); R(3, 26, 26, 3, conc[2]); for (let x = 3; x < 29; x += 5) R(x, 14, 1, 12, conc[2]);
      for (let x = 3; x < 29; x += 6) { R(x, 8, 4, 4, OL); R(x + 1, 9, 2, 3, conc[0]); R(x + 1, 9, 2, 1, conc[1]); }
      R(4, 17, 7, 5, OL); R(5, 18, 5, 3, '#14181d'); R(21, 17, 7, 5, OL); R(22, 18, 5, 3, '#14181d');                                  // meurtrières
      R(12, 3, 9, 8, OL); R(13, 4, 7, 7, conc[0]); R(13, 4, 7, 1, conc[1]); R(17, 6, 12, 3, OL); R(17, 7, 12, 1, '#5a626c'); R(17, 6, 12, 1, '#8a929c'); R(28, 5, 2, 5, OL);       // casemate + long canon
      R(14, 17, 5, 12, OL); R(15, 18, 3, 11, '#3a2a1a'); R(15, 18, 3, 1, '#8a8a8a'); R(24, 2, 1, 6, '#444'); R(23, 1, 3, 2, '#ffe9a0');         // porte blindée, projecteur
      for (let k = 0; k < 6; k++) { R(2 + k * 5, 27, 5, 3, OL); R(3 + k * 5, 28, 3, 1, k % 2 ? '#c4aa6e' : '#b49a5e'); }                      // sacs de sable
      R(5, 0, 1, 9, '#4a3a2a'); R(6, 0, 5, 3, col); R(6, 0, 5, 1, 'rgba(255,255,255,.4)');
    } else {      // port de pêche : hangar en bois et tôle ondulée, grue, caisses, tonneaux, filet
      R(2, 13, 20, 16, OL); R(3, 14, 18, 14, '#7a5a38'); for (let x = 5; x < 21; x += 3) R(x, 14, 1, 14, '#5a3e22'); R(1, 8, 22, 6, OL); for (let r = 0; r < 5; r++) R(2, 9 + r, 20, 1, r % 2 ? '#6a707a' : '#8a909a');
      R(2, 8, 20, 1, '#aab0ba'); R(8, 19, 7, 9, OL); R(9, 20, 5, 8, '#3a2a1a'); R(9, 20, 5, 1, '#aaa'); R(16, 17, 4, 4, OL); R(17, 18, 2, 2, '#ffd98a'); R(4, 17, 3, 3, OL); R(5, 18, 1, 1, '#ffd98a');
      R(26, 4, 3, 26, OL); R(27, 5, 1, 24, '#6a707a'); R(21, 3, 10, 3, OL); R(22, 4, 8, 1, '#8a909a'); R(22, 6, 1, 8, '#222'); R(21, 13, 3, 2, '#c9a227');                      // grue
      R(23, 20, 7, 9, OL); R(24, 21, 5, 7, '#a0692f'); R(24, 24, 5, 1, '#6a431e'); R(0, 25, 3, 5, OL); R(1, 26, 1, 3, '#c9a227'); R(1, 22, 1, 3, '#7a8a5a');
      R(12, 28, 9, 2, '#7a8a5a'); for (let k = 12; k < 21; k += 2) R(k, 28, 1, 1, OL); R(24, 0, 1, 4, '#4a3a2a'); R(25, 0, 5, 2, col);
    }
  }
  const _drawPier = drawPier;
  const dummyCtx = document.createElement('canvas').getContext('2d');
  drawPier = (ctx, port) => {
    if (!window.CH2ON) return _drawPier(ctx, port);
    if (!port._pier) _drawPier(dummyCtx, port);      // l'original calcule seulement où va la passerelle
    const T = CFG.T, u = T / 16, { cells, vert } = port._pier;
    cells.forEach(([cx, cy], i) => {
      const x = cx * T, y = cy * T, R = (a, c, w, h, f) => { ctx.fillStyle = f; ctx.fillRect(x + a * u, y + c * u, w * u, h * u); }, last = i === cells.length - 1;
      R(0, 15, 16, 1, 'rgba(0,0,0,.25)');
      if (vert) { R(3, 0, 10, 16, '#1c1a18'); R(4, 0, 8, 16, '#6a6258'); for (let k = 0; k < 16; k += 3) R(4, k, 8, 1, '#4a443c'); R(4, 0, 1, 16, '#8a8272'); R(2, last ? 12 : 4, 2, 3, '#3a3228'); R(12, last ? 12 : 4, 2, 3, '#3a3228'); if (last) { R(7, 13, 2, 2, '#aa2a2a'); } }
      else { R(0, 3, 16, 10, '#1c1a18'); R(0, 4, 16, 8, '#6a6258'); for (let k = 0; k < 16; k += 3) R(k, 4, 1, 8, '#4a443c'); R(0, 4, 16, 1, '#8a8272'); R(last ? 12 : 4, 2, 3, 2, '#3a3228'); R(last ? 12 : 4, 12, 3, 2, '#3a3228'); if (last) { R(13, 7, 2, 2, '#aa2a2a'); } }
    });
  };

  // ===================== 🌍 TERRAIN 1914 : boue, cratères, flaques, barbelés (les sapins de Noël restent) =====================
  const BIO1914 = {
    grass: { g: ['#6b6a3a', '#737241', '#625f34'], f: ['#3d4a2a', '#44522e'], s: ['#9a8a62', '#a39468'], m: ['#76736a', '#85827a'], r: '#5e5f60' },
    jungle: { g: ['#5a6334', '#626c3a', '#535c2f'], f: ['#2e4224', '#344a28'], s: ['#9a8a62', '#a39468'], m: ['#6e7462', '#7c8270'], r: '#52594a' },
    desert: { g: ['#b89a62', '#b0925a', '#c0a26c'], f: ['#6a7a3e', '#5e6e36'], s: ['#d0b880', '#d8c088'], m: ['#8a6a48', '#9a7a56'], r: '#6a4e34' },
    snow: { g: ['#c8ccd0', '#bfc4c8', '#d2d6d9'], f: ['#7a8a80', '#6e7e74'], s: ['#a8a8a4', '#b2b2ae'], m: ['#8a9096', '#989ea4'], r: '#6a727c' },
    alpine: { g: ['#66683a', '#6e7040', '#5f6136'], f: ['#34452a', '#3b4d2e'], s: ['#a09670', '#a89e78'], m: ['#8a8a86', '#989894'], r: '#7a7e86' }
  };
  const _tileColor = tileColor;
  tileColor = (t, biome) => { if (!window.CH2ON) return _tileColor(t, biome); if (t.t === 1) return t.sh ? (t.v < .5 ? '#6f8682' : '#738a86') : (t.v < .5 ? '#3f5a62' : '#43606a'); return _tileColor(t, biome); };
  const _drawTile = drawTile;
  drawTile = (g, x, y) => {
    _drawTile(g, x, y);
    if (!window.CH2ON) return;
    const tl = GameMap.tiles[y][x]; if (tl.t === 1 || tl.t === 6 || tl.t === 5) return;
    const T = CFG.T, u = T / 16, X = x * T, Y = y * T, P = (a, c, w, h, f) => { g.fillStyle = f; g.fillRect(X + a * u, Y + c * u, w * u, h * u); }, hh = tHash(x * 3 + 11, y * 7 + 5), snow = GameMap.def.biome === 'snow';
    for (let k = 0; k < 3; k++) { const r = tHash(x * 5 + k * 13, y * 9 + k * 3); if (r < .55) P(tHash(x + k, y * 3) * 11, tHash(x * 3, y + k * 5) * 12, 3 + r * 5, 2 + (k % 2), snow ? 'rgba(90,80,70,.28)' : 'rgba(55,38,20,.30)'); }          // plaques de boue
    for (let k = 0; k < 3; k++) { const r = tHash(x * 7 + k, y * 5 + 2 * k); if (r < .6) { const a = tHash(x + 2 * k, y + 9) * 14, c = tHash(x + 5, y + 3 * k) * 12; P(a, c, 1, 2, snow ? 'rgba(120,110,90,.5)' : 'rgba(205,195,125,.45)'); P(a + 1, c + 1, 1, 1, snow ? 'rgba(120,110,90,.4)' : 'rgba(205,195,125,.35)'); } }       // herbe morte
    if (tl.t === 3) { for (let k = 0; k < 2; k++) { const a = 2 + tHash(x + k * 7, y) * 9, c = 3 + tHash(x, y + k * 5) * 7; P(a, c + 2, 4, 4, '#241a10'); P(a + 1, c + 1, 2, 2, '#3a2a18'); P(a + 1, c, 1, 1, '#5a4a30'); } return; }      // forêt brûlée : souches
    if (tl.t === 4) { P(3, 9, 5, 4, 'rgba(40,40,40,.25)'); return; }
    if (hh < .035) { P(2, 4, 12, 9, 'rgba(60,42,24,.50)'); P(3, 5, 10, 7, '#6b4d2f'); P(4, 6, 8, 5, '#3a2a1a'); P(5, 8, 5, 2, '#241810'); P(3, 4, 10, 1, '#9a8058'); if (hh < .015) P(5, 9, 4, 1, '#6f7f80'); }        // cratère d'obus
    else if (hh < .06) { P(2, 6, 12, 6, 'rgba(60,42,24,.45)'); P(3, 7, 10, 4, '#5e6e6c'); P(4, 8, 8, 2, '#7d8e8c'); P(5, 8, 3, 1, '#a9b8b6'); }        // flaque
    else if (hh < .075) { P(2, 4, 1, 8, '#4a3a2a'); P(13, 4, 1, 8, '#4a3a2a'); P(1, 5, 14, 1, '#9a9a9a'); P(1, 9, 14, 1, '#8a8a8a'); for (let k = 3; k < 14; k += 3) { P(k, 4, 1, 3, '#7a7a7a'); P(k - 1, 8, 3, 1, '#7a7a7a'); } }        // barbelés
    else if (hh < .085) { P(3, 10, 2, 5, '#4a3a2a'); P(7, 9, 2, 6, '#4a3a2a'); P(11, 10, 2, 5, '#4a3a2a'); P(3, 10, 2, 1, '#6a5a3a'); P(7, 9, 2, 1, '#6a5a3a'); P(11, 10, 2, 1, '#6a5a3a'); }        // piquets cassés
  };

  // ===================== 🛖 CENTRES DE FORMATION 1914 =====================
  function drawTrain1914(g, b, tier, col, X0, Y0) {
    const R = painter(g, b, X0, Y0), W = 16 * (b.w || 2), H = 16 * (b.h || 2);
    const kh = ['#cdbd8c', '#b0a066', '#857748', '#5e5333'], sl = ['#6a7588', '#4a5568', '#37404f', '#8a96a8'], wd = ['#a07c4a', '#85633a', '#654a28', '#c29a62'], br = ['#b85a40', '#9a4630', '#7e3a28', '#d27a5e'];
    R(1, H - 2, W - 2, 2, 'rgba(0,0,0,.28)');
    const sand = (x, y, n) => { for (let k = 0; k < n; k++) { R(x + k * 5, y, 5, 4, OL); R(x + k * 5 + 1, y + 1, 3, 2, k % 2 ? '#c9b076' : '#bba266'); R(x + k * 5 + 1, y + 1, 3, 1, '#ddc88e'); R(x + k * 5 + 1, y + 3, 3, 1, '#9a8450'); } };
    const win = (x, y, shut) => { R(x - 1, y - 1, 6, 7, OL); R(x, y, 4, 5, '#ffe29a'); R(x, y, 4, 1, '#fff3c4'); R(x + 1, y, 1, 5, OL); R(x, y + 2, 4, 1, OL); if (shut) { R(x - 2, y - 1, 2, 7, wd[1]); R(x + 4, y - 1, 2, 7, wd[1]); R(x - 2, y, 1, 5, wd[3]); R(x + 4, y, 1, 5, wd[3]); } R(x - 1, y + 6, 6, 1, 'rgba(0,0,0,.25)'); };
    const plank = (x, y, w, h, base) => { R(x, y, w, h, base); for (let j = 0; j < h; j += 4) R(x, y + j, w, 1, wd[2]); for (let i = 3; i < w; i += 5) { R(x + i, y, 1, h, 'rgba(0,0,0,.18)'); for (let j = 2; j < h; j += 8) R(x + i, y + j, 1, 1, '#2a1a10'); } R(x, y, w, 1, wd[3]); R(x, y + h - 1, w, 1, 'rgba(0,0,0,.3)'); };
    const bricks = (x, y, w, h) => { R(x, y, w, h, br[0]); for (let r = 0; r < h; r += 3) { R(x, y + r, w, 1, br[2]); for (let k = (r / 3 % 2) * 3; k < w; k += 6) R(x + k, y + r, 1, 3, br[2]); if (r % 6 === 0) for (let k = 1; k < w - 2; k += 9) R(x + k, y + r + 1, 3, 1, br[3]); } R(x, y, w, 1, br[3]); R(x + w - 2, y, 2, h, 'rgba(0,0,0,.2)'); R(x, y + h - 2, w, 2, 'rgba(0,0,0,.25)'); };
    const roofSl = (x, y, w, h) => { for (let r = 0; r < h; r++) { const a = x + (r < 2 ? 0 : 0); R(a - 1, y + r, w + 2, 1, OL); R(a, y + r, w, 1, r % 3 === 0 ? sl[3] : r % 2 ? sl[1] : sl[0]); for (let k = (r % 2) * 2; k < w; k += 4) R(a + k, y + r, 1, 1, sl[2]); } };
    const tent = (cx, y, w, hh, c) => {
      for (let r = 0; r < hh; r++) { const half = Math.round((r + 1) * (w / 2) / hh); R(cx - half - 1, y + r, half * 2 + 2, 1, OL); }
      for (let r = 0; r < hh; r++) { const half = Math.round((r + 1) * (w / 2) / hh); R(cx - half, y + r, half, 1, r % 4 === 3 ? kh[2] : kh[0]); R(cx, y + r, half, 1, r % 4 === 3 ? kh[3] : kh[1]); }
      R(cx, y, 1, hh, kh[2]); R(cx - 1, y - 2, 3, 2, '#5a4a2e');                                        // faîtage
      const dh = Math.round(hh * 0.62); for (let r = 0; r < dh; r++) { const half = Math.max(1, Math.round((r + 1) * (w * 0.26) / dh)); R(cx - half, y + hh - dh + r, half * 2, 1, '#21180f'); }
      R(cx - 3, y + hh - dh + 3, 1, dh - 3, kh[0]); R(cx + 2, y + hh - dh + 3, 1, dh - 3, kh[1]);        // pans de la porte relevés
      R(cx - 2, y + hh - 3, 4, 2, '#3a4a2a'); R(cx - 2, y + hh - 3, 4, 1, '#5a6a3a');                      // couchette
      for (const s of [-1, 1]) { R(cx + s * (w / 2 + 2), y + hh - 1, 2, 2, '#4a3a22'); R(cx + s * (w / 2 + 1), y + hh - 3, 1, 2, '#6a5a3a'); }      // piquets
    };
    if (tier === 1) {      // campement de recrues : 2 tentes de toile, feu de camp avec marmite, faisceau de fusils, caisses, drapeau
      R(2, 20, 28, 10, '#a89468'); for (let i = 0; i < 10; i++) R(3 + i * 3, 21 + (i * 5) % 8, 2, 1, '#8f7c52'); R(12, 27, 8, 2, '#8f7c52');
      tent(9, 6, 16, 16, 0); tent(24, 11, 12, 11, 1);
      R(4, 24, 6, 4, OL); for (let k = 0; k < 4; k++) R(4 + k * 2 - (k === 3 ? 1 : 0), 24, 2, 1, '#8a8a8a'); R(5, 26, 4, 1, '#3a2a1a'); R(6, 25, 2, 2, '#ffb02e'); R(6, 23, 1, 2, '#ffd34d'); R(7, 22, 1, 2, '#ff8a1c'); R(6, 18, 3, 3, 'rgba(210,210,210,.5)'); R(7, 15, 2, 2, 'rgba(210,210,210,.35)');
      R(1, 25, 3, 3, OL); R(2, 26, 1, 1, '#aab'); for (let k = 0; k < 3; k++) R(15 + k * 2, 21, 1, 8, '#5a3a1e'); R(14, 21, 7, 1, '#8a8a8a'); R(16, 20, 3, 1, '#6a6a6a');
      R(22, 26, 8, 4, OL); R(23, 27, 6, 2, wd[0]); R(23, 27, 6, 1, wd[3]); R(26, 27, 1, 2, wd[2]); R(25, 24, 5, 3, OL); R(26, 25, 3, 1, wd[1]);
      R(15, 0, 1, 9, '#4a3a2a'); R(16, 0, 6, 4, OL); R(16, 1, 5, 2, col); R(16, 1, 5, 1, 'rgba(255,255,255,.4)');
    } else if (tier === 2) {      // baraque d'instruction : cabane en planches, toit de tôle ondulée, auvent, panneau, mannequin, sacs de sable
      R(3, 11, 28, 18, OL); plank(4, 12, 26, 16, wd[0]); R(1, 4, 32, 8, OL);
      for (let r = 0; r < 6; r++) { R(2, 5 + r, 30, 1, r % 2 ? '#6a707a' : '#8a909a'); for (let k = (r % 2) * 2; k < 30; k += 4) R(2 + k, 5 + r, 1, 1, '#aab2bc'); } R(2, 4, 30, 1, '#c4cad2'); R(2, 11, 30, 1, '#3a3f48');
      R(13, 16, 8, 12, OL); R(14, 17, 6, 11, '#2c1e12'); R(14, 17, 6, 1, wd[3]); R(18, 22, 1, 1, '#ffd34d'); R(12, 15, 10, 1, wd[1]); win(6, 16, true); win(24, 16, true);
      R(0, 22, 4, 8, OL); R(1, 20, 2, 10, '#4a3a2a'); R(0, 19, 8, 4, OL); R(1, 20, 6, 2, '#f1ead2'); R(2, 21, 4, 1, '#6a5a3a');
      sand(7, 26, 5); R(30, 1, 1, 10, '#4a3a2a'); R(31, 1, 6, 4, OL); R(31, 2, 5, 2, col); R(31, 2, 5, 1, 'rgba(255,255,255,.4)');
      R(2, 27, 3, 3, OL); R(3, 28, 1, 1, '#c9a24a');
    } else if (tier === 3) {      // caserne de campagne : briques, toit d'ardoise, cheminée, cour clôturée, lanternes, drapeau
      R(2, 11, 28, 18, OL); bricks(3, 12, 26, 16); roofSl(2, 4, 28, 7); R(2, 11, 28, 1, sl[3]); R(22, 0, 5, 8, OL); R(23, 1, 3, 7, br[1]); R(23, 1, 1, 7, br[3]); R(22, 0, 5, 1, '#3a2a22'); R(23, -3, 3, 3, 'rgba(200,200,200,.55)');
      for (const x of [5, 12, 22]) win(x, 16, false); R(15, 20, 8, 9, OL); R(16, 21, 6, 8, '#2c1e12'); R(16, 21, 6, 1, '#5a4a3a'); R(14, 19, 10, 1, sl[3]); R(14, 29, 10, 1, '#9a9a9a'); R(19, 25, 1, 1, '#ffd34d');
      R(11, 18, 2, 3, OL); R(11, 19, 2, 2, '#ffd34d'); R(25, 18, 2, 3, OL); R(25, 19, 2, 2, '#ffd34d');
      sand(2, 26, 3); R(0, 29, 32, 1, '#9a9a9a'); for (let x = 0; x < 32; x += 6) { R(x, 25, 2, 6, OL); R(x, 25, 1, 5, wd[0]); } R(0, 26, 32, 1, wd[1]);
      R(4, 0, 1, 11, '#4a3a2a'); R(5, 0, 6, 5, OL); R(5, 1, 5, 3, col); R(5, 1, 5, 1, 'rgba(255,255,255,.4)');
    } else if (tier === 4) {      // camp d'entraînement : longue baraque + parcours (mur en bois, filet, barbelés, tranchée à franchir)
      R(2, 9, 30, 16, OL); plank(3, 10, 28, 14, '#8f7648'); roofSl(1, 3, 32, 7); R(1, 9, 32, 1, sl[3]);
      for (const x of [5, 12, 19]) win(x, 13, true); R(25, 14, 6, 10, OL); R(26, 15, 4, 9, '#2c1e12'); R(25, 13, 8, 1, wd[1]); R(30, 0, 1, 9, '#4a3a2a'); R(31, 0, 7, 4, OL); R(31, 1, 6, 2, col); R(31, 1, 6, 1, 'rgba(255,255,255,.4)');
      R(35, 8, 13, 17, OL); plank(36, 9, 11, 15, wd[0]); R(34, 7, 15, 3, OL); R(35, 8, 13, 1, wd[3]); for (let k = 0; k < 3; k++) R(36, 12 + k * 4, 11, 1, wd[2]); R(40, 9, 1, 15, wd[2]);
      for (let k = 0; k < 5; k++) { R(36 + k * 2, 3 + (k % 2), 1, 5, '#5a5a5a'); } R(35, 5, 13, 1, '#9a9a9a'); R(35, 7, 13, 1, '#7a7a7a');
      R(2, 27, 30, 4, '#1c140c'); R(2, 27, 30, 1, '#6b4d2f'); R(2, 30, 30, 1, '#4a3a22'); R(33, 27, 14, 1, '#6a5a3a');
      for (let k = 3; k < 32; k += 4) { R(k, 24, 1, 4, '#7a7a7a'); R(k - 1, 25, 3, 1, '#9a9a9a'); } R(2, 23, 30, 1, '#aaa'); sand(35, 26, 2);
      R(3, 17, 1, 7, '#5a3a1e'); R(1, 19, 5, 2, '#5a3a1e'); R(2, 16, 3, 3, '#d9b27a');
    } else {      // état-major du Général : petit château de pierre, toit mansardé, lucarnes, drapeaux, téléphone, voiture, sacs de sable
      R(6, 21, 36, 25, OL); R(7, 22, 34, 23, '#ddd2b2'); for (let r = 0; r < 23; r += 4) { R(7, 22 + r, 34, 1, '#c7b98f'); for (let k = (r / 4 % 2) * 4; k < 34; k += 8) R(7 + k, 22 + r, 1, 4, '#c7b98f'); } R(7, 22, 34, 2, '#f1e9d0'); R(7, 41, 34, 4, '#b8a780'); R(39, 22, 2, 23, 'rgba(0,0,0,.14)');
      roofSl(4, 7, 40, 14); R(4, 20, 40, 2, sl[2]); R(4, 20, 40, 1, sl[3]);
      for (const x of [11, 22, 33]) { R(x - 2, 10, 8, 9, OL); R(x - 1, 11, 6, 7, sl[1]); R(x, 12, 4, 5, '#ffe29a'); R(x + 1, 12, 1, 5, OL); R(x - 2, 10, 8, 1, sl[3]); R(x - 1, 9, 6, 1, sl[2]); }
      for (const x of [10, 17, 29, 35]) { R(x - 1, 26, 6, 10, OL); R(x, 27, 4, 8, '#ffe29a'); R(x, 27, 4, 1, '#fff3c4'); R(x + 1, 27, 1, 8, OL); R(x, 30, 4, 1, OL); R(x - 2, 25, 8, 1, '#5a6a8a'); R(x - 1, 36, 6, 1, '#b8a780'); }
      R(21, 31, 8, 15, OL); R(22, 32, 6, 14, '#2c1e12'); R(22, 32, 6, 1, '#aaa'); R(25, 32, 1, 14, OL); R(27, 39, 1, 1, '#ffd34d'); R(19, 45, 12, 1, '#b8a780'); R(18, 46, 14, 1, '#9a9a9a'); R(20, 29, 10, 2, '#5a6a8a');
      R(36, 3, 4, 8, OL); R(37, 3, 2, 8, br[1]); R(37, 3, 1, 8, br[3]); R(9, 3, 4, 7, OL); R(10, 3, 2, 7, br[1]); R(10, 3, 1, 7, br[3]); R(11, -1, 2, 2, 'rgba(200,200,200,.5)');
      R(24, -4, 1, 13, '#4a3a2a'); R(25, -4, 8, 5, OL); R(25, -3, 7, 3, col); R(25, -3, 7, 1, 'rgba(255,255,255,.4)'); R(1, 14, 1, 12, '#4a3a2a'); R(2, 14, 4, 3, col);
      R(45, 6, 1, 26, '#5a5a5a'); R(43, 8, 5, 1, '#5a5a5a'); R(43, 12, 5, 1, '#5a5a5a'); R(44, 22, 4, 7, '#8a8a8a'); R(44, 22, 4, 1, '#bbb');
      sand(3, 46, 8); R(32, 38, 15, 8, OL); R(33, 39, 13, 5, '#2a2a30'); R(36, 36, 8, 3, '#3a3a44'); R(37, 37, 6, 1, '#6a7a8a'); R(33, 43, 13, 1, '#16161a'); R(34, 44, 4, 4, '#111'); R(42, 44, 4, 4, '#111'); R(35, 45, 2, 2, '#7a7a7a'); R(43, 45, 2, 2, '#7a7a7a'); R(45, 40, 2, 2, '#ffd34d');
      R(1, 40, 1, 7, '#5a3a1e'); R(43, 40, 1, 7, '#5a3a1e'); R(1, 46, 44, 1, '#9a9a9a');
    }
  }

  // ===================== 🏰 CHÂTEAU 1914 : château de campagne transformé en quartier général =====================
  function drawCastle1914(g, b, col, X0, Y0) {
    const R = painter(g, b, X0, Y0), lvl = (G.players && G.players[b.owner] && G.players[b.owner].castle) || 1;
    const stone = ['#e0d6ba', '#c9bd9a', '#a89a74'], slate = ['#4a5568', '#37404f', '#6a7588'];
    R(2, 58, 60, 6, 'rgba(0,0,0,.25)');
    const roofPoly = (cx, top, bot, wTop, wBot, dark) => { for (let r = top; r < bot; r++) { const w = Math.round(wTop + (wBot - wTop) * (r - top) / (bot - top)); R(cx - w / 2 - 1, r, w + 2, 1, OL); R(cx - w / 2, r, w, 1, (r % 4 === 3) ? slate[2] : (r % 2 ? slate[1] : slate[0])); } };
    const win = (x, y, sh) => { R(x - 1, y - 1, 6, 9, OL); R(x, y, 4, 7, '#ffd98a'); R(x + 1, y, 1, 7, OL); R(x, y + 3, 4, 1, OL); R(x - 1, y, 1, 7, sh || '#4d6fa8'); R(x + 4, y, 1, 7, sh || '#4d6fa8'); R(x, y - 1, 4, 1, stone[2]); };
    // corps principal
    R(8, 30, 48, 29, OL); R(9, 31, 46, 27, stone[0]); R(9, 31, 46, 2, '#f0e8d0'); R(9, 52, 46, 6, stone[1]); for (let r = 36; r < 52; r += 6) R(9, r, 46, 1, stone[1]);
    // toit mansardé avec lucarnes ; un pan abîmé par les obus
    roofPoly(32, 12, 31, 36, 50, 0); R(7, 29, 50, 3, slate[2]); R(7, 29, 50, 1, '#8a96a8');
    for (const x of [14, 28, 42]) { R(x - 1, 17, 8, 9, OL); R(x, 18, 6, 8, slate[1]); R(x + 1, 19, 4, 6, '#ffd98a'); R(x + 2, 19, 1, 6, OL); R(x - 1, 16, 8, 1, slate[2]); R(x + 1, 14, 4, 2, slate[2]); }
    R(44, 14, 9, 8, '#241a10'); R(45, 15, 7, 6, '#3a2a18'); R(46, 14, 1, 7, '#7a5a30'); R(50, 15, 1, 6, '#7a5a30'); R(47, 21, 5, 2, '#8a7a60');      // trou dans le toit : charpente cassée
    R(12, 8, 5, 8, OL); R(13, 9, 3, 7, '#8a4a38'); R(13, 6, 3, 2, 'rgba(160,160,160,.55)'); R(14, 3, 3, 2, 'rgba(190,190,190,.5)');
    for (const x of [13, 23, 36, 46]) win(x, 36); for (const x of [18, 41]) win(x, 36, '#4d6fa8');
    // pavillons latéraux à toits pointus
    for (const px of [0, 50]) { R(px, 22, 14, 37, OL); R(px + 1, 23, 12, 35, stone[0]); R(px + 1, 23, 12, 2, '#f0e8d0'); R(px + 10, 23, 3, 35, stone[1]); roofPoly(px + 7, 6, 23, 4, 18, 1); R(px + 6, 2, 2, 5, OL); R(px + 7, 1, 1, 4, '#4a3a2a'); win(px + 4, 28); win(px + 4, 42); }
    R(1, 4, 1, 8, '#4a3a2a'); R(2, 4, 6, 3, col); R(2, 4, 6, 1, 'rgba(255,255,255,.4)'); R(55, 0, 1, 12, '#4a3a2a'); R(56, 0, 7, 4, col); R(56, 0, 7, 1, 'rgba(255,255,255,.4)');
    // perron et porte, entourée de sacs de sable
    R(26, 40, 12, 19, OL); R(27, 41, 10, 18, '#3a2514'); R(27, 39, 10, 3, stone[2]); R(30, 41, 1, 18, '#6a4a2a'); R(33, 41, 1, 18, '#6a4a2a'); R(24, 56, 16, 3, stone[2]); R(22, 58, 20, 2, stone[1]); R(46, 2, 12, 0, OL);
    // antenne radio sur le toit
    R(31, 4, 1, 10, '#5a5a5a'); R(27, 6, 9, 1, '#7a7a7a'); R(28, 9, 7, 1, '#7a7a7a');
    const sand = (x, y, n) => { for (let k = 0; k < n; k++) { R(x + k * 5, y, 5, 3, OL); R(x + k * 5 + 1, y + 1, 3, 1, k % 2 ? '#c4aa6e' : '#b49a5e'); R(x + k * 5 + 1, y, 3, 1, '#dcc88a'); } };
    if (lvl >= 2) { sand(2, 58, 5); sand(42, 58, 5); }
    if (lvl >= 3) { R(0, 62, 64, 1, '#9a9a9a'); for (let x = 2; x < 64; x += 6) { R(x, 60, 1, 4, '#5a3a1e'); R(x - 1, 61, 3, 1, '#7a7a7a'); } }
    if (lvl >= 4) { R(4, 44, 9, 5, OL); R(5, 45, 7, 3, '#6a707a'); R(12, 45, 8, 1, '#444'); R(5, 49, 3, 3, '#222'); R(10, 49, 3, 3, '#222'); R(52, 46, 4, 9, OL); R(53, 40, 2, 8, '#6a707a'); R(51, 38, 6, 3, '#ffe9a0'); }
    if (lvl >= 5) { R(14, 52, 8, 7, OL); R(15, 53, 6, 5, '#9a9d96'); R(15, 53, 6, 1, '#c0c3bb'); R(16, 55, 4, 2, '#14181d'); R(42, 52, 8, 7, OL); R(43, 53, 6, 5, '#9a9d96'); R(43, 53, 6, 1, '#c0c3bb'); R(44, 55, 4, 2, '#14181d'); }
  }

  const FARMS = [['wf1', 'Potager de guerre', 30, 0, 2, 2, 2], ['wf2', 'Champ de blé', 70, 150, 4, 2, 2], ['wf3', 'Champ labouré au cheval', 160, 450, 6, 2, 2], ['wf4', 'Ferme à la grange', 250, 1000, 8, 3, 2], ['wf5', 'Grande exploitation', 400, 2200, 12, 3, 3]];
  const FACTS = [['wx1', 'Forge de village', 100, 0, 15, 2, 2], ['wx2', 'Fabrique de munitions', 200, 260, 25, 2, 2], ['wx3', 'Usine d’obus', 300, 650, 35, 2, 2], ['wx4', 'Usine d’armement', 400, 1400, 45, 3, 2], ['wx5', 'Grande aciérie', 500, 2800, 60, 3, 3]];
  const WALLS = [['ww1', 'Barbelés', 30, 0, 40], ['ww2', 'Palissade en bois', 70, 130, 80], ['ww3', 'Mur de sacs de sable', 150, 400, 100], ['ww4', 'Mur de béton armé', 300, 900, 120]];
  const DESC = { wf1: 'Choux et poireaux derrière des piquets et du fil de fer', wf2: 'Blé doré, coquelicots et épouvantail', wf3: 'Un cheval tire la charrue dans les sillons', wf4: 'Grande grange rouge, betteraves et meules de foin', wf5: 'Moulin à vent, silo, grange et grands champs',
    wx1: 'Petite forge en pierre avec une enclume', wx2: 'Toit en dents de scie, caisses d’obus', wx3: 'Deux cheminées, obus en laiton empilés', wx4: 'Longue halle, hautes cheminées, canons sur wagonnet', wx5: 'Haut fourneau rougeoyant, trois cheminées, grue',
    ww1: 'Piquets de fer et fil de fer barbelé', ww2: 'Rondins pointus', ww3: 'Sacs de sable empilés', ww4: 'Dalle de béton, fers et barbelé', wt1: 'Tentes de toile et feu de camp', wt2: 'Cabane en planches, toit de tôle', wt3: 'Briques, ardoise et cour clôturée', wt4: 'Baraque longue et parcours du combattant', wt5: 'Petit château, mansarde, téléphone et voiture' };
  const TRAINS = [['wt1', 'Campement de recrues', 100, 0, 2, 2, 60], ['wt2', 'Baraque d’instruction', 200, 200, 2, 2, 120], ['wt3', 'Caserne de campagne', 400, 520, 2, 2, 200], ['wt4', 'Camp d’entraînement', 600, 1200, 3, 2, 300], ['wt5', 'État-major du Général', 1000, 2600, 3, 3, 500]];
  const SNAMES = ['Casque à pointe', 'Poilu', 'Tommy', 'Stahlhelm', 'Officier'];      // les 5 soldats du chapitre 2, du plus faible au plus fort
  const SKIDS = ['pointe', 'poilu', 'tommy', 'stahl', 'officier'];
  const STYLE = {};      // id -> [catégorie, niveau]
  FARMS.forEach(([id], i) => STYLE[id] = ['farm', i + 1]); FACTS.forEach(([id], i) => STYLE[id] = ['fact', i + 1]); WALLS.forEach(([id], i) => STYLE[id] = ['wall', i + 1]); TRAINS.forEach(([id], i) => STYLE[id] = ['train', i + 1]);
  const CATDRAW = { farm: drawFarm1914, fact: drawFact1914, wall: drawWall1914, train: drawTrain1914, mport: (g, b, t, col, X0, Y0) => drawPort1914(g, b, col, X0, Y0, 'mport'), fport: (g, b, t, col, X0, Y0) => drawPort1914(g, b, col, X0, Y0, 'fport') };
  window.draw1914 = (g, b, col, X0, Y0) => {      // dessine un bâtiment du chapitre 2 (aussi pour les bâtiments des bots qui ont un id du chapitre 1 : même catégorie, même niveau)
    if (b.type === 'base') { drawCastle1914(g, b, col, X0, Y0); if (typeof hpBar === 'function' && X0 === undefined) hpBar(g, b, b.x * CFG.T, b.y * CFG.T, CFG.T); return true; }
    const s = STYLE[b.type], it = ITEMS[b.type]; let cat, t;
    if (s) { cat = s[0]; t = s[1]; } else if (it && CATDRAW[it.cat]) { cat = it.cat; t = it.tier; } else return false;
    CATDRAW[cat](g, b, t, col, X0, Y0); if (typeof hpBar === 'function' && X0 === undefined) hpBar(g, b, b.x * CFG.T, b.y * CFG.T, CFG.T); return true;
  };

  // ===================== ⛵ BATEAUX 1914 =====================
  function warShip1914(ctx, T, col, lv) {
    const u = T / 6, P = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x * u, y * u, w * u, h * u); };
    const hull = ['#3d4a5a', '#555f6c', '#2b3440'], grey = '#8a929c', greyD = '#5a626c', greyL = '#b4bcc6';
    const funnel = (x, h, w = 3) => { P(x - 1, -h - 1, w + 2, h + 1, OL); P(x, -h, w, h, '#222'); P(x, -h, 1, h, '#444'); P(x, -h, w, 1, '#aa2a2a'); P(x - 1 + 1, -h - 3, w, 2, 'rgba(160,160,160,.55)'); P(x + 1, -h - 5, w, 2, 'rgba(190,190,190,.5)'); };
    const turret = (x, y, long) => { P(x - 2, y - 1, 5, 3, OL); P(x - 1, y, 3, 2, grey); P(x - 1, y, 3, 1, greyL); P(x + 2, y, long, 1, OL); P(x + 2, y, long, 0.6, greyD); };
    const mast = (x, top, bot) => { P(x - 0.5, top, 1, bot - top, OL); P(x - 0.5, top, 0.5, bot - top, '#7a7a82'); };
    const flag = (x, y) => { P(x, y, 1, 3, OL); P(x + 1, y, 3, 2, col); P(x + 1, y, 3, 1, 'rgba(255,255,255,.4)'); };
    P(-12, 3, 24, 1, 'rgba(255,255,255,.4)'); P(-9, 4, 14, 1, 'rgba(255,255,255,.22)');
    const L = [8, 9, 10, 11, 12][lv];      // demi-longueur de la coque
    P(-L - 1, -1, 2 * L + 2, 5, OL); P(-L, 0, 2 * L, 3, hull[0]); P(-L + 1, 3, 2 * L - 2, 1, hull[1]); P(-L, 0, 2 * L, 1, '#6a7482'); P(-L + 2, 3, 2 * L - 4, 1, hull[2]);
    P(L - 1, -1, 3, 1, OL); P(L, 0, 2, 1, hull[0]);                       // étrave
    for (let k = -L + 2; k < L - 1; k += 3) P(k, 1, 1, 1, '#2a3340');       // hublots
    if (lv === 0) { funnel(-1, 5); P(-5, -3, 6, 3, OL); P(-4, -2, 4, 2, '#d6d0bd'); P(-4, -2, 4, 1, '#aaa'); mast(5, -8, 0); P(2, -2, 3, 1, OL); flag(5, -11); }
    else if (lv === 1) { funnel(-2, 6); mast(3, -10, 0); turret(6, -1, 3); P(-7, -3, 5, 3, OL); P(-6, -2, 3, 2, '#c9c3b0'); flag(3, -13); }
    else if (lv === 2) { funnel(-6, 6); funnel(1, 7); mast(7, -10, 0); mast(-9, -7, 0); turret(9, -1, 3); P(-4, 0, 6, 1, greyL); P(4, 0, 2, 1, '#222'); flag(7, -13); }
    else if (lv === 3) { funnel(-7, 7); funnel(-1, 8); funnel(5, 7); mast(10, -12, 0); mast(-10, -9, 0); turret(-5, -2, 4); turret(8, -2, 4); P(-12, -2, 3, 2, grey); flag(10, -15); P(9, -6, 3, 1, OL); }
    else { funnel(-5, 8); funnel(3, 9); mast(8, -14, 0); P(6, -9, 5, 1, OL); P(7, -14, 3, 1, OL); mast(-10, -10, 0); turret(-9, -2, 4); turret(-4, -3, 4); turret(10, -2, 4); turret(6, -3, 4); P(-3, -1, 11, 1, greyL); P(-12, -1, 3, 2, OL); flag(8, -17); P(-2, -4, 4, 2, OL); P(-1, -3, 2, 1, '#d6d0bd'); }
  }
  function fishShip1914(ctx, T, col, lv, L, fishing) {
    const u = T / 6, h = L * 3, P = (x, y, w, hh, c) => { ctx.fillStyle = c; ctx.fillRect(x * u, y * u, w * u, hh * u); };
    const hull = [['#3f6f7a', '#2f5560', '#1f3a42'], ['#2a2a30', '#3a3a44', '#16161a'], ['#7a2a24', '#5a1e1a', '#3a1210']][lv];
    const funnel = (x, hh) => { P(x - 1, -hh - 1, 4, hh + 1, OL); P(x, -hh, 2, hh, '#222'); P(x, -hh, 2, 1, '#c9a227'); P(x, -hh - 3, 2, 2, 'rgba(170,170,170,.55)'); P(x + 1, -hh - 5, 3, 2, 'rgba(200,200,200,.5)'); };
    const mast = (x, top) => { P(x - 0.5, top, 1, -top, OL); P(x - 0.5, top, 0.5, -top, '#8a7a60'); };
    const fish = (x, y) => { P(x, y, 2, 1, '#9fd6ff'); P(x + 2, y, 1, 1, '#6ab0e8'); };
    P(-h, 3, L * 6, 1, 'rgba(255,255,255,.4)');
    P(-h - 1, -1, L * 6 + 2, 4, OL); P(-h, 0, L * 6, 2, hull[0]); P(-h + 1, 2, L * 6 - 2, 1, hull[1]); P(-h + 2, 3, L * 6 - 4, 1, hull[2]); P(h - 1, -2, 2, 1, OL); P(h - 1, -1, 2, 1, hull[0]);
    P(-h, 0, L * 6, 1, 'rgba(255,255,255,.18)');
    if (lv === 0) { P(-2, -4, 5, 4, OL); P(-1, -3, 3, 3, '#d6d0bd'); P(-1, -3, 3, 1, col); funnel(-4, 4); mast(h - 3, -7); P(h - 4, -7, 3, 1, col); P(-h + 2, -2, 4, 1, '#7a8a5a'); }
    else if (lv === 1) { P(-1, -5, 6, 5, OL); P(0, -4, 4, 4, '#d6d0bd'); P(0, -4, 4, 1, col); P(1, -2, 2, 1, '#ffd98a'); funnel(-5, 6); mast(h - 3, -9); P(h - 4, -9, 3, 1, col); P(-h + 2, -3, 5, 2, '#7a8a5a'); P(-h + 8, -2, 3, 2, OL); }
    else { P(0, -6, 7, 6, OL); P(1, -5, 5, 5, '#d6d0bd'); P(1, -5, 5, 1, col); P(2, -3, 3, 1, '#ffd98a'); funnel(-6, 7); mast(h - 4, -11); mast(-h + 5, -9); P(h - 5, -11, 3, 1, col); P(-9, -3, 6, 2, '#7a8a5a'); for (let k = -9; k < -3; k += 2) P(k, -3, 1, 1, OL); fish(-h + 8, -2); }
    if (fishing) { P(-3, 4, 1, 3, 'rgba(120,80,40,.9)'); P(-3, 7, 8, 1, 'rgba(255,255,255,.55)'); P(-1, 6, 5, 1, 'rgba(255,255,255,.35)'); fish(0, 8); fish(3, 9); }
  }
  const BNAMES = [['Chaloupe à vapeur', 100, 5], ['Canonnière', 250, 8], ['Torpilleur', 500, 11], ['Croiseur', 900, 14], ['Cuirassé', 1500, 17]];
  const FNAMES = [['Barque à moteur', 100], ['Chalutier à vapeur', 250], ['Grand chalutier à vapeur', 600]];

  // ===================== 👷 VILLAGEOIS 1914 =====================
  const CIVSPR = {
    villager: ['..hhhh..', '.hhhhhh.', '..ssss..', '.wwwwww.', 'swwwwwws', '.wwwwww.', '..l..l..', '.ll..ll.'],
    farmer: ['.hhhhhh.', 'hhhhhhhh', '..ssss..', '.wwvvww.', 'swwvvwws', '.wwvvww.', '..l..l..', '.ll..ll.'],
    doctor: ['..hhhh..', '.hhhhhh.', '..ssss..', '.wwwwww.', 'swwwwwws', '.wwwwww.', '.wwwwww.', '..l..l..']
  };
  const civCache = {};
  function civ1914(ctx, u, color) {
    const role = u.role === 'farmer' || u.role === 'doctor' ? u.role : 'villager', key = role + color + CFG.T + (u.f ? 'f' : ''), ww = role === 'farmer' ? 1.25 : 1;
    let c = civCache[key];
    if (!c) {
      c = civCache[key] = document.createElement('canvas'); c.width = Math.ceil(CFG.T * ww); c.height = Math.ceil(CFG.T); const g = c.getContext('2d'), ps = CFG.T / 8;
      const pal = { s: '#f1c27d', l: '#2b2b2b', b: color };
      if (role === 'villager') { pal.h = '#2a2a30'; pal.w = '#3d5a8a'; }          // béret noir, bleu de travail
      if (role === 'farmer') { pal.h = '#e6c75a'; pal.w = '#d8d0b0'; pal.v = '#6a4a2a'; }          // chapeau de paille, chemise, gilet brun
      if (role === 'doctor') { pal.h = '#ffffff'; pal.w = '#f4f4f4'; }          // coiffe/képi blanc, blouse blanche
      CIVSPR[role].forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '.') return; g.fillStyle = pal[ch] || '#000'; g.fillRect(i * ps, j * ps, ps + 0.4, ps + 0.4); }));
      const px = (x, y, col) => { g.fillStyle = col; g.fillRect(x * ps, y * ps, ps + 0.4, ps + 0.4); };
      if (role === 'villager') { px(5, 0, '#2a2a30'); px(6, 1, '#2a2a30'); px(2, 6, '#7a4a1d'); px(5, 6, '#7a4a1d'); px(3, 3, '#e8e0c8'); px(4, 3, '#e8e0c8'); }      // sabots, foulard
      if (role === 'farmer') { for (let y = 2; y < 8; y++) px(8, y, '#8b5a2b'); [7, 8, 9].forEach(x => px(x, 1, '#cfd6e0')); px(7, 2, '#cfd6e0'); px(9, 2, '#cfd6e0'); [7, 8, 9].forEach(x => px(x, 0, '#e9c64a')); px(6, 1, '#d9b23a'); px(9, 1, '#d9b23a'); }
      if (role === 'doctor') { [[3, 3], [4, 3], [2, 4], [3, 4], [4, 4], [5, 4], [3, 5], [4, 5]].forEach(([x, y]) => px(x, y, '#e01818')); px(0, 4, '#e01818'); px(7, 4, '#e01818'); px(3, 0, '#e01818'); px(4, 0, '#e01818'); }      // brassard et croix rouge
    }
    ctx.drawImage(c, u.x * CFG.T, u.y * CFG.T);
  }
  const VNAMES = [['Paysan', 'rapporte de l’or'], ['Fermier', '+10% sur tes fermes'], ['Médecin de guerre', 'soigne les blessés']];

  // ===================== branchement dans le jeu (appelé par addCh2) =====================
  let done = false;
  window.CH2B = () => {
    if (done) return; done = true; window.CH2ON = true;
    const mk = (list, cat, mkStats) => list.forEach(([id, name, cost, xp, ...rest], i) => { ITEMS[id] = { id, cat, tier: i + 1, name, cost, ...mkStats(i, rest) }; });
    mk(FARMS, 'farm', (i, r) => ({ rate: r[0], hp: 50 + i * 20, w: r[1], h: r[2] })); mk(FACTS, 'fact', (i, r) => ({ rate: r[0], hp: 100 + i * 40, w: r[1], h: r[2] })); mk(WALLS, 'wall', (i, r) => ({ hp: r[0], w: 1, h: 1 }));
    TRAINS.forEach(([id, name, cost, xp, w, h, hp], i) => { ITEMS[id] = { id, cat: 'train', tier: i + 1, name, cost, hp, kind: i, once: true, w, h }; });
    Object.values(ITEMS).forEach(it => { if (/^(farm|fact|wall|train)\d/.test(it.id)) it.hide = true; });      // le chapitre 1 n'est plus jouable
    const chain = (list, cat, label) => list.forEach(([id, name, cost, xp, st], i) => { if (i && !RESEARCH.some(r => r.id === id)) RESEARCH.push({ id, cat, xp, req: i > 1 ? list[i - 1][0] : null, name: name + ' (' + ITEMS[id].w + '×' + ITEMS[id].h + ')', desc: DESC[id] + ' · ' + label(ITEMS[id]) + ' · ' + cost + ' 💰 en jeu' }); });
    chain(FARMS, 'c2f', it => '+' + it.rate + ' or/s'); chain(FACTS, 'c2x', it => '+' + it.rate + ' or/s'); chain(WALLS.map(w => [w[0], w[1], w[2], w[3]]), 'c2w', it => 'résistance ' + it.hp / 10);
    SNAMES.forEach((n, i) => { SOLDIERS[i].name = n; });
    const SXP = [0, 400, 800, 1500, 2600];      // le 1er soldat est gratuit ; chaque soldat se débloque avec son centre de formation
    TRAINS.forEach(([id, name, cost], i) => { const r = RESEARCH.find(z => z.id === 'c2_' + SKIDS[i]); if (!r) return; r.xp = SXP[i]; r.req = i ? 'c2_' + SKIDS[i - 1] : null; r.name = SNAMES[i] + ' + ' + name + ' (' + ITEMS[id].w + '×' + ITEMS[id].h + ')'; r.desc = SOLDIERS[i].dmg + ' dégâts · ' + SOLDIERS[i].hp + ' vie · ' + SOLDIERS[i].cost + ' 💰 le soldat · centre ' + cost + ' 💰 · ' + (r.desc || '').replace(/^.*?\. /, ''); });
    WHAT.c2s = 'Chapitre 2 · 1914 : choisis ici tes soldats. Chacun se recrute dans son centre de formation (🔨 Construire › Formation) puis dans 👥 PNJ. Le premier est gratuit.';
    WALLS.forEach(([id, n], i) => { const r = RESEARCH.find(z => z.id === id); if (r) r.name = n; });
    WHAT.c2f = 'Chapitre 2 · 1914 : fermes de la Grande Guerre. Elles rapportent de l’or toutes seules (🔨 Construire › Fermes).'; WHAT.c2x = 'Chapitre 2 · 1914 : usines et forges de guerre, très rentables (🔨 Construire › Usines).'; WHAT.c2w = 'Chapitre 2 · 1914 : barbelés, palissades et murs de 1914. L’ennemi doit les casser pour passer.'; WHAT.c2b = 'Chapitre 2 · 1914 : navires à vapeur et cuirassés. Ils se construisent dans un port.'; WHAT.c2v = 'Chapitre 2 · 1914 : villageois de la Grande Guerre.';
    // bateaux : mêmes places, nouveaux navires (recherche de chapitre 2)
    BNAMES.forEach(([n, c, cap], i) => { Object.assign(BOATS[i], { name: n, cost: c, cap }); });
    FNAMES.forEach(([n, c], i) => { Object.assign(FBOATS[i], { name: n, cost: c }); });
    const bx = [400, 900, 1900, 3800], fx = [320, 750];
    ['boat2', 'boat3', 'boat4', 'boat5'].forEach((id, i) => RESEARCH.some(r => r.id === 'c2' + id) || RESEARCH.push({ id: 'c2' + id, cat: 'c2b', xp: bx[i], req: i ? 'c2' + ['boat2', 'boat3', 'boat4', 'boat5'][i - 1] : null, name: BNAMES[i + 1][0], desc: 'capacité ' + BNAMES[i + 1][2] + ' soldats · ' + BNAMES[i + 1][1] + ' 💰' }));
    ['fboat2', 'fboat3'].forEach((id, i) => RESEARCH.some(r => r.id === 'c2' + id) || RESEARCH.push({ id: 'c2' + id, cat: 'c2b', xp: fx[i], req: i ? 'c2fboat2' : null, name: FNAMES[i + 1][0], desc: '+' + FBOATS[i + 1].gain + ' or par sortie · ' + FNAMES[i + 1][1] + ' 💰' + (FBOATS[i + 1].sea ? ' · mer uniquement' : '') }));
    // villageois
    VILLAGERS.forEach((v, i) => { v.name = VNAMES[i][0]; v.desc = VNAMES[i][1]; });
    [['c2vil_farmer', 'Fermier', 200, null], ['c2vil_doctor', 'Médecin de guerre', 500, 'c2vil_farmer']].forEach(([id, n, xp, rq], i) => RESEARCH.some(r => r.id === id) || RESEARCH.push({ id, cat: 'c2v', xp, req: rq, name: VNAMES[i + 1][0], desc: VNAMES[i + 1][1] + ' · ' + VILLAGERS[i + 1].cost + ' 💰 en jeu' }));
    // le chapitre 1 est fermé : ses recherches de bateaux / villageois ne comptent plus, ce sont celles du chapitre 2
    ITEMS.mport1.name = 'Fort portuaire 1914'; ITEMS.fport1.name = 'Port de pêche 1914';
    for (const k of Object.keys(BIO1914)) BIOMES[k] = BIO1914[k];      // terrain de la Grande Guerre
    ['#7a8f86', '#6b8580', '#5f7a78', '#546f72', '#4a6468', '#425c62', '#3a5258', '#344a50', '#2e434a', '#293c43'].forEach((c, i) => { WCOL[i] = c; });
  };
  window.CH2B_DRAW = { warShip1914, fishShip1914, civ1914, draw1914: window.draw1914 };
})();
