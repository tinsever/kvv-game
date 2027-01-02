import {ShapeUtils,Vector2} from 'three'
import site from '../../data/bernhardusplatz.json' with {type:'json'}
import {S,random} from '../../rendering/geometry.js'
import {bicycle} from './karl-wilhelm-platz.js'

// Bernhardusplatz at Durlacher Tor as it is being finished for spring 2027: two
// lawns with seating walls, a fountain, sandstone steps before the church and the
// school, young trees and round benches. © OpenStreetMap contributors, ODbL 1.0,
// and the site plan of the city, see scripts/build-bernhardusplatz.mjs. Heights,
// colours and furniture are estimates. Church and school stand on platforms that
// follow from the number of steps in OSM.
const size=192,home=[7,-4],step=.06
const pairs=row=>Array.from({length:row.length/2},(_,i)=>[row[2*i]/100,row[2*i+1]/100])
const square=pairs(site.square),trees=site.trees.map(([x,z,...rest])=>[x/100,z/100,...rest])
const colors={stone:0xb3aea3,sand:0xb98d78,forecourt:0xb9a294,edge:0xcfcbc0,wall:0xc9c5ba,cobbles:0x9d9588}

const inside=(ring,x,z)=>ring.reduce((odd,[a,b],i)=>{
  const [c,d]=ring[(i+1)%ring.length]
  return b>z!==d>z&&x<a+(z-b)*(c-a)/(d-b)?!odd:odd
},false)
const platforms=site.platforms.map(({height,outline,slope,green},i)=>
  ({height,slope,outline:pairs(outline),green:green.map(pairs),tone:i?colors.forecourt:colors.cobbles}))
// Height of the platform at this place, 0 beside it. Lamps, trees and other
// objects of the road tiles stand on it.
export const platformHeight=(x,z)=>x<1510||x>1632||z<-690||z>-574?0:platforms.find(p=>inside(p.outline,x,z))?.height||0
// Trees and footpaths of the former square are part of the road tiles.
export const replacedTree=(x,z)=>x>1434&&x<1585&&z>-690&&z<-580&&
  (inside(square,x,z)||trees.some(([u,v])=>Math.hypot(u-x,v-z)<4))

