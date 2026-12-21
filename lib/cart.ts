import { shippingConfig } from '@/data/site'
import { catalog } from '@/services/catalog'
import type { CartItem, Product, ProductVariant } from '@/types'

export const MAX_QUANTITY_PER_LINE = 10
export const FREE_DELIVERY_THRESHOLD = shippingConfig.freeStandardThreshold

export interface CartLine {
  item: CartItem
  product: Product
  variant: ProductVariant
  unitPrice: number
  lineTotal: number
}

export function clampQuantity(quantity: number, stock: number) {
  if (!Number.isFinite(quantity)) return 1
  const max = Math.min(MAX_QUANTITY_PER_LINE, Math.max(stock, 0))
  return Math.min(Math.max(Math.trunc(quantity), 1), Math.max(max, 1))
}

/**
 * Resolves cart items against the catalogue so prices always come from catalogue data,
 * never from stored client state. The backend must repeat this on order creation.
 */
export function resolveCart(items: CartItem[]): CartLine[] {
  const lines: CartLine[] = []
  for (const item of items) {
    const product = catalog.productById(item.productId)
    const variant = product?.variants.find((v) => v.id === item.variantId)
    if (!product || !variant || !(variant.price > 0) || variant.stock <= 0) continue
    const quantity = clampQuantity(item.quantity, variant.stock)
    lines.push({
      item: { ...item, quantity },
      product,
      variant,
      unitPrice: variant.price,
      lineTotal: Math.round(variant.price * quantity * 100) / 100,
    })
  }
  return lines
}

export const deliveryMethods = shippingConfig.methods

export function qualifiesForFreeStandard(subtotal: number) {
  return FREE_DELIVERY_THRESHOLD !== null && subtotal >= FREE_DELIVERY_THRESHOLD
}

export function deliveryPriceFor(methodId: string, subtotal: number) {
  const method = deliveryMethods.find((m) => m.id === methodId) ?? deliveryMethods[0]
  if (method.id === 'standard' && qualifiesForFreeStandard(subtotal)) return 0
  return method.price
}

export function cartTotals(lines: CartLine[], deliveryPrice?: number) {
  const subtotal = Math.round(lines.reduce((s, l) => s + l.lineTotal, 0) * 100) / 100
  const itemCount = lines.reduce((s, l) => s + l.item.quantity, 0)
  const delivery = deliveryPrice ?? (subtotal === 0 ? 0 : deliveryPriceFor('standard', subtotal))
  return { subtotal, itemCount, delivery, total: Math.round((subtotal + delivery) * 100) / 100 }
}
