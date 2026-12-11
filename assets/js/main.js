/* ==========================================================================
   SITE PORTFOLIO — MICKAËL HOUNMENOU
   JavaScript principal

   SOMMAIRE
   0. Liens sans « .html » en local
   1. Langue (FR / EN)
   2. Thème (clair / sombre)
   3. Menu mobile
   4. Année automatique
   5. Apparition des sections au défilement
   6. Listes « Voir tout »
   7. Vidéo YouTube
   8. Filtres des réalisations
   9. Formulaire de contact → WhatsApp
   10. Ombre de l'en-tête au défilement
   ========================================================================== */

const root = document.documentElement;


/* --------------------------------------------------------------------------
   0. LIENS SANS « .html » EN LOCAL
   En ligne, Vercel affiche /contact au lieu de /contact.html (réglage
   "cleanUrls" dans vercel.json). Live Server, lui, ne sait pas le faire :
   sur ton ordinateur uniquement, on rajoute « .html » aux liens internes.
   -------------------------------------------------------------------------- */
if (['127.0.0.1', 'localhost'].includes(window.location.hostname)) {
  document.querySelectorAll('a[href^="/"]').forEach((link) => {
    const href = link.getAttribute('href');           // ex. "/contact?offre=landing-page"
    const [path, rest = ''] = href.split(/(?=[?#])/);  // "/contact" + "?offre=landing-page"
    if (path !== '/' && !path.startsWith('/assets') && !/\.[a-z0-9]+$/i.test(path)) {
      link.setAttribute('href', `${path}.html${rest}`);
    }
  });
}

// Petit raccourci : lire / écrire dans la mémoire du navigateur sans planter
// (certains navigateurs bloquent localStorage en navigation privée)
const memory = {
  get(key) { try { return localStorage.getItem(key); } catch (e) { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch (e) { /* rien */ } }
};


/* --------------------------------------------------------------------------
   1. LANGUE (FR / EN)
   Le français est écrit dans le HTML. Quand on passe en anglais, on remplace
   le texte de chaque élément data-i18n par sa traduction (fichier i18n.js).
   On garde une copie du français pour pouvoir revenir en arrière.
   -------------------------------------------------------------------------- */
const I18N = window.I18N || { en: {}, ui: { fr: {}, en: {} } };
let currentLang = memory.get('lang') === 'en' ? 'en' : 'fr';

// Texte d'interface (boutons gérés par le JavaScript) dans la langue actuelle
function ui(key, values = {}) {
  let text = (I18N.ui[currentLang] || I18N.ui.fr)[key] || '';
  Object.keys(values).forEach((name) => { text = text.replace(`{${name}}`, values[name]); });
  return text;
}

// Titre et description de la page (onglet + Google)
const metaDescription = document.querySelector('meta[name="description"]');
const original = {
  title: document.title,
  description: metaDescription ? metaDescription.content : ''
};

function applyLanguage(lang) {
  currentLang = lang;
  const en = I18N.en;

  // a) Textes : data-i18n="clé"
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    if (el.dataset.fr === undefined) el.dataset.fr = el.innerHTML; // copie du français
    const key = el.dataset.i18n;
    el.innerHTML = (lang === 'en' && en[key] !== undefined) ? en[key] : el.dataset.fr;
  });

  // b) Attributs : data-i18n-attr="aria-label:clé" (ou alt:clé…)
  document.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    el.dataset.i18nAttr.split(';').forEach((pair) => {
      const [attrName, key] = pair.split(':');
      const store = `fr${attrName.replace(/(^|-)(\w)/g, (m, d, c) => c.toUpperCase())}`;
      if (el.dataset[store] === undefined) el.dataset[store] = el.getAttribute(attrName) || '';
      el.setAttribute(attrName, (lang === 'en' && en[key] !== undefined) ? en[key] : el.dataset[store]);
    });
  });

  // c) Titre de l'onglet, description Google, langue de la page
  //    <html data-page="about"> → clés "meta.about.title" et "meta.about.description"
  const page = root.dataset.page || 'home';
  const enTitle = en[`meta.${page}.title`];
  const enDesc = en[`meta.${page}.description`];
  document.title = (lang === 'en' && enTitle) ? enTitle : original.title;
  if (metaDescription) {
    metaDescription.content = (lang === 'en' && enDesc) ? enDesc : original.description;
  }
  root.lang = lang;

  // d) Boutons FR / EN : on indique lequel est actif
  document.querySelectorAll('.lang-btn').forEach((btn) => {
    const active = btn.dataset.lang === lang;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  memory.set('lang', lang);

  // e) On prévient le reste du script que la langue a changé
  document.dispatchEvent(new CustomEvent('langchange', { detail: { lang } }));
}

document.querySelectorAll('.lang-btn').forEach((btn) => {
  btn.addEventListener('click', () => applyLanguage(btn.dataset.lang));
});


/* --------------------------------------------------------------------------
   2. THÈME (CLAIR / SOMBRE)
   Le petit script dans le <head> a déjà appliqué le bon thème avant
   l'affichage (pour éviter un « flash » blanc). Ici, on gère le bouton.
   -------------------------------------------------------------------------- */
function getTheme() {
  return root.dataset.theme === 'dark' ? 'dark' : 'light';
}

function updateThemeButtons() {
  const dark = getTheme() === 'dark';
  document.querySelectorAll('.theme-toggle').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(dark));
    if (btn.classList.contains('theme-toggle-text')) {
      // Bouton texte du menu mobile
      btn.textContent = dark ? ui('themeTextLight') : ui('themeTextDark');
    } else {
      // Bouton icône de l'en-tête
      btn.setAttribute('aria-label', dark ? ui('themeToLight') : ui('themeToDark'));
    }
  });
}

