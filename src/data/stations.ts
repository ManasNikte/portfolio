import { practices, projects, type Project } from '.'

export type StationId = 'software' | 'data' | 'ai' | 'ml' | 'analytics'

export type Station = {
  id: StationId
  name: string
  short: string
  color: string
  angle: number // position around the island, radians
  points: string[]
  projects: Project[]
}

const AI_TECH = /claude|llm|langchain|gemini|llama|rag/i

const pick = (fn: (p: Project) => boolean) => projects.filter(fn)
const practice = (label: string) => practices.find((p) => p.label === label)?.points ?? []

const base: Omit<Station, 'angle'>[] = [
  {
    id: 'software',
    name: 'Software Engineering',
    short: 'Software',
    color: '#F5A524',
    points: practice('Software Engineering'),
    projects: pick((p) => p.category === 'Software & Systems' && !p.tech.some((t) => AI_TECH.test(t))),
  },
  {
    id: 'data',
    name: 'Data & Cloud Engineering',
    short: 'Data',
    color: '#2DD4BF',
    points: practice('Data & Cloud Engineering'),
    projects: pick((p) => p.category === 'Data Engineering'),
  },
  {
    id: 'ai',
    name: 'AI & LLM Engineering',
    short: 'AI',
    color: '#FF6B4A',
    points: practice('AI & LLM Engineering'),
    projects: pick((p) => p.tech.some((t) => AI_TECH.test(t))),
  },
  {
    id: 'ml',
    name: 'Applied ML & Modeling',
    short: 'ML',
    color: '#60A5FA',
    points: practice('Applied ML & Modeling'),
    projects: pick((p) => p.category === 'Analytics & ML' && !p.tech.some((t) => AI_TECH.test(t))),
  },
  {
    id: 'analytics',
    name: 'Analysis & Reporting',
    short: 'Analytics',
    color: '#E9D8A6',
    points: practice('Analysis & Reporting'),
    projects: pick((p) => p.category === 'BI & Dashboards'),
  },
]

export const stations: Station[] = base.map((s, i) => ({
  ...s,
  angle: -Math.PI / 2 + (i * Math.PI * 2) / base.length,
}))

export const STATION_RADIUS = 5.4

export function stationPosition(s: Station): [number, number, number] {
  return [Math.cos(s.angle) * STATION_RADIUS, 0, Math.sin(s.angle) * STATION_RADIUS]
}

export const categoryColor: Record<string, string> = {
  'Software & Systems': '#F5A524',
  'Data Engineering': '#2DD4BF',
  'Analytics & ML': '#60A5FA',
  'BI & Dashboards': '#E9D8A6',
}
