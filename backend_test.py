"""Run against a disposable loopback MongoDB replica set (TEST_MONGO_PORT defaults to 27111)."""
import asyncio
import os
import uuid
from datetime import datetime, timedelta
from unittest.mock import patch

import httpx


def test_api():
    asyncio.run(run_checks())


async def run_checks():
    origin = "http://127.0.0.1:3011"
    port = int(os.getenv("TEST_MONGO_PORT", "27111"))
    name = "tom_test_" + uuid.uuid4().hex
    with patch.dict(os.environ, {
        "MONGO_URL": f"mongodb://127.0.0.1:{port}/?directConnection=true",
        "DB_NAME": name,
        "CORS_ORIGINS": origin,
        "BOOKING_ADMIN_TOKEN": "local-test",
        "PYTHON_DOTENV_DISABLED": "1",
    }):
        from backend import server
        if server.db.name != name:
            raise RuntimeError("Refusing to test against an existing database")
        try:
            await server.db.bookings.insert_many([{"legacy": 1}, {"legacy": 2}])
            async with server.lifespan(server.app):
                async with httpx.AsyncClient(
                    transport=httpx.ASGITransport(app=server.app), base_url=origin + "/api/"
                ) as api:
                    await check_routes(server, api, origin)
        finally:
            if os.getenv("TEST_CLEANUP") != "explicitly-approved":
                print("Retained local QA database", name)
            else:
                from pymongo import AsyncMongoClient
                async with AsyncMongoClient(os.environ["MONGO_URL"]) as cleanup:
                    await cleanup.drop_database(name)
                    assert name not in await cleanup.list_database_names()


async def check_routes(server, api, origin):
    for _ in range(100):
        if server.app.state.indexed:
            break
        await asyncio.sleep(.05)
    assert (await api.get("ready")).json() == {"ready": True}
    with patch.object(server.db, "command", side_effect=TimeoutError):
        assert (await api.get("ready")).status_code == 503
        assert (await api.get("")).status_code == 200
    server.app.state.indexed = False
    with patch.object(server, "ensure_indexes", side_effect=TimeoutError):
        assert not await server.prepare()
        assert (await api.post("bookings", json={})).status_code == 503
        assert (await api.get("")).status_code == 200
    assert await server.prepare()
    assert (await api.get("ready")).status_code == 200
    for route in ["products", "categories", "checkout/status/session"]:
        assert (await api.get(route)).status_code == 404
    for route in ["checkout", "webhook/stripe"]:
        assert (await api.post(route)).status_code == 404
    items = (await api.get("services")).json()
    assert [x["id"] for x in items] == ["tune", "diagnosis", "emisi", "ecu"]
    assert all(x["harga"] is None for x in items)
    preflight = await api.options("bookings", headers={"Origin": origin, "Access-Control-Request-Method": "POST"})
    assert preflight.headers["access-control-allow-origin"] == origin

    today = datetime.now(server.JAKARTA).date()
    saturday = today + timedelta(days=7 + (5 - today.weekday()) % 7)
    monday = saturday + timedelta(days=2)
    booking = {
        "request_id": str(uuid.uuid4()), "nama": "QA", "telepon": "081234567890",
        "merek_mobil": "Toyota", "tipe_mobil": "QA", "tahun": 2018, "plat_nomor": "D 1234 QA",
        "keluhan": "Tes lokal", "tanggal": saturday.isoformat(), "waktu": "14:00",
        "jasa": ["diagnosis", "emisi"],
    }
    for invalid in [{"tanggal": "2020-01-01"}, {"tanggal": "2020-13-01"}, {"waktu": "15:00"},
                    {"tanggal": (saturday + timedelta(days=1)).isoformat()}, {"waktu": "12:00"},
                    {"telepon": "bad"}, {"nama": " "}, {"tahun": 9999}, {"jasa": []},
                    {"jasa": ["tune", "tune"]}, {"jasa": ["bogus"]}, {"total": 1},
                    {"nomor": "TS-20261231-001"}, {"request_id": "fake"}]:
        response = await api.post("bookings", json=booking | invalid)
        assert response.status_code == 422, (invalid, response.text)
        assert booking["telepon"] not in response.text

    second = booking | {"request_id": str(uuid.uuid4()), "jasa": ["tune"]}
    first, retry, other = await asyncio.gather(
        *(api.post("bookings", json=b) for b in [booking, booking, second])
    )
    assert first.status_code == retry.status_code == other.status_code == 200, [first.text, retry.text, other.text]
    assert first.json() == retry.json()
    assert first.json()["jasa"] == items[1:3]
    assert {first.json()["antrean"], other.json()["antrean"]} == {1, 2}
    for result in (first, other):
        doc = result.json()
        assert doc["nomor"] == f"TS-{saturday:%Y%m%d}-{doc['antrean']:03d}"
        assert doc["total"] is None and set(doc) == {"id", "nomor", "antrean", "jasa", "total"}
        assert result.headers["cache-control"] == "no-store"
    assert (await api.post("bookings", json=booking | {"nama": "Changed"})).status_code == 409
    assert (await api.post("bookings", json=booking)).json() == first.json()
    assert (await server.db.booking_counters.find_one({"_id": saturday.isoformat()}))["seq"] == 2

    with patch.dict(server.SERVICES["diagnosis"], harga=10), patch.dict(server.SERVICES["emisi"], harga=30):
        another_day = booking | {"request_id": str(uuid.uuid4()), "tanggal": monday.isoformat(), "waktu": "16:00"}
        result = (await api.post("bookings", json=another_day)).json()
        assert result["nomor"] == f"TS-{monday:%Y%m%d}-001" and result["total"] == 40

    assert (await api.get("bookings")).status_code == 401
    admin = await api.get("bookings", headers={"Authorization": "Bearer local-test"})
    assert len(admin.json()) == 5 and admin.headers["cache-control"] == "no-store"
    assert all("request_id" not in row and "_id" not in row for row in admin.json())
    headers = {"Authorization": "Bearer local-test"}
    assert (await api.get("bookings?limit=101", headers=headers)).status_code == 422
    assert (await api.get("bookings?limit=1&page=2", headers=headers)).json() == admin.json()[1:2]
    contact = {"nama": "QA", "pesan": "Hello", "telepon": "081200009999"}
    assert (await api.post("contact", json=contact | {"email": "bad"})).status_code == 422
    assert (await api.post("contact", json=contact | {"pesan": "a"*2001})).status_code == 422
    for _ in range(6):
        assert set((await api.post("contact", json=contact)).json()) == {"id"}
    assert (await api.post("contact", json=contact)).status_code == 429
    for number in ["6281200009999", "+62 812-0000-9999"]:
        assert (await api.post("contact", json=contact | {"telepon": number})).status_code == 429
    with patch.object(server, "datetime", wraps=datetime) as clock:
        clock.now.return_value = datetime.now(server.timezone.utc) + timedelta(days=1)
        for _ in range(60):
            assert (await api.post("contact", json={"nama":"[TEST]", "pesan":"[TEST]"})).status_code == 200
        assert (await api.post("contact", json=contact)).status_code == 429
    print("Passed legacy records, concurrent queue, retries, price authority, hours, privacy, contact and rate limits.")


if __name__ == "__main__":
    test_api()
