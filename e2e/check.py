"""Run against a built preview, or use --production. Browser writes never leave Chrome."""

import argparse
from datetime import date, timedelta
import json
from urllib.parse import parse_qs, unquote, urlparse
from uuid import UUID
from xml.etree import ElementTree

from playwright.sync_api import expect, sync_playwright


PUBLIC = "https://tomspeed-web.onrender.com"
PATHS = ("/", "/layanan", "/booking", "/kontak", "/tentang")
SERVICES = {
    "tune": "Tune Up Engine Injection",
    "diagnosis": "Diagnosa / Engine Check Trouble",
    "emisi": "Pemeriksaan Emisi",
    "ecu": "ECU Remapping / No Limit RPM",
}
WHATSAPP = "https://wa.me/6282126376545"
MAPS = "https://maps.app.goo.gl/TiF2rv5gVB1UrzXf6"
ADDRESS = "Jl. Peta No.240, Suka Asih, Bojongloa Kaler, Kota Bandung 40233"
BRANDS = {"Toyota", "Mitsubishi", "Honda", "Mazda", "Suzuki", "Daewoo", "Kia", "Nissan", "Lexus", "Hyundai"}


def site_only(route):
    req = route.request
    if req.method not in ("GET", "HEAD", "OPTIONS"):
        route.abort()
    elif req.url.startswith((SITE + "/", "https://tomspeed-api.onrender.com/api/", "http://127.0.0.1:8011/api/")):
        route.continue_()
    elif req.url.startswith("https://www.google.com/maps/embed"):
        # The network smoke test loads the real cross-origin map separately.
        route.fulfill(content_type="text/html", body="<html></html>")
    else:
        route.abort()


# A deferred response lets the test advance browser time without sleeping for a minute.
MOCK_WRITES = """
const originalFetch = window.fetch.bind(window);
window.posts = [];
window.fetch = (url, options = {}) => {
    if (options.method !== 'POST') return originalFetch(url, options);
    window.posts.push({url: new URL(url, location.href).pathname, data: JSON.parse(options.body)});
    return new Promise((resolve, reject) => {
        window.reply = (response, status) => resolve(new Response(JSON.stringify(response), {status}));
        window.disconnect = () => reject(new TypeError('Failed to fetch'));
        options.signal?.addEventListener('abort', window.disconnect);
    });
};
Object.defineProperty(navigator, 'clipboard', {
    value: {writeText: async text => {window.copied = text;}}
});
"""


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
            assert url.path in (*PATHS, "") and not url.netloc, link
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


def navigation(page, mobile, lang):
    ui = page.get_by_test_id
    page.goto(SITE)
    if lang == "en":
        ui("lang-toggle").click()
        expect(page.locator("html")).to_have_attribute("lang", lang)
        page.reload()
    expect(page.locator("html")).to_have_attribute("lang", lang)
    check_page(page, "home-page")
    hero = ui("hero-section")
    expect(hero.locator("video")).to_have_count(0)
    image = hero.locator("img").first
    expect(image).to_be_visible()
    image.evaluate("img => img.decode()")
    assert image.evaluate("img => !!img.srcset && img.naturalWidth > 0")
    check_map(ui("map-section"))
    expect(hero.locator(f'a[href="{MAPS}"]')).to_be_visible()
    expect(ui("footer").locator(f'a[href="{MAPS}"]')).to_contain_text(ADDRESS)
    expect(ui("cart-link")).to_have_count(0)
    expect(ui("hero-cta-services")).to_have_attribute("href", "/layanan")
    expect(ui("hero-cta-booking")).to_have_attribute("href", "/booking")
    for target, view in (("layanan", "services"), ("booking", "booking"),
                         ("kontak", "contact"), ("tentang", "about"), ("home", "home")):
        nav = ui(("mobile-nav-" if mobile else "nav-") + target)
        expect(nav).to_be_in_viewport(ratio=0.99)
        expect(ui("footer-nav-" + target)).to_have_attribute("href", "/" if target == "home" else "/" + target)
        if mobile:
            ui("mobile-menu-toggle").click()
            expect(ui("mobile-menu-toggle")).to_have_attribute("aria-expanded", "true")
        ui(("mobile-nav-" if mobile else "nav-") + target).click()
        check_page(page, view + "-page")
        expect(nav).to_have_attribute("aria-current", "page")
        if mobile:
            expect(ui("mobile-menu-toggle")).to_have_attribute("aria-expanded", "false")
        if view == "services":
            if not mobile:
                # A global .hidden override must never hide the desktop navigation.
                expect(ui("navbar").locator(".hidden")).to_have_count(0)
                ui("footer-nav-layanan").scroll_into_view_if_needed()
                expect(ui("footer-nav-layanan")).to_be_in_viewport()
                for key in ("home", "layanan", "booking", "kontak", "tentang"):
                    header_link = ui("nav-" + key)
                    expect(header_link).to_be_in_viewport(ratio=0.99)
                    header_link.click(trial=True)
            for service in SERVICES:
                expect(ui("service-" + service)).to_be_visible()
            brands = ui("car-brands").locator("li")
            assert set(brands.all_text_contents()) == BRANDS
            faq = page.locator(".faq details")
            expect(faq).to_have_count(4)
            for row in faq.all():
                row.locator("summary").click()
                expect(row.locator("p")).to_be_visible()
            if lang == "id":
                expect(page.locator("main")).to_contain_text("Dikonfirmasi setelah pengecekan")
                expect(page.locator("main")).to_contain_text("Remapping")
        if view == "contact":
            check_map(ui("contact-page"))
            card = ui("business-card")
            expect(card.locator('a[href="tel:+62226046910"]')).to_contain_text("+62 22 6046910")
            expect(card.locator(f'a[href="{MAPS}"]').first).to_contain_text(ADDRESS)
        if view in ("home", "about"):
            gallery(page, play_all=lang == "id")


