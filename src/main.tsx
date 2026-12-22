import { createRoot } from 'react-dom/client'
import '@fontsource-variable/geist'
import '@fontsource-variable/geist-mono'
import './styles/site.css'
import App from './App'
import { startSmoothScroll } from './lib/smoothScroll'

// No StrictMode: drei's <Html> mounts its own React root in a layout effect, and
// StrictMode's double mount in React 19 tears that root down, leaving the laptop screen empty.
createRoot(document.getElementById('root')!).render(<App />)
startSmoothScroll()
