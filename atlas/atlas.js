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
  ['beacon','驶过灯塔','巢湖','07.05　19:26',69,base+'beacon.mp4'],
  ['p603','山顶的第一束光','饭甄尖','10.12　06:17',52,base+'vista.mp4'],
  ['ring9','日落转了一圈','合肥 · 逍遥津','10.17　16:54',37.2,base+'gold.mp4'],
  ['city39','悬日','城市上空','07.21　19:11',55,base+'build.mp4']
]
const collections={
  '作品选集':['p597','p603','sunset20','city39','angel24','city29'],
  '旅行街景':['njwalk','sgpark','hkarch','klblue'],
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
let waitForVideo
function buffering(){
  if(play.hasAttribute('aria-busy'))return
  play.setAttribute('aria-busy','true')
  waitForVideo=setTimeout(()=>{
    play.dataset.wait='高清加载中'
    play.setAttribute('aria-label','高清加载中，点击暂停')
  },1800)
}
function playing(on){
  clearTimeout(waitForVideo)
  delete play.dataset.wait
  play.removeAttribute('aria-busy')
  play.classList.toggle('on',on)
  play.setAttribute('aria-label',on?'暂停短片':'播放短片')
}
function activate(index,autoplay=false){
  const id=++coverID
  selected=(index+films.length)%films.length
  const [key,title,place,,x,url]=films[selected]
  journey.classList.toggle('other',selected!==0)
  phase='reset'
  measure()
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
  $('#count').textContent='0'+(selected+1)
  all('.progress button').forEach((b,i)=>b.setAttribute('aria-current',i===selected))
  if(autoplay)startFilm(url,true)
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
let bufferTimer,requested=false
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
  proxy.src=films[selected][0]==='ring9'?base+'intro.mp4':base+['wuhu','vista','','build'][selected]+'-lite.mp4'
  proxy.play().catch(()=>{if(film.error)stopFilm()})
}
proxy.onplaying=()=>{
  if(requested && !lens.classList.contains('live')){
    lens.classList.add('previewing')
    playing(true)
  }
}
function startFilm(url,automatic=false){
  film.style.objectPosition=films[selected][4]+'% center'
  const src=portrait.matches && selected!==0?base+['wuhu','vista','gold','build'][selected]+'-phone.mp4':url
  const id=coverID
  requested=true
  if(film.error || film.getAttribute('src')!==src)film.src=src
  film.muted=true
  buffering()
  film.play().catch(err=>{
    if(id!==coverID || !requested || err.name==='AbortError')return
    if(automatic&&err.name==='NotAllowedError'){stopFilm();return}
    if(selected!==0 && portrait.matches && err.name!=='NotAllowedError'){
      runPreview()
      notify('高清短片加载失败，点击暂停后可重试')
    }else{
      stopFilm();notify('短片暂时无法播放，请重试')
    }
  })
  clearTimeout(bufferTimer)
  if(selected!==0 && portrait.matches)bufferTimer=setTimeout(runPreview,1500)
}
film.onwaiting=()=>{if(requested&&!lens.classList.contains('previewing'))buffering()}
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
films.forEach(([,title],i)=>{
  const b=document.createElement('button')
  b.setAttribute('aria-label','切换至'+title)
  b.setAttribute('aria-current',i===0)
  b.onclick=()=>{if(i!==selected)activate(i,requested)}
  $('.progress').append(b)
})
swipe(hero,d=>{if(position<.04)activate(selected+d,requested)})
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
      target.srcset=target.dataset.grid+'-576.webp 576w, '+target.dataset.grid+'-960.webp 960w, '+target.dataset.grid+'.webp 2200w'
      if(target.clientWidth*devicePixelRatio>1050)source.removeAttribute('srcset')
    }
    target.src=target.dataset.source
    nearbyGallery.unobserve(target)
  }
},{rootMargin:'650px'})
all('img[data-source]').forEach(im=>{
  im.decoding='async'
  const key=im.dataset.source.split('/').pop().split('.')[0]
  if(key!=='mist42')previewFrame(im,key==='beiyan'?'field':key)
  nearbyGallery.observe(im)
})
collections['作品选集'].forEach((key,i)=>{
  const [title,where,x,filmURL]=works[key]
  const b=document.createElement('button'),im=new Image()
  im.alt=title+' · '+where;im.decoding='async'
  const picture=document.createElement('picture'),source=document.createElement('source')
  source.type='image/avif'
  im.sizes=source.sizes='(min-width:1160px) 680px, (min-width:760px) 59vw, '+(i===0||i===5?'100vw':'55vw')
  picture.append(source,im)
  im.dataset.grid=base+key
  im.fetchPriority='low'
  im.dataset.source=image(key+'-576')
  im.style.objectPosition=x+'% 50%'
  previewFrame(im,key)
  const tag=document.createElement('span')
  tag.textContent=['清晨　饭甄尖','06:17　山顶','芜湖　江面拾光','19:11　悬日','暮色　安庆','入夜　合肥 · 五里墩'][i]
  tag.setAttribute('aria-hidden','true')
  if(filmURL)b.classList.add('moving')
  b.append(picture,tag);nearbyGallery.observe(im);b.onclick=()=>openWorks('作品选集',i)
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
const elements=[$(".journey"),...gallery.map(im=>im.closest("button")),world,author.parentElement]
let layout=[],pending=false
const clamp=(v,min=0,max=1)=>Math.max(min,Math.min(v,max))
// A camera travels through a cylindrical sheet of spray. Intersect the surface
// per ray so the lip and the far wall pass the lens at different depths.
function makeCrest(canvas,texture,limited){
  const gl=canvas.getContext('webgl',{antialias:false,alpha:true,powerPreference:'low-power',premultipliedAlpha:true})
  if(!gl)return null
  const program=gl.createProgram()
  function attach(kind,text){
    const shader=gl.createShader(kind)
    gl.shaderSource(shader,text)
    gl.compileShader(shader)
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
    gl.attachShader(program,shader);gl.deleteShader(shader)
  }
  attach(gl.VERTEX_SHADER,'attribute vec2 a;varying vec2 uv;void main(){uv=vec2(.5+.5*a.x,.5-.5*a.y);gl_Position=vec4(a,0.,1.);}')
  attach(gl.FRAGMENT_SHADER,`
  precision highp float;
  varying vec2 uv;
  uniform sampler2D crest;
  uniform float t;
  uniform vec2 span;
  void main(){
    float lift=smoothstep(.02,.47,t);
    float dive=smoothstep(.425,.692,t);
    float exitT=smoothstep(.702,.937,t);
    vec2 screen=(uv-.5)*span;
    vec2 eye=vec2(-.15,.03)*(1.-lift)+vec2(.43,.22)*dive;
    float phone=1.-smoothstep(.4,.75,span.x);
    vec2 ray=screen*vec2(1.52,1.)*(1.-.74*dive)+vec2(.018+.125*phone,.018);
    float a=dot(ray,ray)+.00001;
    float b=dot(ray,eye);
    float z=(sqrt(b*b+a*(1.-dot(eye,eye)))-b)/a;
    vec2 surface=eye+ray*z;
    float along=atan(surface.y,surface.x);
    float flow=1./(z+.6);
    float theta=along+(.49-lift*.49)*flow+(.48-t)*(.35+flow*.7);
    float swell=sin(8.*along+z*2.-t*12.)*.014+sin(17.*along+z-22.*t)*.006;
    vec2 section=vec2(cos(theta),sin(theta))*(1.+swell);
    vec2 st=vec2(.434,.43)+vec2(.658,1.)*section/(z+.055);
    st+=vec2(.337-.079*phone,.21)*dive;
    vec2 excess=max(abs(st-.5)-.39,vec2(0.));
    st=.5+sign(st-.5)*(min(abs(st-.5),vec2(.39))+.109*(1.-exp(-9.17*excess)));
    // The breaking front runs up from the waterline, then folds over the sky.
    float edge=length((uv-vec2(1.18,1.09))*vec2(.65,1.))-.052*sin(uv.y*8.+t*16.);
    float spray=1.-smoothstep(1.68*lift-.20,1.68*lift+.05,edge);
    float behind=length((uv-vec2(.86,.10))*vec2(.88,1.));
    float fringe=sin(uv.x*16.+t*38.)*.04+cos(uv.y*25.-t*16.)*.022;
    float clear=1.-smoothstep(1.74*exitT-.48,1.74*exitT-.08,behind+fringe);
    vec4 water=texture2D(crest,clamp(st,.001,.999));
    float opacity=spray*(1.-clear)*smoothstep(.015,.17,t);
    gl_FragColor=water*opacity;
  }`)
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  const buf=gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER,buf)
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
  const id=gl.getAttribLocation(program,'a')
  gl.enableVertexAttribArray(id);gl.vertexAttribPointer(id,2,gl.FLOAT,false,0,0)
  const tex=gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D,tex)
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true)
  for(const wrap of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,wrap,gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  const upload=im=>{
    gl.bindTexture(gl.TEXTURE_2D,tex)
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im)
  }
  upload(texture)
  const u=gl.getUniformLocation(program,'t'),size=gl.getUniformLocation(program,'span')
  const paint=(p,w,h)=>{
    const ratio=Math.min(devicePixelRatio,(limited?1050:1960)/Math.max(w,h))
    const x=Math.round(w*ratio),y=Math.round(h*ratio)
    if(x!==canvas.width||y!==canvas.height){
      canvas.width=x;canvas.height=y;gl.viewport(0,0,x,y)
    }
    const frame=Math.max(h*1.30,w*.89)
    gl.uniform2f(size,w/(frame*1.52),h/frame)
    gl.uniform1f(u,p);gl.drawArrays(gl.TRIANGLES,0,3)
  }
  paint.upgrade=upload
  return paint
}

