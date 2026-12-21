"""Run with python test_chat.py and Playwright Chromium. In-memory API fixture."""
from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium')
    page=browser.new_page()
    chats=[]
    turns=[]
    def fixture(route):
        req=route.request
        path=req.url.split('?')[0].removeprefix('http://omega.test/')
        if path=='api/me':
            return route.fulfill(json=dict(user='test',balance=12,usage=len(turns),models=['local']))
        if path=='api/chats':
            if req.method=='POST':
                chats.append(dict(id='a',title='Example'))
                return route.fulfill(json=chats[0])
            return route.fulfill(json=chats)
        if path=='api/chats/a':
            if req.method=='POST':
                turns.extend([dict(role='user',text=req.post_data_json['text']),dict(role='assistant',text='hello')])
                return route.fulfill(body='hello')
            return route.fulfill(json=turns)
        if req.url.startswith('http://omega.test/') and Path(path or 'index.html').is_file():
            return route.fulfill(path=path or 'index.html')
        route.abort()
    page.route('**/*',fixture)
    page.set_default_timeout(4000)
    page.goto('http://omega.test/')
    page.fill('.prompt input','سلام')
    page.press('.prompt input','Enter')
    page.locator('#log').get_by_text('hello').wait_for()
    page.locator('omega-agent-chat a').click()
    page.wait_for_url('**/ai.html')
    page.reload()
    page.locator('#log').get_by_text('hello').wait_for()
    for w in [1280,375]:
        page.set_viewport_size(dict(width=w,height=800))
        for lang in ['fa','en']:
            for theme in ['light','dark']:
                page.evaluate('(x)=>{OmegaTheme.set(x[0]);OmegaLocale.set(x[1])}',[theme,lang])
                assert page.locator('html').get_attribute('lang')==lang
                assert page.locator('html').get_attribute('data-theme')==theme
                assert page.locator('#send').bounding_box()['x']>=0
                assert page.locator('omega-agent-chat section').evaluate('(s)=>s.scrollWidth<=s.clientWidth')
    assert len(turns)==2
    browser.close()
