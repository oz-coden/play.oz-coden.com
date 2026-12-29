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
 await page.goto('https://play.test/')
 assert(!requests.some(path=>path.endsWith('/runner.html')))
 await page.locator('main a[href="/metructure/"]').click()
 const frame=page.frameLocator('iframe[title="Metructure"]')
 const get=selector=>frame.locator(selector)
 await get('main[aria-busy="false"]').waitFor()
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
 assert(!requests.some(path=>path.includes('aurora-rhythm')))
 assert.deepEqual(errors,[])
 console.log('Metructure passed launch, touch, history and reload checks')
} finally {
 await browser.close()
}
