import { BookListItem, useFavorites } from '@/entities/book'
import { ToggleFavorite } from '@/features/toggle-favorite'
import { EmptyState } from '@/shared/ui'
import styles from './favorites-page.module.css'

export function FavoritesPage() {
  const favorites = useFavorites()

  return (
    <section className={styles.page}>
      <h1 className={styles.title}>내가 찜한 책</h1>
      <p className={styles.count} aria-live="polite">
        찜한 책 <span className={styles.countValue}>총 {favorites.favorites.length}권</span>
      </p>
      {favorites.favorites.length === 0 ? (
        <div className={styles.empty}>
          <EmptyState message="찜한 책이 없습니다." />
        </div>
      ) : (
        <div>
          {favorites.favorites.map((book) => (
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
        </div>
      )}
    </section>
  )
}
