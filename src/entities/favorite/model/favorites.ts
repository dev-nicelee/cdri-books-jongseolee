export type FavoriteBook = {
  id: string
  title: string
  authors: string[]
  publisher: string
  translators: string[]
  contents: string
  url: string
  isbn: string
  thumbnail: string
  price: number
  salePrice: number | null
  datetime: string
  status: string
}

export const FAVORITES_STORAGE_KEY = 'cdri-books.favorites'

export function favoriteId(
  book: Pick<FavoriteBook, 'id' | 'isbn' | 'url' | 'title'>,
) {
  return book.isbn || book.id || book.url || book.title
}

export function toggleFavorite(favorites: FavoriteBook[], book: FavoriteBook) {
  const id = favoriteId(book)
  if (favorites.some((item) => favoriteId(item) === id)) {
    return favorites.filter((item) => favoriteId(item) !== id)
  }

  return [...favorites, { ...book, id }]
}

export function isFavorite(
  favorites: FavoriteBook[],
  book: Pick<FavoriteBook, 'id' | 'isbn' | 'url' | 'title'>,
) {
  return favorites.some((item) => favoriteId(item) === favoriteId(book))
}

export function readFavorites(
  storage: Pick<Storage, 'getItem'> = localStorage,
): FavoriteBook[] {
  try {
    const raw = storage.getItem(FAVORITES_STORAGE_KEY)
    if (!raw) {
      return []
    }

    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      return []
    }

    return parsed.filter(isBookSnapshot)
  } catch {
    return []
  }
}

export function writeFavorites(
  favorites: FavoriteBook[],
  storage: Pick<Storage, 'setItem'> = localStorage,
) {
  storage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites))
}

function isBookSnapshot(value: unknown): value is FavoriteBook {
  if (!value || typeof value !== 'object') {
    return false
  }

  const book = value as Partial<FavoriteBook>
  return typeof book.id === 'string' && typeof book.title === 'string'
}
