import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { FAVORITES_STORAGE_KEY } from './favorites'
import type { Book } from './types'
import { useFavorites } from './use-favorites'

const book: Book = {
  id: '9788936433598',
  title: '테스트',
  authors: ['저자'],
  publisher: '출판사',
  translators: [],
  contents: '',
  url: 'https://example.com',
  isbn: '9788936433598',
  thumbnail: '',
  price: 10000,
  salePrice: null,
  datetime: '',
  status: '',
}

afterEach(() => {
  localStorage.clear()
  vi.restoreAllMocks()
})

describe('useFavorites', () => {
  // AC-STORE-002
  it('keeps the previous favorite state when localStorage.setItem throws QuotaExceededError', () => {
    const { result } = renderHook(() => useFavorites())
    expect(result.current.favorites).toEqual([])
    expect(result.current.isFavorite(book)).toBe(false)

    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException(
        'The quota has been exceeded.',
        'QuotaExceededError',
      )
    })

    act(() => {
      result.current.toggle(book)
    })

    expect(result.current.favorites).toEqual([])
    expect(result.current.isFavorite(book)).toBe(false)
    expect(localStorage.getItem(FAVORITES_STORAGE_KEY)).toBeNull()
  })
})
