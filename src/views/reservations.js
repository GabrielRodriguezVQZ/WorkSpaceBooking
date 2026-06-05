import { renderNavbar, bindNavbarEvents } from '../components/navbar.js';
import { reservationsService } from '../services/api.js';
import { session } from '../auth/session.js';
import { createReservationModal } from '../components/reservationModal.js';
import { showToast } from '../utils/toast.js';

export async function renderReservations(container) {
  const user = session.get();

  container.innerHTML = renderNavbar() + `
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="mb-6 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Mis Reservas</h1>
          <p class="text-gray-500 dark:text-gray-400 text-sm">Gestiona tus reservas de espacios</p>
        </div>
        <div class="flex gap-3 flex-wrap">
          <input type="text" id="search-input" placeholder="🔍 Buscar..." class="input-field w-44 text-sm">
          <select id="filter-status" class="input-field w-36 text-sm">
            <option value="">Todos los estados</option>
            <option value="pending">Pendiente</option>
            <option value="approved">Aprobada</option>
            <option value="rejected">Rechazada</option>
            <option value="cancelled">Cancelada</option>
          </select>
          <button id="new-btn" class="btn-primary text-sm">+ Nueva Reserva</button>
        </div>
      </div>
      <div id="reservations-list">
        <div class="text-center py-12 text-gray-400">Cargando...</div>
      </div>
    </main>
  `;

  bindNavbarEvents();
  let reservations = [];

  async function loadReservations() {
    try {
      reservations = await reservationsService.getByUser(user.id);
      renderList(reservations);
    } catch {
      document.getElementById('reservations-list').innerHTML = `<div class="text-red-500 text-center py-8">Error al cargar reservas. ¿Está corriendo json-server?</div>`;
    }
  }

  function renderList(data) {
    const search = document.getElementById('search-input')?.value.toLowerCase() || '';
    const status = document.getElementById('filter-status')?.value || '';
    let filtered = data.filter(r =>
      (!search || r.spaceName.toLowerCase().includes(search) || r.reason.toLowerCase().includes(search)) &&
      (!status || r.status === status)
    );
    filtered.sort((a, b) => b.date.localeCompare(a.date));

    const list = document.getElementById('reservations-list');
    if (!filtered.length) {
      list.innerHTML = `<div class="text-center py-12 text-gray-400 dark:text-gray-500"><div class="text-5xl mb-3">📭</div><p>No se encontraron reservas</p></div>`;
      return;
    }
    list.innerHTML = `<div class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">${filtered.map(r => reservationCard(r)).join('')}</div>`;
    bindCardEvents(data);
  }

  function reservationCard(r) {
    const canEdit = r.status === 'pending';
    const canCancel = r.status === 'pending' || r.status === 'approved';
    return `
      <div class="card hover:shadow-lg transition-shadow border border-gray-100 dark:border-gray-700">
        <div class="flex justify-between items-start mb-3">
          <h3 class="font-semibold text-gray-900 dark:text-white">${r.spaceName}</h3>
          <span class="badge-${r.status} shrink-0 ml-2">${statusLabel(r.status)}</span>
        </div>
        <div class="space-y-1 text-sm text-gray-600 dark:text-gray-400 mb-4">
          <p>📅 ${formatDate(r.date)}</p>
          <p>⏰ ${r.startTime} - ${r.endTime}</p>
          <p class="truncate">📝 ${r.reason}</p>
        </div>
        <div class="flex gap-2 flex-wrap">
          ${canEdit ? `<button class="edit-btn btn-warning text-xs px-3 py-1.5" data-id="${r.id}">Editar</button>` : ''}
          ${canCancel ? `<button class="cancel-btn btn-danger text-xs px-3 py-1.5" data-id="${r.id}">Cancelar</button>` : ''}
          ${!canEdit && !canCancel ? `<span class="text-xs text-gray-400 italic">Sin acciones disponibles</span>` : ''}
        </div>
      </div>
    `;
  }

  function bindCardEvents(data) {
    document.querySelectorAll('.edit-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const r = data.find(x => x.id == btn.dataset.id);
        if (r) createReservationModal(r, loadReservations);
      });
    });
    document.querySelectorAll('.cancel-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (!confirm('¿Cancelar esta reserva?')) return;
        try {
          await reservationsService.patch(btn.dataset.id, { status: 'cancelled' });
          showToast('Reserva cancelada', 'info');
          loadReservations();
        } catch { showToast('Error al cancelar la reserva', 'error'); }
      });
    });
  }

  document.getElementById('new-btn').addEventListener('click', () => createReservationModal(null, loadReservations));
  document.getElementById('search-input').addEventListener('input', () => renderList(reservations));
  document.getElementById('filter-status').addEventListener('change', () => renderList(reservations));

  loadReservations();
}

function formatDate(d) { const [y,m,day] = d.split('-'); return `${day}/${m}/${y}`; }
function statusLabel(s) { return { pending: 'Pendiente', approved: 'Aprobada', rejected: 'Rechazada', cancelled: 'Cancelada' }[s] || s; }
