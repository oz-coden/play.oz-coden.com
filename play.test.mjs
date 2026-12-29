import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {games} from './catalog.js'
import {read,merge,progress,key,markKey} from './records.js'
import {levels} from './levels.mjs'
test('unique static detail routes with resolvable local assets',()=>{
 assert.equal(games.length,30)
 assert.equal(new Set(games.map(g=>g.code)).size,games.length)
 for(const path of ['','errors/','awards/',...games.map(g=>'errors/'+g.code+'/')]){
  const html=readFileSync('_site/'+path+'index.html','utf8')
  assert(!html.includes('undefined'))
  for(const [,url] of html.matchAll(/(?:src|href)="(\/[^"]*)"/g))assert(existsSync('_site'+url+(url.endsWith('/')?'index.html':'')),url)
 }
})
test('record minima are independent and exact achievement persists',()=>{
 assert.deepEqual(merge(merge(null,5000,3,true),5200,1,false),{ms:5000,moves:1,exact:true})
})
test('track union of difficulties, deduplicate and unlock all awards',()=>{
 const storage=new Map()
 const snapshot=()=>progress(games,read({getItem:k=>storage.get(k)},games))
 storage.set(key(504,'expert'),'{')
 assert.equal(snapshot().done,0)
 for(const game of games){
   for(const mode of ['normal','expert'])storage.set(key(game.code,mode),JSON.stringify(merge(null,5000,1,true)))
 }
 assert.equal(snapshot().done,30)
 assert.equal(snapshot().hard,30)
 storage.set(key(500,'normal'),JSON.stringify(merge(null,4000,3,false)))
 for(const id of ['ones','fifth','early','loop','quick'])storage.set(markKey(id),'1')
 assert.equal(snapshot().awards.length,26)
 assert.equal(snapshot().awards.filter(a=>a[3]).length,7)
 assert(snapshot().awards.every(a=>a[2]))
})
// Solve the generated boards independently of the build-time generator.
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
for(const code of [404,410,483])test(code+' has 128 independent solvable boards',()=>{
 const boards=levels(code)
 assert.equal(new Set(boards).size,128)
 for(const board of boards)assert(solve(board,code)?.length>0)
})

test('Nice try is reachable outside the game catalog and never redirects itself',()=>{
 const path='/errors/nice-try/'
 const html=readFileSync('_site'+path+'index.html','utf8')
 assert.match(html,/content="noindex,nofollow"/)
 assert(html.includes(path+'mine.js') && existsSync('_site'+path+'mine.js'))
 assert(!html.includes('/_share/'))
 assert(!readFileSync('_site/errors/index.html','utf8').includes(path))
 const rules=readFileSync('_site/_redirects','utf8').trim().split('\n')
 assert(rules.includes('/.env* https://play.oz-coden.com'+path+' 302'))
 for(const rule of rules) assert(!path.startsWith(rule.split('*')[0]))
})

