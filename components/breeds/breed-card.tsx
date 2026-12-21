import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import type { Breed } from '@/types'

export function BreedCard({ breed, availableCount }: { breed: Breed; availableCount: number }) {
  return (
    <article className="group relative overflow-hidden rounded-md bg-muted">
      <div className="relative aspect-[4/5] md:aspect-[5/6]">
        <Image src={breed.image} alt={`A ${breed.name}`} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
      </div>
      <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2 bg-gradient-to-t from-foreground/80 via-foreground/40 to-transparent p-6 pt-24 text-background md:p-8 md:pt-32">
        <p className="text-xs uppercase tracking-[0.2em] text-background/80">
          {breed.size.category} breed · {availableCount} available
        </p>
        <h3 className="font-serif text-3xl md:text-4xl">
          <Link href={`/breeds/${breed.slug}`} className="after:absolute after:inset-0">
            {breed.name}
          </Link>
        </h3>
        <p className="max-w-md text-sm leading-relaxed text-background/85">{breed.tagline}</p>
        <span className="mt-2 inline-flex items-center gap-1 text-sm font-medium">
          Discover the breed <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
        </span>
      </div>
    </article>
  )
}
