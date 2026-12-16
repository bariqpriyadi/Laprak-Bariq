# ⚡ PUSAT LAPRAK BARIQ

**SETRUM, SETRUM, SETRUM, ELEKTRO JAYA⚡⚡⚡**

Arsip laporan praktikum (laprak) Bariq, dikelompokkan per mata kuliah. Laprak di sini bisa di-preview dan diunduh langsung dari web.

Dibuat dengan penuh cinta dan sedikit kurang tidur ❤️⭐
*Bismillah semoga S.T. wkwkwkwk*

## 🌐 Link

| Halaman | Alamat | Untuk |
|---|---|---|
| Arsip laprak | <https://bariqpriyadi.github.io/Laprak-Bariq/> | Semua orang: lihat, preview PDF, unduh PDF/ZIP |
| Upload laprak | <https://bariqpriyadi.github.io/Laprak-Bariq/upload-laprak.html> | Khusus Bariq (butuh token GitHub) |

## 🎓 Untuk adik tingkat

1. Buka halaman **Arsip laprak**.
2. Cari mata kuliah atau laprak yang kamu butuhkan.
3. Klik lapraknya untuk membaca preview-nya, lalu **Unduh PDF** atau **Unduh ZIP**. ZIP berisi source LaTeX yang bisa di-upload ke Overleaf.

> Silakan dijadikan referensi, tapi jangan copas mentah-mentah ya. Asisten praktikum juga bisa baca ❤️⭐

## 📤 Cara upload laprak (untuk Bariq)

1. Di Overleaf, unduh **Source (zip)** lewat Menu → Download → Source, lalu unduh juga **PDF**-nya.
2. Buka halaman **Upload laprak**, lalu masukkan token GitHub. Cukup sekali kalau "Ingat token" dicentang.
3. Taruh file zip dan PDF ke kotak upload.
4. Pilih **mata kuliah** (atau buat baru), cek **nama laprak**, lalu klik **Push ke GitHub**.
5. Untuk mengupload revisi, klik **Perbarui** pada laprak di panel "Laprak tersimpan", lalu upload zip terbarunya.

Commit dari halaman upload memakai akun GitHub sendiri, jadi terhitung sebagai contribution.

**Membuat token:** Settings → Developer settings → Personal access tokens → **Fine-grained tokens**. Pilih repo ini saja, dengan izin **Contents: Read and write**, dan pasang tanggal kedaluwarsa.

## 📁 Struktur repo

```
Mata-Kuliah/
  Nama-Laprak/
    main.tex
    main.pdf
    gambar/...
data/
  fakta.json        # kumpulan fakta elektro
  harian.json       # fakta harian (diisi otomatis)
index.html          # halaman arsip
upload-laprak.html  # halaman upload
js/                 # script kedua halaman
vendor/             # library JSZip dan pdf.js (disimpan sendiri)
.github/            # workflow fakta elektro harian
```

## 🤖 Fakta elektro harian

Setiap hari (dicoba tiap 3 jam, mulai 01.17 WIB), GitHub Actions otomatis:

1. memilih satu fakta dari `data/fakta.json` (fakta tidak diulang sampai semuanya sudah keluar),
2. menyimpannya ke `data/harian.json`,
3. lalu commit dan push memakai akun pemilik repo.

Fakta hari ini tampil di halaman arsip. Untuk mematikannya, buka tab **Actions** → **Fakta elektro harian** → **⋯** → **Disable workflow**. Tambah fakta baru dengan mengedit `data/fakta.json`.

## 🔒 Keamanan

- Situsnya statis dan di-hosting di GitHub Pages, tanpa server atau database.
- Pengunjung hanya bisa membaca. Push ke repo butuh token milik Bariq.
- Content Security Policy membatasi browser agar hanya menjalankan script dari situs ini sendiri dan hanya terhubung ke GitHub.
- Library dari pihak ketiga disimpan di repo ini, bukan diambil dari CDN.
- Token disimpan hanya di browser sendiri dan hanya dikirim ke GitHub. Jangan dibagikan ke siapa pun. Kalau bocor, cabut di Settings → Developer settings.

## ⚠️ Disclaimer

Laprak di sini bukan jaminan dapat nilai A. Kalau dapat C, itu takdir, bukan salah Bariq ❤️⭐

---

© 2026 Bariq · SETRUM, SETRUM, SETRUM, ELEKTRO JAYA⚡⚡⚡
