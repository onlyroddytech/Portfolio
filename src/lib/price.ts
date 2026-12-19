/**
 * Estimates are rounded to the nearest 1,000 XAF so they read as estimates,
 * and never go below `floor`.
 */
export const roundPrice = (xaf: number, floor = 0) => Math.max(floor, Math.round(xaf / 1000) * 1000)

/** 25000 → "25,000" */
export const formatXaf = (xaf: number) => xaf.toLocaleString('en-US')

/** 4.5 → "4.5 hours", 1 → "1 hour" */
export const formatHours = (hours: number) => {
  const n = Number.isInteger(hours) ? String(hours) : hours.toFixed(1)
  return `${n} ${hours === 1 ? 'hour' : 'hours'}`
}
