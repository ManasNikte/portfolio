// One-off: thin line data for the globe. Country borders (110m, whole world) and detailed
// coastlines (50m) clipped to the patches the globe zooms into. Output: polylines of [lon, lat].
import { readFileSync, writeFileSync } from 'node:fs'
import { mesh } from 'topojson-client'

const read = (f) => JSON.parse(readFileSync(new URL(`../node_modules/world-atlas/${f}`, import.meta.url)))
const round = (p) => [Math.round(p[0] * 100) / 100, Math.round(p[1] * 100) / 100]

const c110 = read('countries-110m.json')
const borders = mesh(c110, c110.objects.countries, (a, b) => a !== b).coordinates.map((l) => l.map(round))

const PATCHES = [
  { lat: 19.076, lon: 72.8777 },
  { lat: 42.3601, lon: -71.0589 },
  { lat: 51.6, lon: 4.6 },
]
const near = ([lon, lat]) => PATCHES.some((c) => Math.hypot(lat - c.lat, (lon - c.lon) * Math.cos((lat * Math.PI) / 180)) <= 9)
const c50 = read('countries-50m.json')
const coast = []
for (const line of mesh(c50, c50.objects.countries).coordinates) {
  let run = []
  for (const p of line) {
    if (near(p)) run.push(round(p))
    else if (run.length) (run.length > 1 && coast.push(run), (run = []))
  }
  if (run.length > 1) coast.push(run)
}
const count = (ls) => ls.reduce((n, l) => n + l.length, 0)
writeFileSync(new URL('../src/data/globe-lines.json', import.meta.url), JSON.stringify({ borders, coast }))
console.log('borders', borders.length, 'lines', count(borders), 'pts; coast', coast.length, 'lines', count(coast), 'pts')
