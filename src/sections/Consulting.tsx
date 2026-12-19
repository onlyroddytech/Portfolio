import { OffersSection } from '../components/Offers'
import { ConsultingCustomizer } from './ConsultingCustomizer'
import { consulting } from '../content'

/** Fifth section: two startup consulting sessions. */
export function Consulting() {
  return (
    <OffersSection
      index={5}
      label="Consulting"
      title={consulting.title}
      lead={consulting.lead}
      offers={consulting.sessions}
      custom={{ content: <ConsultingCustomizer />, labels: { offers: 'Sessions', custom: 'Customize' } }}
    />
  )
}
