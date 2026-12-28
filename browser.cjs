// Run after npm run build. Intercept local requests so no server is needed.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
function solve(layout,id) {
    const n=Math.sqrt(layout.length), goal=layout.indexOf('G');
    const size=layout.replaceAll('#','').length;
    const seen=new Set();
    function search(p) {
        if (p===goal) return id!==410 || seen.size===size-1 ? [] : null;
        seen.add(p);
        const dirs=[-1,-n,n,1];
        for (const [i,d] of dirs.entries()) {
            let q=p;
            do {
                const t=q+d;
                if (!layout[t] || layout[t]==='#' || Math.abs(t%n-q%n)>1) break;
                q=t;
            } while(id===483);
            if (seen.has(q)) continue;
            const rest=search(q);
            if (rest) return [i,...rest];
        }
        if (id===410) seen.delete(p);
        return null;
    }
    return search(0);
}
function search(start,success,choices){
 const q=[[start,[]]],seen=new Set([start])
 for(const [s,path] of q){
  if(success(s))return path
  for(const i of choices(s)){
   const a=s.split(''),j=s.indexOf('_')
   ;[a[i],a[j]]=[a[j],a[i]]
   const t=a.join('')
   if(!seen.has(t)){q.push([t,path.concat(i)]);seen.add(t)}
  }
 }
 throw Error('unsolvable '+start)
}
;(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
try{
 const p=await b.newPage({viewport:{width:390,height:820},colorScheme:'dark'})
 p.setDefaultTimeout(1600)
 // Loading Chromium and site assets can take longer than a single game action.
 p.setDefaultNavigationTimeout(8000)
 const url='https://play.test/'
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/*',route=>{
   const u=new URL(route.request().url())
   if(u.origin+'/'!==url)return route.abort()
   const path=u.pathname.endsWith('/')?u.pathname+'index.html':u.pathname
   return route.fulfill({path:'_site'+path})
 })
 await p.clock.install({time:new Date('2026-01-01T00:00:00Z')});await p.clock.pauseAt(new Date('2026-01-01T00:01:00Z'))
 await p.addInitScript(()=>Math.random=()=>0)
 const {games}=await import('./catalog.js')
 for(const mode of ['','?mode=expert'])for(const {code:id} of games){
  await p.goto(url+'errors/'+id+'/'+mode)
  const ctrl='#controls button',grid='#board button'
  const click=async(i,sel=ctrl)=>p.locator(sel).nth(i).evaluate(b=>b.click())
  const seq=async(a,sel)=>{for(const i of a)await click(i,sel)}
  const text=()=>p.locator('#board').textContent()
  await click(0)
  if(id===400)for(const c of 'REQUEST')await p.locator('#controls button:enabled').filter({hasText:c}).first().evaluate(b=>b.click())
  if(id===401)await seq([0,0,0,4])
  if(id===403){await p.fill('input','1');await p.press('input','Enter')}
  if([404,410,483].includes(id))await seq(solve(JSON.parse(await p.textContent('#levels'))[0],id))
  if(id===405)await seq([1,2,2])
  if(id===408)await seq([8,0,1,2,3,4,5,6,7],grid)
  if(id===409)await seq([1,3,4,2,0,1,3,2],grid)
  if(id===411){await p.locator('input').evaluate(e=>e.value=15);await click(0)}
  if(id===413)await seq([7,0,1])
  if(id===414)await seq([3,3,3,3,2,2,2,2,0,0,0,0,1,1,1])
  if([415,421,525,526].includes(id))await seq(Array(id===526?5:6).fill(0))
  if(id===418)await seq([3,5,1,5,3,5])
  if(id===423)await seq(search((await p.locator(grid).allTextContents()).map(c=>c||'_').join(''),s=>s==='12345678_',s=>{
    const j=s.indexOf('_')
    return [j-1,j+1,j-3,j+3].filter(i=>i>=0&&i<9&&Math.abs(i%3-j%3)<=1)
  }),grid)
  if(id===425){await p.clock.runFor(1200);await click(0)}
  if(id===429)for(let i=0;i<3;i++){await p.clock.runFor(1200);await click(0)}
  if(id===500)await seq([0,4,7],grid)
  if(id===502)for(const [i,c] of [...'──┐┌─┘└──'].entries())for(let k=0;k<4&&(await text())[i]!==c;k++)await click(i,grid)
  if(id===503)await seq([0,1,2,3,0])
  if(id===504){await p.clock.fastForward(5000);await click(0)}
  if(id===507)await seq(search((await text()).replaceAll(' ',''),s=>['AA','BB','CC'].every(c=>s.includes(c)),()=>[0,1,2,3,4,5,6]))
  if(id===508)await seq([0,2,3,4,5])
  if(id===520)await seq([0,0,0],grid)
  if(id===521)await seq([0,0,0,0,0])
  if(id===522)for(const t of [550,1100,1100]){await p.clock.runFor(t);await click(0)}
  if(id===523)await seq([0,2,4])
  assert.equal(await p.locator('[data-win]').count(),1,id+' '+await p.textContent('#message'))
 }
 await p.goto(url+'awards/')
 console.log(await p.innerText('#count'),await p.innerText('#hard'),await p.innerText('#earned'))
 assert.equal(await p.textContent('#earned'),'14 / 14 獲得')
 assert.equal(await p.textContent('#hard'),'上級 30 / 30')
 assert.deepEqual(errors,[])
 await p.goto(url+'errors/')
 await p.fill('input[type=search]','504')
 await p.click('[data-random]')
 await p.waitForURL('**/errors/504/')
 await p.click('#controls button')
 await p.clock.fastForward(5500)
 await p.click('#controls button')
 assert.equal(await p.locator('[data-loss]').count(),1)
 await p.click('#reset')
 assert.equal(await p.locator('[data-loss]').count(),0)
 await p.goto(url+'errors/401/')
 const startButton=p.getByRole('button',{name:'ゲーム開始'})
 for(const colorScheme of ['light','dark']){
  await p.emulateMedia({colorScheme})
  await p.waitForSelector('html[data-theme="'+colorScheme+'"]')
  for(const hover of [false,true]){
   if(hover)await startButton.hover()
   else await p.mouse.move(1,1)
   assert(await startButton.evaluate(el=>{
    const css=getComputedStyle(el)
    const luminance=value=>value.match(/\d+/g).slice(0,3).reduce((total,c,i)=>{
     const v=Number(c)/255
     return total+[.2126,.7152,.0722][i]*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
    },0)
    const a=luminance(css.color),b=luminance(css.backgroundColor)
    return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)>=4.5
   }),colorScheme+' start button contrast, hover='+hover)
  }
 }
 await startButton.click()
 const buttons=p.locator('#controls button')
 await buttons.nth(0).click()
 await buttons.nth(2).click()
 await buttons.nth(1).click()
 await buttons.nth(3).click()
 assert.equal(await p.textContent('#steps'),'2手')
 await p.keyboard.press('Backspace')
 assert.equal(await p.textContent('#steps'),'1手')
 assert.equal(await buttons.nth(4).isDisabled(),true)
 await buttons.nth(0).click()
 await buttons.nth(0).click()
 await buttons.nth(4).click()
 assert.equal(await p.locator('[data-win]').count(),1)
 assert.equal(await p.textContent('#steps'),'3手')
 await p.goto(url+'errors/409/')
 await p.click('#controls button')
 for(const i of [1,0])await p.locator('#board button').nth(i).click()
 await p.getByText('ヒント',{exact:true}).click()
 assert.match(await p.textContent('#message'),/戻/)
 await p.getByText('← 1手戻す').click()
 for(let i=0;i<7;i++){
   await p.getByText('ヒント',{exact:true}).click()
   await p.click('#board .hint')
 }
 assert.equal(await p.locator('[data-win]').count(),1)
 assert.equal(await p.textContent('#steps'),'8手')
 await p.goto(url+'errors/411/')
 await p.click('#controls button')
 for(const width of [320,390,773,1280]){
   await p.setViewportSize({width,height:800})
   const bar=await p.locator('.bar').boundingBox()
   const slider=await p.locator('input').boundingBox()
   for(const value of [20,50,80]){
     await p.mouse.click(bar.x+bar.width*value/100,slider.y+slider.height/2)
     assert.equal(await p.inputValue('input'),String(value))
   }
 }
 assert.deepEqual(errors,[])
}finally{await b.close()}
})()
