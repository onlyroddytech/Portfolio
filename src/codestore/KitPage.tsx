import { MotionConfig, motion } from 'motion/react'
import { useEffect, useState, type ReactNode } from 'react'
import { Footer } from '../components/Footer'
import { CheckIcon } from '../components/icons'
import { Nav } from '../components/Nav'
import { CtaLink } from '../components/Section'
import { codeStore, momo, momoCode, momoDialHref, type CodeKit, type DemoLogin, type LicenseId } from '../content'
import { linkFrom } from '../lib/links'
import { formatXaf } from '../lib/price'
import { useSmoothScroll } from '../lib/useSmoothScroll'
import { FileTree } from './FileTree'
import { KitCard } from './KitCard'
import { ContactOnIMessage, Reveal } from './parts'

const EASE = [0.16, 1, 0.3, 1] as const

/** "https://demo.example.com/shop/" → "demo.example.com/shop" */
const addressOf = (href: string) => {
  try {
    const url = new URL(href)
    return `${url.host}${url.pathname}`.replace(/\/$/, '')
  } catch {
    return href
  }
}

/** A section of the page under a small cyan label, with the same space above and below. */
function Block({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section aria-label={label} className="border-t border-white/10 px-5 py-24 md:px-10 md:py-32">
      <Reveal>
        <h2 className="hud-label mb-8 text-neon md:mb-10">{label}</h2>
        {children}
      </Reveal>
    </section>
  )
}

