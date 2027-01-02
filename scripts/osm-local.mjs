// Latitude and longitude to the local metres of the game: EPSG:25832, x east of
// 456000, z south of 5428000.
export function local({lat,lon}){
  const a=6378137,e2=.00669438002290,k0=.9996,r=Math.PI/180,p=lat*r,l=(lon-9)*r
  const n=a/Math.sqrt(1-e2*Math.sin(p)**2),t=Math.tan(p)**2,ep=e2/(1-e2),c=ep*Math.cos(p)**2,A=Math.cos(p)*l
  const m=a*((1-e2/4-3*e2**2/64-5*e2**3/256)*p-(3*e2/8+3*e2**2/32+45*e2**3/1024)*Math.sin(2*p)+
    (15*e2**2/256+45*e2**3/1024)*Math.sin(4*p)-35*e2**3/3072*Math.sin(6*p))
  return [500000+k0*n*(A+(1-t+c)*A**3/6+(5-18*t+t*t+72*c-58*ep)*A**5/120)-456000,
    5428000-k0*(m+n*Math.tan(p)*(A*A/2+(5-t+9*c+4*c*c)*A**4/24+(61-58*t+t*t+600*c-330*ep)*A**6/720))]
}