import {auroraAwardGroups} from './aurora-awards.js'
const auroraAwards=(...args)=>auroraAwardGroups(...args).flatMap(([,items])=>items)
import {standalone} from './catalog.js'
test('Play separates the collection, error games and standalone releases',()=>{
 const home=readFileSync('_site/index.html','utf8')
 assert(home.includes('href="https://play.oz-coden.com/"'))
 assert(home.includes('href="/errors/"'))
 assert(!home.includes('runner.html'))
 const xml=readFileSync('_site/sitemap.xml','utf8')
 for(const {slug} of standalone){
   assert(home.includes('href="/'+slug+'/"'))
   assert(xml.includes('<loc>https://play.oz-coden.com/'+slug+'/</loc>'))
   const path='_site/'+slug+'/'
   assert(readFileSync(path+'index.html','utf8').includes('src="runner.html"'))
   assert.deepEqual(readFileSync(path+'runner.html'),readFileSync('releases/'+slug+'/runner.html'))
 }
 assert(!xml.includes('runner.html'))
})
test('one completed performance earns a first play, higher marks accumulate across charts',()=>{
 const earned=rows=>auroraAwards(rows).filter(a=>a[2]).map(a=>a[0])
 assert.deepEqual(earned([]),[])
 assert.deepEqual(earned([{plays:0,perfect:true}]),[])
 const played={plays:1}
 const fc={...played,fc:true}
 const plus={...fc,fcPlus:true}
 assert.deepEqual(earned([played]),['初めての演奏'])
 assert.deepEqual(earned([fc]),['初めての演奏','FC'])
 assert.deepEqual(earned([plus,played]),['初めての演奏','FC','FC+'])
 assert.deepEqual(earned([{...plus,perfect:true},fc]),['初めての演奏','FC','FC+','AA · ALL AURORA'])
})
import {originals,series} from './aurora-index.js'
test('catalog awards distinguish all 40 layouts and combine key and mirror variants',()=>{
 const rows=Object.keys(originals).map(id=>({id,level:originals[id].split('/')[1],rating:10,plays:1,clears:1,perfect:true,fc:true,fcPlus:true,combo:300,hits:200,lights:true,six:true,mirror:true}))
 const has=(rows,name)=>auroraAwards(rows).some(([label,,earned])=>label===name&&earned)
 assert.equal(new Set(Object.values(originals)).size,40)
 const extra=new Set(['create','own-fail','own-fc','near','fast','slow','watch'])
 assert(auroraAwards(rows,id=>extra.has(id)).every(a=>a[2]))
 const base=rows.filter(r=>r.level==='full')
 assert(has(base,'五つの星')&&has(base,'完璧主義者')&&has(base,'星空の旅人'))
 assert(!has(base,'白夜')&&!has(base,'永遠の輝き'))
 assert(!has([...base,...base],'限界の向こう側'))
 assert(!has(rows.map(r=>({...r,id:'custom',title:'Aurora Overdrive'})),'星空の旅人'))
})
test('Origin and Ignition use their own five songs and twenty charts, even in mixed saves',()=>{
 const charts=new Map(Object.entries(originals).map(([id,key])=>[key,{id,plays:1,clears:1,fc:true,perfect:true}]))
 const groups=rows=>Object.fromEntries(auroraAwardGroups(rows))
 const count=(rows,name)=>groups(rows)[name].filter(r=>r[2]).length
 assert.deepEqual(series.origin,['afterglow','night','prism','fracture','overdrive'])
 assert.deepEqual(series.ignition,['tidal','ember','velvet','hammer','singularity'])
 const saved=songs=>songs.flatMap(s=>['solo','normal','full','veryHard'].map(l=>charts.get(s+'/'+l)))
 const first=saved(series.origin), second=saved(series.ignition)
 assert.equal(auroraAwards([]).length,35)
 assert.equal(count(first,'ORIGIN'),6)
 assert.equal(count(first,'IGNITION'),0)
 assert.equal(count(second,'ORIGIN'),0)
 assert.equal(count(second,'IGNITION'),7)
 assert.deepEqual(groups(first).ORIGIN,groups([...first,second[0]]).ORIGIN)
 assert.deepEqual(groups(second).IGNITION,groups([...second,...first]).IGNITION)
 const mixed=[...first.slice(0,16),...second.slice(0,4)]
 assert.equal(count(mixed,'ORIGIN'),0)
 assert.equal(count(mixed,'IGNITION'),0)
 const almost=[...first.slice(1),...second.slice(1)]
 for(const name of ['ORIGIN','IGNITION'])assert.equal(count(almost,name),groups([])[name].length-2)
 const boss=charts.get('singularity/veryHard')
 assert.deepEqual(groups([{...boss,fc:false,perfect:false}]).IGNITION.filter(r=>r[2]).map(r=>r[0]),['300の壁'])
 assert.equal(count([boss],'IGNITION'),2)
 assert.equal(count([{...boss,id:'custom',title:'Aurora Singularity'}],'IGNITION'),0)
})
test('hidden expert pairs keep ordinary completion and rank independent',()=>{
 const state=Object.fromEntries([404,410,418,483].map(c=>[c,{normal:{moves:2}}]))
 const hidden=()=>progress(games,state).awards.filter(a=>a[3]&&a[2]).length
 assert.equal(hidden(),0)
 for(const c of [404,410])state[c].expert={moves:4}
 assert.equal(hidden(),1)
 for(const c of [418,483])state[c].expert={moves:4}
 assert.equal(hidden(),2)
 assert.equal(progress(games,state).done,4)
})
test('group awards follow directory categories and count expert clears once',()=>{
 const state={}
 const earned=name=>progress(games,state).awards.find(a=>a[0]===name)[2]
 for(const g of games)if(g.group.startsWith('HTTP'))state[g.code]={normal:{moves:4}}
 assert(earned('クライアントの責任')&&earned('サーバーの責任'))
 delete state[400]
 assert(!earned('クライアントの責任'))
 state[400]={expert:{moves:4}}
 assert(earned('クライアントの責任'))
 for(const g of games)state[g.code]={normal:{moves:4}}
 assert(earned('雲の上の整備士')&&!earned('雲の上の住人'))
 for(const [i,g] of games.entries()){
   state[g.code].expert={moves:4}
   assert.equal(earned('熟練技師'),i+1>=10)
   assert.equal(earned('主任技師'),i+1>=20)
 }
 assert(earned('雲の上の住人'))
})
test('early presses alone never grant a clear, rank or reaction award',()=>{
 const state=read({getItem:k=>k===markKey('early')?'1':null},games)
 const {done,rank,awards}=progress(games,state)
 assert.equal(done,0)
 assert.equal(rank,'探索者')
 assert.deepEqual(awards.filter(a=>a[2]).map(a=>a[0]),['待てない人'])
})

