import Image from 'next/image'

export default function AdminAuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-card px-4 py-10">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <div className="flex items-center justify-center gap-2">
          <Image src="/images/logo-mark.png" alt="" width={351} height={351} className="size-10" />
          <span className="text-sm font-semibold">PerroMart Admin</span>
        </div>
        <div className="flex flex-col gap-5 rounded-lg border border-border bg-background p-6">{children}</div>
      </div>
    </main>
  )
}
