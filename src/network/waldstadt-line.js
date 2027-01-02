// Line 4 from Europäische Schule to Hauptfriedhof. Each point starts a stretch of
// the middle line with the given surface, 0 for the surface from OSM.
// G: lawn, which OSM does not have. Read from the aerial photo DOP20,
// LGL Baden-Württemberg, dl-de/by-2-0.
// X: a crossing in OSM that lies within the platforms rebuilt in 2026.
// P: the crossing that replaces it, or at Jägerhaus one that OSM maps as a
// footpath only. The plan approval of 28 February 2022
// describes its place in words. The exact position is an estimate.
// S: closed asphalt or concrete around the rails, from the same aerial photo.
// The OSM ways have no surface tag there.
// L: the same, and the rails lie level with the road like those in
// street-rails.json. The height eases out over the 24 m beyond.
// M: lawn at that same height.
const G=4096,P=8192,X=1,S=16,L=2,M=3
const axis=[
  [3849.1,-4306.9,G],[3865.1,-4298.5,G],[3879.2,-4290.8,G],[3887.9,-4285.8,G],[3893.9,-4282.1,G],[3899.6,-4277.9,G],
  [3902.8,-4275.3,G],[3905,-4273.3,G],[3907.2,-4271.1,G],[3909.2,-4268.8,G],[3911.2,-4266.4,G],[3913,-4264,G],
  [3915.2,-4260.6,G],[3916.7,-4257.9,G],[3918.5,-4254.2,G],[3920,-4250.4,G],[3921,-4247.5,G],[3922,-4243.6,G],
  [3922.8,-4239.6,G],[3923.4,-4235.6,G],[3923.6,-4231.5,G],[3923.7,-4228.4,G],[3923.5,-4225.4,G],[3923.1,-4221.3,G],
  [3922.6,-4218.3,G],[3921.6,-4214.3,G],[3920.4,-4210.4,G],[3919,-4206.6,G],[3917.7,-4203.8,G],[3916.3,-4201.1,G],
  [3914.8,-4198.4,G],[3912.7,-4195,G],[3908.6,-4189.2,G],[3902.9,-4182.1,G],[3895.7,-4173.7,G],[3888.2,-4165.6,G],
  [3878.4,-4155.5,G],[3869,-4146.4,G],[3858,-4136.2,G],[3846.8,-4126.2,G],[3707.8,-4005.4,G],[3665.7,-3968.5,G],
  [3658.4,-3961.8,G],[3652.9,-3956.1,G],[3648.3,-3951,G],[3644.2,-3945.5,G],[3641.1,-3940.6,G],[3638.3,-3935.5,G],
  [3635.9,-3930.2,G],[3634.9,-3927.4,G],[3633.7,-3923.7,G],[3632.2,-3918.1,G],[3631.2,-3912.3,G],[3630.5,-3906.5,G],
  [3630.3,-3899.7,G],[3630.5,-3894.8,G],[3631,-3890,G],[3631.7,-3885.2,G],[3632.7,-3880.4,G],[3633.9,-3875.6,G],
  [3635.2,-3870.8,G],[3642,-3848.7,G],[3643.2,-3843.9,G],[3644.3,-3838.9,G],[3645.1,-3833.9,G],[3645.7,-3828.9,G],
  [3645.9,-3823.8,G],[3645.8,-3819.2,0],[3625.5,-3767.3,P],[3623.3,-3764,0],[3466.5,-3530.8,X],[3461.2,-3522.9,0],[3456.7,-3516,P],[3454.4,-3512.5,0],
  [3442.1,-3494.1,X],[3437,-3486.7,0],[3402.3,-3435.3,P],[3400.1,-3432.1,0],[3253.6,-3214.4,P],[3251.6,-3211.3,0],
  [3223.1,-3169,X],[3217.5,-3160.7,0],[3205.1,-3141.3,P],[3203.1,-3137.8,0],[3198.4,-3128.3,X],[3196.6,-3123.5,X],
  [3195.1,-3119.2,0],[3597.5,-2928.9,P],[3600.4,-2926.5,0],[3632,-2897,X],[3647.9,-2881.7,0],[3659,-2871.2,P],
  [3662.4,-2868,0],[3649.6,-2400.7,X],[3647.3,-2388.9,0],[3644.4,-2373.6,P],[3643.7,-2370.2,0],
  [3111.3,-1632.6,S],[3082.8,-1610.5,S],[3067.2,-1597.9,0],
  [2526.1,-1234.4,S],[2510.8,-1227.3,S],[2486.8,-1214.9,L],[2472.1,-1208.4,L],[2442.5,-1196.2,L],[2350.7,-1159.2,L],
  [2273,-1127.3,L],[2254.6,-1119.5,L],[2241.9,-1113.8,L],[2230.2,-1108.2,L],[2219.6,-1102.7,L],[2208.3,-1096.4,0]
]
// The turning loop at Hirtenweg crosses the paving of platform 1 (OSM way 180237900).
const loop=[[3007.1,-1563.2,S],[3006.1,-1559.6,S],[3004.8,-1555.9,S],[3003,-1551.5,S],[3000.5,-1547.2,S],[2997.4,-1543.1,S],
  [2994.4,-1539.4,S],[2990.1,-1535.4,S],[2987.4,-1533.1,0]]
