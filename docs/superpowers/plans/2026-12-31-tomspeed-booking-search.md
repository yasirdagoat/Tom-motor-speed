# TomSpeed Booking and Search Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans inline. Steps use checkbox (`- [ ]`) syntax for tracking. Satu pelaksana, tanpa delegasi implementasi.

**Goal:** Pelanggan bisa mencari jasa dari gejala, memeriksa jadwal dan ringkasan, memperoleh nomor booking, lalu membuka draf WhatsApp secara sadar.

**Architecture:** Pertahankan React, prerender Vite, SelectionProvider, dan API transaksi MongoDB. Simpan isian dalam memori selama navigasi langkah. Server tetap menentukan harga dan nomor antrean.

**Tech Stack:** React 19, Vite, Tailwind, Node test runner, FastAPI, PyMongo async, MongoDB replica set lokal, Python Playwright.

**Spec:** [Keputusan Checkpoint 1](#keputusan-checkpoint-1). Status awal menunggu persetujuan Checkpoint 2.

## Keputusan Checkpoint 1

1. Pilih satu atau beberapa jasa, isi data, periksa ringkasan. Kembali ke langkah sebelumnya mempertahankan pilihan dan isian.
2. Pencarian lokal ID/EN di bawah navigasi Beranda dan Layanan. Hasil kosong menawarkan chat.
3. Ganti pasangan oli dan rem di Layanan. Image 1 di kiri atau urutan pertama, Image 2 di kanan atau urutan kedua. Keduanya di atas FAQ.
4. Pisahkan liveness dan readiness. Tinjau riwayat konfigurasi tanpa mengungkap nilai.
5. Demo hanya dengan database lokal dan nomor pribadi yang diberikan khusus saat demo. Nomor bengkel hanya diperiksa lewat atribut tautan.

## Global Constraints

- Branch `audit/tomspeed-booking-search`, basis `00eb879`. Jalankan perintah dari akar repo tom. Cek `git status -sb` sebelum mulai. Jangan menyertakan graphify-out, rahasia, nomor demo atau bukti berisi data pribadi dalam commit.
- Tanpa push, deploy, perubahan env produksi, rewrite history, penghapusan data atau pengiriman pesan. Jangan memakai endpoint produksi untuk pengujian tulis.
- Pertahankan tampilan mobile-first, hero, data bisnis, bahasa, metadata dan video. Baca pedoman UI/UX, Hallmark dan Impeccable sebelum menyentuh UI.
- TDD hanya untuk logika baru validasi, pencarian dan tautan WhatsApp. Untuk setiap bagian yang lulus, tinjau `git diff --check` dan `git diff --cached --stat`, lalu commit lokal hanya file terkait.
- Riwayat diperiksa pada frontend/.env dan backend/.env di c5f2ede dan 2a406f8. STRIPE_API_KEY hanya muncul pada revisi kedua. Format tes tidak membuktikan kunci sudah dicabut. Pemilik memeriksa dan merotasi bila pernah diterbitkan. Tidak menyalin nilai atau mengubah Git.

## Review Focus

| Risiko | Bukti yang harus diperoleh |
|---|---|
| Klik ganda, respons hilang, muat ulang | Satu UUID menghasilkan satu nomor. Konflik 409 tidak mengirim ulang otomatis. |
| Database terputus | Liveness 200, readiness 503 dalam batas waktu, transaksi aman saat pulih. |
| Pilihan hilang atau jam kedaluwarsa | Kembali dua langkah mempertahankan data. Validasi ulang WIB sebelum POST. |
| Pencarian membocorkan keluhan | Kueri tidak masuk URL, jaringan atau pesan otomatis. |
| Salah tujuan WhatsApp atau hak foto | Blokir navigasi eksternal saat tes. Periksa sumber foto sebelum publikasi lokal. |

## 1. API dan ketahanan booking

**File:** ubah `backend/server.py` dan `backend_test.py`. Periksa `render.yaml` tanpa mengubah healthCheckPath.

- [ ] Pisahkan pengujian lokal dari cleanup lama. Buat jalur uji yang memakai nama database acak baru pada replica set 127.0.0.1 port 27111, tanpa menjalankan drop_database. Tolak target selain loopback. Jangan menjalankan skrip lama sebelum pengaman ini aktif.
- [ ] Tambah kasus validasi `test_phone_bucket` pada runner yang dipanggil `python backend_test.py`. Pastikan tiga bentuk 08, 628, +628 dari nomor sintetis berbagi batas dan input tidak valid mendapat 422. Jalankan, pastikan kegagalan berasal dari kasus baru.
- [ ] Normalisasi untuk kunci pembatas saja. Pertahankan batas 6 per telepon dan 60 per IP dalam 10 menit. Periksa IP sebelum kerja database mahal, ambil IP dari peer atau proxy tepercaya yang terverifikasi. Pertahankan retry identik tanpa memesan ulang. Uji 429 dan akses admin tanpa token 401.
- [ ] Pertahankan indeks unik request_id dan nomor, transaksi counter per tanggal, dan pembatasan akses admin. Proyeksikan hanya kolom operasional pada daftar admin. Batasi ukuran halaman hingga 100, urutkan stabil. Uji dua permintaan bersamaan, retry identik, payload berbeda dengan UUID sama, harga server dan format nomor.
- [ ] Pertahankan GET /api/ tanpa akses MongoDB. GET /api/ready melakukan ping berbatas 2 detik dan memeriksa kesiapan indeks. Balas 200 atau 503 dengan boolean ready saja. Saat startup terganggu, ulangi inisialisasi indeks dengan jeda terbatas. Tolak penulisan sampai indeks siap. Batalkan pekerjaan latar saat shutdown. Catat jenis gangguan tanpa URI, isian atau token.
- [ ] Jalankan `python backend_test.py` sesudah perubahan. Simulasikan timeout ping dan kegagalan inisialisasi dengan mock lokal. Pastikan liveness tetap 200 dan readiness kembali 200 setelah pulih. Periksa bahwa Render tetap memakai /api/. Rekomendasikan pemantauan readiness terpisah tanpa mengaktifkan layanan eksternal.

## 2. Pencarian dan FAQ

**File:** buat `frontend/src/lib/search.mjs`, `frontend/src/lib/search.test.mjs` dan `frontend/src/components/ServiceSearch.jsx`. Ubah `frontend/src/components/ServicePicker.jsx`, `frontend/src/pages/HomePage.jsx`, `frontend/src/pages/ServicesPage.jsx` dan bila perlu `frontend/src/index.css`.

- [ ] Definisikan tes dengan node:test dan node:assert/strict. Jalankan `node --test frontend/src/lib/search.test.mjs` sebelum menulis fungsi. Pastikan ekspor baru belum tersedia.

~~~js
assert.equal(searchWorkshop('  MESIN brebet ', services, faq)[0].id, 'diagnosis')
assert.equal(searchWorkshop('check engine', services, faq)[0].id, 'diagnosis')
assert.deepEqual(searchWorkshop('   ', services, faq), [])
assert.deepEqual(searchWorkshop('xyz987', services, faq), [])
~~~

- [ ] Pindahkan daftar FAQ yang sudah ada ke fungsi bersama `getFaq(lang, t)`. Gunakan ID stabil. Cocokkan teks, sinonim gejala dan judul FAQ tanpa regex dari pengguna. Kembalikan hasil unik berbentuk `{kind,id,label}`. Uji jawaban FAQ kedua bahasa dan jalankan ulang tes sampai lulus.
- [ ] Pasang input berlabel sebelum hero dan di awal Layanan. Hasil jasa memfokuskan kartu yang sesuai, tanpa memilih diam-diam. Hasil FAQ membuka pertanyaan terkait. Sediakan Escape, tombol hapus, status pembaca layar dan tautan WA generik hanya untuk kueri tak kosong tanpa hasil.
- [ ] Jalankan `npm --prefix frontend run build`. Periksa konten prerender dan satu H1 di setiap halaman. Pastikan input bekerja tanpa mengirim kueri keluar.

## 3. Tiga langkah dan WhatsApp

**File:** ubah `frontend/src/pages/BookingPage.jsx`, `frontend/src/components/ServicePicker.jsx`, `frontend/src/lib/useWorkshopSubmit.js`. Buat `frontend/src/lib/booking.mjs` dan `frontend/src/lib/booking.test.mjs`.

- [ ] Tulis tes `slots(date, nowWib)` dan `bookingLink(phone, draft, receipt, lang)`. Jalankan `node --test frontend/src/lib/booking.test.mjs` dan periksa kegagalan fungsi baru.

~~~js
assert.deepEqual(slots('2027-01-03', '2027-01-01 08:00:00'), [])
assert.equal(slots('2027-01-02', '2027-01-01 08:00:00').includes('15:00'), false)
assert.equal(slots('2027-01-04', '2027-01-04 10:00:00').includes('10:00'), false)
const link = new URL(bookingLink(phone, draft, receipt, 'id'))
assert.equal(link.origin, 'https://wa.me')
assert.equal(link.pathname, '/' + phone)
assert.ok(link.searchParams.get('text').includes(receipt.nomor))
~~~

- [ ] Gunakan jam yang sudah ada, zona Asia/Jakarta dan validasi ulang sebelum mengirim. Bangun pesan dari nomor, antrean, jasa, harga dan total respons server serta data draf terkait. Uji karakter &, +, baris baru, harga null, ID/EN dan nomor tujuan kosong. Jalankan ulang tes. Jangan memasukkan nomor pribadi ke fixture.
- [ ] Pakai satu SelectionProvider. Muat GET /api/services sekali di sisi klien, gabungkan harga berdasarkan ID, pertahankan teks lokal dan tampilkan “Dikonfirmasi setelah pengecekan” bila harga belum diketahui. Hindari menampilkan total parsial. Jangan menimpa pilihan jika API lambat.
- [ ] Di BookingPage simpan langkah dan draft di induk. Tampilkan indikator langkah, satu aksi utama dan tombol Kembali. Langkah kedua memuat nama, HP, merek, model, tahun, plat, keluhan, tanggal dan jam. Fokuskan kesalahan pertama. Perubahan jadwal membatalkan jam yang tak valid. Ringkasan selalu memakai data terbaru.
- [ ] Pertahankan kunci klik ganda, peringatan 10 detik dan timeout 100 detik. Simpan hanya UUID percobaan tertunda di sessionStorage jika tersedia. Gunakan ulang saat retry. Setelah refresh jelaskan bahwa pengguna perlu mengisi ulang data yang sama. Saat timeout atau 503, jelaskan status belum pasti. Saat 409 arahkan ke pengecekan manual. Jangan buat UUID baru otomatis untuk transaksi yang belum jelas. Uji kontak agar penanganannya tetap terpisah.
- [ ] Setelah receipt valid, tampilkan nomor, rincian data yang akan diteruskan, Buka WhatsApp dan Salin pesan. Sediakan seleksi teks manual jika clipboard gagal. Saat API gagal, sediakan chat pengecekan tanpa nomor fiktif. Jangan membuka aplikasi otomatis. Verifikasi dengan `node --test frontend/src/lib/booking.test.mjs` dan build.

## 4. Foto di atas FAQ

**File:** `frontend/src/pages/ServicesPage.jsx`, aset baru yang disetujui di `frontend/public/workshop/4age.webp` dan `frontend/public/workshop/toyota-1600.webp`.

- [ ] Image 1 memiliki logo merah di kanan bawah. Tahan penggunaan sampai kepemilikan jelas. Jika milik pihak lain, lewati dan laporkan. Jangan memotong logo. Jika belum ada pengganti sah, pertahankan foto oli sementara.
- [ ] Gunakan lampiran asli Image 2. Potong hanya bingkai hitam dan UI HP. Simpan turunan WebP tanpa mengubah lampiran asli. Periksa seluruh mesin dan knalpot terlihat.
- [ ] Pindahkan blok foto sebelum FAQ dengan dimensi eksplisit, alt ID/EN dan lazy loading. Jangan timpa 09.webp atau 12.webp yang dipakai poster. Periksa screenshot 390 dan 1440 piksel, termasuk watermark bila diizinkan.

## 5. Verifikasi dan demo lokal

**File:** perluas `e2e/check.py`. Gunakan `frontend/src/lib/utils-app.js` untuk memeriksa resolusi URL API. Bukti disimpan di luar Git.

- [ ] Bangun dari PowerShell. Pastikan API lokal menggunakan database uji terpisah dengan nama baru dan CORS loopback. Jangan memakai kredensial dari env produksi. Jalankan preview dan API di terminal terpisah.

~~~powershell
$env:REACT_APP_BACKEND_URL = 'http://127.0.0.1:8011'
npm --prefix frontend run build
npm --prefix frontend run preview -- --host 127.0.0.1 --port 3011 --strictPort
~~~

~~~powershell
$env:MONGO_URL = 'mongodb://127.0.0.1:27111/?directConnection=true'
$env:DB_NAME = 'tomspeed_test_' + [guid]::NewGuid().ToString('N')
$env:CORS_ORIGINS = 'http://127.0.0.1:3011'
python -m uvicorn backend.server:app --host 127.0.0.1 --port 8011
~~~

- [ ] Jalankan `python e2e/check.py --port 3011` dengan intersepsi POST. Uji ID/EN pada HP dan desktop. Periksa lima halaman, pencarian, FAQ, foto, navigasi mundur, validasi, klik ganda, timeout, 409, 429, 503 dan salin pesan. Pastikan tautan bengkel benar tanpa membukanya. Cek kesalahan konsol dan lebar halaman.
- [ ] Untuk demo Orca atau DeskDive, pakai data sintetis [TEST] pada kolom teks bebas. Pastikan POST hanya menuju API lokal. Nomor pribadi dimasukkan sementara di browser lokal saat demo, tanpa perubahan kode, riwayat perintah atau tangkapan layar berisi nomor. Ganti tujuan tautan hanya di sesi demo. Validasi ulang tujuan sebelum membuka. Jika nomor belum tersedia atau sama dengan nomor bengkel, berhenti di ringkasan lokal.
- [ ] Berhenti saat teks WhatsApp terisi. Jangan tekan Send kecuali pengguna mengetik KIRIM. Jangan membuka nomor bengkel. Simpan bukti yang sudah disamarkan.
- [ ] Pakai superpowers:verification-before-completion. Jalankan ulang tes Node, backend, build dan Playwright. Periksa `git status -sb` dan `git diff --check 00eb879..HEAD`. Laporkan hasil aktual, bukti, batasan foto, sisa risiko dan data uji lokal yang masih tersimpan.
