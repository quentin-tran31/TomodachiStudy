# Procrastination Hero — Mascotte Edition

Application hackathon pour lutter contre la procrastination avec une boucle simple :

1. Tu ajoutes tes engagements de travail du jour.
2. Tu coches les engagements accomplis.
3. Tu valides ta journée si tout est fait.
4. Ta streak augmente, ton personnage évolue tous les 5 jours, et tu gagnes des points.
5. Les points servent à acheter des cosmétiques pour personnaliser l’avatar.

## Stack

- React
- Vite
- CSS responsive maison
- Assets SVG locaux pour la mascotte revisitée et les cosmétiques originaux
- Persistance en `localStorage`
- Workflow GitHub Pages inclus

## Fonctionnalités

- Streak quotidienne basée sur les jours validés
- Paliers d’évolution du personnage tous les 5 jours
- Mascotte revisitée à partir du visuel fourni, avec 5 évolutions cohérentes
- Objectifs personnalisables avec points
- Bonus de validation quotidienne
- Bonus de palier tous les 5 jours
- Boutique de cosmétiques adaptés à la mascotte : bandeau, couronne, lunettes, bouclier, auras
- Équipement/déséquipement des cosmétiques
- Historique des journées validées
- Reset de démo


## Direction artistique

La mascotte reprend les codes du visuel fourni : tête ronde, oreilles noires, face dorée, museau blanc et rendu sticker/3D.
Les 5 paliers ajoutent progressivement des éléments visuels de discipline : réveil, bandeau pomodoro, bouclier anti-scroll, armure légère, puis aura prestige.

Tous les visuels de l'app sont maintenant des SVG locaux, donc pas besoin d'internet pour les afficher.

## Lancer en local

```bash
npm install
npm run dev
```

Puis ouvre l’URL affichée par Vite.

## Build production

```bash
npm run build
npm run preview
```

## Push sur GitHub

Crée d’abord un repo vide sur GitHub, puis dans ce dossier :

```bash
git init
git add .
git commit -m "Initial commit - Procrastination Hero"
git branch -M main
git remote add origin https://github.com/TON_USERNAME/procrastination-hero.git
git push -u origin main
```

## Déploiement GitHub Pages

Le workflow `.github/workflows/pages.yml` build automatiquement l’app après un push sur `main`.

Dans GitHub :

1. Va dans **Settings > Pages**.
2. Dans **Build and deployment**, choisis **GitHub Actions**.
3. Push sur `main`.
4. GitHub publiera l’app dans l’onglet **Actions** puis affichera l’URL Pages.

## Idées pour aller plus loin

- Ajouter une authentification.
- Ajouter une base de données pour synchroniser la streak entre appareils.
- Ajouter un mode équipe pour hackathon / promo / groupe de travail.
- Ajouter des notifications ou rappels.
- Ajouter une pénalité douce si la journée n’est pas validée.

## Compatibilité Node

Cette version est épinglée sur Vite 6.4.2 et @vitejs/plugin-react 4.3.4 pour fonctionner avec Node.js 18.x, sans installer Vite 8 qui demande Node 20+.

Si tu avais installé une ancienne version avec Vite latest, supprime `node_modules` et `package-lock.json`, puis relance `npm install`.
