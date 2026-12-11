# Site portfolio — Mickaël Hounmenou

Développeur web & SEO · https://mickaelhounmenou.vercel.app

Site en HTML, CSS et JavaScript, sans framework. Bilingue (FR/EN), mode clair/sombre, formulaire de contact vers WhatsApp.

## Organisation

```
index.html            Accueil
a-propos.html         À propos
services.html         Services + offres
realisations.html     Réalisations (avec filtres)
contact.html          Contact (formulaire → WhatsApp)
404.html              Page « introuvable »
assets/css/style.css  Tous les styles (sommaire en haut du fichier)
assets/js/main.js     Thème, langue, menu, animations, formulaire
assets/js/i18n.js     Traductions anglaises
assets/img/           Photos, captures des projets, logo, image de partage
robots.txt            Consignes pour les moteurs de recherche
sitemap.xml           Liste des pages pour Google
vercel.json           Réglages de l'hébergement Vercel
```

## Adresses des pages

Les liens n'ont pas de `.html` (ex. `/contact`) : Vercel s'en charge grâce à `"cleanUrls": true` dans `vercel.json`.
En local avec Live Server, `main.js` rajoute `.html` automatiquement pour que la navigation fonctionne.

## Modifier le site

- **Un texte français** : directement dans la page HTML.
- **Sa traduction anglaise** : dans `assets/js/i18n.js`, à la clé indiquée par `data-i18n="…"`.
- **Une couleur** : dans les variables en haut de `assets/css/style.css`.
- **Le numéro WhatsApp** : `WHATSAPP_NUMBER` dans `assets/js/main.js`, partie 9.

Chaque modification envoyée sur GitHub est mise en ligne automatiquement par Vercel.
