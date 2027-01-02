import {Group,ShapeUtils,Vector2} from 'three'
import {Batch,S,random} from '../../rendering/geometry.js'

// The building site of the new Landratsamt Karlsruhe ("KARLA") at Ettlinger Tor.
// Footprint, courtyards, scaffold, cranes, containers and vehicles were read from
// the aerial photo DOP20 of summer 2026 (LGL Baden-Württemberg, dl-de/by-2-0), the
// fence follows OSM way 1098217479 (© OpenStreetMap contributors, ODbL 1.0). The
// low building is 19.4 m high in the plans and had its topping-out ceremony on
// 2026-10-16. The tower will reach 89.5 m. Its state in the winter of 2026/27 is
// not published: eight storeys around a taller core are an estimate, and so are
// the cranes, the progress of the façade and everything else that is movable.
const tile=[1,-1],origin=tile.map(i=>i*192),street=11.3
export const landratsamtTile=(ix,iz)=>ix===tile[0]&&iz===tile[1]
export const footprint=[[149.9,-121.9],[166.6,-121.7],[167,-159.1],[187.8,-158.9],[213.8,-158.6],[296.7,-157.8],[297.2,-207.5],[150.8,-209.1]]
const courts=[
  [[166.9,-191.6],[188.2,-191.3],[188,-176.3],[166.7,-176.6]],
  [[214.2,-191],[237.6,-190.7],[237.3,-175.6],[214,-175.9]],
  [[258.8,-190.3],[279.7,-190],[279.4,-174.9],[258.5,-175.2]]
]
// The future wing in the southwest, two storeys of bare concrete.
const wing=[[158,-121.8],[166.2,-121.7],[166,-85.5],[157.8,-85.6]]
const tower={box:[189.5,213.5,-190.8,-159.3],floors:8,storey:3.85,core:[195,208,-182,-168],coreHeight:45}
export const fence=[[128.7,-164.3],[135.3,-156.6],[134.3,-84.2],[148.3,-83.9],[153.2,-81.1],[171.2,-80.8],[179.2,-82.6],
  [181.2,-85.9],[189.2,-85.1],[190.9,-89.1],[233.9,-120.2],[267.1,-143.2],[267.4,-150.1],[310.5,-148.3],[311.2,-155.7],
  [334.7,-154.9],[335.1,-163.1],[336.7,-170.2],[339.7,-211.6],[209,-212.5],[129.7,-213.8],[129,-184.9]]
const height=19.4,storeys=5,ground=4.6
const beige=0xc9bda6,concrete=0xa9a69f,timber=0xb99668,netting=0xd9dedd,steel=0x8d9598

const edge=(p,q)=>{
  const length=Math.hypot(q[0]-p[0],q[1]-p[1]),u=(q[0]-p[0])/length,v=(q[1]-p[1])/length
  // o points away from the building: all outlines run with the building on their left.
  return {length,at:(s,o,y)=>[p[0]+u*s-v*o-origin[0],y,p[1]+v*s+u*o-origin[1]]}
}
const turned=ring=>ring.reduce((a,[x,z],i)=>{const [u,v]=ring[(i+1)%ring.length];return a+x*v-u*z},0)>0?[...ring].reverse():ring
function flat(b,ring,holes,y,color,material){
  const points=[...ring,...holes.flat()],first=b.p.length/3
  for(const [x,z] of points)b.vertex([x-origin[0],y,z-origin[1]],color,material)
  const vectors=r=>r.map(([x,z])=>new Vector2(x,z))
  for(const [i,j,k] of ShapeUtils.triangulateShape(vectors(ring),holes.map(vectors))){
    const [p,q,r]=[points[i],points[j],points[k]],up=(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0])<0
    b.idx.push(...up?[first+i,first+j,first+k]:[first+i,first+k,first+j])
  }
}
const block=(b,x0,x1,y0,y1,z0,z1,color,material=S.concrete)=>
  b.box((x0+x1)/2-origin[0],(y0+y1)/2,(z0+z1)/2-origin[1],x1-x0,y1-y0,z1-z0,color,material)

