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
        page.set_default_timeout(3500)
        page.emulate_media(reduced_motion="reduce" if width<500 else "no-preference")
        def camera():
            return page.locator('#scene').get_attribute('data-camera')
        def click(selector):
            page.click(selector)
            page.wait_for_timeout(590 if width>500 else 20)
        snap("jelajah")
        assert page.is_visible('#ft-b') and page.is_visible('#ft-d')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        initial=camera()
        if width<500:
            for _ in range(8):
                click('#turn')
                assert page.evaluate("""() => ['ft-b','ft-d'].every(id=>{
                  const el=document.getElementById(id);
                  const b=el.getBoundingClientRect();
                  return !el.hidden && b.left>=0 && b.right<=innerWidth &&
                    document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)===el;
                })""")
            snap("putar")
            click('#home')
        page.locator('#scene').press('ArrowLeft')
        page.locator('#scene').press('+')
        click('#turn')
        saved=camera()
        assert saved!=initial
        page.locator('#compare').press('Enter')
        assert page.input_value('#start')=='ft-b' and page.input_value('#end')=='ft-d'
        assert '118 m' in page.inner_text('#measure')
        page.keyboard.press('Escape')
        assert page.is_visible('#scene') and camera()==saved
        click('#primary')
        assert page.is_hidden('#compare')
        click('#primary')
        assert page.inner_text('#title')=='Gedung B'
        snap('barat')
        click('#primary')
        assert page.inner_text('#title')=='Gedung D'
        snap('utara')
        click('#primary')
        assert saved==camera()
        click('#home')
        assert camera()==initial
        page.fill('#find','xyz')
        assert 'Belum ada hasil' in page.inner_text('#hits')
        snap('gagal')
        page.keyboard.press('Escape')
        assert camera()==initial
        for letter in ['B','D']:
            page.fill('#find','FT '+letter)
            assert page.locator('#hits button').count()==1
            page.keyboard.press('Enter')
            page.wait_for_timeout(600 if width>500 else 30)
            assert page.inner_text('#title')=='Gedung '+letter
            snap('ft-'+letter)
            before=camera()
            click('#cut')
            snap('pola-'+letter)
            assert 'Skema' in page.inner_text('#copy')
            cut=camera()
            click('#primary')
            click('#leave')
            assert camera()==cut and page.get_attribute('#cut','aria-pressed')=='true'
            click('#cut')
            assert before==camera()
        click('#about')
        assert page.is_visible('#evidence')
        page.keyboard.press('Escape')
        page.fill('#find','perpus')
        page.keyboard.press('Enter')
        assert page.is_visible('#atlas')
        click('#backScene')
        assert before==camera()
        click('#openAtlas')
        print(f"{width}×{height} · tur, kamera, maket, lantai, pencarian dan kembali OK")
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