def gallery(page, play_all):
    section = page.get_by_test_id("workshop-gallery")
    videos = section.locator("video")
    expect(videos).to_have_count(13)
    assert videos.evaluate_all("""vs => vs.every(v => v.muted && v.playsInline &&
        v.preload === 'none' && !v.autoplay && v.paused && !v.src)""")
    for index in range(1, 14 if play_all else 3):
        clip = f"{index:02}"
        control = section.get_by_test_id("play-" + clip)
        control.evaluate("el => el.scrollIntoView({block:'center', behavior:'instant'})")
        figure = section.locator("figure").filter(has=page.get_by_test_id("play-" + clip))
        poster = figure.locator(f'img[src$="/{clip}.webp"]')
        expect(poster).to_be_visible()
        poster.evaluate("img => img.decode()")
        assert poster.evaluate("""img => {
            const box = img.getBoundingClientRect();
            const wa = document.querySelector('[data-testid=whatsapp-fab]')?.getBoundingClientRect();
            return img.naturalWidth > 0 && img.naturalHeight > 0 && box.left >= 0 &&
              box.right <= innerWidth && box.top >= 0 && box.bottom <= innerHeight &&
              (!wa || box.right <= wa.left || box.left >= wa.right || box.bottom <= wa.top || box.top >= wa.bottom);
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


def contact(page):
    ui = page.get_by_test_id
    page.goto(SITE + "/kontak")
    ui("contact-name").fill("Tes Lokal")
    ui("contact-phone").fill("123")
    ui("contact-message").fill("Pertanyaan uji")
    ui("contact-submit-btn").click()
    assert not page.evaluate("posts.length")
    ui("contact-phone").fill("081234567890")
    ui("contact-submit-btn").click()
    wait_for_value(page, "posts.length === 1")
    assert page.evaluate("posts[0].url") == "/api/contact"
    page.evaluate("reply({id:'mock-contact'},200)")
    expect(ui("contact-name")).to_be_hidden()


def search(page, lang):
    for path in ("/", "/layanan"):
        page.goto(SITE + path)
        box = page.locator(".service-search input")
        box.fill("mesin brebet" if lang == "id" else "check engine")
        page.locator(".service-search li button").first.click()
        expect(page.get_by_test_id("service-diagnosis")).to_be_focused()
        expect(page.get_by_test_id("service-diagnosis")).to_have_attribute("aria-pressed", "false")
        box.fill("jam buka" if lang == "id" else "opening times")
        page.locator(".service-search li button").first.click()
        expect(page.locator("#faq-hours p")).to_be_visible()
        box.fill("zzzzzzzzz")
        expect(page.locator(".service-search a")).to_have_attribute("href", WHATSAPP)
        box.press("Escape")
        expect(box).to_have_value("")
        assert "zzzzzzzzz" not in page.url
    photos = page.get_by_test_id("service-photos")
    photos.scroll_into_view_if_needed()
    assert photos.evaluate("el=>el.nextElementSibling.matches('.faq')")
    for img, src in zip(photos.locator("img").all(), ["09", "toyota-1600"], strict=True):
        expect(img).to_have_attribute("src", f"/workshop/{src}.webp")
        img.scroll_into_view_if_needed()
        img.evaluate("el=>el.decode()")


def booking(page, lang, conflict=False):
    ui = page.get_by_test_id
    page.goto(SITE + "/layanan")
    ui("symptom-diagnosis").click()
    selected = ["diagnosis"]
    expect(ui("service-diagnosis")).to_have_attribute("aria-pressed", "true")
    ui("service-ecu").click()
    expect(ui("service-ecu")).to_have_attribute("aria-pressed", "true")
    ui("service-ecu").click()
    expect(ui("service-ecu")).to_have_attribute("aria-pressed", "false")
    if lang == "en":
        ui("service-tune").click()
        selected.append("tune")
    expect(page.locator(".estimate small")).to_contain_text(str(len(selected)))
    price = "Dikonfirmasi setelah pengecekan" if lang == "id" else "Confirmed after inspection"
    expect(page.locator(".estimate b")).to_have_text(price)
    expect(page.locator(".estimate")).to_be_in_viewport(ratio=0.99)
    ui("continue-booking").click()
    check_page(page, "booking-page")
    review = ui("booking-review")
    submit = ui("booking-submit-btn")
    if review.is_enabled():
        review.click()
    expect(submit).to_be_hidden()
    assert not page.evaluate("posts.length")
    fields = {"name": "Tes Lokal", "phone": "1234", "car-type": "Jazz", "year": "2018",
              "plate": "D 1234 QA", "notes": "Cek engine & RPM + getaran"}
    for field, value in fields.items():
        ui("booking-" + field).fill(value)
    ui("booking-car-brand").select_option(label="Honda")
    saturday = date.today() + timedelta(days=7 + (5 - date.today().weekday()) % 7)
    ui("booking-date").fill((saturday + timedelta(days=1)).isoformat())
    expect(ui("booking-time").locator("option")).to_have_count(1)
    ui("booking-date").fill(saturday.isoformat())
    time = ui("booking-time")
    assert "16:00" not in time.inner_text() and "15:00" not in time.inner_text()
    time.select_option("10:00")
    if review.is_enabled():
        review.click()
    expect(submit).to_be_hidden()
    ui("booking-phone").fill("081234567890")
    review.click()
    expect(submit).to_be_visible()
    expect(page.locator("main")).to_contain_text(fields["name"])
    assert not page.evaluate("posts.length")

    page.locator(".review button.secondary").click()
    ui("edit-services").click()
    expect(ui("service-diagnosis")).to_have_attribute("aria-pressed", "true")
    ui("booking-next").click()
    expect(time).to_have_value("10:00")
    expect(ui("booking-notes")).to_have_value(fields["notes"])
    review.click()
    if conflict:
        submit.click()
        wait_for_value(page, "posts.length === 1")
        page.evaluate("reply({},409)")
        expect(page.get_by_role("alert")).to_be_visible()
        expect(submit).to_be_disabled()
        expect(page.locator(".review a")).to_have_attribute("href", WHATSAPP)
        key = page.evaluate("posts[0].data.request_id")
        page.reload()
        assert page.evaluate("sessionStorage.getItem('tomspeed.pending')") == key
        expect(page.get_by_role("alert")).to_be_visible()
        return

    page.clock.install()
    for count, outcome in enumerate(("offline", "timeout", 422, 429, 503, "success"), 1):
        submit.evaluate("b => {b.click(); b.click()}")
        expect(submit).to_be_disabled()
        wait_for_value(page, "n => posts.length === n", count)
        if outcome == "offline":
            page.evaluate("disconnect()")
        elif isinstance(outcome, int):
            page.evaluate("status => reply({},status)", outcome)
        else:
            page.clock.fast_forward(65000)
            expect(submit).to_be_disabled()
            if outcome == "timeout":
                page.clock.fast_forward(40000)
            else:
                break
        expect(submit).to_be_enabled()
        expect(page.get_by_role("alert").first).to_be_visible()

    posts = page.evaluate("posts")
    assert len(posts) == 6 and all(post == posts[0] for post in posts)
    assert posts[0]["url"] == "/api/bookings"
    data = posts[0]["data"]
    assert UUID(data["request_id"]).version == 4
    assert sorted(data["jasa"]) == sorted(selected)
    assert data["tanggal"] == saturday.isoformat()
    assert data["waktu"] == "10:00" and data["tahun"] == 2018
    assert "total" not in data
    number = f"TS-{saturday:%Y%m%d}-007"
    items = [{"id": code, "nama": SERVICES[code], "harga": None} for code in selected]
    page.evaluate("result => reply(result,200)", {
        "id": "mock-booking", "nomor": number, "antrean": 7, "jasa": items, "total": None,
    })
    link = ui("whatsapp-confirm")
    expect(link).to_be_visible()
    href = link.get_attribute("href")
    assert href.split("?")[0] == WHATSAPP
    message = parse_qs(urlparse(href).query)["text"][0]
    for value in [number, "Tes Lokal", "081234567890", "Jazz", "Honda", "2018", "D 1234 QA",
                  "10:00", fields["notes"], saturday.strftime("%d/%m/%Y")]:
        assert value in message, value
    assert "ECU" not in message and "Rp 0" not in message
    if lang == "id":
        assert "antrean ke-7" in message.lower() and "Engine Check Trouble" in message
    else:
        assert "Fuel injection tune-up" in message and "Check engine diagnostics" in message
        assert "queue #7" in message
    assert message.count(price) == len(items) + 1
    ui("copy-message").click()
    wait_for_value(page, "message => window.copied === message", message)
    page.evaluate("() => {navigator.clipboard.writeText = async () => {throw Error('Denied')}}")
    ui("copy-message").click()
    wait_for_value(page, "window.getSelection().toString().includes('TS-')")
    assert page.evaluate("sessionStorage.getItem('tomspeed.pending')") is None
    assert "081234567890" not in page.url
    assert "081234567890" not in page.evaluate("JSON.stringify(localStorage)")


def public_html(browser):
    page = browser.new_page(java_script_enabled=False)
    page.route("**/*", site_only)
    for path in PATHS:
        response = page.goto(SITE + path, wait_until="domcontentloaded")
        assert response.status == 200
        expect(page.locator("main h1")).to_have_count(1)
        expect(page.locator("main h1")).to_be_visible()
        expect(page.locator("footer")).to_contain_text(ADDRESS)
        expect(page.locator("img:not([alt])")).to_have_count(0)
        schema = json.loads(page.locator('script[type="application/ld+json"]').text_content())
        assert schema["@type"] == "AutoRepair" and schema["hasMap"] == MAPS
        assert schema["telephone"] == "+62 22 6046910"
        assert schema["geo"]["latitude"] == -6.9292954 and schema["geo"]["longitude"] == 107.5876117
        assert schema["openingHours"] == ["Mo-Fr 08:00-17:00", "Sa 08:00-15:00"]
        assert not {"review", "aggregateRating"} & schema.keys()
        expect(page.locator('link[rel="canonical"]')).to_have_attribute("href", PUBLIC + path)
    sitemap = ElementTree.fromstring(page.request.get(SITE + "/sitemap.xml").body())
    assert sorted(n.text for n in sitemap.findall(".//{*}loc")) == sorted(PUBLIC + path for path in PATHS)
    page.close()


def run(browser, width, lang):
    mobile = width == 390
    page = browser.new_page(viewport={"width": width, "height": 844},
                            reduced_motion="reduce" if mobile else "no-preference",
                            is_mobile=mobile, has_touch=mobile, service_workers="block")
    page.set_default_timeout(12000)
    page.set_default_navigation_timeout(45000)
    page.route("**/*", site_only)
    page.add_init_script(MOCK_WRITES)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("response", lambda r: errors.append((r.url, r.status)) if r.status >= 400 else None)
    page.on("requestfailed", lambda r: errors.append((r.url, r.failure))
            if r.failure != "net::ERR_ABORTED" else None)
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    try:
        navigation(page, mobile, lang)
        for legacy in ["/cart", "/checkout", "/checkout/success", "/spare-parts"]:
            page.goto(SITE + legacy)
            expect(page).to_have_url(SITE + "/layanan")
        search(page, lang)
        contact(page)
        booking(page, lang)
        booking(page, lang, conflict=True)
        assert not errors, errors
    finally:
        if errors:
            print("Browser errors", errors[:5])
        page.close()
    print(f"{width}px {lang} passed", flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--production", action="store_true", help="Use the public site with simulated writes")
    parser.add_argument("--port", type=int, default=3011)
    args = parser.parse_args()
    SITE = PUBLIC if args.production else f"http://127.0.0.1:{args.port}"
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel="chrome")
        public_html(browser)
        for width in (390, 1440):
            for lang in ("id", "en"):
                run(browser, width, lang)
        browser.close()
