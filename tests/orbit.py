"""Uji Keliling 3D di Chromium luring, termasuk sentuh, keyboard dan interupsi."""
import json
import math
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
shots = os.getenv('LK_SHOTS')
errors = []
sizes = [(320, 640), (360, 740), (375, 667), (390, 844), (412, 701), (640, 700),
         (641, 700), (768, 1024), (844, 390), (901, 681), (1024, 768), (1366, 768)]


def exercise(browser, mobile):
    width, height = (390, 844) if mobile else (1366, 768)
    page = browser.new_page(viewport={'width': width, 'height': height}, offline=True,
                            reduced_motion='reduce' if mobile else 'no-preference',
                            device_scale_factor=2 if mobile else 1, has_touch=mobile, is_mobile=mobile)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_default_timeout(7000)
    page.goto((root / 'index.html').as_uri())
    tap = page.tap if mobile else page.click
    art = page.locator('#orbitArt')
    choose = '#orbitChoices [data-model=ft-{}]'

    def camera():
        page.wait_for_function('document.querySelector("#scene").dataset.moving==="no"')
        return json.loads(page.get_attribute('#scene', 'data-camera'))

    def view():
        page.wait_for_function('document.querySelector("#orbitArt").dataset.moving==="no"')
        return json.loads(art.get_attribute('data-view'))

    def check_link(pose):
        mode, model, angle, lift = page.url.split('#')[1].split('/')
        assert mode == 'keliling' and model == pose['id']
        assert abs(math.remainder(float(angle) - math.degrees(pose['angle']), 360)) < .00001
        assert abs(float(lift)/100 - pose['lift']) < 1e-7

    def snap(name):
        if shots:
            page.mouse.move(1, 1)
            page.wait_for_timeout(90)
            page.screenshot(path=str(Path(shots) / f'{width}-orbit-{name}.png'), scale='css')

    def gesture():
        box = art.bounding_box()
        x, y = box['width'] * .35, box['y'] + box['height'] * .3
        if mobile:
            cdp = page.context.new_cdp_session(page)
            for i in range(7):
                cdp.send('Input.dispatchTouchEvent', {
                    'type': 'touchMove' if i else 'touchStart',
                    'touchPoints': [{'x': x + 12*i, 'y': y + 15*i}]})
            cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
            cdp.detach()
        else:
            page.mouse.move(x, y)
            page.mouse.down()
            page.mouse.move(x + 72, y + 90, steps=6)
            page.mouse.up()
        page.wait_for_function('JSON.parse(document.querySelector("#orbitArt").dataset.view).lift>0')

    original = camera()
    snap('awal')
    tap('#orbit')
    start = view()
    check_link(start)
    entries = page.evaluate('history.length')
    assert start['id'] == 'ft-b' and start['lift'] == 0
    assert 'tenggara' in page.inner_text('#orbitTitle') and 'halaman' in page.inner_text('#orbitCue')
    assert art.evaluate('el=>el===document.activeElement')
    assert page.input_value('#orbitBearing') == 'halaman'
    snap('b')
    tap('#aerial')
    if mobile:
        assert art.get_attribute('data-moving') == 'no'
    assert view()['lift'] == 1
    assert page.input_value('#orbitBearing') == ''
    snap('udara')
    for code in ['a', 'd']:
        tap(choose.format(code))
        assert view() == dict(start, id='ft-' + code, lift=1)
        assert page.get_attribute(choose.format(code), 'aria-pressed') == 'true'
        if code == 'd':
            assert 'OSM' in page.inner_text('#orbitCue')
        snap(code + '-atas')
        tap('#eyeLevel')
        assert view() == dict(start, id='ft-' + code)
        snap(code)
        tap('#aerial')
        view()
    page.keyboard.press('Home')
    assert view() == start
    gesture()
    moved = view()
    check_link(moved)
    assert moved['angle'] > start['angle'] and 0 < moved['lift'] < 1
    assert page.input_value('#orbitBearing') == ''
    snap('geser')
    if mobile:
        # Di Chromium 151, ketukan segera setelah usapan cepat menghasilkan touchend tanpa click.
        page.wait_for_timeout(400)
        # Simulasi API sistem. Membatalkan berbagi tidak boleh menyalin diam-diam.
        page.evaluate("""() => {
            window.shares=[];
            navigator.share=async data=>{
                window.shares.push(data.url);
                if(window.shareError)throw new DOMException('Gagal',window.shareError);
            };
            Object.defineProperty(navigator,'clipboard',{configurable:true,
              value:{writeText:async s=>{window.copied=s}}});
        }""")
        tap('#shareOrbit')
        url = 'https://mavianza.github.io/lintaskampus/#' + page.url.split('#')[1]
        page.wait_for_function('window.shares.length===1')
        assert page.evaluate('window.shares') == [url]
        page.evaluate("window.shareError='AbortError'")
        tap('#shareOrbit')
        page.wait_for_function('window.shares.length===2')
        assert page.evaluate('window.copied') is None and page.is_hidden('#orbitToast')
        page.evaluate("window.shareError='NotAllowedError'")
        tap('#shareOrbit')
        page.wait_for_selector('#orbitToast')
        assert page.evaluate('window.copied') == url
        snap('bagikan')
        page.evaluate("navigator.clipboard.writeText=async()=>{throw Error('Ditolak')}; void 0")
        prompts = []
        page.once('dialog', lambda dialog: (prompts.append(dialog.default_value), dialog.dismiss()))
        tap('#shareOrbit')
        page.wait_for_function('window.shares.length===4')
        assert prompts == [url] and page.is_hidden('#orbitToast')
        assert page.evaluate('window.shares') == [url]*4
        assert view() == moved
    for key, code, side, cue in [('pos', 'b', 'timur', 'kananmu'),
                                 ('motor', 'b', 'barat', 'kirimu'),
                                 ('mobil', 'a', 'timur', 'perkiraan'),
                                 ('halaman', 'b', 'tenggara', '2024')]:
        page.select_option('#orbitBearing', key)
        current = view()
        check_link(current)
        assert current['id'] == 'ft-' + code and current['lift'] == 0
        assert page.input_value('#orbitBearing') == key
        assert side in page.inner_text('#orbitTitle') and cue in page.inner_text('#orbitCue')
        snap(key)
    page.focus('#orbitBearing')
    page.keyboard.press('ArrowDown')
    assert view()['id'] == 'ft-a' and page.input_value('#orbitBearing') == 'mobil'
    tap('#resetOrbit')
    assert view() == start
    page.keyboard.press('ArrowLeft')
    assert math.isclose(view()['angle'], start['angle'] + math.pi/6)
    page.keyboard.press('ArrowUp')
    assert view()['lift'] == .25
    snap('serong')
    page.keyboard.press('ArrowDown')
    assert view()['lift'] == 0
    page.keyboard.press('ArrowRight')
    assert math.isclose(view()['angle'], start['angle'])
    tap('#closeOrbit')
    page.wait_for_function("!location.hash")
    assert page.evaluate('history.length') == entries
    assert camera() == original
    assert page.evaluate('document.activeElement.id') == 'orbit'

    # Bentuk ikhtisar yang berbeda dari awal. Membatalkan tidak boleh me-reset peta.
    page.locator('#scene').press('ArrowLeft')
    page.locator('#scene').press('+')
    saved = camera()
    assert saved != original
    page.locator('#orbit').press('Enter')
    if not mobile:
        # Interupsi dari event loop yang sama agar uji tidak bergantung kecepatan mesin.
        half = page.evaluate("""async () => {
            const art=document.querySelector('#orbitArt');
            document.querySelector('#aerial').click();
            await new Promise(requestAnimationFrame);
            const v=JSON.parse(art.dataset.view);
            const moving=art.dataset.moving;
            document.querySelector('[data-model="ft-d"]').click();
            return [v,moving];
        }""")
        assert half[1] == 'yes'
        page.wait_for_timeout(510)
        assert view() == dict(half[0], id='ft-d')
        check_link(view())
    tap('#orbitLeft')
    page.keyboard.press('Escape')
    assert page.is_hidden('#orbitDialog') and camera() == saved
    tap('#orbit')
    assert view() == start
    tap(choose.format('d'))
    tap('#orbitRight')
    tap('#aerial')
    target = view()
    assert math.isclose(target['angle'], start['angle'] - math.pi/6) and target['lift'] == 1
    tap('#applyOrbit')
    scene = camera()
    assert '#ft-d/' in page.url
    assert scene['focus'] == 'ft-d' and math.isclose(scene['pitch'], .86)
    assert math.isclose(math.cos(scene['angle'] - target['angle']), 1)
    assert 'OSM' in page.inner_text('#copy')
    snap('peta')
    tap('#orbit')
    assert view()['lift'] == target['lift'] and view()['id'] == target['id']
    assert math.isclose(math.cos(view()['angle'] - target['angle']), 1)
    tap('#closeOrbit')
    assert camera() == scene
    tap('#leave')
    assert camera() == saved
    tap('#home')
    camera()
    tap('#sky')
    top = camera()
    tap('#orbit')
    assert view()['lift'] == 1
    tap('#eyeLevel')
    view()
    tap('#closeOrbit')
    assert camera() == top
    tap('#sky')
    camera()
    for code in ['b', 'd']:
        page.fill('#find', 'FT ' + code.upper())
        page.keyboard.press('Enter')
        focused = camera()
        assert focused['focus'] == 'ft-' + code
        tap('#orbit')
        assert view()['id'] == focused['focus'] and math.isclose(view()['angle'], focused['angle'])
        tap(choose.format('a'))
        page.keyboard.press('Escape')
        assert camera() == focused
        tap('#leave')
        camera()
    print(f'{width}×{height} · perspektif, gerakan, keyboard, FT B/D, kembali dan interupsi OK')
    if mobile:
        tap('#orbit')
        for w, h in sizes:
            page.set_viewport_size({'width': w, 'height': h})
            for code in ('a', 'b', 'd'):
                tap(choose.format(code))
                assert page.evaluate("""() => {
                    const dialog=document.querySelector('#orbitDialog');
                    const canvas=document.querySelector('#orbitArt');
                    return dialog.scrollWidth===dialog.clientWidth &&
                      dialog.scrollHeight===dialog.clientHeight && canvas.clientHeight>=125 &&
                      [...dialog.querySelectorAll('button,select')].every(el=>{
                        const r=el.getBoundingClientRect();
                        return r.width>=44 && r.height>=44 && r.bottom<=innerHeight &&
                            el.scrollWidth<=el.clientWidth &&
                            el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
                      });
                }"""), (w, h, code)
        print(f'Kontrol pada {len(sizes)} ukuran untuk A/B/D OK')
    page.close()


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('LK_CHROMIUM'))
    print('Chromium', browser.version)
    exercise(browser, False)
    exercise(browser, True)
    browser.close()
assert not errors, errors
