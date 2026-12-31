"""Uji berkas hasil build tanpa server atau layanan peta."""
import os
import json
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
        page.set_default_timeout(5500)
        page.emulate_media(reduced_motion="reduce" if width<500 else "no-preference")
        def camera():
            return page.locator('#scene').get_attribute('data-camera')
        def click(selector):
            page.click(selector)
            page.wait_for_function("document.querySelector('#scene').dataset.moving!=='yes'")
        def selected(code,n):
            return (page.get_attribute('#stack','data-wing')==code and
                    page.locator('#stack [aria-pressed=true]').count()==1 and
                    page.get_attribute('#stack [aria-pressed=true]','data-level')==str(n))

        def block(n,code):
            return (selected('C',n) and page.is_hidden('#leave') and page.is_hidden('#locator')
                    and page.locator('#blocks [aria-pressed=true]').inner_text()==code
                    and f'BLOK {code}' in page.inner_text('#eyebrow').upper()
                    and 'Posisi C belum pasti' in page.inner_text('#notice'))
        snap("jelajah")
        assert all(page.is_visible('#ft-'+code) for code in 'abd')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        initial=camera()
        if width<500:
            for _ in range(8):
                click('#turn')
                assert page.evaluate("""() => ['ft-a','ft-b','ft-d'].every(id=>{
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
        page.locator('#sky').press('Enter')
        page.wait_for_function("document.querySelector('#scene').dataset.moving!=='yes'")
        sky=camera()
        assert json.loads(sky)['pitch']==1 and json.loads(sky)['angle']==0
        assert page.get_attribute('#sky','aria-pressed')=='true'
        assert all(page.is_visible('#ft-'+c) for c in 'abd')
        page.mouse.move(2,2)
        snap("atas")
        # Sentuh dekat sudut kanan bawah atap D dan cek pemulihan saat kembali.
        x,y=(787,260) if width>900 else (198,234)
        page.mouse.click(x,y)
        page.wait_for_function("document.querySelector('#scene').dataset.moving!=='yes'")
        assert json.loads(camera())['focus']=='ft-d' and json.loads(camera())['pitch']==1
        click('#leave')
        assert sky==camera()
        page.locator('#ft-b').press('Enter')
        page.wait_for_function("document.querySelector('#scene').dataset.moving!=='yes'")
        assert page.locator('#scene').evaluate("el=>el===document.activeElement")
        assert page.is_hidden('#sky') and json.loads(camera())['pitch']==1
        assert 'Empat' in page.inner_text('#copy')
        snap('atas-B')
        click('#turn')
        rotated=json.loads(camera())
        assert rotated['pitch']==1 and .78<rotated['angle']<.79
        click('#locator button:has-text("D")')
        assert json.loads(camera())['angle']==rotated['angle']
        click('#compass')
        assert json.loads(camera())['angle']==0 and json.loads(camera())['pitch']==1
        assert 'menandai C' in page.inner_text('#copy') and 'datar' in page.inner_text('#copy')
        assert page.get_attribute('#sight','visibility')=='hidden'
        snap('atas-D')
        look=camera()
        page.fill('#find','FT C lantai 3')
        page.keyboard.press('Enter')
        assert 'lantai 1 sampai 2' in page.inner_text('#hits') and camera()==look
        page.keyboard.press('Escape')
        click('#cut')
        assert selected('D',1)
        click('#cut')
        assert look==camera()
        click('#primary')
        click('#leave')
        assert look==camera() and page.get_attribute('#sight','visibility')=='hidden'
        click('#locator button:has-text("A")')
        assert 'Satu atap' in page.inner_text('#copy') and json.loads(camera())['pitch']==1
        snap('atas-A')
        click('#sides [data-side="1"]')
        assert json.loads(camera())['pitch']==.16 and page.get_attribute('#sight','visibility')=='visible'
        click('#leave')
        assert sky==camera()
        click('#sky')
        assert saved==camera() and page.get_attribute('#sky','aria-pressed')=='false'
        print(f"{width}×{height} · tampak atas, Putar, kompas, gagal cari lantai 3 di C, skema, tur dan dua pemulihan kamera OK")
        # Coba pratinjau tanpa mengubah kamera, lalu kunjungi kedua sisi B.
        click('#sky')
        page.locator('#guide').press('Enter')
        assert page.is_visible('#guideDialog') and page.locator('#choices :checked').input_value()=='pos'
        assert 'kananmu' in page.inner_text('#relation') and '2023' in page.inner_text('#reference')
        page.keyboard.press('ArrowDown')
        assert page.locator('#choices :checked').input_value()=='motor'
        assert 'kirimu' in page.inner_text('#relation') and camera()==sky
        page.keyboard.press('Escape')
        assert page.is_hidden('#guideDialog') and camera()==sky
        assert page.evaluate("document.activeElement.id")=='guide'
        click('#guide')
        page.mouse.move(1,1)
        snap('patokan')
        click('#applyBearing')
        east=json.loads(camera())
        assert east['focus']=='ft-b' and 'pos satpam' in page.inner_text('#copy')
        assert page.get_attribute('#across','data-side')=='kanan'
        snap('pos')
        page.locator('#across').press('Enter')
        page.wait_for_function("document.querySelector('#scene').dataset.moving!=='yes'")
        neighbour=json.loads(camera())
        assert neighbour['angle']==east['angle'] and neighbour['pitch']==east['pitch']
        assert neighbour['focus']=='ft-a' and 'parkir mobil' in page.inner_text('#copy')
        assert page.get_attribute('#across','data-side')=='kiri'
        assert page.evaluate("document.activeElement.id")=='across'
        snap('mobil')
        click('#guide')
        assert page.locator('#choices :checked').input_value()=='mobil'
        page.keyboard.press('ArrowUp')
        assert '2024' in page.inner_text('#reference') and 'tenggara' in page.inner_text('#applyBearing')
        snap('kompas-halaman')
        page.keyboard.press('Escape')
        assert page.is_hidden('#guideDialog') and json.loads(camera())==neighbour
        click('#guide')
        click('#choices [value=motor]')
        snap('kompas-motor')
        click('#applyBearing')
        west=camera()
        assert 'parkir motor' in page.inner_text('#copy')
        assert page.get_attribute('#across','data-side')=='kiri'
        snap('motor')
        page.fill('#find','gerbang')
        page.keyboard.press('Enter')
        assert camera()==west and 'belum dipastikan' in page.inner_text('#hits')
        snap('akses-belum-pasti')
        page.fill('#find','parkir')
        assert page.locator('#hits button').count()==2
        page.keyboard.press('Enter')
        assert camera()==west and page.is_visible('#hits')
        page.keyboard.press('ArrowDown')
        page.keyboard.press('Enter')
        page.wait_for_function("document.querySelector('#scene').dataset.moving!=='yes'")
        assert 'parkir mobil' in page.inner_text('#copy')
        for q,phrase in [('pos jaga','pos satpam'),('motor','parkir motor'),('halaman FT','tenggara')]:
            page.fill('#find',q)
            assert page.locator('#hits button').count()==1
            page.keyboard.press('Enter')
            page.wait_for_function("document.querySelector('#scene').dataset.moving!=='yes'")
            assert phrase in page.inner_text('#copy') and json.loads(camera())['focus']=='ft-b'
        click('#sides [data-side="2"]')
        assert page.is_hidden('#across')
        click('#leave')
        assert sky==camera()
        click('#sky')
        assert saved==camera()
        print(f"{width}×{height} · empat patokan FT, arah A/B, Esc, pencarian ambigu dan akses tak pasti, pemulihan OK")
        page.fill('#find','FT A')
        page.keyboard.press('Enter')
        page.wait_for_function("document.querySelector('#scene').dataset.moving!=='yes'")
        assert page.inner_text('#title')=='Gedung A'
        click('#sides [data-side="3"]')
        assert 'parkir mobil' in page.inner_text('#copy')
        click('#locator button:has-text("B")')
        assert 'pos satpam' in page.inner_text('#copy')
        click('#sides [data-side="1"]')
        assert 'parkir motor' in page.inner_text('#copy')
        click('#locator button:has-text("D")')
        assert 'menandai C' in page.inner_text('#copy')
        current=camera()
        page.fill('#find','FT C')
        assert page.locator('#hits button').count()==2 and 'belum punya pin' in page.inner_text('#hits')
        snap('cari-c')
        page.keyboard.press('Enter')
        assert block(1,'C1') and camera()==current
        page.keyboard.press('ArrowUp')
        assert block(2,'C1')
        page.keyboard.press('Escape')
        assert camera()==current and page.inner_text('#title')=='Gedung D'
        page.keyboard.press('Escape')
        page.wait_for_function("document.querySelector('#scene').dataset.moving!=='yes'")
        assert saved==camera(), (saved,camera())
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
        assert page.inner_text('#title')=='Gedung A'
        snap('timur')
        click('#primary')
        assert saved==camera()
        click('#home')
        assert camera()==initial
        page.locator('#browse').press('Enter')
        assert selected('A',1) and page.is_visible('#leave')
        page.keyboard.press('ArrowUp')
        assert selected('A',2) and 'Informatika' in page.inner_text('#title')
        assert 'perkiraan' in page.inner_text('#notice')
        page.keyboard.press('ArrowUp')
        assert selected('A',3) and 'Morisco' in page.inner_text('#copy')
        page.keyboard.press('ArrowDown')
        assert selected('A',2)
        page.keyboard.press('Escape')
        assert page.is_hidden('#inside') and camera()==initial
        page.fill('#find','Informatika')
        page.keyboard.press('Enter')
        assert selected('A',2)
        page.mouse.move(3,3)
        page.locator('#stack [data-level="1"]').click()
        page.locator('#stack [data-level="2"]').click()
        page.mouse.move(3,3)
        page.wait_for_timeout(230)
        snap('informatika')
        page.fill('#find','FT A lantai 4')
        assert not page.locator('#hits button').count()
        page.keyboard.press('Enter')
        assert selected('A',2) and 'lantai 1 sampai 3' in page.inner_text('#hits')
        snap('lantai-gagal')
        page.keyboard.press('Escape')
        assert selected('A',2) and page.is_hidden('#hits')
        page.fill('#find','Morisco')
        page.keyboard.press('Enter')
        assert selected('A',3)
        click('#primary')
        click('#primary')
        click('#leave')
        assert selected('A',3) and camera()==initial
        page.click('#openAtlas')
        assert page.locator('#start option').count()==11
        page.click('#backScene')
        assert selected('A',3)
        page.keyboard.press('Escape')
        assert page.is_hidden('#inside') and page.is_hidden('#hits')
        assert camera()==initial
        page.click('#browse')
        if width<500:
            assert page.locator('#stack canvas').first.evaluate("el=>getComputedStyle(el).transitionDuration")=='0s'
        for code,count in [('A',3),('B',3),('C',2),('D',4)]:
            page.click(f'#wings [data-wing="{code}"]')
            assert page.locator('#stack button').count()==count
            for n in range(1,count+1):
                page.click(f'#stack [data-level="{n}"]')
                assert selected(code,n)
                assert page.evaluate("""() => {
                  const buttons=document.querySelectorAll('#stack button,#wings button,#cut')
                  return document.documentElement.scrollWidth<=innerWidth &&
                    [...buttons].every(el=>{
                      const box=el.getBoundingClientRect()
                      return box.left>=0 && box.right<=innerWidth && box.height>=40 &&
                        el.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2))
                    }) && [...document.querySelectorAll('#stack canvas')].every(c=>c.width>0 && c.height>0)
                }""")
                if (code,n) in [('B',2),('D',4)]:
                    page.mouse.move(3,3)
                    page.wait_for_timeout(220)
                    snap('lantai-'+code)
        page.fill('#find','Magister Teknik Sipil')
        assert page.locator('#hits button').count()==1
        snap('cari-mts')
        page.keyboard.press('Enter')
        assert block(2,'C1') and page.inner_text('#title')=='Magister Teknik Sipil'
        page.mouse.move(1,1)
        snap('lantai-C')
        for q in ['FT C lantai 3','C2-99']:
            page.fill('#find',q)
            page.keyboard.press('Enter')
            assert block(2,'C1') and page.locator('#hits button').count()==0
            assert 'Belum ada hasil' in page.inner_text('#hits')
            if '3' in q:
                assert 'lantai 1 sampai 2' in page.inner_text('#hits')
                snap('gagal-C')
            page.keyboard.press('Escape')
        page.fill('#find','C2-01')
        page.keyboard.press('Enter')
        assert block(2,'C3') and page.inner_text('#title')=='Ruang C2-01'
        snap('c201')
        page.keyboard.press('ArrowDown')
        assert block(1,'C3') and 'Hidrolika' in page.inner_text('#title')
        snap('hidrolika')
        page.click('#blocks button[data-block="C2"]')
        assert block(1,'C2') and 'Transportasi' in page.inner_text('#title')
        page.fill('#find','C2-10')
        page.keyboard.press('Enter')
        assert block(2,'C2') and 'dua ruang' in page.inner_text('#copy')
        snap('c210')
        click('#primary')
        click('#primary')
        click('#leave')
        assert block(2,'C2') and page.inner_text('#title')=='Ruang C2-10'
        click('#openAtlas')
        assert page.locator('#start option').count()==11 and not page.locator('#start [value=ft-c]').count()
        click('#backScene')
        assert block(2,'C2')
        for n in [1,2]:
            surface=page.locator(f'#stack [data-level="{n}"] canvas')
            for u,v,key in [(.22,.37,'C3'),(.76,.27,'C2'),(.61,.75,'C1')]:
                page.mouse.move(2,2)
                page.wait_for_timeout(210)
                box=surface.bounding_box()
                page.mouse.click(box['x']+u*box['width'],box['y']+v*box['height'])
                assert block(n,key), (width,n,key,page.inner_text('#eyebrow'))
        click('#cut')
        assert camera()==initial and page.is_hidden('#blocks')
        page.fill('#find','B2-03')
        page.keyboard.press('Enter')
        assert selected('B',2)
        page.fill('#find','Arsitektur')
        page.keyboard.press('Enter')
        assert selected('D',1)
        click('#leave')
        assert page.is_hidden('#inside') and page.inner_text('#title')=='Gedung D'
        click('#home')
        assert camera()==initial
        print(f"{width}×{height} · 12 lantai, 3 blok C, ketuk gambar, kode ruang, alias, pencarian gagal, panah, tur dan diagram OK")
        page.fill('#find','xyz')
        assert 'Belum ada hasil' in page.inner_text('#hits')
        snap('gagal')
        page.keyboard.press('Escape')
        assert camera()==initial
        for letter in ['A','B','D']:
            page.fill('#find','FT '+letter)
            assert page.locator('#hits button').count()==1
            page.keyboard.press('Enter')
            page.wait_for_function("document.querySelector('#scene').dataset.moving!=='yes'")
            assert page.inner_text('#title')=='Gedung '+letter
            if letter=='B':
                assert 'tenggara' in page.inner_text('#copy') and -.76<json.loads(camera())['angle']<-.74
            snap('ft-'+letter)
            for side,name in enumerate(['selatan','barat','utara','timur','atas']):
                click(f'#sides [data-side="{side}"]')
                assert json.loads(camera())['focus']=='ft-'+letter.lower()
                assert name in page.inner_text('#eyebrow').lower()
                assert page.locator('#locator [aria-pressed=true]').inner_text()==letter
                assert page.locator('#sides [aria-pressed=true]').inner_text().lower()==name
                assert page.evaluate('''() => [...document.querySelectorAll('#sides button,#locator button,#cut,#nav button')]
                      .every(el=>{const r=el.getBoundingClientRect();
                        return r.width>=24 && r.height>=24 && el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})''')
                if (letter,side) in [('A',3),('B',1),('B',3),('D',0)]:
                    page.mouse.move(2,2)
                    snap(letter+'-'+name)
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
            if letter=='A':
                click('#leave')
                assert camera()==initial
                page.fill('#find','Informatika')
                page.keyboard.press('Enter')
                assert selected('A',2)
                click('#leave')
                assert page.inner_text('#title')=='Gedung A' and page.is_visible('#sides')
                click('#leave')
                assert camera()==initial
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
        assert "label C" in page.inner_text("#note")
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
    for width,height in [(320,640),(360,740),(901,681),(1024,768),(1366,768)]:
        page=browser.new_page(viewport={"width":width,"height":height},offline=True,reduced_motion='reduce')
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.goto((root / 'index.html').as_uri())
        click('#guide')
        for choice in ['pos','halaman','mobil','motor']:
            page.locator(f'#choices [value="{choice}"]').check()
            assert page.evaluate('''() => {
                const d=document.querySelector('#guideDialog')
                return d.clientWidth>=d.scrollWidth && d.clientHeight>=d.scrollHeight &&
                  [...d.querySelectorAll('label,button')].every(el=>{
                    const r=el.getBoundingClientRect()
                    return r.height>=44 && r.width>=44 && r.top>=0 && r.bottom<=innerHeight &&
                      el.scrollWidth<=r.width+1 && el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
                  })
            }'''),(width,choice)
        snap('cek-patokan')
        click('#applyBearing')
        assert page.evaluate('''() => ['#across','#guide','#cut'].every(sel=>{
          const el=document.querySelector(sel),r=el.getBoundingClientRect()
          return r.height>=42 && r.left>=0 && r.right<=innerWidth && r.bottom<=innerHeight &&
            el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
        }) && document.querySelector('#across').getBoundingClientRect().right <
              document.querySelector('#nav').getBoundingClientRect().left'''),width
        click('#home')
        for angle in range(8):
            assert page.evaluate("""() => [...document.querySelectorAll('.tag')].every(el=>{
              const r=el.getBoundingClientRect()
              return !el.hidden && r.left>=0 && r.right<=innerWidth &&
                document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===el
            })"""), (width,angle)
            page.click('#turn')
        click('#sky')
        for angle in range(8):
            assert page.evaluate("""() => [...document.querySelectorAll('.tag,#sky,#nav button')].every(el=>{
              const r=el.getBoundingClientRect()
              return !el.hidden && r.left>=0 && r.right<=innerWidth && r.top>=0 && r.bottom<=innerHeight &&
                el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
            })"""), (width,angle)
            click('#turn')
        click('#ft-d')
        assert page.evaluate("""() => {
            const r=id=>document.getElementById(id).getBoundingClientRect()
            const l=r('locator'),i=r('info'),c=r('cut'),f=r('finder')
            return (innerWidth<=900 || (l.right<i.left || l.bottom<i.top || l.left>i.right)) &&
              (l.bottom<c.top||l.top>c.bottom||l.right<c.left||l.left>c.right) &&
              (l.top>f.bottom||l.left>f.right) &&
              [...document.querySelectorAll('#sides button,#locator button,#cut')].every(el=>{
                const b=el.getBoundingClientRect()
                return b.width>=24&&b.height>=24&&b.bottom<=innerHeight&&el.scrollWidth<=b.width+1&&
                  el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))
              })
        }"""),width
        snap('cek-atas')
        click('#home')
        click('#ft-b')
        assert 'tenggara' in page.inner_text('#copy')
        click('#home')
        print(f"{width}×{height} · 3 label di 8 sudut miring dan atas, peta kecil, kamera B OK")
        page.fill('#find','C2-01')
        page.keyboard.press('Enter')
        assert page.evaluate('''() => {
            const rect=s=>document.querySelector(s).getBoundingClientRect()
            const a=rect('#wings'),f=rect('#finder'),c=rect('#cut'),n=rect('#notice')
            const buttons=[...document.querySelectorAll('#wings button,#blocks button,#stack button,#cut')]
            return document.documentElement.scrollWidth<=innerWidth && n.bottom<=innerHeight &&
                (f.bottom<=a.top||f.right<a.left) && a.right<c.left &&
                buttons.every(el=>{
                  const r=el.getBoundingClientRect()
                  return r.width>=40 && r.height>=40 && el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
                })
        }'''),width
        snap('cek-c')
        for u,v,key in [(.22,.385,'C3'),(.76,.33,'C2'),(.61,.68,'C1')]:
            box=page.locator('#stack [data-level="2"] canvas').bounding_box()
            page.mouse.click(box['x']+u*box['width'],box['y']+v*box['height'])
            assert block(2,key), (width,key)
        print(f'{width}×{height} · kontrol, blok dan pemberitahuan C OK')
        page.close()
    browser.close()
assert not errors, errors
