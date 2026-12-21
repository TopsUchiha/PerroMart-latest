import Image from 'next/image'
import Link from 'next/link'
import { formatAge, formatPrice, puppyStatusLabel } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Breed, Puppy, PuppyStatus } from '@/types'

export function PuppyStatusBadge({ status, className }: { status: PuppyStatus; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.7rem] font-medium uppercase tracking-wider',
        status === 'available' && 'bg-primary text-primary-foreground',
        status === 'reserved' && 'bg-secondary text-secondary-foreground',
        status === 'sold' && 'bg-foreground text-background',
        className,
      )}
    >
      <span aria-hidden className={cn('size-1.5 rounded-full', status === 'available' ? 'bg-primary-foreground' : status === 'reserved' ? 'bg-foreground/60' : 'bg-background/70')} />
      {puppyStatusLabel[status]}
    </span>
  )
}

export function PuppyCard({ puppy, breed }: { puppy: Puppy; breed?: Breed }) {
  const muted = puppy.status === 'sold'
  return (
    <article className="group flex flex-col gap-4">
      <Link href={`/puppies/${puppy.slug}`} className="relative block aspect-[4/5] overflow-hidden rounded-md bg-muted">
        <Image
          src={puppy.images[0] || '/placeholder.svg'}
          alt={`${puppy.name}, a ${puppy.colour.toLowerCase()} ${breed?.name ?? 'puppy'}`}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className={cn('object-cover transition-transform duration-700 group-hover:scale-[1.03]', muted && 'grayscale-[40%]')}
        />
        <PuppyStatusBadge status={puppy.status} className="absolute left-3 top-3" />
      </Link>
      <div className="flex flex-col gap-1.5">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-serif text-2xl">
            <Link href={`/puppies/${puppy.slug}`} className="hover:text-primary">
              {puppy.name}
            </Link>
          </h3>
          {puppy.price !== null && puppy.status !== 'sold' && <p className="text-sm">{formatPrice(puppy.price)}</p>}
        </div>
        <p className="text-sm text-muted-foreground">
          {breed?.name} · {puppy.gender === 'male' ? 'Boy' : 'Girl'} · {formatAge(puppy.dateOfBirth)}
        </p>
        {puppy.isDemo && <p className="text-xs text-muted-foreground italic">Demonstration listing</p>}
      </div>
    </article>
  )
}
