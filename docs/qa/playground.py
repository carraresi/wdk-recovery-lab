"""Run after generating both playgrounds. Uses the same browser setup as ui.py."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get('CHROMIUM'), headless=True)
    for suffix, width, mode in [('-SDK', 1280, 'SDK replay'), ('', 390, 'Simulation')]:
        page = browser.new_page(viewport={'width': width, 'height': 844})
        page.set_default_timeout(5000)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.set_content(Path(f'dist/WDK-Release-Check{suffix}.html').read_text())
        assert page.inner_text('#source').lower() == mode.lower()
        for i, code in enumerate(['PATH_CHANGED', 'PATH_CHANGED', 'ADDRESS_CHANGED']):
            page.click(f'[data-scene="{i}"]')
            assert page.inner_text('#status').startswith(code)
            page.click('#inspect summary')
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            page.locator('select').press('End')
            assert page.is_hidden('#inspect') and page.is_hidden('#ledger')
            page.locator('#run').press('Enter')
            assert page.inner_text('#status').startswith('VERIFIED')
        page.click('#next')
        with page.expect_download() as download:
            page.click('#download')
        download.value.save_as('dist/recovery.test.mjs')
        page.keyboard.press('Escape')
        assert page.is_hidden('#guide') and not errors
        print(mode, width, 'passed')
        page.close()
    browser.close()
