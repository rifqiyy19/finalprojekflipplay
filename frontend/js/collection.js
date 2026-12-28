import {
    apiFetch,
    consumeFlashMessage,
    escapeHtml,
    renderNavigation,
    getAuthSession,
    setFlashMessage
} from './api.js';

const listEl = document.querySelector('#collection-list');
const loadingEl = document.querySelector('#loading-state');
const errorEl = document.querySelector('#error-state');
const flashEl = document.querySelector('#flash-banner');

const session = getAuthSession();

function showFlash() {
    const flash = consumeFlashMessage();

    if (!flash || !flashEl) return;

    flashEl.textContent = flash.message;
    flashEl.className =
        `alert alert-${flash.type === 'error' ? 'error' : 'success'}`;
}

function renderCollection(items) {
    if (!items.length) {
        listEl.innerHTML = `
            <div class="panel" style="grid-column:1/-1;text-align:center;">
                <h3>Koleksimu masih kosong.</h3>
                <p class="media-meta">
                    Yuk, cari Anime atau Manga favoritmu.
                </p>
                <a href="index.html" class="btn">Jelajahi Katalog</a>
            </div>
        `;
        return;
    }

    listEl.innerHTML = items.map(item => {
        const typeClass = item.type === 'Anime'
            ? 'type-anime'
            : 'type-manga';

        const countText = item.type === 'Anime'
            ? `${escapeHtml(item.episodes ?? '-')} Episode`
            : `${escapeHtml(item.chapters ?? '-')} Chapter`;

        const thumbnail = item.thumbnail
            ? `<img class="media-thumb" src="${escapeHtml(item.thumbnail)}" alt="${escapeHtml(item.title)}" loading="lazy">`
            : `<div class="media-thumb-placeholder">Tidak ada thumbnail</div>`;

        return `
            <article class="media-card">
                <div class="media-thumb-wrap">
                    ${thumbnail}
                    <span class="type-badge ${typeClass}">
                        ${escapeHtml(item.type)}
                    </span>
                </div>

                <div class="media-body">
                    <h3 class="media-title">${escapeHtml(item.title)}</h3>
                    <p class="media-meta">Genre: ${escapeHtml(item.genre ?? '-')}</p>
                    <p class="media-meta">${countText}</p>

                    <button
                        type="button"
                        class="btn btn-danger btn-sm remove-collection"
                        data-media-id="${escapeHtml(item.id)}">
                        Hapus dari Koleksi
                    </button>
                </div>
            </article>
        `;
    }).join('');
}

async function loadCollection() {
    loadingEl.classList.remove('hidden');
    errorEl.classList.add('hidden');
    errorEl.textContent = '';

    try {
        const result = await apiFetch(
            `/users/${encodeURIComponent(session.id)}/collection`
        );

        const items = Array.isArray(result?.data)
            ? result.data
            : [];

        renderCollection(items);
    } catch (error) {
        errorEl.textContent = `Gagal memuat koleksi: ${error.message}`;
        errorEl.classList.remove('hidden');
    } finally {
        loadingEl.classList.add('hidden');
    }
}

listEl.addEventListener('click', async event => {
    const button = event.target.closest('.remove-collection');

    if (!button) return;

    const mediaId = button.dataset.mediaId;

    if (!confirm('Hapus media ini dari koleksimu?')) return;

    button.disabled = true;
    button.textContent = 'Menghapus...';

    try {
        await apiFetch(
            `/users/${encodeURIComponent(session.id)}/collection/${encodeURIComponent(mediaId)}`,
            { method: 'DELETE' }
        );

        setFlashMessage('Media berhasil dihapus dari koleksi.', 'success');
        await loadCollection();
    } catch (error) {
        alert(`Gagal menghapus media: ${error.message}`);
        button.disabled = false;
        button.textContent = 'Hapus dari Koleksi';
    }
});

renderNavigation();
showFlash();

if (!session.token || session.role !== 'user' || !session.id) {
    setFlashMessage(
        'Silakan login menggunakan akun User untuk membuka koleksi.',
        'error'
    );

    window.location.href = 'login.html';
} else {
    await loadCollection();
}