export function bernhardusplatz({b,d,ix,iz,drop},tree){
  const X=ix*size,Z=iz*size,ground=(x,z)=>-(drop?.(x-X,z-Z)||0),mine=(x,z)=>Math.floor(x/size)===ix&&Math.floor(z/size)===iz
  for(const [x,z,height,width,bench] of trees){
    if(!mine(x,z))continue
    const r=random(Math.round(x*100)),y=ground(x,z)+platformHeight(x,z),planted=site.lawns.some(row=>inside(pairs(row),x,z))
    if(height<8)b.bar([x-X,y,z-Z],[x-X,y+height*.6,z-Z],.07,0x786855,S.matte,5,.04)
    tree({b,d,r,drop:()=>-y},x-X,z-Z,height*(.93+r()*.14),width*(.93+r()*.14),false,height>8)
    if(bench)roundBench(b,x-X,y+step,z-Z,width>8?2:1.45)
    else if(!planted&&!platformHeight(x,z))for(const [r,h,tone] of [[1.02,step+.02,0x6f7270],[.9,step+.03,0x6f6350]])
      b.bar([x-X,y,z-Z],[x-X,y+h,z-Z],r,tone,S.matte,14)
  }
  for(const [x,z,u,v,count] of site.stands){
    const n=count/2
    for(let i=0;i<n;i++){
      const a=(x+(u-x)*i/(n-1))/100,c=(z+(v-z)*i/(n-1))/100
      if(mine(a,c)&&!trees.some(([p,q])=>Math.hypot(p-a,q-c)<1.3))stand(b,a-X,ground(a,c),c-Z,0,1,i)
    }
  }
  if(ix!==home[0]||iz!==home[1])return
  const at=([x,z],y)=>[x-X,ground(x,z)+y,z-Z]
  const surface=(points,y,color,material)=>{
    const outline=points.map(([x,z])=>new Vector2(x,z)),first=b.p.length/3
    for(const p of points)b.vertex(at(p,y),color,material)
    for(const [i,j,k] of ShapeUtils.triangulateShape(outline,[])){
      const [p,q,r]=[i,j,k].map(n=>outline[n]),up=(q.x-p.x)*(r.y-p.y)-(q.y-p.y)*(r.x-p.x)<0
      b.idx.push(...up?[first+i,first+j,first+k]:[first+i,first+k,first+j])
    }
  }
  // A band of stone along a line, from the ground up to y.
  const band=(points,half,y,color,closed)=>{
    for(let i=0;i<points.length-(closed?0:1);i++){
      const p=points[i],q=points[(i+1)%points.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]),u=(q[0]-p[0])/l,v=(q[1]-p[1])/l
      const e=(s,k,o)=>[s[0]+u*k*half-v*o,s[1]+v*k*half+u*o],[a,c,f,g]=[e(p,-1,-half),e(q,1,-half),e(q,1,half),e(p,-1,half)]
      b.quad(at(a,y),at(c,y),at(f,y),at(g,y),color,S.concrete)
      for(const [s,t] of [[a,c],[c,f],[f,g],[g,a]])b.quad(at(s,0),at(t,0),at(t,y),at(s,y),color,S.concrete)
    }
  }
  surface(square,step,colors.stone,S.pavers)
  for(const [i,row] of site.lawns.entries()){
    const points=pairs(row),base=i<2?step:0
    surface(points,base+.06,0x7f9a55,S.lawn)
    band(points,i<2?.17:.05,base+.1,colors.edge,true)
  }
  for(const row of site.seats)band(pairs(row),.22,step+.45,colors.wall)
  for(const row of site.beds){
    // Planters between the stairs, level with the platform.
    const points=pairs(row),rand=random(row[0]),top=platforms[1].height+.08
    band(points,.07,top,colors.sand,true)
    surface(points,top-.06,0x6d7a45,S.lawn)
    const [p,q,,s]=points
    for(let i=0;i<26;i++){
      const u=rand(),v=rand(),x=p[0]+(q[0]-p[0])*u+(s[0]-p[0])*v,z=p[1]+(q[1]-p[1])*u+(s[1]-p[1])*v
      const [X0,Y,Z0]=at([x,z],top+.02+rand()*.14)
      b.sphere(X0,Y,Z0,.13,.1,.13,[0x6f8a45,0x8b6fa0,0xd6c46a,0xb8665e][i%4],S.matte,5)
    }
  }
  fountain(b,pairs(site.fountain),{at,surface,band})
  shelter(b,pairs(site.shelter),at)
  raised({b,d},{at,surface,band})
}

