import './style.css';
import { initRouter } from './router/router.js';

// Apply dark mode from localStorage
if (localStorage.getItem('darkMode') === 'true') {
  document.documentElement.classList.add('dark');
}

// Start the SPA router
initRouter();
