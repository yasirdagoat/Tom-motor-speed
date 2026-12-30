"""Run python e2e/check.py with Python Playwright + Chrome and a disposable local DB.

Start the frontend on 127.0.0.1:3011 and the seeded API on 127.0.0.1:8011
without Stripe credentials. Each run creates two bookings and two messages.
Pass --production for a read-only live check. All writes are intercepted.
"""

import argparse
import json
import re
from urllib.parse import unquote, urlparse

from playwright.sync_api import expect, sync_playwright


SITE = "http://127.0.0.1:3011"
API = "http://127.0.0.1:8011/api"
WHATSAPP = "https://wa.me/6282126376545"
MAPS = "https://maps.app.goo.gl/TiF2rv5gVB1UrzXf6"
ADDRESS = "Jl. Peta No.240, Suka Asih, Bojongloa Kaler, Kota Bandung 40233"
BRANDS = {"Toyota", "Mitsubishi", "Honda", "Mazda", "Suzuki", "Daewoo", "Kia", "Nissan", "Lexus", "Hyundai"}


def site_only(route):
    if route.request.url.startswith((SITE + "/", API + "/")):
        if SITE.startswith("https:") and route.request.method not in ("GET", "HEAD", "OPTIONS"):
            path = urlparse(route.request.url).path
            assert path in ("/api/bookings", "/api/contact", "/api/checkout"), path
            route.fulfill(status=503 if path == "/api/checkout" else 200,
                          headers={"Access-Control-Allow-Origin": SITE}, json={"id": "mock-submission"})
            return
        route.continue_()
    elif route.request.url.startswith("https://www.google.com/maps/embed"):
        # The network smoke test loads the real cross-origin map separately.
        route.fulfill(content_type="text/html", body="<html></html>")
    else:
        route.abort()


def wait_for_value(page, javascript, arg=None):
    # A fresh evaluate call keeps the site's CSP active during production tests.
    for _ in range(80):
        if page.evaluate(javascript, arg):
            return
        page.wait_for_timeout(100)
    raise AssertionError("Browser condition did not become true: " + javascript)


def check_page(page, test_id):
    expect(page.get_by_test_id(test_id)).to_be_visible()
    wait_for_value(page, "document.documentElement.scrollWidth <= innerWidth + 1")
    for link in page.locator("a").evaluate_all("links => links.map(a => a.getAttribute('href'))"):
        assert link and link != "#", link
        url = urlparse(link)
        if not url.scheme:
            assert url.path in ("/", "/layanan", "/spare-parts", "/booking", "/kontak", "/tentang",
                                "/cart", "/checkout/success", "/tomspeed-card.png") and not url.netloc, link
        else:
            assert url.scheme in ("https", "tel", "mailto"), link
            if "maps" in link:
                assert link == MAPS, link
            if url.scheme == "tel":
                assert link == "tel:+62226046910", link
            if url.netloc == "wa.me":
                assert link.split("?")[0] == WHATSAPP, link


def check_map(section):
    expect(section.locator(f'a[href="{MAPS}"]').first).to_be_visible()
    frame = section.locator("iframe")
    expect(frame).to_be_visible()
    src = unquote(frame.get_attribute("src"))
    assert src.startswith("https://www.google.com/maps/embed"), src
    assert "!2d107.5876117!3d-6.9292954" in src, src
    assert "BENGKEL MOBIL TOMSPEED LEVIN MOTOR SPORT" in src, src
    assert frame.get_attribute("title")


