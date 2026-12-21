'use strict';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const menu=$('#menu'), nav=$('#links')
function openMenu(on){
 nav.classList.toggle('open',on)
 menu.setAttribute('aria-expanded',String(on))
 menu.textContent=on?'Close':'Menu'
}
menu.onclick=()=>openMenu(!nav.classList.contains('open'))
nav.onclick=()=>openMenu(false)
const film=$('#film'),video=$('video'),guide=$('#guide'),box=$('#lightbox')
all('dialog').forEach(d=>{
 d.querySelector('.close').onclick=()=>d.close()
 d.addEventListener('click',e=>{
  const r=d.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()
 })
})
all('[data-film]').forEach(btn=>btn.onclick=()=>{
 openMenu(false);film.showModal();video.currentTime=0;video.play().catch(()=>video.focus())
})
film.onclose=()=>video.pause()
all('[data-guide]').forEach(btn=>btn.onclick=()=>{openMenu(false);guide.showModal();guide.scrollTop=0})
$('#openCard').onclick=()=>$('#card').showModal()
let scene=0
const descriptions=['Dew Ritual in warm light on a round stone plinth','Amber bottle beside its ivory carton','The glass pipette lifted from the open bottle']
function gallery(shift){
 scene=(scene+shift+3)%3
 $('#small').srcset='web/mobile'+scene+'.webp'
 $('#campaign').src='web/scene'+scene+'.webp'
 $('#campaign').alt=descriptions[scene]
 $('#sceneTitle').textContent='0'+(scene+1)+'  /  03'
 if(box.open){$('#lightbox img').src=$('#campaign').src;$('#lightbox img').alt=descriptions[scene]}
}
$('.expand').onclick=()=>{box.showModal();gallery(0)}
all('.prev').forEach(el=>el.onclick=()=>gallery(-1))
all('.next').forEach(el=>el.onclick=()=>gallery(1))
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')openMenu(false)
 if(box.open||e.target.closest('.stage')){
  if(e.key==='ArrowLeft')gallery(-1)
  if(e.key==='ArrowRight')gallery(1)
 }
})
let origin
$('.stage').onpointerdown=e=>{origin=e.target.closest('button')?null:e.clientX}
$('.stage').onpointerup=e=>{if(origin!=null&&Math.abs(e.clientX-origin)>42)gallery(e.clientX<origin?1:-1);origin=null}
const spin=$('#spin'),slider=$('#rotate input'),studio=$('#studio'),parts=all('details')
const frames=[]
function prime(){
 if(frames.length)return
 for(let i=0;i<48;i++){let f=new Image();f.src='web/spin/'+i+'.webp';frames.push(f)}
}
studio.addEventListener('pointerenter',prime,{once:true})
let active=0,angle=0,drag=null
function setAngle(value){
 angle=(value%48+48)%48
 spin.src='web/spin/'+angle+'.webp'
 slider.value=angle
 const label=angle*7.5+'°'
 $('#angle').textContent=label
 slider.setAttribute('aria-valuetext',label)
 spin.alt='Dew Ritual at '+label+(angle===24?', rear sun emblem':'')
}
slider.oninput=()=>{prime();setAngle(+slider.value)}
$('#left').onclick=()=>setAngle(angle-1)
$('#right').onclick=()=>setAngle(angle+1)
$('#reset').onclick=()=>setAngle(0)
spin.onpointerdown=e=>{
 if(active||!e.isPrimary)return
 prime();spin.setPointerCapture(e.pointerId);drag={x:e.clientX,n:angle}
}
spin.onpointermove=e=>{if(drag)setAngle(drag.n+Math.round((e.clientX-drag.x)*48/spin.clientWidth))}
spin.onpointercancel=spin.onlostpointercapture=spin.onpointerup=()=>{drag=null}
function present(i){
 active=i
 studio.classList.toggle('static',i!==0)
 $('.badge').hidden=$('#rotate').hidden=i!==0
 if(i===0)setAngle(angle)
 else{
  spin.src=i===1?'web/scene2.webp':'web/scene1.webp'
  spin.alt=descriptions[i===1?2:1]
 }
}
parts.forEach((part,i)=>part.ontoggle=()=>{
 if(part.open){
  parts.forEach(p=>{if(p!==part)p.open=false})
  present(i)
  if(innerWidth<=700&&studio.getBoundingClientRect().bottom<innerHeight*.25)studio.scrollIntoView({block:'center'})
 }else if(!parts.some(p=>p.open))present(0)
})





;(()=>{
 const buttons=[...document.querySelectorAll('.choices button')]
 const select=index=>buttons.forEach((button,i)=>{
  button.setAttribute('aria-pressed',String(i===index))
  for(const selector of ['.plates img','.notes p']) document.querySelectorAll(selector)[i].hidden=i!==index
 })
 buttons.forEach((button,i)=>{
  button.onclick=()=>select(i)
  button.onkeydown=e=>{
   const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[e.key]
   if(step){e.preventDefault();const j=(i+step+buttons.length)%buttons.length;buttons[j].focus();select(j)}
  }
 })
})()