test('Metructure includes the game and third-party notices without a separate asset directory',()=>{
 const html=readFileSync('_site/metructure/runner.html','utf8')
 assert(html.includes('id="world"'))
 assert(html.includes('id="third-party-notices"'))
 assert(html.includes('## @simpludify/web@'))
 assert(!/<(?:link|script)\b[^>]*\b(?:src|href)="(?!data:)/i.test(html.split('<body>')[0]))
 assert(standalone.some(g=>g.slug==='metructure' && g.title==='Metructure'))
})

test('Metructure shelf uses the exact catalogue embedded in the standalone release',()=>{
 const index=path=>JSON.parse(readFileSync('_site/'+path,'utf8').match(/<script type="application\/json" id="metructure-awards">([^<]+)<\/script>/)[1])
 const groups=index('awards/index.html')
 assert.deepEqual(groups,index('metructure/runner.html'))
 const items=groups.flatMap(([,rows])=>rows)
 assert.equal(items.length,19)
 assert.equal(items.find(row=>row[2]==='metructure.v1.award.billion')?.[0],'ビリオンシティ')
 assert.equal(items.find(row=>row[2]==='metructure.v1.award.trillion')?.[0],'トリリオンシティ')
 assert.equal(items.filter(row=>row[3]).length,3)
 assert.equal(new Set(items.map(row=>row[2])).size,items.length)
 for(const [name,hint,key,secret] of items){
   assert(name&&hint)
   assert.match(key,/^metructure\.v1\.award\.[a-z-]+$/)
   assert.equal(typeof secret,'boolean')
 }
 const shelf=readFileSync('_site/awards/index.html','utf8')
 assert(shelf.includes('id="metructureCount"'))
 assert(shelf.includes('href="/metructure/"'))
 assert(!shelf.includes('runner.html'))
})

test('Aurora adds the two former in-game milestones without duplicating shared awards',()=>{
 const rows=[{plays:9,clears:9,rating:9},{plays:1,clears:0,rating:20}]
 const marks=()=>auroraAwards(rows).filter(a=>a[2]).map(a=>a[0])
 assert.deepEqual(marks(),['初めての演奏','夜明け'])
 rows.push({plays:1,clears:1,rating:10,six:true,mirror:true})
 assert.deepEqual(marks(),['初めての演奏','夜明け','積み重ね','高みへ','鏡の世界','六重奏'])
 assert.equal(new Set(auroraAwards([]).map(a=>a[0])).size,35)
 assert.deepEqual(auroraAwards([],id=>id==='watch'||id==='level-ten').filter(a=>a[2]).map(a=>a[0]),['高みへ','観客'])
})
