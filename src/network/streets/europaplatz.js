import {L,double} from './surfaces.js'

// Europaplatz: the platforms in Karlstraße and the curve into Kaiserstraße, closed
// asphalt throughout. OSM has the surface from Kaiserstraße on.
const path=[
  [-249.4,-637.1,L],[-247.3,-665.0,L],[-244.4,-710.9,L],[-244.3,-718.1,L],[-244.5,-721.1,L],[-245.0,-724.1,L],
  [-245.8,-727.0,L],[-246.5,-728.9,L],[-247.4,-730.8,L],[-248.4,-732.6,L],[-249.6,-734.2,L],[-250.9,-735.8,L],
  [-252.4,-737.3,L],[-254.8,-739.3,L],[-258.3,-741.6,L],[-260.1,-742.5,L],[-263.0,-743.7,L],[-267.9,-745.2,L],
  [-273.9,-746.3,0]
]
export default [{path,reach:double}]
