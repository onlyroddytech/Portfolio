/** Links that leave the site: they open in a new tab. */
export const isExternal = (href: string) => /^https?:\/\//.test(href)

/**
 * Where a nav link points from the page you're on. `here` is that page's
 * folder from the site's root ('' on the main page), so every link stays
 * relative and the site works from any folder.
 *
 *   linkFrom('', '#projects')            → '#projects'
 *   linkFrom('codestore/', '#projects')  → '../#projects'
 *   linkFrom('', 'codestore/')           → './codestore/'
 *   linkFrom('codestore/', 'codestore/') → './'
 */
export function linkFrom(here: string, href: string) {
  if (isExternal(href)) return href
  const toRoot = here ? '../'.repeat(here.split('/').filter(Boolean).length) : './'
  if (href.startsWith('#')) return here ? `${toRoot}${href}` : href
  return href === here ? './' : `${toRoot}${href}`
}
