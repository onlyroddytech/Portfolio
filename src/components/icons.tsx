type IconProps = { className?: string }

export function CheckIcon({ className }: IconProps) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" className={className}>
      <path d="m3 8.5 3 3 7-7" />
    </svg>
  )
}

/** A small server rack: the free hosting perk. */
export function ServerIcon({ className }: IconProps) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" className={className}>
      <rect x="2" y="2.5" width="12" height="4.5" rx="1" />
      <rect x="2" y="9" width="12" height="4.5" rx="1" />
      <path d="M4.75 4.75h.01M4.75 11.25h.01" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

/** A link that leaves the site. */
export function ArrowUpRight({ className }: IconProps) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className}>
      <path d="M7 17 17 7M9 7h8v8" />
    </svg>
  )
}

/** Two sliders: the "Customize" view. */
export function SlidersIcon({ className }: IconProps) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" className={className}>
      <path d="M2 5h12M2 11h12" />
      <rect x="4" y="3" width="3" height="4" fill="var(--color-ink)" />
      <rect x="9" y="9" width="3" height="4" fill="var(--color-ink)" />
    </svg>
  )
}
