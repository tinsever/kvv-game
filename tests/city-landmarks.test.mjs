import {test} from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial} from 'three'
import square from '../src/data/bernhardusplatz.json' with {type:'json'}
import line from '../src/data/waldstadt-line.json' with {type:'json'}
import {getRailGraph} from '../src/network/sidetracks-graph.js'
import {surfaceAt} from '../src/network/city-street-rails.js'
import {buildEttlingerTor,ettlingerTorTile} from '../src/world/buildings/ettlinger-tor.js'
import {buildKPunkt,kPunktOutline,kPunktTile} from '../src/world/buildings/k-punkt.js'
import {buildLandratsamt,fence,footprint,landratsamtTile} from '../src/world/buildings/landratsamt.js'
import {shellFaces,shellNames,shellTile} from '../src/world/buildings/landmark-shell.js'
import {buildStaatstheater,staatstheaterTile} from '../src/world/buildings/staatstheater.js'
import {walls} from '../src/world/roads/alter-friedhof.js'
import {platformHeight,replacedTree} from '../src/world/roads/bernhardusplatz.js'
import {reliefDrop} from '../src/world/terrain/relief.js'
import {bernhardusBus,waitingBuses,waldstadtBus} from '../src/world/traffic/street-tracks.js'
import {matrixGlyphs} from '../src/world/traffic/traffic-vehicles.js'

const graph=getRailGraph()
const railDistance=(x,z,r=12)=>Math.min(r,...graph.nearby(x,z,r).map(e=>graph.project(e,x,z).distance))

test('The squares around the underground stairs are level',()=>{
  for(const [x0,x1,z0,z1] of [[1422,1464,-642,-614],[1360,1380,-674,-636],[1402,1428,-596,-584],[1302,1346,-618,-588],[820,844,-664,-648],[340,356,-212,-184]])
    for(let x=x0+2;x<x1;x+=4)for(let z=z0+2;z<z1;z+=4)assert.ok(Math.abs(reliefDrop(x,z))<.06,x+' '+z+' '+reliefDrop(x,z))
})

test('The road crosses the tracks at Hirtenweg on level asphalt',()=>{
  // 131072 marks rails level with the road, 16 the closed surface.
  for(const [x,z] of [[3111,-1632],[3097,-1621.5],[3083,-1610.5]])assert.equal(surfaceAt(x,z,1)&(131072|16),131072|16)
  assert.equal(surfaceAt(3050,-1583,1)&(131072|16),16)
})

test('Church and school at Bernhardusplatz stand on platforms at the top of their stairs',()=>{
  assert.deepEqual(square.platforms.map(p=>p.height),[1.35,1.5])
  for(const {low,high,count} of square.stairs){
    const top=platformHeight(high[0]/100,high[1]/100),middle=row=>[row[2]/100,row[3]/100]
    const [a,b]=[middle(low),middle(high)],beyond=[b[0]+(b[0]-a[0])*.2,b[1]+(b[1]-a[1])*.2]
    assert.ok(Math.abs(platformHeight(...beyond)-count*square.rise)<1e-9,JSON.stringify([beyond,top]))
    assert.equal(platformHeight(a[0]-(b[0]-a[0])*.2,a[1]-(b[1]-a[1])*.2),0)
    // Each tread is deep enough to walk on.
    assert.ok(Math.hypot(b[0]-a[0],b[1]-a[1])/count>.3)
  }
  assert.equal(platformHeight(1490,-650),0)
  assert.ok(replacedTree(1490,-650)&&!replacedTree(1400,-650))
})

test('The bus of line 71 waits beside the tracks, and every sign has all its letters',()=>{
  const {front:[x,z],dx,dz}=bernhardusBus
  assert.ok(Math.abs(Math.hypot(dx,dz)-1)<.01)
  for(let d=0;d<=12;d+=2)assert.ok(railDistance(x-dx*d,z-dz*d)>3.5)
  for(const {sign} of [...waitingBuses,waldstadtBus])for(const text of sign)for(const letter of text)
    assert.ok(matrixGlyphs[letter],letter+' in '+text)
})

