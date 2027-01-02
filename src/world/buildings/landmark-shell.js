import data from '../../data/landmark-shells.json' with {type:'json'}
import {S} from '../../rendering/geometry.js'

// Surveyed faces of one building, ready for a façade of its own. Every face has
// axes in its plane: s runs along a wall, t upwards, out points away from it.
export const shellNames=Object.keys(data)
export const shellTile=name=>data[name].tile
export function shellFaces(name){
  const {points,faces}=data[name]
  return faces.map(([roof,ids,triangles])=>{
    const ring=ids.map(i=>[points[3*i]/100,points[3*i+1]/100,points[3*i+2]/100])
    const n=[0,0,0]
    for(const [i,a] of ring.entries()){
      const b=ring[(i+1)%ring.length]
      n[0]+=(a[1]-b[1])*(a[2]+b[2]);n[1]+=(a[2]-b[2])*(a[0]+b[0]);n[2]+=(a[0]-b[0])*(a[1]+b[1])
    }
    const l=Math.hypot(...n),sign=roof&&n[1]<0?-1:1,out=n.map(v=>sign*v/l),flat=Math.hypot(out[0],out[2])
    const along=flat<.02?[1,0,0]:[out[2]/flat,0,-out[0]/flat]
    const up=[out[1]*along[2]-out[2]*along[1],out[2]*along[0]-out[0]*along[2],out[0]*along[1]-out[1]*along[0]]
    const o=ring[0],flip=up[1]<0||flat<.02&&up[2]<0?-1:1
    const dot=(p,v)=>(p[0]-o[0])*v[0]+(p[1]-o[1])*v[1]+(p[2]-o[2])*v[2]
    const upright=up.map(v=>v*flip),plane=ring.map(p=>[dot(p,along),dot(p,upright)])
    const s0=Math.min(...plane.map(p=>p[0])),s1=Math.max(...plane.map(p=>p[0]))
    // Lowest and highest point of the face at one place along it.
    const span=s=>{
      const hits=[]
      for(const [i,a] of plane.entries()){
        const b=plane[(i+1)%plane.length]
        if(a[0]>s!==b[0]>s)hits.push(a[1]+(b[1]-a[1])*(s-a[0])/(b[0]-a[0]))
      }
      return hits.length?[Math.min(...hits),Math.max(...hits)]:null
    }
    const at=(s,t,d=0)=>o.map((v,i)=>v+along[i]*(s0+s)+upright[i]*t+out[i]*d)
    return {roof:!!roof,ring,triangles,out,length:s1-s0,
      low:Math.min(...ring.map(p=>p[1])),high:Math.max(...ring.map(p=>p[1])),
      base:o[1],at,span:s=>span(s0+s)}
  })
}
export function drawFace(b,{ring,triangles,out},color,material){
  const first=b.p.length/3
  for(const p of ring)b.vertex(p,color,material)
  for(let i=0;i<triangles.length;i+=3){
    const [p,q,r]=[0,1,2].map(k=>ring[triangles[i+k]])
    const u=q.map((v,k)=>v-p[k]),w=r.map((v,k)=>v-p[k])
    const facing=(u[1]*w[2]-u[2]*w[1])*out[0]+(u[2]*w[0]-u[0]*w[2])*out[1]+(u[0]*w[1]-u[1]*w[0])*out[2]
    const [a,c,d]=[0,1,2].map(k=>first+triangles[i+k])
    b.idx.push(...facing>0?[a,c,d]:[a,d,c])
  }
}
// A flat panel and a rib in front of a face. y counts in the plane from its base.
export const panel=(b,{at},s0,s1,t0,t1,d,color,material=S.matte)=>
  b.quad(at(s0,t0,d),at(s1,t0,d),at(s1,t1,d),at(s0,t1,d),color,material)
export function slab(b,face,s0,s1,t0,t1,d,color,material=S.matte){
  const {at}=face
  panel(b,face,s0,s1,t0,t1,d,color,material)
  for(const s of [s0,s1])b.quad(at(s,t0,0),at(s,t1,0),at(s,t1,d),at(s,t0,d),color,material)
  for(const t of [t0,t1])b.quad(at(s0,t,0),at(s1,t,0),at(s1,t,d),at(s0,t,d),color,material)
}
