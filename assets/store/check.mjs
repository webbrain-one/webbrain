import {chromium} from 'playwright';
import {readFileSync, readdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('.',import.meta.url));
const browser=await chromium.launch();
try{
  const page=await browser.newPage({viewport:{width:1180,height:900}});
  page.setDefaultTimeout(4000);
  await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>window.lastCopy=t}}));
  await page.goto(new URL('WebBrain.html',import.meta.url).href);
  const codes=readdirSync(root+'../../src/chrome/_locales');
  assert.equal(codes.length,23);
  for(const code of codes){
    await page.selectOption('#lang',code);
    await page.waitForFunction(c=>document.querySelector('#bundle').download==='WebBrain-'+c+'.zip',code);
    const images=page.locator('figure img');
    assert.equal(await images.count(),5);
    await images.evaluateAll(list=>Promise.all(list.map(img=>img.decode())));
    const paths=await images.evaluateAll(list=>list.map(img=>img.getAttribute('src')));
    for(const path of paths){
      const data=readFileSync(root+path);
      assert.equal(data.readUInt32BE(16),1280);
      assert.equal(data.readUInt32BE(20),800);
      assert.equal(data[25],2);
      assert.ok(execFileSync('unzip',['-p',root+'screenshots/'+code+'.zip',path.split('/').pop()]).equals(data));
    }
    await images.first().click();
    await page.keyboard.press('ArrowRight');
    assert.equal(await page.getAttribute('#full','src'),paths[1]);
    await page.keyboard.press('Escape');
    await page.click('#descriptions');
    await page.click('#copy');
    const expected=readFileSync(root+'../chrome-store-descriptions/'+code+'.txt','utf8').trim();
    assert.equal(await page.evaluate(()=>window.lastCopy),expected);
    assert.equal(execFileSync('unzip',['-p',root+'WebBrain-23-descriptions.zip','*('+code+').txt'],{encoding:'utf8'}),expected);
    await page.click('#screenshots');
    await page.waitForSelector('#bundle');
  }
  const [tab]=await Promise.all([
    page.context().waitForEvent('page'),
    page.locator('figure a').first().click()
  ]);
  await tab.waitForLoadState();
  assert.ok(tab.url().endsWith('/01-flights.png'));
  await tab.close();
  for(const button of ['#bundle','#copyActions a']){
    if(button==='#copyActions a')await page.click('#descriptions');
    const [download]=await Promise.all([page.waitForEvent('download'),page.click(button)]);
    const href=await page.getAttribute(button,'href');
    assert.ok(readFileSync(await download.path()).equals(readFileSync(root+href)));
  }
  await page.click('#screenshots');
  await page.waitForSelector('#bundle');
  const catalog=JSON.parse(readFileSync(root+'../../integrations/safari/Host/Localizable.xcstrings','utf8'));
  assert.equal(Object.keys(catalog.strings).length,6);
  for(const {localizations} of Object.values(catalog.strings)){
    assert.equal(Object.keys(localizations).length,codes.length);
    for(const code of codes){
      const native=({zh_CN:'zh-Hans',pt_BR:'pt-BR'})[code]||code;
      assert.ok(localizations[native].stringUnit.value.trim(),native);
    }
  }
  for(const store of ['firefox','safari']){
    await page.click('#'+store);
    await page.waitForSelector('#'+store+'[aria-pressed=true]');
    const zip=await page.getAttribute('#platformZip','href');
    assert.equal(zip,'WebBrain-'+store+'.zip');
    const fields=store==='firefox'?3:5;
    for(const code of codes){
      await page.selectOption('#lang',code);
      await page.waitForFunction(code=>document.querySelector('#fields p:last-child')?.lang===code.replace('_','-'),code);
      assert.equal(await page.locator('#fields article').count(),fields);
      const locale=await page.evaluate(({code,store})=>listings[code][store].locale,{code,store});
      assert.equal(await page.locator('#availability').evaluate(el=>el.classList.contains('reference')),!locale);
      const folder=locale||'reference/'+code;
      for(const card of await page.locator('#fields article').all()){
        const key=await card.locator('h2').innerText();
        const expected=execFileSync('unzip',['-p',root+zip,folder+'/'+key+'.txt'],{encoding:'utf8'});
        await card.locator('button').evaluate(button=>button.click());
        assert.equal(await page.evaluate(()=>window.lastCopy),expected);
        if(key==='Description'){
          assert.match(expected,store==='firefox'?/Firefox/:/Safari/);
          assert.doesNotMatch(expected,/Chrome/);
          if(store==='safari')assert.match(expected,/AI data access/);
          assert.equal(await card.locator('p').getAttribute('dir'),['ar','he','fa'].includes(code)?'rtl':'ltr');
        }
      }
    }
  }
  for(const width of [390,1180]){
    await page.setViewportSize({width,height:900});
    for(const tab of ['screenshots','descriptions','firefox','safari']){
      await page.click('#'+tab);
      await page.waitForSelector('#'+tab+'[aria-pressed=true]');
      assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth),tab);
    }
  }
  console.log('Verified all locale previews, copy actions, PNGs and archives.');
}finally{await browser.close()}
