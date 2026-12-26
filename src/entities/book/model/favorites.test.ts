import { describe, expect, it } from 'vitest'
import type { Book } from './types'
import {
  FAVORITES_STORAGE_KEY,
  favoriteId,
  isFavorite,
  readFavorites,
  toggleFavorite,
  writeFavorites,
} from './favorites'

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

describe('favorites', () => {
  // AC-WISH-004
  it('treats a 10-digit and 13-digit isbn as one favorite', () => {
    const once = toggleFavorite([], book)
    const twice = toggleFavorite(once, { ...book, id: '9788936433598' })

    expect(once).toHaveLength(1)
    expect(twice).toHaveLength(0)
    expect(favoriteId(book)).toBe('9788936433598')
    expect(isFavorite(once, book)).toBe(true)
  })

  // AC-BOUND-003
  it('keeps only favorites that contain every book field', () => {
    const storage = {
      getItem: (key: string) =>
        key === FAVORITES_STORAGE_KEY
          ? JSON.stringify([
              book,
              { id: 'partial', title: '제목만 있는 책' },
              { ...book, id: 'bad-price', price: '10000' },
            ])
          : null,
    }

    expect(readFavorites(storage)).toEqual([book])
  })

  // AC-STORE-001
  it('writeFavorites returns false when storage throws QuotaExceededError', () => {
    const storage = {
      setItem: () => {
        throw new DOMException(
          'The quota has been exceeded.',
          'QuotaExceededError',
        )
      },
    }

    expect(() => writeFavorites([book], storage)).not.toThrow()
    expect(writeFavorites([book], storage)).toBe(false)
  })
})
