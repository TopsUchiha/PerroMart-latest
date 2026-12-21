'use client'

import { useMemo, useState } from 'react'
import { EmptyState } from '@/components/shared/page-parts'
import { cn } from '@/lib/utils'
import type { Breed, Puppy, PuppyStatus } from '@/types'
import { PuppyCard } from './puppy-card'

type Filter<T extends string> = T | 'all'

function Chips<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <fieldset className="flex flex-wrap items-center gap-2">
      <legend className="sr-only">{label}</legend>
      <span aria-hidden className="mr-1 text-xs uppercase tracking-[0.15em] text-muted-foreground">
        {label}
      </span>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            'h-9 rounded-full border px-4 text-sm transition-colors',
            value === o.value ? 'border-foreground bg-foreground text-background' : 'border-border bg-background hover:border-foreground/50',
          )}
        >
          {o.label}
        </button>
      ))}
    </fieldset>
  )
}

export function PuppyBrowser({ puppies, breeds, initialBreed = 'all' }: { puppies: Puppy[]; breeds: Breed[]; initialBreed?: string }) {
  const [breed, setBreed] = useState<string>(breeds.some((b) => b.slug === initialBreed) ? initialBreed : 'all')
  const [gender, setGender] = useState<Filter<'male' | 'female'>>('all')
  const [status, setStatus] = useState<Filter<PuppyStatus>>('all')

  const breedMap = useMemo(() => new Map(breeds.map((b) => [b.id, b])), [breeds])
  const results = useMemo(
    () =>
      puppies
        .filter((p) => breed === 'all' || breedMap.get(p.breedId)?.slug === breed)
        .filter((p) => gender === 'all' || p.gender === gender)
        .filter((p) => status === 'all' || p.status === status)
        .sort((a, b) => ['available', 'reserved', 'sold'].indexOf(a.status) - ['available', 'reserved', 'sold'].indexOf(b.status)),
    [puppies, breed, gender, status, breedMap],
  )

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-4 border-b border-border pb-8">
        <Chips label="Breed" value={breed} onChange={setBreed} options={[{ value: 'all', label: 'All breeds' }, ...breeds.map((b) => ({ value: b.slug, label: b.name }))]} />
        <div className="flex flex-col gap-4 lg:flex-row lg:gap-10">
          <Chips<Filter<'male' | 'female'>> label="Gender" value={gender} onChange={setGender} options={[{ value: 'all', label: 'Any' }, { value: 'male', label: 'Boys' }, { value: 'female', label: 'Girls' }]} />
          <Chips<Filter<PuppyStatus>>
            label="Status"
            value={status}
            onChange={setStatus}
            options={[{ value: 'all', label: 'Any' }, { value: 'available', label: 'Available' }, { value: 'reserved', label: 'Reserved' }, { value: 'sold', label: 'Sold' }]}
          />
        </div>
      </div>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        Showing {results.length} {results.length === 1 ? 'puppy' : 'puppies'}
      </p>
      {results.length === 0 ? (
        <EmptyState title="No puppies match" description="Try changing your filters, or join our letters to hear when new puppies are listed." />
      ) : (
        <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((p) => (
            <PuppyCard key={p.id} puppy={p} breed={breedMap.get(p.breedId)} />
          ))}
        </div>
      )}
    </div>
  )
}
