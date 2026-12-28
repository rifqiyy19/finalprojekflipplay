import {
    apiFetch,
    clearFieldErrors,
    escapeHtml,
    renderNavigation,
    requireCreator,
    showFieldErrors,
} from './api.js';

// Route guard: hanya Creator yang boleh membuka halaman ini.
const isAllowed = requireCreator();

const studioAlertEl = document.querySelector('#studio-alert');
const studioLoadingEl = document.querySelector('#studio-loading');
const tbodyEl = document.querySelector('#studio-media-tbody');
const mediaForm = document.querySelector('#media-form');
const formHeadingEl = document.querySelector('#form-heading');
const editingIdInput = document.querySelector('#editing-media-id');

const typeSelect = document.querySelector('#type');
const titleInput = document.querySelector('#title');
const genreInput = document.querySelector('#genre');

const episodesGroup = document.querySelector('#episodes-group');
const chaptersGroup = document.querySelector('#chapters-group');
const episodesInput = document.querySelector('#episodes');
const chaptersInput = document.querySelector('#chapters');

const thumbnailInput = document.querySelector('#thumbnail');
const previewWrap = document.querySelector('#thumbnail-preview-wrap');
const previewImg = document.querySelector('#thumbnail-preview');

const submitBtn = document.querySelector('#media-submit-btn');
const cancelEditBtn = document.querySelector('#cancel-edit-btn');
const refreshBtn = document.querySelector('#refresh-studio-btn');

const metadataSearchInput = document.querySelector('#metadata-search-input');
const metadataSearchBtn = document.querySelector('#metadata-search-btn');
const metadataSearchStatus = document.querySelector('#metadata-search-status');
const metadataResultsEl = document.querySelector('#metadata-results');

const synopsisInput = document.querySelector('#synopsis');
const authorsInput = document.querySelector('#authors-text');
const illustratorsInput = document.querySelector('#illustrators-text');
const studiosInput = document.querySelector('#studios-text');
const releaseYearInput = document.querySelector('#release-year');
const releaseDateInput = document.querySelector('#release-date');
const statusInput = document.querySelector('#status');
const seasonInput = document.querySelector('#season');
const coverUrlInput = document.querySelector('#cover-url');

const externalSourceInput = document.querySelector('#external-source');
const externalIdInput = document.querySelector('#external-id');
const externalUrlInput = document.querySelector('#external-url');

let mediaItems = [];
let metadataCandidates = [];

function showStudioAlert(message, type = 'info') {
    studioAlertEl.textContent = message;
    studioAlertEl.className = `alert alert-${type}`;
}

function hideStudioAlert() {
    studioAlertEl.className = 'alert hidden';
    studioAlertEl.textContent = '';
}

function safeImageUrl(value) {
    if (!value) return '';

    try {
        const url = new URL(value);
        return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
    } catch {
        return '';
    }
}

function formatNames(value) {
    if (!Array.isArray(value)) return '';
    return value.filter(Boolean).join(', ');
}

function parseNames(value) {
    return String(value || '')
        .split(',')
        .map((name) => name.trim())
        .filter(Boolean);
}

function syncTypeFields() {
    const isAnime = typeSelect.value === 'Anime';

    if (isAnime) {
        episodesGroup.classList.remove('hidden');
        episodesInput.disabled = false;

        chaptersGroup.classList.add('hidden');
        chaptersInput.disabled = true;
        chaptersInput.value = '';
    } else {
        chaptersGroup.classList.remove('hidden');
        chaptersInput.disabled = false;

        episodesGroup.classList.add('hidden');
        episodesInput.disabled = true;
        episodesInput.value = '';
    }
}

function clearMetadataResults() {
    metadataCandidates = [];
    metadataResultsEl.innerHTML = '';
    metadataSearchStatus.textContent = '';
}

function resetMetadataFields() {
    synopsisInput.value = '';
    authorsInput.value = '';
    illustratorsInput.value = '';
    studiosInput.value = '';

    releaseYearInput.value = '';
    releaseDateInput.value = '';
    statusInput.value = '';
    seasonInput.value = '';
    coverUrlInput.value = '';

    externalSourceInput.value = '';
    externalIdInput.value = '';
    externalUrlInput.value = '';
}

