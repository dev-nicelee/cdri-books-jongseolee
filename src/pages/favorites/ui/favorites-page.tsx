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
    <section className="flex w-full flex-col">
      <h1 className="mt-0 mb-[var(--space-16)] text-[length:var(--font-title2-size)] font-[number:var(--font-title2-weight)] leading-[var(--font-title2-line)] text-heading">
        내가 찜한 책
      </h1>
      <p
        className="m-0 flex items-start gap-[var(--space-16)] text-[length:var(--font-body-regular-size)] font-[number:var(--font-weight-medium)] leading-[var(--font-body-regular-line)] text-title"
        aria-live="polite"
      >
        <span>찜한 책</span>{' '}
        <span className="text-title">
          총 <span className="text-primary">{favorites.favorites.length}</span>건
        </span>
      </p>
      {favorites.favorites.length === 0 ? (
        <div className="mt-[93px] flex justify-center">
          <EmptyState message="찜한 책이 없습니다." />
        </div>
      ) : (
        <div className="mt-[36px]">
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
