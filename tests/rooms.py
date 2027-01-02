"""Pilihan ruang di denah, konflik sumber dan tautan berkas lokal."""
import json
import os
from pathlib import Path
from urllib.parse import unquote
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
base = (root / 'index.html').as_uri()
wings = json.loads((root / 'data/levels.json').read_text())
engine = os.getenv('LK_BROWSER', 'chromium')
errors = []


def enter(page, text):
    page.fill('#find', text)
    page.keyboard.press('Enter')


def exercise(browser, mobile):
    width, height = (390, 844) if mobile else (1366, 768)
    page = browser.new_page(viewport={'width': width, 'height': height}, offline=engine != 'webkit',
                            has_touch=mobile, is_mobile=mobile and engine != 'firefox',
                            reduced_motion='reduce' if mobile else 'no-preference')
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_default_timeout(6000)
    tap = page.tap if mobile else page.click
    page.goto(base)
    enter(page, 'C2-')
    assert page.locator('#hits button').count() == 14
    assert 'C2-01' in page.inner_text(':focus')
    page.keyboard.press('ArrowDown')
    page.keyboard.press('Enter')
    assert page.inner_text('#title') == 'Ruang C2-02'
    current = page.url
    page.press('#chooseRoom', 'Enter')
    assert page.get_attribute(':focus', 'data-room') == 'C2-02'
    page.press('#roomBlocks [data-block=C2]', 'Enter')
    assert '10A' in page.inner_text('#roomLimit')
    page.keyboard.press('Escape')
    page.wait_for_selector('#roomDialog', state='hidden')
    assert page.url == current and page.is_visible('#chooseRoom:focus')
    tap('#chooseRoom')
    tap('#roomBlocks [data-block=C1]')
    page.evaluate('setTimeout(()=>history.back())')
    page.wait_for_selector('#roomDialog', state='hidden')
    assert page.url == current and page.inner_text('#title') == 'Ruang C2-02'
    for query in ['C2-10A', 'C2-10B', 'C2-99']:
        enter(page, query)
        assert ('10A' if query.endswith(('A', 'B')) else 'Belum ada hasil') in page.inner_text('#hits')
        assert not page.locator('#hits button').count() and page.url == current
    enter(page, 'B2-03')
    assert page.inner_text('#title') == 'Ruang B2-03'
    tap('#chooseRoom')
    tap('#roomDialog [data-room="B2-04"]')
    assert page.url == base + '#lantai/B/2/B2-04'
    page.reload()
    assert page.inner_text('#title') == 'Ruang B2-04'

    # Lewat tombol gedung dan tingkat, termasuk tingkat tanpa kode.
    count = 0
    for wing in wings:
        code = wing['code']
        tap(f'#wings [data-wing={code}]')
        for level, floor in enumerate(wing['floors'], 1):
            tap(f'#stack [data-level="{level}"] > span')
            parts = [p for p in floor.get('blocks', [floor]) if p.get('rooms')]
            assert page.is_visible('#chooseRoom') == bool(parts), (code, level)
            for part in parts:
                for room in part['rooms']:
                    tap('#chooseRoom')
                    if len(parts) > 1:
                        tap(f'#roomBlocks [data-block={part["id"]}]')
                    item = f'[data-room="{room}"]'
                    placed = room.startswith('C') or (room.startswith('B2') and room != 'B2-05')
                    assert page.is_visible(('.roomDrawing ' if placed else '.roomCodes ') + item), room
                    if room == 'C2-10':
                        assert '2 ruang' in page.inner_text(item)
                    tap(item)
                    assert page.is_hidden('#roomDialog') and page.is_visible('#chooseRoom:focus')
                    assert page.inner_text('#title') == 'Ruang ' + room
                    assert unquote(page.url) == f'{base}#lantai/{code}/{level}/{room}', page.url
                    if 'id' in part:
                        assert page.get_attribute('#blocks [aria-pressed=true]', 'data-block') == part['id']
                    note = page.inner_text('#copy')
                    if not placed:
                        assert 'belum diketahui' in note
                    elif room == 'C1-01':
                        assert 'Prasarana' in note and 'lantai 2' in note
                    elif room == 'C2-10':
                        assert 'dua ruang' in note
                    else:
                        assert 'deret' in note
                    count += 1
    assert count == 37
    print(f'{width}×{height} · {count} kode, 12 lantai, konflik, keyboard, Kembali dan tautan OK')
    page.close()


def layout(browser):
    page = browser.new_page(reduced_motion='reduce', offline=engine != 'webkit')
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(base)
    sizes = [(320, 640), (360, 740), (375, 667), (390, 844), (412, 701), (414, 896),
             (568, 320), (740, 360), (844, 390), (701, 620), (768, 1024), (800, 760),
             (901, 681), (1024, 768), (1366, 768)]
    for room in ['B2-05', 'B3-06', 'C1-01', 'C2-01', 'C2-10', 'D3-01']:
        enter(page, room)
        page.click('#chooseRoom')
        for w, h in sizes:
            page.set_viewport_size({'width': w, 'height': h})
            assert page.evaluate("""() => {
              const d=document.querySelector('#roomDialog');
              return d.scrollWidth<=d.clientWidth && d.scrollHeight<=d.clientHeight &&
                [...d.querySelectorAll('button')].every(el=>{
                  const r=el.getBoundingClientRect();
                  return r.width>=44 && r.height>=44 && el.scrollWidth<=el.clientWidth &&
                    el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
                });
            }"""), (room, w, h)
        page.click('#closeRooms')
    print(f'Pemilih ruang di {len(sizes)} ukuran, tombol 44 px dan tanpa gulir OK')
    page.close()


with sync_playwright() as p:
    browser = p[engine].launch(executable_path=os.getenv('LK_' + engine.upper()))
    print(engine, browser.version)
    exercise(browser, False)
    exercise(browser, True)
    layout(browser)
    browser.close()
assert not errors, errors