// The platforms with their walls, embankment, stairs and ramp.
function raised({b,d},{at,surface,band}){
  for(const {height,outline,slope,green,tone} of platforms){
    surface(outline,height,tone,tone===colors.cobbles?S.sett:S.pavers)
    for(const row of green)surface(row,height+.015,0x7f9a55,S.lawn)
    const n=outline.length,turn=outline.reduce((a,[x,z],i)=>{const [u,v]=outline[(i+1)%n];return a+x*v-u*z},0)>0?1:-1
    const foot=outline.map((p,i)=>{
      // Foot of the embankment, mitred at the corners.
      const o=outline[(i+n-1)%n],q=outline[(i+1)%n],l=Math.hypot(p[0]-o[0],p[1]-o[1]),m=Math.hypot(q[0]-p[0],q[1]-p[1])
      const s=[(p[1]-o[1])/l,-(p[0]-o[0])/l],t=[(q[1]-p[1])/m,-(q[0]-p[0])/m],k=1.5*turn/Math.max(.5,1+s[0]*t[0]+s[1]*t[1])
      return [p[0]+(s[0]+t[0])*k,p[1]+(s[1]+t[1])*k]
    })
    for(const [i,p] of outline.entries()){
      const q=outline[(i+1)%n],low=i<slope
      b.quad(at(low?foot[i]:p,0),at(low?foot[(i+1)%n]:q,0),at(q,height),at(p,height),low?0x76904f:colors.sand,low?S.lawn:S.matte)
    }
    // A low hedge on top of the embankment, as in the aerial photo.
    for(let i=0;i<Math.min(slope,3);i++)hedge(d,outline[i],outline[i+1],height,at)
  }
  for(const {low,high,count} of site.stairs){
    const lower=pairs(low),upper=pairs(high),line=t=>lower.map((p,i)=>[p[0]+(upper[i][0]-p[0])*t,p[1]+(upper[i][1]-p[1])*t])
    for(let k=0;k<count;k++){
      const front=line(k/count),back=line((k+1)/count),y=site.rise*(k+1),tone=k%2?0xb58a75:0xbd9480
      for(let i=1;i<front.length;i++){
        b.quad(at(front[i-1],y),at(front[i],y),at(back[i],y),at(back[i-1],y),tone,S.pavers)
        b.quad(at(front[i-1],y-site.rise),at(front[i],y-site.rise),at(front[i],y),at(front[i-1],y),0x9a6f5d,S.matte)
      }
      for(const i of [0,front.length-1])b.quad(at(front[i],0),at(back[i],0),at(back[i],y),at(front[i],y),0xa57a67,S.matte)
    }
  }
  const [inner,outer,foot,wall]=pairs(site.ramp),height=platforms[1].height
  b.quad(at(inner,height),at(outer,height),at(foot,step+.02),at(wall,step+.02),colors.forecourt,S.pavers)
  for(const [p,q,end] of [[outer,foot,0],[inner,wall,height]]){
    // Retaining walls with a parapet and a handrail.
    const l=Math.hypot(q[0]-p[0],q[1]-p[1]),u=(q[0]-p[0])/l,v=(q[1]-p[1])/l,n=Math.round(l/2.5)
    const top=s=>height+(end-height)*s/l+.25
    for(const o of [-.14,.14]){
      const e=(s,y)=>at([p[0]+u*s-v*o,p[1]+v*s+u*o],y)
      b.quad(e(0,0),e(l,0),e(l,top(l)),e(0,top(0)),colors.sand,S.matte)
    }
    const e=(s,o,y)=>at([p[0]+u*s-v*o,p[1]+v*s+u*o],y)
    b.quad(e(0,-.14,top(0)),e(l,-.14,top(l)),e(l,.14,top(l)),e(0,.14,top(0)),0xcaa593,S.matte)
    for(let i=0;i<=n;i++)b.bar(e(l*i/n,0,top(l*i/n)),e(l*i/n,0,top(l*i/n)+.75),.02,0x4b5152,S.steel,5)
    for(const h of [.4,.75])b.bar(e(0,0,top(0)+h),e(l,0,top(l)+h),.02,0x4b5152,S.steel,5)
  }
}

function hedge(d,p,q,y,at){
  const l=Math.hypot(q[0]-p[0],q[1]-p[1]),u=(q[0]-p[0])/l,v=(q[1]-p[1])/l,n=Math.ceil(l/3),foliage=22
  const e=(k,o,h)=>at([p[0]+u*l*k/n-v*o,p[1]+v*l*k/n+u*o],y+h)
  for(let k=0;k<n;k++){
    for(const o of [-.4,.4])d.stamp('hedge',e(k,o,0),e(k+1,o,0),e(k+1,o,1),e(k,o,1),0x6f8f45,foliage)
    d.stamp('hedge',e(k,-.4,.95),e(k+1,-.4,.95),e(k+1,.4,.95),e(k,.4,.95),0x7d9d4c,foliage)
  }
}

