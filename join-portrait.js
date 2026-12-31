'use strict';

const portrait = document.querySelector('.contact-portrait');
const video = portrait.querySelector('video');
const playButton = portrait.querySelector('button');

if (video.canPlayType('video/mp4')) {
  let observer;

  function playPortrait() {
    observer?.disconnect();
    video.hidden = false;
    video.currentTime = 0;
    video.play().catch(() => {
      if (video.paused) video.hidden = true;
    });
  }

  playButton.hidden = false;
  playButton.addEventListener('click', playPortrait);
  video.addEventListener('playing', () => portrait.classList.add('is-playing'));
  video.addEventListener('pause', () => portrait.classList.remove('is-playing'));
  video.addEventListener('ended', () => {
    video.hidden = true;
    portrait.classList.remove('is-playing');
  });
  video.addEventListener('error', () => {
    observer?.disconnect();
    portrait.classList.remove('is-playing');
    playButton.hidden = true;
    video.hidden = true;
  });

  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.intersectionRatio >= 0.5)) {
        observer.disconnect();
        if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) playPortrait();
      }
    }, { threshold: 0.5 });
    observer.observe(portrait);
  }
}
