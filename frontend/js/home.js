import {
    apiFetch,
    consumeFlashMessage,
    escapeHtml,
    renderNavigation,
    getAuthSession
} from './api.js';

const mediaListEl = document.querySelector('#media-list');
const loadingEl = document.querySelector('#loading-state');
const errorEl = document.querySelector('#error-state');
const flashBannerEl = document.querySelector('#flash-banner');
const profileBannerEl = document.querySelector('#profile-banner');
const searchForm = document.querySelector('#search-form');
const searchInput = document.querySelector('#search-input');
const typeFilter = document.querySelector('#type-filter');
const checkProfileBtn = document.querySelector('#check-profile-btn');
const collectionMenuEl = document.querySelector('#collection-menu');

const featuredEl = document.querySelector('#featured-media');
const animeListEl = document.querySelector('#anime-list');
const mangaListEl = document.querySelector('#manga-list');
const latestListEl = document.querySelector('#latest-list');
const animeCountEl = document.querySelector('#anime-count');
const mangaCountEl = document.querySelector('#manga-count');
const catalogCountEl = document.querySelector('#catalog-result-count');

let cachedMedia = [];
let collectionIds = new Set();

const session = getAuthSession();

function showFlash() {
    const flash = consumeFlashMessage();

    if (!flash || !flashBannerEl) return;

    flashBannerEl.textContent = flash.message;
    flashBannerEl.className =
        `alert alert-${flash.type === 'error' ? 'error' : flash.type === 'success' ? 'success' : 'info'}`;
}

function updateCollectionMenu() {
    if (collectionMenuEl && session.token && session.role === 'user') {
        collectionMenuEl.classList.remove('hidden');
    }
}

async function loadCollectionIds() {
    if (!session.token || session.role !== 'user' || !session.id) return;

    try {
        const result = await apiFetch(
            `/users/${encodeURIComponent(session.id)}/collection`
        );

        const items = Array.isArray(result?.data) ? result.data : [];
        collectionIds = new Set(items.map(item => String(item.id)));
    } catch (error) {
        console.error('Gagal memuat status koleksi:', error);
    }
}

function getMediaCount(item) {
    if (item.type === 'Anime') {
        return `${escapeHtml(item.episodes ?? '-')} Episode`;
    }

    return `${escapeHtml(item.chapters ?? '-')} Chapter`;
}

function getThumbnail(item, extraClass = '') {
    if (item.thumbnail) {
        return `
            <img
                class="${extraClass}"
                src="${escapeHtml(item.thumbnail)}"
                alt="${escapeHtml(item.title)}"
                loading="lazy"
                onerror="this.style.display='none';this.nextElementSibling.style.display='flex';">
            <div class="media-thumb-placeholder" style="display:none;">
                Poster tidak tersedia
            </div>
        `;
    }

    return `
        <div class="media-thumb-placeholder">
            <span>${escapeHtml(item.type || 'Media')}</span>
            <strong>${escapeHtml(item.title)}</strong>
        </div>
    `;
}

function getCollectionButton(item) {
    if (session.token && session.role === 'user') {
        const isSaved = collectionIds.has(String(item.id));

        return `
            <button
                type="button"
                class="btn btn-sm ${isSaved ? 'btn-secondary' : ''} collection-toggle"
                data-media-id="${escapeHtml(item.id)}"
                data-saved="${isSaved}">
                ${isSaved ? 'Hapus dari Koleksi' : '+ Tambah ke Koleksi'}
            </button>
        `;
    }

    if (!session.token) {
        return `
            <a href="login.html" class="btn btn-sm">
                Login untuk Menyimpan
            </a>
        `;
    }

    return '';
}

function renderMediaCard(item) {
    const typeClass = item.type === 'Anime' ? 'type-anime' : 'type-manga';

    return `
        <article class="media-card">
            <div class="media-thumb-wrap">
                ${getThumbnail(item, 'media-thumb')}
                <span class="type-badge ${typeClass}">
                    ${escapeHtml(item.type)}
                </span>
            </div>

            <div class="media-body">
                <h3 class="media-title">${escapeHtml(item.title)}</h3>
                <p class="media-meta">
                    Genre: ${escapeHtml(item.genre ?? '-')}
                </p>
                <p class="media-meta">${getMediaCount(item)}</p>

                <div class="media-card-actions">
                    ${getCollectionButton(item)}
                </div>
            </div>
        </article>
    `;
}

function renderMediaList(element, items, emptyMessage) {
    if (!element) return;

    if (!items.length) {
        element.innerHTML = `
            <div class="panel empty-media-state"
                 style="grid-column:1/-1;text-align:center;">
                ${escapeHtml(emptyMessage)}
            </div>
        `;
        return;
    }

    element.innerHTML = items.map(renderMediaCard).join('');
}