/** The screenshots in a browser frame showing the demo's address; thumbnails when there are several. */
function Gallery({ kit, here }: { kit: CodeKit; here: string }) {
  const [current, setCurrent] = useState(0)
  const src = (file: string) => linkFrom(here, `kits/${file}`)

  return (
    <div>
      <div className="border border-white/12 bg-white/2">
        <div aria-hidden className="flex h-9 items-center gap-3 border-b border-white/10 px-3">
          <span className="flex gap-1">
            {[0, 1, 2].map((i) => (
              <span key={i} className="size-1.5 bg-white/20" />
            ))}
          </span>
          <span className="min-w-0 flex-1 truncate border border-white/10 px-3 py-0.5 text-center font-mono text-[11px] text-white/45">
            {addressOf(kit.demo.href)}
          </span>
        </div>
        <img
          src={src(kit.images[current])}
          alt={`Screenshot of ${kit.name}`}
          width={1600}
          height={1000}
          className="aspect-16/10 w-full object-cover object-top"
        />
      </div>
      {kit.images.length > 1 && (
        <div className="mt-3 flex gap-3">
          {kit.images.map((file, i) => (
            <button
              key={file}
              type="button"
              aria-label={`Screenshot ${i + 1}`}
              aria-pressed={i === current}
              onClick={() => setCurrent(i)}
              className={`w-24 border transition-colors duration-300 md:w-32 ${i === current ? 'border-neon/70' : 'border-white/12 hover:border-white/35'}`}
            >
              <img src={src(file)} alt="" className="aspect-16/10 w-full object-cover object-top" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

/** About it, the license to pick, the price, and buy, demo and contact. */
function BuyBox({ kit }: { kit: CodeKit }) {
  const [licenseId, setLicenseId] = useState<LicenseId>(codeStore.licenses[0].id)
  const license = codeStore.licenses.find((l) => l.id === licenseId)!
  const amount = kit.price[licenseId]
  const price = formatXaf(amount)

  return (
    <div>
      <p className="text-base leading-relaxed text-white/70 md:text-lg">{kit.about}</p>

      <fieldset className="mt-8">
        <legend className="hud-label mb-4 text-white/45">License</legend>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          {codeStore.licenses.map((option) => (
            <label key={option.id} className="relative cursor-pointer">
              <input
                type="radio"
                name="license"
                value={option.id}
                checked={option.id === licenseId}
                onChange={() => setLicenseId(option.id)}
                className="peer sr-only"
              />
              <span className="flex h-full flex-col border border-white/15 p-4 transition-colors duration-300 peer-checked:border-neon/70 peer-checked:bg-white/4 peer-focus-visible:outline peer-focus-visible:outline-offset-4 peer-focus-visible:outline-brand-soft hover:border-white/35">
                <span className="flex items-baseline justify-between gap-3">
                  <span className="font-medium">{option.name}</span>
                  <span className="font-mono text-xs text-white/50">{formatXaf(kit.price[option.id])} XAF</span>
                </span>
                <span className="mt-1 text-sm leading-snug text-white/55">{option.detail}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <p className="mt-8 flex flex-wrap items-baseline gap-x-2 border-t border-white/10 pt-6">
        <span className="text-[clamp(2.25rem,3.2vw,3rem)] leading-none font-semibold tracking-[-0.03em]">{price}</span>
        <span className="font-mono text-sm text-white/45">XAF · {license.name} license</span>
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <CtaLink href={momoDialHref(amount)} label="Buy Now" className="px-6 py-3.5 text-base" />
        <CtaLink href={kit.demo.href} label="Live demo" variant="outline" className="px-6 py-3.5 text-base" />
      </div>
      {/* iPhones and computers won't dial a code with * or # from a link, so it's here to copy. */}
      <div className="mt-5 border border-white/12 px-4 py-3.5">
        <p className="text-sm text-white/50">
          Pays by MoMo to <span className="text-white/85">{momo.name}</span>
        </p>
        <div className="mt-2 flex items-center gap-3">
          <code className="min-w-0 flex-1 font-mono text-[15px] break-all text-white select-all">{momoCode(amount)}</code>
          <CopyButton label="MoMo code" value={momoCode(amount)} />
        </div>
        <p className="mt-2 text-xs leading-relaxed text-white/40">Buy Now dials it for you on Android. On iPhone or a computer, dial it on your phone.</p>
      </div>
      <div className="mt-6 border-t border-white/10 pt-6">
        <p className="mb-3 text-sm text-white/50">Questions before you buy?</p>
        <ContactOnIMessage kit={kit} className="px-5 py-3 text-sm" />
      </div>
    </div>
  )
}

/** A small button that copies a value, and tells screen readers when it has. */
function CopyButton({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 1600)
    return () => window.clearTimeout(timer)
  }, [copied])

  const copy = () => {
    navigator.clipboard?.writeText(value).then(
      () => setCopied(true),
      () => {},
    )
  }

  return (
    <>
      <button
        type="button"
        onClick={copy}
        className={`shrink-0 border px-3 py-1.5 font-mono text-xs transition-colors duration-300 ${
          copied ? 'border-neon/60 text-neon' : 'border-white/15 text-white/65 hover:border-white/40 hover:text-white'
        }`}
      >
        {copied ? 'Copied' : 'Copy'}
        <span className="sr-only"> {label}</span>
      </button>
      <span aria-live="polite" className="sr-only">
        {copied ? `${label} copied` : ''}
      </span>
    </>
  )
}

/** One value of a demo login, with a button that copies it. */
function CopyField({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 border-t border-white/10 py-3">
      <span className="w-20 shrink-0 text-sm text-white/45">{label}</span>
      <code className="min-w-0 flex-1 truncate font-mono text-sm text-white/85 select-all">{value}</code>
      <CopyButton label={label} value={value} />
    </div>
  )
}

function LoginCard({ login }: { login: DemoLogin }) {
  return (
    <div className="border border-white/12 px-5 pt-4 pb-2">
      <p className="mb-2 font-medium">{login.role}</p>
      <CopyField label="Username" value={login.username} />
      <CopyField label="Password" value={login.password} />
    </div>
  )
}

/** The kit's page: everything about one website or web app, and how to buy its code. */
function Kit({ kit, here }: { kit: CodeKit; here: string }) {
  // Same category first, then the rest.
  const more = [...codeStore.kits.filter((k) => k !== kit && k.category === kit.category), ...codeStore.kits.filter((k) => k.category !== kit.category)].slice(0, 3)

  return (
    <main>
      {/* The fixed nav covers the top, so the space above is the nav plus the same gap as below. */}
      <section aria-labelledby="kit-title" className="px-5 pt-40 pb-24 md:px-10 md:pt-52 md:pb-32">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.15, ease: EASE }}>
          <nav aria-label="Breadcrumb" className="hud-label mb-4 flex gap-2 md:mb-5">
            <a href={linkFrom(here, 'codestore/')} className="text-neon transition-colors duration-300 hover:text-white">
              {codeStore.label}
            </a>
            <span aria-hidden className="text-white/30">/</span>
            <span className="text-white/45">{kit.category}</span>
          </nav>
          <h1 id="kit-title" className="text-heading">
            {kit.name}
          </h1>
          <p className="mt-4 max-w-5xl text-statement text-white/60 md:mt-6">{kit.summary}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.35, ease: EASE }}
          className="mt-12 grid gap-10 md:mt-16 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-14"
        >
          <Gallery kit={kit} here={here} />
          <BuyBox kit={kit} />
        </motion.div>
      </section>

      <Block label="Live demo">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-14">
          <div>
            <p className="text-statement text-white/60">
              {kit.demo.logins.length > 0 ? 'Try it before you buy. Sign in with any account here.' : 'Try it before you buy. No sign-in needed.'}
            </p>
            <p className="mt-6 font-mono text-sm text-white/45">{addressOf(kit.demo.href)}</p>
            <CtaLink href={kit.demo.href} label="Open the demo" className="mt-6 px-7 py-4 text-base md:text-lg" />
          </div>
          {kit.demo.logins.length > 0 && (
            <div className="grid content-start gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {kit.demo.logins.map((login) => (
                <LoginCard key={login.role} login={login} />
              ))}
            </div>
          )}
        </div>
      </Block>

      <Block label="Features">
        <ul className="grid gap-x-10 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
          {kit.features.map((feature) => (
            <li key={feature} className="flex gap-3 border-t border-white/10 pt-5 text-lg leading-snug text-white/85">
              <CheckIcon className="mt-1 size-4 shrink-0 text-neon/80" />
              {feature}
            </li>
          ))}
        </ul>
      </Block>

      <Block label="The code">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
          <FileTree root={kit.slug} files={kit.files} className="self-start md:text-sm md:leading-7" />
          <div>
            <h3 className="hud-label mb-4 text-white/45">Built with</h3>
            <ul className="flex flex-wrap gap-2">
              {kit.stack.map((tool) => (
                <li key={tool} className="border border-white/15 px-3 py-1.5 font-mono text-sm text-white/75">
                  {tool}
                </li>
              ))}
            </ul>
            <h3 className="hud-label mt-10 mb-4 text-white/45">With every kit</h3>
            <ul className="space-y-3">
              {codeStore.included.map((item) => (
                <li key={item} className="flex gap-3 text-lg leading-snug text-white/75">
                  <CheckIcon className="mt-1 size-4 shrink-0 text-white/40" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Block>

      <Block label="More websites and web apps">
        <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {more.map((other, i) => (
            <KitCard key={other.slug} kit={other} index={i} here={here} />
          ))}
        </ul>
      </Block>
    </main>
  )
}

/** For an address that names no kit. */
function NotFound({ here }: { here: string }) {
  return (
    <main className="flex min-h-svh flex-col justify-center px-5 py-40 md:px-10">
      <p className="hud-label mb-4 text-neon">{codeStore.label}</p>
      <h1 className="text-heading">This one isn't in the store.</h1>
      <CtaLink href={linkFrom(here, 'codestore/')} label="See everything in the CodeStore" className="mt-10 self-start px-7 py-4 text-base md:text-lg" />
    </main>
  )
}

/**
 * A kit's page, at /codestore/<slug>/. Every kit shares this one page; it
 * reads which kit from its address.
 */
export function KitPage({ slug }: { slug: string }) {
  useSmoothScroll()
  const kit = codeStore.kits.find((k) => k.slug === slug)
  const here = `codestore/${slug}/`

  useEffect(() => {
    if (kit) document.title = `${kit.name} · CodeStore · Divine Ofeh`
  }, [kit])

  return (
    <MotionConfig reducedMotion="user">
      <Nav here={here} />
      {kit ? <Kit kit={kit} here={here} /> : <NotFound here={here} />}
      <Footer here={here} />
    </MotionConfig>
  )
}
