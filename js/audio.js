// Bruitages synthétisés (aucun fichier) : épées, marteaux, trompettes, bêlements… thème médiéval, un peu rigolo.
// Le son est "débloqué" au premier toucher (les navigateurs l'exigent) et passe par un volume général + compresseur.
const sfx = (() => {
  let ac = null, master = null, vol = 1, muted = false, lastHit = 0, lastCoin = 0;
  const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
  const ctx = () => {
    if (!AC || muted) return null;
    if (!ac) { ac = new AC(); master = ac.createGain(); master.gain.value = 2.2 * vol; const comp = ac.createDynamicsCompressor(); master.connect(comp); comp.connect(ac.destination); }
    if (ac.state !== 'running') ac.resume();
    return ac;
  };
  const tone = (f, d, type = 'square', v = 0.12, f2 = 0, at = 0) => {
    const c = ctx(); if (!c) return; const t = c.currentTime + at + 0.01, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(master); o.start(t); o.stop(t + d + 0.02);
  };
  const noise = (d, v = 0.15, hp = 800, at = 0) => {
    const c = ctx(); if (!c) return; const t = c.currentTime + at + 0.01, n = Math.floor(c.sampleRate * d), buf = c.createBuffer(1, n, c.sampleRate), a = buf.getChannelData(0);
    for (let i = 0; i < n; i++) a[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = buf; f.type = 'highpass'; f.frequency.value = hp;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(f); f.connect(g); g.connect(master); s.start(t);
  };
  return {
    music(on) {      // 🎄 Jingle Bells (domaine public) en boucle dans le menu, doux
      if (!on) { clearTimeout(this._mt); this._mt = null; return; }
      if (this._mt || muted || !ac || !ac._u) return;
      const E = 329.6, G4 = 392, C = 523.3, D = 587.3, F = 698.5, G5 = 784, A = 880, B = 0, q = 0.3;
      const song = [[E,1],[E,1],[E,2],[E,1],[E,1],[E,2],[E,1],[G4,1],[C,1.5],[D,.5],[E,4],
        [F,1],[F,1],[F,1.5],[F,.5],[F,1],[E,1],[E,1],[E,.5],[E,.5],[E,1],[D,1],[D,1],[E,1],[D,2],[G4,2],
        [E,1],[E,1],[E,2],[E,1],[E,1],[E,2],[E,1],[G4,1],[C,1.5],[D,.5],[E,4],
        [F,1],[F,1],[F,1.5],[F,.5],[F,1],[E,1],[E,1],[E,.5],[E,.5],[G4,1],[G4,1],[F,1],[D,1],[C,4]];
      const tot = song.reduce((x, n) => x + n[1], 0) * q;
      const play = () => { let t = 0; song.forEach(([f, b]) => { tone(f, b * q * 0.9, 'triangle', 0.09, 0, t); tone(f * 2, b * q * 0.5, 'sine', 0.025, 0, t); t += b * q; }); this._mt = setTimeout(play, (tot + 1.2) * 1000); };
      play();
    },
    setVol(v) { vol = Math.max(0, Math.min(1, v)); if (master) master.gain.value = 2.2 * vol; },
    toggle() { muted = !muted; if (!muted) { ctx(); setTimeout(() => this.ding(), 60); } return muted; },
    unlock() { const c = ctx(); if (!c || ac._u) return; ac._u = 1; const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0); },
    hit() { const n = performance.now(); if (n - lastHit < 110) return; lastHit = n; noise(0.07, 0.2, 2500); tone(1700 + Math.random() * 900, 0.12, 'triangle', 0.14, 800); },   // clang d'épée
    built(cat) {
      [0, 0.13, 0.26].forEach(a => { tone(170, 0.08, 'square', 0.25, 70, a); noise(0.04, 0.15, 1500, a); });           // toc toc toc du marteau
      if (cat === 'farm') { tone(420, 0.35, 'sawtooth', 0.1, 300, 0.4); tone(400, 0.3, 'sawtooth', 0.1, 280, 0.8); }     // bêêê du mouton
      if (cat === 'house') { tone(500, 0.12, 'sawtooth', 0.12, 900, 0.4); tone(900, 0.2, 'sawtooth', 0.12, 650, 0.55); } // cocorico
      if (cat === 'fact') { tone(900, 0.3, 'square', 0.14, 0, 0.4); noise(0.1, 0.2, 3000, 0.4); }                         // enclume
      if (cat === 'wall') noise(0.2, 0.3, 150, 0.4);                                                                      // bloc de pierre
      if (cat === 'train') [0.4, 0.5, 0.6].forEach(a => tone(110, 0.1, 'sine', 0.4, 70, a));                              // tambours
      if (cat === 'mport' || cat === 'fport') { tone(600, 0.4, 'sine', 0.15, 0, 0.4); tone(450, 0.5, 'sine', 0.12, 0, 0.7); noise(0.3, 0.1, 400, 0.4); }   // cloche de port
    },
    pop() { tone(300, 0.12, 'sine', 0.3, 700); },
    recruit(k) { [392, 523, 659, 784, 1047].slice(0, 2 + Math.min(k, 3)).forEach((f, i) => tone(f, 0.18, 'square', 0.14, 0, i * 0.12)); if (k === 4) this.gong(); },
    horn() { tone(110, 0.6, 'sawtooth', 0.25, 90); tone(165, 0.6, 'sawtooth', 0.12, 130); },
    alert() { [0, 0.2, 0.4].forEach(a => tone(a === 0.2 ? 330 : 440, 0.15, 'square', 0.22, 0, a)); },
    gong() { tone(110, 1.2, 'sine', 0.4); tone(220, 1.2, 'sine', 0.2); noise(0.3, 0.1, 400); },
    ding() { tone(1200, 0.4, 'sine', 0.25); tone(1800, 0.5, 'sine', 0.14, 0, 0.08); },
    expand() { tone(200, 0.25, 'sine', 0.3, 600); tone(600, 0.2, 'sine', 0.2, 250, 0.22); },
    coin() { const n = performance.now(); if (n - lastCoin < 400) return; lastCoin = n; tone(1500, 0.07, 'square', 0.09); tone(2000, 0.1, 'square', 0.09, 0, 0.06); },
    click() { tone(900, 0.03, 'square', 0.08); },
    win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.25, 'square', 0.16, 0, i * 0.18)); noise(1, 0.1, 600, 0.6); },
    lose() { [330, 311, 294].forEach((f, i) => tone(f, 0.5, 'sawtooth', 0.16, f * 0.9, i * 0.5)); tone(220, 1, 'sawtooth', 0.16, 150, 1.5); }
  };
})();
