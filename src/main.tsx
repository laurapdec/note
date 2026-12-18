import '@fontsource-variable/bricolage-grotesque'
import './estilo.css'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { Nevasca } from './neve'

createRoot(document.getElementById('root')!).render(<><App /><Nevasca /></>)
