# 📄 Product Requirements Document (PRD)
# TomSpeed Levin Motor Sport — Website & Platform Digital

**Versi:** 1.0 (MVP)
**Tanggal:** Maret 2026
**Status:** MVP Live — Fase Scaling Belum Dimulai
**Owner:** TomSpeed Levin Motor Sport, Bandung

---

## 🗺️ Ringkasan Eksekutif

TomSpeed Levin Motor Sport adalah bengkel mobil profesional di Bandung yang ingin membangun **kehadiran digital penuh** — mulai dari website informasi, sistem booking online, e-commerce suku cadang, hingga platform manajemen bengkel yang terintegrasi.

Dokumen ini menjabarkan:
- Kondisi MVP yang sudah jalan saat ini
- Roadmap fitur scaling ke depan
- Arsitektur teknis yang dibutuhkan
- Prioritas pengembangan per fase

---

## 📊 Status Saat Ini (MVP — Fase 0)

### ✅ Sudah Live
| Fitur | Status | Catatan |
|-------|--------|---------|
| Website profil bengkel | ✅ Live | Multi-bahasa ID/EN |
| Halaman layanan | ✅ Live | 8 jenis layanan |
| Katalog suku cadang | ✅ Live | 8 produk seed, filter kategori |
| Keranjang belanja | ✅ Live | Cart context, quantity |
| Checkout Stripe | ✅ Live | IDR, webhook handler |
| Booking servis online | ✅ Live | Form lengkap, simpan ke DB |
| Halaman kontak + form | ✅ Live | Simpan ke MongoDB |
| Google Maps embed | ✅ Live | Lokasi Jl. Peta No.240 Bandung |
| WhatsApp FAB | ✅ Live | Direct to +62 821 2637 6545 |
| Hosting Render.com | ✅ Live | Free tier |
| Database MongoDB Atlas | ✅ Live | Free tier |

### ⚠️ Keterbatasan MVP
- Tidak ada panel admin/dashboard untuk pemilik bengkel
- Booking tidak terintegrasi dengan kalender/notifikasi
- Tidak ada sistem autentikasi user
- Manajemen produk hanya via API/seed script
- Tidak ada tracking order
- Tidak ada loyalty program / repeat customer tracking
- Laporan penjualan tidak tersedia
- Tidak ada sistem notifikasi (email/WhatsApp otomatis)

---

## 👥 Target Pengguna

### 1. Pelanggan (End User)
- Pemilik mobil di Bandung dan sekitarnya
- Usia 25–55 tahun
- Ingin kemudahan booking tanpa telepon
- Ingin beli suku cadang online tanpa perlu datang

### 2. Pemilik Bengkel (Admin)
- Memantau booking yang masuk
- Mengelola stok produk
- Melihat laporan pendapatan
- Mengkonfirmasi/menolak booking

### 3. Teknisi (Operator)
- Melihat jadwal servis hari ini
- Update status pengerjaan
- Akses riwayat servis kendaraan pelanggan

---

## 🎯 Tujuan Bisnis Per Fase

### Fase 1 (MVP — Sekarang)
> **Tujuan:** Hadir online, terima booking & order

- ✅ Website bisa diakses 24/7
- ✅ Pelanggan bisa booking tanpa telepon
- ✅ Pelanggan bisa beli suku cadang online
- ✅ Informasi bengkel mudah ditemukan

### Fase 2 (Q3 2026) — Admin Panel
> **Tujuan:** Pemilik bengkel bisa kelola bisnis dari HP

- Panel admin web untuk manajemen booking
- Notifikasi WhatsApp/email otomatis ke pelanggan
- Manajemen produk (tambah/edit/hapus)
- Laporan harian/mingguan

### Fase 3 (Q4 2026) — Customer Experience
> **Tujuan:** Loyalitas pelanggan, repeat order

- Akun pelanggan (daftar/login)
- Riwayat servis & pesanan
- Program poin loyalitas
- Review & rating layanan

### Fase 4 (Q1 2027) — Operasional Digital
> **Tujuan:** Efisiensi internal bengkel

