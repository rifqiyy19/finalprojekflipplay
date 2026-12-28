# FlipPlay

## 1. Deskripsi Proyek

**FlipPlay** adalah aplikasi web katalog Anime dan Manga yang memungkinkan pengguna menjelajahi, mencari, dan mengelola koleksi media. Aplikasi ini dikembangkan menggunakan frontend HTML, CSS, dan JavaScript serta backend Laravel REST API dengan autentikasi JWT.

FlipPlay menyediakan dua jenis peran pengguna, yaitu **User** dan **Creator**. User dapat menjelajahi katalog dan mengelola koleksi pribadi, sedangkan Creator dapat menambahkan, mengubah, dan menghapus data Anime maupun Manga melalui Creator Studio.

Aplikasi ini juga mengintegrasikan layanan metadata eksternal Tenrai API untuk membantu Creator memperoleh informasi Anime dan Manga secara otomatis.

## 2. Teknologi yang Digunakan

### Frontend
- HTML5
- CSS3
- JavaScript
- Fetch API

### Backend
- PHP 8.3
- Laravel 12
- Laravel REST API
- JWT Authentication
- Laravel Storage

### Database
- MySQL

### API Eksternal
- Tenrai API untuk pencarian dan pengambilan metadata Anime dan Manga.

## 3. Struktur Proyek

```text
flipplay-modul5/
├── frontend/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── api.js
│   │   ├── auth.js
│   │   ├── home.js
│   │   ├── creator.js
│   │   └── collection.js
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   ├── creator-studio.html
│   └── collection.html
│
└── Modul5-webdemo-main/
    ├── app/
    ├── bootstrap/
    ├── config/
    ├── database/
    ├── routes/
    ├── storage/
    ├── .env.example
    └── artisan
```

## 4. Persyaratan Instalasi

Pastikan perangkat telah memiliki:
- PHP 8.3 atau versi yang kompatibel dengan dependensi proyek.
- Composer.
- MySQL.
- Laragon atau lingkungan server PHP dan MySQL lainnya.
- Visual Studio Code.
- Ekstensi Live Server pada Visual Studio Code.
- Browser modern.

## 5. Instalasi dan Konfigurasi

### 5.1. Clone Repository

Clone repository GitHub:

```bash
git clone <URL_REPOSITORY>
```

Masuk ke folder proyek:

```bash
cd flipplay-modul5
```

### 5.2. Instalasi Backend

Masuk ke folder backend:

```bash
cd Modul5-webdemo-main
```

Instal dependensi Laravel:

```bash
composer install
```

Salin file konfigurasi environment:

```bash
copy .env.example .env
```

Buat application key:

```bash
php artisan key:generate
```

Buat JWT secret:

```bash
php artisan jwt:secret
```

### 5.3. Konfigurasi Database

Buat database MySQL dengan nama:

```text
flipplay_modul5
```

