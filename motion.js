(()=>{
 const get=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
 const story=get('#story'), pin=get('.pin'),stage=get('#stage')
 const [intro,store,numbers]=all('.speech')
 const shop=get('.shop'),report=get('.report'), order=get('.order'),frame=get('.frame')
 const tabs=all('[data-seek]'), columns=all('.column'), prompt=get('.scrollPrompt')
 const silk=get('#silk'),ctx=silk.getContext('2d'),reduced=matchMedia('(prefers-reduced-motion:reduce)')
 const clamp=n=>Math.min(1,Math.max(0,n))
 const step=(a,b,n)=>{let x=clamp((n-a)/(b-a));return x*x*(3-2*x)}
 let distance=0,p=0,target=0,raf=0,prev=-1,scene=-1,time=0,start=0
 const layer=(node,opacity,transform)=>{
  node.style.opacity=opacity
  node.style.visibility=opacity<.001?'hidden':'visible'
  node.style.transform=transform
 }
 function waves(t){
  const w=silk.width,h=silk.height
  ctx.clearRect(0,0,w,h)
  const grad=ctx.createLinearGradient(0,0,w,h*.3)
  grad.addColorStop(0,'#416fff00');grad.addColorStop(.38,'#446eff44');grad.addColorStop(.7,'#639aff');grad.addColorStop(1,'#accfff')
  ctx.strokeStyle=grad;ctx.lineWidth=.85*w/1260+.22
  for(let i=0;i<39;i++){
   const j=i/38
   ctx.globalAlpha=.07+Math.pow(j,4)*.31;ctx.beginPath()
   ctx.moveTo(-10,h*(.67+.12*j))
   ctx.bezierCurveTo(w*.43,h*(.8+.23*j+Math.sin(t)*.08),w*.51,h*(.15-.24*j+.32*Math.cos(t+j)),w*.75,h*(.56+.2*j+.1*Math.sin(t)))
   ctx.bezierCurveTo(w*.89,h*(.81+.26*j+.27*Math.cos(t+j)),w*.94,h*(.32+.25*j),w*1.08,h*(.13+.12*j))
   ctx.stroke()
  }
 }
 function paint(value,instant){
  const state=value<.264?0:value<.632?1:2
  if(scene!==state){
   scene=state
   ;[intro,store,numbers].forEach((el,i)=>{el.inert=i!==state;tabs[i].classList.toggle('on',scene===i);tabs[i].setAttribute('aria-pressed',String(i===state))})
   prompt.querySelector('span').textContent=['Scroll to explore','Keep scrolling','Selected work'][scene]
  }
  const t=reduced.matches?[0,.535,.94][state]:value
  if(prev===t&&!instant)return
  prev=t
  const at=(a,b)=>step(a,b,t)
  const exit=at(.19,.337),build=at(.22,.374),flip=at(.55,.70),rise=at(.589,.739)
  const warm=at(.15,.39)-at(.54,.76),cool=at(.56,.83)
  get('.haze').style.opacity=warm
  get('.light').style.filter='hue-rotate('+(-55*cool)+'deg)'
  silk.style.filter='hue-rotate('+(warm*145-58*cool)+'deg)'
  waves(t*11)
  ;[1-at(.208,.277),at(.25,.319)-at(.575,.645),at(.618,.702)].forEach((v,i)=>{
   const y=(i===0||i===1&&t>.5?-1:1)*(1-v)*37
   layer([intro,store,numbers][i],v,'translateY('+y+'px)')
  })
  layer(stage,1-exit,'translateY('+exit*31+'%)')
  if(!stage.classList.contains('ready')){
   const x=at(.0,.31)
   stage.querySelector('img').style.transform='perspective(600px) rotateY('+x*360+'deg) rotateZ('+22*x+'deg) scale('+(1-exit*.8)+')'
  }
  const spin=at(.30,.55)
  layer(shop,build-flip,'translate3d('+(28*(1-build)-36*flip)+'%,'+(-22*(1-build)-17*flip)+'%,0) rotateY('+(-74+57*build+spin*24+76*flip)+'deg) rotateX('+(23-17*build-6*spin+13*flip)+'deg) rotateZ('+(-16+20*build-8*spin+9*flip)+'deg) scale('+(.62+build*.38-flip*.32)+')')
  ;['.browserTop','.brandline','.merch','.shopText','.specs'].forEach((key,i)=>{
   let x=at(.278+i*.021,.379+i*.021)
   layer(get(key),x,'translate3d('+((i%2?-1:1)*40*(1-x))+'%,'+((1-x)*70)+'%,'+((1-x)*110)+'px)')
  })
  const bottle=at(.354,.492)
  layer(frame,bottle,'translate3d('+(1-bottle)*46+'%,'+(bottle-1)*50+'%,'+(16+(1-bottle)*120)+'px) rotateZ('+(1-bottle)*30+'deg)')
  function pop(n,x){layer(n,x,'translate3d(0,'+((1-x)*75)+'%,42px) scale('+(.66+.34*x+.08*Math.sin(x*Math.PI))+')')}
  pop(order,at(.44,.51))
  layer(report,rise,'translate3d('+(1-rise)*34+'%,'+(1-rise)*18+'%,0) rotateY('+(-62+44*rise+25*at(.7,1))+'deg) rotateX('+(31-24*rise)+'deg) rotateZ('+(18-25*rise+10*at(.7,1))+'deg) scale('+(.58+.42*rise)+')')
  columns[0].style.height=(1+54*at(.67,.804))+'%'
  columns[1].style.height=(1+54*at(.67,.804)+41.25*at(.705,.89))+'%'
  get('#gain').textContent=Math.round(75*at(.705,.89))
  pop(get('.roas'),at(.78,.865));pop(get('.returnBadge'),at(.847,.926))
  window.storyProgress=t;window.dispatchEvent(new CustomEvent('experience',{detail:t}))
 }
 function update(now){
  raf=0
  const dt=Math.min(70,Math.max(1,now-time));time=now
  p+= (target-p)*(reduced.matches?1:1-Math.exp(-dt/68))
  if(Math.abs(p-target)<.00045)p=target
  paint(p)
  if(p!==target)raf=requestAnimationFrame(update)
 }
 function moved(){
  target=clamp((scrollY-start)/distance)
  if(!raf&&Math.abs(target-p)>0)raf=requestAnimationFrame(update)
 }
 function measure(){
  distance=Math.max(1,story.offsetHeight-pin.offsetHeight)
  start=story.offsetTop-parseInt(getComputedStyle(pin).top)
  silk.width=Math.min(1700,innerWidth*1.25);silk.height=pin.offsetHeight*1.25
  target=p=clamp((scrollY-start)/distance);paint(p,true)
 }
 function seek(n){
  if(n>1)get('#work').scrollIntoView()
  else scrollTo({top:start+n*distance,behavior:reduced.matches?'instant':'smooth'})
 }
 tabs.forEach((tab,i)=>{tab.setAttribute('aria-label',['Introduction','Regalia store','Switzella results'][i]);tab.onclick=()=>seek(+tab.dataset.seek)})
 prompt.onclick=()=>seek([.535,.94,2][scene])
 window.addEventListener('resize',measure)
 window.addEventListener('scroll',moved,{passive:true})
 reduced.addEventListener('change',measure)
 measure()
})()
