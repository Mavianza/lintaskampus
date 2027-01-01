"""Uji perjalanan maket → tampak tegak → skema dan pencarian balik secara luring."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
models = json.loads((root / 'data/ft.json').read_text(encoding='utf8'))
errors = []
shots = os.getenv("LK_SHOTS")
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv("LK_CHROMIUM"))
    print("Chromium", browser.version)
    for w,h in [(1366,768),(390,844)]:
        mobile = w < 500
        page = browser.new_page(viewport={"width":w,"height":h}, offline=True,
                                has_touch=mobile, is_mobile=mobile,
                                device_scale_factor=2 if mobile else 1,
                                reduced_motion="reduce" if mobile else "no-preference")
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.set_default_timeout(5500)
        page.goto((root / 'index.html').as_uri())

        def snap(name):
            if shots:
                page.mouse.move(1,1)
                page.wait_for_timeout(180)
                page.screenshot(path=str(Path(shots)/f"{w}-fasad-{name}.png"),scale="css")

        def shot_camera():
            return page.get_attribute('#scene','data-camera')

        def press(selector):
            (page.tap if mobile else page.click)(selector)
            page.wait_for_function("document.querySelector('#scene').dataset.moving==='no'")

        def enter(text):
            page.fill('#find',text)
            page.keyboard.press('Enter')

        def check_level(n):
            assert page.get_attribute('#storeys [aria-pressed=true]','data-floor')==str(n)
            assert page.inner_text('#openPlan')==f'Buka skema lantai {n}'

        def point(m,side,z):
            # Ketuk garis tengah fasad pada tinggi z, diukur dari kaki maket.
            r=page.locator('#elevationArt').bounding_box()
            across=m['depth'] if side%2 else m['width']
            high=m['floors']*4+m['roof']
            sc=min((r['width']-58)/(across+4),(r['height']-18)/high)
            x=r['x']+r['width']/2+10
            y=r['y']+r['height']/2+(high/2-z)*sc
            (page.touchscreen.tap if mobile else page.mouse.click)(x,y)

        snap('awal')
        page.locator('#scene').press('ArrowLeft')
        page.locator('#scene').press('+')
        original=shot_camera()
        for m in models:
            code=m['id'][-1].upper()
            press('#'+m['id'])
            if code=='B':
                snap('maket')
            for side in range(4):
                press(f'#sides [data-side="{side}"]')
                outside=shot_camera()
                press('#frontView')
                assert page.inner_text('#faceTitle')=='Fasad Gedung '+code
                assert page.get_attribute(f'#faceSides button:nth-child({side+1})','aria-pressed')=='true'
                if code=='D':
                    assert 'C' in page.inner_text('#faceLimit')
                for n in reversed(range(1,m['floors']+1)):
                    point(m,side,4*n-1.35)
                    check_level(n)
                    if (code,side,n) in [('B',0,2), ('A',0,2), ('B',3,2), ('D',0,3)]:
                        snap(f'{code}{n}-{side}')
                point(m,side,m['floors']*4+m['roof']-1)
                check_level(1)
                page.keyboard.press('Escape')
                assert page.is_hidden('#elevation') and shot_camera()==outside
                if not mobile:
                    assert page.evaluate("document.activeElement.id==='frontView'")
            for n in range(1,m['floors']+1):
                press('#frontView')
                for _ in range(n-1):
                    page.keyboard.press('ArrowUp')
                check_level(n)
                press('#openPlan')
                assert page.get_attribute('#stack','data-wing')==code
                assert page.get_attribute('#stack [aria-pressed=true]','data-level')==str(n)
                assert page.evaluate("document.activeElement.matches('#stack [aria-pressed=true]')")
                press('#cut')
                assert shot_camera()==outside
            press('#leave')
            assert shot_camera()==original

        # Dari kode resmi ke fasad, lalu skema lain. Jangan bawa kode lama ke tingkat baru.
        page.fill('#find','B2-0')
        assert page.locator('#hits button').count()==5
        snap('pilih')
        page.keyboard.press('Enter')
        assert page.is_hidden('#inside') and 'B2-01' in page.locator(':focus').inner_text()
        for _ in range(4):
            page.keyboard.press('ArrowDown')
        page.keyboard.press('Enter')
        assert page.inner_text('#title')=='Ruang B2-05'
        snap('pencarian')
        press('#fromLevel')
        check_level(2)
        assert page.inner_text('#roomList mark')=='B2-05'
        snap('kode')
        page.locator('#faceSides button').first.press('ArrowLeft')
        assert page.inner_text('#faceSides [aria-pressed=true]')=='Timur'
        check_level(2)
        snap('kode-timur')
        press('#storeys [data-floor="3"]')
        assert page.is_hidden('#roomList mark')
        press('#openPlan')
        assert page.inner_text('#title')=='Lab Elektro'
        snap('skema')
        press('#cut')
        assert shot_camera()==original
        enter('B2-06')
        assert 'Belum ada hasil' in page.inner_text('#hits')
        assert shot_camera()==original and page.is_hidden('#inside')
        snap('gagal')
        enter('C1-01')
        assert 'Prasarana' in page.inner_text('#copy') and page.is_hidden('#fromLevel')
        enter('D3-01 (C)')
        assert page.inner_text('#title')=='Ruang D3-01 (C)'
        press('#fromLevel')
        check_level(3)
        assert page.inner_text('#roomList mark')=='D3-01 (C)'
        press('#closeFace')
        assert page.is_visible('#inside') and page.inner_text('#title')=='Ruang D3-01 (C)'
        print(f'{w}×{h} · 40 ketukan lantai, 12 ketukan atap, 10 skema, kamera, kode, konflik dan Esc OK')
        page.close()

    page=browser.new_page(offline=True,reduced_motion='reduce',has_touch=True,is_mobile=True)
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto((root / 'index.html').as_uri())
    page.fill('#find','D3-02')
    page.keyboard.press('Enter')
    page.tap('#fromLevel')
    sizes=[(320,640),(360,740),(375,667),(390,844),(412,701),(414,896),
           (701,620),(768,1024),(800,760),(901,681),(1024,768),(1366,768)]
    for width,height in sizes:
        page.set_viewport_size({'width':width,'height':height})
        page.wait_for_timeout(75)
        assert page.evaluate("""() => {
          const d=document.querySelector('#elevation');
          return d.scrollWidth===d.clientWidth && d.scrollHeight===d.clientHeight &&
            [...d.querySelectorAll('button')].every(el=>{
              const r=el.getBoundingClientRect();
              return r.width>=44 && r.height>=40 && r.bottom<=innerHeight &&
                el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
            });
          }"""), (width,height,page.evaluate("() => {const d=document.querySelector('#elevation');return [d.clientWidth,d.scrollWidth,d.clientHeight,d.scrollHeight]}"))
    print("Fasad D empat lantai di 12 ukuran tanpa gulir OK")
    assert not errors, errors
    browser.close()
