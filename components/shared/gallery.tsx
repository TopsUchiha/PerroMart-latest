'use client'

import Image from 'next/image'
import { useState } from 'react'
import { cn } from '@/lib/utils'

export function Gallery({ images, alt, children }: { images: string[]; alt: string; children?: React.ReactNode }) {
  const [active, setActive] = useState(0)
  const list = images.length > 0 ? images : ['/placeholder.svg']

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-[4/5] overflow-hidden rounded-md bg-muted">
        <Image src={list[active]} alt={`${alt}, image ${active + 1} of ${list.length}`} fill priority fetchPriority="high" sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
        {children}
      </div>
      {list.length > 1 && (
        <ul className="grid grid-cols-4 gap-3" aria-label="Choose image">
          {list.map((src, i) => (
            <li key={src + i}>
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show image ${i + 1}`}
                aria-current={i === active}
                className={cn('relative block aspect-square w-full overflow-hidden rounded-md border-2 transition-colors', i === active ? 'border-primary' : 'border-transparent hover:border-border')}
              >
                <Image src={src} alt="" fill sizes="120px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