// Emit petals from the curling lip in world space. The timeline is a pure
// function of the scroll distance so reverse scrubbing retraces every petal.
function petalSpray(canvas,limited){
  const ctx=canvas.getContext('2d')
  let seed=723
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  const seeds=Array.from({length:limited?38:98},()=>[rand(),rand(),rand(),rand(),rand()])
  const petal=new Path2D('M0 0 C.34 -.2 .82 -.34 1 -.094 L.92 -.025 Q1.05 .14 .85 .17 Q.49 .27 0 0')
  const colors=['#ed7c21','#eeac48','#feb453','#ce5216','#b54510']
  return (t,w,h)=>{
    if(!ctx)return
    const d=Math.min(devicePixelRatio,1350/Math.max(w,h))
    if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
      canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
    }
    ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h)
    for(const [a,b,c,f,g] of seeds){
      const age=(t-.18-.42*a)/(.31+.14*c)
      if(age<0||age>1)continue
      const z=1.33-.99*age
      const ang=1.04-2.5*age-b*1.25
      const r=.35+g*.12
      const x=w*(.5+(.15+r*Math.cos(ang)-age*(.57*c+.19))/z)
      const y=h*(.5+(r*Math.sin(ang)+.62*age*age-.04)/z)
      const length=Math.min(w,h)*(.005+f*f*.032)/z
      ctx.save()
      ctx.translate(x,y);ctx.rotate(ang*2+f*7+age*6*c)
      ctx.scale(length,length*Math.sin(age*9+g*6))
      ctx.globalAlpha=.92*Math.sin(age*Math.PI)
      ctx.fillStyle=colors[Math.floor(5*b)];ctx.fill(petal)
      ctx.restore()
    }
  }
}

