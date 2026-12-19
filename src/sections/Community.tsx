import { motion } from 'motion/react'
import { ArrowUpRight } from '../components/icons'
import { SectionIntro, SectionPanel } from '../components/Section'
import { useReveal } from '../components/stack/section-progress'
import { community } from '../content'

type Link = (typeof community.links)[number]

/** One place to find you: rises in with the section, lights up on hover. */
function CommunityRow({ link, index }: { link: Link; index: number }) {
  const reveal = useReveal(index)

  return (
    <motion.li style={reveal} className="relative border-b border-white/10 first:border-t">
      <a
        href={link.href}
        target="_blank"
        rel="noopener noreferrer"
        className="group grid grid-cols-[auto_1fr_auto] items-center gap-4 py-4 md:gap-8 md:py-5"
      >
        <span className="font-mono text-xs text-white/35 md:text-sm">{String(index + 1).padStart(2, '0')}</span>
        <span className="text-statement transition-[color,translate] duration-500 ease-out-expo group-hover:translate-x-2 group-hover:text-neon">
          {link.name}
        </span>
        <span className="flex items-center gap-4 md:gap-6">
          <span className="hidden font-mono text-sm text-white/40 sm:block">{link.detail}</span>
          <ArrowUpRight className="size-6 text-white/60 transition-[color,translate] duration-500 ease-out-expo group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-neon md:size-7" />
          <span className="sr-only">(opens in a new tab)</span>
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

/** Sixth section: every place to follow along, one row each. */
export function Community() {
  return (
    <SectionPanel>
      {/* Wide screens: heading on the left, the links beside it. */}
      <div className="grid lg:grid-cols-[1.2fr_2fr] lg:items-center lg:gap-16">
        <SectionIntro index={6} label="Community" title={community.title} lead={community.lead} className="lg:mb-0" />
        <ul>
          {community.links.map((link, i) => (
            <CommunityRow key={link.name} link={link} index={i} />
          ))}
        </ul>
      </div>
    </SectionPanel>
  )
}
