"""Pilihan ruang di denah, konflik sumber dan tautan luring."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
base = (root / 'index.html').as_uri()
errors = []


def exercise(browser, mobile):
    width, height = (390, 844) if mobile else (1366, 768)
    page = browser.new_page(viewport={'width': width, 'height': height}, offline=True,
                            has_touch=mobile, is_mobile=mobile,
                            reduced_motion='reduce' if mobile else 'no-preference')
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_default_timeout(6000)
    tap = page.tap if mobile else page.click
    page.goto(base)
    page.fill('#find', 'C2-')
    assert page.locator('#hits button').count() == 14
    page.fill('#find', 'B2-03')
    page.keyboard.press('Enter')
    assert page.inner_text('#title') == 'Ruang B2-03'
    tap('#chooseRoom')
    assert page.is_visible('#roomDialog')
    tap('#roomDialog [data-room="B2-04"]')
    assert page.url == base + '#lantai/B/2/B2-04'
    page.reload()
    assert page.inner_text('#title') == 'Ruang B2-04'
    page.close()


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('LK_CHROMIUM'))
    exercise(browser, False)
    exercise(browser, True)
    browser.close()
assert not errors, errors