Sesuaikan konfigurasi database pada file `.env`:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=flipplay_modul5
DB_USERNAME=root
DB_PASSWORD=
```

Sesuaikan username dan password dengan konfigurasi MySQL masing-masing.

### 5.4. Konfigurasi Tenrai API

Tambahkan konfigurasi berikut pada file `.env` backend:

```env
TENRAI_BASE_URL=https://api.tenrai.org/v1
```

Tenrai API digunakan untuk mencari dan mengambil informasi metadata Anime dan Manga. Endpoint metadata FlipPlay hanya dapat diakses oleh Creator yang telah terautentikasi.

### 5.5. Migrasi Database

Jalankan migrasi database:

```bash
php artisan migrate --seed
```

Buat symbolic link untuk penyimpanan file:

```bash
php artisan storage:link
```

Bersihkan cache konfigurasi:

```bash
php artisan optimize:clear
```

## 6. Menjalankan Proyek

### 6.1. Menjalankan Backend

Pastikan terminal berada di folder `Modul5-webdemo-main`, kemudian jalankan:

```bash
php artisan serve
```

Backend API berjalan pada:

```text
http://127.0.0.1:8000
```

### 6.2. Menjalankan Frontend

1. Buka folder utama proyek menggunakan Visual Studio Code.
2. Buka folder `frontend`.
3. Klik kanan file `index.html`.
4. Pilih **Open with Live Server**.

Frontend dapat diakses melalui:

```text
http://127.0.0.1:5500/frontend/index.html
```

Pastikan backend dan frontend berjalan bersamaan agar frontend dapat berkomunikasi dengan REST API.

## 7. Fitur yang Diimplementasikan

### 7.1. Autentikasi dan Manajemen Pengguna

**Fitur:**
- Registrasi akun.
- Login menggunakan email dan password.
- Autentikasi menggunakan JSON Web Token (JWT).
- Penyimpanan token pada localStorage.
- Logout melalui endpoint API.
- Identifikasi role User dan Creator.
- Pembatasan akses halaman dan endpoint berdasarkan role.

**Cara penggunaan:**
1. Buka halaman registrasi untuk membuat akun.
2. Login menggunakan akun yang telah dibuat.
3. Sistem menyimpan token autentikasi.
4. Menu yang tersedia disesuaikan dengan role pengguna.
5. Gunakan tombol Logout untuk mengakhiri sesi.

### 7.2. Katalog Anime dan Manga

**Fitur:**
- Menampilkan daftar media Anime dan Manga.
- Menampilkan informasi judul, genre, dan thumbnail.
- Pencarian media berdasarkan judul.
- Pemisahan tampilan berdasarkan jenis media.
- Menampilkan koleksi terbaru.

**Cara penggunaan:**
1. Buka halaman Beranda.
2. Jelajahi daftar Anime atau Manga.
3. Gunakan fitur pencarian untuk menemukan media berdasarkan judul.
4. Gunakan filter jenis media untuk mempersempit hasil.

### 7.3. Collection

**Fitur:**
- Menambahkan media ke koleksi pribadi.
- Melihat daftar media yang telah disimpan.
- Menghapus media dari koleksi.
- Pembatasan koleksi berdasarkan identitas pengguna.

**Cara penggunaan:**
1. Login menggunakan akun User.
2. Pilih media yang ingin disimpan.
3. Tambahkan media ke Collection.
4. Buka halaman Collection untuk melihat media tersimpan.
5. Hapus media dari koleksi jika sudah tidak diperlukan.

### 7.4. Creator Studio

**Fitur:**
- Menambahkan data Anime dan Manga.
- Mengubah informasi media.
- Menghapus data media.
- Upload thumbnail secara manual.
- Pengelolaan metadata media.
- Validasi data melalui backend.

**Cara penggunaan:**
1. Login menggunakan akun dengan role Creator.
2. Buka menu Creator Studio.
3. Isi judul dan pilih jenis media Anime atau Manga.
4. Lengkapi informasi media.
5. Upload thumbnail secara manual atau gunakan pencarian metadata.
6. Simpan data untuk menambah media.
7. Gunakan tombol Edit atau Delete pada daftar media untuk mengelola data yang sudah tersimpan.

### 7.5. Integrasi Metadata Anime dan Manga

**Fitur:**
- Pencarian metadata Anime melalui Tenrai API.
- Pencarian metadata Manga melalui Tenrai API.
- Pengambilan detail metadata berdasarkan hasil pencarian.
- Pengisian otomatis informasi media.
- Metadata tetap dapat diperiksa dan diedit oleh Creator sebelum disimpan.

Informasi yang dapat diperoleh antara lain:
- Judul.
- Sinopsis.
- Genre.
- Tahun dan tanggal rilis.
- Status.
- Studio untuk Anime.
- Author dan illustrator untuk Manga.
- Jumlah episode Anime.
- Jumlah chapter Manga apabila tersedia.
- URL cover.

**Cara penggunaan:**
1. Masuk ke Creator Studio.
2. Pilih jenis media Anime atau Manga.
3. Masukkan judul pada kolom pencarian metadata.
4. Klik tombol pencarian metadata.
5. Pilih hasil yang sesuai.
6. Sistem mengambil detail metadata dan mengisi kolom secara otomatis.
7. Periksa dan sesuaikan informasi jika diperlukan.
8. Simpan media ke database FlipPlay.

### 7.6. Pengelolaan Thumbnail Otomatis

**Fitur:**
- Upload thumbnail manual.
- Pengambilan gambar cover dari metadata.
- Penyimpanan gambar cover sebagai file lokal pada Laravel Storage.
- Penggantian thumbnail lama ketika cover metadata baru berhasil diunduh.
- Mempertahankan thumbnail lama jika pengunduhan cover gagal.

**Cara penggunaan:**
1. Pilih metadata Anime atau Manga.
2. Cover metadata akan digunakan sebagai sumber thumbnail.
3. Jika Creator mengunggah gambar manual, gambar manual diprioritaskan.
4. Ketika data disimpan atau diperbarui tanpa upload manual baru, sistem dapat menggunakan cover metadata sebagai thumbnail lokal.

## 8. API Endpoint

Endpoint utama yang digunakan pada backend:

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/api/auth/register` | Registrasi pengguna |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Informasi pengguna aktif |
| POST | `/api/auth/logout` | Logout |
| GET | `/api/media` | Menampilkan daftar media |
| GET | `/api/media/{id}` | Detail media |
| POST | `/api/media` | Menambahkan media |
| POST | `/api/media/{id}` | Memperbarui media menggunakan method spoofing PATCH |
| DELETE | `/api/media/{id}` | Menghapus media |
| GET | `/api/metadata/search` | Pencarian metadata |
| GET | `/api/metadata/{type}/{id}` | Detail metadata |
| GET | `/api/users/{userId}/collection` | Melihat Collection |
| POST | `/api/users/{userId}/collection/{mediaId}` | Menambahkan Collection |
| DELETE | `/api/users/{userId}/collection/{mediaId}` | Menghapus Collection |

Endpoint yang memerlukan autentikasi harus menyertakan JWT pada header:

```http
Authorization: Bearer <JWT_TOKEN>
Accept: application/json
```

Akses endpoint juga dibatasi berdasarkan role pengguna sesuai konfigurasi backend.

## 9. Penyimpanan Data

Data media dan metadata disimpan pada database MySQL lokal FlipPlay.

File thumbnail disimpan menggunakan Laravel Storage pada disk `public`, dengan direktori:

```text
storage/app/public/thumbnails/
```

File dapat diakses melalui symbolic link:

```text
public/storage/
```

Metadata eksternal yang dipilih Creator disimpan ke database FlipPlay sehingga data yang telah disimpan tetap tersedia tanpa harus melakukan pencarian ulang setiap kali halaman dibuka.

## 10. Catatan Pengembangan

- Tenrai API merupakan sumber metadata eksternal.
- Ketersediaan informasi seperti jumlah chapter, author, illustrator, atau tanggal rilis bergantung pada data yang disediakan sumber metadata.
- Creator tetap dapat memeriksa dan mengubah informasi sebelum menyimpannya.
- Jangan mengunggah file `.env`, JWT token, password database, atau kredensial lainnya ke repository publik.
- Gunakan konfigurasi environment masing-masing saat menjalankan proyek di perangkat berbeda.

## 11. Pengembang

**Proyek:** FlipPlay
**Jenis:** Aplikasi Web Katalog Anime dan Manga
**Backend:** Laravel REST API
**Frontend:** HTML, CSS, dan JavaScript
**Database:** MySQL
