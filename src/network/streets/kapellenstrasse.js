import {L,M,double} from './surfaces.js'

// Kapellenstraße from the curve off Kriegsstraße to the start of the mapped
// street rails (street-rails.json), for the lines 2 and 3. OSM has the plain
// track here; the photo shows lawn between two stretches of asphalt.
const path=[
  [1016.3,-292.6,L],[1021.2,-296.3,L],[1025.3,-300.9,L],[1028.5,-306.1,L],[1029.9,-308.9,M],[1032,-314.6,M],[1033.8,-320.4,M],[1035.5,-326.1,M],[1037.3,-331.8,M],
  [1039.3,-337.3,M],[1041.7,-342.6,M],[1044.5,-347.6,M],[1050.2,-355.3,M],[1057,-362.2,M],[1064.5,-368.5,M],
  [1072.5,-374.4,M],[1076.5,-377.3,L],[1084.7,-383,L],[1093,-388.7,L],[1109.5,-399.9,L],[1134.2,-416.9,L],[1151.1,-428.5,0]
]
export default [{path,reach:double}]
