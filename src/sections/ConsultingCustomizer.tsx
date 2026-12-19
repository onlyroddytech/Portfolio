import { useState } from 'react'
import { ChipsControl, Customizer, RangeControl, SwitchControl } from '../components/Customizer'
import { consulting, customMinPrice, whatsapp } from '../content'
import { formatXaf, roundPrice } from '../lib/price'

/** Build-your-own consulting: session length, written plan, follow-up days, topics. */
export function ConsultingCustomizer() {
  const c = consulting.custom
  const [minutes, setMinutes] = useState(c.minutes.start)
  const [actionPlan, setActionPlan] = useState(false)
  const [days, setDays] = useState(c.followUp.start)
  const [focus, setFocus] = useState<string[]>([])

  const price = roundPrice(
    minutes * c.perMinute + (actionPlan ? c.actionPlan.price : 0) + days * c.followUp.perDay,
    customMinPrice,
  )
  const followUp = days > 0 ? `${days}-day follow-up support` : 'No follow-up support'
  const summary = [`${minutes}-minute private session`, ...(actionPlan ? [c.actionPlan.label] : []), followUp]
  const message = [
    `Hi Divine, I'd like a custom startup session: ${minutes} minutes`,
    actionPlan && `, ${c.actionPlan.label.toLowerCase()}`,
    days > 0 && `, ${followUp.toLowerCase()}`,
    '.',
    focus.length > 0 && ` Focus: ${focus.join(', ')}.`,
    ` The site estimated ${formatXaf(price)} XAF.`,
  ]
    .filter(Boolean)
    .join('')

  return (
    <Customizer
      price={price}
      summary={summary}
      cta={{ label: 'Request this session', href: whatsapp(message) }}
      controls={
        <>
          <RangeControl
            label="Session length"
            {...c.minutes}
            value={minutes}
            onChange={setMinutes}
            format={(v) => `${v} min`}
          />
          <RangeControl
            label="Follow-up support"
            {...c.followUp}
            value={days}
            onChange={setDays}
            format={(v) => (v === 0 ? 'None' : `${v} ${v === 1 ? 'day' : 'days'}`)}
          />
          <SwitchControl
            label={c.actionPlan.label}
            hint={`+${formatXaf(c.actionPlan.price)} XAF`}
            checked={actionPlan}
            onChange={setActionPlan}
          />
          <ChipsControl label="Focus on" options={c.focus} selected={focus} onChange={setFocus} />
        </>
      }
    />
  )
}
