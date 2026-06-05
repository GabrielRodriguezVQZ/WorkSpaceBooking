import { authService } from '../services/api.js';
import { session } from '../auth/session.js';
import { navigate } from '../router/router.js';
import { showToast } from '../utils/toast.js';

export function renderLogin(container) {
  if (session.isAuthenticated()) { navigate('#/dashboard'); return; }

  container.innerHTML = `
    <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <div class="w-full max-w-md">
        <div class="text-center mb-8">
          <div class="text-6xl mb-3">🏢</div>
          <h1 class="text-3xl font-bold text-gray-900 dark:text-white">WorkSpace Booking</h1>
          <p class="text-gray-500 dark:text-gray-400 mt-1">Sistema de reserva de espacios</p>
        </div>
        <div class="card shadow-xl">
          <h2 class="text-xl font-semibold text-gray-800 dark:text-gray-100 mb-6 text-center">Iniciar Sesión</h2>
          <form id="login-form" class="flex flex-col gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Correo electrónico</label>
              <input type="email" id="email" class="input-field" placeholder="correo@riwi.com" required autocomplete="email">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Contraseña</label>
              <input type="password" id="password" class="input-field" placeholder="••••••••" required autocomplete="current-password">
            </div>
            <div id="login-error" class="hidden bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm rounded-lg px-3 py-2"></div>
            <button type="submit" id="login-btn" class="btn-primary w-full mt-2 py-3 text-base">
              Ingresar
            </button>
          </form>
          <div class="mt-6 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <p class="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wide">Usuarios de prueba:</p>
            <div class="space-y-1 text-xs text-gray-600 dark:text-gray-300">
              <div class="flex gap-2 items-center">
                <span class="bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300 px-1.5 py-0.5 rounded font-semibold">admin</span>
                <span>admin@riwi.com / admin123</span>
              </div>
              <div class="flex gap-2 items-center">
                <span class="bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 px-1.5 py-0.5 rounded font-semibold">user</span>
                <span>juan@riwi.com / user123</span>
              </div>
              <div class="flex gap-2 items-center">
                <span class="bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 px-1.5 py-0.5 rounded font-semibold">user</span>
                <span>maria@riwi.com / user123</span>
              </div>
            </div>
          </div>
        </div>
        <p class="text-center text-sm text-gray-400 dark:text-gray-500 mt-4">Riwi Academy © 2026</p>
      </div>
    </div>
  `;

  const form = document.getElementById('login-form');
  const errorDiv = document.getElementById('login-error');
  const btn = document.getElementById('login-btn');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorDiv.classList.add('hidden');
    btn.disabled = true;
    btn.textContent = 'Ingresando...';
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    try {
      const user = await authService.login(email, password);
      session.save(user);
      showToast(`¡Bienvenido, ${user.name}!`, 'success');
      navigate('#/dashboard');
    } catch (err) {
      errorDiv.textContent = err.message || 'Error al iniciar sesión';
      errorDiv.classList.remove('hidden');
      btn.disabled = false;
      btn.textContent = 'Ingresar';
    }
  });
}
