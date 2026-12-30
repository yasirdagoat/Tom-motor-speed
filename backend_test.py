#!/usr/bin/env python3
"""Run against a disposable local MongoDB replica set (TEST_MONGO_PORT defaults to 27111)."""
import asyncio
import hmac
import json
import os
import time
import uuid
from datetime import date, timedelta
from types import SimpleNamespace
from unittest.mock import AsyncMock, patch

import httpx


def test_api():
    asyncio.run(run_checks())


async def run_checks():
    origin = "http://127.0.0.1:3011"
    port = int(os.getenv("TEST_MONGO_PORT", "27111"))
    name = "tom_test_" + uuid.uuid4().hex
    secret = "whsec_local_test"
    with patch.dict(os.environ, {
        "MONGO_URL": f"mongodb://127.0.0.1:{port}/?directConnection=true",
        "DB_NAME": name,
        "STRIPE_API_KEY": "",
        "STRIPE_WEBHOOK_SECRET": secret,
        "CORS_ORIGINS": origin,
        "BOOKING_ADMIN_TOKEN": "local-test",
        "PYTHON_DOTENV_DISABLED": "1",
    }):
        from backend import server
        if server.db.name != name:
            raise RuntimeError("Refusing to test against an existing database")
        async with server.lifespan(server.app):
            try:
                async with httpx.AsyncClient(
                    transport=httpx.ASGITransport(app=server.app), base_url=origin + "/api/"
                ) as api:
                    await check_routes(server, api, origin, secret)
            finally:
                await server.client.drop_database(name)


async def check_routes(server, api, origin, secret):
    # Test basic endpoints
    assert (await api.get("")).status_code == 200
    await server.seed_products()
    assert (await api.post("seed")).status_code == 404
    for site, status in [(origin, 200), ("https://example.org", 400)]:
        response = await api.options("contact", headers={
            "Origin": site, "Access-Control-Request-Method": "POST"
        })
        assert response.status_code == status

    # Test products
    # First get products to get valid product IDs
    products = (await api.get("products")).json()
    assert len(products) == len(server.SEED_PRODUCTS)
    assert "Aki" in (await api.get("categories")).json()
    assert len((await api.get("products", params={"kategori": "Aki"})).json()) == 1
    assert (await api.get("products", params={"search": "oli"})).json()
    assert (await api.get("products", params={"search": ".*"})).json() == []

    # Test bookings
    day = date.today() + timedelta(days=2)
    if day.weekday() == 6:
        day += timedelta(days=1)
    booking = {
        "nama": "QA", "telepon": "081234567890", "email": "",
        "merek_mobil": "Toyota", "layanan": "Servis", "tanggal": day.isoformat(),
    }
    assert (await api.post("bookings", json=booking)).status_code == 200
    for invalid in [{"tanggal": "2020-01-01"}, {"waktu": "12:00"}, {"telepon": "bad"}, {"nama": " "}]:
        assert (await api.post("bookings", json=booking | invalid)).status_code == 422
    assert (await api.get("bookings")).status_code == 401
    admin = await api.get("bookings", headers={"Authorization": "Bearer local-test"})
    assert len(admin.json()) == 1
    assert admin.headers["cache-control"] == "no-store"

    # Test contact
    contact = {"nama": "QA", "pesan": "Hello"}
    assert (await api.post("contact", json=contact)).status_code == 200
    assert (await api.post("contact", json=contact | {"email": "bad"})).status_code == 422
    assert (await api.post("contact", json=contact | {"pesan": "a"*2001})).status_code == 422

    # Test checkout (requires Stripe)
    # Use first product for checkout test
    product = products[0]
    pid = product["id"]
    cart = {"product_ids": [pid], "quantities": [2], "origin_url": origin}
    assert (await api.post("checkout", json=cart)).status_code == 503
    for invalid, status in [
        ({"quantities": [0]}, 422), ({"quantities": [-1]}, 422),
        ({"quantities": [product["stok"] + 1]}, 400),
        ({"origin_url": "https://example.org"}, 400),
        ({"product_ids": [pid, pid], "quantities": [1, 1]}, 400),
    ]:
        assert (await api.post("checkout", json=cart | invalid)).status_code == status
    assert (await api.get("checkout/status/unknown")).status_code == 404
    assert (await api.post("webhook/stripe", json={})).status_code == 400

    checkout = {
        "id": "cs_test_mock", "object": "checkout.session", "url": "https://checkout.stripe.com",
        "payment_status": "paid", "status": "complete", "amount_total": int(product["harga"]) * 200,
        "currency": "idr",
    }
    with patch.object(server, "payments", AsyncMock()) as provider:
        provider.create_async.return_value = SimpleNamespace(**checkout)
        provider.retrieve_async.return_value = SimpleNamespace(**checkout)
        assert (await api.post("checkout", json=cart)).json()["session_id"] == checkout["id"]
        args = provider.create_async.call_args.args[0]
        assert args["line_items"][0]["price_data"]["unit_amount"] == checkout["amount_total"]
        provider.retrieve_async.return_value.amount_total += 1
        assert (await api.get("checkout/status/cs_test_mock")).status_code == 409
        provider.retrieve_async.return_value.amount_total -= 1

        body = json.dumps({"object": "event", "type": "checkout.session.completed", "data": {"object": checkout}})
        timestamp = int(time.time())
        signature = hmac.digest(secret.encode(), f"{timestamp}.{body}".encode(), "sha256").hex()
        headers = {"Stripe-Signature": f"t={timestamp},v1={signature}"}
        poll, webhook = await asyncio.gather(
            api.get("checkout/status/cs_test_mock"),
            api.post("webhook/stripe", content=body, headers=headers),
        )
        assert poll.status_code == webhook.status_code == 200
        assert (await api.post("webhook/stripe", content=body, headers=headers)).status_code == 200
        assert (await api.get(f"products/{pid}")).json()["stok"] == product["stok"] - 2
        assert (await server.db.orders.find_one())["status"] == "paid"
        assert (await server.db.payment_transactions.find_one())["payment_status"] == "paid"


if __name__ == "__main__":
    test_api()
    # Print summary
    print("Local API checks passed. Stripe network calls were mocked.")
