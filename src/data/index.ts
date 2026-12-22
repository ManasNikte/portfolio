import raw from './content.json'

export type Experience = {
  title: string
  company: string
  period: string
  location: string
  employment?: string
  description: string[]
  skills: string[]
  type: 'work' | 'education'
}
export type Project = {
  title: string
  category: string
  description: string
  tech: string[]
  highlights: string[]
  status?: string
  link?: string
  linkLabel?: string
  repo?: string
}
export type Decision = { n: string; question: string; obvious: string; chose: string; why: string }
export type CaseStudy = {
  project: string
  brief: string
  decisions: Decision[]
  mistake: { label: string; body: string }
  outcome: string[]
  linkLabel: string
}
export type StackGroup = { label: string; note: string; items: { name: string }[] }
export type Cert = { title: string; issuer: string; date: string; skills: string[] }

const data = raw as unknown as {
  experience: Experience[]
  practices: { label: string; points: string[] }[]
  recognition: { label: string; detail: string }[]
  projects: Project[]
  caseStudy: CaseStudy
  stack: StackGroup[]
  certifications: Cert[]
  offScreen: { label: string; detail: string }[]
}

export const experience = data.experience
export const practices = data.practices
export const recognition = data.recognition
export const projects = data.projects
export const caseStudy = data.caseStudy
export const stack = data.stack
export const certifications = data.certifications
export const offScreen = data.offScreen

export const links = {
  email: 'mailto:nikte.m@northeastern.edu',
  emailText: 'nikte.m@northeastern.edu',
  github: 'https://github.com/ManasNikte',
  linkedin: 'https://linkedin.com/in/manasnikte',
}

export const categories = ['Software & Systems', 'Data Engineering', 'Analytics & ML', 'BI & Dashboards'] as const

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
/** Whole-word match, so "R" doesn't match "Random Forest" and "SQL" doesn't match "MySQL". */
export function usesTech(p: Project, name: string) {
  const re = new RegExp(`(^|[^a-z0-9])${esc(name)}([^a-z0-9]|$)`, 'i')
  return p.tech.some((t) => re.test(t))
}
