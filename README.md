# TomSpeed Levin Motor Sport

Website bengkel mobil di Bandung. Pengunjung dapat melihat 12 video bengkel, memilih layanan, mengajukan jadwal servis, menghubungi bengkel, mencari suku cadang, menyimpan favorit dan membayar lewat Stripe. Booking menunggu konfirmasi bengkel. Bahasa, favorit, dan keranjang tersimpan di browser.

## Menjalankan aplikasi lokal

Gunakan Node 24, Python 3.13 dan MongoDB dengan replica set untuk transaksi pembayaran. Gunakan basis data uji kosong. API mengisi katalog contoh pada startup pertama. Verifikasi harga, stok, testimoni dan informasi bengkel sebelum membuka penjualan.

1. Dari direktori utama, buat virtual environment Python dan aktifkan. Jalankan `python -m pip install -r backend/requirements.txt`.
2. Isi `backend/.env` sesuai contoh berikut. Sesuaikan URI dengan MongoDB lokal. Jangan gunakan kredensial produksi untuk pengujian.

```dotenv
MONGO_URL=mongodb://127.0.0.1:27111/?replicaSet=tom
DB_NAME=tom_qa
CORS_ORIGINS=http://127.0.0.1:3011
```

3. Jalankan `python -m uvicorn server:app --app-dir backend --host 127.0.0.1 --port 8011`.
4. Di terminal kedua buat `frontend/.env.local` berisi `REACT_APP_BACKEND_URL=http://127.0.0.1:8011`. Dari direktori `frontend` jalankan `npm ci`, `npm run build`, lalu `npm run preview`. Buka [website lokal](http://127.0.0.1:3011).

## Verifikasi

- Jalankan `npm audit` dari direktori frontend.
- Jalankan `python backend_test.py` dari direktori utama. Tes membuat dan menghapus database acak di MongoDB lokal pada port `TEST_MONGO_PORT` (default 27111). Uji pembayaran menggunakan simulasi Stripe.
- Pasang Chrome dan `python -m pip install playwright`. Dengan kedua server lokal berjalan tanpa kunci Stripe, jalankan `python e2e/check.py`. Tes menulis booking dan pesan ke database uji, memblokir jaringan luar, dan memeriksa alur desktop serta ponsel.
- Lihat [panduan Render](RENDER_DEPLOY_GUIDE.md) untuk konfigurasi produksi.
