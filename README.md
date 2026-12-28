# CampusCare
> **Sistem Pengaduan Fasilitas Kampus Terpadu**  
> *"Peduli Fasilitas, Nyaman Beraktivitas"*

---

## 📌 Deskripsi Proyek
**CampusCare** adalah aplikasi web interaktif yang dirancang untuk mempermudah mahasiswa dalam melaporkan keluhan atau kerusakan fasilitas kampus (seperti AC, kelistrikan, proyektor, furnitur, kebersihan, dan fasilitas umum lainnya). Aplikasi ini juga menyediakan panel dasbor khusus bagi tim Sarana & Prasarana (Sarpras) untuk memantau status perbaikan, memperbarui status tiket secara instan, dan memberikan tanggapan resmi secara langsung.

Proyek ini dibangun dengan **React 19 + Vite 6 + React Router 7 + Lucide Icons** dan terintegrasi ke backend **Supabase**:
1. **Supabase Auth & Profiles**: Registrasi, login, logout, sesi persisten, dan pembaruan profil berbasis `auth.users` dan tabel `public.profiles` dengan proteksi Row Level Security (RLS).
2. **Database & Realtime**: Tiket pengaduan (`public.complaints`) dan notifikasi (`public.notifications`) tersinkronisasi secara *realtime* melalui Supabase Realtime untuk Mahasiswa dan Admin Sarpras.
3. **Supabase Storage**: Unggah foto bukti pengaduan dan avatar profil ke bucket `campuscare-media` dengan kompresi otomatis di browser (maks. 2 MB, JPG/PNG/WebP).
4. **Desain UI/UX**: Antarmuka responsif (Desktop, Tablet, Smartphone) menggunakan CSS kustom, tipografi *Plus Jakarta Sans*, *status badge*, linimasa progres, dan dropdown notifikasi lonceng.

---

## 🚀 Fitur Utama Antarmuka (Versi Terbaru)

| No | Modul / Halaman | Penjelasan Tampilan & Interaksi |
|:--:|---|---|
| 1 | **Landing Page (`/`)** | Halaman depan interaktif dengan *hero section*, preview mockup laporan keluhan, dan tombol ajakan bertindak (*Call to Action*). |
| 2 | **Autentikasi (`/login` & `/register`)** | Login dan registrasi terhubung ke **Supabase Auth** dengan tab peran (Mahasiswa / Admin Sarpras), intip password (*show/hide*), serta validasi peran admin dari tabel `public.profiles`. |
| 3 | **Dashboard Mahasiswa (`/user`)** | Sapaan ramah dinamis berbasis waktu, 4 kartu statistik *realtime* dari Supabase, feed laporan dari **seluruh mahasiswa**, serta tombol ekspansi *"Lihat semua"* / *"Tampilkan lebih sedikit"*. |
| 4 | **Formulir Buat Pengaduan (`/user/create-complaint`)** | Dilengkapi panduan pelaporan 3 langkah, kontak darurat kampus, **Custom Dropdown Kategori**, **Kategori Dinamis "Lainnya"** (maks. 50 karakter), dan **Image Dropzone** yang mengompres lalu mengunggah foto ke **Supabase Storage** (`campuscare-media`). |
| 5 | **Pengaduan Saya (`/user/my-complaints`)** | Layout satu kolom penuh menampilkan riwayat laporan yang diajukan oleh akun mahasiswa yang sedang login, lengkap dengan indikator tahapan dan *empty state*. |
| 6 | **Profil Pengguna (`/user/profile`)** | Pengelolaan biodata diri dan upload foto profil ke **Supabase Storage** (`campuscare-media`) dengan validasi tipe file (JPG, PNG, WebP) dan ukuran maks. 2 MB. |
| 7 | **Dashboard Admin Sarpras (`/admin`)** | Panel kontrol *realtime* dengan 5 kartu metrik dari database (termasuk jumlah pengguna terdaftar dari `profiles`), filter status, *live search*, tabel ber-paginasi, dan aksi cepat *"Ubah status"*. |
| 8 | **Detail Pengaduan (`/user/complaint/:id` & `/admin/complaint/:id`)** | Rincian tiket `#CC-XXXX`: foto bukti dari Storage, deskripsi, linimasa progres 3 tahap, kontrol status admin, dan formulir tanggapan resmi yang langsung tersimpan ke Supabase. |
| 9 | **Smart Navbar, Proteksi Rute & Notifikasi Realtime** | Navigasi role-aware, proteksi rute `ProtectedRoute`, serta dropdown lonceng **notifikasi realtime** (`public.notifications`) lengkap dengan indikator belum dibaca dan tombol *"Tandai dibaca"*. |

---

## 🔑 Konfigurasi Akun & Supabase Backend

