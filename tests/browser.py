"""Uji berkas hasil build tanpa server atau layanan peta."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
errors = []
shots = os.getenv("LK_SHOTS")
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv("LK_CHROMIUM"))
    for width, height in [(1366, 768), (390, 844)]:
        page = browser.new_page(viewport={"width": width, "height": height}, offline=True)
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto((root / 'index.html').as_uri())
        def snap(name):
            page.wait_for_timeout(120)
            if shots:
                page.screenshot(path=str(Path(shots) / f"{width}-{name}.png"))
        assert page.locator("#list button").count() == 11
        snap("awal")
        page.fill("#query", "zzz")
        assert "belum terdaftar" in page.inner_text("#list")
        snap("kosong")
        page.fill("#query", "FT D")
        assert page.locator("#list button").count() == 1
        page.locator("#list button").press("Enter")
        assert page.input_value("#start") == "ft-d"
        page.click("#example")
        assert "118 m" in page.inner_text("#measure")
        snap("contoh")
        page.click("#plus")
        assert "118 m" in page.inner_text("#measure")
        page.click("#fit")
        assert page.locator("#minus").is_disabled()
        snap("banding")
        page.select_option("#start","ft-d")
        assert not page.inner_text("#measure") and not page.input_value("#end")
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        # Exercise every pair at every zoom stopping point.
        assert page.evaluate("""() => {
          for (const p of locations) for (const q of locations) {
            if (p.id===q.id) continue;
            start.value=p.id; end.value=q.id;
            update();
            for (const z of [1,1.5,2,4]) {
              zoom=z; draw();
              const dots=[...plot.querySelectorAll('circle[r="11"]')];
              if (dots.length!==2 || dots.some(c=>c.cx.baseVal.value<11 ||
                  c.cx.baseVal.value>plot.clientWidth-11 ||
                  c.cy.baseVal.value<11 || c.cy.baseVal.value>plot.clientHeight-11)) return false;
            }
          }
          return true;
        }""")
        print(f"{width}×{height} OK · pencarian, gagal, keyboard, pembanding, 110 pasangan × 4 zoom")
        page.close()
    browser.close()
assert not errors, errors
