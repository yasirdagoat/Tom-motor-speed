"""Run python e2e/check.py with Python Playwright + Chrome and a disposable local DB.

Start the frontend on 127.0.0.1:3011 and the seeded API on 127.0.0.1:8011
without Stripe credentials. Each run creates two bookings and two messages.
"""

import re
from urllib.parse import unquote

from playwright.sync_api import expect, sync_playwright


SITE = "http://127.0.0.1:3011"
API = "http://127.0.0.1:8011/api"
WHATSAPP = "https://wa.me/6282126376545"


def local_only(route):
    if route.request.url.startswith((SITE + "/", API + "/")):
        route.continue_()
    else:
        route.abort()


def check_page(page, test_id):
    expect(page.get_by_test_id(test_id)).to_be_visible()
    page.wait_for_function("document.documentElement.scrollWidth <= innerWidth + 1")


def navigation(page, mobile):
    ui = page.get_by_test_id
    page.goto(SITE)
    check_page(page, "home-page")
    expect(ui("whatsapp-fab")).to_have_attribute("href", re.compile(re.escape(WHATSAPP)))
    expect(ui("map-section").locator('a[href^="https://www.google.com/maps"]')).to_be_visible()
    expect(ui("map-cta-booking")).to_have_attribute("href", "/booking")
    expect(ui("footer")).to_be_visible()
    cta = ui("hero-cta-booking")
    label = cta.text_content()
    ui("lang-toggle").click()
    expect(cta).not_to_have_text(label)
    page.reload()
    expect(cta).to_be_visible()
    expect(cta).not_to_have_text(label)
    ui("lang-toggle").click()
    expect(cta).to_have_text(label)
    for target, view in (("layanan", "services"), ("tentang", "about"), ("home", "home")):
        if mobile:
            ui("mobile-menu-toggle").click()
        ui(("mobile-nav-" if mobile else "nav-") + target).click()
        check_page(page, view + "-page")


def gallery(page, mobile):
    ui = page.get_by_test_id
    video = ui("hero-section").locator("video")
    expect(video).to_be_visible()
    assert video.evaluate("v => v.muted && v.autoplay !== matchMedia('(prefers-reduced-motion: reduce)').matches")
    if mobile:
        ui("video-toggle").click()
    page.wait_for_function("document.querySelector('video').currentTime > 0")
    ui("video-toggle").click()
    assert video.evaluate("v => v.paused")
    first = video.get_attribute("src")
    seen = set()
    for _ in range(12):
        source = video.get_attribute("src")
        assert source not in seen and source.startswith("/workshop/")
        seen.add(source)
        if not mobile:
            page.wait_for_function("document.querySelector('video').readyState >= 2")
        ui("video-next").click()
    expect(video).to_have_attribute("src", first)
    ui("video-prev").click()
    expect(video).to_have_attribute("src", source)


def forms(page, mobile):
    ui = page.get_by_test_id
    ui("hero-cta-booking").click()
    check_page(page, "booking-page")
    ui("booking-submit-btn").click()
    expect(page.get_by_text("Mohon lengkapi", exact=False)).to_be_visible()
    ui("logo-link").click()
    ui("view-all-services").click()
    page.locator('a[href="/booking?service=2"]').click()
    expect(ui("booking-service")).to_contain_text("Ganti Oli")
    for field, value in (
        ("name", "Tes Lokal"), ("phone", "081234567890"), ("email", "qa@example.com"),
        ("car-type", "Jazz"), ("plate", "B 1234 QA"), ("notes", "Periksa rem depan"),
    ):
        ui("booking-" + field).fill(value)
    for field, index in (("car-brand", 0), ("service", 1), ("time", 2)):
        ui("booking-" + field).click()
        page.get_by_role("option").nth(index).click()
    ui("booking-date").click()
    page.get_by_role("dialog").locator("button[name=next-month]").click()
    page.locator("table button:enabled:not(.day-outside)").nth(int(mobile)).click()
    page.keyboard.press("Escape")
    page.route(API + "/bookings", lambda route: route.fulfill(
        status=422, headers={"Access-Control-Allow-Origin": SITE}), times=1)
    ui("booking-submit-btn").click()
    expect(page.get_by_text("Periksa kembali data formulir.")).to_be_visible()
    expect(ui("booking-name")).to_have_value("Tes Lokal")
    with page.expect_response(API + "/bookings") as booking:
        ui("booking-submit-btn").click()
    assert booking.value.ok, booking.value.text()
    check_page(page, "booking-success")
    link = unquote(ui("whatsapp-confirm").get_attribute("href"))
    assert link.startswith(WHATSAPP) and booking.value.request.post_data_json["tanggal"] in link

    page.goto(SITE + "/kontak")
    check_page(page, "contact-page")
    expect(ui("contact-page").locator('a[href^="tel:"]').first).to_be_visible()
    ui("contact-submit-btn").click()
    expect(ui("contact-name")).to_be_visible()
    ui("contact-name").fill("Tes Lokal")
    ui("contact-phone").fill("1234")
    ui("contact-email").fill("qa@example.com")
    ui("contact-message").fill("Berapa lama servis rem?")
    ui("contact-submit-btn").click()
    expect(page.get_by_text("digit nomor telepon", exact=False)).to_be_visible()
    ui("contact-phone").fill("081234567890")
    with page.expect_response(API + "/contact") as contact:
        ui("contact-submit-btn").click()
    assert contact.value.ok, contact.value.text()
    expect(ui("contact-name")).to_be_hidden()


