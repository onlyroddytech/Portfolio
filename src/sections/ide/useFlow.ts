import { useEffect, useRef, useState } from 'react'
import { DONE_STEP, STEPS, orderAt, type LogEntry } from './flow'

/** How long one call takes to cross the map, and the beats between. */
export const HOP_MS = 650
const STEP_PAUSE_MS = 420
const ORDER_PAUSE_MS = 1600

/** Terminal lines kept; the terminal shows as many of the newest as fit. */
const KEEP = 6

export type LogLine = LogEntry & { key: number; time: string }

export type FlowState = {
  /** Which order is going through, counted from 0. */
  order: number
  /** The step running, or -1 before the first order starts. */
  step: number
  /** The call on the wire within that step, or -1 between calls. */
  hop: number
  logs: LogLine[]
  /** Orders delivered since the page opened. */
  delivered: number
}

const clock = () => new Date().toTimeString().slice(0, 8)

const logLine = (order: number, step: number, key: number, time: string): LogLine => ({
  ...STEPS[step].log(orderAt(order), order),
  key,
  time,
})

/** What a still page shows: the first order, delivered, every line logged. */
const FINISHED: FlowState = {
  order: 0,
  step: DONE_STEP,
  hop: -1,
  logs: STEPS.map((_, step) => logLine(0, step, step, '')),
  delivered: 1,
}

const START: FlowState = { order: 0, step: -1, hop: -1, logs: [], delivered: 0 }

/**
 * Plays orders through the SaaS, one call at a time, while `running`. Stops
 * where it is when the section leaves the screen and picks up with the next
 * order when it comes back. With `still` (reduced motion) nothing moves.
 */
export function useFlow(running: boolean, still: boolean): FlowState {
  const [state, setState] = useState<FlowState>(START)
  const nextOrder = useRef(0)
  const nextKey = useRef(STEPS.length)

  useEffect(() => {
    if (!running || still) return
    let cancelled = false
    const timers = new Set<number>()
    const sleep = (ms: number) =>
      new Promise<void>((resolve) => {
        const id = window.setTimeout(() => {
          timers.delete(id)
          resolve()
        }, ms)
        timers.add(id)
      })

    const play = async () => {
      for (;;) {
        const order = nextOrder.current
        for (let step = 0; step < STEPS.length; step++) {
          const { hops } = STEPS[step]
          for (let hop = 0; hop < hops.length; hop++) {
            setState((s) => ({ ...s, order, step, hop }))
            await sleep(HOP_MS)
            if (cancelled) return
          }
          if (hops.length === 0) {
            setState((s) => ({ ...s, order, step, hop: -1 }))
            await sleep(STEP_PAUSE_MS)
            if (cancelled) return
          }
          const line = logLine(order, step, nextKey.current++, clock())
          setState((s) => ({
            ...s,
            hop: -1,
            logs: [...s.logs, line].slice(-KEEP),
            delivered: line.done ? s.delivered + 1 : s.delivered,
          }))
          await sleep(STEP_PAUSE_MS)
          if (cancelled) return
        }
        nextOrder.current = order + 1
        await sleep(ORDER_PAUSE_MS)
        if (cancelled) return
      }
    }

    void play()
    return () => {
      cancelled = true
      // A stopped order starts over from its first call next time.
      timers.forEach((id) => window.clearTimeout(id))
    }
  }, [running, still])

  return still ? FINISHED : state
}