function resetFormMode() {
    mediaForm.reset();
    clearFieldErrors(mediaForm);

    editingIdInput.value = '';
    formHeadingEl.textContent = 'Tambah Media Baru';

    submitBtn.textContent = 'Simpan Media';
    cancelEditBtn.classList.add('hidden');

    previewWrap.classList.add('hidden');
    previewImg.src = '';

    resetMetadataFields();
    clearMetadataResults();

    metadataSearchInput.value = '';
    syncTypeFields();
}

function fillMetadata(data) {
    titleInput.value = data.title || '';
    typeSelect.value = data.type || typeSelect.value;

    syncTypeFields();

    genreInput.value = data.genre ||
        (Array.isArray(data.genres) ? data.genres.join(', ') : '');

    episodesInput.value = data.episodes ?? '';
    chaptersInput.value = data.chapters ?? '';

    synopsisInput.value = data.synopsis || '';

    authorsInput.value = formatNames(data.authors);
    illustratorsInput.value = formatNames(data.illustrators);
    studiosInput.value = formatNames(data.studios);

    releaseYearInput.value = data.release_year ?? '';
    releaseDateInput.value = data.release_date || '';

    statusInput.value = data.status || '';
    seasonInput.value = data.season || '';

    coverUrlInput.value = data.cover_url || '';

    externalSourceInput.value = data.external_source || '';
    externalIdInput.value = data.external_id || '';
    externalUrlInput.value = data.external_url || '';

    metadataSearchInput.value = data.title || '';

    // Cover eksternal ditampilkan sebagai preview.
    const cover = safeImageUrl(data.cover_url);

    if (!thumbnailInput.files?.length && cover) {
        previewImg.src = cover;
        previewWrap.classList.remove('hidden');
    }

    syncTypeFields();
}

