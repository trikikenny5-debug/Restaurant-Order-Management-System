document.addEventListener('DOMContentLoaded', () => {
  const orderList = document.getElementById('orderList');
  const newOrderForm = document.getElementById('newOrderForm');
  const dishCheckboxes = document.getElementById('dishCheckboxes');

  if (!orderList) return;

  async function loadDishesForOrder() {
    const dishes = await apiRequest('/dishes');
    dishCheckboxes.innerHTML = dishes.map(d => `
      <div class="dish-check-row d-flex align-items-center gap-2">
        <input class="form-check-input dish-check" type="checkbox" value="${d.id}" id="dish${d.id}">
        <label class="form-check-label flex-grow-1" for="dish${d.id}">${d.name} <span class="text-muted-ticket">($${parseFloat(d.price).toFixed(2)})</span></label>
        <input type="number" min="1" value="1" class="form-control form-control-sm qty-input" style="width:65px" data-id="${d.id}">
      </div>
    `).join('');
  }

  async function loadOrders() {
    const orders = await apiRequest('/orders');
    if (orders.length === 0) {
      orderList.innerHTML = '<p class="text-muted">No orders yet.</p>';
      return;
    }
    const statusClass = (s) => s === 'Pending' ? 'status-pending' : s === 'In Progress' ? 'status-inprogress' : 'status-completed';

    orderList.innerHTML = orders.map(o => `
      <div class="order-chit">
        <div>
          <div class="order-id">Order #${String(o.id).padStart(4, '0')}</div>
          <div class="order-time">${new Date(o.created_at).toLocaleString()}</div>
        </div>
        <div class="order-total">$${parseFloat(o.total).toFixed(2)}</div>
        <select class="form-select form-select-sm status-select ${statusClass(o.status)}" style="width:150px" data-id="${o.id}">
          <option value="Pending" ${o.status === 'Pending' ? 'selected' : ''}>Pending</option>
          <option value="In Progress" ${o.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
          <option value="Completed" ${o.status === 'Completed' ? 'selected' : ''}>Completed</option>
        </select>
      </div>
    `).join('');

    document.querySelectorAll('.status-select').forEach(sel => {
      sel.addEventListener('change', async () => {
        await apiRequest(`/orders/${sel.dataset.id}/status`, {
          method: 'PUT',
          body: JSON.stringify({ status: sel.value })
        });
        sel.classList.remove('status-pending', 'status-inprogress', 'status-completed');
        sel.classList.add(statusClass(sel.value));
      });
    });
  }

  newOrderForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const items = [];
    document.querySelectorAll('.dish-check:checked').forEach(cb => {
      const qtyInput = document.querySelector(`.qty-input[data-id="${cb.value}"]`);
      items.push({ dishId: parseInt(cb.value), quantity: parseInt(qtyInput.value) || 1 });
    });

    if (items.length === 0) {
      alert('Select at least one dish');
      return;
    }

    try {
      await apiRequest('/orders', { method: 'POST', body: JSON.stringify({ items }) });
      loadOrders();
      newOrderForm.reset();
    } catch (err) {
      alert(err.message);
    }
  });

  loadDishesForOrder();
  loadOrders();
});
