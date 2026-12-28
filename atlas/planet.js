// One renderer shared by the inline stereographic view and the immersive viewer.
function createAtlas(motion) {
  const orbit = document.querySelector('#orbit')
  const planet = orbit.parentElement
  const poster = orbit.querySelector('img')
  poster.remove()
  const canvas = orbit.querySelector('canvas')
  const dialog = document.querySelector('#immersive')
  const label = dialog.querySelector('#scene')
  const mode = dialog.querySelector('#mode')
  const arc = planet.querySelector('.arc')
  const pin = arc.querySelector('g')
  const lead = arc.querySelector('path')
  const scenes = [[53,'合肥 · 庐阳'],[1,'花海','Avata 360 · 花海'],[54,'深圳','深圳 · 市民中心'],[62,'齐云山','齐云山 · 云海'],[4,'湖畔 · 晚霞'],[2,'城市 · 午后','Avata 360 · 城市午后']]
  const flat = document.createElement('div')
  flat.className = 'strip'
  const base = .55
  const wide = 1 / .322
  let pendingTexture
  let renderer, scene = 0, frame = 0, ticket = 0, ready = false, view = null
  let angle = 0, pitch = -90, scale = wide, rectify = 0, bird = true
  let entered = false, touched = false, gesture, hintTimer, waiting
  const clamp = (x,a,b)=>Math.min(b,Math.max(a,x))
  const limited = navigator.hardwareConcurrency <= 4 || navigator.connection?.saveData
  canvas.style.visibility='hidden'
  const previews=['media/atlas/quick53.webp',...scenes.slice(1).map(([id])=>'media/atlas/quick'+id+'.webp')]
  const imageURL = index=>'media/atlas/sphere'+scenes[index][0]+'.webp'
  const home = ()=>{pitch=-90; scale=wide; rectify=0; bird=true}
  function size() {
    const box = {width:canvas.clientWidth,height:canvas.clientHeight}
    if (!box.width || !box.height) return
    const ratio = Math.min(devicePixelRatio, (limited ? 950 : 1680)/Math.max(box.width,box.height))
    const w=Math.round(box.width*ratio), h=Math.round(box.height*ratio)
    if(canvas.width!==w || canvas.height!==h){canvas.width=w;canvas.height=h}
    draw()
  }
  function draw(){
    const heading = base-angle/360
    if(ready && renderer) renderer.draw([heading,pitch,scale,0,0,0,rectify])
    if(dialog.open){
      if(flat.isConnected) flat.style.backgroundPosition = (innerWidth/2-heading*2*innerHeight)+'px center'
      return
    }
    if(!ready || !renderer) poster.style.transform='rotate('+angle+'deg)'
    orbit.setAttribute('aria-valuenow', Math.round((angle%360+360)%360))
    const r=angle*Math.PI/180, x=195+37*Math.cos(r)+93*Math.sin(r), y=210+37*Math.sin(r)-93*Math.cos(r)
    pin.setAttribute('transform','translate('+(x-232)+' '+(y-117)+')')
    lead.setAttribute('d','M'+x+' '+y+'L266 62H295')
    lead.style.opacity=String(clamp((x-142)/64,0,1)*clamp((236-y)/66,0,1))
  }
  function stop(){cancelAnimationFrame(frame); frame=0
    if(dialog.open && rectify>0 && rectify<1){pitch=bird?-90:-9;rectify=bird?0:1;scale=bird?wide:.82}
  }
  function ease(duration,step,done){
    stop()
    const start=performance.now()
    function tick(now){
      const p=motion.matches ? 1 : clamp((now-start)/duration,0,1)
      step(p*p*(3-2*p))
      draw()
      if(p<1) frame=requestAnimationFrame(tick)
      else{frame=0; done?.()}
    }
    tick(start)
  }
  function project(top){
    const from=[pitch,scale,rectify], to=top?[-90,wide,0]:[-9, .82, 1]
    bird=top
    mode.textContent=top?'平视':'小星球'
    ease(880,t=>{[pitch,scale,rectify]=to.map((end,i)=>from[i]+(end-from[i])*t)})
  }
  const change=document.querySelector('#nextPlanet')
  const tag=planet.querySelector('.pin')
  function fallback(){
    orbit.prepend(poster)
    if(!poster.getAttribute('src'))poster.src=poster.dataset.poster
    change.hidden=true
    tag.textContent=scenes[0][1]
    ready=false
    poster.hidden=false
    renderer=null
    canvas.style.visibility='hidden'
    if(dialog.open){
      flat.style.backgroundImage='url("'+imageURL(scene)+'")'
      dialog.prepend(flat)
      mode.hidden=true;flat.style.touchAction='none'
    }
    draw()
  }
  async function load(index){
    const id=++ticket
    if(pendingTexture){pendingTexture.removeAttribute('src');pendingTexture=null}
    scene=index
    label.textContent=scenes[index][2]||scenes[index][1]
    const display=()=>{tag.textContent=scenes[index][1];change.hidden=false;poster.remove()}
    let full=false
    async function paint(src){
      const im=new Image()
      pendingTexture=im
      im.fetchPriority=src===imageURL(index) && !dialog.open?'low':'high'
      im.src=src
      await im.decode()
      if(id!==ticket || !renderer || full)return
      pendingTexture=null
      if(im.width>renderer.max){
        const small=document.createElement('canvas')
        small.width=renderer.max;small.height=renderer.max/2
        small.getContext('2d').drawImage(im,0,0,small.width,small.height)
        renderer.set(small)
      }else renderer.set(im)
      full=src===imageURL(index)
      display()
      ready=true
      flat.remove()
      mode.hidden=false
      canvas.style.visibility='visible'
      size()
    }
    try {
      if(!renderer) renderer=Sphere(canvas)
      // Keep the initial projection interactive while the 4K texture is in flight.
      try { await paint(previews[index]) }
      catch { if(id===ticket)await paint(imageURL(index)); return }
      if(id===ticket){
        const enhance=()=>{if(ticket===id)paint(imageURL(index)).catch(()=>{
          if(ticket===id && dialog.open)setTimeout(()=>{if(ticket===id)paint(imageURL(index)).catch(()=>{})},1000)
        })}
        if(dialog.open || touched)enhance()
        else {
          const upgrade=()=>{
            canvas.removeEventListener('atlas-open',upgrade)
            orbit.removeEventListener('pointerdown',upgrade)
            enhance()
          }
          canvas.addEventListener('atlas-open',upgrade,{once:true})
          orbit.addEventListener('pointerdown',upgrade,{once:true})
        }
      }
    }catch(e){ if(id===ticket)fallback() }
  }
  function prepare(){
    if(!waiting) waiting=load(0)
    return waiting
  }
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()})
  canvas.addEventListener('webglcontextrestored',()=>{waiting=load(scene)})
  const nearby=new IntersectionObserver(entries=>{
    if(entries[0].isIntersecting){prepare();nearby.disconnect()}
  },{rootMargin:'280px'})
  nearby.observe(planet)
  const visible=new IntersectionObserver(entries=>{
    if(!entries[0].isIntersecting){if(!dialog.open)stop();return}
    if(entered)return
    entered=true
    planet.classList.add('hint')
    hintTimer=setTimeout(()=>planet.classList.remove('hint'),4200)
  },{threshold:.52})
  visible.observe(planet)
  new ResizeObserver(size).observe(canvas)
  function use(){
    if(!touched&&!dialog.open){home();planet.style.setProperty('--label',1);draw()}
    touched=true;clearTimeout(hintTimer);planet.classList.remove('hint');stop()}
  function inertia(velocity){
    if(motion.matches || Math.abs(velocity)<.018)return
    const start=angle, delta=clamp(velocity,-.68,.68)*185
    const before=performance.now()
    function coast(now){
      const t=(now-before)/185
      angle=start+delta*(1-Math.exp(-t))
      draw()
      if(t<4.7)frame=requestAnimationFrame(coast)
    }
    frame=requestAnimationFrame(coast)
  }
  function drag(el){
    el.addEventListener('pointerdown',e=>{
      if(!e.isPrimary || e.button!==0 || (el===canvas && !dialog.open))return
      use()
      gesture={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp,v:0,dx:0}
      el.setPointerCapture(e.pointerId)
    })
    el.addEventListener('pointermove',e=>{
      if(el===canvas && !dialog.open)return
      const g=gesture
      if(!g || g.id!==e.pointerId)return
      const dx=e.clientX-g.x,dy=e.clientY-g.y,dt=Math.max(8,e.timeStamp-g.t)
      if(!dialog.open && !g.dx && (Math.abs(dx)<4 || Math.abs(dx)<Math.abs(dy)))return
      const turn=dx*(dialog.open && !bird ? .19 : .54)
      angle+=turn
      if(dialog.open && !bird)pitch=clamp(pitch+dy*.18,-85,85)
      g.v=.38*g.v+.62*turn/dt; g.dx+=Math.abs(dx)
      g.x=e.clientX;g.y=e.clientY;g.t=e.timeStamp
      draw()
    })
    el.addEventListener('pointerup',e=>{
      if(!gesture || gesture.id!==e.pointerId)return
      if(e.timeStamp-gesture.t<90 && gesture.dx>4)inertia(gesture.v)
      gesture=null
    })
    el.addEventListener('lostpointercapture',()=>gesture=null)
  }
  drag(orbit);drag(flat);drag(canvas)
  function keys(e){
    if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return
    e.preventDefault();use()
    const from=angle,offset=e.key==='ArrowLeft'?-24:24
    ease(240,t=>angle=from+offset*t)
  }
  orbit.onkeydown=dialog.onkeydown=keys
  dialog.querySelector('.close').onclick=()=>dialog.close()
  mode.onclick=()=>project(!bird)
  dialog.querySelector('#reset').onclick=()=>{
    const from=angle,offset=Math.round(angle/360)*360-from,initial=pitch
    ease(400,t=>{angle=from+offset*t;pitch=initial+((bird?-90:-9)-initial)*t})
  }
  dialog.querySelector('#switch').onclick=()=>{
    use();angle=0;view=0;waiting=load((scene+1)%scenes.length)
  }
  change.onclick=dialog.querySelector('#switch').onclick
  dialog.onclose=()=>{
    stop();gesture=null;flat.remove()
    orbit.append(canvas)
    angle=view??0;home();view=null
    if(!renderer)waiting=null
    size()
  }
  async function open(){
    use();view=angle
    dialog.showModal()
    dialog.prepend(canvas)
    size()
    await prepare()
    canvas.dispatchEvent(new Event('atlas-open'))
    if(!dialog.open)return
    if(!renderer){fallback();return}
    project(false)
  }
  return {open,scroll(turn,progress=1){
    if(touched || dialog.open || angle===turn&&rectify===1-progress)return
    pitch=-9-81*progress
    scale=.82+(wide-.82)*progress
    rectify=1-progress
    planet.style.setProperty('--label',clamp((progress-.78)/.22,0,1))
    angle=turn;draw()
  }}
}
