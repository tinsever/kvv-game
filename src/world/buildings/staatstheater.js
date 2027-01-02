import {Group} from 'three'
import {Batch,S} from '../../rendering/geometry.js'
import {drawFace,panel,shellFaces,shellTile,slab} from './landmark-shell.js'

// Badisches Staatstheater (Helmut Bätzner, 1975) as it looked before the building
// work began. Shape from the survey, see scripts/build-landmark-shells.mjs; materials
// and the division of the façades from photos on Wikimedia Commons: ribbed light
// cladding on the stage tower and along all roof edges, dark glazing between slim
// white columns below it, and a white concrete parapet above a dark base.
const tile=shellTile('staatstheater'),street=11.3
export const staatstheaterTile=(ix,iz)=>ix===tile[0]&&iz===tile[1]
const ribbed=0xb9b4a7,rib=0xd3cec1,white=0xe0ddd4,glass=0x36444a,base=0x8a847b,gravel=0x857b6f

// Upright ribs between two heights. On a roof they follow its slope.
function ribs(b,face,from,top,pitch=.62){
  const n=Math.max(1,Math.round(face.length/pitch)),w=face.length/n
  for(let i=0;i<n;i++){
    const s=(i+.5)*w,range=face.span(s)
    if(!range)continue
    const [low,high]=[Math.max(range[0],from-face.base),Math.min(range[1],top-face.base)]
    if(high-low<.3)continue
    const c=s-w*.24,e=s+w*.24,{at}=face
    panel(b,face,c,e,low,high,.16,rib)
    for(const k of [c,e])b.quad(at(k,low,0),at(k,high,0),at(k,high,.16),at(k,low,.16),0x8d887c,S.matte)
  }
}

// Glazing with white columns in front of it.
function glazing(b,face,from,top,step=3.1){
  const n=Math.max(1,Math.round(face.length/step)),w=face.length/n,t0=from-face.base,t1=top-face.base
  panel(b,face,.05,face.length-.05,t0,t1,.04,glass,S.glass)
  for(let i=0;i<=n;i++){
    const s=Math.min(face.length-.2,Math.max(.2,i*w))
    slab(b,face,s-.16,s+.16,t0,t1,.34,white,S.concrete)
    if(i<n)for(const k of [1/3,2/3])panel(b,face,s+w*k-.03,s+w*k+.03,t0,t1,.07,0x23292b)
  }
}

export function buildStaatstheater(mat){
  const root=new Group(),b=new Batch()
  root.name='Badisches Staatstheater'
  root.position.set(tile[0]*192,street,tile[1]*192)
  for(const face of shellFaces('staatstheater')){
    const {roof,out,length,low,high}=face
    if(roof){
      const steep=out[1]<.97
      drawFace(b,face,steep?ribbed:gravel,steep?S.matte:S.asphalt)
      if(steep)ribs(b,face,-Infinity,Infinity,.9)
      continue
    }
    const grounded=low<.1,panelled=low>7||high>19&&high!==21.8
    drawFace(b,face,panelled?ribbed:grounded&&high<9?white:ribbed,S.matte)
    if(length<1.2)continue
    if(low>7){ribs(b,face,low,high);continue}
    const bottom=low
    if(high>19.5&&high!==21.8){
      // The stage house: cladding nearly down to the ground.
      panel(b,face,0,length,bottom-face.base,bottom+4.6-face.base,.05,base,S.concrete)
      ribs(b,face,bottom+4.6,high)
    }else if(high<9){
      // Terraces above the entrances and workshops.
      panel(b,face,0,length,-face.base,.6-face.base,.05,base,S.concrete)
      glazing(b,face,.6,high-2,4)
      slab(b,face,0,length,high-2-face.base,high+.9-face.base,.55,white,S.concrete)
    }else{
      const edge=high-5.2
      panel(b,face,0,length,-face.base,3.6-face.base,.05,base,S.concrete)
      if(length>7)for(let s=2;s<length-3;s+=6)panel(b,face,s,s+2.6,.1-face.base,2.7-face.base,.08,glass,S.glass)
      slab(b,face,0,length,3.6-face.base,5.5-face.base,.9,white,S.concrete)
      glazing(b,face,5.5,edge)
      slab(b,face,0,length,edge-face.base,high-face.base,.3,ribbed)
      const front={...face,at:(s,t,d=0)=>face.at(s,t,d+.3)}
      ribs(b,front,edge,high)
    }
  }
  // Dark louvres high on the side wall of the stage tower.
  const tower=shellFaces('staatstheater').filter(f=>!f.roof&&f.high>35&&f.out[2]>.5).sort((p,q)=>q.length-p.length)[0]
  const s=[.3,.7].map(k=>k*tower.length).sort((p,q)=>(tower.span(q)?.[1]??0)-(tower.span(p)?.[1]??0))[0]
  const top=tower.span(s)[1]
  slab(b,tower,s-1.6,s+1.6,top-5.6,top-2.2,.22,0x3a3c3b)
  for(let t=top-5.3;t<top-2.3;t+=.45)panel(b,tower,s-1.45,s+1.45,t,t+.16,.25,0x6a6c69)
  // The slim clerestories on the flat roof of the tower.
  for(const [x,z] of [[599,-160.5],[604.5,-155]]){
    const X=x-tile[0]*192,Z=z-tile[1]*192,c=.67,d=-.74,q=(u,v,y)=>[X+u*c-v*d,y,Z+u*d+v*c]
    b.quad(q(-3.7,-1.9,36.1),q(3.7,-1.9,36.1),q(3.7,1.9,36.1),q(-3.7,1.9,36.1),0xd9d8d2,S.matte)
    for(const [p,r] of [[[-3.7,-1.9],[3.7,-1.9]],[[3.7,-1.9],[3.7,1.9]],[[3.7,1.9],[-3.7,1.9]],[[-3.7,1.9],[-3.7,-1.9]]])
      b.quad(q(...p,35.3),q(...r,35.3),q(...r,36.1),q(...p,36.1),0xb9b7af,S.matte)
  }
  b.mesh(mat.main,root)
  return root
}
