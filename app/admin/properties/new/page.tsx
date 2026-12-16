import { PageHeader } from '@/components/PanelShell'
import PropertyForm from '@/components/admin/PropertyForm'
import { COMPANY_LABELS, DEFAULT_LISTING_FOR, isCompanySlug } from '@/lib/listingOptions'
import { EMPTY_PROPERTY } from '@/lib/properties'

export default async function NewPropertyPage({ searchParams }: PageProps<'/admin/properties/new'>) {
  const { company: requested } = await searchParams
  const company = isCompanySlug(requested) ? requested : EMPTY_PROPERTY.company

  return (
    <>
      <PageHeader
        title="Add listing"
        description={
          isCompanySlug(requested) ? `New listing for ${COMPANY_LABELS[company]}` : 'Choose a company, then fill in the details'
        }
      />
      <PropertyForm initial={{ ...EMPTY_PROPERTY, company, listingFor: DEFAULT_LISTING_FOR[company] }} />
    </>
  )
}
