import { redirect } from 'next/navigation'

// All listings are managed on the dashboard
export default function AdminPropertiesPage() {
  redirect('/admin/dashboard')
}
