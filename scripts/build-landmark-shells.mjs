// The survey shells of two landmarks that the game draws with their own façades:
//   node scripts/build-landmark-shells.mjs
//
// Reads src/data/city-data.json (LoD2 of LGL Baden-Württemberg, see
// scripts/README.md), so walls and roofs keep the surveyed shape.
import {readFileSync,writeFileSync} from 'node:fs'
import {inflateBytes} from '../src/shared/packed-data.js'

export const shells={staatstheater:[3,-1,5,78],ettlingerTor:[1,-2,5,130]}
const {tiles}=JSON.parse(readFileSync('src/data/city-data.json','utf8')),result={}
for(const [name,[ix,iz,style,seed]] of Object.entries(shells)){
  const bytes=inflateBytes(tiles[ix+','+iz]),view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
  let at=12
  const read=()=>{let n=bytes[at++],value=n&127,shift=7;while(n&128){n=bytes[at++];value|=(n&127)<<shift;shift+=7}return value}
  for(let b=view.getUint32(0,true);b>0;b--){
    const found=bytes[at++]===style,flags=bytes[at++],own=found&&bytes[at+1]===seed
    at+=2+(flags&64?3:0)+(flags&128?3:0)
    const points=read(),faces=read(),base=at,heights=base+4*points
    at=heights+2*points
    // Centimetres relative to the tile, heights above the ground of the building.
    const P=Array.from({length:points},(_,i)=>[9600+2*view.getInt16(base+4*i,true),2*view.getInt16(heights+2*i,true),9600+2*view.getInt16(base+4*i+2,true)])
    const list=[]
    for(let f=0;f<faces;f++){
      const tag=read(),n=3+(tag>>4)
      if(tag&4)at++
      const ids=Array.from({length:n},read),triangles=[]
      if(tag&2)for(let i=read();i>0;i--)triangles.push(read())
      else for(let i=2;i<n;i++)triangles.push(0,i-1,i)
      list.push({roof:tag&1,ids,triangles})
    }
    if(own)result[name]={tile:[ix,iz],points:P.flat(),faces:list.map(({roof,ids,triangles})=>[roof,ids,triangles])}
  }
}
if(Object.keys(result).length!==Object.keys(shells).length)throw Error('A building is missing')
writeFileSync('src/data/landmark-shells.json','{\n'+Object.entries(result).map(([k,v])=>'"'+k+'":'+JSON.stringify(v)).join(',\n')+'\n}\n')
for(const [k,v] of Object.entries(result))console.log(k,v.points.length/3,'points',v.faces.length,'faces')
