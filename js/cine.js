// Cinématique d'introduction (1re connexion) : chapitre 1 → le roi perd son royaume → le vieux sorcier → retour dans le passé → tutoriel
(function () {
  const W = 90, H = 160, GY = 112;      // résolution logique (pixel art) et hauteur du sol
  const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const KING = ['.y.y.y.', '.yyyyy.', '..sss..', '..sss..', '.rwwwr.', 'rrrrrrr', 'srrrrrs', '.rrrrr.', '.rr.rr.', '.kk.kk.'];
  const KNEEL = ['.......', '.y.y.y.', '.yyyyy.', '..sss..', '.rwwwr.', 'rrrrrrr', 'srrrrrs', 'rrrrrrr', '.kkkkk.'];
  const WIZ = ['....b....', '...bbb...', '..bbybb..', '.bbbbbbb.', 'bbbbbbbbb', '..sssss..', '..sksks..', '..wwwww..', '.pwwwwwp.', '.pwwwwwp.', '.ppwwwpp.', '.pppwppp.', '.ppppppp.', 'pppppppp.', 'pppppppp.', '.pppppp..', '.kk..kk..'];
  const PAL = { y: '#ffd34d', s: '#f1c27d', r: '#c1121f', w: '#f4f4f4', k: '#222', b: '#3b4fb8', p: '#5b3a9a', n: '#6a4220', o: '#7fe9ff' };
  const DIALOG = [
    ['wiz', 'Comment es-tu arrivé là ?'],
    ['king', 'J’ai gaspillé tout mon or pour mon royaume… et j’ai tout perdu.'],
    ['wiz', 'Oh mon petit, je suis navré pour toi. Mais je crois que j’ai une solution.'],
    ['king', 'C’est quoi, ta solution ?'],
    ['wiz', 'Je peux te faire revenir dans le passé. Cette fois, tu feras les bons choix. C’est ta seule chance.'],
    ['wiz', 'Alors, tu veux tenter ou pas ?'],
    ['king', 'Oui.'],
    ['wiz', 'Sache une dernière chose : si tu ne réussis pas, je ne pourrai plus te faire revenir dans le passé.'],
    ['king', 'Ne t’inquiète pas. Je vais réussir.']
  ];
  let ov, cv, cx, nameEl, titleEl, box, spk, txt, nxt, raf = null, snd = null;

  function build() {
    ov = document.createElement('div'); ov.id = 'cine';
    ov.innerHTML = '<canvas id="cinec" width="' + W + '" height="' + H + '"></canvas><div id="cinet" class="notr">CHAPITRE 1</div><div id="cinen" class="notr"></div><div id="cinebox"><b id="cinespk" class="notr"></b><p id="cinetx" class="notr"></p><i id="cinenx">▶</i></div>';
    document.body.append(ov);
    cv = ov.querySelector('canvas'); cx = cv.getContext('2d'); nameEl = ov.querySelector('#cinen'); titleEl = ov.querySelector('#cinet'); box = ov.querySelector('#cinebox'); spk = ov.querySelector('#cinespk'); txt = ov.querySelector('#cinetx'); nxt = ov.querySelector('#cinenx');
  }

  // ---------- Sons (synthétisés) : vent, pluie, éboulement, tonnerre, magie ----------
  function audio() {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    let muted = false; try { muted = !!Save.get('mute', false); } catch (e) {}
    const ac = new AC(), vol = (typeof Save !== 'undefined' ? Save.get('vol', 1) : 1) * (muted ? 0 : 1), master = ac.createGain(); master.gain.value = vol; master.connect(ac.destination);
    const nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const noise = () => { const s = ac.createBufferSource(); s.buffer = nb; s.loop = true; return s; };
    // vent : bruit filtré dont la fréquence et le volume ondulent
    const wind = noise(), wf = ac.createBiquadFilter(), wg = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain(), lg2 = ac.createGain();
    wf.type = 'bandpass'; wf.frequency.value = 420; wf.Q.value = 0.8; wg.gain.value = 0.0001; lfo.frequency.value = 0.18; lg.gain.value = 260; lg2.gain.value = 0.12;
    lfo.connect(lg); lg.connect(wf.frequency); lfo.connect(lg2); lg2.connect(wg.gain); wind.connect(wf); wf.connect(wg); wg.connect(master); wind.start(); lfo.start();
    wg.gain.setTargetAtTime(0.22, ac.currentTime, 1.2);
    // pluie : bruit aigu
    const rain = noise(), rf = ac.createBiquadFilter(), rg = ac.createGain(); rf.type = 'highpass'; rf.frequency.value = 2200; rg.gain.value = 0.0001; rain.connect(rf); rf.connect(rg); rg.connect(master); rain.start();
    const burst = (type, f, g0, dur, lo) => { const s = noise(), fl = ac.createBiquadFilter(), gg = ac.createGain(); fl.type = type; fl.frequency.value = f; gg.gain.setValueAtTime(g0, ac.currentTime); gg.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur); s.connect(fl); fl.connect(gg); gg.connect(master); s.start(); s.stop(ac.currentTime + dur + 0.1); if (lo) { const o = ac.createOscillator(), og = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(lo, ac.currentTime); o.frequency.exponentialRampToValueAtTime(lo / 2.5, ac.currentTime + dur); og.gain.setValueAtTime(g0 * 0.8, ac.currentTime); og.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur); o.connect(og); og.connect(master); o.start(); o.stop(ac.currentTime + dur + 0.1); } };
    return {
      rain(on) { rg.gain.setTargetAtTime(on ? 0.16 : 0.0001, ac.currentTime, 0.8); },
      rumble() { burst('lowpass', 180, 0.7, 2.6, 70); },
      thunder() { burst('lowpass', 260, 0.9, 2.2, 55); },
      magic() { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(200, ac.currentTime); o.frequency.exponentialRampToValueAtTime(1800, ac.currentTime + 2.4); g.gain.setValueAtTime(0.0001, ac.currentTime); g.gain.linearRampToValueAtTime(0.35, ac.currentTime + 1.8); g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 2.8); o.connect(g); g.connect(master); o.start(); o.stop(ac.currentTime + 3); },
      blip(wiz) { const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = 'square'; o.frequency.setValueAtTime((wiz ? 150 : 260) + rnd(-12, 12), t); g.gain.setValueAtTime(0.11, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07); o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.08);
        const s = noise(), f = ac.createBiquadFilter(), g2 = ac.createGain(); f.type = 'highpass'; f.frequency.value = 2500; g2.gain.setValueAtTime(0.18, t); g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.035); s.connect(f); f.connect(g2); g2.connect(master); s.start(t); s.stop(t + 0.05); },      // petit « clic » de plume/machine à écrire
      stop() { master.gain.setTargetAtTime(0.0001, ac.currentTime, 0.4); setTimeout(() => { try { ac.close(); } catch (e) {} }, 1500); }
    };
  }

  // ---------- Dessin ----------
  const spr = (g, x, y, rows, pal) => rows.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') { cx.fillStyle = pal[c] || '#f0f'; cx.fillRect(Math.round(x) + i, Math.round(y) + j, 1, 1); } }));
  function makeCastle() {      // le château est fait de petites briques de 2x2 px (pour pouvoir s'écrouler)
    const B = [], add = (x0, y0, x1, y1, c0) => { for (let y = y0; y < y1; y += 2) for (let x = x0; x < x1; x += 2) B.push({ x, y, c: (((x + y) >> 1) & 1) ? c0[0] : c0[1], vx: 0, vy: 0, st: 0, ly: 0, t: 0 }); };
    add(34, 94, 60, 112, ['#8d939c', '#a4aab3']); add(30, 84, 38, 112, ['#9aa0a9', '#b3b9c2']); add(56, 84, 64, 112, ['#9aa0a9', '#b3b9c2']);
    for (const x of [30, 34, 38 - 2, 56, 60 - 2, 62]) B.push({ x, y: 80, c: '#b3b9c2', vx: 0, vy: 0, st: 0, ly: 0, t: 0 }); for (const x of [38, 42, 46, 50, 54]) B.push({ x, y: 92, c: '#b3b9c2', vx: 0, vy: 0, st: 0, ly: 0, t: 0 });
    return B;
  }
  let bricks, drops, dust, flash = 0, nextFlash = 0, shake = 0;
  function sky(dark) {
    const g = cx.createLinearGradient(0, 0, 0, GY); const a = [lerp(40, 58, dark), lerp(70, 64, dark), lerp(130, 78, dark)], b = [lerp(250, 96, dark), lerp(170, 100, dark), lerp(120, 110, dark)];
    g.addColorStop(0, 'rgb(' + a.map(Math.round) + ')'); g.addColorStop(1, 'rgb(' + b.map(Math.round) + ')'); cx.fillStyle = g; cx.fillRect(0, 0, W, GY);
    cx.fillStyle = 'rgba(' + [lerp(60, 36, dark), lerp(70, 44, dark), lerp(90, 56, dark)].map(Math.round) + ',1)';      // montagnes lointaines
    for (let x = 0; x < W; x++) { const h = 14 + 9 * Math.sin(x * 0.11) + 6 * Math.sin(x * 0.27 + 1.3); cx.fillRect(x, GY - h, 1, h); }
    cx.fillStyle = 'rgb(' + [lerp(70, 40, dark), lerp(140, 70, dark), lerp(60, 44, dark)].map(Math.round) + ')'; cx.fillRect(0, GY, W, H - GY);
    cx.fillStyle = 'rgba(0,0,0,.18)'; for (let y = GY + 6; y < H; y += 9) cx.fillRect(0, y, W, 3);
  }

  function play(onDone) {
    if (!ov) build();
    const user = (Save.get('name', '') || 'Joueur'); nameEl.textContent = user;
    ov.style.display = 'block'; titleEl.style.opacity = 0; titleEl.style.display = 'flex'; titleEl.textContent = trStr('CHAPITRE 1'); box.style.display = 'none'; nameEl.style.display = 'none'; ov.classList.remove('flash');
    cv.style.opacity = 0; try { snd = audio(); } catch (e) { snd = null; }
    bricks = makeCastle(); drops = Array.from({ length: 90 }, () => ({ x: rnd(0, W), y: rnd(0, H), s: rnd(2.2, 3.8) })); dust = [];
    let t0 = performance.now(), phase = 'story', dlg = 0, typed = 0, line = '', rainOn = false, boom = false, flashW = 0, kneel = false, tear = [], fin = false, lastBlip = 0, wizX = 104;
    const T = { scene: 4, collapse: 9.5, rain: 12.5, wiz: 15.5, talk: 19 };
    const layout = () => { const r = cv.getBoundingClientRect(); return r; };
    const setLine = () => { const [who, s] = DIALOG[dlg]; spk.textContent = who === 'wiz' ? trStr('Le vieux sorcier') : user; line = trStr(s); typed = 0; txt.textContent = ''; nxt.style.visibility = 'hidden'; };
    const advance = () => { if (phase !== 'talk') return; if (typed < line.length) { typed = line.length; txt.textContent = line; nxt.style.visibility = 'visible'; return; } dlg++; if (dlg >= DIALOG.length) { phase = 'magic'; box.style.display = 'none'; magicT = performance.now(); snd && snd.magic(); return; } setLine(); };
    let magicT = 0; ov.onclick = advance;
    function frame(now) {
      const t = (now - t0) / 1000; raf = requestAnimationFrame(frame);
      cx.clearRect(0, 0, W, H);
      // titre noir
      if (t < T.scene) { cv.style.opacity = 0; titleEl.style.opacity = t < 0.8 ? t / 0.8 : (t > T.scene - 0.8 ? Math.max(0, (T.scene - t) / 0.8) : 1); ov.style.background = '#000'; return; }
      titleEl.style.display = 'none'; cv.style.opacity = clamp((t - T.scene) / 1.2, 0, 1);
      const dark = clamp((t - T.collapse - 0.5) / 3.5, 0, 1);
      sky(dark);
      // éclairs
      if (rainOn && t > nextFlash) { flash = 1; nextFlash = t + rnd(5, 10); snd && setTimeout(() => snd.thunder(), 500); }
      // tremblement + écroulement
      if (t > T.collapse && !boom) { boom = true; snd && snd.rumble(); shake = 1; }
      cx.save(); if (t > T.collapse && t < T.collapse + 3) cx.translate(Math.round(rnd(-1, 1) * clamp(2.5 - (t - T.collapse), 0, 2)), 0);
      for (const b of bricks) {
        if (t > T.collapse && !b.st) { b.t = (GY - b.y) * 0.025 + Math.random() * 0.5; b.st = 1; b.t0 = T.collapse + b.t; b.stay = b.y >= 106 && Math.random() < 0.55; b.vx = rnd(-8, 8); b.ly = GY - 2 - (Math.abs(b.x - 47) < 12 ? rnd(0, 6) : rnd(0, 2)); }
        if (b.st === 1 && t > b.t0) { b.st = 2; }
        if (b.st === 2) { if (!b.stay) { b.vy += 120 * (1 / 60); b.y += b.vy * (1 / 60); b.x += b.vx * (1 / 60); if (b.y >= b.ly) { b.y = b.ly; b.st = 3; for (let i = 0; i < 2; i++) dust.push({ x: b.x, y: b.y, vx: rnd(-6, 6), vy: rnd(-12, -3), a: 0.6 }); } } else b.st = 3; }
        cx.fillStyle = b.c; cx.fillRect(Math.round(b.x), Math.round(b.y), 2, 2);
      }
      if (t < T.collapse) { cx.fillStyle = '#3a2a1a'; cx.fillRect(44, 102, 6, 10); cx.fillStyle = '#c1121f'; cx.fillRect(47, 70, 8, 4); cx.fillStyle = '#5a4a3a'; cx.fillRect(46, 70, 1, 14); }       // porte + drapeau
      cx.restore();
      for (const p of dust) { p.x += p.vx / 60; p.y += p.vy / 60; p.vy += 0.4; p.a -= 0.008; cx.fillStyle = 'rgba(190,190,190,' + Math.max(0, p.a) + ')'; cx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2); } dust = dust.filter(p => p.a > 0);
      // roi : debout, puis à genoux et il pleure
      const kx = 20, kneelNow = t > T.collapse + 3;
      if (kneelNow) { spr(cx, kx, GY - 8, KNEEL, PAL); } else spr(cx, kx, GY - 9, KING, PAL);
      if (kneelNow) { if (Math.random() < 0.25) tear.push({ x: kx + 2 + (Math.random() < 0.5 ? 0 : 2), y: GY - 5, v: rnd(8, 14) }); cx.fillStyle = '#7fd6ff'; for (const p of tear) { p.y += p.v / 60; cx.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); } tear = tear.filter(p => p.y < GY + 1); }
      nameEl.style.display = 'block'; { const r = layout(); nameEl.style.left = (r.left + (kx + 3.5) / W * r.width) + 'px'; nameEl.style.top = (r.top + (GY - (kneelNow ? 13 : 15)) / H * r.height) + 'px'; }
      // sorcier
      if (t > T.wiz) { wizX = lerp(104, 60, clamp((t - T.wiz) / 3, 0, 1)); const wy = GY - 17 + (t - T.wiz < 3 ? Math.round(Math.sin(t * 12) * 0.5) : 0); cx.fillStyle = 'rgba(127,233,255,' + (0.18 + 0.1 * Math.sin(t * 4)) + ')'; cx.beginPath(); cx.arc(wizX + 8.5, wy + 5, 5, 0, 7); cx.fill(); spr(cx, wizX, wy, WIZ, PAL); cx.fillStyle = PAL.n; cx.fillRect(Math.round(wizX) + 9, wy + 8, 1, 9); cx.fillStyle = PAL.o; cx.fillRect(Math.round(wizX) + 8, wy + 6, 3, 3); }
      // pluie
      if (t > T.rain && !rainOn) { rainOn = true; snd && snd.rain(true); }
      if (rainOn) { cx.fillStyle = 'rgba(30,38,60,' + 0.25 * clamp((t - T.rain) / 2, 0, 1) + ')'; cx.fillRect(0, 0, W, H); cx.strokeStyle = 'rgba(190,210,255,.55)'; cx.lineWidth = 0.6; cx.beginPath(); for (const d of drops) { d.y += d.s; d.x -= d.s * 0.35; if (d.y > H) { d.y = -4; d.x = rnd(0, W + 20); } if (d.x < -4) d.x = W; cx.moveTo(d.x, d.y); cx.lineTo(d.x - 1, d.y + 3); } cx.stroke(); }
      if (flash > 0) { cx.fillStyle = 'rgba(255,255,255,' + flash * 0.7 + ')'; cx.fillRect(0, 0, W, H); flash -= 0.06; }
      // dialogue
      if (phase === 'story' && t > T.talk && t > T.wiz + 3.2) { phase = 'talk'; box.style.display = 'block'; setLine(); }
      if (phase === 'magic') {      // éclair magique blanc, puis on lance le tutoriel
        const m = (now - magicT) / 1000; cx.fillStyle = 'rgba(255,255,255,' + clamp(m / 2.2, 0, 1) + ')'; cx.fillRect(0, 0, W, H);
        if (m > 2.6 && !fin) { fin = true; ov.style.background = '#fff'; cancelAnimationFrame(raf); setTimeout(() => { ov.classList.add('out'); setTimeout(() => { ov.style.display = 'none'; ov.classList.remove('out'); ov.style.background = '#000'; snd && snd.stop(); snd = null; Save.set('cine', true); onDone && onDone(); }, 900); }, 200); }
      }
    }
    // machine à écrire (indépendante de l'image)
    const tw = setInterval(() => { if (phase !== 'talk' || typed >= line.length) return; typed++; txt.textContent = line.slice(0, typed); if (snd && line[typed - 1] !== ' ') snd.blip(DIALOG[dlg][0] === 'wiz'); if (typed >= line.length) nxt.style.visibility = 'visible'; }, 32);
    const stopTW = setInterval(() => { if (fin) { clearInterval(tw); clearInterval(stopTW); } }, 500);
    raf = requestAnimationFrame(frame);
  }
  window.playCinematic = play;
})();
