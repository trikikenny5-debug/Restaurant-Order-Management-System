document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('cancelForm');
  if (!form) return;

  const successBox = document.getElementById('cancelSuccess');
  const errorBox = document.getElementById('cancelError');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    successBox.classList.add('d-none');
    errorBox.classList.add('d-none');

    // Accept either "0007" or "7" as the ID
    const rawId = document.getElementById('cancelId').value.trim();
    const id = parseInt(rawId, 10);
    const phone = document.getElementById('cancelPhone').value.trim();

    if (!id) {
      errorBox.textContent = 'Please enter a valid reservation ID';
      errorBox.classList.remove('d-none');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/reservations/cancel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, phone })
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Could not cancel reservation');
      }

      successBox.textContent = `Reservation #${String(id).padStart(4, '0')} has been cancelled.`;
      successBox.classList.remove('d-none');
      form.reset();
    } catch (err) {
      errorBox.textContent = err.message;
      errorBox.classList.remove('d-none');
    }
  });
});
