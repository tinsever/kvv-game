import {Group} from 'three'
import {Batch,S} from '../../rendering/geometry.js'

// "K.", the information pavilion of the Kombilösung on the square before the
// theatre (Kränzle+Fischer-Wasels, 2010), today its ticket office. A metal wedge with
// steps on its roof rises to a tower whose head juts out to the north.
// Outline and heights from OSM (ways 43336817, 251512681, 251512683, 251512686,
// 251512691 and 251512693), © OpenStreetMap contributors, ODbL 1.0. The division of
// the façades, the gap below the head and the signs follow photos.
const tile=[2,-2],street=11.3
export const kPunktTile=(ix,iz)=>ix===tile[0]&&iz===tile[1]
// s runs east along the building and v south across it, from the north-west corner.
const corner=[423.4,-209.4],along=[.9976,.069],long=36.2,wide=9.43
const shaft=4.4,gap=3.3,glazed=14.9,floor=3,top=7,chin=9.2,roof=14,rail=1.1
export const kPunktPoint=(s,v)=>[corner[0]+s*along[0]-v*along[1],corner[1]+s*along[1]+v*along[0]]
export const kPunktOutline=[[0,0],[long,0],[long,wide+1.8],[glazed,wide+1.8],[glazed,wide],[0,wide]].map(p=>kPunktPoint(...p))
// Upper edge of the metal skin, which slopes down to the east.
const edge=s=>s<shaft?top:top-(top-floor)*(s-shaft)/(long-shaft)

const metal=0xa3a9ab,seam=0x858b8e,pale=0xc3c8c9,wood=0x5d5148,glass=0x5c7b75,frame=0x3f4a4a,red=0xd8322c
const at=(s,v,y)=>{const [x,z]=kPunktPoint(s,v);return [x-tile[0]*192,y,z-tile[1]*192]}

// A block between two heights that can differ at its western and eastern end.
function block(b,s0,s1,v0,v1,low,high,color,material=S.matte,sides='nsewtb'){
  const [l0,l1]=[low].flat().concat(low).slice(0,2),[h0,h1]=[high].flat().concat(high).slice(0,2)
  const face=(side,...p)=>sides.includes(side)&&b.quad(...p.map(q=>at(...q)),color,material)
  face('n',[s1,v0,l1],[s0,v0,l0],[s0,v0,h0],[s1,v0,h1])
  face('s',[s0,v1,l0],[s1,v1,l1],[s1,v1,h1],[s0,v1,h0])
  face('w',[s0,v0,l0],[s0,v1,l0],[s0,v1,h0],[s0,v0,h0])
  face('e',[s1,v1,l1],[s1,v0,l1],[s1,v0,h1],[s1,v1,h1])
  face('t',[s0,v1,h0],[s1,v1,h1],[s1,v0,h1],[s0,v0,h0])
  face('b',[s0,v0,l0],[s1,v0,l1],[s1,v1,l1],[s0,v1,l0])
}
// Upright seams of the skin along one side: 'n' and 's' run along s, 'w' and 'e' along v.
function seams(b,side,from,to,plane,low,high){
  const n=Math.round((to-from)/.8),d=.03
  for(let i=0;i<=n;i++){
    const p=from+(to-from)*i/n,a=Math.max(from,p-.03),c=Math.min(to,p+.03),y0=low(p)+.03,y1=high(p)-.03
    if(y1-y0<.2)continue
    if(side==='n')block(b,a,c,plane-d,plane,y0,y1,seam,S.matte,'n')
    if(side==='s')block(b,a,c,plane,plane+d,y0,y1,seam,S.matte,'s')
    if(side==='w')block(b,plane-d,plane,a,c,y0,y1,seam,S.matte,'w')
    if(side==='e')block(b,plane,plane+d,a,c,y0,y1,seam,S.matte,'e')
  }
}
// The red "K." on a board. p maps a place on the board to the façade: u to the
// reader's right, y upwards.
function sign(b,p,u,y,size,board){
  const quad=(points,d,color)=>b.quad(...points.map(([a,c])=>p(u+a*size,y+c*size,d)),color,S.paint)
  quad([[0,0],[1,0],[1,1],[0,1]],.06,board)
  quad([[.14,.2],[.29,.2],[.41,.82],[.26,.82]],.09,red)
  quad([[.3,.46],[.46,.5],[.78,.82],[.58,.82]],.1,red)
  quad([[.42,.56],[.5,.2],[.67,.2],[.54,.6]],.1,red)
  const dot=Array.from({length:12},(_,i)=>p(u+(.82+.08*Math.cos(i*Math.PI/6))*size,y+(.28+.08*Math.sin(i*Math.PI/6))*size,.09))
  b.fan(dot,red,S.paint)
}