// A storey-high grid of pillars and large openings. Some have their windows.
function facade(b,p,q,rand,{glazed=.6,color=beige}={}){
  const {length,at}=edge(p,q),bays=Math.max(2,Math.round(length/2.75)),w=length/bays
  b.quad(at(0,0,0),at(length,0,0),at(length,0,height+.7),at(0,0,height+.7),color,S.concrete)
  for(let j=0;j<storeys;j++){
    const low=j?ground+(j-1)*(height-ground)/(storeys-1):0,top=ground+j*(height-ground)/(storeys-1)
    for(let i=0;i<bays;i++){
      const open=rand()>glazed,a=i*w+.28,c=(i+1)*w-.28,y=low+(j?.55:.2),h=top-.55
      b.quad(at(a,.03,y),at(c,.03,y),at(c,.03,h),at(a,.03,h),open?0x3a3a38:0x5d7076,open?S.matte:S.glass)
      if(!open)b.quad(at((a+c)/2-.04,.05,y),at((a+c)/2+.04,.05,y),at((a+c)/2+.04,.05,h),at((a+c)/2-.04,.05,h),0x8b7350,S.matte)
    }
    // Ledges between the storeys.
    b.quad(at(0,.16,top-.3),at(length,.16,top-.3),at(length,.16,top),at(0,.16,top),color,S.concrete)
    b.quad(at(0,0,top),at(length,0,top),at(length,.16,top),at(0,.16,top),color,S.concrete)
    b.quad(at(0,0,top-.3),at(length,0,top-.3),at(length,.16,top-.3),at(0,.16,top-.3),color,S.concrete)
  }
}

// Scaffold along a wall: poles, decks with toe boards, rails and diagonal braces.
// Nets hang before the bays for which covered() returns true.
function scaffold(b,p,q,covered){
  const {length,at}=edge(p,q),bays=Math.round(length/2.57),w=length/bays,levels=10,lift=2.1,near=.35,far=1.2
  const pole=(a,c,r=.028)=>b.bar(a,c,r,steel,S.steel,3)
  for(let i=0;i<=bays;i++){
    for(const o of [near,far])pole(at(i*w,o,0),at(i*w,o,levels*lift+1))
    for(let j=1;j<=levels;j++)pole(at(i*w,near,j*lift),at(i*w,far,j*lift))
  }
  for(let j=1;j<=levels;j++){
    const y=j*lift
    for(const [o,t] of [[near,far],[far,near]])b.quad(at(0,o,y),at(length,o,y),at(length,t,y),at(0,t,y),0xa88f66,S.matte)
    b.quad(at(0,far,y),at(length,far,y),at(length,far,y+.15),at(0,far,y+.15),0xb39a6c,S.matte)
    for(const h of [.5,1])pole(at(0,far,y+h),at(length,far,y+h),.022)
  }
  for(let i=0;i<bays;i++){
    if(i%5===1)for(let j=0;j<levels;j+=2)pole(at(i*w,far+.04,j*lift),at((i+1)*w,far+.04,(j+2)*lift),.022)
    if(!covered(i,bays))continue
    for(let j=0;j<levels;j+=2){
      const sag=.05*Math.sin(i*2.3+j),tone=(i+j)%3?netting:0xc9d2d2
      b.quad(at(i*w+.03,far+.09,j*lift+.1),at((i+1)*w-.03,far+.09+sag,j*lift+.1),at((i+1)*w-.03,far+.09,(j+2)*lift),at(i*w+.03,far+.09+sag,(j+2)*lift),tone,S.matte)
    }
  }
}