function renderFeatured(items) {
    if (!featuredEl) return;

    if (!items.length) {
        featuredEl.innerHTML = `
            <div class="featured-placeholder">
                Belum ada media untuk ditampilkan.
            </div>
        `;
        return;
    }

    const item = items[0];
    const typeClass = item.type === 'Anime' ? 'type-anime' : 'type-manga';

    const poster = item.thumbnail
        ? `<img src="${escapeHtml(item.thumbnail)}"
                alt="${escapeHtml(item.title)}"
                onerror="this.style.display='none';">`
        : `<div class="featured-poster-placeholder">
                <span>${escapeHtml(item.type)}</span>
                <strong>${escapeHtml(item.title)}</strong>
           </div>`;

    featuredEl.innerHTML = `
        <div class="featured-card">
            <div class="featured-poster">
                ${poster}
            </div>

            <div class="featured-info">
                <span class="section-eyebrow">FLIPPLAY FEATURED</span>
                <span class="type-badge ${typeClass}">
                    ${escapeHtml(item.type)}
                </span>

                <h3>${escapeHtml(item.title)}</h3>

                <p class="featured-genre">
                    Genre: ${escapeHtml(item.genre ?? '-')}
                </p>

                <p class="featured-description">
                    ${escapeHtml(item.type)} pilihan dari katalog FlipPlay.
                    Jelajahi informasi koleksinya dan simpan jika kamu menyukainya.
                </p>

                <div class="featured-meta">
                    <span>${getMediaCount(item)}</span>
                    <span>${escapeHtml(item.genre ?? 'Genre belum tersedia')}</span>
                </div>

                <div class="featured-actions">
                    ${getCollectionButton(item)}
                    <a href="#catalog-section" class="btn btn-secondary btn-sm">
                        Lihat Katalog
                    </a>
                </div>
            </div>
        </div>
    `;
}

function renderHomeSections(items) {
    const animeItems = items.filter(item => item.type === 'Anime');
    const mangaItems = items.filter(item => item.type === 'Manga');

    const latestItems = [...items].sort((a, b) => {
        const dateA = new Date(a.created_at || 0).getTime();
        const dateB = new Date(b.created_at || 0).getTime();

        return dateB - dateA;
    });

    renderFeatured(items);

    renderMediaList(
        animeListEl,
        animeItems,
        'Belum ada Anime yang tersedia.'
    );

    renderMediaList(
        mangaListEl,
        mangaItems,
        'Belum ada Manga yang tersedia.'
    );

    renderMediaList(
        latestListEl,
        latestItems.slice(0, 5),
        'Belum ada media terbaru.'
    );

    if (animeCountEl) {
        animeCountEl.textContent = `${animeItems.length} Anime`;
    }

    if (mangaCountEl) {
        mangaCountEl.textContent = `${mangaItems.length} Manga`;
    }
}

function applyClientFilter() {
    if (!mediaListEl) return;

    const selectedType = typeFilter?.value || '';

    const filtered = selectedType
        ? cachedMedia.filter(item => item.type === selectedType)
        : cachedMedia;

    renderMediaList(
        mediaListEl,
        filtered,
        'Belum ada media yang sesuai dengan pencarianmu.'
    );

    if (catalogCountEl) {
        catalogCountEl.textContent = `${filtered.length} media ditemukan`;
    }
}

async function loadMedia(search = '') {
    if (loadingEl) loadingEl.classList.remove('hidden');

    if (errorEl) {
        errorEl.classList.add('hidden');
        errorEl.textContent = '';
    }

    try {
        const query = search.trim()
            ? `?search=${encodeURIComponent(search.trim())}`
            : '';

        const result = await apiFetch(`/media${query}`);

        cachedMedia = Array.isArray(result?.data)
            ? result.data
            : [];

        renderHomeSections(cachedMedia);
        applyClientFilter();

    } catch (error) {
        console.error('Gagal memuat katalog:', error);

        if (mediaListEl) mediaListEl.innerHTML = '';

        if (errorEl) {
            errorEl.textContent = `Gagal memuat katalog: ${error.message}`;
            errorEl.classList.remove('hidden');
        }

        if (featuredEl) {
            featuredEl.innerHTML = `
                <div class="featured-placeholder">
                    Gagal memuat media unggulan.
                </div>
            `;
        }

    } finally {
        if (loadingEl) loadingEl.classList.add('hidden');
    }
}

document.addEventListener('click', async event => {
    const button = event.target.closest('.collection-toggle');

    if (!button) return;

    const mediaId = button.dataset.mediaId;
    const isSaved = button.dataset.saved === 'true';

    button.disabled = true;

    try {
        const endpoint =
            `/users/${encodeURIComponent(session.id)}/collection/${encodeURIComponent(mediaId)}`;

        if (isSaved) {
            await apiFetch(endpoint, { method: 'DELETE' });
            collectionIds.delete(String(mediaId));
        } else {
            await apiFetch(endpoint, { method: 'POST' });
            collectionIds.add(String(mediaId));
        }

        renderHomeSections(cachedMedia);
        applyClientFilter();

    } catch (error) {
        alert(`Gagal memperbarui koleksi: ${error.message}`);
        button.disabled = false;
    }
});

searchForm?.addEventListener('submit', event => {
    event.preventDefault();
    loadMedia(searchInput?.value || '');
});

typeFilter?.addEventListener('change', applyClientFilter);

checkProfileBtn?.addEventListener('click', async () => {
    checkProfileBtn.disabled = true;
    checkProfileBtn.textContent = 'Memeriksa...';

    profileBannerEl?.classList.add('hidden');

    try {
        const result = await apiFetch('/auth/me');
        const user = result?.user || {};

        if (profileBannerEl) {
            profileBannerEl.textContent =
                `Sesi aktif: ${user.name || '-'} (${user.email || '-'}) - Role: ${user.role || 'user'}`;

            profileBannerEl.className = 'alert alert-info';
        }

    } catch (error) {
        if (profileBannerEl) {
            profileBannerEl.textContent =
                `Gagal memeriksa profil: ${error.message}`;

            profileBannerEl.className = 'alert alert-error';
        }

    } finally {
        checkProfileBtn.disabled = false;
        checkProfileBtn.textContent = 'Cek Profil';
    }
});

renderNavigation();
updateCollectionMenu();
showFlash();

await loadCollectionIds();
await loadMedia();
