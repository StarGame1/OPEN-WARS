// Compte en ligne : lié à ta session claude.ai. Pseudo, 💎 et 🏆 sont gardés sur ton compte (tu les retrouves sur tous tes appareils)
// et le classement des victoires est partagé. Hors claude.ai (ex. GitHub Pages) : sauvegarde locale seulement.
const Acct = {
  ready: false, uid: null, ref: null, db: null, timer: 0,
  async init() {
    try {
      if (Save.get('sim', false)) return;      // (test privé : on simule un nouveau joueur sans toucher au compte)
      if (!window.claude || !claude.use) return;
      const guard = p => Promise.race([p, new Promise(r => setTimeout(() => r(null), 6000))]);
      const [db, user] = await Promise.all([guard(claude.use('db')), guard(claude.use('user'))]);
      if (!db || !user) return;
      const uid = await guard(user.id()); if (!uid) return;
      const ref = db.doc('data/users/' + uid + '/profile'), snap = await guard(ref.get());
      if (!snap || (snap.metadata && snap.metadata.fromCache)) return;       // lecture pas fiable : on reste en local
      Object.assign(this, { db, uid, ref });
      if (snap.exists) {
        const d = snap.data();
        Save.set('name', d.name || Save.get('name', ''));
        Save.set('gems', Math.max(d.gems || 0, Save.get('gems', 0)));
        Save.set('wins', Math.max(d.wins || 0, Save.get('wins', 0)));
        Save.set('xp', Math.max(d.xp || 0, Save.get('xp', 0)));
        Save.set('spent', Math.max(d.spent || 0, Save.get('spent', 0)));
        Save.set('skins', [...new Set([...(d.skins || []), ...Save.get('skins', [])])]);
        Save.set('codes', [...new Set([...(d.codes || []), ...Save.get('codes', [])])]);      // codes bonus déjà utilisés (valables une seule fois, même sur un autre appareil)
        Save.set('research', [...new Set([...(d.research || []), ...Save.get('research', [])])]);
        if (d.cfg && d.cfg.bots) Save.set('cfg', d.cfg);
      }
      this.ready = true; this.push(!snap.exists);
    } catch (e) { console.warn('compte hors ligne', e); }
  },
  push(now) { if (!this.ready) return; clearTimeout(this.timer); this.timer = setTimeout(() => this.flush(), now ? 0 : 800); },
  async flush() {
    try {
      const name = Save.get('name', ''), wins = Save.get('wins', 0);
      await this.ref.set({ name, gems: Save.get('gems', 0), wins, xp: Save.get('xp', 0), research: Save.get('research', []), spent: Save.get('spent', 0), skins: Save.get('skins', []), codes: Save.get('codes', []), cfg: Save.get('cfg', {}), at: Date.now() });
      if (wins > 0 && name) await this.db.doc('leaderboard/' + this.uid).set({ name, wins });
    } catch (e) { console.warn('sync', e); }
  },
  async top() {
    if (!this.ready) return null;
    const s = await this.db.collection('leaderboard').orderBy('wins', 'desc').limit(20).get();
    return s.docs.map(d => ({ id: d.id, ...d.data() }));
  }
};
