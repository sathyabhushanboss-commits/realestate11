import CompanyPage from '@/components/CompanyPage'
import { companyMetadata } from '@/lib/companyContent'

// Refreshed every 5 minutes, and immediately when the admin changes something
export const revalidate = 300

export const metadata = companyMetadata('constructions')

export default function Page() {
  return <CompanyPage slug="constructions" />
}
