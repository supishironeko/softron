# Softron

**[Main di rumah pohon Softron](https://supishironeko.github.io/softron/)**

Softron adalah monyet kecil yang menirukan suara, suka pisang, dan bisa diajak bermain. Game ini langsung dibuka di browser ponsel atau komputer tanpa membuat akun.

![Softron di rumah pohon](docs/softron.webp)

## Cara bermain

- **Bicara** — Ketuk mikrofon, izinkan akses, lalu ucapkan sesuatu. Berhenti sebentar atau tekan Selesai. Softron menirukan suaramu dengan gerak bibir yang mengikuti keras-lembutnya suara. Tekan Batal untuk membatalkan permintaan izin atau × untuk membatalkan rekaman.
- **Sapa Softron** — Ketuk tangan kiri atau kanan untuk melambai. Tahan atau usap kepalanya untuk mengelus. Ketuk perut untuk menggelitik, kaki untuk melompat, atau ekor untuk joget. Usap ke atas untuk melompat.
- **Ketuk dua kali** — Coba ketuk dua kali di bagian tubuh yang sama. Softron bisa mengernyit sambil menarik kepalanya, memeriksa tangannya, mengangkat sebelah kaki, membungkuk, atau menengok ekornya. Reaksi ini mengurangi kesenangan. Elus Softron untuk menghiburnya.
- **Makan** — Ketuk makanan atau seret ke mulut Softron. Dia mengikuti makanan dengan matanya, menggigit apel dua kali, dan menyeruput es krim. Lepaskan jauh dari mulut untuk membatalkan. Pisang selalu gratis. Saat kenyang, Softron menggeleng tanpa mengambil koin.
- **Rawat** — Ajak mandi, sikat gigi, ke toilet, atau joget. Ketuk Mandi atau Sikat gigi untuk cepat, atau seret sabun dan sikat gigi langsung ke Softron agar berbusa mengikuti sentuhan. Saat energi rendah, Softron tampak mengantuk dan menguap; pilih Tidur untuk berganti piyama di suasana malam berbintang dan memulihkan energi hingga penuh bahkan saat luring.
- **Baju** — Coba kaus, topi, dan kacamata. Koin dipotong setelah kamu menekan Beli & pakai.
- **Main** — Tangkap Pisang menguji refleks. Lompat Rimba punya lompatan ganda. Di Memori Buah, cari pasangan kartu dengan langkah sesedikit mungkin.
- **Bintang, Hadiah, dan Misi** — Pantau kebutuhan, naik level, ambil bonus harian dan selesaikan misi. Foto menyimpan gambar Softron tanpa tampilan tombol.

## Data dan perangkat

Rekaman mikrofon berdurasi maksimal tujuh detik, diproses di memori perangkat, lalu dilepas. Game tidak mengunggah rekaman atau meminta akses kamera. Foto dibuat dari karakter dan latar di dalam game. Mikrofon memerlukan HTTPS atau localhost dan izin pemain.

Progres, rekor, dan pilihan suara tersimpan di penyimpanan lokal browser tersebut. Menghapus data situs akan menghapus simpanan. Pengaturan **Ulang progres** meminta konfirmasi. Dalam mode privat atau saat penyimpanan ditolak, progres bisa hilang saat sesi ditutup.

Versi produksi menyimpan aset dengan service worker untuk bermain luring setelah kunjungan pertama selesai. Tutup semua tab game lalu buka lagi untuk memakai versi terbaru yang sudah diunduh.

## Menjalankan dari sumber

Gunakan Node.js 22.12+ dan npm. Proyek ini menggunakan Vite, JavaScript, Canvas 2D, dan Web Audio.

```sh
npm ci
npm run dev
```

```sh
npm test
npm run test:e2e
npm run build
npm run preview
```

Tes antarmuka memakai Playwright dengan Chrome. Untuk Chromium bawaan Playwright, jalankan `npx playwright install chromium` dan atur variabel lingkungan `PLAYWRIGHT_CHANNEL` ke `chromium`. Tes mikrofon memakai perangkat sintetis.

## Rilis

Cabang `main` memuat sumber. Perintah `npm run deploy` pada salinan kerja yang bersih membangun situs dan mengirim isi `dist` ke cabang `gh-pages` di `origin`. GitHub Pages melayani akar cabang itu. Perintah rilis memerlukan akses tulis ke repo.

[Brief versi pertama](docs/brief.md) · [Prompt visual](docs/visual-prompts.md) · [Lisensi Baloo 2](public/LICENSE-Baloo-2.txt) · [Lisensi Nunito](public/LICENSE-Nunito.txt)
