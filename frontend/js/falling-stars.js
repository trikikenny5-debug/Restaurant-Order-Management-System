// Purely decorative — small gold stars drifting down over the page.
// Kept lightweight: a handful of CSS-animated elements, no canvas, no JS loop.

document.addEventListener('DOMContentLoaded', () => {
  const container = document.createElement('div');
  container.className = 'falling-stars-container';
  document.body.appendChild(container);

  const STAR_COUNT = 26;
  const glyphs = ['\u2726', '\u2727', '\u2728']; // ✦ ✧ ✨

  for (let i = 0; i < STAR_COUNT; i++) {
    const star = document.createElement('span');
    star.className = 'falling-star';
    star.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];

    const left = Math.random() * 100;
    const size = 0.5 + Math.random() * 0.9;
    const duration = 10 + Math.random() * 14;
    const delay = Math.random() * -24; // negative delay so stars are already mid-fall on load
    const drift = (Math.random() * 80 - 40).toFixed(0);

    star.style.left = `${left}%`;
    star.style.fontSize = `${size}rem`;
    star.style.animationDuration = `${duration}s`;
    star.style.animationDelay = `${delay}s`;
    star.style.setProperty('--drift', `${drift}px`);

    container.appendChild(star);
  }
});
