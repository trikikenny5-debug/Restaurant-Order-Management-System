document.addEventListener('DOMContentLoaded', () => {
  const reservationList = document.getElementById('reservationList');
  if (!reservationList) return;

  const statusClass = (s) => s === 'Pending' ? 'status-pending' : s === 'Confirmed' ? 'status-completed' : 'status-pending';

  async function loadReservations() {
    try {
      const reservations = await apiRequest('/reservations');
      renderReservations(reservations);
    } catch (err) {
      reservationList.innerHTML = `<div class="alert alert-danger">${err.message}</div>`;
    }
  }

  function renderReservations(reservations) {
    if (reservations.length === 0) {
      reservationList.innerHTML = '<p class="text-muted-ticket">No reservations yet.</p>';
      return;
    }

    reservationList.innerHTML = reservations.map(r => `
      <div class="order-chit" style="align-items:flex-start;">
        <div>
          <div class="order-id">${r.customer_name} — party of ${r.party_size}</div>
          <div class="order-time">${r.reservation_date} at ${r.reservation_time.slice(0,5)} &middot; ${r.phone}</div>
          ${r.notes ? `<div class="order-time" style="font-style:italic;">"${r.notes}"</div>` : ''}
        </div>
        <select class="form-select form-select-sm status-select ${r.status === 'Cancelled' ? 'status-pending' : statusClass(r.status)}" style="width:150px" data-id="${r.id}">
          <option value="Pending" ${r.status === 'Pending' ? 'selected' : ''}>Pending</option>
          <option value="Confirmed" ${r.status === 'Confirmed' ? 'selected' : ''}>Confirmed</option>
          <option value="Cancelled" ${r.status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
        </select>
      </div>
    `).join('');

    document.querySelectorAll('.status-select').forEach(sel => {
      sel.addEventListener('change', async () => {
        const previousValue = sel.dataset.previousValue || sel.value;
        try {
          await apiRequest(`/reservations/${sel.dataset.id}/status`, {
            method: 'PUT',
            body: JSON.stringify({ status: sel.value })
          });
          sel.dataset.previousValue = sel.value;
          showToast(`Reservation updated to ${sel.value}`, 'success');
        } catch (err) {
          sel.value = previousValue;
          showToast(err.message, 'error');
        }
      });
    });
  }

  loadReservations();
});
