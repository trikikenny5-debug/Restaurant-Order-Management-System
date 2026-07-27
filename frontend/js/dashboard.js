function animateCountUp(el, targetValue, prefix = '', decimals = 0, duration = 900) {
  const start = performance.now();
  const startValue = 0;

  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
    const current = startValue + (targetValue - startValue) * eased;
    el.textContent = prefix + current.toFixed(decimals);
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

document.addEventListener('DOMContentLoaded', async () => {
  const statsContainer = document.getElementById('statsContainer');
  if (!statsContainer) return;

  statsContainer.innerHTML = `
    <div class="col-md-4 mb-3"><div class="stat-board"><div class="skeleton-line" style="width:60%;margin:0 auto 1rem;"></div><div class="skeleton-line" style="width:40%;margin:0 auto;height:1.6rem;"></div></div></div>
    <div class="col-md-4 mb-3"><div class="stat-board"><div class="skeleton-line" style="width:60%;margin:0 auto 1rem;"></div><div class="skeleton-line" style="width:40%;margin:0 auto;height:1.6rem;"></div></div></div>
    <div class="col-md-4 mb-3"><div class="stat-board"><div class="skeleton-line" style="width:60%;margin:0 auto 1rem;"></div><div class="skeleton-line" style="width:40%;margin:0 auto;height:1.6rem;"></div></div></div>
  `;

  try {
    const stats = await apiRequest('/dashboard/stats');
    statsContainer.innerHTML = `
      <div class="col-md-4 mb-3 fade-in-up" style="animation-delay:0s">
        <div class="stat-board">
          <div class="stat-label">Total Orders</div>
          <div class="stat-number" id="statOrders">0</div>
        </div>
      </div>
      <div class="col-md-4 mb-3 fade-in-up" style="animation-delay:0.1s">
        <div class="stat-board">
          <div class="stat-label">Revenue (Completed)</div>
          <div class="stat-number" id="statRevenue">$0.00</div>
        </div>
      </div>
      <div class="col-md-4 mb-3 fade-in-up" style="animation-delay:0.2s">
        <div class="stat-board">
          <div class="stat-label">Best-Selling Dish</div>
          <div class="stat-number" style="font-size:1.4rem;">${stats.bestSellingDish ? stats.bestSellingDish.name : '—'}</div>
        </div>
      </div>
    `;

    animateCountUp(document.getElementById('statOrders'), stats.totalOrders, '', 0);
    animateCountUp(document.getElementById('statRevenue'), parseFloat(stats.totalRevenue), '$', 2);

    renderCharts(stats);
  } catch (err) {
    statsContainer.innerHTML = `<div class="alert alert-danger">${err.message}</div>`;
  }
});

function renderCharts(stats) {
  const gridColor = 'rgba(245, 240, 230, 0.08)';
  const textColor = '#A79C8A';
  Chart.defaults.color = textColor;
  Chart.defaults.font.family = "'Space Mono', monospace";
  Chart.defaults.font.size = 11;

  // ---- Revenue trend (last 7 days) ----
  const revCtx = document.getElementById('revenueChart');
  const labels = stats.revenueByDay.map(d => {
    const dt = new Date(d.day + 'T00:00:00');
    return dt.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric' });
  });
  const revenueValues = stats.revenueByDay.map(d => d.revenue);

  const revGradient = revCtx.getContext('2d').createLinearGradient(0, 0, 0, 200);
  revGradient.addColorStop(0, 'rgba(212, 160, 23, 0.35)');
  revGradient.addColorStop(1, 'rgba(212, 160, 23, 0)');

  new Chart(revCtx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'Revenue',
        data: revenueValues,
        borderColor: '#D4A017',
        backgroundColor: revGradient,
        fill: true,
        tension: 0.35,
        pointBackgroundColor: '#17140F',
        pointBorderColor: '#D4A017',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { color: gridColor }, border: { color: gridColor } },
        y: { grid: { color: gridColor }, border: { color: gridColor }, beginAtZero: true, ticks: { callback: v => '$' + v } }
      }
    }
  });

  // ---- Orders by status (doughnut) ----
  const statusCtx = document.getElementById('statusChart');
  const sb = stats.statusBreakdown;
  new Chart(statusCtx, {
    type: 'doughnut',
    data: {
      labels: ['Pending', 'In Progress', 'Completed'],
      datasets: [{
        data: [sb.Pending, sb['In Progress'], sb.Completed],
        backgroundColor: ['#B3502E', '#D4A017', '#5F7D5C'],
        borderColor: '#211C16',
        borderWidth: 3,
      }]
    },
    options: {
      responsive: true,
      cutout: '65%',
      plugins: {
        legend: { position: 'bottom', labels: { padding: 16, boxWidth: 12 } }
      }
    }
  });

  // ---- Top-selling dishes (horizontal bar) ----
  const topCtx = document.getElementById('topDishesChart');
  const topDishes = stats.topDishes || [];
  new Chart(topCtx, {
    type: 'bar',
    data: {
      labels: topDishes.map(d => d.name),
      datasets: [{
        label: 'Units sold',
        data: topDishes.map(d => d.qty),
        backgroundColor: '#D4A017',
        borderRadius: 4,
        maxBarThickness: 34,
      }]
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { color: gridColor }, border: { color: gridColor }, beginAtZero: true, ticks: { precision: 0 } },
        y: { grid: { display: false }, border: { color: gridColor } }
      }
    }
  });
}