export function buildKPunkt(mat){
  const root=new Group(),b=new Batch()
  root.name='K-Punkt'
  root.position.set(tile[0]*192,street,tile[1]*192)
  // The glazed ground floor around the western end, and the closed rest of it.
  block(b,.15,glazed,.15,wide-.15,.05,floor,glass,S.paint,'nsw')
  block(b,shaft,long,0,.3,0,floor,metal,S.matte,'nw')
  block(b,glazed,long,wide-.3,wide,0,floor,metal,S.matte,'sw')
  block(b,long-.3,long,0,wide,0,floor,metal,S.matte,'e')
  for(let s=0;s<glazed;s+=2.1)block(b,s,s+.1,wide-.15,wide-.05,.05,floor,frame,S.matte,'swe')
  for(let s=0;s<shaft;s+=1.4)block(b,s,s+.1,.05,.15,.05,floor,frame,S.matte,'nwe')
  for(let v=0;v<wide;v+=1.55)block(b,.05,.15,v,v+.1,.05,floor,frame,S.matte,'wns')
  // The skin above it. Its edges stand above the wooden steps as a railing.
  block(b,0,shaft,0,wide,floor,top-rail,metal,S.matte,'b')
  block(b,shaft,glazed,0,wide,floor,floor+.1,metal,S.matte,'b')
  const wall=(v0,v1)=>{
    block(b,0,shaft,v0,v1,floor,top,metal)
    block(b,shaft,long,v0,v1,floor,[top,floor+.02],metal)
    block(b,shaft,long,v0-.04,v1+.04,[top,floor+.02],[top+.08,floor+.1],pale)
  }
  wall(0,.15)
  wall(wide-.15,wide)
  block(b,0,.15,0,wide,floor,top,metal)
  block(b,0,.15,-.04,gap,top,top+.08,pale)
  block(b,0,shaft,-.04,.19,top,top+.08,pale)
  block(b,.15,shaft,.15,wide-.15,top-rail-.1,top-rail,wood,S.matte,'t')
  const steps=14,deep=(long-.1-shaft)/steps
  for(let i=0;i<steps;i++){
    const s=shaft+i*deep,y=Math.max(.3,edge(s+deep)-rail+.2)
    block(b,s,s+deep,.15,wide-.15,y-.5,y,i%2?wood:0x665a50,S.matte,'te')
  }
  seams(b,'n',0,long,0,s=>s<shaft?floor:0,edge)
  seams(b,'s',0,long,wide,s=>s<glazed?floor:0,edge)
  seams(b,'w',0,wide,0,()=>floor,v=>v<gap?top:roof-rail)
  seams(b,'e',0,wide,long,()=>0,()=>floor)
  // The tower: the shaft to the south and the head over its full width.
  block(b,0,shaft,gap,wide,top-rail,chin,metal,S.matte,'nsew')
  block(b,0,shaft,0,wide,chin,roof-rail,metal,S.matte,'nsewt')
  block(b,0,shaft,0,gap,chin,chin+.1,0x6f7577,S.matte,'b')
  seams(b,'n',0,shaft,0,()=>chin,()=>roof-rail)
  seams(b,'n',0,shaft,gap,()=>top,()=>chin)
  seams(b,'s',0,shaft,wide,()=>top,()=>roof-rail)
  seams(b,'e',0,wide,shaft,v=>v<gap?chin:edge(shaft),()=>roof-rail)
  for(const y of [4.3,5.6,8.2,9.5,10.8,12.1]){
    const v=y>top&&y<chin?gap:0
    block(b,-.02,0,v,wide,y,y+.05,seam,S.matte,'w')
    block(b,0,shaft,wide,wide+.02,y,y+.05,seam,S.matte,'s')
    if(!v)block(b,0,shaft,-.02,0,y,y+.05,seam,S.matte,'n')
    if(y>top)block(b,shaft,shaft+.02,v,wide,y,y+.05,seam,S.matte,'e')
  }
  // The open railing around the upper platform, and the mast on it.
  const deck=roof-rail
  for(const y of [deck,roof-.08]){
    for(const v of [0,wide-.06])block(b,0,shaft,v,v+.06,y,y+.08,pale)
    for(const s of [0,shaft-.06])block(b,s,s+.06,0,wide,y,y+.08,pale)
  }
  for(let i=0;i<=14;i++)for(const v of [0,wide-.04])block(b,i*(shaft-.04)/14,i*(shaft-.04)/14+.04,v,v+.04,deck,roof,metal,S.matte,'nsew')
  for(let i=1;i<30;i++)for(const s of [0,shaft-.04])block(b,s,s+.04,i*wide/30,i*wide/30+.04,deck,roof,metal,S.matte,'nsew')
  b.bar(at(2.4,6.6,deck),at(2.4,6.6,roof+2.6),.05,0x70777a,S.matte,5)
  // The stairs up to the roof along the southern side.
  block(b,glazed,long,wide,wide+1.7,0,[.05,floor],wood,S.matte,'te')
  block(b,glazed,long,wide+1.7,wide+1.8,0,[1,floor+1],metal)
  // Signs on the head towards Ettlinger Tor and on the shaft towards the theatre.
  sign(b,(u,y,d)=>at(-d,u,y),.45,10.1,2.5,0x3b3f41)
  sign(b,(u,y,d)=>at(u,wide+d,y),.6,4.6,3.2,0xdcdcd8)
  b.mesh(mat.main,root)
  return root
}
