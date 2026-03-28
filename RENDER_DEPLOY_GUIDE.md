# TomSpeed Levin Motor Sport - Render.com Deployment Guide

## Arsitektur Deployment di Render

```
[Frontend - Static Site]  →  [Backend - Web Service]  →  [MongoDB Atlas]
   (React build)               (FastAPI + Uvicorn)        (Cloud Database)
```

Render.com mendukung full-stack deployment. Kita deploy 2 service:
1. **Backend** = Web Service (Python/FastAPI)
2. **Frontend** = Static Site (React build)
3. **Database** = MongoDB Atlas (free tier, external)

---

## STEP 1: Setup MongoDB Atlas (Database Cloud - GRATIS)

1. Buka https://www.mongodb.com/atlas dan buat akun
2. Create Cluster → **Shared (FREE)**
3. Pilih region: **Singapore (Southeast Asia)**
4. Cluster name: `tomspeed-cluster`
5. Setelah cluster siap:
   - Klik **"Connect"** → **"Connect your application"**
   - Copy connection string: `mongodb+srv://<username>:<password>@tomspeed-cluster.xxxxx.mongodb.net/tomspeed_db`
   - Ganti `<username>` dan `<password>` dengan credentials Anda
6. Di **Network Access** → Add IP: `0.0.0.0/0` (allow all, untuk Render)
7. Di **Database Access** → Create user dengan password

**Simpan connection string ini, akan dipakai di Render.**

---

## STEP 2: Push ke GitHub

```bash
# Di folder project /app
git init
git add .
git commit -m "Initial commit - TomSpeed MVP"

# Buat repo baru di GitHub: tomspeed-website
git remote add origin https://github.com/USERNAME/tomspeed-website.git
git branch -M main
git push -u origin main
```

---

## STEP 3: Deploy Backend di Render

1. Buka https://render.com → Dashboard → **New +** → **Web Service**
2. Connect GitHub repo `tomspeed-website`
3. Konfigurasi:

| Setting | Value |
|---------|-------|
| **Name** | `tomspeed-api` |
| **Region** | Singapore (Southeast Asia) |
| **Root Directory** | `backend` |
| **Runtime** | Python |
| **Build Command** | `pip install -r requirements.txt` |
| **Start Command** | `uvicorn server:app --host 0.0.0.0 --port $PORT` |
| **Instance Type** | Free |

4. **Environment Variables** (tambahkan di Render dashboard):

| Key | Value |
|-----|-------|
| `MONGO_URL` | `mongodb+srv://user:pass@cluster.mongodb.net/tomspeed_db` (dari MongoDB Atlas) |
| `DB_NAME` | `tomspeed_db` |
| `CORS_ORIGINS` | `https://tomspeed.onrender.com,https://tomspeed-web.onrender.com` |
| `STRIPE_API_KEY` | `sk_live_xxx` atau `sk_test_xxx` (dari Stripe Dashboard) |
| `PYTHON_VERSION` | `3.11.0` |

5. Klik **Create Web Service**
6. Tunggu deploy selesai, catat URL backend: `https://tomspeed-api.onrender.com`

---

## STEP 4: Deploy Frontend di Render

1. Dashboard → **New +** → **Static Site**
2. Connect GitHub repo yang sama `tomspeed-website`
3. Konfigurasi:

| Setting | Value |
|---------|-------|
| **Name** | `tomspeed-web` |
| **Root Directory** | `frontend` |
| **Build Command** | `yarn install && yarn build` |
| **Publish Directory** | `build` |

4. **Environment Variables**:

| Key | Value |
|-----|-------|
| `REACT_APP_BACKEND_URL` | `https://tomspeed-api.onrender.com` (URL backend dari Step 3) |

5. Klik **Create Static Site**

---

## STEP 5: Konfigurasi Tambahan

### Redirect Rules (untuk React Router)
Di Render Static Site settings, tambahkan redirect rule:
- **Source**: `/*`
- **Destination**: `/index.html`
- **Action**: `Rewrite`

Ini penting agar routing React (seperti `/layanan`, `/spare-parts`) berfungsi.

### Update CORS di Backend
Setelah frontend deployed, update `CORS_ORIGINS` di backend environment:
```
https://tomspeed-web.onrender.com
```

### Stripe Webhook (Opsional)
1. Buka Stripe Dashboard → Developers → Webhooks
2. Add endpoint: `https://tomspeed-api.onrender.com/api/webhook/stripe`
3. Event: `checkout.session.completed`

---

## STEP 6: Seed Data Produk

Setelah backend berjalan, jalankan seed:
```bash
curl -X POST https://tomspeed-api.onrender.com/api/seed
```

---

## STEP 7: Custom Domain (Opsional)

1. Di Render Dashboard → Static Site → Settings → Custom Domains
2. Tambahkan domain: `www.tomspeed.com`
3. Update DNS di registrar domain:
   - CNAME: `www` → `tomspeed-web.onrender.com`
4. Update `REACT_APP_BACKEND_URL` jika perlu
5. Update `CORS_ORIGINS` di backend

---

## Estimasi Biaya (Render Free Tier)

| Service | Plan | Biaya |
|---------|------|-------|
| Backend (Web Service) | Free | $0/bulan |
| Frontend (Static Site) | Free | $0/bulan |
| MongoDB Atlas (Shared) | Free | $0/bulan |
| **Total** | | **$0/bulan** |

> **Catatan Free Tier Render**: Backend free tier akan sleep setelah 15 menit tidak ada traffic. Request pertama setelah sleep butuh ~30 detik untuk wake up. Upgrade ke $7/bulan untuk always-on.

---

## Troubleshooting

| Masalah | Solusi |
|---------|--------|
| Backend 502/503 | Cek logs di Render Dashboard, pastikan `MONGO_URL` benar |
| Frontend blank page | Pastikan redirect rule `/*` → `/index.html` sudah ditambah |
| CORS error | Update `CORS_ORIGINS` di backend env dengan URL frontend |
| Stripe checkout gagal | Pastikan `STRIPE_API_KEY` sudah diset di Render env |
| Products kosong | Jalankan seed: `curl -X POST https://xxx/api/seed` |
| MongoDB connection error | Cek Network Access di Atlas (allow `0.0.0.0/0`) |
