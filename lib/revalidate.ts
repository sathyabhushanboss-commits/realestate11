import { revalidatePath } from 'next/cache'

// Public pages are cached for speed. Call this after the admin changes listings or
// company content so visitors see the change straight away.
export function refreshPublicPages() {
  revalidatePath('/', 'layout')
  revalidatePath('/sitemap.xml')
}
