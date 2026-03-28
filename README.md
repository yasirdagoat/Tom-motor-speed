# 🏎️ TomSpeed Levin Motor Sport

<div align="center">

![TomSpeed Banner](https://images.unsplash.com/photo-1773137149939-8ea2e16d8e02?w=1200&q=60)

**Website resmi bengkel mobil profesional di Bandung**

[![Deploy Status](https://img.shields.io/badge/deploy-render.com-46E3B7?style=flat-square&logo=render)](https://render.com)
[![Backend](https://img.shields.io/badge/backend-FastAPI-009688?style=flat-square&logo=fastapi)](https://fastapi.tiangolo.com)
[![Frontend](https://img.shields.io/badge/frontend-React%2019-61DAFB?style=flat-square&logo=react)](https://react.dev)
[![Database](https://img.shields.io/badge/database-MongoDB-47A248?style=flat-square&logo=mongodb)](https://mongodb.com)
[![Payment](https://img.shields.io/badge/payment-Stripe-635BFF?style=flat-square&logo=stripe)](https://stripe.com)

</div>

---

## 📋 Daftar Isi

- [Tentang Aplikasi](#-tentang-aplikasi)
- [Fitur](#-fitur)
- [Tech Stack](#-tech-stack)
- [Struktur Proyek](#-struktur-proyek)
- [Cara Menjalankan (Development)](#-cara-menjalankan-development)
- [Deploy ke Render](#-deploy-ke-render)
- [Environment Variables](#-environment-variables)
- [API Endpoints](#-api-endpoints)
- [Kontribusi](#-kontribusi)

---

## 🏁 Tentang Aplikasi

**TomSpeed Levin Motor Sport** adalah website bengkel mobil profesional yang melayani segala jenis perawatan dan perbaikan kendaraan di Bandung. Website ini memungkinkan pelanggan untuk:

- Melihat layanan yang tersedia
- Memesan suku cadang secara online dengan pembayaran Stripe
- Booking jadwal servis
- Menghubungi bengkel via WhatsApp / form kontak
- Menemukan lokasi bengkel via Google Maps

> 📍 **Lokasi:** Jl. Peta No.240, Suka Asih, Kec. Bojongloa Kaler, Kota Bandung, Jawa Barat 40233
> 📞 **Telepon:** 082126376545
> 💬 **WhatsApp:** +62 821 2637 6545
> 🕐 **Jam Buka:** Senin–Sabtu 08:00–17:00 WIB

---

## ✨ Fitur

### 🛒 E-Commerce Suku Cadang
- Katalog produk dengan filter kategori & search
- Keranjang belanja (cart)
- Checkout aman dengan **Stripe Payment**
- Konfirmasi pembayaran otomatis via webhook

### 📅 Booking Servis Online
- Form booking lengkap (nama, telepon, merek mobil, layanan, tanggal)
- Pilihan waktu servis
- Konfirmasi booking tersimpan di database

### 📱 Multi-Bahasa
- Bahasa Indonesia & English
- Toggle bahasa di navbar

### 🗺️ Halaman Lengkap
| Route | Halaman |
|-------|---------|
| `/` | Beranda (Hero, Services Preview, Testimonials, Map) |
| `/layanan` | Daftar Layanan Lengkap |
| `/spare-parts` | Katalog Suku Cadang |
| `/cart` | Keranjang Belanja |
| `/booking` | Form Booking Servis |
| `/kontak` | Halaman Kontak + Map |
| `/tentang` | Tentang Bengkel |

### 🔧 Layanan yang Tersedia
1. Servis Berkala
2. Tune Up & Mesin
3. Ganti Oli & Filter
4. Pemasangan GPS Tracker
5. Perbaikan AC Mobil
6. Diagnosa Komputer (ECU)
7. Kaki-Kaki & Suspensi
8. Penjualan Suku Cadang

---

## 🛠️ Tech Stack

### Backend
| Teknologi | Versi | Fungsi |
|-----------|-------|--------|
| Python | 3.11 | Runtime |
| FastAPI | 0.110.1 | Web Framework |
| Uvicorn | 0.25.0 | ASGI Server |
| Motor | 3.3.1 | MongoDB Async Driver |
| Pydantic | 2.12.5 | Data Validation |
| emergentintegrations | 0.1.0 | Stripe Payment SDK |

### Frontend
| Teknologi | Versi | Fungsi |
|-----------|-------|--------|
| React | 19.x | UI Library |
| React Router | 7.x | Client-side Routing |
| Tailwind CSS | 3.x | Styling |
| Framer Motion | 12.x | Animasi |
| Axios | 1.x | HTTP Client |
| CRACO | 7.x | Build Config |

### Database & Cloud
| Teknologi | Fungsi |
|-----------|--------|
| MongoDB Atlas | Database cloud (free tier) |
| Render.com | Hosting backend & frontend |
| Stripe | Payment gateway |

---

## 📁 Struktur Proyek

```
tomspeed/
├── backend/
│   ├── server.py          # FastAPI app, semua endpoints
│   ├── requirements.txt   # Python dependencies
│   └── .env               # Env vars (tidak di-commit)
│
├── frontend/
│   ├── src/
│   │   ├── pages/         # Halaman-halaman website
│   │   │   ├── HomePage.js
│   │   │   ├── ServicesPage.js
│   │   │   ├── SparePartsPage.js
│   │   │   ├── CartPage.js
│   │   │   ├── BookingPage.js
│   │   │   ├── ContactPage.js
│   │   │   └── AboutPage.js
│   │   ├── components/    # Komponen reusable
│   │   │   ├── Navbar.js
│   │   │   ├── Footer.js
│   │   │   └── WhatsAppFAB.js
│   │   ├── context/       # React Context
│   │   │   ├── CartContext.js
│   │   │   └── LanguageContext.js
│   │   └── App.js
│   ├── package.json
│   ├── .npmrc             # npm config (legacy-peer-deps)
│   └── tailwind.config.js
│
├── render.yaml            # Render Blueprint config
├── RENDER_DEPLOY_GUIDE.md # Panduan deploy lengkap
└── README.md
```

---

## 🚀 Cara Menjalankan (Development)

### Prerequisites
- Python 3.11+
- Node.js 20+
- MongoDB (lokal atau Atlas)

### 1. Clone Repo
```bash
git clone https://github.com/yasirdagoat/Tom-motor-speed.git
cd Tom-motor-speed
```

### 2. Setup Backend
```bash
cd backend

# Buat virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt --extra-index-url https://d33sy5i8bnduwe.cloudfront.net/simple/

# Buat file .env
cp .env.example .env
# Edit .env dengan nilai yang sesuai

# Jalankan server
uvicorn server:app --host 0.0.0.0 --port 8001 --reload
```

### 3. Setup Frontend
```bash
cd frontend

# Install dependencies
npm install --legacy-peer-deps

# Buat file .env
echo "REACT_APP_BACKEND_URL=http://localhost:8001" > .env

# Jalankan dev server
npm start
```

### 4. Seed Data Produk
```bash
curl -X POST http://localhost:8001/api/seed
```

---

## ☁️ Deploy ke Render

Lihat panduan lengkap di **[RENDER_DEPLOY_GUIDE.md](./RENDER_DEPLOY_GUIDE.md)**

**Singkatnya:**
1. Setup MongoDB Atlas (gratis)
2. Push repo ke GitHub
3. Connect repo di Render → auto baca `render.yaml`
4. Set environment variables di dashboard Render
5. Deploy!

---

## 🔑 Environment Variables

### Backend
| Variable | Wajib | Keterangan |
|----------|-------|------------|
| `MONGO_URL` | ✅ | MongoDB connection string |
| `DB_NAME` | ✅ | Nama database (default: `tomspeed_db`) |
| `CORS_ORIGINS` | ✅ | URL frontend yang diizinkan |
| `STRIPE_API_KEY` | ✅ | API key Stripe (test/live) |

### Frontend
| Variable | Wajib | Keterangan |
|----------|-------|------------|
| `REACT_APP_BACKEND_URL` | ✅ | URL backend API |

---

## 📡 API Endpoints

Base URL: `https://tomspeed-api.onrender.com`

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| `GET` | `/api/` | Health check |
| `GET` | `/api/products` | Daftar produk (filter: `kategori`, `search`) |
| `GET` | `/api/products/{id}` | Detail produk |
| `GET` | `/api/categories` | Daftar kategori |
| `POST` | `/api/checkout` | Buat sesi Stripe checkout |
| `GET` | `/api/checkout/status/{session_id}` | Status pembayaran |
| `POST` | `/api/webhook/stripe` | Stripe webhook handler |
| `POST` | `/api/bookings` | Buat booking servis |
| `GET` | `/api/bookings` | Daftar semua booking |
| `POST` | `/api/contact` | Kirim pesan kontak |
| `POST` | `/api/seed` | Isi data produk awal |

---

## 🤝 Kontribusi

1. Fork repo ini
2. Buat branch baru: `git checkout -b feature/nama-fitur`
3. Commit perubahan: `git commit -m 'feat: tambah fitur X'`
4. Push: `git push origin feature/nama-fitur`
5. Buat Pull Request

---

## 📄 Lisensi

© 2025 TomSpeed Levin Motor Sport. All rights reserved.
