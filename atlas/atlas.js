const $=s=>document.querySelector(s)
const all=s=>[...document.querySelectorAll(s)]
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const atlas=createAtlas(motion)
const base='media/atlas/'
const image=k=>base+k+'.webp'
// The static build embeds tiny placeholders to keep the composition on slow networks.
const previews={}
function previewFrame(im,key){
  if(!previews[key])return
  im.style.backgroundImage='url("'+previews[key]+'")'
  im.style.backgroundSize='cover'
  im.style.backgroundPosition=im.style.objectPosition||'center'
  im.addEventListener('load',()=>im.style.backgroundImage='',{once:true})
}
const films=[
  ['ring9','日落转了一圈','合肥 · 逍遥津','10.17　16:54',37.2,base+'gold.mp4'],
  ['p603','山顶的第一束光','饭甄尖','10.12　06:17',52,base+'vista.mp4'],
  ['sunset20','江面拾光','芜湖 · 云龙窝','12.05　16:38',61,'media/wuhu.mp4'],
  ['city39','悬日','城市上空','07.21　19:11',55,base+'build.mp4']
]
const collections={
  '作品选集':['p597','p603','sunset20','city39','angel24','city29'],
  '摄影':['r614','redsun','p597','angel23','avenue','city23','mist42'],
  '镜头背后':['focus','skate','mist42'],
  '航拍':['beacon','angel10','ring9','p687','wuhu','wulidun','lake'],
  '穿越机':['beiyan'],
  'AI 影像':['foam','lake','beiyan'],
  '合肥':['avenue','ring9','r614','city29','wulidun','beiyan'],
  '芜湖':['sunset20','wuhu'],
  '安庆':['angel10','angel24','angel23'],
  '巢湖':['beacon','lake']
}
const works={
  focus:['对焦','哈苏 · 镜中人像'],
  skate:['湖边慢行','07.06 · 暮色'],
  redsun:['落在山脊上','10.23　17:27'],
  avenue:['城市亮灯以后','09.15　18:46'],
  beacon:['驶过灯塔','巢湖 · 07.05　19:26',66,base+'beacon.mp4'],
  p597:['群山醒来','饭甄尖',74],
  p603:['山顶的第一束光','饭甄尖',44,base+'vista.mp4'],
  sunset20:['江面拾光','芜湖 · 云龙窝',61,'media/wuhu.mp4'],
  city39:['悬日','07.21　19:11',55,base+'build.mp4'],
  angel24:['蓝调时刻','安庆 · 长江大桥',42],
  city29:['入夜','合肥 · 五里墩',51],
  r614:['与落日擦肩','合肥 · 逍遥津'],angel23:['弦','安庆 · 长江大桥'],
  city23:['交错','合肥 · 五里墩'],mist42:['等风','牛草山'],
  angel10:['江上行舟','安庆 · 长江大桥'],
  ring9:['日落转了一圈','合肥 · 逍遥津',37.2,base+'gold.mp4'],
  p687:['群山之间','饭甄尖'],
  wuhu:['江面与桥','芜湖',50,base+'wuhu-bridge-hero.mp4',image('wuhu-bridge-hero-1080p')],
  wulidun:['车流','合肥 · 五里墩',50,'media/wulidun.mp4','media/wulidun.jpg'],
  lake:['灯塔','巢湖 · 实拍',50,base+'chaohu-lighthouse.mp4',image('chaohu-lighthouse-1080p')],
  beiyan:['贴着花梢飞过','北雁湖 · 实拍',50,'media/beiyan.mp4','media/beiyan.jpg'],
  foam:['花浪','AI 实验 · 巢湖灯塔与北雁湖花海']
}
let noticeTimer
function notify(text){
  $('#notice').textContent=text
  clearTimeout(noticeTimer)
  noticeTimer=setTimeout(()=>$('#notice').textContent='',2400)
}
function swipe(element,go){
  let start
  element.addEventListener('touchstart',e=>{
    start=e.touches.length===1 && !e.target.closest('button')?e.touches[0]:null
  },{passive:true})
  element.addEventListener('touchcancel',()=>start=null)
  element.addEventListener('touchend',e=>{
    if(!start)return
    const end=e.changedTouches[0],dx=end.clientX-start.clientX,dy=end.clientY-start.clientY
    start=null
    if(Math.abs(dx)>46 && Math.abs(dx)>Math.abs(dy)*1.65)go(dx<0?1:-1)
  },{passive:true})
}
const hero=$('.hero'),lens=$('.lens'),film=$('#film'),play=$('.play')
let selected=0, coverID=0
function playing(on){
  play.removeAttribute('aria-busy')
  play.classList.toggle('on',on)
  play.setAttribute('aria-label',on?'暂停短片':'播放短片')
}
function activate(index,autoplay=false){
  const id=++coverID
  selected=(index+films.length)%films.length
  const [key,title,place,time,x,url]=films[selected]
  const picture=$('.lens picture')
  film.pause();playing(false)
  lens.classList.remove('live')
  film.removeAttribute('src');film.load()
  const next=document.createElement('picture')
  const im=new Image()
  im.alt=place+' · '+title
  im.src=image(key); im.style.objectPosition=x+'% center'
  previewFrame(im,key)
  next.append(im)
  next.style.opacity='0'
  const swap=()=>{
    if(coverID!==id)return
    picture.before(next)
    next.style.opacity='1'
    picture.style.opacity='0'
    setTimeout(()=>picture.remove(),450)
  }
  if(previews[key])swap()
  else im.decode().then(swap).catch(()=>{})
  $('.loc span').textContent=place
  $('.loc time').textContent=time
  $('.details h1').textContent=title
  $('#count').textContent='0'+(selected+1)
  all('.progress button').forEach((b,i)=>b.setAttribute('aria-current',i===selected))
  if(autoplay)startFilm(url)
}
let bufferTimer, lowBandwidth=false, firstFilmURL
function firstFilm(){
  const data=document.getElementById('first-film')?.textContent
  if(!data)return base+'gold-fast.mp4'
  if(!firstFilmURL){
    const bytes=Uint8Array.from(atob(data),ch=>ch.charCodeAt(0))
    firstFilmURL=URL.createObjectURL(new Blob([bytes],{type:'video/mp4'}))
  }
  return firstFilmURL
}
function startFilm(url){
  film.style.objectPosition=films[selected][4]+'% center'
  const portrait=matchMedia('(max-aspect-ratio: 3/5)').matches
  clearTimeout(bufferTimer)
  const stem=base+['gold','vista','wuhu','build'][selected]
  const compact=()=>selected===0?firstFilm():stem+'-lite.mp4'
  const useCompact=portrait && (lowBandwidth || navigator.connection?.saveData)
  const source=portrait ? (useCompact?compact():stem+'-phone.mp4') : url
  const id=coverID
  function load(src){
    if(film.getAttribute('src')!==src)film.src=src
    play.setAttribute('aria-busy','true')
    film.play().catch(err=>{
      if(id!==coverID || err.name==='AbortError' || film.getAttribute('src')!==src)return
      clearTimeout(bufferTimer)
      if(portrait && src!==compact() && err.name!=='NotAllowedError'){load(compact());return}
      playing(false)
      notify('短片暂时无法播放，请重试')
    })
  }
  load(source)
  if(portrait && !useCompact){
    bufferTimer=setTimeout(()=>{
      if(id!==coverID || film.paused || film.currentTime>0 || document.hidden)return
      lowBandwidth=true
      load(compact())
    },3200)
  }
}
film.onwaiting=()=>{if(!film.paused)play.setAttribute('aria-busy','true')}
film.onplaying=()=>{clearTimeout(bufferTimer);lens.classList.add('live');playing(true)}
film.onpause=()=>playing(false)
play.onclick=()=>film.paused?startFilm(films[selected][5]):film.pause()
films.forEach(([,title],i)=>{
  const b=document.createElement('button')
  b.setAttribute('aria-label','切换至'+title)
  b.setAttribute('aria-current',i===0)
  b.onclick=()=>{if(i!==selected)activate(i,!film.paused)}
  $('.progress').append(b)
})
swipe(hero,d=>activate(selected+d,!film.paused))
new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)film.pause()}).observe(hero)
document.addEventListener('visibilitychange',()=>{if(document.hidden){film.pause();$('.stage video')?.pause()}})
const box=$('#lightbox'),stage=$('.stage')
let group=[],current=0
function show(index){
  current=(index+group.length)%group.length
  const key=group[current], [title,where,,src,poster]=works[key]
  $('.caption h2').textContent=title
  $('.caption small').textContent=where+(group.length>1?'　'+(current+1)+' / '+group.length:'')
  all('#lightbox .bar:last-child button').forEach(btn=>btn.style.visibility=group.length>1?'visible':'hidden')
  if(src){
    const player=document.createElement('video')
    player.controls=true;player.playsInline=true;player.muted=true;player.loop=true
    player.setAttribute('aria-label',title)
    player.setAttribute('x5-playsinline','')
    player.setAttribute('webkit-playsinline','')
    player.poster=poster||image(key)
    player.src=src
    stage.replaceChildren(player)
    player.play().catch(()=>{})
  }else{
    const im=new Image()
    im.src=previews[key]||image(key);im.alt=where+' · '+title
    if(['focus','skate','mist42'].includes(key)){
      im.className='personal'
      if(key==='focus')im.classList.add('focus-portrait')
      im.style.setProperty('--subject',({focus:'53%',skate:'43%',mist42:'14%'})[key])
      im.onclick=()=>im.classList.toggle('uncropped')
    }
    if(previews[key]){
      const large=new Image()
      large.fetchPriority='high'
      large.src=image(key)
      large.decode().then(()=>{if(im.isConnected)im.src=large.src}).catch(()=>{})
    }
    stage.replaceChildren(im)
  }
}
function openWorks(name,index=0){
  film.pause()
  if(name==='全景'){atlas.open();return}
  group=collections[name]
  $('#collection').textContent=name
  box.showModal()
  show(index)
}
box.onclose=()=>stage.replaceChildren()
$('.prev').onclick=()=>show(current-1)
$('.next').onclick=()=>show(current+1)
box.onkeydown=e=>{
  if(e.target.tagName==='VIDEO')return
  if(e.key==='ArrowRight')show(current+1)
  if(e.key==='ArrowLeft')show(current-1)
}
swipe(stage,d=>{if(group.length>1)show(current+d)})
// Avoid competing with the first film for bandwidth on small screens.
const nearbyGallery=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries)if(isIntersecting){
    target.src=target.dataset.source
    nearbyGallery.unobserve(target)
  }
},{rootMargin:'90px'})
collections['作品选集'].forEach((key,i)=>{
  const [title,where,x]=works[key]
  const b=document.createElement('button'),im=new Image()
  im.alt=title+' · '+where;im.loading='lazy';im.decoding='async'
  im.dataset.source=image(key+'-s')
  im.style.objectPosition=x+'% 50%'
  previewFrame(im,key)
  b.append(im);nearbyGallery.observe(im);b.onclick=()=>openWorks('作品选集',i)
  $('.pairs').append(b)
})
all('.item').forEach(b=>b.onclick=()=>openWorks(b.querySelector('span').textContent))
all('.browse button').forEach(b=>b.onclick=()=>openWorks(b.textContent))
$('.view360').onclick=()=>openWorks('全景')
$('#menu').onclick=()=>{film.pause();$('#nav').showModal()}
all('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close())
all('nav a').forEach(a=>a.onclick=()=>$('#nav').close())
for(const d of [$('#nav'),$('#shareBox')])d.onclick=e=>{
  const r=d.getBoundingClientRect()
  if(e.target===d && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close()
}
$('#behind').onclick=()=>openWorks('镜头背后')
$('#share').onclick=async()=>{
  const url=document.querySelector('link[rel=canonical]').href
  $('#shareBox p').textContent=/MicroMessenger/i.test(navigator.userAgent)
    ? '点微信右上角「…」发送给朋友，或复制下方链接。'
    : '复制链接，分享这组影像。'
  $('#shareBox input').value=url
  $('#shareBox').showModal()
}
$('#copy').onclick=async()=>{
  const input=$('#shareBox input')
  input.focus();input.select();input.setSelectionRange(0,input.value.length)
  try{
    if(navigator.clipboard)await navigator.clipboard.writeText(input.value)
    else if(!document.execCommand('copy'))throw Error()
    $('#shareBox').close();notify('已复制作品集链接')
  }catch{$('#shareBox p').textContent='请长按下方链接复制。'}
}

// Keep native momentum. Each crop is tied to its own distance from the viewport centre.
const gallery=all('.pairs img'),author=$('.portrait'),world=$('.planet')
const simple=(navigator.hardwareConcurrency<=4 || navigator.connection?.saveData)
const elements=[hero,...gallery.map(im=>im.parentElement),world,author.parentElement]
let layout=[],pending=false
const clamp=(v,min=0,max=1)=>Math.max(min,Math.min(v,max))
function measure(){
  // Anchor a feathered fill to the lit cheek in the uncropped 4000 × 2250 photo.
  const w=author.clientWidth, h=author.clientHeight
  const scale=Math.max(w/4000,h/2250)
  const wide=matchMedia('(min-width:760px)').matches
  const x=(w-4000*scale)*(wide ? .5 : .11)+952*scale
  const y=(h-2250*scale)*(wide ? .42 : .5)+936*scale
  author.style.setProperty('--face','radial-gradient(ellipse '+113*scale+'px '+112*scale+'px at '+x+'px '+y+'px,black 5%,#0009 49%,transparent 100%)')
  layout=elements.map(el=>{
    const r=el.getBoundingClientRect()
    return [r.top+scrollY,r.height]
  })
  requestPaint()
}
function requestPaint(){
  if(!pending){pending=true;requestAnimationFrame(render)}
}
function render(){
  pending=false
  if(motion.matches){
    for(const el of [lens,author,world,...gallery,$('.details')])el.style.transform=''
    return
  }
  const y=scrollY,h=innerHeight
  const [top,height]=layout[0]
  if(y<top+height+200){
    const p=clamp((y-top)/height)
    lens.style.transform='translate3d(0,'+p*height*.26+'px,0) scale('+(1+p*(simple ? .06 : .16))+')'
    $('.details').style.transform='translate3d(0,'+p*34+'px,0)'
  }
  for(let i=1;i<layout.length;i++){
    const [start,size]=layout[i],dy=start-y
    if(dy>h+160 || dy+size < -160)continue
    const pos=clamp((dy*2+size-h)/(size+h),-1,1)
    if(i<=gallery.length){
      const travel=simple ? .02 : i%2 ? .06 : .094
      gallery[i-1].style.transform='translate3d(0,'+(-pos*travel*size)+'px,0) scale('+(1+travel*2*Math.abs(pos))+')'
    }else if(i===gallery.length+1){
      const approach=clamp(pos*1.5)
      atlas.scroll(approach*-30)
      world.style.transform='scale('+(1-.14*approach)+')'
    }else{
      author.style.transform='translate3d(0,'+(-pos*.073*size)+'px,0) scale('+(1+.15*Math.abs(pos))+')'
    }
  }
}
const observer=new ResizeObserver(measure)
elements.forEach(el=>observer.observe(el))
window.addEventListener('scroll',requestPaint,{passive:true})
window.addEventListener('resize',measure)
motion.addEventListener('change',measure)
measure()
