// 📖 CHAPITRE 2 — 1914 (soldats, maisons, mitrailleuses, canons, guerres déclarées...). Les chars (🛡️) restent privés (window.CREATIF).
(function () {
  const W = 90, H = 160, GY = 112, irnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a, rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const PAL = { y: '#ffd34d', s: '#f1c27d', r: '#c1121f', w: '#f4f4f4', k: '#222', g: '#6b705c', h: '#5a5f4a', n: '#6a4220', m: '#8a8f78', b: '#1c2230' };
  const KING = ['.y.y.y.', '.yyyyy.', '..sss..', '..sss..', '.rwwwr.', 'rrrrrrr', 'srrrrrs', '.rrrrr.', '.rr.rr.', '.kk.kk.'];
  const PRES = ['..kkk..', '.kkkkk.', '..sss..', '..sss..', '.bwrwb.', 'bbbrbbb', 'sbbrbbs', '.bbrbb.', '.bb.bb.', '.kk.kk.'];      // le roi en costume-cravate de président
  const GEN = ['..hhhh..', '.hhhhhh.', '.hhhhhh.', '..ssss..', '..sksk..', '..ssss..', '.gggggg.', 'gggnggg.', 'sgggggs.', '.gggggg.', '.gg..gg.', '.kk..kk.'];
  const DIALOG = [
    ['gen', 'Majesté, les royaumes du monde sont entrés en guerre.'],
    ['king', 'Une guerre ? Mais pourquoi ?'],
    ['gen', 'Les alliances se sont enflammées l’une après l’autre. Tout le monde se bat, des montagnes jusqu’à la mer.'],
    ['king', 'Alors mon royaume doit se préparer… Mais notre technologie est trop basse.'],
    ['gen', 'Ne vous inquiétez pas, Majesté. J’ai une idée.', 'unlock'],
    ['gen', 'Nos soldats creusent déjà des tranchées, et nos ingénieurs ont tout ce qu’il faut pour des bateaux, des canons et des alliés.'],
    ['king', 'Nous les aurons. Je ne perdrai pas mon royaume une deuxième fois.'],
    ['gen', 'Une guerre ne se gagne pas qu’avec la force, Majesté. Il faudra savoir s’allier.'],
    ['gen', 'Mais avant de commencer, vous devez vous changer. Une cape et une couronne, ce n’est plus de mise en 1914.'],
    ['king', 'Me changer ? Et en quoi, je vous prie ?'],
    ['gen', 'Tenez, Majesté : votre nouvel habit.', 'suit'],
    ['king', 'Un costume et une cravate… de président ?! Je dois avouer que ça me va plutôt bien. Au travail !']
  ];
  let ov, cv, cx, titleEl, sub, box, spk, txt, nxt, raf, snd;
  function css() {
    const s = document.createElement('style'); s.textContent = '#c2{position:fixed;inset:0;z-index:61;display:none;background:#000;overflow:hidden;transition:opacity .9s}#c2.out{opacity:0}#c2 canvas{position:absolute;left:50%;top:0;height:100%;max-width:100%;aspect-ratio:9/16;transform:translateX(-50%);image-rendering:pixelated}#c2t{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;font:900 32px "Palatino Linotype",Georgia,serif;letter-spacing:8px;color:#d9c9a0;text-shadow:0 3px 6px #000;text-transform:uppercase;text-align:center;opacity:0}#c2t small{font-size:20px;letter-spacing:6px;margin-top:10px;color:#a89868}#c2box{position:absolute;left:10px;right:10px;bottom:calc(14px + env(safe-area-inset-bottom,0px));display:none;background:linear-gradient(#e9e1c8,#c9bd96);border:4px solid #3d3a2a;border-radius:10px;padding:12px 14px 14px;box-shadow:0 6px 16px #000c;color:#2a2616;font-family:"Palatino Linotype",Georgia,serif}#c2spk{position:absolute;top:-16px;left:12px;background:#3d3a2a;color:#e9e1c8;border:3px solid #a89868;border-radius:6px;padding:2px 10px;font-size:13px;letter-spacing:1px}#c2tx{margin:6px 0 0;font-size:16px;line-height:1.35;min-height:66px;font-weight:700}#c2nx{position:absolute;right:12px;bottom:6px;color:#7a2a1a;font-style:normal;visibility:hidden}';
    document.head.append(s);
  }
  function buildCine() {
    css(); ov = document.createElement('div'); ov.id = 'c2';
    ov.innerHTML = '<canvas width="' + W + '" height="' + H + '"></canvas><div id="c2t" class="notr"></div><div id="c2box"><b id="c2spk" class="notr"></b><p id="c2tx" class="notr"></p><i id="c2nx">▶</i></div>';
    document.body.append(ov); cv = ov.querySelector('canvas'); cx = cv.getContext('2d'); titleEl = ov.querySelector('#c2t'); box = ov.querySelector('#c2box'); spk = ov.querySelector('#c2spk'); txt = ov.querySelector('#c2tx'); nxt = ov.querySelector('#c2nx');
  }
  function audio() {      // vent, grondement lointain du canon, petits « clics » de machine à écrire
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    const ac = new AC(), muted = !!Save.get('mute', false), master = ac.createGain(); master.gain.value = Save.get('vol', 1) * (muted ? 0 : 1); master.connect(ac.destination);
    const nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const noise = () => { const s = ac.createBufferSource(); s.buffer = nb; s.loop = true; return s; };
    const w = noise(), wf = ac.createBiquadFilter(), wg = ac.createGain(); wf.type = 'bandpass'; wf.frequency.value = 300; wg.gain.value = 0.12; w.connect(wf); wf.connect(wg); wg.connect(master); w.start();
    return {
      boom() { const t = ac.currentTime, s = noise(), f = ac.createBiquadFilter(), g = ac.createGain(), o = ac.createOscillator(), og = ac.createGain(); f.type = 'lowpass'; f.frequency.value = 200; g.gain.setValueAtTime(0.7, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.8); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + 2); o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(30, t + 1.6); og.gain.setValueAtTime(0.5, t); og.gain.exponentialRampToValueAtTime(0.0001, t + 1.6); o.connect(og); og.connect(master); o.start(t); o.stop(t + 1.8); },
      blip(gen) { const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = 'square'; o.frequency.setValueAtTime((gen ? 120 : 260) + rnd(-12, 12), t); g.gain.setValueAtTime(0.1, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07); o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.08); },
      stop() { master.gain.setTargetAtTime(0.0001, ac.currentTime, 0.4); setTimeout(() => { try { ac.close(); } catch (e) {} }, 1500); }
    };
  }
  const spr = (x, y, rows) => rows.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') { cx.fillStyle = PAL[c] || '#f0f'; cx.fillRect(Math.round(x) + i, Math.round(y) + j, 1, 1); } }));
  function scene(t, flash, stars) {
    const g = cx.createLinearGradient(0, 0, 0, GY); g.addColorStop(0, '#0d1020'); g.addColorStop(1, '#3a3040'); cx.fillStyle = g; cx.fillRect(0, 0, W, GY);
    cx.fillStyle = '#cfd6e6'; for (const s of stars) cx.fillRect(s[0], s[1], 1, 1);
    cx.fillStyle = '#e8e4cf'; cx.beginPath(); cx.arc(70, 22, 6, 0, 7); cx.fill(); cx.fillStyle = '#0d1020'; cx.beginPath(); cx.arc(73, 20, 5, 0, 7); cx.fill();
    cx.fillStyle = '#241f2b'; for (let x = 0; x < W; x++) { const h = 8 + 4 * Math.sin(x * 0.15) + 3 * Math.sin(x * 0.4); cx.fillRect(x, GY - h, 1, h); }      // collines lointaines
    if (flash > 0) { cx.fillStyle = 'rgba(255,170,80,' + flash * 0.55 + ')'; cx.fillRect(0, GY - 26, W, 26); }
    cx.fillStyle = '#2d3524'; cx.fillRect(0, GY, W, H - GY); cx.fillStyle = 'rgba(0,0,0,.2)'; for (let y = GY + 6; y < H; y += 9) cx.fillRect(0, y, W, 3);
    cx.fillStyle = '#17140e'; cx.fillRect(0, GY + 8, W, 9); cx.fillStyle = '#4b3a22'; for (let x = 0; x < W; x += 6) cx.fillRect(x, GY + 6, 4, 3);      // tranchée + sacs de sable
    cx.strokeStyle = '#555'; cx.lineWidth = 0.6; cx.beginPath(); for (let x = 4; x < 56; x += 6) { cx.moveTo(x, GY - 3); cx.lineTo(x + 3, GY - 7); cx.lineTo(x + 6, GY - 3); } cx.stroke(); cx.fillStyle = '#3a2a1a'; for (const x of [4, 22, 40, 58]) cx.fillRect(x, GY - 8, 1, 8);      // barbelés
    const sx = (t * 14) % 140 - 25; cx.fillStyle = 'rgba(255,245,190,0.10)'; cx.beginPath(); cx.moveTo(sx, GY + 8); cx.lineTo(sx - 12, 0); cx.lineTo(sx + 12, 0); cx.closePath(); cx.fill();      // projecteur
  }
  function play(onDone) {
    if (!ov) buildCine();
    ov.style.display = 'block'; ov.style.background = '#000'; ov.classList.remove('out'); cv.style.opacity = 0; box.style.display = 'none';
    titleEl.style.opacity = 0; titleEl.innerHTML = trStr('CHAPITRE 2') + '<small class="notr">1914</small>';
    try { snd = audio(); } catch (e) { snd = null; }
    const stars = Array.from({ length: 40 }, () => [Math.floor(rnd(0, W)), Math.floor(rnd(0, 60))]);
    let unT = 0, t0 = performance.now(), phase = 'story', dlg = 0, typed = 0, line = '', flash = 0, nextBoom = 6, fin = false, endT = 0, suit = false;
    const setLine = () => { const [who, s, fl] = DIALOG[dlg]; if (fl === 'suit' && !suit) { suit = true; flash = 1; snd && snd.boom(); } spk.textContent = who === 'gen' ? trStr('Le général') : (Save.get('name', '') || 'Joueur'); line = trStr(s); typed = 0; txt.textContent = ''; nxt.style.visibility = 'hidden'; };
    ov.onclick = () => { if (phase !== 'talk') return; if (typed < line.length) { typed = line.length; txt.textContent = line; nxt.style.visibility = 'visible'; return; } if (DIALOG[dlg][2] === 'unlock') { phase = 'unlock'; box.style.display = 'none'; unT = performance.now(); Save.set('ch2tech', true); addCh2(); snd && snd.boom(); titleEl.innerHTML = '🔓<small class="notr">' + trStr('TECHNOLOGIES DU CHAPITRE 2 DÉBLOQUÉES') + '</small>'; titleEl.style.fontSize = '30px'; titleEl.querySelector('small').style.cssText = 'font-size:15px;letter-spacing:3px;padding:0 14px'; return; } dlg++; if (dlg >= DIALOG.length) { phase = 'end'; box.style.display = 'none'; endT = performance.now(); titleEl.innerHTML = trStr('CHAPITRE 2') + '<small class="notr">' + trStr('1914') + '</small>'; return; } setLine(); };
    function frame(now) {
      const t = (now - t0) / 1000; raf = requestAnimationFrame(frame); cx.clearRect(0, 0, W, H);
      if (t < 4) { cv.style.opacity = 0; titleEl.style.opacity = t < 0.8 ? t / 0.8 : t > 3.2 ? Math.max(0, (4 - t) / 0.8) : 1; return; }
      if (phase === 'unlock') { const m = (now - unT) / 1000; scene(t, flash, stars); spr(30, GY - 11, suit ? PRES : KING); spr(52, GY - 13, GEN); cx.fillStyle = 'rgba(255,215,120,' + clamp(0.5 - Math.abs(m - 0.6) * 0.6, 0, 0.5) + ')'; cx.fillRect(0, 0, W, H); titleEl.style.opacity = clamp(m / 0.6, 0, 1) * (m > 3 ? clamp(3.8 - m, 0, 1) : 1); if (m > 3.8) { phase = 'talk'; titleEl.style.opacity = 0; titleEl.style.fontSize = ''; titleEl.innerHTML = ''; box.style.display = 'block'; dlg++; setLine(); } return; }
      if (phase === 'end') { const m = (now - endT) / 1000; cv.style.opacity = Math.max(0, 1 - m / 1.5); titleEl.style.opacity = clamp((m - 1) / 1, 0, 1) * (m > 4 ? clamp(5 - m, 0, 1) : 1); if (m > 5.2 && !fin) { fin = true; cancelAnimationFrame(raf); ov.classList.add('out'); setTimeout(() => { ov.style.display = 'none'; ov.classList.remove('out'); snd && snd.stop(); snd = null; onDone && onDone(); }, 900); } return; }
      titleEl.style.opacity = 0; cv.style.opacity = clamp((t - 4) / 1.2, 0, 1);
      if (t > nextBoom) { flash = 1; nextBoom = t + rnd(4, 8); snd && setTimeout(() => snd.boom(), 400); }
      scene(t, flash, stars); flash = Math.max(0, flash - 0.04);
      spr(30, GY - 11, suit ? PRES : KING); spr(52, GY - 13, GEN);
      if (phase === 'story' && t > 7) { phase = 'talk'; box.style.display = 'block'; setLine(); }
    }
    const tw = setInterval(() => { if (fin) return clearInterval(tw); if (phase !== 'talk' || typed >= line.length) return; typed++; txt.textContent = line.slice(0, typed); if (snd && line[typed - 1] !== ' ') snd.blip(DIALOG[dlg][0] === 'gen'); if (typed >= line.length) nxt.style.visibility = 'visible'; }, 32);
    raf = requestAnimationFrame(frame);
  }

  // ===== 🎖️ Skins de soldats 1914 (inspirés des uniformes de l'époque) : apparaissent dans la boutique après le déblocage du chapitre 2 =====
  SKSPR.poilu = ['.....hh.....', '...hhhHhh...', '..hhhhHhhh..', '..dddddddd..', '...sessesS.w', '...snnnnns.w', '..cccccccc.g', '.scccbbccc.g', '.sccCbbCcc.g', '..cccccccc.n', '..cCccccCc.n', '..rrrrrrrr.n', '..rRr..rRr..', '.kkk....kkk.'];      // Poilu : casque Adrian bleu horizon à cimier, moustache, capote croisée, pantalon garance, fusil Lebel + baïonnette
  SKSPR.tommy = ['...mmmmmm...', '..mmMmmmmm..', '.mmmmmmmmmm.', '..ddssssdd..', '...sessesS.w', '...ssssss..w', '..tttttttt.g', '.stYtTTtYt.g', '.sttyTTytt.g', '..tttttttt.n', '..tTttttTt.n', '..tttttttt.n', '..ppp..ppp..', '.kkk....kkk.'];      // Tommy : casque Brodie à large bord, tunique kaki, bretelles de ceinturon, bandes molletières, fusil Lee-Enfield
  SKSPR.pointe = ['.....yy.....', '....yHHy....', '...HHHHHH...', '..HHYHHYHH..', '...sessesS.w', '...snnnnns.w', '..uuuuuuuu.g', '.suuuYYuuu.g', '.suuUYYUuu.g', '..uuuuuuuu.n', '..uUuuuuUu.n', '..uuuuuuuu.n', '..uuu..uuu..', '.kkk....kkk.'];      // Soldat allemand : casque à pointe (Pickelhaube) avec plaque dorée, capote feldgrau, boucle de ceinturon, fusil Mauser
  Object.assign(SKPALS, { poilu: { h: '#5f87b5', H: '#8fb0d4', d: '#3d5d86', c: '#7ea0c6', C: '#5f84ad', r: '#c0392b', R: '#8f2a20', n: '#6a4220', S: '#d9a566', k: '#1a1a1a', g: '#8a8f98', w: '#e8eef5' }, tommy: { m: '#6f6b3c', M: '#8a8550', d: '#3e3b22', t: '#a89a5a', T: '#8f8247', Y: '#c9b87a', y: '#7a5a2a', p: '#7d7442', n: '#6a4220', S: '#d9a566', k: '#2a2418', g: '#8a8f98', w: '#e8eef5' }, pointe: { H: '#8a9099', Y: '#e6b422', y: '#e6b422', u: '#707870', U: '#565d56', n: '#6a4220', S: '#d9a566', k: '#1a1a1a', g: '#8a8f98', w: '#e8eef5' } });
  [SKSPR.poilu, SKSPR.tommy, SKSPR.pointe].forEach(g => g.forEach(r => { if (r.length !== 12) console.warn('longueur', r.length, r); }));
  // fusils plus réalistes : baïonnette, canon, culasse (verrou) et crosse en bois ; une main tient le fusil
  { const R = (sp, col) => sp.map((r, i) => r.slice(0, 11) + col[i]), seq = { poilu: '.wwwwgggBnnnn.', tommy: '..wwggggBnnnn.', pointe: '...wwgggBnnnn.' };
    for (const k of ['poilu', 'tommy', 'pointe']) { SKSPR[k] = R(SKSPR[k], [...seq[k].padEnd(14, '.')]); SKSPR[k][7] = SKSPR[k][7].slice(0, 10) + 'S' + SKSPR[k][7][11]; } }
  for (const k of ['poilu', 'tommy', 'pointe']) SKPALS[k].B = '#3a3a3a';
  // ===== 2 soldats de plus : officier français (képi, sabre) et soldat allemand au casque d'acier (Stahlhelm, modèle 1916) =====
  { const mk = (body, c10, c11) => body.map((r, i) => r.padEnd(10, '.').slice(0, 10) + (c10[i] || '.') + (c11[i] || '.'));
    const none = {}, sab = { 2: 'w', 3: 'w', 4: 'w', 5: 'w', 6: 'w', 7: 'y', 8: 'n' }, gun = { 3: 'w', 4: 'w', 5: 'g', 6: 'g', 7: 'g', 8: 'B', 9: 'n', 10: 'n', 11: 'n', 12: 'n' };
    SKSPR.officier = mk(['....rrrr..', '...rrrrrr.', '...hhhhhh.', '..kkkkkkkk', '...sessesS', '...snnnnns', '..cccccccc', '.sccyccycc', '.sccyccycc', '..cccccccc', '..cCccccCc', '..cccccccc', '..rrr..rrr', '.kkk...kkk'], { 7: 'S' }, sab);
    SKSPR.stahl = mk(['...HHHHH..', '..HHHHHHH.', '.HHHHHHHHH', '..HHdddHH.', '...sessesS', '...ssSssss', '..uuuuuuuu', '.suuUuuUuu', '.suuuUUuuu', '..uuYYYYuu', '..uUuuuuUu', '..uuuuuuuu', '..uuu..uuu', '.kkk...kkk'], { 7: 'S' }, gun);
    Object.assign(SKPALS, { officier: { r: '#c0392b', h: '#2f4a78', k: '#1a1a1a', c: '#4d6a9c', C: '#394f78', y: '#e6b422', n: '#6a4220', S: '#d9a566', w: '#e8eef5' }, stahl: { H: '#7d8590', d: '#4a5058', u: '#707870', U: '#565d56', Y: '#b8923a', n: '#6a4220', S: '#d9a566', k: '#1a1a1a', g: '#8a8f98', w: '#e8eef5', B: '#3a3a3a' } });
    [SKSPR.officier, SKSPR.stahl].forEach(g => g.forEach(r => { if (r.length !== 12) console.warn('longueur', r.length, r); })); }
  // ===== 🎨 Soldats 1914 redessinés (18×22 pixels : contour, ombres, casque, boutons, ceinturon, fusil) + COULEUR DU PAYS (bande de casque, brassards, épaulettes, pennon de fusil) =====
  { const NS = {"pointe": [".......OYYO....O..", "......OOYYOO..OwOO", ".....OHHhhhhO.Owbb", "....OhHHyYhhdOOwbb", "....ObbbbbbbbOOwbO", "...ODDDDDDDDDDOgO.", "....ODEssEssSOOgO.", "...OsDessessDSOgO.", "....ODnnSnnnDOOgO.", "...OOSssmsssSOOgO.", "..OvUvrrSSrrDuUBgO", "..ObbvvuYUuUDbbBO.", "..ObbvvuUYuUDbbnO.", "..ObbvvuYUuUDbsSO.", "..OvUvnnUUnnDOSSNO", "..OSSBBBYYBBBOOnNO", "...OOTtTOOTtTOOnNO", "....OTtTOOTtTOOnNO", "....OTtTOOTtTOOnNO", "...OKKkkOOKKkkOOO.", "...OzzzzOOzzzzO...", "....OOOO..OOOO...."], "poilu": ["........OO.....O..", "......OODDOO..OwOO", ".....OhDDDDhO.Owbb", ".....OHHYhhhdOOwbb", "....OHHhYYhhddOwbO", "...OHHbbbbbbbbOgO.", "...OdddssEssSOOgO.", "...OssessessSSOgO.", "....OsnnSnnnSOOgO.", "...OOSssmsssSOOgO.", "..OvUvbbUUbbDuUBgO", "..ObbvvYUUYUDbbBO.", "..ObbvvuUUuUDbbnO.", "..ObbvvYUUYUDbsSO.", "..OvUvvuUUuUDOSSNO", "..OSSBBBUUBBBOOnNO", "...OOvvuUUuUUOOnNO", "....OvvuUUuUUOOnNO", "....ORrrOORrrOOnNO", "...OKKkkOOKKkkOOO.", "...OzzzzOOzzzzO...", "....OOOO..OOOO...."], "tommy": ["..................", "......OOOOOO...OOO", ".....OHHHhhhO.Owbb", "...OOHHHhhhhdOOwbb", "..OHHHHhhhhhdddwbO", "...ObbbbbbbbbbOwO.", "....OsEssEssSOOgO.", "...OsyessessySOgO.", "....OysnnnnsyOOgO.", "...OOSssmsssSOOgO.", "..OvUvYbuubyDuUgO.", "..ObbvvYuuyUDbbBgO", "..ObbvvuYyuUDbbBO.", "..ObbvvuyYuUDbsSO.", "..OvUvvyuuYUDOSSO.", "..OSSYYYYyYYYOOnNO", "...OOTtTOOtTtOOnNO", "....OtTtOOTtTOOnNO", "....OyyyOOyyyOOnNO", "...OKKkkOOKKkkOOO.", "...OzzzzOOzzzzO...", "....OOOO..OOOO...."], "stahl": ["......OOOOOO...O..", ".....OHHHhhhO.OwOO", "...OOHHHhhhhdOOwbb", "..OYHHHhhhhhddYwbb", "...ObbbbbbbbbbOwbO", "..ODDDDDDDDDDDDgO.", "...ODEEEEEEEEDOgO.", "...ODsessessSDOgO.", "....OsssSsssSDOgO.", "...OOSssmsssSOOgO.", "..OvUvrSSSSbDuUBgO", "..ObbvBuYUuUDbbBO.", "..ObbvvBUUuUDbbnO.", "..ObbvvuBUNNNbsSO.", "..OvUvvuUBnYnOSSNO", "..OSSBBBYYBBBOOnNO", "...OOtttOOtttOOnNO", "....OtttOOtttOOnNO", "....OTTTOOTTTOOnNO", "...OKKkkOOKKkkOOO.", "...OzzzzOOzzzzO...", "....OOOO..OOOO...."], "officier": ["...............O..", ".....OOOOOOOO.OgOO", "....OqqrrrrrrOOwbb", "....OrrrrrrrROOwbb", "....ObbbbbbbbOOwbO", "...OkkkkkkkkkkOwO.", "....OsEssEssSOOwO.", "...OssessessSSOwO.", "....OsNNSNNNSOOwO.", "...OOSssmsssSOOwO.", "..OvYYbbUUbbYYUwO.", "..ObbvvYUUYUDbbwO.", "..ObbvvuUUuUDbbYYO", "..ObbvvYUUYUDbSYO.", "..OvUvvuUUuUDOSYO.", "..OSSBBBYYBBBOOnO.", "...OOvvuuuuUUO.O..", "....OvvuuuuUUO....", "....OrrrOOrrrO....", "...OKKkkOOKKkkO...", "...OzzzzOOzzzzO...", "....OOOO..OOOO...."]}, NP = {"pointe": {"s": "#e8b98a", "S": "#c48f64", "E": "#a8744e", "e": "#1c120c", "m": "#7a3322", "n": "#5a3a20", "N": "#3e2812", "k": "#2a1f16", "K": "#3d2e22", "z": "#171210", "g": "#9aa0aa", "w": "#eef3f8", "B": "#2a1f16", "Y": "#e6b422", "y": "#b8861a", "O": "#150f0b", "u": "#76806f", "v": "#93a08a", "U": "#59644f", "D": "#2a2d2a", "h": "#2f3036", "H": "#55565f", "d": "#1c1d22", "r": "#b83a30", "t": "#6a7366", "T": "#505a4c"}, "poilu": {"s": "#e8b98a", "S": "#c48f64", "E": "#a8744e", "e": "#1c120c", "m": "#7a3322", "n": "#5a3a20", "N": "#3e2812", "k": "#2a1f16", "K": "#3d2e22", "z": "#171210", "g": "#9aa0aa", "w": "#eef3f8", "B": "#3b2a1a", "Y": "#e6c13a", "y": "#a8842a", "O": "#150f0b", "u": "#6f93bd", "v": "#8fb0d4", "U": "#52759f", "D": "#3f5e86", "h": "#5f87b5", "H": "#9bbad9", "d": "#43648f", "r": "#c0392b", "R": "#8f2a20", "p": "#c0392b", "pv": "#d9503f", "pd": "#8f2a20"}, "tommy": {"s": "#e8b98a", "S": "#c48f64", "E": "#a8744e", "e": "#1c120c", "m": "#7a3322", "n": "#5a3a20", "N": "#3e2812", "k": "#2a1f16", "K": "#3d2e22", "z": "#171210", "g": "#9aa0aa", "w": "#eef3f8", "B": "#4a3a20", "Y": "#7a6238", "y": "#6a5530", "O": "#150f0b", "u": "#a89a5a", "v": "#c2b676", "U": "#867a43", "D": "#6a6034", "h": "#7a7544", "H": "#9a9460", "d": "#575330", "D2": "#000", "t": "#8f8247", "T": "#6f6535", "p": "#8f8247"}, "stahl": {"s": "#e8b98a", "S": "#c48f64", "E": "#a8744e", "e": "#1c120c", "m": "#7a3322", "n": "#5a3a20", "N": "#3e2812", "k": "#2a1f16", "K": "#3d2e22", "z": "#171210", "g": "#9aa0aa", "w": "#eef3f8", "B": "#2a1f16", "Y": "#c9a43a", "y": "#a8842a", "O": "#150f0b", "u": "#6f7870", "v": "#8a948b", "U": "#525a53", "D": "#3f464f", "h": "#7d8590", "H": "#a8b0ba", "d": "#59606a", "r": "#b83a30", "t": "#656e66", "T": "#4c534c"}, "officier": {"s": "#e8b98a", "S": "#c48f64", "E": "#a8744e", "e": "#1c120c", "m": "#7a3322", "n": "#5a3a20", "N": "#3e2812", "k": "#1a1a1a", "K": "#3d2e22", "z": "#171210", "g": "#9aa0aa", "w": "#eef3f8", "B": "#3b2a1a", "Y": "#f0c73a", "y": "#c9a22a", "O": "#150f0b", "u": "#4d6a9c", "v": "#6f8cbf", "U": "#374f7c", "D": "#2b3f66", "r": "#c0392b", "R": "#8f2a20", "h": "#2f4a78", "q": "#e05a4a", "p": "#c0392b", "pv": "#d9503f", "pd": "#8f2a20"}};
    for (const k in NS) { SKSPR[k] = NS[k]; SKPALS[k] = NP[k]; } }
  { const CG = {"nurse": ["......OOOOOO......", ".....OAAAaaaO.....", "....OaaaRRaaaO....", "...OAAaRRRRaaaO...", "...OAAaRRRRaAAO...", "...OassssssssAO...", "...OasssssssSAO...", "...OasessessSAO...", "...OasssSsssSAO...", "...OasssmsssSAO...", "..OvUvvuuuuUDuUO..", "..ObbvAaRRaADbbO..", "..ObbvARRRRaDbbO..", "..ObbvAARRaaDbbO..", "..OvUvAAaaaaDOO...", "..OSSBBBYYBBBO....", "...OOvAAaaNNNO....", "....OvAAaannnO....", "....OvAAaaaaUO....", "...OKkkkOOkkkkO...", "...OzkkkOOkkkzO...", "....OOOO..OOOO...."], "worker": ["..................", ".....OOOOOOO......", "....OhHHHhhhO.....", "....OHHHHhhhhO....", "...OhhhhhhhhhhO...", "...OddddddddddOOO.", "....OssssssESOwwwO", "...OssessessSSgggO", "....OsnnSnnsSOgggO", "...OOsEsmsEsSOOnO.", "..OvUAbbbbbbAuUnO.", "..ObbAuabbauAbbnO.", "..ObbAuaaaauAbbnO.", "..ObbvYuuuuYUbSSO.", "..OvUvvuUUuUUOSSO.", "..OSSBBBUUBBBOOO..", "...OOvuuOOuuUO....", "....OvuuOOuuUO....", "....OvuuOOuuUO....", "...OKKkkOOKKkkO...", "...OzzzzOOzzzzO...", "....OOOO..OOOO...."], "pilot": [".....OOOOOOO......", "....OhHHHhhhO.....", "....OHHHhhhhhO....", "...OhhhhhhhhhhO...", "...OhhhhhhhhhhO...", "...OhYYYYYYYYhO...", "...OhWWWYYWWWdO...", "...OhGeGYsGeGdO...", "...OhsssSsssSdO...", "...OhsssmsssSdO...", "..OvUbbbbbbbbbUO..", "..ObbfbbUUuUfbUO..", "..ObbvvuYUuUDubO..", "..ObUvvuUUuUDubO..", "..OvUvvuYUuUDOObO.", "..OSSBBBYYBBBOObO.", "...OOTttOOttDO.ObO", "...OKKkkOOKKkkO.O.", "...OkkkkOOkkkkO...", "...OkkkkOOkkkkO...", "...OzzzzOOzzzzO...", "....OOOO..OOOO...."]}, CP = {"nurse": {"s": "#e8b98a", "S": "#c48f64", "E": "#a8744e", "e": "#1c120c", "m": "#7a3322", "n": "#6a4a2a", "N": "#4a3018", "k": "#2a1f16", "K": "#3d2e22", "z": "#171210", "g": "#9aa0aa", "w": "#eef3f8", "B": "#3b2a1a", "Y": "#c9b27a", "y": "#a8842a", "O": "#150f0b", "u": "#6f7f93", "v": "#8d9db0", "U": "#52607a", "D": "#3f4a5e", "a": "#f4f4f4", "A": "#cfd3da", "R": "#d11f1f"}, "worker": {"s": "#e8b98a", "S": "#c48f64", "E": "#5a4a3a", "e": "#1c120c", "m": "#7a3322", "n": "#3a2a1a", "N": "#3e2812", "k": "#2a1f16", "K": "#3d2e22", "z": "#171210", "g": "#9aa0aa", "w": "#eef3f8", "B": "#3b2a1a", "Y": "#c9a24a", "y": "#a8842a", "O": "#150f0b", "u": "#4d6a9c", "v": "#6f8cbf", "U": "#374f7c", "D": "#2b3f66", "a": "#e8e0c8", "A": "#c4bba0", "h": "#6a6258", "H": "#8a8174", "d": "#403a32"}, "pilot": {"s": "#e8b98a", "S": "#c48f64", "E": "#a8744e", "e": "#1c120c", "m": "#7a3322", "n": "#5a3a20", "N": "#3e2812", "k": "#2a1f16", "K": "#3d2e22", "z": "#171210", "g": "#9aa0aa", "w": "#eef3f8", "B": "#3b2a1a", "Y": "#d9b13b", "y": "#a8842a", "O": "#150f0b", "u": "#8a5a30", "v": "#a8743e", "U": "#69421f", "D": "#4e3015", "f": "#e8e0cc", "F": "#c8bea6", "h": "#6b4423", "H": "#8d5f33", "d": "#4a2e16", "G": "#9ad0e8", "W": "#d8f1fb", "t": "#7a6a48", "T": "#5a4c30"}};      // villageois de 1914 (boutique) : infirmière, ouvrier, aviateur
    for (const k in CG) { SKSPR[k] = CG[k]; SKPALS[k] = CP[k]; } }
  const CH2SKINS = [      // rangés du moins puissant au plus puissant (plus il est fort, plus il coûte cher)
    { id: 'pointe', e: '🇩🇪', name: 'Soldats allemands · Casque à pointe', d: '⭐⭐ Puissance. Vieux casque à pointe de 1914, capote gris-vert et fusil.', price: 30, grp: 's', shop: 'r' },
    { id: 'poilu', e: '🇫🇷', name: 'Soldats français · Poilus', d: '⭐⭐ Puissance. Casque Adrian bleu horizon, capote et pantalon rouge, fusil à baïonnette.', price: 30, grp: 's', shop: 'r' },
    { id: 'tommy', e: '🇬🇧', name: 'Soldats britanniques · Tommies', d: '⭐⭐⭐ Puissance. Casque plat, uniforme kaki couleur terre des tranchées.', price: 35, grp: 's', shop: 'r' },
    { id: 'stahl', e: '🇩🇪', name: 'Soldats allemands · Casque d’acier', d: '⭐⭐⭐⭐ Puissance. Casque d’acier modèle 1916 (Stahlhelm), capote feldgrau, ceinturon et fusil.', price: 40, grp: 's', shop: 'r' },
    { id: 'officier', e: '🇫🇷', name: 'Soldats français · Officiers', d: '⭐⭐⭐⭐⭐ Puissance. Képi, capote bleue à boutons dorés et sabre : le plus puissant.', price: 50, grp: 's', shop: 'r' }
  ];
    // ===== 🏠 Maisons de 1914 (skins de maisons) : ferme française, maison allemande à colombages, maison bombardée =====
  const HSTYLES = ['maisonfr', 'maisonuk', 'maisonde', 'maisonflam', 'ruine'];
  function drawHouse1914(g, b, id, col, X0, Y0) {
    const T = CFG.T, w = b.w || 2, h = b.h || 2, ox = X0 === undefined ? T : X0, oy = Y0 === undefined ? T : Y0, bw = w * T, bh = h * T;
    const R = (x, y, ww, hh, c) => { g.fillStyle = c; const X = Math.round(ox + x * bw), Y = Math.round(oy + y * bh); g.fillRect(X, Y, Math.max(1, Math.round((x + ww) * bw) - Math.round(x * bw)), Math.max(1, Math.round((y + hh) * bh) - Math.round(y * bh))); };
    const win = (x, y, shutter) => { R(x, y, 0.16, 0.2, shutter || '#4a2f1c'); R(x + 0.03, y + 0.03, 0.10, 0.14, '#ffd98a'); R(x + 0.075, y + 0.03, 0.01, 0.14, '#4a2f1c'); };
    const flag = () => { R(0.46, 0.0, 0.02, 0.14, '#4a3a2a'); R(0.48, 0.0, 0.16, 0.08, col); };
    R(0.02, 0.9, 0.96, 0.1, 'rgba(0,0,0,.25)');
    if (id === 'maisonfr') {      // pierre beige, toit de tuiles rouges, volets bleus, cheminée
      R(0.08, 0.44, 0.84, 0.50, '#d8c9a3'); R(0.08, 0.44, 0.84, 0.03, '#efe3c2'); R(0.08, 0.84, 0.84, 0.10, '#8d8a80'); R(0.08, 0.44, 0.04, 0.5, '#bfae82'); R(0.88, 0.44, 0.04, 0.5, '#bfae82');
      R(0.04, 0.16, 0.92, 0.30, '#a84a32'); R(0.14, 0.08, 0.72, 0.10, '#a84a32'); R(0.22, 0.02, 0.56, 0.08, '#a84a32');
      for (let y = 0.1; y < 0.44; y += 0.07) R(0.05, y, 0.9, 0.012, '#7d3220'); R(0.04, 0.44, 0.92, 0.03, '#5a2418');
      R(0.72, 0.0, 0.09, 0.16, '#8d8a80'); R(0.72, 0.0, 0.09, 0.02, '#4a4a46');
      win(0.16, 0.54, '#4d6fa8'); win(0.68, 0.54, '#4d6fa8'); R(0.42, 0.6, 0.18, 0.34, '#5a3a1e'); R(0.42, 0.6, 0.18, 0.04, '#3a2412'); R(0.55, 0.78, 0.02, 0.03, '#e6b422');
    } else if (id === 'maisonde') {      // colombages blancs et bruns, toit sombre très pentu
      R(0.08, 0.40, 0.84, 0.54, '#ece6d2'); R(0.08, 0.86, 0.84, 0.08, '#7a756c');
      for (const x of [0.08, 0.30, 0.52, 0.70, 0.90]) R(x, 0.40, 0.03, 0.54, '#4a2f1c'); R(0.08, 0.40, 0.84, 0.03, '#4a2f1c'); R(0.08, 0.64, 0.84, 0.03, '#4a2f1c');
      for (let i = 0; i < 6; i++) { R(0.09 + i * 0.015, 0.64 - i * 0.04, 0.02, 0.04, '#4a2f1c'); R(0.74 + i * 0.012, 0.44 + i * 0.03, 0.02, 0.04, '#4a2f1c'); }
      R(0.02, 0.18, 0.96, 0.24, '#5c4a44'); R(0.12, 0.10, 0.76, 0.10, '#5c4a44'); R(0.24, 0.03, 0.52, 0.09, '#5c4a44'); R(0.02, 0.4, 0.96, 0.03, '#2e2420');
      for (let y = 0.1; y < 0.42; y += 0.065) R(0.03, y, 0.94, 0.012, '#3e302c');
      win(0.14, 0.50, '#4a2f1c'); win(0.68, 0.50, '#4a2f1c'); R(0.42, 0.62, 0.17, 0.32, '#4a2f1c'); R(0.43, 0.63, 0.15, 0.10, '#ffd98a'); flag();
    } else if (id === 'maisonuk') {      // cottage anglais : briques rouges, ardoises grises, cadres de fenêtres blancs, cheminée à deux conduits
      R(0.08, 0.42, 0.84, 0.52, '#a8553c'); for (let y = 0.46; y < 0.9; y += 0.08) R(0.08, y, 0.84, 0.012, '#7a3a28'); R(0.08, 0.86, 0.84, 0.08, '#6e6a64');
      R(0.04, 0.16, 0.92, 0.28, '#5f6670'); R(0.14, 0.08, 0.72, 0.10, '#5f6670'); R(0.24, 0.02, 0.52, 0.08, '#5f6670'); for (let y = 0.1; y < 0.42; y += 0.06) R(0.05, y, 0.9, 0.012, '#444a52'); R(0.04, 0.42, 0.92, 0.03, '#3a3f46');
      R(0.70, 0.0, 0.10, 0.16, '#8a4a34'); R(0.71, 0, 0.03, 0.03, '#3a2a20'); R(0.76, 0, 0.03, 0.03, '#3a2a20');
      R(0.14, 0.52, 0.18, 0.22, '#f2f2f2'); R(0.17, 0.55, 0.12, 0.16, '#ffd98a'); R(0.225, 0.55, 0.01, 0.16, '#f2f2f2'); R(0.17, 0.62, 0.12, 0.01, '#f2f2f2');
      R(0.68, 0.52, 0.18, 0.22, '#f2f2f2'); R(0.71, 0.55, 0.12, 0.16, '#ffd98a'); R(0.775, 0.55, 0.01, 0.16, '#f2f2f2'); R(0.71, 0.62, 0.12, 0.01, '#f2f2f2');
      R(0.42, 0.58, 0.18, 0.36, '#2f5d3a'); R(0.43, 0.59, 0.16, 0.10, '#ffd98a'); R(0.55, 0.78, 0.02, 0.03, '#e6b422'); flag();
    } else if (id === 'maisonflam') {      // maison flamande (type Ypres) : pignon à gradins, briques ocre, volets rouges et blancs
      const br = '#c9a36a', cap = '#efe3c2';
      R(0.08, 0.34, 0.84, 0.60, br); R(0.08, 0.86, 0.84, 0.08, '#7a756c');
      for (const [x, y, ww, hh] of [[0.08, 0.28, 0.84, 0.08], [0.16, 0.20, 0.68, 0.08], [0.24, 0.12, 0.52, 0.08], [0.32, 0.04, 0.36, 0.08], [0.42, 0.0, 0.16, 0.06]]) { R(x, y, ww, hh, br); R(x, y, ww, 0.015, cap); R(x, y, 0.015, hh, cap); R(x + ww - 0.015, y, 0.015, hh, cap); }
      for (let y = 0.4; y < 0.84; y += 0.1) R(0.08, y, 0.84, 0.012, '#a88650'); R(0.08, 0.34, 0.84, 0.02, '#5a3a1e');
      R(0.44, 0.10, 0.12, 0.14, '#3a2a1a'); R(0.46, 0.12, 0.08, 0.10, '#ffd98a');      // lucarne
      for (const x of [0.14, 0.68]) { R(x, 0.46, 0.18, 0.28, '#f2f2f2'); R(x + 0.03, 0.49, 0.12, 0.22, '#ffd98a'); R(x - 0.04, 0.46, 0.04, 0.28, '#c0392b'); R(x + 0.18, 0.46, 0.04, 0.28, '#f2f2f2'); R(x + 0.075, 0.49, 0.01, 0.22, '#f2f2f2'); }
      R(0.42, 0.62, 0.18, 0.32, '#3a2a1a'); R(0.43, 0.63, 0.16, 0.10, '#ffd98a'); flag();
    } else {      // maison bombardée : murs en partie écroulés, trou dans le toit, gravats et sacs de sable
      R(0.10, 0.42, 0.80, 0.52, '#9a958a'); R(0.10, 0.42, 0.18, 0.04, '#9a958a');
      R(0.10, 0.30, 0.22, 0.14, '#8a857a'); R(0.58, 0.36, 0.34, 0.08, '#8a857a'); R(0.34, 0.50, 0.24, 0.28, '#1a1814');
      R(0.06, 0.22, 0.36, 0.22, '#7a3a28'); R(0.06, 0.22, 0.36, 0.03, '#a84a32'); R(0.58, 0.28, 0.30, 0.16, '#7a3a28'); R(0.40, 0.26, 0.20, 0.18, '#1f1b17');
      for (const [x, y] of [[0.20, 0.54], [0.70, 0.60]]) { R(x, y, 0.14, 0.2, '#2a2620'); R(x + 0.03, y + 0.03, 0.08, 0.12, '#ff9a3a'); }      // fenêtres noircies, lueur d'incendie
      R(0.08, 0.80, 0.84, 0.14, '#7d7a70'); for (let i = 0; i < 8; i++) R(0.10 + i * 0.1, 0.78 + (i % 3) * 0.03, 0.08, 0.06, i % 2 ? '#6a675e' : '#8d8a80');      // gravats
      for (let i = 0; i < 5; i++) R(0.10 + i * 0.07, 0.88, 0.06, 0.06, i % 2 ? '#a89060' : '#8f7a4e'); flag();      // sacs de sable
      R(0.42, 0.62, 0.14, 0.18, '#3a2a1a');
    }
  }
  // vrais bâtiments (plus des skins) : 5 maisons de 1914 de plus en plus grandes
  const WH = [['wh1', 'maisonfr', 'Ferme française', 2, 2, 4, 30, 1, 0], ['wh2', 'maisonuk', 'Cottage britannique', 2, 2, 4, 60, 2, 100], ['wh3', 'maisonde', 'Maison à colombages', 2, 2, 5, 150, 3, 300], ['wh4', 'maisonflam', 'Maison belge à gradins', 3, 2, 6, 250, 4, 700], ['wh5', 'ruine', 'Grande maison bombardée', 3, 3, 9, 400, 5, 1500]];      // mêmes prix et même système que les maisons du chapitre 1 : la 1re est offerte
  const WHDESC = { wh1: 'Ferme en pierre beige, tuiles rouges, volets bleus', wh2: 'Cottage en briques rouges, ardoise grise', wh3: 'Colombages blancs et bruns, toit très pentu', wh4: 'Maison flamande, pignon à gradins, volets rouges et blancs', wh5: 'Grande maison en ruine : murs écroulés, gravats, sacs de sable' };
  const WHSTYLE = {}; WH.forEach(([id, st, name, w, h, cap, cost, tier]) => { WHSTYLE[id] = st; ITEMS[id] = { id, cat: 'house', tier, name, cost, hp: 80 + w * h * 12, w, h, cap, ww1: true }; });
  const _drawBuilding0 = drawBuilding; drawBuilding = (ctx, b, col) => WHSTYLE[b.type] ? drawHouse1914(ctx, b, WHSTYLE[b.type], col, b.x * CFG.T, b.y * CFG.T) : _drawBuilding0(ctx, b, col);
  const HOUSESKINS = [];
  const WWISKINS = [      // 🛒 skins de la boutique (en 💎) pour le chapitre 2 : villageois et maisons de la Grande Guerre
    { id: 'nurse', e: '🩺', name: 'Infirmières de 1914', d: 'Tes villageois deviennent des infirmières de la Croix-Rouge : voile blanc à croix rouge, grand tablier et brassards aux couleurs de ton pays.', price: 15, grp: 'v', shop: 'n' },
    { id: 'worker', e: '🔧', name: 'Ouvriers d’usine', d: 'Casquette plate, salopette bleue, visage noirci par la suie, marteau à la main et foulard aux couleurs de ton pays.', price: 15, grp: 'v', shop: 'n' },
    { id: 'pilot', e: '✈️', name: 'Aviateurs', d: 'Bonnet de cuir, grandes lunettes, blouson à col de fourrure, bottes hautes et longue écharpe aux couleurs de ton pays.', price: 20, grp: 'v', shop: 'n' },
    { id: 'hosp', e: '🏥', name: 'Maisons hôpital de campagne', d: 'Murs blanchis à la chaux, grande croix rouge sur le toit et fanion de la Croix-Rouge.', price: 25, grp: 'h', shop: 'n' },
    { id: 'camo', e: '🌿', name: 'Maisons camouflées', d: 'Murs et toits peints en taches vertes et brunes, filet de camouflage et sacs de sable.', price: 25, grp: 'h', shop: 'n' },
    { id: 'ruin', e: '💥', name: 'Maisons bombardées', d: 'Toit éventré, murs fissurés, suie, fumée et tas de gravats : la guerre est passée par là (juste pour le style).', price: 20, grp: 'h', shop: 'n' }
  ], VSK = ['nurse', 'worker', 'pilot'], HSK = ['hosp', 'camo', 'ruin'];
  const RCOST = { pointe: 0, poilu: 400, tommy: 600, stahl: 900, officier: 1500 };      // coût en XP : plus c'est puissant, plus c'est cher
  const RREQ = { poilu: 'pointe', tommy: 'poilu', stahl: 'tommy', officier: 'stahl' };
  const addCh2 = () => {
    [...CH2SKINS, ...HOUSESKINS, ...WWISKINS].forEach(k => { if (!SKINS.some(z => z.id === k.id)) SKINS.push(k); if (k.grp === 's' && !SOLDIER_SKINS.includes(k.id)) SOLDIER_SKINS.push(k.id); });
    WHAT.c2h = 'Chapitre 2 · 1914 : de vraies maisons de la Grande Guerre, de plus en plus grandes. Elles se construisent dans 🔨 Construire › Maisons.'; WHAT.c2s = 'Chapitre 2 · 1914 : soldats de la Grande Guerre. Débloque-les ici, puis équipe-les avec 🎽 Équiper.'; WHAT.c2o = 'Chapitre 2 · 1914 : nouvelles constructions. Elles se construisent dans 🔨 Construire.';
    [...CH2SKINS, ...HOUSESKINS].forEach(k => { if (!RESEARCH.some(r => r.id === 'c2_' + k.id)) RESEARCH.push({ id: 'c2_' + k.id, cat: 'c2s', xp: RCOST[k.id], req: RREQ[k.id] ? 'c2_' + RREQ[k.id] : null, name: k.name, desc: k.d + (RIFLES[k.id] ? ' · 🔫 ' + RIFLES[k.id].n : ''), skin: k.id }); });
    WH.forEach(([id, st, name, w, h, cap, cost, tier, xp], i) => { if (tier > 1 && !RESEARCH.some(r => r.id === id)) RESEARCH.push({ id, cat: 'c2h', xp, req: i > 1 ? WH[i - 1][0] : null, name: name + ' (' + w + '×' + h + ')', desc: WHDESC[id] + ' · capacité ' + cap + ' villageois · ' + cost + ' 💰 en jeu' }); });
    for (let i = 1; i <= 5; i++) if (ITEMS['house' + i]) ITEMS['house' + i].hide = true;      // au chapitre 2, les maisons du chapitre 1 ne sont plus jouables (elles n'apparaissent plus dans Construire)
    { const have = Save.get('research', []); if (!have.includes('c2_pointe')) Save.set('research', [...have, 'c2_pointe']); }      // le 1er soldat du chapitre 2 est offert
    window.CH2B && window.CH2B();
    if (MGON) Object.entries(MGL).forEach(([id, L], i) => { if (!RESEARCH.some(r => r.id === id)) RESEARCH.push({ id, cat: 'c2m', xp: L.xp, req: i ? 'mg' + i : null, name: L.n + (L.w > 1 || L.h > 1 ? ' (' + L.w + '×' + L.h + ')' : ''), desc: '🔫 ' + L.d + ' · tir à ' + L.range + ' cases · ' + Math.round(1 / L.rate * 10) / 10 + ' balles/s · ' + L.dmg + ' dégât · ' + L.cost + ' 💰 en jeu' }); });
    WHAT.c2m = 'Chapitre 2 · 1914 : des mitrailleuses qui tirent en rafale sur les ennemis (seulement en guerre). Elles se construisent dans 🔨 Construire › Mitrailleuses.';
    // (tranchées supprimées)
    if (MGON && !BCATS.some(c => c[0] === 'mg')) { const k = BCATS.findIndex(c => c[0] === 'wall'); BCATS.splice(k >= 0 ? k + 1 : BCATS.length, 0, ['mg', '🔫 Mitrailleuses']); }
    if (!BCATS.some(c => c[0] === 'art')) { const k = BCATS.findIndex(c => c[0] === 'mg'); BCATS.splice(k >= 0 ? k + 1 : BCATS.length, 0, ['art', '💣 Artillerie']); }
    if (TANKS && !BCATS.some(c => c[0] === 'tank')) { const k = BCATS.findIndex(c => c[0] === 'art'); BCATS.splice(k >= 0 ? k + 1 : BCATS.length, 0, ['tank', '🛡️ Chars']); }
    if (TANKS) Object.entries(TFL).forEach(([id, L], i) => { if (!RESEARCH.some(r => r.id === id)) RESEARCH.push({ id, cat: 'c2t', xp: L.xp, req: i ? 'tf' + i : null, name: L.n + ' (' + L.w + '×' + L.h + ')', desc: '🛡️ Fabrique : ' + tfModels(L.lv) + ' · ' + L.cost + ' 💰 en jeu' }); });
    WHAT.c2t = 'Chapitre 2 · 1914 : les chars. Débloque une usine de chars, construis-la (🔨 Construire › Chars), puis fabrique tes chars dans 👥 PNJ › Chars. Très solides, lents, ils écrasent les défenses avec leurs mitrailleuses et leurs obus.';
    Object.entries(CFL).forEach(([id, L], i) => { if (!RESEARCH.some(r => r.id === id)) RESEARCH.push({ id, cat: 'c2k', xp: L.xp, req: i ? 'cf' + i : null, name: L.n + ' (' + L.w + '×' + L.h + ')', desc: '💣 Fabrique : ' + facModels(L.lv) + ' · ' + L.cost + ' 💰 en jeu' }); });
    WHAT.c2k = 'Chapitre 2 · 1914 : l’artillerie. Construis des usines à canon (🔨 Construire › Artillerie), puis fabrique des canons dans 👥 PNJ › Canons. Les canons sont poussés par des soldats, s’arrêtent pour tirer (1 obus / 5 s), détruisent les bâtiments et creusent des cratères.';
    Object.entries(TRL).forEach(([id, L], i) => { if (!RESEARCH.some(r => r.id === id)) RESEARCH.push({ id, cat: 'c2o', xp: L.xp, req: i ? 'trench' + i : null, name: L.n + ' (' + L.w + '×' + L.h + ')', desc: '🛡️ Protection ' + '⭐'.repeat(L.prot) + ' · ' + L.cap + ' soldats · tir à ' + L.range + ' cases · +' + L.bonus + ' dégât · ' + L.cost + ' 💰 en jeu' }); });
    const have = Save.get('research', []), own = Save.get('skins', []), add = RESEARCH.filter(r => r.skin && have.includes(r.id) && !own.includes(r.skin)).map(r => r.skin); if (add.length) Save.set('skins', [...own, ...add]);
  };
  const _unlockResearch = unlockResearch, _resIcon = resIcon;
  unlockResearch = r => { const ok = _unlockResearch(r); if (ok && r.skin && !skinOwned(r.skin)) Save.set('skins', [...Save.get('skins', []), r.skin]); return ok; };
  resIcon = r => {
    if (r.cat === 'c2b' || r.cat === 'c2v') { const box = document.createElement('div'); box.className = 'ricon'; try { const T0 = CFG.T, cv = document.createElement('canvas'); CFG.T = 32; cv.width = 128; cv.height = 64; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
      try { if (r.cat === 'c2v') { cv.width = 40; cv.height = 32; civ1914(g, { role: r.id.slice(6), x: 0, y: 0 }, '#c1121f'); } else { g.translate(64, 38); g.scale(0.9, 0.9); if (/fboat/.test(r.id)) fishShip1914(g, 32, '#c1121f', +r.id.slice(-1) - 1, [2, 3, 4][+r.id.slice(-1) - 1], false); else warShip1914(g, 32, '#c1121f', +r.id.slice(-1) - 1); } } finally { CFG.T = T0; } box.append(cv); } catch (e) { box.textContent = '⛵'; } return box; }
    if (!r.skin) return _resIcon(r); const box = document.createElement('div'); box.className = 'ricon'; try { box.append(skinIcon(SKINS.find(z => z.id === r.skin))); } catch (e) { box.textContent = '🎖️'; } return box; };
  window.addCh2 = addCh2;


  // ===== ⛏️ Tranchées (2x2) : des soldats s'y mettent à l'abri et tirent sur les ennemis ; si on lance une attaque, ils sortent et chargent la base adverse =====
  const TR = { alert: 14, every: 3 }, TRACE = [], BUL = [];      // tir toutes les 3 s ; la balle est une petite boule qui vole jusqu'à l'ennemi
  const shoot = (x1, y1, t, dmg, owner) => { if (BUL.length < 500) BUL.push({ x: x1, y: y1, t, dmg, owner, tx: t.x + 0.5, ty: t.y + 0.5 }); };
  // 5 niveaux de tranchée : plus la protection est haute, plus elle accueille de soldats, tire loin et encaisse les attaques
  const TRL = {};      // les tranchées ont été supprimées : on garde l'objet vide pour que le reste du code fonctionne

  for (const [id, L] of Object.entries(TRL)) ITEMS[id] = { id, cat: 'trench', tier: Math.max(2, L.lv), name: L.n, cost: L.cost, hp: 200 + 100 * L.prot, w: L.w, h: L.h, info: '🛡️ protection ' + L.prot + '/5 · ' + L.cap + ' soldats · tir à ' + L.range + ' cases · ' + L.w + '×' + L.h + ' blocs' };
  const isTrench = b => !!TRL[b.type], capOf = b => TRL[b.type].cap;
  const trenchesOf = id => G.blds.filter(b => isTrench(b) && (id === undefined || b.owner === id));
  function drawTrench(ctx, b, col) {
    const T = CFG.T, x = b.x * T, y = b.y * T, w = (b.w || 2) * T, h = (b.h || 2) * T, R = (fx, fy, fw, fh, c) => { ctx.fillStyle = c; const X = Math.round(x + fx * w), Y = Math.round(y + fy * h); ctx.fillRect(X, Y, Math.max(1, Math.round(x + (fx + fw) * w) - X), Math.max(1, Math.round(y + (fy + fh) * h) - Y)); };
    const lv = TRL[b.type].lv;
    R(0, 0.06, 1, 0.92, lv >= 4 ? '#6b6e68' : '#5e4529'); R(0, 0.06, 1, 0.04, lv >= 4 ? '#8a8d86' : '#7a5c38');            // sol : terre ou dalle de béton
    R(0.06, 0.30, 0.88, 0.50, lv === 5 ? '#14181d' : '#241a10'); R(0.06, 0.30, 0.88, 0.04, lv >= 4 ? '#3a3d3a' : '#3a2a18');   // fossé
    if (lv === 1) {      // terre : simples monticules de terre rejetée, sol nu
      for (let i = 0; i < 8; i++) { R(0.03 + i * 0.12, 0.17 - (i % 3) * 0.02, 0.13, 0.13 + (i % 3) * 0.02, i % 2 ? '#6e5230' : '#7a5c38'); R(0.03 + i * 0.12, 0.80 + (i % 2) * 0.02, 0.13, 0.12, i % 2 ? '#6e5230' : '#7a5c38'); }
      R(0.10, 0.70, 0.80, 0.06, '#3a2a18');
    } else if (lv === 2) {      // bois : planches verticales le long des parois, rondins en rebord, caillebotis
      for (let i = 0; i < 9; i++) { R(0.06 + i * 0.098, 0.30, 0.09, 0.14, i % 2 ? '#8a6a3a' : '#7a5a2e'); R(0.06 + i * 0.098, 0.66, 0.09, 0.14, i % 2 ? '#7a5a2e' : '#8a6a3a'); }
      R(0.02, 0.15, 0.96, 0.08, '#6a4a22'); R(0.02, 0.15, 0.96, 0.02, '#9a7a44'); R(0.02, 0.84, 0.96, 0.08, '#6a4a22'); R(0.02, 0.84, 0.96, 0.02, '#9a7a44');
      for (const px of [0.06, 0.50, 0.92]) R(px - 0.02, 0.12, 0.04, 0.8, '#4a3220');
      R(0.10, 0.70, 0.80, 0.06, '#9a7a44');
    } else if (lv === 3) {      // sacs de sable
      R(0.10, 0.66, 0.80, 0.10, '#7a5a34'); for (let i = 0; i < 6; i++) R(0.10 + i * 0.133, 0.66, 0.008, 0.10, '#4a3420');
      for (const px of [0.08, 0.50, 0.90]) R(px - 0.015, 0.30, 0.03, 0.46, '#8a6a3a');
      for (let i = 0; i < 8; i++) { R(0.04 + i * 0.115, 0.14, 0.11, 0.15, i % 2 ? '#b49a62' : '#9a8350'); R(0.04 + i * 0.115, 0.80, 0.11, 0.14, i % 2 ? '#9a8350' : '#b49a62'); R(0.04 + i * 0.115, 0.14, 0.11, 0.02, '#d2bd86'); }
    } else if (lv === 4) {      // béton : blocs gris avec meurtrières
      R(0.02, 0.13, 0.96, 0.17, '#9a9d96'); R(0.02, 0.13, 0.96, 0.03, '#c0c3bb'); R(0.02, 0.80, 0.96, 0.14, '#8a8d86'); R(0.02, 0.13, 0.96, 0.01, '#5a5d58');
      for (let i = 0; i < 5; i++) R(0.10 + i * 0.19, 0.19, 0.10, 0.05, '#1c1e1c');
      for (let i = 1; i < 6; i++) { R(i * 0.16, 0.13, 0.008, 0.17, '#6a6d68'); R(i * 0.16, 0.80, 0.008, 0.14, '#6a6d68'); }
      R(0.10, 0.70, 0.80, 0.06, '#7a7d76');
    } else {      // blindée : plaques d'acier rivetées, fentes de tir, projecteur
      R(0.02, 0.12, 0.96, 0.18, '#4b5560'); R(0.02, 0.12, 0.96, 0.03, '#8b98a6'); R(0.02, 0.80, 0.96, 0.15, '#3a434c'); R(0.02, 0.80, 0.96, 0.02, '#6f7c8a');
      for (let i = 0; i < 6; i++) { R(0.05 + i * 0.16, 0.17, 0.12, 0.045, '#0d1013'); R(0.04 + i * 0.16, 0.26, 0.015, 0.025, '#aab6c2'); R(0.15 + i * 0.16, 0.26, 0.015, 0.025, '#aab6c2'); }
      for (let i = 0; i < 10; i++) R(0.04 + i * 0.1, 0.84, 0.02, 0.03, '#8b98a6');
      R(0.10, 0.70, 0.80, 0.06, '#5a6672'); R(0.88, 0.04, 0.08, 0.08, '#e8e4a0');
    }
    if (G.grid && G.grid[b.y] && G.grid[b.y][b.x] === b) {      // tranchées voisines (même joueur, collées) : on ouvre le fossé pour les relier
      const nb = (x, y) => { const o = G.grid[y] && G.grid[y][x]; return !!(o && o !== b && o.owner === b.owner && TRL[o.type]); }, bw = b.w || 2, bh = b.h || 2; let L = false, Rt = false, Tp = false, Bt = false;
      for (let j = 0; j < bh; j++) { if (nb(b.x - 1, b.y + j)) L = true; if (nb(b.x + bw, b.y + j)) Rt = true; }
      for (let i = 0; i < bw; i++) { if (nb(b.x + i, b.y - 1)) Tp = true; if (nb(b.x + i, b.y + bh)) Bt = true; }
      const dc = lv === 5 ? '#14181d' : '#241a10', fl = lv >= 4 ? '#3a3d3a' : '#3a2a18';
      if (L) { R(0, 0.30, 0.10, 0.50, dc); R(0, 0.30, 0.10, 0.04, fl); R(0, 0.70, 0.10, 0.06, lv === 2 ? '#9a7a44' : '#3a2a18'); }
      if (Rt) { R(0.90, 0.30, 0.10, 0.50, dc); R(0.90, 0.30, 0.10, 0.04, fl); R(0.90, 0.70, 0.10, 0.06, lv === 2 ? '#9a7a44' : '#3a2a18'); }
      if (Tp) { R(0.30, 0, 0.40, 0.34, dc); R(0.30, 0.30, 0.40, 0.04, fl); }
      if (Bt) { R(0.30, 0.78, 0.40, 0.22, dc); }
    }
    R(0.02, 0.0, 0.015, 0.2, '#4a3a2a'); R(0.035, 0.0, 0.16, 0.09, col || '#c1121f');                          // petit drapeau du pays
    const n = (b.gar || []).length;
    const rows = (b.h || 2) >= 3 ? 2 : 1, per = Math.ceil(capOf(b) / rows), sp = Math.min(0.2, 0.78 / per); for (let i = 0; i < n; i++) { const hx = 0.08 + (i % per) * sp, hy = 0.34 + Math.floor(i / per) * 0.2; R(hx, hy, 0.12, 0.09, '#6a7078'); R(hx + 0.01, hy, 0.10, 0.02, '#8f959c'); R(hx + 0.02, hy + 0.09, 0.08, 0.07, '#f1c27d'); R(hx + 0.035, hy + 0.11, 0.015, 0.02, '#222'); R(hx + 0.065, hy + 0.11, 0.015, 0.02, '#222'); R(hx + 0.10, hy + 0.04, 0.12, 0.02, '#222'); }
    if (b.flash > 0) R(0.80, 0.30, 0.10, 0.10, '#ffd34d');
    if (n) { ctx.fillStyle = '#000a'; ctx.fillRect(x + w - T * 0.9, y + h - T * 0.55, T * 0.8, T * 0.45); ctx.fillStyle = '#fff'; ctx.font = 'bold ' + Math.max(6, Math.round(T * 0.4)) + 'px system-ui'; ctx.textAlign = 'right'; ctx.fillText(n + '/' + capOf(b), x + w - T * 0.15, y + h - T * 0.18); }
  }
  const _drawBuilding = drawBuilding; drawBuilding = (ctx, b, col) => TRL[b.type] ? drawTrench(ctx, b, col) : _drawBuilding(ctx, b, col);
  const eject = (b, n) => { b.hold = false; const out = (b.gar || []).splice(0, n === undefined ? 99 : n); for (const u of out) { u.hid = false; u.trench = null; u.field = null; u.x = b.x + 1 + rnd(-0.6, 0.6); u.y = b.y + 2.2 + rnd(0, 0.6); G.units.push(u); } return out.length; };
  const ejectAll = id => { for (const b of trenchesOf(id)) eject(b); };
  // GUERRE : on ne se tire dessus que si un pays a déclaré la guerre à l'autre (en attaquant : double tap sur lui, ou bot qui l'attaque). Passer à côté pour prendre du terrain libre ne déclenche rien.
  const WAR_T = 120;
  const wk = (a, b) => a < b ? a + '-' + b : b + '-' + a;
  const atWar = (a, b) => a !== b && !!G.war && (G.war[wk(a, b)] || 0) > G.time;
  const declare = (a, b) => {
    if (a === b || b === undefined || b < 0 || !G.players[b]) return;
    G.war = G.war || {}; const k = wk(a, b), was = (G.war[k] || 0) > G.time; G.war[k] = G.time + WAR_T;
    if (!was && (a === 0 || b === 0)) { const o = G.players[a === 0 ? b : a]; toast(a === 0 ? '⚔️ Tu déclares la guerre à ' + (o.name || 'ce pays') : '⚠️ ' + (o.name || 'Un pays') + ' te déclare la guerre !'); }
  };
  const engaged = owner => o => atWar(owner, o.owner);
  hostile = (a, b) => atWar(a, b);      // soldats et bots : ni combat ni réaction tant qu'aucun pays n'a déclaré la guerre
  const foesNear = (x, y, R, owner, soldierFirst, pred) => {      // l'ennemi (soldat de préférence) le plus proche
    const rc = Math.ceil(R / 3), cx = (x / 3) | 0, cy = (y / 3) | 0; let best = null, bd = R, bs = false;
    for (let j = cy - rc; j <= cy + rc; j++) for (let i = cx - rc; i <= cx + rc; i++) { const a = G.cells.get(j * G.cw + i); if (!a) continue; for (const o of a) { if (o.dead || o.owner === owner || (o.type !== 'soldier' && o.type !== 'civilian') || allied(owner, o.owner) || (pred && !pred(o))) continue; const d = Math.hypot(o.x - x, o.y - y); if (d >= R) continue; const sol = o.type === 'soldier'; if (soldierFirst && sol !== bs && (sol || bs)) { if (sol) { bs = true; bd = d; best = o; } continue; } if (d < bd) { bd = d; best = o; bs = sol; } } }
    return best;
  };
  const _stepUnit = stepUnit;
  stepUnit = (u, dt) => {
    if (u.type === 'cannon') { stepCannon(u, dt); return; }
    if (u.type === 'tank') { stepTank(u, dt); return; }
    if (u.type === 'soldier' && u.crew && crewStep(u, dt)) return;
    if (u.defPos && !u.dead && u.type === 'soldier') {      // 🛡️ position de défense : il ne bouge plus (sauf pour se battre au corps à corps) et garde sa place dans la ligne
      if (u.field || u.push) u.defPos = null;
      else {
        if ((u.dsc = (u.dsc || 0) - dt) <= 0) { u.dsc = 0.2 + Math.random() * 0.1; u.eng = !!(u.d || findFoe(u, 1.6).best); }
        if (u.eng || u.d) return _stepUnit(u, dt);
        u.cd -= dt; if (Math.hypot(u.defPos[0] - u.x, u.defPos[1] - u.y) > 0.25) moveToward(u, u.defPos[0], u.defPos[1], CFG.soldierSpeed, dt); separate(u, dt); return;
      }
    }
    if (u.trench && !u.dead) {
      const b = u.trench; if (u.field || !b || (b.gar || []).length >= capOf(b) || (u.trT -= dt) <= 0) u.trench = null;
      else { if (moveToward(u, b.x + 1, b.y + 1.2, CFG.soldierSpeed * 1.2, dt) || Math.hypot(u.x - b.x - 1, u.y - b.y - 1.2) < 0.9) { u.hid = true; } return; }
    }
    return _stepUnit(u, dt);
  };
  // ===== 🔫 Mitrailleuses de 1914 : des nids qui tirent en rafale sur les ennemis en guerre (comme les vraies Hotchkiss, Maxim, Vickers) =====
  const MGON = false;      // 🔫 mitrailleuses retirées du jeu (pour les remettre : `!!window.CREATIF`)
  const MGL = {
    mg1: { w: 2, h: 1, lv: 1, n: 'Hotchkiss M1914 (France)', range: 10, rate: 0.6, dmg: 1, cost: 300, xp: 500, d: 'sur trépied, refroidie par ailettes' },
    mg2: { w: 2, h: 1, lv: 2, n: 'Maxim MG 08 (Allemagne)', range: 11, rate: 0.45, dmg: 1.5, cost: 600, xp: 900, d: 'refroidie à l’eau, bouclier d’acier' },
    mg3: { w: 2, h: 2, lv: 3, n: 'Vickers (Royaume-Uni)', range: 12, rate: 0.35, dmg: 1.5, cost: 1000, xp: 1500, d: '2 servants, bande de cartouches' },
    mg4: { w: 3, h: 2, lv: 4, n: 'Mitrailleuse lourde en casemate', range: 13, rate: 0.25, dmg: 2, cost: 1700, xp: 2300, d: 'bunker en béton, tir très rapide' }
  };
  for (const [id, L] of Object.entries(MGL)) ITEMS[id] = { id, cat: 'mg', tier: Math.max(2, L.lv), name: L.n, cost: L.cost, hp: 400, w: L.w, h: L.h, info: '🔫 tir à ' + L.range + ' cases · ' + Math.round(1 / L.rate * 10) / 10 + ' balles/s · ' + L.dmg + ' dégât · ' + L.w + '×' + L.h + ' blocs' };
  function drawMG(ctx, b, col) {
    const T = CFG.T, u = T / 16, w = b.w || 1, h = b.h || 1, X = b.x * T, Y = b.y * T, lv = MGL[b.type].lv, f = b.face || 1, WW = 16 * w, HH = 16 * h;
    const P = (x, y, ww, hh, c) => { const mx = f > 0 ? x : WW - x - ww; ctx.fillStyle = c; ctx.fillRect(Math.round(X + mx * u), Math.round(Y + y * u), Math.max(1, Math.round((mx + ww) * u) - Math.round(mx * u)), Math.max(1, Math.round(hh * u))); };
    const O = (x, y, ww, hh, c) => { P(x - 1, y - 1, ww + 2, hh + 2, '#17120d'); P(x, y, ww, hh, c); };      // pavé avec contour sombre
    const bag = (x, y, ww) => { P(x, y, ww, 4, '#17120d'); P(x + 0.5, y + 0.5, ww - 1, 3, '#c9b27a'); P(x + 0.5, y + 0.5, ww - 1, 1, '#e6d3a0'); P(x + 0.5, y + 3, ww - 1, 1, '#9c8654'); for (let i = 5; i < ww - 1; i += 6) P(x + i, y + 0.5, 1, 3.5, '#8a7548'); };
    const flag = (x, y, len) => { P(x, y, 1, len || 9, '#4a3a2a'); P(x + 1, y, 6, 4, '#17120d'); P(x + 1, y + 0.5, 5.5, 3, col || '#c1121f'); P(x + 1, y + 0.5, 5.5, 1, 'rgba(255,255,255,.3)'); };
    const man = (x, y, hel, helHi, coat, coatDk) => {      // servant : casque, visage, buste
      O(x, y, 7, 3, hel); P(x + 1, y, 4, 1, helHi); P(x + 6, y + 1, 1, 2, 'rgba(0,0,0,.25)');
      O(x + 1, y + 3, 5, 3, '#e8b98a'); P(x + 2, y + 4, 1, 1, '#1c120c'); P(x + 4, y + 4, 1, 1, '#1c120c'); P(x + 1, y + 5, 5, 1, '#5a3a20');
      O(x - 1, y + 6, 9, 6, coat); P(x - 1, y + 6, 3, 6, coatDk); P(x + 3, y + 7, 1, 1, '#d9b13b'); P(x + 3, y + 9, 1, 1, '#d9b13b');
    };
    P(0, HH - 2, WW, 2, 'rgba(0,0,0,0.25)');
    if (lv === 1) {      // 🇫🇷 Hotchkiss M1914 : canon à ailettes, bande-chargeur en laiton, trépied
      bag(0, 12, 12); bag(2, 9, 8); bag(15, 11, 17); bag(17, 8, 15);
      man(2, 1, '#5f87b5', '#9bbad9', '#6f93bd', '#52759f');
      for (let k = 0; k < 6; k++) { P(16 - k * 0.5 + (k > 2 ? 0 : 0), 9 + k, 1, 1, '#2b2b2b'); P(21 + k * 0.6, 9 + k, 1, 1, '#2b2b2b'); }      // pieds du trépied
      O(9, 6, 8, 5, '#3f4348'); P(9, 6, 8, 1, '#6c737a'); P(11, 4, 3, 2, '#17120d'); P(11.5, 4.3, 2, 1, '#b8923a'); for (let i = 0; i < 4; i++) P(11 + i * 0.9, 5.6, 0.6, 1, '#e6b422');      // boîte + bande
      O(17, 7, 12, 2, '#555b62'); P(17, 7, 12, 1, '#8a929a'); for (let i = 0; i < 5; i++) { P(18 + i * 2.2, 5.6, 1.2, 5, '#17120d'); P(18.3 + i * 2.2, 6, 0.6, 4.2, '#9aa2aa'); }      // canon à ailettes
      O(29, 6.5, 2, 3, '#2a2d30'); O(7, 8, 3, 3, '#6b4a2a'); P(6, 11, 2, 1, '#17120d');      // cache-flamme, poignée
      P(12, 3.2, 1, 2, '#17120d');
    } else if (lv === 2) {      // 🇩🇪 Maxim MG 08 : manchon d'eau, bouclier d'acier, traîneau, boîte de bande
      bag(0, 12, 12); bag(2, 9, 8); bag(17, 11, 15);
      man(1, 1, '#7d8590', '#a8b0ba', '#707870', '#525a53'); P(0, 3, 9, 1, '#4a5058'); P(0, 4, 1, 1, '#4a5058');
      O(10, 11, 8, 2, '#2b2b2b'); O(9, 8, 6, 4, '#4a6b3a'); P(9, 8, 6, 1, '#6f9858'); P(11, 9, 2, 2, '#d9b13b');      // traîneau + boîte de bande verte
      O(15, 5.5, 10, 5, '#6f7a70'); P(15, 5.5, 10, 1, '#a2afa5'); for (let i = 0; i < 3; i++) P(17 + i * 3, 6.5, 1, 4, '#4d564f'); P(15, 5, 2, 1, '#8a929a');      // manchon d'eau
      O(25, 2, 3, 11, '#7d8aa0'); P(25, 2, 1, 11, '#b9c4d2'); P(25, 7, 3, 1.4, '#17120d'); P(26, 4, 1, 1, '#17120d'); P(26, 10, 1, 1, '#17120d');      // bouclier avec fente
      O(28, 7, 3, 1.6, '#2a2d30'); P(8, 7, 2, 1, '#17120d');
    } else if (lv === 3) {      // 🇬🇧 Vickers : manchon + condenseur, 2 servants, caisses de bande
      bag(0, 28, 32); bag(0, 24, 10); bag(22, 24, 10); bag(12, 24, 8); bag(8, 20, 5);
      man(2, 9, '#7a7544', '#9a9460', '#a89a5a', '#867a43'); man(11, 11, '#7a7544', '#9a9460', '#a89a5a', '#867a43');
      for (let k = 0; k < 5; k++) { P(15 - k, 19 + k, 1, 1, '#2b2b2b'); P(24 + k * 0.6, 19 + k * 1.6, 1, 1, '#2b2b2b'); }
      O(13, 16, 14, 5, '#6a7860'); P(13, 16, 14, 1, '#93a58a'); for (let i = 0; i < 4; i++) P(15 + i * 3, 17, 1, 4, '#4a5640'); P(12, 17.5, 2, 2, '#3a3f3a');
      O(27, 17, 5, 2, '#2a2d30'); P(30, 16, 2, 4, '#17120d');
      O(2, 21, 6, 5, '#6f7a68'); P(2, 21, 6, 1, '#93a58a'); P(8, 22, 5, 1, '#17120d'); P(12, 20, 1, 3, '#17120d');      // condenseur + tuyau
      O(16, 24, 8, 4, '#7a5a2a'); P(16, 24, 8, 1, '#a07a3a'); P(18, 25, 1, 2, '#d9b13b'); P(21, 25, 1, 2, '#d9b13b');      // caisse de munitions
      flag(30, 8);
    } else {      // ⛰️ casemate en béton avec meurtrière et filet de camouflage
      O(2, 11, 44, 20, '#8c8f88'); P(2, 11, 44, 3, '#b5b8b0'); P(2, 28, 44, 3, '#686b64'); for (let i = 0; i < 9; i++) { P(4 + i * 5, 16 + (i % 3) * 3, 3, 1, '#767971'); } P(13, 14, 1, 5, '#6a6d66'); P(33, 19, 1, 6, '#6a6d66');
      O(3, 5, 42, 8, '#7a7d76'); P(3, 5, 42, 2, '#a5a8a0');
      for (let i = 0; i < 9; i++) { P(4 + i * 4.6, 6.5, 3.4, 3, i % 2 ? '#6c7a58' : '#55633f'); P(5 + i * 4.6, 9, 3, 2, i % 2 ? '#55633f' : '#6c7a58'); }
      O(7, 19, 34, 6, '#101215'); P(7, 19, 34, 1, '#3d4046');
      O(14, 21, 13, 3, '#2f3338'); P(14, 21, 13, 1, '#6a7078'); O(27, 21.6, 16, 1.8, '#4a5057'); for (let i = 0; i < 3; i++) P(31 + i * 3, 20.4, 1.2, 4, '#7f8583'); O(43, 21, 3, 2.6, '#2a2d30'); P(10, 22, 4, 2, '#17120d');
      bag(0, 27, 14); bag(34, 27, 14); bag(15, 29, 18);
      flag(4, 0);
    }
    if (lv <= 2) flag(26, 0, 5);
    if (b.flash > 0) { const my = lv === 4 ? 20.4 : lv === 3 ? 16.4 : lv === 2 ? 6.6 : 6.4, mx = lv === 4 ? 45 : 31; P(mx, my, 4, 3.6, '#ffd34d'); P(mx + 1, my + 0.8, 3, 1.8, '#fff7c2'); P(mx + 3, my + 1, 2, 1.4, '#ffb02e'); }
  }
  const _drawBuildingMG = drawBuilding; drawBuilding = (ctx, b, col) => MGL[b.type] ? drawMG(ctx, b, col) : _drawBuildingMG(ctx, b, col);
  // BOTS : quand ils ne peuvent plus agrandir leur territoire, ils se mettent en défense : tranchées + mitrailleuses, et ils y envoient des soldats
  const noFree = q => { if (G.time >= (q.nfT || 0)) { q.nfT = G.time + 15; q.nf = !hasFree(q.id); } return q.nf; };
  // EN PAIX : une partie des soldats (50 %) va se mettre dans les tranchées (celles près de la frontière d'abord) et attend ; les autres restent en ville. En guerre, rien ne change.
  const inWar = id => { if (!G.war) return false; const sid = String(id); for (const k in G.war) if (G.war[k] > G.time && k.split('-').indexOf(sid) >= 0) return true; return false; };
  const botGarrison = () => {      // (nom gardé) : s'applique à tous les pays, toi compris
    const tr = {}; for (const b of G.blds) if (TRL[b.type]) (tr[b.owner] = tr[b.owner] || []).push(b); const ids = Object.keys(tr); if (!ids.length) return;
    const idle = {}, going = new Map(), tot = {}; for (const u of G.units) { if (u.type !== 'soldier' || !tr[u.owner]) continue; tot[u.owner] = (tot[u.owner] || 0) + 1; if (u.trench) going.set(u.trench, (going.get(u.trench) || 0) + 1); else if (!u.field && !u.push && !u.d) (idle[u.owner] = idle[u.owner] || []).push(u); }
    for (const sid of ids) {
      const id = +sid, q = G.players[id]; if (!q || !q.alive) continue;
      if (id === 0 && G.time < (G.autoOff || 0)) continue;      // tu les as fait sortir toi-même : on te laisse tranquille un moment
      let frac = 0;
      if (!inWar(id)) frac = 0.5; else if (id > 0 && noFree(q)) frac = 0.6;
      if (!frac) continue;
      const inside = tr[sid].reduce((a, t) => a + (t.gar || []).length + (going.get(t) || 0), 0), pool = idle[sid] || [], all = (tot[sid] || 0) + tr[sid].reduce((a, t) => a + (t.gar || []).length, 0);
      let budget = Math.min(pool.length, Math.floor(all * frac) - inside); if (budget <= 0) continue;      // la moitié de l'armée dans les tranchées, le reste en ville
      const front = new Map(tr[sid].map(t => [t, nearForeign(id, t.x, t.y) ? 0 : 1]));
      const order = tr[sid].slice().sort((a, b) => front.get(a) - front.get(b));
      for (const t of order) {
        if (budget <= 0) break; t.hold = true; t.gar = t.gar || [];
        let room = capOf(t) - t.gar.length - (going.get(t) || 0); if (room <= 0) continue;
        pool.sort((m, n) => Math.hypot(m.x - t.x, m.y - t.y) - Math.hypot(n.x - t.x, n.y - t.y));
        while (room > 0 && budget > 0 && pool.length) { const u = pool.shift(); u.trench = t; u.trT = 40; room--; budget--; }
      }
    }
  };
  // Placement des défenses des bots : tranchées à 3-4 blocs de la frontière, tout le long ; mitrailleuses 2-5 blocs derrière les tranchées
  const fd = (id, x, y) => { const W = CFG.W; for (let r = 1; r <= 9; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const xx = x + i, yy = y + j; if (!GameMap.inb(xx, yy)) continue; const o = G.terr[yy * W + xx]; if (o >= 0 && o !== id && !allied(id, o)) return r; } return 99; };      // distance à la frontière ennemie
  const trenchSpot = (q, tt) => {
    const tl = ownTiles(q.id); if (!tl.length) return false; const mine = G.blds.filter(b => b.owner === q.id && TRL[b.type]);
    for (let n = 0; n < 300; n++) { const k = tl[irnd(0, tl.length - 1)], x = k % CFG.W, y = (k / CFG.W) | 0; const d = fd(q.id, x, y); if (d < 3 || d > 4) continue; if (mine.some(b => Math.abs(b.x - x) <= 2 && Math.abs(b.y - y) <= 2)) continue; if (build(q.id, tt, x, y)) return true; }
    return false;
  };
  const mgSpot = (q, tt) => {      // mitrailleuses 4 à 6 blocs de la frontière ennemie, espacées
    const tl = ownTiles(q.id); if (!tl.length) return false; const mg = G.blds.filter(b => b.owner === q.id && MGL[b.type]);
    for (let n = 0; n < 300; n++) { const k = tl[irnd(0, tl.length - 1)], x = k % CFG.W, y = (k / CFG.W) | 0; const d = fd(q.id, x, y); if (d < 4 || d > 6) continue; if (mg.some(m => Math.abs(m.x - x) <= 4 && Math.abs(m.y - y) <= 4)) continue; if (build(q.id, tt, x, y)) return true; }
    return false;
  };
  // ===== 💣 ARTILLERIE de 1914 : des canons MOBILES, poussés par des soldats. Ils s'arrêtent pour tirer (1 obus / 5 s), détruisent maisons et bâtiments (ruines), creusent des cratères qui restent toute la partie =====
  const RELOAD = 5;
  const CNL = [
    { id: 'cn1', kind: 0, n: 'Canon de 75 mod. 1897 (France)', range: 16, dmg: 8, rad: 1.5, cost: 500, crew: 2, hp: 90, fac: 1, d: 'le célèbre « soixante-quinze »' },
    { id: 'cn2', kind: 1, n: 'FK 96 n.A. 7,7 cm (Allemagne)', range: 17, dmg: 10, rad: 1.6, cost: 900, crew: 2, hp: 110, fac: 2, d: 'canon de campagne allemand' },
    { id: 'cn3', kind: 2, n: 'QF 18 livres (Royaume-Uni)', range: 19, dmg: 12, rad: 2, cost: 1500, crew: 3, hp: 140, fac: 3, d: 'canon britannique à tir rapide' },
    { id: 'cn4', kind: 3, n: 'Obusier lourd de 155 mm', range: 22, dmg: 30, rad: 2.6, cost: 3000, crew: 4, hp: 260, fac: 4, d: 'obus géant, ravage les groupes de soldats' }
  ];
  const CFL = {
    cf1: { w: 3, h: 2, lv: 1, n: 'Atelier d’artillerie', cost: 800, xp: 800 },
    cf2: { w: 3, h: 2, lv: 2, n: 'Usine à canons', cost: 1500, xp: 1400 },
    cf3: { w: 3, h: 3, lv: 3, n: 'Grande usine d’artillerie', cost: 2600, xp: 2200 },
    cf4: { w: 4, h: 3, lv: 4, n: 'Arsenal d’obusiers', cost: 4500, xp: 3400 }
  };
  const facModels = lv => CNL.filter(m => m.fac <= lv).map(m => m.n.split(' (')[0]).join(', ');
  for (const [id, L] of Object.entries(CFL)) ITEMS[id] = { id, cat: 'art', tier: Math.max(2, L.lv), name: L.n, cost: L.cost, hp: 300 + 100 * L.lv, w: L.w, h: L.h, once: true, info: '💣 fabrique : ' + facModels(L.lv) + ' · ' + L.w + '×' + L.h + ' blocs' };
  const SH = [], EXP = [];
  // ---------- dessin des canons (d'après les vrais modèles : 75 français bleu-gris, FK 96 allemand gris-vert, 18-pdr britannique kaki, obusier de 155) ----------
  const gunCache = {};
  const GUNG = [["......................................", "..................oo..................", ".......ooooo.....ommo.................", "......opffffo....oSto.................", "......opffffo....oSro.................", "......opffffo....oSto.............oooo", "......opoooo.....oStoooooooooooooommmB", "......opo.ooooooooSrBBBBBBBBBBBBBBmmmb", "......opooBBBBBBBBBbbbbbbbbbbbbbbbmmmd", ".......odddbbbbbbbbdddddddddddddddmmmo", ".......odddbbmmmmmdtoooooooooooooommmo", ".......odddmmwwwwwmmooooo.........ooo.", "........ooomWWboWwwmmmmmmo............", ".........omwwBWWBBWwmoooo.............", ".........omwWbyyyWbwmo................", ".........omwoWymyWbwmo................", ".ooo...ooomwbWyyydWwmo................", "ommmooobbbmwWddWWowwmo................", "ommmbbbddddmwwWooWwmo.................", "ommmdddoooommwwwwwmmo.................", "mmmmmoo....oommmmmoo..................", "ooooo........ooooo...................."], ["..................ooo.................", ".................ommmo................", ".......ooooo....ooSsto................", "......opffffo..oSsSrto................", "......opffffo..ossSsto................", "......opffffo..ossSsto.oooooooooo.....", "......opoooooooossSrtooBBBBBBmmmBo....", "......opo.oBBBBBssBBBBBbbbbbbmmmbo....", "......opoobBBBBbbbbbbbbbbbbbbmmmbo....", ".......odddbbbbbbbbbbbbddddddmmmdo....", ".......odddbbmmmmmdddddoooooommmo.....", ".......odddmmwwwwwmmtoo.....ommmo.....", ".......odddmWWboWwwmto.......ooo......", "........oomwwBWWBBWwmmo...............", ".........omwWbyyyWbwmo................", ".........omwoWymyWbwmo................", ".ooo...ooomwbWyyydWwmo................", "ommmooobbbmwWddWWowwmo................", "ommmbbbddddmwwWooWwmo.................", "ommmdddoooommwwwwwmmo.................", "mmmmmoo....oommmmmoo..................", "ooooo........ooooo...................."], [".................oooo.................", "................ommmmo................", ".......ooooo....omSsto................", "......opffffo...omSrto................", "......opffffo...omSsto................", "......opffffo....oSsto........ooooooo.", "......opooooooooooSrtoooooooooBBBmmmBo", "......opo.oBBBBBBBBBBBBBBBBBBBbbbmmmbo", "......opoobBBBBbbbbbbbbbbbbbbbbbbmmmbo", ".......odddbbbbbbbbbbbbbbbbbbbdddmmmdo", ".......odddbbmmmmmdddddddddddddoommmo.", ".......odddmmwwwwwmmtoommoooooo.ommmo.", ".......odddmWWboWwwmtoommo.......ooo..", "........oomwwBWWBBWwmmmmo.............", ".........omwWbyyyWbwmmoo..............", ".........omwoWymyWbwmo................", ".ooo...ooomwbWyyydWwmo................", "ommmooobbbmwWddWWowwmo................", "ommmbbbddddmwwWooWwmo.................", "ommmdddoooommwwwwwmmo.................", "mmmmmoo....oommmmmoo..................", "ooooo........ooooo...................."], [".............................omoBBbbbbbmmo....", ".............................omBBbbbbddmmo....", "...........................ooBmBbbbbdddoo.....", "........................o.oBBBmbbbddddo.......", ".......................omoBBBbmbbdddoo........", ".................ooooo.omBBbbbmbdddo..........", "................opffffoBmBbbbbmddoo...........", "................opffffBBmbbbbdmdo.............", "..............ooopffffBbmbbddddo..............", ".............oSSSpSSSBbbmbdddoomo.............", ".............ommmpmmmbbbmdddoommo.............", ".............ommmpmmmmmmmmooommmo.............", ".............ommmmmmwwwwwmmmmmoo..............", ".............ommmWwxxxxWxxwmmo................", "............oBBBmwxWBBBWBxxwmo................", "............obbmmxxbWbbWbbWxmmo...............", "............obrmwxbbrWWrbWbxwmo...............", "............obbmwWWWbyyyWbbxwmo...............", ".......oooo.obbmwxbbWymyWbbxwmo...............", "......ommmmoobbmwxbbWyyybWWWwmo...............", "......oWWWWWbddmwxdWddWWdddxwmo...............", "..oooooyyyyybbbmmxWooWooWoxxmmo...............", ".ommmmbyyyyybdddmwxxoWoooWxwmo................", ".ommmmbyyyyydoooomwxxWxxxxwmo.................", ".ommmmdxxxxxo....ommwwwwwmmo..................", "ommmmmmooooo......ommmmmmmo...................", ".oooooo............ooooooo...................."]], GUNP = [{"b": "#44607a", "B": "#7694b3", "d": "#2e4559", "m": "#262b31", "w": "#8f5f31", "W": "#c08a50", "x": "#5c3b1c", "y": "#c9a24a", "s": "#77849a", "S": "#b9c4d2", "t": "#4c5668", "r": "#e4eaf0", "p": "#3a2a1a", "o": "#14110e"}, {"b": "#5d675a", "B": "#8e9a88", "d": "#3f473d", "m": "#262826", "w": "#7a5330", "W": "#a97c4c", "x": "#4d3219", "y": "#c9a24a", "s": "#7d8579", "S": "#b4bdae", "t": "#4f564c", "r": "#e4eaf0", "p": "#3a2a1a", "o": "#14110e"}, {"b": "#707548", "B": "#a2a874", "d": "#4c5030", "m": "#262719", "w": "#6a4a28", "W": "#9a7646", "x": "#432d16", "y": "#c9a24a", "s": "#8b8f66", "S": "#bfc392", "t": "#5a5d3d", "r": "#e4eaf0", "p": "#3a2a1a", "o": "#14110e"}, {"b": "#50555c", "B": "#848b94", "d": "#33373c", "m": "#1c1f22", "w": "#5a4630", "W": "#8a6e4a", "x": "#3a2b1b", "y": "#c9a24a", "s": "#6b7078", "S": "#9aa0a8", "t": "#41454a", "r": "#e4eaf0", "p": "#3a2a1a", "o": "#14110e"}];      // canons redessinés en pixel art (contour, ombres, roue à rayons, bouclier, flèche et bêche)
  function gunSprite(kind, T, col) {
    const key = kind + '|' + T + '|' + col; if (gunCache[key]) return gunCache[key];
    const grid = GUNG[kind], pal = { ...GUNP[kind], f: col || '#c1121f' }, ap = T / 16, W = grid[0].length, H = grid.length, c = document.createElement('canvas'); c.width = Math.ceil(W * ap); c.height = Math.ceil(H * ap);
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    grid.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '.') return; g.fillStyle = pal[ch] || '#f0f'; g.fillRect(Math.floor(i * ap), Math.floor(j * ap), Math.ceil(ap) + (ap % 1 ? 1 : 0), Math.ceil(ap) + (ap % 1 ? 1 : 0)); }));
    return gunCache[key] = c;
  }
  function drawGun(ctx, u, col) {
    const T = CFG.T, sp = gunSprite(u.kind || 0, T, col), cx = (u.x + 0.5) * T, cy = (u.y + 0.5) * T, rec = Math.max(0, (u.rec || 0)), f = u.face || 1;
    ctx.save(); if (f < 0) { ctx.translate(cx, 0); ctx.scale(-1, 1); ctx.translate(-cx, 0); }
    ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(cx, cy + T * 0.62, sp.width * 0.42, T * 0.13, 0, 0, 6.283); ctx.fill();
    ctx.drawImage(sp, cx - sp.width * 0.58 - rec * T * 0.18, cy + T * 0.7 - sp.height); ctx.restore();
    if (u.flash > 0) { ctx.fillStyle = '#ffd34d'; const mx = cx + f * sp.width * 0.42, my = cy - T * 0.55; ctx.beginPath(); ctx.arc(mx, my, T * 0.34, 0, 6.283); ctx.fill(); ctx.fillStyle = '#fff7c2'; ctx.beginPath(); ctx.arc(mx, my, T * 0.18, 0, 6.283); ctx.fill(); ctx.fillStyle = 'rgba(220,220,220,0.7)'; ctx.beginPath(); ctx.arc(mx + f * T * 0.5, my - T * 0.2, T * 0.3, 0, 6.283); ctx.fill(); }
  }
  // ---------- usines à canon (briques, toit en dents de scie, cheminées, rails, canons en construction) ----------
  function drawCF(ctx, b, col) {
    const T = CFG.T, u = T / 16, w = b.w, h = b.h, X = b.x * T, Y = b.y * T, lv = CFL[b.type].lv, WW = 16 * w, HH = 16 * h;
    const P = (x, y, ww, hh, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(X + x * u), Math.round(Y + y * u), Math.max(1, Math.round(ww * u)), Math.max(1, Math.round(hh * u))); };
    const brick = (x, y, ww, hh) => { P(x, y, ww, hh, '#a2503a'); for (let j = 0; j < hh; j += 3) { P(x, y + j, ww, 1, '#7e3c2c'); for (let i = (j / 3 % 2) * 3; i < ww; i += 6) P(x + i, y + j, 1, 3, '#7e3c2c'); } P(x, y, ww, 1, '#c26a52'); };
    const win = (x, y, ww, hh, arch) => { P(x, y, ww, hh, '#1d2a3a'); P(x + 0.5, y + 0.5, ww - 1, 1, '#4f6f8f'); P(x + ww / 2 - 0.3, y, 0.7, hh, '#14202e'); P(x - 0.5, y + hh, ww + 1, 1, '#c9bfa8'); if (arch) P(x - 0.5, y - 1, ww + 1, 1.2, '#c9bfa8'); };
    const chim = (x, top) => { P(x, top, 4, HH * 0.62 - top, '#8a4231'); P(x, top, 4, 1.4, '#3a2a22'); P(x + 3, top, 1, HH * 0.62 - top, '#6b3225'); for (let k = 0; k < 3; k++) { ctx.globalAlpha = 0.45 - k * 0.12; ctx.fillStyle = '#d8d8d8'; ctx.beginPath(); ctx.arc(X + (x + 2 + k * 1.6) * u, Y + (top - 2.5 - k * 3.2) * u, (2.2 + k * 1.1) * u, 0, 6.283); ctx.fill(); } ctx.globalAlpha = 1; };
    const saw = (x, y, ww, n) => { const tw = ww / n; for (let i = 0; i < n; i++) { ctx.fillStyle = '#5c6470'; ctx.beginPath(); ctx.moveTo(X + (x + i * tw) * u, Y + (y + 6) * u); ctx.lineTo(X + (x + i * tw) * u, Y + y * u); ctx.lineTo(X + (x + (i + 1) * tw) * u, Y + (y + 6) * u); ctx.closePath(); ctx.fill(); P(x + i * tw, y, 0.9, 6, '#2c333c'); P(x + i * tw + 0.9, y + 1, tw - 1.6, 3, '#8fb4d4'); } P(x, y + 6, ww, 1, '#2c333c'); };
    const rails = (y, x0, x1) => { P(x0, y, x1 - x0, 1, '#4a4a4a'); P(x0, y + 3, x1 - x0, 1, '#4a4a4a'); for (let i = x0; i < x1; i += 3) P(i, y - 0.5, 1.2, 4.6, '#5a4328'); };
    const shells = (x, y, n) => { for (let i = 0; i < n; i++) { P(x + i * 2.4, y - 1, 1.8, 4.4, '#b8892f'); P(x + i * 2.4, y - 1.8, 1.8, 1, '#7a5a1e'); P(x + i * 2.4 + 0.3, y + 0.6, 1.2, 0.7, '#e0b95a'); } };
    const barrel = (x, y, len) => { P(x, y + 2.2, 1.2, 3, '#4a3a28'); P(x + len - 2, y + 2.2, 1.2, 3, '#4a3a28'); P(x, y, len, 2.6, '#3e4650'); P(x, y, len, 0.7, '#7d8894'); P(x + len - 1.5, y - 0.4, 1.6, 3.4, '#2b3036'); };
    P(0, HH - 2, WW, 2, 'rgba(0,0,0,0.22)');
    if (lv === 1) {
      brick(2, 12, 33, HH - 14); saw(2, 5, 33, 3); win(5, 17, 4, 5); win(25, 17, 4, 5); P(12, 17, 11, HH - 19, '#2a2018'); P(12, 17, 11, 1.4, '#c9bfa8'); P(17.2, 17, 0.7, HH - 19, '#14100c'); chim(38, 0); shells(37, 22, 4); barrel(35, 15.5, 12);
    } else if (lv === 2) {
      brick(2, 12, 34, HH - 14); saw(2, 5, 34, 4); win(5, 17, 4, 5); win(14, 17, 4, 5); win(28, 17, 4, 5); P(20, 17, 6, HH - 19, '#2a2018'); P(20, 17, 6, 1.4, '#c9bfa8'); chim(39, 0); chim(43, 3);
      P(3, 2, 14, 1.4, '#3a3f47'); P(3, 2, 1.2, 4, '#3a3f47'); P(15.8, 2, 1.2, 4, '#3a3f47'); shells(38, 24, 3); barrel(37, 17, 10);
    } else if (lv === 3) {
      brick(2, 14, 44, HH - 18); saw(2, 6, 44, 5); for (let i = 0; i < 4; i++) { win(6 + i * 10, 19, 4, 6, true); win(6 + i * 10, 29, 4, 5, true); } P(18, 33, 10, HH - 35, '#2a2018'); chim(4, 0); chim(40, 2); P(2, 2, 18, 1.4, '#3a3f47'); rails(HH - 5, 0, WW); shells(30, HH - 11, 4); barrel(4, HH - 10, 12);
    } else {
      brick(2, 14, 58, HH - 18); saw(2, 5, 58, 6); for (let i = 0; i < 5; i++) { win(6 + i * 11, 19, 4, 6, true); win(6 + i * 11, 29, 4, 5, true); } P(24, 33, 14, HH - 35, '#2a2018'); P(24, 33, 14, 1.6, '#c9bfa8'); chim(4, 0); chim(54, 0); chim(46, 3);
      P(8, 1, 40, 1.4, '#3a3f47'); P(8, 1, 1.4, 6, '#3a3f47'); P(46.6, 1, 1.4, 6, '#3a3f47'); P(26, 2, 1, 6, '#2b2b2b'); P(24.6, 8, 3.4, 1.6, '#2b2b2b');
      rails(HH - 5, 0, WW); barrel(5, HH - 11, 16); barrel(40, HH - 11, 18); shells(22, HH - 11, 5); P(52, 40, 10, 6, '#8d908a'); P(52, 40, 10, 1.4, '#a2a59d');
      P(58, 3, 1, 9, '#4a3a2a'); P(59, 3, 4.5, 2.6, col || '#c1121f');
    }
  }
  const _drawBuildingCF = drawBuilding; drawBuilding = (ctx, b, col) => CFL[b.type] ? drawCF(ctx, b, col) : _drawBuildingCF(ctx, b, col);
  // ---------- terrain détruit : cratères et ruines peints une fois pour toutes dans le sol (ça reste toute la partie) ----------
  const groundCtx = () => groundC && groundC.getContext('2d');
  function paintCrater(x, y, r) {
    const g = groundCtx(); if (!g) return; const tx = Math.round(x - 0.5), ty = Math.round(y - 0.5); if (!GameMap.inb(tx, ty) || GameMap.tiles[ty][tx].t === 1) return; const T = CFG.T, cx = x * T, cy = y * T, R0 = Math.max(T * 0.5, r * T * 0.62);
    (G.craters = G.craters || []).push([x, y, r]); if (G.craters.length > 5000) G.craters.shift();
    for (let i = 0; i < 9; i++) { const a = i * 0.7 + x * 3.1, d = R0 * (0.95 + 0.3 * Math.sin(a * 2.3 + y)); g.fillStyle = 'rgba(112,90,58,0.38)'; g.beginPath(); g.ellipse(cx + Math.cos(a) * d * 0.9, cy + Math.sin(a) * d * 0.75, R0 * 0.34, R0 * 0.24, a, 0, 6.283); g.fill(); }      // terre projetée autour
    g.fillStyle = 'rgba(122,100,69,0.78)'; g.beginPath(); g.ellipse(cx, cy, R0 * 1.02, R0 * 0.8, 0, 0, 6.283); g.fill();      // bord relevé
    g.fillStyle = '#4a3827'; g.beginPath(); g.ellipse(cx, cy + R0 * 0.04, R0 * 0.86, R0 * 0.66, 0, 0, 6.283); g.fill();
    g.fillStyle = '#2f2216'; g.beginPath(); g.ellipse(cx + R0 * 0.06, cy + R0 * 0.1, R0 * 0.62, R0 * 0.46, 0, 0, 6.283); g.fill();
    g.fillStyle = 'rgba(70,86,96,0.55)'; g.beginPath(); g.ellipse(cx + R0 * 0.1, cy + R0 * 0.16, R0 * 0.34, R0 * 0.2, 0, 0, 6.283); g.fill();      // flaque au fond
    g.fillStyle = 'rgba(255,255,255,0.12)'; g.beginPath(); g.ellipse(cx - R0 * 0.3, cy - R0 * 0.34, R0 * 0.4, R0 * 0.14, -0.4, 0, 6.283); g.fill();      // lumière sur le bord nord-ouest
  }
  function paintRuin(b) {
    const g = groundCtx(); if (!g) return; const T = CFG.T, w = b.w || 1, h = b.h || 1, X = b.x * T, Y = b.y * T;
    g.fillStyle = 'rgba(30,24,18,0.55)'; g.beginPath(); g.ellipse(X + w * T / 2, Y + h * T / 2, w * T * 0.66, h * T * 0.62, 0, 0, 6.283); g.fill();      // sol brûlé
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const hx = tHash(b.x + i + 5, b.y + j + 9);
      g.fillStyle = 'rgba(44,36,29,0.85)'; g.fillRect(X + i * T, Y + j * T, T, T);
      for (let k = 0; k < 7; k++) { const r1 = tHash(b.x * 7 + i * 3 + k, b.y * 5 + j * 2 + k * 3), r2 = tHash(b.x * 3 + i + k * 5, b.y * 11 + j * 4 + k), sz = T * (0.12 + 0.2 * r1); g.fillStyle = ['#8a4b3a', '#6b3b2e', '#8b8b85', '#5d5d58', '#a9a49a'][k % 5]; g.fillRect(X + i * T + r1 * (T - sz), Y + j * T + r2 * (T - sz), sz, sz * (0.6 + 0.5 * r2)); }
      if (hx < 0.55) { g.strokeStyle = '#2b1d12'; g.lineWidth = Math.max(1, T * 0.1); g.beginPath(); g.moveTo(X + i * T + T * 0.1, Y + j * T + T * (0.2 + hx)); g.lineTo(X + i * T + T * 0.9, Y + j * T + T * (0.8 - hx * 0.6)); g.stroke(); }      // poutre carbonisée
      if (hx > 0.8) { g.fillStyle = 'rgba(210,90,26,0.8)'; g.fillRect(X + i * T + T * 0.4, Y + j * T + T * 0.5, Math.max(1, T * 0.1), Math.max(1, T * 0.1)); }      // braise
    }
    g.fillStyle = '#7a7266'; for (const [dx, dy] of [[0.05, 0.05], [w - 0.4, 0.1], [0.1, h - 0.5]]) g.fillRect(X + dx * T, Y + dy * T, T * 0.4, T * 0.5);      // pans de mur qui tiennent encore debout
    (G.ruins = G.ruins || []).push([b.x, b.y, w, h]);
  }
  const _refreshTile = refreshTile; refreshTile = (x, y) => { _refreshTile(x, y); if (G.craters && G.craters.length) { const g = groundCtx(); if (!g) return; const save = G.craters; G.craters = []; for (const c of save) if (Math.abs(c[0] - x) < c[2] + 3 && Math.abs(c[1] - y) < c[2] + 3) paintCrater(c[0], c[1], c[2]); else G.craters.push(c); } };
  const destroyBuilding = (b, by) => {
    if (b.dead || b.type === 'base') return; b.dead = true; const i = G.blds.indexOf(b); if (i >= 0) G.blds.splice(i, 1);
    cellsOf(b).forEach(([cx, cy]) => { if (G.grid[cy] && G.grid[cy][cx] === b) G.grid[cy][cx] = null; });
    if (G.selected === b) G.selected = null; G.boats = G.boats.filter(x => x.port !== b); paintRuin(b);
    if (b.owner === 0 && G.time > (G.ruinMsg || 0)) { G.ruinMsg = G.time + 3; toast('💥 Un de tes bâtiments a été détruit !'); }
  };
  const hitBuilding = (b, dm, by) => {
    if (b.dead) return; if (b.type === 'base') { hit(b, dm * 2, by); return; }
    b.hp -= dm * (b.cat === 'wall' ? 3 : 4); b.flash = 0.2; const o = G.players[b.owner]; if (o) o.hitT = G.time; if (b.hp <= 0) destroyBuilding(b, by);
  };
  // ---------- obus ----------
  const fireShell = (c, L, t) => {
    const tb = t.cat !== undefined ? t : null;      // cible = bâtiment ?
    const cx = c.x + 0.5, cy = c.y + 0.5, ax = tb ? tb.x + (tb.w || 1) / 2 : t.x + 0.5, ay = tb ? tb.y + (tb.h || 1) / 2 : t.y + 0.5, tx = ax + (Math.random() - 0.5) * 1.2, ty = ay + (Math.random() - 0.5) * 1.2, d = Math.hypot(tx - cx, ty - cy);
    SH.push({ x0: cx + c.face * 1.2, y0: cy - 0.4, tx, ty, d, T: Math.max(0.9, d / 11), t: 0, owner: c.owner, dmg: L.dmg, rad: L.rad, sq: L.sq || 0 });
    c.flash = 0.14; c.rec = 1; c.rl = RELOAD; if (c.owner === 0 && typeof sfx !== 'undefined' && sfx.hit) sfx.hit();
  };
  const stepShells = dt => {
    for (let i = SH.length - 1; i >= 0; i--) {
      const q = SH[i]; q.t += dt; if (q.t < q.T) continue; SH.splice(i, 1);
      EXP.push({ x: q.tx, y: q.ty, t: 0, r: q.sq ? q.sq / 2 : q.rad }); paintCrater(q.tx, q.ty, q.sq ? q.sq / 2 : q.rad);
      if (q.sq) {      // obus de char : toute la zone carrée N×N est ravagée (bâtiments détruits, soldats fauchés)
        const hf = q.sq / 2, bx0 = q.tx - hf, bx1 = q.tx + hf, by0 = q.ty - hf, by1 = q.ty + hf;
        for (const o of G.units.slice()) if (!o.dead && o.owner !== q.owner && !allied(q.owner, o.owner) && atWar(q.owner, o.owner) && o.x + 0.5 >= bx0 && o.x + 0.5 <= bx1 && o.y + 0.5 >= by0 && o.y + 0.5 <= by1) hit(o, o.type === 'tank' ? 40 : 60, q.owner);
        for (const b of G.blds.slice()) { if (b.owner === q.owner || allied(q.owner, b.owner) || !atWar(q.owner, b.owner)) continue; const bw = b.w || 1, bh = b.h || 1; if (b.x + bw <= bx0 || b.x >= bx1 || b.y + bh <= by0 || b.y >= by1) continue; if (b.type === 'base') hit(b, q.dmg * 6, q.owner); else destroyBuilding(b, q.owner); }
        continue;
      }
      const rc = Math.ceil(q.rad / 3) + 1, cx = (q.tx / 3) | 0, cy = (q.ty / 3) | 0, hits = [];
      for (let j = cy - rc; j <= cy + rc; j++) for (let k = cx - rc; k <= cx + rc; k++) { const a = G.cells.get(j * G.cw + k); if (!a) continue; for (const o of a) if (!o.dead && o.owner !== q.owner && !allied(q.owner, o.owner) && atWar(q.owner, o.owner)) { const d = Math.hypot(o.x + 0.5 - q.tx, o.y + 0.5 - q.ty); if (d <= q.rad) hits.push([o, q.dmg * (1 - 0.6 * d / q.rad)]); } }
      for (const [o, dm] of hits) hit(o, dm, q.owner);      // plus on est près de l'impact, plus ça fait mal
      for (const b of G.blds.slice()) { if (b.owner === q.owner || allied(q.owner, b.owner) || !atWar(q.owner, b.owner)) continue; const bw = b.w || 1, bh = b.h || 1, dx = Math.max(b.x - q.tx, 0, q.tx - (b.x + bw)), dy = Math.max(b.y - q.ty, 0, q.ty - (b.y + bh)); if (Math.hypot(dx, dy) <= q.rad * 0.8) hitBuilding(b, q.dmg * (1 - 0.4 * Math.hypot(dx, dy) / q.rad), q.owner); }
    }
    for (let i = EXP.length - 1; i >= 0; i--) if ((EXP[i].t += dt) > 0.6) EXP.splice(i, 1);
  };
  const drawShells = ctx => {
    if (!SH.length && !EXP.length) return; const T = CFG.T;
    for (const q of SH) {
      const hm = Math.min(5, 0.5 + q.d * 0.22), P = f => { f = Math.max(0, Math.min(1, f)); return [(q.x0 + (q.tx - q.x0) * f) * T, (q.y0 + (q.ty - q.y0) * f - Math.sin(Math.PI * f) * hm) * T, (q.x0 + (q.tx - q.x0) * f) * T, (q.y0 + (q.ty - q.y0) * f) * T]; };
      const f = Math.min(1, q.t / q.T), p = P(f), p1 = P(f - 0.03), p2 = P(f + 0.03), ang = Math.atan2(p2[1] - p1[1], p2[0] - p1[0]);
      for (let k = 7; k >= 1; k--) { const o = P(f - k * 0.035); if (f - k * 0.035 < 0) continue; ctx.globalAlpha = 0.5 * (1 - k / 8); ctx.fillStyle = '#e6e6e6'; ctx.beginPath(); ctx.arc(o[0], o[1], T * (0.12 + k * 0.03), 0, 6.283); ctx.fill(); }      // traînée de fumée
      ctx.globalAlpha = 0.3; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(p[2], p[3], T * 0.3, T * 0.12, 0, 0, 6.283); ctx.fill(); ctx.globalAlpha = 1;      // ombre au sol
      ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(ang); const L = Math.max(7, T * 0.75), Wd = Math.max(3.4, T * 0.3);
      ctx.fillStyle = '#ff8a1c'; ctx.beginPath(); ctx.moveTo(-L / 2, 0); ctx.lineTo(-L / 2 - Wd * 1.2, -Wd * 0.4); ctx.lineTo(-L / 2 - Wd * 1.2, Wd * 0.4); ctx.fill();      // flamme arrière
      ctx.fillStyle = '#c9a24a'; ctx.fillRect(-L / 2, -Wd / 2, L * 0.28, Wd);      // culot en laiton
      ctx.fillStyle = '#3a3f46'; ctx.fillRect(-L / 2 + L * 0.28, -Wd / 2, L * 0.4, Wd); ctx.fillStyle = '#8a929c'; ctx.fillRect(-L / 2 + L * 0.28, -Wd / 2, L * 0.4, Math.max(1, Wd * 0.28));      // corps + reflet
      ctx.fillStyle = '#e2c25a'; ctx.fillRect(-L / 2 + L * 0.58, -Wd / 2, Math.max(1, L * 0.07), Wd);      // ceinture de forcement
      ctx.fillStyle = '#2a2d31'; ctx.beginPath(); ctx.moveTo(L / 2 - L * 0.3, -Wd / 2); ctx.lineTo(L / 2 + L * 0.12, 0); ctx.lineTo(L / 2 - L * 0.3, Wd / 2); ctx.fill();      // pointe
      ctx.restore();
    }
    for (const e of EXP) { const f = e.t / 0.6, r = e.r * T * (0.5 + f * 0.7); ctx.globalAlpha = 1 - f; ctx.fillStyle = f < 0.4 ? '#ffd34d' : '#e8761c'; ctx.beginPath(); ctx.arc(e.x * T, e.y * T, r, 0, 6.283); ctx.fill(); ctx.fillStyle = '#5a5047'; ctx.beginPath(); ctx.arc(e.x * T, (e.y - f * 0.8) * T, r * 0.7, 0, 6.283); ctx.fill(); ctx.globalAlpha = 1; }
  };
  // ---------- les canons (unités) ----------
  const cannonsOf = id => G.units.filter(u => u.type === 'cannon' && u.owner === id && !u.dead);
  const capCannons = id => 2 + G.players[id].castle;
  const freeSold = (id, x, y, r) => G.units.filter(u => u.owner === id && u.type === 'soldier' && !u.crew && !u.field && !u.push && !u.d && !u.dead && Math.hypot(u.x - x, u.y - y) <= r).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y));
  function makeCannon(id, k) {
    const L = CNL[k], p = G.players[id], fac = G.blds.filter(b => b.owner === id && CFL[b.type] && CFL[b.type].lv >= L.fac);
    if (!isOpen(id, resOfItem('cf' + L.fac))) return LOCKMSG;
    if (!fac.length) return '🏭 Construis d’abord : ' + CFL['cf' + L.fac].n + ' (🔨 Construire › Artillerie)';
    if (cannonsOf(id).length >= capCannons(id)) return '⛔ Maximum de ' + capCannons(id) + ' canons (améliore ton château)';
    if (p.gold < L.cost) return 'Pas assez d’or (' + L.cost + ' 💰)';
    const f = fac[0], crew = freeSold(id, f.x + (f.w || 1) / 2, f.y + (f.h || 1) / 2, 40).slice(0, L.crew); if (crew.length < L.crew) return '🪖 Il faut ' + L.crew + ' soldats libres pour servir ce canon';
    p.gold -= L.cost; const s = spawnPos(f), u = addUnit(id, 'cannon', s.x, s.y, { kind: k }); u.hp = u.max = L.hp; u.dmg = 0; u.face = 1; u.rl = 2; u.crew = crew; crew.forEach(m => { m.crew = u; }); return true;
  }
  const pickTarget = (c, L) => {
    const O = c.owner, cx = c.x + 0.5, cy = c.y + 0.5, t = foesNear(cx, cy, L.range, O, true, engaged(O));
    if (t && t.type === 'soldier' && Math.hypot(t.x - cx, t.y - cy) >= 3) return t;
    let best = null, bd = 1e9; for (const b of G.blds) { if (b.owner === O || allied(O, b.owner) || !atWar(O, b.owner)) continue; const d = Math.hypot(b.x + (b.w || 1) / 2 - cx, b.y + (b.h || 1) / 2 - cy); if (d > L.range || d < 3) continue; const pr = b.type === 'base' ? d - 8 : d; if (pr < bd) { bd = pr; best = b; } }
    return best || (t && Math.hypot(t.x - cx, t.y - cy) >= 3 ? t : null);
  };
  const stepCannon = (c, dt) => {
    if (c.dead) return; const L = CNL[c.kind || 0]; c.crew = (c.crew || []).filter(m => !m.dead && m.crew === c); c.flash = Math.max(0, (c.flash || 0) - dt); c.rec = Math.max(0, (c.rec || 0) - dt * 4); c.rl = Math.max(0, (c.rl || 0) - dt); c.mv = false;
    if ((c.ct = (c.ct || 0) - dt) <= 0) { c.ct = 2; if (c.crew.length < L.crew) { const m = freeSold(c.owner, c.x, c.y, 8)[0]; if (m) { m.crew = c; c.crew.push(m); } } }      // un soldat libre vient remplacer un servant tombé
    if (!c.crew.length) return;      // sans servants, un canon ne bouge ni ne tire
    if ((c.sn = (c.sn || 0) - dt) <= 0) { c.sn = 0.3 + Math.random() * 0.1; c.tg = pickTarget(c, L); }
    const t = c.tg;
    if (t) { const tx = t.cat !== undefined ? t.x + (t.w || 1) / 2 : t.x + 0.5, ty = t.cat !== undefined ? t.y + (t.h || 1) / 2 : t.y + 0.5; if (t.dead || Math.hypot(tx - c.x - 0.5, ty - c.y - 0.5) > L.range + 0.5) c.tg = null; else { c.face = tx >= c.x + 0.5 ? 1 : -1; if (c.rl <= 0) fireShell(c, L, t); return; } }      // il ne bouge plus pour tirer
    if (c.mar) { sqCannon(c, dt); return; }      // en colonne : il garde sa place derrière le groupe
    if (c.field) {      // il avance, poussé par ses servants
      const W = CFG.W, x = Math.round(c.x), y = Math.round(c.y), here = c.field[y * W + x]; if (here === undefined || here <= 0) { c.field = null; return; }
      let best = null, bv = here; for (const [dx, dy] of DIRS) { const nx = x + dx, ny = y + dy; if (!GameMap.inb(nx, ny)) continue; const v = c.field[ny * W + nx]; if (v >= 0 && v < bv && !(G.grid[ny][nx] && G.grid[ny][nx].type === 'base') && !(G.grid[ny][nx] && G.grid[ny][nx].owner !== c.owner && G.grid[ny][nx].cat === 'wall')) { bv = v; best = [nx, ny]; } }
      if (!best) { c.field = null; return; } c.face = best[0] >= x ? (best[0] > x ? 1 : c.face || 1) : -1; c.mv = true; moveToward(c, best[0], best[1], 1.5, dt);
    } else { wander(c, dt); separate(c, dt); }      // au repos : il se balade dans le pays avec ses servants, comme un PNJ
  };
  const crewStep = (u, dt) => {      // les servants poussent le canon : ils restent autour de lui
    const c = u.crew; if (!c || c.dead || (c.crew || []).indexOf(u) < 0) { u.crew = null; return false; }
    u.field = null; u.push = false;
    if ((u.dsc = (u.dsc || 0) - dt) <= 0) { u.dsc = 0.2 + Math.random() * 0.1; u.eng = !!(u.d || findFoe(u, 1.6).best); }
    if (u.eng || u.d) { _stepUnit(u, dt); return true; }
    const i = c.crew.indexOf(u), f = c.face || 1, ox = c.x - f * (0.9 + (i >> 1) * 0.7), oy = c.y + ((i & 1) ? 0.5 : -0.4) + 0.1;
    if (Math.hypot(ox - u.x, oy - u.y) > 0.2) moveToward(u, ox, oy, CFG.soldierSpeed, dt); u.cd -= dt; separate(u, dt); return true;
  };
  window.marchCannons = id => cannonsOf(id).filter(c => !c.dead && !c.mar && c.crew && c.crew.length);      // les canons libres se placent derrière les colonnes
  const armCannons = id => { const s = G.units.find(u => u.owner === id && u.type === 'soldier' && u.field && !u.crew); if (!s) return; for (const c of cannonsOf(id).concat(tanksOf(id))) c.field = s.field; };      // les canons suivent l'armée, à leur pas
  // ===== 🛡️ CHARS de 1914 : lents, très solides, mitrailleuses + obus contre les bâtiments. Il faut une usine de chars (recherche 🧪 puis 🔨 Construire › Chars) =====
  const TANKS = false;      // 🛡️ chars désactivés partout (pour les réactiver : `!!window.CREATIF`)
  const TKL = [
    { id: 'tk1', kind: 0, n: 'Mark IV (Royaume-Uni)', cost: 2000, hp: 420, fac: 1, blast: 4, d: 'le char « losange » britannique, avec ses deux canons latéraux' },
    { id: 'tk2', kind: 1, n: 'Saint-Chamond (France)', cost: 2500, hp: 620, fac: 2, blast: 5, d: 'long char français armé d’un canon de 75 mm dans le nez' },
    { id: 'tk3', kind: 2, n: 'A7V Sturmpanzerwagen (Allemagne)', cost: 3000, hp: 880, fac: 3, blast: 7, d: 'forteresse roulante allemande : canon de 57 mm et six mitrailleuses' }
  ];
  const TFL = {
    tf1: { w: 4, h: 3, lv: 1, n: 'Usine de chars', cost: 1500, xp: 1500 },
    tf2: { w: 5, h: 3, lv: 2, n: 'Grande usine de chars', cost: 2500, xp: 2300 },
    tf3: { w: 5, h: 4, lv: 3, n: 'Complexe blindé', cost: 4000, xp: 3200 }
  };
  const tfModels = lv => TKL.filter(m => m.fac <= lv).map(m => m.n.split(' (')[0]).join(', ');
  if (TANKS) for (const [id, L] of Object.entries(TFL)) ITEMS[id] = { id, cat: 'tank', tier: Math.max(2, L.lv), name: L.n, cost: L.cost, hp: 400 + 120 * L.lv, w: L.w, h: L.h, once: true, info: '🛡️ fabrique : ' + tfModels(L.lv) + ' · ' + L.w + '×' + L.h + ' blocs' };
  const tankSprites = {};
  function tankSprite(kind, T, col, ph) {      // dessinés d'après les vrais chars de 1914-1918 : Mark IV britannique (losange), Saint-Chamond français, A7V allemand
    const key = kind + '|' + T + '|' + col + '|' + ph; if (tankSprites[key]) return tankSprites[key];
    const ap = T / 16, W = Math.ceil(60 * ap), H = Math.ceil(34 * ap), c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    const R = (x, y, w, h, f) => { g.fillStyle = f; g.fillRect(Math.round(x * ap), Math.round(y * ap), Math.max(1, Math.round(w * ap)), Math.max(1, Math.round(h * ap))); };
    const path = pts => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x * ap, y * ap) : g.moveTo(x * ap, y * ap)); g.closePath(); };
    const poly = (pts, f, st, lw) => { path(pts); if (f) { g.fillStyle = f; g.fill(); } if (st) { g.strokeStyle = st; g.lineWidth = lw * ap; g.lineJoin = 'round'; g.stroke(); } };
    const grad = (y0, y1, a, b) => { const q = g.createLinearGradient(0, y0 * ap, 0, y1 * ap); q.addColorStop(0, a); q.addColorStop(1, b); return q; };
    const circ = (x, y, r, f) => { g.fillStyle = f; g.beginPath(); g.arc(x * ap, y * ap, r * ap, 0, 6.2832); g.fill(); };
    const treads = (pts, wd) => {      // chenille : semelles articulées qui défilent quand le char roule
      poly(pts, null, '#1f1f1b', wd); g.save(); g.setLineDash([1.5 * ap, 1.3 * ap]); g.lineDashOffset = -ph * 1.4 * ap; poly(pts, null, '#77705c', wd * 0.62); g.restore(); poly(pts, null, '#33312a', 0.7);
    };
    const camo = (pts, patches) => { g.save(); path(pts); g.clip(); patches.forEach(([x, y, w, h, f]) => { g.fillStyle = f; g.beginPath(); g.ellipse(x * ap, y * ap, w * ap, h * ap, 0, 0, 6.2832); g.fill(); }); g.restore(); };
    R(2, 29.6, 56, 2.4, 'rgba(0,0,0,0.26)');
    if (kind === 0) {      // MARK IV : losange, chenilles autour de toute la coque, 2 tourelles de flanc (canon de 6 livres), poutre de dégagement sur le toit, queue à roulettes
      treads([[6, 27], [20, 6], [40, 6], [55, 27]], 4.4);
      const hull = [[13, 24], [22, 9], [38, 9], [49, 24]]; poly(hull, grad(9, 24, '#85804e', '#55512f'), '#3d3a22', 1);
      camo(hull, [[27, 14, 6, 2.4, '#5a5f3a'], [40, 19, 6, 2.6, '#4b4630'], [19, 20, 5, 2, '#4b4630'], [33, 21, 5, 1.6, '#5a5f3a']]);
      R(22, 9.3, 16, 1, '#a39d68'); R(14, 17, 32, 0.8, '#47432a'); for (let i = 0; i < 9; i++) R(15 + i * 3.6, 18.3, 0.9, 0.9, '#33301c');      // rivets
      R(23, 2.4, 13, 6.4, grad(2.4, 8.8, '#8d8855', '#625e3a')); R(23, 2.4, 13, 1, '#b3ad76'); R(25, 4.2, 3.4, 1, '#14140e'); R(31, 4.2, 3.4, 1, '#14140e'); R(26, 1, 6, 1.6, '#4b4829');      // poste de pilotage + fentes
      R(15, 3.2, 3.2, 5, '#2d2d29'); R(14.4, 2.4, 4.4, 1.2, '#4a4a46');      // pot d'échappement
      R(14, 4.4, 30, 1.8, '#8a6a38'); R(14, 4.4, 30, 0.6, '#a98448'); R(13, 3.8, 1.6, 3, '#3c3c38'); R(43.4, 3.8, 1.6, 3, '#3c3c38');      // poutre de dégagement
      R(32, 13, 13, 9, grad(13, 22, '#7a7648', '#55512f')); R(32, 13, 13, 1, '#a39d68'); R(32, 13, 1, 9, '#47432a'); R(44, 16.6, 9, 2.4, '#2c2c28'); R(44, 16.6, 9, 0.7, '#6a6a65'); R(52, 15.9, 2.2, 3.8, '#222');      // tourelle de flanc + canon
      R(14, 13, 9, 9, grad(13, 22, '#7a7648', '#55512f')); R(14, 13, 9, 1, '#a39d68'); R(8.6, 16.6, 6, 2, '#2c2c28'); R(8, 16, 1.8, 3.2, '#222');
      R(25, 10.6, 5, 4, '#fff'); R(25.7, 11.3, 3.6, 2.6, '#1d4fa8'); R(26.6, 11.9, 1.8, 1.4, '#fff'); R(27.1, 12.3, 0.8, 0.6, '#c1121f');      // cocarde
      R(1, 21, 8, 1.4, '#33312a'); circ(3, 25.2, 3.1, '#2a2a26'); circ(3, 25.2, 1.9, '#6e6a5a'); circ(3, 25.2, 0.7, '#222');      // queue
      R(39, 1.2, 1, 4, '#2b1c10'); R(39, 0.8, 5, 2.6, col || '#c1121f');
    } else if (kind === 1) {      // SAINT-CHAMOND : très long, nez en surplomb avec canon de 75 mm, camouflage à taches bordées de noir, chenilles basses
      treads([[11, 28], [11, 22.4], [45, 22.4], [49, 28]], 4);
      for (let i = 0; i < 8; i++) { circ(14.5 + i * 4.3, 26.2, 1.8, '#4a4a43'); circ(14.5 + i * 4.3, 26.2, 0.7, '#9a9a8c'); }
      R(10, 21, 38, 1.6, '#3d3d36');      // carter de suspension
      const hull = [[3, 22], [3, 11], [8, 7], [38, 7], [51, 15], [51, 22]]; poly(hull, grad(7, 22, '#5d7387', '#3f5262'), '#14181d', 1.2);
      camo(hull, [[15, 12, 7, 3.4, '#9a8f64'], [33, 12, 6, 3, '#4d5e43'], [44, 18, 5, 2.4, '#9a8f64'], [9, 18, 5, 2.4, '#4d5e43'], [26, 19, 7, 2.4, '#9a8f64']]);
      poly([[3, 22], [3, 11], [8, 7], [38, 7], [51, 15], [51, 22]], null, '#14181d', 1);
      R(8, 7.3, 30, 1, '#9fb7c9'); for (let i = 0; i < 12; i++) R(5 + i * 3.8, 14.4, 0.9, 0.9, '#252d35');
      R(49, 12.2, 11, 2.8, '#2c2c28'); R(49, 12.2, 11, 0.8, '#6e6e68'); R(57.4, 11.4, 2.4, 4.4, '#222'); R(46, 11, 4.4, 5, '#35424d');      // canon de 75 mm
      R(14, 2.4, 10, 4.8, grad(2.4, 7.2, '#6d8296', '#44586a')); R(14, 2.4, 10, 1, '#a9bfd0'); R(17, 3.8, 4, 1, '#0d1013'); R(18, 0.8, 2.4, 1.8, '#2b3a47');      // coupole
      R(27, 10.6, 5, 3.6, '#0f1317'); R(28.2, 11.4, 1.6, 1.4, '#6e8296');      // fente
      R(34, 8.2, 3, 1.5, '#222'); R(34.4, 8.5, 6, 0.8, '#6e6e68');      // mitrailleuse
      R(5, 14.5, 4.4, 3.4, '#fff'); R(5.6, 15, 3.2, 2.4, '#1d4fa8'); R(6.4, 15.6, 1.6, 1.2, '#fff'); R(6.9, 15.9, 0.8, 0.6, '#c1121f');
      R(0.6, 19.4, 3.6, 1.2, '#2c2c28');
      R(9, 3.6, 1, 4, '#2b1c10'); R(9, 3, 4.6, 2.4, col || '#c1121f');
    } else {      // A7V : énorme caisse haute en tôle gris-feldgrau, canon de 57 mm au nez, mitrailleuses, croix noire, deux chenilles à nombreux galets
      treads([[6, 28.4], [6, 23], [45, 23], [49, 28.4]], 4.4);
      for (let i = 0; i < 9; i++) { circ(10 + i * 4.1, 26.6, 1.7, '#4a4a43'); circ(10 + i * 4.1, 26.6, 0.65, '#9a9a8c'); }
      R(5, 21.6, 44, 1.6, '#3a3a34');
      const hull = [[3, 22], [3, 4], [31, 4], [37, 9], [48, 9], [50, 22]]; poly(hull, grad(4, 22, '#6b736a', '#454c44'), '#2a2f2a', 1.2);
      camo(hull, [[12, 16, 7, 3, '#555c4b'], [27, 14, 8, 3.4, '#7d7a5c'], [41, 17, 6, 2.6, '#555c4b'], [20, 8, 6, 2, '#7d7a5c']]);
      R(3.5, 4.4, 28, 1.2, '#97a094'); R(3, 12.6, 46, 1, '#363c35'); for (let i = 0; i < 12; i++) { R(5 + i * 3.7, 6.6, 0.9, 0.9, '#2d322d'); R(5 + i * 3.7, 19.2, 0.9, 0.9, '#2d322d'); }
      R(8, 0.4, 17, 3.8, grad(0.4, 4.2, '#7c857b', '#555c54')); R(8, 0.4, 17, 1, '#aab3a8'); for (let i = 0; i < 4; i++) R(10 + i * 4, 1.8, 2.2, 0.9, '#10130f'); R(26, 1.6, 5.2, 2.6, '#555c54');      // coupole haute
      R(38.6, 9.4, 16, 3, '#2c2c28'); R(38.6, 9.4, 16, 0.9, '#707069'); R(53, 8.6, 3, 4.6, '#1c1c1a'); R(34.5, 9, 5.4, 5.4, '#363c35'); R(34.5, 9, 5.4, 0.9, '#6b736a');      // canon de 57 mm
      for (const x of [10, 20, 30, 40]) { R(x, 15, 2.8, 2.4, '#171a16'); R(x + 2.4, 15.7, 3, 0.9, '#707069'); }      // 6 mitrailleuses
      R(11, 6.6, 11, 7.4, '#f3f3ee'); R(12.4, 8, 8.2, 4.6, '#14161a'); R(15.6, 6.8, 1.8, 7, '#14161a'); R(11, 9.6, 11, 1.8, '#14161a');      // Balkenkreuz
      R(46, 14, 2.4, 6, '#2a2f2a'); R(46.3, 14.4, 1.8, 5.2, '#10130f');      // porte
      R(0.4, 18.6, 3.6, 1.2, '#2c2c28');
      R(4, 1, 1, 3.6, '#2b1c10'); R(4, 0.6, 4.6, 2.4, col || '#c1121f');
    }
    return tankSprites[key] = c;
  }
  function drawTank(ctx, u, col) {
    const T = CFG.T, ph = u.mv ? ((Math.floor((u.x + u.y) * 3)) & 1) : 0, sp = tankSprite(u.kind || 0, T, col, ph), cx = (u.x + 0.5) * T, cy = (u.y + 0.5) * T, f = u.face || 1;
    ctx.save(); if (f < 0) { ctx.translate(cx, 0); ctx.scale(-1, 1); ctx.translate(-cx, 0); }
    const k = 1.0, sw = sp.width * k, sh = sp.height * k; ctx.drawImage(sp, cx - sw * 0.5, cy + T * 0.8 - sh * 0.92, sw, sh); ctx.restore();
    if (u.flash > 0) { ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(cx + f * sp.width * 0.42, cy - T * 0.2, T * 0.4, 0, 6.283); ctx.fill(); }
    if (u.hp < u.max) { ctx.fillStyle = '#300'; ctx.fillRect(cx - T * 0.9, cy - T * 1.45, T * 1.8, 3); ctx.fillStyle = '#6cd04a'; ctx.fillRect(cx - T * 0.9, cy - T * 1.45, T * 1.8 * Math.max(0, u.hp / u.max), 3); }
  }
  // ---------- usines de chars : hangar de tôle ondulée, grand portail avec un char qui sort, grue, cheminées ----------
  function drawTF(ctx, b, col) {
    const T = CFG.T, u = T / 16, w = b.w, h = b.h, X = b.x * T, Y = b.y * T, lv = TFL[b.type].lv, WW = 16 * w, HH = 16 * h;
    const P = (x, y, ww, hh, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(X + x * u), Math.round(Y + y * u), Math.max(1, Math.round(ww * u)), Math.max(1, Math.round(hh * u))); };
    const wall = (x, y, ww, hh) => { P(x, y, ww, hh, '#7a838c'); for (let i = 0; i < ww; i += 2.4) P(x + i, y, 1, hh, '#68717a'); P(x, y, ww, 1.2, '#9aa4ad'); for (let j = 4; j < hh; j += 8) for (let i = 1; i < ww; i += 6) P(x + i, y + j, 0.8, 0.8, '#454c53'); };
    const vault = (x, y, ww, hh) => { for (let k = 0; k < hh; k++) { const s = Math.sin(Math.PI * (k + 0.5) / hh / 2 + Math.PI / 2 - Math.PI / 2); } ctx.fillStyle = '#4f5964'; ctx.beginPath(); ctx.moveTo(X + x * u, Y + (y + hh) * u); ctx.quadraticCurveTo(X + (x + ww / 2) * u, Y + (y - hh * 0.8) * u, X + (x + ww) * u, Y + (y + hh) * u); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#3a424a'; ctx.lineWidth = u * 0.8; for (let i = 3; i < ww; i += 5) { ctx.beginPath(); ctx.moveTo(X + (x + i) * u, Y + (y + hh) * u); ctx.quadraticCurveTo(X + (x + i) * u, Y + (y + hh * 0.35) * u, X + (x + i) * u, Y + (y + hh * 0.1 + Math.abs(i - ww / 2) * 0.0) * u); ctx.stroke(); } };
    const chim = (x, top, ww) => { P(x, top, ww, HH * 0.55 - top, '#5b5f66'); P(x, top, ww, 1.4, '#2b2d31'); P(x + ww - 1, top, 1, HH * 0.55 - top, '#44474d'); for (let k = 0; k < 3; k++) { ctx.globalAlpha = 0.45 - k * 0.12; ctx.fillStyle = '#cfcfcf'; ctx.beginPath(); ctx.arc(X + (x + ww / 2 + k * 1.6) * u, Y + (top - 2.5 - k * 3.2) * u, (2.2 + k * 1.1) * u, 0, 6.283); ctx.fill(); } ctx.globalAlpha = 1; };
    const sand = (x, y, n) => { for (let i = 0; i < n; i++) { P(x + i * 3.4, y, 3.8, 2.8, '#b9a26a'); P(x + i * 3.4, y, 3.8, 0.8, '#d7c488'); } };
    P(0, HH - 2, WW, 2, 'rgba(0,0,0,0.25)');
    const door = (x, ww, hh) => { P(x - 1, HH - 3 - hh - 1.5, ww + 2, hh + 1.5, '#2b3037'); P(x, HH - 3 - hh, ww, hh, '#15181c'); P(x + ww / 2 - 0.4, HH - 3 - hh, 0.8, hh, '#2b3037'); P(x, HH - 3 - hh, ww, 1, '#f2b705'); };
    if (lv === 1) {
      wall(3, 12, WW - 6, HH - 15); vault(3, 3, WW - 6, 10); chim(WW - 12, 0, 4); door(WW / 2 - 9, 18, 17);
    } else if (lv === 2) {
      wall(2, 12, WW - 4, HH - 15); vault(2, 2, WW / 2 - 1, 11); vault(WW / 2 + 1, 2, WW / 2 - 1, 11); chim(6, 0, 4); chim(WW - 10, 1, 4); door(WW / 2 - 12, 24, 20);
      P(WW - 20, 8, 12, 1.4, '#32383f'); P(WW - 20, 8, 1.2, 6, '#32383f'); P(WW - 9.4, 8, 1.2, 6, '#32383f');
    } else {
      wall(2, 14, WW - 4, HH - 17); vault(2, 3, WW / 3 - 1, 12); vault(WW / 3 + 1, 3, WW / 3 - 2, 12); vault(2 * WW / 3, 3, WW / 3 - 2, 12); chim(5, 0, 5); chim(WW - 11, 0, 5); chim(WW / 2 - 2, 2, 4);
      door(10, 20, 19); door(WW - 32, 20, 19); P(3, 4, WW - 6, 1.4, '#32383f'); P(WW / 2 - 0.5, 4, 1, 9, '#222'); P(WW / 2 - 2, 13, 4, 1.8, '#222');      // grue
    }
    sand(2, HH - 6, Math.max(2, w)); sand(WW - 3 - 3.4 * Math.max(2, w), HH - 6, Math.max(2, w));
    P(WW - 6, 2, 1, 10, '#3a2a1a'); P(WW - 5, 2, 5, 3, col || '#c1121f');
  }
  const _drawBuildingTF = drawBuilding; drawBuilding = (ctx, b, col) => TFL[b.type] ? drawTF(ctx, b, col) : _drawBuildingTF(ctx, b, col);
  // ---------- les chars ----------
  const tanksOf = id => G.units.filter(u => u.type === 'tank' && u.owner === id && !u.dead);
  const capTanks = id => 1 + G.players[id].castle;
  function makeTank(id, k) {
    const L = TKL[k], p = G.players[id], fac = G.blds.filter(b => b.owner === id && TFL[b.type] && TFL[b.type].lv >= L.fac);
    if (!isOpen(id, resOfItem('tf' + L.fac))) return LOCKMSG;
    if (!fac.length) return '🏭 Construis d’abord : ' + TFL['tf' + L.fac].n + ' (🔨 Construire › Chars)';
    if (tanksOf(id).length >= capTanks(id)) return '⛔ Maximum de ' + capTanks(id) + ' chars (améliore ton château)';
    if (p.gold < L.cost) return 'Pas assez d’or (' + L.cost + ' 💰)';
    p.gold -= L.cost; const s = spawnPos(fac[0]), u = addUnit(id, 'tank', s.x, s.y, { kind: k }); u.hp = u.max = L.hp; u.dmg = 0; u.face = 1; u.rl = 3; u.mt = 0; return true;
  }
  const tankTarget = c => {      // un bâtiment ennemi à portée d'obus (en guerre seulement)
    const O = c.owner, cx = c.x + 0.5, cy = c.y + 0.5; let best = null, bd = 1e9;
    for (const b of G.blds) { if (b.owner === O || allied(O, b.owner) || !atWar(O, b.owner)) continue; const d = Math.hypot(b.x + (b.w || 1) / 2 - cx, b.y + (b.h || 1) / 2 - cy); if (d > 9 || d < 2.5) continue; const pr = b.type === 'base' ? d - 5 : d; if (pr < bd) { bd = pr; best = b; } }
    return best;
  };
  const TSHELL = { dmg: 9, rad: 1.4 };
  const stepTank = (c, dt) => {
    if (c.dead) return; c.flash = Math.max(0, (c.flash || 0) - dt); c.rl = Math.max(0, (c.rl || 0) - dt); c.mt = Math.max(0, (c.mt || 0) - dt); c.mv = false;
    const O = c.owner, cx = c.x + 0.5, cy = c.y + 0.5;
    if ((c.sn = (c.sn || 0) - dt) <= 0) { c.sn = 0.25 + Math.random() * 0.1; c.fs = engaged(O) || window.DEFLINE ? foesNear(cx, cy, 8, O, true, engaged(O)) : null; c.tb = tankTarget(c); }
    const f = c.fs; if (f && !f.dead && c.mt <= 0 && f.owner !== O && atWar(O, f.owner)) { c.mt = 0.45; c.face = f.x >= c.x ? 1 : -1; c.flash = 0.08; shoot(cx + c.face * 1.2, cy - 0.3, f, 5 + c.kind * 1.5, O); }
    const tb = c.tb; if (tb && !tb.dead && c.rl <= 0) { c.rl = 4; c.face = (tb.x + (tb.w || 1) / 2) >= cx ? 1 : -1; c.flash = 0.14; fireShell(c, { dmg: TSHELL.dmg, rad: TKL[c.kind || 0].blast / 2, sq: TKL[c.kind || 0].blast }, tb); c.rl = 4; }
    if (tb && !tb.dead) return;      // il s'arrête pour bombarder un bâtiment
    if (c.field) {
      const W = CFG.W, x = Math.round(c.x), y = Math.round(c.y), here = c.field[y * W + x]; if (here === undefined || here <= 0) { c.field = null; return; }
      let best = null, bv = here; for (const [dx, dy] of DIRS) { const nx = x + dx, ny = y + dy; if (!GameMap.inb(nx, ny)) continue; const v = c.field[ny * W + nx]; if (v >= 0 && v < bv && !(G.grid[ny][nx] && (G.grid[ny][nx].type === 'base' || (G.grid[ny][nx].owner !== O && G.grid[ny][nx].cat === 'wall')))) { bv = v; best = [nx, ny]; } }
      if (!best) { c.field = null; return; } if (best[0] !== x) c.face = best[0] > x ? 1 : -1; c.mv = true; moveToward(c, best[0], best[1], 2.6, dt);      // vitesse du char : 1,1 + 1,5
    } else { wander(c, dt); separate(c, dt); c.mv = true; }
  };
  const tankBots = () => {
    if (!TANKS) return;
    const bots = G.players.filter(q => q.alive && q.id > 0 && q.castle >= 2 && G.time > 180 && q.gold > 2300); if (!bots.length) return; const q = bots[irnd(0, bots.length - 1)];
    if (!G.blds.some(b => b.owner === q.id && TFL[b.type])) { const tt = [3, 2, 1].map(l => 'tf' + l).find(t => isOpen(q.id, resOfItem(t)) && q.gold > TFL[t].cost + 600); if (tt && Math.random() < 0.8) { const tl = ownTiles(q.id); for (let i = 0; i < 120 && tl.length; i++) { const k = tl[irnd(0, tl.length - 1)], x = k % CFG.W, y = (k / CFG.W) | 0; if (build(q.id, tt, x, y)) break; } } return; }
    if (tanksOf(q.id).length >= capTanks(q.id) || Math.random() > 0.6) return; const lv = Math.max(...G.blds.filter(b => b.owner === q.id && TFL[b.type]).map(b => TFL[b.type].lv));
    for (let k = TKL.length - 1; k >= 0; k--) if (TKL[k].fac <= lv && isOpen(q.id, resOfItem('tf' + TKL[k].fac)) && q.gold > TKL[k].cost + 400) { makeTank(q.id, k); break; }
  };
  const tankWar = () => {
    if (!TANKS) return;      // les bots en guerre lancent leurs chars vers le bâtiment ennemi le plus proche (puis ils s'arrêtent pour bombarder)
    for (const q of G.players) {
      if (!q.alive || q.id === 0 || G.time < (q.tkT || 0)) continue; const idle = tanksOf(q.id).filter(c => !c.field); if (!idle.length || !inWar(q.id)) continue; q.tkT = G.time + 10 + Math.random() * 8;
      const foes = G.players.filter(o => o.alive && o.id !== q.id && atWar(q.id, o.id) && !allied(q.id, o.id)); if (!foes.length) continue;
      const c0 = idle[0]; let best = null, bd = 1e9;
      for (const b of G.blds) { if (!foes.some(o => o.id === b.owner) || b.cat === 'wall') continue; const d = Math.hypot(b.x - c0.x, b.y - c0.y); if (d < bd) { bd = d; best = b; } }
      if (!best) continue; let f = null;
      for (const [dx, dy] of [[0, 3], [0, -3], [3, 0], [-3, 0], [3, 3], [-3, -3], [0, 5], [5, 0], [-5, 0], [0, -5]]) { const x = best.x + dx, y = best.y + dy; if (!GameMap.inb(x, y) || !GameMap.passable(x, y) || (G.grid[y] && G.grid[y][x])) continue; f = makeField(x, y); if (f) break; }
      if (f) idle.forEach(c => { c.field = f; });
    }
  };
  window.TANK = { makeTank, tanksOf, TKL };
  { const _rsT = renderSheet; renderSheet = function () {      // 👥 PNJ › 🛡️ Chars : fabriquer un char
    _rsT(); if (!TANKS || !window.CH2ON || sheetMode !== 'pnj') return;
    const box = document.getElementById('sheet'), tabs = box && box.querySelector('.tabs'); if (!tabs) return;
    const tb = document.createElement('button'); tb.className = 'tab' + (pCat === 'tnk' ? ' on' : ''); tb.textContent = '🛡️ Chars'; tb.onclick = () => { pCat = 'tnk'; renderSheet(); }; tabs.insertBefore(tb, tabs.lastElementChild);
    if (pCat !== 'tnk') return; box.querySelectorAll('.it').forEach(e => e.remove());
    const info = document.createElement('div'); info.style.cssText = 'font-size:12px;color:#8ea2c4;padding:4px 6px'; info.textContent = '🛡️ ' + tanksOf(0).length + ' / ' + capTanks(0) + ' chars · solides, lents, ils suivent ton armée'; box.append(info);
    TKL.forEach((m, k) => {
      const open = isOpen(0, resOfItem('tf' + m.fac)), has = G.blds.some(b => b.owner === 0 && TFL[b.type] && TFL[b.type].lv >= m.fac), b = document.createElement('button'), t = document.createElement('b'), sm = document.createElement('small');
      b.className = 'it' + (open && has ? '' : ' lock'); t.textContent = m.n; sm.textContent = m.cost + ' 💰 · ' + m.hp + ' PV · zone détruite ' + m.blast + '×' + m.blast + ' blocs · ' + m.d + (open ? (has ? '' : ' · 🏭 construis : ' + TFL['tf' + m.fac].n) : ' · 🧪 recherche requise'); b.append(t, document.createElement('br'), sm);
      b.onclick = () => { const r = makeTank(0, k); toast(r === true ? '🛡️ Char prêt : ' + m.n.split(' (')[0] : r); renderSheet(); }; box.append(b);
    });
  }; }
  window.ART = { makeCannon, cannonsOf, SH, EXP };
  const artBots = () => {
    const bots = G.players.filter(q => q.alive && q.id > 0 && q.castle >= 2 && G.time > 120); if (!bots.length) return; const q = bots[irnd(0, bots.length - 1)];
    if (!G.blds.some(b => b.owner === q.id && CFL[b.type])) { const tt = [4, 3, 2, 1].map(l => 'cf' + l).find(t => isOpen(q.id, resOfItem(t)) && q.gold > CFL[t].cost + 300); if (tt && Math.random() < 0.5) { const tl = ownTiles(q.id); for (let i = 0; i < 120 && tl.length; i++) { const k = tl[irnd(0, tl.length - 1)], x = k % CFG.W, y = (k / CFG.W) | 0; if (build(q.id, tt, x, y)) break; } } return; }
    if (cannonsOf(q.id).length >= capCannons(q.id) || Math.random() > 0.5) return; const lv = Math.max(...G.blds.filter(b => b.owner === q.id && CFL[b.type]).map(b => CFL[b.type].lv));
    for (let k = CNL.length - 1; k >= 0; k--) if (CNL[k].fac <= lv && q.gold > CNL[k].cost + 400) { makeCannon(q.id, k); break; }
  };
  const _renderSheetArt = renderSheet; renderSheet = function () {      // 👥 PNJ › 💣 Canons : fabriquer un canon
    _renderSheetArt(); if (!window.CH2ON || sheetMode !== 'pnj') return;
    const box = document.getElementById('sheet'), tabs = box && box.querySelector('.tabs'); if (!tabs) return;
    const tb = document.createElement('button'); tb.className = 'tab' + (pCat === 'can' ? ' on' : ''); tb.textContent = '💣 Canons'; tb.onclick = () => { pCat = 'can'; renderSheet(); }; tabs.insertBefore(tb, tabs.lastElementChild);
    if (pCat !== 'can') return; box.querySelectorAll('.it').forEach(e => e.remove());
    const n = cannonsOf(0).length, info = document.createElement('div'); info.style.cssText = 'font-size:12px;color:#8ea2c4;padding:4px 6px'; info.textContent = '💣 ' + n + ' / ' + capCannons(0) + ' canons · ils sont poussés par des soldats libres et suivent ton armée'; box.append(info);
    CNL.forEach((m, k) => {
      const open = isOpen(0, resOfItem('cf' + m.fac)), has = G.blds.some(b => b.owner === 0 && CFL[b.type] && CFL[b.type].lv >= m.fac), b = document.createElement('button'), t = document.createElement('b'), sm = document.createElement('small');
      b.className = 'it' + (open && has ? '' : ' lock'); t.textContent = m.n; sm.textContent = m.cost + ' 💰 · ' + m.crew + ' servants · portée ' + m.range + ' · ' + m.dmg + ' dégâts · recharge ' + RELOAD + ' s' + (open ? (has ? '' : ' · 🏭 construis : ' + CFL['cf' + m.fac].n) : ' · 🧪 recherche requise'); b.append(t, document.createElement('br'), sm);
      b.onclick = () => { const r = makeCannon(0, k); toast(r === true ? '💣 Canon prêt : ' + m.n.split(' (')[0] : r); renderSheet(); }; box.append(b);
    });
  };
  const mgBots = () => { if (!MGON) return; const bots = G.players.filter(q => q.alive && q.id > 0 && q.castle >= 2 && G.time > 90); if (!bots.length || Math.random() > 0.7) return; const q = bots[irnd(0, bots.length - 1)]; if (!noFree(q) && !inWar(q.id)) return; const tt = [4, 3, 2, 1].map(l => 'mg' + l).find(t => isOpen(q.id, resOfItem(t)) && q.gold > MGL[t].cost + 350); if (!tt || nCat(q.id, 'mg') >= limitOf(q.id, 'mg')) return; mgSpot(q, tt); };
  // ===== 🛡️ LIGNE DE DÉFENSE : quand un pays est attaqué, ses soldats (qui n'attaquent pas) ne foncent pas : ils se mettent en ligne le long de la frontière, là où l'attaque a lieu =====
  window.DEFLINE = true;      // (les bots ne courent plus vers l'ennemi : ils tiennent la ligne)
  const terrAt = (x, y) => GameMap.inb(Math.round(x), Math.round(y)) ? G.terr[Math.round(y) * CFG.W + Math.round(x)] : -2;
  const nearT = (id, x, y) => { for (let j = -6; j <= 6; j += 3) for (let i = -6; i <= 6; i += 3) if (terrAt(x + i, y + j) === id) return true; return false; };
  let defT = 0, defRR = 0;
  function defenseTick() {
    const byOwner = {}, atk = [];
    for (const u of G.units) { if (u.type !== 'soldier') continue; (byOwner[u.owner] = byOwner[u.owner] || []).push(u); if (u.field || u.push || terrAt(u.x, u.y) !== u.owner) atk.push(u); }
    const owners = G.players.filter(q => q.alive && inWar(q.id)); if (!owners.length) { for (const k in byOwner) for (const u of byOwner[k]) if (u.defPos) u.defPos = null; return; }
    const W = CFG.W, start = defRR; defRR += 4;
    for (let n = 0; n < owners.length; n++) {
      const q = owners[(start + n) % owners.length]; if (n >= 4) break; const O = q.id, mine = byOwner[O] || [];
      const foes = atk.filter(e => e.owner !== O && !allied(O, e.owner) && atWar(O, e.owner) && (e.field || e.push || terrAt(e.x, e.y) === O) && (terrAt(e.x, e.y) === O || nearT(O, e.x, e.y)));
      const free = mine.filter(u => !u.field && !u.push && !u.d && !u.crew);
      if (!foes.length) { if (!q.defUntil || G.time > q.defUntil) for (const u of mine) if (u.defPos) u.defPos = null; continue; }      // plus d'attaque depuis 8 s : ils reprennent leur vie normale
      q.defUntil = G.time + 8;
      const sample = foes.length > 40 ? foes.filter((_, i) => i % Math.ceil(foes.length / 40) === 0) : foes;
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, cx = 0, cy = 0; for (const e of sample) { x0 = Math.min(x0, e.x); y0 = Math.min(y0, e.y); x1 = Math.max(x1, e.x); y1 = Math.max(y1, e.y); cx += e.x; cy += e.y; } cx /= sample.length; cy /= sample.length;
      x0 = Math.max(1, Math.floor(x0 - 9)); y0 = Math.max(1, Math.floor(y0 - 9)); x1 = Math.min(W - 2, Math.ceil(x1 + 9)); y1 = Math.min(CFG.H - 2, Math.ceil(y1 + 9));
      if ((x1 - x0) * (y1 - y0) > 9000) continue;
      const bx = q.base.x, by = q.base.y, pts = []; let dx = cx - bx, dy = cy - by; const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl; const px = -dy, py = dx;      // p = direction de la ligne (perpendiculaire à l'attaque)
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        if (G.terr[y * W + x] !== O || !GameMap.passable(x, y)) continue;
        if (G.terr[y * W + x - 1] === O && G.terr[y * W + x + 1] === O && G.terr[(y - 1) * W + x] === O && G.terr[(y + 1) * W + x] === O) continue;      // case de bordure
        let near = false; for (const e of sample) if (Math.abs(e.x - x) < 9 && Math.abs(e.y - y) < 9) { near = true; break; } if (!near) continue;
        let tx = x, ty = y; const vx = bx - x, vy = by - y, vl = Math.hypot(vx, vy) || 1; const ix = Math.round(x + vx / vl * 2), iy = Math.round(y + vy / vl * 2); if (terrAt(ix, iy) === O && GameMap.passable(ix, iy) && !G.grid[iy][ix]) { tx = ix; ty = iy; }      // 2 cases à l'intérieur
        pts.push([tx, ty, tx * px + ty * py]);
      }
      if (!pts.length) continue;
      pts.sort((a, b) => a[2] - b[2]); const line = []; for (const pt of pts) { const l = line[line.length - 1]; if (!l || Math.hypot(pt[0] - l[0], pt[1] - l[1]) >= 1.2) line.push(pt); }
      const nSol = free.length; if (!nSol) continue; const slots = [];
      for (let k = 0; k < nSol; k++) { const row = Math.floor(k / line.length), i = k % line.length, pt = line[Math.min(line.length - 1, Math.floor((i + 0.5) * line.length / Math.min(nSol - row * line.length, line.length)))]; const rx = pt[0] - dx * 1.3 * row, ry = pt[1] - dy * 1.3 * row; slots.push([GameMap.passable(Math.round(rx), Math.round(ry)) ? rx : pt[0], GameMap.passable(Math.round(rx), Math.round(ry)) ? ry : pt[1]]); }
      slots.sort((a, b) => (a[0] * px + a[1] * py) - (b[0] * px + b[1] * py)); free.sort((a, b) => (a.x * px + a.y * py) - (b.x * px + b.y * py));
      for (let k = 0; k < free.length; k++) free[k].defPos = slots[k];
    }
  }
  const _update = update; let acc = 0, botT = 0, mgT = 0;
  update = dt => {
    _update(dt);
    if (G.over && !G.blds.length) return;
    for (const b of G.blds) if (b.flash > 0) b.flash -= dt;
    for (let i = BUL.length - 1; i >= 0; i--) { const q = BUL[i]; if (q.t && !q.t.dead) { q.tx = q.t.x + 0.5; q.ty = q.t.y + 0.5; } const dx = q.tx - q.x, dy = q.ty - q.y, d = Math.hypot(dx, dy), s = 14 * dt; if (d <= Math.max(s, 0.3)) { if (q.t && !q.t.dead) hit(q.t, q.dmg, q.owner); BUL.splice(i, 1); } else { q.x += dx / d * s; q.y += dy / d * s; } }
    for (let i = TRACE.length - 1; i >= 0; i--) if ((TRACE[i].t -= dt) <= 0) TRACE.splice(i, 1);
    const hidden = G.units.filter(u => u.hid); if (hidden.length) { G.units = G.units.filter(u => !u.hid); for (const u of hidden) { if (u.trench && (u.trench.gar = u.trench.gar || []).length < capOf(u.trench)) { u.trench.gar.push(u); u.d = null; u.foe = null; } else { u.hid = false; u.trench = null; G.units.push(u); } } }
    defT -= dt; if (defT <= 0) { defT = 1; defenseTick(); }
    mgT -= dt; if (mgT <= 0) { mgT = 3; mgBots(); artBots(); tankBots(); tankWar(); botGarrison(); }
    for (const b of G.blds) {      // mitrailleuses : cherchent une cible toutes les 0,2 s et tirent en rafale
      const L = MGL[b.type]; if (!L) continue; const cx = b.x + (b.w || 1) / 2, cy = b.y + (b.h || 1) / 2;
      if (G.time >= (b.sn || 0)) { b.sn = G.time + 0.2 + Math.random() * 0.05; b.tg = foesNear(cx, cy, L.range, b.owner, true, engaged(b.owner)); }
      const t = b.tg; if (!t || t.dead || Math.hypot(t.x - cx, t.y - cy) > L.range + 0.5) { b.tg = null; continue; }
      if (G.time >= (b.fn || 0)) { b.fn = G.time + L.rate; b.flash = 0.09; b.face = t.x >= cx ? 1 : -1; shoot(cx + b.face * (b.w || 1) * 0.5, cy - 0.1, t, L.dmg, b.owner); }
    }
    stepShells(dt);
    acc += dt; if (acc < 0.25) return; acc = 0;
    for (const b of trenchesOf()) {
      b.gar = b.gar || []; const cx = b.x + (b.w || 2) / 2, cy = b.y + (b.h || 2) / 2;
      const threat = foesNear(cx, cy, TR.alert, b.owner, false, engaged(b.owner));
      if (threat) {
        b.calm = 0;
        if (b.gar.length < capOf(b)) { let k = capOf(b) - b.gar.length; const rc = 4; for (let j = ((cy / 3) | 0) - rc; j <= ((cy / 3) | 0) + rc && k > 0; j++) for (let i = ((cx / 3) | 0) - rc; i <= ((cx / 3) | 0) + rc && k > 0; i++) { const a = G.cells.get(j * G.cw + i); if (!a) continue; for (const u of a) if (k > 0 && u.owner === b.owner && u.type === 'soldier' && !u.dead && !u.field && !u.d && !u.trench && !u.hid && Math.hypot(u.x - cx, u.y - cy) < 11) { u.trench = b; u.trT = 8; k--; } } }
      } else if (!b.hold && (b.calm = (b.calm || 0) + 0.25) > 25 && b.gar.length) eject(b);      // plus de danger depuis longtemps : ils ressortent
      { const as = b.gar.length && foesNear(cx, cy, 3, b.owner, true, engaged(b.owner)); if (as && as.type === 'soldier' && G.time >= (b.pn || 0)) { b.pn = G.time + 1.2; const v = b.gar[irnd(0, b.gar.length - 1)]; v.hp = (v.hp === undefined ? 10 : v.hp) - (as.dmg || 1) * 2 / TRL[b.type].prot; if (v.hp <= 0) { b.gar.splice(b.gar.indexOf(v), 1); if (b.owner === 0) toast('💀 Un soldat est tombé dans une tranchée'); } } }      // plus la protection est haute, moins les soldats abrités souffrent
      for (const u of b.gar) {
        if (G.time < (u.tn || 0)) continue;
        const t = foesNear(cx, cy, TRL[b.type].range, b.owner, true, engaged(b.owner)); if (!t) continue;
        u.tn = G.time + TR.every + Math.random() * 0.3; b.flash = 0.12; shoot(b.x + (b.w || 2) * 0.55, b.y + (b.h || 2) * 0.45, t, (u.dmg || 1) + TRL[b.type].bonus, b.owner); if (b.owner === 0 && typeof sfx !== 'undefined' && sfx.hit && Math.random() < 0.3) sfx.hit();
      }
    }
    // (tranchées supprimées)
  };
  const nearForeign = (id, x, y) => { const W = CFG.W; for (let j = -5; j <= 5; j += 5) for (let i = -5; i <= 5; i += 5) { const xx = x + i, yy = y + j; if (GameMap.inb(xx, yy)) { const o = G.terr[yy * W + xx]; if (o >= 0 && o !== id && !allied(id, o)) return true; } } return false; };
  const _sendArmy = sendArmy; sendArmy = (id, tx, ty, pct) => { if (GameMap.inb(tx | 0, ty | 0)) declare(id, G.terr[(ty | 0) * CFG.W + (tx | 0)]); ejectAll(id); const r = withFormation(id, () => _sendArmy(id, tx, ty, pct)); armCannons(id); return r; };      // l'attaque : tout le monde sort des tranchées, se met en formation et charge      // l'attaque : tout le monde sort des tranchées et charge
  const _attackBorder = attackBorder; attackBorder = (id, o, pct) => { declare(id, o); ejectAll(id); const r = withFormation(id, () => _attackBorder(id, o, pct)); armCannons(id); return r; };
  const _assaultCastle = assaultCastle; assaultCastle = (id, ...r) => { declare(id, r[0]); ejectAll(id); const rr = withFormation(id, () => _assaultCastle(id, ...r)); armCannons(id); return rr; };
  const _demolish = demolish; demolish = (id, b) => { if (b && TRL[b.type]) eject(b); return _demolish(id, b); };
  // CADAVRES : un soldat ou villageois mort reste couché 3 minutes, puis disparaît
  const CORPSE_T = 180;
  const _hitC = hit; hit = (t, dmg, by) => {
    if (t && t.type === 'tank' && !t.cat && dmg < 6) dmg *= 0.2;      // le blindage arrête presque toutes les balles ; seuls les obus le font vraiment souffrir
    const was = !t.dead && !t.cat && t.hp > 0; const r = _hitC(t, dmg, by);
    if (window.CH2ON && was && t.dead && !t.cat && (t.type === 'soldier' || t.type === 'civilian' || t.type === 'cannon' || t.type === 'tank') && G.units.indexOf(t) < 0) { const L = G.corpses = G.corpses || []; L.push({ x: t.x, y: t.y, type: t.type, kind: t.kind, role: t.role, owner: t.owner, f: t.f, t0: G.time }); if (L.length > 300) L.shift(); }
    return r;
  };
  const drawCorpses = ctx => {
    const L = G.corpses; if (!L || !L.length) return; const T = CFG.T;
    while (L.length && G.time - L[0].t0 > CORPSE_T) L.shift();
    ctx.save();
    for (const c of L) {
      if (c.type === 'tank') { ctx.globalAlpha = Math.max(0, Math.min(0.6, (CORPSE_T - (G.time - c.t0)) / 20)); drawTank(ctx, { x: c.x, y: c.y, kind: c.kind, face: c.f ? 1 : -1, hp: 1, max: 1 }, '#555'); ctx.globalAlpha = 1; continue; }
      if (c.type === 'cannon') { ctx.globalAlpha = Math.max(0, Math.min(0.55, (CORPSE_T - (G.time - c.t0)) / 20)); drawGun(ctx, { x: c.x, y: c.y, kind: c.kind, face: c.f ? 1 : -1 }, '#555'); ctx.globalAlpha = 1; continue; }
      const age = G.time - c.t0, a = age > CORPSE_T - 20 ? Math.max(0, (CORPSE_T - age) / 20) : 1, cx = (c.x + 0.5) * T, cy = (c.y + 0.5) * T;
      ctx.globalAlpha = 0.35 * a; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(cx, cy + T * 0.25, T * 0.55, T * 0.18, 0, 0, 6.283); ctx.fill();
      ctx.globalAlpha = 0.85 * a; ctx.save(); ctx.translate(cx, cy + T * 0.1); ctx.rotate(c.f ? -1.5708 : 1.5708); ctx.translate(-cx, -cy);
      try { drawUnit(ctx, { type: c.type, kind: c.kind, role: c.role, owner: c.owner, f: c.f, x: c.x, y: c.y, hp: 1, max: 1 }, G.players[c.owner].color); } catch (e) { }
      ctx.restore();
    }
    ctx.restore();
  };
  const _draw = draw; draw = (ctx, hover) => { _draw(ctx, hover); drawCorpses(ctx); drawShells(ctx); if (BUL.length) { const T = CFG.T, r = Math.max(2, T / 6); for (const q of BUL) { ctx.fillStyle = '#2b1a0d'; ctx.beginPath(); ctx.arc(q.x * T, q.y * T, r + 1, 0, 6.283); ctx.fill(); ctx.fillStyle = '#ffe9a0'; ctx.beginPath(); ctx.arc(q.x * T, q.y * T, r, 0, 6.283); ctx.fill(); } } };

  // ===== partie B : dessins 1914 des fermes / usines / murs / bateaux / villageois, et recherche des bateaux / villageois =====
  const { warShip1914, fishShip1914, civ1914 } = window.CH2B_DRAW;
  const _drawBuilding3 = drawBuilding; drawBuilding = (ctx, b, col) => { if (window.CH2ON && window.draw1914(ctx, b, col)) return; return _drawBuilding3(ctx, b, col); };
  const _dws = drawWarShip; drawWarShip = (ctx, T, col, lv) => window.CH2ON ? warShip1914(ctx, T, col, lv) : _dws(ctx, T, col, lv);
  const _dfs = drawFishShip; drawFishShip = (ctx, T, col, lv, L, fishing) => window.CH2ON ? fishShip1914(ctx, T, col, lv, L, fishing) : _dfs(ctx, T, col, lv, L, fishing);

  // ===== 🏠 Skins de maisons de la Grande Guerre : hôpital de campagne, camouflage, bombardée (la maison du jeu est redessinée par-dessus) =====
  const _skinOf = skinOf; skinOf = b => { if (b.cat === 'house' && typeof pskin === 'function') for (const id of HSK) if (pskin(b.owner, id)) return id; return _skinOf(b); };
  const _skinSprite = skinSprite; skinSprite = (b, id, col) => HSK.includes(id) ? hSkinSprite(b, id, col) : _skinSprite(b, id, col);
  function hSkinSprite(b, id, col) {
    const w = b.w || 1, h = b.h || 1;
    return capSprite('S' + id + b.type + '|' + w + 'x' + h + col, w, h, g => {
      const T = CFG.T; drawBuilding(g, { ...b, x: 1, y: 1, hp: 1, max: 1, owner: 0 }, col);
      const W = (w + 2) * T, H = (h + 2) * T, im = g.getImageData(0, 0, W, H), d = im.data, ox = T, oy = T, bw = w * T, bh = h * T, hs = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 4; if (d[i + 3] < 200) continue; const R = d[i], G = d[i + 1], B = d[i + 2], L = (R + G + B) / 3, xx = x - ox, yy = y - oy, lit = R > 225 && G > 200 && B < 200 && R - B > 50;
        if (L < 55 || lit) continue;
        if (id === 'hosp') { if (yy > bh * 0.42) { d[i] = R + (255 - R) * 0.6; d[i + 1] = G + (255 - G) * 0.6; d[i + 2] = B + (255 - B) * 0.6; } else { const m = (R + G + B) / 3; d[i] = m * 0.9 + (R - m) * 0.4; d[i + 1] = m * 0.95 + (G - m) * 0.4; d[i + 2] = m + (B - m) * 0.4 + 10; } }
        else if (id === 'camo') { const n = Math.sin(xx * 0.55 / (T / 16) * 0.5 + Math.sin(yy * 0.4 / (T / 16) * 0.5) * 2.2) + Math.sin(yy * 0.5 / (T / 16) * 0.5 + xx * 0.12 / (T / 16)), c = n > 0.9 ? [58, 70, 36] : n > 0.1 ? [96, 110, 58] : n > -0.8 ? [110, 84, 50] : [36, 44, 28], k = Math.max(0.6, Math.min(1.2, L / 150)); d[i] = c[0] * k; d[i + 1] = c[1] * k; d[i + 2] = c[2] * k; }
        else { const m = L; d[i] = (R * 0.45 + m * 0.55) * 0.78; d[i + 1] = (G * 0.45 + m * 0.55) * 0.76; d[i + 2] = (B * 0.45 + m * 0.55) * 0.74; if (yy < bh * 0.5 && hs(Math.floor(xx / 2), Math.floor(yy / 2)) < 0.12) { d[i] *= 0.6; d[i + 1] *= 0.6; d[i + 2] *= 0.6; } }
      }
      g.putImageData(im, 0, 0);
      const P = (fx, fy, fw, fh, c) => { g.fillStyle = c; const X = Math.round(ox + fx * bw), Y = Math.round(oy + fy * bh); g.fillRect(X, Y, Math.max(1, Math.round(ox + (fx + fw) * bw) - X), Math.max(1, Math.round(oy + (fy + fh) * bh) - Y)); };
      const bag = (fx, fy, n) => { for (let k = 0; k < n; k++) { P(fx + k * 0.1, fy, 0.11, 0.07, '#17120d'); P(fx + k * 0.1 + 0.01, fy + 0.01, 0.09, 0.05, k % 2 ? '#c9b076' : '#bba266'); P(fx + k * 0.1 + 0.01, fy + 0.01, 0.09, 0.02, '#ddc88e'); } };
      if (id === 'hosp') {
        P(0.33, 0.10, 0.34, 0.26, '#17120d'); P(0.34, 0.11, 0.32, 0.24, '#ffffff'); P(0.45, 0.13, 0.10, 0.20, '#d11f1f'); P(0.38, 0.19, 0.24, 0.08, '#d11f1f');      // grande croix rouge sur le toit
        P(0.80, 0.0, 0.015, 0.2, '#4a3a2a'); P(0.815, 0.0, 0.12, 0.09, '#ffffff'); P(0.855, 0.01, 0.03, 0.07, '#d11f1f'); P(0.835, 0.03, 0.07, 0.03, '#d11f1f'); bag(0.04, 0.9, 3);
      } else if (id === 'camo') {
        for (let x = 0; x < bw; x += 4) for (let y = 0; y < bh * 0.5; y += 4) if (((x + y) / 4) % 2 === 0) { g.fillStyle = 'rgba(25,32,18,.55)'; g.fillRect(ox + x, oy + y, 1, 1); g.fillRect(ox + x + 1, oy + y + 1, 1, 1); }      // filet de camouflage sur le toit
        P(0.04, 0.12, 0.92, 0.015, 'rgba(25,32,18,.6)'); P(0.04, 0.30, 0.92, 0.015, 'rgba(25,32,18,.6)'); bag(0.04, 0.9, 4); bag(0.55, 0.9, 3); bag(0.06, 0.83, 2);
      } else {
        P(0.55, 0.14, 0.2, 0.17, '#17120d'); P(0.58, 0.17, 0.14, 0.11, '#0a0807'); P(0.52, 0.2, 0.04, 0.05, '#17120d'); P(0.74, 0.12, 0.04, 0.06, '#17120d'); P(0.6, 0.1, 0.02, 0.1, '#5a4a2e'); P(0.67, 0.12, 0.02, 0.14, '#5a4a2e');       // trou dans le toit + poutres cassées
        let cx = 0.2; for (let k = 0; k < 9; k++) { P(cx, 0.45 + k * 0.045, 0.012, 0.05, '#17120d'); cx += (hs(k, 3) - 0.5) * 0.06; }      // fissure dans le mur
        for (const fx of [0.14, 0.62]) { P(fx, 0.5, 0.15, 0.04, 'rgba(0,0,0,.35)'); P(fx + 0.02, 0.54, 0.11, 0.06, 'rgba(0,0,0,.25)'); }      // suie au-dessus des fenêtres
        for (let k = 0; k < 7; k++) P(0.62 + hs(k, 7) * 0.32, 0.88 - hs(k, 9) * 0.07, 0.07, 0.05 + hs(k, 2) * 0.04, k % 2 ? '#7d786e' : '#5e5a52'); bag(0.04, 0.9, 3);      // gravats + sacs de sable
        for (let k = 0; k < 4; k++) { g.fillStyle = 'rgba(190,190,190,' + (0.55 - k * 0.1) + ')'; const r = Math.round(T * (0.12 + k * 0.05)); g.beginPath(); g.arc(ox + bw * (0.66 + k * 0.03), oy - T * (0.1 + k * 0.28), r, 0, 6.283); g.fill(); }      // colonne de fumée
      }
    }, true);
  }
  const _drawUnit = drawUnit; drawUnit = (ctx, u, color) => { if (u.type === 'cannon') return drawGun(ctx, u, color); if (u.type === 'tank') return drawTank(ctx, u, color); if (window.CH2ON && u.type === 'soldier' && !G_SKINPREV) return skinUnit(ctx, u, color, CH2SKINS[Math.min(4, u.kind || 0)].id); if (u.type === 'civilian') { const vs = G_SKINPREV ? (VSK.includes(G_SKINPREV) ? G_SKINPREV : '') : VSK.find(id => pskin(u.owner, id)); if (vs) return skinUnit(ctx, u, color, vs); } if (window.CH2ON && u.type === 'civilian' && !(G_SKINPREV ? G_SKINPREV === 'elf' : pskin(u.owner, 'elf'))) return civ1914(ctx, u, color); return _drawUnit(ctx, u, color); };
  const _resOfItem = resOfItem, _resOfKind = resOfKind;
  resOfItem = t => { const it = ITEMS[t]; if (window.CH2ON && it && it.cat === 'train') return it.tier === 1 ? null : 'c2_' + CH2SKINS[it.tier - 1].id; return _resOfItem(t); };
  resOfKind = k => window.CH2ON && k > 0 ? 'c2_' + CH2SKINS[k].id : _resOfKind(k);
  const _isOpen = isOpen; isOpen = (id, rid) => _isOpen(id, window.CH2ON && rid && /^(boat|fboat|vil_)/.test(rid) ? 'c2' + rid : rid);

  // ===== 🧪 Recherche : deux boutons « Chapitre 1 » / « Chapitre 2 » ; une fois au chapitre 2, le chapitre 1 est fermé =====
  const RES1 = RES_CATS.slice();      // onglets du chapitre 1 (tels quels)
  const RES2 = [['c2b', '⛵ Bateaux'], ['c2h', '🏠 Maisons'], ['c2f', '🌾 Fermes'], ['c2x', '🏭 Usines'], ['c2w', '🧱 Murs'], ['c2s', '🪖 Soldats'], ['c2v', '👷 Villageois'], ['c2m', '🔫 Mitrailleuses'], ['c2k', '💣 Artillerie']].concat(window.CREATIF ? [['c2t', '🛡️ Chars']] : []);      // mêmes places qu’au chapitre 1 + les tranchées
  let chap = Save.get('ch2tech', false) ? 2 : 1;
  const _renderResearch = renderResearch;
  renderResearch = function () {
    const ch2 = !!Save.get('ch2tech', false), q = document.getElementById('rsearch').value.trim();
    if (ch2) chap = 2;
    RES_CATS.splice(0, RES_CATS.length, ...(chap === 2 ? RES2 : RES1));
    if (!RES_CATS.some(c => c[0] === rCat)) rCat = RES_CATS[0][0];
    _renderResearch();
    document.querySelectorAll('#rchap').forEach(e => e.remove());
    const bar = document.createElement('div'); bar.id = 'rchap'; bar.style.cssText = 'display:flex;gap:8px;justify-content:center;margin:0 0 8px';
    [[1, ch2 ? '🔒 Chapitre 1 (terminé)' : '📜 Chapitre 1'], [2, '📖 Chapitre 2']].forEach(([n, l]) => { const b = document.createElement('button'); b.textContent = l; b.className = 'tab' + (n === chap ? ' on' : ''); b.disabled = n === 1 && ch2; b.onclick = () => { chap = n; document.getElementById('rsearch').value = ''; renderResearch(); }; bar.append(b); });
    document.getElementById('rtabs').before(bar);
    if (q) return;
    const list = document.getElementById('rlist');
    if (chap === 2 && !ch2) {
      list.replaceChildren(); const m = document.createElement('p'); m.style.cssText = 'text-align:center;padding:14px;line-height:1.4'; m.textContent = '🔒 Le chapitre 2 n’est pas encore débloqué. Débloque d’abord toutes les recherches du chapitre 1 : un bouton « Chapitre 2 » apparaîtra alors sur l’accueil.'; list.append(m);
      if (window.CREATIF) { const u = document.createElement('button'); u.className = 'big'; u.textContent = '🔓 Débloquer le chapitre 2 (privé, test)'; u.onclick = () => { Save.set('ch2tech', true); addCh2(); chap = 2; rCat = 'c2h'; renderResearch(); }; list.append(u); }
    } else if (chap === 2 && window.CREATIF) {
      const x = document.createElement('button'); x.className = 'big'; x.textContent = '⭐ +5000 XP (privé, test)'; x.onclick = () => { Save.set('xp', Save.get('xp', 0) + 5000); renderResearch(); }; list.append(x);
    }
  };
  document.getElementById('rsearch').oninput = renderResearch;

  // ===== 🔫 Fusils de 1914 : chaque soldat tire sur l'ennemi qu'il voit à moins de 11 blocs (le fusil dépend de son uniforme) =====
  const RIFLES = {      // [nom, secondes entre deux tirs, coefficient de dégâts, portée en blocs]
    poilu: { n: 'Fusil Lebel 1886 (France) : 8 mm, balle puissante', rate: 3, dmg: 2.4, rng: 11 },
    tommy: { n: 'Lee-Enfield SMLE (Royaume-Uni) : 10 balles, précis et fiable', rate: 3, dmg: 2.1, rng: 11 },
    pointe: { n: 'Mauser Gewehr 98 (Allemagne) : précis et solide', rate: 3, dmg: 2.4, rng: 11 },
    stahl: { n: 'Mauser Karabiner 98a (Allemagne, 1918) : court et maniable', rate: 3, dmg: 2.2, rng: 11 },
    officier: { n: 'Pistolet Luger P08 : pistolet d’officier, courte portée (7 blocs)', rate: 3, dmg: 1.6, rng: 7 }
  };
  const RDEF = { n: 'Fusil d’infanterie', rate: 3, dmg: 2, rng: 11 };
  const skinMemo = {}; const rifleOf = u => { const k = u.kind || 0, m = skinMemo[k]; if (m) return m.r; const id = CH2SKINS[Math.min(4, u.kind || 0)].id, r = RIFLES[id] || RDEF; skinMemo[k] = { r, t: G.time, g: G.gen }; return r; };
  let rr = 0;
  const _update2 = update;
  update = dt => {
    _update2(dt);
    if (!window.CH2ON || !G.units || G.tuto) return;
    const U = G.units, n = U.length; if (!n) return; let budget = 350;
    for (let c = 0; c < n && budget > 0; c++) {
      const u = U[(rr + c) % n]; if (u.type !== 'soldier' || u.dead || u.hid || u.d || G.time < (u.rt || 0)) continue;
      budget--; const R = rifleOf(u), t = foesNear(u.x, u.y, R.rng, u.owner, true, engaged(u.owner));      // en paix on ne tire pas : seulement si on attaque, si l'ennemi attaque, ou s'il est chez nous
      if (!t) { u.rt = G.time + 0.45 + Math.random() * 0.25; continue; }
      u.rt = G.time + R.rate * (0.95 + Math.random() * 0.1); shoot(u.x + 0.5, u.y + 0.4, t, Math.max(1, Math.round((u.dmg || 1) * R.dmg)), u.owner);
    }
    rr = (rr + 1) % n;
  };

  // ===== 🪖 Formation : en marche, l'armée avance en blocs de 2×2, 4×4 ou 8×8 selon le nombre de soldats =====
  function withFormation(id, order) {
    if (!window.CH2ON) return order();
    const prev = new Map(); for (const u of G.units) if (u.owner === id && u.type === 'soldier') prev.set(u, u.field);
    const res = order(), groups = new Map();
    for (const [u, f0] of prev) if (u.field && u.field !== f0 && !u.dead) { if (!groups.has(u.field)) groups.set(u.field, []); groups.get(u.field).push(u); }
    for (const list of groups.values()) {
      const n = list.length, bs = n <= 4 ? 2 : n <= 16 ? 4 : 8, B = bs * bs, nb = Math.ceil(n / B), cols = Math.min(nb, 4), rows = Math.ceil(nb / cols), pitch = bs + 1.5, W = cols * pitch - 1.5, H = rows * pitch - 1.5, slots = [];
      for (let i = 0; i < n; i++) { const blk = (i / B) | 0, s = i % B; slots.push({ x: (blk % cols) * pitch + (s % bs) - (W - 1) / 2, y: ((blk / cols) | 0) * pitch + ((s / bs) | 0) - (H - 1) / 2 }); }
      slots.sort((p, q) => p.y - q.y || p.x - q.x); list.sort((p, q) => p.y - q.y || p.x - q.x);
      list.forEach((u, i) => { u.fx = slots[i].x; u.fy = slots[i].y; });
    }
    return res;
  }

  setInterval(() => {      // l'étiquette de l'accueil indique le chapitre en cours : « CHAPITRE 2 » dès que le chapitre 2 est débloqué
    const el = document.getElementById('chap'); if (!el) return; const ch2 = !!(window.CH2ON || Save.get('ch2tech', false)), key = (ch2 ? 2 : 1) + '|' + LANG;
    if (!ch2 || el.dataset.k === key) return; el.dataset.k = key; el.innerHTML = '<b>★</b> ' + trStr('CHAPITRE 2');
  }, 600);
  if (Save.get('ch2tech', false)) addCh2();      // joueur qui a déjà débloqué le chapitre 2 : on le recharge à chaque ouverture du jeu

  // ===== 🔓 Version créative : tout est débloqué (recherches du chapitre 1 et 2, chapitre 2, tous les skins) =====
  if (window.CREATIF) { Save.set('ch2tech', true); addCh2(); Save.set('research', RESEARCH.map(r => r.id)); Save.set('xp', Math.max(Save.get('xp', 0), RESEARCH.reduce((a, r) => a + r.xp, 0) + 1000)); Save.set('skins', [...new Set([...Save.get('skins', []), ...SKINS.map(s => s.id)])]); }

  // ===== ⛏️ Dans 🔨 Construire › Tranchées : bouton pour envoyer tes soldats libres dans tes tranchées, ou les faire sortir =====
  const trState = () => { if (typeof G === 'undefined' || !G.blds || G.over) return { n: 0, inside: 0, go: 0 }; const t = trenchesOf(0); return { n: t.length, inside: t.reduce((a, x) => a + (x.gar || []).length, 0), go: G.units.filter(u => u.owner === 0 && u.trench).length }; };
  const trToggle = () => {
    const st = trState(); if (!st.n) return toast('⛏️ Pose d’abord une tranchée sur ton territoire');
    if (st.inside + st.go) { G.units.forEach(u => { if (u.owner === 0 && u.trench) u.trench = null; }); ejectAll(0); G.autoOff = G.time + 120; toast('⚔️ Tes soldats sortent des tranchées'); return; }
    let sent = 0; const free = G.units.filter(u => u.owner === 0 && u.type === 'soldier' && !u.field && !u.d && !u.dead && !u.trench && !u.hid);
    for (const t of trenchesOf(0)) { t.hold = true; const room = capOf(t) - (t.gar || []).length; free.sort((p, q) => Math.hypot(p.x - t.x, p.y - t.y) - Math.hypot(q.x - t.x, q.y - t.y)); for (let i = 0; i < room && free.length; i++) { const u = free.shift(); u.trench = t; u.trT = 40; sent++; } }
    toast(sent ? '⛏️ ' + sent + ' soldat' + (sent > 1 ? 's vont' : ' va') + ' dans les tranchées' : 'Aucun soldat libre');
  };
  { const bt = document.getElementById('btrench'); if (bt) bt.remove(); }
  const _renderSheet = renderSheet;
  renderSheet = function () {
    _renderSheet();
    if (!window.CH2ON || sheetMode !== 'build' || bCat !== 'trench') return;
    const st = trState(), b = document.createElement('button'), box = document.getElementById('sheet');
    b.className = 'it'; b.style.cssText = 'display:block;width:calc(100% - 24px);margin:8px 12px 4px;background:linear-gradient(#a9824a,#6b4a22);color:#fff;text-align:center' + (st.n ? '' : ';opacity:.6');
    b.innerHTML = '<b>' + (st.inside + st.go ? '⚔️ Sortir des tranchées (' + st.inside + ' soldat' + (st.inside > 1 ? 's' : '') + ')' : '⛏️ Envoyer mes soldats dans les tranchées') + '</b><br><small>' + (st.n ? st.n + ' tranchée' + (st.n > 1 ? 's' : '') + ' construite' + (st.n > 1 ? 's' : '') : 'Pose d’abord une tranchée sur ton territoire') + '</small>';
    b.onclick = () => { trToggle(); renderSheet(); };
    box.querySelector('.tabs').after(b);
  };
  window.playChap2 = play;
  const b = document.createElement('button'); b.id = 'bch2'; b.className = 'big'; b.textContent = '📖 Chapitre 2'; b.style.display = 'none';
  b.onclick = () => { hide('home'); play(() => { show('home'); refreshBch2(); }); }; document.getElementById('home').append(b);
  // le bouton n'apparaît que lorsque TOUTES les recherches du chapitre 1 sont faites ; une fois la cinématique vue (chapitre 2 débloqué), il disparaît
  const refreshBch2 = () => { const have = Save.get('research', []), done = RESEARCH.filter(r => !/^c2/.test(r.cat)).every(r => have.includes(r.id)); b.style.display = (!Save.get('ch2tech', false) && done) ? '' : 'none'; };
  refreshBch2(); setInterval(refreshBch2, 1000);
  if (window.CREATIF) { const r = document.createElement('button'); r.className = 'big'; r.textContent = '🎬 Revoir la cinématique ch. 2 (privé)'; r.onclick = () => { hide('home'); play(() => show('home')); }; document.getElementById('home').append(r); }
})();
