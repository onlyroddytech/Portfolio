import { OffersSection } from '../components/Offers'
import { MentorshipCustomizer } from './MentorshipCustomizer'
import { mentorship } from '../content'

/** Fourth section: two mentorship plans, each with free learning hosting. */
export function Mentorship() {
  return (
    <OffersSection
      index={4}
      label="Mentorship"
      title={mentorship.title}
      lead={mentorship.lead}
      offers={mentorship.plans}
      perk={mentorship.perk}
      custom={{ content: <MentorshipCustomizer />, labels: { offers: 'Plans', custom: 'Customize' } }}
    />
  )
}
