import type { Metadata } from 'next'
import { adminHref } from '@/lib/admin/config'
import { adminButton, LoginForm } from '@/components/admin/auth-forms'
import { controlClass } from '@/components/forms/field'
import { roles } from '@/data/admin-demo'
import { enterDemo } from '@/services/admin/auth'

export const metadata: Metadata = { title: 'Sign in' }

export default function AdminLoginPage() {
  return (
    <>
      <h1 className="text-lg font-semibold">Sign in</h1>
      <LoginForm forgotHref={adminHref('/forgot-password')} />
      <form action={enterDemo} className="flex flex-col gap-3 border-t border-border pt-5">
        <h2 className="text-sm font-semibold">Explore the demo</h2>
        <p className="text-sm text-muted-foreground">No password. Sample data only, and nothing is saved.</p>
        <label htmlFor="role" className="sr-only">Preview as role</label>
        <select id="role" name="role" className={`${controlClass} h-11`}>
          {roles.map((r) => (
            <option key={r.id} value={r.name}>{r.label}</option>
          ))}
        </select>
        <button type="submit" className={adminButton}>Enter demo</button>
      </form>
    </>
  )
}
