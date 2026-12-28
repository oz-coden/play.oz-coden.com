// Run after npm run build. All requests use only the local static output.
import { chromium } from 'playwright'
import { strict as assert } from 'node:assert'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({hasTouch:true,reducedMotion:'reduce'})
 const base='https://play.test/', errors=[], requests=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/*',route=>{
   const u=new URL(route.request().url())
   if(u.origin+'/'!==base)return route.abort()
   requests.push(u.pathname)
   return route.fulfill({path:'_site'+u.pathname+(u.pathname.endsWith('/')?'index.html':'')})
 })
 await p.goto(base)
 for(const [width,height,theme] of [[320,700,'light'],[390,844,'dark'],[1280,850,'light']]){
   await p.setViewportSize({width,height})
   await p.emulateMedia({colorScheme:theme})
   await p.waitForFunction(m=>document.documentElement.dataset.theme===m,theme)
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
 }
 assert(!requests.some(x=>x.includes('runner')))
 const marks=async n=>{
   await p.goto(base+'awards/')
   await p.locator('#auroraAwards .badge').first().waitFor()
   assert.equal(await p.locator('#auroraAwards .done').count(),n)
   assert.equal(await p.textContent('#earned'),'0 / 12 獲得')
 }
 await marks(0)
 assert.equal(await p.evaluate(async()=> (await indexedDB.databases()).length),0)
 await p.goto(base)
 await p.locator('main a[href="/aurora-rhythm/"]').click()
 const f=p.frameLocator('iframe')
 const click=id=>f.locator('#'+id).click()
 await click('go')
 await f.locator('body.playing').waitFor()
 await p.keyboard.press('Escape')
 await f.locator('#pausePanel[open]').waitFor()
 await marks(0)
 await p.locator('main a[href="/aurora-rhythm/"]').click()
 await click('openTrack')
 await click('fileTracksTab')
 await f.locator('#chartFile').setInputFiles({name:'test.arc',mimeType:'application/json',
   buffer:Buffer.from(JSON.stringify({metadata:{title:'Test',baseBpm:120},chartEndTime:2000,notes:[{time:800,type:'Tap',lane:2}]}))})
 await click('importTrack')
 await click('go')
 await f.locator('#showResults').waitFor()
 await p.waitForFunction(async()=> (await (await import('/aurora-awards.js')).loadAuroraAwards())[0][2])
 await marks(1)
 assert.deepEqual(errors,[])
 console.log('Game list, launch, interruption, completed play and independent achievements passed')
}finally{await browser.close()}
