import { submitReview } from '@/services/reviews'

const box = 'min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm'

/** With `product` the review is for that item; with `products` the customer picks one. */
export function ReviewForm({ status, product, products }: { status?: string; product?: { id: string; slug: string }; products?: { id: string; name: string }[] }) {
  return (
    <>
      {status === 'sent' && <p role="status">Thank you. Your review will appear once our team approves it.</p>}
      {status === 'failed' && <p role="alert" className="text-destructive">Your review was not sent. Check each field and try again.</p>}
      <form action={submitReview} className="grid max-w-xl gap-3">
        <h3 className="font-serif text-2xl">Write a review</h3>
        <input name="hp_check" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        <input type="hidden" name="slug" value={product?.slug ?? ''} />
        {product ? <input type="hidden" name="productId" value={product.id} /> : (
          <select name="productId" required aria-label="Product" className={box}>
            <option value="">Which product did you try?</option>
            {products?.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        )}
        <input name="customerName" required minLength={2} maxLength={80} placeholder="Your name" aria-label="Your name" className={box} />
        <select name="rating" aria-label="Stars" className={box}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} stars</option>)}</select>
        <input name="title" required minLength={2} maxLength={120} placeholder="Title" aria-label="Title" className={box} />
        <textarea name="body" required minLength={5} maxLength={2000} rows={4} placeholder="Your review" aria-label="Your review" className={`${box} py-2`} />
        <button className="h-11 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground">Send review</button>
      </form>
    </>
  )
}
