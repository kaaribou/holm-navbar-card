/* HOLM Navbar Card
 * Barre de navigation flottante « verre liquide » pour tout le dashboard.
 * - Dock en verre dépoli, bulle active qui glisse d'un onglet à l'autre,
 *   icônes colorées, petit rebond au toucher, retour haptique.
 * - Sous-menus en panneau de tuiles ; tuiles « action » liées à une entité
 *   (état en direct : Garage · Ouvert, Alarme · Armée…).
 * - Sous-menus imbriqués (appui long sur une tuile) et cartes Lovelace dans le panneau.
 * - Pastilles dynamiques (nombre d'entités allumées/ouvertes, valeur).
 * - Config commune : une seule carte « maître » (avec routes) ; les autres
 *   vues posent simplement `type: custom:holm-navbar-card` et la réutilisent.
 * - Barre unique posée sur la page : pas de clignotement en changeant de vue.
 * - Interface en 8 langues (fr, en, de, es, it, nl, pt, pl).
 */
(() => {
  const VERSION = "1.11.3";
  const ACTIVE_STATES = ["on", "open", "opening", "unlocked", "playing", "home", "heat", "cool", "heat_cool", "armed_away", "armed_home", "armed_night", "triggered", "detected", "cleaning"];
  const DEFAULTS = { theme: "auto", labels: "active", desktop_position: "bottom", mobile_style: "docked", auto_hide: false, haptic: true, accent: "#26c6da", label_lines: 2, size: "normal", tab_toggle: true, close_outside: true, active_mode: "auto" };
  // taille de la barre (#9) : icônes, libellés, pastilles et hauteur grandissent ensemble
  const SIZE_SCALE = { normal: 1, large: 1.2, xlarge: 1.4 };
  const MAX_DEPTH = 3; // panneaux imbriqués : onglet → sous-menu → sous-sous-menu
  const store = (window.__holmNavbar = window.__holmNavbar || { cfg: {}, bar: null, owner: null });
  // #10 : la carte de la vue affichée est masquée par une condition de visibilité de Home Assistant
  const isNavCfg = (c) => !!c && (c.type === "custom:holm-navbar-card" || (c.type === "conditional" && isNavCfg(c.card)));
  // conteneurs de la carte dans la vue affichée (la carte masquée dès l'ouverture de la vue n'est jamais créée : on cherche donc
  // aussi les conteneurs par leur configuration), recherchés une fois par vue
  const viewHosts = () => {
    const key = location.pathname;
    if (store.vhKey === key && (store.vh || []).every((h) => h.isConnected)) return store.vh;
    const out = [];
    try {
      const ha = document.querySelector("home-assistant");
      const main = ha && ha.shadowRoot.querySelector("home-assistant-main");
      const ppr = main && main.shadowRoot.querySelector("partial-panel-resolver");
      const panel = ppr && ppr.querySelector("ha-panel-lovelace");
      const root = panel && panel.shadowRoot.querySelector("hui-root");
      const view = root && root.shadowRoot.querySelector("#view");
      const walk = (n, d) => {
        if (!n || d > 30) return;
        if (n.tagName === "HUI-CARD" && isNavCfg(n.config)) { out.push(n); return; }
        if (n.shadowRoot) for (const c of n.shadowRoot.children) walk(c, d + 1);
        for (const c of n.children) walk(c, d + 1);
      };
      walk(view, 0);
    } catch (e) { /* structure de Home Assistant inattendue */ }
    store.vhKey = key; store.vh = out;
    return out;
  };
  const isHidden = (h) => h.isConnected && (h.hasAttribute("hidden") || h.style.display === "none");
  const hiddenByHA = () => {
    const hs = [...viewHosts(), ...(store.hosts || []).filter((h) => h.isConnected)];
    return hs.length > 0 && hs.every(isHidden);
  };

  // ------------------------------------------------------------------
  //  Traductions (fr, en, de, es, it, nl, pt, pl)
  // ------------------------------------------------------------------
  const I18N = {
    fr: {
      f_tab_toggle: "Refermer en touchant de nouveau l'onglet", f_close_outside: "Refermer en touchant à côté", f_active_mode: "Onglet mis en avant", o_am_auto: "Panneau ouvert, sinon la vue", o_am_panel: "Panneau ouvert seulement", o_am_view: "Vue affichée seulement", f_id: "Identifiant (pour l'ouvrir depuis une carte)", f_hide_tile: "Masquer la tuile (sous-menu ouvrable par l'action holm_navbar)", hidden_tile: "masquée",
      f_panel_width: "Largeur du panneau", f_cards_columns: "Cartes par ligne", f_span: "Largeur de la carte", o_pw_auto: "Automatique", o_pw_narrow: "Étroit", o_pw_normal: "Normal", o_pw_large: "Large", o_pw_xlarge: "Très large", o_pw_full: "Toute la largeur de l'écran", o_cols: (n) => `${n} par ligne`, o_span: (n) => `${n} colonne${n > 1 ? "s" : ""}`, o_span_full: "Toute la ligne", size_hint: "Taille : largeur du panneau, nombre de cartes par ligne, et largeur de chaque carte.",
      playing: "En cours de lecture", no_playing: "Aucune lecture en cours",
      need_music: "Le lecteur <b>HOLM Music Card</b> est nécessaire pour afficher les lecteurs ici. Installe-le depuis HACS (kaaribou/holm-music-card).",
      start_music: "Lance une musique depuis Music Assistant, elle apparaîtra ici.",
      back: "Retour", preview_title: "Barre de navigation HOLM", master: "carte maître", common: "config commune", no_tabs: "aucun onglet",
      edit_master: "Clique sur cette carte (crayon) pour modifier les onglets de toutes les vues.",
      edit_common: "Cette vue réutilise la barre définie sur la carte maître (celle qui contient les onglets).",
      f_navbar_id: "Identifiant de la barre", f_navbar_ref: "Barre à reprendre", f_navbar_mode: "Rôle de cette carte", o_master: "Barre maître : les onglets sont définis ici", o_reuse: (id, d) => `Reprendre la barre « ${id} » (tableau ${d})`, id_dup: (id, d) => `L'identifiant « ${id} » est déjà celui de la barre du tableau de bord « ${d} ». Pour reprendre cette barre ici, choisissez-la dans « Rôle de cette carte » plutôt que de recréer des onglets.`, note_mode: "Une seule carte maître suffit : dans les autres vues et tableaux de bord, choisissez « Reprendre… ».", f_override: "Réglages propres à cette vue",
      o_this_dash: "Reprendre la barre de ce tableau de bord", id_master: "Donnez un identifiant (ex. <b>principale</b>) pour réutiliser cette barre dans <b>d'autres tableaux de bord</b> : il suffira d'y poser une carte HOLM Navbar qui reprend cet identifiant.",
      id_child: "Cette carte reprend une barre existante : ses onglets se modifient sur la <b>carte maître</b>.",
      sec_override: "Réglages propres à cette vue (facultatif)", note_override: "Laissez « Comme la carte maître » pour hériter du réglage.", o_inherit: "Comme la carte maître", o_yes: "Oui", o_no: "Non",
      id_missing: (id) => `Aucune barre avec l'identifiant « ${id} » trouvée pour l'instant.`,
      preview_note: "La barre s'affiche en bas de l'écran.",
      card_desc: "Barre de navigation flottante en verre, animée, commune à toutes les vues.", home: "Accueil", lights: "Lumières",
      f_music_entity: "Mini lecteur Music Assistant (au-dessus de la barre)", f_music_show: "Afficher le mini lecteur", f_music_artwork: "Style de pochette dans le lecteur",
      f_labels: "Libellés", f_desktop_position: "Position sur ordinateur", f_mobile_style: "Sur mobile", f_auto_hide: "Masquer en défilant", f_haptic: "Vibration", f_accent: "Couleur principale", f_theme: "Apparence", o_tauto: "Automatique (mode clair / sombre)", o_tdark: "Sombre", o_tlight: "Clair", o_ttheme: "Couleurs de mon thème",
      f_label: "Libellé", f_icon: "Icône", f_url: "Vue à ouvrir", f_color_pick: "Couleur", f_color: "Couleur (#hex ou nom)", f_image: "Image (remplace l'icône)", f_entity: "Entité (état affiché sur la tuile)",
      f_action: "Au toucher", f_perform_action: "Action (ex. script.bonne_nuit)", f_badge_entities: "Pastille : compter les entités actives", f_users: "Visible seulement pour (nom d'utilisateur)",
      f_music: "Note de musique si lecture en cours + lecteurs à l'appui long", f_music_players: "Lecteurs surveillés (vide = tous ceux de Music Assistant)",
      f_label_lines: "Lignes des libellés", f_language: "Langue", f_cards_position: "Position des cartes",
      f_size: "Taille", o_s1: "Normale", o_s2: "Grande", o_s3: "Très grande", o_pos_top: "En haut", o_docked_top: "Dockée en haut", f_bar_width: "Largeur sur ordinateur", o_bw_normal: "Normale (520 px min., icônes centrées)", o_bw_auto: "Ajustée aux boutons",
      o_active: "Onglet actif", o_all: "Tous", o_none: "Aucun", o_docked: "Dockée en bas", o_floating: "Flottante", o_bottom: "En bas", o_left: "À gauche", o_right: "À droite", o_hidden: "Masquée",
      o_only_playing: "Seulement pendant la lecture", o_always: "Toujours", o_cover: "Pochette", o_vinyl: "Vinyle",
      o_lines1: "1 ligne", o_lines2: "2 lignes", o_lines3: "3 lignes", o_lines0: "Illimité", o_auto: "Automatique (langue de Home Assistant)", o_top: "Au-dessus des tuiles", o_below: "Sous les tuiles",
      a_navigate: "Aller à une vue", a_toggle: "Basculer l'entité", a_more_info: "Fiche de l'entité", a_perform: "Lancer une action",
      sec_music: "Mini lecteur de musique", sec_tabs: "Onglets de la barre",
      warn_music: "⚠️ Les fonctions musique (mini lecteur, note de musique, lecteurs à l'appui long) nécessitent la carte <b>HOLM Music Card</b> et l'intégration <b>Music Assistant</b>. Installe <a href='https://github.com/kaaribou/holm-music-card' target='_blank' rel='noopener'>holm-music-card</a> depuis HACS puis recharge la page.",
      note_common: "Cette carte réutilise la <b>barre commune</b> définie sur la carte maître (celle qui contient les onglets). Pour modifier les onglets, édite la carte maître.",
      tip_tabs: "Un onglet avec une <b>vue</b> y mène au toucher ; son <b>sous-menu</b> s'ouvre à l'appui long. Un onglet <b>sans vue</b> ouvre directement son sous-menu. Les tuiles d'un sous-menu peuvent elles aussi avoir un sous-menu et des cartes.",
      up: "Monter", down: "Descendre", del: "Supprimer", add_sub: "Ajouter au sous-menu", add_tab: "Ajouter un onglet",
      sub_title: "Sous-menu", sub_hold_tab: "S'ouvre à l'appui long sur l'onglet.", sub_tap_tab: "S'ouvre au toucher (onglet sans vue).",
      sub_hold_tile: "S'ouvre à l'appui long sur la tuile.", sub_tap_tile: "S'ouvre au toucher (tuile sans vue ni action).",
      tab_n: (n) => `Onglet ${n}`, item_n: (n) => `Élément ${n}`, n_sub: (n) => `${n} sous-menu${n > 1 ? "s" : ""}`, n_cards: (n) => `${n} carte${n > 1 ? "s" : ""}`,
      exp_tile: "Action / entité (tuile dynamique)", exp_tab: "Pastille, image, visibilité",
      cards_title: "Cartes", cards_hint: "Cartes Lovelace affichées dans le panneau (thermostat, caméra, graphique…).",
      add_card: "Ajouter une carte", pick_card: "Choisis le type de carte :", cancel: "Annuler", code_editor: "Éditeur de code", visual_editor: "Éditeur visuel",
      pk_search: "Rechercher une carte…", pk_ha: "Cartes Home Assistant", pk_custom: "Cartes personnalisées", pk_previews: "Afficher les aperçus (plus lent)", pk_none: "Aucune carte trouvée",
      loading: "Chargement de l'éditeur de cartes…",
    },
    en: {
      f_tab_toggle: "Close by tapping the tab again", f_close_outside: "Close by tapping outside", f_active_mode: "Highlighted tab", o_am_auto: "Open panel, otherwise the view", o_am_panel: "Open panel only", o_am_view: "Current view only", f_id: "ID (to open it from a card)", f_hide_tile: "Hide the tile (submenu still opens with the holm_navbar action)", hidden_tile: "hidden",
      f_panel_width: "Panel width", f_cards_columns: "Cards per row", f_span: "Card width", o_pw_auto: "Automatic", o_pw_narrow: "Narrow", o_pw_normal: "Normal", o_pw_large: "Wide", o_pw_xlarge: "Extra wide", o_pw_full: "Full screen width", o_cols: (n) => `${n} per row`, o_span: (n) => `${n} column${n > 1 ? "s" : ""}`, o_span_full: "Whole row", size_hint: "Size: panel width, number of cards per row and width of each card.",
      playing: "Now playing", no_playing: "Nothing playing",
      need_music: "The <b>HOLM Music Card</b> player is needed to show players here. Install it from HACS (kaaribou/holm-music-card).",
      start_music: "Start some music from Music Assistant and it will appear here.",
      back: "Back", preview_title: "HOLM navigation bar", master: "main card", common: "shared config", no_tabs: "no tabs",
      edit_master: "Click this card (pencil) to edit the tabs of every view.",
      edit_common: "This view reuses the bar defined on the main card (the one holding the tabs).",
      f_navbar_id: "Bar ID", f_navbar_ref: "Bar to reuse", f_navbar_mode: "Role of this card", o_master: "Main bar: tabs are defined here", o_reuse: (id, d) => `Reuse the bar “${id}” (dashboard ${d})`, id_dup: (id, d) => `The ID “${id}” already belongs to the bar of dashboard “${d}”. To reuse that bar here, pick it in “Role of this card” instead of creating tabs again.`, note_mode: "One main card is enough: in other views and dashboards, choose “Reuse…”.", f_override: "Settings for this view",
      o_this_dash: "Reuse the bar of this dashboard", id_master: "Give an ID (e.g. <b>main</b>) to reuse this bar in <b>other dashboards</b>: just add a HOLM Navbar card there that refers to this ID.",
      id_child: "This card reuses an existing bar: its tabs are edited on the <b>main card</b>.",
      sec_override: "Settings for this view (optional)", note_override: "Leave “Same as main card” to inherit the setting.", o_inherit: "Same as main card", o_yes: "Yes", o_no: "No",
      id_missing: (id) => `No bar with the ID “${id}” found yet.`,
      preview_note: "The bar is shown at the bottom of the screen.",
      card_desc: "Floating, animated glass navigation bar shared by every view.", home: "Home", lights: "Lights",
      f_music_entity: "Music Assistant mini player (above the bar)", f_music_show: "Show the mini player", f_music_artwork: "Artwork style in the player",
      f_labels: "Labels", f_desktop_position: "Position on desktop", f_mobile_style: "On mobile", f_auto_hide: "Hide on scroll", f_haptic: "Vibration", f_accent: "Main colour", f_theme: "Appearance", o_tauto: "Automatic (light / dark mode)", o_tdark: "Dark", o_tlight: "Light", o_ttheme: "My theme colours",
      f_label: "Label", f_icon: "Icon", f_url: "View to open", f_color_pick: "Colour", f_color: "Colour (#hex or name)", f_image: "Image (replaces the icon)", f_entity: "Entity (state shown on the tile)",
      f_action: "On tap", f_perform_action: "Action (e.g. script.good_night)", f_badge_entities: "Badge: count active entities", f_users: "Only visible to (user name)",
      f_music: "Music note while playing + players on long press", f_music_players: "Watched players (empty = all Music Assistant players)",
      f_label_lines: "Label lines", f_language: "Language", f_cards_position: "Cards position",
      f_size: "Size", o_s1: "Normal", o_s2: "Large", o_s3: "Extra large", o_pos_top: "Top", o_docked_top: "Docked at the top", f_bar_width: "Width on desktop", o_bw_normal: "Normal (520 px min., centred icons)", o_bw_auto: "Fit to the buttons",
      o_active: "Active tab", o_all: "All", o_none: "None", o_docked: "Docked at the bottom", o_floating: "Floating", o_bottom: "Bottom", o_left: "Left", o_right: "Right", o_hidden: "Hidden",
      o_only_playing: "Only while playing", o_always: "Always", o_cover: "Cover", o_vinyl: "Vinyl",
      o_lines1: "1 line", o_lines2: "2 lines", o_lines3: "3 lines", o_lines0: "Unlimited", o_auto: "Automatic (Home Assistant language)", o_top: "Above the tiles", o_below: "Below the tiles",
      a_navigate: "Go to a view", a_toggle: "Toggle the entity", a_more_info: "Entity details", a_perform: "Run an action",
      sec_music: "Music mini player", sec_tabs: "Bar tabs",
      warn_music: "⚠️ Music features (mini player, music note, players on long press) need the <b>HOLM Music Card</b> and the <b>Music Assistant</b> integration. Install <a href='https://github.com/kaaribou/holm-music-card' target='_blank' rel='noopener'>holm-music-card</a> from HACS, then reload the page.",
      note_common: "This card reuses the <b>shared bar</b> defined on the main card (the one holding the tabs). To change the tabs, edit the main card.",
      tip_tabs: "A tab with a <b>view</b> opens it on tap; its <b>submenu</b> opens on long press. A tab <b>without a view</b> opens its submenu directly. Submenu tiles can have their own submenu and cards too.",
      up: "Move up", down: "Move down", del: "Delete", add_sub: "Add to submenu", add_tab: "Add a tab",
      sub_title: "Submenu", sub_hold_tab: "Opens on long press on the tab.", sub_tap_tab: "Opens on tap (tab without a view).",
      sub_hold_tile: "Opens on long press on the tile.", sub_tap_tile: "Opens on tap (tile without a view or action).",
      tab_n: (n) => `Tab ${n}`, item_n: (n) => `Item ${n}`, n_sub: (n) => `${n} submenu item${n > 1 ? "s" : ""}`, n_cards: (n) => `${n} card${n > 1 ? "s" : ""}`,
      exp_tile: "Action / entity (live tile)", exp_tab: "Badge, image, visibility",
      cards_title: "Cards", cards_hint: "Lovelace cards shown in the panel (thermostat, camera, graph…).",
      add_card: "Add a card", pick_card: "Pick a card type:", cancel: "Cancel", code_editor: "Code editor", visual_editor: "Visual editor",
      pk_search: "Search a card…", pk_ha: "Home Assistant cards", pk_custom: "Custom cards", pk_previews: "Show previews (slower)", pk_none: "No card found",
      loading: "Loading the card editor…",
    },
    de: {
      f_tab_toggle: "Durch erneutes Tippen auf den Tab schließen", f_close_outside: "Durch Tippen daneben schließen", f_active_mode: "Hervorgehobener Tab", o_am_auto: "Offenes Panel, sonst die Ansicht", o_am_panel: "Nur offenes Panel", o_am_view: "Nur aktuelle Ansicht", f_id: "Kennung (zum Öffnen aus einer Karte)", f_hide_tile: "Kachel ausblenden (Untermenü weiter über die Aktion holm_navbar öffnen)", hidden_tile: "ausgeblendet",
      f_navbar_id: "Kennung der Leiste", f_navbar_ref: "Zu übernehmende Leiste", f_navbar_mode: "Rolle dieser Karte", o_master: "Hauptleiste: die Reiter werden hier festgelegt",
      o_reuse: (id, d) => `Leiste „${id}“ übernehmen (Dashboard ${d})`, id_dup: (id, d) => `Die Kennung „${id}“ gehört bereits zur Leiste des Dashboards „${d}“. Um diese Leiste hier zu übernehmen, wählen Sie sie unter „Rolle dieser Karte“, statt die Reiter neu anzulegen.`,
      note_mode: "Eine Hauptkarte genügt: Wählen Sie in den anderen Ansichten und Dashboards „Übernehmen…“.", f_override: "Einstellungen dieser Ansicht", o_this_dash: "Leiste dieses Dashboards übernehmen",
      id_master: "Geben Sie eine Kennung an (z. B. <b>haupt</b>), um diese Leiste in <b>anderen Dashboards</b> zu verwenden: Dort genügt eine HOLM-Navbar-Karte mit dieser Kennung.",
      id_child: "Diese Karte übernimmt eine bestehende Leiste: Ihre Reiter werden auf der <b>Hauptkarte</b> bearbeitet.", sec_override: "Einstellungen dieser Ansicht (optional)",
      note_override: "Lassen Sie „Wie die Hauptkarte“, um die Einstellung zu übernehmen.", o_inherit: "Wie die Hauptkarte", o_yes: "Ja", o_no: "Nein",
      id_missing: (id) => `Noch keine Leiste mit der Kennung „${id}“ gefunden.`,
      f_panel_width: "Panelbreite", f_cards_columns: "Karten pro Zeile", f_span: "Kartenbreite", o_pw_auto: "Automatisch", o_pw_narrow: "Schmal", o_pw_normal: "Normal", o_pw_large: "Breit", o_pw_xlarge: "Sehr breit", o_pw_full: "Volle Bildschirmbreite", o_cols: (n) => `${n} pro Zeile`, o_span: (n) => `${n} Spalte${n > 1 ? "n" : ""}`, o_span_full: "Ganze Zeile", size_hint: "Größe: Panelbreite, Anzahl der Karten pro Zeile und Breite jeder Karte.",
      playing: "Läuft gerade", no_playing: "Keine Wiedergabe",
      need_music: "Die Karte <b>HOLM Music Card</b> wird benötigt, um die Player hier anzuzeigen. Installiere sie über HACS (kaaribou/holm-music-card).",
      start_music: "Starte Musik in Music Assistant, sie erscheint dann hier.",
      back: "Zurück", preview_title: "HOLM-Navigationsleiste", master: "Hauptkarte", common: "gemeinsame Konfiguration", no_tabs: "keine Tabs",
      edit_master: "Klicke auf diese Karte (Stift), um die Tabs aller Ansichten zu bearbeiten.",
      edit_common: "Diese Ansicht verwendet die Leiste der Hauptkarte (die mit den Tabs).",
      preview_note: "Die Leiste wird unten am Bildschirm angezeigt.",
      card_desc: "Schwebende, animierte Glas-Navigationsleiste für alle Ansichten.", home: "Start", lights: "Licht",
      f_music_entity: "Music-Assistant-Miniplayer (über der Leiste)", f_music_show: "Miniplayer anzeigen", f_music_artwork: "Cover-Stil im Player",
      f_labels: "Beschriftungen", f_desktop_position: "Position am Computer", f_mobile_style: "Auf dem Handy", f_auto_hide: "Beim Scrollen ausblenden", f_haptic: "Vibration", f_accent: "Hauptfarbe", f_theme: "Darstellung", o_tauto: "Automatisch (hell / dunkel)", o_tdark: "Dunkel", o_tlight: "Hell", o_ttheme: "Farben meines Themas",
      f_label: "Beschriftung", f_icon: "Symbol", f_url: "Zu öffnende Ansicht", f_color_pick: "Farbe", f_color: "Farbe (#hex oder Name)", f_image: "Bild (ersetzt das Symbol)", f_entity: "Entität (Zustand auf der Kachel)",
      f_action: "Beim Tippen", f_perform_action: "Aktion (z. B. script.gute_nacht)", f_badge_entities: "Plakette: aktive Entitäten zählen", f_users: "Nur sichtbar für (Benutzername)",
      f_music: "Musiknote bei Wiedergabe + Player bei langem Drücken", f_music_players: "Überwachte Player (leer = alle von Music Assistant)",
      f_label_lines: "Zeilen der Beschriftung", f_language: "Sprache", f_cards_position: "Position der Karten",
      f_size: "Größe", o_s1: "Normal", o_s2: "Groß", o_s3: "Sehr groß", o_pos_top: "Oben", o_docked_top: "Oben angedockt", f_bar_width: "Breite am Computer", o_bw_normal: "Normal (mind. 520 px, Symbole zentriert)", o_bw_auto: "An die Schaltflächen angepasst",
      o_active: "Aktiver Tab", o_all: "Alle", o_none: "Keine", o_docked: "Unten angedockt", o_floating: "Schwebend", o_bottom: "Unten", o_left: "Links", o_right: "Rechts", o_hidden: "Ausgeblendet",
      o_only_playing: "Nur während der Wiedergabe", o_always: "Immer", o_cover: "Cover", o_vinyl: "Vinyl",
      o_lines1: "1 Zeile", o_lines2: "2 Zeilen", o_lines3: "3 Zeilen", o_lines0: "Unbegrenzt", o_auto: "Automatisch (Sprache von Home Assistant)", o_top: "Über den Kacheln", o_below: "Unter den Kacheln",
      a_navigate: "Ansicht öffnen", a_toggle: "Entität umschalten", a_more_info: "Entitätsdetails", a_perform: "Aktion ausführen",
      sec_music: "Musik-Miniplayer", sec_tabs: "Tabs der Leiste",
      warn_music: "⚠️ Die Musikfunktionen (Miniplayer, Musiknote, Player bei langem Drücken) benötigen die <b>HOLM Music Card</b> und die Integration <b>Music Assistant</b>. Installiere <a href='https://github.com/kaaribou/holm-music-card' target='_blank' rel='noopener'>holm-music-card</a> über HACS und lade die Seite neu.",
      note_common: "Diese Karte verwendet die <b>gemeinsame Leiste</b> der Hauptkarte (die mit den Tabs). Um die Tabs zu ändern, bearbeite die Hauptkarte.",
      tip_tabs: "Ein Tab mit einer <b>Ansicht</b> öffnet sie beim Tippen; sein <b>Untermenü</b> öffnet sich bei langem Drücken. Ein Tab <b>ohne Ansicht</b> öffnet direkt sein Untermenü. Auch Kacheln eines Untermenüs können ein Untermenü und Karten haben.",
      up: "Nach oben", down: "Nach unten", del: "Löschen", add_sub: "Zum Untermenü hinzufügen", add_tab: "Tab hinzufügen",
      sub_title: "Untermenü", sub_hold_tab: "Öffnet sich bei langem Drücken auf den Tab.", sub_tap_tab: "Öffnet sich beim Tippen (Tab ohne Ansicht).",
      sub_hold_tile: "Öffnet sich bei langem Drücken auf die Kachel.", sub_tap_tile: "Öffnet sich beim Tippen (Kachel ohne Ansicht oder Aktion).",
      tab_n: (n) => `Tab ${n}`, item_n: (n) => `Element ${n}`, n_sub: (n) => `${n} Untermenü-Element${n > 1 ? "e" : ""}`, n_cards: (n) => `${n} Karte${n > 1 ? "n" : ""}`,
      exp_tile: "Aktion / Entität (dynamische Kachel)", exp_tab: "Plakette, Bild, Sichtbarkeit",
      cards_title: "Karten", cards_hint: "Lovelace-Karten im Panel (Thermostat, Kamera, Diagramm…).",
      add_card: "Karte hinzufügen", pick_card: "Kartentyp wählen:", cancel: "Abbrechen", code_editor: "Code-Editor", visual_editor: "Visueller Editor",
      pk_search: "Karte suchen…", pk_ha: "Home-Assistant-Karten", pk_custom: "Benutzerdefinierte Karten", pk_previews: "Vorschauen anzeigen (langsamer)", pk_none: "Keine Karte gefunden",
      loading: "Karteneditor wird geladen…",
    },
    es: {
      f_tab_toggle: "Cerrar tocando de nuevo la pestaña", f_close_outside: "Cerrar tocando fuera", f_active_mode: "Pestaña resaltada", o_am_auto: "Panel abierto, si no la vista", o_am_panel: "Solo el panel abierto", o_am_view: "Solo la vista actual", f_id: "Identificador (para abrirlo desde una tarjeta)", f_hide_tile: "Ocultar el mosaico (submenú accesible con la acción holm_navbar)", hidden_tile: "oculto",
      f_navbar_id: "Identificador de la barra", f_navbar_ref: "Barra que reutilizar", f_navbar_mode: "Función de esta tarjeta", o_master: "Barra principal: las pestañas se definen aquí",
      o_reuse: (id, d) => `Reutilizar la barra «${id}» (panel ${d})`, id_dup: (id, d) => `El identificador «${id}» ya es el de la barra del panel «${d}». Para reutilizar esa barra aquí, elígela en «Función de esta tarjeta» en lugar de volver a crear pestañas.`,
      note_mode: "Basta con una tarjeta principal: en las demás vistas y paneles, elige «Reutilizar…».", f_override: "Ajustes propios de esta vista", o_this_dash: "Reutilizar la barra de este panel",
      id_master: "Indica un identificador (p. ej. <b>principal</b>) para reutilizar esta barra en <b>otros paneles</b>: bastará con añadir allí una tarjeta HOLM Navbar con este identificador.",
      id_child: "Esta tarjeta reutiliza una barra existente: sus pestañas se editan en la <b>tarjeta principal</b>.", sec_override: "Ajustes propios de esta vista (opcional)",
      note_override: "Deja «Como la tarjeta principal» para heredar el ajuste.", o_inherit: "Como la tarjeta principal", o_yes: "Sí", o_no: "No",
      id_missing: (id) => `Todavía no se ha encontrado ninguna barra con el identificador «${id}».`,
      f_panel_width: "Ancho del panel", f_cards_columns: "Tarjetas por fila", f_span: "Ancho de la tarjeta", o_pw_auto: "Automático", o_pw_narrow: "Estrecho", o_pw_normal: "Normal", o_pw_large: "Ancho", o_pw_xlarge: "Muy ancho", o_pw_full: "Todo el ancho de la pantalla", o_cols: (n) => `${n} por fila`, o_span: (n) => `${n} columna${n > 1 ? "s" : ""}`, o_span_full: "Toda la fila", size_hint: "Tamaño: ancho del panel, número de tarjetas por fila y ancho de cada tarjeta.",
      playing: "Reproduciendo ahora", no_playing: "Nada en reproducción",
      need_music: "Se necesita la tarjeta <b>HOLM Music Card</b> para mostrar los reproductores aquí. Instálala desde HACS (kaaribou/holm-music-card).",
      start_music: "Pon música desde Music Assistant y aparecerá aquí.",
      back: "Volver", preview_title: "Barra de navegación HOLM", master: "tarjeta principal", common: "configuración común", no_tabs: "sin pestañas",
      edit_master: "Haz clic en esta tarjeta (lápiz) para editar las pestañas de todas las vistas.",
      edit_common: "Esta vista reutiliza la barra definida en la tarjeta principal (la que contiene las pestañas).",
      preview_note: "La barra se muestra en la parte inferior de la pantalla.",
      card_desc: "Barra de navegación flotante de cristal, animada, común a todas las vistas.", home: "Inicio", lights: "Luces",
      f_music_entity: "Mini reproductor de Music Assistant (encima de la barra)", f_music_show: "Mostrar el mini reproductor", f_music_artwork: "Estilo de carátula en el reproductor",
      f_labels: "Etiquetas", f_desktop_position: "Posición en ordenador", f_mobile_style: "En el móvil", f_auto_hide: "Ocultar al desplazar", f_haptic: "Vibración", f_accent: "Color principal", f_theme: "Apariencia", o_tauto: "Automática (modo claro / oscuro)", o_tdark: "Oscura", o_tlight: "Clara", o_ttheme: "Colores de mi tema",
      f_label: "Etiqueta", f_icon: "Icono", f_url: "Vista que abrir", f_color_pick: "Color", f_color: "Color (#hex o nombre)", f_image: "Imagen (sustituye al icono)", f_entity: "Entidad (estado mostrado en el mosaico)",
      f_action: "Al tocar", f_perform_action: "Acción (p. ej. script.buenas_noches)", f_badge_entities: "Indicador: contar entidades activas", f_users: "Visible solo para (nombre de usuario)",
      f_music: "Nota musical si hay reproducción + reproductores con pulsación larga", f_music_players: "Reproductores vigilados (vacío = todos los de Music Assistant)",
      f_label_lines: "Líneas de las etiquetas", f_language: "Idioma", f_cards_position: "Posición de las tarjetas",
      f_size: "Tamaño", o_s1: "Normal", o_s2: "Grande", o_s3: "Muy grande", o_pos_top: "Arriba", o_docked_top: "Fija arriba", f_bar_width: "Ancho en ordenador", o_bw_normal: "Normal (mín. 520 px, iconos centrados)", o_bw_auto: "Ajustado a los botones",
      o_active: "Pestaña activa", o_all: "Todas", o_none: "Ninguna", o_docked: "Fija abajo", o_floating: "Flotante", o_bottom: "Abajo", o_left: "A la izquierda", o_right: "A la derecha", o_hidden: "Oculta",
      o_only_playing: "Solo durante la reproducción", o_always: "Siempre", o_cover: "Carátula", o_vinyl: "Vinilo",
      o_lines1: "1 línea", o_lines2: "2 líneas", o_lines3: "3 líneas", o_lines0: "Sin límite", o_auto: "Automático (idioma de Home Assistant)", o_top: "Encima de los mosaicos", o_below: "Debajo de los mosaicos",
      a_navigate: "Ir a una vista", a_toggle: "Alternar la entidad", a_more_info: "Ficha de la entidad", a_perform: "Ejecutar una acción",
      sec_music: "Mini reproductor de música", sec_tabs: "Pestañas de la barra",
      warn_music: "⚠️ Las funciones de música (mini reproductor, nota musical, reproductores con pulsación larga) necesitan la tarjeta <b>HOLM Music Card</b> y la integración <b>Music Assistant</b>. Instala <a href='https://github.com/kaaribou/holm-music-card' target='_blank' rel='noopener'>holm-music-card</a> desde HACS y recarga la página.",
      note_common: "Esta tarjeta reutiliza la <b>barra común</b> definida en la tarjeta principal (la que contiene las pestañas). Para cambiar las pestañas, edita la tarjeta principal.",
      tip_tabs: "Una pestaña con una <b>vista</b> la abre al tocar; su <b>submenú</b> se abre con una pulsación larga. Una pestaña <b>sin vista</b> abre directamente su submenú. Los mosaicos de un submenú también pueden tener su propio submenú y tarjetas.",
      up: "Subir", down: "Bajar", del: "Eliminar", add_sub: "Añadir al submenú", add_tab: "Añadir una pestaña",
      sub_title: "Submenú", sub_hold_tab: "Se abre con una pulsación larga en la pestaña.", sub_tap_tab: "Se abre al tocar (pestaña sin vista).",
      sub_hold_tile: "Se abre con una pulsación larga en el mosaico.", sub_tap_tile: "Se abre al tocar (mosaico sin vista ni acción).",
      tab_n: (n) => `Pestaña ${n}`, item_n: (n) => `Elemento ${n}`, n_sub: (n) => `${n} elemento${n > 1 ? "s" : ""} de submenú`, n_cards: (n) => `${n} tarjeta${n > 1 ? "s" : ""}`,
      exp_tile: "Acción / entidad (mosaico dinámico)", exp_tab: "Indicador, imagen, visibilidad",
      cards_title: "Tarjetas", cards_hint: "Tarjetas Lovelace mostradas en el panel (termostato, cámara, gráfico…).",
      add_card: "Añadir una tarjeta", pick_card: "Elige el tipo de tarjeta:", cancel: "Cancelar", code_editor: "Editor de código", visual_editor: "Editor visual",
      pk_search: "Buscar una tarjeta…", pk_ha: "Tarjetas de Home Assistant", pk_custom: "Tarjetas personalizadas", pk_previews: "Mostrar vistas previas (más lento)", pk_none: "Ninguna tarjeta encontrada",
      loading: "Cargando el editor de tarjetas…",
    },
    it: {
      f_tab_toggle: "Chiudi toccando di nuovo la scheda", f_close_outside: "Chiudi toccando fuori", f_active_mode: "Scheda evidenziata", o_am_auto: "Pannello aperto, altrimenti la vista", o_am_panel: "Solo il pannello aperto", o_am_view: "Solo la vista attuale", f_id: "Identificatore (per aprirlo da una scheda)", f_hide_tile: "Nascondi il riquadro (sottomenu apribile con l'azione holm_navbar)", hidden_tile: "nascosto",
      f_navbar_id: "Identificativo della barra", f_navbar_ref: "Barra da riutilizzare", f_navbar_mode: "Ruolo di questa scheda", o_master: "Barra principale: le schede sono definite qui",
      o_reuse: (id, d) => `Riutilizza la barra «${id}» (dashboard ${d})`, id_dup: (id, d) => `L'identificativo «${id}» appartiene già alla barra della dashboard «${d}». Per riutilizzare quella barra qui, sceglila in «Ruolo di questa scheda» invece di ricreare le schede.`,
      note_mode: "Basta una scheda principale: nelle altre viste e dashboard scegli «Riutilizza…».", f_override: "Impostazioni di questa vista", o_this_dash: "Riutilizza la barra di questa dashboard",
      id_master: "Indica un identificativo (es. <b>principale</b>) per riutilizzare questa barra in <b>altre dashboard</b>: basterà aggiungervi una scheda HOLM Navbar con questo identificativo.",
      id_child: "Questa scheda riutilizza una barra esistente: le sue schede si modificano sulla <b>scheda principale</b>.", sec_override: "Impostazioni di questa vista (facoltative)",
      note_override: "Lascia «Come la scheda principale» per ereditare l'impostazione.", o_inherit: "Come la scheda principale", o_yes: "Sì", o_no: "No",
      id_missing: (id) => `Nessuna barra con l'identificativo «${id}» trovata per ora.`,
      f_panel_width: "Larghezza del pannello", f_cards_columns: "Schede per riga", f_span: "Larghezza della scheda", o_pw_auto: "Automatica", o_pw_narrow: "Stretto", o_pw_normal: "Normale", o_pw_large: "Largo", o_pw_xlarge: "Molto largo", o_pw_full: "Tutta la larghezza dello schermo", o_cols: (n) => `${n} per riga`, o_span: (n) => `${n} colonn${n > 1 ? "e" : "a"}`, o_span_full: "Tutta la riga", size_hint: "Dimensioni: larghezza del pannello, numero di schede per riga e larghezza di ogni scheda.",
      playing: "In riproduzione", no_playing: "Nessuna riproduzione",
      need_music: "Serve la scheda <b>HOLM Music Card</b> per mostrare qui i lettori. Installala da HACS (kaaribou/holm-music-card).",
      start_music: "Avvia della musica da Music Assistant e comparirà qui.",
      back: "Indietro", preview_title: "Barra di navigazione HOLM", master: "scheda principale", common: "configurazione comune", no_tabs: "nessuna scheda",
      edit_master: "Fai clic su questa scheda (matita) per modificare le schede di tutte le viste.",
      edit_common: "Questa vista riutilizza la barra definita sulla scheda principale (quella con le schede).",
      preview_note: "La barra viene mostrata in fondo allo schermo.",
      card_desc: "Barra di navigazione fluttuante in vetro, animata, comune a tutte le viste.", home: "Home", lights: "Luci",
      f_music_entity: "Mini lettore Music Assistant (sopra la barra)", f_music_show: "Mostra il mini lettore", f_music_artwork: "Stile della copertina nel lettore",
      f_labels: "Etichette", f_desktop_position: "Posizione su computer", f_mobile_style: "Su smartphone", f_auto_hide: "Nascondi scorrendo", f_haptic: "Vibrazione", f_accent: "Colore principale", f_theme: "Aspetto", o_tauto: "Automatico (chiaro / scuro)", o_tdark: "Scuro", o_tlight: "Chiaro", o_ttheme: "Colori del mio tema",
      f_label: "Etichetta", f_icon: "Icona", f_url: "Vista da aprire", f_color_pick: "Colore", f_color: "Colore (#hex o nome)", f_image: "Immagine (sostituisce l'icona)", f_entity: "Entità (stato mostrato sul riquadro)",
      f_action: "Al tocco", f_perform_action: "Azione (es. script.buonanotte)", f_badge_entities: "Badge: conta le entità attive", f_users: "Visibile solo per (nome utente)",
      f_music: "Nota musicale durante la riproduzione + lettori con pressione lunga", f_music_players: "Lettori monitorati (vuoto = tutti quelli di Music Assistant)",
      f_label_lines: "Righe delle etichette", f_language: "Lingua", f_cards_position: "Posizione delle schede",
      f_size: "Dimensione", o_s1: "Normale", o_s2: "Grande", o_s3: "Molto grande", o_pos_top: "In alto", o_docked_top: "Ancorata in alto", f_bar_width: "Larghezza su computer", o_bw_normal: "Normale (min. 520 px, icone centrate)", o_bw_auto: "Adattata ai pulsanti",
      o_active: "Scheda attiva", o_all: "Tutte", o_none: "Nessuna", o_docked: "Ancorata in basso", o_floating: "Fluttuante", o_bottom: "In basso", o_left: "A sinistra", o_right: "A destra", o_hidden: "Nascosta",
      o_only_playing: "Solo durante la riproduzione", o_always: "Sempre", o_cover: "Copertina", o_vinyl: "Vinile",
      o_lines1: "1 riga", o_lines2: "2 righe", o_lines3: "3 righe", o_lines0: "Illimitate", o_auto: "Automatica (lingua di Home Assistant)", o_top: "Sopra i riquadri", o_below: "Sotto i riquadri",
      a_navigate: "Vai a una vista", a_toggle: "Commuta l'entità", a_more_info: "Dettagli dell'entità", a_perform: "Esegui un'azione",
      sec_music: "Mini lettore musicale", sec_tabs: "Schede della barra",
      warn_music: "⚠️ Le funzioni musicali (mini lettore, nota musicale, lettori con pressione lunga) richiedono la scheda <b>HOLM Music Card</b> e l'integrazione <b>Music Assistant</b>. Installa <a href='https://github.com/kaaribou/holm-music-card' target='_blank' rel='noopener'>holm-music-card</a> da HACS e ricarica la pagina.",
      note_common: "Questa scheda riutilizza la <b>barra comune</b> definita sulla scheda principale (quella con le schede). Per modificare le schede, modifica la scheda principale.",
      tip_tabs: "Una scheda con una <b>vista</b> la apre al tocco; il suo <b>sottomenu</b> si apre con una pressione lunga. Una scheda <b>senza vista</b> apre direttamente il sottomenu. Anche i riquadri di un sottomenu possono avere un sottomenu e delle schede.",
      up: "Su", down: "Giù", del: "Elimina", add_sub: "Aggiungi al sottomenu", add_tab: "Aggiungi una scheda",
      sub_title: "Sottomenu", sub_hold_tab: "Si apre con una pressione lunga sulla scheda.", sub_tap_tab: "Si apre al tocco (scheda senza vista).",
      sub_hold_tile: "Si apre con una pressione lunga sul riquadro.", sub_tap_tile: "Si apre al tocco (riquadro senza vista né azione).",
      tab_n: (n) => `Scheda ${n}`, item_n: (n) => `Elemento ${n}`, n_sub: (n) => `${n} element${n > 1 ? "i" : "o"} di sottomenu`, n_cards: (n) => `${n} sched${n > 1 ? "e" : "a"}`,
      exp_tile: "Azione / entità (riquadro dinamico)", exp_tab: "Badge, immagine, visibilità",
      cards_title: "Schede", cards_hint: "Schede Lovelace mostrate nel pannello (termostato, telecamera, grafico…).",
      add_card: "Aggiungi una scheda", pick_card: "Scegli il tipo di scheda:", cancel: "Annulla", code_editor: "Editor di codice", visual_editor: "Editor visivo",
      pk_search: "Cerca una scheda…", pk_ha: "Schede di Home Assistant", pk_custom: "Schede personalizzate", pk_previews: "Mostra anteprime (più lento)", pk_none: "Nessuna scheda trovata",
      loading: "Caricamento dell'editor delle schede…",
    },
    nl: {
      f_tab_toggle: "Sluiten door opnieuw op het tabblad te tikken", f_close_outside: "Sluiten door ernaast te tikken", f_active_mode: "Gemarkeerd tabblad", o_am_auto: "Open paneel, anders de weergave", o_am_panel: "Alleen open paneel", o_am_view: "Alleen huidige weergave", f_id: "ID (om het vanuit een kaart te openen)", f_hide_tile: "Tegel verbergen (submenu blijft te openen met de actie holm_navbar)", hidden_tile: "verborgen",
      f_navbar_id: "ID van de balk", f_navbar_ref: "Over te nemen balk", f_navbar_mode: "Rol van deze kaart", o_master: "Hoofdbalk: de tabbladen worden hier ingesteld",
      o_reuse: (id, d) => `Balk ‘${id}’ overnemen (dashboard ${d})`, id_dup: (id, d) => `De ID ‘${id}’ hoort al bij de balk van dashboard ‘${d}’. Kies die balk bij ‘Rol van deze kaart’ om hem hier over te nemen, in plaats van opnieuw tabbladen te maken.`,
      note_mode: "Eén hoofdkaart is genoeg: kies in de andere weergaven en dashboards ‘Overnemen…’.", f_override: "Instellingen van deze weergave", o_this_dash: "De balk van dit dashboard overnemen",
      id_master: "Geef een ID op (bv. <b>hoofd</b>) om deze balk in <b>andere dashboards</b> te gebruiken: zet daar gewoon een HOLM Navbar-kaart met deze ID.",
      id_child: "Deze kaart neemt een bestaande balk over: de tabbladen bewerk je op de <b>hoofdkaart</b>.", sec_override: "Instellingen van deze weergave (optioneel)",
      note_override: "Laat ‘Zoals de hoofdkaart’ staan om de instelling over te nemen.", o_inherit: "Zoals de hoofdkaart", o_yes: "Ja", o_no: "Nee",
      id_missing: (id) => `Nog geen balk met de ID ‘${id}’ gevonden.`,
      f_panel_width: "Breedte van het paneel", f_cards_columns: "Kaarten per rij", f_span: "Breedte van de kaart", o_pw_auto: "Automatisch", o_pw_narrow: "Smal", o_pw_normal: "Normaal", o_pw_large: "Breed", o_pw_xlarge: "Extra breed", o_pw_full: "Volledige schermbreedte", o_cols: (n) => `${n} per rij`, o_span: (n) => `${n} kolom${n > 1 ? "men" : ""}`, o_span_full: "Hele rij", size_hint: "Grootte: breedte van het paneel, aantal kaarten per rij en breedte van elke kaart.",
      playing: "Nu aan het spelen", no_playing: "Er speelt niets",
      need_music: "De kaart <b>HOLM Music Card</b> is nodig om hier spelers te tonen. Installeer hem via HACS (kaaribou/holm-music-card).",
      start_music: "Start muziek in Music Assistant, dan verschijnt die hier.",
      back: "Terug", preview_title: "HOLM-navigatiebalk", master: "hoofdkaart", common: "gedeelde configuratie", no_tabs: "geen tabbladen",
      edit_master: "Klik op deze kaart (potlood) om de tabbladen van alle weergaven te bewerken.",
      edit_common: "Deze weergave gebruikt de balk van de hoofdkaart (die met de tabbladen).",
      preview_note: "De balk verschijnt onderaan het scherm.",
      card_desc: "Zwevende, geanimeerde glazen navigatiebalk voor alle weergaven.", home: "Start", lights: "Lampen",
      f_music_entity: "Music Assistant-minispeler (boven de balk)", f_music_show: "Minispeler tonen", f_music_artwork: "Hoesstijl in de speler",
      f_labels: "Labels", f_desktop_position: "Positie op computer", f_mobile_style: "Op mobiel", f_auto_hide: "Verbergen bij scrollen", f_haptic: "Trilling", f_accent: "Hoofdkleur", f_theme: "Weergave", o_tauto: "Automatisch (licht / donker)", o_tdark: "Donker", o_tlight: "Licht", o_ttheme: "Kleuren van mijn thema",
      f_label: "Label", f_icon: "Pictogram", f_url: "Te openen weergave", f_color_pick: "Kleur", f_color: "Kleur (#hex of naam)", f_image: "Afbeelding (vervangt het pictogram)", f_entity: "Entiteit (status op de tegel)",
      f_action: "Bij tikken", f_perform_action: "Actie (bijv. script.welterusten)", f_badge_entities: "Badge: actieve entiteiten tellen", f_users: "Alleen zichtbaar voor (gebruikersnaam)",
      f_music: "Muzieknoot tijdens afspelen + spelers bij lang indrukken", f_music_players: "Gevolgde spelers (leeg = alle van Music Assistant)",
      f_label_lines: "Regels van de labels", f_language: "Taal", f_cards_position: "Positie van de kaarten",
      f_size: "Grootte", o_s1: "Normaal", o_s2: "Groot", o_s3: "Zeer groot", o_pos_top: "Bovenaan", o_docked_top: "Bovenaan vast", f_bar_width: "Breedte op computer", o_bw_normal: "Normaal (min. 520 px, pictogrammen gecentreerd)", o_bw_auto: "Passend bij de knoppen",
      o_active: "Actief tabblad", o_all: "Alle", o_none: "Geen", o_docked: "Onderaan vast", o_floating: "Zwevend", o_bottom: "Onderaan", o_left: "Links", o_right: "Rechts", o_hidden: "Verborgen",
      o_only_playing: "Alleen tijdens afspelen", o_always: "Altijd", o_cover: "Hoes", o_vinyl: "Vinyl",
      o_lines1: "1 regel", o_lines2: "2 regels", o_lines3: "3 regels", o_lines0: "Onbeperkt", o_auto: "Automatisch (taal van Home Assistant)", o_top: "Boven de tegels", o_below: "Onder de tegels",
      a_navigate: "Naar een weergave", a_toggle: "Entiteit omschakelen", a_more_info: "Details van de entiteit", a_perform: "Actie uitvoeren",
      sec_music: "Muziek-minispeler", sec_tabs: "Tabbladen van de balk",
      warn_music: "⚠️ De muziekfuncties (minispeler, muzieknoot, spelers bij lang indrukken) vereisen de <b>HOLM Music Card</b> en de integratie <b>Music Assistant</b>. Installeer <a href='https://github.com/kaaribou/holm-music-card' target='_blank' rel='noopener'>holm-music-card</a> via HACS en herlaad de pagina.",
      note_common: "Deze kaart gebruikt de <b>gedeelde balk</b> van de hoofdkaart (die met de tabbladen). Bewerk de hoofdkaart om de tabbladen te wijzigen.",
      tip_tabs: "Een tabblad met een <b>weergave</b> opent die bij tikken; het <b>submenu</b> opent bij lang indrukken. Een tabblad <b>zonder weergave</b> opent meteen het submenu. Tegels in een submenu kunnen ook een eigen submenu en kaarten hebben.",
      up: "Omhoog", down: "Omlaag", del: "Verwijderen", add_sub: "Toevoegen aan submenu", add_tab: "Tabblad toevoegen",
      sub_title: "Submenu", sub_hold_tab: "Opent bij lang indrukken op het tabblad.", sub_tap_tab: "Opent bij tikken (tabblad zonder weergave).",
      sub_hold_tile: "Opent bij lang indrukken op de tegel.", sub_tap_tile: "Opent bij tikken (tegel zonder weergave of actie).",
      tab_n: (n) => `Tabblad ${n}`, item_n: (n) => `Item ${n}`, n_sub: (n) => `${n} submenu-item${n > 1 ? "s" : ""}`, n_cards: (n) => `${n} kaart${n > 1 ? "en" : ""}`,
      exp_tile: "Actie / entiteit (dynamische tegel)", exp_tab: "Badge, afbeelding, zichtbaarheid",
      cards_title: "Kaarten", cards_hint: "Lovelace-kaarten in het paneel (thermostaat, camera, grafiek…).",
      add_card: "Kaart toevoegen", pick_card: "Kies het type kaart:", cancel: "Annuleren", code_editor: "Code-editor", visual_editor: "Visuele editor",
      pk_search: "Kaart zoeken…", pk_ha: "Home Assistant-kaarten", pk_custom: "Aangepaste kaarten", pk_previews: "Voorbeelden tonen (trager)", pk_none: "Geen kaart gevonden",
      loading: "Kaarteditor laden…",
    },
    pt: {
      f_tab_toggle: "Fechar tocando de novo no separador", f_close_outside: "Fechar tocando fora", f_active_mode: "Separador destacado", o_am_auto: "Painel aberto, senão a vista", o_am_panel: "Apenas o painel aberto", o_am_view: "Apenas a vista atual", f_id: "Identificador (para o abrir a partir de um cartão)", f_hide_tile: "Ocultar o mosaico (submenu acessível pela ação holm_navbar)", hidden_tile: "oculto",
      f_navbar_id: "Identificador da barra", f_navbar_ref: "Barra a reutilizar", f_navbar_mode: "Função deste cartão", o_master: "Barra principal: os separadores são definidos aqui",
      o_reuse: (id, d) => `Reutilizar a barra «${id}» (painel ${d})`, id_dup: (id, d) => `O identificador «${id}» já é o da barra do painel «${d}». Para reutilizar essa barra aqui, escolha-a em «Função deste cartão» em vez de voltar a criar separadores.`,
      note_mode: "Basta um cartão principal: nas outras vistas e painéis, escolha «Reutilizar…».", f_override: "Definições desta vista", o_this_dash: "Reutilizar a barra deste painel",
      id_master: "Indique um identificador (ex. <b>principal</b>) para reutilizar esta barra noutros <b>painéis</b>: bastará colocar lá um cartão HOLM Navbar com este identificador.",
      id_child: "Este cartão reutiliza uma barra existente: os separadores editam-se no <b>cartão principal</b>.", sec_override: "Definições desta vista (opcional)",
      note_override: "Deixe «Como o cartão principal» para herdar a definição.", o_inherit: "Como o cartão principal", o_yes: "Sim", o_no: "Não",
      id_missing: (id) => `Ainda não foi encontrada nenhuma barra com o identificador «${id}».`,
      f_panel_width: "Largura do painel", f_cards_columns: "Cartões por linha", f_span: "Largura do cartão", o_pw_auto: "Automática", o_pw_narrow: "Estreito", o_pw_normal: "Normal", o_pw_large: "Largo", o_pw_xlarge: "Muito largo", o_pw_full: "Toda a largura do ecrã", o_cols: (n) => `${n} por linha`, o_span: (n) => `${n} coluna${n > 1 ? "s" : ""}`, o_span_full: "Linha inteira", size_hint: "Tamanho: largura do painel, número de cartões por linha e largura de cada cartão.",
      playing: "A tocar agora", no_playing: "Nada a tocar",
      need_music: "É necessário o cartão <b>HOLM Music Card</b> para mostrar aqui os leitores. Instala-o a partir do HACS (kaaribou/holm-music-card).",
      start_music: "Põe música no Music Assistant e ela aparecerá aqui.",
      back: "Voltar", preview_title: "Barra de navegação HOLM", master: "cartão principal", common: "configuração comum", no_tabs: "sem separadores",
      edit_master: "Clica neste cartão (lápis) para editar os separadores de todas as vistas.",
      edit_common: "Esta vista reutiliza a barra definida no cartão principal (o que contém os separadores).",
      preview_note: "A barra é mostrada na parte inferior do ecrã.",
      card_desc: "Barra de navegação flutuante em vidro, animada, comum a todas as vistas.", home: "Início", lights: "Luzes",
      f_music_entity: "Mini leitor do Music Assistant (acima da barra)", f_music_show: "Mostrar o mini leitor", f_music_artwork: "Estilo da capa no leitor",
      f_labels: "Etiquetas", f_desktop_position: "Posição no computador", f_mobile_style: "No telemóvel", f_auto_hide: "Ocultar ao deslizar", f_haptic: "Vibração", f_accent: "Cor principal", f_theme: "Aparência", o_tauto: "Automática (claro / escuro)", o_tdark: "Escura", o_tlight: "Clara", o_ttheme: "Cores do meu tema",
      f_label: "Etiqueta", f_icon: "Ícone", f_url: "Vista a abrir", f_color_pick: "Cor", f_color: "Cor (#hex ou nome)", f_image: "Imagem (substitui o ícone)", f_entity: "Entidade (estado mostrado no mosaico)",
      f_action: "Ao tocar", f_perform_action: "Ação (ex. script.boa_noite)", f_badge_entities: "Indicador: contar entidades ativas", f_users: "Visível apenas para (nome de utilizador)",
      f_music: "Nota musical durante a reprodução + leitores com toque longo", f_music_players: "Leitores vigiados (vazio = todos os do Music Assistant)",
      f_label_lines: "Linhas das etiquetas", f_language: "Idioma", f_cards_position: "Posição dos cartões",
      f_size: "Tamanho", o_s1: "Normal", o_s2: "Grande", o_s3: "Muito grande", o_pos_top: "Em cima", o_docked_top: "Fixa em cima", f_bar_width: "Largura no computador", o_bw_normal: "Normal (mín. 520 px, ícones centrados)", o_bw_auto: "Ajustada aos botões",
      o_active: "Separador ativo", o_all: "Todos", o_none: "Nenhum", o_docked: "Fixa em baixo", o_floating: "Flutuante", o_bottom: "Em baixo", o_left: "À esquerda", o_right: "À direita", o_hidden: "Oculta",
      o_only_playing: "Só durante a reprodução", o_always: "Sempre", o_cover: "Capa", o_vinyl: "Vinil",
      o_lines1: "1 linha", o_lines2: "2 linhas", o_lines3: "3 linhas", o_lines0: "Ilimitado", o_auto: "Automático (idioma do Home Assistant)", o_top: "Acima dos mosaicos", o_below: "Abaixo dos mosaicos",
      a_navigate: "Ir para uma vista", a_toggle: "Alternar a entidade", a_more_info: "Detalhes da entidade", a_perform: "Executar uma ação",
      sec_music: "Mini leitor de música", sec_tabs: "Separadores da barra",
      warn_music: "⚠️ As funções de música (mini leitor, nota musical, leitores com toque longo) requerem o cartão <b>HOLM Music Card</b> e a integração <b>Music Assistant</b>. Instala <a href='https://github.com/kaaribou/holm-music-card' target='_blank' rel='noopener'>holm-music-card</a> a partir do HACS e recarrega a página.",
      note_common: "Este cartão reutiliza a <b>barra comum</b> definida no cartão principal (o que contém os separadores). Para mudar os separadores, edita o cartão principal.",
      tip_tabs: "Um separador com uma <b>vista</b> abre-a ao tocar; o seu <b>submenu</b> abre com um toque longo. Um separador <b>sem vista</b> abre diretamente o submenu. Os mosaicos de um submenu também podem ter o seu próprio submenu e cartões.",
      up: "Subir", down: "Descer", del: "Eliminar", add_sub: "Adicionar ao submenu", add_tab: "Adicionar um separador",
      sub_title: "Submenu", sub_hold_tab: "Abre com um toque longo no separador.", sub_tap_tab: "Abre ao tocar (separador sem vista).",
      sub_hold_tile: "Abre com um toque longo no mosaico.", sub_tap_tile: "Abre ao tocar (mosaico sem vista nem ação).",
      tab_n: (n) => `Separador ${n}`, item_n: (n) => `Elemento ${n}`, n_sub: (n) => `${n} elemento${n > 1 ? "s" : ""} de submenu`, n_cards: (n) => `${n} cart${n > 1 ? "ões" : "ão"}`,
      exp_tile: "Ação / entidade (mosaico dinâmico)", exp_tab: "Indicador, imagem, visibilidade",
      cards_title: "Cartões", cards_hint: "Cartões Lovelace mostrados no painel (termóstato, câmara, gráfico…).",
      add_card: "Adicionar um cartão", pick_card: "Escolhe o tipo de cartão:", cancel: "Cancelar", code_editor: "Editor de código", visual_editor: "Editor visual",
      pk_search: "Procurar um cartão…", pk_ha: "Cartões do Home Assistant", pk_custom: "Cartões personalizados", pk_previews: "Mostrar pré-visualizações (mais lento)", pk_none: "Nenhum cartão encontrado",
      loading: "A carregar o editor de cartões…",
    },
    pl: {
      f_tab_toggle: "Zamknij, dotykając ponownie zakładki", f_close_outside: "Zamknij, dotykając obok", f_active_mode: "Wyróżniona zakładka", o_am_auto: "Otwarty panel, w przeciwnym razie widok", o_am_panel: "Tylko otwarty panel", o_am_view: "Tylko bieżący widok", f_id: "Identyfikator (aby otworzyć z karty)", f_hide_tile: "Ukryj kafelek (podmenu otwierane akcją holm_navbar)", hidden_tile: "ukryty",
      f_navbar_id: "Identyfikator paska", f_navbar_ref: "Pasek do przejęcia", f_navbar_mode: "Rola tej karty", o_master: "Pasek główny: karty są definiowane tutaj",
      o_reuse: (id, d) => `Przejmij pasek „${id}” (panel ${d})`, id_dup: (id, d) => `Identyfikator „${id}” należy już do paska panelu „${d}”. Aby przejąć ten pasek tutaj, wybierz go w „Rola tej karty” zamiast tworzyć karty od nowa.`,
      note_mode: "Wystarczy jedna karta główna: w pozostałych widokach i panelach wybierz „Przejmij…”.", f_override: "Ustawienia tego widoku", o_this_dash: "Przejmij pasek tego panelu",
      id_master: "Podaj identyfikator (np. <b>glowny</b>), aby używać tego paska w <b>innych panelach</b>: wystarczy dodać tam kartę HOLM Navbar z tym identyfikatorem.",
      id_child: "Ta karta przejmuje istniejący pasek: jego karty edytuje się na <b>karcie głównej</b>.", sec_override: "Ustawienia tego widoku (opcjonalne)",
      note_override: "Zostaw „Jak karta główna”, aby odziedziczyć ustawienie.", o_inherit: "Jak karta główna", o_yes: "Tak", o_no: "Nie",
      id_missing: (id) => `Nie znaleziono jeszcze paska z identyfikatorem „${id}”.`,
      f_panel_width: "Szerokość panelu", f_cards_columns: "Kart w wierszu", f_span: "Szerokość karty", o_pw_auto: "Automatycznie", o_pw_narrow: "Wąski", o_pw_normal: "Normalny", o_pw_large: "Szeroki", o_pw_xlarge: "Bardzo szeroki", o_pw_full: "Cała szerokość ekranu", o_cols: (n) => `${n} w wierszu`, o_span: (n) => `kolumny: ${n}`, o_span_full: "Cały wiersz", size_hint: "Rozmiar: szerokość panelu, liczba kart w wierszu i szerokość każdej karty.",
      playing: "Teraz odtwarzane", no_playing: "Nic nie jest odtwarzane",
      need_music: "Do wyświetlania odtwarzaczy potrzebna jest karta <b>HOLM Music Card</b>. Zainstaluj ją z HACS (kaaribou/holm-music-card).",
      start_music: "Włącz muzykę w Music Assistant, a pojawi się tutaj.",
      back: "Wstecz", preview_title: "Pasek nawigacji HOLM", master: "karta główna", common: "wspólna konfiguracja", no_tabs: "brak zakładek",
      edit_master: "Kliknij tę kartę (ołówek), aby edytować zakładki wszystkich widoków.",
      edit_common: "Ten widok używa paska zdefiniowanego na karcie głównej (tej z zakładkami).",
      preview_note: "Pasek jest wyświetlany na dole ekranu.",
      card_desc: "Pływający, animowany szklany pasek nawigacji wspólny dla wszystkich widoków.", home: "Start", lights: "Światła",
      f_music_entity: "Miniodtwarzacz Music Assistant (nad paskiem)", f_music_show: "Pokaż miniodtwarzacz", f_music_artwork: "Styl okładki w odtwarzaczu",
      f_labels: "Etykiety", f_desktop_position: "Pozycja na komputerze", f_mobile_style: "Na telefonie", f_auto_hide: "Ukryj podczas przewijania", f_haptic: "Wibracje", f_accent: "Kolor główny", f_theme: "Wygląd", o_tauto: "Automatyczny (jasny / ciemny)", o_tdark: "Ciemny", o_tlight: "Jasny", o_ttheme: "Kolory mojego motywu",
      f_label: "Etykieta", f_icon: "Ikona", f_url: "Widok do otwarcia", f_color_pick: "Kolor", f_color: "Kolor (#hex lub nazwa)", f_image: "Obraz (zastępuje ikonę)", f_entity: "Encja (stan na kafelku)",
      f_action: "Po dotknięciu", f_perform_action: "Akcja (np. script.dobranoc)", f_badge_entities: "Plakietka: licz aktywne encje", f_users: "Widoczne tylko dla (nazwa użytkownika)",
      f_music: "Nuta podczas odtwarzania + odtwarzacze po długim naciśnięciu", f_music_players: "Obserwowane odtwarzacze (puste = wszystkie z Music Assistant)",
      f_label_lines: "Wiersze etykiet", f_language: "Język", f_cards_position: "Pozycja kart",
      f_size: "Rozmiar", o_s1: "Normalny", o_s2: "Duży", o_s3: "Bardzo duży", o_pos_top: "Na górze", o_docked_top: "Zadokowany na górze", f_bar_width: "Szerokość na komputerze", o_bw_normal: "Normalna (min. 520 px, ikony wyśrodkowane)", o_bw_auto: "Dopasowana do przycisków",
      o_active: "Aktywna zakładka", o_all: "Wszystkie", o_none: "Brak", o_docked: "Zadokowany na dole", o_floating: "Pływający", o_bottom: "Na dole", o_left: "Po lewej", o_right: "Po prawej", o_hidden: "Ukryty",
      o_only_playing: "Tylko podczas odtwarzania", o_always: "Zawsze", o_cover: "Okładka", o_vinyl: "Winyl",
      o_lines1: "1 wiersz", o_lines2: "2 wiersze", o_lines3: "3 wiersze", o_lines0: "Bez limitu", o_auto: "Automatycznie (język Home Assistant)", o_top: "Nad kafelkami", o_below: "Pod kafelkami",
      a_navigate: "Przejdź do widoku", a_toggle: "Przełącz encję", a_more_info: "Szczegóły encji", a_perform: "Uruchom akcję",
      sec_music: "Miniodtwarzacz muzyki", sec_tabs: "Zakładki paska",
      warn_music: "⚠️ Funkcje muzyczne (miniodtwarzacz, nuta, odtwarzacze po długim naciśnięciu) wymagają karty <b>HOLM Music Card</b> i integracji <b>Music Assistant</b>. Zainstaluj <a href='https://github.com/kaaribou/holm-music-card' target='_blank' rel='noopener'>holm-music-card</a> z HACS i odśwież stronę.",
      note_common: "Ta karta używa <b>wspólnego paska</b> zdefiniowanego na karcie głównej (tej z zakładkami). Aby zmienić zakładki, edytuj kartę główną.",
      tip_tabs: "Zakładka z <b>widokiem</b> otwiera go po dotknięciu; jej <b>podmenu</b> otwiera się po długim naciśnięciu. Zakładka <b>bez widoku</b> od razu otwiera podmenu. Kafelki podmenu też mogą mieć własne podmenu i karty.",
      up: "W górę", down: "W dół", del: "Usuń", add_sub: "Dodaj do podmenu", add_tab: "Dodaj zakładkę",
      sub_title: "Podmenu", sub_hold_tab: "Otwiera się po długim naciśnięciu zakładki.", sub_tap_tab: "Otwiera się po dotknięciu (zakładka bez widoku).",
      sub_hold_tile: "Otwiera się po długim naciśnięciu kafelka.", sub_tap_tile: "Otwiera się po dotknięciu (kafelek bez widoku i akcji).",
      tab_n: (n) => `Zakładka ${n}`, item_n: (n) => `Element ${n}`, n_sub: (n) => `elementy podmenu: ${n}`, n_cards: (n) => `karty: ${n}`,
      exp_tile: "Akcja / encja (dynamiczny kafelek)", exp_tab: "Plakietka, obraz, widoczność",
      cards_title: "Karty", cards_hint: "Karty Lovelace wyświetlane w panelu (termostat, kamera, wykres…).",
      add_card: "Dodaj kartę", pick_card: "Wybierz typ karty:", cancel: "Anuluj", code_editor: "Edytor kodu", visual_editor: "Edytor wizualny",
      pk_search: "Szukaj karty…", pk_ha: "Karty Home Assistant", pk_custom: "Karty niestandardowe", pk_previews: "Pokaż podglądy (wolniej)", pk_none: "Nie znaleziono karty",
      loading: "Ładowanie edytora kart…",
    },
  };
  const LANG_NAMES = { fr: "Français", en: "English", de: "Deutsch", es: "Español", it: "Italiano", nl: "Nederlands", pt: "Português", pl: "Polski" };
  const langOf = (cfg, hass) => {
    let l = cfg && cfg.language && cfg.language !== "auto" ? cfg.language
      : (hass && ((hass.locale && hass.locale.language) || hass.language)) || document.documentElement.lang || navigator.language || "en";
    l = String(l).slice(0, 2).toLowerCase();
    return I18N[l] ? l : "en";
  };
  const tr = (lang, key, ...args) => {
    const v = (I18N[lang] && I18N[lang][key]) ?? I18N.en[key] ?? key;
    return typeof v === "function" ? v(...args) : v;
  };

  // HACS : tout texte venu de la configuration ou d'une entité est échappé avant d'aller dans du HTML
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  // couleur : seulement une couleur CSS valide (#hex, rgb(), hsl(), var(--x), nom du thème), sinon la couleur par défaut
  const colorOf = (c, fallback) => {
    if (!c) return fallback;
    c = String(c).trim();
    if (/[;{}<>"'\\]/.test(c)) return fallback;
        if (/^[a-z][\w-]*$/i.test(c)) return `var(--${c}-color, ${c})`;
    if (typeof CSS !== "undefined" && CSS.supports && !CSS.supports("color", c)) return fallback;
    return /^(#|rgba?\(|hsla?\()/i.test(c) ? c : fallback;
  };
  // couleur → [r, g, b] pour le sélecteur de couleur (roue) ; accepte aussi les noms (« red », « teal »…)
  const toRgb = (c) => {
    if (!c) return null;
    let m = String(c).trim().match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
    if (m) { let h = m[1]; if (h.length === 3) h = h.split("").map((x) => x + x).join(""); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); }
    m = String(c).match(/rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)/i);
    if (m) return [+m[1], +m[2], +m[3]];
    try {
      const v = getComputedStyle(document.documentElement).getPropertyValue(`--${c}-color`).trim() || c;
      const cv = document.createElement("canvas").getContext("2d"); cv.fillStyle = "#000"; cv.fillStyle = v;
      const f = cv.fillStyle; if (/^#[0-9a-f]{6}$/i.test(f) && (f !== "#000000" || /black|^#0{3,6}$/i.test(v))) return toRgb(f);
    } catch (e) { /* ignore */ }
    return null;
  };
  const toHex = (rgb) => (Array.isArray(rgb) && rgb.length === 3 ? "#" + rgb.map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, "0")).join("") : "");
  const dashOf = (path) => (path || location.pathname).split("/")[1] || "lovelace";
  const norm = (u) => (u || "").replace(/\/+$/, "").toLowerCase();
  const routeUrl = (r) => r.url || (r.tap_action && r.tap_action.action === "navigate" && r.tap_action.navigation_path) || null;
  const matches = (url) => {
    if (!url) return false;
    const p = norm(decodeURI(location.pathname)), u = norm(url);
    return p === u || p.startsWith(u + "/");
  };
  const anyMatch = (items, depth = 0) => (items || []).some((p) => matches(routeUrl(p)) || (depth < MAX_DEPTH && anyMatch(p.popup, depth + 1)));
  const slug = (x) => String(x || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  // évènement venu d'une boîte de dialogue ouverte (fiche d'entité, fenêtre d'une carte) : la touche Échap est pour elle
  const DIALOG_RE = /^(HA-DIALOG|WA-DIALOG|DIALOG|HA-MORE-INFO-DIALOG|HA-ADAPTIVE-DIALOG|HA-MD-DIALOG|HA-WA-DIALOG)$/;
  const inDialog = (e) => {
    if (e.defaultPrevented || (e.composedPath ? e.composedPath() : []).some((n) => n && n.tagName && DIALOG_RE.test(n.tagName))) return true;
    // élément actif, à travers les shadow DOM : est-il dans une boîte de dialogue ?
    let a = document.activeElement;
    while (a && a.shadowRoot && a.shadowRoot.activeElement) a = a.shadowRoot.activeElement;
    for (let n = a; n; n = n.parentNode || n.host) if (n.tagName && DIALOG_RE.test(n.tagName)) return true;
    return false;
  };
  const hasLevel = (it) => !!((it.popup && it.popup.length) || (it.cards && it.cards.length));
  const userOk = (item, hass) => {
    if (!item.users || !item.users.length) return true;
    const u = hass && hass.user;
    if (!u) return true;
    return item.users.some((x) => [u.id, (u.name || "").toLowerCase()].includes(String(x).toLowerCase()) || String(x) === u.id);
  };
  const haptic = (on, type = "light") => on && window.dispatchEvent(new CustomEvent("haptic", { detail: type }));
  const navigate = (path, replace = false) => {
    if (/^https?:/.test(path)) return window.open(path, "_blank");
    history[replace ? "replaceState" : "pushState"](null, "", path);
    window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace } }));
  };
  const linesOf = (c) => {
    const n = c && c.label_lines != null ? parseInt(c.label_lines, 10) : 2;
    return isNaN(n) || n < 0 ? 2 : n;
  };

  // ------------------------------------------------------------------
  //  Barre globale (un seul élément posé sur <body>)
  // ------------------------------------------------------------------
  class HolmNavbarBar extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: "open" });
      this.shadowRoot.innerHTML = `<style>${HolmNavbarBar.css()}</style>
        <div class="scrim" id="scrim"></div>
        <div class="pop" id="pop"><div class="pop-h" id="poph"></div>
          <div class="body" id="body"><div class="players" id="players"></div><div class="cards" id="cards"></div><div class="grid" id="grid"></div></div></div>
        <div class="music" id="music"></div>
        <nav class="dock" id="dock"><div class="bubble" id="bubble"></div><div class="items" id="items"></div></nav>`;
      this.$ = (id) => this.shadowRoot.getElementById(id);
      this.$("scrim").addEventListener("click", () => { if (this.config && this.config.close_outside === false) return; this.closePop(); });
      // les cartes du panneau vivent hors de l'arbre de Home Assistant : on relaie leurs évènements
      // (actions au toucher, fiches d'entité, boîtes de dialogue…) vers <home-assistant>
      ["hass-action", "hass-more-info", "show-dialog", "hass-notification", "ll-custom", "hass-toggle"].forEach((type) => {
        this.$("cards").addEventListener(type, (e) => {
          if (e.__holmFwd) return;
          const ha = document.querySelector("home-assistant");
          if (!ha) return;
          e.stopPropagation();
          const ne = new CustomEvent(type, { bubbles: true, composed: true, cancelable: e.cancelable, detail: e.detail });
          ne.__holmFwd = true;
          ha.dispatchEvent(ne);
        });
      });
      this._stack = [];
      this._cardCache = new Map();
      // #12 : les fiches d'entité et les boîtes de dialogue (Home Assistant, Hue-Like…) passent par l'historique du navigateur ;
      // le panneau ne se ferme que si la page change vraiment
      this._path = location.pathname;
      this._onLoc = () => {
        const p = location.pathname;
        if (p !== this._path) { this._path = p; this.closePop(); }
        this.render(); this._checkScope();
      };
      // #12 : ouvrir un menu depuis une carte (action fire-dom-event avec holm_navbar)
      this._onCustom = (e) => { const d = e.detail; if (d && d.holm_navbar != null) this.command(d.holm_navbar); };
      // #15 : la barre est posée sur <body>, hors de <home-assistant>. Les cartes natives (Tile, features…) demandent
      // une partie de leurs données (format des états, entités…) par des « context-request » qui n'atteignent alors
      // jamais Home Assistant : on les relaie à <home-assistant>.
      this.addEventListener("context-request", (e) => {
        const ha = document.querySelector("home-assistant");
        if (!ha || e.composedPath().includes(ha)) return;
        e.stopPropagation();
        const ev = new Event("context-request", { bubbles: true, composed: true });
        ev.context = e.context;
        ev.contextTarget = e.contextTarget || e.composedPath()[0];
        ev.callback = e.callback;
        ev.subscribe = e.subscribe;
        ha.dispatchEvent(ev);
      });
      this._onResize = () => { this._layout(); this._place(); };
      this._onKey = (e) => { if (e.key === "Escape" && this.classList.contains("open") && !inDialog(e)) { if (this._stack.length > 1) this._back(); else this.closePop(); } };
      this._lastY = 0;
      this._onScroll = (e) => {
        if (!this.config || !this.config.auto_hide) return;
        const t = e.target && e.target !== document ? e.target : document.scrollingElement;
        const y = t && typeof t.scrollTop === "number" ? t.scrollTop : window.scrollY;
        if (Math.abs(y - this._lastY) < 8) return;
        this.classList.toggle("hidden", y > this._lastY && y > 80);
        this._lastY = y;
      };
    }
    t(key, ...a) { return tr(langOf(this.config, this.hass), key, ...a); }
    connectedCallback() {
      clearInterval(this._visPoll);
      this._visPoll = setInterval(() => { this._area(); const h = hiddenByHA(); if (h !== this._hidHA) { this._hidHA = h; if (h) this.closePop(); this._checkScope(); } }, 500);
      // #19 : la barre reçoit l'état de la maison par la carte HOLM Navbar de la vue ; si celle-ci ne reçoit plus rien
      // (vue masquée, autre carte Navbar, type de vue…), on le lit directement dans Home Assistant pour ne jamais rester figé
      clearInterval(this._hassPoll);
      this._hassPoll = setInterval(() => { const h = liveHass(); if (h && h !== this.hass && Date.now() - (this._hassTs || 0) > 900) this.hassUpdate = h; }, 1000);
      window.addEventListener("location-changed", this._onLoc);
      window.addEventListener("popstate", this._onLoc);
      window.addEventListener("resize", this._onResize);
      window.addEventListener("keydown", this._onKey);
      window.addEventListener("ll-custom", this._onCustom);
      document.addEventListener("scroll", this._onScroll, { capture: true, passive: true });
      window.holmNavbar = {
        open: (path) => this.openPath(path), toggle: (path) => this.openPath(path, true),
        close: () => this.closePop(), back: () => this._back(),
      };
    }
    disconnectedCallback() {
      clearInterval(this._visPoll);
      clearInterval(this._hassPoll);
      window.removeEventListener("location-changed", this._onLoc);
      window.removeEventListener("popstate", this._onLoc);
      window.removeEventListener("resize", this._onResize);
      window.removeEventListener("keydown", this._onKey);
      window.removeEventListener("ll-custom", this._onCustom);
      document.removeEventListener("scroll", this._onScroll, { capture: true });
    }
    setup(config, hass, dash) {
      const changed = this.config !== config;
      this.config = config;
      this.dash = dash;
      this.hass = hass;
      if (changed) { this._key = null; this._cardCache.clear(); }
      this._tone();
      this.render();
      this._music();
      this._checkScope();
    }
    // apparence : sombre, claire, ou couleurs du thème Home Assistant ; « auto » suit le mode clair / sombre
    _tone() {
      const t = (this.config && this.config.theme) || "auto";
      const tone = t === "auto" ? (this.hass && this.hass.themes && this.hass.themes.darkMode === false ? "light" : "dark") : t;
      if (this.dataset.tone !== tone) this.dataset.tone = tone;
    }
    set hassUpdate(hass) {
      this.hass = hass;
      this._hassTs = Date.now();
      this._tone();
      this._updateLive();
      this._music();
    }
    _music() {
      const box = this.$("music"), c = this.config || {}, h = this.hass;
      const ent = c.music_entity;
      if (!ent || !h || !customElements.get("holm-music-card")) {
        if (box.firstChild) box.innerHTML = "";
        this._setMusic(false);
        if (ent && !customElements.get("holm-music-card") && !this._waitMusic) {
          this._waitMusic = true;
          customElements.whenDefined("holm-music-card").then(() => { this._waitMusic = false; this._music(); });
        }
        return;
      }
      let card = box.firstElementChild;
      const cfgKey = ent + "|" + (c.music_artwork || "") + "|" + (c.music_ma_url || "");
      if (!card || card._navKey !== cfgKey) {
        box.innerHTML = "";
        card = document.createElement("holm-music-card");
        const mc = { type: "custom:holm-music-card", entity: ent, mode: "mini" };
        if (c.music_artwork) mc.artwork = c.music_artwork;
        if (c.music_ma_url) mc.ma_url = c.music_ma_url;
        if (c.music_ma_token) mc.ma_token = c.music_ma_token;
        card.setConfig(mc);
        card._navKey = cfgKey;
        box.appendChild(card);
      }
      card.hass = h;
      const st = h.states[ent];
      const show = !!st && (c.music_show === "always" ? st.state !== "unavailable" : ["playing", "paused", "buffering"].includes(st.state) && !!st.attributes.media_title);
      this._setMusic(show);
    }
    _setMusic(on) {
      if (this._musicOn === on) return;
      this._musicOn = on;
      this.toggleAttribute("data-music", on);
      this._pad(this.style.display !== "none");
    }
    _checkScope() {
      // #10 : la carte de la vue est masquée par Home Assistant (visibilité conditionnelle) → la barre aussi
      const inDash = dashOf() === this.dash && !store.editing && !new URLSearchParams(location.search).has("edit") && !hiddenByHA();
      this.style.display = inDash ? "" : "none";
      this._pad(inDash);
      if (!inDash) this.closePop();
    }
    _pad(on) {
      try {
        const ha = document.querySelector("home-assistant");
        const main = ha && ha.shadowRoot.querySelector("home-assistant-main");
        const ppr = main && main.shadowRoot.querySelector("partial-panel-resolver");
        const panel = ppr && ppr.querySelector("ha-panel-lovelace");
        const root = panel && panel.shadowRoot.querySelector("hui-root");
        const view = root && root.shadowRoot.querySelector("#view");
        if (!view) return;
        const pos = this.dataset.pos || "bottom", docked = this.dataset.docked === "1";
        const extra = this._musicOn ? 74 : 0, dd = this._dd || 0;
        view.style.paddingBottom = on && pos === "bottom" ? (docked ? `calc(env(safe-area-inset-bottom) + ${80 + extra + dd}px)` : `calc(env(safe-area-inset-bottom) + ${96 + extra + dd}px)`) : on && extra && pos !== "top" ? `${extra + 16}px` : "";
        // #8 : barre en haut, sous l'en-tête de Home Assistant
        // le padding du haut de la vue contient déjà la place de l'en-tête : on y ajoute la barre
        view.style.paddingTop = on && pos === "top" ? `${(this._hnTop || 0) + (docked ? 72 : 84) + extra + dd}px` : "";
        const rail = Math.round(92 + ((this._scale || 1) - 1) * 72);
        view.style.paddingLeft = on && pos === "left" ? `${rail}px` : "";
        view.style.paddingRight = on && pos === "right" ? `${rail}px` : "";
      } catch (e) { /* ignore */ }
    }
    _desktop() {
      return window.innerWidth >= 1024;
    }
    // bas de l'en-tête de Home Assistant (0 s'il est masqué, par exemple avec kiosk-mode) : la barre du haut se pose dessous
    _headerTop() {
      try {
        const ha = document.querySelector("home-assistant");
        const main = ha && ha.shadowRoot.querySelector("home-assistant-main");
        const ppr = main && main.shadowRoot.querySelector("partial-panel-resolver");
        const panel = ppr && ppr.querySelector("ha-panel-lovelace");
        const root = panel && panel.shadowRoot.querySelector("hui-root");
        const hd = root && root.shadowRoot.querySelector(".header, app-header, .toolbar");
        if (!hd) return 0;
        const r = hd.getBoundingClientRect();
        return r.height > 0 && r.bottom > 0 ? Math.round(r.bottom) : 0;
      } catch (e) { return 0; }
    }
    // zone de la vue, sans la barre latérale de Home Assistant (#11) : la barre se centre sur le contenu, pas sur l'écran
    _area() {
      let l = 0, r = 0;
      try {
        const ha = document.querySelector("home-assistant");
        const main = ha && ha.shadowRoot.querySelector("home-assistant-main");
        const ppr = main && main.shadowRoot.querySelector("partial-panel-resolver");
        const b = ppr && ppr.getBoundingClientRect();
        if (b && b.width > 200) { l = Math.max(0, Math.round(b.left)); r = Math.max(0, Math.round(window.innerWidth - b.right)); }
      } catch (e) { /* ignore */ }
      if (l !== this._aL || r !== this._aR) {
        this._aL = l; this._aR = r;
        this.style.setProperty("--hn-l", `${l}px`); this.style.setProperty("--hn-r", `${r}px`);
        if (this._place) requestAnimationFrame(() => this._place());
      }
    }
    _layout() {
      this._area();
      const desk = this._desktop(), ms = this.config.mobile_style || "docked";
      const pos = desk ? this.config.desktop_position || "bottom" : ms === "top" ? "top" : "bottom";
      this.dataset.pos = pos;
      this.dataset.labels = this.config.labels || "active";
      // largeur sur ordinateur (#11) : normale (520 px min.), ajustée aux boutons (auto) ou fixe en px
      const bw = this.config.bar_width;
      this.dataset.bw = bw === "auto" ? "auto" : +bw > 0 ? "px" : "normal";
      this.style.setProperty("--bw", +bw > 0 ? `${+bw}px` : "auto");
      this.dataset.docked = !desk && (ms === "docked" || ms === "top") ? "1" : "0";
      // taille (#9) : échelle générale, et tailles précises en YAML (icon_size, label_size en px)
      const sc = SIZE_SCALE[this.config.size] || (+this.config.size > 0 ? +this.config.size : 1);
      const icz = +this.config.icon_size > 0 ? +this.config.icon_size : 24 * sc, lbz = +this.config.label_size > 0 ? +this.config.label_size : 10 * sc;
      const s2 = Math.max(sc, icz / 24, lbz / 10);
      this._scale = s2;
      this._dd = Math.round((s2 - 1) * 56);
      this.style.setProperty("--s", String(s2));
      this.style.setProperty("--icz", `${icz}px`);
      this.style.setProperty("--lbz", `${lbz}px`);
      this.style.setProperty("--dd", `${this._dd}px`);
      if (pos === "top") { this._hnTop = this._headerTop(); this.style.setProperty("--hn-top", `${this._hnTop}px`); }
      const n = linesOf(this.config);
      this.style.setProperty("--tl-lines", n === 0 ? "99" : String(n));
      this.style.setProperty("--lb-lines", n === 0 ? "3" : String(Math.min(n, 2)));
      this.setAttribute("lang", langOf(this.config, this.hass));
    }
    _routes() {
      return (this.config.routes || []).filter((r) => userOk(r, this.hass));
    }
    // #14 : l'onglet actif suit le panneau ouvert (auto, panel) ou seulement la vue affichée (view)
    _activeIndex(routes) {
      const mode = this.config.active_mode || "auto";
      if (mode !== "view" && this.classList.contains("open") && this._stack.length) {
        const i = routes.indexOf(this._stack[0]);
        if (i >= 0) return i;
      }
      if (mode === "panel") return -1;
      let idx = routes.findIndex((r) => matches(routeUrl(r)));
      if (idx < 0) idx = routes.findIndex((r) => anyMatch(r.popup));
      return idx;
    }
    render() {
      if (!this.config) return;
      this._layout();
      const routes = this._routes();
      const key = JSON.stringify(routes) + (this.hass && this.hass.user ? this.hass.user.id : "");
      const items = this.$("items");
      if (this._key !== key) {
        this._key = key;
        items.innerHTML = "";
        routes.forEach((r, i) => {
          const b = document.createElement("button");
          b.className = "it";
          b.style.setProperty("--c", colorOf(r.color || r.icon_color, this.config.accent));
          const vis = r.image ? `<img src="${esc(r.image)}" alt="">` : `<ha-icon icon="${esc(r.icon || "mdi:circle-outline")}"></ha-icon>`;
          b.innerHTML = `<span class="ic">${vis}<b class="badge"></b></span><span class="lb${/\s/.test((r.label || "").trim()) ? " w" : ""}">${esc(r.label || "")}</span>`;
          b.setAttribute("aria-label", r.label || routeUrl(r) || "");
          this._press(b, () => this._tap(r, b), () => this._hold(r, b));
          items.appendChild(b);
        });
      }
      this._refreshActive(routes);
      this._updateLive();
    }
    _refreshActive(routes = this._routes()) {
      const items = this.$("items");
      const idx = this._activeIndex(routes);
      [...items.children].forEach((el, i) => el.classList.toggle("active", i === idx));
      this._active = idx;
      const t0 = performance.now();
      cancelAnimationFrame(this._raf);
      const loop = () => { this._place(); if (performance.now() - t0 < 520) this._raf = requestAnimationFrame(loop); };
      this._raf = requestAnimationFrame(loop);
    }
    _place() {
      const items = this.$("items");
      const bub = this.$("bubble");
      const el = items.children[this._active];
      if (!el) { bub.style.opacity = "0"; return; }
      const d = this.$("dock").getBoundingClientRect();
      const r = el.getBoundingClientRect();
      bub.style.opacity = "1";
      bub.style.width = `${r.width}px`;
      bub.style.height = `${r.height}px`;
      bub.style.transform = `translate(${r.left - d.left}px, ${r.top - d.top}px)`;
      bub.style.setProperty("--c", getComputedStyle(el).getPropertyValue("--c"));
    }
    _press(el, tap, hold) {
      let t = null, held = false;
      el.addEventListener("pointerdown", () => {
        held = false;
        el.classList.add("down");
        t = setTimeout(() => { held = true; el.classList.remove("down"); hold && hold(); }, 480);
      });
      const end = () => { clearTimeout(t); el.classList.remove("down"); };
      el.addEventListener("pointerup", end);
      el.addEventListener("pointerleave", end);
      el.addEventListener("pointercancel", end);
      el.addEventListener("contextmenu", (e) => e.preventDefault());
      el.addEventListener("click", (e) => { e.stopPropagation(); if (!held) tap(); });
    }
    _tap(r, el) {
      haptic(this.config.haptic);
      el.classList.remove("pop-anim"); void el.offsetWidth; el.classList.add("pop-anim");
      // #13 : second appui sur l'onglet du panneau ouvert (même dans un sous-menu) → fermeture
      if (this.config.tab_toggle !== false && this.classList.contains("open") && this._stack[0] === r) return this.closePop();
      const a = r.tap_action;
      if (a && a.action && a.action !== "navigate") return this._run(a, r, el);
      const url = routeUrl(r);
      if (url) return navigate(url);
      if (hasLevel(r)) return this.openPop(r, el);
    }
    _hold(r, el) {
      haptic(this.config.haptic, "medium");
      const a = r.hold_action;
      if (a && a.action && a.action !== "open-popup") return this._run(a, r, el);
      if (hasLevel(r) || r.music) this.openPop(r, el);
    }
    // --- lecteurs Music Assistant en cours
    _maPlayers() {
      const h = this.hass;
      const list = this.config.music_players && this.config.music_players.length ? this.config.music_players
        : Object.keys(h.states).filter((e) => e.startsWith("media_player.") && h.entities && h.entities[e] && h.entities[e].platform === "music_assistant");
      return list.filter((e) => h.states[e]);
    }
    _playing(withPaused) {
      const h = this.hass;
      const ok = withPaused ? ["playing", "paused", "buffering"] : ["playing", "buffering"];
      const act = this._maPlayers().filter((e) => ok.includes(h.states[e].state) && (h.states[e].state !== "paused" || h.states[e].attributes.media_title));
      // groupes : on garde le lecteur principal, pas ses membres
      const out = act.filter((e) => {
        const g = h.states[e].attributes.group_members || [];
        return !(g.length > 1 && g[0] !== e && act.includes(g[0]));
      });
      const rank = (e) => (h.states[e].state === "paused" ? 1 : 0);
      return out.sort((a, b) => rank(a) - rank(b));
    }
    _fillPlayers() {
      const box = this.$("players"), r = this._popRoute;
      if (!r || !r.music || this._stack.length > 1) { if (box.firstChild) { box.innerHTML = ""; box._key = null; } box.hidden = true; return; }
      const list = this._playing(true);
      // holm-music-card#9 : rien ne joue et l'onglet a aussi des tuiles ou des cartes : on n'affiche que le menu habituel
      const hasMenu = (r.popup || []).some((p) => userOk(p, this.hass) && !p.hide_tile) || (r.cards || []).length > 0;
      if (!list.length && hasMenu) { if (box.firstChild) { box.innerHTML = ""; box._key = null; } box.hidden = true; return; }
      box.hidden = false;
      const key = list.join(",") + "|" + !!customElements.get("holm-music-card");
      if (box._key !== key) {
        box._key = key;
        const keep = {};
        box.querySelectorAll("holm-music-card").forEach((c) => (keep[c._ent] = c));
        box.innerHTML = "";
        const t = document.createElement("div");
        t.className = "pl-t";
        t.innerHTML = `<span class="eq"><i></i><i></i><i></i></span>${list.length ? `${this.t("playing")} <small>${list.length}</small>` : this.t("no_playing")}`;
        box.appendChild(t);
        if (!customElements.get("holm-music-card")) {
          if (list.length) { const n = document.createElement("div"); n.className = "pl-e"; n.innerHTML = `<ha-icon icon="mdi:alert-circle-outline"></ha-icon><span>${this.t("need_music")}</span>`; box.appendChild(n); }
          customElements.whenDefined("holm-music-card").then(() => this._fillPlayers());
        } else {
          list.forEach((e) => {
            let c = keep[e];
            if (!c) {
              c = document.createElement("holm-music-card");
              const mc = { type: "custom:holm-music-card", entity: e, mode: "mini" };
              if (this.config.music_artwork) mc.artwork = this.config.music_artwork;
              if (this.config.music_ma_url) mc.ma_url = this.config.music_ma_url;
              if (this.config.music_ma_token) mc.ma_token = this.config.music_ma_token;
              c.setConfig(mc);
              c._ent = e;
            }
            box.appendChild(c);
          });
        }
        if (!list.length) {
          const n = document.createElement("div");
          n.className = "pl-e";
          n.innerHTML = `<ha-icon icon="mdi:music-note-off-outline"></ha-icon><span>${this.t("start_music")}</span>`;
          box.appendChild(n);
        }
      }
      box.querySelectorAll("holm-music-card").forEach((c) => (c.hass = this.hass));
    }
    _run(a, item, el) {
      const h = this.hass;
      const ent = a.entity || item.entity;
      switch (a.action) {
        case "open-popup": return hasLevel(item) ? (this.classList.contains("open") ? this._push(item) : this.openPop(item, el)) : null;
        case "navigate": return navigate(a.navigation_path);
        case "url": return window.open(a.url_path, "_blank");
        case "more-info": {
          const ha = document.querySelector("home-assistant");
          if (ha && ent) ha.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: ent }, bubbles: true, composed: true }));
          return;
        }
        case "toggle": return ent && h.callService("homeassistant", "toggle", { entity_id: ent });
        case "perform-action":
        case "call-service": {
          const [d, s] = (a.perform_action || a.service || "").split(".");
          if (d && s) h.callService(d, s, a.data || a.service_data || {}, a.target);
          return;
        }
      }
    }
    // --- panneau (sous-menus imbriqués)
    // #12 : chemin « onglet/tuile/tuile » (identifiant ou libellé, sans accents ni majuscules)
    _find(path) {
      const segs = String(path || "").split("/").map((x) => x.trim()).filter(Boolean);
      if (!segs.length) return null;
      const pick = (list, seg) => { const k = slug(seg); return (list || []).filter((p) => userOk(p, this.hass)).find((p) => (p.id && slug(p.id) === k) || slug(p.label) === k); };
      const routes = this._routes();
      const chain = [];
      let list = routes;
      for (const seg of segs) {
        if (chain.length >= MAX_DEPTH) return null;
        const it = pick(list, seg);
        if (!it) return null;
        chain.push(it);
        list = it.popup;
      }
      return { routes, chain };
    }
    openPath(path, toggle = false) {
      if (this.style.display === "none") return false;
      const f = this._find(path);
      if (!f || !hasLevel(f.chain[f.chain.length - 1])) { console.warn("HOLM Navbar : menu introuvable", path); return false; }
      const same = this.classList.contains("open") && this._stack.length === f.chain.length && f.chain.every((x, i) => x === this._stack[i]);
      if (toggle && same) { this.closePop(); return true; }
      const el = this.$("items").children[f.routes.indexOf(f.chain[0])];
      if (!el) return false;
      haptic(this.config.haptic);
      if (this.classList.contains("open") && this._stack[0] === f.chain[0]) { this._stack = f.chain.slice(); this._renderLevel("fwd"); }
      else this.openPop(f.chain[0], el, f.chain);
      return true;
    }
    // commandes reçues d'une carte : "chemin" | { open | toggle: "chemin" } | { close: true } | { back: true }
    command(x) {
      if (typeof x === "string") return this.openPath(x);
      if (!x || typeof x !== "object") return;
      if (x.close) return this.closePop();
      if (x.back) return this._back();
      if (x.toggle) return this.openPath(x.toggle, true);
      if (x.open) return this.openPath(x.open);
    }
    openPop(r, el, chain) {
      // #19 : toujours l'état le plus récent à l'ouverture
      const lh = liveHass();
      if (lh && lh !== this.hass) this.hass = lh;
      this._stack = chain && chain.length ? chain.slice() : [r];
      this._popRoute = r;
      clearTimeout(this._plT);
      const d = el.getBoundingClientRect();
      this.$("pop").style.setProperty("--ox", `${d.left + d.width / 2}px`);
      this._renderLevel("");
      this.classList.add("open");
      this._refreshActive();
    }
    _push(item) {
      if (this._stack.length >= MAX_DEPTH) return;
      haptic(this.config.haptic, "medium");
      this._stack.push(item);
      this._renderLevel("fwd");
    }
    _back() {
      if (this._stack.length < 2) return this.closePop();
      haptic(this.config.haptic);
      this._stack.pop();
      this._renderLevel("back");
    }
    _levelColor() {
      let c = this.config.accent;
      this._stack.forEach((it) => { c = colorOf(it.color || it.icon_color, c); });
      return c;
    }
    _renderLevel(dir) {
      const lv = this._stack[this._stack.length - 1];
      const depth = this._stack.length;
      const pop = this.$("pop");
      const color = this._levelColor();
      pop.style.setProperty("--c", color);
      // en-tête : retour + fil d'Ariane
      const h = this.$("poph");
      if (depth > 1) {
        const crumbs = this._stack.map((it, i) => `<span class="${i === depth - 1 ? "cur" : "crumb"}" data-i="${i}">${esc(it.label || "")}</span>`).join(`<i class="sep">›</i>`);
        h.innerHTML = `<button class="bk" aria-label="${this.t("back")}"><ha-icon icon="mdi:chevron-left"></ha-icon></button><ha-icon icon="${esc(lv.icon || "mdi:dots-horizontal")}"></ha-icon><div class="crumbs">${crumbs}</div>`;
        h.querySelector(".bk").addEventListener("click", (e) => { e.stopPropagation(); this._back(); });
        h.querySelectorAll(".crumb").forEach((c) => c.addEventListener("click", (e) => {
          e.stopPropagation();
          const i = +c.dataset.i;
          this._stack = this._stack.slice(0, i + 1);
          this._renderLevel("back");
        }));
      } else {
        h.innerHTML = `<ha-icon icon="${esc(lv.icon || "mdi:dots-horizontal")}"></ha-icon><span>${esc(lv.label || "")}</span>`;
      }
      const body = this.$("body");
      body.classList.remove("fwd", "back");
      if (dir) { void body.offsetWidth; body.classList.add(dir); }
      body.scrollTop = 0;
      pop.classList.toggle("mus", depth === 1 && !!lv.music);
      pop.dataset.cpos = lv.cards_position === "bottom" ? "bottom" : "top";
      pop.dataset.pw = ["narrow", "normal", "large", "xlarge", "full"].includes(lv.panel_width) ? lv.panel_width : "auto";
      // lecteurs (niveau 1 seulement)
      this.$("players")._key = null;
      this._fillPlayers();
      // cartes Lovelace
      this._fillCards(lv.cards || [], lv.cards_size || [], Math.max(1, Math.min(3, parseInt(lv.cards_columns, 10) || 1)));
      pop.classList.toggle("has-cards", !!(lv.cards && lv.cards.length));
      // tuiles
      // #17 : « Masquer la tuile » : la tuile n'est pas affichée, son sous-menu reste ouvrable par l'action holm_navbar
      const items = (lv.popup || []).filter((p) => userOk(p, this.hass) && !p.hide_tile);
      const g = this.$("grid");
      g.innerHTML = "";
      g.dataset.n = items.length;
      g.hidden = !items.length;
      items.forEach((p) => {
        const b = document.createElement("button");
        const sub = hasLevel(p) && depth < MAX_DEPTH;
        b.className = "tile" + (matches(routeUrl(p)) ? " here" : "") + (sub ? " sub" : "");
        b.style.setProperty("--c", colorOf(p.color || p.icon_color, color));
        b.dataset.entity = p.entity || "";
        b.innerHTML = `<span class="ti"><ha-icon icon="${esc(p.icon || "mdi:circle-outline")}"></ha-icon></span><span class="tl">${esc(p.label || "")}</span><span class="ts"></span>${sub ? `<ha-icon class="chev" icon="mdi:chevron-right"></ha-icon>` : ""}`;
        this._press(b, () => {
          haptic(this.config.haptic);
          const a = p.tap_action;
          if (a && a.action && a.action !== "navigate") {
            this._run(a, p, b);
            if (!["toggle", "perform-action", "call-service", "open-popup"].includes(a.action)) this.closePop();
            return;
          }
          const url = routeUrl(p);
          if (url) { this.closePop(); navigate(url); return; }
          if (sub) this._push(p);
        }, () => {
          const ha = p.hold_action;
          if (ha && ha.action && ha.action !== "open-popup") return this._run(ha, p, b);
          if (sub) return this._push(p);
          if (p.entity) this._run({ action: "more-info" }, p, b);
        });
        g.appendChild(b);
      });
      this._updateLive();
    }
    async _fillCards(list, sizes = [], cols = 1) {
      const box = this.$("cards");
      box.style.setProperty("--ccols", String(cols));
      const token = (this._cardsToken = (this._cardsToken || 0) + 1);
      box.innerHTML = "";
      box.hidden = !list.length;
      if (!list.length) return;
      if (!this._helpers) {
        try { this._helpers = await window.loadCardHelpers(); } catch (e) { return; }
      }
      if (token !== this._cardsToken) return;
      list.forEach((cfg, k) => {
        const key = JSON.stringify(cfg);
        let el = this._cardCache.get(key);
        if (!el) {
          try { el = this._helpers.createCardElement(cfg); } catch (e) { el = this._helpers.createCardElement({ type: "error", error: String(e), origConfig: cfg }); }
          this._cardCache.set(key, el);
          if (this._cardCache.size > 40) this._cardCache.delete(this._cardCache.keys().next().value);
        }
        const w = document.createElement("div");
        w.className = "cw";
        const sp = sizes[k] && sizes[k].span;
        if (sp === "full" || (sp && +sp >= cols)) w.style.gridColumn = "1 / -1";
        else if (sp && +sp > 1) w.style.gridColumn = `span ${+sp}`;
        w.appendChild(el);
        box.appendChild(w);
        // #19 : état donné une fois la carte affichée (une carte en cache a pu manquer des changements pendant la fermeture)
        el.hass = this.hass;
      });
    }
    closePop() {
      const was = this.classList.contains("open");
      this.classList.remove("open");
      if (was && this.config) this._refreshActive();
      this._popRoute = null;
      clearTimeout(this._plT);
      this._plT = setTimeout(() => {
        if (this._popRoute) return;
        const b = this.$("players"); b.innerHTML = ""; b._key = null;
        this.$("cards").innerHTML = ""; // détache les cartes (caméras, graphiques…)
        this._stack = [];
      }, 400);
    }
    _count(list) {
      const h = this.hass;
      return list.filter((e) => h.states[e] && ACTIVE_STATES.includes(h.states[e].state)).length;
    }
    _stateText(st) {
      const h = this.hass;
      try { if (h.formatEntityState) return h.formatEntityState(st); } catch (e) { /* ancien HA */ }
      return st.state + (st.attributes.unit_of_measurement ? " " + st.attributes.unit_of_measurement : "");
    }
    _updateLive() {
      const h = this.hass;
      if (!h || !this.config) return;
      const routes = this._routes();
      const items = this.$("items").children;
      routes.forEach((r, i) => {
        const el = items[i];
        if (!el) return;
        const bd = el.querySelector(".badge");
        const b = r.badge || {};
        let txt = null;
        if (b.entities && b.entities.length) {
          const n = this._count(b.entities);
          txt = n > 0 ? String(n) : null;
        } else if (b.entity && h.states[b.entity]) {
          const s = h.states[b.entity].state;
          txt = ACTIVE_STATES.includes(s) ? "" : !isNaN(parseFloat(s)) && parseFloat(s) > 0 ? String(Math.round(parseFloat(s))) : null;
        }
        let mus = 0;
        if (r.music) mus = this._playing(false).length;
        if (mus) {
          if (!bd.classList.contains("mnote")) bd.innerHTML = `<ha-icon icon="mdi:music-note"></ha-icon><em></em>`;
          bd.classList.add("mnote", "show");
          bd.classList.remove("dot");
          bd.querySelector("em").textContent = mus > 1 ? String(mus) : "";
          bd.style.background = "";
          return;
        }
        if (bd.classList.contains("mnote")) { bd.classList.remove("mnote"); bd.innerHTML = ""; }
        bd.textContent = txt || "";
        bd.classList.toggle("show", txt !== null);
        bd.classList.toggle("dot", txt === "");
        bd.style.background = b.color ? colorOf(b.color) : "";
      });
      if (this._popRoute && this._popRoute.music && this.classList.contains("open")) this._fillPlayers();
      if (this.classList.contains("open")) {
        this.shadowRoot.querySelectorAll(".tile").forEach((t) => {
          const e = t.dataset.entity;
          const st = e && h.states[e];
          t.classList.toggle("on", !!st && ACTIVE_STATES.includes(st.state));
          t.querySelector(".ts").textContent = st ? this._stateText(st) : "";
        });
        this.$("cards").querySelectorAll(".cw > *").forEach((c) => (c.hass = h));
      }
    }

    static css() {
      return `
      :host { position: fixed; top: 0; bottom: 0; left: var(--hn-l, 0px); right: var(--hn-r, 0px); pointer-events: none; z-index: 6; --accent: #26c6da; --s: 1; --icz: 24px; --lbz: 10px; --dd: 0px; --hn-top: 0px; --tl-lines: 2; --lb-lines: 2; font-family: var(--paper-font-body1_-_font-family, inherit); }
      button { font: inherit; color: inherit; border: 0; background: none; padding: 0; cursor: pointer; -webkit-tap-highlight-color: transparent; }
      .dock {
        position: absolute; left: 50%; bottom: calc(env(safe-area-inset-bottom) + 10px); transform: translateX(-50%);
        width: min(calc(100% - 16px), 640px); box-sizing: border-box; padding: 6px;
        border-radius: 28px; pointer-events: auto;
        background: linear-gradient(180deg, rgba(34,46,56,.62), rgba(14,20,28,.72));
        backdrop-filter: blur(22px) saturate(180%); -webkit-backdrop-filter: blur(22px) saturate(180%);
        border: 1px solid rgba(255,255,255,.09);
        box-shadow: 0 14px 40px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.1), inset 0 -1px 0 rgba(0,0,0,.25);
        transition: transform .35s cubic-bezier(.3,1.4,.5,1), opacity .3s;
      }
      .dock::before { content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none;
        background: radial-gradient(120% 140% at 50% -40%, rgba(255,255,255,.12), transparent 55%); }
      :host(.hidden) .dock { transform: translate(-50%, calc(100% + 30px)); opacity: 0; }
      .items { position: relative; display: flex; align-items: stretch; gap: 2px; }
      .bubble {
        position: absolute; left: 0; top: 0; border-radius: 22px; pointer-events: none; opacity: 0;
        background: radial-gradient(90% 90% at 50% 0%, color-mix(in srgb, var(--c) 45%, transparent), color-mix(in srgb, var(--c) 16%, transparent));
        box-shadow: 0 0 18px color-mix(in srgb, var(--c) 45%, transparent), inset 0 0 0 1px color-mix(in srgb, var(--c) 55%, transparent), inset 0 1px 0 rgba(255,255,255,.25);
        transition: transform .45s cubic-bezier(.34,1.45,.55,1), width .35s, height .35s, opacity .3s, background .4s, box-shadow .4s;
      }
      .it { position: relative; flex: 1 1 0; min-width: 0; min-height: calc(52px * var(--s)); padding: 4px 0; box-sizing: border-box; border-radius: 22px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; color: rgba(225,238,244,.72); transition: transform .2s, flex-grow .4s cubic-bezier(.34,1.3,.55,1); }
      :host([data-labels="active"][data-pos="bottom"]) .it.active, :host([data-labels="active"][data-pos="top"]) .it.active { flex-grow: 2.1; }
      .it.down { transform: scale(.88); }
      .it.pop-anim .ic { animation: boing .5s cubic-bezier(.3,1.6,.5,1); }
      @keyframes boing { 0% { transform: scale(.8); } 60% { transform: scale(1.18) translateY(-2px); } 100% { transform: none; } }
      .ic { position: relative; display: grid; place-items: center; width: calc(var(--icz) + 4px); height: calc(var(--icz) + 4px); flex: none; color: var(--c); filter: saturate(.75) brightness(.95); transition: filter .3s, transform .3s; }
      .ic ha-icon { --mdc-icon-size: var(--icz); }
      .ic img { width: calc(var(--icz) + 2px); height: calc(var(--icz) + 2px); object-fit: contain; border-radius: 8px; }
      .it.active .ic { filter: drop-shadow(0 0 6px color-mix(in srgb, var(--c) 80%, transparent)) saturate(1.2) brightness(1.15); transform: translateY(-1px); }
      .lb { font-size: var(--lbz); font-weight: 700; line-height: 1.15; letter-spacing: .01em; max-width: 100%; padding: 0 3px; box-sizing: border-box; text-align: center; color: #fff;
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .lb.w { white-space: normal; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: var(--lb-lines); }
      :host([data-labels="none"]) .lb, :host([data-labels="active"]) .it:not(.active) .lb { display: none; }
      .lb:empty { display: none; }
      .badge { position: absolute; top: -5px; right: -9px; min-width: calc(16px * var(--s)); height: calc(16px * var(--s)); padding: 0 4px; box-sizing: border-box; border-radius: 9px; font-size: calc(10px * var(--s)); font-weight: 800; line-height: calc(16px * var(--s)); text-align: center; color: #fff; background: #ef4444; box-shadow: 0 0 0 2px rgba(14,20,28,.9); transform: scale(0); transition: transform .3s cubic-bezier(.3,1.6,.5,1); }
      .badge.show { transform: scale(1); }
      .badge.dot { min-width: 9px; width: 9px; height: 9px; padding: 0; top: -2px; right: -4px; animation: pulse 1.8s ease-in-out infinite; }
      .badge.mnote { min-width: 20px; height: 20px; top: -8px; right: -12px; padding: 0 3px; border-radius: 10px; display: flex; align-items: center; justify-content: center; gap: 1px;
        background: linear-gradient(135deg, var(--accent), #a855f7); box-shadow: 0 0 0 2px rgba(14,20,28,.9), 0 0 10px color-mix(in srgb, var(--accent) 60%, transparent); }
      .badge.mnote.show { animation: note 1.6s ease-in-out infinite; }
      .badge.mnote ha-icon { --mdc-icon-size: 13px; display: flex; color: #fff; }
      .badge.mnote em { font-style: normal; font-size: 10px; line-height: 1; }
      .badge.mnote em:empty { display: none; }
      @keyframes note { 0%, 100% { transform: scale(1) translateY(0) rotate(0); } 25% { transform: scale(1.08) translateY(-2px) rotate(-10deg); } 50% { transform: scale(1) translateY(0) rotate(0); } 75% { transform: scale(1.08) translateY(-2px) rotate(10deg); } }
      @keyframes pulse { 50% { box-shadow: 0 0 0 2px rgba(14,20,28,.9), 0 0 0 5px rgba(239,68,68,.35); } }

      /* mobile : barre dockée tout en bas */
      :host([data-docked="1"]) .dock {
        left: 0; right: 0; bottom: 0; width: 100%; transform: none;
        padding: 6px 6px calc(env(safe-area-inset-bottom) + 6px);
        border-radius: 22px 22px 0 0; border-width: 1px 0 0 0;
        box-shadow: 0 -8px 30px rgba(0,0,0,.4), inset 0 1px 0 rgba(255,255,255,.1);
      }
      :host([data-docked="1"].hidden) .dock { transform: translateY(calc(100% + 10px)); }
      :host([data-docked="1"]) .pop { bottom: calc(env(safe-area-inset-bottom) + 74px + var(--dd)); }
      /* bureau : rail latéral */
      :host([data-pos="left"]) .dock, :host([data-pos="right"]) .dock { left: 12px; right: auto; top: 50%; bottom: auto; transform: translateY(-50%); width: calc(72px * var(--s)); padding: 6px; }
      :host([data-pos="right"]) .dock { left: auto; right: 12px; }
      :host([data-pos="left"]) .items, :host([data-pos="right"]) .items { flex-direction: column; }
      :host([data-pos="left"]) .it, :host([data-pos="right"]) .it { flex: 0 0 auto; min-height: calc(58px * var(--s)); }
      :host([data-pos="left"].hidden) .dock, :host([data-pos="right"].hidden) .dock { transform: translateY(-50%); opacity: 1; }
      :host([data-pos="hidden"]) .dock { display: none; }
      @media (min-width: 1024px) { :host([data-pos="bottom"]) .dock, :host([data-pos="top"]) .dock { width: auto; min-width: min(520px, calc(100% - 16px)); max-width: calc(100% - 16px); }
        :host([data-pos="bottom"]) .items, :host([data-pos="top"]) .items { justify-content: center; }
        :host([data-bw="auto"][data-pos="bottom"]) .dock, :host([data-bw="auto"][data-pos="top"]) .dock { min-width: 0; }
        :host([data-bw="px"][data-pos="bottom"]) .dock, :host([data-bw="px"][data-pos="top"]) .dock { width: min(var(--bw), calc(100% - 16px)); min-width: 0; }
        :host([data-bw="px"][data-pos="bottom"]) .it, :host([data-bw="px"][data-pos="top"]) .it { flex: 1 1 0 !important; } }
      @media (min-width: 1024px) { :host([data-pos="bottom"]) .it, :host([data-pos="bottom"]) .it.active, :host([data-pos="top"]) .it, :host([data-pos="top"]) .it.active { flex: 0 0 calc(76px * var(--s)); } }
      /* #8 : barre en haut, sous l'en-tête (flottante sur ordinateur, collée sur mobile) */
      :host([data-pos="top"]) .dock { top: calc(var(--hn-top) + 10px); bottom: auto; }
      :host([data-pos="top"].hidden) .dock { transform: translate(-50%, calc(-100% - 30px - var(--hn-top))); }
      :host([data-pos="top"][data-docked="1"]) .dock { top: var(--hn-top); bottom: auto; padding: 6px; border-radius: 0 0 22px 22px; border-width: 0 0 1px 0; box-shadow: 0 8px 30px rgba(0,0,0,.4), inset 0 -1px 0 rgba(255,255,255,.06); }
      :host([data-pos="top"][data-docked="1"].hidden) .dock { transform: translateY(calc(-100% - 10px - var(--hn-top))); }

      /* mini lecteur Music Assistant */
      .music { position: absolute; left: 50%; bottom: calc(env(safe-area-inset-bottom) + 84px + var(--dd)); transform: translate(-50%, 24px) scale(.96); width: min(calc(100% - 16px), 520px); pointer-events: none; opacity: 0; transition: opacity .35s, transform .45s cubic-bezier(.3,1.4,.5,1); }
      :host([data-music]) .music { pointer-events: auto; opacity: 1; transform: translate(-50%, 0); }
      /* #18 : le mini lecteur s'efface pendant qu'un panneau ou un sous-menu est ouvert */
      :host([data-music].open) .music { opacity: 0 !important; pointer-events: none !important; }
      .music holm-music-card { display: block; filter: drop-shadow(0 12px 28px rgba(0,0,0,.45)); }
      :host([data-docked="1"]) .music { bottom: calc(env(safe-area-inset-bottom) + 78px + var(--dd)); }
      :host([data-pos="top"]) .music { bottom: auto; top: calc(var(--hn-top) + 84px + var(--dd)); transform: translate(-50%, -24px) scale(.96); }
      :host([data-pos="top"][data-docked="1"]) .music { top: calc(var(--hn-top) + 76px + var(--dd)); }
      :host([data-music][data-pos="top"]) .music { transform: translate(-50%, 0); }
      :host([data-pos="top"].hidden) .music { transform: translate(-50%, calc(-140px - var(--hn-top))); }
      :host(.hidden) .music { transform: translate(-50%, 140px); }
      :host([data-pos="left"]) .music, :host([data-pos="right"]) .music, :host([data-pos="hidden"]) .music { left: auto; right: 16px; bottom: 16px; width: 380px; transform: translateY(24px); }
      :host([data-pos="right"]) .music { right: 100px; }
      :host([data-music][data-pos="left"]) .music, :host([data-music][data-pos="right"]) .music, :host([data-music][data-pos="hidden"]) .music { transform: none; }
      @media (min-width: 1024px) { :host([data-pos="bottom"]) .music { width: 460px; } }
      /* sous-menu */
      .scrim { position: absolute; inset: 0; background: rgba(4,8,12,.35); backdrop-filter: blur(3px); -webkit-backdrop-filter: blur(3px); opacity: 0; transition: opacity .25s; }
      :host(.open) .scrim { opacity: 1; pointer-events: auto; }
      .pop {
        position: absolute; left: 50%; bottom: calc(env(safe-area-inset-bottom) + 76px + var(--dd)); width: min(calc(100% - 20px), 460px); box-sizing: border-box;
        padding: 12px; border-radius: 26px; pointer-events: none; opacity: 0; display: flex; flex-direction: column;
        transform-origin: var(--ox, 50%) 100%; transform: translateX(-50%) translateY(16px) scale(.92);
        background: linear-gradient(180deg, rgba(30,42,52,.78), rgba(12,18,26,.88));
        backdrop-filter: blur(26px) saturate(180%); -webkit-backdrop-filter: blur(26px) saturate(180%);
        border: 1px solid rgba(255,255,255,.09);
        box-shadow: 0 20px 50px rgba(0,0,0,.55), inset 0 1px 0 rgba(255,255,255,.1), 0 0 0 1px color-mix(in srgb, var(--c) 18%, transparent);
        transition: opacity .22s, transform .38s cubic-bezier(.3,1.35,.5,1), width .3s;
      }
      :host(.open) .pop { opacity: 1; pointer-events: auto; transform: translateX(-50%) translateY(0) scale(1); }
      /* #8 : en haut, le sous-menu s'ouvre vers le bas */
      :host([data-pos="top"]) .pop { bottom: auto; top: calc(var(--hn-top) + 76px + var(--dd)); transform-origin: var(--ox, 50%) 0; transform: translateX(-50%) translateY(-16px) scale(.92); }
      :host([data-pos="top"][data-docked="1"]) .pop { top: calc(var(--hn-top) + 72px + var(--dd)); }
      :host([data-pos="top"].open) .pop { transform: translateX(-50%) translateY(0) scale(1); }
      :host([data-pos="left"]) .pop, :host([data-pos="right"]) .pop { bottom: auto; top: 50%; transform: translate(-50%, -50%) scale(.92); }
      :host([data-pos="left"].open) .pop, :host([data-pos="right"].open) .pop { transform: translate(-50%, -50%) scale(1); }
      .pop-h { display: flex; align-items: center; gap: 8px; margin: 2px 4px 10px; min-height: 22px; font-size: 13px; font-weight: 800; letter-spacing: .04em; text-transform: uppercase; color: rgba(225,238,244,.75); }
      .pop-h > ha-icon { --mdc-icon-size: 18px; color: var(--c); flex: none; }
      .pop-h .bk { flex: none; width: 30px; height: 30px; margin: -4px 0 -4px -4px; border-radius: 50%; display: grid; place-items: center; background: rgba(255,255,255,.08); color: #fff; transition: background .2s, transform .2s; }
      .pop-h .bk:hover { background: rgba(255,255,255,.16); }
      .pop-h .bk:active { transform: scale(.9); }
      .pop-h .bk ha-icon { --mdc-icon-size: 20px; }
      .crumbs { display: flex; align-items: center; gap: 4px; min-width: 0; overflow: hidden; white-space: nowrap; }
      .crumbs .crumb { opacity: .55; cursor: pointer; overflow: hidden; text-overflow: ellipsis; flex-shrink: 2; }
      .crumbs .crumb:hover { opacity: .85; }
      .crumbs .cur { color: #fff; overflow: hidden; text-overflow: ellipsis; }
      .crumbs .sep { font-style: normal; opacity: .4; flex: none; }
      .body { display: flex; flex-direction: column; max-height: calc(100vh - 190px - env(safe-area-inset-top)); max-height: calc(100dvh - 190px - env(safe-area-inset-top)); overflow-y: auto; overflow-x: hidden; scrollbar-width: none; margin: 0 -4px; padding: 0 4px; }
      .body::-webkit-scrollbar { display: none; }
      .body.fwd { animation: lvlF .34s cubic-bezier(.3,1.2,.5,1); }
      .body.back { animation: lvlB .34s cubic-bezier(.3,1.2,.5,1); }
      @keyframes lvlF { from { opacity: 0; transform: translateX(36px); } }
      @keyframes lvlB { from { opacity: 0; transform: translateX(-36px); } }
      .players { order: 1; display: flex; flex-direction: column; gap: 8px; max-height: min(60vh, 520px); overflow-y: auto; scrollbar-width: none; }
      .cards { order: 2; display: grid; grid-template-columns: repeat(var(--ccols, 1), minmax(0, 1fr)); gap: 10px; align-items: start; }
      @media (max-width: 520px) { .cards { gap: 8px; } }
      .grid { order: 3; }
      .pop[data-cpos="bottom"] .cards { order: 4; }
      .players[hidden], .grid[hidden], .cards[hidden] { display: none; }
      .players:not([hidden]) ~ .grid:not([hidden]), .players:not([hidden]) ~ .cards:not([hidden]) { margin-top: 12px; padding-top: 12px; border-top: 1px solid rgba(255,255,255,.08); }
      .pop[data-cpos="top"] .cards:not([hidden]) ~ .grid:not([hidden]) { margin-top: 12px; }
      .pop[data-cpos="bottom"] .grid:not([hidden]) ~ .cards:not([hidden]) { margin-top: 12px; }
      .cw { opacity: 0; transform: translateY(8px); }
      :host(.open) .cw { animation: tin .4s cubic-bezier(.3,1.3,.5,1) forwards; }
      ${Array.from({ length: 8 }, (_, i) => `:host(.open) .cw:nth-child(${i + 1}) { animation-delay: ${i * 40}ms; }`).join("\n")}
      .cw > * { display: block; --ha-card-border-radius: 18px; }
      .pop.has-cards { width: min(calc(100% - 20px), 520px); }
      .pop[data-pw="narrow"] { width: min(calc(100% - 20px), 360px); }
      .pop[data-pw="normal"] { width: min(calc(100% - 20px), 460px); }
      .pop[data-pw="large"] { width: min(calc(100% - 20px), 640px); }
      .pop[data-pw="xlarge"] { width: min(calc(100% - 20px), 860px); }
      .pop[data-pw="full"] { width: calc(100% - 20px); }
      :host([data-pos="left"]) .pop[data-pw="full"], :host([data-pos="right"]) .pop[data-pw="full"] { width: calc(100% - 120px); }
      .players holm-music-card { display: block; opacity: 0; transform: translateY(8px); }
      :host(.open) .players holm-music-card { animation: tin .4s cubic-bezier(.3,1.3,.5,1) forwards; }
      ${Array.from({ length: 8 }, (_, i) => `:host(.open) .players holm-music-card:nth-of-type(${i + 1}) { animation-delay: ${40 + i * 50}ms; }`).join("\n")}
      .pl-t { display: flex; align-items: center; gap: 8px; margin: 0 4px 2px; font-size: 12px; font-weight: 800; letter-spacing: .04em; text-transform: uppercase; color: rgba(225,238,244,.6); }
      .pl-t small { padding: 1px 7px; border-radius: 8px; background: color-mix(in srgb, var(--accent) 25%, transparent); color: #fff; font-size: 11px; }
      .eq { display: inline-flex; align-items: flex-end; gap: 2px; height: 12px; }
      .eq i { width: 3px; height: 100%; border-radius: 2px; background: var(--accent); animation: eq 1s ease-in-out infinite; transform-origin: bottom; }
      .eq i:nth-child(2) { animation-delay: -.35s; } .eq i:nth-child(3) { animation-delay: -.7s; }
      @keyframes eq { 0%, 100% { transform: scaleY(.3); } 50% { transform: scaleY(1); } }
      .pl-e { display: flex; align-items: center; gap: 10px; padding: 14px; border-radius: 18px; font-size: 13px; color: rgba(225,238,244,.7); background: rgba(255,255,255,.04); box-shadow: inset 0 0 0 1px rgba(255,255,255,.06); }
      .pl-e ha-icon { --mdc-icon-size: 26px; color: var(--accent); opacity: .8; }
      .pop.mus { width: min(calc(100% - 20px), 520px); }
      .grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
      .grid[data-n="2"], .grid[data-n="4"] { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .tile {
        position: relative; display: flex; flex-direction: column; align-items: flex-start; gap: 6px; min-width: 0; padding: 10px; border-radius: 18px; text-align: left;
        background: linear-gradient(160deg, rgba(255,255,255,.08), rgba(255,255,255,.03)); box-shadow: inset 0 0 0 1px rgba(255,255,255,.07), inset 0 1px 0 rgba(255,255,255,.06);
        opacity: 0; transform: translateY(8px); transition: transform .2s, background .3s, box-shadow .3s;
      }
      :host(.open) .tile { animation: tin .4s cubic-bezier(.3,1.3,.5,1) forwards; }
      ${Array.from({ length: 16 }, (_, i) => `:host(.open) .tile:nth-child(${i + 1}) { animation-delay: ${i * 25}ms; }`).join("\n")}
      @keyframes tin { to { opacity: 1; transform: none; } }
      .tile.down { transform: scale(.94) !important; }
      .ti { width: 36px; height: 36px; border-radius: 12px; display: grid; place-items: center; color: var(--c); background: color-mix(in srgb, var(--c) 18%, transparent); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--c) 30%, transparent); transition: background .3s, color .3s; }
      .ti ha-icon { --mdc-icon-size: 21px; }
      .tl { font-size: 12.5px; font-weight: 700; line-height: 1.22; color: #fff; max-width: 100%;
        display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: var(--tl-lines); overflow: hidden; overflow-wrap: break-word; hyphens: auto; -webkit-hyphens: auto; }
      .ts { font-size: 11px; color: rgba(225,238,244,.6); margin-top: -4px; max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .ts:empty { display: none; }
      .chev { position: absolute; top: 9px; right: 7px; --mdc-icon-size: 18px; color: rgba(255,255,255,.45); transition: transform .2s, color .2s; }
      .tile.sub:hover .chev { transform: translateX(2px); color: var(--c); }
      .tile.here { box-shadow: inset 0 0 0 1.5px color-mix(in srgb, var(--c) 70%, transparent); background: color-mix(in srgb, var(--c) 12%, transparent); }
      .tile.on { background: linear-gradient(160deg, color-mix(in srgb, var(--c) 30%, transparent), color-mix(in srgb, var(--c) 10%, transparent)); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--c) 55%, transparent), 0 6px 18px -8px var(--c); }
      .tile.on .ti { background: var(--c); color: #fff; }
      .tile.on .ts, .tile.on .chev { color: #fff; }
      /* apparence claire */
      :host([data-tone="light"]) .dock { background: linear-gradient(180deg, rgba(255,255,255,.80), rgba(236,241,245,.88)); border-color: rgba(15,30,40,.10); box-shadow: 0 14px 40px rgba(20,40,60,.18), inset 0 1px 0 rgba(255,255,255,.9); }
      :host([data-tone="light"]) .dock::before { background: radial-gradient(120% 140% at 50% -40%, rgba(255,255,255,.6), transparent 55%); }
      :host([data-tone="light"][data-docked="1"]) .dock { box-shadow: 0 -8px 30px rgba(20,40,60,.14), inset 0 1px 0 rgba(255,255,255,.9); }
      :host([data-tone="light"]) .it { color: rgba(27,39,48,.62); }
      :host([data-tone="light"]) .ic { filter: saturate(.95) brightness(.88); }
      :host([data-tone="light"]) .lb, :host([data-tone="light"]) .tl, :host([data-tone="light"]) .crumbs .cur { color: #14222b; }
      :host([data-tone="light"]) .badge, :host([data-tone="light"]) .badge.mnote { box-shadow: 0 0 0 2px rgba(255,255,255,.95); }
      :host([data-tone="light"]) .scrim { background: rgba(20,30,40,.18); }
      :host([data-tone="light"]) .pop { background: linear-gradient(180deg, rgba(255,255,255,.86), rgba(238,243,246,.92)); border-color: rgba(15,30,40,.10); box-shadow: 0 20px 50px rgba(20,40,60,.22), inset 0 1px 0 rgba(255,255,255,.9), 0 0 0 1px color-mix(in srgb, var(--c) 18%, transparent); }
      :host([data-tone="light"]) .pop-h, :host([data-tone="light"]) .pl-t { color: rgba(27,39,48,.7); }
      :host([data-tone="light"]) .pop-h .bk { background: rgba(15,30,40,.06); color: #14222b; }
      :host([data-tone="light"]) .pop-h .bk:hover { background: rgba(15,30,40,.12); }
      :host([data-tone="light"]) .players:not([hidden]) ~ .grid:not([hidden]), :host([data-tone="light"]) .players:not([hidden]) ~ .cards:not([hidden]) { border-top-color: rgba(15,30,40,.08); }
      :host([data-tone="light"]) .pl-e { color: rgba(27,39,48,.7); background: rgba(15,30,40,.03); box-shadow: inset 0 0 0 1px rgba(15,30,40,.07); }
      :host([data-tone="light"]) .tile { background: linear-gradient(160deg, rgba(255,255,255,.9), rgba(255,255,255,.6)); box-shadow: inset 0 0 0 1px rgba(15,30,40,.08), 0 2px 8px -4px rgba(20,40,60,.15); }
      :host([data-tone="light"]) .ts { color: rgba(27,39,48,.6); }
      :host([data-tone="light"]) .chev { color: rgba(27,39,48,.4); }
      :host([data-tone="light"]) .tile.on .ts, :host([data-tone="light"]) .tile.on .chev { color: color-mix(in srgb, var(--c) 55%, #0b1a22); }
      /* couleurs du thème Home Assistant */
      :host([data-tone="theme"]) .dock { background: color-mix(in srgb, var(--card-background-color, #1c1c1c) 84%, transparent); border-color: var(--divider-color, rgba(127,127,127,.25)); box-shadow: 0 14px 40px rgba(0,0,0,.28); }
      :host([data-tone="theme"]) .dock::before { background: none; }
      :host([data-tone="theme"]) .it, :host([data-tone="theme"]) .pop-h, :host([data-tone="theme"]) .pl-t, :host([data-tone="theme"]) .ts, :host([data-tone="theme"]) .chev, :host([data-tone="theme"]) .pl-e { color: var(--secondary-text-color, #888); }
      :host([data-tone="theme"]) .lb, :host([data-tone="theme"]) .tl, :host([data-tone="theme"]) .crumbs .cur { color: var(--primary-text-color, #222); }
      :host([data-tone="theme"]) .ic { filter: none; }
      :host([data-tone="theme"]) .badge, :host([data-tone="theme"]) .badge.mnote { box-shadow: 0 0 0 2px var(--card-background-color, #1c1c1c); }
      :host([data-tone="theme"]) .pop { background: color-mix(in srgb, var(--card-background-color, #1c1c1c) 94%, transparent); border-color: var(--divider-color, rgba(127,127,127,.25)); box-shadow: 0 20px 50px rgba(0,0,0,.3), 0 0 0 1px color-mix(in srgb, var(--c) 18%, transparent); }
      :host([data-tone="theme"]) .pop-h .bk { background: color-mix(in srgb, var(--primary-text-color, #888) 8%, transparent); color: var(--primary-text-color, #222); }
      :host([data-tone="theme"]) .players:not([hidden]) ~ .grid:not([hidden]), :host([data-tone="theme"]) .players:not([hidden]) ~ .cards:not([hidden]) { border-top-color: var(--divider-color, rgba(127,127,127,.25)); }
      :host([data-tone="theme"]) .pl-e { background: color-mix(in srgb, var(--primary-text-color, #888) 4%, transparent); box-shadow: inset 0 0 0 1px var(--divider-color, rgba(127,127,127,.2)); }
      :host([data-tone="theme"]) .tile { background: color-mix(in srgb, var(--primary-text-color, #888) 5%, transparent); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--primary-text-color, #888) 10%, transparent); }
      :host([data-tone="theme"]) .tile.on .ts, :host([data-tone="theme"]) .tile.on .chev { color: var(--primary-text-color, #222); }
      @media (prefers-reduced-motion: reduce) { * { transition: none !important; animation: none !important; } .tile, .cw { opacity: 1; transform: none; } }`;
    }
  }
  if (!customElements.get("holm-navbar-bar")) customElements.define("holm-navbar-bar", HolmNavbarBar);

  // ------------------------------------------------------------------
  //  Carte (posée dans chaque vue)
  // ------------------------------------------------------------------
  class HolmNavbarCard extends HTMLElement {
    static getConfigElement() {
      return document.createElement("holm-navbar-card-editor");
    }
    static getStubRoutes(hass) {
      const l = langOf(null, hass);
      return [
        { label: tr(l, "home"), icon: "mdi:home", url: "/lovelace/0", color: "#26c6da" },
        { label: tr(l, "lights"), icon: "mdi:lightbulb-group", url: "/lovelace/1", color: "#ffca28" },
      ];
    }
    // nouvelle carte : reprend la barre existante (de ce tableau de bord, sinon une barre partagée) au lieu de créer une maître de plus
    static async getStubConfig(hass) {
      const base = { type: "custom:holm-navbar-card" };
      try {
        if (hass && hass.callWS) {
          const timeout = new Promise((r) => setTimeout(() => r("timeout"), 2500));
          const res = await Promise.race([(async () => {
            try { if (findMaster(await lovelaceOf(hass, dashOf()))) return base; } catch (e) { /* tableau de bord illisible */ }
            const ids = await listIds(hass);
            if (ids.size) return { ...base, navbar_id: [...ids.keys()][0] };
            return null;
          })(), timeout]);
          if (res && res !== "timeout") return res;
        }
      } catch (e) { /* configuration par défaut */ }
      return { ...base, routes: HolmNavbarCard.getStubRoutes(hass) };
    }
    setConfig(config) {
      this._config = { ...config };
      if (!this.shadowRoot) this.attachShadow({ mode: "open" });
      this._routesKey = null;
      this._syncMode();
      this._apply();
    }
    getCardSize() {
      return 0;
    }
    getGridOptions() {
      return { columns: 12, rows: "auto" };
    }
    set hass(hass) {
      this._hass = hass;
      if (store.bar && store.owner === this) store.bar.hassUpdate = hass;
      this._syncMode();
      if (!this._applied) this._apply();
    }
    set editMode(v) {
      this._editFlag = v;
      this._syncMode();
    }
    connectedCallback() {
      this._syncMode();
      this._apply();
      this._poll = setInterval(() => this._syncMode(), 800);
    }
    disconnectedCallback() {
      clearInterval(this._poll);
      if (store.owner === this) store.owner = null;
    }
    // #10 : les conteneurs Home Assistant de la carte (hui-card, carte conditionnelle). Quand une condition de visibilité
    // n'est plus remplie, Home Assistant masque le conteneur et retire la carte : la barre se règle sur ce conteneur.
    _hosts() {
      const out = [];
      let n = this;
      for (let i = 0; i < 40 && n; i++) {
        if (n.tagName && /^HUI-(CARD|CONDITIONAL-CARD)$/.test(n.tagName)) out.push(n);
        if (n.tagName === "HUI-ROOT") break;
        n = n.parentNode || n.host;
      }
      return out;
    }
    _isPreview() {
      let n = this;
      for (let i = 0; i < 14 && n; i++) {
        if (n.tagName && /card-preview|hui-dialog-edit-card|card-editor|hui-card-picker/i.test(n.tagName)) return true;
        n = n.parentNode || n.host;
      }
      return !!this.preview;
    }
    _isEditing() {
      if (this._editFlag) return true;
      let n = this;
      for (let i = 0; i < 60 && n; i++) {
        if (n.tagName === "HUI-ROOT") return !!(n.lovelace && n.lovelace.editMode);
        n = n.parentNode || n.host;
      }
      return false;
    }
    _syncMode() {
      if (!this.shadowRoot || !this._config) return;
      const mode = this._isPreview() ? "preview" : this._isEditing() ? "edit" : "live";
      if (mode !== "preview") store.editing = mode === "edit";
      if (mode === "live" && this.isConnected) { const h = this._hosts(); if (h.length) store.hosts = h; }
      if (store.bar) store.bar._checkScope();
      if (mode === this._mode && this._routesKey === JSON.stringify(this._config.routes || null)) return;
      this._mode = mode;
      this._routesKey = JSON.stringify(this._config.routes || null);
      this._renderSelf();
    }
    _renderSelf() {
      const mode = this._mode || "live";
      if (mode === "live") {
        this.shadowRoot.innerHTML = `<style>:host{display:block;height:0;margin:0!important}</style>`;
        return;
      }
      const master = this._config && this._config.routes && this._config.routes.length;
      const cid = idOf(this._config);
      const src = master ? this._config : (cid ? store.cfg["id:" + cid] : store.cfg[dashOf()]) || {};
      const l = langOf(src, this._hass);
      const icons = (src.routes || []).map((r) => `<span style="color:${esc(colorOf(r.color || r.icon_color, "#26c6da"))}">${r.image ? `<img src="${esc(r.image)}">` : `<ha-icon icon="${esc(r.icon || "mdi:circle-outline")}"></ha-icon>`}</span>`).join("");
      this.shadowRoot.innerHTML = `<style>
        :host{display:block}
        .p{padding:12px 14px;border-radius:20px;background:linear-gradient(180deg,rgba(34,46,56,.8),rgba(14,20,28,.9));border:1px dashed rgba(38,198,218,.55);color:#e6f2f5;font:600 13px system-ui,sans-serif}
        .h{display:flex;align-items:center;gap:8px;margin-bottom:8px}.h ha-icon{color:#26c6da;--mdc-icon-size:20px}
        .h small{font-weight:500;opacity:.65;margin-left:auto}
        .r{display:flex;gap:10px;flex-wrap:wrap;padding:8px 10px;border-radius:16px;background:rgba(255,255,255,.05)}
        .r ha-icon{--mdc-icon-size:20px}.r img{width:20px;height:20px;object-fit:contain}
        .n{margin-top:8px;font-weight:500;font-size:12px;opacity:.7}
      </style>
      <div class="p"><div class="h"><ha-icon icon="mdi:dock-bottom"></ha-icon>${tr(l, "preview_title")}<small>${master ? tr(l, "master") : tr(l, "common")}</small></div>
      <div class="r">${icons || `<i style='opacity:.6'>${tr(l, "no_tabs")}</i>`}</div>
      <div class="n">${mode === "edit" ? (master ? tr(l, "edit_master") : tr(l, "edit_common")) : tr(l, "preview_note")}</div></div>`;
    }
    _subscribe() {
      if (store.sub || !this._hass || !this._hass.connection) return;
      store.sub = true;
      this._hass.connection.subscribeEvents(() => { Object.keys(store.cfg).forEach((k) => (store.cfg[k].ts = 0)); if (store.owner) store.owner._apply(true); }, "lovelace_updated").catch(() => { store.sub = false; });
    }
    async _resolve(dash) {
      const id = idOf(this._config);
      if (this._config.routes && this._config.routes.length) {
        store.cfg[dash] = { ...this._config, ts: Date.now() };
        if (id) { store.cfg["id:" + id] = { ...this._config, ts: Date.now() }; lsSet("holm-navbar:" + id, this._config); }
        return this._config;
      }
      if (id) return this._resolveId(id, dash);
      const c = store.cfg[dash];
      if (c && Date.now() - c.ts < 60000) return c;
      if (!this._hass) return c || null;
      try {
        const found = findMaster(await lovelaceOf(this._hass, dash));
        if (found) store.cfg[dash] = { ...found, ts: Date.now() };
        this._subscribe();
        return store.cfg[dash] || null;
      } catch (e) {
        return c || null;
      }
    }
    // barre partagée par identifiant (navbar_id), éventuellement définie dans un autre tableau de bord
    async _resolveId(id, dash) {
      const key = "id:" + id, c = store.cfg[key];
      if (c && Date.now() - c.ts < 60000) return c;
      if (!this._hass) return c || lsGet("holm-navbar:" + id);
      // affichage immédiat depuis la dernière configuration connue, puis vérification en arrière-plan
      if (!c) {
        const cached = lsGet("holm-navbar:" + id);
        if (cached) { store.cfg[key] = { ...cached, ts: 0 }; this._lookup(id, dash).then((f) => { const { ts, ...ff } = f || {}; if (f && JSON.stringify(ff) !== JSON.stringify(cached)) this._apply(true); }); return store.cfg[key]; }
      }
      return (await this._lookup(id, dash)) || c || null;
    }
    async _lookup(id, dash) {
      if (store.looking && store.looking[id]) return store.looking[id];
      store.looking = store.looking || {};
      const run = (async () => {
        const dashes = dashboardsOf(this._hass), order = [dash, ...dashes.filter((d) => d !== dash)];
        const last = (lsGet("holm-navbar:where") || {})[id];
        if (last) order.splice(order.indexOf(last) > 0 ? order.indexOf(last) : 0, 0, last);
        for (const d of [...new Set(order)]) {
          try {
            const found = findMaster(await lovelaceOf(this._hass, d), id);
            if (found) {
              store.cfg["id:" + id] = { ...found, ts: Date.now() };
              lsSet("holm-navbar:" + id, found);
              lsSet("holm-navbar:where", { ...(lsGet("holm-navbar:where") || {}), [id]: d });
              this._subscribe();
              return store.cfg["id:" + id];
            }
          } catch (e) { /* tableau de bord inaccessible, en YAML ou automatique */ }
        }
        this._subscribe();
        return null;
      })();
      store.looking[id] = run;
      try { return await run; } finally { delete store.looking[id]; }
    }
    async _apply(force) {
      if (!this._config || !this.isConnected || this._isPreview()) return;
      const dash = dashOf();
      const cfg = await this._resolve(dash);
      if (!cfg || !this.isConnected) return;
      this._applied = true;
      const local = this._config.routes ? {} : pick(this._config, idOf(this._config) ? LOCAL_KEYS_ID : LOCAL_KEYS);
      const { ts, ...base } = cfg;
      const full = { ...DEFAULTS, ...base, ...local };
      if (!store.bar) {
        store.bar = document.createElement("holm-navbar-bar");
        document.body.appendChild(store.bar);
      }
      store.owner = this;
      const prevKey = store.bar._cfgKey;
      // le tableau de bord fait partie de la clé : même configuration sur deux tableaux de bord = deux contextes (#7)
      const key = dash + "|" + JSON.stringify(full);
      if (force || prevKey !== key) {
        store.bar._cfgKey = key;
        store.bar.setup(full, this._hass, dash);
      } else {
        store.bar.dash = dash;
        store.bar.hass = this._hass;
        store.bar.render();
        store.bar._checkScope();
      }
    }
  }
  // état de Home Assistant tel que le frontend le connaît (#19)
  const liveHass = () => { const ha = document.querySelector("home-assistant"); return (ha && ha.hass && ha.hass.states) ? ha.hass : null; };
  const pick = (o, keys) => Object.fromEntries(keys.filter((k) => o[k] !== undefined).map((k) => [k, o[k]]));
  // réglages qu'une carte « fille » peut garder pour sa vue ; avec navbar_id, aussi la couleur, l'apparence, la vibration et les lignes
  const LOCAL_KEYS = ["labels", "desktop_position", "mobile_style", "auto_hide", "size"];
  const LOCAL_KEYS_ID = [...LOCAL_KEYS, "accent", "theme", "haptic", "label_lines"];
  const idOf = (c) => (c && (c.navbar_id || "").toString().trim()) || null;
  const lsGet = (k) => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* stockage indisponible */ } };
  // cherche dans une configuration Lovelace la carte maître (avec onglets), éventuellement d'un identifiant donné
  const findMaster = (lc, id) => {
    const stack = [lc];
    for (let i = 0; i < 200000 && stack.length; i++) {
      const n = stack.pop();
      if (Array.isArray(n)) n.forEach((x) => stack.push(x));
      else if (n && typeof n === "object") {
        if (n.type === "custom:holm-navbar-card" && Array.isArray(n.routes) && n.routes.length && (!id || idOf(n) === id)) return n;
        Object.values(n).forEach((x) => x && typeof x === "object" && stack.push(x));
      }
    }
    return null;
  };
  // tableaux de bord accessibles à l'utilisateur (aussi pour les comptes non administrateurs)
  const dashboardsOf = (hass) => {
    const out = new Set(["lovelace"]);
    Object.values((hass && hass.panels) || {}).forEach((p) => { if (p && p.component_name === "lovelace" && p.url_path) out.add(p.url_path); });
    return [...out];
  };
  const lovelaceOf = (hass, dash) => hass.callWS({ type: "lovelace/config", url_path: dash === "lovelace" ? null : dash });
  // toutes les barres maîtres avec identifiant, tous tableaux de bord confondus (pour l'éditeur)
  const listIds = async (hass) => {
    const ids = new Map();
    for (const d of dashboardsOf(hass)) {
      try {
        const lc = await lovelaceOf(hass, d), stack = [lc];
        for (let i = 0; i < 200000 && stack.length; i++) {
          const n = stack.pop();
          if (Array.isArray(n)) n.forEach((x) => stack.push(x));
          else if (n && typeof n === "object") {
            if (n.type === "custom:holm-navbar-card" && Array.isArray(n.routes) && n.routes.length && idOf(n) && !ids.has(idOf(n))) ids.set(idOf(n), d);
            Object.values(n).forEach((x) => x && typeof x === "object" && stack.push(x));
          }
        }
      } catch (e) { /* tableau de bord en mode YAML ou automatique */ }
    }
    return ids;
  };
  const getAt = (o, path) => path.reduce((a, k) => (a == null ? a : a[k]), o);

  // ------------------------------------------------------------------
  //  Éditeur visuel
  // ------------------------------------------------------------------
  class HolmNavbarCardEditor extends HTMLElement {
    constructor() {
      super();
      this._open = new Set();
      this._picker = null; // chemin de l'élément dont le sélecteur de carte est ouvert
    }
    t(key, ...a) { return tr(langOf(this._config, this._hass), key, ...a); }
    setConfig(config) {
      // HA gèle (deepFreeze) la config reçue : on travaille toujours sur une copie
      const j = JSON.stringify(config || {});
      if (j === this._sent) return; // écho de notre propre modification : rien à reconstruire
      this._config = JSON.parse(j);
      this._sent = j;
      if (!this._self) this._render();
    }
    set hass(hass) {
      this._hass = hass;
      this.querySelectorAll("ha-form, hui-card-element-editor, hui-card-picker").forEach((f) => (f.hass = hass));
      if (!this._done) this._render();
    }
    set lovelace(l) {
      // HA passe la LovelaceConfig du tableau de bord ; le sélecteur de cartes a besoin de .views
      this._lovelace = l && Array.isArray(l.views) ? l : l && l.config && Array.isArray(l.config.views) ? l.config : { views: [] };
      this.querySelectorAll("hui-card-element-editor, hui-card-picker").forEach((f) => (f.lovelace = l));
    }
    // rerender : true = tout l'éditeur ; un chemin (["routes", 1, …]) = seulement le panneau de cet élément
    _update(fn, rerender) {
      const c = JSON.parse(JSON.stringify(this._config));
      fn(c);
      this._config = c;
      this._sent = JSON.stringify(c);
      this._self = true;
      this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: JSON.parse(this._sent) }, bubbles: true, composed: true }));
      clearTimeout(this._selfT);
      this._selfT = setTimeout(() => (this._self = false), 400);
      if (Array.isArray(rerender)) this._refresh(rerender);
      else if (rerender) this._render();
    }
    // reconstruit uniquement le panneau d'un onglet / d'une tuile (beaucoup plus rapide que tout l'éditeur)
    _refresh(path) {
      if (path.length < 2) return this._render();
      const old = this._panels && this._panels.get(path.join("."));
      const parent = getAt(this._config, path.slice(0, -1));
      const idx = path[path.length - 1];
      if (!old || !old.isConnected || !Array.isArray(parent) || !parent[idx]) return this._render();
      const frag = document.createDocumentFragment();
      this._itemPanel(frag, path, parent[idx], (path.length - 2) / 2, idx, parent.length);
      old.replaceWith(frag);
    }
    _form(schema, data, onChange) {
      const f = document.createElement("ha-form");
      f.hass = this._hass;
      f.schema = schema;
      f.data = data;
      f.computeLabel = (s) => (s.name ? this.t("f_" + s.name) : "");
      f.addEventListener("value-changed", (ev) => { ev.stopPropagation(); f.data = ev.detail.value; onChange(ev.detail.value); });
      return f;
    }
    _btn(icon, title, fn) {
      const b = document.createElement("ha-icon-button");
      b.label = title;
      b.innerHTML = `<ha-icon icon="${icon}"></ha-icon>`;
      b.addEventListener("click", (e) => { e.stopPropagation(); fn(); });
      return b;
    }
    // panneau repliable dont le contenu n'est construit qu'à la première ouverture
    _panel(key, header, build) {
      const p = document.createElement("ha-expansion-panel");
      p.outlined = true;
      p.expanded = this._open.has(key);
      let built = false;
      const fill = () => { if (built || !build) return; built = true; const el = build(); if (el) p.appendChild(el); };
      // le contenu est construit AVANT que le panneau mesure sa hauteur (sinon il déborde par-dessus les lignes suivantes)
      p.addEventListener("expanded-will-change", (e) => { if (e.target === p && e.detail.expanded) fill(); });
      p.addEventListener("expanded-changed", (e) => {
        if (e.target !== p) return;
        if (e.detail.expanded) {
          this._open.add(key); fill();
          // filet de sécurité : hauteur libérée une fois l'animation passée
          setTimeout(() => { const box = p.shadowRoot && p.shadowRoot.querySelector(".container"); if (box && p.expanded) { box.style.removeProperty("height"); box.style.overflow = "initial"; } }, 400);
        } else this._open.delete(key);
      });
      header.slot = "header";
      p.appendChild(header);
      if (p.expanded) fill();
      return p;
    }
    _itemFromForm(v, old) {
      const o = { ...old };
      // roue des couleurs : si elle a bougé, elle l'emporte sur le champ texte
      const picked = toHex(v.color_pick);
      if (picked && picked !== toHex(toRgb(old.color || old.icon_color))) v = { ...v, color: picked };
      ["label", "icon", "url", "entity", "color", "image", "id"].forEach((k) => { if (v[k] === "" || v[k] == null) delete o[k]; else o[k] = v[k]; });
      const act = v.action || "navigate";
      if (act === "navigate") delete o.tap_action;
      else o.tap_action = act === "perform-action" ? { action: act, perform_action: v.perform_action || "" } : { action: act };
      if ("badge_entities" in v) {
        if (v.badge_entities && v.badge_entities.length) o.badge = { ...(old.badge || {}), entities: v.badge_entities };
        else if (o.badge) { delete o.badge.entities; if (!Object.keys(o.badge).length) delete o.badge; }
      }
      if ("music" in v) { if (v.music) o.music = true; else delete o.music; }
      if ("users" in v) { if (v.users && v.users.length) o.users = v.users; else delete o.users; }
      if ("hide_tile" in v) { if (v.hide_tile) o.hide_tile = true; else delete o.hide_tile; }
      delete o.icon_color;
      return o; // sous-menu et cartes conservés tels quels depuis la config courante
    }
    _formData(it) {
      return {
        label: it.label || "", icon: it.icon || "", id: it.id || "", url: it.url || "", entity: it.entity || "", image: it.image || "",
        color: it.color || it.icon_color || "",
        color_pick: toRgb(it.color || it.icon_color) || undefined,
        action: (it.tap_action && it.tap_action.action) || "navigate",
        perform_action: (it.tap_action && it.tap_action.perform_action) || "",
        badge_entities: (it.badge && it.badge.entities) || [],
        users: it.users || [],
        music: !!it.music,
        hide_tile: !!it.hide_tile,
      };
    }
    _head(item, fallback, buttons) {
      const hd = document.createElement("div");
      hd.className = "hn-row";
      const t = document.createElement("div");
      t.className = "t";
      const ref = (it) => {
        const extra = [];
        if (it.popup && it.popup.length) extra.push(this.t("n_sub", it.popup.length));
        if (it.cards && it.cards.length) extra.push(this.t("n_cards", it.cards.length));
        if (it.hide_tile) extra.push(this.t("hidden_tile"));
        t.innerHTML = `<ha-icon icon="${esc(it.icon || "mdi:circle-outline")}" style="color:${esc(colorOf(it.color || it.icon_color, "#26c6da"))}"></ha-icon><span>${esc(it.label || it.url || fallback)}</span>${extra.length ? ` <small>· ${extra.join(" · ")}</small>` : ""}`;
      };
      ref(item);
      hd.append(t, ...buttons);
      hd._ref = ref;
      return hd;
    }
    async _ensureCardEditors() {
      if (customElements.get("hui-card-element-editor") && customElements.get("hui-card-picker")) return true;
      if (this._loadingEditors) return false;
      this._loadingEditors = true;
      try {
        // l'éditeur de la carte « pile verticale » charge le sélecteur et l'éditeur de cartes de HA
        const helpers = await window.loadCardHelpers();
        const stack = await helpers.createCardElement({ type: "vertical-stack", cards: [] });
        if (stack && stack.constructor.getConfigElement) await stack.constructor.getConfigElement();
        await Promise.race([
          Promise.all([customElements.whenDefined("hui-card-element-editor"), customElements.whenDefined("hui-card-picker")]),
          new Promise((r) => setTimeout(r, 4000)),
        ]);
      } catch (e) { /* éditeur YAML seul */ }
      this._loadingEditors = false;
      if (this._waitingEditors) { this._waitingEditors = false; this._render(); }
      return true;
    }
    _itemSchema(isSub) {
      const ACTIONS = [
        { value: "navigate", label: this.t("a_navigate") }, { value: "toggle", label: this.t("a_toggle") },
        { value: "more-info", label: this.t("a_more_info") }, { value: "perform-action", label: this.t("a_perform") },
      ];
      return [
        { type: "grid", name: "", schema: [{ name: "label", selector: { text: {} } }, { name: "icon", selector: { icon: {} } }] },
        { name: "url", selector: { navigation: {} } },
        { type: "grid", name: "", schema: [{ name: "color_pick", selector: { color_rgb: {} } }, { name: "color", selector: { text: {} } }] },
        { name: "action", selector: { select: { mode: "dropdown", options: ACTIONS } } },
        { type: "expandable", name: "", title: isSub ? this.t("exp_tile") : this.t("exp_tab"), schema: isSub
          ? [{ name: "entity", selector: { entity: {} } }, { name: "perform_action", selector: { text: {} } }, { name: "id", selector: { text: {} } }, { name: "hide_tile", selector: { boolean: {} } }]
          : [{ name: "id", selector: { text: {} } }, { name: "music", selector: { boolean: {} } }, { name: "badge_entities", selector: { entity: { multiple: true } } }, { name: "image", selector: { text: {} } }, { name: "users", selector: { text: { multiple: true } } }, { name: "entity", selector: { entity: {} } }, { name: "perform_action", selector: { text: {} } }] },
      ];
    }
    // un onglet (depth 0) ou une tuile de sous-menu (depth ≥ 1), avec son sous-menu et ses cartes
    _itemPanel(container, path, item, depth, idx, count) {
      const key = path.join(".");
      const parentPath = path.slice(0, -1);
      const scope = depth > 0 ? parentPath.slice(0, -1) : true; // tuile : on reconstruit l'élément parent ; onglet : tout
      const move = (d) => this._update((cc) => { const a = getAt(cc, parentPath); const j = idx + d; if (j < 0 || j >= a.length) return; a.splice(j, 0, a.splice(idx, 1)[0]); }, scope);
      const head = this._head(item, depth === 0 ? this.t("tab_n", idx + 1) : this.t("item_n", idx + 1), [
        this._btn("mdi:arrow-up", this.t("up"), () => idx > 0 && move(-1)),
        this._btn("mdi:arrow-down", this.t("down"), () => idx < count - 1 && move(1)),
        this._btn("mdi:delete-outline", this.t("del"), () => this._update((cc) => {
          const a = getAt(cc, parentPath); a.splice(idx, 1);
          if (depth > 0 && !a.length) delete getAt(cc, parentPath.slice(0, -1)).popup;
        }, scope)),
      ]);
      const p = this._panel(key, head, () => this._itemBody(path, depth, head));
      (this._panels = this._panels || new Map()).set(key, p);
      container.appendChild(p);
    }
    _itemBody(path, depth, head) {
      const key = path.join(".");
      const parentPath = path.slice(0, -1);
      const idx = path[path.length - 1];
      const item = getAt(this._config, path) || {};
      const inner = document.createElement("div");
      inner.className = "hn-in";
      inner.appendChild(this._form(this._itemSchema(depth > 0), this._formData(item), (v) => {
        this._update((cc) => { const parent = getAt(cc, parentPath); parent[idx] = this._itemFromForm(v, parent[idx]); head._ref(parent[idx]); });
      }));
      if (depth < MAX_DEPTH) {
        const sub = document.createElement("div");
        sub.className = "hn-sub";
        const opens = depth === 0 ? (item.url ? this.t("sub_hold_tab") : this.t("sub_tap_tab"))
          : (item.url || (item.tap_action && item.tap_action.action) ? this.t("sub_hold_tile") : this.t("sub_tap_tile"));
        sub.innerHTML = `<div class="hn-subt"><ha-icon icon="mdi:view-grid-outline"></ha-icon>${this.t("sub_title")}</div><div class="hn-subh">${opens}</div>`;
        (item.popup || []).forEach((s, j) => this._itemPanel(sub, path.concat("popup", j), s, depth + 1, j, item.popup.length));
        const add = document.createElement("button");
        add.className = "hn-add";
        add.innerHTML = `<ha-icon icon="mdi:plus"></ha-icon>${this.t("add_sub")}`;
        add.addEventListener("click", () => {
          const j = (item.popup || []).length;
          this._open.add(key);
          this._open.add(path.concat("popup", j).join("."));
          this._update((cc) => { const it = getAt(cc, path); it.popup = it.popup || []; it.popup.push({ label: "", icon: "mdi:star-outline" }); }, path);
        });
        sub.appendChild(add);
        inner.appendChild(sub);
      }
      inner.appendChild(this._cardsEditor(path, item));
      return inner;
    }
    // cartes Lovelace du panneau, avec le sélecteur et l'éditeur de cartes de Home Assistant
    _cardsEditor(path, item) {
      const key = path.join(".");
      const box = document.createElement("div");
      box.className = "hn-sub hn-cards";
      box.innerHTML = `<div class="hn-subt"><ha-icon icon="mdi:cards-outline"></ha-icon>${this.t("cards_title")}</div><div class="hn-subh">${this.t("cards_hint")}</div>`;
      const cards = item.cards || [];
      const ready = customElements.get("hui-card-element-editor") && customElements.get("hui-card-picker");
      if (!ready && (cards.length || this._picker === key)) {
        const w = document.createElement("div");
        w.className = "hn-note";
        w.textContent = this.t("loading");
        box.appendChild(w);
        this._waitingEditors = true;
        this._ensureCardEditors();
      }
      if (cards.length) {
        const cols = Math.max(1, Math.min(3, parseInt(item.cards_columns, 10) || 1));
        const schema = [{ type: "grid", name: "", schema: [
          { name: "panel_width", selector: { select: { mode: "dropdown", options: ["auto", "narrow", "normal", "large", "xlarge", "full"].map((v) => ({ value: v, label: this.t("o_pw_" + v) })) } } },
          { name: "cards_columns", selector: { select: { mode: "dropdown", options: [1, 2, 3].map((n) => ({ value: String(n), label: this.t("o_cols", n) })) } } },
        ] }];
        if (item.popup && item.popup.length) schema.push({ name: "cards_position", selector: { select: { mode: "dropdown", options: [{ value: "top", label: this.t("o_pos_top") }, { value: "bottom", label: this.t("o_below") }] } } });
        const hint = document.createElement("div");
        hint.className = "hn-subh";
        hint.textContent = this.t("size_hint");
        box.appendChild(hint);
        box.appendChild(this._form(schema,
          { panel_width: item.panel_width || "auto", cards_columns: String(cols), cards_position: item.cards_position === "bottom" ? "bottom" : "top" },
          (v) => {
            const colsChanged = String(v.cards_columns || "1") !== String(cols);
            this._update((cc) => {
              const it = getAt(cc, path);
              if (v.cards_position === "bottom") it.cards_position = "bottom"; else delete it.cards_position;
              if (v.panel_width && v.panel_width !== "auto") it.panel_width = v.panel_width; else delete it.panel_width;
              const n = parseInt(v.cards_columns, 10);
              if (n > 1) it.cards_columns = n; else { delete it.cards_columns; delete it.cards_size; }
            }, colsChanged ? path : false);
          }));
      }
      const cols = Math.max(1, Math.min(3, parseInt(item.cards_columns, 10) || 1));
      const sizeOps = (cc, fn) => { const it = getAt(cc, path); if (!it.cards_size) return; fn(it.cards_size); while (it.cards_size.length && !it.cards_size[it.cards_size.length - 1]) it.cards_size.pop(); if (!it.cards_size.some(Boolean)) delete it.cards_size; };
      cards.forEach((cfg, k) => {
        const ckey = `${key}.c${k}`;
        const move = (d) => this._update((cc) => {
          const a = getAt(cc, path).cards; const j = k + d; if (j < 0 || j >= a.length) return;
          a.splice(j, 0, a.splice(k, 1)[0]);
          sizeOps(cc, (sz) => { while (sz.length < a.length) sz.push(null); sz.splice(j, 0, sz.splice(k, 1)[0]); });
        }, path);
        const hd = document.createElement("div");
        hd.className = "hn-row";
        const tt = document.createElement("div");
        tt.className = "t";
        tt.innerHTML = `<ha-icon icon="mdi:card-outline" style="color:#26c6da"></ha-icon><span>${esc(String(cfg.type || "?").replace(/^custom:/, ""))}</span>${cfg.title || cfg.name ? ` <small>· ${esc(cfg.title || cfg.name)}</small>` : ""}`;
        let ed = null;
        const mode = this._btn("mdi:code-braces", this.t("code_editor"), () => {
          if (!ed || !ed.toggleMode) return;
          ed.toggleMode();
        });
        hd.append(tt, mode,
          this._btn("mdi:arrow-up", this.t("up"), () => k > 0 && move(-1)),
          this._btn("mdi:arrow-down", this.t("down"), () => k < cards.length - 1 && move(1)),
          this._btn("mdi:delete-outline", this.t("del"), () => this._update((cc) => {
            const it = getAt(cc, path); it.cards.splice(k, 1);
            sizeOps(cc, (sz) => sz.splice(k, 1));
            if (!it.cards.length) { ["cards", "cards_position", "cards_columns", "cards_size", "panel_width"].forEach((x) => delete it[x]); }
          }, path)));
        // l'éditeur de la carte (coûteux) n'est créé qu'à l'ouverture de son panneau
        const p = this._panel(ckey, hd, () => {
        const inner = document.createElement("div");
        inner.className = "hn-in";
        if (cols > 1) {
          const cur = (item.cards_size && item.cards_size[k] && item.cards_size[k].span) || 1;
          const opts = [];
          for (let n = 1; n < cols; n++) opts.push({ value: String(n), label: this.t("o_span", n) });
          opts.push({ value: "full", label: this.t("o_span_full") });
          inner.appendChild(this._form([{ name: "span", selector: { select: { mode: "dropdown", options: opts } } }],
            { span: cur === "full" || +cur >= cols ? "full" : String(cur) },
            (v) => this._update((cc) => {
              const it = getAt(cc, path);
              it.cards_size = it.cards_size || [];
              while (it.cards_size.length <= k) it.cards_size.push(null);
              it.cards_size[k] = v.span && v.span !== "1" ? { span: v.span === "full" ? "full" : +v.span } : null;
              sizeOps(cc, () => {});
            })));
        }
        if (customElements.get("hui-card-element-editor")) {
          ed = document.createElement("hui-card-element-editor");
          ed.hass = this._hass;
          ed.lovelace = this._lovelace || { views: [] };
          ed.value = JSON.parse(JSON.stringify(cfg));
          ed.addEventListener("config-changed", (e) => {
            e.stopPropagation();
            const nc = e.detail && e.detail.config;
            if (!nc) return;
            this._update((cc) => { getAt(cc, path).cards[k] = nc; });
          });
          ed.addEventListener("GUImode-changed", (e) => {
            e.stopPropagation();
            mode.label = e.detail && e.detail.guiMode === false ? this.t("visual_editor") : this.t("code_editor");
            mode.innerHTML = `<ha-icon icon="${e.detail && e.detail.guiMode === false ? "mdi:list-box-outline" : "mdi:code-braces"}"></ha-icon>`;
          });
          inner.appendChild(ed);
        }
        return inner;
        });
        box.appendChild(p);
      });
      const addCard = (nc) => {
        const n = (getAt(this._config, path).cards || []).length;
        this._picker = null;
        this._open.add(key);
        this._open.add(`${key}.c${n}`);
        this._update((cc) => { const it = getAt(cc, path); it.cards = it.cards || []; it.cards.push(nc); }, path);
      };
      const addBtn = () => {
        const add = document.createElement("button");
        add.className = "hn-add";
        add.innerHTML = `<ha-icon icon="mdi:plus"></ha-icon>${this.t("add_card")}`;
        add.addEventListener("click", () => { this._picker = key; picker = this._fastPicker(key, addCard, () => { this._picker = null; picker.replaceWith(addBtn()); }); add.replaceWith(picker); });
        return add;
      };
      let picker = null;
      if (this._picker === key) { picker = this._fastPicker(key, addCard, () => { this._picker = null; picker.replaceWith(addBtn()); }); box.appendChild(picker); }
      else box.appendChild(addBtn());
      return box;
    }
    // sélecteur de cartes rapide : liste filtrable des types (sans aperçus), avec repli sur le sélecteur complet de HA
    _fastPicker(key, onPick, onCancel) {
      const wrap = document.createElement("div");
      wrap.className = "hn-pick";
      const top = document.createElement("div");
      top.className = "hn-row";
      const lb = document.createElement("div");
      lb.className = "t";
      lb.textContent = this.t("pick_card");
      top.append(lb, this._btn("mdi:close", this.t("cancel"), onCancel));
      const q = document.createElement("input");
      q.className = "hn-q";
      q.placeholder = this.t("pk_search");
      const list = document.createElement("div");
      list.className = "hn-types";
      const loc = (k) => { try { return (this._hass && this._hass.localize && this._hass.localize(k)) || ""; } catch (e) { return ""; } };
      const builtin = ["tile", "entities", "entity", "button", "area", "heading", "gauge", "glance", "sensor", "thermostat", "humidifier", "light", "media-control",
        "weather-forecast", "history-graph", "statistics-graph", "statistic", "calendar", "todo-list", "logbook", "map", "markdown", "picture", "picture-entity",
        "picture-glance", "picture-elements", "alarm-panel", "plant-status", "iframe", "vertical-stack", "horizontal-stack", "grid", "conditional"]
        .map((t) => ({ type: t, name: loc(`ui.panel.lovelace.editor.card.${t}.name`) || t, desc: loc(`ui.panel.lovelace.editor.card.${t}.description`) }));
      const custom = (window.customCards || []).filter((c) => c && c.type && c.type !== "holm-navbar-card")
        .map((c) => ({ type: "custom:" + c.type, name: c.name || c.type, desc: c.description || "" }));
      const pick = async (t) => {
        list.innerHTML = `<div class="hn-note">${this.t("loading")}</div>`;
        let cfg = { type: t };
        try {
          const ents = Object.keys(this._hass.states);
          let cls = null;
          if (t.startsWith("custom:")) { await Promise.race([customElements.whenDefined(t.slice(7)), new Promise((r) => setTimeout(r, 2000))]); cls = customElements.get(t.slice(7)); }
          else {
            const h = await window.loadCardHelpers();
            await h.createCardElement({ type: t });
            const tag = `hui-${t}-card`;
            await Promise.race([customElements.whenDefined(tag), new Promise((r) => setTimeout(r, 2000))]);
            cls = customElements.get(tag);
          }
          if (cls && cls.getStubConfig) { const st = await cls.getStubConfig(this._hass, ents, ents); if (st) cfg = { ...st, type: t }; }
        } catch (e) { /* configuration minimale */ }
        onPick(cfg);
      };
      const item = (c) => { const b = document.createElement("button"); b.className = "hn-type"; b.title = c.desc || ""; b.innerHTML = `<b></b><small></small>`; b.querySelector("b").textContent = c.name; b.querySelector("small").textContent = c.type.replace(/^custom:/, ""); b.addEventListener("click", () => pick(c.type)); return b; };
      const draw = () => {
        const f = q.value.trim().toLowerCase();
        const m = (c) => !f || c.name.toLowerCase().includes(f) || c.type.toLowerCase().includes(f);
        list.replaceChildren();
        [[this.t("pk_ha"), builtin.filter(m)], [this.t("pk_custom"), custom.filter(m)]].forEach(([title, arr]) => {
          if (!arr.length) return;
          const h = document.createElement("div"); h.className = "hn-subt"; h.textContent = title; list.appendChild(h);
          const g = document.createElement("div"); g.className = "hn-grid"; arr.forEach((c) => g.appendChild(item(c))); list.appendChild(g);
        });
        if (!list.children.length) list.innerHTML = `<div class="hn-subh">${this.t("pk_none")}</div>`;
      };
      q.addEventListener("input", draw);
      draw();
      const full = document.createElement("button");
      full.className = "hn-link";
      full.textContent = this.t("pk_previews");
      full.addEventListener("click", () => {
        if (!customElements.get("hui-card-picker")) return;
        const pk = document.createElement("hui-card-picker");
        pk.hass = this._hass;
        pk.lovelace = this._lovelace || { views: [] };
        pk.addEventListener("config-changed", (e) => { e.stopPropagation(); if (e.detail && e.detail.config) onPick(e.detail.config); });
        q.remove(); full.remove(); list.replaceWith(pk);
      });
      wrap.append(top, q, list, full);
      setTimeout(() => q.focus(), 50);
      return wrap;
    }
    _render() {
      if (!this._hass || !this._config) return;
      this._done = true;
      this._panels = new Map();
      // préchargement discret du sélecteur et de l'éditeur de cartes de HA, pour qu'ils soient prêts au premier clic
      if (!this._prewarm) { this._prewarm = true; setTimeout(() => this._ensureCardEditors(), 300); }
      const out = document.createDocumentFragment();
      const st = document.createElement("style");
      out.appendChild(st);
      st.textContent = `
        .hn-sec{margin:16px 0 6px;font-weight:700;font-size:14px;display:flex;align-items:center;gap:8px}
        .hn-note.warn{background:rgba(255,152,0,.14)}.hn-note a{color:inherit;font-weight:700}
        .hn-note{font-size:13px;opacity:.85;padding:10px 12px;border-radius:10px;background:rgba(38,198,218,.1);margin:8px 0;line-height:1.4}
        .hn-row{display:flex;align-items:center;gap:2px;width:100%}
        .hn-row .t{flex:1;min-width:0;display:flex;align-items:center;gap:8px;font-weight:600}
        .hn-row .t span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .hn-row small{opacity:.6;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        ha-expansion-panel{margin:6px 0;border-radius:12px;display:block}
        .hn-in{padding:4px 2px 8px}
        .hn-sub{margin:10px 0 4px;padding:8px 0 0 10px;border-left:3px solid rgba(38,198,218,.45)}
        .hn-cards{border-left-color:rgba(168,85,247,.5)}
        .hn-subt{font-weight:700;font-size:13px;margin:0 0 4px;display:flex;align-items:center;gap:6px}
        .hn-subt ha-icon{--mdc-icon-size:18px;opacity:.75}
        .hn-subh{font-size:12px;opacity:.7;margin-bottom:6px}
        .hn-add{display:inline-flex;align-items:center;gap:6px;margin:8px 0;padding:8px 14px;border-radius:10px;border:1px dashed rgba(38,198,218,.6);background:rgba(38,198,218,.08);color:inherit;font:600 13px inherit;cursor:pointer}
        .hn-add.main{border-style:solid;background:rgba(38,198,218,.2)}
        .hn-pick{margin:8px 0;padding:8px;border-radius:12px;border:1px solid rgba(168,85,247,.45);background:rgba(168,85,247,.06)}
        .hn-pick hui-card-picker{display:block;max-height:60vh;overflow:auto;margin-top:6px}
        .hn-q{width:100%;box-sizing:border-box;margin:6px 0;padding:9px 12px;border-radius:10px;border:1px solid var(--divider-color,#4446);background:var(--card-background-color,transparent);color:inherit;font:inherit}
        .hn-types{max-height:50vh;overflow:auto;padding-right:2px}
        .hn-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:6px;margin-bottom:10px}
        .hn-type{display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;padding:8px 10px;border-radius:10px;border:1px solid var(--divider-color,#4446);background:rgba(127,127,127,.06);color:inherit;cursor:pointer;font:inherit}
        .hn-type:hover{border-color:rgba(168,85,247,.7);background:rgba(168,85,247,.1)}
        .hn-type b{font-size:13px;font-weight:600}.hn-type small{font-size:11px;opacity:.6;word-break:break-all}
        .hn-link{background:none;border:none;color:var(--primary-color,#26c6da);cursor:pointer;font:600 12px inherit;padding:4px 0}
      `;
      const c = this._config;
      if (!this._ids && !this._idsLoading) {
        this._idsLoading = true;
        listIds(this._hass).then((m) => { this._ids = m; this._idsLoading = false; this._render(); }).catch(() => { this._idsLoading = false; });
      }
      {
        const isMaster = !!(c.routes && c.routes.length), cur = idOf(c), here = dashOf();
        const ids = this._ids ? [...this._ids.entries()].filter(([v, d]) => !(isMaster && v === cur && d === here)) : [];
        const opts = [{ value: "__master", label: this.t("o_master") }, { value: "", label: this.t("o_this_dash") }, ...ids.map(([v, d]) => ({ value: v, label: this.t("o_reuse", v, d) }))];
        if (!isMaster && cur && !ids.some(([v]) => v === cur)) opts.push({ value: cur, label: cur });
        out.appendChild(this._form([{ name: "navbar_mode", selector: { select: { mode: "dropdown", options: opts } } }],
          { navbar_mode: isMaster ? "__master" : cur || "" }, (v) => {
            const m = v.navbar_mode == null ? "" : String(v.navbar_mode);
            if (m === "__master" && isMaster) return;
            this._update((cc) => {
              if (m === "__master") {
                cc.routes = (this._stash && this._stash.length) ? this._stash : HolmNavbarCard.getStubRoutes(this._hass);
                delete cc.navbar_id;
              } else {
                if (cc.routes && cc.routes.length) this._stash = cc.routes;
                delete cc.routes;
                if (m) cc.navbar_id = m; else delete cc.navbar_id;
              }
            }, true);
          }));
        const mn = document.createElement("div"); mn.className = "hn-note"; mn.textContent = this.t("note_mode"); out.appendChild(mn);
      }
      const langs = [{ value: "auto", label: this.t("o_auto") }, ...Object.entries(LANG_NAMES).map(([value, label]) => ({ value, label }))];
      if (!c.routes || !c.routes.length) {
        // carte enfant : seuls les réglages explicitement choisis sont enregistrés, le reste hérite de la maître
        const keys = idOf(c) ? LOCAL_KEYS_ID : LOCAL_KEYS;
        const inh = { value: "", label: this.t("o_inherit") };
        const yn = [inh, { value: "true", label: this.t("o_yes") }, { value: "false", label: this.t("o_no") }];
        const all = {
          labels: { select: { mode: "dropdown", options: [inh, { value: "active", label: this.t("o_active") }, { value: "all", label: this.t("o_all") }, { value: "none", label: this.t("o_none") }] } },
          mobile_style: { select: { mode: "dropdown", options: [inh, { value: "docked", label: this.t("o_docked") }, { value: "floating", label: this.t("o_floating") }, { value: "top", label: this.t("o_docked_top") }] } },
          desktop_position: { select: { mode: "dropdown", options: [inh, { value: "bottom", label: this.t("o_bottom") }, { value: "top", label: this.t("o_pos_top") }, { value: "left", label: this.t("o_left") }, { value: "right", label: this.t("o_right") }, { value: "hidden", label: this.t("o_hidden") }] } },
          size: { select: { mode: "dropdown", options: [inh, { value: "normal", label: this.t("o_s1") }, { value: "large", label: this.t("o_s2") }, { value: "xlarge", label: this.t("o_s3") }] } },
          theme: { select: { mode: "dropdown", options: [inh, { value: "auto", label: this.t("o_tauto") }, { value: "dark", label: this.t("o_tdark") }, { value: "light", label: this.t("o_tlight") }, { value: "theme", label: this.t("o_ttheme") }] } },
          label_lines: { select: { mode: "dropdown", options: [inh, { value: "1", label: this.t("o_lines1") }, { value: "2", label: this.t("o_lines2") }, { value: "3", label: this.t("o_lines3") }, { value: "0", label: this.t("o_lines0") }] } },
          auto_hide: { select: { mode: "dropdown", options: yn } },
          haptic: { select: { mode: "dropdown", options: yn } },
          accent: { text: {} },
        };
        const oh = document.createElement("div");
        oh.className = "hn-sec";
        oh.innerHTML = `<ha-icon icon="mdi:tune-variant"></ha-icon>${this.t("sec_override")}`;
        const on = document.createElement("div");
        on.className = "hn-note";
        on.textContent = this.t("note_override");
        const sch = keys.map((k) => ({ name: k, selector: all[k] }));
        const grid = [];
        for (let k = 0; k < sch.length; k += 3) grid.push({ type: "grid", name: "", schema: sch.slice(k, k + 3) });
        const data = {};
        keys.forEach((k) => { if (c[k] != null) data[k] = typeof c[k] === "boolean" || typeof c[k] === "number" ? String(c[k]) : c[k]; else data[k] = ""; });
        this._childOverrides = [oh, on, this._form(grid, data, (v) => this._update((cc) => {
          keys.forEach((k) => {
            const x = v[k] == null ? "" : String(v[k]).trim();
            if (!x) delete cc[k];
            else if (k === "auto_hide" || k === "haptic") cc[k] = x === "true";
            else if (k === "label_lines") cc[k] = parseInt(x, 10);
            else cc[k] = x;
          });
        }))];
      } else {
      out.appendChild(this._form([
          { type: "grid", name: "", schema: [
            { name: "labels", selector: { select: { mode: "dropdown", options: [{ value: "active", label: this.t("o_active") }, { value: "all", label: this.t("o_all") }, { value: "none", label: this.t("o_none") }] } } },
            { name: "mobile_style", selector: { select: { mode: "dropdown", options: [{ value: "docked", label: this.t("o_docked") }, { value: "floating", label: this.t("o_floating") }, { value: "top", label: this.t("o_docked_top") }] } } },
            { name: "desktop_position", selector: { select: { mode: "dropdown", options: [{ value: "bottom", label: this.t("o_bottom") }, { value: "top", label: this.t("o_pos_top") }, { value: "left", label: this.t("o_left") }, { value: "right", label: this.t("o_right") }, { value: "hidden", label: this.t("o_hidden") }] } } },
          ] },
          { type: "grid", name: "", schema: [
            { name: "size", selector: { select: { mode: "dropdown", options: [{ value: "normal", label: this.t("o_s1") }, { value: "large", label: this.t("o_s2") }, { value: "xlarge", label: this.t("o_s3") }] } } },
            { name: "bar_width", selector: { select: { mode: "dropdown", custom_value: true, options: [{ value: "normal", label: this.t("o_bw_normal") }, { value: "auto", label: this.t("o_bw_auto") }] } } },
          ] },
          { type: "grid", name: "", schema: [
            { name: "theme", selector: { select: { mode: "dropdown", options: [{ value: "auto", label: this.t("o_tauto") }, { value: "dark", label: this.t("o_tdark") }, { value: "light", label: this.t("o_tlight") }, { value: "theme", label: this.t("o_ttheme") }] } } },
            { name: "label_lines", selector: { select: { mode: "dropdown", options: [{ value: "1", label: this.t("o_lines1") }, { value: "2", label: this.t("o_lines2") }, { value: "3", label: this.t("o_lines3") }, { value: "0", label: this.t("o_lines0") }] } } },
            { name: "language", selector: { select: { mode: "dropdown", options: langs } } },
          ] },
          { type: "grid", name: "", schema: [
            { name: "auto_hide", selector: { boolean: {} } },
            { name: "haptic", selector: { boolean: {} } },
            { name: "accent", selector: { text: {} } },
          ] },
          { type: "grid", name: "", schema: [
            { name: "tab_toggle", selector: { boolean: {} } },
            { name: "close_outside", selector: { boolean: {} } },
            { name: "active_mode", selector: { select: { mode: "dropdown", options: ["auto", "panel", "view"].map((v) => ({ value: v, label: this.t("o_am_" + v) })) } } },
          ] },
        ], { ...DEFAULTS, language: "auto", ...c, label_lines: String(linesOf(c)) }, (v) => this._update((cc) => {
          Object.assign(cc, pick(v, ["theme", "labels", "desktop_position", "mobile_style", "auto_hide", "haptic", "accent", "size", "tab_toggle", "close_outside", "active_mode"]));
          if (cc.size === "normal") delete cc.size;
          if (cc.tab_toggle !== false) delete cc.tab_toggle;
          if (cc.close_outside !== false) delete cc.close_outside;
          if (!cc.active_mode || cc.active_mode === "auto") delete cc.active_mode;
          const n = parseInt(v.label_lines, 10);
          if (isNaN(n) || n === 2) delete cc.label_lines; else cc.label_lines = n;
          const langChanged = (cc.language || "auto") !== (v.language || "auto");
          if (!v.language || v.language === "auto") delete cc.language; else cc.language = v.language;
          if (langChanged) setTimeout(() => this._render(), 0);
        })));
      }
      if (c.routes && c.routes.length) {
        const mh = document.createElement("div");
        mh.className = "hn-sec";
        mh.innerHTML = `<ha-icon icon="mdi:music-circle-outline"></ha-icon>${this.t("sec_music")}`;
        out.appendChild(mh);
        if (!customElements.get("holm-music-card")) {
          const w = document.createElement("div");
          w.className = "hn-note warn";
          w.innerHTML = this.t("warn_music");
          out.appendChild(w);
        }
        out.appendChild(this._form([
          { name: "music_entity", selector: { entity: { filter: { domain: "media_player", integration: "music_assistant" } } } },
          { type: "grid", name: "", schema: [
            { name: "music_show", selector: { select: { mode: "dropdown", options: [{ value: "active", label: this.t("o_only_playing") }, { value: "always", label: this.t("o_always") }] } } },
            { name: "music_artwork", selector: { select: { mode: "dropdown", options: [{ value: "square", label: this.t("o_cover") }, { value: "vinyl", label: this.t("o_vinyl") }] } } },
          ] },
          { name: "music_players", selector: { entity: { multiple: true, filter: { domain: "media_player", integration: "music_assistant" } } } },
        ], { music_show: "active", music_artwork: "square", ...pick(c, ["music_entity", "music_show", "music_artwork", "music_players"]) }, (v) => this._update((cc) => {
          if (v.music_players && v.music_players.length) cc.music_players = v.music_players; else delete cc.music_players;
          ["music_entity", "music_show", "music_artwork"].forEach((k) => { if (v[k] == null || v[k] === "") delete cc[k]; else cc[k] = v[k]; });
          if (cc.music_show === "active") delete cc.music_show;
          if (cc.music_artwork === "square") delete cc.music_artwork;
        })));
      }

      if (!c.routes || !c.routes.length) {
        const n = document.createElement("div");
        n.className = "hn-note";
        n.innerHTML = this.t("id_child");
        out.appendChild(n);
        const cur = idOf(c);
        if (cur && this._ids && !this._ids.has(cur)) {
          const w = document.createElement("div"); w.className = "hn-note warn"; w.textContent = this.t("id_missing", cur); out.appendChild(w);
        }
        (this._childOverrides || []).forEach((e) => out.appendChild(e));
        this.replaceChildren(out);
        return;
      }
      const idn = document.createElement("div");
      idn.className = "hn-note";
      idn.innerHTML = this.t("id_master");
      out.appendChild(idn);
      out.appendChild(this._form([{ name: "navbar_id", selector: { text: {} } }], { navbar_id: idOf(c) || "" },
        (v) => this._update((cc) => { const id = (v.navbar_id || "").trim(); if (id) cc.navbar_id = id; else delete cc.navbar_id; })));
      { const id = idOf(c), d = id && this._ids && this._ids.get(id);
        if (d && d !== dashOf()) { const w = document.createElement("div"); w.className = "hn-note warn"; w.textContent = this.t("id_dup", id, d); out.appendChild(w); } }
      const h = document.createElement("div");
      h.className = "hn-sec";
      h.innerHTML = `<ha-icon icon="mdi:dock-bottom"></ha-icon>${this.t("sec_tabs")}`;
      out.appendChild(h);
      const tip = document.createElement("div");
      tip.className = "hn-note";
      tip.innerHTML = this.t("tip_tabs");
      out.appendChild(tip);
      c.routes.forEach((r, i) => this._itemPanel(out, ["routes", i], r, 0, i, c.routes.length));
      const addR = document.createElement("button");
      addR.className = "hn-add main";
      addR.innerHTML = `<ha-icon icon="mdi:plus"></ha-icon>${this.t("add_tab")}`;
      addR.addEventListener("click", () => {
        this._open.add(`routes.${c.routes.length}`);
        this._update((cc) => cc.routes.push({ label: "", icon: "mdi:star-outline" }), true);
      });
      out.appendChild(addR);
      this.replaceChildren(out);
    }
  }

  if (!customElements.get("holm-navbar-card")) customElements.define("holm-navbar-card", HolmNavbarCard);
  if (!customElements.get("holm-navbar-card-editor")) customElements.define("holm-navbar-card-editor", HolmNavbarCardEditor);
  window.customCards = window.customCards || [];
  if (!window.customCards.some((c) => c.type === "holm-navbar-card")) {
    window.customCards.push({ type: "holm-navbar-card", name: "HOLM Navbar", description: tr(langOf(null, null), "card_desc"), preview: false });
  }
  console.info(`%c HOLM-NAVBAR %c ${VERSION} `, "background:#26c6da;color:#fff;border-radius:3px 0 0 3px", "background:#123;color:#fff;border-radius:0 3px 3px 0");
})();