function setTheme(theme, save = true) {
  root.dataset.theme = theme;
  if (save) memory.set('theme', theme);
  updateThemeButtons();
}

document.querySelectorAll('.theme-toggle').forEach((btn) => {
  btn.addEventListener('click', () => setTheme(getTheme() === 'dark' ? 'light' : 'dark'));
});

// Si le visiteur n'a jamais choisi, on suit le réglage de son appareil en direct
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
  if (!memory.get('theme')) setTheme(e.matches ? 'dark' : 'light', false);
});


/* --------------------------------------------------------------------------
   3. MENU MOBILE
   -------------------------------------------------------------------------- */
const burger = document.querySelector('.burger');
const mobileMenu = document.getElementById('mobile-menu');

function setMenu(open) {
  if (!burger || !mobileMenu) return;
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? ui('menuClose') : ui('menuOpen'));
  mobileMenu.hidden = !open;
}

if (burger && mobileMenu) {
  burger.addEventListener('click', () => {
    setMenu(burger.getAttribute('aria-expanded') !== 'true');
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setMenu(false);
  });

  // Si l'écran redevient large (rotation de tablette), on ferme le menu
  window.matchMedia('(min-width: 961px)').addEventListener('change', (e) => {
    if (e.matches) setMenu(false);
  });
}


/* --------------------------------------------------------------------------
   4. ANNÉE AUTOMATIQUE DANS LE PIED DE PAGE
   -------------------------------------------------------------------------- */
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();


/* --------------------------------------------------------------------------
   5. APPARITION DES SECTIONS AU DÉFILEMENT
   La classe "js" sur <html> permet au CSS de cacher les sections pour les
   faire apparaître. Sans JavaScript, tout reste visible.
   -------------------------------------------------------------------------- */
root.classList.add('js');

const revealEls = document.querySelectorAll('.reveal');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (reduceMotion || !('IntersectionObserver' in window)) {
  revealEls.forEach((el) => el.classList.add('is-visible'));
} else {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target); // une seule fois suffit
      }
    });
  }, { threshold: 0.12 });

  revealEls.forEach((el) => observer.observe(el));
}


/* --------------------------------------------------------------------------
   6. LISTES LONGUES : « VOIR TOUT » / « VOIR MOINS »
   Une liste avec data-limit="5" n'affiche que 5 éléments au départ.
   -------------------------------------------------------------------------- */
const listUpdaters = [];

document.querySelectorAll('[data-limit]').forEach((list) => {
  const limit = Number(list.dataset.limit);
  const items = list.querySelectorAll('li');
  const button = document.querySelector(`[aria-controls="${list.id}"]`);
  if (!button || items.length <= limit) return;

  function update(expanded) {
    items.forEach((item, index) => {
      item.classList.toggle('is-hidden', !expanded && index >= limit);
    });
    button.setAttribute('aria-expanded', String(expanded));
    button.textContent = expanded ? ui('less') : ui('more', { n: items.length });
  }

  button.hidden = false;
  update(false);
  button.addEventListener('click', () => update(button.getAttribute('aria-expanded') !== 'true'));

  // Quand la langue change, on réécrit le texte du bouton
  listUpdaters.push(() => update(button.getAttribute('aria-expanded') === 'true'));
});


/* --------------------------------------------------------------------------
   7. VIDÉO YOUTUBE CHARGÉE AU CLIC
   On affiche d'abord une image (léger). Le lecteur YouTube ne se charge que
   si le visiteur clique sur « lecture ». Un lien de secours apparaît alors
   sous la vidéo, au cas où YouTube refuserait la lecture intégrée.
   -------------------------------------------------------------------------- */
