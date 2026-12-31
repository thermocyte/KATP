'use strict';

const portrait = document.querySelector('.contact-portrait');
const animation = portrait.querySelector('.portrait-animation');
const playButton = portrait.querySelector('.portrait-play');
const gifLink = document.querySelector('.portrait-download');
const duration = 4500; // The GIF plays once and ends on the seated portrait.
let gif;
let busy = false;
let observer;

function showPortrait() {
  animation.hidden = true;
  if (animation.hasAttribute('src')) {
    URL.revokeObjectURL(animation.src);
    animation.removeAttribute('src');
  }
  portrait.classList.remove('is-playing');
  busy = false;
}

async function playPortrait() {
  if (busy) return;
  busy = true;
  observer?.disconnect();
  try {
    if (!gif) {
      const response = await fetch(gifLink.href);
      if (!response.ok) throw new Error('GIF unavailable');
      gif = await response.blob();
    }
    // A fresh object URL restarts the native animation without another download.
    animation.src = URL.createObjectURL(gif);
    animation.hidden = false;
  } catch {
    showPortrait();
  }
}

animation.addEventListener('load', () => {
  portrait.classList.add('is-playing');
  window.setTimeout(showPortrait, duration);
});
animation.addEventListener('error', showPortrait);
playButton.hidden = false;
playButton.addEventListener('click', playPortrait);

if ('IntersectionObserver' in window) {
  observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.intersectionRatio >= 0.5)) {
      observer.disconnect();
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) playPortrait();
    }
  }, { threshold: 0.5 });
  observer.observe(portrait);
}