def navigation(page, mobile):
    ui = page.get_by_test_id
    page.goto(SITE)
    check_page(page, "home-page")
    hero = ui("hero-section")
    expect(hero.locator("video")).to_have_count(0)
    expect(hero.locator('img[src="/engine.webp"]')).to_be_visible()
    wait_for_value(page, "document.querySelector('[data-testid=hero-section] img').naturalWidth > 0")
    assert ui("services-preview").evaluate(
        "s => s.nextElementSibling?.dataset.testid === 'workshop-gallery'")
    expect(ui("whatsapp-fab")).to_have_attribute("href", re.compile(re.escape(WHATSAPP)))
    check_map(ui("map-section"))
    expect(hero.locator(f'a[href="{MAPS}"]')).to_be_visible()
    expect(ui("footer").locator(".wordmark")).to_have_count(1)
    expect(ui("footer").locator(f'a[href="{MAPS}"]')).to_contain_text(ADDRESS)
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
    for target, view in (("layanan", "services"), ("spare-parts", "spare-parts"), ("booking", "booking"),
                         ("kontak", "contact"), ("tentang", "about"), ("home", "home")):
        if mobile:
            ui("mobile-menu-toggle").click()
        ui(("mobile-nav-" if mobile else "nav-") + target).click()
        check_page(page, view + "-page")
        if view == "services":
            brands = ui("car-brands")
            expect(brands).to_contain_text("Mobil yang Kami Layani")
            expect(brands.locator("li")).to_have_count(len(BRANDS))
            assert set(brands.locator("li").all_inner_texts()) == BRANDS
            for title in ("Spesialisasi Kami", "Tune Up Engine Injection", "Engine Check Trouble", "Pemeriksaan Emisi"):
                expect(ui("specialties")).to_contain_text(title)
        if view == "contact":
            check_map(ui("contact-page"))
        if view == "spare-parts":
            expect(page.locator('[data-testid^="add-to-cart-"]').first).to_be_visible()
        if view == "about":
            expect(page.locator('img[src="/tomspeed-card.png"]')).to_have_count(0)
        if view == "contact":
            card = ui("business-card")
            expect(card).to_be_visible()
            expect(card.locator('a[href="tel:+62226046910"]')).to_contain_text("+62 22 6046910")
            expect(card.locator(f'a[href="{MAPS}"]').first).to_contain_text(ADDRESS)
            expect(card.locator('a[href^="https://wa.me/"]').first).to_have_attribute("href", WHATSAPP)
            if "@" in card.inner_text():
                expect(card.locator('a[href^="mailto:"]').first).to_be_visible()
        if view == "about":
            gallery(page)


def gallery(page):
    section = page.get_by_test_id("workshop-gallery")
    videos = section.locator("video")
    expect(videos).to_have_count(13)
    assert videos.evaluate_all("""vs => vs.every(v => v.muted && v.playsInline &&
        v.preload === 'none' && !v.autoplay && v.paused && !v.src)""")
    for index in range(1, 14):
        clip = f"{index:02}"
        control = section.get_by_test_id("play-" + clip)
        control.evaluate("el => el.scrollIntoView({block:'center', behavior:'instant'})")
        figure = section.locator("figure").filter(has=page.get_by_test_id("play-" + clip))
        poster = figure.locator(f'img[src$="/{clip}.webp"]')
        expect(poster).to_be_visible()
        poster.evaluate("img => img.decode()")
        assert poster.evaluate("""img => {
            const box = img.getBoundingClientRect();
            const wa = document.querySelector('[data-testid=whatsapp-fab]').getBoundingClientRect();
            return img.naturalWidth > 0 && img.naturalHeight > 0 && box.left >= 0 &&
              box.right <= innerWidth && box.top >= 0 && box.bottom <= innerHeight &&
              (box.right <= wa.left || box.left >= wa.right || box.bottom <= wa.top || box.top >= wa.bottom);
        }"""), clip
        caption = figure.locator("figcaption")
        expect(caption).to_be_visible()
        assert caption.inner_text().strip()
        video = figure.locator("video")
        expect(video).to_be_visible()
        control.click()
        expect(video).to_have_attribute("poster", f"/workshop/{clip}.webp")
        wait_for_value(page, """id => [...document.querySelectorAll('video')].some(
            v => v.currentSrc.endsWith('/' + id + '.mp4') && !v.paused &&
                 v.currentTime > 0 && v.videoWidth > 0 && !v.error)""", arg=clip)
        assert videos.evaluate_all("vs => vs.filter(v => !v.paused).length === 1")
        if index != 1:  # Also verify that starting a second clip stops the first.
            control.click()
            assert video.evaluate("v => v.paused")