const journey=$('.journey'),fly=$('#fly'),crest=$('.crest'),cue=$('#cue'),sources=$('#sources')
const field=$('.field'),chapter=$('.chapter'),pager=$('.pager')
const ease=(a,b,x)=>{const v=clamp((x-a)/(b-a));return v*v*(3-2*v)}
const waveImage=new Image()
waveImage.decoding='async'
const petals=document.createElement('canvas')
petals.className='petals';petals.setAttribute('aria-hidden','true');crest.after(petals)
const spray=petalSpray(petals,simple)
let paintWater,position=0,phase='',filmWanted=!motion.matches&&!navigator.connection?.saveData
let flyWanted=filmWanted,playingPart='',windowW=0,windowH=0
function loadWave(){
  if(waveImage.src||motion.matches)return
  const hd=image('flower-crest')
  const preview=previews.crest
  waveImage.onload=()=>{
    try{
      if(paintWater)paintWater.upgrade(waveImage)
      else paintWater=makeCrest(crest,waveImage,simple)
    }catch{paintWater=null}
    if(!paintWater&&!waveImage.isConnected)fallbackWave()
    requestPaint()
    if(waveImage.src===preview){
      const full=new Image()
      full.fetchPriority='low'
      full.src=hd
      full.decode().then(()=>{waveImage.src=hd}).catch(()=>{})
    }
  }
  waveImage.onerror=()=>{
    if(waveImage.src===preview){waveImage.src=hd;return}
    if(!paintWater){
      waveImage.onload=()=>{fallbackWave();requestPaint()}
      waveImage.onerror=null
      waveImage.src=image('foam')
    }
  }
  waveImage.src=preview||hd
}
function fallbackWave(){
  paintWater=null
  waveImage.className='still-wave';waveImage.alt=''
  crest.before(waveImage)
}
crest.addEventListener('webglcontextlost',e=>{e.preventDefault();fallbackWave();requestPaint()})
if(previews.crest)loadWave()
else $('#cover').decode().catch(()=>{}).then(loadWave)
function playField(){
  buffering()
  if(fly.error||!fly.hasAttribute('src'))fly.src=works.beiyan[3]
  fly.muted=true
  fly.play().catch(err=>{
    if(playingPart!=='field'||err.name==='AbortError')return
    playing(false)
    if(err.name!=='NotAllowedError')notify('花海短片加载中断，轻点播放重试')
  })
}
fly.onplaying=()=>{if(playingPart!=='field'){fly.pause();return}fly.classList.add('ready');playing(true)}
fly.onpause=()=>{if(fly.paused&&position>.7)playing(false)}
fly.onwaiting=()=>{if(playingPart==='field'&&flyWanted)buffering()}
fly.onerror=()=>{if(playingPart==='field')playing(false)}
function syncMedia(retry=false){
  const next=document.hidden||$('dialog[open]')||scrollY>=layout[0][0]+layout[0][1]-10?'':position<.065?'lake':position>=.77?'field':''
  if(!retry&&next===playingPart)return
  playingPart=next
  if(next!=='lake')stopFilm()
  if(next!=='field')fly.pause()
  if(next==='field'&&film.readyState<3&&film.hasAttribute('src')){
    // On a congested connection stop a stalled range transfer once fully occluded.
    lens.classList.remove('live')
    film.removeAttribute('src')
    film.load()
  }
  if(next==='lake'&&fly.readyState<3&&fly.hasAttribute('src')){
    fly.classList.remove('ready')
    fly.removeAttribute('src')
    fly.load()
  }
  if(next==='lake'&&filmWanted&&!requested)startFilm(films[selected][5],true)
  if(next==='field'&&flyWanted&&fly.paused)playField()
}
play.onclick=()=>{
  if(position>.7){
    flyWanted=fly.paused
    if(flyWanted)playField()
    else {fly.pause();playing(false)}
  }else{
    filmWanted=!requested
    if(filmWanted)startFilm(films[selected][5]);else stopFilm()
  }
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)$('.stage video')?.pause();syncMedia(true)})
document.addEventListener('WeixinJSBridgeReady',()=>syncMedia(true))
new MutationObserver(()=>syncMedia(true)).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']})
sources.onclick=()=>$('#originals').scrollIntoView()
all('.takes button').forEach((button,i)=>button.onclick=()=>openWorks('AI 影像',i+1))
$('.end a').addEventListener('click',()=>{if(selected)activate(0,filmWanted)})
cue.onclick=()=>{
  if(motion.matches){openWorks('AI 影像');return}
  if(position>.75||selected){$(selected?'#works':'#originals').scrollIntoView();return}
  scrollTo({top:layout[0][0]+(layout[0][1]-windowH)*(position<.4?.46:1),behavior:'smooth'})
}
function tide(p){
  if(p===position&&p===1&&phase==='flight'){syncMedia();return}
  position=p
  const kind=selected?'other':p<.26?'':p<.7?'flower':'flight'
  if(kind!==phase||!hero.dataset.initialized){
    phase=kind;hero.dataset.initialized='true'
    const [,title,where,date]=films[selected]
    if(kind)hero.dataset.scene=kind
    else delete hero.dataset.scene
    $('.chapter h1').textContent=kind==='flower'?'花浪':kind==='flight'?'贴着花梢飞过':title
    $('.loc span').textContent=kind==='flower'?'AI 影像':kind==='flight'?'北雁湖':where
    $('.loc time').textContent=kind==='flower'?'巢湖 × 北雁湖':kind==='flight'?'FPV 实拍':selected?date:title
    pager.hidden=kind==='flower'||kind==='flight'
    sources.hidden=kind!=='flower'
  }
  const tip=motion.matches?'看花浪与实拍':selected?'进入作品集':p>.75?'看两次飞行':p<.4?'让花开在湖面':'穿过花浪'
  if(cue.lastChild.textContent!==tip)cue.lastChild.textContent=tip
  if(p>.08&&scrollY<layout[0][1]&&!field.firstElementChild.src){
    if(previews.field)field.style.background='center / cover url("'+previews.field+'")'
    field.firstElementChild.src=works.beiyan[4]
  }
  const visible=p>.015&&p<.94
  if(visible)loadWave()
  const reveal=paintWater?ease(.684,.72,p):ease(.49,.85,p)
  field.style.opacity=reveal
  if(p>.32&&flyWanted&&!fly.src&&scrollY<layout[0][1]){
    fly.preload='auto'
    fly.src=works.beiyan[3]
  }
  lens.style.transform=p?'scale('+(1+.055*ease(0,.55,p))+')':''
  crest.style.opacity=petals.style.opacity=visible?'1':'0'
  if(visible){
    if(paintWater)paintWater(p,windowW,windowH)
    if(!simple||paintWater)spray(p,windowW,windowH)
  }
  if(waveImage.isConnected){
    waveImage.style.opacity=ease(.03,.4,p)*(1-ease(.71,.9,p))
    waveImage.style.transform='translateX('+(-40*ease(.47,.73,p))+'%) scale('+(1+1.4*ease(.47,.73,p))+')'
  }
  const shade=ease(.08,.33,p)
  hero.style.setProperty('--shade',.82*shade)
  const alpha=1-ease(.12,.26,p)+ease(.26,.39,p)-ease(.53,.68,p)+ease(.72,.86,p)
  chapter.style.opacity=alpha
  chapter.style.transform='translateY('+((1-alpha)*12)+'px)'
  const locked=p>=.065&&p<.77
  play.disabled=locked;play.style.visibility=locked?'hidden':''
  play.style.opacity=1-ease(0,.065,p)+ease(.77,.9,p)
  syncMedia()
}

