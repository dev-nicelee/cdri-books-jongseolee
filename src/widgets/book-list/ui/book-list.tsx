import { memo } from 'react'
import { BookListItem, type Book } from '@/entities/book'
import { ToggleFavorite } from '@/features/toggle-favorite'

export type BookAccordion = {
  isBookExpanded: (bookId: string) => boolean
  toggleBookExpanded: (bookId: string) => void
}

type BookListProps = {
  books: readonly Book[]
  accordion: BookAccordion
  favorites: {
    isFavorite: (book: Book) => boolean
    toggle: (book: Book) => void
  }
}

export function BookList({ books, accordion, favorites }: BookListProps) {
  return (
    <div className="mt-9 max-tablet:mt-2">
      {books.map((book) => (
        <BookRow
          key={book.id}
          book={book}
          expanded={accordion.isBookExpanded(book.id)}
          favorite={favorites.isFavorite(book)}
          onToggleExpand={accordion.toggleBookExpanded}
          onToggleFavorite={favorites.toggle}
        />
      ))}
    </div>
  )
}

type BookRowProps = {
  book: Book
  expanded: boolean
  favorite: boolean
  onToggleExpand: (bookId: string) => void
  onToggleFavorite: (book: Book) => void
}

const BookRow = memo(function BookRow({
  book,
  expanded,
  favorite,
  onToggleExpand,
  onToggleFavorite,
}: BookRowProps) {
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
