(() => {
 const form=document.querySelector('#ws-form'), screen=document.querySelector('#ws-screen')
 const selected=k=>document.querySelector('[data-'+k+'][aria-pressed=true]')
 document.querySelectorAll('[data-size],[data-site]').forEach(btn=>btn.onclick=()=>{
   let key=btn.dataset.site?'site':'size'
   selected(key).setAttribute('aria-pressed','false')
   btn.setAttribute('aria-pressed','true')
   const site=selected('site'), size=selected('size')
   screen.src='/assets/products/'+site.dataset.site+size.dataset.size+'.webp'
   screen.alt=site.textContent+' '+size.textContent+' layout'
   document.querySelector('#open-demo').href='/demos/'+site.dataset.site+'/'
 })
 document.querySelector('#similar').onclick=()=>form.elements.example.value=selected('site').textContent
 const method=form.elements.method, reply=form.querySelector('#reply')
 function contact(){
   const tel=method.value==='Phone'
   reply.value=''
   reply.autocomplete=reply.type=tel?'tel':'email'
   reply.name=tel?'phone':'email'
   if(tel)reply.pattern='(?=(?:[^0-9]*[0-9]){7,15}[^0-9]*$)[0-9 +\\(\\).\\-]+'
   else reply.removeAttribute('pattern')
   document.querySelector('#reply-label').textContent=tel?'Phone number':'Email address'
 }
 method.onchange=contact
 contact()
 const submit=form.querySelector('button'), status=form.querySelector('[role=status]')
 const local=!['jasonarts.com','www.jasonarts.com'].includes(location.hostname)
 if(local)status.textContent='Local preview only. No messages will be sent.'
 form.onsubmit=async event=>{
   event.preventDefault()
   if(submit.disabled||form.elements._gotcha.value)return
   submit.disabled=true
   status.textContent='Sending…'
   try{
     if(local){status.textContent='Preview complete. No message was sent.';return}
     const result=await fetch(form.action,{method:'POST',headers:{Accept:'application/json'},body:new FormData(form),signal:AbortSignal.timeout(20000)})
     if(!result.ok)throw Error()
     status.textContent='Thanks! I’ll be in touch about your preview.'
     window.dispatchEvent(new Event('ja-contact-success'))
     form.reset()
     contact()
   }catch{status.textContent='I couldn’t confirm your request. Please try again or use the Contact link.'}
   finally{submit.disabled=false}
 }
 submit.disabled=false
})()
document.querySelector("#year").textContent=new Date().getFullYear()
