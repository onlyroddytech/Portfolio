import { AnimatePresence, motion } from 'motion/react'
import type { CSSProperties, ReactNode } from 'react'
import { ide, type EditorId } from '../../content'
import { CODE, DONE_STEP, STEPS, TASKS } from './flow'
import { NetworkMap } from './NetworkMap'
import { SidePanel, Sparkle } from './SidePanel'
import type { FlowState } from './useFlow'

/** Each IDE gets one of the site's two accents: VS Code the blue, Antigravity the cyan. */
const ACCENT: Record<EditorId, string> = {
  vscode: 'var(--color-brand)',
  antigravity: 'var(--color-neon)',
}

const KEYWORD = /^(?:export|async|function|await|const|return)$/
const TOKENS = /(\b(?:export|async|function|await|const|return)\b|'[^']*'|\b[a-z][A-Za-z]*(?=\())/

/** Just enough colour to read as code: keywords, strings, calls. */
function highlight(line: string): ReactNode[] {
  return line.split(TOKENS).map((part, i) => {
    if (!part) return null
    // split() puts the matched tokens at odd places.
    const kind = i % 2 === 0 ? 'text-white/55' : KEYWORD.test(part) ? 'text-(--accent)' : part.startsWith("'") ? 'text-brand-soft' : 'text-white'
    return (
      <span key={i} className={`${kind} transition-colors duration-300`}>
        {part}
      </span>
    )
  })
}

function CodePane({ flow }: { flow: FlowState }) {
  const activeLine = flow.step >= 0 ? STEPS[flow.step].line : 0

  return (
    <div className="overflow-x-auto py-2 text-[10px] leading-4.5 sm:text-xs sm:leading-5">
      {CODE.map((text, i) => {
        const active = activeLine === i + 1
        return (
          <div key={i} className={`relative flex pr-4 transition-colors duration-300 ${active ? 'bg-white/5' : ''}`}>
            <span className={`absolute inset-y-0 left-0 w-0.5 transition-colors duration-300 ${active ? 'bg-(--accent)' : ''}`} />
            <span className={`w-8 shrink-0 pr-3 text-right select-none sm:w-10 ${active ? 'text-white/80' : 'text-white/25'}`}>{i + 1}</span>
            <span className="whitespace-pre">
              {highlight(text)}
              {active && <span className="ml-px inline-block h-[1.1em] w-0.5 translate-y-[0.2em] bg-(--accent) motion-safe:animate-blink" />}
            </span>
          </div>
        )
      })}
    </div>
  )
}

/** A thin bar naming the pane below it. */
function PaneBar({ children, live }: { children: ReactNode; live?: boolean }) {
  return (
    <div className="flex h-7 items-center border-y border-white/10 px-3 text-[10px] text-white/45">
      {children}
      {live && (
        <span className="ml-auto flex items-center gap-1.5 text-(--accent)">
          <span className="size-1.5 rounded-full bg-current motion-safe:animate-blink" />
          live
        </span>
      )}
    </div>
  )
}

function Terminal({ flow }: { flow: FlowState }) {
  return (
    <div>
      <div className="flex h-7 items-center gap-4 border-b border-white/10 px-3 text-[10px] tracking-[0.14em] uppercase">
        <span className="text-white/30">Problems</span>
        <span className="hidden text-white/30 sm:inline">Output</span>
        <span className="flex h-full items-center border-b border-(--accent) text-white/80">Terminal</span>
      </div>
      {/* Newest line at the bottom; older ones scroll off the top. Exactly 3 lines tall (4 from sm), plus the padding. */}
      <ol className="flex h-15.5 flex-col justify-end overflow-hidden px-3 pb-2 text-[10px] leading-4.5 sm:h-20 sm:text-[11px]">
        <AnimatePresence initial={false} mode="popLayout">
          {flow.logs.map((line) => (
            <motion.li
              key={line.key}
              layout="position"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="flex whitespace-nowrap"
            >
              {line.done ? (
                <span className="truncate text-(--accent)">✓ {line.note}</span>
              ) : (
                <>
                  {line.time && <span className="hidden w-[9ch] shrink-0 text-white/25 sm:inline">{line.time}</span>}
                  <span className="w-[17ch] shrink-0 text-white/80">{line.call}</span>
                  <span className="w-[4ch] shrink-0 text-(--accent)">{line.status}</span>
                  <span className="min-w-0 flex-1 truncate text-white/50">{line.note}</span>
                  {line.ms !== undefined && <span className="hidden shrink-0 pl-2 text-white/25 sm:inline">{line.ms}ms</span>}
                </>
              )}
            </motion.li>
          ))}
        </AnimatePresence>
      </ol>
    </div>
  )
}

