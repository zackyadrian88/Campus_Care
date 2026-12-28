# Arsitektur CampusCare

Dokumentasi ini menjelaskan struktur aktual proyek **CampusCare** setelah refactoring ke arsitektur berbasis fitur (*feature-based architecture*) dengan *shared UI* berbasis Atomic Design.

## 1. Gambaran Arsitektur

Aplikasi berjalan 100% di sisi klien (*client-side*) menggunakan **React 19**, **Vite 6**, **React Router 7**, **React Context API**, **LocalStorage**, dan **Custom CSS**.

Struktur `src/` dibagi menjadi empat lapisan utama:

```text
src/
├── app/         # Shell aplikasi, providers, routing, guards, dan layouts
├── features/    # Domain bisnis aplikasi (auth, complaints, dashboard, profile, landing)
├── shared/      # Modul UI generik (atoms/molecules), utilitas umum, dan aset statis
├── styles/      # Design tokens, base styles, shared utilities, dan feature CSS
└── main.jsx     # Entry point React
```

## 2. Fungsi Setiap Folder Utama

- `src/app/`:
  - `App.jsx`: Menggabungkan `MainLayout` dan `AppRouter`.
  - `router.jsx`: Mendefinisikan seluruh rute publik, rute mahasiswa (`/user/*`), rute admin (`/admin/*`), redirect `/admin/complaints -> /admin`, dan fallback `* -> /`.
  - `providers/AppProviders.jsx`: Membungkus `BrowserRouter`, `AuthProvider`, dan `ComplaintProvider`.
  - `guards/ProtectedRoute.jsx`: Memvalidasi status login dan `requiredRole` (`user` atau `admin`).
  - `layouts/MainLayout.jsx` & `layouts/Navbar.jsx`: Kerangka halaman utama dan navigasi *role-aware* (desktop + mobile drawer).
- `src/features/`:
  - `auth/`: Login, registrasi, sesi pengguna, `DEFAULT_USERS`, `authStorage.js`, dan `AuthContext.jsx`.
  - `complaints/`: Daftar pengaduan, detail pengaduan, form buat pengaduan, kode tiket `#CC-XXXX`, kategori, status badge, kartu pengaduan, `INITIAL_COMPLAINTS`, `complaintStorage.js`, dan `ComplaintContext.jsx`.
  - `dashboard/`: Halaman `StudentDashboard` dan `AdminDashboard` beserta `selectors/complaintSelectors.js` (sorting, statistik, filter, paginasi, greeting).
  - `profile/`: Halaman `Profile` untuk ubah biodata dan upload/hapus foto profil (reusable validation dari `shared/lib/imageFile.js`).
  - `landing/`: Halaman depan `Landing` (termasuk redirect otomatis admin ke `/admin`).
- `src/shared/`:
  - `ui/atoms/`: Komponen UI dasar (`Logo`, `LoadingState`, `StatCard`).
  - `ui/molecules/`: Gabungan komponen generik (`EmptyState`, `ImageDropzone`, `Pagination`).
  - `lib/`: Helper lintas domain (`formatDate.js`, `imageFile.js`).
  - `assets/`: Gambar statis aplikasi (`logo-knot.png`, `login-bg.jpg`, `campus-paramadina.jpg`, `sample-ac-rusak.jpg`).
- `src/styles/`:
  - `tokens.css`: Variabel CSS (`--primary`, `--bg-*`, `--status-*`, `--shadow-*`, `--radius-*`).
  - `base.css`: Reset CSS, tipografi dasar, dan layout container `.app-layout`, `.page-wrapper`, `.page-container`.
  - `utilities.css`: Class utilitas global (`.btn-primary-blue`, `.greeting-pill`, `.page-heading`, `.empty-state-card`, `.loading-state-container`, `.toast-notification`).
  - `index.css`: Mengimpor `tokens.css`, `base.css`, `utilities.css`, serta seluruh styling komponen, halaman, dan media queries responsif.

## 3. Aturan Penempatan Komponen

