import {games} from './catalog.js'
import {progress,merge,key,read,markKey,ranks} from './records.js'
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
export function saveResult({win,ms,moves,exact,mark}){
 if(storage)state=read(storage,games)
 const before=progress(games,state).awards
 if(win){
   if(code===403 && (moves===5 || state[code][mode]?.moves===5))mark='fifth'
   const next=merge(state[code][mode],ms,moves,exact)
   state[code][mode]=next
   try{storage.setItem(key(code,mode),JSON.stringify(next))}catch{storage=null;unavailable()}
   best()
 }
 if(mark && !state.marks.has(mark)){
   state.marks.add(mark)
   try{storage.setItem(markKey(mark),'1')}catch{storage=null;unavailable()}
 }
 const earned=progress(games,state).awards.filter((a,i)=>a[2]&&!before[i][2]).map(a=>a[0])
 return earned.length?'　実績解除！ '+earned.join('・'):''
}
for(const b of document.querySelectorAll('[data-mode]')){
 b.setAttribute('aria-pressed',b.dataset.mode===mode)
 b.onclick=()=>{if(b.dataset.mode!==mode) location.assign(location.pathname+(expert?'':'?mode=expert')+location.hash)}
}
for(const a of document.querySelectorAll('a[href="/errors/"],a[href="/awards/"]'))a.href+=suffix
const rows=[...document.querySelectorAll('.entry')]
$('[data-random]').onclick=()=>{
 const ids=rows.length?rows.filter(r=>!r.hidden).map(r=>r.dataset.id):games.map(g=>g.code).filter(id=>id!==code)
 if(ids.length) location.assign('/errors/'+ids[Math.floor(Math.random()*ids.length)]+'/'+suffix)
}
const badges=awards=>awards.map(([name,hint,ok,secret])=>secret&&!ok?'<div class="line badge"><span><b>？？？</b><small>隠し実績</small></span><span>未獲得</span></div>':`<div class="line badge"><span><b>${name}</b><small>${hint}</small></span><span class="${ok?'done':''}">${ok?'✓ 獲得':'未獲得'}</span></div>`).join('')
let allOpen
function renderGroups(root,groups){
 for(const [index,[name,items]] of groups.entries()){
   let group=root.children[index]
   if(!group){
     group=document.createElement('details')
     group.open=allOpen??(index===0)
     group.innerHTML='<summary></summary><div></div>'
     root.append(group)
   }
   group.firstChild.textContent=name+'　'+items.filter(r=>r[2]).length+' / '+items.length
   group.lastChild.innerHTML=badges(items)
 }
}
const town=$('#metructureAwards')
if(town){
 const catalogue=JSON.parse($('#metructure-awards').textContent)
 const updateTown=()=>{
   try{
     const groups=catalogue.map(([group,items])=>[group,items.map(([name,hint,key,secret])=>
       [name,hint,storage?.getItem(key)==='1',secret])])
     const rows=groups.flatMap(([,items])=>items)
     $('#metructureCount').textContent=rows.filter(r=>r[2]).length+' / '+rows.length+' 獲得'
     renderGroups(town,groups)
   }catch{
     $('#metructureCount').textContent='実績を読み込めませんでした。'
   }
 }
 window.addEventListener('pageshow',updateTown)
 window.addEventListener('storage',e=>{
   if(!e.key||e.key.startsWith('metructure.v1.award.'))updateTown()
 })
 updateTown()
}
const rhythm=$('#auroraAwards')
if(rhythm){
 const expand=open=>{
   allOpen=open
   for(const group of document.querySelectorAll('.shelf details'))group.open=open
 }
 $('#expandAll').onclick=()=>expand(true)
 $('#collapseAll').onclick=()=>expand(false)
 const update=async()=>{
   try{
     const {loadAuroraAwards}=await import('./aurora-awards.js')
     const groups=await loadAuroraAwards()
     const rows=groups.flatMap(([,items])=>items)
     $('#auroraCount').textContent=rows.filter(r=>r[2]).length+' / '+rows.length+' 獲得'
     renderGroups(rhythm,groups)
   }catch{
     rhythm.textContent='演奏記録を読み込めませんでした。'
   }
 }
 window.addEventListener('pageshow',update)
 window.addEventListener('focus',update)
 window.addEventListener('storage',update)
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
   renderGroups($('#awards'),[
     ['称号',awards.slice(0,ranks.length)],
     ['チャレンジ',awards.slice(ranks.length).filter(a=>!a[3])],
     ['隠し実績',awards.filter(a=>a[3])]
   ])
   return
 }
 const filter=$('#filter').value
 const terms=OzUI.words($('#query').value)
 let visible=0
 rows.forEach((row,i)=>{
   const {code,group,title,name,info,help}=games[i]
   const r=state[code][mode],stats=row.querySelector('.stats')
   stats.textContent=(r?'✓ クリア　':'')+format(r)
   stats.classList.toggle('done',!!r)
   row.href='/errors/'+code+'/'+suffix
   const match=!filter||filter===group||(filter==='ジョーク・提案'&&['ジョーク','提案'].includes(group))||(filter==='未クリア'&&!r)||(filter==='クリア済み'&&r)
   row.hidden=!match||!OzUI.matches(OzUI.normalize([code,title,name,info,help,group].join(' ')),terms)
   if(!row.hidden)visible++
 })
 $('#result').textContent=visible?visible+' 件のゲーム':'該当するゲームはありません。検索語や絞り込みを変更してください。'
 $('[data-random]').disabled=!visible
}
if(rows.length)OzUI.bindDirectory(refresh)
window.addEventListener('pageshow',refresh)
window.addEventListener('storage',refresh)
if(!rows.length)refresh()
