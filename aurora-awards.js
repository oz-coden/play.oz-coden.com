// Read the game's lifetime marks. Never create a database ahead of the player
// or load recordings, custom charts or audio into the directory.
const prefix='score-v2:progress:'
import {awardGroups, originals, series, readAward} from './aurora-index.js'

// Keep the Play shelf's existing tuple format. All conditions and labels
// come from the same build that produced the standalone game.
export function auroraAwardGroups(rows, has=()=>false) {
 return awardGroups({originals,series},rows,has).map(([label,items])=>[
   label,items.map(a=>[a.name,a.hint,a.earned,a.hidden])
 ])
}
function savedAwards(rows) {
 return auroraAwardGroups(rows,readAward)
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
