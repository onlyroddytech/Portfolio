import '@fontsource-variable/space-grotesk'
import '@fontsource-variable/jetbrains-mono'
import 'lenis/dist/lenis.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../index.css'
import { KitPage } from './KitPage'

// The kit is the last folder in the address: /codestore/saas-starter/ → "saas-starter".
const slug = window.location.pathname.split('/').filter(Boolean).at(-1) ?? ''

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <KitPage slug={slug} />
  </StrictMode>,
)