function lowBuilding(b,rand){
  const ring=turned(footprint)
  for(const [i,p] of ring.entries())facade(b,p,ring[(i+1)%ring.length],rand,{glazed:.55})
  for(const court of courts){
    const inner=[...turned(court)].reverse()
    for(const [i,p] of inner.entries())facade(b,p,inner[(i+1)%4],rand,{glazed:.35,color:concrete})
  }
  flat(b,footprint,courts,height,0x77777a,S.asphalt)
  const parapets=[footprint,...courts]
  for(const line of parapets)for(const [i,p] of line.entries()){
    const {length,at}=edge(p,line[(i+1)%line.length])
    for(const o of [-.25,.25])b.quad(at(0,o,height),at(length,o,height),at(length,o,height+.7),at(0,o,height+.7),concrete,S.concrete)
    b.quad(at(0,-.25,height+.7),at(length,-.25,height+.7),at(length,.25,height+.7),at(0,.25,height+.7),0xbab7b0,S.concrete)
  }
  // Insulation, ventilation units and stacks of material on the roof.
  flat(b,[[262,-172.5],[294.8,-172.3],[295,-159.6],[262.2,-160]],[],height+.05,0xa9bcc4,S.matte)
  for(const [x,z,w,h,d,color] of [[159,-187,4.5,1.3,3.5,0xe3e3df],[291,-187,4,1.4,3.5,0xe3e3df],[171,-200,2,1.1,2,0xa7adad],[214,-204,4,1,2,0xb7bcbc],
    [275,-202,3,1.6,2,0x9aa3a4],[248,-198,2.4,.8,1.6,0xc6a468],[161,-168,6,.7,2,0xc6a468],[289,-200,2,.9,2,0x8c3d33]])
    block(b,x-w/2,x+w/2,height,height+h,z-d/2,z+d/2,color,S.matte)
  // North side towards Kriegsstraße, then west and east, as in the photo.
  const [sw,,,,,se,ne,nw]=footprint
  scaffold(b,ne,nw,i=>i%19>6)
  scaffold(b,nw,sw,i=>i%13>2)
  scaffold(b,se,ne,i=>i>3)
}

function shellTower(b){
  const {box:[x0,x1,z0,z1],floors,storey,core:[a,c,d,e],coreHeight}=tower
  for(let j=5;j<=floors;j++){
    const y=height+(j-5)*storey,last=j===floors
    if(j>5)block(b,x0,x1,y-.32,y,z0,z1,concrete)
    if(j>5)flat(b,[[x0,z0],[x1,z0],[x1,z1],[x0,z1]].reverse(),[],y-.34,timber,S.matte)
    if(last)continue
    // Timber columns around the edge and bracing walls at the corners.
    for(let i=0;i<=7;i++)for(const z of [z0+.5,z1-.5]){
      const x=x0+.5+(x1-x0-1)*i/7;block(b,x-.2,x+.2,y,y+storey-.3,z-.2,z+.2,timber,S.matte)
    }
    for(let i=1;i<9;i++)for(const x of [x0+.5,x1-.5]){
      const z=z0+.5+(z1-z0-1)*i/9;block(b,x-.2,x+.2,y,y+storey-.3,z-.2,z+.2,timber,S.matte)
    }
  }
  const top=height+(floors-5)*storey
  // Edge protection and stacks on the last finished floor.
  const edgeRing=turned([[x0,z0],[x1,z0],[x1,z1],[x0,z1]])
  for(const [i,p] of edgeRing.entries()){
    const {length,at}=edge(p,edgeRing[(i+1)%4])
    for(let s=0;s<=length;s+=2.4)b.bar(at(s,0,top-3.6),at(s,0,top+1.3),.04,0xc8402f,S.steel,4)
    b.quad(at(0,.05,top-.1),at(length,.05,top-.1),at(length,.05,top+1.15),at(0,.05,top+1.15),0xd06a2c,S.matte)
  }
  block(b,a,c,0,coreHeight,d,e,0xa3a099)
  for(let y=height+4;y<coreHeight-4;y+=3.85){
    block(b,a-.03,c+.03,y-.05,y+.02,d-.03,e+.03,0x86837d)
    block(b,a+4.8,a+6.1,y+.1,y+2.3,d-.04,e+.04,0x3b3a37,S.matte)
  }
  // The climbing formwork around the head of the core.
  const f=coreHeight
  block(b,a-.35,c+.35,f-4,f+.5,d-.35,e+.35,0xd7a52a,S.matte)
  for(const y of [f-4.1,f+.5]){
    block(b,a-2,c+2,y-.12,y,d-2,e+2,0xa88f66,S.matte)
    for(const [p,q] of [[[a-2,d-2],[c+2,d-2]],[[c+2,d-2],[c+2,e+2]],[[c+2,e+2],[a-2,e+2]],[[a-2,e+2],[a-2,d-2]]]){
      const {length,at}=edge(p,q)
      for(const h of [.55,1.1])b.bar(at(0,0,y+h),at(length,0,y+h),.035,0xc8402f,S.steel,4)
      for(let s=0;s<=length;s+=2)b.bar(at(s,0,y),at(s,0,y+1.1),.035,0xc8402f,S.steel,4)
    }
  }
}

