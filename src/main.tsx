import { createRoot } from 'react-dom/client'
import '@fontsource-variable/space-grotesk'
import '@fontsource-variable/manrope'
import './styles/index.css'
import App from './App'
import { useCampusStore } from './store/useCampusStore'

if (import.meta.env.DEV) {
  ;(window as unknown as { __campusStore?: typeof useCampusStore }).__campusStore = useCampusStore
}

createRoot(document.getElementById('root')!).render(<App />)
