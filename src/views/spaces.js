import { renderNavbar, bindNavbarEvents } from '../components/navbar.js';
import { spacesService } from '../services/api.js';
import { showToast } from '../utils/toast.js';

export async function renderSpaces(container) {
  container.innerHTML = renderNavbar() + `
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="mb-6 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Gestión de Espacios</h1>
          <p class="text-gray-500 dark:text-gray-400 text-sm">Administra los espacios disponibles</p>
        </div>
        <button id="new-space-btn" class="btn-primary">+ Nuevo Espacio</button>
      </div>
      <div id="spaces-grid">
        <div class="text-center py-12 text-gray-400">Cargando...</div>
      </div>
    </main>
  `;

  bindNavbarEvents();

  async function load() {
    try {
      const spaces = await spacesService.getAll();
      renderGrid(spaces);
    } catch {
      document.getElementById('spaces-grid').innerHTML = `<div class="text-red-500 text-center py-8">Error al cargar espacios.</div>`;
    }
  }

  function renderGrid(spaces) {
    const grid = document.getElementById('spaces-grid');
    if (!spaces.length) {
      grid.innerHTML = `<div class="text-center py-12 text-gray-400"><div class="text-5xl mb-3">🏢</div><p>No hay espacios registrados</p></div>`;
      return;
    }
    grid.innerHTML = `<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">${spaces.map(s => spaceCard(s)).join('')}</div>`;
    spaces.forEach(s => {
      document.querySelector(`[data-edit="${s.id}"]`)?.addEventListener('click', () => openModal(s));
      document.querySelector(`[data-delete="${s.id}"]`)?.addEventListener('click', async () => {
        if (!confirm(`¿Eliminar el espacio "${s.name}"?`)) return;
        await spacesService.delete(s.id);
        showToast('Espacio eliminado', 'info');
        load();
      });
      document.querySelector(`[data-toggle="${s.id}"]`)?.addEventListener('click', async () => {
        const newStatus = s.status === 'available' ? 'unavailable' : 'available';
        await spacesService.update(s.id, { ...s, status: newStatus });
        showToast(`Espacio ${newStatus === 'available' ? 'habilitado' : 'deshabilitado'}`, 'info');
        load();
      });
    });
  }

  function spaceCard(s) {
    const available = s.status === 'available';
    const icons = { 'Sala de reuniones': '🤝', 'Oficina privada': '🏠', 'Auditorio': '🎭', 'Coworking': '💻' };
    return `
      <div class="card border border-gray-100 dark:border-gray-700 hover:shadow-lg transition-shadow">
        <div class="flex justify-between items-start mb-3">
          <div class="flex items-center gap-2">
            <span class="text-2xl">${icons[s.type] || '🏢'}</span>
            <div>
              <h3 class="font-semibold text-gray-900 dark:text-white">${s.name}</h3>
              <p class="text-xs text-gray-500">${s.type}</p>
            </div>
          </div>
          <span class="text-xs font-semibold px-2 py-1 rounded-full ${available ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' : 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300'}">
            ${available ? 'Disponible' : 'No disponible'}
          </span>
        </div>
        <div class="space-y-1 text-sm text-gray-600 dark:text-gray-400 mb-4">
          <p>👥 Capacidad: ${s.capacity} personas</p>
          <p>📍 ${s.location}</p>
        </div>
        <div class="flex gap-2 flex-wrap">
          <button class="btn-warning text-xs px-3 py-1.5" data-edit="${s.id}">✏️ Editar</button>
          <button class="btn-secondary text-xs px-3 py-1.5" data-toggle="${s.id}">${available ? '🔒 Deshabilitar' : '🔓 Habilitar'}</button>
          <button class="btn-danger text-xs px-3 py-1.5" data-delete="${s.id}">🗑</button>
        </div>
      </div>
    `;
  }

  function openModal(space = null) {
    const isEdit = !!space;
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4';
    modal.innerHTML = `
      <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md p-6">
        <div class="flex justify-between items-center mb-5">
          <h2 class="text-lg font-bold text-gray-900 dark:text-white">${isEdit ? 'Editar Espacio' : 'Nuevo Espacio'}</h2>
          <button id="close-space-modal" class="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
        </div>
        <form id="space-form" class="flex flex-col gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nombre *</label>
            <input type="text" id="space-name" class="input-field" required value="${space?.name || ''}" placeholder="Sala de reuniones A">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tipo *</label>
            <select id="space-type" class="input-field" required>
              ${['Sala de reuniones','Oficina privada','Auditorio','Coworking'].map(t => `<option ${space?.type === t ? 'selected' : ''}>${t}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Capacidad *</label>
            <input type="number" id="space-capacity" class="input-field" min="1" required value="${space?.capacity || ''}">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Ubicación *</label>
            <input type="text" id="space-location" class="input-field" required value="${space?.location || ''}" placeholder="Piso 1, Sala 101">
          </div>
          <div class="flex gap-3 pt-2">
            <button type="button" id="cancel-space-modal" class="btn-secondary flex-1">Cancelar</button>
            <button type="submit" class="btn-primary flex-1">${isEdit ? 'Guardar' : 'Crear'}</button>
          </div>
        </form>
      </div>
    `;
    document.body.appendChild(modal);
    const close = () => modal.remove();
    document.getElementById('close-space-modal').addEventListener('click', close);
    document.getElementById('cancel-space-modal').addEventListener('click', close);
    modal.addEventListener('click', e => { if (e.target === modal) close(); });
    document.getElementById('space-form').addEventListener('submit', async e => {
      e.preventDefault();
      const data = {
        name: document.getElementById('space-name').value.trim(),
        type: document.getElementById('space-type').value,
        capacity: parseInt(document.getElementById('space-capacity').value),
        location: document.getElementById('space-location').value.trim(),
        status: space?.status || 'available'
      };
      try {
        if (isEdit) await spacesService.update(space.id, { ...space, ...data });
        else await spacesService.create(data);
        showToast(isEdit ? 'Espacio actualizado' : 'Espacio creado', 'success');
        close(); load();
      } catch { showToast('Error al guardar el espacio', 'error'); }
    });
  }

  document.getElementById('new-space-btn').addEventListener('click', () => openModal());
  load();
}
