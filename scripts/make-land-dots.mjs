// One-off: sample a dotted world map from world-atlas (land-110m) into src/data/land-dots.json.
import { readFileSync, writeFileSync } from 'node:fs'
import { feature } from 'topojson-client'
import { geoBounds, geoContains } from 'd3-geo'

const topo = JSON.parse(readFileSync(new URL('../node_modules/world-atlas/land-110m.json', import.meta.url)))
const land = feature(topo, topo.objects.land)
// Split the multipolygon so each point is only tested against landmasses whose box contains it.
const polys = land.features.flatMap((f) =>
  f.geometry.type === 'MultiPolygon'
    ? f.geometry.coordinates.map((c) => ({ type: 'Feature', geometry: { type: 'Polygon', coordinates: c } }))
    : [f],
).map((f) => ({ f, b: geoBounds(f) }))

const STEP = 1.0
const dots = []
for (let lat = 78; lat >= -56; lat -= STEP) {
  const lonStep = STEP / Math.max(0.35, Math.cos((lat * Math.PI) / 180))
  for (let lon = -180; lon < 180; lon += lonStep) {
    const hit = polys.some(({ f, b }) => {
      const [[x0, y0], [x1, y1]] = b
      const inLon = x0 <= x1 ? lon >= x0 && lon <= x1 : lon >= x0 || lon <= x1
      return lat >= y0 && lat <= y1 && inLon && geoContains(f, [lon, lat])
    })
    if (hit) dots.push([Math.round(lon * 10) / 10, Math.round(lat * 10) / 10])
  }
}
writeFileSync(new URL('../src/data/land-dots.json', import.meta.url), JSON.stringify(dots))
console.log(dots.length, 'dots')