Aplikasi menggunakan **Supabase** sebagai backend (tidak lagi memakai `localStorage` untuk data utama):
- **Tabel & RLS:** `public.profiles`, `public.complaints`, dan `public.notifications` (wajib login / terautentikasi).
- **Storage Bucket:** `campuscare-media` (publik baca, upload dibatasi ke folder `<user_id>/...`, maks. 2 MB, JPG/PNG/WebP).
- **Realtime:** Publikasi aktif pada `public.complaints` dan `public.notifications`.

### Menyiapkan Akun Admin
Setelah mendaftarkan akun melalui halaman `/register`, jalankan query berikut di **SQL Editor** Supabase untuk menjadikannya Admin Sarpras:
```sql
update public.profiles
set role = 'admin', full_name = 'Dimas Pratama'
where email = 'admin@kampus.ac.id';
```

> **Catatan Pengujian:** Jika ingin user dapat langsung masuk setelah mendaftar tanpa klik tautan verifikasi email, matikan sementara **Confirm email** di **Dashboard Supabase → Authentication → Providers → Email**.

---

## 📁 Struktur Berkas Proyek

```
CampusCare_copy/
├── public/                             # Aset publik (favicon)
├── src/
│   ├── app/                            # Shell aplikasi, routing, guards, dan layout
│   │   ├── App.jsx                     # Root komposisi layout & router
│   │   ├── router.jsx                  # Definisi seluruh rute & proteksi role
│   │   ├── guards/
│   │   │   └── ProtectedRoute.jsx      # Pelindung rute berdasarkan autentikasi & role
│   │   ├── layouts/
│   │   │   ├── MainLayout.jsx          # Kerangka utama halaman
│   │   │   └── Navbar.jsx              # Navigasi utama (role-aware & mobile drawer)
│   │   └── providers/
│   │       └── AppProviders.jsx        # Pembungkus BrowserRouter & Context Providers
│   ├── features/                       # Modul berbasis domain bisnis
│   │   ├── auth/                       # Login, registrasi, sesi Supabase (authService.js)
│   │   ├── complaints/                 # Pengaduan, detail, status & notifikasi (complaintService.js)
│   │   ├── dashboard/                  # Dashboard Mahasiswa & Admin + selectors
│   │   ├── landing/                    # Halaman depan (Landing page)
│   │   └── profile/                    # Halaman profil & upload foto ke Storage
│   ├── shared/                         # Modul generik lintas fitur (tanpa domain logic)
│   │   ├── assets/                     # Gambar latar, logo, dan foto pendukung
│   │   ├── lib/                        # Helper umum (supabase.js, formatDate.js, imageFile.js)
│   │   └── ui/
│   │       ├── atoms/                  # Logo, LoadingState, StatCard
│   │       └── molecules/              # EmptyState, ImageDropzone, Pagination
│   ├── styles/
│   │   ├── tokens.css                  # Design tokens warna, shadow, radius, font
│   │   ├── base.css                    # Reset CSS & layout container dasar
│   │   ├── utilities.css               # Class utilitas & feedback UI global
│   │   └── index.css                   # Entry CSS utama, styling komponen & responsivitas
│   └── main.jsx                        # Entry point aplikasi React
├── .gitignore
├── ARCHITECTURE.md                     # Dokumentasi arsitektur proyek
├── index.html                          # Dokumen HTML5 utama
├── package.json                        # Informasi proyek & dependensi
├── README.md                           # Dokumentasi proyek
└── vite.config.js                      # Konfigurasi Vite builder
```

---

## 💻 Panduan Menjalankan Aplikasi

Pastikan [Node.js](https://nodejs.org/) (versi 18 ke atas) telah terpasang di komputer Anda.

1. **Buka terminal dan arahkan ke direktori proyek**:
   ```bash
   cd CampusCare_copy
   ```

2. **Pasang dependensi proyek** (termasuk `@supabase/supabase-js`):
   ```bash
   npm install
   ```

3. **Siapkan environment variables** di file `.env.local`:
   ```env
   VITE_SUPABASE_URL=https://<project-ref>.supabase.co
   VITE_SUPABASE_ANON_KEY=<anon-key>
   ```

4. **Jalankan server pengembangan lokal**:
   ```bash
   npm run dev
   ```

5. Buka alamat lokal yang tertera di terminal (biasanya `http://localhost:5173`) pada peramban web (*Google Chrome, Edge, Safari, Firefox*).

6. **Uji Build Produksi** (opsional):
   ```bash
   npm run build
   ```

---

## 📋 Dokumen Kebutuhan Produk (PRD)

Dokumen spesifikasi teknis lengkap, matriks hak akses, diagram alur sistem, dan skenario pengujian (*test cases*) tersedia di file:  
👉 **[`PRD.md`](./PRD.md)**

---

*Dibuat dengan dedikasi untuk kenyamanan fasilitas perkuliahan kampus.*
