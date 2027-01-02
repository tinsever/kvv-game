// The redesigned Bernhardusplatz at Durlacher Tor:
//   node scripts/build-bernhardusplatz.mjs raw-data/bernhardusplatz.json
//
// The input is an Overpass response with geometry, see scripts/README.md. OSM has
// the outline, lawns, seating walls, flowerbeds, steps and trees already.
import {readFileSync,writeFileSync} from 'node:fs'
import {local} from './osm-local.mjs'

// Not in OSM yet. Read from the site plan of the city (Mettler Landschafts-
// architektur), fitted to the corners of the OSM lawns. Accurate to about 1 m.
const plan={
  fountain:[[1461,-624.9],[1471.3,-614.1],[1469.7,-609.5],[1457.3,-615.7]],
  // The seating wall on the southern side of the north-western lawn, from the
  // label in the plan, along the corners of the OSM lawn.
  wall:[[1462.2,-627.5],[1468.7,-622.3],[1487.8,-628.2],[1497.5,-640.5]],
  // Sandstone stairs before the church, also visible in DOP20: the lower and the
  // upper edge.
  stairs:[[[1516.9,-634.5],[1516.9,-598.7],[1531,-594.7]],[[1521.3,-635.1],[1521.3,-601.9],[1532,-598.9]]],
  // Roof over the bicycles beside the underground building, from DOP20.
  shelter:[[1449.2,-677.4],[1463.8,-686],[1468.4,-679.2],[1454,-670.7]],
  // Rows of stands in Ludwig-Wilhelm-Straße, with the number of bicycles.
  stands:[[1527.8,-645.9,1545.8,-646.9,28],[1559.5,-646.6,1576,-648.1,24]],
  // OSM trees with a round bench.
  benches:[13727026467,13727026475,13727026483,6086144517,6086144518]
}
// Trees that stood there before the work, as [height,width]. Estimates from the
// shadows in DOP20. All others were planted for the new square.
const old=new Map([[1921773312,[15,12]],[6086144517,[14,11]],[6086144518,[13,10]],[6086144520,[14,12]]])
// Stands at the same place as 1921773312.
const double=11974848484
const square=1497031005,lawns=[1498969151,1498969152,1577519808,1577519809],beds=[1581994410,1581994411,1581994412]
const seats=[1581994413,1581994414]
// Church and school stand on raised platforms. OSM counts 9 steps at the school
// and 10 at the church, at 15 cm each. A ramp of 6 % along the northern wall,
// between two mapped retaining walls, leads up to the church.
const rise=.15,school={steps:1498969147,count:9,cobbles:1014616546,building:90035261},
  church={steps:648232886,count:10,terrace:160453545,ramp:[1498969150,1577519810]}
const {elements}=JSON.parse(readFileSync(process.argv[2],'utf8')),byId=new Map(elements.map(e=>[e.id,e]))
const way=id=>{
  const e=byId.get(id)
  if(!e)throw Error('Way '+id+' is missing')
  const points=e.geometry.map(local),[a,z]=[points[0],points.at(-1)]
  return Math.hypot(a[0]-z[0],a[1]-z[1])<.1?points.slice(0,-1):points
}
const cm=points=>points.flat().map(v=>Math.round(v*100))
const near=([x,z])=>x>1434&&x<1548&&z>-688&&z<-590||x>=1548&&x<1581&&z>-652&&z<-643
const trees=[]
for(const e of elements.sort((a,b)=>a.id-b.id)){
  if(e.tags?.natural!=='tree'||e.id===double)continue
  const p=local(e)
  if(!near(p))continue
  const [height,width]=old.get(e.id)||[6,3.4]
  trees.push([...cm([p]),height,width,+plan.benches.includes(e.id)])
}
if(trees.length<25||trees.filter(t=>t[4]).length!==plan.benches.length)throw Error('Incomplete extract')
// Steps are mapped as a ring: first the lower edge, then the upper edge backwards.
const flight=id=>{const p=way(id),n=p.length/2;return [p.slice(0,n),p.slice(n).reverse()]}
const near2=(ring,[x,z])=>ring.reduce((a,p)=>Math.hypot(p[0]-x,p[1]-z)<Math.hypot(a[0]-x,a[1]-z)?p:a)
const [schoolTop,schoolFoot]=flight(school.steps),northern=flight(church.steps)
const house=way(school.building),cobbled=way(school.cobbles)
// The platform of the school reaches up to the wall of the building.
const facade=[[1530.1,-685.3],[1532.9,-680.4],[1530.8,-679.9],[1533.3,-672.9],[1534.3,-669.9],[1536,-664.5],[1537.5,-660.1],[1539.4,-661.4],[1540.7,-651.9]]
  .map(p=>near2(house,p))
const wallA=way(church.ramp[0]),wallB=way(church.ramp[1]),corner=p=>near2([...wallA,...wallB],p)
const ramp=[corner([1527.1,-632.5]),corner([1526.7,-635.8]),corner([1552.4,-639.4]),corner([1554.7,-636.3])]
const terrace=way(church.terrace),platforms=[
  {height:+(school.count*rise).toFixed(2),outline:cm([...schoolTop,cobbled[3],...facade,[1535.7,-651.7],[1535.6,-654]]),
    slope:0,green:[[cobbled[3],facade[0],facade[1],facade[2],facade[3],cobbled[4]],[cobbled[8],facade[6],facade[7],facade[8],[1535.7,-651.7],cobbled[9]]].map(cm)},
  {height:church.count*rise,outline:cm([...terrace,northern[1].at(-2),northern[1][0],ramp[3],ramp[0],ramp[1],...plan.stairs[1]]),
    // The mapped embankment; stairs and retaining walls follow.
    slope:terrace.length-2,green:[]}
]
const stairs=[[schoolFoot,schoolTop,school.count],[...northern,church.count],[...plan.stairs,church.count]]
  .map(([low,high,count])=>({low:cm(low),high:cm(high),count}))
const result={
  rise,square:cm(way(square)),platforms,stairs,ramp:cm(ramp),lawns:lawns.map(way).map(cm),seats:[...seats.map(way),plan.wall].map(cm),
  beds:beds.map(way).map(cm),
  fountain:cm(plan.fountain),shelter:cm(plan.shelter),stands:plan.stands.map(([x,z,u,v,n])=>[...cm([[x,z],[u,v]]),n]),trees
}
writeFileSync('src/data/bernhardusplatz.json',JSON.stringify(result).replace(/,"/g,',\n"')+'\n')
for(const [key,rows] of Object.entries(result))console.log(key,rows.length??rows)
