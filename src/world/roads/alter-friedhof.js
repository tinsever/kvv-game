import site from '../../data/alter-friedhof.json' with {type:'json'}
import {S,random} from '../../rendering/geometry.js'

// The old sandstone walls around the former cemetery "Alter Friedhof" between
// Kapellenstraße and the Jewish cemetery. © OpenStreetMap contributors, ODbL 1.0,
// see scripts/build-alter-friedhof.mjs. The stones and piers are estimates.
const size=192,half=.2,WALL=42
const stones=[0x9a6655,0x8d5b4b,0xa87463,0x93695a,0xa0705a,0x845446,0xad8069]
export const walls=site.walls.map(([height,...path])=>{
  const points=[]
  for(let i=0;i<path.length;i+=2)points.push([path[i]/100,path[i+1]/100])
  return {height:height/100,points}
})
const beside=(x,z)=>walls.some(({points})=>points.slice(1).some(([c,d],i)=>{
  const [a,b]=points[i],u=c-a,v=d-b,l=Math.hypot(u,v),s=((x-a)*u+(z-b)*v)/l
  return s>-.5&&s<l+.5&&Math.abs((x-a)*v-(z-b)*u)/l<.5
}))

// The road import draws some of these walls as thin concrete.
export const isCemeteryWall=({ix,iz},kind,points)=>kind===WALL&&points.every(p=>beside(p.x+ix*size,p.y+iz*size))

export function cemeteryWalls({b,ix,iz,drop}){
  const ground=(x,z)=>-(drop?.(x,z)||0),mine=(x,z)=>Math.floor(x/size)===ix&&Math.floor(z/size)===iz
  for(const {height,points} of walls){
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[c,d]=points[i],length=Math.hypot(c-x,d-z),u=(c-x)/length,v=(d-z)/length
      const n=Math.max(1,Math.round(length/2.4)),courses=Math.max(2,Math.round(height/.42)),cap=.11
      for(let k=0;k<n;k++){
        const from=length*k/n,to=length*(k+1)/n,mid=(from+to)/2
        if(!mine(x+u*mid,z+v*mid))continue
        const rand=random(Math.round((x+u*mid)*10)*4099+Math.round((z+v*mid)*10))
        const at=(s,o,y)=>{
          const a=x+u*s-v*o,w=z+v*s+u*o
          return [a-ix*size,ground(a-ix*size,w-iz*size)+y,w-iz*size]
        }
        for(let j=0;j<courses;j++){
          // Blocks of uneven length, with staggered joints.
          const low=j?height*j/courses:-.3,high=height*(j+1)/courses
          const cuts=[from,from+(to-from)*((j%2?.2:.34)+rand()*.12),from+(to-from)*((j%2?.58:.72)+rand()*.12),to]
          for(let m=1;m<cuts.length;m++)for(const side of [-half,half])
            b.quad(at(cuts[m-1],side,low),at(cuts[m],side,low),at(cuts[m],side,high),at(cuts[m-1],side,high),
              stones[Math.floor(rand()*stones.length)],S.matte)
        }
        // Slabs on top, a little wider than the wall.
        const rim=half+.07,top=height+cap,tone=k%2?0x8b6658:0x957063
        b.quad(at(from,-rim,top),at(to,-rim,top),at(to,rim,top),at(from,rim,top),tone,S.matte)
        for(const side of [-rim,rim]){
          b.quad(at(from,side,height),at(to,side,height),at(to,side,top),at(from,side,top),tone,S.matte)
          b.quad(at(from,0,height),at(to,0,height),at(to,side,height),at(from,side,height),0x6f4c40,S.matte)
        }
      }
    }
    // Piers at both ends and at the corners.
    for(const [i,[x,z]] of points.entries()){
      if(!mine(x,z))continue
      const [a,c]=[points[Math.max(0,i-1)],points[Math.min(points.length-1,i+1)]]
      const length=Math.hypot(c[0]-a[0],c[1]-a[1]),u=(c[0]-a[0])/length,v=(c[1]-a[1])/length
      const y=ground(x-ix*size,z-iz*size),end=height>1.5&&(!i||i===points.length-1)
      const h=height+(end?.24:.12),w=end?.31:half+.05,color=stones[i%stones.length]
      const block=(r,low,high,tone)=>{
        const q=(s,o,top)=>[x-ix*size+(u*s-v*o)*r,y+(top?high:low),z-iz*size+(v*s+u*o)*r]
        for(const [s,o] of [[1,0],[0,1],[-1,0],[0,-1]]){
          const p=(k,top)=>q(s-o*k,o+s*k,top)
          b.quad(p(-1),p(1),p(1,1),p(-1,1),tone,S.matte)
        }
        b.quad(q(-1,-1,1),q(1,-1,1),q(1,1,1),q(-1,1,1),tone,S.matte)
      }
      block(w,-.3,h,color)
      if(end)block(w+.08,h,h+.12,0x957063)
    }
  }
}