// A slewing tower crane. angle is the direction of the jib on the map.
function crane(b,x,z,h,reach,angle,color){
  const c=Math.cos(angle),s=Math.sin(angle),X=x-origin[0],Z=z-origin[1],r=.95
  const beam=(p,q,t=.07)=>b.bar(p,q,t,color,S.steel,4)
  block(b,x-3.2,x+3.2,0,1.1,z-3.2,z+3.2,0x9d9b94)
  const corner=(k,y)=>[X+r*[1,-1,-1,1][k%4],y,Z+r*[1,1,-1,-1][k%4]]
  for(let k=0;k<4;k++)beam(corner(k,0),corner(k,h),.1)
  for(let y=0,i=0;y<h-.1;y+=2.5,i++)for(let k=0;k<4;k++){
    const t=Math.min(h,y+2.5)
    beam(corner(k,t),corner(k+1,t),.05);beam(corner(k+(i%2),y),corner(k+1-(i%2),t),.05)
  }
  const at=(u,y,w=0)=>[X+u*c-w*s,h+y,Z+u*s+w*c],head=at(0,8)
  b.bar(at(0,0),at(0,1.6),1.5,0x6b6f70,S.steel,10)
  beam(at(0,1.6),head,.22)
  const jib=(to,step)=>{
    const d=Math.sign(to),n=Math.round(Math.abs(to)/step)
    for(const w of [-.7,.7])beam(at(0,1.7,w),at(to,1.7,w))
    beam(at(0,2.9),at(to,2.9),.08)
    for(let i=0;i<n;i++)for(const w of [-.7,.7])
      beam(at(d*i*step,1.7,w),at(d*(i+.5)*step,2.9),.045),beam(at(d*(i+.5)*step,2.9),at(d*(i+1)*step,1.7,w),.045)
  }
  jib(reach,2.4);jib(-14,2.4)
  for(const u of [reach*.38,reach*.78,-13])b.bar(head,at(u,2.9),.035,0x55595a,S.steel,3)
  // Cab, counterweight, trolley with its rope, and hook.
  const cabin=(u,w,y,l,m,n,tone)=>{
    const q=(i,j,k)=>at(u+l*i,y+m*j,w+n*k)
    for(const [e,f,g,o] of [[[-1,-1],[1,-1],[1,1],[-1,1]]])for(const side of [-1,1]){
      b.quad(q(...e,side),q(...f,side),q(...g,side),q(...o,side),tone,S.paint)
      b.quad(q(side,-1,-1),q(side,-1,1),q(side,1,1),q(side,1,-1),tone,S.paint)
      b.quad(q(-1,side,-1),q(1,side,-1),q(1,side,1),q(-1,side,1),tone,S.paint)
    }
  }
  cabin(1.3,1.9,.9,.9,1.05,.75,0xe8e6df);cabin(1.9,1.9,1.1,.33,.6,.77,0x35464d)
  cabin(-12.5,0,.7,1.2,1.3,1,0x8f8d87)
  const out=reach*.62;cabin(out,0,1.5,.8,.15,.8,0x3c4041)
  for(const w of [-.25,.25])b.bar(at(out,1.4,w),at(out,-h*.34,w*.4),.02,0x26292a,S.steel,3)
  cabin(out,0,-h*.34-.4,.25,.45,.2,0xd7a52a)
}

