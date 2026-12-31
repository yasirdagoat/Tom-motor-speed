import asyncio
import logging
from contextlib import asynccontextmanager
from datetime import date, datetime, timedelta, timezone
from hashlib import sha256
import os
from pathlib import Path
import re
import secrets
from typing import Literal
import uuid

from dotenv import load_dotenv
from fastapi import FastAPI, APIRouter, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pydantic import BaseModel, ConfigDict, EmailStr, Field, UUID4, field_validator
from pymongo import AsyncMongoClient, ReturnDocument
from pymongo.errors import DuplicateKeyError, PyMongoError
from pymongo.write_concern import WriteConcern
from starlette.middleware.cors import CORSMiddleware

load_dotenv(Path(__file__).parent / ".env")
client = AsyncMongoClient(os.environ["MONGO_URL"], serverSelectionTimeoutMS=8000)
db = client[os.environ["DB_NAME"]]
origins = [url.strip().rstrip("/") for url in os.getenv("CORS_ORIGINS", "").split(",")
           if url.strip().startswith(("http://", "https://"))]
JAKARTA = timezone(timedelta(hours=7))
SERVICES = {
    "tune": {"nama": "Tune Up Engine Injection", "harga": None},
    "diagnosis": {"nama": "Diagnosa / Engine Check Trouble", "harga": None},
    "emisi": {"nama": "Pemeriksaan Emisi", "harga": None},
    "ecu": {"nama": "ECU Remapping / No Limit RPM", "harga": None},
}


async def ensure_indexes():
    # Legacy bookings have neither a request ID nor a public number.
    for field in ("request_id", "nomor"):
        await db.bookings.create_index(field, unique=True, sparse=True)
    await db.submit_limits.create_index("expires", expireAfterSeconds=0)


async def prepare():
    try:
        await asyncio.wait_for(ensure_indexes(), timeout=10)
    except (PyMongoError, TimeoutError) as exc:
        logging.warning("Database initialization pending (%s)", type(exc).__name__)
        return False
    app.state.indexed = True
    return True


async def retry_indexes():
    while not await prepare():
        await asyncio.sleep(10)


@asynccontextmanager
async def lifespan(app):
    app.state.indexed = False
    task = asyncio.create_task(retry_indexes())
    try:
        yield
    finally:
        task.cancel()
        await asyncio.gather(task, return_exceptions=True)
        await client.close()


app = FastAPI(lifespan=lifespan)
api_router = APIRouter(prefix="/api")


@app.middleware("http")
async def protect_responses(request: Request, call_next):
    if request.method == "POST" and request.url.path in ("/api/bookings", "/api/contact") and not request.app.state.indexed:
        response = JSONResponse({"detail": "Layanan belum siap."}, status_code=503)
    else:
        response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    if request.url.path.startswith(("/api/bookings", "/api/contact")):
        response.headers["Cache-Control"] = "no-store"
    return response


@app.exception_handler(RequestValidationError)
async def invalid_form(request, exc):
    return JSONResponse({"detail": "Periksa data formulir."}, status_code=422)


@app.exception_handler(PyMongoError)
async def database_error(request, exc):
    return JSONResponse({"detail": "Pengiriman belum terkonfirmasi."}, status_code=503)


class Customer(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True, str_max_length=120)
    nama: str = Field(min_length=1, pattern=r"^[^\r\n]+$")
    telepon: str = Field(min_length=1)

    @field_validator("telepon")
    @classmethod
    def valid_phone(cls, value):
        if value and not re.fullmatch(r"\+?[0-9]{8,15}", re.sub(r"[ ().-]", "", value)):
            raise ValueError("Nomor telepon tidak valid")
        return value


class BookingCreate(Customer):
    request_id: UUID4
    merek_mobil: str = Field(min_length=1, pattern=r"^[^\r\n]+$")
    tipe_mobil: str = Field(min_length=1, pattern=r"^[^\r\n]+$")
    tahun: int = Field(strict=True, ge=1886)
    plat_nomor: str = Field(min_length=3, max_length=16, pattern=r"^[A-Za-z0-9][A-Za-z0-9 -]+$")
    keluhan: str = Field(min_length=1, max_length=1000)
    tanggal: str = Field(pattern=r"^[0-9]{4}-[0-9]{2}-[0-9]{2}$")
    waktu: Literal["08:00", "09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00"]
    jasa: list[str] = Field(min_length=1, max_length=len(SERVICES))

    @field_validator("jasa")
    @classmethod
    def valid_services(cls, value):
        if len(set(value)) != len(value) or not set(value) <= SERVICES.keys():
            raise ValueError("Pilihan jasa tidak valid")
        return value

    @field_validator("tanggal")
    @classmethod
    def valid_day(cls, value):
        date.fromisoformat(value)
        return value


class ContactCreate(Customer):
    email: EmailStr | Literal[""] = ""
    telepon: str = ""
    pesan: str = Field(min_length=1, max_length=2000)


