// Public, read-only menu browsing — no login required

document.addEventListener('DOMContentLoaded', () => {
  const menuList = document.getElementById('menuList');
  const searchInput = document.getElementById('searchInput');
  const catButtons = document.querySelectorAll('.cat-pill');
  if (!menuList) return;

  const urlParams = new URLSearchParams(window.location.search);
  let activeCategory = urlParams.get('category') || '';

  function setActiveButton() {
    catButtons.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.cat === activeCategory);
    });
  }

  async function loadMenu() {
    menuList.innerHTML = `
      <div class="skeleton-line" style="width:60%"></div>
      <div class="skeleton-line" style="width:80%"></div>
      <div class="skeleton-line" style="width:50%"></div>
    `;

    const params = new URLSearchParams();
    if (searchInput.value) params.set('search', searchInput.value);
    if (activeCategory) params.set('category', activeCategory);

    try {
      const res = await fetch(`${API_BASE}/public/dishes?${params.toString()}`);
      const dishes = await res.json();
      renderMenu(dishes);
    } catch (err) {
      menuList.innerHTML = `<div class="alert alert-danger">Could not load the menu. Is the server running?</div>`;
    }
  }

  function renderMenu(dishes) {
    if (dishes.length === 0) {
      menuList.innerHTML = '<p class="text-muted-ticket">No dishes found in this category yet.</p>';
      return;
    }

    // Group by category so it reads like a real printed menu
    const groups = {};
    dishes.forEach(d => {
      if (!groups[d.category]) groups[d.category] = [];
      groups[d.category].push(d);
    });

    menuList.innerHTML = Object.keys(groups).map((cat, gi) => `
      <div class="menu-section fade-in-up" style="animation-delay:${gi * 0.08}s">
        <div class="menu-section-title">${cat}</div>
        <div class="menu-items">
          ${groups[cat].map(d => `
            <div class="menu-line-item">
              ${d.image_url ? `<img src="${d.image_url}" alt="${d.name}" class="menu-line-thumb" data-lightbox-src="${d.image_url}" tabindex="0">` : ''}
              <div class="menu-line-left">
                <span class="menu-line-name">${d.name}</span>
                ${d.description ? `<span class="menu-line-desc">${d.description}</span>` : ''}
              </div>
              <span class="menu-line-price">$${parseFloat(d.price).toFixed(2)}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `).join('');
  }

  catButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.cat;
      setActiveButton();
      loadMenu();
    });
  });

  searchInput.addEventListener('input', loadMenu);

  setActiveButton();
  loadMenu();
});
