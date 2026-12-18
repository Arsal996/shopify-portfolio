(()=>{
 let track=document.querySelector('.track'), slides=[...track.children], choices=[...document.querySelectorAll('.picker button')], counter=document.querySelector('output')
 let current=0, count=0, step=0
 const fmt=n=>String(n).padStart(2,'0')
 function select(i){
   current=i
   const end=i+count
   counter.textContent=fmt(i+1)+(count===2?'–'+fmt(end):'')+' / '+fmt(slides.length)
   slides.forEach((el,n)=>{
     const visible=n>=i&&n<end
     el.inert=!visible
     el.classList.toggle('active',visible)
     choices[n].setAttribute('aria-pressed',visible)
   })
   const btn=choices[i],list=btn.parentElement
   list.scrollLeft=btn.offsetLeft-(list.clientWidth-btn.clientWidth)/2
 }
 const last=()=>slides.length-count
 function jump(i,instant=false){
   track.scrollTo({left:i*step,behavior:instant||Math.abs(i-current)>1?'instant':'auto'})
 }
 function move(dir){jump((current+dir+last()+1)%(last()+1))}
 document.querySelector('#prev').onclick=()=>move(-1)
 document.querySelector('#next').onclick=()=>move(1)
 const allSlides=slides, allChoices=choices
 allChoices.forEach(btn=>btn.onclick=()=>jump(Math.min(last(),choices.indexOf(btn))))
 const filters=[...document.querySelectorAll('[data-filter]')]
 filters.forEach(btn=>btn.onclick=()=>{
   filters.forEach(f=>f.setAttribute('aria-pressed',btn===f))
   const kind=btn.dataset.filter
   allSlides.forEach((el,i)=>{el.hidden=allChoices[i].hidden=kind!=='all'&&kind!==el.dataset.kind})
   slides=allSlides.filter(el=>!el.hidden)
   choices=allChoices.filter(el=>!el.hidden)
   current=0
   resize()
 })
 track.addEventListener('scroll',()=>{
    const n=Math.max(0,Math.min(last(),Math.round(track.scrollLeft/step)))
    if(n!==current)select(n)
 },{passive:true})
 track.onkeydown=e=>{
   if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}
 }
 function resize(){
   step=slides[1].getBoundingClientRect().left-slides[0].getBoundingClientRect().left
   count=step<track.clientWidth*.75?2:1
   select(Math.min(current,last()))
   jump(current,true)
 }
 resize()
 new ResizeObserver(resize).observe(track)
})()

if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const observer=new IntersectionObserver(entries=>{
   for(const {target,isIntersecting} of entries){
     if(!isIntersecting)continue
     observer.unobserve(target)
     const start=performance.now(),limit=Number(target.dataset.value)
     function frame(t){
       const progress=Math.min(1,(t-start)/850)
       target.textContent=Math.round(limit*(1-(1-progress)**3))+'+'
       if(progress<1)requestAnimationFrame(frame)
     }
     requestAnimationFrame(frame)
   }
 })
 document.querySelectorAll('[data-value]').forEach(el=>observer.observe(el))
}
