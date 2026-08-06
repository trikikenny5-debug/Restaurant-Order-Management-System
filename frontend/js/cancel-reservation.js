document.addEventListener('DOMContentLoaded', () => {
  const lookupForm = document.getElementById('lookupForm');
  if (!lookupForm) return;

  const errorBox = document.getElementById('cancelError');
  const successBox = document.getElementById('cancelSuccess');
  const resultsBox = document.getElementById('reservationResults');

  function statusClass(s) {
    return s === 'Pending' ? 'status-pending' : s === 'Confirmed' ? 'status-completed' : 'status-pending';
  }

  function renderResults(reservations, phone) {
    if (reservations.length === 0) {
      resultsBox.innerHTML = '<p class="text-muted-ticket" style="text-align:center;">No upcoming reservations found for that phone number.</p>';
      return;
    }

    resultsBox.innerHTML = `
      <p class="text-muted-ticket" style="font-size:0.8rem; margin-bottom:0.75rem;">Found ${reservations.length} reservation${reservations.length > 1 ? 's' : ''} — pick one to cancel:</p>
      ${reservations.map(r => `
        <div class="order-chit" style="margin-bottom:0.6rem;">
          <div>
            <div class="order-id">${r.customer_name} — party of ${r.party_size}</div>
            <div class="order-time">${r.reservation_date} at ${r.reservation_time.slice(0, 5)}</div>
          </div>
          <span class="status-select ${statusClass(r.status)}" style="border:none; padding:0.2rem 0.6rem;">${r.status}</span>
          <button class="btn-ticket-outline cancel-one-btn" data-id="${r.id}">Cancel</button>
        </div>
      `).join('')}
    `;

    resultsBox.querySelectorAll('.cancel-one-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (!confirm('Cancel this reservation?')) return;
        btn.disabled = true;
        try {
          const res = await fetch(`${API_BASE}/reservations/cancel`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: parseInt(btn.dataset.id), phone })
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || 'Could not cancel reservation');

          successBox.textContent = `Reservation #${String(btn.dataset.id).padStart(4, '0')} has been cancelled.`;
          successBox.classList.remove('d-none');
          errorBox.classList.add('d-none');
          // Refresh the list so the cancelled one disappears
          lookupForm.dispatchEvent(new Event('submit'));
        } catch (err) {
          btn.disabled = false;
          errorBox.textContent = err.message;
          errorBox.classList.remove('d-none');
        }
      });
    });
  }

  lookupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorBox.classList.add('d-none');
    successBox.classList.add('d-none');

    const phone = document.getElementById('lookupPhone').value.trim();

    try {
      const res = await fetch(`${API_BASE}/reservations/lookup?phone=${encodeURIComponent(phone)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not look up reservations');

      renderResults(data, phone);
    } catch (err) {
      errorBox.textContent = err.message;
      errorBox.classList.remove('d-none');
      resultsBox.innerHTML = '';
    }
  });
});
