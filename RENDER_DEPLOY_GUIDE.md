# Deploy TomSpeed di Render

`render.yaml` mendefinisikan dua layanan. Cocokkan dengan konfigurasi aktual di dashboard, terutama bila layanan dibuat manual.

| Layanan | Direktori | Konfigurasi |
| --- | --- | --- |
| tomspeed-api | backend | Python 3.13, pip install -r requirements.txt, uvicorn server:app --host 0.0.0.0 --port $PORT |
| tomspeed-web | frontend | Node 24, npm ci && npm run build, direktori publik build |

## Langkah konfigurasi

1. Hubungkan repo dan pilih branch yang akan dirilis. Simpan rahasia di pengaturan environment API.
2. Isi `MONGO_URL` dengan URI replica set MongoDB, `DB_NAME` dengan nama database, dan `CORS_ORIGINS` dengan origin HTTPS frontend. Pisahkan beberapa origin dengan koma. Batasi akses MongoDB ke jaringan backend.
3. Isi `BOOKING_ADMIN_TOKEN` dengan nilai acak rahasia untuk membaca GET /api/bookings menggunakan Authorization Bearer. Tanpa token, API menolak pembacaan. Formulir booking dan kontak menyimpan data di MongoDB. Tetapkan akses staf dan jadwal penghapusan data pelanggan.
4. Untuk pembayaran, isi `STRIPE_API_KEY` dan `STRIPE_WEBHOOK_SECRET` dari mode Stripe yang sama. Daftarkan URL backend dengan path `/api/webhook/stripe` untuk `checkout.session.completed` dan `checkout.session.async_payment_succeeded`. Mulai di mode uji. Jika kunci API kosong, checkout mengembalikan 503.
5. Isi `REACT_APP_BACKEND_URL` di frontend dengan origin HTTPS backend tanpa akhiran /api atau garis miring. Build ulang setelah perubahan. Semua variabel REACT_APP_ dapat dibaca pengunjung.
6. Pastikan GET /api/ dan /api/products berhasil, /booking bisa dimuat langsung, formulir tersimpan, dan daftar booking tanpa token menghasilkan 401. Pastikan build menggunakan aturan rewrite serta header di render.yaml.

## Perhatian operasional

Pembayaran menggunakan transaksi MongoDB. Stok diperiksa saat checkout lalu dikurangi setelah pembayaran. Dua pelanggan bisa membayar untuk stok terakhir. Pantau webhook gagal dan respons 409, cocokkan dengan pesanan di MongoDB dan selesaikan konflik sebelum pengiriman. Uji pembayaran, pembatalan, webhook dan stok di mode uji sebelum mengaktifkan pembayaran riil.