function startEditMode(item) {
    clearFieldErrors(mediaForm);
    hideStudioAlert();
    clearMetadataResults();

    editingIdInput.value = String(item.id);
    formHeadingEl.textContent = `Edit Media: ${item.title}`;

    submitBtn.textContent = 'Perbarui Media';
    cancelEditBtn.classList.remove('hidden');

    titleInput.value = item.title || '';
    typeSelect.value = item.type || 'Anime';

    syncTypeFields();

    genreInput.value = item.genre || '';

    episodesInput.value = item.episodes ?? '';
    chaptersInput.value = item.chapters ?? '';

    synopsisInput.value = item.synopsis || '';

    authorsInput.value = formatNames(item.authors);
    illustratorsInput.value = formatNames(item.illustrators);
    studiosInput.value = formatNames(item.studios);

    releaseYearInput.value = item.release_year ?? '';
    releaseDateInput.value = item.release_date || '';

    statusInput.value = item.status || '';
    seasonInput.value = item.season || '';

    coverUrlInput.value = item.cover_url || '';

    externalSourceInput.value = item.external_source || '';
    externalIdInput.value = item.external_id || '';
    externalUrlInput.value = item.external_url || '';

    metadataSearchInput.value = item.title || '';

    thumbnailInput.value = '';

    const image = safeImageUrl(item.thumbnail || item.cover_url);

    if (image) {
        previewImg.src = image;
        previewWrap.classList.remove('hidden');
    } else {
        previewWrap.classList.add('hidden');
        previewImg.src = '';
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderMetadataResults(items) {
    metadataResultsEl.innerHTML = '';

    if (!items.length) {
        metadataSearchStatus.textContent = 'Tidak ada hasil yang ditemukan.';
        return;
    }

    metadataSearchStatus.textContent =
        `${items.length} hasil ditemukan. Pilih judul yang sesuai.`;

    metadataResultsEl.innerHTML = items.map((item, index) => {
        const image = safeImageUrl(item.cover_url);
        const cover = image
            ? `<img src="${escapeHtml(image)}" alt="Cover ${escapeHtml(item.title)}">`
            : '';

        const detail = item.type === 'Anime'
            ? `${escapeHtml(item.episodes ?? '-')} episode`
            : `${escapeHtml(item.chapters ?? '-')} chapter`;

        return `
            <div class="metadata-result">
                ${cover}
                <div class="metadata-result-info">
                    <strong>${escapeHtml(item.title || 'Tanpa judul')}</strong>
                    <p>
                        ${escapeHtml(item.type || '')}
                        · ${escapeHtml(item.release_year ?? '-')}
                        · ${detail}
                    </p>
                    <p>${escapeHtml(item.genre || '-')}</p>
                </div>
                <button
                    type="button"
                    class="btn btn-sm"
                    data-metadata-index="${index}"
                >
                    Pilih
                </button>
            </div>
        `;
    }).join('');
}

async function searchMetadata() {
    const query = metadataSearchInput.value.trim();
    const type = typeSelect.value;

    if (query.length < 2) {
        metadataSearchStatus.textContent =
            'Masukkan minimal 2 karakter judul.';
        return;
    }

    metadataSearchBtn.disabled = true;
    metadataSearchBtn.textContent = 'Mencari...';

    metadataResultsEl.innerHTML = '';
    metadataSearchStatus.textContent = 'Menghubungi katalog metadata...';

    try {
        const result = await apiFetch(
            `/metadata/search?type=${encodeURIComponent(type)}&q=${encodeURIComponent(query)}`
        );

        metadataCandidates = Array.isArray(result?.data)
            ? result.data
            : [];

        renderMetadataResults(metadataCandidates);
    } catch (error) {
        metadataSearchStatus.textContent =
            `Pencarian gagal: ${error.message}`;
        metadataCandidates = [];
    } finally {
        metadataSearchBtn.disabled = false;
        metadataSearchBtn.textContent = 'Cari Metadata';
    }
}

async function selectMetadata(index, button) {
    const candidate = metadataCandidates[index];

    if (!candidate?.external_id) {
        showStudioAlert('ID metadata tidak ditemukan.', 'error');
        return;
    }

    button.disabled = true;
    button.textContent = 'Mengambil...';

    metadataSearchStatus.textContent =
        'Mengambil detail lengkap metadata...';

    try {
        const type = candidate.type || typeSelect.value;

        const result = await apiFetch(
            `/metadata/${encodeURIComponent(type)}/${encodeURIComponent(candidate.external_id)}`
        );

        if (!result?.data) {
            throw new Error('Detail metadata tidak ditemukan.');
        }

        fillMetadata(result.data);

        metadataSearchStatus.textContent =
            'Metadata berhasil dipilih. Periksa dan sesuaikan sebelum menyimpan.';

        showStudioAlert(
            'Metadata berhasil dimasukkan ke formulir. Kamu masih bisa mengedit semua field.',
            'success'
        );
    } catch (error) {
        metadataSearchStatus.textContent =
            `Gagal mengambil detail: ${error.message}`;
    } finally {
        button.disabled = false;
        button.textContent = 'Pilih';
    }
}

function renderMediaTable(items) {
    if (!items.length) {
        tbodyEl.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; color: var(--text-muted); padding: 24px;">
                    Belum ada media. Silakan tambahkan media baru di sebelah kiri.
                </td>
            </tr>
        `;
        return;
    }

    tbodyEl.innerHTML = items.map((item) => {
        const detail = item.type === 'Anime'
            ? `${escapeHtml(item.episodes ?? '-')} eps`
            : `${escapeHtml(item.chapters ?? '-')} ch`;

        const image = safeImageUrl(item.thumbnail || item.cover_url);

        const thumb = image
            ? `<img class="table-thumb" src="${escapeHtml(image)}" alt="${escapeHtml(item.title)}">`
            : `<span style="color: var(--text-muted); font-size: .8rem;">-</span>`;

        return `
            <tr>
                <td>${thumb}</td>
                <td><strong>${escapeHtml(item.title)}</strong></td>
                <td>${escapeHtml(item.type)}</td>
                <td>${escapeHtml(item.genre)}</td>
                <td>${detail}</td>
                <td>
                    <div class="table-actions">
                        <button type="button" class="btn btn-secondary btn-sm"
                            data-action="edit" data-id="${item.id}">Edit</button>
                        <button type="button" class="btn btn-danger btn-sm"
                            data-action="delete" data-id="${item.id}">Hapus</button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

async function loadStudioMedia() {
    studioLoadingEl.classList.remove('hidden');

    try {
        const result = await apiFetch('/media');

        mediaItems = Array.isArray(result?.data)
            ? result.data
            : [];

        renderMediaTable(mediaItems);
    } catch (error) {
        showStudioAlert(
            `Gagal memuat daftar media: ${error.message}`,
            'error'
        );
    } finally {
        studioLoadingEl.classList.add('hidden');
    }
}

async function deleteMedia(id, btnEl) {
    const confirmed = confirm(
        'Yakin ingin menghapus media ini? Tindakan ini tidak bisa dibatalkan.'
    );

    if (!confirmed) return;

    hideStudioAlert();

    btnEl.disabled = true;
    btnEl.textContent = 'Menghapus...';

    try {
        await apiFetch(`/media/${id}`, { method: 'DELETE' });

        showStudioAlert('Media berhasil dihapus.', 'success');

        if (editingIdInput.value === String(id)) {
            resetFormMode();
        }

        await loadStudioMedia();
    } catch (error) {
        if (error.status === 403) {
            showStudioAlert(
                'Akses ditolak: hanya Creator yang dapat menghapus media.',
                'error'
            );
        } else if (error.status === 404) {
            showStudioAlert(
                'Media tidak ditemukan atau sudah terhapus.',
                'error'
            );
            await loadStudioMedia();
        } else {
            showStudioAlert(
                `Gagal menghapus media: ${error.message}`,
                'error'
            );
        }
    } finally {
        btnEl.disabled = false;
        btnEl.textContent = 'Hapus';
    }
}

if (isAllowed) {
    renderNavigation();
    syncTypeFields();
    loadStudioMedia();

    typeSelect.addEventListener('change', () => {
        syncTypeFields();
        clearMetadataResults();
    });

    titleInput.addEventListener('input', () => {
        if (!metadataSearchInput.value.trim()) {
            metadataSearchInput.value = titleInput.value;
        }
    });

    metadataSearchBtn.addEventListener('click', searchMetadata);

    metadataSearchInput.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
            event.preventDefault();
            searchMetadata();
        }
    });

    metadataResultsEl.addEventListener('click', (event) => {
        const button = event.target.closest('[data-metadata-index]');
        if (!button) return;

        const index = Number(button.dataset.metadataIndex);
        selectMetadata(index, button);
    });

    cancelEditBtn.addEventListener('click', resetFormMode);
    refreshBtn.addEventListener('click', loadStudioMedia);

    thumbnailInput.addEventListener('change', () => {
        const file = thumbnailInput.files?.[0];

        if (!file) return;

        const reader = new FileReader();

        reader.onload = (event) => {
            previewImg.src = event.target?.result || '';
            previewWrap.classList.remove('hidden');
        };

        reader.readAsDataURL(file);
    });

    tbodyEl.addEventListener('click', (event) => {
        const btn = event.target.closest('button[data-action]');
        if (!btn) return;

        const id = Number(btn.dataset.id);
        const action = btn.dataset.action;

        if (action === 'edit') {
            const found = mediaItems.find((item) => item.id === id);
            if (found) startEditMode(found);
        } else if (action === 'delete') {
            deleteMedia(id, btn);
        }
    });

    mediaForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        hideStudioAlert();
        clearFieldErrors(mediaForm);

        const editingId = editingIdInput.value.trim();
        const isEditing = Boolean(editingId);

        submitBtn.disabled = true;
        submitBtn.textContent = isEditing
            ? 'Memperbarui...'
            : 'Menyimpan...';

        try {
            const formData = new FormData(mediaForm);

            // Ubah input nama menjadi array yang diterima Laravel.
            const authors = parseNames(authorsInput.value);
            const illustrators = parseNames(illustratorsInput.value);
            const studios = parseNames(studiosInput.value);

            authors.forEach((name) => formData.append('authors[]', name));
            illustrators.forEach((name) => formData.append('illustrators[]', name));
            studios.forEach((name) => formData.append('studios[]', name));

            if (isEditing) {
                formData.append('_method', 'PATCH');
            }

            const endpoint = isEditing
                ? `/media/${editingId}`
                : '/media';

            await apiFetch(endpoint, {
                method: 'POST',
                body: formData,
            });

            showStudioAlert(
                isEditing
                    ? 'Media berhasil diperbarui.'
                    : 'Media baru berhasil ditambahkan.',
                'success'
            );

            resetFormMode();
            await loadStudioMedia();
        } catch (error) {
            if (error.status === 422 && error.body?.errors) {
                showFieldErrors(mediaForm, error.body.errors);

                showStudioAlert(
                    'Validasi gagal. Periksa kembali field yang ditandai.',
                    'error'
                );
            } else if (error.status === 403) {
                showStudioAlert(
                    'Akses ditolak: hanya Creator yang dapat mengelola media.',
                    'error'
                );
            } else {
                showStudioAlert(
                    `Gagal menyimpan media: ${error.message}`,
                    'error'
                );
            }
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = isEditing
                ? 'Perbarui Media'
                : 'Simpan Media';
        }
    });
}