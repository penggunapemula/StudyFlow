# StudyFlow – Your Personal Academic Productivity Workspace

StudyFlow adalah aplikasi produktivitas mahasiswa untuk mengelola tugas, jadwal kuliah, kalender akademik, sesi fokus (Pomodoro), serta kalkulator IP/IPK dalam satu dashboard.

Seluruh fitur berjalan di sisi frontend. Data disimpan di **LocalStorage** browser, tanpa backend, database, atau API eksternal.

## Tech stack

React 18 · Vite · JavaScript (ES6+) · CSS murni · React Router DOM · React Context API · LocalStorage · Lucide React · Recharts · Inter (via `@fontsource/inter`, tanpa request ke CDN)

## Menjalankan secara lokal

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # output ke folder dist
npm run preview
```

## Fitur

| Halaman | Fitur |
| --- | --- |
| Dashboard | Sapaan sesuai waktu, statistik tugas, progres penyelesaian, target belajar harian, grafik produktivitas mingguan, tugas mendatang, jadwal hari ini, sesi fokus terbaru |
| My Tasks | Tambah/ubah/hapus tugas, tandai selesai, ubah status, cari, filter status/prioritas/kondisi deadline, urut berdasarkan deadline, indikator Overdue / Due today / Upcoming / Completed |
| Schedule | Timetable mingguan, tampilan list, filter hari, CRUD jadwal dengan warna kategori |
| Calendar | Kalender bulanan, deadline + jadwal kuliah + event akademik, pilih tanggal, tambah/ubah/hapus event |
| Focus Timer | Pomodoro 25/5/15 menit, durasi kustom, start/pause/resume/reset, timer berbasis timestamp, lingkaran progres, riwayat sesi |
| GPA Calculator | IP semester, simulasi IPK, target IPK, progres menuju target, kebutuhan IP semester untuk mencapai target |
| Settings | Edit profil & username, target belajar harian, light/dark mode, export/import JSON, reset data dengan konfirmasi |

Rumus yang digunakan:

```
IP  = Σ(SKS × bobot nilai) / Σ SKS
IPK = (IPK_sebelumnya × SKS_sebelumnya + Σ(SKS × bobot semester)) / (SKS_sebelumnya + SKS_semester)
```

Skala nilai: A = 4.00, AB = 3.50, B = 3.00, BC = 2.50, C = 2.00, D = 1.00, E = 0.00.

## Arsitektur singkat

- `src/context/StudyFlowContext.jsx` – satu sumber data global (React Context). Seluruh halaman membaca dan menulis state yang sama, sehingga dashboard otomatis ikut berubah.
- `src/hooks/useLocalStorage.js` – menyimpan state ke satu key LocalStorage (`studyflow:data:v1`) secara otomatis.
- `src/data/initialData.js` – data demo (tanggal relatif terhadap hari ini) dan `sanitizeData` yang menormalkan data LocalStorage yang kosong/rusak maupun hasil import.
- Setiap halaman di `src/pages/<Nama>/` terdiri dari `.jsx` (tampilan), `.js` (logika/hook halaman), dan `.css`.
- Timer Pomodoro berjalan di `TimerProvider` (di `FocusTimer.js`) sehingga hitung mundur tetap aktif ketika berpindah halaman. Sisa waktu selalu dihitung dari `Date.now()`, bukan dari jumlah tick interval.

## Deploy ke Vercel

1. Push project ke GitHub.
2. Import repository di Vercel. Framework terdeteksi sebagai **Vite**.
3. Build command `npm run build`, output directory `dist` (sudah diatur di `vercel.json`).

`vercel.json` memuat rewrite ke `/index.html` agar refresh pada route seperti `/tasks` tidak menghasilkan 404. Tidak ada environment variable yang dibutuhkan.

## Catatan

- Data hanya tersimpan di browser dan perangkat yang dipakai. Gunakan **Settings → Export JSON** untuk membuat cadangan.
- Menghapus data situs di browser akan menghapus data StudyFlow.

## Akun (register & login) tanpa backend

- Halaman `/login` dan `/register`. Semua halaman aplikasi hanya bisa dibuka setelah login.
- Akun dan data disimpan di **LocalStorage** browser, jadi tidak perlu server atau database dan aman di-deploy sebagai static site di Vercel.
- Kata sandi tidak disimpan sebagai teks biasa: di-hash dengan PBKDF2-SHA256 (150.000 iterasi, salt acak) memakai Web Crypto API.
- Setiap akun punya data terpisah (`studyflow:data:v1:<userId>`). Opsi "Keep me signed in" menyimpan sesi di LocalStorage, bila dimatikan sesi berakhir saat tab ditutup.
- **Batasan:** karena tidak ada server, akun hanya ada di browser tempat mendaftar. Kata sandi tidak bisa dipulihkan dan data tidak tersinkron antar perangkat. Ini cocok untuk portofolio dan penggunaan pribadi, bukan pengganti autentikasi server yang sebenarnya. Hashing butuh HTTPS atau `localhost` (Vercel sudah HTTPS).

## Pengingat & notifikasi laptop

Aktifkan di **Settings → Reminders**. Browser akan meminta izin notifikasi.

- Notifikasi muncul **30 menit** dan **10 menit** sebelum: jadwal kuliah, event yang punya jam, dan deadline tugas yang punya jam (isi *Due time* saat membuat tugas).
- Masing-masing bisa dinyalakan/dimatikan, termasuk notifikasi saat timer fokus selesai. Tersedia tombol *Send test notification* dan daftar *Next reminders*.
- Pengingat tidak muncul dua kali, dan pengingat yang sudah lewat tidak ditampilkan terlambat (mis. aplikasi dibuka 5 menit sebelum kelas hanya memunculkan pengingat 10 menit).
- Jika izin notifikasi diblokir, aplikasi tetap menampilkan peringatan di dalam aplikasi.
- **Batasan:** tanpa backend tidak ada server yang bisa membangunkan halaman yang sudah ditutup. Notifikasi hanya muncul selama StudyFlow terbuka di salah satu tab browser (boleh di latar belakang).