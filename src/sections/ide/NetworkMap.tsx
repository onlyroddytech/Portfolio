import { motion } from 'motion/react'
import { DONE_STEP, EDGES, NODES, STEPS, type NodeId } from './flow'
import { HOP_MS, type FlowState } from './useFlow'

const NODE_IDS = Object.keys(NODES) as NodeId[]

/**
 * The services and the wires between them. The call on the wire runs along
 * its wire as a small square: requests in the IDE's accent, replies white.
 * Positions are percentages, so the lines, the squares and the boxes all
 * share one frame at any size.
 */
export function NetworkMap({ flow }: { flow: FlowState }) {
  const hop = flow.step >= 0 && flow.hop >= 0 ? STEPS[flow.step].hops[flow.hop] : undefined
  const delivered = flow.step === DONE_STEP
  const onWire = (a: NodeId, b: NodeId) => !!hop && ((hop.from === a && hop.to === b) || (hop.from === b && hop.to === a))
  const lit = (id: NodeId) => (!!hop && (hop.from === id || hop.to === id)) || (delivered && id === 'customer')

  return (
    <div className="relative h-48 sm:h-44">
      <div className="absolute inset-x-6 inset-y-5 sm:inset-x-10">
        <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
          {EDGES.map(([a, b]) => (
            <line
              key={`${a}-${b}`}
              x1={NODES[a].x}
              y1={NODES[a].y}
              x2={NODES[b].x}
              y2={NODES[b].y}
              vectorEffect="non-scaling-stroke"
              className={`transition-[stroke] duration-300 ${onWire(a, b) ? 'stroke-(--accent)' : 'stroke-white/15'}`}
            />
          ))}
        </svg>

        {hop && (
          <motion.span
            // A new square for every call, starting at the caller.
            key={`${flow.order}-${flow.step}-${flow.hop}`}
            className={`absolute z-10 size-2 -translate-x-1/2 -translate-y-1/2 ${hop.reply ? 'bg-white' : 'bg-(--accent)'}`}
            initial={{ left: `${NODES[hop.from].x}%`, top: `${NODES[hop.from].y}%` }}
            animate={{ left: `${NODES[hop.to].x}%`, top: `${NODES[hop.to].y}%` }}
            transition={{ duration: (HOP_MS * 0.85) / 1000, ease: [0.65, 0, 0.35, 1] }}
          />
        )}

        {NODE_IDS.map((id) => (
          <span
            key={id}
            style={{ left: `${NODES[id].x}%`, top: `${NODES[id].y}%` }}
            className={`absolute z-20 -translate-x-1/2 -translate-y-1/2 border bg-ink px-1.5 py-0.5 text-[10px] whitespace-nowrap transition-colors duration-300 sm:px-2 sm:py-1 sm:text-[11px] ${
              lit(id)
                ? 'border-(--accent) text-white'
                : id === 'gateway'
                  ? 'border-white/30 text-white/85'
                  : 'border-white/15 text-white/50'
            }`}
          >
            {NODES[id].label}
            {id === 'customer' && delivered && <span className="text-(--accent)"> ✓</span>}
          </span>
        ))}
      </div>
    </div>
  )
}
