// One-off: finer land dots around Mumbai and Boston (world-atlas land-50m) for the zoomed-in globe.
import { readFileSync, writeFileSync } from 'node:fs'
import { feature } from 'topojson-client'
import { geoBounds, geoContains } from 'd3-geo'

const topo = JSON.parse(readFileSync(new URL('../node_modules/world-atlas/land-50m.json', import.meta.url)))
const land = feature(topo, topo.objects.land)
const polys = land.features
  .flatMap((f) => (f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates.map((c) => ({ type: 'Feature', geometry: { type: 'Polygon', coordinates: c } })) : [f]))
  .map((f) => ({ f, b: geoBounds(f) }))
// A landmass that crosses the antimeridian has a bounding box with west > east (Eurasia does).
const inLon = (lon, [[x0], [x1]]) => (x0 <= x1 ? lon >= x0 && lon <= x1 : lon >= x0 || lon <= x1)
const isLand = (lon, lat) => polys.some(({ f, b }) => lat >= b[0][1] && lat <= b[1][1] && inLon(lon, b) && geoContains(f, [lon, lat]))

const CITIES = [
  { lat: 19.076, lon: 72.8777 },
  { lat: 42.3601, lon: -71.0589 },
  { lat: 51.6, lon: 4.6 }, // Amsterdam · Rotterdam · The Hague · Brussels
]
const STEP = 0.13
const dots = []
const RADIUS = 7 // degrees of arc around each city; the third value is distance / RADIUS, for an edge fade
for (const c of CITIES) {
  for (let lat = c.lat - RADIUS; lat <= c.lat + RADIUS; lat += STEP) {
    const k = Math.cos((lat * Math.PI) / 180)
    const lonStep = STEP / k
    for (let lon = c.lon - RADIUS / k; lon <= c.lon + RADIUS / k; lon += lonStep) {
      const d = Math.hypot(lat - c.lat, (lon - c.lon) * k) / RADIUS
      if (d <= 1 && isLand(lon, lat)) dots.push([Math.round(lon * 100) / 100, Math.round(lat * 100) / 100, Math.round(d * 100) / 100])
    }
  }
}
writeFileSync(new URL('../src/data/city-dots.json', import.meta.url), JSON.stringify(dots))
console.log(dots.length, 'dots')
