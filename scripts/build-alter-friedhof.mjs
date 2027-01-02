// The sandstone walls around the former cemetery "Alter Friedhof":
//   node scripts/build-alter-friedhof.mjs raw-data/alter-friedhof.json
//
// The input is an Overpass response with geometry, see scripts/README.md.
import {readFileSync,writeFileSync} from 'node:fs'
import {local} from './osm-local.mjs'

// Two long walls without a height in OSM. Their height is an estimate.
const tall=new Map([[70581321,2.2],[902646334,2.2]])
// OSM has no wall at Kapellenstraße and at the western lane. There it follows
// the boundary of the park, just inside, and is an estimate: its course, its
// height and the openings, which lie where a mapped path crosses it.
const boundary=[4077789,4077790],western=([x,z])=>x<1222&&z<-325,chapel=[1142.5,-397],estimated=1.9,opening=2.1,inside=.4
// Stone walls are 0.8 m and 3 m high in OSM.
const box=([x,z])=>x>1120&&x<1525&&z>-475&&z<-215

const {elements}=JSON.parse(readFileSync(process.argv[2],'utf8')),walls=[]
const ways=elements.filter(e=>e.type==='way').map(e=>({id:e.id,tags:e.tags||{},points:e.geometry.map(local)}))
const cm=v=>Math.round(v*100),add=(height,points)=>walls.push([cm(height),...points.flat().map(cm)])
for(const {id,tags,points} of ways){
  if(tags.barrier!=='wall'||!points.every(box))continue
  const height=tags.material==='stone'?parseFloat(tags.height):tall.get(id)
  if(height)add(height,points)
}
const paths=ways.filter(w=>w.tags.highway)
const meets=([x,z],[u,v])=>paths.some(({points})=>points.slice(1).some(([c,d],i)=>{
  const [a,b]=points[i],e=(u-x)*(d-b)-(v-z)*(c-a)
  if(Math.abs(e)<1e-9)return false
  const s=((a-x)*(d-b)-(b-z)*(c-a))/e,t=((a-x)*(v-z)-(b-z)*(u-x))/e
  return s>=0&&s<=1&&t>=0&&t<=1
}))
const ring=boundary.map(id=>ways.find(w=>w.id===id)?.points)
if(ring.some(r=>!r))throw Error('The boundary of the park is missing')
const middle=ring.flat().reduce((a,p,i,all)=>[a[0]+p[0]/all.length,a[1]+p[1]/all.length],[0,0])
for(const points of ring)for(let i=1;i<points.length;i++){
  const [a,b]=[points[i-1],points[i]]
  if(!western(a)||!western(b)||a[0]>1219&&b[0]>1219)continue
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]),u=(b[0]-a[0])/length,v=(b[1]-a[1])/length
  // The chapel closes the boundary, and the school has a mapped fence.
  if(length<4||Math.hypot((a[0]+b[0])/2-chapel[0],(a[1]+b[1])/2-chapel[1])<14)continue
  const side=(middle[0]-a[0])*-v+(middle[1]-a[1])*u>0?inside:-inside,step=.25,n=Math.floor(length/step)
  const at=d=>[a[0]+u*d-v*side,a[1]+v*d+u*side],gaps=[]
  for(let k=0;k<n;k++)if(meets([a[0]+u*k*step,a[1]+v*k*step],[a[0]+u*(k+1)*step,a[1]+v*(k+1)*step]))gaps.push((k+.5)*step)
  let from=0
  for(const g of [...gaps,Infinity]){
    const to=Math.min(length,g-opening)
    if(to-from>1)add(estimated,[at(from),at(to)])
    from=Math.max(from,g+opening)
  }
}
writeFileSync('src/data/alter-friedhof.json','{"walls":[\n'+walls.map(w=>JSON.stringify(w)).join(',\n')+'\n]}\n')
for(const w of walls)console.log(w[0]/100,w.slice(1).map(v=>v/100).join(' '))
