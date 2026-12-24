import { lazy, Suspense } from 'react'

const BookSearchPage = lazy(() =>
  import('@/pages/book-search').then((module) => ({
    default: module.BookSearchPage,
  })),
)
const FavoritesPage = lazy(() =>
  import('@/pages/favorites').then((module) => ({
    default: module.FavoritesPage,
  })),
)

export function LazyBookSearchPage() {
  return (
    <Suspense fallback={null}>
      <BookSearchPage />
    </Suspense>
  )
}

export function LazyFavoritesPage() {
  return (
    <Suspense fallback={null}>
      <FavoritesPage />
    </Suspense>
  )
}
