import { spacesService, reservationsService } from '../services/api.js';
import { session } from '../auth/session.js';
import { showToast } from '../utils/toast.js';

export function createReservationModal(existingReservation = null, onSuccess = null) {
  const modal = document.createElement('div');
  modal.id = 'reservation-modal';
  modal.className = 'fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4';

  const isEdit = !!existingReservation;
  modal.innerHTML = `
    <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-lg p-6 animate-pulse-once">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-xl font-bold text-gray-900 dark:text-white">${isEdit ? 'Editar Reserva' : 'Nueva Reserva'}</h2>
        <button id="close-modal" class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-2xl leading-none">&times;</button>
      </div>
      <form id="reservation-form" class="flex flex-col gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Espacio *</label>
          <select id="space-select" class="input-field" required>
            <option value="">Cargando espacios...</option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Fecha *</label>
          <input type="date" id="reservation-date" class="input-field" required min="${new Date().toISOString().split('T')[0]}" value="${existingReservation?.date || ''}">
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Hora inicio *</label>
            <input type="time" id="start-time" class="input-field" required value="${existingReservation?.startTime || ''}">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Hora fin *</label>
            <input type="time" id="end-time" class="input-field" required value="${existingReservation?.endTime || ''}">
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Motivo *</label>
          <textarea id="reason" class="input-field resize-none h-20" required placeholder="Describe el motivo de la reserva...">${existingReservation?.reason || ''}</textarea>
        </div>
        <div class="flex gap-3 pt-2">
          <button type="button" id="cancel-modal" class="btn-secondary flex-1">Cancelar</button>
          <button type="submit" class="btn-primary flex-1">${isEdit ? 'Guardar cambios' : 'Crear reserva'}</button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(modal);

  // Load spaces
  spacesService.getAll().then(spaces => {
    const select = document.getElementById('space-select');
    const available = spaces.filter(s => s.status === 'available');
    select.innerHTML = `<option value="">Selecciona un espacio</option>` +
      available.map(s => `<option value="${s.id}" data-name="${s.name}" ${existingReservation?.spaceId === s.id ? 'selected' : ''}>${s.name} - ${s.type} (Cap: ${s.capacity})</option>`).join('');
  });

  const closeModal = () => modal.remove();
  document.getElementById('close-modal').addEventListener('click', closeModal);
  document.getElementById('cancel-modal').addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

  document.getElementById('reservation-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const spaceSelect = document.getElementById('space-select');
    const spaceId = parseInt(spaceSelect.value);
    const spaceName = spaceSelect.options[spaceSelect.selectedIndex]?.dataset.name;
    const date = document.getElementById('reservation-date').value;
    const startTime = document.getElementById('start-time').value;
    const endTime = document.getElementById('end-time').value;
    const reason = document.getElementById('reason').value.trim();

    if (!spaceId || !date || !startTime || !endTime || !reason) {
      showToast('Por favor completa todos los campos', 'warning'); return;
    }
    if (startTime >= endTime) {
      showToast('La hora de fin debe ser posterior a la de inicio', 'warning'); return;
    }

    try {
      // Check for conflicts
      const all = await reservationsService.getAll();
      const conflicts = all.filter(r =>
        r.spaceId === spaceId &&
        r.date === date &&
        r.status !== 'cancelled' && r.status !== 'rejected' &&
        r.id !== existingReservation?.id &&
        startTime < r.endTime && endTime > r.startTime
      );
      if (conflicts.length > 0) {
        showToast('Ya existe una reserva para ese espacio y horario', 'error'); return;
      }

      const user = session.get();
      const data = { userId: user.id, userName: user.name, spaceId, spaceName, date, startTime, endTime, reason, status: 'pending' };

      if (isEdit) {
        await reservationsService.update(existingReservation.id, { ...existingReservation, ...data });
        showToast('Reserva actualizada correctamente', 'success');
      } else {
        await reservationsService.create(data);
        showToast('Reserva creada correctamente', 'success');
      }
      closeModal();
      if (onSuccess) onSuccess();
    } catch (err) {
      showToast('Error al procesar la reserva', 'error');
    }
  });
}
