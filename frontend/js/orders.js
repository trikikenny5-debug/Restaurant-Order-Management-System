document.addEventListener('DOMContentLoaded', () => {
  const orderList = document.getElementById('orderList');
  const newOrderForm = document.getElementById('newOrderForm');
  const dishCheckboxes = document.getElementById('dishCheckboxes');
  const receiptArea = document.getElementById('receiptArea');

  if (!orderList) return;

  async function printReceipt(orderId) {
    try {
      const order = await apiRequest(`/orders/${orderId}`);
      const items = order.items || [];

      const itemRows = items.map(item => `
        <div class="receipt-row">
          <span>${item.quantity} x ${item.dish_name}</span>
          <span>$${(parseFloat(item.unit_price) * item.quantity).toFixed(2)}</span>
        </div>
      `).join('');

      receiptArea.innerHTML = `
        <div class="receipt-paper">
          <div class="receipt-title">Ticket Rail</div>
          <div class="receipt-sub">Order Receipt</div>
          <div class="receipt-divider"></div>
          <div class="receipt-row"><span>Order #</span><span>${String(order.id).padStart(4, '0')}</span></div>
          <div class="receipt-row"><span>Date</span><span>${new Date(order.created_at).toLocaleString()}</span></div>
          <div class="receipt-divider"></div>
          ${itemRows}
          <div class="receipt-divider"></div>
          <div class="receipt-total-row"><span>Total</span><span>$${parseFloat(order.total).toFixed(2)}</span></div>
          <div class="receipt-thanks">Thank you for dining with us!</div>
        </div>
      `;

      window.print();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function loadDishesForOrder() {
    try {
      const dishes = await apiRequest('/dishes');
      dishCheckboxes.innerHTML = dishes.map(d => `
        <div class="dish-check-row d-flex align-items-center gap-2">
          <input class="form-check-input dish-check" type="checkbox" value="${d.id}" id="dish${d.id}">
          <label class="form-check-label flex-grow-1" for="dish${d.id}">${d.name} <span class="text-muted-ticket">($${parseFloat(d.price).toFixed(2)})</span></label>
          <input type="number" min="1" value="1" class="form-control form-control-sm qty-input" style="width:65px" data-id="${d.id}">
        </div>
      `).join('');
    } catch (err) {
      dishCheckboxes.innerHTML = `<div class="alert alert-danger">${err.message}</div>`;
    }
  }

  const statusClass = (s) => s === 'Pending' ? 'status-pending' : s === 'In Progress' ? 'status-inprogress' : 'status-completed';

  async function loadOrders() {
    orderList.innerHTML = `
      <div class="skeleton-line" style="width:100%"></div>
      <div class="skeleton-line" style="width:90%"></div>
      <div class="skeleton-line" style="width:95%"></div>
    `;

    let orders;
    try {
      orders = await apiRequest('/orders');
    } catch (err) {
      orderList.innerHTML = `<div class="alert alert-danger">${err.message}</div>`;
      return;
    }

    if (orders.length === 0) {
      orderList.innerHTML = '<p class="text-muted-ticket">No orders yet.</p>';
      return;
    }

    orderList.innerHTML = orders.map((o, i) => `
      <div class="order-chit-wrap fade-in-up" style="animation-delay:${i * 0.05}s" data-order-wrap="${o.id}">
        <div class="order-chit">
          <div>
            <div class="order-id">Order #${String(o.id).padStart(4, '0')}</div>
            <div class="order-time">${new Date(o.created_at).toLocaleString()}</div>
          </div>
          <div class="order-total">$${parseFloat(o.total).toFixed(2)}</div>
          <button class="btn-ticket-ghost view-btn" data-id="${o.id}">View</button>
          <button class="btn-ticket-ghost print-btn" data-id="${o.id}">Print</button>
          <select class="form-select form-select-sm status-select ${statusClass(o.status)}" style="width:150px" data-id="${o.id}">
            <option value="Pending" ${o.status === 'Pending' ? 'selected' : ''}>Pending</option>
            <option value="In Progress" ${o.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
            <option value="Completed" ${o.status === 'Completed' ? 'selected' : ''}>Completed</option>
          </select>
        </div>
        <div class="order-items-panel" id="items-${o.id}"></div>
      </div>
    `).join('');

    document.querySelectorAll('.view-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const panel = document.getElementById(`items-${btn.dataset.id}`);
        const isExpanded = panel.classList.contains('expanded');

        if (!isExpanded) {
          panel.innerHTML = '<div class="order-items-loading">Loading...</div>';
          panel.classList.add('expanded');
          btn.textContent = 'Hide';
          try {
            const order = await apiRequest(`/orders/${btn.dataset.id}`);
            if (!order.items || order.items.length === 0) {
              panel.innerHTML = '<p class="text-muted-ticket mb-0">No items found.</p>';
              return;
            }
            panel.innerHTML = order.items.map(item => `
              <div class="order-line-item">
                <span>${item.quantity} &times; ${item.dish_name}</span>
                <span class="order-line-total">$${(parseFloat(item.unit_price) * item.quantity).toFixed(2)}</span>
              </div>
            `).join('');
          } catch (err) {
            panel.innerHTML = `<p class="text-danger mb-0">${err.message}</p>`;
          }
        } else {
          panel.classList.remove('expanded');
          btn.textContent = 'View';
        }
      });
    });

    document.querySelectorAll('.print-btn').forEach(btn => {
      btn.addEventListener('click', () => printReceipt(btn.dataset.id));
    });

    document.querySelectorAll('.status-select').forEach(sel => {
      sel.addEventListener('change', async () => {
        const previousValue = sel.dataset.previousValue || sel.value;
        try {
          await apiRequest(`/orders/${sel.dataset.id}/status`, {
            method: 'PUT',
            body: JSON.stringify({ status: sel.value })
          });
          sel.classList.remove('status-pending', 'status-inprogress', 'status-completed');
          sel.classList.add(statusClass(sel.value));
          sel.dataset.previousValue = sel.value;
          showToast(`Order updated to ${sel.value}`, 'success');
        } catch (err) {
          sel.value = previousValue; // revert the dropdown since the update didn't actually save
          showToast(err.message, 'error');
        }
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
      showToast('Select at least one dish', 'error');
      return;
    }

    try {
      const newOrder = await apiRequest('/orders', { method: 'POST', body: JSON.stringify({ items }) });
      showToast('Order placed successfully', 'success');
      loadOrders();
      newOrderForm.reset();
      printReceipt(newOrder.id);
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  loadDishesForOrder();
  loadOrders();
});