// Kapellenstraße from the curve off Kriegsstraße to the start of the mapped
// street rails (street-rails.json), for the lines 2 and 3. OSM has the plain
// track here; the photo shows lawn between two stretches of asphalt.
const kapellen=[
  [1016.3,-292.6,L],[1021.2,-296.3,L],[1025.3,-300.9,L],[1028.5,-306.1,L],[1029.9,-308.9,M],[1032,-314.6,M],[1033.8,-320.4,M],[1035.5,-326.1,M],[1037.3,-331.8,M],
  [1039.3,-337.3,M],[1041.7,-342.6,M],[1044.5,-347.6,M],[1050.2,-355.3,M],[1057,-362.2,M],[1064.5,-368.5,M],
  [1072.5,-374.4,M],[1076.5,-377.3,L],[1084.7,-383,L],[1093,-388.7,L],[1109.5,-399.9,L],[1134.2,-416.9,L],[1151.1,-428.5,0]
]
// The platform of lines 4 and 5 at Durlacher Tor, between the junction and
// Karl-Wilhelm-Straße.
const tor=[[1422.8,-644.6,L],[1436,-652.2,M],[1483,-679.1,L],[1501,-689.4,L],[1532.1,-707.3,0]]
// Kriegsstraße from the junction at Karlstor to the one at Kapellenstraße.
// Lawn between the junctions, closed asphalt in them.
const kriegs=[
  [-234.3,-241.0,L],[-217.6,-241.1,M],[-163.0,-241.2,M],[-51.1,-241.9,M],[-7.1,-242.0,M],[68.8,-242.4,M],
  [80.8,-242.4,M],[90.8,-242.2,M],[99.9,-242.0,M],[108.4,-241.8,L],[118.9,-241.2,L],[143.3,-239.8,M],
  [186.7,-237.3,M],[197.7,-236.8,M],[207.6,-236.6,M],[249.6,-236.0,M],[327.5,-235.5,M],[356.6,-235.2,L],
  [398.6,-234.5,M],[425.6,-234.1,M],[442.6,-234.1,M],[465.6,-234.5,M],[486.6,-235.1,M],[505.5,-236.1,M],
  [531.5,-237.8,M],[553.4,-239.7,M],[572.3,-241.6,M],[585.2,-243.1,M],[603.0,-245.5,M],[615.9,-247.3,M],
  [627.7,-249.1,M],[669.2,-255.8,M],[711.7,-263.0,M],[814.4,-279.9,M],[838.5,-283.8,L],[845.9,-285.0,L],
  [874.6,-289.9,L],[891.5,-292.0,L],[901.5,-292.7,L],[911.5,-293.2,L],[915.5,-293.3,L],[926.0,-293.3,M],
  [937.5,-293.0,M],[950.6,-292.2,M],[963.6,-291.0,M],[976.6,-289.6,L],[984.5,-288.5,L],[992.5,-287.3,L],
  [1000.4,-285.9,L],[1007.3,-284.4,L],[1013.2,-283.0,L],[1020.0,-281.1,L],[1026.7,-279.0,L],[1036.2,-275.9,0]
]
const reach=4.2
const pieces=(path,reach)=>path.slice(1).flatMap(([u,v],i)=>{
  const [x,z,surface]=path[i],len=Math.hypot(u-x,v-z)
  return surface?[{x,z,dx:(u-x)/len,dz:(v-z)/len,len,surface,reach}]:[]
})
const spans=[...pieces(axis,reach),...pieces(loop,1),...pieces(kapellen,reach),...pieces(tor,reach),...pieces(kriegs,reach)]
const boxes=[axis,kapellen,tor,kriegs].map(path=>[0,1].flatMap(i=>{
  const all=path.map(p=>p[i])
  return [Math.min(...all)-reach,Math.max(...all)+reach]
}))
// The middle line of the track level with the road, for street-rails.js.
export const levelSpans=spans.filter(s=>s.surface===L||s.surface===M).map(s=>({...s,lawn:s.surface===M}))
// The middle line of the lawn, where the ground beside the rails is grass too.
export const lawnSpans=spans.filter(s=>s.surface===G)
const onLine=(x,z)=>boxes.some(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d)

// The surface flags at a point on one of the two tracks.
export function waldstadtSurface(x,z,flags){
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
// length, or undefined away from this line.
export function waldstadtCuts(p,q,flags){
  if(!onLine(p.x,p.z)&&!onLine(q.x,q.z)||flags&&!(flags&1))return
  const at=t=>waldstadtSurface(p.x+t*(q.x-p.x),p.z+t*(q.z-p.z),flags)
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
