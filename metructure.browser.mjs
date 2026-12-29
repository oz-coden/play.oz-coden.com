// Exercise the distributed game inside the Play frame, including touch coordinates.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'

const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
 args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try {
 const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
 const errors=[],requests=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.route('**/*',route=>{
   const url=new URL(route.request().url())
   if(url.origin!=='https://play.test'){
     errors.push(url.origin)
     return route.abort()
   }
   const path=url.pathname
   requests.push(path)
   return route.fulfill({path:'_site'+path+(path.endsWith('/')?'index.html':'')})
 })
 await page.addInitScript(()=>{
   if(window!==window.top)Element.prototype.requestFullscreen=()=>Promise.reject(new Error('Unavailable'))
 })
 await page.goto('https://play.test/')
 assert(!requests.some(path=>path.endsWith('/runner.html')))
 await page.locator('main a[href="/metructure/"]').click()
 const frame=page.frameLocator('iframe[title="Metructure"]')
 const get=selector=>frame.locator(selector)
 await get('main[aria-busy="false"]').waitFor()
 const pref=page.locator('select[data-oz-theme]').first()
 const choose=theme=>pref.evaluate((el,value)=>{
   el.value=value
   el.dispatchEvent(new Event('change',{bubbles:true}))
 },theme)
 await choose('dark')
 assert.equal(await get('html').getAttribute('data-theme'),'dark')
 await get('#fullscreen').tap()
 await page.locator('iframe[data-expanded]').waitFor()
 assert(Math.abs((await page.locator('iframe').boundingBox()).height-844)<2)
 await get('#fullscreen').tap()
 assert.equal(await page.locator('iframe[data-expanded]').count(),0)
 await get('#reset').tap()
 await get('#map-id').fill('4817')
 await get('#modal [type=submit]').tap()
 const cell=async x=>{
   const canvas=get('#world canvas')
   await canvas.scrollIntoViewIfNeeded()
   const box=await canvas.boundingBox()
   await page.touchscreen.tap(box.x+(x+.5)*box.width/10,box.y+box.height/20)
 }
 await cell(4)
 assert.equal(await get('#award-count').innerText(),'0 / 19')
 assert.equal(await get('#left').innerText(),'80')
 await cell(4)
 assert.equal(await get('#left').innerText(),'79')
 await get('[data-tool=park]').tap()
 await cell(5)
 await cell(5)
 assert.equal(await get('#score').innerText(),'60')
 await get('#undo').tap()
 assert.equal(await get('#left').innerText(),'79')
 await get('#redo').tap()
 await page.reload()
 await get('main[aria-busy="false"]').waitFor()
 assert.equal(await get('#number').innerText(),'#4817')
 assert.equal(await get('#score').innerText(),'60')
 assert.equal(await get('#award-count').innerText(),'2 / 19')
 await get('#settings').tap()
 await get('#theme').selectOption('light')
 await get('#playPrefsTab').tap()
 await get('#confirmTap').uncheck()
 await get('#close-settings').tap()
 assert.equal(await get('html').getAttribute('data-theme'),'light')
 await get('[data-tool=road]').tap()
 await cell(6)
 assert.equal(await get('#award-count').innerText(),'3 / 19')
 await get('#finish').tap()
 await get('#modal form button').tap()
 assert.equal(await get('#award-count').innerText(),'4 / 19')
 const before=requests.length
 await page.goto('https://play.test/awards/')
 await page.locator('#metructureAwards .badge').first().waitFor()
 assert.equal(await page.textContent('#metructureCount'),'4 / 19 獲得')
 assert.equal(await page.locator('#metructureAwards .done').count(),4)
 assert.equal(await page.locator('#metructureAwards .badge').filter({hasText:'？？？'}).count(),3)
 await page.locator('#expandAll').click()
 assert.equal(await page.locator('#metructureAwards .badge:visible').count(),19)
 assert.equal(await page.textContent('#earned'),'0 / 26 獲得')
 assert(!requests.slice(before).some(path=>path.endsWith('/runner.html')))
 assert(!requests.some(path=>path.includes('aurora-rhythm')))
 assert.deepEqual(errors,[])
 console.log('Metructure passed launch, theme, fullscreen fallback, touch, history, reload and awards checks')
} finally {
 await browser.close()
}
