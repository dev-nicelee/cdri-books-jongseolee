import { describe, expect, it } from 'vitest'
import { formatPrice } from './format-price'

describe('formatPrice', () => {
  it('formats a price with a thousands separator', () => {
    expect(formatPrice(13300)).toBe('13,300원')
  })
})
