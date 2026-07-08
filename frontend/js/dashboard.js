document.addEventListener('DOMContentLoaded', async () => {
  const statsContainer = document.getElementById('statsContainer');
  if (!statsContainer) return;

  try {
    const stats = await apiRequest('/dashboard/stats');
    statsContainer.innerHTML = `
      <div class="col-md-4 mb-3">
        <div class="card text-center">
          <div class="card-body">
            <h6 class="text-muted">Total Orders</h6>
            <h2>${stats.totalOrders}</h2>
          </div>
        </div>
      </div>
      <div class="col-md-4 mb-3">
        <div class="card text-center">
          <div class="card-body">
            <h6 class="text-muted">Total Revenue (completed)</h6>
            <h2>$${parseFloat(stats.totalRevenue).toFixed(2)}</h2>
          </div>
        </div>
      </div>
      <div class="col-md-4 mb-3">
        <div class="card text-center">
          <div class="card-body">
            <h6 class="text-muted">Best-Selling Dish</h6>
            <h2>${stats.bestSellingDish ? stats.bestSellingDish.name : '—'}</h2>
          </div>
        </div>
      </div>
    `;
  } catch (err) {
    statsContainer.innerHTML = `<div class="alert alert-danger">${err.message}</div>`;
  }
});
