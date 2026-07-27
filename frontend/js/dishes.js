document.addEventListener('DOMContentLoaded', () => {
  const dishList = document.getElementById('dishList');
  const dishForm = document.getElementById('dishForm');
  const searchInput = document.getElementById('searchInput');
  const categoryFilter = document.getElementById('categoryFilter');
  const dishImageFile = document.getElementById('dishImageFile');
  const dishImageUrl = document.getElementById('dishImageUrl');
  const dishImagePreview = document.getElementById('dishImagePreview');
  const uploadStatus = document.getElementById('uploadStatus');

  if (!dishList) return;

  function backendOrigin() {
    return API_BASE.replace(/\/api\/?$/, '');
  }

  function showPreview(src) {
    dishImagePreview.src = src;
    dishImagePreview.classList.remove('d-none');
  }

  if (dishImageFile) {
    dishImageFile.addEventListener('change', async () => {
      const file = dishImageFile.files[0];
      if (!file) return;

      // Instant local preview while the upload happens
      showPreview(URL.createObjectURL(file));
      uploadStatus.textContent = 'Uploading...';

      const formData = new FormData();
      formData.append('image', file);

      try {
        const res = await fetch(`${API_BASE}/dishes/upload-image`, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${getToken()}` },
          body: formData
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Upload failed');

        dishImageUrl.value = `${backendOrigin()}/${data.url}`;
        uploadStatus.textContent = 'Photo uploaded ✓';
        showToast('Photo uploaded', 'success');
      } catch (err) {
        uploadStatus.textContent = '';
        showToast(err.message, 'error');
      }
    });
  }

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
    dishList.innerHTML = dishes.map((d, i) => `
      <div class="col-md-4 mb-3 fade-in-up" style="animation-delay:${i * 0.05}s">
        <div class="dish-ticket">
          ${d.image_url ? `<img src="${d.image_url}" alt="${d.name}" class="dish-ticket-thumb">` : ''}
          <span class="dish-category">${d.category}</span>
          <h5>${d.name}</h5>
          <p class="dish-desc">${d.description || ''}</p>
          <p class="dish-price">$${parseFloat(d.price).toFixed(2)}</p>
          <div class="ticket-actions">
            <button class="btn-ticket-ghost edit-btn" data-id="${d.id}">Edit</button>
            <button class="btn-ticket-outline delete-btn" data-id="${d.id}">Delete</button>
          </div>
        </div>
      </div>
    `).join('');

    document.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (!confirm('Delete this dish?')) return;
        try {
          await apiRequest(`/dishes/${btn.dataset.id}`, { method: 'DELETE' });
          showToast('Dish deleted', 'success');
          loadDishes();
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });

    document.querySelectorAll('.edit-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        try {
          const dish = await apiRequest(`/dishes/${btn.dataset.id}`);
          document.getElementById('dishId').value = dish.id;
          document.getElementById('dishName').value = dish.name;
          document.getElementById('dishDescription').value = dish.description || '';
          document.getElementById('dishPrice').value = dish.price;
          document.getElementById('dishCategory').value = dish.category;
          dishImageUrl.value = dish.image_url || '';
          uploadStatus.textContent = '';
          if (dish.image_url) {
            showPreview(dish.image_url);
          } else {
            dishImagePreview.classList.add('d-none');
          }
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } catch (err) {
          showToast(err.message, 'error');
        }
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
      category: document.getElementById('dishCategory').value,
      image_url: dishImageUrl.value || null
    };

    try {
      if (id) {
        await apiRequest(`/dishes/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
        showToast('Dish updated', 'success');
      } else {
        await apiRequest('/dishes', { method: 'POST', body: JSON.stringify(payload) });
        showToast('Dish added', 'success');
      }
      dishForm.reset();
      document.getElementById('dishId').value = '';
      dishImageUrl.value = '';
      dishImagePreview.classList.add('d-none');
      uploadStatus.textContent = '';
      loadDishes();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  searchInput.addEventListener('input', loadDishes);
  categoryFilter.addEventListener('change', loadDishes);

  loadDishes();
});
