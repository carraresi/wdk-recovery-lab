from playwright.sync_api import sync_playwright
from pathlib import Path
from sys import argv
import os
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM'), headless=True)
 local=argv[1] if len(argv)>1 else 'http://127.0.0.1:4173/'
 for kind,width,height in [('live',1280,760),('replay',390,844)]:
  page=b.new_page(viewport={'width':width,'height':height})
  page.set_default_timeout(8500)
  issues=[]
  page.on('pageerror',lambda e: issues.append(str(e)))
  page.on('console',lambda m:issues.append(m.text[:200]) if m.type=='error' else None)
  page.on('request',lambda r: issues.append(r.url[:100]) if not r.url.startswith(('data:','file:',local)) else None)
  if kind=='live': page.goto(local)
  else: page.set_content(Path('dist/WDK-Recovery-Lab.html').read_text())
  page.evaluate('document.fonts.ready')
  print(kind,page.title(),issues)
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  page.locator('#help').click()
  page.keyboard.press('Escape')
  for case,text in [('other','It opened the wrong wallet.'),('index','Right copy, wrong account.'),('damaged','The backup failed its first check.'),('original','The reference matches.')]:
   page.locator('#'+case).click()
   page.locator('#run').click()
   page.get_by_text(text,exact=True).wait_for()
   page.locator('summary').click()
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
   print(case,page.locator('#status').inner_text(),page.locator('#footnote').inner_text())
   assert page.locator('#status').inner_text()==('Reference matched' if case=='original' else 'Recovery paused')
  assert page.locator('#count').inner_text()=='4 of 4 checked'
  page.locator('#run').click()
  assert page.locator('#count').inner_text()=='0 of 4 checked'
  assert page.locator('#status').inner_text()=='Ready'
  print('Console, page or external request errors:',issues)
  assert not issues
  page.close()
 b.close()