async def limit_submissions(request, phone=None):
    # Shared, expiring counters work across workers. Never trust client-supplied IP headers.
    now = datetime.now(timezone.utc)
    window = int(now.timestamp()) // 600
    keys = [("ip", request.client.host if request.client else "unknown", 60)]
    if phone:
        digits = re.sub(r"[^0-9]", "", phone)
        keys = [("phone", re.sub("^08", "628", digits), 6)]
    for kind, value, limit in keys:
        digest = sha256(f"{window}-{kind}-{value}".encode()).hexdigest()
        counter = await db.submit_limits.find_one_and_update(
            {"_id": digest}, {"$inc": {"count": 1}, "$setOnInsert": {"expires": now + timedelta(minutes=11)}},
            upsert=True, return_document=ReturnDocument.AFTER,
        )
        if counter["count"] > limit:
            raise HTTPException(429, "Terlalu banyak permintaan. Coba lagi nanti.")


@api_router.get("/")
async def root():
    return {"message": "TomSpeed Levin Motor Sport API"}


@api_router.get("/ready")
async def ready():
    ok = app.state.indexed
    if ok:
        try:
            await asyncio.wait_for(db.command("ping"), timeout=2)
        except (PyMongoError, TimeoutError):
            ok = False
    return JSONResponse({"ready": ok}, status_code=200 if ok else 503,
                        headers={"Cache-Control": "no-store"})


@api_router.get("/services")
async def services():
    return [{"id": key, **item} for key, item in SERVICES.items()]


def receipt(doc):
    return {key: doc[key] for key in ("id", "nomor", "antrean", "jasa", "total")}


@api_router.post("/bookings")
async def create_booking(req: BookingCreate, request: Request):
    await limit_submissions(request)
    data = req.model_dump(mode="json")
    data["service_ids"] = data.pop("jasa")
    lookup = {"request_id": data["request_id"]}

    async def previous():
        doc = await db.bookings.find_one(lookup)
        if doc and any(doc.get(key) != value for key, value in data.items()):
            raise HTTPException(409, "Data permintaan sudah berubah.")
        return receipt(doc) if doc else None

    existing = await previous()
    if existing:
        return existing
    now = datetime.now(JAKARTA)
    slot = datetime.fromisoformat(f"{req.tanggal}T{req.waktu}").replace(tzinfo=JAKARTA)
    if req.tahun > now.year or slot <= now or slot.weekday() == 6 or (slot.weekday() == 5 and slot.hour >= 15):
        raise HTTPException(422, "Periksa tahun kendaraan dan jadwal bengkel.")
    await limit_submissions(request, req.telepon)
    items = [{"id": key, **SERVICES[key]} for key in req.jasa]
    amounts = [item["harga"] for item in items]
    total = None if None in amounts else sum(amounts)

    # Initialize outside the transaction to avoid competing upserts on the first booking of a day.
    day = {"_id": req.tanggal}
    await db.booking_counters.update_one(day, {"$setOnInsert": {"seq": 0}}, upsert=True)

    async def reserve(session):
        counter = await db.booking_counters.find_one_and_update(
            day, {"$inc": {"seq": 1}}, return_document=ReturnDocument.AFTER, session=session,
        )
        seq = counter["seq"]
        doc = {**data, "id": str(uuid.uuid4()), "status": "pending", "created_at": now.isoformat(),
               "nomor": f"TS-{slot:%Y%m%d}-{seq:03d}", "antrean": seq, "jasa": items, "total": total}
        await db.bookings.insert_one(doc, session=session)
        return receipt(doc)

    try:
        async with client.start_session() as session:
            return await session.with_transaction(reserve, write_concern=WriteConcern("majority"))
    except DuplicateKeyError:
        # A simultaneous retry won the unique request_id index. Its receipt is authoritative.
        existing = await previous()
        if existing:
            return existing
        raise


@api_router.get("/bookings")
async def get_bookings(request: Request, page: int = 1, limit: int = 100):
    token = os.getenv("BOOKING_ADMIN_TOKEN")
    if not token or not secrets.compare_digest(
        request.headers.get("Authorization", "").encode(), f"Bearer {token}".encode()
    ):
        raise HTTPException(401, "Unauthorized", headers={"WWW-Authenticate": "Bearer"})
    if not (1 <= page <= 10000 and 1 <= limit <= 100):
        raise HTTPException(422, "Halaman tidak valid.")
    fields = {key: 1 for key in ("id", "nomor", "antrean", "nama", "telepon", "tanggal", "waktu",
                                "merek_mobil", "tipe_mobil", "tahun", "plat_nomor", "keluhan",
                                "status", "jasa", "total", "created_at")}
    return await db.bookings.find({}, {**fields, "_id": 0}).sort("_id", -1).skip((page - 1) * limit).to_list(limit)


@api_router.post("/contact")
async def create_contact(req: ContactCreate, request: Request):
    await limit_submissions(request)
    if req.telepon:
        await limit_submissions(request, req.telepon)
    contact_id = str(uuid.uuid4())
    await db.contacts.insert_one({
        "id": contact_id,
        **req.model_dump(),
        "created_at": datetime.now(timezone.utc).isoformat(),
    })
    return {"id": contact_id}


app.include_router(api_router)
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "Authorization"],
)
