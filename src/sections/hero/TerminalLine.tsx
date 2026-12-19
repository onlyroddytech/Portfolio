import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'

type Entry = { command: string; output: string }

type TerminalLineProps = {
  /** Played in order, then from the top again. */
  entries: Entry[]
  /** Milliseconds before the first command starts typing. */
  delay: number
}

/** How long each answer stays before the line clears, in milliseconds. */
const HOLD = 2600

/**
 * A one-line terminal: a command types itself out, its answer appears next
 * to a blinking cursor, then the line is erased and the next command types.
 */
export function TerminalLine({ entries, delay }: TerminalLineProps) {
  const reduceMotion = useReducedMotion()
  const [state, setState] = useState({ entry: 0, typed: 0, answered: false })

  useEffect(() => {
    if (reduceMotion || entries.length === 0) return
    let timer = 0
    let entry = 0
    let typed = 0
    const after = (ms: number, next: () => void) => {
      timer = window.setTimeout(next, ms)
    }
    const show = (answered: boolean) => setState({ entry, typed, answered })

    // Uneven key timing reads as a person typing.
    const type = () => {
      typed += 1
      show(false)
      if (typed < entries[entry].command.length) after(70 + Math.random() * 70, type)
      else after(450, answer)
    }
    const answer = () => {
      show(true)
      after(HOLD, erase)
    }
    // Backspace quickly, then move on to the next command.
    const erase = () => {
      typed -= 1
      show(false)
      if (typed > 0) return after(28, erase)
      entry = (entry + 1) % entries.length
      after(500, type)
    }

    after(delay, type)
    return () => window.clearTimeout(timer)
  }, [entries, delay, reduceMotion])

  // Reduced motion: the first command and its answer, still.
  const { command, output } = entries[reduceMotion ? 0 : state.entry] ?? { command: '', output: '' }
  const shown = reduceMotion ? command.length : state.typed
  const done = reduceMotion || state.answered

  return (
    <motion.p
      className="font-mono text-sm whitespace-nowrap md:text-base"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6, delay: delay / 1000 - 0.4 }}
    >
      <span className="sr-only">
        {entries.map((e) => `${e.command}: ${e.output}.`).join(' ')}
      </span>
      <span aria-hidden>
        <span className="text-white/35">$ </span>
        <span className="text-white/75">{command.slice(0, shown)}</span>
        {done && <span className="ml-3 text-neon">{output}</span>}
        {/* Solid while keys are going, blinking while it waits, like a real cursor. */}
        <span
          className={`ml-1 inline-block h-[1.1em] w-[0.55em] translate-y-[0.2em] bg-neon ${done ? 'animate-blink motion-reduce:animate-none' : ''}`}
        />
      </span>
    </motion.p>
  )
}