def forms(page, mobile):
    ui = page.get_by_test_id
    ui("hero-cta-booking").click()
    check_page(page, "booking-page")
    ui("booking-submit-btn").click()
    expect(page.get_by_text("Mohon lengkapi", exact=False)).to_be_visible()
    ui("logo-link").click()
    ui("view-all-services").click()
    page.locator('a[href="/booking?service=2"]').click()
    expect(ui("booking-service")).to_contain_text("Pemeriksaan Emisi")
    for field, value in (
        ("name", "Tes Lokal"), ("phone", "081234567890"), ("email", "qa@example.com"),
        ("car-type", "Jazz"), ("plate", "B 1234 QA"), ("notes", "Periksa rem depan"),
    ):
        ui("booking-" + field).fill(value)
    for field, index in (("car-brand", 0), ("service", 1), ("time", 2)):
        ui("booking-" + field).click()
        if field == "car-brand":
            expect(page.get_by_role("option")).to_have_count(len(BRANDS))
            assert set(page.get_by_role("option").all_inner_texts()) == BRANDS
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


def public_html(browser):
    page = browser.new_page(java_script_enabled=False)
    page.route("**/*", site_only)
    for path in ["/", "/layanan", "/spare-parts", "/booking", "/kontak", "/tentang"]:
        response = page.goto(SITE + path, wait_until="domcontentloaded")
        assert response.status == 200
        expect(page.locator("main h1")).to_have_count(1)
        expect(page.locator("main h1")).to_be_visible()
        expect(page.locator("footer")).to_contain_text(ADDRESS)
        expect(page.locator("img:not([alt])")).to_have_count(0)
        schema = json.loads(page.locator('script[type="application/ld+json"]').text_content())
        assert schema["@type"] == "AutoRepair" and schema["hasMap"] == MAPS
        assert schema["openingHours"] == ["Mo-Fr 08:00-17:00", "Sa 08:00-15:00"]
        assert not {"review", "aggregateRating"} & schema.keys()
        if path == "/":
            for phrase in ["Tune up injeksi", "diagnosa mesin", "pemeriksaan emisi"]:
                expect(page.locator("main")).to_contain_text(phrase)
    page.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--production", action="store_true", help="Mock all writes and use public URLs")
    if parser.parse_args().production:
        SITE = "https://tomspeed-web.onrender.com"
        API = "https://tomspeed-api.onrender.com/api"
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel="chrome", args=["--headless=new"])
        public_html(browser)
        for width in (1440, 390):
            mobile = width == 390
            page = browser.new_page(viewport={"width": width, "height": 844},
                                    reduced_motion="reduce" if mobile else "no-preference",
                                    is_mobile=mobile, has_touch=mobile, service_workers="block")
            page.set_default_timeout(8000)
            page.route("**/*", site_only)
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            # Only intentional negative cases may emit HTTP errors.
            expected_http = {("/api/bookings", 422), ("/api/products", 503), ("/api/checkout", 503)}
            page.on("response", lambda r: errors.append((r.url, r.status))
                    if r.status >= 400 and (urlparse(r.url).path, r.status) not in expected_http else None)
            page.on("requestfailed", lambda r: errors.append((r.url, r.failure))
                    if r.failure != "net::ERR_ABORTED" else None)
            page.on("console", lambda m: errors.append(m.text) if m.type == "error"
                    and not (m.text.startswith("Failed to load resource:") and
                             urlparse(m.location["url"]).path in {path for path, _ in expected_http}) else None)
            navigation(page, mobile)
            gallery(page)
            forms(page, mobile)
            shop(page)
            payment_status(page)
            assert not errors, errors
            page.close()
            print(f"{width}px passed")
        browser.close()
