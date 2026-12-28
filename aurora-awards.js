// Read the game's lifetime marks. Never create a database ahead of the player
// or load recordings, custom charts or audio into the directory.
const prefix='score-v2:progress:'
import {originals} from './aurora-index.js'
const songs=['afterglow','night','prism','fracture','overdrive']
const levels=['solo','normal','full','veryHard']
export function auroraAwards(rows,has=()=>false){
 const played=rows.filter(row=>row?.plays>0)
 const any=fn=>played.some(fn)
 const hits=played.reduce((n,r)=>n+(r.hits||0),0)
 const cleared=r=>r.clears>0
 const catalog=fn=>new Set(played.filter(fn).map(r=>originals[r.id]).filter(Boolean))
 const clears=catalog(cleared), fc=catalog(r=>r.fc), aa=catalog(r=>r.perfect)
 const allSongs=marks=>songs.every(song=>levels.some(level=>marks.has(song+'/'+level)))
 return [
   ['初めての演奏','手動で1曲を最後まで演奏',played.length>0],
   ['FC','全判定が GOOD 以上',any(r=>r.fc)],
   ['FC+','全判定が GREAT 以上',any(r=>r.fcPlus)],
   ['AA · ALL AURORA','全判定が AURORA',any(r=>r.perfect)],
   ['夜明け','初めてクリア',any(cleared)],
   ['光を集めて','Aurora の始点と保持をすべて成功',any(r=>r.lights)],
   ['一筋の光','100コンボ達成',any(r=>r.combo>=100)],
   ['光の奔流','300コンボ達成',any(r=>r.combo>=300)],
   ['千の音','累計1,000ノーツ成功',hits>=1000],
   ['万華鏡','累計10,000ノーツ成功',hits>=10000],
   ['星空の旅人','収録5曲をすべてクリア',allSongs(clears)],
   ['鏡の世界','ミラーでクリア',any(r=>r.mirror&&cleared(r))],
   ['六重奏','6鍵でクリア',any(r=>r.six&&cleared(r))],
   ['極光','VERY HARD でクリア',any(r=>r.level==='veryHard'&&cleared(r))],
   ['五つの星','収録5曲の HARD で FC',songs.every(s=>fc.has(s+'/full'))],
   ['限界の向こう側','Aurora Overdrive の VERY HARD で FC',fc.has('overdrive/veryHard')],
   ['完璧主義者','収録5曲でそれぞれ AA',allSongs(aa)],
   ['白夜','収録全20譜面をクリア',clears.size===20],
   ['永遠の輝き','収録全20譜面で AA',aa.size===20],
   ['作曲家の第一歩','エディタでノーツを配置して譜面を作る',has('create')],
   ['自業自得','自作譜面を最後まで演奏してクリア失敗',has('own-fail')],
   ['有言実行','自作譜面で FC',has('own-fc')],
   ['あと一歩','MISS が1つだけ',has('near'),true],
   ['せっかち','1曲で FAST が30回以上',has('fast'),true],
   ['重役出勤','1曲で SLOW が30回以上',has('slow'),true],
   ['観客','お手本を飛ばさずに最後まで鑑賞',has('watch'),true]
 ]
}
function savedAwards(rows){
 return auroraAwards(rows,key=>{
   try{return localStorage.getItem('aurora.award.'+key)==='1'}catch{return false}
 })
}
export function loadAuroraAwards(){
 return new Promise((resolve,reject)=>{
   const open=indexedDB.open('aurora.rhythm')
   open.onupgradeneeded=()=>{
     open.transaction.abort()
     resolve(savedAwards([]))
   }
   open.onblocked=open.onerror=()=>reject(Error('Aurora Rhythm'))
   open.onsuccess=()=>{
     const db=open.result
     try{
       const tx=db.transaction('takes','readonly')
       const rows=tx.objectStore('takes').getAll(IDBKeyRange.bound(prefix,prefix+'\uffff'))
       tx.oncomplete=()=>resolve(savedAwards(rows.result))
       tx.onabort=()=>reject(tx.error)
     }catch(e){reject(e)}
     finally{db.close()}
   }
 })
}
