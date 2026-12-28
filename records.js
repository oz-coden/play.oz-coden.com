export const ranks=[[1,'はじめの一歩'],[25,'見習い調査員'],[50,'障害解析官'],[75,'復旧の達人'],[100,'全域復旧']]
export function progress(games,state){
 const done=games.filter(g=>state[g.code]?.normal||state[g.code]?.expert).length
 const hard=games.filter(g=>state[g.code]?.expert).length
 const percent=Math.floor(100*done/games.length)
 const awards=ranks.map(([p,name])=>[name,p===1?'初めてクリア':'クリア率 '+p+'%',percent>=p])
 const rank=awards.filter(a=>a[2]).at(-1)?.[0]||'探索者'
 const some=(code,fn)=>['normal','expert'].some(m=>fn(state[code]?.[m]))
 awards.push(['時の番人','504 で 5.00 秒',some(504,r=>r?.exact)],
 ['一発解錠','403 で一度で正解',some(403,r=>r?.moves===1)],
 ['紅茶の名人','418 を6手以内でクリア',some(418,r=>r?.moves<=6)],
 ['お断り二人組','418 と 483 を両方クリア',[418,483].every(c=>some(c,Boolean))],
 ['雲の上の整備士','Cloudflare の6作をクリア',games.filter(g=>g.code>=520).every(g=>some(g.code,Boolean))],
 ['限界突破','上級で初クリア',hard>0],['完全復旧','全作を上級でクリア',hard===games.length])
 awards.push(
   ['迷路の達人','404 と 410 の上級をクリア',[404,410].every(c=>!!state[c]?.expert),true],
   ['アイスティー','418 と 483 の上級をクリア',[418,483].every(c=>!!state[c]?.expert),true])
 return {done,hard,percent,rank,awards}
}
export function merge(old,ms,moves,exact){
 return {ms:Math.min(ms,old?.ms??Infinity),moves:Math.min(moves,old?.moves??Infinity),exact:!!(exact||old?.exact)}
}
export function read(storage,games){
 const data={}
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
