import {test} from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {getRailGraph} from '../src/network/sidetracks-graph.js'
import {junctionRails,STREET} from '../src/network/street-rails.js'
import {railElevation} from '../src/track/gradients.js'
import {junctionDistance} from '../src/track/junction-level.js'
import {reliefDrop,roadDrop} from '../src/world/terrain/relief.js'
import {lines,makeService,route} from '../src/network/network.js'
import {Track} from '../src/track/track.js'
import {catenaryInventory} from '../src/track/infrastructure/catenary-data.js'
import {buildRailMask} from '../src/track/infrastructure/sidetracks-mask.js'

const stachus=junctionRails.filter(s=>s.x>4000&&s.x<5000)

test('rails, road and terrain share one height at both junctions',()=>{
  const count=[0,0]
  for(const edge of getRailGraph().edges){
    if(!(edge.flags&1))continue
    edge.points.forEach(([x,z],i)=>{
      if(x>5000||junctionDistance(x,z)>.05)return
      const paving=11.541+railElevation(edge,edge.chain[i])
      // The road runs a centimetre below the paving of the rails.
      for(const drop of [reliefDrop,roadDrop])
        assert.ok(Math.abs(paving-(11.334-drop(x,z))-.01)<.006,`${x},${z}`)
      count[+(x>4000)]++
    })
  }
  assert.ok(count.every(n=>n>50),`${count}`)
})

test('the levelled ground has no steps around the junction',()=>{
  const bend=(x,z)=>Math.abs(reliefDrop(x-2,z)+reliefDrop(x+2,z)-2*reliefDrop(x,z))
  for(let x=4806;x<4910;x+=2)for(let z=366;z<440;z+=2)
    if(junctionDistance(x,z)<8)assert.ok(bend(x,z)<.02,`${x},${z} ${bend(x,z)}`)
})

test('every line runs over asphalt through the whole junction',()=>{
  let checked=0
  for(const line of lines)for(const [ids,reverse] of [[line.stops,false],[line.back,true]]){
    const i=ids.indexOf('k11')
    if(i<0||/ /.test(line.id))continue
    const service=makeService(ids,line.id,0,reverse),track=new Track(service),stop=service.stops[i].pos
    for(let s=stop-200;s<=stop+200;s++){
      const f=track.frame(s)
      if(f.x<4000||f.x>5000||junctionDistance(f.x,f.z)>2.5)continue
      assert.ok(track.bed[s+600]&STREET,`${line.id} ${f.x},${f.z}`)
      checked++
    }
  }
  assert.ok(stachus.length&&checked>150,`${checked}`)
})

test('the stored junction gaps match roads and tracks',()=>{
  execFileSync(process.execPath,['scripts/build-junction-areas.mjs','--check'])
})

test('masts stand clear of every track at Durlacher Stachus',()=>{
  const masts=catenaryInventory().spans.filter(s=>s.mode===4).flatMap(s=>[s.a,s.b])
    .filter(p=>p.x>4810&&p.x<4920&&p.z>360&&p.z<430)
  assert.ok(masts.length>=4)
  for(const p of masts)assert.ok(junctionDistance(p.x,p.z)>3,`${p.x},${p.z}`)
})

test('lines 2 and 3 run on two tracks over asphalt at Durlacher Tor',()=>{
  for(const reverse of [false,true]){
    const track=new Track(route(lines.findIndex(l=>l.id==='3 Lessingstraße'),reverse))
    const at=id=>track.route.stops.find(s=>s.id===id).pos
    const [from,to]=[at('k85'),at('k3')].sort((a,b)=>a-b)
    let asphalt=0,lawn=0
    for(let s=from;s<=to;s++){
      const f=track.frame(s),flags=track.bed[s+600]
      // A single track has no offset from the middle line.
      assert.ok(f.offset>1.2,`${s}: ${f.offset}`)
      if(f.x>1346&&junctionDistance(f.x,f.z)<1.2){
        assert.ok(flags&STREET,`${s}: ${flags}`)
        asphalt++
      }
      if(f.x>1031&&f.x<1074&&f.z<-313&&f.z>-374){
        assert.ok(flags&4096&&!(flags&16),`${s}: ${flags}`)
        lawn++
      }
    }
    assert.ok(asphalt>20&&lawn>60,`${asphalt} ${lawn}`)
  }
})

