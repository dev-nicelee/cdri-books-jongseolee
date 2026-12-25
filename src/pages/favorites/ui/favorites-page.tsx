import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { BOOK_SEARCH_PAGE_SIZE, useFavorites } from '@/entities/book'
import { LoadMoreSentinel } from '@/features/load-more-books'
import { EmptyState, ResultCount } from '@/shared/ui'
import { BookList, type BookAccordion } from '@/widgets/book-list'

export function FavoritesPage() {
  const favorites = useFavorites()
  const accordion = useOutletContext<BookAccordion>()
  const [visibleCount, setVisibleCount] = useState(BOOK_SEARCH_PAGE_SIZE)
  const visibleFavorites = favorites.favorites.slice(0, visibleCount)
  const totalCount = favorites.favorites.length

  return (
    <section className="flex w-full flex-col">
      <h1 className="mt-0 mb-4 text-title2 text-heading tablet:no-locl">
        내가 찜한 책
      </h1>
      <ResultCount label="찜한 책" count={totalCount} />
      {totalCount === 0 ? (
        <div className="mt-23.25 flex justify-center">
          <EmptyState message="찜한 책이 없습니다." />
        </div>
      ) : (
        <>
          <BookList
            books={visibleFavorites}
            accordion={accordion}
            favorites={favorites}
          />
          <LoadMoreSentinel
            key={visibleFavorites.length}
            enabled={visibleCount < totalCount}
            onLoadMore={() => {
              setVisibleCount((count) => count + BOOK_SEARCH_PAGE_SIZE)
            }}
          />
        </>
      )}
    </section>
  )
}
