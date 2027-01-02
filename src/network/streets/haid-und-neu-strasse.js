import {S,L,double} from './surfaces.js'

// Haid-und-Neu-Straße from the paving between Sinsheimer Straße and Hirtenweg to
// the crossing behind the junction at Hauptfriedhof.
const path=[
  [3111.3,-1632.6,S],[3082.8,-1610.5,S],[3067.2,-1597.9,0],
  [2526.1,-1234.4,S],[2510.8,-1227.3,S],[2486.8,-1214.9,L],[2472.1,-1208.4,L],[2442.5,-1196.2,L],[2350.7,-1159.2,L],
  [2273,-1127.3,L],[2254.6,-1119.5,L],[2241.9,-1113.8,L],[2230.2,-1108.2,L],[2219.6,-1102.7,L],[2208.3,-1096.4,0]
]
export default [{path,reach:double}]
