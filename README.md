# Student Learning Progress Visualization (Learn Track Backend)

![Node.js](https://img.shields.io/badge/Node.js-v18+-green)
![Express.js](https://img.shields.io/badge/Express.js-v5.0-black)
![Supabase](https://img.shields.io/badge/Supabase-Database-emerald)

## Deskripsi Proyek

**Learn Track Backend** adalah layanan RESTful API yang dibangun menggunakan **Node.js** dan **Express.js**. Sistem ini berfungsi sebagai backend untuk aplikasi "Student Learning Progress Visualization", yang bertujuan untuk memantau, mencatat, dan memvisualisasikan progres belajar.

Sistem ini menangani:

- Autentikasi pengguna (Register & Login).
- Manajemen _Learning Path_ dan _Courses_.
- Pelacakan progres modul tutorial secara _real-time_.
- Penyajian data statistik untuk visualisasi dashboard.
- Integrasi database menggunakan **Supabase**.

## Teknologi yang Digunakan

- **Runtime:** Node.js
- **Framework:** Express.js (v5.1.0)
- **Database & Auth:** Supabase (@supabase/supabase-js)
- **Environment Management:** Dotenv
- **Development Tool:** Nodemon

## Panduan Instalasi & Setup Environment

Ikuti langkah-langkah berikut untuk menjalankan proyek ini di mesin lokal.

---

### Prasyarat

Pastikan Anda telah menginstal:

- **Node.js** (Versi LTS disarankan)
- **NPM**

---

### Clone Repository

Jalankan perintah berikut di terminal:

```bash
git clone https://github.com/username-anda/nama-repo-anda.git
cd student-learning-progress-visualization-learn-track-backend
```

### Instalasi Dependencies

Jalankan perintah berikut untuk mengunduh semua pustaka yang dibutuhkan:

```Bash
npm install
```

### Konfigurasi Environment Variable (.env)

Buat file bernama .env di direktori root proyek. Salin konfigurasi di bawah ini dan isi dengan kredensial Supabase Anda:

```Env
# Server Configuration
PORT=8080

# Supabase Configuration
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_ANON_KEY=your-supabase-anon-key
```

### Menjalankan Aplikasi

Mode Development (dengan Nodemon): Server akan restart otomatis setiap ada perubahan file.

```Bash
npm run dev
```

Mode Production:

```Bash
npm start
```

Jika berhasil, Anda akan melihat pesan di terminal:

```
text🚀 Server is running on 8080
```
