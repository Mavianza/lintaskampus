"""Simulasi sentuhan dan perubahan ukuran saat kompas terbuka, tanpa jaringan."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

sizes = [(320, 640), (360, 740), (375, 667), (393, 852), (414, 896), (412, 701),
         (700, 820), (701, 620), (768, 1024), (901, 681), (1024, 768), (1366, 768)]
phone = {"width": 390, "height": 844}
errors = []
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv("LK_CHROMIUM"))
    page = browser.new_page(viewport=phone, offline=True, has_touch=True,
                            is_mobile=True, reduced_motion="reduce")
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(8000)
    page.goto((Path(__file__).resolve().parents[1] / 'index.html').as_uri())
    page.tap('#guide')
    for width, height in sizes:
        page.set_viewport_size({'width': width, 'height': height})
        assert page.evaluate("""() => {
            const dialog=document.querySelector('#guideDialog');
            return dialog.scrollWidth===dialog.clientWidth && dialog.scrollHeight===dialog.clientHeight &&
              [...dialog.querySelectorAll('button,label')].every(el=>{
                const r=el.getBoundingClientRect();
                return r.width>=44 && r.height>=44 && r.bottom<=innerHeight &&
                  el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
              })
        }"""), (width, height)
    page.set_viewport_size(phone)
    page.tap('#choices input[value=halaman]')
    page.tap('#applyBearing')
    assert 'tenggara' in page.inner_text('#copy')
    page.tap('#across')
    assert page.inner_text('#title') == 'Gedung A'
    page.tap('#leave')
    assert page.inner_text('#title') == 'Fakultas Teknik'
    page.fill('#find', 'parkir')
    page.tap('#hits button:has-text("Parkir motor")')
    assert 'parkir motor' in page.inner_text('#copy')
    browser.close()
assert not errors, errors
print(f"Kompas FT pada {len(sizes)} ukuran dan interaksi sentuh 390×844 OK")
