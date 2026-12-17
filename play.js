import {games} from './catalog.js'
import {progress,merge,key,read} from './records.js'
const $=s=>document.querySelector(s)
export const code=Number($('.play')?.dataset.code)||0
export const game=games.find(g=>g.code===code)
export const expert=new URLSearchParams(location.search).get('mode')==='expert'
const mode=expert?'expert':'normal'
const suffix=expert?'?mode=expert':''
const unavailable=()=>$('#privacy').textContent='保存できないため、このページを離れると今回の記録は消えます。'
let storage
try{storage=window.localStorage;storage.getItem('oz.play')}catch{unavailable()}
let state=read(storage,games)
const format=r=>r?(r.ms/1000).toFixed(2)+'秒 · '+r.moves+'手':'未クリア'
function best(){
 $('#best').textContent='自己ベスト　'+format(state[code][mode])
}
export function save(ms,moves,exact){
 if(storage)state=read(storage,games)
 const before=progress(games,state).awards
 const next=merge(state[code][mode],ms,moves,exact)
 state[code][mode]=next
 try{storage.setItem(key(code,mode),JSON.stringify(next))}catch{storage=null;unavailable()}
 best()
 const earned=progress(games,state).awards.filter((a,i)=>a[2]&&!before[i][2]).map(a=>a[0])
 return earned.length?'　実績解除！ '+earned.join('・'):''
}
for(const b of document.querySelectorAll('[data-mode]')){
 b.setAttribute('aria-pressed',b.dataset.mode===mode)
 b.onclick=()=>{if(b.dataset.mode!==mode) location.assign(location.pathname+(expert?'':'?mode=expert'))}
}
for(const a of document.querySelectorAll('a[href="/errors/"],a[href="/awards/"]'))a.href+=suffix
const rows=[...document.querySelectorAll('.entry')]
$('[data-random]').onclick=()=>{
 const ids=rows.length?rows.filter(r=>!r.hidden).map(r=>r.dataset.id):games.map(g=>g.code).filter(id=>id!==code)
 if(ids.length) location.assign('/errors/'+ids[Math.floor(Math.random()*ids.length)]+'/'+suffix)
}
function refresh(){
 if(storage)state=read(storage,games)
 if(code)return best()
 const {done,hard,rank,percent,awards}=progress(games,state)
 $('#rank').textContent='称号　'+rank
 $('progress').value=done
 $('progress').setAttribute('aria-label','クリア率')
 $('#count').textContent=done+' / '+games.length+' クリア　'+percent+'%'
 $('#hard').textContent='上級 '+hard+' / '+games.length
 if($('#awards')){
   $('#earned').textContent=awards.filter(a=>a[2]).length+' / '+awards.length+' 獲得'
   $('#awards').innerHTML=awards.map(([name,hint,ok])=>`<div class="line badge"><span><b>${name}</b><small>${hint}</small></span><span class="${ok?'done':''}">${ok?'✓ 獲得':'未獲得'}</span></div>`).join('')
   return
 }
 const filter=$('#filter').value
 const term=$('input[type=search]').value.trim().toLowerCase()
 rows.forEach((row,i)=>{
   const {code,group,title,name,info}=games[i]
   const r=state[code][mode],stats=row.querySelector('.stats')
   stats.textContent=(r?'✓ クリア　':'')+format(r)
   stats.classList.toggle('done',!!r)
   row.href='/errors/'+code+'/'+suffix
   const match=filter==='すべて'||filter===group||(filter==='ジョーク・提案'&&[418,483].includes(code))||(filter==='未クリア'&&!r)||(filter==='クリア済み'&&r)
   row.hidden=!match||![code,title,name,info,group].join(' ').toLowerCase().includes(term)
 })
 $('#empty').hidden=rows.some(r=>!r.hidden)
 $('[data-random]').disabled=!$('#empty').hidden
}
if(rows.length){
 $('#filter').onchange=refresh
 $('input[type=search]').oninput=refresh
}
window.addEventListener('pageshow',refresh)
window.addEventListener('storage',refresh)
refresh()
