import {Group} from 'three'
import {Batch,S,random} from '../../rendering/geometry.js'
import {drawFace,panel,shellFaces,shellTile,slab} from './landmark-shell.js'

// The shopping centre "Ettlinger Tor". Shape from the survey, see
// scripts/build-landmark-shells.mjs; façades from photos on Wikimedia Commons, and
// the glass arcade, the roof of the car park and its light wells from the aerial
// photo DOP20 (LGL Baden-Württemberg, dl-de/by-2-0). Light sandstone with a tall
// colonnade surrounds the centre. The long wing at Kriegsstraße has a skin of
// perforated metal and green glass above shop windows.
const tile=shellTile('ettlingerTor'),street=11.3,X=x=>x-tile[0]*192,Z=z=>z-tile[1]*192
export const ettlingerTorTile=(ix,iz)=>ix===tile[0]&&iz===tile[1]
const sandstone=0xe3d7c2,pier=0xeadfcb,shade=0x31383a,green=0x8fb3aa,metal=[0xb4b8b5,0xbfc2be,0xaaaeb0]
const wells=[[274.3,-281.8],[293.5,-282.4],[312.8,-282.9],[326.5,-292],[301.8,-299.7],[315.6,-308.8],[316.4,-369],[324.3,-356.5]]
export const arcade=[[263.3,-417.3],[335.6,-308.8]],corner=[361.9,-262.7]
const signs=[0xc62f2b,0x2f6fb0,0xd8d9d6,0xc62f2b,0xe0a92b,0x3e8a5a]

function window(b,face,s,w,t0,t1){
  slab(b,face,s-.12,s+w+.12,t0-.12,t1+.12,.07,0x2f3234)
  panel(b,face,s,s+w,t0,t1,.09,0x55666c,S.glass)
  panel(b,face,s,s+w,t0+(t1-t0)*.3,t0+(t1-t0)*.3+.07,.11,0x2f3234)
}
function metalWing(b,face,top,rand){
  const n=Math.round(face.length/1.25),w=face.length/n,y=v=>v-face.base
  panel(b,face,0,face.length,y(0),y(8.6),.05,green,S.glass)
  for(let i=0;i<n;i++){
    const s=i*w
    for(const [low,high] of [[8.6,13.2],[13.25,top]]){
      const slim=rand()<.3,c=slim?w*.45:w
      panel(b,face,s,s+w,y(low),y(high),.1,metal[Math.floor(rand()*3)])
      if(slim)panel(b,face,s+(w-c)/2,s+(w+c)/2,y(low),y(high),.13,0xa9cec4,S.paint)
    }
    if(rand()<.45)panel(b,face,s,s+w,y(rand()<.5?4.7:.1),y(8.4),.07,green,S.paint)
    slab(b,face,s-.03,s+.03,y(0),y(8.6),.14,0x6d7a78,S.steel)
    if(i%5===0)slab(b,face,s-.16,s+.16,y(0),y(8.6),.3,0x8a9190,S.steel)
    if(i%10===4)slab(b,face,s,s+w*3.2,y(4.75),y(5.45),.34,signs[(i/10|0)%signs.length],S.paint)
  }
  for(const t of [4.5,8.45])slab(b,face,0,face.length,y(t),y(t+.16),.2,0x727c7a,S.steel)
  slab(b,face,0,face.length,y(top-.05),y(top+.55),.2,0xb9bbb7,S.steel)
}
// Piers with recessed glass over two storeys, and windows in the stone above.
function colonnade(b,face,top,rand){
  const y=v=>v-face.base,n=Math.max(1,Math.round(face.length/6)),w=face.length/n,tall=8.8
  for(let i=0;i<n;i++){
    const s=i*w
    panel(b,face,s+.5,s+w-.5,y(.05),y(tall),.06,i%3===1?shade:green,i%3===1?S.glass:S.paint)
    for(const k of [1/3,2/3])panel(b,face,s+w*k-.04,s+w*k+.04,y(0),y(tall),.1,0x5f6a69,S.steel)
    panel(b,face,s+.5,s+w-.5,y(3.9),y(4.1),.1,0x5f6a69,S.steel)
    if(i%2)slab(b,face,s+w*.22,s+w*.78,y(4.5),y(5.3),.16,signs[i%signs.length],S.paint)
    // Small gaps between the windows, as on the corner at Kriegsstraße.
    const rows=top>20?[[9.9,12.4],[13.5,16],[17.3,19.8]]:[[10.3,13],[14.2,16.3]]
    for(const [low,high] of rows)for(const k of [.12,.58])if(rand()<.88)window(b,face,s+w*k,rand()<.25?.75:w*.27,y(low),y(high))
  }
  for(let i=0;i<=n;i++){
    const s=Math.min(face.length-.45,Math.max(.45,i*w))
    slab(b,face,s-.45,s+.45,y(0),y(tall),.42,pier,S.concrete)
  }
  slab(b,face,0,face.length,y(tall),y(tall+.8),.42,pier,S.concrete)
}