- Manajemen teknisi & jadwal
- Work order digital
- Inventory management real-time
- Invoice & struk digital

### Fase 5 (2027+) — Platform Multi-Cabang
> **Tujuan:** Ekspansi & skalabilitas

- Multi-lokasi / franchise support
- Mobile app (Android & iOS)
- CRM terintegrasi
- Marketing automation

---

## 🛠️ Spesifikasi Teknis Per Fase

---

### FASE 2: Admin Panel & Notifikasi

#### 2.1 Sistem Autentikasi Admin
```
Fitur:
- Login admin dengan email + password (bcrypt hash)
- JWT token authentication
- Role: super_admin, admin, teknisi
- Session management

Tech:
- Backend: FastAPI + python-jose (JWT) + passlib (bcrypt)
- Frontend: React Context + Protected Routes
```

#### 2.2 Dashboard Admin
```
Halaman:
- /admin/dashboard   → Ringkasan hari ini (booking, order, revenue)
- /admin/bookings    → List booking + status (pending/confirmed/done/cancel)
- /admin/orders      → List order Stripe + status pembayaran
- /admin/products    → CRUD produk suku cadang
- /admin/contacts    → Pesan masuk dari form kontak

Komponen UI yang dibutuhkan:
- Stats cards (booking hari ini, revenue, stok rendah)
- Table dengan filter, sort, pagination
- Form tambah/edit produk dengan upload gambar
- Badge status (pending = kuning, confirmed = biru, done = hijau)
```

#### 2.3 Notifikasi Otomatis
```
Trigger:
- Booking baru → WhatsApp ke pemilik bengkel
- Booking dikonfirmasi → WhatsApp ke pelanggan
- Order dibayar → WhatsApp konfirmasi ke pelanggan
- H-1 servis → Reminder ke pelanggan

Provider:
- WhatsApp: Twilio / Fonnte / WaBlas API
- Email: SendGrid / Resend
- In-app: Sonner toast (sudah ada)

Backend endpoint baru:
- POST /api/admin/bookings/{id}/confirm
- POST /api/admin/bookings/{id}/done
- POST /api/admin/bookings/{id}/cancel
```

#### 2.4 Manajemen Produk (Admin)
```
Fitur:
- Upload gambar produk (ke Cloudinary / S3)
- Tambah/edit/hapus produk
- Set stok alert (misal: warning kalau stok < 5)
- Bulk import via CSV

API baru:
- POST   /api/admin/products
- PUT    /api/admin/products/{id}
- DELETE /api/admin/products/{id}
- POST   /api/admin/products/bulk-import
```

---

### FASE 3: Akun Pelanggan & Loyalitas

#### 3.1 Registrasi & Login Pelanggan
```
Fitur:
- Daftar dengan email/no HP
- Login dengan OTP WhatsApp (passwordless)
- Profile: nama, foto, daftar kendaraan

API baru:
- POST /api/auth/register
- POST /api/auth/request-otp
- POST /api/auth/verify-otp
- GET  /api/auth/me
- PUT  /api/auth/profile

MongoDB collections baru:
- users: {id, nama, email, telepon, kendaraan[], poin}
```

#### 3.2 Riwayat & Tracking
```
Fitur:
- Riwayat servis per kendaraan
- Status booking real-time
- Riwayat pembelian suku cadang
- Tracking order (dipesan → diproses → selesai)

Frontend:
- Dashboard pelanggan (/profil)
- Halaman riwayat (/riwayat-servis)
- Detail order (/order/{id})
```

#### 3.3 Program Loyalitas
```
Mekanisme:
- Setiap Rp 10.000 transaksi = 1 poin
- Servis berkala = bonus 50 poin
- Poin bisa ditukar diskon (100 poin = Rp 5.000 off)
- Badge level: Bronze → Silver → Gold → Platinum

MongoDB:
- Tambah field poin di collection users
- Collection point_transactions: {user_id, amount, type, desc, created_at}
```

#### 3.4 Review & Rating
```
Fitur:
- Rating bintang 1–5 untuk setiap servis selesai
- Ulasan teks (opsional)
- Tampil di homepage dan halaman layanan
- Moderasi oleh admin sebelum publish

API:
- POST /api/reviews
- GET  /api/reviews?service={name}
- PUT  /api/admin/reviews/{id}/approve
```

