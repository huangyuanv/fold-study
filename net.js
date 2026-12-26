/* Rectangular panels in millimetres. x right, y down, positive z toward the reader. */
(function (global) {
  'use strict'
  const add = (a,b) => a.map((x,i)=>x+b[i])
  const mul = (a,v) => a.map(x=>x*v)
  const dot = (a,b) => a.reduce((s,x,i)=>s+x*b[i],0)
  const sum = (a,x,b,y) => add(mul(a,x),mul(b,y))
  function template(w,h,d,variant=0) {
    const boxes=[[d,d,w,h],[d+w,d,d,h],[2*d+w,d,w,h],[0,d,d,h],
      [variant===1?2*d+w:d,0,w,d],[variant===2?2*d+w:d,d+h,w,d]]
    return boxes.map(([x,y,w,h])=>({x,y,w,h}))
  }
  function graph(items) {
    if(!Array.isArray(items)||items.length!==6)throw Error('Choose a net with exactly six rectangular panels.')
    const edges=[], rects=items.map(({x,y,w,h})=>{
      if(![x,y,w,h].every(Number.isSafeInteger)||x<0||y<0||x>10000||y>10000||w<1||h<1||w>2000||h>2000)
        throw Error('Use whole numbers, positive panel sizes up to 2,000 and positions from 0 to 10,000.')
      return {x,y,w,h}
    })
    for(let i=0;i<6;i++)for(let k=i+1;k<6;k++) {
      const a=rects[i],b=rects[k]
      const ox=Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)
      const oy=Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)
      if(ox>0 && oy>0)throw Error('Panels '+(i+1)+' and '+(k+1)+' overlap.')
      if(ox===0&&oy>0) {
        if(oy!==a.h||oy!==b.h)throw Error('A vertical fold has a partial edge. Match both ends.')
        edges.push({i,k,axis:'u',s:Math.sign(b.x-a.x),line:[Math.max(a.x,b.x),a.y,Math.max(a.x,b.x),a.y+a.h]})
      }
      if(oy===0&&ox>0) {
        if(ox!==a.w||ox!==b.w)throw Error('A horizontal fold has a partial edge. Match both ends.')
        edges.push({i,k,axis:'v',s:Math.sign(b.y-a.y),line:[a.x,Math.max(a.y,b.y),a.x+a.w,Math.max(a.y,b.y)]})
      }
    }
    if(edges.length!==5)throw Error('A six-panel net must have five full-edge folds. Found '+edges.length+'.')
    const order=[0],hinges=[]
    for(let j=0;j<order.length;j++) {
      const parent=order[j]
      for(const {i,k,axis,s} of edges) {
        if(parent!==i&&parent!==k)continue
        const child=parent===i?k:i
        if(order.includes(child))continue
        order.push(child)
        hinges.push({parent,child,axis,s:parent===i?s:-s})
      }
    }
    if(order.length!==6)throw Error('One or more panels are disconnected.')
    const net={rects,edges,hinges}
    const closed=pose(net,90),counts=new Map(), normals=new Set()
    for(const f of closed) {
      normals.add(f.n.map(Math.round).join(','))
      for(const p of corners(f)) {
        const key=p.map(x=>Math.round(x*2)).join(',')
        counts.set(key,(counts.get(key)||0)+1)
      }
    }
    if(normals.size!==6||counts.size!==8||[...counts.values()].some(c=>c!==3))
      throw Error('These panels cannot close into one box. Check the opposite faces and their sizes.')
    net.dims=[rects[0].w,rects[0].h,Math.round(Math.max(...closed.flatMap(f=>corners(f).map(p=>-p[2]))))]
    return net
  }
  function pose(net,degrees) {
    if(!Number.isFinite(degrees)||degrees<0||degrees>90)throw Error('Angle must be 0–90 degrees.')
    const t=Math.PI*degrees/180,c=Math.cos(t),q=Math.sin(t)
    const frames=[{...net.rects[0],p:[0,0,0],u:[1,0,0],v:[0,1,0],n:[0,0,1]}]
    for(const {parent,child,axis,s} of net.hinges) {
      const a=frames[parent],r=net.rects[child],dim=axis==='u'?'w':'h'
      const b={...r,u:a.u,v:a.v}
      b[axis]=sum(a[axis],c,a.n,-s*q)
      b.n=sum(a.n,c,a[axis],s*q)
      b.p=add(a.p,sum(a[axis],s*a[dim]/2,b[axis],s*b[dim]/2))
      frames[child]=b
    }
    return frames
  }
  function corners(f) {
    return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>add(f.p,sum(f.u,a*f.w/2,f.v,b*f.h/2)))
  }
  function toSVG(rects) {
    const w=Math.max(...rects.map(r=>r.x+r.w)),h=Math.max(...rects.map(r=>r.y+r.h))
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 '+(w+4)+' '+(h+4)+'" fill="#f5ebce" stroke="#4c4e3d">\n'+
      rects.map(r=>'  <rect x="'+r.x+'" y="'+r.y+'" width="'+r.w+'" height="'+r.h+'"/>').join('\n')+'\n</svg>\n'
  }
  // Narrow text-only input format. No document creation, script, URL, CSS or resource loading.
  function fromSVG(input) {
    const fail=()=>{throw Error('Use the sample SVG format. Six plain rect tags with x, y, width and height only.')}
    if(typeof input!=='string'||input.length>32768)fail()
    let m=input.trim().match(/^<svg\s+([^<>]*)>([^]*?)<\/svg>$/)
    if(!m)fail()
    function attrs(text,rule) {
      const obj=Object.create(null)
      while(text.trim().length){
        const t=text.match(/^\s*([a-zA-Z]+)\s*=\s*("([^"]*)"|'([^']*)')(?=\s|$)/)
        if(!t||obj[t[1]]!==undefined||!Object.hasOwn(rule,t[1]))fail()
        const val=t[3]??t[4]
        if(!rule[t[1]].test(val))fail()
        obj[t[1]]=val
        text=text.slice(t[0].length)
      }
      return obj
    }
    const color=/^#[a-fA-F0-9]{6}$/,num=/^\d{1,5}$/
    attrs(m[1],{xmlns:/^http:\/\/www\.w3\.org\/2000\/svg$/,viewBox:/^-?\d{1,6}(?:\s+-?\d{1,6}){3}$/,fill:color,stroke:color,width:num,height:num})
    const rs=[],rest=m[2].replace(/<rect\s+([^<>]*)\/>/g,(_,s)=>{
      const a=attrs(s,{x:num,y:num,width:num,height:num})
      if(Object.keys(a).length!==4)fail()
      rs.push({x:+a.x,y:+a.y,w:+a.width,h:+a.height})
      return ''
    })
    if(rest.trim())fail()
    return graph(rs)
  }
  const lib={graph,pose,template,corners,dot,toSVG,fromSVG}
  if(typeof module==='object'&&module.exports)module.exports=lib
  else global.FoldMath=lib
})(globalThis)
