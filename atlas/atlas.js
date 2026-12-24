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
  '摄影':['r614','redsun','p597','angel23','avenue','city23','hkbay','sztower','mist42'],
  '镜头背后':['focus','skate','mist42'],
  '航拍':['beacon','angel10','ring9','p687','wuhu','wulidun','lake'],
  '穿越机':['beiyan'],
  'AI 影像':['foam','lake','beiyan'],
  '合肥':['avenue','ring9','r614','city29','wulidun','beiyan'],
  '芜湖':['sunset20','wuhu'],
  '安庆':['angel10','angel24','angel23'],
  '巢湖':['beacon','lake'],
  '南京':['njsnow','njgate','njwalk'],
  '深圳':['szblue','sztower','szmist'],
  '香港':['hkbay','hkarch'],
  '吉隆坡':['klmist','klclose','klblue'],
  '新加坡':['bay','sgsky','sgpark']
}
const works={
  klmist:['云里的双子塔','吉隆坡 · 马来西亚'],
  klclose:['银色的轮廓','吉隆坡 · 马来西亚'],
  klblue:['蓝调水岸','吉隆坡 · 马来西亚'],
  bay:['鱼尾狮','新加坡 · 滨海湾'],
  sgsky:['沿着海湾走','新加坡 · 滨海湾'],
  sgpark:['路牌上方','新加坡 · 市中心'],
  hkbay:['雾里的维港','香港 · 维多利亚港'],
  hkarch:['抬头看尖沙咀','香港 · 尖沙咀'],
  szblue:['灯亮到楼下','深圳 · 福田'],
  szmist:['山在城后','深圳'],
  sztower:['雨云下的平安金融中心','深圳 · 福田'],
  njsnow:['雪中的城门','南京'],
  njgate:['林间一角','南京'],
  njwalk:['檐上落雪','南京'],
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
  stopFilm();playing(false)
  lens.classList.remove('live')
  film.removeAttribute('src');film.load()
  const next=document.createElement('picture')
  const im=new Image()
  im.alt=place+' · '+title
  im.fetchPriority='high'; im.src=image(key); im.style.objectPosition=x+'% center'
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
// Keep HD in the original, user-activated video. A stalled connection can
// show a local preview above it, without interrupting native range requests.
const portrait=matchMedia('(max-aspect-ratio: 3/5)')
const proxy=film.cloneNode(false)
proxy.removeAttribute('id')
proxy.className='proxy'
proxy.setAttribute('aria-hidden','true')
proxy.muted=true
lens.append(proxy)
let bufferTimer,requested=false,previewURL
function closeProxy(){
  clearTimeout(bufferTimer)
  lens.classList.remove('previewing')
  if(proxy.hasAttribute('src')){
    proxy.pause();proxy.removeAttribute('src');proxy.load()
  }
}
function stopFilm(){
  requested=false
  film.pause();closeProxy();playing(false)
}
function runPreview(){
  if(!requested || !portrait.matches || document.hidden || lens.classList.contains('live') || proxy.hasAttribute('src'))return
  proxy.style.objectPosition=film.style.objectPosition
  proxy.src=selected===0?(previewURL||base+'intro.mp4'):base+['','vista','wuhu','build'][selected]+'-lite.mp4'
  proxy.play().catch(()=>{if(film.error)stopFilm()})
}
proxy.onplaying=()=>{
  if(requested && !lens.classList.contains('live')){
    lens.classList.add('previewing')
    playing(true)
  }
}
function startFilm(url){
  film.style.objectPosition=films[selected][4]+'% center'
  const src=portrait.matches?base+['gold','vista','wuhu','build'][selected]+'-phone.mp4':url
  const id=coverID
  requested=true
  if(film.error || film.getAttribute('src')!==src)film.src=src
  film.muted=true
  play.setAttribute('aria-busy','true')
  film.play().catch(err=>{
    if(id!==coverID || !requested || err.name==='AbortError')return
    if(portrait.matches && err.name!=='NotAllowedError'){
      runPreview()
      notify('高清短片加载失败，点击暂停后可重试')
    }else{
      stopFilm();notify('短片暂时无法播放，请重试')
    }
  })
  clearTimeout(bufferTimer)
  if(portrait.matches)bufferTimer=setTimeout(runPreview,previewURL && !selected?450:1500)
}
film.onwaiting=()=>{if(requested&&!lens.classList.contains('previewing'))play.setAttribute('aria-busy','true')}
film.onplaying=()=>{
  if(!requested){film.pause();return}
  if(lens.classList.contains('previewing') && Number.isFinite(film.duration)){
    const t=proxy.currentTime%film.duration
    // Only seek if the HD data is already buffered at the preview position.
    for(let i=0;i<film.buffered.length;i++){
      if(film.buffered.start(i)<=t && t+.3<film.buffered.end(i) && Math.abs(t-film.currentTime)>.15){
        film.currentTime=t
        break
      }
    }
  }
  lens.classList.add('live')
  closeProxy()
  playing(true)
}
film.onpause=()=>{if(film.paused&&!film.error && requested)stopFilm()}
play.onclick=()=>requested?stopFilm():startFilm(films[selected][5])
// The first seconds arrive at the end of the HTML, after the controls are active.
function attachOpener(){
  const node=document.getElementById('film-sample')
  if(!node || !portrait.matches)return
  const data=Uint8Array.from(atob(node.textContent),ch=>ch.charCodeAt(0))
  previewURL=URL.createObjectURL(new Blob([data],{type:'video/mp4'}))
  node.remove()
  if(requested && selected===0 && !lens.classList.contains('live') && !lens.classList.contains('previewing')){
    closeProxy()
    bufferTimer=setTimeout(runPreview,250)
  }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',attachOpener,{once:true})
else attachOpener()
films.forEach(([,title],i)=>{
  const b=document.createElement('button')
  b.setAttribute('aria-label','切换至'+title)
  b.setAttribute('aria-current',i===0)
  b.onclick=()=>{if(i!==selected)activate(i,requested)}
  $('.progress').append(b)
})
swipe(hero,d=>activate(selected+d,requested))
new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)stopFilm()}).observe(hero)
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopFilm();$('.stage video')?.pause()}})
const box=$('#lightbox'),stage=$('.stage')
let group=[],current=0
let pendingPhoto
function clearStage(){
  const video=stage.querySelector('video')
  if(video){video.pause();video.removeAttribute('src');video.load()}
  if(pendingPhoto){pendingPhoto.removeAttribute('src');pendingPhoto=null}
  stage.replaceChildren()
}
function show(index){
  clearStage()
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
    if(previews[key]){
      player.style.background='center / contain no-repeat url("'+previews[key]+'")'
      player.onplaying=()=>player.style.background=''
    }
    player.onerror=()=>{if(player.isConnected && player.hasAttribute('src')){
      player.onclick=()=>{if(player.error){player.load();player.play().catch(()=>{})}}
      notify('短片加载中断，请轻点播放重试')
    }}
    player.src=src
    stage.replaceChildren(player)
    player.play().catch(()=>{})
  }else{
    const im=new Image()
    im.decoding='async';im.src=previews[key]||image(key);im.alt=where+' · '+title
    if(['focus','skate','mist42'].includes(key)){
      im.className='personal'
      if(key==='focus')im.classList.add('focus-portrait')
      im.style.setProperty('--subject',({focus:'53%',skate:'43%',mist42:'14%'})[key])
      im.onclick=()=>im.classList.toggle('uncropped')
    }
    if(previews[key]){
      const large=pendingPhoto=new Image()
      large.fetchPriority='high'
      large.src=image(key)
      large.decode().then(()=>{
        if(im.isConnected && pendingPhoto===large){pendingPhoto=null;im.src=large.src}
      }).catch(()=>{
        if(pendingPhoto===large && im.isConnected){
          notify('原图加载中断，正在重试')
          im.src=image(key)
        }
      })
    }
    stage.replaceChildren(im)
  }
}
function openWorks(name,index=0){
  stopFilm()
  if(name==='全景'){atlas.open();return}
  group=collections[name]
  $('#collection').textContent=name
  box.showModal()
  show(index)
}
box.onclose=clearStage
$('.prev').onclick=()=>show(current-1)
$('.next').onclick=()=>show(current+1)
box.onkeydown=e=>{
  if(e.target.tagName==='VIDEO')return
  if(e.key==='ArrowRight')show(current+1)
  if(e.key==='ArrowLeft')show(current-1)
}
swipe(stage,d=>{if(group.length>1)show(current+d)})
// Avoid competing with the first film for bandwidth on small screens.
if(location.protocol==='https:' && 'serviceWorker' in navigator){
  window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}),{once:true})
}
const nearbyGallery=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries)if(isIntersecting){
    target.onerror=()=>{
      if(target.dataset.grid){
        target.previousElementSibling.removeAttribute('srcset')
        target.removeAttribute('srcset')
        target.removeAttribute('data-grid')
        target.src=target.dataset.source
      }else{
        target.onerror=null
        setTimeout(()=>{target.src=target.dataset.source},1200)
      }
    }
    if(target.dataset.grid){
      const source=target.previousElementSibling
      source.srcset=target.dataset.grid+'-576.avif 576w, '+target.dataset.grid+'-960.avif 960w'
      target.srcset=target.dataset.grid+'-576.webp 576w, '+target.dataset.grid+'-960.webp 960w'
    }
    target.src=target.dataset.source
    nearbyGallery.unobserve(target)
  }
},{rootMargin:'0px'})
all('img[data-source]').forEach(im=>{
  im.decoding='async'
  const key=im.dataset.source.split('/').pop().split('.')[0]
  if(key.endsWith('-thumb'))previewFrame(im,key)
  nearbyGallery.observe(im)
})
collections['作品选集'].forEach((key,i)=>{
  const [title,where,x]=works[key]
  const b=document.createElement('button'),im=new Image()
  im.alt=title+' · '+where;im.decoding='async'
  const picture=document.createElement('picture'),source=document.createElement('source')
  source.type='image/avif'
  im.sizes=source.sizes='(min-width:1160px) 364px, (min-width:760px) calc(33vw - 22px), calc(50vw - 15px)'
  picture.append(source,im)
  im.dataset.grid=base+key
  im.fetchPriority='low'
  im.dataset.source=image(key+'-576')
  im.style.objectPosition=x+'% 50%'
  previewFrame(im,key)
  b.append(picture);nearbyGallery.observe(im);b.onclick=()=>openWorks('作品选集',i)
  $('.pairs').append(b)
})
all('.item').forEach(b=>b.onclick=()=>openWorks(b.querySelector('span').textContent))
all('.browse button').forEach(b=>b.onclick=()=>openWorks(b.textContent))
$('.view360').onclick=()=>openWorks('全景')
$('#menu').onclick=()=>{stopFilm();$('#nav').showModal()}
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
const elements=[hero,...gallery.map(im=>im.closest("button")),world,author.parentElement]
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
