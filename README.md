# Softron

**[Main di rumah pohon Softron](https://supishironeko.github.io/softron/)**

Softron adalah monyet kecil yang menirukan suara, suka pisang, dan bisa diajak bermain. Game ini langsung dibuka di browser ponsel atau komputer tanpa membuat akun.

Versi 2 membawa bulu hitam, empat ruang dengan langit dan cuaca yang berubah, bola, balon, bongo, enam permainan, dan album berisi 18 stiker. Kepala Softron kini menoleh seperti benda berisi, telinga dan jambulnya memantul, dan pipinya kenyal saat dicubit.

![Softron berbulu hitam dan berkaus batik di taman](docs/softron.webp)

## Cara bermain

- **Bicara** — Ketuk mikrofon, izinkan akses, lalu ucapkan sesuatu. Berhenti sebentar atau tekan Selesai. Softron menirukan suaramu dengan gerak bibir yang mengikuti keras-lembutnya suara. Setelah itu, pilih Tupai, Gorila, Robot, atau Gua untuk mendengar kalimat yang sama dengan suara lain. Tekan Batal untuk membatalkan permintaan izin atau × untuk membatalkan rekaman.
- **Sapa Softron** — Ketuk tangan kiri atau kanan untuk melambai. Tahan atau usap kepalanya untuk mengelus. Ketuk perut untuk menggelitik, kaki untuk melompat, atau ekor untuk joget diiringi bongo dan marimba. Usap ke atas untuk melompat. Tarik pipi atau telinganya, lalu lepaskan. Kalau dibiarkan, dia menggaruk kepala, bersenandung, meregang, menengok ekornya, atau bersin. Di ponsel yang mendukung, benturan terasa lewat getaran singkat yang bisa dimatikan di Pengaturan.
- **Ketuk dua kali** — Coba ketuk dua kali di bagian tubuh yang sama. Softron bisa mengernyit sambil menarik kepalanya, memeriksa tangannya, mengangkat sebelah kaki, membungkuk, atau menengok ekornya. Kalau kepalanya kena empat kali berturut-turut, dia pusing dan melihat bintang. Reaksi ini mengurangi kesenangan. Elus Softron untuk menghiburnya.
- **Makan** — Ketuk makanan atau seret ke mulut Softron. Dia mengikuti makanan dengan matanya, menggigit apel dua kali, dan menyeruput es krim. Lepaskan jauh dari mulut untuk membatalkan. Pisang selalu gratis. Saat kenyang, Softron menggeleng tanpa mengambil koin.
- **Rawat** — Ajak mandi, sikat gigi, ke toilet, atau joget. Ketuk Mandi atau Sikat gigi untuk cepat, atau seret sabun dan sikat gigi langsung ke Softron agar berbusa mengikuti sentuhan. Saat energi rendah, Softron tampak mengantuk dan menguap; pilih Tidur untuk berganti piyama di suasana malam berbintang dan memulihkan energi hingga penuh bahkan saat luring.
- **Baju** — Ganti bulu jadi hitam atau cokelat secara gratis, atau beli bulu emas dan salju. Ada 11 kaus, termasuk batik dan astronaut, plus topi dan kacamata. Semua bisa dicoba dulu. Koin dipotong setelah kamu menekan Beli & pakai.
- **Ruang** — Geser latar ke samping atau tekan panah untuk pindah ke dapur, kamar mandi, dan taman. Langit mengikuti jam di perangkatmu, dan hujan bisa turun sewaktu-waktu. Pada malam 31 Desember dan 1 Januari ada kembang api, dan Softron ikut menengadah melihatnya.
- **Mainan** — Tekan Main, lalu pilih bola, balon, atau bongo. Lempar bola ke kepalanya dan ketuk lagi di udara untuk memperpanjang reli sundulan. Tepuk balonnya, atau tahan sampai meletus. Tabuh bongo dengan sentuhan atau tombol F dan J.
- **Taman Bermain** — Enam permainan memakai Softron dengan bulu yang sedang dipakai: Tangkap Pisang, Lompat Rimba, Memori Buah, Ayun Liana, Lempar Pisang, dan Irama Bongo.
- **Bintang, Hadiah, Misi, dan Album** — Pantau kebutuhan, naik level, ambil bonus harian, selesaikan lima misi setiap hari, dan kumpulkan stiker. Foto menyimpan gambar Softron tanpa tampilan tombol.

## Data dan perangkat

Rekaman mikrofon berdurasi maksimal tujuh detik dan hanya diproses di memori perangkat. Rekaman terakhir disimpan di memori supaya bisa diulang dengan suara lain, lalu hilang saat ada rekaman baru atau tab ditutup. Game tidak mengunggah rekaman atau meminta akses kamera. Foto dibuat dari karakter dan latar di dalam game. Mikrofon memerlukan HTTPS atau localhost dan izin pemain.

Progres, rekor, dan pilihan suara tersimpan di penyimpanan lokal browser tersebut. Menghapus data situs akan menghapus simpanan. Pengaturan **Ulang progres** meminta konfirmasi. Dalam mode privat atau saat penyimpanan ditolak, progres bisa hilang saat sesi ditutup.

Versi produksi menyimpan aset dengan service worker untuk bermain luring setelah kunjungan pertama selesai. Bulu dan ruang tambahan ikut tersimpan setelah pertama kali dipakai. Tutup semua tab game lalu buka lagi untuk memakai versi terbaru yang sudah diunduh.

## Menjalankan dari sumber

Gunakan Node.js 22.12+ dan npm. Proyek ini menggunakan Vite, JavaScript, Canvas 2D, WebGL, dan Web Audio.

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

Lembar bulu di `public/fur` dibuat dari gambar asli dengan `python tools/fur.py` (perlu Pillow dan NumPy). Jalankan ulang setelah mengubah `softron`, `parts`, `faces`, `reactions`, atau `visemes`.

## Rilis

Cabang `main` memuat sumber. Perintah `npm run deploy` pada salinan kerja yang bersih membangun situs dan mengirim isi `dist` ke cabang `gh-pages` di `origin`. GitHub Pages melayani akar cabang itu. Perintah rilis memerlukan akses tulis ke repo.

[Brief versi pertama](docs/brief.md) · [Prompt visual](docs/visual-prompts.md) · [Lisensi Baloo 2](public/LICENSE-Baloo-2.txt) · [Lisensi Nunito](public/LICENSE-Nunito.txt)
