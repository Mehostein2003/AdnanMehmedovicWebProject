// Keeps the login session in localStorage: the JWT token and the logged-in user.
// The backend checks the token on every protected request; this file only decides what the UI shows.
const auth = {
  getToken() {
    return localStorage.getItem('token');
  },

  getUser() {
    return JSON.parse(localStorage.getItem('user') || 'null');
  },

  isLoggedIn() {
    return this.getToken() !== null;
  },

  isAdmin() {
    return this.getUser()?.role === 'admin';
  },

  // result = response of POST /auth/login or /auth/register: { token, expires_at, user }
  save(result) {
    localStorage.setItem('token', result.token);
    this.setUser(result.user);
  },

  setUser(user) {
    localStorage.setItem('user', JSON.stringify(user));
  },

  clear() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  logout() {
    this.clear();
    updateNav();
    showMessage('You are logged out.', 'info');
    location.hash = '#/home';
  }
};

// Shows or hides the elements marked with data-show="guest|user|admin" (navigation and pages).
function updateNav(root = document) {
  const user = auth.getUser();
  root.querySelectorAll('[data-show]').forEach(el => {
    const rule = el.dataset.show;
    const visible = (rule === 'guest' && !user)
      || (rule === 'user' && user)
      || (rule === 'admin' && user?.role === 'admin')
      || (rule === 'customer' && user?.role === 'customer');
    el.classList.toggle('d-none', !visible);
  });
  const navUser = document.getElementById('navUser');
  if (user) navUser.textContent = `${user.name} (${user.role})`;
}

document.getElementById('logoutBtn').addEventListener('click', () => auth.logout());
