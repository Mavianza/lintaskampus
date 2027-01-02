"""Tautan bagikan, tombol Kembali dan cadangan luring demo, lewat server lokal."""
import os
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
errors = []


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=str(root)))
threading.Thread(target=server.serve_forever, daemon=True).start()
web = f'http://127.0.0.1:{server.server_port}/index.html'

with sync_playwright() as p:
    engine = os.getenv('LK_BROWSER', 'chromium')
    browser = p[engine].launch(executable_path=os.getenv('LK_' + engine.upper()))
    print(engine, browser.version)
    for base in [web, (root / 'index.html').as_uri()]:
        for width, height in [(1366, 768), (390, 844), (320, 640)]:
            context = browser.new_context(viewport={'width': width, 'height': height},
                                          reduced_motion='reduce', service_workers='block')
            page = context.new_page()
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.set_default_timeout(6000)

            def title():
                return page.inner_text('#title')

            def hashed():
                return page.evaluate('location.hash')

            def back():
                page.evaluate('setTimeout(()=>history.back())')
                page.wait_for_timeout(150)

            def fresh(suffix):
                page.goto('about:blank')
                page.goto(base + suffix)

            page.goto('about:blank')
            page.goto(base)
            assert hashed() == '' and page.is_visible('#share')
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')

            # Kembali turun satu tingkat, lalu keluar hanya dari ikhtisar.
            page.click('#ft-b')
            assert hashed().startswith('#ft-b/')
            page.click('#cut')
            assert hashed() == '#lantai/B/1'
            back()
            assert page.is_hidden('#inside') and title() == 'Gedung B'
            back()
            assert title() == 'Fakultas Teknik' and hashed() == ''
            assert page.url.startswith(base)
            page.click('#sky')
            assert hashed() == '#atas'
            back()
            assert page.get_attribute('#sky', 'aria-pressed') == 'false'
            page.click('#openAtlas')
            page.select_option('#end', 'ft-d')
            assert hashed() == '#lokasi/ft-b/ft-d'
            back()
            assert page.is_hidden('#atlas') and hashed() == ''
            page.click('#primary')
            assert hashed() == '#tur'
            back()
            assert title() == 'Fakultas Teknik'
            # Dialog yang terbuka ditutup lebih dulu, layar di bawahnya tetap.
            page.click('#ft-b')
            page.click('#orbit')
            back()
            assert page.is_hidden('#orbitDialog') and title() == 'Gedung B'
            back()
            assert title() == 'Fakultas Teknik'
            back()
            page.wait_for_url('about:blank')

            # Muat dari tautan, lalu Kembali tetap di dalam aplikasi.
            fresh('#lantai/B/2/B2-05')
            assert title() == 'Ruang B2-05' and hashed() == '#lantai/B/2/B2-05'
            page.reload()
            assert title() == 'Ruang B2-05'
            back()
            assert page.is_hidden('#inside') and page.url.startswith(base)
            fresh('#ft-b/270/16')
            assert title() == 'Gedung B' and 'pos satpam' in page.inner_text('#copy')
            fresh('#lantai/C/2/C3')
            assert page.locator('#blocks [aria-pressed=true]').inner_text() == 'C3'
            fresh('#lokasi/ft-b/ft-d')
            assert page.is_visible('#atlas') and '118 m' in page.inner_text('#measure')
            # Tautan baru di tab yang sama mengganti layar, termasuk dari daftar lokasi.
            page.evaluate("location.hash='#ft-d'")
            page.wait_for_timeout(150)
            assert page.is_hidden('#atlas') and title() == 'Gedung D'
            # Gagal: tautan asing membuka ikhtisar tanpa galat.
            for bad in ['#ft-z', '#lantai/B/9', '#%E0%A4%A', '#keliling/ft-c/270/0', '#keliling/ft-b/90/101']:
                fresh(bad)
                assert title() == 'Fakultas Teknik' and hashed() == '' and page.is_hidden('#orbitDialog'), bad

            # Bagikan: berkas lokal memberi alamat demo, server memberi alamat sendiri.
            fresh('#lantai/A/2')
            page.evaluate("""() => {
                navigator.share=undefined;
                Object.defineProperty(navigator,'clipboard',{configurable:true,
                  value:{writeText:async s=>{window.copied=s}}});
            }""")
            page.click('#share')
            expected = base if base.startswith('http') else 'https://mavianza.github.io/lintaskampus/'
            assert page.evaluate('window.copied') == expected + '#lantai/A/2'
            assert page.is_visible('#toast') and page.inner_text('#toast') == 'Tautan disalin'

            # Dari ikhtisar, Kembali harus menutup Keliling 3D meski kamera sudah berubah.
            fresh('')
            page.click('#orbit')
            page.select_option('#orbitBearing', 'pos')
            assert hashed() == '#keliling/ft-b/270/0'
            back()
            assert page.url == base and page.is_hidden('#orbitDialog')
            # Tautan yang ditempel di tab yang sama tidak boleh menjebak Kembali.
            page.evaluate("location.hash='#keliling/ft-b/270/0'")
            page.wait_for_selector('#orbitDialog')
            back()
            assert page.url == base and page.is_hidden('#orbitDialog')
            page.evaluate('setTimeout(()=>history.forward())')
            page.wait_for_selector('#orbitDialog')
            assert page.is_visible('#orbitDialog') and page.input_value('#orbitBearing') == 'pos'
            assert 'timur' in page.inner_text('#orbitTitle')
            page.evaluate("""() => {
                Object.defineProperty(navigator,'clipboard',{configurable:true,
                  value:{writeText:async s=>{window.copied=s}}});
            }""")
            page.locator('#shareOrbit').press('Enter')
            assert page.evaluate('window.copied') == expected + '#keliling/ft-b/270/0'
            assert page.inner_text('#orbitToast') == 'Tautan disalin'
            page.click('#aerial')
            page.click('#orbitChoices [data-model=ft-d]')
            page.reload()
            assert page.is_visible('#orbitDialog') and hashed() == '#keliling/ft-d/270/100'
            assert page.get_attribute('#aerial', 'aria-pressed') == 'true'
            assert 'OSM' in page.inner_text('#orbitCue')
            back()
            assert page.url == base and page.is_hidden('#orbitDialog')
            assert page.evaluate('document.activeElement.id') == 'orbit'
            fresh('#keliling/ft-a/150.375/37.5')
            page.keyboard.press('ArrowUp')
            assert hashed() == '#keliling/ft-a/150.375/62.5'
            page.keyboard.press('Home')
            assert hashed() == '#keliling/ft-a/150.375/37.5'
            page.click('#applyOrbit')
            assert hashed().startswith('#ft-a/') and title() == 'Gedung A'
            context.close()
            print(f'{width}×{height} {base.split(":")[0]} tautan, Kembali dan Bagikan OK')

    # Demo web: setelah satu kunjungan, halaman tetap terbuka saat luring.
    context = browser.new_context()
    page = context.new_page()
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(web)
    page.evaluate('navigator.serviceWorker.ready')
    page.reload()
    page.wait_for_function('navigator.serviceWorker.controller !== null')
    server.shutdown()
    server.server_close()
    # WebKit memblokir muat ulang sebelum service worker saat set_offline aktif.
    # Server yang sudah dimatikan tetap memaksa penggunaan salinan lokal.
    if engine != 'webkit':
        context.set_offline(True)
    page.goto(web + '#ft-b')
    page.wait_for_selector('#title:text-is("Gedung B")')
    page.reload()
    assert page.inner_text('#title') == 'Gedung B'
    page.goto(web + '#keliling/ft-b/90/0')
    page.wait_for_selector('#orbitDialog')
    page.reload()
    assert page.is_visible('#orbitDialog') and page.input_value('#orbitBearing') == 'motor'
    print('Cadangan luring demo OK')
    browser.close()
assert not errors, errors
