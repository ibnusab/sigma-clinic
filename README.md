# Healthcare OS - Sistem Informasi Manajemen Klinik & RME Terpadu

Healthcare OS adalah sebuah aplikasi sistem informasi manajemen klinik berbasis web yang modern, cepat, dan responsif. Aplikasi ini dirancang untuk mendigitalisasi seluruh alur pelayanan klinik—mulai dari pendaftaran pasien, pengelolaan jadwal dokter, rekam medis elektronik (RME) komprehensif, inventaris apotek, hingga sistem kasir/pembayaran dan laporan analitik keuangan.

Aplikasi ini mendukung multi-role dengan portal akses yang disesuaikan untuk **Administrator**, **Dokter**, dan **Pasien**.

---

## 🚀 Fitur Utama & Kemampuan Sistem

### 1. Portal Administrator (Admin Dashboard)

- **Registrasi & Manajemen Pasien (CRUD)**: Kelola data pasien lengkap dengan **Unggah Foto Profil** (mendukung Drag-and-Drop file), riwayat biodata, golongan darah, nomor rekam medis (RM) otomatis, dan kode QR unik.
- **Manajemen Dokter (CRUD)**: Kelola jadwal aktif, spesialisasi, NIP, serta profil foto masing-masing dokter spesialis.
- **Sistem Pendaftaran & Buku Antrian**: Daftarkan pasien ke jadwal praktik dokter tertentu secara real-time.
- **Katalog Obat & Inventaris Apotek**: Pantau stok obat secara berkala dengan indikator stok kritis (_minStock_), tanggal kedaluwarsa, harga jual, serta kode SKU obat.
- **Kasir & Billing Pembayaran**: Verifikasi pembayaran tagihan berobat, cetak invoice otomatis, dan kelola status piutang pasien.
- **Laporan & Analitik Klinik**: Grafik kunjungan pasien harian/bulanan serta grafik pendapatan klinik terintegrasi menggunakan chart interaktif.
- **Sistem Backup & Konfigurasi**: Ekspor/impor data klinik (Format JSON) langsung dari antarmuka sistem untuk kebutuhan arsip cadangan.

### 2. Portal Dokter (Doctor Dashboard)

- **Jadwal & Antrian Hari Ini**: Lihat antrian pasien aktif per hari dengan sistem tombol **Panggil / Panggil Ulang** pasien ke ruang periksa.
- **Elektronik Rekam Medis (RME)**: Form pemeriksaan terpadu untuk mencatat keluhan, tanda-tanda vital (Tensi, Suhu, Berat Badan), diagnosis penyakit, resep obat apotek, dan tindakan medis.
- **Akses Riwayat Pasien**: Telusuri seluruh riwayat kunjungan klinis terdahulu pasien untuk diagnosis yang lebih presisi.
- **Katalog Referensi Obat**: Lihat stok obat dan dosis resmi yang tersedia di apotek klinik sebelum menuliskan resep.

### 3. Portal Pasien (Patient Dashboard)

- **Pendaftaran Mandiri**: Lakukan registrasi berobat ke dokter spesialis secara mandiri dari gawai Anda.
- **Status Antrian Live**: Pantau nomor antrian yang sedang berjalan secara real-time tanpa perlu mengantre fisik di klinik.
- **Riwayat Rekam Medis Pribadi**: Lihat resume pemeriksaan dokter, anjuran istirahat, resep obat, serta catatan klinis secara aman.
- **Invoice & Tagihan**: Pantau rincian biaya pengobatan, status pembayaran, serta unduh struk transaksi digital.

### 4. Fitur Keamanan & Profil Terpadu (Shared Features)

- **Halaman Profile Saya (Aktif di Semua Role)**:
  - Ubah data pribadi (Nama, E-mail, No. Telepon, Alamat, Golongan Darah) secara real-time.
  - **Unggah Foto Profil Interaktif**: Klik atau seret foto (drag-and-drop) ke area yang ditentukan. Didukung validasi ukuran file (<5MB).
  - **Ganti Kata Sandi**: Mekanisme penggantian password aman dengan memverifikasi password lama dan password baru.
- **Show/Hide Password**: Fitur ikon mata (_eye-toggle_) di seluruh kolom input kata sandi (Halaman Login, Registrasi, dan Ganti Password) guna mencegah salah ketik dan mempermudah aksesibilitas pengguna.

---

## 🛠️ Arsitektur & Teknologi

- **Frontend**: React 18 (TypeScript), Vite (pembangunan aplikasi kilat tanpa konfigurasi rumit), Tailwind CSS (styling modular, modern, dan sangat responsif).
- **Animasi**: Framer Motion (transisi visual dan interaksi mikro yang halus).
- **Ikonografi**: Lucide React.
- **Grafik Analitik**: Recharts / D3.js.
- **Backend Server**: Express.js (Node.js) untuk melayani API RESTful lokal dan menyajikan aset statis.
- **Data Persistence**: Penyimpanan data lokal pada memori server yang disinkronisasi ke file JSON lokal guna menyimulasikan basis data tangguh berkinerja tinggi.

