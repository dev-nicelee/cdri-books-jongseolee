import type { FavoriteBook } from './favorites'

export const FAVORITE_PAGE_SIZE = 10

export type FavoritePage = {
  books: FavoriteBook[]
  isEnd: boolean
}

export function favoritePageQueryKey(favorites: FavoriteBook[]) {
  return ['favorites', 'pages', favorites.map((book) => book.id)] as const
}

export function readFavoritePage(
  favorites: FavoriteBook[],
  page: number,
): FavoritePage {
  const start = (page - 1) * FAVORITE_PAGE_SIZE
  const books = favorites.slice(start, start + FAVORITE_PAGE_SIZE)

  return {
    books,
    isEnd: start + FAVORITE_PAGE_SIZE >= favorites.length,
  }
}

export function getNextFavoritePage(lastPage: FavoritePage, loadedPageCount: number) {
  if (lastPage.isEnd) {
    return undefined
  }

  return loadedPageCount + 1
}
