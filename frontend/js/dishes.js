document.addEventListener('DOMContentLoaded', () => {
  const dishList = document.getElementById('dishList');
  const dishForm = document.getElementById('dishForm');
  const searchInput = document.getElementById('searchInput');
  const categoryFilter = document.getElementById('categoryFilter');

  if (!dishList) return;

  async function loadDishes() {
    const params = new URLSearchParams();
    if (searchInput.value) params.set('search', searchInput.value);
    if (categoryFilter.value) params.set('category', categoryFilter.value);

    try {
      const dishes = await apiRequest(`/dishes?${params.toString()}`);
      renderDishes(dishes);
    } catch (err) {
      dishList.innerHTML = `<div class="alert alert-danger">${err.message}</div>`;
    }
  }

  function renderDishes(dishes) {
    if (dishes.length === 0) {
      dishList.innerHTML = '<p class="text-muted">No dishes found.</p>';
      return;
    }
    dishList.innerHTML = dishes.map(d => `
      <div class="col-md-4 mb-3">
        <div class="card h-100">
          <div class="card-body">
            <h5 class="card-title">${d.name}</h5>
            <span class="badge bg-secondary mb-2">${d.category}</span>
            <p class="card-text">${d.description || ''}</p>
            <p class="fw-bold">$${parseFloat(d.price).toFixed(2)}</p>
            <button class="btn btn-sm btn-outline-primary edit-btn" data-id="${d.id}">Edit</button>
            <button class="btn btn-sm btn-outline-danger delete-btn" data-id="${d.id}">Delete</button>
          </div>
        </div>
      </div>
    `).join('');

    document.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (!confirm('Delete this dish?')) return;
        await apiRequest(`/dishes/${btn.dataset.id}`, { method: 'DELETE' });
        loadDishes();
      });
    });

    document.querySelectorAll('.edit-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const dish = await apiRequest(`/dishes/${btn.dataset.id}`);
        document.getElementById('dishId').value = dish.id;
        document.getElementById('dishName').value = dish.name;
        document.getElementById('dishDescription').value = dish.description || '';
        document.getElementById('dishPrice').value = dish.price;
        document.getElementById('dishCategory').value = dish.category;
      });
    });
  }

  dishForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('dishId').value;
    const payload = {
      name: document.getElementById('dishName').value,
      description: document.getElementById('dishDescription').value,
      price: parseFloat(document.getElementById('dishPrice').value),
      category: document.getElementById('dishCategory').value
    };

    try {
      if (id) {
        await apiRequest(`/dishes/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
      } else {
        await apiRequest('/dishes', { method: 'POST', body: JSON.stringify(payload) });
      }
      dishForm.reset();
      document.getElementById('dishId').value = '';
      loadDishes();
    } catch (err) {
      alert(err.message);
    }
  });

  searchInput.addEventListener('input', loadDishes);
  categoryFilter.addEventListener('change', loadDishes);

  loadDishes();
});
