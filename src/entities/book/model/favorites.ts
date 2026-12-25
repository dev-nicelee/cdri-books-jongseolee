import type { Book } from './types'
import { isBook } from './book'

export const FAVORITES_STORAGE_KEY = 'cdri-books.favorites'

export function favoriteId(book: Pick<Book, 'id' | 'isbn' | 'url' | 'title'>) {
  return book.isbn || book.id || book.url || book.title
}

export function toggleFavorite(favorites: Book[], book: Book) {
  const id = favoriteId(book)
  if (favorites.some((item) => favoriteId(item) === id)) {
    return favorites.filter((item) => favoriteId(item) !== id)
  }

  return [...favorites, { ...book, id }]
}

export function isFavorite(
  favorites: Book[],
  book: Pick<Book, 'id' | 'isbn' | 'url' | 'title'>,
) {
  return favorites.some((item) => favoriteId(item) === favoriteId(book))
}

export function readFavorites(storage?: Pick<Storage, 'getItem'>): Book[] {
  try {
    const raw = (storage ?? localStorage).getItem(FAVORITES_STORAGE_KEY)
    if (!raw) {
      return []
    }

    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      return []
    }

    return parsed.filter(isBook)
  } catch {
    return []
  }
}

export function writeFavorites(
  favorites: Book[],
  storage?: Pick<Storage, 'setItem'>,
): boolean {
  try {
    const target = storage ?? localStorage
    target.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites))
    return true
  } catch {
    return false
  }
}
