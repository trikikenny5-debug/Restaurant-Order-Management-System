document.addEventListener('DOMContentLoaded', async () => {
  const statsContainer = document.getElementById('statsContainer');
  if (!statsContainer) return;

  try {
    const stats = await apiRequest('/dashboard/stats');
    statsContainer.innerHTML = `
      <div class="col-md-4 mb-3">
        <div class="stat-board">
          <div class="stat-label">Total Orders</div>
          <div class="stat-number">${stats.totalOrders}</div>
        </div>
      </div>
      <div class="col-md-4 mb-3">
        <div class="stat-board">
          <div class="stat-label">Revenue (Completed)</div>
          <div class="stat-number">$${parseFloat(stats.totalRevenue).toFixed(2)}</div>
        </div>
      </div>
      <div class="col-md-4 mb-3">
        <div class="stat-board">
          <div class="stat-label">Best-Selling Dish</div>
          <div class="stat-number" style="font-size:1.4rem;">${stats.bestSellingDish ? stats.bestSellingDish.name : '—'}</div>
        </div>
      </div>
    `;
  } catch (err) {
    statsContainer.innerHTML = `<div class="alert alert-danger">${err.message}</div>`;
  }
});
