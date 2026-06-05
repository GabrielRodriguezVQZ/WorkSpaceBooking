import { renderNavbar, bindNavbarEvents } from '../components/navbar.js';
import { reservationsService, spacesService } from '../services/api.js';
import { session } from '../auth/session.js';
import { createReservationModal } from '../components/reservationModal.js';

export async function renderDashboard(container) {
  const user = session.get();
  const isAdmin = session.isAdmin();

  container.innerHTML = renderNavbar() + `
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="mb-8 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
          <p class="text-gray-500 dark:text-gray-400 text-sm mt-1">Bienvenido, ${user.name}</p>
        </div>
        <button id="new-reservation-btn" class="btn-primary flex items-center gap-2">
          <span class="text-lg">+</span> Nueva Reserva
        </button>
      </div>
      <div id="stats-grid" class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div class="card animate-pulse"><div class="h-16 bg-gray-200 dark:bg-gray-700 rounded"></div></div>
        <div class="card animate-pulse"><div class="h-16 bg-gray-200 dark:bg-gray-700 rounded"></div></div>
        <div class="card animate-pulse"><div class="h-16 bg-gray-200 dark:bg-gray-700 rounded"></div></div>
        <div class="card animate-pulse"><div class="h-16 bg-gray-200 dark:bg-gray-700 rounded"></div></div>
      </div>
      <div class="card">
        <h2 class="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Próximas reservas</h2>
        <div id="upcoming-reservations">
          <div class="text-center py-8 text-gray-400">Cargando...</div>
        </div>
      </div>
    </main>
  `;

  bindNavbarEvents();
  document.getElementById('new-reservation-btn').addEventListener('click', () => {
    createReservationModal(null, () => renderDashboard(container));
  });

  try {
    const [allReservations, spaces] = await Promise.all([
      isAdmin ? reservationsService.getAll() : reservationsService.getByUser(user.id),
      spacesService.getAll()
    ]);

    const pending = allReservations.filter(r => r.status === 'pending').length;
    const approved = allReservations.filter(r => r.status === 'approved').length;
    const total = allReservations.length;
    const availableSpaces = spaces.filter(s => s.status === 'available').length;

    document.getElementById('stats-grid').innerHTML = `
      ${statCard('📋', 'Total Reservas', total, 'blue')}
      ${statCard('⏳', 'Pendientes', pending, 'yellow')}
      ${statCard('✅', 'Aprobadas', approved, 'green')}
      ${statCard('🏢', 'Espacios Disponibles', availableSpaces, 'purple')}
    `;

    const upcoming = allReservations
      .filter(r => r.date >= new Date().toISOString().split('T')[0] && r.status !== 'cancelled')
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(0, 5);

    document.getElementById('upcoming-reservations').innerHTML = upcoming.length
      ? `<div class="overflow-x-auto"><table class="w-full text-sm">
          <thead><tr class="text-left text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-700">
            ${isAdmin ? '<th class="pb-3 pr-4">Usuario</th>' : ''}
            <th class="pb-3 pr-4">Espacio</th>
            <th class="pb-3 pr-4">Fecha</th>
            <th class="pb-3 pr-4">Horario</th>
            <th class="pb-3">Estado</th>
          </tr></thead>
          <tbody class="divide-y divide-gray-100 dark:divide-gray-700">
            ${upcoming.map(r => `
              <tr class="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                ${isAdmin ? `<td class="py-3 pr-4 font-medium">${r.userName}</td>` : ''}
                <td class="py-3 pr-4">${r.spaceName}</td>
                <td class="py-3 pr-4">${formatDate(r.date)}</td>
                <td class="py-3 pr-4">${r.startTime} - ${r.endTime}</td>
                <td class="py-3"><span class="badge-${r.status}">${statusLabel(r.status)}</span></td>
              </tr>
            `).join('')}
          </tbody>
        </table></div>`
      : `<div class="text-center py-8 text-gray-400 dark:text-gray-500">
          <div class="text-4xl mb-2">📅</div>
          <p>No hay próximas reservas</p>
        </div>`;
  } catch (err) {
    document.getElementById('stats-grid').innerHTML = `<div class="col-span-4 text-red-500">Error cargando datos. ¿Está corriendo json-server?</div>`;
  }
}

function statCard(icon, label, value, color) {
  const colors = { blue: 'text-blue-600 bg-blue-50 dark:bg-blue-900/30', yellow: 'text-yellow-600 bg-yellow-50 dark:bg-yellow-900/30', green: 'text-green-600 bg-green-50 dark:bg-green-900/30', purple: 'text-purple-600 bg-purple-50 dark:bg-purple-900/30' };
  return `<div class="card flex items-center gap-4">
    <div class="text-2xl ${colors[color]} p-3 rounded-xl">${icon}</div>
    <div>
      <p class="text-2xl font-bold text-gray-900 dark:text-white">${value}</p>
      <p class="text-xs text-gray-500 dark:text-gray-400">${label}</p>
    </div>
  </div>`;
}

function formatDate(dateStr) {
  const [y, m, d] = dateStr.split('-');
  return `${d}/${m}/${y}`;
}

function statusLabel(status) {
  const labels = { pending: 'Pendiente', approved: 'Aprobada', rejected: 'Rechazada', cancelled: 'Cancelada' };
  return labels[status] || status;
}
