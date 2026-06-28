# XAUUSD Academy

Prototype web app untuk belajar trading XAUUSD — dibangun sebagai PWA (Progressive
Web App) supaya saat ditambahkan ke layar utama HP, tampilannya full-screen
seperti aplikasi native (tanpa address bar browser).

## Struktur halaman

- `index.html` — **Beranda**: progres harian, statistik, materi terakhir, peta belajar.
- `materi.html` — **Materi Pembelajaran**: daftar minggu → detail minggu → viewer
  materi (PDF/Video) dengan tombol "Tandai Selesai".
- `admin.html` — **Siapkan Materi**: CMS 3-kolom untuk mengelola minggu, materi,
  dan editor isi materi (rich text + tab Video/PDF/Gambar/Link).

## Cara kerja data

Semua data kurikulum & progres disimpan di `localStorage` browser (file
`js/data.js`), jadi:
- Mengedit/menambah minggu & materi di **Siapkan Materi** langsung muncul di
  **Materi Pembelajaran** dan **Beranda**.
- Materi terkunci secara berurutan — otomatis terbuka begitu materi
  sebelumnya ditandai selesai.
- Ganti tema terang/gelap tersimpan juga.

Karena ini masih prototipe front-end, data tidak tersimpan ke server/database —
hanya di browser perangkat masing-masing. Untuk versi produksi, `js/data.js`
adalah tempat yang tepat untuk diganti dengan panggilan ke backend/API asli.

## Menjalankan secara lokal

Service worker & manifest PWA butuh diakses lewat server HTTP (bukan
membuka file langsung di browser). Jalankan salah satu:

```bash
# Python
python3 -m http.server 8000

# Node
npx serve .
```

Lalu buka `http://localhost:8000` di browser.

## Deploy & install sebagai app di HP

1. Upload seluruh folder ini ke hosting apa saja yang mendukung **HTTPS**
   (Vercel, Netlify, Cloudflare Pages, GitHub Pages, dll). PWA install hanya
   aktif di HTTPS (localhost dikecualikan untuk testing).
2. Buka URL-nya di HP:
   - **Android (Chrome)**: akan muncul banner "Tambahkan ke layar utama" otomatis
     (atau menu ⋮ → "Add to Home screen").
   - **iPhone (Safari)**: tombol Share → "Add to Home Screen".
3. Setelah ditambahkan, ikon app akan muncul di layar utama dan terbuka
   full-screen tanpa address bar.

## Mengganti tampilan

- Warna, radius, font weight: semua di `css/styles.css` bagian `:root` paling atas.
- Font: Plus Jakarta Sans, di-load dari Google Fonts di tiap file `.html`.
- Ikon app (`icons/icon-*.png`): hasil generate dari `make_icons.py` (butuh
  `pip install pillow`). Edit warna/motif di file itu lalu jalankan ulang
  kalau mau ganti ikon.