// Level with the paving, with jets that rise from the ground.
function fountain(b,corners,{at,surface,band}){
  surface(corners,step+.015,0x5f8394,S.paint)
  band(corners,.22,step+.03,0x8f9291,true)
  const [p,q,r,s]=corners
  for(const u of [.2,.4,.6,.8])for(const v of [.25,.5,.75]){
    const x=(p[0]*(1-u)+q[0]*u)*(1-v)+(s[0]*(1-u)+r[0]*u)*v,z=(p[1]*(1-u)+q[1]*u)*(1-v)+(s[1]*(1-u)+r[1]*u)*v
    const h=.55+.5*Math.sin(u*9+v*5)**2,foot=at([x,z],step),top=at([x,z],step+h)
    b.bar(foot,top,.035,0xdfeef2,S.paint,5,.05)
    b.sphere(top[0],top[1],top[2],.1,.08,.1,0xeef6f8,S.paint,6)
    b.bar(foot,at([x,z],step+.035),.3,0xa9c3cc,S.paint,8)
  }
}

function roundBench(b,x,y,z,r){
  const n=16,width=.46,h=.45
  for(let i=0;i<n;i++){
    const a=i*2*Math.PI/n,c=(i+1)*2*Math.PI/n,q=(t,o,v)=>[x+Math.cos(t)*o,y+v,z+Math.sin(t)*o],o=r+width
    b.quad(q(a,r,h),q(c,r,h),q(c,o,h),q(a,o,h),i%2?0x9a7853:0xa5835d,S.matte)
    for(const [s,low] of [[r,h-.07],[o,h-.07],[r+.1,0],[o-.1,0]])b.quad(q(a,s,low),q(c,s,low),q(c,s,low?h:h-.07),q(a,s,low?h:h-.07),low?0x8d6d4b:0xbdb9ae,low?S.matte:S.concrete)
    b.quad(q(a,0,.02),q(c,0,.02),q(c,r+.1,.02),q(a,r+.1,.02),0x6f6350,S.matte)
  }
}

function stand(b,x,y,z,ox,oz,i){
  const p=(a,h)=>[x+ox*a,y+h,z+oz*a]
  for(const a of [-.38,.38])b.bar(p(a,0),p(a,.82),.025,0x8c9496,S.steel,5)
  b.bar(p(-.39,.82),p(.39,.82),.025,0x8c9496,S.steel,5)
  if(i%3)bicycle(b,(a,h,s)=>[x+ox*a-oz*s,y+h,z+oz*a+ox*s],[0x394f63,0x7a2f2b,0x2f3532,0x58705b][i%4])
}

// A steel frame with a glass roof in bays, and two rows of stands below it.
function shelter(b,[p,q,r,s],at){
  const m=(u,v,y)=>{
    const x=(p[0]*(1-u)+q[0]*u)*(1-v)+(s[0]*(1-u)+r[0]*u)*v,z=(p[1]*(1-u)+q[1]*u)*(1-v)+(s[1]*(1-u)+r[1]*u)*v
    return at([x,z],y)
  }
  const bays=5,steel=0x6d7575,high=2.75
  for(let i=0;i<=bays;i++){
    for(const v of [.04,.96])b.bar(m(i/bays,v,0),m(i/bays,v,high),.06,steel,S.steel,6)
    b.bar(m(i/bays,0,high),m(i/bays,1,high),.07,steel,S.steel,4)
  }
  for(const v of [0,.25,.5,.75,1])b.bar(m(0,v,high+.06),m(1,v,high+.06),.045,steel,S.steel,4)
  b.quad(m(0,0,high+.12),m(1,0,high+.12),m(1,1,high+.12),m(0,1,high+.12),0xa9bcc0,S.glass)
  const l=Math.hypot(s[0]-p[0],s[1]-p[1]),ox=(s[0]-p[0])/l,oz=(s[1]-p[1])/l
  for(const v of [.25,.75])for(let i=0;i<13;i++){
    const [x,y,z]=m((i+.5)/13,v,0)
    stand(b,x,y,z,ox,oz,i+(v>.5?1:0))
  }
}