test('The cemetery wall is closed between its openings and stays clear of the tracks',()=>{
  const total=walls.reduce((sum,{points})=>sum+points.slice(1).reduce((s,p,i)=>s+Math.hypot(p[0]-points[i][0],p[1]-points[i][1]),0),0)
  assert.ok(total>550&&total<750,String(total))
  for(const {points,height} of walls){
    assert.ok(height>=.8&&height<=3)
    for(const p of points)assert.ok(railDistance(...p)>4)
  }
})

test('Hedges between Hirtenweg and Fächerbad leave room for the trams',()=>{
  let count=0
  for(const [key,rows] of Object.entries(line.barriers)){
    const [ix,iz]=key.split(',').map(Number)
    for(const [kind,,...path] of rows)if(kind===7)for(let i=0;i<path.length;i+=2){
      const x=ix*192+path[i]/100,z=iz*192+path[i+1]/100
      if(x<3060||x>3640||z<-2420||z>-1600)continue
      count++
      assert.ok(railDistance(x,z)>2.4,x+' '+z+' '+railDistance(x,z))
    }
  }
  assert.ok(count>100)
})

for(const [name,build,onTile,budget] of [['Landratsamt',buildLandratsamt,landratsamtTile,90000],
  ['Staatstheater',buildStaatstheater,staatstheaterTile,30000],['Ettlinger Tor',buildEttlingerTor,ettlingerTorTile,30000],['K-Punkt',buildKPunkt,kPunktTile,5000]])
  test(name+' is one mesh of moderate size on its own tile',()=>{
    const root=build({main:new MeshBasicMaterial()})
    assert.equal(root.children.length,1)
    assert.ok(onTile(root.position.x/192,root.position.z/192))
    const {position,tone}=root.children[0].geometry.attributes,triangles=root.children[0].geometry.index.count/3
    assert.ok(triangles<budget,String(triangles))
    for(const list of [position.array,tone.array])assert.ok(list.every(Number.isFinite))
  })

test('The building site keeps to its fence and off the tracks',()=>{
  const inside=([x,z])=>fence.reduce((odd,[a,b],i)=>{
    const [c,d]=fence[(i+1)%fence.length]
    return b>z!==d>z&&x<a+(z-b)*(c-a)/(d-b)?!odd:odd
  },false)
  for(const p of footprint)assert.ok(inside(p))
  for(const p of fence)assert.ok(railDistance(...p)>4)
})

test('The surveyed shells have walls down to the ground and roofs facing up',()=>{
  assert.deepEqual(shellNames,['staatstheater','ettlingerTor'])
  for(const name of shellNames){
    assert.equal(shellTile(name).length,2)
    const faces=shellFaces(name)
    for(const f of faces)if(f.roof)assert.ok(f.out[1]>.5)
    else assert.ok(Math.abs(f.out[1])<.05)
    assert.ok(faces.some(f=>f.low===0)&&faces.some(f=>f.high>20))
  }
})

test('The pavilion K. keeps its mapped outline and height beside the tracks',()=>{
  // Corners of OSM way 43336817.
  for(const [x,z] of [[459.5,-206.9],[458.7,-195.8],[437.6,-197.2],[422.7,-200]])
    assert.ok(kPunktOutline.some(p=>Math.hypot(p[0]-x,p[1]-z)<.5),x+' '+z)
  for(const p of kPunktOutline)assert.ok(railDistance(...p)>4)
  const mesh=buildKPunkt({main:new MeshBasicMaterial()}).children[0]
  mesh.geometry.computeBoundingBox()
  const {min,max}=mesh.geometry.boundingBox
  assert.ok(min.y>=0&&max.y>14&&max.y<17)
})
