import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'
import { AlertCircle, CheckCircle2 } from 'lucide-react'
import { cn } from '@/lib/utils'

export const controlClass =
  'w-full rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/25 aria-invalid:border-destructive disabled:opacity-60'

interface BaseProps {
  label: string
  name: string
  error?: string
  hint?: string
  className?: string
}

function FieldShell({ label, name, error, hint, className, children, required }: BaseProps & { children: ReactNode; required?: boolean }) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={name} className="text-sm font-medium text-foreground">
        {label}
        {required && <span aria-hidden className="text-muted-foreground"> *</span>}
      </label>
      {children}
      {hint && !error && (
        <p id={`${name}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${name}-error`} className="flex items-center gap-1 text-xs text-destructive">
          <AlertCircle className="size-3.5" aria-hidden />
          {error}
        </p>
      )}
    </div>
  )
}

function describedBy(name: string, error?: string, hint?: string) {
  return error ? `${name}-error` : hint ? `${name}-hint` : undefined
}

export function TextField({ label, name, error, hint, className, ...props }: BaseProps & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <FieldShell label={label} name={name} error={error} hint={hint} className={className} required={props.required}>
      <input id={name} name={name} aria-invalid={Boolean(error) || undefined} aria-describedby={describedBy(name, error, hint)} className={cn(controlClass, 'h-11')} {...props} />
    </FieldShell>
  )
}

export function TextAreaField({ label, name, error, hint, className, ...props }: BaseProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <FieldShell label={label} name={name} error={error} hint={hint} className={className} required={props.required}>
      <textarea id={name} name={name} rows={5} aria-invalid={Boolean(error) || undefined} aria-describedby={describedBy(name, error, hint)} className={cn(controlClass, 'py-2.5 leading-relaxed')} {...props} />
    </FieldShell>
  )
}

export function SelectField({ label, name, error, hint, className, children, ...props }: BaseProps & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <FieldShell label={label} name={name} error={error} hint={hint} className={className} required={props.required}>
      <select id={name} name={name} aria-invalid={Boolean(error) || undefined} aria-describedby={describedBy(name, error, hint)} className={cn(controlClass, 'h-11')} {...props}>
        {children}
      </select>
    </FieldShell>
  )
}

export function FormStatus({ status }: { status: { ok: boolean; message: string } | null }) {
  if (!status) return null
  return (
    <div
      role={status.ok ? 'status' : 'alert'}
      className={cn(
        'flex items-start gap-2 rounded-md border px-4 py-3 text-sm leading-relaxed',
        status.ok ? 'border-primary/30 bg-primary/5 text-foreground' : 'border-destructive/30 bg-destructive/5 text-foreground',
      )}
    >
      {status.ok ? <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden /> : <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden />}
      <span>{status.message}</span>
    </div>
  )
}
