// Hash router: loads HTML templates from views/ into #app without page reloads,
// then runs the page's controller (js/pages/*.js), which loads the data with AJAX.
// access: public = everyone, guest = only logged out, user = logged in, admin = admins only.
const routes = {
  home:      { title: 'Home', access: 'public' },
  login:     { title: 'Log in', access: 'guest' },
  register:  { title: 'Register', access: 'guest' },
  vehicles:  { title: 'Vehicles', access: 'public' },
  vehicle:   { title: 'Vehicle details', access: 'public' },
  dashboard: { title: 'My dashboard', access: 'user' },
  profile:   { title: 'Profile', access: 'user' },
  admin:     { title: 'Admin', access: 'admin' }
};
const app = document.getElementById('app');

async function loadRoute() {
  // "#/vehicle?id=3" -> name "vehicle", params { id: "3" }
  const [path, query] = location.hash.replace(/^#\//, '').split('?');
  let name = path || 'home';
  if (!routes[name]) name = 'home';
  const params = Object.fromEntries(new URLSearchParams(query || ''));
  const route = routes[name];

  // The UI follows the roles; the backend still checks every request (401 / 403).
  if ((route.access === 'user' || route.access === 'admin') && !auth.isLoggedIn()) {
    showMessage('Please log in first.', 'warning');
    location.hash = '#/login';
    return;
  }
  if (route.access === 'guest' && auth.isLoggedIn()) {
    location.hash = '#/dashboard';
    return;
  }

  updateNav();
  document.title = `${route.title} | Redline Autos`;
  document.querySelectorAll('#nav .nav-link').forEach(a =>
    a.classList.toggle('active', a.getAttribute('href') === `#/${name}`));
  bootstrap.Collapse.getInstance(document.getElementById('nav'))?.hide();
  window.scrollTo(0, 0);

  if (route.access === 'admin' && !auth.isAdmin()) {
    app.innerHTML = `<div class="container page"><div class="alert alert-danger">
      <h4 class="alert-heading">403 &middot; No permission</h4>
      This page is only for administrators. <a href="#/dashboard">Go to your dashboard</a>.</div></div>`;
    return;
  }

  try {
    const res = await fetch(`views/${name}.html`);
    if (!res.ok) throw new Error(res.status);
    app.innerHTML = await res.text();
  } catch (e) {
    app.innerHTML = '<div class="container page"><div class="alert alert-danger">Could not load this page.</div></div>';
    return;
  }
  updateNav(app); // data-show elements inside the page

  if (pages[name]) {
    try {
      await pages[name](params);
    } catch (error) {
      handleError(error);
    }
  }
}

app.addEventListener('submit', e => e.preventDefault()); // forms are sent with AJAX, never by the browser
window.addEventListener('hashchange', loadRoute);
loadRoute();
