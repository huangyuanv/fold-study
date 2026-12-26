'use strict'
const F=FoldMath,$=id=>document.getElementById(id),cv=$('proof'),ctx=cv.getContext('2d')
const presets=[[82,132,54],[90,90,90],[142,74,53]], inputs=['w','h','d'].map($)
const themes=[
  {name:'Tangerine',hot:'#ed612a',deep:'#482734',mid:'#a33830',sun:'#ffd576',paper:'#fff0c6'},
  {name:'Juniper',hot:'#188565',deep:'#112f36',mid:'#14554d',sun:'#f6d36d',paper:'#f8f1d9'},
  {name:'Indigo',hot:'#5d65bb',deep:'#201d46',mid:'#443887',sun:'#ff9883',paper:'#f4ead3'}]
let theme=themes[0],net=F.graph(F.template(...presets[0])),angle=90,yaw=-.61,pitch=-.33
let frame=0,target=0,dragging=null,msgTimer=0,contents=0
const pi=Math.PI
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x))
function flash(text) {
  clearTimeout(msgTimer);$('message').textContent=text;$('message').hidden=false
  msgTimer=setTimeout(()=>$('message').hidden=true,4700)
}
function flat() {
  const svg=$('flat'),r=net.rects
  svg.replaceChildren()
  const minX=Math.min(...r.map(a=>a.x)),minY=Math.min(...r.map(a=>a.y))
  const w=Math.max(...r.map(a=>a.x+a.w))-minX,h=Math.max(...r.map(a=>a.y+a.h))-minY,p=Math.max(w,h)*.051
  svg.setAttribute('viewBox',[minX-p,minY-p,w+2*p,h+2*p].join(' '))
  function shape(kind,props) {
    const node=document.createElementNS('http://www.w3.org/2000/svg',kind)
    for(const [key,val] of Object.entries(props))node.setAttribute(key,val)
    node.setAttribute('vector-effect','non-scaling-stroke')
    svg.append(node)
  }
  r.forEach(({x,y,w,h},i)=>shape('rect',{x,y,width:w,height:h,fill:i===0?'#f5cdac':'#f2f1ed',stroke:'#54574e','stroke-width':1.3}))
  for(const {line:[x1,y1,x2,y2]} of net.edges) {
    shape('line',{x1,y1,x2,y2,stroke:'#fffefa','stroke-width':2.4})
    shape('line',{x1,y1,x2,y2,stroke:'#de4e24','stroke-width':1.55,'stroke-dasharray':'4.5 3.4'})
  }
}
function camera(p) {
  const c=Math.cos(yaw),s=Math.sin(yaw),v=Math.cos(pitch),u=Math.sin(pitch)
  const x=p[0]*c+p[2]*s,z=p[2]*c-p[0]*s
  return [x,p[1]*v-z*u,p[1]*u+z*v]
}
const rect=(x,y,w,h,fill)=>{ctx.fillStyle=fill;ctx.fillRect(x,y,w,h)}
function disk(x,y,r,fill) {
  ctx.beginPath();ctx.arc(x,y,r,0,2*pi);ctx.fillStyle=fill;ctx.fill()
}
function word(str,x,y,size,color,weight=600,face='Arial',align='center',max=86) {
  ctx.font=weight+' '+size+'px '+face;ctx.textAlign=align;ctx.fillStyle=color
  ctx.fillText(str,x,y,max)
}
function rayMark(x,y,r,ink){
  ctx.save();ctx.translate(x,y)
  for(let k=0;k<14;k++){ctx.rotate(2*pi/14);rect(-r*.075,r*.37,.15*r,r*.63,ink)}
  disk(0,0,r*.15,ink);ctx.restore()
}
function drawing(face,inside,w,h){
  const {hot,deep,mid,sun,paper}=theme
  if(inside||!$('print').checked){rect(0,0,w,h,inside?'#ebe1ce':'#fff8e5');return}
  ctx.save();ctx.scale(w/100,h/150)
  const vertical=face===0||face===1||face===2||face===3
  const light=face===1||face===3
  rect(0,0,100,150,light?paper:face===4?deep:hot)
  if(face===0) {
    rayMark(12,13,5.1,deep)
    word('R O A S T   0 3',92,14.5,4.2,deep,700,'Arial','right')
    word('Half',7,43,32,deep,'bold','Georgia','left')
    word('Light',7,72,32,deep,'bold','Georgia','left')
    disk(72,103,22,sun)
    ctx.fillStyle=mid;ctx.beginPath();ctx.moveTo(-2,99)
    ctx.bezierCurveTo(33,119,58,79,104,91)
    ctx.lineTo(103,150);ctx.lineTo(-2,151);ctx.fill()
    ctx.fillStyle=deep;ctx.beginPath();ctx.moveTo(-2,84)
    ctx.bezierCurveTo(27,84,35,112,104,114);ctx.lineTo(101,152);ctx.lineTo(-2,151);ctx.fill()
    for(let i=0;i<5;i++){
      ctx.strokeStyle=hot;ctx.lineWidth=.52;ctx.beginPath();ctx.moveTo(-1,88+i*3)
      ctx.bezierCurveTo(21,87+i*3,40,116+i*3,102,117+i*3);ctx.stroke()
    }
    word('FILTER COFFEE',8,136,5.1,paper,700,'Arial','left',58)
    word('WHOLE BEAN',8,143,3.9,paper,500,'Arial','left',55)
    word('250 g',92,141,7.5,paper,700,'Arial','right')
  }else if(light){
    rayMark(50,28,15,hot)
    word('THE SLOW',50,58,10,deep,'bold','Georgia')
    word('MORNING',50,69,11,deep,'bold','Georgia')
    rect(11,78,78,.8,deep)
    word('03',11,95,13,deep,700,'Arial','left')
    word('FILTER',88,94,6.6,mid,700,'Arial','right')
    rect(11,101,78,.8,deep)
    word('PLUM   /   HONEY',50,112,6.4,deep)
    word('ORANGE PEEL',50,121,6.4,deep)
    rect(10,133,80,4,hot)
  }else if(face===2){
    word('Half Light',50,24,16,deep,'bold','Georgia');rect(9,33,82,.9,deep)
    word('BREW BY HAND',50,47,6.3,deep)
    for(let i=0;i<3;i++){
      const y=66+i*20;disk(17,y-2,7,deep)
      word(String(i+1),17,y,6,paper)
      word(['18 g coffee','300 g water','3 min pour'][i],31,y,7,deep,600,'Arial','left',59)
    }
    rect(9,119,82,.9,deep);word('PAPER STUDY',50,135,5,deep)
  }else {
    ctx.save();ctx.translate(50,75);ctx.scale(1,1.5)
    rayMark(0,0,24,face===4?sun:deep);ctx.restore()
  }
  if(vertical)rect(0,0,.45,150,'#ffffff26')
  ctx.restore()
}
// A separating face plane orders projected panels without assuming that their centres sort reliably.
function layers(faces) {
  const pending=faces.slice(),out=[]
  function behind(a,b) {
    const ds=a.pts.map(p=>F.dot(p.map((x,k)=>x-b.p[k]),b.n)*Math.sign(b.n[2]))
    return Math.max(...ds)<=1e-6 && Math.min(...ds)<-1e-6
  }
  while(pending.length){
    const possible=pending.filter(a=>!pending.some(b=>a!==b&&behind(b,a)&&!behind(a,b)))
    const far=(possible.length?possible:pending).reduce((a,b)=>a.p[2]<b.p[2]?a:b)
    out.push(far);pending.splice(pending.indexOf(far),1)
  }
  return out
}
function paint(){
  const W=cv.clientWidth,H=cv.clientHeight,dpr=Math.min(window.devicePixelRatio||1,2.5)
  if(!W||!H)return
  const width=Math.round(W*dpr),height=Math.round(H*dpr)
  if(cv.width!==width||cv.height!==height){cv.width=width;cv.height=height}
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H)
  const closed=F.pose(net,90)
  const faces=F.pose(net,angle).map((f,i)=>({...f,idx:i,p:camera(f.p),pts:F.corners(f).map(camera),n:camera(f.n)}))
  const xy=faces.flatMap(f=>f.pts)
  const [x,y]=[0,1].map(k=>xy.map(p=>p[k]))
  const range=v=>Math.max(...v)-Math.min(...v),cx=Math.min(...x)+range(x)/2,cy=Math.min(...y)+range(y)/2
  const scale=Math.min(W*.87/range(x),H*.82/range(y),Math.min(W,H)*.0068*140/Math.max(...net.dims))
  const tX=W/2-cx*scale,tY=H*.48-cy*scale
  const wide=range(x)*scale,tall=range(y)*scale
  ctx.save()
  ctx.translate(W*.512,H*.484+tall*.48);ctx.scale(Math.max(1,wide*.6),Math.min(.12*H,wide*.14))
  const shadow=ctx.createRadialGradient(0,0,.03,0,0,1)
  shadow.addColorStop(0,'#24180c42');shadow.addColorStop(1,'#20181200');disk(0,0,1,shadow);ctx.restore()
  for(const f of layers(faces.filter(f=>Math.abs(f.n[2])>1e-6))) {
    const [a,b,,d]=f.pts,inside=f.n[2]<0
    const n=closed[f.idx].n.map(Math.round)
    const type=n[2]===1?0:n[0]===1?1:n[2]===-1?2:n[0]===-1?3:n[1]===-1?4:5
    ctx.save()
    ctx.transform((b[0]-a[0])*scale/f.w,(b[1]-a[1])*scale/f.w,(d[0]-a[0])*scale/f.h,(d[1]-a[1])*scale/f.h,a[0]*scale+tX,a[1]*scale+tY)
    ctx.beginPath();ctx.rect(0,0,f.w,f.h);ctx.clip()
    const {u,v}=closed[f.idx]
    const turns=type>=4?0:Math.round(Math.atan2(v[1],u[1])/(pi/2))-1
    ctx.save()
    if(turns===1||turns===-3)ctx.translate(f.w,0)
    if(turns===-1)ctx.translate(0,f.h)
    if(turns===-2)ctx.translate(f.w,f.h)
    ctx.rotate(turns*pi/2)
    drawing(type,inside,turns%2?f.h:f.w,turns%2?f.w:f.h)
    ctx.restore()
    const k=clamp(.80*f.n[2]-.39*f.n[1]-.3*f.n[0],-.5,1)
    rect(0,0,f.w,f.h,'rgba(45,27,12,'+clamp(.18-.25*k,0,.30)+')')
    ctx.restore()
    ctx.strokeStyle=inside?'#76503791':'#45312199';ctx.lineWidth=.85;ctx.beginPath()
    f.pts.forEach(([x,y],i)=>ctx[i?'lineTo':'moveTo'](x*scale+tX,y*scale+tY))
    ctx.closePath();ctx.stroke()
  }
}
function display(x) {
  angle=x
  const label=frame?'Pause':resume!==null?'Resume':angle>.1?'Unfold':'Fold',toggle=$('toggle')
  toggle.querySelector('span').textContent=label;toggle.setAttribute('aria-label',label)
  toggle.querySelector('path').setAttribute('d',frame?'M6 4H10V20H6ZM14 4H18V20H14Z':'M6 3 21 12 6 21Z')
  $('angle').value=Math.round(x);$('angle').style.setProperty('--progress',x*100/90+'%')
  $('degrees').value=Math.round(x)+'°';paint()
}
function stop(){cancelAnimationFrame(frame);frame=0}
function animate(to){
  stop();target=to
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return display(to)
  const start=performance.now(),from=angle,duration=Math.max(200,Math.abs(to-from)*19)
  const tick=now=>{
    const f=clamp((now-start)/duration,0,1)
    frame=f<1?requestAnimationFrame(tick):0
    display(from+(target-from)*(f*f*(3-2*f)))
  }
  frame=requestAnimationFrame(tick);display(from)
}
let resume=null
$('toggle').onclick=()=>{
  if(frame){resume=target;stop();display(angle)}
  else {const next=resume??(angle>.1?0:90);resume=null;animate(next)}
}
$('angle').oninput=e=>{stop();resume=null;display(Number(e.target.value))}
$('reset').onclick=()=>{yaw=-.61;pitch=-.33;paint()}
cv.onpointerdown=e=>{if(!e.isPrimary)return;cv.setPointerCapture(e.pointerId);dragging=[e.clientX,e.clientY,yaw,pitch]}
cv.onpointermove=e=>{
  if(!dragging||!e.isPrimary)return
  yaw=dragging[2]+(e.clientX-dragging[0])*.011;pitch=clamp(dragging[3]-(e.clientY-dragging[1])*.011,-1.52,1.52);paint()
}
cv.onlostpointercapture=()=>{dragging=null}
cv.onkeydown=e=>{
  if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault()
  if(e.key==='ArrowUp'||e.key==='ArrowDown')pitch=clamp(pitch+(e.key==='ArrowUp'?-.12:.12),-1.52,1.52)
  else yaw+=e.key==='ArrowLeft'?-.12:.12
  paint()
}
function replace(net2,imported=false){
  ++contents;net=net2
  inputs.forEach((a,i)=>{a.disabled=imported;a.value=net.dims[i]})
  if(imported){
    if(!$('preset').querySelector('[value="custom"]'))$('preset').add(new Option('Imported SVG','custom'))
    $('preset').value='custom'
  }else $('preset').querySelector('[value="custom"]')?.remove()
  resume=null;stop();flat();paint();$('message').hidden=true
}
$('preset').onchange=()=>{
  const ix=Number($('preset').value)
  if(Number.isInteger(ix))replace(F.graph(F.template(...presets[ix],ix)))
}
inputs.forEach(a=>a.onchange=()=>{
  if(inputs.some(i=>!i.value||!i.validity.valid)){
    inputs.forEach((i,k)=>i.value=net.dims[k]);return flash('Use whole dimensions between 25 and 250 mm.')
  }
  replace(F.graph(F.template(...inputs.map(i=>Number(i.value)),Number($('preset').value))))
})
$('load').onclick=()=>$('file').click()
$('file').onchange=async e=>{
  const file=e.target.files[0];e.target.value=''
  if(!file)return
  const ticket=++contents
  try{
    if(file.size>32768||!file.name.toLowerCase().endsWith('.svg'))throw Error('Choose a six-panel SVG file, up to 32 KiB.')
    const raw=await file.text()
    if(ticket!==contents)return
    replace(F.fromSVG(raw),true);yaw=-.61;pitch=-.33;display(0);animate(90)
    flash('Six panels loaded. Use Layout to switch back to editable presets.')
  }catch(err){if(ticket===contents)flash('File skipped. '+(err instanceof DOMException?'Could not read the file.':err.message))}
}
$('save').onclick=()=>{
  const a=document.createElement('a')
  a.download='net-'+net.dims.join('x')+'.svg'
  a.href=URL.createObjectURL(new Blob([F.toSVG(net.rects)],{type:'image/svg+xml'}))
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
}
const picks=[...document.querySelectorAll('[data-theme]')]
picks.forEach((btn,i)=>{
  btn.style.setProperty('--sw',themes[i].hot)
  btn.onclick=()=>{
    theme=themes[i];picks.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)))
    $('colorName').textContent=theme.name;paint()
  }
})
$('print').onchange=()=>{
  for(const b of picks)b.disabled=!$('print').checked
  $('colorName').textContent=$('print').checked?theme.name:'Unprinted';paint()
}
$('format').onclick=()=>$('info').showModal()
new ResizeObserver(paint).observe(cv)
replace(net);display(90)
