# Plan — Design Desktop Biche.

## Objectif

Concevoir une version desktop **forte, editoriale et premium** pour Biche.,
qui assume le passage au grand ecran au lieu de simplement "etirer" le mobile.

Image cible : un site de marque haut de gamme (Aesop, La Bouche Rouge, Officine
Universelle Buly) — typographie ample, espaces blancs genereux, photos qui
respirent, animations subtiles.

---

## Etat des lieux

- `desktop.css` (28Ko) existe deja mais est **desactive** dans le layout
- `<nav class="nav-desktop">` existe mais wrappee dans `<% if false %>`
- Beaucoup de fondations utilisables (hero 50/50, grilles, footer multi-col)
- Mais : pas de breakpoint pivot clair, pages comme galerie/shop/espace
  cliente/admin pas vraiment traitees, manque de coherence visuelle

---

## Strategie globale

### Philosophie
1. **Mobile reste intact** — on ne touche pas aux styles < 1024px
2. **Breakpoint pivot : 1024px** (en dessous = experience mobile actuelle,
   au-dessus = vraie version desktop)
3. **Pas de mockup phone sur desktop** — le site occupe la page comme un
   vrai site de marque
4. **Container max 1280px** centre, padding lateral genereux (60-80px)

### Direction artistique
- Typographie : Cormorant Garamond pour hero titles (jusqu'a 96px), Inter
  pour le corps (15-16px)
- Beaucoup d'air : sections en `padding: 120px 0`
- Asymetries volontaires (textes decales, images debordantes)
- Animations legeres au scroll (fade-in, parallax doux sur les photos)
- Hover states soignes (boutons, cartes, liens)

### Systeme
- Tout passe par `desktop.css` (un seul fichier, on evite la dispersion)
- CSS Grid pour les layouts complexes
- On garde les variables CSS de `application.css`

---

## Fichiers impactes

### Modifies
- `app/views/layouts/application.html.erb`
  -> activer `stylesheet_link_tag "desktop"`
  -> activer le bloc `nav-desktop` (passer `if false` a `if true`)
- `app/assets/stylesheets/desktop.css`
  -> refonte / extension complete (cf. detail page par page)

### Eventuellement modifies (HTML)
- `app/views/pages/home.html.erb` — ajout de classes/wrappers si besoin
- `app/views/layouts/application.html.erb` — enrichissement de la nav desktop

### Non touches
- Tous les autres CSS (`home.css`, `prestations.css`, etc.) — restent mobile
- Tous les controllers Stimulus

---

## Etapes (par phases)

### Phase 0 — Activation + fondations
- [x] Activer `desktop.css` dans le layout
- [x] Activer le bloc `<nav class="nav-desktop">` (remplacer `if false` par `if true`)
- [x] Enrichir la nav desktop : liens "Guide morpho", "Avis", "FAQ" + icone compte
- [x] Definir le systeme : `--container-max: 1280px`, breakpoint `1024px`

### Phase 1 — Layout global
- [x] Body : retirer le fond sombre / mockup phone sur >= 1024px
- [x] `.wrap` / `.phone` : simple conteneur transparent a pleine largeur
- [x] Nav fixe en haut avec backdrop-filter blur
- [x] Footer : layout 4 colonnes (Biche. / Liens / Adresse / Horaires)

### Phase 2 — Homepage (la plus visible)
- [x] Hero : photo Syam plein ecran a droite (50vw), texte a gauche
      avec hero-title 80-96px en Cormorant
- [x] Section "Soins signatures" : grille 4 colonnes, cartes aerees
      avec hover (zoom leger sur l'image)
- [x] Bloc fidelite + Shop : agrandis + arches plus prononcées
- [x] Section localisation : map pleine largeur 480px de haut

### Phase 3 — Prestations
- [ ] Page header avec grand titre 96px et blob decoratif
- [ ] Catalogue : grille 3 colonnes au lieu de carousel horizontal
- [ ] Filtres en pills centrees, sticky en haut au scroll
- [ ] Page show : photo grande a gauche 60%, infos + CTA a droite 40%
- [ ] Carte offre du moment : bandeau pleine largeur

### Phase 4 — Galerie (vitrine visuelle)
- [ ] Masonry 4 colonnes au lieu de 2
- [ ] Effet hover : zoom + legende qui apparait
- [ ] Section avant/apres : cartes plus grandes
- [ ] Section videos : grille 3 colonnes
- [ ] Carte Instagram : bandeau pleine largeur

### Phase 5 — Booking
- [ ] Tunnel en 2 colonnes : etapes a gauche, recap sticky a droite
- [ ] Calendrier plus large, creneaux en grille 4 colonnes

### Phase 6 — Shop
- [ ] Grille 3 colonnes de produits
- [ ] Carte produit : grande image + nom + prix + CTA
- [ ] Page commande : tunnel 2 colonnes (formulaire / recap)

### Phase 7 — Pages editoriales
- [ ] About : layout magazine (photo + texte alternes)
- [ ] FAQ : accordeon centre max 800px
- [ ] Contact : formulaire a gauche, infos a droite
- [ ] Avis : grille 3 colonnes de testimonials
- [ ] Morphologie : guide en pleine largeur, etapes mieux espacees

### Phase 8 — Espace cliente
- [ ] Sidebar verticale gauche (240px) : Dashboard / RDV / Fidelite /
      Historique / Messages / Profil
- [ ] Contenu principal a droite, padding genereux
- [ ] Cartes stats en grille 3-4 colonnes en haut du dashboard

### Phase 9 — Admin
- [ ] Sidebar admin verticale gauche (260px) avec icones
- [ ] Dashboard : grille de KPIs + planning du jour
- [ ] Liste bookings/users : vraie table avec tri/filtre
- [ ] Pleine largeur, pas de mockup

### Phase 10 — Pages auth (Devise)
- [ ] Layout split-screen : photo a gauche 50%, formulaire a droite

### Phase 11 — Finitions
- [ ] Animations subtiles au scroll (IntersectionObserver)
- [ ] Hover states coherents partout
- [ ] Verifier 1024-1280px (tablette landscape)
- [ ] Test sur 1440px et 1920px

---

## Questions a valider avec toi

1. **Breakpoint pivot** : 1024px OK ? Ou tu preferes 1100/1200px pour activer
   le desktop plus tard et garder la tablette en mode mobile ?
2. **Container max** : 1280px OK ou tu veux plus large (1440px) ?
3. **Photos HD** : tu as deja une photo de Syam haute resolution pour le hero ?
4. **Ordre** : je commence par la home (visible) ou les fondations (nav, footer)
   d'abord ?
5. **Perimetre** : tout en une passe ou on s'arrete apres quelques pages pour
   valider le style avant de continuer ?

---

## Recommandation perso

Je propose de **commencer petit** :
1. Phase 0 + Phase 1 (fondations : nav, footer, layout global)
2. Phase 2 (homepage complete)
3. STOP — tu regardes, tu valides la direction artistique
4. Si OK, on deroule tout le reste

Comme ca on ne perd pas de temps si la direction ne te plait pas.

---

## Notes de session

- Branch : `design-desktop`
- Date debut : 2026-05-18
- Le mobile reste fige, on travaille uniquement sur >= 1024px
