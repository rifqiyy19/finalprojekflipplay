/**
 * Konfigurasi terpusat Base URL API FlipPlay.
 * Saat deploy ke production (misal Vercel), ubah nilai ini
 * ke domain backend production (misal https://flipplay-api.up.railway.app/api).
 */
export const API_BASE_URL =
    (typeof window !== 'undefined' && window.ENV && window.ENV.API_BASE_URL) ||
    'http://127.0.0.1:8000/api';
