from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import threading, os
os.chdir('public')
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 browser=pw.chromium.launch(channel="msedge",headless=True)
 p=browser.new_page(reduced_motion='reduce')
 p.set_default_timeout(5000)
 p.on('pageerror',lambda e:print(e))
 p.on('response',lambda r:print(r.url,r.status) if r.status>=400 else None)
 p.goto('http://127.0.0.1:%s'%server.server_port)
 p.evaluate('document.fonts.ready')
 for w in [320,375,768,960,1440,1200]:
  p.set_viewport_size(dict(width=w,height=800))
  print(w,p.evaluate('document.documentElement.scrollWidth'))
  assert p.evaluate('document.documentElement.scrollWidth') == w
  for card, repo in zip(p.locator('article').all(), ['CareerShieldAI','NourishNet'], strict=True):
   link=card.locator('.project-link')
   assert link.get_attribute('href')=='https://github.com/bhavya-9396/'+repo
   assert link.get_attribute('target')=='_blank'
   for selector in ['h3','.diagram','.tags','.project-link']:
    el=card.locator(selector)
    el.evaluate("e=>e.scrollIntoView({block:'center'})")
    assert el.evaluate("""e=>{const r=e.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2).matches('.project-link')}"""), (w,repo,selector)
  p.evaluate('scrollTo(0,0)')
  if w==375:
   p.click('#menu');p.click('nav a[href="#projects"]')
   assert p.url.endswith('#projects')
   p.click('.logo')
 p.screenshot(path='preview.png',clip=dict(x=0,y=125,width=1200,height=630))
 assert p.evaluate("Array.from(document.querySelectorAll('a[href^=\"#\"]')).every(a=>document.querySelector(a.hash))")
 p.click('#theme');p.reload()
 assert p.locator('html.dark').count()
 for d in p.locator('summary').all():d.click()
 with p.expect_download() as download:p.click('[download]')
 assert open(download.value.path(),'rb').read()==open('Bhavya-Guduri.pdf','rb').read()
 p.click('form button')
 assert p.locator(':invalid').count()
 for name in ['name','email','subject','message']:p.fill('[name='+name+']','test@example.com')
 p.fill('[name=email]','invalid@host')
 assert not p.locator('form').evaluate('f=>f.checkValidity()')
 p.fill('[name=email]','test@example.com')
 assert p.locator('form').evaluate('f=>f.checkValidity()')
 p.click('form button')
 p.wait_for_selector('text=Submission could not')
 assert p.input_value('textarea')
 browser.close()