---

### FASE 4: Operasional Digital

#### 4.1 Work Order System
```
Alur:
Booking masuk → Assign ke teknisi → Buat work order →
Update progress → Selesai → Invoice → Review

Work order fields:
- id, booking_id, teknisi_id
- checklist item (ganti oli ✓, filter ✓, dll)
- catatan teknisi
- spare parts yang dipakai (potong stok otomatis)
- foto sebelum/sesudah (upload)
- estimasi selesai
- status: assigned | in_progress | done | invoiced
```

#### 4.2 Inventory Management Real-time
```
Fitur:
- Stok dikurangi otomatis saat work order selesai
- Alert stok rendah (push notif ke admin)
- Riwayat mutasi stok
- Restock reminder
- Supplier management (nama, kontak, harga beli)

MongoDB collections:
- inventory_movements: {product_id, type: in/out, qty, reason, ref_id}
- suppliers: {id, nama, telepon, produk_supplied[]}
```

#### 4.3 Invoice & Struk Digital
```
Fitur:
- Generate PDF invoice otomatis setelah servis
- Kirim via WhatsApp/email ke pelanggan
- Riwayat invoice per pelanggan
- Total revenue per bulan/tahun

Tech:
- PDF: reportlab (Python) atau html-pdf (Node)
- Kirim: WhatsApp API / email
```

#### 4.4 Laporan & Analytics
```
Dashboard laporan:
- Revenue harian/mingguan/bulanan (chart)
- Top produk terlaris
- Layanan paling diminati
- Peak hours booking
- Customer retention rate

Tech:
- Chart: Recharts (sudah ada di frontend)
- Data: MongoDB aggregation pipeline
- Export: CSV download
```

---

### FASE 5: Platform & Mobile

#### 5.1 Mobile App
```
Platform: React Native (code reuse dari web)
atau Flutter (performa lebih baik)

Fitur prioritas mobile:
- Notifikasi push (booking reminder, promo)
- Scan QR kendaraan (untuk cek riwayat servis)
- Real-time tracking progress servis
- Chat dengan bengkel
```

#### 5.2 Multi-Cabang Support
```
Arsitektur:
- Tenant-based: setiap cabang punya data terpisah
- Atau: shared DB dengan field branch_id

Fitur:
- Pilih cabang terdekat (berdasarkan GPS)
- Inventory per cabang
- Laporan konsolidasi semua cabang
- Transfer stok antar cabang
```

#### 5.3 Marketing Automation
```
Fitur:
- Blast WhatsApp promo ke pelanggan (filter berdasarkan history)
- Email newsletter
- Reminder servis berkala otomatis (setiap 3/6 bulan)
- Birthday promo
- Referral program
```

---

## 🗄️ Rancangan Database (Lengkap)

### Collections yang Sudah Ada (MVP)
```javascript
products: {
  id: UUID,
  nama: String,
  harga: Float,
  stok: Int,
  kategori: String,
  gambar: String (URL),
  deskripsi: String,
  created_at: ISODate
}

bookings: {
  id: UUID,
  nama: String,
  telepon: String,
  email: String,
  merek_mobil: String,
  tipe_mobil: String,
  plat_nomor: String,
  layanan: String,
  tanggal: String,
  waktu: String,
  catatan: String,
  status: "pending" | "confirmed" | "done" | "cancelled",
  created_at: ISODate
}

orders: {
  id: UUID,
  items: [{product_id, nama, harga, quantity}],
  total: Float,
  session_id: String (Stripe),
  status: "pending" | "paid" | "cancelled",
  created_at: ISODate
}

payment_transactions: {
  id: UUID,
  session_id: String,
  order_id: UUID,
  amount: Float,
  currency: "idr",
  payment_status: "pending" | "paid" | "failed",
  created_at: ISODate
}

contacts: {
  id: UUID,
  nama: String,
  email: String,
  telepon: String,
  pesan: String,
  created_at: ISODate
}
```