// Offices in stacked containers; the long side runs along x.
function containers(b,x0,x1,z0,z1,levels,color){
  const n=Math.max(1,Math.round((x1-x0)/6))
  for(let j=0;j<levels;j++)for(let i=0;i<n;i++){
    const a=x0+(x1-x0)*i/n+.05,c=x0+(x1-x0)*(i+1)/n-.05,y=.15+j*2.75
    block(b,a,c,y,y+2.65,z0,z1,color,S.paint)
    for(const [z,d] of [[z0,-.03],[z1,.03]])for(const t of [.2,.6]){
      const w=(c-a)*.2,s=a+(c-a)*t
      block(b,s,s+w,y+1,y+2.1,Math.min(z,z+d),Math.max(z,z+d),0x4d5f66,S.glass)
    }
  }
}

function excavator(b,x,z,angle,color){
  const c=Math.cos(angle),s=Math.sin(angle),at=(u,y,w)=>[x+u*c-w*s-origin[0],y,z+u*s+w*c-origin[1]]
  const part=(u0,u1,y0,y1,w0,w1,tone,m=S.paint)=>{
    const q=(i,j,k)=>at(i?u1:u0,j?y1:y0,k?w1:w0)
    for(const k of [0,1]){
      b.quad(q(0,0,k),q(1,0,k),q(1,1,k),q(0,1,k),tone,m);b.quad(q(k,0,0),q(k,0,1),q(k,1,1),q(k,1,0),tone,m);b.quad(q(0,k,0),q(1,k,0),q(1,k,1),q(0,k,1),tone,m)
    }
  }
  for(const w of [-1.3,.8])part(-1.9,1.9,0,.85,w,w+.5,0x2d2e2e,S.rubber)
  part(-1.9,1.3,1,2,-1.2,1.2,color);part(.1,1.4,2,2.95,-1.15,-.05,0x3c474b,S.glass);part(-2.2,-1.5,1,2.1,-1.1,1.1,0x3a3b3b)
  b.bar(at(1.2,1.7,.4),at(3.6,4.2,.4),.24,color,S.paint,4,.18);b.bar(at(3.6,4.2,.4),at(5.3,1.6,.4),.18,color,S.paint,4,.13)
  part(4.9,5.6,.7,1.6,-.15,.95,0x4a4b4a,S.steel)
}

