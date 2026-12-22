import { experience } from '../data'
import type { GlobeStep } from '../scene/Globe'
import { GlobeSection } from './GlobeSection'

const MONTHS = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ')
const startOf = (period: string) => {
  const [m, y] = period.split('–')[0].trim().split(' ')
  return Number(y) * 12 + MONTHS.indexOf(m.slice(0, 3).toLowerCase())
}

// Roles in date order, oldest first. Remote campus roles sat in Mumbai.
const roles = experience
  .filter((e) => e.type === 'work')
  .slice()
  .sort((a, b) => startOf(a.period) - startOf(b.period))
  .map((e) => ({ ...e, city: /boston/i.test(e.location) ? 'Boston' : 'Mumbai' }))

const steps: GlobeStep[] = roles.map((r) =>
  r.city === 'Boston' ? { place: 'Boston', lat: 42.3601, lon: -71.0589 } : { place: 'Mumbai', lat: 19.076, lon: 72.8777 },
)

function RoleCard({ i }: { i: number }) {
  const r = roles[i]
  return (
    <>
      <p className="xp-when">
        <span>{r.period}</span>
        <span className={'xp-city xp-' + r.city.toLowerCase()}>{r.city === 'Boston' ? 'Boston, MA' : r.location}</span>
      </p>
      <h3 className="xp-title">{r.title}</h3>
      <p className="xp-co">
        {r.company}
        {r.employment && <span> · {r.employment}</span>}
      </p>
      <ul className="xp-bullets">
        {r.description.map((d) => (
          <li key={d}>{d}</li>
        ))}
      </ul>
      <p className="xp-skills">{r.skills.join(' · ')}</p>
    </>
  )
}

export function ExperienceGlobe() {
  return (
    <GlobeSection
      id="experience"
      title="Where I’ve done the work"
      lede={`${roles.length} roles across two cities. Scroll to travel through them.`}
      steps={steps}
      card={(i) => <RoleCard i={i} />}
      rail={(i) => ({ label: roles[i].title, sub: roles[i].period.split('–')[0].trim() })}
    />
  )
}
