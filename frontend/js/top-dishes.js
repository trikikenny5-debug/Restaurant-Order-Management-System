// Public homepage teaser — shows the top few dishes by units sold
// (completed orders only). Reads from the public, no-auth endpoint.

document.addEventListener('DOMContentLoaded', async () => {
  const grid = document.getElementById('topDishesGrid');
  if (!grid) return;

  try {
    const res = await fetch(`${API_BASE}/public/top-dishes?limit=3`);
    const dishes = await res.json();

    if (!res.ok) throw new Error(dishes.error || 'Could not load top dishes');

    if (dishes.length === 0) {
      grid.innerHTML = '<p class="text-muted-ticket" style="text-align:center;">Nothing sold yet — check back soon!</p>';
      return;
    }

    grid.innerHTML = dishes.map((d, i) => `
      <div class="top-dish-card fade-in-up" style="animation-delay:${i * 0.1}s">
        <div class="top-dish-rank">#${i + 1}</div>
        ${d.image_url
          ? `<img src="${d.image_url}" alt="${d.name}" class="top-dish-photo" data-lightbox-src="${d.image_url}">`
          : `<div class="top-dish-photo top-dish-photo-placeholder"></div>`}
        <div class="top-dish-name">${d.name}</div>
        <div class="top-dish-price">$${parseFloat(d.price).toFixed(2)}</div>
      </div>
    `).join('');
  } catch (err) {
    grid.innerHTML = `<p class="text-muted-ticket" style="text-align:center;">${err.message}</p>`;
  }
});