function yard(b,rand){
  const X=x=>x-origin[0],Z=z=>z-origin[1]
  // Boards, reinforcement, formwork and pallets along the haul road.
  const kinds=[[4.5,.9,1.3,0xbd9a62],[6,.5,1,0x8a5b43],[2.4,1.3,1.3,0xd8b23a],[3,1,2,0xd9dcda],[2.5,1.2,1.2,0xa83c30],[5,.6,1.6,0xc6a468],[2.4,1.1,1,0x6d8fa3]]
  const spots=[...Array.from({length:22},(_,i)=>[203+i*3,-103-i*2.05]),...Array.from({length:12},(_,i)=>[171.5+(i%3)*4.6,-117+Math.floor(i/3)*7]),
    ...Array.from({length:14},(_,i)=>[138.5+(i%2)*6.5,-178+Math.floor(i/2)*8.5]),...Array.from({length:7},(_,i)=>[303+i*4.5,-197+(i%2)*3.5])]
  for(const [x,z] of spots){
    const [w,h,d,color]=kinds[Math.floor(rand()*kinds.length)],n=1+Math.floor(rand()*2.5),u=x+rand()*1.2,v=z+rand()
    if(u+w/2>149&&u-w/2<167&&v-d/2<-121||u+w/2>297&&v>-158&&v<-150)continue
    for(let j=0;j<n;j++)block(b,u-w/2,u+w/2,.12+j*(h+.08),.12+j*(h+.08)+h,v-d/2,v+d/2,color,S.matte)
  }
  // Excavated soil beside the new foundations.
  for(const [x,z,r,h] of [[222,-153,5.5,2.1],[207,-152.5,7,1.5]]){
    const ring=(f,y)=>Array.from({length:12},(_,i)=>[X(x)+Math.cos(i*Math.PI/6)*r*f*(1+.12*Math.sin(i*2.6)),y,Z(z)+Math.sin(i*Math.PI/6)*r*f*.6])
    b.loft([ring(1,0),ring(.62,h*.7),ring(.18,h)],0x9a7d57,S.asphalt);b.fan(ring(.18,h),0x9a7d57,S.asphalt)
  }
  excavator(b,214,-146,.4,0xe0a92b);excavator(b,186,-130,2.6,0xc8402f);excavator(b,178,-145,-.5,0xe0a92b)
  containers(b,303.5,325.5,-187.2,-180.5,2,0xd5dad9);containers(b,303.5,320.5,-172.3,-165.5,3,0xd5dad9)
  containers(b,321.5,333.5,-168.3,-161.8,2,0xb7c4c9);containers(b,134.5,141.8,-201.3,-193.8,2,0xd5dad9);containers(b,133.8,140.8,-184.3,-178.8,2,0xb7c4c9)
  containers(b,169.5,177.5,-86.6,-83.4,1,0x6d8fa3)
  // Site fence of steel panels, closed towards the streets.
  for(const [i,p] of fence.entries()){
    const {length,at}=edge(p,fence[(i+1)%fence.length]),n=Math.ceil(length/2.5)
    for(let k=0;k<n;k++){
      const a=length*k/n,c=length*(k+1)/n,gate=i===6||i===7
      if(gate)continue
      for(const o of [0,.05])b.quad(at(a,o,.05),at(c,o,.05),at(c,o,2.05),at(a,o,2.05),(k+i)%9===4?0x37637d:0xe2e4e1,S.paint)
      b.bar(at(a,.02,0),at(a,.02,2.15),.04,steel,S.steel,4)
    }
  }
}

export function buildLandratsamt(mat){
  const root=new Group(),b=new Batch(),rand=random(2026)
  root.name='Landratsamt Karlsruhe · Baustelle'
  root.position.set(origin[0],street,origin[1])
  lowBuilding(b,rand)
  shellTower(b)
  const shell=turned(wing)
  for(const [i,p] of shell.entries()){
    const {length,at}=edge(p,shell[(i+1)%4])
    for(let j=0;j<2;j++){
      b.quad(at(0,0,j*3.9+3.5),at(length,0,j*3.9+3.5),at(length,0,j*3.9+3.9),at(0,0,j*3.9+3.9),concrete,S.concrete)
      for(let s=.3;s<=length;s+=(length-.6)/Math.round(length/5))b.bar(at(s,-.3,j*3.9),at(s,-.3,j*3.9+3.5),.22,concrete,S.concrete,4)
    }
  }
  for(const y of [3.9,7.8]){flat(b,wing,[],y,0x9a978f,S.concrete);flat(b,[...wing].reverse(),[],y-.4,0x8a8780,S.concrete)}
  crane(b,202,-133,82,52,-2.2,0xd7a52a)
  crane(b,143.5,-168,57,46,2.5,0xd7a52a)
  yard(b,rand)
  b.mesh(mat.main,root)
  return root
}
