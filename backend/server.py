from fastapi import FastAPI, APIRouter, HTTPException, Request, Query
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from pymongo import AsyncMongoClient
from contextlib import asynccontextmanager
import secrets
import re
import stripe
import os
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr, field_validator
from typing import Annotated, Literal, Optional
import uuid
from datetime import datetime, timezone, date, timedelta

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncMongoClient(mongo_url, serverSelectionTimeoutMS=8000)
db = client[os.environ['DB_NAME']]

# Stripe
stripe_api_key = os.environ.get('STRIPE_API_KEY')

payments = stripe.StripeClient(stripe_api_key).v1.checkout.sessions if stripe_api_key else None
origins = [url.strip().rstrip("/") for url in os.getenv("CORS_ORIGINS", "").split(",")
           if url.strip().startswith(("http://", "https://"))]


@asynccontextmanager
async def lifespan(app):
    try:
        await seed_products()
        yield
    finally:
        await client.close()


app = FastAPI(lifespan=lifespan)


@app.middleware("http")
async def protect_responses(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    if request.url.path.startswith(("/api/bookings", "/api/contact", "/api/checkout")):
        response.headers["Cache-Control"] = "no-store"
    return response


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

class Customer(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True, str_max_length=120)
    nama: str = Field(min_length=1)
    email: EmailStr | Literal[""] = ""
    telepon: str

    @field_validator("telepon")
    @classmethod
    def valid_phone(cls, value):
        if value and not re.fullmatch(r"\+?[0-9]{8,15}", re.sub(r"[ ().-]", "", value)):
            raise ValueError("Nomor telepon tidak valid")
        return value


class BookingCreate(Customer):
    telepon: str = Field(min_length=1)
    merek_mobil: str = Field(min_length=1)
    tipe_mobil: str = ""
    plat_nomor: str = ""
    layanan: str = Field(min_length=1)
    tanggal: str = Field(pattern=r"^\d{4}-\d{2}-\d{2}$")
    waktu: Literal["08:00", "09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00"] = "08:00"
    catatan: str = Field(default="", max_length=2000)

    @field_validator("tanggal")
    @classmethod
    def valid_day(cls, value):
        day = date.fromisoformat(value)
        if day.weekday() == 6 or day < datetime.now(timezone(timedelta(hours=7))).date():
            raise ValueError("Tanggal servis tidak tersedia")
        return value


class Booking(BookingCreate):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    status: str = "pending"
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class ContactCreate(Customer):
    telepon: str = ""
    pesan: str = Field(min_length=1, max_length=2000)


class CheckoutRequest(BaseModel):
    product_ids: list[Annotated[str, Field(min_length=1, max_length=100)]] = Field(min_length=1, max_length=100)
    quantities: list[Annotated[int, Field(strict=True, gt=0)]] = Field(min_length=1, max_length=100)
    origin_url: str = Field(max_length=512)


# --- Seed Products ---
SEED_PRODUCTS = [
    {"nama": "Oli Mesin Pertamina Fastron 10W-40 (1L)", "harga": 85000.0, "stok": 50, "kategori": "Oli & Filter", "deskripsi": "Oli mesin berkualitas tinggi untuk performa optimal"},
    {"nama": "Filter Oli Universal", "harga": 35000.0, "stok": 100, "kategori": "Oli & Filter", "deskripsi": "Filter oli universal cocok untuk berbagai merek mobil"},
    {"nama": "Aki Yuasa NS40ZL", "harga": 450000.0, "stok": 20, "kategori": "Aki", "deskripsi": "Aki mobil tahan lama dan berkualitas"},
    {"nama": "Kampas Rem Depan (set)", "harga": 120000.0, "stok": 40, "kategori": "Rem", "deskripsi": "Kampas rem depan untuk keamanan berkendara"},
    {"nama": "Busi NGK CR8E", "harga": 25000.0, "stok": 200, "kategori": "Busi", "deskripsi": "Busi performa tinggi untuk pembakaran optimal"},
    {"nama": "Filter Udara Universal", "harga": 75000.0, "stok": 60, "kategori": "Oli & Filter", "deskripsi": "Filter udara untuk menjaga kebersihan mesin"},
    {"nama": "Lampu H4 12V 60/55W", "harga": 45000.0, "stok": 80, "kategori": "Lampu", "deskripsi": "Lampu mobil terang dan tahan lama"},
    {"nama": "GPS Tracker Concox GT06N", "harga": 650000.0, "stok": 15, "kategori": "Aksesoris", "deskripsi": "GPS tracker untuk keamanan kendaraan Anda"},
]

@api_router.get("/")
async def root():
    return {"message": "TomSpeed Levin Motor Sport API"}

# --- Products ---
@api_router.get("/products")
async def get_products(kategori: Optional[str] = Query(None, max_length=100), search: Optional[str] = Query(None, max_length=100)):
    query = {}
    if kategori and kategori != "all":
        query["kategori"] = kategori
    if search:
        query["nama"] = {"$regex": re.escape(search), "$options": "i"}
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
async def create_checkout(req: CheckoutRequest):
    if req.origin_url not in origins:
        raise HTTPException(400, "Invalid checkout origin")
    if len(set(req.product_ids)) != len(req.product_ids):
        raise HTTPException(400, "Duplicate product IDs")
    if len(req.product_ids) != len(req.quantities):
        raise HTTPException(400, "Product IDs and quantities must match")

    # Fetch products and calculate total from DB (server-side pricing)
    items = []
    total = 0
    for pid, qty in zip(req.product_ids, req.quantities):
        product = await db.products.find_one({"id": pid}, {"_id": 0})
        if not product:
            raise HTTPException(404, f"Product {pid} not found")
        if product["stok"] < qty:
            raise HTTPException(400, f"Stok {product['nama']} tidak mencukupi")
        items.append({"product_id": pid, "nama": product["nama"], "harga": product["harga"], "quantity": qty})
        price = int(product["harga"])
        if price != product["harga"] or price <= 0:
            raise HTTPException(409, "Invalid product price")
        total += price * qty

    # Legacy integration assumptions (superseded by Stripe minor units below):
    # Convert IDR to USD-like amount for Stripe (Stripe needs amount in currency units)
    # For IDR, amount is in the smallest unit (no decimal)
    # Correction: Stripe uses two decimal places for IDR, even for whole rupiah.
    if payments is None:
        raise HTTPException(503, "Checkout unavailable")
    try:
        session = await payments.create_async({
            "mode": "payment",
            "line_items": [{
                "price_data": {
                    "currency": "idr", "unit_amount": total * 100,
                    "product_data": {"name": "TomSpeed Spare Parts"},
                },
                "quantity": 1,
            }],
            "success_url": f"{req.origin_url}/checkout/success?session_id={{CHECKOUT_SESSION_ID}}",
            "cancel_url": f"{req.origin_url}/cart",
            "metadata": {"order_items": str(len(items)), "total_idr": str(total)},
        })
    except stripe.StripeError:
        raise HTTPException(502, "Checkout unavailable") from None

    # Create order and payment transaction
    order_id = str(uuid.uuid4())
    order_doc = {
        "id": order_id,
        "items": items,
        "total": total,
        "session_id": session.id,
        "status": "pending",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.orders.insert_one(order_doc)

    tx_doc = {
        "id": str(uuid.uuid4()),
        "session_id": session.id,
        "order_id": order_id,
        "amount": total,
        "currency": "idr",
        "payment_status": "pending",
        "metadata": {"order_items": str(len(items))},
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.payment_transactions.insert_one(tx_doc)

    return {"url": session.url, "session_id": session.id}

async def apply_payment(checkout):
    # Update payment transaction
    async def update(session):
        tx = await db.payment_transactions.find_one({"session_id": checkout.id}, session=session)
        if not tx or tx["payment_status"] == "paid":
            return
        if checkout.currency != "idr" or checkout.amount_total != tx["amount"] * 100:
            raise HTTPException(409, "Payment mismatch")
        await db.payment_transactions.update_one(
            {"_id": tx["_id"]},
            {"$set": {"payment_status": "paid", "updated_at": datetime.now(timezone.utc).isoformat()}},
            session=session,
        )
        order = await db.orders.find_one_and_update(
            {"session_id": checkout.id, "status": "pending"},
            {"$set": {"status": "paid"}}, session=session,
        )
        if order:
            # Reduce stock
            for item in order["items"]:
                result = await db.products.update_one(
                    {"id": item["product_id"], "stok": {"$gte": item["quantity"]}},
                    {"$inc": {"stok": -item["quantity"]}}, session=session,
                )
                if not result.modified_count:
                    raise HTTPException(409, "Insufficient stock for paid order")

    # Polling and webhook delivery may race or retry after a disconnect.
    async with client.start_session() as session:
        await session.with_transaction(update)


@api_router.get("/checkout/status/{session_id}")
async def get_checkout_status(session_id: str):
    if not await db.payment_transactions.find_one({"session_id": session_id}, {"_id": 1}):
        raise HTTPException(404, "Checkout not found")
    if payments is None:
        raise HTTPException(503, "Checkout unavailable")
    try:
        checkout = await payments.retrieve_async(session_id)
    except stripe.StripeError:
        raise HTTPException(502, "Checkout unavailable") from None
    if checkout.payment_status == "paid":
        await apply_payment(checkout)
    return {
        "status": checkout.status,
        "payment_status": checkout.payment_status,
        "amount_total": checkout.amount_total,
        "currency": checkout.currency,
    }


@api_router.post("/webhook/stripe")
async def stripe_webhook(request: Request):
    secret = os.getenv("STRIPE_WEBHOOK_SECRET")
    if not secret:
        raise HTTPException(503, "Webhook unavailable")
    try:
        event = stripe.Webhook.construct_event(
            await request.body(), request.headers.get("Stripe-Signature", ""), secret
        )
    except (ValueError, stripe.SignatureVerificationError):
        raise HTTPException(400, "Invalid webhook") from None
    if event.type in ("checkout.session.completed", "checkout.session.async_payment_succeeded"):
        checkout = event.data.object
        if checkout.payment_status == "paid":
            await apply_payment(checkout)
    return {"status": "ok"}


# --- Bookings ---
@api_router.post("/bookings")
async def create_booking(req: BookingCreate):
    booking = Booking(**req.model_dump())
    doc = booking.model_dump()
    await db.bookings.insert_one(doc)
    return {k: v for k, v in doc.items() if k != "_id"}

@api_router.get("/bookings")
async def get_bookings(request: Request):
    token = os.getenv("BOOKING_ADMIN_TOKEN")
    if not token or not secrets.compare_digest(
        request.headers.get("Authorization", "").encode(), f"Bearer {token}".encode()
    ):
        raise HTTPException(401, "Unauthorized", headers={"WWW-Authenticate": "Bearer"})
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
async def seed_products():
    if await db.products.find_one({}, {"_id": 1}):
        return
    for item in SEED_PRODUCTS:
        await db.products.update_one(
            {"_id": item["nama"]}, {"$setOnInsert": Product(**item).model_dump()}, upsert=True
        )

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "Authorization"],
)
