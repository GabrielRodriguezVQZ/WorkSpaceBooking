const BASE_URL = 'http://localhost:3001';

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

// Auth
export const authService = {
  async login(email, password) {
    const users = await request(`/users?email=${encodeURIComponent(email)}`);
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) throw new Error('Credenciales incorrectas');
    const { password: _, ...safeUser } = user;
    return safeUser;
  }
};

// Users
export const usersService = {
  getAll: () => request('/users'),
};

// Spaces
export const spacesService = {
  getAll: () => request('/spaces'),
  getById: (id) => request(`/spaces/${id}`),
  create: (data) => request('/spaces', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/spaces/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => request(`/spaces/${id}`, { method: 'DELETE' }),
};

// Reservations
export const reservationsService = {
  getAll: () => request('/reservations'),
  getByUser: (userId) => request(`/reservations?userId=${userId}`),
  getById: (id) => request(`/reservations/${id}`),
  create: (data) => request('/reservations', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/reservations/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  patch: (id, data) => request(`/reservations/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  delete: (id) => request(`/reservations/${id}`, { method: 'DELETE' }),
};
