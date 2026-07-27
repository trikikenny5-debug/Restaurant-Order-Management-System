// Small reusable lightbox: click any element with [data-lightbox-src]
// to see it enlarged. Closes on backdrop click, X, or Escape.

document.addEventListener('DOMContentLoaded', () => {
  const overlay = document.createElement('div');
  overlay.className = 'lightbox-overlay';
  overlay.innerHTML = `
    <button class="lightbox-close" aria-label="Close">&times;</button>
    <img class="lightbox-image" src="" alt="">
  `;
  document.body.appendChild(overlay);

  const lightboxImage = overlay.querySelector('.lightbox-image');
  const closeBtn = overlay.querySelector('.lightbox-close');

  function openLightbox(src, alt) {
    lightboxImage.src = src;
    lightboxImage.alt = alt || '';
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    overlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  // Delegate clicks so this works even for images added dynamically later
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-lightbox-src]');
    if (trigger) {
      openLightbox(trigger.dataset.lightboxSrc, trigger.alt || trigger.dataset.lightboxAlt);
    }
  });

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeLightbox();
  });
  closeBtn.addEventListener('click', closeLightbox);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'Enter' && e.target.matches('[data-lightbox-src]')) {
      openLightbox(e.target.dataset.lightboxSrc, e.target.alt || e.target.dataset.lightboxAlt);
    }
  });
});
