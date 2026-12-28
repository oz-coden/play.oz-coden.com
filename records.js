export const ranks=[[1,'はじめの一歩'],[25,'見習い調査員'],[50,'障害解析官'],[75,'復旧の達人'],[100,'全域復旧']]
export function progress(games,state){
 const done=games.filter(g=>state[g.code]?.normal||state[g.code]?.expert).length
 const hard=games.filter(g=>state[g.code]?.expert).length
 const percent=Math.floor(100*done/games.length)
 const awards=ranks.map(([p,name])=>[name,p===1?'初めてクリア':'クリア率 '+p+'%',percent>=p])
 const rank=awards.filter(a=>a[2]).at(-1)?.[0]||'探索者'
 const some=(code,fn)=>['normal','expert'].some(m=>fn(state[code]?.[m]))
 const all=(group,fn)=>games.filter(g=>g.group===group).every(g=>fn(g.code))
 const cleared=c=>some(c,Boolean)
 const expert=c=>!!state[c]?.expert
 const marked=id=>state.marks?.has(id)??false
 awards.push(['時の番人','504 で 5.00 秒',some(504,r=>r?.exact)],
 ['一発解錠','403 で一度で正解',some(403,r=>r?.moves===1)],
 ['紅茶の名人','418 を6手以内でクリア',some(418,r=>r?.moves<=6)],
 ['お断り二人組','418 と 483 を両方クリア',[418,483].every(c=>some(c,Boolean))],
 ['雲の上の整備士','Cloudflare の6作をクリア',all('Cloudflare',cleared)],
 ['クライアントの責任','HTTP 4xx を全クリア',all('HTTP 4xx',cleared)],
 ['サーバーの責任','HTTP 5xx を全クリア',all('HTTP 5xx',cleared)],
 ['限界突破','上級で初クリア',hard>0],
 ['熟練技師','上級で10作クリア',hard>=10],
 ['主任技師','上級で20作クリア',hard>=20],
 ['完全復旧','全作を上級でクリア',hard===games.length],
 ['神の目分量','411 で誤差ゼロ',some(411,r=>r?.exact)],
 ['電光石火','425 で合図から200ミリ秒以内に反応',marked('quick')],
 ['最小限の復旧','500 を3手でクリア',some(500,r=>r?.moves===3)])
 awards.push(
   ['迷路の達人','404 と 410 の上級をクリア',[404,410].every(expert),true],
   ['アイスティー','418 と 483 の上級をクリア',[418,483].every(expert),true],
   ['力こそパワー','405 を＋1だけでクリア',marked('ones'),true],
   ['人間二分探索','403 を5回目で解錠',marked('fifth')||some(403,r=>r?.moves===5),true],
   ['待てない人','425 で5回連続フライング',marked('early'),true],
   ['無限ループって怖くね？','508 を5回連続クリア',marked('loop'),true],
   ['雲の上の住人','Cloudflare の6作を上級でクリア',all('Cloudflare',expert),true])
 return {done,hard,percent,rank,awards}
}
export function merge(old,ms,moves,exact){
 return {ms:Math.min(ms,old?.ms??Infinity),moves:Math.min(moves,old?.moves??Infinity),exact:!!(exact||old?.exact)}
}
// Keep one-off achievements independent of clear records and personal bests.
export const markKey=id=>'oz.play.award.'+id
export function read(storage,games){
 const data={marks:new Set()}
 for(const id of ['ones','fifth','early','loop','quick']){
   try{if(storage.getItem(markKey(id))==='1')data.marks.add(id)}catch{}
 }
 for(const {code} of games){
   data[code]={}
   for(const mode of ['normal','expert']){
     try{
       const r=JSON.parse(storage.getItem(key(code,mode)))
       if(r && Number.isFinite(r.ms)&&r.ms>=0&&Number.isInteger(r.moves)&&r.moves>0)
         data[code][mode]=r
     }catch{}
   }
 }
 return data
}
export const key=(code,mode)=>'oz.play.v1.'+code+'.'+mode
