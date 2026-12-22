// Brand marks from Simple Icons (CC0). Brands that asked Simple Icons to remove their logo
// (AWS, Azure, Tableau, Power BI, Excel, Salesforce, dbt, Playwright, Alteryx, Redpanda, Chroma,
// XGBoost) get a lettered badge instead, never a redrawn logo.
import {
  siApacheairflow,
  siApachekafka,
  siApachespark,
  siBootstrap,
  siClaude,
  siDatabricks,
  siDjango,
  siDocker,
  siDuckdb,
  siExpress,
  siFastapi,
  siFlask,
  siGit,
  siGooglegemini,
  siJavascript,
  siJira,
  siLangchain,
  siLooker,
  siMongodb,
  siMysql,
  siNodedotjs,
  siNumpy,
  siPandas,
  siPhp,
  siPostgresql,
  siPostman,
  siPython,
  siPytorch,
  siR,
  siReact,
  siScikitlearn,
  siScipy,
  siSnowflake,
  siSqlite,
  siStreamlit,
  siSupabase,
  siTensorflow,
} from 'simple-icons'

export type Logo = { name: string; hex: string; path?: string; mono?: string }

const icon = (name: string, i: { hex: string; path: string }): Logo => ({ name, hex: `#${i.hex}`, path: i.path })
const mono = (name: string, letters: string, hex: string): Logo => ({ name, hex, mono: letters })

export const LOGOS: Record<string, Logo> = {
  Python: icon('Python', siPython),
  JavaScript: icon('JavaScript', siJavascript),
  PHP: icon('PHP', siPhp),
  MySQL: icon('MySQL', siMysql),
  React: icon('React', siReact),
  'Node.js': icon('Node.js', siNodedotjs),
  Express: icon('Express', siExpress),
  MongoDB: icon('MongoDB', siMongodb),
  Flask: icon('Flask', siFlask),
  Django: icon('Django', siDjango),
  Bootstrap: icon('Bootstrap', siBootstrap),
  Git: icon('Git', siGit),
  'scikit-learn': icon('scikit-learn', siScikitlearn),
  TensorFlow: icon('TensorFlow', siTensorflow),
  Postman: icon('Postman', siPostman),
  Jira: icon('Jira', siJira),
  AWS: mono('AWS', 'aws', '#FF9900'),
  Tableau: mono('Tableau', 'Tb', '#E97627'),
  Excel: mono('Excel', 'X', '#217346'),
  R: icon('R', siR),
  pandas: icon('pandas', siPandas),
  NumPy: icon('NumPy', siNumpy),
  'Power BI': mono('Power BI', 'BI', '#F2C811'),
  Alteryx: mono('Alteryx', 'Ax', '#0078C0'),
  XGBoost: mono('XGBoost', 'XG', '#1BA1E2'),
  Looker: icon('Looker', siLooker),
  Salesforce: mono('Salesforce', 'SF', '#00A1E0'),
  dbt: mono('dbt', 'dbt', '#FF694B'),
  Snowflake: icon('Snowflake', siSnowflake),
  Databricks: icon('Databricks', siDatabricks),
  PySpark: icon('PySpark', siApachespark),
  Kafka: icon('Kafka', siApachekafka),
  Redpanda: mono('Redpanda', 'Rp', '#E2401B'),
  DuckDB: icon('DuckDB', siDuckdb),
  Docker: icon('Docker', siDocker),
  Airflow: icon('Airflow', siApacheairflow),
  Azure: mono('Azure', 'Az', '#0078D4'),
  LangChain: icon('LangChain', siLangchain),
  Chroma: mono('Chroma', 'Ch', '#FF6446'),
  Streamlit: icon('Streamlit', siStreamlit),
  'Claude API': icon('Claude API', siClaude),
  Playwright: mono('Playwright', 'Pw', '#2EAD33'),
  Supabase: icon('Supabase', siSupabase),
  PyTorch: icon('PyTorch', siPytorch),
  SciPy: icon('SciPy', siScipy),
  FastAPI: icon('FastAPI', siFastapi),
  PostgreSQL: icon('PostgreSQL', siPostgresql),
  SQLite: icon('SQLite', siSqlite),
  Gemini: icon('Gemini', siGooglegemini),
}

/** What was picked up at each stop of the journey, from the roles, projects and certificates there. */
export const LEARNED: Record<string, string[]> = {
  mumbai: [
    'Python', 'JavaScript', 'PHP', 'MySQL', 'React', 'Node.js', 'Express', 'MongoDB', 'Flask', 'Django', 'Bootstrap',
    'Git', 'scikit-learn', 'TensorFlow', 'AWS', 'Tableau', 'Excel', 'Postman', 'Jira',
  ],
  boston: ['R', 'pandas', 'NumPy', 'Power BI', 'Alteryx', 'XGBoost', 'Looker'],
  netherlands: [],
  brussels: [],
  'boston-now': [
    'Salesforce', 'dbt', 'Snowflake', 'Databricks', 'PySpark', 'Kafka', 'Redpanda', 'DuckDB', 'Docker', 'Airflow', 'Azure',
    'LangChain', 'Chroma', 'Streamlit', 'Claude API', 'Playwright', 'Supabase', 'PyTorch', 'SciPy', 'FastAPI',
    'PostgreSQL', 'SQLite', 'Gemini',
  ],
}

function luminance(hex: string) {
  const n = parseInt(hex.slice(1), 16)
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}
/** Dark marks sit on a light tile, light marks on a dark one, so every logo stays legible. */
export const tileFor = (l: Logo) => (luminance(l.hex) > 0.45 ? 'dark' : 'light')
