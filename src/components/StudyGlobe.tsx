import { certifications, experience, recognition } from '../data'
import type { GlobeStep } from '../scene/Globe'

import { GlobeSection } from './GlobeSection'
const THEME = { atmosphere: '#2dd4bf', arc: '#60A5FA', accent: '#60A5FA', done: '#E9D8A6' }

const edu = (title: string) => experience.find((e) => e.type === 'education' && e.title.startsWith(title))!
const year = (d: string) => Number(d.match(/\d{4}/)?.[0] ?? 0)
const monthIdx = (d: string) => 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ').indexOf(d.slice(0, 3).toLowerCase())
// Courses taken online, placed by date: before the move in September 2025 they were taken in Mumbai.
const beforeMove = certifications.filter((c) => year(c.date) < 2025 || (year(c.date) === 2025 && monthIdx(c.date) >= 0 && monthIdx(c.date) < 8))
const firstTerm = certifications.filter((c) => c.date === 'Sep 2025')
const recent = certifications.filter((c) => c.date === '2026')

type Step = GlobeStep & {
  kind: string
  title: string
  org: string
  when: string
  where: string
  points: string[]
  certs?: typeof certifications
  awards?: typeof recognition
}

const BE = edu('BE in Computer Engineering')
const MS = edu('MS in Business Analytics')
const FIELD = edu('Global Field Study')

const STEPS: Step[] = [
  {
    place: 'Mumbai', lat: 19.076, lon: 72.8777, kind: 'Degree', title: BE.title, org: BE.company, when: BE.period, where: BE.location,
    // the publication, prize and club are shown as recognition tiles below, so keep only the coursework line
    points: BE.description.filter((d) => !/^(Published research|First Prize)/.test(d)),
    awards: recognition.filter((r) => r.label !== 'Client delivery'),
  },
  {
    place: 'Mumbai', lat: 19.076, lon: 72.8777, kind: 'Certifications', title: `${beforeMove.length} courses, alongside the degree and work`, org: 'Online', when: 'Nov 2021 – Aug 2025', where: 'Mumbai',
    points: [], certs: beforeMove,
  },
  {
    place: 'Boston', lat: 42.3601, lon: -71.0589, kind: 'Degree', title: MS.title, org: MS.company, when: MS.period, where: MS.location,
    points: MS.description, certs: firstTerm,
  },
  {
    place: 'Netherlands & Belgium', lat: 51.6, lon: 4.6, kind: 'Field study', title: FIELD.title, org: FIELD.company, when: FIELD.period, where: FIELD.location,
    points: FIELD.description,
  },
  {
    place: 'Boston', lat: 42.3601, lon: -71.0589, kind: 'Credentials', title: `${recent.length} cloud and data certifications`, org: 'DataCamp', when: '2026', where: 'Boston, MA',
    points: [], certs: recent,
  },
]

function StudyCard({ i }: { i: number }) {
  const s = STEPS[i]
  return (
    <>
      <p className="xp-when">
        <span>{s.when}</span>
        <span className="xp-city xp-study-tag">{s.kind}</span>
      </p>
      <h3 className="xp-title">{s.title}</h3>
      <p className="xp-co">
        {s.org}
        <span> · {s.where}</span>
      </p>
      {s.points.length > 0 && (
        <ul className="xp-bullets">
          {s.points.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
      )}
      {s.awards && (
        <ul className="st-awards">
          {s.awards.map((a) => (
            <li key={a.label}>
              <strong>{a.label}</strong>
              <span>{a.detail}</span>
            </li>
          ))}
        </ul>
      )}
      {s.certs && s.certs.length > 0 && (
        <ul className="st-certs">
          {s.certs.map((c) => (
            <li key={c.title}>
              <span className="st-cert-title">{c.title}</span>
              <span className="st-cert-meta">
                {c.issuer.replace(', taught by Prof. Robert Shiller', '')} · {c.date}
              </span>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

export function StudyGlobe() {
  return (
    <GlobeSection
      id="study"
      className="xp-study"
      title="Study and credentials"
      lede={`Two degrees, a field study across two countries, and ${certifications.length} certifications along the way.`}
      steps={STEPS}
      theme={THEME}
      card={(i) => <StudyCard i={i} />}
      rail={(i) => ({ label: `${STEPS[i].kind}: ${STEPS[i].place}`, sub: STEPS[i].when.split('–')[0].trim() })}
    />
  )
}
