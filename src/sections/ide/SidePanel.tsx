import type { EditorId } from '../../content'
import { DONE_STEP, STEPS, TASKS, orderAt } from './flow'
import type { FlowState } from './useFlow'

/** A small four-pointed star: the agent's mark. */
export function Sparkle({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className={className}>
      <path fill="currentColor" d="M8 0c.6 4.2 3.8 7.4 8 8-4.2.6-7.4 3.8-8 8-.6-4.2-3.8-7.4-8-8 4.2-.6 7.4-3.8 8-8z" />
    </svg>
  )
}

const panelLabel = 'px-3 py-2.5 text-[10px] tracking-[0.16em] text-white/40 uppercase'

/* VS Code ------------------------------------------------------------------ */

const TREE = [
  { name: 'roddy-saas', depth: 0, folder: true },
  { name: 'src', depth: 1, folder: true },
  { name: 'apis', depth: 2, folder: true },
  { name: 'payments.ts', depth: 3 },
  { name: 'suppliers.ts', depth: 3 },
  { name: 'roddy-ai.ts', depth: 3 },
  { name: 'delivery.ts', depth: 3 },
  { name: 'deliver.ts', depth: 2 },
  { name: 'types.ts', depth: 2 },
  { name: 'package.json', depth: 1 },
  { name: 'README.md', depth: 1 },
]

/** Files, search, source control, extensions: drawn as simple outlines. */
const ACTIVITY_ICONS = [
  'M4 2h6l4 4v9H4zM10 2v4h4',
  'M7 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM10 10l4 4',
  'M5 3v10M5 13a1.5 1.5 0 1 0 0 .1M5 3a1.5 1.5 0 1 0 0 .1M11 5a1.5 1.5 0 1 0 0 .1M11 6.5c0 3-6 2-6 5',
  'M3 3h4v4H3zM9 3h4v4H9zM3 9h4v4H3zM9.5 9.5h3v3h-3z',
]

function Explorer({ flow }: { flow: FlowState }) {
  // The file whose API is being called right now.
  const calling = flow.step >= 0 && flow.hop >= 0 ? STEPS[flow.step].file : undefined

  return (
    <div className="flex h-full">
      <div className="flex w-11 shrink-0 flex-col items-center gap-4 border-r border-white/10 pt-3">
        {ACTIVITY_ICONS.map((d, i) => (
          <span key={d} className="relative flex w-full justify-center">
            {i === 0 && <span className="absolute inset-y-0 left-0 w-0.5 bg-(--accent)" />}
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2" className={`size-4 ${i === 0 ? 'text-white' : 'text-white/30'}`}>
              <path d={d} />
            </svg>
          </span>
        ))}
      </div>
      <div className="min-w-0 flex-1">
        <p className={panelLabel}>Explorer</p>
        <ul className="text-[11px] leading-6">
          {TREE.map(({ name, depth, folder }) => {
            const open = name === 'deliver.ts'
            const busy = name === calling
            return (
              <li
                key={name}
                style={{ paddingLeft: 10 + depth * 10 }}
                className={`flex items-center gap-1.5 pr-3 transition-colors duration-300 ${
                  open ? 'bg-white/6 text-white' : busy ? 'text-(--accent)' : folder ? 'text-white/60' : 'text-white/40'
                }`}
              >
                <span className="w-2 shrink-0 text-white/30">{folder ? '▾' : ''}</span>
                <span className="truncate">{name}</span>
                {busy && <span className="ml-auto size-1.5 shrink-0 rounded-full bg-(--accent)" />}
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}

/* Antigravity -------------------------------------------------------------- */

function Agent({ flow }: { flow: FlowState }) {
  const order = orderAt(flow.order)
  const started = flow.step >= 0
  const delivered = flow.step === DONE_STEP

  return (
    <div className="flex h-full flex-col">
      <p className={panelLabel}>Agent Manager</p>
      <div className="mx-3 border border-white/10 px-3 py-2 font-sans text-xs leading-snug text-white/70">
        <span className="mb-1 block font-mono text-[10px] text-white/35">you</span>
        Deliver every new order, end to end.
      </div>
      <div className="mt-4 px-3">
        <p className="flex items-center gap-2 text-[11px] text-white/80">
          <Sparkle className="size-3 text-(--accent)" />
          agent
          <span className="ml-auto text-white/35">{started ? order.id : 'waiting'}</span>
        </p>
        <ul className="mt-3 space-y-2 font-sans text-xs">
          {TASKS.map((task, i) => {
            const done = started && flow.step > i
            const now = started && flow.step === i
            return (
              <li key={task} className={`flex items-center gap-2.5 transition-colors duration-300 ${done ? 'text-white/70' : now ? 'text-white' : 'text-white/30'}`}>
                <span className="grid size-3.5 shrink-0 place-items-center border border-current text-[9px] leading-none">
                  {done ? '✓' : now ? <span className="size-1.5 bg-(--accent) motion-safe:animate-blink" /> : null}
                </span>
                {task}
              </li>
            )
          })}
        </ul>
        <p className={`mt-4 text-[11px] transition-colors duration-300 ${delivered ? 'text-(--accent)' : 'text-white/35'}`}>
          {delivered ? `✓ delivered ${order.item}` : started ? 'working…' : 'watching for orders'}
        </p>
      </div>
    </div>
  )
}

/** The panel beside the editor: VS Code's file explorer, or Antigravity's agent at work. */
export function SidePanel({ editor, flow }: { editor: EditorId; flow: FlowState }) {
  return editor === 'vscode' ? <Explorer flow={flow} /> : <Agent flow={flow} />
}