def shop(page):
    ui = page.get_by_test_id
    page.goto(SITE)
    page.route(API + "/products*", lambda route: route.fulfill(
        status=503, headers={"Access-Control-Allow-Origin": SITE}), times=1)
    ui("hero-cta-shop").click()
    check_page(page, "spare-parts-page")
    ui("retry-products").click()
    products = page.request.get(API + "/products").json()
    item = next(p for p in products if p["stok"] >= 2)
    product_id = item["id"]
    add = ui("add-to-cart-" + product_id)
    cards = page.locator('[data-testid^="add-to-cart-"]')
    expect(cards).to_have_count(len(products))
    for order, key in (("price-asc", "harga"), ("price-desc", "harga"), ("name", "nama")):
        ui("sort-products").select_option(order)
        sorted_items = sorted(products, key=lambda p: p[key], reverse=order == "price-desc")
        expect(cards.first).to_have_attribute("data-testid", "add-to-cart-" + sorted_items[0]["id"])
    ui("favorite-" + product_id).click()
    page.reload()
    ui("filter-favorites").click()
    expect(cards).to_have_count(1)
    expect(add).to_be_visible()
    ui("favorite-" + product_id).click()
    expect(cards).to_have_count(0)
    ui("filter-favorites").click()
    ui("filter-" + item["kategori"]).click()
    expect(cards).to_have_count(sum(p["kategori"] == item["kategori"] for p in products))
    ui("filter-all").click()
    expect(cards).to_have_count(len(products))
    ui("search-input").fill("zzzznonexistent")
    expect(page.get_by_text("Tidak ada suku cadang yang cocok.")).to_be_visible()
    expect(cards).to_have_count(0)
    ui("search-input").fill(item["nama"])
    add.click()
    ui("cart-link").click()
    check_page(page, "cart-page")
    ui("qty-plus-" + product_id).click()
    page.reload()
    expect(ui("cart-link")).to_contain_text("2")
    total = f'{item["harga"] * 2:,.0f}'.replace(",", ".")
    expect(ui("cart-page")).to_contain_text(total)
    ui("qty-minus-" + product_id).click()
    expect(ui("cart-link")).to_contain_text("1")
    ui("remove-" + product_id).click()
    ui("continue-shopping").click()
    add.click()
    ui("cart-link").click()
    with page.expect_response(API + "/checkout") as checkout:
        ui("checkout-btn").click()
    assert checkout.value.status == 503, checkout.value.status
    assert checkout.value.request.post_data_json["product_ids"] == [product_id]
    expect(ui("qty-plus-" + product_id)).to_be_visible()
    expect(ui("checkout-error")).to_be_visible()


def payment_status(page):
    ui = page.get_by_test_id
    path = SITE + "/checkout/success"
    session = "cs_test_local"
    stripe = "https://checkout.stripe.com/c/pay/" + session
    headers = {"Access-Control-Allow-Origin": SITE}

    def checkout(url):
        page.route(API + "/checkout", lambda route: route.fulfill(
            json={"url": url, "session_id": session}, headers=headers), times=1)
        ui("checkout-btn").click()

    checkout("https://example.invalid/c/pay/" + session)
    expect(ui("checkout-error")).to_contain_text("gagal")
    expect(page).to_have_url(SITE + "/cart")

    # Intercept the provider handoff before any external network traffic.
    page.route(stripe, lambda route: route.fulfill(
        status=302, headers={"Location": path + "?session_id=" + session}))
    status = {"payment_status": "unpaid", "status": "open"}
    page.route(API + "/checkout/status/" + session,
               lambda route: route.fulfill(json=status, headers=headers))
    checkout(stripe)
    expect(ui("retry-payment")).to_be_visible(timeout=14000)
    expect(ui("cart-link")).to_contain_text("1")
    status["status"] = "expired"
    ui("retry-payment").click()
    expect(ui("checkout-success-page")).to_contain_text("kedaluwarsa")
    expect(ui("cart-link")).to_contain_text("1")
    page.goto(path)
    check_page(page, "checkout-success-page")
    expect(ui("checkout-success-page")).to_contain_text("tidak valid")
    ui("cart-link").click()
    status.update(payment_status="paid", status="complete")
    checkout(stripe)
    expect(ui("checkout-success-page")).to_contain_text("Berhasil")
    expect(ui("cart-link")).not_to_contain_text("1")
    ui("back-to-shop").click()
    check_page(page, "spare-parts-page")


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel="chrome", args=["--headless=new"])
        for width in (1440, 390):
            mobile = width == 390
            page = browser.new_page(viewport={"width": width, "height": 844},
                                    reduced_motion="reduce" if mobile else "no-preference",
                                    is_mobile=mobile, has_touch=mobile, service_workers="block")
            page.set_default_timeout(8000)
            page.route("**/*", local_only)
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            navigation(page, mobile)
            gallery(page, mobile)
            forms(page, mobile)
            shop(page)
            payment_status(page)
            assert not errors, errors
            page.close()
            print(f"{width}px passed")
        browser.close()
