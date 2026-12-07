# Kaligrafi Studio — Qori Video Maker

Aplikasi web pembuat video konten kaligrafi Islami berdurasi 15–60 detik (rasio 9:16 TikTok/Reels/Shorts, 1:1 Feed IG, dan 16:9 YouTube) yang berjalan **100% di sisi browser (client-side)** menggunakan **HTML5 Canvas 2D**, **Web Audio API**, **Web Speech API**, dan **MediaRecorder API**. Tanpa database server, tanpa backend, dan tanpa `ffmpeg.wasm`.

## Fitur Utama

- **Generator Teks Kaligrafi Arab, Latin & Terjemahan**: Pilihan 6 font kaligrafi Arab (Amiri, Scheherazade New, Diwani/Aref Ruqaa, Kufi, Naskh, Thuluth), pengaturan ukuran font, warna, posisi, efek glow/bayangan/outline, animasi muncul (Fade In, Per Kata, Per Huruf), 20 ayat/hadis/kata mutiara populer siap pakai, serta teks bebas yang dapat digeser langsung di atas kanvas.
- **Suara Qori & Visualisasi Waveform**: Upload file audio MP3/WAV sendiri, atau gunakan pembacaan Text-to-Speech Arab (`ar-SA`) dengan 3 gaya tempo (Murottal Lambat, Murottal Sedang, Tilawah Cepat), pengaturan volume, delay mulai, dan Fade In/Out.
- **Latar Belakang Islami Premium**: 15 template latar default (6 fotografi/ilustrasi kurasi resolusi tinggi & 9 kanvas geometris Islami), upload gambar/video MP4 sendiri, atau warna solid dengan pola ornamen Islami. Lengkap dengan blur, kecerahan, overlay gelap, serta animasi Ken Burns & Parallax.
- **Watermark & Branding**: Teks watermark kustom, upload logo PNG yang dapat digeser & diubah ukurannya, pengaturan posisi dan opasitas.
- **Export Video & Thumbnail**: Render video langsung dari Canvas + Audio ke file video siap unggah (720p / 1080p) dengan progress bar real-time, serta unduh thumbnail JPG dari frame tengah video.
- **Penyimpanan Lokal**: Simpan proyek kustom dan gunakan 3 template siap pakai (*Bismillah Elegan Gold*, *Ayat Kursi*, *Doa Harian*) langsung via `localStorage`.

## Cara Deploy ke Vercel

1. **Push ke GitHub / GitLab / Bitbucket**
   Pastikan seluruh file proyek termasuk `vercel.json` telah di-commit ke repository Anda.
2. **Import ke Vercel**
   - Buka [vercel.com](https://vercel.com) dan klik **Add New → Project**.
   - Pilih repository proyek ini.
   - Vercel akan otomatis membaca `vercel.json` (`framework: vite`, `buildCommand: npm run build`, `outputDirectory: dist`).
3. **Deploy**
   - Tidak ada Environment Variable wajib yang harus diisi karena seluruh proses rendering video & penyimpanan proyek berjalan di browser pengguna.
   - Klik **Deploy** dan tunggu proses build selesai.

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:3000` di browser modern (Chrome, Edge, atau Firefox disarankan untuk dukungan optimal `MediaRecorder`).
