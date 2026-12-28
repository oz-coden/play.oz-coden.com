// Read the game's lifetime marks. Never create a database ahead of the player
// or load recordings, custom charts or audio into the directory.
const prefix='score-v2:progress:'
export function auroraAwards(rows){
 const played=rows.filter(row=>row?.plays>0)
 return [
   ['初めての演奏','手動で1曲を最後まで演奏',played.length>0],
   ['FC','全判定が GOOD 以上',played.some(row=>row.fc===true)],
   ['FC+','全判定が GREAT 以上',played.some(row=>row.fcPlus===true)],
   ['AA · ALL AURORA','全判定が AURORA',played.some(row=>row.perfect===true)]
 ]
}
export function loadAuroraAwards(){
 return new Promise((resolve,reject)=>{
   const open=indexedDB.open('aurora.rhythm')
   open.onupgradeneeded=()=>{
     open.transaction.abort()
     resolve(auroraAwards([]))
   }
   open.onblocked=open.onerror=()=>reject(Error('Aurora Rhythm'))
   open.onsuccess=()=>{
     const db=open.result
     try{
       const tx=db.transaction('takes','readonly')
       const rows=tx.objectStore('takes').getAll(IDBKeyRange.bound(prefix,prefix+'\uffff'))
       tx.oncomplete=()=>resolve(auroraAwards(rows.result))
       tx.onabort=()=>reject(tx.error)
     }catch(e){reject(e)}
     finally{db.close()}
   }
 })
}
