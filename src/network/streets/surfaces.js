// The letters in the tables of this folder and in waldstadt-line.js. Each point
// starts a stretch of the middle line of the track with the given surface, 0
// for the surface from OSM. OSM has no surface tag on these tracks. Read from
// the aerial photo DOP20, LGL Baden-Württemberg, dl-de/by-2-0.
// G: lawn.
// S: closed asphalt or concrete around the rails.
// L: the same, and the rails lie level with the road like those in
// street-rails.json. The height eases out over the 24 m beyond.
// M: lawn at that same height.
// P: a crossing. X: a crossing in OSM that is no longer there.
export const G=4096,P=8192,X=1,S=16,L=2,M=3
// How far a table reaches to either side of the middle line of a double track.
export const double=4.2
