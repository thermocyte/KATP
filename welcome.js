'use strict';
(() => {
  const panel = document.querySelector('.channel-welcome');
  if (!panel) return;
  const button = panel.querySelector('.welcome-toggle');
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const pause = button.querySelector('.welcome-pause');
  const play = button.querySelector('.welcome-play');
  let running = !preference.matches;
  function update() {
    panel.dataset.motion = running ? 'playing' : 'paused';
    button.setAttribute('aria-pressed', String(!running));
    pause.hidden = !running;
    play.hidden = running;
  }
  button.hidden = false;
  button.addEventListener('click', () => { running = !running; update(); });
  preference.addEventListener('change', event => { running = !event.matches; update(); });
  update();
})();
