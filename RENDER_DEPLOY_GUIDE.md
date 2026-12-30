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
4. Isi REACT_APP_BACKEND_URL di frontend dengan origin HTTPS API tanpa akhiran /api. Jangan masukkan rahasia ke frontend.
5. Pastikan GET /api/ dan /api/services berhasil dan GET /api/bookings tanpa token ditolak. Cocokkan redirect dan header dengan render.yaml. Web lama dapat memuat pengalihan HTML jika aturan dashboard belum disinkronkan.

## Antrean

MongoDB harus mendukung transaksi. API membuat indeks unik pada nomor dan request_id serta indeks TTL untuk pembatasan pengiriman. Setiap transaksi memperbarui penghitung per tanggal servis dan menyimpan booking bersama rincian jasa. Jam memakai WIB. Permintaan ulang dari ringkasan yang sama memakai request_id yang sama.

Harga kosong disimpan sebagai null. Jika bengkel menetapkan harga, sinkronkan SERVICES di backend/server.py dan estimasi frontend/src/components/ServicePicker.jsx sebelum rilis. Server menghitung ulang estimasi dari daftar jasa.
