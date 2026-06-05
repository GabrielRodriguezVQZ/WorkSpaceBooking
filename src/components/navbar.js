import { session } from '../auth/session.js';
import { navigate } from '../router/router.js';
import { showToast } from '../utils/toast.js';

export function renderNavbar() {
  const user = session.get();
  const isAdmin = session.isAdmin();
  const isDark = document.documentElement.classList.contains('dark');

  return `
    <nav class="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 sticky top-0 z-40">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center h-16">
          <div class="flex items-center gap-6">
            <a href="#/dashboard" class="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-bold text-xl no-underline">
              <span class="text-2xl">🏢</span>
              <span>WorkSpace</span>
            </a>
            <div class="hidden md:flex items-center gap-1">
              <a href="#/dashboard" class="nav-link px-3 py-2 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                Dashboard
              </a>
              <a href="#/reservations" class="nav-link px-3 py-2 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                Mis Reservas
              </a>
              ${isAdmin ? `
              <a href="#/admin/reservations" class="nav-link px-3 py-2 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                Gestión Reservas
              </a>
              <a href="#/admin/spaces" class="nav-link px-3 py-2 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                Espacios
              </a>
              <a href="#/admin/users" class="nav-link px-3 py-2 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                Usuarios
              </a>
              ` : ''}
            </div>
          </div>
          <div class="flex items-center gap-3">
            <button id="dark-toggle" class="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-lg" title="Toggle dark mode">
              ${isDark ? '☀️' : '🌙'}
            </button>
            <div class="flex items-center gap-2">
              <span class="hidden sm:inline text-sm text-gray-600 dark:text-gray-400">
                <span class="font-medium">${user?.name}</span>
                <span class="ml-1 px-1.5 py-0.5 rounded text-xs font-semibold ${isAdmin ? 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300' : 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'}">${user?.role}</span>
              </span>
              <button id="logout-btn" class="btn-danger text-sm px-3 py-1.5">Salir</button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  `;
}

export function bindNavbarEvents() {
  document.getElementById('logout-btn')?.addEventListener('click', () => {
    session.clear();
    showToast('Sesión cerrada correctamente', 'info');
    navigate('#/login');
  });
  document.getElementById('dark-toggle')?.addEventListener('click', () => {
    document.documentElement.classList.toggle('dark');
    localStorage.setItem('darkMode', document.documentElement.classList.contains('dark'));
    // Re-render navbar icon
    const btn = document.getElementById('dark-toggle');
    if (btn) btn.textContent = document.documentElement.classList.contains('dark') ? '☀️' : '🌙';
  });
}
