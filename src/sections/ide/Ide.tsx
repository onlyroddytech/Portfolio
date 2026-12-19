import { motion, useInView, useReducedMotion } from 'motion/react'
import { useRef, useState } from 'react'
import { CtaLink, SectionIntro, SectionPanel } from '../../components/Section'
import { useReveal } from '../../components/stack/section-progress'
import { ide, type EditorId } from '../../content'
import { IdeWindow } from './IdeWindow'
import { useFlow } from './useFlow'

/** The IDE choice: two cards, the chosen one outlined in that IDE's accent. */
function EditorChooser({ value, onChange }: { value: EditorId; onChange: (editor: EditorId) => void }) {
  return (
    <div role="group" aria-label="Choose an IDE" className="grid max-w-xl grid-cols-2 gap-3">
      {ide.editors.map(({ id, name, detail }) => {
        const chosen = id === value
        const accent = id === 'vscode' ? 'border-brand' : 'border-neon'
        return (
          <button
            key={id}
            type="button"
            aria-pressed={chosen}
            onClick={() => onChange(id)}
            className={`flex items-center gap-3 border p-3 text-left transition-colors duration-300 sm:gap-4 sm:p-4 md:p-5 ${
              chosen ? `${accent} bg-white/4` : 'border-white/15 hover:border-white/35'
            }`}
          >
            <span className={`grid size-4 shrink-0 place-items-center border transition-colors duration-300 sm:size-5 ${chosen ? accent : 'border-white/30'}`}>
              {chosen && <span className={`size-2 sm:size-2.5 ${id === 'vscode' ? 'bg-brand' : 'bg-neon'}`} />}
            </span>
            <span className="min-w-0">
              <span className="block text-base font-medium sm:text-lg md:text-xl">{name}</span>
              <span className="block text-xs text-white/50 sm:text-sm">{detail}</span>
            </span>
          </button>
        )
      })}
    </div>
  )
}

/**
 * Seventh section: pick an IDE on the left; on the right it runs a small
 * SaaS whose APIs call each other to deliver a digital product. The demo
 * only plays while it is on screen, and stands still for reduced motion.
 */
export function Ide() {
  const [editor, setEditor] = useState<EditorId>('vscode')
  const windowRef = useRef<HTMLDivElement>(null)
  const onScreen = useInView(windowRef, { amount: 0.35 })
  const still = useReducedMotion() ?? false
  const flow = useFlow(onScreen, still)
  const chooserReveal = useReveal(1)
  const windowReveal = useReveal(2)
  const name = ide.editors.find((e) => e.id === editor)?.name

  return (
    <SectionPanel>
      <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-14">
        <div>
          <SectionIntro index={7} label="IDE" title={ide.title} lead={ide.lead} />
          <motion.div style={chooserReveal}>
            <EditorChooser value={editor} onChange={setEditor} />
            <CtaLink href={ide.github.href} label={ide.github.label} variant="outline" className="mt-6 px-6 py-3 text-base md:mt-8" />
          </motion.div>
        </div>

        <motion.div ref={windowRef} style={windowReveal}>
          <p className="sr-only">
            {`A demo in ${name}: an order from the RShopRefill store goes to the Roddy Labs API, which calls payments, suppliers, Roddy AI and delivery in turn, and the product reaches the customer.`}
          </p>
          <div aria-hidden>
            <IdeWindow editor={editor} flow={flow} />
          </div>
        </motion.div>
      </div>
    </SectionPanel>
  )
}
