'use strict'
const assert = require('node:assert/strict')
const {graph,template,toSVG,fromSVG,pose,corners,dot}=require('./net.js')
const dist=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]))
let samples=0,seams=0
function audit(g) {
  for(let t=0;t<=90;t+=3) {
    const frames=pose(g,t)
    const points=frames.map(corners)
    for(const [i,f] of frames.entries()){
      assert.ok(Math.abs(dist(points[i][0],points[i][1])-g.rects[i].w)<1e-8)
      assert.ok(Math.abs(dist(points[i][1],points[i][2])-g.rects[i].h)<1e-8)
      assert.ok(Math.abs(dot(f.u,f.v))+Math.abs(dot(f.u,f.n))+Math.abs(dot(f.v,f.n))<1e-9)
      if(t===0){
        assert.ok(dist(points[i][0],[f.x-frames[0].x-frames[0].w/2,f.y-frames[0].y-frames[0].h/2,0])<1e-9)
      }
    }
    for(const {i,k} of g.edges){
      assert.equal(points[i].filter(a=>points[k].some(b=>dist(a,b)<1e-8)).length,2)
      seams++
    }
    if(t===90){
      const pairs=[]
      for(let i=0;i<6;i++)for(let k=i+1;k<6;k++){
        const overlap=points[i].filter(p=>points[k].some(q=>dist(p,q)<1e-8)).length
        if(overlap===2)pairs.push([i,k])
        else assert.equal(overlap,0)
      }
      assert.equal(pairs.length,12)
    }
    samples++
  }
}
// Enumerate all free hexominoes, quotienting by translation and the eight square symmetries.
const shift=a=>a.map(p=>p.map((v,i)=>v-Math.min(...a.map(q=>q[i])))).sort((a,b)=>a[0]-b[0]||a[1]-b[1])
const canonical=shape=>Array.from({length:8},(_,i)=>JSON.stringify(shift(shape.map(([a,b])=>[(i&1?b:a)*(i&2?-1:1),(i&1?a:b)*(i&4?-1:1)])))).sort()[0]
let shapes=new Set(['[[0,0]]'])
for(let n=1;n<6;n++) {
  const more=new Set()
  for(const s of shapes){
    const q=JSON.parse(s)
    for(const [x,y] of q)for(const [a,b] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]) {
      if(!q.some(p=>p[0]===a&&p[1]===b))more.add(canonical([...q,[a,b]]))
    }
  }
  shapes=more
}
assert.equal(shapes.size,35)
let accepted=0
for(const s of shapes){
  const r=JSON.parse(s).map(([x,y])=>({x,y,w:1,h:1}))
  let net
  try{net=graph(r)}catch{continue}
  accepted++
  for(let k=0;k<6;k++){audit(graph([...r.slice(k),...r.slice(0,k)]))}
}
assert.equal(accepted,11)
for(let v=0;v<3;v++)for(const dims of [[82,132,54],[57,96,43],[100,100,100],[1,137,314],[22,22,60]]){
  const r=template(...dims,v)
  const g=fromSVG(toSVG(r))
  assert.deepEqual(g.dims,dims)
  assert.deepEqual(g.rects,r)
  audit(g)
}
const good=template(82,132,54),svg=toSVG(good)
for(const bad of [svg.repeat(900),svg.replace('<rect','<image'),svg.replace('</svg>','<script/></svg>'),svg.replace('x="54"','x="-4"'),svg.replace('x="54"','x="54" x="54"'),svg.replace('<svg ','<svg onload="no" '),svg.replace('height="132"','height="132.5"'),svg.replace('<rect','<rect style="fill:red"'),svg.replace('width="82"','width="83"'),svg.replace('x="54"','x="58"'),svg.replace('x="54"','x="3"'),svg.replace(/<rect[^>]+>/,'')])assert.throws(()=>fromSVG(bad))
console.log({hexominoes:shapes.size,cubeNets:accepted,poses:samples,hingeChecks:seams,rejectedFixtures:12})