### Collections Fase 2+
```javascript
// Fase 2
admins: {
  id: UUID,
  email: String,
  password_hash: String,
  nama: String,
  role: "super_admin" | "admin" | "teknisi",
  created_at: ISODate
}

// Fase 3
users: {
  id: UUID,
  nama: String,
  email: String,
  telepon: String,
  kendaraan: [{merek, tipe, plat, tahun}],
  poin: Int,
  level: "bronze" | "silver" | "gold" | "platinum",
  created_at: ISODate
}

reviews: {
  id: UUID,
  user_id: UUID,
  booking_id: UUID,
  layanan: String,
  rating: Int (1-5),
  ulasan: String,
  status: "pending" | "approved",
  created_at: ISODate
}

// Fase 4
work_orders: {
  id: UUID,
  booking_id: UUID,
  teknisi_id: UUID,
  checklist: [{item: String, done: Boolean}],
  spare_parts_used: [{product_id, qty, harga}],
  catatan_teknisi: String,
  foto: [String (URL)],
  status: "assigned" | "in_progress" | "done" | "invoiced",
  started_at: ISODate,
  finished_at: ISODate
}

invoices: {
  id: UUID,
  work_order_id: UUID,
  user_id: UUID,
  items: [{nama, qty, harga}],
  subtotal: Float,
  diskon: Float,
  total: Float,
  pdf_url: String,
  created_at: ISODate
}

inventory_movements: {
  id: UUID,
  product_id: UUID,
  type: "in" | "out",
  qty: Int,
  reason: String,
  ref_id: UUID,
  created_at: ISODate
}
```

---

## 🏗️ Arsitektur Target (Fase 4+)

```
                         ┌─────────────────────────────┐
                         │      CDN / Load Balancer     │
                         └──────────────┬──────────────┘
                                        │
               ┌────────────────────────┼────────────────────────┐
               │                        │                        │
        ┌──────▼──────┐         ┌───────▼──────┐        ┌───────▼──────┐
        │  Web Frontend│        │ Mobile App   │        │ Admin Panel  │
        │  (React)     │        │(React Native)│        │  (React)     │
        └──────┬───────┘        └───────┬──────┘        └───────┬──────┘
               │                        │                        │
               └────────────────────────┼────────────────────────┘
                                        │ HTTPS / REST API
                                ┌───────▼──────┐
                                │  API Gateway │
                                │  (Nginx/Kong)│
                                └───────┬──────┘
                                        │
              ┌─────────────────────────┼─────────────────────────┐
              │                         │                         │
       ┌──────▼──────┐          ┌───────▼──────┐         ┌───────▼──────┐
       │  Auth Service│         │ Product/Order│         │  Booking     │
       │  (FastAPI)   │         │  Service     │         │  Service     │
       │              │         │  (FastAPI)   │         │  (FastAPI)   │
       └──────┬───────┘         └───────┬──────┘         └───────┬──────┘
              │                         │                         │
              └─────────────────────────┼─────────────────────────┘
                                        │
                         ┌──────────────┼──────────────┐
                         │              │              │
                  ┌──────▼───┐   ┌──────▼───┐  ┌──────▼───┐
                  │ MongoDB  │   │  Redis   │  │  S3/     │
                  │  Atlas   │   │  Cache   │  │Cloudinary│
                  │(Database)│   │(Session) │  │(Storage) │
                  └──────────┘   └──────────┘  └──────────┘
                                        │
                         ┌──────────────┼──────────────┐
                         │                             │
                  ┌──────▼───┐                  ┌──────▼───┐
                  │  Stripe  │                  │ WhatsApp │
                  │ Payment  │                  │   API    │
                  └──────────┘                  └──────────┘
```

---

## 📈 KPI & Metrik Sukses

### Fase 1 (MVP)
- [ ] Website dapat diakses & load < 3 detik
- [ ] Minimal 1 booking online per minggu
- [ ] 0 error kritis di production

### Fase 2 (Admin Panel)
- [ ] Admin bisa approve booking dalam 1 jam
- [ ] Notifikasi WhatsApp dikirim dalam < 1 menit
- [ ] Tidak ada booking yang "hilang" (missed)

