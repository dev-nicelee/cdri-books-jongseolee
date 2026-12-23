import { useInfiniteQuery } from '@tanstack/react-query'
import { useRef } from 'react'
import { BookListItem } from '@/entities/book'
import {
  favoritePageQueryKey,
  getNextFavoritePage,
  readFavoritePage,
  useFavorites,
} from '@/entities/favorite'
import { ToggleFavorite } from '@/features/toggle-favorite'
import { useLoadMoreSentinel } from '@/shared/lib'
import { EmptyState } from '@/shared/ui'
import styles from './favorites-page.module.css'

export function FavoritesPage() {
  const favorites = useFavorites()
  const favoriteQuery = useInfiniteQuery({
    queryKey: favoritePageQueryKey(favorites.favorites),
    queryFn: ({ pageParam }) =>
      readFavoritePage(favorites.favorites, pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage, pages) =>
      getNextFavoritePage(lastPage, pages.length),
  })
  const books = favoriteQuery.data?.pages.flatMap((page) => page.books) ?? []
  const loadingMoreRef = useRef(false)
  const canLoadMore = Boolean(
    favoriteQuery.hasNextPage && !favoriteQuery.isFetchingNextPage,
  )
  const sentinelRef = useLoadMoreSentinel(() => {
    if (
      loadingMoreRef.current ||
      !favoriteQuery.hasNextPage ||
      favoriteQuery.isFetchingNextPage
    ) {
      return
    }
    loadingMoreRef.current = true
    void favoriteQuery.fetchNextPage().finally(() => {
      loadingMoreRef.current = false
    })
  }, canLoadMore)

  return (
    <section className={styles.page}>
      <h1 className={styles.title}>내가 찜한 책</h1>
      <p className={styles.count} aria-live="polite">
        찜한 책 <span className={styles.countValue}>총 {favorites.favorites.length}권</span>
      </p>
      {favorites.favorites.length === 0 ? (
        <EmptyState message="찜한 책이 없습니다." />
      ) : (
        <div>
          {books.map((book) => (
            <BookListItem
              key={book.id}
              book={book}
              favoriteSlot={
                <ToggleFavorite
                  pressed={favorites.isFavorite(book)}
                  title={book.title}
                  onToggle={() => favorites.toggle(book)}
                />
              }
            />
          ))}
          {favoriteQuery.hasNextPage ? (
            <div ref={sentinelRef} className={styles.sentinel} aria-hidden="true" />
          ) : null}
        </div>
      )}
    </section>
  )
}
