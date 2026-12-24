import { memo, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import {
  BOOK_SEARCH_PAGE_SIZE,
  BookListItem,
  useFavorites,
  type Book,
} from '@/entities/book'
import { LoadMoreSentinel } from '@/features/load-more-books'
import { ToggleFavorite } from '@/features/toggle-favorite'
import { EmptyState } from '@/shared/ui'
import styles from './favorites-page.module.css'

type BookAccordionOutletContext = {
  isBookExpanded: (bookId: string) => boolean
  toggleBookExpanded: (bookId: string) => void
}

type FavoriteBookRowProps = {
  book: Book
  expanded: boolean
  favorite: boolean
  onToggleExpand: (bookId: string) => void
  onToggleFavorite: (book: Book) => void
}

const FavoriteBookRow = memo(function FavoriteBookRow({
  book,
  expanded,
  favorite,
  onToggleExpand,
  onToggleFavorite,
}: FavoriteBookRowProps) {
  return (
    <BookListItem
      book={book}
      expanded={expanded}
      onToggle={() => onToggleExpand(book.id)}
      favoriteSlot={
        <ToggleFavorite
          pressed={favorite}
          title={book.title}
          onToggle={() => onToggleFavorite(book)}
        />
      }
    />
  )
})

export function FavoritesPage() {
  const favorites = useFavorites()
  const accordion = useOutletContext<BookAccordionOutletContext>()
  const [visibleCount, setVisibleCount] = useState(BOOK_SEARCH_PAGE_SIZE)
  const visibleFavorites = favorites.favorites.slice(0, visibleCount)
  const hasMore = visibleCount < favorites.favorites.length

  return (
    <section className={styles.page}>
      <h1 className={styles.title}>내가 찜한 책</h1>
      <p className={styles.count} aria-live="polite">
        <span>찜한 책</span>{' '}
        <span className={styles.countValue}>
          총 <span className={styles.countNumber}>{favorites.favorites.length}</span>건
        </span>
      </p>
      {favorites.favorites.length === 0 ? (
        <div className={styles.empty}>
          <EmptyState message="찜한 책이 없습니다." />
        </div>
      ) : (
        <div className={styles.list}>
          {visibleFavorites.map((book) => (
            <FavoriteBookRow
              key={book.id}
              book={book}
              expanded={accordion.isBookExpanded(book.id)}
              favorite={favorites.isFavorite(book)}
              onToggleExpand={accordion.toggleBookExpanded}
              onToggleFavorite={favorites.toggle}
            />
          ))}
          <LoadMoreSentinel
            key={visibleFavorites.length}
            enabled={hasMore}
            onLoadMore={() => {
              setVisibleCount((count) => count + BOOK_SEARCH_PAGE_SIZE)
            }}
          />
        </div>
      )}
    </section>
  )
}
