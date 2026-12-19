import { motion, useTransform } from 'motion/react'
import { ArrowUpRight } from '../components/icons'
import { CtaLink, SectionIntro, SectionPanel } from '../components/Section'
import { useReveal, useSectionProgress } from '../components/stack/section-progress'
import { projects, projectsCta } from '../content'

const pad = (n: number) => String(n).padStart(2, '0')

/** "https://www.example.com/path" → "example.com" */
const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}

type Project = (typeof projects)[number]

/** One project: rises into place as the section slides up, lights up on hover. */
function ProjectRow({ project, index }: { project: Project; index: number }) {
  const reveal = useReveal(index)
  const host = project.url ? hostOf(project.url) : ''

  return (
    <motion.li style={reveal} className="relative border-b border-white/10 first:border-t">
      <a
        href={project.url || undefined}
        {...(project.url ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        className="group grid grid-cols-[auto_1fr_auto] items-center gap-4 py-6 md:gap-10 md:py-7"
      >
        <span className="font-mono text-xs text-white/35 md:text-sm">{pad(index + 1)}</span>
        <span className="text-[clamp(1.75rem,4.6vw,4.25rem)] leading-none font-semibold tracking-[-0.03em] transition-[color,translate] duration-500 ease-out-expo group-hover:translate-x-3 group-hover:text-neon">
          {project.name}
        </span>
        <span className="flex items-center gap-5">
          {host && <span className="hidden font-mono text-sm text-white/40 md:block">{host}</span>}
          {/* Only rows that go somewhere get the arrow. */}
          {project.url && (
            <>
              <ArrowUpRight className="size-6 text-white/60 transition-[color,translate] duration-500 ease-out-expo group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-neon md:size-9" />
              <span className="sr-only">(opens in a new tab)</span>
            </>
          )}
        </span>
        {/* A line of light that draws across the row on hover. */}
        <span
          aria-hidden
          className="absolute inset-x-0 -bottom-px h-px origin-left scale-x-0 bg-neon transition-transform duration-700 ease-out-expo group-hover:scale-x-100"
        />
      </a>
    </motion.li>
  )
}

/** Under the list: a question, a button to the team and one to you. Fades in last. */
function ProjectsCta() {
  const { enter } = useSectionProgress()
  const opacity = useTransform(enter, [0.7, 1], [0, 1])
  const button = 'px-7 py-4 text-base md:px-8 md:text-lg'

  return (
    <motion.div
      style={{ opacity }}
      className="mt-10 flex flex-col gap-6 md:mt-12 lg:flex-row lg:items-center lg:justify-between lg:gap-10"
    >
      <p className="max-w-2xl text-xl leading-snug text-balance text-white/70 md:text-2xl">{projectsCta.question}</p>
      <div className="flex shrink-0 flex-wrap gap-3">
        <CtaLink href={projectsCta.team.href} label={projectsCta.team.label} className={button} />
        <CtaLink href={projectsCta.build.href} label={projectsCta.build.label} variant="outline" className={button} />
      </div>
    </motion.div>
  )
}

/** Second section: the projects, then a call to start one together. */
export function Projects() {
  return (
    <SectionPanel>
      <SectionIntro index={2} label="Projects" title="What I'm building" />
      <ul>
        {projects.map((project, i) => (
          <ProjectRow key={project.name} project={project} index={i} />
        ))}
      </ul>
      <ProjectsCta />
    </SectionPanel>
  )
}
