/**
 * The DO mark: the same drawing as public/favicon.svg, minus its black tile.
 * A geometric D, and an O drawn as the hero's neon ring with a gap at the top
 * and a bright core. Inside a link with the `group` class, hovering spins the
 * ring half a turn and lights the core.
 */
export function Logo({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="6 17 54 30" className={className}>
      <path fill="#fff" fillRule="evenodd" d="M6 17h8a15 15 0 0 1 0 30H6zM12 23h2a9 9 0 0 1 0 18h-2z" />
      <g className="origin-center transition-[rotate] duration-700 ease-out-expo [transform-box:fill-box] group-hover:rotate-180">
        {/* Starts at the top (rotated -90°); the dash pattern leaves a small gap there. */}
        <circle
          cx="46"
          cy="32"
          r="11.5"
          fill="none"
          stroke="var(--color-neon)"
          strokeWidth="4.5"
          pathLength={100}
          strokeDasharray="95 5"
          strokeDashoffset="97.5"
          transform="rotate(-90 46 32)"
        />
        <circle cx="46" cy="32" r="3" className="fill-white transition-colors duration-500 group-hover:fill-neon" />
      </g>
    </svg>
  )
}
