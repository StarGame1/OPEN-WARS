# ⚔️ My Army

Jeu de stratégie médiéval en pixel art, directement dans le navigateur : construis ta base, forme une armée et conquiers le monde face à jusqu'à 300 bots.

## Jouer
Ouvre le site GitHub Pages du dépôt (`https://TON-PSEUDO.github.io/NOM-DU-DEPOT/`) ou double-clique sur `index.html`.

## Modes
- **▶ Jeu** : la carte change toutes les minutes. Seul ce mode donne ⭐ XP, 💎 diamants et 🏆 victoires.
- **🎮 Mode libre** : bac à sable (20+ cartes, 1 à 300 bots, 3 difficultés). Ne compte pas, tout est débloqué.
- **📖 Tutoriel**, **🧪 Recherche** (XP → niveaux supérieurs), **🏆 Classement**, **🛒 Boutique** (bientôt).

## Structure
```
index.html        page du jeu (menus, barre de construction)
style.css         apparence
logo.svg          logo
js/config.js      réglages, catalogue (bâtiments, soldats, villageois), recherche, sauvegarde locale
js/countries.js   contours réels des pays (données Natural Earth)
js/map.js         les cartes (aperçus, terrain, positions de départ)
js/sprites.js     personnages en pixel art
js/audio.js       bruitages
js/game.js        règles : économie, combat en duel, territoire
js/bot.js         intelligence des bots
js/render.js      dessin de la carte et des bâtiments
js/account.js     compte en ligne et classement (uniquement sur claude.ai)
js/ui.js          interface, menus, tutoriel
```

## Notes
- Sur GitHub Pages, la progression (💎, ⭐, 🏆) est gardée **sur l'appareil** (pas de compte en ligne ni de classement partagé : ils ne fonctionnent que sur la version hébergée sur claude.ai).
- Équilibrage : tous les prix et réglages sont dans `js/config.js`.


## Nouveautés
- Château niveau 1 à 5 (150 / 300 / 2500 / 20000 or) : 5, 15, 30, 60, 200 soldats ; ports ×2 à chaque niveau.
- ⚓ Port militaire : voiliers (2 max par port, 5 soldats +3 par niveau). Double-tape sur le bateau → embarquer un % de soldats puis choisir la rive.
- 🎣 Port de pêche : bateaux de pêche (aller 6 s + pêche 3 s + retour 6 s = 15 s, plus court sur un lac) qui rapportent de l'or. Le grand chalutier ne va qu'en mer.
- Double-tape sur la carte : +10×10 cases pour 20 or. 🗑️ supprime une construction (50 % remboursés).
- Petits arbres (tronc infranchissable), thème de Noël en décembre, soldats avec casque et épée.
- Maisons de plus en plus grandes : médiévale 2 blocs, standard 3 blocs, belle maison 2×2 (2 étages). Fermes, usines et centres de formation grandissent aussi avec le niveau (les murs ne changent pas).
- Nouvelles textures pixel art, passerelle en bois de 3 cases devant chaque port, galerie de bateaux avec vagues, écran Recherche avec images.
- Château 4×4, port militaire = fort médiéval 2×2, bateaux de guerre et de pêche en style médiéval (voiliers, caravelle, galion).
- Nouveaux arbres (feuillage arrondi, tronc ombré) : on peut construire dessus, l'arbre disparaît.
- Style OpenFront : grosses cases, mer avec profondeur, noms des pays avec nombre de soldats, classement par territoire, interface sombre arrondie.