function measure(){
  windowW=hero.clientWidth;windowH=hero.clientHeight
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
  const y=scrollY,h=innerHeight
  const [top,height]=layout[0]
  tide(motion.matches||selected?0:clamp((y-top)/Math.max(1,height-windowH)))
  if(motion.matches){
    atlas.scroll(0,1)
    for(const el of [lens,author,world,...gallery,$('.details')])el.style.transform=''
    return
  }
  for(let i=1;i<layout.length;i++){
    const [start,size]=layout[i],dy=start-y
    if(dy>h+160 || dy+size < -160)continue
    const pos=clamp((dy*2+size-h)/(size+h),-1,1)
    if(i<=gallery.length){
      const travel=simple ? .02 : i%2 ? .06 : .094
      gallery[i-1].style.transform='translate3d(0,'+(-pos*travel*size)+'px,0) scale('+(1+travel*2*Math.abs(pos))+')'
    }else if(i===gallery.length+1){
      const enter=ease(0,Math.min(h*.53,size*.95),h-dy)
      atlas.scroll(-42*(1-enter),enter)
    }else{
      author.style.transform='translate3d(0,'+(-pos*.073*size)+'px,0) scale('+(1+.15*Math.abs(pos))+')'
    }
  }
}
const observer=new ResizeObserver(measure)
elements.forEach(el=>observer.observe(el))
window.addEventListener('scroll',requestPaint,{passive:true})
window.addEventListener('resize',measure)
motion.addEventListener('change',()=>{
  if(motion.matches){filmWanted=flyWanted=false;stopFilm();fly.pause()}
  measure()
})
measure()

{
 const detail=$('#rollDetail'), strip=$('#first-roll')
 const related=[
   ['镜头背后','看实拍人像'],
   ['旅行街景','沿街走走'],
   ['香港','看香港实拍'],
   ['AI 影像','看花浪与实拍素材']
 ]
 const link=$('#story-work')
 link.onclick=()=>openWorks(related[index][0])
 const frames=Array.from(strip.querySelectorAll('button'))
 let index=0
 function showStory(i){
   index=(i+frames.length)%frames.length
   const img=frames[index].querySelector('img')
   detail.querySelector('img').src=img.src
   detail.querySelector('img').alt=img.alt
   detail.querySelector('p').textContent=frames[index].querySelector('span').textContent
   link.textContent=related[index][1]+'  ↗'
 }
 frames.forEach((btn,i)=>btn.onclick=()=>{showStory(i);detail.showModal()})
 detail.querySelector('.back').onclick=()=>showStory(index-1)
 detail.querySelector('.forward').onclick=()=>showStory(index+1)
 detail.onkeydown=e=>{
   if(e.key==='ArrowRight')showStory(index+1)
   if(e.key==='ArrowLeft')showStory(index-1)
 }
 swipe(detail,d=>showStory(index+d))
}