/** Small git-branch glyph for the status bar. */
function BranchIcon() {
  return (
    <svg aria-hidden viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" className="size-3">
      <circle cx="5" cy="3.5" r="1.5" />
      <circle cx="5" cy="12.5" r="1.5" />
      <circle cx="11" cy="5" r="1.5" />
      <path d="M5 5v6M11 6.5c0 3-6 2.5-6 4.5" />
    </svg>
  )
}

/**
 * The right side of the IDE section: an editor window running the SaaS demo.
 * The side panel (wide screens) and a line above the code (narrow ones)
 * change with the IDE; the code, the map and the terminal stay the same.
 */
export function IdeWindow({ editor, flow }: { editor: EditorId; flow: FlowState }) {
  const name = ide.editors.find((e) => e.id === editor)?.name
  const task = flow.step >= 0 && flow.step < DONE_STEP ? TASKS[flow.step] : flow.step === DONE_STEP ? 'delivered' : 'waiting'

  return (
    <div style={{ '--accent': ACCENT[editor] } as CSSProperties} className="border border-white/15 bg-ink font-mono">
      {/* Title bar */}
      <div className="relative flex h-9 items-center border-b border-white/10 px-3">
        <span className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-white/15" />
          <span className="size-2.5 rounded-full bg-white/15" />
          <span className="size-2.5 rounded-full bg-white/15" />
        </span>
        <span className="pointer-events-none absolute inset-x-0 text-center text-[11px] text-white/45">
          deliver.ts<span className="hidden sm:inline"> · roddy-saas</span>
        </span>
        <span className="ml-auto text-[10px] tracking-[0.16em] text-(--accent) uppercase transition-colors duration-300">{name}</span>
      </div>

      <div className="flex">
        <div className="hidden w-60 shrink-0 border-r border-white/10 lg:block">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={editor} className="h-full" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
              <SidePanel editor={editor} flow={flow} />
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="min-w-0 flex-1">
          {/* Narrow screens have no side panel: one line stands in for it. */}
          <div className="flex h-7 items-center gap-2 border-b border-white/10 px-3 text-[10px] text-white/45 lg:hidden">
            {editor === 'vscode' ? (
              <span>roddy-saas › src › deliver.ts</span>
            ) : (
              <>
                <Sparkle className="size-3 text-(--accent)" />
                <span>agent: {task}</span>
              </>
            )}
          </div>

          {/* Editor tabs */}
          <div className="flex h-8 items-stretch border-b border-white/10 text-[11px]">
            <span className="flex items-center border-t-2 border-r border-t-(--accent) border-r-white/10 bg-white/4 px-4 text-white transition-colors duration-300">deliver.ts</span>
            <span className="flex items-center border-r border-white/10 px-4 text-white/35">types.ts</span>
          </div>

          <CodePane flow={flow} />
          <PaneBar live>network.map</PaneBar>
          <NetworkMap flow={flow} />
          <div className="border-t border-white/10">
            <Terminal flow={flow} />
          </div>
        </div>
      </div>

      {/* Status bar */}
      <div className="flex h-6 items-center gap-4 border-t border-white/10 px-3 text-[10px] text-white/45">
        <span className="flex items-center gap-1.5">
          <BranchIcon />
          main
        </span>
        <span className="hidden sm:inline">{editor === 'vscode' ? '0 problems' : '1 agent working'}</span>
        <span className="ml-auto">{flow.delivered} delivered</span>
        <span className="hidden sm:inline">TypeScript</span>
      </div>
    </div>
  )
}
