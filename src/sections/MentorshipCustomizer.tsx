import { useState } from 'react'
import { ChipsControl, Customizer, RangeControl, SwitchControl } from '../components/Customizer'
import { customMinPrice, mentorship, whatsapp } from '../content'
import { formatHours, formatXaf, roundPrice } from '../lib/price'

/** Every 30 days of mentorship counts as 4 weeks of sessions. */
const WEEKS_PER_30_DAYS = 4

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

/** Build-your-own mentorship: how many days, days a week, minutes a day, Premium extras, topics. */
export function MentorshipCustomizer() {
  const c = mentorship.custom
  const [lengthDays, setLengthDays] = useState(c.lengthDays.start)
  const [daysPerWeek, setDaysPerWeek] = useState(c.daysPerWeek.start)
  const [minutes, setMinutes] = useState(c.minutes.start)
  const [premium, setPremium] = useState(false)
  const [focus, setFocus] = useState<string[]>([])

  const months = lengthDays / 30
  const sessions = months * WEEKS_PER_30_DAYS * daysPerWeek
  const price = roundPrice(sessions * minutes * c.perMinute + (premium ? c.premium.price * months : 0), customMinPrice)
  const plan = `${lengthDays} days, ${plural(daysPerWeek, 'day', 'days')} a week, ${minutes} minutes a day`
  const summary = [
    `${lengthDays}-day mentorship, ${plural(daysPerWeek, 'day', 'days')} a week`,
    `${plural(sessions, 'session', 'sessions')} of ${minutes} minutes`,
    `${formatHours((sessions * minutes) / 60)} of one-on-one time`,
    premium ? `${c.premium.label}: ${c.premium.detail.toLowerCase()}` : 'Direct messaging support',
    mentorship.perk,
  ]
  const message = [
    `Hi Divine, I'd like a custom mentorship: ${plan}${premium ? `, with ${c.premium.label.toLowerCase()}` : ''}.`,
    focus.length > 0 && `Focus: ${focus.join(', ')}.`,
    `The site estimated ${formatXaf(price)} XAF for ${lengthDays} days.`,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <Customizer
      price={price}
      period={`${lengthDays} days`}
      summary={summary}
      cta={{ label: 'Request this plan', href: whatsapp(message) }}
      controls={
        <>
          <RangeControl
            label="Mentorship length"
            {...c.lengthDays}
            value={lengthDays}
            onChange={setLengthDays}
            format={(v) => `${v} days`}
          />
          <RangeControl
            label="Days a week"
            {...c.daysPerWeek}
            value={daysPerWeek}
            onChange={setDaysPerWeek}
            format={(v) => plural(v, 'day', 'days')}
          />
          <RangeControl
            label="Minutes per day"
            {...c.minutes}
            value={minutes}
            onChange={setMinutes}
            format={(v) => `${v} min`}
          />
          <SwitchControl
            label={c.premium.label}
            description={c.premium.detail}
            hint={`+${formatXaf(c.premium.price)} XAF / 30 days`}
            checked={premium}
            onChange={setPremium}
          />
          <ChipsControl label="Focus on" options={c.focus} selected={focus} onChange={setFocus} />
        </>
      }
    />
  )
}
