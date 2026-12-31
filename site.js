'use strict';

const root = document.documentElement;
root.classList.add('js');

function suppressMediaMenu(event) {
  const target = event.target;
  if (target instanceof Element && (target.closest('img, video, audio, .channel-welcome-art, .contact-portrait, .moment-photo') || target.matches('.home-hero'))) {
    event.preventDefault();
  }
}
document.addEventListener('contextmenu', suppressMediaMenu);
document.addEventListener('dragstart', suppressMediaMenu);

const page = document.body.dataset.page;
const url = new URL(window.location.href);
const oldSections = {
  about: 'professor.html', research: 'research.html', grants: 'research.html#grants',
  people: 'members.html#people', publications: 'publications.html', join: 'join.html',
  contact: 'join.html#contact', 'lab-happy-moments': 'lab-life.html#lab-happy-moments'
};

function routeOldLink() {
  const section = window.location.hash.slice(1);
  if (page === 'index' && Object.hasOwn(oldSections, section)) {
    const next = new URL(oldSections[section], window.location.href);
    next.search = window.location.search;
    window.location.replace(next.href);
  }
}
routeOldLink();
window.addEventListener('hashchange', routeOldLink);

const languageButton = document.getElementById('language');
const menuButton = document.getElementById('menu');
const nav = document.getElementById('nav');
const translations = Array.from(document.querySelectorAll('[data-zh]'), element => ({
  element, english: element.textContent, chinese: element.dataset.zh
}));
const attributePairs = [
  ['data-zh-alt', 'alt'], ['data-zh-aria', 'aria-label'], ['data-zh-href', 'href'],
  ['data-zh-title', 'title'], ['data-zh-placeholder', 'placeholder']
];
const translatedAttributes = attributePairs.flatMap(([source, name]) =>
  Array.from(document.querySelectorAll('[' + source + ']'), element => ({
    element, name, english: element.getAttribute(name), chinese: element.getAttribute(source)
  }))
);

function setLanguage(chinese) {
  root.lang = chinese ? 'zh-Hant' : 'en';
  translations.forEach(({ element, english, chinese: translation }) => {
    element.textContent = chinese ? translation : english;
  });
  translatedAttributes.forEach(({ element, name, english, chinese: translation }) => {
    element.setAttribute(name, chinese ? translation : english);
  });
  languageButton.lang = chinese ? 'en' : 'zh-Hant';
  languageButton.textContent = chinese ? 'EN' : '繁中';
  languageButton.setAttribute('aria-label', chinese ? 'Switch to English' : '切換至繁體中文');
  updatePapers();
}

function setMenu(open) {
  nav.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
}
menuButton.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menuButton.focus();
  }
});
document.addEventListener('click', event => {
  if (!event.target.closest('.site-header')) setMenu(false);
});
window.matchMedia('(max-width: 84rem)').addEventListener('change', () => setMenu(false));
languageButton.hidden = false;
menuButton.hidden = false;

const pubControls = document.querySelector('.pub-tools');
const query = document.getElementById('paper-query');
const year = document.getElementById('paper-year');
const clear = document.getElementById('clear-filters');
const groups = Array.from(document.querySelectorAll('.year-block'));
const works = Array.from(document.querySelectorAll('.paper'), element => ({
  element, text: element.textContent.normalize('NFKC').toLowerCase()
}));

function updatePapers() {
  if (!pubControls) return;
  const term = query.value.trim().normalize('NFKC').toLowerCase();
  let count = 0;
  for (const { element, text } of works) {
    const matches = (!year.value || element.dataset.year === year.value) && text.includes(term);
    element.hidden = !matches;
    if (matches) count++;
  }
  groups.forEach(group => { group.hidden = !group.querySelector('.paper:not([hidden])'); });
  const active = Boolean(term || year.value);
  clear.hidden = !active;
  const zh = root.lang === 'zh-Hant';
  let message = '';
  if (active && count === 0) message = zh ? '沒有符合條件的著作。' : 'No publications match your filters.';
  else if (active) message = zh ? '符合條件的著作共 ' + count + ' 篇。' : count + (count === 1 ? ' matching work' : ' matching works');
  document.getElementById('search-status').textContent = message;
}

if (pubControls) {
  pubControls.hidden = false;
  query.addEventListener('input', updatePapers);
  year.addEventListener('change', updatePapers);
  clear.addEventListener('click', () => {
    query.value = '';
    year.value = '';
    updatePapers();
    query.focus();
  });
}

const languageKey = 'chen-trafficking-lab-language';
function loadLanguage() {
  const requested = new URLSearchParams(window.location.search).get('lang');
  if (requested === 'zh' || requested === 'zh-Hant' || requested === 'en') {
    try { localStorage.setItem(languageKey, requested); } catch {}
    return requested !== 'en';
  }
  try { return (localStorage.getItem(languageKey) || 'en').startsWith('zh'); } catch { return false; }
}
setLanguage(loadLanguage());
languageButton.addEventListener('click', () => {
  const chinese = root.lang === 'en';
  setLanguage(chinese);
  try { localStorage.setItem(languageKey, root.lang); } catch {}
  if (url.searchParams.has('lang')) {
    const current = new URL(window.location.href);
    current.searchParams.set('lang', chinese ? 'zh' : 'en');
    window.history.replaceState(null, '', current.href);
  }
});
window.addEventListener('pageshow', event => { if (event.persisted) setLanguage(loadLanguage()); });

const momentViewer = document.getElementById('moment-viewer');
if (momentViewer && typeof momentViewer.showModal === 'function') {
  const fullPhoto = momentViewer.querySelector('img');
  const caption = momentViewer.querySelector('figcaption');
  let opener;

  for (const button of document.querySelectorAll('.moment-photo')) {
    button.disabled = false;
    button.addEventListener('click', () => {
      const photo = button.querySelector('img');
      fullPhoto.alt = photo.alt;
      fullPhoto.src = photo.currentSrc || photo.src;
      caption.textContent = button.closest('figure').querySelector('figcaption').textContent;
      opener = button;
      momentViewer.showModal();
    });
  }
  momentViewer.addEventListener('close', () => opener?.focus({ preventScroll: true }));
}
