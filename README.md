# 🧭 HOLM Navbar Card

[![HACS Custom](https://img.shields.io/badge/HACS-Custom-41BDF5.svg)](https://hacs.xyz/)
![Version](https://img.shields.io/github/v/release/kaaribou/holm-navbar-card)
![Home Assistant](https://img.shields.io/badge/Home%20Assistant-2025.1%2B-03a9f4)

🇫🇷 Français · [🇬🇧 English](README.en.md)

**Une barre de navigation en verre dépoli pour tout votre tableau de bord Home Assistant : animée, vivante, et réglée entièrement à la souris.**

HOLM Navbar Card pose en bas de l'écran (ou sur le côté, sur ordinateur) un **dock flottant façon « verre liquide »** qui relie toutes les vues de votre dashboard. Une bulle lumineuse glisse d'un onglet à l'autre, les icônes rebondissent au toucher, des **pastilles** comptent ce qui est allumé ou ouvert, un **appui long** ouvre un panneau de raccourcis… et si de la musique joue dans la maison, **une petite note de musique** vous le dit.

> ✨ **Zéro YAML.** On ajoute la carte depuis le sélecteur de cartes, on crée ses onglets dans l'éditeur visuel (icône, couleur, vue, sous-menus, pastilles…) et **la même barre apparaît sur toutes les vues**.

### En bref

- 🫧 **Dock en verre animé** : bulle active qui glisse, icônes colorées, rebond et vibration au toucher.
- 🗂️ **Une seule configuration pour tout le dashboard** : une carte « maître » contient les onglets, les autres vues posent juste la carte, sans rien régler.
- 🧩 **Plusieurs tableaux de bord** : donnez un identifiant à la barre et reprenez-la dans vos autres tableaux de bord, avec des réglages propres à chacun.
- 🚀 **Pas de clignotement** : la barre reste posée sur la page quand on change de vue.
- 📂 **Sous-menus** à l'appui long : un panneau de tuiles pour aller vers d'autres vues ou **lancer une action** (script, scène, basculer une lumière…), avec **l'état en direct** de l'entité (Garage · Ouvert, Alarme · Armée…).
- 🪆 **Sous-menus imbriqués** : une tuile peut ouvrir son propre sous-menu (appui long), avec bouton retour et fil d'Ariane.
- 🃏 **Cartes Lovelace dans le panneau** : thermostat, caméra, graphique… n'importe quelle carte, ajoutée avec **le sélecteur et l'éditeur de cartes de Home Assistant**.
- 🌍 **8 langues** : français, anglais, allemand, espagnol, italien, néerlandais, portugais, polonais (langue de Home Assistant par défaut).
- 🔴 **Pastilles dynamiques** : nombre de lumières allumées, de volets ouverts, valeur d'un capteur…
- 🎵 **Musique** : une note animée sur l'onglet quand un lecteur joue, **les lecteurs en cours à l'appui long**, et un **mini lecteur** au-dessus de la barre *(nécessite [HOLM Music Card](https://github.com/kaaribou/holm-music-card), voir [Prérequis](#prérequis))*.
- 📱💻 **Mobile et ordinateur** : dockée ou flottante sur téléphone ; en bas, à gauche, à droite ou masquée sur grand écran.
- 👤 **Onglets par utilisateur** : un onglet peut n'être visible que pour certaines personnes.
- 🙈 **Masquage au défilement** (optionnel) pour laisser toute la place au contenu.

![Barre](docs/images/barre.png)

| Sous-menu (appui long) | Lecteurs en cours (appui long sur Accueil) |
|---|---|
| ![Sous-menu](docs/images/sous-menu.png) | ![Lecteurs en cours](docs/images/lecteurs-en-cours.png) |

### 🆕 Nouveautés de la 1.11.3

- 🔒 **Sécurité** (relecture HACS) : tous les textes de la configuration (libellés, icônes, images, URL, titres de cartes) sont maintenant échappés avant d'être affichés, et seules des couleurs valides sont acceptées. Un libellé avec `<` ou `&` s'affiche correctement, et un texte piégé collé dans la configuration ne peut plus exécuter de script. Rien ne change visuellement.

### Nouveautés de la 1.11.2

- 🔄 **Cartes des panneaux toujours à jour** ([#19](https://github.com/kaaribou/holm-navbar-card/issues/19), merci à [@kurtenweb](https://github.com/kurtenweb)) : une carte placée dans un panneau (par exemple HOLM Climate Card) pouvait garder une ancienne valeur (une consigne à 0 °C au lieu de 18 °C) jusqu'au rechargement de la page. La barre lit maintenant l'état de la maison directement dans Home Assistant et le donne aux cartes à chaque ouverture d'un panneau.
- Mise à jour : rafraîchissez le navigateur (Ctrl+F5) ; dans l'application mobile, réinitialisez le cache du frontend.

### Nouveautés de la 1.11.1

- 🎧 **Pas de « Aucune lecture en cours » inutile** ([holm-music-card#9](https://github.com/kaaribou/holm-music-card/issues/9), merci à [@kurtenweb](https://github.com/kurtenweb)) : sur un onglet qui a aussi des tuiles ou des cartes, le bloc des lecteurs n'apparaît à l'appui long **que si quelque chose joue** ; le panneau montre alors directement vos tuiles. Sur un onglet qui n'a que la musique, le message reste affiché. Voir [Les lecteurs en cours à l'appui long](#-les-lecteurs-en-cours-à-lappui-long).
- Mise à jour : rafraîchissez le navigateur (Ctrl+F5) ; dans l'application mobile, réinitialisez le cache du frontend.

### Nouveautés de la 1.11.0

- 📱 **Panneau en entier sur iPhone** ([#16](https://github.com/kaaribou/holm-navbar-card/issues/16)) : dans l'application Home Assistant sur iPhone, le haut d'un grand panneau ne passe plus sous l'encoche / la Dynamic Island ; sa hauteur tient compte de la zone de la barre d'état et de la hauteur réelle de l'écran.
- 🙈 **Masquer une tuile** ([#17](https://github.com/kaaribou/holm-navbar-card/issues/17)) : une tuile peut être retirée de la grille tout en restant ouvrable depuis une carte (action `holm_navbar`). Voir [Masquer une tuile](#masquer-une-tuile).
- 🎵 **Le mini lecteur s'efface pendant un panneau** ([#18](https://github.com/kaaribou/holm-navbar-card/issues/18)) : il ne recouvre plus le bas d'un panneau ou d'un sous-menu ouvert et revient à la fermeture.
- Mise à jour : rafraîchissez le navigateur (Ctrl+F5) ; dans l'application mobile, réinitialisez le cache du frontend.

### Nouveautés de la 1.10.1

- 🧩 **Les cartes Tile s'affichent en entier dans les panneaux** ([#15](https://github.com/kaaribou/holm-navbar-card/issues/15)) : dans un panneau, une carte Tile native n'affichait que son nom et son icône — ni la valeur (37,6 °C…), ni ses fonctionnalités (modes du thermostat, interrupteur, courbe, liste, saisie d'un nombre…). Elle s'affiche maintenant comme dans un tableau de bord. Les autres cartes natives récentes en profitent aussi.
- Mise à jour : rafraîchissez le navigateur (Ctrl+F5) ; dans l'application mobile, réinitialisez le cache du frontend.

### Nouveautés de la 1.10.0

- 💡 **Le panneau reste ouvert** ([#12](https://github.com/kaaribou/holm-navbar-card/issues/12)) : ouvrir puis refermer la fiche d'une entité (ou la fenêtre d'une carte comme Hue-Like Light Card) ne referme plus le panneau ; on retrouve le même sous-menu, au même endroit. Nouvelle option **Refermer en touchant à côté** (`close_outside`) pour ne plus fermer le panneau par erreur.
- 🔗 **Ouvrir un sous-menu depuis une carte** ([#12](https://github.com/kaaribou/holm-navbar-card/issues/12)) : une action `fire-dom-event` avec `holm_navbar` ouvre directement un menu de la barre (« Éclairage › Séjour »). Voir [Ouvrir un menu depuis une carte](#ouvrir-un-menu-depuis-une-carte).
- 👆 **Refermer en touchant de nouveau l'onglet** ([#13](https://github.com/kaaribou/holm-navbar-card/issues/13)) : un second appui sur l'onglet du panneau ouvert le referme, même depuis un sous-sous-menu.
- 🫧 **La bulle suit le panneau ouvert** ([#14](https://github.com/kaaribou/holm-navbar-card/issues/14)) : l'onglet dont le panneau est ouvert prend la bulle animée, sa couleur et son libellé ; à la fermeture, la bulle revient sur l'onglet de la vue affichée. Option **Onglet mis en avant** (`active_mode`).
- Mise à jour de la carte seulement : rafraîchissez le navigateur (Ctrl+F5).

### Nouveautés de la 1.9.0

- 🎯 **Barre centrée sur la vue** ([#11](https://github.com/kaaribou/holm-navbar-card/issues/11)) : sur ordinateur, la barre (en bas comme en haut) se centre sur le contenu du tableau de bord et non plus sur tout l'écran ; la barre latérale de Home Assistant n'est plus comptée. Les sous-menus, le mini lecteur et la barre sur le côté restent aussi dans la zone de la vue.
- ↔️ **Largeur de la barre** ([#11](https://github.com/kaaribou/holm-navbar-card/issues/11)) : les icônes sont maintenant **centrées** dans la barre (plus de vide à droite avec peu d'onglets), et nouvelle option **Largeur sur ordinateur** (`bar_width`) : *Normale*, *Ajustée aux boutons* (`auto`) ou une largeur fixe en pixels (`bar_width: 700`). Voir [Largeur et centrage](#largeur-et-centrage).
- Mise à jour de la carte seulement : rafraîchissez le navigateur (Ctrl+F5).

### Nouveautés de la 1.8.0

- ⬆️ **Barre en haut** ([#8](https://github.com/kaaribou/holm-navbar-card/issues/8)) : *Position sur ordinateur* → **En haut** (flottante, sous l'en-tête de Home Assistant) et *Sur mobile* → **Dockée en haut**. Le contenu de la vue est décalé d'autant, les sous-menus s'ouvrent vers le bas et le mini lecteur se place sous la barre. Voir [La barre en haut](#la-barre-en-haut).
- 🔠 **Taille des icônes et du texte** ([#9](https://github.com/kaaribou/holm-navbar-card/issues/9)) : nouvelle option **Taille** (Normale, Grande, Très grande) qui agrandit ensemble icônes, libellés, pastilles et hauteur de la barre ; tailles précises en YAML avec `icon_size` et `label_size`. Voir [Taille](#taille-des-icônes-et-du-texte).
- 👁️ **Visibilité conditionnelle** ([#10](https://github.com/kaaribou/holm-navbar-card/issues/10)) : quand Home Assistant masque la carte d'une vue (onglet *Visibilité* de la carte : état d'une entité, utilisateur, taille d'écran…), la barre est masquée sur cette vue, puis réapparaît dès que la condition est remplie. Voir [Masquer la barre selon une condition](#masquer-la-barre-selon-une-condition).
- Mise à jour de la carte seulement : rafraîchissez le navigateur (Ctrl+F5).

### Nouveautés de la 1.7.1

- 🌍 **Traductions complétées** : les réglages de la 1.7.0 (identifiant de la barre, rôle de la carte, réglages propres à une vue…) sont maintenant traduits en allemand, espagnol, italien, néerlandais, portugais et polonais.
- 🇬🇧 README en anglais (`README.en.md`).

### Nouveautés de la 1.7.0

#### 🧩 Une même barre pour plusieurs tableaux de bord
Donnez un **identifiant** à votre carte maître (ex. `principale`), puis posez une carte HOLM Navbar dans un autre tableau de bord et choisissez cette barre dans la liste : les onglets viennent de la carte maître, où qu'elle soit. Chaque tableau de bord peut garder **ses propres réglages** (couleur, apparence, libellés, position…). Voir [Plusieurs tableaux de bord](#plusieurs-tableaux-de-bord).

#### 🐛 La barre ne disparaît plus en passant d'un tableau de bord à l'autre
Avec la même carte maître copiée dans deux tableaux de bord, la barre pouvait disparaître après la navigation ; c'est corrigé (#7).

### Nouveautés de la 1.6.0

#### 🃏 Des cartes Lovelace dans les sous-menus

C'est la grande nouveauté : un onglet ou une tuile peut maintenant afficher **n'importe quelle carte Lovelace** dans son panneau (carte de pièce, thermostat, caméra, graphique, vos cartes HOLM…). Ici, l'onglet *Pièces* affiche deux cartes de pièce côte à côte :

![Cartes dans un sous-menu](docs/images/cartes-dans-sous-menu.png)

- **Ajout en un clic** depuis un sélecteur rapide (recherche, cartes Home Assistant et cartes personnalisées), puis réglage avec **l'éditeur de la carte** de Home Assistant (visuel ou code).
- **Dimensionnement** : largeur du panneau (étroite à pleine largeur), **1 à 3 colonnes** de cartes, et largeur de chaque carte (une ou plusieurs colonnes, ou toute la ligne).
- **Les actions des cartes fonctionnent** : un clic sur la carte *Bureau* ouvre la vue du bureau et referme le panneau ; appui long et fenêtre d'informations aussi.
- Cartes **seules** ou **avec des tuiles**, au-dessus ou en dessous.
- Les cartes suivent l'état de Home Assistant en direct et sont détachées quand le panneau se ferme (pas de caméra qui tourne en arrière-plan).

→ Détails dans [Cartes dans le panneau](#cartes-dans-le-panneau).

#### 🪆 Sous-menus imbriqués

Un **appui long sur une tuile** ouvre son propre sous-menu, jusqu'à **3 niveaux** (Climat › Chauffages › Étage). Navigation avec le bouton **retour ‹**, le **fil d'Ariane** cliquable ou la touche **Échap**. Une tuile qui n'a ni vue ni action ouvre son sous-menu au simple toucher ; une petite flèche signale les tuiles qui en ont un.

#### 📝 Libellés lisibles en entier

Les noms des tuiles passent sur **2 lignes** au lieu d'être coupés (« Conso Energie Chauffage »), avec césure propre des mots longs. Option *Lignes des libellés* : 1, 2, 3 ou illimité. Dans la barre, les libellés de plusieurs mots passent aussi à la ligne.

#### 🌍 8 langues

Carte et éditeur traduits en **français, anglais, allemand, espagnol, italien, néerlandais, portugais et polonais**, selon la langue de votre profil Home Assistant, ou forcée avec l'option *Langue*. Les états affichés sur les tuiles utilisent les traductions officielles de Home Assistant.

| Libellés sur 2 lignes | Sous-menu imbriqué avec une carte |
|---|---|
| ![Libellés sur deux lignes](docs/images/libelles-2-lignes.png) | ![Sous-menu imbriqué](docs/images/sous-menu-imbrique-cartes.png) |

---

## Sommaire

- [Prérequis](#prérequis)
- [Installation](#installation)
- [Mise en place en 2 minutes](#mise-en-place-en-2-minutes)
- [Plusieurs tableaux de bord](#plusieurs-tableaux-de-bord)
- [Les onglets](#les-onglets)
- [Sous-menus](#sous-menus)
- [Cartes dans le panneau](#cartes-dans-le-panneau)
- [Ouvrir, refermer et onglet actif](#ouvrir-refermer-et-onglet-actif)
- [Ouvrir un menu depuis une carte](#ouvrir-un-menu-depuis-une-carte)
- [Masquer une tuile](#masquer-une-tuile)
- [Pastilles](#pastilles)
- [Musique](#musique)
- [La barre en haut](#la-barre-en-haut)
- [Taille des icônes et du texte](#taille-des-icônes-et-du-texte)
- [Largeur et centrage](#largeur-et-centrage)
- [Masquer la barre selon une condition](#masquer-la-barre-selon-une-condition)
- [Options générales](#options-générales)
- [Exemple YAML complet](#exemple-yaml-complet)
- [FAQ / dépannage](#faq--dépannage)

---

## Prérequis

- **Home Assistant 2025.1** ou plus récent.
- **Pour les fonctions musique uniquement** (note de musique, lecteurs en cours, mini lecteur) :

> [!IMPORTANT]
> Les fonctions musique de la barre **utilisent le lecteur [HOLM Music Card](https://github.com/kaaribou/holm-music-card)** : c'est lui qui s'affiche dans le panneau « En cours de lecture » et dans le mini lecteur.
> **Il doit donc être installé**, ainsi que l'intégration **[Music Assistant](https://music-assistant.io/)** dans Home Assistant.
> HACS ne peut pas installer une carte « dépendante » automatiquement : installez les deux cartes, puis rechargez la page.
>
> Sans HOLM Music Card, la barre fonctionne normalement ; seules les fonctions musique restent inactives (l'éditeur vous le signale).

---

## Installation

### Avec HACS (recommandé)

1. HACS → menu ⋮ → **Dépôts personnalisés**.
2. Ajoutez `https://github.com/kaaribou/holm-navbar-card`, catégorie **Tableau de bord** (*Dashboard / Plugin*).
3. Recherchez **HOLM Navbar Card** → **Télécharger**.
4. *(Pour la musique)* faites de même avec `https://github.com/kaaribou/holm-music-card`.
5. Rechargez la page (Ctrl + F5).

HACS ajoute la ressource automatiquement et vous prévient des nouvelles versions.

### Manuellement

1. Copiez `dist/holm-navbar-card.js` dans `config/www/community/holm-navbar-card/`.
2. **Paramètres → Tableaux de bord → ⋮ → Ressources → Ajouter** : `/local/community/holm-navbar-card/holm-navbar-card.js`, type **Module JavaScript**.
3. Rechargez la page.

---

## Mise en place en 2 minutes

1. Ouvrez la vue principale de votre dashboard (par exemple *Accueil*) → **Modifier** → **Ajouter une carte** → **HOLM Navbar**.
2. Créez vos onglets dans l'éditeur (libellé, icône, couleur, vue à ouvrir). Cette carte devient la **carte maître**.
3. Dans **chacune des autres vues**, ajoutez aussi la carte **HOLM Navbar**, **sans rien régler** : elle retrouve toute seule la configuration de la carte maître.

```yaml
# dans les autres vues, c'est tout :
type: custom:holm-navbar-card
```

En mode édition, la carte s'affiche comme un petit aperçu (« carte maître » ou « config commune ») ; en utilisation normale elle est invisible et **la barre apparaît en bas de l'écran**. Toute modification de la carte maître est appliquée partout, instantanément.

> 💡 Une vue « secondaire » peut tout de même changer localement `labels`, `desktop_position`, `mobile_style`, `auto_hide` ou `size` (section *Réglages propres à cette vue* de l'éditeur ; « Comme la carte maître » = hérité).

---

## Plusieurs tableaux de bord

Par défaut, une carte sans onglets reprend la carte maître **de son tableau de bord**. Pour réutiliser la même barre dans **d'autres tableaux de bord** :

1. Sur la carte maître, renseignez **Identifiant de la barre** (ex. `principale`).
2. Dans l'autre tableau de bord, ajoutez une carte **HOLM Navbar** : si ce tableau de bord n'a pas encore de barre, elle reprend automatiquement la barre partagée. Sinon, choisissez **Reprendre la barre « principale »** dans **Rôle de cette carte**.

> 💡 **Rôle de cette carte**, en haut de l'éditeur, permet à tout moment de passer une carte de « Barre maître » (onglets définis ici) à « Reprendre… » (onglets venant d'une autre carte), et inversement.

```yaml
# carte maître (tableau de bord « Accueil »)
type: custom:holm-navbar-card
navbar_id: principale
routes:
  - label: Accueil
    icon: mdi:home
    url: /lovelace/accueil
  - label: Énergie
    icon: mdi:flash
    url: /dashboard-energie/0

# dans n'importe quel autre tableau de bord
type: custom:holm-navbar-card
navbar_id: principale
accent: "#ff7043"   # facultatif : réglages propres à ce tableau de bord
```

- Les onglets se modifient **uniquement sur la carte maître** ; toute modification est reprise partout.
- Une carte qui reprend une barre par identifiant peut garder ses propres `accent`, `theme`, `labels`, `label_lines`, `desktop_position`, `mobile_style`, `auto_hide`, `size` et `haptic`. Tout réglage laissé sur « Comme la carte maître » est hérité.
- Utilisez des **adresses complètes** dans les onglets (`/lovelace/accueil`, `/dashboard-energie/0`) pour que chaque onglet ouvre le bon tableau de bord, d'où qu'on le touche.
- La barre est mémorisée sur l'appareil : elle s'affiche immédiatement, puis se met à jour si la carte maître a changé.
- Les tableaux de bord en mode YAML (fichier) ne sont pas lus : placez la carte maître dans un tableau de bord géré depuis l'interface.

---

## Les onglets

| Réglage | Description |
|---|---|
| **Libellé** | Texte sous l'icône (affiché selon l'option *Libellés*). |
| **Icône** / **Image** | Une icône `mdi:` ou une image (`/local/…png`) qui la remplace. |
| **Couleur** | Roue des couleurs, ou `#hex`, `rgb(…)` ou un nom de couleur de thème (`red`, `amber`…). Colore l'icône et la bulle. |
| **Vue à ouvrir** | Le chemin de la vue (`/lovelace/lumieres`). L'onglet s'allume quand on est sur cette vue **ou** sur une vue de son sous-menu. |
| **Au toucher** | Aller à une vue (par défaut), basculer l'entité, ouvrir sa fiche, lancer une action… |
| **Pastille** | Entités à compter (voir [Pastilles](#pastilles)). |
| **Note de musique…** | Active l'indicateur musique et la liste des lecteurs à l'appui long (voir [Musique](#musique)). |
| **Visible seulement pour** | Noms d'utilisateurs Home Assistant. Vide = tout le monde. |
| **Identifiant** | Nom court (`eclairage`) pour ouvrir ce menu depuis une carte (voir [Ouvrir un menu depuis une carte](#ouvrir-un-menu-depuis-une-carte)). Facultatif : à défaut, le libellé sert d'identifiant. Existe aussi sur les tuiles. |

Un onglet **avec une vue** y mène au toucher et ouvre son sous-menu à l'appui long. Un onglet **sans vue** ouvre directement son sous-menu.

---

## Sous-menus

Chaque onglet peut contenir des **tuiles** affichées dans un panneau en verre à l'appui long :

- une tuile avec une **vue** y emmène ;
- une tuile avec une **action** (`perform-action` : `script.bonne_nuit`, `light.turn_off`…) l'exécute sans fermer le panneau ;
- une tuile liée à une **entité** affiche **son état en direct** et s'illumine quand elle est active ; un appui long ouvre sa fiche.

Les libellés trop longs passent à la ligne (2 lignes par défaut, option **Lignes des libellés**).

![Sous-menu Énergie](docs/images/sous-menu-energie.png)

### 🪆 Sous-menus imbriqués

Dans l'éditeur, chaque tuile d'un sous-menu a elle aussi sa section **Sous-menu** :

- une tuile **avec une vue ou une action** garde son comportement au toucher, et **son sous-menu s'ouvre à l'appui long** ;
- une tuile **sans vue ni action** ouvre son sous-menu **au simple toucher** ;
- une petite flèche › signale les tuiles qui ont un sous-menu ;
- le panneau glisse vers le niveau suivant ; **‹** (ou la touche Échap) revient en arrière, et un toucher sur le fil d'Ariane remonte directement à un niveau ;
- jusqu'à **3 niveaux** : onglet → sous-menu → sous-sous-menu.

---

## Cartes dans le panneau

Chaque onglet et chaque tuile de sous-menu peut afficher des **cartes Lovelace** dans son panneau : un thermostat dans le sous-menu *Chauffage*, la caméra du portail dans *Sécurité*, un graphique de consommation dans *Énergie*…

1. Dans l'éditeur, ouvrez l'onglet ou la tuile, section **Cartes** → **Ajouter une carte**.
2. Choisissez le type de carte dans **le sélecteur rapide** : tapez quelques lettres pour filtrer, la carte est ajoutée avec une configuration de départ. Le lien « Afficher les aperçus » ouvre le sélecteur complet de Home Assistant, plus lent.
3. Réglez-la avec **l'éditeur de la carte** ; le bouton `{ }` bascule en éditeur de code.
4. Si le panneau contient aussi des tuiles, choisissez la **position des cartes** : au-dessus (par défaut) ou en dessous des tuiles.

Un onglet ou une tuile qui n'a **que des cartes** (sans tuiles) ouvre directement son panneau de cartes. Les cartes reçoivent l'état de Home Assistant en direct et sont détachées à la fermeture du panneau (une caméra ne tourne pas en arrière-plan).

Les actions des cartes (clic, appui long, navigation, fenêtre d'informations…) fonctionnent comme sur un tableau de bord.

Une carte du panneau peut ouvrir la fiche d'une entité ou sa propre fenêtre (Hue-Like Light Card, Bubble Card…) : la fenêtre s'affiche au premier plan et, à sa fermeture, **le panneau est toujours ouvert**, au même niveau de sous-menu et à la même position de défilement. On peut ainsi régler plusieurs lampes à la suite sans refaire le chemin.

### Dimensionner les cartes

| Réglage | Effet |
|---|---|
| **Largeur du panneau** | automatique, étroite (360 px), normale (460 px), large (640 px), très large (860 px) ou pleine largeur |
| **Colonnes de cartes** | 1, 2 ou 3 cartes côte à côte |
| **Largeur de la carte** | pour chaque carte, le nombre de colonnes occupées, ou toute la ligne |

Le nombre de colonnes est respecté aussi sur téléphone (choisissez 1 colonne si vous préférez des cartes empilées).

```yaml
cards_columns: 2
panel_width: large
cards:
  - type: area
    area: bureau
  - type: tile
    entity: light.bureau
cards_size:
  - null            # 1 colonne
  - { span: full }  # toute la ligne
```

---

## Ouvrir, refermer et onglet actif

![Onglet mis en avant pendant que son panneau est ouvert](docs/images/onglet-actif-panneau.png)

*Le panneau « Éclairage › Séjour » est ouvert : l'onglet **Éclairage** porte la bulle animée, dans sa couleur, avec son libellé.*

- **Ouvrir** : toucher un onglet sans vue (ou appui long sur un onglet avec vue).
- **Refermer** :
  - toucher **de nouveau l'onglet** du panneau ouvert, même depuis un sous-sous-menu (option **Refermer en touchant de nouveau l'onglet**, `tab_toggle`, activée par défaut) ;
  - toucher **à côté du panneau** (option **Refermer en touchant à côté**, `close_outside`, activée par défaut ; désactivez-la pour ne plus fermer le panneau par erreur : il se ferme alors avec son onglet, un autre onglet, ou la touche Échap) ;
  - toucher **un autre onglet** : son panneau remplace le premier, ou sa vue s'ouvre.
- **Fiches d'entités et fenêtres des cartes** : elles s'ouvrent au-dessus du panneau ; les refermer (croix, Échap, bouton retour du téléphone) **ne ferme pas** le panneau.
- **La bulle animée** (couleur de l'onglet, halo, libellé si *Libellés* = *Onglet actif*) se pose sur l'onglet mis en avant. Option **Onglet mis en avant** (`active_mode`) :

| Valeur | La bulle est sur… |
|---|---|
| `auto` (par défaut) | l'onglet du **panneau ouvert** ; panneau fermé, l'onglet de la **vue affichée** (aucune bulle si aucun onglet ne correspond) |
| `panel` | l'onglet du panneau ouvert seulement ; aucune bulle quand le panneau est fermé |
| `view` | l'onglet de la vue affichée seulement (comme avant la 1.10.0) |

La bulle reste sur l'onglet d'origine pendant la navigation dans ses sous-menus.

---

## Ouvrir un menu depuis une carte

N'importe quelle carte qui accepte les actions de Home Assistant (tuile, bouton, Bubble Card, Mushroom…) peut ouvrir un menu de la barre avec l'action **`fire-dom-event`** :

```yaml
type: tile
entity: light.sejour
icon_tap_action:            # toucher l'icône → ouvre « Éclairage › Séjour »
  action: fire-dom-event
  holm_navbar:
    open: eclairage/sejour
tap_action:                 # toucher la carte → allume / éteint le groupe
  action: toggle
```

Le **chemin** suit les niveaux de la barre, séparés par `/` : `onglet`, `onglet/tuile` ou `onglet/tuile/tuile`. Chaque niveau est désigné par son **Identifiant** (réglage *Identifiant* de l'onglet ou de la tuile) ou, à défaut, par son **libellé** ; majuscules, accents et espaces ne comptent pas (`Éclairage/Chambre parents` = `eclairage/chambre-parents`).

| `holm_navbar` | Effet |
|---|---|
| `open: chemin` (ou directement `holm_navbar: chemin`) | ouvre ce menu (et remplace le panneau ouvert) |
| `toggle: chemin` | ouvre ce menu, ou le referme s'il est déjà affiché |
| `back: true` | revient au niveau précédent |
| `close: true` | referme le panneau |

Une carte placée **dans un panneau** peut aussi l'utiliser pour passer directement à un autre sous-menu. Le menu visé doit avoir un sous-menu ou des cartes ; sinon rien ne se passe et un message `HOLM Navbar : menu introuvable` apparaît dans la console du navigateur.

Pour vos propres scripts (cartes personnalisées, `custom:button-card`…), la même chose existe en JavaScript : `window.holmNavbar.open("eclairage/sejour")`, `.toggle(…)`, `.back()`, `.close()`.

---

## Masquer une tuile

Pour ouvrir un sous-menu **uniquement depuis une carte** (sans qu'il encombre la grille), cochez **Masquer la tuile** dans les réglages avancés de la tuile (partie dépliable, sous *Identifiant*) :

```yaml
popup:
  - label: Musique
    id: musique
    hide_tile: true          # absente de la grille…
    cards:
      - type: custom:holm-music-card
```

| Où | Ce que l'on voit |
|---|---|
| **Dans la barre** | la tuile n'apparaît pas dans la grille de son onglet ou de son sous-menu ; les autres tuiles se resserrent. |
| **Depuis une carte** | `holm_navbar: { open: divers/musique }` (ou `window.holmNavbar.open("divers/musique")`) ouvre bien son sous-menu ou ses cartes, avec le fil d'Ariane « Divers › Musique ». |
| **Dans l'éditeur** | la tuile reste dans la liste, pour pouvoir la modifier, avec un petit badge gris **« masquée »** à côté de son nom (à côté des badges « n tuiles » / « n cartes »). |

La tuile doit avoir un sous-menu ou des cartes pour être ouverte ; une tuile masquée sans contenu n'a donc aucun effet. Elle respecte aussi le réglage *Utilisateurs* : un utilisateur exclu ne peut pas l'ouvrir, même par une carte.

---

## Pastilles

- **Compter des entités** : choisissez plusieurs entités ; la pastille affiche combien sont *actives* (allumées, ouvertes, en lecture, déverrouillées, alarme armée…).
- **Une valeur** (YAML) : `badge: { entity: sensor.xxx }` affiche la valeur si elle est positive, ou un point pulsant si l'entité est active.
- **Couleur** (YAML) : `badge: { color: amber }`.

---

## Musique

> [!IMPORTANT]
> Nécessite **[HOLM Music Card](https://github.com/kaaribou/holm-music-card)** + l'intégration **Music Assistant**.

### 🎵 La note de musique sur un onglet

Activez **« Note de musique si lecture en cours + lecteurs à l'appui long »** sur l'onglet de votre choix (par exemple *Accueil*) :

- dès qu'**un lecteur Music Assistant joue**, une **note de musique animée** apparaît sur l'onglet ;
- s'il y en a plusieurs, elle affiche leur **nombre** (♪ 2) ;
- des enceintes **regroupées** (multiroom) ne comptent que pour un lecteur.

### 🎧 Les lecteurs en cours à l'appui long

Un **appui long** sur cet onglet ouvre le panneau **« En cours de lecture »** : un **mini lecteur** par enceinte qui joue (ou en pause), avec pochette, progression et lecture/pause. **Un toucher sur un mini lecteur ouvre le lecteur complet** (file d'attente, bibliothèque, enceintes…). Si l'onglet a aussi des tuiles de sous-menu, elles s'affichent en dessous.

Quand **rien ne joue** :

- si l'onglet a **aussi des tuiles ou des cartes**, le bloc des lecteurs est **masqué** : le panneau s'ouvre directement sur vos tuiles, sans message « Aucune lecture en cours » ; il réapparaît dès qu'une enceinte joue ;
- si l'onglet **n'a que la musique**, le panneau affiche « Aucune lecture en cours » et l'invitation à lancer de la musique.

![Lecteurs en cours](docs/images/lecteurs-en-cours.png)

### 📻 Le mini lecteur au-dessus de la barre

Dans la section **Mini lecteur de musique** de la carte maître :

| Réglage | Description |
|---|---|
| **Mini lecteur Music Assistant** | Le lecteur affiché en permanence au-dessus de la barre. |
| **Afficher le mini lecteur** | *Seulement pendant la lecture* (par défaut) ou *Toujours*. |
| **Style de pochette** | Pochette carrée ou vinyle qui tourne. |
| **Lecteurs surveillés** | Les lecteurs pris en compte par la note de musique et le panneau. Vide = **tous** les lecteurs Music Assistant. |

Quand un **panneau ou un sous-menu est ouvert**, le mini lecteur s'efface en fondu (il ne cache plus le bas du panneau et ne capte plus les touchers) ; il réapparaît à la fermeture si la musique joue toujours.

---

## La barre en haut

![La barre dockée en haut sur mobile, et son sous-menu qui s'ouvre vers le bas](docs/images/barre-en-haut.png)

- **Sur mobile** → **Dockée en haut** (`mobile_style: top`) : la barre est collée sous l'en-tête de Home Assistant, sur toute la largeur, coins arrondis en bas.
- **Position sur ordinateur** → **En haut** (`desktop_position: top`) : la barre flotte au centre, sous l'en-tête.

![La barre en haut sur ordinateur](docs/images/barre-en-haut-ordinateur.png)

En haut :

- le **contenu de la vue** est décalé vers le bas pour ne jamais passer sous la barre ;
- si l'en-tête de Home Assistant est masqué (kiosk-mode…), la barre se place tout en haut de l'écran ;
- les **sous-menus** (appui long) s'ouvrent **vers le bas**, sous la barre ;
- le **mini lecteur** de musique se place sous la barre ;
- **Masquer en défilant** fait glisser la barre vers le haut.

Comme les autres positions, elle peut être choisie pour une seule vue (section *Réglages propres à cette vue*).

## Taille des icônes et du texte

![Les tailles Normale, Grande et Très grande](docs/images/tailles.png)

**Taille** (`size`) agrandit ensemble les icônes, les libellés, les pastilles et la hauteur de la barre (et la largeur du rail sur le côté) :

| Valeur | Icônes | Libellés |
|---|---|---|
| **Normale** (`normal`) | 24 px | 10 px |
| **Grande** (`large`) | 29 px | 12 px |
| **Très grande** (`xlarge`) | 34 px | 14 px |

Pour des valeurs précises (YAML) : `icon_size: 30` et `label_size: 13` (en pixels) ; la barre grandit pour les contenir. La taille peut aussi être propre à une vue (par exemple plus grande sur une tablette murale).

## Largeur et centrage

![Largeur Normale, Ajustée aux boutons et fixe (700 px)](docs/images/largeur.png)

- **Centrage** : sur ordinateur, la barre se centre sur la **zone de la vue**, à droite de la barre latérale de Home Assistant (et suit son ouverture ou sa fermeture). Sans barre latérale (kiosk-mode, mobile), c'est le centre de l'écran.
- **Largeur sur ordinateur** (`bar_width`), en bas ou en haut :
  - **Normale** (`normal`, par défaut, en haut de l'image) : au moins 520 px, les onglets gardent leur largeur et sont **centrés** dans la barre ;
  - **Ajustée aux boutons** (`auto`, au milieu) : la barre épouse exactement ses onglets, sans espace vide ;
  - **une largeur en pixels** (`bar_width: 700`, en bas ; à taper dans le champ) : la barre a cette largeur et les onglets se la partagent.
- Sur mobile, la barre garde toute la largeur de l'écran ; sur le côté (`left` / `right`), elle garde sa largeur de rail.

## Masquer la barre selon une condition

L'onglet **Visibilité** de la carte (ou `visibility:` en YAML) fonctionne : quand la condition n'est pas remplie, Home Assistant masque la carte **et la barre disparaît de cette vue** ; elle revient dès que la condition est de nouveau remplie, sans recharger la page. Toutes les conditions de Home Assistant marchent : état d'une entité, valeur numérique, utilisateur, taille d'écran, et / ou / non.

```yaml
# ne pas afficher le menu quand l'alarme est armée
type: custom:holm-navbar-card
visibility:
  - condition: state
    entity: alarm_control_panel.alarme
    state: disarmed
```

La condition vaut pour la vue où se trouve la carte : mettez-la sur la carte de chaque vue concernée (carte maître comprise).

## Options générales

| Option | Valeurs | Par défaut |
|---|---|---|
| `navbar_id` | identifiant de la barre : sur la carte maître, pour la partager ; sur une autre carte, pour reprendre cette barre | — |
| `theme` | Apparence : `auto` (suit le mode clair / sombre), `dark`, `light`, `theme` (couleurs de votre thème) | `auto` |
| `labels` | `active` (onglet actif), `all`, `none` | `active` |
| `mobile_style` | `docked` (collée en bas), `floating`, `top` (dockée en haut) | `docked` |
| `desktop_position` | `bottom`, `top`, `left`, `right`, `hidden` | `bottom` |
| `size` | `normal`, `large`, `xlarge` : taille des icônes, libellés et de la barre | `normal` |
| `bar_width` | Largeur sur ordinateur : `normal` (520 px min., onglets centrés), `auto` (ajustée aux boutons) ou un nombre en px | `normal` |
| `icon_size` / `label_size` | (YAML) taille précise des icônes / libellés, en px | selon `size` |
| `auto_hide` | masquer la barre en faisant défiler | `false` |
| `haptic` | vibration au toucher (application mobile) | `true` |
| `accent` | couleur principale | `#26c6da` |
| `label_lines` | lignes des libellés : `1`, `2`, `3`, `0` (illimité) | `2` |
| `tab_toggle` | refermer le panneau en touchant de nouveau son onglet | `true` |
| `close_outside` | refermer le panneau en touchant à côté | `true` |
| `active_mode` | onglet mis en avant : `auto` (panneau ouvert, sinon la vue), `panel`, `view` | `auto` |
| `language` | `auto` (langue de HA), `fr`, `en`, `de`, `es`, `it`, `nl`, `pt`, `pl` | `auto` |
| `music_entity` | lecteur du mini lecteur | — |
| `music_show` | `active`, `always` | `active` |
| `music_artwork` | `square`, `vinyl` | `square` |
| `music_players` | liste de lecteurs surveillés | tous |

Par onglet ou par tuile : `id` (identifiant pour l'[ouvrir depuis une carte](#ouvrir-un-menu-depuis-une-carte)), `popup` (tuiles du sous-menu, imbricables), `cards` (liste de cartes Lovelace), `cards_position` (`top` ou `bottom`), `panel_width` (`narrow`, `normal`, `large`, `xlarge`, `full`), `cards_columns` (`1` à `3`), `cards_size` (largeur de chaque carte : `{ span: 2 }` ou `{ span: full }`).

---

## Exemple YAML complet

```yaml
type: custom:holm-navbar-card
labels: active
mobile_style: docked
desktop_position: bottom
music_entity: media_player.salon
music_show: active
routes:
  - label: Accueil
    icon: mdi:home
    url: /lovelace/accueil
    color: "#26c6da"
    music: true
  - label: Lumières
    icon: mdi:lightbulb-group
    url: /lovelace/lumieres
    color: "#ffca28"
    badge:
      entities: [light.salon, light.cuisine, light.bureau]
  - label: Divers
    icon: mdi:dots-horizontal
    color: "#ab47bc"
    popup:
      - label: Garage
        icon: mdi:garage
        entity: cover.garage
        tap_action: { action: toggle }
      - label: Bonne nuit
        icon: mdi:weather-night
        tap_action:
          action: perform-action
          perform_action: script.bonne_nuit
      - label: Météo
        icon: mdi:weather-partly-cloudy
        url: /lovelace/meteo
  - label: Climat
    icon: mdi:sun-snowflake-variant
    url: /lovelace/chauffage
    color: "#ff7043"
    popup:
      - label: Chauffages électriques
        icon: mdi:radiator
        url: /lovelace/chauffages-electriques   # toucher : la vue ; appui long : le sous-menu
        cards:
          - type: thermostat
            entity: climate.sejour
        popup:
          - label: Séjour
            icon: mdi:sofa
            entity: climate.sejour
            tap_action: { action: more-info }
          - label: Chambre
            icon: mdi:bed
            entity: climate.chambre
            tap_action: { action: more-info }
  - label: Admin
    icon: mdi:tools
    url: /lovelace/maintenance
    users: [olivier]
```

---

## FAQ / dépannage

| Problème | Solution |
|---|---|
| La barre n'apparaît pas sur une vue | Ajoutez la carte `custom:holm-navbar-card` dans cette vue (sans réglage). La carte maître doit être dans **le même dashboard**, ou utilisez un [identifiant de barre](#plusieurs-tableaux-de-bord). |
| « Aucune barre avec l'identifiant… » | Vérifiez l'identifiant sur la carte maître (majuscules comprises) et que son tableau de bord est géré depuis l'interface. |
| La barre cache le bas (ou le haut) de la page | La carte ajoute automatiquement une marge à la vue ; rechargez la page si besoin. |
| La barre reste affichée malgré la visibilité de la carte | Mettez la condition sur la carte **de cette vue** (la barre suit la carte de la vue affichée), puis Ctrl + F5. |
| Pas de note de musique / panneau vide avec un message | Installez **HOLM Music Card** et **Music Assistant**, puis rechargez la page (Ctrl + F5). |
| Un lecteur n'est pas pris en compte | Seuls les lecteurs de l'intégration **Music Assistant** sont surveillés ; vérifiez la liste *Lecteurs surveillés*. |
| L'éditeur d'une carte ne s'affiche pas | Attendez une seconde (il est préchargé à l'ouverture de l'éditeur) ou rechargez la page ; vous pouvez aussi passer par l'éditeur de code `{ }`. |
| La langue n'est pas la bonne | Option **Langue** de la carte maître (par défaut : la langue de votre profil Home Assistant). |
| Une carte Tile n'affiche que son nom et son icône dans un panneau (ni valeur ni fonctionnalités) | Corrigé en 1.10.1 ([#15](https://github.com/kaaribou/holm-navbar-card/issues/15)) : mettez à jour, puis Ctrl + F5. |
| Sur iPhone, le haut d'un panneau est caché sous l'encoche / la barre d'état | Corrigé en 1.11.0 ([#16](https://github.com/kaaribou/holm-navbar-card/issues/16)) : mettez à jour et réinitialisez le cache du frontend de l'application. |
| Le mini lecteur cache le bas d'un panneau | Corrigé en 1.11.0 ([#18](https://github.com/kaaribou/holm-navbar-card/issues/18)) : il s'efface pendant qu'un panneau est ouvert. |
| Le panneau se ferme quand je touche à côté par erreur | Désactivez **Refermer en touchant à côté** : le panneau se ferme alors avec son onglet. |
| Une carte avec `holm_navbar` n'ouvre rien | Vérifiez le chemin (identifiants ou libellés séparés par `/`) et que le menu visé a un sous-menu ou des cartes ; la console du navigateur affiche `HOLM Navbar : menu introuvable`. |
| La nouvelle version ne s'affiche pas | Videz le cache (Ctrl + F5, ou « Recharger les ressources » dans l'application mobile). |

---

## Un petit merci ?

La barre vous plaît ? Vous pouvez m'offrir une bière 🍺

[![Offrez-moi une bière](https://img.shields.io/badge/Offrez--moi_une_bi%C3%A8re-PayPal-0070ba?logo=paypal&logoColor=white)](https://paypal.me/kaaribou)

---

## Licence

Code sous licence **MIT** — © kaaribou. Voir le [CHANGELOG](CHANGELOG.md).

Fait partie de **HOLM — Home Orchestration & Living Management** : la gestion et l'orchestration intelligente de la maison.

Les autres projets : [Volets HOLM](https://github.com/kaaribou/volets-holm) · [Climat HOLM](https://github.com/kaaribou/climat-holm) · [Carburant HOLM](https://github.com/kaaribou/carburant-holm) · [Commandes à la maison HOLM](https://github.com/kaaribou/commandes-holm) · [HOLM Climate Card](https://github.com/kaaribou/climate-card-holm) · [HOLM Music Card](https://github.com/kaaribou/holm-music-card) · [HOLM Sentinel Card](https://github.com/kaaribou/holm-sentinel-card) · [HOLM Security Card](https://github.com/kaaribou/holm-security-card) · [HOLM Recordings Card](https://github.com/kaaribou/holm-recordings-card) · [HOLM Covers Card](https://github.com/kaaribou/holm-covers-card) · [HOLM Power Flow Card](https://github.com/kaaribou/holm-power-flow-card) · [HOLM Energy Cards](https://github.com/kaaribou/holm-energy-cards) · [HOLM Radiator Card](https://github.com/kaaribou/holm-radiator-card) · [HOLM Floor Card](https://github.com/kaaribou/holm-floor-card) · [HOLM Smoke Card](https://github.com/kaaribou/holm-smoke-card) · [HOLM BG Card](https://github.com/kaaribou/holm-bg-card).