- **Atoms (`shared/ui/atoms/`)**: Elemen UI kecil dan generik tanpa state domain (`Logo`, `LoadingState`, `StatCard`).
- **Molecules (`shared/ui/molecules/`)**: Gabungan atom/elemen dengan tanggung jawab UI tunggal tanpa business logic aplikasi (`EmptyState`, `ImageDropzone`, `Pagination`).
- **Organisms & Domain Components (`features/<domain>/components/`)**: Komponen yang memahami domain tertentu (`ComplaintCard`, `StatusBadge` di `features/complaints/`).
- **Pages (`features/<domain>/pages/`)**: Halaman yang menyusun komponen dan terhubung dengan `AppRouter`.

## 4. Aturan Dependency

Arah dependency bersifat satu arah untuk mencegah *circular dependency*:

- `app/` boleh mengimpor dari `features/` dan `shared/`.
- `features/` boleh mengimpor dari `shared/`.
- `shared/` **tidak boleh** mengimpor dari `features/` maupun `app/`.
- Ketergantungan antar-feature dibatasi hanya pada API publik context/komponen bila benar-benar dibutuhkan (misalnya `dashboard` membaca `useAuth` dan `useComplaints`, `complaints` membaca `useAuth` untuk identitas pelapor/admin).

## 5. Cara Kerja State Management

State aplikasi dikelola menggunakan **React Context API**:

- `AuthContext` (`src/features/auth/context/AuthContext.jsx`) menyediakan `user`, `isAuthenticated`, `isAdmin`, `login`, `register`, `logout`, `switchDemoUser`, dan `updateProfile`.
- `ComplaintContext` (`src/features/complaints/context/ComplaintContext.jsx`) menyediakan `complaints`, `addComplaint`, `updateComplaintStatus`, `addAdminResponse`, `getComplaintById`, dan `resetDemoData`.
- Kedua provider dipasang terpusat di `src/app/providers/AppProviders.jsx`.

## 6. Cara Kerja LocalStorage

Akses `localStorage` dipisahkan dari komponen UI ke modul `services/`:

- `src/features/auth/services/authStorage.js`:
  - `campuscare_users`: Menyimpan daftar akun terdaftar (inisialisasi dari `DEFAULT_USERS`).
  - `campuscare_auth_user`: Menyimpan sesi pengguna yang sedang login.
- `src/features/complaints/services/complaintStorage.js`:
  - `campuscare_complaints`: Menyimpan seluruh daftar pengaduan (inisialisasi dari `INITIAL_COMPLAINTS`).

Seluruh nama key dan struktur objek dipertahankan agar data yang sudah tersimpan di browser tidak hilang.

## 7. Cara Menambahkan Feature Baru

1. Buat folder di `src/features/<nama-fitur>/` hanya untuk subfolder yang diperlukan (`pages/`, `components/`, `services/`, `context/`, `utils/`).
2. Gunakan komponen dan utilitas di `src/shared/` sebelum membuat komponen baru.
3. Simpan akses `localStorage` di `services/` fitur tersebut.
4. Daftarkan rute halaman baru di `src/app/router.jsx` (gunakan `ProtectedRoute` bila memerlukan autentikasi/role).
5. Jalankan `npm run build` untuk memverifikasi tidak ada import yang rusak.

## 8. Aturan Penggunaan Shared UI Components

- Gunakan komponen di `shared/ui/` untuk kebutuhan lintas fitur (`StatCard`, `EmptyState`, `ImageDropzone`, `Pagination`, `LoadingState`, `Logo`).
- Jangan memasukkan `useAuth`, `useComplaints`, atau aturan bisnis pengaduan ke dalam `shared/`.
- Bila komponen baru hanya relevan untuk satu domain, tempatkan di `features/<domain>/components/`.

## 9. Contoh Workflow Pengembangan Fitur dengan AI Agent

1. Tentukan domain fitur di `src/features/` dan cek file yang sudah ada di fitur tersebut serta `src/shared/`.
2. Tambahkan logic data/storage di `services/` atau `selectors/` sebelum mengubah JSX.
3. Bangun atau ubah halaman di `features/<domain>/pages/`, lalu sambungkan di `src/app/router.jsx` bila ada rute baru.
4. Gunakan token CSS dari `src/styles/tokens.css` dan class yang sudah ada sebelum menambah selector baru.
5. Verifikasi seluruh alur dengan `npm run build` dan pemeriksaan browser lokal (`npm run dev`).
