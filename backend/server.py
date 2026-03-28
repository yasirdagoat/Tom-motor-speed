from fastapi import FastAPI, APIRouter, HTTPException, Request
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict
import uuid
from datetime import datetime, timezone
from emergentintegrations.payments.stripe.checkout import (
    StripeCheckout, CheckoutSessionResponse, CheckoutStatusResponse, CheckoutSessionRequest
)

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Stripe
stripe_api_key = os.environ.get('STRIPE_API_KEY')

app = FastAPI()
api_router = APIRouter(prefix="/api")

# --- Models ---
class Product(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    nama: str
    harga: float
    stok: int
    kategori: str
    gambar: str = ""
    deskripsi: str = ""
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class BookingCreate(BaseModel):
    nama: str
    telepon: str
    email: str = ""
    merek_mobil: str
    tipe_mobil: str = ""
    plat_nomor: str = ""
    layanan: str
    tanggal: str
    waktu: str = "08:00"
    catatan: str = ""

class Booking(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    nama: str
    telepon: str
    email: str = ""
    merek_mobil: str
    tipe_mobil: str = ""
    plat_nomor: str = ""
    layanan: str
    tanggal: str
    waktu: str = "08:00"
    catatan: str = ""
    status: str = "pending"
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class ContactCreate(BaseModel):
    nama: str
    email: str = ""
    telepon: str = ""
    pesan: str

class CheckoutRequest(BaseModel):
    product_ids: List[str]
    quantities: List[int]
    origin_url: str

class OrderItem(BaseModel):
    product_id: str
    nama: str
    harga: float
    quantity: int

# --- Seed Products ---
SEED_PRODUCTS = [
    {"nama": "Oli Mesin Pertamina Fastron 10W-40 (1L)", "harga": 85000.0, "stok": 50, "kategori": "Oli & Filter", "gambar": "https://images.unsplash.com/photo-1713019023680-e531ce0e01d3?w=400", "deskripsi": "Oli mesin berkualitas tinggi untuk performa optimal"},
    {"nama": "Filter Oli Universal", "harga": 35000.0, "stok": 100, "kategori": "Oli & Filter", "gambar": "https://images.pexels.com/photos/13972229/pexels-photo-13972229.jpeg?auto=compress&w=400", "deskripsi": "Filter oli universal cocok untuk berbagai merek mobil"},
    {"nama": "Aki Yuasa NS40ZL", "harga": 450000.0, "stok": 20, "kategori": "Aki", "gambar": "https://images.pexels.com/photos/36320021/pexels-photo-36320021.jpeg?auto=compress&w=400", "deskripsi": "Aki mobil tahan lama dan berkualitas"},
    {"nama": "Kampas Rem Depan (set)", "harga": 120000.0, "stok": 40, "kategori": "Rem", "gambar": "https://images.unsplash.com/photo-1713019023680-e531ce0e01d3?w=400", "deskripsi": "Kampas rem depan untuk keamanan berkendara"},
    {"nama": "Busi NGK CR8E", "harga": 25000.0, "stok": 200, "kategori": "Busi", "gambar": "https://images.pexels.com/photos/13972229/pexels-photo-13972229.jpeg?auto=compress&w=400", "deskripsi": "Busi performa tinggi untuk pembakaran optimal"},
    {"nama": "Filter Udara Universal", "harga": 75000.0, "stok": 60, "kategori": "Oli & Filter", "gambar": "https://images.pexels.com/photos/36320021/pexels-photo-36320021.jpeg?auto=compress&w=400", "deskripsi": "Filter udara untuk menjaga kebersihan mesin"},
    {"nama": "Lampu H4 12V 60/55W", "harga": 45000.0, "stok": 80, "kategori": "Lampu", "gambar": "https://images.unsplash.com/photo-1713019023680-e531ce0e01d3?w=400", "deskripsi": "Lampu mobil terang dan tahan lama"},
    {"nama": "GPS Tracker Concox GT06N", "harga": 650000.0, "stok": 15, "kategori": "Aksesoris", "gambar": "https://images.pexels.com/photos/13972229/pexels-photo-13972229.jpeg?auto=compress&w=400", "deskripsi": "GPS tracker untuk keamanan kendaraan Anda"},
]

@api_router.get("/")
async def root():
    return {"message": "TomSpeed Levin Motor Sport API"}

# --- Products ---
@api_router.get("/products")
async def get_products(kategori: Optional[str] = None, search: Optional[str] = None):
    query = {}
    if kategori and kategori != "all":
        query["kategori"] = kategori
    if search:
        query["nama"] = {"$regex": search, "$options": "i"}
    products = await db.products.find(query, {"_id": 0}).to_list(100)
    return products

@api_router.get("/products/{product_id}")
async def get_product(product_id: str):
    product = await db.products.find_one({"id": product_id}, {"_id": 0})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product

@api_router.get("/categories")
async def get_categories():
    categories = await db.products.distinct("kategori")
    return categories

# --- Stripe Checkout ---
@api_router.post("/checkout")
async def create_checkout(req: CheckoutRequest, http_request: Request):
    if len(req.product_ids) != len(req.quantities):
        raise HTTPException(400, "Product IDs and quantities must match")

    # Fetch products and calculate total from DB (server-side pricing)
    items = []
    total = 0.0
    for pid, qty in zip(req.product_ids, req.quantities):
        product = await db.products.find_one({"id": pid}, {"_id": 0})
        if not product:
            raise HTTPException(404, f"Product {pid} not found")
        if product["stok"] < qty:
            raise HTTPException(400, f"Stok {product['nama']} tidak mencukupi")
        items.append({"product_id": pid, "nama": product["nama"], "harga": product["harga"], "quantity": qty})
        total += product["harga"] * qty

    # Convert IDR to USD-like amount for Stripe (Stripe needs amount in currency units)
    # For IDR, amount is in the smallest unit (no decimal)
    amount_for_stripe = float(total)

    success_url = f"{req.origin_url}/checkout/success?session_id={{CHECKOUT_SESSION_ID}}"
    cancel_url = f"{req.origin_url}/spare-parts"

    host_url = str(http_request.base_url)
    webhook_url = f"{host_url}api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=stripe_api_key, webhook_url=webhook_url)

    checkout_req = CheckoutSessionRequest(
        amount=amount_for_stripe,
        currency="idr",
        success_url=success_url,
        cancel_url=cancel_url,
        metadata={"order_items": str(len(items)), "total_idr": str(total)}
    )
    session: CheckoutSessionResponse = await stripe_checkout.create_checkout_session(checkout_req)

    # Create order and payment transaction
    order_id = str(uuid.uuid4())
    order_doc = {
        "id": order_id,
        "items": items,
        "total": total,
        "session_id": session.session_id,
        "status": "pending",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.orders.insert_one(order_doc)

    tx_doc = {
        "id": str(uuid.uuid4()),
        "session_id": session.session_id,
        "order_id": order_id,
        "amount": total,
        "currency": "idr",
        "payment_status": "pending",
        "metadata": {"order_items": str(len(items))},
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.payment_transactions.insert_one(tx_doc)

    return {"url": session.url, "session_id": session.session_id}

@api_router.get("/checkout/status/{session_id}")
async def get_checkout_status(session_id: str, http_request: Request):
    host_url = str(http_request.base_url)
    webhook_url = f"{host_url}api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=stripe_api_key, webhook_url=webhook_url)
    status: CheckoutStatusResponse = await stripe_checkout.get_checkout_status(session_id)

    # Update payment transaction
    tx = await db.payment_transactions.find_one({"session_id": session_id}, {"_id": 0})
    if tx and tx.get("payment_status") != "paid":
        new_status = status.payment_status
        await db.payment_transactions.update_one(
            {"session_id": session_id},
            {"$set": {"payment_status": new_status, "updated_at": datetime.now(timezone.utc).isoformat()}}
        )
        if new_status == "paid":
            order = await db.orders.find_one({"session_id": session_id}, {"_id": 0})
            if order and order.get("status") != "paid":
                await db.orders.update_one({"session_id": session_id}, {"$set": {"status": "paid"}})
                # Reduce stock
                for item in order.get("items", []):
                    await db.products.update_one(
                        {"id": item["product_id"]},
                        {"$inc": {"stok": -item["quantity"]}}
                    )

    return {
        "status": status.status,
        "payment_status": status.payment_status,
        "amount_total": status.amount_total,
        "currency": status.currency
    }

@api_router.post("/webhook/stripe")
async def stripe_webhook(request: Request):
    body = await request.body()
    signature = request.headers.get("Stripe-Signature", "")
    try:
        host_url = str(request.base_url)
        webhook_url = f"{host_url}api/webhook/stripe"
        stripe_checkout = StripeCheckout(api_key=stripe_api_key, webhook_url=webhook_url)
        webhook_response = await stripe_checkout.handle_webhook(body, signature)
        if webhook_response.payment_status == "paid":
            await db.payment_transactions.update_one(
                {"session_id": webhook_response.session_id},
                {"$set": {"payment_status": "paid", "updated_at": datetime.now(timezone.utc).isoformat()}}
            )
        return {"status": "ok"}
    except Exception as e:
        logger.error(f"Webhook error: {e}")
        return {"status": "error"}

# --- Bookings ---
@api_router.post("/bookings")
async def create_booking(req: BookingCreate):
    booking = Booking(**req.model_dump())
    doc = booking.model_dump()
    await db.bookings.insert_one(doc)
    return {k: v for k, v in doc.items() if k != "_id"}

@api_router.get("/bookings")
async def get_bookings():
    bookings = await db.bookings.find({}, {"_id": 0}).to_list(100)
    return bookings

# --- Contact ---
@api_router.post("/contact")
async def create_contact(req: ContactCreate):
    doc = {
        "id": str(uuid.uuid4()),
        **req.model_dump(),
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.contacts.insert_one(doc)
    return {k: v for k, v in doc.items() if k != "_id"}

# --- Seed ---
@api_router.post("/seed")
async def seed_products():
    existing = await db.products.count_documents({})
    if existing > 0:
        return {"message": "Products already seeded", "count": existing}
    for p in SEED_PRODUCTS:
        product = Product(**p)
        doc = product.model_dump()
        await db.products.insert_one(doc)
    return {"message": "Products seeded", "count": len(SEED_PRODUCTS)}

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
