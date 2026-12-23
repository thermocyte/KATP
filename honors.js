'use strict';

(() => {
  const deck = document.querySelector('.honor-carousel');
  if (!deck) return;
  const stage = deck.querySelector('.honor-stage');
  const toolbar = deck.querySelector('.honor-toolbar');
  const slides = [...stage.querySelectorAll('.honor-slide')];
  const counter = toolbar.querySelector('.honor-count');
  const toggle = toolbar.querySelector('[data-action="toggle"]');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !motion.matches;
  let index = 0;
  let timer;
  let visible = !('IntersectionObserver' in window);
  let hovered = false;

  function show(next) {
    index = (next + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      const active = i === index;
      slide.hidden = false;
      slide.toggleAttribute('data-active', active);
      slide.setAttribute('aria-hidden', String(!active));
      slide.inert = !active;
    });
    counter.textContent = (index + 1) + ' / ' + slides.length;
  }

  function sync() {
    window.clearTimeout(timer);
    toggle.querySelector('[data-playing]').hidden = !playing;
    toggle.querySelector('[data-paused]').hidden = playing;
    if (!playing || !visible || hovered || document.hidden || stage.contains(document.activeElement)) return;
    timer = window.setTimeout(() => { show(index + 1); sync(); }, 8000);
  }

  function step(change) {
    playing = false;
    show(index + change);
    sync();
  }

  toolbar.querySelector('[data-action="prev"]').addEventListener('click', () => step(-1));
  toolbar.querySelector('[data-action="next"]').addEventListener('click', () => step(1));
  toggle.addEventListener('click', () => { playing = !playing; sync(); });
  stage.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') { hovered = true; sync(); } });
  stage.addEventListener('pointerleave', event => { if (event.pointerType === 'mouse') { hovered = false; sync(); } });
  stage.addEventListener('focusin', sync);
  stage.addEventListener('focusout', () => window.setTimeout(sync, 0));
  document.addEventListener('visibilitychange', sync);
  motion.addEventListener('change', () => { if (motion.matches) playing = false; sync(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }, { threshold: .25 }).observe(deck);
  }

  show(0);
  toolbar.hidden = false;
  sync();
})();
