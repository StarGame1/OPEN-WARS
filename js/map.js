// 10 cartes fixes : même terrain et même aperçu à chaque partie (seuls les points de départ changent)
function rngOf(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function makeNoise(rng) {
  const N = 64, L = Array.from({ length: N * N }, rng), sm = t => t * t * (3 - 2 * t);
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = sm(x - xi), yf = sm(y - yi), h = (a, b) => L[(a & 63) * N + (b & 63)];
    const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1);
    return (a + (b - a) * xf) * (1 - yf) + (c + (d - c) * xf) * yf;
  };
}
const MAPS = [
  { id: 'continents', name: 'Continents', seed: 11, shape: 'fbm', thr: .42, biome: 'grass' },
  { id: 'archipel', name: 'Archipel', seed: 22, shape: 'fbm', thr: .46, fs: 1.6, biome: 'jungle', w: 420, h: 255, t: 6 },
  { id: 'pangee', name: 'Pangée', seed: 33, shape: 'fbm', thr: .38, biome: 'grass' },
  { id: 'suisse', name: 'Suisse ⛰️ spéciale', seed: 44, shape: 'raster', biome: 'alpine', rock: true, lakes: true },
  { id: 'ile', name: 'Grande île', seed: 55, shape: 'island', thr: .42, biome: 'grass' },
  { id: 'desert', name: 'Désert', seed: 66, shape: 'fbm', thr: .37, biome: 'desert' },
  { id: 'glacier', name: 'Glacier', seed: 77, shape: 'fbm', thr: .42, biome: 'snow' },
  { id: 'anneau', name: 'Anneau', seed: 88, shape: 'ring', biome: 'grass' },
  { id: 'deux', name: 'Deux mondes', seed: 99, shape: 'twin', thr: .44, biome: 'jungle' },
  { id: 'rivieres', name: 'Rivières', seed: 111, shape: 'river', thr: .36, biome: 'grass' },
  // vraies cartes (contours réels des pays)
  { id: 'europe', name: 'Europe réelle', seed: 121, shape: 'raster', biome: 'grass' },
  { id: 'france', name: 'France', seed: 101, shape: 'raster', biome: 'grass' },
  { id: 'italie', name: 'Italie', seed: 102, shape: 'raster', biome: 'grass', w: 540, h: 330, t: 5, up: 1.5 },
  { id: 'espagne', name: 'Espagne', seed: 103, shape: 'raster', biome: 'desert' },
  { id: 'allemagne', name: 'Allemagne', seed: 104, shape: 'raster', biome: 'grass' },
  { id: 'royaume', name: 'Royaume-Uni', seed: 105, shape: 'raster', biome: 'grass', w: 540, h: 330, t: 5, up: 1.5 },
  { id: 'japon', name: 'Japon', seed: 106, shape: 'raster', biome: 'jungle', w: 900, h: 550, t: 3, up: 2.5 },
  { id: 'usa', name: 'États-Unis', seed: 107, shape: 'raster', biome: 'grass' },
  { id: 'bresil', name: 'Brésil', seed: 108, shape: 'raster', biome: 'jungle' },
  { id: 'australie', name: 'Australie', seed: 109, shape: 'raster', biome: 'desert' },
  { id: 'canada', name: 'Canada', seed: 110, shape: 'raster', biome: 'snow' },
  { id: 'chine', name: 'Chine', seed: 111, shape: 'raster', biome: 'grass' },
  { id: 'inde', name: 'Inde', seed: 112, shape: 'raster', biome: 'jungle', w: 414, h: 253, t: 7, up: 1.15 },
  { id: 'mexique', name: 'Mexique', seed: 113, shape: 'raster', biome: 'desert' },
  { id: 'argentine', name: 'Argentine', seed: 114, shape: 'raster', biome: 'grass', w: 540, h: 330, t: 5, up: 1.5 },
  { id: 'turquie', name: 'Turquie', seed: 115, shape: 'raster', biome: 'desert' },
  { id: 'egypte', name: 'Égypte', seed: 116, shape: 'raster', biome: 'desert' },
  { id: 'afriquesud', name: 'Afrique du Sud', seed: 117, shape: 'raster', biome: 'grass' },
  // continents et régions (comme dans OpenFront)
  { id: 'afrique', name: 'Afrique', seed: 130, shape: 'raster', biome: 'desert' },
  { id: 'asie', name: 'Asie', seed: 131, shape: 'raster', biome: 'grass' },
  { id: 'namerique', name: 'Amérique du Nord', seed: 132, shape: 'raster', biome: 'grass' },
  { id: 'samerique', name: 'Amérique du Sud', seed: 133, shape: 'raster', biome: 'jungle' },
  { id: 'oceanie', name: 'Océanie', seed: 134, shape: 'raster', biome: 'jungle' },
  { id: 'mediterranee', name: 'Méditerranée', seed: 135, shape: 'raster', biome: 'grass' },
  { id: 'mernoire', name: 'Mer Noire', seed: 136, shape: 'raster', biome: 'grass' },
  { id: 'britannia', name: 'Îles Britanniques', seed: 137, shape: 'raster', biome: 'grass' },
  { id: 'islande', name: 'Islande', seed: 138, shape: 'raster', biome: 'snow' },
  // cartes géantes (beaucoup de bots, comme OpenFront)
  { id: 'mondegeant', name: '🌍 Monde GÉANT', seed: 151, shape: 'raster', biome: 'grass', w: 420, h: 255, t: 6 },
  { id: 'pangeegeante', name: 'Pangée géante', seed: 152, shape: 'fbm', thr: .38, biome: 'grass', w: 400, h: 240, t: 6 },
  { id: 'tuto', name: 'Tutoriel', seed: 55, shape: 'island', biome: 'grass', w: 180, h: 110, t: 16 }   // petite île du tutoriel (cachée du menu)
];
// catégories du menu : continents, régions, pays (vrais contours) et imaginaires
const CAT_OF = { tuto: 'hidden', monde: 'monde', mondegeant: 'monde', europe: 'monde', afrique: 'monde', asie: 'monde', namerique: 'monde', samerique: 'monde', oceanie: 'monde', mediterranee: 'region', mernoire: 'region', britannia: 'region', islande: 'region' };
MAPS.forEach(m => m.cat = CAT_OF[m.id] || (m.shape === 'raster' ? 'pays' : 'fiction'));
function decodeRle(s, w, h) { const a = new Uint8Array(w * h); let i = 0, v = 0; for (const n of s.split(',')) { const k = +n; if (v) a.fill(1, i, i + k); i += k; v ^= 1; } return a; }
// contour de la Suisse (x : ouest→est, y : nord→sud, de 0 à 1) + ses lacs (centre x, y, rayon x, rayon y)
const SWISS = [[0,.65],[.15,.35],[.35,.10],[.65,.05],[.80,.12],[.88,.22],[1,.42],[.98,.58],[.80,.70],[.68,.92],[.55,.78],[.38,.80],[.22,.78]];
const LAKES = [[.14,.57,.07,.025],[.23,.40,.035,.02],[.80,.11,.07,.03],[.60,.20,.03,.02],[.50,.43,.04,.02],[.64,.86,.04,.03]];
const inPoly = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
const BIOMES = {
  grass:  { g: ['#5da130','#66ad36','#58982d'], f: ['#3f7d2a','#468a2f'], s: ['#d9c77e','#e0cf88'], m: ['#8a8a8a','#999999'], r: '#6b6f78' },
  jungle: { g: ['#3f9a2a','#48a830','#3a8f26'], f: ['#1f6b1f','#257524'], s: ['#e8d68a','#f0dd96'], m: ['#7d8a6a','#8a977a'], r: '#5d6a55' },
  desert: { g: ['#e0c27a','#d9b86a','#e6cb86'], f: ['#8aa84a','#7a9a3e'], s: ['#f0dda0','#f5e5b0'], m: ['#a07850','#b08860'], r: '#7a5a3a' },
  snow:   { g: ['#e8f0f8','#dfe9f3','#f2f7fb'], f: ['#9fb6a6','#8fa896'], s: ['#cfd9e4','#d8e1ea'], m: ['#9aa7b5','#a8b4c2'], r: '#7a8594' },
  alpine: { g: ['#5fa23a','#68ad40','#5a9835'], f: ['#2f6e2a','#357a2e'], s: ['#cfc58a','#d6cc94'], m: ['#9a9a9a','#a8a8a8'], r: '#8a8f99' }
};
function tileColor(t, biome) {
  const B = BIOMES[biome] || BIOMES.grass, v = t.v;
  if (t.t === 1) return t.sh ? (v < .5 ? '#3b82d1' : '#3f88d8') : (v < .5 ? '#1d5aa8' : '#2263b4');
  if (t.t === 2) return B.s[v < .5 ? 0 : 1];
  if (t.t === 3 || t.t === 6) return B.f[v < .5 ? 0 : 1];
  if (t.t === 4) return B.m[v < .5 ? 0 : 1];
  if (t.t === 5) return v < .3 ? '#f2f5f8' : B.r;      // haute roche (Suisse) : infranchissable, sommets enneigés
  return B.g[v < .33 ? 0 : v < .66 ? 1 : 2];
}
const GameMap = {
  tiles: [], def: MAPS[0],
  build(def) {        // construit le terrain d'une carte (sans toucher à la partie en cours)
    const W = def.w || 360, H = def.h || 220, rng = rngOf(def.seed), sc = 180 / W, mn = () => { const n = makeNoise(rng); return (x, y) => n(x * sc, y * sc); }, nz = mn(), nf = mn(), nm = mn(), nr = mn(), s = def.fs || 1;
    const up = def.up || 1, bW = Math.round(W / up), bH = Math.round(H / up), R0 = def.shape === 'raster' ? decodeRle(RASTER[def.id].rle, bW, bH) : null, R = R0;   // vraie carte : terre/mer venue des contours réels
    const fb = (x, y) => (nz(x * .04 * s, y * .04 * s) + nz(x * .09 * s, y * .09 * s) * .5 + nz(x * .2 * s, y * .2 * s) * .25 + nz(x * .45 * s, y * .45 * s) * .12) / 1.87;
    const T = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => {
      const u = x / W, w = y / H, r = Math.hypot(2 * u - 1, 2 * w - 1), f = fb(x, y);
      let e, rock = false;
      if (R) {
        const xb = Math.min(bW - 1, Math.floor(x / up)), yb = Math.min(bH - 1, Math.floor(y / up)), [x0, y0, x1, y1] = RASTER[def.id].box, uu = (xb - x0) / (x1 - x0), ww = (yb - y0) / (y1 - y0);
        let ins = R[yb * bW + xb] === 1;
        if (ins && def.lakes && LAKES.some(([cx, cy, rx, ry]) => ((uu - cx) / rx) ** 2 + ((ww - cy) / ry) ** 2 < 1)) ins = false;
        e = ins ? .9 : .1; rock = !!def.rock && ins && ww > .38 && nm(x * .06, y * .06) > .66;
      } else if (def.shape === 'island') e = .35 * f + .75 * (1 - r * 1.05);
      else if (def.shape === 'ring') e = .4 * f + .8 * (1 - Math.abs(r - .6) * 3.2);
      else if (def.shape === 'twin') {
        const d1 = Math.hypot(x - .27 * W, y - .5 * H), d2 = Math.hypot(x - .73 * W, y - .5 * H), br = Math.abs(y - .5 * H) < 3 && x > .27 * W && x < .73 * W ? .9 : 0;
        e = .4 * f + .7 * Math.max(1 - d1 / (.24 * W), 1 - d2 / (.24 * W), br);
      } else if (def.shape === 'suisse') {
        let ins = inPoly(SWISS, u + (f - .5) * .05, w + (nf(x * .1, y * .1) - .5) * .05);
        if (ins && LAKES.some(([cx, cy, rx, ry]) => ((u - cx) / rx) ** 2 + ((w - cy) / ry) ** 2 < 1)) ins = false;
        e = ins ? .9 : .1; rock = ins && w > .38 && nm(x * .06, y * .06) > .66;
      } else {
        e = f - .55 * Math.pow(Math.max(Math.abs(2 * u - 1), Math.abs(2 * w - 1)), 3);
        if (def.shape === 'river' && Math.abs(nr(x * .025, y * .025) - .5) < .022 && nf(x * .07, y * .07) < .78) e = 0;   // rivières avec quelques gués
      }
      const t0 = e < (def.thr ?? .5) ? 1 : rock ? 5 : nm(x * .05, y * .05) > .7 ? 4 : nf(x * .08, y * .08) > .6 ? 3 : 0;
      const hh = (((x * 73856093) ^ (y * 19349663) ^ (def.seed * 83492791)) >>> 0) % 1000 / 1000;
      const t = (t0 === 3 && hh < 0.30) || (t0 === 0 && hh < 0.02) ? 6 : t0;      // 6 = petit arbre de 2 cases : on ne marche pas sur le tronc
      return { t, e, v: rng() };
    }));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const t = T[y][x];
      if (t.t === 1) { t.sh = [-2,-1,0,1,2].some(dy => [-2,-1,0,1,2].some(dx => T[y + dy]?.[x + dx] && T[y + dy][x + dx].t !== 1)); continue; }
      if (t.t !== 4 && t.t !== 5 && [[1,0],[-1,0],[0,1],[0,-1]].some(([dx, dy]) => T[y + dy]?.[x + dx]?.t === 1)) t.t = 2;
    }
    return T;
  },
  generate(n, id = CFG.map) {          // renvoie n positions de départ, sur toutes les terres (îles comprises)
    const def = MAPS.find(m => m.id === id) || MAPS[0], W = def.w || 360, H = def.h || 220;
    CFG.W = W; CFG.H = H; CFG.T = def.t || 8;      // chaque carte a sa taille (les géantes ont des cases plus petites)
    this.def = def; const T = this.tiles = this.build(def);
    // eaux : mer (grande étendue) ou lac (petite) — sert aux bateaux de pêche
    const wid = this.wid = new Int32Array(W * H).fill(-1), sizes = [];
    for (let k0 = 0; k0 < W * H; k0++) {
      if (wid[k0] >= 0 || T[(k0 / W) | 0][k0 % W].t !== 1) continue;
      const id = sizes.length, q = [k0]; wid[k0] = id;
      for (let i = 0; i < q.length; i++) { const c = q[i], cx = c % W, cy = (c / W) | 0; for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) { const nx = cx + dx, ny = cy + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const nk = ny * W + nx; if (wid[nk] < 0 && T[ny][nx].t === 1) { wid[nk] = id; q.push(nk); } } }
      sizes.push(q.length);
    }
    this.sea = new Set(sizes.map((s, i) => s >= 1500 ? i : -1).filter(i => i >= 0));
    const seen = new Set(), comps = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (!this.passable(x, y) || seen.has(y * W + x)) continue;
      const q = [[x, y]]; seen.add(y * W + x);
      for (let i = 0; i < q.length; i++) for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const nx = q[i][0] + dx, ny = q[i][1] + dy;
        if (this.passable(nx, ny) && !seen.has(ny * W + nx)) { seen.add(ny * W + nx); q.push([nx, ny]); }
      }
      comps.push(q);
    }
    comps.sort((a, b) => b.length - a.length);
    const usable = comps.filter(c => c.length >= 150), land = usable.length ? [].concat(...usable) : comps[0];      // les pays peuvent apparaître sur toutes les îles (on les relie avec les bateaux)
    n = Math.min(n, Math.max(2, Math.floor(land.length / 50)));   // petite carte : moins de pays
    // répartition équilibrée : chaque île reçoit des pays selon sa surface, puis dans chaque île les pays sont étalés de façon régulière (k-means)
    const groups = usable.length ? usable : [comps[0]], tot = groups.reduce((a, g) => a + g.length, 0), quota = groups.map(g => Math.max(0, Math.floor(n * g.length / tot)));
    let left = n - quota.reduce((a, c) => a + c, 0);
    groups.map((g, i) => [i, n * g.length / tot - quota[i]]).sort((a, c) => c[1] - a[1]).forEach(([i]) => { if (left > 0) { quota[i]++; left--; } });
    const cap0 = groups.map(g => Math.max(1, Math.floor(g.length / 50)));
    for (let i = 0; i < groups.length; i++) if (quota[i] > cap0[i]) { left += quota[i] - cap0[i]; quota[i] = cap0[i]; }
    for (let i = 0; left > 0 && i < 4 * groups.length; i++) { const g = i % groups.length; if (quota[g] < cap0[g]) { quota[g]++; left--; } }
    const sp = [];
    groups.forEach((g, gi) => {
      const m = quota[gi]; if (m <= 0) return;
      let cand = [];
      const landish = (x, y) => this.inb(x, y) && T[y][x].t !== 1 && T[y][x].t !== 5;      // la capitale (20×20) : on évite l'eau et les montagnes, les arbres seront coupés
      for (const o of [10, 7, 4, 2, 1, 0]) {
        cand = g.filter(([x, y]) => (T[y][x].t === 0 || T[y][x].t === 3) && (() => { const ok = o >= 4 ? landish : (a, b) => this.passable(a, b); for (let dy = -o; dy <= o; dy++) for (let dx = -o; dx <= o; dx++) if (!ok(x + dx, y + dy)) return false; return true; })()).map(([x, y]) => ({ x, y }));
        if (cand.length >= m * 8) break;
      }
      if (cand.length < m) cand = g.map(([x, y]) => ({ x, y }));
      { const c2 = cand.filter(c => c.x >= 3 && c.y >= 3 && c.x <= W - 6 && c.y <= H - 6); if (c2.length) cand = c2; }      // le château (4x4) doit rester dans la carte
      const st = cand.length > 4000 ? 2 : 1, pts = g.filter((_, i) => i % st === 0);
      const dmin = new Float32Array(cand.length).fill(1e9), cs = []; let pick = rnd(0, cand.length - 1);
      while (cs.length < Math.min(m, cand.length)) {      // départ : points très espacés
        const c = cand[pick]; cs.push(c); let bi = 0, bd = -1;
        for (let i = 0; i < cand.length; i++) { const d = Math.hypot(cand[i].x - c.x, cand[i].y - c.y); if (d < dmin[i]) dmin[i] = d; if (dmin[i] > bd) { bd = dmin[i]; bi = i; } }
        pick = bi;
      }
      for (let it = 0; it < 8 && cs.length > 1; it++) {      // on recentre chaque pays au milieu de sa zone
        const sx = new Float64Array(cs.length), sy = new Float64Array(cs.length), cn = new Int32Array(cs.length);
        for (const [x, y] of pts) { let b = 0, bd = 1e9; for (let j = 0; j < cs.length; j++) { const d = (cs[j].x - x) ** 2 + (cs[j].y - y) ** 2; if (d < bd) { bd = d; b = j; } } sx[b] += x; sy[b] += y; cn[b]++; }
        const best = new Float64Array(cs.length).fill(1e18), bp = cs.slice();
        for (const c of cand) { let b = 0, bd = 1e9; for (let j = 0; j < cs.length; j++) { const d = (cs[j].x - c.x) ** 2 + (cs[j].y - c.y) ** 2; if (d < bd) { bd = d; b = j; } } if (!cn[b]) continue; const d2 = (c.x - sx[b] / cn[b]) ** 2 + (c.y - sy[b] / cn[b]) ** 2; if (d2 < best[b]) { best[b] = d2; bp[b] = c; } }
        if (new Set(bp.map(c => c.y * W + c.x)).size < bp.length) break;
        for (let j = 0; j < cs.length; j++) cs[j] = bp[j];
      }
      for (let i = 1; i < cs.length; i++) {      // deux châteaux ne doivent jamais se toucher : on déplace celui qui gêne vers le point le plus libre
        if (!cs.some((c, j) => j < i && Math.hypot(c.x - cs[i].x, c.y - cs[i].y) < 5.5)) continue;
        let bc = cs[i], bd = -1;
        const stp = Math.max(1, Math.floor(cand.length / 500));
        for (let ci = 0; ci < cand.length; ci += stp) { const c = cand[ci]; let d = 1e9; for (let j = 0; j < cs.length; j++) if (j !== i) { const e = Math.hypot(cs[j].x - c.x, cs[j].y - c.y); if (e < d) d = e; } if (d > bd) { bd = d; bc = c; } }
        cs[i] = bc;
      }
      sp.push(...cs);
    });
    for (let i = sp.length - 1; i > 0; i--) { const j = rnd(0, i); [sp[i], sp[j]] = [sp[j], sp[i]]; }      // le joueur peut tomber n'importe où
    return sp;
  },
  capOfTiles(T, W, H) {      // combien de bots les terres peuvent-elles accueillir ? (îles comprises)
    const seen = new Uint8Array(W * H); let best = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const k0 = y * W + x; if (seen[k0] || T[y][x].t === 1 || T[y][x].t === 5 || T[y][x].t === 6) continue;
      const q = [k0]; seen[k0] = 1;
      for (let i = 0; i < q.length; i++) {
        const c = q[i], cx = c % W, cy = (c / W) | 0;
        for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) { const nx = cx + dx, ny = cy + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const nk = ny * W + nx; if (!seen[nk] && T[ny][nx].t !== 1 && T[ny][nx].t !== 5 && T[ny][nx].t !== 6) { seen[nk] = 1; q.push(nk); } }
      }
      if (q.length >= 150) best += q.length;      // toutes les îles comptent
    }
    return Math.max(1, Math.min(400, Math.floor(best / 50) - 1));
  },
  claimable(x, y) { return this.inb(x, y) && this.tiles[y][x].t !== 1; },    // le terrain peut s'étendre sous les arbres et les rochers, pas sur l'eau
  nearWater(x, y) { return [[1,0],[-1,0],[0,1],[0,-1]].some(([dx, dy]) => this.inb(x + dx, y + dy) && this.tiles[y + dy][x + dx].t === 1); },
  inb(x, y) { return x >= 0 && y >= 0 && x < CFG.W && y < CFG.H; },
  passable(x, y) { return this.inb(x, y) && this.tiles[y][x].t !== 1 && this.tiles[y][x].t !== 5 && this.tiles[y][x].t !== 6; }
};