// Strokes of the sign, on a grid two units wide and four high.
const strokes={E:[[0,0,0,4],[0,0,2,0],[0,2,1.6,2],[0,4,2,4]],T:[[1,0,1,4],[0,4,2,4]],L:[[0,0,0,4],[0,0,2,0]],I:[[1,0,1,4]],
  N:[[0,0,0,4],[2,0,2,4],[0,4,2,0]],G:[[2,3.4,1.4,4],[1.4,4,.4,4],[.4,4,0,3.4],[0,3.4,0,.6],[0,.6,.4,0],[.4,0,2,0],[2,0,2,1.8],[2,1.8,1.1,1.8]],
  R:[[0,0,0,4],[0,4,1.6,4],[1.6,4,2,3.4],[2,3.4,2,2.6],[2,2.6,1.6,2],[1.6,2,0,2],[1,2,2,0]],
  O:[[0,.5,0,3.5],[0,3.5,.5,4],[.5,4,1.5,4],[1.5,4,2,3.5],[2,3.5,2,.5],[2,.5,1.5,0],[1.5,0,.5,0],[.5,0,0,.5]],' ':[]}
function signTower(b){
  const [x,z]=corner,half=1.15,low=9.2,high=26.5,cx=X(x)+.35,cz=Z(z)+.35,ring=[[-1,-1],[1,-1],[1,1],[-1,1]]
  for(const [i,[u,v]] of ring.entries()){
    const [p,q]=ring[(i+1)%4],at=(a,o,y)=>[cx+(u+(p-u)*a)*half+o*(u+p)/2,y,cz+(v+(q-v)*a)*half+o*(v+q)/2]
    b.quad(at(0,0,low),at(1,0,low),at(1,0,high),at(0,0,high),0xa9cfc6,S.paint)
    b.bar(at(0,0,low),at(0,0,high),.06,0x7f9a95,S.steel,5)
    for(let y=low;y<=high+.1;y+=(high-low)/8)b.bar(at(0,.03,y),at(1,.03,y),.035,0x7f9a95,S.steel,4)
    // Read from the bottom to the top, as on the original.
    let t=low+1.1
    for(const letter of 'ETTLINGER TOR'){
      for(const [a,c,d,e] of strokes[letter]){
        const point=(k,h)=>at(.5+(h-2)*.135,.1,t+k*.36)
        // The sides run from right to left as seen from outside, and the top of
        // each letter points to the left.
        b.bar(point(a,c),point(d,e),.065,0xb8322c,S.paint,4)
      }
      t+=1.2
    }
  }
  for(const y of [low,high])b.quad(...ring.map(([u,v])=>[cx+u*half,y,cz+v*half]),0x93b8b0,S.paint)
}

