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
        window.location.href = 'login.html';
      } catch (err) {
        errorBox.textContent = err.message;
        errorBox.classList.remove('d-none');
      }
    });
  }

  if (loginForm) {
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
      window.location.href = 'login.html';
    });
  }

  if (navAuthArea) {
    navAuthArea.innerHTML = isLoggedIn()
      ? '<a href="dishes.html" class="nav-link d-inline">Menu</a><a href="orders.html" class="nav-link d-inline">Orders</a><a href="dashboard.html" class="nav-link d-inline">Dashboard</a><button id="logoutBtn" class="btn btn-outline-danger btn-sm ms-2">Logout</button>'
      : '<a href="login.html" class="btn btn-primary btn-sm">Login</a>';

    const dynamicLogout = document.getElementById('logoutBtn');
    if (dynamicLogout) {
      dynamicLogout.addEventListener('click', () => {
        clearToken();
        window.location.href = 'login.html';
      });
    }
  }

  // Redirect to login if visiting a protected page without a token
  const protectedPages = ['dishes.html', 'orders.html', 'dashboard.html'];
  const currentPage = window.location.pathname.split('/').pop();
  if (protectedPages.includes(currentPage) && !isLoggedIn()) {
    window.location.href = 'login.html';
  }
});
