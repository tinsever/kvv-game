import {G,P,X,S,L,M} from './streets/surfaces.js'
import waldstadt from './waldstadt-line.js'
import haidUndNeuStrasse from './streets/haid-und-neu-strasse.js'
import hirtenwegLoop from './streets/hirtenweg-loop.js'
import kapellenstrasse from './streets/kapellenstrasse.js'
import durlacherTor from './streets/durlacher-tor.js'
import kriegsstrasse from './streets/kriegsstrasse.js'
import europaplatz from './streets/europaplatz.js'
import kaiserplatz from './streets/kaiserplatz.js'

// The surface around the rails where OSM does not have it, one table for each
// street. Streets with a surface in OSM are in street-rails.js.
const tables=[...waldstadt,...haidUndNeuStrasse,...hirtenwegLoop,
  ...kapellenstrasse,...durlacherTor,...kriegsstrasse,...europaplatz,...kaiserplatz]
const spans=tables.flatMap(({path,reach})=>path.slice(1).flatMap(([u,v],i)=>{
  const [x,z,surface]=path[i],len=Math.hypot(u-x,v-z)
  return surface?[{x,z,dx:(u-x)/len,dz:(v-z)/len,len,surface,reach}]:[]
}))
const margin=4.2
const boxes=tables.map(({path})=>[0,1].flatMap(i=>{
  const all=path.map(p=>p[i])
  return [Math.min(...all)-margin,Math.max(...all)+margin]
}))
// The middle line of the track level with the road, for street-rails.js.
export const levelSpans=spans.filter(s=>s.surface===L||s.surface===M).map(s=>({...s,lawn:s.surface===M}))
const onLine=(x,z)=>boxes.some(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d)

// The surface flags at a point on one of the two tracks.
export function trackSurfaceAt(x,z,flags){
  if(!onLine(x,z)||flags&&!(flags&1))return flags
  let best=Infinity,surface=0
  for(const s of spans){
    const u=x-s.x,v=z-s.z,t=u*s.dx+v*s.dz
    // Crossings end square to the track, lawn may bridge the joint of a bend.
    const over=s.surface===X||s.surface===P?0:.2
    if(t<-over||t>s.len+over)continue
    const d=Math.abs(u*s.dz-v*s.dx)
    if(d<s.reach&&d<best){best=d;surface=s.surface}
  }
  if(surface===X)return flags&~P
  if(surface===P)return flags&~G|P
  if(surface===S||surface===L)return flags&P?flags:flags&~G|S
  if(surface===M)return flags&P?flags&~(16|G):flags&~16|G
  return surface&&!(flags&(P|16))?flags|G:flags
}
// Where a straight span of track changes its surface, as fractions of its
// length, or undefined away from these streets.
export function trackSurfaceCuts(p,q,flags){
  if(!onLine(p.x,p.z)&&!onLine(q.x,q.z)||flags&&!(flags&1))return
  const at=t=>trackSurfaceAt(p.x+t*(q.x-p.x),p.z+t*(q.z-p.z),flags)
  const cuts=[0,1],n=Math.ceil(Math.hypot(q.x-p.x,q.z-p.z))
  for(let i=1;i<=n;i++){
    let a=(i-1)/n,b=i/n
    const from=at(a)
    if(from===at(b))continue
    for(let j=0;j<7;j++){const t=(a+b)/2;if(at(t)===from)a=t;else b=t}
    cuts.push((a+b)/2)
  }
  return cuts.sort((a,b)=>a-b)
}