test('the track of line 4 lies level in the road from Durlacher Tor past Hauptfriedhof',()=>{
  for(const reverse of [false,true]){
    const track=new Track(route(lines.findIndex(l=>l.id==='4'),!reverse))
    const at=id=>track.route.stops.find(s=>s.id===id).pos,way=reverse?-1:1
    // From the crossing behind the junction at Hauptfriedhof to Durlacher Tor.
    const [from,to]=[at('k402')-way*190,at('k3')-way*90].sort((a,b)=>a-b)
    for(let s=from;s<=to;s++){
      const f=track.frame(s),paving=track.height(s)+.041
      assert.ok(track.bed[Math.round(s)+600]&(f.x>1436&&f.x<1483?4096:STREET),`${s} ${f.x},${f.z}`)
      for(const u of [0,-2*f.offset]){
        const road=11.334-roadDrop(f.x+u*f.c,f.z+u*f.b)
        assert.ok(Math.abs(paving-road)<.06,`${s}: ${(paving-road).toFixed(3)}`)
      }
    }
  }
})

test('Kriegsstraße lies level with the road from Karlstor to Kapellenstraße',()=>{
  for(const reverse of [false,true]){
    const track=new Track(route(lines.findIndex(l=>l.id==='5'),reverse))
    let lawn=0,street=0,path=0,compared=0
    for(let s=0;s<track.route.end;s++){
      const f=track.frame(s)
      if(f.x<-250||f.x>1034||f.z<-300||f.z>-225)continue
      const bed=track.bed[s+600]
      assert.ok(bed&(4096|8192|STREET),`${s} ${f.x},${f.z}`)
      if(bed&STREET)street++;else if(bed&8192)path++;else lawn++
      for(const u of [0,-2*f.offset]){
        const x=f.x+u*f.c,z=f.z+u*f.b
        // Only the junctions have a road beneath the rails.
        if(!(junctionDistance(x,z)<1))continue
        const gap=track.height(s)+.041-11.334+roadDrop(x,z)
        assert.ok(Math.abs(gap)<.06,`${s} ${x},${z}: ${gap.toFixed(3)}`)
        compared++
      }
    }
    assert.ok(lawn>900&&street>200&&path>3&&compared>300,[lawn,street,path,compared].join())
  }
})

test('a line across a double track shows no gap there',()=>{
  // Line 5 crosses the tracks of line 3 at Mendelssohnplatz.
  const track=new Track(route(lines.findIndex(l=>l.id==='3'),true)),mask=buildRailMask(track)
  let s=0
  while(Math.hypot(track.frame(s).x-876,track.frame(s).z+288)>4)s++
  const f=track.frame(s),x=f.x-f.offset*f.c,z=f.z-f.offset*f.b
  const tile=mask(Math.floor(x/128),Math.floor(z/128)),y=f.y-11.5
  const seen=(dx,dz)=>{
    let length=0
    tile.visible({x:x-15*dx,y,z:z-15*dz},{x:x+15*dx,y,z:z+15*dz},false,(a,b)=>{length+=30*(b-a)})
    return length
  }
  assert.equal(seen(f.c,f.b),30)
  assert.equal(seen(-f.b,f.c),0)
})

test('the rails lie level in the asphalt from Europaplatz to Kaiserplatz',()=>{
  for(const reverse of [false,true]){
    const track=new Track(route(lines.findIndex(l=>l.id==='4'),reverse))
    const at=id=>track.route.stops.find(s=>s.id===id).pos
    const [from,to]=[at('k37'),at('mu')].sort((a,b)=>a-b)
    let checked=0
    for(let s=from-45;s<=to+45;s++){
      const f=track.frame(s)
      // Karlstraße with its platforms, the curve, Kaiserstraße and the ring.
      if(!(f.x>-672&&f.x<-235&&f.z>-809&&f.z<-640)||f.x<-645&&f.z>-751.5)continue
      assert.ok(track.bed[s+600]&(8192|STREET),`${s} ${f.x},${f.z}`)
      // The stairs at Europaplatz pass below the farther track.
      const gap=track.height(s)+.041-11.334+reliefDrop(f.x,f.z)
      assert.ok(Math.abs(gap-.01)<.03,`${s} ${f.x},${f.z}: ${gap.toFixed(3)}`)
      checked++
    }
    assert.ok(checked>480,`${checked}`)
  }
})
