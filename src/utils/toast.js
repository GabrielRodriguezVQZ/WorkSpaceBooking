export function showToast(message, type = 'info', duration = 3000) {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  const colors = {
    success: 'bg-green-600',
    error: 'bg-red-600',
    warning: 'bg-yellow-500',
    info: 'bg-blue-600'
  };
  const icons = { success: '✓', error: '✗', warning: '⚠', info: 'ℹ' };
  toast.className = `${colors[type] || colors.info} text-white px-5 py-3 rounded-lg shadow-lg flex items-center gap-2 transform translate-x-full transition-transform duration-300 text-sm font-medium`;
  toast.innerHTML = `<span class="font-bold text-base">${icons[type]}</span><span>${message}</span>`;
  container.appendChild(toast);
  requestAnimationFrame(() => { toast.classList.remove('translate-x-full'); });
  setTimeout(() => {
    toast.classList.add('translate-x-full');
    toast.addEventListener('transitionend', () => toast.remove());
  }, duration);
}
