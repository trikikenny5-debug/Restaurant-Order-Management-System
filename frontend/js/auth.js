// Handles register/login forms and nav login-state display

document.addEventListener('DOMContentLoaded', () => {
  const registerForm = document.getElementById('registerForm');
  const loginForm = document.getElementById('loginForm');
  const logoutBtn = document.getElementById('logoutBtn');
  const navAuthArea = document.getElementById('navAuthArea');

  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const username = document.getElementById('regUsername').value;
      const password = document.getElementById('regPassword').value;
      const errorBox = document.getElementById('regError');
      try {
        await apiRequest('/auth/register', {
          method: 'POST',
          body: JSON.stringify({ username, password })
        });
        window.location.href = 'staff-portal.html';
      } catch (err) {
        errorBox.textContent = err.message;
        errorBox.classList.remove('d-none');
      }
    });
  }

  if (loginForm) {
    // If we got bounced here because a session expired mid-use, say so
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('expired') === '1') {
      const errorBox = document.getElementById('loginError');
      errorBox.textContent = 'Your session has expired — please log in again.';
      errorBox.classList.remove('d-none');
    }

    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const username = document.getElementById('loginUsername').value;
      const password = document.getElementById('loginPassword').value;
      const errorBox = document.getElementById('loginError');
      try {
        const data = await apiRequest('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ username, password })
        });
        setToken(data.token);
        window.location.href = 'dishes.html';
      } catch (err) {
        errorBox.textContent = err.message;
        errorBox.classList.remove('d-none');
      }
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      clearToken();
      window.location.href = 'index.html';
    });
  }

  if (navAuthArea) {
    const loggedIn = isLoggedIn();

    const publicLinks = `
      <a href="index.html">Home</a>
      <a href="menu.html">Menu</a>
      <a href="index.html#atmosphere">About</a>
      <a href="reservation.html">Reserve a Table</a>
      <a href="cancel-reservation.html">Cancel Reservation</a>
    `;

    // Note: no "Staff Login" link is shown here on purpose — staff access the
    // portal via a private, unlisted URL (staff-portal.html) rather than a
    // public nav link. This is basic obscurity, not real security; the real
    // protection is still the JWT check on every staff-only route/page.
    const staffLinks = loggedIn ? `
      <div class="nav-drawer-divider">Staff</div>
      <a href="dishes.html">Manage Menu</a>
      <a href="orders.html">Orders</a>
      <a href="manage-reservations.html">Reservations</a>
      <a href="dashboard.html">Dashboard</a>
      <button id="logoutBtn" class="btn-ticket-outline">Logout</button>
    ` : '';

    navAuthArea.innerHTML = `
      <div id="navLinksWrap" class="nav-links-wrap">
        ${publicLinks}
        ${staffLinks}
      </div>
    `;

    const dynamicLogout = document.getElementById('logoutBtn');
    if (dynamicLogout) {
      dynamicLogout.addEventListener('click', () => {
        clearToken();
        window.location.href = 'index.html';
      });
    }
  }

  // Redirect to the staff portal if visiting a protected (staff-only) page without a token
  const protectedPages = ['dishes.html', 'orders.html', 'dashboard.html', 'manage-reservations.html'];
  const currentPage = window.location.pathname.split('/').pop();
  if (protectedPages.includes(currentPage) && !isLoggedIn()) {
    window.location.href = 'staff-portal.html';
  }
});
