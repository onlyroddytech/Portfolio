import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, type Plugin } from 'vite'
import { codeStore } from './src/content.ts'

const page = (file: string) => fileURLToPath(new URL(file, import.meta.url))

const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/**
 * A page for every CodeStore kit at /codestore/<slug>/, all from one
 * template (codestore/product/index.html). The dev server answers each
 * kit's address with it; the build copies it into each kit's folder, at the
 * same depth so its relative links still work, with the kit's own title.
 */
function kitPages(): Plugin {
  const slugs = new Set(codeStore.kits.map((kit) => kit.slug))
  let outDir = ''
  let building = false

  return {
    name: 'codestore-kit-pages',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir)
      building = config.command === 'build'
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const match = req.url?.match(/^\/codestore\/([a-z0-9-]+)(\/?)(\?.*)?$/)
        if (!match || !slugs.has(match[1])) return next()
        // Without the slash, relative links would point one folder too high.
        if (!match[2]) {
          res.writeHead(301, { Location: `/codestore/${match[1]}/${match[3] ?? ''}` })
          return res.end()
        }
        req.url = `/codestore/product/${match[3] ?? ''}`
        next()
      })
    },
    closeBundle() {
      if (!building) return
      const template = path.join(outDir, 'codestore', 'product', 'index.html')
      if (!fs.existsSync(template)) return
      const html = fs.readFileSync(template, 'utf8')
      for (const kit of codeStore.kits) {
        const dir = path.join(outDir, 'codestore', kit.slug)
        fs.mkdirSync(dir, { recursive: true })
        fs.writeFileSync(
          path.join(dir, 'index.html'),
          html
            .replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(kit.name)} · CodeStore · Divine Ofeh</title>`)
            .replace(/(<meta name="description" content=")[^"]*/, `$1${escapeHtml(kit.summary)}`),
        )
      }
      // Only the copies are served; the template itself isn't a page.
      fs.rmSync(path.dirname(template), { recursive: true })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  // Relative asset paths, so the built site works from a domain's root or any folder under it.
  base: './',
  plugins: [react(), tailwindcss(), kitPages()],
  build: {
    // Each page is its own HTML file, so it has a real address on any static host: /codestore/.
    rolldownOptions: {
      input: {
        main: page('index.html'),
        codestore: page('codestore/index.html'),
        kit: page('codestore/product/index.html'),
      },
    },
    // The 3D hands (three.js, about 550 kB) load on their own after the page is up.
    chunkSizeWarningLimit: 600,
  },
})
