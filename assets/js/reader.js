(()=>{
 const pages=[...document.querySelectorAll('.sample')], dialog=document.querySelector('#reader')
 const img=dialog.querySelector('img'),stage=dialog.querySelector('.stage')
 let index=0
 function show(n){
 index=(n+pages.length)%pages.length
 img.src=pages[index].href
 img.alt=pages[index].querySelector('img').alt
 dialog.querySelector('output').textContent=(index+1)+' / '+pages.length
 stage.classList.remove('large')
 stage.scrollTo(0,0)
 dialog.querySelector('.zoom').textContent='Zoom in'
 }
 pages.forEach((a,i)=>a.onclick=e=>{
 if(e.metaKey||e.ctrlKey||e.shiftKey||!dialog.showModal)return
 e.preventDefault();show(i);dialog.showModal()
 })
 dialog.querySelector('.prev').onclick=()=>show(index-1)
 dialog.querySelector('.next').onclick=()=>show(index+1)
 dialog.querySelector('.close').onclick=()=>dialog.close()
 dialog.querySelector('.zoom').onclick=img.onclick=()=>{
 const big=stage.classList.toggle('large')
 dialog.querySelector('.zoom').textContent=big?'Fit page':'Zoom in'
 if(big)stage.scrollTo((stage.scrollWidth-stage.clientWidth)/2,(stage.scrollHeight-stage.clientHeight)/2)
 }
 dialog.onkeydown=e=>{
 if(stage.classList.contains('large'))return
 if(e.key==='ArrowRight')show(index+1)
 if(e.key==='ArrowLeft')show(index-1)
 }
})()
