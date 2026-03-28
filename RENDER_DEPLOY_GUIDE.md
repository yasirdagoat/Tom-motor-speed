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
git add .
git commit -m "Fix: deployment config untuk Render"
git push
```

---

## STEP 3: Deploy di Render (Via Blueprint)

### Opsi A: Deploy via Blueprint (Otomatis)
1. Buka https://render.com/deploy
2. Connect GitHub repo
3. Render akan baca `render.yaml` otomatis → create 2 service

### Opsi B: Manual Create

#### Backend:
1. Dashboard → **New +** → **Web Service**
2. Connect GitHub repo
3. Konfigurasi:

| Setting | Value |
|---------|-------|
| **Name** | `tomspeed-api` |
| **Region** | Singapore |
| **Root Directory** | `backend` |
| **Runtime** | Python |
| **Build Command** | `pip install -r requirements.txt --extra-index-url https://d33sy5i8bnduwe.cloudfront.net/simple/` |
| **Start Command** | `uvicorn server:app --host 0.0.0.0 --port $PORT` |
| **Instance Type** | Free |

4. **Environment Variables** (tambahkan di Render dashboard):

| Key | Value |
|-----|-------|
| `MONGO_URL` | `mongodb+srv://user:pass@cluster.mongodb.net/tomspeed_db` |
| `DB_NAME` | `tomspeed_db` |
| `CORS_ORIGINS` | `https://tomspeed-web.onrender.com` (isi setelah frontend deploy) |
| `STRIPE_API_KEY` | `sk_live_xxx` atau `sk_test_xxx` |
| `PYTHON_VERSION` | `3.11` |

5. Klik **Create Web Service**
6. Catat URL backend: `https://tomspeed-api.onrender.com`

#### Frontend:
1. Dashboard → **New +** → **Static Site**
2. Connect GitHub repo yang sama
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
| `REACT_APP_BACKEND_URL` | `https://tomspeed-api.onrender.com` |

5. Klik **Create Static Site**

---

## STEP 4: Seed Data Produk

Setelah backend berhasil deploy:
```bash
curl -X POST https://tomspeed-api.onrender.com/api/seed
```

---

## STEP 5: Update CORS Setelah Frontend Live

Setelah frontend deployed, update `CORS_ORIGINS` di backend environment:
```
https://tomspeed-web.onrender.com
```

---

## Troubleshooting

| Masalah | Penyebab | Solusi |
|---------|----------|--------|
| Backend build failed | emergentintegrations tidak terinstall | Pastikan Build Command pakai `--extra-index-url https://d33sy5i8bnduwe.cloudfront.net/simple/` |
| Backend 502/503 | MONGO_URL belum diset | Cek env vars di Render dashboard |
| Frontend blank page | Redirect rule belum ada | Sudah ada di render.yaml (routes rewrite) |
| CORS error | CORS_ORIGINS salah | Update dengan URL frontend yang benar |
| Stripe checkout gagal | STRIPE_API_KEY belum diset | Isi di Render env vars |
| Products kosong | Seed belum dijalankan | `curl -X POST https://tomspeed-api.onrender.com/api/seed` |
| MongoDB error | Network Access belum allow all | Di Atlas: Network Access → Add `0.0.0.0/0` |

---

## Catatan Free Tier Render

> **Backend free tier akan sleep setelah 15 menit tidak ada traffic.**
> Request pertama setelah sleep butuh ~30-60 detik untuk wake up.
> Upgrade ke $7/bulan untuk always-on.
