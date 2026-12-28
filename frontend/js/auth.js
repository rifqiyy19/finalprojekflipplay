import { API_BASE_URL } from '../config.js';
import {
    clearFieldErrors,
    consumeFlashMessage,
    saveAuthSession,
    showFieldErrors,
} from './api.js';

const alertEl = document.querySelector('#auth-alert');
const loginForm = document.querySelector('#login-form');
const registerForm = document.querySelector('#register-form');

function showAlert(message, type = 'error') {
    if (!alertEl) return;
    alertEl.textContent = message;
    alertEl.className = `alert alert-${type}`;
}

function hideAlert() {
    if (!alertEl) return;
    alertEl.className = 'alert hidden';
    alertEl.textContent = '';
}

const flash = consumeFlashMessage();
if (flash) {
    showAlert(flash.message, flash.type === 'success' ? 'success' : flash.type === 'info' ? 'info' : 'error');
}

if (loginForm) {
    loginForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        hideAlert();
        clearFieldErrors(loginForm);

        const submitBtn = document.querySelector('#login-submit-btn');
        submitBtn.disabled = true;
        submitBtn.textContent = 'Memproses...';

        const email = loginForm.email.value.trim();
        const password = loginForm.password.value;

        try {
            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                },
                body: JSON.stringify({ email, password }),
            });

            const result = await response.json().catch(() => ({}));

            if (response.status === 422 && result.errors) {
                showFieldErrors(loginForm, result.errors);
                showAlert(result.message || 'Periksa kembali input Anda.', 'error');
                return;
            }

            if (!response.ok) {
                showAlert(result.message || 'Email atau password salah.', 'error');
                return;
            }

            saveAuthSession(result);
            const role = result?.user?.role || 'user';
            window.location.href = role === 'creator' ? 'creator-studio.html' : 'index.html';
        } catch (error) {
            showAlert(`Gagal terhubung ke server: ${error.message}`, 'error');
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Login';
        }
    });
}

if (registerForm) {
    registerForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        hideAlert();
        clearFieldErrors(registerForm);

        const submitBtn = document.querySelector('#register-submit-btn');
        submitBtn.disabled = true;
        submitBtn.textContent = 'Mendaftar...';

        const name = registerForm.name.value.trim();
        const email = registerForm.email.value.trim();
        const password = registerForm.password.value;

        try {
            const response = await fetch(`${API_BASE_URL}/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                },
                body: JSON.stringify({ name, email, password }),
            });

            const result = await response.json().catch(() => ({}));

            if (response.status === 422 && result.errors) {
                showFieldErrors(registerForm, result.errors);
                showAlert(result.message || 'Validasi gagal. Periksa input Anda.', 'error');
                return;
            }

            if (!response.ok) {
                showAlert(result.message || 'Registrasi gagal.', 'error');
                return;
            }

            saveAuthSession(result);
            window.location.href = 'index.html';
        } catch (error) {
            showAlert(`Gagal terhubung ke server: ${error.message}`, 'error');
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Register';
        }
    });
}
