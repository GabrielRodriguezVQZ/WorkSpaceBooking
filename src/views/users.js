import { renderNavbar, bindNavbarEvents } from '../components/navbar.js';
import { usersService } from '../services/api.js';

export async function renderUsers(container) {
  container.innerHTML = renderNavbar() + `
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="mb-6">
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Usuarios Registrados</h1>
        <p class="text-gray-500 dark:text-gray-400 text-sm">Directorio de usuarios del sistema</p>
      </div>
      <div id="users-content">
        <div class="text-center py-12 text-gray-400">Cargando...</div>
      </div>
    </main>
  `;

  bindNavbarEvents();

  try {
    const users = await usersService.getAll();
    document.getElementById('users-content').innerHTML = `
      <div class="card overflow-hidden p-0">
        <div class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead class="bg-gray-50 dark:bg-gray-700/50">
              <tr class="text-left text-gray-600 dark:text-gray-300 text-xs uppercase tracking-wider">
                <th class="px-6 py-3">ID</th>
                <th class="px-6 py-3">Nombre</th>
                <th class="px-6 py-3">Correo</th>
                <th class="px-6 py-3">Rol</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100 dark:divide-gray-700">
              ${users.map(u => `
                <tr class="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                  <td class="px-6 py-4 text-gray-500">#${u.id}</td>
                  <td class="px-6 py-4 font-medium text-gray-900 dark:text-white">${u.name}</td>
                  <td class="px-6 py-4 text-gray-600 dark:text-gray-400">${u.email}</td>
                  <td class="px-6 py-4">
                    <span class="text-xs font-semibold px-2 py-1 rounded-full ${u.role === 'admin' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300' : 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'}">
                      ${u.role}
                    </span>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
      <p class="text-xs text-gray-400 mt-2 text-right">${users.length} usuario(s)</p>
    `;
  } catch {
    document.getElementById('users-content').innerHTML = `<div class="text-red-500 text-center py-8">Error al cargar usuarios.</div>`;
  }
}