---

## 💻 Panduan Menjalankan Project di Lokal (VS Code)

Ikuti langkah-langkah mudah berikut untuk mengimpor dan menjalankan aplikasi ini di komputer/laptop Anda menggunakan **Visual Studio Code**:

### 1. Prasyarat Sistem

Pastikan perangkat Anda sudah terinstal perangkat lunak berikut:

- [Node.js](https://nodejs.org/) (Versi LTS direkomendasikan, minimal versi 18 atau lebih tinggi).
- [Git](https://git-scm.com/) (Opsional, untuk clone repository).
- [Visual Studio Code](https://code.visualstudio.com/) (Sebagai editor kode utama).

### 2. Cara Mengunduh / Ekspor Project

1.  Unduh file ZIP project dari menu pengaturan / ekspor platform AI Studio.
2.  Ekstrak file ZIP tersebut ke folder kerja di komputer Anda (misal: `C:\Projects\healthcare-os\`).

### 3. Langkah Instalasi di VS Code

1.  Buka aplikasi **VS Code**.
2.  Pilih menu **File** -> **Open Folder...**, lalu arahkan dan pilih folder hasil ekstrak project tadi.
3.  Buka terminal terintegrasi di VS Code dengan menekan tombol kombinasi ``Ctrl + ` `` (Backtick) atau pilih menu **Terminal** -> **New Terminal**.
4.  Instal seluruh modul dependensi yang dibutuhkan dengan mengetikkan perintah berikut di terminal:
    ```bash
    npm install
    ```

### 4. Menjalankan Aplikasi dalam Mode Pengembangan (Development)

Untuk menjalankan server API lokal beserta aplikasi web secara bersamaan, jalankan perintah berikut:
`bash
    npm run dev
    `
Setelah berhasil, Anda akan melihat output terminal seperti:

```text
Server running on http://localhost:3000
```

Buka peramban (browser) Anda dan akses alamat **`http://localhost:3000`** untuk mulai mengoperasikan aplikasi Healthcare OS secara penuh!

### 5. Membangun Aplikasi untuk Mode Produksi (Production Build)

Jika Anda ingin membangun dan menjalankan aplikasi dengan performa maksimal (siap dideploy ke cloud/VPS):

1.  Lakukan kompilasi aset statis frontend dan pembundelan server backend:
    ```bash
    npm run build
    ```
2.  Jalankan aplikasi hasil kompilasi produksi:
    ```bash
    npm start
    ```

---

## 🔑 Akun Demo Pengujian Default

Anda dapat masuk ke dalam sistem menggunakan beberapa akun uji coba bawaan berikut di halaman **Login**:

| No  | Role              | Username  | Password    | Deskripsi Pengujian                                             |
| :-- | :---------------- | :-------- | :---------- | :-------------------------------------------------------------- |
| 1   | **Administrator** | `admin`   | `admin123`  | Akses penuh seluruh instrumen manajemen & pengaturan klinik.    |
| 2   | **Dokter**        | `dokter1` | `dokter123` | Portal pemeriksaan, daftar antrian, dan rekam medis elektronik. |
| 3   | **Pasien**        | `pasien1` | `pasien123` | Portal pendaftaran antrian berobat dan rekam medis pribadi.     |

_Catatan: Anda juga dapat mendaftarkan akun Pasien baru secara mandiri melalui tombol **Daftar Akun Baru** di halaman Login._

---

## 📂 Struktur Direktori Project

```text
├── dist/                  # Folder hasil kompilasi produksi (statis & server)
├── src/
│   ├── components/        # Komponen antarmuka modular (Admin, Dokter, Pasien, Profile)
│   │   ├── AdminDashboard.tsx
│   │   ├── DoctorDashboard.tsx
│   │   ├── PatientDashboard.tsx
│   │   ├── ProfileView.tsx      # Halaman profil saya & ganti password
│   │   ├── Login.tsx
│   │   ├── Register.tsx
│   │   ├── Sidebar.tsx
│   │   └── ...
│   ├── lib/               # Utility helper API axios
│   ├── App.tsx            # Main Entry Router React Frontend
│   ├── index.css          # Kustomisasi CSS Global & Tailwind CSS
│   ├── main.tsx           # Inisialisasi React DOM
│   └── types.ts           # Definisi skema data TypeScript terstruktur
├── server.ts              # Backend Express API & Manajemen Database Lokal
├── package.json           # File konfigurasi package dependensi npm
├── tsconfig.json          # Aturan kompiler TypeScript
├── vite.config.ts         # Konfigurasi bundler Vite
└── README.md              # Dokumentasi lengkap panduan aplikasi
```

---

_Selamat mengembangkan! Jika Anda memiliki pertanyaan atau kendala dalam menjalankan aplikasi secara lokal, pastikan Node.js Anda telah diperbarui ke versi terbaru dan port `3000` sedang tidak digunakan oleh aplikasi lain._
