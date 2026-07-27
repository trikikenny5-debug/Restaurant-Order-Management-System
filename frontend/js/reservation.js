// Public reservation booking form — no login required

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('reservationForm');
  if (!form) return;

  // Prefill from the homepage's quick-reserve strip, if the person came from there
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get('date')) document.getElementById('resDate').value = urlParams.get('date');
  if (urlParams.get('time')) document.getElementById('resTime').value = urlParams.get('time');
  if (urlParams.get('guests')) document.getElementById('resPartySize').value = urlParams.get('guests');

  // Prevent picking a past date in the date picker itself
  const todayStr = new Date().toISOString().slice(0, 10);
  const dateInput = document.getElementById('resDate');
  const timeInput = document.getElementById('resTime');
  dateInput.setAttribute('min', todayStr);

  // Restaurant hours: 10:00 AM - 12:00 AM (midnight)
  const OPEN_TIME = '10:00';
  timeInput.setAttribute('max', '23:59');

  function updateTimeMin() {
    if (dateInput.value === todayStr) {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const nowStr = `${hh}:${mm}`;
      // Whichever is later: opening time, or right now
      timeInput.setAttribute('min', nowStr > OPEN_TIME ? nowStr : OPEN_TIME);
    } else {
      timeInput.setAttribute('min', OPEN_TIME);
    }
  }
  dateInput.addEventListener('change', updateTimeMin);
  updateTimeMin();

  const successBox = document.getElementById('resSuccess');
  const errorBox = document.getElementById('resError');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    successBox.classList.add('d-none');
    errorBox.classList.add('d-none');

    const payload = {
      customer_name: document.getElementById('resName').value,
      phone: document.getElementById('resPhone').value,
      party_size: parseInt(document.getElementById('resPartySize').value) || 2,
      reservation_date: document.getElementById('resDate').value,
      reservation_time: document.getElementById('resTime').value,
      notes: document.getElementById('resNotes').value
    };

    try {
      const res = await fetch(`${API_BASE}/reservations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Could not submit reservation');
      }

      successBox.innerHTML = `Thanks! Your reservation request <strong>#${String(data.id).padStart(4, '0')}</strong> has been sent — we'll confirm shortly.
        <br>Save this ID — you can <a href="cancel-reservation.html">cancel your reservation</a> anytime using it plus your phone number.`;
      successBox.classList.remove('d-none');
      form.reset();
      document.getElementById('resPartySize').value = 2;
    } catch (err) {
      errorBox.textContent = err.message;
      errorBox.classList.remove('d-none');
    }
  });
});