### Fase 3 (Customer)
- [ ] 20% pelanggan daftar akun
- [ ] Rating rata-rata ≥ 4.5/5.0
- [ ] Repeat customer rate > 30%

### Fase 4 (Operasional)
- [ ] Waktu buka work order < 5 menit
- [ ] Kesalahan stok = 0 (selisih fisik vs digital)
- [ ] Invoice dikirim < 1 jam setelah servis selesai

### Fase 5 (Platform)
- [ ] Mobile app install > 500
- [ ] Revenue digital > 30% total revenue bengkel
- [ ] NPS score > 60

---

## 🔒 Keamanan

### Sudah Diimplementasi
- CORS protection (whitelist domain)
- Server-side price validation (harga tidak bisa dimanipulasi di frontend)
- Environment variables untuk semua credentials

### Perlu Diimplementasi (Fase 2+)
- [ ] Rate limiting (max request per IP)
- [ ] Input sanitization & validation ketat
- [ ] JWT expiry + refresh token
- [ ] Admin action audit log
- [ ] HTTPS only (sudah via Render)
- [ ] Webhook signature verification (Stripe)

---

## 💰 Estimasi Biaya Infrastruktur

### Sekarang (MVP - Free)
| Service | Plan | Biaya |
|---------|------|-------|
| Render Backend | Free (sleep after 15min) | Rp 0 |
| Render Frontend | Free | Rp 0 |
| MongoDB Atlas | Free (512MB) | Rp 0 |
| **Total** | | **Rp 0/bulan** |

### Fase 2 (Always-on)
| Service | Plan | Biaya |
|---------|------|-------|
| Render Backend | Starter ($7/bln) | ~Rp 115.000 |
| Render Frontend | Free | Rp 0 |
| MongoDB Atlas | Shared ($0-9/bln) | ~Rp 0–150.000 |
| WhatsApp API | ~$0.05/pesan | ~Rp 50.000 |
| **Total** | | **~Rp 165.000–315.000/bulan** |

### Fase 4+ (Production)
| Service | Plan | Biaya |
|---------|------|-------|
| Render/Railway Backend | Standard | ~Rp 300.000 |
| MongoDB Atlas | Dedicated | ~Rp 500.000 |
| Cloudinary | Free-Paid | Rp 0–200.000 |
| WhatsApp Business API | Per message | ~Rp 100.000 |
| **Total** | | **~Rp 1.000.000–1.500.000/bulan** |

---

## 🗓️ Timeline Pengembangan (Estimasi)

```
2026
├── Q1 (Jan–Mar)  ✅ MVP LIVE
│   └── Website, booking, e-commerce, Stripe payment
│
├── Q2 (Apr–Jun)  🎯 FASE 2 — Admin Panel
│   ├── Apr: Auth admin + dashboard dasar
│   ├── Mei: Manajemen booking + notifikasi WA
│   └── Jun: Manajemen produk + laporan dasar
│
├── Q3 (Jul–Sep)  🔮 FASE 3 — Customer Account
│   ├── Jul: Register/login pelanggan
│   ├── Agu: Riwayat servis + tracking
│   └── Sep: Poin loyalitas + review
│
└── Q4 (Okt–Des) 🔮 FASE 4 — Operasional
    ├── Okt: Work order + assign teknisi
    ├── Nov: Invoice digital + inventory
    └── Des: Laporan lengkap + analytics

2027
└── Q1–Q2: FASE 5 — Mobile App & Multi-cabang
```

---

## 📞 Kontak & Informasi Bisnis

```
Nama Usaha : BENGKEL MOBIL TOMSPEED LEVIN MOTOR SPORT
Alamat     : Jl. Peta No.240, Suka Asih, Kec. Bojongloa Kaler,
             Kota Bandung, Jawa Barat 40233
Telepon    : 082126376545
WhatsApp   : +62 821 2637 6545
Jam Buka   : Senin–Sabtu, 08:00–17:00 WIB
             Minggu: TUTUP
```

---

*Dokumen ini adalah living document — akan diperbarui seiring perkembangan produk.*
*Last updated: Maret 2026*
