# Changelog

## 1.11.3
- **Sécurité** (relecture HACS, [hacs/default#16767](https://github.com/hacs/default/pull/16767)) : échappement de toutes les valeurs de configuration insérées dans le HTML : onglets (`image`, `icon`, `label`), en-tête et fil d'Ariane des panneaux, tuiles, aperçu en mode édition, éditeur (icône, couleur, libellé, URL, type / titre / nom des cartes).
- Couleurs : seules les couleurs CSS valides sont acceptées (sinon la couleur par défaut).

## 1.11.2
- **Cartes des panneaux figées** ([#19](https://github.com/kaaribou/holm-navbar-card/issues/19)) : la barre ne recevait l'état de Home Assistant que par la carte HOLM Navbar de la vue ; si celle-ci ne recevait plus de mises à jour, les cartes des panneaux gardaient une ancienne valeur jusqu'au rechargement. La barre lit maintenant aussi l'état directement dans Home Assistant (vérification chaque seconde, sans effet quand il est déjà à jour), prend l'état le plus récent à l'ouverture d'un panneau, et le donne aux cartes une fois affichées.

## 1.11.1
- **Lecteurs masqués quand rien ne joue** ([holm-music-card#9](https://github.com/kaaribou/holm-music-card/issues/9)) : à l'appui long sur un onglet musique qui a aussi des tuiles (visibles) ou des cartes, le bloc des lecteurs et le message « Aucune lecture en cours » ne s'affichent plus tant que rien ne joue. Un onglet qui n'a que la musique garde le message.

## 1.11.0
- **Panneau en entier sur iPhone** ([#16](https://github.com/kaaribou/holm-navbar-card/issues/16)) : la hauteur maximale du panneau retire maintenant la zone de l'encoche / Dynamic Island (`env(safe-area-inset-top)`) et suit la hauteur réelle de l'écran (`100dvh`) ; le haut du panneau n'est plus caché sous la barre d'état dans l'application Home Assistant.
- **Masquer une tuile** ([#17](https://github.com/kaaribou/holm-navbar-card/issues/17)) : nouvelle option `hide_tile` sur les tuiles (case *Masquer la tuile* dans l'éditeur). La tuile n'apparaît plus dans la grille, mais son sous-menu ou ses cartes restent ouvrables par l'action `holm_navbar` ou `window.holmNavbar`. Dans l'éditeur, la tuile reste dans la liste avec un badge « masquée ».
- **Mini lecteur effacé pendant un panneau** ([#18](https://github.com/kaaribou/holm-navbar-card/issues/18)) : le mini lecteur flottant disparaît en fondu (et n'intercepte plus les touchers) quand un panneau ou un sous-menu est ouvert ; il revient à la fermeture si la musique joue toujours.
- Traductions dans les 8 langues.

## 1.10.1
- **Cartes natives complètes dans les panneaux** ([#15](https://github.com/kaaribou/holm-navbar-card/issues/15)) : la barre est posée sur `<body>`, hors de `<home-assistant>` ; les cartes natives récentes (Tile, ses fonctionnalités…) obtiennent une partie de leurs données par des événements `context-request` qui n'atteignaient pas Home Assistant. La valeur de l'entité et les fonctionnalités (`climate-hvac-modes`, `toggle`, `trend-graph`, `select-options`, `numeric-input`…) manquaient. La barre relaie maintenant ces demandes à `<home-assistant>`.

## 1.10.0
- **Le panneau reste ouvert** ([#12](https://github.com/kaaribou/holm-navbar-card/issues/12)) : la fermeture d'une fiche d'entité ou de la fenêtre d'une carte (Hue-Like Light Card…) passe par l'historique du navigateur ; le panneau ne se ferme plus que si la page change vraiment. Sous-menu et position de défilement conservés ; la touche Échap dans une boîte de dialogue ne fait plus reculer le panneau.
- **Option `close_outside`** (« Refermer en touchant à côté », [#12](https://github.com/kaaribou/holm-navbar-card/issues/12)) : désactivée, le panneau ne se ferme plus en touchant à côté.
- **Ouvrir un menu depuis une carte** ([#12](https://github.com/kaaribou/holm-navbar-card/issues/12)) : action `fire-dom-event` avec `holm_navbar` (`open`, `toggle`, `back`, `close`) et chemin `onglet/tuile/tuile` (identifiant `id` ou libellé) ; API JavaScript `window.holmNavbar`. Nouveau réglage *Identifiant* sur les onglets et les tuiles.
- **Refermer en touchant de nouveau l'onglet** ([#13](https://github.com/kaaribou/holm-navbar-card/issues/13)) : option `tab_toggle` (activée par défaut), même depuis un sous-menu.
- **Bulle active sur le panneau ouvert** ([#14](https://github.com/kaaribou/holm-navbar-card/issues/14)) : option `active_mode` (`auto` par défaut, `panel`, `view`).
- Traductions dans les 8 langues.

## 1.9.0
- **Barre centrée sur la vue** ([#11](https://github.com/kaaribou/holm-navbar-card/issues/11)) : la barre (et ses sous-menus, le mini lecteur, le rail sur le côté) occupe la zone de la vue, à droite de la barre latérale de Home Assistant, et non plus tout l'écran ; recalculé quand la barre latérale s'ouvre ou se ferme.
- **Largeur de la barre** ([#11](https://github.com/kaaribou/holm-navbar-card/issues/11)) : onglets centrés dans la barre quand il reste de la place (plus de vide à droite) ; nouvelle option `bar_width` (« Largeur sur ordinateur ») : `normal` (par défaut, 520 px min.), `auto` (ajustée aux boutons) ou une largeur en px (onglets répartis).
- Traductions dans les 8 langues.

## 1.8.0
- **Barre en haut** ([#8](https://github.com/kaaribou/holm-navbar-card/issues/8)) : `desktop_position: top` (flottante sous l'en-tête de Home Assistant) et `mobile_style: top` (dockée en haut). Marge de la vue en haut, sous-menus qui s'ouvrent vers le bas, mini lecteur sous la barre, masquage au défilement vers le haut ; si l'en-tête est masqué, la barre se place tout en haut.
- **Taille** ([#9](https://github.com/kaaribou/holm-navbar-card/issues/9)) : option `size` (`normal`, `large`, `xlarge`) pour les icônes, libellés, pastilles et la hauteur de la barre (et la largeur du rail) ; `icon_size` et `label_size` en px pour des valeurs précises. Réglable aussi par vue.
- **Visibilité conditionnelle** ([#10](https://github.com/kaaribou/holm-navbar-card/issues/10)) : la barre suit la visibilité de la carte de la vue affichée (onglet Visibilité, `visibility:`, toutes conditions) ; elle est masquée tant que la carte l'est, même si la vue s'ouvre avec la carte déjà masquée.
- Traductions des nouvelles options dans les 8 langues.

## 1.7.1
- **Traductions complétées** : les nouveaux réglages de la 1.7.0 (identifiant de la barre, barre à reprendre, rôle de cette carte, réglages propres à cette vue, messages d'aide) sont traduits en allemand, espagnol, italien, néerlandais, portugais et polonais (ils s'affichaient en anglais).
- README en anglais (`README.en.md`).

## 1.7.0
- **Une même barre pour plusieurs tableaux de bord** (#7) : nouvel identifiant `navbar_id` sur la carte maître ; dans un autre tableau de bord, une carte HOLM Navbar avec le même identifiant reprend ses onglets. Nouveau champ *Rôle de cette carte* en haut de l'éditeur : barre maître, reprendre la barre de ce tableau de bord, ou reprendre une barre partagée.
- **Nouvelle carte** : elle reprend automatiquement la barre existante (celle du tableau de bord, sinon une barre partagée) au lieu de créer une deuxième carte maître avec des onglets d'exemple.
- **Réglages propres à chaque vue** : une carte qui reprend une barre ne garde que les réglages choisis (couleur, apparence, libellés, lignes, position, masquage, vibration) ; « Comme la carte maître » hérite du reste.
- **Correctif** (#7) : la barre ne disparaît plus en naviguant entre deux tableaux de bord qui contiennent la même carte maître.
- La barre partagée est mémorisée sur l'appareil pour s'afficher immédiatement, puis mise à jour si la carte maître change.

## 1.6.2
- **Éditeur** : un onglet ou une tuile déplié ne s'affiche plus par-dessus les lignes suivantes (le contenu est construit avant que le panneau calcule sa hauteur).
- **Apparence claire, sombre ou couleurs du thème** : nouvelle option *Apparence* (`theme` : `auto`, `dark`, `light`, `theme`). En automatique, la barre et ses panneaux suivent le mode clair / sombre de Home Assistant.
- **Roue des couleurs** pour la couleur de l'icône, à côté du champ texte qui accepte toujours `#hex`, `rgb(…)` ou un nom de couleur (`red`, `amber`…).

## 1.6.1
- **Éditeur beaucoup plus rapide** : le contenu des onglets, tuiles et cartes n'est construit qu'à leur ouverture ; une modification ne reconstruit plus que l'élément concerné ; les allers-retours de configuration avec Home Assistant ne reconstruisent plus l'éditeur.
- **Sélecteur de cartes rapide** : liste filtrable des cartes Home Assistant et personnalisées, ouverte instantanément ; le sélecteur complet (avec aperçus) reste disponible.
- Le sélecteur et l'éditeur de cartes de Home Assistant sont préchargés à l'ouverture de l'éditeur.

## 1.6.0
- **Libellés sur plusieurs lignes** (#2) : les noms des tuiles ne sont plus coupés ; option *Lignes des libellés* (1, 2, 3 ou illimité). Dans la barre, les libellés de plusieurs mots passent aussi à la ligne.
- **Sous-menus imbriqués** (#4) : une tuile peut avoir son propre sous-menu (appui long, ou toucher si elle n'a ni vue ni action), jusqu'à 3 niveaux ; bouton retour, fil d'Ariane, touche Échap.
- **Cartes Lovelace dans le panneau** (#3) : sur un onglet ou une tuile, au-dessus ou sous les tuiles ; ajout avec le sélecteur de cartes de Home Assistant et réglage avec son éditeur (visuel ou code).
- **Traductions** (#6) : carte et éditeur en français, anglais, allemand, espagnol, italien, néerlandais, portugais et polonais ; option *Langue*. États des tuiles traduits par Home Assistant.
- **Dimensionnement des cartes** : largeur du panneau, 1 à 3 colonnes de cartes, largeur de chaque carte.
- Les actions des cartes du panneau (navigation, fenêtre d'informations…) fonctionnent.
- L'éditeur garde sa position de défilement après une modification.

## 1.5.0
- **Indicateur musique** : note de musique animée sur un onglet quand un lecteur Music Assistant joue (avec le nombre de lecteurs).
- **Lecteurs en cours à l'appui long** : panneau « En cours de lecture » avec un mini lecteur par enceinte (nécessite HOLM Music Card).
- Option **Lecteurs surveillés**.
- Avertissement dans l'éditeur si HOLM Music Card n'est pas installée.
- Première publication sur GitHub, compatible HACS.

## 1.4.0
- Mini lecteur Music Assistant au-dessus de la barre (affiché pendant la lecture ou en permanence).

## 1.0.0 – 1.3.0 (versions privées)
- Dock en verre animé, configuration commune à toutes les vues, sous-menus avec tuiles d'action, pastilles, onglets par utilisateur, images à la place des icônes, éditeur visuel.
