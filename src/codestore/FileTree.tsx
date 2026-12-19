type FileTreeProps = {
  /** The kit's folder name, shown in the title bar. */
  root: string
  /** Folders end with "/", two spaces per level in (as in content.ts). */
  files: string[]
  className?: string
}

/** A peek at a kit's code: its main files as a small tree in an editor-like frame. */
export function FileTree({ root, files, className = '' }: FileTreeProps) {
  const rows = files.map((line) => ({ depth: (line.length - line.trimStart().length) / 2, name: line.trim() }))

  return (
    <div aria-hidden className={`border border-white/10 bg-white/2 font-mono text-[11px] leading-5 md:text-xs md:leading-5.5 ${className}`}>
      <div className="flex h-8 items-center gap-3 border-b border-white/10 px-3 text-white/40">
        <span className="flex gap-1">
          {[0, 1, 2].map((i) => (
            <span key={i} className="size-1.5 bg-white/20" />
          ))}
        </span>
        {root}/
      </div>
      <ul className="px-3 py-2.5">
        {rows.map(({ depth, name }, i) => {
          // The last entry at its level gets the closing branch.
          const next = rows[i + 1]
          const last = !next || next.depth < depth
          const branch = depth > 0 ? `${'   '.repeat(depth - 1)}${last ? '└─ ' : '├─ '}` : ''
          const folder = name.endsWith('/')
          const dot = name.lastIndexOf('.')
          return (
            <li key={i} className="truncate whitespace-pre">
              <span className="text-white/25">{branch}</span>
              {folder ? (
                <span className="text-white/45">{name}</span>
              ) : (
                <>
                  <span className="text-white/80">{dot > 0 ? name.slice(0, dot) : name}</span>
                  {dot > 0 && <span className="text-neon/80">{name.slice(dot)}</span>}
                </>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
