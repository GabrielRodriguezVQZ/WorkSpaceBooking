const SESSION_KEY = 'ws_booking_session';

export const session = {
  save(user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  },
  get() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY));
    } catch { return null; }
  },
  clear() {
    localStorage.removeItem(SESSION_KEY);
  },
  isAuthenticated() {
    return !!this.get();
  },
  isAdmin() {
    const user = this.get();
    return user?.role === 'admin';
  }
};
