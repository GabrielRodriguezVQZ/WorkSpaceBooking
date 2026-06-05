import { session } from '../auth/session.js';
import { renderLogin } from '../views/login.js';
import { renderDashboard } from '../views/dashboard.js';
import { renderReservations } from '../views/reservations.js';
import { renderAdminReservations } from '../views/adminReservations.js';
import { renderSpaces } from '../views/spaces.js';
import { renderUsers } from '../views/users.js';
import { showToast } from '../utils/toast.js';

const routes = {
  '#/login': { component: renderLogin, public: true },
  '#/dashboard': { component: renderDashboard, auth: true },
  '#/reservations': { component: renderReservations, auth: true },
  '#/admin/reservations': { component: renderAdminReservations, auth: true, admin: true },
  '#/admin/spaces': { component: renderSpaces, auth: true, admin: true },
  '#/admin/users': { component: renderUsers, auth: true, admin: true },
};

function navigate(hash) {
  window.location.hash = hash;
}

function getCurrentHash() {
  return window.location.hash || '#/login';
}

function authGuard(route) {
  if (!route) return '#/login';
  if (route.public) return null;
  if (route.auth && !session.isAuthenticated()) return '#/login';
  if (route.admin && !session.isAdmin()) {
    showToast('Acceso denegado: se requiere rol administrador', 'error');
    return '#/dashboard';
  }
  return null;
}

export function initRouter() {
  function render() {
    const hash = getCurrentHash();
    const route = routes[hash];
    const redirect = authGuard(route);
    if (redirect) { navigate(redirect); return; }
    const app = document.getElementById('app');
    if (route && route.component) {
      route.component(app);
    } else {
      if (session.isAuthenticated()) navigate('#/dashboard');
      else navigate('#/login');
    }
  }
  window.addEventListener('hashchange', render);
  render();
}

export { navigate };
