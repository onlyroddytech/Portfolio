import '@fontsource-variable/space-grotesk'
import '@fontsource-variable/jetbrains-mono'
import 'lenis/dist/lenis.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../index.css'
import { CodeStorePage } from './CodeStorePage'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CodeStorePage />
  </StrictMode>,
)