// The pointed glass vault of the arcade, with its arches.
function vault(b,roof){
  const [[x,z],[c,d]]=arcade,length=Math.hypot(c-x,d-z),u=(c-x)/length,v=(d-z)/length,n=44,half=4.9
  const shape=[[-1,0],[-.93,1.9],[-.72,3.6],[-.4,4.9],[0,5.6],[.4,4.9],[.72,3.6],[.93,1.9],[1,0]]
  const at=(s,[o,h],grow=0)=>[X(x+u*s-v*o*(half+grow)),roof+h+grow,Z(z+v*s+u*o*(half+grow))]
  // Light wells on both sides of the vault.
  for(const side of [-1,1]){
    const e=(s,o,y)=>[X(x+u*s-v*o),y,Z(z+v*s+u*o)]
    b.quad(e(0,side*half,roof+.04),e(length,side*half,roof+.04),e(length,side*(half+2.4),roof+.04),e(0,side*(half+2.4),roof+.04),0x35393a,S.matte)
    for(const o of [half+2.4])b.quad(e(0,side*o,roof),e(length,side*o,roof),e(length,side*o,roof+.9),e(0,side*o,roof+.9),0xb9bab6,S.concrete)
  }
  for(let i=0;i<n;i++)for(let k=1;k<shape.length;k++)
    b.quad(at(length*i/n,shape[k-1]),at(length*(i+1)/n,shape[k-1]),at(length*(i+1)/n,shape[k]),at(length*i/n,shape[k]),(i+k)%3?0x9fb9c0:0xb4c9ce,S.glass)
  for(let i=0;i<=n;i+=2)for(let k=1;k<shape.length;k++)b.bar(at(length*i/n,shape[k-1],.06),at(length*i/n,shape[k],.06),.09,0xc9cccb,S.steel,4)
  for(const s of [0,length])b.fan(shape.map(p=>at(s,p)),0x8fa9b0,S.glass)
}

export function buildEttlingerTor(mat){
  const root=new Group(),b=new Batch(),rand=random(2005)
  root.name='Einkaufszentrum Ettlinger Tor'
  root.position.set(tile[0]*192,street,tile[1]*192)
  const faces=shellFaces('ettlingerTor')
  const deck=faces.filter(f=>f.roof).sort((p,q)=>q.ring.length-p.ring.length)[0].high
  for(const face of faces){
    const {roof,out,length,low,high,ring}=face
    if(roof){drawFace(b,face,high<9?0x77805a:0x80604f,S.asphalt);continue}
    drawFace(b,face,sandstone,S.concrete)
    if(low>.1)continue
    if(out[2]>.98&&length>90){metalWing(b,face,deck,rand);continue}
    // A light coping along the edge of the roof.
    if(high>9)slab(b,face,0,length,high-.05-face.base,high+.5-face.base,.1,0xc9c2b4,S.concrete)
    // Towards Kriegsstraße, Ettlinger Straße, Erbprinzenstraße and the lanes.
    const east=ring.every(p=>p[0]>X(343)),quiet=high<9||ring.every(p=>p[0]<X(250)&&p[2]>Z(-312))&&out[0]<-.5
    if(length>9&&!quiet)colonnade(b,face,high,rand)
    else if(length>3&&east&&high>20)for(const [t0,t1] of [[3,6.5],[9.9,12.4],[13.5,16],[17.3,19.8]])
      for(const k of length>6?[.14,.34,.62]:[.35])window(b,face,length*k,k===.34?.7:1.3,t0-face.base,t1-face.base)
  }
  for(const [x,z] of wells){
    const r=3.1,at=(i,k,y)=>[X(x)+[0,k,0,-k][i%4],y,Z(z)+[-k,0,k,0][i%4]]
    b.quad(...[0,1,2,3].map(i=>at(i,r,deck+.05)),0x2b3032,S.matte)
    for(let i=0;i<4;i++){
      b.quad(at(i,r,deck),at(i+1,r,deck),at(i+1,r,deck+.9),at(i,r,deck+.9),0xb9bab6,S.concrete)
      b.quad(at(i,r,deck+.9),at(i+1,r,deck+.9),at(i+1,r+.35,deck+.9),at(i,r+.35,deck+.9),0xc9cac6,S.concrete)
      b.quad(at(i,r+.35,deck),at(i+1,r+.35,deck),at(i+1,r+.35,deck+.9),at(i,r+.35,deck+.9),0xb9bab6,S.concrete)
    }
  }
  // Round light well of the spiral ramp.
  const drum=[X(232),Z(-334)],circle=(r,y)=>Array.from({length:28},(_,i)=>[drum[0]+r*Math.cos(i*Math.PI/14),y,drum[1]+r*Math.sin(i*Math.PI/14)])
  b.fan(circle(7,deck+.05).reverse(),0x2b3032,S.matte)
  for(const r of [7,7.5,14.9,15.4])b.loft([circle(r,deck),circle(r,deck+.9)],0xb9bab6,S.concrete)
  for(const r of [7,14.9])b.loft([circle(r+.5,deck+.9),circle(r,deck+.9)],0xc9cac6,S.concrete)
  vault(b,deck)
  signTower(b)
  b.mesh(mat.main,root)
  return root
}
