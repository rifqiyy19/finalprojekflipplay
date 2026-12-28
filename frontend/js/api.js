import { API_BASE_URL } from '../config.js';

const STORAGE_KEYS = {
    token: 'token',
    role: 'userRole',
    name: 'userName',
    id: 'userId',
};

const FLASH_KEY = 'flipplay_flash';

/**
 * Menyimpan pesan flash sementara di sessionStorage agar tampil setelah redirect.
 */
export function setFlashMessage(message, type = 'info') {
    sessionStorage.setItem(FLASH_KEY, JSON.stringify({ message, type }));
}

/**
 * Mengambil dan menghapus pesan flash dari sessionStorage.
 */
export function consumeFlashMessage() {
    const raw = sessionStorage.getItem(FLASH_KEY);
    if (!raw) return null;
    sessionStorage.removeItem(FLASH_KEY);
    try {
        return JSON.parse(raw);
    } catch {
        return null;
    }
}

/**
 * Menyimpan data sesi autentikasi (token JWT & info user) ke localStorage.
 */
export function saveAuthSession(result) {
    const token = result?.authorization?.token || result?.token || '';
    const user = result?.user || {};
    if (token) localStorage.setItem(STORAGE_KEYS.token, token);
    localStorage.setItem(STORAGE_KEYS.role, user.role || 'user');
    if (user.name) localStorage.setItem(STORAGE_KEYS.name, user.name);
    if (user.id !== undefined) localStorage.setItem(STORAGE_KEYS.id, String(user.id));
}

/**
 * Menghapus seluruh data autentikasi dari localStorage.
 */
export function clearAuthSession() {
    localStorage.removeItem(STORAGE_KEYS.token);
    localStorage.removeItem(STORAGE_KEYS.role);
    localStorage.removeItem(STORAGE_KEYS.name);
    localStorage.removeItem(STORAGE_KEYS.id);
}

/**
 * Mengambil informasi user yang sedang login dari localStorage.
 */
export function getAuthSession() {
    return {
        token: localStorage.getItem(STORAGE_KEYS.token),
        role: localStorage.getItem(STORAGE_KEYS.role),
        name: localStorage.getItem(STORAGE_KEYS.name),
        id: localStorage.getItem(STORAGE_KEYS.id),
    };
}

/**
 * Penanganan global saat token kedaluwarsa atau tidak valid (HTTP 401).
 */
export function handleExpiredSession() {
    clearAuthSession();
    setFlashMessage('Sesi Anda telah berakhir atau tidak valid. Silakan login kembali.', 'error');
    window.location.href = 'login.html';
}

/**
 * Pembungkus fetch terpusat untuk seluruh request ke Laravel API.
 * Otomatis melampirkan Bearer token, menangani FormData, 401, dan parsing JSON error.
 */
export async function apiFetch(endpoint, options = {}) {
    const token = localStorage.getItem(STORAGE_KEYS.token);

    const headers = {
        Accept: 'application/json',
        ...options.headers,
    };

    if (!(options.body instanceof FormData) && options.body) {
        headers['Content-Type'] = 'application/json';
    }

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
    });

    if (response.status === 401) {
        handleExpiredSession();
        throw new Error('Sesi berakhir, silakan login ulang.');
    }

    if (!response.ok) {
        const errorBody = await response.json().catch(() => null);
        const error = new Error(errorBody?.message || `Terjadi kesalahan pada server (${response.status})`);
        error.status = response.status;
        error.body = errorBody;
        throw error;
    }

    if (response.status === 204) return null;

    return response.json();
}

/**
 * Logout user dengan memanggil endpoint /auth/logout lalu membersihkan token lokal.
 */
export async function logout() {
    try {
        await apiFetch('/auth/logout', { method: 'POST' });
    } catch {
        // Tetap lanjut hapus token lokal meskipun request logout gagal
    } finally {
        clearAuthSession();
        setFlashMessage('Anda telah berhasil logout.', 'success');
        window.location.href = 'login.html';
    }
}

/**
 * Menyesuaikan tampilan navigasi berdasarkan status login dan role pengguna.
 */
export function renderNavigation() {
    const { token, role, name } = getAuthSession();

    const creatorMenuEl = document.querySelector('#creator-studio-menu');
    const guestActionsEl = document.querySelector('#nav-guest-actions');
    const userActionsEl = document.querySelector('#nav-user-actions');
    const userNameEl = document.querySelector('#nav-user-name');
    const userRoleEl = document.querySelector('#nav-user-role');
    const logoutBtn = document.querySelector('#logout-btn');

    if (creatorMenuEl) {
        if (token && role === 'creator') {
            creatorMenuEl.classList.remove('hidden');
        } else {
            creatorMenuEl.classList.add('hidden');
        }
    }

    if (guestActionsEl && userActionsEl) {
        if (token) {
            guestActionsEl.classList.add('hidden');
            userActionsEl.classList.remove('hidden');
            if (userNameEl) userNameEl.textContent = name || 'Pengguna';
            if (userRoleEl) {
                userRoleEl.textContent = role === 'creator' ? 'Creator' : 'User';
                userRoleEl.className = `role-badge role-${role || 'user'}`;
            }
        } else {
            guestActionsEl.classList.remove('hidden');
            userActionsEl.classList.add('hidden');
        }
    }

    if (logoutBtn && !logoutBtn.dataset.bound) {
        logoutBtn.dataset.bound = 'true';
        logoutBtn.addEventListener('click', async () => {
            logoutBtn.disabled = true;
            logoutBtn.textContent = 'Keluar...';
            await logout();
        });
    }
}


export function requireCreator() {
    const { token, role } = getAuthSession();
    if (!token) {
        setFlashMessage('Silakan login terlebih dahulu untuk mengakses Creator Studio.', 'error');
        window.location.href = 'login.html';
        return false;
    }
    if (role !== 'creator') {
        setFlashMessage('Akses ditolak: hanya akun dengan role Creator yang dapat membuka Creator Studio.', 'error');
        window.location.href = 'login.html';
        return false;
    }
    return true;
}


export function showFieldErrors(form, errors = {}) {
    Object.entries(errors).forEach(([field, messages]) => {
        const errorEl = form.querySelector(`#error-${field}`);
        if (errorEl) {
            errorEl.textContent = Array.isArray(messages) ? messages[0] : messages;
        }
        const inputEl = form.querySelector(`[name="${field}"]`);
        if (inputEl) {
            inputEl.classList.add('input-invalid');
        }
    });
}

/**
 * Membersihkan seluruh pesan error validasi pada form.
 */
export function clearFieldErrors(form) {
    form.querySelectorAll('[id^="error-"]').forEach((el) => {
        el.textContent = '';
    });
    form.querySelectorAll('.input-invalid').forEach((el) => {
        el.classList.remove('input-invalid');
    });
}

/**
 * Escape karakter HTML untuk mencegah celah XSS saat merender data dari API.
 */
export function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}
