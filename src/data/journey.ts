// Places from the old site's timeline, in date order. Coordinates are city centres.
export type Entry = { kind: 'study' | 'work'; title: string; org: string; when: string }
export type Stop = {
  id: string
  place: string
  country: string
  when: string
  lat: number
  lon: number
  headline: string
  entries: Entry[]
  /** Projects built here, placed by when the build started (Manas's own project dates, not repo upload dates). */
  built?: { title: string; when: string }[]
  cities?: { name: string; lat: number; lon: number }[]
}

export const journey: Stop[] = [
  {
    id: 'mumbai',
    place: 'Mumbai',
    country: 'India',
    when: '2021 – 2025',
    lat: 19.076,
    lon: 72.8777,
    headline: 'A computer engineering degree and three years shipping to paying clients.',
    entries: [
      { kind: 'study', title: 'BE in Computer Engineering', org: 'University of Mumbai', when: 'Sep 2021 – May 2025' },
      { kind: 'work', title: 'Full Stack Developer', org: 'WitJab Technologies', when: 'Jan 2022 – Dec 2024' },
      { kind: 'work', title: 'Web Development Intern', org: 'Macksofy Technologies', when: 'Jun – Dec 2024' },
      { kind: 'work', title: 'Data Analyst', org: 'Nine Ninety Productions', when: 'Jan – Apr 2025' },
      { kind: 'work', title: 'Data Engineer', org: 'NM Infocom', when: 'Jan – Aug 2025' },
    ],
    built: [
      { title: 'NM Infocom CRM', when: 'Jun – Dec 2024' },
      { title: 'IR Recordings CRM', when: 'WitJab' },
      { title: 'FlickDrive CRM', when: 'WitJab' },
      { title: 'WitJab Portfolio Platform', when: 'WitJab' },
      { title: 'OvaCare – HealthGuard', when: 'Sep 2024 – May 2025' },
      { title: 'Evaraa Salon CRM', when: 'Jan – Feb 2025' },
      { title: 'Cat or Dog Classifier', when: 'Jan – Feb 2025' },
      { title: 'Washington EV Adoption', when: 'May – Jun 2025' },
      { title: 'Bike Sales Performance', when: 'Jul – Aug 2025' },
      { title: 'Human Resources Dashboard', when: 'Aug – Sep 2025' },
      { title: 'Bank Loan Report', when: 'Aug – Sep 2025' },
    ],
  },
  {
    id: 'boston',
    place: 'Boston',
    country: 'United States',
    when: 'Sep 2025',
    lat: 42.3601,
    lon: -71.0589,
    headline: 'Moved to the US to go deeper on data and AI systems.',
    entries: [
      { kind: 'study', title: 'MS in Business Analytics', org: "Northeastern University, D'Amore-McKim", when: 'Sep 2025 – Dec 2026' },
      { kind: 'work', title: 'Graduate Teaching Assistant', org: 'Northeastern EDGE', when: 'Sep 2025 – Dec 2026' },
    ],
    built: [
      { title: 'Diabetic Readmission Risk', when: 'Sep – Dec 2025' },
      { title: 'Movie Data Enrichment ETL', when: 'Sep – Dec 2025' },
    ],
  },
  {
    id: 'netherlands',
    place: 'Amsterdam · Rotterdam · The Hague',
    country: 'Netherlands',
    when: 'Feb – Mar 2026',
    lat: 52.2,
    lon: 4.6,
    headline: 'Global Field Study with Northeastern.',
    entries: [
      { kind: 'study', title: 'Global Field Study', org: 'Northeastern University', when: 'Feb – Mar 2026' },
      { kind: 'study', title: "LG Electronics' brand integration in Europe", org: 'Amsterdam', when: '' },
      { kind: 'study', title: 'Sustainable energy grids and floating farms', org: 'The Hague · Rotterdam', when: '' },
    ],
    cities: [
      { name: 'Amsterdam', lat: 52.3676, lon: 4.9041 },
      { name: 'The Hague', lat: 52.0705, lon: 4.3007 },
      { name: 'Rotterdam', lat: 51.9244, lon: 4.4777 },
    ],
  },
  {
    id: 'brussels',
    place: 'Brussels',
    country: 'Belgium',
    when: 'Feb – Mar 2026',
    lat: 50.8503,
    lon: 4.3517,
    headline: 'Same field study, across the border.',
    entries: [
      { kind: 'study', title: 'Industrial precision and supply chain management', org: 'Johnson & Johnson, Brussels', when: '' },
      { kind: 'study', title: 'Digital resilience in heritage industries', org: 'Field study', when: '' },
    ],
  },
  {
    id: 'boston-now',
    place: 'Boston',
    country: 'United States',
    when: 'Now',
    lat: 42.3601,
    lon: -71.0589,
    headline: 'Graduated December 2026. Open to full-time roles from February 2027.',
    entries: [
      { kind: 'work', title: 'RSO Proctor', org: 'Northeastern University', when: 'Aug – Dec 2026' },
      { kind: 'work', title: 'Graduate Teaching Assistant', org: 'Northeastern EDGE', when: 'Sep 2025 – Dec 2026' },
      { kind: 'study', title: 'MS in Business Analytics', org: 'Completed Dec 2026', when: '' },
    ],
    built: [
      { title: 'Olist E-Commerce Analytics', when: 'May – Jun 2026' },
      { title: 'Streaming Order Pipeline', when: 'Jun – Jul 2026' },
      { title: 'Client Services Ops Console', when: 'Jul – Aug 2026' },
      { title: 'Portfolio Genie, a RAG Chatbot', when: 'Jul – Aug 2026' },
      { title: 'NYC Taxi Lakehouse', when: 'Aug 2026' },
      { title: 'Computer-Use Automation System', when: 'Sep – Oct 2026' },
      { title: 'corn-nir-drift', when: 'Oct 2026' },
      { title: 'Job Autopilot', when: 'Oct 2026 – now' },
      { title: 'Heat Ledger', when: 'Fall 2026' },
      { title: 'Learning Auto Pilot', when: 'Dec 2026' },
    ],
  },
]

/** Map projection: equirectangular, with Mumbai at the world origin so the laptop starts there. */
export const MAP_K = 0.12
export const ORIGIN = { lat: journey[0].lat, lon: journey[0].lon }
export function project(lat: number, lon: number): [number, number] {
  return [(lon - ORIGIN.lon) * MAP_K, -(lat - ORIGIN.lat) * MAP_K]
}
