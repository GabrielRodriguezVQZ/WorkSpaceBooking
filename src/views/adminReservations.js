import { renderNavbar, bindNavbarEvents } from '../components/navbar.js';
import { reservationsService } from '../services/api.js';
import { createReservationModal } from '../components/reservationModal.js';
import { showToast } from '../utils/toast.js';

export async function renderAdminReservations(container) {
  container.innerHTML = renderNavbar() + `
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="mb-6 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Gestión de Reservas</h1>
          <p class="text-gray-500 dark:text-gray-400 text-sm">Control total sobre todas las reservas</p>
        </div>
        <div class="flex gap-3 flex-wrap">
          <input type="text" id="search-input" placeholder="🔍 Buscar..." class="input-field w-44 text-sm">
          <select id="filter-status" class="input-field w-36 text-sm">
            <option value="">Todos</option>
            <option value="pending">Pendiente</option>
            <option value="approved">Aprobada</option>
            <option value="rejected">Rechazada</option>
            <option value="cancelled">Cancelada</option>
          </select>
          <input type="date" id="filter-date" class="input-field w-36 text-sm">
          <button id="new-btn" class="btn-primary text-sm">+ Nueva</button>
        </div>
      </div>
      <div id="table-container">
        <div class="text-center py-12 text-gray-400">Cargando...</div>
      </div>
    </main>
  `;

  bindNavbarEvents();
  let allReservations = [];

  async function load() {
    try {
      allReservations = await reservationsService.getAll();
      renderTable(allReservations);
    } catch {
      document.getElementById('table-container').innerHTML = `<div class="text-red-500 text-center py-8">Error al cargar. ¿Está corriendo json-server?</div>`;
    }
  }

  function renderTable(data) {
    const search = document.getElementById('search-input')?.value.toLowerCase() || '';
    const status = document.getElementById('filter-status')?.value || '';
    const date = document.getElementById('filter-date')?.value || '';
    let filtered = data.filter(r =>
      (!search || r.userName.toLowerCase().includes(search) || r.spaceName.toLowerCase().includes(search) || r.reason.toLowerCase().includes(search)) &&
      (!status || r.status === status) &&
      (!date || r.date === date)
    ).sort((a, b) => b.date.localeCompare(a.date));

    const tc = document.getElementById('table-container');
    if (!filtered.length) {
      tc.innerHTML = `<div class="text-center py-12 text-gray-400"><div class="text-5xl mb-3">📭</div><p>No hay reservas</p></div>`;
      return;
    }
    tc.innerHTML = `
      <div class="card overflow-hidden p-0">
        <div class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead class="bg-gray-50 dark:bg-gray-700/50">
              <tr class="text-left text-gray-600 dark:text-gray-300 text-xs uppercase tracking-wider">
                <th class="px-4 py-3">Usuario</th>
                <th class="px-4 py-3">Espacio</th>
                <th class="px-4 py-3">Fecha</th>
                <th class="px-4 py-3">Horario</th>
                <th class="px-4 py-3">Motivo</th>
                <th class="px-4 py-3">Estado</th>
                <th class="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100 dark:divide-gray-700">
              ${filtered.map(r => `
                <tr class="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                  <td class="px-4 py-3 font-medium">${r.userName}</td>
                  <td class="px-4 py-3">${r.spaceName}</td>
                  <td class="px-4 py-3 whitespace-nowrap">${formatDate(r.date)}</td>
                  <td class="px-4 py-3 whitespace-nowrap">${r.startTime}–${r.endTime}</td>
                  <td class="px-4 py-3 max-w-xs truncate" title="${r.reason}">${r.reason}</td>
                  <td class="px-4 py-3"><span class="badge-${r.status}">${statusLabel(r.status)}</span></td>
                  <td class="px-4 py-3">
                    <div class="flex gap-1 justify-end flex-wrap">
                      ${r.status === 'pending' ? `
                        <button class="approve-btn btn-success text-xs px-2 py-1" data-id="${r.id}">✓</button>
                        <button class="reject-btn btn-danger text-xs px-2 py-1" data-id="${r.id}">✗</button>
                      ` : ''}
                      ${r.status !== 'cancelled' && r.status !== 'rejected' ? `
                        <button class="edit-btn btn-warning text-xs px-2 py-1" data-id="${r.id}">✏️</button>
                      ` : ''}
                      <button class="delete-btn text-xs px-2 py-1 bg-gray-200 dark:bg-gray-600 hover:bg-red-100 dark:hover:bg-red-900 rounded text-gray-600 dark:text-gray-300 transition-colors" data-id="${r.id}">🗑</button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
      <p class="text-xs text-gray-400 dark:text-gray-500 mt-2 text-right">${filtered.length} reserva(s)</p>
    `;
    bindEvents(filtered);
  }

  function bindEvents(data) {
    document.querySelectorAll('.approve-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        await reservationsService.patch(btn.dataset.id, { status: 'approved' });
        showToast('Reserva aprobada', 'success'); load();
      });
    });
    document.querySelectorAll('.reject-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        await reservationsService.patch(btn.dataset.id, { status: 'rejected' });
        showToast('Reserva rechazada', 'warning'); load();
      });
    });
    document.querySelectorAll('.edit-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const r = data.find(x => x.id == btn.dataset.id);
        if (r) createReservationModal(r, load);
      });
    });
    document.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (!confirm('¿Eliminar esta reserva permanentemente?')) return;
        await reservationsService.delete(btn.dataset.id);
        showToast('Reserva eliminada', 'info'); load();
      });
    });
  }

  document.getElementById('new-btn').addEventListener('click', () => createReservationModal(null, load));
  document.getElementById('search-input').addEventListener('input', () => renderTable(allReservations));
  document.getElementById('filter-status').addEventListener('change', () => renderTable(allReservations));
  document.getElementById('filter-date').addEventListener('change', () => renderTable(allReservations));

  load();
}

function formatDate(d) { const [y,m,day] = d.split('-'); return `${day}/${m}/${y}`; }
function statusLabel(s) { return { pending: 'Pendiente', approved: 'Aprobada', rejected: 'Rechazada', cancelled: 'Cancelada' }[s] || s; }
