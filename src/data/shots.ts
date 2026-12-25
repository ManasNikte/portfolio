// Screenshots from the projects' own GitHub repositories (github.com/ManasNikte/<repo>),
// resized into public/shots. Evaraa and NM Infocom are screenshots of their live public sites;
// OvaCare and the newer NYC Taxi images come from Manas's LinkedIn projects page.
export type Shot = { src: string; alt: string; w: number; h: number; tall?: boolean; art?: boolean }

const s = (src: string, alt: string, w: number, h: number): Shot => ({ src: `/shots/${src}`, alt, w, h, tall: h / w > 1.3 })

export const shots: Record<string, Shot[]> = {
  'Heat Ledger': [
    s('hl-laptop-inbox.jpg', "Heat Ledger's Today view: each plant's overnight findings, with one alert waiting for the manager to send, edit or hold", 1600, 1000),
    s('hl-laptop-modelhealth-rooms.jpg', 'Model health for every cold room: the model and the rule compared night by night', 1600, 1000),
    s('hl-laptop-how.jpg', 'How it works: one night, step by step, from files arriving to a person deciding', 1600, 977),
    s('hl-email-job-phone-dark.jpg', 'An alert job as it arrives on a phone', 1600, 3011),
  ],
  'Job Autopilot': [
    s('job-autopilot-dashboard.jpg', 'Job Autopilot dashboard', 1600, 3025),
    s('job-autopilot-charts.jpg', 'Weekly charts of the application pipeline', 1600, 634),
    s('job-autopilot-assessments.jpg', 'Assessments page', 1600, 1000),
  ],
  // Live site (manasnikte.github.io/interviewmax) captured in its dark theme with demo progress (local profile).
  'InterviewMax': [
    s('im-lesson.jpg', "A lesson's own narrated 3D video: cyclic sort, with chapters and the viewer's watermark", 1600, 1000),
    s('im-code.jpg', 'The LeetCode-style code step: problem, examples, and an editor whose submission passed every hidden test', 1600, 1000),
    s('im-dashboard.jpg', "Dashboard: this week's lessons, the weekly goal, my courses and study activity", 1600, 1000),
    s('im-courses.jpg', 'Seven courses of 20 lessons each, with the ones in my plan marked', 1600, 1000),
    s('im-assignment.jpg', 'An assignment: numbered steps, what to hand in, a starter template and answers hidden until opened', 1600, 1000),
  ],
  'Portfolio Genie, a RAG Chatbot': [
    s('rag-app.jpg', 'Portfolio Genie answering a question with cited sources', 1600, 800),
    s('rag-architecture.jpg', 'Retrieval architecture', 557, 1359),
  ],
  'NYC Taxi Lakehouse': [
    s('nyc-dashboard-v2.jpg', 'Taxi Medallion Insights: payment mix and top pickup zones by revenue in a Databricks AI/BI dashboard', 1600, 775),
    s('nyc-architecture-v2.jpg', 'Bronze, silver and gold medallion architecture orchestrated by Databricks Workflows', 1600, 1150),
    s('nyc-workflow.jpg', 'The taxi_medallion_pipeline workflow run: bronze ingestion, silver cleaning and gold aggregates, all succeeded', 1600, 823),
  ],
  'OvaCare – HealthGuard': [
    s('ova-user.jpg', 'Patient dashboard: period tracker, PCOS assessment result and doctor finder', 1600, 792),
    s('ova-doctor.jpg', 'Doctor dashboard with patients, appointments and PCOS test statistics', 1600, 792),
    s('ova-admin.jpg', 'Admin dashboard with users, doctors, blogs and platform-wide test statistics', 1600, 792),
    s('ova-home.jpg', 'OvaCare HealthGuard landing page', 1600, 792),
  ],
  'Evaraa Salon CRM': [
    s('evaraa-home.jpg', "Evaraa Relaxation Salon's live site, built and run through WitJab", 1440, 900),
    s('evaraa-about.jpg', 'About section of the Evaraa site, with appointment booking', 1440, 900),
  ],
  'NM Infocom CRM': [
    s('nminfocom-home.jpg', "NM Infocom's live site", 1440, 900),
    s('nminfocom-services.jpg', 'Services overview on the NM Infocom site', 1440, 900),
  ],
  'Bank Loan Report': [s('bank-loan.jpg', 'Bank loan Excel dashboard', 1600, 799)],
  'Bike Sales Performance': [s('bike-sales.jpg', 'Bike sales Tableau dashboard', 1600, 856)],
  'Washington EV Adoption': [s('wa-ev.jpg', 'Washington EV adoption Tableau dashboard', 1600, 906)],
  'Human Resources Dashboard': [s('hr-dashboard.jpg', 'HR summary Tableau dashboard', 1600, 913)],
}

// Projects with no screenshot get a drawn cover instead (scripts/make-art.py): a diagram of the system
// built only from that project's documented figures.
const a = (slug: string, alt: string): Shot => ({ src: `/art/${slug}.svg`, alt, w: 1600, h: 900, art: true })

export const art: Record<string, Shot> = {
  'corn-nir-drift': a('corn-nir-drift', 'Simulated drift: a static model\'s moisture error climbs to 1.48 while the monitored model recalibrates five times and holds at 0.24'),
  'Computer-Use Automation System': a('computer-use', 'Discover, record, approve, replay: a 12-step deterministic replay and its result contract'),
  'Streaming Order Pipeline': a('streaming', 'Producer to Redpanda to a validating consumer, with good events in DuckDB and rejects in a dead-letter table'),
  'Olist E-Commerce Analytics': a('olist', 'Order-item star schema with three dimensions, dbt layers, and 33 passing tests'),
  'Diabetic Readmission Risk': a('diabetic', '30-day readmission rates: 11% average, 21% for a risk score of 4 or more'),
  'Client Services Ops Console': a('salesforce', 'Four-object Salesforce data model with three permission sets'),
  'Movie Data Enrichment ETL': a('movies', 'Seven-tool Alteryx workflow; 492 of 500 films matched; run time down from about 57 to 5 seconds'),
  'Cat or Dog Classifier': a('catdog', 'A small convolutional network classifying cats and dogs at 78.8% test accuracy'),
  'IR Recordings CRM': a('ir-recordings', 'Illustration of the studio booking week view'),
  'FlickDrive CRM': a('flickdrive', 'Illustration of the shoot-to-approval pipeline board'),
  'WitJab Portfolio Platform': a('witjab', 'Illustration of the public site and its admin dashboard'),
}

/** A real screenshot when there is one, otherwise the drawn cover. */
export const shotFor = (title: string): Shot | undefined => shots[title]?.[0] ?? art[title]
/** Every image for the project dialog's gallery. */
export const galleryFor = (title: string): Shot[] => shots[title] ?? (art[title] ? [art[title]] : [])
export const hasScreenshot = (title: string) => !!shots[title]?.length