document.querySelectorAll('.video-card[data-video]').forEach((card) => {
  const playButton = card.querySelector('.video-play');
  const fallback = document.querySelector(`[data-video-fallback="${card.dataset.video}"]`);
  if (!playButton) return;

  playButton.addEventListener('click', () => {
    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube-nocookie.com/embed/${card.dataset.video}?autoplay=1&rel=0&playsinline=1`;
    iframe.title = ui('videoTitle');
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    // Indispensable depuis 2025 : sans cette ligne, YouTube affiche l'« erreur 153 »
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    iframe.allowFullscreen = true;
    card.appendChild(iframe);
    playButton.remove();
    if (fallback) fallback.hidden = false;
  });
});


/* --------------------------------------------------------------------------
   8. FILTRES DES RÉALISATIONS
   Chaque bouton a data-filter="vitrine" ; chaque carte a data-category="vitrine".
   -------------------------------------------------------------------------- */
const filterButtons = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.project-card[data-category]');

filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const filter = btn.dataset.filter;

    filterButtons.forEach((b) => {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });

    projectCards.forEach((card) => {
      const show = filter === 'all' || card.dataset.category === filter;
      card.hidden = !show;
      if (show && !reduceMotion) {
        // relance la petite animation d'apparition
        card.classList.remove('is-entering');
        void card.offsetWidth;
        card.classList.add('is-entering');
      }
    });
  });
});


/* --------------------------------------------------------------------------
   9. FORMULAIRE DE CONTACT → WHATSAPP
   Rien n'est envoyé à un serveur : on construit un message et on ouvre
   WhatsApp avec ce message déjà écrit, vers le numéro ci-dessous.
   -------------------------------------------------------------------------- */
const WHATSAPP_NUMBER = '2290152031878'; // indicatif 229 + numéro, sans espaces ni « + »

const form = document.getElementById('contact-form');

if (form) {
  const fields = {
    name: form.querySelector('#f-name'),
    company: form.querySelector('#f-company'),
    type: form.querySelector('#f-type'),
    budget: form.querySelector('#f-budget'),
    message: form.querySelector('#f-message')
  };
  const success = document.getElementById('form-success');

  // a) Offre choisie sur la page d'accueil : contact.html?offre=site-vitrine
  const offre = new URLSearchParams(window.location.search).get('offre');
  if (offre && fields.type.querySelector(`option[value="${offre}"]`)) {
    fields.type.value = offre;
  }

  // b) Afficher / effacer une erreur sous un champ
  function showError(input, message) {
    const error = document.getElementById(`${input.id}-error`);
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
    if (error) {
      error.textContent = message || '';
      error.hidden = !message;
    }
  }

  function validate() {
    let firstInvalid = null;
    const nameOk = fields.name.value.trim().length >= 2;
    const messageOk = fields.message.value.trim().length >= 10;
    showError(fields.name, nameOk ? '' : ui('errName'));
    showError(fields.message, messageOk ? '' : ui('errMessage'));
    if (!nameOk) firstInvalid = fields.name;
    else if (!messageOk) firstInvalid = fields.message;
    return firstInvalid;
  }

  // L'erreur disparaît dès que la personne corrige le champ
  [fields.name, fields.message].forEach((input) => {
    input.addEventListener('input', () => {
      if (input.getAttribute('aria-invalid') === 'true') validate();
    });
  });

  // c) Texte affiché d'une liste déroulante (dans la langue actuelle)
  function selectedLabel(select) {
    return select.value ? select.options[select.selectedIndex].textContent.trim() : '';
  }

  // d) Envoi
  form.addEventListener('submit', (event) => {
    event.preventDefault(); // on reste sur la page
    success.hidden = true;

    const firstInvalid = validate();
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    const lines = [ui('waHello', { name: fields.name.value.trim() })];
    if (fields.company.value.trim()) lines.push(ui('waCompany', { company: fields.company.value.trim() }));
    if (fields.type.value) lines.push(ui('waType', { type: selectedLabel(fields.type) }));
    if (fields.budget.value) lines.push(ui('waBudget', { budget: selectedLabel(fields.budget) }));
    lines.push('', fields.message.value.trim(), '', ui('waFrom'));

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank', 'noopener');

    success.textContent = ui('success');
    success.hidden = false;
  });

  // e) Si la langue change, on traduit les messages d'erreur déjà affichés
  document.addEventListener('langchange', () => {
    if (fields.name.getAttribute('aria-invalid') === 'true' || fields.message.getAttribute('aria-invalid') === 'true') validate();
    if (!success.hidden) success.textContent = ui('success');
  });
}


/* --------------------------------------------------------------------------
   10. OMBRE DE L'EN-TÊTE AU DÉFILEMENT
   -------------------------------------------------------------------------- */
const header = document.querySelector('.site-header');
if (header) {
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true }); // passive : défilement fluide
  onScroll();
}


/* --------------------------------------------------------------------------
   DÉMARRAGE
   -------------------------------------------------------------------------- */
// Quand la langue change : on met à jour les textes gérés par le JavaScript
document.addEventListener('langchange', () => {
  updateThemeButtons();
  setMenu(burger ? burger.getAttribute('aria-expanded') === 'true' : false);
  listUpdaters.forEach((fn) => fn());
});

// Au chargement : on applique la langue mémorisée (le français ne change rien)
applyLanguage(currentLang);
updateThemeButtons();
